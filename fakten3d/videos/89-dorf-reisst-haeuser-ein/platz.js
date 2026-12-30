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
// ---------- Lucia im Seil (Bild 0, 1 Anfang, 23 Ende). u = 0 steht noch, 1 haengt ganz im Seil; y = Zug-Rhythmus
export const LP=[.44,.55,.12];
export function seilzug(m,s,TIP,t,u=1,kz=0){const p=.5+.5*sin(t*3.3),q=u*(.86+.14*p);wo(m,LP[0],LP[1]+.10*u*0+kz,LP[2]);m.pose({beugen:.06+.66*q,tief:.03+.13*q,versatz:[0,0,.16*q],drehen:.10+.06*p*u,kopf:[-.55*q,-.04+.06*sin(t*1.7),.06*sin(t*2.1)],atem:sin(t*4)});m.fuss('l',m._p(.13,0,.34*u+.02));m.fuss('r',m._p(-.14,.0,-.52*u),{spitze:.55*u});m.updateMatrixWorld(true);
  const S0=schulter(m,'r',.66,.092),vo=S0.clone().add(imRumpf(m,.055,-.10,.150)),un=S0.clone().add(imRumpf(m,.150,-.33,.190)),d=un.clone().sub(vo).normalize();
  seilhand(m,'r',vo.clone().lerp(un,.35),d,{fl:imRumpf(m,.55,-.1,-1),ell:imRumpf(m,-1,-.55,.1)});seilhand(m,'l',vo.clone().lerp(un,.98),d,{fl:imRumpf(m,-.75,0,-1),ell:imRumpf(m,1,-.6,.1)});
  const hi=S0.clone().add(imRumpf(m,-.012,-.035,-.135)),e=un.clone().add(imRumpf(m,.05,-.14,.01)),TI=TIP.clone(),mi=TI.clone().lerp(hi,.55).add(V(0,-.10-.35*(1-u),0));
  s.setze([TI,mi,hi,S0,vo,un,e,V(e.x+.05,Math.max(.03,e.y-.55),e.z+.02),V(e.x+.02,.03,e.z-.28)])}
// Schuessel in der linken Hand, Loeffel in der rechten; L = Laffe-Ziel, kipp = Loeffel kippt
export function essen(m,sc,lo,LZ,{x=.13,y=1.15,z=.30,kipp=0,nk=0}={}){m.updateMatrixWorld(true);const P=m._p(x,y,z);sc.position.copy(P);sc.quaternion.copy(m.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(nk,0,-.06)));sc.updateMatrixWorld(true);flach(m,'l',P.clone().add(m._r_(0,-.004,0)),{finger:m._r_(-.35,.05,1),flaeche:m._r_(0,1,0),ellbogen:m._r_(.6,-1,-.3)},.38,{dau:.2,spreiz:.3},.062,.020);
  const R=m._r_(.62,.66,-.42).normalize(),o=m._r_(kipp-.55,1,.30).normalize();const q=new T.Matrix4().makeBasis(o.clone().cross(R).negate().normalize(),R,o);lo.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R.clone().cross(o).normalize(),R,o));lo.position.copy(LZ).sub(D.LAFFE.clone().applyQuaternion(lo.quaternion));lo.updateMatrixWorld(true);kneif(m,'r',lo.localToWorld(V(0,-.052,0)),{finger:m._r_(.50,.62,.35),flaeche:m._r_(.45,.0,-.9),ellbogen:m._r_(-1,-.7,.05)})}
