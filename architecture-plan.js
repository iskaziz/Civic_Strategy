import {designPreset,validDesign} from './footprint-design.js';
import {neighbourhoodTheme} from './wfc-layout.js';
import {parcelCells} from './settlement-design.js';
import {previewDistrict,                    } from './district.js';
                                      
const modules=['l','wide','compact','full','courtyard','rear wing','stepped','side wing']         ;
                                   
export function moduleCells(kind       ,rotation       ){
 if(kind==='l'||kind==='wide'||kind==='compact'||kind==='full')return designPreset(kind,rotation);
 const result         =[];
 for(let y=0;y<6;y++)for(let x=0;x<6;x++){
  const keep=kind==='courtyard'?(y>=3||x<=1||x>=4):kind==='rear wing'?(y>=2||x>=2&&x<=3):kind==='stepped'?(y>=4||x>=1&&x<=4&&y>=2||x>=2&&x<=3):y>=3||x<=2&&y>=1;
  if(!keep)continue;let a=x,b=y;for(let r=0;r<rotation;r++)[a,b]=[b,5-a];result.push(a+','+b);
 }return result;
}
/** Returns a real buildable, cost-checked footprint or no proposal. No automatic purchase. */
export function architecturePlan(w      ,command                                                 ,variation=0){
 const plot=w.plots.find(p=>p.id===command.plot);if(!plot)return;
 const theme=neighbourhoodTheme(w.seed,plot.x,plot.y),allowed=new Set(parcelCells(w,plot.id));
 const families           =[['l','rear wing','courtyard','full','side wing','wide','stepped','compact'],['compact','courtyard','side wing','l','stepped','full','rear wing','wide'],['stepped','wide','rear wing','full','compact','side wing','l','courtyard'],['full','side wing','compact','stepped','wide','courtyard','rear wing','l']];
 // Large licensed outdoor kits keep their designed envelope.
 const candidates=command.specialty==='stadium'||command.specialty==='farm'?(['full']         ):families[theme] ,n=((variation%candidates.length)+candidates.length)%candidates.length;
 for(let j=0;j<candidates.length;j++){const kind=candidates[(j+n)%candidates.length] ,cells=moduleCells(kind,command.rotation).filter(k=>allowed.has(k));if(!validDesign(cells,command.rotation)||((command.specialty==='stadium'||command.specialty==='farm')&&cells.length!==36))continue;const check=previewDistrict(w,{...command,cells});if(check.ok)return {cells,kind,theme,cost:check.cost}}
}
