import {validWaterfront,                    } from './waterfront.js';
import {seedHomeCars} from './traffic.js';
                                                   
import {districtDoorCell} from './district.js';
import {roadSet,route} from './navigation.js';
import {parkCapacity,parkOccupancy} from './district-life.js';
                                                                                                                                      
export const streetClock=(w      )=>w.advanced.district?.routines?.seconds??0;
export const localDistance=(a                    ,b                    )=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
/** Initial layout only: move actual nearby households and one local shop into
 * the visible neighbourhood. Their accounts, jobs and stock stay intact. */
export function prepareLivingStart(w      ){
 const d=w.advanced.district ,starter=w.plots.find(p=>p.id===w.advanced.founding .starter) ,active=w.plots.filter(p=>d.active.includes(p.id));
 const free=active.filter(p=>p.kind==='vacant'&&p.owner==='available').sort((a,b)=>localDistance(a,starter)-localDistance(b,starter)||a.id.localeCompare(b.id));
 const swap=(from     ,to     )=>{to.kind=from.kind;to.owner=from.owner;from.kind='vacant';from.owner='available';for(const h of w.households)if(h.home===from.id){h.home=to.id;for(const c of w.citizens.filter(c=>c.household===h.id)){c.position={...to.door};c.target=to.id;c.path=[]}}for(const b of w.businesses)if(b.plot===from.id)b.plot=to.id};
 const houses=w.plots.filter(p=>p.kind==='housing'&&!active.includes(p)).sort((a,b)=>localDistance(a,starter)-localDistance(b,starter));
 for(let i=0;i<2&&free.length>3&&houses.length;i++)swap(houses.shift() ,free.shift() );
 const market=w.plots.find(p=>p.kind==='retail'&&!active.includes(p));if(market&&free.length>2)swap(market,free.shift() );
 const park=free.shift();if(park){park.owner='city';d.parks??={};d.parks[park.id]=[{kind:'tree',x:0,y:0},{kind:'tree',x:5,y:5},{kind:'bench',x:1,y:2},{kind:'bench',x:4,y:3},{kind:'flowers',x:1,y:4},{kind:'flowers',x:4,y:1},{kind:'path',x:2,y:2},{kind:'path',x:3,y:2},{kind:'path',x:2,y:3},{kind:'path',x:3,y:3},{kind:'fountain',x:3,y:4}]}
 return enableStreetLife(w)
}
/** Backwards-compatible opt-in: never change ownership or accounts in loaded saves. */
export function enableStreetLife(w      ){const d=w.advanced.district;if(!d)return w;d.streetLife??={visits:{},next:{}};for(const p of w.plots.filter(p=>d.active.includes(p.id)&&p.owner==='independent'&&p.kind!=='vacant'&&!d.interiors[p.id])){const rotation=3,door=districtDoorCell(rotation);const items=p.kind==='housing'?[{kind:'bed',x:4,y:1},{kind:'sofa',x:4,y:4},{kind:'table',x:2,y:1},{kind:'sink',x:1,y:4},{kind:'wardrobe',x:5,y:0},{kind:'fridge',x:0,y:0},{kind:'plant',x:5,y:5},{kind:'seat',x:2,y:2},{kind:'lamp',x:5,y:4}]:[{kind:'counter',x:1,y:1},{kind:p.kind==='food'?'kitchen':p.kind==='retail'?'shelf':'machine',x:3,y:1},{kind:'seat',x:3,y:4},{kind:'table',x:4,y:4},{kind:'plant',x:5,y:1},{kind:'seat',x:4,y:5},{kind:'fridge',x:0,y:0},{kind:'seat',x:2,y:5},{kind:'table',x:1,y:4},{kind:'register',x:0,y:1}];d.interiors[p.id]={rotation,floor:p.kind==='housing'?'wood':'tile',...(p.kind==='housing'?{walls:['3,0|4,0','3,1|4,1','3,2|4,2'],doors:['3,2|4,2']}:{}),zones:{},items:items.filter(i=>i.x!==door.x||i.y!==door.y).map(i=>({...i,kind:i.kind                                    ,rotation:0}))}}
 seedHomeCars(w);return w
}
export function streetPark(w      ,c        ){const d=w.advanced.district ;return w.plots.filter(p=>d.parks?.[p.id]?.length&&localDistance(p.door,c.position)<=16&&parkOccupancy(w,p.id)<parkCapacity(w,p.id)).sort((a,b)=>localDistance(a.door,c.position)-localDistance(b.door,c.position))[0]}
export function validStreetLife(w      ){const d=w.advanced.district,s=d?.streetLife;if(s===undefined)return true;if(!s||!s.visits||!s.next||Array.isArray(s.visits)||Array.isArray(s.next))return false;return Object.entries(s.visits).every(([id,v])=>w.citizens.some(c=>c.id===id)&&!!v&&!!d?.parks?.[v.park]&&(v.until===null||Number.isSafeInteger(v.until)&&v.until>=0)&&(!v.waterfront||validWaterfront(v.waterfront)&&v.until===v.waterfront.started+2*v.waterfront.travel+v.waterfront.rest))&&Object.entries(s.next).every(([id,n])=>w.citizens.some(c=>c.id===id)&&Number.isSafeInteger(n)&&n>=0)}
