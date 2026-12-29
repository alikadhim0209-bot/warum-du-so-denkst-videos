// Daumen- und Zeigefingerkuppe an einen Punkt
import {V} from 'fakten3d';import {flach} from './griffe.js';
export function kneif(m,n,Z,op,w={}){const h=Z.clone().addScaledVector(op.finger.clone().normalize(),-.13*m.scale.x);for(let i=0;i<5;i++){m.hand(n,h,op);m.finger(n,.5,{zei:.42,mit:.52,rin:.75,kle:.8,dau:.35,...w});m.updateMatrixWorld(true);if(i<4){const sp=(a,c)=>{const A=m.k[a+'3_'+n].getWorldPosition(V()),B=m.k[a+'2_'+n].getWorldPosition(V());return A.clone().add(A.clone().sub(B).setLength(.018*m.scale.x))};h.add(Z.clone().sub(sp('zei').add(sp('dau')).multiplyScalar(.5)))}}return h}

// Teller tragen: linke Hand flach darunter, Daumen am Rand
export const tellerHand=(m,te,ell)=>flach(m,'l',te.localToWorld(V(.040,-.004,.0)),{finger:m._r_(-.80,.02,.60),flaeche:V(0,1,0),ellbogen:ell||m._r_(.9,-.6,-.4)},.10,{dau:.05,spreiz:.25});
