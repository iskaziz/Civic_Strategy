                                             
// One economic tick remains 30 in-game minutes. Render every intermediate frame.
export const NORMAL_TICK_MS=60000;
export const CLOCK_PROFILES={realtime:1800000,cinematic:60000,standard:6000}         ;
                                                     
export const TIME_SPEEDS=[1,2,4,8,16,.5]         ;
export function tickDuration(speed       ,profile             ='cinematic'){return CLOCK_PROFILES[profile]/speed}
export function nextTimeSpeed(speed       ){return TIME_SPEEDS[(TIME_SPEEDS.indexOf(speed                              )+1)%TIME_SPEEDS.length] }
export function clockText(tick       ){const minutes=Math.max(0,Math.floor(tick*30+1e-6)),day=Math.floor(minutes/1440)+1,within=minutes%1440;return 'Day '+day+' · '+String(Math.floor(within/60)).padStart(2,'0')+':'+String(within%60).padStart(2,'0')}
export function angleDelta(next       ,previous       ){return Math.atan2(Math.sin(next-previous),Math.cos(next-previous))}
export function rotateQuarter(p      ,quarter       ,size       )      {let q={...p};for(let i=0;i<(quarter%4+4)%4;i++)q={x:size-q.y,y:q.x};return q}
export const BUILD_TIMING                                                         ={housing:{effort:40,delivery:6},food:{effort:48,delivery:6},retail:{effort:64,delivery:8},supply:{effort:80,delivery:10}};
export function constructionETA(job                                                                ,tick       ){return Math.max(0,job.delivery-tick)+Math.ceil((job.required-job.progress)/Math.max(1,job.crew.length))}

export function clockTextSeconds(tick       ){const sec=Math.max(0,Math.floor(tick*1800+1e-6));return clockText(tick)+':'+String(sec%60).padStart(2,'0')}
/** Road coordinates index unit cells; rotate their centres, not their corners. */
export function rotateRoadCell(p      ,quarter       ,size       )      {const q=rotateQuarter({x:p.x+.5,y:p.y+.5},quarter,size);return {x:q.x-.5,y:q.y-.5}}
