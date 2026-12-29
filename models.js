import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {modelData} from './model-data.js';
                                                                                                     
const models=new Map               ();
export let modelRevision=0;
export let modelCount=0;
let pending                        ;
export function loadModels(){if(pending)return pending;const loader=new GLTFLoader();pending=Promise.allSettled(Object.entries(modelData).map(async ([id,raw])=>{const b=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));const gltf=await loader.parseAsync(b.buffer,'');const scene=gltf.scene;scene.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(scene),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());scene.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;if(o.material instanceof T.MeshStandardMaterial){const name=o.material.name.toLowerCase();if(name.includes('leaf'))o.material.color.set(id==='pine'?0x416d4b:0x658c48);if(name.includes('bark'))o.material.color.set(0x825b3e)}}});models.set(id,{scene,animations:gltf.animations,size,centre,minY:bounds.min.y})})).then(()=>{modelCount=models.size;modelRevision++});return pending}
export function propModel(id       ,height       ,maxWidth       ){const m=models.get(id);if(!m)return;const root=new T.Group(),scene=m.scene.clone(true);const s=Math.min(height/Math.max(.001,m.size.y),maxWidth/Math.max(.001,m.size.x,m.size.z));scene.position.sub(new T.Vector3(m.centre.x,m.minY,m.centre.z));root.add(scene);root.scale.setScalar(s);return root}
export function skeletalModel(id       ){const m=models.get(id);if(!m)return;const root=new T.Group(),scene=cloneSkeleton(m.scene);scene.position.sub(new T.Vector3(m.centre.x,m.minY,m.centre.z));root.add(scene);root.scale.setScalar(.64/Math.max(.001,m.size.y));const mixer=new T.AnimationMixer(scene),clips=new Map(m.animations.filter(a=>['walk','idle','crouch'].includes(a.name)).map(a=>[a.name,mixer.clipAction(a)]));let active                            ;return {root,step(name       ,delta       ){const next=clips.get(name)??clips.get('idle');if(next&&next!==active){active?.fadeOut(.18);next.reset().fadeIn(.18).play();active=next}mixer.update(delta)}}}
