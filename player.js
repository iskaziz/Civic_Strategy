                                                           
import {CONSTRUCTION_ESCROW} from './activity-clock.js';
import {account,transfer} from './ledger.js';
import {housingImprovementValue,projectValue} from './development.js';
import {newFinance} from './world.js';
import {loanBalance,loanDue,tradeDebt,serviceLoan,pipelineValue} from './industry.js';
export const BUILD_RULES={food:{cost:320000,capital:200000,capacity:4,price:1200,wage:2600,unitCost:360},retail:{cost:390000,capital:220000,capacity:3,price:1600,wage:2600,unitCost:850},supply:{cost:480000,capital:280000,capacity:8,price:2200,wage:3000,unitCost:1100}}         ;
                          
                                 
                                                      
                                                    
                                                                                                            
                                                             
                                                       
                                           
export function landPrice(p     ,w       ){return Math.round([145000,195000,125000,155000][p.district] *(w?.advanced.landIndex[p.district]??100)/100)}
export function debt(b         ){return tradeDebt(b)+loanBalance(b)}
export function earnings(b         ){const f=b.finance;return b.revenue-f.baselineRevenue-f.costOfSales-f.wageExpense-f.feeExpense-f.advertisingExpense-f.interestExpense}
export function propertyQuote(w      ,p     )       {
 if(p.kind==='vacant')return landPrice(p,w);
 if(p.kind==='housing')return landPrice(p,w)+220000+housingImprovementValue(w,p);
 const b=w.businesses.find(b=>b.plot===p.id&&!b.retired);if(!b)return 0;
 const building=b.finance.assetCost||Math.floor(BUILD_RULES[b.sector].cost*.65);
 return Math.max(10000,landPrice(p,w)+building+w.ledger.balances[b.account] +b.finance.inventoryValue+pipelineValue(b)-debt(b));
}
export function loanLimit(b         ){return Math.min(1000000,Math.floor(b.finance.assetCost*.65))}
export function playerPortfolio(w      ){
 const plots=w.plots.filter(p=>p.owner==='player'),firms=w.businesses.filter(b=>!b.retired&&plots.some(p=>p.id===b.plot)),cash=w.ledger.balances.player ;
 const businessCash=firms.reduce((v,b)=>v+w.ledger.balances[b.account] ,0),land=plots.reduce((v,p)=>v+(w.landBasis[p.id]??0),0),assets=firms.reduce((v,b)=>v+b.finance.assetCost,0),stock=firms.reduce((v,b)=>v+b.finance.inventoryValue+pipelineValue(b),0),liabilities=firms.reduce((v,b)=>v+debt(b),0),profit=firms.reduce((v,b)=>v+earnings(b)-b.ownerEarningsBasis,0);
 const minorityBasis=Object.values(w.advanced.corporate.holdings).reduce((n,h)=>n+h.basis,0);
 const construction=projectValue(w),reservedConstruction=w.ledger.balances[CONSTRUCTION_ESCROW]??0;
 return {plots,firms,cash,construction,reservedConstruction,minorityBasis,rentIncome:w.rentIncome,propertyMaintenance:w.propertyMaintenance,businessCash,land,assets,stock,liabilities,profit,bookEquity:cash+businessCash+land+assets+stock+minorityBasis+construction+reservedConstruction-liabilities,employees:firms.reduce((v,b)=>v+b.staff.length,0)};
}
export function executePlayer(w      ,c              )       {
 const p=w.plots.find(p=>p.id===c.plot);if(!p)throw Error('Plot not found');
 const cash=(a       )=>w.ledger.balances[a] ;
 const spend=(from       ,to       ,amount       ,reason       )=>{if(!transfer(w.ledger,w.tick,from,to,amount,reason))throw Error('Insufficient cash')};
 const bounded=(n       ,min       ,max       )=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 let msg='';
 if((c.kind==='dispose'||c.kind==='liquidate')&&w.advanced.developments?.[p.id]?.project)throw Error('Wait for renovation completion before exit');
 if(c.kind==='acquire'){
  if(p.owner!=='independent'||p.kind==='vacant'||p.kind==='civic')throw Error('Only independent developed property is available');
  const b=w.businesses.find(b=>b.plot===p.id&&!b.retired);
  if(b&&w.advanced.corporate.holdings[b.id])throw Error('Sell your minority shares before acquiring the firm');
  if(b&&debt(b)>0)throw Error('Distressed businesses cannot be acquired before creditor settlement');
  const quote=propertyQuote(w,p);spend('player','external',quote,'developed property acquisition '+p.id);p.owner='player';
  w.landBasis[p.id]=p.kind==='housing'?quote:landPrice(p,w);
  if(b){if(!b.finance.assetCost)b.finance.assetCost=Math.floor(BUILD_RULES[b.sector].cost*.65);b.ownerEarningsBasis=earnings(b)}
  msg='Acquired developed property '+p.id;
 }else if(c.kind==='dispose'){
  if(p.owner!=='player'||p.kind==='vacant'||p.kind==='civic')throw Error('Developed player-owned property required');
  const b=w.businesses.find(b=>b.plot===p.id&&!b.retired);if(b&&debt(b)>0)throw Error('Clear all liabilities or liquidate the business before disposal');
  spend('external','player',Math.max(1,Math.floor(propertyQuote(w,p)*.8)),'developed property disposal '+p.id);p.owner='independent';delete w.landBasis[p.id];if(b&&w.advanced.market){delete w.advanced.market.orders[b.id];delete w.advanced.market.campaigns[b.id]};if(b)for(const [id,parent] of Object.entries(w.advanced.corporate.parents))if(id===b.id||parent===b.id)delete w.advanced.corporate.parents[id];msg='Sold developed property '+p.id;
 }else if(c.kind==='buy'){
  if(p.kind!=='vacant'||p.owner!=='available')throw Error('Only available vacant land can be bought');
  spend('player','city',landPrice(p,w),'plot acquisition '+p.id);p.owner='player';w.landBasis[p.id]=landPrice(p,w);msg='Acquired '+p.id;
 }else if(c.kind==='sell'){
  if(p.owner!=='player'||p.kind!=='vacant')throw Error('Only undeveloped player land can be sold');
  spend('city','player',Math.floor(landPrice(p,w)*.75),'plot disposal '+p.id);p.owner='available';delete w.landBasis[p.id];msg='Sold '+p.id;
 }else if(c.kind==='build'){
  if(p.owner!=='player'||p.kind!=='vacant')throw Error('Acquire vacant land before construction');if(w.businesses.length>=512)throw Error('Historical business record limit reached');
  if(!Object.hasOwn(BUILD_RULES,c.sector))throw Error('Unknown business type');
  const name=c.name.trim();if(!name||name.length>60)throw Error('Enter a name of 1–60 characters');const rule=BUILD_RULES[c.sector];
  if(cash('player')<rule.cost+rule.capital)throw Error('Insufficient construction and working capital budget');
  const id='B'+(w.businesses.length+1),a='cash:'+id;account(w.ledger,a);
  spend('player','external',rule.cost,'construction '+p.id);const g=w.advanced.governance;if(g.active&&g.permit){spend('player','city',g.permit,'business permit '+p.id);g.permitsCollected+=g.permit}spend('player',a,rule.capital,'owner capital '+p.id);
  p.kind=c.sector;w.businesses.push({id,plot:p.id,name,sector:c.sector,account:a,staff:[],capacity:rule.capacity,staffTarget:rule.capacity,stock:0,price:rule.price,cost:rule.unitCost,wage:rule.wage,revenue:0,expenses:0,sales:0,lost:0,quality:80,open:false,dailySales:0,enabled:true,readyTick:(Math.floor(w.tick/48)+1)*48,advertising:0,advertisingActive:false,finance:newFinance(0,rule.cost),inputs:0,inputValue:0,shipments:[],produced:0,loan:null,retired:false,ownerEarningsBasis:0});msg='Built '+name+'; opens no earlier than next day';
 }else{
  const b=w.businesses.find(b=>b.plot===p.id&&!b.retired);
  if(p.owner!=='player'||!b)throw Error('Player-owned business required');
  if(c.kind==='borrow'){
   if(b.loan)throw Error('Only one outstanding loan per business');
   if(!bounded(c.amount,10000,loanLimit(b))||![60,120,180].includes(c.days))throw Error('Loan exceeds secured limit or term is invalid');
   if(tradeDebt(b))throw Error('Settle trade arrears first');
   spend('external',b.account,c.amount,'loan draw '+b.id);b.loan={principal:c.amount,interestDue:0,principalDue:0,installment:Math.ceil(c.amount/c.days),missedDays:0,defaulted:false};msg='Working capital loan advanced';
  }else if(c.kind==='repay'){
   if(!b.loan||!bounded(c.amount,1,loanBalance(b)))throw Error('Enter valid loan repayment');
   if(cash(b.account)<c.amount)throw Error('Insufficient firm cash');
   serviceLoan(w,b,false,c.amount);msg='Loan repayment settled';
  }else if(c.kind==='liquidate'){
   if(w.tick%48!==0)throw Error('Liquidation must occur at midnight');
   // Close the estate, sell assets for a fixed distressed recovery, pay workers, fees, then lender.
   const salvage=Math.floor(b.finance.assetCost*.4+(b.finance.inventoryValue+pipelineValue(b))*.5);
   if(salvage)spend('external',b.account,salvage,'liquidation asset recovery '+b.id);
   for(const [id,due] of Object.entries(b.finance.wageDue)){
    const h=w.households.find(h=>h.id===id) ;const paid=Math.min(due,cash(b.account));if(paid)spend(b.account,h.account,paid,'liquidation wage settlement '+b.id);
    b.finance.writeoffs+=due-paid;
   }
   const fee=Math.min(cash(b.account),b.finance.feeDue);if(fee)spend(b.account,'city',fee,'liquidation fee settlement '+b.id);
   b.finance.writeoffs+=b.finance.feeDue-fee;b.finance.wageDue={};b.finance.feeDue=0;
   serviceLoan(w,b,false);b.finance.writeoffs+=loanBalance(b);b.loan=null;
   const residual=cash(b.account);if(residual)spend(b.account,'player',residual,'liquidation residual '+b.id);
   for(const c of w.citizens)if(c.employer===b.id)c.employer=null;
   Object.assign(b,{staff:[],stock:0,inputs:0,inputValue:0,shipments:[],enabled:false,open:false,retired:true});
   b.finance.inventoryValue=0;b.finance.assetCost=0;p.kind='vacant';if(w.advanced.market){delete w.advanced.market.orders[b.id];delete w.advanced.market.campaigns[b.id]};if(w.advanced.developments)delete w.advanced.developments[p.id];w.liquidations++;for(const [id,parent] of Object.entries(w.advanced.corporate.parents))if(id===b.id||parent===b.id)delete w.advanced.corporate.parents[id];
   msg='Liquidated '+b.name+'; creditor shortfall '+b.finance.writeoffs+' cents; land retained';
  }else if(c.kind==='fund'||c.kind==='withdraw'){
   if(!bounded(c.amount,100,100000000))throw Error('Invalid transfer amount');
   if(c.kind==='withdraw'&&cash(b.account)-c.amount<debt(b)+b.staff.length*b.wage*3)throw Error('Withdrawal would consume debt or three-day payroll reserve');
   spend(c.kind==='fund'?'player':b.account,c.kind==='fund'?b.account:'player',c.amount,c.kind==='fund'?'owner capital '+p.id:'owner distribution '+p.id);msg=c.kind==='fund'?'Capital injected':'Distribution settled';
  }else if(c.kind==='policy'){
   if(w.tick%48!==0)throw Error('Change operating policy at midnight before advancing time');if(c.enabled&&b.loan?.defaulted)throw Error('Cure loan arrears before reopening');
   if(!bounded(c.price,100,20000)||!bounded(c.wage,w.advanced.governance.active?w.advanced.governance.minimumWage:500,10000)||!bounded(c.staffTarget,0,b.capacity)||!bounded(c.advertising,0,5000)||typeof c.enabled!=='boolean')throw Error('Invalid price, wage, staffing or advertising budget');
   Object.assign(b,{price:c.price,wage:c.wage,staffTarget:c.staffTarget,advertising:c.advertising,enabled:c.enabled});msg='Operating policy updated for the next day';
  }else if(c.kind==='expand'){
   if(b.capacity>=12)throw Error('Maximum capacity is 12');spend('player','external',75000,'capacity expansion '+p.id);b.capacity++;b.finance.assetCost+=75000;msg='Added one workplace; update staffing target to use it';
  }else throw Error('Unknown command');
 }
 w.events.push({tick:w.tick,kind:'player',message:msg});if(w.events.length>300)w.events.shift();return msg;
}
