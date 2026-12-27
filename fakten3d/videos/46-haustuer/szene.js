import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein} from 'fakten3d';
import {haus,labor,PULT,TUER,SCHILD,ST,UNTEN,stufeY,BADT} from './haus.js';
import {maja,nachbarin,teilnehmerin,forscherin,kneif,faust,schluessel,SPITZE,zitrone,beutel,haengen,arm,faeden,TUERZIELE,schnell,schlaefe,blasenuhr,zitronenbahn,giesskanne,fotos,PI,s1} from './teile.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs;
const STAND={x:.0,z:.50,r:2.28};// Stelle vor der Tür, Körper zum Schloss gedreht
const SCHLOSS=V(TUER.schloss[0],TUER.schloss[1]+.004,.036);
const kamBahn=(b,t,K,o={})=>{const k=kf(t,K.map(([z,p,q,f])=>[z,[...p,...q,f]]));b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,...o});b.cam.updateMatrixWorld(true);return k.slice(0,3)};
// Maja in Not: Knie zusammen, tief, Zittern. tanz = Trippeln, f = Schritte je Sekunde
function not(m,t,{k=1,tanz=0,beugen=.2,drehen=0,tief=.10,kopf=[0,0,0],f=2.6,breit=0}={}){const w=sin(t*2*PI*f),sp=abs(cos(t*2*PI*f)),z=sin(t*2*PI*7.3)*.005*k;
  m.pose({beugen:beugen+.02*sin(t*5.1)*k+.03*tanz*sp,drehen:drehen+.12*tanz*w,neigen:.05*sin(t*3.3)*k+.08*tanz*w,tief:tief*k+.018*sin(t*2*PI*1.55)*k-.02*tanz*sp,atem:sin(t*9),kopf:[kopf[0],kopf[1],kopf[2]+.03*sin(t*4.1)],becken:[.05*k,.18*tanz*w,.08*tanz*w+.03*sin(t*3.1)*k],versatz:[z+.040*tanz*w+.012*sin(t*3.3)*k,0,0]});
  for(const [n,s] of [['l',1],['r',-1]]){const h=tanz*Math.max(0,s*w)**.8*.12;m.fuss(n,m._p(s*(.080+breit),h,s*.03+.03*h),{knie:m._r_(-s*(.44-.20*tanz),.05,1),drehung:-.14,spitze:.42*Math.min(1,h/.06)})}}
// Schlüssel zwischen Daumen und Zeigefinger der rechten Hand, Spitze zeigt zum Schloss (-z)
function schluesselHand(m,key,spitze,{roll=0,ellbogen}={}){const K=spitze.clone().add(V(0,0,SPITZE)),r=roll;
  kneif(m,'r',K.clone().add(V(0,-.004,.010)),{finger:V(-.42+.5*r,.05-.4*r,-1),flaeche:V(-1,-.30-r,.30),ellbogen:ellbogen||m._r_(-.9,-.75,-.25)},{f:.9,zei:.62,mit:.80,rin:.9,kle:.95,dau:.6});key.position.copy(K);key.rotation.set(0,0,roll);key.an.rotation.set(0,0,-roll)}
// linker Unterarm waagrecht vor dem Bauch, Beutel hängt daran
function beutelArm(m,bt,t,{p=[.25,1.0,.31],pendel=0,quer=0,faustig=.8}={}){m.hand('l',m._p(...p),{finger:m._r_(-.35,.18,1),flaeche:m._r_(-1,0,.1),ellbogen:m._r_(1,-.55,-.6)});m.finger('l',faustig,{dau:.55});haengen(m,bt,'l',.60,{pendel,quer})}
const PANIK={eyeWide:.35,mouthStretch:.25,browInnerUp:.2};
const GRIMASSE={eyeWide:.9,browInnerUp:.55,mouthStretch:.35,eyeBlink:-.2,eyeSquint:-.45,browDown:-.6};
const ZIEL=TUERZIELE();
const faedenTuer=(F,m,t,ab,o={})=>{const S=schlaefe(m,'l');ZIEL.forEach((z,i)=>{const s=schnell(t,ab+i*.04);F.setze(i,S.clone().add(V(0,(1-i)*.010,0)),z,t,{...s,bogen:i===2?-.04:.05,...o})})};

const alarm={name:'alarm',ab:{satz:0},bau(b){const h=haus(b),m=maja(),key=schluessel(b),bt=beutel(b,{zitronen:3}),F=faeden(b,3);b.add(m);b.look('klar',{farbtreu:.7,bloom:.3});const D=b.zeit(0,'dringend'),K=b.zeit(0,'Klo');
  return t=>{m.position.set(STAND.x,0,STAND.z);m.rotation.y=STAND.r;h.vorhang(t,.1);
    not(m,t,{beugen:.42+.05*sin(t*2.6),tief:.15});beutelArm(m,bt,t,{pendel:.05*sin(t*8.1),quer:.06*sin(t*6.7)});
    const st=.075+.022*sin(t*7);schluesselHand(m,key,SCHLOSS.clone().add(V(-.012+.006*sin(t*43),.085+.008*sin(t*37+1),st)));
    const c=kamBahn(b,t,[[0,[1.08,1.32,.50],[.215,1.19,.235],49],[D-.75,[1.02,1.31,.49],[.205,1.185,.235],46],[D-.08,[1.10,.56,.98],[.05,.30,.40],44],[K-.22,[1.06,.48,1.0],[.05,.25,.41],42],[K+.14,[.98,1.30,.46],[.18,1.205,.24],46],[3.4,[.94,1.29,.45],[.175,1.205,.24],44]]);
    const zu=kf(t,[[0,.05],[.45,.05],[.62,.62],[1.0,.62],[1.15,.35],[K,.5],[K+.16,.02]]);m.schau(V(...c).lerp(SCHLOSS,zu),.82);
    m.mimikFolge(t,[[0,'panik',1],[.55,'luft_anhalten',.8,.15],[1.0,'panik',1,.15],[K,'panik',1.05,.12]],{kopf:false,regler:GRIMASSE});
    faedenTuer(F,m,t+1,1);ZIEL.forEach((z,i)=>F.setze(i,schlaefe(m,'l').add(V(0,(1-i)*.01,0)),z,t,{da:1,amp:.010+.05*Math.exp(-t*5)+.02*Math.exp(-abs(t-K)*8),bogen:i===2?-.04:.05}));
    b.fokus(t>D-.4&&t<K-.05?V(.05,.35,.4):m.kopf,{blende:.35})}}};

const tanz={name:'tanz',ab:{satz:1},bau(b){const h=haus(b),m=maja(),key=schluessel(b),bt=beutel(b,{zitronen:3});b.add(m);b.look('klar',{farbtreu:.7,bloom:.3});
  return t=>{m.position.set(STAND.x,0,STAND.z);m.rotation.y=STAND.r-.30;h.vorhang(t,.1);const w=sin(t*2*PI*2.7);
    not(m,t,{tanz:1,beugen:.24,tief:.09,f:2.7,drehen:.16});beutelArm(m,bt,t,{p:[.27,1.06+.02*abs(w),.29],pendel:.16*sin(t*2*PI*2.7-.9),quer:.08*sin(t*2*PI*1.35)});
    schluesselHand(m,key,SCHLOSS.clone().add(V(-.02+.012*sin(t*31),.03+.018*sin(t*23),.075+.02*w)));
    const c=kamBahn(b,t,[[0,[1.05,.26,1.45],[.02,.20,.44],40],[.50,[1.12,.34,1.5],[.02,.24,.44],40],[1.05,[1.55,1.05,1.75],[.08,.86,.35],46],[2,[1.42,1.1,1.62],[.08,.92,.35],45]]);
    m.schau(V(...c).lerp(SCHLOSS,t<1.15?.9:.25),.8);m.mimik('panik',.95,{t,kopf:false,regler:GRIMASSE});b.fokus(t<.6?V(0,.12,.46):m.kopf,{blende:.3})}}};

const klemmt={name:'klemmt',ab:{satz:1,wort:'Schlüssel',versatz:-.22},bau(b){const h=haus(b),m=maja(),key=schluessel(b),bt=beutel(b,{zitronen:3}),zf=zitrone(b);b.add(m);b.look('klar',{farbtreu:.7,bloom:.3});const Kl=b.zeit(1,'klemmt'),fall=Kl+.34;
  return t=>{m.position.set(STAND.x,0,STAND.z);m.rotation.y=STAND.r;h.vorhang(t,.1);
    // Ruckeln: dreht an, prallt am Widerstand ab
    const an=s1(t,.16,.30),ru=t<Kl-.05?0:sin((t-Kl)*2*PI*5.2),roll=an*(.10+.20*Math.max(0,ru))*(t>.4?1:0),zug=t>Kl?.010*Math.max(0,-ru):0;
    not(m,t,{beugen:.42+.05*(ru>0?ru:0),tief:.15,drehen:.05*ru});const kipp=s1(t,fall-.30,fall);beutelArm(m,bt,t,{p:[.24,.98+.03*ru,.33],pendel:.10*ru+.22*kipp,quer:.05*ru});
    schluesselHand(m,key,SCHLOSS.clone().add(V(0,lerp(.02,0,an),lerp(.06,-.030,an)+zug)),{roll});
    // Zitrone rutscht über den Rand und fällt (freier Fall)
    bt.updateMatrixWorld(true);const z=bt.zitronen[1],p0=bt.localToWorld(V(.048,-.196,.050)),p1=bt.localToWorld(V(.062,-.182,.122));z.visible=t<fall-.26;zf.visible=!z.visible;
    if(t<fall){const u=s1(t,fall-.26,fall);zf.position.copy(p0).lerp(p1,u);zf.position.y+=.012*sin(PI*u);zf.rotation.set(1.2+u*2.5,.4,1.1)}else{const q=t-fall;zf.position.copy(p1).add(V(.12*q,-.15*q-4.905*q*q,.62*q));zf.rotation.set(3.7+q*9,.4,1.1)}
    const c=kamBahn(b,t,[[0,[.80,1.16,.17],[.29,1.05,.085],36],[Kl+.05,[.78,1.15,.19],[.29,1.04,.085],36],[fall-.10,[.98,1.12,.52],[.20,.92,.24],44],[2,[1.0,1.0,.66],[.22,.72,.32],50]],{schuettel:.0015*abs(ru)});
    m.schau(SCHLOSS,.8);m.mimik('anstrengung',1,{t,kopf:false,regler:{eyeWide:.4}});b.fokus(t<fall-.2?SCHLOSS.clone().add(V(0,0,.05)):zf.position.clone(),{blende:.4})}}};

const huepft={name:'huepft',ab:{satz:1,wort:'eine',versatz:-.05},bau(b){const h=haus(b),m=maja(),bt=beutel(b),n=nachbarin(),kan=giesskanne(b),z=zitrone(b),B=zitronenbahn({x:-.70,y:.22,vx:-2.15,vy:.2,z:.70,vz:.10,halt:-4.02});b.add(m);b.add(n);b.look('klar',{farbtreu:.7,bloom:.3});const S=.88;
  return t=>{const a=B.an(t);z.position.copy(a.p);z.rotation.set(PI/2+.25*sin(t*3),0,-a.w,'ZYX');
    m.position.set(STAND.x,0,STAND.z);m.rotation.y=STAND.r;not(m,t,{tanz:1,f:2.7});m.hand('r',SCHLOSS.clone().add(V(0,0,.15)),{finger:V(-.3,0,-1)});m.finger('r',.9);beutelArm(m,bt,t,{pendel:.12*sin(t*15)});m.schau([.3,1,0],.7);
    // Nachbarin giesst am Fenster, schaut der Zitrone nach und dann hoch
    n.position.set(-4.42,UNTEN,.98);n.rotation.y=.42;const auf=s1(t,.74,1.02),hoch=s1(t,1.30,1.54);n.pose({beugen:.08+.16*auf*(1-hoch),drehen:.32*auf,tief:.02,atem:sin(t*2),kopf:[0,0,.10*hoch],becken:[0,.12*auf,0]});for(const [k,s] of [['l',1],['r',-1]])n.fuss(k,n._p(.12*s,0,s*.03));
    const G=n._p(-.25,1.08,.36);faust(n,'r',G,{finger:n._r_(.73,-.25,.68),flaeche:n._r_(.1,-1,-.1),ellbogen:n._r_(-1,-.6,-.3)},.92,.072,.03,.3);kan.position.copy(G);kan.rotation.set(lerp(.50,.0,auf),n.rotation.y-.75,0,'YXZ');
    n.hand('l',n._p(lerp(.25,.13,hoch),lerp(.92,1.12,hoch),lerp(.20,.27,hoch)),{finger:n._r_(-.5,lerp(-.8,.9,hoch),.5),flaeche:n._r_(-.5,0,-1),ellbogen:n._r_(1,-.8,-.3)});n.finger('l',.3);
    n.schau(hoch>0?a.p.clone().lerp(V(-.9,1.3,.8),hoch):auf>0?V(-4.9,-.4,1.4).lerp(a.p,auf):[-4.9,-.4,1.4],.85);n.mimikFolge(t,[[0,'zufrieden',.4],[.80,'ueberrascht',.9],[1.32,'verwirrt',1]],{kopf:false});
    if(t<S){const p=a.p;b.kamera([p.x-1.05,p.y*.55-.26,.36],[p.x+.25,p.y*.93-.04,.70],52,{t});b.fokus(z,{blende:.35})}
    else{kamBahn(b,t,[[S,[-2.15,-.32,.55],[-4.30,-.78,.88],50],[2,[-2.35,-.36,.55],[-4.35,-.68,.92],46]]);b.fokus(t<1.3?z:n.kopf,{blende:.2})}}}};

const ruhig={name:'ruhig',ab:{satz:2},bau(b){const h=haus(b),m=maja(),key=schluessel(b),bt=beutel(b,{zitronen:3}),U=blasenuhr(b);b.add(m);b.look('klar',{farbtreu:.62,bloom:.4});const R=b.zeit(2,'ruhig');const O={stufe:[ST.t,ST.h],tempo:1};
  return t=>{h.vorhang(t,.05);const q=t+.15,w=m.gestikWeg('treppe_steigen',q,O);m.rotation.y=PI/2;m.position.set(-2.52+w[0],-.952+w[1],.66);m.gestik('treppe_steigen',q,O);
    beutelArm(m,bt,t,{p:[.25,1.05+.015*sin(q*10.7),.28],pendel:.10*sin(q*5.34),quer:.06*sin(q*5.34+1)});
    // Schlüssel locker in der rechten Hand, sie lässt ihn im Takt wippen
    const K=m._p(-.27,1.00+.02*sin(q*10.7),.30);kneif(m,'r',K,{finger:m._r_(.25,-.10,1),flaeche:m._r_(.9,-.45,.1),ellbogen:m._r_(-.9,-.8,-.4)},{f:.75});key.position.copy(K);key.rotation.set(-1.1,PI/2,0,'YXZ');key.an.rotation.set(1.1+.35*sin(q*10.7),0,0);
    m.schau([.3,1.25+.1*sin(t*2),.9],.55);m.mimikFolge(t,[[0,'pfeifen',.9],[.62,'schmunzeln',1,.25]],{kopf:false,regler:{browInnerUp:.25,browOuterUp:.3}});m.kopf.rotation.z+=.10*sin(q*5.34);
    kamBahn(b,t,[[0,[-.62,.74,1.02],[-2.30,.20,.66],50],[1.9,[-.18,1.12,1.0],[-1.75,.60,.66],50]]);b.fokus(m.kopf,{blende:.35});
    const p=feder3(t,R-.12);U.setze(-.56,.70,.29*p,.44,t,{roll:.05*sin(t*3)})}}};
const feder3=(t,ab,d=.42)=>{const u=clamp((t-ab)/d);return u<=0?0:1-Math.pow(1-u,2.6)*cos(u*9)};

const uhr={name:'uhr',ab:{satz:2,wort:'und',versatz:-.05},bau(b){const h=haus(b),m=maja(),key=schluessel(b),bt=beutel(b,{zitronen:2}),F=faeden(b,3),U=blasenuhr(b);b.add(m);b.look('klar',{farbtreu:.7,bloom:.3});const Bl=b.zeit(2,'Blase'),V1=b.zeit(2,'vor'),W=b.zeit(3),D=b.zeit(3,'dann');
  return t=>{m.position.set(STAND.x,0,STAND.z);m.rotation.y=STAND.r-.25;h.vorhang(t,.1);const k=1-.45*s1(t,Bl-.2,Bl+.3),tz=kf(t,[[0,1],[Bl,.0]]);
    const zu=s1(t,W+.1,D);not(m,t,{k,tanz:tz*.8,beugen:.16+.12*zu,tief:.09,f:2.7,drehen:.05-.05*zu});beutelArm(m,bt,t,{p:[.27,1.04,.29],pendel:.05*sin(t*4)});schluesselHand(m,key,SCHLOSS.clone().add(V(-.10+.004*sin(t*31),.02,.12)));
    const c=kamBahn(b,t,[[0,[1.28,1.30,.98],[.20,1.30,.30],46],[W-.1,[1.22,1.32,.92],[.20,1.31,.30],44],[D+.1,[1.14,1.34,.74],[.21,1.29,.25],46],[5,[1.10,1.34,.72],[.21,1.29,.25],45]]);
    const uw=b.cam.localToWorld(V(.16,.16,-.6)),z=uw.clone().lerp(V(...c),s1(t,W-.35,W-.1)).lerp(V(SCHILD[0],1.35,.1),zu);if(t<Bl-.25)z.lerp(V(...c),1);m.schau(z,.8);
    m.mimikFolge(t,[[0,'panik',.9],[Bl-.1,'ueberrascht',.9,.2],[V1-.3,'verwirrt',1,.3],[W-.2,'ratlos',1,.25],[W+.45,'skeptisch',1.1,.3]],{kopf:false});
    const p=feder3(t,Bl-.10),g=kf(t,[[V1-.35,0],[V1,1],[W-.25,1],[W+.05,0]]);U.setze(lerp(.47,.18,g),lerp(.56,.36,g),lerp(.34,.60,g)*p*(1-s1(t,D-.55,D-.3)),lerp(.44,.462,s1(t,V1+.1,V1+.8)),t,{vor:t>V1?.44:null,roll:.05*sin(t*3)});
    faedenTuer(F,m,t,D);b.fokus(m.kopf,{blende:.35})}}};

// ---------- Labor
const LZ=[[.592,.478],[.592,.435],[.68,.786]];// Griff, Schloss, Hausnummer auf dem Foto (0..1)
function laborBau(b){const l=labor(b),f=fotos(b),m=teilnehmerin(),p=forscherin(),ky=l.knopf.position.y;b.add(m);b.add(p);b.look('klar',{farbtreu:.7,bloom:.3});return{l,f,m,p,foto(i){f.rechne();l.mat.map=f.bild[i];l.mat.needsUpdate=l.mat.map!==l._alt;l._alt=l.mat.map;l.licht.color.set(i?'#d9e6ff':'#ffc28a');l.licht.intensity=i?.55:.6},
  sitz(t,{knie=0,beugen=.02,hand=0}={}){m.position.set(0,0,-.02);m.rotation.y=0;m.sitzen(t,.46,{beugen});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*lerp(.13,.07,knie),0,lerp(.40,.34,knie)+.03*s*knie),{knie:V(-s*.38*knie,.12,1),drehung:lerp(.12,-.12,knie),spitze:.35*knie*(.6+.4*sin(t*22+s))})},
  forsch(t,dr,ziel){p.position.set(-.90,0,.70);p.rotation.y=2.05;const e=s1(t,dr-1.0,dr-.35);p.pose({beugen:.10+.12*e,drehen:-.10*e,tief:.01,atem:sin(t*2),becken:[0,.04,.02]});for(const [n,s] of [['l',1],['r',-1]])p.fuss(n,p._p(.11*s,0,.02*s));const y=PULT.h+.080+.040*(1-s1(t,dr-.12,dr))-.010*s1(t,dr-.03,dr)*(1-s1(t,dr+.18,dr+.3)),Z=V(PULT.knopf[0],y,PULT.knopf[2]);
    const f=V(.75,-.55,-.25).normalize(),h=Z.clone().addScaledVector(f,-.172).add(V(0,.012,0));p.hand('l',V(-.72,1.02,.52).lerp(h,e),{finger:f,flaeche:V(-.45,-.85,.1),ellbogen:p._r_(1,-.5,-.5)});p.finger('l',.85,{zei:.05,mit:.85,rin:.9,kle:.9,dau:.6});p.hand('r',p._p(-.20,1.10,.24),{finger:p._r_(.6,.35,.6),flaeche:p._r_(.55,.2,-.8),ellbogen:p._r_(-1,-.7,-.3)});p.finger('r',.55);p.schau(ziel,.7);l.knopf.position.y=ky-.010*s1(t,dr-.03,dr)*(1-s1(t,dr+.18,dr+.3))}}}
const klemm=(b)=>{const g=new T.Group();b.add(g);b.quader(.225,.31,.006,b.mat('#8a5a34',{rau:.6}),[0,0,0],null,{r:.003,eltern:g});b.quader(.205,.28,.003,b.mat('#f7f4ea',{rau:.95}),[0,-.01,.0045],null,{r:.001,eltern:g});b.quader(.09,.022,.012,b.mat('#c9ccd0',{metall:1,rau:.3}),[0,.143,.008],null,{r:.004,eltern:g});return g};
const lab={name:'labor',ab:{satz:4},bau(b){const L=laborBau(b),{l,m,p}=L,kb=klemm(b),E=b.zeit(4,'etwa'),dr=E+.22;
  return t=>{L.foto(t<dr?0:1);const an=s1(t,dr+.05,dr+.5);L.sitz(t,{beugen:.02+.10*an});const S=V(0,1.06,.79);L.forsch(t,dr,t<dr+.1?V(...PULT.knopf).add(V(0,.05,0)):V(.0,1.2,.05));p.mimik(t<dr?'konzentriert':'neugierig',.8,{t,kopf:false});kb.position.copy(p._p(-.05,1.13,.27));kb.rotation.set(-.55,p.rotation.y+PI,0,'YXZ');
    m.schau(t<.9?V(-.75,1.45,.7).lerp(S,s1(t,.55,.95)):S,.75);m.mimikFolge(t,[[0,'zufrieden',.35],[dr+.10,'neugierig',1.1,.18]],{kopf:false,regler:t>dr+.1?{eyeWide:.55,browInnerUp:.45,browOuterUp:.4,jawOpen:.13,mouthPucker:.12}:{}});
    const c1=dr-.62,c2=dr+.98;if(t<c1){kamBahn(b,t,[[0,[1.30,1.62,-.86],[-.22,1.02,.46],50],[c1,[1.16,1.55,-.72],[-.20,1.03,.50],47]]);b.fokus(V(-.1,1.1,.5),{blende:.12})}
    else if(t<c2){kamBahn(b,t,[[c1,[.46,1.30,.24],[-.22,.90,.74],56],[dr+.02,[.44,1.28,.26],[-.21,.91,.74],55],[dr+.45,[.02,1.13,.10],[-.035,1.025,.79],44],[c2,[-.01,1.12,.17],[-.035,1.025,.79],43]]);b.fokus(t<dr+.1?V(-.40,.80,.60):S,{blende:.25})}
    else{kamBahn(b,t,[[c2,[.42,1.20,.88],[.02,1.08,.10],40],[5,[.36,1.19,.76],[.02,1.09,.10],38]]);b.fokus(m.kopf,{blende:.35})}}}};

const spuert={name:'spuert',ab:{satz:5},bau(b){const L=laborBau(b),{l,m,p}=L,kb=klemm(b),F=faeden(b,3,{r:.0015}),U=blasenuhr(b),ih=b.zeit(5,'ihre'),st=b.zeit(5,'stärker');
  const c1=ih-.02,c2=st-.16;return t=>{L.foto(1);const kn=s1(t,.55,1.0),hd=s1(t,st-.12,st+.22);L.sitz(t,{knie:kn,beugen:.10+.10*kn});L.forsch(t+4,2,V(0,1.2,.05));p.mimikFolge(t,[[0,'neugierig',.8],[1.2,'ueberrascht',.7]],{kopf:false});kb.position.copy(p._p(-.05,1.13,.27));kb.rotation.set(-.55,p.rotation.y+PI,0,'YXZ');
    if(kn>0&&t<c2)for(const [n,q] of [['l',1],['r',-1]]){m.hand(n,m._p(q*lerp(.125,.10,kn),.625,lerp(.33,.25,kn)),{finger:m._r_(-q*.25,-.35,1),flaeche:m._r_(0,-1,0)});m.finger(n,lerp(.2,.55,kn))}
    if(hd>0){const h0=m._p(-.125,.63,.33),h1=m._p(-.33,1.10,.22);m.hand('r',h0.lerp(h1,hd),{finger:m._r_(.10,lerp(-.3,1,hd),lerp(1,.15,hd)),flaeche:m._r_(.1,lerp(-1,0,hd),lerp(0,1,hd)),ellbogen:m._r_(-.7,-1,-.2)});m.finger('r',.25*(1-hd)+.08,{zei:.02,spreiz:.2})}
    const S=V(0,1.06,.79);m.schau(t<st-.1?S:S.clone().lerp(V(-.80,1.30,.85),hd),.8);m.mimikFolge(t,[[0,'ueberrascht',1],[.75,'nervoes',1,.3],[st-.05,'verlegen',.9,.3]],{kopf:false,regler:t>st?{browInnerUp:.4,eyeBlink:-.2,mouthSmile:.15}:{}});
    const A=schlaefe(m,'l');LZ.forEach((q,i)=>{const s=schnell(t,.10+i*.05);F.setze(i,l.punkt(q[0],q[1]),A.clone().add(V(0,(i-1)*.008,0)),t,{...s,amp:s.amp*.5,bogen:i===2?-.10:.10,tempo:1.6})});
    if(t<c1){kamBahn(b,t,[[0,[1.32,1.34,.02],[.0,1.02,.38],58],[c1,[1.22,1.32,.05],[.0,1.03,.36],56]]);b.fokus(m.kopf,{blende:.15})}else if(t<c2){kamBahn(b,t,[[c1,[1.02,.56,.62],[0,.44,.30],42],[c2,[.92,.55,.58],[0,.45,.30],40]]);b.fokus(V(0,.5,.38),{blende:.2})}else{kamBahn(b,t,[[c2,[-.50,1.20,.86],[-.08,1.02,.06],50],[3,[-.47,1.19,.81],[-.08,1.03,.06],49]]);b.fokus(m.kopf,{blende:.3})}
    U.setze(t<c2?.50:-.60,t<c2?.60:.72,t<c1?0:(t<c2?.31:.27)*feder3(t,c1),.45,t,{roll:.05*sin(t*3)})}}};

// ---------- Flur: Läufe von der Haustür ins Bad
const BAHN=new T.CatmullRomCurve3([[.05,.12],[.13,-.55],[.10,-1.15],[-.12,-1.68],[-.55,-1.98],[-1.05,-2.03],[-1.80,-2.03]].map(p=>V(p[0],0,p[1])));const BL=BAHN.getLength();
function lauf(m,weg,o={}){const u=clamp(weg/BL),p=BAHN.getPointAt(u),d=BAHN.getTangentAt(clamp(u+.02)),op={rennen:1,laenge:.95,beugen:.10,...o};m.position.set(p.x,0,p.z);m.rotation.y=Math.atan2(d.x,d.z);m.gehen(m.gehPhase(weg,op)+(o.ph||0),op);const kr=clamp(1-abs(u-.60)/.25);m.rotation.z=-.13*kr;return u}
const FARBEN=['#ffe7bd','#cfdce6','#ffe0c0'];
const gelernt={name:'gelernt',ab:{satz:6},bau(b){const h=haus(b,{blick:'flur'}),F=faeden(b,1,{r:.0034});b.look('klar',{farbtreu:.7,bloom:.35});b.cam.near=.3;
  const M=[maja({teile:[{schnitt:'ballerinas',farbe:'#c9493a'},{schnitt:'kleid',farbe:'#f0c53d',muster:'punkte',farbe2:'#fff6dc'}]}),maja({teile:[{schnitt:'leggings',farbe:'#33465e'},{schnitt:'gummistiefel',farbe:'#d8543a'},{schnitt:'parka',farbe:'#e6b422',farbe_z:'#e6b422',gewebe:'lack',rau:.4}]}),maja({outfit:'winter'})];M.forEach(m=>b.add(m));
  const T2=b.zeit(6,'gelernt')-.05,T3=b.zeit(7,'erst')-.02,TU=b.zeit(7,'Tür'),KL=b.zeit(7,'Klo'),Z=[[0,T2],[T2,T3],[T3,9]];
  return t=>{const i=t<T2?0:t<T3?1:2,q=t-Z[i][0],d=i<2?Z[i][1]-Z[i][0]+.04:KL-T3+.20;M.forEach((m,k)=>m.visible=k===i);const m=M[i],vor=i===2?.12:0,u=clamp((q-vor)/(d-vor-.03));
    h.tuer.rotation.y=kf(q,[[0,1.26],[.18,1.46],[.5,1.40]]);h.bad.rotation.y=-1.35+1.35*(i===2?s1(t,KL+.14,KL+.42):0);m.visible=!(i===2&&t>KL+.44);h.spalt(1);h.vorhang(t+i*3,[.12,.05,.02][i]);
    const w=lauf(m,BL*.86*u);m.mimik(i===1?'nervoes':'panik',.8,{t,kopf:false,regler:{eyeWide:.6,jawOpen:-.2}});m.schau(w<.5?[-.4,1.2,-2.6]:[-1.9,1.1,-2.0],.6);
    const da=i<2?clamp(w*1.12):clamp((t-TU+.10)/(KL-TU));const A=V(-.27,1.17,-.80),E=V(-.915,1.66,-1.50);F.setze(0,A,E,t,{da:i<2?clamp(w*1.1):1,amp:.012,bogen:-.30,f:3,dick:[1.0,1.9,3.0+1.0*(i===2?Math.exp(-Math.max(0,t-TU)*4)*(t>TU?1:0)+Math.exp(-Math.max(0,t-KL)*4)*(t>KL?1:0):0)][i],tempo:1.8});
    kamBahn(b,q,[[0,[.44,1.56,-4.20],[-.36,.98,-1.35],58],[KL-T3-.1,[.42,1.50,-4.08],[-.40,.98,-1.40],57],[KL-T3+.4,[.38,1.46,-4.0],[-.62,.96,-1.62],56]],{roll:[-.02,.02,0][i]});b.fokus(null,{blende:0})}}};

const drin={name:'drin',ab:{satz:8},bau(b){const h=haus(b,{blick:'flur'}),m=maja(),key=schluessel(b,h.tuer),bt=beutel(b,{zitronen:2});b.add(m);b.look('klar',{farbtreu:.7,bloom:.35});b.cam.near=.3;key.position.set(TUER.schloss[0]-TUER.band,SCHLOSS.y,SCHLOSS.z-.030+SPITZE+.012);
  const zu=b.zeit(8,'sie')+.30;
  return t=>{h.vorhang(t,.08);const u=clamp((t-.02)/(zu-.02));lauf(m,BL*.90*u);m.mimik('freude',1,{t,kopf:false,regler:{eyeWide:.8,jawOpen:.25}});m.schau(u<.45?[.3,1.4,-3.8]:[-1.9,1.1,-2.0],.6);m.visible=t<zu+.02;
    h.tuer.rotation.y=kf(t,[[0,1.24],[.16,1.47],[.34,1.38],[1.7,1.36]]);key.rotation.z=.25;key.an.rotation.set(0,0,-.25+.7*Math.exp(-t*2)*sin(t*13));
    h.bad.rotation.y=-1.35*(1-s1(t,zu-.20,zu)**2);h.spalt(s1(t,zu+.16,zu+.20));
    bt.position.set(.36,.572,-.86);bt.rotation.set(0,.5,.05*Math.exp(-t*3)*sin(t*16));
    const st=t>zu?Math.exp(-(t-zu)*14)*.010:0;kamBahn(b,t,[[0,[.42,1.52,-4.20],[-.28,.98,-1.35],58],[zu,[.40,1.42,-4.02],[-.42,.94,-1.60],54],[zu+.45,[.34,1.32,-3.82],[-.70,.92,-1.90],52],[2,[.32,1.31,-3.78],[-.71,.92,-1.90],51]],{schuettel:st});b.fokus(null,{blende:0})}}};

const schluesselSteckt=(b,h)=>{const key=schluessel(b,h.tuer);key.position.set(TUER.schloss[0]-TUER.band,SCHLOSS.y,SCHLOSS.z-.030+SPITZE+.012);key.rotation.z=.25;key.an.rotation.z=-.25;return key};
// Nachbarin hält die Zitrone auf den Fingerspitzen hoch, Kanne links; e = wie hoch
function stolz(n,kan,t,e,wp=0){n.pose({beugen:-.03*e,drehen:.10*e,tief:.01,atem:sin(t*2),kopf:[0,0,0],becken:[0,-.05,.03]});for(const [k,s] of [['l',1],['r',-1]])n.fuss(k,n._p(.11*s,0,.02*s));
  n.hand('r',n._p(lerp(-.20,-.21,e),lerp(.95,1.31,e)+wp,lerp(.26,.33,e)),{finger:n._r_(.20,.55,.80),flaeche:n._r_(.05,.85,-.55),ellbogen:n._r_(-.8,-1,-.1)});n.finger('r',.42,{zei:.34,mit:.40,rin:.42,kle:.36,dau:.35,spreiz:.6});
  const G=n._p(.25,.885,.10);faust(n,'l',G,{finger:n._r_(0,-.7,.5),flaeche:n._r_(-1,0,0),ellbogen:n._r_(1,-.4,-.7)},.92,.072,.03,.3);kan.position.copy(G);kan.rotation.set(0,n.rotation.y,0);n.updateMatrixWorld(true);return n.handpunkt('r',.088,.058)}
const HT=(b)=>{const m=b.netz(new T.PlaneGeometry(1,1,16,18),b.stoff('leinen',{wdh:[1.5,2],farbe:'#d8734f',side:T.DoubleSide}));m.frustumCulled=false;const P=m.geometry.attributes.position;m.setze=(a0,c0,t)=>{const mi=a0.clone().add(c0).multiplyScalar(.5),ri=c0.clone().sub(a0).setLength(.10),a=mi.clone().sub(ri),c=mi.clone().add(ri),d=c.clone().sub(a),q=V(-d.z,0,d.x).normalize();for(let i=0;i<P.count;i++){const u=(i%17)/16,v=Math.floor(i/17)/18,p=a.clone().addScaledVector(d,-.18+1.36*u);p.y+=-.035*sin(PI*u)*(1-v)-.34*v+.02*(1-v);p.addScaledVector(q,.012*sin(u*21+v*2)*(.4+v)+.012*sin(t*5+v*4)*v);P.setXYZ(i,p.x,p.y,p.z)}P.needsUpdate=true;m.geometry.computeVertexNormals()};return m};

const klingelt={name:'klingelt',ab:{satz:9},bau(b){const h=haus(b),m=maja(),n=nachbarin(),kan=giesskanne(b),z=zitrone(b),bt=beutel(b,{zitronen:2}),hd=HT(b);schluesselSteckt(b,h);b.add(m);b.add(n);b.look('klar',{farbtreu:.7,bloom:.3});b.punkt([.55,1.9,-.35],'#ffe3bd',5,3);
  const KL=b.zeit(9,'klingelt'),C=b.zeit(10)-.04,BR=b.zeit(10,'bringt'),ZI=b.zeit(10,'Zitrone'),C2=BR+.42,W=[[0,[-1.32,-2.0]],[.42,[-.90,-1.99]],[.85,[-.48,-1.78]],[1.5,[-.20,-1.22]],[2.2,[-.10,-.55]]];
  return t=>{h.tuer.rotation.y=1.36;h.vorhang(t,.45);h.spalt(1);bt.position.set(.36,.572,-.86);bt.rotation.set(0,.5,0);h.klingel.position.z=.014;
    if(t<C){n.visible=kan.visible=z.visible=false;m.visible=hd.visible=true;h.bad.rotation.y=-1.18-.14*s1(t,-.2,.25);const op={laenge:.55},g=Math.max(0,t-.02)*1.05,p=kf(g,W,u=>u);m.position.set(p[0],0,p[1]);m.rotation.y=kf(g,[[0,1.50],[.42,1.30],[.9,.65],[1.5,.20]]);m.gehen(m.gehPhase(g,op)+.1,op);
      const r=sin(t*14)*(t<KL+.1?1:.2);m.hand('l',m._p(.10,1.10+.025*r,.29),{finger:m._r_(-.80,.10,.45),flaeche:m._r_(-.3,-.3,-1),ellbogen:m._r_(1,-.7,-.3)}).finger('l',.80,{dau:.5});m.hand('r',m._p(-.10,1.10-.025*r,.29),{finger:m._r_(.80,.10,.45),flaeche:m._r_(.3,-.3,-1),ellbogen:m._r_(-1,-.7,-.3)}).finger('r',.80,{dau:.5});m.updateMatrixWorld(true);hd.setze(m.handpunkt('r',.06,.035),m.handpunkt('l',.06,.035),t);
      m.schau([.35,1.45,-.4],t>KL+.05?.95:.6);m.mimikFolge(t,[[0,'erleichtert',.62],[KL+.10,'ueberrascht',.75,.18],[KL+.5,'neugierig',.9]],{kopf:false,regler:{eyeBlink:t<KL?-.30:0}});kamBahn(b,t,[[0,[.36,1.50,-.30],[-.80,1.12,-1.95],48],[1.4,[.34,1.50,-.12],[-.45,1.16,-1.75],46]]);b.fokus(m.kopf,{blende:.2})}
    else{const q=t-C;hd.visible=false;n.visible=kan.visible=z.visible=true;h.bad.rotation.y=-1.25;
      n.position.set(-.16,0,.86);n.rotation.y=PI-.12;const e=s1(t,C+.02,BR-.02);z.position.copy(stolz(n,kan,t,e,.010*sin(q*9)));z.rotation.set(.3,.4,1.25);n.schau([.1,1.48,-.6],.85);n.mimikFolge(t,[[C-1,'freude',.8],[BR-.2,'stolz',1.1,.25]],{kopf:false,regler:{mouthSmile:.35,browOuterUp:.2}});
      m.visible=t>=C2;const f=s1(t,C2+.05,C2+.45);m.position.set(.10,0,-.14);m.rotation.y=-.18;m.pose({atem:sin(t*2),beugen:.05+.05*f,kopf:[0,0,-.06],becken:[0,.03,-.03],tief:.01});for(const [k,s] of [['l',1],['r',-1]])m.fuss(k,m._p(.10*s,0,.02*s));
      m._haengen('l',{vor:.1,ab:.13,beuge:.05});m.finger('l',.3);m.hand('r',m._p(-.235,.90,.14).lerp(m._p(-.12,1.14,.30),f),{finger:m._r_(lerp(-.1,.2,f),lerp(-1,.45,f),.7),flaeche:m._r_(.3,.7*f,lerp(-.3,.3,f)),ellbogen:m._r_(-.8,-1,-.2)});m.finger('r',.22,{spreiz:.3});
      m.schau(z.position.clone().lerp(n.kopf.getWorldPosition(V()),s1(t,C2+.35,C2+.6)),.8);m.mimikFolge(t,[[C2-1,'ueberrascht',.9],[C2+.28,'freude',1,.25]],{kopf:false});
      if(t<C2){kamBahn(b,q,[[0,[.10,1.40,-.90],[-.18,1.22,.8],42],[1.2,[.06,1.40,-.62],[-.19,1.24,.8],40]]);b.fokus(z,{blende:.2})}else{kamBahn(b,t,[[C2,[.60,1.50,1.62],[-.08,1.20,.0],44],[4,[.54,1.48,1.50],[-.07,1.21,.0],43]]);b.fokus(m.kopf,{blende:.25})}}}}};

const zufall_={name:'tuerfaellt',ab:{satz:11},bau(b){const h=haus(b),m=maja(),n=nachbarin(),kan=giesskanne(b),z=zitrone(b),bt=beutel(b,{zitronen:2}),key=schluesselSteckt(b,h);b.add(m);b.add(n);b.look('klar',{farbtreu:.7,bloom:.3});const SC=b.zeit(11,'Schritt'),UN=b.zeit(11,'und'),ZU=b.zeit(11,'zu')+.02,H=SC+.42,D0=ZU-.72;
  return t=>{const zuu=clamp((t-D0)/(ZU-D0));h.tuer.rotation.y=1.36*(1-zuu*zuu);h.klingel.position.z=.014;const boe=s1(t,UN-.25,UN+.45);h.vorhang(t,.25+1.05*boe);h.spalt(1);h.bad.rotation.y=-1.25+.5*boe;bt.position.set(.36,.572,-.86);bt.rotation.set(0,.5,0);
    const kl=t-ZU;key.an.rotation.x=kl>0?.5*Math.exp(-kl*3)*sin(kl*16):.12*zuu;
    // ein Schritt hinaus
    const w0=s1(t,SC-.22,SC+.40),wz=lerp(-.14,.52,w0);m.position.set(.06,0,wz);m.rotation.y=-.26;const kn=kl>0?Math.exp(-kl*7):0;m.pose({atem:sin(t*2),beugen:.05+.02*w0-.05*kn,tief:.012+.03*sin(PI*w0)+.02*kn,kopf:[0,0,-.05],becken:[0,.04,-.03],drehen:.06*sin(PI*w0)});
    const fz=(a,c,x,s)=>{const u=s1(t,a,c);return[x,.09*sin(PI*u),lerp(-.14,.52,u)+.02*s,.45*sin(PI*clamp(u*1.2))*(1-u)]};for(const [k,s,a,c] of [['l',1,SC-.18,SC+.12],['r',-1,SC+.08,SC+.42]]){const f=fz(a,c,.06+.10*s,s);m.fuss(k,V(f[0],f[1],f[2]),{spitze:f[3]})}
    n.position.set(-.52,0,.84);n.rotation.y=2.25;const ab=s1(t,H+.05,H+.55),ZP=stolz(n,kan,t,1-.9*ab,.008*sin(t*7));
    // Übergabe: beide Hände an der Zitrone, dann geht sie mit
    const f=s1(t,H-.38,H),g=s1(t,H+.05,H+.50),zN=ZP.clone(),hz=zN.clone().lerp(m._p(-.13,1.14,.30),g);const hp=hz.clone();m.hand('r',m._p(-.235,.90,.14).lerp(hz.clone().add(m._r_(.02,-.03,-.13)),f),{finger:m._r_(lerp(-.1,-.12,f),lerp(-1,.25,f),1),flaeche:m._r_(lerp(.8,.25,f),lerp(0,.95,f),lerp(-.3,.1,f)),ellbogen:m._r_(-.8,-1,-.2)});m.finger('r',lerp(.2,.50,g),{dau:.35,spreiz:.25*(1-g)});m.updateMatrixWorld(true);
    z.position.copy(t<H?zN:zN.lerp(m.handpunkt('r',.090,.052),s1(t,H,H+.12)));z.rotation.set(.3,.4,1.25+.4*g);m._haengen('l',{vor:.08+.05*kn,ab:.13+.10*kn,beuge:.05});m.finger('l',.3-.2*kn);
    const NK=n.kopf.getWorldPosition(V());m.schau(kl<.05?z.position.clone().lerp(NK,s1(t,H+.1,H+.35)):NK.lerp(V(.5,1.45,2.6),s1(kl,.0,.18)),.8);
    m.mimikFolge(t,[[-1,'freude',.95],[ZU+.01,'freude',.95],[ZU+.03,'sprachlos',1.1,.14]],{kopf:false,regler:{eyeWide:kl>0?1.1*s1(kl,0,.06):0,browInnerUp:.7*s1(kl,.02,.14),browOuterUp:.7*s1(kl,.02,.12),jawOpen:.22*s1(kl,.10,.26),mouthSmile:kl>0?.35*(1-s1(kl,.05,.2)):0}});n.schau(kl<.1?m.kopf.getWorldPosition(V()):V(.1,1.3,0),.8);n.mimikFolge(t,[[-1,'stolz',1],[H+.2,'freude',.9,.3],[ZU+.08,'ueberrascht',.9,.2]],{kopf:false});
    const st=kl>0?.012*Math.exp(-kl*12):0;kamBahn(b,t,[[0,[.66,1.50,2.42],[-.20,1.14,.1],48],[D0,[.60,1.48,2.34],[-.16,1.15,.1],48],[ZU+.02,[.52,1.47,1.95],[.02,1.22,.15],43],[ZU+.45,[.47,1.45,1.55],[.07,1.27,.25],41]],{schuettel:st});b.fokus(m.kopf,{blende:t<ZU-.5?.08:.2})}}};

const wieder={name:'wieder',ab:{satz:12},bau(b){const h=haus(b),m=maja(),n=nachbarin(),kan=giesskanne(b),z=zitrone(b),key=schluessel(b),F=faeden(b,3);b.add(m);b.add(n);b.look('klar',{farbtreu:.7,bloom:.3});const E=b.dauer,FA=.14,FD=.46;let L=null;
  const eB=zitronenbahn({x:.10,y:1.10,vx:-.55,vy:.55,z:.95,vz:.28,e:.45});
  return t=>{const tt=t-E,sp=s1(t,.02,.42),gr=s1(t,.30,.62),zi=s1(t,.80,1.02);h.vorhang(t,.1);h.tuer.rotation.y=0;m.position.set(lerp(.06,STAND.x,sp),0,lerp(.52,STAND.z,sp));m.rotation.y=lerp(-.26,STAND.r,sp);
    not(m,tt,{k:.35+.65*sp,beugen:lerp(.05,.42+.05*sin(tt*2.6),s1(t,.2,.7)),tief:.15});const hop=sin(PI*sp);if(hop>.01)for(const [k,s] of [['l',1],['r',-1]]){const v=Math.max(0,sin(PI*clamp(sp*2-(s>0?0:.9))));m.fuss(k,m._p(s*.085,.07*v,.03*s),{spitze:.4*v,drehung:-.12*sp})}
    m.hand('l',m._p(.25,1.0,.31),{finger:m._r_(-.35,.18,1),flaeche:m._r_(-1,0,.1),ellbogen:m._r_(1,-.55,-.6)});m.finger('l',.8,{dau:.55});
    // rechte Hand: lässt die Zitrone fallen, packt den Schlüssel, zieht ihn heraus, zittert wie am Anfang
    const steck=SCHLOSS.clone().add(V(0,0,-.030)),frei=SCHLOSS.clone().add(V(-.012+.006*sin(tt*43),.085+.008*sin(tt*37+1),.075+.022*sin(tt*7))),S=steck.clone().lerp(steck.clone().add(V(0,0,.10)),s1(t,.80,.92)).lerp(frei,s1(t,.90,1.15));
    if(gr>=1){schluesselHand(m,key,S,{roll:.25*(1-zi)})}else{key.position.copy(steck).add(V(0,0,SPITZE));key.rotation.set(0,0,.25);key.an.rotation.set(.2*sin(t*14)*Math.exp(-t*2),0,-.25);const K=key.position.clone().add(V(0,-.004,.010));kneif(m,'r',m._p(-.16,1.12,.30).lerp(K,gr),{finger:m._r_(-.1,.3,1).lerp(V(-.30,-.05,-1),gr),flaeche:m._r_(.3,.9,.1).lerp(V(-1,-.55,.30),gr),ellbogen:m._r_(-.9,-.75,-.25)},{f:lerp(.2,.9,gr),zei:lerp(.1,.62,gr),mit:lerp(.1,.8,gr),dau:lerp(.1,.6,gr)})}
    if(t<FA){const u=s1(t,0,FA);z.position.set(lerp(.17,.10,u),lerp(1.20,1.10,u),lerp(.80,.95,u));z.rotation.set(.3,.4,1.6)}else{const a=eB.an(t-FA);z.position.copy(a.p);if(a.p.y<0.036&&0)0;z.rotation.set(.3+2*(t-FA),.4,1.6-a.w)}
    n.position.set(-.80,0,.66);n.rotation.y=1.85;const kf2=s1(t,.35,.8);stolz(n,kan,t,.1);n.kopf.rotation.z+=.0;n.schau(t<.45?z.position:m.kopf.getWorldPosition(V()),.8);n.mimikFolge(t,[[0,'ueberrascht',.9],[.5,'verwirrt',1.1,.25]],{kopf:false});n.kopf.rotation.z+=.16*kf2;
    const c=kamBahn(b,t,[[0,[1.46,1.46,1.30],[-.06,1.10,.50],54],[.55,[1.34,1.42,.98],[.06,1.14,.36],52],[1.25,[1.10,1.33,.53],[.205,1.19,.24],50],[E,[1.08,1.32,.50],[.215,1.19,.235],49]]);
    const zu=kf(t,[[0,.3],[.35,1],[1.1,.9],[1.5,.05],[9,.05]]);m.schau(V(...c).lerp(SCHLOSS,zu),.82);m.mimikFolge(t,[[0,'sprachlos',1],[.40,'panik',1,.2]],{kopf:false,regler:GRIMASSE});
    const Sch=schlaefe(m,'l');ZIEL.forEach((q,i)=>{const s=schnell(t,.46+i*.05);F.setze(i,Sch.clone().add(V(0,(1-i)*.01,0)),q,t,{da:s.da,amp:.010+s.amp+.05*s1(t,E-.12,E),bogen:i===2?-.04:.05})});b.fokus(m.kopf,{blende:lerp(.12,.35,s1(t,.8,1.3))})}}};

// ---------- Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit)
const FILM=[alarm,tanz,klemmt,huepft,ruhig,uhr,lab,spuert,gelernt,drin,klingelt,zufall_,wieder];
const SPITZ={'alltag-schluessel':.08,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-ruetteln':.46,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-glitzer':.38,'horror-schritt_stein_3':.02,'horror-schritt_stein_4':.02,'horror-schritt_absatz_2':.1,'alltag-knopf_gross':.5,'alltag-stuhl_knarrt':.54,'alltag-tuer_auf':.34,'alltag-tuer_zu':.12,'horror-tuer_knallt':.54,'alltag-schloss_klick':.2,'horror-lichtschalter_1':.02,'alltag-tuerklingel':.04,'alltag-papier_leicht':.36,'horror-vorhang_1':.9,'horror-schluesselbund_2':2.48,'mensch-lachen_leise_oma':.68,'mensch-lachen_leise_frau':.5};
const k=(i,klang,t,vol,o={})=>{const {versatz=0,...ab}=FILM[i].ab;return{klang,ab,versatz:+Math.max(versatz-.06+t-(SPITZ[klang]||0)/(o.tempo||1),i?-99:-.14).toFixed(3),vol,...o}};
const B4=zitronenbahn({x:-.70,y:.22,vx:-2.15,vy:.2,z:.70,vz:.10,halt:-4.02}).stoss.filter(q=>q.t<1.7),B13=zitronenbahn({x:.10,y:1.10,vx:-.55,vy:.55,z:.95,vz:.28,e:.45}).stoss.filter(q=>q.t<1.6);
const SCHR=['horror-schritt_holz_2','horror-schritt_holz_3','horror-schritt_holz_4'];
const tritte=(i,ab,dauer,weg,vol)=>[0,1,2,3].map(j=>j*.79/weg).filter(u=>u<1).map((u,j)=>k(i,SCHR[(j+i)%3],ab+u*dauer,vol*(.85+.15*(j%2))));
const ton=[
  {klang:'alltag-amb_flur',ab:{satz:0},versatz:-.14,bis:{satz:4},schleife:true,vol:.6,rein:.1,raus:.35},{klang:'alltag-amb_buero',ab:{satz:4},versatz:-.25,bis:{satz:6},schleife:true,vol:.6},{klang:'alltag-amb_wohnung',ab:{satz:6},versatz:-.25,bis:{satz:11},schleife:true,vol:.6},{klang:'alltag-amb_flur',ab:{satz:11},versatz:-.3,schleife:true,vol:.6,raus:.1},
  k(0,'neu-faden_schnappt',.06,.55),k(0,'neu-einatmen_schreck_frau',.02,.45),{klang:'neu-faden_sirren',ab:{satz:0},versatz:-.14,dauer:3.20,schleife:true,vol:.26,rein:.05,raus:.25},k(0,'alltag-schluessel',.42,.34),k(0,'alltag-schluessel',1.28,.26,{tempo:1.12}),k(0,'effekt-whoosh_sanft',1.62,.34),k(0,'alltag-stoff_jacke_2',1.98,.40),k(0,'effekt-whoosh2',2.38,.30),k(0,'neu-faden_schnappt',2.48,.42,{tempo:1.1}),
  {klang:'neu-trippeln_matte',ab:{satz:1},versatz:-.06,dauer:1.42,schleife:true,vol:.62,rein:.02,raus:.08},k(1,'alltag-stoff_jacke',.62,.28),k(1,'alltag-schluessel',1.0,.24),
  k(2,'alltag-schluessel',.27,.42),k(2,'neu-schluessel_kratzt',.40,.42),k(2,'alltag-ruetteln',.80,.52),k(2,'alltag-papier_leicht',1.00,.26),k(2,'effekt-plopp',1.08,.40),
  ...B4.map((q,i)=>k(3,'neu-zitrone_stufe',q.t,Math.min(.62,.18+.16*q.v),{tempo:1+.05*((i*3)%4)})),k(3,'neu-zitrone_rollt',1.22,.30,{raus:.3}),k(3,'effekt-plopp_2',1.36,.20),
  k(4,'neu-zurueckspulen',.02,.42),k(4,'horror-schritt_stein_3',.44,.34),k(4,'horror-schritt_stein_4',1.03,.34),k(4,'horror-schritt_stein_3',1.61,.32),k(4,'alltag-schluessel',.76,.18),k(4,'effekt-plopp',1.24,.42),
  {klang:'neu-trippeln_matte',ab:{satz:2,wort:'und'},versatz:-.1,dauer:.50,vol:.40,raus:.2},k(5,'effekt-plopp',.42,.48),k(5,'effekt-whoosh_sanft',1.62,.28),{klang:'alltag-uhr_tickt',ab:{satz:2,wort:'vor'},versatz:0,dauer:1.35,vol:.30,rein:.05,raus:.2},k(5,'effekt-whoosh_sanft',3.12,.26),k(5,'neu-faden_schnappt',3.95,.52),{klang:'neu-faden_sirren',ab:{satz:3,wort:'dann'},versatz:.05,dauer:.42,vol:.26,raus:.15},
  k(6,'alltag-knopf_gross',2.50,.55),k(6,'effekt-glitzer',2.62,.24),k(6,'effekt-whoosh_sanft',3.46,.26),
  k(7,'neu-faden_schnappt',.18,.50),{klang:'neu-faden_sirren',ab:{satz:5},versatz:.10,dauer:2.25,schleife:true,vol:.22,rein:.05,raus:.2},k(7,'alltag-stoff_jacke_3',.80,.32),k(7,'alltag-stuhl_knarrt',1.02,.34),k(7,'effekt-plopp',1.18,.36),k(7,'alltag-stoff_jacke',1.88,.26),
  k(8,'alltag-tuer_auf',.10,.40),...tritte(8,.03,1.0,2.25,.42),k(8,'neu-faden_schnappt',.90,.30),k(8,'alltag-tuer_auf',1.12,.36),...tritte(8,1.02,.80,2.25,.42),k(8,'neu-faden_schnappt',1.74,.36,{tempo:.94}),k(8,'alltag-tuer_auf',1.88,.40),...tritte(8,1.90,1.20,2.25,.44),k(8,'neu-faden_schnappt',2.98,.48,{tempo:.88}),k(8,'alltag-tuer_zu',3.40,.46),
  k(9,'alltag-schloss_klick',.04,.40),k(9,'alltag-tuer_auf',.14,.44),k(9,'horror-schluesselbund_2',.30,.20),k(9,'alltag-papier_leicht',.10,.26),...tritte(9,.10,.86,2.6,.50),k(9,'alltag-tuer_zu',1.11,.62),k(9,'horror-lichtschalter_1',1.28,.42),k(9,'effekt-glitzer',1.40,.22),
  k(10,'alltag-tuer_auf',.10,.34),k(10,'alltag-stoff_jacke_2',.30,.24),k(10,'alltag-tuerklingel',.42,.62),k(10,'horror-schritt_holz_2',.40,.28),k(10,'horror-schritt_holz_4',.92,.28),k(10,'effekt-glitzer',1.86,.24),k(10,'mensch-lachen_leise_oma',2.12,.30),
  k(11,'horror-schritt_absatz_2',.40,.34),k(11,'horror-schritt_stein_4',.68,.32),k(11,'alltag-stoff_jacke_3',.62,.22),k(11,'mensch-lachen_leise_frau',.98,.22),k(11,'horror-vorhang_1',1.45,.42),{klang:'effekt-whoosh2',ab:{satz:11,wort:'fällt'},versatz:-.2,vol:.36,tempo:.85},k(11,'horror-tuer_knallt',2.24,.85),k(11,'alltag-schluessel',2.34,.32),
  k(12,'effekt-whoosh_sanft',.22,.32),...B13.map((q,i)=>k(12,'neu-zitrone_stufe',.14+q.t,Math.min(.5,.14+.10*q.v),{tempo:1+.06*i})),k(12,'neu-faden_schnappt',.52,.56),{klang:'neu-faden_sirren',ab:{satz:12},versatz:.46,dauer:1.55,schleife:true,vol:.26,rein:.05,raus:.12},k(12,'alltag-schluessel',.66,.36),k(12,'alltag-schluessel',.90,.40,{tempo:1.1}),k(12,'neu-einatmen_schreck_frau',1.10,.42)
];
export default {stimmung:'lustig',musik:'musik-verspielt_1',szenen:FILM,ton};
