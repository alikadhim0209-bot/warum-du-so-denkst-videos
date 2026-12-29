// Figuren: der Mann, seine Frau (die Dame), die Pflegerin, der Busfahrer, Bewohner. Dazu Ausdrücke, Filzhausschuhe, Ringe, Dahlie am Kragen, Ohrringe
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {netz,smin,smax,rausch} from '../../engine/sdf.js';
import {dahlie} from './dinge.js';import {kragen,tuch,perlen} from './kleinteile.js';
export {Mensch};
const G=registriereGesicht,PI=Math.PI;
G('Mann65',{'eyes/eye-scale':.05,'head/head-rectangular':.34,'head/head-oval':.22,'nose/nose-scale-vert':.16,'nose/nose-volume':.12,'nose/nose-greek':.22,'nose/nose-point':.04,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.18,'mouth/mouth-laugh-lines':.18,'cheek/cheek-bones':.44,'cheek/cheek-volume':-.02,'chin/chin-prominent':.26,'chin/chin-width':.16,'forehead/forehead-scale-vert':-.30});
G('Dame65',{'eyes/eye-scale':.10,'head/head-oval':.62,'head/head-invertedtriangular':.12,'nose/nose-scale-horiz':-.04,'nose/nose-scale-vert':.04,'nose/nose-point':.12,'mouth/mouth-scale-horiz':.14,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.20,'mouth/mouth-upperlip-volume':.16,'cheek/cheek-bones':.72,'cheek/cheek-volume':.02,'chin/chin-width':-.20,'chin/chin-prominent':.10,'mouth/mouth-laugh-lines':.10});
G('Pflege65',{'eyes/eye-scale':.08,'head/head-round':.30,'head/head-oval':.30,'nose/nose-scale-horiz':.04,'nose/nose-scale-vert':-.08,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.36,'mouth/mouth-dimples':.62,'mouth/mouth-lowerlip-volume':.20,'cheek/cheek-bones':.40,'cheek/cheek-volume':.20,'chin/chin-width':-.24});
G('Fahrer65',{'eyes/eye-scale':.02,'head/head-round':.66,'nose/nose-volume':.30,'nose/nose-scale-vert':-.04,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.36,'cheek/cheek-volume':.52,'cheek/cheek-bones':.20,'chin/chin-width':.12});
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);(b._koepfe??=[]).push(m);return m};
export function patch(o,key,code,kopf=''){const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);const neu=!q.vertexShader.includes('varying vec3 vTa');if(neu)q.vertexShader='varying vec3 vTa;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa=position;');q.fragmentShader=(neu?'varying vec3 vTa;\n':'')+kopf+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)};mt.customProgramCacheKey=()=>key+(vor.customProgramCacheKey?.call(vor)??'')}
// Innere Lage nimmt dort, wo sie nie zu sehen sein darf, die Farbe der äußeren an
export function tarn(m,re,wo,farbe){const f=new T.Color(farbe);m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;patch(o,'ta65'+wo+farbe,`{float x=vTa.x,y=vTa.y,z=vTa.z;if(${wo})diffuseColor.rgb=vec3(${f.r.toFixed(4)},${f.g.toFixed(4)},${f.b.toFixed(4)});}`)});return m}
// Stofflage dort ganz weglassen, wo ein eigenes Teil sitzt
export function weg(m,re,wo,futter){m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;patch(o,'we65'+wo,`{float x=vTa.x,y=vTa.y,z=vTa.z;if(${wo})discard;}`);if(futter&&/_innen$/.test(o.name))o.material.color.set(futter)});return m}
// ---------- Filzhausschuhe: dunkelblauer Filz, feste helle Sohle, gesteppter Rand. Sitzen am Fußknochen
let FG=null;
function schuhGeo(){if(FG)return FG;const top=z=>lerp(.086,.050,stufe(.02,.15,z)),wid=z=>lerp(.036,.048,stufe(-.02,.10,z))*lerp(1,.80,stufe(.13,.20,z));
  const um=(x,z,e)=>{const zz=clamp(z,-.020,.150);const w=wid(z)+e;return Math.hypot(x-.004,z-zz)-w};
  const ober=(x,y,z)=>smax(um(x,z,0),smax(y-top(z)-.0,.012-y,.01),.034)+.0006*rausch(x*900,y*900,z*900);
  const off=(x,y,z)=>Math.hypot(x/.030,(z+.004)/.040)*.034-.034; // Einschlupf
  const o=netz((x,y,z)=>smax(ober(x,y,z),-Math.max(off(x,y,z),.052-y),.006),[[-.07,0,-.08],[.07,.11,.22]],.0036);
  const s=netz((x,y,z)=>smax(um(x,z,.004),smax(y-.016,.0-y,.006),.007),[[-.07,-.01,-.08],[.07,.03,.22]],.0040);
  const L=[];for(let i=0;i<=60;i++){const a=i/60*2*PI;L.push(V(.0305*Math.sin(a)+.002,.0835-.012*stufe(.0,.05,Math.cos(a)*.040),Math.cos(a)*.0405-.004))}
  const r=new T.TubeGeometry(new T.CatmullRomCurve3(L.slice(0,-1),true),60,.0062,8,true);
  const N=[];for(let i=0;i<84;i++){const u=i/84;const a=u*2*PI;let x=Math.sin(a),z=Math.cos(a);/* Naht über der Sohle */let lo=0,hi=.3;for(let k=0;k<18;k++){const m=(lo+hi)/2;um(x*m+.004,z*m+.06,0)<0?lo=m:hi=m}N.push([x*(lo+.0012)+.004,.0225,z*(lo+.0012)+.06,Math.atan2(x,z)])}
  return FG={o,s,r,N}}
export function hausschuhe(b,m){m.sohle=.016;const g=schuhGeo(),fi=b.stoff('teppich',{meter:true,farbe:'#2b4480',rau:1,tiefe:.6}),fi2=b.stoff('teppich',{meter:true,farbe:'#1d2d58',rau:1,tiefe:.6}),so=b.mat('#cdb993',{rau:.85}),na=b.mat('#c9d2e6',{rau:.9}),st=new T.SphereGeometry(.0013,6,5).scale(1.9,1,1);
  m.schuhe65=[];for(const n of ['l','r']){const G=new T.Group(),f=m._r('fu_'+n);G.position.set(0,-f.y-.016,0);const z=m._r('ze_'+n);G.rotation.y=Math.atan2(z.x-f.x,z.z-f.z);m.k['fu_'+n].add(G);const S=1.06*(z.z-f.z)/.125;G.scale.set(S*1.03,1,S);for(const [q,mt] of [[g.o,fi],[g.s,so],[g.r,fi2]]){const h=new T.Mesh(q,mt);h.castShadow=h.receiveShadow=true;G.add(h)}
    const I=new T.InstancedMesh(st,na,g.N.length),O=new T.Object3D();g.N.forEach((p,i)=>{O.position.set(p[0],p[1],p[2]);O.rotation.set(0,p[3],0);O.updateMatrix();I.setMatrixAt(i,O.matrix)});G.add(I);m.schuhe65.push(G)}return m}
// ---------- Ring am rechten Ringfinger, beide gleich
export function ring(b,m,n='r'){const a=m._r('rin1_'+n),c=m._r('rin2_'+n),d=c.clone().sub(a),u=d.clone().normalize();const r=new T.Mesh(new T.TorusGeometry(.0096,.0017,12,40).scale(1,1,1.7),new T.MeshPhysicalMaterial({color:'#f0be4c',metalness:1,roughness:.16,envMapIntensity:1.8}));r.position.copy(d).multiplyScalar(.52);r.quaternion.setFromUnitVectors(V(0,0,1),u);r.castShadow=true;m.k['rin1_'+n].add(r);m.ring=r;return r}
// Punkt auf dem Stoff suchen (Ruhelage, Figurkoordinaten) und Ding an einen Knochen hängen
export function anStoff(m,netz_,x,y,knochen,ding,ab=.004){const A=netz_.geometry.attributes.position;let b=-1,d=1e9;for(let i=0;i<A.count;i++){if(A.getZ(i)<.02)continue;const q=(A.getX(i)-x)**2+(A.getY(i)-y)**2-.02*A.getZ(i);if(q<d){d=q;b=i}}const N=netz_.geometry.attributes.normal,n=V(N.getX(b),N.getY(b),N.getZ(b)).normalize(),p=V(A.getX(b),A.getY(b),A.getZ(b)).addScaledVector(n,ab);ding.position.copy(p.sub(m._r(knochen)));ding.quaternion.setFromUnitVectors(V(0,0,1),n);m.k[knochen].add(ding);return ding}
// Die Engine schneidet die Hose unter dem Mantel weg. Der Mantel ist hier kurz (Hüfte), also Hose einer Zwillingsfigur ohne Mantel übernehmen
export function ganzeHose(m,o){const z=new Mensch({...o,haar:'glatze',teile:o.teile.filter(q=>q.schnitt!=='mantel')}),q=z.teile.stoffhose,a=m.teile.stoffhose,h=new T.SkinnedMesh(q.geometry,q.material);h.name='stoffhose';h.castShadow=h.receiveShadow=true;h.frustumCulled=false;h.position.copy(a.position);a.parent.add(h);h.bind(a.skeleton,a.bindMatrix);a.visible=false;return h}
// ---------- Besetzung
const GR=['#c0946f','#9a6a4b','#e0b390'];
export const mann=(b,o={})=>{const m=neu(b,{gesicht:'Mann65',alter:62,groesse:1.86,gewicht:.44,bauch:.08,muskel:.52,haut:GR[0],haar:'rueck',ansatz:{stirn:-.06,ecken:-.05},haarlaenge:1.5,haarfarbe:'#c4cad0',graue:.15,brauenfarbe:'#3b3330',brauen:14,auge:'#6d6f3a',bart:'schnauz',bartfarbe:'#cfcfcd',teile:[TT('socken','#1d2436'),TT('hemdzu','#f4f5f6',{rein:true}),TT('stoffhose','#1d2c52'),TT('sakko',{farbe:'#1d2c52',gewebe:'tuch'}),TT('uhr',{farbe:'#c9ccd2'})]},o);tarn(m,/^hemdzu/,'y<.98','#17223f');weg(m,/^hemdzu/,'y>1.478||(y>1.44&&z<.06&&abs(x)<.115)');hausschuhe(b,m);ring(b,m);kragen(b,m);return m};
export const dame=(b,o={})=>{const {blume=.35,saum,...r}=o,W_={gesicht:'Dame65',frau:true,alter:66,groesse:1.67,gewicht:.30,haut:GR[1],haar:'locken',ansatz:{stirn:-.05},haarlaenge:.8,haarfarbe:'#d8d8d6',graue:.15,brauenfarbe:'#5d4a40',brauen:6,auge:'#3a2516',lippenfarbe:'#9c3f3c',teile:[TT('schnuerstiefel','#17171a'),TT('stoffhose','#3c3f46'),TT('rolli','#efe6d8',{rein:true}),TT('mantel',{farbe:'#dd4f45',gewebe:'wolle'})],...r},m=neu(b,W_,{});ganzeHose(m,W_);
  ring(b,m);const D=dahlie(b,{welk:blume});D.scale.setScalar(.62);anStoff(m,m.teile.mantel,.098,m._r('oa_l').y-.085,'brust',D,.006);m.blume=D;
  weg(m,/^rolli/,'y>1.455||(y>1.40&&z<.02)||y<1.00');weg(m,/^mantel/,saum?'y<.875+.085*(1.-smoothstep(.055,.200,abs(x)))*smoothstep(-.03,.03,z)':'y<.865+.080*(1.-smoothstep(.015,.115,abs(x)))*step(0.,z)','#8e2c27');tuch(b,m);perlen(b,m);return m};
export const pflege=(b,o={})=>{const {offen=false,...r}=o,gr='#c3c6c8';const m=neu(b,{gesicht:'Pflege65',frau:true,alter:30,groesse:1.63,gewicht:.34,herkunft:[.08,.92,0],haut:GR[2],haar:'dutt',haarfarbe:'#17110f',graue:0,brauenfarbe:'#2a1e19',brauen:6,auge:'#2f1d12',lippenfarbe:'#c26a66',teile:[TT('sneaker','#f2f0ea'),TT('stoffhose','#dfe6e6'),offen?TT('hemdkurz',{farbe:'#22b3a8',gewebe:'baumwolle'}):TT('pullover',{farbe:gr,gewebe:'wolle'}),TT('mantel',{farbe:gr,gewebe:'wolle'})]},r);
  if(!offen){m.teile.pullover&&weg(m,/^pullover/,'y>1.475');tuch(b,m,'#e9c65a');const k=b.mat('#6d7276',{rau:.4});for(let i=0;i<4;i++){const q=new T.Group();anStoff(m,m.teile.pullover,.022,1.33-.10*i,'brust1',q,.002);const n=new T.Mesh(new T.CylinderGeometry(.0105,.0105,.004,20).rotateX(PI/2),k);n.castShadow=true;q.add(n)}}
  return m};
export const fahrer=(b,o={})=>neu(b,{gesicht:'Fahrer65',alter:50,groesse:1.76,gewicht:.80,bauch:.5,haut:'#dfa88a',haar:'glatze',brauenfarbe:'#4a352a',brauen:12,auge:'#5a7a94',bart:null,teile:[TT('halbschuh','#2a2420'),TT('stoffhose','#2c3444'),TT('hemdzu','#9cc6e8')]},o);
export const bewohner=(b,i,o={})=>neu(b,[
 {gesicht:47,frau:true,alter:74,groesse:1.58,gewicht:.62,haut:'rosig',haar:'pixie',haarfarbe:'#dcdad6',graue:1,brille:true,teile:[TT('ballerinas','#5a4038'),TT('stoffhose','#6a5a78'),TT('hemdzu','#f3efe6',{rein:true}),TT('strickjacke','#e8903a')]},
 {gesicht:58,alter:76,groesse:1.76,gewicht:.40,haut:'dunkel',haar:'stoppeln',haarfarbe:'#cfcac2',bart:'kurz',bartfarbe:'#d8d4cc',teile:[TT('halbschuh','#3a2a20'),TT('stoffhose','#4c5560'),TT('hemdzu','#f3efe6',{rein:true}),TT('strickjacke','#3f8f6a')]},
 {gesicht:23,frau:true,alter:80,groesse:1.56,gewicht:.34,haut:'hell',haar:'dutt',haarfarbe:'#ecebe8',graue:1,teile:[TT('ballerinas','#3a3a44'),TT('langrock','#5a6a86'),TT('hemdzu','#f6efe2',{rein:true}),TT('strickjacke','#d85a86')]},
 {gesicht:32,alter:78,groesse:1.70,gewicht:.56,haut:'mittel',haar:'geheimrat',haarfarbe:'#d6d2ca',bart:'voll',bartfarbe:'#d6d2ca',teile:[TT('halbschuh','#3a2a20'),TT('stoffhose','#7a7568'),TT('hemdzu','#dfe8f0',{rein:true}),TT('strickjacke','#c9b03a')]}][i],o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'65',{r,rot:.05,blinz:.6,unruhe:.25,...o});
R('wut',{browDown:.85,eyeWide:.45,noseSneer:.45,jawOpen:.30,mouthStretch:.35,mouthFrown:.30,mouthUpperUp:.22},{rot:.25,blinz:.1});
R('zorn',{browDown:1,noseSneer:.75,eyeSquint:.30,jawOpen:.34,mouthStretch:.30,mouthFrown:.42,mouthUpperUp:.48,cheekSquint:.25},{rot:.30,blinz:0});
R('empoert',{browInnerUp:.25,browOuterUp:.35,browDown:.35,eyeWide:.28,jawOpen:.18,mouthFrown:.25,noseSneer:.20},{rot:.18,blinz:.2});
R('trotz',{browDown:.60,mouthPress:.45,mouthFrown:.30,noseSneer:.20,eyeSquint:.15},{rot:.12,blinz:.3});
R('weich',{browInnerUp:.45,mouthSmile:.38,cheekSquint:.22,eyeSquint:.12},{rot:.08});
R('stolz',{browOuterUp:.35,mouthSmile:.42,cheekSquint:.25,eyeSquint:.10,browInnerUp:.10},{rot:.08});
R('schmunzelt',{mouthSmile:.46,cheekSquint:.34,eyeSquint:.18,browOuterUp:.18,mouthPress:.12},{rot:.06});
R('schalk',{mouthSmile:.60,mouthSmileRight:.18,cheekSquint:.38,eyeSquint:.20,browOuterUpRight:.55,browInnerUp:.10},{rot:.08});
R('braue',{browOuterUpLeft:.90,browInnerUp:.12,mouthSmile:.26,mouthPress:.15,eyeSquint:.05},{rot:.03});
R('hofft',{browOuterUp:.65,browInnerUp:.40,eyeWide:.30,mouthSmile:.62,jawOpen:.14,cheekSquint:.2},{rot:.10,blinz:.2});
R('strahlt',{mouthSmile:.88,jawOpen:.14,cheekSquint:.46,eyeSquint:.14,browInnerUp:.30,browOuterUp:.40,mouthUpperUp:.22},{rot:.14});
R('starr',{browInnerUp:.40,browOuterUp:.70,eyeWide:.40,mouthSmile:.30,jawOpen:.10,mouthStretch:.2},{rot:0,blinz:0,unruhe:0});
R('verwirrt',{browOuterUpRight:.85,browInnerUp:.40,browDownLeft:.30,mouthPress:.15,mouthLeft:.12,mouthSmile:.12},{rot:.03,blinz:.8});
R('unsicher',{browInnerUp:.75,browOuterUp:.20,mouthPress:.30,mouthStretch:.18,eyeWide:.12},{rot:.02,blinz:.8});
R('ertappt',{browInnerUp:.65,browOuterUp:.60,eyeWide:.40,mouthPress:.45,mouthPucker:.12},{rot:.14,blinz:.1});
R('brummig',{browDown:.40,mouthPress:.40,mouthFrown:.28,cheekPuff:.25,noseSneer:.10},{rot:.08});
R('ruhig',{mouthSmile:.20,browInnerUp:.16,eyeSquint:.05},{rot:.03});
R('wehmut',{browInnerUp:.62,mouthSmile:.22,mouthPress:.12,eyeSquint:.12,cheekSquint:.10},{rot:.06,blinz:.8});
R('sanft',{browInnerUp:.42,mouthSmile:.36,cheekSquint:.20,eyeSquint:.08},{rot:.06});
R('leise',{browInnerUp:.55,mouthSmile:.18,mouthPress:.05,eyeSquint:.12},{rot:.08,blinz:.5});
R('schwaermt',{browInnerUp:.50,browOuterUp:.25,mouthSmile:.58,cheekSquint:.36,eyeSquint:.28},{rot:.14,blinz:.4});
R('schielt',{browOuterUp:.35,browInnerUp:.10,mouthPucker:.28,mouthRight:.20,eyeSquint:.12},{rot:.03,blinz:.2});
R('unschuld',{browInnerUp:.45,browOuterUp:.55,mouthPucker:.32,mouthSmile:.18},{rot:.05,blinz:.8});
R('lauscht',{browOuterUp:.55,browInnerUp:.35,eyeWide:.25,mouthPress:.10,jawOpen:.03},{rot:0,blinz:.1});
R('freundlich',{mouthSmile:.72,cheekSquint:.36,eyeSquint:.12,browInnerUp:.22,browOuterUp:.26,mouthUpperUp:.16},{rot:.10});
R('kaut',{mouthPress:.45,cheekPuff:.28,mouthSmile:.20,browOuterUp:.15},{rot:.06});
R('stutzt',{browInnerUp:.45,browOuterUp:.30,browDownLeft:.25,eyeWide:.12,mouthPress:.25},{rot:.05,blinz:.1,unruhe:.05});
R('ahnt',{browInnerUp:.72,browOuterUp:.35,eyeWide:.10,mouthSmile:.18,jawOpen:.04},{rot:.10,blinz:.4});
R('geruehrt',{browInnerUp:.66,mouthSmile:.68,cheekSquint:.32,eyeSquint:.12},{rot:.14,blinz:.7});
R('normal',{mouthSmile:.10,browInnerUp:.06},{rot:.02});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'65',...r]),o);
