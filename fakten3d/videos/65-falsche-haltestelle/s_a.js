// Bild 1 bis 5 und 26: der Tritt, Uhr und Strauß, die Dame schmunzelt, „Ein bisschen“, der Bus
import {T,V,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,P,mf,S,steh,haengt,mess,geht,sitzt,dameSitzt,mannSitzt,halt,auge,W,DX,MX,MAST,ST} from './ort.js';import {bus} from './bus.js';
export const KA=[[.46,1.24,3.42],[.445,1.18,.95],55],KB=[[.86,1.36,3.42],[.56,1.06,.95],54];
export const TX=.30,TZ=.90,TY=.62;   // Standplatz und Blickrichtung beim Tritt
export const kamA=(b,t,k=KA,o={})=>{b.kamera(k[0],k[1],k[2],{t,wackeln:.0012,...o});b.cam.updateMatrixWorld(true)};
// Tritt: q = Zeit bis zum Aufprall (0 = Schuhspitze trifft die linke Eimerwand). Er steht links neben dem Eimer (KX,KZ,KY), tritt zur Seite und fällt danach einen Schritt nach vorn auf seinen Platz (TX,TZ,TY)
export const KX=-.06,KZ=.98,KY=1.22;
const platzFuss=(x,z,y,s)=>V(x+cos(y)*.112*s,0,z-sin(y)*.112*s);
export function tritt(m,q,t){const aus=s1(q,-.66,-.30)*(1-s1(q,-.26,-.04)),vor=s1(q,-.26,-.04)*(1-s1(q,.16,.50)),sch=s1(q,.16,.62),st=s1(q,.62,.86);
  steh(m,lerp(KX,TX,sch),lerp(KZ,TZ,sch),lerp(KY,TY,s1(q,.18,.74)),t,{beugen:.22+.10*aus-.36*vor-.13*s1(q,.5,.8),kopf:[-.15+.12*vor,0,0],drehen:-.42-.14*aus+.02*vor,neigen:-.03*vor,tief:.02+.03*aus+.03*vor+.03*s1(q,.25,.45)*(1-s1(q,.5,.8)),versatz:[0,0,.05*vor-.03*aus]});
  // rechter Fuß: ausholen, auf die Eimerwand, mit dem kippenden Eimer mitschieben, vorn aufsetzen
  const R0=platzFuss(KX,KZ,KY,-1),A=V(KX-.42,.30,KZ+.10),Z=V(.485,.70,1.175),Z2=V(.590,.745,1.185),E=platzFuss(TX,TZ,TY,-1),u=s1(q,-.66,-.30),v=clamp((q+.26)/.26),h=clamp(q/.11),w=clamp((q-.14)/.36);let p=R0.clone().lerp(A,u);
  const bez=(a,c,e,k)=>a.clone().multiplyScalar((1-k)**2).addScaledVector(c,2*k*(1-k)).addScaledVector(e,k*k);if(v>0)p=bez(A,V(.02,.18,KZ+.20),Z,v);if(h>0)p=Z.clone().lerp(Z2,1-(1-h)**2);if(w>0)p=bez(Z2,V(.40,.46,1.20),E,w*w*(3-2*w)*.6+.4*w);
  m.fuss('r',p,{spitze:.95*aus-.42*v*(1-s1(w,.1,.9)),drehung:-.02});
  const l0=platzFuss(KX,KZ,KY,1),l1=platzFuss(TX,TZ,TY,1),l=l0.lerp(l1,st);l.y=.07*sin(PI*st);m.fuss('l',l,{drehung:.2,spitze:.5*s1(q,.36,.62)*(1-st)});return{aus,vor}}
// Arme und Krawatte dazu, in Bild 1 und im Schlussbild gleich
export function trittArm(M,st,q,hu=0){const k=s1(q,.22,.70),n=q<0?0:q;halt(M,'l',st,[lerp(.24,.30,k),lerp(1.46,1.16,k)+.07*sin(q*16)*exp(-n*4)*s1(q,-.3,0)-.06*hu,lerp(.34,.32,k)],[.12+.1*sin(q*14)*exp(-n*4)*s1(q,-.3,0),1,.30+.5*hu],{})}
export const trittFaust=(M,q)=>{const v=s1(q,-.20,-.02)*(1-s1(q,.16,.55));frei(M,'r',[.36+.08*v,1.02+.10*v,.16-.26*v],[.1,.25,1],[-.95,.1,.1],[.7,-.7,-.7],.92,{dau:.8})};
export const trittSchlips=(M,q)=>{const n=Math.max(0,q),w=.42*s1(q,-.24,-.05)*(1-s1(q,.20,.42));M.schlips(w,.14*sin(n*13)*exp(-n*3)*s1(w,.1,.3))};
// lose Blütenblätter: vom Strauß weg, Wurf mit Luftwiderstand
export const flug=(b,n,wo,T0,{v=1.7,saat=5,boden=.012}={})=>D.losBlatt(b,n,(i,t)=>{const z=t-T0-.04*zufall(i,saat+9);if(z<0)return null;const p=wo(),a=zufall(i,saat)*2*PI,h=v*(.5+.8*zufall(i,saat+1)),vx=abs(cos(a))*h*.8+.15,vz=abs(sin(a))*h*.7+.15,vy=1.0+1.5*zufall(i,saat+2),k=1.9,e=(1-exp(-k*z))/k,fall=.62*z+(vy+.62)*0,y=p.y+(vy+.62)*e-.62*z;const T1=y<boden;if(T1)return{p:[p.x+vx*e,boden,p.z+vz*e],r:[-PI/2,0,a]};return{p:[p.x+vx*e+.03*sin(z*7+i),y,p.z+vz*e],r:[z*7*(1+zufall(i,saat+4))+i,z*5+i,i*2]}},{s:.055});
export function anfang(b,{frisch=false,tz=0}={}){const r=P.platz(b,{vorn:1,fallOpt:{z:[-1.3,1.4]},mastOpt:{kehrt:1}}),M=L.mann(b),A=L.dame(b,frisch?{blume:.55}:{}),st=D.strauss(b,{k:frisch?0:.06}),ta=D.tasche(b,{zeichen:!!tz});return{r,M,A,st,ta}}
const tritt1=S('01_tritt',null,b=>{const {r,M,A,st,ta}=anfang(b),W0=b.worte(0),W1=b.worte(1),Tk=b.zeit(1,'kein'),h=hook(b,'HEUTE IST\nHOCHZEITSTAG!',{oben:.092,bis:1.60,breite:.60,seite:-.172,akzent:'hochzeitstag'}),Q0=.07;const P0=V(.42,1.62,.90);const fl=flug(b,16,()=>P0,Q0,{});
  M.updateMatrixWorld(true);
  return t=>{const q=t-Q0;r.tick(t);r.M.schlag(q,1,1,.46);tritt(M,q,t);trittSchlips(M,q);
    const hu=s1(t,1.0,1.12)*(1-s1(t,1.22,1.5)),arm=s1(t,Tk-.16,Tk+.12);trittArm(M,st,q,hu);
    const faust=()=>trittFaust(M,q),zeig=()=>{const X=M._p(-1.0,1.56,.62);strecken(M,'r',X,{st:.95,f:.10,je:{spreiz:.35,dau:.2},fl:V(0,-.5,.85),ell:V(-.2,-1,-.2)})};armMisch(M,'r',faust,zeig,arm);
    M.schauFolge(t,[[0,V(.40,1.34,3.3),.98],[1.75,V(-1.6,1.5,4.4),.98,.28],[Tk+.55,V(.30,1.36,3.3),.98,.3]]);mf(M,t,[[0,'zorn',1.25],[Tk-.05,'empoert',1.15,.2]]);M.reden(t,{worte:[...W0,...W1],staerke:1.1});
    dameSitzt(A,ta,t);A.schauFolge(t,[[0,V(.5,1.3,1.2),.9],[1.3,V(.2,1.6,1.1),.9,.35]]);mf(A,t,[[0,'normal',1],[.35,'braue',1,.35]]);
    kamBahn(b,t,[[.42,...KA],[1.5,...KB],[2.95,[.84,1.37,3.36],[.55,1.07,.95],54]],{t,wackeln:.0012});b.fokus(auge(M),{blende:.0035});h(t);mess(b,r.M.zeichen,t,'01 Eimer');fl.setze(t)}});
// ---------- Bild 2: Uhr, Strauß, Hochzeitstag
const uhr=S('02_uhr',2,b=>{const {r,M,A,st,ta}=anfang(b),Tf=b.zeit(2,'Frau'),Tw=b.zeit(2,'wartet'),Th=b.zeit(3,'Hochzeitstag'),W=[...b.worte(2),...b.worte(3).slice(0,4)];
  return t=>{r.tick(t+2.9);steh(M,TX,TZ,.10+.12*s1(t,Th,Th+.4),t+2.9,{beugen:.05+.03*s1(t,Th,Th+.3),drehen:-.04,kopf:[.05*sin(t*5),0,0]});M.schlips(.06+.02*sin(t*3),.05*sin(t*4)*exp(-t));
    const u=s1(t,Tw-.22,Tw+.12),we=s1(t,Th-.1,Th+.3);const Hp=[lerp(lerp(.07,.24,u),.15,we),lerp(lerp(1.27,1.47,u),1.36,we),lerp(lerp(.33,.36,u),.36,we)],Ax=[lerp(.85,.16,u),lerp(.62,1,u),lerp(.30,.12,u)];
    halt(M,'l',st,Hp,Ax,{fl:[lerp(-.35,-.8,u),lerp(-.55,0,u),lerp(.75,.6,u)],ell:[.9,-.75,.1]});M.updateMatrixWorld(true);
    // rechte Kuppe tippt auf das Zifferblatt
    const w=M.k.ha_l.getWorldPosition(V()),e=M.k.ua_l.getWorldPosition(V()),no=M.handpunkt('l',0,-.05).sub(M.handpunkt('l',0,0)).normalize(),tip=.03*abs(sin((t-.05)*PI*2/.36));const Zp=w.clone().lerp(e,.16).addScaledVector(no,.034+tip);
    const tippt=()=>kuppe(M,'r',Zp,{finger:M._r_(.62,-.45,.30).normalize(),flaeche:M._r_(.25,-.55,-.8).normalize(),ellbogen:M._r_(-.95,-.45,.1)},{}),runter=()=>haengt(M,'r',{ab:.18}),brust=()=>flach(M,'r',M._p(.035,1.36,.150),{finger:M._r_(.80,.42,.10),flaeche:M._r_(.1,0,-1),ellbogen:M._r_(-.85,-.6,.1)},.12);
    const a=1-s1(t,Tw-.20,Tw+.10);if(a>0||1)armMisch(M,'r',runter,tippt,a);else armMisch(M,'r',runter,brust,s1(t,Th-.25,Th+.15));
    M.schauFolge(t,[[0,w.clone(),.8],[Tw-.28,V(.2,1.6,3.6),.9,.22],[b.zeit(3)-.02,V(-.3,1.55,3.6),.9,.3],[Th-.05,st.localToWorld(V(0,.26,0)),.7,.3],[Th+.62,V(.15,1.58,3.6),.95,.25]]);mf(M,t,[[0,'empoert',1],[Tw-.1,'wut',.8,.2],[Th-.12,'weich',1.1,.3],[Th+.70,'trotz',1.15,.25]]);M.reden(t,{worte:W});
    dameSitzt(A,ta,t+2.9);A.schau(V(.3,1.6,1.0),.85);mf(A,t+3,[[0,'ruhig',1]]);
    kamBahn(b,t,[[0,[.20,1.54,2.85],[.42,1.42,.98],36],[3.1,[.26,1.57,2.55],[.43,1.47,.98],36]],{t:t+3});b.fokus(auge(M),{blende:.006})}});
// ---------- Bild 3: die Dame schmunzelt
const schmunzelt=S('03_schmunzelt',3,b=>{const {r,M,A,st,ta}=anfang(b,{tz:1}),Ts=b.zeit(3,'schmunzelt');const bl=D.losBlatt(b,1,(i,t)=>{const a=ta.localToWorld(V(.05,D.TA.h-.004,.040)),z=t-.95;if(z<0)return{p:a.toArray(),r:[-1.3,.2,.6]};const e=(1-exp(-2.2*z))/2.2;return{p:[a.x+.35*e+.02*sin(z*8),Math.max(.012,a.y+.9*e-.55*z),a.z+.75*e],r:[-1.3+z*6,z*4,.6]}},{s:.06});
  return t=>{r.tick(t+6);steh(M,TX+.06,TZ+.05,.35,t+6,{beugen:.05});M.schlips(.05);halt(M,'l',st,[.30,1.05,.26],[.1,1,.25]);frei(M,'r',[.27,.86,.10],[.05,-1,.2],[-1,0,.1],[.5,-.4,-.8],.9,{dau:.8});M.schau(V(2,1.5,4),.7);mf(M,t,[[0,'trotz',1]]);
    dameSitzt(A,ta,t+6,{links:false});const X=lerp(-.02,.16,s1(t,.70,1.02)),hebt=.035*(1-s1(t,.45,.65))+.05*s1(t,1.0,1.25);const wi=()=>flach(A,'l',ta.localToWorld(V(X,D.TA.h+.010+hebt,.030)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(.12,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.22,{dau:.2}),ru=()=>dameSitzt(A,ta,t+6,{rechts:true});
    const u=s1(t,1.25,1.65);if(u<1)armMisch(A,'l',wi,()=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25}),u);else ru();
    A.schauFolge(t,[[0,ta.localToWorld(V(.05,.30,.05)),.75],[1.12,M.k.kopf.getWorldPosition(V()).add(V(0,.05,0)),.85,.4]]);mf(A,t,[[0,'ruhig',1],[Ts-.05,'schmunzelt',1.1,.4]]);
    kamBahn(b,t,[[0,[-.16,1.22,2.30],[-.36,.80,.0],44],[2.3,[-.26,1.18,2.05],[-.40,.80,.0],43]],{t:t+6});const f=s1(t,.08,.42);b.fokus(mix(M.k.ha_r.getWorldPosition(V()),auge(A),f),{blende:.012});bl.setze(t);mess(b,ta.zeichen,t,'03 Tasche')}},'Neben');
// ---------- Bild 4: „Finden Sie das lustig?“ – „Ein bisschen“
const bisschen=S('04_bisschen',4,b=>{const r=P.platz(b,{weite:7.5}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.15}),ta=D.tasche(b,{zeichen:false}),W=b.worte(4),n1=W.findIndex(w=>/ein/i.test(w.w??w.wort??w[0]??'')&&true),T1=b.zeit(4,'Ein')-.05;const Wm=W.slice(0,4),Wd=W.slice(4,6);
  return t=>{r.tick(t+8);const v=s1(t,.0,.42),z=t>T1;const u=v*(1-.35*s1(t,T1+.5,T1+1.1));steh(M,.12,.98,-2.62,t+8,{beugen:.10+.62*u,tief:.02+.02*u,kopf:[-.30*u,0,0]});M.schlips(.75*u+.10*sin(t*6)*exp(-t*1.4),.16*sin(t*5.2)*exp(-t*1.1));
    // Strauß hinter dem Rücken
    halt(M,'l',st,[.22,1.06,-.13],[.35,1,-.35],{fl:[-.8,.1,.55],ell:[.9,-.3,-.6]});{const kn=M.k.us_r.getWorldPosition(V()).lerp(M.k.os_r.getWorldPosition(V()),.58).add(M._r_(-.02,.0,.095));const sr=M.k.oa_r.getWorldPosition(V()),dk=kn.distanceTo(sr);if(dk>.50)kn.sub(sr).multiplyScalar(.50/dk).add(sr);armMisch(M,'r',()=>haengt(M,'r'),()=>flach(M,'r',kn,{finger:M._r_(.35,-.75,.45),flaeche:M._r_(.0,-.35,-1),ellbogen:M._r_(-.9,.1,.1)},.3),u)}
    dameSitzt(A,ta,t+8,{links:!z});M.schau(auge(A),.9);mf(M,t,[[0,'empoert',1.15],[T1+.1,'trotz',1]]);M.reden(t,{worte:Wm});A.schau(auge(M),.88);
    if(z){const y=s1(t,T1+.02,T1+.32);armMisch(A,'l',()=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25}),()=>spalt(A,.32+.03*sin(t*5)),y)}
    mf(A,t,[[0,'schmunzelt',.8],[T1-.05,'schalk',1.15,.25]]);A.reden(t,{worte:Wd,staerke:.8});
    if(!z){kamBahn(b,t,[[0,[-1.12,1.44,-.52],[.0,1.36,.66],42],[1.6,[-1.06,1.46,-.45],[-.02,1.38,.64],40]],{t:t+8});b.fokus(auge(M),{blende:.007})}else{const k=t-T1;kamBahn(b,k,[[0,[-.84,1.34,1.66],[-.37,1.19,.05],33],[1.6,[-.80,1.33,1.56],[-.38,1.20,.05],32]],{t:t+8});b.fokus(auge(A),{blende:.007})}}});
// Daumen und Zeigefinger zeigen einen kleinen Spalt
export function spalt(A,h=.32){frei(A,'l',[.205,1.235+.004*h,.285],[-.35,.80,.35],[-1,-.15,.10],[.85,-.85,-.1],.6,{zei:.46,mit:.92,rin:.95,kle:.95,dau:.30})}
// ---------- Bild 5: Da! Ein Bus!
export const BUSZ=3.78,busX=T=>-12.5*(T-15.10);
export const busAn=(B,x)=>{B.position.set(x,ST,BUSZ);B.rotation.set(0,-PI/2,0);B.rad(-x/.47,0);B.updateMatrixWorld(true)};
const bus5=S('05_bus',5,b=>{const r=P.platz(b,{weite:8,mastOpt:{kehrt:1,zeichen:false}}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.2}),ta=D.tasche(b,{zeichen:false}),B=bus(b),T1=b.zeit(7)-.05,Ta=b.zeit(7,'Arm'),Th=b.zeit(7,'hoch');
  return t=>{r.tick(t+11);const z=t>T1;busAn(B,busX(11.39+t));dameSitzt(A,ta,t+11);A.schau(z?V(.2,1.5,2):V(30,1.5,3),.8);mf(A,t,[[0,'ruhig',1]]);
    if(!z){steh(M,-.15,1.30,lerp(.5,1.25,s1(t,.0,.45)),t+11,{beugen:.06,neigen:-.04});halt(M,'l',st,[.26,1.10,.30],[.1,1,.3]);haengt(M,'r');M.schau(V(40,1.7,3.8),.95);mf(M,t,[[0,'hofft',1]]);kamBahn(b,t,[[0,[-1.55,1.66,1.95],[6,1.50,2.55],34],[1.7,[-1.42,1.66,2.05],[8,1.40,3.05],27]],{t:t+11});b.fokus(mix(auge(M),B.position.clone().add(V(-5,1.4,0)),s1(t,.25,.7)),{blende:.006});return}
    const k=t-T1;steh(M,.02,1.62,.18,t+11,{beugen:.02-.03*s1(k,.1,.5),kopf:[-.05,0,0]});M.schlips(.02);const ar=s1(t,Ta-.05,Th+.10);
    armMisch(M,'l',()=>halt(M,'l',st,[.29,1.06,.28],[.15,1,.25]),()=>halt(M,'l',st,[.34,1.92,.16],[.10,1,.10],{fl:[-.9,0,.35],ell:[1,-.3,0]}),ar);const G=M._p.bind(M);
    const kno=()=>{const Z=M.localToWorld(V(-.004,1.487,.128)).add(M._r_(0,0,.014+0));kneif(M,'r',Z,{finger:M._r_(.62,.62,-.15),flaeche:M._r_(.45,-.1,-.85),ellbogen:M._r_(-.85,-.8,.1)},{})},sch=()=>{const Z=mund(M).add(achsen(M).auf.multiplyScalar(.020)).add(M._r_(-.030*sin((k-.52)*9)*1,0,.022));kuppe(M,'r',Z,{finger:M._r_(.45,.86,.05),flaeche:M._r_(.3,-.1,-.95),ellbogen:M._r_(-.85,-.85,.1)},{zei:.12,mit:.30})};
    M.schau(V(14,1.7,3.9),.72);mf(M,t,[[0,'hofft',1],[T1+.02,'stolz',1.1,.2],[Ta,'hofft',1.1,.25]]);
    const a1=s1(k,0,.10),a2=s1(k,.42,.60),a3=s1(k,.88,1.05);if(a2<=0)armMisch(M,'r',()=>haengt(M,'r'),kno,Math.max(a1,.0));else if(a3<=0)armMisch(M,'r',kno,sch,a2);else armMisch(M,'r',sch,()=>haengt(M,'r'),a3);
    kamBahn(b,k,[[0,[-.25,1.52,3.95],[.03,1.52,1.7],33],[.55,[-.25,1.52,3.95],[.03,1.52,1.7],33],[1.35,[-.28,1.50,4.05],[.05,1.60,1.7],38]],{t:t+11});b.fokus(auge(M),{blende:.006})}});
export default {tritt1,uhr,schmunzelt,bisschen,bus5};
