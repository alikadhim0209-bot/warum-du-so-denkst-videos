// Wasserzeichen (Regel 21) auf Dingen dieser Geschichte
import {marke,aufGeo,markePixel,shirtMarke} from '../../engine/marke.js';
export const KAN='ali-clips';export {marke,aufGeo,markePixel,shirtMarke};
export const M=(b,o)=>{const m=marke(KAN,o);if(!o.eltern)b.s.add(m);(b._marken??=[]).push(m);return m};
export const A=(b,obj,o)=>{const m=aufGeo(obj,KAN,o);(b._marken??=[]).push(m);return m};
