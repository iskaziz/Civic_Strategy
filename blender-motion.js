import {importedMotion} from './mocap-import.js';
import {blenderMotionData} from './blender-motion-data.js';
import {activityPose,              } from './character.js';
export const bakedTasks=Object.keys(blenderMotionData);
export function sampleBlenderPose(task       ,time       ,weight=1)          {
 const clip=importedMotion(task)??blenderMotionData[task];if(!clip)return activityPose(task,time,weight);
 const duration=clip.frames.length-1,frame=((time*clip.fps%duration)+duration)%duration,i=Math.floor(frame),f=frame-i,a=clip.frames[i] ,b=clip.frames[i+1] ,out          ={};
 for(const [name,v] of Object.entries(a)){const next=b[name]??v;out[name]=[0,1,2].map(j=>(v[j] +(next[j] -v[j] )*f)*weight)                          }
 return out;
}
