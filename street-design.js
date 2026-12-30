                                           
export const ROAD_WIDTH=1.42;
export const LANE_OFFSET=.34;
export const WALK_OFFSET=.94;
export const PAVEMENT_WIDTH=.42;
/** Six logical room cells remain unchanged; world-facing footprint leaves a sidewalk setback. */
export const LOT_MARGIN=.70;
export const LOT_SPAN=4-2*LOT_MARGIN;
export const LOT_CELL=LOT_SPAN/6;
export function parkingPoint(p     ,slot=0)      {
 const angle=p.door.y>=p.y+4?0:p.door.x>=p.x+4?Math.PI/2:p.door.y<p.y?Math.PI:3*Math.PI/2,local=slot===0?-.92:.92;
 return {x:p.x+2+local*Math.cos(angle)+1.87*Math.sin(angle),y:p.y+2-local*Math.sin(angle)+1.87*Math.cos(angle)};
}
export function lanePoint(p      ,d      ,offset=LANE_OFFSET)      {return {x:p.x+.5+d.y*offset,y:p.y+.5-d.x*offset}}
export function lerpPoint(a      ,b      ,f       )      {f=Math.max(0,Math.min(1,f));return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}}
export function streetSegments(plots       ){
 const segments=new Map                                               ();
 for(const p of plots)for(const [x,y,horizontal] of [[p.x-.5,p.y-.5,true],[p.x-.5,p.y+4.5,true],[p.x-.5,p.y-.5,false],[p.x+4.5,p.y-.5,false]]         ){
 segments.set(x+':'+y+':'+horizontal,{x,y,horizontal});
 }
 return [...segments.values()];
}
export function polyforkCharacter(role       ,n       ,age=30){if(age<13)return 'pfChild';if(age<18)return 'pfStudent';if(role==='Nurse')return 'pfNurse';if(role==='Teacher')return 'pfOffice';if(role==='Events staff')return 'pfCommuter';if(role==='Builder')return 'pfBuilder';if(role==='Gatherer'||role==='Technician')return 'pfTechnician';if(role==='Hospitality')return 'pfBarista';if(role==='Shop assistant')return 'pfShopkeeper';return ['pfResident','pfCustomer','pfCommuter','pfOffice','pfStudent'][n%5] }
/** Original map coordinates preserve scenery orientation under camera turns.
 * Three arterial approaches connect the small neighbourhood to the wider map. */
export function streetApproaches(bounds                                                  ){
 const {minx,minz,maxx,maxz}=bounds;
 const x=minx+Math.floor((maxx-minx)/10)*5-.5,y=minz+Math.floor((maxz-minz)/10)*5-.5;
 return [{x:minx-5.5,y,horizontal:true},{x,y:minz-5.5,horizontal:false},{x,y:maxz+.5,horizontal:false}];
}
export function onApproach(x       ,y       ,bounds                                                  ,margin=0){
 return streetApproaches(bounds).some(s=>s.horizontal?x>=s.x-margin&&x<=s.x+5+margin&&Math.abs(y-s.y)<=ROAD_WIDTH/2+margin:y>=s.y-margin&&y<=s.y+5+margin&&Math.abs(x-s.x)<=ROAD_WIDTH/2+margin);
}
