// 59 Zimmer vergessen: Hochzeitsmorgen, Theo sucht, Nele weiß es
import {szenenA} from './s_a.js';
import {szenenB} from './s_b.js';
import {szenenC} from './s_c.js';
import {szenenD} from './s_d.js';
import ton from './ton.js';
const szenen=[...szenenA,...szenenB,...szenenC,...szenenD];
export default {stimmung:'ohne',musik:'ohne',szenen,ton:ton(szenen)};
