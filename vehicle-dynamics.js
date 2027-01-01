import {angleDelta,clamp,smooth} from './motion-direction.js';
                                      
                                                                                           
export const restingSuspension=()           =>({pitch:0,roll:0,pitchVelocity:0,rollVelocity:0});
/** Critically damped, substepped response. Units are world-space radians; wheels stay on route. */
export function updateSuspension(s           ,dt       ,speed       ,acceleration       ,turnRate       ,grade=0){
 const targetPitch=clamp(-grade-acceleration*.035,-.22,.22),targetRoll=clamp(-turnRate*speed*.055,-.09,.09);
 const steps=Math.max(1,Math.ceil(clamp(dt,0,.15)/.012)),h=clamp(dt,0,.15)/steps;
 for(let j=0;j<steps;j++){s.pitchVelocity+=(80*(targetPitch-s.pitch)-17*s.pitchVelocity)*h;s.rollVelocity+=(75*(targetRoll-s.roll)-16*s.rollVelocity)*h;s.pitch=clamp(s.pitch+s.pitchVelocity*h,-.26,.26);s.roll=clamp(s.roll+s.rollVelocity*h,-.11,.11)}
 return s;
}
/** Inner wheels steer farther than outer wheels; no division near zero. */
export function wheelSteering(centre       ,side     ,wheelbase=.86,track=.42){if(Math.abs(centre)<.001)return 0;const radius=wheelbase/Math.tan(Math.abs(centre));return Math.sign(centre)*Math.atan(wheelbase/Math.max(.2,radius-side*Math.sign(centre)*track*.5))}
export function routeTurnIntent(a      ,b       ,c       ){if(!b||!c)return 0;const h1=Math.atan2(a.x-b.x,a.y-b.y),h2=Math.atan2(b.x-c.x,b.y-c.y),diff=angleDelta(h1,h2);return Math.abs(diff)>.3?Math.sign(diff):0}
/** Bézier parking position inside the original apron and road endpoint, with eased steering. */
export function parkingManeuver(from      ,to      ,fromYaw       ,toYaw       ,phase       ){
 const t=smooth(phase),mid={x:from.x+(to.x-from.x)*.50,y:from.y+(to.y-from.y)*.50};
 // Use a bounded bend in the direction of the original approach, avoiding large loops.
 const d=Math.hypot(to.x-from.x,to.y-from.y),bend=Math.min(.28,d*.22);
 const control={x:mid.x-Math.sin(fromYaw)*bend,y:mid.y-Math.cos(fromYaw)*bend};
 return {x:(1-t)*(1-t)*from.x+2*(1-t)*t*control.x+t*t*to.x,y:(1-t)*(1-t)*from.y+2*(1-t)*t*control.y+t*t*to.y,yaw:fromYaw+angleDelta(fromYaw,toYaw)*t};
}
