// Spiel-Bausteine: Hautpunkte, Mischen, Arm strecken
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {umfass,flach,frei,kuppe} from './griffe.js';
export const s1=(t,a,b)=>stufe(a,b,t),Y=V(0,1,0);
export const quat=(a,yaw=0)=>new T.Quaternion().setFromUnitVectors(Y,a.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(Y,yaw));
// Punkt der Gesichtshaut (Ruhelage in dm, wie im Hautshader) als Weltpunkt
const PV=new WeakMap();
export function haut(m,x,y,dz=0){let c=PV.get(m);if(!c)PV.set(m,c=new Map());const key=x+','+y;if(!c.has(key)){const R=m.gesicht.geometry.attributes.ruhe.array,n=R.length/3;let b=0,d=1e9;for(let v=0;v<n;v++){if(R[v*3+2]<.6)continue;const q=(R[v*3]-x)**2+(R[v*3+1]-y)**2-.02*R[v*3+2];if(q<d){d=q;b=v}}c.set(key,b)}const v=c.get(key),A=m.form.fein,k=m._r('kopf');return m.k.kopf.localToWorld(V(A[v*3]-k.x,A[v*3+1]-k.y,A[v*3+2]-k.z+dz))}
export const mund=m=>haut(m,0,6.60,.002);
export const achsen=m=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion());return{auf:V(0,1,0).applyQuaternion(q),vor:V(0,0,1).applyQuaternion(q),li:V(1,0,0).applyQuaternion(q)}};
export const drehY=a=>new T.Quaternion().setFromAxisAngle(Y,a);
export const mix=(a,b,u)=>a.clone().lerp(b,clamp(u));
export const kfade=(t,a,b,c,d)=>s1(t,a,b)*(1-s1(t,c,d));
// Arm nach einem Ziel strecken, höchstens bis zum Anschlag. st = Streckung 0..1, u = Anteil gegen die bisherige Handlage
export function strecken(m,n,Z,{st=.95,f=.15,je={spreiz:.5,dau:.1},fl,u=1,ell}={}){m.updateMatrixWorld(true);const s=n==='l'?1:-1,S=m.k['oa_'+n].getWorldPosition(V()),d=Z.clone().sub(S),L=(m._r('oa_'+n).distanceTo(m._r('ua_'+n))+m._r('ua_'+n).distanceTo(m._r('ha_'+n)))*m.scale.x*st,l=Math.min(L,Math.max(.12,d.length()-.15*m.scale.x)),D=d.clone().normalize(),H=S.addScaledVector(D,l),alt=m.k['ha_'+n].getWorldPosition(V());m.hand(n,alt.lerp(H,u),{finger:D,flaeche:fl||m._r_(-s*.35,-1,.1),ellbogen:ell||m._r_(s*.5,-.9,-.2)});m.finger(n,f,je)}
// Weg nach Geschwindigkeitspunkten [[t,v],...] aufsummiert (stückweise linear)
export function weg(t,K){let s=0;for(let i=0;i<K.length-1;i++){const [a,v]=K[i],[c,w]=K[i+1];if(t<=a)break;const e=Math.min(t,c),h=e-a,ve=v+(w-v)*h/(c-a);s+=h*(v+ve)/2}const [z,v]=K[K.length-1];if(t>z)s+=(t-z)*v;return s}

// Punkt auf der Kleidung (vorn): x,y in Metern der Ruhelage; liefert den Weltpunkt der vordersten Masche dort
const SP=new WeakMap();
export function stoffpunkt(m,x,y){let c=SP.get(m);if(!c)SP.set(m,c=new Map());const k=x+','+y;if(!c.has(k)){let bz=-9,b=null;m.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||!/^(hemdarbeit|mantel|rolli|hemdzu|hoodie|pullover|tshirt|latzhose|strickjacke|jacke|weste|kleid)/.test(o.name))return;const A=o.geometry.attributes.position;for(let i=0;i<A.count;i++){const dx=A.getX(i)-x,dy=A.getY(i)-y;if(dx*dx+dy*dy<.0009&&A.getZ(i)>bz){bz=A.getZ(i);b=[o,i]}}});c.set(k,b)}const q=c.get(k);if(!q)throw new Error('stoffpunkt: nichts bei '+k);const v=V().fromBufferAttribute(q[0].geometry.attributes.position,q[1]);q[0].applyBoneTransform(q[1],v);return v}
