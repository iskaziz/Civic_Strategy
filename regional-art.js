import {campPresentation} from './location-production.js';
import {atmosphereUniforms} from './atmosphere-refinement.js';
                                                     
import {animateVehicle,roadGrade,installVehicleLamps} from './vehicle-motion.js';
import {CAMP_ARRIVAL_WALK,roundedRoad,CAMP_SCALE,CAMP_CENTRE,CAMP_Y,campPoint,campHeight,campInside,CAMP_ROAD,CAMP_PARK,CAMP_SUPPLY,CAMP_RECEPTION,CAMP_HUB,CAMP_BRIDGE,CAMP_JUNCTION,CAMP_FIRE,CAMP_PICNIC,CAMP_DOCK,CAMP_FISH,CAMP_KAYAK,CAMP_SWIM,CAMP_WALK,CAMP_PITCH_LOCATIONS,pitchWalk,publicLoop} from './camp-layout.js';
import {CAMP_STATIC_LAYOUT} from './camp-scene-fallback.js';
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
const lakeClock={value:0},lakeRain={value:0},lakeSky={value:new T.Color(0x7eacbc)},lakeReflect={value:.2},lakeDay={value:1};
/** Original water geometry, with procedural world-space surface detail (no replacement terrain). */
function animateLake(m                       ){
 m.roughness=.41;m.userData.planarWater=true;m.map=null;m.normalMap=null;m.roughnessMap=null;m.color.set(0x4f909e);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{lakeClock,lakeRain,lakeSky,lakeReflect,lakeDay,reflectionMap:atmosphereUniforms.reflectionMap,reflectionMatrix:atmosphereUniforms.reflectionMatrix,reflectionEnabled:atmosphereUniforms.reflectionEnabled});
 s.vertexShader="varying vec3 lakeWorld;\n"+s.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvec4 lakePos=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlakePos=instanceMatrix*lakePos;\n#endif\nlakeWorld=(modelMatrix*lakePos).xyz;");
 s.fragmentShader="uniform float lakeClock,lakeRain,lakeReflect,lakeDay,reflectionEnabled;uniform vec3 lakeSky;uniform sampler2D reflectionMap;uniform mat4 reflectionMatrix;varying vec3 lakeWorld;\n"+s.fragmentShader.replace("#include <tonemapping_fragment>",`
 vec2 p=lakeWorld.xz;float w1=sin(p.x*1.75+p.y*.83-lakeClock*.48),w2=sin(p.y*2.13-p.x*.67+lakeClock*.40);
 vec3 base=mix(vec3(.019,.14,.26),vec3(.055,.32,.37),.45+.15*w1+.12*w2)*(.16+.84*lakeDay);
 vec2 local=fract(p*2.3)-.5;float age=fract(lakeClock*.85+fract(sin(dot(floor(p*2.3),vec2(127.1,311.7)))*43758.5453));float ring=(1.0-smoothstep(.008,.055,abs(length(local)-age*.7)))*(1.0-age);float aa=1.0-smoothstep(.045,.20,length(fwidth(p)));base+=ring*lakeRain*.055*aa;float rip=pow(max(0.0,sin(p.x*7.1+p.y*4.3-lakeClock*.9)*cos(p.y*9.2-p.x*2.4+lakeClock*.7)),18.0);base+=rip*.035*aa*lakeDay;
 vec4 rp=reflectionMatrix*vec4(lakeWorld.x,-.05,lakeWorld.z,1.0);vec2 uv=rp.xy/rp.w+vec2(w1,w2)*.005;float valid=step(.005,uv.x)*step(.005,uv.y)*step(uv.x,.995)*step(uv.y,.995);
 vec3 reflected=texture2D(reflectionMap,clamp(uv,0.0,1.0)).rgb;
 float flatWater=1.0-smoothstep(.1,.65,abs(lakeWorld.y));base=mix(base,lakeSky,lakeReflect*.22);base=mix(base,reflected,reflectionEnabled*valid*flatWater*.23);gl_FragColor.rgb=base;
 #include <tonemapping_fragment>`);};m.customProgramCacheKey=()=>"civic-camp-water-262";
}
const asphalt=mat(0x505b5e),concrete=mat(0xbcb9a8),dirt=mat(0x92734e),lawn=mat(0x72994d),white=mat(0xeee8d9);
asphalt.userData.wetAsphalt=true;
// Fine-grained tonal variation follows world coordinates on both road surfaces and paths.
dirt.onBeforeCompile=s=>{s.vertexShader="varying vec2 roadXZ;\n"+s.vertexShader.replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nroadXZ=(modelMatrix*vec4(transformed,1.0)).xz;");s.fragmentShader="varying vec2 roadXZ;\n"+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
float grain=fract(sin(dot(floor(roadXZ*83.0),vec2(12.9898,78.233)))*43758.5453);
float roadPatch=sin(roadXZ.x*2.7+roadXZ.y*2.4)*sin(roadXZ.y*4.7-roadXZ.x);
diffuseColor.rgb*=.94+.12*grain+.055*roadPatch;
`)};dirt.customProgramCacheKey=()=>"civic-dirt184";
export function regionalGround(land             ,x       ,z       ){return (Math.abs(x-CAMP_BRIDGE.x)<.55&&Math.abs(z-CAMP_BRIDGE.z)<.34?.91:campHeight(x,z))??regionalTerrain(scenicHeight(land,x,z,terrainHeight(x,z,land.bounds,land.seed)),{x:0,y:land.bounds.minz+4},x,z)}
function slab(g        ,x       ,y       ,z       ,w       ,h       ,d       ,m           ){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function place(g        ,land             ,id       ,x       ,z       ,scale=.34,yaw=0,y        ){const o=kitModel(id,scale);if(!o)return; o.position.set(x,y??regionalGround(land,x,z),z);o.rotation.y=yaw;g.add(o);return o}
const pf=(prefix       ,key       )=>'pf'+prefix+'_'+key.replaceAll('-','_');
function ribbon(g        ,land             ,path     ,width       ,material           ,offset=.055){const pos         =[],indices         =[];const length=path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i] .x,p.z-path[i] .z),0),n=Math.ceil(length*4);for(let i=0;i<=n;i++){const a=samplePath(path,i/n),b=samplePath(path,Math.min(1,(i+.25)/n)),c=samplePath(path,Math.max(0,(i-.25)/n)),heading=Math.atan2(b.x-c.x,b.z-c.z);for(const side of [-1,1]){const x=a.x+Math.cos(heading)*width/2*side,z=a.z-Math.sin(heading)*width/2*side;pos.push(x,regionalGround(land,x,z)+offset,z)}if(i<n){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(indices);geom.computeVertexNormals();const o=new T.Mesh(geom,material);o.material.side=T.DoubleSide;o.receiveShadow=true;g.add(o)}
export function regionalScene(target        ,land             ,turn       ,_hollowCutaway=false){
 const g=new T.Group(),origin=scenicPoint(0,0,turn);g.position.set(origin.x,0,origin.z);g.rotation.y=-turn*Math.PI/2;target.add(g);
 const entry=land.bounds.minz+4.5,road=CAMP_ROAD(entry);
 // Exact vendor scene: keep every authored static transform. Replace only posed
 // figures and the animated camper/boat with the persistent simulation instances.
 let kit=kitModel('pfCamp_scene',CAMP_SCALE);let mode='assembled';
 if(!kit){mode='constituents';kit=new T.Group();kit.scale.setScalar(CAMP_SCALE);let count=0;for(const [id,matrix] of CAMP_STATIC_LAYOUT){const part=kitModel(id,1);if(!part)continue;if(matrix){const root=part.children[0]?.children[0];if(root){new T.Matrix4().fromArray(matrix).decompose(root.position,root.quaternion,root.scale);root.updateMatrix()}}kit.add(part);count++}if(!count)mode='loading';}
 if(kit){kit.position.set(CAMP_CENTRE.x,CAMP_Y,CAMP_CENTRE.z);const composition=kit.getObjectByName('kit-composition');if(composition){for(const node of [...composition.children])if(['campfire-parent','kid-with-a-flashlight','backpacker','park-ranger','lake-angler','pop-top-camper-van','lake-kayak'].includes(node.name.replace(/_\d+$/,'')))composition.remove(node);}
 kit.traverse(o=>{if(o instanceof T.Mesh){o.receiveShadow=true;o.castShadow=o.name!=='ground'&&o.name!=='water';if(o.name==='water'&&o.material instanceof T.MeshStandardMaterial){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;animateLake(o.material);}}});g.add(kit)}
 // Only the connector toward the campsite is newly authored. The vendor's
 // entire interior ground, paths, facilities, props and vegetation remain intact.
 const connector=roundedRoad(road,.42);ribbon(g,land,connector,2.08,mat(0x9c8e69),.045);ribbon(g,land,connector,1.8,dirt,.07);
 // A small wayfinding sign stands outside the vendor composition and lane.
 const signPoint=samplePath(connector,.56),sx=signPoint.x+Math.cos(signPoint.heading)*1.45,sz=signPoint.z-Math.sin(signPoint.heading)*1.45;
 if(!campInside(sx,sz)){const sign=new T.Group();sign.position.set(sx,regionalGround(land,sx,sz),sz);sign.rotation.y=signPoint.heading;g.add(sign);for(const side of [-1,1])slab(sign,side*.43,.35,0,.075,.70,.09,mat(0x72583e));slab(sign,0,.72,0,1.05,.35,.11,mat(0x496548));if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=384;canvas.height=112;const ctx=canvas.getContext('2d') ;ctx.fillStyle='#496548';ctx.fillRect(0,0,384,112);ctx.fillStyle='#f5e9ca';ctx.textAlign='center';ctx.font='bold 31px sans-serif';ctx.fillText('PINEWATER',192,47);ctx.font='23px sans-serif';ctx.fillText('CAMPGROUND',192,82);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const label=new T.Mesh(new T.PlaneGeometry(1.02,.30),new T.MeshBasicMaterial({map,side:T.DoubleSide}));label.position.set(0,.72,.061);sign.add(label)}}const loop=publicLoop(entry);ribbon(g,land,loop,2.55,concrete,.055);ribbon(g,land,loop,2.05,asphalt,.078);for(let i=1;i<36;i++){const p=samplePath(loop,i/36),mark=slab(g,p.x,regionalGround(land,p.x,p.z)+.088,p.z,.045,.012,.38,white);mark.rotation.y=p.heading}for(const r of compactRoutes(entry,false))ribbon(g,land,r.path.slice(0,2),1.45,dirt,.088);ribbon(g,land,compactRoutes(entry,false)[1] .path.slice(-3),1.25,dirt,.07);return mode;

}
export class RegionalAnimation{
 root=new T.Group();revision=-1;rigs=new Map                                                      ();props=new Map                ();last=0;
 reset(){for(const rig of this.rigs.values())rig.dispose();this.rigs.clear();this.props.clear();this.root.clear()}
 update(w      ,land             ,turn       ,clock       ,time       ,motion        ,wet        ,daylight       ,hollowCutaway=false,atmosphere                                    ){lakeClock.value=time;lakeRain.value=atmosphere?.rain??(wet?1:0);if(atmosphere){lakeSky.value.setRGB(...atmosphere.skyColour);lakeReflect.value=atmosphere.waterReflectivity;lakeDay.value=atmosphere.day}if(modelRevision!==this.revision){this.reset();this.revision=modelRevision}const delta=motion?Math.min(.12,Math.max(0,time-this.last)):0;this.last=time;const p=scenicPoint(0,0,turn);this.root.position.set(p.x,0,p.z);this.root.rotation.y=-turn*Math.PI/2;
 const set=(key       ,id       ,s       ,x       ,z       ,y       ,yaw       ,pitch=0)=>{let g=this.props.get(key);if(!g){const m=key.startsWith("car-")?regionalVehicleModel(id,true):kitModel(id,s);if(!m)return;g=new T.Group();g.add(m);if(key.startsWith('car-'))installVehicleLamps(g,1);this.props.set(key,g);this.root.add(g)}g.position.set(x,y,z);if(g.userData.framed&&motion){const d=Math.atan2(Math.sin(yaw-g.rotation.y),Math.cos(yaw-g.rotation.y));g.rotation.y+=d*Math.min(1,delta*7)}else g.rotation.y=yaw;g.userData.framed=true;g.children[0] .rotation.x=-pitch;return g};
 const ops=w.advanced.district?.regional?.operations,presentation=campPresentation(ops),frac=Math.max(0,Math.min(1,clock-(w.advanced.district?.routines?.seconds??0)+1));
 const vehicles=ops?.compact?mobilityPoses(w,frac):compactRoutes(land.bounds.minz+4.5).map(r=>({...r.path[0] ,id:r.id,heading:0}));
 for(const v of vehicles){const vehicle=set('car-'+v.id,v.id==='camp-supply'?'pfDelivery':pf('Camp','pop-top-camper-van'),v.id==='camp-supply'?.29:.30,v.x,v.z,regionalGround(land,v.x,v.z)+.04,v.heading);if(vehicle){const dx=Math.sin(v.heading)*.48,dz=Math.cos(v.heading)*.48,grade=roadGrade(regionalGround(land,v.x+dx,v.z+dz),regionalGround(land,v.x-dx,v.z-dz),.96),trip=ops?.mobility?.vehicles.find(t=>t.id===v.id);animateVehicle(vehicle,time,motion,undefined,v.id==='camp-supply'&&!!trip&&!trip.moving&&trip.leg===1,{daylight,wet,active:!!trip?.moving,grade,forward:1})}}
 const kayaker=[...(ops?.camp.externalGuests??[]),...(ops?.camp.townGuest?[ops.camp.townGuest]:[])].find(a=>a.experience?.phase==='active'&&a.experience.kind==='kayak'),boat=kayaker?.experience?lakeActivityPoint(kayaker.experience,ops .clock):{...CAMP_KAYAK,heading:Math.PI};set('kayak',pf('Camp','lake-kayak'),.30,boat.x,boat.z,.04+.008*Math.sin(clock*2),boat.heading);
 for(const [key,g] of this.props)if(key.startsWith('gear:'))g.visible=false;
 const patrol=[...CAMP_ARRIVAL_WALK,CAMP_JUNCTION,CAMP_PICNIC,CAMP_JUNCTION,...CAMP_ARRIVAL_WALK.slice().reverse()],period=220,t=(clock%period)/period,pose=samplePath(patrol,t);
 const visitors                                                      =[{id:'camp-ranger',model:'pfCamp_park_ranger',...pose,moving:true,action:'walk'},...(ops?.compact?operationPeople(ops,frac):[])],camper=townCamper(w,clock);if(camper)visitors.push(camper);for(const [id,rig] of this.rigs){rig.root.visible=visitors.some(p=>p.id===id);if(!rig.root.visible&&(id.startsWith('in-')||id.startsWith('out-')||id.startsWith('visitor-'))){rig.dispose();this.root.remove(rig.root);this.rigs.delete(id)}}for(const person of visitors){let rig=this.rigs.get(person.id);if(!rig){const m=skeletalModel(person.model);if(!m)continue;rig=m;this.rigs.set(person.id,rig);this.root.add(rig.root)}const inHouse=false;
 rig.root.visible=true;const sleeping=person.action==='sleep'&&!person.moving,swim=person.experience==='swim',paddle=person.experience==='kayak';const y=regionalGround(land,person.x,person.z)+.03+(person.altitude??0);
 rig.root.position.set(person.x,swim?.01:paddle?.12:sleeping?y+.37:y,person.z);rig.root.rotation.order='YXZ';rig.root.rotation.x=sleeping?Math.PI/2:swim?Math.PI/2-.1:0;const angle=Math.atan2(Math.sin(person.heading-rig.root.rotation.y),Math.cos(person.heading-rig.root.rotation.y));rig.root.rotation.y+=angle*(motion?Math.min(1,delta*8):1);rig.step(person.boarding!==undefined&&person.moving?'board':person.moving?'walk':person.experience==='kayak'?'sit':person.action,delta,undefined,false,person.boarding??0,person.action);
 if(person.experience==='fish'||person.experience==='kayak'){const key='gear:'+person.id+':'+person.experience;let gear=this.props.get(key);if(!gear){gear=new T.Group();this.root.add(gear);this.props.set(key,gear);const pole=slab(gear,0,.0,.0,.036,.036,person.experience==='fish'?1.0:.78,mat(0x7c542c));if(person.experience==='kayak')for(const z of [-.47,.47])slab(gear,0,0,z,.18,.045,.24,mat(0xccad5d));else slab(gear,0,-.15,-.52,.009,.33,.009,mat(0xc1c7c2))}gear.visible=rig.root.visible;gear.position.set(person.x+.11,person.experience==='kayak'?.24:y+.36,person.z);gear.rotation.y=person.heading+(person.experience==='kayak'?Math.PI/2:0);gear.rotation.z=Math.sin(clock*2.9)*.38;gear.rotation.x=person.experience==='fish'?-.25+Math.sin(clock*.9)*.11:0}}
 for(const [key,g] of this.props)if(key.startsWith('gear:')&&!g.visible){g.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(o.material instanceof T.Material)o.material.dispose()}});this.root.remove(g);this.props.delete(key)}
 // Fire colours and lanterns respond to live weather/time.
 let fx=this.props.get('fx');if(!fx){fx=new T.Group();this.root.add(fx);this.props.set('fx',fx);for(let i=0;i<4;i++){const fire=new T.Mesh(new T.ConeGeometry(.055,.23,7),new T.MeshBasicMaterial({color:i%2?0xffa32a:0xffe07b}));fire.position.set(CAMP_FIRE.x+(i-1.5)*.06,regionalGround(land,CAMP_FIRE.x,CAMP_FIRE.z)+.18,CAMP_FIRE.z);fx.add(fire)}for(const p of CAMP_PITCH_LOCATIONS){const light=new T.Mesh(new T.SphereGeometry(.035,6,4),new T.MeshBasicMaterial({color:0xffca68}));light.position.set(p.x+.43,regionalGround(land,p.x,p.z)+.12,p.z);fx.add(light)}}
 fx.children.forEach((o,i)=>{o.visible=i<4?presentation.fire&&!wet: presentation.pitches[i-4]==='occupied'&&(daylight<.55||wet);if(i<4)o.scale.y=.75+.3*Math.sin(clock*6+i*2)});
 // Booking tags update without rebuilding the original kit or adding campsite geometry.
 let tags=this.props.get('pitch-status');if(!tags){tags=new T.Group();this.root.add(tags);this.props.set('pitch-status',tags);for(const p of CAMP_PITCH_LOCATIONS){const tag=slab(tags,p.x+.39,regionalGround(land,p.x+.39,p.z)+.20,p.z,.075,.095,.045,mat(0x778d67));const post=slab(tags,p.x+.39,regionalGround(land,p.x+.39,p.z)+.09,p.z,.028,.18,.028,mat(0x775a3f));tag.userData.status=true;post.userData.status=false}}
 for(let i=0;i<presentation.pitches.length;i++){const stage=presentation.pitches[i],tag=tags.children[2*i]          ,post=tags.children[2*i+1] ;tag.visible=post.visible=stage!=='available';(tag.material                          ).color.setHex(stage==='occupied'?0x64ad74:stage==='reserved'?0xdcb765:0xd8aa90)}
 this.root.userData.pitchStates=presentation.pitches;this.root.userData.campfire=presentation.fire&&!wet;
 }
}
