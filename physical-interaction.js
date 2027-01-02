import * as T from 'three';
/** Shared contact points expressed in the animated equipment's own coordinate system. */
                                                                       
                                                                       
const grips                                   ={
 tray:{ovenload:{left:[-.125,.035,0],right:[.125,.035,0]}},
 stir:{stir:{right:[0,.13,0]}},
 scan:{scan:{right:[0,.035,.02]},checkout:{right:[0,.035,.02]}},
 press:{assemble:{right:[.07,.04,0]},inspect:{right:[.07,.04,0]}},
 water:{clean:{left:[-.035,-.045,0],right:[.035,-.045,0]},wipe:{right:[.035,-.045,0]}},
 page:{write:{right:[.035,.03,.015]},teach:{right:[.035,.03,.015]}},
 linen:{tidy:{left:[-.06,.045,0],right:[.06,.045,0]},bedmake:{left:[-.06,.045,0],right:[.06,.045,0]}},
 fridge:{openfridge:{right:[.035,.05,0]}},
 crate:{shelfplace:{left:[-.075,.025,0],right:[.075,.025,0]}},
};
export function gripOffsets(effect       ,action       ){return grips[effect]?.[action]}
export function stationGripTargets(mechanism           ,effect       ,action       ,fallback                      ){
 const profile=gripOffsets(effect,action);if(!profile)return fallback;
 mechanism.updateWorldMatrix(true,false);
 return [profile.left?mechanism.localToWorld(new T.Vector3(...profile.left)):fallback[0],profile.right?mechanism.localToWorld(new T.Vector3(...profile.right)):fallback[1]]                         ;
}
/** Analytic two-bone geometry: retain current bend plane; clamp impossible reach. */
export function twoBoneTarget(origin          ,mid          ,end          ,goal          ,pole           ){
 const a=origin.distanceTo(mid),b=mid.distanceTo(end),direction=goal.clone().sub(origin);if(a<1e-5||b<1e-5||direction.lengthSq()<1e-10)return;
 const length=Math.max(Math.abs(a-b)+.0001,Math.min(a+b-.0001,direction.length()));direction.normalize();
 const bend=(pole??mid).clone().sub(origin);bend.addScaledVector(direction,-bend.dot(direction));
 if(bend.lengthSq()<1e-8){bend.set(0,-1,0).addScaledVector(direction,direction.y);if(bend.lengthSq()<1e-8)bend.set(1,0,0).addScaledVector(direction,-direction.x)}
 bend.normalize();const along=(a*a-b*b+length*length)/(2*length),offset=Math.sqrt(Math.max(0,a*a-along*along));
 return {mid:origin.clone().addScaledVector(direction,along).addScaledVector(bend,offset),end:origin.clone().addScaledVector(direction,length)};
}
export function aimJoint(joint           ,child           ,target          ,weight=1){
 joint.updateWorldMatrix(true,true);const origin=joint.getWorldPosition(new T.Vector3()),a=child.getWorldPosition(new T.Vector3()).sub(origin),b=target.clone().sub(origin);if(a.lengthSq()<1e-9||b.lengthSq()<1e-9)return;
 const delta=new T.Quaternion().setFromUnitVectors(a.normalize(),b.normalize()),world=joint.getWorldQuaternion(new T.Quaternion()),parent=joint.parent?.getWorldQuaternion(new T.Quaternion())??new T.Quaternion();
 const q=parent.invert().multiply(delta.multiply(world));joint.quaternion.slerp(q,weight);joint.updateWorldMatrix(false,true)
}
export function solveTwoBone(upper           ,lower           ,end           ,target          ,pole           ,weight=1){
 const pose=twoBoneTarget(upper.getWorldPosition(new T.Vector3()),lower.getWorldPosition(new T.Vector3()),end.getWorldPosition(new T.Vector3()),target,pole);if(!pose)return false;
 aimJoint(upper,lower,pose.mid,weight);aimJoint(lower,end,pose.end,weight);return true
}
