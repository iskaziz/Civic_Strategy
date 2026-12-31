/** Shared authoritative geometry for regional actors and their rendered equipment. */
                                                   
export const GATES=[{label:'A',z:-10},{label:'B',z:-13.4}]         ;
export const airportGate=(gate       )=>GATES[gate===1?1:0] ;
                                                                        
const given=['Maya','Daniel','Aisha','Liam','Nora','Elliot','Samira','Theo','Mei','Arun','Leila','Noah','Sofia','Adam','Iris','Ravi'];
const families=['Hale','Tan','Rahman','Rivera','Lim','Patel','Brooks','Chen','Santos','Khan','Reed','Morgan'];
export function airIdentity(flight       ,slot       ,direction           )            {
 const i=(flight*5+slot*7+(direction==='out'?3:0))%given.length;
 return {id:direction+'-'+flight+'-'+slot,name:given[i]+' '+families[flight%families.length],age:25+(flight+slot*6)%24,skill:45+(flight*3+slot*15)%35}
}
                                                                                                                           
                                                                                                                                                                                                                                   
export function ticketManifest(flight       ,gate    )         {return Array.from({length:4},(_,i)=>({passenger:'out-'+flight+'-'+i,number:'NB-'+flight+'-'+(i+1),fare:6200+i*400,gate,status:'reserved'}))}
                                          
export const homeLayout=(home   ,index       )=>({
 door:{x:home.x,z:home.z+1.70},hall:{x:home.x,z:home.z+.35},
 slots:{sleep:{x:home.x+(index%2?1.12:-1.12),z:home.z-1.04},eat:{x:home.x+(index%2?.58:-.58),z:home.z+.69},relax:{x:home.x+(index%2?.78:-.78),z:home.z+1.13}},
});
export const CAMP_ACTIVITIES=[
 {id:'cook',label:'Campfire cooking',point:{x:19.7,z:-11.68},approach:{x:19,z:-10},duration:32,action:'cook'},
 {id:'fish',label:'Fishing from dock',point:{x:24,z:-12.05},approach:{x:24,z:-9.5},duration:44,action:'fish'},
 {id:'kayak',label:'Kayaking',point:{x:24.4,z:-10.2},approach:{x:24,z:-9.5},duration:42,action:'paddle'},
 {id:'swim',label:'Lake swimming',point:{x:26.5,z:-10.1},approach:{x:26.5,z:-9.4},duration:32,action:'swim'},
 {id:'picnic',label:'Picnic',point:{x:20.6,z:-9.5},approach:{x:19,z:-10},duration:30,action:'eat'},
]         ;
                                                            
                                                                                                                    
                                                         
export const newActivityTotals=()                   =>({cook:0,fish:0,kayak:0,swim:0,picnic:0});
export const activitySpec=(id           )=>CAMP_ACTIVITIES.find(x=>x.id===id) ;
export function lakeActivityPoint(a             ,clock       ){const q=activitySpec(a.kind),f=Math.max(0,Math.min(1,(clock-a.started)/q.duration)),angle=f*2*Math.PI;
 return a.kind==='kayak'?{x:q.point.x+Math.sin(angle)*1.65,z:q.point.z-(1-Math.cos(angle))*1.45,heading:Math.atan2(Math.cos(angle)*1.65,-Math.sin(angle)*1.45)}:a.kind==='swim'?{x:q.point.x+Math.sin(angle)*.45,z:q.point.z-Math.sin(angle/2)*1.75,heading:Math.atan2(Math.cos(angle)*.45,-Math.cos(angle/2)*.875)}:{...q.point,heading:a.kind==='fish'?Math.PI:0}
}
