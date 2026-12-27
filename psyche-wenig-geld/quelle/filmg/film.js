import * as L from './lib.js';import './gesten.js';
await import('./szenen_a.js');for(const n of ['b','c','d'])try{await import('./szenen_'+n+'.js')}catch(e){console.log('fehlt '+n+' '+String(e.stack||e).slice(0,300))}
const {nass}=await import('./orte2.js');for(const [n,f] of Object.entries(L.BUEHNEN))L.BUEHNEN[n]=async b=>{const S=await f(b),v=S.vor,w=n==='strR'||n==='nov';S.vor=(...a)=>{nass(w);v&&v(...a)};return S};
L.SH.sort((x,y)=>x.a-y.a);
export const SH=L.SH,BUEHNEN=L.BUEHNEN;export const overlay=(g,t,s)=>{s.ov&&s.ov(g,t-s.a,s.e-s.a)};export let HK=null,teil=null;try{({HK,teil}=await import('./hoch.js'))}catch(e){}
