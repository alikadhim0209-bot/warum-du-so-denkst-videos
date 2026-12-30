// Bild 23–25: Labor, zwei von drei, der Blick zum Zuschauer (letztes Bild = erstes Bild)
import {T,V,W,S,film0,bus,L,D,ST,PZ,VF,LY,LZ,mf,kamBahn,schnitt,mess,sitzt,anStange,ruhig,takt,kratz,amGlied,punkt,misch,sin,cos,PI,sd,lerp,clamp,stufe,kopfP,abs,frei,umfass,steh,wo,flach,exp,haeng,haut,amKopf} from './platz.js';
import {kratzKopf,kratzArm,lupeHand} from './haufen.js';import {letzte} from './s_c.js';import {gaeste,benReibt,KAM1,HOCH} from './s_a.js';import {labor,schirmBild,LX,HH,TI,WAND} from './labor.js';
const lab=(b,o={})=>{const R=labor(b,o),F=[L.labA(b),L.labB(b),L.labC(b)];R.F=F;R.sitz=(t,x=[0,0,0],op=[{},{},{}])=>F.forEach((m,i)=>{const X=LX[i]+x[i];R.stuhl[i].position.set(X,0,0);R.stuhl[i].rotation.y=.3*i+x[i]*3;sitzt(m,X,.02,t+i*1.7,{hoehe:HH,beugen:.10,...op[i]});for(const n of ['l','r'])auflegen(m,n)});return R};
const auflegen=(m,n)=>{const s=n==='l'?1:-1;m.hand(n,V(m.position.x+s*.13,TI.y+.035,TI.z-.10),{finger:V(-s*.45,-.05,.9),flaeche:V(0,-1,0),ellbogen:V(s*.8,-.6,-.4)});m.finger(n,.14)};
const licht=(b,z=0)=>{b.licht({sonne:[-2.0,3.0,2.6],farbe:'#eaf3ff',staerke:2.1,umgebung:.85,weite:2.6,ziel:[0,1.1,0],weich:4});b.aufheller(.55,'#fff2e4');b.look('warm',{farbtreu:.55});b.punkt([0,1.7,2.2],'#d8ecff',2.2,4)};
const video=S('23_labor',18,null,0,null,b=>{licht(b);const R=lab(b,{gegen:true}),h=L.labA(b),sb=schirmBild(b,R.bild);const E=b.dauer,Tv=b.zeit(18,'vom')-.10;
  // Aufnahme für den Schirm, weit abseits
  const wand=new T.Mesh(new T.PlaneGeometry(6,4),new T.MeshStandardMaterial({color:'#e9d9b8',roughness:.95}));wand.position.set(40,1.4,-1.2);b.s.add(wand);b.punkt([40.6,2.2,1.6],'#fff0dc',9,6);
  return t=>{R.sitz(t,[0,0,0],[{},{neigen:.02*sin(t*1.5)},{}]);const [a,f,c]=R.F,Z=V(0,1.65,4.6);for(const m of R.F)m.schau(Z.clone().add(V(-.4+.3*m.position.x,0,0)),.45);mf(a,t,[[0,'schaut',1],[.8,'starrt',1,.3]]);mf(f,t,[[0,'schaut',1],[1.2,'verdutzt',.7,.3]]);mf(c,t,[[0,'schaut',1],[1.0,'nett',.6,.3]]);
    wo(h,40,0,.35);h.stehen(t,{beugen:.05});h.updateMatrixWorld(true);frei(h,'l',[.10,1.14,.30],[-.8,.05,.5],[0,-1,.1],[.9,-.6,-.1],.3);h.updateMatrixWorld(true);const P=amGlied(h,'ua_l','ha_l',.42,[-.2,.75,.65],/hemdzu/,.05);kratz(h,'r',{P:P.P,N:P.N,fi:h._r_(.75,-.15,.0),ell:h._r_(-.9,-.6,.1)},takt(t,4.4),{hub:.022});
    if(t<Tv+.02)kamBahn(b,t,[[0,[.06,1.38,4.05],[.0,.66,.3],42],[Tv,[.02,1.38,3.85],[.0,.67,.3],42]],{wackeln:.003});else{sb(P.P.clone().add(V(-.12,.30,1.25)),P.P.clone().add(V(-.02,-.01,0)),24,[]);kamBahn(b,t,[[Tv,[.30,1.72,-1.35],[.0,1.36,4.6],34],[E,[.27,1.72,-1.0],[.0,1.38,4.6],31]],{wackeln:.003})}
    b.fokus(t<Tv?f.k.kopf:V(0,1.6,WAND),{blende:.25});if(t<Tv)mess(b,R.zeichen,t,'Tisch')}});
const drei=S('24_drei',19,null,0,null,b=>{licht(b);const R=lab(b);const E=b.dauer,Z=b.zeit(19,'zwei')-.02,A=Z+.42,Tg=b.zeit(19,'kratzten'),Tr=b.zeit(19,'beim')+.10;
  return t=>{const ro=sd(t,Tr,.62),x=[0,0,.10*ro];R.sitz(t,x,[{neigen:.03*sd(t,A,.3)},{neigen:-.02*sd(t,Z,.3)},{neigen:-.10*sin(PI*ro),yaw:-.10*ro}]);const [a,f,c]=R.F;
    const kf_=sd(t,Z-.22,.34),ka=sd(t,A-.22,.36);const fa=amGlied(f,'oa_l','ua_l',.42,[.45,0,.9],/pullover/,.06);misch(f,()=>auflegen(f,'r'),()=>kratz(f,'r',{P:fa.P,N:fa.N,fi:f._r_(.85,.18,-.05),ell:f._r_(-.7,-.9,.25)},kf_>.5?takt(t,4.3):0,{hub:.022}),kf_);
    {const hl=a._r('hals'),P=punkt(a,[-.062,hl.y+.055,hl.z+.012],/haut/,[-1,.1,.2]);misch(a,()=>auflegen(a,'r'),()=>kratz(a,'r',{P:P.P,N:P.N,fi:a._r_(.20,.85,-.30),ell:a._r_(-1,-.35,.2)},ka>.5?takt(t,4.0,1):0,{hub:.016,ab:.008}),ka)}
    const Q=V(.1,1.6,4.6);f.schau(Q,.35);a.schau(Q,.35);const li=sd(t,Tg-.1,.3);c.schau(Q.clone().lerp(kopfP(f),li).lerp(V(1.2,1.5,2.6),sd(t,Tr+.75,.3)),.75);mf(f,t,[[0,'schaut',1],[Z,'wonne',.9,.25]]);mf(a,t,[[0,'starrt',1],[A,'wonne',.8,.25]]);mf(c,t,[[0,'nett',.6],[Tg,'verdutzt',.9,.2],[Tr,'argwohn',1,.25],[Tr+.80,'ratlos',.9,.3]]);
    kamBahn(b,t,[[0,[.02,1.38,3.82],[.0,.67,.3],42],[E,[.03,1.38,3.72],[.03,.68,.3],43]],{wackeln:.003});b.fokus(f.k.kopf,{blende:.25});mess(b,R.zeichen,t,'Tisch')}});
const schluss=S('25_schluss',20,null,0,null,b=>{const R=bus(b,{}),B=L.ben(b),G=gaeste(b),H=letzte(b,{ab:4});const E=b.dauer,Td=b.zeit(20,'dich')-.10,Tg=b.worte(20).at(-1).ende+.02;
  return t=>{const tt=t-E,T0=.12+tt;R.fahr(VF*(T0+20));const eins=t<Td,zwei=t>=Td&&t<Tg,drei=t>=Tg;
    // Ben: erst ruhig an der Stange, dann genau die Bewegung von Bild 1
    const g=drei?sd(t,Tg+.02,.45):0,h=HOCH(T0)*g;if(g>=1)benReibt(B,0,T0);else{anStange(B,0,h,{tief:lerp(.03,.085,g),kopf:[.06-.02*h+.04*(1-g),.10*g+.05*sin(T0*2.4),.10*g+.04*sin(T0*2*PI*2.05*.5)*g],yaw:-.16,beugen:lerp(-.16,-.27,g),hals:lerp(-.06,-.24,g)});misch(B,()=>{haeng(B,'l');haeng(B,'r')},()=>{const f=h;for(const n of ['l','r']){const s=n==='l'?1:-1;frei(B,n,[.165+.010*f*s,1.205+.024*f,.215],[-.42,-.42,.62],[-.20,-.85,-.45],[.70,-.85,-.30],.74+.08*sin(T0*9+s),{zei:.66,mit:.74,rin:.80,kle:.84,dau:.40})}},sd(t,Tg-.02,.42))}
    if(g>=1)mf(B,T0,[[0,'wonne',1]]);else mf(B,T0,[[0,'strahlt',1],[Tg-E+.12-.75,'gefror',1,.2],[Tg-E+.12+.08,'wonne',1,.24]]);
    B.schau(b.cam.position.clone().lerp(V(-.7,1.7,3.8),sd(t,Tg-.1,.3)),lerp(.8,.55,sd(t,Tg-.1,.3)));
    G.sitz(tt);const K=kopfP(B),zu=drei?1:0,C=b.cam.position.clone();const nk=drei?sd(t,Tg,.30):0;
    const cam=eins?[[0,[.04,1.68,2.52],[.22,1.10,-.4],56],[Td,[.04,1.65,2.30],[.23,1.11,-.4],55]]:zwei?[[Td,[.36,1.36,1.62],[.49,1.17,.62],40],[Tg,[.37,1.36,1.54],[.49,1.175,.62],38]]:null;
    if(cam)kamBahn(b,t,cam,{wackeln:.004});else kamBahn(b,tt,[[Tg-E,[-1.045,1.50,3.44],[-.42,1.24,1.25],45],[0,...KAM1]],{wackeln:.004});b.cam.updateMatrixWorld(true);
    for(const [m,a] of [[G.d,1],[G.s,.9],[G.f,.8],[G.m,.8]])m.schau((drei?K:b.cam.position).clone(),a);
    const e=tt;const l=drei;mf(G.d,e,l?[[0,'schaut',1]]:[[0,'schaut',1],[Td-E-.05,'grossauge',1,.12]]);mf(G.s,e,[[0,l?'verdutzt':'schaut',l?.6:1]]);mf(G.f,e,[[0,'schaut',1]]);mf(G.m,e,[[0,'starrt',1]]);
    const k=1-nk;if(!drei||nk<1){const q=n=>takt(t,4.6,n)*k;const z=(m,n,f)=>nk>0?misch(m,()=>{},f,1):f();if(!drei){kratzKopf(G.s,'r',q(0));kratzKopf(G.m,'l',q(2));kratzArm(G.f,q(1),/jacke/);if(eins)kratzArm(G.d,q(3))}}
    if(zwei){const Au=haut(G.d,.31,7.22,0),v=b.cam.position.clone().sub(Au).normalize(),u=sd(t,Td-.02,.20),P=G.d._p(-.05,1.02,.34).lerp(Au.clone().addScaledVector(v,.235),u);G.d.schau(b.cam.position,.9);G.d.updateMatrixWorld(true);ruhig(G.d,'l');lupeHand(G.d,G.lu,'l',P,v,-.35,G.d._r_(.8,-.8,.1),G.d._r_(-1,0,-.2));if(u>.25)G.lu.g.zeig(haut(G.d,.31,7.22,0),2.7,[G.lu.t,B,G.s,G.ru,G.f,G.m,H.z,H.k,H.br,H.tu]);else G.lu.g.zeigAus()}else G.lu.haengt(.05*sin(tt*2.1)*1,.02);
    H.z.visible=H.k.visible=H.br.visible=H.tu.visible=!drei;if(!drei){H.setze(t,{bisse:[.55],atem:0,schlaf:0,frau:b.cam.position});kratzKopf(H.k,'r',takt(t,4.8,1));H.k.schau(b.cam.position,.8);mf(H.k,t,[[0,'wonne',1]])}
    b.fokus(eins?G.d.k.kopf:zwei?G.lu.g.linse.getWorldPosition(V()):B.k.kopf,{blende:eins?.12:zwei?.5:.45});if(drei)mess(b,R.zeichen,t,'Plakat')}});
export default {video,drei,schluss};
