import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,malTex} from 'fakten3d';
import * as W from 'welt';
import {hook} from './hook.js';
import {wohnung,BETT,TUER,KTUER,MELDER,MELDER2,LEITERPLATZ,KUEHL,NACHT,BAD,H,himmel} from './wohnung.js';
import {innen} from './innen.js';
import {er,sie,kneif,faust,flach,kuppe,imBett,decke,kapseln,kissen,melder,blitz,wecker,leiter,duschvorhang,sucher,lampe,augen,block9,batterieTex,FELD,PI,s1} from './teile.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,exp=Math.exp;
const kamBahn=(b,t,K,o={})=>{const Q=K.map(([z,p,q,f])=>[z,[...p,...q,f]]),k=kf(t,Q),v=kf(t-1/50,Q);b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,...o});const c=b.cam;c.updateMatrixWorld(true);
  // Reißschwenk: Bewegungsunschärfe aus der Lage 1/50 s vorher, nie über einen harten Schnitt hinweg
  const w=(a,q)=>V(a[3]-a[0],a[4]-a[1],a[5]-a[2]).angleTo(V(q[3]-q[0],q[4]-q[1],q[5]-q[2])),schnitt=K.some((q,i)=>i&&q[0]-K[i-1][0]<.001&&t>=q[0]-.001&&t-1/50<=q[0]);if(!schnitt&&t>.03&&w(k,v)>.035){const d=b._camV??=new T.PerspectiveCamera();d.aspect=c.aspect;d.near=c.near;d.far=c.far;d.fov=v[6];d.position.set(v[0],v[1],v[2]);d.lookAt(v[3],v[4],v[5]);d.updateProjectionMatrix();d.updateMatrixWorld();b._wisch=new T.Matrix4().multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse).multiply(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert())}return k.slice(0,3)};
const feder3=(t,ab,dauer=.24,ue=.10)=>{if(t<=ab)return 0;const u=(t-ab)/dauer;return u<1?1-(1-u)**3*(1+0*ue):1+ue*exp(-(t-ab-dauer)*7)*sin((t-ab-dauer)*17)};
// ---------- Bett mit beiden: baut Kissen, Decke, sie; bett.tick(t,{a,...}) legt die Decke über ihn
const EX=-.40,EZ=-1.10,SX=.23,SZ=-1.13;
function bettzeug(b,{frau=true}={}){const k1=kissen(b,-.40,-1.86,'#efe6d2',1),k2=kissen(b,.36,-1.86,'#d9e0d6',3),D=decke(b),f=frau?sie():null;if(f)b.add(f);
  // schlafende Frau: Rückenlage, Kopf zu ihm gedreht, eine Hand auf der Decke
  const frauTick=(t,o={})=>{if(!f)return[];const at=sin(t*1.45);imBett(f,t,{x:SX,z:SZ,a:1,rund:.20+.012*at,atem:at,kopf:[.10,o.dreh??.42,.10],knie:[0,0]});return kapseln(f,1)};
  const frauArm=(t)=>{if(!f)return;const at=sin(t*1.45);const y1=D.oben(SX-.02,-1.19);flach(f,'l',V(SX+.02,y1+.016+.004*at,-1.20),{finger:V(-1,-.05,.25),flaeche:V(0,-1,0),ellbogen:V(1,.05,.3)},.16);const y2=D.oben(SX-.15,-1.06);flach(f,'r',V(SX-.13,y2+.016+.002*at,-1.08),{finger:V(.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(-1,.05,-.2)},.18);f.mimikFolge(t,[[0,'schlafen',1]],{kopf:false,regler:{mouthSmileLeft:.35,mouthSmileRight:.35,jawOpen:.0}})};
  return{D,k1,k2,f,frauTick,frauArm}}
// Kante der Decke bei ihm, je nach Lage a
const kante=(a,z=EZ)=>z+lerp(.135,-.34,clamp(a));
const nachtHand=(m,D,n,x,z,w=.5)=>{const s=n==='l'?1:-1,y=D.oben(x,z);flach(m,n,V(x,y+.020,z),{finger:V(-s*.35,-.10,1),flaeche:V(-s*.15,-1,.05),ellbogen:V(s*.9,.10,-.55)},w,{dau:.5})};

// ---------- 0: Blick des Melders. Sitzt kerzengerade, sinkt zurück, Piep, sitzt wieder
const drei={name:'drei-uhr',ab:{satz:0},bau(b){const r=wohnung(b),m=er(),B=bettzeug(b),TI=tischchen(b,{z:['03','07']}),u=TI.u,HK=hook(b,'Immer nachts\num drei',{oben:.115,breite:.84,akzent:'drei',bis:1.75}),S=sucher(b);b.add(m);const P=b.zeit(0,'piept')+.03;
  const warm=b.punkt([-1.05,1.02,-1.86],'#ffc983',0,3.4),rot=b.punkt([MELDER[0],MELDER[1]-.1,MELDER[2]-.05],'#ff2a14',0,4);
  const gesicht=b.punkt([-.30,1.75,-.25],'#cfdcff',1.3,2.2),ihr=b.punkt([.30,1.35,-1.15],'#d8dcf4',.75,1.6);
  return t=>{u.setze('03','07');const hoch=feder3(t,P+.10,.26,.09),a=clamp(.09+.91*s1(t,1.45,2.40)-.91*hoch,0,1),zuck=exp(-(((t-P-.05)/.05)**2)),al=t<P?1-s1(t,.9,1.5):s1(t,P,P+.05);
    const zit=.004*sin(t*47)*al;const kn=[0,0];
    imBett(m,t,{x:EX,z:EZ,a,rund:lerp(-.02,.22,clamp(a))+.05*s1(t,.7,1.4)*(1-clamp(a)),atem:sin(t*lerp(2,6.5,al)),kopf:[lerp(-.20,.14,clamp(a))+.24*s1(t,.7,1.4)*(1-s1(t,1.5,2.0))-.10*zuck,.02+zit,.02*sin(t*2)],hoch:.012*zuck,drehen:.03*sin(t*1.1)});
    const kap=[...kapseln(m,a),...B.frauTick(t)];B.D.setze(kap,{er:kante(t<P?a:a**4),sie:-1.28,wulst:clamp(1.1-a*1.1),t});B.k1.setze(clamp(a)**2*(a>.6?1:.0+a),.04,.12);B.k2.setze(1,0,.12);B.frauArm(t);
    const q=clamp(a);nachtHand(m,B.D,'l',EX+lerp(.235,.12,q),EZ+lerp(.27,-.06,q),lerp(.72,.3,q));nachtHand(m,B.D,'r',EX-lerp(.235,.14,q),EZ+lerp(.24,-.10,q),lerp(.72,.3,q));
    const wei=s1(t,1.2,2.2)-s1(t,P,P+.25);const li=lerp(1,.6,clamp(a));gesicht.intensity=li*1.3;const c=kamBahn(b,t,[[0,FELD,[-.25,1.20,-1.22],49],[1.3,FELD,[-.25,1.19,-1.22],48],[2.5,FELD,[-.20,.84,-1.42],50],[P,FELD,[-.21,.84,-1.43],49],[P+.30,FELD,[-.25,1.20,-1.22],49],[5,FELD,[-.25,1.20,-1.22],48]]);
    m.schauFolge(t,[[0,V(-.25,3.1,1.7),.82],[.55,V(-1.9,2.3,.9),.7,.12],[.95,V(-.42,1.8,1.9),.7,.2],[P+.08,V(-.25,3.1,1.7),.82,.1],[P+.62,V(-1.9,2.4,.9),.7,.12]]);
    m.mimikFolge(t,[[0,'schock',1],[.85,'muede',1,.35],[1.75,'schlafen',1,.4],[P+.04,'schock',1.05,.07]],{kopf:false,regler:{eyeWide:.35*al,browInnerUp:.3*al,jawOpen:-.18*al}});
    const bl=blitz(t,[-.04,P]);rot.intensity=2.2*bl;S(t,m.k.kopf.getWorldPosition(V()).add(V(0,.07,.03)),{alarm:clamp(al)});b.fokus(m.kopf,{blende:.25});HK(t)}}};

// Nachttisch links: Lampe und Wecker, rechts eine zweite Lampe
const tischchen=(b,{an=0,weckerDa=true,dreh=.42,licht=3.2,z}={})=>{const l=lampe(b,[-1.25,.5,-2.02],{licht}),q=lampe(b,[1.24,.5,-2.03],{licht:0});l.setze(an);q.setze(0);const u=weckerDa?wecker(b,z):null;if(u){u.position.set(-1.045,.50,-1.845);u.rotation.y=dreh}return{l,q,u}};
const ohr=(m,n)=>{m.updateMatrixWorld(true);return m.kopf.localToWorld(V(n==='l'?.083:-.083,.052,-.004))};

// ---------- 1: Wecker am Ohr. Tickt brav, piept aber nicht
const horcht={name:'wecker',ab:{satz:1},bau(b){const r=wohnung(b),m=er(),B=bettzeug(b),T1=tischchen(b,{an:1,weckerDa:false,licht:3.0}),w=wecker(b,['03','07']);b.add(m);melder(b,MELDER,{licht:0});
  const fuell=b.punkt([.25,1.55,-.10],'#ffd9ac',1.5,2.4);
  return t=>{w.setze('03','07');const sch=(s1(t,.62,.74)-s1(t,1.0,1.12))*sin(t*2*PI*6.5);const nah=s1(t,-.1,.22);
    imBett(m,t,{x:EX,z:EZ,a:.11,rund:.10,neigen:-.10*nah,atem:sin(t*2.6),kopf:[0,0,0]});
    const kap=[...kapseln(m,.1),...B.frauTick(t)];B.D.setze(kap,{er:kante(.11),sie:-1.28,wulst:1,t});B.k1.setze(0);B.k2.setze(1,0,.12);B.frauArm(t);
    const c=kamBahn(b,t,[[0,[-.16,1.36,.04],[-.41,1.275,-1.06],36],[1.4,[-.20,1.35,-.06],[-.425,1.285,-1.06],35]]);
    m.schau(V(-.05,1.5,.9),.55);m.k.kopf.rotation.z+=.16*nah;m.k.kopf.updateMatrixWorld(true);
    const e=ohr(m,'r'),q=m.k.kopf.getWorldQuaternion(new T.Quaternion()),d=new T.Quaternion().setFromEuler(new T.Euler(.05*sch,-.10,.06+.10*sch));w.quaternion.copy(q).multiply(d);w.position.copy(e).sub(V(.086,.050,.0).applyQuaternion(w.quaternion)).add(V(-.012*(1-nah)-.010*abs(sch),0,0).applyQuaternion(q));w.updateMatrixWorld(true);
    const Q=v=>v.applyQuaternion(w.quaternion);flach(m,'r',w.localToWorld(V(-.099,.038,-.010)),{finger:Q(V(.10,1,-.10)),flaeche:Q(V(1,-.10,0)),ellbogen:V(-.8,-1,.1)},.55,{dau:.15,zei:.62,mit:.64,rin:.66,kle:.62},.060,.016);nachtHand(m,B.D,'l',EX+.20,EZ+.25,.5);
    m.mimikFolge(t,[[0,'lauschend',1],[.98,'skeptisch',1,.2]],{kopf:false,regler:{eyeWide:.25,mouthPucker:.12}});augen(m,w.localToWorld(V(-.02,.05,.04)),.92*s1(t,.08,.22));b.fokus(m.kopf,{blende:.35})}}};

// ---------- 2: Ohr am Kühlschrank, hinten im Flur Leiter und weißer Kasten. Piep: er fährt herum
const kuehl={name:'kuehlschrank',ab:{satz:1,wort:'am',nr:1},bau(b){const r=wohnung(b,{raeume:['flur','kueche'],blick:'kueche'}),m=er(),P=b.zeit(2),L=leiter(b);b.add(m);L.setze(0);L.position.set(LEITERPLATZ[0],0,2.31);L.rotation.set(-.155,0,0);const M2=melder(b,MELDER2,{licht:0,led:.2});
  r.kuehl.scale.x=-1;// Griff auf der Seite der Kamera
  b.punkt([1.05,1.55,5.35],'#ffcf8f',3.2,3.0);const fl=b.punkt([.2,1.5,2.9],'#9fb8ff',2.2,3.4),Z0=4.20,TX=2.058;
  return t=>{const nah=1-s1(t,P+.02,P+.14),zu=exp(-(((t-P-.09)/.05)**2)),um=s1(t,P+.20,P+.62),X0=1.60;m.position.set(X0,0,Z0);m.rotation.y=lerp(.80,-1.5,um);
    m.pose({beugen:.17*nah+.06*um,neigen:-.10*nah,tief:.05*nah+.03+.02*zu,atem:sin(t*(3+4*s1(t,P,P+.2)))});
    const fuesse=()=>{for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.12,0,s*.09-.04),{drehung:.15})};
    m.schauFolge(t,[[0,V(TX-.75,1.30,6.2),.95],[P+.08,V(.4,1.9,4.6),.85,.14],[P+.26,V(.35,1.9,3.2),.9,.2]]);
    // Kopf kippt zur Tür, das linke Ohr liegt an: ganze Figur so weit schieben, bis es die Tür berührt
    m.k.kopf.rotation.z-=.26*nah;m.updateMatrixWorld(true);const o=ohr(m,'l');m.position.x+=(TX-o.x)*nah;m.updateMatrixWorld(true);fuesse();
    const hz=1-s1(t,P+.05,P+.20),rz=.010*sin(t*3);const hr=V(lerp(1.62,2.070,hz),1.40+rz-.05*(1-hz),lerp(4.62,4.50,hz)),hl=V(lerp(1.85,2.070,hz),1.12,4.24);
    const lo=s1(t,P+.20,P+.46);hr.lerp(m._p(-.33,1.22,.30),lo);hl.lerp(m._p(.33,1.18,.28),lo);
    flach(m,'r',hr,{finger:V(-.3*lo,1,.12),flaeche:V(1-1.6*lo,0,-.5*lo),ellbogen:V(-.5,-1,.5)},.06,{spreiz:.3});flach(m,'l',hl,{finger:V(-.3*lo,.8,.5*(1-lo)),flaeche:V(1-1.6*lo,0,-.5*lo),ellbogen:V(-.1,-.8,-.7)},.08,{spreiz:.3});
    kamBahn(b,t,[[0,[.62,1.42,5.52],[1.96,1.36,4.36],50],[P,[.72,1.43,5.42],[1.96,1.40,4.35],46],[P+.16,[.71,1.43,5.43],[1.83,1.42,4.32],47],[P+.36,[.70,1.43,5.44],[1.74,1.43,4.28],48],[P+.66,[.70,1.43,5.44],[.92,1.45,3.0],48]]);
    const au=kf(t,[[0,0],[.35,1],[.8,1],[1.05,0]]);augen(m,V(1.0,2.1,5.3),au*nah);
    m.mimikFolge(t,[[0,'lauschend',1],[P+.05,'schock',1,.07]],{kopf:false,regler:{eyeWide:.2,mouthPucker:.15*nah}});b.fokus(m.kopf,{blende:.12});M2.setze(0)}}};

// ---------- 3: rennt über den Flur, rutscht auf Socken an der Tür vorbei, eine Hand fängt den Rahmen
const rutscht={name:'rutscht',ab:{satz:3},bau(b){const r=wohnung(b,{raeume:['schlaf','flur'],blick:'flur'}),m=er(),L=leiter(b);b.add(m);L.setze(0);L.position.set(LEITERPLATZ[0],0,2.31);L.rotation.set(-.155,0,0);const M2=melder(b,MELDER2,{licht:0,led:.2});
  const fuell=b.punkt([-2.1,1.7,2.9],'#c9d8ff',3.0,4);const warm=b.punkt([-.4,1.5,1.2],'#ffc27a',2.4,3.2);
  const JAMB=V(TUER.x-TUER.w/2-.052,1.18,2.052),TS=.42,XS=.55,V0=2.75,AB=2.0,TF=1.16;
  const xx=t=>{const u=t-TS;if(u<0)return XS-V0*u+.35*Math.max(0,.0);const f=TF-TS,s=q=>XS-V0*q+AB*q*q/2;if(t<TF)return s(u);const v=V0-AB*f,w=t-TF;return s(f)-v*(1-exp(-w*6.5))/6.5*1.1+.13*s1(w,.35,1.0)};
  return t=>{const x=xx(t),gl=s1(t,TS-.05,TS+.16),fa=s1(t,TF-.02,TF+.14),z=2.86-.10*s1(t,.0,.4)-.10*s1(t,TF,TF+.5);m.position.set(x,0,z);m.rotation.y=-PI/2+.10*sin(gl*3)-.25*s1(t,TF+.18,TF+.75);
    const ph=t*2.75+.10,wk=(1-gl);const wa=exp(-Math.max(0,t-TS)*1.6)*gl;
    m.pose({beugen:lerp(.24,-.16+.10*sin(t*9)*wa,gl)*(1-fa)+fa*(-.05+.18*s1(t,TF+.3,TF+.8)),drehen:lerp(-.20*cos(ph*2*PI),.16*sin(t*7.5)*wa,gl)-.25*fa*(1-s1(t,TF+.3,TF+.8)),neigen:.10*sin(t*8)*wa+.10*fa*(1-s1(t,TF+.25,TF+.7)),tief:lerp(.07-.035*cos(ph*4*PI),.15,gl)-.09*s1(t,TF+.2,TF+.7),atem:sin(t*9)});
    for(const [n,s] of [['l',1],['r',-1]]){const p=((ph+(s>0?0:.5))%1+1)%1,st=.38;let fz,fy,sp;if(p<st){const u=p/st;fz=lerp(.40,-.42,u);fy=0;sp=u>.7?(u-.7)/.3*.6:0}else{const u=(p-st)/(1-st);fz=lerp(-.42,.40,u*u*(3-2*u));fy=.26*sin(PI*u);sp=.6*(1-u)}
      const gz=s>0?.34-.18*fa:-.24+.14*fa;m.fuss(n,m._p(s*lerp(.075,.13,gl),lerp(fy,0,gl),lerp(fz,gz,gl)),{spitze:lerp(sp,0,gl),drehung:lerp(.08,.22,gl)})}
    // Arme: Lauf, dann Rudern, dann greift rechts den Rahmen
    for(const [n,s] of [['l',1],['r',-1]]){const sw=-cos(ph*2*PI+(s>0?0:PI)),ru=sin(t*13+(s>0?0:2.2)),a=m._p(s*.24,1.10+.12*sw,.10+.30*sw),c=m._p(s*(.52+.05*ru),1.42+.16*ru*wa,.12+.22*cos(t*13+s));const h=a.lerp(c,gl);if(n==='r'&&t>TF-.22){const g=s1(t,TF-.20,TF-.01),j=JAMB.clone();h.lerp(j.clone().add(V(-.02,0,.10)),g)}
      if(n==='l'&&fa>0)h.lerp(m._p(.30,1.0+.03*sin(t*6),.16),s1(t,TF+.15,TF+.6));if(n==='r'&&t>=TF-.03)faust(m,'r',JAMB,{finger:V(.35,.15,-1),flaeche:V(1,.05,.35),ellbogen:V(-.6,-.8,.6)},.55,.075,.022,.1);else{m.hand(n,h,{ellbogen:m._r_(s*.8,-.6,-.7)});m.finger(n,lerp(.6,.06,gl),{spreiz:.5*gl})}}
    const c=kamBahn(b,t,[[0,[-2.35,1.15,2.92],[1.0,1.15,2.8],46],[TS,[-2.35,1.12,2.94],[.2,1.10,2.8],48],[TF,[-2.32,1.22,2.98],[-.85,1.20,2.48],54],[TF+.5,[-2.28,1.30,2.92],[-.92,1.28,2.44],51],[2.6,[-2.20,1.32,2.88],[-.90,1.32,2.42],49]],{schuettel:.003*(1-gl)+.003*exp(-Math.max(0,t-TF)*8)*fa});
    m.schauFolge(t,[[0,V(-2.0,1.3,2.9),.6],[TS,V(-.4,1.2,2.0),.75,.15],[TF+.30,V(-1.05,1.62,1.2),.8,.25],[TF+.78,V(-1.95,1.50,2.75),.8,.32]]);
    m.mimikFolge(t,[[0,'konzentriert',1],[TS+.02,'panik',1,.10],[TF+.10,'erleichtert',.0,.2],[TF+.32,'lauschend',1,.25]],{kopf:false,regler:{eyeWide:.4,browInnerUp:.2}});b.fokus(m.kopf,{blende:.15});M2.setze(0)}}};

// ---------- 4: drei feste Bilder: wartet im Schlafzimmer (Uhr 03:08), sucht im Bad, Stirn an die Fliesen
const wartet={name:'wartet',ab:{satz:4},bau(b){const r=wohnung(b,{raeume:['schlaf','flur','bad'],blick:'schlaf'}),m=er(),B=bettzeug(b),TI=tischchen(b,{an:1,weckerDa:false,licht:2.6}),w=wecker(b,['03','07','08']),M1=melder(b,MELDER,{licht:.6,led:.1}),DV=duschvorhang(b);b.add(m);M1.setze(0);
  const C1=b.zeit(4,'bis')-.03,C2=b.zeit(4,'Raum')-.06,F=b.zeit(4,'Minute')-.02,P2=C2+.12;
  const l1=b.punkt([-.30,1.75,2.55],'#ffd3a0',5.6,3.8),l2=b.punkt([BAD.x+.95,1.75,.55],'#ffd9a4',0,3.6),l3=b.punkt([BAD.x+.1,1.7,-1.0],'#cfe0ff',0,2.2);
  const EL=V(0,0,0);
  return t=>{const akt=t<C1?0:t<C2?1:2;B.D.m.visible=akt===0;m.visible=true;l1.intensity=akt?0:5.6;l2.intensity=akt?3.4:0;l3.intensity=akt===1?1.6:akt===2?1.5:0;l2.position.set(...(akt===2?[BAD.x-.55,1.85,1.35]:[BAD.x+.95,1.75,.55]));l3.position.set(...(akt===2?[BAD.x-1.05,1.42,1.45]:[BAD.x+.1,1.7,-1.0]));w.visible=akt===0;b.sonne.position.set(...(akt?[BAD.x+2.6,3.0,.6]:[3.4,3.85,-.40]));b.sonne.target.position.set(...(akt?[BAD.x,1.0,-.4]:[0,.55,-.95]));
    if(akt===0){m.position.set(-.36,0,.42);m.rotation.y=.02;const tip=Math.max(0,sin(t*2*PI*2.6))**1.5;m.pose({beugen:-.02,neigen:.05,tief:.012,becken:[0,.0,.075],versatz:[.030,0,0],atem:sin(t*2.4)});m.fuss('l',m._p(.105,0,-.01),{drehung:.12});m.fuss('r',m._p(-.150,.0,.13),{spitze:-.42*tip,drehung:.35});
      const wp=m._p(0,1.185,.235);w.position.copy(wp).add(V(0,-.05,0));w.rotation.set(-.16,.06,.05);w.updateMatrixWorld(true);w.setze('03','07','08',clamp((t-F)/.16));for(const [n,q] of [['l',1],['r',-1]])flach(m,n,w.localToWorld(V(q*.055,-.010,.0)),{finger:V(-q*.75,-.05,.62),flaeche:V(-q*.12,1,-.05),ellbogen:V(q,-.8,-.4)},.16,{dau:.05,spreiz:.1},.070,.016);
      const nahU=t>F-.12&&t<F+.42;const wz=w.position;if(nahU)b.kamera([wz.x+.03,wz.y+.13,wz.z+.62],[wz.x,wz.y+.075,wz.z],36,{t});else kamBahn(b,t,[[0,[-.36,1.12,3.18],[-.38,1.31,.42],45],[1.7,[-.36,1.13,3.02],[-.38,1.31,.42],45]]);b.cam.updateMatrixWorld(true);m.schauFolge(t,[[0,V(-1.6,1.9,2.2),.6],[F+.12,V(-.38,.75,1.1),.75,.18],[F+.75,V(-.36,1.45,3.0),.8,.2]]);m.mimikFolge(t,[[0,'gelangweilt',1],[F+.14,'genervt',1,.2]],{kopf:false});
      m.k.kopf.updateMatrixWorld(true);const kap=[...B.frauTick(t),{a:[-.4,.42,-.9],b:[-.4,.42,-.3],ra:.12,rb:.10}];B.D.setze(kap,{er:-.82,sie:-1.28,wulst:.8,t});B.k1.setze(.3,.04,.12);B.k2.setze(1,0,.12);B.frauArm(t);b.fokus(nahU?w:m.kopf,{blende:nahU?.4:.1})}
    else if(akt===1){const u=t-C1,auf=raus(clamp((u-.02)/.30)),rand=BAD.x+lerp(.62,.10,auf);m.position.set(BAD.x+.20+.10*(1-auf),0,-.02);m.rotation.y=PI-.05;m.pose({beugen:.24+.05*s1(u,.25,.6),neigen:-.08,tief:.05,atem:sin(t*5)});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.12,0,s*.10-.02),{});
      const g=V(rand-.004,1.40,BAD.stange-.004);DV.setze(t,rand,{zug:1-auf,griff:g});faust(m,'l',g,{finger:V(.55,.15,-.8),flaeche:V(.9,.05,.4),ellbogen:V(-.7,-.8,.7)},.72,.070,.030,.1);m._haengen('r',{vor:.5,ab:.2,beuge:.2});m.finger('r',.5);
      const c=kamBahn(b,t,[[C1,[BAD.x+.30,1.50,-1.12],[BAD.x+.21,1.45,-.35],52],[C2,[BAD.x+.28,1.52,-1.10],[BAD.x+.20,1.46,-.35],50]]);m.schauFolge(t,[[0,V(BAD.x-.3,1.35,-1.1),.7],[C1+.42,V(BAD.x+1.1,1.55,-1.3),.7,.16]]);m.mimikFolge(t,[[0,'lauschend',1]],{kopf:false,regler:{eyeWide:.45,browDownLeft:.2}});b.fokus(m.kopf,{blende:.3})}
    else{const u=t-C2,si=s1(u,.22,.62),X=BAD.x-1.4;DV.setze(t,BAD.x+.10,{});m.position.set(X+.46,0,.42);m.rotation.y=-PI/2+.95;m.pose({beugen:.10+.16*si,tief:.02+.03*si,atem:sin(t*2),neigen:.02});for(const [n,s] of [['l',1],['r',-1]]){m.fuss(n,m._p(s*.11,0,-.05+s*.03),{});m._haengen(n,{vor:.05+.10*(1-si),ab:.10,beuge:.03});m.finger(n,.2)}
      m.schau(V(X-1,lerp(1.62,.95,si),.42),.75);m.updateMatrixWorld(true);const st=m.kopf.localToWorld(V(-.060,.105,.052));m.position.x+=(X+.004-st.x)*si+(1-si)*Math.max(0,X+.10-st.x);for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,V(X+.46+(.05-s*.03),0,.42+s*.11),{});
      const c=kamBahn(b,t,[[C2,[X+.30,1.54,1.36],[X+.20,1.49,.42],46],[C2+1,[X+.30,1.50,1.30],[X+.05,1.45,.42],43]]);augen(m,V(X+.3,1.55,1.5),.6*(1-si));m.mimikFolge(t,[[0,'ueberrascht',.8],[C2+.30,'leidend',1,.25],[C2+.62,'schlafen',1,.25]],{kopf:false,regler:{mouthFrownLeft:.5,mouthFrownRight:.5}});b.fokus(m.kopf,{blende:.3})}
    M1.setze(0)}}};

// ---------- 5: Auflösung. Er steht unter dem Melder, Augen wandern hoch, die Kamera weicht hinter den Melder zurück
const aufloesung={name:'melder',ab:{satz:5},bau(b){const r=wohnung(b),m=er(),B=bettzeug(b),TI=tischchen(b,{an:1,z:['03','08'],licht:2.2}),R=b.zeit(6),Bz=b.zeit(5),D=b.zeit(5,'über'),M1=melder(b,MELDER,{licht:1.0,led:.62,lade:-2.2});b.add(m);
  const rot=b.punkt([-.55,2.18,-.40],'#ff2410',0,3.0),kalt=b.punkt([-.35,1.95,-.20],'#dbe4ff',1.1,2.4);const RI=V(1.10,0,.93).normalize();
  return t=>{TI.u.setze('03','08');m.position.set(-1.32,0,-.97);m.rotation.y=.72;const hi=s1(t,D-.10,D+.50),er1=s1(t,R-.02,R+.18);m.stehen(t,{beugen:.05-.10*hi,tief:.015,atem:sin(t*2.2)+1.2*s1(t,R,R+.4)});for(const n of ['l','r'])m._haengen(n,{vor:.03,ab:.11,beuge:.03});m.finger('l',.25+.3*er1);m.finger('r',.25+.3*er1);
    const K0=V(...FELD),K1=V(MELDER[0],2.385,MELDER[2]).addScaledVector(RI,.10),K2=V(MELDER[0],2.452,MELDER[2]).addScaledVector(RI,.40);const kopf=[-1.27,1.66,-.93];
    const c=kamBahn(b,t,[[0,K0.toArray(),[-1.27,1.50,-.93],26],[R-.30,K0.toArray(),[-1.27,1.545,-.93],23],[R-.02,K1.toArray(),[-1.25,1.62,-.92],32],[R+.36,K2.toArray(),[-1.18,1.86,-.86],54],[2.8,K2.clone().addScaledVector(RI,.03).toArray(),[-1.18,1.87,-.86],53]]);
    const auge=V(...c);m.schauFolge(t,[[0,V(.6,1.55,1.3),.55],[D-.06,auge,.62,.62]]);const vor=s1(t,D-.34,D+.02);augen(m,auge,vor);
    const bl=blitz(t,[Bz+.12,Bz+.62,R+.03]);rot.intensity=1.1*bl;M1.setze(bl);m.mimikFolge(t,[[0,'lauschend',1],[D-.05,'verwirrt',.8,.3],[R+.12,'schock',.9,.14],[R+.75,'boese',1,.35]],{kopf:false,regler:{eyeWide:.35*(1-s1(t,R+.7,R+1))}});
    const kap=[...B.frauTick(t),{a:[-.4,.42,-.9],b:[-.4,.42,-.3],ra:.12,rb:.10}];B.D.setze(kap,{er:-.82,sie:-1.28,wulst:.8,t});B.k1.setze(.3,.04,.12);B.k2.setze(1,0,.12);B.frauArm(t);b.fokus(m.kopf,{blende:.12})}}};

// ---------- 6: Morgen. Er klappt die Leiter auf, hebt den Finger, lauscht: nichts
const LX=-.20,LZ=.50;// Leiter unter dem Melder, Stufen zeigen nach +x
const tasseIn=(b)=>{const g=W.tasse(b,{farbe:'#cf4a2c'});return g};
const morgen={name:'morgen',ab:{satz:7},bau(b){const r=wohnung(b,{zeit:'morgen'}),m=er(),f=sie(),TI=tischchen(b,{z:['07','29','30'],dreh:.30}),D=decke(b),k1=kissen(b,-.42,-1.86,'#efe6d2',1),k2=kissen(b,.40,-1.84,'#d9e0d6',3),L=leiter(b,{fest:true}),M1=melder(b,MELDER,{licht:0,led:-2.4}),TA=tasseIn(b);b.add(m);b.add(f);k1.setze(.5,.05,.1);k2.setze(.4,-.05,.1);k2.rotation.y=.12;
  const RU=b.zeit(7,'Ruhe'),AU=1.12,IN=.44;L.rotation.y=PI/2;b.punkt([-.45,1.7,2.7],'#ffe2b4',2.4,3);const fa=b.punkt([.5,1.7,-.7],'#ffe9cf',1.5,2.8);b.staub({mitte:[.6,1.3,-.2],groesse:[2.2,1.8,2.2],n:60,hell:.5});
  return t=>{TI.u.setze('07','29','30',clamp((t-.02)/.15));M1.setze(0);const auf=clamp((t-.30)/(AU-.34)),k=auf*auf*(3-2*auf)-.05*exp(-Math.max(0,t-AU)*14)*sin(Math.max(0,t-AU)*50)*(t>AU?1:0);L.setze(Math.max(.02,k));L.position.set(LX,0,LZ);
    const he=s1(t,AU+.10,AU+.48),rat=s1(t,RU+.05,RU+.4);m.position.set(.27,0,.62);m.rotation.y=PI+.30;m.pose({beugen:.10*(1-he)-.04*he,drehen:-.16*(1-he),neigen:.05*he,tief:.03*(1-he)+.01,atem:sin(t*2.2)*(1-.8*s1(t,AU+.4,AU+.7)),becken:[0,0,.04*he]});m.fuss('l',m._p(.12,0,.04),{});m.fuss('r',m._p(-.12,0,-.05),{drehung:.25});
    // linke Hand liegt auf dem Leiterkopf, rechte schiebt erst den hinteren Holm auf, dann Zeigefinger hoch
    const top=L.localToWorld(V(-.13,.027+1.0*0,.012));const kopfY=L.L*cos(.245*k)+.030;flach(m,'l',V(LX+.06,kopfY,LZ+.06),{finger:V(-.95,-.05,-.20),flaeche:V(0,-1,0),ellbogen:V(-.2,-.9,-.3)},.22,{dau:.3});
    if(he<.01){m._haengen('r',{vor:.10,ab:.10,beuge:.14});m.finger('r',.35)}else{const A=m._p(-.27,.92,.12),Z=m._p(-.205,1.60+.012*sin(t*5),.27),M=m._p(-.30,1.22,.34),u=he,q=A.clone().multiplyScalar((1-u)**2).addScaledVector(M,2*u*(1-u)).addScaledVector(Z,u*u);m.hand('r',q,{finger:m._r_(.10*he,lerp(-1,1,he),lerp(.25,.10,he)+.6*sin(PI*he)),flaeche:m._r_(lerp(.9,.25,he),0,lerp(.1,1,he)),ellbogen:m._r_(-.9,-.9,.1)});m.finger('r',lerp(.35,.85,he),{zei:lerp(.35,.02,he),dau:.65*he})}
    m.schauFolge(t,[[0,V(LX,1.2,.5),.7],[AU+.05,V(MELDER[0],2.45,MELDER[2]-.3),.62,.35],[RU+.25,V(.75,1.5,-1.7),.75,.3]]);m.mimikFolge(t,[[0,'konzentriert',1],[AU+.12,'lauschend',1,.3],[RU+.15,'ratlos',1,.35]],{kopf:false,regler:{eyeWide:.25*he}});
    // Freundin lehnt in der Tür, beide Hände um die Tasse, nippt
    f.position.set(-.54,0,2.10);f.rotation.y=PI+.02;const nip=s1(t,.55,.95)-s1(t,1.35,1.75);f.pose({neigen:-.05,beugen:.02,tief:.01,atem:sin(t*1.8),becken:[0,0,-.06],kopf:[.10*nip,0,0]});f.fuss('l',f._p(.10,0,.02),{});f.fuss('r',f._p(-.10,0,-.02),{drehung:.3});f.schau(V(...(t<RU?[.35,1.6,.6]:[.4,1.55,.6])),.7);f.updateMatrixWorld(true);
    const mu=f.kopf.localToWorld(V(0,.018,.125)),ruhe=f._p(.0,1.17,.27),tp=ruhe.clone().lerp(mu.clone().add(V(0,-.075,0)).add(f._r_(0,0,.035)),nip);TA.position.copy(tp).add(V(0,-.045,0));TA.rotation.set(0,f.rotation.y,0);TA.rotation.x=-.0;TA.rotateX(-.28*nip);TA.scale.setScalar(1.18);TA.updateMatrixWorld(true);flach(f,'r',TA.localToWorld(V(-.050,.052,.004)),{finger:f._r_(.62,.10,.80),flaeche:f._r_(1,0,-.35),ellbogen:f._r_(-.8,-1,-.2)},.50,{dau:.15},.062,.012);flach(f,'l',TA.localToWorld(V(.010,-.004,.0)),{finger:f._r_(-.75,.05,.65),flaeche:f._r_(-.1,1,.0),ellbogen:f._r_(.8,-1,-.2)},.18,{dau:.1},.075,.014);
    f.mimikFolge(t,[[0,'neutral',1],[RU-.05,'skeptisch',1,.25]],{kopf:false,regler:{browOuterUpLeft:.5*s1(t,RU,RU+.25),browOuterUpRight:.6*s1(t,RU,RU+.25),mouthSmileLeft:.25,mouthSmileRight:.35}});
    D.setze([{a:[.3,.44,-1.2],b:[.6,.44,-.7],ra:.14,rb:.12},{a:[-.5,.42,-.6],b:[-.2,.42,-.4],ra:.12,rb:.10}],{er:-.78,sie:-1.20,wulst:1,t:0});
    const c=kamBahn(b,t,[[0,[-.86,.735,-1.22],[-1.055,.565,-1.845],36],[IN,[-.87,.725,-1.26],[-1.055,.565,-1.845],35],[IN+.0001,[-.82,1.36,-1.78],[-.15,1.22,.65],58],[1.0,[-.80,1.42,-1.74],[-.13,1.30,.65],56],[2.6,[-.77,1.46,-1.68],[-.12,1.34,.65],54]]);if(t>RU+.2)augen(m,V(...c),s1(t,RU+.25,RU+.45));b.fokus(t<IN?TI.u:m.kopf,{blende:t<IN?.3:.10})}}};

// ---------- 7: trägt die Leiter weg, im Fenster hinter ihm kippt der Tag in die Nacht
const weg={name:'leiter-weg',ab:{satz:8},bau(b){const r=wohnung(b,{raeume:['schlaf','flur'],blick:'flur',zeit:'morgen'}),m=er(),L=leiter(b),M2=melder(b,MELDER2,{licht:0,led:-2.0}),N=himmel(b,5,5,[-4.96,1.7,2.74],PI/2,'nacht'),N2=himmel(b,5.6,5.6,[4.56,1.9,-.55],-PI/2,'nacht');b.add(m);N.material.transparent=N2.material.transparent=true;L.setze(0);
  const KI=b.zeit(8,'weg')-.06,AN=.52,cT=new T.Color('#ffdba6'),cN=new T.Color('#a9c4ff'),s0=b.sonne.intensity,e0=b.s.environmentIntensity,a0=b._auf?.intensity??.5,ge=b.punkt([1.7,1.75,2.95],'#ffe2bd',2.0,2.6);const gT=new T.Color('#ffe2bd'),gN=new T.Color('#cfdcff');
  return t=>{const n=s1(t,KI,KI+.42);N.material.opacity=N2.material.opacity=n;b.sonne.color.copy(cT).lerp(cN,n);b.sonne.intensity=s0*lerp(1,.55,n);b.s.environmentIntensity=e0*lerp(1,.42,n);if(b._auf)b._auf.intensity=a0*lerp(1,.6,n);ge.color.copy(gT).lerp(gN,n);ge.intensity=lerp(2.0,1.5,n);M2.setze(0);
    const g=raus(clamp(t/.50)),an=s1(t,.16,AN),g2=raus(clamp(t/.72)),x=lerp(.0,.78,g2);m.position.set(x,0,lerp(2.80,2.69,g2));m.rotation.y=2.0;const ph=.02+g2*.62;m.gehen(ph,{laenge:.50,beugen:.10+.12*an});m.k.brust1.rotation.y+=.10+.16*an;m.k.brust.rotation.y+=.08+.12*an;m.updateMatrixWorld(true);
    L.position.set(lerp(.50,1.0,g),.035*(1-an),lerp(2.40,2.31,an));L.rotation.set(-.155*an-.018*exp(-Math.max(0,t-AN)*9)*sin(Math.max(0,t-AN)*38)*(t>AN?1:0),lerp(.10,0,an),0);L.updateMatrixWorld(true);
    const lo=1-0*n;const pl=L.localToWorld(V(-.250,.98,.045)),pr=L.localToWorld(V(-.246,1.26,.045));faust(m,'l',pl,{finger:V(.35,.05,-1),flaeche:V(1,.0,.2),ellbogen:V(-1,-.6,.1)},.62,.070,.022,.25);faust(m,'r',L.localToWorld(V(-.17,1.262,.080)),{finger:V(.25,.75,-.65),flaeche:V(.0,-.55,-.9),ellbogen:V(.5,-.9,.5)},.60,.070,.022,.3);
    m.schauFolge(t,[[0,V(1.2,1.35,2.4),.6],[KI+.02,V(2.5,1.50,2.9),.8,.28],[1.15,V(-1.5,1.5,2.4),.0,.25]]);m.mimikFolge(t,[[0,'anstrengung',1],[KI+.05,'boese',1,.2]],{kopf:false,rot:1,regler:{cheekPuff:.35*(1-n)}});
    const c=kamBahn(b,t,[[0,[3.02,1.42,3.05],[.62,1.28,2.52],50],[1.5,[2.86,1.45,3.03],[.72,1.32,2.46],49]]);augen(m,V(...c),s1(t,KI+.08,KI+.25)*.8);b.fokus(m.kopf,{blende:.12})}}};

// ---------- 8: nächste Nacht. Klappzahlen 03:07, Piep, Augen auf, Decke ans Kinn, Blick hinauf zum Melder
const wieder={name:'naechste-nacht',ab:{satz:9},bau(b){const r=wohnung(b),m=er(),B=bettzeug(b),TI=tischchen(b,{z:['03','06','07'],dreh:-1.36}),M1=melder(b,MELDER,{licht:.22,led:PI-.35,lade:.6}),U=b.zeit(9,'drei')+.02,P=b.zeit(10)+.03,W1=b.zeit(11);b.add(m);
  const rot=b.punkt([-.28,1.7,-1.0],'#ff2410',0,2.6),ge=b.punkt([-.95,1.25,-1.15],'#cfdcff',.95,1.9),ge2=b.punkt([-.05,1.45,-1.25],'#d8e2ff',0,1.8),oL=b.punkt([-.75,1.95,-.55],'#c4d3ff',0,2.0);
  return t=>{TI.u.setze('03','06','07',clamp((t-U)/.16));const zie=s1(t,W1-.05,W1+.30)+.06*exp(-(((t-W1-.42)/.12)**2)),zk=exp(-(((t-P-.05)/.04)**2));
    imBett(m,t,{x:EX,z:EZ,a:1,rund:.22+.03*zie,atem:sin(t*(t<P?1.6:3.2)),kopf:[.14,0,0],hoch:.006*zk});const er0=kante(1)-.17*zie;B.D.setze([...kapseln(m,1),...B.frauTick(t)],{er:er0,sie:-1.28,wulst:.5*zie,t});B.k1.setze(1,.04,.12);B.k2.setze(1,0,.12);B.frauArm(t);
    for(const [n,s] of [['l',1],['r',-1]]){const x=EX+s*lerp(.13,.115,zie),z=er0+.035,y=B.D.oben(x,z);faust(m,n,V(x,y+.012,z),{finger:V(-s*.30,.35,-.75*zie+.5*(1-zie)),flaeche:V(0,-1,-.25*zie),ellbogen:V(s,.05,.45)},lerp(.45,.88,zie),.070,.022,.1)}
    const oben=V(MELDER[0],2.45,MELDER[2]);m.schauFolge(t,[[0,V(EX,3,-1.7),.3],[P+.30,oben,.95,.62]]);m.mimikFolge(t,[[0,'schlafen',1],[P+.04,'ueberrascht',.75,.06],[P+.50,'wut',.9,.4]],{kopf:false,regler:{eyeWide:.45*s1(t,P,P+.08)*(1-s1(t,P+.5,P+.8)),mouthPress:.4*s1(t,P+.05,P+.2),jawOpen:-.35*s1(t,P,P+.08),eyeBlinkLeft:-.8*(s1(t,P+.25,P+.35)-s1(t,W1+.1,W1+.2)),eyeBlinkRight:-.8*(s1(t,P+.25,P+.35)-s1(t,W1+.1,W1+.2))}});
    B.k1.scale.y=1.14;const T0=P-.20,Q=[-.06,1.16,-1.22];const c=kamBahn(b,t,[[0,[-1.92,.92,-1.42],[-.84,.45,-1.77],48],[T0,[-1.90,.88,-1.50],[-.83,.46,-1.77],47],[P+.10,[-.30,1.18,-1.20],[-.40,.70,-1.74],38],[W1+.46,[-.22,1.12,-1.16],[-.39,.69,-1.73],36],[W1+.53,[-.22,1.14,-1.14],[-.30,1.6,-.95],36],[W1+.60,[-.22,1.18,-1.10],[-.22,2.40,-.12],30],[W1+.88,[-.23,1.75,-.62],[-.22,2.46,-.06],28],[4.1,[-.235,2.27,-.225],[-.222,2.475,-.05],34]]);
    ge.intensity=.95*(1-s1(t,T0,P));ge2.intensity=.95*s1(t,T0,P);if(t>P-.02)augen(m,oben,s1(t,P+.10,P+.26));const bl=blitz(t,[P,W1+.78]);rot.intensity=1.0*blitz(t,[P]);oL.intensity=.55*s1(t,W1+.45,W1+.55);M1.setze(bl);const F=t>W1+.55;b.fokus(F?V(MELDER[0],2.46,MELDER[2]-.05):m.kopf,{blende:F?.3:.22})}}};

// ---------- 9 und 10: im Melder. Abends knapp über der roten Linie, Kälte zieht ein, Pegel sinkt darunter; morgens klettert er wieder darüber
const teilWeg=(K)=>{const S=[[K[0][0],0,K[0][1]]];for(let i=1;i<K.length;i++){const [t,v]=K[i],[t0,p0,v0]=S[i-1];S.push([t,p0+(t-t0)*(v+v0)/2,v])}return t=>{let i=0;while(i+1<S.length-1&&t>=S[i+1][0])i++;const [t0,p,v]=S[i],[t1,,v1]=S[i+1]||[t0+1,0,v],u=clamp((t-t0)/(t1-t0)),d=u*(t1-t0);return p+v*d+(v1-v)*d*u/2}};
const inneres=(name,ab,bau)=>({name,ab,bau});
const batterie=inneres('batterie',{satz:12},b=>{const I=innen(b,{decke:'#8d877d'}),K=b.zeit(12,'und')-.05,U=b.zeit(12,'schlapp')-.10;b.umgebung('nacht',{staerke:.30});b.look('klar',{farbtreu:.7,bloom:.35});b.licht({sonne:[2.4,2.0,3.4],farbe:'#ffd9a4',staerke:2.0,umgebung:.42,weite:2.4,ziel:[0,.4,0],weich:5,kante:.4,kantenfarbe:'#9fbcff'});b.aufheller(.35,'#ffe8cf');b.sonne.shadow.normalBias=.06;
  const wa=b.punkt([.2,.95,1.0],'#ffc987',2.6,3.2),ka=b.punkt([-1.1,.55,.75],'#6fa8ff',0,3.2),kh=b.punkt([1.0,.5,-.9],'#6f9bff',.9,2.6),au=b.netz(new T.SphereGeometry(6,24,16),new T.MeshBasicMaterial({color:'#101c38',side:T.BackSide,fog:false}));au.castShadow=au.receiveShadow=false;const ph=teilWeg([[0,1],[K,1],[K+.9,.35],[U+.3,.16],[9,.16]]);
  // Kälte: bläuliche Schwaden ziehen links durch die Schlitze herein und legen sich um die Batterie
  b.teilchen(46,'ballen',(i,t)=>{const s0=K-.15+1.5*zufall(i,1),u=(t-s0)/1.7;if(u<0||u>1)return null;const y=.20+.55*zufall(i,2),z=-.55+(zufall(i,2)>.62?1.3:.62)*zufall(i,3);return{p:[lerp(-1.75,.95+.3*zufall(i,4),u**.8),y+.10*sin(u*5+i)-.10*u,z+.12*sin(u*4+i*2)],s:.13+.26*u+.06*zufall(i,5),a:.11*sin(PI*u)**.8,c:zufall(i,6)>.5?[.36,.60,.92]:[.68,.83,1]}});
  return t=>{const k=s1(t,K+.05,K+.95),pe=kf(t,[[0,.392],[K,.386],[K+.4,.370],[U,.318],[U+.35,.228],[4,.222]]);const bl=blitz(t,[U+.16]);I.fuellung(t,pe,ph(t),k);I.led(bl*.8);I.oeffne(clamp((t-.10)/.55));I.piezo.position.set(-.90+.010*sin(t*190)*bl,.40,-.62+.010*cos(t*170)*bl);wa.intensity=1.9*(1-.88*k);ka.intensity=1.9*k;b.sonne.color.set('#ffd9a4').lerp(new T.Color('#8fb4ff'),k);b.sonne.intensity=lerp(1.35,.62,k);
    kamBahn(b,t,[[0,[.42,.72,3.15],[-.02,.44,.2],50],[.62,[.18,.72,2.72],[-.03,.30,.2],50],[K,[.08,.70,2.52],[-.04,.27,.2],50],[U,[-.08,.66,2.30],[-.05,.27,.2],50],[4,[-.10,.66,2.24],[-.05,.28,.2],50]],{schuettel:.003*bl});b.fokus(V(-.1,.4,.38),{blende:.16})}});
const knapp=inneres('knapp',{satz:13},b=>{const I=innen(b),J=b.zeit(13,'knapp')-.12,m=er(),L=leiter(b);b.umgebung('wohnung',{staerke:.6});b.look('klar',{farbtreu:.7,bloom:.32});b.licht({sonne:[2.9,1.7,2.0],farbe:'#ffd08a',staerke:3.4,umgebung:.55,weite:2.6,ziel:[0,.35,0],weich:4,kante:.5,kantenfarbe:'#ffe9c8'});b.aufheller(.42,'#ffeccf');b.sonne.shadow.normalBias=.06;b.punkt([.3,.95,1.05],'#ffd9a0',2.0,3.2);
  const au=b.netz(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:'#f1ddb8',side:T.BackSide,fog:false}));au.castShadow=au.receiveShadow=false;const ph=teilWeg([[0,.30],[J-.6,.55],[J+.2,1],[9,1]]);
  for(let i=0;i<4;i++)b.strahl([1.55,.80+.02*i,1.05-.42*i],[-.75+.1*i,.10,.55-.42*i],{r1:.045,r2:.10,farbe:'#ffdf9e',staerke:.55});b.staub({mitte:[0,.55,.5],groesse:[2,.8,1.2],n:70,hell:.9});
  // Blick hinunter: das Schlafzimmer liegt tief unter den Schlitzen
  const G=new T.Group();b.add(G);const F0=[.02,-2.35,-5.05];const bo=b.netz(new T.PlaneGeometry(9,9),b.stoff('dielen',{meter:true,farbe:'#b98350'}),[0,F0[1],-3.5],[-PI/2,0,0]),te=b.netz(new T.BoxGeometry(2.6,.02,1.7),b.stoff('teppich',{meter:true,farbe:'#8f3f34'}),[F0[0]+.1,F0[1]+.01,F0[2]+.1]);b.netz(new T.BoxGeometry(2.3,.021,1.4),b.stoff('teppich',{meter:true,farbe:'#c9a66a'}),[F0[0]+.1,F0[1]+.011,F0[2]+.1]);b.netz(new T.BoxGeometry(2.1,.022,1.2),b.stoff('teppich',{meter:true,farbe:'#8f3f34'}),[F0[0]+.1,F0[1]+.012,F0[2]+.1]);{const zw=F0[2]-1.55,y=F0[1];b.netz(new T.PlaneGeometry(9,3.4),b.stoff('putz',{meter:true,farbe:'#4f7a72'}),[0,y+1.7,zw]);b.netz(new T.BoxGeometry(9,.95,.03),b.stoff('putz',{meter:true,farbe:'#eadfc6'}),[0,y+.475,zw+.02]);b.netz(new T.BoxGeometry(9,.05,.06),b.mat('#f3ecdc',{rau:.5}),[0,y+.97,zw+.03]);b.netz(new T.BoxGeometry(9,.12,.05),b.mat('#f3ecdc',{rau:.5}),[0,y+.06,zw+.04]);for(const [x,f] of [[-.75,'#d98a4a'],[.62,'#6f94a8']]){b.quader(.46,.62,.03,b.mat('#6b4a2c',{rau:.5}),[x,y+1.62,zw+.03],null,{r:.006});b.quader(.38,.54,.012,b.mat('#f2e8d2',{rau:.7}),[x,y+1.62,zw+.045],null,{r:.002});b.zylinder(.09,.006,b.mat(f,{rau:.8}),[x,y+1.66,zw+.053],[PI/2,0,0])}}b.add(m);L.position.set(F0[0]+.62,F0[1]+.02,F0[2]+.05);L.rotation.y=-.5;L.setze(1);b.punkt([F0[0]+.2,F0[1]+2.6,F0[2]+1.3],'#ffe9cf',7,6);
  return t=>{const pe=kf(t,[[0,.225],[J-.5,.250],[J+.25,.368],[J+.6,.384],[4,.388]]);I.fuellung(t,pe,ph(t),1-s1(t,.1,J+.2));I.led(0);
    const CU=.98,z=s1(t,.34,.58),zu=z-.75*s1(t,.74,.94);m.position.set(F0[0]-.10,F0[1]+.02,F0[2]);m.rotation.y=.12;m.pose({beugen:-.06,neigen:.05*z,atem:sin(t*2),tief:.01});for(const [n,s] of [['l',1],['r',-1]]){m.fuss(n,m._p(s*.12,0,s*.02),{});const h=m._p(s*lerp(.27,.44,z),lerp(.86,1.16,z)+.03*zu,lerp(.08,.24,z));m.hand(n,h,{finger:m._r_(s*lerp(.1,.85,z),lerp(-1,.10,z),lerp(.1,.5,z)),flaeche:m._r_(-s*(1-z),z,0),ellbogen:m._r_(s*.7,-.9,-.6)});m.finger(n,.2,{spreiz:.4*z});m.k['sb_'+n].rotation.z+=s*.22*zu;m.k['sb_'+n].updateMatrixWorld(true)}
    m.schau(V(0,.6,.4),.9);m.mimikFolge(t,[[0,'ratlos',1]],{kopf:false});
    if(t<CU){kamBahn(b,t,[[0,[.02,.605,-.93],[.02,.10,-3.0],50],[CU,[.02,.630,-1.12],[.02,-.10,-3.0],46]]);b.fokus(m.kopf,{blende:.10})}else{kamBahn(b,t,[[CU,[-.20,.80,2.62],[-.02,.29,.2],50],[J+.3,[-.06,.70,2.30],[-.05,.28,.2],50],[4,[-.04,.68,2.18],[-.06,.28,.2],49]]);b.fokus(V(-.1,.4,.38),{blende:.16})}}});

// ---------- 11: Auf der Leiter drückt der Daumen die Lade zu, Prüfton; Schnitt: Licht aus, er sinkt ins Kissen
const neu={name:'neue-batterie',ab:{satz:14},bau(b){const r=wohnung(b),m=er(),f=sie(),B=bettzeug(b,{frau:false}),TI=tischchen(b,{an:1,z:['03','07'],licht:3.4}),L=leiter(b,{fest:true}),LW=PI/2+.30,ZG=.054,M1=melder(b,MELDER,{licht:.22,led:PI+.75,lade:LW,glut:.07,zug:ZG}),C=b.zeit(14,'Licht')-.06,A=b.zeit(14,'aus'),E=b.zeit(14,'endlich');b.add(m);b.add(f);
  const o1=b.punkt([-.15,1.9,-.95],'#ffd9a8',2.6,3.2),o2=b.punkt([-.75,1.35,-1.1],'#cfdcff',0,2.0);const ZU=.76;
  return t=>{TI.u.setze('03','07');if(t<C){f.visible=L.visible=true;TI.l.setze(1);o1.position.set(-.35,1.75,-.95);o1.intensity=2.4;o2.intensity=0;L.position.set(-.31,0,.30);L.rotation.y=PI/2;L.setze(1);const st=L.localToWorld(L.stufe(2)),offen=1-s1(t,ZU-.20,ZU),hin=s1(t,.05,.45);
      m.position.set(st.x+.03,st.y,.30);m.rotation.y=PI+.62;m.updateMatrixWorld(true);m.pose({beugen:.02,drehen:-.06,neigen:0,tief:.01,atem:sin(t*2.3),kopf:[0,0,0]});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,V(st.x+.02,st.y,.30-s*.105),{drehung:-.4});
      const LD=V(sin(LW),0,cos(LW)),FR=V(MELDER[0],2.475-.002,MELDER[2]).add(V(0,0,0)).addScaledVector(LD,.0655+ZG*offen);M1.setze(blitz(t,[ZU+.30])*1,offen);
      // rechte Hand: Daumen drückt auf die Lade; linke stützt den Melder von der anderen Seite
      kuppe(m,'r',FR.clone().addScaledVector(LD,.012+.05*(1-hin)),{finger:V(-.35,.22,-1),flaeche:LD.clone().multiplyScalar(-1).add(V(0,.15,0)),ellbogen:V(1,-.55,.35)},{zei:.7,mit:.8,rin:.85,kle:.9,dau:.0},'dau');
      flach(m,'l',L.localToWorld(V(-.10,L.L*cos(.245)+.030,.01)),{finger:V(-.8,-.1,-.5),flaeche:V(0,-1,0),ellbogen:V(-.9,-.5,.5)},.25,{dau:.2},.09,.016);
      m.schau(FR,.75);m.mimikFolge(t,[[0,'konzentriert',1],[ZU+.34,'freude',.9,.25]],{kopf:false});
      f.position.set(-.94,0,.42);f.rotation.y=PI/2-.12;f.pose({beugen:.16,tief:.03,atem:sin(t*1.9)});for(const [n,s] of [['l',1],['r',-1]])f.fuss(n,f._p(s*.12,0,s*-.08),{});const y1=1.10;for(const [n,s] of [['l',-1],['r',1]]){const w=.245,q=L.localToWorld(V(-s*.232,1.12,-(L.L*cos(w)-1.12)*Math.tan(w)-.018));faust(f,n,q,{finger:V(1,.1,-s*-.25),flaeche:V(.2,0,-s*-1*-1),ellbogen:V(-.4,-.9,s*.6)},.62,.068,.02,.2)}f.schau(m.k.kopf.getWorldPosition(V()),.75);f.mimikFolge(t,[[0,'besorgt',.7],[ZU+.36,'schmunzeln',1,.25]],{kopf:false});
      B.D.setze([{a:[.3,.44,-1.2],b:[.6,.44,-.7],ra:.14,rb:.12}],{er:-.78,sie:-1.05,wulst:.9,t:0});B.k1.setze(.4,.04,.12);B.k2.setze(.4,0,.12);
      kamBahn(b,t,[[0,[-1.30,1.45,-1.85],[-.42,1.50,.30],62],[.34,[-1.22,1.50,-1.72],[-.40,1.56,.30],60],[.3401,[-.62,2.20,-.86],[-.165,2.322,.05],33.5],[C,[-.58,2.22,-.78],[-.15,2.325,.06],33]]);b.fokus(FR,{blende:.10})}
    else{f.visible=true;L.visible=false;TI.u.position.set(-.995,.50,-2.045);TI.u.rotation.y=.12;const an=t<A+.02?1:0,k=lerp(1,0,clamp((t-A-.02)/.05)),si=s1(t,A+.16,A+.95),a=lerp(.52,1,si);TI.l.setze(k,an?s1(t,A-.10,A):0);o1.position.set(-.80,1.35,-1.05);o1.intensity=1.3*k;o2.intensity=lerp(.5,.95,1-k);M1.setze(0,0);
      const gr=1-s1(t,A+.10,A+.42);imBett(m,t,{x:EX-.20*gr,z:EZ-.13*gr,a,rund:lerp(.30,.22,si),neigen:.50*gr,drehen:.10*gr,atem:sin(t*lerp(2,1.4,si)),kopf:[lerp(.12,.24,si),0,0]});B.f=null;imBett(f,t,{x:SX,z:SZ,a:1,rund:.20,atem:sin(t*1.45),kopf:[.10,.42,.10]});
      const KM=kapseln(m,lerp(a,1,s1(si,.25,.65))),hb=.03*s1(si,.3,.65)*(1-s1(si,.88,1));for(const c of KM.slice(-5)){c.a[1]+=hb;c.b[1]+=hb}B.D.setze([...KM,...kapseln(f,1)],{er:kante(lerp(.45,1,si**3)),sie:-1.28,wulst:.7*(1-si),t});B.k1.setze(si,.04,.12);B.k2.setze(1,0,.12);
      const ta=TI.l.taste();if(gr>.02){const op={finger:V(-.62,-.12,-.78),flaeche:V(.1,-1,.1),ellbogen:V(-.5,-.5,.9)};if(gr>.98)kuppe(m,'r',ta.clone().add(V(0,0,.004)),op,{zei:.05});else{const y=B.D.oben(EX-.15,EZ-.10),z1=V(EX-.15,y+.05,EZ-.02);m.hand('r',ta.clone().add(V(.10,.03,.14)).lerp(z1,1-gr),{finger:V(lerp(.5,-.62,gr),-.12,lerp(.7,-.78,gr)),flaeche:V(.1,-1,.1),ellbogen:V(-.8,-.2,.5)});m.finger('r',.4)}}else nachtHand(m,B.D,'r',EX-.14,EZ-.10,.3);nachtHand(m,B.D,'l',EX+lerp(.17,.12,si)-.14*gr,EZ+lerp(.05,-.06,si)-.06*gr,.3);
      const at=sin(t*1.45),y1=B.D.oben(SX-.02,-1.19);flach(f,'l',V(SX+.02,y1+.016+.004*at,-1.20),{finger:V(-1,-.05,.25),flaeche:V(0,-1,0),ellbogen:V(1,.05,.3)},.16);const y2=B.D.oben(SX-.15,-1.06);flach(f,'r',V(SX-.13,y2+.016+.002*at,-1.08),{finger:V(.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(-1,.05,-.2)},.18);f.mimikFolge(t,[[0,'schlafen',1]],{kopf:false,regler:{mouthSmileLeft:.35,mouthSmileRight:.35}});
      m.schauFolge(t,[[0,ta,.7],[A+.12,V(EX+.1,2.6,-1.0),.5,.5]]);m.mimikFolge(t,[[0,'schmunzeln',1],[A+.45,'schlafen',1,.45]],{kopf:false,regler:{mouthSmileLeft:.55,mouthSmileRight:.55}});
      kamBahn(b,t,[[C,[-1.02,1.40,-.12],[-.84,.74,-1.75],52],[A+.12,[-1.01,1.40,-.14],[-.83,.74,-1.75],52],[A+.55,[-.80,1.42,-.40],[-.55,.74,-1.70],48],[A+1.0,[-.62,1.44,-.66],[-.41,.62,-1.70],41],[3.4,[-.58,1.42,-.74],[-.40,.62,-1.70],38]]);b.fokus(m.kopf,{blende:.2})}}}};

// ---------- 12: Piep aus dem Flur. Sitzt sofort wieder, Schwenk zur Tür, zurück: Bild wie am Anfang
const einer={name:'noch-einer',ab:{satz:15},bau(b){const r=wohnung(b),m=er(),B=bettzeug(b),TI=tischchen(b,{z:['03','07']}),S=sucher(b),M2=melder(b,MELDER2,{licht:.55,led:-2.5,glut:.26});b.add(m);const P=.07,FL=b.zeit(16,'Flur')-.04,ZU=FL+.86;
  const gesicht=b.punkt([-.30,1.75,-.25],'#cfdcff',1.3,2.2),ihr=b.punkt([.30,1.35,-1.15],'#d8dcf4',.75,1.6),rot=b.punkt([.45,2.25,2.65],'#ff2410',0,4.2),rein=b.punkt([-.30,1.55,1.75],'#ff2a14',0,3.0),mond=b.punkt([.05,1.75,2.55],'#9fb8ff',1.0,2.4);
  return t=>{TI.u.setze('03','07');const D=b.dauer,hoch=feder3(t,P+.10,.26,.09),a=clamp(1-.91*hoch,0,1),zuck=exp(-(((t-P-.05)/.05)**2)),rt=t-D;/* rt: Zeit bis zum ersten Bild, damit alles nahtlos anschließt */const al=s1(t,P,P+.05),zit=.004*sin(rt*47)*al;
    imBett(m,t,{x:EX,z:EZ,a,rund:lerp(-.02,.22,clamp(a)),atem:sin(rt*6.5)*al,kopf:[lerp(-.20,.14,clamp(a))-.10*zuck,.02+zit,.02*sin(rt*2)],hoch:.012*zuck,drehen:.03*sin(rt*1.1)});
    const kap=[...kapseln(m,a),...B.frauTick(rt)];B.D.setze(kap,{er:kante(t<P?a:a**4),sie:-1.28,wulst:clamp(1.1-a*1.1),t:rt});B.k1.setze(clamp(a)**2*(a>.6?1:.0+a),.04,.12);B.k2.setze(1,0,.12);B.frauArm(rt);
    const q=clamp(a);nachtHand(m,B.D,'l',EX+lerp(.235,.12,q),EZ+lerp(.27,-.06,q),lerp(.72,.3,q));nachtHand(m,B.D,'r',EX-lerp(.235,.14,q),EZ+lerp(.24,-.10,q),lerp(.72,.3,q));gesicht.intensity=lerp(1,.6,clamp(a))*1.3;
    const T1=[-.52,1.08,1.18],ZT=[.44,2.18,2.78];const c=kamBahn(b,t,[[0,FELD,[-.21,.84,-1.43],49],[P+.12,FELD,[-.21,.84,-1.43],49],[P+.42,FELD,[-.25,1.20,-1.22],48],[FL-.10,FELD,[-.25,1.20,-1.22],48],[FL+.10,[-.45,1.5,.55],[1.6,1.3,.9],52],[FL+.26,T1,[.36,2.16,2.78],45],[ZU-.12,[-.50,1.10,1.24],[.37,2.20,2.78],43],[ZU+.06,[-.45,1.5,.50],[1.6,1.3,.5],52],[ZU+.24,FELD,[-.25,1.20,-1.22],48],[D,FELD,[-.25,1.20,-1.22],49]]);
    m.schauFolge(t,[[0,V(-.42,2.9,-1.0),.4],[P+.08,V(-.25,3.1,1.7),.82,.1]]);m.mimikFolge(t,[[0,'schlafen',1],[P+.04,'schock',1.05,.07]],{kopf:false,regler:{eyeWide:.35*al,browInnerUp:.3*al,jawOpen:-.18*al}});
    const bl=blitz(t,[P,FL+.30,FL+.62,D-.62]);M2.setze(bl*.55);rot.intensity=1.3*bl;rein.intensity=.8*bl;mond.intensity=.6;const S0=1-s1(t,FL-.08,FL+.0)+s1(t,ZU+.18,ZU+.26);S(rt,m.k.kopf.getWorldPosition(V()).add(V(0,.07,.03)),{alarm:clamp(al),k:clamp(S0)});const T_=t>FL+.1&&t<ZU;b.fokus(T_?V(...MELDER2):m.kopf,{blende:T_?.1:.25})}}};

export const FILM=[drei,horcht,kuehl,rutscht,wartet,aufloesung,morgen,weg,wieder,batterie,knapp,neu,einer];

// ---------- Ton: jedes Geräusch liegt mit seinem Höhepunkt auf dem Bild
const SPITZ={'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-erschrecken_mann_3':.10,'alltag-einatmen_nase':1.54,'effekt-skid':.5,'neu-klaps_stoff':.05,'horror-vorhang_1':.4,'alltag-seufzer_mann':.28,'mensch-aufatmen_mann':.26,'mensch-schnauben_wut':.20,'mensch-schnauben_wut_2':.26,'mensch-schnauben_wut_3':.16,'mensch-schluck_tasse':.66,'alltag-diele_knarrt':.7,'alltag-klick_trocken':.16,'alltag-schloss_klick':.2,'horror-lichtschalter_1':.02,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-wisch_schnell':.2,'effekt-metal':.24,'mensch-lachen_leise_mann_2':.76,'alltag-stuhl_knarrt':.54,'horror-holz_frost_1':4.26,'alltag-schritte_teppich_2':1.22,'effekt-snore':2.04,'neu-melder_piep':0,'neu-melder_pruefton':0.01,'neu-leiter_klappert':0.26,'neu-socken_rutschen':0.05,'neu-heizung_knackt':0.07};
const k=(i,klang,t,vol,o={})=>{const {versatz=0,...ab}=FILM[i].ab;return{klang,ab,versatz:+Math.max(versatz-(i?.06:.187)+t-(SPITZ[klang]||0)/(o.tempo||1),i?-99:-.187).toFixed(3),vol,...o}};
const Z=[.06,4.808,6.12,8.04,10.547,13.994,16.634,19.16,20.6,24.667,27.88,30.67,33.96];// nur Anhalt: Satzbeginn je Szene
const am=(i,film,klang,vol,o)=>k(i,klang,film-(i?Z[i]-.06:0),vol,o);// film = Sekunde im ganzen Film
const TON=[
  // Raumklang, weich ineinander
  {klang:'alltag-amb_wohnung',ab:{satz:0},versatz:-.14,bis:{satz:7},schleife:true,vol:.55,rein:.05,raus:.4},
  {klang:'neu-kuehlschrank_brummt',ab:{satz:1,wort:'am',nr:1},versatz:-.10,bis:{satz:3},schleife:true,vol:.55,rein:.12,raus:.25},
  {klang:'raum-voegel_garten',ab:{satz:7},versatz:-.10,bis:{satz:8,wort:'weg'},schleife:true,vol:.55,rein:.15,raus:.45},
  {klang:'raum-grillen_nacht',ab:{satz:8,wort:'weg'},versatz:-.10,bis:{satz:12},schleife:true,vol:.42,rein:.35,raus:.4},
  {klang:'effekt-summen',ab:{satz:12},versatz:-.05,bis:{satz:13},schleife:true,vol:.26,rein:.15,raus:.3},
  {klang:'effekt-wind',ab:{satz:12,wort:'und'},versatz:-.10,bis:{satz:13},schleife:true,vol:.34,rein:.45,raus:.3},
  {klang:'raum-voegel_garten',ab:{satz:13},versatz:-.06,bis:{satz:14},schleife:true,vol:.45,rein:.25,raus:.25},
  {klang:'alltag-amb_wohnung',ab:{satz:14},versatz:-.06,schleife:true,vol:.55,rein:.15,raus:.3},
  // 0 Bett
  k(0,'mensch-erschrecken_mann_2',.01,.21),am(0,1.95,'alltag-stoff_wolle',.34),am(0,2.72,'alltag-seufzer_mann',.26),am(0,3.72,'neu-melder_piep',.66),am(0,3.86,'mensch-erschrecken_mann',.53),am(0,3.95,'alltag-stoff_jacke',.53),
  // 1 Wecker
  {klang:'alltag-uhr_tickt',ab:{satz:1},versatz:-.05,bis:{satz:1,wort:'am',nr:1},schleife:true,vol:.95,rein:.02,raus:.08},am(1,5.45,'alltag-ablegen_leicht',.15),
  // 2 Kühlschrank, Piep, herum
  am(2,6.18,'alltag-ablegen_weich',.28),am(2,7.42,'neu-melder_piep',.39),am(2,7.52,'mensch-erschrecken_mann_3',.37),am(2,7.92,'effekt-whoosh_sanft',.28),
  // 3 Flur
  am(3,8.16,'horror-schritt_holz_2',.26),am(3,8.38,'horror-schritt_holz_3',.28),am(3,8.60,'horror-schritt_holz_4',.30),am(3,8.95,'neu-socken_rutschen',.50),am(3,9.24,'neu-klaps_stoff',.56),am(3,9.75,'mensch-aufatmen_mann',.28),
  // 4 drei feste Bilder
  {klang:'alltag-uhr_tickt',ab:{satz:4},versatz:-.05,bis:{satz:4,wort:'bis'},schleife:true,vol:.7,rein:.03,raus:.05,tempo:.85},am(4,11.02,'alltag-klick_trocken',.37),am(4,11.30,'neu-klaps_stoff',.15),am(4,11.68,'neu-klaps_stoff',.15),am(4,12.06,'neu-klaps_stoff',.12),am(4,12.32,'horror-vorhang_1',.50),am(4,13.05,'neu-melder_piep',.28),am(4,13.52,'neu-klaps_stoff',.22),am(4,13.62,'alltag-seufzer_mann',.46),
  // 5 Auflösung
  am(5,14.12,'neu-melder_piep',.63),am(5,15.20,'alltag-einatmen_nase',.37),am(5,15.34,'effekt-whoosh_sanft',.25),
  // 6 Morgen
  am(6,16.66,'alltag-klick_trocken',.28),am(6,17.2,'neu-leiter_klappert',.46),am(6,17.69,'effekt-metal',.19),am(6,17.62,'alltag-stoff_jacke_2',.14),am(6,17.85,'mensch-schluck_tasse',.31),
  // 7 Leiter weg
  am(7,19.32,'horror-schritt_holz_2',.25),am(7,19.62,'neu-leiter_klappert',.37),am(7,20.15,'mensch-schnauben_wut',.37),am(7,20.05,'effekt-whoosh_sanft',.22),
  // 8 nächste Nacht
  am(8,21.55,'alltag-klick_trocken',.46),am(8,22.41,'neu-melder_piep',.66),am(8,22.95,'mensch-schnauben_wut_2',.46),am(8,23.32,'alltag-stoff_jacke_3',.46),am(8,23.72,'effekt-wisch_schnell',.22),am(8,23.95,'neu-melder_piep',.15,{tempo:1}),
  // 9 im Melder
  am(9,24.85,'effekt-whoosh2',.25),am(9,27.24,'neu-melder_piep',.70,{tempo:.8}),
  // 10 Morgensonne
  am(10,28.02,'neu-heizung_knackt',.37),am(10,28.38,'mensch-schnauben_wut_3',.24),am(10,28.80,'effekt-whoosh_sanft',.22),am(10,29.55,'neu-heizung_knackt',.25),
  // 11 neue Batterie, Licht aus
  am(11,30.74,'alltag-diele_knarrt',.19),am(11,31.39,'alltag-schloss_klick',.59),am(11,31.67,'neu-melder_pruefton',.56),am(11,32.20,'horror-lichtschalter_1',.59),am(11,32.75,'alltag-stoff_wolle',.37),am(11,33.15,'mensch-aufatmen_mann',.46),
  // 12 noch einer
  am(12,33.98,'neu-melder_piep',.43),am(12,34.12,'mensch-erschrecken_mann',.50),am(12,34.2,'alltag-stoff_jacke',.50),am(12,34.99,'effekt-wisch_schnell',.25),am(12,35.26,'neu-melder_piep',.29),am(12,35.88,'effekt-wisch_schnell',.25),am(12,36.42,'mensch-lachen_leise_mann_2',.37)];
export default {stimmung:'lustig',musik:'musik-verspielt_1',szenen:FILM,ton:TON};
