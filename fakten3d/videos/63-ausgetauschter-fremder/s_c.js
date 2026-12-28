// Szenen 13, 14, 21, 22: der echte Versuch an der Universität
import {T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,GX,GZ,SX,SZ,yawZu,tuerZug,tausch,haltPlan,kante,E,TW,TD,TZ,TY} from './ort.js';
import {campus,KISTE} from './versuch.js';
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x}),BRAUN='#7a4a2c';
const ARB={a:{gesicht:14,haar:'kurz',haarfarbe:'#6d675f',graue:.5,bart:null,teile:[TT('schnuerstiefel','#3a2c22'),TT('arbeitshose','#5a6350'),TT('hemdarbeit','#8a8f7a')]},c:{gesicht:38,haarfarbe:'#1f1713',haar:'kurz',teile:[TT('schnuerstiefel','#3a2c22'),TT('arbeitshose','#5a6350'),TT('hemdarbeit','#8a8f7a')]}};
// halbes Bild abdunkeln (weiche Kante), klebt an der Kamera. seite -1 links, +1 rechts
const abdunkeln=(b,seite)=>{const c=document.createElement('canvas');c.width=128;c.height=4;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,128,0);l.addColorStop(0,'rgba(12,20,34,1)');l.addColorStop(.80,'rgba(12,20,34,1)');l.addColorStop(1,'rgba(12,20,34,0)');g.fillStyle=l;g.fillRect(0,0,128,4);const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide}));m.layers.set(1);m.renderOrder=900;m.frustumCulled=false;b.s.add(m);return a=>{const k=b.cam,d=.4,H=2*d*Math.tan(k.fov*PI/360),B=H*k.aspect;k.updateMatrixWorld();m.visible=a>.004;m.material.opacity=a;m.scale.set(-seite*B*.60,H*1.02,1);m.position.set(seite*B*.245,0,-d).applyMatrix4(k.matrixWorld);m.quaternion.copy(k.quaternion)}};
const zeigArm=(m,n,t,Z,u=1)=>armMisch(m,n,()=>haengt(m,n),()=>strecken(m,n,Z.clone().add(V(0,.03*sin(t*6),0)),{st:.92,f:.8,je:{zei:.03,mit:.75,rin:.85,kle:.85,dau:.55},fl:V(0,-1,.1)}),u);
// ---------- Versuch 1 von schräg oben: man sieht den Tausch
const trick=S('13_trick',15,b=>{const r=campus(b,{seiten:[1]}),z=tuerZug(b,{farbe:BRAUN,braun:true,zeichen:false,...ARB}),F=L.dame(b),X=L.beige(b),Y=L.blau(b),pl=D.plan(b);
  return t=>{r.tick(t);const q=.28+t*.98;z(q,{blick:V(-3,1.4,.2)});const {u}=tausch(X,Y,q,t);if(E(q)>.05){haltPlan(X,pl,t)}pl.visible=true;if(E(q)<=.05)haltPlan(X,pl,t,{C:[0,1.02,.27]});X.schau(E(q)>.1?V(GX,1.6,GZ):V(-3,1.2,-.6),.7);Y.schau(E(q)<-.62?V(GX,1.6,GZ):V(-3,1.4,-.6),.7);mf(X,t,[[0,'nett63',1]]);mf(Y,t,[[0,'schalk63',.8]]);
    steh(F,GX,GZ,yawZu(GX,GZ,SX,SZ)+.12,t,{beugen:.06});haengt(F,'r');zeigArm(F,'l',t,V(-2.4,1.5,.2));F.schau(V(-1.9,1.5,-.3),.75);mf(F,t,[[0,'eifrig63',1]]);
    b.kamera([-4.35+.12*t,3.35-.08*t,-.95+.08*t],[.12,.88,-.10],40,{t});b.fokus(V(0,1,-.4),{blende:.0012})}});
// ---------- Die Hälfte merkt nichts | wer es merkt, war jung
const haelfte=S('14_haelfte',16,b=>{const r=campus(b,{seiten:[1],auf:1.0}),F=L.dame(b),J=L.rucksack(b),dl=abdunkeln(b,-1),dr=abdunkeln(b,1),T1=b.zeit(16,'Hälfte'),T2=b.zeit(17,'merkte')-.10,T3=b.zeit(17,'jung');
  return t=>{r.tick(t);const f=-.33,j=.34;steh(F,-f,GZ,PI+.10,t,{beugen:.05,drehen:.05*sin(t*2.2)});haengt(F,'l');zeigArm(F,'r',t*1.3,V(1.7,1.75+.05*sin(t*3),-.6));F.schauFolge(t,[[0,V(.0,1.72,-1.5),.7],[1.0,V(1.5,1.6,-1.2),.6,.3],[1.9,V(.0,1.72,-1.5),.7,.3]]);mf(F,t,[[0,'eifrig63',1.1],[T2+.3,'nett63',1]]);if(t<T2)F.reden(t+2,{staerke:.9});
    // der junge Mann springt zurück: kurzer Satz nach hinten, beide Hände hoch
    const h=t-T2,sp=clamp(h/.30),st=h>0?sin(PI*sp):0;steh(J,-j,GZ+.02+.34*s1(h,.0,.30),PI-.10,t,{tief:.012+.05*exp(-(((h-.38)/.10)**2))+.03*s1(h,-.12,0)*(1-s1(h,0,.08)),beugen:.05-.17*s1(h,0,.25)+.05*s1(h,.5,.9)},.07*st);const o=s1(h,0,.22);for(const [n,s] of [['l',1],['r',-1]])armMisch(J,n,()=>haengt(J,n),()=>frei(J,n,[.24,1.34+.012*sin(t*8+s),.34],[.05,1,.12],[-.10,.10,1],[.8,-.8,-.1],.10,{spreiz:.45}),o);
    J.schau(V(.0,1.74,-1.5),.75);mf(J,t,[[0,'nett63',1],[T2,'baff63',1.2,.12]]);
    
    dl(.62*s1(t,T2-.05,T2+.35)*(1-.0));dr(.62*s1(t,.12,.5)*(1-s1(t,T2-.10,T2+.10)));
    const u=s1(t,T2+.2,T3+.3);b.kamera([lerp(0,-.22,u),1.72,-2.25+.25*u],[lerp(0,-.12,u),1.45,.72],lerp(42,37,u),{t});b.fokus(t<T2?F:J,{blende:.0035})}});
// ---------- Versuch 2: die Forscher hatten sich auch so verkleidet
const helme=S('21_forscher',26,b=>{const r=campus(b,{art:'abend',seiten:[1],auf:1.05}),X=L.beige(b,{helm:1}),Y=L.blau(b,{helm:1}),tu=D.tuer(b,{farbe:BRAUN,braun:true}),T1=b.zeit(26,'verkleidet');
  return t=>{r.tick(t);tu.setze(0,.0,0,PI);const ux=s1(t,.12,.72),uy=s1(t,.42,1.02);
    // beide treten seitlich hinter der Tür hervor, eine Hand bleibt an der Kante
    for(const [m,s,u] of [[X,1,ux],[Y,-1,uy]]){steh(m,s*lerp(.32,.80,u),.42-.12*u,PI-s*.12,t,{neigen:-s*.05*sin(PI*u),beugen:.03});const n=s>0?'r':'l';haengt(m,n==='r'?'l':'r');const p=tu.kante(-s,1.24);kante(m,n,p,V(-s,0,.1),V(s*.10,.25,-1),m._r_(n==='l'?.8:-.8,-.8,-.2));m.schau(V(s*.25,1.55,-4),.85);mf(m,t,[[0,'schalk63',1],[T1-.1,'grinst63',1.1]])}
    const w=b.dauer-t,k=s1(-w,-.16,.02);const L_=x=>[[0+.0*x,1.62,-5.05+.12*x],[-3.2*s1(-(b.dauer-x),-.16,.02),1.36,.3],42];const q=L_(t);b.kamera(q[0],q[1],q[2],{t});if(k>.02)wisch(b,t,L_);b.fokus(tu,{blende:.002});mess(b,tu.zeichen,t,'21 Tür')}});
// ---------- Nur noch etwa jeder Dritte, und diesmal waren alle jung
const dritte=S('22_dritte',27,b=>{const r=campus(b,{art:'abend',seiten:[1],auf:1.15}),M=[0,1,2].map(i=>L.stud(b,i)),Y=L.blau(b,{helm:1}),pl=D.plan(b),TD_=b.zeit(27,'Dritte')-.06,T2=b.zeit(28,'diesmal')-.10,X=[.86,.28,-.30];
  return t=>{r.tick(t);M.forEach((m,i)=>{const e=i===1?s1(t,TD_,TD_+.18):0,h=t-TD_;steh(m,X[i],GZ+(i===1?.16*e-.12:0),PI+[-.12,0,.12][i],t+i*1.7,{beugen:.05-.12*e,drehen:.05*sin(t*2+i)*(1-e)},i===1&&h>0&&h<.24?.05*sin(PI*h/.24):0);haengt(m,'l');haengt(m,'r');
      if(i===1){zeigArm(m,'r',t,V(1.2,1.5,-1.0),1-s1(t,TD_-.25,TD_));for(const [n,s] of [['l',1],['r',-1]])if(e>0)armMisch(m,n,()=>haengt(m,n),()=>frei(m,n,[.18,1.34,.31],[.0,1,.1],[-.15,.1,1],[.25,-1,-.05],.10,{spreiz:.4}),e)}else zeigArm(m,i?'l':'r',t*1.2+i,V(i?-1.9:1.9,1.62+.05*sin(t*3+i),-.9));
      m.schauFolge(t+i,[[0,V(-.64,1.72,-.6),.7],[i+T2+.1+[0,.55,1.1][i],V(lerp(X[i],0,.4),1.66,-2.6),.85,.3]]);mf(m,t,i===1?[[0,'eifrig63',1],[TD_,'baff63',1.25,.10],[T2+.55,'peinlich63',.9,.3]]:[[0,'eifrig63',1],[T2+[0,0,1.0][i]+.1,'froh63',1.1,.3]]);if(t<T2&&i!==1)m.reden(t+2+i*3,{staerke:.8})});
    steh(Y,-.66,-.72,.50,t,{beugen:.03});haltPlan(Y,pl,t);Y.visible=pl.visible=t<T2;
    const Ko=x=>x<T2?[[0,1.70,-3.35+.08*x],[0,1.38,.6],48]:(()=>{const u=s1(x,T2+.05,b.dauer+.2);return[[lerp(.86,-.30,u),1.62,-1.25],[lerp(.86,-.30,u),1.555,.7],34]})();const q=Ko(t);b.kamera(q[0],q[1],q[2],{t});if(t<.10)wisch(b,t,x=>{const Q=Ko(x);return[Q[0],[Q[1][0]+3.0*(1-s1(x,-.05,.10)),Q[1][1],Q[1][2]],Q[2]]});b.fokus(t<T2?M[1]:M[Math.round(clamp((t-T2)/(b.dauer-T2),0,.99)*2.98-.5)]||M[2],{blende:t<T2?.0025:.004})}});
export default{trick,haelfte,helme,dritte};
