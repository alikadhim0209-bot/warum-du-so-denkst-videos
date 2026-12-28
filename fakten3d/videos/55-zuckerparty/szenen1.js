// Szenen 0-8: Jagd, leeres Glas, Opas Satz, Janas Glaube, Tom, die zweite Mutter
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import {garten,HOCK,HH,TO,STUHL} from './garten.js';
import {kamBahn,wisch,kurve,lauf,misch,umfass,flach,frei,kuppe,huepf,huepfPose,PI,sin,cos,abs,exp} from './griffe.js';
import {glas,ballon,BALLONF,GH} from './dinge.js';
import {trink,krugHalten,drehY,strecken,weg,s1,mix,quat,mund,achsen,haut} from './spiel.js';
import * as L from './leute.js';
import {hook} from './hook.js';
import {registriereAusdruck} from 'mimik';
registriereAusdruck('streng55',{r:{browDown:.8,browInnerUp:.12,eyeSquint:.28,mouthPress:.5,mouthFrown:.45,noseSneer:.18},kopf:[.05,0,0],blinz:.6});
registriereAusdruck('schlau55',{r:{mouthSmileLeft:.75,mouthSmileRight:.42,eyeSquint:.45,cheekSquint:.4,browOuterUpLeft:.6,browInnerUp:.15,mouthDimple:.4},kopf:[0,0,.05],blinz:.7});
registriereAusdruck('strahl55',{r:{mouthSmile:.95,jawOpen:.16,cheekSquint:.65,eyeSquint:.28,browInnerUp:.35,browOuterUp:.35,mouthUpperUp:.3},kopf:[0,0,0],blinz:.7});
registriereAusdruck('frech55',{r:{mouthSmile:.45,mouthPucker:.12,eyeSquint:.2,browOuterUp:.5,browInnerUp:.4,cheekSquint:.35},kopf:[0,0,0],blinz:.5});
registriereAusdruck('blass55',{r:{eyeWide:.85,browInnerUp:1,browOuterUp:.35,jawOpen:.20,mouthFrown:.45,mouthStretch:.2,mouthFunnel:.15},kopf:[-.04,0,0],blinz:.4});
registriereAusdruck('lieb55',{r:{mouthSmile:.4,eyeSquint:.12,browInnerUp:.25,cheekSquint:.2},kopf:[0,0,.04],blinz:1});
registriereAusdruck('aufatmen55',{r:{mouthSmile:.55,eyeBlink:.35,browInnerUp:.55,cheekSquint:.3,jawOpen:.05},kopf:[.05,0,.04],blinz:.8});
export const KR=.80;// Füllstand des ersten Krugs
// ---------- Bild 0 und Schleife: Ben rutscht vom Hocker, Jana greift. t = Zeit ab Filmanfang (negativ: Ende der letzten Szene)
export const BP=kurve([[.30,-.97],[-.16,-.80],[-.66,-.80],[-1.14,-.62],[-1.38,-.04],[-1.16,.66],[-.5,1.0],[.4,1.02]]),BS0=.50;
export const JP=kurve([[-1.30,-5.9],[-.35,-4.2],[.28,-2.6],[.18,-1.45],[-.34,-1.20],[-1.15,-1.12],[-1.82,-.35],[-1.70,.62],[-.9,1.45]]);
let JS0=0;{let b=9;for(let i=0;i<=600;i++){const p=JP.getPointAt(i/600),d=Math.hypot(p.x-.16,p.z+1.42);if(d<b){b=d;JS0=i/600*JP.getLength()}}}
export const benWeg=t=>BS0+weg(Math.max(0,t),[[0,.85],[.5,1.25],[1.9,1.6]]);
export const janaWeg=t=>JS0+(t<0?t*2.75:weg(t,[[0,2.3],[.35,1.15],[.9,1.45],[1.9,1.75]]));
export function benLauf(m,g,t){const s=benWeg(t);lauf(m,BP,s,{laenge:.92,rennen:.85,ph0:.12});}
export function janaLauf(m,t,Z,{st=.97}={}){const s=janaWeg(t);lauf(m,JP,s,{laenge:1.0,rennen:.6,ph0:-.18,beugen:.26});strecken(m,'r',Z,{st:st-.06*abs(sin(t*9)),f:.10+.18*abs(sin(t*7)),je:{spreiz:.7,dau:.05},fl:m._r_(.8,-.5,.1)});strecken(m,'l',Z.clone().add(V(.10,.12,0)),{st:.90,f:.16,je:{spreiz:.7,dau:.05},fl:m._r_(-.8,-.5,.1)})}
const NAH=(b,t,g,rest)=>{};
export const szenen1=[
{name:'halt',ab:0,bau(b){const g=garten(b,{krugda:false,leine:true}),be=L.ben(b),ja=L.jana(b),gl=glas(b),h=hook(b,'Wen lügt Opa an?',{oben:.105,bis:1.75,breite:.90,akzent:'Opa'});return t=>{g.setze(t);
  benLauf(be,gl,t);const q=BP.getPointAt(clamp((benWeg(t)+.02)/BP.getLength())),K=kamBahn(b,t,[[0,[q.x+.24,1.10,q.z+1.20],[q.x+.04,1.13,q.z],42],[1.0,[q.x+.32,1.14,q.z+1.35],[q.x+.05,1.12,q.z],43],[1.87,[q.x+.55,1.20,q.z+1.62],[q.x+.12,1.06,q.z],42]],{wackeln:.006});
  be.schauFolge(t,[[0,K.clone().add(V(-.1,-.05,0)),.95],[.75,V(-1.6,1.0,.3),.7,.3],[1.35,K,.8,.25]]);be.mimikFolge(t,[[0,'frech55',1],[.7,'strahl55',.9,.25]],{kopf:false});
  const ab=kf(t,[[0,0],[.42,0],[.75,.62],[1.5,.7],[1.87,.35]]);trink(be,'r',gl,{ab,kipp:kf(t,[[0,1.02],[.4,1.16]]),p:[.10,1.06,.33],menge:kf(t,[[0,.62],[.42,.46],[1.87,.40]]),sw:[.18*sin(t*19),.16*sin(t*16+1)]});
  const Z=gl.position.clone().add(V(.04,.06,0));janaLauf(ja,t,Z);ja.schau(Z.clone().add(V(0,.05,.1)),.8);ja.mimik('panik',1,{t,kopf:false});ja.reden(t,{worte:b.worte(0)});
  h(t)}}},
{name:'jagd',ab:{satz:1},bau(b){const g=garten(b,{gras:2600,krugda:true,hocker:true}),be=L.ben(b),ja=L.jana(b),op=L.opa(b),mu=L.tomsMama(b),to=L.tom(b),gl=glas(b);const E=[];for(let i=0;i<16;i++){const a=i/16*2*PI;E.push([1.42*sin(a)*(1+.05*cos(2*a)),1.16*cos(a)])}const el=kurve(E,true),G=el.getLength();const ring=(m,s,o)=>{const q=((s%G)+G)%G;const p=el.getPointAt(q/G),d=el.getTangentAt(q/G);m.position.set(p.x*(o.k||1),0,p.z*(o.k||1));m.rotation.set(0,Math.atan2(d.x,d.z),0);m.gehen((o.ph0||0)+m.gehPhase(s*(o.k||1),{laenge:o.l}),{laenge:o.l,rennen:o.r})};
  return t=>{g.setze(t);const K=kamBahn(b,t,[[0,[-3.6,3.4,1.9],[.32,.14,.20],52],[1.0,[-3.5,3.1,2.2],[.46,.22,.30],52],[2.35,[-2.95,2.25,2.85],[.05,.42,-.10],46]]);
    const v=2.25,s=G*.86+v*t;ring(be,s,{l:.95,r:.9});const Zb=be._p(0,1.3,0);be.schau(t<1.2?be._p(.7,1.4,1.2):K,.75);be.mimik('strahl55',1,{t,kopf:false});trink(be,'r',gl,{ab:.85,p:[.10,1.06,.33],menge:kf(t,[[0,.40],[2.35,.22]]),sw:[.2*sin(t*19),.18*sin(t*16)]});
    ring(ja,s-.98-.10*sin(t*2.6),{l:1.05,r:.9,k:1.10,ph0:.2});strecken(ja,'r',Zb,{st:.93+.05*sin(t*7),f:.2+.25*abs(sin(t*6)),je:{spreiz:.6,dau:.1}});strecken(ja,'l',Zb.clone().add(V(0,.2,0)),{st:.85,f:.2,je:{spreiz:.6,dau:.1}});ja.schau(Zb,.8);ja.mimik('panik',1,{t:t+2,kopf:false});
    op.position.set(1.55,0,-1.62);op.rotation.y=-.95;op.stehen(t);krugHalten(op,g.krug,op._p(.02,1.06,.31),drehY(op.rotation.y),{t,menge:KR});op.schau(Zb,.85);op.mimik('schlau55',1,{t,kopf:false});
    mu.position.copy(STUHL);mu.sitzen(t,.46);mu.schau(Zb,.7);mu.mimik('staunen',.5,{t,kopf:false});
    to.position.set(2.15,0,-.35);to.rotation.y=-1.45;to.stehen(t,{tief:.02+.02*abs(sin(t*7))});for(const [n,x] of [['l',1],['r',-1]])frei(to,n,[.10+.05*sin(t*14),1.28,.34],[-.55,.75,.35],[-1,0,.1],[.8,-.6,0],.12);to.schau(Zb,.85);to.mimik('strahl55',1,{t,kopf:false})}}},
{name:'leer',ab:{satz:2},bau(b){const g=garten(b,{krugda:false,stuhl:true,ziel:[0,.7,0]}),be=L.ben(b),ja=L.jana(b),gl=glas(b);L.limobart(be,1);const tl=b.zeit(2,'leer'),tz=b.zeit(2,'Glas');const TG=new T.SphereGeometry(1,12,10),tr=new T.Mesh(TG,new T.MeshPhysicalMaterial({color:'#c2101c',roughness:.08}));b.add(tr);return t=>{g.setze(t);
  const K=kamBahn(b,t,[[0,[-.10,1.18,2.32],[-.33,1.10,1.0],42],[2.0,[-.14,1.16,2.20],[-.36,1.12,1.0],41]]);
  const an=1-s1(t,0,.22);be.position.set(-.26+.0*an,0,1.02);be.rotation.y=.16;be.stehen(t,{tief:.02+.05*an,beugen:.05*an,kopf:[lerp(-.30,.02,s1(t,.62,.95)),0,.06*s1(t,1.0,1.4)]});
  if(t>.55)be.schauFolge(t,[[0,K,.0],[.62,K,.85,.35]]);
  be.mimikFolge(t,[[0,'neutral',1],[.70,'zufrieden',1,.2],[1.05,'strahl55',1,.25]],{kopf:false});
  const kip=1.72,ph=kf(t,[[0,0],[1.02,0],[1.36,2.35],[3,2.45]]);
  if(t<.98){trink(be,'r',gl,{ab:s1(t,.60,.98),kipp:kip,p:[.15,1.32,.36],menge:Math.max(0,.10*(1-t/.5))});frei(be,'l',[.20,.86,.10],[0,-1,.3],[-1,0,0],[.6,0,-1],.3)}
  else{// Glas umdrehen: Daumen wandert nach unten
    const d=(x,y,z)=>be._r_(x,y,z).normalize(),A=d(sin(ph)*.95,cos(ph),.22*sin(ph)),F=d(cos(ph),-sin(ph),.55),P0=be._p(-.15,1.32,.36),P=P0.clone().add(V(0,.05,0)).add(be._r_(.01*sin(ph),.075*sin(ph/2.4*PI/2),.03).multiplyScalar(.65)).addScaledVector(A,-.05);gl.setze(P,quat(A),0);umfass(be,'r',P.clone().addScaledVector(A,.050),{achse:A,flaeche:F,ellbogen:be._r_(-.8,-.35,-.2)},{r:.028,f:.42,dau:.32,A:.066,d:.010});frei(be,'l',[.20,.86,.10],[0,-1,.3],[-1,0,0],[.6,0,-1],.3)}
  gl.updateMatrixWorld(true);const x=t-tl-.02;if(x>-.25){const rim=gl.localToWorld(V(0,GH+.002,0)).add(V(-.012,-.012,.012)),w=clamp((x+.25)/.25);tr.visible=true;const y=x>0?4.905*x*x:0;tr._o??=null;tr.position.copy(rim).add(V(0,-y-.004,0));tr.scale.set(.0048*w,.0066*w*(1+Math.max(0,x)),.0048*w);if(tr.position.y<.02)tr.visible=false}else tr.visible=false;
  // Jana schlittert heran und greift ins Leere
  const a=s1(t,0,.55);ja.position.set(lerp(-1.75,-.80,a),0,lerp(.80,.66,a));ja.rotation.y=lerp(1.45,.95,a);if(a<1)ja.gehen(.2+ja.gehPhase(a*.91,{laenge:.9}),{laenge:.9,rennen:.6*(1-a),beugen:.2});else ja.stehen(t,{});if(a>=.999){ja.pose({beugen:.42*(1-.35*s1(t,1.45,1.95)),tief:.06,drehen:-.2,atem:sin(t*5)});ja.fuss('l',ja._p(.12,0,.20));ja.fuss('r',ja._p(-.12,0,-.14));}
  const Z=be._p(-.10,1.30,.42),gr=s1(t,.48,.66);strecken(ja,'r',mix(Z,V(-.35,1.12,1.42),s1(t,.7,1.0)),{st:.93-.18*s1(t,1.4,1.9),f:.12+.66*gr*(1-s1(t,.95,1.2))+.15*s1(t,1.2,1.6),je:{spreiz:.5*(1-gr),dau:.1+.6*gr*(1-s1(t,.95,1.2))}});ja._haengen('l',{vor:.35,ab:.2,beuge:.2});ja.finger('l',.35);
  ja.schauFolge(t,[[0,Z,.85],[.85,gl.position.clone(),.85,.2],[1.6,haut(be,0,7.0),.8,.25]]);ja.mimikFolge(t,[[0,'panik',1],[.75,'schock',.8,.15],[1.5,'blass55',.7,.3]],{kopf:false})}}},
{name:'opa-sagt',ab:{satz:3},bau(b){const g=garten(b,{hocker:false}),op=L.opa(b);const t4=b.zeit(4,'Da'),tz=b.zeit(4,'Zucker');return t=>{g.setze(t);op.position.set(.42,0,-1.0);op.rotation.y=-.05;
  const K=kamBahn(b,t,[[0,[.30,1.24,.14],[.42,1.24,-.8],42],[.75,[.27,1.38,.22],[.42,1.41,-.9],38],[3.17,[.31,1.50,-.02],[.42,1.52,-.95],35]]);
  const ni=.10*sin(PI*s1(t,tz-.15,tz+.45));op.stehen(t,{beugen:.05+.10*s1(t,t4-.2,t4+.3)});op.schauFolge(t,[[0,V(-.4,1.35,.6),.7],[t4-.25,K.clone().add(V(0,-.02,0)),.95,.3]]);op.k.kopf.rotation.x+=ni;op.updateMatrixWorld(true);op.mimikFolge(t,[[0,'verschmitzt',.8],[.35,'schlau55',1,.3],[tz-.05,'grinsen',.8,.2]],{kopf:false});op.reden(t,{worte:b.worte(4)});
  const sw=.10*exp(-Math.max(0,t-.1)*1.2);krugHalten(op,g.krug,op._p(.02,1.10+.035*s1(t,tz-.15,tz+.2),.31).add(V(.012*sin(t*6)*sw*6,0,0)),drehY(op.rotation.y+.05*sin(t*1.4)),{t,menge:KR,sw:[sw*sin(t*9)+.03*sin(t*4),sw*cos(t*9)]})}}},
{name:'blass',ab:{satz:5},bau(b){const g=garten(b,{krugda:false,gras:1500}),ja=L.jana(b);return t=>{g.setze(t);ja.position.set(-.55,0,.85);ja.rotation.y=.35;const u=s1(t,.08,.55);
  kamBahn(b,t,[[0,[-.16,1.50,1.95],[-.53,1.52,.87],30],[1.22,[-.24,1.52,1.72],[-.53,1.535,.87],27]]);ja.stehen(t,{beugen:.03-.05*u,kopf:[-.03*u,0,.02]});L.glut(ja,-u);ja.schau(V(.45,1.52,2.0),.75);ja.mimikFolge(t,[[0,'staunen',.6],[.10,'blass55',1,.3]],{kopf:false,regler:{jawOpen:.20+.10*s1(t,.5,.95)}});for(const n of ['l','r'])frei(ja,n,[.13,1.31+.02*sin(t*23)*(1-u*.5)*.2,.17],[-.35,.93,-.12],[-.6,.05,-.8],[.8,-.6,0],.32,{dau:.35})}}},
{name:'wild',ab:{satz:6},bau(b){const g=garten(b,{krugda:false,ziel:[0,.7,-1]}),ja=L.jana(b),be=L.ben(b);const ts=b.zeit(6,'schwört'),W=[];for(let i=0;i<7;i++){const q=ballon(b,BALLONF[i%6],.10);W.push(q)}return t=>{g.setze(t);const K=kamBahn(b,t,[[0,[-.10,1.40,2.62],[.02,1.31,0],38],[2.08,[-.06,1.40,2.48],[.03,1.32,0],38]]);
  const wild=t<ts-.10;ja.position.set(.24,0,.80);ja.rotation.y=-.12;ja.stehen(t,{beugen:.04});L.glut(ja,-.45*(1-s1(t,0,.8)));
  // vorn: beschwörende Hände, am Ende Schwurhand; Blick zurück: Ben kratzt sich nur
  ja.schauFolge(t,[[0,K,.92],[ts-.16,be.position.clone().add(V(0,1,0)),.85,.26],[ts+.38,K,.9,.26]]);ja.mimikFolge(t,[[0,'panik',.75],[ts-.05,'verwirrt',.9,.2],[ts+.42,'streng55',.6,.2]],{kopf:false,regler:{mouthPress:.2}});
  const sch=s1(t,ts-.02,ts+.3);const wz=.03*sin(t*11)*(1-sch);frei(ja,'r',[lerp(.27,.30,sch),lerp(1.24,1.50,sch)+wz,lerp(.36,.22,sch)],[lerp(-.1,0,sch),lerp(.75,1,sch),lerp(.6,.05,sch)],[lerp(-.7,-.1,sch),0,lerp(.4,1,sch)],[.7,-.7,-.2],lerp(.2,.03,sch),{spreiz:lerp(.6,-.2,sch),kle:lerp(.2,.04,sch)});frei(ja,'l',[lerp(.27,.12,sch),lerp(1.24,1.25,sch)-wz,lerp(.36,.19,sch)],[lerp(-.1,-.95,sch),lerp(.75,.3,sch),lerp(.6,.15,sch)],[lerp(-.7,0,sch),0,lerp(.4,-1,sch)],[.8,-.6,-.1],.2,{spreiz:.4*(1-sch)});
  be.position.set(-.48,0,-.20-1.05);be.position.set(-.40,0,-1.05);
  if(wild){const s=t*13;be.rotation.y=s;be.position.y=.05+.05*abs(sin(t*9));be.pose({neigen:.16*sin(t*5),tief:.05,kopf:[-.1,0,.1]});for(const [n,x] of [['l',1],['r',-1]]){be.fuss(n,be._p(x*.14,.04*(1+x*sin(t*18)),.05),{spitze:.5});frei(be,n,[.62,1.42+.12*sin(t*15+x),.02],[1,.25,0],[0,0,1],[0,-1,-.3],.1,{spreiz:.8})}be.mimik('strahl55',1,{t,kopf:false,regler:{jawOpen:.45,eyeWide:.5,tongueOut:.0}})}
  else{const u=t-ts;be.rotation.y=.35;be.stehen(t,{kopf:[.02,.0,.07]});be.schau(V(.0,.75,1.4),.4);be.mimik('lieb55',.7,{t,kopf:false});const kr=.018*sin(u*17);frei(be,'r',[.05+kr,1.06,.215],[-.95,-.25,.1],[-.1,0,-1],[.9,-.5,.2],.45,{dau:.3});frei(be,'l',[.20,.88,.06],[0,-1,.2],[-1,0,0],[.5,0,-1],.3)}
  W.forEach((q,i)=>{q.visible=wild;const a=t*8+i*.9,r=.52+.10*sin(i*2);q.position.set(-.40+cos(a)*r,.55+.16*i%.9+.35+.22*sin(t*6+i),-1.05+sin(a)*r);q.rotation.set(sin(a),a,.4*cos(a))})}}},
{name:'tom',ab:{satz:7},bau(b){const g=garten(b,{hocker:false}),be=L.ben(b),to=L.tom(b),op=L.opa(b),gl=[glas(b),glas(b)];L.limobart(be,1);const tk=b.zeit(7,'Krug'),ta=b.zeit(7,'aus');return t=>{g.setze(t);const x0=.02;
  const K=kamBahn(b,t,[[0,[-.02,1.04,.62],[-.10,1.01,-.8],38],[1.02,[.05,1.04,.62],[.0,1.0,-.8],38],[1.72,[.42,1.12,.50],[.56,1.08,-.8],38],[2.41,[.50,1.13,.36],[.60,1.09,-.8],37]]);
  to.position.set(.02,0,-.76);to.rotation.y=.10;to.stehen(t);be.position.set(-.48,0,-.80);be.rotation.y=.35;be.stehen(t+1);
  const ab=kf(t,[[0,0],[.95,0],[1.35,1]]);to.k.kopf.rotation.x-=.12*(1-ab);to.updateMatrixWorld(true);if(ab>.3)to.schauFolge(t,[[0,K,0],[1.1,V(.6,1.1,-.6),.7,.3]]);to.mimikFolge(t,[[0,'neutral',1],[1.0,'zufrieden',.9,.25]],{kopf:false});trink(to,'r',gl[0],{ab,kipp:kf(t,[[0,1.05],[.95,1.32]]),p:[.10,1.12,.34],menge:kf(t,[[0,.62],[.95,.34]]),sw:[.05*sin(t*9),0]});frei(to,'l',[.19,.86,.09],[0,-1,.3],[-1,0,0],[.6,0,-1],.3);L.limobart(to,s1(t,.95,1.15));
  be.schau(haut(to,0,7),.8);be.mimik('frech55',.8,{t,kopf:false});trink(be,'r',gl[1],{ab:1,p:[.10,1.08,.30],menge:0});frei(be,'l',[.20,.86,.09],[0,-1,.3],[-1,0,0],[.6,0,-1],.3);
  op.position.set(.64,0,-1.02);op.rotation.y=-.10;op.stehen(t);op.schau(haut(to,0,7),.7);op.mimik('schlau55',1,{t,kopf:false});krugHalten(op,g.krug,op._p(.02,1.06+.02*s1(t,tk-.2,tk+.1),.31),drehY(op.rotation.y+.04*sin(t*1.6)),{t,menge:KR,sw:[.05*sin(t*5),.03*cos(t*4)]})}}},
];
