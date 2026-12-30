// Gemeinsames fuer alle Szenen: Kuerzel, Standplaetze, wiederkehrende Haltungen
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,weg} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as O from './dorf.js';import {markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,weg,hook,L,D,O,markePixel};
export const {mf}=L;export const {HL,HN,HP,HAEUSER,hoehe}=O;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y+hoehe(x,z),z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);m.stehen(t,op);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09*m.scale.x,0));
export const setz=(g,p,ry=0,s=1)=>{if(p.isVector3)g.position.copy(p);else g.position.set(...p);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
export const haengen=(m,n,v=0,t=0)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*(.245+.02*v),.91+.02*v,.06+.03*v+.004*sin(t*1.3+s)),{finger:m._r_(-s*.06,-1,.16),flaeche:m._r_(-s*1,-.05,-.12),ellbogen:m._r_(s*.5,.1,-1)});m.finger(n,.34,{dau:.25})};
export const zeig=(m,n,Z,o={})=>strecken(m,n,Z,{st:o.st??.97,f:.9,je:{zei:.02,mit:.9,rin:.95,kle:.95,dau:.7},u:o.u??1,fl:o.fl||V(0,-1,0),ell:o.ell});
// Winkel von Punkt a nach b (yaw, damit die Figur hinschaut)
export const nach=(x,z,X,Z)=>Math.atan2(X-x,Z-z);
// Kapsel-Hand am Seil: P auf der Achse, d = Richtung des Seils
export const seilhand=(m,n,P,d,o={})=>{const s=n==='l'?1:-1;return umfass(m,n,P,{achse:d,flaeche:o.fl||m._r_(-s*.3,-.2,1),ellbogen:o.ell||m._r_(s*.9,-.6,-.3)},{r:.020,f:.72,dau:.6})};
// ---------- Ort fuer eine Szene: Licht, Gelaende, Haeuser, Lampen
export const LAMPEN=[[-3.7,.6],[2.6,-3.0],[1.75,-4.9]];
export function ort(b,art,{ziel=[0,.9,0],weite=5,haus,nino=true,mantel=false,z={},lampen=[],baeume=true,innen=true,licht={}}={}){O.licht(b,art,{ziel,weite,...licht});O.land(b,{baeume});const D0=O.dorf(b,{haus,nino,mantel,innen});D0.alle(z);const La=lampen.map(([x,zz,p=0,w=6])=>O.lampe(b,[x,zz],{punkt:p,weite:w}));D0.tick=t=>La.forEach(l=>l.tick(t));return D0}
// Schulterpunkt (oben auf der Schulter) und Achse des Rumpfs
export const schulter=(m,n,u=.55,h=.085)=>{const a=m.k.hals.getWorldPosition(V()),c=m.k['oa_'+n].getWorldPosition(V()),q=m.k.brust.getWorldQuaternion(new T.Quaternion());return a.lerp(c,u).add(V(0,h*m.scale.x,.0).applyQuaternion(q))};
export const imRumpf=(m,x,y,z)=>{const q=m.k.brust.getWorldQuaternion(new T.Quaternion());return V(x,y,z).applyQuaternion(q)};
// ---------- Lucia zieht am Seil (Bild 0, 1 Anfang, 23 Ende). Sie steht NEBEN der Seillinie, Seil nur in den Haenden, nie am Hals.
// u = 0 steht und haelt es locker, 1 haengt mit ganzem Gewicht zurueck. ruck = Zug-Rhythmus 0..1, auch fuer negative t (Schleife)
export const LP=[.26,.30,.12],RP=.62;
export const ruck=t=>{const x=(((t/RP+.92)%1)+1)%1;return x<.30?stufe(0,.30,x):1-stufe(.30,1,x)};
export const RT=n=>(n+.38)*RP; // Hoehepunkt des n-ten Rucks
export function seilzug(m,s,TIP,t,u=1,ex=0){const k=ruck(t),q=u*u*(3-2*u),yaw=lerp(-1.05,-1.50,q),hoch=sin(PI*clamp(u)),le=.04+.36*q+(.15*k+.12*ex)*q;
  wo(m,LP[0],LP[1],yaw);const F=[m._p(.13,.05*hoch,lerp(.02,-.10,q)),m._p(-.13,.0,lerp(.05,.24,q))];m.rotation.set(-le,yaw,0,'YXZ');m.updateMatrixWorld(true);
  m.pose({beugen:.06+.10*q+.06*k*q,tief:.03+.08*q+.03*k*q,versatz:[0,0,-.02*q],drehen:-.10*q,kopf:[.16*q,0,.05*sin(t*2.1)],atem:sin(t*4)});m.fuss('l',F[0],{spitze:le*.75});m.fuss('r',F[1],{spitze:le*.35});m.updateMatrixWorld(true);
  const H0=m._p(-.05,lerp(1.02,1.09,q),lerp(.33,.40,q)),d=TIP.clone().sub(H0).normalize();
  for(const [n,v] of [['r',1],['l',-1]])umfass(m,n,H0.clone().addScaledVector(d,v*.085),{achse:d.clone().multiplyScalar(-v),flaeche:m._r_(0,-1,.30),ellbogen:m._r_(-v*.7,-1,-.2)},{r:.020,f:.80,dau:.65});
  const mi=TIP.clone().lerp(H0,.5).add(V(0,-.05-.45*(1-q)+.03*k*q,0)),h1=H0.clone().addScaledVector(d,.30),e=H0.clone().addScaledVector(d,-.20),gz=LP[1]+.62;
  s.setze([TIP.clone(),mi,h1,H0,e,V(e.x-.03+.12*(1-q),e.y-.26,e.z+.09+.04*(1-q)),V(e.x-.05+.17*(1-q),.26,e.z+.12+.08*(1-q)),V(e.x-.02+.14*(1-q),.03,e.z+.20),V(e.x+.16,.03,e.z+.36),V(e.x+.30,.03,e.z+.18)])}
// Schuessel in der linken Hand, Loeffel in der rechten; L = Laffe-Ziel, kipp = Loeffel kippt
export function essen(m,sc,lo,LZ,{x=.13,y=1.15,z=.30,kipp=0,nk=0}={}){m.updateMatrixWorld(true);const P=m._p(x,y,z);sc.position.copy(P);sc.quaternion.copy(m.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(nk,0,-.06)));sc.updateMatrixWorld(true);flach(m,'l',P.clone().add(m._r_(0,-.004,0)),{finger:m._r_(-.35,.05,1),flaeche:m._r_(0,1,0),ellbogen:m._r_(.6,-1,-.3)},.38,{dau:.2,spreiz:.3},.062,.020);
  const R=m._r_(.62,.66,-.42).normalize(),o=m._r_(kipp-.55,1,.30).normalize();const q=new T.Matrix4().makeBasis(o.clone().cross(R).negate().normalize(),R,o);lo.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R.clone().cross(o).normalize(),R,o));lo.position.copy(LZ).sub(D.LAFFE.clone().applyQuaternion(lo.quaternion));lo.updateMatrixWorld(true);kneif(m,'r',lo.localToWorld(V(0,-.052,0)),{finger:m._r_(.50,.62,.35),flaeche:m._r_(.45,.0,-.9),ellbogen:m._r_(-1,-.7,.05)})}
