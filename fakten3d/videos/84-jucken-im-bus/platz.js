// Gemeinsames: Kürzel, Haltungen, feste Bewegungen
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg,hook,L,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const wo=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=0,...r}=op;wo(m,x,z,yaw,y);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
export const geh=(m,x,z,yaw,s,op={})=>{wo(m,x,z,yaw,op.y||0);const laenge=op.laenge||.62;m.gehen(m.gehPhase(s,{laenge})+(op.ph||0),{laenge,rennen:op.rennen||0,beugen:op.beugen??.04});m.updateMatrixWorld(true)};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const mess=(b,o,t,n)=>{if(!globalThis.MESS84&&!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const hz=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
export const schnitt=(b,t,L_)=>{let i=0;while(i+1<L_.length&&t>=L_[i+1][0])i++;kamBahn(b,t,L_[i][1]);return i};
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const pf=(o,p)=>o.localToWorld(p.isVector3?p.clone():V(...p));
export const legM=(g,P,x,y)=>{const X=x.clone().normalize(),Yy=y.clone().addScaledVector(X,-y.dot(X)).normalize(),Z=X.clone().cross(Yy);g.position.copy(P);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Yy,Z));g.updateMatrixWorld(true);return g};
// ---------- Film 84
import * as D from './dinge.js';import {bus,SITZ,RX,RZ,LZ,LY,ST,FA,TU,PL,B1,LOOP} from './bus.js';import {punkt,amGlied,kratz,takt} from './kratz.js';import {quat} from './spiel.js';
export {D,bus,SITZ,RX,RZ,LZ,LY,ST,FA,TU,PL,B1,LOOP,punkt,amGlied,kratz,takt,quat};
export const O=V(0,1,0),VF=6.4;// Fahrgeschwindigkeit m/s
// Filmzeit der Szene: t + b0
export const film0=b=>.12-b.zeit(0);
export const sitzt=(m,x,z,t,{y=0,yaw=0,hoehe=SITZ,...op}={})=>{wo(m,x,z,yaw,y);m.sitzen(t,hoehe,op);m.updateMatrixWorld(true)};
// Plätze der Gäste
export const PZ={dame:[RX[0],RZ[0]],schueler:[RX[0]-.03,RZ[1]],ehfrau:[RX[0],RZ[2]],ehmann:[RX[1],RZ[2]],baecker:[.90,LZ],brezel:[0,LZ]};
const re=/rolli|haut|koerper|hals/i;
// Ben an der Stange: Nacken liegt wirklich an, Füße stehen fest. h = Knie −1…1, mitte = mittlere Tiefe
export const NACK=(m,hoch=.004)=>{const h=m._r('hals');return punkt(m,[0,h.y+hoch,h.z-.09],/rolli/,[0,0,-1])};
const RUE=[1.42,1.35,1.26,1.16];
export function anStange(m,t,h,{tief=.085,hub=.045,yaw=-.16,beugen=-.27,hals=-.24,kopf=[.06,.10,.10],neig=0,fuesse=[.13,.115,-.125,.17],seit=0,drehen=0}={}){const op={tief:tief+hub*h,beugen,neigen:neig,drehen,kopf,becken:[-.03,0,0]};wo(m,ST.x+seit,ST.z+.12,yaw);m.stehen(0,op);m.k.hals.rotation.x+=hals;m.k.hals2.rotation.x+=hals*.3;m.updateMatrixWorld(true);
  for(let i=0;i<2;i++){const n=NACK(m),R=[n,...RUE.map(y=>punkt(m,[0,y,-.2],/rolli/,[0,0,-1]))];const z=Math.min(...R.map(r=>r.P.z));if(globalThis.RUECK&&i===1)console.log('NACKEN Abstand mm',((n.P.z-z)*1000).toFixed(1));m.position.add(V(ST.x-n.P.x,0,ST.z+ST.r-.002-z));m.updateMatrixWorld(true)}
  const [ax,az,cx,cz]=fuesse;m.fuss('l',V(ST.x+ax,0,ST.z+.16+az),{drehung:.22});m.fuss('r',V(ST.x+cx,0,ST.z+.16+cz),{drehung:.18});m.updateMatrixWorld(true)}
// lockere Pfoten vor der Brust wie ein Bär
export const pfoten=(m,t,h,k=1)=>{for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.165+.010*h*s,1.205+.024*h,.215],[-.42,-.42,.62],[-.20,-.85,-.45],[.70,-.85,-.30],.74+.08*sin(t*9+s),{zei:.66,mit:.74,rin:.80,kle:.84,dau:.40})};
// Rucksack auf dem Schoß, linker Arm darum
export const ruckSchoss=(m,g,{arm=true,rechts=false}={})=>{const k=1/m.scale.y,P=m._p(0,(SITZ+.115)*k,.255*k);legM(g,P,m._r_(1,0,0),m._r_(0,1,-.10));const f=(n,s)=>flach(m,n,g.localToWorld(V(s*.150,.315,.030)),{finger:m._r_(-s*.45,-.15,.85),flaeche:m._r_(-s*.55,-.80,0),ellbogen:m._r_(s*.8,-.9,-.3)},.38,{dau:.2});if(arm)f('l',1);if(rechts)f('r',-1)};
export const ruhig=(m,n,{x=.115,z=.30,dy=0}={})=>{const s=n==='l'?1:-1,k=1/m.scale.y;m.hand(n,m._p(s*x,(SITZ+.075+dy)*k+.10,z+dy*.2),{finger:m._r_(-.25*s,-.25,1),flaeche:m._r_(0,-1,0),ellbogen:m._r_(s*.7,-.7,-.4)});m.finger(n,.2)};

// feste Haltung einer Hand auf eigenem Schoß und Kratzen am Glied
export const armP=(m,n,u=.5,d=[0,1,.3],re=/mantel|jacke|pullover|hemd|rolli|hoodie|latz/)=>{const k=amGlied(m,'ua_'+n,'ha_'+n,u,d,re),a=m.k['ua_'+n].getWorldPosition(V()),e=m.k['ha_'+n].getWorldPosition(V());return{...k,fi:e.sub(a).normalize()}};
export const kinnweg=(m,n)=>m._r_(n==='l'?1:-1,-.5,-.2);
export const sd=(t,a,d)=>stufe(a,a+d,t);// weicher Übergang ab a, Dauer d

// Punkt am Kopf in Weltkoordinaten: seitlich, hoch, vor (Kopfachsen)
export const amKopf=(m,x,y,z)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion());return m.k.kopf.getWorldPosition(V()).add(V(x,y,z).multiplyScalar(m.scale.x).applyQuaternion(q))};
