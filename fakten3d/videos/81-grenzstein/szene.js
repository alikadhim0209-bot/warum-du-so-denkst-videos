import ton from './ton.js';import {teile} from './teile.js';
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
