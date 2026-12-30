// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as O from './ort.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,kniet,L,D,O,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{const {y,...p}=op;wo(m,x,z,yaw,y||0);m.stehen(t,p);m.updateMatrixWorld(true)};
export const sitz=(m,x,z,yaw,t,op={},h=.46)=>{wo(m,x,z,yaw);m.sitzen(t,h,op);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09,0));
export const schultern=(m,k)=>{if(k)for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.20*k*s;m.k['sb_'+n].updateMatrixWorld(true)}};
export const huefte=(m,n)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*.215,1.02,.045),{finger:m._r_(-s*.55,-.55,.62),flaeche:m._r_(-s*.85,.1,-.5),ellbogen:m._r_(s*1,.0,-.55)});m.finger(n,.25,{dau:.1})};
export const leg=(g,P,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(P).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
export const setz=(g,p,ry=0,s)=>{if(p.isVector3)g.position.copy(p);else g.position.set(...p);g.rotation.set(0,ry,0);if(s)g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
// EIN Knie am Boden (rechtes), linker Fuß vorn. sitz = Hüfte sinkt nach hinten auf die Ferse
export const einKnie=(m,x,z,yaw,t,{beugen=.04,kopf=[0,0,0],y=0,drehen=0,neigen=0,becken=[0,0,0],sitz=0,atem=1}={})=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);const l=m._r('us_l').y,ob=m._r('os_l').distanceTo(m._r('us_l')),hh=m._r('os_l').y;m.pose({atem:atem*sin(t*2.2),tief:hh-ob-.050+sitz*.12,beugen,kopf,drehen,neigen,becken,versatz:[0,0,-sitz*.12]});m.fuss('r',m._p(-.115,.02,-l*.98),{knie:m._r_(-.10,-.7,1),spitze:1.22});m.fuss('l',m._p(.135,0,ob*.98),{knie:m._r_(.16,.55,1)});m.updateMatrixWorld(true)};
// Box auf der linken Handfläche: P = Bodenmitte der Schachtel, yaw = Blickrichtung der Öffnung
export const boxHand=(m,n,bx,P,vor,auf,{kipp=0}={})=>{const s=n==='l'?1:-1,Z=vor.clone().normalize(),Y=V(0,cos(kipp),0).addScaledVector(Z,sin(kipp));leg(bx,P,Z,Y);bx.auf(auf);flach(m,n,P.clone().addScaledVector(Y,-.003),{finger:Z.clone().multiplyScalar(.8).add(m._r_(-s*.55,0,.15)),flaeche:Y,ellbogen:m._r_(s*.85,-.9,-.2)},.30,{dau:.30,spreiz:.25},.075,.020)};
// Stand der Uhrkette: von der rechten Tasche zur Uhr
export const uhrAn=(m,u,P,t,{q,s=1}={})=>{u.position.copy(P);if(q)u.quaternion.copy(q);u.updateMatrixWorld(true);const A=m.k.huefte.localToWorld(V(-.155*s,.10,.115)),B=u.localToWorld(V(0,u.r*1.62,0)),C=A.clone().lerp(B,.5);C.x-=.05*s;C.z+=.05;u.kette([A,A.clone().lerp(C,.5).add(V(-.012,.01,.018)),C,B.clone().add(V(.0,.018,0)),B])};
// Gäste vor dem Café: [x,z,yaw]; je zwei an einem Tisch, alle blicken zum Paar
export const GP=[[-1.85,4.10,2.75],[-.98,4.35,-3.0],[1.00,4.45,2.95],[1.86,4.25,-2.7],[-.42,5.75,3.0],[.48,5.85,-2.95]];
export const gaeste=(b,L0=[0,1,2,3,4,5])=>{for(const [x,z] of [[-1.42,3.90],[1.42,4.02],[.02,5.55]])O.gtisch(b,{pos:[x,0,z]});return L0.map(i=>{const m=L.GAESTE[i](b),[x,z,y]=GP[i];O.cstuhl(b,{pos:[x,0,z+.10],rot:y,farbe:'#2f5a4a'});m.nr=i;return m})};
export const gastSitzt=(m,t,op={})=>{const [x,z,y]=GP[m.nr];sitz(m,x,z,y,t+m.nr*1.7,op,.46)};
// Karte vor dem Gesicht (hoch=1) oder auf dem Schoß
export const mitKarte=(m,k,hoch,t)=>{const P=m._p(0,lerp(.86,1.30,hoch)+.004*sin(t*9+m.nr),lerp(.36,.36,hoch));leg(k,P,m._r_(0,lerp(.9,.10,hoch),lerp(.4,1,hoch)),m._r_(0,1,lerp(-1,-.1,hoch)));for(const [n,s] of [['l',1],['r',-1]]){const Q=k.localToWorld(V(s*.150,-.045,.0));m.hand(n,Q.clone().add(m._r_(s*.035,-.05,-.01)),{finger:m._r_(-s*.55,.75,.35),flaeche:m._r_(-s*.8,-.2,-.3),ellbogen:m._r_(s*.8,-.9,0)});m.finger(n,.45,{dau:.4})}};
// Tisch der Beiden: Fuß, Decke, Teller, Korb, Vase, Kerze. ohne = Liste weggelassener Dinge
export const ihrTisch=(b,{ohne=[]}={})=>{const [x,,z]=D.TI,y=D.TIH,r={};r.fuss=D.tischfuss(b,{pos:[x,0,z]});if(!ohne.includes('decke')){r.decke=D.decke(b);r.decke.position.set(x,0,z)}const g=(n,f,p)=>{if(ohne.includes(n))return;const q=f(b);q.position.set(x+p[0],y,z+p[1]);r[n]=q;q.updateMatrixWorld(true)};g('teller',b=>D.teller(b,[0,0,0]),[-.16,-.10]);g('korb',b=>D.brotkorb(b,{}),[.12,.12]);g('vase',D.vase,[.14,-.14]);g('kerze',D.kerze,[-.08,.20]);if(!ohne.includes('papier')){r.papier=D.papier(b,1.0);r.papier.position.set(x-.285,y+.010,z+.045)}return r};
// Kopf zusätzlich drehen (nach schau aufrufen)
export const kopfDazu=(m,x=0,y=0,z=0)=>{for(const [k,f] of [['hals',.35],['kopf',.65]]){const o=m.k[k];if(!o)continue;o.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(x*f,y*f,z*f,'YXZ')));o.updateMatrixWorld(true)}};
// Paarplätze: er bei H, sie bei F
export const SIE=[0,1.25];
