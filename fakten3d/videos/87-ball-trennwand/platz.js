// Gemeinsames: Kürzel, Haltungen, feste Bewegungen
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,stoffpunkt} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as BA from './ball.js';import * as R from './raum.js';import {maschine,HEB,KNAUF} from './maschine.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,hook,L,D,BA,R,maschine,HEB,KNAUF,marke,markePixel};
export const {mf}=L,{raum,ST,SH,FR,TI,WX,WZ,WA,WH,ZH,STAENDER}=R,{bahn,flug,ball,RB,landung,abwuerfe,DAUER,START,FANG}=BA;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{if(m.uSitz)m.uSitz.value=0;wo(m,x,z,yaw,op.y||0);m.stehen(t,op);m.updateMatrixWorld(true)};
// Arun auf seinem Stuhl; dx/dy = verrutscht, h = Höhe über dem Sitz (Sprung). fuesse: [z, Spreizung]
export const sitz=(m,t,{x=0,dz=0,y=0,yaw=.22,fz=.44,fs=.075,rolle=0,fuss,...op}={})=>{if(m.uSitz)m.uSitz.value=1;wo(m,ST[0]+x+sin(rolle)*SH,ST[2]+.02+dz,yaw,y+(1-cos(rolle))*SH);if(rolle){m.rotation.z=rolle;m.updateMatrixWorld(true)}m.sitzen(t,SH+.005,op);for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(...(fuss?fuss(n,s):[s*fs,0,fz])),{knie:m._p(s*(fs+.012),1,.9)});m.updateMatrixWorld(true)};
export const frauSitz=(m,t,op={})=>{wo(m,FR[0],FR[2]-.03,PI);m.hand=()=>m;m.sitzen(t,SH+.005,op);delete m.hand;for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.075,0,.40),{knie:m._p(s*.09,1,.9)});m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09,0));
export const setz=(g,p,ry=0,s=1)=>{g.position.set(...p);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
// Ball beidhändig: Handflächen seitlich an der Kugel. P Mitte, w Drehung des Handpaars um x
export const beide=(m,P,{r=RB,w=.35,auf=.0,f=.30,naeher=0}={})=>{for(const [n,s] of [['l',1],['r',-1]]){const fl=m._r_(-s*.92,-.05,.36).normalize();flach(m,n,P.clone().addScaledVector(fl,-(r-naeher)),{finger:m._r_(-s*.22,.80*cos(w),.80*sin(w)+.25),flaeche:fl,ellbogen:m._r_(s*.80,-.85,-.15)},f,{spreiz:.45,dau:.18},.075,.014)}};
// Ball in einer Hand von unten/hinten
export const eine=(m,n,P,fl,fi,ell,r=RB,f=.34)=>{const q=fl.clone().normalize();flach(m,n,P.clone().addScaledVector(q,-r),{finger:fi,flaeche:q,ellbogen:ell},f,{spreiz:.5,dau:.2},.078,.014)};
// Hände der Frau: offen und leer auf der Zeitung, wartend
export const leereHaende=(f,t)=>{for(const [n,s] of [['l',1],['r',-1]]){f.hand(n,f._p(s*.125+.115,1.150+.004*sin(t*1.6+s),.315),{finger:f._r_(-s*.12+.05,.40,.90),flaeche:f._r_(-s*.42,.80,-.36),ellbogen:f._r_(s*.8,-.7,-.25)});f.finger(n,.20,{spreiz:.45,dau:.08,kle:.28,rin:.25})}};
// Frau mit Zeitung auf den Knien (Bilder 1, 18, 24): eine einzige Haltung
export const KH1=[[-.05,1.42,3.02],[.42,.65,-.65],62];
export const frauWartet=(b,f,z,t,op={})=>{frauSitz(f,t,{beugen:.06,kopf:[.04,0,0],...op});z.position.copy(f._p(0,.665,.27));z.quaternion.copy(f.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-1.22,0,0)));z.knick(.05);leereHaende(f,t)};
// Szenenbühne
export const zimmer=(b,o={})=>{const O=raum(b,o),a=o.ohneArun?null:L.arun(b),bl=ball(b);const w={O,a,bl};b.arun=a;if(o.frau){w.f=L.frau(b);w.z=D.zeitung(b)}if(o.kiste)w.k=setz(D.kiste(b),[TI[0],TI[1],TI[2]],-.12);if(o.schirm==='staender'){w.s=D.schirm(b);w.s.setze({o:.02});D.richte(w.s,V(STAENDER[0]-.03,.76,STAENDER[2]-.02),V(.10,-1,.02),2.2)}if(o.schirm==='wand'){w.s=D.schirm(b);w.s.kaputt();D.richte(w.s,V(.72,.96,-.32),V(.075,-1,.04),.6)}if(o.schirm==='fluegel'){w.s=D.schirm(b);w.s.kaputt();D.richte(w.s,V(-1.40,.955,.235),V(.03,-1,.10),.6)}if(o.dose){w.d=D.dose(b);if(o.dose==='zu')setz(w.d,[.52,0,-1.0],.35);else{setz(w.d,[.36,0,-.04],.3);w.d.auf(1.9);const s=D.salat(b);s.position.set(.36,.018,-.04)}}return w};

// Arme verschränkt (sitzend oder stehend); h = Höhe des Unterarms
export const verschraenkt=(m,h=.93,z=.25)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.050:.055),h+(o?.045:-.02),z+(o?.050:-.02)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}};
// Hände auf den Knien
export const knie=(m,n)=>{const s=n==='l'?1:-1;flach(m,n,m._p(s*.105,SH+.17,.33),{finger:m._r_(0,-.2,1),flaeche:m._r_(0,-1,0),ellbogen:m._r_(s*.9,-.3,-.3)},.2)};
// Trippeln auf den Zehenspitzen: x-Bahn als Funktion, p = Schrittphase
export const trippel=(m,x,z,yaw,t,p,op={})=>{if(m.uSitz)m.uSitz.value=0;wo(m,x,z,yaw,0);m.stehen(t,{tief:-.055+.012*abs(sin(p*PI)),...op});for(const [n,s] of [['l',1],['r',-1]]){const h=Math.max(0,sin(p*PI+(s>0?0:PI)));m.fuss(n,m._p(s*.095,.0+.045*h,s*.01),{spitze:.62})}m.updateMatrixWorld(true)};

// Frau hält die Zeitung hoch; u 0 = vor dem Gesicht … 1 = gesunken
export const frauLiest=(f,z,t,u,op={})=>{frauSitz(f,t,{beugen:.04,kopf:[.10*(1-u),0,0],...op});const y=lerp(1.135,.955,u);z.position.copy(f._p(0,y,lerp(.31,.29,u)));z.quaternion.copy(f.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(lerp(.10,.34,u),PI,0)));z.knick(-.26);for(const [n,s] of [['l',1],['r',-1]]){const h=z.h[s>0?0:1],K=h.localToWorld(V((s>0?-1:1)*(D.ZB-.012),-.055,0));kneif(f,n,K,{finger:f._r_(-s*.70,.45,.45),flaeche:f._r_(-s*.55,.05,-.80),ellbogen:f._r_(s*.8,-.75,-.1)},{zei:.36,dau:.4})}};
