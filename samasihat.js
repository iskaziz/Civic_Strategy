                                                 
                                                  
/** Fixed survey tied to the original gateway, never the currently acquired plots. */
export function retreatBounds(w      ,fallback              )              {
 const n=w.advanced.district?.network?.bounds;return n?{minx:n.left+1,maxx:n.right,minz:n.top+1,maxz:n.bottom}:fallback
}
                                                               
                                                                                          
export const RETREAT_ROSTER=[
 {id:'jay',name:'Jay',role:'Co-owner · maintenance and guest welcome',model:'pfCommuter',shirt:0x537953},
 {id:'mimi',name:'Mimi',role:'Co-owner · kitchen and wellness programme',model:'pfShopkeeper',shirt:0xb26d79},
 {id:'yati',name:'Kak Yati',role:'Housekeeping',model:'pfBarista',shirt:0x74679a},
 {id:'saladin',name:'Saladin',role:'Guest · Bilik Tepi',model:'pfStudent',shirt:0x397da4},
 {id:'boey',name:'Madam Boey',role:'Guest · Bilik Depan',model:'pfCustomer',shirt:0xc18d45},
 {id:'mansor',name:'Mejar Mansor',role:'Guest · Bilik Enas',model:'pfResident',shirt:0x6d7567},
 {id:'alayna',name:'Alayna',role:'Guest · Bilik Orkid',model:'pfOffice',shirt:0xc58cba}
]         ;
export const RETREAT_LEVEL=2.25;
export const ESTATE={halfWidth:7.1,back:-6.4,front:7.4,plateauWidth:8.2,plateauDepth:8.6}         ;
export const RETREAT_PLAN={halfWidth:2.18,halfDepth:1.78,storey:1.56,gateX:-1.825,gateZ:ESTATE.front,gatePostSpacing:2.35,gatePostWidth:.37}         ;
                                                                                                                                        
export function retreatPortals(b              )                {
 const s=retreatLayout(b),P=RETREAT_PLAN,portal=(id       ,x       ,z       ,elevation       ,axis        ,halfWidth       ,approach       ,clearance       )=>({id,...s.local(x,z),elevation,axis,halfWidth,approach,clearance});
 return [portal('gate',P.gateX,P.gateZ,0,'z',(P.gatePostSpacing-P.gatePostWidth)/2,2.35,.95),portal('front',0,P.halfDepth,0,'z',.40,1.10,.34),portal('back',0,-P.halfDepth,0,'z',.40,1.10,.34),...[-1,1].flatMap(side=>[-1,1].map(row=>portal('room-'+side+'-'+row,side*.792,row*.88,P.storey,'x',.38,.90,.28)))];
}
/** Continuous threshold occupancy and approach, derived entirely from saved actor poses. */
export function portalOpenness(portal              ,actors                                             ){
 let result=0;for(const a of actors){if(Math.abs((a.elevation??0)-portal.elevation)>.50)continue;const dx=Math.abs(a.x-portal.x),dz=Math.abs(a.z-portal.z),normal=portal.axis==='x'?dx:dz,lateral=portal.axis==='x'?dz:dx;if(lateral>portal.halfWidth+.12)continue;if(normal<=portal.clearance)return 1;if(!a.moving)continue;const t=Math.max(0,Math.min(1,(portal.approach-normal)/(portal.approach-portal.clearance)));result=Math.max(result,t*t*(3-2*t))}return result;
}
export function retreatLayout(b              ){
 const x=b.maxx+21.5,z=b.maxz-3.8,local=(a       ,c       )             =>({x:x+a,z:z+c});
 const road=[local(-5.8,Math.max(39,64-z)),local(-5.8,32),local(-4.8,20),local(RETREAT_PLAN.gateX,10),local(RETREAT_PLAN.gateX,RETREAT_PLAN.gateZ),local(-1.55,4.85),local(1.1,4.7),local(1.1,2.6)];
 return {x,z,local,road,parking:road[6] ,shelter:local(-1.825,8.7),entry:road[0] ,house:local(0,0),front:local(0,2.2),back:local(0,-2.2)}
}
export function retreatHeight(b              ,x       ,z       ,base       ){
 const s=retreatLayout(b),d=Math.hypot(Math.max(0,Math.abs(x-s.x)-ESTATE.plateauWidth)/10,Math.max(0,Math.abs(z-(s.z+.5))-ESTATE.plateauDepth)/15),t=Math.max(0,1-d),rise=t*t*(3-2*t);
 const natural=base*(1-rise)+RETREAT_LEVEL*rise;
 // A designed longitudinal grade, with a level cross-section and smoothly feathered cut/fill shoulders.
 let nearest=Infinity,profile=natural;
 for(let i=1;i<s.road.length;i++){const a=s.road[i-1] ,c=s.road[i] ,dx=c.x-a.x,dz=c.z-a.z,f=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),px=a.x+f*dx,pz=a.z+f*dz,dist=Math.hypot(x-px,z-pz);if(dist<nearest){nearest=dist;const u=Math.max(0,Math.min(1,(32-(pz-s.z))/22));const e=.12,graded=u<e?u*u/(2*e*(1-e)):u>1-e?1-(1-u)*(1-u)/(2*e*(1-e)):(u-e/2)/(1-e);profile=RETREAT_LEVEL*graded}}
 const blend=Math.max(0,Math.min(1,(4.0-nearest)/2.75));return natural+(profile-natural)*blend*blend*(3-2*blend)
}
export function pointSegmentDistance(p             ,a             ,b             ){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz)}
export function retreatReserved(b              ,x       ,z       ,pad=0){
 const s=retreatLayout(b);return (Math.abs(x-s.x)<ESTATE.halfWidth+.8+pad&&z-s.z>ESTATE.back-.8-pad&&z-s.z<ESTATE.front+.8+pad)||s.road.slice(1).some((p,i)=>pointSegmentDistance({x,z},s.road[i] ,p)<1.45+pad)
}
export function retreatPlotReserved(w      ,p     ){const n=w.advanced.district?.network;if(!n)return false;return retreatReserved(retreatBounds(w,{minx:0,minz:0,maxx:0,maxz:0}),p.x+p.w/2,p.y+p.h/2,Math.hypot(p.w,p.h)/2)}
/** Curved road geometry, sampled once, used by mesh and walking routes. */
export function smoothRoad(road               ,steps=8){
 if(road.length<2)return [...road];const out               =[road[0] ],lerp=(a             ,b             ,t       )=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}),dist=(a             ,b             )=>Math.hypot(a.x-b.x,a.z-b.z);
 const line=(to             )=>{const from=out.at(-1) ,n=Math.max(1,Math.ceil(dist(from,to)/.24));for(let j=1;j<=n;j++)out.push(lerp(from,to,j/n))};
 for(let i=1;i<road.length-1;i++){const a=road[i-1] ,b=road[i] ,c=road[i+1] ,ab=dist(a,b),bc=dist(b,c),trim=Math.min(.9,ab*.32,bc*.32),start=lerp(b,a,trim/(ab||1)),end=lerp(b,c,trim/(bc||1));line(start);for(let j=1;j<=steps;j++){const t=j/steps;out.push(lerp(lerp(start,b,t),lerp(b,end,t),t))}}
 line(road.at(-1) );return out
}
export function followPath(path               ,distance       ){for(let i=1;i<path.length;i++){const a=path[i-1] ,b=path[i] ,d=Math.hypot(b.x-a.x,b.z-a.z,(b.elevation??0)-(a.elevation??0));if(distance<=d||i===path.length-1){const t=Math.min(1,Math.max(0,distance/(d||1)));return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,elevation:(a.elevation??0)+((b.elevation??0)-(a.elevation??0))*t,heading:Math.atan2(b.x-a.x,b.z-a.z)}}distance-=d}return {...path[0] ,heading:0}}
const length=(p               )=>p.slice(1).reduce((n,b,i)=>n+Math.hypot(b.x-p[i] .x,b.z-p[i] .z,(b.elevation??0)-(p[i] .elevation??0)),0);
function travel(path               ,time       ,speed=.30){return {...followPath(path,time*speed),moving:true,task:'Walking',animation:'walk',duration:length(path)/speed}}
function pause(stop     ){return {...stop.at,heading:stop.heading??0,moving:false,task:stop.task,animation:stop.animation??'idle'}}
function schedule(stops       ,clock       ,speed=.29){const segments=stops.flatMap((s,i)=>{const next=stops[(i+1)%stops.length] ,path=[s.at,next.at];return [{duration:s.duration,stop:s,path:undefined},{duration:length(path)/speed,stop:s,path}]});const total=segments.reduce((n,s)=>n+s.duration,0);let now=((clock%total)+total)%total;for(const s of segments){if(now<=s.duration)return s.path?travel(s.path,now,speed):pause(s.stop);now-=s.duration}return pause(stops[0] )}
/** Activities are deterministic from the saved activity clock, so reload and pause preserve phases.
 * The film cast is present throughout the scenario; individual daily routines remain independent of town development.
 * Stops are deliberately separated and interior exits use the central hall. */
export function retreatPeople(b              ,globalClock       ,storm=false,offsets                      ={}){
 const s=retreatLayout(b),L=s.local,hill=smoothRoad(s.road.slice(3)),guestHill=smoothRoad(s.road.slice(6)),door=L(0,1.55),hall=L(0,0),back=L(0,-1.6),front=L(0,2.2);
 const stop=(at             ,task       ,duration       ,animation='idle',heading=0)     =>({at,task,duration,animation,heading});
 const hosts         =[
 [stop(front,'Welcoming guests',30),stop(door,'Checking the entrance',14,'interact-right'),stop(hall,'Checking the guest list',35),stop(back,'Checking rear porch lighting',22,'interact-right'),stop(L(0,-2.45),'Checking the porch',28),stop(L(0,-3.1),'Checking the garden',24),stop(L(1.3,-3.1),'Maintaining the vegetable beds',38,'interact-right',Math.PI),stop(L(3.4,-3.25),'Tending the flower garden',65,'interact-right',Math.PI/2),stop(L(1.3,-3.1),'Returning from the garden',2),stop(L(0,-3.1),'Returning to the house',2),stop(back,'Returning indoors',3),stop(hall,'Checking bookings',30),stop(L(.72,1.22),'Taking a seated break',38,'sit',Math.PI),stop(hall,'Checking the guest list',2),stop(door,'Heading outside',2)],
 [stop(L(-1.15,.15),'Preparing meals',55,'interact-right',-Math.PI/2),stop(hall,'Checking reservations',32),stop(door,'Greeting guests',15),stop(front,'Welcoming guests',18),stop(L(-2.4,2.4),storm?'Checking the sheltered porch':'Leading wellness practice',65,'interact-right'),stop(front,'Returning to the house',5),stop(door,'Returning indoors',2),stop(hall,'Checking the sitting room',2)],
 [stop(L(-.8,-.85),'Housekeeping',36,'interact-right'),stop(hall,'Checking the sitting room',22,'interact-right'),stop(L(1.15,.35),'Arranging cushions',30,'interact-right',Math.PI/2),stop(hall,'Taking a break',18),stop(door,'Checking the entrance',16),stop(front,'Tidying the porch',25,'interact-right'),...hill.slice().reverse().filter((_,i)=>i%4===0).map(q=>stop(q,'Heading to the shelter',0)),stop(s.shelter,'Staff break',50),...hill.filter((_,i)=>i%4===0).map(q=>stop(q,'Walking uphill',0)),stop(front,'Returning to the porch',0),stop(door,'Returning inside',2),stop(hall,'Checking the kitchen',2)]
 ];
 const people=RETREAT_ROSTER.map((r,i)=>{const clock=globalClock-(offsets[r.id]??0);
  if(i<3){const p=schedule(hosts[i] ,clock+i*43);return {...r,...p,visible:true}}
  const assigned= [L(1.1,1),L(1.15,-.55),L(-1.15,-.65),L(.75,1.0)][i-3] ;
  const upper=(x       ,z       )=>({...L(x,z),elevation:1.56}),stairBottom=L(-.53,.45),stairTop=upper(-.53,-1.13),upperHall=upper(0,-1.13),guestRoom=upper(i%2?1.05:-1.05,i<5?.88:-.88),roomDoor=upper(0,i<5?.88:-.88);
  const guestLeisure=['Reading on the veranda','Enjoying the flowers','Taking the garden air','Quiet garden break'][i-3] ,guestActivity=['Watching the garden','Admiring the flowers','Taking a quiet stroll','Enjoying the retreat'][i-3] ;
  const routine=[stop(assigned,'Relaxing in the sitting room',65,'idle'),stop(hall,'Checking the programme',22),stop(stairBottom,'Going upstairs',0),stop(stairTop,'Walking upstairs',0),stop(upperHall,'On the guest floor',0),stop(roomDoor,'Entering guest room',0),stop(guestRoom,'Resting in '+r.role.split(' · ')[1],70,'idle'),stop(roomDoor,'Leaving guest room',0),stop(upperHall,'Heading downstairs',0),stop(stairTop,'Heading downstairs',0),stop(stairBottom,'Back downstairs',0),stop(hall,'Returning to the lounge',0),stop(door,'Going outside',3),stop(front,guestLeisure,35),stop(L((i%2?1:-1)*(3.1+(i-3)*.23),3.2+(i%2)*.55),guestActivity,60),stop(L(3.05+(i-3)*.24,2.0+(i%2)*.35),'Relaxing by the swing',44,'idle'),stop(L((i%2?1:-1)*(3.1+(i-3)*.23),3.2+(i%2)*.55),'Strolling the garden',0),stop(front,'Returning indoors',8),stop(door,'Entering the house',3),stop(hall,'Returning to lounge',3)];
  // The named cast are resident throughout the scenario; stagger their independent routines.
  // Seed several guests outdoors and others in their rooms from the first frame.
  return {...r,...schedule(routine,clock+[0,0,0,282,380,118,475][i] ,.26),visible:true}

 });
 return people
}

export function retreatCar(b              ,clock       ){
 const l=retreatLayout(b),road=smoothRoad(l.road.slice(0,7)),end=l.parking,path=[...road,{x:end.x+.95,z:end.z+.1}],duration=length(path)/.70,started=4,elapsed=clock% (4*86400)-started;
 if(elapsed<0)return {visible:false,...followPath(path,0),moving:false};
 if(elapsed<duration)return {visible:true,...followPath(path,elapsed*.70),moving:true};
 return {visible:true,...followPath(path,length(path)),moving:false};
}
/** Local crowd offset is bounded to the footpath; opposing walkers pass on their own side.
 * The schedule and move progress are untouched by rendering. */
export function retreatVisualPoint(p                                                  ,b              ){
 const s=retreatLayout(b),inside=Math.abs(p.x-s.x)<2.2&&Math.abs(p.z-s.z)<2.25,offset=p.moving?(inside?.06:.13):0;
 return {x:p.x+Math.cos(p.heading)*offset,z:p.z-Math.sin(p.heading)*offset}
}
