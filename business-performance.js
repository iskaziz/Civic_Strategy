                                           
                                            
/** Simulation task stays authoritative; art/animation gets a specialised vocabulary. */
export function businessMotion(spec       ,task       ,kind          ,role        ,stage        ,batch        ){
 if(role==='customer'&&stage){if(spec==='clinic'&&kind==='table')return 'listen';if(spec==='school'&&kind==='table')return 'write';if(spec==='supermarket'&&kind==='shelf')return 'inspect';if(spec==='restaurant'&&kind==='table')return 'eat';return task}
 if(role==='resident'){if(task==='sit'&&kind==='sofa')return 'read';if(task==='dress')return 'fold';if(task==='wash')return 'wipe'}
 if(role!=='staff')return task;
 if(task==='stock'&&kind==='fridge')return 'openfridge';
 if(task==='stock'&&['storage','crate'].includes(kind??''))return 'shelfplace';
 if(spec==='bakery'&&task==='cook'&&batch==='prepared')return 'ovenload';
 if(spec==='restaurant'&&task==='serve'&&batch==='baked')return 'plate';
 if(spec==='bakery'&&task==='serve'&&batch==='baked')return 'bag';
 if(spec==='supermarket'&&task==='stock'&&kind==='shelf')return 'restock';
 if(spec==='bakery'&&kind==='kitchen'&&task==='cook')return 'knead';
 if(spec==='restaurant'&&kind==='kitchen'&&task==='cook')return 'stir';
 if(kind==='sink'&&task==='wash')return 'clean';
 if((spec==='supermarket'||spec==='retail')&&['counter','register'].includes(kind??'')&&task==='serve')return 'scan';
 if(spec==='clinic'&&task==='work'&&['bed','table'].includes(kind??''))return 'diagnose';
 if(spec==='school'&&task==='work'&&kind==='table')return 'teach';
 if(spec==='factory'&&task==='work'&&kind==='machine')return 'assemble';
 if(spec==='farm'&&task==='work'&&kind==='machine')return 'inspect';
 if(spec==='hotel'&&task==='work'&&kind==='bed')return 'tidy';
 return task;
}
export function serviceWorkStation(spec                 ,kind         ){return spec==='clinic'&&(kind==='bed'||kind==='table')||spec==='school'&&kind==='table'||spec==='restaurant'&&kind==='table'||spec==='hotel'&&kind==='bed'}
export function servicePresentation(spec       ,kind         ,r         ,batch        ){
 const action=r?businessMotion(spec,r.task,kind,r.role,r.serviceStage,batch):'idle',phase=r?((r.remaining%6)+6)%6/6:0;
 const wave=Math.sin((1-phase)*Math.PI*2)*.5+.5;
 return {action,active:!!r,phase,wave,oven:spec==='bakery'&&kind==='kitchen'&&batch==='prepared',visitActive:r?.role==='customer'&&r.serviceStage==='visiting'};
}

/** Side chairs are only installed along the item's local X axis. */
export function tableChairSide(actor                    ,item                                    ){const a=item.rotation*Math.PI/2,dx=actor.x-item.x,dy=actor.y-item.y,lx=dx*Math.cos(a)-dy*Math.sin(a),lz=dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(lx)>Math.abs(lz)?Math.sign(lx):0}
