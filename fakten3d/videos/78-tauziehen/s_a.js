// Bilder 1 bis 5: alle ziehen, Streit, Stumpf, Schaufel, Waage
import {T,V,kf,lerp,clamp,stufe,zufall,S,L,D,OW,garten,steckt,waageDa,stell,zug,straff,schlaff,kamBahn,mf,hook,REIHE,takt,plumps,haengt,hocke,umfass,flach,frei,kopf,s1,PI,sin,cos,abs,exp,armMisch,kneif,strecken,ZITTER,zv} from './ort.js';
import {kaefer} from '../58-schiff-insel/kaefer.js';
export const HY=z=>z>-.5?.98:z>-1.45?1.03:z>-2.2?.94:z>-2.85?.98:1.0;
const ANK=()=>V(0,.29,OW.stumpf[2]-.42);
export const reihe=(b,ohne=[])=>Object.fromEntries(['jan','lukas','mia','mama','papa','opa'].filter(n=>!ohne.includes(n)).map(n=>[n,L[n](b)]));
export const GESICHT={jan:'bruell',lukas:'empoert',mia:'kraft',mama:'kraft',papa:'press',opa:'kraft'};
export const zieh=(R,n,t,o={})=>{const m=R[n],[x,z]=REIHE[n];stell(m,x,z+(o.dz||0),0);zug(m,t,{hy:q=>V(0,HY(q),q),...(n==='mia'?{vor:[.40,.22]}:n==='papa'?{vor:[.56,.36]}:{}),...o});return m};
export default {
s0:S('1 Alle ziehen',0,b=>{const R=reihe(b);garten(b,{});const se=D.seil(b);D.schlinge(b);const fl=D.flocken(b,46),h=hook(b,'WER ZIEHT\nHIER NICHT?',{oben:.125,bis:1.9,breite:.80,akzent:'nicht'});
  const tg=b.zeit(0,'gar'),tn=b.zeit(0,'nicht'),w=b.worte(0).slice(0,9),E=b.dauer;const ru=t=>takt(t,.86,.10);
  return t=>{const k=ru(t),aus=stufe(tg,tg+.22,t)*(1-.8*stufe(tg+.55,tg+.95,t));
    for(const n of ['opa','papa','mama','mia','lukas','jan']){const i=['jan','lukas','mia','mama','papa','opa'].indexOf(n),q=ru(t-.02*i),dr=n==='jan'?-.42:n==='lukas'?-.24:undefined;const m=zieh(R,n,t+i*.3,{ruck:q,k:.92+.08*q,dreh:dr,...(n==='lukas'?{haende:['l']}:{}),rutsch:n==='lukas'?.20*aus:0,tief:n==='lukas'?.07*aus:0,kopf:n==='jan'?[0,-.25,.06]:n==='mia'?[-.05,.0,.06]:[0,0,.05*sin(i*3)]});
      if(n==='lukas'){const g=s1(t,.0,.25),w2=.03*sin(t*8);frei(m,'r',[.50,1.24+w2,.16],[.75,.35,.45],[-.05,1,.1],[.5,-1,-.3],.16,{spreiz:.35})}if(n==='jan')m.schau(kopf(R.lukas).add(V(-.05,0,.12)),1);else if(n==='lukas')m.schau(kopf(R.jan).add(V(0,0,.1)),.75);else m.schau(V(.1,1.25,1),.6)}
    mf(R.jan,t,[[0,'bruell',1.0,.2],[tn+.35,'zorn',1.0,.25]]);R.jan.reden(t,{worte:w,staerke:1.6});mf(R.lukas,t,[[0,'kraft',.7,.2],[.9,'empoert',1.0,.25]]);R.mia.mimik('kraft78',1,{t});R.mama.mimik('kraft78',.9,{t});R.papa.mimik('press78',1,{t});R.opa.mimik('kraft78',.9,{t});
    se.setze(straff(ANK(),.98,zv(.92+.08*k,k),-3.75));
    fl(t,i=>{const g=Math.floor(i/9),s=i%2?1:-1;return{t0:-.06+g*.86,p:[.21+s*.14+.05*zufall(i,3),.02,.28+.10*zufall(i,4)],v:[(zufall(i,5)-.5)*1.2,1.5+1.5*zufall(i,6),.6+1.3*zufall(i,7)],s:.8+.9*zufall(i,8)}});
    const u=stufe(0,E,t);kamBahn(b,t,[[0,[-.85,1.70,1.42],[-.12,1.27,-.50],47.5],[E,[-.74,1.68,1.18],[-.10,1.33,-.56],47]],{wackeln:.004+.010*k});b.fokus(R.jan.k.kopf,{blende:.5});h(t)}}),
s1:S('2 Stirn an Stirn',{satz:0,wort:'Jan'},b=>{const R=reihe(b,['mia','mama','papa']);garten(b,{gras:1300});const se=D.seil(b);const E=b.dauer;
  return t=>{const k=takt(t,.86,.2);const J=zieh(R,'jan',t,{ruck:k*.6,k:.55,dreh:-.62,kopf:[.05,-.35,0]}),U=zieh(R,'lukas',t+.4,{ruck:k*.6,k:.30,dz:.44,dreh:-.30,beug:.22,kopf:[.10,0,0],vor:[.30,.10]});const O=zieh(R,'opa',t+.8,{ruck:k*.4,k:.6,dz:1.55,haende:[]});stell(O,.62,-1.30,-.45);O.stehen(t,{atem:sin(t*2)});
    J.schau(kopf(U).add(V(.02,-.03,.08)),1);U.schau(V(-.30,1.52,.6),.5);O.schau(V(.8,lerp(1.5,3.2,s1(t,.7,1.15)-s1(t,1.7,2.0)),.6),.35,{augen:1});
    mf(J,t,[[0,'zorn',1,.1],[.25,'bruell',.75,.2],[1.5,'zorn',1,.2]]);mf(U,t,[[0,'empoert',1,.1],[.8,'bruell',.6,.2],[1.6,'zorn',.9,.2]]);const mu=(m,a)=>{const x=t+a;m.regler&&0;m.reden?.(t,{worte:[0,1,2,3,4,5].map(i=>({w:['nein','doch','nein','gar','nicht','doch'][i],start:a+i*.36,ende:a+i*.36+.28})),staerke:1.2})};mu(J,.15);mu(U,.32);
    mf(O,t,[[0,'kraft',.6,.1],[.6,'augenroll',1,.3]]);se.setze(straff(ANK(),.98,zv(.55,k*.6),-3.75));kamBahn(b,t,[[0,[-1.36,1.62,.36],[-.005,1.61,-.42],48],[E,[-1.29,1.62,.33],[-.005,1.62,-.42],47.5]],{wackeln:.006});b.fokus(J.k.kopf,{blende:.6})}}),
s2:S('3 Stumpf',{satz:1},b=>{const R=reihe(b);const G=garten(b,{});const se=D.seil(b),Kf=kaefer(b,{laenge:.062});D.schlinge(b);const E=b.dauer,F=['opa','papa','mama','mia','lukas','jan'],T0=n=>.92+F.indexOf(n)*.16;const fl=D.flocken(b,18,{farbe:['#5a8a2c','#7a573a']});
  return t=>{const los=stufe(1.0,1.75,t),k=t<1?takt(t,.52,.18):0;
    for(const n of F){const m=R[n];stell(m,...REIHE[n]);plumps(m,t,T0(n),()=>zieh(R,n,t,{ruck:k,k:1}));m.mimik(t<T0(n)?(n==='papa'?'press78':'kraft78'):'leer78',1,{t});m.schau(V(0,.6,2.6),.6)}
    const A=ANK();if(los<=0)se.setze(straff(A,.98,zv(1,k),-3.75));else{const P=straff(A,.98,zv(1),-3.75);const Q=P.map((p,i)=>{const y=lerp(p.y,i?D.SR+.005+(i===1?.02:0):p.y,Math.min(1,los*los*1.25));return V(p.x+.10*sin(i*1.7)*los*(i>0?1:0),y,p.z)});se.setze(Q)}
    if(G.stumpf)G.stumpf.rotation.set(-.006*k,0,.004*k*sin(t*40));
    fl(t,i=>({t0:.12+.52*Math.floor(i/9),p:[.30*sin(i*2.4),.03,2.62-.50+.05*cos(i)],v:[(zufall(i,5)-.5)*.9,.7+.9*zufall(i,6),-.2+.6*zufall(i,7)],s:.55}));
    const u=t/E;Kf.position.set(lerp(-.20,.13,u),.459,OW.stumpf[2]+lerp(.18,.08,u));Kf.rotation.set(0,1.75+.25*sin(t*2),0);if(Kf.laufe)Kf.laufe(t);else if(Kf.setze)try{Kf.setze(t,{lauf:t*1.5})}catch(e){}
    kamBahn(b,t,[[0,[-.80,.95,4.25],[-.02,.50,2.2],47],[E,[-1.00,1.05,4.15],[-.04,.50,1.6],46]],{});b.fokus(t<1.0?V(0,.45,2.7):mixV(V(0,.45,2.7),V(.1,.5,0),stufe(1.0,1.35,t)),{blende:.55})}}),
s3:S('4 Schaufel',{satz:2},b=>{const J=L.jan(b),U=L.lukas(b,{zeichen:false}),G=garten(b,{schaufel:true});const se=D.seil(b);se.setze([ANK(),V(.02,.06,2.0),...schlaff(1.7,-4)]);const w=b.worte(2).slice(0,5),TS=b.zeit(2,'gräbt')-.12,E=b.dauer,fl=D.flocken(b,30);const mf0=b.zeit(2,'allein');
  return t=>{const st=clamp((t-TS+.16)/.16),un=st*st,na=Math.max(0,t-TS),zi=na>0?.055*exp(-na*3.2)*sin(na*44):0,he=stufe(0,.45,t)*.10;const sc=G.schaufel;steckt(sc,zi);sc.position.y=lerp(.42+he,-.14,un);
    stell(J,OW.schaufel[0]+.02,OW.schaufel[2]-.44,.0);const los=stufe(TS+.55,TS+1.0,t),hi=un*(1-stufe(TS+.15,TS+.8,t));J.pose({beugen:.10+.42*hi-.08*(1-un),tief:.04+.13*hi,atem:sin(t*3),drehen:-.12+los*-.25,kopf:[-.05-.2*hi,0,0]});J.fuss('l',J._p(.17,0,.10),{drehung:.25});J.fuss('r',J._p(-.18,0,-.16),{drehung:-.2});
    const gr=sc.localToWorld(V(0,1.225,0)),st2=sc.localToWorld(V(0,.92,0)),ax=V(1,0,0).applyQuaternion(sc.quaternion),ay=V(0,1,0).applyQuaternion(sc.quaternion);
    umfass(J,'l',gr,{achse:ax.clone().multiplyScalar(-1),flaeche:V(0,-.6,.8),ellbogen:J._r_(.9,-.1,-.4)},{r:.016,f:.88,dau:.6});
    armMisch(J,'r',()=>umfass(J,'r',st2,{achse:ay,flaeche:J._r_(.5,0,.9),ellbogen:J._r_(-.9,-.3,-.3)},{r:.017,f:.88,dau:.6}),()=>{const Z=kopf(U).add(V(0,-.25,0));strecken(J,'r',Z,{st:.93,f:.85,je:{zei:.03,dau:.55},fl:J._r_(0,-1,0)})},los);
    J.schau(los>.4?kopf(U):t<TS?V(.8,.2,1.2):V(-.2,1.4,3),.9);mf(J,t,[[0,'zorn',1,.1],[.3,'bruell',.8,.2],[mf0+.35,'zorn',.9,.25]]);J.reden(t,{worte:w,staerke:1.5});
    stell(U,-.20,-.80,.35);const kl=Math.pow(abs(sin(t*7)),2);U.pose({beugen:.20,atem:sin(t*2),neigen:.06,tief:.03,kopf:[.08,0,.05]});U.fuss('l',U._p(.12,0,.02));U.fuss('r',U._p(-.12,0,.0));haengt(U,t,'r');flach(U,'l',U._p(.205+.035*kl,.90+.06*sin(t*2.3),.10),{finger:U._r_(-.1,-1,.25),flaeche:U._r_(-1,-.05,-.1),ellbogen:U._r_(.8,.1,-.7)},.15);
    U.schau(los>.2&&t>TS+1.2?kopf(J):U._p(.3,.6,.4),.8);mf(U,t,[[0,'gelangweilt',1,.1],[TS+.05,'empoert',.35,.08],[TS+.5,'gelangweilt',1,.3]]);
    fl(t,i=>({t0:TS+.01,p:[OW.schaufel[0]+.05*sin(i*2),.02,OW.schaufel[2]+.05*cos(i*2)],v:[1.0*sin(i*2.4)*(.4+zufall(i,1)),1.1+1.5*zufall(i,6),1.0*cos(i*2.4)*(.4+zufall(i,2))],s:.7}));
    const zo=stufe(TS-.1,TS+.5,t);kamBahn(b,t,[[0,[.04,1.20,4.05],[.72,.84,-.4],48],[TS-.05,[.05,1.20,4.0],[.72,.84,-.4],48],[TS+.6,[.10,1.18,3.78],[.75,.86,-.4],48],[E,[.12,1.18,3.70],[.75,.86,-.4],48]],{wackeln:.003+.03*exp(-na*9)*(na>0?1:0)});b.fokus(J.k.brust,{blende:.35})}}),
s4:S('5 Waage',{satz:2,wort:'Eine'},b=>{const J=L.jan(b),I=L.mia(b);garten(b,{schaufel:false,karre:false,gras:1600,blick:[0,-.6],mitte:[0,0,1.5],fuell:1.1});const X=waageDa(b),TA=.52,TR=b.zeit(2,'Faulpelz')-.35,E=b.dauer;const wa=X.waage,fl=D.flocken(b,12);
  return t=>{const f=clamp(t/TA),y=.085*(1-f*f),na=Math.max(0,t-TA);wa.position.y=D.KH+y;wa.rotation.set(0,PI,.03*(1-f));wa.updateMatrixWorld(true);const rk=s1(t,TR-.05,TR+.07)*(1-s1(t,TR+.16,TR+.5)),r2=Math.max(0,t-TR-.2);wa.zeiger(clamp(.60*rk+(t>TR+.5?.03*exp(-(t-TR-.5)*7)*abs(sin((t-TR-.5)*16)):0)+.03*exp(-na*6)*abs(sin(na*25))*(na>0?1:0)));
    const gre=s1(t,TA+.35,TR-.1)*(1-s1(t,TR+.45,TR+.95)),auf=s1(t,TR+.45,TR+1.0);stell(J,.02,1.95,PI);J.pose({beugen:lerp(.46,.62,gre)*(1-.86*auf)-.05*auf,tief:lerp(.12,.20,gre)*(1-.8*auf),atem:sin(t*2.4),versatz:[0,0,-.05*gre-.05*rk],kopf:[-.30*(1-auf),0,0]});J.fuss('l',J._p(.24,0,-.02),{drehung:.3});J.fuss('r',J._p(-.24,0,-.02),{drehung:-.3});
    const seit=(n,s)=>flach(J,n,wa.localToWorld(V(s*.284,D.BY+.02,-.015)),{finger:V(0,.25,-1),flaeche:V(s,0,0),ellbogen:V(-s*.8,-.2,.6)},.30);const kP=wa.ring(-1).lerp(X.anker,.30);X.straffK(.03*(1-rk)*(t>TR+.7?1:.6));
    armMisch(J,'l',()=>seit('l',1),()=>frei(J,'l',[.27,1.02,.10],[-.6,-.1,.75],[-.6,-.5,-.4],[.9,-.2,-.6],.8),auf*.999);
    if(auf<=0)armMisch(J,'r',()=>seit('r',-1),()=>umfass(J,'r',kP,{achse:V(0,0,-1),flaeche:V(0,-1,0),ellbogen:V(.8,.5,.4)},{r:.02,f:.86}),gre);else armMisch(J,'r',()=>umfass(J,'r',kP,{achse:V(0,0,-1),flaeche:V(0,-1,0),ellbogen:V(.8,.5,.4)},{r:.02,f:.86}),()=>frei(J,'r',[.27,1.02,.10],[-.6,-.1,.75],[-.6,-.5,-.4],[.9,-.2,-.6],.8),auf);
    J.schau(auf>.3?V(-.4,1.45,-1.2):V(0,.8,1.0),.8);mf(J,t,[[0,'press',1,.1],[TA+.1,'froh',.5,.25],[TR-.1,'press',.8,.15],[TR+.45,'sieg',1,.3]]);
    stell(I,-.62,1.16,1.35);I.stehen(t,{beugen:.16,drehen:.0});const re=sin(t*11)*.022;const Pm=I._p(0,.90,.24);for(const [n,s] of [['l',1],['r',-1]])flach(I,n,Pm.clone().add(I._r_(s*.012,0,0)).add(V(0,s*re,0)),{finger:I._r_(-s*.12,.62,.75),flaeche:I._r_(-s,0,.05),ellbogen:I._r_(s*.9,-.5,-.1)},.10);I.schau(wa.localToWorld(V(0,D.BY,.1)),.9);mf(I,t,[[0,'froh',1,.1],[TR,'staunt',.8,.12],[TR+.7,'sieg',.8,.3]]);
    fl(t,i=>({t0:TA,p:[-.36+.72*zufall(i,1),.02,1.12],v:[(zufall(i,2)-.5)*.8,.5+.6*zufall(i,3),-.3-.4*zufall(i,4)],s:.4}));const q=stufe(TR+.35,TR+1.35,t);
    kamBahn(b,t,[[0,[-.62,1.10,-1.35],[-.19,.80,1.4],44],[TR+.3,[-.56,1.08,-1.10],[-.19,.78,1.4],44],[TR+1.35,[-.46,1.32,-.55],[-.04,1.22,1.6],41],[E,[-.44,1.36,-.42],[-.03,1.30,1.7],40]],{wackeln:.003+.025*exp(-na*9)*(na>0?1:0)});b.fokus(q<.5?V(-.1,.8,1.3):J.k.kopf,{blende:.4})}})};
function mixV(a,b,u){return a.clone().lerp(b,u)}
