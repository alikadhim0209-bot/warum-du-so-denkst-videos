// Der Friseursalon: fester Grundriss für alle Bilder. Straße bei z=+3.2, Vorhang und Spiegel bei z=-3.2, Hauben an x=-3.4, Theke an x=+3.4
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {marke,aufGeo} from '../../engine/marke.js';import {spiegelglas} from './spiegel.js';import * as D from './dinge.js';
const {sin,cos,abs,PI,exp}=Math;
export const XL=-3.4,XR=3.4,ZH=-3.2,ZV=3.2,RH=2.8;
export const HX=-2.80,HZ=[0,-.90,-1.80],SITZ=.47;           // Haubenplätze: links Dame, Mitte frei, rechts der Leser
export const TUER={x0:1.2,x1:2.2,h:2.12},FE={x0:-2.6,x1:.70,y0:.52,y1:2.42},VH={x0:-1.62,x1:-.70,h:2.12};
export const SP=[.90,2.20],SPW=.40,SPY=[.98,2.12];          // Spiegelmitten, halbe Breite, unten/oben
export const TK={x0:2.36,x1:2.96,z0:-.05,z1:1.85,h:1.0};     // Theke
export const KORB=[-.27,0,-2.86],KARTON=[2.57,1.0,1.12],KASSE=[2.68,1.0,1.60],DOSE=[2.50,1.0,.38];
const WAND='wand:#e9cfb4',HOLZ='holz:#9a6a42',CHR='chrom:#d3d7dc',KACH='metro:#8fbcae',LEDER='leder:#c9553f',WEISS='seide:#f5efe4';
// ---------- Trockenhaube: Ursprung = Rand der Kuppel vorn (Mitte), Kuppel nach oben, Gelenk hinten (-z)
const DOM=(g=1)=>new T.LatheGeometry([[.176,.0],[.182,.004],[.184,.03],[.180,.085],[.160,.145],[.120,.190],[.065,.214],[0,.220]].map(p=>new T.Vector2(...p)),48);
export function haube(b,{uhr=false,farbe='#efe9dc'}={}){const g=new T.Group();b.add(g);const k=new T.Group();k.position.set(0,0,-.19);g.add(k);const d=new T.Group();d.position.set(0,0,.19);k.add(d);const au=new T.MeshPhysicalMaterial({color:farbe,roughness:.26,clearcoat:.8,side:T.FrontSide}),inn=new T.MeshStandardMaterial({color:'#5a4a40',roughness:.6,side:T.BackSide,emissive:'#ff8a3a',emissiveIntensity:.10}),ch=new T.MeshStandardMaterial({color:'#d3d7dc',metalness:1,roughness:.16});const G=DOM();const a=new T.Mesh(G,au),i=new T.Mesh(G,inn);i.scale.setScalar(.975);a.castShadow=a.receiveShadow=true;d.add(a,i);const ri=new T.Mesh(new T.TorusGeometry(.181,.0075,14,64),ch);ri.rotation.x=PI/2;d.add(ri);const r2=new T.Mesh(new T.TorusGeometry(.176,.004,10,64),ch);r2.rotation.x=PI/2;r2.position.y=.10;d.add(r2);
  // Lüftungsschlitze und Kappe oben
  const kp=new T.Mesh(new T.LatheGeometry([[0,.262],[.03,.260],[.045,.248],[.050,.225],[.052,.2145]].map(p=>new T.Vector2(...p)),32),new T.MeshPhysicalMaterial({color:'#c9553f',roughness:.35,clearcoat:.6,side:T.DoubleSide}));d.add(kp);
  g.klapp=u=>{k.rotation.x=-u};g.kuppel=d;
  if(uhr){// große Drehuhr vorn an der Kuppel
    const u=new T.Group();u.position.set(0,.082,.186);u.rotation.x=-.10;d.add(u);const tx=malTex('drehuhr75',512,512,(c,w)=>{c.fillStyle='#fbf7ec';c.beginPath();c.arc(w/2,w/2,w/2,0,7);c.fill();c.strokeStyle='#23262d';for(let i=0;i<30;i++){const an=-PI/2+i/30*2*PI;c.lineWidth=i%5?5:12;c.beginPath();c.moveTo(w/2+cos(an)*w*.46,w/2+sin(an)*w*.46);c.lineTo(w/2+cos(an)*w*(i%5?.41:.37),w/2+sin(an)*w*(i%5?.41:.37));c.stroke()}c.fillStyle='#d3301f';c.beginPath();c.moveTo(w/2,w*.035);c.lineTo(w/2-24,w*.135);c.lineTo(w/2+24,w*.135);c.fill();c.strokeStyle='rgba(211,48,31,.30)';c.lineWidth=34;c.beginPath();c.arc(w/2,w/2,w*.315,-PI/2,-PI/2+PI/3);c.stroke()});const q=(ge,m,p,ro)=>{const e=new T.Mesh(ge,m);if(p)e.position.set(...p);if(ro)e.rotation.set(...ro);e.castShadow=e.receiveShadow=true;u.add(e);return e};q(new T.CylinderGeometry(.060,.063,.022,56),ch,[0,0,.004],[PI/2,0,0]);q(new T.CircleGeometry(.0545,56),new T.MeshStandardMaterial({map:tx,roughness:.5}),[0,0,.0157]);const z=new T.Group();z.position.z=.016;u.add(z);const kn=new T.Mesh(new T.CylinderGeometry(.019,.022,.016,32),new T.MeshPhysicalMaterial({color:'#24262c',roughness:.35,clearcoat:.5}));kn.rotation.x=PI/2;kn.position.z=.008;z.add(kn);const ze=new T.Mesh(new T.BoxGeometry(.0062,.045,.004),new T.MeshStandardMaterial({color:'#d3301f',roughness:.4}));ze.position.set(0,.026,.010);z.add(ze);kn.castShadow=ze.castShadow=true;g.uhr=v=>{z.rotation.z=-v*2*PI};g.uhr(.1);g.uhrPkt=()=>u.getWorldPosition(V());g.scheibe=u}
  return g}
// ---------- Friseurstuhl, drehbar: Ursprung am Boden, blickt nach +z, Sitz bei .50
export function friseurstuhl(b){const g=new T.Group();b.add(g);const F=new W.Bauer(b,31);F.dreh([[0,0],[.29,0],[.30,.012],[.27,.03],[.07,.045],[0,.045]],CHR,null,null,{seg:48});F.zyl(.038,.33,CHR,[0,.04,0]);g.add(F.ende());const o=new T.Group();g.add(o);const B=new W.Bauer(b,32);B.zyl(.055,.06,CHR,[0,.33,0]);B.polster(.52,.12,.50,LEDER,[0,.385,.02],null,{r:.045,bauch:.25});B.in([0,.50,-.235],[-.13,0,0],1,()=>{B.polster(.50,.52,.10,LEDER,[0,0,0],null,{r:.04,bauch:.3});for(const y of [.17,.34])B.q(.46,.004,.004,'matt:#8f3527',[0,y,.055])});for(const s of [-1,1]){B.rohr([[s*.27,.42,-.20],[s*.295,.60,-.20],[s*.295,.685,-.10],[s*.295,.685,.16],[s*.285,.60,.23],[s*.265,.42,.22]],.014,CHR,{seg:30});B.polster(.062,.040,.30,'leder:#2b2d33',[s*.295,.690,.02],null,{r:.015})}B.rohr([[-.13,.38,.24],[-.13,.20,.36],[-.13,.16,.44]],.012,CHR);B.rohr([[.13,.38,.24],[.13,.20,.36],[.13,.16,.44]],.012,CHR);B.q(.36,.02,.14,CHR,[0,.145,.46],[.12,0,0],{r:.006});o.add(B.ende());g.dreh=a=>{o.rotation.y=a};g.oben=o;return g}
// ---------- Haubensessel (starr): Ursprung unter dem Sitz, blickt nach +z
const sessel=(B,p,r)=>B.in(p,r,1,()=>{B.polster(.56,.14,.54,'leder:#3f8c86',[0,.335,.04],null,{r:.05,bauch:.25});B.in([0,.45,-.24],[-.16,0,0],1,()=>B.polster(.54,.56,.11,'leder:#3f8c86',[0,0,0],null,{r:.045,bauch:.3}));for(const s of [-1,1]){B.polster(.075,.055,.44,'leder:#2f6d68',[s*.305,.625,.03],null,{r:.02});B.rohr([[s*.305,.63,-.16],[s*.305,.33,-.18],[s*.29,.01,-.22]],.013,CHR);B.rohr([[s*.305,.63,.20],[s*.305,.33,.22],[s*.29,.01,.26]],.013,CHR)}B.kontakt(.75,.75,[0,.003,0])});
// ---------- Vorhang zur Hintertür als bewegtes Tuch: r.vorhang(u,t) u = Bauschung 0..1
function tuerVorhang(b){const NU=90,NV=26,w=VH.x1-VH.x0+.10,h=VH.h-.03,g=new T.PlaneGeometry(1,1,NU,NV),P=g.attributes.position,m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#7d3350',roughness:.92,sheen:.7,sheenRoughness:.5,sheenColor:new T.Color('#d98aa6'),side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;b.add(m);const cx=(VH.x0+VH.x1)/2;const f=(u=0,t=0)=>{for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const a=i/NU,v=j/NV,k=j*(NU+1)+i,un=v**1.3;const falte=.026*sin(a*46+1.4*sin(a*7))*(1-.45*u*un);const ba=u*un*sin(PI*a)*.42;P.setXYZ(k,cx+(a-.5)*w*(1-.03*u*un)+.006*sin(t*1.3+a*9)*un,VH.h+.02-v*h+u*un*.05,ZH+.075+falte+ba+.004*sin(t*1.7+a*13)*un)}P.needsUpdate=true;g.computeVertexNormals()};f();return f}
// weiches Raumbild für Spiegel, in denen nichts passiert
const spiegelbild=()=>malTex('spiegel75',256,730,(c,w,h)=>{c.filter='blur(5px)';c.fillStyle='#d9c3a4';c.fillRect(-9,-9,w+18,h+18);c.fillStyle='#efe6d6';c.fillRect(-9,-9,w+18,h*.13);const q=(x,y,b,k,f)=>{c.fillStyle=f;c.fillRect(x,y,b,k)};q(150,150,130,h,'#2c6f70');q(166,168,110,400,'#d6e4e6');q(166,380,110,190,'#c9b89a');q(-9,170,96,360,'#2c6f70');q(-9,186,84,330,'#dfeaec');q(-9,400,84,116,'#cdb795');q(-9,540,160,h,'#8fb5a6');q(-9,532,160,12,'#8a6140');q(92,196,42,42,'#c79c4e');c.fillStyle='#f4efe2';c.beginPath();c.arc(113,217,17,0,7);c.fill();const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.4,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(40,30,20,.18)');c.filter='none';c.fillStyle=g;c.fillRect(0,0,w,h)});
// ---------- gedrucktes Salonplakat: Bild oben, darunter das Zeichen mit kleiner 22. PLB x PLH, Mitte PLY
const PLB=.66,PLH=.80,PLY=2.275,PLZ=HZ[2]-.015;
const plakatTex=()=>malTex('plakat75',990,1200,(c,w,h)=>{c.fillStyle='#6a43cc';c.fillRect(0,0,w,h);c.save();c.translate(0,-28);c.fillStyle='#f2b81c';c.beginPath();c.arc(w/2,470,330,0,7);c.fill();
  // Frau mit Welle im Profil
  c.fillStyle='#f6f1e7';c.beginPath();c.moveTo(470,800);c.bezierCurveTo(480,730,470,690,440,650);c.lineTo(400,652);c.bezierCurveTo(350,655,345,620,352,590);c.lineTo(338,572);c.lineTo(350,552);c.lineTo(334,530);c.bezierCurveTo(300,520,300,508,322,486);c.bezierCurveTo(345,440,335,400,360,350);c.lineTo(620,330);c.lineTo(640,620);c.bezierCurveTo(620,700,640,760,680,800);c.fill();
  c.fillStyle='#3a2170';c.beginPath();c.moveTo(338,400);c.bezierCurveTo(300,250,430,170,560,200);c.bezierCurveTo(740,200,800,380,730,500);c.bezierCurveTo(790,600,740,720,640,700);c.bezierCurveTo(560,690,560,600,520,560);c.bezierCurveTo(470,540,500,450,470,410);c.bezierCurveTo(430,440,380,440,338,400);c.fill();c.strokeStyle='#8f6be0';c.lineWidth=11;c.lineCap='round';for(let i=0;i<4;i++){c.beginPath();c.moveTo(400+i*18,270+i*34);c.bezierCurveTo(520+i*10,200+i*46,690-i*14,300+i*30,640-i*8,470+i*44);c.stroke()}
  c.strokeStyle='#3a2170';c.lineWidth=9;c.beginPath();c.moveTo(356,470);c.quadraticCurveTo(384,488,408,470);c.stroke();c.strokeStyle='#c9553f';c.lineWidth=13;c.beginPath();c.moveTo(352,572);c.lineTo(386,566);c.stroke();
  c.restore();c.strokeStyle='rgba(246,241,231,.75)';c.lineWidth=7;c.strokeRect(15,15,w-30,h-30);for(let i=0;i<2600;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.035)';c.fillRect(zufall(i,2)*w,zufall(i,3)*h,4,3)}});
function plakatBild(b){const g=new T.Group();g.position.set(XL,PLY,PLZ);g.rotation.y=PI/2;b.s.add(g);const f=new T.Mesh(new T.PlaneGeometry(PLB,PLH),new T.MeshStandardMaterial({map:plakatTex(),roughness:.8}));f.position.z=.012;f.receiveShadow=true;g.add(f);const m=marke('die-psyche',{breite:.57,stil:'druck',farbe:'#f6f1e7',pos:[0,-.257,.0128],eltern:g});
  const Q=new W.Bauer(b,5);Q.in([XL,PLY,PLZ],[0,PI/2,0],1,()=>{for(const s of [-1,1]){Q.q(.022,PLH+.032,.022,HOLZ,[s*(PLB/2+.011),-(PLH/2+.016),.011],null,{r:.004});Q.q(PLB+.044,.022,.022,HOLZ,[0,s*(PLH/2+.005)-.011,.011],null,{r:.004})}});b.add(Q.ende());return m}
// ---------- der ganze Raum
// o: spiegel (Platznummer mit echtem Spiegel), sonne, strasse (Häuser gegenüber), dose, zeit, tuer (Öffnung), hauben, korb, laden:false
export function salon(b,o={}){const {spiegel=null,strasse=true,mitDose=true,mitKarton=true,mitKorb=true,sonne=[2.6,3.6,3.4],ziel=[0,1,0],weite=3.2,staerke=2.5,um=.62,plakat=true,schild=true,front=true,auf=.55,stuehle=[0,1],decke=true}=o,R={};b.cam.near=.05;b.umgebung('wohnung',{staerke:um});b.licht({sonne,farbe:'#fff1dc',staerke,umgebung:um,weite,ziel,weich:6,kante:.35,kantenfarbe:'#ffe2c0'});b.aufheller(auf,'#ffeadb');b.look('warm',{farbtreu:.45,bloom:.22});
  const S=new W.Bauer(b,75);S.schatten=false;const br=XR-XL,ti=ZV-ZH;
  S.fl(br,ti,'terrazzo:#e6d8c6',[0,0,0],[-PI/2,0,0]);if(decke)S.fl(br,ti,'wand:#f6efe2',[0,RH,0],[PI/2,0,0]);
  const w=(b0,h,p,r)=>S.fl(b0,h,WAND,p,[0,r,0]);
  // Rückwand mit Durchgang
  w(VH.x0-XL,RH,[(XL+VH.x0)/2,RH/2,ZH],0);w(XR-VH.x1,RH,[(XR+VH.x1)/2,RH/2,ZH],0);w(VH.x1-VH.x0,RH-VH.h,[(VH.x0+VH.x1)/2,(RH+VH.h)/2,ZH],0);
  w(ti,RH,[XL,RH/2,0],PI/2);w(ti,RH,[XR,RH/2,0],-PI/2);
  if(front){const F=FE,Q=TUER;w(F.x0-XL,RH,[(XL+F.x0)/2,RH/2,ZV],PI);w(F.x1-F.x0,F.y0,[(F.x0+F.x1)/2,F.y0/2,ZV],PI);w(F.x1-F.x0,RH-F.y1,[(F.x0+F.x1)/2,(RH+F.y1)/2,ZV],PI);w(Q.x0-F.x1,RH,[(Q.x0+F.x1)/2,RH/2,ZV],PI);w(XR-Q.x1,RH,[(XR+Q.x1)/2,RH/2,ZV],PI);w(Q.x1-Q.x0,RH-Q.h,[(Q.x0+Q.x1)/2,(RH+Q.h)/2,ZV],PI)}
  // Flur hinter dem Vorhang
  S.fl(1.2,2.3,'wand:#6a5648',[(VH.x0+VH.x1)/2,1.1,ZH-.9],[0,0,0]);S.fl(1.2,1,'terrazzo:#8a7a6a',[(VH.x0+VH.x1)/2,.002,ZH-.45],[-PI/2,0,0]);
  b.add(S.ende());
  const C=new W.Bauer(b,76);
  // Kachelsockel und Leisten
  const so=(l,p,r)=>C.in(p,[0,r,0],1,()=>{C.fl(l,.98,KACH,[0,.55,.006]);C.q(l,.045,.030,HOLZ,[0,1.04,.015],null,{r:.008});C.q(l,.09,.022,HOLZ,[0,0,.011],null,{r:.006});C.q(l,.07,.05,WEISS,[0,RH-.07,.025],null,{r:.02})});
  so(VH.x0-XL-.05,[(XL+VH.x0-.05)/2,0,ZH],0);so(XR-VH.x1-.05,[(XR+VH.x1+.05)/2,0,ZH],0);so(ti,[XL,0,0],PI/2);so(ti,[XR,0,0],-PI/2);if(front){so(FE.x0-XL,[(XL+FE.x0)/2,0,ZV],PI);so(XR-TUER.x1-.06,[(XR+TUER.x1+.06)/2,0,ZV],PI);so(TUER.x0-FE.x1-.12,[(TUER.x0+FE.x1)/2,0,ZV],PI)}
  // Rahmen: Durchgang, Fenster, Tür
  for(const x of [VH.x0-.03,VH.x1+.03])C.q(.07,VH.h+.05,.08,HOLZ,[x,0,ZH+.03],null,{r:.01});C.q(VH.x1-VH.x0+.13,.07,.09,HOLZ,[(VH.x0+VH.x1)/2,VH.h+.03,ZH+.035],null,{r:.01});C.stab([VH.x0-.0,VH.h+.0,ZH+.075],[VH.x1+.0,VH.h+.0,ZH+.075],.011,'gold:#b08a48');
  if(front){const TE='seide:#1f6f72';const F=FE,cx=(F.x0+F.x1)/2,fw=F.x1-F.x0;for(const x of [F.x0-.02,F.x1+.02])C.q(.08,F.y1-F.y0+.10,.16,TE,[x,F.y0-.05,ZV+.05],null,{r:.012});for(const y of [F.y0-.08,F.y1])C.q(fw+.12,.08,.16,TE,[cx,y,ZV+.05],null,{r:.012});C.q(fw+.10,.03,.26,HOLZ,[cx,F.y0-.03,ZV-.10],null,{r:.01});
    for(const x of [TUER.x0-.035,TUER.x1+.035])C.q(.07,TUER.h+.06,.16,TE,[x,0,ZV+.05],null,{r:.012});C.q(TUER.x1-TUER.x0+.14,.07,.16,TE,[(TUER.x0+TUER.x1)/2,TUER.h,ZV+.05],null,{r:.012});C.q(TUER.x1-TUER.x0,.014,.18,'metall:#a9a49a',[(TUER.x0+TUER.x1)/2,0,ZV+.05]);
    W.topfpflanze(C,{pos:[FE.x0+.20,FE.y0,ZV-.12],art:'blueten',topf:'porzellan:#e9e2d0',s:.55});
    // Glocke an der Tür
    C.dreh([[0,.05],[.012,.05],[.02,.03],[.032,0],[.030,0],[.018,.028],[0,.044]],'gold:#d0a14a',[TUER.x0+.18,TUER.h-.10,ZV-.05]);C.rohr([[TUER.x0+.18,TUER.h-.05,ZV-.05],[TUER.x0+.18,TUER.h+.015,ZV-.05],[TUER.x0+.18,TUER.h+.03,ZV]],.004,'gold:#b08a48')}
  // Theke
  {const t=TK,cx=(t.x0+t.x1)/2,cz=(t.z0+t.z1)/2,l=t.z1-t.z0,d=t.x1-t.x0;C.q(d-.06,t.h-.04,l-.06,'holz:#7a4f31',[cx,0,cz],null,{r:.01});const n=16;for(let i=0;i<n;i++)C.q(.022,t.h-.16,l/n-.022,'holz:#a5734a',[t.x0+.020,.09,t.z0+(i+.5)*l/n],null,{r:.008});C.q(d+.04,.045,l+.06,'marmor:#f1ece2',[cx,t.h-.045,cz],null,{r:.012});C.kontakt(d+.3,l+.3,[cx,.003,cz]);
    // Kasse
    C.in(KASSE,[0,-PI/2,0],1,()=>{C.q(.32,.11,.36,'seide:#d9574a',[0,0,0],null,{r:.02});C.q(.29,.055,.012,'seide:#b8402f',[0,.025,.180],null,{r:.005});C.kug(.010,CHR,[0,.055,.190]);C.in([0,.10,-.02],[-.50,0,0],1,()=>{C.q(.28,.025,.20,'seide:#c94a3c',[0,0,.04],null,{r:.01});for(let i=0;i<4;i++)for(let j=0;j<3;j++)C.zyl(.0115,.012,'porzellan:#f7f1e3',[-.09+i*.045,.025,-.02+j*.050],null,{seg:14});C.zyl(.0115,.012,'porzellan:#2b2d33',[.095,.025,.03],null,{seg:14})});C.q(.20,.13,.05,'seide:#d9574a',[0,.15,-.14],null,{r:.015});C.q(.16,.07,.004,'seide:#2a332f',[0,.185,-.113])});
    // Regal hinter der Theke mit Flaschen und Tüchern
    for(const y of [1.25,1.62,1.99])C.q(.20,.028,1.5,HOLZ,[XR-.12,y,1.0],null,{r:.006});const fl=['#e8a08a','#8fc7bd','#f0d27a','#c9a7d8','#f3efe4','#7fb0d0'];for(let j=0;j<3;j++)for(let i=0;i<9;i++){const z=.36+i*.16,y=1.278+j*.37,c=fl[(i*2+j*3)%6],k=(i+j)%3;if(j===1&&i>5){C.polster(.17,.07,.13,'pluesch:#f2ece0',[XR-.12,y,z],null,{r:.03});C.polster(.17,.06,.13,'pluesch:#e9c7b4',[XR-.12,y+.065,z],null,{r:.03});continue}C.dreh(k===0?[[0,0],[.036,0],[.038,.006],[.038,.15],[.030,.17],[.014,.178],[.014,.20],[.020,.202],[.020,.225],[0,.226]]:k===1?[[0,0],[.045,0],[.047,.01],[.047,.075],[.049,.077],[.049,.10],[0,.102]]:[[0,0],[.030,0],[.032,.01],[.028,.19],[.012,.205],[.012,.24],[0,.241]],'plast:'+c,[XR-.12,y,z],null,{seg:24})}}
  // Spiegelplätze: Rahmen, Ablage, Flaschen, Lampen
  SP.forEach((x,i)=>{const h=SPY[1]-SPY[0];for(const s of [-1,1])C.q(.055,h+.11,.05,'gold:#c79c4e',[x+s*(SPW+.027),SPY[0]-.055,ZH+.030],null,{r:.014});for(const y of [SPY[0]-.055,SPY[1]])C.q(SPW*2+.05,.055,.05,'gold:#c79c4e',[x,y,ZH+.030],null,{r:.014});for(const s of [-1,1])for(let k=0;k<4;k++)C.kug(.026,'leucht:#fff0d2',[x+s*(SPW+.027),SPY[0]+.12+k*.30,ZH+.072],{seg:18,ringe:12});
    C.q(1.02,.040,.30,'marmor:#f1ece2',[x,.845,ZH+.15],null,{r:.01});C.q(.98,.14,.26,HOLZ,[x,.70,ZH+.13],null,{r:.01});C.kug(.012,CHR,[x,.77,ZH+.268]);
    const f=['#8fc7bd','#e8a08a','#f3efe4'];for(let k=0;k<3;k++)C.dreh([[0,0],[.026,0],[.027,.006],[.027,.12-.02*k],[.012,.14-.02*k],[.012,.165-.02*k],[0,.166-.02*k]],'plast:'+f[(k+i)%3],[x-.44+k*.068,.885,ZH+.085+.03*(k%2)],null,{seg:22})});
  // Haubenreihe
  HZ.forEach((z,i)=>{sessel(C,[HX,0,z],PI/2);C.rohr([[HX-.20,1.43,z],[HX-.36,1.50,z],[XL+.05,1.50,z]],.020,CHR,{seg:20});C.zyl(.05,.03,CHR,[XL+.02,1.50,z],[0,0,-PI/2])});
  C.q(.012,1.30,.012,CHR,[XL+.02,.2,HZ[1]+.45]);
  // Wanduhr 10:20 neben der Tür
  W.uhr(C,{pos:[.95,2.16,ZV-.012],rot:PI,r:.165,rahmen:'gold:#b98a3c',zeit:10+20/60,tempo:0});
  // kleine Dinge: Lampen, Teppich, Pflanze
  if(decke)for(const [x,z] of [[-1.0,.6],[1.2,.2],[1.5,-2.0]])W.haengelampe(C,{pos:[x,RH,z],l:.42,farbe:'seide:#1f6f72'});
  W.topfpflanze(C,{pos:[3.05,0,2.75],art:'gummibaum',topf:'porzellan:#e0b8a0',s:1.15});
  b.add(C.ende());C.ticks.forEach(f=>f(0));
  if(plakat)R.plakat=plakatBild(b);
  {const vh=tuerVorhang(b);R.vorhang=(u,t)=>{vh(u,t);R.spiegel?.setze({t:0,rand:0,rinn:0})}}
  // Hauben
  R.hauben=HZ.map((z,i)=>{const h=haube(b,{uhr:i===2,farbe:['#efe9dc','#efe9dc','#efe9dc'][i]});h.position.set(HX+.035,1.225,z);h.rotation.y=PI/2;h.klapp(i===1?.75:0);return h});
  // Stühle vor den Spiegeln
  R.stuehle=SP.map((x,i)=>{if(!stuehle.includes(i))return null;const s=friseurstuhl(b);s.position.set(x,0,-2.12);s.dreh(PI);return s});
  // Spiegelflächen
  R.glas=SP.map((x,i)=>{if(i===spiegel){const g=new T.PlaneGeometry(SPW*2,SPY[1]-SPY[0]);const s=spiegelglas(b,{geo:g,mitte:[x,(SPY[0]+SPY[1])/2],halb:[SPW,(SPY[1]-SPY[0])/2],z:ZH+.034});s.mesh.position.set(x,(SPY[0]+SPY[1])/2,ZH+.034);s.u.uAlt.value=0;s.setze({t:0,rand:0,rinn:0});R.spiegel=s;return s.mesh}const m=new T.Mesh(new T.PlaneGeometry(SPW*2,SPY[1]-SPY[0]),new T.MeshBasicMaterial({map:spiegelbild(),color:'#d8d6cf'}));m.position.set(x,(SPY[0]+SPY[1])/2,ZH+.034);b.add(m);return m});
  // Glastür (Angel rechts vom Eintretenden bei x1), Schaufensterscheibe
  const gl=b.glas('#dcecef',{deck:.05,rau:.04,spiegel:.8});
  if(front){const sch=new T.Mesh(new T.PlaneGeometry(FE.x1-FE.x0,FE.y1-FE.y0),gl);sch.position.set((FE.x0+FE.x1)/2,(FE.y0+FE.y1)/2,ZV+.03);b.add(sch);R.scheibe=sch;
    const t=new T.Group();t.position.set(TUER.x1,0,ZV+.03);b.add(t);const B=new W.Bauer(b,41),TE='seide:#1f6f72',tw=TUER.x1-TUER.x0;for(const x of [-.045,-tw+.045])B.q(.085,TUER.h-.02,.045,TE,[x,.012,0],null,{r:.01});B.q(tw-.17,.24,.045,TE,[-tw/2,.012,0],null,{r:.01});B.q(tw-.17,.10,.045,TE,[-tw/2,TUER.h-.11,0],null,{r:.01});for(const z of [-.045,.045])B.rohr([[-tw+.05,.92,z*.4],[-tw+.05,.94,z],[-tw+.05,1.26,z],[-tw+.05,1.28,z*.4]],.011,'gold:#c79c4e',{seg:20});t.add(B.ende());const g=new T.Mesh(new T.PlaneGeometry(tw-.17,TUER.h-.35),gl);g.position.set(-tw/2,.25+(TUER.h-.35)/2,0);t.add(g);R.tuer=a=>{t.rotation.y=a};R.tuerGr=t;
    if(schild){R.schild=marke('die-psyche',{breite:.50,stil:'emaille',pos:[-tw/2,1.30,.010],eltern:t});const k=new T.Mesh(new T.CylinderGeometry(.002,.002,.32,6),b.mat('#6a665e'));k.position.set(-tw/2,1.60,.012);t.add(k)}}
  if(strasse){const A=new W.Bauer(b,43);A.schatten=false;A.boden(26,4.6,'gehweg:#cfc6b6',[0,-.02,ZV+2.35]);A.boden(30,7,'asphalt:#6d6e74',[0,-.10,ZV+8.1]);A.boden(30,2.2,'gehweg:#cfc6b6',[0,-.02,ZV+12.6]);const H=(x,k)=>A.fern(Q=>W.haus(Q,{pos:[x,0,ZV+16.2],rot:PI,eg:3.3,hs:2.85,nr:' ',schilder:false,tiefe:5,...k}));H(-6.8,{b:6.4,stock:2,art:'altbau',farbe:'#e6b99a',laden:1,laeden:true,blumen:true,dachfarbe:'#9c4f3a'});H(-.3,{b:6.4,stock:2,art:'altbau',farbe:'#f1dda8',laden:0,laeden:true,blumen:true,dachfarbe:'#8f4a38'});H(6.2,{b:6.4,stock:2,art:'altbau',farbe:'#bcd0d6',laden:3,blumen:true,dachfarbe:'#9c4f3a'});b.add(A.ende())}
  b.himmel('#6fb1e6','#f3e6d2',{nebel:0,wolken:.35,umgebung:'wohnung'});b.umgebung('wohnung',{staerke:um});
  if(mitKorb){const k=D.korb(b);k.position.set(...KORB);R.korb=k}
  if(mitDose){R.dose=D.dose(b);R.dose.position.set(...DOSE);R.dose.rotation.y=-PI/2}
  if(mitKarton){const k=W.karton(b,{b:.46,h:.29,t:.32});k.position.set(...KARTON);k.rotation.y=PI;b.add(k);k.updateMatrixWorld(true);R.karton=k;R.kartonMarke=marke('die-psyche',{breite:.37,stil:'schablone',farbe:'#2a2320',pos:[-.0,.165,.1615],eltern:k})}
  return R}
// ---------- Fassade für die Straßenbilder: Holzladen, Ziegel darüber, Hausecke bei x=-3.7
export function fassade(b){const S=new W.Bauer(b,51),z=ZV+.13,TE='seide:#1f6f72',ZI='ziegel:#c9785a';const F=FE,Q=TUER,XE=-3.75,X2=5.2;
  const pl=(x0,x1,y0,y1,m)=>S.fl(x1-x0,y1-y0,m,[(x0+x1)/2,(y0+y1)/2,z]);pl(XE,F.x0-.06,0,3.05,ZI);pl(F.x0-.06,F.x1+.06,0,F.y0-.08,TE);pl(F.x1+.06,Q.x0-.07,0,3.05,TE);pl(Q.x1+.07,X2,0,3.05,ZI);pl(F.x0-.06,Q.x1+.07,F.y1+.08,3.05,TE);pl(XE,X2,3.05,6.4,ZI);
  // Felder unter dem Fenster, Gesims, Ecksteine
  for(let i=0;i<4;i++)S.q(.70,.26,.02,'seide:#2b8286',[F.x0+.42+i*.82,.10,z+.01],null,{r:.01});S.q(Q.x1-F.x0+.35,.16,.20,'seide:#185659',[(F.x0+Q.x1)/2,2.92,z+.08],null,{r:.03});S.q(9,.10,.12,'stein:#d9ccb0',[.7,0,z+.05],null,{r:.01});for(let i=0;i<13;i++)S.q(i%2?.30:.44,.24,.05,'stein:#e3d6bb',[XE+(i%2?.15:.22),i*.245,z+.018],null,{r:.012});
  // Seitenwand um die Ecke
  S.fl(9,6.4,ZI,[XE,3.2,z-4.5],[0,-PI/2,0]);
  // Markise
  const n=18,wB=Q.x1-F.x0+.5;for(let i=0;i<n;i++)S.in([F.x0-.18+(i+.5)*wB/n,2.86,z+.06],[.52,0,0],1,()=>{S.q(wB/n+.001,.012,.95,i%2?'stoff:#f4ead6':'stoff:#e0a23a',[0,0,.47]);S.q(wB/n-.004,.11,.010,i%2?'stoff:#f4ead6':'stoff:#e0a23a',[0,-.10,.94],[-.52,0,0])});
  S.boden(30,5,'gehweg:#cfc6b6',[0,-.012,z+2.4]);S.boden(12,30,'gehweg:#c5bcab',[-9.8,-.018,z-14]);S.q(30,.10,.16,'stein:#cfc4ae',[0,-.10,z+4.9]);
  W.blumenkasten?.(S,{pos:[-3.05,0,z+.32]});b.add(S.ende());
  const A=new W.Bauer(b,53);A.schatten=false;const H=(p,r,k)=>A.fern(q=>W.haus(q,{pos:p,rot:r,eg:3.3,hs:2.85,nr:' ',schilder:false,tiefe:5,...k}));H([-12.2,0,z-1.5],PI/2,{b:7,stock:2,art:'altbau',farbe:'#f1dda8',laden:1,laeden:true,blumen:true,dachfarbe:'#9c4f3a'});H([-12.2,0,z-9],PI/2,{b:7,stock:2,art:'altbau',farbe:'#d9a69a',laden:2,laeden:true,dachfarbe:'#8f4a38'});H([-8,0,z-19],0,{b:9,stock:2,art:'altbau',farbe:'#bcd0d6',laden:0,laeden:true,dachfarbe:'#9c4f3a'});b.add(A.ende())}
