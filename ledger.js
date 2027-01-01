                                          
export const EXTERNAL='external';
export function createLedger()       {return {balances:{external:1000000000000},entries:[],next:1,total:1000000000000}}
export function account(l       ,id   ){if(Object.hasOwn(l.balances,id))throw Error('Duplicate account');l.balances[id]=0}
export function transfer(l       ,tick       ,from   ,to   ,amount       ,reason       )        {
 if(!Object.hasOwn(l.balances,from)||!Object.hasOwn(l.balances,to)||from===to||!Number.isSafeInteger(amount)||amount<=0)throw Error('Invalid posting');
 if(l.balances[from] <amount)return false;
 if(!Number.isSafeInteger(l.balances[to] +amount))throw Error('Balance overflow');
 l.balances[from] -=amount;l.balances[to] +=amount;l.entries.push({id:l.next++,tick,from,to,amount,reason});return true;
}
export function auditLedger(l       )         {
 const errors         =[];if(l.total!==1000000000000)errors.push("Invalid original control total");const replay                      =Object.fromEntries(Object.keys(l.balances).map(k=>[k,0]));replay.external=l.total;
 let seq=1;let lastTick=-1;
 for(const e of l.entries){if(e.id!==seq++||e.tick<lastTick||!Number.isSafeInteger(e.tick)||e.tick<0||!Number.isSafeInteger(e.amount)||e.amount<=0||e.from===e.to||!Object.hasOwn(replay,e.from)||!Object.hasOwn(replay,e.to)){errors.push('Invalid journal entry '+e.id);continue}lastTick=e.tick;replay[e.from] -=e.amount;replay[e.to] +=e.amount;if(replay[e.from] <0)errors.push('Overdraft '+e.id)}
 for(const [k,v] of Object.entries(l.balances))if(!Number.isSafeInteger(v)||v<0||replay[k]!==v)errors.push('Balance mismatch '+k);
 if(l.next!==seq||Object.values(l.balances).reduce((a,b)=>a+b,0)!==l.total)errors.push('Control total mismatch');return errors;
}
