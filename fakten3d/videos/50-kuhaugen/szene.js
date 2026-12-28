// 50-kuhaugen: Augen auf dem Hintern gegen Löwen (Botswana)
import {T,V,kf,lerp,clamp,stufe,feder,zufall,rausch,griffziel} from 'fakten3d';
import * as W from 'welt';
import {ss,puls,mix,hookText} from './hilfe.js';
import {Rind} from './rind.js';
import {Loewe} from './loewe.js';
import * as G from './welt50.js';
import * as X from './teile50.js';
import {TON} from './ton.js';
const PI=Math.PI,v3=p=>V(...p);
const spring=(t,t0,d=.4)=>{const u=(t-t0)/d;return u<=0||u>=1?0:Math.exp(-3*u)*Math.sin(u*PI*2.2)};
const nr=(m,x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),m.rotation.y);// Richtung in Körperlage
const an=(...o)=>o.forEach(x=>x.visible=true),aus=(...o)=>o.forEach(x=>x.visible=false);
// Rind auf einer Bahn: P(s) = [x,z] nach s Metern
const zieht=(r,s,bahn,{L=1.12,ph=0,senk=.12}={})=>{const [x,z]=bahn(s),[x2,z2]=bahn(s+.25);r.position.set(x,0,z);r.rotation.y=Math.atan2(x2-x,z2-z);r.gang(s/L+ph,{L});r.hals({senk:senk+.05*Math.sin((s/L+ph)*4*PI+1),gier:.06*Math.sin(s*1.1+ph*9)});return r};
const lebt=(r,t,i=0,x={})=>{r.ohr(.10*Math.sin(t*1.3+i),.10*Math.sin(t*1.1+i*2),0,.25*puls((t+i*.77)%2.3,.2,.45,.08)).lid(r.blinzeln(t,i)).wedel(t,{f:.62+.2*zufall(i,3),ph:i*1.7,a:.15+.10*zufall(i,4),...x});return r};
// ---------- Malplatz: Bild 1 und 12
const BP=[-.70,0,-.84],BW=1.98;// Bauer kniet rechts neben dem Hintern
const AUGR=V(-.150,.955,-.80);
function malplatz(b,{art='unsere'}={}){const w=G.weide(b,{blick:[0,1],mitte:[0,-1],frei:(x,z)=>Math.hypot(x,(z+.3)*.6)<.75||Math.hypot(x-BP[0],z-BP[2])<.62,licht:{ziel:[-.2,.8,-.8]},busch:11});
  const m=X.bauer(b,BP,BW),p=X.pinsel(b),e=X.eimer(b);b.netz(G.pfahl([[0,0,0],[.006,.18,.004],[0,.36,0]],u=>.128+.014*Math.sin(u*3),{seg:10,rund:22,saat:5}),b.stoff('altholz',{meter:.4,farbe:'#a88a68',rau:.95}),[-.50,0,-1.44]);e.position.set(-.50,.36,-1.44);e.rotation.y=.5;e.stell(1.30);const s=X.schablone(b);s.position.set(-.30,.005,-1.60);s.rotation.set(-.36,2.75,0,'YXZ');
  // Herde ohne Farbe im Hintergrund
  const H=[['scheck',2.7,8.5,2.0],['braun',-2.4,9.6,-1.9],['creme',-.6,13.2,1.5],['grau',4.6,14,-1.3]].map(([a,x,z,d],i)=>{const r=new Rind(b,{art:a,lod:'grob'});r.position.set(x,w.boden(x,z),z);r.rotation.y=d;b.add(r);return r});
  const herde=t=>H.forEach((r,i)=>{const g=.5+.5*Math.sin(t*.35+i*2);r.stand(t);r.hals({senk:.95+.05*Math.sin(t*2.2+i),gier:.25*Math.sin(t*.5+i*1.9),...r.kauen(t*1.4+i*.3)});lebt(r,t,i)});b.look('natur',{});return{w,m,p,e,s,herde}}
function kniet(m,t,{beug=0,neig=0,dreh=0,hub=0}={}){m.pose({beugen:.13+beug,neigen:neig,drehen:dreh,tief:.455-hub,versatz:[0,0,.02],atem:Math.sin(t*1.9)});m.fuss('l',m._p(.13,0,.30),{spitze:0});m.fuss('r',m._p(-.12,.004,-.34),{spitze:1.08,knie:nr(m,-.10,-.35,1)});return m}
const linksAufKnie=m=>{const P=m._p(.135,.545,.24),g=griffziel(P,nr(m,-.25,-.35,.9),nr(m,0,-1,-.25),{vor:.07,ab:.022});m.hand('l',g.ziel,{finger:g.finger,flaeche:g.flaeche,ellbogen:nr(m,.8,.1,-.5)});m.finger('l',.22,{dau:.2,spreiz:.2})};
// Pinselhaltung beim Malen: Spitze P, Stiel zeigt vom Hintern weg zum Bauern
const malt=(m,p,P,ab=0)=>{const st=V(-.80,.10,-.58).normalize();return X.haeltPinsel(m,'r',p,P.clone().add(V(-.75,.05,-.66).multiplyScalar(ab)),st,{pol:V(-.55,-.8,.25),flaeche:[.15,-.55,.85]})};
const GL=V(-.122,.981,0);// Glanzpunkt rechts (x,y), z von der Haut
const HOOKKAM={pos:[-.16,1.08,-3.42],ziel:[-.215,.985,-.8],fov:36.5};
export default{stimmung:'neugier',musik:'musik-verspielt_2',ton:TON,szenen:[
 {name:'Hintern schaut',ab:0,bau(b){const S=malplatz(b),{m,p}=S,r=new Rind(b,{haar:['hinten','kopf'],augen:1,glocke:true,halm:true});b.add(r);const ht=hookText(b,['Dieser Hintern','schaut zurück'],{y:.83,bis:2.1,breite:.88});
  return t=>{S.herde(t);const kop=ss(2.05,2.75,t),fl=puls(t,1.02,1.62,.16);
   r.stand(t);r.hals({gier:2.18*kop+.10*Math.sin(t*1.3)*(1-kop),senk:.02+.10*kop,roll:-.12*kop,...r.kauen(t*1.5)});r.ohr(.1+.1*Math.sin(t*2),.05,0,.3*puls(t,2.9,3.15)).lid(r.blinzeln(t+.6)).wedel(t,{a:.05+.05*ss(1.6,2.2,t),f:.8,schlag:-.55*Math.sin(clamp((t-1.02)/.62)*PI)+.18*Math.sin(clamp((t-1.6)/.5)*PI)}).haengGlocke(t,.10+.12*puls(t,2.1,3.2,.3));
   r.mal(1,1,1,ss(.30,.50,t));
   const weg=ss(.62,.98,t),rueck=puls(t,1.06,1.75,.18);kniet(m,t,{beug:.02-.05*weg-.015*rueck,neig:-.01*rueck,dreh:.06*weg});
   const H=r.backe(GL.x,GL.y),w=t*13,ro=.0075*(1-weg);H.add(V(Math.cos(w)*ro,Math.sin(w)*ro,-.002+.006*0));
   malt(m,p,H,.20*weg+.10*rueck);linksAufKnie(m);
   const kn=.09*Math.max(0,Math.sin(clamp((t-1.78)/.62)*PI*2));m.schauFolge(t,[[0,H.clone().add(V(0,0,-.10)),.75],[.70,r.p(-.05,.97,-1.05),.7,.25],[1.06,r.p(-.2,.75,-1.1),.8,.16],[1.70,r.p(0,1.0,-.85),.75,.25],[2.35,r.kopfpunkt(.3,0),.8,.35]]);m.k.kopf.rotateX(kn);
   m.mimikFolge(t,[[0,'konzentriert',.95],[.72,'skeptisch',.5,.25],[1.06,'ueberrascht',.45,.12],[1.62,'stolz',.8,.3],[2.5,'freude',.75,.35]]);
   const K=ss(2.0,3.35,t),P=mix(HOOKKAM.pos,[1.22,1.32,-3.45],K),Z=mix(HOOKKAM.ziel,[.36,.94,-.25],K);P[2]+=.16*ss(0,1.9,t)*(1-K);b.fokus(V(0,1,lerp(-.95,-.6,K)),{blende:.9});b.kamera(P,Z,lerp(HOOKKAM.fov,38,K),{t,wackeln:.003});ht(t)}}},

 {name:'Gatter',ab:{satz:1},bau(b){const w=G.weide(b,{blick:[0,-1],spur:(x,z)=>ss(1.1,.5,Math.abs(x-.25-.02*z*z*(z>0?1:0))),frei:(x,z)=>Math.hypot(x+.75,z-.4)<.7,busch:9,licht:{ziel:[0,.9,-1],weite:4}});b.look('natur',{});
  G.zaun(b,[[-7.5,-4.6],[-1.15,-3.6]],{saat:2});G.zaun(b,[[1.65,-3.6],[8,-4.8]],{saat:5});const tor=G.tor(b,2.5);tor.position.set(1.62,0,-3.5);tor.rotation.y=-1.12;
  const m=X.bauer(b,[-.74,0,.35],1.0),p=X.pinsel(b),e=X.eimer(b);const bahn=s=>{const u=s-6;return[.30+.10*Math.sin(s*.7)+(u>0?.42*u*u/4:0),-6.4+s*1]};
  const R=[['unsere',7.0,0],['creme',4.4,.3],['schwarz',1.9,.55],['scheck',-.6,.1],['grau',-3.2,.8]].map(([a,s0,ph],i)=>{const r=new Rind(b,{art:a,lod:i?'grob':'grob',glocke:i===1||!i});b.add(r);return{r,s0,ph}});
  const st=b.teilchen(90,'ballen',(i,t)=>{const u=((t*.55+zufall(i,1))%1),k=i%5,s=R[k].s0+1.15*(t-u*1.2),[x,z]=bahn(s);return{p:[x+(zufall(i,2)-.5)*.8,.05+u*.38,z+(zufall(i,3)-.5)*1.2],s:.10+.34*u,a:.10*Math.sin(u*PI),c:[.80,.62,.40]}},{boden:0});
  return t=>{R.forEach(({r,s0,ph},i)=>{zieht(r,s0+1.15*t,bahn,{ph});lebt(r,t,i);if(r.glock)r.haengGlocke(t,.22,1.35)});
   m.stehen(t,{});const zi=[0,1,2,3],Tz=[.10,.62,1.14,1.66];let k=0;while(k+1<4&&t>=Tz[k+1]-.14)k++;const ziel=i=>R[Math.min(4,i)].r.punkt('k',[0,1.2,1.1]);const A=ziel(Math.max(0,k-1)),B=ziel(k),Q=A.lerp(B,ss(Tz[k]-.14,Tz[k]+.08,t));
   const S=m._p(-.17,1.33,.05),d=Q.clone().sub(S).normalize(),tip=.05*puls(t,Tz[k]+.02,Tz[k]+.28,.09);const GP=S.clone().addScaledVector(d,.50).add(V(0,-.10-tip,0));X.haeltPinsel(m,'r',p,GP.clone().addScaledVector(d.clone().add(V(0,.35,0)).normalize(),.115),d.clone().add(V(0,.35,0)).normalize().negate(),{pol:nr(m,-.6,-.9,.1),flaeche:[0,-1,0]});
   // Eimer am Henkel in der linken Hand
   m._haengen('l',{ab:.13,vor:.03});const hp=m.handpunkt('l',.078,.016,0);m.finger('l',.86,{dau:.72});e.stell(0);e.position.set(hp.x,hp.y-(X.EH-.022)-.150,hp.z);e.rotation.set(.03*Math.sin(t*3),m.rotation.y+PI/2,.04*Math.sin(t*2.4),'YXZ');
   m.schau(Q,.85);m.mimikFolge(t,[[0,'zufrieden',.6],[1.5,'konzentriert',.35,.3]]);b.fokus(m,{blende:.5});
   b.kamera([lerp(-.42,-.26,ss(0,2.3,t)),1.46,lerp(3.45,3.15,ss(0,2.3,t))],[-.12,1.08,-1.2],43,{t,wackeln:.004})}}},

 {name:'Glocke',ab:{satz:2,wort:'holen',versatz:.35},bau(b){G.weide(b,{blick:[0,-1],frei:(x,z)=>Math.hypot(x,z)<.62,busch:9,halme:4000});b.look('natur',{});G.zaun(b,[[-5,-3.3],[-1.0,-3.0]],{saat:2});
  const m=X.bauer(b,[0,0,-.30],.12),p=X.pinsel(b),g=X.glockeAmRiemen(b);const L=V(.32,.052,.03);
  b.teilchen(60,'ballen',(i,t)=>{const u=(t*.42+zufall(i,1))%1;return{p:[(zufall(i,2)-.5)*2.4+.35*t,.04+.25*u,-.75+zufall(i,3)*.95],s:.07+.24*u,a:.13*Math.sin(u*PI)*(1-.4*ss(0,2,t)),c:[.80,.62,.40]}},{boden:0});
  const c=.74;return t=>{const zw=t>=c,s=t-c;
   m.position.set(zw?0:.05,zw?0:-.13,zw?-.30:-.28);if(!zw){kniet(m,t,{beug:.80-.03*ss(.5,.74,t),neig:.24,dreh:-.05});m.fuss('l',m._p(.10,.13,.28),{spitze:0});m.fuss('r',m._p(-.12,.134,-.34),{spitze:1.08,knie:nr(m,-.10,-.35,1)});const zu=ss(-.05,.34,t),heb=ss(.46,.80,t);const Q=L.clone().add(V(0,.10*heb,.01*heb));g.lage(Q,1-.7*heb,.12*spring(t,.5,.5),t);
    const Z=g.griff().add(V(.05,.17,-.02).multiplyScalar(1-zu)),gz=griffziel(Z,nr(m,-.10,-1,.30),nr(m,-1,-.1,-.1),{vor:.128,ab:.014});m.hand('l',gz.ziel,{finger:gz.finger,flaeche:gz.flaeche,ellbogen:nr(m,.8,-.2,-.5)});const w=lerp(.12,.40,zu);m.finger('l',w,{zei:w*1.1,mit:w*1.15,rin:w*1.3,kle:w*1.4,dau:lerp(.15,.62,zu),spreiz:-.2});m._haengen('r',{});p.visible=false;m.schau(Q,.8);
    b.fokus(L,{blende:.9});b.kamera([.62,.42,lerp(1.10,1.0,t/c)],[.29,.055,.02],30,{t})}
   else{kniet(m,t,{beug:.02,dreh:.02});const Q=m._p(.205,1.165+.012*Math.sin(s*2.2),.40);g.lage(Q,0,.24*Math.exp(-s*1.3)*Math.sin(s*9+1.2),t);const gz=griffziel(g.griff(),nr(m,-.62,-.18,.62),nr(m,-.30,-.95,-.05),{vor:.128,ab:.018});m.hand('l',gz.ziel,{finger:gz.finger,flaeche:gz.flaeche,ellbogen:nr(m,.7,-.9,-.2)});m.finger('l',.42,{zei:.44,mit:.50,rin:.60,kle:.66,dau:.62,spreiz:-.3});m._haengen('r',{vor:.1});p.visible=false;
    m.schauFolge(s,[[0,Q.clone().add(V(0,-.06,0)),.8],[.72,V(3.2,.95,2.4),.85,.30]]);m.mimikFolge(s,[[0,'traurig',.75],[.78,'entschlossen',.85,.3]]);b.fokus(m,{blende:.8});b.kamera([lerp(.20,.30,ss(0,1.4,s)),1.20,lerp(1.72,1.55,ss(0,1.4,s))],[.07,1.13,-.05],31,{t})}}}},

 {name:'Schleicht',ab:{satz:3},bau(b){const bo=(x,z)=>0;G.weide(b,{blick:[0,-1],halme:2600,busch:7,licht:{ziel:[0,.6,0],weite:2.8}});b.look('natur',{});
  const l=new Loewe(b);b.add(l);const gr=G.hochgras(b,{n:5200,h:.92,feld:(x,z)=>ss(1.9,1.2,z)*(1-.75*ss(.55,.2,Math.abs(x-.05*z))*ss(-.2,.6,z)),bereich:[[-2.6,-4.2],[2.6,1.9]],saat:1});const vor=G.hochgras(b,{n:110,h:.74,breit:.006,feld:(x,z)=>1,bereich:[[-.55,1.55],[.55,1.95]],saat:7});
  // zweite Einstellung: über seinen Rücken auf die grasende Kuh
  const k=new Rind(b,{lod:'grob',augen:1,glocke:true});k.position.set(-.5,0,4.6);k.rotation.y=-PI/2;b.add(k);
  return t=>{const c=1.02,zw=t>=c,s=.52*t+.05*Math.sin(t*2);l.position.set(0,0,-.55+s);l.rotation.y=.03*Math.sin(t*1.7);l.pirsch(s/.62+.1,{tief:1});const auf=ss(.02,.26,t);l.hals({senk:.62-.12*ss(.2,.9,t),nick:-.10,gier:.03*Math.sin(t*1.3)});l.mimik({lid:lerp(-.0,.90,auf)*l.blinzel(t+2),unt:.45,bi:-1.1,ba:.1,ohr:.75,mw:[0,-.2],pup:.9}).schwung(0,0,-.4*Math.sin(t*4)).wedel(t,{a:.18,heb:-.15});
   const kp=l.punkt('k',[0,1.1,.9]);gr.druck(0,kp.x,kp.z,.42,.95);gr.druck(1,l.position.x,l.position.z,.55,.9);gr.druck(2,l.position.x,l.position.z-.6,.5,.9);vor.visible=!zw;k.visible=zw;
   if(!zw){vor.druck(0,-.25*0,1.7,.30,.75*ss(.05,.8,t));b.fokus(l.punkt('k',[0,1.15,1.0]),{blende:1.05});b.kamera([.24,.70,lerp(2.35,2.15,t)],[0,.585,.3],30,{t,wackeln:.004})}
   else{k.stand(t);k.hals({senk:1,...k.kauen(t*1.4)});lebt(k,t,2);k.haengGlocke(t,.08);const u=t-c;b.fokus(V(0,.8,lerp(.6,3.4,ss(.1,.5,u))),{blende:.5});b.kamera([.62,1.28,-2.1+.25*u],[-.10,.62,2.2],36,{t,wackeln:.004})}}}},

 {name:'Starrt zurück',ab:{satz:4},bau(b){const D=b.zeit(4,'zurück')-.02;G.weide(b,{blick:[0,-1],halme:3600,busch:9,licht:{ziel:[0,.8,0],weite:2.8}});b.look('natur',{});
  const k=new Rind(b,{haar:['hinten'],augen:1,glocke:true,halm:true});b.add(k);const vor=G.hochgras(b,{n:150,h:.74,breit:.006,feld:(x)=>ss(.05,.5,Math.abs(x)),bereich:[[-1.0,2.0],[1.0,2.5]],saat:3});
  const l=new Loewe(b);b.add(l);const gr=G.hochgras(b,{n:4200,h:.90,feld:(x,z)=>ss(1.35,.9,z)*(1-.9*ss(.42,.16,Math.abs(x))*ss(.1,.5,z)),bereich:[[-2.4,-4],[2.4,1.4]],saat:1});
  const DR=.98;return t=>{const zwei=t>=DR;k.visible=vor.visible=!zwei;l.visible=gr.visible=zwei;
   if(!zwei){const u=ss(.05,.72,t),dr=lerp(-PI/2-.25,-PI,u);k.rotation.y=dr+.10*spring(t,.70,.5);k.position.set(-.05,0,-.75);k.gang(t*1.5+.1,{L:lerp(.34,.02,ss(.55,.85,t)),st:.6});k.hals({senk:.7,gier:.2});lebt(k,t,1,{schlag:.35*Math.sin(clamp((t-.30)/.6)*PI)});k.haengGlocke(t,.15);
    b.fokus(V(0,.95,.1),{blende:.8});b.kamera([.05,.62,lerp(3.0,2.55,ss(0,1,t))],[0,.86,-.1],36,{t,wackeln:.004})}
   else{const s=t-DR,fr=ss(.0,.10,s);l.position.set(0,0,-.10-.10*ss(.03,.16,s));l.beine({vl:{x:.115,z:.52,y:.17+.012*Math.sin(s*31)*ss(.1,.3,s),k:-.35},vr:{x:-.115,z:.36},hl:{x:.12,z:-.42},hr:{x:-.12,z:-.62}},{hub:-.24+.05*ss(.02,.15,s),neig:.04-.10*ss(.02,.15,s),mt:.35,blatt:[.03,.05]});
    const schl=puls(s,.52,.86,.12);l.hals({senk:.50-.40*ss(.03,.16,s)+.10*schl,nick:-.05+.16*schl,gier:.02*Math.sin(s*9)});const w=ss(.03,.13,s);l.mimik({lid:lerp(.6,1.55,w),unt:lerp(.4,-.0,w),bi:lerp(-1,1.5,w),ba:lerp(0,.7,w),ohr:lerp(.7,-.85,ss(.05,.2,s)),mw:[1.1*w,-.5*w],pup:lerp(1,.72,w),blick:[0,.05],kiefer:.05*puls(s,.05,.5,.1)}).schwung(0,.6*spring(s,.05,.5),-1.6*spring(s,.05,.6)).wedel(t,{a:.02,heb:.5*w});
    const kp=l.punkt('k',[0,1.1,.9]);gr.druck(0,kp.x,kp.z,.45,.95);gr.druck(1,l.position.x,l.position.z,.55,.9);gr.druck(2,.115,.55,.25,.9);b.fokus(l.punkt('k',[0,1.15,1.0]),{blende:1.0});b.kamera([.10,.92,lerp(2.22,1.92,ss(0,.9,s))],[0,.80,.4],30,{t,wackeln:.004})}}}},

 {name:'Frisst nur',ab:{satz:5},bau(b){G.weide(b,{blick:[-.85,.5],mitte:[0,0],halme:4200,busch:9,akazien:22,licht:{ziel:[0,.8,.2],weite:2.4},frei:(x,z)=>Math.hypot(x,z-.1)<.55});b.look('natur',{});const k=new Rind(b,{haar:['hinten','kopf','rumpf'],augen:1,glocke:true,halm:true});b.add(k);
  const gb=G.hochgras(b,{n:420,h:.26,breit:.008,farben:['#a3973f','#dcc877','#6f7f30'],aehre:.2,feld:(x,z)=>ss(.42,.1,Math.hypot(x-.05,z-1.35)),bereich:[[-.45,.9],[.55,1.8]],saat:4});
  const KP=[[-.55,1.30,-2.75],[1.15,1.75,-1.75],[1.95,1.55,.35],[1.45,.55,2.15]].map(p=>v3(p)),ZP=[[0,.98,-.8],[0,1.05,-.25],[.05,.85,.65],[.06,.33,1.22]].map(p=>v3(p)),KC=new T.CatmullRomCurve3(KP),ZC=new T.CatmullRomCurve3(ZP);
  return t=>{k.stand(t);const ru=.05*Math.max(0,Math.sin(t*2*PI/.85));k.hals({senk:1-.10*ss(1.2,1.55,t)+ru*.5,gier:.10+.10*Math.sin(t*1.7),...k.kauen(t*1.7)});lebt(k,t,3,{schlag:.25*Math.sin(clamp((t-.15)/.7)*PI)});k.haengGlocke(t,.10);const u=ss(.05,1.45,t),P=KC.getPoint(u),Z=ZC.getPoint(u);const mu=k.kopfpunkt(.44,-.05);Z.lerp(k.kopfpunkt(.24,0).add(V(0,-.13,0)),ss(.55,.95,u));gb.druck(0,mu.x,mu.z,.14,.8);b.fokus(u<.5?Z:mu,{blende:.8});b.kamera(P.toArray(),Z.toArray(),lerp(36,31,u),{t,wackeln:.004})}}},

 {name:'Von vorn',ab:{satz:6},bau(b){const c=b.zeit(7,'Da')-b.zeit(6,'Der')+.02;const C=[0,0];G.weide(b,{blick:[-1,0],halme:3400,busch:6,akazien:22,licht:{ziel:[0,.7,.9],weite:4.2},frei:(x,z)=>Math.hypot(x,z)<.5});b.look('natur',{});
  const k=new Rind(b,{haar:['kopf'],augen:1,glocke:true,halm:true});b.add(k);const l=new Loewe(b);b.add(l);const lich=(x,z)=>ss(1.0,1.9,Math.hypot(x*1.15,(z-.05)*.72));
  const gr=G.hochgras(b,{n:19000,h:.80,breit:.014,feld:(x,z)=>lich(x,z)*ss(3.3,2.6,Math.max(Math.abs(x),Math.abs(z-.2)*.8)),bereich:[[-3.4,-3.6],[3.4,4.2]],saat:1,aehre:.25});
  const bo=new T.CatmullRomCurve3([[1.2,0,-3.2],[-1.0,0,-2.8],[-2.05,0,-1.3],[-2.05,0,.8],[-1.2,0,2.4],[-.15,0,2.95]].map(p=>v3(p)));
  return t=>{k.position.set(0,0,0);const zw=t>=c,s=t-c;const heb=zw?ss(-.22,.42,s):0;k.stand(t);k.hals({senk:lerp(1,.18,heb),gier:.0,roll:.06*heb*Math.sin(t*2),...k.kauen(t*1.6)});lebt(k,t,2);k.lid(zw?lerp(.8,1,heb)*(1-puls(s,1.18,1.42,.08)):1);k.haengGlocke(t,.10+.15*puls(t,c+.25,c+.9));
   if(!zw){const u=ss(-.25,c+.1,t)*.94+.02,P=bo.getPointAt(u),D=bo.getTangentAt(u);l.position.copy(P);l.rotation.y=Math.atan2(D.x,D.z);l.pirsch(u*bo.getLength()/.80,{L:.8,tief:.85});l.hals({senk:.4,gier:.45});l.mimik({lid:.7,bi:-.8,ohr:.5}).schwung(0,.3*Math.sin(t*9),-.6).wedel(t,{a:.35,heb:.35});const h=l.p(0,0,.8),h2=l.p(0,0,.2),h3=l.p(0,0,-.5);gr.druck(0,h.x,h.z,.42,1);gr.druck(1,h2.x,h2.z,.50,1);gr.druck(2,h3.x,h3.z,.48,1);
    b.fokus(V(0,.5,0),{blende:.15});{const g=ss(.2,c,t);b.kamera([lerp(3.5,2.9,g),lerp(5.6,5.4,g),lerp(-.8,1.5,g)],[lerp(-.35,-.10,g),.1,lerp(-.55,1.86,g)],lerp(43,54,g),{t,wackeln:.003})}}
   else{const vo=ss(-.1,.34,s);l.rotation.y=PI;l.position.set(.0,0,lerp(2.82,2.62,vo));l.beine({vl:{x:.115,z:.40},vr:{x:-.115,z:.52},hl:{x:.12,z:-.45},hr:{x:-.12,z:-.6}},{hub:lerp(-.16,-.05,vo),neig:-.02,mt:.3});const bl=1-puls(s,.92,1.10,.07)-puls(s,1.16,1.34,.07);const w=ss(.62,.76,s);l.hals({senk:.18-.08*w,nick:.0,roll:.14*ss(1.0,1.3,s),gier:0});l.mimik({lid:lerp(.75,1.5,w)*clamp(bl),unt:lerp(.3,0,w),bi:lerp(-.8,1.3,w),ba:.4*w,ohr:lerp(.6,-.45,w),mw:[.8*w,-.4*w],pup:lerp(1,.8,w)}).schwung(0,.4*spring(s,.64,.5),-1.0*spring(s,.64,.5)).wedel(t,{a:.1,heb:.3});
    const h=l.p(0,0,.8),h2=l.p(0,0,.2);gr.druck(0,h.x,h.z,.55,1);gr.druck(1,h2.x,h2.z,.6,1);gr.druck(2,2.2,1.9,1.5,1);b.fokus(V(.05,1.05,1.6),{blende:.55});b.kamera([lerp(3.75,3.45,ss(0,1.9,s)),1.12,1.50],[0,.98,1.43],33,{t,wackeln:.003})}}}},

 {name:'Forscher',ab:{satz:8},bau(b){const c=b.zeit(9,'vier')-b.zeit(8,'Klappt')-.12;G.weide(b,{blick:[-.05,-1],halme:4200,busch:9,licht:{ziel:[.2,.9,-.8],weite:3.6},spur:(x,z)=>ss(1.0,.4,Math.abs(x-.75))*.8});b.look('natur',{});
  const ZG=new T.Group();b.add(ZG);G.zaun(b,[[.02,-.30],[-.02,-1.8],[-.25,-6.5]],{saat:4,abstand:1.5,eltern:ZG});
  const f=X.forscherin(b,[-.60,0,-.75],.95),m=X.bauer(b,[-.52,0,-1.72],1.15),e=X.eimer(b),p=X.pinsel(b),kb=X.klemmbrett(b),st=X.stift(b);p.scale.setScalar(1);
  const bahn=s=>[.84+.05*Math.sin(s),1.9-s];const R=[['braun',0,0,6.3],['creme',0,1,3.9],['unsere',1,0,1.5],['grau',1,0,-.95]].map(([a,au,kr,s0],i)=>{const r=new Rind(b,{art:a,lod:i===2?'fein':'grob',haar:i===2?['hinten']:[],augen:au,kreuz:kr,glocke:i===2});b.add(r);return{r,s0}});
  return t=>{const nah=t>=c,s=t-c;ZG.visible=!nah;R.forEach(({r,s0},i)=>{zieht(r,s0+1.02*t,bahn,{ph:i*.37});lebt(r,t,i);if(r.glock)r.haengGlocke(t,.2,1.3)});
   f.stehen(t,{});m.stehen(t+1.3,{});
   // Brett: linke Hand hält unten, rechte schreibt
   const bp=nah?f._p(.02,1.26,.315):f._p(.05,1.12,.34),q=new T.Quaternion().setFromEuler(nah?new T.Euler(-.10,f.rotation.y+.05,.03*Math.sin(s*2),'YXZ'):new T.Euler(-.95,f.rotation.y+PI+.05,0,'YXZ'));kb.position.copy(bp);kb.quaternion.copy(q);kb.updateMatrixWorld(true);
   const kp=(x,y,z)=>kb.localToWorld(V(x,y,z)),kr=(x,y,z)=>V(x,y,z).applyQuaternion(q);
   if(nah){const g=griffziel(kp(.112,-.125,-.006),kr(-.80,.35,-.10),kr(0,0,1),{vor:.052,ab:.022});f.hand('l',g.ziel,{finger:g.finger,flaeche:g.flaeche,ellbogen:nr(f,.8,-.9,-.1)});f.finger('l',.06,{dau:.55,spreiz:.1})}else{const g=griffziel(kp(-.108,-.045,-.004),kr(.75,.35,-.35),kr(0,.1,1),{vor:.080,ab:.020});f.hand('l',g.ziel,{finger:g.finger,flaeche:g.flaeche,ellbogen:nr(f,.7,-.9,-.1)});f.finger('l',.20,{dau:.45,spreiz:.1})}
   const BL=[.10,.46,.82].map(x=>x);BL.forEach((t0,j)=>kb.blatt(j,ss(t0,t0+.30,s)));kb.blatt(3,0);
   if(nah){const Pz=kp(-.128,-.135+.010*Math.sin(s*7),.030+.008*Math.sin(s*9));X.haeltStift(f,st,Pz,kr(-.62,-.45,.42),{pol:nr(f,-.9,-.8,-.1),flaeche:kr(.35,.3,-1).toArray()})}else{const wx=.045+.030*Math.sin(t*9),wy=-.075+.012*Math.sin(t*23);X.haeltStift(f,st,kp(wx,wy,.004),kr(.45,-.40,.72),{pol:nr(f,-.9,-.7,-.1),flaeche:kr(-.25,.2,-1).toArray()})}
   // Bauer hält den Eimer vor sich am Henkel, Pinsel steckt darin
   m._haengen('l',{ab:.12,vor:.05});const hp=m.handpunkt('l',.078,.016,0);m.finger('l',.86,{dau:.72});e.stell(0);e.position.set(hp.x,hp.y-(X.EH-.022)-.150,hp.z);e.rotation.set(0,m.rotation.y+PI/2,.03*Math.sin(t*2.1),'YXZ');e.updateMatrixWorld(true);p.position.copy(e.localToWorld(V(.045,.03,.02)));p.rotation.set(.12,0,-.30);
   {const P=m._p(-.13,1.135,.40),g=griffziel(V(.0,1.115,P.z),nr(m,.1,-.15,1),V(0,-1,0),{vor:.085,ab:.030});m.hand('r',g.ziel,{finger:g.finger,flaeche:g.flaeche,ellbogen:nr(m,-.9,-.5,-.2)});m.finger('r',.45,{dau:.4})}
   const ru=R[2].r;f.schauFolge(t,[[0,R[1].r.p(0,.95,-.8),.8],[.55,kb.position.clone(),.85,.28],[1.25,ru.p(0,.95,-.8),.8,.3],[c-.02,kb.position.clone(),.9,.1]]);m.schau(ru.p(0,.95,-.8),.8);f.mimikFolge(t,[[0,'konzentriert',.5],[1.2,'ueberrascht',.35,.25],[2.0,'konzentriert',.4,.2]]);m.mimik({preset:'stolz',staerke:.7});
   if(!nah){b.fokus(f,{blende:.5});b.kamera([lerp(-.20,-.10,t/c),1.62,2.65],[-.04,1.08,-1.2],40,{t,wackeln:.004})}
   else{const N=kr(0,.15,1).normalize(),Q=kp(0,.02,0);const P=Q.clone().addScaledVector(N,lerp(1.12,.98,ss(0,1.4,s))).add(V(.0,.02,0));b.fokus(Q,{blende:.6});b.kamera(P.toArray(),kp(0,-.075,0).toArray(),30,{t,wackeln:.004,roll:0});}}}},

 {name:'Fünfzehn',ab:{satz:10},bau(b){G.weide(b,{blick:[0,-1],mitte:[0,-2],halme:3800,busch:0,akazien:22,licht:{ziel:[0,.5,-3.2],weite:5.2},frei:(x,z)=>false,fels:false});b.look('natur',{});
  const art=['braun','creme','schwarz','scheck','grau','unsere'];const P=[[-2.19,-0.88],[-0.25,-0.62],[1.71,-0.10],[-1.26,-2.35],[0.03,-2.46],[2.73,-3.03],[-3.05,-4.48],[-0.58,-4.46],[0.88,-4.09],[-1.39,-6.10],[0.94,-6.24],[2.65,-5.93],[-2.03,-7.70],[-0.38,-8.05],[1.85,-8.29]];// so verteilt, dass kein Kopf in einem Nachbarn steckt
  const R=P.map(([x,z],i)=>{const r=new Rind(b,{art:art[(i*5+Math.floor(i/3))%6],lod:'grob'});r.position.set(x,0,z);r.rotation.y=.5+1.1*(zufall(i,3)-.5)+(i%2?PI:0);b.add(r);return r}),U=R.map(r=>X.umriss(b,r));
  const REST=[[-3.7,-10.1],[-1.5,-10.5],[.7,-10.7],[3.1,-10.2],[-2.7,-12.9],[-.4,-13.2],[1.9,-12.8],[4.3,-12.7],[-5.0,-12.2]].map(([x,z],i)=>{const r=new Rind(b,{art:art[(i*5+2)%6],lod:'grob'});r.position.set(x,0,z);r.rotation.y=.4+1.0*(zufall(i,13)-.5)+(i%2?0:PI);b.add(r);return r});
  const t0=b.zeit(10,'holten')-b.zeit(10,'Von')+.06,t1=b.zeit(10,'fünfzehn')-b.zeit(10,'Von')+.30,Tz=P.map((_,i)=>lerp(t0,t1,Math.pow(i/14,.92)));const folge=[7,1,12,5,9,3,14,0,10,6,2,13,4,11,8];const rang=folge.reduce((a,v,i)=>(a[v]=i,a),[]);
  const Z=Array.from({length:15},(_,i)=>{const s=b.schrift(String(i+1),{hoehe:.62,farbe:i===14?'#ffd21f':'#ffffff',rand:'#141414',dicke:.17,immerVorn:true});return s});b.s.add(b.cam);Z.forEach(z=>{b.cam.add(z);z.visible=false});
  b.teilchen(15*14,'ballen',(i,t)=>{const k=Math.floor(i/14),u=(t-Tz[rang[k]])/1.0,r=P[k],a=zufall(i,1)*6.28,w=.35+.5*zufall(i,2);return{p:[r[0]+Math.cos(a)*w*(1+.4*u)+.25*u,.15+.9*zufall(i,3)*(1-.55*u),r[1]+Math.sin(a)*w*(1+.4*u)],s:.18+.55*clamp(u),a:u<=0||u>=1?0:.30*Math.sin(Math.sqrt(u)*PI),c:[.80,.62,.40]}},{boden:0});
  return t=>{R.forEach((r,i)=>{const u=clamp((t-Tz[rang[i]]+.05)/.42);r.aufloesen(u);if(u<.985){r.stand(t+i);r.hals({senk:.3+.65*zufall(i,6),gier:.25*Math.sin(t*.8+i)});lebt(r,t,i)}U[i].zeig(ss(.35,1,u))});REST.forEach((r,i)=>{r.stand(t+i*1.3);r.hals({senk:.3+.65*zufall(i,16),gier:.25*Math.sin(t*.8+i*2)});lebt(r,t,i+4)});
   let n=0;Tz.forEach(z=>{if(t>=z)n++});Z.forEach((z,i)=>{const on=i===n-1;z.visible=on;if(on){const k=1+.22*Math.exp(-(t-Tz[i])*11)*(i===14?1.6:1);z.position.set(0,.235,-1);z.scale.setScalar(.30*k)}});
   const u=ss(0,3.4,t);b.fokus(V(0,.5,-3),{blende:.12});b.kamera([lerp(-.5,.35,u),lerp(5.0,5.7,u),lerp(3.9,3.4,u)],[0,.0,-3.35],lerp(51,51,u),{t,wackeln:.003})}}},

 {name:'Kein einziges',ab:{satz:11},bau(b){G.weide(b,{blick:[0,-1],halme:3800,busch:7,licht:{ziel:[0,.9,-1.4],weite:4.2}});b.look('natur',{});const n=b.zeit(11,'kein')-b.zeit(11,'Von');
  const O=[['unsere',0,.35,0],['creme',-1.22,-1.0,.10],['schwarz',.98,-.50,-.12],['braun',-.42,-2.3,.06],['scheck',.62,-2.25,-.05],['grau',-1.62,-2.5,.14],['unsere',1.72,-2.6,-.16],['creme',0,-4.4,0],['braun',-1.15,-4.6,.1],['schwarz',1.2,-4.5,-.1],['grau',2.4,-5,-.1],['scheck',-2.4,-5,.1]];
  const R=O.map(([a,x,z,d],i)=>{const r=new Rind(b,{art:a,lod:i<1?'fein':'grob',haar:i?[]:['hinten','kopf'],augen:1,glocke:!i,halm:!i});r.position.set(x,0,z);r.rotation.y=PI+d;b.add(r);return r});
  const N=b.schrift('0',{hoehe:.62,farbe:'#ffd21f',rand:'#141414',dicke:.17,immerVorn:true});b.s.add(b.cam);b.cam.add(N);
  return t=>{R.forEach((r,i)=>{r.stand(t+i);const k=i?0:ss(1.05,1.65,t);r.hals({senk:i?.1+.25*zufall(i,5):.02,gier:i?.3*Math.sin(t*.7+i*2):2.15*k,roll:-.10*k,...(i?{}:r.kauen(t*1.5))});lebt(r,t,i,{a:.22+.14*zufall(i,8),schlag:i===0?.0:.0});if(!i)r.haengGlocke(t,.12+.15*k)});
   const s=t-n;N.visible=s>=0;if(s>=0){N.position.set(0,.235,-1);N.scale.setScalar(.30*(1+.4*Math.exp(-s*9)))}
   const u=ss(0,2.5,t);b.fokus(V(0,1,1.0),{blende:.35});b.kamera([lerp(-.55,-.15,u),lerp(1.50,1.28,u),lerp(4.6,3.75,u)],[lerp(0,-.12,u),.93,0],37,{t,wackeln:.004})}}},

 {name:'Überraschung',ab:{satz:12},bau(b){const c=b.zeit(12,'Überraschung')-b.zeit(12,'Vermutlich')+.02;G.weide(b,{blick:[0,-1],halme:3000,busch:7,licht:{ziel:[0,.6,.4],weite:2.8}});b.look('natur',{});const l=new Loewe(b);b.add(l);
  const gr=G.hochgras(b,{n:5200,h:.86,feld:(x,z)=>ss(1.5,1.0,z)*(1-.9*ss(.42,.18,Math.abs(x))*ss(-.1,.5,z)),bereich:[[-2.5,-4],[2.5,1.6]],saat:2});const st=X.deckung(b);const k=new Rind(b,{haar:['hinten'],augen:1,glocke:true});b.add(k);
  return t=>{const zw=t>=c,s=t-c;l.position.set(0,0,-.05);const he=ss(.18,.62,t),fa=zw?ss(.62,.92,s):0;const wak=.012*Math.sin(t*7)*he;
   l.beine({vl:{x:lerp(.115,.035,he),z:lerp(.50,1.0,he),y:lerp(0,.37,he)*(1-fa)+.02*Math.sin(t*5)*he*(1-fa),k:-.75*he*(1-fa)},vr:{x:-.125,z:.50},hl:{x:.15,z:-.42},hr:{x:-.15,z:-.45}},{hub:-.31,neig:.0,mt:.6,blatt:[.03,.05]});
   const mk=zw?ss(.42,.55,s):0;const li=Math.sin(t*3.1);l.hals({senk:lerp(.46,.12,he)-.10*mk,nick:lerp(-.05,.02,he),gier:zw?0:.05*li});l.mimik({lid:lerp(.95,1.5,mk),unt:lerp(.45,0,mk),bi:lerp(-.7,1.4,mk),ba:.3+.3*mk,ohr:lerp(.35,-.8,mk),mw:[.7,.35*(1-mk)-.4*mk],blick:[zw?0:.22*Math.sign(li)*ss(.2,.5,Math.abs(li)),0]}).schwung(0,0,-.3*Math.sin(t*3)).wedel(t,{a:.25,heb:.1});
   st.an(l,t,he,fa);const kp=l.punkt('k',[0,1.1,.9]);gr.druck(0,kp.x,kp.z,.45,.95);gr.druck(1,0,0,.55,.9);gr.druck(2,.05,.75,.3,.8);k.visible=zw;
   if(!zw){b.fokus(l.punkt('k',[0,1.15,1.0]),{blende:.8});b.kamera([.16,.74,lerp(2.45,2.22,t/c)],[0,.62,.4],30,{t,wackeln:.004})}
   else{const u=ss(.05,.50,s);k.position.set(-.05,0,3.05);k.rotation.y=lerp(1.15,0,u)+.08*spring(s,.5,.5);k.gang(s*1.7+.2,{L:lerp(.34,.02,ss(.35,.6,s)),st:.6});k.hals({senk:.8,gier:-.2});lebt(k,t,1,{schlag:-.35*Math.sin(clamp((s-.15)/.6)*PI)});k.haengGlocke(t,.15);b.fokus(V(0,.9,2.2),{blende:.55});b.kamera([.46,1.02,-.55],[-.02,.80,2.2],38,{t,wackeln:.004})}}}},

 {name:'Ertappt',ab:{satz:13},bau(b){G.weide(b,{blick:[0,-1],halme:3400,busch:7,licht:{ziel:[0,.8,.2],weite:2.8}});b.look('natur',{});const l=new Loewe(b);b.add(l);const gr=G.hochgras(b,{n:4600,h:.72,feld:(x,z)=>ss(1.4,.9,z)*(1-.8*ss(.55,.25,Math.abs(x))*ss(-.1,.5,z)),bereich:[[-2.5,-4],[2.5,1.5]],saat:2});
  return t=>{const u=ss(-.05,.42,t),ga=ss(1.05,1.32,t)*(1-ss(1.72,1.95,t));l.position.set(0,0,-.10);l.rotation.y=.18;l.sitz(u,{duck:1,atem:.004*Math.sin(t*3)});const se=ss(.42,.66,t)-1.75*ss(.86,1.04,t)*0;
   const zk=puls(t,.74,1.0,.07);l.hals({senk:lerp(.3,.55,u),nick:lerp(-.1,.60,u)-.34*ga,gier:-.62*se-.0,roll:.08*se});l.mimik({lid:lerp(1.45,.95,ss(.2,.5,t))*(1-.88*ga),unt:.1+.6*ga,bi:lerp(1.4,1.0,se)*(1-ga)-.4*ga,ba:.5*(1-ga),ohr:lerp(-.8,-.25,se)-.4*ga,mw:[.7+.5*ga,.35*se*(1-ga)],blick:[lerp(0,-.30,se)*(1-zk)*(1-ga)+.62*zk,.10*se*(1-zk)],kiefer:.92*ga,zunge:ga}).schwung(0,1.0*spring(t,.35,.7),-1.0*spring(t,.35,.7)).wedel(t,{a:.35,f:.8});
   gr.druck(0,0,.25,.6,.95);gr.druck(1,0,-.4,.6,.95);gr.druck(2,0,.7,.4,.8);b.fokus(l.punkt('k',[0,1.15,1.0]),{blende:.8});b.kamera([.12,1.16,lerp(2.75,2.55,ss(0,1.9,t))],[0,1.03,.1],33,{t,wackeln:.004})}}},

 {name:'Die Nächste',ab:{satz:14},bau(b){const E=b.dauer,S=malplatz(b),{m,p,e}=S,alt=new Rind(b,{haar:['hinten'],augen:1,glocke:true,halm:true}),neu=new Rind(b,{haar:['hinten'],augen:0,glocke:true});b.add(alt);b.add(neu);const l=new Loewe(b,{lod:'grob',haar:false});b.add(l);
  const tA=E-1.02;// erster Strich der Neuen; Bahn rund um die Pupille, beginnt innen
  const BAHN=[[-.082,.004],[-.045,.046],[0,.060],[.045,.050],[.080,.012],[.050,-.030],[.006,-.049],[-.042,-.036],[-.070,-.006]];
  return t=>{S.herde(t+1.4);
   {const s=Math.max(0,t-.42),w=2.0*s*s/(s+.45);alt.visible=w<9;alt.position.set(-1.25*ss(.25,3.2,w)*(w/2.6),0,w);alt.rotation.y=-.42*ss(.1,2,w);if(w>.001)alt.gang(w/1.12,{L:1.12*ss(0,.6,w)});else alt.stand(t);alt.hals({senk:-.02,gier:1.2*(1-ss(.3,.8,t))});lebt(alt,t,1);alt.haengGlocke(t,.22,1.4);alt.mal(1,1,1,1)}
   {const u=ss(1.05,tA-.10,t),w=(1-u)*2.6;neu.visible=t>1.0;neu.position.set(.85*(1-u)**1.0*1.6,0,w*.9);neu.rotation.y=.55*(1-u);neu.gang(-w/.9+.05,{L:.9*ss(0,.5,w)});neu.hals({senk:0,gier:.10*Math.sin(t*1.3)});neu.ohr(0).lid(1).wedel(t-E,{a:.05+.12*(1-u),f:.8});neu.haengGlocke(t,.15);}
   const [mx,my]=neu.bahn(BAHN,clamp((t-tA)/(E-tA-.03)));
   {const s=t*1.15;l.visible=t<2.6;l.position.set(-1.5-s*.75,S.w.boden(-1.5-s*.75,8.2+s*.5),8.2+s*.5);l.rotation.y=-1.0;l.geh(s/1.05);l.hals({senk:.6,gier:.0}).mimik({}).wedel(t,{a:.3})}
   const taucht=puls(t,.10,1.00,.30),win=puls(t,1.12,2.0,.18),ma=ss(tA-.42,tA-.06,t);
   kniet(m,t,{beug:.02*ma+.30*taucht,dreh:.55*taucht,neig:-.10*taucht});e.updateMatrixWorld(true);
   const HZ=neu.backe(mx,my),Pm=HZ.clone().add(V(0,0,-.002-.03*(1-ss(tA-.10,tA,t))));
   const Ei=e.localToWorld(V(-.02,.17,.0)),st1=V(-.25,1,.10).normalize(),st2=V(-.80,.10,-.58).normalize();const ruhe=m._p(-.10,.98,.42);const P=ruhe.clone().lerp(Ei.clone().add(V(0,.02*Math.sin(t*9),0)),ss(.12,.42,t)*(1-ss(.72,1.05,t))).lerp(Pm,ma);const st=st2.clone().lerp(st1,ss(.0,.3,t)*(1-ss(.8,1.1,t))).normalize();
   X.haeltPinsel(m,'r',p,P,st,{pol:V(-.55,-.8,.25),flaeche:[.15,-.55,.85]});
   if(win>0){const wk=.5+.5*Math.sin(t*13);const A=m._p(.27,1.17+.03*wk,.55),B=m._p(.135,.545,.24);const Q=B.clone().lerp(A,win),fi=nr(m,lerp(-.25,.15,win),lerp(-.35,lerp(.95,.55,wk),win),lerp(.9,.25,win)),fl=nr(m,0,lerp(-1,.15,win),lerp(-.25,-1,win));const g=griffziel(Q,fi,fl,{vor:.07,ab:.022});m.hand('l',g.ziel,{finger:g.finger,flaeche:g.flaeche,ellbogen:nr(m,.8,-.5,-.3)});m.finger('l',.22+.45*wk*win,{dau:.2,spreiz:.2})}else linksAufKnie(m);
   const auge=neu.p(-.1,.97,-.9);m.schauFolge(t,[[0,Ei.clone(),.85],[.55,Ei.clone(),.85],[.98,V(.4,1.0,1.6),.8,.3],[tA-.35,V(-.16,.96,-.95),.75,.3]]);m.mimikFolge(t,[[0,'zufrieden',.6],[1.0,'freude',.8,.25],[tA-.25,'konzentriert',.95,.25]]);
   b.fokus(V(0,1,-.95),{blende:.9});b.kamera(HOOKKAM.pos,HOOKKAM.ziel,HOOKKAM.fov,{t:t-E,wackeln:.003})}}}
]};
