import {regionalAccounts,AIRPORT_ACCOUNT} from './regional-operations.js';
import {roadOverlapAllowed} from './settlement-design.js';
                                      
import {PRODUCTS} from './civic.js';
import {COMMODITIES} from './regions.js';
import {districtValidate} from './district.js';
import {SIZE,key} from './navigation.js';
// Validate all dynamic values before constructing engine indexes or rendering imported text.
const isObj=(v        )                            =>v!==null&&typeof v==='object'&&!Array.isArray(v);
const int=(v        ,min=0,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const num=(v        ,min=0,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const str=(v        ,max=200)=>typeof v==='string'&&v.length>0&&v.length<=max;
const id=(v        )=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9:_-]{0,47}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const bool=(v        )=>typeof v==='boolean';
const one=(v        ,options         )=>typeof v==='string'&&options.includes(v);
const arr=(v        ,p                     ,max=1000000)=>Array.isArray(v)&&v.length<=max&&v.every(p);
const pos=(v        )=>isObj(v)&&int(v.x,0,SIZE-1)&&int(v.y,0,SIZE-1);
const fields=(v        ,p                                    )=>isObj(v)&&p(v);
const money=(v        )=>int(v);
const sectors=['food','retail','supply'];
const report=(v        )=>fields(v,x=>int(x.day,1)&&int(x.employed,0,600)&&int(x.foodSales,0,600)&&int(x.retailSales,0,600)&&int(x.unmet,0,600)&&money(x.householdCash)&&money(x.businessCash)&&num(x.externalNet,-1e12,1e12)&&int(x.transactions)&&(x.population===undefined||int(x.population,75,600))&&(x.metrics===undefined||fields(x.metrics,m=>money(m.playerCash)&&int(m.playerEquity,-1e12,1e12)&&int(m.playerProfit,-1e12,1e12)&&money(m.playerDebt)&&int(m.playerJobs,0,600)&&money(m.cityCash)&&int(m.satisfaction,0,100)&&int(m.openFirms,0,512))));
export function validateWorld(v        )                   {
 if(!isObj(v))throw Error('Malformed world');
 const required=(valid        ,name       )=>{if(!valid)throw Error('Malformed '+name)};
 required(v.version===4&&int(v.seed,1,4294967295)&&int(v.rng,1,4294967295)&&int(v.tick)&&money(v.openingExternal)&&money(v.rentIncome)&&money(v.propertyMaintenance)&&int(v.liquidations)&&int(v.jobSwitches),'header');
 required(arr(v.districts,x=>str(x),4)&&(v.districts             ).length===4,'districts');
 required(arr(v.roads,x=>int(x,0,SIZE*SIZE-1),SIZE*SIZE),'roads');
 required(arr(v.plots,x=>fields(x,p=>id(p.id)&&int(p.x,0,SIZE-1)&&int(p.y,0,SIZE-1)&&int(p.w,1,SIZE)&&int(p.h,1,SIZE)&&Number(p.x)+Number(p.w)<=SIZE&&Number(p.y)+Number(p.h)<=SIZE&&int(p.district,0,3)&&one(p.kind,['housing',...sectors,'civic','vacant'])&&id(p.owner)&&pos(p.door)),144)&&(v.plots             ).length===144,'plots');
 const founding=isObj(v.advanced)&&isObj(v.advanced.founding);
 required((!isObj(v.advanced)||v.advanced.founding===undefined||founding)&&(!founding||(fields((v.advanced                          ).founding,f=>int(f.stage,0,4)&&id(f.starter)))),'founding stage');
 required(arr(v.households,x=>fields(x,h=>id(h.id)&&id(h.home)&&arr(h.members,id,250)&&id(h.account)&&int(h.rent,1)),300)&&(v.households             ).length>=(founding?30:100),'households');
 required(arr(v.citizens,x=>fields(x,c=>id(c.id)&&str(c.name)&&int(c.age,6,100)&&num(c.skill,0,100)&&num(c.priceSensitivity,0,10)&&id(c.household)&&(c.employer===null||(c.age          )>=18&&id(c.employer))&&pos(c.position)&&arr(c.path,pos,SIZE*SIZE)&&(c.target===null||id(c.target))&&one(c.activity,['home','commute','work','shop','return','idle'])&&int(c.worked,0,48)&&num(c.satisfaction,0,100)&&int(c.meals)&&int(c.missed)&&bool(c.ateToday)&&bool(c.retailToday)),600)&&(v.citizens             ).length>=(founding?75:250),'citizens');
 required(arr(v.businesses,x=>fields(x,b=>id(b.id)&&id(b.plot)&&id(b.account)&&str(b.name)&&one(b.sector,sectors)&&arr(b.staff,id,250)&&int(b.capacity,1,250)&&int(b.stock)&&int(b.price,1)&&int(b.cost,1)&&int(b.wage,1)&&money(b.revenue)&&money(b.expenses)&&int(b.sales)&&int(b.lost)&&num(b.quality,0,100)&&bool(b.open)&&int(b.dailySales)&&int(b.staffTarget,0,Number(b.capacity))&&bool(b.enabled)&&int(b.readyTick)&&int(b.advertising,0,5000)&&bool(b.advertisingActive)&&int(b.inputs)&&money(b.inputValue)&&int(b.produced)&&bool(b.retired)&&int(b.ownerEarningsBasis,-1e12,1e12)&&arr(b.shipments,x=>fields(x,s=>id(s.from)&&int(s.quantity,1)&&money(s.value)&&int(s.arriveTick,s.trip===undefined?Number(v.tick):0,Number(v.tick)+96)&&(s.departTick===undefined||int(s.departTick,0,Math.min(Number(v.tick),Number(s.arriveTick)-1)))),250)&&(b.loan===null||fields(b.loan,l=>money(l.principal)&&money(l.interestDue)&&int(l.principalDue,0,Number(l.principal))&&int(l.installment,1)&&int(l.missedDays)&&bool(l.defaulted)&&Number(l.principal)+Number(l.interestDue)>0))&&fields(b.finance,f=>[f.inventoryValue,f.costOfSales,f.wageExpense,f.feeExpense,f.advertisingExpense,f.feeDue,f.assetCost,f.baselineRevenue,f.localPurchases,f.localSales,f.interestExpense,f.writeoffs].every(money)&&isObj(f.wageDue)&&Object.entries(f.wageDue).every(([k,n])=>id(k)&&int(n,1)))),512)&&(v.businesses             ).length>=(founding?3:28),'businesses');
 required(isObj(v.landBasis)&&Object.entries(v.landBasis).every(([k,n])=>id(k)&&int(n,1)),'land basis');
 required(arr(v.events,x=>fields(x,e=>int(e.tick,0,Number(v.tick))&&str(e.kind)&&str(e.message,500)),300),'events');
 required(arr(v.reports,report)&&fields(v.daily,d=>int(d.foodSales,0,600)&&int(d.retailSales,0,600)&&int(d.unmet,0,600)),'daily reports');
 required(fields(v.ledger,l=>int(l.next,1)&&l.total===1000000000000&&isObj(l.balances)&&Object.entries(l.balances).every(([k,val])=>id(k)&&money(val))&&['external','player','city','landlord'].every(k=>Object.hasOwn(l.balances          ,k))&&arr(l.entries,x=>fields(x,e=>int(e.id,1)&&int(e.tick,0,Number(v.tick))&&id(e.from)&&id(e.to)&&int(e.amount,1)&&str(e.reason,500)))),'ledger');
 required(fields(v.advanced,a=>isObj(a.plans)&&Object.entries(a.plans).every(([k,p])=>id(k)&&fields(p,z=>one(z.product,Object.keys(PRODUCTS))&&int(z.warehouse,200,500)&&int(z.fleet,0,4)))&&arr(a.landIndex,x=>int(x,75,180),4)&&(a.landIndex             ).length===4&&bool(a.growth)&&int(a.migrants)&&int(a.relocations)&&fields(a.municipal,m=>int(m.taxRate,0,1000)&&int(m.budget,0,100000)&&arr(m.allocation,x=>int(x,0,100),4)&&(m.allocation            ).length===4&&(m.allocation            ).reduce((n,x)=>n+x,0)===100&&arr(m.services,x=>int(x,0,100),4)&&(m.services            ).length===4&&money(m.taxCollected)&&money(m.spending)&&money(m.uncollected))), 'advanced municipal state');
 required(fields((v.advanced                          ).corporate,c=>isObj(c.holdings)&&Object.entries(c.holdings).every(([k,h])=>id(k)&&fields(h,z=>int(z.shares,1,49)&&money(z.basis)))&&isObj(c.parents)&&Object.entries(c.parents).every(([k,n])=>id(k)&&id(n))&&money(c.dividends)&&int(c.realised,-1e12,1e12)&&bool(c.competition)&&int(c.decisions)),'corporate state');
 required(fields((v.advanced                          ).governance,g=>bool(g.active)&&int(g.minimumWage,500,5000)&&int(g.permit,0,100000)&&int(g.welfareBudget,0,100000)&&money(g.welfarePaid)&&money(g.permitsCollected)&&int(g.incidents)&&money(g.incidentCost)&&int(g.approval,0,100)&&int(g.elections)&&bool(g.mandate)&&money(g.civicFunds)&&int(g.violations)),'governance state');
 const commodityMap=(x        )=>isObj(x)&&COMMODITIES.every(k=>int(x[k]));
 const transport=(v.advanced                          ).transport;required(transport===undefined||fields(transport,t=>arr(t.levels,x=>int(x,0,2),4)&&(t.levels             ).length===4&&money(t.spending)&&t.spending===(t.levels            ).reduce((n,l)=>n+(l===1?90000:l===2?230000:0),0)),'transport network');
 required(fields((v.advanced                          ).regional,r=>bool(r.active)&&bool(r.ready)&&(!r.active||r.ready)&&int(r.tariff,0,2000)&&int(r.capacity,60,180)&&int(r.used,0,Number(r.capacity))&&int(r.imports)&&int(r.exports)&&money(r.tariffs)&&int(r.regionalTransfers)&&int(r.shockEvents)&&arr(r.cities,x=>fields(x,c=>id(c.id)&&str(c.name)&&int(c.distance,1,20)&&int(c.population,1)&&commodityMap(c.stock)&&commodityMap(c.production)&&commodityMap(c.demand)&&int(c.shock,0,5)),3)&&(r.cities             ).length===3&&arr(r.transit,x=>fields(x,c=>id(c.from)&&id(c.to)&&one(c.commodity,COMMODITIES)&&int(c.quantity,1)&&money(c.value)&&int(c.arriveTick,Number(v.tick),Number(v.tick)+96)&&(c.departTick===undefined||int(c.departTick,0,Math.min(Number(v.tick),Number(c.arriveTick)-1)))),500)),'regional state');
 required(fields((v.advanced                          ).scenario,s=>one(s.mode,['sandbox','founder','industrial','renewal','resilience'])&&one(s.difficulty,['easy','normal','hard'])&&one(s.status,['free','active','won','lost'])&&int(s.capital,1800000,3500000)&&int(s.deadline,0,200)&&arr(s.completed,id,10)&&(s.finishedDay===null||int(s.finishedDay,0))),'scenario state');
 const w=v                    ;required(districtValidate(w),'district state');
 required(w.advanced.developments===undefined||isObj(w.advanced.developments)&&Object.entries(w.advanced.developments).every(([k,d])=>{const p=w.plots.find(p=>p.id===k);return !!p&&p.kind!=='vacant'&&p.kind!=='civic'&&fields(d,x=>int(x.level,1,3)&&(x.project===undefined||p.owner==='player'&&Number(x.level)<3&&fields(x.project,j=>int(j.cost,90000,185000)&&int(j.completeTick,w.tick+1,w.tick+192)&&(j.activityEnd===undefined||int(j.activityEnd,(w.advanced.district?.routines?.seconds??0)+1,(w.advanced.district?.routines?.seconds??0)+300)))))}),'developments');
 const regionIds=w.advanced.regional.cities.map(c=>c.id);
 const ownedLive=(id       )=>w.businesses.some(b=>b.id===id&&!b.retired&&w.plots.find(p=>p.id===b.plot)?.owner==='player');
 required(w.advanced.market===undefined||fields(w.advanced.market,m=>int(m.takeovers)&&money(m.campaignSpend)&&isObj(m.campaigns)&&Object.entries(m.campaigns).every(([k,c])=>ownedLive(k)&&fields(c,x=>int(x.until,0,w.tick+336)&&int(x.strength,1,3)))&&isObj(m.orders)&&Object.entries(m.orders).every(([k,o])=>ownedLive(k)&&fields(o,x=>typeof x.region==='string'&&regionIds.includes(x.region)&&one(x.direction,['import','export'])&&int(x.quantity,1,60)&&int(x.successes)&&int(x.skips)&&str(x.last,500)))),'market expansion');

 required(new Set(regionIds).size===3&&regionIds.every(id=>id.startsWith('region:'))&&w.advanced.regional.transit.every(s=>regionIds.includes(s.to)&&(regionIds.includes(s.from)||w.businesses.some(b=>b.id===s.from))),'regional references');
 const isOwned=(id       )=>w.businesses.some(b=>b.id===id&&!b.retired&&w.plots.find(p=>p.id===b.plot)?.owner==='player');
 required(Object.keys(w.advanced.corporate.holdings).every(id=>w.businesses.some(b=>b.id===id&&!b.retired&&w.plots.find(p=>p.id===b.plot)?.owner==='independent')),'minority stakes');
 for(const [id,parent] of Object.entries(w.advanced.corporate.parents)){required(isOwned(id)&&isOwned(parent),'group ownership');const seen=new Set        ([id]);for(let k                 =parent;k;k=w.advanced.corporate.parents[k]){required(!seen.has(k),'group cycle');seen.add(k)}}
 required((!w.advanced.founding||w.plots.some(p=>p.id===w.advanced.founding .starter))&&w.citizens.length===(w.advanced.founding?75:250)+w.advanced.migrants&&Object.keys(w.advanced.plans).every(id=>w.businesses.some(b=>b.id===id)),'advanced references');
 required(w.plots.filter(p=>p.owner==='player').every(p=>Object.hasOwn(w.landBasis,p.id))&&Object.keys(w.landBasis).every(id=>w.plots.some(p=>p.id===id&&p.owner==='player')),'player land ownership');
 required(w.businesses.every(b=>b.finance.baselineRevenue<=b.revenue&&(b.stock>0||b.finance.inventoryValue===0)),'business finance values');
 const accounts=['external','player','city','landlord',...(w.advanced.district?.retreatTrade?['samasihat:operating']:[]),...(w.advanced.district?.buildOrders!==undefined&&Object.hasOwn(w.ledger.balances,'construction:escrow')?['construction:escrow']:[]),...(w.advanced.district?.regional?.operations?[...regionalAccounts,...(Object.hasOwn(w.ledger.balances,AIRPORT_ACCOUNT)?[AIRPORT_ACCOUNT]:[])]:[]),...w.households.map(h=>h.account),...w.businesses.map(b=>b.account),...w.advanced.regional.ready?w.advanced.regional.cities.map(c=>c.id):[]];
 required(new Set(accounts).size===accounts.length&&Object.keys(w.ledger.balances).length===accounts.length&&accounts.every(a=>Object.hasOwn(w.ledger.balances,a)),'account ownership');
 required(w.reports.length===Math.floor(w.tick/48)&&w.reports.every((r,i)=>r.day===i+1&&r.foodSales+r.unmet===(r.population??250)),'report chronology');
 const roads=new Set(w.roads),plots=new Set(w.plots.map(p=>p.id));
 required(roads.size===w.roads.length,'duplicate roads');
 const occupied=new Set        ();
 for(const p of w.plots){for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++){const k=key({x,y});required(!occupied.has(k)&&(!roads.has(k)||roadOverlapAllowed(w,p,k)),'plot overlap');occupied.add(k)}}
 for(const c of w.citizens){let last=c.position;for(const n of c.path){required(Math.abs(last.x-n.x)+Math.abs(last.y-n.y)===1,'noncontiguous route');last=n}required(c.target===null||plots.has(c.target),'citizen target')}
 const live=w.businesses.filter(b=>!b.retired);
 required(w.liquidations===w.businesses.filter(b=>b.retired).length,'liquidation count');
 required(live.length<=92&&new Set(live.map(b=>b.plot)).size===live.length,'business plot ownership');
 required(w.businesses.every(b=>(b.inputs>0||b.inputValue===0)&&b.shipments.every(s=>s.from==='external'||regionIds.includes(s.from)||w.businesses.some(x=>x.id===s.from))&&(!b.retired||(!b.open&&!b.enabled&&!b.staff.length&&!b.stock&&!b.inputs&&!b.shipments.length&&!b.loan&&w.ledger.balances[b.account]===0))),'production and estate integrity');
}
