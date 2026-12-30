// Film 91: Udo, Marta, zwei Unterhosen und ein Zettel
import {teile} from './teile.js';import ton from './ton.js';
export default {stimmung:'ohne',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
