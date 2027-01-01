                                                 
import {roadColour,freightVehicles,freightColour} from './transport.js';
import {SIZE} from './navigation.js';
import {developmentLevel} from './development.js';
import {KENNEY_SPRITES} from './art-data.js';
const artImages                                ={};
const artMasks                         ={};
export function loadArt(onload         ){if(typeof Image==='undefined')return;for(const [name,data] of Object.entries(KENNEY_SPRITES)){const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');if(ctx){ctx.drawImage(img,0,0);artMasks[name]=ctx.getImageData(0,0,c.width,c.height)}onload()};img.src=data;artImages[name]=img}}
export function artReady(){return Object.keys(artImages).length>0&&Object.values(artImages).every(i=>i.complete&&i.naturalWidth>0)}
export function isoProject(x       ,y       )      {return {x:SIZE/2+(x-y)*.47,y:5.2+(x+y)*.235}}
export function isoUnproject(x       ,y       )      {const a=(x-SIZE/2)/.47,b=(y-5.2)/.235;return {x:(a+b)/2,y:(b-a)/2}}
export function plotSprite(p     ){const n=Number(p.id.slice(1));const choices                        ={housing:['030','125','025'],food:['100','115'],retail:['010','020'],supply:['085','035'],civic:['125','040']};return p.kind==='vacant'?null:'buildingTiles_'+choices[p.kind] [n%choices[p.kind] .length]}
function upperSprite(p     ){return 'buildingTiles_'+({housing:'045',food:'050',retail:'000',supply:'055',civic:'015',vacant:'015'}[p.kind])}
function isoQuad(c                         ,x       ,y       ,w       ,h       ,fill       ,stroke        ,width=.04){const points=[isoProject(x,y),isoProject(x+w,y),isoProject(x+w,y+h),isoProject(x,y+h)];c.beginPath();c.moveTo(points[0] .x,points[0] .y);for(const p of points.slice(1))c.lineTo(p.x,p.y);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function artSprite(c                         ,name       ,p      ,width       ,bottom       ){const im=artImages[name];if(!im?.complete||!im.naturalWidth)return false;const h=width*im.naturalHeight/im.naturalWidth;c.drawImage(im,p.x-width/2,p.y+bottom-h,width,h);return true}
export function isoHit(world      ,x       ,y       )               {
 // Reverse painter order and the original sprite opacity determine visual selection,
 // so a roof can be clicked even when it projects over a different ground plot.
 for(const s of [...world.plots].sort((a,b)=>b.x+b.y-a.x-a.y)){
  const q=isoProject(s.x+2,s.y+2),sprite=plotSprite(s);if(!sprite)continue;
  const layers=[{sprite,width:3.3,bottom:1.1},...Array.from({length:developmentLevel(world,s)-1},(_,i)=>({sprite:upperSprite(s),width:2.5,bottom:-.12-i*.73}))].reverse();
  for(const l of layers){const mask=artMasks[l.sprite];if(!mask)continue;const height=l.width*mask.height/mask.width,u=Math.floor((x-q.x+l.width/2)/l.width*mask.width),v=Math.floor((y-q.y-l.bottom+height)/height*mask.height);if(u>=0&&v>=0&&u<mask.width&&v<mask.height&&mask.data[(v*mask.width+u)*4+3] >100)return s;}
 }
 const p=isoUnproject(x,y);return world.plots.find(s=>p.x>=s.x&&p.x<s.x+s.w&&p.y>=s.y&&p.y<s.y+s.h);
}
export function drawIsometric(c                         ,w      ,overlay       ,colour                 ,selected                 ,agents        ,visualTick=w.tick,showFreight=true){
 // Projection preserves simulation grid and supports a separate analytical top-down map.
 isoQuad(c,0,0,60,60,'#61775f','#91a78b',.08);
 const roads=new Set(w.roads);
 for(const n of roads){const x=n%SIZE,y=Math.floor(n/SIZE);if(x>60||y>60)continue;isoQuad(c,x,y,1,1,roadColour(w,{x,y},'#415054'));if(x%5===0&&y%5!==0&&y%2===0){const a=isoProject(x+.5,y+.15),b=isoProject(x+.5,y+.7);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle='#bfc2ac';c.lineWidth=.035;c.stroke()}else if(y%5===0&&x%5!==0&&x%2===0){const a=isoProject(x+.15,y+.5),b=isoProject(x+.7,y+.5);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle='#bfc2ac';c.lineWidth=.035;c.stroke()}}
 for(const p of w.plots){
  isoQuad(c,p.x+.05,p.y+.05,p.w-.1,p.h-.1,p.kind==='vacant'?'#91a37a':'#aeb69a',p.owner==='player'?'#f3d47d':'#263c37',p.owner==='player'?.14:.055);
  if(overlay!=='land'){c.globalAlpha=.8;isoQuad(c,p.x+.1,p.y+.1,p.w-.2,p.h-.2,colour(p));c.globalAlpha=1}
  // Real city pack crosswalk detail, repeated only at plot entrances.
  if(p.id.endsWith('0'))artSprite(c,'cityTiles_056',isoProject(p.door.x+.5,p.door.y+.5),.94,.25);
 }
 const objects                    =[];
 for(const p of w.plots){
  const q=isoProject(p.x+2,p.y+2),sprite=plotSprite(p);
  objects.push([p.x+p.y+4,()=>{
   if(p.kind==='vacant'){c.fillStyle='#667b55';for(let i=0;i<3;i++){const a=isoProject(p.x+.7+i*.7,p.y+.8+i*.45);c.beginPath();c.arc(a.x,a.y,.14,0,Math.PI*2);c.fill()}}
   else {
    c.globalAlpha=overlay==='land'?1:.68;
    if(!sprite||!artSprite(c,sprite,q,3.3,1.1)){isoQuad(c,p.x+.5,p.y+.5,3,3,colour(p),'#263c37',.1)}
    for(let i=1;i<developmentLevel(w,p);i++)artSprite(c,upperSprite(p),q,2.5,-.12-(i-1)*.73);
    c.globalAlpha=1;
    if(w.advanced.developments?.[p.id]?.project){c.strokeStyle='#f2c35e';c.lineWidth=.14;c.beginPath();c.moveTo(q.x-1.25,q.y+.9);c.lineTo(q.x+1.25,q.y+.9);c.stroke();c.fillStyle='#ffe2a0';c.font='bold .56px system-ui';c.textAlign='center';c.fillText('WORKS',q.x,q.y-1.8)}
   }
   if(selected===p.id||p.owner==='player'){isoQuad(c,p.x+.06,p.y+.06,3.88,3.88,'#ffffff00',selected===p.id?'#fff4a8':'#f4d675',selected===p.id?.2:.13)}
   if(p.kind==='vacant'||selected===p.id||p.owner==='player'){
    c.fillStyle=p.owner==='player'||selected===p.id?'#fff1a7':'#e7ebd5';c.font='bold .56px system-ui';c.textAlign='center';c.fillText(p.id,q.x,q.y+1.45);
   }
   if(p.kind!=='vacant'){const marker=isoProject(p.x+3.55,p.y+3.55);c.fillStyle=colour(p);c.beginPath();c.arc(marker.x,marker.y+.18,.24,0,Math.PI*2);c.fill();c.strokeStyle='#243437';c.lineWidth=.055;c.stroke()}
  }]);
 }
 if(agents)for(const citizen of w.citizens){const p=isoProject(citizen.position.x+.5+(Number(citizen.id.slice(1))%3-1)*.15,citizen.position.y+.5);objects.push([citizen.position.x+citizen.position.y+1,()=>{c.beginPath();c.arc(p.x,p.y-.12,selected===citizen.id?.26:.13,0,Math.PI*2);c.fillStyle=citizen.activity==='work'?'#9be9b0':citizen.activity==='shop'?'#ffe09a':'#e0e8e9';c.fill()}])}
 if(showFreight)for(const v of freightVehicles(w,visualTick)){const p=isoProject(v.position.x+.5,v.position.y+.5);objects.push([v.position.x+v.position.y+1.05,()=>{c.fillStyle='#16272a';c.fillRect(p.x-.32,p.y-.13,.64,.3);c.fillStyle=freightColour(v.kind);c.fillRect(p.x-.3,p.y-.35,.43,.28);c.fillStyle='#e4e9e4';c.fillRect(p.x+.14,p.y-.24,.17,.17);c.fillStyle='#152126';c.fillRect(p.x-.23,p.y+.04,.13,.13);c.fillRect(p.x+.15,p.y+.04,.13,.13)}])}
 for(const [,draw] of objects.sort((a,b)=>a[0]-b[0]))draw();
 if(selected){const citizen=w.citizens.find(v=>v.id===selected);if(citizen){const start=isoProject(citizen.position.x+.5,citizen.position.y+.5);c.strokeStyle='#ffe596';c.lineWidth=.12;c.beginPath();c.moveTo(start.x,start.y);for(const v of citizen.path){const p=isoProject(v.x+.5,v.y+.5);c.lineTo(p.x,p.y)}c.stroke()}}
}
