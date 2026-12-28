                                               
import {propertyQuote,debt,landPrice,earnings,BUILD_RULES} from './player.js';
import {ownedFirm,cityPay,civicInt,cityEvent} from './civic.js';
import {transfer} from './ledger.js';
                             
                                                         
                                          
                                                           
                                      
                                               
                                                  
export function marketState(w      ){return w.advanced.market??(w.advanced.market={campaigns:{},takeovers:0,campaignSpend:0,orders:{}})}
export function takeoverQuote(w      ,b         ){const h=w.advanced.corporate.holdings[b.id];return Math.ceil(propertyQuote(w,w.plots.find(p=>p.id===b.plot) )*(100-(h?.shares??0))/100*1.1)}
export function campaignBoost(w      ,b         ){const x=w.advanced.market?.campaigns[b.id];return x&&x.until>w.tick?x.strength*3:0}
export function sectorSalesShare(w      ,b         ){const total=w.businesses.filter(x=>!x.retired&&x.sector===b.sector).reduce((n,x)=>n+x.sales,0);return total?Math.round(b.sales/total*1000)/10:0}
export function shareQuote(w      ,b         ){const p=w.plots.find(p=>p.id===b.plot) ;return Math.max(100,Math.floor(propertyQuote(w,p)/100))}
export function shareValue(w      ){return Object.entries(w.advanced.corporate.holdings).reduce((n,[id,h])=>n+h.shares*shareQuote(w,w.businesses.find(b=>b.id===id) ),0)}
export function executeCorporate(w      ,c                 )       {
 const corp=w.advanced.corporate;
 if(c.kind==='competition'){if(typeof c.enabled!=='boolean')throw Error('Invalid competition policy');corp.competition=c.enabled;return 'Competitor AI '+(c.enabled?'enabled':'paused')}
 if(c.kind==='takeover'){
  const p=w.plots.find(p=>p.id===c.plot),b=w.businesses.find(b=>b.plot===c.plot&&!b.retired),h=b?corp.holdings[b.id]:undefined;
  if(!b||p?.owner!=='independent'||!h||h.shares<25||debt(b))throw Error('Takeover requires 25–49% minority stake and a debt-free independent firm');
  const quote=takeoverQuote(w,b);if(!civicInt(c.maxPrice,1,1000000000)||quote>c.maxPrice)throw Error('Offer exceeds authorised maximum');
  cityPay(w,'player','external',quote,'takeover settlement '+b.id);p.owner='player';w.landBasis[p.id]=landPrice(p,w);
  if(!b.finance.assetCost)b.finance.assetCost=Math.floor(BUILD_RULES[b.sector].cost*.65);b.ownerEarningsBasis=earnings(b);
  delete corp.holdings[b.id];marketState(w).takeovers++;return 'Takeover completed: '+b.name;
 }
 if(c.kind==='promotion'){
  const b=ownedFirm(w,c.plot),m=marketState(w);if(!civicInt(c.intensity,1,3))throw Error('Choose campaign intensity 1–3');
  if(m.campaigns[b.id]&&m.campaigns[b.id] .until>w.tick)throw Error('Promotion already active');
  const cost=c.intensity*18000;if(w.ledger.balances[b.account] -cost<debt(b)+b.staff.length*b.wage*3)throw Error('Promotion violates firm reserve');
  cityPay(w,b.account,'external',cost,'market promotion '+b.id);b.finance.advertisingExpense+=cost;b.expenses+=cost;m.campaignSpend+=cost;m.campaigns[b.id]={until:w.tick+336,strength:c.intensity};
  return 'Seven-day promotion launched';
 }
 if(c.kind==='shares'){
  const b=w.businesses.find(b=>b.plot===c.plot&&!b.retired);const p=w.plots.find(p=>p.id===c.plot);
  if(!b||p?.owner!=='independent'||!civicInt(c.quantity,1,49)||typeof c.buy!=='boolean')throw Error('Independent quoted firm and valid share quantity required');
  const h=corp.holdings[b.id]??{shares:0,basis:0};
  if(c.buy){if(h.shares+c.quantity>49)throw Error('Minority stake limited to 49%; acquire the firm for full control');const cost=shareQuote(w,b)*c.quantity;cityPay(w,'player','external',cost,'share purchase '+b.id);h.shares+=c.quantity;h.basis+=cost;corp.holdings[b.id]=h;return 'Purchased '+c.quantity+' shares'}
  if(c.quantity>h.shares)throw Error('Insufficient shares');
  const cost=c.quantity===h.shares?h.basis:Math.floor(h.basis*c.quantity/h.shares),sale=Math.floor(shareQuote(w,b)*c.quantity*.95);cityPay(w,'external','player',sale,'share sale '+b.id);h.shares-=c.quantity;h.basis-=cost;corp.realised+=sale-cost;if(!h.shares)delete corp.holdings[b.id];return 'Sold '+c.quantity+' shares';
 }
 const b=ownedFirm(w,c.plot);
 if(c.kind==='group'){
  if(!c.parent){delete corp.parents[b.id];return 'Removed subsidiary link'}
  const parent=ownedFirm(w,c.parent);if(parent.id===b.id)throw Error('Cannot parent a firm to itself');
  for(let k                 =parent.id;k;k=corp.parents[k])if(k===b.id)throw Error('Corporate group cycle');
  corp.parents[b.id]=parent.id;return 'Subsidiary assigned to '+parent.name;
 }
 if(c.kind==='treasury'){
  const target=ownedFirm(w,c.target);if(b.id===target.id||!civicInt(c.amount,1,10000000))throw Error('Invalid intercompany transfer');
  if(corp.parents[b.id]!==target.id&&corp.parents[target.id]!==b.id)throw Error('Direct parent/subsidiary link required');
  if(w.ledger.balances[b.account] -c.amount<debt(b)+b.staff.length*b.wage*3)throw Error('Transfer violates creditor/payroll reserve');
  cityPay(w,b.account,target.account,c.amount,'intercompany treasury '+b.id+' '+target.id);return 'Treasury transfer settled';
 }
 throw Error('Unknown corporate command');
}
export function corporateDaily(w      ){
 if(w.advanced.market)for(const [id,p] of Object.entries(w.advanced.market.campaigns))if(p.until<=w.tick+1||!w.businesses.some(b=>b.id===id&&!b.retired))delete w.advanced.market.campaigns[id];
 const c=w.advanced.corporate,day=Math.floor(w.tick/48)+1;
 // Clear links when a company exits ownership; never remove historical ledger accounts.
 for(const [child,parent] of Object.entries(c.parents)){const valid=(id       )=>w.businesses.some(b=>b.id===id&&!b.retired&&w.plots.find(p=>p.id===b.plot)?.owner==='player');if(!valid(child)||!valid(parent))delete c.parents[child]}
 if(day%7!==0)return;
 for(const [id,h] of Object.entries(c.holdings)){
  const b=w.businesses.find(b=>b.id===id) ;
  if(b.retired||w.plots.find(p=>p.id===b.plot)?.owner!=='independent'){delete c.holdings[id];continue}
  if(!b.open||debt(b)>0)continue;
  const surplus=Math.max(0,w.ledger.balances[b.account] -b.staff.length*b.wage*7-150000),pool=Math.min(50000,Math.floor(surplus*.1));
  const investor=Math.floor(pool*h.shares/100),others=pool-investor;
  if(investor&&transfer(w.ledger,w.tick,b.account,'player',investor,'share dividend '+b.id)){c.dividends+=investor;if(others)transfer(w.ledger,w.tick,b.account,'external',others,'other shareholder dividends '+b.id)}
 }
 if(!c.competition)return;
 for(const b of w.businesses.filter(b=>!b.retired&&w.plots.find(p=>p.id===b.plot)?.owner==='independent')){
  const capacity=Math.max(1,b.staff.length*(b.sector==='food'?12:b.sector==='retail'?9:8));
  const old=b.price;
  if(b.open&&b.dailySales>capacity*.85&&b.stock<capacity*.25)b.price=Math.min(5000,Math.round(b.price*1.02));
  else if(b.stock>capacity*.8&&b.dailySales<capacity*.65)b.price=Math.max(Math.ceil(b.cost*1.25),Math.round(b.price*.97));
  if(b.price!==old)c.decisions++;
  if(day%28===0&&b.open&&b.staff.length===b.capacity&&b.capacity<12&&w.ledger.balances[b.account] >600000&&b.dailySales>capacity*.9&&transfer(w.ledger,w.tick,b.account,'external',75000,'competitor capacity investment')){b.capacity++;b.staffTarget=b.capacity;b.finance.assetCost+=75000;c.decisions++}
 }
}
