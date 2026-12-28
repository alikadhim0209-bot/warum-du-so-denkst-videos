// Gemeinsames aller Szenen: Griffe, Orte, Mann im Regen (Bild 1 und Schluss gleich), Fahrer am Steuer
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,griffziel,hinlangen} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,weg} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import {wagen} from './auto64.js';import {tankstelle,PX,SPUR2} from './tankstelle.js';import {buero,kram,TI,SCH,PLATZ,ZW} from './buero.js';import {tropfer,platsch,aufprall} from './regen.js';import {M,A,KAN,marke} from './zeichen.js';
export {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,griffziel,hinlangen,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,weg,hook,L,D,wagen,tankstelle,PX,SPUR2,buero,kram,TI,SCH,PLATZ,ZW,tropfer,platsch,aufprall,M,A,KAN,marke};
export const S=(name,satz,bau,wort,nr)=>({name,ab:satz?(wort?{satz,wort,...(nr?{nr}:{})}:{satz}):(wort?{satz:0,wort}:0),bau});
export const kopf=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const stell=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const R=(m,x,y,z)=>m._r_(x,y,z);
export const auto80=(b,O,o={})=>{const w=wagen(b,{art:'kasten',farbe:L.FARBEN.auto80,...o});if(O){O.wagenZu.push(w)}return w};
export const autoNeu=(b,O,o={})=>{const w=wagen(b,{art:'modern',farbe:L.FARBEN.autoNeu,...o});if(O){O.wagenZu.push(w)}return w};
export const setzAuto=(w,x,z,yaw)=>{w.position.set(x,0,z);w.rotation.y=yaw;w.updateMatrixWorld(true)};
// ---------- Tasche überm Kopf: liegt auf dem Scheitel, rechte Hand trägt sie von unten. kipp = zusätzliche Neigung (rad), seite = Richtung der tiefen Kante (Welt)
export function tascheKopf(m,ta,{kipp=0,seite=V(0,0,-1),n='r',hoch=.0,neig=.72,t=0,dreh=0,vor=0}={}){m.updateMatrixWorld(true);const k=kopf(m),s=seite.clone().normalize(),q=V(0,1,0).cross(s).normalize(),w=neig+kipp+.03*sin(t*5.1),yT=s.clone().multiplyScalar(-cos(w)).add(V(0,sin(w),0)),nz=yT.clone();/* Fläche: y-Achse der Tasche zeigt die Schräge hinauf */const xA=q.clone().applyAxisAngle(V(0,1,0),dreh);const P=k.clone().add(V(0,.175+.035*sin(w)+hoch+.006*sin(t*7),0)).addScaledVector(s,vor);D.lage(ta,P,xA,yT);ta.updateMatrixWorld(true);
  const zA=V(0,0,1).applyQuaternion(ta.quaternion),oben=zA.y>0?1:-1;/* Zeichen nach oben/außen */const u=n==='r'?1:-1,H=ta.localToWorld(V(-.02,.075,-.0425));const fi=yT.clone().multiplyScalar(-.25).add(xA.clone().multiplyScalar(-.2)).add(V(0,.35,0)).add(m._r_(.1,0,.5));fi.addScaledVector(zA,-fi.dot(zA)-.04);flach(m,n,H,{finger:fi,flaeche:zA.clone(),ellbogen:m._r_(-.95*u,-.25,.15)},.18,{spreiz:.35,dau:.15});return ta}
// ---------- Der Mann am falschen Heck. t läuft auch rückwärts (Schluss führt mit t<0 in Bild 0)
export function mannAmHeck(b,m,ta,w,t,{weg=0}={}){const x0=-1.105+.15*weg,z0=-.36-.02*weg;stell(m,x0,z0,PI/2+.34-1.15*weg);const klopf=t*2.55,ph=klopf-Math.floor(klopf),n=Math.floor(klopf),auf=.045*sin(PI*clamp((ph-.15)/.6))*(1);m.stehen(t,{beugen:.43+.04*weg+.03*sin(t*2.1),drehen:.16,neigen:-.02+.02*sin(t*2.6),tief:.05,atem:sin(t*3),kopf:[0,0,0]});m.fuss('l',m._p(.12,0,.10));m.fuss('r',m._p(-.13,0,-.10));
  const zz=k=>-.40+.12*sin(k*1.35+.4),z=lerp(zz(n-1),zz(n),stufe(.1,.75,ph)),y=.905+.028*sin(n*2.1);const xb=w.masse.xBlech(1.5-z>0?z-1.5:0,Math.min(y,.86));const P=w.L(-xb-.004,.862,z-1.5);P.x-=auf;P.y+=auf*.35;flach(m,'l',P,{finger:V(.10,.16,.95),flaeche:V(1,-.05,0),ellbogen:m._r_(.75,-.45,-.55)},.10+.10*sin(PI*ph),{spreiz:.40,dau:.12},.095,.018);
  tascheKopf(m,ta,{seite:V(.30,0,-1).applyAxisAngle(V(0,1,0),-1.15*weg*.4),n:'r',t,neig:.80,vor:-.03});return P}
// ---------- Am Steuer. m muss Kind von w.koerper sein
export const lenkhand=(m,w,n,wi,f=.9)=>{const Lk=w.lenkradOrt,s=n==='l'?1:-1,q=w.koerper.getWorldQuaternion(new T.Quaternion()),d=v=>v.applyQuaternion(q),p=Lk.localToWorld(V(s*sin(wi)*.187,cos(wi)*.187,0)),g=griffziel(p,d(V(-.12*s,.45,.85)),d(V(-s*.90,-.25,.30)),{vor:.075,ab:.022});m.hand(n,g.ziel,{...g,ellbogen:d(V(s*.55,-.9,-.2))}).finger(n,f,{dau:.8})};
export const amSteuer=(w,m,t,{z=-.10,y=.265,h=.205,beugen=.02,drehen=0,neigen=0,l=1.05,r=1.05,yaw=0,becken=-.15,...o}={})=>{if(m.parent!==w.koerper)w.koerper.add(m);m.position.set(.37,y,z);m.rotation.set(0,yaw,0);w.updateMatrixWorld(true);m.sitzen(t,h,{becken:[becken,0,0],beugen,drehen,neigen,...o});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(.12*s,0,.50));if(l!==null)lenkhand(m,w,'l',l);if(r!==null)lenkhand(m,w,'r',r)};
// Tropfen von Mantelsaum, Ärmeln, Nase, Tasche
export const triefen=(b,m,{n=26,boden=0,teile=['ha_l','ha_r','kopf','huefte'],rate=1.6}={})=>tropfer(b,{n,rate,boden,s:.0030,ort:(i,k)=>{const a=teile[i%teile.length],o=m.k[a];if(!o)return null;const p=o.getWorldPosition(V()),w=zufall(i,k%41+3)*6.283;if(a==='kopf'){const c=achsen(m);return i%3?p.add(V(0,.03,0)).addScaledVector(c.vor,.095).addScaledVector(c.li,(zufall(i,k%17)-.5)*.10):haut(m,0,6.86,.004)}if(a==='huefte')return p.add(V(cos(w)*.20,-.36,sin(w)*.16));return p.add(V(cos(w)*.02,-.03,sin(w)*.02))}});
export const pfuetzeSchritt=(b,L)=>L.forEach(([t0,x,z,h=1.5],i)=>platsch(b,{t0,ort:[x,.01,z],n:70,hoch:h,weit:1.0,saat:i*11+3}));
export const reden=(m,t,w,n0,n1,st=1.25)=>m.reden(t,{worte:w.slice(n0,n1),staerke:st});

// Bleistift in der rechten Hand: Spitze auf P
export const schreib=(m,st,P,{n='r',kipp=0}={})=>{const u=n==='r'?-1:1,A=m._r_(.40*u,.80,-.42+kipp).normalize();kneif(m,n,P.clone().addScaledVector(A,.034),{finger:m._r_(-.42*u,-.55,.72),flaeche:m._r_(-.62*u,-.62,-.20),ellbogen:m._r_(.85*u,-.45,-.35)},{mit:.60,rin:.75,kle:.8});st.setze(P,A)};
export const sitz=(m,pl,t,o={},h=.465)=>{stell(m,pl[0],pl[1],pl[2]);m.sitzen(t,h,o)};
// Ruhende Hand auf dem Tisch
export const lieg=(m,n,x,z,y=.745,w=.18,dr=0)=>{const s=n==='l'?1:-1;flach(m,n,V(...[m._p(x*s,0,z)].map(p=>[p.x,y+.004,p.z])[0]),{finger:m._r_(-s*(.45+dr),-.02,.9),flaeche:V(0,-1,0),ellbogen:m._r_(s*.9,-.25,-.3)},w,{spreiz:.12})};
