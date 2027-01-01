/** Real world-scale equivalents, in world units. Adult rig height is 0.64.
 * Preserve source proportions, normalizing imported meshes to fit a single lane. */
export const VEHICLE_TARGETS={car:{width:.57,height:.52,length:1.32},truck:{width:.63,height:.70,length:1.60}}         ;
export function vehicleFit(size                             ,truck        ){const t=truck?VEHICLE_TARGETS.truck:VEHICLE_TARGETS.car;return Math.min(t.width/Math.max(.001,size.x),t.height/Math.max(.001,size.y),t.length/Math.max(.001,size.z))}
