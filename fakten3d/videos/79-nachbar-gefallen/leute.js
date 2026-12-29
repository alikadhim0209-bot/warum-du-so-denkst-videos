// Figuren des Films 79: Selma, Bruno, Zoe, vier Gäste, Forscher und zwei junge Leute 1969. Dazu Bart, Zöpfe, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht as G} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE,BAERTE} from '/engine/haare.js';
import {shirtMarke} from '../../engine/marke.js';
import {patch} from './patch.js';
import {creolen,krabbe,krake,hai,stern,brille} from './kostuem.js';
const {sin,cos,abs,PI}=Math;
G('Selma79',{'eyes/eye-scale':.08,'head/head-round':.66,'head/head-oval':.10,'nose/nose-scale-horiz':.18,'nose/nose-scale-vert':-.12,'nose/nose-volume':.16,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.30,'mouth/mouth-upperlip-volume':.22,'cheek/cheek-bones':.72,'cheek/cheek-volume':.30,'chin/chin-width':-.14,'eyebrows/eyebrows-angle':.24});
G('Bruno79',{'eyes/eye-scale':.05,'head/head-round':.66,'head/head-fat':.42,'head/head-scale-horiz':.10,'nose/nose-volume':.40,'nose/nose-scale-horiz':.24,'nose/nose-scale-vert':-.04,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'mouth/mouth-laugh-lines':.46,'cheek/cheek-volume':.52,'chin/chin-width':.14,'eyebrows/eyebrows-angle':.08});
G('Zoe79',{'eyes/eye-scale':.26,'head/head-round':.72,'nose/nose-scale-vert':-.24,'nose/nose-scale-horiz':.14,'nose/nose-point':.12,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.28,'mouth/mouth-lowerlip-volume':.24,'cheek/cheek-volume':.66,'chin/chin-width':-.16});
G('KidA79',{'eyes/eye-scale':.14,'head/head-round':.60,'nose/nose-scale-vert':-.22,'mouth/mouth-angles':.24,'cheek/cheek-volume':.44});
G('KidB79',{'eyes/eye-scale':.10,'head/head-oval':.40,'nose/nose-point':.20,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'cheek/cheek-volume':.34,'chin/chin-width':-.2});
G('Forsch79',{'eyes/eye-scale':.03,'head/head-rectangular':.30,'head/head-oval':.26,'nose/nose-scale-vert':.18,'nose/nose-greek':.24,'nose/nose-scale-horiz':-.10,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.12,'cheek/cheek-bones':.52,'cheek/cheek-volume':-.10,'chin/chin-prominent':.18,'ears/ear-wing':.3});
G('JungA79',{'eyes/eye-scale':.08,'head/head-square':.24,'head/head-oval':.22,'nose/nose-scale-horiz':.12,'mouth/mouth-scale-horiz':.22,'mouth/mouth-lowerlip-volume':.22,'mouth/mouth-angles':.20,'cheek/cheek-bones':.42,'chin/chin-width':.12});
G('JungB79',{'eyes/eye-scale':.14,'head/head-oval':.52,'nose/nose-point':.22,'nose/nose-scale-horiz':-.08,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.22,'cheek/cheek-bones':.50,'cheek/cheek-volume':.12,'chin/chin-width':-.22});
// Walrossbart: dicht, lang, Enden hängen über die Mundwinkel wie beim Fisch
BAERTE.walross79??={...BAERTE.schnauz,wo:(x,y)=>stufe(6.62,6.68,y)*stufe(.47,.40,abs(x)),schnauz:.0300,volS:.0085,n:900,dichtS:44000,vol:.007,zwirbel:-.55,lang:()=>.012};
if(!STILE.dick79){const Z=STILE.zoepfe;STILE.dick79={...Z,nach:(m,o)=>Z.nach?.(m,{...o,gummi:'#24b8b2'})}}
export const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
export const KORALLE='#f0604a',BLAU='#2f58c4',DUNKEL='#22305e',MINT='#8fdcb4';
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
// Zahnlücke: ein Schneidezahn-Zwischenraum wird dunkel
function luecke(m){m.zaehne?.traverse?.(q=>{if(!q.isMesh)return;const a=q.material.onBeforeCompile,mt=q.material=q.material.clone();mt.onBeforeCompile=(s,r)=>{a?.call(mt,s,r);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','if(vZa.x>.5&&vZa.z>.5&&abs(vRu.x)<.0085&&vRu.z>1.1)discard;\n#include <color_fragment>')};mt.customProgramCacheKey=()=>'luecke79'});return m}
const HAAR='#d9a552';
const SE={gesicht:'Selma79',frau:true,alter:35,groesse:1.58,gewicht:.62,haut:'#7a4a33',herkunft:[.1,.05,.85],haar:'afro',haarlaenge:.26,haarfarbe:HAAR,brauenfarbe:'#2a1a12',brauen:6,auge:'#8a6a34',lippenfarbe:'#9c4b41'};
export const selma=(b,o={})=>{const {zeichen=true,...r}=o,m=luecke(neu(b,{...SE,teile:[TT('sneaker','#f4f2ec'),TT('jeans','#2b3b5e'),TT('pullover',KORALLE,{gewebe:'jersey'})]},r));creolen(m);if(zeichen)m.zeichen=shirtMarke(m,'pullover','die-psyche',{breite:.315,stil:'druck',farbe:'#fff3df',hoch:.035});return m};
export const selmaNacht=(b,o={})=>{const m=luecke(neu(b,{...SE,teile:[TT('halbschuh','#f3f1ea',{gewebe:'wolle'}),TT('schlafhose',MINT,{gewebe:'baumwolle'}),TT('schlafhemd',MINT,{gewebe:'baumwolle'})]},o));creolen(m);return m};
// Walrossbart aus einzelnen dicken Strähnen: von der Oberlippe zur Seite und weit nach unten, wie die Bartfäden des Fisches
let WG=null;function walross(m){const R=m.gesicht.geometry.attributes.ruhe.array,F=m.form.fein,k=m._r('kopf');if(!WG){const pk=[];for(let v=0;v<R.length/3;v++)if(R[v*3+2]>.5&&R[v*3+1]>5.9&&R[v*3+1]<7.2&&abs(R[v*3])<.95)pk.push([F[v*3],F[v*3+1],F[v*3+2]]);const mz=new Map(),zf=(x,y)=>{const a=Math.round(x/.002),b=Math.round(y/.002),q=a+','+b;if(mz.has(q))return mz.get(q);let s=0,w=0;for(const p of pk){const d=(p[0]-a*.002)**2+(p[1]-b*.002)**2;if(d>.00012)continue;const g=Math.exp(-d/.00002);s+=g*p[2];w+=g}const r=w>1e-6?s/w:.05;mz.set(q,r);return r};
    // Lippenmitte: Punkt mit Ruhelage (0,6.84) = Ansatz unter der Nase
    let nb=null,d0=9;for(let v=0;v<R.length/3;v++){const d=(R[v*3])**2+(R[v*3+1]-6.86)**2-.02*R[v*3+2];if(d<d0){d0=d;nb=[F[v*3],F[v*3+1],F[v*3+2]]}}
    const P=[],C=[],I=[],n=2300,sg=9,fa=['#b08a45','#9a7434','#c39b54','#876329'].map(x=>new T.Color(x));for(let i=0;i<n;i++){const s=i%2?1:-1,u=Math.pow(zufall(i,1),.85),lage=zufall(i,2),x0=.0015+.034*u,y0=nb[1]+.004-.020*u*u-.010*lage*(1-u*.4)+.002*(zufall(i,3)-.5),L=lerp(.026,.072,stufe(.05,.75,u))*(.82+.3*zufall(i,4)),aus=lerp(.16,.62,stufe(0,.6,u))+.18*(zufall(i,5)-.5);let x=x0,y=y0,w=Math.atan2(-1,aus*1.6);const q=[];for(let j=0;j<=sg;j++){const e=j/sg;const dick=(.0045+.0115*lage)*Math.sin(PI*Math.min(1,.12+e*.80))**.7;q.push(V(s*x,y,zf(x,y)+dick+.0015));const wi=lerp(Math.atan2(-1,aus*2.0+.35*u),-1.52-.10*u,e**.8);x+=Math.cos(wi)*L/sg;y+=Math.sin(wi)*L/sg}
      const o=P.length/3,f=fa[i%4].clone().multiplyScalar(.62+.50*lage);for(let j=0;j<=sg;j++){const e=j/sg,t=q[Math.min(sg,j+1)].clone().sub(q[Math.max(0,j-1)]).normalize(),a=V(0,0,1).cross(t).normalize(),b=t.clone().cross(a),r=.00115*(1-.86*e**3);for(let c=0;c<4;c++){const g=c/4*2*PI;P.push(q[j].x+(a.x*Math.cos(g)*1.5+b.x*Math.sin(g))*r-k.x,q[j].y+(a.y*Math.cos(g)*1.5+b.y*Math.sin(g))*r-k.y,q[j].z+(a.z*Math.cos(g)*1.5+b.z*Math.sin(g))*r-k.z);const h=f.clone().multiplyScalar(lerp(.72,1.12,e));C.push(h.r,h.g,h.b)}}
      for(let j=0;j<sg;j++)for(let c=0;c<4;c++){const A=o+j*4+c,B=o+j*4+(c+1)%4;I.push(A,B,B+4,A,B+4,A+4)}}
    WG=new T.BufferGeometry();WG.setAttribute('position',new T.Float32BufferAttribute(P,3));WG.setAttribute('color',new T.Float32BufferAttribute(C,3));WG.setIndex(I);WG.computeVertexNormals()}
  const q=new T.Mesh(WG.clone(),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.78,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color('#e8c27a')}));q.castShadow=q.receiveShadow=true;q.userData.amKopf=true;m.k.kopf.add(q);m.walross=q;return m}
const BR={gesicht:'Bruno79',alter:52,groesse:1.77,gewicht:.70,bauch:.42,haut:'#e6b096',sommersprossen:.10,haar:'locken',haarlaenge:.95,haarfarbe:'#b58c48',brauenfarbe:'#8d6a32',brauen:11,auge:'#4d7fae',bart:'walross79',bartfarbe:'#a27a3a',lippenfarbe:'#c07a6a'};
// Hemdsaum nie unter der Strickjacke
const saum=m=>{const J=m.teile.strickjacke?.geometry.attributes.position;if(!J)return m;let y=9;for(let i=0;i<J.count;i++)y=Math.min(y,J.getY(i));for(const k in m.teile)if(/hemd|tshirt/.test(k)){const o=m.teile[k];[o,...o.children].filter(q=>q.isMesh).forEach((q,i)=>patch(q,'saum79'+k+i,`if(vTa.y<${(y+.10).toFixed(4)})discard;`))}return m};
export const bruno=(b,o={})=>{const m=saum(walross(neu(b,{...BR,haarlaenge:1.2,teile:[TT('halbschuh','#8d9096',{gewebe:'wolle'}),TT('schlafhose',DUNKEL,{gewebe:'baumwolle'}),TT('tshirt','#eef0f2'),TT('schlafhemd',DUNKEL,{gewebe:'baumwolle'}),TT('strickjacke',BLAU,{gewebe:'strick'})]},o)));return m};
export const brunoTag=(b,o={})=>saum(walross(neu(b,{...BR,teile:[TT('halbschuh','#8d9096',{gewebe:'wolle'}),TT('stoffhose','#474a52',{gewebe:'wolle'}),TT('hemdzu','#f4f1ea',{rein:true}),TT('strickjacke',BLAU,{gewebe:'strick'})]},o)));
export const zoe=(b,o={})=>{const m=neu(b,{gesicht:'Zoe79',frau:true,alter:7,groesse:1.20,gewicht:.40,haut:'#7d4d36',herkunft:[.1,.05,.85],haar:'dick79',haarfarbe:'#17110f',brauenfarbe:'#1a1210',auge:'#4a2a18',lippenfarbe:'#a5564a',teile:[TT('sneaker','#f4f2ec'),TT('strumpfhose','#f3f1ea'),TT('kleid','#22b3b0',{gewebe:'jersey'})]},o);
  // Schuppenmuster aus versetzten Bögen, dazu matte Glitzerpunkte
  const q=m.teile.kleid;if(q&&!Array.isArray(q.material))patch(q,'schuppen79',`{vec2 p=vec2(atan(vTa.x,vTa.z)*.135,vTa.y)/.026;float zr=floor(p.y);float fx=fract(p.x+.5*mod(zr,2.))-.5;float d=length(vec2(fx,fract(p.y)-1.));float k=smoothstep(.80,.90,d)*(1.-smoothstep(.98,1.06,d));diffuseColor.rgb*=mix(1.,.62,k);diffuseColor.rgb*=.90+.22*fract(sin(dot(vec2(floor(p.x+.5*mod(zr,2.)),zr),vec2(12.9,78.2)))*437.5);}`);brille(m);return m};
const KID={alter:7,gewicht:.40};
export const gast=(b,i,o={})=>{const g=[{gesicht:'KidA79',groesse:1.18,haut:'#ecc0a2',haar:'strubbel',haarfarbe:'#b5632e',auge:'#5a8a66',f:'#e2492f',k:krabbe},{gesicht:'KidB79',frau:true,groesse:1.22,haut:'#a8714c',haar:'bob',haarfarbe:'#1d1411',auge:'#4a2f1a',f:'#8a5bc7',k:krake},{gesicht:'KidA79',groesse:1.24,haut:'#dcae8a',haar:'pilz',haarfarbe:'#1a1412',auge:'#3a2416',f:'#6f8fa8',k:hai},{gesicht:'KidB79',frau:true,groesse:1.15,haut:'#f0c8ae',haar:'bob',haarfarbe:'#e0bc78',auge:'#5b86a6',f:'#f4a92b',k:stern}][i],{f,k,...r}=g;const m=neu(b,{...KID,...r,teile:[TT('sneaker','#efeee8'),TT('jogginghose',f,{gewebe:'jersey'}),TT('pullover',f,{gewebe:'jersey'})]},o);k(m);return m};
// ---------- Studio um 1969
export const forscher=(b,o={})=>neu(b,{gesicht:'Forsch79',alter:38,groesse:1.80,gewicht:.34,haut:'#ecc2a8',sommersprossen:.4,haar:'scheitel',haarfarbe:'#8a3d1f',brauenfarbe:'#7a3a20',auge:'#5a7a5e',brille:true,teile:[TT('halbschuh','#4a3325'),TT('stoffhose','#6b5b45',{gewebe:'wolle'}),TT('hemdzu','#f3f0e6',{rein:true}),TT('weste','#8b8d8a',{gewebe:'strick'})],...o},{});
export const jungA=(b,o={})=>neu(b,{gesicht:'JungA79',alter:22,groesse:1.80,gewicht:.36,muskel:.45,haut:'#8a5a40',haar:'afro',haarlaenge:.75,haarfarbe:'#1a1210',auge:'#3f2616',teile:[TT('halbschuh','#5a3d28'),TT('stoffhose','#5b4a6a'),TT('rolli','#d98a2b',{gewebe:'strick'})]},o);
export const jungB=(b,o={})=>neu(b,{gesicht:'JungB79',frau:true,alter:21,groesse:1.68,gewicht:.34,haut:'#edc3a6',haar:'lang',haarfarbe:'#6b4526',auge:'#5c7f97',teile:[TT('halbschuh','#e9e2d0'),TT('stoffhose','#8a3f34'),TT('bluse','#f3e3b8')]},o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'79',{r,rot:.08,blinz:.6,unruhe:.22,...o});
R('frech',{mouthSmile:.72,mouthSmileLeft:.15,browOuterUpRight:.65,browDownLeft:.18,cheekSquint:.36,eyeSquint:.12,mouthUpperUp:.16},{rot:.06,blinz:.3});
R('strahl',{mouthSmile:.92,jawOpen:.24,cheekSquint:.46,eyeSquint:.14,browInnerUp:.30,browOuterUp:.42,mouthUpperUp:.30},{rot:.10,blinz:.4});
R('lacht',{mouthSmile:.96,jawOpen:.48,cheekSquint:.62,eyeSquint:.40,browInnerUp:.26,browOuterUp:.32,mouthUpperUp:.38},{rot:.18,blinz:.2});
R('froh',{mouthSmile:.60,browOuterUp:.26,browInnerUp:.18,cheekSquint:.30,eyeSquint:.08},{rot:.08});
R('empoert',{browDown:.46,browOuterUp:.40,eyeWide:.40,jawOpen:.30,mouthFrown:.26,noseSneer:.22},{rot:.26,blinz:.1});
R('verschlafen',{eyeBlink:.42,browInnerUp:.35,browDown:.20,mouthFrown:.25,mouthShrugLower:.25,jawOpen:.08},{rot:.12,blinz:.3});
R('schreck',{browInnerUp:.72,browOuterUp:.86,eyeWide:.58,jawOpen:.52,mouthFunnel:.10,mouthStretch:.12},{rot:.05,blinz:0,unruhe:.04});
R('horror',{browInnerUp:.95,browOuterUp:.55,eyeWide:.62,jawOpen:.24,mouthStretch:.62,mouthLowerDown:.34},{rot:0,blinz:0,unruhe:.05});
R('unschuld',{browInnerUp:.86,browOuterUp:.60,mouthPucker:.52,mouthPress:.12,cheekSquint:.10},{rot:.20,blinz:.4});
R('schmal',{browDown:.62,eyeSquint:.58,mouthPress:.42,mouthLeft:.18,noseSneer:.14},{rot:.10,blinz:.1});
R('sauer',{browDown:.66,mouthPress:.38,mouthShrugLower:.40,noseSneer:.26,mouthFrown:.24},{rot:.25,blinz:.1});
R('selig',{eyeBlink:.86,mouthSmile:.60,browInnerUp:.55,browOuterUp:.35,cheekSquint:.34},{rot:.14,blinz:0,unruhe:.05});
R('liebe',{mouthSmile:.62,eyeBlink:.28,browInnerUp:.66,browOuterUp:.30,cheekSquint:.34},{rot:.14,blinz:.3});
R('einatmen',{browOuterUp:.60,browInnerUp:.20,eyeWide:.20,mouthPucker:.20,cheekPuff:.40,mouthPress:.30},{rot:.12,blinz:.1});
R('nein',{browDown:.55,browOuterUp:.15,mouthPress:.36,mouthShrugLower:.42,cheekPuff:.18},{rot:.12,blinz:.1});
R('ja',{browInnerUp:.80,browOuterUp:.80,eyeWide:.46,mouthSmile:.46,jawOpen:.16},{rot:.10,blinz:.1});
R('verdutzt',{browInnerUp:.74,browOuterUp:.72,eyeWide:.36,jawOpen:.12,mouthFrown:.20,mouthStretch:.12},{rot:.08,blinz:.4});
R('kiefer',{jawOpen:.58,browInnerUp:.45,browOuterUp:.62,eyeWide:.36,mouthFunnel:.06},{rot:.04,blinz:.1});
R('streng',{browDown:.42,browOuterUp:.12,mouthPress:.30,mouthShrugLower:.30,eyeSquint:.14},{rot:.06,blinz:.3});
R('schluck',{browInnerUp:.84,browOuterUp:.36,mouthPress:.50,mouthStretch:.36,eyeWide:.30},{rot:.05,blinz:.5});
R('kraft',{browDown:.50,mouthStretch:.52,mouthLowerDown:.40,mouthUpperUp:.36,eyeSquint:.36,noseSneer:.34,cheekSquint:.36,jawOpen:.05},{rot:.35,blinz:.1});
R('puste',{cheekPuff:.62,browDown:.40,mouthPress:.48,eyeSquint:.36,browInnerUp:.25},{rot:.35,blinz:.1});
R('zufrieden',{mouthSmile:.44,eyeBlink:.40,browOuterUp:.46,mouthPress:.24,cheekSquint:.26},{rot:.06,blinz:.2});
R('klein',{browInnerUp:.90,mouthPress:.44,mouthFrown:.30,mouthShrugLower:.36,eyeWide:.26},{rot:.12,blinz:.5});
R('verlegen',{browInnerUp:.86,browOuterUp:.24,mouthSmile:.40,mouthPress:.32,mouthStretch:.18,cheekSquint:.20},{rot:.55,blinz:.8});
R('schimpf',{browDown:.72,jawOpen:.44,noseSneer:.38,mouthUpperUp:.24,mouthFrown:.20,eyeWide:.18},{rot:.20,blinz:0});
R('misstrau',{browDownLeft:.60,browOuterUpRight:.72,eyeSquintLeft:.46,eyeSquintRight:.20,mouthLeft:.26,mouthPress:.26},{rot:.04,blinz:.2});
R('schnupper',{noseSneer:.40,browDownLeft:.34,browOuterUpRight:.60,mouthPress:.24,eyeSquint:.20},{rot:.04,blinz:.3});
R('gefroren',{mouthSmile:.72,mouthStretch:.40,mouthUpperUp:.26,browInnerUp:.70,browOuterUp:.66,eyeWide:.52,jawOpen:.08},{rot:0,blinz:0,unruhe:.03});
R('breit',{mouthSmile:1.0,mouthStretch:.55,mouthUpperUp:.46,mouthLowerDown:.30,browInnerUp:.62,browOuterUp:.70,eyeWide:.46,jawOpen:.04},{rot:.04,blinz:.05,unruhe:.04});
R('hektik',{browDown:.30,browInnerUp:.50,mouthPress:.24,mouthStretch:.40,eyeWide:.30,jawOpen:.10},{rot:.20,blinz:.2});
R('spaeh',{browDown:.36,eyeSquintLeft:.50,browOuterUpRight:.52,mouthPucker:.28,mouthPress:.18},{rot:.06,blinz:.1,unruhe:.05});
R('lippe',{browInnerUp:.92,mouthShrugLower:.78,mouthFrown:.42,mouthPucker:.12,eyeWide:.12},{rot:.12,blinz:.5,unruhe:.05});
R('poker',{browOuterUp:.26,mouthPress:.34,mouthShrugLower:.22,eyeBlink:.14},{rot:.02,blinz:.3,unruhe:.03});
R('zwinker',{eyeBlinkLeft:1,eyeSquintLeft:.55,cheekSquintLeft:.6,mouthSmileLeft:.62,mouthPress:.20,browOuterUpRight:.42,browDownLeft:.30},{rot:.06,blinz:0,unruhe:.03});
R('ruehrt',{browInnerUp:.86,browOuterUp:.24,mouthPress:.36,mouthSmile:.30,eyeBlink:.10,mouthShrugLower:.30},{rot:.20,blinz:.9});
R('ratlos',{browInnerUp:.74,browOuterUp:.62,mouthShrugLower:.60,mouthPress:.34,mouthFrown:.24,eyeWide:.12},{rot:.06,blinz:.5});
R('fragt',{browInnerUp:.70,browOuterUp:.50,jawOpen:.18,mouthFrown:.10,eyeWide:.24},{rot:.05,blinz:.5});
R('enttaeuscht',{browInnerUp:.80,mouthFrown:.44,mouthShrugLower:.30,jawOpen:.06,eyeBlink:.12},{rot:.08,blinz:.5});
R('stolz',{mouthSmile:.52,browOuterUp:.40,mouthPress:.18,cheekSquint:.28,eyeBlink:.08},{rot:.06,blinz:.5});
R('bitte',{browInnerUp:.88,mouthSmile:.26,mouthStretch:.22,mouthPress:.20,eyeWide:.14},{rot:.16,blinz:.6});
R('kaut',{cheekPuff:.36,mouthSmile:.36,mouthPress:.26,cheekSquint:.28,browOuterUp:.20},{rot:.10,blinz:.5});
R('denkt',{browOuterUpLeft:.70,browDownRight:.30,mouthLeft:.22,mouthPucker:.20,mouthPress:.12,eyeSquint:.10},{rot:.04,blinz:.5,unruhe:.06});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,/79$/.test(r[0])?r[0]:r[0]+'79',...r.slice(1)]),o);
