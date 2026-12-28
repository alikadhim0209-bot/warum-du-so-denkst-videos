// Szenen 7 bis 10, 14, 15: Früchte, Kosten, Moment, Oma hält die Luft an, Pfeffers Erlösung
import {T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,L,D,F,gaeste,mf,S,steh,haengt,auge,mess,halteLoeffel,OX,OZ,PX,PZ,TH,TX,TZ,PY,TR,RT,TPH} from './ort.js';
import * as O6 from './obst.js';
const Y0=TH+.0015;
// Pfeffer hält den kleinen Löffel in der linken Hand; u 0 = vor der Brust, 1 = im Mund
export function pfefferLoeffel(P,lo,u,{t=0,heb=0,brust=[.13,1.36,.36]}={}){const {vor,li,auf}=achsen(P),M=mund(P).addScaledVector(vor,.004).addScaledVector(auf,.002),B=P._p(brust[0],brust[1]+heb,brust[2]),Z=mix(B,M,u),v=mix(P._r_(-.75,.42,.10),vor.clone().multiplyScalar(-.75).addScaledVector(li,-.80).addScaledVector(auf,.42),u).normalize();halteLoeffel(P,'l',lo,Z,v,{auf:mix(P._r_(.2,1,.1),auf,u),fi:v.clone().multiplyScalar(.55).add(P._r_(-.15,.55,.1)).normalize(),fl:P._r_(-.35,-.1,-1),ell:P._r_(.75,-1,.05),u:.62})}
const sorten=S('7_sorten',7,b=>{const r=F.fest(b,{wanne:false,gras:1200}),O=L.oma(b,{zeichen:false}),P=L.pfeffer(b),lo=D.loeffel(b,{last:'rosa'}),l1=D.loeffel(b,{last:'gold'}),l2=D.loeffel(b,{last:'rosa'}),bi=O6.biene(b,.0175),X=b.zeit(8,'Omas')-.30;O6.teller(b,b.s,'gold',[-.640,Y0,.170]);O6.teller(b,b.s,'rosa',[.640,Y0,.165]);
  l1.setze(V(-.655,Y0+.0125,.175),V(-.8,-.10,.25));l2.setze(V(.632,Y0+.0125,.170),V(-.85,-.10,.2));
  return t=>{r.tick(t+17);steh(P,PX,PZ,.2,t+5,{beugen:.05});haengt(P,'r');pfefferLoeffel(P,lo,0);mf(P,t,[[0,'wichtig61']]);P.schau(V(.3,1.2,1),.5);steh(O,OX+.08,OZ,-.12,t+6,{beugen:.06});haengt(O,'l');haengt(O,'r');mf(O,t,[[0,'broeckel61',1]]);O.schau(V(-.2,1.5,-.2),.5);
    // Biene: kommt von rechts, schnuppert an der Schnittfläche, schüttelt sich, dreht ab
    const a=t-X-.25,Z=V(.822,Y0+.090,.128),an=V(1.02,Y0+.21,.30),fort=V(.60,Y0+.33,.42),u=s1(a,.0,.55),v=s1(a,1.18,1.80),sch=s1(a,.72,.78)*(1-s1(a,1.10,1.18));const p=mix(mix(an,Z,u),fort,v).add(V(.006*sin(t*5),.005*sin(t*7.3)+.03*sin(PI*v),.004*cos(t*4)));bi.position.copy(p);bi.rotation.set(.12-.15*v,lerp(PI+.55,-.95,s1(a,1.10,1.35)),.55*sch*sin(t*52));bi.fluegel(1,t);bi.fliegen(t);bi.leib(.35,t);bi.fuehlen(t,{l:.3});bi.visible=t>X-.3;
    kamBahn(b,t,[[0,[-.70,1.02,.66],[-.755,.865,.06],37],[.55,[-.70,1.01,.63],[-.75,.862,.06],37],[X-.25,[-.665,.985,.50],[-.675,.835,.12],36],[X-.02,[-.655,.985,.49],[-.67,.835,.12],36],[X+.26,[.68,1.00,.68],[.735,.868,.06],38],[b.dauer,[.71,.985,.60],[.755,.872,.05],38]],{wackeln:.0015});b.fokus(t<X+.25?V(-.75,.86,.09):V(.80,.86,.08),{blende:.018})}});
const merkt=S('8_merkt',9,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b,{zeichen:false}),P=L.pfeffer(b),lo=D.loeffel(b,{last:'rosa'}),K=b.zeit(10,'kaut'),ST=b.zeit(11,'stutzt');
  return t=>{r.tick(t+21);const u=s1(t,.25,.80)*(1-s1(t,1.05,1.45)),im=s1(t,.95,1.0);lo.zeigLast(t<.98);const st=s1(t,ST-.04,ST+.12);
    steh(P,PX,PZ,.12,t+7,{beugen:.05-.03*st,kopf:[-.05*u+.05*st,0,.14*st]});P.schauFolge(t,[[0,V(.2,1.35,.5),.6],[1.5,V(.3,1.9,1.4),.6,.3],[ST,V(.05,1.2,.1),.8,.12]]);haengt(P,'r');pfefferLoeffel(P,lo,u,{heb:-.02*s1(t,1.4,2)});
    mf(P,t,[[0,'wichtig61',.9],[.45,'neutral',1,.15],[1.05,'kauen',1.2,.12],[ST-.03,'stutzt61',1.25,.10]]);if(u>.35&&t<1.05)P.reden(t,{offen:.55*s1(u,.4,.8)*(1-s1(t,.92,1.02))});
    steh(O,.10,-.74,-.30,t+3,{beugen:.06,neigen:.10,kopf:[0,0,.06]});haengt(O,'l');haengt(O,'r');O.schau(mund(P),.8);mf(O,t,[[0,'broeckel61',1.1],[ST+.1,'schreck61',1,.15]]);gg(t,{blick:V(-.2,1.5,-.4)});
    kamBahn(b,t,[[0,[-.04,1.58,.84],[-.11,1.545,-.5],39],[ST-.06,[-.05,1.58,.74],[-.115,1.555,-.5],39],[ST+.12,[-.07,1.59,.58],[-.13,1.57,-.5],39],[b.dauer,[-.08,1.59,.53],[-.135,1.575,-.5],39]]);b.fokus(P,{blende:.012})}});
const moment=S('9_moment',12,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b),P=L.pfeffer(b),lo=D.loeffel(b,{last:'rosa'}),W=O.teile.schuerze,W13=b.worte(13).slice(0,4),W12=b.worte(12);lo.zeigLast(false);
  return t=>{r.tick(t+25);const h=s1(t,-.05,.22),D1=b.zeit(13);steh(P,PX-.03,PZ,.12,t+3,{beugen:.02,kopf:[-.04,0,.10*(1-h)]});pfefferLoeffel(P,lo,0,{heb:.05,brust:[.20,1.34,.34]});
    armMisch(P,'r',()=>haengt(P,'r'),()=>frei(P,'r',[.27,1.47,.30],[-.05,1,.02],[.1,-.05,1],[.7,-.9,.0],.04,{spreiz:.35,dau:.1}),h);
    P.schauFolge(t,[[0,V(.15,1.5,2),.7],[D1+.1,V(TX,1.1,.1),.7,.25]]);mf(P,t,[[0,'stutzt61',1.1],[D1,'streng61',1.1,.2]]);if(t<D1-.05)P.reden(t,{worte:W12});else P.reden(t,{worte:W13});
    // Oma krallt sich in die Schürze
    const kr=s1(t,.25,.60);steh(O,OX+.02,OZ,-.10,t+9,{beugen:.02-.04*kr,tief:.02,kopf:[-.04*kr,0,0]});const q=.004*sin(t*31)*kr;for(const [n,s] of [['l',1],['r',-1]])armMisch(O,n,()=>haengt(O,n),()=>{const Z=O._p(s*.115+q,.985,.150);flach(O,n,Z,{finger:O._r_(-s*.75,-.35,.30),flaeche:O._r_(-s*.05,-.05,-1),ellbogen:O._r_(s*.95,-.35,-.2)},.75,{dau:.6})},kr);
    O.schauFolge(t,[[0,auge(P),.7],[1.2,V(.2,1.45,2),.6,.3]]);mf(O,t,[[0,'schreck61',1.2],[1.35,'broeckel61',1.2,.3]]);
    gg(t,{blick:auge(P),starr:.5});
    kamBahn(b,t,[[0,[.10,1.40,1.72],[.06,1.27,-.4],46],[.35,[.10,1.40,1.60],[.06,1.275,-.4],46],[b.dauer,[.09,1.40,1.50],[.06,1.28,-.4],46]]);b.fokus(t<1.25?P:O,{blende:.010});mess(b,W,t,'9 Schürze')}});
const luft=S('10_luft',13,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b,{zeichen:false}),P=L.pfeffer(b),be=O6.beschlag(O),FL=b.zeit(14,'Fliegt');
  return t=>{r.tick(t+27);const e=s1(t,.10,.45),z=s1(t,.5,1.4),q=z*.0035;steh(O,OX+q*sin(t*34),OZ+.05,-.10,t*.1+3,{beugen:.02-.05*e,tief:.0,kopf:[-.05*e+.006*z*sin(t*37),0,.008*z*sin(t*31)],versatz:[0,.015*e,0]});haengt(O,'l');haengt(O,'r');
    O.schauFolge(t,[[0,V(.1,1.5,2),.6],[.9,V(-.5,1.55,.2),.45,.15],[FL,V(.25,1.5,2.2),.5,.15],[FL+.55,V(-.5,1.55,.2),.45,.12]]);mf(O,t,[[0,'schreck61',1],[.18,'backen61',1.25,.25]]);L.glut(O,.75*s1(t,.5,2.2));be(.62*s1(t,.8,2.0));
    if(O.zopf)O.zopf(t);steh(P,PX-.10,PZ-.10,.5,t);haengt(P,'l');haengt(P,'r');mf(P,t,[[0,'streng61']]);gg(t,{blick:auge(O),starr:.6});
    kamBahn(b,t,[[0,[.32,1.58,.62],[.355,1.545,-.4],34],[b.dauer,[.33,1.575,.36],[.36,1.555,-.4],34]],{wackeln:.0022});b.fokus(O,{blende:.010})}},'Oma');
const undp=S('14_undpfeffer',18,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b),P=L.pfeffer(b),lo=D.loeffel(b,{last:'rosa'}),W=O.teile.schuerze,be=O6.beschlag(O);lo.zeigLast(false);
  return t=>{r.tick(t+40);steh(P,PX,PZ,.15,t+3,{beugen:.06,kopf:[.05,0,0]});haengt(P,'r');pfefferLoeffel(P,lo,0,{heb:.12,brust:[.05,1.30,.36]});P.schau(lo.position.clone(),1);mf(P,t,[[0,'streng61',1.1]]);
    steh(O,OX+.003*sin(t*33),OZ,-.10,.3,{beugen:-.03,kopf:[-.05,0,.006*sin(t*30)]});haengt(O,'l');haengt(O,'r');O.schau(lo.position.clone(),.7);mf(O,t,[[0,'backen61',1.3]]);L.glut(O,1);be(.25);gg(t,{blick:auge(P),starr:.6});
    const lage=z=>{const e=1-exp(-Math.max(0,z)*13);return[[lerp(1.5,.07,e),1.38,1.46],[lerp(2.6,.07,e),1.17,-.4],45]},q=lage(t);b.kamera(q[0],q[1],q[2],{t,wackeln:.002});if(t<.28)wisch(b,t,lage);else b._wisch=null;b.fokus(P,{blende:.008});mess(b,W,t,'14 Schürze')}});
const klein=S('15_klein',19,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b,{druckHoch:.024}),P=L.pfeffer(b),lo=D.loeffel(b,{last:'rosa'}),W=O.teile.schuerze,be=O6.beschlag(O),M1=b.zeit(20),M2=b.zeit(21),M3=b.zeit(22),GE=b.zeit(22,'gewählt'),X=V(TX,PY+TPH-.016,RT);
  return t=>{r.tick(t+41);const E=s1(t,-.05,.2)*(1-s1(t,.95,1.15)),ta=s1(t,.98,1.18)*(1-s1(t,1.24,1.42)),u=s1(t,1.32,1.55)*(1-s1(t,2.02,2.30)),au=s1(t,M2-.02,M2+.28)*(1-s1(t,M3+.15,M3+.5)),ku=s1(t,M3+.45,M3+.85);
    lo.zeigLast(t>1.2&&t<1.75);
    steh(P,PX,PZ,.12+.12*ta,t+3,{beugen:.02+.20*ta-.05*au,neigen:.03*sin(t*7)*au,kopf:[-.06*E-.08*au,0,.05*sin(t*6)*au]});
    P.schauFolge(t,[[0,V(-.02,1.62,-.15),.8],[.45,V(.3,1.5,2),.6,.2],[.98,X,.8,.12],[1.35,V(.2,1.5,1.5),.5,.2],[M2,V(.1,1.6,2.2),.6,.2],[M3+.2,V(.42,1.55,-.4),.55,.25]]);// linker Arm: Löffel hoch, eintauchen, schlecken, Arme hoch
    if(ta>.02&&u<.01){const Z=mix(P._p(.13,1.36,.36),X,ta),v=mix(P._r_(-.75,.42,.10),V(.30,-.85,.42),ta).normalize();halteLoeffel(P,'l',lo,Z,v,{auf:mix(P._r_(.2,1,.1),V(.55,.6,.5),ta),fi:v.clone().add(V(0,.1,0)).normalize(),fl:V(-.75,-.35,-.4).normalize(),ell:P._r_(.8,-.6,-.2),u:.60})}
    else if(E>.01){pfefferLoeffel(P,lo,0,{brust:[.15,lerp(1.42,1.62,E),.34]})}
    else if(au>.01){pfefferLoeffel(P,lo,0,{brust:[lerp(.13,.30,au),lerp(1.36,1.74,au),lerp(.36,.22,au)]})}else pfefferLoeffel(P,lo,u,{});
    // rechter Arm: hängt, jubelt, küsst die Fingerspitzen
    const kz=s1(t,M3+.55,M3+.85),weg=s1(t,GE+.1,GE+.4);armMisch(P,'r',()=>armMisch(P,'r',()=>haengt(P,'r'),()=>frei(P,'r',[.34,1.72,.18],[.05,1,.05],[.2,-.05,1],[.8,-.6,0],.05,{spreiz:.5}),au),()=>{const {vor,li,auf}=achsen(P),Z=mund(P).addScaledVector(vor,.012+.10*weg).addScaledVector(li,-.05*weg).addScaledVector(auf,.05*weg);kuppe(P,'r',Z,{finger:P._r_(.42,.80,-.42).normalize(),flaeche:P._r_(.55,-.1,-.8),ellbogen:P._r_(-.7,-1,.1)},{zei:.35,mit:.35,rin:.45,kle:.55,dau:.45},'mit')},kz);
    
    mf(P,t,[[0,'empoert61',1.25],[1.30,'neutral',1,.12],[1.52,'staunen',.5,.12],[M1+.05,'selig61',1.2,.15],[M2,'strahl61',1.2,.2],[M3+.70,'kuss',1,.12],[GE+.12,'selig61',1.1,.15]]);
    if(t<1.2)P.reden(t,{worte:b.worte(19)});else if(t>M2-.05&&t<M3-.06)P.reden(t,{worte:b.worte(21)});else if(t>=M3-.06&&t<M3+.62)P.reden(t,{worte:b.worte(22).slice(0,4)});
    const ab=s1(t,M2+.35,M2+.9);steh(O,OX+.002*sin(t*33)*(1-ab),OZ,-.10,t*.4,{beugen:-.03+.20*ab*(1-.5*s1(t,M3+.6,M3+1.2)),tief:.02+.035*ab*(1-s1(t,M3+.6,M3+1.2)),kopf:[-.05+.25*ab*(1-s1(t,M3+.4,M3+1)),0,0]});haengt(O,'l');haengt(O,'r');O.schauFolge(t,[[0,V(-.2,1.5,.1),.7],[M2+.9,V(.2,1.45,2),.5,.3],[M3+.8,auge(P),.7,.3]]);mf(O,t,[[0,'backen61',1.3],[M2+.30,'puh61',1.2,.2],[M3+.55,'schalk61',1.1,.3]]);L.glut(O,1-s1(t,M2+.3,M2+1.6));be(.30*(1-s1(t,M2+.2,M2+1)));gg(t,{blick:auge(P),klatsch:s1(t,M3,M3+.4)});
    kamBahn(b,t,[[0,[.07,1.42,1.42],[.055,1.23,-.5],46],[.95,[.07,1.42,1.36],[.055,1.235,-.5],46],[1.45,[.06,1.43,1.28],[.05,1.25,-.5],46],[M2,[.06,1.43,1.32],[.055,1.25,-.5],46],[M2+.5,[.07,1.44,1.44],[.06,1.245,-.5],46],[b.dauer,[.07,1.44,1.32],[.06,1.25,-.5],46]]);b.fokus(t>M2+.35&&t<M3?O:P,{blende:.008});mess(b,W,t,'15 Schürze')}});
export default {sorten,merkt,moment,luft,undp,klein};
