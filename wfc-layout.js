import WFC from 'wavefunctioncollapse';
const palette=[[0x8d,0xa9,0x67,255],[0xb5,0x85,0x65,255],[0x8f,0xa7,0xb2,255],[0xc8,0xb6,0x86,255]];
// Original neighbourhood material pattern — no roads, buildings, property boundaries or simulation state are generated.
const pattern=['001122','001122','330011','330011','223300','223300'];
const seeds=new Map                   ();
function field(seed       ){const old=seeds.get(seed);if(old)return old;let n=seed>>>0;const rng=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};const pixels=new Uint8Array(pattern.flatMap(row=>row.split('').flatMap(k=>palette[+k] )));
 const model=new WFC.OverlappingModel(pixels,6,6,2,16,16,true,true,4);let data                     ;for(let i=0;i<8;i++)if(model.generate(rng)){data=model.graphics();break}
 const result=new Uint8Array(256);for(let i=0;i<256;i++){const k=data?palette.findIndex(p=>p[0]===data [i*4]&&p[1]===data [i*4+1]):-1;result[i]=k>=0?k:Math.floor(rng()*4)}if(seeds.size>12)seeds.clear();seeds.set(seed,result);return result}
export function neighbourhoodTheme(seed       ,x       ,y       ){const i=((Math.floor(x/5)%16+16)%16)+((Math.floor(y/5)%16+16)%16)*16;return field(seed)[i] }
