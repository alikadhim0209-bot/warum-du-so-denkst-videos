// Szenen 0–4: Hook, Nachbarin, Wette, Eimer, Saugt
import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,S,L,D,K,H,haus,schlauch,bahn,limo,sieden,pegel,BY,GZ,GH,XS,ZS,TY,LY,AX,FY,setz,haut,mund,achsen,mf,mess,frei,haeng,steh,knie,wo,quer,vorn,hSch,haeltSch,hof,HK,LS,HUNDP,liegt,buchLage,buchHand,kamBahn,wisch,umfass,flach,kuppe,kneif,misch,armMisch,s1,mix,nick,pulse,nach,hook,PI,sin,cos,abs,exp,kopfP} from './platz.js';
// Hand über Hand: Weg eines Griffs. p 0..1: greifen oben, nach unten-aussen führen, zurück
export const seilHand=(ph)=>{const p=((ph%1)+1)%1;return p<.62?{v:stufe(0,1,p/.62)*.0+p/.62,z:1}:{v:1-stufe(0,1,(p-.62)/.38),z:0}};
export const haengeBahn=(yE,A,Z,q,schl=0)=>{const P=[];const n=8,yo=BY+.42;for(let i=0;i<=n;i++)P.push([XS+.006*sin(i*2.1+schl),lerp(yE,yo,i/n),ZS+.006*cos(i*1.7+schl)]);P.push([XS,BY+.585,1.56],[A.x,A.y,A.z],[Z.x,Z.y,Z.z],[Z.x+.05,Z.y-.16,Z.z-.06],[Z.x+.13,Z.y-.13,Z.z-.05],[q.aus.x+.05,q.aus.y-.09,q.aus.z-.005],q.aus.toArray(),q.P.toArray(),q.ende.toArray());return P};
// Haltung im ersten und letzten Bild: kniet hinter dem Geländer, Gesicht nach oben zur Kamera, Schlauch saust Hand über Hand nach unten.
// o = Versatz des Ortes, ein 0..1 = Schlauchende kommt von unten zum Mund, hof_ 0..1 = Augen in den Hof
export const HOCH=.24;
export const hookHaltung=(f,sc,t,yE,o=[0,0,0],{ein=1,los=1,hof_=0,kam,miene=[[0,'schelm',1]],mt=t}={})=>{const [ox,oy,oz]=o,O=V(ox,oy,oz),ph=t*2.15+.30,a=seilHand(ph),c=seilHand(ph+.5),w=sin(t*2.15*2*PI);
  knie(f,ox-.02,1.05+oz,0,t,{y:BY+oy+HOCH,beugen:-.02+.025*w,kopf:[0,0,0],neigen:.02*w,drehen:.05*sin(t*2.15*PI*2+.6)});f.schau(kam,lerp(.88,.72,hof_)*lerp(.35,1,ein));f.k.kopf.rotation.z+=.10+.03*sin(t*4);f.k.kopf.rotation.x-=.36;f.updateMatrixWorld(true);mf(f,mt,miene);{const e=f._schau;mf(f,mt,miene,{kopf:false,blick:[lerp(e[0],.24,hof_),lerp(e[1],-.42,hof_)]})}
  const q=quer(f,1);for(const k of ['aus','P','ende'])q[k].addScaledVector(q.a.auf,.008).addScaledVector(q.a.vor,-.012);const hub=V(.06,-.36,.16).multiplyScalar(1-ein);for(const k of ['aus','P','ende'])q[k].add(hub);
  const A=V(.05,BY+.86,1.350).add(O),Z=V(.07,BY+1.00,1.235).add(O),u=k=>mix(Z,A,k.v).add(V(k===a?-.004:.004,k.z?0:.035*sin(PI*k.v),k.z?0:-.03*sin(PI*k.v))),PA=u(a),PC=u(c),ax=V(0,.55,-.6);
  const P=[],yo=BY+.42;for(let i=0;i<=8;i++)P.push([XS+.03*(1-i/8)*sin(t*7+i*.5),lerp(yE,yo,i/8),ZS+.015*(1-i/8)*cos(t*6+i*.5)]);P.push([XS+.02,BY+.56,1.56]);
  const L_=P.map(k=>V(...k).add(O)),m=q.aus.clone().add(V(.05,-.07,.02));sc.setze([...L_,A,Z,Z.clone().add(V(.07,-.12,-.06)),Z.clone().add(V(.16,-.06,-.07)),m,q.aus,q.P,q.ende]);sc.marken(t*1.6,sc.beiPunkt(Z));
  const arme=los;for(const [n,k,G] of [['r',a,PA],['l',c,PC]]){const s=n==='l'?1:-1,zug=()=>umfass(f,n,G,{achse:ax,flaeche:f._r_(-s*.9,.1,.35),ellbogen:f._r_(s*.8,-.8,-.2)},{r:.011,f:k.z?.86:.45,dau:k.z?.7:.25,d:.008});
    if(arme>=1)zug();else if(n==='l')armMisch(f,n,()=>umfass(f,n,q.aus.clone().add(V(.012,-.018,.0)),{achse:V(-.75,.6,0),flaeche:V(-.1,.1,-1),ellbogen:f._r_(.8,-.8,.1)},{r:.011,f:.86,dau:.7,d:.008}),zug,los);else zug()}};
// Der Hof von oben: Tisch, Krug, lesende Nachbarin. lage([x,y,z], Größe, Krug extra): Fuß des Tisches dort. Für den steilen Blick wird die Gruppe vergrößert
export const hofVonOben=b=>{const G=new T.Group(),I=new T.Group();b.s.add(G);G.add(I);I.position.set(-XS,0,-ZS);const n=L.nachbarin(b),bu=D.buch(b),kr=D.krug(b),li=limo(b),ti=D.tisch(b),st=D.strauss(b,[-.25,TY,1.49]),lg=setz(D.liegestuhl(b),[LS[0],0,LS[2]],LS[3]);for(const o of [n,bu,kr,li.g,ti,st,lg])I.add(o);kr.rotation.y=-.9;st.visible=false;
  return(t,p,s=1,k=1,dreh=0)=>{G.rotation.y=0;G.position.set(0,0,0);G.scale.setScalar(1);I.position.set(0,0,0);G.updateMatrixWorld(true);liegt(n,t,{kopf:[.02*sin(t*1.3),.10*sin(t*2.2),0]});buchLage(n,bu,{});bu.blatt(clamp((t-.5)/.5));buchHand(n,'l',bu);buchHand(n,'r',bu);mf(n,t,[[0,'liest',1]]);li.setze(XS,ZS,LY,{t,welle:.0006,unruhe:3});
    kr.position.set(XS,TY,ZS);kr.scale.setScalar(k);li.g.scale.setScalar(k);li.g.position.set(XS*(1-k),TY*(1-k),ZS*(1-k));I.position.set(-XS,0,-ZS);G.position.set(...p);G.scale.setScalar(s);G.rotation.y=dreh;G.updateMatrixWorld(true)}};
// Kamera über dem Geländer: Ort und Ziel, dazu die Lage des Hofs relativ zum Ort. Die beiden Bilder an der Naht sind gleich
export const HB={ort:[.02,BY+2.60,1.64],ziel:[.02,BY+1.60,1.64-.245],fov:45,hof:[.75,.66],gr:1.85,kr:2.7,dreh:-.42};
export default [
S('hook',null,null,null,null,b=>{const O=haus(b,{licht:{weite:3.4,ziel:[0,BY+.7,1.0]},sofa:true,vorhang:false});const f=L.flo(b,{gesicht:'FloSchelm86'}),sc=schlauch(b,{r:.0100,N:380,dicht:2.2,rand:1}),h=hook(b,'Merkt sie das?',{oben:.045,bis:1.9}),hv=hofVonOben(b);
 const z=b.zeit(0,'Krug'),d=b.dauer;return t=>{const T1=z-.62,T2=z+.12,fa=s1(t,T1,T2);hookHaltung(f,sc,t,kf(t,[[0,9.6],[T1,7.6],[T2,4.2],[d,2.15]]),[0,0,0],{hof_:s1(t,.42,.58)*(1-s1(t,1.02,1.18)),kam:V(...HB.ort)});
  hv(t,[lerp(HB.ort[0]+HB.hof[0],XS,fa),0,lerp(HB.ort[2]+HB.hof[1],ZS,fa)],lerp(HB.gr,1,fa),lerp(HB.kr,1,fa),lerp(HB.dreh,0,fa));
  const o=HB.ort,q=HB.ziel;kamBahn(b,t,[[0,o,q,HB.fov],[T1,[o[0]+.01,o[1]-.05,o[2]+.02],[q[0]+.02,q[1]-.05,q[2]+.03],HB.fov-1],[T1+.30,[.08,BY+1.35,2.35],[.03,BY+.35,2.02],44],[T2,[.10,2.35,2.62],[0,.70,ZS],38],[d-.25,[.06,1.72,2.42],[0,.74,ZS],34],[d,[.055,1.70,2.40],[0,.74,ZS],34]]);
  b.fokus(t>T1+.2?null:f.k.kopf,{blende:.02});h(t)}}),
S('nachbarin',1,'Er',null,null,b=>{const o=hof(b),{n,h,bu,li2}=o,sc=schlauch(b,{r:.0125,N:140});const zN=b.zeit(2,'Noch!'),d=b.dauer;return t=>{const lesen=t;liegt(n,t,{kopf:[.02*sin(t*1.3),.05*sin(t*.9),0]});buchLage(n,bu,{});bu.blatt(clamp((t-.55)/.55));buchHand(n,'l',bu);buchHand(n,'r',bu);n.schau(bu.position,.6);mf(n,t,[[0,'liest',1]]);
  const T_=zN+.02,yE=t<T_?lerp(2.15,LY,stufe(0,1,clamp(t/T_))**1.0):lerp(LY,TY+.05,stufe(0,1,clamp((t-T_)/.30)));const w=.020*(1-clamp(t/T_))*sin(t*5)+.008*sin(t*3);const P=[];for(let i=0;i<=8;i++)P.push([XS+w*(1-i/8),lerp(yE,7,i/8),ZS]);sc.setze(P);li2.setze(XS,ZS,LY,{t,welle:t>T_?.0035*exp(-(t-T_)*2.4):.0004,unruhe:16});
  const E=V(XS,yE,ZS);h.sitz(t,{});h.zu(E,.75,{roll:.10*sin(t*1.7)+.22*s1(t,zN+.1,zN+.45)});const bl=h.blickAuf(E);h.gesicht({lid:1.12,ohr:.25+.35*s1(t,.3,.7),bi:.3+.5*s1(t,zN,zN+.3),blick:bl,t});h.wedel(t,{a:.4,f:2});h.fleck(0);
  kamBahn(b,t,[[0,[.10,1.30,7.9],[.0,.86,2.2],31],[d,[.03,1.22,7.35],[.02,.84,2.2],31]]);b.fokus(n.k.kopf,{blende:.10});mess(b,o.ki.zeichen,t,'Kiste')}}),

S('wette',3,'Flo',null,null,b=>{const O=haus(b,{licht:{weite:3.4,ziel:[0,BY+.7,1.0]},vorhang:false});O.offen(1);const f=L.flo(b),j=L.jakob(b),pc=D.schuessel(b),sc=schlauch(b,{r:.0115,N:220}),d=b.dauer,z=b.zeit(4,'leer,')-.02;D.tisch(b);D.krug(b).position.set(XS,TY,ZS);const li=limo(b);D.strauss(b,[-.25,TY,1.49]);setz(D.liegestuhl(b),[LS[0],0,LS[2]],LS[3]);const w4=b.worte(4).slice(0,6);
 const klopf=[b.zeit(3,'wettet:')+.05,b.zeit(4,'Den')+.12,b.zeit(4,'trink')+.10];
 return t=>{const fern=t>=z;O.offen(!fern);const kl=nach(t,klopf,9,20)*.02;
  steh(f,-.27,.82,.42,t,{beugen:-.03+kl,drehen:.10*s1(t,.1,.4)+.05*sin(t*2.4),kopf:[-.07+nick(t,klopf[1],2,.30,.07),-.10,.05*sin(t*3)]});steh(j,.34,.60,-.42,t,{beugen:.05+.02*sin(t*9)*s1(t,.7,1),kopf:[.04,.20*sin((t-.55)*8.5)*s1(t,.55,.8)*(1-s1(t,2.6,3)),.06]});
  const sch=pulse(t,klopf,.10,.14);armMisch(f,'r',()=>{},()=>flach(f,'r',f._p(-.02,1.22,.155+.085*(1-sch)),{finger:f._r_(.80,.42,.05),flaeche:f._r_(0,0,-1),ellbogen:f._r_(-.7,-.7,.15)},.15,{spreiz:.25}),s1(t,.0,.28));
  const H1=f._p(.23,1.16+.05*sin(t*2.2),.30);umfass(f,'l',H1,{achse:f._r_(-.25,1,.15),flaeche:f._r_(-.6,.0,.8),ellbogen:f._r_(.8,-.8,-.1)},{r:.0125,f:.88,dau:.7,d:.008});
  haeltSch(j,'l',pc,j._p(.15,1.10+.006*sin(t*5),.31));
  f.schau(t<.45?j.k.kopf.getWorldPosition(V()):fern?[0,8,20]:mix(j.k.kopf.getWorldPosition(V()),V(.15,BY+1.45,4),s1(t,.4,.62)),.7);j.schau(kopfP(f),.7);
  mf(f,t,[[0,'frech',1],[klopf[0],'prahlt',1,.2]]);mf(j,t,[[0,'spott',1],[.75,'lacht',1,.25]]);f.reden(t,{worte:w4});
  if(!fern){sc.dick(.0115);sc.setze([[0,BY-1.5,1.66],[0,BY+.0,1.62],[-.02,BY+.03,1.45],[-.14,BY+.03,1.28],[H1.x+.02,BY+.35,H1.z+.12],[H1.x+.008,H1.y-.30,H1.z+.03],H1.toArray(),[H1.x-.02,H1.y+.10,H1.z+.02]])}
  else{sc.dick(.036);sc.setze([[XS,TY+.03,ZS],[XS,2,ZS],[XS,5,ZS],[XS,9,ZS],[XS,BY-.4,ZS],[XS,BY+.35,1.60],[-.05,BY+.60,1.35],H1.toArray()])}li.setze(XS,ZS,LY,{t});
  if(!fern){kamBahn(b,t,[[0,[.10,BY+1.46,4.15],[.04,BY+1.30,.7],33],[z,[-.02,BY+1.48,3.75],[.02,BY+1.36,.7],33]]);b.fokus(f.k.kopf,{blende:.16})}
  else{kamBahn(b,t,[[z,[.7,BY-.2,9.0],[0,BY+.1,.8],34],[z+.22,[.7,BY-.45,9.9],[0,BY-.05,.8],34],[z+1.05,[.55,7.9,23.6],[0,7.45,1],37],[d,[.5,7.6,25.2],[0,7.40,1],37]]);b.fokus(null,{blende:.02})}}}),
S('eimer',4,'Wer',null,null,b=>{const O=haus(b,{licht:{weite:2.2,ziel:[0,BY+.7,1.0]},vorhang:false,hof:false,gel:false});const f=L.flo(b),j=L.jakob(b),d=b.dauer,e=D.eimer(b),m=D.mopp(b),ki=D.kiste(b,{zeichen:false});ki.position.set(.06,BY,.84);e.wasser.visible=false;
 const land=.30,HIT=Math.max(2.3,d-.95),LOS=HIT-.93,SH0=.62,SH1=LOS-.05;const w=3.29,E0=.27;
 return t=>{const fall=Math.max(0,land-t),y0=BY+.418+ .5*0+Math.max(0,.34*s1(-t,-land,-.02)*(fall>0?1:0)),pr=t>land?.012*exp(-(t-land)*12)*abs(sin((t-land)*30)):0;const eX=.06;e.position.set(eX,y0+pr,.84);e.rotation.set(0,.04,.05*exp(-Math.max(0,t-land)*8)*sin((t-land)*26)*(t>land?1:0));e.buegel.rotation.x=lerp(-.0,-1.3,s1(t,land+.12,land+.4));e.updateMatrixWorld(true);
  const x=t-LOS;let th=.055;if(x>0)th=Math.min(E0,.055*Math.cosh(Math.min(x,1.5)*w));const na=t-HIT;if(na>0)th=E0-.10*Math.max(0,sin(Math.min(PI,na*7)))*exp(-na*1.5)+ .0;
  m.setze(V(eX+.03,y0+pr+.02,.82),V(-sin(th),cos(th),-.02));
  const T_=na>0?exp(-na*4)*sin(na*16):0;
  steh(f,-.36,.74,.80,t,{beugen:.04-.12*T_-.05*s1(na,0,.12),kopf:[-.04-.32*T_-.10*s1(na,0,.1)*(1-s1(na,.5,.9)),0,.02*sin(t*2)],drehen:.12*s1(t,.4,.8)});steh(j,.50,.68,-.80,t,{beugen:.10*s1(t,0,.3)*(1-s1(t,.5,.9))+.05+(na>.15?.03*sin(t*15):0),kopf:[.02+(na>.2?-.10:0),0,.05*sin(t*2)],drehen:.10*s1(t,.4,.8)});
  // Handschlag
  const pum=s1(t,SH0+.15,SH0+.3)*(1-s1(t,SH1-.2,SH1))*.045*sin((t-SH0-.15)*2*PI*2.1),M=V(.05,BY+1.12+pum,1.03),dx=V(1,0,.04).normalize(),nr=V(0,.06,1).normalize();const uh=s1(t,.36,SH0+.08)*(1-s1(t,SH1,SH1+.3));
  armMisch(f,'r',()=>{},()=>flach(f,'r',M.clone().addScaledVector(nr,.004).addScaledVector(dx,.012),{finger:dx.clone().add(V(0,.05,0)),flaeche:nr.clone().negate(),ellbogen:f._r_(-.4,-1,-.2)},.42,{dau:.1},.065,.016),uh);
  armMisch(j,'r',()=>{},()=>flach(j,'r',M.clone().addScaledVector(nr,-.004).addScaledVector(dx,-.012),{finger:dx.clone().negate().add(V(0,.05,0)),flaeche:nr,ellbogen:j._r_(-.4,-1,-.2)},.42,{dau:.1},.065,.016),uh);
  // Jakobs linke Hand am Stiel, lässt los
  const ax=m.achse(),G=m.am(.90);armMisch(j,'l',()=>{},()=>umfass(j,'l',G,{achse:ax,flaeche:V(-.85,0,-.35),ellbogen:j._r_(.75,-.65,.0)},{r:.014,f:lerp(.88,.30,s1(t,LOS-.12,LOS)),dau:.6,d:.008}),1-s1(t,LOS+.02,LOS+.40));
  f.schau(t<land+.1?e.position.clone().add(V(0,.2,0)):kopfP(j),.65);j.schau(t<land+.05?e.position.clone().add(V(0,.3,0)):kopfP(f),.65);
  mf(f,t,[[0,'verdutzt',1],[.55,'ernst',1,.2],[SH0+.5,'prahlt',1,.3],[HIT-.01,'bong',1,.05],[HIT+.55,'verdutzt',.7,.25]]);mf(j,t,[[0,'spott',1],[HIT-.35,'schreck',.7,.15],[HIT+.22,'lacht',1,.2]]);
  kamBahn(b,t,[[0,[.12,BY+1.24,3.95],[.05,BY+1.08,.8],35],[SH1,[.08,BY+1.26,3.80],[.05,BY+1.10,.8],35],[HIT-.1,[.02,BY+1.28,3.65],[.04,BY+1.12,.8],35],[d,[.0,BY+1.30,3.55],[.03,BY+1.13,.8],35]],{schuettel:.010*exp(-Math.max(0,t-land)*9)*(t>land?1:0)});b.fokus(f.k.kopf,{blende:.14});mess(b,e.zeichen,t,'Eimer')}}),
S('saugt',5,'Er',null,null,b=>{const Zc=b.zeit(6,'Limo')-.10;const o=hof(b,{stock:4,licht:{weite:3.2,ziel:[0,BY+.7,1.0]},innen:true}),{n,h,bu,li2}=o,f=L.flo(b),sc=schlauch(b,{r:.0125,N:240}),d=b.dauer;const lb=o.O;
 return t=>{const hof_=t>=Zc;f.visible=!hof_;if(!hof_){const sg=.5+.5*sin(t*7);knie(f,0,1.00,0,t,{beugen:.15+.05*s1(t,.15,.6)-.02*sg,kopf:[.02-.05*sg,0,.03*sin(t*5)]});f.schau([0,BY+.9,1.9],.35);f.updateMatrixWorld(true);const q=vorn(f);const P=bahn(q.P,{t,hoch:BY+.86,durch:[[0,BY+.90,1.52],q.aus.toArray()]});sc.dick(.0115);sc.setze(P,{bis:LY+.1});li2.setze(XS,ZS,LY,{t});for(const [k,s] of [['l',1],['r',-1]])umfass(f,k,V(s*.225,BY+.74,GZ),{achse:V(0,1,0),flaeche:V(-s*.35,0,.95),ellbogen:f._r_(s*.8,-.8,-.2)},{r:.008,f:.92,dau:.8,d:.006});
   mf(f,t,[[0,'frech',.8],[.22,'saugt',1,.16]]);f.schau([q.aus.x,q.aus.y-.10,q.aus.z+.10],0);f.glut(.18*s1(t,.5,1));kamBahn(b,t,[[0,[.16,BY+1.06,2.42],[0,BY+1.01,1.15],35],[Zc,[.07,BY+1.05,2.12],[0,BY+1.03,1.15],33]]);b.fokus(f.k.kopf,{blende:.3})}
  else{const u=t-Zc,yE=LY+.02+kf(u,[[0,0],[.35,.25],[1.0,1.15],[d-Zc,2.45]]);liegt(n,t,{kopf:[.02*sin(t*1.3),.05*sin(t*.9),0]});buchLage(n,bu);bu.blatt(clamp((u-1.0)/.5));buchHand(n,'l',bu);buchHand(n,'r',bu);n.schau(bu.position,.6);mf(n,t,[[0,'liest',1]]);sc.dick(.017);sc.setze([[XS,TY+.045,ZS],[XS,1.5,ZS],[XS,3,ZS],[XS,5.5,ZS]],{bis:yE});li2.setze(XS,ZS,pegel(yE-LY),{t,welle:.0012,unruhe:12});
   const E=V(XS,yE,ZS);h.sitz(t,{});h.zu(E,.8,{roll:.12*sin(t*2)});h.gesicht({lid:1.3,ohr:.6,bi:.8,kiefer:.35*s1(u,.4,.8),blick:h.blickAuf(E),t});h.wedel(t,{a:.2,f:1.5});h.fleck(0);
   kamBahn(b,t,[[Zc,[.0,1.12,7.1],[-.03,.82,2.0],31],[Zc+.7,[.0,1.14,7.1],[-.03,.90,2.0],31.5],[d,[.02,1.40,7.4],[-.0,1.34,2.0],35]]);b.fokus(h.k.k,{blende:.06});mess(b,o.ki.zeichen,t,'Kiste')}}}),
];
