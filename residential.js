import {airportAdmission,airportParty,recordAirportAdmission} from './regional-destinations.js';
                                           
import {housingCapacity,developmentLevel} from './development.js';
import {roadSet,route} from './navigation.js';
import {gardenCondition} from './environment.js';
import {account,transfer} from './ledger.js';
export function residentialOccupancy(w      ,p     ){
 const households=w.households.filter(h=>h.home===p.id),ids=new Set(households.flatMap(h=>h.members)),members=w.citizens.filter(c=>ids.has(c.id));
 return {households:households.length,capacity:housingCapacity(w,p),residents:members.length,arriving:members.filter(c=>c.activity==='return'&&c.path.length>0&&c.target===p.id).length};
}
const clamp=(n       ,a=0,b=100)=>Math.max(a,Math.min(b,n));
const distance=(a     ,b     )=>Math.abs(a.door.x-b.door.x)+Math.abs(a.door.y-b.door.y);
export const residentialTiers=['Cottage','Townhouse','Garden residence']         ;
export function residentialProfile(w      ,p     ){
 const d=w.advanced.district,level=developmentLevel(w,p),room=d?.interiors[p.id],near=w.plots.filter(q=>q.id!==p.id&&distance(p,q)<=16&&(!d||d.active.includes(q.id))),ids=new Set(near.map(q=>q.id)),firms=w.businesses.filter(b=>ids.has(b.plot)&&b.open&&!b.retired);
 const jobs=firms.reduce((sum,b)=>sum+Math.max(0,b.capacity-b.staff.length),0),services=new Set(firms.filter(b=>b.stock>0&&b.staff.length>0).map(b=>b.sector)).size;
 const amenityKinds=new Set((room?.items??[]).map(i=>i.kind)),furniture=['bed','table','sink','sofa','fridge'].filter(k=>amenityKinds.has(k         )).length;
 const garden=(d?.landscape?.[p.id]?.length??0)*4*gardenCondition(w,p.id).health/100,parks=near.filter(q=>(d?.parks?.[q.id]?.length??0)>0).length,parking=d?.frontage?.[p.id]==='parking'?6:0;
 const rent=800+Math.floor(w.advanced.landIndex[p.district] *2)+(level-1)*180;
 const wages=firms.length?firms.reduce((n,b)=>n+b.wage,0)/firms.length:500,affordability=clamp(100-rent/(wages*3)*50);
 const desirability=Math.round(clamp(25+Math.min(20,jobs*4)+services*7+furniture*4+garden+Math.min(10,parks*5)+parking+affordability*.12+(level-1)*6));
 return {tier:residentialTiers[level-1]??residentialTiers[0],level,jobs,services,furniture,garden:Math.round(garden),parks,parking:parking>0,rent,affordability:Math.round(affordability),desirability,interval:desirability>=75?60:desirability>=50?90:desirability>=25?120:180};
}
const given=['Maya','Daniel','Aisha','Liam','Nora','Elliot','Samira','Theo','Mei','Arun','Leila','Noah','Sofia','Adam','Iris','Ravi'];
const surnames=['Hale','Tan','Rahman','Rivera','Lim','Patel','Brooks','Chen','Santos','Khan','Reed','Morgan'];
/** A connected completed rental attracts one household at a time. Its members enter
 * through the regional road and travel on the authoritative pedestrian network. */
export function advanceResidential(w      )        {
 const d=w.advanced.district,n=d?.network,clock=d?.routines?.seconds??0;
 if(!n||!clock||clock%30!==0||w.citizens.length>598||w.ledger.balances.external <55000)return false;
 
 const airReady=airportAdmission(w);
 const candidates=w.plots.filter(p=>p.kind==='housing'&&p.owner==='player'&&d.active.includes(p.id)&&!d.projects[p.id]).map(p=>({p,...residentialOccupancy(w,p),profile:residentialProfile(w,p)})).filter(q=>q.households<q.capacity&&(airReady||clock%(q.households===0?90:q.profile.interval)===0)).sort((a,b)=>a.households/a.capacity-b.households/b.capacity||b.profile.desirability-a.profile.desirability||a.p.id.localeCompare(b.p.id));
 const roads=roadSet(w.roads);for(const {p,profile} of candidates){
 const path=route(roads,n.entry,p.door);if(!path.length)continue;
 const size=airReady?2:profile.level>=3?4:profile.level===2?3:2;if(w.citizens.length+size>600)continue;
 const hId='H'+(Math.max(0,...w.households.map(h=>Number(h.id.slice(1))))+1),acct='wallet:'+hId;
 account(w.ledger,acct);transfer(w.ledger,w.tick,'external',acct,55000,'residential migrant savings');
 const party=airReady?airportParty(w):undefined;const members         =[],next=Math.max(0,...w.citizens.map(c=>Number(c.id.slice(1))))+1;
 for(let i=0;i<size;i++){const id='C'+(next+i);members.push(id);w.citizens.push({id,name:party?.people[i]?.name??given[(next+i*5)%given.length]+' '+surnames[next%surnames.length],household:hId,age:party?.people[i]?.age??(i===2?8+next%7:i===3?65+next%12:32+i*5),skill:party?.people[i]?.skill??(i===2?15:i===3?75:45+i*15),priceSensitivity:1,employer:null,position:{...n.entry},path:path.map(q=>({...q})),target:p.id,activity:'return',worked:0,satisfaction:70,meals:0,missed:0,ateToday:false,retailToday:false})}
 w.households.push({id:hId,home:p.id,members,account:acct,rent:profile.rent});w.advanced.migrants+=members.length;if(airReady)recordAirportAdmission(w,hId);w.events.push({tick:w.tick,kind:'housing',message:'New household travelling to '+p.id});if(w.events.length>300)w.events.shift();return true;
 }return false;
}

/** Daily household comfort is earned through installed amenities, not a visual tag. */
export function residentialDaily(w      ){
 const d=w.advanced.district;if(!d?.network)return;
 const homes=new Map(w.plots.filter(p=>p.kind==='housing'&&p.owner==='player'&&d.active.includes(p.id)&&!d.projects[p.id]).map(p=>[p.id,residentialProfile(w,p)]));
 for(const h of w.households){const profile=homes.get(h.home);if(!profile)continue;const change=(profile.furniture>=3?1:profile.furniture===0?-1:0)+(profile.garden>=6||profile.parks>0?1:0)+(profile.services>=2?1:0);if(!change)continue;for(const c of w.citizens.filter(c=>c.household===h.id&&!(c.activity==='return'&&c.path.length)))c.satisfaction=clamp(c.satisfaction+change)}
}
