                                      
import {cityPay,civicInt,cityEvent} from './civic.js';
import {transfer} from './ledger.js';
                              
                                                                                          
                                    
export function socialStats(w      ){
 const classes={struggling:0,working:0,affluent:0};
 for(const h of w.households){const amount=w.ledger.balances[h.account] /Math.max(1,h.members.length);if(amount<15000)classes.struggling++;else if(amount<120000)classes.working++;else classes.affluent++}
 const satisfaction=Math.round(w.citizens.reduce((n,c)=>n+c.satisfaction,0)/Math.max(1,w.citizens.length));
 const jobless=w.citizens.filter(c=>!c.employer).length;
 return {...classes,satisfaction,jobless,population:w.citizens.length};
}
export function executeGovernance(w      ,c                  )       {
 const g=w.advanced.governance;
 if(c.kind==='civic-fund'){
  if(!civicInt(c.amount,100,100000))throw Error('Civic contribution must be $1–$1,000');
  cityPay(w,'player','city',c.amount,'voluntary civic contribution');g.civicFunds+=c.amount;return 'Civic treasury contribution recorded';
 }
 if(c.kind==='regulation'){
  if(!g.mandate&&c.active)throw Error('Council mandate lost; improve public outcomes before next election');
  if(typeof c.active!=='boolean'||!civicInt(c.minimumWage,500,5000)||!civicInt(c.permit,0,100000)||!civicInt(c.welfareBudget,0,100000))throw Error('Regulation outside permitted range');
  Object.assign(g,{active:c.active,minimumWage:c.minimumWage,permit:c.permit,welfareBudget:c.welfareBudget});return 'Regulatory and welfare policy updated';
 }
 throw Error('Unknown governance action');
}
export function governanceDaily(w      ){
 const g=w.advanced.governance;if(!g.active)return;
 const stats=socialStats(w),m=w.advanced.municipal,day=Math.floor(w.tick/48)+1;
 // Welfare is an explicit redistribution from the treasury, never implicit cash creation.
 let aid=Math.min(g.welfareBudget,w.ledger.balances.city );
 const vulnerable=w.households.filter(h=>w.ledger.balances[h.account] /h.members.length<15000).sort((a,b)=>w.ledger.balances[a.account] -w.ledger.balances[b.account] );
 for(const h of vulnerable){const amt=Math.min(aid,1500*h.members.length);if(amt&&transfer(w.ledger,w.tick,'city',h.account,amt,'targeted welfare')){aid-=amt;g.welfarePaid+=amt}if(!aid)break}
 // Aggregate fictional property nuisance incidents; safety spending mitigates burden.
 const incidents=Math.max(0,Math.floor((stats.struggling*.08+stats.jobless*.025)*(1-m.services[2] /120)));
 g.incidents+=incidents;const remediation=Math.min(w.ledger.balances.city ,incidents*250);
 if(remediation&&transfer(w.ledger,w.tick,'city','external',remediation,'public safety remediation'))g.incidentCost+=remediation;
 for(const c of w.citizens){if(m.services[0] >=65)c.satisfaction=Math.min(100,c.satisfaction+.1);else if(m.services[0] <25)c.satisfaction=Math.max(0,c.satisfaction-.1);if(day%7===0&&m.services[1] >=65)c.skill=Math.min(100,c.skill+.2)}
 g.approval=Math.max(0,Math.min(100,Math.round(stats.satisfaction*.6+(m.services.reduce((n,x)=>n+x,0)/4)*.4-stats.struggling*.08-incidents*.4)));
 if(day%28===0){g.elections++;g.mandate=g.approval>=50;cityEvent(w,'council',g.mandate?'Council mandate renewed':'Council mandate lost; existing policy remains')}
}
