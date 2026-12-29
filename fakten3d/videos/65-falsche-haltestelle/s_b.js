// Bild 6 bis 12: der Bus fährt vorbei, der Fahrer winkt, „zu Fuß“, zurück auf die Bank, jeden Tag, Zeitraffer, die Tasche
import {T,V,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,geht,sitzt,dameSitzt,mannSitzt,halt,auge,W,DX,MX,MAST,ST,SITZ} from './ort.js';import {bus,BODEN} from './bus.js';import {busAn,busX} from './s_a.js';
const KEHR={mastOpt:{kehrt:1,zeichen:false}};
// ---------- Bild 6: Der Bus wischt durchs Bild
const vorbei=S('06_vorbei',8,b=>{const T0=14.245,r=P.platz(b,{weite:8,...KEHR}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.2}),ta=D.tasche(b,{zeichen:false}),B=bus(b),Tv=b.zeit(9,'vorbei');
  const wirbel=P.fall(b,70,{x:[-3,4],z:[1.6,5.2],y:2.6,saat:77,v:1.1,wind:-2.4});
  return t=>{r.tick(t+14);busAn(B,busX(T0+t));const zug=s1(t,Tv,Tv+.35)*(1-s1(t,Tv+.7,Tv+1.6));
    steh(M,.02,1.62,.18+.05*zug,t+14,{beugen:-.02-.05*zug,kopf:[-.05,0,0]});halt(M,'l',st,[.34-.03*zug,1.92-.03*zug,.16],[.10-.45*zug,1,.10-.2*zug],{fl:[-.9,0,.35],ell:[1,-.3,0]});haengt(M,'r',{vor:.10+.05*zug});M.schlips(.02+.55*zug,-.35*zug);
    const bx=B.position.x;M.schau(V(clamp(bx-5,-14,14),1.7,3.9),.72);mf(M,t,[[0,'hofft',1.1],[Tv-.05,'starr',1.1,.25]]);dameSitzt(A,ta,t+14);A.schau(V(clamp(bx-5,-14,14),1.6,3.9),.7);mf(A,t,[[0,'ruhig',1]]);wirbel.setze(t*2.2+5);
    kamBahn(b,t,[[0,[.25,1.52,9.6],[.02,1.42,1.6],27],[1.7,[.12,1.56,9.2],[.0,1.50,1.6],24]],{t:t+14});b.fokus(auge(M),{blende:.010})}});
// ---------- Bild 7: Der Fahrer winkt – aber wem?
const winkt=S('07_winkt',10,b=>{const T1=b.zeit(11)-.10,r=P.platz(b,{weite:8,...KEHR}),M=L.mann(b),A=L.dame(b),F=L.fahrer(b),st=D.strauss(b,{k:.25}),ta=D.tasche(b,{zeichen:false}),B=bus(b,{klar:true});const Tw=b.zeit(10,'winkt')-.15;
  return t=>{r.tick(t+16);const z=t>=T1;busAn(B,z?-60:lerp(4.5,-1.5,t/1.4));B.updateMatrixWorld(true);
    F.visible=!z;dameSitzt(A,ta,t+16,{links:false});steh(M,.02,1.62,.18,t+16,{beugen:.03,kopf:[-.02,0,z?.06*sin(t*3):0]});M.schlips(0);
    // die Dame hatte auch gewinkt: ihre linke Hand sinkt zurück auf die Tasche
    const k=t-T1,su=z?s1(k,.10,.75):0;armMisch(A,'l',()=>frei(A,'l',[.27+.03*sin(t*13),1.36,.20],[.12*sin(t*13),1,.05],[-.05,.05,1],[.7,-.8,-.1],.10,{spreiz:.4,dau:.1}),()=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25}),su);
    if(!z){halt(M,'l',st,[.31,1.85,.16],[-.1,1,.0],{fl:[-.9,0,.35],ell:[1,-.3,0]});haengt(M,'r');M.schau(V(-3,1.7,4),.7);
      const p=B.localToWorld(V(.60,BODEN+.235,4.50));F.position.copy(p);F.rotation.set(0,-PI/2,0);F.updateMatrixWorld(true);F.sitzen(t,.42,{beugen:.06,kopf:[0,0,.04]});for(const [n,s] of [['l',1],['r',-1]])F.fuss(n,F._p(s*.12,.0,.42));F.updateMatrixWorld(true);
      const w=s1(t,Tw-.25,Tw);const LR=n=>flach(F,n,B.localToWorld(V(.62+(n==='l'?.20:-.20),1.30,4.985)),{finger:F._r_(0,.75,.65),flaeche:F._r_(0,-.4,.9),ellbogen:F._r_(n==='l'?.8:-.8,-.7,-.3)},.6);LR('l');armMisch(F,'r',()=>LR('r'),()=>frei(F,'r',[.34,1.30,.34],[.35*sin(t*14),1,.10],[-.55,.0,.85],[.7,-.7,-.2],.08,{spreiz:.4,dau:.1}),w);
      F.schau(V(p.x-2.4,1.5,.4),.92);mf(F,t,[[0,'freundlich',1],[Tw,'strahlt',.9,.25]]);
      const c=B.localToWorld(V(-.62,1.72,8.15)),q=B.localToWorld(V(.22,1.50,5.0));b.kamera(c.toArray(),q.toArray(),39,{t,wackeln:.003});b.cam.updateMatrixWorld(true);b.fokus(auge(F),{blende:.004});mess(b,B.zeichen,t,'07 Bus');return}
    // er winkt zögernd zurück
    halt(M,'l',st,[.30,lerp(1.75,1.10,s1(k,.0,.55)),.24],[.10,1,.2],{fl:[-.85,-.1,.5],ell:[.9,-.6,0]});const hw=s1(k,.25,.55);armMisch(M,'r',()=>haengt(M,'r'),()=>frei(M,'r',[.27,1.36,.26],[.16*sin(k*9),1,.06],[-.05,.05,1],[.7,-.9,-.1],.25,{spreiz:.15,dau:.3}),hw);
    M.schauFolge(t,[[T1,V(-9,1.7,4),.9],[T1+.62,V(-1.1,1.55,3.6),.9,.3]]);mf(M,t,[[0,'starr',1],[T1+.08,'verwirrt',1.15,.3]]);A.schauFolge(t,[[T1,V(-9,1.6,4),.85],[T1+.55,V(.0,1.0,3.2),.85,.3]]);mf(A,t,[[0,'strahlt',.6],[T1+.5,'unschuld',1,.3]]);
    kamBahn(b,k,[[0,[-1.02,1.46,4.05],[-.24,1.24,1.4],43],[1.2,[-1.0,1.46,3.85],[-.24,1.26,1.4],43]],{t:t+16});b.fokus(auge(M),{blende:.004})}});
// ---------- Bild 8: „Dann eben zu Fuß!“ – und wenn der Bus genau dann kommt?
const fuss8=S('08_fuss',12,b=>{const r=P.platz(b,{weite:8,...KEHR}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.35}),ta=D.tasche(b),W1=b.worte(12),i=W1.findIndex(w=>/^„?Und/.test(w.w??w.wort??w.text??w[0]??'')),n1=i>0?i:4,T1=b.zeit(12,'Und')-.12,T2=b.zeit(12,'dann',1);
  const Tz=(isFinite(T2)?T2:2.6)-.08;
  return t=>{r.tick(t+18.3);const a=t<T1,c=t>=Tz;const s=1.28*s1(t,-.35,1.02)-.10;const X=.05-1.62*s1(t,-.3,.98);
    if(a){const q=1-s1(t,.80,1.0);if(q>0)misch(M,()=>steh(M,X,1.40,-1.42,t,{beugen:.03}),()=>geht(M,X,1.40,-1.42,.05-X,{laenge:.62,beugen:.10}),q);else steh(M,X,1.40,-1.42,t,{beugen:.03});
      halt(M,'l',st,[.32,1.0+.03*sin(t*9)*q,.20+.10*sin(t*9)*q],[.05,.8,.75]);frei(M,'r',[.29,.90,.05-.16*sin(t*9)*q],[.05,-1,.25],[-1,0,.1],[.6,-.4,-.8],.85,{dau:.8});M.schauFolge(t,[[0,V(-9,1.6,1.6),.6],[.92,V(-4,1.55,-6),.98,.22],[1.24,V(-4,1.6,9),.98,.26]]);mf(M,t,[[0,'trotz',1.1],[.98,'unsicher',1.1,.22]]);M.reden(t,{worte:W1.slice(0,n1)});
      dameSitzt(A,ta,t+18);A.schau(auge(M),.85);mf(A,t,[[0,'ruhig',1]]);
      kamBahn(b,t,[[0,[-2.55,1.62,2.10],[.0,1.50,1.30],38],[1.05,[-3.35,1.60,2.02],[-1.55,1.56,1.40],33],[1.5,[-3.33,1.60,2.0],[-1.56,1.57,1.40],32]],{t});b.fokus(auge(M),{blende:.005});return}
    // er bleibt mit dem Rücken stehen, erstarrt, dreht nur die Augen
    steh(M,-1.57,1.40,-1.42,t,{beugen:.03-.02*s1(t,Tz,Tz+.2),tief:.0,kopf:[0,0,0]});halt(M,'l',st,[.32,1.0,.20],[.05,.8,.75]);haengt(M,'r');mf(M,t,[[0,'unsicher',1],[Tz+.05,'ertappt',1.2,.18]]);M.schauFolge(t,[[0,V(-9,1.6,1.6),.6],[Tz+.55,V(1.2,1.35,2.6),.62,.35]]);
    // sie klopft neben sich auf die Bank
    dameSitzt(A,ta,t+18,{links:false,op:{neigen:-.13,kopf:[0,0,.06]}});const kl=abs(sin((t-T1)*PI*1.55)),u=s1(t,T1-.1,T1+.28);armMisch(A,'l',()=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25}),()=>flach(A,'l',V(-.175,SITZ+.018+.060*kl,.13),{finger:A._r_(.35,.02,.94),flaeche:A._r_(0,-1,0),ellbogen:A._r_(.95,-.2,-.5)},.10),u);
    A.schau(c?auge(M):V(-1.4,1.5,1.7),.88);mf(A,t,[[0,'unschuld',1],[T1+.3,'schalk',.9,.3]]);A.reden(t,{worte:W1.slice(n1,n1+7),staerke:.85});
    if(!c){kamBahn(b,t-T1,[[0,[.22,1.20,2.42],[-.41,.80,.05],36],[1.5,[.16,1.20,2.30],[-.41,.80,.05],36]],{t:t+18});mess(b,ta.zeichen,t,'08 Tasche');b.fokus(auge(A),{blende:.007})}
    else{kamBahn(b,t-Tz,[[0,[-3.20,1.52,2.22],[-1.48,1.40,1.185],42],[1.75,[-3.02,1.54,2.12],[-1.46,1.42,1.185],41]],{t:t+18});b.fokus(auge(M),{blende:.006})}}});
// ---------- Bild 9: Mist. Er setzt sich wieder
const setzt=S('09_setzt',13,b=>{const r=P.platz(b,{frei:1,vorn:1,fallOpt:{z:[-1.3,1.4]},...KEHR}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.4}),ta=D.tasche(b),Tp=b.zeit(14,'setzt')+.12;
  // ein Blatt segelt neben dem Kopf herunter und bleibt auf seiner Schulter liegen; er schielt hin und schnaubt, es rutscht ab
  const SP=V(MX+.160,1.122,.085),bl=D.losBlatt(b,1,(i,t)=>{const q=t-Tp-.40;if(q<-.90)return null;const f=clamp(-q/.40,0,2.25),w=Math.max(0,t-Tp-.76);return{p:[SP.x+.10*f+.05*sin(f*5)*f+.9*w,SP.y+.42*f-.25*w-4*w*w,SP.z+.07*f+.3*w],r:[-.95+f*1.3,.30+.5*sin(f*5)+w*3,-.9+f]}},{s:.042});
  const staub=D.losBlatt(b,9,(i,t)=>{const z=t-Tp;if(z<0)return null;const s=zufall(i,3)<.5?-1:1,k=(1-exp(-2.4*z))/2.4;const y=.30+.9*zufall(i,4)*k*1.6-.5*z*z*.9;return{p:[MX+s*(.32+.7*zufall(i,5)*k),Math.max(.012,y),.30+.9*zufall(i,6)*k],r:[z*6+i,z*4,i]}},{s:.06});
  return t=>{r.tick(t+22);dameSitzt(A,ta,t+22);const X=lerp(-1.02,MX,s1(t,-.25,Tp-.42)),yaw=lerp(1.35,0,s1(t,Tp-.55,Tp-.25)),u=s1(t,Tp-.36,Tp),fd=t>Tp?.030*exp(-(t-Tp)*7)*cos((t-Tp)*24):0;
    const S0=()=>{if(t<Tp-.55)geht(M,X,.84,yaw,X+1.02,{laenge:.60,beugen:.12});else steh(M,X,lerp(.84,.52,s1(t,Tp-.55,Tp-.2)),yaw,t,{beugen:.10});halt(M,'l',st,[.20,1.02,.30],[-.3,1,.4]);haengt(M,'r')},S1=()=>mannSitzt(M,st,t+22,{beide:false,op:{beugen:.10+fd*2,tief:undefined}});
    if(u<=0)S0();else if(u>=1){mannSitzt(M,st,t+22,{op:{beugen:.12*(1-s1(t,Tp,Tp+.4))+.03+fd}})}else{const dm=()=>mannSitzt(M,st,t+22,{op:{beugen:.12}});misch(M,S0,dm,u);const pr=M._p(.02,.72,.30);st.setze(M.k.ha_l.getWorldPosition(V()).lerp(M.k.mit1_l.getWorldPosition(V()),.75),M._r_(-.42,.72,.42),0)}
    M.schlips(u>0?0:.12+.05*sin(t*8));M.schauFolge(t,[[0,V(1.2,.9,2.6),.8],[Tp+.34,SP.clone().add(V(.03,.0,.20)),.50,.18],[Tp+.88,V(.2,1.1,3),.7,.2]]);mf(M,t,[[0,'brummig',1.2],[Tp+.02,'ertappt',.5,.08],[Tp+.25,'brummig',1.15,.25]]);
    A.schauFolge(t,[[0,V(.2,1.55,1.0),.85],[Tp-.1,auge(M),.88,.35]]);mf(A,t,[[0,'schmunzelt',.8],[Tp+.45,'schalk',1,.3]]);bl.setze(t);staub.setze(t);
    if(t<Tp+.42){kamBahn(b,t,[[0,[.03,1.24,3.60],[.01,.98,.10],43],[1.5,[.02,1.22,3.40],[.01,.92,.10],43]],{t:t+22});b.fokus(auge(M),{blende:.003});mess(b,ta.zeichen,t,'09 Tasche')}
    else{kamBahn(b,t-Tp-.42,[[0,[.47,1.31,1.52],[.455,1.215,.10],32],[.6,[.47,1.31,1.42],[.455,1.22,.10],31]],{t:t+22});b.fokus(auge(M),{blende:.006})}}});
// ---------- Bild 10: Warten Sie auch schon lange?
const jeden=S('10_jeden',15,b=>{const r=P.platz(b,{weite:7.5,mast:0,fallOpt:{z:[1.0,7]}}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.45}),ta=D.tasche(b,{zeichen:false}),W1=b.worte(15),W2=b.worte(16),i=W1.findIndex(w=>/^„?Ich/.test(w.w??w.wort??w.text??w[0]??'')),n1=i>0?i:5,T1=b.zeit(15,'Ich')-.10,T2=b.zeit(16)-.15,T3=b.zeit(16,'nie')-.14;
  return t=>{r.tick(t+24.5);mannSitzt(M,st,t+24.5,{yaw:-.10});dameSitzt(A,ta,t+24.5,{links:!(t>T1&&t<T2)});const pa=t<T1,pb=t>=T1&&t<T2,pc=t>=T2&&t<T3;
    M.schauFolge(t,[[0,V(6,1.2,5),.7],[.12,auge(A),.92,.35],[T3+.4,auge(A),.9,.3]]);mf(M,t,[[0,'brummig',.7],[.15,'freundlich',.6,.35],[T3+.35,'verwirrt',.9,.3]]);M.reden(t,{worte:W1.slice(0,n1)});
    A.schauFolge(t,[[0,V(4,1.2,6),.7],[.5,auge(M),.85,.4],[T1+.02,V(1.0,1.05,4),.8,.35],[T2,V(5,1.2,6),.8,.3],[T3+.55,auge(M),.88,.35]]);mf(A,t,[[0,'ruhig',1],[T1,'sanft',1,.3],[T3,'wehmut',1.1,.3]]);A.reden(t,{worte:[...W1.slice(n1),...W2.slice(0,5)],staerke:.8});
    if(pb){const Z=A.blume.getWorldPosition(V()).add(A._r_(.018,-.012,.018));kneif(A,'l',Z.add(A._r_(.0,.004*sin(t*9),0)),{finger:A._r_(-.75,.62,.15),flaeche:A._r_(-.35,-.15,-.9),ellbogen:A._r_(.9,-.85,-.05)},{})}
    if(pa){kamBahn(b,t,[[0,[1.35,1.22,1.55],[-.02,1.10,.02],36],[1.5,[1.28,1.23,1.46],[-.05,1.11,.02],35]],{t:t+24});b.fokus(mix(auge(M),auge(A),s1(t,1.05,1.4)),{blende:.004})}
    else if(pb){kamBahn(b,t-T1,[[0,[.18,1.26,1.52],[-.40,1.14,.06],30],[1.4,[.12,1.27,1.42],[-.40,1.15,.06],29]],{t:t+24});b.fokus(auge(A),{blende:.007})}
    else if(pc){kamBahn(b,t-T2,[[0,[-.10,1.62,-1.42],[.0,.98,1.4],64],[1.1,[.02,1.70,-1.46],[.02,.97,1.4],64]],{t:t+24});b.fokus(V(0,1.0,1.2),{blende:.001})}
    else{kamBahn(b,t-T3,[[0,[-.05,1.24,1.62],[-.37,1.15,.05],31],[1.4,[-.12,1.25,1.44],[-.38,1.17,.05],30]],{t:t+24});b.fokus(auge(A),{blende:.007})}}});
// ---------- Bild 11: Warum denn nicht? Zeitraffer, Tag um Tag
const raffer=S('11_raffer',16,b=>{const r=P.platz(b,{weite:7,fall:1,laub:360,mastOpt:{kehrt:1}}),A=L.dame(b),ta=D.tasche(b),so=b.sonne,Z=so.target.position.clone(),q0=so.color.clone(),RO=V(...P.SONNE).length(),E0=b.s.environmentIntensity??1;const F=P.fall(b,60,{z:[-1.3,2.6],saat:91,v:.8,wind:.6}),h=P.teppich(b,900,i=>{const a=zufall(i,5);const X=lerp(-1.9,1.9,zufall(i,6)),Z_=lerp(.2,1.5,zufall(i,8));if(a<.6&&abs(X+.44)<.24&&Z_<.72)return null;return[X,.012+.05*zufall(i,7),a<.6?Z_:lerp(-1.2,-.3,zufall(i,8))]},{saat:140,s:[.06,.105]});
  const gm=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,fog:false}),sg=new T.PlaneGeometry(1,1),st=[];for(let i=0;i<14;i++){const m=new T.Mesh(sg,gm(['#ffd9a0','#ff7a4a','#fff2d8'][i%3]));b.s.add(m);st.push(m)}
  return t=>{r.tick(t*9);const d=(t+.06)/.52,k=Math.floor(d),u=d-k;const a=lerp(-1.15,1.15,u);so.position.set(Z.x+RO*sin(a)*.92,Z.y+RO*(.16+.62*cos(a*1.15)),Z.z+RO*.55);so.color.copy(q0).lerp(new T.Color('#ff9a50'),Math.pow(abs(a)/1.15,2)*.75);so.intensity=2.9*(.25+.75*Math.max(0,cos(a*1.3)));b.s.environmentIntensity=E0*(.55+.45*Math.max(0,cos(a*1.3)));b.kante&&(b.kante.intensity=.5);
    dameSitzt(A,ta,t*1.5+k*.7,{op:{drehen:.05*sin(k*2.1),kopf:[0,.0,.02*sin(k*3)]}});const zi=[[.9,1.15,4],[-1.5,1.1,4],[2.8,1.2,4],[.0,.9,3]][k%4];A.schau(V(...zi),.8);mf(A,t,[[0,'ruhig',1],[.8,'wehmut',.8,.4]]);
    F.setze(t*7+3);h.count=Math.round(120+780*clamp(t/1.4));
    st.forEach((m,i)=>{const per=.16+.10*zufall(i,3),x=((t/per+zufall(i,4))%1)*22-11,ri=i%2?1:-1;m.position.set(ri*x,.25+.75*zufall(i,5),2.75+.9*zufall(i,6));m.scale.set(8,.030+.045*zufall(i,7),1)});
    kamBahn(b,t,[[0,[-.10,1.18,3.95],[-.22,.84,.10],36],[1.6,[-.16,1.16,3.45],[-.28,.84,.10],36]],{t:0,wackeln:0});b.fokus(auge(A),{blende:.002});mess(b,ta.zeichen,t,'11 Tasche')}},'Nie',1);
// ---------- Bild 12: Was versteckt sie in der Tasche?
const tasche12=S('12_tasche',18,b=>{const r=P.platz(b,{vorn:1,fallOpt:{z:[-1.3,1.2]},...KEHR}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.5}),ta=D.tasche(b,{ecke:1.7}),Tt=b.zeit(18,'Tasche');
  return t=>{r.tick(t+31);const n=s1(t,.10,.75)*(1-.75*s1(t,Tt-.05,Tt+.25)),zu=s1(t,Tt-.30,Tt-.02);mannSitzt(M,st,t+31,{x:MX-.03,op:{beugen:.05+.20*n,neigen:.16*n,drehen:-.18*n}});M.schauFolge(t,[[0,V(.6,1.1,4),.8],[.12,ta.localToWorld(V(.06,.2,.07)),.85,.3],[Tt+.12,V(.9,1.5,3.6),.85,.2]]);mf(M,t,[[0,'normal',1],[.12,'schielt',1.15,.3],[Tt+.12,'unschuld',1.1,.2]]);
    dameSitzt(A,ta,t+31,{links:false,dy:.012*zu,op:{drehen:-.10*zu}});const an=()=>flach(A,'l',ta.localToWorld(V(.105,D.TA.h-.012,.012)),{finger:A._r_(-.72,-.10,.62),flaeche:A._r_(0,-1,.12),ellbogen:A._r_(.9,-.75,-.25)},.34,{dau:.25}),hal=()=>flach(A,'l',ta.localToWorld(V(.0,D.TA.h+.004,.02)),{finger:A._r_(-.92,-.05,.35),flaeche:A._r_(0,-1,.05),ellbogen:A._r_(.95,-.6,-.1)},.30,{dau:.3});armMisch(A,'l',an,hal,zu);
    A.schauFolge(t,[[0,V(-.6,1.1,4),.8],[.70,auge(M),.88,.3],[Tt+.30,V(-.5,1.45,3.6),.85,.3]]);mf(A,t,[[0,'ruhig',1],[Tt-.35,'braue',1,.25],[Tt+.32,'unschuld',1.15,.25]]);
    kamBahn(b,t,[[0,[-.10,1.16,2.96],[-.09,.85,.10],43],[2,[-.13,1.14,2.76],[-.11,.86,.10],43]],{t:t+31});b.fokus(mix(auge(A),auge(M),.5),{blende:.003});mess(b,ta.zeichen,t,'12 Tasche')}});
export default {vorbei,winkt,fuss8,setzt,jeden,raffer,tasche12};
