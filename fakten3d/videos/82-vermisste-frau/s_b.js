import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,s1,haut,mund,achsen,mix,stoffpunkt,L,F,S,haeng,wo,steh,geh,Q,mess,pulse,nach,nick,kopfP,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import {halte,schnuert,SPIEGEL} from './halte.js';
const KX=.62,KZ=1.02;
export default [
S('zettel',2,'Die',0,null,b=>{const O=halte(b),k=L.kalle(b),m=L.helferin(b),Z=D.zettel(b),lu=D.lupeAmHals(b,k);b.punkt([1.5,1.9,2.6],'#ffd6a6',2.8,3.6);const Tk=b.zeit(3,'klein'),Td=b.zeit(3,'dunkle');
  return t=>{O.tick(t);schnuert(m,t);mf(m,t,[[0,'nett']]);m.schau(m._p(.13,.1,.5),.5);
    const u=stufe(Tk-.22,Tk+.02,t),au=nach(t,[Tk+.02],10,18);steh(k,KX,KZ,-.06,t,{beugen:.04,neigen:.03*sin(t*1.4)});lu.setze(sin(t*1.6)*.4);
    const N=k._r_(-.12+.05*sin(t*1.7),.10,1);K.zettelHalt(k,'l',Z,k._p(.055,1.375+.006*sin(t*2.3),.40),N,k._r_(.03,1,-.10));Z.biege(t,.012,.3);
    const fA=()=>K.zeige(k,'r',[.075,1.245,.55],[-.45,.62,-.55],[-.4,.0,-.9],[.8,-.8,-.1]),fB=()=>{frei(k,'r',[.33,1.345-.03*au,.33],[-.10,.02,1],[0,-1,0],[1,-.3,-.3],.06,{spreiz:.05,dau:.1})};armMisch(k,'r',fA,fB,u);
    k.schauFolge(t,[[0,Z.position.clone(),.75],[.42,b.cam.position.clone(),.85,.22],[Tk-.10,k._p(-.33,1.3,.4),.55,.2],[Td,b.cam.position.clone(),.85,.25]]);mf(k,t,[[0,'ernst'],[Tk-.2,'wichtig',1,.2]]);
    if(t<Tk-.06)kamBahn(b,t,[[0,[.66,1.60,3.05],[.665,1.44,KZ],34,0],[Tk-.06,[.64,1.60,2.85],[.655,1.45,KZ],34,0]]);else kamBahn(b,t,[[Tk-.06,[.24,1.62,5.05],[.24,1.45,KZ-.4],36,0],[b.dauer,[.20,1.62,5.4],[.22,1.42,KZ-.4],36,0]]);b.fokus(k.k.kopf,{blende:.8});mess(b,O.schild.zeichen,t,'Schild')}}),
S('prahlt',4,'„Die',0,null,b=>{const O=halte(b),k=L.kalle(b),m=L.helferin(b),Z=D.zettel(b),Zz=D.zettelZu(b),lu=D.lupeAmHals(b,k),Li=F.licht(b,{st:26,laenge:2.6,r2:.62,winkel:.30});b.punkt([1.3,1.9,2.8],'#ffd6a6',2.8,3.8);const Ts=b.zeit(4,'sofort'),Tp=b.zeit(4,'prahlt'),TK=b.zeit(4,'Kalle'),We=b.worte(4).filter(w=>w.t0<Tp-.03);
  const s1_=L.sucher(b,0),s2=L.sucher(b,3),TL=Ts+.18;
  return t=>{O.tick(t);const zwei=t>=Tp-.04;schnuert(m,t+3);mf(m,t,[[0,'nett']]);
    // erst einstecken, dann Lampe
    const e=stufe(0,.46,t),lampe=stufe(Ts-.22,Ts+.10,t)*(1-stufe(TL+.22,TL+.55,t)),stolz=stufe(TL+.3,TL+.7,t);
    steh(k,zwei?1.02:KX,KZ,zwei?1.30:.0,t,{beugen:-.05*stolz+.03,neigen:.03*sin(t*1.9),kopf:[-.05*stolz,0,0]});lu.setze(sin(t*2)*.4);
    Z.visible=t<.30;Zz.visible=t>=.30&&t<.60;const Pw=k._p(.115,1.235,.215);const ZP=()=>{const M=mix(k._p(.05,1.35,.38),k._p(.10,1.26,.27),e);K.zettelHalt(k,'l',t<.30?Z:Zz,M,k._r_(0,.2,1),k._r_(0,1,-.15),{h:-.02})};
    if(t<.62)ZP();if(t>=.55)armMisch(k,'l',ZP,()=>frei(k,'l',[.30,1.02,.12],[-.8,-.3,.3],[-.6,0,-.7],[1,-.1,-.6],.35),stufe(.55,.85,t));if(t>=.30&&t<.60)Zz.position.addScaledVector(k._r_(0,-1,-.15),.10*stufe(.3,.6,t));
    k.schauFolge(t,[[0,k._p(.1,1.2,.5),.5],[.20,zwei?V(1.9,1.6,3.2):b.cam.position.clone(),.85,.2]]);mf(k,t,[[0,'prahlt']]);if(!zwei)k.reden(t,{worte:We,});
    k.updateMatrixWorld(true);const LP=k.stirn.ort();if(lampe>0||t<Ts)armMisch(k,'r',()=>t<Ts-.3?frei(k,'r',[.10,1.17+.02*sin(t*14),.32],[-.5,.4,-.4],[-.3,0,-1],[1,-.6,.1],.5,{zei:.1}):haeng(k,'r'),()=>{const A=achsen(k);kuppe(k,'r',LP.clone().addScaledVector(A.li,-.022).addScaledVector(A.vor,-.008),{finger:A.li.clone().multiplyScalar(.95).addScaledVector(A.auf,.22).addScaledVector(A.vor,-.30).normalize(),flaeche:A.vor.clone().negate().addScaledVector(A.auf,-.2),ellbogen:k._r_(-1,-.35,-.1)})},stufe(Ts-.22,Ts+.10,t)*(1-stufe(TL+.22,TL+.55,t)));if(stolz>0&&lampe<=0)armMisch(k,'r',()=>haeng(k,'r'),()=>frei(k,'r',[.30,1.02,.12],[-.8,-.3,.3],[-.6,0,-.7],[1,-.1,-.6],.35),stolz);
    const an=t<TL?0:1;k.stirn.an(an);Li.setze(k.stirn.ort(),k.stirn.dir(),an);
    // zwei Mitsuchende werden geblendet
    [[s1_,2.16,1.05,-1.10,0],[s2,1.78,.02,-.72,1]].forEach(([s,x,z,y,i])=>{const bl=stufe(Tp-.02,Tp+.22+.1*i,t);steh(s,x,z,y,t+i*2,{beugen:-.12*bl,neigen:.06*bl*(i?1:-1),drehen:.2*bl});s.visible=zwei;const M=kopfP(s),A=achsen(s);armMisch(s,i?'l':'r',()=>haeng(s,i?'l':'r'),()=>{const sg=i?1:-1;flach(s,i?'l':'r',M.clone().addScaledVector(A.vor,.21).addScaledVector(A.auf,.03).addScaledVector(A.li,sg*.02),{finger:A.li.clone().multiplyScalar(-sg*.75).addScaledVector(A.auf,.6).normalize(),flaeche:A.vor.clone(),ellbogen:s._r_(sg,-.6,.1)},.16,{spreiz:.4})},bl);s.mimik('nass82',.95,{t:t+i})});
    if(!zwei)kamBahn(b,t,[[0,[.24,1.62,4.7],[.29,1.53,KZ],36,0],[Ts-.2,[.25,1.63,4.55],[.29,1.54,KZ],36,0],[Tp,[.26,1.66,4.40],[.29,1.56,KZ],36,0]]);else kamBahn(b,t,[[Tp-.04,[1.52,1.66,4.95],[1.56,1.46,1.0],38,0],[b.dauer,[1.54,1.67,4.70],[1.58,1.48,1.0],38,0]]);b.fokus(zwei?s1_.k.kopf:k.k.kopf,{blende:.45});mess(b,O.schild.zeichen,t,'Schild')}}),
S('bong',5,'„Und',0,null,b=>{const O=halte(b),k=L.kalle(b),m=L.helferin(b),l=D.taschenlampe(b),bm=K.baumel(b,l),lu=D.lupeAmHals(b,k),Li=F.licht(b,{st:13,laenge:3.0,r2:.8,winkel:.30});b.punkt([.9,1.9,3.0],'#ffd6a6',2.8,3.8);
  const TS=b.zeit(6,'eine'),TE=TS+.42,TG=TE+.10,We=[...b.worte(5),...b.worte(6).filter(w=>w.t0<TS+.1)],DU=b.dauer,TB=DU-.75;b.tb=TB;const k0=[-.02,.98],zi=[SPIEGEL.x-.045-.135,.17];const Tf=b.zeit(6,'fehlt');
  const TF2=b.zeit(6,'noch')-.04;
  return t=>{O.tick(t);const g=clamp((t-TG)/(TB-TG)),bo=nach(t,[TB],5.5,21),nachB=stufe(TB,TB+.10,t),zeig=1-stufe(TS+.15,TE,t);
    if(t<TG){steh(k,k0[0],k0[1],1.28,t,{beugen:.10+.03*pulse(t,[b.zeit(5,'du'),b.zeit(5,'bei'),Tf],.08,.14),neigen:-.03});}
    else{const x=lerp(k0[0],zi[0],g),z=lerp(k0[1],zi[1],g),yaw=lerp(1.28,2.05,stufe(TG,TG+.25,t)),weg=Math.hypot(zi[0]-k0[0],zi[1]-k0[1]);if(t<TB)geh(k,x,z,yaw,g*weg,{laenge:.55,ph:.1});else{steh(k,zi[0]-.10*nachB-.03*bo,zi[1],lerp(2.05,PI/2,nachB),t,{beugen:-.10*nachB-.10*bo,kopf:[-.22*exp(-(t-TB)*5)+.03,0,.10*bo]})}k.updateMatrixWorld(true)}
    lu.setze(sin(t*2)*.4+2*bo);k.stirn.an(1);
    if(t<TG+.1)armMisch(k,'r',()=>haeng(k,'r'),()=>{const w=.10*pulse(t,[b.zeit(5,'du'),b.zeit(5,'bei'),Tf,TS],.07,.14);K.zeige(k,'r',[.10,1.42-w*.5,.50],[.05,.25-w*3,1],[.25,-1,.1],[1,-.8,-.1])},zeig);
    if(t>TB+.05){const u=stufe(TB+.05,TB+.28,t);for(const n of ['l','r'])armMisch(k,n,()=>haeng(k,n),()=>frei(k,n,[.30,1.18,.34],[.1,.35,1],[-.2,-1,.1],[.8,-.8,-.1],.2,{spreiz:.5}),u)}
    K.rutsch(k,stufe(TB-.01,TB+.10,t)*(1+.12*bo));
    const mf0=[[0,'streng'],[TG,'prahlt',.8,.2],[TB-.02,'bong',1,.05],[TB+.45,'verdutzt',1,.2]];mf(k,t,mf0);if(t<TS+.4)k.reden(t,{worte:We});const HM=kopfP(m);k.schauFolge(t,[[0,HM,.85],[TG,V(4,1.8,.3),.6,.2]]);
    if(k.hutTeil&&t>TB)k.stirn.an(.25);Li.setze(k.stirn.ort(),k.stirn.dir(),t<TB?1:.35);
    // Helferin nickt brav, schultert den Rucksack, verbeißt sich das Lachen
    const T5=b.zeit(5,'mir'),kn=nick(t,T5-.1,3,.24,.22),la=t>TB+.25?.02*sin(t*31):0,dr=stufe(TG+.2,TG+.6,t),lach0=stufe(TB+.14,TB+.5,t);steh(m,1.30,1.22,lerp(-1.62,-1.75,dr)+.75*lach0,t,{beugen:.02+la,neigen:.02*sin(t*2)});m.updateMatrixWorld(true);const gu=stufe(b.zeit(6,'Sonst')-.1,b.zeit(6,'Sonst')+.25,t)*(1-stufe(TB+.12,TB+.34,t)),lach=stufe(TB+.14,TB+.42,t);
    m.schauFolge(t,[[0,kopfP(k),.8],[TB+.24,V(1.0,1.35,6),.85,.25]]);m.k.kopf.rotation.x+=kn;m.updateMatrixWorld(true);mf(m,t,[[0,'brav'],[TB-.02,'staunt',.8,.08],[TB+.22,'verbeisst',1,.14]]);
    for(const n of ['l','r']){const s=n==='l'?1:-1;const gurt=()=>{m.hand(n,m._p(s*.135,1.245+.02*sin(t*9)*gu,.155),{finger:m._r_(-s*.35,.55,-.45),flaeche:m._r_(-s*.2,-.2,-1),ellbogen:m._r_(s*.7,-1,.1)});m.finger(n,.75,{dau:.6})};armMisch(m,n,()=>haeng(m,n),gurt,gu)}if(lach>0)armMisch(m,'l',()=>haeng(m,'l'),()=>{const M=mund(m),A=achsen(m);flach(m,'l',M.clone().addScaledVector(A.vor,.018),{finger:A.li.clone().multiplyScalar(-.75).addScaledVector(A.auf,.62).normalize(),flaeche:A.vor.clone().negate(),ellbogen:m._r_(.8,-1,.1)},.16,{spreiz:.05})},lach);bm(m,'r',t,{sw:.12});
    const TO=b.zeit(5,'mir')-.04;if(t<TO||(t>=TF2&&t<TG-.04))kamBahn(b,t,[[0,[.50,1.60,6.1],[.55,1.34,.9],37,0],[TO,[.53,1.60,5.7],[.57,1.35,.9],37,0],[TG,[.55,1.60,5.5],[.58,1.35,.9],37,0]]);else if(t<TF2)kamBahn(b,t,[[TO,[.34,1.44,2.55],[1.30,1.24,1.22],34,0],[TF2,[.42,1.43,2.45],[1.30,1.25,1.22],34,0]]);else kamBahn(b,t,[[TG-.04,[1.52,1.60,4.00],[1.20,1.40,.8],36,0],[DU,[1.46,1.58,3.75],[1.20,1.42,.8],36,0]],{schuettel:.004*pulse(t,[TB],.01,.2)});b.fokus(t>=TO&&t<TF2?m.k.kopf:k.k.kopf,{blende:.35});if(t<TG&&!(t>=b.zeit(5,'mir')-.04&&t<TF2))mess(b,O.schild.zeichen,t,'Schild')}}),
];
