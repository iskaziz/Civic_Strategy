import * as T from 'three';
/** Estimate the palm anchor from the actual model's hand-weighted vertices in bind pose. */
const cache=new Map                                 ();
export function modelGripSockets(id       ,scene           ,bones                       ){
 let profile=cache.get(id);scene.updateWorldMatrix(true,true);
 if(!profile){profile={};for(const side of ['Left','Right']){const hand=bones.get(side+'Hand');if(!hand)continue;const samples            =[];
  scene.traverse(o=>{if(!(o instanceof T.SkinnedMesh))return;const joint=o.skeleton.bones.indexOf(hand          );if(joint<0)return;const a=o.geometry.getAttribute('skinIndex'),b=o.geometry.getAttribute('skinWeight'),p=o.geometry.getAttribute('position');if(!a||!b||!p)return;
   const v=new T.Vector3();for(let i=0;i<p.count;i++){let weight=0;for(let j=0;j<4;j++)if(a.getComponent(i,j)===joint)weight+=b.getComponent(i,j);if(weight<.55)continue;o.getVertexPosition(i,v);samples.push(hand.worldToLocal(o.localToWorld(v.clone())))}
  });
  const cap=Math.max(.02,hand.position.length()*.65),median=(axis            )=>{const nums=samples.map(v=>v[axis]).filter(Number.isFinite).sort((a,b)=>a-b);return nums[Math.floor(nums.length/2)]??0};const pos=samples.length?new T.Vector3(median('x'),median('y'),median('z')):new T.Vector3(Math.sign(hand.position.x||1)*cap*.35,0,0);
  if(pos.length()>cap)pos.setLength(cap);profile[side]=pos;
 }cache.set(id,profile)}
 const result=new Map                   ();for(const side of ['Left','Right']){const hand=bones.get(side+'Hand'),offset=profile[side];if(!hand||!offset)continue;const socket=new T.Object3D();socket.name='civic-'+side.toLowerCase()+'-palm';socket.position.copy(offset);hand.add(socket);result.set(side,socket)}return result;
}
