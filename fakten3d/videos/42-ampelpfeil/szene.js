import {T,V,lerp,clamp,stufe,kf,zufall} from 'fakten3d';import {strasse,K1,K2,SONNE,VERSATZ} from './strasse.js';import {er,sie,stock,tippe,halte,faust,blende,kuppe,LSTOCK} from './leute.js';import {hook} from './hook.js';import {Mensch} from 'mensch';import {pfeil} from './kasten.js';
const kam=(b,p,z,f,o={})=>b.kamera(p,z,f,o);
// Mimikfolge mit verschobener Lidschlag-Uhr
const mf=(m,t,l,o=0)=>m.mimikFolge(t+o,l.map(([a,...x])=>[a+o,...x]));
const PI=Math.PI,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const w2=(x)=>x*x*(3-2*x),weich=(a,b,t)=>w2(clamp((t-a)/(b-a)));
const misch=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
// ---------- Schlagtakt: 1 = Faust oben, 0 = auf dem Kasten. Treffer bei .12, .62, 1.12 …
export const TREFFER=[.12,.62,1.12,1.62,2.17,2.72,3.32,3.86];
const hoehe=t=>{let i=0;while(i<TREFFER.length&&TREFFER[i]<t)i++;const a=TREFFER[i-1]??-.38,e=TREFFER[i]??99,u=t-a,r=e-t;const auf=w2(clamp((u-.05)/.24)),ab=1-Math.pow(clamp(1-r/.115),1.7);return Math.min(auf,ab)};
const wucht=t=>TREFFER.reduce((s,h)=>t>=h?s+Math.exp(-(t-h)*16)*Math.cos((t-h)*70):s,0);
// Er am Kasten K: Faust auf Höhe h (0..1), linke Hand über den Augen
function haemmer(m,K,t,h,S,{blick,blende:bl=1,treff=0}={}){m.position.set(K.x-.60,.12,K.z-.155);m.rotation.y=PI/2-.12;
  m.stehen(t,{beugen:.46-.07*h+.03*treff,drehen:.20-.14*h,tief:.085+.014*(1-h),neigen:.02});m.fuss('l',m._p(.12,0,.16));m.fuss('r',m._p(-.12,0,-.14),{spitze:.12});
  m.schau(blick||[K.x+.55,1.42,K.z+1.0],.85);
  const P=V(K.x-.066,K.y+.090,K.z+.004),Q=P.clone().add(V(-.10,.215,.02));const z=P.clone().lerp(Q,h);z.x-=.05*Math.sin(PI*h);
  faust(m,'r',z,V(-.22-.55*h,1,.05),V(0,.0,-1),{ellbogen:V(-.45,-.75,.55)});
  if(bl)blende(m,'l',{vor:.108,hoch:.046,ellbogen:m._r_(.62,-.62,.42)});return m}
const szene0={name:'haemmern',ab:{satz:0},bau(b){const S=strasse(b,{autos:[3,2],weite:2.6,ziel:[-.75,1.0,-.05],weich:1.6});const m=er(b),f=sie(b),c=stock(b),H=hook(b,'WAS FÜHLT SIE DA?',{oben:.075,breite:.92,bis:1.95});b.cam.near=.06;b.cam.updateProjectionMatrix();b.aufheller(.35);
  f.position.set(-.632,.12,-.338);f.rotation.y=.86;
  return t=>{const g=t>4.12;S.signal(g?'g':'r','r');S.nah[0].fahre(t<3.2?-20+t*8.2:9);S.nah[1].fahre(-26+18.8*(1-Math.pow(1-clamp(t/3.9),2)));S.nah[2].fahre(-31.5+18.4*(1-Math.pow(1-clamp(t/4.4),2)));S.fern[0].fahre(2-t*9);S.fern[1].fahre(24-t*8.6);
    const wu=wucht(t),z=g?1:0;S.k1.stelle(t,{warten:1,zittern:z,druck:.0});S.k1.rotation.z=.006*wu;S.k1.rotation.y=-PI/2+.004*wu;
    haemmer(m,K1,t,hoehe(t),S,{treff:Math.max(0,wu)});m.mimik('genervt',.95,{t,lid:.9});
    f.stehen(t+2,{drehen:.60,beugen:.14});const e=.12*Math.sin(t*.8);const Zf=V(K1.x-.001,K1.y-.0068,K1.z);if(g)Zf.y+=.0014*Math.sin(t*131)-.006*Math.exp(-Math.pow((t-4.2)/.05,2));
    f.schau([K1.x+1.4,1.50+e*.2,K1.z+2.2],.5);tippe(f,'r',Zf,V(.62,.32,.72),V(-.20,1,-.26),{ellbogen:V(-.5,-1,-.2)});
    const Gp=f._p(.22,1.02,.24),Sp=f._p(.26,0,.40);Sp.y=S.boden(Sp.x,Sp.z)+.0;c.stelle(Sp,Gp);const a=Gp.clone().sub(Sp).normalize();halte(f,'l',Sp.clone().addScaledVector(a,LSTOCK-.10),a,f._r_(-1,0,.1),{ellbogen:f._r_(.5,-.9,-.5)});
    mf(f,t,[[0,'schmunzeln',.7],[4.1,'geistesblitz',.7]],1.3);
    const k=weich(1.95,3.05,t),k5=stufe(3.0,4.46,t);const ru=.010*wu*(1-k);
    kam(b,misch([-.90,1.16,1.78],[-.86,.97,.92],k).map((x,i)=>i===1?x+ru-.05*k5:x+(i===0?.05*k5:0)),misch([-.735,1.345,0],[-.575,1.12,.24],k),lerp(38,30,k)-5*k5,{t,wackeln:.004,roll:.0});b.fokus(k<.5?V(-.85,1.5,.05):V(-.56,1.13,.28));H(t)}}};

// ---------- Bausteine
const dreh=r=>[Math.sin(r),Math.cos(r)];
const nl=(a,b,k)=>a.clone().lerp(b,k).normalize();
// Hand zwischen zwei Haltungen {p,f,fl,e}
const ueber=(m,n,A,B,k,hoch=0)=>{const p=A.p.clone().lerp(B.p,k);p.y+=hoch*Math.sin(PI*k);m.hand(n,p,{finger:nl(A.f,B.f,k),flaeche:nl(A.fl,B.fl,k),ellbogen:nl(A.e,B.e,k)})};
// Hände auf den Oberschenkeln, knapp über dem Knie
const aufKnie=(m,n,q=1)=>{const s=n==='l'?1:-1,k=m.k['us_'+n].getWorldPosition(V()),h=m.k['os_'+n].getWorldPosition(V()),d=h.clone().sub(k).normalize(),v=m._r_(0,0,1),nrm=v.addScaledVector(d,-v.dot(d)).normalize();const f=d.clone().multiplyScalar(-1).addScaledVector(m._r_(-s,0,0),.35).normalize();const B={p:k.clone().addScaledVector(d,.20).addScaledVector(nrm,.115),f,fl:nrm.clone().multiplyScalar(-1),e:m._r_(s*.8,.1,-.5)};if(q>=1)m.hand(n,B.p,{finger:B.f,flaeche:B.fl,ellbogen:B.e});else ueber(m,n,{p:m.k['oa_'+n].getWorldPosition(V()).add(m._r_(s*.10,-.505,.06)),f:m._r_(0,-1,.12),fl:m._r_(-s,0,0),e:m._r_(s*.4,-.4,-1)},B,q);m.finger(n,.30,{spreiz:.3,dau:.1})};
// Blinde Frau geht: w = Weg (m) auf der Bahn; Stock pendelt im Schritt, Spitze bleibt am Boden
function geht(f,c,S,w,bahn,{laenge=.60,blick}={}){const [x,z]=bahn(w),[x2,z2]=bahn(w+.05),r=Math.atan2(x2-x,z2-z),ph=f.gehPhase(w,{laenge});let y=0;for(let i=-2;i<=2;i++){const q=bahn(w+i*.13);y+=S.boden(...q)/5}f.position.set(x,y,z);f.rotation.y=r;f.gehen(ph,{laenge,beugen:.01});
  const sw=Math.sin(PI*2*ph+.6),Sp=f._p(.05+.34*sw,0,.95-.05*sw*sw);Sp.y=S.boden(Sp.x,Sp.z)+.002;const Gp=f._p(.12+.03*sw,1.0,.24);c.stelle(Sp,Gp);const a=Gp.clone().sub(Sp).normalize();halte(f,'l',Sp.clone().addScaledVector(a,LSTOCK-.10),a,f._r_(-1,-.15,.1),{ellbogen:f._r_(.5,-.9,-.5)});
  f.schau(blick||f._p(.1,1.62,4),.6);return ph}
// Sie steht mit senkrecht gehaltenem Stock
const stehtStock=(f,c,S,[gx,gy,gz]=[.22,1.02,.24],[sx,sz]=[.26,.40])=>{const Gp=f._p(gx,gy,gz),Sp=f._p(sx,0,sz);Sp.y=S.boden(Sp.x,Sp.z)+.002;c.stelle(Sp,Gp);const a=Gp.clone().sub(Sp).normalize();halte(f,'l',Sp.clone().addScaledVector(a,LSTOCK-.10),a,f._r_(-1,0,.1),{ellbogen:f._r_(.5,-.9,-.5)})};
// Er an der Seite des Kastens, vorgebeugt, Zeigefinger unter dem Kasten. k = wie tief gebeugt
function lugt(m,K,t,{b=.62,tief=.10,ab=.72,dr=0}={}){m.position.set(K.x-.10,.12,K.z-ab);m.rotation.y=-.16;m.stehen(t,{beugen:b,tief,drehen:dr});m.fuss('l',m._p(.13,0,.13));m.fuss('r',m._p(-.14,0,-.10),{spitze:.10})}
const nahMakro=b=>{b.cam.near=.015;b.cam.updateProjectionMatrix()};

const szene1={name:'sie geht',ab:{satz:1},bau(b){const S=strasse(b,{autos:[3,2],weite:4.2,ziel:[.6,.9,-.6],weich:2});const m=er(b),f=sie(b),c=stock(b);b.aufheller(.35);
  const bahn=w=>{const x=-.50+w;return[x,-.52-.72*weich(-.4,1.3,x)]};
  return t=>{S.signal('g','r');S.nah[0].fahre(-6.75);S.nah[1].fahre(-13);S.nah[2].fahre(-19.5);S.fern[0].fahre(16-t*8.6);S.fern[1].fahre(38-t*8.8);S.k1.stelle(t,{zittern:1});
    const w=.12+1.22*Math.max(0,t-.0)-.16*(1-Math.exp(-t*3));geht(f,c,S,w,bahn);mf(f,t,[[0,'schmunzeln',.6],[1.6,'zufrieden',.35]]);f.mimik('schmunzeln',.7,{t});
    const [fx,fz]=bahn(w);haemmer(m,K1,t,lerp(.92,.62,weich(.9,2.4,t)),S,{blick:t<3.2?[fx+.3,1.45,fz]:[2.4,1.42,-.3]});mf(m,t,[[0,'genervt',.7],[.7,'ueberrascht',.8],[2.6,'verwirrt',1]],.9);
    const k=weich(2.40,3.05,t),A=[fx+lerp(3.35,2.0,weich(.7,2.6,t)),1.30,fz*.55-.10],Az=[fx+.2,lerp(1.42,1.40,k),fz*.72],B=[.42-.10*(t-3.7),1.50,-.52],Bz=[-.95,1.54,.03],k3=weich(3.32,3.85,t),Li=[1.35,1.95,.10],Lz=[-.25,2.70,.27];
    kam(b,misch([lerp(A[0],Li[0],k),lerp(A[1],Li[1],k),lerp(A[2],Li[2],Math.min(1,k*1.8))],B,k3),misch(misch(Az,Lz,k),Bz,k3),lerp(lerp(47,30,k),36,k3),{t});b.fokus(k<.35?V(fx,1.4,fz):k3<.4?V(...Lz):V(-.9,1.5,.06))}}};

const szene2={name:'er schaut nach',ab:{satz:2},bau(b){const S=strasse(b,{autos:[2,2],weite:2.4,ziel:[-.7,1.0,-.1],weich:1.6});const m=er(b);b.aufheller(.55);b.cam.near=.04;b.cam.updateProjectionMatrix();
  return t=>{S.signal('g','r');S.nah[0].fahre(-6.75);S.nah[1].fahre(-13);S.fern[0].fahre(8-t*8.6);S.fern[1].fahre(27-t*8.8);S.k1.stelle(t,{zittern:.9});
    const k=weich(.35,1.25,t);lugt(m,K1,t,{b:lerp(.16,.98,k),tief:lerp(.02,.17,k),ab:lerp(.66,.74,k)});m.schau(V(-1.05,1.60,1.5).lerp(V(K1.x-.02+.05*Math.sin(t*2.6),K1.y-.02,K1.z),weich(.42,.85,t)),1);aufKnie(m,'l',weich(.45,1.15,t));aufKnie(m,'r',weich(.55,1.25,t));
    mf(m,t,[[0,'verwirrt',.9],[.9,'misstrauisch',.9],[1.75,'neugierig',1],[2.2,'staunen',.8]],.55);
    const q=weich(.2,1.5,t),r=weich(1.5,2.7,t);kam(b,misch(misch([-1.35,1.55,1.05],[-1.05,.98,1.02],q),[-.90,.83,.78],r),misch(misch([-.62,1.45,-.12],[-.60,1.10,.05],q),[-.59,1.145,.075],r),lerp(lerp(33,36,q),36,r),{t});b.fokus(q<.8?m.k.kopf.getWorldPosition(V()):V(K1.x-.02,K1.y,K1.z+.02).lerp(m.k.kopf.getWorldPosition(V()),.4))}}};

// Untersicht, Pfeil zeigt im Bild nach oben: Kamera unter dem Kasten, leicht zur Straße versetzt
const unterKam=(b,K,t,{h=.20,dx=.0,dz=0,zx=0,zz=0,fov=34,roll=0,o={}})=>kam(b,[K.x+.012+dx,K.y-h,K.z+dz],[K.x+zx,K.y,K.z+zz],fov,{t,wackeln:.002,roll,...o});
const szene3={name:'Pfeil',ab:{satz:3,wort:'sitzt'},bau(b){const S=strasse(b,{autos:[1,1],weite:.8,ziel:[K1.x,K1.y-.05,K1.z],weich:2,halte:false});const m=er(b);b.aufheller(1.1);nahMakro(b);
  return t=>{S.signal('g','r');S.nah[0].fahre(-6.75);S.fern[0].fahre(8-t*8.6);const z=weich(1.55,1.75,t);S.k1.stelle(t,{zittern:1.15*z});
    lugt(m,K1,t,{b:.80,tief:.12});m.schau([K1.x,K1.y,K1.z],1);const k=weich(.55,1.25,t),T0=V(K1.x+.020,K1.y-.0014,K1.z-.004),P=T0.clone().add(V(-.02,-.06,-.13).multiplyScalar(1-k)).add(V(-.012*weich(1.3,1.62,t)*(1-weich(1.95,2.15,t)),-.008*Math.exp(-Math.pow((t-1.98)/.09,2)),0));if(z)P.add(V(0,.0004*Math.sin(t*150),0));
    tippe(m,'r',P,V(.30,.36,.88),V(-.1,1,-.4),{ellbogen:V(-.5,-1,-.3)});m.mimik('staunen',1,{t});
    const q=weich(0,1.3,t);unterKam(b,K1,t,{h:lerp(.200,.222,q)-.016*stufe(1.3,3.0,t),dx:.045,dz:lerp(.045,.0,q)+.012*Math.sin(t*.9)*q,zx:lerp(-.002,-.021,q),zz:0,fov:36,roll:lerp(.85,0,q)+.05*Math.sin((t-1.3)*1.1)*q});b.fokus(V(K1.x,K1.y,K1.z))}}};

const szene4={name:'er staunt',ab:{satz:3,wort:'Grün',versatz:0},bau(b){const S=strasse(b,{autos:[3,2],weite:4.5,ziel:[1.0,.9,.2],weich:2});const m=er(b),f=sie(b),c=stock(b);b.aufheller(.8);b.cam.near=.06;b.cam.updateProjectionMatrix();
  const tR=b.zeit(4,'Rot')-.65,bahn=w=>{const x=K2.x-.103+w;return[x,-.345-.8*weich(5.2,6.5,x)]};
  return t=>{const rot=t>tR,g2=t>.85;S.signal(rot?'r':'g',g2?'g':'r');const v=Math.max(0,t-tR-.02);S.nah[0].fahre(-6.6+2.7*v*v+1.4*v);S.nah[1].fahre(-12.6+2.5*v*v+.8*v);S.nah[2].fahre(-19.5);S.fern[0].fahre(t<.6?3.6-12*t:-10);S.fern[1].fahre(4.25+Math.max(0,(1-t))*7);S.k1.stelle(t,{zittern:rot?0:1});S.k2.stelle(t,{zittern:g2?1:0,warten:g2?0:1});
    lugt(m,K1,t,{b:.60+.03*Math.sin(t*5)*(1-stufe(tR,tR+.3,t)),tief:.10,dr:.06,ab:.69});const zu=t<.75?[K1.x-.03,K1.y+.02,K1.z]:t<tR+.12?[-2.1,1.30,.3]:[5.4,2.9,.4];const kk=weich(.6,.95,t),kr=weich(tR+.05,tR+.45,t);const A=V(K1.x-.05,K1.y+.02,K1.z+.1),B=V(-2.1,1.32,.45),C=V(.4,1.95,1.9),kz=weich(tR+.60,tR+.85,t);m.schau(A.lerp(B,kk).lerp(C,kr).lerp(V(-2.0,1.27,.2),kz),.8);aufKnie(m,'l');
    tippe(m,'r',V(K1.x+.012,K1.y-.0014,K1.z-.002),V(.30,.36,.88),V(-.1,1,-.4),{ellbogen:V(-.5,-1,-.3)});
    mf(m,t,[[0,'staunen',1],[.75,'begeistert',1],[tR+.25,'schock',.8],[tR+.85,'sprachlos',1]],1.1);
    const w=1.2*Math.max(0,t-1.05);if(w>0)geht(f,c,S,.12+w,bahn);else{f.position.set(K2.x-.09,.12,-.338);f.rotation.y=.86;f.stehen(t+2,{drehen:.60,beugen:.14});f.schau([9,1.6,1.5],.5);tippe(f,'r',V(K2.x,K2.y-.0014,K2.z),V(.62,.32,.72),V(-.20,1,-.26),{ellbogen:V(-.5,-1,-.2)});stehtStock(f,c,S)}f.mimik('schmunzeln',.8,{t});
    const q=weich(tR-.1,tR+.7,t);kam(b,misch([-2.02,1.26,.15],[-1.90,1.20,.14],stufe(0,3,t)),misch([-.55,1.27,.03],[-.50,1.38,.06],q),lerp(42,45,q),{t,wackeln:.006});const kp=m.k.kopf.getWorldPosition(V());b.fokus(q>.05&&q<.55?V(3,1.4,.0):kp)}}};

const szene5={name:'er drückt',ab:{satz:5},bau(b){const S=strasse(b,{autos:[2,1],weite:.8,ziel:[K1.x,K1.y-.05,K1.z],weich:2,halte:false});const m=er(b);b.aufheller(1.0);nahMakro(b);const tk=b.zeit(5,'drückt')+.10;
  return t=>{S.signal('r','r');S.nah[0].fahre(-14+t*9.5);S.nah[1].fahre(-24+t*9.5);S.fern[0].fahre(8-t*8.6);const dr=stufe(tk-.06,tk,t)*(1-stufe(tk+.16,tk+.30,t));S.k1.stelle(t,{druck:dr,warten:t>tk?1:0});
    lugt(m,K1,t,{b:.80,tief:.12});m.schau([K1.x,K1.y,K1.z],1);const an=weich(.0,tk-.12,t),gl=weich(tk+.42,tk+.95,t);const P=V(K1.x+.020-.022*gl,K1.y-.0014-.0054*Math.exp(-Math.pow((gl-1)/.42,2))*gl+.0022*dr,K1.z-.003);P.add(V(-.03,-.055,-.05).multiplyScalar(1-an));
    tippe(m,'r',P,V(.34,.34,.87),V(-.1,1,-.4),{ellbogen:V(-.5,-1,-.3)});m.mimik('konzentriert',1,{t});
    const q=stufe(0,2,t);kam(b,misch([K1.x-.215,K1.y-.085,K1.z+.175],[K1.x-.175,K1.y-.095,K1.z+.190],q),[K1.x-.004,K1.y-.004,K1.z-.006],33,{t,wackeln:.003,schuettel:.0009*Math.exp(-Math.pow((t-tk)/.05,2))});b.fokus(V(K1.x-.01,K1.y,K1.z+.01))}}};

const szene6={name:'los',ab:{satz:6},bau(b){const S=strasse(b,{autos:[2,1],weite:5,ziel:[1.2,.9,.6],weich:2.4,busse:true});const m=er(b),f=sie(b),c=stock(b);b.aufheller(.4);const tl=.80;
  return t=>{const g=t>.06;S.signal(g?'g':'r','r');S.nah[0].fahre(-6.75-.3*Math.exp(-t*3));S.nah[1].fahre(-13);S.fern[0].fahre(-2-t*9);S.k1.stelle(t,{zittern:g?1:0,warten:g?0:1});S.stelleBus(13.4+15*Math.pow(1-clamp(t/2.6),1.8));
    f.position.set(12.75,.12,8.6);f.rotation.y=-2.2;f.stehen(t);f.schau([11,1.5,12],.6);stehtStock(f,c,S);f.mimik('schmunzeln',1,{t});
    const v=t-tl;if(v<0){m.position.set(K1.x-.60,.12,K1.z-.36);m.rotation.y=PI/2-.12;const sp=stufe(tl-.22,tl,t);m.stehen(t,{beugen:.22+.14*sp,tief:.03+.05*sp,drehen:.22*(1-sp)});m.fuss('l',m._p(.12,0,.14+.0*sp));m.fuss('r',m._p(-.12,0,-.16));const kk=t<.42?weich(.12,.28,t):1-1.9*weich(.42,.64,t);m.schau(m._p(2.6*kk,1.55-.25*(1-Math.abs(kk)),1.0+(t<.2?0:.2)),1);
      const ab=stufe(tl-.24,tl-.02,t);const h=tippe(m,'r',V(K1.x-.001,K1.y-.0068-.05*ab,K1.z-.0).add(V(-.22*ab,-.10*ab,0)),V(.86,.30,.40),V(-.26,1,-.17),{ellbogen:V(-.6,-1,.3)})}
    else{const w=3.3*Math.pow(v,1.35)+.25*v,ph=m.gehPhase(w,{laenge:1.05})+.30;const x=K1.x-.60+w;m.position.set(x,S.boden(x,-.4),K1.z-.36-.55*stufe(0,1.6,w));m.rotation.y=PI/2+.18*(1-stufe(.4,1.8,w));m.gehen(ph,{laenge:1.05,rennen:clamp(.35+v*1.6)});m.schau([12,1.3,9],.7)}
    mf(m,t,[[0,'staunen',1],[.35,'begeistert',.9],[.8,'entschlossen',1]]);
    const q=stufe(.7,1.7,t);kam(b,misch([-1.15,1.50,-2.75],[-1.05,1.60,-2.9],q),misch([-.92,1.32,0],[2.9,1.12,1.6],q),lerp(36,42,q),{t,wackeln:.006});b.fokus(m.k.kopf.getWorldPosition(V()),{blende:.45})}}};

// Er auf der Insel, ratlos: Arme hängen, Schultern sinken
const INSEL=[4.86,.12,-.20];
function strandet(m,t,{r=PI/2-.5,haenge=1}={}){m.position.set(...INSEL);m.rotation.y=r;m.stehen(t,{beugen:.10*haenge,tief:.015,neigen:.02*Math.sin(t*1.1)})}
const szene7={name:'Insel',ab:{satz:7},bau(b){const S=strasse(b,{autos:[3,3],weite:6,ziel:[4.6,.8,-.4],weich:2.6,busse:true});const m=er(b);b.aufheller(.4);const ta=.62,tS=b.zeit(7,'Schluss');
  return t=>{S.signal(t<.42?'g':'r','r');S.stelleBus(13.4);const vn=Math.max(0,t-.52);S.nah[0].fahre(-6.6+3.4*vn*vn+1.8*vn);S.nah[1].fahre(-12.6+3*vn*vn+1.2*vn);S.nah[2].fahre(-19+3*vn*vn);S.fern[0].fahre(4.6-(t+.12)*11.2);S.fern[1].fahre(17.5-t*11.2);S.fern[2].fahre(27-t*11);
    if(t<ta){const w=3.6*t-1.45*t*t,ph=m.gehPhase(w,{laenge:1.05})+.1;const x=INSEL[0]-1.70+w;m.position.set(x,S.boden(x,-.4),-.55+.35*stufe(0,ta,t));m.rotation.y=PI/2-.12;m.gehen(ph,{laenge:1.05,rennen:.95});m.schau([10,1.3,4],.6)}
    else{const v=t-ta,a=Math.exp(-v*2.4);m.position.set(INSEL[0],.12,INSEL[2]);m.rotation.y=PI/2-.12-.2*stufe(.5,1.2,v);m.stehen(t,{beugen:.12-.42*Math.exp(-v*5)*Math.cos(v*9)+.18*a*Math.sin(v*11),tief:.10*a+.015});m.fuss('l',m._p(.13,0,.20*a+.02),{spitze:-.25*Math.exp(-v*7)});m.fuss('r',m._p(-.13,0,-.12*a));
      for(const [n,s] of [['l',1],['r',-1]]){const w=v*13+(s>0?0:2.2),q=stufe(.55,1.05,v);const p=V(s*(.52+.0*a),1.30+.24*Math.sin(w)*a,.12+.26*Math.cos(w)*a),h=V(s*.27,.95,.10);p.lerp(h,q);m.hand(n,m._p(p.x,p.y,p.z),{finger:nl(m._r_(s*.9,.3,.2),m._r_(s*.1,-1,.15),q),flaeche:nl(m._r_(0,-1,.2),m._r_(-s,0,0),q)});m.finger(n,.12+.15*q,{spreiz:.8*(1-q)})}m.schau(v<.55?m._p(.2,1.1,2.2):[9.9,2.7,.3],.8)}
    mf(m,t,[[0,'entschlossen',1],[ta-.05,'schock',1.1],[tS-.1,'sprachlos',1.1]]);
    const q=weich(.75,1.9,t);kam(b,misch([8.05,1.35,-1.55],[8.25,3.15,-2.65],q),misch([Math.min(4.75,m.position.x+.35),1.22,-.25],[4.8,.95,.22],q),lerp(40,43,q),{t,wackeln:.006,schuettel:.01*Math.exp(-Math.pow((t-ta)/.12,2))});b.fokus(m.k.kopf.getWorldPosition(V()))}}};

const szene8={name:'Bus fährt ab',ab:{satz:7,wort:'und'},bau(b){const S=strasse(b,{autos:[2,1],weite:6,ziel:[6.2,.9,2.5],weich:2.4,busse:true});const m=er(b),f=sie(b);b.aufheller(.4);const tf=b.zeit(7,'fährt')-.15;S.bus.add(f);const w=new Mensch({gesicht:'Emil',alter:58,outfit:'hemd'});S.bus.add(w);
  return t=>{S.signal('r','r');S.nah[0].fahre(-7+t*8.6);S.nah[1].fahre(-17+t*8.8);S.fern[0].fahre(-3-t*8);const v=Math.max(0,t-tf);S.stelleBus(13.4-1.9*v*v-.5*v);S.bus.updateMatrixWorld(true);
    w.position.set(.62,.54,4.60);w.sitzen(t,.56,{beugen:.13});for(const [n,q] of [['l',1],['r',-1]]){w.hand(n,w._p(q*.18,.83,.29),{finger:w._r_(-q*.3,.5,.8),flaeche:w._r_(-q*.7,-.2,.6)});w.finger(n,.7)}w.schau(S.bus.localToWorld(V(.3,1.6,14)),.7);w.mimik('neutral',1,{t});
    f.position.set(.98,.42,-.92+.0);f.rotation.y=0;f.sitzen(t,.46);f.mimik('schmunzeln',1,{t});
    strandet(m,t,{r:PI/2-.62,haenge:.4});const k=weich(tf+.05,tf+.45,t),k2=weich(tf+.8,tf+1.25,t);const A={p:m._p(-.30,.92,.12),f:m._r_(0,-1,.15),fl:m._r_(1,0,0),e:m._r_(-.5,-.4,-1)},B={p:m._p(-.24,1.46,.44),f:m._r_(-.05,.75,.6),fl:m._r_(.1,-.5,.8),e:m._r_(-.6,-.9,-.1)};ueber(m,'r',A,B,k*(1-k2));m.finger('r',.12,{spreiz:.7});m.schau(S.bus.position.clone().add(V(0,1.6,-3)),.9);mf(m,t,[[0,'sprachlos',1],[tf,'flehen',1]]);
    const q=stufe(0,1.8,t);kam(b,misch([3.62,1.92,-1.42],[3.75,1.86,-1.30],q),misch([8.1,1.42,4.8],[7.7,1.42,3.9],q),44,{t,wackeln:.006});b.fokus(S.bus.position.clone().add(V(-1,1.4,-3)),{blende:.25})}}};

const szene9={name:'mit ihr drin',ab:{satz:8},bau(b){const S=strasse(b,{autos:[1,1],weite:7,ziel:[6.5,1.2,0],weich:2.4,busse:true,innen:true,halte:false});const m=er(b),f=sie(b),c=stock(b);b.aufheller(.9);S.bus.add(f);b.cam.near=.06;b.cam.updateProjectionMatrix();
  return t=>{S.signal('r','r');const z=-1.0-2.7*t;S.stelleBus(z);S.nah[0].fahre(2+t*8);S.fern[0].fahre(-30);const B=S.bus,rue=.010*Math.sin(t*9);B.updateMatrixWorld(true);const L=(x,y,z)=>B.localToWorld(V(x,y,z));
    f.position.set(.98,.42,-.92);f.sitzen(t+1,.47,{beugen:-.03+rue});f.schau(L(.2,1.45,1.2),.55);
    const Sp=L(.90,BOD+.002,-.16),Gp=L(.93,1.10,-.42);c.stelle(Sp,Gp);const a=Gp.clone().sub(Sp).normalize();halte(f,'l',Sp.clone().addScaledVector(a,LSTOCK-.42),a,f._r_(-1,0,.1),{ellbogen:f._r_(.6,-.6,-.6)});
    mf(f,t,[[0,'schmunzeln',.9],[.55,'schmunzeln',1.2]]);
    strandet(m,t+2,{r:PI/2+.2*clamp(1-t)});m.schau(L(1.0,1.5,-.9),1);m.mimik('sprachlos',1.1,{t});
    kam(b,L(-.52,1.60+rue*.4,.62).toArray(),L(1.0,1.36,-.98).toArray(),44,{t,wackeln:.004});b.fokus(f.k.kopf.getWorldPosition(V()),{blende:.4})}}};
const BOD=.42;

const szene10={name:'die Kugel',ab:{satz:9},bau(b){const S=strasse(b,{autos:[1,1],weite:1.0,ziel:[K1.x,K1.y-.05,K1.z],weich:2,halte:true});const m=er(b);b.aufheller(1.0);nahMakro(b);const tP=b.zeit(10,'Pfeil'),tK=b.zeit(10,'Kugel');
  const W=[[0,[5.98,1.60,-.98],[4.90,1.60,-.19],24],[.62,[5.84,1.66,-1.02],[4.88,1.62,-.18],24],[1.15,[1.25,1.72,1.75],[K1.x+.05,1.27,.28],36],[tP-.12,[K1.x-.02,K1.y-.17,K1.z+.52],[K1.x,K1.y-.01,K1.z],34],[tP+.55,[K1.x+.075,K1.y-.17,K1.z+.13],[K1.x-.005,K1.y,K1.z],34],[tK+.10,[K1.x+.040,K1.y-.070,K1.z+.062],[K1.x-.002,K1.y-.004,K1.z],34],[9,[K1.x-.02,K1.y-.066,K1.z+.070],[K1.x-.002,K1.y-.004,K1.z],34]];
  return t=>{S.signal('r','r');S.nah[0].fahre(8+t*9);S.fern[0].fahre(-6-t*9);S.k1.stelle(t,{});strandet(m,t,{r:PI/2+.45,haenge:1});m.schau([6.0,1.56,-1.1],.8);mf(m,t,[[0,'sprachlos',.8],[.25,'verwirrt',1]],1.1);
    let i=0;while(i<W.length-2&&W[i+1][0]<t)i++;const [a,p0,z0,f0]=W[i],[e,p1,z1,f1]=W[i+1],u=i===5?clamp((t-a)/1.6)*.55:w2(clamp((t-a)/(e-a)));kam(b,misch(p0,p1,u),misch(z0,z1,u),lerp(f0,f1,u),{t,wackeln:.002});b.fokus(t<.75?m.k.kopf.getWorldPosition(V()):V(K1.x,K1.y-.004,K1.z))}}};

const szene11={name:'Riesenpfeil',ab:{satz:11},bau(b){const S=strasse(b,{autos:[2,2],weite:9,ziel:[4.75,0,-1.4],weich:2.2,baeume:[[-1.5,-12.5],[15.4,3.4],[15.2,-7]]});const m=er(b);b.aufheller(.35);const s=128,R=pfeil(true,1);R.scale.setScalar(s);b.s.add(R);const st=[];R.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;st.push(o)}});const tI=b.zeit(12,'Insel'),tA=b.zeit(12,'Ampel');
  // Pfeil wenden: Kugel nach oben, Spitze weiter nach +x
  R.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Z.clone().negate(),Y.clone().negate(),X.clone().negate()));
  return t=>{S.signal('r','r');S.nah[0].fahre(-9);S.nah[1].fahre(7+t*2.5);S.fern[0].fahre(5.0);S.fern[1].fahre(-9-t*3);
    const k=weich(.10,tI-.05,t),y=lerp(4.9,.02,k*k*(2-k));R.position.set(4.75+.002*s,y,-1.6);R.rotation.z+=0;const aus=stufe(tI-.15,tI+.42,t);for(const o of st)o.material.opacity=1-aus;R.visible=aus<.999;if(R.kugel)R.kugel.material.opacity=1-stufe(tI-.35,tI+.05,t);
    m.position.set(4.80,.12,-.30);m.rotation.y=PI/2;const du=stufe(.6,1.1,t)*(1-stufe(tI+.1,tI+.6,t));m.stehen(t,{beugen:.25*du,tief:.03+.16*du});if(du>.02){for(const [n,q] of [['l',1],['r',-1]]){const A=m._p(q*.30,.92,.1),B=m._p(q*.17,1.60-.16*du,.22);m.hand(n,A.lerp(B,du),{finger:nl(m._r_(0,-1,.1),m._r_(-q*.5,.75,.1),du),flaeche:nl(m._r_(-q,0,0),m._r_(0,.6,.8),du),ellbogen:m._r_(q*.9,-.4,.3)});m.finger(n,.15)}}
    const kk=weich(tI+.10,tA+.35,t);const bl=V(4.8,9,-1).lerp(V(9.7,2.75,.4),weich(tI+.1,tI+.6,t));m.schau(bl,.95);mf(m,t,[[0,'staunen',1.1],[.7,'angst',1],[tI+.35,'verwirrt',1],[tA,'geistesblitz',1]]);
    kam(b,misch([-2.9,15.6,-1.55],[3.15,1.74,-.80],kk),misch([5.6,0,-1.55],[9.7,2.15,.48],Math.pow(kk,1.5)),lerp(44,37,kk),{t,wackeln:.003});b.fokus(kk<.6?V(4.75,1,-1.6):m.k.kopf.getWorldPosition(V()).lerp(V(9.7,2.9,.3),weich(tA+.05,tA+.35,t)))}}};

const szene12={name:'Fast',ab:{satz:13},bau(b){const S=strasse(b,{autos:[2,2],weite:2.6,ziel:[-.75+VERSATZ,1.0,-.05],weich:1.6});const m=er(b);b.cam.near=.06;b.cam.updateProjectionMatrix();b.aufheller(.35);const D=b.dauer;const tK=b.zeit(13,'kapiert'),tF=b.zeit(14,'Fast');
  return t=>{S.signal('r','r');S.nah[0].fahre(-12+t*8.2);S.nah[1].fahre(-30+t*8.4);S.fern[0].fahre(1.5-t*9);S.fern[1].fahre(23-t*8.6);S.k2.stelle(t,{warten:1});
    const k=weich(.72,1.18,t),nick=.10*Math.max(0,Math.sin((t-.05)*7.6))*(1-k);haemmer(m,K2,t,1,S,{bl:0,blende:0,blick:[K2.x+lerp(.2,.55,k),lerp(1.50,1.42,k)-nick,K2.z+lerp(2.2,1.0,k)]});
    // aus dem klugen Stand in die Schlaghaltung
    if(k<1){m.stehen(t,{beugen:lerp(.05,.39,k),drehen:lerp(.0,.06,k),tief:lerp(.015,.085,k),neigen:.02});m.fuss('l',m._p(.12,0,lerp(.05,.16,k)));m.fuss('r',m._p(-.12,0,lerp(.0,-.14,k)),{spitze:.12*k});m.schau([K2.x+lerp(.2,.55,k),lerp(1.62,1.42,k)-nick*1.6,K2.z+lerp(2.2,1.0,k)],.85)}
    const P=V(K2.x-.066,K2.y+.090,K2.z+.004),Q=P.clone().add(V(-.10,.215,.02));
    // rechts: erst gehobener Zeigefinger, dann Faust; links: hängt, dann Blende
    {const h=faust(m,'r',Q,V(-.77,1,.05),V(0,0,-1),{ellbogen:V(-.45,-.75,.55)});if(k<1){const A={p:m._p(-.27,1.30,.30),f:m._r_(.05,1,.12),fl:m._r_(.5,0,.86),e:m._r_(-.7,-1,.1)},B={p:h,f:V(-.77,1,.05).normalize(),fl:V(0,0,-1),e:V(-.45,-.75,.55)};ueber(m,'r',A,B,k,.05);m.finger('r',lerp(.86,1,k),{zei:lerp(.02,1,k),dau:lerp(.75,.95,k)})}}
    {const p=blende(m,'l',{vor:.108,hoch:.046,ellbogen:m._r_(.62,-.62,.42)});if(k<1){const q=m.k.ha_l.getWorldQuaternion(new T.Quaternion());const H=m.form.hand.l,A={p:m._p(.27,.90,.08),f:m._r_(.05,-1,.12),fl:m._r_(-1,0,0),e:m._r_(.5,-.4,-1)},B={p,f:H.f.clone().applyQuaternion(q),fl:H.p.clone().applyQuaternion(q),e:m._r_(.9,-.45,.25)};ueber(m,'l',A,B,k,0);m.finger('l',lerp(.25,.10,k),{dau:.25,spreiz:-.9*k,kle:.14})}}
    mf(m,t,[[0,'selbstsicher',1],[.95,'genervt',.95],[tF-.45,'verlegen',.9],[D-.42,'genervt',.95]]);
    const q=weich(.35,1.25,t),A=[K2.x-.05,1.52,1.75],Az=[K2.x-.42,1.50,0],o=VERSATZ;kam(b,misch(A,[-.90+o,1.16,1.78],q),misch(Az,[-.735+o,1.345,0],q),lerp(33,38,q),{t:t-D,wackeln:.004});b.fokus(V(-.85+o,1.5,.05))}}};
// ---------- Ton: nur gespeicherte Klänge, Zeiten in Filmsekunden, verankert am jeweiligen Satzanfang
const SATZ=[.2,4.52,8.76,10.312,15.126,17.52,19.446,21.16,24.8,25.96,27.48,29.56,30.52,33.08,35.011];
const k=(klang,z,vol,o={})=>{let i=0;while(i<14&&SATZ[i+1]<=z)i++;return{klang,ab:{satz:i},versatz:+(z-SATZ[i]).toFixed(3),vol,...o}};
// Zeitpunkte, an denen der Weg w(t) eine halbe Gangphase vollendet (dann setzt ein Fuß auf)
const tritte=(von,bis,ph,off=0)=>{const a=[];for(let t=von,p=ph(0)*2+off;t<bis;t+=.005){const q=ph(t-von)*2+off;if(Math.floor(q)>Math.floor(p))a.push(t);p=q}return a};
const STEIN=['horror-schritt_absatz_2','horror-schritt_stein_3','horror-schritt_absatz_1','horror-schritt_stein_4'],SV=[.1,.02,.02,.02];
const schritt=(z,vol,i,o={})=>k(STEIN[i%4],z-SV[i%4],vol*(.88+.24*zufall(i,7)),{dauer:.34,raus:.12,tempo:.94+.12*zufall(i,9),...o});
const g1=t=>(.12+1.22*t-.16*(1-Math.exp(-t*3)))*.6/.6/.94,g4=t=>(.12+1.2*t)/.94;
const ton=[
  // Raumklang
  k('raum-einkaufsstrasse',0,.85,{dauer:24.8,rein:.05,raus:.25}),k('alltag-amb_altstadt',0,.5,{dauer:24.8,schleife:true,rein:.05,raus:.25}),
  k('horror-auto_innen',24.70,.34,{von:3,dauer:1.25,rein:.10,raus:.12}),
  k('raum-einkaufsstrasse',25.80,.85,{von:9,dauer:10.07,rein:.15,raus:.05}),k('alltag-amb_altstadt',25.80,.5,{von:2,dauer:10.07,schleife:true,rein:.15,raus:.05}),
  // Ampelticken, im ganzen Film gleich schnell
  k('neu-ampel_ticken',0,.20,{dauer:24.70,schleife:true}),k('neu-ampel_ticken',25.90,.20,{dauer:9.97,schleife:true}),
  // 0 haemmern
  ...TREFFER.map((z,i)=>k('neu-faust_kunststoff',z,(z>3?.80:.66)*(.9+.2*zufall(i,3)),{tempo:.95+.10*zufall(i,5)})),
  k('alltag-stoff_jacke',.20,.14),k('alltag-stoff_jacke_2',1.75,.14),k('mensch-schnauben_wut_2',2.32,.24),
  k('alltag-auto_vorbei',0,.34,{von:.95,dauer:5,raus:1}),
  k('neu-pfeil_brummen',4.12,.30,{dauer:.40,schleife:true,rein:.02,raus:.08}),
  // 1 sie geht
  ...tritte(4.46,7.25,g1).map((z,i)=>schritt(z,.34,i)),...tritte(4.46,7.25,g1,.69).map((z,i)=>k('neu-langstock',z,.32,{tempo:.96+.08*zufall(i,4)})),
  k('alltag-auto_vorbei',4.95,.24,{von:2,dauer:3.4,raus:1}),k('effekt-whoosh_sanft',6.66,.22),k('effekt-whoosh_sanft',7.50,.26),
  // 2 er schaut nach
  k('alltag-stoff_jacke_3',8.68,.34),k('alltag-stoff_jacke',9.35,.22),k('alltag-auto_vorbei',8.9,.16,{von:2.4,dauer:3,rein:.3,raus:1}),
  // 3 Pfeil
  k('effekt-whoosh_sanft',10.72,.20),k('alltag-taste_klick',12.41,.14),k('neu-pfeil_brummen',12.76,.36,{dauer:1.50,schleife:true,rein:.06,raus:.06}),
  // 4 er staunt
  k('neu-pfeil_brummen',14.24,.20,{dauer:1.83,schleife:true,rein:.03,raus:.05}),k('mensch-lachen_leise_mann_3',14.82,.30),
  ...tritte(15.27,16.6,g4).map((z,i)=>schritt(z,.10,i+1)),...tritte(15.27,16.6,g4,.69).map(z=>k('neu-langstock',z,.09)),
  k('mensch-erschrecken_mann_2',16.24,.34),k('alltag-auto_faehrt',16.10,.20,{dauer:1.6,rein:.35,raus:.5}),k('alltag-auto_vorbei',15.35,.40,{von:1.3,dauer:4,raus:1.4}),
  // 5 er drückt
  k('alltag-stoff_jacke_2',17.20,.18),k('alltag-klick_trocken',18.14,.62),k('alltag-taste_klick',18.50,.26),k('alltag-auto_vorbei',16.9,.18,{von:1.6,dauer:3.6,raus:1}),
  // 6 los
  k('neu-pfeil_brummen',19.45,.30,{dauer:.62,schleife:true,rein:.02,raus:.08}),k('mensch-aufatmen_mann_2',19.50,.30),k('alltag-stoff_jacke_3',19.42,.26),
  ...tritte(20.19,21.10,v=>(3.3*Math.pow(v,1.35)+.25*v)*.6/1.05+.30).map((z,i)=>schritt(z,.56,i)),
  k('effekt-engine',19.60,.18,{von:1,dauer:2.4,tempo:.72,rein:.5,raus:.8}),k('effekt-luftbremse',21.95,.18),
  // 7 Insel
  ...tritte(21.10,21.70,t=>(3.6*t-1.45*t*t)*.6/1.05+.1).map((z,i)=>schritt(z,.60,i+2)),k('effekt-skid',21.18,.30,{von:0,dauer:1.0,raus:.4,tempo:1.25}),
  k('alltag-stoff_jacke',21.16,.34),k('mensch-erschrecken_mann',21.72,.38),k('alltag-auto_vorbei',20.95,.44,{von:1.6,dauer:4,raus:1.6}),k('alltag-stoff_jacke_2',21.90,.20),
  // 8 Bus fährt ab
  k('effekt-hiss',23.02,.26,{dauer:.6,raus:.3}),k('neu-bus_faehrt_an',23.30,.60,{dauer:1.50,raus:.12}),k('alltag-stoff_jacke_3',23.02,.26),
  // 9 mit ihr drin
  k('neu-bus_faehrt_an',24.74,.16,{von:1.44,dauer:1.18,rein:.05,raus:.1,tempo:.9}),k('alltag-stoff_wolle',24.78,.14),
  // 10 die Kugel
  k('alltag-seufzer_mann',25.82,.34),k('effekt-whoosh_sanft',26.28,.30),k('effekt-whoosh_sanft',27.24,.24),k('effekt-ding',28.80,.24),k('alltag-auto_vorbei',24.0,.12,{von:1.9,dauer:3.4,raus:1.2}),
  // 11 Riesenpfeil
  k('effekt-whoosh2',29.62,.34,{tempo:.72}),k('mensch-erschrecken_mann_3',30.10,.24),k('horror-stahltuer_3',31.08,.40,{dauer:1.3,raus:.8}),k('effekt-whoosh_sanft',31.32,.26),k('alltag-stoff_jacke_2',31.10,.22),
  // 12 Fast
  k('alltag-stoff_jacke',33.28,.34),k('alltag-stoff_jacke_3',33.42,.22),k('alltag-auto_vorbei',31.3,.26,{von:.4,dauer:4.4,raus:1}),k('mensch-schnauben_wut_3',35.45,.24)
];
export default{stimmung:'lustig',musik:'musik-verspielt_1',szenen:[szene0,szene1,szene2,szene3,szene4,szene5,szene6,szene7,szene8,szene9,szene10,szene11,szene12],ton};
