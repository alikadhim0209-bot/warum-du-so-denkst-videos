import {S,L,D,OR,V,steh,wo,kamBahn,mf} from './platz.js';
const g=b=>{OR.kreuzung(b,{ziel:[-2,1,0],weite:3});const m=L.mateo(b,{tuch:true}),r=L.ramon(b),l=L.lucia(b),k=D.koffer(b);k.position.set(-2.3,1.0,1.0);const mu=D.muetze(b);return t=>{const F=t<1.2;steh(m,-2.6,.2,.15,t);steh(r,-1.95,.2,-.1,t);steh(l,-1.35,.2,-.2,t);if(t>1.2)r.sauber.value=1;m.krawatte.weh=t>1.2?[-.8,.3,.2]:[0,0,0];mf(m,t,[[0,'jubel']]);mf(r,t,[[0,t>1.2?'froh':'stein']]);mf(l,t,[[0,'lacht']]);D.muetzeAuf(r,mu);mu.visible=t>1.2;m.gl();r.gl();l.gl();m.krawatte.neu();kamBahn(b,t,F?[[0,[-2,1.62,2.6],[-2,1.45,0],34]]:[[0,[-1.6,1.72,2.0],[-2.05,1.55,0],36]])}};
const w=b=>{const O=OR.kreuzung(b,{});return t=>kamBahn(b,t,t<1?[[0,[-2.5,.35,3.6],[-2.2,1.35,0],68]]:t<2?[[0,[4.5,5.5,9],[-1,.6,-3],50]]:[[0,[-1.0,1.6,-2.5],[-6,1.6,-7],55]])};
const w2=b=>{const O=OR.kreuzung(b,{tag:2,mitBus:false});return t=>kamBahn(b,t,t<1?[[0,[-2.5,.35,3.6],[-2.2,1.35,0],68]]:[[0,[0,3,9],[0,1,-3],50]])};
import {TA} from './s_a.js';import {TB} from './s_b.js';import {TC} from './s_c.js';import {TD} from './s_d.js';
export const teile=[...TA,...TB,...TC,...TD];
