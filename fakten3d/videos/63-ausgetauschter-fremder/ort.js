// Gemeinsames für alle Szenen: Bausteine weiterreichen, Türzug, Bank, Gustav und Mila stellen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,drehY,mix,strecken,weg} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './platz.js';
import {marke,aufGeo,markePixel} from '../../engine/marke.js';
export {kurve,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,drehY,mix,strecken,weg,hook,L,D,P,marke,aufGeo,markePixel};
export const {mf}=L,{TW,TB,TD}=D;
export const S=(name,satz,bau,wort,nr,versatz)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const GX=.03,GUX=.10,GZ=.72,SX=.17,SZ=-1.0;      // Platz von Gustav/Mila und vom Fremden
export const KA=[V(.62,1.68,2.25),V(-.10,1.50,-.52),45];
export const kamA=(b,t,o={})=>{b.kamera(KA[0].toArray(),KA[1].toArray(),KA[2],{t,wackeln:.0015,...o});b.cam.updateMatrixWorld(true)};
export const yawZu=(x,z,zx,zz)=>Math.atan2(zx-x,zz-z);
export const steh=(m,x,z,yaw,t,op={},y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,.0);
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// ---------- Türzug: q = innere Zeit. E(q) = Vorderkante (x). Die Tür zieht von rechts nach links
export const TZ=.06,TY=.11,EK=[[-.5,1.75],[0,.98],[.45,.44],[.95,-.21],[2.25,-.83],[2.7,-1.26],[3.6,-2.35],[5.2,-4.4]];
// stückweise kubisch (monoton), damit das Tempo weich bleibt
export const E=q=>{const K=EK;if(q<=K[0][0])return K[0][1]-(q-K[0][0])*1.6;const n=K.length;if(q>=K[n-1][0])return K[n-1][1]-(q-K[n-1][0])*1.28;const st=i=>(K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]),m=i=>i<=0?st(0):i>=n-1?st(n-2):2*st(i-1)*st(i)/(st(i-1)+st(i));let i=0;while(q>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(q-K[i][0])/h,a=m(i)*h,b=m(i+1)*h,u2=u*u,u3=u2*u;return K[i][1]*(2*u3-3*u2+1)+a*(u3-2*u2+u)+K[i+1][1]*(-2*u3+3*u2)+b*(u3-u2)};
const HINTEN=-.34;
// Träger setzen: Gang nach -x, Füße rutschen nicht. s = Weg
export const geht=(m,x,z,yaw,s,{laenge=.52,beugen=.05,ph0=0}={})=>{m.position.set(x,0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.gehen(ph0+m.gehPhase(s,{laenge}),{laenge,beugen});m.updateMatrixWorld(true)};
// Hand um eine senkrechte Kante: die Handfläche liegt an der Kante, die Finger greifen um sie herum
export function kante(m,n,P_,fl,fi,ell,f=.62){const h=P_.clone(),p=fl.clone().normalize(),g=fi.clone().normalize();for(let i=0;i<4;i++){m.hand(n,h,{finger:g,flaeche:p,ellbogen:ell});m.finger(n,f,{dau:.35,spreiz:.06});m.updateMatrixWorld(true);if(i<3)h.add(P_.clone().sub(m.handpunkt(n,.062,.020)))}}
export function tuerZug(b,o={}){const t=D.tuer(b,o),A=L.traeger1(b,o.a||{}),C=L.traeger2(b,o.c||{});
  const f=(q,{blick,mimik,x=E(q),reden,blick2}={})=>{const s=-x,yaw=-PI/2;const ph=A.gehPhase(s,{laenge:.52});t.setze(x+TW/2,TY+.008*sin(ph*4*PI),TZ,.0,.006*sin(ph*2*PI));
    geht(A,x+.03,HINTEN,yaw+.16,s,{beugen:.10});for(const k of ['bauch2','brust1'])A.k[k].rotateY(.27);A.updateMatrixWorld(true);{const P1=t.kante(-1,1.24);kante(A,'r',P1,V(1,.05,-.10),V(.12,.18,1),A._r_(-.7,-.8,.1));flach(A,'l',t.localToWorld(V(-TW/2+.24,1.04,-TD/2)),{finger:V(.35,.9,.1).normalize(),flaeche:V(0,0,1),ellbogen:A._r_(.5,-.9,-.2)},.08,{spreiz:.25})}
    geht(C,x+TW+.14,HINTEN+.04,yaw+.16,s,{beugen:.08,ph0:.5});for(const k of ['bauch2','brust1'])C.k[k].rotateY(.17);C.updateMatrixWorld(true);{const P2=t.kante(1,1.30);kante(C,'l',P2,V(-1,.05,-.10),V(-.12,.18,1),C._r_(.7,-.8,-.2));flach(C,'r',t.localToWorld(V(TW/2-.045,1.18,-TD/2)),{finger:V(-.35,.9,.1).normalize(),flaeche:V(0,0,1),ellbogen:C._r_(-.6,-.9,-.1)},.08,{spreiz:.25})}
    A.schau(blick||V(x-3,1.5,.4),.75);C.schau(blick2||V(x-3,1.5,-.2),.7);mf(A,q,mimik||[[0,'nett63',.7]]);mf(C,q+2,[[0,'nett63',.5]]);if(reden)A.reden(reden.t,{worte:reden.w})};
  f.t=t;f.A=A;f.C=C;return f}
// Mitläufer hinter der Tür (Fremder), Mitte der Tür
export const mitlauf=(m,q,x=E(q))=>{geht(m,x+.66,HINTEN-.06,-PI/2,-x,{beugen:.10,ph0:.25});m.schau(V(x-3,1.4,-.4),.6)};
// ---------- Bankgast mit Zeitung. t frei, blaettern = 0..1
export function bankgast(b,m,t,z,{blick,mimik,bl=0,dx=0,op={},kratz=0,wink=0}={}){m.position.set(P.BANK.x+dx,P.BANK.y,P.BANK.z+.03);m.rotation.set(0,.10,0);m.updateMatrixWorld(true);m.sitzen(t,P.SITZ,{beugen:.05,...op});m.updateMatrixWorld(true);
  const k=m.scale.y,atm=.004*sin(t*1.9),C=m.localToWorld(V(0,.80/k+atm,.385/k)),X=m._r_(1,0,.0),Y=m._r_(.02*sin(t*.7),.90,.43);z.setze(C,X,Y);z.updateMatrixWorld(true);
  const RL=z.rand(1,.40),RR=z.rand(-1,.40),gr=(n,p)=>{const s=n==='l'?1:-1;kneif(m,n,p,{finger:m._r_(-s*.72,.38,.55),flaeche:m._r_(-s*.55,.10,-.80),ellbogen:m._r_(s*.7,-.9,-.1)},{})};
  gr('l',RL);if(bl>0&&bl<1){const p=z.blaettern(s1(bl,.12,.88)),a=RR,u=bl<.12?s1(bl,0,.12):bl>.88?1-s1(bl,.88,1):1;gr('r',a.lerp(p,u))}else{z.blaettern(0);if(kratz>0){const kn=m.k.us_r.getWorldPosition(V()).add(m._r_(0,.075,.02));const h=RR.clone().lerp(kn.add(m._r_(.018*sin(t*22),0,.02)),kratz);armMisch(m,'r',()=>gr('r',RR),()=>flach(m,'r',h,{finger:m._r_(.2,-.35,.9),flaeche:m._r_(0,-1,-.2),ellbogen:m._r_(-.8,-.5,-.2)},.35),kratz)}else if(wink>0)armMisch(m,'r',()=>gr('r',RR),()=>frei(m,'r',[.27,1.10,.24],[-.05+.42*sin(t*11),1,.08],[0,.05,1],[.8,-.9,-.1],.10,{spreiz:.25}),wink);else gr('r',RR)}
  m.schau(blick||z.localToWorld(V(.06*sin(t*.9),.10+.02*sin(t*1.3),0)),blick?.8:.55);mf(m,t,mimik||[[0,'lies63',1]])}

// ---------- Stadtplan halten: Mitte C in Figurkoordinaten
export function haltPlan(m,p,t,{C=[0,1.06,.325],nei=.62,hand='lr',yaw=0,wack=1,rutsch}={}){const k=m.scale.y,c=m.localToWorld(V(C[0],C[1]/k*(m.o?.groesse?m.o.groesse/1.72:1)*1+.004*sin(t*1.7)*wack,C[2])),X=m._r_(-cos(yaw),.012*sin(t*1.3)*wack,sin(yaw)),Y=m._r_(0,Math.sqrt(1-nei*nei),nei);p.setze(c,X,Y);for(const [n,u,s] of [['l',0,1],['r',1,-1]])if(hand.includes(n))kneif(m,n,p.rand(u===0?.03:.97,.36),{finger:m._r_(-s*.70,.30,.60),flaeche:m._r_(-s*.45,.45,-.75),ellbogen:m._r_(s*.75,-.9,-.1)},{});return c}
// ---------- Fremder am Platz S, Blick zu Gustav/Mila
export const fremd=(m,t,{blick=V(GX,1.62,GZ),mimik=[[0,'fragt63',1]],x=SX,z=SZ,dy=0,op={},schau}={})=>{steh(m,x,z,yawZu(x,z,GX,GZ)+dy,t,{beugen:.04,...op});if(schau)m.schauFolge(t+20,schau.map(([a,...r],i)=>[i?a+20:0,...r]));else m.schau(blick,.8);mf(m,t,mimik)};
// Gustav zeigt nach links zum Brunnen: u = Anteil, wippt = Finger wippt
export function gustavZeigt(G,t,u,{dreh=1.15,wippt=1,blick,hoch=0,rechts=true}={}){const y=yawZu(GX,GZ,SX,SZ);steh(G,GUX,GZ,y+dreh*u,t,{beugen:.03+.03*u,drehen:.10*u,neigen:.02*sin(t*1.1)});haengt(G,'l');const Z=V(-3.2,1.50+hoch+.035*sin(t*5.5)*wippt,1.15);if(u>0){armMisch(G,'l',()=>haengt(G,'l'),()=>{strecken(G,'l',Z,{st:.93,f:.8,je:{zei:.03,mit:.75,rin:.85,kle:.85,dau:.55},fl:V(.1,-1,.1)})},u)}if(rechts)haengt(G,'r',{ab:.20,vor:.05});G.schau(blick||V(-2.6,1.58,2.0),lerp(.7,1,u))}
// Mila auf Gustavs Platz
export function milaSteht(M,t,{dreh=0,op={},huefte=[1,1],breit=.20}={}){steh(M,GX,GZ,yawZu(GX,GZ,SX,SZ)+dreh,t,{tief:.02,...op});for(const [n,s] of [['l',1],['r',-1]])M.fuss(n,M._p(s*breit,0,s*.02),{drehung:.30});for(const [n,s,w] of [['l',1,huefte[0]],['r',-1,huefte[1]]])if(w)armMisch(M,n,()=>haengt(M,n),()=>huefthand(M,n),w)}
export function huefthand(m,n){const s=n==='l'?1:-1,h=m.k.huefte.getWorldPosition(V()),P_=h.clone().add(m._r_(s*.180,.115,.035));flach(m,n,P_,{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s*1,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.22,{dau:.1})}

// ---------- Eisbecher und Löffel in der Hand. p = Mitte des Bechers in Figurkoordinaten (Weltmaß)
export const haltBecher=(m,n,c,C,{auf=V(0,1,0),yaw=0,fl,ell,f=.46}={})=>{const s=n==='l'?1:-1;c.setze(C.clone().addScaledVector(auf,-.045),auf,yaw);umfass(m,n,C.clone().addScaledVector(auf,-.010),{achse:auf,flaeche:fl||m._r_(-s*.55,0,.85),ellbogen:ell||m._r_(s*.8,-.9,-.15)},{r:.0385,f,dau:.42})};
// Mulde an Ziel Z, d = Richtung vom Stiel zur Mulde
export const haltLoeffel=(m,n,g,Z,d,{auf=V(0,1,0),fi,fl,ell,u=.22}={})=>{const s=n==='l'?1:-1,v=d.clone().normalize();g.setze(Z.clone().addScaledVector(v,-D.LL),v,auf);kneif(m,n,g.stiel(u),{finger:fi||v.clone().addScaledVector(V(0,-1,0),.25).normalize(),flaeche:fl||V(0,-.8,0).add(m._r_(-s*.6,0,0)).normalize(),ellbogen:ell||m._r_(s*.8,-.75,-.1)},{})};
// Gustav auf dem Brunnenrand. w = Winkel am Rand (0 = +x, wächst zur Kamera A hin), dreh = Blickrichtung
export const RIM=.985;export const randOrt=w=>V(P.BR.x+cos(w)*RIM,0,P.BR.z+sin(w)*RIM);
export function gustavSitzt(G,t,w,yaw,{op={},haende=true}={}){const p=randOrt(w);G.position.copy(p);G.rotation.set(0,yaw,0);G.updateMatrixWorld(true);G.sitzen(t,.525,{beugen:.06,...op});G.updateMatrixWorld(true);if(haende)for(const [n,s] of [['l',1],['r',-1]]){const kn=G.k['us_'+n].getWorldPosition(V()).lerp(G.k['os_'+n].getWorldPosition(V()),.22);flach(G,n,kn.add(V(0,.088,0)),{finger:G._r_(-s*.15,-.15,1),flaeche:V(0,-1,0),ellbogen:G._r_(s*.8,-.4,-.4)},.25)}}

// ---------- Der Tausch hinter der Tür: X geht mit der Tür weg, Y kommt mit ihr und bleibt an S stehen. q = innere Zeit der Tür
export function tausch(X,Y,q,t,{zx=GX,zz=GZ,opX={},opY={}}={}){const e=E(q),u=s1(-e,.02,.30),w=s1(-e,.52,.82),yS=yawZu(SX,SZ,zx,zz);
  const xs=()=>{steh(X,SX,SZ,yS,t,{beugen:.04,...opX})},xg=()=>geht(X,Math.min(SX,e+.26),SZ+.16*u,-PI/2,-Math.min(SX,e+.26),{beugen:.16});if(u<=0)xs();else if(u>=1)xg();else misch(X,xs,xg,u);
  const x=Math.max(SX,e+.80),yg=()=>geht(Y,x,SZ+.18*(1-w),-PI/2,-x,{beugen:.14}),ys=()=>steh(Y,SX,SZ,yS,t,{beugen:.04,...opY});if(w<=0)yg();else if(w>=1)ys();else misch(Y,yg,ys,w);return{u,w}}

// Fremder mit Helm vor Mila; Mila zeigt mit dem Löffel. Seitlicher Schritt mit beiden Füßen
export function seitschritt(m,x0,x1,z,yaw,t,u,op={}){const x=lerp(x0,x1,u);steh(m,x,z,yaw,t,{tief:.02+.02*sin(PI*u),...op});const s=Math.sign(x1-x0),c=cos(yaw),A=s*c>0?'l':'r';for(const n of ['l','r']){const e=n===A?s1(u,0,.55):s1(u,.45,1),q=n==='l'?1:-1;m.fuss(n,V(lerp(x0,x1,e)+q*.108*c,.055*sin(PI*e),z-q*.108*sin(yaw)),{spitze:.2*sin(PI*e)})}}
