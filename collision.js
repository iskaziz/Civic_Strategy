                                                                                         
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
