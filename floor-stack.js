                                                
import {productionCells} from './production.js';
export const STOREY_RISE=1.49;
export const floorCells=(room             )=>room.cells??productionCells;
export function footprintSupport(rooms               ,level       ,next         ){
 const below=rooms[level-1],above=rooms[level+1],set=new Set(next);
 if(below&&next.some(k=>!floorCells(below).includes(k)))return 'Upper floors must sit above the floor below';
 if(above&&floorCells(above).some(k=>!set.has(k)))return 'Keep foundations beneath the floor above';
 return '';
}
export function exposedRoof(rooms               ,level       ){
 const above=rooms[level+1]; const occupied=new Set(above?floorCells(above):[]);
 return floorCells(rooms[level] ).filter(k=>!occupied.has(k));
}
export function alignedLandings(rooms               ){return rooms.every(r=>r.rotation===rooms[0]?.rotation)}
