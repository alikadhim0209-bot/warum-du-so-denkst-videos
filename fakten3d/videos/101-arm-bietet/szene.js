// 101 Arm bietet: Lisas Arm steigt bei einer Versteigerung von allein, der Bruder hält ihn fest und drückt dabei selbst gegen die Säule
import {teile} from './teile.js';import ton from './ton.js';
const Z=await (await fetch(new URL('./timing.json',import.meta.url))).json();
export default {stimmung:'ohne',look:"warm",musik:"ohne",ton:ton(teile),szenen:teile.map((s,i)=>({name:s.name,ab:s.ab,bau:b=>{b._nr=i;b.von=Z.saetze[0].start-b.zeit(0);return s.bau(b)}}))};
