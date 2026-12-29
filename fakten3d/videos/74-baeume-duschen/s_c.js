// Bilder 11, 12 (Küche mit drei Thermometern) und 15 (Bernd winkt aus dem Fenster)
import {malTex} from 'fakten3d';import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,ort,strahlAuf,eisMat,baeume,regner,M,S,kopf,stell,reden,haeng,haltBecher,atem,berndFrost,wa,we,DAUER} from './ort.js';
const E=[];
// ---------- Küche: Wand z=0, Fenster links, Thermometer rechts daneben. Draußen die Wiese (kleiner Ausschnitt mit einer Lücke)
const FX=-.70,FY=1.02,FW=1.12,FH=1.26;
const kueche=(b,luecke)=>{W.himmelswelt(b,{art:'nacht',sonne:[-.5,.6,.45],st:.55,sf:'#a9c4ff',um:.85,nebel:.010,oben:'#0d1f45',mitte:'#1f3d70',unten:'#4d70a4',sterne:1,weite:3.4,ziel:[0,1.3,.6]});b.aufheller(.55,'#ffdcb4');b.punkt([.35,2.35,1.6],'#ffc98a',9,6);b.punkt([1.2,1.5,2.4],'#ffe0bd',2.2,4);
  const B=new W.Bauer(b,9),E=new T.Group();b.s.add(E);const w='wand:#e8c98f';B.q(3.2,2.9,.14,w,[FX-FW/2-1.6,0,-.07]);B.q(4.2,2.9,.14,w,[FX+FW/2+2.1,0,-.07]);B.q(FW,FY,.14,w,[FX,0,-.07]);B.q(FW,2.9-FY-FH,.14,w,[FX,FY+FH,-.07]);
  // Kacheln halbhoch, Leiste, Fensterrahmen, Bank
  B.q(7,.92,.02,'fliesen:#dfeae6',[.4,0,.012]);B.q(7,.05,.045,'holz:#8a5f38',[.4,.92,.02],null,{r:.01});for(const s of [-1,1])B.q(.07,FH+.08,.10,'lack:#f3efe2',[FX+s*(FW/2+.01),FY-.04,.01],null,{r:.008});B.q(FW+.2,.09,.12,'lack:#f3efe2',[FX,FY+FH,.01],null,{r:.01});B.q(FW+.26,.045,.26,'lack:#f3efe2',[FX,FY-.045,.07],null,{r:.012});B.q(.035,FH,.05,'lack:#f3efe2',[FX,FY,-.03]);B.q(FW,.035,.05,'lack:#f3efe2',[FX,FY+FH*.62,-.03]);
  for(const s of [-1,1])B.polster(.17,FH+.22,.06,'stoff:#c8453a',[FX+s*(FW/2+.06),FY-.10,.10],null,{r:.03,n:4});B.rohr([[FX-.85,FY+FH+.17,.12],[FX+.85,FY+FH+.17,.12]],.014,'holz:#7a5030',{seg:2});
  // Blumentopf und Apfel auf der Bank
  B.zyl(.055,.09,'ton:#b9653c'.replace('ton','matt'),[FX-.40,FY,.10],null,{oben:.068});for(let i=0;i<9;i++)B.kug(.035,'matt:'+(i%3?'#4c8a3a':'#d8485a'),[FX-.40+.05*sin(i*2.4),FY+.12+.012*i,.10+.05*cos(i*2.4)],{ringe:6,seg:9});B.kug(.040,'plast:#c23a2c',[FX+.36,FY+.036,.10],{seg:14,ringe:10});B.kug(.040,'plast:#cf6a2c',[FX+.27,FY+.036,.13],{seg:14,ringe:10});
  // Regal mit Gläsern weiter rechts, geschnitztes Brett über den Thermometern
  B.q(.52,.24,.022,'holz:#c08a50',[.35,2.06,.012],null,{r:.03});b.z74=M(b,{breite:.43,stil:'geschnitzt',farbe:'#2c1709',pos:[.35,2.18,.0365]});
  B.q(1.0,.03,.20,'holz:#a8713c',[1.95,1.95,.11],null,{r:.006});for(let i=0;i<5;i++)B.zyl(.045,.13,['email:#e9e2d0','email:#7fa6a0','email:#c8604a'][i%3],[1.55+i*.19,1.98,.11],null,{seg:20});
  // Draußen
  B.q(26,.02,24,'wiese:#6f9aa0',[0,-.02,-13]);const li=[[-2.5,-4.6,1],[-.62,-4.8,2],[1.25,-4.6,3],[3.0,-4.9,4],[-3.7,-7.4,2],[-1.9,-7.6,3],[-.1,-7.5,1],[1.7,-7.7,4],[-2.8,-10.4,1],[-.9,-10.5,4],[1.0,-10.4,2]].map(([x,z,s],i)=>({x,z,saat:s,dreh:i,h:1,art:'eis',eis:true,fein:false}));const U=new T.Group();b.s.add(U);baeume(b,B,li,{glanz:.32});
  const rg=[{x:-1.95,z:-4.0,h:2.3,saat:1,n:130},{x:-.45,z:-3.5,h:2.3,saat:2,n:120,...(luecke!==undefined?{aus:luecke}:{})},{x:1.1,z:-4.0,h:2.3,saat:7,n:110},{x:-.9,z:-6.4,h:2.4,saat:3,n:90},{x:.9,z:-6.5,h:2.4,saat:5,n:90}];regner(b,rg,{lampe:[-1.6,2.6,-5.5],hell:1.1});b.punkt([-1.6,2.5,-5.6],'#ffcf8a',14,8);
  if(luecke!==undefined){const tx=malTex('dunkel74',256,256,(g,w)=>{const r=g.createRadialGradient(128,128,20,128,128,126);r.addColorStop(0,'rgba(5,10,26,1)');r.addColorStop(.62,'rgba(5,10,26,.95)');r.addColorStop(1,'rgba(5,10,26,0)');g.clearRect(0,0,w,w);g.fillStyle=r;g.fillRect(0,0,w,w)});b.netz(new T.PlaneGeometry(2.5,3.0),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:.80,depthWrite:false,fog:false}),[-.60,1.75,-3.35])}
  E.add(B.ende());
  // Drei Tafeln: Mond (draußen), Blüte (im Eis), kleine mit dem Baum
  const mo=D.thermometer(b,{bild:'mond'}),bl=D.thermometer(b,{bild:'bluete'}),bm=D.thermometer(b,{bild:'baum',h:.40,w:.135});mo.position.set(.175,1.52,.014);bl.position.set(.365,1.52,.014);bm.position.set(.545,1.49,.014);for(const g of [mo,bl,bm]){b.kugel(.007,b.mat('#8a6a3a',{metall:.8,rau:.3}),[g.position.x,g.position.y+(g===bm?.285:.395),.03])}
  // Tisch vorn unten
  return{mo,bl,bm}};
const VX=.02,VY=.30; // Stand von Resi
{const a0=wa(9)-.45,e1=wa(10)-.30,WA=wa(9,'wärmer')-.05;
E.push(S('kueche',a0,b=>{const K=kueche(b);const m=L.resiNacht(b),c=D.becher(b,{mb:.128,voll:.95});const da=b.teilchen(16,'punkt',(i,t)=>{const p=(t*.5+i/16)%1;return{p:[c.position.x+.025*sin(i*3+p*5),c.position.y+.11+.20*p,c.position.z+.02*cos(i*2+p*4)],s:.012+.04*p,a:.10*sin(PI*p),c:[1,.95,.88],h:.3}});
  return (F,t)=>{kamBahn(b,F,[[a0,[.02,1.52,3.02],[.02,1.52,.0],41],[lerp(a0,e1,.35),[.02,1.52,2.96],[.02,1.53,.0],40.5],[WA+.2,[.03,1.53,2.90],[.03,1.54,.0],40],[e1,[.03,1.53,2.86],[.03,1.54,.0],40]]);
    const tr=s1(F,a0-.05,a0+.18)*(1-s1(F,a0+.85,a0+1.15)),wo=s1(F,a0+1.05,a0+1.45);c.zeichen.visible=false;stell(m,-.27,.62,lerp(.10,.30,wo));m.stehen(t,{beugen:.02,atem:sin(t*2.4),kopf:[-.08*tr,0,0]});
    const M0=mund(m),A=achsen(m);const trinkP=M0.clone().addScaledVector(A.vor,.055).add(V(0,-.098,0)),ruh=m._p(-.13,1.19,.31);const P=mix(ruh,trinkP,tr);haltBecher(m,'r',c,P,{vorn:mix(b.cam.position.clone().sub(P).setY(0),b.cam.position.clone().sub(P).setY(0),0),oben:V(0,1,0).addScaledVector(A.vor,-.34*tr),ellbogen:m._r_(-.55,-1,-.1)});
    armMisch(m,'l',()=>flach(m,'l',m._p(.215,1.02,.115),{finger:m._r_(-.35,-.5,.75),flaeche:m._r_(-1,0,-.1),ellbogen:m._r_(1,0,-.5)},.55),()=>kuppe(m,'l',V(.340,1.36,.050),{finger:V(.55,.35,-.75).normalize(),flaeche:V(-.2,-.9,-.3),ellbogen:V(.7,-.9,.1)}),s1(F,WA-.32,WA)*(1-s1(F,e1-.35,e1-.05)));
    K.mo.setze(.34+.004*sin(t*3));K.bl.setze(lerp(.44,.66,s1(F,WA-.15,WA+.45))+.004*sin(t*2.6));K.bm.setze(.60);
    m.schauFolge(F,[[-9,V(-.6,1.6,-3),.7],[a0+.95,V(.30,1.5,0),.85,.3],[e1-.55,b.cam.position.clone(),.85,.3]]);m.mimikFolge(F,[[-9,'schluerft74',1],[a0+.95,'selig74',.9],[WA,'froh74',1.1]]);if(F>e1-.6){m.k.kopf.rotation.x+=.10*sin((F-e1+.6)*14)*sin(PI*clamp((F-e1+.6)/.6));m.updateMatrixWorld(true)}
    b.fokus(m.k.kopf,{blende:.30})}}))}
{const a0=wa(10)-.30,e1=wa(11)-.55,KA=wa(10,'kälter'),SI=wa(10)+.10,PR=lerp(a0,KA,.50),FE=KA-.22;
E.push(S('kaelter',a0,b=>{const K=kueche(b,-9);const m=L.resiNacht(b),c=D.becher(b,{mb:.128,voll:.6});
  const sp=b.teilchen(170,'punkt',(i,t)=>{const x=t+a0-PR-.02-.16*zufall(i,9);if(x<0||x>.7)return null;const A=SP;const v=2.2+1.4*zufall(i,1),q=(zufall(i,2)-.5)*.9,r=(zufall(i,3)-.5)*.7;return{p:[A.p.x+(A.d.x*v+A.r.x*q)*x,A.p.y+(A.d.y*v+r)*x-4.9*x*x,A.p.z+(A.d.z*v+A.r.z*q)*x],s:.0075+.006*zufall(i,4),a:.95*(1-x/.75),c:[.10,.045,.018],h:0}});let SP={p:V(0,-9,0),d:V(1,0,0),r:V(0,0,1)};
  return (F,t)=>{kamBahn(b,F,[[a0,[.45,1.50,1.16],[.43,1.50,0],36],[lerp(a0,PR,.78),[.50,1.49,1.02],[.49,1.49,0],34.5],[lerp(a0,PR,.78)+.0001,[.03,1.53,2.88],[.03,1.54,.0],40],[FE-.0001,[.03,1.53,2.80],[.03,1.54,.0],40],[FE,[-.35,1.56,2.1],[-.52,1.50,-.3],39],[e1,[-.38,1.56,1.72],[-.54,1.48,-.5],38]]);
    K.mo.setze(.34);K.bl.setze(.66+.004*sin(t*3));const s=s1(F,SI,KA+.1);K.bm.setze(lerp(.60,.10,s)+.010*sin(F*30)*(s>0&&s<1?1:0));
    const pr=s1(F,PR-.12,PR-.02)*(1-s1(F,PR+.24,PR+.45)),wk=s1(F,FE-.35,FE-.05);const y0=.42;c.zeichen.visible=false;if(F<FE)stell(m,-.27,.62,lerp(.30,PI-.62,wk));else stell(m,-.76,.62,PI-.25);m.stehen(t,{beugen:.02+.16*pr,atem:sin(t*5)});const A=achsen(m),M0=mund(m);
    const run=m._p(-.15,1.10,.34);const trinkP=M0.clone().addScaledVector(A.vor,.055).add(V(0,-.098,0));const tr=1-s1(F,PR-.30,PR-.08);const P=mix(run,trinkP,tr);haltBecher(m,'r',c,P,{vorn:wk<.5?b.cam.position.clone().sub(P).setY(0):m._r_(0,0,1),oben:V(0,1,0).addScaledVector(A.vor,-.30*tr).addScaledVector(A.li,.10*pr),ellbogen:m._r_(-.55,-1,-.1)});
    armMisch(m,'l',()=>haeng(m,'l'),()=>frei(m,'l',[.30,1.35,.30],[.2,.85,.35],[-.3,0,1],[.8,-.6,-.3],.2,{spreiz:.6}),s1(F,PR-.1,PR+.1));
    const Z=V(.545,1.40,.02);if(F<PR+.4)SP={p:M0.clone().addScaledVector(A.vor,.02),d:A.vor.clone(),r:A.li.clone()};
    m.schauFolge(F,[[-9,Z,.8],[PR+.45,Z,.95],[FE-.30,V(-.2,1.4,-4.2),.85,.25]]);m.mimikFolge(F,[[-9,'schluerft74',1],[PR-.26,'prustet74',1.15,.10],[PR+.26,'schreck74',1.2,.10]]);
    if(F<lerp(a0,PR,.78))b.fokus([.6,1.5,.03],{blende:.35});else if(F<FE)b.fokus(m.k.kopf,{blende:.32});else b.fokus([.9,1.6,-4.4],{blende:.25})}}))}
// ---------- Bernd winkt aus dem Fenster
{const a0=wa(13)-.30,e1=wa(14,'Tage')-.15,d=e1-a0,C1=a0+.20*d,RE=wa(14),HE=we(14,'geschehen')+.05,OH=lerp(HE,e1,.40),C2=lerp(HE,e1,.62),VO=C2+.10,AUS=lerp(C2,e1,.52);
E.push(S('winkt',a0,b=>{const O=ort(b,{ziel:[12.8,1.6,1.9],weite:3.6,nah:[7,0],gras:[],ohneHaus:true,kiste:false,bernd:'aus',lampe:false,spr:1});const m=L.berndNacht(b),fr=berndFrost(b,m),r=L.resiNacht(b),z=D.zange(b);b.punkt([4.6,2.2,3.0],'#ffd2a0',2.6,3.6);const li=b.punkt([11.6,1.9,2.2],'#ffd2a0',3.6,3.2);
  fr.glas.color.set('#fff6ea');
  // Ohrenschützer
  const oh=new T.Group();{const h=b.mat('#6a4a9a',{rau:.5}),f=b.mat('#b08ad8',{rau:1});b.netz(new T.TorusGeometry(.116,.006,8,40,PI),h,[0,0,0],null,oh);for(const s of [-1,1]){const q=b.kugel(.042,f,[s*.108,-.004,0],oh);q.scale.set(.55,1,1)}}b.s.add(oh);
  // Vorhang im Fenster
  const vg=(()=>{const g=new T.PlaneGeometry(1,1.5,90,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.030*sin((p.getX(i)+.5)*2*PI*9));g.computeVertexNormals();return b.netz(g,new T.MeshStandardMaterial({color:'#8d6cc0',roughness:1,side:T.DoubleSide,emissive:'#5a3a12',emissiveIntensity:.35}),null,null)})();
  const dk=b.netz(new T.PlaneGeometry(1.7,1.5),new T.MeshBasicMaterial({color:'#060b18',transparent:true,opacity:0,depthWrite:false}),[12.78,1.66,1.9],[0,-PI/2,0]);
  return (F,t)=>{O.tick(t);const nah=F>=C1&&F<C2;kamBahn(b,F,[[a0,[3.20,1.76,2.90],[12.6,1.58,1.98],22],[C1-.0001,[3.30,1.76,2.90],[12.6,1.58,1.98],21.5],[C1,[10.55,1.62,2.22],[13.0,1.52,1.90],34],[C2-.0001,[10.75,1.62,2.18],[13.0,1.53,1.90],33],[C2,[3.20,1.76,2.90],[12.6,1.58,1.98],22],[e1,[3.10,1.76,2.92],[12.6,1.58,1.98],23]]);
    const an=1-s1(F,AUS-.02,AUS+.03);O.lichtB.intensity=5.2*an;li.intensity=2.4*an;dk.material.opacity=.86*(1-an);dk.visible=an<.99;
    // Bernd
    m.visible=F<VO+.4;stell(m,13.28,1.90,-PI/2+.12);const wi=sin((F-a0)*12);m.stehen(t,{beugen:.06,neigen:.05*sin((F-a0)*6),atem:sin(t*4)});
    const hz=s1(F,HE,HE+.22)*(1-s1(F,OH-.4,OH-.2)),oz=s1(F,OH-.36,OH-.18),OP=kf(F,[[OH-.20,[-.62,.30]],[OH+.06,[.06,.34]],[OH+.24,[.24,.06]],[OH+.40,[.060,0]]]);
    for(const [n,s] of [['r',-1],['l',1]])armMisch(m,n,()=>armMisch(m,n,()=>n==='r'?frei(m,n,[.32+.10*wi,1.62,.24],[.25*wi,1,.05],[0,.05,1],[.8,-.8,-.1],.08,{spreiz:.5,dau:.1}):flach(m,n,V(12.96,1.045,2.12),{finger:V(-.9,-.2,-.2),flaeche:V(0,-1,0),ellbogen:m._r_(.8,-.2,-.5)},.4),()=>n==='r'?flach(m,n,m._p(.02,1.31,.215),{finger:m._r_(.85,.45,.05),flaeche:m._r_(.1,0,-1),ellbogen:m._r_(-.95,-.5,.1)},.10):flach(m,n,V(12.96,1.045,2.12),{finger:V(-.9,-.2,-.2),flaeche:V(0,-1,0),ellbogen:m._r_(.8,-.2,-.5)},.4),hz),()=>flach(m,n,m.k.kopf.localToWorld(V(s*.150,OP[0]-.005,OP[1])),{finger:m._r_(-s*.15,1,-.15),flaeche:m._r_(-s*1,0,0),ellbogen:m._r_(s*.9,-.6,.2)},.35),oz);
    const HK=m.k.kopf;oh.visible=F>OH-.20&&m.visible;{const u=s1(F,OH,OH+.4);const p=HK.localToWorld(V(0,...OP));oh.position.copy(p);HK.getWorldQuaternion(oh.quaternion);oh.scale.setScalar(lerp(1.25,1.12,u))}
    m.schau(V(5.2,1.6,2.2),.85);m.mimikFolge(F,[[-9,'selig74',1.15],[OH+.1,'froh74',1.1]]);if(F>RE-.05&&F<HE)reden(b,m,t,14,0,2,1.5);fr.setze(.6);fr.glas.opacity=nah?.42:.55;
    // Vorhang von rechts nach links
    const vu=s1(F,VO,VO+.38);vg.visible=F>VO-.02;vg.scale.set(Math.max(.05,1.62*vu),1,1);vg.position.set(12.72,1.72,1.9+.80-.81*vu);vg.rotation.set(0,-PI/2,0);vg.material.emissiveIntensity=.35*an;
    // Resi von hinten, erst starr, dann fuchtelnd
    r.visible=!nah;stell(r,5.85,2.38,PI/2-.03);const w=F>=C2?1:0,q=(F-C2)*15;r.stehen(t,{beugen:.04+.08*w*abs(sin(q*.5)),tief:.02+.05*w*abs(sin(q*.5)),atem:sin(t*7)});r.schau(V(12.9,1.6,1.9),.9);r.mimik('wuetend74',1.1,{t});if(w)for(const [n,s] of [['l',1],['r',-1]])frei(r,n,[.40+.06*sin(q+s),1.62+.20*sin(q+s*1.2),.22],[.15*s,1,.15],[-.6,.0,.6],[.9,-.6,-.2],n==='r'?.85:.15,{spreiz:.4});else{haeng(r,'l');haeng(r,'r')}
    r.finger('r',.82,{dau:.55});{const H=r.form.hand.r,qk=r.k.ha_r.getWorldQuaternion(new T.Quaternion()),q3=H.d.clone().applyQuaternion(qk).multiplyScalar(-1),pp=H.p.clone().applyQuaternion(qk);D.lageZ(z,r.handpunkt('r',.075,.030),pp,q3);z.position.addScaledVector(V(0,1,0).applyQuaternion(z.quaternion),.11);z.visible=r.visible}
    b.fokus(m.visible?m.k.kopf:[12.7,1.6,1.9],{blende:nah?.35:.18})}}))}
export default E;
