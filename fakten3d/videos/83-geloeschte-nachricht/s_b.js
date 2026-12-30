import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,schnitt,PI,sin,cos,abs,exp,s1,haut,achsen,mix,L,S,haeng,wo,steh,geh,mess,nick,pulse,nach,kopfP,hz,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import {zimmer,TI,SITZ} from './zimmer.js';
const SX=-.10;// Theos Platz auf dem Sofa
export const tn=(b,s,w,n)=>{const [a,e]=[b.zeit(s,w[0]),b.zeit(s,w[1])];return t=>Math.round(n*clamp((t-a)/(e-a)))};
const sofa=(m,t,o={})=>{m.position.set(SX,0,-.02);m.rotation.set(0,o.yaw||0,0);m.updateMatrixWorld(true);m.sitzen(t,SITZ,{beugen:.20,kopf:[.10,0,0],...o});m.fuss('l',m._p(.14,0,.46));m.fuss('r',m._p(-.13,0,.40));m.updateMatrixWorld(true)};
const HP=m=>m._p(.02,.98,.40),VOR=V(0,.80,-.60),AUF=V(0,.60,.80);// Schirm schaut zu Theo hinauf
export default [
S('sofa',6,null,null,-.06,b=>{zimmer(b,{});const m=L.theo(b),h=D.handy(b),f=D.foto(b),lp=b.punkt([SX,1.2,.55],'#cfe2ff',.8,1.3);f.position.set(TI[0]-.02,TI[1]+.222,TI[2]+.12);f.rotation.set(-.12,PI,0,'YXZ');W.stuetze?.(b);D.bau(b,null,B=>{B.q(.05,.20,.012,'holz:#8a5530',[TI[0]-.02,TI[1],TI[2]+.19],[.32,0,0],{r:.003});B.q(.24,.012,.05,'holz:#8a5530',[TI[0]-.02,TI[1],TI[2]+.10],null,{r:.004})});
  const n=D.SATZ.length,Ta=b.zeit(6,'tippt')-.25,Tb=b.zeit(6,'seinen')-.10,Tf=b.zeit(6,'alten')-.12;
  return t=>{sofa(m,t);const u=clamp((t-Ta)/(Tb-Ta)),k=Math.round(n*u);K.halte(m,'l',h,HP(m),VOR,AUF);h.zeig({name:'Anton',feld:D.SATZ.slice(0,k),strich:u<1||(t%1)<.5});
    const an=u>0&&u<1,ph=t*7.2;K.tippe(m,'r',h,[lerp(.024*sin(t*5.1)+.008,.014,s1(t,Tb-.1,Tb+.1)),lerp(-.036+.008*sin(t*8.3),-.068,s1(t,Tb-.1,Tb+.1)),D.KSEND[2]],an?.5+.5*sin(ph*PI):1.4+1.6*s1(t,Tb,Tb+.2));
    m.schauFolge(t,[[0,h.position,.85],[Tf+.05,f.position,.75,.35]]);mf(m,t,[[0,'tippt'],[Tb-.2,'warm',1.1,.4]]);
    const Tn=b.zeit(6,'dieselbe')-.10,[c1,z1]=K.ueberH(h,.285,.046,.012),[c2,z2]=K.ueberH(h,.270,.046,.012);
    schnitt(b,t,[[0,[[0,[.36,1.14,1.72],[-.06,1.03,.05],36,0],[Tn,[.28,1.13,1.52],[-.07,1.05,.05],36,0]]],[Tn,[[Tn,c1,z1,57,0],[Tf,c2,z2,57,0]]],[Tf,[[Tf,[.03,1.02,.20],[.0,.475,1.0],38,0],[b.dauer,[.02,1.0,.28],[.0,.470,1.0],38,0]]]]);
    K.ich(m,t>=Tn&&t<Tf);m.visible=t<Tf;lp.intensity=t>=Tn&&t<Tf?.25:.8;b.fokus(t<Tn?m.k.kopf:t<Tf?h.position:f.position,{blende:.45});f.zeichen.visible=t<Tn||t>=Tf;if(t>=Tf)mess(b,f.zeichen,t,'Foto')}}),
S('loescht',7,null,null,-.06,b=>{zimmer(b,{sonne:[1.6,2.2,2.6],auf:.75});const m=L.theo(b),h=D.handy(b),lp=b.punkt([SX,1.12,.62],'#cfe2ff',1.0,1.4);const n=D.SATZ.length,Tl=b.zeit(7,'löscht'),Te=b.zeit(7,'sie')+.42,TS=Tl+.10,Tj=b.dauer-.66;
  return t=>{const u=clamp((t-Tl-.04)/(Te-Tl-.04)),k=Math.round(n*(1-u)),auf=s1(t,Tj,Tj+.42);const zit=t<Tl-.10?.0025*sin(t*47)+.0018*sin(t*71):0;
    const po=()=>sofa(m,t,{beugen:lerp(.20,.10,s1(t,Te,Te+.5))+.05*sin(PI*s1(t,Te-.05,Te+.9)),kopf:[.10-.22*s1(t,Te,Te+.4),0,0]});
    if(auf<=0)po();else misch(m,po,()=>{steh(m,SX,.36,.12,t,{beugen:.12,kopf:[.0,.35*s1(t,Tj+.3,b.dauer),0]});m.fuss('l',V(SX+.14,0,.44));m.fuss('r',V(SX-.13,0,.38))},auf);
    const HQ=mix(HP(m),m._p(.16,.94,.34),auf);K.halte(m,'l',h,HQ,VOR,AUF);h.zeig({name:'Anton',feld:D.SATZ.slice(0,k),strich:true,los:t>Tl-.03&&t<Te&&(t*9%1)<.5});
    const sp=s1(t,Tl-.14,Tl),ta=t<Tl-.14?.55+.25*sin(t*6):t<Tl?1.1*sin(PI*sp)+.1:t<Te?.10+.45*(.5+.5*cos(t*9*2*PI)):.6+2*s1(t,Te,Te+.3);const Z=[lerp(D.KSEND[0],D.KLOE[0],sp)+zit,D.KSEND[1]+zit*.6,D.KSEND[2]];const fr=s1(t,Te+.1,Te+.55);if(auf<.05)armMisch(m,'r',()=>K.tippe(m,'r',h,Z,ta),()=>K.knie(m,'r'),fr);else armMisch(m,'r',()=>haeng(m,'r'),()=>frei(m,'r',[.30,1.05,.34],[.2,.4,1],[-.3,-.8,.3],[.8,-.6,-.2],.3),auf);
    lp.intensity=1.0*(1-auf);m.schauFolge(t,[[0,h.position,.85],[Te+.45,V(-.2,1.5,2.4),.5,.3],[Tj+.12,V(1.7,.9,1.8),.8,.2]]);mf(m,t,[[0,'zagt',1.1],[Tl+.2,'angst',.8,.2],[Te+.05,'uff',1.1,.15],[Te+.62,'sehnt',.9,.25],[Tj+.05,'hektik',1.1,.15]]);
    const [c1,z1]=K.ueberH(h,.275,.046,.012),[c2,z2]=K.ueberH(h,.255,.043,.012);schnitt(b,t,[[0,[[0,c1,z1,57,0],[TS+.5,c2,z2,57,0]]],[Te-.02,[[Te-.02,[.10,1.20,1.78],[-.09,1.10,0],34,0],[Tj,[.06,1.22,1.70],[-.09,1.12,0],34,0],[b.dauer,[.10,1.42,2.42],[-.06,1.42,.3],38,0]]]]);
    K.ich(m,t<Te-.02);if(t<Te-.02)lp.intensity=.25;b.fokus(t<Te-.02?h.position:m.k.kopf,{blende:.55})}}),
];
