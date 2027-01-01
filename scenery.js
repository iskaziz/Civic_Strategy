import {publicLoop,roadDistance} from './camp-layout.js';
import {regionalElevation,regionalReserved} from './regional-destinations.js';
import {retreatHeight,retreatReserved,retreatLayout,pointSegmentDistance,smoothRoad} from './samasihat.js';
import {onApproach} from './street-design.js';
                                                  
/** Original landscape design: a meandering tributary and organic lake. Coordinates
 * are in the unrotated district space; the renderer rotates the entire scenery. */
                                                                                                         
export function sceneryLayout(bounds              ,seed       )             {return {bounds,seed,lake:{x:bounds.maxx+6.3,z:bounds.minz+4.1,rx:4.25,rz:3.35}}}
export function riverCentre(s             ,z       ){return s.bounds.maxx+6.6+1.1*Math.sin((z-s.lake.z)*.26+.35)+.45*Math.sin((z-s.lake.z)*.55)}
export function riverWidth(s             ,z       ){return 1.12+.23*Math.sin((z-s.lake.z)*.39+s.seed*.013)}
export function waterDistance(s             ,x       ,z       ){const a=(x-s.lake.x)/s.lake.rx,b=(z-s.lake.z)/s.lake.rz,theta=Math.atan2(b,a),lake=(Math.hypot(a,b)-1-.065*Math.sin(theta*5+.4)-.035*Math.cos(theta*3))*Math.min(s.lake.rx,s.lake.rz);return Math.min(lake,Math.abs(x-riverCentre(s,z))-riverWidth(s,z))}
export function scenicHeight(s             ,x       ,z       ,land       ){const d=waterDistance(s,x,z);if(d<0)return -.17-Math.min(.7,-d*.5);if(d<.65)return -.04+Math.min(.18,d*.28);if(x>=s.bounds.minx&&x<=s.bounds.maxx&&z>=s.bounds.minz&&z<=s.bounds.maxz)return land;const hill=retreatHeight(s.bounds,x,z,land),trail=retreatServiceControls(s),p={x,z};let dist=Infinity;for(let i=1;i<trail.length;i++)dist=Math.min(dist,pointSegmentDistance(p,trail[i-1] ,trail[i] ));const drive=retreatLayout(s.bounds).road;let driveDistance=Infinity;for(let i=1;i<drive.length;i++)driveDistance=Math.min(driveDistance,pointSegmentDistance(p,drive[i-1] ,drive[i] ));const protect=Math.max(0,Math.min(1,(driveDistance-1.35)/1.5)),blend=Math.max(0,Math.min(1,(3.8-dist)/2.65))*protect;return regionalElevation(x,z,hill*(1-blend*blend*(3-2*blend)),s.bounds.minz+4.5)}
export function scenicPoint(x       ,z       ,turn       ,size=64){for(let i=0;i<(turn%4+4)%4;i++)[x,z]=[size-z,x];return {x,z}}
export function scenicBounds(plots                      ,turn=0)              {const corners=plots.flatMap(p=>[scenicPoint(p.x,p.y,-turn),scenicPoint(p.x+4,p.y+4,-turn)]);return {minx:Math.min(...corners.map(p=>p.x)),minz:Math.min(...corners.map(p=>p.z)),maxx:Math.max(...corners.map(p=>p.x)),maxz:Math.max(...corners.map(p=>p.z))}}
export function sceneryNoise(n       ){const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)}
                                                                              
/** Seeded clusters, small clearings and shore vegetation. Never place props on
 * current playable/expansion parcels, including their approach corridors. */
export function sceneryProps(s             ,plots                                                 ,turn=0)             {const b=s.bounds,props             =[],r=(i       )=>sceneryNoise(i+s.seed*19),blocked=(x       ,z       )=>{if(roadDistance({x,z},publicLoop(b.minz+4.5))<1.65||regionalReserved(x,z,b.minz+4.5)||retreatReserved(b,x,z,.35)||onApproach(x,z,b,1.1))return true;const trail=waterfrontTrail(s).map(p=>({x:p.x,z:p.y})),road=retreatLayout(b).road[1] ;trail.push({x:road.x,z:trail.at(-1) .z},road);if(trail.slice(1).some((p,i)=>pointSegmentDistance({x,z},trail[i] ,p)<1.15))return true;const p=scenicPoint(x,z,turn);return plots.some(q=>(q.kind!=='vacant'||q.owner==='player')&&p.x>=q.x-1.45&&p.x<=q.x+5.45&&p.z>=q.y-1.45&&p.z<=q.y+5.45)};const add=(id       ,x       ,z       ,size       ,i       )=>{if(blocked(x,z)||size>1&&props.some(p=>p.size>1&&Math.hypot(x-p.x,z-p.z)<.75))return;const d=waterDistance(s,x,z);if(id==='lily'?d>-.15||d<-.85:d<.35)return;props.push({id,x,z,size,angle:r(i+66)*Math.PI*2})};
 for(let i=0;i<1250;i++){const x=b.minx-21+r(i*17+7)*(b.maxx-b.minx+43),z=b.minz-24+r(i*31+11)*(b.maxz-b.minz+43),d=waterDistance(s,x,z),density=.78+.17*Math.sin(x*.55+z*.18)+.22*Math.cos(z*.47-x*.16);if(d>.4&&d<2.7&&i%3===0)add('pfWillow',x,z,2.0+r(i)*1.3,i);else if(d>.4&&r(i*3+2)<density){const keys=['tree','oakDark','pineTall','pineRound','pine'];add(keys[Math.floor(r(i*13+2)*keys.length)] ,x,z,1.25+r(i*7)*1.75,i)}else if(d>.25&&d<2.2)add(i%3===0?'boulder':'shrub',x,z,.27+r(i)*.55,i)}
 for(const [cluster,cx,cz] of [[0,b.minx-5,b.minz+3],[1,b.minx-4,b.maxz+5],[2,b.maxx+4,b.minz-5],[3,b.minx+4,b.minz-5]]){for(let k=0;k<26;k++){const a=r(cluster*91+k*3)*Math.PI*2,rr=1.0+Math.sqrt(r(cluster*31+k*13))*3.0;const x=cx +Math.cos(a)*rr,z=cz +Math.sin(a)*rr;if(props.some(p=>p.size>1&&Math.hypot(x-p.x,z-p.z)<.78))continue;const keys=['oakDark','tree','pineTall','pineRound','pine'];add(keys[Math.floor(r(cluster*7+k)*keys.length)] ,x,z,1.35+r(k*17+cluster)*1.6,cluster*53+k)}}
 for(let i=0;i<600;i++){const x=b.minx-10+r(i*53+3)*(b.maxx-b.minx+25),z=b.minz-10+r(i*43+8)*(b.maxz-b.minz+20);const id=['grassClump','grassClump','shrub','flowersYellow','flowersPurple','riverStone'][i%6] ;add(id,x,z,.14+r(i*5)*.33,i)}
 for(let i=0;i<80;i++){const z=b.minz-12+i*.55,x=riverCentre(s,z)+(i%2?1:-1)*(riverWidth(s,z)+.28+r(i)*.36);add(i%4===0?'boulder':'pfReed',x,z,.22+r(i*9)*.32,i);if(i%5===0)add('lily',riverCentre(s,z)+(i%2?1:-1)*(riverWidth(s,z)-.35),z,.17+r(i)*.13,i)}
 return props}
/** Public trail: connects the outer street to the far bank across a pedestrian bridge. */
export function waterfrontTrail(s             ){const z=s.bounds.maxz+1.7,x=riverCentre(s,z),a=s.bounds.maxx+.5;return [{x:a,y:s.bounds.maxz+.5},{x:a,y:z},{x:x-riverWidth(s,z)-.65,y:z},{x:x+riverWidth(s,z)+.65,y:z},{x:x+riverWidth(s,z)+1.55,y:z}]}
/** Closed habitat tracks sampled against land, plot boundaries and solid scenery.
 * They are regenerated only when the district geometry changes. */
export function wildlifeHabitats(s             ,props             ,plots                      ,turn=0,blockedRoad                             =()=>false){
 const out                                    =[];const b=s.bounds;
 for(let i=0;i<250&&out.length<4;i++){
  const x=b.minx-4+sceneryNoise(i*71+s.seed)*(b.maxx-b.minx+13),z=b.minz-5+sceneryNoise(i*87+s.seed)*(b.maxz-b.minz+12),radius=.65+sceneryNoise(i+19)*.65;
  if(out.some(p=>Math.hypot(x-p.x,z-p.z)<3))continue;
  if(Array.from({length:32},(_,k)=>{const a=k*Math.PI/16,u=x+radius*Math.cos(a),v=z+radius*Math.sin(a),q=scenicPoint(u,v,turn);return !retreatReserved(b,u,v,.65)&&!regionalReserved(u,v,b.minz+4.5)&&roadDistance({x:u,z:v},publicLoop(b.minz+4.5))>1.65&&waterDistance(s,u,v)>.55&&!blockedRoad(q.x,q.z)&&!plots.some(p=>q.x>=p.x-1&&q.x<=p.x+5&&q.z>=p.y-1&&q.z<=p.y+5)&&!props.some(p=>p.size>.3&&Math.hypot(u-p.x,v-p.z)<Math.max(.32,p.size*.39)+.3)}).every(Boolean))out.push({x,z,radius});
 }return out;
}
/** Deterministic seasonal habitat schedule: animals browse, rest and travel 
 * within their checked habitat, rather than endlessly circling at one speed. */
export function wildlifeRoutine(seconds       ,index       ,radius       ,storm=false){
 const pace=.12+index*.015,arc=Math.PI*2*Math.max(.3,radius),walk=arc/pace,rest=24,feed=38,cycle=walk+rest+feed,t=((seconds+index*23)%cycle+cycle)%cycle;
 const half=walk/2;let distance=0,activity                       ='walk';
 if(t<half)distance=t*pace;else if(t<half+feed){distance=arc/2;activity='browse'}else if(t<walk+feed)distance=arc/2+(t-half-feed)*pace;else{distance=arc;activity='rest'}
 return {phase:distance/radius+index*1.7,activity:storm&&activity!=='walk'?'rest':activity}
}

/** Shared bridge alignment and terrain corridor, from the town gate to the estate road. */
export function retreatServiceControls(s             ){const trail=waterfrontTrail(s).map(p=>({x:p.x,z:p.y})),r=retreatLayout(s.bounds),far=trail.at(-1) ;return [...trail,{x:r.x-11.4,z:far.z},{x:r.x-11.4,z:r.z+15},{x:r.road[1] .x-2.5,z:r.road[1] .z-4},{...r.road[1] }]}
export function retreatServiceAlignment(s             ){const p=retreatServiceControls(s);return [...p.slice(0,4),...smoothRoad(p.slice(3)).slice(1)]}
/** Hill envelope over the buried world entry; road portal is at the open side only. */
export function regionalTerrain(base       ,entry                    ,x       ,z       ){const dx=x-entry.x,dy=z-entry.y-.5,d=Math.hypot((dx+6.3)/8.8,dy/7.4),t=Math.max(0,1-d*d),hill=5.2*t*t;const face=Math.max(0,Math.min(1,(-dx+.1)/1.1));return hill*face>0?Math.max(base,hill*face):base}
