// Figuren des Films 81: Bauer, Clara, Bürgermeister, Kollegin, Nachbar, Dorffrau. Alles freie Erfindungen, niemand ist einem Menschen nachgebildet
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht as G} from 'mensch';import {registriereAusdruck} from 'mimik';import {STILE} from '/engine/haare.js';import {BRILLEN} from '/engine/zubehoer.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {patch} from './patch.js';
const {sin,cos,abs,PI}=Math;
BRILLEN.clara81??={form:a=>{const [x,y]=BRILLEN.rund.form(a);return[x*1.02,y*1.02]},stark:.0026,tief:.0032,farbe:'#f2b705'};
G('Bauer81',{'eyes/eye-scale':.05,'head/head-square':.40,'head/head-oval':.10,'nose/nose-scale-horiz':.06,'nose/nose-volume':.10,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.18,'cheek/cheek-bones':.40,'cheek/cheek-volume':.10,'chin/chin-width':.26,'chin/chin-prominent':.30,'chin/chin-cleft':.70,'eyebrows/eyebrows-angle':.06});
G('Clara81',{'eyes/eye-scale':.06,'head/head-oval':.40,'head/head-rectangular':.26,'nose/nose-scale-vert':.08,'nose/nose-scale-horiz':.14,'nose/nose-point':.06,'mouth/mouth-scale-horiz':.22,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.34,'mouth/mouth-upperlip-volume':.22,'mouth/mouth-laugh-lines':.44,'cheek/cheek-bones':.95,'cheek/cheek-volume':-.18,'chin/chin-width':-.14,'eyebrows/eyebrows-angle':.12});
G('Meister81',{'eyes/eye-scale':.08,'head/head-round':.72,'head/head-fat':.34,'nose/nose-scale-horiz':.10,'nose/nose-scale-vert':-.10,'nose/nose-volume':.12,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.28,'mouth/mouth-lowerlip-volume':.26,'cheek/cheek-volume':.66,'chin/chin-width':.10});
G('Kollegin81',{'eyes/eye-scale':.06,'head/head-diamond':.34,'head/head-oval':.22,'nose/nose-scale-vert':.10,'nose/nose-point':.16,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.08,'mouth/mouth-lowerlip-volume':.24,'cheek/cheek-bones':.54,'chin/chin-prominent':.16,'chin/chin-width':-.08});
G('Nachbar81',{'eyes/eye-scale':.05,'head/head-rectangular':.40,'head/head-oval':.20,'nose/nose-scale-vert':.18,'nose/nose-scale-horiz':-.04,'nose/nose-point':.24,'mouth/mouth-scale-horiz':.22,'mouth/mouth-angles':.10,'mouth/mouth-laugh-lines':.34,'cheek/cheek-bones':.44,'cheek/cheek-volume':-.22,'chin/chin-prominent':.22,'chin/chin-width':-.16});
G('Dorffrau81',{'head/head-round':.4,'cheek/cheek-volume':.3});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x}),neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
const amKopf=(m,g,mt,p)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;q.userData.amKopf=true;if(p)q.position.set(...p);m.kopf.add(q);return q};
// Geflochtener hoher Knoten: zwei Zöpfe, zur Schnecke gelegt
let KN=null;const knoten=()=>{if(KN)return KN;const L=[],weg=u=>{const a=u*2*PI*2.6,r=lerp(.046,.008,u**1.15),y=lerp(-.004,.040,u**.8);return V(cos(a)*r,y,sin(a)*r)};
  const C=new T.CatmullRomCurve3(Array.from({length:90},(_,i)=>weg(i/89)));const n=230;for(let s=0;s<3;s++)for(let f=0;f<5;f++){const P=[];for(let i=0;i<=n;i++){const u=i/n,p=C.getPointAt(u),t=C.getTangentAt(u),au=V(p.x,0,p.z).normalize(),up=V(0,1,0),ph=u*2*PI*17+s*2*PI/3,k=lerp(1,.72,u);const w=f/5*2*PI;P.push(p.clone().addScaledVector(up,(sin(ph)*.0088+.0036*cos(w+ph*.3))*k).addScaledVector(au,(sin(2*ph)*.0044+.0036*sin(w+ph*.3))*k))}
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(P),n,.0032,5),c=[],h=.78+.5*zufall(f+s*7,3);for(let i=0;i<g.attributes.position.count;i++)c.push(.42*h,.42*h,.44*h);g.setAttribute('color',new T.Float32BufferAttribute(c,3));L.push(g)}
  return KN=mergeGeometries(L)};
const kM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.12,sheenRoughness:.45,sheenColor:new T.Color('#8a8a92')});
if(!STILE.bauer81){const Z=STILE.zopftief;STILE.bauer81={...Z,ansatz:{stirn:-.15,ecken:-.17,kotelett:-.02}}}
if(!STILE.meister81){const Z=STILE.tolle,[a,c]=Z.lagen;STILE.meister81={...Z,lagen:[a,{...c,n:1150,streuung:.05,buendel:.30,lang:r=>.050+.040*stufe(-.03,.06,r.p[2]),vol:r=>.010+.026*stufe(-.01,.06,r.p[2]),kamm:(p,t)=>[p[0]*.8-.12,1.15*stufe(.02,.06,p[2])*(1-t*1.9),-1.15],anlegen:.62,haft:.30}]}}
if(!STILE.clara81){const Z=STILE.dutt,add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);STILE.clara81={...Z,extra(){},nach:(m,o,H)=>{let p=[0,.112,-.088];for(let i=0;i<6;i++)p=add(p,H.feld.grad(p),.004-H.feld.wert(p));const q=amKopf(m,knoten(),kM,p);q.quaternion.setFromUnitVectors(V(0,1,0),V(0,.80,-.60).normalize());q.scale.setScalar(1.12);
  // unterer Halt: dunkles Band
  const r=amKopf(m,new T.TorusGeometry(.040,.0035,8,40),new T.MeshStandardMaterial({color:'#12a5a0',roughness:.8}),p);r.quaternion.setFromUnitVectors(V(0,0,1),V(0,.80,-.60).normalize());return q}}}
// Stoff innen unter dem Saum der äußeren Lage ausblenden
export const saum=(m,innen,aussen,um=.10)=>{const J=m.teile[aussen]?.geometry.attributes.position;if(!J)return m;let y=9;for(let i=0;i<J.count;i++)y=Math.min(y,J.getY(i));for(const k in m.teile)if(innen.test(k)){const o=m.teile[k];[o,...o.children].filter(q=>q.isMesh).forEach((q,i)=>patch(q,'saum81'+k+i,`if(vTa.y<${(y+um).toFixed(4)})discard;`))}return m};
export const GRUEN='#2c5a3c',GELB='#f2c313',TUERKIS='#12a3a6',GRAU='#aab0b6',BLAU='#22335f',ORANGE='#ee7a22';
export const bauer=(b,o={})=>{const m=neu(b,{gesicht:'Bauer81',alter:32,groesse:1.85,gewicht:.44,muskel:.68,haut:'#e0a07c',haar:'bauer81',haarfarbe:'#6e2612',haarlaenge:1.15,brauenfarbe:'#4e1e0e',brauen:11,auge:'#4f7f4a',lippenfarbe:'#b8655a',teile:[TT('hemdarbeit','#f3e9d2'),TT('latzhose',GRUEN,{gewebe:'denim',rein:'gummistiefel'}),TT('gummistiefel',GELB)]},o);m.name='bauer';{const top=k=>{let y=-9;const A=m.teile[k]?.geometry.attributes.position;if(A)for(let i=0;i<A.count;i++)y=Math.max(y,A.getY(i));return y},st=top('gummistiefel');for(const [k,c] of [['hemdarbeit','if(vTa.y<1.03)discard;'],['latzhose',`if(vTa.y<${(st-.012).toFixed(4)})discard;`]]){const o=m.teile[k];if(o)[o,...o.children].filter(q=>q.isMesh&&!Array.isArray(q.material)).forEach((q,i)=>patch(q,'bauer81'+k+i,c))}}return m};
export const clara=(b,o={})=>{const m=neu(b,{gesicht:'Clara81',frau:true,alter:61,groesse:1.79,gewicht:.24,haut:'#6b4330',herkunft:[.05,0,.95],haar:'clara81',haarfarbe:'#b9b8bb',graue:.9,brauenfarbe:'#4a4644',brauen:4,auge:'#2f1a10',lippenfarbe:'#8a4b43',brille:'clara81',teile:[TT('schnuerstiefel','#6b4326'),TT('stoffhose','#b9ab8e'),TT('tshirt','#0d7f82',{rein:true}),TT('jacke',TUERKIS)]},o);m.name='clara';saum(m,/tshirt/,'jacke');return m};
export const meister=(b,o={})=>{const m=neu(b,{gesicht:'Meister81',alter:45,groesse:1.63,gewicht:.72,bauch:.55,haut:'#efc4a0',herkunft:[0,1,0],haar:'meister81',haarfarbe:'#15110f',brauenfarbe:'#15110f',brauen:5,auge:'#2c1a10',lippenfarbe:'#b96a60',teile:[TT('halbschuh','#6e4426'),TT('stoffhose',GRAU),TT('hemdzu','#f6f4ee',{rein:true}),TT('fliege','#f7c51e'),TT('sakko',{farbe:GRAU,gewebe:'tuch'})]},o);m.name='meister';saum(m,/hemd/,'sakko');return m};
export const kollegin=(b,o={})=>{const m=neu(b,{gesicht:'Kollegin81',frau:true,alter:44,groesse:1.78,gewicht:.30,haut:'#f0c6a8',haar:'zopf',haarfarbe:'#5a3a24',brauenfarbe:'#4a3020',brauen:4,auge:'#5f7f96',lippenfarbe:'#b9605a',teile:[TT('sneaker','#f5f4f0'),TT('stoffhose',BLAU),TT('tshirt','#f4f1ea',{rein:true}),TT('sakko',{farbe:BLAU,gewebe:'tuch'})]},o);m.name='kollegin';saum(m,/tshirt/,'sakko');return m};
export const nachbar=(b,o={})=>{const m=neu(b,{gesicht:'Nachbar81',alter:51,groesse:1.80,gewicht:.26,haut:'#ebbd9c',haar:'kurz',haarfarbe:'#8a6a3e',brauenfarbe:'#6e5230',brauen:9,auge:'#5b7f9a',lippenfarbe:'#b56a5c',hut:{form:'strohhut',farbe:'#ecd9a4',band:'#4f7a4a'},teile:[TT('halbschuh','#5a4632'),TT('stoffhose','#6d7a5a'),TT('hemdzu','#eef1f0',{rein:true}),TT('strickjacke',ORANGE,{gewebe:'strick'})]},o);m.name='nachbar';saum(m,/hemd/,'strickjacke');return m};
export const dorffrau=(b,o={})=>{const m=neu(b,{gesicht:'Dorffrau81',frau:true,alter:58,groesse:1.64,gewicht:.5,haut:'#e6b08c',haar:'bob',haarfarbe:'#9a4a2c',brauenfarbe:'#6a3a24',auge:'#5a4a30',teile:[TT('halbschuh','#4a3a30'),TT('stoffhose','#4b4a63'),TT('pullover','#7a4f9a',{gewebe:'strick'})]},o);m.name='dorffrau';return m};
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'81',{r,rot:.08,blinz:.6,unruhe:.22,...o});
R('kraft',{eyeBlink:1,browDown:1.05,mouthStretch:.95,mouthLowerDown:.85,mouthUpperUp:.70,noseSneer:.85,cheekSquint:1,eyeSquint:.6,jawOpen:.06,mouthFrown:.25},{rot:.95,blinz:0,unruhe:.10});
R('kraftauf',{browDown:.55,eyeSquint:.45,mouthStretch:.55,mouthLowerDown:.42,mouthUpperUp:.36,noseSneer:.36,cheekSquint:.42,jawOpen:.05},{rot:.85,blinz:.1});
R('puste',{cheekPuff:.75,browInnerUp:.55,browOuterUp:.55,mouthPress:.50,eyeWide:.30},{rot:.90,blinz:0});
R('plumps',{browInnerUp:.75,browOuterUp:.85,eyeWide:.62,jawOpen:.42,mouthFunnel:.35},{rot:.55,blinz:0,unruhe:.05});
R('stolz',{mouthSmile:.82,browOuterUp:.46,cheekSquint:.34,eyeSquint:.06,mouthUpperUp:.18,jawOpen:.08},{rot:.35,blinz:.5});
R('strahl',{mouthSmile:.92,jawOpen:.22,cheekSquint:.44,browInnerUp:.26,browOuterUp:.40,mouthUpperUp:.30},{rot:.18,blinz:.4});
R('froh',{mouthSmile:.60,browOuterUp:.26,cheekSquint:.30,eyeSquint:.08},{rot:.10,blinz:.5});
R('schreck',{browInnerUp:.72,browOuterUp:.86,eyeWide:.60,jawOpen:.50,mouthFunnel:.12,mouthStretch:.12},{rot:.08,blinz:0,unruhe:.04});
R('ertappt',{browInnerUp:.86,browOuterUp:.74,eyeWide:.56,mouthPress:.40,mouthStretch:.42,jawOpen:.03},{rot:.30,blinz:.1,unruhe:.05});
R('verlegen',{browInnerUp:.86,browOuterUp:.30,mouthSmile:.62,mouthPress:.12,mouthStretch:.24,mouthUpperUp:.14,cheekSquint:.26},{rot:.60,blinz:.7});
R('pst',{browInnerUp:.40,browOuterUp:.86,mouthPucker:.62,mouthFunnel:.24,eyeWide:.24},{rot:.12,blinz:.2});
R('lesen',{browDown:.18,browInnerUp:.30,eyeSquint:.16,mouthPucker:.16,mouthPress:.14},{rot:.04,blinz:.6});
R('stutzt',{browDownLeft:.45,browOuterUpRight:.72,eyeSquintLeft:.28,mouthPucker:.22,mouthLeft:.18},{rot:.04,blinz:.4});
R('empoert',{browDown:.50,browOuterUp:.36,eyeWide:.42,jawOpen:.22,mouthFrown:.30,noseSneer:.22},{rot:.18,blinz:.1});
R('rechnet',{browDown:.32,browInnerUp:.36,mouthPucker:.34,mouthRight:.22,eyeSquint:.10},{rot:.05,blinz:.5});
R('eilig',{browDown:.40,browInnerUp:.35,jawOpen:.30,mouthStretch:.22,eyeWide:.20,cheekSquint:.10},{rot:.34,blinz:.2});
R('lacht',{mouthSmile:.98,jawOpen:.52,cheekSquint:.66,eyeSquint:.46,browInnerUp:.24,browOuterUp:.30,mouthUpperUp:.38},{rot:.40,blinz:.1});
R('gefroren',{mouthSmile:.74,mouthStretch:.42,mouthUpperUp:.26,browInnerUp:.74,browOuterUp:.70,eyeWide:.56,jawOpen:.12},{rot:.05,blinz:0,unruhe:.03});
R('schluck',{browInnerUp:.88,browOuterUp:.42,mouthPress:.56,mouthStretch:.38,eyeWide:.36},{rot:.0,blinz:.3});
R('streng',{browDown:.56,mouthPress:.42,mouthShrugLower:.36,eyeSquint:.20,noseSneer:.10},{rot:.12,blinz:.2});
R('neugier',{browInnerUp:.50,browOuterUp:.62,eyeWide:.26,mouthPucker:.12,jawOpen:.06},{rot:.05,blinz:.4});
R('staunt',{browInnerUp:.62,browOuterUp:.80,eyeWide:.44,jawOpen:.36,mouthFunnel:.10},{rot:.06,blinz:.2});
R('fordernd',{browDown:.58,mouthPress:.34,mouthFrown:.22,eyeSquint:.14,mouthShrugLower:.20},{rot:.10,blinz:.3});
R('nein',{browInnerUp:.92,browOuterUp:.60,eyeWide:.46,mouthFrown:.30,mouthStretch:.34,jawOpen:.16},{rot:.45,blinz:.1});
R('bitte',{browInnerUp:.96,mouthSmile:.22,mouthStretch:.24,mouthPress:.16,eyeWide:.26},{rot:.26,blinz:.5});
R('schiel',{browInnerUp:.74,browOuterUp:.50,mouthPress:.40,mouthLeft:.34,mouthStretch:.24,eyeWide:.14},{rot:.48,blinz:.2});
R('ratlos',{browInnerUp:.78,browOuterUp:.66,mouthShrugLower:.66,mouthPress:.34,mouthFrown:.28},{rot:.05,blinz:.5});
R('anklage',{browDown:.36,browOuterUp:.20,eyeWide:.20,mouthPress:.36,mouthShrugLower:.26},{rot:.08,blinz:.1,unruhe:.05});
R('tratsch',{browInnerUp:.34,browOuterUp:.92,eyeWide:.32,mouthSmile:.30,jawOpen:.10,cheekSquint:.10},{rot:.12,blinz:.3});
R('drueckt',{browDown:.30,browOuterUp:.34,cheekPuff:.46,mouthPress:.40,eyeSquint:.22},{rot:.30,blinz:.1});
R('matsch',{browInnerUp:.60,browOuterUp:.40,mouthPress:.40,mouthFrown:.36,eyeSquint:.20,mouthShrugLower:.40},{rot:.10,blinz:.8});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,/81$/.test(r[0])?r[0]:r[0]+'81',...r.slice(1)]),o);

// Kopf hochrot vor Anstrengung: u 0..1
export const hochrot=(m,u)=>{const U=m.hautMat?.userData?.haut;if(!U?.uRot)return;m._rot0??=U.uRot.value;U.uRot.value=m._rot0*(1+4.2*u)};
