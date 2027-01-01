/** Phase I: optional runtime spatial layer. Authoritative cell reservations and economy remain unchanged. */
import RAPIER from '@dimforge/rapier3d-compat';
import {init as initRecast,NavMeshQuery,            } from 'recast-navigation';
import {generateSoloNavMesh} from 'recast-navigation/generators';
import {Vector3,Vehicle,SeekBehavior} from 'yuka';
                                      
                                                
import {includesRoomCell} from './production.js';
import {wallKey} from './living.js';
                                   
                                                                                       
let ready=false,boot                           ;
export function initSpatial(){return boot??=Promise.all([RAPIER.init(),initRecast()]).then(()=>ready=true).catch(e=>{console.warn('Spatial refinement unavailable',e);return false})}
export function spatialReady(){return ready}
const key=(a   ,b   )=>a.x+','+a.y+'>'+b.x+','+b.y;
const spaces=new Map              ();
export function roomGeometry(room             ){
 const cells     =[],blocked     =[],walls                                       =[];
 for(let y=0;y<6;y++)for(let x=0;x<6;x++){if(!includesRoomCell(room,x,y)||room.items.some(i=>i.x===x&&i.y===y)){blocked.push({x,y});continue}cells.push({x,y});for(const [dx,dy] of [[1,0],[0,1]]         ){const a={x,y},b={x:x+dx,y:y+dy},k=wallKey(a,b);if(room.walls?.includes(k)&&!room.doors?.includes(k))walls.push({x:x+.5+dx*.5,z:y+.5+dy*.5,vertical:dx===1})}}
 return {cells,blocked,walls}
}
function build(room             )                {
 if(!ready)return;const id=JSON.stringify([room.cells,room.items.map(i=>[i.x,i.y]),room.walls,room.doors]);const cached=spaces.get(id);if(cached)return cached;
 const {cells,blocked,walls}=roomGeometry(room);if(!cells.length)return;
 const positions         =[],indices         =[];
 // Thin gaps at closed wall edges keep mesh polygons disconnected; physical wall colliders back this up.
 for(const p of cells){let l=p.x,r=p.x+1,t=p.y,b=p.y+1;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]         ){const k=wallKey(p,{x:p.x+dx,y:p.y+dy});if(!room.walls?.includes(k)||room.doors?.includes(k))continue;if(dx<0)l+=.13;if(dx>0)r-=.13;if(dy<0)t+=.13;if(dy>0)b-=.13}
 const n=positions.length/3;positions.push(l,0,t,l,0,b,r,0,b,r,0,t);indices.push(n,n+1,n+2,n,n+2,n+3)}
 const result=generateSoloNavMesh(positions,indices,{cs:.10,ch:.10,walkableRadius:1,walkableHeight:5,walkableClimb:1,minRegionArea:0,mergeRegionArea:0});if(!result.success)return;
 const world=new RAPIER.World({x:0,y:0,z:0});for(const q of blocked)world.createCollider(RAPIER.ColliderDesc.cuboid(.48,.6,.48).setTranslation(q.x+.5,.6,q.y+.5));for(const q of walls)world.createCollider(RAPIER.ColliderDesc.cuboid(q.vertical?.07:.48,.6,q.vertical?.48:.07).setTranslation(q.x,.6,q.z));world.step();
 const v={world,mesh:result.navMesh,query:new NavMeshQuery(result.navMesh),edges:new Map             ()};if(spaces.size>=24){const k=spaces.keys().next().value ;const old=spaces.get(k) ;old.query.destroy();old.mesh.destroy();old.world.free();spaces.delete(k)}spaces.set(id,v);return v
}
export function spatialEdge(room             ,a      ,b      )               {try{return checkedEdge(room,a,b)}catch(e){console.warn("Spatial refinement rejected",e);return undefined}}
function checkedEdge(room             ,a      ,b      )               {
 if(!ready||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)!==1)return;
 const k=wallKey(a,b);if(room.walls?.includes(k)&&!room.doors?.includes(k))return;
 const v=build(room);if(!v)return;const id=key(a,b),prior=v.edges.get(id);if(prior)return prior;
 const start={x:a.x+.5,y:.1,z:a.y+.5},end={x:b.x+.5,y:.1,z:b.y+.5};
 const path=v.query.computePath(start,end);if(!path.success||!path.path.length)return;
 const result     =[{...a},...path.path.map(p=>({x:p.x-.5,y:p.z-.5})),{...b}];
 // No detours beyond the already reserved one-cell movement segment. Reject rather than changing gameplay.
 if(result.some(p=>p.x<Math.min(a.x,b.x)-.10||p.x>Math.max(a.x,b.x)+.10||p.y<Math.min(a.y,b.y)-.10||p.y>Math.max(a.y,b.y)+.10))return;
 const hit=v.world.castShape({x:start.x,y:.35,z:start.z},{x:0,y:0,z:0,w:1},{x:end.x-start.x,y:0,z:end.z-start.z},new RAPIER.Ball(.15),0,1,true);if(hit)return;
 v.edges.set(id,result);return result
}
/** Yuka's seek supplies the direction while timeline progress remains authoritative. */
export function steerSegment(a   ,b   ,f       ,path      ){const q=Math.max(0,Math.min(1,f));const points=path??[a,b],lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i] .x,p.y-points[i] .y));let remain=q*lengths.reduce((x,y)=>x+y,0);let p=a,goal=b,t=q;for(let i=0;i<lengths.length;i++){const length=lengths[i] ;if(length<1e-6)continue;if(remain<=length||i===lengths.length-1){p=points[i] ;goal=points[i+1] ;t=Math.min(1,remain/length);break}remain-=length}
 const vehicle=new Vehicle();vehicle.position.set(p.x,0,p.y);vehicle.maxSpeed=1;const target=new Vector3(goal.x,0,goal.y),dir=new SeekBehavior(target).calculate(vehicle,new Vector3());return {x:p.x+(goal.x-p.x)*t,y:p.y+(goal.y-p.y)*t,dx:dir.x,dz:dir.z}}
