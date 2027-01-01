                                      
import {livingSky,livingNoise} from './living.js';
import {transfer} from './ledger.js';
export const SEASONS=['Spring','Summer','Autumn','Winter']         ;
                                          
                                                                            
export function climateAt(seed       ,tick       ){
 const day=Math.floor(tick/48),index=Math.floor(day/14)%4,season=SEASONS[index] ,sky=livingSky(seed,tick);
 const temp=[20,30,16,7][index] +Math.round((livingNoise(seed+day*113)-.5)*8)+Math.round(sky.daylight*5);
 const wind=Math.min(1,(sky.weather==='Storm'?.95:sky.weather==='Rain'?.65:sky.weather==='Cloudy'?.35:.18)+livingNoise(seed+day*29)*.2);
 return {season,dayInSeason:day%14+1,temperature:temp,wind,wet:sky.wet>0,weather:sky.weather};
}
export function gardenRelevant(w      ,id       ){const d=w.advanced.district;return !!(d?.landscape?.[id]?.some(x=>x==='tree'||x==='flowers')||d?.parks?.[id]?.some(x=>x.kind==='tree'||x.kind==='flowers'||x.kind==='hedge'))}
export function gardenCondition(w      ,id       )                {return w.advanced.district?.gardens?.[id]??{health:100,moisture:65,lastCare:0}}
export function gardenTick(w      ){
 const d=w.advanced.district;if(!d)return;
 for(const id of Object.keys(d.gardens??{}))if(!gardenRelevant(w,id))delete d.gardens [id];
 if(w.tick===0||w.tick%48!==0)return;
 d.gardens??={};const cl=climateAt(w.seed,w.tick-1);
 const wetHours=[0,12,24,36].filter(t=>livingSky(w.seed,w.tick-48+t).wet>0).length;
 for(const id of d.active){if(!gardenRelevant(w,id))continue;const g=d.gardens[id]??={health:100,moisture:65,lastCare:0};
  g.moisture=Math.max(0,Math.min(100,g.moisture+wetHours*21-(cl.season==='Summer'?22:cl.season==='Winter'?6:12)));
  const delta=g.moisture<22?-9:g.moisture>92?-3:2;g.health=Math.max(0,Math.min(100,g.health+delta-(cl.weather==='Storm'?4:0)));
 }
}
export function restoreGarden(w      ,id       ){if(!gardenRelevant(w,id))throw Error('Add trees or flowers first');const d=w.advanced.district ,g=gardenCondition(w,id);if(g.health>=100&&g.moisture>=60)throw Error('Garden is already healthy');if(!transfer(w.ledger,w.tick,'player','external',2500,'garden care '+id))throw Error('Insufficient funds');d.gardens??={};d.gardens[id]={ health:Math.min(100,g.health+40),moisture:80,lastCare:w.tick};return 'Garden watered and tended'}
export function environmentValid(w      ){const d=w.advanced.district;if(!d?.gardens)return d?.gardens===undefined;return typeof d.gardens==='object'&&!Array.isArray(d.gardens)&&Object.entries(d.gardens).every(([id,g])=>d.active.includes(id)&&w.plots.some(p=>p.id===id&&p.owner==='player')&&gardenRelevant(w,id)&&!!g&&Number.isInteger(g.health)&&g.health>=0&&g.health<=100&&Number.isInteger(g.moisture)&&g.moisture>=0&&g.moisture<=100&&Number.isInteger(g.lastCare)&&g.lastCare>=0&&g.lastCare<=w.tick)}
