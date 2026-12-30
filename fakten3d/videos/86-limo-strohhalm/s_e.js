// Szenen 20-23: Luft drückt, zehn Meter, Dusche, Treppenhaus
import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,S,L,D,K,H,haus,schlauch,bahn,limo,sieden,pegel,BY,GZ,GH,XS,ZS,TY,LY,AX,FY,setz,haut,mund,achsen,mf,mess,frei,haeng,steh,knie,wo,quer,vorn,hSch,haeltSch,hof,LS,HUNDP,liegt,buchLage,buchHand,kamBahn,wisch,umfass,flach,kuppe,kneif,misch,armMisch,s1,mix,nick,pulse,nach,PI,sin,cos,abs,exp,kopfP,tropfen,schwall,isst,stabHand,PP,SZP,FB,JB,pumpBahn,balkon,bebt,hocker} from './platz.js';
import {hookHaltung,hofVonOben,HB} from './s_a.js';
export default [
S('luft',21,'Die',null,null,b=>{const o=hof(b,{stock:2,licht:{weite:2.4,ziel:[0,1.0,2.0]}}),{n,h,bu,li2}=o,sc=schlauch(b,{r:.0135,N:420,dicht:1,welle:1}),d=b.dauer,TL=b.zeit(21,'Luft'),TD=b.zeit(21,'drückt'),TH=b.zeit(21,'hoch!');bu.fleck.visible=true;n.hoch(1);
 const PF=[0,1,2,3].map(i=>{const a=i*PI/2+.5;return{g:D.luftpfeil(b,{l:.26,r:.0165,deck:.80}),x:XS+cos(a)*.044,z:ZS+sin(a)*.044,i}}),GR=[0,1,2,3].map(i=>({g:D.luftpfeil(b,{l:.27,r:.021,deck:.70}),i,x:XS+[-.17,.16,-.09,.11][i],z:ZS+[.05,.02,.10,.12][i]}));
 return t=>{const stoss=t<TD?0:1,H=[TD,TD+.62,TD+1.24],dr=Math.max(pulse(t,H,.16,.26),.35*s1(t,TL+.3,TL+.6)*(1-s1(t,d-.3,d))),y=LY+10;// die Säule steht die ganze Zeit; jeder Druck der Luft schickt eine helle Welle hinauf
  sc.dick(.0135+.0010*dr);sc.puls(t<H[0]?-9:t<H[1]?.12+3.2*(t-H[0]):t<H[2]?.12+3.2*(t-H[1]):kf(t,[[H[2],.12],[TD+1.74,3.75],[d,4.35]]));
  sc.setze([[XS,TY+.045,ZS],[XS,1.5,ZS],[XS,3.5,ZS],[XS,6,ZS],[XS,9.5,ZS]],{bis:99});li2.setze(XS,ZS,pegel(y-LY)-.004*dr,{t,druck:dr,welle:.0010+.002*dr,unruhe:12});
  for(const {g,x,z,i} of PF){const an=s1(t,TL-.05+i*.05,TL+.30+i*.05);g.visible=an>.01;const yo=pegel(y-LY)+.006-.012*dr+lerp(.55,.040*(1-dr),an);g.position.set(x,yo,z);g.scale.set(1+.10*dr,1-.12*dr,1+.10*dr);g.mat.opacity=.85*an}
  for(const {g,x,z,i} of GR){const T0=TL+.05+i*.06,q=(((t-T0)/.62)%1+1)%1,an=t<T0?0:Math.min(1,(t-T0)/.2);g.visible=an>.01;g.position.set(lerp(x,XS+(x-XS)*.62,q),lerp(1.36,.97,q),lerp(z,ZS+(z-ZS)*.62,q));g.mat.opacity=.70*an*sin(PI*q)*(1-s1(t,TD+.9,TD+1.2));g.visible=g.visible&&t<TD+1.2}
  liegt(n,t,{kopf:[-.1,.2,0]});buchLage(n,bu);buchHand(n,'l',bu);buchHand(n,'r',bu);mf(n,t,[[0,'liest',.8]]);const E=V(XS,Math.min(y,3),ZS);h.sitz(t,{});h.zu(E,.6,{roll:.1});h.gesicht({lid:1.3,ohr:.5,bi:.7,blick:h.blickAuf(E),t});h.fleck(1);
  const TT=TD+1.12;kamBahn(b,t,[[0,[.16,1.52,4.3],[.03,.96,1.66],24],[TL+.2,[.12,1.40,3.75],[.02,.94,1.66],23],[TT-.2,[.12,1.40,3.7],[.02,1.00,1.66],23.5],[Math.min(d-.12,TT+.62),[.20,3.5,6.2],[.05,4.35,1.2],34],[d,[.20,3.7,6.4],[.05,4.6,1.2],34]],{schuettel:.006*pulse(t,H,.02,.12)});b.fokus(null,{blende:t<TT?.10:.02})}}),
S('zehn',22,'Aber',null,null,b=>{const {O,p,pc,unten}=balkon(b,{sofa:false}),li=unten(),f=L.flo(b),j=L.jakob(b),n=L.nachbarin(b),bu=D.buch(b),sc=schlauch(b,{r:.090,N:320,dicht:1}),ms=D.massstab(b,{x:.95,z:ZS,y0:LY,n:10,d:.075}),d=b.dauer,TZ=b.zeit(22,'zehn');n.hoch(1);
 return t=>{li.setze(XS,ZS,pegel(10),{t});sc.setze(pumpBahn(t),{bis:10.8+.015*sin(t*17)});ms.zeig(t<TZ?9.55*stufe(0,1,clamp((t-.10)/(TZ-.16))):Math.min(10,9.55+.45*s1(t,TZ,TZ+.07)));const r=t>TZ+.05?exp(-(t-TZ-.05)*9)*sin((t-TZ-.05)*40):0;ms.position.x=.02*r;
  steh(f,-.45,1.05,.1,t,{kopf:[.4,0,0]});steh(j,-1.0,1.0,.1,t,{kopf:[.4,0,0]});haeltSch(j,'l',pc,j._p(.13,1.06,.31));mf(f,t,[[0,'offen',1]]);mf(j,t,[[0,'offen',1]]);liegt(n,t);buchLage(n,bu);buchHand(n,'l',bu);buchHand(n,'r',bu);mf(n,t,[[0,'liest',.8]]);
  kamBahn(b,t,[[0,[.55,7.0,24.2],[.22,7.55,1.2],38.5],[d,[.50,7.3,23.2],[.22,7.65,1.2],38.5]],{schuettel:.02*Math.abs(r)});b.fokus(null,{blende:.01})}}),
S('dusche',23,'Moment',null,-1.95,b=>{const o=hof(b,{stock:4,innen:true,licht:{weite:3.4,ziel:[0,BY+.7,1]}}),{n,h,bu,li2}=o,p=D.pumpe(b),f=L.flo(b),j=L.jakob(b),sc=schlauch(b,{r:.0125,N:240,dicht:1}),d=b.dauer,HB=.20,Z1=.56,T0=Z1,T1=Z1+.30;p.position.set(...PP);bu.fleck.visible=true;n.hoch(1);
 h.sitz(0,{});h.zu(V(XS,1.6,ZS),.5);liegt(n,0);buchLage(n,bu);const nk=kopfP(n),hk=h.punkt('k',[.0,.62,.36]),ziele=[];for(let i=0;i<9;i++)ziele.push([nk.clone().add(V(.10*(zufall(i,1)-.5),.02+.12*(zufall(i,2)-.5),.12)),.42+.12*zufall(i,3),7,.12]);for(let i=0;i<5;i++)ziele.push([hk.clone().add(V(.10*(zufall(i,4)-.5),.08*(zufall(i,5)-.5),.05)),.42+.12*zufall(i,6),5,.10]);
 const sp=schwall(b,T1,{n:190,weit:1.0,hoch:.95,ziele,r:.009,saat:11}),sp2=schwall(b,T1+.14,{n:120,weit:.8,hoch:.8,r:.008,saat:17});const TN=T1+.44;
 return t=>{const A=t<Z1;o.O.offen(A);f.visible=j.visible=p.visible=A;const y=t<T0?10.8:Math.max(LY,LY+3.6*(1-Math.pow(clamp((t-T0)/(T1-T0)),1.6)));
  if(A){const na=t-HB,ka=na>0?exp(-na*7)*sin(na*30):0;bebt(p,t,.5);p.rotation.z+=.05*ka;p.scale.set(1+.03*ka,1-.05*ka,1);p.hebel(1);p.nadel(.1+.6*Math.max(0,ka));p.updateMatrixWorld(true);
   const los=na>.03?na-.03:-1,E=los<0?V(...SZP):V(SZP[0]-.9*los,SZP[1]+2.6*los-4.9*los*los*1.0,SZP[2]+.6*los);const W1=los>0?.05*sin(los*40):0;
   sc.setze(los<0?[[XS,BY-.4,1.75],...pumpBahn(t,{}).slice(7)]:[[XS,BY-.4,1.75],[XS,BY+.45,ZS],[XS+W1,BY+.85,1.55],[XS+.04+W1,BY+1.10+.4*los,1.36],[E.x-.04,E.y+.22,E.z+.16],[E.x,E.y,E.z]]);
   steh(f,.26,.44,.16,t,{beugen:.30+.30*s1(t,.04,HB)-.26*s1(na,.06,.25),kopf:[-.16-.12*s1(na,.05,.2),0,.04],tief:.05+.12*s1(t,.04,HB)*(1-s1(na,.06,.25))});const Tp=p.localToWorld(V(-.04,D.PH+.012,-.09)),hb=t<HB?1-Math.pow(clamp(t/HB),2):.55*s1(na,.10,.30);flach(f,'r',Tp.clone().add(V(-.02*hb,.05+.42*hb,0)),{finger:V(.80,-.1,.35),flaeche:V(0,-1,0),ellbogen:f._r_(-.9,.0,-.3)},.95,{dau:.8},.06,.035);frei(f,'l',[.24,1.05,.12],[-.6,-.5,.6],[-1,0,0],[1,-.1,-.4],.5);f.schau(los<0?Tp:E,.45);mf(f,t,[[0,'genervt',1],[HB+.05,'schreck',1,.08]]);
   steh(j,.62,.12,-.30,t,{kopf:[.08,0,0],beugen:.06});j.schau(Tp,.5);frei(j,'l',[.20,1.12,.16],[-.8,.3,.3],[0,-.2,-1],[.9,-.6,.0],.3);mf(j,t,[[0,'ratlos',1],[HB+.05,'klappt',1,.08]]);
   kamBahn(b,t,[[0,[.40,BY+1.34,4.1],[.42,BY+.90,.5],34],[Z1,[.40,BY+1.32,3.95],[.42,BY+.90,.5],34]],{schuettel:na>0?.012*exp(-na*9):0});b.fokus(f.k.kopf,{blende:.06})}
  else{sc.dick(.017);sc.setze([[XS,TY+.045,ZS],[XS,1.5,ZS],[XS,3,ZS],[XS,5.5,ZS],[XS,8,ZS]],{bis:y});li2.setze(XS,ZS,LY,{t,welle:.016*exp(-Math.max(0,t-T1)*2.5),unruhe:24});sp(t);sp2(t);const er=t>TN?exp(-(t-TN)*5):0,ho=s1(t,TN+.42,TN+.72);
   liegt(n,t,{kopf:[-.10*er-.42*ho,.05,.0],beugen:-.03*er});buchLage(n,bu,{h:-.05});bu.fleck.scale.set(1.6,1.4,1);buchHand(n,'l',bu);buchHand(n,'r',bu);n.schau(ho>.1?V(.2,7,2.5):bu.position,.55);n.hoch(1);mf(n,t,[[0,'liest',1],[T1+.06,'schreck2',1,.07],[TN-.02,'nass',1,.08],[TN+.45,'sauer',1,.16]]);
   const le=s1(t,TN+.36,TN+.50);h.sitz(t,{duck:.3*er});h.zu(le>.1?V(.1,.75,5):V(XS,1.4,ZS),.6,{roll:.10*er*sin(t*40)+.10*le});h.gesicht({lid:t>TN-.05&&t<TN+.30?.03:1.05,ohr:t<TN+.3?-.4:.3,bi:.4,kiefer:.22*le,zunge:le*(.55+.45*sin((t-TN)*22)),t});h.fleck(1-s1(t,TN+.50,TN+.72));h.wedel(t,{a:.8*le,f:4});
   kamBahn(b,t,[[Z1,[.10,1.26,7.1],[.07,.98,2.0],33],[T1,[.10,1.22,6.95],[.07,.94,2.0],33],[d,[.10,1.18,6.7],[.08,.92,2.0],32.5]],{schuettel:t>T1?.014*exp(-(t-T1)*6):0});b.fokus(null,{blende:.02})}}}),
S('treppenhaus',23,'Moment',null,null,b=>{const X=AX[3],YF=6.4,ZW=-1.49,OF=[X,YF+.12-BY,ZW];const O=haus(b,{fassade:[0,4],flur:true,innen:false,vorhang:false,licht:{weite:3.0,ziel:[X,YF+.8,-.4]}});
 W.requisit(B=>{const wa='wand:#dcb48e',H0=3.1;B.boden(4.4,4.5,'terrazzo:#d8cfc0',[X-.2,YF,-2.55]);B.q(4.4,H0,.06,wa,[X-.2,YF,-4.72],null,{r:.001});B.q(.06,H0,4.5,wa,[X-2.4,YF,-2.5],null,{r:.001});B.q(.06,H0,4.5,wa,[X+1.55,YF,-2.5],null,{r:.001});B.q(4.4,.05,4.5,'wand:#efe4d0',[X-.2,YF+H0,-2.5]);
  for(const s of [-1,1])B.q(1.62-(s>0?.1:0),H0,.06,wa,[X+s*(FBR/2+.80),YF,-.34],null,{r:.001});B.q(FBR,FY-.02,.06,wa,[X,YF,-.34],null,{r:.001});B.q(FBR,H0-FY-1.8,.06,wa,[X,YF+FY+1.8,-.34],null,{r:.001});B.q(FBR+.10,.035,.24,'holz:#e9dfcb',[X,YF+FY-.035,-.34],null,{r:.01});
  W.bilderrahmen(B,{pos:[X+.62,YF+.12+1.72,-4.66],b:.52,h:.66});
  return{}},{})(b,{});
 const weg=W.requisit(B=>{// Wohnungstür links
  B.q(1.06,2.16,.05,'seide:#f0e8d8',[X-.95,YF,-4.68],null,{r:.01});B.q(.90,2.06,.05,'holz:#7d8f9a',[X-.95,YF+.02,-4.655],null,{r:.006});for(const y of [.24,1.16])for(const s of [-1,1])B.q(.32,.72,.02,'holz:#6d7f8a',[X-.95+s*.20,YF+y,-4.625],null,{r:.008});B.kug(.028,'gold:#c79a42',[X-.61,YF+1.02,-4.58]);B.q(.62,.018,.40,'matt:#8a7a62',[X-.95,YF+.002,-4.30],null,{r:.006});
  // Treppe nach oben rechts mit Geländer
  for(let i=0;i<9;i++){B.q(1.0,.17,.29,'stein:#d9d0c0',[X+1.02,YF+i*.17,-1.6-i*.27],null,{r:.012});B.stab([X+.52,YF+i*.17+.17,-1.6-i*.27],[X+.52,YF+i*.17+1.05,-1.6-i*.27],.010,'eisen:#23262a')}B.stab([X+.52,YF+1.05,-1.5],[X+.52,YF+8.6*.17+1.05,-1.6-8.6*.27],.024,'holz:#8a5f38');
  return{}},{})(b,{});
 // Gitter vor dem Fenster, Stäbe wie oben am Balkon
 W.requisit(B=>{B.in([X,YF+.12-BY,-.02],null,1,()=>H.feld(B,FBR));return{}},{})(b,{});
 b.punkt?.([X-.5,YF+2.3,-2.2],'#ffe2bd',5,6);
 // Hof unter dem Fenster: so verkleinert, dass er im letzten Bild genau so liegt wie im ersten
 const hv=hofVonOben(b),K0=HB.ort.map((v,i)=>v+OF[i]),Q0=HB.ziel.map((v,i)=>v+OF[i]),QU=K0[1]/HB.ort[1],HP=[K0[0]+HB.hof[0]*QU,0,K0[2]+HB.hof[1]*QU];
 // abgestreifte Putzhandschuhe
 const hs=[0,1].map(()=>{const g=D.gr(b),m=b.mat('#f2c21e',{rau:.45});const k=(r,p,s)=>{const q=b.kugel(r,m,p,g);q.scale.set(...s)};k(.045,[0,0,0],[1,1.15,.5]);for(let i=0;i<4;i++)k(.012,[-.031+.021*i,.075+.008*sin(i*1.1),0],[1,3.2,.9]);k(.013,[.050,.015,0],[2.2,1.6,.9]);b.zylinder(.036,.11,m,[0,-.09,0],null,{oben:.033,eltern:g});return g});
 const f=L.flo(b,{putzen:true}),f2=L.flo(b,{gesicht:'FloSchelm86'}),m=D.mopp(b),e=D.eimer(b),sc=schlauch(b,{r:.0100,N:380,dicht:2.2,rand:1}),d=b.dauer,Z1=1.02,Z2=1.62,Z3=d-1.22;setz(hocker(b),[X-.42,YF,-1.27]);setz(e,[X-.42,YF+.43,-1.27],-1.52);e.wasser.visible=true;
 return t=>{sc.g.visible=t>=Z3;weg.visible=true;m.visible=t<Z3;f2.visible=t>=Z3;for(const g of hs)g.visible=t>=Z3&&t<Z3+.6;hv(t-d,HP,HB.gr*QU,HB.kr,HB.dreh);
  if(t<Z1){const u=t,w=sin(u*7.2)*(1-s1(u,.62,.80)),P=V(X-.17+.05*cos(u*7.2),YF,-1.72+.15*w);const bl=s1(u,.60,.80);m.setze(P,V(.05,1,.03-.10*w));m.bieg(0,-.05*cos(u*7.2)*(1-bl));steh(f,X+.20,-1.74,lerp(-1.35,-.75,bl),t,{y:YF,beugen:.20*(1-bl)+.04,kopf:[.12*(1-bl)-.04,.10*bl,.05],drehen:.10*w});halt(f,m);f.schau(bl>.5?V(X-.3,YF+1.0,.2):P,.45);mf(f,t,[[0,'genervt',1],[.66,'verdutzt',1,.14]]);
   kamBahn(b,t,[[0,[X-2.20,YF+1.30,-1.18],[X+.10,YF+1.0,-1.50],48],[Z1,[X-2.10,YF+1.28,-1.16],[X+.10,YF+1.0,-1.50],47]]);b.fokus(f.k.kopf,{blende:.05});mess(b,e.zeichen,t,'Eimer')}
  else if(t<Z2){steh(f,X,-1.7,0,t,{y:YF});m.visible=false;f.visible=false;kamBahn(b,t,[[Z1,[X+.22,YF+2.30,.42],[HP[0]-.18,.9,HP[2]+.22],34],[Z2,[X+.30,YF+2.10,.46],[HP[0]-.10,.9,HP[2]+.08],22]]);b.fokus(null,{blende:.02})}
  else if(t<Z3){f.visible=true;const u=t-Z2,A=s1(u,.18,.34),B_=s1(u,.44,.58);steh(f,X,-.92,0,t,{y:YF,beugen:.02,kopf:[lerp(.06,-.02,A),0,.08*B_]});m.setze(V(X+.24,YF,-.72),V(-.05,1,-.08));halt(f,m,1);f.schau(B_>.3?V(X,YF+1.46,2):A>.3?V(X-1.6,YF+1.3,-1.4):V(X-.4,YF-.8,2.2),.62);mf(f,t,[[0,'verdutzt',1],[Z2+.42,'schlau',1,.16]]);
   kamBahn(b,t,[[Z2,[X+.05,YF+2.08,.50],[X,YF+1.36,-.8],34],[Z3,[X+.03,YF+2.12,.38],[X,YF+1.38,-.8],34]]);b.fokus(f.k.kopf,{blende:.3})}
  else{f.visible=false;const v=t-Z3;hookHaltung(f2,sc,t-d,9.6,OF,{ein:s1(t,Z3+.02,Z3+.54),los:s1(t,Z3+.56,Z3+.78),kam:V(...K0),miene:[[0,'schlau',1],[Z3+.38,'schelm',1,.25]],mt:t});
   // Handschuhe fliegen zur Seite weg
   hs.forEach((g,i)=>{g.position.set(X-.16-(1.5+.4*i)*v,YF+1.15+.10*i+1.6*v-4.9*v*v,-.30-.10*i-.5*v);g.rotation.set(-.6+v*7,i*1.3,v*(9+4*i));g.updateMatrixWorld(true)});
   kamBahn(b,t,[[Z3,[K0[0],K0[1]-.02,K0[2]+.02],[Q0[0],Q0[1]-.02,Q0[2]+.045],HB.fov-3],[d-.25,K0,Q0,HB.fov],[d,K0,Q0,HB.fov]]);b.fokus(f2.k.kopf,{blende:.02})}}})
];
const FBR=H.FB;
function halt(f,m,auf=0){const ax=m.achse();umfass(f,'r',m.am(1.18),{achse:ax,flaeche:f._r_(.5,-.15,.85),ellbogen:f._r_(-.8,-.5,-.1)},{r:.0135,f:.9,dau:.6,d:.010});umfass(f,'l',m.am(auf?1.02:.86),{achse:ax,flaeche:f._r_(-.6,-.1,.8),ellbogen:f._r_(.8,-.6,-.1)},{r:.0135,f:.9,dau:.6,d:.010})}
