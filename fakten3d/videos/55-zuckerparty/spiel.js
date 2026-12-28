// Spiel-Bausteine: Mund, Trinken, Krug halten, Umarmen, Zeigen
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {umfass,flach,frei,kuppe} from './griffe.js';
import {GH,GR,HENKEL} from './dinge.js';
export const s1=(t,a,b)=>stufe(a,b,t),Y=V(0,1,0);
export const quat=(a,yaw=0)=>new T.Quaternion().setFromUnitVectors(Y,a.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(Y,yaw));
// Punkt der Gesichtshaut (Ruhelage in dm, wie im Hautshader) als Weltpunkt
const PV=new WeakMap();
export function haut(m,x,y,dz=0){let c=PV.get(m);if(!c)PV.set(m,c=new Map());const key=x+','+y;if(!c.has(key)){const R=m.gesicht.geometry.attributes.ruhe.array,n=R.length/3;let b=0,d=1e9;for(let v=0;v<n;v++){if(R[v*3+2]<.6)continue;const q=(R[v*3]-x)**2+(R[v*3+1]-y)**2-.02*R[v*3+2];if(q<d){d=q;b=v}}c.set(key,b)}const v=c.get(key),A=m.form.fein,k=m._r('kopf');return m.k.kopf.localToWorld(V(A[v*3]-k.x,A[v*3+1]-k.y,A[v*3+2]-k.z+dz))}
export const mund=m=>haut(m,0,6.60,.002);
export const achsen=m=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion());return{auf:V(0,1,0).applyQuaternion(q),vor:V(0,0,1).applyQuaternion(q),li:V(1,0,0).applyQuaternion(q)}};
// Glas: ab=0 am Mund, 1 an der Stelle p (Figurmaße, Glasboden). kipp = Neigung am Mund. Hand wird mitgeführt
export function trink(m,n,g,{ab=0,kipp=.9,p=[.10,1.06,.30],neig=[0,0],menge=.5,sw=[0,0],hand=true,ell}={}){m.updateMatrixWorld(true);const s=n==='l'?1:-1,{auf,vor}=achsen(m),M=mund(m);const a=auf.clone().multiplyScalar(Math.cos(kipp)).addScaledVector(vor,-Math.sin(kipp)),w=vor.clone().multiplyScalar(Math.cos(kipp)).addScaledVector(auf,Math.sin(kipp));const B=M.clone().addScaledVector(w,GR-.003).addScaledVector(a,-GH+.006);const B2=m._p(s*p[0],p[1],p[2]),a2=m._r_(neig[0],1,neig[1]).normalize(),e=clamp(ab);const P=B.lerp(B2,e),A=a.lerp(a2,e).normalize(),q=quat(A);g.setze(P,q,menge,sw);if(hand)umfass(m,n,P.clone().addScaledVector(A,.050),{achse:A,flaeche:m._r_(-s*.86,-.05,.50),ellbogen:ell||m._r_(s*.75,-.75,-.25)},{r:GR*.9,f:.42,dau:.32,A:.066,d:.010});return{P,A}}
// Krug vor der Brust: P = Bodenmitte, dreh = Drehung um die Hochachse (Henkel zeigt zur rechten Hand), linke Hand flach auf den Zettel (Krugrückseite -z)
export function krugHalten(m,k,P,q,{menge=.8,sw=[0,0],t=0,links=true,rechts=true,ell}={}){k.setze(P,q,menge,sw,t);k.updateMatrixWorld(true);const W=(x,y,z)=>k.localToWorld(V(x,y,z)),D=(x,y,z)=>V(x,y,z).applyQuaternion(k.quaternion);
  if(rechts)umfass(m,'r',W(HENKEL.x,.148,0),{achse:D(0,1,0),flaeche:D(.62,0,.78),ellbogen:ell||m._r_(-.8,-.75,-.3)},{r:.010,f:.86,dau:.75,A:.072,d:.014});
  if(links){flach(m,'l',W(.010,.090,-.0755),{finger:D(-.80,.12,-.05).normalize(),flaeche:D(0,0,1),ellbogen:m._r_(.85,-.6,-.2)},.10,{dau:.1,spreiz:.2},.078,.012)}}
export const drehY=a=>new T.Quaternion().setFromAxisAngle(Y,a);
export const mix=(a,b,u)=>a.clone().lerp(b,clamp(u));
export const kfade=(t,a,b,c,d)=>s1(t,a,b)*(1-s1(t,c,d));
// Arm nach einem Ziel strecken, höchstens bis zum Anschlag. st = Streckung 0..1, u = Anteil gegen die bisherige Handlage
export function strecken(m,n,Z,{st=.95,f=.15,je={spreiz:.5,dau:.1},fl,u=1,ell}={}){m.updateMatrixWorld(true);const s=n==='l'?1:-1,S=m.k['oa_'+n].getWorldPosition(V()),d=Z.clone().sub(S),L=(m._r('oa_'+n).distanceTo(m._r('ua_'+n))+m._r('ua_'+n).distanceTo(m._r('ha_'+n)))*m.scale.x*st,l=Math.min(L,Math.max(.12,d.length()-.15*m.scale.x)),D=d.clone().normalize(),H=S.addScaledVector(D,l),alt=m.k['ha_'+n].getWorldPosition(V());m.hand(n,alt.lerp(H,u),{finger:D,flaeche:fl||m._r_(-s*.35,-1,.1),ellbogen:ell||m._r_(s*.5,-.9,-.2)});m.finger(n,f,je)}
// Weg nach Geschwindigkeitspunkten [[t,v],...] aufsummiert (stückweise linear)
export function weg(t,K){let s=0;for(let i=0;i<K.length-1;i++){const [a,v]=K[i],[c,w]=K[i+1];if(t<=a)break;const e=Math.min(t,c),h=e-a,ve=v+(w-v)*h/(c-a);s+=h*(v+ve)/2}const [z,v]=K[K.length-1];if(t>z)s+=(t-z)*v;return s}
export const mundVoll=m=>m;
