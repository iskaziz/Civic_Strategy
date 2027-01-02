import * as T from 'three';
import {capturedWalkData} from './captured-motion-data.js';
export const capturedWalks=capturedWalkData;
/** Route distance drives gait phase; the capture never moves the simulation root. */
export function strideAdvance(phase       ,distance       ,stride=.37){return ((phase+Math.max(0,Math.min(.65,distance))/stride)%1+1)%1}
export function capturedWalkPose(variant       ,phase       ){
 const bank=capturedWalks[((variant%capturedWalks.length)+capturedWalks.length)%capturedWalks.length] ,p=((phase%1)+1)%1*(bank.frames.length-1),i=Math.floor(p),f=p-i,a=bank.frames[i]                            ,b=bank.frames[i+1]                            ;
 return Object.fromEntries(Object.entries(a).map(([k,v])=>[k,new T.Quaternion().fromArray(v).slerp(new T.Quaternion().fromArray(b[k]??v),f).normalize()]));
}
export function blendCapture(native             ,captured             ,weight       ){const angle=native.angleTo(captured);return native.clone().slerp(captured,Math.min(Math.max(0,Math.min(.65,weight)),angle>.001?.55/angle:1));}
