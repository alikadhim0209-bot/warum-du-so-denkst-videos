// Bild 19 bis 22: das Heim hinter der Hecke, vergessen, sich verlaufen, seine Hausschuhe
import {T,V,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,geht,sitzt,dameSitzt,mannSitzt,halt,auge,W,DX,MX,MAST,ST,SITZ,O,becherHalt,taschHand,kurve} from './ort.js';
const FO={z:[-1.3,1.3]};
// ---------- Bild 19: Mit Absicht! Hinter der Hecke liegt das Pflegeheim
const heim19=S('19_heim',26,b=>{const Tk=b.zeit(27,'Pflegeheimen')-.62;const r=P.platz(b,{frei:1,vorn:1,heim:1,weite:15,ziel:[1,0,-5],karte:4096,hecke:[-4.2,P.LUX[0]],fallOpt:{x:[-5,7],z:[-10,2]},fall:60,gras:0,sonne:[-6.5,8.2,7.0],mastOpt:{zeichen:false}});
  const M=L.mann(b),A=L.dame(b),F=L.pflege(b,{offen:true}),st=D.strauss(b,{k:.65}),ta=D.tasche(b,{zeichen:false}),be=D.becher(b,{zeichen:false}),R=[0,1,2,3].map(i=>L.bewohner(b,i));
  const sB=(m,x,z,rot,t)=>{m.position.set(x,0,z);m.rotation.set(0,rot,0);m.updateMatrixWorld(true);m.sitzen(t,.43,{});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.11,0,.42));m.updateMatrixWorld(true)};
  return t=>{r.tick(t+47);const z=t>=Tk;M.visible=A.visible=st.visible=ta.visible=be.visible=!z&&t<2.2;
    if(!z){if(t<2.2){mannSitzt(M,st,t+47,{beide:false,G:[.09,.68,.28],A:[.35,.82,.35]});becherHalt(M,'r',be,M._p(-.12,1.02,.27),{ell:[-.8,-.85,-.1]});be.dampf(t);dameSitzt(A,ta,t+47);M.schau(V(.5,1.2,4),.6);A.schau(V(-1,1.2,4),.6);mf(M,t,[[0,'freundlich',.8]]);mf(A,t,[[0,'ruhig',1]])}
      F.visible=false}
    // Garten: eine sitzt und plaudert, einer geht, eine gießt nicht, sondern riecht an den Dahlien, einer winkt
    sB(R[0],-1.95,-8.78,.25,t);R[0].schau(V(-1.0,1.2,-8.3),.8);mf(R[0],t,[[0,'freundlich',.9]]);sB(R[3],-1.25,-8.98,.25,t+2);R[3].schau(R[0].k.kopf.getWorldPosition(V()),.8);mf(R[3],t,[[0,'schmunzelt',.9]]);
    geht(R[1],lerp(1.5,1.2,t/4.2),lerp(-10.2,-11.9,t/4.2),-2.88,t*.45,{laenge:.42,beugen:.10});R[1].schau(V(0,1.4,-12),.3);
    steh(R[2],1.4,-5.55,PI,t,{beugen:.42+.04*sin(t*1.4)});R[2].schau(V(1.4,.6,-6.4),.6);
    if(!z){kamBahn(b,t,[[0,[.05,1.46,3.05],[-.01,.98,.0],43],[.22,[.05,1.48,3.02],[-.01,1.0,.0],43],[2.35,[-.15,4.35,.45],[.55,1.55,-10.6],47],[4.0,[-.25,4.60,-.75],[.60,1.55,-11.6],45]],{t:t+47,wackeln:.001});b.fokus(null,{blende:0});return}
    // Die Fremde öffnet den Mantel: türkiser Kasack
    const k=t-Tk;F.visible=true;steh(F,3.85,-7.3,.16,t,{beugen:.0,kopf:[0,0,.03]});const o=s1(k,.10,.48);for(const n of ['l','r']){const s=n==='l'?1:-1;flach(F,n,F._p(s*lerp(.085,.20,o),lerp(1.20,1.16,o),lerp(.150,.155,o)),{finger:F._r_(-s*lerp(.75,.35,o),.62,lerp(.0,.35,o)),flaeche:F._r_(-s*.1,-.1,-1),ellbogen:F._r_(s*.95,-.75,.05)},.45,{dau:.4})}
    F.schau(b.cam.position.lengthSq()?V(4.3,1.5,-4.6):V(4.3,1.5,-4.6),.85);mf(F,t,[[0,'freundlich',1.05]]);
    kamBahn(b,k,[[0,[4.42,1.52,-5.15],[3.74,1.27,-7.3],38],[1.3,[4.36,1.50,-5.40],[3.76,1.28,-7.3],37]],{t:t+47});b.fokus(auge(F),{blende:.0030})}});
// ---------- Bild 20: Manche Bewohner vergessen vieles und wollen nach Hause
const vergessen=S('20_vergessen',28,b=>{const r=P.platz(b,{weite:7,mast:0,fallOpt:{z:[-1.2,7],x:[-9,3]}}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.7}),ta=D.tasche(b),Tn=b.zeit(28,'und');
  return t=>{r.tick(t+51);mannSitzt(M,st,t+51,{op:{beugen:.10}});dameSitzt(A,ta,t+51,{yaw:-.10,op:{drehen:-.10}});M.schau(V(-6,1.25,5),.8);mf(M,t,[[0,'leise',.8]]);
    A.schauFolge(t,[[0,V(-14,1.2,4.6),.82],[Tn+.05,auge(M),.85,.55],[Tn+1.0,V(-14,1.1,4.6),.8,.4]]);mf(A,t,[[0,'wehmut',1.05],[Tn+.1,'sanft',1.1,.5]]);
    kamBahn(b,t,[[0,[-.72,1.26,2.62],[-.17,.82,.08],39],[2.6,[-.72,1.25,2.36],[-.25,.80,.08],39]],{t:t+51});mess(b,ta.zeichen,t,'20 Tasche');b.fokus(auge(A),{blende:.005})}});
// ---------- Bild 21: Hier sollen sie warten, statt sich zu verlaufen
const TW=V(5.4,0,-1.05);
const warten=S('21_warten',29,b=>{const Ts=b.zeit(29,'statt')-.08,Tz=b.zeit(29,'verlaufen')+.12;const r=P.platz(b,{weite:7,mast:0,tor:1,fallOpt:{z:[-1.2,3],x:[-3,6]}}),M=L.mann(b),A=L.dame(b),R=L.bewohner(b,1),st=D.strauss(b,{k:.7}),ta=D.tasche(b,{zeichen:false});
  // Nebelwiese mit vielen gleichen Wegen, weit weg vom Platz
  const G=new T.Group();G.position.set(0,0,300);b.s.add(G);const E=new W.Bauer(b,9);E.boden(120,120,'wiese:#c9b45c',[0,0,0]);const wg=[-.62,-.31,0,.31,.62];for(const a of wg){E.in([0,0,0],[0,a,0],1,()=>{E.boden(1.15,46,'putz:#e9d9b6',[0,.012,-23])})}E.boden(3.4,14,'putz:#e9d9b6',[0,.014,4.0]);E.dreh?.([[0,.016],[3.2,.016]],'putz:#e9d9b6',[0,0,-1.6]);G.add(E.ende());
  const BA=[];for(const a of [-.80,-.465,-.155,.155,.465,.80])for(let i=0;i<4;i++){const d=9.5+i*6;BA.push({pos:[-sin(a)*d,0,300-cos(a)*d],s:.36+.05*(i%2),rot:i*1.3+a})}W.baeume(b,[{art:'linde',hoehe:7,saat:3,farbe:'#d99a2c'}],BA,{nah:3});const R2=L.bewohner(b,3);
  const nm=new T.MeshBasicMaterial({color:'#ffeccb',transparent:true,opacity:.30,depthWrite:false,fog:false,side:T.DoubleSide}),nb=[];for(let i=0;i<9;i++){const m=new T.Mesh(new T.PlaneGeometry(90,16),nm.clone());m.material.opacity=.10+.022*i;m.position.set(0,4,-7-4.2*i);G.add(m);nb.push(m)}
  return t=>{r.tick(t+54);const a=t<Ts,c=t>=Tz;R2.visible=G.visible=!a&&!c;M.visible=A.visible=R.visible=st.visible=ta.visible=!R2.visible;
    if(!a&&!c){const k=t-Ts;steh(R2,.0,301.0,PI,t,{beugen:.08,drehen:.55*sin(k*2.6-.4)});R2.schau(V(6*sin(k*2.6-.4),1.4,292),.8);nb.forEach((m,i)=>m.position.x=1.5*sin(t*.6+i));
      b.kamera([0,lerp(2.9,4.6,s1(k,0,1)),lerp(306.2,307.6,s1(k,0,1))],[0,.2,294],58,{t});b.cam.updateMatrixWorld(true);b.fokus(null,{blende:0});return}
    const hw=(m,n,am=1)=>frei(m,n,[.27+.035*sin(t*12),1.40,.20],[.16*sin(t*12),1,.05],[-.05,.05,1],[.7,-.8,-.1],.10,{spreiz:.4,dau:.1});
    mannSitzt(M,st,t+54,{op:{beugen:.05}});M.schau(V(1,1.2,4),.6);mf(M,t,[[0,'ruhig',1]]);dameSitzt(A,ta,t+54,{links:false,yaw:.15,op:{drehen:.22}});hw(A,'l');A.schau(V(4.3,1.4,-1.0),.9);mf(A,t,[[0,'freundlich',1]]);
    steh(R,4.36,-1.42,-1.05,t,{beugen:.06});hw(R,'r');R.schau(auge(A),.8);mf(R,t,[[0,'freundlich',1.1]]);
    const k=c?t-Tz+.9:t;kamBahn(b,k,[[0,[-2.05,1.50,1.75],[.42,1.10,-.10],45],[2.0,[-1.85,1.49,1.66],[.50,1.11,-.12],43]],{t:t+54});b.fokus(auge(A),{blende:.0015})}});
// ---------- Bild 22: Wohnt die Dame also hier? Nein! Er wohnt hier!
const wohnt=S('22_wohnt',30,b=>{const Tn=b.zeit(31)-.08,Te=b.zeit(32)-.05,r=P.platz(b,{weite:6,mast:0,karte:4096,fallOpt:{z:[1.0,2.4]}}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.7}),ta=D.tasche(b,{zeichen:false}),be=D.becher(b,{zeichen:false}),be2=D.becher(b,{zeichen:false});
  return t=>{r.tick(t+56);mannSitzt(M,st,t+56,{G:[.05,.70,.30],A:[.12,.88,.36]});const wp=t>Te?.022*abs(sin((t-Te)*5)):0;for(const [n,s] of [['l',1],['r',-1]])M.fuss(n,M._p(s*.10,0,.46+(n==='l'?.03:-.02)),{drehung:.14,spitze:n==='l'?-wp*8:0});M.updateMatrixWorld(true);
    be.setze(V(.035,SITZ+.008,.13),O,.1);be2.setze(V(-.075,SITZ+.008,.06),O,1);be.dampf(t+3);be2.dampf(t+5);dameSitzt(A,ta,t+56,{op:{kopf:[0,t>Tn&&t<Te?.16*sin((t-Tn)*11)*exp(-(t-Tn)*1.2):0,0]}});
    for(const [n,s] of [['l',1],['r',-1]])A.fuss(n,A._p(s*.075,0,.44+(n==='l'?.04:-.02)),{drehung:.10});A.updateMatrixWorld(true);
    M.schauFolge(t,[[0,V(.8,1.2,4),.6],[Te+.62,V(.35,1.15,3),.7,.3]]);mf(M,t,[[0,'freundlich',.7],[Te+.3,'strahlt',.8,.3]]);A.schau(t<Te?V(-.2,1.2,3):auge(M),.8);mf(A,t,[[0,'ruhig',1],[Tn-.05,'sanft',1.1,.2]]);
    if(t<Tn){kamBahn(b,t,[[0,[-.95,.40,1.85],[-.43,.03,.48],25],[1.5,[-.62,.36,1.80],[-.42,.03,.48],24]],{t:t+56});b.fokus(V(-.40,.10,.55),{blende:.010})}
    else if(t<Te){kamBahn(b,t-Tn,[[0,[-.42,1.24,1.62],[-.44,1.17,.05],30],[.8,[-.42,1.24,1.50],[-.44,1.17,.05],30]],{t:t+56});b.fokus(auge(A),{blende:.007})}
    else{const k=t-Te,h=s1(k,.50,.92);b.kamera([lerp(.60,.50,h),lerp(.44,1.22,h),lerp(1.95,1.62,h)],[.425,lerp(.025,1.15,h),lerp(.52,.08,h)],lerp(25,31,h),{t:t+56,wackeln:.002});b.cam.updateMatrixWorld(true);b.fokus(mix(V(.42,.08,.55),auge(M),s1(k,.54,.84)),{blende:.008})}}});
export default {heim19,vergessen,warten,wohnt};
