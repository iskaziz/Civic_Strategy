import {LOT_MARGIN,LOT_SPAN,LOT_CELL} from './street-design.js';
import {retreatBounds} from './samasihat.js';
import {networkEdges,networkVisible} from './starter-network.js';
import {waterfrontPose} from './waterfront.js';
import {waterfrontTrail} from './scenery.js';
import {localRoadEdges} from './settlement-design.js';
import {ROAD_WIDTH,streetSegments,streetApproaches,onApproach,LANE_OFFSET} from './street-design.js';
import {sceneryLayout,scenicPoint,scenicBounds,sceneryProps,riverCentre,riverWidth,waterDistance} from './scenery.js';
import {resourceSite,resourceCapacity,canGather} from './flow.js';
import {includesRoomCell} from './production.js';
                                                         
import {SIZE} from './navigation.js';
import {developmentLevel} from './development.js';
import {freightVehicles,freightColour,roadLevel,roadDistrict} from './transport.js';
import {isoProject} from './art.js';

/** Original procedural, hand-directed isometric architectural art. No simulation writes. */
                                
                                    
const schemes=[['#b67b52','#81563e','#e0b078'],['#d5c4a3','#a28b6c','#f3e2bf'],['#94a7aa','#627f85','#c7d3cb'],['#b9a3a0','#826d70','#e3c5ad'],['#c4a46c','#8e774e','#e7d6a1']];
const roofs=[['#a24d3c','#6d3b36','#bb6550'],['#59777b','#3e555b','#7a9390'],['#80765d','#56523f','#a69a75']];
const shirts=['#a83e39','#e4bb60','#367a8c','#577449','#e6d7ba','#765a84'];
const silhouetteCache=new Map                                                                                     ();
let landscapeCache                                                            ;
function noise(n       ){const x=Math.sin(n*78.233+19.19)*43758.5453;return x-Math.floor(x)}
function proj3(v    ){const p=isoProject(v[0],v[1]);return{x:p.x,y:p.y-v[2]}}
function shape(c      ,vertices      ,fill       ,stroke        ,width=.022){const p=vertices.map(proj3);c.beginPath();c.moveTo(p[0] .x,p[0] .y);for(const v of p.slice(1))c.lineTo(v.x,v.y);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function ground(c      ,x       ,y       ,w       ,h       ,fill       ,z=0,stroke        ){shape(c,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],fill,stroke)}
function edge(c      ,a    ,b    ,colour       ,width=.025){const p=proj3(a),q=proj3(b);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineWidth=width;c.strokeStyle=colour;c.stroke()}
function block(c      ,x       ,y       ,w       ,d       ,z       ,h       ,front       ,side       ,top       ){const a=z+h;
 shape(c,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,a],[x+w,y,a]],side,'#382d282a');
 shape(c,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,a],[x,y+d,a]],front,'#382d282a');
 ground(c,x,y,w,d,top,a,'#4c3d3233');
}
function windowFace(c      ,x       ,y       ,z       ,w       ,h       ,side        ,lit        ){const face=(u       ,v       ,a       ,b       ,fill       )=>shape(c,side?[[x,y+u,z+v],[x,y+u+a,z+v],[x,y+u+a,z+v+b],[x,y+u,z+v+b]]:[[x+u,y,z+v],[x+u+a,y,z+v],[x+u+a,y,z+v+b],[x+u,y,z+v+b]],fill);
 face(0,0,w,h,'#ebd8b0');face(.04,.035,w-.08,h-.07,lit?'#f4bd61':'#355762');face(.055,h*.54,w-.11,.025,'#a4b7ad');face(w*.49,.04,.022,h-.08,'#c3c3a9');face(-.025,-.059,w+.05,.055,'#65594b');
}
function gable(c      ,x       ,y       ,w       ,d       ,z       ,rise       ,palette         ){const e=.12;const a=x-e,b=y-e,u=x+w+e,v=y+d+e,mid=(a+u)/2;shape(c,[[a,b,z],[mid,b,z+rise],[mid,v,z+rise],[a,v,z]],palette[0] ,'#664b3a');shape(c,[[mid,b,z+rise],[u,b,z],[u,v,z],[mid,v,z+rise]],palette[1] ,'#5c493e');shape(c,[[a,v,z],[mid,v,z+rise],[u,v,z]],palette[2] ,'#5c493e');
 for(let i=.25;i<d;i+=.31){edge(c,[mid,b+i,z+rise],[u,b+i,z],'#ad998345',.018);edge(c,[a,b+i,z],[mid,b+i,z+rise],'#f5d2ab55',.015)}
 edge(c,[mid,b,z+rise],[mid,v,z+rise],palette[2] ,.045);
}
function tree(c      ,x       ,y       ,seed       ,size=.7){const p=isoProject(x,y);c.fillStyle='#243d2a33';c.beginPath();c.ellipse(p.x+.18,p.y+.055,size*.48,size*.16,-.1,0,Math.PI*2);c.fill();c.fillStyle='#775b38';c.fillRect(p.x-.035,p.y-size*.67,.07,size*.68);
 const colours=['#42673d','#527d46','#68934d','#8da65c','#577b40'];for(let j=0;j<8;j++){const a=j*2.4+seed,r=size*(.21+noise(seed+j)*.12),cx=p.x+Math.cos(a)*size*.19,cy=p.y-size*.74+Math.sin(a)*size*.18;const g=c.createRadialGradient(cx-r*.32,cy-r*.45,r*.08,cx,cy,r);g?.addColorStop(0,j>4?'#b2c67b':'#90ac61');g?.addColorStop(.55,colours[j%5] );g?.addColorStop(1,'#355739');c.beginPath();c.ellipse(cx,cy,r,r*.88,0,0,Math.PI*2);c.fillStyle=g??colours[j%5] ;c.fill()}
}
function rooftop(c      ,x       ,y       ,z       ,seed       ){block(c,x,y,.42,.39,z,.20,'#838983','#5f6b69','#bbc3b8');for(let i=0;i<4;i++)edge(c,[x+.07+i*.08,y+.39,z+.06],[x+.07+i*.08,y+.39,z+.18],'#3c4b4d',.02);if(seed%3===0)block(c,x+.65,y+.18,.16,.16,z,.42,'#8f705e','#69574c','#b9a38e')}
export function architectureHeight(p     ,tier       ){return (p.kind==='housing'?[.77,1.36,1.74,1.12][Number(p.id.slice(1))%4] :p.kind==='civic'?1.88:p.kind==='supply'?1.19:1.14)+(tier-1)*.67}
function paintBuilding(c      ,p     ,tier       ){
 const n=Number(p.id.slice(1)),variant=n%4,ww=p.kind==='housing'?[2.38,2.97,2.69,3.02][variant] :p.kind==='supply'?3.12:2.96,dd=p.kind==='housing'?[2.65,2.45,2.96,2.82][variant] :2.94,x=p.x+(4-ww)/2,y=p.y+(4-dd)/2,h=architectureHeight(p,tier);
 const palette=p.kind==='retail'?['#d6b47c','#9e805d','#f2dba8']:p.kind==='food'?['#9bb9b7','#648b89','#e0e4ca']:p.kind==='supply'?['#a6a6a0','#707f7b','#c3c8b9']:schemes[n%schemes.length] ,roof=roofs[n%roofs.length] ,housing=p.kind==='housing',shop=p.kind==='food'||p.kind==='retail',factory=p.kind==='supply';
 // Sun-cast shadow and foundation surround.
 ground(c,x+.36,y+.48,ww+.18,dd+.11,'#26382a51');ground(c,x+.58,y+.63,ww+.04,dd+.05,'#26382a23');block(c,x-.055,y-.06,ww+.11,dd+.12,0,.10,'#938674','#716f62','#c8c1a7');
 block(c,x,y,ww,dd,.10,h-.10,palette[0] ,palette[1] ,palette[2] );
 // Courses, lintels and floor bands follow the visible masonry faces.
 if(p.kind!=='supply')for(let row=0;row<Math.floor(h/.14);row++){const z=.12+row*.14;if(z+.065>=h)break;for(let col=0;col<8;col++){const u=x+.05+col*(ww-.11)/8+(row%2)*.045,a=Math.min(.24,x+ww-u-.025);if(a<=0)continue;const tone=noise(n*124+row*17+col)>.52?'#fff0c31b':'#40372c13';shape(c,[[u,y+dd,z],[u+a,y+dd,z],[u+a,y+dd,z+.055],[u,y+dd,z+.055]],tone)}}
 const floors=Math.max(1,Math.round(h/.65)),floorHeight=(h-.15)/floors;
 for(let row=0;row<floors;row++){
  const z=.14+row*floorHeight;
  edge(c,[x,y+dd,z],[x+ww,y+dd,z],'#534b3c63',.028);
  edge(c,[x+ww,y,z],[x+ww,y+dd,z],'#473d3668',.028);
  for(let col=0;col<3;col++){if(row===0&&(shop||factory))continue;windowFace(c,x+.14+col*(ww-.3)/3,y+dd,z+.16,.47,Math.min(.39,floorHeight*.60),false,(n+col+row)%5===0);windowFace(c,x+ww,y+.14+col*(dd-.3)/3,z+.16,.45,Math.min(.39,floorHeight*.60),true,(n+col+row)%7===0)}
 }
 if(!factory){for(let i=.24;i<h-.05;i+=.22){edge(c,[x+.02,y+dd,i],[x+ww-.02,y+dd,i],'#48382117',.015);edge(c,[x+ww,y+.02,i],[x+ww,y+dd-.02,i],'#3c30271b',.015)}}
 if(housing){
  if(variant!==2)gable(c,x,y,ww,dd,h,.61+(n%2)*.12,roof);else{block(c,x-.07,y-.07,ww+.14,dd+.14,h,.13,'#acaa97','#77796b','#bdb7a1');rooftop(c,x+.4,y+.4,h+.13,n)}
  shape(c,[[x+1.28,y+dd,.1],[x+1.77,y+dd,.1],[x+1.77,y+dd,.58],[x+1.28,y+dd,.58]],'#584c39');ground(c,x+1.17,y+dd, .70,.31,'#b1a58c',.025);
  if(variant!==2)block(c,x+.65,y+.7,.24,.26,h+.38,.36,'#96624c','#694a42','#ad8e72');
 }else{
  block(c,x-.08,y-.08,ww+.16,dd+.16,h,.12,palette[2] ,palette[1] ,'#bdb7a4');
  ground(c,x+.12,y+.12,ww-.24,dd-.24,factory?'#777f7e':'#83867c',h+.128);
  if(shop){
   const brand=p.kind==='food'?['#a44b36','#d3aa54','#597c63'][n%3] :['#376f8c','#ad7150','#668261'][n%3] ;
   block(c,x+.12,y+dd-.08,ww-.24,.14,.64,.28,brand,'#414b43','#e7d8a7');
   const q=proj3([x+ww*.5,y+dd+.012,.79]);c.font='bold .215px system-ui';c.textAlign='center';c.fillStyle='#fff2d3';c.fillText(p.kind==='food'?['CAFE','BAKERY','DINER'][n%3]  : ['MARKET','GOODS','STORE'][n%3] ,q.x,q.y);
   for(let i=0;i<5;i++){const a=x+.18+i*.52;shape(c,[[a,y+dd,.64],[a+.52,y+dd,.64],[a+.52,y+dd+.35,.49],[a,y+dd+.35,.49]],i%2?'#eee0b5':brand)}
   for(let j=0;j<2;j++){windowFace(c,x+.25+j*1.73,y+dd,.14,.70,.40,false,true);windowFace(c,x+ww,y+.31+j*1.35,.15,.83,.48,true,false)}
   shape(c,[[x+1.25,y+dd,.1],[x+1.74,y+dd,.1],[x+1.74,y+dd,.58],[x+1.25,y+dd,.58]],'#365759');edge(c,[x+1.49,y+dd,.11],[x+1.49,y+dd,.56],'#ddd0ac',.035);rooftop(c,x+.4,y+.5,h+.13,n);rooftop(c,x+1.78,y+.72,h+.13,n+1);
  }else if(factory){
   for(let i=0;i<3;i++){const a=x+.14+i*.92;block(c,a,y+.15,.83,dd-.3,h+.13,.26,'#858f8f','#59676c','#aeb8ae');ground(c,a+.19,y+.44,.48,dd-.88,'#4c6d7a',h+.395)}
   for(let i=0;i<2;i++){const a=x+.37+i*1.46;shape(c,[[a,y+dd,.12],[a+.98,y+dd,.12],[a+.98,y+dd,.8],[a,y+dd,.8]],'#555d5c');for(let z=.2;z<.8;z+=.1)edge(c,[a,y+dd,z],[a+.98,y+dd,z],'#8e9791',.025)}
   block(c,x+2.35,y+.26,.35,.35,h+.13,1.0,'#a16c50','#73574d','#c39667');
  }else{
   block(c,x+.5,y+.43,ww-1,dd-.85,h+.13,.57,'#d5c7aa','#9b927f','#eee1bd');
   gable(c,x+.5,y+.43,ww-1,dd-.85,h+.70,.40,roof);
   for(let i=0;i<4;i++)block(c,x+.25+i*.74,y+dd+.03,.12,.16,.1,.84,'#e4d7b5','#b7ab8f','#f9e5bc');
  }
 }
 if(housing&&variant===2){for(let z=.75;z<h-.15;z+=.64){block(c,x+.19,y+dd-.025,ww-.38,.30,z,.08,'#a9a291','#787b71','#c9bd9f');edge(c,[x+.24,y+dd+.27,z+.21],[x+ww-.24,y+dd+.27,z+.21],'#5e675c',.032);for(let i=0;i<6;i++)edge(c,[x+.24+i*(ww-.48)/5,y+dd+.27,z+.06],[x+.24+i*(ww-.48)/5,y+dd+.27,z+.21],'#6b7468',.023)}}
 if(housing&&variant===0){for(let i=0;i<6;i++){const a=p.x+.35+i*.56;if(i===2||i===3)continue;block(c,a,p.y+3.79,.45,.08,0,.23,'#e5d5b0','#a19d86','#efdfb9')}}
 // Individual façade fittings, trim, vents and paved threshold.
 for(let i=0;i<3;i++){const a=x+.2+i*(ww-.35)/3;edge(c,[a,y+dd,h-.07],[a+.48,y+dd,h-.07],'#fff0cf85',.035)}
 if(shop){for(let k=0;k<2;k++){block(c,x+.12+k*(ww-.36),y+dd+.17,.17,.17,0,.16,'#ad7850','#79533b','#d8a172');tree(c,x+.2+k*(ww-.36),y+dd+.25,n+k,.28)}for(let k=0;k<5;k++)edge(c,[x+.22+k*.50,y+dd+.35,.49],[x+.22+k*.50,y+dd+.35,.43],'#543f2c',.024);}
 if(factory){for(let k=0;k<3;k++)block(c,x+.28+k*.24,y+dd+.21,.2,.28,0,.20,'#bc945c','#80633d','#d9b879');}
 if(housing){ground(c,x+1.33,y+dd,.54,.63,'#c7b795');for(let k=0;k<4;k++)ground(c,x+.11+k*.22,y+dd+.31,.17,.17,['#827f63','#b89b68','#b86d49','#c6b169'][k] ,.02);}
 if(housing||p.kind==='civic'){tree(c,p.x+3.74,p.y+3.36,n,.46);tree(c,p.x+.36,p.y+3.43,n+7,.42)}
}
function districtGround(c      ,w      ){ground(c,-3,-3,70,70,'#78905e');
 for(let y=0;y<60;y+=5)for(let x=0;x<60;x+=5){const n=x*17+y*67;ground(c,x,y,5,5,['#91a16c','#99a773','#8d9e68','#a4ad7c'][Math.round(noise(n)*3)] );
  // continuous avenue, painted centre stripes, edge kerbs, and corner pedestrian crossings
  const col=roadLevel(w,roadDistrict({x,y}))?'#656f70':'#626764';
  ground(c,x,y,5,1,col);ground(c,x,y,1,5,col);ground(c,x+.98,y+1,.18,4,'#c3bb9e');ground(c,x+1,y+.98,4,.18,'#c3bb9e');
  ground(c,x+.06,y+1,.055,4,'#a8aa95');ground(c,x+1,y+.06,4,.055,'#a8aa95');
  for(let d=1.4;d<5;d+=1.1){ground(c,x+d,y+.46,.55,.065,'#dbd5a9');ground(c,x+.46,y+d,.065,.55,'#dbd5a9')}
  for(let j=0;j<4;j++)if((x+y)%10===0){ground(c,x+.13+j*.2,y+1.04,.10,.36,'#e3dfc5');ground(c,x+1.04,y+.13+j*.2,.36,.10,'#e3dfc5')}
 }
 for(const p of w.plots){const n=Number(p.id.slice(1));ground(c,p.x+.18,p.y+.18,p.w-.32,p.h-.32,p.kind==='vacant'?'#a2ac78':p.kind==='housing'?'#a3aa7f':'#b7ae93');
  if(p.kind==='vacant'){for(let j=0;j<35;j++){const a=p.x+.25+noise(n*37+j)*3.4,b=p.y+.25+noise(n*62+j)*3.4;ground(c,a,b,.14+noise(n+j)*.20,.08,'#7e965a80')}if(n%3===0)tree(c,p.x+3.11,p.y+1.1,n,.58);if(n%4===0)tree(c,p.x+1.15,p.y+3.12,n,.45)}
  else {ground(c,p.x+.18,p.y+.17,.26,3.64,'#ccc4ad');ground(c,p.x+.17,p.y+3.48,3.63,.27,'#ccc4ad');
   if(p.kind==='supply'){for(let k=0;k<3;k++)ground(c,p.x+.35+k*1.13,p.y+3.54,.82,.08,'#ddd2b1')}
   if(p.kind==='housing'&&n%4===0){ground(c,p.x+.25,p.y+.25,3.50,3.48,'#8da26c');ground(c,p.x+1.74,p.y+2.75,.48,1.03,'#c6b895')}
   if(p.kind==='food'||p.kind==='retail'){for(let i=0;i<4;i++)ground(c,p.x+.37+i*.84,p.y+3.55,.59,.21,'#d6c9aa')}
  }
 }
 // Rows of textured grass flecks are drawn once into the static landscape raster.
 for(let i=0;i<650;i++){const x=noise(i*11)*66-3,y=noise(i*17)*66-3;if(x>=0&&y>=0&&x<60&&y<60)continue;ground(c,x,y,.18,.09,'#516c4640')}
}
function scenery(c      ,w      ){const k=w.plots.map(p=>p.kind[0]).join('')+':'+(w.advanced.transport?.levels??[]).join(',');
 if(typeof document==='undefined'||!document.createElement){districtGround(c,w);return}
 if(!landscapeCache||landscapeCache.world!==w||landscapeCache.key!==k){const a=document.createElement('canvas');a.width=2048;a.height=1376;const ctx=a.getContext('2d') ;ctx.setTransform(32,0,0,32,0,0);districtGround(ctx,w);landscapeCache={world:w,key:k,canvas:a}}
 c.drawImage(landscapeCache.canvas,0,0,64,43);
}
function cachedBuilding(c      ,p     ,tier       ){const key=p.id+':'+p.kind+':'+tier+':'+p.x+':'+p.y;
 if(typeof document==='undefined'||!document.createElement){paintBuilding(c,p,tier);return}
 let item=silhouetteCache.get(key);
 if(!item){const a=document.createElement('canvas');a.width=480;a.height=600;const ctx=a.getContext('2d') ,q=isoProject(p.x+2,p.y+2),left=q.x-2.5,top=q.y-4.6;ctx.setTransform(96,0,0,96,-left*96,-top*96);paintBuilding(ctx,p,tier);item={canvas:a,left,top,width:5,height:6.25};if(silhouetteCache.size>600)silhouetteCache.clear();silhouetteCache.set(key,item)}
 c.drawImage(item.canvas,item.left,item.top,item.width,item.height)
}
                                                                                                                           
                                          
/** Movement is interpolated along sampled, real simulation path cells, never an economic simulation. */
/** The simulation advances each pedestrian once per three activity seconds, offset by identity. */
export function pedestrianPhase(seconds       ,id       ,fraction       ){const n=Number(id.slice(1))||0;return (((seconds+n)%3+3)%3+Math.max(0,Math.min(1,fraction)))/3}
export function actorPose(path        ,fraction       ,phase       )          {
 const safe=path.length?path:[{x:0,y:0}],t=Math.max(0,Math.min(1,fraction))*(safe.length-1),i=Math.min(Math.floor(t),Math.max(0,safe.length-2)),p=safe[i] ,q=safe[Math.min(i+1,safe.length-1)] ,f=t-i;
 return {position:{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f},moving:safe.length>1,direction:{x:q.x-p.x,y:q.y-p.y},phase,edge:safe.length>1?{a:p,b:q,fraction:f}:undefined};
}
function pedestrian(c      ,citizen        ,pose          ,selected        ){
 const n=Number(citizen.id.slice(1)),x=pose.position.x+.5+(n%4-1.5)*.085,y=pose.position.y+.5+(Math.floor(n/4)%3-1)*.075,q=isoProject(x,y);
 const bob=pose.moving?Math.sin(pose.phase*9+n)*.025:Math.sin(pose.phase*2+n)*.006,stride=pose.moving?Math.sin(pose.phase*11+n)*.073:0;
 c.fillStyle='#26312650';c.beginPath();c.ellipse(q.x,q.y,.12,.056,0,0,Math.PI*2);c.fill();
 if(selected){c.beginPath();c.ellipse(q.x,q.y,.23,.11,0,0,Math.PI*2);c.strokeStyle='#fff3aa';c.lineWidth=.05;c.stroke()}
 const skin=['#e0b48e','#b78661','#94694b','#f1d0a1'][n%4] ;
 const line=(x1       ,y1       ,x2       ,y2       ,col       ,width       )=>{c.beginPath();c.moveTo(q.x+x1,q.y+y1);c.lineTo(q.x+x2,q.y+y2);c.lineWidth=width;c.strokeStyle=col;c.stroke()};
 line(-.045,-.15,-.045+stride,.01,'#353d40',.055);line(.045,-.15,.045-stride,.005,'#343c40',.055);
 line(0,-.15,0,-.34+bob,shirts[n%shirts.length] ,.145);line(-.038,-.18,-.038,-.32+bob,'#ffffff38',.028);line(-.07,-.30+bob,-.1-stride*.35,-.13,skin,.043);line(.07,-.30+bob,.1+stride*.35,-.13,skin,.043);
 c.beginPath();c.arc(q.x,q.y-.40+bob,.073,0,Math.PI*2);c.fillStyle=skin;c.fill();c.beginPath();c.arc(q.x,q.y-.421+bob,.071,Math.PI,Math.PI*2);c.fillStyle='#514034';c.fill();
 if(pose.direction.x-pose.direction.y>=0){c.fillStyle='#433b33';c.fillRect(q.x+.039,q.y-.405+bob,.019,.018)}else{c.fillStyle='#433b33';c.fillRect(q.x-.056,q.y-.405+bob,.019,.018)}if(citizen.activity==='shop'){c.fillStyle='#d5b27e';c.fillRect(q.x+.09,q.y-.17,.08,.10)}
}
function privateCarArt(c      ,x       ,y       ,alongX        ,colour       ){const a=alongX?.62:.32,b=alongX?.32:.62;ground(c,x-a/2-.03,y-b/2-.03,a+.06,b+.06,'#29312b70');block(c,x-a/2,y-b/2,a,b,0,.13,'#394644','#293635',colour);block(c,x-a*.28,y-b*.28,a*.56,b*.56,.13,.13,colour,'#47636d','#a0c6ca')}
function truck(c      ,v                                           ){const x=v.position.x+.5,y=v.position.y+.5,i=Math.min(v.path.length-2,Math.floor(v.progress*(v.path.length-1))),p=v.path[Math.max(0,i)] ,q=v.path[Math.max(0,i+1)]??p,alongX=Math.abs(q.x-p.x)>=Math.abs(q.y-p.y),length=.73,width=.39,positive=alongX?q.x>=p.x:q.y>=p.y;
 const ax=x-(alongX?length:width)/2,ay=y-(alongX?width:length)/2,wx=alongX?length:width,wy=alongX?width:length;
 ground(c,ax-.04,ay-.04,wx+.10,wy+.10,'#29312b70');block(c,ax,ay,wx,wy,0,.12,'#353e3f','#262e30','#333a38');
 const body=freightColour(v.kind),cw=alongX?.24:width,cd=alongX?width:.24;
 const cabx=alongX&&positive?ax+wx-cw:ax,caby=!alongX&&positive?ay+wy-cd:ay;
 block(c,ax+(alongX&&!positive?cw:0),ay+(!alongX&&!positive?cd:0),alongX?wx-cw:wx,alongX?wy:wy-cd,.12,.30,body,'#777e79','#f1e3ba');
 block(c,cabx,caby,cw,cd,.12,.24,'#e3e0c6','#a9b5b1','#fdf2d7');
 if(alongX)shape(c,[[cabx+cw,caby,.22],[cabx+cw,caby+cd,.22],[cabx+cw,caby+cd,.32],[cabx+cw,caby,.32]],'#477382');else shape(c,[[cabx,caby+cd,.22],[cabx+cw,caby+cd,.22],[cabx+cw,caby+cd,.32],[cabx,caby+cd,.32]],'#477382');
}
export function drawNewCity(c      ,w      ,overlay       ,colour                 ,selected                 ,agents        ,visualTick       ,showFreight        ,poses         ,hover        ){
 scenery(c,w);const pending=new Map(w.businesses.filter(b=>!b.retired&&b.readyTick>w.tick).map(b=>[b.plot,b]));const objects                    =[];
 for(const p of w.plots){const n=Number(p.id.slice(1)),tier=developmentLevel(w,p);
  if(overlay!=='land'){c.globalAlpha=.56;ground(c,p.x+.12,p.y+.12,3.76,3.76,colour(p));c.globalAlpha=1}
  if(p.owner==='player'||p.id===selected||p.id===hover)ground(c,p.x+.02,p.y+.02,3.96,3.96,'#ffffff00',0,p.id===selected?'#ffe68d':p.id===hover?'#fff5cc':'#eacb6d');
  if(p.kind!=='vacant')objects.push([p.x+p.y+5.8,()=>{const build=pending.get(p.id);if(build){const x=p.x+.5,y=p.y+.5;ground(c,x,y,3,3,'#b5a28a');ground(c,x+.3,y+.3,2.4,2.4,'#807c6b');for(let i=0;i<3;i++){edge(c,[x+i*1.5,y+3,0],[x+i*1.5,y+3,1.5],'#e9b85e',.07);edge(c,[x,y+3,i*.55],[x+3,y+3,i*.55],'#e9b85e',.045)}edge(c,[x,y+3,1.5],[x+3,y+3,1.5],'#e9b85e',.055);const q=isoProject(p.x+2,p.y+2);c.fillStyle='#303a30';c.fillRect(q.x-.7,q.y-1.15,1.4,.3);c.fillStyle='#f2d595';c.font='bold .22px system-ui';c.textAlign='center';c.fillText('BUILDING',q.x,q.y-.92);c.fillStyle='#daca8a';c.fillRect(q.x-.7,q.y-.79,1.4*Math.max(.05,1-(build.readyTick-visualTick)/48),.08);return}cachedBuilding(c,p,tier);if(w.advanced.developments?.[p.id]?.project){const x=p.x+.43,y=p.y+.42,h=architectureHeight(p,tier)+.8;for(let i=0;i<3;i++){edge(c,[x+i*1.5,y+3,0],[x+i*1.5,y+3,h],'#e3ae51',.042);edge(c,[x,y+3,i*.46],[x+3,y+3,i*.46],'#e3ae51',.035)}const q=isoProject(p.x+2,p.y+2);c.fillStyle='#eac15e';c.fillRect(q.x-.42,q.y-h-.3,.84,.3);c.fillStyle='#433e2a';c.font='bold .19px system-ui';c.textAlign='center';c.fillText('WORKS',q.x,q.y-h-.09)}}]);
  if(p.kind==='vacant'&&(p.owner==='player'||p.id===hover||p.id===selected)){const q=isoProject(p.x+2,p.y+2);c.font='bold .33px system-ui';c.textAlign='center';c.fillStyle='#3e5137';c.fillText(p.owner==='player'?'OWNED':'FOR SALE',q.x,q.y+.06)}
  if(p.id===selected||p.owner==='player'){const q=isoProject(p.x+2,p.y+2);objects.push([p.x+p.y+8.1,()=>{c.fillStyle='#363e35';c.fillRect(q.x-.41,q.y+1.06,.82,.31);c.font='bold .22px system-ui';c.fillStyle='#f2d595';c.textAlign='center';c.fillText(p.id,q.x,q.y+1.29)}])}
  if(p.kind==='vacant'&&n%9===0){const q=isoProject(p.x+2.9,p.y+3.35);c.fillStyle='#80684a';c.fillRect(q.x-.04,q.y-.25,.08,.25);c.fillStyle='#e4c578';c.fillRect(q.x-.16,q.y-.41,.32,.18)}
 }
 if(agents)for(const citizen of w.citizens){if(w.advanced.district?.routines?.people[citizen.id])continue;let pose=poses?.get(citizen.id)??{position:citizen.position,moving:false,direction:{x:0,y:0},phase:0};objects.push([pose.position.x+pose.position.y+1,()=>pedestrian(c,citizen,pose,selected===citizen.id)])}
 if(showFreight)for(const v of freightVehicles(w,visualTick))objects.push([v.position.x+v.position.y+1.05,()=>truck(c,v)]);
 for(const [,paint] of objects.sort((a,b)=>a[0]-b[0]))paint();
}
/** Small original raster command icons, with a shared embossed brass palette. */
export function drawCommandIcon(ctx      ,kind       ){
 const C='#e7ca8a',D='#8e815b',G='#aeb99b',B='#86a5aa',R='#b26c50',K='#344139';
 function r(x       ,y       ,w       ,h       ,c       ){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function path(points           ,colour       ){ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(points[0] [0] ,points[0] [1] );for(const p of points.slice(1))ctx.lineTo(p[0] ,p[1] );ctx.closePath();ctx.fill()}
 function wheel(x       ,y       ){ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle=K;ctx.fill();ctx.beginPath();ctx.arc(x,y,1.2,0,Math.PI*2);ctx.fillStyle=C;ctx.fill()}
 ctx.clearRect(0,0,32,30);
 if(kind==='move'){path([[3,11],[19,11],[19,4],[30,15],[19,26],[19,19],[3,19]],C);r(4,12,13,2,D)}
 else if(kind==='gather'){path([[5,28],[3,25],[20,5],[23,8]],D);path([[13,6],[26,3],[30,8],[20,10],[16,13]],G);r(20,20,9,7,C)}
 else if(kind==='people'){ctx.fillStyle=C;ctx.beginPath();ctx.arc(16,7,5,0,Math.PI*2);ctx.fill();r(10,14,12,13,G);r(4,16,5,10,D);r(23,16,5,10,D)}
 else if(kind==='stop'){r(7,6,18,18,R);r(10,9,12,12,C)}
 else if(kind==='portfolio'){r(5,12,21,14,G);path([[3,13],[15,3],[29,13]],R);r(8,15,5,5,B);r(20,15,4,5,B);r(14,18,5,8,D);r(3,26,27,2,C)}
 else if(kind==='industry'){r(3,13,26,13,G);path([[3,13],[11,7],[11,13],[19,7],[19,13],[29,13]],D);r(24,2,4,11,R);r(6,17,6,6,B);r(14,17,6,6,B);r(23,17,3,9,K)}
 else if(kind==='transport'){r(3,10,17,12,C);r(20,14,9,8,G);r(22,14,5,4,B);r(2,22,28,2,D);wheel(8,24);wheel(24,24)}
 else if(kind==='city'){path([[2,11],[16,2],[30,11]],C);r(4,11,24,3,D);for(let i=0;i<4;i++)r(6+i*6,14,3,11,G);r(3,25,26,3,C)}
 else if(kind==='corporate'){r(4,10,25,17,D);r(5,11,23,13,C);r(11,6,12,5,C);r(13,8,8,2,K);r(5,17,23,2,D);r(14,16,5,5,B)}
 else if(kind==='regions'){ctx.beginPath();ctx.arc(16,15,12,0,Math.PI*2);ctx.fillStyle=B;ctx.fill();ctx.strokeStyle=C;ctx.lineWidth=1.4;ctx.stroke();ctx.beginPath();ctx.ellipse(16,15,5,12,0,0,Math.PI*2);ctx.stroke();r(5,14,22,1.5,C);r(8,8,16,1,C);r(8,21,16,1,C)}
 else if(kind==='scenario'){r(7,3,3,25,C);path([[10,4],[28,4],[23,10],[28,16],[10,16]],R);r(3,26,12,2,D)}
 else if(kind==='economy'||kind==='dashboard'){r(3,4,2,24,D);r(3,26,26,2,D);r(8,17,5,9,G);r(15,12,5,14,B);r(22,5,5,21,C)}
 else if(kind==='journal'){r(5,3,23,25,D);r(8,4,20,22,C);r(10,6,2,18,R);for(let i=0;i<4;i++)r(14,8+i*4,11,1,K)}
 else if(kind==='debug'){path([[4,4],[28,4],[27,17],[16,28],[5,17]],G);path([[9,14],[14,19],[24,8],[26,10],[14,23],[7,16]],C)}
 else {ctx.beginPath();ctx.arc(13,12,8,0,Math.PI*2);ctx.strokeStyle=C;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.moveTo(19,18);ctx.lineTo(28,27);ctx.strokeStyle=D;ctx.lineWidth=4;ctx.stroke();r(11,9,4,7,B)}
}

let districtLandCache                                                                                                   ;
function districtLandscape(c      ,show       ,fringe       ,w      ,turn=0){
 const all=[...show,...fringe],key=turn+'|'+JSON.stringify(w.advanced.district?.design??{})+'|'+w.roads.join(',')+'|'+all.map(p=>p.id+':'+p.x+':'+p.y+':'+p.kind+':'+p.owner).join('|')+'#'+show.length+'#'+JSON.stringify(w.advanced.district?.flow?.sites??{})+'#'+JSON.stringify(w.advanced.district?.parks??{});
 if(districtLandCache?.key===key){const a=districtLandCache;c.drawImage(a.surface,a.left,a.top,a.width,a.height);return}
 const lowX=Math.min(...all.map(p=>p.x))-18,highX=Math.max(...all.map(p=>p.x))+22,lowY=Math.min(...all.map(p=>p.y))-18,highY=Math.max(...all.map(p=>p.y))+22;
 const a=isoProject(lowX,highY),b=isoProject(highX,lowY),u=isoProject(lowX,lowY),v=isoProject(highX,highY),left=a.x-1,top=u.y-2,width=b.x-a.x+2,height=v.y-u.y+4,scale=Math.min(110,2400/Math.max(width,height));
 const surface=document.createElement('canvas');surface.width=Math.ceil(width*scale);surface.height=Math.ceil(height*scale);const g=surface.getContext('2d') ;g.setTransform(scale,0,0,scale,-left*scale,-top*scale);
 ground(g,lowX,lowY,highX-lowX,highY-lowY,'#83aa57');
 for(let j=0;j<1800;j++){const x=lowX+noise(j*17+2)*(highX-lowX),y=lowY+noise(j*29+3)*(highY-lowY);ground(g,x,y,.05+noise(j)*.35,.03+noise(j+3)*.13,['#64874d55','#b9c78370','#d1ce9560'][j%3] )}
 const land=sceneryLayout(retreatBounds(w,scenicBounds(show,turn)),w.seed),point=(x       ,z       )    =>{const p=scenicPoint(x,z,turn);return [p.x,p.z,0]};
 for(const margin of [.45,0,-.3]){const ribbon      =[],other      =[];for(let i=0;i<=120;i++){const z=land.bounds.minz-24+i*(land.bounds.maxz-land.bounds.minz+48)/120,x=riverCentre(land,z),ww=riverWidth(land,z)+margin;ribbon.push(point(x-ww,z));other.push(point(x+ww,z))}shape(g,ribbon.concat(other.reverse()),margin>0?'#d9c58e':margin===0?'#4c9e91':'#3a8196');
 const lake      =[];for(let i=0;i<72;i++){const a=i*Math.PI/36,r=1+.065*Math.sin(a*5+.4)+.035*Math.cos(a*3);lake.push(point(land.lake.x+Math.cos(a)*(land.lake.rx*r+margin),land.lake.z+Math.sin(a)*(land.lake.rz*r+margin)))}shape(g,lake,margin>0?'#d9c58e':margin===0?'#58a8a0':'#398396')}
 for(let i=0;i<45;i++){const z=land.bounds.minz-12+i*.65,x=riverCentre(land,z)+(noise(i)-.5)*.95,p=scenicPoint(x,z,turn);const q=isoProject(p.x,p.z);g.strokeStyle='#a2d4c755';g.lineWidth=.022;g.beginPath();g.moveTo(q.x-.15,q.y);g.quadraticCurveTo(q.x,q.y-.036,q.x+.15,q.y);g.stroke()}
 for(const p of all){const n=Number(p.id.slice(1)),active=show.includes(p);ground(g,p.x-1,p.y-1,5,5,active?'#8d9e71':'#819b68');if(!active){ground(g,p.x+.1,p.y+.1,3.8,3.8,'#9ab17b',0,'#849561');const q=isoProject(p.x+2,p.y+2);g.font='bold .26px sans-serif';g.textAlign='center';g.fillStyle='#40553c';g.fillText('EXPAND',q.x,q.y);continue}
 const developed=p.kind!=='vacant'||!!w.advanced.district?.parks?.[p.id]?.length,street=!!w.advanced.district?.streetLife;if(!w.advanced.district?.design?.roadsEdited){ground(g,p.x-.5-ROAD_WIDTH/2,p.y-.5-ROAD_WIDTH/2,5,ROAD_WIDTH,'#656e6b');ground(g,p.x-.5-ROAD_WIDTH/2,p.y,ROAD_WIDTH,4,'#656e6b');
 for(let j=0;j<5;j++){ground(g,p.x-.98+j,p.y-.94,.84,.015,'#adb2a38a');ground(g,p.x-.95,p.y+j-.98,.014,.84,'#a8b0a080')}
 }if(developed||!street)ground(g,p.x+.02,p.y+.02,3.96,3.96,p.kind==='vacant'?'#a6ba7c':'#b7b59b',0,'#d2d3ae');
 if(!w.advanced.district?.design?.roadsEdited){ // Continuous kerbs and paving slabs.
 for(let j=0;j<10;j++){ground(g,p.x+.05+j*.39,p.y+.04,.365,.23,'#cdcbb4',.025,'#8b958266');ground(g,p.x+.04,p.y+.05+j*.39,.23,.365,'#c2c2a9',.025,'#88967d66')}
 for(let j=0;j<4;j++){ground(g,p.x+j*1.0+.1,p.y-.53,.56,.045,'#ded9b9');ground(g,p.x-.52,p.y+j*1.0+.1,.045,.56,'#ded9b9')}
 for(let j=0;j<5;j++){ground(g,p.x-.9+j*.17,p.y-.12,.085,.28,'#e8e3ce');ground(g,p.x-.12,p.y-.9+j*.17,.28,.085,'#e8e3ce')}
 }if(p.kind==='vacant'){if(canGather(w,p.id)){const site=resourceSite(w,p.id);ground(g,p.x+.2,p.y+.45,1.55,2,site.kind==='produce'?'#98734c':'#a4a092');for(let k=0;k<Math.ceil(site.remaining/resourceCapacity(site.kind)*12);k++){const x=p.x+.33+k%3*.49,y=p.y+.57+Math.floor(k/3)*.47;ground(g,x,y,.31,.30,site.kind==='produce'?'#638c42':'#858a84',.09,site.kind==='produce'?'#cbb44e':'#bab9aa')}}for(let j=0;j<100;j++){const x=p.x+.27+noise(n*77+j)*3.48,y=p.y+.27+noise(n*33+j)*3.48;ground(g,x,y,.05+noise(j+n)*.22,.05,['#7b9a5260','#c2c68c90','#90a961'][j%3] )}}
 else for(let j=0;j<8;j++)ground(g,p.x+.3+j*.43,p.y+3.66,.40,.28,'#d2c8aa',.015,'#9d967c70');
 // Tiny verge bollards, street lights and planted beds.
 if(n%2===0){const q=isoProject(p.x+.10,p.y+.12);g.fillStyle='#425945';g.fillRect(q.x-.025,q.y-.65,.05,.65);g.fillRect(q.x-.025,q.y-.68,.21,.035);g.fillStyle='#f3e9c8';g.fillRect(q.x+.12,q.y-.67,.10,.045)}
 if(p.kind==='vacant'&&p.owner==='available'){const q=isoProject(p.x+2.7,p.y+3.2);g.fillStyle='#625742';g.fillRect(q.x-.025,q.y-.27,.05,.28);g.fillStyle='#d2b77b';g.fillRect(q.x-.13,q.y-.36,.27,.14);g.fillStyle='#705f43';g.fillRect(q.x-.10,q.y-.32,.21,.035)}
 if(p.kind==='vacant'&&n%3===0&&!w.advanced.district?.design?.easements[p.id]){tree(g,p.x+3.35,p.y+.53,n,.58);for(let j=0;j<6;j++)ground(g,p.x+3.05+j*.12,p.y+.3,.1,.13,['#c8895e','#dbba70','#f0d7a2'][j%3] )}
 }
 const scenic=sceneryProps(land,all,turn).map(p=>({...p,at:scenicPoint(p.x,p.z,turn)})).sort((a,b)=>a.at.x+a.at.z-b.at.x-b.at.z);
 for(const [j,p] of scenic.entries()){const x=p.at.x,y=p.at.z;if(p.id==='tree'||p.id==='oakDark'||p.id.startsWith('pine')||p.id==='pfWillow')tree(g,x,y,j,p.size*.67);else if(p.id==='boulder'||p.id==='riverStone')block(g,x,y,p.size*.48,p.size*.42,0,p.size*.35,'#90978a','#6e7d6f','#b9bba7');else if(p.id==='lily'){const q=isoProject(x,y);g.fillStyle='#47854f';g.beginPath();g.ellipse(q.x,q.y,.075,.04,0,0,Math.PI*2);g.fill()}else{const q=isoProject(x,y);g.fillStyle=p.id==='flowersYellow'?'#d7b553':p.id==='flowersPurple'?'#a47cb2':'#537f40';g.beginPath();g.ellipse(q.x,q.y,p.size*.23,p.size*.10,0,0,Math.PI*2);g.fill()}}
 if(w.advanced.district?.network||w.advanced.district?.design?.roadsEdited){for(const {x,y,horizontal:h} of (w.advanced.district?.network?networkEdges(w):localRoadEdges(w,show))){ground(g,x-ROAD_WIDTH/2,y-ROAD_WIDTH/2,h?1+ROAD_WIDTH:ROAD_WIDTH,h?ROAD_WIDTH:1+ROAD_WIDTH,'#656e6b',.03)}}else for(const {x,y,horizontal:h} of streetSegments(show)){ground(g,x-ROAD_WIDTH/2,y-ROAD_WIDTH/2,h?5+ROAD_WIDTH:ROAD_WIDTH,h?ROAD_WIDTH:5+ROAD_WIDTH,'#656e6b',.03);for(let j=0;j<5;j++)ground(g,x+(h?j+.3:-.025),y+(h?-.025:j+.3),h?.44:.05,h?.05:.44,'#ded9b9',.036)}
 for(const seg of (w.advanced.district?.network?[]:streetApproaches(land.bounds))){const a=scenicPoint(seg.x,seg.y,turn),b=scenicPoint(seg.x+(seg.horizontal?5:0),seg.y+(seg.horizontal?0:5),turn),h=Math.abs(a.x-b.x)>Math.abs(a.z-b.z);ground(g,Math.min(a.x,b.x)-(h?0:ROAD_WIDTH/2),Math.min(a.z,b.z)-(h?ROAD_WIDTH/2:0),h?5:ROAD_WIDTH,h?ROAD_WIDTH:5,'#656e6b',.03)}
 const trail=waterfrontTrail(land);for(let j=1;j<trail.length;j++){const a=trail[j-1] ,b=trail[j] ,u=scenicPoint(a.x,a.y,turn),v=scenicPoint(b.x,b.y,turn),h=Math.abs(u.x-v.x)>Math.abs(u.z-v.z);ground(g,Math.min(u.x,v.x)-(h?0:.4),Math.min(u.z,v.z)-(h?.4:0),h?Math.abs(u.x-v.x):.8,h?.8:Math.abs(u.z-v.z),j===3?'#a67f55':'#c6b695',.13)}
 districtLandCache={key,surface,left,top,width,height};c.drawImage(surface,left,top,width,height);
}
/** Compact district rendering: only active parcels and adjacent expansion opportunities. */
export function paintDistrict(c      ,w      ,show       ,fringe       ,selected            ,hover            ,ghost               ,interior            ,visual       ,poses         ,freightTick=w.tick,vehicles                                    ,roomLevel=0,cutaway=false,turn=0){
 const d=w.advanced.district ,active=new Set(show.map(p=>p.id));const bounds=show.concat(fringe);
 districtLandscape(c,show,fringe,w,turn);for(const p of show){for(const t of d.parks?.[p.id]??[]){const x=p.x+LOT_MARGIN+(t.x+.5)*LOT_CELL,y=p.y+LOT_MARGIN+(t.y+.5)*LOT_CELL;if(t.kind==='tree')tree(c,x,y,Number(p.id.slice(1))+t.x*6+t.y,.5);else if(t.kind==='hedge')ground(c,x-.24,y-.20,.48,.40,'#527a42',.12);else if(t.kind==='lamp')block(c,x-.05,y-.05,.1,.1,0,.48,'#4a5852','#39463f','#ffe1a1');else if(t.kind==='picnic')block(c,x-.22,y-.16,.44,.32,0,.25,'#b78353','#78553a','#d9b38a');else if(t.kind==='bench')block(c,x-.22,y-.11,.44,.22,0,.18,'#b78353','#78553a','#d9b38a');else if(t.kind==='path')ground(c,x-.27,y-.27,.54,.54,'#c8bda5',.035);else if(t.kind==='flowers')ground(c,x-.22,y-.22,.44,.44,'#d99886',.05);else block(c,x-.24,y-.24,.48,.48,.025,.15,'#90b8bf','#759aa5','#88c6d2')}if(d.stops?.includes(p.id))block(c,p.x+LOT_MARGIN,p.y+.1,.6,.4,0,.6,'#4c8b83','#396d68','#75b3a1')}for(const p of show)for(const asset of d.landscape?.[p.id]??[]){if(asset==='tree')tree(c,p.x+3.65,p.y+2.9,Number(p.id.slice(1))+124,.65);if(asset==='bench')block(c,p.x+.77,p.y+3.57,.54,.22,0,.17,'#b78353','#78553a','#d9b38a');if(asset==='flowers')for(let j=0;j<4;j++)ground(c,p.x+.14+j*.17,p.y+3.28,.13,.14,['#e1ae6c','#bd7556','#dfd29c'][j%3] ,.025)}

 for(const p of bounds){
 if(p.id===selected||p.id===hover||ghost?.id===p.id){const colour=ghost?.id===p.id?'#f8dc77':'#fff1b0';ground(c,p.x+.04,p.y+.04,3.92,3.92,ghost?.id===p.id?'#ebc86b40':'#ffffff05',.025,colour);for(const [dx,dy] of [[0,0],[3.9,0],[0,3.9],[3.9,3.9]]){const x=p.x+.05+dx ,y=p.y+.05+dy ,q=isoProject(x,y);c.fillStyle=colour;c.beginPath();c.arc(q.x,q.y,.075,0,Math.PI*2);c.fill()}}
 if(active.has(p.id)&&p.kind==='vacant'&&(p.owner==='player'||p.id===selected||p.id===hover)){const q=isoProject(p.x+2,p.y+2);c.fillStyle='#3f5a3b';c.font='600 .24px system-ui';c.textAlign='center';c.fillText(p.owner==='player'?'YOUR LAND':'FOR SALE',q.x,q.y+.05)}
 }
 const objects                    =[];
 for(const p of show){const job=d.projects[p.id],firm=w.businesses.find(b=>b.plot===p.id&&!b.retired);if(p.kind==='vacant')continue;objects.push([p.x+p.y+6,()=>{
 if(job||firm&&firm.readyTick>w.tick){ground(c,p.x+.3,p.y+.3,3.4,3.4,'#c3ab84');block(c,p.x+.5,p.y+.5,3,3,0,.10,'#9c8b72','#80755d','#d2c0a4');const progress=job?job.progress/job.required:0;
 for(let j=0;j<4;j++){const xx=p.x+.40+j*.34;block(c,xx,p.y+3.1,.26,.24,0,.20,'#b18c57','#79623e','#dab77d')}if(progress>.25)block(c,p.x+.65,p.y+.65,2.7,2.7,.1,.3+progress*.6,'#ac9677','#8b785e','#c8bda3');for(let i=0;i<3;i++){edge(c,[p.x+.3+i*1.6,p.y+3.7,0],[p.x+.3+i*1.6,p.y+3.7,1.4],'#efc668',.075);edge(c,[p.x+.3,p.y+3.7,i*.52],[p.x+3.5,p.y+3.7,i*.52],'#efc668',.06)}
 for(let i=0;i<(job?.crew.length??2);i++){const worker=w.citizens.find(c=>c.id===job?.crew[i]);if(worker&&worker.position.x===p.door.x&&worker.position.y===p.door.y)pedestrian(c,worker,{position:{x:p.x+.1+i*.7,y:p.y+2.7},moving:true,direction:{x:1,y:0},phase:visual},false)}
 for(let k=0;k<3;k++){const xx=p.x+.35+k*1.6;edge(c,[xx,p.y+.35,0],[xx,p.y+.35,1.35],'#ae873e',.045);edge(c,[xx,p.y+.35,1.35],[xx,p.y+3.7,1.35],'#d3b063',.035)}const q=isoProject(p.x+2,p.y+2);c.fillStyle='#263b3d';c.fillRect(q.x-.85,q.y-1.1,1.7,.17);c.fillStyle='#f5cb6d';c.fillRect(q.x-.85,q.y-1.1,1.7*progress,.17);return}
 if((interior===p.id||cutaway&&!interior)&&d.interiors[p.id]){paintDistrictInterior(c,p,d.interiors[p.id] ,w,firm,visual,roomLevel);return}
 if(d.interiors[p.id]?.cells){for(const k of d.interiors[p.id] .cells ){const [x,y]=k.split(',').map(Number);block(c,p.x+LOT_MARGIN+x *LOT_CELL,p.y+LOT_MARGIN+y *LOT_CELL,LOT_CELL,LOT_CELL,0,1.4,'#b9b8a0','#8c9987','#72858b')}}else cachedBuilding(c,p,developmentLevel(w,p));if(p.owner==='player'){const q=isoProject(p.x+2,p.y+2),h=architectureHeight(p,developmentLevel(w,p))+1.0;c.fillStyle=firm?.open?'#267658':'#9b713a';c.beginPath();c.arc(q.x,q.y-h,.18,0,Math.PI*2);c.fill();c.strokeStyle='#f4f3d2';c.lineWidth=.04;c.stroke();c.fillStyle='#fff5ce';c.font='bold .23px system-ui';c.textAlign='center';c.fillText(firm?.open?'✓':'Ⅱ',q.x,q.y-h+.075)}
 }]);}
 const roadBounds=scenicBounds(show,turn),visible=(x       ,y       )=>{const q=scenicPoint(x+.5,y+.5,-turn);return show.some(p=>x>=p.x-1&&x<=p.x+4&&y>=p.y-1&&y<=p.y+4)||onApproach(q.x,q.z,roadBounds,.3)};
 for(const citizen of w.citizens){if(w.advanced.district?.routines?.people[citizen.id])continue;let pose=poses?.get(citizen.id)??{position:citizen.position,moving:false,direction:{x:0,y:0},phase:visual};const visit=d.streetLife?.visits[citizen.id]?.waterfront;if(visit){const q=waterfrontPose(visit,d.routines?.seconds??0),a=scenicPoint(q.x,q.y,turn),b=scenicPoint(q.x+q.dx,q.y+q.dy,turn);pose={position:{x:a.x-.5,y:a.z-.5},direction:{x:b.x-a.x,y:b.z-a.z},moving:q.moving,phase:visual}}if(!visit&&!visible(pose.position.x,pose.position.y))continue;const car=d.traffic?.cars[citizen.id],r=d.rides?.[citizen.id];if(car?.state==='moving'&&freightTick>=car.start&&!car.boarding){objects.push([pose.position.x+pose.position.y+1,()=>privateCarArt(c,pose.position.x+.5+pose.direction.y*LANE_OFFSET,pose.position.y+.5-pose.direction.x*LANE_OFFSET,Math.abs(pose.direction.x)>=Math.abs(pose.direction.y),'#b16c5b')]);continue}if(r?.scheduled&&r.arrive===undefined)continue;objects.push([pose.position.x+pose.position.y+1,()=>pedestrian(c,citizen,pose,false)])}
 for(const car of Object.values(d.traffic?.cars??{})){const waiting=car.state==='moving'&&(freightTick<car.start||!!car.boarding);if(car.state!=='parked'&&!waiting)continue;const p=show.find(q=>q.id===(waiting?car.origin:car.plot));if(!p)continue;const angle=p.door.y>=p.y+4?0:p.door.x>=p.x+4?Math.PI/2:p.door.y<p.y?Math.PI:3*Math.PI/2,local=(waiting?car.originSlot:car.slot)===0?-.92:.92,x=p.x+2+local*Math.cos(angle)+1.93*Math.sin(angle),y=p.y+2-local*Math.sin(angle)+1.93*Math.cos(angle);objects.push([x+y+1,()=>privateCarArt(c,x,y,Math.abs(Math.cos(angle))>.5,'#548996')])}
 for(const v of vehicles??freightVehicles(w,freightTick)){if(visible(v.position.x,v.position.y))objects.push([v.position.x+v.position.y+1,()=>truck(c,v)])}
 for(const [,paint] of objects.sort((a,b)=>a[0]-b[0]))paint();
 if(ghost){c.globalAlpha=.55;paintBuilding(c,ghost,1);c.globalAlpha=1}
}
function paintDistrictInterior(c      ,p     ,i                                                           ,w      ,b                                      ,visual       ,roomLevel=0){
 const x=p.x+LOT_MARGIN,y=p.y+LOT_MARGIN,cell=LOT_CELL;if(!i.cells)ground(c,x-.06,y-.06,LOT_SPAN+.12,LOT_SPAN+.12,'#c8c9aa');for(let row=0;row<6;row++)for(let col=0;col<6;col++)if(includesRoomCell(i,col,row))ground(c,x+col*cell,y+row*cell,cell,cell,i.floor==='tile'?(row+col)%2?'#e4e6d7':'#a8bdba':(row+col)%2?'#d2b18b':'#c3a078',.08,'#a28c7030');if(i.floor==='wood')for(let row=0;row<6;row++)for(let col=0;col<6;col++){if(!includesRoomCell(i,col,row))continue;const xx=x+col*cell,yy=y+row*cell;for(let j=1;j<4;j++)edge(c,[xx,yy+j*cell/4,.083],[xx+cell,yy+j*cell/4,.083],'#77594339',.012);edge(c,[xx+cell*.45,yy,.084],[xx+cell*.45,yy+cell/4,.084],'#99735540',.012)}for(const [key,zone] of Object.entries(i.zones??{})){const [col,row]=key.split(',').map(Number);ground(c,x+col *cell,y+row *cell,cell,cell,({service:'#b6d4b88a',work:'#9bb8ce8a',storage:'#d8b9818a'})[zone],.085)}const door=[{x:2,y:5},{x:5,y:2},{x:3,y:0},{x:0,y:3}][i.rotation] ;
 const wall=(side        ,index       ,high       )=>{const axis=side?door.y:door.x,opens=side?door.x===index:door.y===index,origin=(side?x+index*cell:y+index*cell)+(index===5?cell-.115:0);for(let j=0;j<6;j++){if(opens&&j===axis||!includesRoomCell(i,side?index:j,side?j:index))continue;const u=side?origin:x+j*cell,v=side?y+j*cell:origin;block(c,u,v,side?.115:cell,side?cell:.115,.08,high,'#b7c2b4','#839b92','#e9e8d8');if(high>.3){block(c,u,v,side?.13:cell,side?cell:.13,.12,.13,'#6e8d83','#57746d','#aec3ae');if(j%2===1&&!opens){const a=side?u+.118:u+.07,b=side?v+.07:v+.118;windowFace(c,a,b,.39,.37,.25,side,false)}}}};
 wall(false,0,.78);wall(true,0,.78);wall(false,5,.13);wall(true,5,.13);
 for(const key of i.walls??[]){if(i.doors?.includes(key))continue;const [a,b]=key.split('|').map(s=>s.split(',').map(Number)),ax=a [0] ,ay=a [1] ,bx=b [0] ,by=b [1] ;if(ax!==bx)block(c,x+Math.max(ax,bx)*cell-.04,y+ay*cell,.08,cell,.08,.48,'#b7c2b4','#839b92','#e9e8d8');else block(c,x+ax*cell,y+Math.max(ay,by)*cell-.04,cell,.08,.08,.48,'#b7c2b4','#839b92','#e9e8d8')}


 for(const item of [...i.items].sort((a,b)=>a.x+a.y-b.x-b.y)){paintDistrictFurniture(c,item.kind,x+item.x*cell+.025,y+item.y*cell+.025,item.rotation)}
 ground(c,x+door.x*cell+.04,y+door.y*cell+.04,cell-.08,cell-.08,'#e9ce8e',.09);

 if(w.advanced.district?.routines){for(const [id,r] of Object.entries(w.advanced.district.routines.people)){if(r.plot!==p.id||(r.level??0)!==roomLevel)continue;const person=w.citizens.find(q=>q.id===id);if(!person)continue;const q=r.pos;pedestrian(c,person,{position:{x:x+(q.x+.5)*cell-.5,y:y+(q.y+.5)*cell-.5},moving:r.path.length>0,direction:r.path.length?{x:r.path[0] .x-q.x,y:r.path[0] .y-q.y}:{x:0,y:0},phase:visual},false)}}
 else if(b){const occupied=new Set(i.items.map(it=>it.x+','+it.y)),free=Array.from({length:36},(_,j)=>({x:j%6,y:Math.floor(j/6)})).filter(q=>includesRoomCell(i,q.x,q.y)&&!occupied.has(q.x+','+q.y));const workers=b.staff.filter(id=>w.citizens.find(c=>c.id===id)?.activity==='work'),customers=Object.entries(w.advanced.district .queue).filter(([,q])=>q.firm===b.id).map(([id])=>id);
 for(const [k,id] of [...workers,...customers].entries()){const person=w.citizens.find(z=>z.id===id),q=free[k];if(!person||!q)continue;pedestrian(c,person,{position:{x:x+(q.x+.5)*cell-.5,y:y+(q.y+.5)*cell-.5},moving:false,direction:{x:0,y:0},phase:visual},false)}
 }

}
/** Thumbnail renders original building art rather than generic glyphs. */
export function districtThumbnail(c      ,kind             ){const p     ={id:kind==='housing'?'P060':'P058',x:26,y:21,w:4,h:4,district:0,kind,owner:'player',door:{x:25,y:22}};const q=isoProject(28,23);c.setTransform(22,0,0,22,60-q.x*22,69-q.y*22);paintBuilding(c,p,1);c.setTransform(1,0,0,1,0,0)}

function paintDistrictFurniture(c      ,kind       ,x       ,y       ,rotation       ){const z=.08,wide=rotation%2===0;const B=(u       ,v       ,a       ,b       ,h       ,front       ,side       ,top       ,base=z)=>{if(wide)block(c,x+u,y+v,a,b,base,h,front,side,top);else block(c,x+v,y+u,b,a,base,h,front,side,top)};const wood='#b17c50',dark='#755b49',pale='#e1c29b';
 if(kind==='counter'){B(.02,.05,.47,.27,.26,wood,dark,pale);B(.02,.04,.48,.31,.055,'#c9b99d','#a4967a','#f1e7ce',.34);B(.30,.09,.10,.12,.09,'#415459','#293d40','#96b7b9',.40);B(.07,.08,.12,.09,.025,'#cbbc85','#87734c','#f1e6c1',.40)}
 else if(kind==='kitchen'){B(.025,.04,.50,.36,.24,'#9fb3b8','#748d93','#dbe3dc');B(.025,.04,.50,.36,.025,'#a3b2b4','#7e9398','#dce1d9',.32);for(let j=0;j<2;j++)for(let k=0;k<2;k++)B(.09+j*.19,.08+k*.15,.11,.10,.025,'#364a4d','#39484a','#465052',.35);B(.04,.39,.46,.035,.18,'#718286','#64777b','#d2dbd1',.08)}
 else if(kind==='shelf'||kind==='storage'){B(.02,.02,.5,.15,.53,wood,dark,pale);for(let j=0;j<3;j++){B(.02,.15,.5,.20,.04,wood,dark,pale,.12+j*.16);for(let k=0;k<3;k++)B(.055+k*.15,.17,.10,.12,.10,(kind==='storage'?['#b69a62','#a78958','#c6ad7b']:['#b7694d','#e1b964','#80a9b2'])[k] ,dark,'#ead5ad',.16+j*.16)}}
 else if(kind==='machine'){B(.04,.03,.46,.40,.19,'#6e8c95','#465f66','#a8c4c5');B(.07,.07,.37,.30,.11,'#a9b6b4','#798e8c','#d1d9ce',.27);B(.16,.14,.18,.16,.19,'#36575e','#35474b','#d2d7c5',.38)}
 else if(kind==='table'){for(const [u,v] of [[.07,.1],[.38,.1],[.07,.32],[.38,.32]])B(u ,v ,.055,.055,.19,dark,dark,wood);B(.035,.065,.46,.36,.055,wood,dark,pale,.26);B(.14,.12,.12,.10,.025,'#e8e0ca','#b8b5ab','#f7f4dc',.32);B(.30,.19,.055,.055,.065,'#f0d5af','#ad9572','#ffebcf',.32);B(.30,.47,.15,.09,.14,wood,dark,pale);B(.30,.51,.15,.04,.13,wood,dark,pale,.22)}
 else if(kind==='fridge'||kind==='wardrobe'){B(.04,.05,.45,.41,.70,kind==='fridge'?'#a9bec8':wood,kind==='fridge'?'#778f99':dark,pale);B(.14,.44,.05,.035,.18,'#5e6157','#4e514b','#b8bcb0',.31)}
 else if(kind==='bed'){B(.035,.03,.49,.51,.14,wood,dark,pale);B(.06,.06,.44,.46,.09,'#89abb7','#567a86','#b2cfd0',.22);B(.12,.07,.31,.12,.07,'#e6dcca','#b8b3a5','#f8ecce',.31)}
 else if(kind==='seat'||kind==='sofa'){B(.04,.06,.46,.38,.20,wood,dark,'#c28c68');B(.04,.05,.46,.08,.25,'#b67954','#865840','#d2a27e',.23)}
 else if(kind==='sink'||kind==='register'||kind==='crate'){B(.035,.055,.46,.40,.25,kind==='sink'?'#95aab0':wood,dark,pale);B(.09,.11,.30,.24,.055,'#667e83','#42545a','#c2cdcd',.33)}
 else if(kind==='lamp'){B(.15,.15,.22,.22,.06,dark,dark,pale);B(.24,.24,.055,.055,.55,dark,dark,wood);B(.15,.15,.23,.23,.16,'#d8bb71','#a88b52','#f8e4aa',.61)}
 else if(kind==='plant'){B(.14,.14,.25,.25,.16,'#b96f45','#8c593f','#d4a078');tree(c,x+.26,y+.26,8,.36)}
}
export function districtFurnitureThumbnail(c      ,kind       ){const q=isoProject(10.25,10.25);c.setTransform(95,0,0,95,60-q.x*95,68-q.y*95);paintDistrictFurniture(c,kind,10,10,0);c.setTransform(1,0,0,1,0,0)}
