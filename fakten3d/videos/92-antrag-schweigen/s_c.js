// Bilder 9–14: „Und sie?“, Torte dreht um, Bannerpanne, er geht, sie hält ihn, Kopfschütteln
import {S,T,V,W,kf,lerp,clamp,s1,kfade,PI,sin,cos,abs,exp,L,D,O,mf,wo,steh,sitz,einKnie,boxHand,frei,flach,umfass,armMisch,misch,kamBahn,lauf,kurve,mess,leg,setz,feder,nick,schultern,kopfP,mix,gaeste,gastSitzt,mitKarte,ihrTisch,GP,kopfDazu} from './platz.js';
import {helfer,haelt} from './s_a.js';
const FARB=['#8a2438','#2f5a4a','#2b4a78'],SO=[.35,.62,-.80];
// geschlossene Schachtel in der Hand, Faust um die Seiten
export const boxZu=(m,n,bx,P,vor,auf=V(0,1,0))=>{const s=n==='l'?1:-1;leg(bx,P,vor,auf,[0,.032,0]);bx.auf(0);umfass(m,n,P,{achse:V(0,0,1).applyQuaternion(bx.quaternion).multiplyScalar(-1),flaeche:m._r_(-s*1,0,.1),ellbogen:m._r_(s*.8,-.6,-.6)},{r:.036,f:.42,dau:.4})};
// 9: sie macht mit Händen und Augen „Moment!“, er kniet davor und deutet es falsch
const s9=b=>{O.platz(b,{seite:'s',ziel:[0,.9,.9],weite:3.0,sonne:SO});const e=L.er(b),m=L.sie(b),bx=D.schachtel(b),G=gaeste(b,[2,3,5]),K=G.map((g,i)=>D.karte(b,FARB[i%3])),ti=ihrTisch(b);bx.scale.setScalar(1.12);O.cstuhl(b,{pos:[.02,0,2.05],rot:PI-.3});const TS=b.zeit(10,'sie'),d=b.dauer,p0=ti.papier.position;p0.y-=.0;
 return t=>{kamBahn(b,t,[[0,[-.92,1.14,-1.16],[.10,1.27,.95],38,0],[d,[-.86,1.17,-1.04],[.10,1.29,.95],36,0]]);
  const w=t*8.2,ho=.05*abs(sin(t*7.4)),K1=d-.85;
  einKnie(e,0,-.10,.10,t,{beugen:.06+.06*s1(t,.5,1.3),neigen:.03*sin(t*2),drehen:-.40*s1(t,K1,K1+.35),kopf:[-.12+.14*s1(t,K1,K1+.4),-.30*s1(t,K1,K1+.35),.05+.10*s1(t,.6,1.2)]});boxHand(e,'l',bx,e._p(.06,.95-.06*s1(t,.7,1.5),.44),e._r_(0,.1,1),1,{kipp:.1});frei(e,'r',[.27,.88+.06*s1(t,.4,.8),.24],[.2,-.1,.9],[-.1,.9,.2],[.8,-.8,-.3],.2,{spreiz:.35});
  e.schau(t<K1?V(0,1.55,1.25):b.cam.position,.6);mf(e,t,[[0,'hoffnung',1.4],[.45,'zweifel',1.7,.25],[K1,'sackt',1.8,.3]]);
  steh(m,.0,1.25,PI+.22,t,{tief:.02+.02*sin(t*7.4),beugen:.12+.04*sin(t*4),neigen:.05*sin(t*3.7),kopf:[.02+.05*sin(t*7.4),.05*sin(t*3),.09*sin(t*3.7)]});
  frei(m,'l',[.20,1.38+ho*.5,.38],[-.05,1,.12],[-.1,.1,1],[.8,-1,0],.95,{zei:0,dau:.75});frei(m,'r',[.31+.04*sin(w),1.18,.30],[.15+.55*sin(w),.9,.15],[-.1,.05,1],[.8,-.9,0],.06,{spreiz:.5});
  m.schau(t<K1+.1?kopfP(e):V(-.4,2.2,-.2),.6);mf(m,t,[[0,'momentz',1.6],[.42,'flehz',1.6,.16],[TS+.45,'momentz',1.7,.14],[1.25,'freudez',1.3,.18],[K1+.15,'notz',1.7,.16]]);m.brauen92(.003+.002*sin(t*9));m.flechte(t,{seit:x=>.35*sin(x*3.7-.5),heb:()=>.10});
  G.forEach((g,i)=>{gastSitzt(g,t,{beugen:.14,kopf:[.06,0,.05*sin(t*3+i)]});g.schau(kopfP(m),.6);mitKarte(g,K[i],.72+.2*(i%2)-.25*s1(t,.8+i*.1,1.1+i*.1),t);mf(g,t,[[0,'peinlich',1.7],[1.0,'lauscht',1.7,.2]])})}};
// 10: der Kellner schiebt strahlend die Torte herein, bremst, die Torte federt, er dreht um und schleicht davon
const s10=b=>{O.platz(b,{seite:'s',ziel:[-.4,1,1.6],weite:3.4,sonne:SO});const o=L.ober(b,{zeichen:false}),wa=D.wagen(b),to=D.torte(b),G=gaeste(b,[2,3,4,5]),TU=b.zeit(11,'um'),d=b.dauer,BR=.52,X=-.02,Z=2.0,D1=TU-.22,D2=D1+.60,A1=D2+.62;
 return t=>{const w1=s1(t,D1,D2),w2=s1(t,A1,A1+.35),yaw=PI+.06+1.95*w1+.22*w2,ab=Math.max(0,t-A1-.1),fz=V(sin(yaw),0,cos(yaw)),an=t<BR?1.5*(1-t/BR)**1.6:0;
  kamBahn(b,t,[[0,[-.30,1.42,-1.05],[-.16,1.02,Z],44,0],[D1,[-.30,1.42,-.90],[-.18,1.04,Z],44,0],[A1,[-.34,1.45,-.72],[-.36,1.08,Z],44,0],[d,[-.36,1.47,-.66],[-.62,1.08,Z+.4],44,0]]);
  const P=V(X,0,Z+an).addScaledVector(fz,.60*ab);const zeh=w2;
  wo(o,P.x,P.z,yaw);o.pose({atem:sin(t*2),tief:.02+.03*zeh*abs(sin(ab*2.7*PI)),beugen:.05+.14*zeh+.12*feder(t,BR,1,14,5),neigen:.03*sin(t*6)*(t<BR?1:.3),drehen:-.50*w1*(1-.5*w2),kopf:[-.04+.05*w1,-.45*w1*(1-.2*w2),.10*w1+.04*sin(t*5)]});
  const geh=t<BR||(t>D1&&t<D2+.05)||t>A1,ph=t<BR?an*3.0:t<D2+.05?(t-D1)*3.4:ab*2.7;
  for(const [n,s,k] of [['l',1,0],['r',-1,1]]){const u=(((ph+k)%2)+2)%2,H=t<BR||zeh>0?.15:.05;if(!geh){o.fuss(n,o._p(s*.10,0,s*.03));continue}const v=u<1?lerp(H,-H,u):lerp(-H,H,s1(u,1,2)),h=u<1?0:(.05+.07*zeh)*sin(PI*(u-1));o.fuss(n,o._p(s*.10,h,v*(t<BR?-1:1)*(t<BR?-1:1)),{spitze:.5*zeh*(u<1?.5:1)})}
  o.updateMatrixWorld(true);
  const cy=yaw-.0;wa.position.copy(P).addScaledVector(fz,.60);wa.rotation.set(0,cy,0);wa.updateMatrixWorld(true);to.position.copy(wa.localToWorld(V(0,D.WH,0)));to.rotation.set(0,cy,0);
  to.neig(.32*exp(-Math.max(0,t-BR)*3)*sin(Math.max(0,t-BR)*13)*(t>BR?1:0)-.05*(t<BR?1:0),.17*sin((t-D1)*9)*kfade(t,D1,D1+.2,D2+.2,A1)+.03*sin(t*9)*zeh);
  for(const [n,s] of [['l',1],['r',-1]]){const Q=wa.localToWorld(V(s*.17,1.00,-.33));umfass(o,n,Q,{achse:V(-s,0,0).applyQuaternion(wa.quaternion),flaeche:o._r_(0,-.75,.6),ellbogen:o._r_(s*.9,-.7,-.3)},{r:.016,f:.72,dau:.5})}
  o.schau(t<BR?b.cam.position:b.cam.position,.75);mf(o,t,[[0,'jubel',1.7],[BR,'staunt',1.6,.12],[D1-.12,'peinlich',1.8,.16],[D2-.1,'mitleid',2.0,.25]]);
  G.forEach((g,i)=>{gastSitzt(g,t,{beugen:.08,kopf:[0,0,.05*sin(t*3+i)]});g.schau(kopfP(o),.6);for(const [n,s] of [['l',1],['r',-1]])frei(g,n,[.09,.86,.36],[-.4,-.2,.9],[0,-1,0],[.8,-.6,0],.35);mf(g,t,[[0,'froh',1.6],[BR+.2,'lauscht',1.6,.2],[TU,'mitleid',1.8,.25]])});mess(b,wa.zeichen,t,'wagen')}};
// 11: das Banner rutscht als Vorhang zwischen die beiden; darüber hüpft nur ihr Zopf
const TAKT=.52;
export const NICK=t=>sin(PI*((((t%TAKT)+TAKT)%TAKT)/TAKT))**2;// gemeinsamer Takt für Bild 11 und 18
export const BZ=.55,OBEN=1.66,ERZ=-.28;
export const nickt=(m,t,{tief=.11,yaw=PI}={})=>{const n=NICK(t),h=.055*abs(sin(PI*t/TAKT));steh(m,.02,.88,yaw,t,{y:h,tief,beugen:.05,kopf:[-.16+.50*n,0,0]});for(const [k,s] of [['l',1],['r',-1]])frei(m,k,[.15,1.18+.05*n,.24],[-.5,.75,.2],[-.7,0,-.4],[.7,-.9,0],.75,{dau:.4});m.flechte(t,NZ)};
export const NZ={heb:x=>.9+2.1*NICK(x-.04),seit:x=>.40*sin(x*PI/TAKT),lag:.05};
// beide Bilder: Banner hängt, Helfer halten
export const vorhang=(ba,h1,h2,t,{y=OBEN,yr=y,zug=0,auf=1,m1,m2,blick}={})=>{const A=V(.80+zug,y,BZ),C=V(-.80+zug,yr,BZ);ba.zwischen(A,C,t,{hang:.03,auf,w:.8});for(const [h,s,P,k] of [[h1,1,A,0],[h2,-1,C,1]]){steh(h,s*1.10+zug,BZ+.16,PI+s*.35,t+k,{beugen:.10,tief:.03,kopf:[.05,0,s*.06]});haelt(h,s>0?'r':'l',P,h._r_((s>0?-1:1)*.7,-.8,0));frei(h,s>0?'l':'r',[.22,1.20+.03*sin(t*9),.28],[-.4,.8,.2],[-.6,0,-.7],[.8,-.9,0],.4,{spreiz:.4});h.schau(blick||P,.6);mf(h,t+.1*k,m1)}};
export const traurigKniet=(e,bx,t,tief=1)=>{einKnie(e,0,ERZ,PI-.10,t*.7,{beugen:.10+.16*tief,kopf:[.06+.14*tief,.04,-.06],neigen:.03,sitz:.1});boxHand(e,'l',bx,e._p(.10,.80,.36),e._r_(0,.1,1),1,{kipp:.05});frei(e,'r',[.14,.90,.30],[-.3,-.6,.6],[-.3,-.2,-.9],[.8,-.7,0],.4)};
const s11=b=>{O.platz(b,{seite:'s',ziel:[0,1,.1],weite:2.6,sonne:[.25,.62,-.80]});const e=L.er(b),m=L.sie(b),h1=L.hilda(b),h2=L.hilf(b),ba=D.banner(b),bx=D.schachtel(b),d=b.dauer;bx.scale.setScalar(1.12);const FL=.34,FF=d-1.05;
 return t=>{kamBahn(b,t,[[0,[.04,1.26,-2.62],[0,1.20,.3],52,0],[.75,[.04,1.26,-2.48],[0,1.20,.3],52,0],[FF-.05,[.05,1.14,-1.62],[.02,1.13,ERZ],47,0],[d,[.05,1.12,-1.48],[.02,1.12,ERZ],46,0]]);
  const fa=s1(t,-.10,FL),y=lerp(1.94,OBEN,fa)+.03*feder(t,FL,1,18,5);vorhang(ba,h1,h2,t,{y,yr:y-.14*kfade(t,-.05,.1,.16,FL),auf:lerp(.4,1,s1(t,-.1,FL)),m1:[[0,'entsetzt',1.7],[FL+.35,'peinlich',1.9,.2]],blick:t<1.1?null:V(0,1.2,ERZ)});
  nickt(m,t,{tief:.30});m.schau(V(0,1.5,-1),.3);kopfDazu(m,-.12+.50*NICK(t));m.flechte(t,NZ);mf(m,t,[[0,'strahlz',1.4]]);
  traurigKniet(e,bx,t,s1(t,.3,1.4));schultern(e,1.0*kfade(t,.9,1.25,1.5,1.9)-.5*s1(t,1.5,2.1));e.schau(t<.8?V(.5,1.0,-1.4):V(-.12,.55,-1.4),.45);mf(e,t,[[0,'sackt',1.7],[.75,'schluck',1.6,.25],[1.35,'traurig',1.7,.4],[2.1,'traurig2',1.8,.4]]);
  e.fliegeDreh(1.15*s1(t,FF,FF+.16)+.30*feder(t,FF+.16,1,16,4))}};
// 12: Schachtel zu, er geht; ein Zipfel der Tischdecke steckt im Gürtel und wandert mit
const s12=b=>{O.platz(b,{seite:'s',ziel:[.1,.9,.2],weite:3.2,sonne:SO});const e=L.er(b),m=L.sie(b),bx=D.schachtel(b),ti=ihrTisch(b,{}),G=gaeste(b,[2,3,5]),d=b.dauer;bx.scale.setScalar(1.12);O.cstuhl(b,{pos:[.02,0,2.25],rot:PI-.3});
 const ba=kurve([[.50,.62],[.36,.20],[.18,-.40],[.02,-1.00],[-.12,-1.70]]),T0=.42,GL=ba.getLength(),TI=D.TI,k0=ti.korb.position.clone(),v0=ti.vase.position.clone();
 return t=>{kamBahn(b,t,[[0,[-1.00,1.30,-2.30],[.17,1.05,.72],46,0],[.6,[-1.00,1.30,-2.34],[.17,1.05,.72],46,0],[d,[-1.02,1.30,-2.75],[.10,1.00,.35],48,0]]);
  const x=Math.max(0,t-T0),s=.60*x*Math.min(1,x/.3*.5+.5);lauf(e,ba,s,{laenge:.62,rennen:0,beugen:.20});const kn=s1(t,.10,.2);
  e.k.kopf.rotation.x+=0;const P=armP(e,lerp(1.05,.90,s1(t,.25,.7)),lerp(.30,.12,s1(t,.25,.7)));boxZu(e,'l',bx,P,e._r_(-.2,0,1));bx.auf(1-kn);
  frei(e,'r',[.315,.87,.05+.10*sin(e.gehPhase(s,{laenge:.62})*2*PI)],[-.05,-1,.15],[-1,0,0],[.5,-.3,-.8],.4);
  schultern(e,-.6);e.fliegeDreh(1.15);e.schau(e._p(-.10,.7,2),.5);mf(e,t,[[0,'schluck',1.6],[.3,'traurig',1.8,.25],[1.6,'traurig2',1.9,.4]]);
  // Decke: Zipfel am Gürtel, der Rest rutscht nach
  const B=e.k.huefte.localToWorld(V(.05,.06,-.150)),hi=e._r_(0,0,-1).setY(0).normalize(),q=e._r_(1,0,0).setY(0).normalize(),R=.605;
  ti.decke.stell((p,r,a)=>{const X=r*R*cos(a),Z=r*R*sin(a),u=(R+Z)*1.32,w=X;const los=s1(t,T0+.28+.42*u,T0+.62+.42*u);
   let A=[p[0],p[1],p[2]];if(los<1&&u<.42){const z=(1-u/.42)**1.3;A=[lerp(p[0],B.x-TI[0],z),lerp(p[1],B.y,z),lerp(p[2],B.z-TI[2],z)]}if(los<=0)return A;
   const LH=1.12,f=Math.min(1,u/LH),br=lerp(.12,.75,Math.min(1,u*1.3)),wq=w*br;let l,y;if(u<LH){l=.52*f;y=lerp(B.y,.015,f**.92)}else{l=.52+(u-LH);y=.014}const fl=.018*sin(w*28+u*5)*Math.min(1,u*2)+.02*sin(t*7+u*6)*(1-f);const C=B.clone().addScaledVector(hi,l+fl*.6).addScaledVector(q,wq+.03*sin(t*5+u*3)*f);return[lerp(A[0],C.x-TI[0],los),lerp(A[1],y+Math.max(0,fl)*.6,los)+.05*sin(PI*los),lerp(A[2],C.z-TI[2],los)]});
  // Brotkorb rutscht über die Kante und plumpst weich auf den Zipfel am Boden
  const kt=t-(T0+.42);if(kt<=0)ti.korb.position.copy(k0);else{const g=clamp(kt/.42),zu=V(.44,.03,.86),f2=clamp((kt-.42)/1.0);if(g<1){ti.korb.position.lerpVectors(k0,zu,g);ti.korb.position.y=Math.max(.03,k0.y+.35*kt*.6-4.905*kt*kt*.95);ti.korb.rotation.set(.5*sin(PI*g),kt,.3*sin(PI*g))}else{ti.korb.position.lerpVectors(zu,V(.22,.03,-.02),s1(f2,0,1));ti.korb.position.y=.03+.05*exp(-(kt-.42)*8)*abs(sin((kt-.42)*16));ti.korb.rotation.set(0,.42+.6*f2,.04*sin(kt*20)*(1-f2))}}
  // Teller und Kerze wackeln nur (alter Tischtuch-Trick)
  const wk=kfade(t,T0+.35,T0+.5,T0+1.0,T0+1.8);ti.teller.rotation.set(.10*wk*sin(t*26),0,.10*wk*cos(t*26));ti.kerze.rotation.set(.12*wk*sin(t*17),0,.14*wk*cos(t*15));
  // sie fängt die Vase
  const f=s1(t,T0+.30,T0+.78),hz=s1(t,T0+1.35,T0+1.85),rt=s1(t,T0+1.9,T0+2.2);steh(m,.02,1.18,PI-.35+.0*f-.45*f*(1-rt),t,{tief:.02+.04*f*(1-hz),beugen:.12+.22*f*(1-hz)+.10*rt,kopf:[.05,.10*f,.05*sin(t*4)]});
  const vf=clamp((t-T0-.35)/.42),vA=v0.clone(),vB=m._p(.03,.98,.40),vC=V(TI[0]-.14,D.TIH-.004,TI[2]-.12);let vp=vA.clone().lerp(vB,vf);vp.y=lerp(vA.y,vB.y,vf)+.10*sin(PI*vf);if(hz>0)vp.lerpVectors(vB,vC,hz),vp.y+=.05*sin(PI*hz);ti.vase.position.copy(vp);ti.vase.rotation.set(-.35*sin(PI*vf)+0,0,.5*sin(PI*vf));ti.vase.updateMatrixWorld(true);
  const gr=s1(t,T0+.58,T0+.76)*(1-s1(t,T0+1.85,T0+2.1));for(const [n,k] of [['l',1],['r',-1]])armMisch(m,n,()=>frei(m,n,rt>.0?[.22,1.22,.36]:[.26,1.18,.28],[-.1,.9,.3],[0,0,1],[.8,-.9,0],.1,{spreiz:.4}),()=>umfass(m,n,ti.vase.localToWorld(V(0,.085,0)),{achse:V(0,1,0).applyQuaternion(ti.vase.quaternion).multiplyScalar(1),flaeche:m._r_(-k,0,.25),ellbogen:m._r_(k*.8,-.8,-.2)},{r:.045,f:.40,dau:.35}),gr);
  m.schau(t<T0+.2?kopfP(e):t<T0+1.7?ti.vase.position.clone().add(V(0,.1,0)):kopfP(e),.65);mf(m,t,[[0,'notz',1.7],[T0+.32,'schreckz',1.8,.12],[T0+1.0,'freudez',1.3,.2],[T0+1.75,'schreckz',1.8,.14]]);m.flechte(t,{seit:x=>.5*sin(x*3)*s1(x,T0,T0+.5),heb:x=>.12+.4*kfade(x,T0+.3,T0+.6,T0+.8,T0+1.3)});
  G.forEach((g,i)=>{gastSitzt(g,t,{beugen:.14,kopf:[0,0,.05*sin(t*3+i)]});g.schau(t<T0+1?ti.vase.position:kopfP(e),.6);for(const [n,s] of [['l',1],['r',-1]])frei(g,n,[.10,1.20,.24],[-.6,.8,0],[-.4,0,-1],[.8,-.8,0],.35);mf(g,t,[[0,'mitleid',1.8],[T0+.4,'entsetzt',1.7,.2],[T0+1.6,'mitleid',1.8,.3]])})}};
const armP=(e,y,z)=>e._p(.235,y,z);
// 13: Sprung über den Brotkorb, beide Hände an seinem Ärmel, seine Füße laufen auf der Stelle weiter
const s13=b=>{O.platz(b,{seite:'a',ziel:[0,.9,-1.2],weite:3.2,sonne:[-.75,.60,-.35]});const e=L.er(b),m=L.sie(b),bx=D.schachtel(b),ti=ihrTisch(b,{ohne:['korb','decke']}),ko=D.brotkorb(b,{pos:[.18,.02,-.10]}),de=D.decke(b),TF=b.zeit(13,'fest'),TH=b.zeit(13,'hält'),d=b.dauer;bx.scale.setScalar(1.12);
 const AB=.10,FT=TF-.32-AB,HALT=TF-.10,EZ=-1.62,v=.62;
 return t=>{const x=Math.min(t,HALT),ez=EZ+v*(HALT-x)-.10*s1(t,HALT,HALT+.25)+.10*s1(t,TF+.75,TF+1.1),f=clamp((t-AB)/FT),mz=lerp(.62,-1.18,f<1?f:1)-.10*s1(t,AB+FT,HALT+.1),g=1.25*FT,y=f>0&&f<1?.34*4*f*(1-f):0;
  kamBahn(b,t,[[0,[-2.95,1.22,-1.00],[.0,1.00,-.76],49,0],[AB+FT,[-2.65,1.22,-1.85],[.0,1.05,-1.44],46,0],[TF+.4,[-2.40,1.28,-2.12],[.0,1.12,-1.56],44,0],[d,[-2.20,1.30,-2.10],[.0,1.14,-1.46],44,0]]);
  // er: schwerer Gang, dann zwei Schritte auf der Stelle
  const w=t<HALT?t*v/.62*.6*PI*2/1:HALT*v/.62*.6*PI*2+(t-HALT)*14*(1-.0),aufS=kfade(t,HALT-.02,HALT+.02,TF+.62,TF+.80),geh=t<TF+.80?1:0,ph=w/(2*PI);wo(e,.02,ez,PI);const ne=.22*aufS;e.pose({atem:sin(t*2),tief:.03+.03*aufS,beugen:.20*(1-aufS)+.30*aufS-.22*s1(t,TF+.75,TF+1.05),drehen:.12*sin(w)*geh-.22*s1(t,TF+.7,TF+1.1),becken:[ne,0,0],kopf:[.12*(1-aufS)-.18*aufS,.30*s1(t,TF+.7,TF+1.1),.04]});
  for(const [n,s,o] of [['l',1,0],['r',-1,.5]]){const p=((ph+o)%1+1)%1,A=.17+.05*aufS;let z=0,h=0,sp=0;if(geh){if(p<.6)z=lerp(A,-A,p/.6);else{const u=(p-.6)/.4;z=lerp(-A,A,s1(u,0,1));h=(.07+.09*aufS)*sin(PI*u);sp=.5*(1-u)}}else z=s*.05;e.fuss(n,e._p(s*.10,h,z-.16*aufS*0),{spitze:sp})}
  e.updateMatrixWorld(true);
  const zu=s1(t,TF-.02,TF+.06);boxZu(e,'l',bx,e._p(lerp(.235,.265,zu),lerp(.90,.98,zu),lerp(.10,.18,zu)+.05*sin(w)*(1-zu)),e._r_(-.2,0,1));frei(e,'r',[.26,.90+.25*aufS,.08-.10*sin(w)*(1-aufS)+.22*aufS],[.1+.4*aufS,-1+1.3*aufS,.35],[-1,0,0],[.5,-.4,-.8],.3,{spreiz:.35*aufS});
  e.fliegeDreh(1.15);e.wind.set(0,0,.012*aufS);e.schau(t<TF+.75?e._p(0,1.3-.4*(1-aufS),2):kopfP(m),.6);mf(e,t,[[0,'traurig',1.8],[HALT+.02,'baff',1.8,.10],[TF+.75,'hoffnung',1.7,.3]]);
  // sie: Absprung, Flug, Landung, Griff
  wo(m,-.18,mz,PI+.08,y);const fl=f>0&&f<1?1:0,la=feder(t,AB+FT,.10,15,6),zi=s1(t,AB+FT-.02,TF);m.pose({atem:sin(t*3),tief:.03+.05*Math.max(0,la)+(t<AB?.10:0)+.03*zi,beugen:lerp(.10,.20,fl)+la-.10*s1(t,TF,TF+.2),becken:[-.10*zi*s1(t,TF-.05,TF+.1),0,0],kopf:[-.14,.22*s1(t,TF+.3,TF+.8),.05*sin(t*5)]});
  if(fl){const q=sin(PI*f);m.fuss('l',m._p(.09,.10*q,lerp(.18,.42,Math.min(1,f*1.6))-.30*s1(f,.7,1)),{spitze:-.2*q});m.fuss('r',m._p(-.09,.16*q,lerp(-.10,-.42,Math.min(1,f*1.6))+.40*s1(f,.7,1)),{spitze:1.0*q})}else{m.fuss('l',m._p(.10,0,t<AB?.14:.16));m.fuss('r',m._p(-.10,0,t<AB?-.10:-.14),{spitze:.4})}
  m.updateMatrixWorld(true);
  const S0=e.k.oa_l.getWorldPosition(V()),E0=e.k.ua_l.getWorldPosition(V()),H0=e.k.ha_l.getWorldPosition(V());for(const [n,s,Q] of [['l',1,S0.clone().lerp(E0,.55)],['r',-1,S0.clone().lerp(E0,1.0)]]){const ax=S0.clone().sub(E0).normalize();armMisch(m,n,()=>frei(m,n,[.30+.08*fl,1.25+.25*fl,.30],[.1,.5,.9],[-.3,-.7,.2],[.9,-.3,-.2],.12,{spreiz:.45}),()=>umfass(m,n,Q,{achse:ax.multiplyScalar(1),flaeche:n==='l'?V(1,0,-.30):V(-1,0,-.45),ellbogen:m._r_(s*.7,-1,.1)},{r:.068,f:.52,dau:.35}),zi)}
  m.schau(kopfP(e),.55);mf(m,t,[[0,'schreckz',1.7],[AB+.15,'neinz',1.6,.12],[TF-.05,'niesz',1.0,.14],[TF+.35,'flehz',1.8,.2]]);m.flechte(t,{heb:q=>lerp(.15,1.60,kfade(q,AB,AB+.18,AB+FT,AB+FT+.35)),seit:q=>.3*sin(q*6)*s1(q,AB+FT,TF)});
  // Decke hängt noch am Gürtel, rutscht bei „fest“ heraus und sinkt zu Boden
  const B0=e.k.huefte.localToWorld(V(.05,.06,-.150)),ab=clamp((t-TF)/.42),B=B0.clone();if(ab>0){B.y=Math.max(.03,B0.y-(B0.y-.03)*ab*ab)}const R=.605,lz=t>HALT?1:0;de.position.set(0,0,0);de.stell((p,r,a)=>{const X=r*R*cos(a),Z=r*R*sin(a),u=(R+Z)*1.32,LH=lerp(1.12,.10,ab),f2=Math.min(1,u/LH),br=lerp(.12,.75,Math.min(1,u*1.3));let l,yy;if(u<LH){l=.10*f2+.42*f2**2.4;yy=lerp(B.y,.015,f2**.80)}else{l=.52+(u-LH)*(1-.35*ab);yy=.014}l+=(1-ab)*((.045+.13*f2)*sin(X*15+u*1.2)+.30*X*f2);const fq=.018*sin(X*28+u*5)*Math.min(1,u*2);return[B.x+.36*f2+X*br+.02*sin(u*4+t*5)*f2*(1-ab),yy+Math.max(0,fq)*(.6+.8*ab),B.z+l+fq*.6]})}};
// 14: er dreht sich hoffnungsvoll um; sie schüttelt den Kopf, der Zopf streift ihn
const s14=b=>{O.platz(b,{seite:'a',ziel:[0,1.1,-1.1],weite:2.2,sonne:[-.80,.55,-.20]});const e=L.er(b),m=L.sie(b),bx=D.schachtel(b),TS=b.zeit(14,'schüttelt'),TK=b.zeit(14,'Kopf'),d=b.dauer;bx.scale.setScalar(1.12);
 const A0=TS-.08,SW=q=>q<A0?0:sin((q-A0)*2*PI/.58)*Math.min(1,(q-A0)/.12);
 return t=>{kamBahn(b,t,[[0,[-1.98,1.50,-1.55],[.05,1.29,-.95],44,0],[TK+.5,[-1.92,1.51,-1.55],[.05,1.30,-.95],43,0],[d,[-1.76,1.51,-1.58],[.05,1.32,-.97],43,0]]);
  const hf=s1(t,0,.34),sk=s1(t,TK-.05,TK+.9),w=SW(t);
  steh(e,.03,-1.34,lerp(-1.75,-1.35,hf),t*.8,{beugen:-.03+.18*sk,neigen:.0,tief:.02+.03*sk,kopf:[-.10*hf+.26*sk,.10*hf,.08-.14*sk]});schultern(e,.7*hf*(1-sk)-.6*sk);
  // Schachtel bleibt zu; seinen linken Ärmel halten beide Hände von ihr
  const zg=.012*w;boxZu(e,'l',bx,e._p(.25+zg,1.0-.05*sk,.30),e._r_(-.35,0,1));frei(e,'r',[.20,1.10-.18*sk,.26],[-.3,.6,.5],[-.6,.1,-.7],[.7,-.9,0],.35,{spreiz:.15});
  const ts=[[0,'baff',1.3],[.10,'hoffnung',1.7,.18],[TK-.35,'starr2',1.5,.16],[TK+.02,'schief',1.8,.18],[TK+.42,'sackt',1.9,.25],[TK+1.05,'traurig2',1.9,.4]];e.fliegeDreh(1.15);
  steh(m,.10,-.70,PI+.22,t,{tief:.02+.02*abs(w),beugen:.10,drehen:.14-.10*w,neigen:.03*w,kopf:[.02,-.50*w,.05*w]});e.updateMatrixWorld(true);
  const S0=e.k.oa_l.getWorldPosition(V()),E0=e.k.ua_l.getWorldPosition(V()),H0=e.k.ha_l.getWorldPosition(V());for(const [n,s,Q,ax] of [['l',1,S0.clone().lerp(E0,.55),S0.clone().sub(E0)],['r',-1,S0.clone().lerp(E0,.95),S0.clone().sub(E0)]]){ax.normalize();umfass(m,n,Q,{achse:ax,flaeche:n==='l'?V(1,0,-.35):V(-1,0,-.45),ellbogen:m._r_(s*.5,-1,.5)},{r:.068,f:.52,dau:.35})}
  e.schau(kopfP(m),.55);mf(e,t,ts);m.schau(V(-1.0,1.52,-1.45),.35);kopfDazu(m,-.03,-.55*w,.06*w);mf(m,t,[[0,'flehz',1.6],[A0-.02,'neinz',1.7,.12],[d-.9,'flehz',1.9,.2]]);m.flechte(t,{seit:q=>{const x=-SW(q-.10);return x*1.25},heb:q=>.22+.75*Math.min(1,1.6*abs(SW(q-.08))),lag:.10})}};
export const A=[S('undsie',10,null,null,null,s9),S('torte',11,null,null,null,s10),S('vorhang',12,null,null,-2.8,s11),S('ergeht',12,null,null,null,s12),S('haltfest',13,null,null,null,s13),S('kopfschuetteln',14,null,null,null,s14)];
