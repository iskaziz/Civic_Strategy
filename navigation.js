                                      
export const SIZE=64;
export function key(p      ){return p.y*SIZE+p.x}
export function point(k       )      {return {x:k%SIZE,y:Math.floor(k/SIZE)}}
const topologyCache=new WeakMap                      ();
const pathCache=new WeakMap                                 ();
/** Static topology is immutable during a settlement session. A new array invalidates the cache. */
export function roadSet(roads         ){let set=topologyCache.get(roads);if(!set){set=new Set(roads);topologyCache.set(roads,set);pathCache.set(set,new Map())}return set}
export function route(roads            ,a      ,b      )        {const cache=pathCache.get(roads),id=key(a)+':'+key(b),prior=cache?.get(id);if(prior)return prior.map(p=>({...p}));const result=searchRoads(roads,a,b);if(cache){if(cache.size>=2048)cache.clear();cache.set(id,result.map(p=>({...p})))}return result}
function searchRoads(roads            ,a      ,b      )        {
 const start=key(a),end=key(b);if(start===end)return [];if(!roads.has(start)||!roads.has(end))return [];
 const prev=new Map               ([[start,-1]]),q=[start];
 for(let i=0;i<q.length;i++){const n=q[i] ;if(n===end){const path        =[];for(let j=end;j!==start;j=prev.get(j) )path.push(point(j));return path.reverse()}
 const p=point(n);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx ,y=p.y+dy ,k=y*SIZE+x;if(x>=0&&y>=0&&x<SIZE&&y<SIZE&&roads.has(k)&&!prev.has(k)){prev.set(k,n);q.push(k)}}}
 return [];
}
