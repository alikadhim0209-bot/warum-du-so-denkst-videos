// 67 Phantom-Fahrer: Bilder in s_a (0–12), s_b (13–24), s_c (25–35); Ton in ton.js
import {SA} from './s_a.js';import {SB} from './s_b.js';import {SC} from './s_c.js';import ton from './ton.js';
export default{stimmung:'ohne',musik:'ohne',ton:ton(),szenen:[...SA,...SB,...SC]};
