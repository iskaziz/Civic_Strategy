                                               
import {playerPortfolio,debt} from './player.js';
import {productRule,firmPlan} from './civic.js';
export function marketProfile(w      ){
 const difficulty=w.advanced.scenario.difficulty;
 const base=difficulty==='hard'?{input:1.12,externalDemand:.8,support:.85,fee:1.35,priceSensitivity:1.15}:difficulty==='easy'?{input:.95,externalDemand:1.1,support:1.05,fee:.85,priceSensitivity:.95}:{input:1,externalDemand:1,support:1,fee:1,priceSensitivity:1};
 const shocks=w.advanced.regional.active?w.advanced.regional.cities.filter(c=>c.shock>0).length:0;
 return {...base,shocks,input:base.input*(1+shocks*.08),externalDemand:base.externalDemand*(1-shocks*.08)};
}
export function estimatedUnitCost(w      ,b         ){
 const p=marketProfile(w),capacity=Math.max(1,Math.min(firmPlan(w,b).warehouse,b.staffTarget*productRule(w,b).yield*productRule(w,b).rate));
 return Math.ceil(b.cost*p.input+(b.staffTarget*b.wage+150*p.fee+b.advertising)/capacity);
}
export function dailyPortfolioMetrics(w      ){
 const a=playerPortfolio(w),population=w.citizens.length;
 return {playerCash:a.cash,playerEquity:a.bookEquity,playerProfit:a.profit,playerDebt:a.liabilities,playerJobs:a.employees,cityCash:w.ledger.balances.city ,satisfaction:Math.round(w.citizens.reduce((s,c)=>s+c.satisfaction,0)/population),openFirms:w.businesses.filter(b=>!b.retired&&b.open).length};
}
export function businessWarnings(w      ){
 const a=playerPortfolio(w),warnings                                           =[];
 for(const b of a.firms){
  const cash=w.ledger.balances[b.account] ;
  if(b.loan?.defaulted)warnings.push({plot:b.plot,name:b.name,message:'Loan default — repay or recapitalise'});
  else if(cash<debt(b)+b.staff.length*b.wage*3)warnings.push({plot:b.plot,name:b.name,message:'Insufficient three-day payroll and creditor reserve'});
  if(b.enabled&&b.readyTick<=w.tick&&!b.open)warnings.push({plot:b.plot,name:b.name,message:'Trading suspended or no staff'});
  if(b.price<estimatedUnitCost(w,b))warnings.push({plot:b.plot,name:b.name,message:'Price below estimated break-even'});
 }
 return warnings;
}
