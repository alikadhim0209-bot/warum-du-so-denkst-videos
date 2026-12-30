// Film 86: Zwölf Meter Strohhalm. Modell: Hof y=0, Stockwerke je 3,2 m, Balkonboden 12,8 m, Limospiegel 0,8 m
import {teile} from './teile.js';import ton from './ton.js';
export default {stimmung:'ohne',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
