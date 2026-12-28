                                                     
import {route,key} from './navigation.js';
import {transfer} from './ledger.js';
                                                                   
export function roadDistrict(p      ){return (p.x>=30?1:0)+(p.y>=30?2:0)}
export function roadLevel(w      ,district       ){return w.advanced.transport?.levels[district]??0}
export function roadCost(w      ,district       ){return roadLevel(w,district)===0?90000:140000}
export function roadColour(w      ,p      ,base       ){return [''+base,'#526b70','#477c80'][roadLevel(w,roadDistrict(p))] }
export function transportSpeed(w      ,p      ){return 12+3*roadLevel(w,roadDistrict(p))}
export function freightLevel(w      ,b         ){return roadLevel(w,w.plots.find(p=>p.id===b.plot) .district)}
export function executeTransport(w      ,c                 ){
 if(!Number.isInteger(c.district)||c.district<0||c.district>3||roadLevel(w,c.district)>=2)throw Error('Invalid district or maximum road tier');
 const cost=roadCost(w,c.district);if(!transfer(w.ledger,w.tick,'city','external',cost,'district road infrastructure'))throw Error('Insufficient municipal funds');
 const s=w.advanced.transport??={levels:[0,0,0,0],spending:0};s.levels[c.district] ++;s.spending+=cost;
 return w.districts[c.district]+' road network upgraded to tier '+s.levels[c.district];
}
                                                                                                                                                                   
const transportPaths=new WeakMap                           ();
export function freightVehicles(w      ,visualTick=w.tick)                 {
 let cache=transportPaths.get(w);if(!cache){cache=new Map();transportPaths.set(w,cache)}
 const roads=new Set(w.roads),out                 =[];const firms=new Map(w.businesses.map(b=>[b.id,b])),plots=new Map(w.plots.map(p=>[p.id,p]));
 const door=(id       )                =>{const b=firms.get(id);return b?plots.get(b.plot)?.door:undefined};
 const gateway=(id       )      =>({x:0,y:Math.max(0,w.advanced.regional.cities.findIndex(c=>c.id===id))*25});
 function vehicle(id       ,kind                       ,from       ,to       ,q       ,depart                 ,eta       ){
  if(depart===undefined||eta<=w.tick)return;const a=door(from)??gateway(from),b=door(to)??gateway(to),k=key(a)+':'+key(b);
  let path=cache .get(k);if(!path){path=[a,...route(roads,a,b)];if(cache .size>5000)cache .clear();cache .set(k,path)}
  if(key(path.at(-1) )!==key(b))return;
  const progress=Math.max(0,Math.min(1,(visualTick-depart)/(eta-depart))),i=progress*(path.length-1),p=path[Math.floor(i)] ,n=path[Math.min(path.length-1,Math.ceil(i))] ,f=i-Math.floor(i);
  out.push({id,kind,from,to,quantity:q,eta,path,progress,position:{x:p.x+(n.x-p.x)*f,y:p.y+(n.y-p.y)*f}});
 }
 for(const b of w.businesses.filter(b=>!b.retired))b.shipments.forEach((s,i)=>vehicle(b.id+':'+i,firms.has(s.from)?'local':'import',s.from,b.id,s.quantity,s.departTick,s.arriveTick));
 w.advanced.regional.transit.forEach((s,i)=>{if(firms.has(s.from))vehicle('out:'+i,'export',s.from,s.to,s.quantity,s.departTick,s.arriveTick)});
 return out;
}
export function freightColour(kind                       ){return kind==='local'?'#f0ce76':kind==='import'?'#6de2eb':'#ec9be0'}
