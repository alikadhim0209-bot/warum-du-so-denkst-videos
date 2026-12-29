// Bilder 0–4: Krieg im Büro
import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,umfass,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,hook,L,D,P,S,X1,Y1,Z1,steh,sitzt,mf,haeng,auge,mess,stuhlAn,huefte,liegen,amKnopf,amRand,legR,schalenden,zitter,puls,fall,wegGeh} from './platz.js';
const {TH,RY}=P,max=Math.max,min=Math.min,floor=Math.floor;
export const YN=2.24;
// ---------- 0 Haken: Nora quer über dem Tisch, dreht auf Rot
const haken=S('00_haken',null,b=>{const R=P.raum(b,{vorn:false,jahr:2}),m=L.nora(b,{kurz:1}),SE=schalenden(b),W0=b.worte(0).slice(0,3),TD=b.zeit(0,'Dafür')-.06,da=D.dampf(b,6,.35),H=hook(b,'Krieg im Büro!',{oben:.085,bis:1.9,breite:.84,akzent:'Krieg'});R.be.position.set(.30,1.02,.52);R.be.visible=false;const bl=[0,1].map(i=>D.blatt(b,i));const TB=D.becher(b);const DR=max(.7,b.zeit(0,'wärmer')+.10);
  return t=>{R.re.dreh(lerp(-.75,1,s1(t,-.15,DR)));R.ve.setze(t*30,1,.4*sin(t*1.3));const e=s1(t,DR+.05,DR+.35);
    liegen(m,[-.56,TH+.125+.01*sin(t*7),.56],YN,t,{auf:.75+.10*e,kopf:[-.30,-.10,.10*sin(t*3)],strampel:.12});
    flach(m,'r',V(-.50,TH+.012,.72),{finger:V(.9,0,-.4).normalize(),flaeche:V(0,-1,0),ellbogen:V(.2,.6,1)},.10);
    amKnopf(m,'l',R.re,{w0:.55,ell:V(-.2,-1,-.1)});
    m.schauFolge(t,[[-9,V(.35,1.5,.35),.80],[DR-.02,V(.86,1.55,1.0),.8,.2]]);mf(m,t,[[0,'zunge',1],[.30,'stur',.7],[DR,'selig',1]]);if(t>.10&&t<TD)m.reden(t,{worte:W0});
    // Becher vorn auf dem Tisch
    TB.position.set(-.02,1.035,.62);TB.visible=false;
    bl.forEach((q,i)=>{const u=t*.9+i*.5+.2;q.position.set(-1.05+.12*sin(u*3+i),1.62-.45*u*.6-.05*i,.35+.3*i+.1*cos(u*4));q.rotation.set(-1.1+.5*sin(u*5+i),u*1.6+i,.4*sin(u*4),'YXZ');q.biege(1,u)});
    kamBahn(b,t,[[-1,...P.K0],[0,...P.K0],[2.2,[1.10,1.58,1.40],[-.17,1.34,.18],43]]);SE(m,t);H(t)}});
// ---------- 1 zurück über den Tisch
const klettern=S('01_klettern',0,b=>{const R=P.raum(b,{vorn:false,jahr:2,becher:false}),m=L.nora(b,{kurz:1}),SE=schalenden(b),st=D.stifte(b),TB=D.becher(b),da=D.dampf(b,6,.35);const bl=[0,1,2,3,4].map(i=>D.blatt(b,i));const TK=b.zeit(0,'klettert')-.05,E=b.dauer;R.re.dreh(1);TB.position.set(-.60,TH,1.48);TB.rotation.y=.70;TB.scale.setScalar(1.3);
  return t=>{R.ve.setze(t*30,1,.4*sin(t*1.3));const u=s1(t,-.3,E*.80),x=lerp(-.72,-1.17,u),z=lerp(.70,.86,u),r=sin(t*8.5);liegen(m,[x,TH+.13+.02*abs(sin(t*8.5)),z],lerp(YN,1.72,u),t,{auf:.62-.1*u,kopf:[-.35,0,.10*r],strampel:.10,knie:.25+.55*u,dreh:.16*r});
    for(const [n,s] of [['l',1],['r',-1]]){const g=max(0,s*r);flach(m,n,V(x+.36-.04*s*r,TH+.014+.05*g,z+(s>0?-.27:.22)-.06*u),{finger:V(.95,0,s>0?-.2:.1).normalize(),flaeche:V(0,-1,0),ellbogen:V(-.4,.6,s>0?-1:1)},.10)}
    m.schau(V(.1,1.45,2.7),.55);mf(m,t,[[0,'selig',1],[.5,'froh',1]]);
    // Stifthalter kippt vom Tisch
    const K=TK+.10,v=t-K,P0=V(-.80,TH,.44+0);st.position.copy(P0).add(V(.10,0,.70));const k=clamp(v/.28);st.h.position.set(0,.037*k,0);st.h.rotation.set(0,0,-PI/2*k*k);const rl=max(0,v-.26);st.h.position.x=.05*k+.35*min(rl,.24);const ab=fall(rl,.24);st.h.position.y-=min(ab,TH-.03);st.h.position.x+=rl>.24?min(.25,(rl-.24)*.45):0;st.h.rotation.x=rl*9;
    st.s.forEach((q,i)=>{const w=max(0,v-.20-.03*i),x0=.02*cos(i*2),z0=.02*sin(i*2);q.position.set(x0+.055*k+ .55*min(w,.30)+(w>.3?(w-.3)*.7:0),lerp(.004,.006,k)-min(fall(w,.30+.02*i),TH-.006),z0+.06*(i-2)*min(1,w*3));q.rotation.set(w*14,.3*(i-2)*min(1,w*3),lerp(.12*(i-2),-PI/2,min(1,k*1.1)),'YZX')});
    bl.forEach((q,i)=>{const w=max(0,t-.15-.10*i),y=max(.012,1.02-.62*w*(1+.1*i)+.10*sin(w*6+i)*(w>0?1:0)+.28*sin(PI*min(1,w*1.6)));q.visible=w>0||true;const l=y<=.013;q.position.set(lerp(-.80,-.15+.18*i,min(1,w*.9)),w>0?y:TH+.020,lerp(.55,1.55+.12*i,min(1,w*.9)));q.rotation.set(w>0&&!l?-PI/2+.6*sin(w*6+i):-PI/2,w*1.6+i*.4,w>0&&!l?.5*sin(w*5):0,'YXZ');q.biege(l||w<=0?0:1,w*2)});
    da.setze(V(-.60,TH+.18,1.48),t,{});SE(m,t,{l:.24});
    kamBahn(b,t,[[-1,[.02,1.30,2.28],[-.77,1.04,.80],50],[0,[.02,1.30,2.28],[-.77,1.04,.80],50],[E,[-.02,1.27,2.20],[-.78,1.03,.82],50]]);b.fokus(m.k.kopf,{blende:.3});mess(b,TB.z,t,'Becher')}},'Dafür');
// ---------- 2 Kaum sitzt sie, schleicht Murat
const schleichen=S('02_schleichen',1,b=>{const R=P.raum(b,{vorn:false,jahr:2}),m=L.nora(b),u=L.murat(b),TS=b.zeit(1,'schleicht'),E=b.dauer;R.re.dreh(1);const P0=[-.30,0,2.30];
  const Q=[[1.15,2.05],[.90,1.98],[.60,1.80],[.10,1.25],[-.26,.80]],bahn=new T.CatmullRomCurve3(Q.map(([x,z])=>V(x,0,z)),false,'centripetal'),LB=bahn.getLength();
  return t=>{R.ve.setze(t*30,1,.4*sin(t*1.3));const pl=1-exp(-max(0,t+.12)*7),fd=.05*exp(-max(0,t-.02)*6)*cos(t*16);R.stN.position.set(P0[0],-.0,P0[2]);const yaw=.12+.25*(1-pl)+.05*sin(t*1.6);R.stN.rotation.y=yaw;sitzt(m,P0,yaw,t,{hoehe:.50-.03*fd*8,beugen:-.04-.05*pl,kopf:[-.12,0,.10*sin(t*1.5)]});
    const hz=s1(t,.10,.55);for(const n of ['l','r'])armMisch(m,n,()=>frei(m,n,[.20,.62,.36],[-.2,-.2,1],[0,-1,0],[.7,-.3,-.6],.25),()=>frei(m,n,[.085,1.035+.012*sin(t*4),.215],[-.55,.80,.1],[-.35,.1,-1],[.75,-.55,.1],.62,{dau:.3}),hz);
    mf(m,t,[[0,'selig',1],[.55,'selig2',.9]]);
    const w=.02+.98*clamp((t-.15)/(E+.05)),s=LB*clamp(w),p=bahn.getPointAt(clamp(s/LB)),d=bahn.getTangentAt(clamp(s/LB));u.position.copy(p);u.rotation.set(0,Math.atan2(d.x,d.z),0);u.updateMatrixWorld(true);const ph=u.gehPhase(s,{laenge:.42});u.gehen(ph,{laenge:.42,beugen:.30});
    // hohe Knie, Hände wie Pfoten
    for(const [n,q] of [['l',1],['r',-1]]){const a=u.k['fu_'+n].getWorldPosition(V()),lo=u.worldToLocal(a.clone()),he=clamp((lo.y-.115)*9);if(he>.02)u.fuss(n,u._p(.10*q,lo.y-.11+.20*he,lo.z+.06*he),{spitze:.5*he})}
    const c=2*PI*ph;for(const [n,q] of [['l',1],['r',-1]])frei(u,n,[.17,1.16+.05*sin(c+q),.36+.05*q*cos(c)],[-.1,.15,1],[0,-1,.25],[.8,-.4,-.3],.45,{zei:.3});
    u.schauFolge(t,[[-9,m.k.kopf.getWorldPosition(V()),.8],[TS+.35,V(0,1.5,0),.8,.25],[TS+.85,V(-.3,1.45,3.7),.8,.25]]);mf(u,t,[[0,'schleich',1.1]]);
    kamBahn(b,t,[[-1,[-.02,1.45,4.55],[.02,1.06,1.8],39],[0,[-.02,1.45,4.55],[.02,1.06,1.8],39],[E,[.02,1.46,4.25],[.0,1.12,1.4],39]]);b.fokus(t<TS-.35?m.k.kopf:u.k.kopf,{blende:1.6})}});
// ---------- 3 Ein Grad kälter
const kaelter=S('03_kaelter',2,b=>{const R=P.raum(b,{vorn:false,jahr:2}),m=L.nora(b),u=L.murat(b),W0=b.worte(2).slice(0,3),TK=b.zeit(2,'kälter')+.12,E=b.dauer,TN=min(TK+.42,E-.75);
  return t=>{R.ve.setze(t*30,1,.4*sin(t*1.3));R.re.dreh(lerp(1,-1,s1(t,0,TK)));const h=s1(t,TK+.02,TK+.30);steh(u,[-.35,0,.43],2.05-.25*h,t,{beugen:.05-.10*h,kopf:[-.05,0,.04*sin(t*3)],neigen:.03*sin(t*5)*h});
    armMisch(u,'l',()=>amKnopf(u,'l',R.re,{w0:.45,tief:.036+.15*s1(t,TK,TK+.14)}),()=>frei(u,'l',[.30,1.78+.03*sin(t*9),.12],[.15,1,.1],[-.2,.1,1],[.9,-.2,.1],.12,{spreiz:.5}),s1(t,TK+.09,TK+.36));
    // rechte Hand wedelt mit dem Hemdsaum am Kragen
    const f=.5+.5*sin(t*17);frei(u,'r',[.10+.02*h,1.27+.012*f,.215+.055*f*(.3+.7*h)],[-.70,.25,-.10],[-.1,.0,-1],[.95,-.45,.1],.70,{dau:.4});
    u.schauFolge(t,[[-9,V(0,1.5,.05),.7],[TK,V(.86,1.6,.9),.75,.2]]);mf(u,t,[[0,'schlau',1.1],[TK,'selig2',1]]);if(t<TK+.05)u.reden(t,{worte:W0});
    // Nora schießt hoch
    const a=s1(t,TN,TN+.22),hp=puls(t,TN+.05,.34)*.10;R.stN.position.set(-1.82-.35*s1(t,TN+.05,TN+.45),0,1.42);R.stN.rotation.y=PI/2;const N1=()=>sitzt(m,[-1.80,0,1.42],PI/2-.1,t,{hoehe:.48,beugen:-.08}),N2=()=>steh(m,[-1.62,hp,1.42],PI/2-.02,t,{beugen:.10});misch(m,N1,N2,a);
    for(const n of ['l','r'])armMisch(m,n,()=>frei(m,n,[.16,.80,.30],[-.4,0,1],[0,-1,0],[.8,-.4,-.4],.3),()=>frei(m,n,[.30,1.28+.03*sin(t*21),.26],[.2,.8,.5],[-.3,.3,1],[.9,-.6,0],.10,{spreiz:.7}),a);m.schau(V(-.3,1.5,.4),.85);mf(m,t,[[0,'selig',1],[TN-.02,'empoert',1.15]]);
    const [p0,z0,f0]=P.K0;kamBahn(b,t,[[-1,p0,[z0[0]-.04,z0[1]+.13,z0[2]],f0],[max(TK+.34,TN-.12),p0,[z0[0]-.04,z0[1]+.13,z0[2]],f0],[TN+.12,[.95,1.55,.80],[-1.38,1.20,1.48],44],[E+.2,[.85,1.55,.84],[-1.38,1.20,1.48],42]]);b.fokus(t<TN+.02?u.k.kopf:m.k.kopf,{blende:1.2})}});
// ---------- 4 Seit drei Jahren: Zeitraffer, Kollegen schauen Tennis
export const kollegen=(b,o={})=>{const A=L.kolA(b),B=L.kolB(b),pc=D.popcorn(b);pc.position.set(-.03,TH+.001,3.42);const setze=(t,ziel,{beide=1,es=true,pop=true}={})=>{pc.visible=pop;sitzt(A,[-.31,0,3.86],PI,t,{beugen:.05});sitzt(B,[.29,0,3.86],PI,t+2,{beugen:.05});A.schau(ziel,.95);B.schau(ziel,.95);flach(A,'r',V(-.49,TH+.012,3.57),{finger:V(.2,0,-1),flaeche:V(0,-1,0),ellbogen:V(.6,-.2,.6)},.15);flach(B,'l',V(.08+.02,TH+.012,3.5),{finger:V(-.1,0,-1),flaeche:V(0,-1,0),ellbogen:V(-.5,-.2,.6)},.15);
    if(es)for(const [m,n,ph] of [[A,'l',0],[B,'r',.45]]){const u=(t*.75+ph)%1,k=s1(u,.10,.38)*(1-s1(u,.55,.85));kneif(m,n,mix(V(m===A?-.09:.10,TH+.17,3.43),mund(m).add(V(0,-.01,-.02)),k),{finger:mix(V(m===A?.5:-.4,-.8,-.5),V(m===A?-.3:.3,.55,.6),k).normalize(),flaeche:mix(V(0,-.3,-.7),V(0,-.2,.9),k).normalize(),ellbogen:V(m===A?.6:.8,-.7,.2)})}else{flach(A,'l',V(-.22,TH+.012,3.52),{finger:V(0,0,-1),flaeche:V(0,-1,0),ellbogen:V(.5,-.2,.6)},.15);flach(B,'r',V(.55,TH+.012,3.5),{finger:V(0,0,-1),flaeche:V(0,-1,0),ellbogen:V(.5,-.2,.6)},.15)}};return{A,B,pc,setze}};
const raffer=S('04_raffer',2,b=>{const R=P.raum(b,{jahr:0,wandV:false,licht:{ziel:[0,1,1.6],weite:3.4}}),m=L.nora(b),u=L.murat(b),K=kollegen(b),E=b.dauer;
  // n(t): Zahl der halben Runden, immer schneller
  const NN=10,n=t=>NN*(.35*clamp(t/E)+.65*Math.pow(clamp(t/E),2.1));
  return t=>{const x=n(t),i=floor(x),f=x-i;R.zeit([0,1,2,3][min(3,floor(x/NN*4.001))]??2,t);R.ve.setze(t*30,1,.4*sin(t*1.3));
    // i gerade: Nora ist dran, ungerade: Murat
    const dran=i%2,da=s1(f,0,.30)*(1-s1(f,.72,1));const zu=(q,s,e)=>{const A=s<0?[-.60,2.10]:[.60,2.10],B=[s*.34,.66],r=e;const yaw=r>.02&&f<.5?Math.atan2(B[0]-A[0],B[1]-A[1]):f>=.5&&r<.98?Math.atan2(A[0]-B[0],A[1]-B[1]):PI;q.position.set(lerp(A[0],B[0],r),0,lerp(A[1],B[1],r));q.rotation.set(0,r>.97||r<.02?PI+s*-.35:yaw,0);q.updateMatrixWorld(true);if(r>.97||r<.02)q.stehen(t,{beugen:.03});else q.gehen(q.gehPhase(r*1.45,{laenge:.7}),{laenge:.7,rennen:.6,beugen:.12});q.updateMatrixWorld(true)};
    zu(m,-1,dran===0?da:0);zu(u,1,dran===1?da:0);
    const dre=s1(f,.32,.62);R.re.dreh(dran===0?lerp(-1,1,dre):lerp(1,-1,dre));
    if(dran===0&&da>.8)amKnopf(m,'r',R.re,{w0:-.5});if(dran===1&&da>.8)amKnopf(u,'l',R.re,{w0:.5});
    for(const [q,s] of [[m,-1],[u,1]]){if(!((q===m?0:1)===dran&&da>.05)){for(const h of ['l','r'])huefte(q,h)}q.schau(V(0,1.5,0),.7);mf(q,t,[[0,'stur',1]])}
    const Z=V((dran===0?-1:1)*.95*(1-.35*da),1.4,1.2);const Zv=V(((dran===0?1:-1))*.95,1.4,1.2);K.setze(t,mix(Zv,Z,s1(f,0,.22)));
    b.kamera([0,1.86,6.15-.10*clamp(t/E)],[0,1.17,1.0],38,{t,wackeln:.001})}},'So');
export default [haken,klettern,schleichen,kaelter,raffer];
