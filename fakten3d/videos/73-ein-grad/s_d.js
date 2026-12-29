// Bilder 17–22: Profis, Umfrage, Was denn, Nora friert, Murat schwitzt, Moment!
import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,umfass,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,L,D,P,S,X1,Y1,Z1,steh,sitzt,mf,haeng,huefte,auge,mess,amKnopf,amRand,amRandV,legR,zitter,puls,fall,wegGeh,drohen} from './platz.js';
import {kollegen} from './s_a.js';import {stirnband} from './s_b.js';import {HINTEN,kollRuhig} from './s_c.js';import {werkstatt,BH} from './orte2.js';
const {TH,RY}=P,max=Math.max,min=Math.min;
const profis=b=>{const A=L.profi1(b),B=L.profi2(b),C=L.profi3(b);const st=(t,x={})=>{steh(A,[0,0,-.40],0,t,{beugen:.10,...(x.a||{})});steh(B,[-.42,0,-.56],.16,t+1,{beugen:.10,...(x.b||{})});steh(C,[.43,0,-.54],-.18,t+2,{beugen:.10,...(x.c||{})})};return{A,B,C,st}};
const aufBank=(m,n,x,z)=>flach(m,n,V(x,BH+.012,z),{finger:m._r_((n==='l'?-1:1)*.35,0,1).normalize(),flaeche:V(0,-1,0),ellbogen:m._r_((n==='l'?1:-1)*.9,.1,-.5)},.12);
// ---------- 17 Fachzeitschrift
const zeit=S('17_zeitschrift',17,b=>{const R=werkstatt(b),Q=profis(b),{A,B,C}=Q,rk=D.rollkarton(b),TF=b.zeit(18,'Habt')-.05,TK=b.zeit(18,'auch')-.05,E=b.dauer;
  return t=>{const bl=s1(t,TF-.12,TF+.40),le=s1(t,.25,.60)*(1-s1(t,TF-.75,TF-.40)),li=s1(t,.55,TF-.75);R.zs.blatt(bl,t);R.zs.re.visible=true;
    const nk=s1(t,TK,TK+.25);Q.st(t,{c:{beugen:.12-.05*nk}});const fz=t>TF+.15;R.zs.updateMatrixWorld(true);const ec=R.zs.localToWorld((R.zs.ecke||V(.2,.01,.1)).clone());
    const w=bl>.01&&bl<.99;armMisch(A,'l',()=>{const h=aufBank(A,'l',.25-.09*le,-.02+le*(-.03+.13*li));return h},()=>kneif(A,'l',ec,{finger:V(-.35,-.55,.65).normalize(),flaeche:V(-.3,-.8,-.4).normalize(),ellbogen:V(.9,-.2,-.5)}),min(1,sin(PI*clamp(bl))*3));aufBank(A,'r',-.25,-.02);aufBank(B,'l',-.37,-.21);aufBank(B,'r',-.62,-.20);aufBank(C,'r',.37,-.20);haeng(C,'l');
    const ZP=V(.03,BH+.02,.12),KA=V(0,1.5,2.2);for(const [m,d] of [[A,0],[B,.06],[C,.12]])m.schauFolge(t,[[-9,ZP,.8],[TF+.55+d,V(d?m.position.x*-1:.5,1.5,-.4),.7,.2],[TF+1.0+d,KA,.7,.22]]);
    mf(A,t,[[0,'ruhig',1],[TF+.25,'baff',.9],[TF+1.0,'ertappt',1.1]]);mf(B,t,[[0,'ruhig',1],[TF+.31,'baff',1],[TF+1.06,'unschuld',1.1]]);mf(C,t,[[0,'schlau',.7],[TF+.37,'schreck',1],[TF+1.12,'ertappt',1.2]]);
    // Karton auf dem Rollbrett: der Junge schiebt ihn mit dem Fuß weg
    const v=max(0,t-TK-.17);const kz=.46+.62*(1-exp(-v*1.5));rk.position.set(-.10+.20*(1-exp(-v*1.5)),0,kz);rk.rotation.y=.16*(1-exp(-v*1.8));{const f1=s1(t,TK-.05,TK+.17),z1=s1(t,TK+.55,TK+.85),fz_=min(kz-.255,.30);A.fuss('l',V(lerp(.09,.02,f1),lerp(0,.17,f1)*(1-z1),lerp(-.40,fz_,f1*(1-z1*.8))),{spitze:-.35*f1*(1-z1)})}
    kamBahn(b,t,[[-1,[.10,1.62,1.75],[0,1.31,-.25],54],[0,[.10,1.62,1.75],[0,1.31,-.25],54],[TF-.25,[.06,1.66,1.60],[0,1.29,-.25],54],[TF+.30,[.03,2.02,1.02],[0,1.17,-.15],53],[TK-.0001,[.03,2.02,1.00],[0,1.17,-.15],53],[TK,[.30,.98,2.95],[0,.10,.4],46],[E,[.26,1.0,3.05],[0,.12,.4],46]]);if(t>=TK){mess(b,rk.z,t,'Karton')}}});
// ---------- 18 Kleine Umfrage: zwei melden sich
const umfrage=S('18_umfrage',19,b=>{const R=werkstatt(b),Q=profis(b),{A,B,C}=Q,TD=b.zeit(20,'Die')-.05,TJ=b.zeit(20,'Ja')-.05,E=b.dauer;R.zs.blatt(1);
  return t=>{const h1=s1(t,TD+.15,TD+.80),h2=s1(t,TD+.55,TJ+.05),kn=s1(t,TD+.7,TD+.9)*(1-s1(t,E-.35,E));Q.st(t,{a:{beugen:.05,kopf:[0,0,.04*sin(t*2)]},b:{beugen:.04,kopf:[0,.26*sin(t*11)*kn,0]},c:{beugen:.05}});
    aufBank(A,'l',.22,-.04);aufBank(B,'l',-.37,-.21);aufBank(B,'r',-.62,-.20);aufBank(C,'r',.37,-.20);
    const hoch=(m,n,u,q)=>armMisch(m,n,()=>aufBank(m,n,m.position.x+(n==='l'?.24:-.2),-.04),()=>frei(m,n,[.13,1.93*(m.groesse||1.75)/1.75+.012*sin(t*4+q),.12],[-.05,1,.05],[-.15,0,1],[1,-.2,.2],.08,{spreiz:.35}),u);hoch(A,'r',h1,0);hoch(C,'l',h2,1);
    const O=V(.3,2.75,.6),O2=V(-.5,2.75,.6),K=V(0,1.55,2.4);A.schauFolge(t,[[-9,O,.8],[TD+.2,K,.7,.3],[TJ+.35,V(.6,1.5,-.4),.6,.2]]);B.schauFolge(t,[[-9,O2,.8],[TD+.55,V(.2,1.5,.2),.7,.3],[TJ+.35,V(.5,1.6,-.3),.7,.2]]);C.schauFolge(t,[[-9,O2,.8],[TD+.6,K,.7,.3]]);
    mf(A,t,[[0,'himmel',1.1],[TD+.2,'ertappt',1.15]]);mf(B,t,[[0,'himmel',1.1],[TD+.5,'gespannt',1],[TJ+.35,'braue',1.1]]);mf(C,t,[[0,'backen',1.15],[TJ+.05,'ertappt',1.25]]);
    kamBahn(b,t,[[-1,[.02,1.62,2.20],[.01,1.46,-.5],50],[0,[.02,1.62,2.20],[.01,1.46,-.5],50],[E,[.02,1.62,2.05],[.01,1.50,-.5],50]])}});
// ---------- Dreierbild im Büro: Murat links (x+), Hausmeister Mitte, Nora rechts
export const trio=(b,o={})=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'weg',licht:{...HINTEN,ziel:[0,1,1.6]},...o}),m=L.nora(b),u=L.murat(b),h=L.hausm(b,{zeichen:o.zeichen??true}),ST=stirnband(b),KO=kollegen(b);R.stM.position.set(1.95,0,.6);R.tuer(-1.45);return{R,m,u,h,ST,KO}};
export const NP=[-.43,0,1.46],MP=[.45,0,1.48],HP=[.0,0,1.75];
// Nora hält den Regler vor dem Bauch, Vorderseite zur Kamera
export const noraHaelt=(R,m,t,o={})=>{R.re.position.copy(m._p(o.x??.03,(o.y??1.0)+.004*sin(t*3),o.z??.33));R.re.rotation.set(-.12,m.rotation.y+(o.dr||0),o.ro||0,'YXZ');R.re.updateMatrixWorld(true);amRand(m,'l',R.re,1,{dy:-.03})};
// ---------- 19 Was denn?
const wasdenn=S('19_wasdenn',21,b=>{const {R,m,u,h,ST,KO}=trio(b),E=b.dauer,TZ=b.zeit(21,'denn')+.30;
  return t=>{R.ve.setze(12.4,0,0);const ki=s1(t,.05,.40);const z=s1(t,TZ,TZ+.2);steh(m,[NP[0]+zitter(t,.004*z),0,NP[2]],PI-.10,t,{kopf:[0,.0,-.20*ki],tief:.02+.03*z});steh(u,MP,PI+.12,t+1,{kopf:[0,0,.20*ki]});steh(h,HP,PI,t,{beugen:.02});
    noraHaelt(R,m,t);frei(m,'r',[.09,1.10+zitter(t,.006*z),.24],[.75,.35,.3],[0,-.3,-1],[.9,-.5,-.2],.4);haeng(u,'l');haeng(u,'r');haeng(h,'l');
    const fi=s1(t,.55,.85);armMisch(h,'r',()=>kuppe(h,'r',haut(h,-.42,7.05,.012),{finger:h._r_(.35,.85,-.35).normalize(),flaeche:h._r_(.5,0,-.85).normalize(),ellbogen:h._r_(-1,-.3,.2)},{}),()=>drohen(h,'r',[.20,1.60,.26]),fi);
    const HK=h.k.kopf.getWorldPosition(V());m.schauFolge(t,[[-9,HK,.55],[TZ+.05,V(-.05,1.4,.2),.6,.2]]);u.schau(HK,.5);h.schauFolge(t,[[-9,V(.0,1.6,.2),.6],[.6,V(-.5,1.45,1.1),.55,.25]]);mf(m,t,[[0,'ratlos',1.2],[TZ,'friert',1.2]]);mf(u,t,[[0,'ratlos',1.2]]);mf(h,t,[[0,'kichert',1.1],[.6,'schlau',1.1]]);ST(u,t,1);kollRuhig(KO,t,V(0,1.5,2),'gespannt');
    kamBahn(b,t,[[-1,[0,1.60,-1.0],[0,1.34,1.7],41],[0,[0,1.60,-1.0],[0,1.34,1.7],41],[E,[-.03,1.58,-.90],[-.03,1.35,1.7],40.5]]);mess(b,h.z,t,'Overall19')}});
// Großaufnahme Knopf: Finger drehen
const GR={mit:.55,zur:.018,tief:.062,kipp:.06,f:.24,je:{spreiz:.8,dau:-.35,kle:.30}};
const vorSich=(m,R,t,hn,kn,o)=>{R.re.position.copy(m._p(0,(kn==='r'?1.02:1.10)+.003*sin(t*3),.40));R.re.rotation.set(-.62,m.rotation.y+PI,0,'YXZ');R.re.updateMatrixWorld(true);amRand(m,hn,R.re,hn==='l'?-1:1,{dy:-.05,ell:m._r_(hn==='l'?.9:-.9,-.7,0)});amKnopf(m,kn,R.re,o)};
// Blick der Figur auf den Regler in ihrer Hand (Vorderseite zu ihr)
const knopf=(b,m,R,t)=>{const C=m._p(.0,1.56,.17),Z=R.re.localToWorld(V(0,.019,.05));b.kamera([C.x,C.y,C.z],[Z.x,Z.y,Z.z],m.teile.schal?27:26,{t})};
// ---------- 20 Nora friert
const friert=S('20_friert',22,b=>{const {R,m,u,h,ST,KO}=trio(b,{zeichen:false}),TD=b.zeit(23,'dreht')-.10,TA=b.zeit(24)-.08,E=b.dauer,w1=b.worte(24),w2=b.worte(25).slice(0,2);
  return t=>{R.ve.setze(12.4,0,0);const z=1-s1(t,TA-.15,TA+.05),warm=1-z;steh(m,[NP[0]+zitter(t,.005*z),0,NP[2]],PI-.05,t,{tief:.03*z,beugen:.05*z-.06*warm,kopf:[-.10*warm,0,zitter(t,.02*z)+.07*sin(t*2)*warm]});R.re.dreh(lerp(-1,1,s1(t,TD+.05,TA-.10)));noraHaelt(R,m,t,{y:.93});
    const g=s1(t,TD-.35,TD),lo=s1(t,TA+.10,TA+.40);armMisch(m,'r',()=>flach(m,'r',m._p(.09,1.17+zitter(t,.006),.17),{finger:m._r_(.80,.45,.0).normalize(),flaeche:m._r_(0,0,-1),ellbogen:m._r_(-.9,-.6,.1)},.3),()=>armMisch(m,'r',()=>amKnopf(m,'r',R.re,{w0:-.45}),()=>kneif(m,'r',m._p(-.075,1.235,.165),{finger:m._r_(.5,.75,-.3).normalize(),flaeche:m._r_(.3,-.1,-.9).normalize(),ellbogen:m._r_(-.9,-.5,.1)}),lo),g);
    m.schauFolge(t,[[-9,V(-.35,1.5,.2),.6],[TD-.30,R.re.position.clone(),.55,.2],[TA-.02,V(-.40,1.62,.2),.6,.2]]);mf(m,t,[[0,'friert',1.3],[TA-.02,'selig2',1.05]]);m.reden(t,{worte:w1});if(t>TA+.3)m.reden(t,{worte:w2});steh(u,MP,PI+.12,t+1);steh(h,HP,PI,t);h.schau(m.k.kopf.getWorldPosition(V()),.7);mf(h,t,[[0,'kichert',1]]);kollRuhig(KO,t,V(0,1.5,2),'gespannt');ST(u,t,1);haeng(u,'l');haeng(u,'r');haeng(h,'l');haeng(h,'r');
    m.teile.schal.visible=!(t>=TD-.02&&t<TA-.05);if(t>=TD-.02&&t<TA-.05){vorSich(m,R,t,'l','r',{w0:-.55,...GR});knopf(b,m,R,t)}else kamBahn(b,t,[[-1,[-.50,1.44,.30],[-.46,1.375,1.5],31],[0,[-.50,1.44,.30],[-.46,1.375,1.5],31],[TD-.03,[-.50,1.44,.36],[-.46,1.375,1.5],31],[TA-.05,[-.42,1.45,.36],[-.46,1.385,1.5],31],[E,[-.42,1.46,.44],[-.46,1.395,1.5],30]]);b.fokus(m.k.kopf,{blende:t>=TD-.02&&t<TA-.05?0:.8})}});
// ---------- 21 Murat dreht zurück
const zurueck=S('21_zurueck',25,b=>{const {R,m,u,h,ST,KO}=trio(b,{zeichen:false}),TA=b.zeit(26)-.08,E=b.dauer,w1=b.worte(26),w2=b.worte(27).slice(0,2);
  return t=>{R.ve.setze(12.4,0,0);steh(m,NP,PI-.15,t);R.re.dreh(lerp(1,-1,s1(t,.12,TA-.25)));haeng(m,'r');const ge=s1(t,TA-.10,TA+.30);steh(u,[MP[0]-.06*(1-ge),0,MP[2]],PI+.12-.35*(1-ge),t,{beugen:.06*(1-ge)-.10*ge,kopf:[-.14*ge,0,.08*sin(t*2)*ge]});
    if(t>=TA-.18)noraHaelt(R,m,t);else{R.re.position.copy(u._p(0,1.10,.40));R.re.rotation.set(-.62,u.rotation.y+PI,0,'YXZ');R.re.updateMatrixWorld(true)}
    armMisch(u,'l',()=>amKnopf(u,'l',R.re,{w0:.45}),()=>frei(u,'l',[.50,1.34+.03*sin(t*3),.12],[.85,.35,.2],[0,.2,1],[.2,-.9,-.3],.10,{spreiz:.6}),ge);armMisch(u,'r',()=>haeng(u,'r'),()=>frei(u,'r',[.50,1.34+.03*sin(t*3+1),.12],[.85,.35,.2],[0,.2,1],[.2,-.9,-.3],.10,{spreiz:.6}),ge);
    u.schauFolge(t,[[-9,R.re.position.clone(),.7],[TA-.12,V(.52,1.85,.2),.6,.25]]);mf(u,t,[[0,'schlau',1],[TA-.05,'selig2',1.1]]);u.reden(t,{worte:w1});if(t>TA+.3)u.reden(t,{worte:w2});ST(u,t,1);
    steh(h,[-.02,0,2.05],PI,t,{beugen:.08*abs(sin(t*9))*.4});haeng(h,'l');flach(h,'r',mund(h).add(h._r_(-.01,-.040,.030)),{finger:h._r_(.85,.45,-.1).normalize(),flaeche:h._r_(.1,0,-1).normalize(),ellbogen:h._r_(-.9,-.5,.2)},.15);h.schau(u.k.kopf.getWorldPosition(V()),.7);mf(h,t,[[0,'kichert',1.2]]);m.schau(u.k.kopf.getWorldPosition(V()),.7);mf(m,t,[[0,'empoert',.8]]);kollRuhig(KO,t,V(0,1.5,2),'gespannt');
    if(t<TA-.18){haeng(m,'l');vorSich(u,R,t,'r','l',{w0:.55,...GR});knopf(b,u,R,t)}else kamBahn(b,t,[[TA-.18,[.36,1.60,-.02],[.34,1.56,1.5],38],[E,[.36,1.60,.12],[.34,1.565,1.5],37]]);b.fokus(u.k.kopf,{blende:t<TA-.18?0:.6})}},'Murat');
// ---------- 22 Moment. Der Regler ist doch ab!
const moment=S('22_moment',27,b=>{const {R,m,u,h,ST,KO}=trio(b),TR=b.zeit(28,'Regler')-.05,TB=b.zeit(28,'ab')-.04,E=b.dauer;R.re.dreh(-1);
  return t=>{R.ve.setze(12.4,0,0);const s=s1(t,TB,TB+.14);steh(m,NP,PI-.10,t*.35,{beugen:-.03*s});steh(u,MP,PI+.12,t*.35+1,{beugen:-.03*s});steh(h,HP,PI,t);
    const hb=s1(t,TR-.1,TR+.25);noraHaelt(R,m,t*.4,{x:-.08,y:lerp(.96,1.08,hb),z:lerp(.33,.40,hb)});haeng(m,'r');
    const a=1-s1(t,.10,.55);for(const n of ['l','r'])armMisch(u,n,()=>haeng(u,n),()=>frei(u,n,[.46,1.30,.14],[.85,.35,.2],[0,.2,1],[.2,-.9,-.3],.10,{spreiz:.6}),n==='r'?a:0);haeng(h,'l');const mz=1-s1(t,TB+.45,TB+.75);armMisch(h,'r',()=>haeng(h,'r'),()=>flach(h,'r',mund(h).add(h._r_(-.01,-.040,.030)),{finger:h._r_(.85,.45,-.1).normalize(),flaeche:h._r_(.1,0,-1).normalize(),ellbogen:h._r_(-.9,-.5,.2)},.15),mz);
    const RP=R.re.position.clone(),HK=h.k.kopf.getWorldPosition(V()),V0=V(-.05,1.55,-.5);m.schauFolge(t,[[-9,V0,.6],[TR,RP,.75,.22],[TB+.55,HK,.9,.35]]);u.schauFolge(t,[[-9,V0,.6],[TR+.10,RP,.75,.22],[TB+.65,HK,.9,.35]]);h.schau(RP.clone().lerp(V0,.6),.6);
    mf(m,t,[[0,'selig',.6],[.14,'gespannt',1],[TB,'platt',.95],[TB+.7,'ratlos',1.2]]);mf(u,t,[[0,'selig',.8],[.18,'gespannt',1],[TB+.03,'platt',.95],[TB+.8,'ratlos',1.2]]);mf(h,t,[[0,'kichert',1.1],[TB+.6,'stolz',1.1]]);ST(u,t,1);kollRuhig(KO,t,V(0,1.4,1.6),t>TB?'baff':'gespannt');
    kamBahn(b,t,[[-1,[0,1.58,-.25],[0,1.47,1.6],46],[.12,[0,1.58,-.25],[0,1.47,1.6],46],[TB-.05,[0,1.60,-1.05],[0,1.28,1.7],40.3],[E,[0,1.60,-.95],[0,1.29,1.7],40]]);mess(b,h.z,t,'Overall22')}},'Moment',-.05);
export default [zeit,umfrage,wasdenn,friert,zurueck,moment];
