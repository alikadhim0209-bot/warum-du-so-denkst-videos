// Szenen 15 bis 20 (Bauhelme, dritte Tür)
import {auge,T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,weg,L,D,P,mf,S,steh,haengt,mess,kamA,KA,GX,GZ,GUX,SX,SZ,yawZu,tuerZug,tausch,bankgast,haltPlan,fremd,milaSteht,haltBecher,haltLoeffel,gustavSitzt,randOrt,E,TW,TZ,TY,geht,kante} from './ort.js';
export const RW=-.90,RY=.62;   // Gustavs Platz am Rand
// Becher links in Milas Hand, immer gleich
export const becherLinks=(M,c,t,{C=[.14,1.13,.27],yaw=0}={})=>haltBecher(M,'l',c,M._p(C[0],C[1]+.006*sin(t*2),C[2]),{yaw:M.rotation.y+yaw,auf:M._r_(.05,1,.08)});
// ---------- „Sag ich doch“: Klopfen auf Gustavs Schulter
const klopf=S('15_sagich',18,b=>{const r=P.platz(b,{auf:.7}),M=L.mila(b),G=L.gustav(b),O=L.oma(b),Z=D.zeitung(b),c=D.becher(b),l=D.loeffel(b),W=b.worte(18).slice(0,3).concat(b.worte(19).slice(0,5)),p=randOrt(1.05),K=[.42,.70,1.02,2.55].map(x=>x);D.tasche(b,G,{zeichen:false});
  return t=>{r.tick(t);bankgast(b,O,t+4,Z,{});gustavSitzt(G,t,1.05,.30,{op:{beugen:.05+.02*K.reduce((a,k)=>a+exp(-(((t-k-.04)/.06)**2)),0),neigen:-.02}});G.schauFolge(t,[[0,V(p.x+.75,1.62,p.z+.25),.8],[2.35,V(-1.6,1.4,6),.7,.35]]);mf(G,t,[[0,'nett63',.8],[1.7,'stutzt63',1,.3],[2.6,'peinlich63',.9,.3]]);
    const x=p.x+.62,z=p.z+.10;steh(M,x,z,.12-.45*(1-s1(t,1.55,1.9)),t,{beugen:.06+.03*sin(t*5),neigen:.05,kopf:[0,0,.03*sin(t*6)]});M.schauFolge(t,[[0,V(p.x,1.42,p.z+.2),.85],[1.62,V(-1.7,1.5,6),.7,.3]]);mf(M,t,[[0,'schalk63',1.1],[.55,'grinst63',1.1,.2],[1.6,'spott63',1.1,.2]]);M.reden(t,{worte:W});becherLinks(M,c,t,{C:[.13,1.16,.26],yaw:-.05});l.setze(c.localToWorld(V(-.012,.065,.012)),V(-.35,1,.10),V(0,0,1));
    const kl=Math.max(...K.map(k=>exp(-(((t-k+.13)/.07)**2)))),S_=G.k.oa_l.getWorldPosition(V()).add(V(.035,.050+.10*kl,.0));flach(M,'r',S_,{finger:V(-.75,-.15,.55).normalize(),flaeche:V(-.10,-1,0).normalize(),ellbogen:M._r_(-.8,-.6,-.3)},.18,{spreiz:.2});
    b.kamera([-2.78+.04*t,1.60,5.75-.12*t],[-2.32,1.33,2.9],38,{t});b.fokus(M,{blende:.0012})}});
// ---------- Bauhelme auf, hinter dem Bauzaun
const helme=S('16_helme',19,b=>{const r=P.platz(b,{auf:.6,ziel:[5.6,.8,1.4],weite:4.5}),A=L.fremdA(b,{helm:1}),B=L.fremdB(b,{helm:1}),Zn=D.bauzaun(b,[5.6,0,1.9]),T1=b.zeit(19,'Bauhelme'),T2=b.zeit(19,'auf')+.05;
  return t=>{r.tick(t);for(const [m,x,T0,bl] of [[A,5.22,T1-.05,.4],[B,6.02,T1+.18,-.4]]){const sg=x<5.6?1:-1;steh(m,x,1.32,sg*.10,t,{beugen:.03+.05*exp(-(((t-T2-.02)/.08)**2)),tief:.01+.012*exp(-(((t-T2)/.07)**2))});m.schauFolge(t,[[0,V(5.6,1.70,3.2),.6],[T2+.12,V(x+sg*.6,1.72,1.45),.75,.25]]);const u=1-s1(t,T0,T2),A_=achsen(m),h=m.zubehoer.hut;h.position.y=.26*u;h.position.z=.03*u;h.rotation.x=-.25*u;h.updateMatrixWorld(true);
      // Hände seitlich am Helmrand, drücken ihn herunter
      const R=(s)=>m.k.kopf.localToWorld(V(s*.098,.118+h.position.y,.02+h.position.z)),lo=0;for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>flach(m,n,R(s),{finger:m._r_(-s*.12,.9,.35),flaeche:m._r_(-s,.05,0),ellbogen:m._r_(s*1,-.45,.15)},.22,{spreiz:.15,dau:.1}),()=>haengt(m,n),lo);
      mf(m,t,[[0,'schalk63',1],[T2+.05,'grinst63',1.1,.15]])}
    b.kamera([5.55-.10*t,1.62,4.55-.12*t],[5.61,1.33,1.4],41,{t});b.fokus(A,{blende:.0025});mess(b,Zn.zeichen,t,'16 Zaun')}},'Da');
// ---------- Mila erklärt einem Bauarbeiter den Weg: sie sieht nur Helm und Weste
const wegz=S('17_weg',20,b=>{const r=P.platz(b,{auf:.75}),M=L.mila(b),A=L.fremdA(b,{helm:1}),O=L.oma(b),Z=D.zeitung(b),c=D.becher(b),l=D.loeffel(b),pl=D.plan(b),T1=b.zeit(20,'einem')-.10,G=L.gustav(b);
  return t=>{r.tick(t);bankgast(b,O,t+8,Z);gustavSitzt(G,t,RW,1.9);G.schau(V(GX,1.5,GZ),.6);const vorn=t>=T1;milaSteht(M,t,{dreh:.30,huefte:[0,0],op:{beugen:.05,drehen:.08*sin(t*1.8)},breit:.12});becherLinks(M,c,t);
    const w=t*3.4;const Z_=M._p(-.05+.06*sin(w),1.44+.04*sin(w*1.7),.50);haltLoeffel(M,'r',l,Z_,M._r_(.80,.38,.45),{fl:M._r_(.1,-.75,-.6)});
    M.schauFolge(t,[[0,V(SX,1.86,SZ),.9],[.95,V(-2.4,1.5,-.4),.5,.3],[T1,V(SX,1.92,SZ),.9,.01],[T1+.75,V(-2.2,1.55,-.9),.55,.3],[T1+1.35,V(SX,1.30,SZ+.1),.85,.25]]);mf(M,t,[[0,'schalk63',.8],[T1,'eifrig63',1.1],[T1+1.3,'nett63',1.2,.3]]);if(t<T1+1.7)M.reden(t+2,{staerke:.85});
    fremd(A,t,{mimik:[[0,'fragt63',1]],op:{kopf:[.10*Math.max(0,sin(t*5)),0,0]}});haltPlan(A,pl,t);
    if(!vorn){b.kamera([.66,1.68,2.05-.10*t],[-.08,1.50,-.6],45,{t});b.fokus(A,{blende:.002})}
    else{const u=(t-T1)/1.7;b.kamera([.60-.06*u,1.66,-.98+.10*u],[.0,1.44,.72],40,{t});b.fokus(M,{blende:.004});mess(b,r.schild,t,'17 Schild')}}});
// ---------- Kichernd: Mila macht Gustav nach, hinter ihr wächst die Tür ins Bild
export const T3=47.18-1.5;
const kichern=S('18_kichern',21,b=>{const r=P.platz(b,{auf:.95}),M=L.mila(b),G=L.gustav(b),c=D.becher(b),l=D.loeffel(b),W=b.worte(22).slice(0,4),TR=b.zeit(22,'Der')-.05,TE=b.zeit(22,'weiter'),R1=b.zeit(22,'Rums');D.tasche(b,G,{zeichen:false});
  return t=>{r.tick(t);
    const na=t>TR;milaSteht(M,t,{dreh:na?.26:-1.02,huefte:[0,0],breit:.12,op:{beugen:.05+.05*abs(sin(t*9))*(1-s1(t,1.4,1.7))+.025*sin(t*3),neigen:.06*sin(t*4.2),drehen:.12*sin(t*3.1)}});becherLinks(M,c,t,{C:[.10,1.13,.29]});
    const w=t*(5.2),gr=na?1.5:1;haltLoeffel(M,'r',l,M._p(-.25+.11*gr*sin(w),(na?1.44:1.38)+.07*gr*sin(w*2),.46),M._r_(.10,.75,.62),{fi:M._r_(.15,.75,.62),fl:M._r_(.80,-.1,-.4)});
    M.schauFolge(t,[[0,V(1.6,1.60,-.05),.75],[TR-.02,V(SX,1.72,SZ),.85,.01],[R1-.22,V(1.1,1.70,-.15),.95,.14]]);mf(M,t,[[0,'lachzu63',.9],[.75,'lacht63',.9,.25],[TR,'spott63',1.2,.2],[TR+.80,'lacht63',1,.2],[TR+1.15,'lachzu63',.85,.2],[R1-.12,'baff63',.8,.15]]);if(t>TR)M.reden(t,{worte:W});
    gustavSitzt(G,t,RW,1.55,{op:{beugen:.04}});G.schauFolge(t,[[0,V(GX,1.5,GZ),.8],[R1-.75,V(1.6,1.7,-.4),.8,.25]]);mf(G,t,[[0,'nett63',.7],[R1-.7,'baff63',.9,.2],[R1+.2,'erwischt63',.9]]);
    if(na){const v=t-TR;b.kamera([-.40+.05*v,1.62,-.72+.14*v],[.02,1.45,.72],36,{t})}else b.kamera([2.55-.10*t/2,1.60,.92],[-.30,1.45,.93],37,{t,schuettel:.006*exp(-Math.max(0,t-R1)*5)*(t>R1?1:0)});b.fokus(M,{blende:.0016})}});
// ---------- Rums, die Tür! Dahinter steht ein neuer Bauarbeiter
const rums=S('19_rums',22,b=>{const r=P.platz(b,{rund:0}),z=tuerZug(b),M=L.mila(b),A=L.fremdA(b,{helm:1}),B=L.fremdB(b,{helm:1}),O=L.oma(b),Z=D.zeitung(b),c=D.becher(b),l=D.loeffel(b),pl=D.plan(b),TN=b.zeit(23,'Neuer');
  return t=>{r.tick(t);bankgast(b,O,t+3,Z);const q=.62+t*1.55;z(q);const neu=E(q)<-.35;A.visible=!neu;B.visible=neu;fremd(neu?B:A,t,{mimik:neu?[[0,'nett63',1],[TN+.3,'grinst63',.9]]:[[0,'nett63',1]],op:{kopf:[.11*Math.max(0,sin((t-TN)*8))*s1(t,TN,TN+.1),0,0]}});haltPlan(neu?B:A,pl,t);
    milaSteht(M,t,{dreh:.30,huefte:[0,0],breit:.12,op:{beugen:.04-.07*exp(-(((t-.25)/.2)**2))}});becherLinks(M,c,t);haltLoeffel(M,'r',l,M._p(-.27,1.36-.18*s1(t,TN-.1,TN+.4),.34),M._r_(.05,.85,.45),{fi:M._r_(.15,.65,.75),fl:M._r_(.75,-.3,-.3)});M.schau(neu?V(SX,1.85,SZ):V(E(q)+.3,1.6,0),.85);mf(M,t,[[0,'baff63',.6],[TN,'froh63',1]]);
    const u=s1(t,TN-.25,TN+.65);b.kamera([lerp(KA[0].x,.50,u),lerp(1.68,1.70,u),lerp(KA[0].z,1.42,u)],[lerp(KA[1].x,.06,u),lerp(1.5,1.62,u),lerp(-.52,-1,u)],lerp(43,38,u),{t,schuettel:.008*exp(-t*5)});b.fokus(t<TN-.2?M:B,{blende:.002});mess(b,z.t.zeichen,t,'19 Tür')}},'Rums');
// ---------- Mila redet einfach weiter und tippt ihm an die Weste
const redet=S('20_redet',24,b=>{const r=P.platz(b,{auf:.85}),M=L.mila(b),A=L.fremdA(b,{helm:1}),B=L.fremdB(b,{helm:1}),G=L.gustav(b),tu=D.tuer(b),c=D.becher(b),l=D.loeffel(b),pl=D.plan(b),TC=b.zeit(25)+.20;D.tasche(b,G,{zeichen:false});
  return t=>{r.tick(t);const TI=[.62,.90,1.18],k=Math.max(...TI.map(x=>exp(-(((t-x)/.075)**2)))),nah=s1(t,.10,.50);
    fremd(B,t,{z:-.62,x:.06,mimik:[[0,'nett63',1],[.7,'grinst63',1.1]],blick:auge(M)});pl.visible=false;haengt(B,'r');haengt(B,'l');
    steh(M,.03,.28,PI-.05,t,{beugen:.06+.03*sin(t*9)*(1-nah),neigen:.03*sin(t*5)});M.schau(V(.06,1.74,-.5),.8);mf(M,t,[[0,'lachzu63',.8],[.45,'lacht63',.8,.2],[1.3,'eifrig63',1.1,.2]]);M.reden(t+4,{staerke:.9});becherLinks(M,c,t,{C:[.17,1.10,.22]});
    const we=V(.02,1.32,-.62+.185);haltLoeffel(M,'r',l,we.clone().add(V(0,0,.012+.075*(1-k)*1)),V(.0,-.05,-1),{fi:M._r_(.15,.05,1),fl:M._r_(.45,-.85,0),u:.18});
    // Gegenschnitt: Gustav hält sich die Hand vor den Mund, A schaut hinter der Tür hervor
    const zw=t>=TC;tu.setze(-2.95,0,.38,PI/2);const au=s1(t,TC+.12,TC+.45);A.visible=G.visible=tu.visible=zw;if(zw){
    steh(A,-3.24,lerp(.55,1.12,au),PI/2-.05,t,{neigen:.14*au,beugen:.05});A.schau(V(.0,1.65,.1),.8);mf(A,t,[[0,'schalk63',1.1]]);kante(A,'r',tu.kante(-1,1.30),V(0,.05,-1),V(1,.18,-.12),A._r_(-.7,-.8,.1));
    gustavSitzt(G,t,-1.25,1.80,{op:{beugen:.10+.05*abs(sin(t*8))}});G.schau(V(0,1.55,.1),.8);mf(G,t,[[0,'lacht63',.55],[TC+.7,'lachzu63',.7]]);const mu=mund(G);flach(G,'r',mu.clone().add(achsen(G).vor.multiplyScalar(.014)).add(V(0,-.022,0)).add(G._r_(-.015,0,0)),{finger:G._r_(.93,.32,.05),flaeche:G._r_(.05,0,-1),ellbogen:G._r_(-.8,-.8,.2)},.30);
      const u=t-TC;b.kamera([.35-.12*u,1.55,.55],[-2.9,1.37,.74],52,{t});b.fokus(G,{blende:.0012});mess(b,tu.zeichen,t,'20 Tür')}
    else{const u=s1(t,.0,1.2);b.kamera([lerp(2.36,2.22,u),1.62,-1.25],[.04,1.47,-.17],45,{t});b.fokus(M,{blende:.002})}}});
export default{klopf,helme,wegz,kichern,rums,redet};
