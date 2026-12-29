// Figuren des Films: Tante Rosi, Tim, Leo, zwei Versuchspersonen. Dazu Turmfrisur, Blütenkleid, Ohrringe, Glut, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE,BAERTE} from '/engine/haare.js';
export {Mensch};
const PI=Math.PI,{sin,cos,abs,exp,sqrt}=Math;
const G=registriereGesicht;
G('Rosi68',{'eyes/eye-scale':.14,'head/head-round':.62,'head/head-fat':.34,'forehead/forehead-scale-vert':-.55,'nose/nose-scale-vert':-.06,'nose/nose-point':.10,'nose/nose-volume':.14,'nose/nose-hump':.06,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.34,'mouth/mouth-upperlip-volume':.24,'mouth/mouth-laugh-lines':.18,'cheek/cheek-bones':.62,'cheek/cheek-volume':.58,'chin/chin-width':-.08,'chin/chin-prominent':.10,'eyebrows/eyebrows-angle':.16});
G('Tim68',{'eyes/eye-scale':.06,'head/head-rectangular':.34,'head/head-oval':.30,'head/head-scale-horiz':-.12,'nose/nose-scale-vert':.34,'nose/nose-greek':.42,'nose/nose-scale-horiz':-.04,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.20,'mouth/mouth-lowerlip-volume':.12,'cheek/cheek-bones':.44,'cheek/cheek-volume':-.12,'chin/chin-prominent':.14,'chin/chin-width':-.06,'ears/ear-scale':.10,'eyebrows/eyebrows-angle':.12});
G('Leo68',{'eyes/eye-scale':.12,'head/head-square':.24,'head/head-round':.20,'head/head-scale-horiz':.02,'nose/nose-scale-vert':.12,'nose/nose-greek':.34,'nose/nose-scale-horiz':-.02,'mouth/mouth-scale-horiz':.30,'mouth/mouth-angles':.34,'mouth/mouth-dimples':.70,'mouth/mouth-lowerlip-volume':.18,'cheek/cheek-bones':.38,'cheek/cheek-volume':.14,'chin/chin-width':.10,'chin/chin-prominent':.16,'chin/chin-cleft':.2});
G('FrauV68',{'eyes/eye-scale':.08,'head/head-oval':.50,'nose/nose-point':.18,'nose/nose-scale-horiz':-.12,'mouth/mouth-scale-horiz':.06,'mouth/mouth-angles':.10,'cheek/cheek-bones':.36,'chin/chin-width':-.20});
G('MannV68',{'eyes/eye-scale':.04,'head/head-oval':.36,'head/head-square':.16,'nose/nose-scale-horiz':.20,'nose/nose-volume':.16,'mouth/mouth-scale-horiz':.18,'mouth/mouth-lowerlip-volume':.30,'cheek/cheek-bones':.40,'chin/chin-width':.12});
const ank=(H,p,ab=.006)=>{for(let i=0;i<6;i++){const g=H.feld.grad(p),w=ab-H.feld.wert(p);p=p.map((x,k)=>x+g[k]*w)}return p};
BAERTE.voll68??={...BAERTE.voll,schnauz:.0085,volS:.0022,breiteS:.003,lang:r=>.0085+.004*stufe(6.6,6.2,r.ru[1]),n:3000,vol:.0045,breite:.0046};
// ---------- Turmfrisur: straff nach oben, darüber ein gewickelter Turm aus Strähnen
if(!STILE.turm68){const F=STILE.dutt;STILE.turm68={...F,mat:{glanz:1.15},lagen:H=>F.lagen(H),extra(K,m,H){
  const C=V(0,.074,-.030),hh=.158,rad=u=>.079*sqrt(Math.max(0,1-Math.pow(clamp(u),2.6)))*(1+.17*sin(PI*clamp(u*1.05)))+.002,mitte=u=>V(0,C.y+hh*u,C.z-.012*u-.016*sin(PI*u*.8)),pkt=(a,u,r=1)=>{const c=mitte(u),R=rad(u)*r;return V(c.x+sin(a)*R*.93,c.y,c.z+cos(a)*R*1.04)};
  for(let i=0;i<330;i++){const z=k=>zufall(i,k+60),lage=(i+.5)/330,a0=z(1)*2*PI,u0=-.14+.80*z(2)*z(2)+.1*z(3),du=.42+.40*z(4),w=(1.05+.9*z(5)),P=[],Q=[];const n=13;for(let k=0;k<=n;k++){const t=k/n,u=Math.min(.985,u0+du*t),a=a0+w*t+.10*sin(t*4+i),R=.90+.10*lage+.012*sin(a*3);let p=pkt(a,Math.max(u,-.02),R);if(u<-.02){p.y=C.y+hh*u;p=V(p.x,p.y,p.z)}let q=[p.x,p.y,p.z];const e=H.feld.wert(q);if(e<.002){const g=H.feld.grad(q);q=q.map((x,j)=>x+g[j]*(.002-e))}const o=V(sin(a),clamp((u-.25)*1.7,-.1,1.5),cos(a)).normalize();P.push(q);Q.push([o.x,o.y,o.z])}
    K.band(P,Q,t=>.0190*(.35+.65*Math.min(1,t*5))*(1-.35*t),[0,2,2,0][i%4],{id:z(6),lage:.35+.65*lage,rund:.34,rolle:(z(7)-.5)*.30,v0:.05,v1:i%7===0?1:.7})}
  // Haarschnecke obenauf
  for(let i=0;i<46;i++){const z=k=>zufall(i,k+90),lage=(i+.5)/46,c=mitte(.93),a0=z(1)*6.28,P=[],Q=[];for(let k=0;k<=10;k++){const t=k/10,a=a0+t*3.2,R=.034*(1-.62*t*(.6+.4*z(2)))*(.85+.15*lage),y=.010+.018*t+.006*z(3);P.push([c.x+sin(a)*R,c.y+y,c.z+cos(a)*R]);const o=V(sin(a),1.1,cos(a)).normalize();Q.push([o.x,o.y,o.z])}K.band(P,Q,t=>.0125*(1-.4*t),[0,2][i%2],{id:z(4),lage:.4+.6*lage,rund:.35,rolle:(z(5)-.5)*.4,v0:.05,v1:.7})}},hut:'zopftief'}}
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export function patch(o,key,code,kopf=''){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);const da=q.vertexShader.includes('varying vec3 vTa;');if(!da)q.vertexShader='varying vec3 vTa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa=position;');q.fragmentShader=(da?'':'varying vec3 vTa;\n')+kopf+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)};mt.customProgramCacheKey=()=>key+(vor.customProgramCacheKey?.call(vor)??'')}
export function tarn(m,re,wo,farbe){const f=new T.Color(farbe);m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;patch(o,'ta68'+wo+farbe,`{float x=vTa.x,y=vTa.y,z=vTa.z;if(${wo})diffuseColor.rgb=vec3(${f.r.toFixed(4)},${f.g.toFixed(4)},${f.b.toFixed(4)});}`)});return m}
// Haut dort weglassen, wo sie im Spalt unter dem Kragen hervorschaut (dahinter liegt das weiße Shirt)
export function loch(m,re,wo){m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader='varying vec3 vLo;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vLo=position;');q.fragmentShader='varying vec3 vLo;\n'+q.fragmentShader.replace(/void main\(\)\s*\{/,`void main(){{float x=vLo.x,y=vLo.y,z=vLo.z;if(${wo})discard;}`)};mt.customProgramCacheKey=()=>'lo68'+wo+(vor.customProgramCacheKey?.call(vor)??'')});return m}
// Große weiße Blüten auf Smaragd
const BL=`float hb(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 blute68(vec2 p,vec3 c){vec2 g=floor(p);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=g+vec2(i,j);if(hb(q+1.7)<.10)continue;float a0=hb(q)*6.283,s=.30+.15*hb(q+3.1);vec2 m=q+.5+.30*(vec2(hb(q+7.7),hb(q+9.3))-.5),d=p-m;float r=length(d)/s,a=atan(d.y,d.x)+a0;
 // zwei Laubblätter
 for(int k=0;k<2;k++){float b=a0*1.7+float(k)*2.6;vec2 e=vec2(cos(b),sin(b));vec2 l=d-e*s*1.02;vec2 h=vec2(dot(l,e),dot(l,vec2(-e.y,e.x)))/s;float w=.20*(1.-h.x*h.x*5.);if(abs(h.x)<.44&&abs(h.y)<w){c=mix(vec3(.02,.26,.12),vec3(.10,.42,.16),smoothstep(.05,.0,abs(h.y)));}}
 float pe=.70+.30*pow(abs(cos(a*2.5)),.7);if(r<pe){float v=smoothstep(.15,1.,r);vec3 w=mix(vec3(.80,.80,.70),vec3(.93,.92,.88),v);float ad=smoothstep(.10,.0,abs(sin(a*2.5)))*smoothstep(.95,.35,r);w*=1.-.30*ad;w*=1.-.16*smoothstep(pe-.10,pe,r);if(r<.20)w=mix(vec3(.86,.52,.05),vec3(.62,.30,.03),smoothstep(.06,.20,r)*hb(floor(d*90.)));c=w;}}return c;}`;
export function blueten(m){m.traverse(o=>{if(o.isSkinnedMesh&&/^kleid/.test(o.name))patch(o,'blute68',`{float w=atan(vTa.x,vTa.z);vec2 q=vec2(w*1.05+.23*sin(vTa.y*9.),vTa.y*5.3);if(abs(vTa.x)>.24&&vTa.y>1.05)q=vec2(vTa.x*8.,vTa.z*8.+vTa.y*3.);diffuseColor.rgb=blute68(q,diffuseColor.rgb);}`,BL)});return m}
// Jacke vorn offen: die Mitte fällt weg, daneben ein dunkler Strickbesatz
let HEMD;export function offen(m){if(!HEMD){const k=new Mensch({...m.o,teile:[{schnitt:'sneaker',farbe:'#fff'},{schnitt:'jogginghose',farbe:'#fff'},{schnitt:'tshirt',farbe:'#fff'}]});k.traverse(o=>{if(o.isSkinnedMesh&&/^tshirt/.test(o.name))HEMD=o.geometry.index})}
  m.traverse(o=>{if(!o.isSkinnedMesh||!/^tshirt/.test(o.name))return;const g=new T.BufferGeometry();for(const n in o.geometry.attributes)g.setAttribute(n,o.geometry.attributes[n]);g.setIndex(HEMD);g.boundingSphere=o.geometry.boundingSphere;o.geometry=g;patch(o,'hemd68',`{if(abs(vTa.x)>.145||vTa.z<-.02)discard;}`)});
  m.traverse(o=>{if(!o.isSkinnedMesh||!/^jacke/.test(o.name))return;patch(o,'offen68',`{float x=abs(vTa.x),y=vTa.y,z=vTa.z;float g=mix(.088,.062,smoothstep(1.0,1.32,y));g=mix(g,.050,smoothstep(1.34,1.46,y));if(z>.0&&x<g)discard;if(z>.0&&x<g+.013)diffuseColor.rgb=mix(vec3(.80,.80,.78),vec3(.015,.03,.20),step(.0065,x-g));}`)});m.traverse(o=>{if(o.isSkinnedMesh&&/^jacke_innen/.test(o.name))patch(o,'futter68',`if(abs(vTa.x)>.20)diffuseColor.rgb=vec3(.012,.025,.14);`)});return m}
// Glut im Gesicht
export function mitGlut(m){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt.call(h,s,r);s.uniforms.uGlut68=U;s.fragmentShader=s.fragmentShader.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut68;').replace('diffuseColor.rgb=c0;',`{float gk=smoothstep(5.75,6.35,vRuhe.y);c0*=mix(vec3(1.),vec3(1.06,.58,.56),max(0.,uGlut68)*gk*(.72+.28*smoothstep(7.75,7.2,vRuhe.y)));float fl=distance(vRuhe.xy,vec2(-.335,6.585));if(vRuhe.z>.6)c0=mix(c0,vec3(.045,.018,.012),smoothstep(.030,.020,fl));}diffuseColor.rgb=c0;`)};h.customProgramCacheKey=()=>'glut68'+alt.toString().length;h.needsUpdate=true;m._glut=U;return m}
export const glut=(m,w)=>{if(m._glut)m._glut.value=w};
// Ohrringe: Kugel und großer Ring, am Kopf befestigt
function ohrringe(m,b){const R=m.gesicht.geometry.attributes.ruhe.array,A=m.form.fein,n=R.length/3,k=m._r('kopf'),mat=new T.MeshPhysicalMaterial({color:'#e8277f',roughness:.22,clearcoat:.8,clearcoatRoughness:.12});
  m.ringe=[1,-1].map(s=>{let bv=0,bd=1e9;for(let v=0;v<n;v++){if(R[v*3]*s<.62)continue;const d=(R[v*3+1]-6.86)**2*3+(R[v*3+2]+.02)**2*.6-.35*R[v*3]*s;if(d<bd){bd=d;bv=v}}const g=new T.Group();g.position.set(A[bv*3]-k.x+s*.003,A[bv*3+1]-k.y,A[bv*3+2]-k.z);const k1=new T.Mesh(new T.SphereGeometry(.0062,20,14),mat),r=new T.Group(),t=new T.Mesh(new T.TorusGeometry(.0185,.0042,14,48),mat);t.position.y=-.0245;r.add(t);r.rotation.y=1.05*s;g.add(k1,r);g.traverse(o=>{o.castShadow=true});m.k.kopf.add(g);g.r=r;return g})}
export const schaukel=(m,t,a=.1)=>m.ringe?.forEach((g,i)=>{g.r.rotation.x=a*sin(t*7+i);g.r.rotation.z=a*.6*sin(t*5.3+i*2)});
// ---------- Besetzung
export const GOLD='#c08a62',SMARAGD='#0a7048',TUERKIS='#17a7a5',KOENIG='#2446b8',WEINROT='#7a1730',GELB='#f2c012';
export const rosi=(b,o={})=>{const m=neu(b,{gesicht:'Rosi68',frau:true,alter:52,groesse:1.60,gewicht:.95,bauch:.34,haut:'#c9977a',haar:'turm68',haarfarbe:'#100c0c',graue:0,ansatz:{stirn:-.20,ecken:-.20},brauen:7,brauenfarbe:'#140e0c',auge:'#2c1810',lippenfarbe:'#d42d72',teile:[TT('ballerinas','#d42d72'),TT('kleid',SMARAGD)]},o);blueten(m);mitGlut(m);ohrringe(m,b);return m};
export const tim=(b,o={})=>neu(b,{gesicht:'Tim68',alter:25,groesse:1.93,gewicht:.22,muskel:.36,haut:'#c9977a',haar:'maennerhalb68',haarfarbe:'#120e0d',haarlaenge:1,ansatz:{stirn:-.12,ecken:-.14},brauenfarbe:'#15100e',brauen:9,auge:'#7a5a2a',bart:'voll68',bartfarbe:'#0f0b0a',teile:[TT('sneaker','#f4f2ec'),TT('jeans','#1f2f52'),TT('pullover',TUERKIS,{gewebe:'strick'})]},o);
export const leo=(b,o={})=>loch(offen(neu(b,{gesicht:'Leo68',alter:22,groesse:1.71,gewicht:.42,muskel:.72,haut:'#c9977a',haar:'lockenoben',haarfarbe:'#120e0d',brauenfarbe:'#15100e',brauen:10,auge:'#33200f',bart:null,teile:[TT('sneaker','#f4f2ec'),TT('jogginghose','#b9bcc2'),TT('tshirt','#f6f5f1'),TT('jacke',KOENIG,{gewebe:'wolle'})]},o)),/^haut/,'(y>1.38&&y<1.500&&(abs(x)>.050||z<.0))||(y>1.40&&y<1.535&&abs(x)>.068)');
export const frauV=(b,o={})=>neu(b,{gesicht:'FrauV68',frau:true,alter:27,groesse:1.67,gewicht:.34,haut:'#e3b698',haar:'bob',haarfarbe:'#c2a06c',brauenfarbe:'#8a6a42',auge:'#6c8a78',lippenfarbe:'#bf6b62',teile:[TT('halbschuh','#4a4038'),TT('stoffhose','#3a4050'),TT('pullover','#8b8f96',{gewebe:'strick'})]},o);
export const mannV=(b,o={})=>neu(b,{gesicht:'MannV68',alter:40,groesse:1.80,gewicht:.46,muskel:.5,haut:'#70452e',haar:'glatze',haarfarbe:'#1a1210',brauenfarbe:'#1a1210',brauen:8,auge:'#2c1a10',bart:null,teile:[TT('halbschuh','#3a2c22'),TT('stoffhose','#4a4438'),TT('hemdzu','#a9cbe8')]},o);
// halblanges glattes Haar, hinter die Ohren
if(!STILE.maennerhalb68){const F=STILE.rueck,L=F.lagen[1];STILE.maennerhalb68={...F,ansatz:{stirn:-.05,ecken:-.04,nacken:.10},mat:{glanz:1.1},lagen:[{...L,n:1700,seg:15,nur:undefined,lang:r=>.185+.02*Math.max(0,r.p[2]*10)-.035*stufe(.03,-.05,r.p[1]),vol:.013,schwer:.85,anlegen:.92,haft:.55,streuung:.05,buendel:.35,ohr:'dahinter'}]}}
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'68',{r,rot:.05,blinz:.6,unruhe:.25,...o});
R('empoert',{browOuterUpLeft:1.0,browInnerUp:.10,browDownRight:.62,jawOpen:.42,mouthFunnel:.10,mouthUpperUp:.16,noseSneer:.18,eyeWide:.34,mouthFrown:.18},{rot:.05,blinz:.1,unruhe:.08});
R('meckert',{browDown:.55,browOuterUpLeft:.55,noseSneer:.28,mouthFrown:.35,mouthPress:.12,eyeSquint:.15},{blinz:.3});
R('schnute',{browDown:.35,browOuterUpLeft:.30,mouthPucker:.65,mouthFrown:.55,mouthShrugLower:.55,noseSneer:.18,eyeSquint:.18},{blinz:.3});
R('stolz',{mouthSmile:.62,browOuterUp:.35,browInnerUp:.18,cheekSquint:.28,mouthUpperUp:.10},{rot:.08});
R('faellt',{browInnerUp:.75,browOuterUp:.18,mouthFrown:.35,mouthStretch:.10,eyeWide:.10,jawOpen:.05},{blinz:.5});
R('gekraenkt',{browInnerUp:.85,mouthFrown:.60,mouthShrugLower:.45,mouthPress:.15},{blinz:.5});
R('fleht',{browInnerUp:.90,browOuterUp:.30,jawOpen:.12,mouthStretch:.20,eyeWide:.18},{blinz:.4});
R('jubel',{mouthSmile:.95,jawOpen:.40,cheekSquint:.52,eyeSquint:.12,browInnerUp:.42,browOuterUp:.62,mouthUpperUp:.34},{rot:.16,blinz:.3});
R('strahlt',{mouthSmile:.92,jawOpen:.14,cheekSquint:.44,eyeSquint:.12,browInnerUp:.30,browOuterUp:.46,mouthUpperUp:.26},{rot:.14});
R('wonne',{mouthSmile:.85,cheekSquint:.60,eyeBlink:.86,browInnerUp:.50,browOuterUp:.30,mouthPress:.05},{rot:.20,blinz:0});
R('grinst',{mouthSmile:.80,mouthSmileLeft:.12,cheekSquint:.38,eyeSquint:.18,browOuterUp:.26,mouthUpperUp:.16},{rot:.08});
R('vorfreude',{mouthSmile:.70,jawOpen:.18,browOuterUp:.60,browInnerUp:.30,eyeWide:.26,cheekSquint:.30},{rot:.08});
R('stutzt',{browOuterUpRight:.80,browInnerUp:.15,browDownLeft:.45,mouthPress:.25,mouthLeft:.18,eyeSquint:.12},{blinz:.2,unruhe:.05});
R('baff',{browInnerUp:.65,browOuterUp:.90,eyeWide:.50,jawOpen:.32,mouthFunnel:.10},{blinz:.1});
R('schreck',{browInnerUp:.80,browOuterUp:.60,eyeWide:.55,mouthStretch:.40,jawOpen:.25},{blinz:.1});
R('huch',{browInnerUp:.70,browOuterUp:.80,eyeWide:.42,jawOpen:.30,mouthFunnel:.60,mouthPucker:.20},{blinz:.1});
R('ahnt',{browInnerUp:.70,browOuterUp:.40,eyeWide:.25,mouthSmile:.35,mouthStretch:.35},{blinz:.3});
R('peinlich',{browInnerUp:.85,mouthPress:.32,mouthStretch:.38,mouthSmile:.20,eyeWide:.12},{rot:.2,blinz:.7});
R('trotz',{browOuterUp:.45,browDown:.12,mouthPress:.30,mouthSmile:.28,mouthShrugLower:.30,cheekSquint:.15},{blinz:.4});
R('klug',{mouthSmile:.45,browOuterUp:.50,eyeSquint:.20,mouthPress:.15,cheekSquint:.20},{});
R('sinnt',{browInnerUp:.35,browOuterUpLeft:.40,mouthPucker:.25,mouthLeft:.15,eyeSquint:.10},{});
R('liest',{browInnerUp:.12,mouthPress:.08,eyeSquint:.10},{unruhe:.1});
R('hunger',{mouthSmile:.72,browInnerUp:.45,browOuterUp:.50,eyeWide:.22,jawOpen:.20,cheekSquint:.30},{rot:.1});
R('kaut',{mouthPress:.30,mouthSmile:.30,cheekPuff:.42,cheekSquint:.25,eyeSquint:.20,browInnerUp:.25},{});
R('ruhig',{browInnerUp:.10,mouthSmile:.06},{unruhe:.15});
R('denkt',{browInnerUp:.20,browOuterUpLeft:.20,mouthPress:.10},{unruhe:.2});
R('wuetend',{browDown:.75,noseSneer:.35,mouthPress:.45,mouthFrown:.35,eyeSquint:.15,eyeWide:.10},{rot:.12,blinz:.2});
// Blick nach oben begrenzt, sonst rollt die Iris unter das Oberlid
export const mf=(m,t,l,o={kopf:false},v=3.45)=>{if(m._schau&&m._schau[1]>0)m._schau[1]=.05*Math.tanh(m._schau[1]/.05);const e=m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'68',...r]),o);if(m._blick){m._blick[0]=Math.max(-.42,Math.min(.42,m._blick[0]))}if(m._blick&&m._blick[1]>.06){m._blick[1]=.06;m._dreck=true}return e};
