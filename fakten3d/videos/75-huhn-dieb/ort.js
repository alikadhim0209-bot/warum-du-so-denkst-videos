// Gemeinsames für alle Szenen: Bausteine weiterreichen, Figuren stellen, Griffe am Huhn, an der Dose, am Block, an der Zeitschrift
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken,weg} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as SA from './salon.js';import * as HU from './huhn.js';
import * as W from 'welt';
import {marke,markePixel} from '../../engine/marke.js';
export {W,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,weg,hook,L,D,SA,HU,marke,markePixel};
export const {mf}=L,{salon}=SA,{huhn}=HU;
export const S=(name,ab,bau)=>({name,ab,bau});
export const Y1=V(0,1,0),X1=V(1,0,0),Z1=V(0,0,1);
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const auge=m=>haut(m,0,7.18,.0);
export const mess=(b,o,t,n)=>{if(b.H<600)return;const k=Math.round(t*4);b._mk??={};if(b._mk[n]===k)return;b._mk[n]=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Huhn am Bein halten: P = Griffpunkt (Welt) in der Faust. ab = Richtung, in die es hängt
export const haltHuhn=(m,n,h,P,{ab=V(0,-1,0),brust=Z1,fl,ell,f=.74}={})=>{const s=n==='l'?1:-1;h.setze(P,ab,brust);const a=ab.clone().normalize().negate();const c=h.w(-.001,-.026,.002);umfass(m,n,c,{achse:a,flaeche:fl||m._r_(-s*.35,0,1),ellbogen:ell||m._r_(s*.9,-.6,-.25)},{r:.016,f,A:.066,dau:.62})};
// Dose umfassen (Weltlage der Dose steht schon fest)
export const haltDose=(m,n,d,fl,ell,o={})=>{d.updateMatrixWorld(true);umfass(m,n,d.localToWorld(V(0,o.h??.055,0)),{achse:V(0,1,0).applyQuaternion(d.quaternion),flaeche:fl,ellbogen:ell},{r:D.DR,f:.30,A:.074,dau:.28,d:.014,...o})};
// Block in der linken Hand, Stift in der rechten
export const haltBlock=(m,bl,P,auf,vor,o={})=>{const n=o.n||'l',s=n==='l'?1:-1;D.lege(bl,P,auf,vor);const Z=bl.localToWorld(V(s*-.0,.012,.0));const a=auf.clone().normalize(),q=vor.clone().normalize();flach(m,n,bl.localToWorld(V(0,.050,-.010)),{finger:bl.localToWorld(V(-s*.6,.35,0)).sub(bl.position).normalize(),flaeche:q.clone(),ellbogen:o.ell||m._r_(s*.8,-.8,-.2)},.30,{dau:.15},.055,.020)};
// Stift: Spitze an Z, Richtung Spitze -> Ende
export const haltStift=(m,n,st,Z,d,o={})=>{const s=n==='l'?1:-1,v=d.clone().normalize();st.position.copy(Z).addScaledVector(v,.0725);st.quaternion.setFromUnitVectors(Y1,v);st.updateMatrixWorld(true);const P=st.localToWorld(V(0,o.u??-.030,0));kneif(m,n,P,{finger:o.fi||v.clone().negate().addScaledVector(m._r_(-s*.4,0,.6),.8).normalize(),flaeche:o.fl||m._r_(-s*.55,-.75,.15).normalize(),ellbogen:o.ell||m._r_(s*.8,-.75,-.15)},{mit:.55,rin:.72,kle:.80,...(o.w||{})})};
// Zeitschrift vor dem Gesicht, beide Hände am Außenrand
export const liest=(m,z,o={})=>{const c=achsen(m),A=auge(m),P=A.clone().addScaledVector(m._r_(0,0,1),o.weit??.235);P.y=A.y-.058+(o.hoch||0);z.auf(o.auf??.34);D.lege(z,P,V(0,1,0).addScaledVector(m._r_(0,0,1),o.kipp??-.06),m._r_(0,0,1));for(const [n,s] of [['l',1],['r',-1]]){const Q=z.rand(s,-.085,.90);kneif(m,n,Q,{finger:m._r_(-s*.45,.55,.70).normalize(),flaeche:m._r_(-s*.80,.05,-.42).normalize(),ellbogen:m._r_(s*.62,-.95,-.05)},{mit:.35,rin:.45,kle:.55,zei:.28,dau:.42})}};
// Sitzt im Haubensessel Nr. i (0 Dame, 1 frei, 2 Leser)
export const haubenplatz=(m,i,t,op={})=>{m.position.set(SA.HX+.02,0,SA.HZ[i]);m.rotation.set(0,PI/2,0);m.updateMatrixWorld(true);m.sitzen(t,.475,{beugen:-.02,...op});m.updateMatrixWorld(true)};
// Dieb hinter der Zeitschrift unter der rechten Haube und die schlafende Dame links: in jeder Einstellung, die die Reihe zeigt
export function reihe(b,R,o={}){const d=L.dieb(b,{}),da=L.dame(b),z=D.zeitschrift(b);L.umhang(b,d,{saum:.40});R.hauben[2].klapp(0);const setze=(t,u=.6)=>{haubenplatz(d,2,t,{kopf:[.06,0,0]});L.mf(d,t,[[0,'ruhig',.5]]);const bl=.004*sin(t*.9);liest(d,z,{hoch:bl});d.umhang({sitz:true,saum:.40,arme:[.96,.96],t});haubenplatz(da,0,t,{kopf:[.10+.02*sin(t*1.1),.05,.16],beugen:.0});for(const [n,s] of [['l',1],['r',-1]])flach(da,n,da._p(s*.10,.63,.26),{finger:da._r_(-s*.4,-.15,1),flaeche:V(0,-1,0),ellbogen:da._r_(s,-.4,-.3)},.2);da.mimik('schläft75',1,{t});da.umhang({sitz:true,saum:.40,arme:[.8,.8],t});R.hauben[2].uhr(.02+u*.30)};return{d,da,z,setze}}
