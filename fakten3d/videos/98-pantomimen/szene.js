// Film 98: Bogotá, Pantomimen gegen Verkehrssünder. Szenenlisten in s_*.js, Klänge in ton.js
import {teile} from './teile.js';import ton from './ton.js';
const Z=await (await fetch(new URL('./timing.json',import.meta.url))).json();
export default {stimmung:'ohne',look:'kino',musik:'ohne',ton,szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;b.von=Z.saetze[0].start-b.zeit(0);return s.bau(b)}}))};
