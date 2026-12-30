// Kartons halten: Hände immer an den Seiten oder unter der Kante. Durchsacken, Hochschießen, Hechtsprung
import {T,V,lerp,clamp,stufe,kf} from 'fakten3d';import {hinlangen} from '/engine/buehne.js';
import {flach,frei,misch,armMisch,PI,sin,cos,abs,exp} from './griffe.js';import {s1} from './spiel.js';import {FL} from './orte.js';
const {max,min}=Math;
// Karton ins Figurbild stellen: Mitte Boden bei (x,h,z) der Figur in Weltmetern vor ihr, Drehung wie die Figur + yaw, kipp nach vorn, roll seitlich
export function stell(m,g,x,h,z,{yaw=0,kipp=0,roll=0}={}){const y=new T.Euler().setFromQuaternion(m.quaternion,'YXZ').y,q=new T.Quaternion().setFromAxisAngle(V(0,1,0),y);g.position.copy(V(x,0,z).applyQuaternion(q)).add(V(m.position.x,h,m.position.z));g.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(kipp,yaw,roll,'YXZ')));g.updateMatrixWorld(true);return g}
export const leg0=(g,x,y,z,ry=0)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);g.updateMatrixWorld(true);return g};
// Hand n flach an eine Kartonseite. seite = lokale Seite (+1/-1 in x) bzw. 'v'/'h' für ±z; y,z lokal; unten = Finger unter die Kante
export function anSeite(m,n,g,{seite,y,z=0,x=0,unten=0,finger,ell,f=.16,w=1}={}){const s=n==='l'?1:-1,[bw,h,d]=g.dim,q=g.getWorldQuaternion(new T.Quaternion()),S=seite??s,vz=S==='v'||S==='h';y??=h*.42;const nor=(vz?V(0,0,S==='v'?1:-1):V(S,0,0)).applyQuaternion(q);let P,fl,fi;if(unten){P=g.localToWorld(vz?V(x,-.004,(S==='v'?1:-1)*(d/2-.055)):V(S*(bw/2-.055),-.004,z));fl=V(0,1,0).applyQuaternion(q);fi=finger||nor.clone().multiplyScalar(-1).addScaledVector(m._r_(0,0,1),.5)}else{P=g.localToWorld(vz?V(x,y,(S==='v'?1:-1)*d/2):V(S*bw/2,y,z));fl=nor.clone().negate();fi=finger||m._r_(0,-.10,1)}
  fi=fi.clone().addScaledVector(fl,-fi.dot(fl)).normalize();return flach(m,n,P,{finger:fi,flaeche:fl,ellbogen:ell||m._r_(s*.85,-.75,-.25)},f,{spreiz:.18,dau:.25},.070,.024)}
export const beide=(m,g,o={})=>{anSeite(m,'l',g,{...o,...(o.l||{})});anSeite(m,'r',g,{...o,...(o.r||{})})};
// kleinen Karton mit zwei Händen unter die Seitenkanten fassen
export const traegtK=(m,g,o={})=>beide(m,g,{y:.055,z:-.01,f:.03,...o});
export const traegtR=(m,g,o={})=>beide(m,g,{y:.24,z:-.14,f:.03,...o});
// ---------- Durchsacken mit dem kleinen Karton. t ab Schlag: k = {h: Höhe des Kartonbodens, u: Tiefe 0..1}
export const TIEF=.13;// eine Handbreit über dem Boden
export function sackBahn(t,{h0=.94,hoch=1.2,h1=.30,d=1.3}={}){// t<0: gehoben; ab 0 freier Fall bis TIEF, federt, zittert, rudert langsam hoch
  if(t<=0)return h0;const tf=Math.sqrt((h0-TIEF)/4.905);if(t<tf)return h0-4.905*t*t;const a=t-tf,fd=.060*exp(-a*6)*sin(a*20),zi=.008*sin(a*47)*stufe(0,.15,a);return TIEF+fd+abs(zi)+(h1-TIEF)*stufe(hoch,hoch+d,a)}
export const fallZeit=(h0=.94)=>Math.sqrt((h0-TIEF)/4.905);
// Haltung zum Karton auf Höhe h (Kartonboden, Welt). vor = Abstand der Kartonmitte
export function hebt(m,g,x,z,yaw,t,h,{vor=.36,seit=0,kopf=[0,0,0],roll=0,dreh=0,neig=0,breit=.19,gerade=0,zitter=0,y=0,kipp=0,griff={}}={}){const lo=stufe(.80,.10,h-y);griff={...griff,y:griff.y??lerp(.055,.19,stufe(.45,.08,h-y))};const hal=a=>{const u=clamp(lo*.42+a);m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.pose({tief:lerp(.012,gerade?.62:.60,u),beugen:lerp(-.06+.05*gerade,gerade?.90:1.05,u),versatz:[0,0,lerp(0,-.20,u)],drehen:dreh,neigen:neig,atem:sin(t*2),kopf:[kopf[0]-lerp(0,gerade?.60:.70,u),kopf[1],kopf[2]]});m.fuss('l',m._p(breit+.05*lo,0,.03),{knie:m._p(breit*4.6,.5,1),drehung:.45});m.fuss('r',m._p(-breit-.05*lo,0,.03),{knie:m._p(-breit*4.6,.5,1),drehung:.45});m.updateMatrixWorld(true);stell(m,g,seit,h,vor*(1+.10*lo),{roll,kipp})};
  const H=['l','r'].map((n,i)=>[n,()=>0]);hal(0);let a=0;const S=m.scale.x,L=(m._r('oa_l').distanceTo(m._r('ua_l'))+m._r('ua_l').distanceTo(m._r('ha_l')))*S;const passt=()=>['l','r'].every((n,i)=>{const p=g.localToWorld(V((i?-1:1)*(g.dim[0]/2+.02),griff.y??.055,griff.z??-.01));return m.k['oa_'+n].getWorldPosition(V()).distanceTo(p)<L*.985+.045});if(!passt()){let lo2=0,hi=1;for(let i=0;i<7;i++){a=(lo2+hi)/2;hal(a);passt()?hi=a:lo2=a}hal(hi)}traegtK(m,g,griff);return m}
// ---------- Hechtsprung über die Ladekante, Blick +z. t=0: mitten im Flug, Landung bei TL0
export const TLAND=.50,ABS=-.24;// Landung, Absprung (vor Bild 0)
const HB=.10,YE=FL+.155,Y00=1.516,VY=(YE-Y00+4.905*TLAND*TLAND)/TLAND,ZE=.02,VZ=2.75;
export const hueftBahn=t=>{const z=t<TLAND?ZE-VZ*(TLAND-t):ZE+.10*(1-exp(-(t-TLAND)*9)),y=t<TLAND?Y00+VY*t-4.905*t*t:YE+.075*exp(-(t-TLAND)*7)*abs(sin((t-TLAND)*17));return[y,z]};
export function liegt(m,x,y,z,th,{beug=0,kopf=[0,0,0],strampel=[0,0],drehen=0,neig=0,quer=0,yaw=0}={}){m.rotation.set(th,yaw,0,'YXZ');m.position.set(0,0,0);m.pose({beugen:beug,kopf,drehen,neigen:neig,tief:0});m.updateMatrixWorld(true);const H=m._r('huefte'),q=m.quaternion,o=V(0,(H.y+m.sohle)*m.scale.x,0).applyQuaternion(q);m.position.set(x-o.x,y-o.y,z-o.z);m.updateMatrixWorld(true);
  const hl=m._r('os_l').y+m.sohle;for(const [n,s,i] of [['l',1,0],['r',-1,1]]){const k=strampel[i];m.fuss(n,m._p(s*(.13+.02*k),.10+.26*k,-.10-.42*k),{spitze:.9,knie:m._p(s*.22,.4,2)})}m.updateMatrixWorld(true);return m}
