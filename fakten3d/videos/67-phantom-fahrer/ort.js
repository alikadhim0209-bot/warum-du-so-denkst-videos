// Gemeinsames aller Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,griffziel} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,weg,strecken} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import {rwagen,dienstwagen,haube} from './auto.js';import {strasse,herde,H} from './strasse.js';import {wache,TI,STUHL,PAPP,TUER,ZW} from './wache.js';import {haus} from './haus.js';import {M,A,markePixel} from './zeichen.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,weg,strecken,hook,L,D,rwagen,dienstwagen,haube,strasse,herde,H,wache,TI,STUHL,PAPP,TUER,ZW,haus,M,A,markePixel};
export const S=(name,ab,bau)=>({name,ab:typeof ab==='number'&&ab>0?{satz:ab}:ab,bau});
export const kopf=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const stell=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const reden=(m,t,w,a,c,st=1.25)=>m.reden(t,{worte:w.slice(a,c),staerke:st});
const spitze=(m,n,a)=>{const A=m.k[a+'3_'+n].getWorldPosition(V()),B=m.k[a+'2_'+n].getWorldPosition(V());return A.clone().add(A.clone().sub(B).setLength(.018*m.scale.x))};export {spitze};
// Karte zwischen Daumen (vorn, auf der Bildseite) und Zeigefinger. P = Greifpunkt, oben = Richtung der Kartenoberkante, greif = Kartenpunkt am Daumen
export function halteKarte(m,n,k,P,op,{oben=V(0,1,0),greif=[0,.026,0],vorn=null,je={}}={}){kneif(m,n,P,op,je);const d=spitze(m,n,'dau'),z0=spitze(m,n,'zei');let z=d.clone().sub(z0).normalize();if(vorn)z.lerp(vorn.clone().normalize(),.92).normalize();const y=oben.clone().addScaledVector(z,-oben.dot(z)).normalize(),x=y.clone().cross(z);D.lage(k,d.lerp(z0,.5),x,y);k.position.sub(V(...greif).multiply(k.scale).applyQuaternion(k.quaternion));k.updateMatrixWorld(true);return k}
// Funkgerät in der Faust. P = Gerätemitte, achse = Antenne, vorn = wohin der Lautsprecher zeigt
export function halteFunk(m,n,f,P,{achse=V(0,1,0),vorn,ellbogen,flaeche}={}){const a=achse.clone().normalize(),z=vorn.clone().addScaledVector(a,-vorn.dot(a)).normalize(),x=a.clone().cross(z);D.lage(f,P,x,a);f.updateMatrixWorld(true);umfass(m,n,P.clone().addScaledVector(a,-.012),{achse:a,flaeche:flaeche||z,ellbogen},{r:.027,f:.62,dau:.45,d:.008});return f}
// Fahrer rechts im Wagen (Sitz bei x=-.37)
export const lenkhandR=(w,m,n,wi,f=.9)=>{const s=n==='l'?1:-1,q=w.sitz.getWorldQuaternion(new T.Quaternion()),d=v=>v.applyQuaternion(q),p=w.lenkradOrt.localToWorld(V(-s*sin(wi)*.187,cos(wi)*.187,0)),g=griffziel(p,d(V(-.12*s,.45,.85)),d(V(-s*.90,-.25,.30)),{vor:.075,ab:.022});m.hand(n,g.ziel,{...g,ellbogen:d(V(s*.55,-.9,-.2))}).finger(n,f,{dau:.8})};
export const fahrer=(w,m,t,{x=-.37,z=-.10,y=.265,h=.205,yaw=0,l=1.05,r=1.05,becken=-.15,...o}={})=>{if(m.parent!==w.sitz)w.sitz.add(m);m.position.set(x,y,z);m.rotation.set(0,yaw,0);w.sitz.updateMatrixWorld(true);w.R.updateMatrixWorld(true);m.sitzen(t,h,{becken:[becken,0,0],...o});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(.12*s,0,.50));if(l!==null)lenkhandR(w,m,'l',l);if(r!==null)lenkhandR(w,m,'r',r)};
// Ruhende Hand auf Tisch
export const lieg=(m,n,x,z,y=TI.h,w=.18,dr=0)=>{const s=n==='l'?1:-1,p=m._p(x*s,0,z);return flach(m,n,V(p.x,y+.004,p.z),{finger:m._r_(-s*(.45+dr),-.02,.9),flaeche:V(0,-1,0),ellbogen:m._r_(s*.9,-.25,-.3)},w,{spreiz:.12})};
export const sitz=(m,t,o={},x=STUHL[0],z=STUHL[1]-.02,yaw=0)=>{stell(m,x,z,yaw);m.sitzen(t,.47,o)};
// Papier um den Körper: Schulter, dann n Windungen um Brust und Bauch (nie Hals). Punkte und Querrichtungen (Welt)
export function wickel(m,n=1.6,{y0=1.30,y1=1.02,ph=.2,rx=.262,rz=.222,z0=.0}={}){const P=[],Q=[],br=m.k.brust,bq=br.getWorldQuaternion(new T.Quaternion()),bo=m._r('brust'),hu=m.k.huefte;const auf=V(0,1,0).applyQuaternion(bq),k=Math.round(n*10);for(let i=0;i<=k;i++){const a=ph+i/10*2*PI,y=lerp(y0,y1,i/k),w=1+.02*sin(i*2.3);const p=br.localToWorld(V(sin(a)*rx*w,y-bo.y,cos(a)*rz*w+z0-bo.z+.02));P.push(p);Q.push(auf.clone().addScaledVector(V(sin(a*1.3)*.25,0,cos(a)*.2),1))}return{P,Q}}
// Straße für alle Morgenszenen: blauer Wagen, Dienstwagen, Herde an festen Plätzen
export const ZD=-6.3;
export const HERDE=[[-.62,.62,1.25,{nah:12000}],[-1.75,-.75,1.9,{nah:9000}],[-.75,-1.25,.2,{nah:9000}],[-1.55,-2.55,.9],[-.55,-3.25,2.3],[-1.75,-4.4,1.1],[-.65,-5.2,1.4,{nah:9000}],[-1.95,1.9,2.2],[-.75,2.1,-2.6],[-2.5,-5.9,.4],[3.75,1.9,-1.9],[-2.35,.7,1.4]];
export function morgen(b,o={}){const O=strasse(b,{zeit:'morgen',...o});O.auto=rwagen(b,{art:'modern',farbe:L.FB.wagen,saat:2}).platz(1.5,0);O.auto.scheibe(1);O.dienst=dienstwagen(b).platz(1.5,ZD);O.schafe=herde(b,o.herde||HERDE);O.setze=(t,f)=>{if(!O.autoFrei)O.auto.setze(t);O.dienst.setze(t);O.dienst.blau.forEach((q,i)=>q.material.color.set((Math.floor(t*4)+i)%2?'#7fb0ff':'#1a3a80'));O.schafe.forEach((s,i)=>s.setze(t,f?f(s,i):{}))};return O}
