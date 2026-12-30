import {migrateRetreatLayout} from './retreat-trade.js';
                                      
import {validateWorld} from './validation.js';
import {advancedState} from './civic.js';
import {newFinance} from './world.js';
import {auditWorld} from './engine.js';
export const SAVE_KEY='civic-ledger:cycles4-8:v4';
export const CYCLE3_SAVE_KEY='civic-ledger:cycle3:v3';
export const PREVIOUS_SAVE_KEY='civic-ledger:cycle2:v2';
export const LEGACY_SAVE_KEY='civic-ledger:cycle1:v1';
export function encode(w      )       {return JSON.stringify({format:'civic-ledger',schema:4,landscapeRevision:158,world:w})}
export function decode(raw       )      {
 if(raw.length>100_000_000)throw Error('Save exceeds 100 MB');
 const obj=JSON.parse(raw);if(obj?.format!=='civic-ledger'||![1,2,3,4].includes(obj.schema)||obj.world?.version!==obj.schema)throw Error('Unsupported save schema');
 if(obj.schema===1){
  const legacy=obj.world;if(!Array.isArray(legacy.businesses)||legacy.businesses.length!==28||!Array.isArray(legacy.plots)||legacy.plots.some((p    )=>p.owner==='player'))throw Error('Invalid legacy world');
  legacy.version=2;legacy.landBasis={};
  for(const b of legacy.businesses){b.staffTarget=b.capacity;b.enabled=true;b.readyTick=0;b.advertising=0;b.advertisingActive=false;b.finance=newFinance(b.stock*b.cost,0,b.revenue)}
 }
 if(obj.schema<3){
  const legacy=obj.world;if(!Array.isArray(legacy.businesses))throw Error('Invalid legacy businesses');
  legacy.version=3;legacy.rentIncome=0;legacy.propertyMaintenance=0;legacy.liquidations=0;legacy.jobSwitches=0;
  for(const b of legacy.businesses){Object.assign(b,{inputs:0,inputValue:0,shipments:[],produced:0,loan:null,retired:false,ownerEarningsBasis:0});Object.assign(b.finance,{interestExpense:0,writeoffs:0})}
 }
 if(obj.schema<4){obj.world.version=4;obj.world.advanced=advancedState()}
 validateWorld(obj.world);
 const w      =obj.world;if((obj.landscapeRevision??0)<158)migrateRetreatLayout(w);
 const errors=auditWorld(w);if(errors.length)throw Error('Save integrity: '+errors.slice(0,3).join('; '));return w;
}
