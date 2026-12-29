import ton from './ton.js';
import A from './s_a.js';import B from './s_b.js';import * as D from './s_d.js';import * as E from './s_e.js';
const L=[...A,B.s8,B.s9,B.s10,B.s11,E.s12,E.s13,B.s14,B.s15,B.s16,B.s17,D.s18,D.s19,E.s20,E.s21,E.s22,D.s23,D.s24,D.s25,D.s26];
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton,szenen:L.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
