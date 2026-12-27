// Die eine Welt des Films: Treppenhaus (z>0) und Flur (z<0) mit derselben Wohnungstür in der Ebene z=0.
import {T,V,kf,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import * as W from 'welt';
const PI=Math.PI;
export const ST={n:9,h:.17,t:.29,x:-1.0,z0:.06,z1:1.24};// Treppe: 9 Steigungen, beginnt bei x=-1 und führt nach -x hinunter
export const UNTEN=-ST.n*ST.h;                          // Podest unten
export const stufeY=x=>x>=ST.x?0:Math.max(UNTEN,-ST.h*(Math.floor((ST.x-x)/ST.t)+1));
export const TUER={w:.92,h:2.05,band:-.46,knauf:[.34,1.16],schloss:[.34,1.045],z:.034};
export const SCHILD=[.225,1.515,.040],KLINGEL=[.70,1.24,.03];
export const BADT={z:-2.0,w:.82,h:2.02,x:-.95};
const ROT='#86302a',WEISS='seide:#eee7d8',HOLZ='holz:#6b4326',MESS='gold:#c39a4e';
// Türblatt mit Kassetten: Band bei x=0, Blatt bis x=w, Dicke .046, Vorderseite +z
function blatt(Q,w,h,m,{felder=[[.13,.62],[.90,.98]],tiefe=.046}={}){Q.q(w,h,tiefe,m,[w/2,.008,0],null,{r:.004});for(const s of [1,-1])for(const [y,H] of felder)for(const e of [-1,1]){const W0=w/2-.12,cx=w/2+e*(W0/2+.022),z=s*tiefe/2;
  Q.q(W0,H,.008,m,[cx,y,z],null,{r:.003,ton:()=>.8});for(const q of [-1,1]){Q.q(.02,H,.02,m,[cx+q*W0/2,y,z],null,{r:.007});Q.q(W0,.02,.02,m,[cx,y+(q>0?H-.01:-.01),z],null,{r:.007})}Q.q(W0-.09,H-.09,.022,m,[cx,y+.045,z],null,{r:.010})}
  for(const y of [.22,h-.32])Q.zyl(.010,.10,MESS,[-.004,y,.022])}
const dreckTex=()=>malTex('h46-dreck',256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<90;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=6+zufall(i,3)*34,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(40,28,16,${.05+.07*zufall(i,4)})`);q.addColorStop(1,'rgba(40,28,16,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<40;i++){g.strokeStyle=`rgba(30,22,14,${.10+.14*zufall(i,5)})`;g.lineWidth=.6+zufall(i,6);const x=zufall(i,7)*w,y=zufall(i,8)*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(zufall(i,9)-.5)*50,y+(zufall(i,10)-.5)*18);g.stroke()}});
const gebrauch=(B,w,h,pos,rot)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:dreckTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.material.userData.tiefe=false;m.renderOrder=1;B.setze(m,pos,rot)};
// ---------- Fußmatte: Kokosborsten (einzeln) mit Rand und Schrift
function matte(b){const L=.76,D=.46,g=new T.Group();g.position.set(0,0,.44);b.add(g);b.quader(L,.012,D,b.mat('#3a2a1c',{rau:1}),[0,.006,0],null,{r:.004,eltern:g});
  const tex=malTex('h46-matte',760,460,(c,w,h)=>{c.fillStyle='#8a6236';c.fillRect(0,0,w,h);c.fillStyle='#33251a';c.fillRect(18,18,w-36,h-36);c.fillStyle='#9a6f3e';c.fillRect(30,30,w-60,h-60);c.fillStyle='#2b1f16';c.font='900 150px Montserrat';c.textAlign='center';c.textBaseline='middle';c.fillText('HEREIN!',w/2,h/2+6)});
  const d=tex.image.getContext('2d').getImageData(0,0,760,460).data,n=5200,geo=new T.ConeGeometry(.0042,.022,4,1,true);geo.translate(0,.011,0);const im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:1}),n),o=new T.Object3D(),f=new T.Color();
  const nx=104,nz=50;for(let i=0;i<n;i++){const ix=i%nx,iz=(i/nx)|0,x=(ix+.5+(zufall(i,1)-.5)*.9)/nx,z=(iz+.5+(zufall(i,2)-.5)*.9)/nz;o.position.set((x-.5)*(L-.02),.010,(z-.5)*(D-.02));o.rotation.set((zufall(i,3)-.5)*.7,zufall(i,4)*6,(zufall(i,5)-.5)*.7);o.scale.set(1.2,.72+.5*zufall(i,6),1.2);o.updateMatrix();im.setMatrixAt(i,o.matrix);const p=(Math.min(459,(z*460)|0)*760+Math.min(759,(x*760)|0))*4,h=.75+.5*zufall(i,7);f.setRGB(d[p]/255*h,d[p+1]/255*h,d[p+2]/255*h,T.SRGBColorSpace);im.setColorAt(i,f)}im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;g.add(im);return g}
// ---------- Treppenhaus
const treppenhaus=W.ort((B,o,b)=>{const WA='wand:#dcc79c',SO='seide:#4f6d6b',TE='terrazzo:#c8bda8';
  // Türwand mit Türöffnung; dahinter liegt der Flur
  W.wand(B,7.4,5.0,WA,[{x:1.5,y:1.9,w:TUER.w+.04,h:TUER.h+.02}],{pos:[-1.5,-1.9,0],dicke:.2,laibung:WEISS});
  // Ölsockel folgt der Treppe
  const sx=ST.x,ex=ST.x-(ST.n-1)*ST.t,H=1.18,k=ST.h/ST.t,so=[[-5.2,UNTEN],[-.53,UNTEN],[-.53,H],[sx+.12,H],[ex-.02,UNTEN+H],[-5.2,UNTEN+H]];B.form(so,.006,SO,[0,0,.001],null,{fase:0});B.q(1.67,H,.006,SO,[1.365,0,.004],null,{r:0});
  B.rohr([[-5.2,UNTEN+H+.012,.012],[ex-.1,UNTEN+H+.012,.012],[ex+.02,UNTEN+H+.02,.012],[sx,H-.05,.012],[sx+.14,H+.012,.012],[-.53,H+.012,.012]],.011,HOLZ,{seg:60,rund:8});B.q(1.67,.024,.02,HOLZ,[1.365,H,.012],null,{r:.008});
  gebrauch(B,1.5,.9,[1.35,.5,.0095]);gebrauch(B,2.4,1.1,[-2.2,-.35,.0095],[0,0,.53]);
  // Zarge außen, Schwelle
  for(const s of [-1,1])B.q(.10,TUER.h+.10,.05,WEISS,[s*(TUER.w/2+.055),0,.022],null,{r:.012});B.q(TUER.w+.24,.13,.06,WEISS,[0,TUER.h+.02,.024],null,{r:.014});B.q(TUER.w+.30,.03,.09,WEISS,[0,TUER.h+.145,.03],null,{r:.01});B.q(TUER.w+.02,.014,.26,HOLZ,[0,0,-.09],null,{r:.005});
  // Türblatt (öffnet nach innen, Band links)
  B.teil('tuer',[TUER.band,0,-.012],0,Q=>{const m='holz:'+ROT;blatt(Q,TUER.w-.008,TUER.h-.012,m);const kx=TUER.knauf[0]-TUER.band,z=.023;
    // außen: Langschild, fester Knauf, Zylinder. innen: Drücker, Kette
    Q.q(.050,.235,.007,MESS,[kx,.99,z+.012],null,{r:.004});Q.dreh([[.020,0],[.021,.006],[.011,.012],[.010,.026],[.016,.034],[.0275,.044],[.031,.055],[.028,.066],[.016,.073],[0,.075]],MESS,[kx,TUER.knauf[1]+0,z+.014],[PI/2,0,0],{seg:30,glatt:3,kante:-1});
    Q.zyl(.0095,.013,'metall:#d8d3c6',[kx,TUER.schloss[1]+.004,z+.010],[PI/2,0,0],{seg:22});Q.q(.0095,.022,.013,'metall:#d8d3c6',[kx,TUER.schloss[1]-.012,z+.0165],null,{r:.004,mitte:true});Q.q(.0022,.0105,.001,'matt:#050505',[kx,TUER.schloss[1]-.0015,z+.0232]);
    for(const y of [1.005,1.210])Q.zyl(.0035,.002,'metall:#b09a60',[kx,y,z+.0155],[PI/2,0,0],{seg:10});
    Q.q(.04,.21,.007,MESS,[kx,1.01,-z-.012],null,{r:.003});Q.stab([kx,1.16,-z-.01],[kx,1.16,-z-.05],.009,MESS);Q.rohr([[kx,1.16,-z-.048],[kx-.05,1.162,-z-.054],[kx-.125,1.156,-z-.05]],.009,MESS,{seg:12,rund:14});Q.kug(.009,MESS,[kx-.125,1.156,-z-.05],{seg:14,ringe:8});Q.q(.075,.12,.03,'metall:#a89060',[kx-.01,1.36,-z-.018],null,{r:.004});Q.zyl(.014,.02,MESS,[kx-.01,1.42,-z-.03],[-PI/2,0,0],{seg:16});
    // Spion, Briefschlitz, Kratzer ums Schloss
    Q.zyl(.013,.008,MESS,[TUER.w/2,1.54,z-.002],[PI/2,0,0],{seg:18});Q.zyl(.007,.0095,'glatt:#101418',[TUER.w/2,1.54,z-.002],[PI/2,0,0],{seg:14});Q.q(.27,.062,.008,MESS,[TUER.w/2,.785,z+.003],null,{r:.004});Q.q(.22,.034,.010,'gold:#9c7836',[TUER.w/2,.799,z+.004],null,{r:.003});
    // Emailleschild 7 auf dem rechten Türfeld
    {const x=SCHILD[0]-TUER.band,y=SCHILD[1],z0=.0395;Q.q(.150,.150,.010,'email:#1f3f73',[x,y-.075,z0],null,{r:.004});Q.tafel(.144,.144,'h46-sieben',(g,w,h)=>{g.fillStyle='#1d3d78';g.fillRect(0,0,w,h);g.strokeStyle='#f4f1e6';g.lineWidth=w*.035;g.beginPath();g.roundRect(w*.06,h*.06,w*.88,h*.88,w*.08);g.stroke();g.fillStyle='#f7f4ea';g.font=`900 ${h*.72}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.fillText('7',w/2,h*.54);g.fillStyle='#4a2c1c';g.beginPath();g.ellipse(w*.10,h*.93,w*.05,h*.03,.4,0,7);g.fill();g.beginPath();g.ellipse(w*.93,h*.12,w*.03,h*.05,.4,0,7);g.fill()},[x,y,z0+.0056],null,{px:256,rau:.18});for(const [i,j] of [[-1,1],[1,-1]])Q.zyl(.0045,.003,'metall:#b9b4a6',[x+i*.060,y+j*.060,z0+.0055],[PI/2,0,0],{seg:12})}
    gebrauch(Q,.30,.26,[kx-.04,1.02,z+.0125]);gebrauch(Q,.7,.3,[TUER.w/2,.16,z+.024])});
  // Emailleschild 7 und Klingel
  B.q(.085,.15,.012,MESS,[KLINGEL[0],KLINGEL[1]-.085,.004],null,{r:.004});B.tafel(.066,.028,'h46-name',(g,w,h)=>{g.fillStyle='#f4efdf';g.fillRect(0,0,w,h);g.fillStyle='#26303c';g.font=`italic 700 ${h*.62}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.fillText('Sommer',w/2,h*.55)},[KLINGEL[0],KLINGEL[1]-.055,.0165],null,{px:256,rau:.6});B.teil('klingel',[KLINGEL[0],KLINGEL[1]+.005,.014],0,Q=>{Q.dreh([[.020,0],[.021,.004],[.017,.007]],MESS,null,[PI/2,0,0],{seg:24});Q.dreh([[.013,.002],[.012,.012],[0,.015]],'porzellan:#f2eee2',null,[PI/2,0,0],{seg:20,glatt:2,kante:-1})});
  // Böden: Zementfliesen oben und unten, Steinkante
  B.boden(3.1,3.0,'zement:#f1e7d4',[.65,0,1.5],{nx:12,ny:12,streu:0,ton:(x,y)=>{const X=x+.65,Z=1.5-y;return 1-.34*Math.exp(-Math.max(0,Z)/.10)-.10*Math.exp(-((X)**2+(Z-.9)**2)/.5)}});B.q(.10,.055,2.95,TE,[ST.x+.04,-.053,1.5],null,{r:.012});B.q(.04,.20,2.95,TE,[ST.x+.005,-.25,1.5]);
  B.boden(2.0,3.0,'zement:#f1e7d4',[-4.24,UNTEN,1.5],{nx:8,ny:8,streu:0});
  // Stufen: jede etwas anders, Mitte ausgetreten (dunkler), Messingkante
  for(let i=0;i<ST.n-1;i++){const x=ST.x-ST.t*(i+.5),y=-ST.h*(i+1),zm=(ST.z0+ST.z1)/2,wz=ST.z1-ST.z0+.12;B.q(ST.t+.035,.05,wz,TE,[x-.010,y-.05,zm],null,{r:.010,streu:.10,ton:(a,c,d)=>1-.16*Math.exp(-((d/.32)**2))});B.q(.03,ST.h-.05,wz-.02,'terrazzo:#b3a88f',[ST.x-ST.t*(i+1)+.012,y-ST.h,zm],null,{streu:.08,r:.002});B.q(.022,.004,wz-.10,'gold:#9c7c44',[ST.x-ST.t*(i+1)-.006,y-.0015,zm],null,{r:.001})}
  B.q(.03,ST.h,1.24,'terrazzo:#b3a88f',[ST.x+.012,-ST.h,.65]);
  // Wange, Geländer mit Eisenstäben und Handlauf
  const E='eisen:#2a2d2f',gz=ST.z1+.035;const ww=[[ST.x+.02,-.06],[ST.x+.02,-.42],[ex-.02,UNTEN-.36],[ex-.02,UNTEN-.02]];B.form(ww,.05,'seide:#d9ccb0',[0,0,gz-.005],null,{fase:.004});
  for(let i=0;i<ST.n*2-2;i++){const x=ST.x-ST.t*(i/2+.25),y=stufeY(x),top=-ST.h*((ST.x-x)/ST.t+.5)+.92;B.stab([x,y,gz],[x,top,gz],.0075,E);if(i%4===1)B.kug(.02,E,[x,(y+top)/2,gz],{seg:12,ringe:8});if(i%2===0)B.geo(new T.TorusGeometry(.038,.005,6,18),E,[x-.072,top-.10,gz])}
  B.rohr([[ST.x+.10,.93,gz],[ST.x-.05,.89,gz],[ex+.1,UNTEN+.92+.02,gz],[ex-.10,UNTEN+.90,gz]],.024,HOLZ,{seg:50,rund:12});
  const pf=(x,y,z)=>B.dreh([[.05,0],[.052,.05],[.034,.10],[.030,.42],[.042,.70],[.034,.84],[.050,.90],[.052,.96],[.036,1.02],[0,1.05]],HOLZ,[x,y,z],null,{seg:20,glatt:3,kante:-1});pf(ST.x+.10,0,gz);pf(ex-.12,UNTEN,gz);
  // Brüstung am Treppenauge oben (z 1,3 bis 3)
  for(let i=0;i<12;i++){const z=gz+.14*(i+.8);if(z>2.95)break;B.stab([ST.x+.05,0,z],[ST.x+.05,.90,z],.0075,E);if(i%3===1)B.kug(.02,E,[ST.x+.05,.45,z],{seg:12,ringe:8})}B.rohr([[ST.x+.05,.91,gz],[ST.x+.05,.91,2.95]],.024,HOLZ,{seg:8,rund:12});
  // Lauf weiter hinunter im Hintergrund
  for(let i=0;i<8;i++)B.q(ST.t+.03,.17,1.4,TE,[ex+ST.t*(i+.5)-.02,UNTEN-ST.h*(i+1)-.12,2.1],null,{r:.008,streu:.1});for(let i=0;i<14;i++){const x=ex+.10+i*.17,y=UNTEN-ST.h*((x-ex)/ST.t);if(x<-1)B.stab([x,y-.1,1.44],[x,y+.8,1.44],.0075,E)}B.rohr([[ex-.05,UNTEN+.9,1.44],[ex+.1,UNTEN+.82,1.44],[-1,UNTEN-1.36+.82,1.44]],.024,HOLZ,{seg:20,rund:10});
  // Fensterwand unten am Podest
  const q={x:.15,y:1.32,w:1.36,h:2.25};W.wand(B,3.0,5.0,WA,[q],{pos:[-5.2,-1.9,1.5],rot:[0,PI/2,0],dicke:.24,laibung:WEISS});B.in([-5.2,-1.9,1.5],[0,PI/2,0],1,()=>{B.q(3,.37+.95,.006,SO,[0,0,.004],null,{r:0});B.in([q.x,q.y,0],null,1,()=>W.fenster(B,{w:q.w,h:q.h,sprossen:3,kreuz:true,rahmen:WEISS,aussicht:'stadt',hell:1.35,bankstoff:'marmor:#e8e0d0'}));
    // Bleiglas: farbige Scheiben oben
    const F=['#e8a23a','#c9483a','#5f9f6a','#4a86b8'];for(let i=0;i<8;i++){const c=F[(i*3+(i>>2))%4];B.fl(.13,.40,'scheibe:'+c,[q.x-q.w/2+.145+i*.153,q.y+q.h-.33,-.08],null)}
    for(const [x,s,a] of [[-.42,.62,'strauch'],[-.06,.5,'farn'],[.60,.60,'monstera']])W.topfpflanze(B,{art:a,pos:[q.x+x,q.y,.02],s,topf:'porzellan:'+(s>.6?'#c9683f':'#e6ddc8')})});
  // Podest: Zeitungsstapel, Paket, Schirmständer
  W.karton(B,{pos:[-4.86,UNTEN,.38],b:.36,h:.26,t:.30,rot:.2});W.karton(B,{pos:[-4.83,UNTEN+.26,.36],b:.24,h:.15,t:.2,rot:-.3});
  // Seitenwand rechts oben mit Bild, Pflanze, Sicherungskasten
  W.wand(B,3.0,3.1,WA,[],{pos:[2.2,0,1.5],rot:[0,-PI/2,0],dicke:0});B.in([2.2,0,1.5],[0,-PI/2,0],1,()=>{B.q(3,H,.006,SO,[0,0,.004],null,{r:0});B.q(3,.024,.02,HOLZ,[0,H,.012],null,{r:.008});W.bilderrahmen(B,{pos:[-.55,1.42,.012],b:.5,h:.64,motiv:1,rahmen:HOLZ});W.bilderrahmen(B,{pos:[.1,1.5,.012],b:.34,h:.42,motiv:3,rahmen:MESS});W.topfpflanze(B,{art:'monstera',pos:[-1.12,0,.36],s:1.15})});
  // Rückwand gegenüber der Wohnungstür
  B.in([.6,0,2.985],[0,PI,0],1,()=>{B.q(3.2,H,.006,SO,[0,0,.004],null,{r:0});B.q(3.2,.024,.02,HOLZ,[0,H,.012],null,{r:.008});W.bilderrahmen(B,{pos:[.95,1.42,.012],b:.52,h:.66,motiv:4,rahmen:HOLZ});W.bilderrahmen(B,{pos:[.42,1.50,.012],b:.32,h:.40,motiv:2,rahmen:MESS});W.kommode?.(B,{pos:[.75,0,.20],b:.9,h:.72,t:.34,holz:HOLZ});W.topfpflanze(B,{art:'farn',pos:[.55,.72,.20],s:.62,topf:'porzellan:#e6ddc8'});W.vase(B,{pos:[.98,.72,.20],h:.20,farbe:'#4f7f8f',blumen:['#e8a63a','#d85a4a','#f2e6c8']})});
  // Bilder an der Treppenwand, Lampe
  W.bilderrahmen(B,{pos:[-2.0,.98,.012],b:.42,h:.54,motiv:2,rahmen:MESS});W.bilderrahmen(B,{pos:[-2.75,.58,.012],b:.36,h:.46,motiv:0,rahmen:HOLZ});W.bilderrahmen(B,{pos:[-1.3,1.42,.012],b:.34,h:.42,motiv:4,rahmen:HOLZ});W.haengelampe(B,{pos:[-.1,3.1,1.25],l:.42,art:'kugel'});W.haengelampe(B,{pos:[-4.3,3.1,1.3],l:1.3,art:'kugel'});
  const F=new W.Bauer(b,9);F.schatten=false;F.fl(7.4,3,'wand:#ece2cc',[-1.5,3.1,1.5],[PI/2,0,0]);F.fl(7.4,5,WA,[-1.5,.6,3.0],[0,PI,0]);F.boden(4.5,3,'estrich:#6d665c',[-2.9,-3.4,1.5]);F.fl(1.72,3.5,'wand:#cdb98f',[-.985,-1.80,2.14],[0,-PI/2,0]);F.fl(3.4,3.5,'wand:#cdb98f',[.7,-1.8,1.32],[0,0,0]);B.objekte.push(F.ende());
  return{plaetze:{}}},{});
// ---------- Flur und Bad
const flur=W.ort((B,o,b)=>{const WA='wand:'+(o.wand||'#c7cfbd'),z1=-.2,z2=-4.6,l=z1-z2,zm=(z1+z2)/2,h=2.75;const bz=BADT.z;
  W.wand(B,l,h,WA,[{x:-(bz-zm),y:0,w:BADT.w+.03,h:BADT.h}],{pos:[-.95,0,zm],rot:[0,PI/2,0],dicke:.14,laibung:WEISS});W.wand(B,l,h,WA,[],{pos:[.95,0,zm],rot:[0,-PI/2,0],dicke:0});
  const f={x:.32,y:.86,w:.86,h:1.34};W.wand(B,1.9,h,WA,[f],{pos:[0,0,z2],dicke:.2,laibung:WEISS});W.wand(B,1.9,h,WA,[{x:0,y:0,w:TUER.w+.04,h:TUER.h+.02}],{pos:[0,0,z1],rot:[0,PI,0],dicke:0});
  const sk=(len,p,r,l)=>W.sockel(B,len,WEISS,l||[],{pos:p,rot:r,h:.10});sk(l,[-.95,0,zm],[0,PI/2,0],[{x:-(bz-zm),y:0,w:BADT.w+.2,h:2}]);sk(l,[.95,0,zm],[0,-PI/2,0]);sk(1.9,[0,0,z2],0);sk(1.9,[0,0,z1],[0,PI,0],[{x:0,y:0,w:1.1,h:2}]);
  B.boden(1.9,l+.2,'parkett:#a8703e',[0,-.001,zm+.1],{nx:6,ny:16,streu:0,ton:(x,y)=>1-.3*Math.exp(-(.95-Math.abs(x))/.12)});
  W.teppich(B,{pos:[.05,.002,-2.0],b:.78,l:2.6,farbe:'#8a3b34',farbe2:'#e3cfa2',farbe3:'#2f4a5c'});
  // Zarge innen, Türstopper
  for(const s of [-1,1])B.q(.09,TUER.h+.09,.03,WEISS,[s*(TUER.w/2+.06),0,z1-.014],null,{r:.008});B.q(TUER.w+.21,.09,.03,WEISS,[0,TUER.h+.01,z1-.014],null,{r:.008});
  // offenes Fenster am Ende: Rahmen, ein Flügel steht nach innen offen, Himmel draußen
  B.in([f.x,f.y,z2],null,1,()=>{const w=f.w,H=f.h,t=-.08;for(const s of [-1,1])B.q(.05,H,.06,WEISS,[s*(w/2-.025),0,t],null,{r:.006});for(const y of [0,H-.05])B.q(w-.1,.05,.06,WEISS,[0,y,t],null,{r:.006});B.q(w+.16,.03,.22,WEISS,[0,-.03,.02],null,{r:.008});W.aussicht(B,3.2,2.9,'garten',[0,.75,-1.6],null,1.35);
    B.in([w/2-.05,.05,t+.03],[0,1.72,0],1,()=>{const W0=w-.1,h0=H-.1;for(const s of [0,1])B.q(.05,h0,.04,WEISS,[-W0*s+(s?.025:-.025),0,0],null,{r:.006});for(const y of [0,h0-.05])B.q(W0-.1,.05,.04,WEISS,[-W0/2,y,0],null,{r:.006});B.q(W0-.1,.022,.03,WEISS,[-W0/2,h0*.62,0],null,{r:.004});B.fl(W0-.08,h0-.08,'scheibe:#eaf5fa',[-W0/2,h0/2,0]);B.q(.10,.016,.016,'metall:#c9ccd0',[-W0+.03,h0*.45,.045],null,{r:.005})});B.stab([-.66,H+.17,.19],[.60,H+.17,.19],.010,MESS);for(const s of [-.67,.61])B.kug(.02,MESS,[s,H+.17,.19],{seg:12})});
  // Badtür mit Zarge
  B.in([-.95,0,bz],[0,PI/2,0],1,()=>{for(const s of [-1,1])B.q(.085,BADT.h+.08,.03,WEISS,[s*(BADT.w/2+.045),0,.014],null,{r:.008});B.q(BADT.w+.175,.085,.03,WEISS,[0,BADT.h,.014],null,{r:.008});B.zyl(.02,.012,'porzellan:#f4f1ea',[BADT.w/2+.10,1.0,-.07],[PI/2,0,0],{seg:28})});// steckt unsichtbar in der Wand, hält nur die Zufallsfolge gleich
  B.teil('bad',[-.95-.03,0,bz-BADT.w/2],-PI/2,Q=>{const w=BADT.w-.01;blatt(Q,w,BADT.h-.022,'seide:#efe9dc',{felder:[[.14,.60],[.88,.98]],tiefe:.040});for(const s of [1,-1]){Q.q(.036,.19,.007,MESS,[w-.07,.95,s*.0235],null,{r:.003});Q.stab([w-.07,1.07,s*.02],[w-.07,1.07,s*.058],.008,MESS);Q.rohr([[w-.07,1.07,s*.056],[w-.12,1.072,s*.06],[w-.19,1.066,s*.056]],.0085,MESS,{seg:12,rund:14});Q.kug(.0085,MESS,[w-.19,1.066,s*.056],{seg:12,ringe:8})}
    // Schild mit Tropfen (kein Piktogramm-Logo)
    Q.tafel(.13,.13,'h46-badschild',(g,W0,H0)=>{g.fillStyle='#f6f1e4';g.fillRect(0,0,W0,H0);g.fillStyle='#2f8fb8';g.beginPath();g.moveTo(W0/2,H0*.14);g.bezierCurveTo(W0*.60,H0*.36,W0*.78,H0*.50,W0*.78,H0*.64);g.arc(W0/2,H0*.62,W0*.28,.05,PI-.05);g.bezierCurveTo(W0*.22,H0*.50,W0*.40,H0*.36,W0/2,H0*.14);g.fill();g.strokeStyle='#c39a4e';g.lineWidth=8;g.strokeRect(6,6,W0-12,H0-12)},[w/2,1.60,-.036],[0,PI,0],{px:256,rau:.35})});
  B.q(.17,.014,BADT.w+.02,HOLZ,[-1.02,-.004,bz],null,{r:.004});
  // Bad: Fliesen, Waschbecken, Handtuch (nur Durchblick)
  const bx0=-2.7,bx1=-1.09;B.boden(bx1-bx0+.02,1.9,'fliesen:#e9eef0',[(bx0+bx1)/2,-.001,bz]);B.fl(1.9,h,'metro:#a9cfd2',[bx0,h/2,bz],[0,PI/2,0]);B.fl(bx1-bx0,h,'metro:#a9cfd2',[(bx0+bx1)/2,h/2,bz-.95]);B.fl(bx1-bx0,h,'metro:#a9cfd2',[(bx0+bx1)/2,h/2,bz+.95],[0,PI,0]);for(const s of [-1,1])B.fl(.5,h,'metro:#a9cfd2',[bx1,h/2,bz+s*.70],[0,-PI/2,0]);
  B.in([bx0+.24,0,bz+.1],[0,PI/2,0],1,()=>{B.polster(.52,.16,.40,'porzellan:#f6f6f2',[0,.72,0],null,{r:.05});B.rohr([[0,.86,-.14],[0,1.02,-.14],[0,1.05,-.07],[0,1.0,-.01]],.011,'chrom:#d3d6d9',{seg:16});B.q(.5,.62,.02,'spiegel:#dfe8ea',[0,1.22,-.225],null,{r:.004})});B.q(.36,.5,.03,'pluesch:#d8734f',[-2.0,1.0,bz-.93],null,{r:.012});B.stab([-2.25,1.51,bz-.92],[-1.75,1.51,bz-.92],.008,'chrom:#d3d6d9');
  // rechte Wand: Garderobe, Schuhbank, Spiegel
  B.in([.95,0,-1.12],[0,-PI/2,0],1,()=>{B.q(.95,.09,.022,HOLZ,[0,1.70,.012],null,{r:.006});for(let i=0;i<5;i++){const x=-.38+i*.19;B.rohr([[x,1.745,.02],[x,1.73,.06],[x,1.76,.075]],.006,MESS,{seg:10})}
    const mantel=(x,c,L,s)=>{B.in([x,1.72-L,.10],[0,s*.18,0],[1,1,.42],()=>{B.dreh([[0,L],[.03,L],[.05,L-.03],[.13,L-.09],[.165,L-.20],[.150,L*.55],[.165,L*.25],[.185,.0],[.17,.004],[0,.02]],'stoff:'+c,null,null,{seg:26,glatt:3,kante:-1,ton:(a,y,d)=>.78+.22*Math.sin(Math.atan2(d,a)*7+y*5)});for(const e of [-1,1])B.rohr([[e*.12,L-.10,0],[e*.185,L-.28,.03],[e*.19,L-.52,.05],[e*.18,L-.66,.04]],u=>.050-.012*u,'stoff:'+c,{seg:14,rund:12})})};mantel(-.28,'#3f6b63',.92,1);mantel(.10,'#c2923f',.80,-1);
    B.rohr([[.34,1.75,.07],[.30,1.45,.09],[.36,1.1,.08]],.028,'stoff:#a34a5a',{seg:14,rund:10});
    B.q(.92,.035,.30,HOLZ,[0,.40,.17],null,{r:.008});for(const x of [-.43,.43])B.q(.03,.40,.28,HOLZ,[x,0,.17],null,{r:.005});B.q(.86,.02,.27,HOLZ,[0,.15,.17]);for(const [x,c,y] of [[-.28,'#7a3f2c',.17],[.02,'#2f4a5c',.17],[.28,'#d9b24a',.17]])for(const e of [-.05,.05])B.polster(.075,.075,.24,'leder:'+c,[x+e,y,.17],[0,e,0],{r:.03})});
  B.in([.95,0,-2.62],[0,-PI/2,0],1,()=>{B.q(.50,1.10,.03,HOLZ,[0,.95,.014],null,{r:.012});B.q(.42,1.02,.034,'spiegel:#dfe8ea',[0,.99,.0145],null,{r:.004});B.q(.62,.03,.22,HOLZ,[0,.80,.11],null,{r:.006});for(const s of [-.24,.24])B.q(.025,.14,.16,HOLZ,[s,.66,.09]);W.schuessel(B,{pos:[-.14,.83,.11],r:.075,stoff:'porzellan:#4f8f8a'});W.vase(B,{pos:[.17,.83,.10],h:.17,farbe:'#d8a24a',blumen:['#d85a4a','#f2e6c8','#e8a63a']})});
  // linke Wand: Bilder
  B.in([-.95,0,-3.25],[0,PI/2,0],1,()=>{W.bilderrahmen(B,{pos:[.22,1.45,.012],b:.36,h:.46,motiv:2,rahmen:HOLZ});W.bilderrahmen(B,{pos:[-.22,1.52,.012],b:.30,h:.38,motiv:4,rahmen:MESS});W.bilderrahmen(B,{pos:[-.22,1.18,.012],b:.30,h:.24,motiv:0,rahmen:WEISS})});W.topfpflanze(B,{art:'monstera',pos:[-.62,0,-4.22],s:.95});
  const F=new W.Bauer(b,7);F.schatten=false;F.fl(1.9,l,'wand:#f3efe4',[0,h,zm],[PI/2,0,0]);F.fl(1.65,1.9,'wand:#f3efe4',[-1.88,h,bz],[PI/2,0,0]);B.objekte.push(F.ende());W.haengelampe(B,{pos:[0,h,-1.7],l:.32,art:'papier'});return{plaetze:{}}},{});
// ---------- Vorhang: Stoffbahn aus Ketten; Böe hebt den Saum, Länge bleibt erhalten
function vorhang(b,x,w,saat,farbe='#f1e4c6'){const nx=30,ny=22,L=1.86,y0=2.37,z0=-4.41,g=new T.PlaneGeometry(1,1,nx,ny),m=b.netz(g,b.stoff('leinen',{wdh:[2,5],farbe,side:T.DoubleSide}));m.frustumCulled=false;const p=g.attributes.position;
  m.setze=(t,k)=>{for(let i=0;i<=nx;i++){const u=i/nx,fx=x+(u-.5)*w;let y=y0,z=z0+.02*Math.sin(u*w*62+saat);const ph=u*2.6+saat;for(let j=0;j<=ny;j++){const v=j/ny,n=j*(nx+1)+i;if(j){const boe=k*(.72+.28*Math.sin(t*2.3+ph*.6)),th=boe*(1.12*Math.pow(v,.8))+.10*k*Math.sin(t*7.5-v*6+ph*1.4)*v+.045*Math.sin(t*1.6-v*3+ph)*v;y-=Math.cos(th)*L/ny;z+=Math.sin(th)*L/ny}const fal=.022*(1-.5*k*v)*Math.sin(u*w*62+saat+.5*v);p.setXYZ(n,fx+.02*Math.sin(v*5+t*2+saat)*k*v+(u-.5)*.10*k*v,y,z+fal)}}p.needsUpdate=true;g.computeVertexNormals()};m.setze(0,0);return m}
// ---------- Licht
export function haus(b,{flurDa=true,treppeDa=true,blick='treppe',licht,wand}={}){
  const r={};if(treppeDa){r.t=treppenhaus(b,{licht:false});r.tuer=r.t.teile.tuer;r.klingel=r.t.teile.klingel;r.matte=matte(b)}
  if(flurDa){r.f=flur(b,{licht:false,wand});r.bad=r.f.teile.bad;r.vh=[vorhang(b,.62,.42,1.3),vorhang(b,-.16,.46,4.1)]}
  r.vorhang=(t,k)=>{r.vh?.forEach((v,i)=>v.setze(t+i*.3,k*(i?.8:1)))};
  if(blick==='treppe'){b.umgebung('wohnung',{staerke:.55});b.licht({sonne:[2.6,4.8,4.2],farbe:'#ffe2b6',staerke:2.5,umgebung:.55,weite:2.9,ziel:[-.6,.4,.6],weich:6,kante:.75,kantenfarbe:'#ffe9c8',...licht});b.punkt([-4.3,.9,1.4],'#ffe6bf',9,6);if(flurDa)b.punkt([0,2.1,-1.7],'#ffd9a4',3.2,4.5);b.aufheller(.42)}
  else{b.umgebung('wohnung',{staerke:.6});b.licht({sonne:[1.4,4.4,2.6],farbe:'#ffe6c4',staerke:1.9,umgebung:.6,weite:3.2,ziel:[0,.6,-2.2],weich:7,kante:.6,...licht});b.punkt([.2,1.7,-4.0],'#e6f1ff',4,5);b.punkt([0,2.1,-1.7],'#ffd9a4',3.6,5);b.aufheller(.5)}
  // Licht im Bad und Spalt unter der Badtür
  if(flurDa){const l=r.badlicht=b.punkt([-1.7,2.0,BADT.z],'#fff0cf',0,3.2),sp=b.netz(new T.PlaneGeometry(BADT.w-.02,.016),b.leucht('#ffdf9a',.9),[-.985,.009,BADT.z],[0,PI/2,0]),tx=malTex('h46-spalt',128,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.abs(x/w*2-1),v=y/h,a=Math.pow(1-v,2.2)*Math.pow(clamp((1-u)/.35),1.2);d.data.set([255,222,150,255*a*.85],(y*w+x)*4)}g.putImageData(d,0,0)}),fm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),fl=b.netz(new T.PlaneGeometry(BADT.w+.1,.55),fm,[-.95+.275,.007,BADT.z],[-PI/2,0,PI/2]);sp.castShadow=fl.castShadow=fl.receiveShadow=false;fm.userData.tiefe=false;
    // offen 1 = Badtür steht offen, 0 = zu: der Fleck zieht sich stetig auf einen schmalen Streifen am Türspalt zusammen
    r.spalt=(k,offen=1)=>{const g=lerp(.13,1,offen);sp.visible=fl.visible=k>.01;fm.opacity=k*lerp(.65,1,offen);fl.scale.y=g;fl.position.x=-.95+.275*g;l.intensity=5*k*lerp(.2,1,offen)};r.spalt(0)}
  return r}

// ---------- Labor: Tisch, Schirm, Regal, Fenster. Teilnehmerin sitzt bei (0,0,0) und schaut nach +z auf den Schirm
export const PULT={h:.74,z:.62,schirm:[0,.74,.80],knopf:[-.55,.74,.56]};
const laborraum=W.ort((B,o,b)=>{const WA='wand:#cfdcd6',H2='holz:#b98a5a';const h=2.7;
  W.wand(B,4.4,h,WA,[],{pos:[0,0,2.0],rot:[0,PI,0],dicke:0});W.wand(B,4.2,h,WA,[{x:-.55,y:.95,w:1.5,h:1.35}],{pos:[-2.1,0,0],rot:[0,PI/2,0],dicke:.2,laibung:WEISS});W.wand(B,4.4,h,'wand:#c5d4d0',[],{pos:[0,0,-2.0],dicke:0});W.wand(B,4.2,h,WA,[],{pos:[2.1,0,0],rot:[0,-PI/2,0],dicke:0});
  for(const [l,p,r] of [[4.4,[0,0,2],[0,PI,0]],[4,[-2.1,0,0],[0,PI/2,0]],[4.4,[0,0,-2],0],[4,[2.1,0,0],[0,-PI/2,0]]])W.sockel(B,l,WEISS,[],{pos:p,rot:r,h:.09});B.boden(4.4,4.2,'parkett:#b98d5c',[0,0,0],{nx:8,ny:8,streu:0});W.teppich(B,{pos:[0,.002,.25],b:2.3,l:1.7,farbe:'#5f8f8a',farbe2:'#ead9b4',farbe3:'#c9693f'});
  B.in([-2.1,.95,.55],[0,PI/2,0],1,()=>{W.fenster(B,{w:1.5,h:1.35,sprossen:1,rahmen:WEISS,aussicht:'garten',hell:1.3});W.topfpflanze(B,{art:'farn',pos:[.45,0,.04],s:.55});W.topfpflanze(B,{art:'strauch',pos:[-.48,0,.04],s:.5})});
  W.tisch(B,{pos:[0,0,PULT.z],l:1.45,t:.70,h:PULT.h,holz:H2});W.stuhl(B,{pos:[0,0,-.06],holz:'holz:#8a5a34',polster:'stoff:#d9a04a'});
  W.bildschirm(B,{pos:PULT.schirm,rot:[0,PI,0],b:.66,inhalt:(g,w,H)=>{g.fillStyle='#0c1014';g.fillRect(0,0,w,H)},hell:.5});W.tasse(B,{pos:[.52,PULT.h,.50],farbe:'#d8734f'});W.topfpflanze(B,{art:'farn',pos:[.60,PULT.h,.84],s:.42,topf:'porzellan:#e9e2d2'});W.buecher(B,{pos:[-.60,PULT.h,.86],w:.2,h:.22,t:.15});B.q(.21,.004,.297,'matt:#f6f3ea',[.30,PULT.h+.001,.47],[0,.25,0]);B.stab([.24,PULT.h+.009,.42],[.36,PULT.h+.009,.50],.004,'lack:#c8432f');
  // Knopfkasten
  B.q(.13,.045,.13,'metall:#c9ccc8',[PULT.knopf[0],PULT.h,PULT.knopf[2]],null,{r:.012});B.zyl(.043,.008,'metall:#8f9494',[PULT.knopf[0],PULT.h+.045,PULT.knopf[2]],null,{seg:32});B.rohr([[PULT.knopf[0]+.05,PULT.h+.012,PULT.knopf[2]+.06],[-.28,PULT.h+.006,.75],[-.12,PULT.h+.006,.86]],.004,'gummi:#22262a',{seg:20});B.teil('knopf',[PULT.knopf[0],PULT.h+.053,PULT.knopf[2]],0,Q=>Q.dreh([[0,0],[.034,0],[.035,.012],[.030,.020],[0,.024]],'lack:#d8452f',null,null,{seg:32,glatt:2}));
  // hinten: Regal, Pinnwand, Uhr, Bilder
  W.regal(B,{pos:[-.95,0,1.80],rot:[0,PI,0],b:1.3,h:1.95,t:.32,n:5,holz:H2});W.regal(B,{pos:[-1.05,0,-1.80],b:1.4,h:1.6,t:.30,n:4,holz:H2});W.stehlampe(B,{pos:[1.45,0,-1.55]});W.topfpflanze(B,{art:'monstera',pos:[1.5,0,1.55],s:1.35});W.uhr(B,{pos:[.25,2.0,1.985],rot:[0,PI,0],r:.15});
  B.in([.35,1.12,-1.99],null,1,()=>{B.q(1.15,.78,.02,'holz:#a87a4c',[0,0,0],null,{r:.006});B.q(1.08,.71,.024,'karton:#c79a63',[0,.035,0]);for(let i=0;i<9;i++){const x=-.42+(i%5)*.21,y=.42-Math.floor(i/5)*.32;B.tafel(.15,.20,'h46-zettel'+i%4,(g,w,H)=>{g.fillStyle=['#fbf7ea','#fdf0c4','#dcebf0','#f6ddd2'][i%4];g.fillRect(0,0,w,H);g.strokeStyle='#5a6a70';g.lineWidth=w*.02;if(i%4===0){g.beginPath();for(let k=0;k<8;k++)g.lineTo(w*(.12+k*.11),H*(.75-.45*zufall(k,3)-.03*k));g.stroke()}else if(i%4===1)for(let k=0;k<5;k++){g.fillStyle='#d9733f';g.fillRect(w*(.14+k*.15),H*.8,w*.09,-H*(.15+.5*zufall(k,8)))}else for(let k=0;k<9;k++){g.beginPath();g.moveTo(w*.12,H*(.14+k*.085));g.lineTo(w*(.5+.38*zufall(k,i)),H*(.14+k*.085));g.stroke()}},[x+.02*B.zf(-1,1),y,.0255],[0,0,.06*B.zf(-1,1)],{px:128,rau:.9});B.zyl(.006,.01,'lack:'+['#d8452f','#2f7fb0','#e0b030'][i%3],[x,y+.085,.026],[PI/2,0,0],{seg:10})}});
  const F=new W.Bauer(b,5);F.schatten=false;F.fl(4.4,4.2,'wand:#f2eee2',[0,h,0],[PI/2,0,0]);B.objekte.push(F.ende());return{plaetze:{}}},{});
export function labor(b){const l=laborraum(b,{licht:false});b.umgebung('labor',{staerke:.55});b.licht({sonne:[-3.4,3.6,1.2],farbe:'#fff0d4',staerke:2.0,umgebung:.6,weite:2.6,ziel:[0,.8,.3],weich:7,kante:.7});b.punkt([1.2,1.9,-1.0],'#ffd9a0',3,4);b.aufheller(.5);const g=new T.Group();g.position.set(...PULT.schirm);g.rotation.y=PI;b.add(g);const k=new T.Group();k.position.set(0,.13,0);k.rotation.x=-.05;g.add(k);const w=.66,H=w*.58,m=new T.MeshBasicMaterial({color:'#ffffff'}),p=new T.Mesh(new T.PlaneGeometry(w-.016,H-.022),m);p.position.set(0,H/2+.003,.0062);k.add(p);const li=b.punkt([0,1.15,.62],'#ffb070',.8,1.6);return{l,knopf:l.teile.knopf,schirm:p,mat:m,licht:li,w:w-.016,h:H-.022,punkt:(u,v,z=.004)=>{p.updateWorldMatrix(true,false);return p.localToWorld(V((u-.5)*(w-.016),(v-.5)*(H-.022),z))}}}
