// Bild 4 bis 7: "Bezahlt!", die Nase am Teller, "Hä?", heimlich zur Theke
import {T,V,W,kf,lerp,clamp,umfass,flach,frei,kuppe,misch,armMisch,PI,sin,cos,abs,exp,kneif,s1,mund,mix,L,D,BR,mf,steh,haengt,mess,TH,SZ,THEKE,Y1,X1,huefte,auge,aufTisch,F,rede,kam,wander,ziegelteller,trag,tellerRand,krugHalt,leuteAn,kneipe,KOF,glock} from './ort.js';
const max=Math.max,min=Math.min;
// Koffer am Griff: Ort des Griffs in der Welt, yaw
export const kofferAn=(m,n,ko,G,yaw=0,{ell,neig=0}={})=>{ko.rotation.set(0,yaw,neig);ko.position.copy(G).sub(V(0,KOF.h+.060,0).applyEuler(ko.rotation));ko.updateMatrixWorld(true);if(m)umfass(m,n,G,{achse:X1.clone().applyEuler(ko.rotation),flaeche:V(0,-1,0),ellbogen:ell||m._r_((n==='l'?1:-1)*.7,-.7,-.4)},{r:.012,f:.85})};
const s4=F('4_bezahlt',8.87,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'h'),[te,sa]=wander(b),ko=D.koffer(b),mu=D.muenze(b),TK=9.20;
  return(T_,t)=>{r.tick(t);const auf=s1(T_,8.90,9.16),st=1-(1-clamp((T_-8.98)/.42))**2;r.stuhl.position.z=lerp(SZ-.12,-1.22,st);r.stuhl.rotation.y=-.25*st;
    const tap=T_>9.34?abs(sin((T_-9.34)*2*PI*2.2))*(1-s1(T_,9.95,10.1)):0;
    steh(p,[.24,0,-.62],.06,t,{tief:.02+.30*(1-auf),beugen:.10+.34*(1-auf)+.05*s1(T_,9.4,9.6),kopf:[.02,.05,-.03]});
    const G0=p._p(-.46,.72,.10),G1=V(-.20,TH+KOF.h+.064,-.02),u=s1(T_,8.90,TK),kg=mix(G0,G1,u).add(V(0,.10*sin(PI*u),0));kofferAn(null,'r',ko,kg,.10+.2*(1-u),{neig:0});ko.position.y+=.012*exp(-max(0,T_-TK)*16)*abs(sin((T_-TK)*40))*(T_>TK?1:0);ko.updateMatrixWorld(true);
    armMisch(p,'r',()=>umfass(p,'r',ko.localToWorld(V(0,KOF.h+.060,0)),{achse:X1,flaeche:V(0,-1,0),ellbogen:p._r_(-.8,-.4,-.4)},{r:.012,f:.85}),()=>kuppe(p,'r',V(.17,TH+.006+.075*tap,-.12),{finger:V(.25,-.80,.55).normalize(),flaeche:V(.1,-.6,-.75).normalize(),ellbogen:p._r_(-.85,-.35,-.3)}),s1(T_,TK+.02,TK+.24));mu.position.set(.17,TH,-.12);
    const Z=V(.74,1.12,-.30);armMisch(p,'l',()=>haengt(p,'l'),()=>frei(p,'l',[.40,1.30+.02*tap,.30],[.85,-.12,.42],[-.15,-.95,.1],[.35,-.9,-.3],.85,{zei:.04,dau:.55}),s1(T_,9.12,9.42));
    p.schauFolge(T_,[[8.87,V(.7,1.3,-.3),.8],[9.45,V(.72,1.45,-.4),.85,.2]]);mf(p,T_,[[8.87,'empoert',1.1],[9.35,'klage',1.1,.15]]);rede(b,p,t,3,0,5);
    G.h.dran(T_,t,{schau:V(.1,1.4,-.4),beugen:.06,mimik:[[8.87,'starrt',1],[9.6,'stolz',1,.3]]});
    steh(w,[.72+.06*s1(T_,8.87,9.6),0,-.80],-.42,t,{beugen:.02});trag(w,'l',te,w._p(.16,1.10+.008*sin(t*3),.34),{yaw:.2});huefte(w,'r');w.schau(auge(p),.8);mf(w,T_,[[8.87,'misstrau',.8],[9.6,'frech',1.2,.3]]);
    kam(b,T_,t,[[8.87,[.14,1.44,2.30],[.10,1.00,-.35],51],[10.43,[.13,1.42,2.18],[.10,1.01,-.35],51]],{schuettel:0});b.fokus(p,{blende:.003});mess(b,ko.zeichen_||r.zF,t,'4')}});
const s5=F('5_nase',10.43,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'ht'),[te,sa]=wander(b),ko=D.koffer(b),mu=D.muenze(b);r.stuhl.position.set(0,0,-1.22);r.stuhl.rotation.y=-.25;kofferAn(null,'r',ko,V(-.20,TH+KOF.h+.064,-.02),.10);mu.position.set(.17,TH,-.12);
  return(T_,t)=>{r.tick(t);// Teller: unter die Nase, dann nach rechts weg
    const an=s1(T_,10.43,10.78),wg=s1(T_,11.55,12.30),dr=s1(T_,12.30,12.85),fall=s1(T_,12.05,12.72),fang=s1(T_,12.74,13.05),wk=.10*sin((T_-12.7)*13)*exp(-max(0,T_-12.7)*4)*(T_>12.7?1:0);
    const TP=V(lerp(lerp(.55,.30,an),.86,wg)+.05*sin((T_-10.7)*4.6)*an*(1-wg),lerp(1.12,1.36,an)-.04*wg,lerp(-.34,-.30,an)+.05*wg);
    steh(p,[.06,0,-.64],.55+.25*fall,t,{beugen:.10+.16*an+.44*fall-.16*fang,neigen:-.05*fall+wk*.5,tief:.02+.05*fall*(1-fang),kopf:[-.10-.22*fall*(1-fang),0,wk]});
    const H=V(.17,TH,-.16);haengt(p,'r');armMisch(p,'l',()=>haengt(p,'l'),()=>armMisch(p,'l',()=>frei(p,'l',[.30,1.05,.42],[-.1,.1,1],[0,-1,0],[.8,-.6,-.3],.15,{spreiz:.4}),()=>aufTisch(p,'l',.40,-.22,{ein:.1}),fang),s1(T_,12.0,12.4));
    steh(w,[lerp(.72,1.02,dr),0,lerp(-.70,-.86,dr)],lerp(-.95,1.15,dr),t,{beugen:lerp(.12,.02,wg),neigen:.03,kopf:[0,.1,-.05]});const ti=w._p(.16,1.12,.36),Q=mix(TP,ti,s1(T_,12.2,12.7));trag(w,'l',te,Q,{yaw:.2+.2*dr,ell:w._r_(.7,-.8,-.1)});huefte(w,'r');
    w.schauFolge(T_,[[10.43,auge(p),.8],[12.40,w._p(.2,1.45,2),.6,.3]]);mf(w,T_,[[10.43,'charme',1.2],[11.55,'frech',1.2,.2],[12.6,'stolz',1,.3]]);rede(b,w,t,3,5,7);rede2(w,t);
    const nt=te.position.clone().add(V(0,.06,0));p.schau(T_<12.95?nt:V(1.2,1.4,-.6),.9);mf(p,T_,[[10.43,'klage',.7],[10.75,'riecht',1.2,.2],[11.7,'aha',.9,.2],[12.55,'schock',1,.12],[13.0,'hae',1,.2]]);
    G.h.dran(T_,t,{schau:nt,mimik:[[10.43,'stolz',1],[12.6,'lacht',.8,.2]]});G.t.dran(T_,t,{schau:auge(p),mimik:[[10.43,'froh',1]]});
    kam(b,T_,t,[[10.43,[.28,1.44,1.18],[.34,1.32,-.5],44],[11.55,[.30,1.44,1.10],[.36,1.32,-.5],44],[12.5,[.46,1.42,1.36],[.52,1.22,-.5],46],[13.3,[.46,1.42,1.34],[.52,1.22,-.5],46]]);b.fokus(p,{blende:.003})};function rede2(w,t){const a=(w._r2??=b.worte(4).slice(0,4));if(T0_(t)>11.4)w.reden(t,{worte:a})}function T0_(t){return t+10.43}});
// Hä? Teller geht hinter ihm hin und her
const s6=F('6_hae',13.30,b=>{const r=kneipe(b,{zeichen:false,}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'h'),[te,sa]=wander(b);r.stuhl.position.set(0,0,-1.22);r.stuhl.rotation.y=-.25;
  return(T_,t)=>{r.tick(t);const u=.5-.5*cos(PI*clamp((T_-13.30)/.55)),v=.5-.5*cos(PI*clamp((T_-14.05)/.50)),q=u-v,X=lerp(.72,1.02,q),y=1.13+.05*sin(PI*q);te.leg(X,y,-.10,.2);
    steh(p,[.56,0,.90],.18+.30*s1(T_,14.45,14.8),t,{beugen:.02,kopf:[.02,.04,-.10*s1(T_,13.4,13.6)*(1-s1(T_,14.4,14.6))]});haengt(p,'l');const kr=.012*sin(T_*26),kk=s1(T_,13.32,13.56)*(1-s1(T_,14.42,14.72));armMisch(p,'r',()=>haengt(p,'r'),()=>{const Z=p.k.kopf.localToWorld(V(-.088+kr*.4,.135+kr,.030));kneif(p,'r',Z,{finger:p._r_(.55,.62,-.30).normalize(),flaeche:p._r_(.70,-.60,-.1).normalize(),ellbogen:p._r_(-1,-.1,.35)},{mit:.35,rin:.45,kle:.5,dau:.2})},kk);
    p.schauFolge(T_,[[13.3,V(.75,1.6,2.8),.8],[14.42,V(2.4,1.15,-2.2),.95,.24]]);mf(p,T_,[[13.3,'hae',1.2],[14.55,'aha',1.05,.15]]);
    steh(w,[.60,0,-.58],.30,t,{beugen:.10});haengt(w,'r');armMisch(w,'l',()=>frei(w,'l',[.20,1.12,.34],[-.1,.1,1],[0,1,0],[.8,-.8,-.2],.15),()=>tellerRand(w,'l',te,V(-.60,0,-.8)),1-s1(T_,13.62,13.8)*(1-s1(T_,14.12,14.3)));huefte(w,'r');w.schau(te.position,.8);mf(w,T_,[[13.3,'charme',1]]);
    G.h.dran(T_,t,{halte:0,andere:1,beugen:.12,schau:te.position,mimik:[[13.3,'froh',1]]});armMisch(G.h,'r',()=>aufTisch(G.h,'r',1.12,-.24),()=>tellerRand(G.h,'r',te,V(.45,-.05,-.9)),s1(T_,13.36,13.58)*(1-s1(T_,14.40,14.6)));
    kam(b,T_,t,[[13.30,[.70,1.54,2.86],[.66,1.42,0],43],[14.97,[.72,1.54,2.72],[.70,1.42,0],43]]);b.fokus(p,{blende:.003})}});
// Heimlich an der Theke entlang
export const ZT=[2.02,THEKE.h+.002,-2.42];
const s7=F('7_heimlich',14.97,b=>{const r=kneipe(b,{}),p=L.paul(b),w=L.wirtin(b),G=leuteAn(b,'hd'),[tz,zb]=ziegelteller(b),ko=D.koffer(b),k2=D.krug(b,{voll:.1});tz.leg(...ZT,.0);r.stuhl.position.set(0,0,-1.22);const TA=16.50,TB=17.12;
  return(T_,t)=>{r.tick(t);const x=kf(T_,[[14.97,1.30],[TA,1.70],[TB,1.70],[17.4,1.78]]),fr=T_>TA&&T_<TB?0:1,gr=s1(T_,17.22,17.62),ph=(T_-14.97)*2.1,go=T_<TA?1-s1(T_,TA-.15,TA):0;
    steh(p,[x,0,-1.72],.05+.75*gr,fr?t:TA-14.97,{tief:.0,beugen:.12+.04*sin(ph*PI)*go,kopf:[.02,0,0]});for(const [n,s] of [['l',1],['r',-1]]){const a=ph%1,g=(n==='l'?sin(PI*2*a):-sin(PI*2*a)),he=max(0,g)*go;p.fuss(n,p._p(s*.12+.10*(a-.5)*(n==='l'?1:-1)*go,.055+.07*he,.02),{spitze:.55})}p.updateMatrixWorld(true);
    // Koffer flach vor dem Bauch, Hände an den Seitenkanten; zum Greifen wandert er in die Rechte
    const K0=p._p(0,.86+.012*abs(sin(ph*PI))*go,.33),K1=p._p(-.20,.72,.24),kp=mix(K0,K1,gr);ko.position.copy(kp);ko.rotation.set(0,p.rotation.y*(1-gr)+.15*gr,0);ko.updateMatrixWorld(true);
    flach(p,'r',ko.localToWorld(V(-KOF.b/2-.002,.20,-.01)),{finger:p._r_(.22,.10,1).normalize(),flaeche:X1.clone().applyEuler(ko.rotation),ellbogen:p._r_(-.8,-.8,-.4)},.12,{dau:.05});
    armMisch(p,'l',()=>flach(p,'l',ko.localToWorld(V(KOF.b/2+.002,.20,-.01)),{finger:p._r_(-.22,.10,1).normalize(),flaeche:X1.clone().applyEuler(ko.rotation).negate(),ellbogen:p._r_(.8,-.8,-.4)},.12,{dau:.05}),()=>tellerRand(p,'l',tz,V(-.55,.15,.85),{ell:p._r_(.7,-.8,-.2)}),gr);
    p.schauFolge(T_,[[14.97,V(2.3,1.45,-1.2),.7],[15.9,V(2.0,1.1,-2.3),.8,.25],[TA-.05,V(1.3,2.7,1.2),.8,.12],[TB+.05,V(2.1,1.1,-2.4),.9,.2]]);mf(p,T_,[[14.97,'schleich',1.2],[TA-.05,'starr',1.2,.1],[TB+.02,'schleich',1.3,.15]]);
    const um=s1(T_,TA-.22,TA+.02)*(1-s1(T_,TB-.12,TB+.12));steh(w,[2.22,0,-1.30],lerp(1.35,-.95,um),t,{beugen:.04,neigen:.04*um,kopf:[0,0,.10*um]});k2.visible=true;const KW=w._p(.05,1.12,.30);krugHalt(w,'r',k2,KW,{});flach(w,'l',KW.clone().add(w._r_(.052,.10+.02*sin(T_*9)*(1-um),.0)),{finger:w._r_(-.5,.2,.8).normalize(),flaeche:w._r_(-1,0,-.1),ellbogen:w._r_(.8,-.7,-.2)},.3);w.schau(um>.4?auge(p):w._p(0,1.3,2),.8);mf(w,T_,[[14.97,'ruhig',1],[TA-.1,'misstrau',1.3,.12],[TB,'ruhig',1,.2]]);
    G.h.dran(T_,t,{schau:V(1.7,1.2,.6),mimik:[[14.97,'stolz',1]]});G.d.dran(T_,t,{schau:V(1.5,1.2,.3),mimik:[[14.97,'ruhig',1]]});
    kam(b,T_,t,[[14.97,[1.80,1.66,1.60],[1.56,1.07,-1.75],37],[16.3,[1.80,1.66,1.45],[1.80,1.09,-1.75],36],[17.80,[1.82,1.66,1.30],[1.86,1.09,-1.75],36]]);b.fokus(p,{blende:.003});mess(b,ko.zeichen_||r.zF,t,'7')}});
export default {s4,s5,s6,s7};
