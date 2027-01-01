/** Stage F: read-only presentation bindings for real simulation state. */
import {servicePresentation} from './business-performance.js';
                                           
                                            
                                                         
import {CAMP_PITCH_LOCATIONS} from './camp-layout.js';
export const HOUSE_PALETTES=[{post:0x58766d,flower:0xe6c458,trim:0xe5d7b5},{post:0x895f4b,flower:0xd98588,trim:0xe7c7aa},{post:0x526b85,flower:0xc2a0d8,trim:0xd7e0df},{post:0x88734d,flower:0xe69b62,trim:0xe5d6a3}]         ;
export function houseIdentity(p     ){let h=0;for(const c of p.id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return HOUSE_PALETTES[h%HOUSE_PALETTES.length] }
export function householdScene(w      ,plot       ){const homes=w.households.filter(h=>h.home===plot),ids=new Set(homes.flatMap(h=>h.members)),residents=w.citizens.filter(c=>ids.has(c.id));return {households:homes.length,residents:residents.length,children:residents.filter(c=>c.age<18).length,atHome:residents.filter(c=>c.activity==='home'&&!c.path.length).length}}
export function equipmentScene(w      ,plot       ,level       ,c       ,r       ,kind         ){
 const b=w.businesses.find(b=>b.plot===plot&&!b.retired),people=Object.values(w.advanced.district?.routines?.people??{}).filter(q=>q.plot===plot&&(q.level??0)===level&&q.item?.x===c&&q.item?.y===r&&!q.path.length&&!q.exiting&&q.stairTo===undefined&&q.remaining>0);
 const busy=people.some(q=>q.role==='staff'&&['cook','work','stock','serve','wash'].includes(q.task)),served=people.some(q=>q.role==='customer'&&q.serviceStage==='visiting'),domestic=people.some(q=>q.role==='resident'&&['eat','sleep','sit','wash','dress'].includes(q.task));
 const stocked=!!b&&b.stock>0&&['shelf','storage','counter','register','crate'].includes(kind);
 const batch=!!b&&kind==='kitchen'&&!!b.specialtyOps?.batch;
 const operator=people.find(q=>q.role==='staff'&&['cook','work','stock','serve','wash'].includes(q.task))??people.find(q=>q.role==='customer'&&!!q.serviceStage)??people.find(q=>q.role==='resident');return {busy,served,domestic,stocked,batch,visible:busy||served||domestic||stocked||batch,...servicePresentation(b?.specialty??'housing',kind,operator,b?.specialtyOps?.batch?.stage)};
}
export function campPresentation(ops            ){const camp=ops?.camp,actors=[...(camp?.externalGuests??[]),...(camp?.townGuest?[camp.townGuest]:[])];return {pitches:CAMP_PITCH_LOCATIONS.map((_,i)=>camp?.bookings.find(b=>b.pitch===i&&['reserved','occupied','cleaning'].includes(b.stage))?.stage??'available'),fire:actors.some(a=>a.experience?.kind==='cook'&&a.experience.phase==='active'),picnic:actors.some(a=>a.experience?.kind==='picnic'&&a.experience.phase==='active')}}
