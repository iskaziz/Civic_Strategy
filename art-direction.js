/** Art-only profiles: no changes to simulation clocks, costs or stored state. */
export const saturate=(v       )=>Math.max(0,Math.min(1,v));
export const smooth=(v       )=>{const t=saturate(v);return t*t*(3-2*t)};
export const constructionStage=(p       )=>p<.12?'clearing':p<.30?'foundation':p<.55?'frame':p<.76?'walls':p<.92?'roof':'finishing';
export const constructionFraction=(p       )=>Math.floor(saturate(p)*20);
export function roofProfile(c       ,level       ,gable        ){const eave=1.42+.60*(Math.max(1,level)-1);return {eave,height:eave+.13+(gable?(2.5-Math.abs(c-2.5))*.125:0),pitch:gable?(c<3?.28:-.28):0}}
export function footprintEdges(cells         ){const occupied=new Set(cells);return cells.flatMap(key=>{const [x,y]=key.split(',').map(Number)                   ;return [[0,-1],[1,0],[0,1],[-1,0]].flatMap(([dx,dy],side)=>occupied.has((x+dx )+','+(y+dy ))?[]:[{x,y,dx:dx ,dy:dy ,side}])})}
export function terrainVariation(x       ,z       ,seed       ){const broad=Math.sin(x*.31+z*.12+seed*.01)*Math.cos(z*.23-x*.15);const fine=Math.sin(x*2.7+z*1.2)*Math.cos(z*3.1-x*.9);return {broad,fine}}
