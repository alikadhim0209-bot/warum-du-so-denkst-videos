// Gemeinsames für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './raum.js';import * as TV from './geraet.js';import * as W from 'welt';
import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {W,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,hook,L,D,P,TV,marke,markePixel,aufGeo};
export const {mf}=L;
export const S=(name,satz,bau,wort,versatz,nr)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const SITZ=.475;
export const sitzt=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,op.hoehe??SITZ,{beugen:.06,...op});m.updateMatrixWorld(true)};
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.08,ab:.13,beuge:.06,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,0);
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const huefte=(m,n,{r=.19,h=.12}={})=>{const s=n==='l'?1:-1,k=m.k.huefte.getWorldPosition(V());flach(m,n,k.add(m._r_(s*r,h,.02)),{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.25,{dau:.1})};
// Haltungsmischung für beliebige Teile: u = Anteil B
export const teil=(u,a,c)=>lerp(a,c,clamp(u));
// Stuhl unter die sitzende Figur: Sitzmitte bei der Figur
export const stuhlAn=(st,m,dz=-.0)=>{const q=m.quaternion;st.position.copy(m.position).add(V(0,0,dz).applyQuaternion(q));st.quaternion.copy(q)};
export const huepfer=(t,T0,d,h=.05)=>{const u=(t-T0)/d;return u<=0||u>=1?0:4*h*u*(1-u)};
// Finger hoch (Drohen / Zeigen): Hand bei Punkt p in Figurkoordinaten
export const drohen=(m,n,p,{kipp=0,fl=[-.45,0,1]}={})=>{frei(m,n,p,[-.05,1,.12+kipp],fl,[.75,-.65,-.05],.92,{zei:.03,mit:.95,rin:.95,kle:.95,dau:.75})};
// Kleine Orts-/Jahreszahl unten an der Bildkante des oberen Drittels
export const ort=(b,text,{oben=.10,bis=2.4,breite=.40,x=0}={})=>hook(b,text,{oben,bis,breite,x});
// Szene mit Filmzeit: fn(b) liefert tick(g), g = Zeit im Film
export const F=(name,T0,fn)=>({name,ab:T0?T0+.06:0,bau:b=>{const k=fn(b);return t=>k(t+T0,t)}});
export const T1=TV.TVZ;
export const gu=(r,g,o={})=>r.tv.bild.male(g,(c,w,h,t)=>{TV.fachmann(c,w,h,t,o);o.rot&&fleck(c,...o.rot)},{stoer:.6,...(o.st||{})});
// roter Schimmer: Spiegelung von Majas Pulli
export function fleck(c,x,y,r,a=1){const l=c.createRadialGradient(x,y,r*.1,x,y,r);l.addColorStop(0,`rgba(255,6,14,${a})`);l.addColorStop(.55,`rgba(250,8,16,${.86*a})`);l.addColorStop(1,'rgba(220,10,20,0)');c.fillStyle=l;c.beginPath();c.ellipse(x,y,r*.86,r*1.15,0,0,7);c.fill()}
// Hand flach auf die Scheibe (Bildkoordinaten x,y), up = Fingerrichtung
export const klebt=(m,n,tv,x,y,{hoch=.0,fi=[0,1,0],ell,w=.06,spreiz=.25}={})=>flach(m,n,TV.aufScheibe(tv,x,y,.010+hoch),{finger:V(...fi).normalize().applyQuaternion(tv.quaternion),flaeche:V(0,0,-1).applyQuaternion(tv.quaternion),ellbogen:ell||m._r_((n==='l'?1:-1)*.8,-.5,-.2)},w,{spreiz,dau:.05});
export const blick=(b,m,k=.6)=>m.schau(b.cam.position,k);
