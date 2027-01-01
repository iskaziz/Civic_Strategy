import {CAMP_HEIGHTS} from './camp-terrain-data.js';
// The terrain's original root matrix translates (192,-4,-384). Keep that matrix,
// and anchor all site objects to its original coordinate frame.
export const CAMP_SCALE=.26,CAMP_CENTRE={x:19,z:1},CAMP_Y=1.04;
export const campPoint=(x       ,z       )=>({x:CAMP_CENTRE.x+(x+192)*CAMP_SCALE,z:CAMP_CENTRE.z+(z-384)*CAMP_SCALE});
export const campSource=(x       ,z       )=>({x:(x-CAMP_CENTRE.x)/CAMP_SCALE-192,z:(z-CAMP_CENTRE.z)/CAMP_SCALE+384});
export function campHeight(x       ,z       ){const p=campSource(x,z),u=p.x+242,v=p.z-333,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;const a=CAMP_HEIGHTS[j]?.[i],b=CAMP_HEIGHTS[j]?.[i+1],c=CAMP_HEIGHTS[j+1]?.[i],d=CAMP_HEIGHTS[j+1]?.[i+1];if(a==null||b==null||c==null||d==null)return undefined;return ((a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t)*CAMP_SCALE}
/** Match the original terrain at its edge; fade the surroundings over four world units. */
const seamCache=new Map                                           ();
export function campBlend(x       ,z       ,base       ){const exact=campHeight(x,z);if(exact!==undefined)return exact-.16;const p=campSource(x,z);if(p.x< -260||p.x> -125||p.z<315||p.z>460)return base;const key=x+','+z,old=seamCache.get(key);if(old!==undefined)return old?old.height*(1-old.weight)+base*old.weight:base;if(seamCache.size>45000)seamCache.clear();for(let radius=.26;radius<=4.68;radius+=.26){let h=0,n=0;for(let j=0;j<16;j++){const a=j*Math.PI/8,q=campHeight(x+Math.cos(a)*radius,z+Math.sin(a)*radius);if(q!==undefined){h+=q;n++}}if(n){const t=Math.min(1,radius/4.68),f=t*t*(3-2*t);const height=h/n-.16;seamCache.set(key,{height,weight:f});return height*(1-f)+base*f}}seamCache.set(key,null);return base}
export const campInside=(x       ,z       )=>campHeight(x,z)!==undefined;
// Coordinates from the actual vendor kit-composition node transforms.
export const scenePoint=(x       ,z       )=>campPoint(x-192,z+384);
export const LEGACY_CAMP_ENTRY=campPoint(-239,390),LEGACY_CAMP_PARK=campPoint(-230,387),LEGACY_CAMP_SUPPLY=campPoint(-230,395);
export const CAMP_ENTRY=scenePoint(-44,2),CAMP_PARK=scenePoint(-34,0),CAMP_SUPPLY=scenePoint(-39,-4),CAMP_RECEPTION=scenePoint(-10,-4.5),CAMP_HUB=scenePoint(-26,-.6),CAMP_BRIDGE=scenePoint(-17.75,1),CAMP_JUNCTION=scenePoint(-7,-2);
export const CAMP_BRIDGE_WEST=scenePoint(-20,1),CAMP_BRIDGE_EAST=scenePoint(-15.5,1);
                                          
/** Bounded quadratic corner fillets; endpoints and straight segments remain exact. */
export function roundedRoad(path            ,radius=.65,steps=6)            {if(path.length<3)return path.map(p=>({...p}));const out=[{...path[0] }];for(let i=1;i<path.length-1;i++){const a=path[i-1] ,b=path[i] ,c=path[i+1] ,u=Math.hypot(b.x-a.x,b.z-a.z),v=Math.hypot(c.x-b.x,c.z-b.z),trim=Math.min(radius,u*.32,v*.32);if(trim<.002){out.push({...b});continue}const start={x:b.x+(a.x-b.x)*trim/u,z:b.z+(a.z-b.z)*trim/u},end={x:b.x+(c.x-b.x)*trim/v,z:b.z+(c.z-b.z)*trim/v};for(let k=0;k<=steps;k++){const t=k/steps,s=1-t;out.push({x:s*s*start.x+2*s*t*b.x+t*t*end.x,z:s*s*start.z+2*s*t*b.z+t*t*end.z})}}out.push({...path.at(-1) });return out}
export const legacyCampRoad=(entryZ       )=>[{x:9.5,z:entryZ},{x:9.5,z:entryZ-3},{x:7.0,z:12},{x:LEGACY_CAMP_ENTRY.x-1.3,z:LEGACY_CAMP_ENTRY.z+2},LEGACY_CAMP_ENTRY,LEGACY_CAMP_PARK];
export const CAMP_ROAD=(entryZ       )=>[{x:9.5,z:entryZ},{x:9.5,z:entryZ-3},{x:7.0,z:12},{x:CAMP_ENTRY.x-1.3,z:CAMP_ENTRY.z+2},CAMP_ENTRY,CAMP_PARK];
export const CAMP_WALK=[CAMP_RECEPTION,CAMP_JUNCTION];
export const CAMP_ARRIVAL_WALK=[CAMP_HUB,CAMP_BRIDGE_WEST,CAMP_BRIDGE,CAMP_BRIDGE_EAST,CAMP_RECEPTION];
export const CAMP_PITCH_LOCATIONS=[scenePoint(-.6,-5.8),scenePoint(5.2,-6),scenePoint(1.8,7.8),scenePoint(-5.6,8),scenePoint(-18,-15.3),scenePoint(-11.5,-29.3)];
export const CAMP_FIRE=scenePoint(-3.4,4.8),CAMP_PICNIC=scenePoint(2.5,3.1),CAMP_DOCK=scenePoint(15,21),CAMP_FISH=scenePoint(15,27),CAMP_KAYAK=scenePoint(27.97,18.3),CAMP_SWIM=scenePoint(25.8,29);
export const pitchWalk=(p                    )=>p.z<-2?[CAMP_JUNCTION,scenePoint(-12,-9),scenePoint(-14,-14),...(p.z<-5?[scenePoint(-10,-22)]:[]),p]:[CAMP_JUNCTION,{x:p.x,z:CAMP_JUNCTION.z},p];
/** Independent public countryside connector. Leaves the player's nine starter plots empty. */
export const publicLoop=(entryZ       )=>roundedRoad([{x:14.5,z:entryZ},{x:14.5,z:entryZ+6},{x:18.5,z:entryZ+13},{x:31.5,z:entryZ+13},{x:35.5,z:entryZ+11.2}],1.35);
export function roadDistance(p                    ,path                      ){return Math.min(...path.slice(1).map((b,i)=>{const a=path[i] ,dx=b.x-a.x,dz=b.z-a.z,f=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.001,dx*dx+dz*dz)));return Math.hypot(p.x-a.x-f*dx,p.z-a.z-f*dz)}))}
export function approachGrade(x       ,z       ,entryZ       ){const road=CAMP_ROAD(entryZ),h=campHeight(CAMP_ENTRY.x,CAMP_ENTRY.z)??1;let along=0,best=Infinity,at=0;for(let i=1;i<road.length-1;i++){const a=road[i-1] ,b=road[i] ,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(len*len))),dist=Math.hypot(x-a.x-t*dx,z-a.z-t*dz);if(dist<best){best=dist;at=along+len*t}along+=len}return h*Math.min(1,at/Math.max(1,along))}
