                                             
import {playerPortfolio,executePlayer,landPrice,BUILD_RULES} from './player.js';
import {executeCivic} from './civic.js';
export const FOUNDING_STAGES=['First shop','Neighbourhood','Trading district','Commercial centre','Town council']         ;
                                                                                                                                                    
export function foundingStage(w      ){return w.advanced.founding?.stage??4}
export function foundingPermit(w      ,kind       ,sector        )        {
 if(!w.advanced.founding)return true;const s=foundingStage(w);
 if(kind==='scenario')return false;
 if(w.advanced.district?.network&&['build-housing','place-housing'].includes(kind))return true;
 if(kind==='build'||kind==='place-business')return sector==='food'||sector==='retail'&&s>=1||sector==='supply'&&s>=2;
 if(['build-housing','place-housing','growth','policy','fund','withdraw','expand','renovate','acquire','dispose','borrow','repay','liquidate','promotion'].includes(kind))return s>=1;
 if(['specialise','warehouse','fleet','regional-policy','gateway','regional-trade','trade-order','cancel-order','road-upgrade','competition'].includes(kind))return s>=2;
 if(['shares','takeover','group','treasury'].includes(kind))return s>=3;
 if(['municipal','regulation','civic-fund'].includes(kind))return s>=4;
 return true;
}
export function foundingRequirements(w      ){
 const s=foundingStage(w),p=playerPortfolio(w),f=p.firms,open=f.filter(b=>b.open).length,sales=f.reduce((a,b)=>a+b.sales,0),jobs=p.employees,homes=p.plots.filter(x=>x.kind==='housing'&&!w.advanced.district?.projects[x.id]).length;
 const req=(label       ,current       ,target       )=>({label,current,target,done:current>=target});
 if(s===0)return [req('Open a shop',open,1),req('Serve customers',sales,8)];
 if(s===1)return [req('Operating businesses',open,2),req('Employ workers',jobs,6),req('Serve customers',sales,35)];
 if(s===2)return [req('Operating businesses',open,3),req('Employ workers',jobs,10),req('Serve customers',sales,100)];
 if(s===3)return [req('Operating businesses',open,4),req('Employ workers',jobs,15),req('Build housing',homes,1),req('Serve customers',sales,180)];
 return [];
}
export function executeFounding(w      ,c                )       {
 if(c.kind==='advance-stage'){
  const f=w.advanced.founding;if(!f||f.stage>=4)throw Error('All stages unlocked');
  if(!foundingRequirements(w).every(r=>r.done))throw Error('Complete the milestone requirements first');
  f.stage++;if(f.stage===1)w.advanced.growth=true;
  if(f.stage===2)w.advanced.corporate.competition=true;
  w.events.push({tick:w.tick,kind:'progress',message:'Unlocked '+FOUNDING_STAGES[f.stage]});if(w.events.length>300)w.events.shift();return 'Unlocked '+FOUNDING_STAGES[f.stage];
 }
 const p=w.plots.find(p=>p.id===c.plot);if(!p||p.kind!=='vacant'||!['available','player'].includes(p.owner))throw Error('Choose vacant land');
 if(!foundingPermit(w,c.kind,c.kind==='place-business'?c.sector:undefined))throw Error('Unlock the next stage first');
 if(p.owner==='available')executePlayer(w,{kind:'buy',plot:p.id});
 if(c.kind==='place-business')return executePlayer(w,{kind:'build',plot:p.id,sector:c.sector,name:c.name});
 return executeCivic(w,{kind:'build-housing',plot:p.id});
}
export function placementCost(w      ,plot       ,sector                 ){const p=w.plots.find(p=>p.id===plot);if(!p||p.kind!=='vacant')return 0;return (p.owner==='available'?landPrice(p,w):0)+(sector==='housing'?220000:BUILD_RULES[sector].cost+BUILD_RULES[sector].capital)+(w.advanced.governance.active?w.advanced.governance.permit:0)}
