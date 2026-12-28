                                                              
import {cityPay,cityEvent} from './civic.js';
import {playerPortfolio,debt} from './player.js';
import {activateRegions} from './regions.js';
export const SCENARIOS                                                                  ={
 sandbox:{name:'Open sandbox',description:'Build freely without deadlines.',days:0},
 founder:{name:'From the ground up',description:'Build a viable enterprise and employ a workforce.',days:90},
 industrial:{name:'Trade and industry',description:'Build diverse output, use regional routes and make profitable sales.',days:120},
 renewal:{name:'Urban renewal',description:'Provide housing, grow the city and fund municipal services.',days:120},
 resilience:{name:'Resilience challenge',description:'Survive regional disruptions while keeping your firms solvent.',days:120}
};
                                                                                      
export function scenarioObjectives(w      )                                                        {
 const s=w.advanced.scenario,a=playerPortfolio(w),r=w.advanced.regional,g=w.advanced.governance,owned=a.firms;
 const fmt=(n       )=>'$'+Math.floor(n/100).toLocaleString('en-GB');
 const objective=(id       ,label       ,done        ,progress       )=>({id,label,done,progress});
 const count=owned.filter(b=>b.open).length,employees=a.employees,sectorCount=new Set(owned.filter(b=>b.open).map(b=>b.sector)).size;
 const open=objective('business','Operate a business',count>=1,String(count));
 const level=s.difficulty==='easy'?0:s.difficulty==='hard'?2:1;
 const jobs=[6,7,8][level] ,growth=[20,30,50][level] ,profit=[100000,180000,400000][level] ;
 const output=[1000,1500,2200][level] ,trade=[20,30,45][level] ,homes=[2,2,3][level] ,migrants=[4,6,8][level] ,services=[75000,100000,175000][level] ,approval=[45,50,55][level] ,survive=[75,90,90][level] ;

 if(s.mode==='founder')return [open,objective('jobs','Employ '+jobs+' citizens',employees>=jobs,employees+' / '+jobs),objective('equity','Grow equity by '+growth+'%',a.bookEquity>=s.capital*(1+growth/100),fmt(a.bookEquity)+' / '+fmt(Math.ceil(s.capital*(1+growth/100)))),objective('profit','Earn '+fmt(profit)+' operating profit',a.profit>=profit,fmt(a.profit))];
 if(s.mode==='industrial')return [objective('sectors','Operate 2 distinct sectors',sectorCount>=2,sectorCount+' / 2'),objective('output','Produce '+output.toLocaleString('en-GB')+' units',owned.reduce((n,b)=>n+b.produced,0)>=output,owned.reduce((n,b)=>n+b.produced,0)+' / '+output),objective('trade','Export '+trade+' regional units',r.exports>=trade,r.exports+' / '+trade),objective('equity','Preserve opening equity',a.bookEquity>=s.capital,fmt(a.bookEquity))];
 if(s.mode==='renewal')return [objective('housing','Own '+homes+' rental properties',a.plots.filter(p=>p.kind==='housing').length>=homes,a.plots.filter(p=>p.kind==='housing').length+' / '+homes),objective('growth','Attract '+migrants+' new residents',w.advanced.migrants>=migrants,w.advanced.migrants+' / '+migrants),objective('services','Spend '+fmt(services)+' on services',w.advanced.municipal.spending>=services,fmt(w.advanced.municipal.spending)),objective('approval','Council approval of '+approval+'%',g.approval>=approval,g.approval+'%')];
 if(s.mode==='resilience')return [objective('survive','Reach day '+survive,w.reports.length>=survive,w.reports.length+' / '+survive),objective('shocks','Endure two regional shocks',r.shockEvents>=2,r.shockEvents+' / 2'),open,objective('debt','No defaulted owned business',!owned.some(b=>b.loan?.defaulted),String(owned.filter(b=>b.loan?.defaulted).length)),objective('equity','Retain opening equity',a.bookEquity>=s.capital,fmt(a.bookEquity))];
 return [];
}
export function executeCampaign(w      ,c                )       {
 if(!Object.hasOwn(SCENARIOS,c.mode)||!['easy','normal','hard'].includes(c.difficulty))throw Error('Unknown scenario or difficulty');
 if(w.tick!==0||w.ledger.entries.some(e=>e.reason==='scenario capital adjustment'||e.reason==='voluntary civic contribution')||w.plots.some(p=>p.owner==='player')||Object.keys(w.advanced.corporate.holdings).length||w.advanced.scenario.mode!=='sandbox'||w.advanced.scenario.difficulty!=='normal')throw Error('Choose scenario on a fresh world before investing');
 const capital=({easy:3500000,normal:2500000,hard:1800000})[c.difficulty],cash=w.ledger.balances.player ;
 if(capital>cash)cityPay(w,'external','player',capital-cash,'scenario capital adjustment');else if(capital<cash)cityPay(w,'player','external',cash-capital,'scenario capital adjustment');
 const days=SCENARIOS[c.mode].days,deadline=days?Math.round(days*({easy:1.25,normal:1,hard:.8})[c.difficulty]):0;
 w.advanced.scenario={mode:c.mode,difficulty:c.difficulty,status:c.mode==='sandbox'?'free':'active',capital,deadline,completed:[],finishedDay:null};
 if(c.mode!=='sandbox'){w.advanced.corporate.competition=true}
 if(c.mode==='industrial'||c.mode==='resilience'){activateRegions(w);w.advanced.regional.active=true;w.advanced.regional.tariff=c.difficulty==='hard'?500:200}
 if(c.mode==='renewal'){w.advanced.growth=true;w.advanced.governance.active=true;w.advanced.municipal.budget=12000;w.advanced.municipal.taxRate=200}
 return 'Scenario selected: '+SCENARIOS[c.mode].name;
}
export function updateCampaign(w      ){
 const s=w.advanced.scenario;if(s.status!=='active')return;
 const objectives=scenarioObjectives(w);s.completed=objectives.filter(o=>o.done).map(o=>o.id);
 const day=w.reports.length;
 if(objectives.every(o=>o.done)){s.status='won';s.finishedDay=day;cityEvent(w,'scenario','Objectives achieved: '+SCENARIOS[s.mode].name)}
 else if(day>=s.deadline){s.status='lost';s.finishedDay=day;cityEvent(w,'scenario','Deadline expired; sandbox continuation remains available')}
}
