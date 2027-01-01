                                                                                         
/** Bounded same-lane following correction. Opposite lanes are intentionally not
 * displaced. Road cells and junction reservations remain authoritative. */
export function followingOffsets(bodies       ){
 const out=new Map                            ();
 for(const b of bodies){const fx=-Math.sin(b.heading),fz=-Math.cos(b.heading);let back=0;
 for(const a of bodies){if(a.id===b.id||Math.cos(a.heading-b.heading)<.9)continue;const dx=a.x-b.x,dz=a.z-b.z,long=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
 if(side>(a.width+b.width)*.5||long<-.001||long<.001&&a.id>b.id)continue;
 back=Math.max(back,(a.length+b.length)*.5+.07-long)}
 const shift=Math.max(0,Math.min(.45,back));out.set(b.id,{x:b.x-fx*shift,z:b.z-fz*shift});
 }return out;
}

/** Visual crowd spacing within the walk corridor. Bounded correction only along
 * the person's longitudinal axis; it cannot push them sideways into traffic. */
export function pedestrianSpacing(bodies       ){
 return new Map([...followingOffsets(bodies)].map(([id,p])=>{const b=bodies.find(q=>q.id===id) ;const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz),f=d>.16?.16/d:1;return [id,{x:b.x+dx*f,z:b.z+dz*f}]}));
}

/** Stable chain-aware spacing within directional lanes. A spatial index avoids
 * comparing every actor globally. Only a bounded longitudinal correction is
 * applied: road reservations, path endpoints and pedestrian corridors win. */
export function laneSpacing(bodies       ,limit=.45,gap=.07){
 const cells=new Map               (),cell=(x       ,z       )=>Math.floor(x/2)+','+Math.floor(z/2);
 for(const b of bodies){const k=cell(b.x,b.z),bucket=cells.get(k)??[];bucket.push(b);cells.set(k,bucket)}
 const shifts=new Map               ();for(const b of bodies)shifts.set(b.id,0);
 for(let pass=0;pass<3;pass++)for(const b of [...bodies].sort((a,b)=>a.id.localeCompare(b.id))){
  const fx=-Math.sin(b.heading),fz=-Math.cos(b.heading);let need=0;
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)for(const a of cells.get(cell(b.x+x*2,b.z+z*2))??[]){
   if(a.id===b.id||Math.cos(a.heading-b.heading)<.94)continue;
   const dx=a.x-b.x,dz=a.z-b.z,long=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
   if(side>(a.width+b.width)*.5||long<-.001||long<.001&&a.id>b.id)continue;
   need=Math.max(need,(a.length+b.length)*.5+gap-long+(shifts.get(a.id)??0));
  }
  shifts.set(b.id,Math.min(limit,Math.max(0,need)));
 }
 return new Map(bodies.map(b=>{const d=shifts.get(b.id)??0;return [b.id,{x:b.x+Math.sin(b.heading)*d,z:b.z+Math.cos(b.heading)*d}]}))
}
