import {depleteRecipe} from './business-specialty.js';
                                               
import {transfer} from './ledger.js';
export const RECIPE_YIELD={food:4,retail:2,supply:1}         ;
export function pipelineValue(b         ){return b.inputValue+b.shipments.reduce((a,s)=>a+s.value,0)}
export function pipelineUnits(b         ){return b.inputs+b.shipments.reduce((a,s)=>a+s.quantity,0)}
export function finishedCost(b         ,n       ){const basis=n===b.stock?b.finance.inventoryValue:Math.floor(b.finance.inventoryValue*n/b.stock);depleteRecipe(b,n);b.stock-=n;b.finance.inventoryValue-=basis;b.finance.costOfSales+=basis;return basis}
export function receiveMaterials(b         ,tick       ){
 const ready=b.shipments.filter(s=>!s.trip&&s.arriveTick<=tick);for(const s of ready){b.inputs+=s.quantity;b.inputValue+=s.value}b.shipments=b.shipments.filter(s=>!!s.trip||s.arriveTick>tick);
}
export function manufacture(b         ,workers       ,yieldUnits       =RECIPE_YIELD[b.sector],rate       =b.sector==='supply'?8:b.sector==='food'?4:5,warehouse=200){
 if(!b.open||workers<1||b.retired)return 0;
 const quantity=Math.min(b.inputs,workers*rate,Math.max(0,Math.floor((warehouse-b.stock)/yieldUnits)));if(!quantity)return 0;
 const basis=quantity===b.inputs?b.inputValue:Math.floor(b.inputValue*quantity/b.inputs);
 b.inputs-=quantity;b.inputValue-=basis;const output=quantity*yieldUnits;b.stock+=output;b.finance.inventoryValue+=basis;b.produced+=output;return output;
}
export function loanBalance(b         ){return b.loan?b.loan.principal+b.loan.interestDue:0}
export function loanDue(b         ){return b.loan?b.loan.principalDue+b.loan.interestDue:0}
export function tradeDebt(b         ){return Object.values(b.finance.wageDue).reduce((a,n)=>a+n,0)+b.finance.feeDue}
export function serviceLoan(w      ,b         ,accrue        ,limit=Number.MAX_SAFE_INTEGER){
 const l=b.loan;if(!l)return 0;
 if(accrue&&l.principal){const interest=Math.ceil(l.principal*12/36500);l.interestDue+=interest;b.finance.interestExpense+=interest;l.principalDue=Math.min(l.principal,l.principalDue+l.installment)}
 let budget=Math.min(w.ledger.balances[b.account] ,limit),paid=0;
 const i=Math.min(budget,l.interestDue);if(i&&transfer(w.ledger,w.tick,b.account,'external',i,'loan interest payment '+b.id)){l.interestDue-=i;b.expenses+=i;budget-=i;paid+=i}
 const p=Math.min(budget,accrue?l.principalDue:l.principal);if(p&&transfer(w.ledger,w.tick,b.account,'external',p,'loan principal payment '+b.id)){l.principal-=p;l.principalDue=Math.max(0,l.principalDue-p);paid+=p}
 if(accrue){l.missedDays=l.interestDue+l.principalDue>0?l.missedDays+1:0;if(l.missedDays>=7){l.defaulted=true;b.enabled=false}}
 if(!l.principal&&!l.interestDue)b.loan=null;
 else if(!l.principalDue&&!l.interestDue){l.missedDays=0;l.defaulted=false}
 return paid;
}
// Cash statement from the conserved transaction journal; accrual metrics remain distinct.
export function firmCashStatement(w      ,b         ){
 let operations=0,financing=0,estate=0;
 for(const j of w.ledger.entries){if(j.from!==b.account&&j.to!==b.account)continue;
  const amount=j.to===b.account?j.amount:-j.amount;
  if(/^(opening capital|owner capital|owner distribution|intercompany treasury|share dividend|other shareholder dividends|loan draw|loan principal payment)/.test(j.reason))financing+=amount;
  else if(j.reason.startsWith('liquidation'))estate+=amount;
  else operations+=amount;
 }
 return {operations,financing,estate,closingCash:operations+financing+estate};
}
