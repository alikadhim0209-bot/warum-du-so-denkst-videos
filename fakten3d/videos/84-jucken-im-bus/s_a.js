// Bild 1–5: Ben an der Stange, dann springt das Jucken über
import {T,V,S,film0,bus,L,D,ST,PZ,VF,mf,kamBahn,mess,sitzt,anStange,pfoten,ruckSchoss,ruhig,hook,takt,kratz,armP,amGlied,punkt,misch,sin,cos,PI,sd as s1,lerp,clamp,stufe,kopfP,abs,frei} from './platz.js';
export const KN=2.05;// Kniehübe je Sekunde
export function gaeste(b,{dame=1,schueler=1,ehe=1}={}){const R={};if(dame){R.d=L.dame(b);R.lu=D.lupeAmHals(b,R.d)}if(schueler){R.s=L.schueler(b);R.ru=D.rucksack(b)}if(ehe){R.f=L.ehfrau(b);R.m=L.ehmann(b)}
  R.sitz=(t,o={})=>{if(R.d){sitzt(R.d,...PZ.dame,t,{beugen:.02,...o.d})}if(R.s){sitzt(R.s,...PZ.schueler,t+1.3,{beugen:.04,yaw:-.36,...o.s});ruckSchoss(R.s,R.ru,{rechts:true})}if(R.f){sitzt(R.f,...PZ.ehfrau,t+2.1,{beugen:.03,...o.f})}if(R.m){sitzt(R.m,...PZ.ehmann,t+.6,{beugen:.03,...o.m})}};return R}
export const HOCH=T0=>sin(2*PI*KN*T0+.4);
export function benReibt(B,t,T0,{gesicht='wonne',tief=.085,hub=.045}={}){const h=HOCH(T0);anStange(B,t,h,{tief,hub,kopf:[.06-.02*h,.10+.05*sin(T0*2.4),.10+.04*sin(T0*2*PI*KN*.5)]});pfoten(B,T0,h);if(gesicht)mf(B,T0,[[0,gesicht,1]]);return h}
export const KAM1=[[-1.05,1.50,3.52],[-.415,1.235,1.25],45];
const stange=S('01_stange',null,null,0,null,b=>{const f0=film0(b),R=bus(b,{}),B=L.ben(b),G=gaeste(b),h=hook(b,'Was hat der?!',{oben:.115,bis:1.9});const Ts=b.zeit(1,'reibt')+.02;
  return t=>{const T0=t+f0;R.fahr(VF*T0);benReibt(B,t,T0);B.schau(V(-.7,1.7,3.8),.55);G.sitz(t);const K=kopfP(B);
    for(const [m,a] of [[G.d,1],[G.s,.9],[G.f,.8],[G.m,.8]])m.schau(K,a);
    mf(G.d,t,[[0,'schaut',1],[.7,'starrauge',1,.35]]);mf(G.s,t,[[0,'verdutzt',.6]]);mf(G.f,t,[[0,'schaut',1],[1.4,'verdutzt',.7]]);mf(G.m,t,[[0,'starrt',1]]);G.lu.haengt(.05*sin(t*2.1),.02);
    if(t<Ts)kamBahn(b,t,[[0,...KAM1],[Ts,[-1.03,1.49,3.28],[-.455,1.265,1.25],44.5]],{wackeln:.004});else kamBahn(b,t,[[Ts,[.42,1.62,.98],[-.44,1.40,1.30],36],[Ts+1.7,[.36,1.60,1.02],[-.44,1.40,1.30],33]],{wackeln:.004});
    b.fokus(B.k.kopf,{blende:.45});h(t);if(t<Ts)mess(b,R.zeichen,t,'Plakat')}});
const baer=S('02_baer',2,null,0,null,b=>{const f0=film0(b),R=bus(b,{}),B=L.ben(b),G=gaeste(b,{schueler:0,ehe:0});const Tz=b.zeit(2,'Bär')-.05;
  return t=>{const T0=t+f0;R.fahr(VF*T0);const u=s1(t,-.1,.75),h=HOCH(T0),z=s1(t,Tz,.2),q=z*sin(t*2*PI*7.5);anStange(B,t,h*(1-.55*u),{tief:lerp(.085,.235,u),hub:.045,kopf:[.02-.10*u,.10+.05*sin(T0*2.4),.12+.08*sin(T0*6)],fuesse:[.16,.16,-.17+.02*q,.24]});B.fuss('r',V(ST.x-.17,.018*z+.016*abs(q),ST.z+.40+.012*q),{drehung:.25,spitze:.10*q});B.updateMatrixWorld(true);pfoten(B,T0,h);mf(B,t,[[0,'wonne',1],[.35,'zunge',1,.25],[b.dauer-.42,'selig',1,.3]]);B.schau(V(-.2,2.2,3.4),.4*u);
    G.sitz(t);G.d.schau(kopfP(B),1);mf(G.d,t,[[0,'starrauge',1]]);G.lu.haengt(.04*sin(t*2));
    kamBahn(b,t,[[0,[-.72,1.50,3.32],[-.475,1.22,1.3],46],[.9,[-.66,1.14,3.20],[-.475,1.06,1.3],46.5],[b.dauer,[-.64,1.10,3.12],[-.475,1.06,1.3],46]],{wackeln:.004});b.fokus(B.k.kopf,{blende:.5});mess(b,R.zeichen,t,'Plakat')}});
const dame=S('03_dame',3,null,0,null,b=>{const f0=film0(b),R=bus(b,{}),d=L.dame(b),lu=D.lupeAmHals(b,d),B=L.ben(b);const Tk=b.zeit(3,'juckt')+.10,Te=b.dauer-.78,HZ=5.2;
  return t=>{const T0=t+f0;R.fahr(VF*T0);const k=s1(t,Tk-.12,.24)*(1-s1(t,Te,.22)),sp=s1(t,.55,.5)*(1-s1(t,Te,.3));sitzt(d,...PZ.dame,t,{beugen:.04+.05*k,neigen:.05*k,kopf:[.08*k,0,.05*sin(t*9)*k]});
    d.hand('l',d._p(.10,.70/d.scale.y,.27),{finger:d._r_(-.75,-.05,.65),flaeche:d._r_(0,-1,.1),ellbogen:d._r_(.8,-.7,-.3)});d.finger('l',.25+.35*sp);d.updateMatrixWorld(true);
    const ruhe=m=>m.hand('r',m._p(-.10,.66/m.scale.y+.0,.27),{finger:m._r_(.25,-.25,1),flaeche:m._r_(0,-1,0),ellbogen:m._r_(-.7,-.7,-.4)})&&m.finger('r',.25+.4*sp);const P=amGlied(d,'oa_l','ua_l',.44,[.45,0,.9],/mantel/,.06);const F=d._r_(.85,.18,-.05);
    misch(d,()=>ruhe(d),()=>kratz(d,'r',{P:P.P,N:P.N,fi:F,ell:d._r_(-.7,-.9,.25)},k>.5?takt(t,HZ):0,{hub:.020}),k);
    const c=kopfP(B);d.schau(t<.5?c:c.clone().lerp(P.P,s1(t,.5,.35)*(1-s1(t,Te-.05,.35))*.62).lerp(V(1.6,1.5,2.0),s1(t,Te-.05,.35)),.9);
    mf(d,t,[[0,'starrauge',1],[.6,'schielt',1,.25],[1.0,'kaempft',1,.25],[Tk,'schuldig',1,.18],[Te,'unschuld',1,.22]]);lu.haengt(.05*sin(t*2.1)+.05*k*sin(t*12));benReibt(B,t,T0);
    kamBahn(b,t,[[0,[.50,1.36,2.02],[.46,1.05,.72],36],[b.dauer,[.52,1.34,1.92],[.47,1.045,.72],34.5]],{wackeln:.004});b.fokus(d.k.kopf,{blende:.5})}});
const schueler=S('04_schueler',4,null,0,null,b=>{const f0=film0(b),R=bus(b,{}),G=gaeste(b,{ehe:0});const Tk=b.zeit(4,'den')+.05;
  return t=>{const T0=t+f0;R.fahr(VF*T0);const s=G.s,k=s1(t,Tk-.12,.22);sitzt(s,...PZ.schueler,t+1.3,{beugen:.06+.10*k,yaw:-.36,drehen:-.06*k});ruckSchoss(s,G.ru,{rechts:true});
    const K=amGlied(s,'us_r','os_r',.10,[-.35,.6,.75],/hose|jeans/,.07),n=s._r_(0,.75,.65);const alt=()=>{const g=G.ru;s.hand('r',s._p(-.17,.94/s.scale.y,.36),{finger:s._r_(.35,-.1,.9),flaeche:s._r_(.6,-.8,0),ellbogen:s._r_(-.8,-.8,-.3)});s.finger('r',.35)};
    misch(s,alt,()=>kratz(s,'r',{P:K.P,N:K.N.lerp(n,.5).normalize(),fi:s._r_(.10,-.55,.8),ell:s._r_(-1,-.2,-.35)},k>.6?takt(t,4.6):0,{hub:.022}),k);
    sitzt(G.d,...PZ.dame,t,{beugen:.02});G.lu.haengt();const F=V(1.8,1.35,.9);s.schau(F.lerp(kopfP(G.d),s1(t,.02,.25)).lerp(K.P,.60*s1(t,Tk-.1,.3)),.7);mf(s,t,[[0,'schaut',1],[.2,'verdutzt',.7,.2],[Tk,'schielt',1,.2],[Tk+.4,'wonne',.8,.25]]);
    kamBahn(b,t,[[0,[-.30,1.28,.98],[.38,.90,-.13],46],[b.dauer,[-.34,1.22,.84],[.42,.90,-.20],46]],{wackeln:.004});b.fokus(s.k.kopf,{blende:.4});mess(b,G.ru.zeichen,t,'Rucksack')}});
const ehe=S('05_ehepaar',5,null,0,null,b=>{const f0=film0(b),R=bus(b,{}),f=L.ehfrau(b),m=L.ehmann(b);const T1=b.zeit(5,'Ehepaar')+.10,E=b.dauer;const ph=t=>{const u=Math.max(0,t-T1),a=2.6,z=5.6,d=E-T1;return a*u+(z-a)*u*u/(2*d)};
  return t=>{const T0=t+f0;R.fahr(VF*T0);const k=s1(t,T1-.30,.34),q=sin(2*PI*ph(t)),w=k*(.02+.025*s1(t,T1,E-T1)),se=s1(t,T1+.5,.5);
    sitzt(f,.47,-1.00,t+2.1,{beugen:.10+.08*k,yaw:lerp(.05,.26,s1(t,.05,.35)),neigen:.05*k+w*q,kopf:[.05-.12*se,0,-.10*se+.05*q*k]});sitzt(m,.93,-1.00,t+.6,{beugen:.12+.08*k,yaw:lerp(-.12,-.50,s1(t,.05,.35)),neigen:-.05*k-w*q,kopf:[.05-.12*se,0,.10*se-.05*q*k]});ruhig(f,'r');ruhig(m,'l');
    const pm=punkt(m,[-.10,m._r('hals').y-.045,-.05],/weste|hemdzu/,[-.1,1,-.6]),pw=punkt(f,[.10,f._r('hals').y-.045,-.05],/jacke/,[.1,1,-.6]);
    const zu=(a,n,P,s)=>misch(a,()=>ruhig(a,n),()=>kratz(a,n,{P:P.P,N:P.N,fi:V(s*.75,.35,.35),ell:V(-s*.1,-.8,-.7)},q*(t>T1?1:0),{hub:.024,neig:.12,f:.55}),k);zu(f,'l',pm,1);zu(m,'r',pw,-1);
    f.schau(kopfP(m),.8*(1-.6*se));m.schau(kopfP(f),.8*(1-.6*se));mf(f,t,[[0,'schaut',1],[T1,'strahlt',.8,.25],[T1+.7,'selig',1,.35],[E-.55,'wonne',1,.25]]);mf(m,t,[[0,'schaut',1],[T1+.1,'strahlt',.8,.25],[T1+.9,'selig',1,.35],[E-.45,'zunge',1,.25]]);
    kamBahn(b,t,[[0,[-.16,1.60,.50],[.67,1.06,-1.0],36],[E,[.06,1.56,.42],[.70,1.06,-1.0],33]],{wackeln:.004});b.fokus(f.k.kopf,{blende:.35})}});
export default {stange,baer,dame,schueler,ehe};
