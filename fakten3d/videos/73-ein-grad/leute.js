// Figuren: Nora (friert), Murat (schwitzt), Hausmeister, zwei Kollegen, drei Heizungsprofis. Ausdrücke des Films
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {shirtMarke} from '../../engine/marke.js';
export {Mensch};
const G=registriereGesicht;
G('Nora73',{'eyes/eye-scale':.06,'head/head-invertedtriangular':.42,'head/head-oval':.30,'forehead/forehead-scale-vert':-.10,'nose/nose-scale-horiz':-.14,'nose/nose-scale-vert':-.10,'nose/nose-point':.26,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.18,'mouth/mouth-upperlip-volume':.10,'cheek/cheek-bones':.62,'cheek/cheek-volume':.02,'chin/chin-width':-.34,'chin/chin-prominent':.14});
G('Murat73',{'eyes/eye-scale':.02,'head/head-rectangular':.40,'head/head-square':.14,'nose/nose-scale-horiz':.12,'nose/nose-scale-vert':.14,'nose/nose-greek':.20,'nose/nose-volume':.10,'mouth/mouth-scale-horiz':.36,'mouth/mouth-angles':.26,'mouth/mouth-dimples':.3,'cheek/cheek-bones':.42,'cheek/cheek-volume':.06,'chin/chin-width':.22,'chin/chin-prominent':.26});
G('Haus73',{'eyes/eye-scale':-.02,'head/head-round':.46,'head/head-square':.30,'nose/nose-scale-horiz':.38,'nose/nose-volume':.26,'nose/nose-scale-vert':.04,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.30,'mouth/mouth-laugh-lines':.45,'cheek/cheek-volume':.44,'cheek/cheek-bones':.24,'chin/chin-width':.30});
G('KolA73',{'head/head-round':.5,'nose/nose-point':.2,'mouth/mouth-angles':.2,'cheek/cheek-volume':.3});
G('KolB73',{'head/head-oval':.5,'nose/nose-hump':.3,'mouth/mouth-scale-horiz':.1,'cheek/cheek-bones':.3});
G('Profi1_73',{'eyes/eye-scale':.06,'head/head-square':.26,'head/head-round':.24,'nose/nose-scale-vert':-.04,'nose/nose-point':.14,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.24,'cheek/cheek-bones':.50,'cheek/cheek-volume':.20,'chin/chin-width':.10});
G('Profi2_73',{'eyes/eye-scale':.02,'head/head-oval':.62,'nose/nose-scale-vert':.24,'nose/nose-hump':.22,'nose/nose-point':.10,'mouth/mouth-scale-horiz':-.04,'cheek/cheek-bones':.36,'cheek/cheek-volume':-.22,'chin/chin-width':-.10,'ears/ear-wing':.2});
G('Profi3_73',{'eyes/eye-scale':.08,'head/head-round':.40,'nose/nose-scale-horiz':.10,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.24,'cheek/cheek-bones':.30,'chin/chin-width':.06});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export function patch(o,key,code,kopf=''){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);const da=q.vertexShader.includes('varying vec3 vTa;');if(!da)q.vertexShader='varying vec3 vTa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa=position;');q.fragmentShader=(da?'':'varying vec3 vTa;\n')+kopf+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)};mt.customProgramCacheKey=()=>key+(vor.customProgramCacheKey?.call(vor)??'')}
const auf=(m,re,key,code,kopf)=>{m.traverse(o=>{if(o.isSkinnedMesh&&re.test(o.name))patch(o,key,code,kopf)});return m};
export const TUERKIS='#17b3ad',LAVENDEL='#8f93dc',ORANGE='#f2701c',GRUEN='#14573a';
// Schalenden weg: zusammenhängende Stücke, die weit nach unten reichen, aus dem Netz nehmen (für Bauchlage; dort hängen eigene weiche Enden)
function ohneEnden(o){const g=o.geometry=o.geometry.clone(),p=g.attributes.position,I=g.index.array,n=p.count,E=new Map(),q=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4);if(!E.has(k))E.set(k,i);q[i]=E.get(k)}const f=i=>{while(q[i]!==i)i=q[i]=q[q[i]];return i};for(let i=0;i<I.length;i+=3){const a=f(I[i]);for(const j of [1,2]){const c=f(I[i+j]);if(c!==a)q[c]=a}}const lo=new Map();for(let i=0;i<n;i++){const r=f(i);lo.set(r,Math.min(lo.get(r)??9,p.getY(i)))}const N=[],G=g.groups.length?g.groups:[{start:0,count:I.length,materialIndex:0}],neuG=[];const S=[...lo.values()].filter(v=>v<9).sort();for(const gr of G){const s=N.length;for(let i=gr.start;i<gr.start+gr.count;i+=3)if(lo.get(f(I[i]))>1.22)N.push(I[i],I[i+1],I[i+2]);neuG.push([s,N.length-s,gr.materialIndex])}g.setIndex(N);g.clearGroups();if(o.geometry.groups&&Array.isArray(o.material))neuG.forEach(x=>g.addGroup(...x));o.visible=N.length>0;if(!globalThis._sch73){globalThis._sch73=1;console.log('SCHAL',o.name,[...new Set(S.map(v=>v.toFixed(2)))].slice(0,8).join(' '),N.length,I.length)}}
export const nora=(b,{kurz,...o}={})=>{const m=neu(b,{gesicht:'Nora73',frau:true,alter:38,groesse:1.61,gewicht:.26,haut:'#f0c6b2',haar:'pixie',haarfarbe:'#ece1c4',brauen:4,brauenfarbe:'#8f7248',auge:'#7fae6c',sommersprossen:.55,lippenfarbe:'#c9706c',teile:[TT('schnuerstiefel','#8a8d94',{gewebe:'wolle'}),TT('stoffhose','#26345c'),TT('handschuhe','#7d828c'),TT('rolli',LAVENDEL),TT('schal',TUERKIS)]},o);if(kurz)m.traverse(o=>{if(o.isSkinnedMesh&&/^schal/.test(o.name))ohneEnden(o)});return m};
// Palmwedel auf dem Hemd: weiße gefiederte Blätter in der Ruhelage
const PALM=`float hp73(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wedel73(vec2 p){float l=p.y+.42,m=0.;if(l<0.||l>.84)return 0.;float u=l/.84;float q=p.x-.16*u*u;float br=.20*pow(sin(3.1416*pow(u,.75)),.6);float a=abs(q);if(a<.011)return 1.;if(a<br&&fract((l-a*.85)*15.)>.40)m=1.;return m;}
float palm73(vec2 q){float m=0.;vec2 g=floor(q);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=g+vec2(float(i),float(j));vec2 o=c+vec2(.5+.25*(hp73(c)-.5),.35+.25*(hp73(c+7.)-.5))-vec2(0.,.0);float a=(hp73(c+3.)-.5)*2.4;vec2 d=q-o;d=vec2(cos(a)*d.x-sin(a)*d.y,sin(a)*d.x+cos(a)*d.y);m=max(m,wedel73(d*.86));}return m;}`;
export const murat=(b,o={})=>{const m=neu(b,{gesicht:'Murat73',alter:42,groesse:1.85,gewicht:.46,muskel:.5,bauch:.28,haut:'#c98f62',haar:'tolle',haarfarbe:'#17110e',brauen:9,brauenfarbe:'#17110e',auge:'#a8692c',bart:'schnauz',bartfarbe:'#17110e',teile:[TT('sandalen','#5a3a24'),TT('shorts','#1f2f58'),TT('tshirt','#f6f4ee',{rein:true}),TT('hemdkurz',ORANGE)]},o);auf(m,/^tshirt/,'saum73','if(vTa.y<1.12)discard;');
  return auf(m,/^hemdkurz/,'palm73','{vec2 q=vec2(atan(vTa.x,vTa.z)*.20,vTa.y)*4.6;if(abs(vTa.x)>.215&&vTa.y>1.2)q=vec2(vTa.z+.13,vTa.y+vTa.x*.3)*4.6;if(palm73(q)>.5)diffuseColor.rgb=vec3(.90,.88,.82);}',PALM)};
export const hausm=(b,o={})=>{const {zeichen=true,...r}=o;const m=neu(b,{gesicht:'Haus73',alter:62,groesse:1.87,gewicht:.74,muskel:.45,bauch:.62,haut:'#7a4a30',haar:'kraus',haarfarbe:'#efece6',brauen:9,brauenfarbe:'#e6e2da',auge:'#4a2a18',bart:'voll',bartfarbe:'#efece6',hut:{form:'muetze',farbe:'#7b1f33'},teile:[TT('schnuerstiefel','#33302e'),TT('arbeitshose',GRUEN),TT('tshirt','#8d9199',{rein:true}),TT('arbeitsjacke',GRUEN)]},r);if(zeichen)m.z=shirtMarke(m,'arbeitsjacke','ali-clips',{breite:.284,seite:-.008,farbe:'#fff3d6',hoch:-.02});return m};
export const kolA=(b,o={})=>neu(b,{gesicht:'KolA73',frau:true,alter:34,groesse:1.66,gewicht:.45,haut:'#d9a582',haar:'dutt',haarfarbe:'#5b3820',brauenfarbe:'#4a2c18',auge:'#5a4a2a',teile:[TT('ballerinas','#2f3340'),TT('stoffhose','#3d4456'),TT('pullover','#c9d56a')]},o);
export const kolB=(b,o={})=>neu(b,{gesicht:'KolB73',alter:55,groesse:1.79,gewicht:.45,haut:'#e2b496',haar:'seitenscheitel',haarfarbe:'#a3a5a8',brauenfarbe:'#8a8c90',auge:'#5a7a90',teile:[TT('halbschuh','#2f2a28'),TT('stoffhose','#4a4f5a'),TT('hemdzu','#4aa08a',{rein:true})]},o);
export const profi1=(b,o={})=>neu(b,{gesicht:'Profi1_73',frau:true,alter:41,groesse:1.74,gewicht:.55,muskel:.6,haut:'#e6b497',haar:'flechtzopf',haarfarbe:'#8a3a1e',brauenfarbe:'#6b2e18',auge:'#4f7f86',teile:[TT('schnuerstiefel','#4a3428'),TT('arbeitshose','#39414e'),TT('tshirt','#e9e4d8',{rein:true}),TT('arbeitsjacke','#2463b4')]},o);
export const profi2=(b,o={})=>neu(b,{gesicht:'Profi2_73',alter:49,groesse:1.80,gewicht:.24,haut:'#d9a98a',haar:'glatze',brauen:7,brauenfarbe:'#5a4030',auge:'#6a7f5a',brille:'horn',teile:[TT('schnuerstiefel','#4a3428'),TT('arbeitshose','#39414e'),TT('tshirt','#e9e4d8',{rein:true}),TT('arbeitsjacke','#8b9098')]},o);
export const profi3=(b,o={})=>neu(b,{gesicht:'Profi3_73',alter:25,groesse:1.76,gewicht:.40,muskel:.45,haut:'#9a6240',haar:'lockenoben',haarfarbe:'#120e0c',brauenfarbe:'#120e0c',auge:'#3f2616',teile:[TT('schnuerstiefel','#4a3428'),TT('arbeitshose','#39414e'),TT('tshirt','#e9e4d8',{rein:true}),TT('arbeitsjacke','#c5312c')]},o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'73',{r,rot:.05,blinz:.6,unruhe:.22,...o});
R('zunge',{tongueOut:.62,jawOpen:.12,mouthSmileLeft:.35,mouthLeft:.25,browInnerUp:.10,browDownRight:.35,browOuterUpLeft:.45,eyeWide:.22,cheekSquintLeft:.2},{blinz:.1,unruhe:.1});
R('selig',{mouthSmile:.86,eyeBlink:.80,cheekSquint:.45,browOuterUp:.45,browInnerUp:.45,jawOpen:.06,mouthUpperUp:.10},{rot:.12,blinz:0});
R('selig2',{mouthSmile:.95,eyeBlink:.98,cheekSquint:.40,browOuterUp:.55,browInnerUp:.55,jawOpen:.22,mouthUpperUp:.22},{rot:.12,blinz:0});
R('froh',{mouthSmile:.75,cheekSquint:.32,browOuterUp:.45,browInnerUp:.22,eyeWide:.08},{rot:.1,blinz:.5});
R('schlau',{mouthSmile:.50,mouthSmileLeft:.30,browOuterUpLeft:.70,browDownRight:.30,eyeSquint:.28,cheekSquint:.25},{blinz:.35});
R('schleich',{mouthPucker:.45,browOuterUp:.55,browInnerUp:.35,eyeWide:.32,mouthSmile:.25},{blinz:.15});
R('baff',{browInnerUp:.72,browOuterUp:.90,eyeWide:.56,jawOpen:.40,mouthFunnel:.10},{blinz:.05,unruhe:.06});
R('platt',{browInnerUp:.78,browOuterUp:.95,eyeWide:.66,jawOpen:.82,mouthStretch:.06},{blinz:0,unruhe:.05});
R('schreck',{browInnerUp:.85,browOuterUp:.70,eyeWide:.62,mouthStretch:.40,jawOpen:.30},{blinz:.05});
R('empoert',{browDown:.40,browInnerUp:.30,browOuterUp:.35,eyeWide:.40,jawOpen:.32,mouthFunnel:.15,noseSneer:.15},{rot:.12,blinz:.1});
R('stur',{browDown:.50,mouthPress:.42,eyeSquint:.22,noseSneer:.18,mouthPucker:.12},{rot:.1,blinz:.2,unruhe:.08});
R('siegt',{mouthSmile:.72,mouthSmileLeft:.20,browOuterUpLeft:.70,browDownRight:.20,eyeSquint:.25,cheekSquint:.35},{blinz:.35});
R('western',{eyeSquint:.70,browDown:.55,mouthPress:.32,mouthLeft:.14,cheekSquint:.20},{blinz:.02,unruhe:.05});
R('wild',{browDown:.45,eyeWide:.32,jawOpen:.36,mouthStretch:.35,noseSneer:.30,mouthUpperUp:.25},{rot:.25,blinz:.05});
R('kraft',{browDown:.62,eyeSquint:.45,mouthStretch:.62,mouthUpperUp:.42,jawOpen:.10,noseSneer:.45,cheekSquint:.4,mouthLowerDown:.35},{rot:.85,blinz:.05,unruhe:.08});
R('aua',{browInnerUp:.75,eyeSquint:.60,mouthStretch:.55,jawOpen:.42,cheekSquint:.4,noseSneer:.3},{rot:.25,blinz:0});
R('klagt',{browInnerUp:.95,browOuterUp:.25,eyeWide:.30,mouthFrown:.45,mouthStretch:.30,jawOpen:.22},{rot:.15,blinz:.2});
R('unschuld',{browInnerUp:.80,browOuterUp:.70,eyeWide:.34,mouthPucker:.85,mouthFunnel:.18},{blinz:.5});
R('ertappt',{mouthSmile:.62,mouthStretch:.42,mouthUpperUp:.30,browInnerUp:.75,browOuterUp:.50,eyeWide:.36},{rot:.25,blinz:.4});
R('braue',{browOuterUpRight:.95,browInnerUp:.10,browDownLeft:.48,mouthPress:.22,mouthLeft:.12,eyeSquint:.10},{blinz:.25,unruhe:.06});
R('prustet',{cheekPuff:.65,mouthPress:.55,mouthSmile:.35,eyeSquint:.35,cheekSquint:.4,browOuterUp:.45},{rot:.3,blinz:0});
R('lacht',{mouthSmile:1,jawOpen:.66,mouthUpperUp:.38,cheekSquint:.62,eyeSquint:.45,browOuterUp:.45,browInnerUp:.25},{rot:.25,blinz:.1});
R('ratlos',{browInnerUp:.72,browOuterUpLeft:.55,browDownRight:.15,mouthLeft:.24,mouthFrown:.16,eyeWide:.12,mouthPucker:.12},{blinz:.7});
R('psst',{mouthPucker:.72,mouthFunnel:.28,browOuterUp:.62,browInnerUp:.30,eyeWide:.20},{blinz:.15});
R('friert',{browInnerUp:.82,mouthStretch:.52,mouthUpperUp:.22,jawOpen:.05,mouthFrown:.15,eyeSquint:.24,cheekSquint:.2},{rot:.2,blinz:.3});
R('stolz',{mouthSmile:.72,browOuterUp:.52,browInnerUp:.18,cheekSquint:.32,eyeSquint:.08},{rot:.06,blinz:.4});
R('gespannt',{browInnerUp:.55,browOuterUp:.62,eyeWide:.42,mouthPress:.30,mouthPucker:.08},{blinz:.05});
R('himmel',{browInnerUp:.70,browOuterUp:.62,eyeWide:.18,mouthPucker:.48,mouthLeft:.15},{blinz:.5});
R('backen',{cheekPuff:.75,mouthPucker:.30,browInnerUp:.65,browOuterUp:.55,eyeWide:.25},{rot:.3,blinz:.4});
R('kichert',{mouthSmile:.88,mouthPress:.12,jawOpen:.10,cheekSquint:.55,eyeSquint:.42,browOuterUp:.35},{rot:.15,blinz:0});
R('ruhig',{browInnerUp:.12,mouthSmile:.14},{unruhe:.15});
R('warm',{mouthSmile:.60,cheekSquint:.32,eyeBlink:.30,browInnerUp:.40,browOuterUp:.30},{rot:.1,blinz:.4});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+(/73$/.test(n)?'':'73'),...r]),o);
