                                                                      
import {account,transfer} from './ledger.js';
import {cityPay,cityEvent,civicInt,ownedFirm,firmPlan,productRule} from './civic.js';
import {freightLevel} from './transport.js';
import {marketState} from './corporate.js';
import {finishedCost,pipelineUnits,tradeDebt,loanDue} from './industry.js';
export const COMMODITIES            =['grain','fibre','metal','food','retail'];
const basePrice                         ={grain:1100,fibre:1500,metal:2100,food:1050,retail:1600};
export function regionPrice(city             ,commodity          ){return Math.max(100,Math.round(basePrice[commodity]*Math.max(.65,Math.min(1.8,1+(city.demand[commodity]*8-city.stock[commodity])/200))*(city.shock?1.15:1)))}
export function regionInput(w      ,b         )          {const x=productRule(w,b).commodity;return x==='any'?(b.sector==='retail'?'fibre':'grain'):x             }
export function regionOutput(w      ,b         )          {return b.sector==='supply'?regionInput(w,b):b.sector}
                            
                                                        
                  
                                                                                               
                                                                                            
                                    
export function activateRegions(w      ){const r=w.advanced.regional;if(r.ready)return;for(const c of r.cities){account(w.ledger,c.id);cityPay(w,'external',c.id,3000000,'regional opening treasury '+c.id)}r.ready=true}
export function executeRegional(w      ,c                )       {
 const r=w.advanced.regional;
 if(c.kind==='regional-policy'){if(typeof c.enabled!=='boolean'||!civicInt(c.tariff,0,2000))throw Error('Tariff must be 0–20%');if(c.enabled)activateRegions(w);r.active=c.enabled;r.tariff=c.tariff;return 'Regional trade policy updated'}
 if(c.kind==='gateway'){if(!r.active||r.capacity>=180)throw Error('Regional network must be active and gateway below maximum');cityPay(w,'player','external',120000,'regional gateway expansion');r.capacity+=30;return 'Regional gateway capacity expanded'}
 if(c.kind==='cancel-order'){const b=ownedFirm(w,c.plot);if(w.advanced.market)delete w.advanced.market.orders[b.id];return 'Standing order cancelled'}
 if(c.kind==='trade-order'){const b=ownedFirm(w,c.plot);if(!r.active||!r.ready||!r.cities.some(x=>x.id===c.region)||!civicInt(c.quantity,1,60)||!['import','export'].includes(c.direction))throw Error('Invalid standing order or inactive regional network');marketState(w).orders[b.id]={region:c.region,direction:c.direction,quantity:c.quantity,successes:0,skips:0,last:'Scheduled'};return 'Standing daily trade order configured'}
 if(!r.active||!r.ready)throw Error('Activate regional trade first');
 const b=ownedFirm(w,c.plot),city=r.cities.find(x=>x.id===c.region),q=c.quantity;
 if(!city||!civicInt(q,1,60)||r.used+q>r.capacity||!['import','export'].includes(c.direction))throw Error('Invalid regional route, quantity or daily capacity');
 const plan=firmPlan(w,b),freight=q*Math.ceil(city.distance*15/(1+plan.fleet*.25+freightLevel(w,b)*.15)),delay=12+city.distance-freightLevel(w,b);
 if(c.direction==='import'){
  const commodity=regionInput(w,b),unitYield=productRule(w,b).yield;
  if(q>city.stock[commodity]||b.stock+(pipelineUnits(b)+q)*unitYield>plan.warehouse)throw Error('Region stock or warehouse capacity insufficient');
  const price=regionPrice(city,commodity)*q,tariff=Math.floor(price*r.tariff/10000),total=price+tariff+freight;
  if(w.ledger.balances[b.account] -total<tradeDebt(b)+loanDue(b)+b.staff.length*b.wage)throw Error('Import would consume operating reserve');
  cityPay(w,b.account,city.id,price,'regional import '+commodity);if(tariff)cityPay(w,b.account,'city',tariff,'regional import tariff');if(freight)cityPay(w,b.account,'external',freight,'regional freight');
  city.stock[commodity]-=q;b.shipments.push({from:city.id,quantity:q,value:total,departTick:w.tick,arriveTick:w.tick+delay});b.expenses+=total;r.imports+=q;r.tariffs+=tariff;
 }else{
  const commodity=regionOutput(w,b);if(b.stock<q)throw Error('Insufficient finished inventory');
  const price=regionPrice(city,commodity)*q;if(w.ledger.balances[city.id] <price||w.ledger.balances[b.account] +price<freight)throw Error('Insufficient settlement liquidity');cityPay(w,city.id,b.account,price,'regional export '+commodity);if(freight)cityPay(w,b.account,'external',freight,'regional freight');
  finishedCost(b,q);b.revenue+=price;b.finance.feeExpense+=freight;b.expenses+=freight;b.sales+=q;b.dailySales+=q;
  r.transit.push({from:b.id,to:city.id,commodity,quantity:q,departTick:w.tick,arriveTick:w.tick+delay,value:price});r.exports+=q;
 }
 r.used+=q;return 'Regional '+c.direction+' dispatched; transit '+delay*30+' minutes';
}
export function regionalTick(w      ){
 const r=w.advanced.regional;if(!r.ready)return;
 for(const cargo of r.transit.filter(c=>c.arriveTick<=w.tick)){const city=r.cities.find(c=>c.id===cargo.to) ;city.stock[cargo.commodity]+=cargo.quantity}
 r.transit=r.transit.filter(c=>c.arriveTick>w.tick);

}
export function regionalDaily(w      ){
 const r=w.advanced.regional;r.used=0;if(!r.active)return;const day=Math.floor(w.tick/48)+1;
 for(const city of r.cities){
  if(city.shock)city.shock--;
  if(day%35===0&&(day/35+w.seed)%r.cities.length===r.cities.indexOf(city)){city.shock=5;r.shockEvents++;cityEvent(w,'regional',city.name+' supply disruption')}
  for(const commodity of COMMODITIES){
   const make=Math.max(0,Math.min(240-city.stock[commodity],Math.floor(city.production[commodity]*(city.shock?.5:1))));
   const expense=Math.round(make*basePrice[commodity]*.45);
   if(expense&&transfer(w.ledger,w.tick,city.id,'external',expense,'regional production cost'))city.stock[commodity]+=make;
   const use=Math.min(city.stock[commodity],city.demand[commodity]);const receipt=Math.floor(use*regionPrice(city,commodity)*.85);
   if(receipt&&transfer(w.ledger,w.tick,'external',city.id,receipt,'regional household consumption'))city.stock[commodity]-=use;
  }
 }
 // Interregional arbitrage with an independent 20-unit daily freight lane.
 for(const commodity of COMMODITIES){
  const ordered=[...r.cities].sort((a,b)=>regionPrice(a,commodity)-regionPrice(b,commodity)),seller=ordered[0] ,buyer=ordered.at(-1) ;
  const price=regionPrice(seller,commodity),q=Math.min(20,Math.max(0,seller.stock[commodity]-seller.demand[commodity]*4),Math.max(0,buyer.demand[commodity]*4-buyer.stock[commodity]),Math.floor(w.ledger.balances[buyer.id] /price));
  if(q>0&&regionPrice(buyer,commodity)>price*1.15&&transfer(w.ledger,w.tick,buyer.id,seller.id,q*price,'interregional wholesale '+commodity)){seller.stock[commodity]-=q;r.transit.push({from:seller.id,to:buyer.id,commodity,quantity:q,value:q*price,departTick:w.tick,arriveTick:w.tick+24+seller.distance+buyer.distance});r.regionalTransfers+=q}
 }
}

export function runTradeOrders(w      ,direction                  ){
 if(!w.advanced.market||!w.advanced.regional.active)return;
 for(const [id,o] of Object.entries(w.advanced.market.orders)){
  if(o.direction!==direction)continue;const b=w.businesses.find(x=>x.id===id&&!x.retired);if(!b||w.plots.find(p=>p.id===b.plot)?.owner!=='player'){delete w.advanced.market.orders[id];continue}
  try{executeRegional(w,{kind:'regional-trade',plot:b.plot,region:o.region,direction:o.direction,quantity:o.quantity});o.successes++;o.last='Dispatched'}
  catch(e){o.skips++;o.last=(e         ).message}
 }
}
