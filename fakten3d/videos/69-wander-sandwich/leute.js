// Figuren des Films: Paul, Wirtin, Polizist, alter Herr, Dame mit Federhut, der Neue, Statisten. Dazu Haarband, Ohrringe, Knöpfe, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {shirtMarke} from '../../engine/marke.js';
import {STILE,BAERTE} from '/engine/haare.js';
import {KI,schuerze,feder_,webStoff} from './schuerze.js';
export {Mensch};
const PI=Math.PI,{sin,cos,abs,exp}=Math,G=registriereGesicht;
G('Paul69',{'eyes/eye-scale':.08,'head/head-rectangular':.30,'head/head-oval':.38,'head/head-scale-horiz':-.12,'nose/nose-scale-vert':.16,'nose/nose-greek':.26,'nose/nose-scale-horiz':-.08,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.26,'mouth/mouth-dimples':.45,'mouth/mouth-lowerlip-volume':.16,'cheek/cheek-bones':.46,'cheek/cheek-volume':-.06,'chin/chin-prominent':.20,'chin/chin-width':.04,'eyebrows/eyebrows-angle':.10});
G('Wirtin69',{'eyes/eye-scale':.12,'head/head-oval':.52,'head/head-invertedtriangular':.24,'head/head-scale-horiz':-.12,'forehead/forehead-scale-vert':-.10,'nose/nose-scale-horiz':.06,'nose/nose-point':.10,'nose/nose-scale-vert':-.04,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.40,'mouth/mouth-upperlip-volume':.30,'cheek/cheek-bones':.86,'cheek/cheek-volume':-.14,'chin/chin-width':-.18,'chin/chin-prominent':.14,'eyebrows/eyebrows-angle':.26});
G('Polizist69',{'eyes/eye-scale':-.04,'head/head-round':.70,'head/head-square':.18,'head/head-fat':.30,'nose/nose-volume':.34,'nose/nose-scale-horiz':.20,'nose/nose-point':.12,'mouth/mouth-scale-horiz':.10,'cheek/cheek-volume':.60,'cheek/cheek-bones':.20,'chin/chin-width':.20});
G('Herr69',{'eyes/eye-scale':.02,'head/head-oval':.55,'head/head-scale-horiz':-.06,'nose/nose-hump':.26,'nose/nose-scale-vert':.18,'mouth/mouth-angles':.24,'mouth/mouth-scale-horiz':.08,'mouth/mouth-laugh-lines':.30,'cheek/cheek-bones':.42,'cheek/cheek-volume':-.10});
G('Dame69',{'eyes/eye-scale':.12,'head/head-round':.36,'head/head-diamond':.24,'nose/nose-point':.22,'nose/nose-scale-horiz':-.12,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.24,'mouth/mouth-upperlip-volume':.22,'cheek/cheek-bones':.50,'cheek/cheek-volume':.20,'chin/chin-width':-.12,'eyebrows/eyebrows-angle':.30});
G('Neu69',{'eyes/eye-scale':.10,'head/head-round':.62,'nose/nose-scale-vert':-.08,'nose/nose-volume':.12,'nose/nose-point':.08,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.24,'cheek/cheek-volume':.44,'cheek/cheek-bones':.26,'chin/chin-width':.02});
G('GastA69',{'eyes/eye-scale':.04,'head/head-square':.44,'nose/nose-volume':.20,'nose/nose-scale-horiz':.12,'mouth/mouth-angles':.16,'cheek/cheek-bones':.30,'chin/chin-width':.18});
G('GastB69',{'eyes/eye-scale':.06,'head/head-oval':.44,'nose/nose-greek':.30,'nose/nose-scale-vert':.10,'mouth/mouth-angles':.20,'cheek/cheek-volume':.10,'chin/chin-prominent':.12});
G('GastC69',{'eyes/eye-scale':.10,'head/head-round':.40,'nose/nose-point':.16,'mouth/mouth-angles':.24,'cheek/cheek-volume':.34,'chin/chin-width':-.10});
// Stoff dort umfärben, wo er sonst unter der Jacke hervorblitzt
export function tarn(m,re,wo,farbe){const f=new T.Color(farbe);m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;const N='vTa'+(o.userData.ta=(o.userData.ta||0)+1),vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader=`varying vec3 ${N};\n`+q.vertexShader.replace(/void main\(\)\s*\{/,`void main(){${N}=position;`);q.fragmentShader=`varying vec3 ${N};\n`+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float x=${N}.x,y=${N}.y,z=${N}.z;if(${wo})diffuseColor.rgb=vec3(${f.r.toFixed(4)},${f.g.toFixed(4)},${f.b.toFixed(4)});}`)};mt.customProgramCacheKey=()=>'ta69'+N+wo+farbe+(vor.customProgramCacheKey?.call(vor)??'')});return m}
const S_=(m,y)=>(y*m.ur[KI('oa_l')][1]/1.44).toFixed(4);
const hemd=(m,jacke,weste,hose='#1d2b55',keil)=>{tarn(m,/^hemdzu/,`y<${S_(m,1.03)}`,weste);tarn(m,/^weste/,`y<${S_(m,.94)}`,hose);tarn(m,/^hemdzu/,`(z<${S_(m,.02)}&&y>${S_(m,1.30)})||${keil?`(abs(x)>${S_(m,.030)}+.21*(y-${S_(m,1.08)})&&y>${S_(m,1.0)})`:`(abs(x)>${S_(m,.062)}&&y>${S_(m,1.36)})`}`,jacke);return m};
// Frisuren und Bart
if(!STILE.paul69){const F=STILE.scheitel,L=F.lagen[1];STILE.paul69={...F,mat:{glanz:1.3},lagen:[{...F.lagen[0],lang:r=>.030},{...L,n:1250,seg:16,lang:r=>.080-.02*stufe(.04,-.06,r.p[2]),vol:r=>.021*stufe(-.002,.03,abs(r.p[0]-.034))+.004,welle:[.0052,.050,.034],anlegen:.72,buendel:.6,buendel_n:40,streuung:.08}]}}
BAERTE.zwirbel69??={...BAERTE.zwirbel,schnauz:.046,volS:.0095,breiteS:.0046,dichtS:42000};
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x}),neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export const ROT='#7a1428',KOBALT='#1f46b4',CREME='#f3ead6',NACHT='#182447',GOLD='#e2a21a';
export const paul=(b,o={})=>hemd(neu(b,{gesicht:'Paul69',alter:26,groesse:1.86,gewicht:.24,muskel:.40,haut:'#d9a27c',haar:'paul69',haarfarbe:'#22150f',brauenfarbe:'#1c120d',brauen:9,auge:'#5a3318',bart:null,teile:[TT('halbschuh','#17151a'),TT('stoffhose','#1d2b55',{gewebe:'tuch'}),TT('hemdzu','#f7f4ec',{rein:true}),TT('weste','#1f3166',{gewebe:'tuch'}),TT('fliege',{farbe:'#2f66c8',gewebe:'seide'}),TT('sakko',ROT,{gewebe:'tuch'})]},o),ROT,'#1f3166');
// Haarband: breites gewickeltes Tuch über Stirnansatz und Ohren nach hinten, folgt der Kopfform
function haarband(m){const R=m.gesicht.geometry.attributes.ruhe.array,mat=webStoff(GOLD);mat.side=T.DoubleSide;const N=72,K=10,P=[],U=[],I=[];
  const kopf=new T.Group();m.k.kopf.add(kopf);kopf.position.copy(m.kopf.position);kopf.scale.copy(m.kopf.scale);
  for(let i=0;i<=N;i++){const a=i/N*2*PI,s=sin(a),c=cos(a);for(let k=0;k<=K;k++){const w=k/K-.5,v=c*.5+.5,y=.058+.030*Math.pow(v,1.2)-.010*(1-v)+w*(.052+.010*c),r0=1.0-.55*Math.max(0,y-.05)*4.2;const rx=.0905*r0+.006*cos(w*PI),rz=(c>0?.104:.112)*r0+.006*cos(w*PI);const f=.0022*sin(w*19+i*.35)+.0016*sin(w*31-i*.22);P.push(s*(rx+f),y,c*(rz+f)-.006);U.push(i/N*3,w)}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k;I.push(a,a+K+1,a+1,a+1,a+K+1,a+K+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const e=new T.Mesh(g,mat);e.castShadow=e.receiveShadow=true;kopf.add(e);m.band=kopf;return kopf}
function ohrringe(m){const R=m.gesicht.geometry.attributes.ruhe.array,A=m.form.fein,n=R.length/3,k=m._r('kopf'),mat=new T.MeshStandardMaterial({color:'#e8b545',roughness:.25,metalness:1});for(const s of [1,-1]){let bv=0,bd=1e9;for(let v=0;v<n;v++){if(R[v*3]*s<.62)continue;const d=(R[v*3+1]-6.86)**2*3+(R[v*3+2]+.02)**2*.6-.35*R[v*3]*s;if(d<bd){bd=d;bv=v}}const g=new T.Group();g.position.set(A[bv*3]-k.x+s*.002,A[bv*3+1]-k.y,A[bv*3+2]-k.z);const t=new T.Mesh(new T.TorusGeometry(.0095,.0018,12,32),mat);t.position.y=-.0095;t.rotation.y=1.2*s;g.add(t);m.k.kopf.add(g)}}
const saum=(m,f)=>tarn(m,/^haut/,`y>${S_(m,1.36)}&&y<${S_(m,1.545)}`,f);
export const wirtin=(b,o={})=>{const {zeichen=true,...r}=o,m=new Mensch({gesicht:'Wirtin69',frau:true,alter:34,groesse:1.76,gewicht:.24,muskel:.42,herkunft:[1,0,0],haut:'#e5b497',haar:'kraus',haarfarbe:'#8c3c1a',brauen:4,brauenfarbe:'#6e3216',auge:'#5f8a5c',lippenfarbe:'#a23c3e',teile:[TT('stiefel','#1c1a1c'),TT('strumpfhose','#2c2e35'),TT('hemdstehkragen',KOBALT,{gewebe:'hemdstoff',rein:'rock'}),TT('langrock','#3c3f47',{gewebe:'wolle'})],...r});schuerze(b,m,{farbe:CREME,lang:.46,oben:1.32,weit:1,latz:.150});
  if(zeichen){const [x,y]=m.ur[KI('oa_l')],f=y/1.44;shirtMarke(m,m.teile.schuerze,'ali-clips',{breite:.270,stil:'gestickt',farbe:'#1d3a96',hoch:1.215*f-(y-.105*x/.19)})}haarband(m);ohrringe(m);saum(m,KOBALT);b.add(m);return m};
// Gezwirbelte Bartspitzen aus Haarsträhnen, einzeln drehbar (zucken)
function bartspitzen(m){const R=m.gesicht.geometry.attributes.ruhe.array,A=m.form.fein,k=m._r('kopf');m.spitzen=[1,-1].map(s=>{let bv=0,bd=1e9;for(let v=0;v<R.length/3;v++){if(R[v*3+2]<.6)continue;const d=(R[v*3]-s*.20)**2+(R[v*3+1]-6.705)**2-.02*R[v*3+2];if(d<bd){bd=d;bv=v}}const g=new T.Group();g.position.set(A[bv*3]-k.x,A[bv*3+1]-k.y,A[bv*3+2]-k.z);const P=[],C=[],I=[],f=new T.Color('#d9ab4a');
  for(let i=0;i<150;i++){const z=q=>zufall(i,q+40),a0=z(1)*2*PI,r0=Math.sqrt(z(2)),n=13,w=.0011;const v0=P.length/3,h=.62+.55*z(3);for(let j=0;j<=n;j++){const u=j/n,rad=.0088*Math.pow(1-u,.75)*(u<.12?.55+.45*u/.12:1)+.0006,c=V(s*(-.010+.056*u-.012*u*u*u),-.004-.016*sin(PI*Math.min(1,u*1.25))*.9+.040*Math.pow(u,2.6),.0065-.014*u*u-.004*u),a=a0+u*2.2;c.x+=cos(a)*rad*r0*.35*s;c.y+=sin(a)*rad*r0;c.z+=cos(a)*rad*r0*.75;const o=V(0,cos(a),-sin(a)*.6+.5).normalize();for(const q of [-1,1]){P.push(c.x,c.y+q*w*o.y,c.z+q*w*o.z*.4);const e=h*(.75+.35*r0);C.push(f.r*e,f.g*e,f.b*e)}}for(let j=0;j<n;j++){const a=v0+j*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('color',new T.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();const N=ge.attributes.normal;for(let i=0;i<N.count;i++){const v=V(P[i*3]*.2,P[i*3+1]+.004,.016).normalize();N.setXYZ(i,v.x,v.y,v.z)}const e=new T.Mesh(ge,new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}));e.castShadow=true;g.add(e);m.k.kopf.add(g);return g});m.zuck=w=>m.spitzen.forEach((g,i)=>{g.rotation.z=(i?-1:1)*w})}
// zwei Reihen Messingknöpfe auf dem Mantel, an der Brust und am Bauch
function knoepfe(m){const t=m.teile.mantel;if(!t)return;const p=t.geometry.attributes.position,f=m.ur[KI('oa_l')][1]/1.44,mat=new T.MeshStandardMaterial({color:'#e0ae4a',roughness:.28,metalness:1});for(const [y,x] of [[1.04,.085],[.95,.085],[.86,.085],[1.13,.105]])for(const s of [1,-1]){let z=0;for(let i=0;i<p.count;i++)if(p.getZ(i)>z&&abs(p.getX(i)-s*x*f)<.014&&abs(p.getY(i)-y*f)<.014)z=p.getZ(i);if(!z)continue;const kn=y>1.1?'bauch2':y>1.0?'bauch':'huefte',u=m.ur[KI(kn)],e=new T.Mesh(new T.SphereGeometry(.0125,18,12),mat);e.scale.z=.45;e.position.set(s*x*f-u[0],y*f-u[1],z-u[2]+.003);e.castShadow=true;m.k[kn].add(e)}}
export const polizist=(b,o={})=>{const m=new Mensch({gesicht:'Polizist69',alter:50,groesse:1.96,gewicht:.92,bauch:.62,muskel:.5,haut:'#e3ab94',haar:'kurz',haarfarbe:'#d9b25a',brauenfarbe:'#c79a45',brauen:10,auge:'#4f86c0',bart:'zwirbel69',bartfarbe:'#d9ab4a',hut:{form:'schirmmuetze',farbe:'#2f4a8c',band:'#22366b',kordel:'#e0ae4a'},teile:[TT('halbschuh','#111114'),TT('stoffhose','#141d3a',{gewebe:'tuch'}),TT('hemdzu','#eceae4',{rein:true}),TT('mantel',NACHT,{gewebe:'tuch'})],...o});hemd(m,NACHT,'#141d3a',undefined,1);bartspitzen(m);knoepfe(m);b.add(m);return m};
export const herr=(b,o={})=>hemd(neu(b,{gesicht:'Herr69',alter:72,groesse:1.71,gewicht:.34,haut:'#6e4630',haar:'geheimrat',haarfarbe:'#efece6',graue:1,brauenfarbe:'#e4e0d8',brauen:10,auge:'#6b7f86',bart:'kinn',bartfarbe:'#f3f0ea',brille:{form:'rund',farbe:'#b98f3e'},teile:[TT('halbschuh','#2a2220'),TT('stoffhose','#3c4a40',{gewebe:'wolle'}),TT('hemdzu','#efe9da',{rein:true}),TT('weste','#a07a2c',{gewebe:'tweed'}),TT('fliege',{farbe:'#7a2a2a',gewebe:'seide'}),TT('sakko','#33493f',{gewebe:'tweed'})]},o),'#33493f','#a07a2c','#3c4a40');
export const dame=(b,o={})=>{const m=new Mensch({gesicht:'Dame69',frau:true,alter:42,groesse:1.67,gewicht:.44,haut:'#e4b79d',haar:'dutttief',haarfarbe:'#8a4420',brauenfarbe:'#6b3418',auge:'#4c7a62',lippenfarbe:'#b8434e',hut:{form:'hut',farbe:'#4a1f66',band:'#e2b33a',krempe:.075},teile:[TT('stiefel','#2c1836'),TT('hemdstehkragen','#7b3fa0',{gewebe:'seide',rein:'rock'}),TT('langrock','#6a3390',{gewebe:'seide'})],...o});saum(m,'#7b3fa0');m.feder=feder_(b,'#f0e4f6',[.080,.085,-.02],.95);m.feder.rotation.y=.35;m.kopf.add(m.feder);b.add(m);return m};
export const neuer=(b,o={})=>hemd(neu(b,{gesicht:'Neu69',alter:22,groesse:1.78,gewicht:.46,muskel:.4,herkunft:[.35,.65,0],haut:'#c08a5e',haar:'pilz',haarfarbe:'#100d0e',brauenfarbe:'#120e0d',brauen:8,auge:'#3a2212',bart:null,teile:[TT('halbschuh','#3a2a20'),TT('stoffhose','#4a4e58',{gewebe:'wolle'}),TT('hemdzu','#f6f1e4',{rein:true}),TT('fliege',{farbe:'#d0562a',gewebe:'baumwolle'}),TT('sakko','#7fb6dd',{gewebe:'tuch'})]},o),'#7fb6dd','#4a4e58');
// Statisten: a Dockarbeiter mit Schiebermütze (später auf der Leiter), c Mann mit Melone, d Frau in Moosgrün
export const gastA=(b,o={})=>neu(b,{gesicht:'GastA69',alter:38,groesse:1.76,gewicht:.52,muskel:.6,haut:'#c98f68',haar:'kurz',haarfarbe:'#3a2417',auge:'#4a3a28',bart:'dreitage',hut:{form:'schiebermuetze',farbe:'#5a5648'},teile:[TT('schnuerstiefel','#3a2a1e'),TT('stoffhose','#3d4250',{gewebe:'wolle'}),TT('hemdarbeit','#8d9aa2',{rein:true}),TT('weste','#4a5a4c',{gewebe:'wolle'}),TT('hosentraeger','#2b2320')].slice(0,4)},o);
export const gastC=(b,o={})=>hemd(neu(b,{gesicht:'GastB69',alter:47,groesse:1.80,gewicht:.40,haut:'#5f3a26',haar:'kurz',haarfarbe:'#16110f',auge:'#2c1a10',bart:'schnauz',bartfarbe:'#16110f',hut:{form:'melone',farbe:'#26242a'},teile:[TT('halbschuh','#1c1a1c'),TT('stoffhose','#33363e',{gewebe:'wolle'}),TT('hemdzu','#e8e2d2',{rein:true}),TT('sakko','#55585f',{gewebe:'tweed'})]},o),'#55585f','#33363e');
export const gastD=(b,o={})=>{const m=neu(b,{gesicht:'GastC69',frau:true,alter:30,groesse:1.63,gewicht:.40,haut:'#e0ae8e',haar:'dutt',haarfarbe:'#5b3a20',auge:'#5a6a44',lippenfarbe:'#b2584f',teile:[TT('stiefel','#3a2a24'),TT('hemdstehkragen','#ddd3bd',{rein:'rock'}),TT('langrock','#55654a',{gewebe:'wolle'})]},o);saum(m,'#ddd3bd');return m};
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'69',{r,rot:.05,blinz:.6,unruhe:.25,...o});
R('beiss',{jawOpen:.86,mouthUpperUp:.40,mouthLowerDown:.28,eyeBlink:1,browInnerUp:.35,browOuterUp:.30,cheekSquint:.25},{blinz:0,unruhe:0});
R('zu',{jawOpen:.0,mouthPress:.35,mouthStretch:.30,eyeBlink:.75,browDown:.25,noseSneer:.12},{blinz:0});
R('baff',{browInnerUp:.65,browOuterUp:.90,eyeWide:.50,jawOpen:.32,mouthFunnel:.10},{blinz:.1});
R('schock',{browInnerUp:.80,browOuterUp:.95,eyeWide:.62,jawOpen:.55,mouthFunnel:.12},{blinz:0});
R('frech',{mouthSmile:.50,mouthSmileLeft:.36,cheekSquint:.32,eyeSquint:.20,browOuterUpLeft:.55,browDownRight:.12},{rot:.06});
R('charme',{mouthSmile:.66,browOuterUp:.32,cheekSquint:.34,eyeSquint:.12,mouthUpperUp:.10},{rot:.08});
R('ernst',{browDown:.30,mouthPress:.25,mouthShrugLower:.12},{blinz:.4,unruhe:.1});
R('empoert',{browOuterUpLeft:.75,browDown:.42,jawOpen:.22,noseSneer:.20,mouthFrown:.22,eyeWide:.15},{blinz:.2});
R('wut',{browDown:.72,noseSneer:.42,mouthPress:.38,mouthStretch:.20,eyeSquint:.16,mouthFrown:.25},{rot:.15,blinz:.1});
R('zerr',{browDown:.60,noseSneer:.40,jawOpen:.16,mouthStretch:.62,mouthUpperUp:.30,mouthLowerDown:.40,eyeSquint:.35,cheekSquint:.35},{rot:.20,blinz:.1});
R('hunger',{browInnerUp:.70,mouthFrown:.26,mouthPress:.12,browOuterUp:.12},{blinz:.5});
R('ertappt',{browInnerUp:.80,browOuterUp:.35,mouthStretch:.42,mouthPress:.25,mouthSmile:.20,eyeWide:.16},{rot:.30,blinz:.5});
R('riecht',{mouthSmile:.45,eyeBlink:.62,browInnerUp:.45,browOuterUp:.30,noseSneer:.14,cheekSquint:.20},{blinz:0});
R('hae',{browOuterUpRight:.85,browInnerUp:.20,browDownLeft:.45,mouthPress:.15,mouthLeft:.20,mouthUpperUp:.08},{blinz:.3});
R('schleich',{browOuterUp:.35,mouthPress:.30,mouthSmile:.25,eyeWide:.10,mouthPucker:.12},{unruhe:.5,blinz:.4});
R('starr',{browInnerUp:.70,browOuterUp:.80,eyeWide:.55,mouthPress:.30,cheekPuff:.28},{blinz:0,unruhe:.02});
R('kraft',{browDown:.40,browInnerUp:.30,mouthStretch:.55,mouthPress:.20,eyeSquint:.40,jawOpen:.08,cheekPuff:.20},{rot:.25,blinz:.2});
R('misstrau',{browDownLeft:.50,browOuterUpRight:.45,eyeSquint:.35,mouthPucker:.18,mouthPress:.15},{blinz:.3});
R('froh',{mouthSmile:.62,browOuterUp:.24,browInnerUp:.14,cheekSquint:.32,eyeSquint:.10},{rot:.10});
R('lacht',{mouthSmile:.95,jawOpen:.36,cheekSquint:.55,eyeSquint:.36,browInnerUp:.22,browOuterUp:.32,mouthUpperUp:.36},{rot:.14,blinz:.3});
R('stolz',{mouthSmile:.50,browOuterUp:.42,eyeSquint:.16,cheekSquint:.25,mouthPress:.10},{rot:.05});
R('ruhig',{mouthSmile:.14,browInnerUp:.06},{unruhe:.15});
R('geniess',{eyeBlink:.72,mouthSmile:.40,browInnerUp:.35,browOuterUp:.20},{blinz:0});
R('starrt',{browInnerUp:.55,browOuterUp:.65,eyeWide:.40,jawOpen:.12},{blinz:0,unruhe:.03});
R('duck',{browInnerUp:.75,browOuterUp:.35,mouthStretch:.55,eyeSquint:.40,mouthPress:.10},{blinz:.2});
R('jagd',{jawOpen:.80,mouthUpperUp:.30,mouthSmile:.20,browInnerUp:.50,browOuterUp:.70,eyeWide:.40},{blinz:0});
R('zuckt',{browOuterUp:.60,browInnerUp:.20,mouthPress:.20,eyeWide:.18},{blinz:.1,unruhe:.05});
R('klage',{browDown:.48,browOuterUpLeft:.35,jawOpen:.40,mouthUpperUp:.22,mouthSmile:.10,noseSneer:.20},{rot:.14,blinz:.1});
R('schluckt',{browInnerUp:.85,browOuterUp:.30,mouthPress:.40,mouthStretch:.25,mouthFrown:.20},{blinz:.7});
R('haemisch',{mouthSmile:.72,browDown:.25,browOuterUp:.30,cheekSquint:.36,eyeSquint:.25,mouthUpperUp:.12},{rot:.06});
R('ergeben',{eyeBlink:1,browInnerUp:.80,mouthPress:.35,mouthFrown:.30},{blinz:0,unruhe:0});
R('einauge',{eyeBlinkLeft:1,eyeBlinkRight:.12,browInnerUp:.55,browOuterUpRight:.75,mouthPress:.25,mouthFrown:.10},{blinz:0});
R('frost',{mouthSmile:.55,mouthStretch:.35,browInnerUp:.45,browOuterUp:.55,eyeWide:.50,jawOpen:.08},{blinz:0,unruhe:.02});
R('feier',{mouthSmile:.22,browOuterUp:.45,browInnerUp:.15,eyeSquint:.05,mouthPress:.10},{blinz:.3});
R('fassungslos',{browInnerUp:.75,browOuterUp:.55,jawOpen:.36,mouthFrown:.20,eyeWide:.35},{blinz:.3});
R('fleht',{browInnerUp:1,browOuterUp:.15,jawOpen:.14,mouthFrown:.35,mouthStretch:.20,eyeWide:.10},{blinz:.4});
R('aha',{browInnerUp:.50,browOuterUp:.80,jawOpen:.30,mouthSmile:.35,eyeWide:.30},{blinz:.1});
R('jubel',{mouthSmile:.95,jawOpen:.48,cheekSquint:.50,browInnerUp:.40,browOuterUp:.60,mouthUpperUp:.32},{rot:.14,blinz:.3});
R('schielt',{jawOpen:.80,mouthUpperUp:.34,mouthLowerDown:.22,browInnerUp:.75,browOuterUp:.70,eyeWide:.35},{blinz:0,unruhe:0});
R('ruft',{jawOpen:.50,browOuterUp:.55,browInnerUp:.35,eyeWide:.35,mouthUpperUp:.20},{blinz:0});
// Mimikfolge. blickgrenze: Augen rollen nicht unter das Oberlid
export const mf=(m,t,l,o={kopf:false},v=3.45,hoch=.06)=>{if(m._schau&&m._schau[1]>0)m._schau[1]=.05*Math.tanh(m._schau[1]/.05);const e=m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'69',...r]),o);if(m._blick){m._blick[0]=Math.max(-.42,Math.min(.42,m._blick[0]));if(m._blick[1]>hoch){m._blick[1]=hoch}m._dreck=true}return e};
