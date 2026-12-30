// Kratzen: Finger liegen wirklich auf Stoff, Haut oder Haar. Punkte werden an der Oberfläche der Figur gesucht
import {T,V,lerp,clamp,stufe} from 'fakten3d';
const {PI,sin,cos,abs}=Math;
const PC=new WeakMap();
// nächste Masche zu einem Punkt der Ruhelage; liefert () => {P, N} in Weltkoordinaten
export function punkt(m,wo,re=/./,nn=null){let c=PC.get(m);if(!c)PC.set(m,c=new Map());const key=wo.map(v=>v.toFixed(3)).join()+re+nn;let q=c.get(key);if(!q){let bd=1e9;m.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||!re.test(o.name||''))return;const A=o.geometry.attributes.position,N=o.geometry.attributes.normal;if(!N)return;for(let i=0;i<A.count;i++){if(nn&&N.getX(i)*nn[0]+N.getY(i)*nn[1]+N.getZ(i)*nn[2]<.35)continue;const d=(A.getX(i)-wo[0])**2+(A.getY(i)-wo[1])**2+(A.getZ(i)-wo[2])**2;if(d<bd){bd=d;q=[o,i]}}});if(!q)throw new Error('punkt: nichts bei '+key);c.set(key,q)}
  const [o,i]=q,g=o.geometry,p=V().fromBufferAttribute(g.attributes.position,i),n=V().fromBufferAttribute(g.attributes.normal,i),a=p.clone(),e=p.clone().addScaledVector(n,.02);o.applyBoneTransform(i,a);o.applyBoneTransform(i,e);return{P:a,N:e.sub(a).normalize()}}
// Punkt am Gliedmaß: u entlang Knochen k1→k2, d = Richtung quer (Ruhelage)
export const amGlied=(m,k1,k2,u,d,re,r=.05)=>{const a=m._r(k1),b=m._r(k2);return punkt(m,[lerp(a.x,b.x,u)+d[0]*r,lerp(a.y,b.y,u)+d[1]*r,lerp(a.z,b.z,u)+d[2]*r],re,d)};
const spitze=(m,n,f)=>{const a=m.k[f+'3_'+n].getWorldPosition(V()),b=m.k[f+'2_'+n].getWorldPosition(V());return a.add(a.clone().sub(b).setLength(.019*m.scale.x))};
// Fingerkuppen (Zeige-, Mittel-, Ringfinger) auf P, Kratzhub entlang der Finger. q = −1…1 Lage im Hub, ab = Abstand von der Fläche
export function kratz(m,n,{P,N,fi,ell},q=0,{hub=.016,f=.40,kn=.12,ab=.006,neig=.55,w={},fein=5}={}){const F=fi.clone().addScaledVector(N,-fi.dot(N)).normalize(),finger=F.clone().addScaledVector(N,-neig).normalize(),fl=N.clone().negate().addScaledVector(F,-neig).normalize(),Z=P.clone().addScaledVector(F,-hub*q).addScaledVector(N,ab*m.scale.x);const h=Z.clone().addScaledVector(finger,-.15*m.scale.x);for(let i=0;i<fein;i++){m.hand(n,h,{finger,flaeche:fl,ellbogen:ell});const a=f+kn*q;m.finger(n,a,{zei:a,mit:a+.02,rin:a+.04,kle:a+.10,dau:.25,spreiz:.12,...w});m.updateMatrixWorld(true);if(i<fein-1){const s=spitze(m,n,'zei').add(spitze(m,n,'mit')).add(spitze(m,n,'rin')).multiplyScalar(1/3);h.add(Z.clone().sub(s))}}return h}
// Kratztakt: Dreieck mit weichen Ecken, hz Hübe je Sekunde
export const takt=(t,hz=3.4,ph=0)=>sin(2*PI*hz*t+ph)*(.86+.14*sin(2*PI*hz*.31*t+ph*2));
