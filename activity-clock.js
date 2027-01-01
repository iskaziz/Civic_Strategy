                                                      
                                       
// The activity clock is deterministic and independent of the calendar. One unit is
// a real second at 1×. The ledger still receives only integer economic timestamps.
export const ACTIVITY_STEP_MS=1000;
export const ACTIVITY_BUILD_RATE                                ={housing:2,food:2,retail:4,supply:5};
                                                                                                                                                                                                                                                                              
                                                                                                                                                                                    
export const CONSTRUCTION_ESCROW='construction:escrow';
export function activitySteps(accumulator       ,elapsed       ,speed       ){const value=accumulator+Math.max(0,elapsed)*speed;const count=Math.min(64,Math.floor(value/ACTIVITY_STEP_MS));return {count,remainder:value-count*ACTIVITY_STEP_MS}}
export function siteSeconds(job                                                                    ){const f=job.fine;if(!f)return null;return Math.max(0,f.materials?Math.max(0,...Object.entries(f.materials).map(([k,b],i)=>b.delivered>=b.required||k==='stone'&&f.localSupply?0:(k==='fittings'&&f.fittingsOrder?f.fittingsOrder.arrival:(i+1)*f.deliverySeconds)-f.elapsed)):f.localSupply?0:2*f.deliverySeconds-f.elapsed,Math.ceil((job.required-job.progress)/Math.max(1,job.crew.length))*f.rate)}
