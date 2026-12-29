// Gemeinsames für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,drehY,mix,strecken,weg} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './platz.js';
import {marke,aufGeo,markePixel} from '../../engine/marke.js';
export {W,kurve,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,drehY,mix,strecken,weg,hook,L,D,P,marke,aufGeo,markePixel};
export const {mf}=L,{SITZ,BZ,DX,MX,MAST,ST}=P;
export const S=(name,satz,bau,wort,nr,versatz)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const steh=(m,x,z,yaw,t,op={},y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,.0);
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o),x=p.mitte[0],y=p.mitte[1],h=p.breite/2160,v=p.breite*.225/1920;console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT',x-h<.005||x+h>.995?'RAND':'',y+v>.63&&y-v<.69?'UNTERTITEL':'',p.breite<260?'KLEIN':'')};
export const geht=(m,x,z,yaw,s,{laenge=.62,beugen=.05,ph0=0}={})=>{m.position.set(x,0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.gehen(ph0+m.gehPhase(s,{laenge}),{laenge,beugen});m.updateMatrixWorld(true)};
export const O=V(0,1,0);
// ---------- Auf der Bank sitzen
export function sitzt(m,x,t,{yaw=0,z=BZ,op={},fuesse=1}={}){m.position.set(x,0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,SITZ,op);if(fuesse)for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.105,0,.40+(n==='l'?.03:-.02)),{drehung:.12});m.updateMatrixWorld(true)}
// Dame mit Tasche auf dem Schoß. hand 'l': liegt oben am Rand der Tasche, 'r' (Ringhand) hinter der Tasche
export const TV=.355,TH=.185;
export function dameSitzt(A,ta,t,{yaw=0,op={},links=true,rechts=true,dy=0,x=DX}={}){sitzt(A,x,t,{yaw,op:{beugen:.015,...op}});const k=1/A.scale.y,atm=.003*sin(t*1.9);
  if(ta){const C=A.localToWorld(V(0,(SITZ+TH+dy)*k,TV*k));ta.setze(C.add(V(0,atm,0)),A._r_(1,0,0),A._r_(0,1,-.10));ta.updateMatrixWorld(true);
    if(rechts)flach(A,'r',ta.localToWorld(V(-.10,.13,-D.TA.t/2-.012)),{finger:A._r_(.80,.30,.35),flaeche:A._r_(0,.05,1),ellbogen:A._r_(-.8,-.8,-.4)},.18);
    if(links)flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25})}}
// Mann sitzt, Strauß auf dem Schoß (beide Hände am Stiel oder rechts frei)
export function mannSitzt(M,st,t,{yaw=0,op={},beide=true,x=MX,A=[-.42,.72,.42],G=[.02,.70,.30],links=true,dreh=0,f=.72}={}){sitzt(M,x,t,{yaw,op:{beugen:.05,...op}});const k=1/M.scale.y;if(st){const Pp=M.localToWorld(V(G[0]*k,G[1]*k+.002*sin(t*1.9),G[2]*k)),a=M._r_(...A).normalize();st.setze(Pp,a,dreh);const griff=(n,s,h)=>umfass(M,n,Pp.clone().addScaledVector(a,h),{achse:a,flaeche:M._r_(-s*.75,-.15,.65),ellbogen:M._r_(s*.8,-.9,-.15)},{r:.017,f,dau:.6});if(links)griff('l',1,.002);if(beide)griff('r',-1,-.070)}}
// Strauß im Stehen halten: Griff in Figurkoordinaten
export function halt(m,n,st,p,A,{fl,ell,yaw=0,f=.72}={}){const s=n==='l'?1:-1,P_=m._p(s*p[0],p[1],p[2]),a=m._r_(s*A[0],A[1],A[2]).normalize();st.setze(P_,a,yaw);umfass(m,n,P_,{achse:a,flaeche:m._r_(...(fl?[s*fl[0],fl[1],fl[2]]:[-s*.8,0,.6])),ellbogen:m._r_(...(ell?[s*ell[0],ell[1],ell[2]]:[s*.75,-.9,-.2]))},{r:.017,f,dau:.6})}
// Becher in der Hand: Pb = Mitte des Bodens (Welt)
export const becherHalt=(m,n,be,Pb,{auf=O,yaw=0,ell,fl}={})=>{const s=n==='l'?1:-1,a=auf.clone().normalize();be.setze(Pb,a,yaw);umfass(m,n,Pb.clone().addScaledVector(a,.030),{achse:a,flaeche:fl?m._r_(...fl):m._r_(-s*.85,0,.35),ellbogen:ell?m._r_(...ell):m._r_(s*.8,-.9,-.2)},{r:.033,f:.48,dau:.5})};
// Hand ruhig auf dem oberen Rand der Tasche
export const taschHand=(A,ta)=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25});
