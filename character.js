// Original art direction: small, readable, warm human silhouettes; all values are authored.
export function characterProfile(id       ,age       ,role       ){
 const n=Number(id.slice(1))||0,work=role!=='Resident';
 return {skin:[0xd9a77f,0xa67250,0xf0c8a3,0x80543d,0xb88c6a][n%5] ,hair:[0x392b25,0x5a3d2d,0x24292c,0x986a40,0x77716a][(n*7)%5] ,shirt:role==='Nurse'?0xc5e8e2:role==='Teacher'?0x8b9cb9:role==='Events staff'?0x997746:role==='Gatherer'?0x667d42:role==='Builder'?0xe4a83b:role==='Hospitality'?0xf3e8ca:role==='Shop assistant'?0x45949a:role==='Technician'?0x51729e:[0xb36854,0x74966e,0x4d779c,0xd0a15c,0x8e719d,0x4f8b82][n%6] ,pants:[0x424f60,0x554a42,0x68634d,0x36474e][n%4] ,height:age<18?.81:age>62?.92:.94+(n%5)*.035,width:.9+(n%4)*.08,hairStyle:n%4,accessory:work?0:n%5,variant:n%20};
}
                                                        // hip, knee, shoulder, elbow, lift, lean
const WALK        =[[-.56,.10,.49,-.22,.015,.055],[-.20,.40,.24,-.32,-.006,.06],[.32,.53,-.22,-.50,.018,.06],[.48,.10,-.45,-.28,.029,.055],[.12,.08,-.11,-.19,.01,.05],[-.40,.34,.35,-.30,.012,.055]];
const BOARD        =[[0,.08,-.22,-.35,0,.06],[-.86,1.05,-.66,-.75,.04,.24],[-.58,.7,-.45,-.4,.07,.16],[-.24,.18,-.1,-.23,0,.03]];
export function characterMotion(mode       ,phase       ,side       ){
 let f      ;if(mode==='walk'||mode==='board'||mode==='exit'){const frames=mode==='walk'?WALK:BOARD;const q=mode==='walk'?((phase+(side>0?.5:0))%1+1)%1:Math.max(0,Math.min(.999,mode==='exit'?1-phase:phase));const idx=q*(mode==='walk'?frames.length:frames.length-1),a=frames[Math.floor(idx)] ,b=frames[(Math.floor(idx)+1)%frames.length] ,t=idx%1;f=a.map((v,i)=>v+(b[i] -v)*t)         ;
 }else if(mode==='sleep')f=[0,.05,-.09,-.15,0,0];else if(mode==='sit')f=[-1.15,1.25,-.12,-.45,0,.02];else f=[.018*Math.sin(phase*6),.045,-.06+.03*Math.sin(phase*4),-.14,0,.005*Math.sin(phase*3)];
 return {hip:f[0],knee:f[1],shoulder:f[2],elbow:f[3],lift:f[4],lean:f[5]};
}
