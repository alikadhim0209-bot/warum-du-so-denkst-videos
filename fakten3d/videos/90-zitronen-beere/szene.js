// Film 90: Ein Gurkenhändler, eine Kundin und eine kleine rote Beere
import {teile} from './teile.js';import ton from './ton.js';
export default {stimmung:'ohne',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;return s.bau(b)}}))};
