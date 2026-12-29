// Opas Keksdose: dreimal klopfen, Feder, Klappe. 32 Einstellungen, vier Orte
import A from './s_a.js';import B from './s_b.js';import C from './s_c.js';import D from './s_d.js';import ton from './ton.js';
import {portraet} from './affenbild_tmp.js';
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton,szenen:[...A,...B,...C,...D].map((s,i)=>i===11?{name:'X',ab:s.ab,bau:portraet}:({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
