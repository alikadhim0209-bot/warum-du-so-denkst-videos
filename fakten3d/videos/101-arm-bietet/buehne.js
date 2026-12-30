// Zustand aller Dinge und Plätze aller Leute an EINER Stelle; jede Szene baut ihre Bühne hiermit
import {T,V,lerp,clamp,stufe,zufall as zf,s1,PI,sin,cos,abs,exp,L,D,OR,mf,wo,steh,frei,flach,kuppe,kneif,umfass,armMisch,mix,haut,mund,achsen,nick,feder,leg,eul,cam,strecken,stoffpunkt,kfade,max0,wurf} from './platz.js';
export const LI=[0,-.15],TO=[-1.0,-.05],TOL=[-1.0,.45],HE=[1.02,.30],AU=[1.15,-1.98],G=[[.62,1.10],[-.48,1.05],[1.72,.85],[-1.22,1.32],[.10,1.86],[1.22,1.84],[-.78,2.05],[2.35,1.75]];
export const MB=[-.62,.012,.46]; // hier liegt die Mütze ab Bild 12
const Y=V(0,1,0);
export const laenge=(m,n)=>(m._r('oa_'+n).distanceTo(m._r('ua_'+n))+m._r('ua_'+n).distanceTo(m._r('ha_'+n)))*m.scale.x;
export const sch=(m,n)=>m.k['oa_'+n].getWorldPosition(V());
// Arm schwebt: w = Winkel vom Bein weg (0 hängt, PI/2 waagerecht), gestreckt, Hand locker. vor = Anteil nach vorn, falten = Knick in der Hand
export function schwebe(m,n,w,{vor=.10,st=.982,locker=.42,f=.24,rueck=false,dreh=0,je={dau:.15}}={}){const s=n==='l'?1:-1;m.updateMatrixWorld(true);const hoch=stufe(1.1,2.3,w);if(hoch){m.k['sb_'+n].rotation.z+=s*.22*hoch;m.k['sb_'+n].updateMatrixWorld(true)}const S=sch(m,n),D=m._r_(s*sin(w),-cos(w),vor).normalize(),L0=laenge(m,n)*st,H=S.clone().addScaledVector(D,L0),up=m._r_(s*cos(w),sin(w),0),F=D.clone().addScaledVector(up,-locker*stufe(.15,1.2,w)).normalize(),fl=up.clone().negate().addScaledVector(m._r_(0,0,1),-.18+dreh);m.hand(n,H,{finger:F,flaeche:fl,ellbogen:m._r_(s*.25,-.35,-1)});m.finger(n,f,je);return{S,D,H}}
export const haengt=(m,n,o={})=>schwebe(m,n,.13+(o.w||0),{vor:.06,locker:0,f:.3,...o});
// Hand am Kinn, an der Backe, vor dem Bauch, mit Zettel: Ruhehaltungen
// weitere Ruhehaltungen: Hand am Kinn, Hand in der Hüfte
const KINN=(m,k)=>{m.hand('l',m._p(-.06,k*1.07,.215),{finger:m._r_(-.95,.05,-.1),flaeche:m._r_(-.1,.1,-1),ellbogen:m._r_(.9,-.6,-.1)});m.finger('l',.35,{dau:.25});frei(m,'r',[.045,k*1.335,.185],[.25,.90,-.05],[.25,.1,-1],[.5,-1,.1],.55,{zei:.25,dau:.3})},HUEFT=(m,k)=>{haengt(m,'r');m.hand('l',m._p(m.hx||.215,k*1.02,.045),{finger:m._r_(-.55,-.55,.62),flaeche:m._r_(-.85,.1,-.5),ellbogen:m._r_(1,0,-.55)});m.finger('l',.25,{dau:.1})};
const RU=[(m,k)=>{for(const [n,s] of [['l',1],['r',-1]])m.hand(n,m._p(s*.045,k*1.02,.215+(s>0?.028:0)),{finger:m._r_(-s*.85,-.35,.20),flaeche:m._r_(-s*.2,.1,-1),ellbogen:m._r_(s*1,-.4,-.4)}),m.finger(n,.35,{dau:.25})},
 (m,k)=>{haengt(m,'l');frei(m,'r',[.10,k*1.20,.30],[-.35,.85,.3],[-.3,.1,-1],[.8,-.8,-.1],.55,{zei:.35,dau:.35})},
 (m,k)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.05:.055),k*(1.20+(o?.045:-.02)),.215+(o?.05:-.02)+(m.bauchvor||0)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}},
 (m,k)=>{haengt(m,'r');m.hand('l',m._p(.12,k*1.02,.24),{finger:m._r_(-.8,.1,.4),flaeche:m._r_(0,.5,-.8),ellbogen:m._r_(1,-.5,-.4)});m.finger('l',.35,{dau:.3})}];
export const ruhe=(m,i)=>RU[i%RU.length](m,m._r('oa_l').y/1.40);
// Gäste wechseln alle 4 bis 6 Sekunden ihre Haltung, an die Filmzeit gebunden (über Schnitte hinweg gleich)
const RG=[RU[2],HUEFT,RU[0],KINN,RU[3],(m,k)=>{haengt(m,'l');haengt(m,'r')}];
const ruheG=(m,i,z)=>{const k=m._r('oa_l').y/1.40,per=4.2+.35*(i%5),x=z/per+i*1.37,n=Math.floor(x),u=stufe(.86,1,x-n),A=RG[(n*5+i*2)%6],B=RG[((n+1)*5+i*2)%6];if(u<=0)return A(m,k);armMisch(m,'l',()=>A(m,k),()=>B(m,k),u);armMisch(m,'r',()=>A(m,k),()=>B(m,k),u)};
// Gäste. r: {duck,nick,zeig:{ziel,k},klatsch,dreh,ziel,miene:[[t,name,st,ü]..],staunt}
export function gastTick(m,i,t,r={}){const [x,z]=G[i],y0=PI+(x-0)*.22,du=r.duck||0,ny=r.nick||0,dr=r.dreh||0,zz=(r.z0||0)+t,q=.035*sin(zz*.8+i*2.1);const zeigt=r.zeig&&r.zeig.k>0;
  steh(m,x+.012*sin(zz*.7+i),z,y0+dr,t+i*1.7,{tief:.012+.26*du,beugen:.04+.26*du+.02*sin(t*1.1+i),neigen:q,drehen:.05*sin(t*.6+i*1.3),kopf:[.02+.25*du+ny,.05*sin(t*.8+i*3),.03*sin(t*.7+i*1.9)]});
  const k=m._r('oa_l').y/1.40;if(r.klatsch){const u=.5+.5*cos(t*(17+i*.7)+i),ab=.035+.085*u;for(const [n,s] of [['l',1],['r',-1]]){m.hand(n,m._p(s*ab,k*1.20+(s>0?.02:0),.27),{finger:m._r_(-s*.25,.85,.5),flaeche:m._r_(-s,.05,-.05),ellbogen:m._r_(s*.9,-.9,-.1)});m.finger(n,.12,{dau:.1})}}
  else if(du>.02){armMisch(m,'l',()=>ruheG(m,i,zz),()=>frei(m,'l',[.10,k*1.60,.05],[-.75,.5,-.1],[-.2,-.9,-.2],[1,.1,.2],.2),du);armMisch(m,'r',()=>ruheG(m,i,zz),()=>frei(m,'r',[.10,k*1.60,.07],[-.75,.5,-.1],[-.2,-.9,-.2],[1,.1,.2],.2),du)}
  else{ruheG(m,i,zz);if(zeigt){const n=r.zeig.n||'r';strecken(m,n,r.zeig.ziel,{st:.93,u:r.zeig.k,f:lerp(.3,.85,r.zeig.k),je:{zei:.04,dau:.5,mit:.85,rin:.9,kle:.9}})}}
  m.schau(r.ziel||V(0,1.45,-1.2),r.kopfk??.75);mf(m,t+i*.31,r.miene||[[0,['froh','gespannt','schmeckt','grossauge','verdutzt'][i%5],.8]],{kopf:false});m.gl();return m}
// Tasche am Körper: hängt vorn an der linken Hüfte, Gurt über die rechte Schulter
export function trage(l,ta,G1,G2,t=0,{schwung=0,hebt=0}={}){const h=l.k.huefte,r=l._r('huefte'),P=h.localToWorld(V(.105,l._r('oa_l').y*.705,.185).sub(r));ta.position.copy(P);ta.rotation.set(-.05+.02*sin(t*1.7),l.rotation.y+.10,.02*sin(t*1.3)+schwung,'YXZ');ta.updateMatrixWorld(true);gurte(l,ta,G1,G2,0)}
export function gurte(l,ta,G1,G2,frei=0){const u=l._r('bauch'),E=l.gurtEnden.map(p=>l.k.bauch.localToWorld(p.clone().sub(u))),vor=l._r_(0,0,1),li=l._r_(1,0,0);const a=ta.ecke(-1),c=ta.ecke(1),q=frei?[c,a]:[a,c];if(frei){const nah=a.distanceTo(E[0])<c.distanceTo(E[0])?[a,c]:[c,a];G1.setze(E[0],nah[0],.16,vor);G2.setze(E[1],nah[1],.20,vor)}else{G1.setze(E[0],a.clone().lerp(c,.35),-.005,vor,0,.012);G2.setze(E[1],c,-.0,li.clone().add(vor.clone().multiplyScalar(.3)).normalize(),0,.055)}}
// Tasche hängt an der linken Hand (Fahne). kipp = Rollen um die Hand
export function fahne(l,ta,G1,G2,t,{sicht=V(0,0,-1),pendel=0,kipp=0,n='l'}={}){const H=l.k['ha_'+n].getWorldPosition(V()),U=l.k['ua_'+n].getWorldPosition(V()),D=H.clone().sub(U).normalize(),X=D.clone();X.y*=.25;X.normalize();let Z=X.clone().cross(Y).normalize();if(Z.dot(sicht)<0)Z.negate();const x2=Y.clone().cross(Z).normalize();ta.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x2,Y,Z));const el=x2.dot(X)>0?1:-1;ta.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(pendel,0,el*(.12)+kipp)));ta.position.copy(H).addScaledVector(D,.075).add(V(0,.030,0));ta.updateMatrixWorld(true);gurte(l,ta,G1,G2,1);return{H,D}}
// Opernglas: k 0 vor der Brust, 1 an den Augen
export function glas(h,og,k){const A=achsen(h),au=haut(h,0,7.05,.030),q=h.k.kopf.getWorldQuaternion(new T.Quaternion()),ko=h._r('oa_l').y/1.40;const P0=h._p(-.13,ko*1.17,.32),q0=eul(.25,h.rotation.y,-.12),R=new T.Quaternion().setFromAxisAngle(V(0,1,0),PI);/* Stiel rechts vom Herrn */const u=k*k*(3-2*k);og.quaternion.copy(q0.multiply(R)).slerp(q.clone().multiply(R),u);og.position.copy(P0).lerp(au.addScaledVector(A.vor,.030),u);og.position.addScaledVector(A.vor,.10*sin(PI*u));og.updateMatrixWorld(true);umfass(h,'r',og.stiel(),{achse:og.achse(),flaeche:h._r_(.55,.0,-.75),ellbogen:h._r_(-.75,-.9,.1)},{r:.0065,f:.92,dau:.6,A:.060,d:.010})}
// ---------- Bühne
export function buehne(b,o={}){const S={},w=new Set((o.wer||'').split(' ').filter(Boolean));S.O=OR.saal(b,o.saal||{});const g=o.gaeste??[0,1,2,3,4,5,6,7];
  if(w.has('lisa'))S.l=L.lisa(b);if(w.has('tasche')||w.has('lisa')){S.ta=D.tasche(b,{zeichen:o.taschenzeichen!==false});S.g1=D.gurtstueck(b);S.g2=D.gurtstueck(b)}
  if(w.has('tom'))S.m=L.tom(b,{hut:!!o.hut,zeichen:o.tomzeichen!==false});if(w.has('aukt'))S.a=L.aukt(b);if(w.has('herr')){S.h=L.herr(b);S.og=D.opernglas(b)}
  if(w.has('schwan')){S.w=D.schwan(b,o.schwan||{});S.w.position.set(OR.SCHWAN[0],0,OR.SCHWAN[1]);S.w.rotation.y=PI/2;S.w.updateMatrixWorld(true)}
  if(w.has('hammer'))S.ha=D.hammer(b);if(w.has('pult')){S.p=D.pult(b,{zeichen:o.pultzeichen!==false});S.p.position.set(OR.PULT[0],0,OR.PULT[1]);S.p.updateMatrixWorld(true)}
  if(w.has('umschlag'))S.u=D.umschlag(b);if(w.has('muetze'))S.mu=D.muetze(b);if(w.has('zettel'))S.z=D.zettel(b,o.zettel||40);
  S.G=[];for(const i of g)S.G[i]=L.gast(b,i);
  S.gaeste=(t,r={})=>{for(const i of g)gastTick(S.G[i],i,t,{z0:b.von||0,...(typeof r==='function'?r(i):r)})};
  // Herr: k = Opernglas an den Augen
  S.herr=(t,k=0,r={})=>{const h=S.h;steh(h,HE[0],HE[1],PI+(r.dreh??.18),t+2,{tief:.012+.14*(r.duck||0),beugen:.03+.2*(r.duck||0)-.03*k,neigen:.02*sin(t*1.1),kopf:[r.duck?.3*r.duck:(r.nick||0),0,.03*sin(t)]});haengt(h,'l',{w:.10});h.schau(r.ziel||S.w?.augen()||V(.1,1.6,-1.2),.8);glas(h,S.og,k);if(r.miene)mf(h,t,r.miene,{kopf:false,lidschlag:false});h.gl()};
  // Auktionatorin steht hinter dem Pult, Hände auf der Kante
  S.aukt=(t,r={})=>{const a=S.a;steh(a,r.x??AU[0],r.z??AU[1],r.yaw??-.35,t+4,{tief:.012+(r.tief||0),beugen:.04+(r.beugen||0),neigen:(r.neigen||0)+.015*sin(t*1.2),drehen:r.drehen||0,kopf:r.kopf||[0,0,.02*sin(t*1.4)]});return a};
  return S}
// Zettel wirbeln aus der Menge hoch: O = Mitte, Menge n
export const flug=(Z,t,{O=[0,1.2,.6],T0=0,weit=1.4,hoch=1.9,n=40,streu=.5,schon=0}={})=>Z.setze(i=>{if(i>=n)return null;const x=t-T0+schon-streu*zf(i,1);if(x<0)return null;const a=zf(i,2)*2*PI,v=weit*(.35+.65*zf(i,3)),vy=hoch*(.75+.6*zf(i,4)),k=2.6,yy=O[1]+(zf(i,8)-.5)*.5+(vy+9.81/k)/k*(1-exp(-k*x))-9.81/k*x*.42;if(yy<.015&&x>.3)return{p:[O[0]+cos(a)*v*(1-exp(-1.6*x))/1.6*1.6,.012+.0012*i,O[2]+sin(a)*v*.8],r:[-PI/2,0,a*3],s:1};return{p:[O[0]+cos(a)*v*(1-exp(-1.6*x))+.10*sin(x*4+i),Math.max(.012,yy),O[2]+sin(a)*v*.8*(1-exp(-1.6*x))+.08*cos(x*3.4+i)],r:[x*(3+4*zf(i,5))+i,x*(2+4*zf(i,6))+i*2,x*2.4+i],s:1}});

// Gurt zwischen Körperlage (0) und loser Lage an der Hand (1)
export function gurteU(l,ta,G1,G2,u){if(u<=0)return gurte(l,ta,G1,G2,0);const b=l._r('bauch'),E=l.gurtEnden.map(p=>l.k.bauch.localToWorld(p.clone().sub(b))),vor=l._r_(0,0,1),li=l._r_(1,0,0),a=ta.ecke(-1),c=ta.ecke(1);G1.setze(E[0],a.clone().lerp(c,.35*(1-u)),lerp(-.005,.12,u),vor,0,.012*(1-u));G2.setze(E[1],c,.16*u,li.add(vor.multiplyScalar(.3)).normalize(),0,.055*(1-u))}
// Tasche geht vom Körper an die Hand über
export function tascheU(l,ta,G1,G2,t,u,o={}){if(u<=0)return trage(l,ta,G1,G2,t);if(u>=1){fahne(l,ta,G1,G2,t,o);return gurteU(l,ta,G1,G2,1)}trage(l,ta,G1,G2,t);const p=ta.position.clone(),q=ta.quaternion.clone();fahne(l,ta,G1,G2,t,o);ta.position.lerpVectors(p,ta.position.clone(),u);const z=ta.quaternion.clone();ta.quaternion.copy(q).slerp(z,u);ta.updateMatrixWorld(true);gurteU(l,ta,G1,G2,u)}
// Umschlag an Lisas Brust, ihre Rechte hält ihn
export function anBrust(l,u,{x=.0,y=1.12,nurDing=false}={}){const P=stoffpunkt(l,x,y).addScaledVector(l._r_(0,0,1),.022);leg(u,P,l._r_(-.05,.10,1),l._r_(.16,1,0));if(!nurDing)handAnUm(l,u);return u}
export const handAnUm=(l,u)=>flach(l,'r',u.pt(.20,.16,.012),{finger:l._r_(.90,.40,.10),flaeche:l._r_(.05,.0,-1),ellbogen:l._r_(-1,-.6,.05)},.18,{dau:.1},.095,.016);
// Handrücken gegen die Säule: Berührpunkt P, Fläche zeigt nach +x
export const stemm=(m,P,{fi=V(0,-.92,-.30),el}={})=>flach(m,'l',P,{finger:fi,flaeche:V(1,-.05,0),ellbogen:el||m._r_(.1,-.5,-1)},.10,{dau:.2},.075,-.017);
export const SP=(y=1.30,dz=0)=>V(OR.SAEULE[0]+OR.SR,y,OR.SAEULE[1]+dz);
// Tom hält Lisas linkes Handgelenk und stemmt sich ab. schief 0..1. Lisa ist schon gestellt (ohne Arme)
export function halten(l,m,t,{schief=0,greif=1,saeule=1,x=-.94,z=-.08,zitter=0,vorher,vorherL,kopf=[0,0,0],yaw=PI}={}){const zi=.006*zitter*sin(t*47),rutsch=.05*zitter*abs(sin(t*6.3));
  steh(m,x,z,yaw,t,{tief:.035+.13*schief,beugen:.05+.08*schief,neigen:.115+.19*schief+zi,versatz:[.03+.14*schief,0,0],kopf:[kopf[0],kopf[1],kopf[2]-.10*schief]});const s=x+.09+.10*schief;m.fuss('r',V(s+rutsch,0,z+.02),{});m.fuss('l',V(x-.10+.05*schief,0,z-.02-.04*schief+.03*zitter*sin(t*8)),{});m.updateMatrixWorld(true);
  const HA=l.k.ha_l.getWorldPosition(V()),U=l.k.ua_l.getWorldPosition(V()),a=HA.clone().sub(U).normalize(),P=HA.clone().addScaledVector(a,-.015);
  const g=()=>umfass(m,'r',P,{achse:a.clone().negate(),flaeche:V(.75,-.55,.25),ellbogen:m._r_(-.35,-.8,-.2)},{r:.031,f:.62,dau:.5});if(vorher&&greif<1)armMisch(m,'r',vorher,g,greif);else g();
  const st=()=>stemm(m,SP(1.24-.14*schief));if(vorherL&&saeule<1)armMisch(m,'l',vorherL,st,saeule);else st()}
// Hutlose Mütze am Mund: Rechte steckt in der Mütze
// Mütze vor dem Mund: Krone nach außen, Schirm unten; die Hand hält den Rand von der Seite, Finger außen, Daumen innen
export function muetzeMund(m,mu,ab=0,seite='r'){const A=achsen(m),s=seite==='l'?1:-1,P=mund(m).addScaledVector(A.vor,.050+ab*.75).addScaledVector(A.auf,-.030-ab*1.05);leg(mu,P,A.auf.clone().multiplyScalar(-1).addScaledVector(A.li,s*-.25),A.vor.clone().addScaledVector(A.auf,.80));mu.scale.set(.92,.86,.80);mu.updateMatrixWorld(true);randGriff(m,mu,seite)}
export function randGriff(m,mu,seite='r'){const s=seite==='l'?1:-1,q=mu.quaternion,X=V(1,0,0).applyQuaternion(q),Yk=V(0,1,0).applyQuaternion(q),li=m._r_(1,0,0),k=X.dot(li)*s>0?1:-1,Z=mu.localToWorld(V(k*.112,.010,.012)),innen=X.clone().multiplyScalar(-k);kneif(m,seite,Z,{finger:innen.clone().multiplyScalar(.92).add(V(0,.38,0)),flaeche:Yk.clone().negate(),ellbogen:m._r_(s*.75,-1,.05)},{zei:.36,mit:.40,rin:.44,kle:.50,dau:.42})}
export const muetzeLiegt=(mu,g=1)=>{mu.scale.setScalar(1);mu.position.set(MB[0],MB[1]+.004,MB[2]);mu.rotation.set(.04,2.2,.06);mu.updateMatrixWorld(true)};
// Umschlag am Boden, an Toms Schuhe gelehnt
export const UMB=V(-1.0,.012,.135);
export const KIPP=.80;
export const umLage=(u,P,ry,kipp)=>{const n=V(0,cos(kipp),-sin(kipp)),v=V(0,sin(kipp),cos(kipp)),q=new T.Quaternion().setFromAxisAngle(Y,ry);leg(u,P,n.applyQuaternion(q),v.applyQuaternion(q),[0,-D.UH/2,0])};
