// Gemeinsames für alle Szenen: Kürzel, Standplätze, wiederkehrende Haltungen
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as R from './raum.js';import {marke,markePixel} from '../../engine/marke.js';
import {auf,bahn,orange,regal,teppichorangen,LIEGT,ART,ZEITEN,WINKEL,RL,OR,RM,HOCH,TIEF,LEISTE} from './regal.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,R,marke,markePixel,auf,bahn,orange,regal,teppichorangen,LIEGT,ART,ZEITEN,WINKEL,RL,OR,RM,HOCH,TIEF,LEISTE};
export const {mf}=L,{raum,KI,VASE,STAND,LAMPE,SESSEL}=R;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);m.stehen(t,op);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09*m.scale.x,0));
export const setz=(g,p,ry=0,s=1)=>{if(p.isVector3)g.position.copy(p);else g.position.set(...p);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
export const quatE=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
// Zimmer mit Kiste und Orangen. o: teppich n, kiste n, vase
export const GEGEN={vorn:true,ohneWand:true,staender:false,lampe:false,sessel:false,sonnenort:[1.4,3.6,-3.0],ziel:[0,1.1,1.9],sonne:2.8};
export const zimmer=(b,o={})=>{const O=raum(b,o),w={O};if(!o.ohneWand){w.k=setz(D.kiste(b,o.kiste??14),KI);w.t=teppichorangen(b,o.teppich??3)};if(o.vase)w.v=setz(D.vase(b),VASE);return w};
// Hängende Hände, ein wenig verschieden
export const haengen=(m,n,v=0,t=0)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*(.245+.02*v),.91+.02*v,.06+.03*v+.004*sin(t*1.3+s)),{finger:m._r_(-s*.06,-1,.16),flaeche:m._r_(-s*1,-.05,-.12),ellbogen:m._r_(s*.5,.1,-1)});m.finger(n,.34,{dau:.25})};
// Brett quer vor dem Bauch: beide Hände tragen die untere Kante
export const TRAG={y:1.10,z:.255,x:0};
export const trage=(m,br,{y=TRAG.y,z=TRAG.z,x=TRAG.x,roll=0,kipp=-.10,ab=.21,haende='lr',u=1}={})=>{m.updateMatrixWorld(true);if(br){br.position.copy(m._p(x,y,z));br.quaternion.copy(m.quaternion).multiply(quatE(kipp,0,roll));br.updateMatrixWorld(true)}for(const n of haende){const s=n==='l'?1:-1,P=br.localToWorld(V(s*Math.min(ab,br.l/2-.09)*m.scale.x,-br.h/2-.001,0));flach(m,n,P,{finger:m._r_(-s*.35,.12,1),flaeche:m._r_(-s*.05,1,.05),ellbogen:m._r_(s*.75,-1,-.25)},.62,{dau:.25,spreiz:.15},.070,.016)}};
// Brett liegt irgendwo: Mitte P, Drehung
export const leg=(br,P,rx=0,ry=0,rz=0)=>{br.position.copy(P);br.rotation.set(rx,ry,rz);br.updateMatrixWorld(true)};
// Vase unter dem Arm: Achse schräg nach vorn, Hand umfasst den Bauch von vorn
export const klemme=(m,v,n='l',o={})=>{const s=n==='l'?1:-1,A=m._r_(s*.18,1,.30).normalize();m.updateMatrixWorld(true);const P=m._p(s*(o.x??.255),o.y??1.02,o.z??.085);v.position.copy(P);v.quaternion.setFromUnitVectors(V(0,1,0),A);v.updateMatrixWorld(true);const C=v.localToWorld(V(0,.075,0));umfass(m,n,C,{achse:A,flaeche:m._r_(-s*.80,0,-.62),ellbogen:m._r_(s*.75,-.35,-1)},{r:.060,f:.42,dau:.35})};
// Orange am hohen Ende halten: Hand von links, die Orange bleibt von vorn sichtbar
export const halteO=(o,P=auf(.08,OR))=>umfass(o,'l',P,{achse:V(-.15,1,.10).normalize(),flaeche:V(1,-.10,-.10).normalize(),ellbogen:o._r_(.5,-1,-.1)},{r:OR,f:.40,dau:.35});
// Hände locker vor dem Bauch ineinander
export const gefaltet=(m,y=1.0,z=.25)=>{for(const [n,s] of [['l',1],['r',-1]]){m.hand(n,m._p(s*.075,y+.012*s,z+.014*s),{finger:m._r_(-s*.95,-.12,.25),flaeche:m._r_(-s*.15,-.05,-1),ellbogen:m._r_(s*.8,-.9,-.3)});m.finger(n,.34,{dau:.3})}};
// Fingerspitze auf Ziel strecken: Zeigefinger lang
export const zeig=(m,n,Z,o={})=>strecken(m,n,Z,{st:o.st??.97,f:.9,je:{zei:.02,mit:.9,rin:.95,kle:.95,dau:.7},u:o.u??1,fl:o.fl||V(0,-1,0),ell:o.ell});
// Ausgangsbild: Opa greift der rollenden Orange nach. x = Sekunden nach dem Filmanfang (im Schluss negativ)
export const TAU0=1.30;
export const opaBild1=(m,t,x,o={})=>{const u=clamp((x+.55)/1.1);steh(m,-.76+.06*u,.62,.72,t,{beugen:.16+.07*u,neigen:-.10-.05*u,drehen:.10,kopf:[-.02,.10,.05],...o})};
