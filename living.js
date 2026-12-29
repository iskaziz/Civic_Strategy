                                                         
                                                 
import {includesRoomCell} from './production.js';
import {districtDoorCell} from './district.js';
                                                                                                                               
export function livingNoise(n       ){const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)}
/** Presentation climate is deterministic from the simulation seed and tick. No additional RNG writes. */
export function livingSky(seed       ,tick       )         {
 const hour=((tick%48)+48)%48/2,day=Math.floor(tick/48),window=Math.floor(hour/6),r=livingNoise(seed+day*17+window*71),weather=day===0&&window===1?'Clear':r>.94?'Storm':r>.78?'Rain':r>.58?'Cloudy':'Clear';
 const daylight=Math.max(0,Math.sin((hour-6)*Math.PI/12)),sun=daylight*(weather==='Clear'?1:weather==='Cloudy'?.75:weather==='Rain'?.46:.25);
 return {hour,daylight,sun,weather,wet:weather==='Rain'||weather==='Storm'?1:0,period:hour<5?'Night':hour<8?'Dawn':hour<17?'Daylight':hour<20?'Dusk':'Night'};
}
export function livingRole(c        ,w      ){if(Object.values(w.advanced.district?.projects??{}).some(p=>p.crew.includes(c.id)))return 'Builder';const firm=w.businesses.find(b=>b.id===c.employer);return firm?.sector==='food'?'Hospitality':firm?.sector==='retail'?'Shop assistant':firm?.sector==='supply'?'Technician':'Resident'}
export function livingActivity(c        ,w      ){const car=w.advanced.district?.traffic?.cars[c.id];if(car?.state==='moving')return w.tick<car.start?'Waiting for road clearance':'Driving';if(livingRole(c,w)==='Builder')return c.path.length?'Travelling to site':'Construction';if(w.advanced.district?.rides?.[c.id]?.arrive===undefined&&w.advanced.district?.rides?.[c.id]&&c.path.length)return 'Riding neighbourhood shuttle';if(w.advanced.district?.leisure?.[c.id])return c.path.length?'Walking to park':'Enjoying the park';if(c.activity==='home')return w.tick%48<12||w.tick%48>=44?'Resting':'At home';return ({commute:'Commuting',work:'Working',shop:'Shopping',return:'Returning home',idle:'Out and about'})[c.activity]}
export function wallKey(a      ,b      ){const s=a.x+','+a.y,t=b.x+','+b.y;return s<t?s+'|'+t:t+'|'+s}
export function interiorPath(i                                   ,from      ,to      )        {
 if(!includesRoomCell(i,from.x,from.y)||!includesRoomCell(i,to.x,to.y))return [];
 const occupied=new Set(i.items.map(q=>q.x+','+q.y)),walls=new Set(i.walls??[]),q=[from],prev=new Map                   ([[from.x+','+from.y,null]]);
 while(q.length){const p=q.shift() ,key=p.x+','+p.y;if(p.x===to.x&&p.y===to.y){const out=[p];let parent=prev.get(key);while(parent){out.unshift(parent);parent=prev.get(parent.x+','+parent.y)}return out}
 for(const d of [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}]){const n={x:p.x+d.x,y:p.y+d.y},k=n.x+','+n.y;if(!includesRoomCell(i,n.x,n.y)||occupied.has(k)||prev.has(k)||(walls.has(wallKey(p,n))&&!(i.doors??[]).includes(wallKey(p,n))))continue;prev.set(k,p);q.push(n)}}
 return [];
}
/** Real staff/queued customers are assigned reachable empty cells near functional furniture. */
export function interiorDestinations(w      ,p     ,level=0){const i=w.advanced.district?.interiors[p.id];if(!i)return [];const b=w.businesses.find(b=>b.plot===p.id&&!b.retired),d=w.advanced.district ,door=districtDoorCell(i.rotation),used=new Set        ();
 const ids=b?[...b.staff.filter(id=>w.citizens.some(c=>c.id===id&&c.activity==='work')).map(id=>({id,role:'staff'})),...Object.entries(d.queue).filter(([,q])=>q.firm===b.id).map(([id])=>({id,role:'customer'}))]:w.households.filter(h=>h.home===p.id).flatMap(h=>h.members).filter(id=>w.citizens.some(c=>c.id===id&&c.activity==='home')).map(id=>({id,role:'resident'}));
 const hour=w.tick%48/2;
 const tasks                      ={bed:'sleep',sofa:'sit',seat:'sit',table:'eat',kitchen:'cook',counter:'serve',machine:'work',shelf:'stock',register:'serve',fridge:'stock',sink:'wash',wardrobe:'dress',storage:'stock'};
 const result                                                               =[];
 for(const {id,role} of ids){const n=Number(id.slice(1)),upper=d.upper?.[p.id]??[],usable=upper.map((r,j)=>({r,level:j+1})).filter(v=>v.r.items.some(x=>role==='resident'?['bed','sofa','table','sink'].includes(x.kind):role==='staff'?['storage','machine','shelf'].includes(x.kind):false));const assignment=role==='customer'||!usable.length?0:n%3===0?usable[n%usable.length] .level:0;if(level!==assignment)continue;const type=role==='staff'?(b?.sector==='food'?['kitchen','counter','sink','fridge']:b?.sector==='retail'?['shelf','counter','register','storage']:['machine','counter','storage']):role==='customer'?['counter','table','seat']:hour<6||hour>=22?['bed','sofa']:['sofa','table','seat','sink','wardrobe'];const preferred=type[(n+Math.floor(w.tick/4))%type.length] , candidates=i.items.filter(x=>type.includes(x.kind)).sort((a,b)=>Number(b.kind===preferred)-Number(a.kind===preferred));let found=false;
 for(const item of candidates){const free=[{x:item.x+1,y:item.y},{x:item.x-1,y:item.y},{x:item.x,y:item.y+1},{x:item.x,y:item.y-1}].filter(v=>v.x>=0&&v.x<6&&v.y>=0&&v.y<6&&!used.has(v.x+','+v.y)&&!i.items.some(a=>a.x===v.x&&a.y===v.y)&&(!(i.walls??[]).includes(wallKey(v,item))||(i.doors??[]).includes(wallKey(v,item))));for(const cell of free){const path=interiorPath(i,door,cell);if(path.length){used.add(cell.x+','+cell.y);result.push({id,path,role,task:role==='customer'&&item.kind==='counter'?'queue':tasks[item.kind]??'idle',item:{x:item.x,y:item.y}});found=true;break}}if(found)break}
 if(!found){const free=Array.from({length:36},(_,k)=>({x:k%6,y:Math.floor(k/6)})).filter(v=>!used.has(v.x+','+v.y)&&!i.items.some(a=>a.x===v.x&&a.y===v.y));for(const cell of free){const path=interiorPath(i,door,cell);if(path.length){used.add(cell.x+','+cell.y);result.push({id,path,role,task:'idle'});break}}}}
 return result
}
