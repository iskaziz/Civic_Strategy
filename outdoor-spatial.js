/** District-wide road/sidewalk navigation and conservative, frame-level physical clearance.
 * Grid traffic reservations remain the authoritative simulation; no WASM state is saved. */
import RAPIER from '@dimforge/rapier3d-compat';
import {NavMeshQuery,            } from 'recast-navigation';
import {generateTiledNavMesh} from 'recast-navigation/generators';
import {spatialReady} from './cycle-navigation.js';
import {key,point,SIZE} from './navigation.js';
import {ROAD_WIDTH,PAVEMENT_WIDTH,WALK_OFFSET,LOT_MARGIN,LOT_CELL} from './street-design.js';
                                                 
                                         
import {visibleRoadKeys} from './starter-network.js';
                                                         
                                            
                                                                                                                            
                                                                                                                                                          
const dirs=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
const ID={x:0,y:0,z:0,w:1},zero={x:0,y:0,z:0},pos=(a                    )=>({x:a.x,y:.26,z:a.z}),rot=(h       )=>({x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)});
const near=(a                    ,b                    )=>Math.hypot(a.x-b.x,a.z-b.z);
const rect=(x       ,z       ,hx       ,hz       )     =>({x,z,hx,hz});
const valid=(x       ,y       )=>x>=0&&x<SIZE&&y>=0&&y<SIZE;
const connected=(set            ,a      ,d      )=>valid(a.x+d.x,a.y+d.y)&&set.has(key({x:a.x+d.x,y:a.y+d.y}));
export function outdoorGeometry(roads            ,plots       ,blockers       ){
 const drive       =[],walk       =[];const half=ROAD_WIDTH/2,outer=half+PAVEMENT_WIDTH,offset=half+PAVEMENT_WIDTH/2;
 for(const k of roads){const p=point(k),x=p.x+.5,z=p.y+.5,ds=dirs.filter(d=>connected(roads,p,d)),straight=ds.length===2&&ds[0] .x===-ds[1] .x&&ds[0] .y===-ds[1] .y;
  if(!straight){drive.push(rect(x,z,half,half)); // junction or terminal apron
   for(const s of [-1,1]){walk.push(rect(x+s*offset,z,PAVEMENT_WIDTH/2,outer),rect(x,z+s*offset,outer,PAVEMENT_WIDTH/2))}
   // Explicit crossing strips at junctions and terminals, not all along the road.
   if(ds.length!==2){walk.push(rect(x,z,.20,outer),rect(x,z,outer,.20))}
  }
  for(const d of ds.filter(d=>d.x>0||d.y>0)){const h=d.x!==0,xx=x+d.x*.5,zz=z+d.y*.5;drive.push(rect(xx,zz,h?.515:half,h?half:.515));for(const s of [-1,1])walk.push(rect(xx+(h?0:s*offset),zz+(h?s*offset:0),h?.515:PAVEMENT_WIDTH/2,h?PAVEMENT_WIDTH/2:.515))}
 }
 // Frontage crossing / arrival spurs to the real building threshold. Never enter the shell.
 for(const p of plots){if(p.kind==='vacant'||!roads.has(key(p.door)))continue;const x=p.door.x+.5,z=p.door.y+.5,cx=p.x+p.w/2,cz=p.y+p.h/2,dx=Math.abs(x-cx)>Math.abs(z-cz)?Math.sign(cx-x):0,dz=dx?0:Math.sign(cz-z),distance=Math.max(.1,(dx?Math.abs(cx-x)-p.w/2:Math.abs(cz-z)-p.h/2)+LOT_MARGIN-.13);walk.push(rect(x+dx*distance/2,z+dz*distance/2,dx?distance/2+.12:.24,dz?distance/2+.12:.24))}
 return {drive,walk,blockers}
}
function meshOf(rects       ,blocks       ,radius       )               {
 // Rasterise union once; reject footprint overlap before Recast erosion. This avoids duplicated overlapping triangles.
 const step=.10,cells=new Set        (),blocked=new Set        ();
 const fill=(r     ,set            )=>{for(let x=Math.ceil((r.x-r.hx)/step-.5);x<=Math.floor((r.x+r.hx)/step-.5);x++)for(let z=Math.ceil((r.z-r.hz)/step-.5);z<=Math.floor((r.z+r.hz)/step-.5);z++)set.add(x+','+z)};
 for(const r of rects)fill(r,cells);for(const r of blocks)fill(r,blocked);
 const vertices         =[],indices         =[];
 // Combine adjacent raster voxels into horizontal strips. Fewer input triangles on long roads.
 const rows=new Map                 ();for(const c of cells){if(blocked.has(c))continue;const [x,z]=c.split(',').map(Number)                   ;const row=rows.get(z)??[];row.push(x);rows.set(z,row)}
 for(const [z,row] of rows){row.sort((a,b)=>a-b);for(let i=0;i<row.length;){const a=row[i++] ;let b=a;while(i<row.length&&row[i]===b+1)b=row[i++] ;const l=a*step,r=(b+1)*step,t=z*step,h=(z+1)*step,n=vertices.length/3;vertices.push(l,0,t,l,0,h,r,0,h,r,0,t);indices.push(n,n+1,n+2,n,n+2,n+3)}}
 if(!indices.length)return;
 const result=generateTiledNavMesh(vertices,indices,{cs:step,ch:.1,tileSize:32,walkableRadius:radius,walkableHeight:5,walkableClimb:1,minRegionArea:0,mergeRegionArea:0,maxEdgeLen:16,maxSimplificationError:.7});
 if(!result.success)return;return {mesh:result.navMesh,query:new NavMeshQuery(result.navMesh)}
}
export function outdoorBlockers(w      ,plots       ){const out       =[];for(const p of plots){if(p.kind==='vacant')continue;const room=w.advanced.district?.interiors?.[p.id];if(room?.cells){for(const cell of room.cells){const [x,z]=cell.split(',').map(Number)                   ;out.push(rect(p.x+LOT_MARGIN+(x+.5)*LOT_CELL,p.y+LOT_MARGIN+(z+.5)*LOT_CELL,LOT_CELL/2,LOT_CELL/2))}}else out.push(rect(p.x+p.w/2,p.y+p.h/2,p.w/2-LOT_MARGIN,p.h/2-LOT_MARGIN))}return out}
function freeMesh(m      ){if(m){m.query.destroy();m.mesh.destroy()}}
const vec=(p      )=>({x:p.x,y:.10,z:p.y});
function closest(mesh     ,p      ,tolerance=.17){const q=mesh.query.findClosestPoint(vec(p),{halfExtents:{x:tolerance,y:.4,z:tolerance}});if(!q.success||!q.polyRef||Math.hypot(q.point.x-p.x,q.point.z-p.y)>tolerance)return;return {x:q.point.x,y:q.point.z}}
function pathOn(mesh     ,a      ,b      ){const start=closest(mesh,a),end=closest(mesh,b);if(!start||!end)return;const q=mesh.query.computePath(vec(start),vec(end),{halfExtents:{x:.17,y:.4,z:.17}});if(!q.success||!q.path.length||Math.hypot(q.path.at(-1) .x-end.x,q.path.at(-1) .z-end.y)>.15)return;return q.path.map(p=>({x:p.x,y:p.z}))}
export function samplePath(path        ,f       ){if(!path.length)return;const lengths=path.slice(1).map((p,i)=>Math.hypot(p.x-path[i] .x,p.y-path[i] .y));let d=Math.max(0,Math.min(1,f))*lengths.reduce((a,b)=>a+b,0);for(let i=0;i<lengths.length;i++){const l=lengths[i] ;if(l<1e-6)continue;if(d<=l){const a=path[i] ,b=path[i+1] ,t=d/l;return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,dx:(b.x-a.x)/l,dz:(b.y-a.y)/l}}d-=l}const p=path.at(-1) ;return {x:p.x,y:p.y,dx:0,dz:0}}
export class OutdoorSpatial{
         space       ;        attempted='';        history=new Map                    ();        walkTracks=new Map                                             ();        shapes=new Map                     ();
 stats={ready:false,cells:0,blockers:0,walkQueries:0,driveQueries:0,corrections:0,unresolved:0,casts:0,rebuilds:0};
 reset(){const s=this.space;if(s){freeMesh(s.roads);freeMesh(s.walk);s.physics.free()}this.space=undefined;this.history.clear();this.attempted='';this.walkTracks.clear();this.stats.ready=false}
 configure(w      ,plots       ,turn       ,extra       =[]){if(!spatialReady())return;
  const roads=w.advanced.district?.network?visibleRoadKeys(w):new Set(w.roads),blockers=[...outdoorBlockers(w,plots),...extra];
  const signature=[w.seed,turn,[...roads].sort((a,b)=>a-b).join(','),JSON.stringify(blockers),plots.filter(p=>p.kind!=='vacant').map(p=>p.id+':'+p.door.x+','+p.door.y).join('|')].join(';');
  if(signature===this.attempted)return;this.reset();this.attempted=signature;let drive               ,walk               ,physics                       ;
  try{const g=outdoorGeometry(roads,plots,blockers);drive=meshOf(g.drive,blockers,1);walk=meshOf(g.walk,blockers,0);if(!drive||!walk){freeMesh(drive);freeMesh(walk);return}physics=new RAPIER.World({x:0,y:0,z:0});for(const b of blockers)physics.createCollider(RAPIER.ColliderDesc.cuboid(b.hx,.8,b.hz).setTranslation(b.x,.8,b.z));physics.step();this.space={roads:drive,walk,physics,navEdges:new Map(),key:signature,cells:roads.size,blockers:blockers.length};this.stats.ready=true;this.stats.cells=roads.size;this.stats.blockers=blockers.length;this.stats.rebuilds++}
  catch(e){freeMesh(drive);freeMesh(walk);physics?.free();console.warn('Outdoor spatial fallback',e)}
 }
 beginFrame(){this.stats.walkQueries=this.stats.driveQueries=this.stats.corrections=this.stats.unresolved=this.stats.casts=0}
 route(a      ,b      ,kind                 ){const s=this.space;if(!s)return;return pathOn(kind==='walk'?s.walk:s.roads,a,b)}
 /** A graph route remains authoritative: a navmesh path is accepted only within the same edge envelope. */
 walkPose(a      ,b      ,f       ,actor        ){const s=this.space;if(!s||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)!==1)return;const dx=b.x-a.x,dz=b.y-a.y,aa={x:a.x+.5+dz*WALK_OFFSET,y:a.y+.5-dx*WALK_OFFSET},bb={x:b.x+.5+dz*WALK_OFFSET,y:b.y+.5-dx*WALK_OFFSET},id=a.x+','+a.y+'>'+b.x+','+b.y;let path=s.navEdges.get(id);if(!path){const q=pathOn(s.walk,aa,bb);if(!q||q.some(p=>p.x<Math.min(aa.x,bb.x)-.25||p.x>Math.max(aa.x,bb.x)+.25||p.y<Math.min(aa.y,bb.y)-.25||p.y>Math.max(aa.y,bb.y)+.25))return;path=q;if(s.navEdges.size>=4096)s.navEdges.clear();s.navEdges.set(id,path)}if(actor){const state=this.walkTracks.get(actor);if(state?.edge===id)path=state.path;else{if(state&&state.end.x===a.x&&state.end.y===a.y){const start=state.path.at(-1) ;if(Math.hypot(start.x-aa.x,start.y-aa.y)>.12){const corner=pathOn(s.walk,start,bb);if(corner&&corner.every(p=>Math.hypot(p.x-(a.x+.5),p.y-(a.y+.5))<2.25)&&corner.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-corner[i] .x,p.y-corner[i] .y),0)<3.6)path=corner}}this.walkTracks.set(actor,{edge:id,end:b,path});if(this.walkTracks.size>1024)this.walkTracks.delete(this.walkTracks.keys().next().value )}}this.stats.walkQueries++;return samplePath(path,f)}
         shape(b            ){const k=[b.kind,b.width,b.length].join(':');let s=this.shapes.get(k);if(!s){s=b.kind==='walk'?new RAPIER.Ball(b.width/2):new RAPIER.Cuboid(b.width/2,.22,b.length/2);this.shapes.set(k,s)}return s}
         staticSafe(b            ,prior             ){const s=this.space ;const shape=this.shape(b);const hit=s.physics.intersectionWithShape(pos(b),rot(b.heading),shape);if(hit)return false;if(prior&&near(b,prior)<1.6&&near(b,prior)>.001){this.stats.casts++;const h=s.physics.castShape(pos(prior),rot(b.heading),{x:b.x-prior.x,y:0,z:b.z-prior.z},shape,0,1,true);if(h)return false}return true}
         dynamicSafe(b            ,prior                      ,others              ){const shape=this.shape(b);for(const other of others){if(other.id===b.id)continue;const otherPrior=this.history.get(other.id),startOther=otherPrior&&near(otherPrior,other)<1.6?otherPrior:other;if(near(b,other)>2.2&&(!prior||near(prior,startOther)>3.2))continue;const o=this.shape(other);if(shape.intersectsShape(pos(b),rot(b.heading),o,pos(other),rot(other.heading)))return false;if(prior&&near(prior,b)>.005&&near(prior,b)<1.6&&near(prior,startOther)<3.2){this.stats.casts++;const h=shape.castShape(pos(prior),rot(b.heading),{x:b.x-prior.x,y:0,z:b.z-prior.z},o,pos(startOther),rot(other.heading),{x:other.x-startOther.x,y:0,z:other.z-startOther.z},0,1,true);if(h&&h.time_of_impact>.001)return false}}return true}
 /** Stable priority: parked objects first, then pedestrians, then traffic. Corrections are bounded;
  * never move an actor into an unrelated lane or silently hide it when no legal solution exists. */
 solve(bodies              ){const s=this.space,out=new Map              ();if(!s)return out;
  const bins=new Map                      (),bin=(x       ,z       )=>Math.floor(x/2)+','+Math.floor(z/2),add=(b            )=>{const k=bin(b.x,b.z),a=bins.get(k)??[];a.push(b);bins.set(k,a)},around=(b            )=>{const a              =[];for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)a.push(...(bins.get(bin(b.x+x*2,b.z+z*2))??[]));return a};
  const next=new Map                    (),direction=(b            )=>((Math.round(b.heading/(Math.PI/2))%4)+4)%4,progress=(b            )=>{const h=direction(b)*Math.PI/2;return -Math.sin(h)*b.x-Math.cos(h)*b.z},ordered=[...bodies].sort((a,b)=>Number(!!b.fixed)-Number(!!a.fixed)||Number(b.kind==='walk')-Number(a.kind==='walk')||direction(a)-direction(b)||progress(b)-progress(a)||a.id.localeCompare(b.id));
  for(const b of ordered){const prior=this.history.get(b.id),safePrior=prior&&near(b,prior)<1.6?prior:undefined,others=around(b);let accepted                      ;
   if(b.fixed||b.free){accepted=b}else{const mesh=b.kind==='walk'?s.walk:s.roads,max=b.kind==='walk'?.26:.58,forward={x:-Math.sin(b.heading),z:-Math.cos(b.heading)},side={x:forward.z,z:-forward.x};
    const candidates              =[b];for(const back of [.08,.16,.25,.38,.52]){if(back>max)continue;for(const lateral of b.kind==='walk'?[0,-.08,.08]:[0])candidates.push({...b,x:b.x-forward.x*back+side.x*lateral,z:b.z-forward.z*back+side.z*lateral})}
    if(safePrior&&near(b,safePrior)<=max)candidates.push({...b,x:safePrior.x,z:safePrior.z});
    for(const c of candidates){const nav=closest(mesh,{x:c.x,y:c.z},b.kind==='walk'?.13:.10);if(!nav)continue;if(b.kind==='vehicle')this.stats.driveQueries++;const candidate={...c,x:nav.x,z:nav.y};if(near(b,candidate)>max+.10||!this.staticSafe(candidate,safePrior)||!this.dynamicSafe(candidate,safePrior,others))continue;accepted=candidate;break}
   }
   if(!accepted&&safePrior&&!b.fixed&&!b.free&&near(b,safePrior)<1.25){const hold={...b,x:safePrior.x,z:safePrior.z,heading:safePrior.heading};if(this.staticSafe(hold)&&this.dynamicSafe(hold,undefined,others))accepted=hold}if(!accepted){this.stats.unresolved++;accepted=b}if(near(b,accepted)>.005)this.stats.corrections++;add(accepted);next.set(b.id,accepted);out.set(b.id,{x:accepted.x,y:accepted.z});
  }
  this.history=next;return out
 }
}
