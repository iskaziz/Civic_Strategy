/** Non-traversable scenery stays outside all playable plots and existing landmarks.
 * Ground inside the settlement envelope remains exactly level for simulation geometry. */
                                                                            
export function terrainHeight(x       ,z       ,b              ,seed       ){const d=Math.max(0,b.minx-x,x-b.maxx,b.minz-z,z-b.maxz);if(d<=10)return -.04;const ramp=Math.min(1,(d-10)/11),smooth=ramp*ramp*(3-2*ramp),wave=Math.sin(x*.15+seed*.031)*Math.cos(z*.18+seed*.017);return -.04+smooth*(1.8+1.5*wave+.55*Math.sin((x+z)*.24)+.16*Math.sin(x*.43+seed*.02)*Math.cos(z*.39)+.07*Math.sin(x*.91+z*.72))}
export function terrainShade(x       ,z       ,seed       ){return Math.max(0,Math.min(1,.5+.24*Math.sin(x*.41+z*.19+seed*.01)+.17*Math.cos(z*.37-x*.16)+.09*Math.sin(x*.89+z*.61)))}
