import {regionalRoadClaims} from './regional-mobility.js';
import {retreatVehicleLanes} from './retreat-trade.js';
import {signalAllows,commissionedJunction} from './streetscape.js';
import {roadSet,key} from './navigation.js';
                                                         
// Private cars reserve both road cells and undirected edges in eight sub-tick slots.
export const CAR_SPEED=8;
                                                                                                                                                                                                  
                                                                                                     
const trafficPoint=(p      )=>p.x+','+p.y;
const trafficSame=(a      ,b      )=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
export function reservationKeys(t        )         {if(t.state!=='moving')return [];return t.path.flatMap((p,i)=>{const time=t.start*CAR_SPEED+i;const a=i?trafficPoint(t.path[i-1] ):'';const b=trafficPoint(p);return ['cell:'+time+':'+b,...(i?['edge:'+time+':'+[a,b].sort().join('|')]:[])]})}
export function parkingCapacity(w      ,p     ){return w.advanced.district?.frontage?.[p.id]==='parking'?2:p.kind==='housing'?1:w.advanced.district?.streetLife&&p.owner==='independent'&&['food','retail','supply'].includes(p.kind)?2:0}
function trafficSlots(w      ,c        ){const slots=[{plot:c.plot,slot:c.slot}];if(c.state==='moving'&&(c.start>w.tick||!!c.boarding)&&c.origin&&c.origin!==c.plot&&c.originSlot!==undefined)slots.push({plot:c.origin,slot:c.originSlot});return slots}
export function parkingOccupancy(w      ,id       ){return Object.values(w.advanced.district?.traffic?.cars??{}).flatMap(c=>trafficSlots(w,c)).filter(c=>c.plot===id).length}
export function trafficCancel(w      ,c        ){const s=w.advanced.district?.traffic;if(s?.cars[c.id]?.state==='moving'){const t=s.cars[c.id] ;if((t.start>w.tick||!!t.boarding)&&t.origin&&t.originSlot!==undefined)s.cars[c.id]={plot:t.origin,slot:t.originSlot,start:w.tick,path:[],state:'parked'};else delete s.cars[c.id];s.interrupted++}}
const trafficHistory=new WeakMap                                      ();
function trafficUsed(w      ){let h=trafficHistory.get(w);if(!h||h.tick!==w.tick){h={tick:w.tick,keys:new Set()};trafficHistory.set(w,h)}return h.keys}
export function trafficPlan(w      ,c        ,p     ){
 const d=w.advanced.district;if(!d)return;trafficCancel(w,c);
 if(!d.streetLife&&(w.advanced.founding?.stage??0)<1||c.path.length<3||d.rides?.[c.id]?.arrive===undefined&&!!d.rides?.[c.id]||c.age<18)return;
 const home=w.plots.find(q=>q.id===w.households.find(h=>h.id===c.household)?.home);if(!home)return;
 const previous=d.traffic?.cars[c.id];const origin=previous?w.plots.find(q=>q.id===previous.plot):home;
 if(!origin||!trafficSame(c.position,origin.door)||(!previous&&Number(c.id.slice(1))%4!==0))return;
 if(p.id!==home.id&&parkingCapacity(w,p)===0)return;
 const capacity=parkingCapacity(w,p),cars=d.traffic?.cars??{},occupied=new Set(Object.entries(cars).filter(([id])=>id!==c.id).flatMap(([,t])=>trafficSlots(w,t)).filter(t=>t.plot===p.id).map(t=>t.slot));let slot=0;while(occupied.has(slot))slot++;if(slot>=capacity)return;const originSlot=previous?.slot??0;if(!previous&&Object.values(cars).flatMap(t=>trafficSlots(w,t)).some(t=>t.plot===origin.id&&t.slot===originSlot))return;
 const used=new Set([...trafficUsed(w),...Object.entries(cars).filter(([id])=>id!==c.id).flatMap(([,t])=>reservationKeys(t))]);
 for(let delay=previous?.arrived===w.tick?1:0;delay<=4;delay++){const trip        ={plot:p.id,slot,start:w.tick+delay,path:[{...c.position},...c.path.map(q=>({...q}))],state:'moving',origin:origin.id,originSlot,...(d.streetLife&&d.flow?{boarding:3}:{})};if(reservationKeys(trip).some(k=>used.has(k)))continue;
 const s=d.traffic??={cars:{},trips:0,waited:0,interrupted:0};s.cars[c.id]=trip;s.waited+=delay;return;}
}
export function trafficAdvance(w      ,c        )                 {const s=w.advanced.district?.traffic,t=s?.cars[c.id];if(!t||t.state!=='moving')return undefined;if(w.tick<t.start||w.advanced.district?.flow)return 0;for(const k of reservationKeys(t))trafficUsed(w).add(k);let count=0;while(count<CAR_SPEED&&c.path.length){c.position=c.path.shift() ;count++}if(!c.path.length){t.state='parked';t.arrived=w.tick;t.path=[];delete t.origin;delete t.originSlot;s .trips++}return count}
export function passengerStage(ride                                                                 ,tick       ){if(!ride.scheduled)return 'walking';if(tick<ride.depart+.35)return 'board';if(ride.arrive!==undefined)return tick<ride.arrive+.7?'exit':'walking';return 'riding'}
export function trafficValid(w      ){const s=w.advanced.district?.traffic;if(s===undefined)return true;if(!s||!s.cars||typeof s.cars!=='object'||Array.isArray(s.cars)||![s.trips,s.waited,s.interrupted].every(n=>Number.isSafeInteger(n)&&n>=0))return false;
 const slots=new Set        (),keys=new Set        (),roads=new Set(w.roads);for(const [id,t] of Object.entries(s.cars)){const c=w.citizens.find(q=>q.id===id),p=w.plots.find(q=>q.id===t?.plot);if(!c||!p||!t||[t.boarding,t.alighting].some(n=>n!==undefined&&(!Number.isInteger(n)||n<1||n>3))||t.boarding!==undefined&&t.state!=='moving'||t.alighting!==undefined&&t.state!=='parked'||!['moving','parked'].includes(t.state)||!Number.isInteger(t.slot)||t.slot<0||t.slot>=parkingCapacity(w,p)||!Number.isInteger(t.start)||t.start<0||t.start>w.tick+4||!Array.isArray(t.path)||t.pace!==undefined&&(!Number.isInteger(t.pace)||t.pace<0||t.pace>1)||t.arrived!==undefined&&(!Number.isInteger(t.arrived)||t.arrived<0||t.arrived>w.tick))return false;if(t.origin!==undefined||t.originSlot!==undefined){const origin=w.plots.find(q=>q.id===t.origin);if(!origin||!Number.isInteger(t.originSlot)||t.originSlot <0||t.state==='moving'&&t.start>w.tick&&t.originSlot >=parkingCapacity(w,origin))return false}for(const q of trafficSlots(w,t)){const slot=q.plot+':'+q.slot;if(slots.has(slot))return false;slots.add(slot)}if(t.state==='parked'){if(t.path.length)return false;continue}const i=t.path.length-c.path.length-1;if(t.path.length<2||t.path.length>257||i<0||c.target!==p.id||!t.path[i]||!trafficSame(t.path[i] ,c.position)||!trafficSame(t.path.at(-1) ,p.door)||!c.path.every((q,j)=>trafficSame(q,t.path[i+j+1] )))return false;for(let j=0;j<t.path.length;j++){const q=t.path[j] ;if(!q||!Number.isInteger(q.x)||!Number.isInteger(q.y)||!roads.has(q.y*64+q.x)||j&&Math.abs(q.x-t.path[j-1] .x)+Math.abs(q.y-t.path[j-1] .y)!==1)return false}for(const k of reservationKeys(t)){if(keys.has(k))return false;keys.add(k)}}return true}

/** Shared lane keys for activity traffic. Cars and trucks occupy distinct directional lanes. */
export function roadLaneKey(p      ,next       ,previous       ){const a=next??p,b=next?p:previous??p;return p.x+','+p.y+':'+Math.sign(a.x-b.x)+','+Math.sign(a.y-b.y)}
export function carLaneKeys(w      ,includeRetreat=true){const out=new Set        ([...(includeRetreat?retreatVehicleLanes(w):[]),...regionalRoadClaims(w)]);for(const t of w.advanced.district?.network?.trips??[])if(t.index!==undefined)out.add(roadLaneKey(t.path[t.index] ,t.path[t.index+1],t.path[t.index-1]));const citizens=new Map(w.citizens.map(c=>[c.id,c]));for(const [id,t] of Object.entries(w.advanced.district?.traffic?.cars??{})){const c=citizens.get(id);if(c&&t.state==='moving'&&w.tick>=t.start&&!t.boarding){const i=t.path.length-c.path.length-1;out.add(roadLaneKey(c.position,c.path[0],t.path[i-1]))}}return out}
export function advanceActivityCars(w      ){beginJunctionStep(w);const d=w.advanced.district,s=d?.traffic;if(!d?.flow||!s)return [];const occupied=carLaneKeys(w),people=new Map(w.citizens.map(c=>[c.id,c])),arrived         =[];for(const t of Object.values(d.flow.returning??{}))if(!t.parked)occupied.add(roadLaneKey(t.path[t.index] ,t.path[t.index+1],t.path[t.index-1]));for(const b of w.businesses)for(const shipment of b.shipments){const t=shipment.trip;if(t?.phase==='driving')occupied.add(roadLaneKey(t.path[t.index] ,t.path[t.index+1],t.path[t.index-1]))}
 for(const [id,t] of Object.entries(s.cars).sort(([a],[b])=>a.localeCompare(b))){if(t.state==='parked'&&t.alighting){if(--t.alighting===0){delete t.alighting;arrived.push(id)}continue}if(t.state!=='moving'||w.tick<t.start)continue;const c=people.get(id);if(!c)continue;if(t.boarding){if(--t.boarding===0)delete t.boarding;continue}const i=t.path.length-c.path.length-1,next=c.path[0];if(next){if((i<1||c.path.length<2||isTurning(c.position,next,c.path[1]))&&!t.pace){t.pace=1;continue}t.pace=0;const old=roadLaneKey(c.position,next,t.path[i-1]),dest=roadLaneKey(next,c.path[1],c.position);if(occupied.has(dest)||!claimJunction(w,next,occupied,c.position))continue;occupied.delete(old);occupied.add(dest);c.position=c.path.shift() }if(!c.path.length){t.state='parked';t.arrived=w.tick;t.path=[];delete t.origin;delete t.originSlot;delete t.pace;s.trips++;if(d.streetLife)t.alighting=3;else arrived.push(id)}}return arrived}

// Cars and freight share a per-activity-step physical junction reservation. This
// is transient because the save boundary is between steps, never mid-step.
const junctionClaims=new WeakMap                   ();
export function beginJunctionStep(w      ){junctionClaims.set(w,new Set())}
export function isJunction(w      ,p      ){const roads=roadSet(w.roads);return [[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>{const q={x:p.x+x ,y:p.y+y };return q.x>=0&&q.x<64&&q.y>=0&&q.y<64&&roads.has(key(q))}).length>=3}
/** A walking citizen actually on a commissioned intersection has priority.
 * Waiting at home, parked, indoor and riding citizens do not reserve it. */
export function pedestrianOnCrossing(w      ,p      ){
 if(!w.advanced.district?.streetLife||!commissionedJunction(w,p))return false;
 const d=w.advanced.district;
 return w.citizens.some(c=>trafficSame(c.position,p)&&c.path.length>0&&d.traffic?.cars[c.id]?.state!=='moving'&&!d.rides?.[c.id]&&!d.routines?.people[c.id]);
}
/** A full-sized vehicle needs a second cell of forward clearance on straight local roads.
 * Adjacent opposing lanes remain independent. Junction reservation still controls all turns. */
export function physicalLaneClear(w      ,p      ,from      ,lanes            ){const n=w.advanced.district?.network;if(!n||!n.built.includes(key(p))||isJunction(w,p))return true;const dx=p.x-from.x,dy=p.y-from.y;if(Math.abs(dx)+Math.abs(dy)!==1)return true;const ahead={x:p.x+dx,y:p.y+dy};if(ahead.x<0||ahead.x>=64||ahead.y<0||ahead.y>=64||!roadSet(w.roads).has(key(ahead))||isJunction(w,ahead))return true;return !lanes.has(roadLaneKey(ahead,undefined,p))}
export function claimJunction(w      ,p      ,lanes            ,from       ){if(from&&(!signalAllows(w,p,from)||pedestrianOnCrossing(w,p)||!physicalLaneClear(w,p,from,lanes)))return false;if(regionalRoadClaims(w).some(k=>from?k===roadLaneKey(p,undefined,from):k.startsWith(trafficPoint(p)+':')))return false;if(!isJunction(w,p))return true;let claims=junctionClaims.get(w);if(!claims){claims=new Set();junctionClaims.set(w,claims)}const cell=trafficPoint(p);if(claims.has(cell)||[...lanes].some(l=>l.startsWith(cell+':')))return false;claims.add(cell);return true}

export function seedHomeCars(w      ){const d=w.advanced.district;if(!d?.streetLife)return;const state=d.traffic??={cars:{},trips:0,waited:0,interrupted:0};for(const p of w.plots.filter(p=>d.active.includes(p.id)&&p.kind==='housing')){if(parkingOccupancy(w,p.id))continue;const c=w.citizens.find(c=>c.age>=18&&c.activity==='home'&&trafficSame(c.position,p.door)&&w.households.some(h=>h.id===c.household&&h.home===p.id)&&!state.cars[c.id]);if(c)state.cars[c.id]={plot:p.id,slot:0,start:w.tick,path:[],state:'parked'}}}

/** A vehicle spends an extra activity step on corners rather than pivoting at road speed. */
export function isTurning(current      ,next      ,after       ){return !!after&&(next.x-current.x!==after.x-next.x||next.y-current.y!==after.y-next.y)}
