// Figuren des Films: Herr Bock, Mia, Herr Krause, Oma Else, Tom und vier Jugendliche, vier Mitschüler, drei Ladenbesitzer. Dazu Puffs, Creolen, Plüsch-Ohrenschützer, Schürze, Glut, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE} from '/engine/haare.js';
import {shirtMarke} from '../../engine/marke.js';
import {schuerze,mitGlut,glut,KI} from './schuerze.js';
export {Mensch,glut};
const PI=Math.PI,{sin,cos,abs,exp,sqrt}=Math,G=registriereGesicht;
G('Bock72',{'eyes/eye-scale':.08,'head/head-rectangular':.42,'head/head-oval':.18,'head/head-scale-horiz':-.10,'nose/nose-scale-vert':.42,'nose/nose-hump':.46,'nose/nose-scale-depth':.35,'nose/nose-scale-horiz':-.02,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.14,'cheek/cheek-bones':.60,'cheek/cheek-volume':-.10,'chin/chin-prominent':.30,'chin/chin-width':.10,'ears/ear-scale':.10,'eyebrows/eyebrows-angle':.22});
G('Mia72',{'eyes/eye-scale':.16,'head/head-oval':.44,'head/head-round':.16,'nose/nose-scale-vert':-.10,'nose/nose-scale-horiz':.18,'nose/nose-volume':.10,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.32,'mouth/mouth-lowerlip-volume':.34,'mouth/mouth-upperlip-volume':.24,'mouth/mouth-dimples':.5,'cheek/cheek-bones':.52,'cheek/cheek-volume':.16,'chin/chin-width':-.14});
G('Krause72',{'eyes/eye-scale':.06,'head/head-round':.46,'head/head-square':.16,'head/head-fat':.26,'nose/nose-scale-vert':.08,'nose/nose-point':-.16,'nose/nose-volume':.26,'nose/nose-scale-horiz':.12,'mouth/mouth-scale-horiz':-.04,'mouth/mouth-lowerlip-volume':.12,'cheek/cheek-volume':.42,'chin/chin-width':.10,'chin/chin-prominent':-.10,'eyebrows/eyebrows-angle':-.10});
G('Else72',{'eyes/eye-scale':.10,'head/head-round':.80,'head/head-fat':.34,'nose/nose-scale-vert':-.12,'nose/nose-point':.26,'nose/nose-volume':.22,'mouth/mouth-angles':.36,'mouth/mouth-scale-horiz':.10,'mouth/mouth-laugh-lines':.4,'cheek/cheek-bones':.40,'cheek/cheek-volume':.66,'chin/chin-width':-.06});
G('Tom72',{'eyes/eye-scale':.08,'head/head-square':.18,'head/head-round':.34,'nose/nose-scale-vert':-.06,'nose/nose-scale-horiz':.10,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.22,'cheek/cheek-bones':.46,'cheek/cheek-volume':.12,'chin/chin-width':.08,'chin/chin-prominent':.12});
G('Nele72',{'eyes/eye-scale':.12,'head/head-round':.52,'nose/nose-point':.36,'nose/nose-scale-vert':-.18,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.20,'cheek/cheek-volume':.34,'chin/chin-width':-.18});
G('Jan72',{'eyes/eye-scale':.06,'head/head-oval':.60,'nose/nose-scale-vert':.24,'nose/nose-greek':.2,'mouth/mouth-scale-horiz':.16,'ears/ear-scale':.24,'cheek/cheek-bones':.20,'chin/chin-prominent':.10});
G('Aylin72',{'eyes/eye-scale':.14,'head/head-oval':.40,'head/head-square':.10,'nose/nose-hump':.18,'nose/nose-scale-horiz':-.08,'mouth/mouth-scale-horiz':.14,'mouth/mouth-lowerlip-volume':.24,'mouth/mouth-angles':.14,'cheek/cheek-bones':.54,'chin/chin-width':-.06});
G('Sami72',{'eyes/eye-scale':.10,'head/head-rectangular':.20,'head/head-round':.20,'nose/nose-scale-horiz':.16,'nose/nose-volume':.12,'mouth/mouth-scale-horiz':.28,'mouth/mouth-angles':.26,'mouth/mouth-lowerlip-volume':.26,'cheek/cheek-bones':.34,'chin/chin-width':.04});
G('KA72',{'eyes/eye-scale':.10,'head/head-round':.4,'nose/nose-point':.2,'mouth/mouth-angles':.16,'cheek/cheek-volume':.24});
G('KB72',{'eyes/eye-scale':.06,'head/head-square':.3,'nose/nose-scale-vert':.14,'mouth/mouth-angles':.10,'chin/chin-width':.10});
G('KC72',{'eyes/eye-scale':.12,'head/head-oval':.5,'nose/nose-scale-horiz':.14,'mouth/mouth-angles':.2,'cheek/cheek-bones':.4});
G('KD72',{'eyes/eye-scale':.08,'head/head-rectangular':.3,'nose/nose-greek':.3,'mouth/mouth-angles':.14});
G('LA72',{'head/head-round':.6,'head/head-fat':.4,'nose/nose-volume':.4,'mouth/mouth-scale-horiz':.3,'mouth/mouth-angles':.2,'cheek/cheek-volume':.4});
G('LB72',{'head/head-oval':.5,'nose/nose-scale-vert':.3,'mouth/mouth-scale-horiz':.3,'mouth/mouth-angles':.2,'cheek/cheek-bones':.6});
G('LC72',{'head/head-square':.4,'nose/nose-hump':.3,'mouth/mouth-scale-horiz':.3,'mouth/mouth-angles':.2,'chin/chin-prominent':.3});
// ---------- Zwei hohe runde Puffs aus schwarzen Naturlocken, Haar straff gescheitelt
const PX=[.071,.092,-.030];
if(!STILE.puffs72){const F=STILE.schwaenzchen;STILE.puffs72={...F,mat:{glanz:1.25,kringel:1},extra(K,m,H){const nr=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zf=zufall;
  for(const s of [1,-1]){const kn=[s*PX[0],PX[1],PX[2]];for(let j=0;j<1050;j++){const i=j+(s>0?0:5000),u=zf(i,91)*2-1,w=zf(i,92)*6.283,q=sqrt(Math.max(0,1-u*u)),o=nr([q*cos(w),u,q*sin(w)]),t=1-zf(i,93)*zf(i,94),b0=nr(kr(o,[.31,.2,.93])),c0=kr(o,b0),x=zf(i,95)*6.283;let d=nr(b0.map((v,k)=>v*cos(x)+c0[k]*sin(x)+o[k]*(zf(i,96)-.4)*.9));const od=o[0]*d[0]+o[1]*d[1]+o[2]*d[2],nn=nr(o.map((v,k)=>v+d[k]*-od)),g=.0140*(.75+.5*zf(i,98)),c=kn.map((v,k)=>v+o[k]*.040*t);K.band([-.5,0,.5].map(k=>c.map((v,e)=>v+d[e]*g*k)),[nn,nn,nn],()=>g,zf(i,99)>.4?5:6,{id:zf(i,97),lage:.1+.9*t,ao0:.3,rund:.45,rolle:(zf(i,90)-.5)*1.5,einzel:1,tw:.5})}}},nach:undefined,hut:'puffs72'}}
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o={})=>{const {zeichen,...r}=o,m=new Mensch({...g,...r});(o.eltern||b).add(m);return m};
// Gesichtshautpunkte in Kopfkoordinaten
const kpf=m=>{const R=m.gesicht.geometry.attributes.ruhe.array,A=m.form.fein,k=m._r('kopf'),L=[];for(let v=0;v<R.length/3;v++)L.push([A[v*3]-k.x,A[v*3+1]-k.y,A[v*3+2]-k.z,R[v*3],R[v*3+1],R[v*3+2]]);return L};
function creolen(m){const L=kpf(m),mat=new T.MeshStandardMaterial({color:'#d9dde2',roughness:.25,metalness:.75});m.ringe=[1,-1].map(s=>{let q=null,bd=1e9;for(const p of L){if(p[3]*s<.62)continue;const d=(p[4]-6.86)**2*3+(p[5]+.02)**2*.6-.35*p[3]*s;if(d<bd){bd=d;q=p}}const g=new T.Group();g.position.set(q[0]+s*.002,q[1],q[2]);const r=new T.Mesh(new T.TorusGeometry(.0175,.0016,10,44),mat);r.position.y=-.0165;r.rotation.y=.35*s;r.castShadow=true;const p=new T.Group();p.add(r);g.add(p);m.k.kopf.add(g);g.r=p;return g});return m}
export const schaukel=(m,t,a=.1)=>m.ringe?.forEach((g,i)=>{g.r.rotation.x=a*sin(t*7+i);g.r.rotation.z=a*.6*sin(t*5.3+i*2)});
// kleine Lücke zwischen den oberen Schneidezähnen
function luecke(m){m.zaehne?.traverse?.(q=>{if(!q.isMesh)return;const a=q.material.onBeforeCompile,mt=q.material=q.material.clone();mt.onBeforeCompile=(s,r)=>{a?.call(mt,s,r);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','if(vZa.x>.5&&vZa.z>.5&&abs(vRu.x)<.0075&&vRu.z>1.2)discard;\n#include <color_fragment>')};mt.customProgramCacheKey=()=>'luecke72'});return m}
// ---------- Plüsch-Ohrenschützer: geschlossener Ballen mit kurzen anliegenden Härchen, breiter Bügel über den Kopf
let PG=null;const pluesch=()=>{if(PG)return PG;const g=new T.IcosahedronGeometry(1,5),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.035*sin(v.x*9+v.y*7)*cos(v.z*8)+.02*sin(v.y*17+v.z*13);v.multiplyScalar(n);p.setXYZ(i,v.x*.56,v.y,v.z)}g.computeVertexNormals();
  const N=2600,h=new T.BufferGeometry(),P=[],Q=[],C=[];for(let i=0;i<N;i++){const u=1-2*(i+.5)/N,w=i*2.39996,q=sqrt(1-u*u),n=V(q*cos(w)*.56,u,q*sin(w)),no=V(q*cos(w)/.56,u,q*sin(w)).normalize(),a=V(zufall(i,3)-.5,zufall(i,4)-.75,zufall(i,5)-.5).normalize(),d=a.addScaledVector(no,-a.dot(no)).normalize(),s=d.clone().cross(no),L=.13+.07*zufall(i,6),b=.013,c=.94+.10*zufall(i,7);const A=n.clone().multiplyScalar(.985),E=n.clone().addScaledVector(no,.055).addScaledVector(d,L);for(const [x,f] of [[A.clone().addScaledVector(s,b),.72],[A.clone().addScaledVector(s,-b),.72],[E,1.06]]){P.push(x.x,x.y,x.z);Q.push(no.x,no.y,no.z);C.push(c*f,c*f,c*f)}}
  h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('normal',new T.Float32BufferAttribute(Q,3));h.setAttribute('color',new T.Float32BufferAttribute(C,3));return PG=[g,h]};
export function ohrBau(farbe,buegel=farbe){const g=new T.Group(),[a,h]=pluesch(),f=new T.Color(farbe),m1=new T.MeshStandardMaterial({color:f.clone().multiplyScalar(.86),roughness:1}),m2=new T.MeshStandardMaterial({color:f,roughness:1,vertexColors:true,side:T.DoubleSide});
  g.ball=[1,-1].map(s=>{const p=new T.Group();for(const [q,m] of [[a,m1],[h,m2]]){const x=new T.Mesh(q,m);x.castShadow=x.receiveShadow=true;p.add(x)}p.scale.setScalar(.061);g.add(p);return p});
  g.baue=(ox,oy,oz,top)=>{const Q=[];for(let i=0;i<=28;i++){const w=PI*i/28;Q.push(V(cos(w)*(ox+.012),oy+.02+(top-oy-.02)*Math.pow(sin(w),.86),oz+.004*sin(w)))}const c=new T.CatmullRomCurve3(Q),sh=new T.Shape();sh.absellipse(0,0,.0038,.0115,0,PI*2);const e=new T.ExtrudeGeometry(sh,{steps:60,extrudePath:c,curveSegments:8,bevelEnabled:false}),x=new T.Mesh(e,new T.MeshStandardMaterial({color:new T.Color(buegel).multiplyScalar(.8),roughness:.75}));x.castShadow=x.receiveShadow=true;g.add(x);g.ball.forEach((p,i)=>p.position.set((i?-1:1)*(ox+.020),oy,oz))};return g}
export function ohrenschuetzer(m,farbe){const L=kpf(m);let mx=0;for(const p of L)if(p[4]>6.8&&p[4]<7.6&&p[5]<.45)mx=Math.max(mx,abs(p[0]));let oy=0,oz=0,k=0,top=0;for(const p of L){if(p[4]>6.8&&p[4]<7.6&&p[5]<.45&&abs(p[0])>mx*.93){oy+=p[1];oz+=p[2];k++}if(abs(p[2])<.03)top=Math.max(top,p[1])}oy/=k;oz/=k;const g=ohrBau(farbe),ha=m._ohrHaar||.022;g.baue(mx-.004,oy,oz+.006,top+ha);m.k.kopf.add(g);m.ohr=g;g.lage={mx,oy,oz,top:top+ha};return g}
// ---------- Farben der Bande (Jacke, Ohrenschützer)
export const OHR={mia:'#ff3f97',tom:'#39c04a',nele:'#8d4fd6',jan:'#ffd23a',aylin:'#ffffff',sami:'#ff6a2a'};
export const GELB='#f5b91a';
const jac=(f,sh='#f4f2ea',x={})=>[TT('tshirt',sh),TT('jacke',f,{gewebe:'baumwolle',...x})];
export const mia=(b,o={})=>{const m=luecke(creolen(neu(b,{gesicht:'Mia72',frau:true,alter:16,groesse:1.63,gewicht:.26,muskel:.34,haut:'#7d5138',herkunft:[.1,0,.9],haar:'puffs72',haarfarbe:'#120d0c',brauenfarbe:'#150f0d',brauen:4,auge:'#3a2113',lippenfarbe:'#9a5148',teile:[TT('sneaker','#c8282e'),TT('jeans','#8fb2d4'),...jac(GELB)]},o)));m._ohrHaar=.016;m.nam='mia';return saum(m)};
export const tom=(b,o={})=>{const m=neu(b,{gesicht:'Tom72',alter:16,groesse:1.72,gewicht:.28,muskel:.40,haut:'#dcb08c',herkunft:[.1,.9,0],haar:'undercut',haarfarbe:'#0f0d0e',brauenfarbe:'#141011',brauen:9,auge:'#33200f',teile:[TT('sneaker','#eeece6'),TT('jeans','#2c3a56'),...jac('#2463c4')]},o);m.nam='tom';return saum(m)};
export const nele=(b,o={})=>{const m=neu(b,{gesicht:'Nele72',frau:true,alter:15,groesse:1.58,gewicht:.36,haut:'#ecc3ab',herkunft:[1,0,0],sommersprossen:.7,haar:'schulter',haarfarbe:'#b5542a',brauenfarbe:'#8f4a28',auge:'#5b8a72',lippenfarbe:'#c4746a',hut:{form:'muetze',farbe:'#2c4a78',bommel:true},teile:[TT('sneaker','#f0ede4'),TT('jeans','#4a4f63'),...jac('#ef7420')]},o);m.nam='nele';return saum(m)};
export const jan=(b,o={})=>{const m=neu(b,{gesicht:'Jan72',alter:15,groesse:1.77,gewicht:.18,muskel:.3,haut:'#e9bfa2',herkunft:[1,0,0],haar:'strubbel',haarfarbe:'#cda565',brauenfarbe:'#a07c46',auge:'#5d86a6',teile:[TT('sneaker','#3a3d44'),TT('jeans','#5d7697'),...jac('#15a39c')]},o);m.nam='jan';return saum(m)};
export const aylin=(b,o={})=>{const m=neu(b,{gesicht:'Aylin72',frau:true,alter:16,groesse:1.66,gewicht:.32,haut:'#d2a07c',herkunft:[.8,.2,0],haar:'lang',haarfarbe:'#2a1812',brauenfarbe:'#22140f',auge:'#4a2f1a',lippenfarbe:'#b2605a',teile:[TT('sneaker','#eeece6'),TT('jeans','#23293a'),...jac('#cf2b34')]},o);m.nam='aylin';return saum(m)};
export const sami=(b,o={})=>{const m=neu(b,{gesicht:'Sami72',alter:15,groesse:1.68,gewicht:.40,haut:'#a5724e',herkunft:[.4,.1,.5],haar:'locken',haarfarbe:'#22150f',brauenfarbe:'#1d120d',auge:'#4b2d18',teile:[TT('sneaker','#c98a2b'),TT('jeans','#3a5078'),...jac('#eceae4','#3f6fb0')]},o);m.nam='sami';return saum(m)};
export const BANDE=[mia,tom,nele,jan,aylin,sami];
export const mitschueler=(b,i,o={})=>neu(b,[{gesicht:'KA72',frau:true,alter:15,groesse:1.60,gewicht:.3,haut:'#e6b797',haar:'zopf',haarfarbe:'#6e4526',auge:'#4d6a80',teile:[TT('sneaker','#eee'),TT('jeans','#4d6288'),TT('pullover','#9a7cc0',{gewebe:'strick'})]},{gesicht:'KB72',alter:16,groesse:1.74,gewicht:.44,haut:'#e2b08e',haar:'pilz',haarfarbe:'#4a2f1c',auge:'#5a4a38',teile:[TT('sneaker','#444'),TT('jeans','#2f3d58'),TT('hoodie','#5f8f5a')]},{gesicht:'KC72',frau:true,alter:15,groesse:1.64,gewicht:.34,haut:'#5f3c29',herkunft:[0,0,1],haar:'afro',haarlaenge:.5,haarfarbe:'#17100e',auge:'#2f1c12',teile:[TT('sneaker','#eee'),TT('jeans','#6b7fa0'),TT('pullover','#e2657a',{gewebe:'strick'})]},{gesicht:'KD72',alter:15,groesse:1.70,gewicht:.24,haut:'#cf9d76',haar:'strubbel',haarfarbe:'#1a1311',auge:'#3a2416',teile:[TT('sneaker','#eee'),TT('jeans','#39435a'),TT('hoodie','#c9b48a')]}][i],o);
const BOCK={gesicht:'Bock72',alter:55,groesse:1.86,gewicht:.24,muskel:.42,haut:'#dba783',herkunft:[1,0,0],haar:'rueck',haarfarbe:'#c3c5c8',graue:.25,ansatz:{stirn:-.04,ecken:.02},brauenfarbe:'#4a4440',brauen:10,auge:'#3f7fb8',bart:'zwirbel',bartfarbe:'#2b211d',teile:[TT('halbschuh','#17171a'),TT('stoffhose','#22304f'),TT('hemdarbeit','#f3f2ee',{rein:true})]};
export const bock=(b,o={})=>{const {zeichen=true}=o,m=neu(b,BOCK,o);schuerze(b,m,{farbe:'#1f5a38',lang:.60,latz:.160,oben:1.30,ab:.004});if(zeichen){const [x,y]=m.ur[KI('oa_l')],f=y/1.44;shirtMarke(m,m.teile.schuerze,'ali-clips',{breite:.275,stil:'druck',farbe:'#f6f1e2',hoch:1.18*f-(y-.105*x/.19)})}m.nam='bock';return m};
const KRAUSE={gesicht:'Krause72',alter:45,groesse:1.77,gewicht:.60,bauch:.40,haut:'#e6b99c',herkunft:[1,0,0],sommersprossen:.55,haar:'scheitel',haarfarbe:'#8a6036',brauenfarbe:'#75502c',brauen:8,auge:'#5f8f52',teile:[TT('halbschuh','#3b2b22'),TT('stoffhose','#6f747c'),TT('hemdzu','#a9cbe6',{rein:true}),TT('krawatte','#7a1f2b',{gewebe:'strick'}),TT('sakko','#5f7489',{gewebe:'cord'})]};
export const krause=(b,o={})=>{const m=neu(b,{...KRAUSE,brille:{form:'eckig',farbe:'#26221f'}},o);m.nam='krause';return m};
export const else_=(b,o={})=>{const m=neu(b,{gesicht:'Else72',frau:true,alter:80,groesse:1.53,gewicht:.74,bauch:.35,haut:'#ecbfa9',herkunft:[1,0,0],haar:'dutttief',haarfarbe:'#f1efea',graue:.6,brauenfarbe:'#cfc8be',auge:'#6a8f9f',lippenfarbe:'#c27370',teile:[TT('halbschuh','#4a3a44'),TT('stoffhose','#5d5068'),TT('pullover','#e9dfd0'),TT('mantel','#7b4aa6',{gewebe:'wolle'})]},o);m.nam='else';return m};
export const haendler=(b,i,o={})=>{const m=neu(b,[{gesicht:'LA72',alter:50,groesse:1.74,gewicht:.85,bauch:.5,haut:'#e4b394',haar:'kranz',haarfarbe:'#6b4a30',bart:'voll',bartfarbe:'#6b4a30',auge:'#4a5a6a'},{gesicht:'LB72',frau:true,alter:58,groesse:1.68,gewicht:.36,haut:'#e9bfa6',haar:'dutttief',haarfarbe:'#a8a5a0',auge:'#5a7a6a',lippenfarbe:'#b0504c'},{gesicht:'LC72',alter:44,groesse:1.82,gewicht:.5,haut:'#8a5c40',haar:'kurz',haarfarbe:'#17110f',bart:'schnauz',bartfarbe:'#17110f',auge:'#2f1c12'}][i],{teile:[TT('halbschuh','#2a211c'),TT('stoffhose','#3a4050'),TT('hemdzu',['#cfe0ee','#e8d8b0','#efece4'][i],{rein:true})],...o});schuerze(b,m,{farbe:['#a8322c','#2f5d8a','#7a4a20'][i],lang:.60,latz:.155,oben:1.28,ab:.004});return m};
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'72',{r,rot:.05,blinz:.6,unruhe:.25,...o});
R('ruhig',{browInnerUp:.10,mouthSmile:.10},{unruhe:.15});
R('autsch',{browInnerUp:.55,browDown:.35,eyeSquint:.75,noseSneer:.55,mouthStretch:.55,jawOpen:.26,mouthUpperUp:.35,mouthFrown:.15,cheekSquint:.55},{blinz:0});
R('kreisch',{browInnerUp:.75,browOuterUp:.40,jawOpen:.62,mouthStretch:.45,noseSneer:.25,eyeWide:.20,mouthUpperUp:.25},{blinz:.1});
R('einauge',{browInnerUp:.4,browDownLeft:.6,eyeBlinkLeft:.92,cheekSquintLeft:.6,browOuterUpRight:.6,noseSneer:.4,mouthStretch:.5,jawOpen:.30,mouthUpperUp:.25},{blinz:0});
R('grinst',{mouthSmile:.86,mouthSmileLeft:.10,cheekSquint:.40,eyeSquint:.16,browOuterUp:.34,mouthUpperUp:.22},{rot:.05});
R('fies',{mouthSmile:.82,mouthSmileRight:.14,cheekSquint:.36,browDown:.26,browOuterUpLeft:.55,eyeSquint:.22,mouthUpperUp:.22},{rot:.05});
R('freche',{mouthSmile:.88,mouthSmileRight:.10,jawOpen:.10,mouthUpperUp:.34,cheekSquint:.36,browOuterUpLeft:.62,browDownRight:.16,eyeSquint:.12},{blinz:.4});
R('kneift',{mouthPress:.62,mouthSmile:.62,cheekPuff:.26,cheekSquint:.45,browInnerUp:.45,eyeSquint:.20,mouthRollUpper:.3,mouthRollLower:.3},{});
R('lacht',{mouthSmile:.95,jawOpen:.44,cheekSquint:.60,eyeSquint:.40,browInnerUp:.38,browOuterUp:.40,mouthUpperUp:.36},{rot:.12,blinz:.3});
R('jubel',{mouthSmile:.90,jawOpen:.52,cheekSquint:.46,browInnerUp:.42,browOuterUp:.66,mouthUpperUp:.34},{rot:.12,blinz:.3});
R('scheucht',{browDown:.62,noseSneer:.30,jawOpen:.30,mouthUpperUp:.30,mouthStretch:.22,eyeWide:.22},{blinz:.2});
R('streng',{browDown:.58,mouthPress:.35,mouthFrown:.25,eyeSquint:.12},{blinz:.3});
R('zufrieden',{mouthSmile:.55,cheekSquint:.32,browInnerUp:.25,eyeSquint:.12},{});
R('selig',{mouthSmile:.72,cheekSquint:.5,eyeBlink:.72,browInnerUp:.42,browOuterUp:.26},{blinz:0,rot:.10});
R('wundert',{browInnerUp:.55,browOuterUpLeft:.60,browOuterUpRight:.25,mouthSmile:.18,mouthPucker:.12,eyeWide:.10},{blinz:.5});
R('baff',{browInnerUp:.65,browOuterUp:.92,eyeWide:.50,jawOpen:.40,mouthFunnel:.12},{blinz:.1});
R('schreck',{browInnerUp:.80,browOuterUp:.65,eyeWide:.60,mouthStretch:.36,jawOpen:.24},{blinz:0});
R('kuss',{mouthPucker:.95,mouthFunnel:.25,browOuterUp:.35,eyeSquint:.25,cheekSquint:.2},{});
R('pfeift',{mouthPucker:.85,browOuterUp:.60,browInnerUp:.35,mouthLeft:.12},{unruhe:.4});
R('schleicht',{browInnerUp:.35,browDown:.25,mouthPress:.30,mouthStretch:.35,noseSneer:.18,eyeWide:.18},{blinz:.3});
R('brav',{browInnerUp:.42,browOuterUp:.30,mouthSmile:.40,mouthPress:.28,eyeWide:.16},{blinz:.8});
R('zuckt',{browInnerUp:.70,browOuterUp:.55,eyeWide:.45,jawOpen:.30,mouthStretch:.42,noseSneer:.2},{blinz:0});
R('ratlos',{browInnerUp:.60,browOuterUpLeft:.35,mouthShrugLower:.60,mouthFrown:.42,mouthPucker:.18},{blinz:.6});
R('entsetzt',{browDown:.30,browInnerUp:.35,eyeWide:.52,jawOpen:.48,mouthFrown:.30,noseSneer:.20},{blinz:.1});
R('sucht',{browDown:.35,browInnerUp:.15,eyeSquint:.30,mouthPucker:.22,mouthLeft:.2},{});
R('drueckt',{browDown:.70,noseSneer:.45,mouthPress:.50,mouthStretch:.30,eyeSquint:.34,cheekSquint:.25},{blinz:.1});
R('wuetend',{browDown:.85,noseSneer:.50,mouthPress:.20,mouthUpperUp:.36,jawOpen:.20,mouthStretch:.35,mouthFrown:.35,eyeWide:.20},{blinz:.1});
R('schielt',{browOuterUpRight:.70,browDownLeft:.50,mouthFrown:.25,mouthPress:.25,eyeWide:.15},{blinz:.2});
R('lauscht',{browDownRight:.45,eyeBlinkRight:.90,cheekSquintRight:.45,browOuterUpLeft:.62,browInnerUp:.2,mouthLeft:.35,mouthPucker:.22},{blinz:0,unruhe:.05});
R('lauschtL',{browDownLeft:.45,eyeBlinkLeft:.90,cheekSquintLeft:.45,browOuterUpRight:.62,browInnerUp:.2,mouthRight:.35,mouthPucker:.22},{blinz:0,unruhe:.05});
R('cool',{mouthSmileLeft:.62,mouthSmileRight:.30,eyeBlink:.26,browOuterUpLeft:.40,cheekSquintLeft:.2},{blinz:.4});
R('schwoert',{mouthSmile:.72,browDown:.30,browOuterUp:.24,cheekSquint:.36,eyeSquint:.18,mouthUpperUp:.16},{blinz:.4});
R('unschuld',{browInnerUp:.78,browOuterUp:.50,mouthPucker:.32,mouthPress:.12,eyeWide:.16},{blinz:.7});
R('liest',{browInnerUp:.16,browDown:.10,mouthPress:.10,eyeSquint:.14},{unruhe:.1});
// Blick nach oben begrenzt, sonst rollt die Iris unter das Oberlid
export const mf=(m,t,l,o={kopf:false},v=3.45)=>{if(m._schau&&m._schau[1]>0)m._schau[1]=.05*Math.tanh(m._schau[1]/.05);const e=m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'72',...r]),o);if(m._blick){m._blick[0]=Math.max(-.42,Math.min(.42,m._blick[0]))}if(m._blick&&m._blick[1]>.06){m._blick[1]=.06;m._dreck=true}return e};

// Toms Jacke über den Kopf gezogen: Stoffhaube mit offenem Gesicht
export function haube(m,farbe='#2463c4'){const g=new T.SphereGeometry(1,64,44,0,2*PI,.86,PI-.86),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getY(i),y=-p.getZ(i);const f=1+.030*sin(Math.atan2(x,z)*7+y*5)+.02*sin(y*17+x*6);const un=stufe(.1,-1,y);p.setXYZ(i,x*.128*f*(1+.20*un),y*.150*f+(y<0?y*.045:0),z*.142*f*(1+.10*un))}g.computeVertexNormals();const q=new T.Mesh(g,new T.MeshStandardMaterial({color:farbe,roughness:.95,side:T.DoubleSide}));q.position.set(0,.052,.004);q.castShadow=q.receiveShadow=true;const r=new T.Mesh(new T.TorusGeometry(1,.075,10,60),new T.MeshStandardMaterial({color:new T.Color(farbe).multiplyScalar(.7),roughness:1}));r.position.set(0,.052,.004);const w=sin(.86);r.scale.set(.128*w*1.02,.150*w*1.05,.09);r.position.z+=.142*cos(.86);m.k.kopf.add(q,r);return m}

// Hosenstoff über dem Jackensaum weglassen, damit beim Laufen nichts durch die Jacke sticht
export function saum(m){let y0=9;const J=[],H=[];m.traverse(o=>{if(!o.isSkinnedMesh)return;if(/^jacke/.test(o.name))J.push(o);if(/^jeans/.test(o.name))H.push(o)});for(const o of J){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)y0=Math.min(y0,p.getY(i))}for(const o of H){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader='varying float vSa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vSa=position.y;');q.fragmentShader='varying float vSa;\n'+q.fragmentShader.replace(/void main\(\)\s*\{/,`void main(){if(vSa>${(y0+.045).toFixed(4)})discard;`)};mt.customProgramCacheKey=()=>'sa72'+y0.toFixed(4)+(vor.customProgramCacheKey?.call(vor)??'')}return m}
