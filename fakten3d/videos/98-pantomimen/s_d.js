// Szenen 19 bis 24
import {S,L,D,OR,V,T,W,steh,wo,kamBahn,mf,misch,armMisch,frei,umfass,flach,kuppe,kneif,leg,setz,lerp,clamp,stufe,s1,sin,cos,abs,exp,PI,mess,schultern,luecke,haut,mund,achsen,mix,kf,feder,kfade,wurf,nick,verschraenkt,strecken,wind} from './platz.js';
import {kofferAn,traegt,traegtNichts,trippel,GH,TAU0,LANG,KAM0,wehk} from './s_a.js';import {sprung,sprungOrt,TF,VW,SP,SP2} from './bewegung.js';
const KX=3.86; // steht am rechten Bordstein
const zeiger=(m,n,P,el)=>{m.hand(n,P,{finger:V(0,1,0),flaeche:V(-.5,0,.85),ellbogen:el});m.finger(n,.9,{zei:.02,mit:.92,rin:.95,kle:.95,dau:.65})};
// ---------- 19: nächster Morgen, rückwärts zum Bordstein, Blick in den Mülleimer
const s19=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[4.2,1,1.2],weite:2.6,eimerRy:-.10});const m=L.mateo(b),d=b.dauer,Tb=.62;const EX=OR.EIM[0],EZ=OR.EIM[1];
  return t=>{const u=stufe(0,Tb,t),be=stufe(Tb-.08,Tb+.22,t)*(1-stufe(d-.28,d+.15,t));const z=lerp(-.35,1.02,clamp(t/Tb)),ya=lerp(PI-.5,.12,stufe(Tb-.32,Tb+.05,t));if(t<Tb-.05){wo(m,EX-.08,z,ya,GH);const w=(z+.35);m.gehen(-m.gehPhase(w,{laenge:.5}),{laenge:.5,rennen:0,beugen:.05});m.updateMatrixWorld(true)}else steh(m,EX-.08,1.02,ya,t,{y:GH,beugen:.05+.62*be,tief:.03*be,kopf:[.12*be,0,0]});
    for(const n of ['l','r']){const s=n==='l'?1:-1;armMisch(m,n,()=>{m._haengen(n);m.finger(n,.3)},()=>{const P=V(EX+s*.20,GH+.885,EZ-.20);flach(m,n,P,{finger:V(s*.15,-.1,1),flaeche:V(0,-1,-.1),ellbogen:m._r_(s*.9,.1,-.5)},.35,{dau:.1})},be*stufe(Tb-.05,Tb+.15,t))}
    kamBahn(b,t,[[0,[3.62,1.28,4.25],[4.22,1.16,1.1],44],[d,[3.70,1.22,3.95],[4.24,1.12,1.1],44]]);m.schau(t<Tb-.1?V(1,1.7,-3):V(EX,GH+.3,EZ),t<Tb-.1?.6:.6*be);if(t>d-.3)m.schau(V(1,1.6,4),.5);mf(m,t,[[0,'lauert'],[Tb+.1,'spaeht',1,.2]]);m.gl();m.krawatte.zt=t;m.krawatte.weh=[0,-.62*be,.12*be];m.krawatte.neu();mess(b,O.eimer.zeichen,t,'eimer')}};
// ---------- 19b: keiner da. Weite leere Kreuzung
const s19b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[0,1,-1],weite:9,ampRy:1.05,uhrRy:.75,mitBus:false,amp2:false});const m=L.mateo(b),d=b.dauer;O.uhr.setze(8+3/60);
  return t=>{steh(m,KX,.20,-PI/2-.25+.7*sin(t*2.3)*(1-stufe(.9,1.3,t)),t,{y:GH,beugen:.05});const k=stufe(1.0,1.3,t),r=.02*sin(t*22);for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>m._haengen(n),()=>frei(m,n,[.030,1.18+s*r,.32],[-.25,.55,.75],[-1,0,-.1],[.9,-.7,-.2],.15),k);
    kamBahn(b,t,[[0,[7.0,4.9,8.6],[1.0,.9,-1.4],47],[d,[6.6,4.1,7.7],[1.3,1.0,-1.2],46]]);m.schau(m._p(.0,1.6,3),.3);mf(m,t,[[0,'lauert'],[1.0,'schalk',1,.3]]);m.gl();m.krawatte.neu()}};
// ---------- 20: der Schuh schwebt über der Straße, hoch bis zum Gesicht
const steigt=(m,t,k,zi=1)=>{steh(m,KX,.20,-PI/2,t,{y:GH,beugen:-.04*k,neigen:-.05*k,kopf:[.05,0,0]});m.fuss('r',m._p(-.10,lerp(0,.10,k)+.018*sin(t*7)*k*zi,lerp(-.02,.50,k)+.03*sin(t*3.1)*k*zi),{spitze:lerp(0,.30,k)+.25*sin(t*7)*k*zi,knie:m._p(-.16,.8,2)});m.updateMatrixWorld(true)};
const s20=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[3.4,1,.2],weite:2.4,mitBus:false,amp2:false});const m=L.mateo(b),d=b.dauer,T1=b.zeit(21,'er')+.42;
  return t=>{steigt(m,t,1);for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.42,1.02+.03*sin(t*5+s),.10],[.75,-.35,.25],[0,-1,.1],[.7,-.5,-.6],.12,{spreiz:.3});
    const u=stufe(T1-.35,T1+.55,t);kamBahn(b,t,[[0,[1.95,.42,1.15],[3.38,.25,.18],38],[T1-.30,[2.05,.46,1.10],[3.38,.27,.18],38],[T1+.55,[2.25,1.84,1.10],[3.80,1.84,.20],34],[d,[2.45,1.86,.96],[3.80,1.845,.20],33]]);
    m.schau(t<T1+.75?V(2.7,.2,.4):V(1.5,1.6,.9),.45);mf(m,t,[[0,'spaeht'],[T1+.1,'gespannt'],[T1+.75,'schalk',1,.25]]);m.gl();m.krawatte.neu()}};
// ---------- 21: ein weißer Handschuh hinter der Laterne sagt nein
const LX=OR.LAT[0],LZ=OR.LAT[1];
const s21=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[3.9,1.2,-.8],weite:3,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b),d=b.dauer,Tz=.30,T2=1.22;
  return t=>{const zu=stufe(T2,T2+.28,t);steigt(m,t,1-zu,1-zu);const nn=stufe(Tz-.22,Tz,t)*(1-stufe(d-.45,d-.2,t));
    // Ramón steht schmal hinter dem Mast, nur Arm und später das halbe Gesicht kommen hervor
    const gu=stufe(1.55,1.85,t);steh(r,LX+.06-.10*gu,LZ-.36,-.85,t,{y:GH,neigen:.10*gu,kopf:[0,.15*gu,0]});r._haengen('l',{ab:.0});const w=t>Tz&&t<Tz+1.05?sin((t-Tz)*2*PI/.35):0;const Hp=r._p(.47+.055*w,1.42,.34);armMisch(r,'l',()=>r._haengen('l',{ab:.0}),()=>{r.hand('l',Hp,{finger:V(.55*w,1,.05),flaeche:V(-.45,0,.90),ellbogen:r._r_(.5,-1,.0)});r.finger('l',.92,{zei:.02,mit:.95,rin:.97,kle:.97,dau:.7})},nn);r._haengen('r');
    const rk=stufe(T2+.12,T2+.45,t);for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>frei(m,n,[.42,1.02,.10],[.75,-.35,.25],[0,-1,.1],[.7,-.5,-.6],.12,{spreiz:.3}),()=>{m.hand(n,m._p(s*.06,.98,-.20),{finger:m._r_(-s*.7,-.7,0),flaeche:m._r_(0,.1,-1),ellbogen:m._r_(s,-.2,-.6)});m.finger(n,.4)},rk);
    kamBahn(b,t,[[0,[.60,1.50,2.60],[3.94,1.30,-.80],42],[T2+.2,[.70,1.52,2.50],[3.95,1.32,-.78],42],[d,[.90,1.56,2.30],[3.97,1.38,-.74],42]]);
    m.schau(t<.75?V(2.7,.2,.4):t<T2+.05?V(LX-.4,1.5,LZ):V(1.0,2.5,1.6),.55);if(t>1.95)m.schau(b.cam.position,.45);r.schau(haut(m,0,7,0),.5);mf(m,t,[[0,'schalk'],[.80,'schreck',1,.10],[T2+.25,'pfeift',1,.15],[1.98,'argwohn',1,.2]]);mf(r,t,[[0,'stein'],[1.7,'braue',1,.2]]);m.gl();r.gl();m.krawatte.neu();b.fokus?.(m.k.kopf,{blende:.18})}};
// ---------- 22: tippt auf die Schulter, der Pantomime dreht sich um
const RX=4.55,RZ=-.55,DX=RX-.02,DZ=.19;
const s22=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.4,0],weite:2.2,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b),d=b.dauer,H=[.16,.36];
  return t=>{const dr=stufe(.50,.92,t);steh(m,DX,DZ,PI-.12,t,{y:GH,beugen:.10,drehen:.15*(1-dr)});steh(r,RX,RZ,lerp(PI,.04,dr),t,{y:GH});trippel(r,t,dr>0&&dr<1?1:0,16);m._haengen('l');r._haengen('l');r._haengen('r');const Sb=r._p(dr<.02?.16:.16,0,0);const sP=r.k.oa_l.getWorldPosition(V()).add(V(0,.075,.02)),ti=pulseT(t,H);const los=stufe(.44,.72,t);armMisch(m,'r',()=>kuppe(m,'r',(m._sP??=sP.clone()).clone().add(V(0,.055*(1-ti)+.005,.03*(1-ti))),{finger:V(-.05,-.55,-.85),flaeche:V(.25,-.85,.4),ellbogen:V(.8,-.6,.4)}),()=>m._haengen('r'),los);
    kamBahn(b,t,[[0,[1.85,1.66,.42],[4.5,1.40,-.16],50],[d,[2.0,1.68,.45],[4.5,1.44,-.14],49]]);m.schau(haut(r,0,7,0),.5);r.schau(dr>.6?haut(m,0,7,0):r._p(0,1.6,3),.5);mf(m,t,[[0,'finster'],[.6,'argwohn',1,.2]]);mf(r,t,[[0,'stein'],[.24,'braue',1,.15]]);m.gl();r.gl();m.krawatte.neu()}};
const pulseT=(t,H)=>H.reduce((a,h)=>Math.max(a,stufe(h-.07,h,t)*(1-stufe(h+.03,h+.10,t))),0);
// Tuch in der rechten Hand vor dem Gesicht: k 0 unten … 1 am Gesicht, wi wischt
const wischt=(r,tu,t,k,sx=0)=>{const A=achsen(r),M=haut(r,.10+.16*sin(t*9)+sx,6.98+.14*sin(t*9+1.4),.022);const P=mix(r._p(-.22,1.12,.30),M,k);armMisch(r,'r',()=>r._haengen('r'),()=>{flach(r,'r',P.clone().addScaledVector(A.vor,.040),{finger:A.auf.clone().multiplyScalar(.75).addScaledVector(A.li,.60).addScaledVector(A.vor,-.1),flaeche:A.vor.clone().negate(),ellbogen:r._r_(-.85,-.8,.35)},.28,{dau:.1})},1);tu.position.copy(r.handpunkt('r',.085,.030));tu.quaternion.copy(r.k.kopf.getWorldQuaternion(new T.Quaternion()));tu.scale.set(1.5,1.55,.8)};
// ---------- 22b: über seine Schulter: Mateos Augen werden immer größer
const s22b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.5,.2],weite:1.8,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b),tu=D.tuch(b),d=b.dauer;
  return t=>{steh(m,DX,DZ+.25,PI-.02,t,{y:GH,beugen:.06+.08*stufe(.3,d,t),kopf:[0,0,.06*stufe(.5,1.4,t)]});steh(r,RX,RZ,.02,t,{y:GH,kopf:[.02*sin(t*9),.05*sin(t*9),0]});m._haengen('l');m._haengen('r');r._haengen('l');wischt(r,tu,t,stufe(.0,.32,t));
    kamBahn(b,t,[[0,[RX+.40,1.80,RZ-.86],[RX-.03,1.69,.5],38],[d,[RX+.36,1.79,RZ-.66],[RX-.03,1.72,.5],33]]);m.schau(haut(r,0,7,0),.6);r.schau(haut(m,0,7,0),.3);mf(m,t,[[0,'argwohn'],[.50,'spaeht',1,.25],[1.05,'grossauge',1,.3],[1.6,'baff',1.1,.3]]);mf(r,t,[[0,'stein']]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 23: Tuch weg, Mütze auf: der Polizist
const s23=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.5,-.3],weite:1.7,mitBus:false,amp2:false});const r=L.ramon(b,{hut:false}),me=L.ramon(b,{hut:false}),tu=D.tuch(b),mu=D.muetze(b),d=b.dauer,Tp=b.zeit(23,'Polizist')-.02;me.visible=false;r.sauber.value=1;
  return t=>{const x=t-Tp;steh(r,RX,RZ,.02,t,{y:GH,kopf:[-.03*stufe(0,.2,x),0,.05*stufe(.1,.4,x)]});const we=stufe(-.10,.16,x);r.sauber.value=1;
    if(we<1)armMisch(r,'r',()=>wischt(r,tu,t+1.9,1,0),()=>{frei(r,'r',[.38,1.12,.30],[.3,.1,1],[-.3,.3,1],[.8,-.8,-.2],.5);},we);if(we>=1)frei(r,'r',[.38,1.12,.30],[.3,.1,1],[-.3,.3,1],[.8,-.8,-.2],.5);tu.position.copy(r.handpunkt('r',.085,.030));
    // Mütze: linke Hand setzt sie im selben Schwung auf
    const setzt=stufe(-.16,.12,x),K=r.k.kopf,Pm=mix(K.localToWorld(V(.34,.20,.10)),K.localToWorld(V(0,.106,.004)),setzt);D.muetzeAuf(r,mu,{});if(setzt<1){mu.position.copy(Pm);mu.rotateZ(-.9*(1-setzt))}
    const Gr=mu.localToWorld(V(.092,-.008,.055)),lo=stufe(.38,.70,x),A=achsen(r);armMisch(r,'l',()=>kneif(r,'l',Gr,{finger:A.auf.clone().multiplyScalar(.75).addScaledVector(A.li,-.6),flaeche:A.li.clone().negate().addScaledVector(A.vor,-.2),ellbogen:r._r_(.95,-.5,.2)},{zei:.35,mit:.45}),()=>frei(r,'l',[.30,.95,.14],[.1,-.9,.3],[-1,0,.2],[.8,-.3,-.6],.3),lo);
    kamBahn(b,t,[[0,[RX-.10,1.72,RZ+1.62],[RX+.01,1.655,RZ],33],[Tp+.05,[RX-.09,1.71,RZ+1.40],[RX+.01,1.66,RZ],33],[d,[RX-.06,1.70,RZ+1.24],[RX+.01,1.66,RZ],33]]);r.schau(b.cam.position,.45);mf(r,t,[[0,'stein'],[Tp,'schalkw',1,.12],[Tp+.45,'zwinkert',1,.12],[Tp+.75,'schalkw',1,.15]]);r.gl()}};
// ---------- 23b: der Strafzettel mit dem Kringel, Daumen auf die Brust, beide lachen
const s23b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.5,0],weite:2,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b,{hut:false}),mu=D.muetze(b),z=D.zettel(b,1),d=b.dauer,Tl=b.zeit(23,'ausgelacht')+.30,YR=-.62,YM=-PI+.98,X0=4.66,Z0=-.51;r.sauber.value=1;
  const ZP=V(4.33,1.56,.20);
  return t=>{const q=t-Tl,la=stufe(0,.28,q),sh=x=>sin(x*19);steh(r,X0,Z0,YR,t,{y:GH,beugen:.02-.12*la-.016*sh(q)*la,kopf:[-.30*la-.03*sh(q)*la,0,.03]});steh(m,3.92,-.72,.34,t,{y:GH,beugen:.03-.16*stufe(.35,.7,q)-.016*sh(q+.1)*stufe(.35,.6,q),kopf:[.05-.36*stufe(.35,.7,q),0,-.05]});
    D.muetzeAuf(r,mu,{});
    // Zettel in seiner rechten Hand, zur Kamera
    const u=1,fort=stufe(1.25,1.65,t)*0;const P=mix(r._p(-.25,1.05,.30),V(4.30,1.46,-.12),u);kneif(r,'r',P,{finger:V(.10,1,.02),flaeche:V(.25,0,1),ellbogen:V(-.5,-1,-.1)},{zei:.30,mit:.40,rin:.6,kle:.7,dau:.45});z.position.copy(P).add(V(-.050,.098,.004));z.rotation.set(-.08,-.27,-.02+.02*sin(t*6));z.form({welle:.10,t,roll:.25});
    // Daumen auf die eigene Brust
    const du=stufe(.75,1.05,t);armMisch(r,'l',()=>r._haengen('l'),()=>frei(r,'l',[.10,1.24+.012*sin(t*12),.27],[-.80,.30,.05],[0,-.6,-.8],[.9,-.5,-.1],.93,{dau:-.35}),du);
    m._haengen('r');const zk=stufe(.5,.8,t)*(1-stufe(-.05,.25,q));m._haengen('l');
    const bh=stufe(.35,.65,q);armMisch(m,'l',()=>m._haengen('l'),()=>frei(m,'l',[.04,1.10,.24],[-.9,.15,-.1],[.1,0,-1],[.9,-.6,-.1],.2),bh);
    const ZC=V(4.25,1.558,-.116),n0=V(-.285,.03,.955),C0=ZC.clone().addScaledVector(n0,.66).toArray(),C1=ZC.clone().addScaledVector(n0,.72).toArray(),Zk=[ZC.x,ZC.y-.030,ZC.z];kamBahn(b,t,[[0,C0,Zk,36],[.55,C1,Zk,36],[1.10,[3.56,1.62,2.00],[4.32,1.50,-.60],43],[d,[3.52,1.60,2.20],[4.32,1.50,-.60],43]]);
    m.schau(t<.95?z.position:haut(r,0,7,0),.6*(1-stufe(.35,.7,q)));r.schau(mix(b.cam.position,haut(m,0,7,0),stufe(.7,1.0,t)),.45*(1-la));
    mf(m,t,[[0,'verdutzt'],[.75,'kinnlade',1,.15],[Tl+.42,'lacht',1,.2]]);mf(r,t,[[0,'schalkw'],[Tl,'lacht',1,.15]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 24: jetzt springt er selbst. Letztes Bild = erstes Bild mit vertauschten Rollen
const s24=b=>{const O=OR.kreuzung(b,{ziel:[-1.4,1,.0],weite:3.4,ampRy:.30,uhrRy:.30,versteckt:[]});const m=L.mateo(b),r=L.ramon(b,{hut:false}),k=D.tasche(b),mu=D.muetze(b),d=b.dauer,T0=b.zeit(24,'springt')-.10,T1=b.zeit(24,'selbst')-.02;r.sauber.value=1;const N=V(-.12,0,1).normalize(),oben=V(.34,1,.05).normalize();
  const XT=kf0=>kf0;return t=>{// x läuft: stehen, Anlauf, Absprung bei "selbst", dann Zeitlupe bis genau TAU0
    const XA=-.86;const Tl=T1+.24;const x=t<T0?XA:t<Tl?XA+(TAU0-LANG*(d-Tl)-XA)*((u=>u*u*(1.6-.6*u))(clamp((t-T0)/(Tl-T0)))):TAU0-LANG*(d-t);
    const geh=stufe(T0-.02,T0+.16,t);
    const stand=(q,P,tt)=>{const o=sprungOrt(XA,P);steh(q,o.x,o.z,P.yaw,tt,{beugen:.05+.12*stufe(T0-.35,T0,tt),tief:.02+.06*stufe(T0-.35,T0,tt),kopf:[0,.55*sin(clamp((tt-.10)/.75)*2*PI)*(tt<.9?1:0),0]});q._haengen('l',{ab:.17});q._haengen('r')};
    const beide=(q,xx,P,o)=>{misch(q,()=>stand(q,P,Math.max(0,t-o)),()=>sprung(q,xx,{P}),geh)};beide(r,x,SP,0);beide(m,x-.20,SP2,.18);
    const kk=stufe(-.35,.02,x);kofferAn(r,k,r._r_(1,0,0).lerp(N,kk).normalize(),V(0,1,0).lerp(oben,kk).normalize());D.muetzeAuf(r,mu,{});
    m.krawatte.zt=t;wehk(m,x-.2);wind(m,[0,.0,0],t);
    const e=stufe(.35,Tl+.10,t),z=t-d;const A=[[.10,1.42,3.05],[1.30,1.30,-.55],50],Zk=[[-1.44,1.02,2.12],[-1.56,1.62,0],70];const rx=r.position.x-sprungOrt(TAU0,SP).x;b.kamera([rx+Zk[0][0]-1.35*(1-e),lerp(A[0][1],Zk[0][1],e),lerp(A[0][2]+.4,Zk[0][2],e)],[rx+Zk[1][0]-.05*(1-e),lerp(A[1][1],Zk[1][1],e),lerp(A[1][2],Zk[1][2],e)],lerp(A[2],Zk[2],e),{t:0,roll:.035*e,wackeln:0});b.cam.updateMatrixWorld(true);
    const vo=V(-3.9,1.7,2.0);if(t>T0)for(const q of [m,r])q.schau(vo,.3);mf(r,t,[[0,'lauert'],[.85,'schalk',1,.25],[T1-.12,'sprung',1,.2]]);mf(m,t,[[0,'lauert'],[.95,'stein',1,.25]]);m.gl();r.gl();m.krawatte.neu();mess(b,k.zeichen,t,'tasche')}};
export const TD=[S('Naechster Morgen',18,null,0,0,s19),S('keiner da',20,null,0,0,s19b),S('Schuh ueber der Strasse',21,null,0,0,s20),S('Handschuh nein',22,null,0,luecke([21,'er'],[22,'Wer'],.46),s21),S('tippt',22,null,0,0,s22),S('Augen gross',22,'unter',0,-.22,s22b),S('Der Polizist',23,null,0,0,s23),S('Kringel',23,'Mateo',0,-.02,s23b),S('springt selbst',24,null,0,0,s24)];
