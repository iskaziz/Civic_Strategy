import {residentAgenda,stationPartner} from './enterprise-life.js';
import {isRegionalVisitor} from './regional-destinations.js';
import {specialty,serviceKind,serviceSeconds,currentRecipe,specialVisit} from './business-specialty.js';
import {activityManufacture} from './flow.js';
// Deterministic activity-second tasks. The economic ledger is still posted by Engine.
                                                             
                                                         
import {districtDoorCell} from './district.js';
import {interiorPath,wallKey} from './living.js';
import {includesRoomCell,needsFor} from './production.js';
import {serviceWorkStation,tableChairSide} from './business-performance.js';
import {startConversation,conversationPartner,finishConversation,conversationApproach} from './social-routine.js';
import {routineTemperament} from "./character.js";
                                                                                                               
                                                                                                                                                                                                                                                                                                                                                                                                                                                              
                                                                                                                                         
export const enableRoutines=(w      )=>{const d=w.advanced.district;if(d&&!d.routines){d.routines={seconds:0,people:{},completed:{},workCredit:{}};for(const p of w.plots.filter(p=>d.active.includes(p.id)&&p.kind==='housing'&&p.owner==='independent'&&!d.interiors[p.id])){const rotation=p.door.y>=p.y+4?0:p.door.x>=p.x+4?1:p.door.y<p.y?2:3;d.interiors[p.id]={rotation,floor:'wood',items:[{kind:'bed',x:0,y:0,rotation:0},{kind:'bed',x:5,y:0,rotation:0},{kind:'table',x:2,y:2,rotation:0},{kind:'sofa',x:4,y:4,rotation:1},{kind:'sink',x:0,y:3,rotation:0},{kind:'wardrobe',x:3,y:0,rotation:0}].filter(q=>!same(q,districtDoorCell(rotation)))                         }}}return w};
const same=(a      ,b      )=>a.x===b.x&&a.y===b.y;
const pointKey=(p      )=>p.x+','+p.y;
const roomAt=(w      ,plot       ,level=0)=>level?w.advanced.district?.upper?.[plot]?.[level-1]:w.advanced.district?.interiors[plot];
const floorOf=(r        )=>r.level??0;
function floorPeers(s             ,r        ){return Object.values(s.people).filter(q=>q!==r&&q.plot===r.plot&&floorOf(q)===floorOf(r))}
function blockedCells(s             ,r        ){return new Set(floorPeers(s,r).map(q=>pointKey(q.pos)))}
function routineMove(w      ,r        ,s             ){const next=r.path[0];if(!next)return;const previous={...r.pos};const moved=()=>{r.previous=previous;r.movedAt=s.seconds+(r.exiting?1:0)};
 const i=roomAt(w,r.plot,floorOf(r)) ,blocked=blockedCells(s,r);
 if(blocked.has(pointKey(next))){r.blocked=(r.blocked??0)+1;const end=r.path.at(-1) ;const path=interiorPath(i,r.pos,end,blocked);if(path.length>1)r.path=path.slice(1);
 // Yield a contested cell by temporarily stepping sideways. Keep the original goal.
 else if(r.blocked>=3){for(const side of [{x:r.pos.x+1,y:r.pos.y},{x:r.pos.x-1,y:r.pos.y},{x:r.pos.x,y:r.pos.y+1},{x:r.pos.x,y:r.pos.y-1}]){if(!validCell(i,side)||!connected(i,r.pos,side)||blocked.has(pointKey(side)))continue;const route=interiorPath(i,side,end);if(route.length){r.pos=side;r.path=route.slice(1);r.blocked=0;moved();return}}}else return;
 }
 if(r.path.length&&!blocked.has(pointKey(r.path[0] ))){r.pos=r.path.shift() ;r.blocked=0;moved()}
}
function startStairs(w      ,r        ,to       ){const i=roomAt(w,r.plot,floorOf(r));if(!i||!roomAt(w,r.plot,to))return false;const path=interiorPath(i,r.pos,districtDoorCell(i.rotation));if(!path.length)return false;r.path=path.slice(1);r.stairTo=to;r.stairSeconds=3;r.task='idle';r.remaining=0;r.ready=false;delete r.partner;delete r.item;delete r.kind;return true}
function stepStairs(w      ,r        ,s             ){if(r.stairTo===undefined)return false;if(r.path.length){routineMove(w,r,s);return true}
 if((r.stairSeconds??0)>0){r.stairSeconds --;return true}
 const next=floorOf(r)+Math.sign(r.stairTo-floorOf(r)),i=roomAt(w,r.plot,next);if(!i)return false;const door=districtDoorCell(i.rotation),blocker=Object.values(s.people).find(q=>q!==r&&q.plot===r.plot&&floorOf(q)===next&&same(q.pos,door));
 const land=(q        ,level       ,cell      )=>{q.level=level;q.pos=cell;delete q.previous;delete q.movedAt;if(level===q.stairTo){delete q.stairTo;delete q.stairSeconds;if(q.serviceFloor===level&&!q.exiting){q.task='queue';q.ready=true}}else q.stairSeconds=3};
 if(blocker){if(blocker.stairTo===undefined||blocker.path.length||(blocker.stairSeconds??1)>0||floorOf(blocker)+Math.sign(blocker.stairTo-floorOf(blocker))!==floorOf(r))return true;const previous=floorOf(r),current=r.pos;land(blocker,previous,current);land(r,next,door);return true}
 land(r,next,door);return true
}
const duration                           ={cook:22,serve:15,stock:18,work:25,sit:20,sleep:45,eat:18,wash:15,dress:15,queue:15,idle:5,chat:18};
const tasks                                      ={bed:'sleep',sofa:'sit',seat:'sit',table:'eat',kitchen:'cook',counter:'serve',machine:'work',shelf:'stock',register:'serve',fridge:'stock',sink:'wash',wardrobe:'dress',storage:'stock'};
const productive=(t            )=>['cook','serve','stock','work','wash'].includes(t);
export function pedestrianFine(w      ,c        ){const d=w.advanced.district;return !!d?.routines&&d.traffic?.cars[c.id]?.state!=='moving'&&!d.traffic?.cars[c.id]?.alighting&&!(d.rides?.[c.id]&&d.rides[c.id] .arrive===undefined)}
function context(w      ,c        ){const d=w.advanced.district ,p=w.plots.find(p=>p.id===(c.activity==='home'?w.households.find(h=>h.id===c.household)?.home:c.target));if(!p||c.path.length||!same(c.position,p.door)||!d.interiors[p.id]||d.projects[p.id])return;const b=w.businesses.find(b=>b.plot===p.id&&!b.retired);
 if(c.activity==='work'&&b?.open&&b.staff.includes(c.id))return {p,b,role:'staff'         };
 if(c.activity==='shop'&&b?.open&&b.stock>0&&(d.manual.includes(b.id)||!!d.streetLife)&&d.queue[c.id]?.firm===b.id)return {p,b,role:'customer'         };
 if(c.activity==='home'&&p.kind==='housing'&&w.households.some(h=>h.id===c.household&&h.home===p.id))return {p,b,role:'resident'         };
}
function validCell(i             ,p      ){return includesRoomCell(i,p.x,p.y)&&!i.items.some(q=>same(p,q))}
function connected(i             ,a      ,b      ){const k=wallKey(a,b);return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1&&(!(i.walls??[]).includes(k)||(i.doors??[]).includes(k))}
function validRoutine(i             ,r        ){if(!validCell(i,r.pos)||!r.path.every((p,j)=>validCell(i,p)&&connected(i,j?r.path[j-1] :r.pos,p)))return false;if(!r.item)return true;const end=r.path.at(-1)??r.pos;return i.items.some(q=>same(q,r.item )&&q.kind===r.kind)&&connected(i,end,r.item)}
export function pruneRoutines(w      ){const d=w.advanced.district,s=d?.routines;if(!d||!s)return;for(const [id,r] of Object.entries(s.people)){const c=w.citizens.find(c=>c.id===id),ctx=c&&context(w,c);if(c&&r.exiting){const i=roomAt(w,r.plot,floorOf(r));if(i&&validRoutine(i,r))continue;delete s.people[id];continue}if(!ctx||ctx.p.id!==r.plot||ctx.role!==r.role){delete s.people[id];continue}const i=roomAt(w,r.plot,floorOf(r));if(!i){delete s.people[id];continue}if(!validRoutine(i,r)){if(!validCell(i,r.pos)){delete s.people[id];continue}r.path=[];delete r.stairTo;delete r.stairSeconds;r.task='idle';r.remaining=0;r.ready=false;delete r.partner;delete r.serviceStage;delete r.item;delete r.kind}}}
function preferred(w      ,c        ,r        ,b                   )           {const n=needsFor(w,c.id),hour=w.tick%48,temper=routineTemperament(c.id);
 if(r.role==='customer')return ['counter','register'];
 if(r.role==='resident')return residentAgenda(hour/2,n.energy,n.hunger,n.comfort,r.task,c.age<18,temper.leisure);
 const breakDue=n.energy<45||n.comfort<35||r.completed>0&&r.completed%temper.breakEvery===0&&r.task!=='sit'&&r.task!=='eat';
 const list           =b?.specialty==='clinic'?['table','bed','sink','counter','shelf']:b?.specialty==='school'?['table','shelf','counter','register']:b?.specialty==='hotel'?['bed','counter','storage','sink']:b?.sector==='food'?['kitchen','counter','sink','fridge']:b?.sector==='retail'?['shelf','counter','register','storage']:['machine','counter','storage'];
 const offset=(r.completed+Number(c.id.slice(1)))%list.length;const demand=Object.values(w.advanced.district .queue).some(q=>q.firm===b?.id);const batch=b&&currentRecipe(b)?b.specialtyOps?.batch:undefined,station                   =b&&currentRecipe(b)?!batch?'sink':batch.stage==='prepared'?'kitchen':'counter':undefined;return [...(demand?['counter','register']              :[]),...(station?[station]:[]),...(breakDue?['seat','sofa','table']              :[]),...list.slice(offset),...list.slice(0,offset)];
}
function choose(w      ,c        ,r        ,b                   ,i             ,s             ){const peers=Object.entries(s.people).filter(([id,q])=>id!==c.id&&q.plot===r.plot&&floorOf(q)===floorOf(r));const occupied=new Set(peers.map(([,q])=>pointKey(q.path.at(-1)??q.pos)));const attending=r.role==='staff'?peers.filter(([,q])=>q.role==='customer'&&q.serviceStage&&q.item&&q.kind&&serviceWorkStation(b?.specialty,q.kind)).map(([,q])=>q.item ):[];const kinds=preferred(w,c,r,b);if(attending.length&&b&&['clinic','school'].includes(b.specialty??'')){const priorities=i.items.filter(q=>attending.some(a=>same(a,q))).map(q=>q.kind);if(priorities.length&&!Object.values(s.people).some(q=>q.plot===r.plot&&q.role==='customer'&&q.task==='queue'&&!q.ready))kinds.unshift(...priorities);}
 for(const kind of kinds)for(const item of i.items.filter(q=>q.kind===kind).sort((a,b)=>Number(attending.some(q=>same(q,b)))-Number(attending.some(q=>same(q,a))))){
  // A counter has one staff and one customer interaction slot on distinct cells.
  if(peers.some(([,q])=>q.item&&same(q.item,item)&&(q.role===r.role||!['counter','register'].includes(kind)&&!(r.role==='staff'&&q.role==='customer'&&q.serviceStage&&serviceWorkStation(b?.specialty,kind)))))continue;
  for(const cell of [{x:item.x+1,y:item.y},{x:item.x-1,y:item.y},{x:item.x,y:item.y+1},{x:item.x,y:item.y-1}].sort((a,b)=>item.kind==='table'&&r.role!=='staff'?Math.abs(tableChairSide(b,item))-Math.abs(tableChairSide(a,item)):0)){
   if(!validCell(i,cell)||occupied.has(pointKey(cell))||!connected(i,cell,item))continue;
   const path=interiorPath(i,r.pos,cell);if(!path.length)continue;
   const task=r.role==='customer'?'queue':r.role==='resident'&&kind==='fridge'?'eat':r.role==='staff'&&serviceWorkStation(b?.specialty,kind)?'work':tasks[kind]??'idle';
   Object.assign(r,{task,item:{x:item.x,y:item.y},kind,path:path.slice(1),remaining:duration[task],ready:false});return;
  }
 }
 // Find a genuinely free waiting cell away from the entrance instead of reserving equipment.
 const cells=Array.from({length:36},(_,k)=>({x:k%6,y:Math.floor(k/6)}));const approach=(p      )=>i.items.some(q=>connected(i,p,q))?20:0;const used=new Set(peers.map(([,p])=>pointKey(p.path.at(-1)??p.pos)));
 for(const cell of cells.sort((a,b)=>approach(a)-approach(b)+Math.abs(a.x-r.pos.x)+Math.abs(a.y-r.pos.y)-Math.abs(b.x-r.pos.x)-Math.abs(b.y-r.pos.y))){if(same(cell,districtDoorCell(i.rotation))||used.has(pointKey(cell))||!validCell(i,cell))continue;const path=interiorPath(i,r.pos,cell);if(path.length){r.path=path.slice(1);break}}
 r.task=r.role==='customer'?'queue':'idle';delete r.item;delete r.kind;r.remaining=r.role==='customer'?duration.queue:duration.idle;r.ready=false;
}
function preferredFloor(w      ,c        ,r        ,b                   ){if(r.role==='customer')return 0;const upper=w.advanced.district?.upper?.[r.plot]??[];if(!upper.length)return 0;const prefs=preferred(w,c,r,b);const demand=r.role==='staff'&&Object.values(w.advanced.district .queue).some(q=>q.firm===b?.id);if(demand&&b?.staff[0]===c.id)return 0;
 const options=[roomAt(w,r.plot,0) ,...upper].map((i,level)=>({level,score:Math.min(...i.items.filter(q=>prefs.includes(q.kind)&&!['counter','register'].includes(q.kind)&&[{x:q.x+1,y:q.y},{x:q.x-1,y:q.y},{x:q.x,y:q.y+1},{x:q.x,y:q.y-1}].some(cell=>validCell(i,cell)&&connected(i,cell,q)&&interiorPath(i,districtDoorCell(i.rotation),cell).length>0)).map(q=>prefs.indexOf(q.kind)),999)})).filter(q=>q.score<999);
 if(!options.length)return 0;options.sort((a,b)=>a.score-b.score||Number(b.level===floorOf(r))-Number(a.level===floorOf(r))||a.level-b.level);const current=options.find(q=>q.level===floorOf(r));const best=options[0] ;return current&&current.score<=best.score?current.level:best.level
}
function complete(w      ,c        ,r        ,s             ){const n=needsFor(w,c.id),clamp=(x       )=>Math.max(0,Math.min(100,x));
 if(r.task==='queue'||r.role==='customer'&&r.serviceStage!==undefined){r.ready=true;s.completed[c.id]=(s.completed[c.id]??0)+1;return}
 if(r.task!=='idle'){r.completed++;s.completed[c.id]=(s.completed[c.id]??0)+1;}
 if(r.task==='sit'||r.task==='sleep'){n.energy=clamp(n.energy+(r.task==='sleep'?14:8));n.comfort=clamp(n.comfort+6)}
 if(r.task==='eat'){n.comfort=clamp(n.comfort+4);n.energy=clamp(n.energy+3)} // does not invent food or override purchased meal accounting
 if(r.task==='wash'||r.task==='dress')n.comfort=clamp(n.comfort+5);
 if(r.role==='staff'){activityManufacture(w,c,r.task,r.kind)}if(r.role==='staff'&&productive(r.task))n.energy=clamp(n.energy-2);
 r.remaining=0;
}
export function advanceRoutines(w      ){const d=w.advanced.district,s=d?.routines;if(!d||!s)return;s.seconds++;pruneRoutines(w);
 const rank=new Map(Object.keys(d.queue).map((id,j)=>[id,j]));const ordered=[...w.citizens].sort((a,b)=>{const ai=rank.get(a.id)??-1,bi=rank.get(b.id)??-1;return ai<0&&bi<0?(s.people[b.id]?.blocked??0)-(s.people[a.id]?.blocked??0):ai<0?-1:bi<0?1:ai-bi});
 for(const c of ordered){if(isRegionalVisitor(w,c.id))continue;const ctx=context(w,c);if(!ctx)continue;const ground=d.interiors[ctx.p.id] ,door=districtDoorCell(ground.rotation);
  if(!s.people[c.id]&&Object.values(s.people).some(q=>q.plot===ctx.p.id&&floorOf(q)===0&&same(q.pos,door)))continue;
  const r=s.people[c.id]??={plot:ctx.p.id,role:ctx.role,pos:door,path:[],task:'idle',remaining:0,completed:0,productive:0,level:0,enteredAt:s.seconds};
  const i=roomAt(w,r.plot,floorOf(r)) ;if(r.ready||r.exiting)continue;if(r.role==='customer'&&r.task!=='queue')r.waitSeconds=(r.waitSeconds??0)+1;if(stepStairs(w,r,s))continue;
  if(r.path.length){routineMove(w,r,s);continue}
  if(r.task==='chat'){const partner=conversationPartner(w,c.id,r,i);if(!partner){r.task='idle';r.remaining=0;delete r.partner;continue}if(c.id.localeCompare(partner[0])<0){const q=partner[1];r.remaining=Math.max(0,Math.min(r.remaining,q.remaining)-1);q.remaining=r.remaining;if(!r.remaining){finishConversation(w,c.id,partner[0]);for(const [id,p] of [[c.id,r],partner]                      ){p.task='idle';p.remaining=5;delete p.partner;p.completed++;s.completed[id]=(s.completed[id]??0)+1}}}continue}if(r.remaining<=0){if(startConversation(w,c.id,r,i))continue;const socialPath=conversationApproach(w,c.id,r,i);if(socialPath){r.path=socialPath;r.task='idle';r.remaining=0;delete r.item;delete r.kind;continue}const target=preferredFloor(w,c,r,ctx.b);if(target!==floorOf(r)&&startStairs(w,r,target))continue;choose(w,c,r,ctx.b,i,s);continue}
  if(r.task==='queue'&&!Object.values(s.people).some(q=>q.plot===r.plot&&floorOf(q)===floorOf(r)&&q.role==='staff'&&!q.path.length&&q.task==='serve'&&q.remaining>0&&q.item&&(!r.item||same(q.item,r.item)||r.role==='customer'))){r.waitSeconds=(r.waitSeconds??0)+1;continue;}
  if(r.role==='staff'&&productive(r.task)){r.productive++;s.workCredit[c.id]=(s.workCredit[c.id]??0)+1}
  if(r.role==='staff'&&r.task==='work'&&ctx.b&&['clinic','school'].includes(ctx.b.specialty??'')){const pair=stationPartner(s.people,c.id,r);if(pair&&pair[1].serviceStage){r.remaining=Math.max(r.remaining,pair[1].remaining);}}
  if(r.serviceStage&&r.role==='customer'&&r.kind!=='bed'&&!Object.values(s.people).some(q=>q.plot===r.plot&&q.role==='staff'&&!q.exiting))continue;if(--r.remaining===0)complete(w,c,r,s);
 }
}
// Departures walk to the physical room entrance before outdoor travel begins.
export function beginRoutineExit(w      ,c        ){const d=w.advanced.district,r=d?.routines?.people[c.id];if(!d||!r)return false;if(r.exiting)return true;delete r.serviceFloor;const i=roomAt(w,r.plot,floorOf(r));if(!i)return false;
 if(floorOf(r)>0){if(!startStairs(w,r,0))return false;r.exiting=true;return true}
 delete r.stairTo;delete r.stairSeconds;const path=interiorPath(i,r.pos,districtDoorCell(i.rotation));if(path.length<=1){delete d.routines .people[c.id];return false}r.path=path.slice(1);r.task='idle';r.remaining=0;delete r.partner;r.exiting=true;r.ready=false;delete r.item;delete r.kind;return true}
export function stepRoutineExit(w      ,c        ){const s=w.advanced.district?.routines,r=s?.people[c.id];if(!s||!r?.exiting)return false;if(stepStairs(w,r,s)){if(floorOf(r)===0&&r.stairTo===undefined)r.exitAt=s.seconds+1;return true}if(r.path.length)routineMove(w,r,s);if(!r.path.length){if(r.exitAt!==undefined)delete s.people[c.id];else r.exitAt=s.seconds+1}return true}

export function routineService(w      ,b         ,id       )                  {const d=w.advanced.district,s=d?.routines;if(!s||!d?.interiors[b.plot])return undefined;const r=s.people[id];if(r?.plot===b.plot&&r.role==='customer'&&r.ready){if(specialVisit(b)&&r.serviceStage!=='visiting'){const rooms=[d.interiors[b.plot] ,...(d.upper?.[b.plot]??[])],diagnosis=b.specialty==='clinic'&&!r.serviceStage&&rooms.some(i=>i.items.some(q=>q.kind==='table')),kind         =diagnosis?'table':serviceKind(b) ;const candidates=rooms.map((i,level)=>({i,level})).filter(({i})=>i.items.some(q=>q.kind===kind&&[{x:q.x+1,y:q.y},{x:q.x-1,y:q.y},{x:q.x,y:q.y+1},{x:q.x,y:q.y-1}].some(cell=>validCell(i,cell)&&connected(i,cell,q)&&interiorPath(i,districtDoorCell(i.rotation),cell).length>0))).sort((a,b)=>Number(b.level===r.serviceFloor)-Number(a.level===r.serviceFloor)||Number(!!b.i.department)-Number(!!a.i.department)||Number(b.level===floorOf(r))-Number(a.level===floorOf(r)));const target=candidates[0];if(!target)return false;if(target.level!==floorOf(r)){if(startStairs(w,r,target.level))r.serviceFloor=target.level;return false}delete r.serviceFloor;const i=target.i,peers=Object.entries(s.people).filter(([k,q])=>k!==id&&q.plot===r.plot&&floorOf(q)===floorOf(r));for(const item of i.items.filter(q=>q.kind===kind)){if(peers.some(([,q])=>q.item&&same(q.item,item)&&!(q.role==='staff'&&serviceWorkStation(b.specialty,kind))))continue;for(const cell of [{x:item.x+1,y:item.y},{x:item.x-1,y:item.y},{x:item.x,y:item.y+1},{x:item.x,y:item.y-1}].sort((a,b)=>item.kind==='table'&&r.role!=='staff'?Math.abs(tableChairSide(b,item))-Math.abs(tableChairSide(a,item)):0)){if(!validCell(i,cell)||!connected(i,cell,item)||peers.some(([,q])=>same(q.path.at(-1)??q.pos,cell)))continue;const path=interiorPath(i,r.pos,cell);if(!path.length)continue;Object.assign(r,{task:kind==='bed'?'sleep':kind==='shelf'?'stock':b.specialty==='restaurant'?'eat':'sit',item:{x:item.x,y:item.y},kind,path:path.slice(1),remaining:diagnosis?15:serviceSeconds(w,b,w.citizens.find(c=>c.id===id) ),ready:false,serviceStage:diagnosis?'diagnosis':'visiting'});return false}}return false}r.ready=false;delete r.serviceStage;delete r.serviceFloor;delete d.queue[id];return true}d.queue[id]={firm:b.id,until:w.tick};return false}
export function routineWork(w      ,c        )                  {const d=w.advanced.district,s=d?.routines;if(!s||!c.employer)return undefined;const b=w.businesses.find(b=>b.id===c.employer);if(!b||!d?.interiors[b.plot])return undefined;return (s.workCredit[c.id]??0)>0}
export function resetRoutineCredit(w      ){const s=w.advanced.district?.routines;if(s)s.workCredit={}}
export function routineValidate(w      ){const s=w.advanced.district?.routines;if(s===undefined)return true;const integer=(v        ,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=max,record=(v        )=>!!v&&typeof v==='object'&&!Array.isArray(v);if(!s||!integer(s.seconds)||!record(s.people)||!record(s.completed)||!record(s.workCredit))return false;const ids=new Set(w.citizens.map(c=>c.id)),point=(p      )=>!!p&&integer(p.x,5)&&integer(p.y,5);for(const o of [s.completed,s.workCredit])if(Object.entries(o).some(([id,v])=>!ids.has(id)||!integer(v)))return false;const slots=new Set        ();for(const [id,r] of Object.entries(s.people)){if(!ids.has(id)||!r||!roomAt(w,r.plot,floorOf(r))||!['staff','customer','resident'].includes(r.role)||!Object.hasOwn(duration,r.task)||r.partner!==undefined&&(r.task!=='chat'||r.partner===id||!ids.has(r.partner))||!point(r.pos)||r.previous!==undefined&&!point(r.previous)||r.movedAt!==undefined&&!integer(r.movedAt,s.seconds)||r.enteredAt!==undefined&&!integer(r.enteredAt,s.seconds)||r.exitAt!==undefined&&!integer(r.exitAt,s.seconds)||!Array.isArray(r.path)||r.path.length>36||!r.path.every(point)||!integer(r.remaining,90)||r.level!==undefined&&!integer(r.level,2)||r.serviceFloor!==undefined&&(!integer(r.serviceFloor,2)||r.role!=='customer'||!roomAt(w,r.plot,r.serviceFloor))||r.stairTo!==undefined&&(!integer(r.stairTo,2)||!roomAt(w,r.plot,r.stairTo)||r.stairTo===floorOf(r)||!integer(r.stairSeconds,3)||!same(r.path.at(-1)??r.pos,districtDoorCell(roomAt(w,r.plot,floorOf(r)) .rotation)))||r.blocked!==undefined&&!integer(r.blocked)||r.waitSeconds!==undefined&&!integer(r.waitSeconds)||!integer(r.completed)||!integer(r.productive)||r.exiting!==undefined&&typeof r.exiting!=='boolean'||r.ready!==undefined&&typeof r.ready!=='boolean'||r.serviceStage!==undefined&&(!['diagnosis','visiting'].includes(r.serviceStage)||r.role!=='customer')||r.ready&&r.task!=='queue'&&r.serviceStage===undefined||r.item!==undefined&&(!point(r.item)||!r.kind)||!validRoutine(roomAt(w,r.plot,floorOf(r)) ,r))return false;if(r.item){const k=r.plot+':'+floorOf(r)+':'+pointKey(r.path.at(-1)??r.pos);if(slots.has(k))return false;slots.add(k)}}return true}
