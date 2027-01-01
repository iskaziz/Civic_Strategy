import {roadVisitors} from './starter-network.js';
import {busLeg} from './production.js';
                                                     
import {route,key,roadSet} from './navigation.js';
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
export function freightVehicles(w      ,visualTick=w.tick,activityFraction=1)                 {
 let cache=transportPaths.get(w);if(!cache){cache=new Map();transportPaths.set(w,cache)}
 const roads=roadSet(w.roads),out                 =[];const firms=new Map(w.businesses.map(b=>[b.id,b])),plots=new Map(w.plots.map(p=>[p.id,p]));
 const door=(id       )                =>{const b=firms.get(id);return b?plots.get(b.plot)?.door:undefined};
 const gateway=(id       )      =>({x:0,y:Math.max(0,w.advanced.regional.cities.findIndex(c=>c.id===id))*25});
 function vehicle(id       ,kind                       ,from       ,to       ,q       ,depart                 ,eta       ){
  if(depart===undefined||eta<=w.tick)return;const a=door(from)??gateway(from),b=door(to)??gateway(to),k=key(a)+':'+key(b);
  let path=cache .get(k);if(!path){path=[a,...route(roads,a,b)];if(cache .size>5000)cache .clear();cache .set(k,path)}
  if(key(path.at(-1) )!==key(b))return;
  const progress=Math.max(0,Math.min(1,(visualTick-depart)/(eta-depart))),i=progress*(path.length-1),p=path[Math.floor(i)] ,n=path[Math.min(path.length-1,Math.ceil(i))] ,f=i-Math.floor(i);
  out.push({id,kind,from,to,quantity:q,eta,path,progress,position:{x:p.x+(n.x-p.x)*f,y:p.y+(n.y-p.y)*f}});
 }
 for(const b of w.businesses.filter(b=>!b.retired))b.shipments.forEach((s,i)=>{const t=s.trip;if(t){const f=Math.max(0,Math.min(1,activityFraction)),prev=t.previousIndex??t.index,a=t.path[prev] ,z=t.path[t.index] ,index=prev+(t.index-prev)*f;out.push({id:'freight:'+t.id,kind:firms.has(s.from)?'local':'import',from:s.from,to:b.id,quantity:s.quantity,eta:s.arriveTick,path:t.path,position:{x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f},progress:index/Math.max(1,t.path.length-1),phase:t.phase})}else vehicle('shipment:'+b.id+':'+s.from+':'+s.departTick+':'+s.arriveTick+':'+s.quantity,firms.has(s.from)?'local':'import',s.from,b.id,s.quantity,s.departTick,s.arriveTick)});
 w.advanced.regional.transit.forEach((s,i)=>{if(firms.has(s.from))vehicle('out:'+s.from+':'+s.to+':'+s.departTick+':'+s.arriveTick+':'+s.quantity,'export',s.from,s.to,s.quantity,s.departTick,s.arriveTick)});
 // Construction deliveries are visualised over the existing four-tick material transit window.
 for(const [id,job] of Object.entries(w.advanced.district?.projects??{})){if(job.fine?.materials){const f=job.fine,plan=f.materials ,p=plots.get(id);if(!p)continue;for(const [i,k] of (['stone','timber','fittings']         ).entries()){const bin=plan[k];if(bin.delivered>=bin.required||k==='stone'&&f.localSupply)continue;const order=k==='fittings'?f.fittingsOrder:undefined,start=order?door(order.supplier):{x:0,y:Math.floor(p.door.y/5)*5},depart=order?.depart??i*f.deliverySeconds,arrival=order?.arrival??(i+1)*f.deliverySeconds;if(!start||f.elapsed<depart)continue;const path=[start,...route(roads,start,p.door)];if(key(path.at(-1) )!==key(p.door))continue;const progress=Math.max(0,Math.min(1,(f.elapsed-1+activityFraction-depart)/(arrival-depart))),index=progress*(path.length-1),a=path[Math.floor(index)] ,b=path[Math.ceil(index)] ,part=index-Math.floor(index);out.push({id:'build:'+id+':'+k,kind:order?'local':'import',from:order?.supplier??'external',to:id,quantity:bin.required-bin.delivered,eta:job.delivery,path,position:{x:a.x+(b.x-a.x)*part,y:a.y+(b.y-a.y)*part},progress,phase:'driving'})}continue}if(job.fine?.localSupply)continue;if(job.fine?job.fine.delivered>=job.required:visualTick>=job.delivery)continue;const p=plots.get(id);if(!p)continue;const end=p.door;const start={x:0,y:Math.floor(end.y/5)*5},k='build:'+id+':'+key(end);let path=cache.get(k);if(!path){path=[start,...route(roads,start,end)];cache.set(k,path)}if(key(path.at(-1) )!==key(end))continue;const progress=job.fine?Math.max(0,Math.min(1,(job.fine.elapsed-(job.fine.delivered?job.fine.deliverySeconds:0))/job.fine.deliverySeconds)):Math.max(0,Math.min(1,(visualTick-(job.started??job.delivery-4))/Math.max(1,job.delivery-(job.started??job.delivery-4)))),index=progress*(path.length-1),a=path[Math.floor(index)] ,b=path[Math.min(path.length-1,Math.ceil(index))] ,f=index-Math.floor(index);out.push({id:'build:'+id,kind:'import',from:'external',to:id,quantity:job.fine?(job.fine.delivered?job.required-job.fine.delivered:Math.ceil(job.required/2)):1,eta:job.delivery,path,position:{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f},progress})}
 for(const [id,job] of Object.entries(w.advanced.district?.maintenance??{})){if(visualTick>=job.arrive)continue;const p=plots.get(id);if(!p)continue;const b=p.door,a={x:0,y:Math.floor(b.y/5)*5},k='maintenance:'+id+':'+key(b);let path=cache.get(k);if(!path){path=[a,...route(roads,a,b)];cache.set(k,path)}if(key(path.at(-1) )!==key(b))continue;const progress=Math.max(0,Math.min(1,(visualTick-job.depart)/(job.arrive-job.depart))),i=progress*(path.length-1),q=path[Math.floor(i)] ,n=path[Math.min(path.length-1,Math.ceil(i))] ,f=i-Math.floor(i);out.push({id:'maintenance:'+id,kind:'maintenance',from:'external',to:id,quantity:1,eta:job.arrive,path,progress,position:{x:q.x+(n.x-q.x)*f,y:q.y+(n.y-q.y)*f}})}
 for(const [j,line] of (w.advanced.district?.lines??[]).entries()){const leg=busLeg(w,line,visualTick);if(!leg)continue;const i=leg.progress*(leg.path.length-1),a=leg.path[Math.floor(i)] ,b=leg.path[Math.min(leg.path.length-1,Math.ceil(i))] ,f=i-Math.floor(i);out.push({id:'scheduled:'+j,kind:'shuttle',from:leg.from,to:leg.to,quantity:Object.values(w.advanced.district?.rides??{}).filter(r=>r.scheduled&&r.from===leg.from&&r.to===leg.to&&r.depart===leg.depart).length,eta:leg.arrive,path:leg.path,progress:leg.progress,position:{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}})}
 for(const [id,o] of Object.entries(w.advanced.district?.operations??{}))if(o.maintenanceUntil!==undefined){const firm=firms.get(id);if(firm)vehicle('technician:'+id,'maintenance','external',id,1,o.maintenanceUntil-6,o.maintenanceUntil)}
 for(const t of Object.values(w.advanced.district?.flow?.returning??{})){const f=Math.max(0,Math.min(1,activityFraction)),prev=t.previousIndex??t.index,a=t.path[prev] ,z=t.path[t.index] ,index=prev+(t.index-prev)*f;out.push({id:t.id,kind:t.kind,from:t.from,to:t.to,quantity:0,eta:w.tick,path:t.path,position:{x:a.x+(z.x-a.x)*f,y:a.y+(z.y-a.y)*f},progress:index/Math.max(1,t.path.length-1),phase:t.parked?'parked':'returning'})}
 return [...out,...roadVisitors(w,activityFraction)];
}
export function freightColour(kind                       ){return kind==='maintenance'?'#b5e5a1':kind==='local'?'#f0ce76':kind==='import'?'#6de2eb':'#ec9be0'}
