// Figuren des Films 78: Jan, Lukas, Mia, Mama, Papa, Opa, Versuchsperson, Helfer. Dazu Stirnband, Kinderzöpfe, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,registriereGesicht as G} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE,BAERTE} from '/engine/haare.js';import {kopfPunkte} from '/engine/zubehoer.js';
import {shirtMarke} from '../../engine/marke.js';
const {sin,cos,abs,PI}=Math;
G('Jan78',{'eyes/eye-scale':.10,'head/head-square':.34,'head/head-oval':.10,'nose/nose-scale-horiz':-.08,'nose/nose-scale-vert':.02,'nose/nose-greek':.14,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.16,'cheek/cheek-bones':.40,'chin/chin-prominent':.30,'chin/chin-width':.26,'chin/chin-cleft':.80,'eyebrows/eyebrows-angle':.10});
G('Lukas78',{'eyes/eye-scale':.02,'head/head-oval':.62,'head/head-scale-horiz':-.20,'nose/nose-scale-horiz':-.22,'nose/nose-scale-vert':.18,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.12,'mouth/mouth-lowerlip-volume':.20,'cheek/cheek-bones':.86,'cheek/cheek-volume':-.26,'chin/chin-width':-.24,'chin/chin-height':.12});
G('Mia78',{'eyes/eye-scale':.34,'head/head-round':.62,'nose/nose-scale-vert':-.34,'nose/nose-point':.26,'nose/nose-curve':.36,'nose/nose-scale-horiz':-.10,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.22,'mouth/mouth-lowerlip-volume':.18,'cheek/cheek-volume':.56,'chin/chin-width':-.22});
G('Mama78',{'eyes/eye-scale':.12,'head/head-round':.32,'head/head-oval':.20,'nose/nose-scale-horiz':-.12,'nose/nose-point':.16,'mouth/mouth-scale-horiz':.22,'mouth/mouth-angles':.24,'mouth/mouth-laugh-lines':.24,'cheek/cheek-bones':.52,'cheek/cheek-volume':.16,'chin/chin-width':-.16});
G('Papa78',{'eyes/eye-scale':.04,'head/head-square':.30,'head/head-fat':.30,'nose/nose-volume':.20,'nose/nose-scale-horiz':.18,'mouth/mouth-scale-horiz':.24,'mouth/mouth-laugh-lines':.24,'cheek/cheek-volume':.34,'chin/chin-width':.16});
G('Opa78',{'eyes/eye-scale':.02,'head/head-oval':.30,'nose/nose-scale-horiz':.22,'nose/nose-volume':.26,'nose/nose-scale-vert':.16,'cheek/cheek-bones':.50,'mouth/mouth-laugh-lines':.34,'mouth/mouth-scale-horiz':.12});
G('Proband78',{'eyes/eye-scale':.08,'head/head-oval':.36,'nose/nose-greek':.20,'nose/nose-scale-horiz':-.06,'mouth/mouth-scale-horiz':.16,'mouth/mouth-lowerlip-volume':.26,'cheek/cheek-bones':.40,'chin/chin-width':.02});
G('HelferA78',{'eyes/eye-scale':.08,'head/head-round':.40,'nose/nose-scale-horiz':.14,'mouth/mouth-scale-horiz':.20,'cheek/cheek-volume':.24});
G('HelferB78',{'eyes/eye-scale':.06,'head/head-oval':.50,'nose/nose-scale-vert':.16,'mouth/mouth-scale-horiz':.14,'cheek/cheek-bones':.60});
BAERTE.klein78??={...BAERTE.schnauz,wo:(x,y)=>BAERTE.schnauz.wo(x*1.45,y),schnauz:.010,volS:.0035,n:420,lang:()=>.007};
// Kinderzöpfe: kurz und dick, hinter den Ohren
if(!STILE.dickzopf78){const Z=STILE.schwaenzchen;STILE.dickzopf78={...Z,lagen:[{...Z.lagen[0],vol:r=>.0085+.004*zufall(r.i||0,3)},...Z.lagen.slice(1)]}}
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);m.traverse(q=>{const k=q.isMesh&&/schuh|stiefel/.test(q.name)&&!/gummi/.test(q.name)&&q.material.userData?.kleid;if(k)k.uA.value.forEach((v,i)=>{if(i<3){v.z=Math.max(v.z,.62);v.w*=.25}})});return m};
export const ORANGE='#ee6f16',LAVENDEL='#a791dc',HAND='#8b9096';
// ---------- Stirnband: straffe Hülle über Kopf und Haar, sitzt an der Stirn
function stirnband(m){const n=72,L=kopfPunkte(m).filter(p=>!p[3]),y0=a=>.052-.030*(1-cos(a))/2,h=[];for(let i=0;i<n;i++){const w=i/n*2*PI;let q=0;for(const p of L){const a=Math.atan2(p[0],p[2]);if(abs(p[1]-y0(a))>.012)continue;q=Math.max(q,p[0]*sin(w)+p[2]*cos(w))}h.push(q)}const r=[];for(let i=0;i<n;i++){let q=9;for(let d=-20;d<=20;d++){const c=cos(d/n*2*PI);if(c>.3&&h[(i+d+n)%n]>.02)q=Math.min(q,h[(i+d+n)%n]/c)}r.push(q<9?q:.08)}
  const P=[],I=[],J=6;for(let j=0;j<=J;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI,f=j/J*2-1,hi=stufe(.55,1.25,Math.min(a,2*PI-a)),q=r[i%n]+.0050+.0175*hi+.0022*(1-f*f);P.push(sin(a)*q,y0(a)+f*.0105,cos(a)*q)}for(let j=0;j<J;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+n+1;I.push(a,a+1,c+1,a,c+1,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const k=new T.Mesh(g,new T.MeshStandardMaterial({color:'#f4f2ec',roughness:.9,side:T.DoubleSide}));k.castShadow=k.receiveShadow=true;k.userData.amKopf=true;m.kopf.add(k);return k}
// ---------- Besetzung
const HELL='#ecc4a6';
export const jan=(b,o={})=>{const {handschuhe=true,...r}=o;return neu(b,{gesicht:'Jan78',alter:28,groesse:1.80,gewicht:.40,muskel:.74,haut:HELL,haar:'tolle',haarfarbe:'#cda154',brauenfarbe:'#94692f',brauen:8,auge:'#3f9a52',lippenfarbe:'#c27a68',sommersprossen:.22,teile:[TT('schnuerstiefel','#1d1d20'),TT('arbeitshose','#24386a'),TT('polo',ORANGE),...(handschuhe?[TT('arbeitshandschuhe',HAND)]:[])]},r)};
export const lukas=(b,o={})=>{const {handschuhe=true,zeichen=true,...r}=o,m=neu(b,{gesicht:'Lukas78',alter:22,groesse:1.92,gewicht:.24,muskel:.40,haut:HELL,haar:'wellen',haarlaenge:.60,haarfarbe:'#e0bf7c',ansatz:{stirn:-.02},brauenfarbe:'#b08b4c',brauen:5,auge:'#3f8f96',bart:'klein78',bartfarbe:'#b8924f',lippenfarbe:'#c47e6c',teile:[TT('sneaker','#f4f3ef'),TT('jogginghose','#3d4047'),TT('hoodie',LAVENDEL),...(handschuhe?[TT('arbeitshandschuhe',HAND)]:[])]},r);stirnband(m);if(zeichen)m.zeichen=shirtMarke(m,'hoodie','die-psyche',{stil:'druck',farbe:'#2a1f4a',breite:.35});return m};
export const mia=(b,o={})=>{const m=neu(b,{gesicht:'Mia78',frau:true,alter:10,groesse:1.36,gewicht:.26,haut:'#efc8ab',haar:'dickzopf78',haarfarbe:'#dcb873',brauenfarbe:'#ab8546',brauen:3,auge:'#a06a34',lippenfarbe:'#cf8375',gummi:'#f2c21a',teile:[TT('gummistiefel','#3f8f45'),TT('strumpfhose','#1b1b1f'),TT('shorts','#2a5a3a'),TT('pullover','#f6f2ea',{muster:'streifen',farbe2:'#cf2f33',gewebe:'jersey'})]},o);return m};
export const mama=(b,o={})=>neu(b,{gesicht:'Mama78',frau:true,alter:50,groesse:1.68,gewicht:.44,haut:'#eac0a3',haar:'bob',haarfarbe:'#d8b878',graue:.12,brauenfarbe:'#a5834c',auge:'#5a7f9a',lippenfarbe:'#c26a62',hut:{form:'strohhut',farbe:'#e2c684',band:'#3f7fb0'},teile:[TT('halbschuh','#2f9a86',{gewebe:'gummi'}),TT('jeans','#3a4d78'),TT('bluse','#8fc0ea',{rein:true})]},o);
export const papa=(b,o={})=>neu(b,{gesicht:'Papa78',alter:55,groesse:1.82,gewicht:.72,muskel:.55,bauch:.42,haut:'#e2b293',haar:'kurz',haarfarbe:'#5a3c24',graue:.28,brauenfarbe:'#4a3220',brauen:8,auge:'#5d6b52',teile:[TT('schnuerstiefel','#5a3a22'),TT('jeans','#34435f'),TT('hemdarbeit','#6f7a34',{rein:true}),TT('hosentraeger','#7a2e20')]},o);
export const opa=(b,o={})=>neu(b,{gesicht:'Opa78',alter:78,groesse:1.72,gewicht:.42,haut:'#e4b89e',haar:'kranz',haarfarbe:'#efece6',brauenfarbe:'#e6e2da',brauen:9,auge:'#55758f',bart:'voll',bartfarbe:'#f1eee8',hut:{form:'schiebermuetze',farbe:'#6b4a30'},teile:[TT('stiefel','#4a3426'),TT('stoffhose','#575a62',{gewebe:'wolle'}),TT('hemdzu','#ece7da',{rein:true}),TT('strickjacke','#8a1f2b')]},o);
export const proband=(b,o={})=>neu(b,{gesicht:'Proband78',alter:24,groesse:1.80,gewicht:.36,muskel:.58,haut:HELL,haar:'kurz',haarfarbe:'#6e3a1e',brauenfarbe:'#5a2f18',auge:'#5a7a4a',lippenfarbe:'#c07a68',teile:[TT('sneaker','#f1efe8'),TT('jogginghose','#2f4a7a'),TT('tshirt',ORANGE)]},o);
export const helfer=(b,i,o={})=>neu(b,[{gesicht:'HelferA78',haar:'scheitel',haarfarbe:'#3a2616',farbe:'#e8d7a0',bart:'schnauz',bartfarbe:'#3a2616',groesse:1.78},{gesicht:'HelferB78',haar:'schulter',frau:true,haarfarbe:'#8a4a22',farbe:'#a9cfe0',groesse:1.70},{gesicht:'HelferA78',haar:'lockenoben',haarfarbe:'#201611',farbe:'#cfe0b0',haut:'#a8714c',groesse:1.84}].map(({farbe,...g})=>({alter:26,gewicht:.38,muskel:.45,haut:'#e0b192',teile:[TT('sneaker','#efeee9'),TT('jogginghose',farbe),TT('pullover',farbe,{gewebe:'jersey'})],...g}))[i],o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'78',{r,rot:.08,blinz:.6,unruhe:.25,...o});
R('bruell',{jawOpen:.70,browDown:.66,noseSneer:.40,mouthUpperUp:.34,mouthStretch:.24,eyeWide:.16,cheekSquint:.20},{rot:.75,blinz:0,unruhe:.05});
R('zorn',{browDown:.72,noseSneer:.42,mouthPress:.34,mouthFrown:.30,eyeSquint:.24,jawOpen:.06},{rot:.55,blinz:.1});
R('empoert',{browOuterUp:.55,browInnerUp:.30,eyeWide:.46,jawOpen:.28,mouthFrown:.24,noseSneer:.12},{rot:.30,blinz:.1});
R('kraft',{browDown:.46,mouthStretch:.52,mouthLowerDown:.42,mouthUpperUp:.36,eyeSquint:.34,noseSneer:.32,cheekSquint:.34,jawOpen:.04},{rot:.55,blinz:.1});
R('press',{browDown:.42,cheekPuff:.42,mouthPress:.55,eyeSquint:.42,noseSneer:.18},{rot:.5,blinz:.1});
R('gelangweilt',{eyeBlink:.36,browOuterUp:.16,mouthPress:.16,mouthShrugLower:.18,mouthFrown:.10},{blinz:.6,unruhe:.05});
R('sieg',{mouthSmile:.80,browOuterUpRight:.80,browDownLeft:.20,cheekSquint:.40,eyeSquint:.14,mouthUpperUp:.20},{rot:.12,blinz:.4});
R('jubel',{mouthSmile:.95,jawOpen:.46,cheekSquint:.44,browOuterUp:.55,browInnerUp:.30,mouthUpperUp:.34},{rot:.25,blinz:.2});
R('grins',{mouthSmile:.66,mouthSmileLeft:.18,browOuterUpLeft:.65,cheekSquint:.34,eyeSquint:.20},{rot:.06});
R('boes',{mouthSmile:.76,browDown:.52,mouthUpperUp:.30,cheekSquint:.36,noseSneer:.18,jawOpen:.06},{rot:.4,blinz:.2});
R('froh',{mouthSmile:.56,browOuterUp:.24,browInnerUp:.18,cheekSquint:.26},{rot:.1});
R('staunt',{browInnerUp:.62,browOuterUp:.90,eyeWide:.62,jawOpen:.36,mouthFunnel:.10},{blinz:.1});
R('brauen',{browOuterUp:.90,browInnerUp:.40,mouthPress:.26,mouthShrugLower:.34},{blinz:.3});
R('ratlos',{browInnerUp:.80,browOuterUp:.60,mouthShrugLower:.56,mouthPress:.30,mouthFrown:.26,eyeWide:.18},{blinz:.4});
R('kiefer',{jawOpen:.40,browInnerUp:.40,browOuterUp:.35,mouthFunnel:.10},{blinz:0});
R('ernst',{browDown:.30,mouthPress:.30,mouthShrugLower:.20},{blinz:.4});
R('genuss',{eyeBlink:.75,mouthSmile:.40,browInnerUp:.35,browOuterUp:.20},{rot:.1,blinz:0});
R('schnupper',{noseSneer:.34,browInnerUp:.40,browOuterUp:.30,mouthPress:.12,mouthSmile:.10},{blinz:.4});
R('schmal',{mouthPress:.46,mouthPucker:.26,browDown:.26,noseSneer:.22},{rot:.15});
R('wackel',{mouthSmile:.36,mouthFrown:.20,mouthStretch:.20,browInnerUp:.40},{rot:.12});
R('leer',{browInnerUp:.62,browOuterUp:.74,eyeWide:.60,jawOpen:.26,mouthFrown:.10},{blinz:0,unruhe:.03});
R('prust',{eyeWide:.40,browInnerUp:.60,browOuterUp:.75,cheekPuff:.30,cheekSquint:.40,mouthSmile:.50},{rot:.5,blinz:.05});
R('verkneif',{eyeSquint:.80,eyeBlink:.30,cheekSquint:.95,browInnerUp:.75,browOuterUp:.40,cheekPuff:.35,mouthSmile:.70},{rot:.75,blinz:0});
R('ziehen',{browDown:.80,mouthStretch:.75,mouthLowerDown:.75,mouthUpperUp:.62,noseSneer:.70,cheekSquint:.55,jawOpen:.03},{rot:1,blinz:0});
R('lacht',{mouthSmile:.95,jawOpen:.48,cheekSquint:.62,eyeSquint:.42,browInnerUp:.24,browOuterUp:.30,mouthUpperUp:.38},{rot:.35,blinz:.2});
R('kauen',{cheekPuff:.62,mouthPress:.36,browInnerUp:.20},{rot:.15,blinz:.4});
R('aechz',{cheekPuff:.50,browDown:.50,mouthFunnel:.26,jawOpen:.16,eyeSquint:.44,noseSneer:.20},{rot:.45,blinz:.1});
R('ertappt',{cheekPuff:.50,browInnerUp:.88,browOuterUp:.62,eyeWide:.66,mouthPress:.26},{rot:.35,blinz:0,unruhe:.03});
R('mild',{mouthSmile:.40,browInnerUp:.40,cheekPuff:.40,cheekSquint:.26,browOuterUp:.24},{rot:.1});
R('begreift',{browInnerUp:.66,browOuterUp:.30,eyeWide:.18,jawOpen:.12,mouthFrown:.12},{blinz:.5});
R('geknickt',{browInnerUp:.70,mouthPress:.30,mouthFrown:.24,mouthShrugLower:.26,eyeBlink:.16},{rot:.25,blinz:.6});
R('augenroll',{browOuterUp:.56,browInnerUp:.20,mouthPress:.34,mouthFrown:.18,eyeBlink:.10},{blinz:0});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,/78$/.test(r[0])?r[0]:r[0]+'78',...r.slice(1)]),o);
