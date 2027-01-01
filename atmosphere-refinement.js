import * as T from 'three';
                                                     

                                                          
export const reflectionBudget=(quality       ,width       ,height       )=>quality==='low'?{width:0,height:0,interval:Infinity}:{width:Math.max(96,Math.min(512,Math.round(width*.45))),height:Math.max(96,Math.min(512,Math.round(height*.45))),interval:quality==='high'?.18:.32};
export const puddleAmount=(wet       )=>Math.max(0,Math.min(1,(wet-.30)/.7));
export const atmosphereUniforms={
 reflectionMap:{value:null                  }, reflectionMatrix:{value:new T.Matrix4()}, reflectionEnabled:{value:0},
 weatherClock:{value:0}, wetness:{value:0}, rainfall:{value:0}, cloudCover:{value:0}, hazeAmount:{value:0}, atmosphereSky:{value:new T.Color()}, sunDir:{value:new T.Vector3(0,1,0)}
};
export function updateAtmosphereUniforms(a           ,seconds       ){
 atmosphereUniforms.weatherClock.value=seconds;atmosphereUniforms.wetness.value=puddleAmount(a.groundWet);
 atmosphereUniforms.rainfall.value=a.rain;atmosphereUniforms.cloudCover.value=a.cloud;atmosphereUniforms.hazeAmount.value=a.fog;
 atmosphereUniforms.atmosphereSky.value.setRGB(...a.skyColour);atmosphereUniforms.sunDir.value.set(...a.direction).normalize();
}
/** One low-resolution reflected scene, captured on demand and reused between frames.
 * Clipping removes below-water geometry. Both nearest planar surfaces share the
 * reference level; the campground stream's non-planar portions use analytic water. */
export class SceneReflection {
         target                          =null;         camera=new T.OrthographicCamera();        signature='';        last=-Infinity;        wall=-Infinity;captures=0;failed=false;
         plane=new T.Plane(new T.Vector3(0,1,0),.05);
 invalidate(){this.signature='';this.last=-Infinity;this.wall=-Infinity}
 render(renderer                ,scene        ,camera                     ,quality       ,width       ,height       ,seconds       ,excluded             ,level=-.05,climateKey=0){
  const b=reflectionBudget(quality,width,height);if(!b.width||this.failed){atmosphereUniforms.reflectionEnabled.value=0;return false}
  const signature=[camera.position.x,camera.position.y,camera.position.z,camera.left,camera.right,camera.top,camera.bottom,camera.quaternion.x,camera.quaternion.y,camera.quaternion.z,camera.quaternion.w,level,b.width,b.height,climateKey].map(v=>v.toFixed(3)).join(',');
  if(signature===this.signature&&seconds>=this.last&&seconds-this.last<b.interval){atmosphereUniforms.reflectionEnabled.value=1;return false}
  if(this.target&&performance.now()-this.wall<120&&seconds!==this.last&&Math.abs(seconds-this.last)<b.interval){atmosphereUniforms.reflectionEnabled.value=1;return false}
  if(!this.target){this.target=new T.WebGLRenderTarget(b.width,b.height,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});this.target.texture.generateMipmaps=false;}else if(this.target.width!==b.width||this.target.height!==b.height)this.target.setSize(b.width,b.height);
  this.camera.copy(camera,false);const direction=camera.getWorldDirection(new T.Vector3());this.camera.position.y=2*level-camera.position.y;direction.y=-direction.y;this.camera.up.set(0,-1,0);this.camera.lookAt(this.camera.position.clone().add(direction));this.camera.updateMatrixWorld(true);
  this.plane.constant=-level+.025;const savedTarget=renderer.getRenderTarget(),savedClips=renderer.clippingPlanes,savedShadows=renderer.shadowMap.autoUpdate,savedVisibility=excluded.map(o=>o.visible);
  try{atmosphereUniforms.reflectionEnabled.value=0;atmosphereUniforms.reflectionMap.value=null;excluded.forEach(o=>o.visible=false);renderer.clippingPlanes=[this.plane];renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(this.target);renderer.clear();renderer.render(scene,this.camera);
   atmosphereUniforms.reflectionMap.value=this.target.texture;atmosphereUniforms.reflectionMatrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(this.camera.projectionMatrix).multiply(this.camera.matrixWorldInverse);atmosphereUniforms.reflectionEnabled.value=1;this.signature=signature;this.last=seconds;this.wall=performance.now();this.captures++;return true
  }catch(e){this.failed=true;atmosphereUniforms.reflectionEnabled.value=0;atmosphereUniforms.reflectionMap.value=null;console.warn("Scene reflection disabled",e);return false}finally{excluded.forEach((o,i)=>o.visible=savedVisibility[i] );renderer.clippingPlanes=savedClips;renderer.shadowMap.autoUpdate=savedShadows;renderer.setRenderTarget(savedTarget)}
 }
}
/** Original mesh triangles indexed by horizontal bounds. No per-frame full-scene raycast. */
export class RainSurfaceIndex{
         grid=new Map                 ();        ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));        count=0;
 reset(){this.grid.clear();this.count=0}
 get size(){return this.count}
 add(source       ){
  if(!source.geometry.attributes.position||source instanceof T.InstancedMesh)return;
  if(!source.geometry.boundingBox)source.geometry.computeBoundingBox();if(!source.geometry.boundingBox)return;
  const b=source.geometry.boundingBox.clone().applyMatrix4(source.matrixWorld),s=b.getSize(new T.Vector3());if(s.x<.12||s.z<.12||s.x>15||s.z>15||b.max.y<.15)return;
  const mesh=new T.Mesh(source.geometry,source.material);mesh.matrixAutoUpdate=false;mesh.matrixWorld.copy(source.matrixWorld);this.count++;
  for(let x=Math.floor(b.min.x);x<=Math.floor(b.max.x);x++)for(let z=Math.floor(b.min.z);z<=Math.floor(b.max.z);z++){const k=x+','+z,items=this.grid.get(k)??[];items.push(mesh);this.grid.set(k,items)}
 }
 height(x       ,z       ,base       ){const items=this.grid.get(Math.floor(x)+','+Math.floor(z));if(!items)return base;this.ray.set(new T.Vector3(x,35,z),new T.Vector3(0,-1,0));this.ray.far=Math.max(0,35-base);const hit=this.ray.intersectObjects(items,false)[0];return hit?Math.max(base,hit.point.y):base}
}
const installed=new WeakSet            ();
/** Cheap analytic height-integrated mist and soft moving cloud shadows. */
export function installAtmosphereMaterial(m                       ,road=false){
 if(installed.has(m))return;installed.add(m);const prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey();
 m.onBeforeCompile=(shader,renderer)=>{prev.call(m,shader,renderer);Object.assign(shader.uniforms,atmosphereUniforms);
 shader.vertexShader='varying vec3 atmWorld;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 atmp=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 atmp=instanceMatrix*atmp;
 #endif
 atmWorld=(modelMatrix*atmp).xyz;`);
 shader.fragmentShader=`varying vec3 atmWorld;uniform float weatherClock,wetness,rainfall,cloudCover,hazeAmount,reflectionEnabled;uniform vec3 atmosphereSky,sunDir;uniform sampler2D reflectionMap;uniform mat4 reflectionMatrix;
 float atmCloud(vec2 p){p+=vec2(weatherClock*.11,weatherClock*.06);return smoothstep(-.35,.8,sin(p.x*.15+sin(p.y*.12))+sin(p.y*.19+p.x*.07)*.7);}
 float puddle(vec2 p){float n=sin(p.x*5.3+sin(p.y*4.1))*sin(p.y*6.7+sin(p.x*2.9));return smoothstep(.68-wetness*.65,.87-wetness*.5,n)*wetness;}
 `+shader.fragmentShader;
 if(road)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.17,puddle(atmWorld.xz));');
 shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
 float cloudShadow=atmCloud(atmWorld.xz+sunDir.xz*8.0)*smoothstep(.16,.95,cloudCover)*.24;
 gl_FragColor.rgb*=1.0-cloudShadow;
 ${road?`float pool=puddle(atmWorld.xz);vec4 rp=reflectionMatrix*vec4(atmWorld,1.0);vec2 uv=rp.xy/rp.w;float valid=step(0.0,uv.x)*step(0.0,uv.y)*step(uv.x,1.0)*step(uv.y,1.0);vec3 poolColour=mix(atmosphereSky,texture2D(reflectionMap,clamp(uv,0.0,1.0)).rgb,reflectionEnabled*valid*.72);float ring=sin(length(fract(atmWorld.xz*2.0)-.5)*26.0-weatherClock*5.0);gl_FragColor.rgb=mix(gl_FragColor.rgb*.82,poolColour+max(0.0,ring)*rainfall*.035,pool*.40);`:''}
 float heightMist=1.0-exp(-hazeAmount*4.0*exp(-max(atmWorld.y,0.0)*.55));gl_FragColor.rgb=mix(gl_FragColor.rgb,atmosphereSky,heightMist*.46);
 #include <tonemapping_fragment>`);};
 m.customProgramCacheKey=()=>prevKey+'-atmosphere240-'+Number(road);m.needsUpdate=true;
}
