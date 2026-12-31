// Original art direction: small, readable, warm human silhouettes; all values are authored.
export function characterProfile(id       ,age       ,role       ){
 const n=Number(id.slice(1))||0,work=role!=='Resident';
 return {skin:[0xd9a77f,0xa67250,0xf0c8a3,0x80543d,0xb88c6a][n%5] ,hair:[0x392b25,0x5a3d2d,0x24292c,0x986a40,0x77716a][(n*7)%5] ,shirt:role==='Nurse'?0xc5e8e2:role==='Teacher'?0x8b9cb9:role==='Events staff'?0x997746:role==='Gatherer'?0x667d42:role==='Builder'?0xe4a83b:role==='Hospitality'?0xf3e8ca:role==='Shop assistant'?0x45949a:role==='Technician'?0x51729e:[0xb36854,0x74966e,0x4d779c,0xd0a15c,0x8e719d,0x4f8b82][n%6] ,pants:[0x424f60,0x554a42,0x68634d,0x36474e][n%4] ,height:age<18?.81:age>62?.92:.94+(n%5)*.035,width:.9+(n%4)*.08,hairStyle:n%4,accessory:work?0:n%5,variant:n%20};
}
export function routineTemperament(id       ){let h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return {breakEvery:3+h%3,restThreshold:32+(h>>>5)%9,hungerThreshold:50+(h>>>9)%11,leisure:(h&1)?"sofa":"seat"}         }
                                                        // hip, knee, shoulder, elbow, lift, lean
const WALK        =[[-.56,.10,.49,-.22,.015,.055],[-.20,.40,.24,-.32,-.006,.06],[.32,.53,-.22,-.50,.018,.06],[.48,.10,-.45,-.28,.029,.055],[.12,.08,-.11,-.19,.01,.05],[-.40,.34,.35,-.30,.012,.055]];
const BOARD        =[[0,.08,-.22,-.35,0,.06],[-.86,1.05,-.66,-.75,.04,.24],[-.58,.7,-.45,-.4,.07,.16],[-.24,.18,-.1,-.23,0,.03]];
export function characterMotion(mode       ,phase       ,side       ){
 let f      ;if(mode==='walk'||mode==='board'||mode==='exit'){const frames=mode==='walk'?WALK:BOARD;const q=mode==='walk'?((phase+(side>0?.5:0))%1+1)%1:Math.max(0,Math.min(.999,mode==='exit'?1-phase:phase));const idx=q*(mode==='walk'?frames.length:frames.length-1),a=frames[Math.floor(idx)] ,b=frames[(Math.floor(idx)+1)%frames.length] ,t=idx%1;f=a.map((v,i)=>v+(b[i] -v)*t)         ;
 }else if(mode==='sleep')f=[0,.05,-.09,-.15,0,0];else if(mode==='sit')f=[-1.15,1.25,-.12,-.45,0,.02];else f=[.018*Math.sin(phase*6),.045,-.06+.03*Math.sin(phase*4),-.14,0,.005*Math.sin(phase*3)];
 return {hip:f[0],knee:f[1],shoulder:f[2],elbow:f[3],lift:f[4],lean:f[5]};
}

// Authored additive joint poses for the licensed skeleton, in radians. These
// are used alongside the imported locomotion clips, never instead of routing.
                                                            
export function activityPose(task       ,seconds       ,weight=1)          {
 const phase=seconds*2*Math.PI,beat=Math.sin(phase*.65),slow=Math.sin(phase*.23),out          ={};
 const joint=(key       ,x       ,y=0,z=0)=>{out[key]=[x*weight,y*weight,z*weight]};
 const active=['fish','paddle','swim','cook','serve','work','stock','wash','eat','dress','gather','unload','carry','build'].includes(task);
 if(!active&&task!=='sleep'&&task!=='sit')return out;
 if(task==='fish'){joint('Spine',.12);joint('RightArm',-.65+beat*.13);joint('RightForeArm',-.72);joint('LeftArm',-.38);joint('LeftForeArm',-.43);joint('Head',.12);return out}
 if(task==='paddle'||task==='swim'){const stroke=Math.sin(phase*.55);joint('Spine',task==='swim'?.20:.13,stroke*.20);for(const [side,sign] of [['Left',-1],['Right',1]]         ){joint(side+'Arm',-.68+sign*stroke*.55,sign*.18,sign*.17);joint(side+'ForeArm',-.57+sign*stroke*.24);if(task==='swim')joint(side+'UpLeg',sign*stroke*.30)}return out}
 if(task==='sleep'){joint('Spine',-.06);joint('Head',.06);return out}
 if(task==='sit'){joint('Spine',.07);joint('Head',-.06);return out}
 const bend=task==='gather'||task==='unload'?.32:task==='build'?.19:task==='wash'||task==='cook'?.14:task==='stock'?-.06:.07;
 joint('Spine',bend+beat*.035,slow*.04);joint('Spine1',bend*.4,task==='cook'?beat*.09:slow*.035);
 joint('Head',task==='stock'?-.14:task==='eat'?-.05:.13,slow*.09);
 for(const [side,sign] of [['Left',-1],['Right',1]]         ){
  const lift=task==='stock'?.42:task==='carry'?.28:task==='build'?.38+.23*beat:task==='eat'?.36:task==='gather'?.26:task==='wash'?.19:.22;
  joint(side+'Shoulder',-lift*.18,0,sign*.04);
  joint(side+'Arm',-lift,sign*.07,sign*.06);
  joint(side+'ForeArm',-.45-(task==='cook'||task==='wash'?.15*beat:task==='eat'?.3:0));
  joint(side+'UpLeg',-bend*.32);joint(side+'Leg',bend*.48);joint(side+'Foot',-bend*.16);
 }
 return out
}
export function taskHandTargets(task       ,seconds       ){const t=seconds*2*Math.PI,beat=Math.sin(t*.65);const h=task==='gather'?.18:task==='stock'?.42:task==='cook'?.29:task==='wash'?.27:task==='eat'?.43:task==='build'?.36:.32,reach=task==='stock'?.24:task==='eat'?.10:task==='carry'?.20:.18;
 return [[-.11+(task==='wash'?beat*.025:0),h-.022*beat,reach],[.11+(task==='cook'?beat*.034:0),h+(task==='build'?.12:.035)*beat,reach+.018*beat]]         
}

/** Blend every affected joint including those released by the previous activity. */
export function blendJointPoses(a          ,b          ,f       )          {
 const t=Math.max(0,Math.min(1,f)),q=t*t*(3-2*t),out          ={};
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]??[0,0,0],y=b[k]??[0,0,0];out[k]=[x[0]*(1-q)+y[0]*q,x[1]*(1-q)+y[1]*q,x[2]*(1-q)+y[2]*q]}
 return out;
}
