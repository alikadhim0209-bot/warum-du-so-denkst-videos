// Wasserzeichen (Regel 21) auf Dingen dieser Geschichte. Jeder Träger sieht überall gleich aus
import {T,V} from 'fakten3d';import {marke,aufGeo,markePixel} from '../../engine/marke.js';
export const KAN='ali-clips';export {marke,aufGeo,markePixel};
// @-Zeile in Bildpunkten bei 1080 (nur zum Prüfen; ?mess=1)
export const M=(b,o)=>{const m=marke(KAN,o);(b._marken??=[]).push(m);return m};
export const A=(b,obj,o)=>{const m=aufGeo(obj,KAN,o);(b._marken??=[]).push(m);return m};
