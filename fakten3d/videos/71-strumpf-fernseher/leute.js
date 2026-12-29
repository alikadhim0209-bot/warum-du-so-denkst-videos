// Figuren: Papa, Mama, Maja (1962 und 1970), Nachbarn. Ausdrücke des Films
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
export {Mensch};
const G=registriereGesicht;
G('Papa71',{'eyes/eye-scale':.10,'head/head-oval':.34,'head/head-rectangular':.22,'head/head-scale-horiz':-.10,'head/head-scale-vert':.10,'forehead/forehead-scale-vert':-.15,'nose/nose-scale-vert':.10,'nose/nose-point':.22,'nose/nose-hump':.10,'nose/nose-scale-horiz':.04,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.20,'mouth/mouth-lowerlip-volume':.16,'cheek/cheek-bones':.34,'cheek/cheek-volume':-.06,'chin/chin-width':.04,'chin/chin-prominent':.20,'ears/ear-wing':.55,'ears/ear-scale':.18,'eyebrows/eyebrows-angle':.14});
G('Mama71',{'eyes/eye-scale':.16,'head/head-round':.52,'head/head-fat':.22,'forehead/forehead-scale-vert':-.25,'nose/nose-scale-vert':-.14,'nose/nose-point':.20,'nose/nose-scale-horiz':-.10,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.28,'mouth/mouth-lowerlip-volume':.30,'mouth/mouth-upperlip-volume':.18,'mouth/mouth-dimples':.7,'cheek/cheek-volume':.50,'cheek/cheek-bones':.40,'chin/chin-width':-.18,'chin/chin-prominent':.04,'eyebrows/eyebrows-angle':.10});
G('Maja71',{'eyes/eye-scale':.18,'head/head-oval':.30,'nose/nose-scale-vert':-.20,'nose/nose-point':.34,'nose/nose-scale-horiz':-.04,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'cheek/cheek-volume':.30,'chin/chin-width':-.18,'ears/ear-wing':.25});
G('Glatz71',{'head/head-square':.44,'head/head-fat':.4,'nose/nose-volume':.44,'nose/nose-scale-horiz':.24,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.24,'cheek/cheek-volume':.42,'chin/chin-width':.40});
G('Opa71',{'head/head-oval':.5,'nose/nose-scale-vert':.3,'nose/nose-hump':.4,'mouth/mouth-angles':.2,'cheek/cheek-bones':.4,'chin/chin-prominent':.2});
G('Oma71',{'head/head-round':.7,'nose/nose-volume':.2,'mouth/mouth-angles':.3,'cheek/cheek-volume':.4});
G('Fraeul71',{'eyes/eye-scale':.14,'head/head-oval':.5,'nose/nose-scale-horiz':-.1,'mouth/mouth-lowerlip-volume':.3,'cheek/cheek-bones':.6,'chin/chin-width':-.2});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
// Dunkler Punkt auf der Brust (eingebackene Verschattung im Strick) weg: vorn am Oberkörper überall hell
const brustHell=m=>{m.traverse(o=>{if(o.isSkinnedMesh&&/hose/.test(o.name)&&o.geometry.attributes.ao&&!o.geometry.attributes.ao._h){const g=o.geometry,n=g.attributes.ao.clone(),p=g.attributes.position;n._h=true;for(let i=0;i<n.count;i++)if(p.getY(i)>.80)n.setX(i,.95);g.setAttribute('ao',n);return}if(!o.isSkinnedMesh||!/^(tanktop|kleid|pullover|bluse|hemd)/.test(o.name))return;const g=o.geometry,a=g.attributes.ao,p=g.attributes.position;if(!a||a._hell71)return;const n=a.clone();n._hell71=true;const hy=m.groesse||1.7;for(let i=0;i<n.count;i++){const y=p.getY(i)/hy;if(y>.60&&y<.84&&p.getZ(i)>.0&&Math.abs(p.getX(i))<.115*hy)n.setX(i,Math.max(n.getX(i),.97))}g.setAttribute('ao',n)});return m};
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return brustHell(m)};
export function patch(o,key,code,kopf=''){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);const da=q.vertexShader.includes('varying vec3 vTa;');if(!da)q.vertexShader='varying vec3 vTa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa=position;');q.fragmentShader=(da?'':'varying vec3 vTa;\n')+kopf+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)};mt.customProgramCacheKey=()=>key+(vor.customProgramCacheKey?.call(vor)??'')}
const auf=(m,re,key,code,kopf)=>{m.traverse(o=>{if(o.isSkinnedMesh&&re.test(o.name))patch(o,key,code,kopf)});return m};
export const HIMMEL='#6fb1de',SMARAGD='#0c7450',ROT='#d3161c',VIOLETT='#6d3a9c';
const PA={gesicht:'Papa71',groesse:1.86,gewicht:.24,muskel:.40,haut:'#dba98a',haar:'scheitel',haarfarbe:'#3a2114',brauen:8,brauenfarbe:'#2c180e',auge:'#6b4322',sommersprossen:.35};
const paT=[TT('halbschuh','#8a4a34',{gewebe:'wolle',muster:'karo',farbe2:'#2f3f55'}),TT('hemdzu','#f4f2ec',{rein:true})];
// Die Engine lässt Hosenflächen unter dem Pullunder weg und schneidet dabei gezackt bis unter den Saum. Diese Dreiecke kommen zurück, aber nur knapp unter dem Saum
let voll=null;const hoseGanz=m=>{const h=m.teile&&Object.values(m.teile).find(q=>q?.isSkinnedMesh&&/^stoffhose/.test(q.name));if(!h)return m;if(!voll){const z=new Mensch({...PA,haar:'glatze',bart:undefined,teile:[paT[0],TT('stoffhose','#22335c')]});voll=Object.values(z.teile).find(q=>q?.isSkinnedMesh&&/^stoffhose/.test(q.name)).geometry}
  const g=h.geometry,A=g.index.array,F=voll.index.array,p=g.attributes.position;if(voll.attributes.position.count!==p.count){console.log('HOSE passt nicht',voll.attributes.position.count,p.count);return m}
  const da=new Set();for(let i=0;i<A.length;i+=3)da.add(A[i]+'_'+A[i+1]+'_'+A[i+2]);const neu=[];for(let i=0;i<F.length;i+=3){if(da.has(F[i]+'_'+F[i+1]+'_'+F[i+2]))continue;if(Math.max(p.getY(F[i]),p.getY(F[i+1]),p.getY(F[i+2]))<HO)neu.push(F[i],F[i+1],F[i+2])}
  const K=new (A.constructor)(A.length+neu.length);K.set(A);K.set(neu,A.length);const alt=g.groups.slice();g.setIndex(new T.BufferAttribute(K,1));if(alt.length)g.addGroup(A.length,neu.length,alt[0].materialIndex);return m};const HO=1.045;
const saum=m=>hoseGanz(auf(m,/^hemd/,'saum71','if(vTa.y<1.02&&abs(vTa.x)<.21)discard;'));
// Pullunder endet auf Hüfthöhe, sonst rutscht er im Sitzen wie ein Badeanzug zwischen die Beine. Bündchen dunkler abgesetzt
const BUND='if(vTa.y<1.0)discard;if(vTa.y<1.022)diffuseColor.rgb*=.86;';
export const papa=(b,o={})=>auf(saum(neu(b,{...PA,alter:38,teile:[paT[0],TT('stoffhose','#22335c'),paT[1],TT('tanktop',HIMMEL,{gewebe:'strick'})]},o)),/^tanktop/,'bund71',BUND);
export const papa70=(b,o={})=>{const m=neu(b,{...PA,alter:46,graue:.22,haarlaenge:1.3,bart:'kotelett',bartfarbe:'#6b5a50',teile:[paT[0],TT('stoffhose','#3c4048'),paT[1],TT('tanktop',HIMMEL,{gewebe:'strick'})]},o);
  // gestopfter Flicken am Bauch
  saum(m);return auf(m,/^tanktop/,'flick71',BUND+`{vec2 q=vTa.xy-vec2(.055,1.075);if(vTa.z>.0&&abs(q.x)<.034&&abs(q.y)<.030){float k=step(.5,fract(q.x*110.))*.5+step(.5,fract(q.y*110.))*.5;diffuseColor.rgb=mix(vec3(.10,.20,.42),vec3(.20,.33,.60),k);if(abs(q.x)>.030||abs(q.y)>.026)diffuseColor.rgb*=.55;}}`)};
const MA={gesicht:'Mama71',frau:true,groesse:1.66,gewicht:.72,haut:'#e9bfa6',haarfarbe:'#c08a3e',brauen:4,brauenfarbe:'#8a5f30',auge:'#4f86b8',lippenfarbe:'#c2605c'};
// Lange Ärmel unter dem Kleid: Bluse mit weißem Kragen, Ärmel in der Farbe des Kleids
const aermel=(m,key,ein,kopf='')=>auf(m,/^(bluse|pullover)/,'aer71'+key,ein,kopf);
const vek=f=>{const q=new T.Color(f);return `vec3(${q.r.toFixed(3)},${q.g.toFixed(3)},${q.b.toFixed(3)})`};
const kragen=(m,c)=>auf(m,/^kleid/,'krag71'+c,`{float r=length(vTa.xz-vec2(0.,.0));float y=vTa.y;if(y>${c})diffuseColor.rgb=vec3(.90,.89,.85);}`);
export const mama=(b,o={})=>aermel(neu(b,{...MA,alter:35,haar:'bob',haarlaenge:1,teile:[TT('ballerinas','#2f5fae'),TT('bluse','#f4f1e8',{gewebe:'wolle'}),TT('kleid',SMARAGD)]},o),'g',`if(abs(vTa.x)>.155||vTa.y<1.32)diffuseColor.rgb=${vek(SMARAGD)};`);
const MU=`float h71(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 kreis71(vec2 p,vec3 a,vec3 b,vec3 c,vec3 d){vec2 g=floor(p),f=fract(p)-.5;float r=length(f)*2.;float k=mod(g.x+g.y,2.);vec3 o=a;if(r<.92)o=k<.5?b:c;if(r<.62)o=k<.5?d:a;if(r<.32)o=k<.5?c:b;return o;}`;
const muster=(m,key,s,...F)=>{const c=F.map(f=>{const q=new T.Color(f);return `vec3(${q.r.toFixed(3)},${q.g.toFixed(3)},${q.b.toFixed(3)})`}).join(',');return auf(m,/^(kleid|pullover)/,'mu71'+key,`{float w=atan(vTa.x,vTa.z);vec2 q=vec2(w*1.27,vTa.y*${s}.);if(abs(vTa.x)>.22&&vTa.y>.9)q=vec2(vTa.x*${s}.,vTa.y*${s}.);diffuseColor.rgb=kreis71(q,${c});}`,MU)};
export const mama70=(b,o={})=>muster(neu(b,{...MA,alter:43,haar:'schulter',teile:[TT('ballerinas','#5a2f7a'),TT('pullover',VIOLETT),TT('kleid',VIOLETT)]},o),'v',7,'#5b2c86','#b79ad6','#e9dff2','#7e4bb0');
const MJ={gesicht:'Maja71',frau:true,haut:'#e0b092',haarfarbe:'#3a2114',brauen:3,brauenfarbe:'#2c180e',auge:'#6b4322'};
export const maja=(b,o={})=>neu(b,{...MJ,alter:9,groesse:1.32,gewicht:.26,haar:'zoepfe',gummi:'#22335c',teile:[TT('ballerinas','#2b2f3a'),TT('kniestruempfe','#f2f1ec'),TT('rock','#22335c'),TT('pullover',ROT,{gewebe:'strick'})]},o);
export const maja70=(b,o={})=>muster(neu(b,{...MJ,alter:17,groesse:1.68,gewicht:.36,haar:'lang',teile:[TT('ballerinas','#7a3a18'),TT('pullover','#d9731f'),TT('kleid','#d9731f')]},o),'o',8,'#c85f14','#f0b04a','#f7e6c4','#8a3f12');
// Nachbarn. jahr 62 / 70 ändert nur Kleinigkeiten
export const glatz=(b,o={})=>neu(b,{gesicht:'Glatz71',alter:48,groesse:1.74,gewicht:.92,bauch:.5,haut:'#cf9676',haar:'glatze',brauen:10,brauenfarbe:'#4a3020',auge:'#5a7a8a',teile:[TT('halbschuh','#3a2a24'),TT('stoffhose','#4a4f58'),TT('hemdzu','#e8d9a8',{rein:true}),TT('hosentraeger','#8a2f2a')]},o);
export const opa=(b,o={})=>neu(b,{gesicht:'Opa71',alter:74,groesse:1.70,gewicht:.36,haut:'#d9ab90',haar:'kranz',haarfarbe:'#d8d4cc',brauenfarbe:'#cfcac0',auge:'#5f86a0',brille:'rund',teile:[TT('halbschuh','#3a2a24'),TT('stoffhose','#4b4a42'),TT('hemdzu','#dfe6ea',{rein:true}),TT('strickjacke','#8a6a3a')]},o);
export const oma=(b,o={})=>neu(b,{gesicht:'Oma71',frau:true,alter:72,groesse:1.56,gewicht:.62,haut:'#e3b8a0',haar:'dutt',haarfarbe:'#dcd8d2',brauenfarbe:'#b8b0a4',auge:'#5f7f6a',teile:[TT('halbschuh','#3a2a24'),TT('pullover','#5f7f9c'),TT('kleid','#5f7f9c')]},o);
export const fraeulein=(b,o={})=>neu(b,{gesicht:'Fraeul71',frau:true,alter:27,groesse:1.67,gewicht:.32,haut:'#c98f6c',haar:'dutt',haarfarbe:'#17110f',brauenfarbe:'#17110f',auge:'#3a2416',lippenfarbe:'#a8423e',teile:[TT('ballerinas','#2a2a2e'),TT('pullover','#e0b23a'),TT('kleid','#e0b23a')]},o);
export const laeufer=(b,o={})=>neu(b,{gesicht:41,frau:false,alter:33,haar:'kurz',haarfarbe:'#7a5a34',hut:{form:'schiebermuetze',farbe:'#8a6a42'},teile:[TT('halbschuh','#2a211c'),TT('stoffhose','#3f454f'),TT('hemdzu','#e9e4d6'),TT('mantel','#7a6a50')]},o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'71',{r,rot:.06,blinz:.6,unruhe:.25,...o});
R('zunge',{tongueOut:.62,jawOpen:.10,mouthLeft:.30,mouthSmileLeft:.30,mouthPucker:.10,browInnerUp:.12,browDownRight:.40,browOuterUpLeft:.45,eyeWide:.20,cheekSquintLeft:.25},{blinz:.1,unruhe:.12});
R('eifrig',{mouthSmile:.40,mouthPress:.12,browOuterUp:.45,browInnerUp:.20,eyeWide:.16,cheekSquint:.15},{blinz:.3});
R('strahlt',{mouthSmile:.86,jawOpen:.26,mouthUpperUp:.30,cheekSquint:.45,browOuterUp:.60,browInnerUp:.35,eyeWide:.12},{rot:.12,blinz:.3});
R('jubelt',{mouthSmile:.95,jawOpen:.60,mouthUpperUp:.40,cheekSquint:.55,browOuterUp:.80,browInnerUp:.40},{rot:.15,blinz:.2});
R('entsetzt',{browInnerUp:.85,browOuterUp:.70,eyeWide:.55,jawOpen:.50,mouthFunnel:.18,mouthStretch:.12},{blinz:.05});
R('empoert',{browDown:.40,browInnerUp:.30,browOuterUp:.35,eyeWide:.35,jawOpen:.34,mouthFunnel:.15,noseSneer:.15},{rot:.12,blinz:.15});
R('psst',{mouthPucker:.70,mouthFunnel:.30,browOuterUp:.60,browInnerUp:.25,eyeWide:.20},{blinz:.2});
R('hofft',{mouthSmile:.34,browInnerUp:.55,browOuterUp:.40,eyeWide:.22,jawOpen:.05,mouthPress:.05},{blinz:.35});
R('staunt',{browInnerUp:.55,browOuterUp:.80,eyeWide:.40,jawOpen:.24,mouthFunnel:.10},{blinz:.15});
R('ernst',{browDown:.18,browOuterUp:.25,mouthPress:.25,eyeSquint:.10,mouthPucker:.10},{blinz:.35,unruhe:.15});
R('augeL',{eyeBlinkLeft:.95,cheekSquintLeft:.5,mouthLeft:.25,mouthPress:.2,browOuterUpRight:.6,browDownLeft:.4},{blinz:0});
R('augeR',{eyeBlinkRight:.95,cheekSquintRight:.5,mouthRight:.25,mouthPress:.2,browOuterUpLeft:.6,browDownRight:.4},{blinz:0});
R('schmal',{eyeSquint:.62,browDown:.42,browOuterUpLeft:.35,mouthPress:.30,mouthLeft:.20},{blinz:.3,unruhe:.12});
R('sinkt',{browInnerUp:.80,mouthFrown:.35,mouthShrugLower:.30,mouthPress:.15,eyeSquint:.05},{blinz:.6});
R('wild',{browDown:.55,eyeWide:.20,mouthPress:.32,mouthSmileRight:.18,noseSneer:.18,jawForward:.2},{blinz:.15,unruhe:.08});
R('kraft',{browDown:.45,cheekPuff:.35,mouthPress:.50,eyeSquint:.26,browInnerUp:.15},{rot:.25,blinz:.2});
R('baff',{browInnerUp:.80,browOuterUp:.90,eyeWide:.62,jawOpen:.50,mouthFunnel:.14},{blinz:0,unruhe:.05});
R('wut',{browDown:.72,eyeSquint:.20,eyeWide:.12,noseSneer:.36,mouthPress:.25,mouthFrown:.34,jawOpen:.06},{rot:.55,blinz:.1,unruhe:.05});
R('trotz',{browDown:.46,mouthPress:.42,mouthFrown:.26,mouthShrugLower:.32,noseSneer:.16},{rot:.42,blinz:.3});
R('misstrau',{eyeSquint:.50,browDownRight:.45,browOuterUpLeft:.70,mouthPress:.25,mouthFrown:.12},{blinz:.35,unruhe:.2});
R('sieg',{mouthSmile:.78,mouthSmileLeft:.18,eyeSquint:.30,cheekSquint:.42,browOuterUpLeft:.72,browDownRight:.18},{blinz:.35});
R('pustet',{mouthPucker:.85,mouthFunnel:.30,cheekPuff:.35,eyeSquint:.30,browOuterUpLeft:.55},{blinz:.2});
R('kichert',{mouthSmile:.88,mouthPress:.10,jawOpen:.12,cheekSquint:.55,eyeSquint:.40,browOuterUp:.35},{rot:.15,blinz:0});
R('stirbt',{mouthSmile:.42,jawOpen:.20,browInnerUp:.45,browOuterUp:.45,eyeWide:.30},{blinz:0});
R('kling',{browInnerUp:.75,browOuterUp:.95,eyeWide:.68,jawOpen:.44,mouthFunnel:.10},{blinz:0,unruhe:.05});
R('grell',{jawOpen:.30,mouthSmile:.72,browOuterUp:.50,cheekSquint:.3},{});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
