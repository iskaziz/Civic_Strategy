import {CAMP_HEIGHTS} from './camp-terrain-data.js';
// The terrain's original root matrix translates (192,-4,-384). Keep that matrix,
// and anchor all site objects to its original coordinate frame.
export const CAMP_SCALE=.26,CAMP_CENTRE={x:19,z:1},CAMP_Y=1.04;
export const campPoint=(x       ,z       )=>({x:CAMP_CENTRE.x+(x+192)*CAMP_SCALE,z:CAMP_CENTRE.z+(z-384)*CAMP_SCALE});
export const campSource=(x       ,z       )=>({x:(x-CAMP_CENTRE.x)/CAMP_SCALE-192,z:(z-CAMP_CENTRE.z)/CAMP_SCALE+384});
export function campHeight(x       ,z       ){const p=campSource(x,z),u=p.x+242,v=p.z-333,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;const a=CAMP_HEIGHTS[j]?.[i],b=CAMP_HEIGHTS[j]?.[i+1],c=CAMP_HEIGHTS[j+1]?.[i],d=CAMP_HEIGHTS[j+1]?.[i+1];if(a==null||b==null||c==null||d==null)return undefined;return ((a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t)*CAMP_SCALE}
export const campInside=(x       ,z       )=>campHeight(x,z)!==undefined;
export const CAMP_ENTRY=campPoint(-239,390),CAMP_PARK=campPoint(-230,387),CAMP_SUPPLY=campPoint(-230,395),CAMP_RECEPTION=campPoint(-225,392),CAMP_HUB=campPoint(-220,390),CAMP_BRIDGE=campPoint(-210,388),CAMP_JUNCTION=campPoint(-202,387);
                                          
/** Bounded quadratic corner fillets; endpoints and straight segments remain exact. */
export function roundedRoad(path            ,radius=.65,steps=6)            {if(path.length<3)return path.map(p=>({...p}));const out=[{...path[0] }];for(let i=1;i<path.length-1;i++){const a=path[i-1] ,b=path[i] ,c=path[i+1] ,u=Math.hypot(b.x-a.x,b.z-a.z),v=Math.hypot(c.x-b.x,c.z-b.z),trim=Math.min(radius,u*.32,v*.32);if(trim<.002){out.push({...b});continue}const start={x:b.x+(a.x-b.x)*trim/u,z:b.z+(a.z-b.z)*trim/u},end={x:b.x+(c.x-b.x)*trim/v,z:b.z+(c.z-b.z)*trim/v};for(let k=0;k<=steps;k++){const t=k/steps,s=1-t;out.push({x:s*s*start.x+2*s*t*b.x+t*t*end.x,z:s*s*start.z+2*s*t*b.z+t*t*end.z})}}out.push({...path.at(-1) });return out}
export const CAMP_ROAD=(entryZ       )=>[{x:9.5,z:entryZ},{x:9.5,z:entryZ-3},{x:7.0,z:12},{x:CAMP_ENTRY.x-1.3,z:CAMP_ENTRY.z+2},CAMP_ENTRY,CAMP_PARK];
export const CAMP_WALK=[CAMP_RECEPTION,CAMP_HUB,CAMP_BRIDGE,CAMP_JUNCTION];
export const CAMP_PITCH_LOCATIONS=[campPoint(-196,392),campPoint(-176,392),campPoint(-190,376),campPoint(-210,368),campPoint(-198,388),campPoint(-178,388)];
export const CAMP_FIRE=campPoint(-186,400),CAMP_PICNIC=campPoint(-198,400),CAMP_DOCK=campPoint(-176,406),CAMP_FISH=campPoint(-176,410),CAMP_KAYAK=campPoint(-171,413),CAMP_SWIM=campPoint(-184,415);
export const pitchWalk=(p                    )=>[CAMP_JUNCTION,{x:p.x,z:CAMP_JUNCTION.z},p];
/** Independent public countryside connector. Leaves the player's nine starter plots empty. */
export const publicLoop=(entryZ       )=>roundedRoad([{x:14.5,z:entryZ},{x:14.5,z:entryZ+6},{x:18.5,z:entryZ+13},{x:31.5,z:entryZ+13},{x:35.5,z:entryZ+11.2}],1.35);
export function roadDistance(p                    ,path                      ){return Math.min(...path.slice(1).map((b,i)=>{const a=path[i] ,dx=b.x-a.x,dz=b.z-a.z,f=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.001,dx*dx+dz*dz)));return Math.hypot(p.x-a.x-f*dx,p.z-a.z-f*dz)}))}
export function approachGrade(x       ,z       ,entryZ       ){const road=CAMP_ROAD(entryZ),h=campHeight(CAMP_ENTRY.x,CAMP_ENTRY.z)??1;let along=0,best=Infinity,at=0;for(let i=1;i<road.length-1;i++){const a=road[i-1] ,b=road[i] ,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(len*len))),dist=Math.hypot(x-a.x-t*dx,z-a.z-t*dz);if(dist<best){best=dist;at=along+len*t}along+=len}return h*Math.min(1,at/Math.max(1,along))}
