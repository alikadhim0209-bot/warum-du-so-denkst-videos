// Figuren des Films: Gustav, Mila, Fremder A und B, zwei Träger, Mann mit Hut, Oma, Versuchspersonen. Dazu Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
export {Mensch};
export const KI=n=>KNOCHEN.findIndex(k=>k.name===n);
const G=registriereGesicht;
G('Gustav63',{'eyes/eye-scale':.05,'head/head-oval':.55,'head/head-rectangular':.18,'nose/nose-scale-vert':.22,'nose/nose-volume':.30,'nose/nose-hump':.20,'nose/nose-point':-.10,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.34,'mouth/mouth-laugh-lines':.14,'cheek/cheek-bones':.42,'cheek/cheek-volume':.10,'chin/chin-prominent':.18,'chin/chin-width':.05,'ears/ear-scale':.22});
G('Mila63',{'eyes/eye-scale':.16,'head/head-invertedtriangular':.42,'head/head-oval':.18,'nose/nose-scale-horiz':-.18,'nose/nose-point':.22,'nose/nose-scale-vert':-.08,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.22,'mouth/mouth-upperlip-volume':.08,'cheek/cheek-bones':.58,'cheek/cheek-volume':.10,'chin/chin-width':-.36,'chin/chin-cleft':.55,'chin/chin-prominent':.10});
G('FremdA63',{'eyes/eye-scale':.14,'mouth/mouth-lowerlip-volume':.15,'eyebrows/eyebrows-angle':.12,'head/head-oval':.50,'head/head-scale-horiz':-.02,'nose/nose-scale-vert':.02,'nose/nose-scale-horiz':-.08,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.18,'cheek/cheek-bones':.22,'cheek/cheek-volume':-.06,'chin/chin-width':-.12,'forehead/forehead-scale-vert':.10});
G('FremdB63',{'eyes/eye-scale':.03,'head/head-square':.48,'head/head-scale-horiz':.12,'nose/nose-volume':.26,'nose/nose-scale-horiz':.16,'nose/nose-hump':.12,'mouth/mouth-scale-horiz':.22,'mouth/mouth-angles':.12,'cheek/cheek-bones':.30,'chin/chin-width':.26,'chin/chin-prominent':.22,'eyebrows/eyebrows-angle':-.10});
G('Traeger63',{'eyes/eye-scale':.02,'head/head-round':.40,'head/head-square':.30,'head/head-scale-horiz':.18,'nose/nose-volume':.40,'nose/nose-scale-horiz':.26,'mouth/mouth-scale-horiz':.24,'cheek/cheek-volume':.42,'chin/chin-width':.28,'neck/neck-scale-horiz':.2});
G('Jung63',{'eyes/eye-scale':.10,'head/head-rectangular':.30,'head/head-scale-horiz':-.16,'nose/nose-scale-vert':.18,'nose/nose-point':.24,'mouth/mouth-angles':.10,'ears/ear-wing':.45,'ears/ear-scale':.12,'chin/chin-width':-.10,'cheek/cheek-volume':-.18});
G('Hut63',{'eyes/eye-scale':.0,'head/head-rectangular':.34,'head/head-oval':.20,'nose/nose-scale-vert':.16,'nose/nose-greek':.28,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':-.05,'cheek/cheek-bones':.40,'cheek/cheek-volume':-.10,'chin/chin-width':.10,'chin/chin-prominent':.10});
G('Bank63',{'eyes/eye-scale':.04,'head/head-round':.62,'nose/nose-volume':.22,'nose/nose-scale-vert':-.10,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.22,'mouth/mouth-angles':.40,'mouth/mouth-dimples':.24,'cheek/cheek-volume':.44,'cheek/cheek-bones':.28,'chin/chin-width':-.06,'eyebrows/eyebrows-angle':.24});
G('Frau63',{'eyes/eye-scale':.04,'head/head-oval':.44,'head/head-rectangular':.16,'nose/nose-scale-vert':.18,'nose/nose-hump':.22,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.12,'cheek/cheek-bones':.46,'cheek/cheek-volume':.02,'chin/chin-prominent':.16});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
// Innere Stofflage nimmt dort, wo sie nie zu sehen sein darf, die Farbe der äußeren an
export function tarn(m,re,wo,farbe){const f=new T.Color(farbe);m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;patch(o,'ta63'+wo+farbe,`{float x=vTa.x,y=vTa.y,z=vTa.z;if(${wo})diffuseColor.rgb=vec3(${f.r.toFixed(4)},${f.g.toFixed(4)},${f.b.toFixed(4)});}`)});return m}
export function patch(o,key,code,kopf=''){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader='varying vec3 vTa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa=position;');q.fragmentShader='varying vec3 vTa;\n'+kopf+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)};mt.customProgramCacheKey=()=>key+(vor.customProgramCacheKey?.call(vor)??'')}
// Große grüne Blätter auf weißem Kleid
const BLATT=`float hb(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 blatt63(vec2 p,vec3 c){vec2 g=floor(p);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=g+vec2(i,j);float a=hb(q)*6.283,s=.40+.16*hb(q+3.1);vec2 m=q+.5+.34*(vec2(hb(q+7.7),hb(q+9.3))-.5),d=p-m;vec2 r=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);float x=r.x/s;float w=.21*(1.-x*x)*(1.+.35*x);float zack=.018*sin(x*26.);if(abs(x)<1.&&abs(r.y)<w+zack*(1.-abs(x))){vec3 k=mix(vec3(.030,.17,.055),vec3(.09,.32,.10),hb(q+5.));float ri=smoothstep(.012,.004,abs(r.y));float ne=smoothstep(.10,.0,abs(fract((x*3.)+abs(r.y)*7.)-.5));c=mix(k,k*1.9+.03,max(ri,ne*.45));}}return c;}`;
export function blaetter(m){m.traverse(o=>{if(o.isSkinnedMesh&&/^kleid/.test(o.name))patch(o,'blatt63',`{float w=atan(vTa.x,vTa.z);vec2 q=vec2(w*1.55,vTa.y*8.2);diffuseColor.rgb=blatt63(q,diffuseColor.rgb);}`,BLATT)});return m}
// Glut im Gesicht (Mila wird rot)
export function mitGlut(m){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt.call(h,s,r);s.uniforms.uGlut61=U;s.fragmentShader=s.fragmentShader.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut61;').replace('diffuseColor.rgb=c0;',`float gk=smoothstep(5.75,6.35,vRuhe.y);c0*=mix(vec3(1.),vec3(1.0,.60,.62),max(0.,uGlut61)*gk*(.75+.25*smoothstep(7.75,7.2,vRuhe.y)));diffuseColor.rgb=c0;`)};h.customProgramCacheKey=()=>'glut61'+alt.toString().length;h.needsUpdate=true;m._glut=U;return m}
export const glut=(m,w)=>{if(m._glut)m._glut.value=w};
// ---------- Besetzung
export const gustav=(b,o={})=>{const m=neu(b,{gesicht:'Gustav63',alter:65,groesse:1.84,gewicht:.40,bauch:.16,muskel:.42,haut:'#d59f84',haar:'glatze',haarfarbe:'#f4f3ef',graue:1,brauenfarbe:'#fbfaf6',brauen:15,auge:'#5a86b4',bart:null,brille:{form:'rund',farbe:'#5b3417'},teile:[TT('halbschuh','#6e4426'),TT('stoffhose','#3a3f33',{gewebe:'cord'}),TT('hemdzu','#f6f4ee',{rein:true}),TT('fliege',{farbe:'#4f6a35',gewebe:'baumwolle'}),TT('strickjacke','#d6a02c')]},o);tarn(m,/^hemdzu/,'y<1.00','#c08f28');return m};
export const mila=(b,o={})=>{const m=neu(b,{gesicht:'Mila63',frau:true,alter:22,groesse:1.68,gewicht:.36,haut:'#e4b496',haar:'wellen',haarfarbe:'#a8481f',brauenfarbe:'#5a2a16',auge:'#3d8a86',lippenfarbe:'#c4625a',sommersprossen:0,teile:[TT('sneaker','#f3f1ec'),TT('kleid','#fbfaf4'),TT('sakko',{farbe:'#5f86b0',gewebe:'denim'})]},o);blaetter(m);mitGlut(m);return m};
const helmTeile=o=>o.helm?[TT('warnweste',{farbe:'#ff6a1a',dick:.009})]:[],helmHut=o=>o.helm?{hut:{form:'bauhelm',farbe:'#f4f4ef'}}:{};
export const fremdA=(b,o={})=>{const {helm,...r}=o;return neu(b,{gesicht:'FremdA63',alter:25,groesse:1.74,gewicht:.30,muskel:.4,haut:'#dba688',haar:'pilz',haarfarbe:'#a97d38',brauenfarbe:'#76552a',brauen:10,auge:'#6e93ae',bart:null,teile:[TT('sneaker','#f2f0ea'),TT('stoffhose','#cfc0a0',{gewebe:'baumwolle'}),TT('hoodie','#c8262c'),...helmTeile(o)],...helmHut(o)},r)};
export const fremdB=(b,o={})=>{const {helm,...r}=o;return neu(b,{gesicht:'FremdB63',alter:33,groesse:1.88,gewicht:.56,muskel:.62,haut:'#dcab8c',haar:'lockenoben',haarfarbe:'#15110f',brauenfarbe:'#17120f',brauen:12,auge:'#4a3322',bart:'kurz',bartfarbe:'#1a1412',teile:[TT('schnuerstiefel','#2a211c'),TT('jeans','#39424e'),TT('hemdzu','#ddd8ca',{rein:true}),TT('arbeitsjacke','#23503a'),...helmTeile(o)],...helmHut(o)},r)};
export const traeger1=(b,o={})=>neu(b,{gesicht:'Traeger63',alter:46,groesse:1.79,gewicht:.76,muskel:.75,bauch:.35,haut:'#d9a583',haar:'kurz',haarfarbe:'#3a2417',brauenfarbe:'#32200f',brauen:12,auge:'#5a4028',bart:'schnauz',bartfarbe:'#3a2417',teile:[TT('schnuerstiefel','#54402e'),TT('tshirt','#e6e2d8'),TT('latzhose','#7d858c')]},o);
export const traeger2=(b,o={})=>neu(b,{gesicht:'Jung63',alter:21,groesse:1.90,gewicht:.22,muskel:.35,haut:'#e3b799',haar:'strubbel',haarfarbe:'#8a5a30',brauenfarbe:'#6d4524',auge:'#6d8a5a',teile:[TT('schnuerstiefel','#54402e'),TT('tshirt','#e6e2d8'),TT('latzhose','#7d858c')]},o);
export const hutmann=(b,o={})=>neu(b,{gesicht:'Hut63',alter:51,groesse:1.78,gewicht:.46,haut:'#ddb196',haar:'kurz',haarfarbe:'#8a8680',graue:.7,brauenfarbe:'#77736c',auge:'#6a7a80',bart:'schnauz',bartfarbe:'#86827b',hut:{form:'hut',farbe:'#1f2f5e',band:'#11183a'},teile:[TT('halbschuh','#3a2a20'),TT('stoffhose','#7f8388',{gewebe:'wolle'}),TT('hemdzu','#ece7da',{rein:true}),TT('arbeitsjacke','#17616d')]},o);
export const oma=(b,o={})=>neu(b,{gesicht:'Bank63',frau:true,alter:72,groesse:1.62,gewicht:.50,haut:'#dda28c',haar:'dutt',haarfarbe:'#e4e4e6',graue:1,brauenfarbe:'#c4c2c0',auge:'#6c84a0',lippenfarbe:'#bb6a62',teile:[TT('halbschuh','#4a4a50'),TT('langrock','#6e7076'),TT('hemdzu','#f3efe6',{rein:true}),TT('strickjacke','#7f9fc0')]},o);
// ---------- Versuche
export const beige=(b,o={})=>{const {helm,...r}=o;return neu(b,{gesicht:19,alter:29,graue:0,bart:null,brille:false,groesse:1.77,gewicht:.38,haut:'beige',haar:'kurz',haarfarbe:'#5a3f28',auge:'#5a4630',teile:[TT('halbschuh','#5a4634'),TT('stoffhose','#8f8062'),TT('hemdzu','#efe8d6',{rein:true}),TT('jacke','#cdb88e'),...helmTeile(o)],...helmHut(o)},r)};
export const blau=(b,o={})=>{const {helm,...r}=o;return neu(b,{gesicht:33,alter:31,graue:0,brille:false,groesse:1.86,gewicht:.50,haut:'warm',haar:'locken',haarfarbe:'#2a1c14',bart:'kinn',bartfarbe:'#2a1c14',auge:'#3f2f20',teile:[TT('schnuerstiefel','#3a2c22'),TT('jeans','#3a4a62'),TT('pullover','#2d5aa8'),...helmTeile(o)],...helmHut(o)},r)};
export const dame=(b,o={})=>neu(b,{gesicht:'Frau63',frau:true,alter:62,groesse:1.66,gewicht:.46,haut:'#dfb39a',haar:'bob',haarfarbe:'#b9b2a8',graue:.8,brauenfarbe:'#8f877c',auge:'#66786a',lippenfarbe:'#a85c55',teile:[TT('halbschuh','#4a3428'),TT('stoffhose','#4a4a50'),TT('rolli','#c9b9a0'),TT('mantel','#8a3f50',{gewebe:'nylon'})]},o);
export const rucksack=(b,o={})=>neu(b,{gesicht:27,alter:20,graue:0,bart:null,brille:false,groesse:1.80,gewicht:.34,haut:'braun',haar:'kraus',haarfarbe:'#1b1411',auge:'#3a2416',teile:[TT('sneaker','#e9e5da'),TT('jeans','#4a6488'),TT('hoodie','#7a8f52'),TT('rucksack','#c4572e')]},o);
export const stud=(b,i,o={})=>neu(b,[
 {gesicht:52,frau:true,alter:21,graue:0,brille:false,groesse:1.66,gewicht:.36,haut:'bronze',haar:'naturlang',haarfarbe:'#231713',auge:'#46301e',lippenfarbe:'#a9554c',teile:[TT('sneaker','#efece4'),TT('jeans','#3d4c66'),TT('pullover','#1fb3ae')]},
 {gesicht:24,alter:22,graue:0,bart:null,brille:false,groesse:1.78,gewicht:.34,haut:'#d9a27e',haar:'tolle',haarfarbe:'#4a2f1d',brauenfarbe:'#3a2416',brauen:8,auge:'#5c7a86',teile:[TT('sneaker','#efece4'),TT('jeans','#5a6a80'),TT('hoodie','#f2c12e')]},
 {gesicht:61,frau:true,alter:20,graue:0,brille:false,groesse:1.64,gewicht:.40,haut:'dunkel',haar:'dutt',haarfarbe:'#17100d',auge:'#33211a',lippenfarbe:'#9c4b48',teile:[TT('sneaker','#efece4'),TT('jeans','#2f3848'),TT('pullover','#ee86ac')]}][i],o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'63',{r,rot:.08,blinz:.6,unruhe:.25,...o});
R('froh',{mouthSmile:.55,browOuterUp:.22,browInnerUp:.14,cheekSquint:.30,eyeSquint:.10,mouthUpperUp:.08},{rot:.12});
R('strahl',{mouthSmile:.92,jawOpen:.16,cheekSquint:.46,eyeSquint:.16,browInnerUp:.30,browOuterUp:.46,mouthUpperUp:.28},{rot:.16});
R('eifrig',{browOuterUp:.55,browInnerUp:.35,mouthSmile:.38,eyeWide:.12,jawOpen:.08},{rot:.08});
R('stutzt',{browOuterUpRight:.95,browInnerUp:.15,browDownLeft:.40,mouthPress:.30,mouthLeft:.20,eyeSquint:.20},{rot:0,blinz:.3,unruhe:.05});
R('luft',{cheekPuff:1.0,mouthPucker:.30,mouthPress:.60,browInnerUp:.60,browOuterUp:.75,eyeWide:.45},{rot:.4,blinz:.1});
R('ruf',{jawOpen:.55,mouthFunnel:.30,browOuterUp:.55,browInnerUp:.45,eyeWide:.35},{rot:.2,blinz:.2});
R('brumm',{mouthFunnel:.30,mouthPucker:.20,jawOpen:.10,browDown:.12},{rot:0});
R('nett',{mouthSmile:.34,browInnerUp:.18,browOuterUp:.16,cheekSquint:.14},{rot:.05});
R('fragt',{browInnerUp:.55,browOuterUp:.35,mouthSmile:.18,mouthPress:.05},{rot:.04});
R('brust',{cheekPuff:.75,mouthPress:.55,mouthSmile:.35,browInnerUp:.4,browOuterUp:.7,eyeSquint:.35,cheekSquint:.3},{rot:.3,blinz:.1});
R('lacht',{mouthSmile:.95,jawOpen:.42,cheekSquint:.60,eyeSquint:.42,browInnerUp:.25,browOuterUp:.32,mouthUpperUp:.40},{rot:.25,blinz:.3});
R('lachzu',{mouthSmile:1.0,jawOpen:.46,cheekSquint:.75,eyeBlink:.95,browInnerUp:.40,browOuterUp:.30,mouthUpperUp:.42},{rot:.30,blinz:0});
R('schalk',{mouthSmile:.66,mouthSmileLeft:.24,cheekSquint:.40,eyeSquint:.24,browOuterUpLeft:.45,browInnerUp:.08,mouthPress:.08},{rot:.10});
R('spott',{mouthSmile:.50,mouthSmileRight:.22,browOuterUp:.50,eyeSquint:.16,noseSneer:.14,cheekSquint:.25},{rot:.06});
R('prueft',{browDown:.45,eyeSquint:.62,mouthPucker:.20,mouthPress:.25,mouthLeft:.12},{rot:0,blinz:.1,unruhe:.05});
R('triumph',{mouthSmile:.85,jawOpen:.30,browOuterUp:.55,browDown:.10,eyeWide:.16,cheekSquint:.35,mouthUpperUp:.25},{rot:.14,blinz:.3});
R('erwischt',{browInnerUp:.75,browOuterUp:.60,eyeWide:.45,mouthStretch:.55,mouthSmile:.20,jawOpen:.05},{rot:.2,blinz:.2});
R('starr',{browInnerUp:.45,browOuterUp:.70,eyeWide:.36,mouthPress:.12,jawOpen:.03},{rot:0,blinz:0,unruhe:0});
R('baff',{browInnerUp:.65,browOuterUp:.95,eyeWide:.60,jawOpen:.34,mouthFunnel:.10},{rot:.05,blinz:.1});
R('schreck',{browInnerUp:.75,browOuterUp:.65,eyeWide:.60,mouthStretch:.40,jawOpen:.25},{rot:0,blinz:.1});
R('peinlich',{browInnerUp:.80,mouthPress:.30,mouthStretch:.30,mouthSmile:.18,eyeSquint:.12},{rot:.45,blinz:.7});
R('unschuld',{browInnerUp:.70,browOuterUp:.60,mouthPucker:.42,eyeWide:.10},{rot:.05,blinz:.7});
R('grinst',{mouthSmile:.80,cheekSquint:.40,eyeSquint:.20,browOuterUp:.30,mouthUpperUp:.16},{rot:.08});
R('lies',{browInnerUp:.08,mouthPress:.10,eyeSquint:.08},{rot:.02});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
