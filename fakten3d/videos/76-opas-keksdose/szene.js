import S_A from './s_a.js';import S_B from './s_b.js';import S_C from './s_c.js';import S_D from './s_d.js';
const L=[...S_A,...S_B,...S_C,...S_D];const ton=[{ende:.015,ab:0}];
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton,szenen:L.map((s,i)=>({name:s.name,ab:s.ab,bau:async b=>{b._nr=i;const f=await s.bau(b),w=console.warn;return t=>{console.warn=(...a)=>w('S'+i,t.toFixed(2),...a);try{return f(t)}finally{console.warn=w}}}}))};
