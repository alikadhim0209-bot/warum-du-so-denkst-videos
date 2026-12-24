import * as L from './lib.js';import './gesten.js';import './szenen_a.js';import './szenen_b.js';import './szenen_c.js';import './thumb.js';
L.SH.sort((x,y)=>x.a-y.a);
export const SH=L.SH,BUEHNEN=L.BUEHNEN;export const overlay=(g,t,s)=>{s.ov&&s.ov(g,t-s.a,s.e-s.a)};
