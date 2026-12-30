                                           
import {SIZE} from './navigation.js';
export const DEFAULT_PITCH=30;
export const MIN_PITCH=23,MAX_PITCH=65;
export const clampPitch=(degrees       )=>Math.max(MIN_PITCH,Math.min(MAX_PITCH,degrees));
export function groundProject(x       ,y       ,pitch=DEFAULT_PITCH)      {return {x:SIZE/2+(x-y)*.47,y:5.2+(x+y)*.47*Math.sin(pitch*Math.PI/180)}}
export function groundUnproject(x       ,y       ,pitch=DEFAULT_PITCH)      {const a=(x-SIZE/2)/.47,b=(y-5.2)/(.47*Math.sin(pitch*Math.PI/180));return {x:(a+b)/2,y:(b-a)/2}}
export function minimapBounds(plots                     ){const x=Math.min(...plots.map(p=>p.x))-2,y=Math.min(...plots.map(p=>p.y))-2,maxX=Math.max(...plots.map(p=>p.x))+6,maxY=Math.max(...plots.map(p=>p.y))+6;return {x,y,size:Math.max(maxX-x,maxY-y)}}
export function minimapPoint(p      ,b                                ,side       )      {return {x:(p.x-b.x)*side/b.size,y:(p.y-b.y)*side/b.size}}
export function minimapWorld(p      ,b                                ,side       )      {return {x:b.x+p.x*b.size/side,y:b.y+p.y*b.size/side}}
