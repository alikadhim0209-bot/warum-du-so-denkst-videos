// Bild 0 bis 3: der verhinderte Biss, das wandernde Sandwich, alle trinken, Pauls Hunger
import {T,V,W,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,mix,strecken,hook,L,D,P,BR,mf,steh,sitzt,haengt,mess,TH,TX,SZ,FASS,Y1,X1,Z1,huefte,auge,aufTisch,br,F,rede,kam,wander,fassEnde,trag,tellerRand,krugHalt,leuteAn,kneipe,HX,HOCH,QY,raus,glock,rutsch} from './ort.js';
const max=Math.max,min=Math.min;
export const HOOK={p:[-.10,1.33,.48],z:[-.035,1.275,-.64],f:44};
const s0=F('0_biss',0,b=>{const r=kneipe(b,{strahl:.6}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'ht'),[te,sa]=wander(b);te.leg(0,TH,-.10);
  return(T_,t)=>{r.tick(t);const weg=s1(T_,.06,.40),zu=T_>.40;
    sitzt(p,[0,SZ+.02],0,t,{beugen:.18-.05*s1(T_,.42,.8),kopf:[-.30+.05*glock(T_-.44,.05),0,.03]});p.schauFolge(T_,[[0,V(-.06,1.16,.6),.30],[.62,V(.62,1.42,-.35),.75,.28]]);
    mf(p,T_,[[0,'beiss',1.15],[.36,'zu',1.1,.06],[.62,'baff',1.0,.18],[1.15,'empoert',.9,.25]]);
    const M=mund(p);const A=M.clone().add(V(.030,-.100,.098)),E=V(.44,1.30,-.20),u=weg;const sp=mix(A,E,u).add(V(0,.05*sin(PI*u),.05*sin(PI*u)));sa.position.copy(sp);sa.quaternion.setFromEuler(new T.Euler(-.22+.3*u,.10-.5*u,.10+.35*sin(PI*u)));sa.dehne(1+.22*sin(PI*clamp(T_/.24)));sa.updateMatrixWorld(true);
    // Pauls Hände: rechte lässt los und bleibt leer in der Luft, linke am Tisch
    const HR=()=>fassEnde(p,'r',sa,-1,{ell:p._r_(-.8,-.8,-.1)});const LEER=()=>frei(p,'r',[.18,.99,.25],[.25,.25,1],[.95,0,.1],[.8,-.8,-.1],.34);if(T_<.13)HR();else{armMisch(p,'r',LEER,LEER,1)}
    aufTisch(p,'l',.20,-.20,{ein:.4});
    // Wirtin reißt nach rechts weg
    steh(w,[.62+.08*u,0,-.70],-1.45+.55*u,t,{beugen:.14-.06*u,neigen:-.06,kopf:[.02,-.1,.05]});fassEnde(w,'l',sa,1,{ell:w._r_(.6,-.8,-.3)});haengt(w,'r');w.schau(auge(p),.8);mf(w,T_,[[0,'ernst',.8],[.75,'frech',1.1,.3]]);rede(b,w,t,0,0,2);
    G.h.dran(T_,t,{schau:V(.2,1.25,-.4),mimik:[[0,'starrt',1]]});G.t.dran(T_,t,{schau:V(0,1.2,-.5),yw:-.2,mimik:[[0,'starrt',1]]});
    const c=s1(T_,0,.42),d=s1(T_,.52,1.35),ru=.012*exp(-max(0,T_-.42)*14)*(T_>.42?1:0);kam(b,T_,t,[[0,HOOK.p,HOOK.z,HOOK.f]]);b.kamera([lerp(-.10,.12,d)+ru*sin(T_*90),lerp(1.33,1.42,d)+ru*cos(T_*70),lerp(lerp(.48,.42,c),1.45,d)],[lerp(-.035,.35,d),lerp(1.275,1.30,d)+ru*.6*sin(T_*83),-.64],44,{t,wackeln:.002});b.fokus(p,{blende:.006});mess(b,r.zF,t,'0 Fass')}});
// Bild 1: Teller gleitet von Tisch zu Tisch
const s1_=F('1_wandert',1.53,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'hd'),[te,sa]=wander(b),h=hook(b,'New York, um 1900',{oben:.115,bis:2.05,breite:.50});const AN=3.24;
  return(T_,t)=>{r.tick(t);const x=kf(T_,[[1.53,.30],[2.0,.80],[2.6,1.52],[3.02,1.98]]),go=1-s1(T_,2.72,3.06),ab=s1(T_,2.92,AN),zur=s1(T_,3.42,3.85);
    w.position.set(x-.35*zur,0,.70+.55*zur);w.rotation.set(0,PI/2-.22*(1-ab)+.30*ab-.75*zur,0);w.updateMatrixWorld(true);const ph=w.gehPhase(x,{laenge:.42});misch(w,()=>w.gehen(ph,{laenge:.42,beugen:.03}),()=>w.stehen(t,{beugen:.03+.36*ab*(1-zur),neigen:.05*ab*(1-zur)}),1-go);w.updateMatrixWorld(true);
    const Pf=V(x+.26,1.02+.012*sin(ph*4*PI),.20),Pe=V(2.38,TH+.002,.04),Pp=mix(Pf,Pe,ab);if(T_<3.40)trag(w,'l',te,ab<.55?Pp:Pp,{yaw:-.4,fi:[.25,.05,1],ell:w._r_(.7,-.8,-.2)});else te.leg(Pe.x,Pe.y,Pe.z,-.4);
    if(ab>.4){te.leg(Pp.x,Pp.y,Pp.z,-.4)}
    armMisch(w,'l',()=>ab<.35?trag(w,'l',te,Pp,{yaw:-.4,fi:[.25,.05,1]}):tellerRand(w,'l',te,V(-.55,0,.85)),()=>huefte(w,'l'),s1(T_,3.42,3.9));huefte(w,'r');
    w.schauFolge(T_,[[1.53,V(3,1.2,.3),.5],[1.95,V(1.25,1.22,-.4),.7,.25],[2.5,V(2.4,1.1,-.3),.7,.25],[3.55,V(3.7,1.45,1.6),.75,.3]]);mf(w,T_,[[1.53,'charme',1],[3.5,'frech',1.2,.3]]);
    const nah=te.position.clone().add(V(0,.05,0));
    G.h.dran(T_,t,{beugen:.10+.13*s1(T_,1.95,2.2)*(1-s1(T_,2.5,2.8)),schau:T_<2.9?nah:V(2.3,1.1,-.2),mimik:[[1.53,'ruhig',1],[2.0,'riecht',1,.2],[2.65,'stolz',1,.3]]});
    G.d.dran(T_,t,{schau:T_<3.5?nah:V(1.3,1.2,-.4),beugen:.08,mimik:[[1.53,'ruhig',1],[2.6,'froh',1,.3]]});
    sitzt(p,[0,SZ+.02],0,t,{beugen:.16+.10*s1(T_,1.6,2.1),drehen:.25*s1(T_,1.6,2.2)});p.schau(nah,.85);mf(p,T_,[[1.53,'baff',1],[2.4,'klage',.8,.3],[3.4,'hunger',1.1,.3]]);aufTisch(p,'l',.24,-.16);
    armMisch(p,'r',()=>frei(p,'r',[.10,1.05,.42],[.2,.2,1],[.9,-.2,.1],[.8,-.8,-.1],.3),()=>aufTisch(p,'r',-.10,-.14),s1(T_,1.9,2.5));
    kam(b,T_,t,[[1.53,[.55,1.36,2.75],[.55,1.10,-.2],45],[1.8,[.70,1.36,2.72],[.68,1.10,-.2],45],[2.9,[3.75,1.58,1.55],[1.85,1.02,-.02],55],[3.3,[3.85,1.62,1.40],[1.80,1.02,-.04],56],[4.05,[4.14,1.76,.30],[1.2,1.0,-.18],58],[4.40,[4.15,1.76,.26],[1.18,1.0,-.19],58]]);b.fokus(w,{blende:.003});h(T_-1.53+0);mess(b,w.marke_||r.zF,t,'1')}});
// Bild 2: trinken, schieben, trinken, schieben
const s2=F('2_schieben',4.40,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'hd'),[te,sa]=wander(b);
  const glide=(T_,a,c,x0,x1)=>lerp(x0,x1,rutsch((T_-a)/(c-a)));
  return(T_,t)=>{r.tick(t);const X=T_<5.45?glide(T_,5.02,5.42,2.38,1.36):glide(T_,5.72,6.16,1.36,.40),z=.04-.02*clamp((T_-5.02)/.4);te.leg(X,TH+.002,z,-.4+.9*(2.38-X));
    // Dame trinkt, dann ein Finger
    const dt=s1(T_,4.42,4.66)*(1-s1(T_,4.86,5.06));const pu=s1(T_,4.72,4.98)*(1-s1(T_,5.22,5.5));G.d.dran(T_,t,{trink:dt,andere:0,schau:dt>.4?V(2.4,1.3,1):te.position,mimik:[[4.4,'ruhig',1],[4.95,'froh',1.1,.2]]});
    {const m=G.d,FP=V(max(1.98,min(X,2.38))+.128,TH+.030,.030);armMisch(m,'l',()=>aufTisch(m,'l',2.55,-.20),()=>kuppe(m,'l',FP,{finger:V(-.72,-.45,.45).normalize(),flaeche:V(-.35,-.9,-.1).normalize(),ellbogen:m._r_(.9,-.2,-.2)}),pu)}
    // alter Herr fängt mit der Linken, trinkt, schiebt weiter
    const ft=s1(T_,5.02,5.34),fz=s1(T_,5.95,6.2),ht=s1(T_,4.95,5.2)*0+s1(T_,5.40,5.56)*(1-s1(T_,5.66,5.84));G.h.dran(T_,t,{trink:ht,andere:0,schau:ht>.4?V(1.2,1.3,1):te.position,mimik:[[4.4,'ruhig',1],[5.3,'stolz',1,.2]]});{const m=G.h;armMisch(m,'l',()=>aufTisch(m,'l',1.36,-.20),()=>{const x=T_<5.42?1.36:max(X,.86);kuppe(m,'l',V(x+.128,TH+.030,.015),{finger:V(-.62,-.50,.6).normalize(),flaeche:V(-.5,-.85,0).normalize(),ellbogen:m._r_(.9,-.25,-.2)})},ft*(1-fz))}
    // Wirtin fängt an der Tischkante, Paul greift ins Leere
    const gr=s1(T_,5.86,6.14);steh(w,[.55,0,-.47],-.16,t,{beugen:.14+.50*gr,kopf:[.05,0,0]});tellerHand();function tellerHand(){armMisch(w,'r',()=>huefte(w,'r'),()=>{const x=T_<6.16?.40:X;flach(w,'r',V(.40-.02,TH+.012,-.105),{finger:V(-.25,-.10,1).normalize(),flaeche:V(-.25,-.95,.0).normalize(),ellbogen:w._r_(-.8,-.3,-.3)},.12)},gr)}huefte(w,'l');w.schau(te.position,.8);mf(w,T_,[[4.4,'frech',1.1]]);
    sitzt(p,[0,SZ+.02],0,t,{beugen:.18+.10*s1(T_,5.8,6.1),drehen:.22});p.schau(te.position.clone().add(V(0,.05,0)),.9);mf(p,T_,[[4.4,'hunger',1.1],[5.75,'aha',1,.2],[6.2,'klage',1,.2]]);aufTisch(p,'r',-.18,-.16);aufTisch(p,'l',.18,-.18);
    kam(b,T_,t,[[4.40,[2.52,1.18,1.36],[2.38,0.82,-.25],46],[4.95,[2.42,1.10,1.34],[2.28,0.81,-.25],46],[5.45,[1.42,1.08,1.32],[1.30,.81,-.25],46],[5.72,[1.32,1.08,1.32],[1.22,.81,-.25],46],[6.22,[.42,1.12,1.52],[.36,0.84,-.25],48],[6.50,[.38,1.12,1.52],[.33,0.84,-.25],48]]);b.fokus(te,{blende:.004})}});
// Bild 3: Pauls Magen
const s3=F('3_magen',6.50,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'hd'),[te,sa]=wander(b),lo=D.loeffel(b),mu=D.muenze(b);r.stuhl.position.z=SZ-.05;const K0=7.80,K1=8.50;
  return(T_,t)=>{r.tick(t);const g=s1(T_,7.76,7.9)*(1-s1(T_,8.45,8.8)),z=g*(.6+.4*sin(T_*9));
    const leer=te.leg(.62,TH+.002,-.02,.3);
    sitzt(p,[0,SZ-.05],0,t,{beugen:.17+.04*g*sin(T_*40),neigen:.02*g*sin(T_*33),kopf:[.05,0,-.06]});for(const [n,s] of [['l',1],['r',-1]])flach(p,n,br(p,s*.055+.004*sin(T_*38)*g,1.235+(n==='l'?.040:-.045),.168),{finger:p._r_(-s*.95,n==='l'?-.10:.06,.18).normalize(),flaeche:p._r_(-s*.10,0,-1),ellbogen:p._r_(s*.95,.05,-.35)},.22,{dau:.2});
    p.schauFolge(T_,[[6.5,V(.62,.80,-.02),.7],[7.35,V(.05,.7,.0),.5,.3],[8.52,V(1.3,1.25,-.3),.7,.2],[8.72,V(.15,1.3,2),.6,.2]]);mf(p,T_,[[6.5,'hunger',1.2],[7.80,'starr',.6,.15],[8.52,'ertappt',1.2,.15]]);
    const zi=g*.0035*abs(sin(T_*46)),bl=V(0,1.0,-.4);
    G.h.dran(T_,t,{dy:zi,halte:T_<K0?1:0,andere:1,schau:T_<8.05?V(1.1,.9,0):bl,mimik:[[6.5,'ruhig',1],[8.0,'starrt',1,.2]]});if(T_>=K0){const m=G.h;armMisch(m,'r',()=>aufTisch(m,'r',.93,-.22),()=>aufTisch(m,'r',.93,-.22),1)}
    {const m=G.d;m.dran(T_,t,{dy:zi*.8,halte:0,andere:0,schau:bl,mimik:[[6.5,'ruhig',1],[8.0,'baff',1.1,.2]]});const h=s1(T_,7.86,8.30);for(const [n,s] of [['r',-1],['l',1]])armMisch(m,n,()=>aufTisch(m,n,2.4+s*.16,-.20),()=>{const H=m.k.kopf.localToWorld(V(s*.150,.150,.015));kneif(m,n,H,{finger:m._r_(-s*.55,.75,-.1).normalize(),flaeche:m._r_(-s*.8,-.5,.2).normalize(),ellbogen:m._r_(s*1,-.35,.3)},{})},h)}
    lo.position.set(1.33+.02*g*sin(T_*11),TH+.0+zi*2.2,.10);lo.rotation.set(zi*8,1.1+.25*sin(T_*17)*g,0);mu.position.set(1.10,TH+zi*3,.17);
    steh(w,[.62,0,-.82],-.35,t,{beugen:.05});huefte(w,'r');huefte(w,'l');w.schau(bl,.8);mf(w,T_,[[6.5,'frech',1.1],[8.1,'baff',.8,.2]]);
    if(T_<K0)kam(b,T_,t,[[6.5,[-.16,1.42,.95],[.02,1.03,-.60],42],[7.80,[-.14,1.40,.78],[.02,1.02,-.60],42]]);else if(T_<8.28)kam(b,T_,t,[[K0,[1.22,1.14,.98],[1.10,.82,-.30],44],[8.28,[1.20,1.13,.90],[1.10,.82,-.30],44]],{schuettel:0});else kam(b,T_,t,[[8.28,[-1.45,1.42,1.90],[.86,1.02,-.5],55],[8.87,[-1.42,1.41,1.84],[.86,1.02,-.5],55]]);b.fokus(T_<K0||T_>8.28?p:G.h.krug,{blende:.004})}});
export default {s0,s1:s1_,s2,s3};
