// Film 79: Nachbar-Gefallen
import ton from './ton.js';
import a from './s_a.js';
import b_ from './s_b.js';
import c from './s_c.js';
import d from './s_d.js';
const teile=[...a,...b_,...c,...d];
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
