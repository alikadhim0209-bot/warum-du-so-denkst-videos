// Film 87: Zwei Trennwände, ein Ball und ein Mann, der nicht mehr mitspielen darf
import {teile} from './teile.js';import ton from './ton.js';
export default {stimmung:'ohne',look:'warm',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;const f=s.bau(b);return t=>{f(t);b.arun?.krawatte.neu();b.arun?.glatt?.()}}}))};
