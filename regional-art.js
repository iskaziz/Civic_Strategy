import {roundedRoad,CAMP_SCALE,CAMP_CENTRE,CAMP_Y,campPoint,campHeight,campInside,CAMP_ROAD,CAMP_PARK,CAMP_SUPPLY,CAMP_RECEPTION,CAMP_HUB,CAMP_BRIDGE,CAMP_JUNCTION,CAMP_FIRE,CAMP_PICNIC,CAMP_DOCK,CAMP_FISH,CAMP_KAYAK,CAMP_SWIM,CAMP_WALK,CAMP_PITCH_LOCATIONS,pitchWalk,publicLoop} from './camp-layout.js';
import {compactRoutes} from './regional-mobility.js';
import {airportGate,homeLayout,activitySpec,lakeActivityPoint} from './regional-detail.js';
import {operationPeople,bagPoses} from './regional-operations.js';
import {mobilityPoses,vehicleRoutes,CROSSINGS} from './regional-mobility.js';
import * as T from 'three';
import {regionalVehicleModel,kitModel,skeletalModel,modelRevision} from './models.js';
import {          } from './types.js';
import {                  scenicPoint,scenicHeight,regionalTerrain} from './scenery.js';
import {terrainHeight} from './landscape.js';
import {REGIONAL,roadPaths,regionalRoadDistance,regionalPeople,townCamper,flightPose,regionalCar,        HALLOWEEN_HOMES,samplePath,regionalClock,FLIGHT_PERIOD} from './regional-destinations.js';
const mat=(color       )=>new T.MeshStandardMaterial({color,roughness:.84});
const lakeClock={value:0},lakeRain={value:0};
/** Original water geometry, with procedural world-space surface detail (no replacement terrain). */
function animateLake(m                       ){m.roughness=.38;m.onBeforeCompile=s=>{s.uniforms.lakeClock=lakeClock;s.uniforms.lakeRain=lakeRain;s.vertexShader="varying vec2 lakeXZ;\n"+s.vertexShader.replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nlakeXZ=(modelMatrix*vec4(transformed,1.0)).xz;");s.fragmentShader="uniform float lakeClock;uniform float lakeRain;varying vec2 lakeXZ;\n"+s.fragmentShader.replace("#include <tonemapping_fragment>",`float wave=sin(lakeXZ.x*12.0+lakeXZ.y*9.0+lakeClock*1.7)*sin(lakeXZ.y*17.0-lakeClock*1.2);float glint=smoothstep(.72,.99,wave);float ring=sin(length(fract(lakeXZ*2.0)-.5)*38.0-lakeClock*6.0);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.065,.30,.39),.19)+vec3(.15,.24,.23)*glint*.27+vec3(.055)*lakeRain*smoothstep(.86,1.0,ring);\n#include <tonemapping_fragment>`)};m.customProgramCacheKey=()=>"civic-camp-water-184"}
const asphalt=mat(0x505b5e),concrete=mat(0xbcb9a8),dirt=mat(0x92734e),lawn=mat(0x72994d),white=mat(0xeee8d9);
// Fine-grained tonal variation follows world coordinates on both road surfaces and paths.
dirt.onBeforeCompile=s=>{s.vertexShader="varying vec2 roadXZ;\n"+s.vertexShader.replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nroadXZ=(modelMatrix*vec4(transformed,1.0)).xz;");s.fragmentShader="varying vec2 roadXZ;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
float grain=fract(sin(dot(floor(roadXZ*83.0),vec2(12.9898,78.233)))*43758.5453);
float roadPatch=sin(roadXZ.x*2.7+roadXZ.y*2.4)*sin(roadXZ.y*4.7-roadXZ.x);
diffuseColor.rgb*=.94+.12*grain+.055*roadPatch;
`)};dirt.customProgramCacheKey=()=>"civic-dirt184";
export function regionalGround(land             ,x       ,z       ){return (Math.abs(x-CAMP_BRIDGE.x)<.55&&Math.abs(z-CAMP_BRIDGE.z)<.34?.79:campHeight(x,z))??regionalTerrain(scenicHeight(land,x,z,terrainHeight(x,z,land.bounds,land.seed)),{x:0,y:land.bounds.minz+4},x,z)}
function slab(g        ,x       ,y       ,z       ,w       ,h       ,d       ,m           ){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function place(g        ,land             ,id       ,x       ,z       ,scale=.34,yaw=0,y        ){const o=kitModel(id,scale);if(!o)return; o.position.set(x,y??regionalGround(land,x,z),z);o.rotation.y=yaw;g.add(o);return o}
const pf=(prefix       ,key       )=>'pf'+prefix+'_'+key.replaceAll('-','_');
function ribbon(g        ,land             ,path     ,width       ,material           ,offset=.055){const pos         =[],indices         =[];const length=path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i] .x,p.z-path[i] .z),0),n=Math.ceil(length*4);for(let i=0;i<=n;i++){const a=samplePath(path,i/n),b=samplePath(path,Math.min(1,(i+.25)/n)),c=samplePath(path,Math.max(0,(i-.25)/n)),heading=Math.atan2(b.x-c.x,b.z-c.z);for(const side of [-1,1]){const x=a.x+Math.cos(heading)*width/2*side,z=a.z-Math.sin(heading)*width/2*side;pos.push(x,regionalGround(land,x,z)+offset,z)}if(i<n){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(indices);geom.computeVertexNormals();const o=new T.Mesh(geom,material);o.material.side=T.DoubleSide;o.receiveShadow=true;g.add(o)}
export function regionalScene(target        ,land             ,turn       ,_hollowCutaway=false){
 const g=new T.Group(),origin=scenicPoint(0,0,turn);g.position.set(origin.x,0,origin.z);g.rotation.y=-turn*Math.PI/2;target.add(g);
 const entry=land.bounds.minz+4.5,road=CAMP_ROAD(entry);
 // Original vendor terrain, including coloured ground, shore, creek, beaches and water.
 const terrain=kitModel('pfCamp_terrain',CAMP_SCALE);if(terrain){terrain.position.set(CAMP_CENTRE.x,CAMP_Y,CAMP_CENTRE.z);terrain.traverse(o=>{if(o instanceof T.Mesh){o.receiveShadow=true;o.castShadow=false;if(o.name==='water'&&o.material instanceof T.MeshStandardMaterial){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;animateLake(o.material);}}});g.add(terrain)}
 const c=(key       ,x       ,z       ,s=CAMP_SCALE,r=0,y        )=>{const p=campPoint(x,z);return place(g,land,pf('Camp',key),p.x,p.z,s,r,y)};
 const at=(key       ,p   ,s=CAMP_SCALE,r=0,y        )=>place(g,land,pf('Camp',key),p.x,p.z,s,r,y);
 // Continuous junction with the district access road; dirt lane follows the land.
 ribbon(g,land,roundedRoad(road,.42),1.80,dirt,.10);const loop=publicLoop(entry);ribbon(g,land,loop,2.55,concrete,.055);ribbon(g,land,loop,2.05,asphalt,.078);for(let i=1;i<36;i++){const p=samplePath(loop,i/36),mark=slab(g,p.x,regionalGround(land,p.x,p.z)+.088,p.z,.045,.012,.38,white);mark.rotation.y=p.heading}for(const r of compactRoutes(entry,false))ribbon(g,land,r.path.slice(0,2),1.45,dirt,.088);ribbon(g,land,compactRoutes(entry,false)[1] .path.slice(-3),1.75,dirt,.085);
 for(const path of [CAMP_WALK,[CAMP_JUNCTION,CAMP_PICNIC,CAMP_DOCK],...CAMP_PITCH_LOCATIONS.map(p=>pitchWalk(p))])ribbon(g,land,path,.43,dirt,.055);
 // Reception and parking on the western arrival glade; creek crossing into the camping terraces.
 c('hip-roof-ranger-station',-228,380,.26,Math.PI);c('timber-wash-house',-221,397,.26,Math.PI);
 c('camp-notice-board',-231,390,.28,Math.PI/2);c('self-registration-post',-227,391,.26);c('trailhead-sign',-236,387,.26,Math.PI/2);
 c('creek-footbridge',-210,388,.35,0,.72);
 c('rv-travel-trailer',-234,395,.26,Math.PI/2);c('teardrop-trailer',-232,382,.26,Math.PI/2);
 // Authentic surveyed pads recorded by the terrain's own metadata; cabins and canvas tents sit on level ground.
 const buildings=[[-197,394,'dome-tent'],[-175,394,'canvas-ridge-tent'],[-190,372,'canvas-wall-tent'],[-210,364,'canvas-ridge-tent'],[-196,385,'porch-log-cabin'],[-178,385,'a-frame-cabin']]         ;
 for(const [i,[x,z,key]] of buildings.entries()){c(key,x,z,.26,Math.PI);const p=CAMP_PITCH_LOCATIONS[i] ;at('pitch-marker-post',{x:p.x-.43,z:p.z},.26);at('camping-lantern',{x:p.x+.43,z:p.z},.26);if(i<4)c('folding-camp-chair',x+2.5,z+1,.26,Math.PI/2)}
 c('splay-leg-lookout-tower',-194,358,.26);c('amphitheatre-bench-row',-195,351,.26);
 c('stone-ring-campfire',-186,400,.30);c('campfire-cooking-grate',-186,400,.30);
 for(let i=0;i<4;i++)c('split-log-bench',-186+Math.cos(i*Math.PI/2)*3.1,400+Math.sin(i*Math.PI/2)*3.1,.30,i*Math.PI/2+Math.PI/2);
 c('heavy-timber-picnic-table',-198,400,.30);c('camp-kitchen-table',-201,398,.30);c('bear-proof-food-locker',-201,396,.26);c('cordwood-pile',-201,382,.26);c('camp-cooler',-197,398,.30);c('camp-water-jug',-200,398,.28);
 c('hammock-on-posts',-203,379,.29);c('lakeside-swing-tree',-165,394,.28);
 // Boardwalk, dock and equipment arranged along the actual waterline.
 c('canoe-rack',-175,402,.28);c('life-jacket-post',-178,404,.28);c('boat-launch-ramp',-169,403,.26,Math.PI);
 for(let i=0;i<3;i++)c('lake-dock-run',-176,406+i*2,.26,Math.PI/2,.18);
 c('swim-raft',-185,419,.26,0,.04);c('lake-rowing-skiff',-169,412,.26,0,.02);c('camp-canoe',-171,408,.26,Math.PI/2,.08);
 // Woodland follows the actual elevated land, leaving pads, access and beachfront clear.
 const excluded=[...buildings.map(p=>campPoint(p[0],p[1])),campPoint(-228,380),campPoint(-221,397),campPoint(-194,358),CAMP_FIRE,CAMP_PICNIC,CAMP_DOCK,CAMP_RECEPTION,CAMP_SUPPLY];
 const trails=[road,CAMP_WALK,[CAMP_JUNCTION,CAMP_PICNIC,CAMP_DOCK],...CAMP_PITCH_LOCATIONS.map(p=>pitchWalk(p))];
 const dist=(p   ,a   ,b   )=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.001,dx*dx+dz*dz)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz)};
 const planted     =[];for(let i=0;i<350;i++){const x=-240+((Math.sin(i*71.15+5)*43758.54)%1+1)%1*94,z=335+((Math.sin(i*18.7+19)*37451.73)%1+1)%1*84,p=campPoint(x,z),y=campHeight(p.x,p.z);if(y===undefined||y<.48||excluded.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.45)||trails.some(path=>path.slice(1).some((q,j)=>dist(p,path[j] ,q)<.78))||planted.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.85))continue;planted.push(p);at('campground-pine-stand',p,.28+(i%3)*.045,i*2.39)}
 for(let i=0;i<65;i++){const x=-216+i*.9,z=404+Math.sin(i*.4)*3,p=campPoint(x,z),h=campHeight(p.x,p.z);if(h!==undefined&&h>=-.06&&h<.32&&Math.abs(x+176)>4&&Math.abs(x+169)>3)c(i%2?'reed-bed':'lake-pebbles',x,z,.26,i*2.4)}
}
export class RegionalAnimation{
 root=new T.Group();revision=-1;rigs=new Map                                                      ();props=new Map                ();last=0;
 reset(){for(const rig of this.rigs.values())rig.dispose();this.rigs.clear();this.props.clear();this.root.clear()}
 update(w      ,land             ,turn       ,clock       ,time       ,motion        ,wet        ,daylight       ,hollowCutaway=false){lakeClock.value=time;lakeRain.value=wet?1:0;if(modelRevision!==this.revision){this.reset();this.revision=modelRevision}const delta=motion?Math.min(.12,Math.max(0,time-this.last)):0;this.last=time;const p=scenicPoint(0,0,turn);this.root.position.set(p.x,0,p.z);this.root.rotation.y=-turn*Math.PI/2;
 const set=(key       ,id       ,s       ,x       ,z       ,y       ,yaw       ,pitch=0)=>{let g=this.props.get(key);if(!g){const m=key.startsWith("car-")?regionalVehicleModel(id,true):kitModel(id,s);if(!m)return;g=new T.Group();g.add(m);this.props.set(key,g);this.root.add(g)}g.position.set(x,y,z);if(g.userData.framed&&motion){const d=Math.atan2(Math.sin(yaw-g.rotation.y),Math.cos(yaw-g.rotation.y));g.rotation.y+=d*Math.min(1,delta*7)}else g.rotation.y=yaw;g.userData.framed=true;g.children[0] .rotation.x=-pitch;return g};
 const ops=w.advanced.district?.regional?.operations,frac=Math.max(0,Math.min(1,clock-(w.advanced.district?.routines?.seconds??0)+1));
 const vehicles=ops?.compact?mobilityPoses(w,frac):compactRoutes(land.bounds.minz+4.5).map(r=>({...r.path[0] ,id:r.id,heading:0}));
 for(const v of vehicles)set('car-'+v.id,v.id==='camp-supply'?'pfDelivery':pf('Camp','pop-top-camper-van'),v.id==='camp-supply'?.29:.30,v.x,v.z,regionalGround(land,v.x,v.z)+.04,v.heading);
 const kayaker=ops?.camp.externalGuests.find(a=>a.experience?.phase==='active'&&a.experience.kind==='kayak'),boat=kayaker?.experience?lakeActivityPoint(kayaker.experience,ops .clock):{...CAMP_KAYAK,heading:Math.PI};set('kayak',pf('Camp','lake-kayak'),.30,boat.x,boat.z,.04+.008*Math.sin(clock*2),boat.heading);
 for(const [key,g] of this.props)if(key.startsWith('gear:'))g.visible=false;
 const patrol=[CAMP_RECEPTION,CAMP_HUB,CAMP_BRIDGE,CAMP_JUNCTION,CAMP_PICNIC,CAMP_JUNCTION,CAMP_BRIDGE,CAMP_HUB,CAMP_RECEPTION],period=220,t=(clock%period)/period,pose=samplePath(patrol,t);
 const visitors                                                      =[{id:'camp-ranger',model:'pfCamp_park_ranger',...pose,moving:true,action:'walk'},...(ops?.compact?operationPeople(ops,frac):[])],camper=townCamper(w,clock);if(camper)visitors.push(camper);for(const [id,rig] of this.rigs){rig.root.visible=visitors.some(p=>p.id===id);if(!rig.root.visible&&(id.startsWith('in-')||id.startsWith('out-')||id.startsWith('visitor-'))){rig.dispose();this.root.remove(rig.root);this.rigs.delete(id)}}for(const person of visitors){let rig=this.rigs.get(person.id);if(!rig){const m=skeletalModel(person.model);if(!m)continue;rig=m;this.rigs.set(person.id,rig);this.root.add(rig.root)}const inHouse=false;
 rig.root.visible=true;const sleeping=person.action==='sleep'&&!person.moving,swim=person.experience==='swim',paddle=person.experience==='kayak';const y=regionalGround(land,person.x,person.z)+.03+(person.altitude??0);
 rig.root.position.set(person.x,swim?.01:paddle?.12:sleeping?y+.37:y,person.z);rig.root.rotation.order='YXZ';rig.root.rotation.x=sleeping?Math.PI/2:swim?Math.PI/2-.1:0;const angle=Math.atan2(Math.sin(person.heading-rig.root.rotation.y),Math.cos(person.heading-rig.root.rotation.y));rig.root.rotation.y+=angle*(motion?Math.min(1,delta*8):1);rig.step(person.boarding!==undefined&&person.moving?'board':person.moving?'walk':person.experience==='kayak'?'sit':person.action,delta,undefined,false,person.boarding??0,person.action);
 if(person.experience==='fish'||person.experience==='kayak'){const key='gear:'+person.id+':'+person.experience;let gear=this.props.get(key);if(!gear){gear=new T.Group();this.root.add(gear);this.props.set(key,gear);const pole=slab(gear,0,.0,.0,.036,.036,person.experience==='fish'?1.0:.78,mat(0x7c542c));if(person.experience==='kayak')for(const z of [-.47,.47])slab(gear,0,0,z,.18,.045,.24,mat(0xccad5d));else slab(gear,0,-.15,-.52,.009,.33,.009,mat(0xc1c7c2))}gear.visible=rig.root.visible;gear.position.set(person.x+.11,person.experience==='kayak'?.24:y+.36,person.z);gear.rotation.y=person.heading+(person.experience==='kayak'?Math.PI/2:0);gear.rotation.z=Math.sin(clock*2.9)*.38;gear.rotation.x=person.experience==='fish'?-.25+Math.sin(clock*.9)*.11:0}}
 for(const [key,g] of this.props)if(key.startsWith('gear:')&&!g.visible){g.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(o.material instanceof T.Material)o.material.dispose()}});this.root.remove(g);this.props.delete(key)}
 // Fire colours and lanterns respond to live weather/time.
 let fx=this.props.get('fx');if(!fx){fx=new T.Group();this.root.add(fx);this.props.set('fx',fx);for(let i=0;i<4;i++){const fire=new T.Mesh(new T.ConeGeometry(.055,.23,7),new T.MeshBasicMaterial({color:i%2?0xffa32a:0xffe07b}));fire.position.set(CAMP_FIRE.x+(i-1.5)*.06,regionalGround(land,CAMP_FIRE.x,CAMP_FIRE.z)+.18,CAMP_FIRE.z);fx.add(fire)}for(const p of CAMP_PITCH_LOCATIONS){const light=new T.Mesh(new T.SphereGeometry(.035,6,4),new T.MeshBasicMaterial({color:0xffca68}));light.position.set(p.x+.43,regionalGround(land,p.x,p.z)+.12,p.z);fx.add(light)}}
 fx.children.forEach((o,i)=>{o.visible=i<4?!wet:daylight<.55||wet;if(i<4)o.scale.y=.75+.3*Math.sin(clock*6+i*2)});
 }
}
