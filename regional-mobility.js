import {roundedRoad,CAMP_ROAD,CAMP_PARK,CAMP_SUPPLY,CAMP_ENTRY,legacyCampRoad,LEGACY_CAMP_SUPPLY,LEGACY_CAMP_ENTRY} from './camp-layout.js';
import {climateAt} from './environment.js';
import {airportGate} from './regional-detail.js';
                                      
import {roadPaths,samplePath,       } from './regional-destinations.js';
                                                                              
                                                                                          
                                                                                                                                                                                                                    
                                                                                                                                                                                                      
const length=(p     )=>p.slice(1).reduce((s,b,i)=>s+Math.hypot(b.x-p[i] .x,b.z-p[i] .z),0);
function legacyRoutes(entry       ,gate=0,detour=false,modern=false)               {const roads=roadPaths(entry);roads.camp=[{x:4.5,z:entry},{x:4.5,z:entry-4.5},{x:4.5,z:-4},{x:11,z:-7},{x:17,z:-7},{x:18,z:-9}];return [
 {id:'airport',path:[{x:-8,z:-1},...roads.airport.slice().reverse(),{x:2,z:entry+1.7},{x:.7,z:entry+1.7}],speed:.55,length:1.65,width:.63},
 {id:'camp',path:[{x:modern?8.3:6.2,z:entry-2.1},{x:4.5,z:entry-4.5},...(detour?[{x:7.5,z:entry-5.5},{x:7.5,z:-2},{x:10,z:-5}]:roads.camp.slice(2)),{x:18.8,z:-8.0}],speed:.38,length:1.7,width:.65},
 {id:'halloween',path:[{x:6.4,z:entry+2.1},{x:4.5,z:entry+5},...roads.halloween.slice(2),{x:-11.1,z:46.7}],speed:.43,length:1.3,width:.55},
 {id:'camp-supply',path:[{x:9.9,z:entry-2.9},{x:4.5,z:entry-4.5},...(detour?[{x:7.5,z:entry-5.5},{x:7.5,z:-2},{x:10,z:-5}]:roads.camp.slice(2,4)),{x:13.8,z:-7},{x:15.6,z:-5.1}],speed:.27,length:1.55,width:.62},
 {id:'ground-tug',path:[{x:-12.6,z:-5.7},{x:-13.0,z:-7.1},{x:-13.2,z:airportGate(gate).z+.5}],speed:.20,length:.90,width:.42}
 ]}
export const vehicleRoutes=legacyRoutes;
export const CAMP_BYPASS=(entry       )     =>[{x:4.5,z:entry-4.5},{x:7.5,z:entry-5.5},{x:7.5,z:-2},{x:10,z:-5},{x:18.8,z:-8}];
export const CROSSINGS=[{x:-12.1,z:45},{x:17.9,z:-8.4}]         ;
export function lanePath(path     ,offset=.57)     {return path.map((p,i)=>{if(!i||i===path.length-1)return {...p};const a=path[i-1] ,b=path[i+1] ,dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1;return {x:p.x+dz/n*offset,z:p.z-dx/n*offset}})}
export const pathFor=(r             ,leg    ,lane=false)=>{const p=leg?r.path.slice().reverse():r.path;if(!lane||r.id==='ground-tug')return p;const out=lanePath(p);
 // Shared fork approach is identical for the main road and bypass, so a driver
 // can switch intentions before reaching the fork without changing its position.
 if(['camp','camp-supply'].includes(r.id)){const i=leg?p.length-2:1,j=leg?i+1:i-1,a=p[j] ,b=p[i] ,dx=leg?a.x-b.x:b.x-a.x,dz=leg?a.z-b.z:b.z-a.z,n=Math.hypot(dx,dz)||1;out[i]={x:b.x+dz/n*.57,z:b.z-dx/n*.57}}return out};
export function compactRoutes(entry       ,smooth=true,scene=true)               {const path=scene?CAMP_ROAD(entry):legacyCampRoad(entry),supply=scene?CAMP_SUPPLY:LEGACY_CAMP_SUPPLY,entrance=scene?CAMP_ENTRY:LEGACY_CAMP_ENTRY,a={x:6.8,z:entry-2.0},b={x:12.5,z:entry-3.5};return [
{id:'camp',path:smooth?roundedRoad([a,...path.slice(1)],.42):[a,...path.slice(1)],speed:.30,length:1.35,width:.60},
{id:'camp-supply',path:smooth?roundedRoad([b,...path.slice(1,-1),{x:entrance.x+.6,z:supply.z},supply],.42):[b,...path.slice(1,-1),{x:entrance.x+.6,z:supply.z},supply],speed:.25,length:1.4,width:.62}]}
const routeFor=(entry       ,m         ,t             )=> (m.compact?compactRoutes(entry,m.smoothRoads===true,m.scene189===true):legacyRoutes(entry,m.tugGate??0,t.detour??false,t.lane??false)).find(r=>r.id===t.id) ;

export function tripPose(r             ,t             ,fraction=1){const path=pathFor(r,t.leg,t.lane),len=length(path),p=t.previous+(t.progress-t.previous)*Math.max(0,Math.min(1,fraction));const pose=samplePath(path,len? p/len:0);if(!t.moving&&t.progress===0&&t.trips>0)pose.heading+=Math.PI;return {...pose,moving:t.moving,id:t.id,length:r.length,width:r.width}}
const supplyTrip=(clock       )             =>({id:'camp-supply',leg:0,progress:0,previous:0,due:clock+150,moving:false,waited:0,trips:0,lane:true});
export function createMobility(clock       ,compact=false)         {if(compact)return {compact:true,smoothRoads:true,scene189:true,vehicles:[{...supplyTrip(clock),lane:false},{id:'camp',leg:0,progress:0,previous:0,due:clock+32,moving:false,waited:0,trips:0,lane:false}],blocked:0,completed:0};return {vehicles:[supplyTrip(clock),{id:'airport',leg:0,progress:0,previous:0,due:clock+218,moving:false,waited:0,trips:0},{id:'camp',leg:0,progress:0,previous:0,due:clock+32,moving:false,waited:0,trips:0,lane:true},{id:'halloween',leg:0,progress:0,previous:0,due:clock+95,moving:false,waited:0,trips:0},{id:'ground-tug',leg:0,progress:0,previous:0,due:clock+158,moving:false,waited:0,trips:0}],blocked:0,completed:0}}
                                                         
function discs(b     ){const radius=b.width*.5,half=Math.max(0,b.length*.5-radius);return [-half,0,half].map(k=>({x:b.x+Math.sin(b.heading)*k,z:b.z+Math.cos(b.heading)*k,radius}))}
export function bodiesOverlap(a     ,b     ){const axis=(q     )=>[{x:Math.sin(q.heading),z:Math.cos(q.heading)},{x:Math.cos(q.heading),z:-Math.sin(q.heading)}],aa=axis(a),bb=axis(b),dot=(p   ,q   )=>p.x*q.x+p.z*q.z;const delta={x:b.x-a.x,z:b.z-a.z};return [...aa,...bb].every(v=>Math.abs(dot(delta,v))<Math.abs(dot(aa[0] ,v))*(a.length/2+.055)+Math.abs(dot(aa[1] ,v))*(a.width/2+.055)+Math.abs(dot(bb[0] ,v))*(b.length/2+.055)+Math.abs(dot(bb[1] ,v))*(b.width/2+.055))}
export function pedestrianConflicts(body     ,p   ,margin=.18){
 const dx=p.x-body.x,dz=p.z-body.z,forward=dx*Math.sin(body.heading)+dz*Math.cos(body.heading),side=dx*Math.cos(body.heading)-dz*Math.sin(body.heading);
 return Math.abs(forward)<body.length/2+margin&&Math.abs(side)<body.width/2+margin;
}
export function worldRoadBodies(w      )       {const out       =[];const d=w.advanced.district;if(!d)return out;const add=(a                    ,b                     ,big=false)=>{const dx=(b?.x??a.x)-a.x,dz=(b?.y??a.y)-a.y,n=Math.hypot(dx,dz)||1;out.push({x:a.x+.5+dz/n*.36,z:a.y+.5-dx/n*.36,heading:Math.atan2(dx,dz),length:big?1.55:1.2,width:big?.67:.54})};for(const c of w.citizens)if(d.traffic?.cars[c.id]?.state==='moving')add(c.position,c.path[0]);for(const t of d.network?.trips??[])if(t.index!==undefined&&t.path[t.index])add(t.path[t.index] ,t.path[t.index+1]);for(const b of w.businesses)for(const h of b.shipments){const t=h.trip;if(t?.phase==='driving'&&t.path[t.index])add(t.path[t.index] ,t.path[t.index+1],true)}for(const t of Object.values(d.flow?.returning??{}))if(!t.parked&&t.path[t.index])add(t.path[t.index] ,t.path[t.index+1],true);return out}
export function mobilityPoses(w      ,fraction=1){const m=w.advanced.district?.regional?.operations?.mobility,n=w.advanced.district?.network;if(!m||!n)return [];return m.vehicles.map(t=>tripPose(routeFor(n.entry.y+.5,m,t),t,fraction))}
const claimCache=new WeakMap                                             ();
export function regionalRoadClaims(w      ){const m=w.advanced.district?.regional?.operations?.mobility,n=w.advanced.district?.network;if(!m||!n)return [];const signature=m.vehicles.map(v=>v.leg+':'+v.progress+':'+v.crossing+':'+v.lane+':'+v.detour).join('|'),cached=claimCache.get(m);if(cached?.signature===signature)return cached.claims;const keys=new Set        (),entry=n.entry.y,roads=new Set([...n.approach,...n.built]);const shuttle=m.vehicles.find(v=>v.id==='airport');
 if(shuttle?.crossing==='waiting'){
   // Meter only inbound directions while the intersection drains. Outbound vehicles retain right-of-way.
   keys.add('1,'+entry+':1,0');keys.add('6,'+entry+':-1,0');
 }
 if(shuttle?.crossing==='reserved'){for(let x=1;x<=6;x++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[0,0]])keys.add(x+','+entry+':'+dx+','+dy)}
 for(const body of mobilityPoses(w)){if(body.id==='ground-tug'||body.id==='airport')continue;for(const p of discs(body)){for(let x=Math.floor(p.x)-1;x<=Math.floor(p.x)+1;x++)for(let y=Math.floor(p.z)-1;y<=Math.floor(p.z)+1;y++){if(x<0||y<0||x>=64||y>=64||!roads.has(y*64+x)||Math.hypot(x+.5-p.x,y+.5-p.z)>p.radius+.45)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[0,0]])keys.add(x+','+y+':'+dx+','+dy)}}}
 const claims=[...keys];claimCache.set(m,{signature,claims});return claims}
export function advanceMobility(w      ,m         ,clock       ,airportReady        ,gateOpen        ,campReady=true,supplyReady=true){if(m.compact){if(!m.smoothRoads&&m.vehicles.every(v=>!v.moving&&v.progress===0))m.smoothRoads=true;const n=w.advanced.district?.network;if(!n)return;const entry=n.entry.y+.5,city=worldRoadBodies(w);for(const v of m.vehicles){v.previous=v.progress;if(!v.moving){if(clock<v.due||v.id==='camp'&&!campReady||v.id==='camp-supply'&&v.leg===0&&!supplyReady||m.vehicles.some(q=>q!==v&&q.moving))continue;v.moving=true}const r=routeFor(entry,m,v),p=pathFor(r,v.leg,v.lane),total=length(p),potential=Math.min(total,v.progress+r.speed*(climateAt(w.seed,w.tick).wet?.82:1));const walkers=(w.advanced.district?.regional?.operations?.camp.externalGuests??[]).filter(g=>g.moving&&g.stage!=='travelling'&&g.stage!=='departed');let next=v.progress;for(let i=1;i<=5;i++){const at=v.progress+(potential-v.progress)*i/5,body={...samplePath(p,at/total),length:r.length,width:r.width};if(walkers.some(g=>pedestrianConflicts(body,g))){m.pedestrianYields=(m.pedestrianYields??0)+1;break}if([...city,...m.vehicles.filter(q=>q!==v).map(q=>tripPose(routeFor(entry,m,q),q))].some(q=>bodiesOverlap(body,q)))break;next=at}if(next<=v.progress+1e-6){v.waited++;m.blocked++;continue}v.progress=next;if(next>=total-1e-5){v.trips++;m.completed++;const residual=Math.max(0,total-v.previous);v.leg=v.leg===0?1:0;v.previous=residual;v.progress=0;v.moving=false;v.due=clock+(v.id==='camp'?180:v.leg?34:380)}}return}
 const n=w.advanced.district?.network;if(!n)return;if(!m.vehicles.some(v=>v.id==='camp-supply'))m.vehicles.push(supplyTrip(clock));const entry=n.entry.y+.5,others=worldRoadBodies(w);const eligible=m.vehicles.slice().sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
 for(const t of eligible){let r=routeFor(entry,m,t),p=pathFor(r,t.leg,t.lane),total=length(p);t.previous=t.progress;
  if(!t.moving){if(clock<t.due)continue;if(t.id==='airport'&&t.leg===0&&!airportReady)continue;if(t.id==='ground-tug'&&!gateOpen)continue;if(t.id==='camp'&&!campReady)continue;if(t.id==='camp-supply'&&t.leg===0&&!supplyReady)continue;if(t.id!=='ground-tug'){t.lane=true;if(t.id==='camp'||t.id==='camp-supply'){
    // Choose the authored parallel forest road only when the main corridor is occupied.
    const blockers=[...others,...m.vehicles.filter(q=>q.id!==t.id).map(q=>tripPose(routeFor(entry,m,q),q))];
    const main=pathFor(vehicleRoutes(entry).find(q=>q.id==='camp') ,t.leg,true);
    const competing=m.vehicles.find(q=>q.id!==t.id&&['camp','camp-supply'].includes(q.id)&&q.moving&&q.leg===t.leg&&!q.detour);
    const blockedMain=!!competing||blockers.some(b=>b.z>-5&&b.z<entry-5&&Math.abs(b.x-4.5)<1.5);
    const blockedBypass=blockers.some(b=>b.z>-4&&b.z<entry-5&&Math.abs(b.x-7.5)<1.5);
    t.detour=blockedMain&&!blockedBypass;if(t.detour)m.detours=(m.detours??0)+1;
   }r=routeFor(entry,m,t);p=pathFor(r,t.leg,t.lane);total=length(p)}t.moving=true}
  if(t.lane&&t.leg===0&&t.progress>0&&!t.detour&&['camp','camp-supply'].includes(t.id)&&t.progress<Math.hypot(p[1] .x-p[0] .x,p[1] .z-p[0] .z)-.05){
    const vehicles=m.vehicles.filter(q=>q!==t),blockers=[...others,...vehicles.map(q=>tripPose(routeFor(entry,m,q),q))];
    const slow=vehicles.some(q=>['camp','camp-supply'].includes(q.id)&&q.moving&&q.leg===0&&!q.detour&&q.progress>t.progress+1&&routeFor(entry,m,q).speed<r.speed);
    const mainBlocked=slow||blockers.some(b=>b.z>-5&&b.z<entry-5&&Math.abs(b.x-4.5)<1.3);
    const bypassBlocked=blockers.some(b=>b.z>-4&&b.z<entry-5&&Math.abs(b.x-7.5)<1.3);
    if(mainBlocked&&!bypassBlocked){t.detour=true;m.detours=(m.detours??0)+1;m.reroutes=(m.reroutes??0)+1;r=routeFor(entry,m,t);p=pathFor(r,t.leg,true);total=length(p)}
  }
  const potential=Math.min(total,t.progress+r.speed);
  // At marked crossings pedestrians have priority; only check actually moving actors.
  const q0=samplePath(p,t.progress/total),q1=samplePath(p,potential/total);
  // Reserve only the conflicted forest fork, not the entire region. Vehicles outside
  // this envelope continue independently in their respective directional lanes.
  if(t.id!=='ground-tug'){
   const nearFork=(q   )=>Math.hypot(q.x-4.5,q.z-(entry-4.5))<3.85;
   if(t.junction&&!nearFork(q0)&&!nearFork(q1))delete t.junction;
   if(nearFork(q1)&&!t.junction){if(m.vehicles.some(q=>q!==t&&q.junction)){t.waited++;m.blocked++;continue}t.junction=true}
  }
  const ops=w.advanced.district?.regional?.operations;
  const walking=[...(ops?.hollow.residents??[]),...(ops?.camp.externalGuests??[])].filter(a=>a.moving);
  const yielding=t.id!=='ground-tug'&&CROSSINGS.some(c=>Math.hypot(q1.x-c.x,q1.z-c.z)<1.5&&Math.hypot(q0.x-c.x,q0.z-c.z)> .7&&walking.some(a=>Math.hypot(a.x-c.x,a.z-c.z)<.9));
  if(yielding){m.pedestrianYields=(m.pedestrianYields??0)+1;t.waited++;m.blocked++;continue}

  if(t.id==='airport'){const entry=n.entry.y+.5,proposed=samplePath(p,potential/total),current=samplePath(p,t.progress/total),near=(q   )=>q.x>=0&&q.x<=6&&Math.abs(q.z-entry)<2.25;
   if(t.crossing==='reserved'&&!near(current)&&!near(proposed))delete t.crossing;
   if(near(proposed)&&t.crossing!=='reserved'){t.crossing='waiting';const busy=others.some(b=>b.x>1.15&&b.x<6.25&&Math.abs(b.z-entry)<1.4);if(busy){t.waited++;m.blocked++;continue}t.crossing='reserved'}
  }
  const blocked=(at       )=>{const c={...samplePath(p,at/total),length:r.length,width:r.width};return [...others,...m.vehicles.filter(q=>q.id!==t.id).map(q=>tripPose(routeFor(entry,m,q),q))].some(b=>bodiesOverlap(c,b))};
  let next=t.progress;for(let i=1;i<=5;i++){const q=t.progress+(potential-t.progress)*i/5;if(blocked(q))break;next=q}
  if(next<=t.progress+1e-6){t.waited++;m.blocked++;continue}t.progress=next;if(t.progress>=total-.00001){t.moving=false;delete t.crossing;delete t.junction;t.trips++;m.completed++;t.leg=t.leg===0?1:0;t.progress=0;t.previous=0;t.due=clock+(t.id==='airport'?(t.leg===1?18:180):t.id==='ground-tug'?35:t.id==='camp'?180:t.id==='camp-supply'?(t.leg===1?34:380):100)}
 }
}
export function mobilityValid(m         ,entry       ){if(!m||!Array.isArray(m.vehicles)||!(m.compact?[2]:[4,5]).includes(m.vehicles.length)||!Number.isSafeInteger(m.blocked)||m.blocked<0||!Number.isSafeInteger(m.completed)||m.completed<0||[m.detours,m.reroutes,m.pedestrianYields].some(v=>v!==undefined&&(!Number.isSafeInteger(v)||v<0)))return false;return new Set(m.vehicles.map(v=>v.id)).size===m.vehicles.length&&(m.compact?['camp','camp-supply']:['airport','camp','halloween','ground-tug']).every(id=>m.vehicles.some(v=>v.id===id))&&m.vehicles.every(v=>{const r=routeFor(entry,m,v),len= r?length(pathFor(r,v.leg,v.lane)):0;return !!r&&[0,1].includes(v.leg)&&Number.isFinite(v.progress)&&v.progress>=0&&v.progress<=len+1e-5&&Number.isFinite(v.previous)&&v.previous>=0&&v.previous<=len+1e-5&&typeof v.moving==='boolean'&&(v.crossing===undefined||['waiting','reserved'].includes(v.crossing))&&(v.junction===undefined||typeof v.junction==='boolean')&&(v.lane===undefined||typeof v.lane==='boolean')&&(v.detour===undefined||typeof v.detour==='boolean')&&[v.due,v.trips,v.waited].every(n=>Number.isSafeInteger(n)&&n>=0)})}
