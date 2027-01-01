                                                       
import {transfer} from './ledger.js';
                                                             
export function developmentLevel(w      ,p     ){return w.advanced.developments?.[p.id]?.level??1}
export function housingCapacity(w      ,p     ){return 3+(developmentLevel(w,p)-1)*2}
export function renovationCost(p     ,level       ){return (p.kind==='housing'?90000:125000)+(level-1)*60000}
export function housingImprovementValue(w      ,p     ){let sum=0;for(let i=1;i<developmentLevel(w,p);i++)sum+=renovationCost(p,i);return sum}
export function projectValue(w      ){return Object.entries(w.advanced.developments??{}).reduce((sum,[id,d])=>sum+(w.plots.find(p=>p.id===id)?.owner==='player'?(d.project?.cost??0):0),0)}
export function executeDevelopment(w      ,c                   ){
 const p=w.plots.find(p=>p.id===c.plot);if(!p||p.owner!=='player'||p.kind==='vacant'||p.kind==='civic')throw Error('Owned developed property required');
 const state=w.advanced.developments??(w.advanced.developments={}),d=state[p.id]??{level:1};
 if(d.level>=3||d.project)throw Error('Maximum development level or renovation already underway');
 const cost=renovationCost(p,d.level),completeTick=w.tick+(d.level===1?96:192);
 if(!transfer(w.ledger,w.tick,'player','external',cost,'renovation investment '+p.id))throw Error('Insufficient capital');
 const clock=w.advanced.district?.routines?.seconds,activityEnd=w.advanced.district?.network&&clock!==undefined?clock+(d.level===1?180:300):undefined;
 state[p.id]={level:d.level,project:{cost,completeTick,...(activityEnd===undefined?{}:{activityEnd})}};
 return 'Renovation scheduled · '+(activityEnd===undefined?(d.level===1?2:4)+' days':(activityEnd-clock )+' activity seconds');
}
export function developmentTick(w      ){
 if(!w.advanced.developments)return;
 for(const [id,d] of Object.entries(w.advanced.developments)){
  if(!d.project||d.project.completeTick>w.tick&&(d.project.activityEnd===undefined||d.project.activityEnd>(w.advanced.district?.routines?.seconds??0)))continue;
  const p=w.plots.find(p=>p.id===id) ;const cost=d.project.cost;
  d.level++;delete d.project;
  const district=w.advanced.district,ground=district?.interiors[p.id];
  if(ground&&district?.network){district.upper??={};const rooms=district.upper[p.id]??=[];while(rooms.length<d.level-1)rooms.push({rotation:ground.rotation,floor:'wood',...(ground.cells?{cells:[...ground.cells]}:{}),zones:{},items:[]})}
  if(p.kind==='housing')w.landBasis[p.id] +=cost;
  else {const b=w.businesses.find(b=>b.plot===id&&!b.retired) ;b.finance.assetCost+=cost;b.quality=Math.min(100,b.quality+10);b.capacity=Math.min(12,b.capacity+1)}
  w.events.push({tick:w.tick,kind:'development',message:'Renovation completed: '+id+' · tier '+d.level});if(w.events.length>300)w.events.shift();
 }
}
