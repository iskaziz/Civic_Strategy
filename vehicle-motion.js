import * as T from 'three';
import {restingSuspension,updateSuspension,wheelSteering,               } from './vehicle-dynamics.js';
import {sampleMotion,damp,clamp,boardingPose,                 } from './motion-direction.js';
                                               
                                                                                                                                                                                                                                     
                                                                                                                             
const states=new WeakMap                  (),axisX=new T.Vector3(1,0,0),axisY=new T.Vector3(0,1,0),axisZ=new T.Vector3(0,0,1);
function state(root           ){let s=states.get(root);if(s)return s;root.updateWorldMatrix(true,true);const wheels        =[],steers        =[],doors        =[];root.traverse(o=>{const p={node:o,base:o.quaternion.clone()};if(/^wheel-(fl|fr|rl|rr)$/.test(o.name))wheels.push(p);if(/^steer-(fl|fr)$/.test(o.name))steers.push(p);if(/^(door-fr|door-cab-r|door-rear-l|door-rear-r)$/.test(o.name))doors.push(p)});const body=root.children[0],r=wheels[0]?new T.Box3().setFromObject(wheels[0].node).getSize(new T.Vector3()):null;return (states.set(root,s={wheels,steers,doors,roll:0,steer:0,lean:0,pitch:0,body,bodyBase:body?.quaternion.clone(),door:0,cargo:0,radius:r?clamp(r.y/2,.065,.28):.12,suspension:restingSuspension()}),s)}
/** Grade from front/rear contact samples; bound to the road vehicle's usable articulation. */
export function roadGrade(front       ,rear       ,wheelbase       ){return clamp(Math.atan2(front-rear,Math.max(.1,wheelbase)),-.24,.24)}
export function vehicleSignals(speed       ,previousSpeed       ,turnRate       ,clock       ,conditions                  ={}){
 const lights=(conditions.daylight??1)<.42||!!conditions.wet,active=conditions.active??true,brake=active&&(previousSpeed-speed>.035||speed<.045),pulse=Math.floor(clock*2.2)%2===0,turn=conditions.turnIntent||turnRate;
 return {lights,brake,left:active&&turn>.25&&pulse,right:active&&turn<-.25&&pulse}
}
/** Independent materials keep brakes/indicators on one car from illuminating every other car. */
export function installVehicleLamps(root        ,forward     =-1){
 if(root.getObjectByName('vehicle-lamps'))return;
 root.updateWorldMatrix(true,true);const b=new T.Box3();root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.computeBoundingBox();if(o.geometry.boundingBox)b.union(o.geometry.boundingBox.clone().applyMatrix4(root.matrixWorld.clone().invert().multiply(o.matrixWorld)))}});const size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3()),g=new T.Group();g.name='vehicle-lamps';
 if(!Number.isFinite(size.x+size.y+size.z)||size.z<.1)return;
 // Civic vehicle wrappers face local -Z; lamp positions use actual model bounds.
 const front=forward===-1?b.min.z:b.max.z,rear=forward===-1?b.max.z:b.min.z;for(const side of [-1,1])for(const [name,z,color,w,h] of [['head',front,0xffefbf,.075,.044],['tail',rear,0xc83122,.065,.043],['indicator-front',front,0xffb12f,.045,.03],['indicator-rear',rear,0xffb12f,.045,.03]]         ){
  const m=new T.Mesh(new T.BoxGeometry(w,h,.018),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.05,roughness:.45}));m.name=name+(name.startsWith('indicator')?(side*forward>0?'-left':'-right'):'');m.position.set(center.x+side*size.x*(name.startsWith('indicator')?.45:.30),b.min.y+size.y*.40,z+(z===b.min.z?-.008:.008));g.add(m)
 }
 root.add(g)
}
/** Frame-to-frame odometry, with reset on camera rotations and discontinuities. */
export function animateVehicle(root           ,time       ,motion        ,passenger                             ,loading=false,conditions                  ={}){
 const s=state(root),point=root.getWorldPosition(new T.Vector3());
 const yaw=new T.Euler().setFromQuaternion(root.getWorldQuaternion(new T.Quaternion()),'YXZ').y,previous=s.sample;
 const q=sampleMotion(previous,point,time,yaw,2),dt=previous?clamp(time-previous.time,0,.15):0;s.sample=q;
 if(motion&&dt>0){const forward=conditions.forward??-1,signed=previous?forward*((point.x-previous.point.x)*Math.sin(yaw)+(point.z-previous.point.z)*Math.cos(yaw)):0;s.roll=(s.roll+(signed<0?-1:1)*q.distance/s.radius)%(Math.PI*2);s.steer=damp(s.steer,clamp(-q.turnRate*.19,-.42,.42),dt,9);if(q.reset)s.suspension=restingSuspension();updateSuspension(s.suspension,dt,q.speed,clamp((q.speed-(previous?.speed??0))/Math.max(.015,dt),-3,3),q.turnRate,conditions.grade);s.lean=s.suspension.roll;s.pitch=s.suspension.pitch}
 for(const p of s.wheels)p.node.quaternion.copy(p.base).multiply(new T.Quaternion().setFromAxisAngle(axisX,s.roll));
 for(const p of s.steers)p.node.quaternion.copy(p.base).multiply(new T.Quaternion().setFromAxisAngle(axisY,wheelSteering(s.steer,p.node.name.endsWith('l')?-1:1)));
 if(s.body&&s.bodyBase)s.body.quaternion.copy(s.bodyBase).multiply(new T.Quaternion().setFromAxisAngle(axisX,s.pitch)).multiply(new T.Quaternion().setFromAxisAngle(axisZ,s.lean));
 const target=passenger?boardingPose(passenger.phase,passenger.exit).door:0;s.door=motion&&dt>0?damp(s.door,target,dt,15):target;
 s.cargo=motion&&dt>0?damp(s.cargo,loading?1:0,dt,5):previous?s.cargo:loading?1:0;
 for(const p of s.doors){const rear=p.node.name.startsWith('door-rear');p.node.quaternion.copy(p.base).multiply(new T.Quaternion().setFromAxisAngle(axisY,(rear?s.cargo*1.25*(p.node.name.endsWith('l')?1:-1):-s.door*1.1)))}
 const signals=vehicleSignals(q.speed,previous?.speed??0,q.turnRate*(conditions.forward===1?-1:1),time,conditions),lamps=root.getObjectByName('vehicle-lamps');if(lamps)for(const o of lamps.children){if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))continue;o.material.emissiveIntensity=o.name==='head'?(signals.lights?2.3:.05):o.name==='tail'?(signals.brake?2.6:signals.lights?.65:.05):o.name.endsWith('-left')?(signals.left?2.5:.05):signals.right?2.5:.05}
 return {wheels:s.wheels.length,doors:s.doors.length,speed:q.speed,...signals};
}
export function vehicleSill(root           ){const p=root.worldToLocal((root.getObjectByName('door-fr')??root.getObjectByName('door-cab-r')??root).getWorldPosition(new T.Vector3()));return {x:Math.max(.33,p.x+.09),z:p.z-.12}}
