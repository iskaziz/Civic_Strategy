                                            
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
export function laneCurve(path        ,progress       ,offset=.34){
 if(path.length<2){const p=path[0]??{x:0,y:0};return {x:p.x+.5,y:p.y+.5}}
 const u=Math.max(0,Math.min(path.length-1,progress*(path.length-1))),i=Math.min(path.length-2,Math.floor(u)),f=u-i;
 const normal=(a      ,b      )=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;return {x:dy/n,y:-dx/n}};
 const vertex=(j       )=>{const p=path[j] ,before=j?normal(path[j-1] ,p):undefined,after=j<path.length-1?normal(p,path[j+1] ):undefined,a=before??after ,b=after??before ,dot=a.x*b.x+a.y*b.y,scale=dot>-.9?offset/(1+dot):0;return {x:p.x+.5+(a.x+b.x)*scale,y:p.y+.5+(a.y+b.y)*scale}};
 const mix=(a      ,b      ,t       )=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const a=vertex(i),b=vertex(i+1),r=.22;
 // Each vertex uses a single quadratic fillet shared by both adjoining segments.
 // Consequently position and tangent agree on either side of every boundary.
 const fillet=(j       ,t       )=>{const c=vertex(j),l=mix(c,vertex(j-1),r),h=mix(c,vertex(j+1),r);return mix(mix(l,c,t),mix(c,h,t),t)};
 if(i>0&&f<r)return fillet(i,(f+r)/(2*r));
 if(i+1<path.length-1&&f>1-r)return fillet(i+1,(f-1+r)/(2*r));
 return mix(a,b,f)
}
/** Heading along the same interpolated driving lane; no instant 90-degree pivot. */
export function laneHeading(path        ,progress       ,offset=.34){
 if(path.length<2)return 0;
 const delta=.045/Math.max(1,path.length-1),a=laneCurve(path,Math.max(0,progress-delta),offset),b=laneCurve(path,Math.min(1,progress+delta),offset);
 return Math.atan2(a.x-b.x,a.y-b.y)
}
