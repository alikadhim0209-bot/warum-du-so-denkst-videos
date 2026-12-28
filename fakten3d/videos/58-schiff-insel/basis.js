// 58 Gemeinsames: Ort + Schiff + Sack in einem Rutsch, Tragen, Blickziele
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import * as O from './ort.js';import * as S from './schiff.js';import * as L from './leute.js';import * as D from './dinge.js';import {sack} from './sack.js';import {auslese} from './auslese.js';
const {sin,cos,abs,PI}=Math;
export const s1=L.s1;
// Lage der drei Schwesterschiffe
export const SCHW=[[15,1,0],[30,-1,0],[45,2,0]];
export function deck(b,zeit,{ort='bucht',gruen=1,fels=0,welk=0,frei=null,bug=false,buehne=true,sackda=true,busch=false,spitze=false,fahrt=0,tempo=3,schwestern=false,auf=.5,aufF='#ffe9d2',himmelO={},meerO={},landO={}}={}){const hu=ort==='bucht'?O.BUCHT:ort==='ufer'?O.UFER:Array.isArray(ort)?ort:null;const w=O.bucht(b,zeit,{hu,himmelO:{weite:7,ziel:[0,1,5],...himmelO},fahrt,meerO,landO});const s=S.schiff(b,{gruen,fels,welk,frei,bug,buehne});let sk=null;if(sackda){sk=sack(b,{spitze});sk.position.set(...S.SACK);sk.rotation.y=S.SACKRY}if(busch)s.add(D.wandbusch(b));const sw=schwestern?SCHW.map(([x,z,r])=>{const q=S.schiff(b,{gruen:0,fern:true});q.position.set(x,0,z);q.rotation.y=r;return q}):[];b.aufheller(auf,aufF);auslese(b,[s,w.L,...sw]);
  return{...w,S:s,sack:sk,sw,setze:(t,o={})=>{const v=o.v??fahrt;w.M.setze(t,{v,weg:o.weg??t*tempo*(v>0?1:0),...o});w.h.mond?.()}}}
export const K=(b,t,a,o)=>L.kamBahn(b,t,a,{wackeln:.004,...o});
// Palme auf der rechten Schulter; r Hand am Stamm, l Hand unter dem Ballen. ru = Ruck 0..1
export function traegt(m,p,{ru=0,wipp=0}={}){m.updateMatrixWorld(true);const A=m._p(-.005+.01*wipp,.985-.03*ru,.475),C=m._p(-.205,1.585+.012*wipp,.0),d=C.clone().sub(A).normalize();p.position.copy(A);p.quaternion.setFromUnitVectors(V(0,1,0),d);p.rotateY(1.1+m.rotation.y);p.updateMatrixWorld(true);const g=A.clone().addScaledVector(d,.43);L.faust(m,'r',g,{finger:m._r_(.95,.25,.0).addScaledVector(d,-m._r_(.95,.25,0).dot(d)).normalize(),flaeche:m._r_(.05,-.55,.82).negate().addScaledVector(d,0).normalize(),ellbogen:m._r_(-.9,-.8,-.1)},.74,.070,.055);
  L.flach(m,'l',A.clone().addScaledVector(d,-.002).add(m._r_(.035,.006,-.035)),{finger:m._r_(-.62,.15,.70),flaeche:d.clone(),ellbogen:m._r_(.9,-.7,-.1)},.22,{dau:.1},.070,.020);return d}
export {O,S,L,D,sack};
