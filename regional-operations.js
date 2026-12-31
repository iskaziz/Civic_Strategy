import {CAMP_PITCH_LOCATIONS,CAMP_PARK,CAMP_RECEPTION,CAMP_HUB,CAMP_WALK,CAMP_JUNCTION,CAMP_PICNIC,pitchWalk} from './camp-layout.js';
import {roadSet,route} from './navigation.js';
import {climateAt} from './environment.js';
import {airportGate,airIdentity,ticketManifest,homeLayout,CAMP_ACTIVITIES,activitySpec,lakeActivityPoint,newActivityTotals,                                                                      } from './regional-detail.js';
                                      
import {account,transfer} from './ledger.js';
import {HALLOWEEN_HOMES,roadPaths,                                              } from './regional-destinations.js';
import {advanceMobility,createMobility,mobilityValid,             } from './regional-mobility.js';
export const AIRPORT_ACCOUNT='northbank:airport';
export const CAMP_ACCOUNT='pinewater:operating',MARKET_ACCOUNT='hollowwood:market';
export const HOLLOW_ACCOUNTS=Array.from({length:4},(_,i)=>'hollowwood:household:'+i);
export const regionalAccounts=[CAMP_ACCOUNT,MARKET_ACCOUNT,...HOLLOW_ACCOUNTS];
export const CAMP_PITCHES=CAMP_PITCH_LOCATIONS.map((p,i)=>({...p,kind:i<4?'tent'         :'cabin'         ,price:i<4?1800:3200}));
                                                                                                         
                                                                                                                                                                                                
                                                                                                         
                                                                                                                                                        
                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                           
                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                                                      
                                                                                                                                                                                                                      
                                                                            
                                                                                                                                                                                                                                                                                                                                                                     
                                                                                                                                                                                                           
                                                                                                                        
const actor=(x       ,z       )      =>({x,z,px:x,pz:z,heading:0,moving:false,path:[],action:'idle'});
const point=(x       ,z       )=>({x,z});
const walkTo=(a      ,path     ,action='idle')=>{a.path=path.map(p=>({...p}));a.action=action};
function walk(a      ,speed=.28){a.px=a.x;a.pz=a.z;a.moving=false;let left=speed;while(a.path.length&&left>0){const q=a.path[0] ,dx=q.x-a.x,dz=q.z-a.z,d=Math.hypot(dx,dz);if(d<.000001){a.path.shift();continue}a.heading=Math.atan2(dx,dz);a.moving=true;const step=Math.min(left,d);a.x+=dx/d*step;a.z+=dz/d*step;left-=step;if(step>=d-.000001)a.path.shift()}return a.path.length===0}
const stage=(p          ,s               ,t       ,path     =[],action='idle')=>{p.stage=s;p.since=t;delete p.serviceStarted;walkTo(p,path,action)};
const bag=(p          ,s         ,t       )=>{p.bag=s;p.bagSince=t};
const gateDoorAt=(gate       )=>point(-12,airportGate(gate).z),planeDoorAt=(gate       )=>point(-14.15,airportGate(gate).z);
const curb=point(-9.0,-3.85),reclaim=point(-10.65,-12.4),gate=point(-11.1,-10.55),security=point(-9.6,-8.4);
function manifest(seq       ,gate=0)            {const planeDoor=planeDoorAt(gate);return [...Array.from({length:4},(_,i)=>({...actor(-8.1-i*.30,-4.1),id:'out-'+seq+'-'+i,direction:'out'         ,stage:'to-ticket'         ,since:0,slot:i,bag:'unissued'         ,bagSince:0,path:[point(-8.0,-5.8),point(-7.9-i*.22,-6.05)]})),...Array.from({length:2},(_,i)=>({...actor(planeDoor.x,planeDoor.z),id:'in-'+seq+'-'+i,direction:'in'         ,stage:'onboard'         ,since:0,slot:i,bag:'aircraft'         ,bagSince:0}))]}
function createAirport(seq       )        {return {sequence:seq,time:0,workTime:0,groundTripsStart:-1,previous:0,flightDepartures:0,flightArrivals:0,checkedIn:0,screened:0,boarded:0,bagsLoaded:0,bagsClaimed:0,delaySeconds:0,deliveredFlight:-1,shuttleAssigned:-1,shuttleTrips:0,passengers:manifest(seq),history:[]}}
const names=['Mabel','Owen','Ada','Felix','Tess','Nico','Clara','Robin'],roles=['Market keeper','Gardener','Caregiver','Student','Maintenance','Cook','Trail guide','Student'];
function createHollow()       {return {households:Array.from({length:4},(_,i)=>({id:i,food:5,income:0,spend:0})),residents:Array.from({length:8},(_,i)=>{const h=HALLOWEEN_HOMES[Math.floor(i/2)] ;return {...actor(h.x+(i%2? .48:-.48),h.z+2.2),id:'hollow-'+i,name:names[i] ,household:Math.floor(i/2),age:i===3||i===7?13:31+i*3,role:roles[i] ,task:'home',until:20+i*8,hunger:20+i*4,energy:85,social:45,happiness:65,worked:0,nextWage:180}}),meals:0,wages:0,purchases:0,visits:0}}
export function operationsState(w      ,r              ){if(r.operations)return r.operations;for(const id of regionalAccounts)if(!Object.hasOwn(w.ledger.balances,id)){account(w.ledger,id);if(id===CAMP_ACCOUNT)transfer(w.ledger,w.tick,'external',id,60000,'Regional opening capital')}
 const t=w.advanced.district?.routines?.seconds??0;return r.operations={version:1,clock:t,airport:createAirport(Math.max(r.lastFlight+1,Math.floor(t/480))),camp:{bookings:[],sequence:0,revenue:0,refunds:0,expenses:0,completed:0,denied:0,nextExternal:t+24,lastPayroll:t,externalGuests:[]},hollow:createHollow(),mobility:createMobility(t,true),compact:true}}
export function airDetails(w      ,o           ){const a=o.airport;if(a.details)return a.details;
 if(!Object.hasOwn(w.ledger.balances,AIRPORT_ACCOUNT))account(w.ledger,AIRPORT_ACCOUNT);
 const tickets=ticketManifest(a.sequence,0);for(const t of tickets){const p=a.passengers.find(p=>p.id===t.passenger) ;if(!['to-ticket','ticket','to-checkin','checkin'].includes(p.stage)){t.status=p.stage==='boarded'?'used':'issued';t.legacy=true}}
 const arrivals=a.deliveredFlight>=0?[{flight:a.deliveredFlight,people:[0,1].map(i=>airIdentity(a.deliveredFlight,i,'in'))}]:[];
 return a.details={gate:0,tickets,sales:0,revenue:0,arrivals,settled:[],onward:0};
}
export function airportReady(o           ){const a=o.airport;return a.passengers.filter(p=>p.direction==='in').every(p=>p.stage==='to-curb'&&!p.path.length)&&a.shuttleAssigned!==a.sequence}
export function advanceAirport(w      ,o           ){const a=o.airport,details=airDetails(w,o),gateDoor=gateDoorAt(details.gate),planeDoor=planeDoorAt(details.gate),flightT=a.time,t=a.workTime++;const tug=o.mobility.vehicles.find(v=>v.id==='ground-tug') ;if(flightT===157&&a.groundTripsStart<0)a.groundTripsStart=tug.trips;const shuttle=o.mobility.vehicles.find(v=>v.id==='airport') ;
 for(const p of a.passengers){const done=walk(p,.32);const elapsed=t-p.since;const idx=p.slot;
 if(p.direction==='out'){
  if(p.stage==='to-ticket'&&done)stage(p,'ticket',t,[],'interact-right');
  else if(p.stage==='ticket'&&a.passengers.find(q=>q.stage==='ticket')===p){p.serviceStarted??=t;if(t-p.serviceStarted>=7){const ticket=details.tickets.find(q=>q.passenger===p.id) ;if(ticket.status==='reserved'){if(!transfer(w.ledger,w.tick,'external',AIRPORT_ACCOUNT,ticket.fare,'Northbank air ticket'))continue;ticket.status='issued';details.sales++;details.revenue+=ticket.fare}stage(p,'to-checkin',t,[point(-8.4,-5.8),point(-8.65-idx*.32,-6.75)])}}
  else if(p.stage==='to-checkin'&&done)stage(p,'checkin',t,[],'interact-right');
  else if(p.stage==='checkin'&&a.passengers.find(q=>q.stage==='checkin')===p){p.serviceStarted??=t;if(t-p.serviceStarted>=12){const ticket=details.tickets.find(q=>q.passenger===p.id) ;if(ticket.status==='reserved'){if(!transfer(w.ledger,w.tick,'external',AIRPORT_ACCOUNT,ticket.fare,'Northbank air ticket'))continue;ticket.status='issued';details.sales++;details.revenue+=ticket.fare}a.checkedIn++;bag(p,'checkin',t);stage(p,'to-security',t,[point(-8.3,-7.7),point(security.x+idx*.28,security.z)],'idle')}}
  else if(p.stage==='to-security'&&done)stage(p,'security',t,[],'interact-right');
  else if(p.stage==='security'&&a.passengers.find(q=>q.stage==='security')===p){p.serviceStarted??=t;if(t-p.serviceStarted>=14){a.screened++;stage(p,'to-gate',t,[point(-10.15,-9.1),point(gate.x+idx*.25,gateDoor.z-.55)],'sit')}}
  else if(p.stage==='to-gate'&&done)stage(p,'gate',t,[],'sit');
  else if(p.stage==='gate'&&t>=203+idx*7&&p.bag==='loaded'&&!a.passengers.some(q=>q.stage==='to-plane'))stage(p,'to-plane',t,[gateDoor,point(-13.2,gateDoor.z),planeDoor],'board');
  else if(p.stage==='to-plane'&&done){stage(p,'boarded',t);details.tickets.find(q=>q.passenger===p.id) .status='used';a.boarded++}
  if(p.bag==='checkin'&&t-p.bagSince>=12)bag(p,'screened',t);
  if(p.bag==='screened'&&flightT>=157&&t>=157+idx*3)bag(p,'cart',t);
  if(p.bag==='cart'&&t-p.bagSince>=20&&a.groundTripsStart>=0&&tug.trips>=a.groundTripsStart+1){bag(p,'loaded',t);a.bagsLoaded++}
 }else{
  if(p.stage==='onboard'&&flightT>=157&&t>=157+idx*5)stage(p,'to-reclaim',t,[gateDoor,point(-11,-11.8),point(reclaim.x+idx*.45,reclaim.z)]);
  else if(p.stage==='to-reclaim'&&done)stage(p,'reclaim',t,[],'interact-right');
  else if(p.stage==='reclaim'&&p.bag==='carousel'&&elapsed>=8){bag(p,'claimed',t);a.bagsClaimed++;stage(p,'to-curb',t,[point(-9.25,-11.9),point(-9.25,-7.8),point(curb.x+idx*.35,curb.z),point(-8.05+idx*.3,-1.4)])}
  if(p.bag==='aircraft'&&flightT>=157&&t>=157+idx*3)bag(p,'unloaded',t);
  if(p.bag==='unloaded'&&t-p.bagSince>=24&&a.groundTripsStart>=0&&tug.trips>=a.groundTripsStart+2)bag(p,'carousel',t);
 }}
 // Transfer only when the actual shuttle is assigned and leaves the curb.
 if(a.shuttleAssigned!==a.sequence&&airportReady(o)&&shuttle.leg===0&&shuttle.moving){a.shuttleAssigned=a.sequence;a.shuttleTrips=shuttle.trips;for(const p of a.passengers.filter(p=>p.direction==='in'))stage(p,'shuttle',t)}
 if(a.shuttleAssigned===a.sequence&&shuttle.trips>a.shuttleTrips){const passengers=a.passengers.filter(p=>p.stage==='shuttle');if(passengers.length){for(const p of passengers)stage(p,'delivered',t);a.deliveredFlight=a.sequence;details.arrivals.push({flight:a.sequence,people:passengers.map(p=>airIdentity(a.sequence,p.slot,'in'))});if(details.arrivals.length>12){details.arrivals.shift();details.onward+=2}}}
 if(flightT===157)a.flightArrivals++;
 const ready=a.passengers.filter(p=>p.direction==='out').every(p=>p.stage==='boarded'&&p.bag==='loaded');
 a.previous=flightT;if(flightT===264&&!ready){a.delaySeconds++;return}if(flightT===264)a.flightDepartures++;
 // Keep the passenger manifest until the inbound shuttle handoff has finished.
 if(flightT>=479){if(a.passengers.some(p=>p.direction==='in'&&p.stage!=='delivered'))return;a.history.push({flight:a.sequence,boarded:a.passengers.filter(p=>p.stage==='boarded').length,loaded:a.passengers.filter(p=>p.direction==='out'&&p.bag==='loaded').length,claimed:a.passengers.filter(p=>p.direction==='in'&&p.bag==='claimed').length});if(a.history.length>40)a.history.shift();a.sequence++;a.time=0;a.workTime=0;a.groundTripsStart=-1;a.previous=0;details.gate=details.gate===0?1:0;details.tickets=ticketManifest(a.sequence,details.gate);o.mobility.tugGate=details.gate;a.passengers=manifest(a.sequence,details.gate);return}a.time++;
}
const available=(c     ,p       ,t       )=>!c.bookings.some(b=>b.pitch===p&&['reserved','occupied','cleaning'].includes(b.stage));
export function bookCamp(w      ,o           ,guest       ,payer       ,party       ,arrival       ,leave       ,preferCabin=false)                  {
 const c=o.camp;if(c.bookings.some(b=>b.guest===guest&&['reserved','occupied','cleaning'].includes(b.stage)))return;
 const choices=CAMP_PITCHES.map((p,i)=>({p,i})).filter(({i})=>available(c,i,o.clock)).sort((a,b)=>Number((b.p.kind==='cabin')===preferCabin)-Number((a.p.kind==='cabin')===preferCabin)||a.i-b.i);const q=choices.find(q=>(w.ledger.balances[payer]??0)>=q.p.price);
 if(!q||!Object.hasOwn(w.ledger.balances,payer)||!Number.isInteger(party)||party<1||party>4||!Number.isSafeInteger(arrival)||!Number.isSafeInteger(leave)||arrival<o.clock||leave<=arrival||payer===CAMP_ACCOUNT||!guest){c.denied++;return}
 const deposit=Math.floor(q.p.price/2);if(!transfer(w.ledger,w.tick,payer,CAMP_ACCOUNT,deposit,'Pinewater booking deposit')){c.denied++;return}
 const b        ={id:'PINE-'+ ++c.sequence,guest,account:payer,pitch:q.i,stage:'reserved',created:o.clock,arrival,leave,price:q.p.price,paid:deposit,refunded:0,party};c.bookings.push(b);c.revenue+=deposit;return b
}
export function checkInCamp(w      ,o           ,b        ){if(b.stage!=='reserved')return false;const due=b.price-b.paid;if(due>0&&!transfer(w.ledger,w.tick,b.account,CAMP_ACCOUNT,due,'Pinewater check-in balance')){cancelCamp(w,o,b);return false}b.paid+=due;o.camp.revenue+=due;b.stage='occupied';return true}
export function cancelCamp(w      ,o           ,b        ){if(b.stage!=='reserved')return false;const amount=b.paid-b.refunded;if(amount>0){if(!transfer(w.ledger,w.tick,CAMP_ACCOUNT,b.account,amount,'Pinewater booking refund'))return false;b.refunded+=amount;o.camp.refunds+=amount}b.stage='cancelled';return true}
export function checkOutCamp(w      ,o           ,b        ){if(b.stage!=='occupied')return false;b.stage='cleaning';b.leave=o.clock+25;o.camp.completed++;return true}
                                                                        
function chooseExperience(o           ,g              ,id       ,wet        ,short=false){
 const busy=new Set([...o.camp.externalGuests,...o.hollow.residents,...(o.camp.townGuest?[o.camp.townGuest]:[])].filter(p=>p!==g&&p.experience).map(p=>p.experience .kind));
 const shift=(id.split('').reduce((a,c)=>a+c.charCodeAt(0),0)+(g.experienced??0))%CAMP_ACTIVITIES.length;
 const choices=[...CAMP_ACTIVITIES.slice(shift),...CAMP_ACTIVITIES.slice(0,shift)];
 const q=choices.find(q=>(!short||['cook','picnic'].includes(q.id))&&!busy.has(q.id)&&(!wet||!['swim','kayak','fish'].includes(q.id)));if(!q)return false;
 g.experience={kind:q.id,phase:'approach',started:o.clock,until:o.clock+q.duration,origin:{x:g.x,z:g.z}};
 walkTo(g,[CAMP_JUNCTION,q.approach,q.point]);return true
}
function experienceStep(o           ,g              ,done        ,wet        ){const a=g.experience;if(!a)return false;const q=activitySpec(a.kind),t=o.clock;
 if(a.phase==='approach'&&done){a.phase='active';a.started=t;a.until=t+q.duration;g.action=q.action;g.heading=a.kind==='fish'?Math.PI:0}
 else if(a.phase==='active'){const pose=lakeActivityPoint(a,t);g.x=pose.x;g.z=pose.z;g.heading=pose.heading;g.moving=false;
  if(t>=a.until||(wet&&['swim','kayak','fish'].includes(a.kind))){if(t>=a.until){const totals=o.camp.activities??=newActivityTotals();totals[a.kind]++;g.experienced=(g.experienced??0)+1;}a.phase='return';walkTo(g,[q.point,q.approach,CAMP_JUNCTION,a.origin]);}}
 else if(a.phase==='return'&&done){delete g.experience;g.action='idle';return false}return true
}
export function townExperience(w      ,o           ,b        ){let g=o.camp.townGuest;if(!g||g.booking!==b.id){const p=CAMP_PITCHES[b.pitch] ;g=o.camp.townGuest={...actor(p.x,p.z),booking:b.id};chooseExperience(o,g,b.guest,campWet(w),true)}
 const done=walk(g,.27);return g.experience?experienceStep(o,g,done,campWet(w)):false
}
function campWet(w      ){return climateAt(w.seed,w.tick).wet}
function advanceCamp(w      ,o           ){const c=o.camp,t=o.clock;c.supplies??=12;c.deliveries??=0;const supply=o.mobility.vehicles.find(v=>v.id==='camp-supply');if(supply&&supply.leg===1&&supply.trips>(c.supplyTrips??0)){c.supplyTrips=supply.trips;if(transfer(w.ledger,w.tick,CAMP_ACCOUNT,'external',360,'Pinewater regional supplies')){c.supplies+=8;c.expenses+=360;c.deliveries++}}const van=o.mobility.vehicles.find(v=>v.id==='camp') ;
 for(const b of c.bookings){if(b.stage==='cleaning'&&t>=b.leave){if(c.supplies>0&&transfer(w.ledger,w.tick,CAMP_ACCOUNT,'external',150,'Pinewater cleaning and supplies')){b.stage='completed';c.expenses+=150;c.supplies--}}else if(b.stage==='reserved'&&t>b.arrival+180)cancelCamp(w,o,b)}
 if(t>=c.nextExternal&&van.leg===0&&!van.moving&&!c.externalGuests.length){c.nextExternal=t+60;const id='visitor-'+(c.sequence+1),b=bookCamp(w,o,id,'external',2,t+250,t+480,c.sequence%3===0);if(b){const g          ={...actor(CAMP_PARK.x,CAMP_PARK.z),id,booking:b.id,stage:'travelling',until:t+250,vanTrips:van.trips};c.externalGuests.push(g)}}
 for(const g of c.externalGuests){if(g.stage==='departed')continue;const b=c.bookings.find(b=>b.id===g.booking);if(!b){g.stage='departed';continue}if(g.stage==='travelling'){if(van.trips>g.vanTrips){g.stage='approach';walkTo(g,[CAMP_HUB,CAMP_RECEPTION])}else if(b.stage==='cancelled'&&!van.moving){g.stage='departed'}continue}if(g.stage==='await-van'){if(van.leg===1&&van.moving||van.trips>g.vanTrips+1)g.stage='departed';continue}const done=walk(g,.19);if(b.stage==='cancelled'&&g.stage!=='return'){delete g.experience;g.stage='return';walkTo(g,[...CAMP_WALK.slice().reverse(),CAMP_PARK])}const pitch=CAMP_PITCHES[b.pitch] ;
 if(g.stage==='leisure'&&g.experience&&experienceStep(o,g,done,campWet(w)))continue;
 if(g.stage==='approach'&&done){g.stage='reception';g.until=t+12;g.action='interact-right'}
 else if(g.stage==='reception'&&t>=g.until){if(checkInCamp(w,o,b)){b.leave=t+240;g.stage='pitch';walkTo(g,[...CAMP_WALK,...pitchWalk(pitch)],'idle')}else{g.stage='return';walkTo(g,[CAMP_PARK])}}
 else if(g.stage==='pitch'&&done){g.stage='leisure';g.until=t+55;g.action='idle';walkTo(g,[CAMP_JUNCTION,CAMP_PICNIC],'sit')}
 else if(g.stage==='leisure'&&done&&t<b.leave-55&&(g.experienced??0)<2){chooseExperience(o,g,g.id,campWet(w))}
 else if(g.stage==='leisure'&&done&&t>=b.leave){g.stage='return';checkOutCamp(w,o,b);walkTo(g,[...CAMP_WALK.slice().reverse(),CAMP_PARK],'idle')}
 else if(g.stage==='return'&&done)g.stage='await-van'
 }
 c.externalGuests=c.externalGuests.filter(g=>g.stage!=='departed');if(c.bookings.length>150)c.bookings=c.bookings.filter(b=>!['completed','cancelled'].includes(b.stage)||b.created>t-12000);
 if(t-c.lastPayroll>=240){c.lastPayroll=t;if(transfer(w.ledger,w.tick,CAMP_ACCOUNT,'external',420,'Pinewater staff wages and utilities'))c.expenses+=420}
}
const homePoint=(p               )=>{const h=HALLOWEEN_HOMES[p.household] ;return point(h.x+(p.age<18?.48:-.48),h.z+2.2)};
const villageRoad=(p               ,to   )=>{const h=homePoint(p);return Math.hypot(p.x-h.x,p.z-h.z)<.2?[point(-15,h.z),point(-15,45),to]:[point(-15,45),to]};
function goHome(p               ,t       ){p.task='return';p.until=t+90;walkTo(p,[point(-15,45),point(-15,homePoint(p).z),homePoint(p)])}
function advanceHollow(w      ,o           ,r              ){const h=o.hollow,t=o.clock,hour=(w.tick%48)*.5,doors=h.doorOwners??={};for(const p of h.residents){const done=walk(p,.23),home=h.households[p.household] ,wallet=HOLLOW_ACCOUNTS[p.household] ,night=hour<6||hour>=22;const atHome=Math.hypot(p.x-homePoint(p).x,p.z-homePoint(p).z)<.09;const layout=homeLayout(HALLOWEEN_HOMES[p.household] ,Number(p.id.slice(7)));
 p.hunger=Math.min(100,p.hunger+.042);p.energy=Math.max(0,Math.min(100,p.energy+(p.task==='sleep'&&done?.28:p.homeUse==='relax'&&done?.16:p.task==='home'?.08:p.task==='camp'&&p.campStage==='stay'?.12:-.038)));p.social=Math.max(0,Math.min(100,p.social+(p.task==='social'?.18:-.025)));p.happiness=Math.max(0,Math.min(100,p.happiness+(p.hunger>80||p.energy<15?-.09:.018)));
 if(p.homeUse){const use=p.homeUse;if(!done)continue;
  if(p.action==='walk'){delete doors[p.household];p.action=use==='sleep'?'sleep':use==='eat'?'eat':'sit';p.until=t+(use==='sleep'?90:use==='eat'?35:40);p.heading=use==='sleep'?Math.PI:use==='eat'?(Number(p.id.slice(7))%2?-Math.PI/2:Math.PI/2):0;
   if(use==='eat'&&home.food>0){home.food--;h.meals++;p.hunger=Math.max(0,p.hunger-47);const other=h.residents.find(q=>q!==p&&q.household===p.household&&q.homeUse==='eat'&&q.action==='eat');if(other){p.sharedMeals=(p.sharedMeals??0)+1;other.sharedMeals=(other.sharedMeals??0)+1;p.bond=Math.min(100,(p.bond??50)+3);other.bond=Math.min(100,(other.bond??50)+3)}}}
  if(t<p.until||use==='sleep'&&night)continue;if(doors[p.household]&&doors[p.household]!==p.id)continue;doors[p.household]=p.id;
  delete p.homeUse;p.task='return';p.until=t+10;walkTo(p,[layout.hall,layout.door,homePoint(p)]);continue
 }
 if(p.task==='camp'){const b=o.camp.bookings.find(b=>b.id===p.booking);if(!b){goHome(p,t);continue}if(p.campStage==='out'&&done){if(checkInCamp(w,o,b)){p.campStage='stay';p.until=t+175;p.action='sit';p.experienced=0}else{p.campStage='back';const paths=roadPaths(w.advanced.district .network .entry.y+.5);walkTo(p,[point(19,-10),...paths.camp.slice().reverse(),...paths.halloween.slice(1),...villageRoad(p,homePoint(p))])}}
 else if(p.campStage==='stay'&&p.experience&&experienceStep(o,p,done,campWet(w)))continue;
 else if(p.campStage==='stay'&&t<p.until-55&&!p.experience&&(p.experienced??0)<1){chooseExperience(o,p,p.id,campWet(w))}
 else if(p.campStage==='stay'&&t>=p.until){checkOutCamp(w,o,b);p.campStage='back';const paths=roadPaths(w.advanced.district .network .entry.y+.5);walkTo(p,[point(19,-10),...paths.camp.slice().reverse(),...paths.halloween.slice(1),point(-15,45),point(-15,homePoint(p).z),homePoint(p)])}
 else if(p.campStage==='back'&&done){p.task='home';p.until=t+45;delete p.booking;delete p.campStage;p.happiness=Math.min(100,p.happiness+6);r.campVisits++;h.visits++}continue}
 if(!done)continue;if(p.task==='return'){if(doors[p.household]===p.id)delete doors[p.household];p.task='home';p.until=t+10;continue}
 if(p.task==='work'&&p.age>=18){p.worked++;if(t>=p.nextWage){if(transfer(w.ledger,w.tick,'external',wallet,550,'Hollowwood earned wages')){home.income+=550;h.wages+=550}p.nextWage=t+120}}
 if(p.task==='shop'&&t>=p.until){if(transfer(w.ledger,w.tick,wallet,MARKET_ACCOUNT,380,'Hollowwood groceries')){home.food+=4;home.spend+=380;h.purchases++;transfer(w.ledger,w.tick,MARKET_ACCOUNT,'external',180,'Hollowwood market restock')}goHome(p,t);continue}
 if(t<p.until)continue;
 if(night||p.energy<22){if(!atHome){goHome(p,t);continue}if(doors[p.household]&&doors[p.household]!==p.id)continue;doors[p.household]=p.id;p.task='sleep';p.homeUse='sleep';walkTo(p,[layout.door,layout.hall,layout.slots.sleep],'walk');continue}
 if((p.hunger>45||p.hunger>28&&h.residents.some(q=>q!==p&&q.household===p.household&&q.homeUse==='eat'))&&home.food>0){if(!atHome){goHome(p,t);continue}if(doors[p.household]&&doors[p.household]!==p.id)continue;doors[p.household]=p.id;p.task='eat';p.homeUse='eat';walkTo(p,[layout.door,layout.hall,layout.slots.eat],'walk');continue}
 if(home.food<2&&p.age>=18){p.task='shop';p.until=t+55;walkTo(p,villageRoad(p,point(-13.4+(p.household%2)*.4,43.8)),'interact-right');continue}
 if(atHome&&hour>=9&&hour<18&&p.age>=18&&p.energy>55&&p.social<55&&t%7===p.household){const b=bookCamp(w,o,p.id,wallet,1,t+430,t+600);if(b){p.booking=b.id;p.task='camp';p.campStage='out';const paths=roadPaths(w.advanced.district .network .entry.y+.5);const pitch=CAMP_PITCHES[b.pitch] ;walkTo(p,[point(-15,homePoint(p).z),point(-15,45),point(-12,45),...paths.halloween.slice(0,-1).reverse(),...paths.camp.slice(1),point(19,-10),point(19,pitch.z),point(pitch.x,pitch.z)],'sit');continue}}
 if(hour>=7&&hour<18&&p.age>=18&&p.task!=='work'&&p.energy>35){p.task='work';p.until=t+95;walkTo(p,villageRoad(p,point(-14+(p.household%2)*.8+(p.age%2)*.25,42.1+(p.household>1?.8:0))),'interact-right');continue}
 if(atHome&&p.energy<55&&p.energy>=22&&p.task==='home'){if(doors[p.household]&&doors[p.household]!==p.id)continue;doors[p.household]=p.id;p.homeUse='relax';walkTo(p,[layout.door,layout.hall,layout.slots.relax],'walk');continue}
 if(p.task!=='social'&&p.social<75){p.task='social';p.until=t+55;walkTo(p,villageRoad(p,point(-14.5+(p.household%2)*.45,44.0+(p.household>1?.45:0))),'idle');continue}goHome(p,t)
 }}
export function advanceOperations(w      ,r              ){const o=operationsState(w,r),t=w.advanced.district?.routines?.seconds??0;o.clock=t;
 if(!o.compact){for(const b of o.camp.bookings){if(b.stage==='reserved')cancelCamp(w,o,b);else if(b.stage==='occupied')checkOutCamp(w,o,b)}o.camp.externalGuests=[];delete o.camp.townGuest;for(const p of o.hollow.residents){delete p.experience;delete p.booking;delete p.campStage}if(r.excursion){r.excursion.stage='walk-back';const c=w.citizens.find(c=>c.id===r.excursion .citizen),home=w.plots.find(p=>p.id===r.excursion .home);r.excursion.path=c&&home?route(roadSet(w.roads),c.position,home.door):[];r.excursion.returnAt=t}o.mobility=createMobility(t,true);o.camp.supplyTrips=0;o.camp.nextExternal=t+20;o.compact=true}
 advanceCamp(w,o);const van=o.mobility.vehicles.find(v=>v.id==='camp') ,campReady=van.leg===0?o.camp.externalGuests.some(g=>g.stage==='travelling'):o.camp.externalGuests.every(g=>g.stage==='await-van'||g.stage==='departed');advanceMobility(w,o.mobility,t,false,false,campReady,(o.camp.supplies??0)<16);return o}
export function operationActorPose(a      ,f       ){return {x:a.px+(a.x-a.px)*f,z:a.pz+(a.z-a.pz)*f,heading:a.heading,moving:a.moving,action:a.action}}
export function operationPeople(o           ,f       )                 {const out                 =[];for(const p of o.compact?[]:o.airport.passengers)if(!['onboard','boarded','shuttle','delivered'].includes(p.stage))out.push({id:p.id,model:'pfAirport_traveller',...operationActorPose(p,f),boarding:p.stage==='to-plane'||p.stage==='to-reclaim'?Math.max(0,Math.min(1,(-p.x-12)/2.15)):undefined,altitude:p.stage==='to-plane'||p.stage==='to-reclaim'?Math.max(0,Math.min(.38,(-p.x-12)*.18)):0});
 for(const p of o.compact?[]:o.hollow.residents)out.push({id:p.id,model:p.age<18?'pfHalloween_kid_caped_hero':p.household%2?'pfHalloween_candy_neighbour':'pfHalloween_parent_chaperone',...operationActorPose(p,f),indoor:p.homeUse!==undefined&&!p.moving,home:p.household,experience:p.experience?.phase==='active'?p.experience.kind:undefined});
 for(const g of o.camp.externalGuests)if(!['departed','travelling'].includes(g.stage)){const v=operationActorPose(g,f);out.push({id:g.id,model:'pfCamp_backpacker',...v,experience:g.experience?.phase==='active'?g.experience.kind:undefined},{id:g.id+'-companion',model:'pfCamp_campfire_parent',...v,action:g.experience?.phase==='active'&&['swim','kayak'].includes(g.experience.kind)?'idle':v.action,experience:g.experience?.phase==='active'&& !['swim','kayak'].includes(g.experience.kind)?g.experience.kind:undefined,x:g.experience?.phase==='active'&&['swim','kayak'].includes(g.experience.kind)?activitySpec(g.experience.kind).approach.x-.45:v.x+Math.cos(v.heading)*.42,z:g.experience?.phase==='active'&&['swim','kayak'].includes(g.experience.kind)?activitySpec(g.experience.kind).approach.z+.3:v.z-Math.sin(v.heading)*.42})}return out}
export function bagPoses(o           ,tug    )                                         {const a=o.airport,out=[];for(const p of a.passengers){const f=Math.min(1,(a.workTime-p.bagSince)/20),i=p.slot*.22;let v             ;switch(p.bag){case 'checkin':v=point(-8.8-i,-6.8-f*.7);break;case 'screened':v=point(-10.4-i,-8.1);break;case 'cart':v=tug?point(tug.x+i*.5-.2,tug.z-.4):point(-10.8-3.25*f,-8.3-1.7*f+i);break;case 'unloaded':v=tug?point(tug.x+i*.5-.2,tug.z+.45):point(-14.1+3.4*f,-10-2.1*f+i);break;case 'carousel':v=point(-10.65+Math.cos(a.time*.1+i*5)*.6,-12.4+Math.sin(a.time*.1+i*5)*.5);break}if(v)out.push({id:p.id,x:v.x,z:v.z,y:.25})}return out}
export function operationsValid(w      ,o                     ){if(!o)return true;const nonneg=(x        )=>Number.isSafeInteger(x)&&Number(x)>=0,finite=(x        )=>typeof x==='number'&&Number.isFinite(x),actorValid=(a      )=>!!a&&[a.x,a.z,a.px,a.pz,a.heading].every(finite)&&Array.isArray(a.path)&&a.path.length<100&&a.path.every(p=>finite(p.x)&&finite(p.z))&&typeof a.moving==='boolean';const a=o.airport,c=o.camp,h=o.hollow,n=w.advanced.district?.network;if(!a||!c||!h||!n||o.version!==1||!nonneg(o.clock)||!regionalAccounts.every(id=>Object.hasOwn(w.ledger.balances,id))||!mobilityValid(o.mobility,n.entry.y+.5))return false;
 const stages=['to-ticket','ticket','to-checkin','checkin','to-security','security','to-gate','gate','to-plane','boarded','onboard','to-reclaim','reclaim','to-curb','shuttle','delivered'],bags=['unissued','checkin','screened','cart','loaded','aircraft','unloaded','carousel','claimed'];
 if(![a.sequence,a.time,a.workTime,a.previous,a.flightDepartures,a.flightArrivals,a.checkedIn,a.screened,a.boarded,a.bagsLoaded,a.bagsClaimed,a.delaySeconds].every(nonneg)||a.time>479||a.workTime<a.time||!Number.isSafeInteger(a.groundTripsStart)||a.groundTripsStart< -1||!Array.isArray(a.passengers)||a.passengers.length!==6||new Set(a.passengers.map(p=>p.id)).size!==6||!a.passengers.every(p=>actorValid(p)&&stages.includes(p.stage)&&bags.includes(p.bag)&&['out','in'].includes(p.direction)&&nonneg(p.since)&&nonneg(p.bagSince)&&nonneg(p.slot))||!Array.isArray(a.history)||a.history.length>40)return false;
 const out=a.passengers.filter(p=>p.direction==='out'),incoming=a.passengers.filter(p=>p.direction==='in');if(out.length!==4||incoming.length!==2||!out.every((p,i)=>p.slot===i&&p.id==='out-'+a.sequence+'-'+i&&stages.indexOf(p.stage)<=9&&bags.indexOf(p.bag)<=4)||!incoming.every((p,i)=>p.slot===i&&p.id==='in-'+a.sequence+'-'+i&&stages.indexOf(p.stage)>=10&&bags.indexOf(p.bag)>=5)||!a.passengers.every(p=>p.since<=a.workTime&&p.bagSince<=a.workTime&&(p.serviceStarted===undefined||nonneg(p.serviceStarted)&&p.serviceStarted<=a.workTime))||![a.deliveredFlight,a.shuttleAssigned].every(v=>Number.isSafeInteger(v)&&v>=-1&&v<=a.sequence)||!nonneg(a.shuttleTrips)||a.flightDepartures>a.flightArrivals||a.boarded>a.checkedIn||a.bagsLoaded>a.checkedIn||a.screened>a.checkedIn||!a.history.every(v=>nonneg(v.flight)&&v.flight<a.sequence&&v.boarded===4&&v.loaded===4&&v.claimed===2))return false;
 if(![c.sequence,c.revenue,c.refunds,c.expenses,c.completed,c.denied,c.nextExternal,c.lastPayroll].every(nonneg)||c.refunds>c.revenue||!Array.isArray(c.bookings)||c.bookings.length>300||new Set(c.bookings.map(b=>b.id)).size!==c.bookings.length||!Array.isArray(c.externalGuests)||c.externalGuests.length>12||!c.externalGuests.every(g=>actorValid(g)&&c.bookings.some(b=>b.id===g.booking)))return false;
 const occupied=new Set        ();for(const b of c.bookings){if(!['reserved','occupied','cleaning','completed','cancelled'].includes(b.stage)||![b.pitch,b.created,b.arrival,b.leave,b.price,b.paid,b.refunded,b.party].every(nonneg)||b.pitch>=CAMP_PITCHES.length||b.price!==CAMP_PITCHES[b.pitch]?.price||b.party<1||b.party>4||b.paid>b.price||b.refunded>b.paid||(['occupied','cleaning','completed'].includes(b.stage)&&b.paid!==b.price)||!Object.hasOwn(w.ledger.balances,b.account))return false;if(['reserved','occupied','cleaning'].includes(b.stage)){if(occupied.has(b.pitch))return false;occupied.add(b.pitch)}}
 if(c.activities&&Object.values(c.activities).some(v=>!nonneg(v)))return false;
 if([c.supplies,c.deliveries,c.supplyTrips].some(v=>v!==undefined&&!nonneg(v)))return false;
 const participants=[...c.externalGuests,...h.residents,...(c.townGuest?[c.townGuest]:[])],uses=participants.flatMap(p=>p.experience?[p.experience]:[]);
 if(new Set(uses.map(a=>a.kind)).size!==uses.length||!uses.every(a=>CAMP_ACTIVITIES.some(q=>q.id===a.kind)&&['approach','active','return'].includes(a.phase)&&nonneg(a.started)&&nonneg(a.until)&&finite(a.origin.x)&&finite(a.origin.z)))return false;
 if(c.townGuest&&(!actorValid(c.townGuest)||!c.bookings.some(b=>b.id===c.townGuest .booking)))return false;
 if(h.residents.some(p=>p.homeUse!==undefined&&!['sleep','eat','relax'].includes(p.homeUse)||p.bond!==undefined&&(!finite(p.bond)||p.bond<0||p.bond>100)||p.sharedMeals!==undefined&&!nonneg(p.sharedMeals)))return false;
 if(h.doorOwners&&Object.entries(h.doorOwners).some(([i,id])=>!h.residents.some(p=>p.id===id&&p.household===Number(i))))return false;
 if(a.details){const v=a.details;if(![0,1].includes(v.gate)||!Object.hasOwn(w.ledger.balances,AIRPORT_ACCOUNT)||!nonneg(v.sales)||!nonneg(v.revenue)||!nonneg(v.onward)||!Array.isArray(v.tickets)||v.tickets.length!==4||!v.tickets.every((t,i)=>t.passenger===out[i]?.id&&t.gate===v.gate&&nonneg(t.fare)&&['reserved','issued','used'].includes(t.status))||!Array.isArray(v.arrivals)||v.arrivals.length>12||!v.arrivals.every(q=>nonneg(q.flight)&&q.people.length===2&&q.people.every((p,i)=>p.id==='in-'+q.flight+'-'+i&&typeof p.name==='string'))||!Array.isArray(v.settled)||v.settled.length>300||!v.settled.every(q=>nonneg(q.flight)&&typeof q.household==='string'&&q.people.length===2&&q.people.every((p,i)=>p.passenger==='in-'+q.flight+'-'+i&&typeof p.citizen==='string')))return false;const entries=w.ledger.entries.filter(e=>e.reason==='Northbank air ticket');if(v.sales!==entries.length||v.revenue!==entries.reduce((n,e)=>n+e.amount,0))return false}
 const posted=(reason       )=>w.ledger.entries.reduce((n,e)=>n+(e.reason===reason?e.amount:0),0);if(c.revenue!==posted('Pinewater booking deposit')+posted('Pinewater check-in balance')||c.refunds!==posted('Pinewater booking refund')||c.expenses!==posted('Pinewater cleaning and supplies')+posted('Pinewater staff wages and utilities')+posted('Pinewater regional supplies')||h.wages!==posted('Hollowwood earned wages'))return false;
 return Array.isArray(h.households)&&h.households.length===4&&h.households.every(q=>[q.food,q.income,q.spend].every(nonneg))&&Array.isArray(h.residents)&&h.residents.length===8&&new Set(h.residents.map(p=>p.id)).size===8&&h.residents.every(p=>actorValid(p)&&nonneg(p.household)&&p.household<4&&[p.hunger,p.energy,p.social,p.happiness].every(x=>finite(x)&&x>=0&&x<=100)&&['home','sleep','eat','work','shop','social','camp','return'].includes(p.task))&&[h.meals,h.wages,h.purchases,h.visits].every(nonneg)
}
