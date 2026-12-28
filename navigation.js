                                      
export const SIZE=64;
export function key(p      ){return p.y*SIZE+p.x}
export function point(k       )      {return {x:k%SIZE,y:Math.floor(k/SIZE)}}
export function route(roads            ,a      ,b      )        {
 const start=key(a),end=key(b);if(start===end)return [];if(!roads.has(start)||!roads.has(end))return [];
 const prev=new Map               ([[start,-1]]),q=[start];
 for(let i=0;i<q.length;i++){const n=q[i] ;if(n===end){const path        =[];for(let j=end;j!==start;j=prev.get(j) )path.push(point(j));return path.reverse()}
 const p=point(n);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx ,y=p.y+dy ,k=y*SIZE+x;if(x>=0&&y>=0&&x<SIZE&&y<SIZE&&roads.has(k)&&!prev.has(k)){prev.set(k,n);q.push(k)}}}
 return [];
}
