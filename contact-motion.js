import {clamp,smooth} from './motion-direction.js';
/** Interaction coordinates are relative to the actual installed item's centre and actor approach.
 * Geometry is presentation only; the reservation remains the authoritative routine cell. */
export function contactProfile(kind       ,task       ,seconds       ){
 const edge                      ={kitchen:.23,counter:.23,register:.20,shelf:.23,storage:.23,machine:.25,sink:.22,fridge:.23,wardrobe:.22,table:.21};
 const heights                      ={kitchen:.49,counter:.49,register:.52,shelf:.44,storage:.35,machine:.49,sink:.47,fridge:.47,wardrobe:.48,table:.35};
 const phase=(seconds%1.8+1.8)%1.8/1.8,beat=Math.sin(phase*Math.PI*2);
 const p=task==='eat'?smooth((phase-.16)/.28)*(1-smooth((phase-.70)/.25)):0;
 return {edge:edge[kind]??.20,height:heights[kind]??.34,advance:task==='eat'?.10:.12,spread:task==='carry'?.08:.075,lateral:['wash','cook','stir','clean','knead','scan','write','assemble'].includes(task)?.045*beat:0,lift:p*.14+(['teach','diagnose','inspect','scan','assemble'].includes(task)?.055*Math.max(0,beat):0),retract:p*.17+(task==='teach'?.08*Math.max(0,beat):0),active:clamp(phase)};
}
                                                                                      
export function contactTargets(actor                    ,item                    ,kind       ,task       ,seconds       ,envelope                 ){
 const p=contactProfile(kind,task,seconds),dx=item.x-actor.x,dz=item.z-actor.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 if(envelope){const a=envelope.rotation*Math.PI/2,lx=ux*Math.cos(a)-uz*Math.sin(a),lz=ux*Math.sin(a)+uz*Math.cos(a);p.edge=Math.max(.06,Math.min(.30,(Math.abs(lx)*envelope.width+Math.abs(lz)*envelope.depth)/2));const level=['shelf','storage','wardrobe','fridge'].includes(kind)?.55:['machine','register'].includes(kind)?.76:1;p.height=Math.max(.14,Math.min(.65,envelope.height*level+.07))}
 const grip=Math.max(0,d-p.edge),left={x:actor.x+ux*grip-uz*p.spread,y:p.height,z:actor.z+uz*grip+ux*p.spread},right={x:actor.x+ux*(grip-p.retract)+uz*(p.spread+p.lateral),y:p.height+p.lift,z:actor.z+uz*(grip-p.retract)-ux*(p.spread+p.lateral)};
 return {left,right,advance:{x:ux*Math.min(p.advance,Math.max(0,d-p.edge-.21)),z:uz*Math.min(p.advance,Math.max(0,d-p.edge-.21))}};
}
