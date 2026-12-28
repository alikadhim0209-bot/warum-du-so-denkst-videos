// Griffe, Kamera, Bewegungen (aus Film 58 bis 60 übernommen)
import {T,V,kf,lerp,clamp,stufe} from 'fakten3d';
export const PI=Math.PI,{sin,cos,abs,exp,floor,sqrt}=Math,s1=(t,a,b)=>stufe(a,b,t);
export const mix=(a,c,u)=>a.map((x,i)=>lerp(x,c[i],u));
// Kamera: [Zeit,Ort,Ziel,Winkel]; zwei Einträge im Abstand .0001 = harter Schnitt
export const kamBahn=(b,t,K,o={})=>{const k=kf(t,K.map(([z,p,q,f])=>[z,[...p,...q,f]]));b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,wackeln:.002,...o});b.cam.updateMatrixWorld(true);return V(...k.slice(0,3))};
// Zylinder umfassen: P auf der Achse, flaeche = von der Hand zur Achse
export function umfass(m,n,P,{achse=V(0,1,0),flaeche,ellbogen},{r=.03,f=.5,A=.070,dau=.5,d=.012,...je}={}){const a=achse.clone().normalize(),p=flaeche.clone();p.addScaledVector(a,-p.dot(a)).normalize();const fi=n==='r'?p.clone().cross(a):a.clone().cross(p),B=r/m.scale.x+d,h=P.clone().addScaledVector(p,-(r+.02)).addScaledVector(fi,-.07*m.scale.x);for(let i=0;i<4;i++){m.hand(n,h,{finger:fi,flaeche:p,ellbogen});m.finger(n,f,{dau,...je});m.updateMatrixWorld(true);if(i<3)h.add(P.clone().sub(m.handpunkt(n,A,B)))}return h}
export function flach(m,n,ziel,op,w=.12,je={},A=.075,B=.018){const h=ziel.clone();for(let i=0;i<3;i++){m.hand(n,h,op);m.finger(n,w,je);m.updateMatrixWorld(true);if(i<2)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}return h}
export function kuppe(m,n,ziel,op,w={},f='zei'){const S=m.scale.x,h=ziel.clone().addScaledVector(op.finger.clone().normalize(),-.15*S);for(let i=0;i<5;i++){m.hand(n,h,op);m.finger(n,.85,{zei:.05,mit:.85,rin:.9,kle:.9,dau:.6,...w});m.updateMatrixWorld(true);if(i<4){const a=m.k[f+'3_'+n].getWorldPosition(V()),b=m.k[f+'2_'+n].getWorldPosition(V());h.add(ziel.clone().sub(a.clone().add(a.clone().sub(b).setLength(.022*S))))}}return h}
export function kneif(m,n,ziel,op,w={}){const z=ziel.clone(),h=z.clone(),{f=.85,...r}=w;const setz=()=>{m.hand(n,h,op);m.finger(n,f,{zei:.62,mit:.75,dau:.55,...r})};setz();for(let i=0;i<4;i++){m.updateMatrixWorld(true);const a=m.k['zei3_'+n].getWorldPosition(V()),b=m.k['dau3_'+n].getWorldPosition(V());h.add(z.clone().sub(a.add(b).multiplyScalar(.5)));setz()}return h}
export function faust(m,n,P,op,f=.9,A=.070,B=.030,je={}){return flach(m,n,P,op,f,je,A,B)}
export const frei=(m,n,p,fi,fl,el=[.7,-.5,-.6],f=.25,je={})=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*p[0],p[1],p[2]),{finger:m._r_(s*fi[0],fi[1],fi[2]),flaeche:m._r_(s*fl[0],fl[1],fl[2]),ellbogen:m._r_(s*el[0],el[1],el[2])});m.finger(n,f,je)};
export const haengt=(m,n,o={})=>frei(m,n,[o.x??.25,o.y??.915,o.z??.06],[0,-1,.18],[-1,0,.1],[.6,0,-1],o.f??.32);
export function misch(m,fA,fB,u){if(u<=0)return fA();if(u>=1)return fB();fA();const q=m.skelett.bones.map(k=>k.quaternion.clone()),h=m.k.huefte.position.clone(),p=m.position.clone(),r=m.quaternion.clone();fB();m.skelett.bones.forEach((k,i)=>{const z=k.quaternion.clone();k.quaternion.copy(q[i]).slerp(z,u)});m.k.huefte.position.lerpVectors(h,m.k.huefte.position.clone(),u);m.position.lerpVectors(p,m.position.clone(),u);const e=m.quaternion.clone();m.quaternion.copy(r).slerp(e,u);m.updateMatrixWorld(true)}
export function armMisch(m,n,fA,fB,u){if(u<=0)return fA();if(u>=1)return fB();fA();const K=Object.keys(m.k).filter(k=>k.endsWith('_'+n)),q=K.map(k=>m.k[k].quaternion.clone()),p=K.map(k=>m.k[k].position.clone());fB();K.forEach((k,i)=>{const o=m.k[k],z=o.quaternion.clone();o.quaternion.copy(q[i]).slerp(z,u);o.position.lerpVectors(p[i],o.position.clone(),u)});m.updateMatrixWorld(true)}
// Punkt der Gesichtshaut (Ruhelage in dm) als Weltpunkt
const PV=new WeakMap();
export function haut(m,x,y,dz=0){let c=PV.get(m);if(!c)PV.set(m,c=new Map());const key=x+','+y;if(!c.has(key)){const R=m.gesicht.geometry.attributes.ruhe.array,n=R.length/3;let b=0,d=1e9;for(let v=0;v<n;v++){if(R[v*3+2]<.6)continue;const q=(R[v*3]-x)**2+(R[v*3+1]-y)**2-.02*R[v*3+2];if(q<d){d=q;b=v}}c.set(key,b)}const v=c.get(key),A=m.form.fein,k=m._r('kopf');return m.k.kopf.localToWorld(V(A[v*3]-k.x,A[v*3+1]-k.y,A[v*3+2]-k.z+dz))}
export const mund=m=>haut(m,0,6.60,.002);
// Mimik mit verschobener Uhr: kein Blinzeln im ersten Bild
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
export const kpos=m=>m.kopf.getWorldPosition(V());
