import * as T from 'three';
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js';
                                              
export const MOCAP_KEY='civic-ledger-motion-bank-v1';
                                                       
const armNames=['Spine','Spine1','Spine2','Neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand'].map(b=>s+b))];
const aliases                      ={chest:'Spine1',upperchest:'Spine2',lowerback:'Spine',upperback:'Spine1',lclavicle:'LeftShoulder',rclavicle:'RightShoulder',leftcollar:'LeftShoulder',rightcollar:'RightShoulder',lshoulder:'LeftArm',rshoulder:'RightArm',lhumerus:'LeftArm',rhumerus:'RightArm',lforearm:'LeftForeArm',rforearm:'RightForeArm',lelbow:'LeftForeArm',relbow:'RightForeArm',lwrist:'LeftHand',rwrist:'RightHand',leftupperarm:'LeftArm',rightupperarm:'RightArm',leftlowerarm:'LeftForeArm',rightlowerarm:'RightForeArm'};
function nameFor(s       ){const key=s.toLowerCase().replace(/^mixamorig[:_]?/,'').replace(/[^a-z0-9]/g,'');return armNames.find(n=>n.toLowerCase()===key)??aliases[key]}
export function validMotionClip(v        )                {if(!v||typeof v!=='object')return false;const c=v              ;return c.fps===24&&Array.isArray(c.frames)&&c.frames.length>=13&&c.frames.length<=193&&c.frames.every(f=>!!f&&typeof f==='object'&&Object.keys(f).length>0&&Object.entries(f).every(([name,a])=>armNames.includes(name)&&Array.isArray(a)&&a.length===3&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<=Math.PI)))}
export function parseMocapBVH(text       ,target                       )           {
 if(text.length>2_000_000||!/^\s*HIERARCHY\b/i.test(text)||!text.includes('MOTION'))throw Error('Expected a BVH hierarchy and motion section (max 2 MB)');
 const frames=Number(text.match(/Frames:\s*(\d+)/i)?.[1]),dt=Number(text.match(/Frame Time:\s*([\d.eE+-]+)/i)?.[1]);if(!Number.isFinite(dt)||dt<=0||dt>1||!Number.isInteger(frames)||frames<2||frames>5000||(text.match(/\b(?:ROOT|JOINT)\s+\S+/g)?.length??0)>128)throw Error('Unsupported BVH frame count or hierarchy');
 const {skeleton,clip}=new BVHLoader().parse(text),mapped=new Map                                            ();
 for(const track of clip.tracks){if(!track.name.endsWith('.quaternion'))continue;const raw=track.name.slice(0,-11),name=nameFor(raw),bone=skeleton.bones.find(b=>b.name===raw);if(name&&bone&&target.has(name)&&!mapped.has(name))mapped.set(name,{bone,track})}
 if(mapped.size<3)throw Error('BVH needs at least three recognised upper-body joints');
 const count=Math.min(192,Math.max(12,Math.round(clip.duration*24))),result            =Array.from({length:count+1},()=>({}));
 for(const [name,{bone,track}] of mapped){const t=target.get(name) ,srcChild=bone.children.find(b=>b.position.lengthSq()>.00001),dstChild=t.children.find(b=>b instanceof T.Bone&&b.position.lengthSq()>.00001),align=new T.Quaternion();if(srcChild&&dstChild)align.setFromUnitVectors(srcChild.position.clone().normalize(),dstChild.position.clone().normalize());
  const inv=align.clone().invert(),sample=new T.QuaternionLinearInterpolant(track.times,track.values,4),base=new T.Quaternion().fromArray(sample.evaluate(0)).invert();
  for(let i=0;i<=count;i++){const q=new T.Quaternion().fromArray(sample.evaluate(Math.min(clip.duration,i/24))).multiply(base);q.premultiply(align).multiply(inv).normalize();const blend=Math.max(0,(i-count*.85)/(count*.15));q.slerp(new T.Quaternion(),blend);const e=new T.Euler().setFromQuaternion(q,'XYZ');result[i] [name]=[e.x||0,e.y||0,e.z||0]}
 }
 result[count]=structuredClone(result[0] );const out={fps:24,frames:result};if(!validMotionClip(out))throw Error('Invalid sampled motion');return out
}
let bank                                    ;
function readBank(){if(bank)return bank;bank={};try{const raw=JSON.parse(localStorage.getItem(MOCAP_KEY)??'{}');for(const [k,v] of Object.entries(raw))if(/^[a-z]{3,20}$/.test(k)&&validMotionClip(v))bank[k]=v}catch{}return bank}
export function importedMotion(task       ){return readBank()[task]}
export function setImportedMotion(task       ,clip           ){if(!/^[a-z]{3,20}$/.test(task)||!validMotionClip(clip))throw Error('Invalid motion package');const next={...readBank(),[task]:clip};localStorage.setItem(MOCAP_KEY,JSON.stringify(next));bank=next}
export function removeImportedMotion(task       ){const next={...readBank()};delete next[task];localStorage.setItem(MOCAP_KEY,JSON.stringify(next));bank=next}
