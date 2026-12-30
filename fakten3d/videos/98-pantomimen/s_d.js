// Szenen 19 bis 24
import {S,L,D,OR,V,T,W,steh,wo,kamBahn,mf,misch,armMisch,frei,umfass,flach,kuppe,kneif,leg,setz,lerp,clamp,stufe,s1,sin,cos,abs,exp,PI,mess,schultern,luecke,haut,mund,achsen,mix,kf,feder,kfade,wurf,nick,verschraenkt,strecken,wind,klemm,nach} from './platz.js';import {patch} from './patch.js';
import {kofferAn,traegt,traegtNichts,trippel,GH,TAU0,LANG,KAMZ,KN,HS,HK,SPR,rotHinten,wehk} from './s_a.js';import {sprung,sprungOrt,TF,VW,SP,SP2} from './bewegung.js';
const KX=3.86; // steht am rechten Bordstein
const zeiger=(m,n,P,el)=>{m.hand(n,P,{finger:V(0,1,0),flaeche:V(-.5,0,.85),ellbogen:el});m.finger(n,.9,{zei:.02,mit:.92,rin:.95,kle:.95,dau:.65})};
// ---------- 19: nächster Morgen, rückwärts zum Bordstein, Blick in den Mülleimer
const s19=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[4.2,1,1.2],weite:2.6,eimerRy:-.10});const m=L.mateo(b),d=b.dauer,Tb=.62;const EX=OR.EIM[0],EZ=OR.EIM[1];
  return t=>{const u=stufe(0,Tb,t),be=stufe(Tb-.08,Tb+.22,t)*(1-stufe(d-.28,d+.15,t));const z=lerp(-.35,1.02,clamp(t/Tb)),ya=lerp(PI-.5,.12,stufe(Tb-.32,Tb+.05,t));if(t<Tb-.05){wo(m,EX-.08,z,ya,GH);const w=(z+.35);m.gehen(-m.gehPhase(w,{laenge:.5}),{laenge:.5,rennen:0,beugen:.05});m.updateMatrixWorld(true)}else steh(m,EX-.08,1.02,ya,t,{y:GH,beugen:.05+.62*be,tief:.03*be,kopf:[.12*be,0,0]});
    for(const n of ['l','r']){const s=n==='l'?1:-1;armMisch(m,n,()=>{m._haengen(n);m.finger(n,.3)},()=>{const P=V(EX+s*.20,GH+.885,EZ-.20);flach(m,n,P,{finger:V(s*.15,-.1,1),flaeche:V(0,-1,-.1),ellbogen:m._r_(s*.9,.1,-.5)},.35,{dau:.1})},be*stufe(Tb-.05,Tb+.15,t))}
    kamBahn(b,t,[[0,[3.62,1.28,4.25],[4.22,1.16,1.1],44],[d,[3.70,1.22,3.95],[4.24,1.12,1.1],44]]);m.schau(t<Tb-.1?V(1,1.7,-3):V(EX,GH+.3,EZ),t<Tb-.1?.6:.6*be);if(t>d-.3)m.schau(V(1,1.6,4),.5);mf(m,t,[[0,'lauert'],[Tb+.1,'spaeht',1,.2]]);m.gl();m.krawatte.zt=t;m.krawatte.weh=[0,-.62*be,.12*be];m.krawatte.neu();mess(b,O.eimer.zeichen,t,'eimer')}};
// ---------- 19b: keiner da. Leere Kreuzung, Zeitung weht vorbei, eine Taube läuft, er schaut sich hektisch um
const s19b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[2.4,1,.4],weite:4,ampRy:1.05,uhrRy:.75,mitBus:false});const m=L.mateo(b),ta=D.taube(b,.008),ze=D.zeitung(b),d=b.dauer;O.uhr.setze(8+3/60);
  return t=>{const hk=1-stufe(1.05,1.35,t),w=t*5.2;steh(m,KX-.12,.20,-PI/2-.10+.45*sin(w)*hk,t,{y:GH,beugen:.10*hk+.03,drehen:.35*sin(w+.5)*hk,kopf:[0,.35*sin(w+.8)*hk,0]});schultern(m,.5*hk);const k=stufe(1.05,1.3,t),r=.02*sin(t*22);for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>m._haengen(n),()=>frei(m,n,[.030,1.18+s*r,.32],[-.25,.55,.75],[-1,0,-.1],[.9,-.7,-.2],.15),k);
    const gx=2.55-.42*t;ta.setze(gx,1.05+.10*t,-PI/2+.2,gx/-.085);ze.position.set(3.3-1.7*t,.34+.16*abs(sin(t*3.1+.4)),-.55-.5*t);ze.rotation.set(-1.1+.5*sin(t*3.1),.5+t*1.2,1.6*t);ze.form(t);
    kamBahn(b,t,[[0,[.55,2.15,4.10],[3.05,1.02,.12],42],[d,[.75,1.95,3.65],[3.12,1.10,.15],41]]);mf(m,t,[[0,'verdutzt'],[1.1,'schalk',1.2,.25]]);m.gl();m.krawatte.neu()}};
// ---------- 20: der Schuh schwebt über der Straße, hoch bis zum Gesicht
const steigt=(m,t,k,zi=1)=>{steh(m,KX,.20,-PI/2,t,{y:GH,beugen:-.04*k,neigen:-.05*k,kopf:[.05,0,0]});m.fuss('r',m._p(-.10,lerp(0,.10,k)+.018*sin(t*7)*k*zi,lerp(-.02,.50,k)+.03*sin(t*3.1)*k*zi),{spitze:lerp(0,.30,k)+.25*sin(t*7)*k*zi,knie:m._p(-.16,.8,2)});m.updateMatrixWorld(true)};
const s20=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[3.4,1,.2],weite:2.4,mitBus:false,amp2:false});const m=L.mateo(b),d=b.dauer,T1=b.zeit(21,'er')+.42;
  return t=>{steigt(m,t,1);for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.42,1.02+.03*sin(t*5+s),.10],[.75,-.35,.25],[0,-1,.1],[.7,-.5,-.6],.12,{spreiz:.3});
    const u=stufe(T1-.35,T1+.55,t);kamBahn(b,t,[[0,[1.95,.42,1.15],[3.38,.25,.18],38],[T1-.30,[2.05,.46,1.10],[3.38,.27,.18],38],[T1+.55,[2.25,1.84,1.10],[3.80,1.84,.20],34],[d,[2.45,1.86,.96],[3.80,1.845,.20],33]]);
    m.schau(t<T1+.75?V(2.7,.2,.4):V(1.5,1.6,.9),.45);mf(m,t,[[0,'spaeht'],[T1+.1,'gespannt'],[T1+.75,'schalk',1,.25]]);m.gl();m.krawatte.neu()}};
// ---------- 21: ein weißer Handschuh hinter der Laterne sagt nein
const LX=OR.LAT[0],LZ=OR.LAT[1];
const s21=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[3.6,1.2,-.8],weite:3,hell:.55,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b),d=b.dauer,Tz=.30,T2=1.22;
  return t=>{const zu=stufe(T2,T2+.28,t);steigt(m,t,1-zu,1-zu);const nn=stufe(Tz-.22,Tz,t)*(1-stufe(d-.45,d-.2,t));
    // Ramón steht schmal hinter dem Mast, nur Arm und später das halbe Gesicht kommen hervor
    const gu=stufe(1.62,2.0,t);steh(r,3.71,-2.02,-.62,t,{y:GH,neigen:.04*gu});r._haengen('l',{ab:.0});const w=t>Tz&&t<Tz+1.05?sin((t-Tz)*2*PI/.35):0;const Hp=V(3.36-.045*w,GH+1.36,-1.62);armMisch(r,'r',()=>r._haengen('r',{ab:.0}),()=>{r.hand('r',Hp,{finger:V(-.50*w,1,.08),flaeche:V(.10,0,1),ellbogen:V(.2,-1,-.3)});r.finger('r',.92,{zei:.02,mit:.95,rin:.97,kle:.97,dau:.7})},nn);r._haengen('l');
    const rk=stufe(T2+.12,T2+.45,t);for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>frei(m,n,[.42,1.02,.10],[.75,-.35,.25],[0,-1,.1],[.7,-.5,-.6],.12,{spreiz:.3}),()=>{m.hand(n,m._p(s*.06,.98,-.20),{finger:m._r_(-s*.7,-.7,0),flaeche:m._r_(0,.1,-1),ellbogen:m._r_(s,-.2,-.6)});m.finger(n,.4)},rk);
    kamBahn(b,t,[[0,[2.62,1.50,-3.02],[3.82,1.18,.20],47],[T2+.2,[2.60,1.52,-2.98],[3.82,1.24,.20],46],[d,[2.62,1.58,-2.70],[3.82,1.42,.20],38]]);
    m.schau(t<.75?V(2.7,.2,.4):t<T2+.05?V(3.36,1.62,-1.62):V(1.0,2.6,-.6),.60);if(t>1.95)m.schau(b.cam.position,.55);r.schau(haut(m,0,7,0),.5);mf(m,t,[[0,'schalk'],[.80,'schreck',1,.10],[T2+.25,'pfeift',1,.15],[1.98,'argwohn',1,.2]]);mf(r,t,[[0,'stein'],[1.7,'braue',1,.2]]);m.gl();r.gl();m.krawatte.neu();b.fokus?.(m.k.kopf,{blende:.10})}};
// ---------- 22: tippt auf die Schulter, der Pantomime dreht sich um
const RX=4.55,RZ=-.55,DX=RX-.02,DZ=.19;
const s22=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.4,0],weite:2.2,mitBus:false,amp2:false});const m=L.mateo(b),r=L.ramon(b),d=b.dauer,H=[.16,.36];
  return t=>{const dr=stufe(.50,.92,t);steh(m,DX,DZ,PI-.12,t,{y:GH,beugen:.10,drehen:.15*(1-dr)});steh(r,RX,RZ,lerp(PI,.04,dr),t,{y:GH});trippel(r,t,dr>0&&dr<1?1:0,16);m._haengen('l');r._haengen('l');r._haengen('r');const Sb=r._p(dr<.02?.16:.16,0,0);const sP=r.k.oa_l.getWorldPosition(V()).add(V(0,.075,.02)),ti=pulseT(t,H);const los=stufe(.44,.72,t);armMisch(m,'r',()=>kuppe(m,'r',(m._sP??=sP.clone()).clone().add(V(0,.055*(1-ti)+.005,.03*(1-ti))),{finger:V(-.05,-.55,-.85),flaeche:V(.25,-.85,.4),ellbogen:V(.8,-.6,.4)}),()=>m._haengen('r'),los);
    kamBahn(b,t,[[0,[1.85,1.66,.42],[4.5,1.40,-.16],50],[d,[2.0,1.68,.45],[4.5,1.44,-.14],49]]);m.schau(haut(r,0,7,0),.5);r.schau(dr>.6?haut(m,0,7,0):r._p(0,1.6,3),.5);mf(m,t,[[0,'finster'],[.6,'argwohn',1,.2]]);mf(r,t,[[0,'stein'],[.24,'braue',1,.15]]);m.gl();r.gl();m.krawatte.neu()}};
const pulseT=(t,H)=>H.reduce((a,h)=>Math.max(a,stufe(h-.07,h,t)*(1-stufe(h+.03,h+.10,t))),0);
// Tuch in der linken Hand auf der linken Gesichtshälfte. y Höhe der Hand (dm), los 0 am Gesicht … 1 frei in der Hand unten
const wischt=(r,tu,t,y,{los=0,reib=0,x=.40}={})=>{r.updateMatrixWorld(true);const A=achsen(r),X=x+.035*sin(t*11)*reib,Y=y+.09*sin(t*11+1.3)*reib;const P=tu.haut(r,haut,X,Y,.022),U=r._p(.33,1.12,.30),Z=mix(P,U,los),op={finger:A.auf.clone().multiplyScalar(lerp(.80,.25,los)).addScaledVector(A.li,lerp(-.42,-.2,los)).addScaledVector(A.vor,lerp(-.05,.9,los)),flaeche:A.vor.clone().negate().lerp(r._r_(-.9,-.1,0),los),ellbogen:r._r_(.95,-.75,.15)};flach(r,'l',Z.clone().addScaledVector(A.vor,.006*(1-los)),op,lerp(.10,.55,los),{dau:lerp(.05,.5,los),spreiz:.06});r.updateMatrixWorld(true);tu.legt(r,haut,{x0:X-.02,y0:Y+.80,los:stufe(.05,.8,los),H:r.handpunkt('l',.085,.040),t});r.sauber.value=1;r.sauberY.value=Y+.74;return Y};
// ---------- 22b: über seine Schulter: Mateos Augen werden immer größer. Dann von vorn: das Tuch zieht langsam über die halbe Schminke
const YO=7.25,YU=5.75,ZV=-.03; // Hand oben, Hand unten
const s22b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.5,.0],weite:1.9,mitBus:false,amp2:false,hell:.5});const m=L.mateo(b),r=L.ramon(b),r2=L.ramon(b,{hut:false}),tu=D.schminktuch(b),d=b.dauer,TS=1.18;
  return t=>{const V1=t>=TS,q=V1?r2:r;r.visible=!V1;r2.visible=V1;m.visible=!V1;m.krawatte.visible=!V1;steh(m,DX,DZ+.25,PI-.02,t,{y:GH,beugen:.06+.10*stufe(.3,TS,t),kopf:[0,0,.06*stufe(.2,1.0,t)]});steh(q,RX,RZ,.02,t,{y:GH,kopf:[0,.03*sin(t*5.5),.02*sin(t*5.5)]});m._haengen('l');m._haengen('r');q._haengen('r');
    if(V1){wischt(q,tu,t,ziehY(t-d),{reib:1-stufe(d-.75,d-.45,t)});kamBahn(b,t,[[0,[RX+.05,1.72,RZ+1.30],[RX+.02,1.640,RZ],30],[TS,[RX+.05,1.72,RZ+1.30],[RX+.02,1.640,RZ],30],[d,VK0.p,VK0.q,VK0.f]]);q.schau(b.cam.position,.45);mf(q,t,[[0,'schalk',.9]])}
    else{wischt(q,tu,t,7.0,{reib:1});kamBahn(b,t,[[0,[RX+.36,1.80,RZ-.62],[RX+.00,1.70,.5],35],[TS,[RX+.32,1.79,RZ-.50],[RX+.00,1.715,.5],31]]);m.schau(haut(q,0,7,0),.6);q.schau(haut(m,0,7,0),.3);mf(m,t,[[0,'verdutzt',1.1],[.40,'gross',1.1,.3],[.80,'entsetzt',.8,.3]]);mf(q,t,[[0,'stein']])}m.gl();q.gl();m.krawatte.neu()}};
// Handhöhe beim Ziehen, x = Zeit relativ zum Schnitt zwischen den beiden Einstellungen
const ziehY=x=>lerp(YO,YU,(u=>u*u*(3-2*u))(clamp((x+.62)/1.02)));
const VK0={p:[RX+.03,1.70,RZ+1.12],q:[RX+.012,1.640,RZ],f:30};
// ---------- 23: genau auf Polizist ist das halbe Gesicht frei und schmunzelt, dann Mütze auf
const s23=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX,1.5,-.3],weite:1.7,mitBus:false,amp2:false,hell:.5});const r=L.ramon(b,{hut:false}),tu=D.schminktuch(b),mu=D.muetze(b),d=b.dauer,Tp=b.zeit(23,'Polizist')-.02,Tm=Tp+.20;
  return t=>{const x=t-Tp;steh(r,RX,RZ,.02,t,{y:GH,kopf:[-.03*stufe(.2,.5,x),0,.05*stufe(.1,.4,x)]});wischt(r,tu,t,ziehY(t),{los:stufe(-.06,.34,x)});r.sauberY.value=Math.min(r.sauberY.value,lerp(9,0,stufe(-.10,-.02,x)));
    // Mütze: die rechte Hand setzt sie auf
    const se=stufe(Tm-.02,Tm+.24,t),K=r.k.kopf;D.muetzeAuf(r,mu,{});if(se<1){mu.position.copy(mix(K.localToWorld(V(-.30,.02,.20)),K.localToWorld(V(0,.106,.004)),se).add(V(0,.10*sin(PI*se),0)));mu.rotateZ(.7*(1-se));mu.updateMatrixWorld(true)}
    const Gr=mu.localToWorld(V(-.092,-.004,.060)),lo=stufe(Tm+.34,Tm+.62,t),A=achsen(r),hebt=stufe(-.12,.16,x);armMisch(r,'r',()=>{r._haengen('r');r.finger('r',.3)},()=>kneif(r,'r',Gr,{finger:A.auf.clone().multiplyScalar(.75).addScaledVector(A.li,.6),flaeche:A.li.clone().addScaledVector(A.vor,-.2),ellbogen:r._r_(-.95,-.5,.2)},{zei:.35,mit:.45}),hebt*(1-lo));mu.visible=hebt>.25;
    kamBahn(b,t,[[0,VK0.p,VK0.q,VK0.f],[Tp,[RX+.02,1.70,RZ+1.02],[RX+.012,1.648,RZ],31],[d,[RX+.00,1.70,RZ+1.00],[RX+.010,1.668,RZ],32]]);r.schau(b.cam.position,.45);mf(r,t,[[0,'schalk',.9],[Tp-.05,'schalkw',1.1,.12],[Tp+.55,'zwinkert',1,.10]]);r.gl()}};
// ---------- 23b: Mateos entsetztes Gesicht neben dem Strafzettel mit dem Kringel, dann lachen beide
const s23b=b=>{const O=OR.kreuzung(b,{tag:2,ziel:[RX-.3,1.5,-.2],weite:2,mitBus:false,amp2:false,hell:.5});const m=L.mateo(b),r=L.ramon(b,{hut:false}),mu=D.muetze(b),z=D.zettel(b,1.1),d=b.dauer,Tl=b.zeit(23,'ausgelacht')+.30,YR=-.62,X0=4.61,Z0=-.47;r.sauber.value=1;
  return t=>{const q=t-Tl,la=stufe(0,.28,q),sh=x=>sin(x*19);steh(r,X0,Z0,YR,t,{y:GH,beugen:.02-.12*la-.016*sh(q)*la,kopf:[-.30*la-.03*sh(q)*la,0,.03]});steh(m,3.92,-.72,.34,t,{y:GH,beugen:.03-.06*stufe(0,.25,t)-.13*stufe(.35,.7,q)-.016*sh(q+.1)*stufe(.35,.6,q),kopf:[.02-.36*stufe(.35,.7,q),0,-.05]});schultern(m,.9*stufe(0,.2,t)*(1-stufe(.2,.5,q)));
    D.muetzeAuf(r,mu,{});
    const hz=stufe(.80,1.25,t);r.hand('r',V(4.37,GH+lerp(1.235,1.14,hz),-.17),{finger:V(.04,1,.02),flaeche:V(-.12,0,1),ellbogen:V(-.1,-1,-.35)});r.updateMatrixWorld(true);klemm(r,'r',z,{t});
    const du=stufe(.85,1.12,t);armMisch(r,'l',()=>r._haengen('l'),()=>frei(r,'l',[.10,1.24+.012*sin(t*12),.27],[-.80,.30,.05],[0,-.6,-.8],[.9,-.5,-.1],.93,{dau:-.35}),du);
    m._haengen('r');m._haengen('l');const bh=stufe(.35,.65,q);armMisch(m,'l',()=>m._haengen('l'),()=>frei(m,'l',[.04,1.10,.24],[-.9,.15,-.1],[.1,0,-1],[.9,-.6,-.1],.2),bh);
    kamBahn(b,t,[[0,[4.20,1.70,1.06],[4.185,1.695,-.60],43],[.72,[4.20,1.70,1.02],[4.185,1.695,-.60],43],[1.22,[3.62,1.62,2.05],[4.32,1.52,-.60],42],[d,[3.56,1.60,2.20],[4.32,1.52,-.60],42]]);
    m.schau(mix(z.position,haut(r,0,7,0),stufe(.18,.42,t)),.6*(1-stufe(.35,.7,q)));r.schau(mix(b.cam.position,haut(m,0,7,0),stufe(.7,1.0,t)),.45*(1-la));
    mf(m,t,[[0,'schreck'],[.10,'entsetzt',1,.12],[Tl+.42,'lacht',1,.2]]);mf(r,t,[[0,'schalkw'],[Tl,'lacht',1,.15]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 24: jetzt springt er selbst. Letztes Bild = erstes Bild mit vertauschten Rollen
const s24=b=>{const O=OR.kreuzung(b,{ziel:[-1.4,1,.0],weite:3.4,ampRy:.30,uhrRy:.30,versteckt:[]});rotHinten(b,O);const m=L.mateo(b),r=L.ramon(b,{hut:false}),k=D.tasche(b),mu=D.muetze(b),d=b.dauer,T0=b.zeit(24,'springt')-.10,T1=b.zeit(24,'selbst')-.02;r.sauber.value=1;const N=KN,oben=V(.34,1,.05).normalize();const LS=.09; // Zeitlupe: ab hier steht die Tasche schon hoch, letztes Bild bleibt TAU0
  r.teile.pullover.traverse(q=>{if(q.isMesh)patch(q,'zipfel98',`if(vTa.y<${(r._r('os_l').y+.075).toFixed(4)})discard;`)});
  const XT=kf0=>kf0;return t=>{// x läuft: stehen, Anlauf, Absprung bei "selbst", dann Zeitlupe bis genau TAU0
    const XA=-.86;const Tl=T1+.40;const x=t<T0?XA:t<Tl?XA+(TAU0-LS*(d-Tl)-XA)*((u=>u*u*(1.6-.6*u))(clamp((t-T0)/(Tl-T0)))):TAU0-LS*(d-t);
    const geh=stufe(T0-.02,T0+.16,t);
    const stand=(q,P,tt)=>{const o=sprungOrt(XA,P);steh(q,o.x,o.z,P.yaw,tt,{beugen:.05+.12*stufe(T0-.35,T0,tt),tief:.02+.06*stufe(T0-.35,T0,tt),kopf:[0,.55*sin(clamp((tt-.10)/.75)*2*PI)*(tt<.9?1:0),0]});q._haengen('l',{ab:.17});q._haengen('r')};
    const beide=(q,xx,P,o)=>{misch(q,()=>stand(q,P,Math.max(0,t-o)),()=>sprung(q,xx,{P,kh:P===SPR?1:lerp(.50,1.5,stufe(T1+.02,T1+.50,t)),hk:P===SPR?HK:1}),geh)};beide(r,x,SP,0);beide(m,x-HS,SPR,.18);
    const kk=stufe(-.35,.02,x);kofferAn(r,k,r._r_(1,0,0).lerp(N,kk).normalize(),V(0,1,0).lerp(oben,kk).normalize());D.muetzeAuf(r,mu,{});
    m.krawatte.zt=t;wehk(m,x-HS);wind(m,[0,.0,0],t);
    const ly=clamp(r.position.y/(4.905*TAU0*(TF-TAU0))),Zk=KAMZ(0),P0=sprungOrt(TAU0,SP),e=stufe(T0,Tl+.05,t),w=lerp(1.75,1,e),tie=.20*stufe(T1+.20,T1+.62,t)*(1-stufe(d-.27,d,t)),jx=r.position.x-P0.x,jz=r.position.z-P0.z;b.kamera([P0.x+jx+(Zk[0][0]-P0.x)*w,lerp(1.25,Zk[0][1],ly)-tie,P0.z+jz+(Zk[0][2]-P0.z)*w],[Zk[1][0]+jx,lerp(1.22,Zk[1][1],ly)-tie,Zk[1][2]+jz],lerp(52,Zk[2],e),{t:0,roll:.035*e,wackeln:0});b.cam.updateMatrixWorld(true);
    const vo=V(-3.9,1.7,2.0);const zl=stufe(T1-.15,T1+.35,t);if(t>T0)for(const q of [m,r])q.schau(mix(vo,b.cam.position,zl),lerp(.3,.55,zl));mf(r,t,[[0,'lauert'],[.85,'schalk',1,.25],[T1-.12,'sprung',1,.2]]);mf(m,t,[[0,'lauert'],[1.05,'schalk',1.1,.25],[T1-.02,'sprung',1.05,.2]]);m.gl();r.gl();m.krawatte.neu();mess(b,k.zeichen,t,'tasche')}};
export const TD=[S('Naechster Morgen',18,null,0,0,s19),S('keiner da',20,null,0,0,s19b),S('Schuh ueber der Strasse',21,null,0,0,s20),S('Handschuh nein',22,null,0,luecke([21,'er'],[22,'Wer'],.46),s21),S('tippt',22,null,0,0,s22),S('Augen gross',22,'unter',0,-.22,s22b),S('Der Polizist',23,null,0,0,s23),S('Kringel',23,'Mateo',0,-.02,s23b),S('springt selbst',24,null,0,0,s24)];
