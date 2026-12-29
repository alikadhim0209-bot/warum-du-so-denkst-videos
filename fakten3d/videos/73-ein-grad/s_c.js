// Bilder 12–16: Oh nein, Schritte, Slapstick, der Hausmeister lacht, ertappt
import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,umfass,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,L,D,P,S,X1,Y1,Z1,steh,sitzt,mf,haeng,huefte,auge,mess,amKnopf,amRand,legR,zitter,puls,fall,wegGeh} from './platz.js';
import {kollegen} from './s_a.js';import {stirnband,venti,boden} from './s_b.js';
const {TH,RY}=P,max=Math.max,min=Math.min;
export const HINTEN={von:[.9,3.0,-1.4],ziel:[0,.9,1.9],weite:3.2};
export const kollRuhig=(KO,t,ziel,ex='baff')=>{KO.setze(t,ziel,{es:false});mf(KO.A,t,[[0,ex,1]]);mf(KO.B,t,[[0,ex,1]])};
// ---------- 12 Oh nein! Alles kaputt!
const ohnein=S('12_ohnein',10,b=>{const R=P.raum(b,{jahr:2,offen:true,licht:{...HINTEN,ziel:[0,.6,1.7]}}),m=L.nora(b),u=L.murat(b),ST=stirnband(b),KO=kollegen(b),T1=b.zeit(11,'Alles')-.05,E=b.dauer,w1=b.worte(10),w2=b.worte(11).slice(0,2);
  return t=>{venti(R,t);boden(m,-.37,1.78,PI-.16,t,{beugen:.04+.03*sin(t*4)});boden(u,.40,1.84,PI+.16,t+1,{beugen:.05+.05*sin(t*5),neigen:.05*sin(t*4)});
    R.re.position.set(.06,.70+.01*sin(t*5),1.30);R.re.rotation.set(-.10,PI-.05,.10*sin(t*2.2),'YXZ');R.re.updateMatrixWorld(true);amRand(u,'l',R.re,-1,{dy:-.03});
    const z=.012*sin(t*30);kuppe(u,'r',haut(u,-.42,8.30,.012+abs(z)),{finger:u._r_(.65,.25,-.55).normalize(),flaeche:u._r_(.5,-.7,-.4).normalize(),ellbogen:u._r_(-1,.3,.2)},{zei:.35,mit:.40,rin:.45,kle:.5,dau:.3});
    const h=s1(t,T1-.25,T1+.12);for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>frei(m,n,[.20,.62,.34],[-.2,0,1],[0,-1,0],[.8,-.4,-.4],.3),()=>flach(m,n,haut(m,s*.66,6.42,.012),{finger:m._r_(-s*.12,1,-.15).normalize(),flaeche:m._r_(-s,.1,-.45).normalize(),ellbogen:m._r_(s*.7,-.9,.35)},.12,{spreiz:.2,dau:.1}),h);
    u.schauFolge(t,[[-9,V(.1,.75,1.25),.55],[.20,V(.1,1.1,.1),.7,.2],[T1+.8,m.k.kopf.getWorldPosition(V()),.7,.25]]);m.schauFolge(t,[[-9,V(.1,.7,1.3),.7],[T1-.05,V(-.05,1.05,.1),.75,.2]]);mf(u,t,[[0,'klagt',1.3]]);mf(m,t,[[0,'klagt',1],[T1-.05,'schreck',.9]]);u.reden(t,{worte:w1});m.reden(t,{worte:w2});ST(u,t,1);kollRuhig(KO,t,V(0,.9,1.6),'schreck');
    kamBahn(b,t,[[-1,[.22,1.02,.30],[.30,.93,1.7],44],[0,[.22,1.02,.30],[.30,.93,1.7],44],[T1-.22,[.20,1.02,.32],[.27,.93,1.7],43],[T1+.08,[-.06,.98,.34],[-.24,.86,1.7],42],[E,[-.08,.98,.30],[-.25,.86,1.7],41]])}});
// ---------- 13 Schritte: Schatten hinter dem Milchglas
const schritte=S('13_schritte',11,b=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'weg',licht:HINTEN}),m=L.nora(b),u=L.murat(b),ST=stirnband(b),KO=kollegen(b),T1=b.zeit(12,'Hausmeister')-.05,E=b.dauer;
  return t=>{venti(R,t);const g=clamp((t+.1)/(T1+.75)),c=abs(sin(t*6.2));R.schatten(.15+.85*Math.pow(g,1.3),sin(t*6.2)*(g<1?1:0));R.griff(s1(t,T1+.62,T1+.88));
    const d=s1(t,.28,.75);steh(m,[-.36,0,1.42],PI-.10-.75*d,t,{beugen:.04});steh(u,[.46,0,1.50],PI+.10+.35*d,t+1,{beugen:.03,tief:.03});
    R.re.position.set(.06,1.04,1.10);R.re.rotation.set(-.08,PI,.05*sin(t*2),'YXZ');R.re.updateMatrixWorld(true);amRand(u,'l',R.re,-1,{dy:-.02});haeng(u,'r');for(const n of ['r'])amRand(m,'r',R.re,1,{dy:-.02});haeng(m,'l');
    const TU=V(1.5,1.35,4.9);m.schauFolge(t,[[-9,V(0,1.2,.1),.7],[.30,TU,.9,.55]]);u.schauFolge(t,[[-9,V(0,1.2,.1),.7],[.36,TU,.9,.55]]);mf(m,t,[[0,'baff',1],[.4,'schreck',1.1]]);mf(u,t,[[0,'baff',1],[.4,'schreck',1.1]]);ST(u,t,1);kollRuhig(KO,t,TU,'schreck');
    kamBahn(b,t,[[-1,[-.90,1.56,-1.45],[.04,1.27,1.4],42],[0,[-.90,1.56,-1.45],[.04,1.27,1.4],42],[T1-.05,[-.88,1.56,-1.25],[.10,1.30,1.5],41],[T1-.0499,[.95,1.42,2.62],[1.46,1.22,4.9],38],[T1+.55,[1.02,1.44,2.8],[1.45,1.30,4.9],36],[E,[1.12,1.40,3.25],[1.36,1.24,4.9],36]]);m.visible=u.visible=u.visible&&t<T1-.05;if(t<T1-.05)m.visible=u.visible=true;ST.sicht=0}},'Schritte',-.05);
// ---------- 14 Slapstick: wohin mit dem Regler
const wohin=S('14_wohin',13,b=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'weg',kstuhl:true,licht:HINTEN}),m=L.nora(b),u=L.murat(b),h=L.hausm(b),ST=stirnband(b),KO=kollegen(b),E=b.dauer;R.stN.visible=true;R.stM.position.set(1.95,0,.6);
  const A=.10,B=.44,C=.62,D_=.96,F=1.10,G_=1.42,LEH=G_,AUS=1.52,RU=1.62; // Wurf 1, Fang, Wurf 2, Fang, hinter den Rücken, Lehnen, Schalter, Rutscher
  let WI=0;return t=>{const an=1-s1(t,AUS,AUS+.05),w0=30,w=t<AUS?w0*t:w0*AUS+w0*.45*(1-exp(-(t-AUS)/.45));R.ve.setze(w,t<AUS?1:exp(-(t-AUS)*3),0);
    const le=s1(t,G_-.18,G_+.06),px=lerp(.30,.47,le);steh(u,[px,0,1.12],lerp(PI+.35,PI+.30,s1(t,F,G_)),t,{beugen:-.10*le+.05*puls(t,B-.1,.3),tief:.012+.05*le,neigen:0});
    const ru=s1(t,RU,RU+.16),hoch=s1(t,RU+.20,RU+.44);steh(m,[-.40,0,1.38],PI-.12,t,{tief:.02+.20*ru*(1-hoch)+.03*puls(t,B-.12,.3),beugen:.05+.12*ru*(1-hoch),neigen:.14*ru*(1-hoch)});
    // Regler: Murat -> Nora -> Murat -> Rücken
    const MH=u._p(-.02,1.12,.36),NH=m._p(.0,1.08,.36),flug=(a,c,k,o)=>{const T_=c-a,x=clamp((t-a)/T_),v=(o.y-k.y+4.905*T_*T_)/T_,s=x*T_;return V(lerp(k.x,o.x,x),k.y+v*s-4.905*s*s,lerp(k.z,o.z,x)-.20*sin(PI*x))};
    const RU_=u._p(.02,1.02,-.17);let p,yaw=PI,ro=0;if(t<A)p=MH;else if(t<B){p=flug(A,B,MH,NH);ro=-2*PI*(t-A)/(B-A)}else if(t<C)p=NH;else if(t<D_){p=flug(C,D_,NH,MH);ro=2*PI*(t-C)/(D_-C)}else{const q=s1(t,F-.04,G_-.10);p=mix(MH,u._p(.36,1.05,.10),clamp(q*2));if(q>.5)p=mix(u._p(.36,1.05,.10),RU_,q*2-1);yaw=PI-1.6*q}
    R.re.position.copy(p);R.re.rotation.set(-.15,yaw,ro,'YXZ');R.re.updateMatrixWorld(true);const mh=t<A+.03||t>D_-.02,nh=t>B-.02&&t<C+.03;
    const wart=(q,n,s)=>()=>frei(q,n,[.33,1.12,.27],[-.05,.55,.8],[-.8,.4,.3],[.9,-.6,-.1],.2,{spreiz:.5});
    if(mh&&t<F+.06){amRand(u,'l',R.re,1);amRand(u,'r',R.re,-1)}else if(t<F){wart(u,'l')();wart(u,'r')()}else{const q=s1(t,F,G_);armMisch(u,'l',()=>frei(u,'l',[.30,1.05,.20],[.2,-.2,1],[-.5,0,-.3],[.9,-.4,-.4],.3),()=>frei(u,'l',[.20,.98,-.155],[-.9,.1,-.1],[0,.05,1],[.9,-.1,-.7],.35),q);armMisch(u,'r',()=>frei(u,'r',[.22,1.05,.32],[-.1,.2,1],[-.4,-.4,.2],[.9,-.5,-.3],.3),()=>flach(u,'r',V(P.TX0+.06,TH+.012,.86),{finger:V(.8,0,-.4).normalize(),flaeche:V(0,-1,0),ellbogen:V(-.2,.5,-.8)},.1),q)}
    if(nh){amRand(m,'l',R.re,1);amRand(m,'r',R.re,-1)}else if(t<C+.4){wart(m,'l')();wart(m,'r')()}else{const q=s1(t,D_,D_+.3);armMisch(m,'l',wart(m,'l'),()=>flach(m,'l',V(-.66,TH+.012,1.18),{finger:V(-.7,0,-.6).normalize(),flaeche:V(0,-1,0),ellbogen:V(-.2,.3,.9)},.1),q);armMisch(m,'r',wart(m,'r'),()=>frei(m,'r',[.24+.20*ru*(1-hoch),1.0+.35*ru*(1-hoch),.22],[.2,.2,1],[0,-1,0],[.8,-.4,-.4],.2,{spreiz:.4}),q)}
    const HK=V(1.5,1.6,4.8),RP=p.clone();u.schauFolge(t,[[-9,RP,.8],[F,HK,.8,.2],[G_,V(-.05,1.45,.1),.75,.2]]);m.schauFolge(t,[[-9,RP,.8],[D_+.05,HK,.7,.2],[D_+.38,V(-.05,1.45,.1),.7,.2]]);
    mf(u,t,[[0,'schreck',1.1],[G_,'ertappt',1.15],[RU+.35,'unschuld',1.15]]);mf(m,t,[[0,'schreck',1.1],[D_+.35,'ertappt',1.1],[RU,'schreck',1],[RU+.36,'ertappt',1.15]]);ST(u,t,1);
    // Tür geht auf
    const auf=s1(t,1.05,E-.05);R.griff(1-s1(t,1.2,1.5));R.schatten(1,0);R.tuer(-1.45*auf);h.visible=auf>.02;steh(h,[1.50,0,lerp(5.75,5.20,s1(t,1.2,E))],PI,t,{});haeng(h,'l');haeng(h,'r');h.schau(V(0,1.5,1.3),.7);mf(h,t,[[0,'braue',1]]);kollRuhig(KO,t,RP,'gespannt');
    kamBahn(b,t,[[-1,[-.55,1.56,-1.70],[.04,1.16,1.1],50],[0,[-.55,1.56,-1.70],[.04,1.16,1.1],50],[E,[-.50,1.55,-1.60],[.10,1.18,1.1],50]])}},null,-2.2);
// ---------- 15 Er sieht das Ding. Und lacht! Warum?
const lacht=S('15_lacht',13,b=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'weg',licht:HINTEN}),m=L.nora(b),u=L.murat(b),h=L.hausm(b),ST=stirnband(b),KO=kollegen(b),TD=b.zeit(13,'Ding')-.05,TL=b.zeit(14,'lacht')-.03,TW=b.zeit(15)-.06,E=b.dauer,ka=D.kasten(b);R.stM.position.set(1.95,0,.6);ka.position.set(.98,0,2.75);ka.rotation.y=PI+.2;R.tuer(-1.45);R.schatten(0);
  return t=>{R.ve.setze(12.4,0,0);const lg=s1(t,TL,TL+.12),q=sin(t*23)*lg;const A=t<TW;
    steh(h,[.0+.03*sin(t*2),0,1.80],PI+.02,t,{beugen:-.14*lg+.05*abs(q)*lg+.05*(1-lg)*s1(t,.35,.6),neigen:.05*sin(t*7)*lg,kopf:[-.18*lg,0,.06*sin(t*6)*lg]});h.k.bauch.scale.set(1+.025*q,1+.012*q,1+.05*q);for(const [n,s] of [['l',1],['r',-1]])armMisch(h,n,()=>n==='l'?haeng(h,'l'):huefte(h,'r'),()=>flach(h,n,h._p(s*.17,.985+.014*q,.235),{finger:h._r_(-s*.8,-.12,.45).normalize(),flaeche:h._r_(-s*.2,0,-1).normalize(),ellbogen:h._r_(s*1,-.2,-.1)},.14),s1(t,TL,TL+.22));
    // Regler rutscht hinter Murat hervor
    steh(u,[.44,0,1.42],PI+.16,t,{beugen:-.03,kopf:[0,0,.06*s1(t,TW,TW+.4)]});steh(m,[-.44,0,1.42],PI-.16,t,{beugen:.02,kopf:[0,0,-.08*s1(t,TW,TW+.4)]});
    const au=s1(t,.10,TD),HX=u._p(-.34,.86,.02);u.rotation.y;const Hh=mix(u._p(-.12,1.0,-.20),HX,au);const pen=.30*sin((t-TD)*6)*exp(-max(0,t-TD)*1.6)*(t>TD-.3?1:0);
    frei(u,'l',[lerp(.14,.31,au),lerp(1.0,.96,au),lerp(-.18,.05,au)],[0,-1,.1],[-1,0,.0],[.6,.3,-.9],.42,{dau:.35,zei:.40});haeng(u,'r');u.updateMatrixWorld(true);const G=u.handpunkt('l',.115,.025);R.re.position.copy(G).add(V(-.108*sin(pen)*0,-.113,0));R.re.rotation.set(-.05,PI,pen,'YXZ');R.re.position.set(G.x+.113*sin(pen),G.y-.108*cos(pen),G.z-.03);R.re.updateMatrixWorld(true);
    for(const n of ['l','r'])armMisch(m,n,()=>frei(m,n,[.05,1.0,.24],[-.6,.1,.6],[-.2,-.9,-.2],[.9,-.4,-.3],.35),()=>frei(m,n,[.34,1.02,.26],[.6,.15,.7],[0,1,.2],[.8,-.6,-.3],.12,{spreiz:.4}),s1(t,TW+.02,TW+.32)*(n==='l'?1:.0));
    const RP=R.re.position.clone(),HK=h.k.kopf.getWorldPosition(V());h.schauFolge(t,[[-9,V(.1,1.5,1.2),.8],[.42,RP,.55,.3],[TL+.02,V(0,1.72,.6),.6,.2]]);
    const NK=m.k.kopf.getWorldPosition(V()),MK=u.k.kopf.getWorldPosition(V());m.schauFolge(t,[[-9,HK,.8],[TW+.03,MK,.85,.22],[TW+.75,V(-.05,1.5,.3),.7,.25]]);u.schauFolge(t,[[-9,HK,.8],[TW+.08,NK,.85,.22],[TW+.82,V(-.05,1.5,.3),.7,.25]]);
    mf(h,t,[[0,'braue',1.2],[TL-.12,'prustet',1],[TL+.03,'lacht',1.2]]);mf(m,t,[[0,'ertappt',1.1],[TL,'baff',.9],[TW,'ratlos',1.2]]);mf(u,t,[[0,'ertappt',1.1],[TL,'baff',.9],[TW,'ratlos',1.2]]);ST(u,t,1);kollRuhig(KO,t,HK,t>TL?'kichert':'gespannt');
    kamBahn(b,t,[[-1,[.0,1.60,-1.0],[.02,1.30,2.0],42.5],[0,[.0,1.60,-1.0],[.02,1.30,2.0],42.5],[TL-.06,[.0,1.60,-.95],[.02,1.31,2.0],42],[TL+.10,[.0,1.58,-.75],[.0,1.36,2.0],42],[TW-.0001,[.0,1.58,-.70],[.0,1.36,2.0],42],[TW,[.0,1.58,-.80],[.0,1.42,1.5],42],[E,[.0,1.58,-.68],[.0,1.43,1.5],41]]);mess(b,h.z,t,'Overall')}});
// ---------- 16 Er hat selbst was angestellt
const ertappt=S('16_ertappt',16,b=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'weg',regler:false,licht:HINTEN}),h=L.hausm(b,{zeichen:false}),KO=kollegen(b),TS=b.zeit(16,'selbst')-.05,TP=b.zeit(16,'angestellt')+.15,E=b.dauer;R.tuer(-1.45);
  return t=>{R.ve.setze(12.4,0,0);const du=s1(t,TS-.15,TS+.2);steh(h,[.05,0,2.05],PI+.08*sin(t*2.2),t,{beugen:.06+.08*du,tief:.02+.05*du,kopf:[.05*du,0,.05*sin(t*3)]});
    const mz=s1(t,.02,.30),ab=s1(t,TS+.15,TS+.45);armMisch(h,'l',()=>haeng(h,'l'),()=>armMisch(h,'l',()=>kneif(h,'l',haut(h,.55,8.05,.030).add(V(0,-.012*mz,0)),{finger:h._r_(-.30,.80,-.45).normalize(),flaeche:h._r_(-.7,-.1,-.6).normalize(),ellbogen:h._r_(1,.0,.2)}),()=>haeng(h,'l'),ab),mz);
    const ps=s1(t,TP-.30,TP);armMisch(h,'r',()=>haeng(h,'r'),()=>kuppe(h,'r',mund(h).add(h._r_(-.004,.012,.018)),{finger:h._r_(.16,.96,-.12).normalize(),flaeche:h._r_(.55,-.1,-.8).normalize(),ellbogen:h._r_(-.7,-.8,.3)},{}),ps);
    h.schauFolge(t,[[-9,V(.05,1.7,.4),.5],[.28,V(1.4,1.62,.9),.62,.18],[.28+.52,V(-1.4,1.62,.9),.62,.22],[TP-.10,V(-.02,1.62,.4),.75,.2]]);mf(h,t,[[0,'lacht',.5],[.16,'ertappt',1.25],[TP-.05,'psst',1.2]]);kollRuhig(KO,t,V(0,1.5,2),'gespannt');
    kamBahn(b,t,[[-1,[-.02,1.70,.72],[.04,1.655,2.0],33],[0,[-.02,1.70,.72],[.04,1.655,2.0],33],[E,[-.02,1.70,.86],[.04,1.655,2.0],32]])}});
export default [ohnein,schritte,wohin,lacht,ertappt];
