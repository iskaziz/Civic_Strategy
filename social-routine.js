                                            
                                                
                                           
import {interiorPath,wallKey} from './living.js';
import {needsFor} from './production.js';
const distance=(a      ,b      )=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function canConverse(a        ,b        ,room             ){
 const edge=wallKey(a.pos,b.pos);
 return a!==b&&a.plot===b.plot&&(a.level??0)===(b.level??0)&&a.role==='resident'&&b.role==='resident'&&!a.exiting&&!b.exiting&&a.stairTo===undefined&&b.stairTo===undefined&&!a.path.length&&!b.path.length&&distance(a.pos,b.pos)===1&&(!(room.walls??[]).includes(edge)||(room.doors??[]).includes(edge));
}
export function conversationPartner(w      ,id       ,r        ,room             ){
 return Object.entries(w.advanced.district?.routines?.people??{}).find(([key,p])=>key===r.partner&&p.partner===id&&p.task==='chat'&&canConverse(r,p,room));
}
export function startConversation(w      ,id       ,r        ,room             ){
 const hour=w.tick%48,needs=needsFor(w,id);if(hour<12||hour>=44||r.role!=='resident'||r.task==='chat'||needs.energy<45||needs.hunger>65||needs.social>=60)return false;
 const peer=Object.entries(w.advanced.district?.routines?.people??{}).find(([key,p])=>key!==id&&canConverse(r,p,room)&&p.task==='idle'&&!p.item&&!p.ready&&needsFor(w,key).energy>=45&&needsFor(w,key).hunger<=65&&needsFor(w,key).social<75);
 if(!peer)return false;for(const [q,key] of [[r,peer[0]],[peer[1],id]]                      ){q.task='chat';q.partner=key;q.remaining=18;q.ready=false;delete q.item;delete q.kind}return true
}
export function finishConversation(w      ,id       ,other       ){
 for(const [a,b] of [[id,other],[other,id]]         ){const n=needsFor(w,a);n.social=Math.min(100,n.social+7);n.friends[b]=Math.min(100,(n.friends[b]??0)+1);n.comfort=Math.min(100,n.comfort+2)}
}

/** Seek a nearby idle household member over real free cells, not teleportation. */
export function conversationApproach(w      ,id       ,r        ,room             ){
 const n=needsFor(w,id),hour=w.tick%48;if(r.role!=='resident'||hour<12||hour>=44||n.social>=60||n.hunger>65||n.energy<45)return;
 const peers=Object.entries(w.advanced.district?.routines?.people??{}).filter(([key,q])=>key!==id&&q.plot===r.plot&&(q.level??0)===(r.level??0)),reserved=new Set(peers.map(([,q])=>{const p=q.path.at(-1)??q.pos;return p.x+','+p.y}));
 for(const [key,q] of peers){if(q.role!=='resident'||q.task!=='idle'||q.exiting||q.path.length||q.remaining<3||q.stairTo!==undefined||needsFor(w,key).social>=75)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const cell={x:q.pos.x+dx ,y:q.pos.y+dy };if(reserved.has(cell.x+','+cell.y)||room.items.some(p=>distance(p,cell)===0)||!canConverse({...r,pos:cell,path:[]},q,room))continue;const route=interiorPath(room,r.pos,cell,reserved);if(route.length>1&&route.length<=Math.min(4,q.remaining))return route.slice(1)}}
}
