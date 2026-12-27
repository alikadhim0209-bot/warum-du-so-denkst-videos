// Klassenraum, Möbel, Requisiten und die ganze Klasse. Alles nur aus t gerechnet.
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import {Mensch} from 'mensch';
import * as W from 'welt';
import {PERSONEN} from '/engine/gesichter.js';
import './frisur.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,Q=()=>new T.Quaternion();
export const TH=.735;                       // Tischhöhe

// ================= Knurren: Stärke über die Filmzeit
const KN=[[-.5,1.72,.72],[2.86,4.25,.85],[5.66,7.35,1],[21.2,24.3,.42],[31.50,34.10,1],[34.10,36.6,.95]];
export const knurr=T0=>{let s=0;for(const [a,e,k] of KN)s=Math.max(s,k*stufe(a,a+.10,T0)*(1-stufe(e-.30,e,T0)));return s*(.72+.28*sin(T0*17+2*sin(T0*5.3)))};
export const ruettel=(T0,f=1,s=0)=>[sin(T0*83*f+s)*.6+sin(T0*131*f+s*3)*.4,sin(T0*97*f+s+1)*.6+sin(T0*61*f)*.4];

// ================= Möbel
export const bank=W.requisit((B,o)=>{const h=TH,w=.70,d=.50,m='seide:#4f6f78';B.kontakt(.9,.7);
  B.q(w,.022,d,'holz:'+o.platte,[0,h-.022,0],null,{r:.008});B.q(w+.006,.014,d+.006,'seide:#7a5230',[0,h-.019,0],null,{r:.006});
  for(const s of [-1,1]){const x=s*.30;B.rohr([[x,.015,-.21],[x,.10,-.21],[x,h-.09,-.205],[x,h-.045,-.17],[x,h-.036,-.08],[x,h-.036,.08],[x,h-.045,.17],[x,h-.09,.205],[x,.10,.21],[x,.015,.21]],.0125,m,{seg:30,rund:8});B.stab([x,.16,-.205],[x,.16,.205],.009,m);for(const z of [-.21,.21])B.zyl(.017,.02,'gummi:#2a2c30',[x,0,z],null,{seg:10})}
  B.stab([-.30,.16,.02],[.30,.16,.02],.009,m);B.q(.56,.010,.34,'seide:#8a6a48',[0,h-.115,.03],null,{r:.003});B.q(.56,.05,.010,'seide:#8a6a48',[0,h-.115,.20],null,{r:.003});
  // Gebrauchsspuren: Kerben und Kritzel auf der Platte
  for(let i=0;i<9;i++)B.q(.012+.035*B.zf(),.0006,.0010,'matt:#a57c4a',[B.zf(-.3,.3),h-.0004,B.zf(-.2,.2)],B.zf(0,3),{r:0});
  if(o.innen){for(let i=0;i<3;i++)B.q(.20,.012,.27,'matt:'+B.wahl(['#b84a3c','#3f6f9a','#d9b24a','#5f8a5a']),[-.12+.2*(i%2),h-.105+i*.012,.03],B.zf(-.2,.2),{r:.002})}
  if(o.tasche){const c=o.tasche;B.in([.36,.02,-.02],[0,.1,0],1,()=>{B.polster(.16,.40,.32,'stoff:'+c,[.06,.02,0],null,{r:.06,n:6});B.polster(.05,.20,.24,'stoff:'+c,[.155,.05,0],null,{r:.022,n:5});B.rohr([[.0,.40,-.07],[.03,.60,-.03],[.0,.62,.03],[0,.40,.07]],.009,'stoff:#2a2c30',{seg:14});B.stab([-.06,.60,0],[.02,.60,0],.006,m);B.q(.004,.012,.2,'metall:#c9ccd0',[.183,.22,0])})}
},{platte:'#c79a64',innen:true});
export const schulstuhl=W.requisit((B,o)=>{const m='seide:#4f6f78',h=.455;B.kontakt(.5,.5);
  for(const s of [-1,1]){const x=s*.175;B.rohr([[x,.012,.19],[x,.012,-.20],[x*.98,.05,-.215],[x*.95,h-.05,.10],[x*.95,h-.028,.13],[x*.95,h-.024,-.16],[x*.95,h+.05,-.205],[x*.95,.80,-.262]],.011,m,{seg:46,rund:8})}
  B.stab([-.17,h-.03,.10],[.17,h-.03,.10],.009,m);B.stab([-.17,h-.03,-.15],[.17,h-.03,-.15],.009,m);
  const sch=(w,t,R,mt,pos,rot)=>{const n=10,k=6,P=[],N=[],U=[],I=[];for(const sd of [1,-1]){const a=P.length/3;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/k*2-1,rr=1-.10*Math.pow(Math.abs(v),4),x=u*w/2*rr,z=v*t/2*(1-.08*Math.pow(Math.abs(u),4));P.push(x,R*u*u+sd*.005-.018*Math.pow(Math.max(0,v),3)*(w>.3?1:0),z);const nx=-2*R*u/(w/2),l=Math.hypot(nx,1);N.push(sd*nx/l,sd/l,0);U.push(x,z)}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const A=a+j*(n+1)+i,C=A+n+1;sd>0?I.push(A,C,A+1,A+1,C,C+1):I.push(A,A+1,C,A+1,C+1,C)}}B.roh(P,N,U,I,mt,pos,rot)};
  sch(.40,.39,.012,'holz:'+o.holz,[0,h-.012,-.01],[.03,0,0]);sch(.38,.19,-.035,'holz:'+o.holz,[0,.735,-.232],[PI/2+.18,0,0]);
},{holz:'#c4915a'});
// Prüfungsbogen: Linien und Handschrift ohne lesbaren Text
const bogenTex=n=>(g,w,h)=>{g.fillStyle='#fbf9f2';g.fillRect(0,0,w,h);g.strokeStyle='rgba(70,120,180,.28)';g.lineWidth=1.4;for(let y=h*.2;y<h*.95;y+=h*.045){g.beginPath();g.moveTo(w*.08,y);g.lineTo(w*.94,y);g.stroke()}g.strokeStyle='rgba(200,60,60,.35)';g.beginPath();g.moveTo(w*.84,0);g.lineTo(w*.84,h);g.stroke();g.fillStyle='#3a3d44';g.fillRect(w*.08,h*.06,w*.34,h*.022);g.fillRect(w*.08,h*.10,w*.22,h*.012);g.fillStyle='#b9bcc2';g.fillRect(w*.62,h*.055,w*.24,h*.05);
  g.strokeStyle='#27408f';g.lineCap=g.lineJoin='round';const ze=5+Math.floor(7*zufall(n,2));let nr=n*97;for(let i=0;i<ze;i++){let x=w*(.09+.012*zufall(i,n+3));const y=h*(.193+i*.045),e=w*(i===ze-1?.42:.68+.13*zufall(i,n+5));while(x<e){nr++;const bu=2+Math.floor(7*zufall(nr,1)),bw=w*.0115;g.lineWidth=1.5+.8*zufall(nr,2);g.beginPath();g.moveTo(x,y);for(let k=0;k<bu;k++){const q=zufall(nr*13+k,4),ho=h*(q>.78?.021:q<.12?-.010:.0095),x0=x+k*bw,sl=bw*.35;g.bezierCurveTo(x0+bw*.1+sl,y-ho*1.05,x0+bw*.75+sl,y-ho,x0+bw*.55,y-h*.001);g.quadraticCurveTo(x0+bw*.6,y+h*.002,x0+bw,y-h*.003*zufall(k,nr))}g.stroke();x+=bu*bw+w*(.014+.012*zufall(nr,3))}}};
export const bogen=W.requisit((B,o)=>{const S=(p,r,n)=>B.tafel(.21,.297,'bogen43-'+n,bogenTex(n),p,[-PI/2,0,r],{px:384,rau:.9});S([.012,.0016,-.01],-.10,o.nr+20);S([0,.0028,0],.02,o.nr)},{nr:1});
// Glas mit bewegter Wasseroberfläche
export function wasserglas(b,eltern){const g=new T.Group();(eltern||b.s).add(g);const H=.118,R=.034,wy=.078;W.glas(b,{h:H,voll:null,eltern:g});
  const koerper=b.netz(new T.CylinderGeometry(.0318,.0302,wy-.007,40,1,true),new T.MeshPhysicalMaterial({color:'#a9d6e4',transparent:true,opacity:.30,roughness:.05,depthWrite:false,side:T.DoubleSide}),[0,(wy+.007)/2,0],null,g);koerper.castShadow=false;koerper.renderOrder=2;
  const nr=22,ns=40,ge=new T.BufferGeometry(),P=new Float32Array((nr*ns+1)*3),I=[];for(let i=0;i<nr;i++)for(let j=0;j<ns;j++){const a=i*ns+j,c=i*ns+(j+1)%ns;if(i<nr-1)I.push(a,c,a+ns,c,c+ns,a+ns);if(!i)I.push(nr*ns,c,a)}ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setIndex(I);
  const fl=b.netz(ge,new T.MeshPhysicalMaterial({color:'#d6eef5',roughness:.03,transparent:true,opacity:.62,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),[0,wy,0],null,g);fl.frustumCulled=false;fl.renderOrder=3;fl.castShadow=false;
  // nur Tiefe: damit die Schärfe das Glas kennt und nicht den Hintergrund dahinter
  const ti=b.netz(new T.CylinderGeometry(R*.99,R*.93,H,32,1,true),new T.MeshBasicMaterial({colorWrite:false,depthWrite:true,transparent:true}),[0,H/2,0],null,g);ti.renderOrder=50;ti.castShadow=ti.receiveShadow=false;
  g.setze=(T0,st)=>{for(let i=0;i<nr;i++){const r=R*.945*(i+1)/nr;for(let j=0;j<ns;j++){const a=j/ns*2*PI,k=i*ns+j,x=cos(a)*r,z=sin(a)*r;P[k*3]=x;P[k*3+2]=z;P[k*3+1]=st*(.0026*sin(r*560-T0*46)*(1-.35*r/R)+.0009*sin(a*5+T0*31)*r/R+.0008*sin(x*300+T0*57))+.00025*sin(x*90+T0*2.1)}}const c=nr*ns;P[c*3]=0;P[c*3+2]=0;P[c*3+1]=st*.0028*sin(-T0*46);ge.attributes.position.needsUpdate=true;ge.computeVertexNormals();
    const q=ruettel(T0);g.rotation.set(q[0]*.016*st,0,q[1]*.016*st)};
  g.setze(0,0);return g}
// Keks: gebackene Scheibe mit Stücken, biss = 0..1 Anteil weg (Kerbe aus Zahnbögen)
export function keks(b,{biss=0,halb=false,eltern}={}){const R=.031,D=.0095,sh=new T.Shape(),n=90;const rr=a=>R*(1+.018*sin(a*5+1)+.014*sin(a*11)+.01*sin(a*23));
  for(let i=0;i<=n;i++){const a=i/n*2*PI;let x=cos(a)*rr(a),y=sin(a)*rr(a);if(halb&&x>0)x=.0022*sin(y*900)+.0016*sin(y*2100+1);if(biss){const cx=R*(1.12-.55*biss),d=Math.hypot(x-cx,y),rb=.0165+.0016*Math.abs(sin(Math.atan2(y,x-cx)*5));if(d<rb){const w=Math.atan2(y,x-cx);x=cx+cos(w)*rb;y=sin(w)*rb;if(Math.hypot(x,y)>rr(a))continue}}i?sh.lineTo(x,y):sh.moveTo(x,y)}
  const g=new T.Group(),ge=new T.ExtrudeGeometry(sh,{depth:D-.005,bevelEnabled:true,bevelSize:.0024,bevelThickness:.0025,bevelSegments:4,curveSegments:4});ge.rotateX(-PI/2);ge.translate(0,.0025,0);const p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=.0011*rausch(x*260,z*260,3)+.0009*rausch(x*700,z*700,8);p.setXYZ(i,x+e*.6,y+(y>D*.6?e+.0018*(1-(x*x+z*z)/(R*R)):0),z+e*.6)}ge.computeVertexNormals();
  const tex=b.malTex?.('keks43',256,256,()=>{});const mt=b.mat('#c98a45',{rau:.86});b.netz(ge,mt,[0,0,0],null,g);const sk=b.mat('#3a2114',{rau:.42});for(let i=0;i<13;i++){const a=i*2.4+.5*zufall(i,1),r=R*.86*Math.sqrt(zufall(i,2)*.9+.05),x=cos(a)*r,z=sin(a)*r;if(halb&&x>-.003)continue;if(biss&&Math.hypot(x-R*(1.12-.55*biss),z)<.021)continue;const s=.0026+.0018*zufall(i,3),q=b.netz(new T.IcosahedronGeometry(s,1),sk,[x,D+.0008,z],[zufall(i,4)*3,zufall(i,5)*3,0],g);q.scale.y=.62}
  (eltern||b.s).add(g);return g}
// Offenes Mäppchen, Reißverschluss mit Zähnen, Stifte darin; Länge entlang x
export const maeppchen=W.requisit((B,o)=>{const c=o.farbe,L=.215,w=.074,h=.046;B.kontakt(.24,.10);B.polster(L,.012,w,'stoff:'+c,[0,0,0],null,{r:.005,n:4,bauch:0});
  for(const s of [-1,1]){B.polster(L,h,.009,'stoff:'+c,[0,.002,s*(w/2-.002)],[s*.10,0,0],{r:.004,n:5,bauch:.05});B.polster(.009,h-.004,w-.006,'stoff:'+c,[s*(L/2-.003),.002,0],null,{r:.004,n:5,bauch:.05});for(let i=0;i<34;i++)B.q(.0034,.0024,.0034,'metall:#c8c9c6',[-L/2+.012+i*(L-.024)/33,h+.0015,s*(w/2+.0028)],null,{r:.0006})}
  B.q(L-.02,.0016,w-.02,'matt:#2b2f36',[0,.0125,0]);const st=[['#d94b3a',.0036],['#2f6fb0',.0036],['#e8b53a',.0036],['#3d8a55',.0042],['#e9e6de',.0050]];st.forEach(([f,r],i)=>{const z=-.022+i*.011,y=.0185+.004*(i%2);B.stab([-.088+.008*i,y,z],[.062+.007*i,y+.002,z+.003],r,'seide:'+f,{seg:8});B.stab([.062+.007*i,y+.002,z+.003],[.075+.007*i,y+.0022,z+.0033],r*.55,'matt:#e6c79a',{seg:8,oben:.0008})});B.q(.034,.012,.018,'gummi:#eceae6',[-.07,.026,.012],[.1,.5,.1],{r:.003})},{farbe:'#2f7f78'});
// Aufgestelltes Heft (Rücken zur Kamera): zwei Deckel mit Knick, Seiten dazwischen, auf = Öffnungswinkel
export function heft(b,{farbe='#c8483a'}={}){const g=new T.Group();b.s.add(g);const H=.310,B2=.215,mt=b.stoff?.('papier',{meter:true,farbe})||b.mat(farbe,{rau:.7}),pa=b.mat('#f6f2e6',{rau:.92});const S=[-1,1].map(s=>{const k=new T.Group();g.add(k);b.quader(B2,H,.0016,b.mat(farbe,{rau:.62}),[s*B2/2,H/2,0],null,{eltern:k,r:.0006});for(let i=0;i<5;i++)b.quader(B2-.006-i*.0008,H-.007,.0009,pa,[s*(B2-.004)/2,H/2,-.0017-i*.0012],null,{eltern:k,r:.0003});return k});
  b.quader(.10,.052,.0006,b.mat('#f4eee0',{rau:.9}),[-.102,.188,.0012],null,{eltern:S[0],r:.0002});for(let i=0;i<2;i++)b.quader(.078,.0014,.0005,b.mat('#7a7f88',{rau:.9}),[-.102,.196-i*.014,.0018],null,{eltern:S[0],r:0});b.quader(.016,H,.0012,b.mat('#2f3440',{rau:.6}),[.006,H/2,.0011],null,{eltern:S[1],r:.0003});
  g.auf=w=>{S[0].rotation.y=w;S[1].rotation.y=-w};g.auf(.42);return g}
// Jacke am Haken, leichte Falten
const jackeAmHaken=(B,x,y,z,c,k=0)=>B.in([x,y,z],null,1,()=>{const L=.62+.12*zufall(k,1),n=9,P=[];B.polster(.30,.10,.10,'stoff:'+c,[0,-.13,.07],null,{r:.045,n:5});for(let i=0;i<5;i++){const u=i/4-.5;B.rohr([[u*.20,-.07,.06],[u*.30,-.22,.085+.02*cos(i*2.2)],[u*.34,-.45,.075+.025*sin(i*3+k)],[u*.36,-L,.07+.02*cos(i*4+k)]],v=>.044+.012*sin(v*3),'stoff:'+c,{seg:14,rund:9})}for(const s of [-1,1])B.rohr([[s*.13,-.10,.07],[s*.19,-.25,.09],[s*.185,-.50,.10]],v=>.042-.008*v,'stoff:'+c,{seg:10,rund:9})});

// ================= Raum (Schüler blicken nach +z; Fenster links bei -x)
export const RB=6.6,ZH=-4.55,ZV=4.9,RH=3.05;
export const raum=W.ort((B,o,b)=>{const zm=(ZH+ZV)/2,l=[-3.0,-.55,1.9,4.05].map(x=>x);const loch=[-2.9,-.6,1.7].map(z=>({x:zm-z,y:.92,w:1.75,h:1.72}));
  W.raum(B,{zimmerdecke:true,b:RB,zh:ZH,zv:ZV,h:RH,wand:'wand:#e6dcc3',wandHinten:'wand:#dcd3bd',boden:'dielen:#b88650',links:loch,sockel:'holz:#8a5a34',vorn:[]});
  for(const z of [-2.9,-.6,1.7]){B.in([-RB/2,.92,z],[0,PI/2,0],1,()=>W.fenster(B,{w:1.75,h:1.72,sprossen:1,aussicht:null,rahmen:'seide:#f0ede6'}));W.heizkoerper(B,{pos:[-RB/2+.02,0,z],rot:PI/2,w:1.2,h:.55})}
  W.aussicht(B,13,5.4,'garten',[-RB/2-2.8,1.9,0],[0,PI/2,0],1.05);
  // Vertäfelung
  for(const s of [-1,1]){if(s>0){B.fl(ZV-ZH,1.02,'holz:#b07d4a',[RB/2-.006,.51,zm],[0,-PI/2,0],{ton:()=>1});B.q(.028,.05,ZV-ZH,'holz:#8a5a34',[RB/2-.012,1.02,zm])}}
  // ---- Rückwand: Hakenleiste mit Jacken, Schränke, Bilder, Uhr
  B.q(3.0,.11,.03,'holz:#8a5a34',[-1.35,1.50,ZH+.02]);['#35506b','#a8483a','#d2a640','#4d6b52','#6b4a6e','#2f343c','#8a7a62'].forEach((c,i)=>{const x=-2.66+i*.43;B.stab([x,1.55,ZH+.03],[x,1.535,ZH+.11],.008,'metall:#b9bdc2');if(i!==4)jackeAmHaken(B,x+.01*(i%3),1.545,ZH+.03,c,i)});
  W.schrank(B,{pos:[1.05,0,ZH+.24],b:1.15,h:1.95,t:.42,tueren:2,holz:'holz:#a8713f'});W.regal(B,{pos:[2.35,0,ZH+.20],b:1.15,h:1.5,t:.32,n:4,holz:'holz:#9a6a3c'});W.globus(B,{pos:[2.55,1.5,ZH+.2]});W.topfpflanze(B,{pos:[2.05,1.5,ZH+.2],art:'gruen',s:.5});B.karton?.();
  for(const [x,y,w,c] of [[1.0,1.96,.34,'#b98a58'],[.72,1.96,.26,'#a87a4a']])B.q(w,.20,.28,'karton:'+c,[x+.1*(w>.3),y,ZH+.24],.1);
  const bild=(k,mal,p,w=.5,h=.66,r=0)=>{B.tafel(w,h,'plakat43'+k,mal,p,[0,r,0],{px:384,rau:.85})};
  bild(1,(g,w,h)=>{g.fillStyle='#e9e1cd';g.fillRect(0,0,w,h);g.strokeStyle='#3f6f52';g.lineWidth=7;g.lineCap='round';const ast=(x,y,a,l,n)=>{const X=x+cos(a)*l,Y=y+sin(a)*l;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a+.3)*l*.5,y+sin(a+.3)*l*.5,X,Y);g.stroke();if(n){g.lineWidth=n*1.6;ast(X,Y,a-.45,l*.74,n-1);ast(X,Y,a+.5,l*.7,n-1);g.fillStyle=['#6fa35a','#d99a3a','#c4573d'][n%3];g.beginPath();g.ellipse(X,Y,15,8,a,0,7);g.fill()}};ast(w/2,h*.94,-PI/2,h*.24,5)},[-2.35,2.28,ZH+.012]);
  bild(2,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#274a78');q.addColorStop(1,'#e8a45c');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=['#5d6f8f','#46587a','#334363','#222e48'][i];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,h*(.48+i*.12)+sin(x*.02+i*2)*26+sin(x*.05+i)*12);g.lineTo(w,h);g.fill()}g.fillStyle='#f7e3a8';g.beginPath();g.arc(w*.7,h*.3,34,0,7);g.fill()},[-1.62,2.30,ZH+.012],.62,.5);
  bild(3,(g,w,h)=>{g.fillStyle='#f3efe4';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=`hsl(${i*45},52%,56%)`;g.beginPath();g.moveTo(w/2,h*.44);g.arc(w/2,h*.44,w*.38,i*PI/4,(i+1)*PI/4);g.fill()}g.fillStyle='#f3efe4';g.beginPath();g.arc(w/2,h*.44,w*.14,0,7);g.fill();for(let i=0;i<6;i++){g.fillStyle=`hsl(${i*50+20},40%,60%)`;g.fillRect(w*(.12+i*.13),h*.84,w*.1,h*.07)}},[-.88,2.26,ZH+.012],.46,.6);
  bild(4,(g,w,h)=>{g.fillStyle='#d8e6ea';g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.fillStyle=['#6b9a8a','#c98a5a','#e0c070'][i%3];g.beginPath();for(let k=0;k<=24;k++){const a=k/24*2*PI,r=(26+18*zufall(i,k%12))*(1+.6*zufall(i,3));g.lineTo(w*(.15+.7*zufall(i,1))+cos(a)*r*1.5,h*(.2+.6*zufall(i,2))+sin(a)*r)}g.fill()}g.strokeStyle='#8fa9b0';for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,h*i/6);g.lineTo(w,h*i/6);g.stroke()}},[.05,2.28,ZH+.012],.8,.52);
  W.uhr(B,{pos:[1.05,2.62,ZH+.015],r:.17,rahmen:'seide:#2f343c'});
  // ---- rechte Wand: Pinnwand mit Zetteln, Landschaft, Brett mit Kisten
  B.in([RB/2-.012,1.18,.35],[0,-PI/2,0],1,()=>{B.q(1.9,1.02,.02,'matt:#b98a55',[0,0,0]);for(const [x,y,w,h] of [[0,-.02,1.96,.05],[0,1.0,1.96,.05]])B.q(w,h,.04,'holz:#8a5a34',[x,y,.005]);for(const q of [-1,1])B.q(.05,1.04,.04,'holz:#8a5a34',[q*.955,0,.005]);for(let i=0;i<15;i++){const c=['#f6e7a8','#f3efe4','#cfe3ea','#f0c9b8','#dbe8c8','#f3efe4'][i%6],x=-.78+.39*(i%5)+B.zf(-.04,.04),y=.10+.30*Math.floor(i/5)+B.zf(-.03,.03),w=.17+.10*B.zf();B.q(w,.20+.05*B.zf(),.002,'matt:'+c,[x,y,.012+.001*i],[0,0,B.zf(-.09,.09)],{r:0});for(let k=0;k<4;k++)B.q(w*(.5+.3*B.zf()),.005,.0008,'matt:#7a8290',[x,y+.05+k*.028,.0142+.001*i],null,{r:0});B.kug(.008,'glatt:'+['#d94b3a','#2f6fb0','#e8b53a'][i%3],[x,y+.19,.018+.001*i],{seg:8,ringe:5})}});
  B.q(.24,.03,1.7,'holz:#9a6a3c',[RB/2-.12,1.62,-2.6]);for(let i=0;i<5;i++)B.q(.20,.17+.05*(i%2),.26,'karton:'+['#c8573f','#d9b24a','#5f8a8a','#a87a4a','#6b7f4a'][i],[RB/2-.13,1.65,-3.28+i*.33],.04*(i%3));W.topfpflanze(B,{pos:[RB/2-.5,0,2.3],art:'monstera',s:1.0});
  // ---- Vorderwand: Tafel (nur Wischspuren), Pult
  B.in([0,.95,ZV-.03],[0,PI,0],1,()=>{const tf='#2f4d42';B.q(3.4,1.32,.03,'matt:'+tf,[0,0,0]);for(const y of [-.05,1.32])B.q(3.54,.06,.06,'holz:#a87746',[0,y,.01]);for(const s of [-1,1])B.q(.06,1.44,.06,'holz:#a87746',[s*1.74,-.05,.01]);B.q(3.4,.025,.10,'holz:#a87746',[0,-.03,.06]);B.tafel(3.38,1.30,'tafel43',(g,w,h)=>{g.fillStyle=tf;g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(235,240,230,${.015+.035*zufall(i,3)})`;g.save();g.translate(w*zufall(i,1),h*zufall(i,2));g.rotate(zufall(i,4)*1.2-.6);g.beginPath();g.ellipse(0,0,60+200*zufall(i,5),14+26*zufall(i,6),0,0,7);g.fill();g.restore()}},[0,.66,.0165],null,{px:1024,rau:.95});for(const [x,c] of [[-.6,'#fff'],[-.52,'#f0c25a'],[.4,'#e88a9a']])B.stab([x,.005,.075],[x+.06,.005,.08],.006,'matt:'+c,{seg:7});B.polster(.14,.045,.06,'pluesch:#d9b24a',[.9,-.005,.07],null,{r:.012,n:4})});
  // Pult seitlich versetzt
  B.in([1.75,0,3.55],[0,-.12,0],1,()=>{B.kontakt(1.5,.9);B.q(1.35,.035,.68,'holz:#b9814c',[0,.735,0]);for(const s of [-1,1])B.q(.38,.70,.60,'holz:#a8713f',[s*.46,.03,0]);B.q(.56,.42,.02,'holz:#a8713f',[0,.30,-.28]);for(let i=0;i<3;i++)B.q(.21,.008,.297,'matt:#f3efe4',[-.35+.02*i,.77+.008*i,.02],.1*i);B.zyl(.04,.10,'porzellan:#c8573f',[.42,.77,-.1],null,{seg:20});W.papierkorb(B,{pos:[-1.0,0,.1]})});
  // Papierknäuel, Stift und Staubflocken am Boden: Boden ist nie leer
  for(const [x,z] of [[-1.15,-.72],[1.0,.35],[-.95,1.55],[.35,-1.75]])B.kug(.022,'karton:#efe9dc',[x,.018,z],{seg:7,ringe:5,kante:1});B.stab([.95,.006,-.55],[1.08,.006,-.50],.0042,'seide:#d94b3a');
  for(const [x,z] of [[-1.6,.5],[1.6,.5],[-1.6,-2.4],[1.6,-2.4]])W.haengelampe?.(B,{pos:[x,RH,z],l:.5,art:'kugel'});
},{});

// ================= Figuren
// Schülerin, 18: Mirelas Züge, jünger und feiner (schmaleres Gesicht, große Augen, kleine Nase, kleiner Mund), voller Bob mit luftigem Pony bis knapp über die Brauen
const JUNG={'mouth/mouth-scale-horiz':-.28,'mouth/mouth-upperlip-volume':.3,'mouth/mouth-lowerlip-volume':.3,'mouth/mouth-laugh-lines':-.2,'cheek/cheek-volume':-.10,'cheek/cheek-bones':.10,'chin/chin-width':-.25,'chin/chin-height':-.15,'eyes/eye-scale':.8,'nose/nose-scale-horiz':-.65,'nose/nose-flaring':-.35,'nose/nose-volume':-.4,'nose/nose-scale-vert':-.42,'nose/nose-scale-depth':-.45,'nose/nose-point':.05,'nose/nose-point-width':-.3,'head/head-fat':-.10,'head/head-scale-horiz':-.30,'head/head-invertedtriangular':.15,'head/head-oval':.45,'head/head-round':.12,'head/head-age':-.6,'forehead/forehead-scale-vert':-.45};
const MIRELA=PERSONEN.find(p=>p.name==='Mirela');
export const MAEDCHEN={...MIRELA.optionen,gesicht:{...MIRELA.formen,...JUNG},alter:18,groesse:1.68,haar:'luftponybob',haarfarbe:'#64381f',sommersprossen:.15,lippenfarbe:'#cf8478',lippenstaerke:.6,wimpern:3,brauen:1,outfit:'pullover',farben:{oben:'#e9b43a',hose:'#3d5570'}};
export const LEHRERIN={gesicht:'Birgit',haar:'dutt',haarfarbe:'#8d8883',brille:'halbrand',teile:[{schnitt:'strumpfhose',farbe:'#8f7466'},{schnitt:'stiefel',farbe:'#43263a'},{schnitt:'rolli',farbe:'#efe6d8',rein:'rock'},{schnitt:'rock',farbe:'#5a2f4a'},{schnitt:'sakko',farbe:'#5a2f4a'}]};
// Sitzplätze: x,z, Haltung, Tempo. Alle anders, keiner im Gleichtakt
export const PLAETZE=[
 {o:{gesicht:'Omar',alter:18,outfit:'hoodie',farben:{oben:'#4f7f6a',hose:'#2e3440'}},x:-.62,z:-1.62,art:'schreib',tasche:'#b8583c',platte:'#c79a64'},
 {o:{gesicht:'Priya',alter:18,outfit:'pullover',farben:{oben:'#8c3f62',hose:'#46505f'}},x:1.18,z:-1.62,art:'kinn',tasche:'#3f5f8a',platte:'#bd8f5a'},
 {o:{gesicht:'Finn',alter:17,outfit:'hemd',farben:{hemd:'#8fa9b8'}},x:-1.42,z:-2.86,art:'kratz',platte:'#c49a68'},
 {o:{gesicht:'Efua',alter:18,outfit:'hoodie',farben:{oben:'#d98a4a',hose:'#3a4150'}},x:.42,z:-2.98,art:'schreib',platte:'#c79560'},
 {o:{gesicht:'Wei',alter:18,muskel:.5,outfit:'rolli',farben:{oben:'#5a6f8f'}},x:1.62,z:-2.90,art:'arm',platte:'#b98a54'},
 {o:{gesicht:'Leilani',alter:18,outfit:'bluse',farben:{oben:'#e6d3b8'}},x:-1.40,z:-.16,art:'schreib',tasche:'#7a6a4a',platte:'#c39660'},
 {o:{gesicht:'Kenji',alter:17,groesse:1.72,outfit:'pullover',farben:{oben:'#5f7f9e',hose:'#3a3f4a'}},x:1.42,z:-.08,art:'schreib',tasche:'#2f343c',platte:'#c79a64'},
];
const vergr=(g,s)=>g;
export function stift(b,m,n,farbe){const H=m.form.hand[n],sk=v=>H.f.clone().multiplyScalar(v[0]).addScaledVector(H.p,v[1]).addScaledVector(H.d,v[2]),a=sk([-.74,-.50,.36]).normalize(),sp=sk([.122,.066,.006]);const g=new T.Group();b.zylinder?.(.0038,.118,b.mat(farbe,{rau:.35}),[0,.076,0],null,{eltern:g});const k=new T.ConeGeometry(.0037,.018,10);k.rotateX(PI);b.netz(k,b.mat('#d8c39a',{rau:.6}),[0,.009,0],null,g);b.zylinder?.(.0040,.012,b.mat('#e9e6de',{rau:.5}),[0,.138,0],null,{eltern:g});g.position.copy(sp);g.quaternion.setFromUnitVectors(V(0,1,0),a);m.k['ha_'+n].add(g);g.sp=sp;return g}
const GR={zei:.45,mit:.55,rin:.70,kle:.76,dau:.5};
// Schreibende Hand: Stiftspitze genau auf Weltpunkt P (Oberfläche waagerecht)
export function schreibe(m,st,P,n='r',ab=0){const s=n==='l'?1:-1,R=(x,y,z)=>m._r_(x*s,y,z),f=R(-.62,-.28,.70),nn=R(-.60,-.72,-.25),e=R(.9,-.28,-.25);const z=P.clone().add(V(0,ab,0));let w=z.clone().add(R(.05,.06,-.10));for(let k=0;k<3;k++){m.hand(n,w,{finger:f,flaeche:nn,ellbogen:e});const tip=m.k['ha_'+n].localToWorld(st.sp.clone());w.add(z.clone().sub(tip))}m.finger(n,.5,GR)}
// Flache Hand auf den Tisch
export function auflegen(m,n,P,{f=[-.55,-.06,.8],fi=.14,ab=.026,e=[.9,-.25,-.35]}={}){const s=n==='l'?1:-1;const F=m._r_(f[0]*s,f[1],f[2]);m.hand(n,P.clone().add(V(0,ab,0)).addScaledVector(F.clone().normalize(),-.085),{finger:F,flaeche:m._r_(0,-1,-.08),ellbogen:m._r_(e[0]*s,e[1],e[2])});m.finger(n,fi,{dau:.1})}
// Ein Mitschüler. heb(T)=0 gebeugt … 1 schaut auf; blick = Weltpunkt; weg = Stuhl rückt nach außen
export function mitschueler(b,i,{stuhl=true}={}){const p=PLAETZE[i],m=new Mensch(p.o);m.position.set(p.x,0,p.z);b.add(m);const c=['#2f6fb0','#d94b3a','#3d8a55','#2a2c30','#e8b53a','#7a4f9a','#c4573d'][i],st=stift(b,m,'r',c),ph=i*1.73,tp=.8+.09*i;
  bank(b,{pos:[p.x,0,p.z+.52],platte:p.platte,tasche:p.tasche,saat:i+3});const sh=schulstuhl(b,{pos:[p.x,0,p.z],saat:i+9,holz:['#c4915a','#b98450','#cda06a'][i%3]});bogen(b,{pos:[p.x-.02,TH,p.z+.50],rot:-.12+.08*(i%4),nr:i+2});
  const by=new T.Vector3();
  return{m,sh,p,setze(T0,{heb=0,blick=null,mimik=null,mst=.9,weg=[0,0],lehn=0,arm=null,extra}={}){const t=T0*tp+ph;m.position.set(p.x+weg[0],0,p.z+weg[1]);sh.position.set(p.x+weg[0],0,p.z+weg[1]);const h=clamp(heb,-.2,1.1),wa=sin(t*.61)*.03;
    m.sitzen(t,.47,{beugen:lerp(.46+.03*(i%3),.04,h),neigen:.05*sin(ph)+wa*.6+lehn,drehen:.05*cos(ph*2)+wa,kopf:[lerp(.42+.05*sin(t*.8),.0,h),lerp(.10*sin(ph*1.3)+.05*sin(t*.45),0,h),lerp(.10*sin(ph*2.1),0,h)]});
    // Schreibort läuft zeilenweise, Stift hebt zwischen den Wörtern ab
    const tt=t*1.15,u=(tt%2.4)/2.4,zl=Math.floor(tt/2.4)%4,ruh=stufe(.25,.7,h),hub=(sin(tt*7.1)>.55?.004:0)*(1-ruh);
    const PX=V(p.x,TH+.0034,p.z+.50+.03-.012*zl);PX.x=p.x+.055-.13*u;if(ruh>0)PX.lerp(V(p.x-.02,TH+.0034,p.z+.47),ruh);PX.y+=.0016+hub+.0012*sin(tt*23)*(1-ruh)*.3;
    const px2=PX.clone();px2.x+=.004*sin(tt*24)*(1-ruh);px2.z+=.004*sin(tt*19+1)*(1-ruh);const ab=arm??stufe(.03,.16,Math.hypot(weg[0],weg[1]));if(ab>0)px2.lerp(m._p(-.06,.90+.005*sin(T0*5),.33),ab);schreibe(m,st,px2);
    if(p.art==='kinn'&&h<.5){const k=m.k.kopf.localToWorld(V(.045,-.045,.075));m.hand('l',m._p(.115,.985,.33),{finger:m._r_(-.25,.95,-.2),flaeche:m._r_(-.35,.1,-1),ellbogen:m._r_(.5,-1,.25)}).finger('l',.55,{dau:.2})}
    else if(p.art==='kratz'&&h<.5)auflegen(m,'l',V(p.x+.17,TH,p.z+.44),{f:[-.8,-.06,.6]});
    else if(p.art==='arm')auflegen(m,'l',V(p.x+.08,TH,p.z+.40),{f:[-.98,-.05,.25]});
    else if(ab>0){const L=(a,c)=>a.map((x,j)=>lerp(x,c[j],ab)),wr=V(p.x+.135,TH+.026,p.z+.47).add(m._r_(.62,.06,-.75).normalize().multiplyScalar(.085)).lerp(m._p(.20+.006*sin(T0*8.3),1.02+.007*sin(T0*6.1+1),.33),ab);wr.y+=.05*sin(PI*Math.min(1,ab));m.hand('l',wr,{finger:m._r_(...L([-.62,-.06,.75],[-.15,1,.15])),flaeche:m._r_(...L([0,-1,-.08],[-.35,0,1])),ellbogen:m._r_(...L([.9,-.25,-.35],[.7,-1,-.2]))});m.finger('l',.14+.05*ab*sin(T0*7),{dau:.1,spreiz:(.3+.12*sin(T0*4.7))*ab})}
    else auflegen(m,'l',V(p.x+.135,TH,p.z+.47),{f:[-.62,-.06,.75]});
    if(blick)m.schauFolge(h,[[-9,[PX.x,TH,PX.z],.35],[.08,blick,.85,.62]]);else m.schau([PX.x,TH,PX.z],.35);
    if(mimik&&h>=.5)m.mimik(mimik,mst,{t:T0+ph});else if(mimik&&h>.06)m.mimikFolge(h,[[-9,'konzentriert',.75],[.06,mimik,mst,.42]]);else m.mimik('konzentriert',.75,{t:T0+ph});if(extra)extra(m,t);return this}}}
