/** Rendering-only motion utilities. Never write to an authoritative route or save. */
export function clamp(v       ,min=0,max=1){return Math.min(max,Math.max(min,v))}
export function smooth(v       ){const t=clamp(v);return t*t*(3-2*t)}
export function damp(from       ,to       ,dt       ,rate       ){return from+(to-from)*(1-Math.exp(-rate*Math.max(0,dt)))}
export function angleDelta(from       ,to       ){return Math.atan2(Math.sin(to-from),Math.cos(to-from))}
                                                    
                                                                                                                                  
export function sampleMotion(previous                       ,point            ,time       ,heading       ,maxJump=1.75)             {
 const dt=previous?time-previous.time:0,dx=previous?point.x-previous.point.x:0,dz=previous?point.z-previous.point.z:0,d=Math.hypot(dx,dz);
 const reset=!previous||dt<0||dt>.75||d>maxJump||dt===0&&d>.05;
 return {point:{...point},time,heading,speed:reset?0:dt===0?previous .speed:damp(previous .speed,d/Math.max(.001,dt),dt,9),distance:reset||dt<=0?0:d,turnRate:reset||dt<=0?0:clamp(angleDelta(previous .heading,heading)/dt,-4,4),reset}
}
/** Calibrated for 0.64-unit tall models. The clip rate follows actual travelled distance. */
export function gaitRate(speed       ){return clamp(speed/.56,.18,1.85)}
/** Passenger walks to sill, steps into seat, then vehicle may depart. Exit reverses it. */
export function boardingPose(phase       ,exit        ){const t=clamp(phase),p=exit?1-t:t;
 return {approach:smooth(p/.72),step:smooth((p-.72)/.28),door:smooth((p-.28)/.25)*(1-smooth((p-.84)/.16)),visible:p<.96}
}
/** A foot remains planted only during low stance and releases if the root has moved beyond reach. */
export function keepFootPlant(height       ,drift       ,grounded        ){return grounded&&height<.065&&drift<.19}
/** Actual furniture top/interaction levels, in world units (not a universal hand height). */
export function interactionHeight(kind       ,task       ){if(task==='eat')return .38;if(task==='gather')return .18;return ({kitchen:.50,counter:.49,register:.52,shelf:.44,storage:.35,machine:.48,sink:.47,fridge:.47,wardrobe:.48,table:.35}                         )[kind]??.34}
/** Visible ascent on the currently displayed floor, timed by the real stair reservation. */
export function stairTread(remaining       ,fraction       ,direction       ,rotation       ){
 const [x,z]=[[0,-1],[-1,0],[0,1],[1,0]][rotation]??[0,-1];
 const p=clamp((3-remaining+(clamp(fraction)-1))/3),t=direction>0?p:1-p;
 return {x:x *t*.148,z:z *t*.148,y:t*.22,dx:x *Math.sign(direction),dz:z *Math.sign(direction)}
}
/** Release a foot softly before reaching its maximum extension instead of pinning it until snap. */
export function footLockWeight(gap       ,drift       ){return (1-smooth((gap-.035)/.04))*(1-smooth((drift-.10)/.09))}
