                                                            
import {livingNoise} from './living.js';
import {BUILD_RULES} from './player.js';

                                                                                                                                                                                     
export function residentErrand(w      ,c        ){
 const d=w.advanced.district,n=d?.needs?.[c.id],t=w.tick%48;
 // Preserve the opening tutorial routine; after the first charter the district becomes less synchronous.
 return !!(d&&(w.advanced.founding?.stage??0)>=1&&n&&!c.employer&&c.activity==='home'&&!c.path.length&&!c.ateToday&&n.hunger>=55&&t===20+Math.floor(livingNoise(w.seed+Number(c.id.slice(1))*31+Math.floor(w.tick/48)*73)*10));
}
export function parkCapacity(w      ,id       ){const tiles=w.advanced.district?.parks?.[id]??[];return Math.min(12,Math.max(2,tiles.filter(t=>t.kind==='bench'||t.kind==='picnic').length*2+tiles.filter(t=>t.kind==='path').length+2))}
export function parkOccupancy(w      ,id       ){return Object.values(w.advanced.district?.leisure??{}).filter(x=>x===id).length}
export function isDistrictRival(w      ,b         ){return b.name.startsWith('Rival ')&&!b.retired&&w.plots.some(p=>p.id===b.plot&&p.owner==='independent')}
/** Every decision uses existing business accounts and real sales; spending remains in Engine procurement. */
export function rivalReview(w      ){const d=w.advanced.district;if(!d||w.tick===0||w.tick%48!==0||d.replay?.rivals===false)return;
 const day=Math.floor(w.tick/48),interval=d.replay?.difficulty==='hard'?1:d.replay?.difficulty==='relaxed'?3:2;
 if(day%interval!==0)return;d.rivalStrategies??={};
 for(const b of w.businesses.filter(b=>isDistrictRival(w,b)&&b.readyTick<=w.tick)){
  const old=d.rivalStrategies[b.id],rule=BUILD_RULES[b.sector],cash=w.ledger.balances[b.account]??0,units=Math.max(0,b.sales-(old?.sales??0)),staff=Math.max(1,b.staff.length),salesPerDay=units/(old?Math.max(1,day-old.day):interval);
  const peers=w.businesses.filter(x=>x.id!==b.id&&x.sector===b.sector&&!x.retired&&x.open),market=peers.length?Math.round(peers.reduce((sum,x)=>sum+x.price,0)/peers.length):rule.price;
  const floor=Math.max(Math.ceil(b.cost*1.35),Math.floor(rule.price*.7)),ceiling=Math.max(floor,Math.round(rule.price*1.35));
  let reason                        ='Maintain offer';
  if(cash<b.wage*staff*5){b.advertising=0;b.wage=Math.max(rule.wage,Math.round(b.wage*.97));reason='Protect cash'}
  else if(b.staff.length<b.staffTarget&&cash>b.wage*staff*10){b.wage=Math.min(Math.round(rule.wage*1.2),b.wage+100);reason='Recruit staff'}
  else if(salesPerDay<staff*3){b.price=Math.max(floor,Math.min(b.price-25,market-20));b.advertising=Math.min(1500,Math.floor(cash/100));reason='Value pricing'}
  else if(salesPerDay>staff*8){b.price=Math.min(ceiling,b.price+25);b.advertising=0;reason='Meet demand'}
  else b.advertising=Math.min(b.advertising,Math.floor(cash/100));
  b.price=Math.min(ceiling,Math.max(floor,b.price));
  d.rivalStrategies[b.id]={day,sales:b.sales,price:b.price,wage:b.wage,advertising:b.advertising,reason};
  if(!old||old.reason!==reason){w.events.push({tick:w.tick,kind:'district',message:b.name+': '+reason});if(w.events.length>300)w.events.shift()}
 }
 for(const id of Object.keys(d.rivalStrategies))if(!w.businesses.some(b=>b.id===id&&isDistrictRival(w,b)))delete d.rivalStrategies[id];
}
export function rivalValid(w      ){const records=w.advanced.district?.rivalStrategies;if(records===undefined)return true;if(!records||typeof records!=='object'||Array.isArray(records))return false;
 return Object.entries(records).every(([id,r])=>w.businesses.some(b=>b.id===id)&&!!r&&Number.isInteger(r.day)&&r.day>=0&&r.day<=Math.floor(w.tick/48)&&[r.sales,r.price,r.wage,r.advertising].every(n=>Number.isSafeInteger(n)&&n>=0)&&['Value pricing','Meet demand','Recruit staff','Protect cash','Maintain offer'].includes(r.reason))
}
                                                                            
export const FACADES              =['heritage','garden','modern','brickworks','artdeco'];
export function facadeStyle(p     ){const n=Number(p.id.slice(1))||0;return ['heritage','garden','modern'][n%3]                                }
export function entranceRotation(p     ){return p.door.y>=p.y+4?0:p.door.x>=p.x+4?1:p.door.y<p.y?2:3}

export function facadeValid(w      ){const d=w.advanced.district,f=d?.facades;if(f===undefined)return true;return !!f&&typeof f==='object'&&!Array.isArray(f)&&Object.entries(f).every(([id,style])=>FACADES.includes(style)&&d.active.includes(id)&&w.plots.some(p=>p.id===id&&p.kind!=='vacant'))}
export function parkSeat(w      ,citizen       ,plot       ){const d=w.advanced.district,tiles=d?.parks?.[plot]??[],ids=Object.entries(d?.leisure??{}).filter(([,id])=>id===plot).map(([id])=>id).sort(),index=ids.indexOf(citizen);if(index<0)return null;const benches=tiles.filter(t=>t.kind==='bench'||t.kind==='picnic');if(index<benches.length*2){const t=benches[Math.floor(index/2)] ;return {x:t.x,y:t.y,offset:t.kind==='picnic'?0:index%2?0.11:-0.11,seated:true,...(t.kind==='picnic'?{offsetZ:index%2?.19:-.19,heading:index%2?Math.PI:0}:{})}}const paths=tiles.filter(t=>t.kind==='path');if(paths.length){const t=paths[(index-benches.length*2)%paths.length] ;return {x:t.x,y:t.y,offset:0,seated:false}}return null}
/** Task-specific authored pose curves for the original procedural characters. */
export function taskPose(task       ,phase       ,side       ){const p=phase+side*.55,s=Math.sin(p),c=Math.cos(p);
 switch(task){
 case 'gather':return {shoulder:side===1?-.74+s*.64:-.34,elbow:side===1?-.55+c*.28:-.40};
 case 'carry':return {shoulder:-.75,elbow:-1.1};
 case 'unload':return {shoulder:-.9+s*.35,elbow:-.9+c*.2};
 case 'cook':return {shoulder:-.78+s*.30,elbow:-.94+c*.33};
 case 'serve':return {shoulder:-1.02+s*.12,elbow:-.75+c*.12};
 case 'stock':return {shoulder:-.98+s*.16,elbow:-1.15+c*.18};
 case 'wash':return {shoulder:-.67+s*.18,elbow:-1.10+c*.23};
 case 'eat':return {shoulder:-.55+s*.45,elbow:-1.05+c*.40};
 case 'dress':return {shoulder:-.62+s*.35,elbow:-.75+c*.28};
 case 'work':return {shoulder:-.92+s*.22,elbow:-.9+c*.14};
 case 'build':return {shoulder:side===1?-.75+s*.65:-.30,elbow:side===1?-.75+c*.32:-.24};
 default:return {shoulder:0,elbow:-.12};
 }
}
