// Figuren des Films 86: Flo, Jakob, die Nachbarin, der Hund. Alles freie Erfindungen
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht as G} from 'mensch';import {registriereAusdruck} from 'mimik';import {STILE,BAERTE} from '/engine/haare.js';import {BRILLEN} from '/engine/zubehoer.js';
import {patch} from './patch.js';import {Hund,FELLE} from './hund.js';
const {sin,cos,abs,PI}=Math;
G('Flo86',{'eyes/eye-scale':.05,'head/head-round':.85,'nose/nose-scale-vert':-.12,'nose/nose-volume':.06,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.22,'mouth/mouth-dimples':.5,'cheek/cheek-volume':.42,'cheek/cheek-bones':.10,'chin/chin-width':.10,'chin/chin-height':-.12});
// nur für das erste und letzte Bild: große Augen, breiter Mund
G('FloSchelm86',{'eyes/eye-scale':.62,'head/head-round':.85,'nose/nose-scale-vert':-.12,'nose/nose-volume':.06,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.45,'mouth/mouth-lowerlip-volume':.22,'mouth/mouth-dimples':.7,'cheek/cheek-volume':.42,'cheek/cheek-bones':.10,'chin/chin-width':.10,'chin/chin-height':-.12});
G('Jakob86',{'eyes/eye-scale':.02,'head/head-oval':.60,'head/head-scale-horiz':-.18,'nose/nose-scale-vert':.10,'nose/nose-point':.06,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.16,'mouth/mouth-lowerlip-volume':.14,'cheek/cheek-bones':.72,'cheek/cheek-volume':-.24,'chin/chin-height':.12,'chin/chin-prominent':.12});
G('Nachbarin86',{'eyes/eye-scale':.08,'head/head-round':.34,'head/head-oval':.30,'nose/nose-scale-horiz':.10,'nose/nose-scale-vert':-.04,'nose/nose-point':-.04,'mouth/mouth-scale-horiz':.32,'mouth/mouth-angles':.20,'mouth/mouth-lowerlip-volume':.46,'mouth/mouth-upperlip-volume':.36,'cheek/cheek-bones':.44,'cheek/cheek-volume':.34,'chin/chin-width':-.12});
if(!BAERTE.flo86){const Z=BAERTE.schnauz;BAERTE.flo86={...Z,wo:(x,y,z)=>Z.wo(x,y,z)*stufe(.33,.24,abs(x))*stufe(6.86,6.78,y),schnauz:.0085,volS:.0022,n:520}}
if(!STILE.flo86){const Z=STILE.locken;STILE.flo86={...Z,lagen:(Z.lagen||[]).map(l=>({...l,lang:typeof l.lang==='function'?(r=>l.lang(r)*.80):l.lang*.80,wirr:.45})),ansatz:{...Z.ansatz,stirn:-.04,ecken:-.06,kotelett:-.10},mat:{...Z.mat,glanz:.5}}}
if(!STILE.jakob86){const Z=STILE.scheitel;STILE.jakob86={...Z,ansatz:{...Z.ansatz,ecken:-.04}}}
if(!STILE.nachb86){const Z=STILE.wellen;STILE.nachb86={...Z,mat:{glanz:.8},lagen:Z.lagen.map((l,i)=>i?l:{...l,vol:.030,welle:[.0150,.090,.05],buendel:.55,wirr:.9})}}
BRILLEN.sonne86??={form:a=>{const [x,y]=BRILLEN.sonnenbrille.form(a);return[x*1.16+.0012*stufe(.006,.022,x),y*1.16+.0042*stufe(.0,.026,x)*stufe(-.01,.014,y)]},stark:.0040,tief:.0050,farbe:'#fbfaf5',glas:'#20242c'};
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x}),neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
const matt=m=>m.traverse(o=>{if(o.isMesh&&o.name&&/haar|bart/i.test(o.name)&&o.material?.roughness!==undefined)o.material.roughness=Math.max(.82,o.material.roughness)});
// Gesicht rot anlaufen lassen: m.glut(0..1)
function mitGlut(m){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt.call(h,s,r);s.uniforms.uGlut86=U;s.fragmentShader=s.fragmentShader.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut86;').replace('diffuseColor.rgb=c0;',`float gk=smoothstep(5.75,6.35,vRuhe.y);c0*=mix(vec3(1.),vec3(1.04,.52,.50),max(0.,uGlut86)*gk*(.75+.25*smoothstep(7.75,7.2,vRuhe.y)));diffuseColor.rgb=c0;`)};h.customProgramCacheKey=()=>'glut86'+alt.toString().length;h.needsUpdate=true;m.glut=w=>{U.value=w}}
// Hemd vorn offen: Stoff im Shader weggelassen; darunter das ganze Shirt (volle Flächenliste von einer Hilfsfigur). Weiße Farnblätter
let VOLL=null;const FARN=`
{float sl=smoothstep(.17,.21,abs(vTa.x));vec2 q=vec2(sl>.5?vTa.x:atan(vTa.x,vTa.z)*.145,vTa.y+(sl>.5?vTa.z*.9:0.))*7.2;vec2 zi=floor(q);float wm=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=zi+vec2(float(i),float(j));vec2 h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);vec2 p=q-c-.5-(h-.5)*.45;float a=h.x*6.283+.6;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float u=p.x/.58;if(abs(u)<1.){float b=.30*(1.-u*u)*(1.-.35*u);float y=abs(p.y);float f=abs(fract((p.x+y*.85)*11.)-.5)*2.;float bl=step(y,b)*smoothstep(.28,.52,f);float st=step(y,.018);wm=max(wm,max(bl,st));}}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.84),wm*.96);}`;
const offen=m=>{if(!VOLL){const h=new Mensch({...m.o,haar:'glatze',bart:null,teile:[TT('tshirt','#fff')]});VOLL=h.teile.tshirt.geometry.index}const s=m.teile.tshirt;s.geometry.setIndex(VOLL);m.teile.hemdkurz.traverse(c=>{c.castShadow=false});for(const c of s.children)if(c.isMesh)c.visible=false;m.traverse(c=>{if(c.isMesh&&(c.name==='tshirt_innen'||c.name==='hemdkurz_innen'))c.visible=false});const o=m.teile.hemdkurz,y=m._r('oa_l').y;for(const [i,q] of [o,...o.children].entries())if(q.isMesh&&!Array.isArray(q.material)){patch(q,'farn86'+i,FARN);patch(q,'offen86'+i,`{float w=mix(.118,.050,smoothstep(${(y-.10).toFixed(3)},${(y+.055).toFixed(3)},vTa.y))+.018*smoothstep(${(y-.22).toFixed(3)},${(y-.48).toFixed(3)},vTa.y);float a=abs(vTa.x);if(vTa.z>.0&&a<w)discard;if(vTa.z>.0&&a<w+.009)diffuseColor.rgb=vec3(.045,.36,.37);}`);q.material.side=T.DoubleSide}};
const FLO={gesicht:'Flo86',alter:22,groesse:1.66,gewicht:.46,muskel:.44,haut:'#f2c3a4',herkunft:[1,0,0],haar:'flo86',haarfarbe:'#d9a551',brauenfarbe:'#9a6c34',brauen:8,auge:'#5f8a52',lippenfarbe:'#c8746a',bart:'flo86',bartfarbe:'#a9793c',stoppel:0};
export const flo=(b,o={})=>{const {putzen=false,...r}=o;const m=neu(b,{...FLO,teile:[TT('socken','#ee7d2c',{gewebe:'strick'}),TT('sneaker','#f3f1ea'),TT('shorts','#27375c'),...(putzen?[TT('handschuhe','#f2c21e',{gewebe:'nylon'})]:[]),TT('tshirt','#f7f5ef',{rein:false}),TT('hemdkurz','#17a3a0',{gewebe:'baumwolle'})]},r);m.name='flo';offen(m);matt(m);mitGlut(m);return m};
export const jakob=(b,o={})=>{const m=neu(b,{gesicht:'Jakob86',alter:26,groesse:1.90,gewicht:.26,muskel:.42,haut:'#f4cdb6',herkunft:[1,0,0],haar:'jakob86',haarfarbe:'#b4501f',brauenfarbe:'#94451f',brauen:7,auge:'#5b8198',lippenfarbe:'#c07468',bart:null,stoppel:0,sommersprossen:.62,brille:{form:'rund',farbe:'#c9a13a'},teile:[TT('badelatschen','#c4342f'),TT('jeans','#a9adb2',{gewebe:'denim'}),TT('polo','#f1c232')]},o);m.name='jakob';matt(m);return m};
export const nachbarin=(b,o={})=>{const {brille=true,...r}=o;const m=neu(b,{gesicht:'Nachbarin86',frau:true,alter:38,groesse:1.70,gewicht:.62,muskel:.42,haut:'#8a5638',herkunft:[.2,0,.8],haar:'nachb86',haarfarbe:'#2b1810',brauenfarbe:'#20120c',brauen:5,auge:'#4a2a16',lippenfarbe:'#e0624e',teile:[TT('sandalen','#b98a56'),TT('kleid',{farbe:'#24407c',muster:'punkte',farbe2:'#fbfaf4'})]},r);m.name='nachbarin';if(brille)mitSonnenbrille(m);matt(m);
  return m};
// Sonnenbrille: u=0 auf der Nase, 1 oben im Haar
import {brilleBauen} from '/engine/zubehoer.js';
export const mitSonnenbrille=m=>{const g=brilleBauen(m,{form:'sonne86'});m.sonne=g;const P0=g.position.clone();m.hoch=u=>{const v=stufe(0,1,u);g.position.set(P0.x,P0.y+.030*v,P0.z-.004*v+.016*sin(PI*v));g.rotation.x=-.70*v};m.hoch(0);m.brillenrand=s=>{g.updateWorldMatrix(true,false);return g.localToWorld(V(s*.066,-.004,.080))};return m};
// ---------- Hund: hellbraun, dunkle Schlappohren, weiße Schnauze, blaues Halsband
FELLE.limo??={G0:'#c08a56',G1:'#dcb27e',G2:'#4f3020',WE:'#f7f0e4',ohr:[0,0],blesse:1};
export const hund=(b,o={})=>{const h=new Hund(b,{lod:'fein',art:'limo',tuch:'#2f63c4',...o});b.add(h);h.scale.setScalar(.92);const ma=new T.Mesh(new T.CylinderGeometry(.014,.014,.004,24),b.mat('#e2b43c',{metall:.9,rau:.3}));ma.rotation.x=PI/2-.4;h.dran('h1',ma,[0,.420,.236]);h.fleck(0);return h};
const R=(n,r,o={})=>registriereAusdruck(n+'86',{r,rot:.06,blinz:.6,unruhe:.2,...o});
const RR={
schelm:[{browOuterUpLeft:1,browInnerUp:.40,browDownRight:.22,eyeWide:1,mouthSmile:1,mouthStretch:.40,mouthUpperUp:.62,mouthLowerDown:.34,jawOpen:.10,mouthDimpleLeft:.5},{blinz:0,unruhe:.05}],
frech:[{browOuterUpLeft:.46,browInnerUp:.10,mouthSmile:.44,mouthSmileLeft:.20,mouthPress:.22,cheekSquint:.26,eyeSquint:.08},{blinz:.35}],
biss:[{browDown:.10,browOuterUpLeft:.34,browInnerUp:.10,cheekSquint:.22,mouthSmile:.20,mouthPress:.30,mouthStretch:.30,eyeSquint:.10,mouthSmileLeft:.26},{blinz:.25}],
prahlt:[{browOuterUp:.46,mouthSmile:.56,cheekSquint:.26,mouthDimpleLeft:.5},{blinz:.4}],
lacht:[{mouthSmile:.95,jawOpen:.30,cheekSquint:.50,browOuterUp:.36,browInnerUp:.30,mouthUpperUp:.32},{rot:.12,blinz:.3}],
spott:[{mouthSmile:.60,mouthSmileRight:.24,browInnerUp:.36,browOuterUp:.30,cheekSquint:.30,mouthPress:.10},{blinz:.5}],
ernst:[{browDown:.36,mouthPress:.26,eyeSquint:.10,mouthSmileLeft:.16},{blinz:.3}],
bong:[{eyeBlink:.94,browInnerUp:.70,mouthStretch:.54,noseSneer:.34,cheekSquint:.52,jawOpen:.08},{blinz:0}],
saugt:[{mouthPucker:.95,mouthFunnel:.24,browInnerUp:.42,browOuterUp:.36,eyeWide:.18},{blinz:0,unruhe:0}],
zerrt:[{eyeBlinkLeft:.94,cheekSquintLeft:.60,browDownLeft:.46,browOuterUpRight:.50,mouthPucker:.80,noseSneer:.34,eyeSquintRight:.10},{blinz:0,unruhe:.05}],
keucht:[{jawOpen:.42,mouthStretch:.24,browInnerUp:.80,eyeBlink:.22,mouthLowerDown:.18},{blinz:.3}],
schreck:[{browInnerUp:.80,browOuterUp:.80,eyeWide:.60,jawOpen:.34,mouthStretch:.20},{blinz:0,unruhe:.05}],
pfeift:[{mouthPucker:.92,mouthFunnel:.36,browOuterUp:.60,browInnerUp:.62,cheekPuff:.10},{blinz:.8}],
falsch:[{mouthSmile:.92,mouthStretch:.52,mouthUpperUp:.34,mouthLowerDown:.20,browInnerUp:.86,browOuterUp:.34,eyeWide:.24},{blinz:.1,unruhe:.05}],
stolz:[{mouthSmile:.66,cheekSquint:.34,browOuterUp:.52,mouthDimpleLeft:.5,jawOpen:.04},{blinz:.4}],
klappt:[{jawOpen:.46,browInnerUp:.60,browOuterUp:.70,eyeWide:.34},{blinz:.1,unruhe:.05}],
jubelt2:[{mouthSmile:1,jawOpen:.95,mouthUpperUp:.62,mouthLowerDown:.50,cheekSquint:.30,browOuterUp:1,browInnerUp:.60,eyeWide:.60},{blinz:.1}],
klappt2:[{jawOpen:.85,browInnerUp:1,browOuterUp:1,eyeWide:.95,mouthLowerDown:.20},{blinz:0}],
nervoes:[{browInnerUp:1,browOuterUp:.20,eyeWide:.90,mouthStretch:.95,mouthLowerDown:.50,mouthFrown:.40,jawOpen:.14},{blinz:.9}],
gier2:[{browDown:.30,browOuterUp:.90,mouthSmile:1,mouthUpperUp:.55,mouthLowerDown:.30,jawOpen:.18,eyeWide:.60},{blinz:.1}],
schreck2:[{browInnerUp:1,browOuterUp:1,eyeWide:1,jawOpen:.90,mouthStretch:.45,mouthLowerDown:.40},{blinz:0,unruhe:.05}],
ratlos2:[{browInnerUp:1,browOuterUp:.55,mouthShrugLower:.75,mouthFrown:.70,mouthPress:.10,eyeWide:.40},{blinz:.3}],
verdutzt2:[{browInnerUp:1,browOuterUp:.90,eyeWide:.80,jawOpen:.42,mouthPucker:.10},{blinz:.2}],
verdacht2:[{browDown:1,eyeSquint:.60,mouthPress:.40,mouthFrown:.60,noseSneer:.30},{blinz:.1}],
jubelt:[{mouthSmile:.95,jawOpen:.50,cheekSquint:.55,eyeSquint:.24,browOuterUp:.52,mouthUpperUp:.34},{rot:.16,blinz:.2}],
gier:[{browDown:.30,browOuterUp:.44,mouthSmile:.74,mouthRollLower:.24,eyeWide:.16,cheekSquint:.30},{blinz:.2}],
truebsal:[{browInnerUp:.92,mouthFrown:.44,mouthShrugLower:.34,eyeBlink:.18},{blinz:.7}],
irre:[{browDown:.24,browOuterUp:.60,eyeWide:.52,mouthSmile:.86,mouthStretch:.40,mouthUpperUp:.36,mouthLowerDown:.26,jawOpen:.06},{blinz:0,unruhe:.05}],
offen:[{jawOpen:.40,browInnerUp:.66,browOuterUp:.66,eyeWide:.36,mouthFunnel:.10},{blinz:.12,unruhe:.05}],
sucht:[{browDown:.40,eyeSquint:.12,mouthPress:.18,mouthPucker:.20,browOuterUpLeft:.40},{blinz:.2}],
verdacht:[{browDown:.56,eyeSquint:.44,eyeBlink:.16,mouthPress:.34,mouthFrown:.16},{blinz:.1}],
unschuld:[{browInnerUp:.96,browOuterUp:.46,eyeWide:.46,mouthStretch:.42,jawOpen:.12},{blinz:.2}],
ratlos:[{browInnerUp:.74,browOuterUp:.34,mouthShrugLower:.46,mouthFrown:.26,mouthPress:.12},{blinz:.6}],
verdutzt:[{browInnerUp:.70,browOuterUp:.62,eyeWide:.32,jawOpen:.20,mouthPucker:.10},{blinz:.5}],
liest:[{mouthSmile:.34,browOuterUp:.12,mouthDimpleLeft:.3},{blinz:.7}],
stutzt:[{browInnerUp:.30,browOuterUpLeft:.62,browDownRight:.30,mouthPucker:.22,mouthPress:.12},{blinz:.3}],
streng:[{browDown:.50,mouthPress:.34,mouthFrown:.20,eyeSquint:.12,noseSneer:.08},{blinz:.2}],
empoert:[{browDown:.44,browInnerUp:.10,eyeWide:.30,jawOpen:.16,mouthFrown:.30,noseSneer:.18},{blinz:.1}],
nass:[{eyeBlink:.96,cheekSquint:.50,mouthPress:.44,mouthStretch:.40,browDown:.34,noseSneer:.24},{blinz:0}],
sauer:[{browDown:.44,mouthPress:.30,eyeSquint:.14,mouthFrown:.24,jawOpen:.04},{blinz:.4}],
genervt:[{browInnerUp:.40,eyeBlink:.30,mouthFrown:.32,mouthShrugLower:.30,cheekPuff:.10},{blinz:.7}],
schlau:[{mouthSmile:.58,mouthSmileLeft:.30,browOuterUpLeft:.62,browOuterUpRight:.25,cheekSquint:.32,eyeSquint:.08},{blinz:.35}],
kaut:[{mouthPress:.30,cheekPuff:.18,mouthSmile:.26,browOuterUp:.24},{blinz:.5}],
neutral:[{mouthSmile:.12,browInnerUp:.10},{blinz:.7}]};
for(const n in RR)R(n,...RR[n]);
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'86',...r]),o);
