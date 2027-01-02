                                           
                                               
                                            
/** Pair only actual, arrived occupants of the same station and floor, no invented visitor or revenue. */
export function stationPartner(people                       ,id       ,r        ){
 if(!r.item||r.path.length||r.exiting||r.stairTo!==undefined||r.ready||r.remaining<=0)return;
 return Object.entries(people).find(([other,q])=>other!==id&&q.plot===r.plot&&(q.level??0)===(r.level??0)&&!q.path.length&&!q.exiting&&q.stairTo===undefined&&!q.ready&&q.remaining>0&&q.item?.x===r.item .x&&q.item?.y===r.item .y&&q.role!==r.role&&[r.role,q.role].includes('staff')&&[r.role,q.role].includes('customer')&&(r.role==='staff'?['serve','work'].includes(r.task):['serve','work'].includes(q.task))&&!(r.pos.x===q.pos.x&&r.pos.y===q.pos.y));
}
export function residentAgenda(hour       ,energy       ,hunger       ,comfort       ,last       ,child        ,leisure         )           {
 if(hour<6||hour>=22||energy<30)return ['bed','sofa','seat','table'];
 if(hunger>=60)return ['table','fridge','kitchen'];
 if(last==='sleep')return ['wardrobe','sink','table','fridge','sofa'];
 if(last==='dress'||comfort<35)return ['sink','table','sofa','seat'];
 if(last==='wash'&&hour<10)return ['table','fridge','sofa','seat'];
 if(last==='eat')return ['sink',leisure,'seat','wardrobe'];
 if(child)return last==='sit'?['table','sink','wardrobe','sofa','bed']:['sofa','seat','table','sink','bed'];
 return [leisure,leisure==='sofa'?'seat':'sofa','table','sink','wardrobe','bed'];
}
/** Inspector stages derived from real routines, sales and inventory rather than an independent animation timer. */
export function enterpriseWorkflow(w      ,b         ){
 const d=w.advanced.district,people=d?.routines?.people??{},onsite=Object.entries(people).filter(([,r])=>r.plot===b.plot&&!r.exiting),working=onsite.filter(([,r])=>r.role==='staff'&&!r.path.length&&r.remaining>0),customers=onsite.filter(([,r])=>r.role==='customer'),waiting=customers.filter(([,r])=>r.task==='queue'||!!r.path.length).length,pairs=customers.filter(([id,r])=>stationPartner(people,id,r)).length;
 const stage=!b.open?'Closed':b.stock===0&&b.inputs===0?'Awaiting delivery':b.specialtyOps?.batch?.stage==='prepared'?'Preparing batch':b.specialtyOps?.batch?.stage==='baked'?'Ready for sale':pairs?'Serving customer':working.some(([,r])=>r.task==='wash')?'Cleaning equipment':working.some(([,r])=>r.task==='stock')?'Restocking':working.some(([,r])=>r.task==='cook'||r.task==='work')?'Production':waiting?'Customers waiting':'Open';
 return {stage,onsite:onsite.length,working:working.length,waiting,pairs,inputs:b.inputs,stock:b.stock,sales:b.dailySales};
}
