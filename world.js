                                                                       
import {advancedState} from './civic.js';
import {createLedger,account,transfer} from './ledger.js';
import {nextRandom,pick} from './random.js';
import {SIZE,key} from './navigation.js';
export const CONFIG={population:250,households:100,ticksPerDay:48,movePerTick:12,openingHousehold:90000,openingBusiness:250000,openingPlayer:2500000}         ;
export function newFinance(inventoryValue=0,assetCost=0,baselineRevenue=0)            {return {inventoryValue,costOfSales:0,wageExpense:0,feeExpense:0,advertisingExpense:0,wageDue:{},feeDue:0,assetCost,baselineRevenue,localPurchases:0,localSales:0,interestExpense:0,writeoffs:0}}
export function createWorld(seed=2027,founding=false,offset                         =[0,0])      {
 if(!Number.isSafeInteger(seed))throw Error('Seed must be an integer');
 seed=seed>>>0||1;
 const w      ={version:4,seed,rng:seed,tick:0,plots:[],roads:[],districts:['Northbank','Market Quarter','Works District','Civic Gardens'],households:[],citizens:[],businesses:[],ledger:createLedger(),events:[],reports:[],daily:{foodSales:0,retailSales:0,unmet:0},openingExternal:0,landBasis:{},rentIncome:0,propertyMaintenance:0,liquidations:0,jobSwitches:0,advanced:advancedState()};
 const roads=new Set        ();
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(x%10===0||y%10===0||x%10===5||y%10===5)roads.add(key({x,y}));
 const plots       =[];
 for(let by=0;by<6;by++)for(let bx=0;bx<6;bx++)for(let oy=0;oy<2;oy++)for(let ox=0;ox<2;ox++){
 const x=bx*10+ox*5+1,y=by*10+oy*5+1,district=(by>=3?2:0)+(bx>=3?1:0);
 plots.push({id:'P'+String(plots.length+1).padStart(3,'0'),x,y,w:4,h:4,district,kind:'vacant',owner:'available',door:{x:x-1,y:y+1}});
 }
 w.plots=plots;w.roads=[...roads];
 // Seeded distribution, then district-weighted allocation.
 const shuffled=plots.map(p=>({p,r:nextRandom(w)})).sort((a,b)=>a.r-b.r).map(o=>o.p);
 function allocate(kind         ,count       ,preferred         ){const pool=shuffled.filter(p=>p.kind==='vacant').sort((a,b)=>Number(preferred.includes(b.district))-Number(preferred.includes(a.district)));for(const p of pool.slice(0,count)){p.kind=kind;p.owner=kind==='civic'?'city':'independent'}}
 if(founding){
 // Small neighbouring settlement, not a pre-built metropolis. Every other plot is vacant.
 const [ox,oy]=offset;const at=(x       ,y       )=>plots.find(p=>p.x===x+ox&&p.y===y+oy) ;
 const candidates=plots.filter(p=>p.x>=6+ox&&p.x<=21+ox&&p.y>=6+oy&&p.y<=26+oy);
 const starter=at(26,21),market=ox===20&&oy===0,gardens=ox===20&&oy===20,harbour=ox===0&&oy===20,oldtown=ox===10&&oy===10;
 // Authored relative locations: a commercial street, or a residential garden edge.
 const shop=market?at(21,21):gardens?at(21,16):harbour?at(26,16):oldtown?at(21,26):at(21,21);
 const supply=market?at(16,21):harbour?at(21,26):oldtown?at(16,21):at(6,21),retail=market?at(26,16):harbour?at(21,21):oldtown?at(26,16):at(11,21);
 for(const [p,k] of [[shop,'food'],[supply,'supply'],[retail,'retail']]         ){p.kind=k;p.owner='independent'}
 const houses=market?[[21,26],[16,16],[16,11],[11,11],[6,11],[6,16],[11,16],[11,21],[6,21],[6,26],[11,26],[16,26]]:gardens?[[21,21],[21,26],[16,26],[16,21],[16,16],[11,26],[11,16],[11,11],[6,26],[6,16],[6,11],[16,11]]:harbour?[[21,16],[16,16],[16,21],[16,26],[11,26],[11,21],[11,16],[6,26],[6,21],[6,16],[11,11],[6,11]]:oldtown?[[21,21],[21,16],[16,16],[16,26],[11,26],[11,21],[11,16],[6,26],[6,21],[6,16],[16,11],[11,11]]:null;
 const vacant=houses?houses.map(([x,y])=>at(x ,y )).filter(p=>p.kind==='vacant'):candidates.filter(p=>p.kind==='vacant').slice(0,12);
 for(const p of vacant){p.kind='housing';p.owner='independent'}
  w.advanced.founding={stage:0,starter:starter.id};
 }else{allocate('housing',48,[0,3]);allocate('food',12,[1,0,3]);allocate('retail',8,[1,3]);allocate('supply',8,[2]);allocate('civic',4,[3])}
 for(const id of ['player','city','landlord']){account(w.ledger,id)}
 transfer(w.ledger,0,'external','player',CONFIG.openingPlayer,'opening capital');
 transfer(w.ledger,0,'external','city',500000,'opening capital');
 if(founding){const p=plots.find(p=>p.id===w.advanced.founding .starter) ;transfer(w.ledger,0,'player','city',145000,'starter plot acquisition '+p.id);p.owner='player';w.landBasis[p.id]=145000;}
 const homes=plots.filter(p=>p.kind==='housing');
 for(let i=0;i<(founding?30:CONFIG.households);i++){const id='H'+(i+1),a='wallet:'+id;account(w.ledger,a);transfer(w.ledger,0,'external',a,CONFIG.openingHousehold+Math.floor(nextRandom(w)*60000),'opening savings');w.households.push({id,home:homes[i%homes.length] .id,members:[],account:a,rent:700+Math.floor(nextRandom(w)*300)});}
 const first=['Ada','Ravi','Mina','Amir','Lena','Kai','Nora','Sam','Ira','Jules','Tariq','Yun','Asha','Leo'];
 const last=['Lim','Vale','Tan','Rahman','Khan','Reed','Ng','Stone','Das','Bell'];
 for(let i=0;i<(founding?75:CONFIG.population);i++){const h=w.households[i%w.households.length] ,home=plots.find(p=>p.id===h.home) ;const id='C'+(i+1);h.members.push(id);w.citizens.push({id,name:pick(w,first)+' '+pick(w,last),household:h.id,age:18+Math.floor(nextRandom(w)*48),skill:Math.floor(nextRandom(w)*100),priceSensitivity:0.6+nextRandom(w)*1.2,employer:null,position:{...home.door},path:[],target:home.id,activity:'home',worked:0,satisfaction:75,meals:0,missed:0,ateToday:false,retailToday:false})}
 for(const p of plots.filter(p=>['food','retail','supply'].includes(p.kind))){const sector=p.kind          ,id='B'+(w.businesses.length+1),a='cash:'+id;account(w.ledger,a);transfer(w.ledger,0,'external',a,CONFIG.openingBusiness,'opening capital');const price=sector==='food'?1000+Math.floor(nextRandom(w)*400):sector==='retail'?1600:2200;const cost=sector==='food'?360:sector==='retail'?850:1100;w.businesses.push({id,plot:p.id,name:({food:'Eatery',retail:'Market',supply:'Depot'})[sector]+' '+id,sector,account:a,staff:[],capacity:sector==='supply'?8:sector==='retail'?3:4,stock:20,price,cost,wage:sector==='supply'?3000:2600,revenue:0,expenses:0,sales:0,lost:0,quality:60+Math.floor(nextRandom(w)*35),open:true,dailySales:0,staffTarget:sector==='supply'?8:sector==='retail'?3:4,enabled:true,readyTick:0,advertising:0,advertisingActive:false,finance:newFinance(20*cost),inputs:0,inputValue:0,shipments:[],produced:0,loan:null,retired:false,ownerEarningsBasis:0});transfer(w.ledger,0,a,'external',20*cost,'opening inventory')}
 w.openingExternal=w.ledger.balances.external ;return w;
}

export function createFoundingWorld(seed=2027,offset                         =[0,0]){return createWorld(seed,true,offset)}
