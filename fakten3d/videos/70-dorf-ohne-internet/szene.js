// 70 Dorf ohne Internet: Bilder in s_a, s_b, s_c, s_d; Ton in ton.js
import ton from './ton.js';
import {SA} from './s_a.js';import {SB} from './s_b.js';import {SC} from './s_c.js';import {SD} from './s_d.js';
export default{stimmung:'ohne',musik:'ohne',ton:ton(),szenen:[...SA,...SB,...SC,...SD]};
