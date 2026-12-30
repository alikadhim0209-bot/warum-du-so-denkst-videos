// Eingebackene dunkle Flecken im Vorderteil des Kleids entfernen: die Verschattung dort gleichmäßig hell setzen
import {stufe,lerp} from 'fakten3d';const {abs}=Math;
export const stoffGlatt=(m,teil='kleid')=>{const o=m.teile[teil];if(!o)return m;const alt=o.geometry,geo=o.geometry=alt.clone(),P=geo.attributes.position,B=geo.attributes.ao=geo.attributes.ao.clone();for(const c of o.children)if(c.isMesh&&c.geometry===alt)c.geometry=geo;const ys=m._r('oa_l').y;
  for(let i=0;i<P.count;i++){const x=abs(P.getX(i)),y=P.getY(i)-ys,w=stufe(.21,.16,x)*stufe(-.02,.03,P.getZ(i))*stufe(-.38,-.28,y)*stufe(.03,-.02,y);if(w)B.setX(i,lerp(B.getX(i),.96,w))}B.needsUpdate=true;return m};
