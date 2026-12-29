// Figuren des Films 80: Frida, Papa, Mama, Oma, Forscherin, Student. Dazu Lockenzopf, Bleistift, Ausdrücke. Alles freie Erfindungen
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht as G} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE} from '/engine/haare.js';
import {BRILLEN} from '/engine/zubehoer.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {patch} from './patch.js';
import * as W from 'welt';
import {stoffpunkt} from './spiel.js';
const {sin,cos,abs,PI}=Math;
BRILLEN.frida80??={form:a=>{const [x,y]=BRILLEN.rund.form(a);return[x*.98,y*.98]},stark:.0026,tief:.0034,farbe:'#f8bf12'};
G('Frida80',{'eyes/eye-scale':.30,'head/head-round':.52,'head/head-oval':.14,'nose/nose-scale-vert':-.20,'nose/nose-scale-horiz':.06,'nose/nose-point':.18,'mouth/mouth-scale-horiz':.30,'mouth/mouth-angles':.26,'mouth/mouth-lowerlip-volume':.26,'cheek/cheek-volume':.46,'chin/chin-width':-.22});
G('Papa80',{'eyes/eye-scale':.06,'head/head-round':.40,'head/head-square':.22,'head/head-fat':.26,'nose/nose-volume':.30,'nose/nose-scale-horiz':.18,'nose/nose-scale-vert':.06,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.24,'mouth/mouth-laugh-lines':.40,'mouth/mouth-lowerlip-volume':.22,'cheek/cheek-volume':.36,'cheek/cheek-bones':.22,'chin/chin-width':.12,'eyebrows/eyebrows-angle':.10});
G('Mama80',{'eyes/eye-scale':.10,'head/head-oval':.44,'head/head-diamond':.22,'nose/nose-scale-vert':.08,'nose/nose-scale-horiz':-.02,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.34,'mouth/mouth-upperlip-volume':.24,'cheek/cheek-bones':.76,'cheek/cheek-volume':-.06,'chin/chin-prominent':.16,'chin/chin-width':-.06,'eyebrows/eyebrows-angle':.16});
G('Oma80',{'eyes/eye-scale':.02,'head/head-round':.62,'nose/nose-volume':.24,'nose/nose-scale-horiz':.14,'mouth/mouth-scale-horiz':.32,'mouth/mouth-angles':.36,'mouth/mouth-laugh-lines':.50,'cheek/cheek-volume':.58,'cheek/cheek-bones':.36,'chin/chin-width':.02});
G('Forsch80',{'eyes/eye-scale':.04,'head/head-rectangular':.22,'head/head-oval':.30,'nose/nose-scale-vert':.12,'nose/nose-point':.14,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.14,'cheek/cheek-bones':.56,'chin/chin-prominent':.12});
G('Stud80',{'eyes/eye-scale':.08,'head/head-square':.18,'head/head-oval':.30,'nose/nose-scale-horiz':.18,'mouth/mouth-scale-horiz':.18,'mouth/mouth-lowerlip-volume':.28,'mouth/mouth-angles':.20,'cheek/cheek-bones':.50,'chin/chin-width':.04});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x}),neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export const ORANGE='#f0752a',PETROL='#157a86',SMARAGD='#0f8a5c',LILA='#6a3fa8';
// ---------- Fridas Pferdeschwanz: Lockenbündel am Gummi, schwingt als Ganzes
let ZG=null;const zopfGeo=()=>{if(ZG)return ZG;const L=[];for(let i=0;i<230;i++){const w=zufall(i,1)*2*PI,r=Math.sqrt(zufall(i,2)),dx=cos(w)*r,dz=sin(w)*r,Lg=.19+.10*zufall(i,3),dr=24+12*zufall(i,4),lo=.0050+.0065*zufall(i,5),ph=zufall(i,6)*6.28,P=[],n=60;for(let j=0;j<=n;j++){const e=j/n,b=stufe(0,.22,e);const br=Math.sin(Math.min(1,e*1.25)*PI*.72),x=dx*(.008+.062*br),y=.052*Math.sin(Math.min(1,e*3.0)*PI/2)*(1-e)+dz*.018*br-Lg*Math.max(0,e-.12)*1.10,z=-.004-.066*b+dz*(.008+.046*br)+.010*e;const a=ph+e*dr,k=lo*stufe(.04,.30,e);P.push(V(x+cos(a)*k,y,z+sin(a)*k))}
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(P),72,.0017+.0011*zufall(i,7),4),p=g.attributes.position,C=[],h=.75+.6*zufall(i,8),c=new T.CatmullRomCurve3(P);for(let k=0;k<p.count;k++){const q=Math.floor(k/5)/72,m=c.getPointAt(Math.min(1,q)),f=1-.8*q**4;p.setXYZ(k,m.x+(p.getX(k)-m.x)*f,m.y+(p.getY(k)-m.y)*f,m.z+(p.getZ(k)-m.z)*f);C.push(.022*h,.013*h,.010*h)}g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(C,3));L.push(g)}return ZG=mergeGeometries(L)};
const amKopf=(m,g,mt,p)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;q.userData.amKopf=true;if(p)q.position.set(...p);m.kopf.add(q);return q};
const hm=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.10,sheenRoughness:.4,sheenColor:new T.Color('#5a3a2a')});
// Kringel an der Schläfe: kurze Locken vor den Ohren und an der Stirn
let KG=null;const kringel=()=>{if(KG)return KG;const L=[];const lo=(x,y,z,lg,r,i,s)=>{const P=[];for(let j=0;j<=30;j++){const e=j/30,a=e*(9+3*zufall(i,3))+i,k=r*stufe(0,.25,e)*(1-.3*e);P.push(V(x+s*(.004*e+cos(a)*k),y-lg*e,z+.006*Math.sin(e*3)+sin(a)*k))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(P),40,.0013,5),n=g.attributes.position.count,C=[];for(let k=0;k<n;k++)C.push(.020,.012,.010);g.setAttribute('color',new T.Float32BufferAttribute(C,3));L.push(g)};for(const s of [1,-1])for(let i=0;i<9;i++)lo(s*(.0735+.003*zufall(i,s+5)),.052-.010*zufall(i,7),.020+.010*(i%3)-.004*zufall(i,9),.050+.034*zufall(i,8),.0042+.0022*zufall(i,4),i+(s>0?0:20),s);return KG=mergeGeometries(L)};
if(!STILE.frida80){const Z=STILE.dutt,add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);STILE.frida80={...Z,ansatz:{stirn:-.14,ecken:-.13,kotelett:-.05},extra(){},nach:(m,o,H)=>{let p=[0,.112,-.088];for(let i=0;i<6;i++)p=add(p,H.feld.grad(p),.007-H.feld.wert(p));const t=STILE.zopf.nach(m,{...o,gummi:'#ff7a1f'},H);t.position.set(...p);t.quaternion.setFromUnitVectors(V(0,0,1),V(0,.72,-.70).normalize());t.scale.setScalar(1.25);const g=new T.Group();g.position.copy(t.position).add(V(0,.004,-.003));const q=new T.Mesh(zopfGeo(),hm);q.castShadow=q.receiveShadow=true;q.userData.amKopf=true;g.add(q);m.kopf.add(g);m.zopf=g;amKopf(m,kringel(),hm);return t}}}
// zopf(m,hoch,seite): hoch 0 = hängt, 1 = waagerecht nach hinten; seite = Ausschlag
export const zopf=(m,hoch=0,seite=0)=>{m.zopf.rotation.set(1.45*hoch,0,seite,'ZXY')};
const FR={gesicht:'Frida80',frau:true,alter:8,groesse:1.27,gewicht:.24,haut:'#b27a52',herkunft:[.5,.1,.4],haar:'frida80',haarfarbe:'#17100e',brauenfarbe:'#1c120e',brauen:5,auge:'#3f2414',lippenfarbe:'#b0635a',brille:'frida80'};
const saum=(m,innen,aussen,um=.10)=>{const J=m.teile[aussen]?.geometry.attributes.position;if(!J)return m;let y=9;for(let i=0;i<J.count;i++)y=Math.min(y,J.getY(i));for(const k in m.teile)if(innen.test(k)){const o=m.teile[k];[o,...o.children].filter(q=>q.isMesh).forEach((q,i)=>patch(q,'saum80'+k+i,`if(vTa.y<${(y+um).toFixed(4)})discard;`))}return m};
export const frida=(b,o={})=>{const m=neu(b,{...FR,teile:[TT('strumpfhose','#f5f2ea'),TT('socken',LILA,{gewebe:'strick'}),TT('rock','#4a74b8',{gewebe:'denim'}),TT('pullover',ORANGE,{gewebe:'strick'})]},o);
  // Bleistift hinter dem linken Ohr
  {const g=new T.Group();const s=(r,h,f,y,o=r)=>{const q=new T.Mesh(new T.CylinderGeometry(o,r,h,8),new T.MeshStandardMaterial({color:f,roughness:.6}));q.position.y=y;q.castShadow=true;q.userData.amKopf=true;g.add(q)};s(.0036,.060,'#2f9a4a',0);s(.0036,.010,'#e8c79a',.035,.0012);s(.0014,.004,'#2a2420',.041,.0002);s(.0038,.007,'#e86a8a',-.0335);g.position.set(.0800,.030,-.002);g.rotation.set(1.42,0,-.10);m.kopf.add(g);m.stift=g}
  m.name='frida';return m};
const PA={gesicht:'Papa80',alter:45,groesse:1.84,gewicht:.62,bauch:.30,muskel:.35,haut:'#a87450',herkunft:[.5,.1,.4],haar:'glatze',brauenfarbe:'#1a1210',brauen:11,auge:'#5a3418',bart:'kurz',bartfarbe:'#231b18',graue:.12,lippenfarbe:'#a9655a'};
// aufgesetzte Brusttasche der Strickjacke, sitzt am Brustknochen
const brusttasche=(b,m)=>{m.updateMatrixWorld(true);const P=stoffpunkt(m,.092,1.24),g=W.requisit(B=>{B.q(.112,.110,.008,'stoff:#2595a2',[0,-.055,0],null,{r:.010});B.q(.114,.016,.011,'stoff:#1b7f8b',[0,.040,0],null,{r:.004})})(b);g.position.copy(P).add(V(0,0,-.003));g.rotation.x=-.10;g.updateMatrixWorld(true);m.k.brust.attach(g);m.tasche=g};
export const papa=(b,o={})=>{const m=neu(b,{...PA,teile:[TT('halbschuh','#8a3a3a',{gewebe:'wolle'}),TT('stoffhose','#474b54'),TT('hemdzu','#f3f0e8',{rein:true}),TT('strickjacke',PETROL,{gewebe:'strick'})]},o);saum(m,/hemd/,'strickjacke');{const h=m.teile.halbschuh;if(h)[h,...h.children].filter(q=>q.isMesh&&!Array.isArray(q.material)).forEach((q,i)=>patch(q,'karoschuh80'+i,`{vec2 p=vec2(vTa.x+vTa.y*.7,vTa.z-vTa.y*.7)/.030;vec2 f=step(.5,fract(p));vec2 l=step(.92,fract(p*1.));diffuseColor.rgb=mix(vec3(.38,.055,.06),vec3(.055,.09,.20),(f.x+f.y)*.42);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.72,.50),max(l.x,l.y)*.7);}`))}m.name='papa';brusttasche(b,m);return m};
// Bluse vorn glätten: keine Beulen, weicher Stofffall
const glatt=(m,re,y0,y1,n=60)=>{const q=[];m.traverse(o=>{if(o.isMesh&&re.test(o.name)&&o.geometry.attributes.position&&!q.includes(o.geometry))q.push(o.geometry)});for(const g of q){if(!g.index||g.userData.glatt)continue;g.userData.glatt=1;const A=g.attributes.position,N=A.count,I=g.index.array,key=new Map(),rep=new Int32Array(N);for(let i=0;i<N;i++){const k=Math.round(A.getX(i)*5e3)+','+Math.round(A.getY(i)*5e3)+','+Math.round(A.getZ(i)*5e3);if(!key.has(k))key.set(k,i);rep[i]=key.get(k)}const nb=Array.from({length:N},()=>null);for(let i=0;i<I.length;i+=3)for(const [a,c] of [[0,1],[1,2],[2,0]]){const x=rep[I[i+a]],y=rep[I[i+c]];if(x!==y){(nb[x]??=new Set()).add(y);(nb[y]??=new Set()).add(x)}}const w=new Float32Array(N),Z=new Float32Array(N);for(let i=0;i<N;i++){Z[i]=A.getZ(i);const y=A.getY(i);w[i]=stufe(y0-.05,y0+.02,y)*(1-stufe(y1-.02,y1+.05,y))*stufe(.02,.06,A.getZ(i))}for(let k=0;k<n;k++){const Q=Z.slice();for(let i=0;i<N;i++)if(rep[i]===i&&w[i]>0&&nb[i]){let s=0;for(const j of nb[i])s+=Q[j];Z[i]=lerp(Q[i],s/nb[i].size,.6*w[i])}}// nichts darf unter die Haut sinken: Abstand zum alten Stoff ausweiten und weich dazugeben
 let D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=rep[i]===i?Math.max(0,A.getZ(i)-Z[i]):0;for(let k=0;k<46;k++){const Q=D.slice();for(let i=0;i<N;i++)if(rep[i]===i&&nb[i]){let s=0,x=Q[i];for(const j of nb[i]){s+=Q[j];x=Math.max(x,Q[j])}D[i]=k<12?x:lerp(Q[i],s/nb[i].size,.6)}}for(let i=0;i<N;i++)Z[i]+=D[i]*w[i]*1.0;
 if(g.attributes.ao){const a=g.attributes.ao.clone();let M=0;for(let i=0;i<a.count;i++)M=Math.max(M,a.getX(i));for(let i=0;i<a.count;i++)a.setX(i,lerp(a.getX(i),M,Math.min(1,w[rep[i]]*1.2)*.95));g.setAttribute('ao',a)}
 for(let i=0;i<N;i++)if(w[i]>.02&&rep[i]===i&&m._dz)m._dz.push([A.getX(i),A.getY(i),Math.max(0,Z[i]-A.getZ(i))]);
 for(let i=0;i<N;i++)A.setZ(i,Z[rep[i]]);A.needsUpdate=true;g.computeVertexNormals()}};
// Jacke um denselben Betrag nach vorn, damit die Bluse nirgends durchsticht
const mitgehen=(m,re,D)=>{const G=new Map(),r=.02,ke=(x,y)=>Math.round(x/r)+','+Math.round(y/r);for(const [x,y,d] of D){const k=ke(x,y);G.set(k,Math.max(G.get(k)||0,d))}const q=[];m.traverse(o=>{if(o.isMesh&&re.test(o.name)&&!q.includes(o.geometry))q.push(o.geometry)});for(const g of q){if(g.userData.mit)continue;g.userData.mit=1;const A=g.attributes.position;for(let i=0;i<A.count;i++){if(A.getZ(i)<.02)continue;let d=0,n=0;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const v=G.get(ke(A.getX(i)+a*r,A.getY(i)+c*r));if(v!==undefined){d=Math.max(d,v)}n++}A.setZ(i,A.getZ(i)+(d+.003*(d>0?1:0))*stufe(.02,.07,A.getZ(i)))}A.needsUpdate=true;g.computeVertexNormals()}};
export const mama=(b,o={})=>{const m=neu(b,{gesicht:'Mama80',frau:true,alter:37,groesse:1.76,gewicht:.30,muskel:.32,haut:'#b9815c',herkunft:[.7,.1,.2],haar:'seitlang',haarfarbe:'#3a231a',brauenfarbe:'#2f1d16',brauen:4,auge:'#6b6a34',lippenfarbe:'#ad5a54',teile:[TT('sneaker','#f4f2ec'),TT('stoffhose','#24262c'),TT('bluse','#f3ead6',{rein:true}),TT('sakko',{farbe:SMARAGD,gewebe:'tuch'})]},o);const au=new T.MeshStandardMaterial({color:'#e0b04a',metalness:1,roughness:.28});m.ohrringe=[1,-1].map(s=>amKopf(m,new T.TorusGeometry(.0062,.0011,8,24),au,[s*.0765,-.040,-.004]));m.ohrringe.forEach(q=>q.rotation.y=.5);m.name='mama';m._dz=[];saum(m,/bluse/,'sakko');glatt(m,/bluse/,1.05,1.42);mitgehen(m,/sakko/,m._dz);return m};
export const oma=(b,o={})=>{const m=neu(b,{gesicht:'Oma80',frau:true,alter:70,groesse:1.57,gewicht:.62,bauch:.3,haut:'#b07c58',herkunft:[.5,.1,.4],haar:'pixie',haarfarbe:'#e3e1de',graue:.8,brauenfarbe:'#b9b4ae',auge:'#4a2e18',lippenfarbe:'#ad6a5e',teile:[TT('hemdarbeit','#f4efe6'),TT('latzhose','#3463a8',{gewebe:'denim',rein:'gummistiefel'}),TT('gummistiefel','#d8242a')]},o);
  const h=m.teile.hemdarbeit;if(h)[h,...h.children].filter(q=>q.isMesh&&!Array.isArray(q.material)).forEach((q,i)=>patch(q,'karo80'+i,`{vec2 p=vec2(vTa.x+vTa.z*.6,vTa.y)/.034;vec2 f=step(.5,fract(p));float k=(f.x+f.y)*.5;diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.10,.11),k);}`));m.name='oma';return m};
export const forscherin=(b,o={})=>neu(b,{gesicht:'Forsch80',frau:true,alter:50,groesse:1.70,gewicht:.36,haut:'#eac0a4',haar:'bob',haarfarbe:'#9a7a4a',brauenfarbe:'#7a5e38',auge:'#5a7a8e',teile:[TT('halbschuh','#4a4f5a'),TT('stoffhose','#3a4250'),TT('bluse','#7d9cc0')]},o);
export const student=(b,o={})=>neu(b,{gesicht:'Stud80',alter:23,groesse:1.79,gewicht:.32,muskel:.4,haut:'#5f3d2b',herkunft:[.05,0,.95],haar:'kurz',haarfarbe:'#120d0c',brauenfarbe:'#140e0c',auge:'#3a2013',lippenfarbe:'#7d4640',teile:[TT('sneaker','#efece4'),TT('jeans','#33486e'),TT('pullover','#d9a01f',{gewebe:'strick'})]},o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'80',{r,rot:.08,blinz:.6,unruhe:.22,...o});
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
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,/80$/.test(r[0])?r[0]:r[0]+'80',...r.slice(1)]),o);
R('brille',{mouthSmile:.60,mouthSmileLeft:.20,browOuterUp:.50,cheekSquint:.26,mouthPress:.10},{rot:.06,blinz:.2});
R('jubel',{mouthSmile:.90,jawOpen:.42,cheekSquint:.50,browOuterUp:.70,browInnerUp:.40,mouthUpperUp:.32,eyeWide:.10},{rot:.10,blinz:.1});
R('blass',{browInnerUp:.92,browOuterUp:.44,eyeWide:.50,mouthStretch:.24,mouthFrown:.16,jawOpen:.06},{rot:0,blinz:.1,unruhe:.04});
R('schief',{mouthSmile:.34,mouthSmileRight:.44,mouthStretch:.40,mouthUpperUp:.16,browInnerUp:.92,browOuterUp:.40,cheekSquint:.16},{rot:.30,blinz:.4});
R('muede',{eyeBlink:.34,browInnerUp:.40,mouthFrown:.22,mouthPress:.10},{rot:.05,blinz:.5});
R('pusten',{mouthPucker:.72,mouthFunnel:.28,browInnerUp:.40,browOuterUp:.30,mouthRight:.30,cheekPuff:.22,eyeBlink:.12},{rot:.05,blinz:0});
R('starr',{browInnerUp:.50,browOuterUp:.74,eyeWide:.44,jawOpen:.10,mouthPress:.10},{rot:.02,blinz:0,unruhe:.02});
R('ernst',{browDown:.16,browInnerUp:.20,mouthPress:.42,mouthShrugLower:.26},{rot:.02,blinz:.2,unruhe:.04});
