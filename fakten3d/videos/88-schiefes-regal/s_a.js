// Szenen 0–4: Orange, Und?, Kerzengerade, Vase, Emre sieht es
import {T,V,kf,lerp,clamp,stufe,S,L,D,R,zimmer,steh,wo,mf,mess,kamBahn,flach,frei,umfass,kneif,kuppe,misch,armMisch,s1,haut,mund,achsen,mix,strecken,nick,pulse,feder,hook,PI,sin,cos,abs,exp,kopfP,setz,haengen,auf,bahn,orange,ART,ZEITEN,WINKEL,RL,OR,TAU0,opaBild1,klemme,zeig,halteO,gefaltet,VASE,KI,quatE,GEGEN} from './platz.js';
export const KAM0=[[-.26,1.17,3.35],[-.26,1.045,.1],42];
export const A=[
S('hook',null,null,null,null,b=>{const w=zimmer(b,{teppich:2,vase:true}),o=L.opa(b),r=orange(b),h=hook(b,'Alles gerade, oder?',{oben:.085,bis:1.9,akzent:'gerade'}),d=b.dauer,TK=ZEITEN.kipp-TAU0,TL=ZEITEN.land-TAU0;
 return t=>{const B=bahn(t+TAU0,ART[3]);r.lege(B.P,B.w);const Z=B.P,lu=s1(t,TK-.24,TK+.06),zu=s1(t,TL+.30,TL+.85),sch=s1(t,TL-.04,TL+.14),pr=s1(t,TL+1.0,TL+1.35),fr=s1(t,TL+1.72,TL+1.98),vo=lu*(1-zu);
  // Ausfallschritt nach rechts der Orange nach; erst der linke, dann der rechte Fuß
  const X=-.73+.03*clamp(t/.55),X1=X+.10,X2=X-.05,cy=cos(.72),sy=sin(.72);steh(o,lerp(lerp(X,X1,lu),X2,zu),.62,.72,t,{beugen:.20+.20*vo-.15*zu,neigen:-.14*(1-zu),drehen:.12+.16*vo-.22*zu,kopf:[.02+.10*sch*(1-pr)-.06*pr+nick(t,TL+1.78,2,.26,.10),.05,.06*(1-zu)+.24*pr*(1-.5*fr)]});
  if(t>TK-.30)for(const [n,s,u,w] of [['l',1,s1(t,TK-.24,TK-.02),s1(t,TL+.56,TL+.80)],['r',-1,s1(t,TK-.02,TK+.22),s1(t,TL+.32,TL+.56)]]){const k=o.scale.x,x=.108*s*k,z=.012*s*k;o.fuss(n,V(lerp(lerp(X,X1,u),X2,w)+x*cy+z*sy,.05*sin(PI*u)+.04*sin(PI*w),.62-x*sy+z*cy))}
  // linke Hand schnappt am Regalende ins Leere, beide Hände fahren erschrocken hoch, dann prüft er sein Regal
  const gr=s1(t,TK+.02,TK+.10);armMisch(o,'l',()=>armMisch(o,'l',()=>strecken(o,'l',mix(Z.clone().add(V(-.10,.05,.03)),V(.66,1.30,.22),s1(t,TK-.05,TK+.12)),{st:.99,f:.16+.62*gr,je:{spreiz:.5*(1-gr),dau:.1+.4*gr},fl:V(.2,-1,.1),ell:V(-.2,-1,.4)}),()=>frei(o,'l',[.34,1.36,.34],[.25,.95,.15],[-.2,.1,1],[.8,-.8,-.2],.12,{spreiz:.7,dau:.05}),s1(t,TL-.02,TL+.20)),()=>flach(o,'l',auf(.075,.004,.055),{finger:V(.70,-.10,-.70).normalize(),flaeche:V(0,-1,0),ellbogen:o._r_(.8,-.9,.1)},.10,{dau:.25}),s1(t,TL+.62,TL+1.0));
  armMisch(o,'r',()=>armMisch(o,'r',()=>frei(o,'r',[.40,1.28,.10],[.5,.35,.6],[0,-.7,.6],[.8,-.6,-.4],.12,{spreiz:.6}),()=>frei(o,'r',[.32,1.32,.36],[.25,.95,.15],[-.2,.1,1],[.8,-.8,-.2],.12,{spreiz:.7,dau:.05}),s1(t,TL-.02,TL+.20)),()=>{o.hand('r',o._p(-.235,1.045,.075),{finger:o._r_(.75,-.35,.55),flaeche:o._r_(.85,-.1,-.5),ellbogen:o._r_(-1,.1,-.45)});o.finger('r',.35,{dau:.1})},s1(t,TL+.62,TL+1.05));
  o.schau(mix(mix(V(Z.x+.25,Z.y-.02+.20*sch,1.05+.5*sch),V(.25,1.42,1.25),s1(t,TL+.72,TL+.98)),V(-.1,1.45,3.6),fr),.95);mf(o,t,[[0,'baff',1],[TK+.04,'schreck',1.2,.08],[TL+.72,'verdutzt',1.3,.18],[TL+1.72,'strahl',1.2,.22]]);
  kamBahn(b,t,[[0,...KAM0],[TK+.08,[.05,1.24,5.20],[.05,1.14,.1],42],[TL+.45,[.08,1.24,5.20],[.08,1.14,.1],42],[TL+1.25,[-.24,1.22,3.98],[-.24,1.16,.1],42],[d,[-.28,1.23,3.80],[-.28,1.17,.1],42]]);b.fokus(o.k.kopf,{blende:.12});h(t);mess(b,w.k.zeichen,t,'Kiste')}}),
S('und',1,null,null,null,b=>{const w=zimmer(b,{teppich:3}),o=L.opa(b),v=D.vase(b),d=b.dauer,TS=.78,g=b.zeit(2,'gerade?');
 return t=>{const st=s1(t,TS-.42,TS),dre=s1(t,TS+.10,TS+.50),aug=s1(t,.0,.12)*(1-s1(t,TS-.30,TS-.05));
  steh(o,-.92,.62,lerp(.75,.22,dre),t,{beugen:.06*(1-dre),drehen:.20*st*(1-dre),neigen:-.05*st*(1-dre)+.04*sin(t*4)*dre,kopf:[.05*aug-.05*dre+nick(t,g-.02,2,.30,.10),.0,-.04]});
  const Z=auf(.10,0,-.01),H=o._p(.30,1.18,.36),P=mix(H,Z,s1(t,TS-.42,TS-.02));P.y+=.16*sin(PI*s1(t,TS-.42,TS-.02));v.position.copy(P);v.rotation.set(0,0,-WINKEL*s1(t,TS-.10,TS));v.updateMatrixWorld(true);
  const los=s1(t,TS+.06,TS+.42),C=v.localToWorld(V(0,.085,0)),A=V(0,1,0).applyQuaternion(v.quaternion);
  armMisch(o,'l',()=>umfass(o,'l',C,{achse:A,flaeche:V(.35,0,-1),ellbogen:o._r_(.6,-1,-.1)},{r:.061,f:.40+.0*los,dau:.35}),()=>frei(o,'l',[.42,1.18+.02*sin(t*5),.34],[.55,.25,.6],[-.1,1,.25],[.7,-.8,-.2],.14,{spreiz:.4,dau:.05}),los);
  // rechter Handrücken reibt kurz am Auge
  const E=haut(o,-.34,7.22,.030);armMisch(o,'r',()=>{const q=E.clone().add(V(.004*sin(t*26),.003*cos(t*26),0));o.hand('r',q.add(o._r_(-.055,-.02,.012)),{finger:o._r_(.95,.30,.10),flaeche:o._r_(-.05,.15,1),ellbogen:o._r_(-.9,-.6,.2)});o.finger('r',.55,{dau:.4})},()=>frei(o,'r',[.36,1.12,.34],[.4,.2,.7],[-.1,1,.25],[.7,-.8,-.2],.16,{spreiz:.4,dau:.05}),1-aug);
  o.schau(mix(t<TS?Z:Z,V(.10,1.52,2.6),s1(t,TS+.05,TS+.35)),.85);mf(o,t,[[0,'zuckt',.8],[.42,'idee',1,.2],[TS+.12,'strahl',1.1,.22]]);o.reden(t,{worte:[...b.worte(1),...b.worte(2).slice(0,3)]});
  kamBahn(b,t,[[0,[-.44,1.42,3.62],[-.45,1.08,.2],41],[TS,[-.44,1.42,3.58],[-.45,1.08,.2],41],[d,[-.45,1.42,3.48],[-.46,1.08,.2],41]]);b.fokus(o.k.kopf,{blende:.3})}}),
S('kerzengerade',2,'Kerzengerade',null,null,b=>{const O=zimmer(b,GEGEN),p=L.papa(b),m=L.mama(b),k=L.onkel(b),d=b.dauer,N0=.10,PE=.44;
 return t=>{const n=nick(t,N0,4,PE,.20),W=b.worte(2).slice(3,4);const L_=[[p,.02,2.0,PI,0],[m,-.38,1.78,PI-.16,.02],[k,.42,1.82,PI+.16,-.02]];
  for(const [f,x,z,y,v] of L_){steh(f,x,z,y,t,{beugen:n*.25,kopf:[n,0,0]});if(f===p)for(const n of 'lr'){const s=n==='l'?1:-1;f.hand(n,f._p(s*.235,1.045,.075),{finger:f._r_(-s*.75,-.35,.55),flaeche:f._r_(-s*.85,-.1,-.5),ellbogen:f._r_(s,.1,-.45)});f.finger(n,.35,{dau:.1})}else if(f===m)gefaltet(f);else{haengen(f,'r',v,t);frei(f,'l',[.10-.07*sin(t*3.6),1.18,.40],[-.55,.02,1],[0,-1,0],[.8,-.8,-.1],.06,{dau:.1})}f.schau(f===m&&t>N0+PE*2.6&&t<N0+PE*3.6?V(.35,1.25,.1):V(-.75,1.62,.5),.85)}
  mf(p,t,[[0,'gefroren',1]]);mf(m,t,[[0,'gefroren',1],[N0+PE*2.6,'ertappt',.8,.12],[N0+PE*3.7,'gefroren',1,.15]]);mf(k,t,[[0,'gefroren',1.05]]);for(const f of [p,m,k])f.reden(t,{worte:W,...(f===m?{staerke:.9}:{})});
  kamBahn(b,t,[[0,[.0,1.46,-1.35],[.02,1.42,1.9],36.5],[d,[.0,1.48,-1.05],[.02,1.44,1.9],36]]);b.fokus(p.k.kopf,{blende:.15})}}),
S('vase',3,null,null,-2.65,b=>{const w=zimmer(b,{teppich:3}),k=L.onkel(b),v=D.vase(b),d=b.dauer,E=d-2.65;/* Zeiten von hinten gezählt */const F1=E+.62,B0=E+.95,B1=E+1.22,F2=E+1.86,U0=E+2.02,U1=E+2.42;
 const rut=(t,T0,s0,s1_,T1)=>{const u=clamp((t-T0)/(T1-T0));return lerp(s0,s1_,u*u)};const X=RL+.045,GR=V(0,0,0);
 return t=>{const zu=s1(t,B0,B1),un=s1(t,U0,U1),leh=zu*(1-s1(t,B1+.10,B1+.45));steh(k,.98-.10*leh,.56,-.42-.25*leh,t,{neigen:.16*leh,drehen:-.10*leh,beugen:.05*leh,kopf:[nick(t,F1+.12,2,.24,.16)+nick(t,F2+.10,2,.24,.16),0,-.03]});
  let s;if(t<F1)s=rut(t,E-.15,.30,X,F1);else if(t<B0)s=X;else if(t<B1)s=lerp(X,.80,zu);else if(t<F2)s=rut(t,B1+.10,.80,X,F2);else s=X;
  const auf_=t<F1||(t>B1&&t<F2),P=auf(s,0,0),heb=t>=B0&&t<B1?.07*sin(PI*zu):0;P.y+=heb;const fang=(t>=F1&&t<B0+.05)||t>=F2;if(fang)P.y-=.012+.02*pulse(t,[F1+.05,F2+.05],.05,.15);
  const Q0=quatE(0,0,-WINKEL*(fang?.4:1)-.10*pulse(t,[F1,F2],.12,.12));v.position.copy(P);v.quaternion.copy(Q0);if(t>U0){klemme(k,v,'r');const P2=v.position.clone(),q2=v.quaternion.clone();v.position.lerpVectors(P,P2,un);v.position.z+=.10*sin(PI*un);v.quaternion.copy(Q0).slerp(q2,un)}v.updateMatrixWorld(true);
  const C=v.localToWorld(V(0,t>U0?lerp(.085,.075,un):.085,0)),A_=V(0,1,0).applyQuaternion(v.quaternion);const halten=()=>umfass(k,'r',C,{achse:A_,flaeche:mix(V(-.62,0,-.78),k._r_(.80,0,-.62),un).normalize(),ellbogen:k._r_(-.8,-.6,-.3)},{r:.061,f:.40,dau:.35}),warten=()=>frei(k,'r',[.33,1.12,.30],[.25,.35,.9],[.9,.2,-.1],[.7,-.9,-.3],.22,{spreiz:.45,dau:.05});
  const gu=t<E+.3?0:t<B1+.02?s1(t,F1-.20,F1):t<F2-.24?1-s1(t,B1+.04,B1+.24):s1(t,F2-.20,F2);armMisch(k,'r',warten,halten,gu);haengen(k,'l',0,t);
  k.schau(V(-.4,1.6,3),.75);mf(k,t,[[0,'gefroren',1.1],[F1-.02,'zuckt',.7,.05],[F1+.14,'gelassen',1.1,.15],[F2-.02,'zuckt',.7,.05],[F2+.14,'angeber',1.1,.18]]);
  kamBahn(b,t,[[0,[.42,1.34,4.35],[.42,1.20,.2],41],[d,[.42,1.36,4.28],[.42,1.21,.2],41]]);b.fokus(k.k.kopf,{blende:.2})}}),
S('sieht',3,null,null,null,b=>{const w=zimmer(b,GEGEN),e=L.emre(b),p=L.papa(b),m=L.mama(b),k=L.onkel(b),v=D.vase(b),d=b.dauer,W1=b.zeit(3,'denn');
 return t=>{for(const [f,x,z,y] of [[p,.12,2.70,PI],[m,-.52,2.55,PI-.15],[k,.74,2.55,PI+.15]]){steh(f,x,z,y,t,{kopf:[nick(t,.2,8,.44,.10),0,0]});haengen(f,'l',0,t);if(f!==k)haengen(f,'r',0,t);f.schau(V(-.75,1.55,.5),.85);mf(f,t,[[0,'gefroren',1]])}klemme(k,v,'r');
  const zuP=s1(t,W1-.05,W1+.22)*(1-s1(t,W1+.62,W1+.86)),arm=s1(t,W1+.70,W1+1.05);steh(e,.02,1.30,PI-.02,t,{drehen:.45*zuP,beugen:.04,neigen:-.05*arm,kopf:[-.12-.10*zuP,.28*zuP,.10*arm]});
  armMisch(e,'r',()=>haengen(e,'r',0,t),()=>{e.hand('r',e._p(.13,1.375+.006*sin(t*3),.33),{finger:e._r_(1,.02,.05),flaeche:e._r_(0,-1,.05),ellbogen:e._r_(-1,.15,.1)});e.finger('r',.04,{dau:.1})},arm);armMisch(e,'l',()=>haengen(e,'l',0,t),()=>frei(e,'l',[.36,1.06,.30],[.35,.55,.6],[-.2,.8,.5],[.8,-.7,-.2],.15,{spreiz:.5}),s1(t,.05,.35)*(1-arm*.0));
  e.schau(mix(V(.25,1.42,.1),kopfP(p),zuP),.95);mf(e,t,[[0,'baff',1.0],[W1,'staunt',1.1,.15],[W1+.72,'baff',1.05,.15]]);
  kamBahn(b,t,[[0,[.02,1.14,-.25],[.02,.97,1.3],46],[d,[.02,1.12,-.15],[.02,.98,1.3],45]]);b.fokus(e.k.kopf,{blende:.35});mess(b,e.zeichen,t,'Pulli')}})
];
