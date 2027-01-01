                                                                                  
import {housingCapacity,developmentLevel} from './development.js';
import {account,transfer} from './ledger.js';
export const PRODUCTS                                                                                                        ={
 standard:{sector:'any',commodity:'any',yield:0,cost:0,rate:0},
 grain:{sector:'supply',commodity:'grain',yield:1,cost:850,rate:8},
 fibre:{sector:'supply',commodity:'fibre',yield:1,cost:1000,rate:8},
 metal:{sector:'supply',commodity:'metal',yield:1,cost:1450,rate:6},
 bakery:{sector:'food',commodity:'grain',yield:5,cost:300,rate:4},
 cafe:{sector:'food',commodity:'grain',yield:3,cost:450,rate:5},
 textiles:{sector:'retail',commodity:'fibre',yield:3,cost:650,rate:4},
 electronics:{sector:'retail',commodity:'metal',yield:2,cost:1250,rate:4}
};
export function advancedState()         {return {plans:{},landIndex:[100,100,100,100],growth:false,migrants:0,relocations:0,municipal:{taxRate:0,budget:0,allocation:[25,25,25,25],services:[50,50,50,50],taxCollected:0,spending:0,uncollected:0},corporate:{holdings:{},parents:{},dividends:0,realised:0,competition:false,decisions:0},governance:{active:false,minimumWage:500,permit:0,welfareBudget:0,welfarePaid:0,permitsCollected:0,incidents:0,incidentCost:0,approval:60,elections:0,mandate:true,civicFunds:0,violations:0},regional:regionalInitial(),scenario:{mode:'sandbox',difficulty:'normal',status:'free',capital:2500000,deadline:0,completed:[],finishedDay:null}}}
export function firmPlan(w      ,b         )         {return w.advanced.plans[b.id]??{product:'standard',warehouse:200,fleet:0}}
export function productRule(w      ,b         ){const rule=PRODUCTS[firmPlan(w,b).product];return {commodity:rule.commodity,yield:rule.yield||({food:4,retail:2,supply:1}[b.sector]),rate:rule.rate||({food:4,retail:5,supply:8}[b.sector])}}
export function fitsProduct(w      ,b         ,supplier         ){const a=productRule(w,b).commodity,z=productRule(w,supplier).commodity;return a==='any'||z==='any'||a===z}
export function cityEvent(w      ,kind       ,message       ){w.events.push({tick:w.tick,kind,message});if(w.events.length>300)w.events.shift()}
export function ownedFirm(w      ,plot       ){const b=w.businesses.find(x=>x.plot===plot&&!x.retired);if(!b||w.plots.find(p=>p.id===plot)?.owner!=='player')throw Error('Player-owned operating business required');return b}
export function cityPay(w      ,from       ,to       ,amount       ,reason       ){if(!Number.isSafeInteger(amount)||amount<1||!transfer(w.ledger,w.tick,from,to,amount,reason))throw Error('Invalid amount or insufficient cash')}
export const civicInt=(n        ,min       ,max       )=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
                         
                                                 
                                                        
                                 
                                                                                           
export function executeCivic(w      ,c             )       {
 const a=w.advanced;if(c.kind==='growth'){if(typeof c.enabled!=='boolean')throw Error('Invalid migration policy');a.growth=c.enabled;return 'Migration '+(c.enabled?'enabled':'paused')}
 if(c.kind==='municipal'){
  if(!civicInt(c.taxRate,0,1000)||!civicInt(c.budget,0,100000)||!Array.isArray(c.allocation)||c.allocation.length!==4||!c.allocation.every(x=>civicInt(x,0,100))||c.allocation.reduce((n,x)=>n+x,0)!==100)throw Error('Tax 0–10%, budget 0–$1,000/day and allocations totalling 100% required');
  Object.assign(a.municipal,{taxRate:c.taxRate,budget:c.budget,allocation:c.allocation});return 'Municipal budget approved';
 }
 if(c.kind==='build-housing'){
  const p=w.plots.find(p=>p.id===c.plot);if(!p||p.owner!=='player'||p.kind!=='vacant')throw Error('Owned vacant plot required');
  cityPay(w,'player','external',220000,'housing construction '+p.id);const permit=a.governance.permit;if(a.governance.active&&permit){cityPay(w,'player','city',permit,'housing permit '+p.id);a.governance.permitsCollected+=permit}p.kind='housing';w.landBasis[p.id] +=220000;return 'Constructed housing for up to 3 households';
 }
 const b=ownedFirm(w,c.plot),plan=firmPlan(w,b);
 if(c.kind==='specialise'){
  const r=PRODUCTS[c.product];if(!Object.hasOwn(PRODUCTS,c.product)||!r||r.sector!=='any'&&r.sector!==b.sector)throw Error('Product incompatible with firm sector');
  if(b.stock||b.inputs||b.shipments.length||b.produced||b.sales)throw Error('Specialisation requires a new empty business');plan.product=c.product;
  if(r.cost)b.cost=r.cost;else b.cost=({food:360,retail:850,supply:1100})[b.sector];a.plans[b.id]=plan;return 'Production recipe configured';
 }
 if(c.kind==='warehouse'){if(plan.warehouse>=500)throw Error('Warehouse limit reached');cityPay(w,'player','external',60000,'warehouse upgrade '+b.id);plan.warehouse+=100;b.finance.assetCost+=60000}
 else if(c.kind==='fleet'){if(plan.fleet>=4)throw Error('Fleet limit reached');cityPay(w,'player','external',45000,'fleet upgrade '+b.id);plan.fleet++;b.finance.assetCost+=45000}
 else throw Error('Unknown civic command');
 a.plans[b.id]=plan;return c.kind==='warehouse'?'Warehouse capacity expanded':'Delivery fleet upgraded';
}
export function civicDaily(w      ){
 const a=w.advanced,m=a.municipal;
 // Apply actual paid municipal services, not unfunded promises.
 const spend=Math.min(m.budget,w.ledger.balances.city );
 if(spend>0&&transfer(w.ledger,w.tick,'city','external',spend,'municipal service purchases'))m.spending+=spend;
 if(m.budget>0){for(let i=0;i<4;i++){const paid=spend*m.allocation[i] /100;const target=Math.min(100,Math.round(paid/Math.max(1,w.citizens.length)*4));m.services[i]=Math.round(m.services[i] *.85+target*.15)}}
 if(m.taxRate){
  const first=Math.floor(w.tick/48)*48;const receipts=new Map               ();
  for(let i=w.ledger.entries.length-1;i>=0;i--){const j=w.ledger.entries[i] ;if(j.tick<first)break;if(/^(consumer |local wholesale|goods export|regional export)/.test(j.reason))receipts.set(j.to,(receipts.get(j.to)??0)+j.amount)}
  for(const b of w.businesses.filter(b=>!b.retired)){const tax=Math.floor((receipts.get(b.account)??0)*m.taxRate/10000),paid=Math.min(tax,w.ledger.balances[b.account] );if(paid&&transfer(w.ledger,w.tick,b.account,'city',paid,'municipal turnover tax')){b.finance.feeExpense+=paid;b.expenses+=paid;m.taxCollected+=paid}m.uncollected+=tax-paid}
 }
 const day=Math.floor(w.tick/48)+1;if(day%7!==0)return;
 if(a.growth){
  for(let d=0;d<4;d++){
   const homes=w.plots.filter(p=>p.kind==='housing'&&p.district===d),occupancy=homes.length?w.households.filter(h=>homes.some(p=>p.id===h.home)).length/homes.reduce((n,p)=>n+housingCapacity(w,p),0):0;
   a.landIndex[d]=Math.max(75,Math.min(180,Math.round(90+occupancy*35+(m.services[3] -50)*.2)));
  }
  // One voluntary move per review: cheaper lease or shorter commute to the primary employer.
  const externalHome=(id       )=>!a.district?.network||!a.district.active.includes(id);
  const candidates=w.plots.filter(p=>p.kind==='housing'&&externalHome(p.id)&&!a.district?.projects[p.id]&&w.households.filter(h=>h.home===p.id).length<housingCapacity(w,p));
  for(const h of w.households){if(!externalHome(h.home))continue;const old=w.plots.find(p=>p.id===h.home) ;const employee=w.citizens.find(c=>c.household===h.id&&c.employer);if(!employee)continue;const job=w.businesses.find(b=>b.id===employee.employer);const work=w.plots.find(p=>p.id===job?.plot);if(!work)continue;
   const distance=(p           )=>Math.abs(p.x-work.x)+Math.abs(p.y-work.y),next=candidates.filter(p=>p.id!==old.id&&distance(old)-distance(p)>=12).sort((p,q)=>distance(p)-distance(q)||p.id.localeCompare(q.id))[0];if(next){h.home=next.id;h.rent=800+Math.floor(a.landIndex[next.district] *2)+100*(developmentLevel(w,next)-1);a.relocations++;cityEvent(w,'housing',h.id+' moved nearer work');break}
  }
  const free=w.plots.filter(p=>p.kind==='housing'&&externalHome(p.id)&&!a.district?.projects[p.id]&&w.households.filter(h=>h.home===p.id).length<housingCapacity(w,p));
  if(free.length&&w.citizens.length<600&&w.citizens.reduce((n,c)=>n+c.satisfaction,0)/w.citizens.length>=45&&w.citizens.filter(c=>c.employer).length/w.citizens.length>=.25){
   const hId='H'+(w.households.length+1),home=free[(w.seed+day)%free.length] ,acct='wallet:'+hId;account(w.ledger,acct);cityPay(w,'external',acct,55000,'migrant opening savings');const members         =[];
   for(let n=0;n<2;n++){const id='C'+(w.citizens.length+1);members.push(id);w.citizens.push({id,name:'New resident '+id,household:hId,age:25+n*6,skill:45+n*15,priceSensitivity:1,employer:null,position:{...home.door},path:[],target:home.id,activity:'home',worked:0,satisfaction:70,meals:0,missed:0,ateToday:false,retailToday:false})}
   w.households.push({id:hId,home:home.id,members,account:acct,rent:800+Math.floor(a.landIndex[home.district] *2)+100*(developmentLevel(w,home)-1)});a.migrants+=2;cityEvent(w,'housing','New household moved to '+home.id);
  }
 }
}

export function regionalInitial()         {return {active:false,ready:false,tariff:0,capacity:60,used:0,imports:0,exports:0,tariffs:0,regionalTransfers:0,shockEvents:0,transit:[],cities:[
 {id:'region:harbour',name:'Harbour Exchange',distance:6,population:900,stock:{grain:80,fibre:140,metal:75,food:70,retail:110},production:{grain:5,fibre:24,metal:6,food:8,retail:25},demand:{grain:10,fibre:11,metal:13,food:18,retail:12},shock:0},
 {id:'region:greenfield',name:'Greenfield',distance:9,population:650,stock:{grain:180,fibre:90,metal:40,food:160,retail:60},production:{grain:36,fibre:9,metal:2,food:28,retail:5},demand:{grain:14,fibre:10,metal:8,food:12,retail:14},shock:0},
 {id:'region:ironvale',name:'Ironvale',distance:12,population:780,stock:{grain:50,fibre:80,metal:190,food:70,retail:120},production:{grain:4,fibre:7,metal:35,food:5,retail:19},demand:{grain:13,fibre:12,metal:12,food:18,retail:14},shock:0}
 ]}}
