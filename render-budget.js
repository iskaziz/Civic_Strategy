import {clamp} from './motion-direction.js';
/** Frame-time feedback with hysteresis; changes presentation only. No simulation skipping. */
export class RenderBudget {
 scale=1;         slow=0;        fast=0;        average=20;        lastFrame=0;        cadence=0;
 begin(now       ,active        ){const elapsed=now-this.lastFrame;this.lastFrame=now;this.cadence=active&&elapsed>=12&&elapsed<=200?elapsed:0}
 update(ms       ,quality       ){if(!Number.isFinite(ms)||ms<0||ms>1000)return;ms=Math.max(ms,this.cadence);this.average=this.average*.92+ms*.08;
  if(quality==='high'){this.scale=1;this.slow=this.fast=0;return}
  const floor=quality==='low'?.65:.75;
  if(this.average>36){this.slow++;this.fast=0}else if(this.average<22){this.fast++;this.slow=0}else{this.slow=this.fast=0}
  if(this.slow>=20){this.scale=Math.max(floor,Math.round((this.scale-.10)*100)/100);this.slow=0}
  if(this.fast>=120){this.scale=Math.min(1,Math.round((this.scale+.05)*100)/100);this.fast=0}
 }
 get pressure(){return clamp((1-this.scale)/.35)}
 /** Preserve full pose update for foreground, seated and task-contact actors. */
 interval(quality       ,zoom       ,critical        ){if(critical||quality==='high'||zoom>=30)return 0;return quality==='low'?.10:this.scale<.9?.085:zoom<17?.065:0}
 pixels(ratio       ,quality       ){return Math.max(.5,Math.min(1.5,ratio)*(quality==='low'?.75:1)*this.scale)}
}
