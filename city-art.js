                                                         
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
function tree(c      ,x       ,y       ,seed       ,size=.7){const p=isoProject(x,y);c.fillStyle='#263b2b38';c.beginPath();c.ellipse(p.x+.12,p.y+.05,size*.40,size*.15,0,0,Math.PI*2);c.fill();c.fillStyle='#816747';c.fillRect(p.x-.045,p.y-size*.7,.09,size*.72);for(let j=0;j<5;j++){const a=j*1.7+seed,r=size*(.27+noise(seed+j)*.11);c.beginPath();c.ellipse(p.x+Math.cos(a)*size*.17,p.y-size*.82+Math.sin(a)*size*.16,r,r*.87,0,0,Math.PI*2);c.fillStyle=['#48633d','#627b45','#76914f','#91a364','#577647'][j] ;c.fill()}}
function rooftop(c      ,x       ,y       ,z       ,seed       ){block(c,x,y,.42,.39,z,.20,'#838983','#5f6b69','#bbc3b8');for(let i=0;i<4;i++)edge(c,[x+.07+i*.08,y+.39,z+.06],[x+.07+i*.08,y+.39,z+.18],'#3c4b4d',.02);if(seed%3===0)block(c,x+.65,y+.18,.16,.16,z,.42,'#8f705e','#69574c','#b9a38e')}
export function architectureHeight(p     ,tier       ){return (p.kind==='housing'?[.77,1.36,1.74,1.12][Number(p.id.slice(1))%4] :p.kind==='civic'?1.88:p.kind==='supply'?1.19:1.14)+(tier-1)*.67}
function paintBuilding(c      ,p     ,tier       ){
 const n=Number(p.id.slice(1)),variant=n%4,ww=p.kind==='housing'?[2.38,2.97,2.69,3.02][variant] :p.kind==='supply'?3.12:2.96,dd=p.kind==='housing'?[2.65,2.45,2.96,2.82][variant] :2.94,x=p.x+(4-ww)/2,y=p.y+(4-dd)/2,h=architectureHeight(p,tier);
 const palette=schemes[n%schemes.length] ,roof=roofs[n%roofs.length] ,housing=p.kind==='housing',shop=p.kind==='food'||p.kind==='retail',factory=p.kind==='supply';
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
function cachedBuilding(c      ,p     ,tier       ){const key=p.id+':'+p.kind+':'+tier;
 if(typeof document==='undefined'||!document.createElement){paintBuilding(c,p,tier);return}
 let item=silhouetteCache.get(key);
 if(!item){const a=document.createElement('canvas');a.width=240;a.height=300;const ctx=a.getContext('2d') ,q=isoProject(p.x+2,p.y+2),left=q.x-2.5,top=q.y-4.6;ctx.setTransform(48,0,0,48,-left*48,-top*48);paintBuilding(ctx,p,tier);item={canvas:a,left,top,width:5,height:6.25};if(silhouetteCache.size>600)silhouetteCache.clear();silhouetteCache.set(key,item)}
 c.drawImage(item.canvas,item.left,item.top,item.width,item.height)
}
                                                                                   
                                          
/** Movement is interpolated along sampled, real simulation path cells, never an economic simulation. */
export function actorPose(path        ,fraction       ,phase       )          {
 const safe=path.length?path:[{x:0,y:0}],t=Math.max(0,Math.min(1,fraction))*(safe.length-1),i=Math.floor(t),p=safe[i] ,q=safe[Math.min(i+1,safe.length-1)] ,f=t-i;
 return {position:{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f},moving:safe.length>1,direction:{x:q.x-p.x,y:q.y-p.y},phase};
}
function pedestrian(c      ,citizen        ,pose          ,selected        ){
 const n=Number(citizen.id.slice(1)),x=pose.position.x+.5+(n%4-1.5)*.085,y=pose.position.y+.5+(Math.floor(n/4)%3-1)*.075,q=isoProject(x,y);
 const bob=pose.moving?Math.sin(pose.phase*9+n)*.025:0,stride=pose.moving?Math.sin(pose.phase*11+n)*.073:0;
 c.fillStyle='#26312650';c.beginPath();c.ellipse(q.x,q.y,.12,.056,0,0,Math.PI*2);c.fill();
 if(selected){c.beginPath();c.ellipse(q.x,q.y,.23,.11,0,0,Math.PI*2);c.strokeStyle='#fff3aa';c.lineWidth=.05;c.stroke()}
 const skin=['#e0b48e','#b78661','#94694b','#f1d0a1'][n%4] ;
 const line=(x1       ,y1       ,x2       ,y2       ,col       ,width       )=>{c.beginPath();c.moveTo(q.x+x1,q.y+y1);c.lineTo(q.x+x2,q.y+y2);c.lineWidth=width;c.strokeStyle=col;c.stroke()};
 line(-.045,-.15,-.045+stride,.01,'#353d40',.055);line(.045,-.15,.045-stride,.005,'#343c40',.055);
 line(0,-.15,0,-.34+bob,shirts[n%shirts.length] ,.145);line(-.07,-.30+bob,-.1-stride*.35,-.13,skin,.043);line(.07,-.30+bob,.1+stride*.35,-.13,skin,.043);
 c.beginPath();c.arc(q.x,q.y-.40+bob,.073,0,Math.PI*2);c.fillStyle=skin;c.fill();c.beginPath();c.arc(q.x,q.y-.421+bob,.071,Math.PI,Math.PI*2);c.fillStyle='#514034';c.fill();
 if(citizen.activity==='shop'){c.fillStyle='#d5b27e';c.fillRect(q.x+.09,q.y-.17,.08,.10)}
}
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
 if(agents)for(const citizen of w.citizens){const pose=poses?.get(citizen.id)??{position:citizen.position,moving:false,direction:{x:0,y:0},phase:0};objects.push([pose.position.x+pose.position.y+1,()=>pedestrian(c,citizen,pose,selected===citizen.id)])}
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
 if(kind==='portfolio'){r(5,12,21,14,G);path([[3,13],[15,3],[29,13]],R);r(8,15,5,5,B);r(20,15,4,5,B);r(14,18,5,8,D);r(3,26,27,2,C)}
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
