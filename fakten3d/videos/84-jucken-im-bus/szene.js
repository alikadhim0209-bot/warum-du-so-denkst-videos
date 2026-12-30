// Film 84: Gelöschte Nachricht. Aufbau in s_*.js, Orte in treppe.js/zimmer.js/hof.js, Klang in ton.js
import {teile} from './teile.js';
import ton from './ton.js';
export default {stimmung:'ohne',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
