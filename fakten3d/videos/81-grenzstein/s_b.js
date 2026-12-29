import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,F,S,haeng,wo,steh,geh,Q,mess,nick,pulse,nach,hz,schnitt,kopfP,stemm,mf,SX} from './platz.js';
import * as D from './dinge.js';
// ---------- Claras Ausrüstung: Rucksack vor dem Bauch, an der Brust befestigt
export function claraMit(b,o={}){const m=L.clara(b,o),g=D.rucksack(b);m.updateMatrixWorld(true);D.gurte(b,m,g);g.position.set(0,.915,.228);m.add(g);m.updateMatrixWorld(true);m.k.brust.attach(g);m.sack=g;return m}
// Blattkante mit Daumen vorn und Fingern hinten halten. P = Punkt auf der Kante, aussen = Richtung von der Blattmitte zur Kante, nor = Vorderseite des Blattes (zum Leser)
export function halte(m,n,P,{aussen,nor,ell}){const fi=aussen.clone().negate().addScaledVector(nor,-.30).add(V(0,.35,0)).normalize();const s=n==='l'?1:-1;kneif(m,n,P.clone().addScaledVector(aussen,-.022),{finger:fi,flaeche:nor.clone().addScaledVector(aussen,-.15),ellbogen:ell||m._r_(s*.55,-1,-.15)},{zei:.18,mit:.20,rin:.24,kle:.30,dau:.30})}
// Karte zwischen beiden Händen vor der Figur: hoehe, weit (Abstand vor der Brust), kipp (Blatt nach hinten geneigt)
export function karteHalten(b,m,k,t,{h=1.30,v=.44,br=.60,neig=.55,wind=0,bauch=.05,hoch=1,kipp=0,seite=0}={}){const li=m._p(-br/2+seite,h,v),re=m._p(br/2+seite,h,v),auf=m._r_(0,cos(neig),sin(neig)).normalize(),nor=m._r_(0,sin(neig),-cos(neig)).normalize();
  // Vorderseite zeigt zur Figur: von ihr aus links = +x der Figur
  k.lege(re,li,auf,nor,{bauch:-bauch,wind,t,halt:.42,kipp});const ax=m._r_(1,0,0);halte(m,'l',re,{aussen:ax,nor});halte(m,'r',li,{aussen:ax.clone().negate(),nor})}
const ST=V(SX,0,0);
export default [
// ---- Clara kommt aus dem Wald, liest, stößt ans Knie, Karte klappt übers Gesicht
S('karte',5,'Dann',0,null,b=>{const O=F.feld(b,{tag:'mittag',ziel:[2.5,1.1,-1.2],weite:4.8,nah:[2.4,.4]});const m=claraMit(b),k=D.karte(b);const TT=Math.min(b.zeit(5,'Karte')+.02,b.dauer-1.35),x0=2.40,zE=-.50,v=1.12;
  b.teilchen(16,'zettel',(i,t)=>{const a=(t*.35+zufall(i,1)*3)%3;return{p:[lerp(-.6,5.4,zufall(i,2))+.25*sin(a*2+i),3.4-a*1.2,-4.5+3.4*zufall(i,3)],s:.022,a:stufe(0,.3,a)*(1-stufe(2.6,3,a)),c:i%2?[.62,.42,.14]:[.45,.50,.16],r:i+a*3}});
  return t=>{const s=Math.min(t,TT)*v,z=zE-v*TT+s,rest=clamp((t-TT)/.10);O.setzeStein(SX,0,.02*Math.max(0,nach(t,[TT],7,26)));
    const kl=stufe(TT+.05,TT+.24,t),ab=stufe(TT+.95,TT+1.30,t),ruck=Math.max(0,nach(t,[TT],5,11));
    if(t<TT)geh(m,x0,z,0,s,{laenge:.60,beugen:.05,ph:.0});else{const f=()=>geh(m,x0,zE,0,TT*v,{laenge:.60,beugen:.05});const g=()=>{wo(m,x0,zE,0);m.pose({beugen:.20*kl*(1-.75*ab),tief:.05-.02*ab,kopf:[-.10*ruck,0,.04*sin(t*3)*ab],atem:sin(t*3)});m.fuss('l',m._p(.10,0,.16),{drehung:.1});m.fuss('r',m._p(-.11,.0,-.10),{drehung:.1})};misch(m,f,g,stufe(TT,TT+.16,t))}
    m.updateMatrixWorld(true);const wip=t<TT?.012*sin(t*v/.30*PI):0;const h0=lerp(1.33,1.36,0);
    // Normal: Karte zum Lesen vor der Brust. Klapp: obere Hälfte fällt über das Gesicht, Halterung hebt sich
    const p=lerp(0,1,kl)*(1-ab);const br=.58,h=lerp(1.275,1.47,p)+wip,vv=lerp(.46,.31,p),ne=lerp(.80,-.10,p);
    const li=m._p(-br/2,h,vv),re=m._p(br/2,h,vv),nor=m._r_(0,sin(ne),-cos(ne)).normalize(),auf=m._r_(0,cos(ne),sin(ne)).normalize();k.lege(re,li,auf,nor,{bauch:-lerp(.05,.115,p),halt:lerp(.42,.36,p),wind:.12+.6*pulse(t,[TT+.1],.1,.3),t,kipp:lerp(0,.10,p)});
    const ax=m._r_(1,0,0);halte(m,'l',re,{aussen:ax,nor});halte(m,'r',li,{aussen:ax.clone().negate(),nor});
    m.schau(m._p(0,h+.02,vv),.75);if(ab>0)m.schau(V(SX,.9,.05),.75*ab);mf(m,t,[[0,'lesen'],[TT+.02,'plumps',.8,.08],[TT+1.05,'stutzt',1,.2]]);
    const Zc=t<TT?z:zE;kamBahn(b,t,[[0,[2.05,1.42,zE-v*TT+2.75],[2.42,1.02,zE-v*TT],37,0],[TT,[1.35,1.52,2.15],[2.40,1.02,zE+.1],37,0],[TT+.5,[1.32,1.52,2.12],[2.38,1.03,zE+.12],37,0],[b.dauer,[1.42,1.50,2.02],[2.38,1.05,zE+.1],36.5,0]],{schuettel:.0025*pulse(t,[TT],.02,.2)});b.fokus(m.k.kopf,{blende:.75});mess(b,m.sack.zeichen,t,'Sack')}}),
// ---- Moment. Der Stein steht falsch!
S('falsch',6,'„Moment',0,null,b=>{const O=F.feld(b,{tag:'mittag',ziel:[2.4,1.2,-.4],weite:4.2,nah:[2.4,-1.2]});const m=claraMit(b),k=D.karte(b);const Ts=b.zeit(7,'Stein'),Tf=b.zeit(7,'falsch'),TE=b.dauer,TH=Math.min(Tf+.55,TE-.30);
  return t=>{O.setzeStein(SX);const auf=stufe(Ts-.34,Ts-.10,t),ab=stufe(TH-.10,TH+.22,t),bou=nach(t,[Ts-.08,Tf],8,20);steh(m,2.40,-.62,.0,t,{beugen:.10+.10*auf*(1-ab)-.10*ab+.03*bou,neigen:.04*ab,drehen:.10*auf-.10*ab,tief:.01+.02*Math.max(0,bou)});
    const h=lerp(1.275,1.10,auf),v=lerp(.46,.37,auf),ne=lerp(.80,1.0,auf),wk=1-auf;const nor=m._r_(0,sin(ne),-cos(ne)).normalize(),au=m._r_(0,cos(ne),sin(ne)).normalize(),ax=m._r_(1,0,0);
    // beide Hände halten; ab Ts zeigt die rechte, die linke hält das Blatt am Rand, es hängt
    const re=m._p(lerp(.29,.42,auf),h+.10*auf,v-.08*auf);if(auf<.02){const li=m._p(-.29,h,v);k.lege(re,li,au,nor,{bauch:-.05,halt:.42,wind:.10,t});halte(m,'l',re,{aussen:ax,nor});halte(m,'r',li,{aussen:ax.clone().negate(),nor})}
    else{const K0=[m._p(-.29,h,v),re];// Blatt gleitet zur linken Seite, von einer Hand gehalten, hängt nach unten
      const nL=mix(nor,m._r_(.85,.1,.5),auf).normalize(),mi=mix(K0[0],re.clone().add(V(0,-.44,0)).add(m._r_(.02,0,-.02)),auf),aL=mix(au,m._r_(-.35,.15,.93),auf).normalize();k.lege(re,mi,aL,nL,{bauch:-.05+.09*auf,halt:.42,wind:.25,t});
      const hl=()=>halte(m,'l',re,{aussen:ax,nor}),hl2=()=>kneif(m,'l',re.clone().add(V(0,-.012,0)),{finger:m._r_(.10,-.75,.65),flaeche:m._r_(-.9,-.1,.1),ellbogen:m._r_(.8,-.7,-.4)},{zei:.3,mit:.35,rin:.45,kle:.5,dau:.35});armMisch(m,'l',hl,hl2,auf);
      const zeig=()=>strecken(m,'r',V(SX-.27,.94,.10),{st:.93,f:.85,je:{zei:.03,mit:.88,rin:.9,kle:.9,dau:.55},fl:m._r_(.75,-.55,.1),ell:m._r_(-.9,-.55,-.1)}),huef=()=>{m.hand('r',m._p(-.235,1.02,.06),{finger:m._r_(.75,-.35,.50),flaeche:m._r_(.65,0,-.5),ellbogen:m._r_(-1,-.05,-.45)});m.finger('r',.30,{dau:-.1})};
      if(ab<=0)armMisch(m,'r',()=>halte(m,'r',K0[0],{aussen:ax.clone().negate(),nor}),zeig,auf);else armMisch(m,'r',zeig,huef,ab)}
    mf(m,t,[[0,'stutzt'],[Ts-.30,'empoert',.9,.15],[TH+.10,'streng',1,.25]]);m.schauFolge(t,[[0,m._p(0,1.27,.45),.8],[.24,V(SX,.88,.1),.8,.14],[.58,m._p(0,1.27,.45),.8,.14],[Ts-.40,V(SX,.95,.1),.75,.16],[Tf-.10,V(1.65,1.45,3.0),.75,.2],[TH+.05,V(-1.4,1.2,2.6),.9,.28],[TH+.42,V(5.5,1.3,2.2),.9,.34]]);
    m.reden(t,{worte:[...b.worte(6),...b.worte(7).filter(w=>w.t0<Tf+.6&&!/^(Sie|misst)/.test(w.text||w.w||''))]});
    kamBahn(b,t,[[0,[1.88,1.34,1.95],[2.32,1.05,-.30],41,0],[Ts-.35,[1.84,1.12,1.55],[2.34,1.33,-.35],40,0],[Tf,[1.72,1.40,1.58],[2.36,1.35,-.45],39,0],[TE,[1.68,1.44,1.65],[2.36,1.34,-.45],39,0]]);b.fokus(m.k.kopf,{blende:.7});mess(b,m.sack.zeichen,t,'Sack')}}),
// ---- Sie misst, noch mal
S('misst',7,'Sie',0,null,b=>{const O=F.feld(b,{tag:'mittag',ziel:[1.1,.6,.1],weite:4.4,nah:[1.0,1.6]});const m=L.clara(b),g=D.rucksack(b),mb=D.massband(b);g.position.set(.42,.012,.46);g.rotation.set(0,-.10,0,'YXZ');const T8=b.zeit(8,'Sie'),TN=b.zeit(8,'mal'),TE=b.dauer,TS=Math.max(TN+.25,TE-1.18),TJ=TS+.22;const A=V(SX-.262,.60,.02);
  // Entengang rückwärts vom Stein zur alten Mulde: Clara hockt mit Blick zum Stein
  const hock=(x,t,ph,o={})=>{const s=(1.6-x)/.40;wo(m,x-.40,.06,PI/2);m.pose({beugen:.86,tief:.09+.012*sin(ph*2),kopf:[-.30,0,0],atem:sin(t*3),neigen:.03*sin(ph)});m.updateMatrixWorld(true);const s2=u=>{const n=Math.floor(u),f=clamp((u-n)/.55);return[n+stufe(0,1,f),sin(PI*f)*(f<1?1:0)]};const [a,ha]=s2(s),[c,hc]=s2(s+.5);const X=k=>1.6-k*.40-.40;m.fuss('l',V(X(a)+.10,.07*ha,-.04),{drehung:.2,knie:m._r_(.2,.2,1)});m.fuss('r',V(X(c-.5)-.04,.07*hc,.17),{drehung:.2,knie:m._r_(-.2,.2,1)});m.updateMatrixWorld(true)};
  return t=>{O.setzeStein(SX);const lauf_=stufe(.05,T8-.12,t),n2=stufe(T8+.05,T8+.40,t),z2=stufe(T8+.55,TS-.18,t),q=t<T8?lauf_:lerp(1,.80,n2)+.20*z2;const e=V(lerp(1.55,.12,q),.60,.04),geht=t<T8-.12||t>T8&&t<TS-.18,ph=(t<T8?lauf_*3.4:3.4+n2*.6+z2*.7)*2*PI;const zu=clamp((t-TS)/.20)**1.6,hopp=clamp((t-TJ)/.40),hy=hopp>0&&hopp<1?1.0*(hopp*.40)*0+(1.72*(t-TJ)-4.905*(t-TJ)**2):0,oben=stufe(TS+.05,TJ+.05,t);
    if(t<TS+.05)hock(e.x+.02,t,ph,{geht:false});else{const hoch=()=>{wo(m,.12+.02-.40+.05*oben,.06,PI/2-.55*oben);m.position.y=Math.max(0,hy);m.pose({beugen:-.06+.10*stufe(.95,1,hopp),tief:.03+.10*(1-stufe(0,.2,hopp))*(1-stufe(.9,1,hopp))+.06*pulse(t,[TJ+.44],.05,.2),kopf:[-.06,0,.02],atem:sin(t*6)});m.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.12,.05*sin(PI*hopp),s*.03),{spitze:.5*sin(PI*hopp),drehung:.2})};misch(m,()=>hock(.14,t,ph,{}),hoch,oben)}
    const E2=hz(m,'r');const frei2=t>TS;
    // Band: eine Seite hakt am Stein, Kapsel in der rechten Hand. Beim Zurücksausen löst sich der Haken
    const griffR=()=>umfass(m,'r',e.clone().add(V(-.035,.022,0)),{achse:V(0,0,-1),flaeche:V(0,-1,.0),ellbogen:V(-.8,.1,1)},{r:.034,f:.62,dau:.35});
    if(!frei2){griffR();
      // linke Hand: beim Laufen am Band entlang, in der Mitte rechnen mit Fingern
      const rech=stufe(T8-.42,T8-.25,t)*(1-stufe(T8+.02,T8+.2,t));const band=()=>kneif(m,'l',e.clone().add(V(.15,-.002,0)),{finger:V(.45,-.8,-.1).normalize(),flaeche:V(-.2,-.1,1).normalize(),ellbogen:V(-.7,.0,-1)},{zei:.35,mit:.5}),zae=()=>{frei(m,'l',[.20,1.02,.46],[-.1,1,.15],[-.25,.1,-1],[.7,-.7,-.2],.9);const n=Math.floor((t-(T8-.30))/.13);m.finger('l',.9,{zei:n>=0?.05:.9,mit:n>=1?.05:.9,rin:n>=2?.05:.9,dau:.5})};armMisch(m,'l',band,zae,rech)}
    else{const E=()=>{frei(m,'r',[.36,1.12+.06*oben,.32],[-.05,.9,.45],[-.3,-.1,-1],[.8,-.6,-.2],.6)},Z=e;if(oben<.5)armMisch(m,'r',griffR,E,oben);else E();frei(m,'l',lerp(0,1,oben)<.5?[.24,1.0,.36]:[.36,1.42,.30],[.1,.9,.3],[-.3,0,1],[.8,-.6,-.2],.15,{spreiz:.4});
      const h=m.handpunkt('r',.07,.045);mb._e=h}
    m.updateMatrixWorld(true);const ka=frei2?mix(e,m.handpunkt('r',.07,.045).add(V(.0,-.02,0)),oben):e;if(t<TS)mb.lege(A,ka,{durch:.012});else{const a=mix(A,ka.clone().add(V(.05,-.01,0)),zu);a.y+=.10*sin(PI*zu);mb.lege(a,ka.clone().add(V(0,0,.001)),{durch:.02,welle:sin(PI*zu),t})}
    mf(m,t,[[0,'lesen'],[T8-.40,'rechnet',1,.14],[T8+.1,'lesen',1,.2],[TS-.30,'stutzt',1,.12],[TS+.06,'schreck',1,.09]]);
    m.schauFolge(t,[[0,V(1.3,.0,.1),.7],[T8-.42,m._p(.2,1.05,.5),.7,.12],[T8+.06,V(1.2,0,.1),.7,.16],[TS-.32,V(SX,.4,0),.75,.14],[TJ,V(.9,1.45,3.2),.8,.16]]);
    if(m.brille)m.brille.rotation.z=.15*stufe(TJ,TJ+.2,t);
    kamBahn(b,t,[[0,[1.30,1.80,3.15],[1.64,.66,.0],42,0],[T8,[.15,1.70,3.10],[.06,.66,.0],43,0],[TS-.15,[.13,1.55,3.0],[.05,.74,.0],43,0],[TS+.20,[.12,1.47,3.0],[.08,.92,.0],45,0],[TE,[.12,1.46,2.95],[.09,.92,.0],44.5,0]]);b.fokus(m.k.kopf,{blende:.6});mess(b,g.zeichen,t,'Sack')}}),
// ---- Und rennt!
S('rennt',9,'Und',0,null,b=>{const O=F.feld(b,{tag:'mittag',ziel:[3,1,4.4],weite:5.5,nah:[3.2,4.6],stein:SX});const m=claraMit(b),k=D.karte(b);const TB=b.zeit(9,'rennt')+.05,TR=Math.min(TB+.62,b.dauer-.52),TE=b.dauer;const bahn=t=>{const s=.2+3.9*t;return s};const C=new T.CatmullRomCurve3([[-3.4,4.35],[-1.4,4.35],[.4,4.45],[1.7,4.85],[3.2,4.55],[5.2,4.30],[7.5,4.30],[11,4.3]].map(([x,z])=>V(x,0,z)),false,'centripetal'),G=C.getLength();
  b.teilchen(22,'ballen',(i,t0)=>{const t=t0,per=.257,n=Math.floor(t/per)-i%4,a=t-n*per-.02*(i%5);if(n<0||a<0||a>.6)return null;const p=C.getPointAt(clamp((.2+3.9*n*per)/G,0,1));return{p:[p.x-.3*a+.08*sin(i*3),.04+.35*a,p.z+(zufall(i,2)-.5)*.3],s:.04+.16*a,a:.32*(1-a/.6),c:[.74,.62,.46]}});
  return t=>{O.setzeStein(SX);const s=bahn(t),u=clamp(s/G,0,1),p=C.getPointAt(u),d=C.getTangentAt(u);wo(m,p.x,p.z,Math.atan2(d.x,d.z));const ph=m.gehPhase(s,{laenge:1.0});m.gehen(ph,{laenge:1.0,rennen:1,beugen:.10});m.updateMatrixWorld(true);
    const kl=stufe(TB-.10,TB+.06,t)*(1-stufe(TR,TR+.16,t)),nh=stufe(TR,TR+.16,t);
    const br=.56,h=lerp(1.30,1.50,kl)-.06*nh,vv=lerp(.44,.30,kl),ne=lerp(.75,-.12,kl);const li=m._p(-br/2,h,vv),re=m._p(br/2,h,vv),nor=m._r_(0,sin(ne),-cos(ne)).normalize(),auf=m._r_(0,cos(ne),sin(ne)).normalize(),ax=m._r_(1,0,0);k.lege(re,li,auf,nor,{bauch:-lerp(.05,.12,kl),halt:lerp(.42,.36,kl),wind:.7+.5*kl,t,kipp:lerp(.05,.12,kl)});halte(m,'l',re,{aussen:ax,nor});halte(m,'r',li,{aussen:ax.clone().negate(),nor});
    mf(m,t,[[0,'eilig'],[TR,'schreck',.8,.12],[TR+.3,'eilig',1,.15]]);m.schau(m._p(0,1.55,4),.5);
    const Cam=tt=>{const q=C.getPointAt(clamp(bahn(tt)/G,0,1)),r=stufe(TE-.22,TE+.10,tt);return[[q.x+2.75,1.42,q.z+1.15],[q.x+.05,.98,q.z],38]};const c=Cam(t),r=clamp((t-(TE-.16))/.16)**2;const dr=1.5*r;const zx=c[1][0]-c[0][0],zz=c[1][2]-c[0][2],ca=cos(dr),sa=sin(dr),z2=[c[0][0]+zx*ca-zz*sa,c[1][1],c[0][2]+zx*sa+zz*ca];b.kamera(c[0],z2,38,{t,wackeln:.006});b.cam.updateMatrixWorld(true);if(r>0)wisch(b,t,tt=>{const c=Cam(tt),r=clamp((tt-(TE-.16))/.16)**2*1.5,zx=c[1][0]-c[0][0],zz=c[1][2]-c[0][2];return[c[0],[c[0][0]+zx*cos(r)-zz*sin(r),c[1][1],c[0][2]+zx*sin(r)+zz*cos(r)],38]});b.fokus(m.k.kopf,{blende:.7});mess(b,m.sack.zeichen,t,'Sack')}}),
];
