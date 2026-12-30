                                            
import {visibleRoadKeys} from './starter-network.js';
import {key,point} from './navigation.js';
/** Topology is computed from commissioned road cells only, not ornamental roads. */
export function streetNodes(w      ){
 const n=w.advanced.district?.network;if(!n)return [];
 const keys=visibleRoadKeys(w);
 return [...keys].map(k=>{const p=point(k),directions=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].filter(d=>{const x=p.x+d.x,y=p.y+d.y;return x>=0&&x<64&&y>=0&&y<64&&keys.has(key({x,y}))});return {p,directions,junction:directions.length>=3,bend:directions.length===2&&directions[0] .x!==-directions[1] .x,terminal:directions.length===1}});
}
                                              
/** Clocked signals: 8s green, 2s amber, 2s all-red clearance per axis. */
export function signalState(seconds       ,axis        )             {
 const phase=((seconds+(axis==='y'?12:0))%24+24)%24;
 return phase<8?'green':phase<10?'amber':'red';
}
export function commissionedJunction(w      ,p      ){const n=w.advanced.district?.network;if(!n)return false;const keys=visibleRoadKeys(w);if(!keys.has(key(p)))return false;return [[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>{const a=p.x+x ,b=p.y+y ;return a>=0&&a<64&&b>=0&&b<64&&keys.has(key({x:a,y:b}))}).length>=3}
export function signalAllows(w      ,p      ,from      ){return !commissionedJunction(w,p)||signalState(w.advanced.district?.routines?.seconds??0,p.x!==from.x?'x':'y')==='green'}
/** Smooth the lane offset through a bend without moving the simulation route. */
export function laneCurve(path        ,progress       ,offset=.30){
 const u=Math.max(0,Math.min(path.length-1,progress*(path.length-1))),i=Math.min(path.length-2,Math.floor(u)),f=u-i;
 const a=path[i] ,b=path[i+1] ,prev=path[i-1],next=path[i+2],dx=b.x-a.x,dy=b.y-a.y;
 const start={x:a.x+.5+dy*offset,y:a.y+.5-dx*offset},end={x:b.x+.5+dy*offset,y:b.y+.5-dx*offset};
 if(prev&&f<.25){const t=f/.25,s=t*t*(3-2*t);start.x+=(a.y-prev.y-dy)*offset*.5*(1-s);start.y-=(a.x-prev.x-dx)*offset*.5*(1-s)}
 if(next&&f>.75){const t=(f-.75)/.25,s=t*t*(3-2*t);end.x+=(next.y-b.y-dy)*offset*.5*s;end.y-=(next.x-b.x-dx)*offset*.5*s}
 return {x:start.x+(end.x-start.x)*f,y:start.y+(end.y-start.y)*f}
}
/** Heading along the same interpolated driving lane; no instant 90-degree pivot. */
export function laneHeading(path        ,progress       ,offset=.30){
 if(path.length<2)return 0;
 const delta=.045/Math.max(1,path.length-1),a=laneCurve(path,Math.max(0,progress-delta),offset),b=laneCurve(path,Math.min(1,progress+delta),offset);
 return Math.atan2(a.x-b.x,a.y-b.y)
}
