// Gemeinsames für alle Szenen: Figuren stellen, rennen, Kamera auf Hüfthöhe
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,drehY,mix,strecken,weg} from './spiel.js';
import {kopfVon} from './koerper0.js';
import {hook} from './hook.js';
import * as L from './leute.js';
import * as D from './dinge.js';
import * as WO from './wohnung.js';
import * as W from 'welt';
export {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,drehY,mix,strecken,weg,kopfVon,hook,L,D,WO,W};
export const VERSION=1,{wohnung,licht,tuer,ANGEL,KLINKE,KD,BD,TW,TH,LEHN}=WO;
export const S=(name,satz,bau,wort,nr)=>({name,ab:satz!=null?(wort?{satz,wort,...(nr?{nr}:{})}:{satz}):0,bau});
export const faust=(m,n,ziel,op,w=.95,A=.075,B=.03,Dd=.9,je={})=>{const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,w,{dau:Dd,...je});m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}};
// Figur hinstellen: x,z,Blickrichtung, dann op für stehen. y = Höhe
export const steh=(m,x,z,yaw,t,op={},y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
// rennen: Weg s auf der Geraden von A nach B (x,z)
export const renn=(m,A,B,s,{laenge=1.25,rennen=1,beugen=.16,ph0=0}={})=>{const dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);m.position.set(A[0]+dx/l*s,0,A[1]+dz/l*s);m.rotation.set(0,Math.atan2(dx,dz),0);m.updateMatrixWorld(true);m.gehen(ph0+m.gehPhase(s,{laenge}),{laenge,rennen,beugen});m.updateMatrixWorld(true)};
// Kamera, deren untere Bildkante waagerecht liegt: was tiefer als die Linse ist, kommt nie ins Bild
export const huefte=(b,t,P,R,fov,o={})=>{const d=V(R[0]-P[0],0,R[2]-P[2]).normalize(),k=Math.tan((fov/2-(o.unter||0))*PI/180);b.kamera(P,[P[0]+d.x,P[1]+k,P[2]+d.z],fov,{t,wackeln:.004,...o});b.cam.updateMatrixWorld(true)};
// wie huefte, aber die Unterkante trifft im Abstand der Figur genau die Höhe B (m)
export const knapp=(b,t,P,R,fov,B,o={})=>{const d=Math.hypot(R[0]-P[0],R[2]-P[2]);huefte(b,t,P,R,fov,{unter:Math.atan2(P[1]-B,d)*180/PI,...o})};
// Wächter: hebt den Bildausschnitt gerade so weit an, dass an Figur m nichts unterhalb der Höhe B zu sehen ist (an() = nur dann)
export const ohneBeine=(b,m,grenze=1.0,an=()=>true)=>{const alt=b.kamera.bind(b);b.kamera=(P,R,fov,o)=>{if(an()){const B=typeof grenze==='function'?grenze():grenze,p=P.isVector3?P.toArray():P,r=R.isVector3?R.toArray():[...R],h=Math.hypot(r[0]-p[0],r[2]-p[2]),q=(m.position.x-p[0])*(r[0]-p[0])/h+(m.position.z-p[2])*(r[2]-p[2])/h,d=q+(p[1]>B?.14:-.14);if(d>.1){const mi=Math.atan2(B-p[1],d)+fov/2*PI/180,ist=Math.atan2(r[1]-p[1],h);if(ist<mi)r[1]=p[1]+Math.tan(mi)*h}return alt(p,r,fov,o)}return alt(P,R,fov,o)}};
export const fing=(m,n,Z,o={})=>{const s=n==='l'?1:-1,A=m.k['oa_'+n].getWorldPosition(V()),d=Z.clone().sub(A).normalize(),H=A.clone().addScaledVector(d,(o.st||.46)*m.scale.x);m.hand(n,H,{finger:d,flaeche:o.fl||m._r_(-s*.35,-1,0),ellbogen:o.ell||m._r_(s*.8,-.7,-.2)});m.finger(n,.92,{zei:.03,dau:.65})};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
// Schachtel in der linken Hand vor dem Bauch: P = Bodenmitte
export const haeltSchachtel=(m,box,P,{n='l',vor,auf=0}={})=>{const s=n==='l'?1:-1,v=vor||m._r_(0,0,1),yaw=Math.atan2(v.x,v.z);box.setze(P,V(0,1,0),yaw);box.auf(auf);flach(m,n,P.clone().add(V(0,-.004,0)),{finger:m._r_(-s*.72,.02,.70),flaeche:V(0,1,0),ellbogen:m._r_(s*.75,-.8,-.25)},.34,{dau:.18,spreiz:.15},.085,.022)};
export const LSCHLAF={sonne:[1.4,4.8,-3.8],ziel:[.6,.9,-4.7],weite:3.0},LFLUR={sonne:[-1.6,5.2,2.8],ziel:[0,.9,-.6],weite:3.0},LKUECHE={sonne:[-3.2,4.6,-2.4],ziel:[-2,.9,.2],weite:2.6},LBAD={sonne:[2.8,4.8,2.0],ziel:[2.3,.9,.5],weite:2.4};
