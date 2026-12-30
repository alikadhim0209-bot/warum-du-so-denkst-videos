import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,schnitt,PI,sin,cos,abs,exp,s1,haut,achsen,mix,hook,L,S,haeng,wo,steh,geh,mess,nick,pulse,nach,kopfP,hz,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import {treppe,stufeOben,SH,ST,Z0,XR,XL,ZW,TX,TB,SCH1,SCH2,HP,ZB,NTX} from './treppe.js';
// gemeinsame Kamera von Bild 0 und Schlussbild
export const KN=[[.03,1.54,1.68],[-.03,1.500,0],40,0],KW=[[.08,1.23,3.28],[.04,.99,-.1],44,0],EI=V(.37,0,.36);
export const X0=-.09,ZT=.10;
// Borsten vor der Linse: u=1 füllen das Bild, u=0 am Boden. seit = Lage quer zur Linse (Welt-x)
export function linse(b,m,be,t,u,{seit=0,ph=0,tief=.16,ab0=.24,fo={}}={}){const c=b.cam;c.updateMatrixWorld(true);const vor=V(0,0,-1).applyQuaternion(c.quaternion),re=V(1,0,0).applyQuaternion(c.quaternion),f=K.fegeLage(ph,fo),Bo=m._p(f.x,f.y,f.z),L1=c.position.clone().addScaledVector(vor,tief).addScaledVector(re,seit).add(V(0,-.035,0));const B=Bo.lerp(L1,u).add(V(0,.10*sin(PI*u),0)),G=m._p(...[0,1,2].map(i=>lerp([.07,1.27,.28][i],[-.20,1.14,.20][i],u)));K.zweiHand(m,be,B,G,mix(m._r_(1,0,0),V(.25,1,0),u*.55),{ab:lerp(ab0,.22,u)});be.bieg(lerp(0,.05,u),-.01)}
export const koerperL=(m,t,u,{yaw=.0,kopf=[0,0,0]}={})=>{steh(m,X0,ZT,yaw,t,{beugen:lerp(.17,.05,u),drehen:-.16*u,tief:.05,kopf});m.fuss('l',m._p(.17,0,.10),{drehung:.25});m.fuss('r',m._p(-.16,0,-.10),{drehung:.25});m.updateMatrixWorld(true)};
// Pirouette: p 0..1, eine volle Drehung im Bademantel, Besen senkrecht vor der Brust. Endet in Blickrichtung +z
export function pirouette(m,be,t,p,{X=X0,Z=ZT,kopf=[0,0,0]}={}){const e=p<=0?0:p>=1?1:p*p*(3-2*p),v=p<=0||p>=1?0:6*p*(1-p)/1.5;const yaw=2*PI*e;wo(m,X,Z,yaw,.055*sin(PI*clamp(p)));m.stehen(t,{beugen:.02,tief:.03,kopf});m.fuss('l',m._p(.10,0,.05),{spitze:.45*v,abrollen:'ballen'});m.fuss('r',m._p(-.13,.10*v,-.06-.10*v),{spitze:.5*v});m.updateMatrixWorld(true);K.zweiHand(m,be,m._p(-.02,.50,.40),m._p(.02,1.30,.32),m._r_(1,0,.1),{ab:.36});be.bieg(-.045*v,-.03*v);m.schoss(1.05*Math.pow(v,.8),-.55*v+.35*(p>1?exp(-(p-1)*5)*sin((p-1)*16):0),t*9);m.gurtw(-1.1*v+(p>1?.5*exp(-(p-1)*4)*sin((p-1)*15):0),-.9*v)}
export default [
S('fegt',null,null,0,0,b=>{const O=treppe(b,{}),m=L.theo(b),be=D.besen(b),e=D.eimer(b,{breite:.375}),h=hook(b,'Wovor\nflieht er?',{oben:.115,bis:1.45,breite:.70,akzent:'flieht'}),gl=b.punkt([.70,.42,1.25],'#8fc4ff',0,2.6);e.position.copy(EI);const st=staub(b);
  const T1=b.zeit(1,'Theo'),T2=b.zeit(1,'wieder'),TB_=b.zeit(2,'Im'),TD=b.zeit(2,'Bademantel');
  return t=>{O.licht(1);
    kamBahn(b,t,[[0,...KN],[.30,[.032,1.535,1.70],[-.03,1.495,0],40,0],[1.08,...KW],[T2,[.08,1.24,3.12],[.04,1.00,-.1],44,0],[TB_,...KW],[b.dauer,[.08,1.24,3.14],[.04,1.00,-.1],44,0]]);
    const gz=t>T2-.25?(.55+.45*sin(t*23)*sin(t*7.3)):0;gl.intensity=2.6*clamp(gz)*(t>T2-.25?1:0)*(1-s1(t,TB_-.1,TB_+.1)*.6);
    const u=1-s1(t,.03,.40),ph=.25+(t-.40)*2.15;const p=(t-(TD-.06))/.80;
    if(u>0){koerperL(m,t,u,{yaw:-.04});linse(b,m,be,t,u,{seit:lerp(-.055,-.30,s1(t,0,.20)),ph:.25})}
    else if(p<-.22)K.fegen(m,be,t,ph,{X:X0,Z0:ZT,yaw:-.05,kopf:[.05,0,0]});
    else if(p<0){const w=s1(p,-.22,0);misch(m,()=>K.fegen(m,be,t,ph,{X:X0,Z0:ZT,yaw:-.05*(1-w)}),()=>pirouette(m,be,t,0),w);const B0=m._p(...(f=>[f.x,f.y,f.z])(K.fegeLage(ph)));K.zweiHand(m,be,mix(B0,m._p(-.02,.50,.40),w),mix(m._p(.07,1.27,.28),m._p(.02,1.30,.32),w),m._r_(1,0,.1),{ab:lerp(.24,.36,w)})}
    else pirouette(m,be,t,p);
    if(p<0){m.schoss(.10+.10*sin(2*PI*ph),.10*sin(2*PI*ph+.6),t*4);m.gurtw(.35*sin(2*PI*ph-.8),.10)}
    const li=V(.72,.35,1.5),vo=V(.02,1.30,3.4),bo=m._p(0,0,1.0);if(p<0||p>1)m.schauFolge(t,[[0,vo,.75],[.45,V(-.05,.55,1.6),.7,.25],[T2-.05,li,.42,.14],[T2+.55,V(-.1,.4,1.6),.75,.2],[TB_-.30,li,.40,.14],[TB_+.05,vo,.8,.2]]);
    mf(m,t,[[0,'hektik',1.1],[.55,'eifrig',1,.2],[T2-.05,'schielt',1.1,.12],[T2+.55,'hektik',1.1,.15],[TB_-.25,'schielt',1,.1],[TD-.05,'unschuld',1.1,.2]]);
    st(t,u<=0&&p<0?ph:-1,m);b.fokus(m.k.kopf,{blende:lerp(.35,.75,s1(t,.3,1.4)*(1-s1(t,T1,T2))+.0)});mess(b,e.zeichen,t,'Eimer');h(t)}}),
S('ertappt',3,null,null,-.06,b=>{const O=treppe(b,{}),m=L.theo(b),d=L.ida(b),be=D.besen(b);O.auf(1.35);const T4=b.zeit(4,'Alles'),TA=.20,TN=T4-.16,Tw=T4+.62;const st=staub(b,{fall:true});
  const knauf=V(XR+.03,1.150,Z0+.075);
  return t=>{const an=t<TA?1:t<TN?0:1;O.licht(an,.9);O.s1.an(t<TA||t>=TN?1:0);
    kamBahn(b,t,[[0,[.08,1.36,3.15],[.055,1.24,-.4],44,0],[TN,[.08,1.36,3.08],[.055,1.25,-.4],44,0],[b.dauer,[.12,1.38,2.80],[.09,1.26,-.4],44,0]]);
    // Ida im Türrahmen, Hand am Schalter
    steh(d,.60,ZW+.13,-.18,t+2,{beugen:.02,kopf:[.02,0,.06*sin(t*2)],neigen:.03});d.fuss('l',d._p(.12,0,.04));d.fuss('r',d._p(-.08,0,-.03));const dr=pulse(t,[TA,TN],.10,.12);kuppeAuf(d,'r',SCH1.clone().add(V(.0,.0,.030-.012*dr)));armMisch(d,'l',()=>haeng(d,'l'),()=>frei(d,'l',[.16,1.02+.02*sin(t*9),.34],[-.1,.35,1],[-.2,1,.1],[.8,-.7,-.2],.12,{spreiz:.3}),s1(t,T4-.05,T4+.25)*(1-.0));
    d.schauFolge(t,[[0,kopfP(m),.8],[T4+.9,V(.1,1.05,.1),.7,.25],[Tw+.7,kopfP(m),.8,.2]]);mf(d,t,[[0,'muede',1],[TN-.05,'streng',1.1,.2]]);d.reden(t,{worte:[...b.worte(3),...b.worte(4).filter(w=>w.t0<b.zeit(4,'Er')-.02)]});
    // Theo: erstarrt mit dem Besen über dem Kopf (Spinnweben an der Lampe), dann Ärmel am Geländerknauf
    const w=s1(t,T4+.18,Tw),sch=s1(t,Tw,Tw+.18)*sin((t-Tw)*13.5);const zit=t>TN&&t<T4+.2?.006*sin(t*60):0;
    const hoch=()=>{steh(m,-.30,.02,.10,t,{beugen:-.05,neigen:.04,kopf:[-.10,0,0],drehen:.10*sin(t*11)*(t<TA?1:0)});m.fuss('l',m._p(.15,0,.06));m.fuss('r',m._p(-.15,0,-.04))},tief=()=>{steh(m,-.30,.02,.62,t,{beugen:.16,drehen:.10+.05*sch,kopf:[.04,0,.02]});m.fuss('l',m._p(.13,0,.08));m.fuss('r',m._p(-.13,0,-.05))};
    misch(m,hoch,tief,w);const wackel=t<TA?.12*sin(t*24):0;const B=mix(V(-.40+wackel+zit,2.29,.27),V(-.62,.012,.42),w),G=mix(V(-.455+zit,1.36,.28),V(-.52,1.14,.30),w);if(w<.35)K.zweiHand(m,be,B,G,V(1,0,.2),{ab:-.30,oben:'l'});else{K.zweiHand(m,be,B,G,V(1,0,.2),{nur:'r',oben:'r'})}
    if(w>=.35){const a=(w-.35)/.65;armMisch(m,'l',()=>umfass(m,'l',be.am(be.worldToLocal(G.clone()).y+.30),{achse:be.achse(),flaeche:m._r_(-1,0,.3),ellbogen:m._r_(.7,-.7,-.2)},{r:.0135,f:.55}),()=>flach(m,'l',knauf.clone().add(V(.012*sch,.052,.030*sch)),{finger:V(.55,-.05,-.8),flaeche:V(-.05,-1,-.05),ellbogen:m._r_(.6,.25,-.2)},.34,{dau:.35}),s1(a,0,1))}
    be.bieg(.02+.03*wackel*6,0);m.schoss(.06,.05*sch,t);m.gurtw(.12*sin(t*5)*exp(-t),0);
    m.schauFolge(t,[[0,V(-.2,2.4,.4),.8],[TA+.1,V(.2,1.6,3),.4,.2],[TN+.03,kopfP(d),.85,.12],[Tw-.1,knauf,.75,.25],[Tw+.62,V(.25,1.35,3),.55,.2]]);mf(m,t,[[0,'eifrig'],[TA,'schreck',.8,.1],[TN,'ertappt',1.15,.08],[Tw,'unschuld',1.15,.25]]);
    st(t,TN);b.fokus(m.k.kopf,{blende:.3})}}),
S('knopf',4,'Er',null,-.06,b=>{const O=treppe(b,{}),m=L.theo(b),h=D.handy(b),be=D.besen(b),li=b.punkt([-.43,.36,-.36],'#cfe6ff',.55,1.1);const TK=b.zeit(5,'Vor')-.02,TN=b.zeit(5,'Knopf'),Tt=b.zeit(4,'flieht')+.42;
  return t=>{O.licht(.82);const tip=s1(t,.06,Tt)*(1-s1(t,Tt+.05,Tt+.28)),wk=t>Tt?.05*exp(-(t-Tt)*5)*abs(cos((t-Tt)*18)):0;const puls=.80+.20*sin(t*5.5);h.zeig({name:'Anton',feld:D.SATZ,strich:(t%1)<.5,druck:abs(t-Tt)<.09});h.hell(.9+.10*puls);li.intensity=.7*puls;lehnH(h,1,-.43,wk);
    sitzVorn(m,t,{beugen:.66+.05*sin(t*3)});
    const Z=h.localToWorld(V(...D.KSEND)).add(V(0,.0,.012)),weit=V(-.16,.52,-.42),sp=mix(weit,Z,tip),G=m._p(-.16,.72,.46),ax=G.clone().sub(sp).normalize();
    const Bo=sp.clone().addScaledVector(ax,D.STIEL+.012);K.zweiHand(m,be,Bo,mix(sp,Bo,.40),V(1,0,0),{ab:-.22,oben:'l'});
    m.schauFolge(t,[[0,h.position,.8],[Tt+.1,h.position,.6,.1],[TN+.10,V(-.2,1.0,2),.75,.15],[TN+.62,h.position,.8,.2]]);mf(m,t,[[0,'zagt',1.1],[Tt-.1,'kneift',.8,.12],[Tt+.12,'schreck',1.15,.10],[TK+.1,'angst',1.1,.25]]);
    kamBahn(b,t,[[0,[-.38,.56,.08],[-.43,.195,-.55],26,0],[Tt,[-.385,.55,.05],[-.43,.195,-.55],26,0],[TK-.05,[-.39,.56,.06],[-.43,.20,-.55],27,0],[TN,[-.36,.86,1.02],[-.42,.72,-.55],44,0],[b.dauer,[-.37,.87,.94],[-.42,.735,-.55],44,0]]);
    b.fokus(s1(t,TK,TN-.02)<.5?h.position:m.k.kopf,{blende:.7})}}),
];
export const kuppeAuf=(m,n,P)=>{const s=n==='l'?1:-1;flach(m,n,P,{finger:m._r_(.25*s,.75,.6),flaeche:V(0,0,-1),ellbogen:m._r_(s*.8,-.8,-.1)},.12,{spreiz:.25,dau:.1},.12,.012)};
// Handy lehnt schräg auf Stufe i an der Kante der nächsten Stufe, x = Lage quer
export const lehnH=(h,i,x=-.43,wk=0,yaw=0)=>{const a=.56+wk,zk=Z0-ST*i+.022,L=D.HH,zu=zk+L*sin(a)+.004,y=SH*i+.0068;K.legH(h,V(x,y+L/2*cos(a)+.004,zu-L/2*sin(a)),V(sin(yaw)*cos(a),sin(a),cos(a)*cos(yaw)),V(0,cos(a),-sin(a)));return h};
// Theo hockt auf Stufe 4, Füße auf Stufe 2, beugt sich über das Handy auf Stufe 1
export const sitzVorn=(m,t,{beugen=.6,x=-.44,kopf=[-.30,0,.04],neigen=0,weit=.21}={})=>{m.sitz=K.sitzAuf(3);m.position.set(x,SH*1,stufeOben(3).z+.03);m.rotation.set(0,0,0);m.updateMatrixWorld(true);m.sitzen(t,SH*2,{beugen,kopf,neigen});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*weit,0,stufeOben(1).z-m.position.z+.02),{drehung:.22});m.updateMatrixWorld(true)};
// Staub: kleine Flocken wirbeln bei jedem Schlag auf
export function staub(b,{fall=false}={}){const n=70,g=new T.SphereGeometry(1,6,5),mt=new T.MeshBasicMaterial({color:'#e8cfa8',transparent:true,opacity:.55,depthWrite:false}),I=new T.InstancedMesh(g,mt,n),o=new T.Object3D();I.frustumCulled=false;b.s.add(I);return(t,ph,m)=>{for(let i=0;i<n;i++){let s=0,x=0,y=0,z=0;if(fall){const u=t-ph-.02*zufall(i,3);if(u>0){x=-.18+.5*(zufall(i,1)-.5)+.05*sin(t*2+i);z=.30+.4*(zufall(i,2)-.5);y=2.25-.45*u-.35*zufall(i,4)*u;s=.0035*(.4+zufall(i,5))*(y>.05?1:0)}}else if(ph>=0){const q=i%3,b0=Math.floor(ph*2)-q,u=(ph*2-b0)/2/2.15;if(b0>=0&&u<1){const r=b0%2?-1:1,j=i+b0*17;x=X0+r*(.30+.25*zufall(j,1)*(1+u));z=ZT+.66+.35*(zufall(j,2)-.5)+.1*u;y=.02+.55*zufall(j,3)*u*(1.3-u*.7);s=.006*(.4+zufall(j,4))*(1-u)*Math.min(1,u*9)}}o.position.set(x,y,z);o.scale.setScalar(Math.max(1e-5,s));o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.instanceMatrix.needsUpdate=true}}
