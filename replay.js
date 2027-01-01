                                      
import {transfer} from './ledger.js';
import {createDistrictWorld} from './district.js';
import {playerPortfolio} from './player.js';
export const MAPS={northbank:{name:'Northbank',offset:[0,0]},market:{name:'Market Quarter',offset:[20,0]},gardens:{name:'Civic Gardens',offset:[20,20]},harbour:{name:'Harbour Ward',offset:[0,20]},oldtown:{name:'Old Town',offset:[10,10]}}         ;
                                    
                                                 
                                                                                                                                        
                                                                                                                              
export const DEFAULT_REPLAY               ={map:'northbank',mode:'guided',capital:23550,seed:2027,rivals:true,difficulty:'standard'};
export function replaySettingsValid(x               ){return !!x&&Object.hasOwn(MAPS,x.map)&&['guided','race','sandbox'].includes(x.mode)&&Number.isInteger(x.capital)&&x.capital>=10000&&x.capital<=100000&&Number.isInteger(x.seed)&&x.seed>=1&&x.seed<=4294967295&&typeof x.rivals==='boolean'&&['relaxed','standard','hard'].includes(x.difficulty)}
export function replayWorld(x               ){
 if(!replaySettingsValid(x))throw Error('Choose a valid map, seed, mode and capital ($10,000–$100,000)');
 const w=createDistrictWorld(x.seed,'standard',MAPS[x.map].offset);
 const delta=x.capital*100-w.ledger.balances.player ;if(delta)transfer(w.ledger,0,delta>0?'external':'player',delta>0?'player':'external',Math.abs(delta),'scenario starting capital');
 const d=w.advanced.district ;d.replay={...x,ruleset:2,startTick:0,status:x.mode==='race'?'active':'free'};
 if(x.map==='harbour'||x.map==='oldtown'){d.facades={};for(const p of w.plots.filter(p=>d.active.includes(p.id)&&p.kind!=='vacant'))d.facades[p.id]=x.map==='harbour'?'brickworks':'artdeco'}
 if(x.mode==='sandbox'){w.advanced.founding .stage=4;w.advanced.growth=true;w.advanced.corporate.competition=x.rivals}
 return w;
}
export function replayGoal(w      ){const r=w.advanced.district?.replay;if(!r||r.mode!=='race')return null;
 const p=playerPortfolio(w),target=r.ruleset===2?(r.difficulty==='relaxed'?80:r.difficulty==='hard'?350:200):(r.difficulty==='relaxed'?50:r.difficulty==='hard'?150:90),days=r.ruleset===2?(r.difficulty==='relaxed'?30:r.difficulty==='hard'?16:22):(r.difficulty==='relaxed'?40:r.difficulty==='hard'?18:28);
 const sales=p.firms.reduce((n,b)=>n+b.sales,0),shops=p.firms.filter(b=>b.open).length;return {sales,target,shops,shopsTarget:2,daysLeft:Math.max(0,Math.ceil((r.startTick+days*48-w.tick)/48)),deadline:r.startTick+days*48,status:r.status};
}
export function replayTick(w      ){const r=w.advanced.district?.replay;if(!r||r.status!=='active')return;const goal=replayGoal(w) ;if(goal.sales>=goal.target&&goal.shops>=goal.shopsTarget&&w.tick<=goal.deadline)r.status='won';else if(w.tick>=goal.deadline)r.status='lost';if(r.status!=='active'){r.finishedTick=w.tick;w.events.push({tick:w.tick,kind:'progress',message:r.status==='won'?'Enterprise challenge completed':'Enterprise challenge deadline reached'});if(w.events.length>300)w.events.shift()}}
export function replayValid(w      ){const r=w.advanced.district?.replay;if(r===undefined)return true;return replaySettingsValid(r)&&(r.ruleset===undefined||r.ruleset===2)&&r.seed===w.seed&&Number.isInteger(r.startTick)&&r.startTick>=0&&r.startTick<=w.tick&&['active','won','lost','free'].includes(r.status)&&(r.mode==='race'?r.status!=='free':r.status==='free')&&(['won','lost'].includes(r.status)?Number.isInteger(r.finishedTick)&&r.finishedTick >=r.startTick&&r.finishedTick <=w.tick:r.finishedTick===undefined)}
