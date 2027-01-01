import {regionalAccounts,AIRPORT_ACCOUNT} from './regional-operations.js';
import {advanceRegionalDestinations,isRegionalVisitor} from './regional-destinations.js';
import {communityDestination} from './community.js';
import {specialtyEligible,specialtyCapacity,specialtyOpen,specialtyService,scheduledVisit} from './business-specialty.js';
import {advanceRetreatEconomy} from './retreat-trade.js';
import {advanceResidential,residentialDaily} from './residential.js';
import {advanceNetwork} from './starter-network.js';
import {planWaterfront} from './waterfront.js';
import {streetClock,streetPark} from './living-neighbourhood.js';
import {advanceUnits,advanceDeliveries,advanceReturns,addReturn,attachDelivery,unitOrders,flowManufactures} from './flow.js';
import {advanceRoutines,pruneRoutines,pedestrianFine,routineWork,resetRoutineCredit,beginRoutineExit,stepRoutineExit} from './routines.js';
import {trafficPlan,trafficAdvance,advanceActivityCars} from './traffic.js';
import {residentErrand} from './district-life.js';
                                                                     
import {createWorld,CONFIG} from './world.js';
import {transfer,auditLedger} from './ledger.js';
import {nextRandom} from './random.js';
import {key,route,roadSet} from './navigation.js';
import {validateWorld} from './validation.js';
import {executePlayer,debt} from './player.js';
import {RECIPE_YIELD,pipelineUnits,finishedCost,receiveMaterials,manufacture,tradeDebt,loanDue,serviceLoan} from './industry.js';
import {executeCivic,firmPlan,productRule,fitsProduct,civicDaily,cityEvent} from './civic.js';
                                             
import {executeCorporate,corporateDaily,campaignBoost} from './corporate.js';
                                                     
import {executeGovernance,governanceDaily} from './governance.js';
                                                       
import {executeRegional,regionalTick,regionalDaily,runTradeOrders} from './regions.js';
                                                  
import {executeCampaign,updateCampaign} from './campaign.js';
                                                   
                                               
import {executeDevelopment,developmentTick} from './development.js';
                                                         
import {executeTransport,transportSpeed,freightLevel,freightVehicles} from './transport.js';
                                                     
import {foundingPermit,executeFounding} from './founding.js';
                                                   
import {productionSale,productionManufactured,productionRate,workBreak} from './production.js';
import {executeDistrict,districtTick,districtActivity,fineCrew,districtCrew,districtReady,districtService} from './district.js';
                                                   
import {districtTravelSpeed,transitBoard,transitArrive,weatherDelay,choosePark,leisurePark,parkScore} from './neighbourhood.js';
import {marketProfile,dailyPortfolioMetrics} from './balance.js';
export class Engine {
          world      ;
         roads            ;
         plots             ;
         citizens                ;
         businesses                 ;
         households                                    ;
         routes=new Map                ();
         previous           =null;
 constructor(seedOrWorld             =2027){
  this.world=typeof seedOrWorld==='number'?createWorld(seedOrWorld):seedOrWorld;
  const w=this.world;this.roads=roadSet(w.roads);this.plots=new Map(w.plots.map(p=>[p.id,p]));this.citizens=new Map(w.citizens.map(c=>[c.id,c]));this.businesses=new Map(w.businesses.map(b=>[b.id,b]));this.households=new Map(w.households.map(h=>[h.id,h]));
 }
         reindex(){const w=this.world;this.plots=new Map(w.plots.map(p=>[p.id,p]));this.businesses=new Map(w.businesses.map(b=>[b.id,b]));this.citizens=new Map(w.citizens.map(c=>[c.id,c]));this.households=new Map(w.households.map(h=>[h.id,h]));this.roads=roadSet(w.roads);this.routes.clear()}
 command(c                                                                                                                                                                  ){if(this.world.advanced.district&&['build','place-business','place-housing','build-housing','buy','sell','dispose','liquidate'].includes(c.kind))throw Error('Use district construction tools');if(!foundingPermit(this.world,c.kind,'sector' in c&&c.sector!=='housing'?c.sector:undefined))throw Error('Unlock the next stage first');const snapshot=JSON.parse(JSON.stringify(this.world))         ;const next=JSON.parse(JSON.stringify(this.world))         ;const message=c.kind.startsWith('district-')?executeDistrict(next,c                   ):['advance-stage','place-business','place-housing'].includes(c.kind)?executeFounding(next,c                   ):c.kind==='road-upgrade'?executeTransport(next,c):c.kind==='renovate'?executeDevelopment(next,c):c.kind==='scenario'?executeCampaign(next,c):['regional-policy','gateway','regional-trade','trade-order','cancel-order'].includes(c.kind)?executeRegional(next,c                   ):['regulation','civic-fund'].includes(c.kind)?executeGovernance(next,c                     ):['shares','group','treasury','competition','takeover','promotion'].includes(c.kind)?executeCorporate(next,c                    ):['specialise','warehouse','fleet','build-housing','growth','municipal'].includes(c.kind)?executeCivic(next,c                ):executePlayer(next,c                 );pruneRoutines(next);const sd=next.advanced.district;if(sd?.streetLife)for(const [id,v] of Object.entries(sd.streetLife.visits))if(!sd.parks?.[v.park]||sd.leisure?.[id]!==v.park)delete sd.streetLife.visits[id];updateCampaign(next);const errors=auditWorld(next);if(errors.length)throw Error(errors[0]);this.previous=snapshot;Object.assign(this.world,next);this.reindex();return message}
 get canUndo(){return this.previous!==null}
 undo(){if(!this.previous)throw Error('No command to undo; time advancement clears undo');Object.assign(this.world,this.previous);this.previous=null;this.reindex()}
         consume(b         ,quantity       ){finishedCost(b,quantity)}
         settleDebt(b         ){
  const f=b.finance;for(const [id,due] of Object.entries(f.wageDue)){const h=this.households.get(id) ;const amount=Math.min(due,this.cash(b.account));if(amount&&this.pay(b.account,h.account,amount,'wage arrears settlement')){b.expenses+=amount;f.wageDue[id]=due-amount;if(!f.wageDue[id])delete f.wageDue[id]}}
  const fee=Math.min(f.feeDue,this.cash(b.account));if(fee&&this.pay(b.account,'city',fee,'fee arrears settlement')){f.feeDue-=fee;b.expenses+=fee}
 }
         cash(id   ){return this.world.ledger.balances[id] }
         pay(from   ,to   ,amount       ,reason       ){return transfer(this.world.ledger,this.world.tick,from,to,amount,reason)}
         event(kind       ,message       ){this.world.events.push({tick:this.world.tick,kind,message});if(this.world.events.length>300)this.world.events.shift()}
         home(c        ){return this.plots.get(this.households.get(c.household) .home) }
         travel(c        ,p     ,activity                    ){
  if(c.path.length&&this.world.advanced.district?.traffic?.cars[c.id]?.state==='moving')return;
  const k=key(c.position)+':'+key(p.door);let path=this.routes.get(k);if(!path){path=route(this.roads,c.position,p.door);if(this.routes.size>10000)this.routes.clear();this.routes.set(k,path)}
  if(key(c.position)!==key(p.door)&&!path.length)return;const exiting=beginRoutineExit(this.world,c);c.path=path.slice();c.target=p.id;c.activity=activity;if(exiting)return;transitBoard(this.world,c,p);trafficPlan(this.world,c,p);
 }
         hire(){
  const w=this.world;const g=w.advanced.governance;if(g.active)for(const b of w.businesses.filter(b=>!b.retired)){if(b.wage<g.minimumWage){b.wage=g.minimumWage;g.violations++}}
  const crew=districtCrew(w);const active=w.businesses.filter(b=>!b.retired).sort((a,b)=>b.wage-a.wage||a.id.localeCompare(b.id)),limits=new Map               ();
  for(const b of active){
   this.settleDebt(b);
   const affordable=(b.enabled||w.advanced.district?.manual.includes(b.id))&&!b.loan?.defaulted&&b.readyTick<=w.tick?Math.min(b.staffTarget,Math.floor(Math.max(0,this.cash(b.account)-tradeDebt(b)-loanDue(b))/(b.wage*3))):0;
   limits.set(b.id,affordable);
   while(b.staff.length>affordable){const id=b.staff.pop() ;const c=this.citizens.get(id) ;c.employer=null;this.event('employment',c.name+' left '+b.name)}
  }
  const changed=new Set        (),mobility=w.tick>0&&w.tick%(48*7)===0;
  const commute=(c        ,b         )=>{const p=this.plots.get(b.plot) ;return Math.abs(this.home(c).x-p.x)+Math.abs(this.home(c).y-p.y)};
  for(const b of active){
   const affordable=limits.get(b.id) ;
   if(w.advanced.district?.manual.includes(b.id)){b.staffTarget=b.staff.length;continue}
   if(b.staff.length<affordable){
    const applicants=w.citizens.filter(c=>{
     if(c.age<18||crew.has(c.id)||unitOrders(w)[c.id]||changed.has(c.id)||c.employer===b.id)return false;if(!c.employer)return true;
     const old=this.businesses.get(c.employer) ;return mobility&&b.wage-old.wage-20*(commute(c,b)-commute(c,old))>=500;
    }).map(c=>({c,score:c.skill*.2-commute(c,b)+(c.employer?Math.min(25,(b.wage-this.businesses.get(c.employer) .wage)/200):2)})).sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));
    while(b.staff.length<affordable&&applicants.length){
     const c=applicants.shift() .c;if(c.employer){const old=this.businesses.get(c.employer) ;old.staff=old.staff.filter(id=>id!==c.id);w.jobSwitches++}
     changed.add(c.id);b.staff.push(c.id);c.employer=b.id;this.event('employment',c.name+' joined '+b.name)
    }
   }
  }
  for(const b of active)b.open=b.staff.length>0&&b.enabled&&!b.loan?.defaulted&&districtReady(w,b);
 }
         procure(only          ){
  const w=this.world;
  for(const b of only?[only]:w.businesses){
   if(!only)b.advertisingActive=false;if(b.retired||!b.open||!b.staff.length)continue;
   if(!only&&b.advertising&&this.cash(b.account)>=b.staff.length*b.wage*2+b.advertising&&this.pay(b.account,'external',b.advertising,'advertising')){b.advertisingActive=true;b.finance.advertisingExpense+=b.advertising;b.expenses+=b.advertising}
   const plan=firmPlan(w,b),yieldUnits=productRule(w,b).yield,target=Math.min(plan.warehouse,b.sector==='supply'?b.staff.length*8:b.sector==='food'?Math.max(40,b.staff.length*12):Math.max(24,b.staff.length*9));
   const available=()=>Math.max(0,this.cash(b.account)-b.staff.length*b.wage-tradeDebt(b)-loanDue(b));
   const need=()=>Math.max(0,Math.ceil((target-b.stock)/yieldUnits)-pipelineUnits(b));
   if(b.sector!=='supply'){
    const dest=this.plots.get(b.plot) ;
    const distance=(d         )=>{const p=this.plots.get(d.plot) ;return Math.abs(p.door.x-dest.door.x)+Math.abs(p.door.y-dest.door.y)};
    const level=freightLevel(w,b);
    const depots=w.businesses.filter(d=>d.sector==='supply'&&d.open&&!d.retired&&d.stock>0&&fitsProduct(w,b,d)).sort((a,z)=>Math.ceil(a.price*.75)+distance(a)*4-(Math.ceil(z.price*.75)+distance(z)*4)||a.id.localeCompare(z.id));
    for(const d of depots){const wholesale=Math.ceil(d.price*.75),freight=Math.ceil(distance(d)*4/(1+plan.fleet*.25+level*.15)),unit=wholesale+freight;
     const qty=Math.min(need(),Math.floor(available()/unit),Math.max(0,d.stock-d.staff.length));
     if(qty>0&&unit<=b.cost*yieldUnits*1.25&&this.pay(b.account,d.account,qty*wholesale,'local wholesale')){
      if(freight)this.pay(b.account,'external',qty*freight,'freight charge');
      this.consume(d,qty);d.sales+=qty;d.dailySales+=qty;d.revenue+=qty*wholesale;d.finance.localSales+=qty;
      b.shipments.push({from:d.id,quantity:qty,value:qty*unit,departTick:w.tick,arriveTick:w.tick+(w.advanced.district?.frontage?.[b.plot]==='loading'?1:2)+Math.ceil(distance(d)/(10+plan.fleet*3+level*3))+weatherDelay(w)});attachDelivery(w,b,b.shipments.at(-1) );b.finance.localPurchases+=qty;b.expenses+=qty*unit;
     }
    }
   }
   const unit=Math.ceil(b.cost*yieldUnits*marketProfile(w).input),qty=Math.min(need(),Math.floor(available()/unit));
   if(qty&&this.pay(b.account,'external',qty*unit,'inventory import')){b.shipments.push({from:'external',quantity:qty,value:qty*unit,departTick:w.tick,arriveTick:w.tick+Math.max(3,10-plan.fleet-freightLevel(w,b)-(w.advanced.district?.frontage?.[b.plot]==='loading'?1:0))+weatherDelay(w)});attachDelivery(w,b,b.shipments.at(-1) );b.expenses+=qty*unit}
  }
 }
         shop(c        ,sector                )        {
  const h=this.households.get(c.household) ,district=this.world.advanced.district;const options=this.world.businesses.filter(b=>(!district?.routines||!district.manual.includes(b.id)||b.id!==c.employer&&this.world.citizens.filter(q=>q.id!==c.id&&q.activity==='shop'&&q.target===b.plot).length<Math.min(12,b.specialty?Math.max(2,b.staff.length):b.staff.length*5+2))&&b.sector===sector&&!scheduledVisit(b)&&b.open&&b.staff.length>0&&b.stock>0&&b.dailySales<b.staff.length*(sector==='food'?12:9)&&this.cash(h.account)>=b.price&&(sector==='food'||this.cash(h.account)-b.price>=h.rent*2));
  let best                   ;let score=-Infinity;const priceSensitivity=marketProfile(this.world).priceSensitivity;
  for(const b of options){const p=this.plots.get(b.plot) ;const d=Math.abs(c.position.x-p.door.x)+Math.abs(c.position.y-p.door.y);const s=b.quality*0.4+(this.world.advanced.district?.frontage?.[b.plot]==='parking'?2:0)+campaignBoost(this.world,b)+(b.advertisingActive?Math.min(8,b.advertising/625):0)-b.price/100*c.priceSensitivity*priceSensitivity-d*(0.55+weatherDelay(this.world)*.12)+nextRandom(this.world)*12;if(s>score){best=b;score=s}}
  if(!best)return false;this.travel(c,this.plots.get(best.plot) ,'shop');return true;
 }
         arrive(c        ){
  transitArrive(this.world,c);
  if(c.activity==='commute'){c.activity='work';return}
  if(c.activity==='return'){c.activity='home';return}
  if(c.activity!=='shop')return;
  const w=this.world;const b=w.businesses.find(b=>b.plot===c.target&&!b.retired);const h=this.households.get(c.household) ;
  if(b&&b.open&&b.stock>0&&!districtService(w,b,c.id))return;
  if(b&&!b.retired&&b.open&&b.stock>0&&b.staff.length>0&&b.dailySales<specialtyCapacity(b)&&this.pay(h.account,b.account,b.price,'consumer '+b.sector)){
   this.consume(b,1);b.sales++;b.dailySales++;b.revenue+=b.price;specialtyService(w,b,c);productionSale(w,b,c);c.satisfaction=Math.min(100,c.satisfaction+1);
   if(b.sector==='food'){c.meals++;c.ateToday=true;w.daily.foodSales++}else{c.retailToday=true;w.daily.retailSales++;if(scheduledVisit(b)){this.travel(c,this.home(c),'return');return}}
  }else if(b){b.lost++}
  const hour=w.tick%48;
  if(!c.ateToday&&hour<43&&this.shop(c,'food'))return;
  if(c.ateToday&&!c.retailToday&&(Number(c.id.slice(1))+Math.floor(w.tick/48))%3===0&&hour<43&&this.shop(c,'retail'))return;
  this.travel(c,this.home(c),'return');
 }
         closeDay(){
  const w=this.world;
  const profile=marketProfile(w);let exportDemand=Math.floor(160*profile.externalDemand);
  for(const b of [...w.businesses].filter(b=>!b.retired).sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id))){
   // Export demand is explicitly outside the city. Goods must be held in inventory and staff must have attended.
   if(b.sector==='supply'&&b.open){const attended=b.staff.filter(id=>this.citizens.get(id) .worked>=8).length;const qty=Math.min(exportDemand,b.stock,Math.floor(attended*4*Math.min(1,2200/b.price)));if(qty&&this.pay('external',b.account,qty*b.price,'goods export')){exportDemand-=qty;this.consume(b,qty);b.sales+=qty;b.dailySales+=qty;b.revenue+=qty*b.price}}
   for(const id of b.staff){const c=this.citizens.get(id) ;const h=this.households.get(c.household) ;const wage=Math.round(b.wage*Math.min(1,c.worked/12));if(wage>0){b.finance.wageExpense+=wage;if(this.pay(b.account,h.account,wage,'wage'))b.expenses+=wage;else{b.finance.wageDue[h.id]=(b.finance.wageDue[h.id]??0)+wage;this.event('finance',b.name+' accrued unpaid wages')}}}
   // Fixed operating charges, paid only if affordable; arrears surfaced rather than overdrafts.
   if(b.open){const fee=Math.round(150*profile.fee);b.finance.feeExpense+=fee;if(this.pay(b.account,'city',fee,'business service charge'))b.expenses+=fee;else{b.finance.feeDue+=fee;this.event('finance',b.name+' accrued service charge')}}
   if(b.loan){this.settleDebt(b);serviceLoan(w,b,true);if(b.loan?.defaulted){b.open=false;this.event('finance',b.name+' in loan default')}}
  }
  for(const c of w.citizens){const h=this.households.get(c.household) ;if(!c.employer)this.pay('external',h.account,Math.round(1600*profile.support),'external household support');if(!c.ateToday){c.missed++;w.daily.unmet++;c.satisfaction=Math.max(0,c.satisfaction-3)}c.worked=0;c.ateToday=false;c.retailToday=false}
  for(const h of w.households){
   const owned=this.plots.get(h.home) .owner==='player';
   if(!this.pay(h.account,owned?'player':'landlord',h.rent,'household rent'))this.event('housing',h.id+' missed rent');
   else if(owned){w.rentIncome+=h.rent;const fee=Math.floor(h.rent*.15);if(fee&&this.pay('player','external',fee,'property maintenance'))w.propertyMaintenance+=fee}
  }
  residentialDaily(w);
  // Public and landlord spending leave the city as explicit service/import payments.
  for(const id of ['city','landlord']){const amt=Math.floor(this.cash(id)*0.1);if(amt>0)this.pay(id,'external',amt,'external services')}
  const report={day:Math.floor(w.tick/48)+1,employed:w.citizens.filter(c=>c.employer).length,foodSales:w.daily.foodSales,retailSales:w.daily.retailSales,unmet:w.daily.unmet,householdCash:w.households.reduce((a,h)=>a+this.cash(h.account),0),businessCash:w.businesses.reduce((a,b)=>a+this.cash(b.account),0),externalNet:w.openingExternal-this.cash('external'),transactions:w.ledger.entries.length,population:w.citizens.length};
  w.reports.push(report);w.daily={foodSales:0,retailSales:0,unmet:0};this.event('daily','Day '+report.day+': '+report.foodSales+' meals, '+report.unmet+' unmet, '+report.employed+' employed');
 }
         streetActivity(c        ){const w=this.world,d=w.advanced.district ,s=d.streetLife;if(!s)return;const now=streetClock(w),hour=w.tick%48,n=Number(c.id.slice(1)),v=s.visits[c.id];if(v){if(c.activity!=='idle'||c.target!==v.park||!d.leisure?.[c.id]){delete s.visits[c.id];return}if(!c.path.length){if(v.until===null){const park=this.plots.get(v.park);const walk=park&&n%3===0?planWaterfront(w,park,now):undefined;if(walk){v.waterfront=walk;v.until=now+walk.travel*2+walk.rest}else v.until=now+45+n%30;}if(now>=v.until){c.satisfaction=Math.min(100,c.satisfaction+1);delete s.visits[c.id];delete d.leisure [c.id];s.next[c.id]=now+120+n%90;this.travel(c,this.home(c),'return')}}return}if(c.activity!=='home'||c.path.length||hour<14||hour>=41)return;if(c.employer){const b=this.businesses.get(c.employer);if(b?.open&&d.manual.includes(b.id))this.travel(c,this.plots.get(b.plot) ,'commute');return}const local=d.active.includes(this.home(c).id);const nearby=w.businesses.some(b=>b.open&&d.manual.includes(b.id)&&d.active.includes(b.plot)&&Math.abs(this.home(c).x-this.plots.get(b.plot) .x)+Math.abs(this.home(c).y-this.plots.get(b.plot) .y)<=25);if(!local&&!nearby)return;const due=s.next[c.id]??(n*7%65+5);if(now<due)return;s.next[c.id]=now+100+n%80;if(!c.ateToday&&hour>=20&&hour<34&&(nearby||n%3===0)&&this.shop(c,'food'))return;if(!local)return;const park=streetPark(w,c);if(!park)return;d.leisure??={};d.leisure[c.id]=park.id;s.visits[c.id]={park:park.id,until:null};this.travel(c,park,'idle')}
  activity(seconds       ){if(!Number.isSafeInteger(seconds)||seconds<0||seconds>3600)throw Error("Invalid activity step");if(seconds){this.previous=null;const w=this.world;if(!w.advanced.district?.routines){if(districtActivity(w,seconds))this.reindex();return}
 for(let second=0;second<seconds;second++){const before=Object.keys(w.advanced.district?.projects??{}).length?freightVehicles(w).filter(v=>v.id.startsWith('build:')&&v.phase!=='returning'):[];if(districtActivity(w,1))this.reindex();if(before.length){const current=new Set(freightVehicles(w).filter(v=>v.phase!=='returning').map(v=>v.id));for(const v of before)if(!current.has(v.id))addReturn(w,{id:v.id,kind:v.kind==='local'?'local':'import',from:v.to,to:v.from,path:[...v.path].reverse(),index:0})}const crew=districtCrew(w);if(w.advanced.district?.streetLife&&streetClock(w)%30===0)for(const b of w.businesses)if(w.advanced.district.manual.includes(b.id)&&b.open&&!b.retired&&b.stock<Math.max(1,b.staff.length*2)&&!b.shipments.length&&b.inputs<1)this.procure(b);advanceUnits(w);for(const id of advanceActivityCars(w)){const c=this.citizens.get(id);if(c&&['commute','shop','return'].includes(c.activity))this.arrive(c)}advanceReturns(w);advanceDeliveries(w);
 const walkingSlots=new Set        (),walkers=new Map               ();const walkKey=(p      ,q      )=>p.x+','+p.y+':'+Math.sign(q.x-p.x)+','+Math.sign(q.y-p.y);
 const network=w.advanced.district?.network;const localWalk=(p      )=>!!network&&p.x>=network.bounds.left-1&&p.x<=network.bounds.right+1&&p.y>=network.bounds.top-1&&p.y<=network.bounds.bottom+1;
 for(const c of w.citizens)if(c.path.length&&localWalk(c.position)&&pedestrianFine(w,c)&&!crew.has(c.id)&&!unitOrders(w)[c.id]){const slot=walkKey(c.position,c.path[0] );walkers.set(slot,(walkers.get(slot)??0)+1)}
 for(const c of w.citizens){if(c.age<18||crew.has(c.id)||unitOrders(w)[c.id]||isRegionalVisitor(w,c.id))continue;if(stepRoutineExit(w,c)){if(!w.advanced.district?.routines?.people[c.id]&&c.path.length){const p=this.plots.get(c.target??'');if(p){transitBoard(w,c,p);trafficPlan(w,c,p)}}continue}if(!pedestrianFine(w,c))continue;this.streetActivity(c);if(!pedestrianFine(w,c))continue;if(c.path.length&&(!w.advanced.district?.streetLife||(streetClock(w)+Number(c.id.slice(1)))%3===0)){const next=c.path[0] ,local=localWalk(next),slot=next.x+','+next.y+':'+(next.x-c.position.x)+','+(next.y-c.position.y),old=walkKey(c.position,next),target=c.path[1]?walkKey(next,c.path[1] ):slot;if(!local||!walkingSlots.has(slot)&&(!c.path[1]||!(walkers.get(target)??0))){if(localWalk(c.position))walkers.set(old,Math.max(0,(walkers.get(old)??0)-1));c.position=c.path.shift() ;if(local){walkingSlots.add(slot);if(c.path.length)walkers.set(target,(walkers.get(target)??0)+1)}}}if(!c.path.length&&['commute','shop','return'].includes(c.activity))this.arrive(c);if(!c.path.length&&c.activity==='idle')transitArrive(w,c)}
 advanceRegionalDestinations(w);advanceRoutines(w);developmentTick(w);advanceNetwork(w);advanceRetreatEconomy(w);if(advanceResidential(w))this.reindex();
 }}}
 step(count=1,activitySeconds=60){
  if(!Number.isSafeInteger(count)||count<0||count>48000)throw Error('Invalid step count');
  if(!Number.isSafeInteger(activitySeconds)||activitySeconds<0||activitySeconds>3600)throw Error("Invalid activity interval");if(count>0)this.previous=null;
  for(let i=0;i<count;i++){
   if(activitySeconds)this.activity(activitySeconds);const w=this.world,t=w.tick%48;const oldFreight=w.advanced.district?.streetLife&&w.advanced.district.flow?freightVehicles(w).filter(v=>!v.id.startsWith('freight:')&&v.kind!=='shuttle'&&v.kind!=='visitor'&&v.phase!=='returning'&&v.phase!=='parked'&&!v.id.startsWith('build:')):[];
   developmentTick(w);regionalTick(w);if(t===0){this.hire();for(const b of w.businesses)b.dailySales=0;runTradeOrders(w,'import');this.procure()}
   for(const b of w.businesses)receiveMaterials(b,w.tick)
   const constructionCrew=districtCrew(w),fastCrew=fineCrew(w);for(const c of w.citizens){
    if(unitOrders(w)[c.id]||isRegionalVisitor(w,c.id))continue;if(constructionCrew.has(c.id)){if(fastCrew.has(c.id))continue;for(let j=0,limit=districtTravelSpeed(w,c,transportSpeed(w,c.position));j<limit&&c.path.length;j++)c.position=c.path.shift() ;continue}
    if(t===14||t===46){if(w.advanced.district?.leisure)delete w.advanced.district.leisure[c.id]}
    if(t===14&&c.employer){const b=this.businesses.get(c.employer) ;this.travel(c,this.plots.get(b.plot) ,'commute')}
    if(c.activity==='work'&&t>=16&&(t<34||!!w.advanced.district?.routines&&t<46)&&(routineWork(w,c)??!workBreak(w,c)))c.worked++;
    const specialTrip=c.activity==='shop'&&w.businesses.some(b=>b.plot===c.target&&scheduledVisit(b));if(!specialTrip&&residentErrand(w,c)&&!w.advanced.district?.streetLife?.visits[c.id])this.shop(c,'food');
    const eveningStaff=!!(w.advanced.district?.routines&&c.employer&&w.advanced.district.manual.includes(c.employer)&&this.businesses.get(c.employer)?.open&&c.activity==='work');
    if(t===34&&!specialTrip&&!eveningStaff&&!(w.advanced.district&&(w.advanced.founding?.stage??0)>=1&&c.ateToday)){if(!this.shop(c,'food'))this.travel(c,this.home(c),'return')}
    if(t===40&&!eveningStaff&&!c.ateToday&&c.activity!=='shop'&&!leisurePark(w,c))this.shop(c,'food');
    if((t===14||t===16||t===18||t===22||t===25||t===28||t===34||t===36||t===40)&&(!c.employer||c.activity==='home')&&(c.activity==='home'||c.activity==='idle')&&!c.path.length){const h=this.households.get(c.household) ;const offers=w.businesses.filter(b=>(c.age>=18||b.specialty==='school')&&specialtyEligible(w,b,c)&&this.cash(h.account)>=b.price&&w.citizens.filter(q=>q.target===b.plot&&q.activity==='shop').length<Math.max(1,b.staff.length));const b=offers.sort((a,b)=>Number(b.specialty==='school'&&t<30)-Number(a.specialty==='school'&&t<30)||a.price-b.price)[0];if(b)this.travel(c,this.plots.get(b.plot) ,'shop')}
    if(t===38&&!specialTrip){const park=communityDestination(w,c)??choosePark(w,c);if(park){w.advanced.district .leisure??={};w.advanced.district .leisure[c.id]=park.id;this.travel(c,park,'idle')}}
    if(t===34&&!eveningStaff&&w.advanced.district&&(w.advanced.founding?.stage??0)>=1&&c.ateToday&&c.activity==='work')this.travel(c,this.home(c),'return');
    if(t===42&&leisurePark(w,c)){if(!c.path.length){const park=leisurePark(w,c) ;c.satisfaction=Math.min(100,c.satisfaction+Math.min(2,parkScore(w,park)));const d=w.advanced.district ;const needs=d.needs?.[c.id];if(needs)needs.lastPark={plot:park,tick:w.tick};d.parkWear??={};d.parkWear[park]=Math.min(12,(d.parkWear[park]??0)+1)}delete w.advanced.district .leisure [c.id];this.travel(c,this.home(c),'return')}
    if(eveningStaff&&t===42+(Number(c.id.slice(1))%4)){if(c.ateToday||!this.shop(c,'food'))this.travel(c,this.home(c),'return')}
    if(t===46&&c.activity!=='home')this.travel(c,this.home(c),'return');
    if(!pedestrianFine(w,c)&&trafficAdvance(w,c)===undefined)for(let j=0,limit=districtTravelSpeed(w,c,transportSpeed(w,c.position));j<limit&&c.path.length;j++)c.position=c.path.shift() ;
    if(!c.path.length&&c.activity==='idle')transitArrive(w,c);if(!c.path.length&&['commute','shop','return'].includes(c.activity)&&!pedestrianFine(w,c)&&!w.advanced.district?.traffic?.cars[c.id]?.alighting)this.arrive(c);
   }
   resetRoutineCredit(w);
   if(t===28)for(const b of w.businesses){if(flowManufactures(w,b))continue;const before=b.produced;manufacture(b,b.staff.filter(id=>this.citizens.get(id) .worked>=6).length,productRule(w,b).yield,Math.max(1,Math.floor(productRule(w,b).rate*productionRate(w,b))),firmPlan(w,b).warehouse);productionManufactured(w,b,b.produced-before)}
   if(t===29)runTradeOrders(w,'export');
   if(t===47){this.closeDay();civicDaily(w);governanceDaily(w);corporateDaily(w);regionalDaily(w);const report=w.reports.at(-1) ;report.householdCash=w.households.reduce((n,h)=>n+w.ledger.balances[h.account] ,0);report.businessCash=w.businesses.reduce((n,b)=>n+w.ledger.balances[b.account] ,0);report.externalNet=w.openingExternal-w.ledger.balances.external ;report.transactions=w.ledger.entries.length;report.metrics=dailyPortfolioMetrics(w);updateCampaign(w);this.reindex()}w.tick++;developmentTick(w);if(districtTick(w))this.reindex();pruneRoutines(w);if(oldFreight.length){const current=new Set(freightVehicles(w).map(v=>v.id));for(const v of oldFreight)if(!current.has(v.id)&&v.kind!=='shuttle'&&v.kind!=='visitor')addReturn(w,{id:v.id,kind:v.kind,from:v.to,to:v.from,path:[...v.path].reverse(),index:0})}
  }
 }
 audit(){return auditWorld(this.world)}
}
export function auditWorld(w      )         {
 const errors=auditLedger(w.ledger);try{validateWorld(w)}catch(e){errors.push((e         ).message);return errors}const ids=(xs              )=>new Set(xs.map(x=>x.id));const p=ids(w.plots),h=ids(w.households),c=ids(w.citizens),b=ids(w.businesses),roads=roadSet(w.roads);
 if(p.size!==w.plots.length||h.size!==w.households.length||c.size!==w.citizens.length||b.size!==w.businesses.length)errors.push('Duplicate entity ID');
 const assigned=new Set        (),members=new Set        ();
 for(const x of w.households){if(!p.has(x.home)||w.plots.find(p=>p.id===x.home)?.kind!=='housing'||!Object.hasOwn(w.ledger.balances,x.account))errors.push('Invalid household '+x.id);for(const id of x.members){if(members.has(id)||!c.has(id)||w.citizens.find(c=>c.id===id)?.household!==x.id)errors.push('Invalid household member '+id);members.add(id)}}
 for(const x of w.businesses){if(!p.has(x.plot)||(!x.retired&&w.plots.find(p=>p.id===x.plot)?.kind!==x.sector)||!Object.hasOwn(w.ledger.balances,x.account)||!Number.isSafeInteger(x.stock)||x.stock<0||x.staff.length>x.capacity)errors.push('Invalid business '+x.id);for(const id of x.staff){if(assigned.has(id)||!c.has(id)||w.citizens.find(c=>c.id===id)?.employer!==x.id)errors.push('Invalid employment '+id);assigned.add(id)}}
 for(const x of w.citizens){if(!h.has(x.household)||!members.has(x.id)||(x.employer!==null&&(!b.has(x.employer)||!assigned.has(x.id)))||!roads.has(key(x.position))||x.path.some(v=>!roads.has(key(v)))||x.satisfaction<0||x.satisfaction>100)errors.push('Invalid citizen '+x.id)}
 for(const x of w.plots){if(!roads.has(key(x.door))&&!(w.advanced.district?.network&&x.kind==='vacant'&&w.advanced.district.active.includes(x.id)))errors.push('Unreachable plot '+x.id);if((x.owner==='player')!==Object.hasOwn(w.landBasis,x.id))errors.push('Ownership basis mismatch '+x.id);if(x.owner==='player'&&x.kind!=='vacant'&&x.kind!=='housing'&&!w.businesses.some(b=>b.plot===x.id&&!b.retired))errors.push('Owned business missing '+x.id)}
 for(const b of w.businesses){const f=b.finance;if(!f||!Number.isSafeInteger(f.inventoryValue)||f.inventoryValue<0||(b.stock===0&&f.inventoryValue!==0)||b.staffTarget>b.capacity||Object.keys(f.wageDue).some(id=>!h.has(id)))errors.push('Firm finance mismatch '+b.id)}
 // Loan balances reconcile against cash draws and principal repayments, not just schema.
 const loanFlows=new Map                                           ();
 for(const entry of w.ledger.entries){
  if(!entry.reason.startsWith('loan '))continue;
  const draw=entry.reason.startsWith('loan draw '),principal=entry.reason.startsWith('loan principal payment '),interest=entry.reason.startsWith('loan interest payment ');
  if(!draw&&!principal&&!interest)continue;
  const account=draw?entry.to:entry.from,flow=loanFlows.get(account)??{principal:0,interest:0};
  if(draw)flow.principal+=entry.amount;if(principal)flow.principal-=entry.amount;if(interest)flow.interest+=entry.amount;loanFlows.set(account,flow)
 }
 for(const b of w.businesses){
  const flow=loanFlows.get(b.account)??{principal:0,interest:0};const accrued=b.finance.interestExpense-flow.interest;
  if(flow.principal<0||accrued<0||(b.retired?flow.principal+accrued>b.finance.writeoffs:flow.principal!==(b.loan?.principal??0)||accrued!==(b.loan?.interestDue??0)))errors.push('Loan subledger mismatch '+b.id)
 }
 const accounts=['external','player','city','landlord',...(w.advanced.district?.retreatTrade?['samasihat:operating']:[]),...(w.advanced.district?.buildOrders!==undefined&&Object.hasOwn(w.ledger.balances,'construction:escrow')?['construction:escrow']:[]),...(w.advanced.district?.regional?.operations?[...regionalAccounts,...(Object.hasOwn(w.ledger.balances,AIRPORT_ACCOUNT)?[AIRPORT_ACCOUNT]:[])]:[]),...w.households.map(h=>h.account),...w.businesses.map(b=>b.account),...w.advanced.regional.ready?w.advanced.regional.cities.map(c=>c.id):[]];if(new Set(accounts).size!==accounts.length||accounts.length!==Object.keys(w.ledger.balances).length||accounts.some(a=>!Object.hasOwn(w.ledger.balances,a)))errors.push('Account ownership mismatch');
 return errors;
}
