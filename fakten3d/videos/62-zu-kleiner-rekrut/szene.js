import a from './s_a.js';import b_ from './s_b.js';import c from './s_c.js';import d from './s_d.js';
import klang from './klang.js';
const szenen=[...a,...b_,...c,...d];
export default {stimmung:'lustig',look:'lustig',musik:'ohne',ton:klang(szenen),szenen};
