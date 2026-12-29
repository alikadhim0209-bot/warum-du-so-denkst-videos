// Film 74: Warum duscht man Bäume bei Frost?
import A from './s_a.js';import B from './s_b.js';import C from './s_c.js';import D from './s_d.js';import E from './s_e.js';import ton from './ton.js';
const L=[...A,...B,...C,...D,...E].sort((a,b)=>a.von-b.von);
export default{look:'warm',musik:'ohne',stimmung:'ohne',ton:ton(),szenen:L.map(({name,ab,bau})=>({name,ab,bau}))};
