import {livingNoise,livingSky,             } from './living.js';

const clamp=(x       )=>Math.max(0,Math.min(1,x));
const mix=(a       ,b       ,f       )=>a+(b-a)*f;
const smooth=(f       )=>{f=clamp(f);return f*f*(3-2*f)};
                                         
const rgb=(a    ,b    ,f       )    =>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
const profile                                                            ={Clear:[0,.06,.15],Cloudy:[0,.63,.32],Rain:[.65,.84,.58],Storm:[1,1,.94]};
function weatherAt(seed       ,tick       ){
 const segment=Math.floor(tick/12),phase=(tick-segment*12)/12;
 const a=profile[livingSky(seed,segment*12-1).weather],b=profile[livingSky(seed,segment*12).weather],c=profile[livingSky(seed,(segment+1)*12).weather];
 return phase<.08?rgb(a,b,smooth(.5+.5*phase/.08)):phase>.92?rgb(b,c,smooth(.5*(phase-.92)/.08)):b;
}
/** Read-only atmosphere. Calendar time controls illumination; seconds control physical effects.
 * RGB values are linear, not display-space. No state or random stream is mutated. */
export function atmosphereFrame(seed       ,tick       ,seconds       ,enabled=true){
 const sky=livingSky(seed,tick),angle=(sky.hour-6)*Math.PI/12,elevation=Math.sin(angle);
 const day=enabled?smooth((elevation+.14)/.78):1,twilight=enabled?Math.exp(-Math.pow(elevation/.23,2)):0;
 const [rain,cloud,wind]=enabled?weatherAt(seed,tick):[0,0,.15];
 let groundWet=rain;
 if(enabled)for(let age=.5;age<=24;age+=.5)groundWet=Math.max(groundWet,weatherAt(seed,tick-age)[0]*Math.exp(-age/4.5));
 // Deterministic, short multi-pulse lightning; never consumes simulation RNG.
 const storm=enabled&&sky.weather==='Storm',event=Math.floor(seconds/12),phase=seconds-event*12;
 const strike=storm&&livingNoise(seed+event*73.71)>.72;
 const lightning=strike?Math.max(0,1-Math.abs(phase-1.2)/.15, .62*(1-Math.abs(phase-1.52)/.10)):0;
 const horizon=rgb(rgb([.018,.035,.080],[.48,.64,.68],day),[.61,.29,.13],twilight*.53);
 const skyColour=rgb(horizon,rgb([.025,.05,.085],[.30,.39,.43],day),cloud*.76);
 const sunColour=rgb(rgb([.22,.34,.68],[1,.91,.78],day),[1,.43,.18],twilight*.72);
 const ambientColour=rgb(rgb([.22,.34,.72],[.75,.88,1],day),[.72,.77,.80],cloud*.48);
 const solar=enabled?Math.max(0,elevation):1;
 return {day,twilight,rain,cloud,wind,groundWet,lightning,skyColour,sunColour,ambientColour,
  sunIntensity:.10+2.55*Math.pow(solar,.65)*(1-cloud*.78)+lightning*1.8,
  ambientIntensity:.44+1.23*day*(1-cloud*.22)+lightning*.65,
  lamp:smooth((.65-day)/.65),fog:enabled?.0015+cloud*.014+(1-day)*.003:0,
  direction:[Math.cos(enabled?angle:Math.PI/2)*.70,enabled?Math.max(.16,Math.abs(elevation)):1,-.58]         ,
  waterReflectivity:.18+.19*cloud+.09*(1-day),roadRoughness:.90-groundWet*.59};
}
/** A drop lands at its seeded world coordinate, regardless of camera or terrain elevation.
 * Streak and subsequent splash share one cycle, not independent random positions. */
export function rainDrop(seed       ,seconds       ,wind       ,rain       ){
 const speed=6.8+rain*2.8+livingNoise(seed+9)*2,height=8.5,flight=height/speed,impact=.25+livingNoise(seed+7)*.15,period=flight+impact;
 const elapsed=((seconds+livingNoise(seed)*period)%period+period)%period;
 const y=Math.max(0,height-elapsed*speed),length=.26+.31*rain+livingNoise(seed+11)*.17;
 return {airborne:elapsed<flight,y,dx:y*wind*.20,dz:y*.035,length,impact:clamp((elapsed-flight)/impact)};
}
