// Gemeinsames für alle Szenen: Bausteine weiterreichen, Figuren stellen, Hände, Tischdinge
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken,weg} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './raum.js';import * as ST from './stoffe.js';import * as M from './masse.js';
import * as W from 'welt';
import {marke,markePixel} from '../../engine/marke.js';
export {W,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,weg,hook,L,D,P,ST,M,marke,markePixel};
export const {mf,glut}=L,{TH,TX,TZ,PT,PR,PL}=M;
export const S=(name,satz,bau,wort,versatz,nr)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const SITZ=.47;
// sitzt auf dem Stuhl; Füße unter dem Tisch
export const sitzt=(m,p,yaw,t,op={})=>{m.position.set(p[0],0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,SITZ,{beugen:.06,...op});m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,.0);
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Hand auf den Tisch legen (Weltpunkt der Handfläche)
export const aufTisch=(m,n,x,z,o={})=>{const s=n==='l'?1:-1;return flach(m,n,V(x,TH+(o.h??.004),z),{finger:m._r_(-s*(o.ein??.30),-.02,1).normalize(),flaeche:V(0,-1,0),ellbogen:m._r_(s*.85,-.35,-.45)},o.w??.14,o.je||{})};
// Hand in die Hüfte
export const huefte=(m,n,{r=.19,h=.12}={})=>{const s=n==='l'?1:-1,k=m.k.huefte.getWorldPosition(V());flach(m,n,k.add(m._r_(s*r,h,.02)),{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.25,{dau:.1})};
// Gabel in der Hand: Zinkenspitze an Z, d = Richtung Griff -> Zinken
export const haltGabel=(m,n,g,Z,d,{auf=Y1,fl,ell,u=.028}={})=>{const s=n==='l'?1:-1,v=d.clone().normalize();g.setze(Z.clone().addScaledVector(v,-M.GABEL),v,auf);const P_=g.localToWorld(V(0,u,0));kneif(m,n,P_,{finger:v.clone().addScaledVector(Y1,-.15).normalize(),flaeche:fl||m._r_(-s*.55,-.75,.1).normalize(),ellbogen:ell||m._r_(s*.8,-.75,-.15)},{})};
// Mantel an den Schultern halten; Q = Lage (Halsansatz) des Mantels. Liefert die Griffpunkte
export const mantelGriff=(m,g,fn,{sx=.150}={})=>{g.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]]){const q=fn(s*sx,-.040,.0,0),Z=g.localToWorld(V(...q));kneif(m,n,Z,{finger:m._r_(-s*.42,-.18,.88).normalize(),flaeche:m._r_(-s*.45,-.86,-.10).normalize(),ellbogen:m._r_(s*.95,-.55,-.15)},{mit:.45,rin:.55,kle:.62})}};
// Haltung "stolz präsentiert": Arm zur Seite, Handfläche nach oben
export const zeigArm=(m,n,p,f=.12)=>frei(m,n,p,[.55,.25,.8],[-.1,.95,.25],[.7,-.8,-.2],f,{spreiz:.25,dau:.1});
// o.stuehle: [[x,z,Drehung],...]
export const buehne=(b,o={})=>{const r=P.raum(b,o);if(o.stuehle){const B=new W.Bauer(b,90);for(const [x,z,w=0] of o.stuehle)W.stuhl(B,{pos:[x,0,z],rot:w,holz:'holz:#43291b',polster:'pluesch:#8a2f3c'});b.add(B.ende())}return r};
// Prospekt halten: Umschlag zur Richtung 'zur', Rücken links. p = unterer Rückenpunkt
export const buch=(g,p,zur,auf=0.03,up=Y1)=>g.setze(p,zur.clone().multiplyScalar(-1),up,auf);
// Feste Lagen auf dem Tisch ab Bild 12
export const MX=-.16,MZ=.10,SX=.27,SZ=.10;
export const mantelTisch=(b,o={})=>{const g=ST.mantel(b),p=o.tag===false?null:ST.schild(b,'55 €',{b:.140,h:.090,faden:.03});g.lege=(x,z,op={},t=0)=>{g.position.set(x,TH+.002+(op.y||0),z);g.rotation.set(op.rx||0,op.ry||0,op.rz||0);const f=ST.liegt({saat:3,t,...op});g.setze(f);g.updateMatrixWorld(true);if(p){const a=g.children[0].geometry.attributes.position.array,H=(z0,z1)=>{let h=0;for(let i=0;i<a.length;i+=3)if(a[i]>-.170&&a[i]<-.020&&a[i+2]>z0&&a[i+2]<z1&&a[i+1]>h)h=a[i+1];return h},h1=H(-.03,.03),h2=H(.03,.09),n=(h2-h1)/.06,q=Math.max(h1+n*-.03,h2-n*.09,h1,h2-n*.03);p.setze(g.localToWorld(V(-.095,Math.max(h1-n*.0,h2-n*.06)+.0055-n*.03,-.030)),V(.10,n,1).applyQuaternion(g.quaternion),0,0)}};g.tag=p;g.lege(o.x??MX,o.z??MZ);return g};
export const schalTisch=(b,o={})=>{const g=ST.schal(b),p=o.tag===false?null:ST.schild(b,'45 €',{b:.140,h:.090,faden:.03});g.lege=(x,z,op={})=>{g.setze(ST.gelegt(V(x,TH+.002,z),{rot:op.rot??-.10,druck:op.druck||0}));if(p)p.setze(V(x-.005,TH+.112,z-.01),V(-.06,-.24,.97),0,0)};g.tag=p;g.lege(o.x??SX,o.z??SZ);return g};
export const dimm=(b,R,u)=>{b._l0??={s:b.sonne.intensity,a:b._auf.intensity,l:R.lampe2.intensity,e:b.s.environmentIntensity??1};b.sonne.intensity=b._l0.s*u;b._auf.intensity=b._l0.a*(.35+.65*u);b.s.environmentIntensity=b._l0.e*(.45+.55*u)};
// Punkt in der Ruhelage der Figur, am Brustkorb mitgeführt (stimmt auch im Sitzen und gebeugt)
export const br=(m,x,y,z)=>{const r=m._r('brust');return m.k.brust.localToWorld(V(x-r.x,y-r.y,z-r.z))};
