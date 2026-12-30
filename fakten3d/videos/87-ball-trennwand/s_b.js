// Szenen 6–11: Schirm, Schüssel klappt um, Pausenbrot, über die Wand, wieder vorbei, Schmollen
import {T,V,kf,lerp,clamp,stufe,S,L,D,BA,R,zimmer,sitz,steh,wo,setz,trippel,verschraenkt,knie,frauWartet,bahn,flug,landung,mf,mess,beide,eine,kamBahn,flach,frei,umfass,kneif,kuppe,misch,armMisch,s1,haut,mund,achsen,mix,nick,pulse,feder,PI,sin,cos,abs,exp,kopfP,ST,SH,WX,WH,RB,STAENDER} from './platz.js';
const {HS,SP}=D;const spur=(P,Q)=>Q.clone().sub(P).normalize();
export const NB=2.10,XB=0,ZB=-.32; // Schüssel über dem Kopf: Höhe der Tuchmitte
const tripp=t=>.09*sin(t*3.1);
// Schirm umgedreht über dem Kopf, beide Hände unter der Mitte am Stock
export const ueberKopf=(a,s,t,{kipp=0,zieh=0,x=0,u=0,o=1,delle=0,kn=0,tr=1,p=t*5.2,dy=0}={})=>{trippel(a,XB+x,ZB,0,t,p,{beugen:-.04,kopf:[-.16,0,0],neigen:.04*sin(t*6)});const M=V(XB+x,NB+dy-zieh,ZB+.10),ax=V(sin(PI-kipp),cos(PI-kipp),.0);s.setze({u,o,delle,kn});D.richte(s,M.clone().addScaledVector(ax,-HS),ax,.3);
  for(const [n,q] of [['l',1],['r',-1]])a.updateMatrixWorld(true),umfass(a,n,M.clone().addScaledVector(ax,n==='l'?.035:.085),{achse:V(0,1,0),flaeche:a._r_(-q*.55,0,.85),ellbogen:a._r_(q*.95,-.35,.10)},{r:.012,f:.75,dau:.55,d:.010});return M};
export const mundOffen=1;
export const B=[
S('schirm',7,null,null,-4.52,b=>{const w=zimmer(b,{dose:'zu',gegen:false}),{a,bl,O}=w,s=D.schirm(b),d=b.dauer,C=1.12;
 const G0=V(STAENDER[0]-.03,.76,STAENDER[2]-.02),A0=V(.10,-1,.02).normalize();
 return t=>{if(t<C){const z=s1(t,.10,.42),h=s1(t,.36,.70),o=s1(t,.74,.86);steh(a,lerp(.21,.02,h),lerp(-.50,-.36,h),.40*(1-h),t,{beugen:.60*(1-z),tief:.13*(1-z),kopf:[.02-.10*h,0,0],drehen:.35*(1-h)});if(h<1){const r=1-h;a.fuss('l',a._p(.095-.07*r,0,-.30*r),{knie:a._p(.02,.5,.4),spitze:.35*r});a.fuss('r',a._p(-.11,0,.06*r),{knie:a._p(-.16,.5,.9)});a.updateMatrixWorld(true)}
   const G=mix(mix(G0,V(.50,1.50,-.10),z),V(.17,1.32,.02),h),ax=h>0?V(sin(lerp(PI*.97,.12,h)),cos(lerp(PI*.97,.12,h)),.12*sin(PI*h)):A0.clone().lerp(V(sin(PI*.97),cos(PI*.97),0),z);s.setze({o:Math.max(.02,o+.10*feder(t,.86,1,30,9))});D.richte(s,G,ax.normalize(),2.2);
   a.updateMatrixWorld(true);umfass(a,'l',G,{achse:ax.clone().multiplyScalar(h>.5?1:-1),flaeche:a._r_(-.35,.0,.8),ellbogen:a._r_(.85,-.7,-.1)},{r:.0135,f:.85,dau:.6,d:.008});
   frei(a,'r',[lerp(.26,.36,h),lerp(.95,1.30,h),lerp(.10,.22,h)],[-.1,lerp(-.7,.9,h),.4],[-.6,lerp(-.1,.2,h),.8*h+.1],[.9,-.5,-.3],.25,{spreiz:.4*h});
   a.schau(t<.40?G0.clone().add(V(0,-.05,0)):V(.1,2.4,.3),.65);bl.setze(V(1.42,.5,-.75),0)}
  else{const q=t-C,k=1-s1(q,.0,.30);ueberKopf(a,s,t,{kipp:1.9*k,x:tripp(t),zieh:.10*k});a.schau(V(-.7,2.6,.1),.55);bl.setze(V(-1.42,.5,-.75),0)}
  mf(a,t,[[0,'idee',1],[.55,'eifrig',1,.2],[C+.1,'zunge',1,.2]]);
  kamBahn(b,t,[[0,[.50,.98,1.05],[.52,.50,-.25],44],[.22,[.50,1.02,1.08],[.52,.56,-.25],44],[.62,[.10,1.42,2.35],[.08,1.52,-.3],50],[C-.0001,[.10,1.42,2.30],[.08,1.52,-.3],50],[C,[.0,1.14,1.72],[0,1.76,-.3],58],[d,[-.06,1.12,1.62],[0,1.78,-.3],58]]);b.fokus(0);mess(b,O.staender.zeichen,t,'Staender');mess(b,O.plakat,t,'Plakat')}}),
S('plumps',7,null,null,-2.18,b=>{const w=zimmer(b,{dose:'zu',gegen:false}),{a,bl,O}=w,s=D.schirm(b),d=b.dauer,ZL=.52,TU=1.16;const ziel=V(XB,NB+RB+.02,ZB+.10),H=2.92,T0=ZL-BA.zeitVon(BA.START.L,ziel,H);
 return t=>{const fe=feder(t,ZL,-.13,17,3.2),spann=-.05*s1(t,TU-.20,TU),u=s1(t,TU+.02,TU+.09)+(t>TU+.07?.05*exp(-(t-TU-.07)*8)*cos(t*40):0),nach=s1(t,TU+.15,TU+.6),x=tripp(-ZL)*(1-s1(t,.1,ZL-.05))*1;
  const M=ueberKopf(a,s,t,{x:x,u,delle:(t<TU?fe+spann:0),zieh:(t<TU?abs(fe)*.35:-.05)+.0*nach,kn:.30*s1(t,TU+.05,TU+.3),p:t<ZL-.05?t*5.2:Math.round(t*0)});a.straehne(s1(t,TU+.18,TU+.40),feder(t,TU+.40,.12,16,5));
  const E=[[T0,'L',ziel,H],[TU-.01,ziel,'R',3.05]];const B=bahn(t,E);const inS=t>ZL&&t<TU-.01;bl.setze(inS?V(ziel.x+x+.012*sin(t*9)*exp(-(t-ZL)*2),ziel.y+.02+(fe+spann)*.95-(abs(fe)*.35),ziel.z):B.P,inS?ZL:t,{druck:.35*pulse(t,[ZL+.03],.03,.10)});
  a.schau(t<ZL?B.P:t<TU+.1?ziel:mix(B.P,V(.05,1.70,2),s1(t,TU+.55,TU+.8)),.6);mf(a,t,[[0,'zunge',1],[ZL+.03,'jubel',1,.12],[TU+.02,'schreck',1,.07],[TU+.62,'enttaeuscht',1,.25]]);
  const ru=feder(t,TU,.018,38,9);kamBahn(b,t,[[0,[-.10,1.62,2.05],[0,2.00,-.3],50],[ZL,[-.08,1.62+ru,1.95],[0,1.98+ru,-.3],50],[TU,[-.06,1.60+ru,1.90],[0,1.96+ru,-.3],50],[TU+.35,[.0,1.55+ru,1.95],[.05,1.96,-.3],52],[d,[.0,1.42,1.40],[0,1.72,-.3],48]]);b.fokus(0);mess(b,O.plakat,t,'Plakat')}}),
S('pausenbrot',7,null,null,null,b=>{const w=zimmer(b,{gegen:false}),{a,bl,O}=w,s=D.schirm(b),br=D.brot(b),dz=D.dose(b),d=b.dauer,o=b.zeit(7,'opfert'),p=b.zeit(7,'Pausenbrot!'),TS=d-.60;bl.setze(V(-1.42,.5,-.75),0);
 return t=>{const h=s1(t,.42,.92),l=s1(t,TS-.62,TS-.25),st=s1(t,TS-.12,TS+.08);sitz(a,t,{beugen:lerp(.20,.07,h),drehen:.10*l,kopf:[lerp(.16,.06,h),0,.10*s1(t,.9,1.2)*(1-l)]});a.straehne(1,.03*sin(t*3));
  setz(dz,[-.02,SH+.165,ST[2]+.40],0);dz.auf(1.95*s1(t,.02,.30));
  // Schirm links, Spitze nach oben
  s.kaputt();const G=a._p(.37,.33-.010*st,.44),ax=a._r_(-.27,.95,-.06).normalize();D.richte(s,G,ax,1.2);umfass(a,'l',G.clone().addScaledVector(ax,.40),{achse:ax,flaeche:a._r_(-.75,.1,.6),ellbogen:a._r_(.9,-.4,-.3)},{r:.036,f:.62,dau:.5,d:.008});
  const SPZ=s.am(SP),IN=dz.localToWorld(V(0,.034,.0)),VO=a._p(-.10,1.055+.006*sin(t*4),.36);let P=mix(IN,VO,h),q=new T.Quaternion().setFromEuler(new T.Euler(lerp(0,1.22,h),0,lerp(0,.10,h)));const DR=SPZ.clone().add(V(0,.055,0)),AUF=SPZ.clone().add(V(0,-.035,0));if(l>0){P=mix(P,DR,l);P.y+=.06*sin(PI*l);q.slerp(new T.Quaternion().setFromEuler(new T.Euler(.10,.3,-.05)),l)}if(t>TS-.12)P=mix(DR,AUF,st);
  br.position.copy(P);br.quaternion.copy(q);br.updateMatrixWorld(true);const los=s1(t,TS+.16,TS+.32);
  const K=br.localToWorld(V(-.050,0,-.012)).clone(),K2=K.clone().add(a._r_(-.10,-.03,.06).multiplyScalar(los));const kl=1.95*s1(t,.02,.30),DK=dz.localToWorld(V(-.045,D.DH-.012+D.DT*sin(kl),-D.DT/2+D.DT*cos(kl)+.004)).clone(),deck=()=>kneif(a,'r',DK,{finger:a._r_(.35,lerp(-.35,.1,s1(t,0,.3)),.85),flaeche:a._r_(.25,-.9,-.2),ellbogen:a._r_(-.9,-.5,-.2)});if(t<.28)deck();else armMisch(a,'r',deck,()=>kneif(a,'r',K2,{finger:a._r_(lerp(.65,.70,h),lerp(-.45,.35,h*(1-l*.4)),.55),flaeche:a._r_(lerp(.1,.45,h),lerp(-.8,.15,h),-.75),ellbogen:a._r_(-.9,-.6,-.1)}),s1(t,.28,.44));
  a.schau(br.position.clone(),t>TS+.1?.6:.62);mf(a,t,[[0,'halb',1],[.45,'wehmut',1,.25],[1.35,'schluck',1,.15],[1.62,'wehmut',1,.2],[TS-.15,'schluck',.9,.12],[TS+.18,'eifrig',1,.2]]);
  kamBahn(b,t,[[0,[.42,1.44,.68],[.0,1.03,-.45],46],[.45,[.42,1.44,.66],[.0,1.03,-.45],46],[TS-.75,[.42,1.42,.64],[.03,1.04,-.5],46],[TS-.30,[.40,1.44,.62],[.03,1.26,-.5],41],[d,[.40,1.44,.58],[.03,1.27,-.5],40]]);b.fokus(0);mess(b,dz.zeichen,t,'Dose');mess(b,O.plakat,t,'Plakat')}}),
S('hinueber',8,null,null,-4.42,b=>{const w=zimmer(b,{dose:'offen',gegen:false}),{a,bl,O}=w,s=D.schirm(b),br=D.brot(b),d=b.dauer,C=1.42,RK=.70;bl.setze(V(-1.42,.5,-.75),0);
 return t=>{a.straehne(1,.03*sin(t*3));s.kaputt();if(t<C){const h=s1(t,.0,.50),r=pulse(t,[RK,RK+.16],.05,.08),z=s1(t,.96,1.26),k=h*(1-z);trippel(a,-.30+.03*r,-.28,-.35,t,0,{neigen:.05*k,beugen:-.02,kopf:[-.12*k,0,0]});
   const ax=V(-lerp(.24,.985,k),lerp(.97,-.02,k),.06*(1-k)).normalize(),G=mix(V(-.50,1.27,.06),V(-.27-.05*r,2.115+.02*r,-.20),k);D.richte(s,G,ax,.4);s.updateMatrixWorld(true);const Q=s.am(SP-.035);br.visible=t<1.0;br.position.copy(Q);br.quaternion.copy(s.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.6));
   for(const [n,q,y] of [['r',-1,.12],['l',1,-.005]])umfass(a,n,G.clone().addScaledVector(ax,y),{achse:ax.clone().multiplyScalar(n==='l'?1:1),flaeche:mix(a._r_(-q*.5,.1,.85),a._r_(-q*.25,.75,.6),k).normalize(),ellbogen:a._r_(q*.9,-.5,.1)},{r:.0135,f:.86,dau:.6,d:.008});
   a.schau(t<1.12?s.am(SP):s.am(SP),.7);O.wl.wackel(r*.5,t)}
  else{const q=t-C;D.richte(s,V(.72,.96,-.32),V(.075,-1,.04),.6);br.visible=false;const g=s1(q,.0,.28),of=s1(q,.34,.60);sitz(a,t,{beugen:.04-.03*of,versatz:[0,-.02*exp(-q*8)*cos(q*20),0],kopf:[-.04,0,.04*sin(t*4)]});
   for(const [n,i] of [['l',1],['r',-1]])armMisch(a,n,()=>flach(a,n,a._p(i*.075,lerp(1.10,.90,g),.215),{finger:a._r_(-i*.55,-.70,.15),flaeche:a._r_(0,0,-1),ellbogen:a._r_(i*.85,-.6,.0)},.12,{spreiz:.1}),()=>frei(a,n,[.27,1.10,.34],[-.05,.45,.85],[-.45,.70,-.1],[.9,-.5,-.2],.16,{spreiz:.45}),of);a.schau(V(-.35,2.1,1.0),.6)}
  mf(a,t,[[0,'eifrig',1],[RK,'schreck',.9,.08],[1.10,'staunt',1,.12],[1.28,'strahl',1,.15]]);
  kamBahn(b,t,[[0,[.52,1.42,1.70],[-.34,1.74,-.25],54],[C-.0001,[.52,1.42,1.56],[-.34,1.72,-.25],54],[C,[.05,1.42,1.30],[.0,1.24,-.6],42],[d,[.04,1.42,1.15],[.0,1.24,-.6],41]]);b.fokus(0);mess(b,O.plakat,t,'Plakat')}}),
S('wiedervorbei',8,null,null,-2.26,b=>{const w=zimmer(b,{schirm:'wand',dose:'offen',gegen:false}),{a,bl,O}=w,d=b.dauer,T0=.06,E=[[T0,'L','R']];return t=>{const B=bahn(t,E);bl.setze(B.P,t);const r=s1(t,1.30,1.95)**1.4,f=s1(t,.85,1.25);a.straehne(1,.03*sin(t*3)+.08*pulse(t,[1.9],.2,.2));
  sitz(a,t,{dz:.25*r,beugen:.02-.50*r+.05*f,versatz:[0,-.055*r,0],kopf:[.02+.52*r,0,.06*r],fz:.44+.27*r,fs:.15+.06*r});for(const [n,s] of [['l',1],['r',-1]])armMisch(a,n,()=>frei(a,n,[.27,1.10-.03*f,.34],[-.05,.45,.85],[-.45,.70,-.1],[.9,-.5,-.2],.16+.1*f,{spreiz:.45}),()=>frei(a,n,[.33,.58,-.06],[.05,-.95,.25],[-1,0,.1],[.8,-.3,-.6],.3),r);
  a.schau(t<.95?B.P:mix(V(.8,1.9,.4),V(0,.9,2),s1(t,1.1,1.4)),.75);mf(a,t,[[0,'strahl',1],[.80,'halb',1,.18],[1.05,'rest',1,.18],[1.30,'enttaeuscht',1,.22]]);
  kamBahn(b,t,[[0,[.05,1.48,2.7],[0,1.50,-.7],60],[.75,[.05,1.48,2.6],[0,1.50,-.7],60],[1.30,[.82,1.34,1.38],[.03,1.06,-.65],48],[d,[.95,1.34,1.28],[.08,.72,-.45],50]]);b.fokus(0);mess(b,O.plakat,t,'Plakat')}}),
S('schmollt',8,'Jetzt',null,null,b=>{const w=zimmer(b,{schirm:'wand',dose:'offen',gegen:false}),{a,bl,O}=w,d=b.dauer,T0=d-1.72,TB=T0+.55,E=[[T0,'L','R']];return t=>{const B=bahn(t,E);bl.setze(B.P,t);const n=s1(t,.0,.35);sitz(a,t,{yaw:.34,dz:-.02,beugen:.02,drehen:.10,versatz:[0,-.01*n,0],kopf:[-.10,.12+.02*sin(t*1.1),.07]});a.straehne(1,.04*sin(t*2.4));verschraenkt(a,.955+.010*sin(t*1.7),.25);
  const pe=s1(t,TB,TB+.12);a.schau(pe<.5?V(1.4,1.75,.9):B.fliegt?B.P.clone().add(V(0,-.35,1.0)):V(1.0,1.9,.8),pe<.5?.45:.10);mf(a,t,[[0,'schmollt',1],[TB-.05,'schielt',1,.15],[d-.45,'schmollt',1,.2]]);
  kamBahn(b,t,[[0,[.48,1.40,.74],[.05,1.24,-.7],37],[T0-.1,[.48,1.40,.70],[.05,1.24,-.7],37],[d,[.46,1.40,.58],[.05,1.26,-.7],35]]);b.fokus(a.k.kopf,{blende:.3});mess(b,O.plakat,t,'Plakat')}})
];
