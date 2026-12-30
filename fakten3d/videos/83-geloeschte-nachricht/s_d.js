import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,schnitt,PI,sin,cos,abs,exp,s1,haut,mund,achsen,mix,strecken,L,S,haeng,wo,steh,geh,mess,nick,pulse,nach,kopfP,hz,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import * as H from './hof.js';import {treppe,stufeOben,SH,ST,Z0,XR,XL,ZW} from './treppe.js';import {staub} from './s_a.js';
export const brilleAb=(m,u)=>{const g=m.zubehoer.brille;g.position.set(0,-.017*u,.0145*u);g.rotation.x=.16*u};
const alle=[
S('schreib',11,null,null,-.06,b=>{const O=treppe(b,{}),m=L.theo(b),d=L.ida(b),h=D.handy(b),be=D.besen(b);O.auf(1.35);h.zeig({name:'Anton',feld:D.SATZ,strich:true});const Tf=b.zeit(12,'freut'),TS=b.zeit(11,'ihm');
  return t=>{O.licht(1,.8);const vo=s1(t,.0,.34),st=s1(t,.10,.38),nk=nick(t,Tf-.05,3,.30,.16);
    steh(d,.31,.10,-.30,t+1,{beugen:.05+.10*vo,kopf:[.02+nk,0,-.05],drehen:-.05*vo});d.fuss('l',d._p(.12,0,-.10));d.fuss('r',d._p(-.10,0,.16*vo));d.updateMatrixWorld(true);
    steh(m,-.33,.02,.50,t,{beugen:-.05-.07*st,neigen:-.03*st,kopf:[.02,-.10*st,0],tief:.02+.02*st});m.fuss('l',m._p(.15,0,.06));m.fuss('r',m._p(-.13,0,-.14*st));m.updateMatrixWorld(true);
    const ru=.012*sin(t*31)*exp(-t*2);K.zweiHand(m,be,m._p(lerp(-.10,.12,st)+ru,lerp(.05,.30,st),.44),m._p(lerp(.10,-.10,st),lerp(1.22,1.33,st),.33),m._r_(.0,.2,1),{ab:lerp(.34,.22,st)});be.bieg(.012*sin(t*9),0);
    const HP=d._p(-.175,1.25,lerp(.28,.38,vo));K.halte(d,'r',h,HP,d._r_(.15,.12,1),V(.0,1,0).add(d._r_(0,0,-.12)));armMisch(d,'l',()=>haeng(d,'l'),()=>frei(d,'l',[.22,1.02+.03*sin(t*8),.32],[-.1,.3,1],[-.2,1,.1],[.8,-.7,-.2],.12,{spreiz:.3}),s1(t,.3,.6));
    m.schauFolge(t,[[0,h.position,.85],[TS+.25,kopfP(d),.8,.2],[Tf+.35,h.position,.8,.2]]);d.schauFolge(t,[[0,kopfP(m),.9]]);
    mf(m,t,[[0,'schreck',.8],[.45,'ertappt',1,.2],[Tf,'zagt',1.1,.25]]);mf(d,t,[[0,'bittet',1],[TS+.3,'bittet',1.1,.1],[Tf-.1,'strahlt',.9,.2]]);d.reden(t,{worte:[...b.worte(11),...b.worte(12).filter(w=>w.t0<b.zeit(12,'„Der')-.02)]});
    m.schoss(.05,.04*sin(t*3),t);kamBahn(b,t,[[0,[.0,1.38,2.40],[.0,1.22,-.1],43,0],[b.dauer,[.0,1.40,2.20],[.0,1.24,-.1],43,0]]);b.fokus(m.k.kopf,{blende:.25});mess(b,d.teile.hoodie,t,'Hoodie')}}),
S('kennt',12,'„Der',null,-.06,b=>{const O=treppe(b,{}),m=L.theo(b),be=D.besen(b),st=staub(b),kr=[0,1,2].map(i=>D.netz(b.s,new T.IcosahedronGeometry(.011-.002*i,0),D.ph('#c08a48',{roughness:1}),[.10+.028*i,.010,.62+.03*(i%2)]));const Tm=b.zeit(12,'mehr')+.42,Tk=Tm+.30;
  return t=>{O.licht(.9);const f=s1(t,Tk,Tk+.22),ph=.75+Math.max(0,t-Tk-.12)*2.15;const ruhig=()=>{steh(m,-.12,.10,.10,t,{beugen:.10,neigen:-.03,kopf:[.10+.10*s1(t,.1,.9),0,.06],tief:.02});m.fuss('l',m._p(.15,0,.05));m.fuss('r',m._p(-.14,0,-.05));m.updateMatrixWorld(true);K.zweiHand(m,be,m._p(-.02,.002,.42),m._p(.02,1.24,.27),m._r_(1,0,.1),{ab:.24});be.bieg(0,0)};
    if(f<=0)ruhig();else{misch(m,ruhig,()=>K.fegen(m,be,t,ph,{X:-.12,Z0:.10,yaw:.05,kopf:[.06,0,0],w:.26}),f);const q=K.fegeLage(ph,{w:.26});K.zweiHand(m,be,mix(m._p(-.02,.002,.42),m._p(q.x,q.y,q.z),f),mix(m._p(.02,1.24,.27),m._p(.07+.05*sin(2*PI*ph),1.27,.28),f),m._r_(1,0,.1),{ab:.24})}
    kr.forEach((k,i)=>{const u=clamp((t-Tk-.34-.05*i)/.7);k.position.set(.10+.028*i+u*(.7+.2*i),.010+.16*sin(PI*Math.min(1,u*1.6))*(u<.625?1:0),.62+.03*(i%2)+.2*u)});
    brilleAb(m,s1(t,.35,.95)*(1-s1(t,Tk+.05,Tk+.25)));m.schauFolge(t,[[0,V(.3,.9,2.4),.6],[Tm-.30,V(.12,.0,.64),.85,.24]]);mf(m,t,[[0,'traurig',1.1],[Tm-.05,'verdutzt',1,.12],[Tk+.05,'eifrig',1.1,.15]]);m.reden(t,{worte:b.worte(12).filter(w=>w.t0>=b.zeit(12,'„Der')-.02&&w.t0<b.zeit(12,'In')-.02)});
    st(t,f>=1?ph:-1,m);kamBahn(b,t,[[0,[.10,1.52,1.62],[-.08,1.50,.1],36,0],[Tm-.2,[.09,1.51,1.46],[-.08,1.50,.1],36,0],[Tk+.25,[.10,1.30,2.75],[-.02,1.02,.1],44,0],[b.dauer,[.10,1.29,2.85],[-.02,1.0,.1],44,0]]);b.fokus(m.k.kopf,{blende:.35})}}),
...[0,1,2].map(teil=>S(['versuch','dritte','mehr'][teil],[12,13,23][teil],teil?null:'In',null,-.06,b=>{const O=H.hofTag(b),P=[L.vJung(b),L.vFrau(b),L.vAlt(b)],X=[-.57,0,.57],h=P.map((_,i)=>D.handy(b,{farbe:['#2a2d33','#e8e4da','#4a3a30'][i]})),U=P.map(()=>H.umschlag(b));O.kiste.position.set(.06,0,.98);O.kiste.rotation.y=-.06;
  const TX=['Lange her!','Hallo du!','Na, alter Freund?'],Tw=teil?0:b.zeit(12,'wollten'),Ts=teil?0:b.zeit(12,'schreiben')-.2,TF=teil===1?b.zeit(13,'jeder')-.12:teil?b.zeit(23,'trauten')-.1:99,Td=teil===1?b.zeit(13,'Dritte'):99,fl=i=>teil===1?i===1:teil===2&&i>0,TFi=i=>TF+(i===2?.42:0),off=teil?4:0;
  const ru=gr3(b);
  return t=>{const T0=t+off;P.forEach((m,i)=>{const s=i-1;m.position.set(X[i],0,.02);m.rotation.set(0,-s*.10,0);m.updateMatrixWorld(true);
      const weg=teil===1&&i!==1?s1(t,Td+.15+.12*i,Td+.75+.12*i):0,bk=i===2?s1(t,Td+.75,Td+1.25):0;m.sitzen(T0+i,H.BK,{beugen:.16+.82*bk,kopf:[.10-.12*weg*(1-bk),0,.03*sin(T0+i)],neigen:0});m.fuss('l',m._p(.12,0,.44));m.fuss('r',m._p(-.12,0,.40));m.updateMatrixWorld(true);
      const HP=m._p(.02,lerp(.92,.60,weg),lerp(.34,.30,weg)),VO=m._r_(0,.80,-.60),AU=V(0,.60,0).add(m._r_(0,0,.80));K.halte(m,'l',h[i],HP,VO,AU);const n=teil?99:Math.round(TX[i].length*clamp((t-Tw+.5*i-.3)/1.7));h[i].zeig({name:'',kopf:['#5a4a8a','#2f7a5a','#8a3a34'][i],feld:TX[i].slice(0,n)});
      const an=!teil&&t<Ts,taTa=an?.5+.5*sin(t*(20+i*3)+i):fl(i)?1.2*(1-pulse(t,[TFi(i)+.02],.12,.18)):1.1+.25*sin(t*7+i);
      if(bk<=0&&!(teil&&i===0&&weg>0))armMisch(m,'r',()=>K.tippe(m,'r',h[i],[.010*sin(t*6+i)+(teil?.012:0),teil?D.KSEND[1]:-.030,D.KSEND[2]],taTa),()=>K.knie(m,'r'),weg);
      if(teil&&i===0&&weg>0)armMisch(m,'r',()=>K.tippe(m,'r',h[i],[.012,D.KSEND[1],D.KSEND[2]],1.1),()=>frei(m,'r',[.20,.66,.36],[.1,-.2,1],[0,-1,0],[.8,-.4,-.3],.3),weg);
      if(bk>0)armMisch(m,'r',()=>K.knie(m,'r'),()=>frei(m,'r',[.15,.54+.02*sin(t*20),.38],[-.1,-.9,.4],[-.8,0,-.2],[.8,.2,-.2],.5),bk);
      // Umschlag
      const u=s1(T0,1.0+.22*i,1.5+.22*i),q=U[i],B0=V(X[i],1.62+.02*sin(T0*2.2+i*1.7),.42);let Pz=mix(HP,B0,teil?1:u),sk=teil?1:u,rz=.10*sin(T0*1.7+i),ry=.2*sin(T0*1.3+i);
      if(fl(i)){const v=clamp((t-TFi(i))/1.05),e=v*v*(3-2*v);Pz=B0.clone().add(V(.10*sin(PI*e*2)+.55*e*e,-.10*sin(PI*Math.min(1,v*4))*(v<.25?1:0)+2.3*e*e,1.2*e));rz=-.5*e;sk=1+.4*e}else if(teil===1){const v=clamp((t-Td+.05-.06*i)/.85);Pz=B0.clone().add(V(.06*sin(v*9),-.62*v*v,-.0));rz+=.5*v*(i?1:-1);sk=1-s1(v,.72,1)}
      q.visible=sk>.02;q.position.copy(Pz);q.rotation.set(-.05,ry,rz);q.scale.setScalar(Math.max(.01,sk)*1.25);
      m.schauFolge(t,teil?[[0,fl(i)?h[i].position:B0,.8],[TFi(i)+.25,U[fl(i)?i:1].position.clone(),fl(i)?.8:.6,.2],...(teil===1&&i!==1?[[Td+.35,i?V(X[i]-.1,.0,.5):V(X[i]-.3,.4,.6),.8,.25]]:[])]:[[0,h[i].position,.85],[1.55+.2*i,B0,.7,.25],[Ts-.1,h[i].position,.8,.2]]);
      mf(m,t,teil?[[0,'nett',1.1],[fl(i)?TFi(i)-.1:teil===1?Td+.1:.8,fl(i)?'strahlt':teil===1?'klein':'schlau',1.1,.2]]:[[0,'tippt',.7],[.7,'nett',1.1,.4]])});
    ru.position.set(X[0]-.02,H.BK+.0,.14);const v=teil===1?s1(t,Td+.3,Td+.8):0;ru.position.set(lerp(X[0]-.36,X[0]-.02,v),lerp(H.BK,H.BK+.17,v),lerp(.05,.30,v));ru.rotation.set(-.12*v,.2,0);
    kamBahn(b,t,[[0,[teil?.02:-.05,1.28,teil?4.02:4.22],[.0,.95,0],43,0],[b.dauer,[.04,1.30,teil?3.96:4.04],[.01,.95,0],43,0]]);b.fokus(P[1].k.kopf,{blende:.12});mess(b,O.kiste.zeichen,t,'Kiste')}})),
S('zureden',14,null,null,-.06,b=>{const O=treppe(b,{}),m=L.theo(b),d=L.ida(b),be=D.besen(b);O.auf(1.35);const Tn=b.zeit(15,'Half'),Tw=b.zeit(16,'Was'),PE=.62;
  return t=>{O.licht(1,.8);// Theo fegt sich rückwärts die Treppe hinauf: je Stufe ein Schritt
    const s0=Math.min(4.999,1+t/PE),i=Math.floor(s0),u=s0-i,e=s1(u,.35,.95),y=SH*(i-1+e),z=lerp(i===1?.02:stufeOben(i-1).z,stufeOben(i).z,e)+.02,ph=t*2.0;
    m.position.set(-.50,y,z);m.rotation.set(0,.06,0);m.stehen(t,{beugen:.20+.03*sin(ph*2*PI),drehen:-.20*sin(2*PI*ph),tief:.05,kopf:[.02,0,0]});const st_=k=>{const a=k<1?.02:stufeOben(k).z;return[SH*Math.max(0,k),a]};for(const [n,s,v] of [['l',1,0],['r',-1,.18]]){const w=s1(u,.30+v,.74+v),[y0,z0]=st_(i-1),[y1,z1]=st_(i);m.fuss(n,V(-.50+s*.12,lerp(y0,y1,s1(w,0,.6))+.05*sin(PI*w),lerp(z0,z1,s1(w,.3,1))+.02))}m.updateMatrixWorld(true);
    const bs=Math.max(0,i-1),[yb,zb]=st_(bs);const w=.26*sin(2*PI*ph);K.zweiHand(m,be,V(-.50+w,yb+.012+.05*Math.max(0,-cos(2*PI*ph)),zb+(bs?.05:.10)),m._p(.09+.04*sin(2*PI*ph),1.22,.28),V(1,0,0),{ab:.24});be.bieg(-.04*cos(2*PI*ph),0);m.schoss(.10,.08*sin(2*PI*ph),t*4);m.gurtw(.3*sin(2*PI*ph),0);
    // Ida feuert an, klatscht, dann Stirn an den Geländerpfosten
    const kl=1-s1(t,Tn-.15,Tn+.15),mu=s1(t,Tw-.25,Tw+.20),h=abs(sin(t*7.4)),faust=s1(t,Tn-.9,Tn-.6)*(1-s1(t,Tn-.1,Tn+.1));
    steh(d,.50,.02+.0*mu,-.62,t,{y:0,beugen:.04+.05*h*kl+.20*mu,neigen:0,kopf:[-.10*kl+.42*mu,0,.05*sin(t*7.4)*kl],tief:.02+.03*h*kl});d.updateMatrixWorld(true);const c=.5+.5*cos(t*7.4*2);
    armMisch(d,'l',()=>frei(d,'l',[lerp(.010,.16,1-kl+kl*c*.55),lerp(1.06,1.22,.0),.34],[-.15,.75,.6],[-1,.1,0],[.7,-.7,-.1],.10),()=>haeng(d,'l'),1-kl);armMisch(d,'r',()=>frei(d,'r',[lerp(.010,.16,1-kl+kl*c*.55),1.06,.34],[-.15,.75,.6],[-1,.1,0],[.7,-.7,-.1],.10),()=>haeng(d,'r'),1-kl);
    if(faust>0)for(const n of ['l','r'])armMisch(d,n,()=>frei(d,n,[.12,1.06,.34],[-.15,.75,.6],[-1,.1,0],[.7,-.7,-.1],.10),()=>frei(d,n,[.24,1.42+.07*h,.16],[0,1,.1],[0,0,1],[.6,-.8,-.1],.9),faust);
    if(mu>0){const kn=V(XR+.03,1.05,Z0+.075);armMisch(d,'r',()=>haeng(d,'r'),()=>umfass(d,'r',V(XR+.03,1.0,Z0+.075),{achse:V(0,1,0),flaeche:d._r_(.3,0,1),ellbogen:d._r_(-.7,-.7,0)},{r:.045,f:.5}),mu)}
    d.schauFolge(t,[[0,kopfP(m),.85],[Tw-.2,V(.1,.7,-.2),.5,.25]]);mf(d,t,[[0,'strahlt',1.1],[Tn-.1,'verdutzt',.8,.2],[Tw-.15,'matt',1.2,.2]]);m.schauFolge(t,[[0,V(-.4,.2,.6),.7],[1.0,V(.4,1.2,.4),.5,.2],[1.45,V(-.4,.4,.4),.7,.2]]);mf(m,t,[[0,'eifrig',1],[1.0,'unschuld',1,.15],[1.5,'eifrig',1,.2]]);
    kamBahn(b,t,[[0,[.10,1.42,3.25],[.02,1.24,-.4],44,0],[Tn+.2,[.10,1.46,3.10],[.02,1.34,-.4],44,0],[b.dauer,[.14,1.45,2.85],[.06,1.36,-.4],44,0]]);b.fokus(d.k.kopf,{blende:.2})}}),
];
export const mehr=alle.find(s=>s.name==='mehr');export default alle.filter(s=>s!==mehr);
function gr3(b){const g=D.gr(b);D.bau(b,g,B=>{B.polster(.30,.40,.18,'nylon:#33506e'.replace('nylon','stoff'),[0,0,0],null,{r:.07,bauch:.35});B.polster(.22,.18,.07,'stoff:#2a4460',[0,.05,.105],null,{r:.03,bauch:.3});B.q(.20,.008,.006,'metall:#c9ced2',[0,.235,.142],null,{r:.002});B.rohr([[-.05,.39,0],[-.03,.45,0],[.03,.45,0],[.05,.39,0]],.009,'stoff:#24394f',{seg:14})});return g}
