import {patch} from './patch.js';
// Figuren des Films: Jonas, Lea, Emmi, das Ehepaar von damals. Dazu Kochmütze, Ringelsocken an den Füßen, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE} from '/engine/haare.js';
import {shirtMarke} from '../../engine/marke.js';
import {ringelFuss} from './socke.js';
export {Mensch};
const PI=Math.PI,{sin,cos,abs,exp}=Math;
export const KI=n=>KNOCHEN.findIndex(k=>k.name===n);
const G=registriereGesicht;
G('Jonas66',{'eyes/eye-scale':.06,'head/head-rectangular':.30,'head/head-oval':.22,'head/head-scale-horiz':.06,'nose/nose-scale-vert':.14,'nose/nose-greek':.22,'nose/nose-scale-horiz':.02,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.26,'mouth/mouth-lowerlip-volume':.14,'cheek/cheek-bones':.40,'cheek/cheek-volume':.04,'chin/chin-width':.18,'chin/chin-prominent':.22,'eyebrows/eyebrows-angle':.10});
G('Lea66',{'eyes/eye-scale':.18,'eyes/eye-epicanthus':-.30,'head/head-oval':.42,'head/head-invertedtriangular':.18,'head/head-scale-horiz':-.10,'forehead/forehead-scale-vert':-.35,'nose/nose-scale-horiz':-.08,'nose/nose-scale-vert':-.10,'nose/nose-point':.12,'nose/nose-hump':-.22,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.26,'mouth/mouth-upperlip-volume':.14,'mouth/mouth-dimples':.30,'cheek/cheek-bones':.74,'cheek/cheek-volume':.12,'chin/chin-width':-.22,'eyebrows/eyebrows-angle':.12});
G('Emmi66',{'eyes/eye-scale':.20,'head/head-round':.22,'head/head-invertedtriangular':.34,'nose/nose-scale-vert':-.14,'nose/nose-point':.18,'nose/nose-scale-horiz':-.05,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.24,'cheek/cheek-volume':.36,'chin/chin-width':-.34,'chin/chin-prominent':.08,'eyebrows/eyebrows-angle':.10});
G('Mann66',{'eyes/eye-scale':.02,'head/head-oval':.50,'head/head-rectangular':.22,'nose/nose-scale-vert':.20,'nose/nose-hump':.16,'mouth/mouth-scale-horiz':.10,'mouth/mouth-angles':.10,'cheek/cheek-bones':.34,'cheek/cheek-volume':-.12,'chin/chin-width':-.04,'chin/chin-prominent':.10});
G('Dame66',{'eyes/eye-scale':.08,'head/head-round':.62,'nose/nose-volume':.12,'nose/nose-scale-vert':-.06,'nose/nose-point':.14,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.28,'cheek/cheek-volume':.48,'cheek/cheek-bones':.24,'chin/chin-width':.02});
const ank=(H,p,ab=.006)=>{for(let i=0;i<6;i++){const g=H.feld.grad(p),w=ab-H.feld.wert(p);p=p.map((x,k)=>x+g[k]*w)}return p};
// Langer glatter Pferdeschwanz, tief gebunden, liegt vorn über der linken Schulter
if(!STILE.schweif66){const F=STILE.flechtzopf;STILE.schweif66={...F,extra(K,m,H,l,o){
  const A=ank(H,[0,-.022,-.108],.004),c=new T.CatmullRomCurve3([A,[A[0]+.012,A[1]-.026,A[2]-.010],[.046,-.088,A[2]+.004],[.086,-.112,-.050],[.100,-.122,.004],[.100,-.150,.062],[.094,-.210,.096],[.090,-.285,.104],[.088,-.360,.102]].map(p=>V(...p)),false,'centripetal'),N=26,n=190,F0=[];let a=V(0,.2,-1);
  for(let k=0;k<=N;k++){const p=c.getPointAt(k/N),t=c.getTangentAt(k/N);const u=a.clone().addScaledVector(t,-a.dot(t)).normalize();a=u.clone();F0.push([p,u,t.clone().cross(u)])}
  const rad=t=>lerp(.0085,.0200,stufe(0,.22,t))*(1-.62*stufe(.62,1,t));
  for(let i=0;i<n;i++){const w=zufall(i,71)*2*PI,r0=Math.sqrt(zufall(i,72)),len=lerp(.80,1,zufall(i,73)),P=[],Q=[];for(let k=0;k<=N;k++){const t=k/N*len,x=t*N,j=Math.min(N-1,Math.floor(x)),e=x-j,[p,u,v]=F0[j],[p2,u2,v2]=F0[j+1],R=rad(t),wl=w+.35*sin(t*5+i)*.4,U=u.clone().lerp(u2,e),Vv=v.clone().lerp(v2,e),o=U.multiplyScalar(cos(wl)).addScaledVector(Vv,sin(wl));const q=p.clone().lerp(p2,e).addScaledVector(o,R*(.35+.65*r0));P.push([q.x,q.y,q.z]);Q.push([o.x,o.y,o.z])}K.band(P,Q,t=>.0100*(t>.8?1-(t-.8)*2.2:1)*(.8+.4*zufall(i,74)),[0,2,2,0][i%4],{id:zufall(i,75),lage:.4+.6*r0,rolle:(zufall(i,76)-.5)*.5,rund:.3,v0:.1*zufall(i,77)})}},
  nach:(m,o,H)=>{const A=ank(H,[0,-.022,-.108],.006);const t=new T.Mesh(new T.TorusGeometry(.0105,.0042,10,28),new T.MeshStandardMaterial({color:o.gummi||'#e8643c',roughness:.8}));t.position.set(A[0]+.007,A[1]-.016,A[2]-.007);t.quaternion.setFromUnitVectors(V(0,0,1),V(.42,-.85,-.35).normalize());t.castShadow=true;t.userData.amKopf=true;m.kopf.add(t);return t}}}
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export const WEIN='#701a30',FLIEDER='#b79bd8',HIMMEL='#6db4e4';
// ---------- Besetzung
const JO={gesicht:'Jonas66',alter:38,groesse:1.87,gewicht:.50,muskel:.62,bauch:.10,haut:'#cf9f80',haar:'maennerdutt',haarfarbe:'#5b2f19',brauenfarbe:'#40210f',brauen:9,auge:'#7f8e98',bart:'kurz',bartfarbe:'#4c2715',ansatz:{stirn:-.05}};
export const jonas=(b,o={})=>neu(b,{...JO,teile:[TT('halbschuh','#7e8288',{gewebe:'wolle'}),TT('jogginghose','#22335c'),TT('tshirt','#efe6d6'),TT('hemdarbeit',WEIN,{gewebe:'jersey'})]},o);
export const jonasHof=(b,o={})=>neu(b,{...JO,teile:[TT('halbschuh','#7e8288',{gewebe:'wolle'}),TT('jogginghose','#22335c'),TT('tshirt','#efe6d6'),TT('hemdarbeit',WEIN,{gewebe:'jersey'}),TT('jacke','#24365e')]},o);
export const jonasNacht=(b,o={})=>neu(b,{...JO,teile:[TT('jogginghose','#22335c'),TT('tshirt','#b9bcc0')],barfuss:true},o);
const LE={gesicht:'Lea66',frau:true,alter:35,groesse:1.61,gewicht:.34,muskel:.45,herkunft:[.12,.88,0],haut:'#e6bd9c',haar:'schulter',haarfarbe:'#17141a',ansatz:{stirn:-.14,ecken:-.22},brauen:4,brauenfarbe:'#120d0c',auge:'#3f2818',lippenfarbe:'#bf5f5a'};
export const lea=(b,o={})=>neu(b,{...LE,teile:[TT('socken','#3f6fb0',{gewebe:'strick'}),TT('jeans','#f0efea'),TT('pullover',FLIEDER,{gewebe:'strick'})]},o);
export const leaNacht=(b,o={})=>neu(b,{...LE,teile:[TT('schlafhose','#eef2f8',{muster:'streifen',farbe2:'#6d92cc'}),TT('schlafhemd','#eef2f8',{muster:'streifen',farbe2:'#6d92cc'})]},o);
// Die Engine lässt Stoff und Haut unter dem Hosenbein weg. Unter dem Umschlag deshalb ein eigener Strumpfschaft: Körperfläche des Unterschenkels, 3 mm nach außen, gleiche Ringel
const schaft=m=>{const g0=m._hautGeo,alt=g0.index;m.verdecke([]);const ix=g0.index,A=ix.array,n=ix.teil?ix.teil[0]:A.length,P=g0.attributes.position,I=[];g0.setIndex(alt);for(let i=0;i<n;i+=3){let ok=true;for(let c=0;c<3;c++){const v=A[i+c],y=P.getY(v),z=P.getZ(v);if(y>.33||y<.02||z>.13)ok=false}if(ok)I.push(A[i],A[i+1],A[i+2])}
  const g=new T.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(I);const mt=new T.MeshStandardMaterial({color:'#ffffff',roughness:.95,side:T.DoubleSide});mt.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.0030;')};mt.customProgramCacheKey=()=>'schaft66';m.netzTeil('schaft66',g,mt)};
export const emmi=(b,o={})=>{const {zeichen=true,...r}=o,m=new Mensch({gesicht:'Emmi66',frau:true,alter:11,groesse:1.42,gewicht:.34,haut:'#deb091',haar:'schweif66',haarfarbe:'#3b2417',ansatz:{stirn:-.12,ecken:-.20},brauen:3,brauenfarbe:'#38220f',auge:'#7f8e98',gummi:'#e8643c',barfuss:true,teile:[TT('socken','#3f9a4c',{gewebe:'feinstrick'}),TT('pullover','#fbfaf6',{gewebe:'jersey'}),TT('latzhose',HIMMEL)],...r});schaft(m);ringelFuss(m);/* umgeschlagene Hosenbeine: Ringelsocken sind von Anfang an zu sehen */m.traverse(q=>{if(q.isSkinnedMesh&&/^latzhose/.test(q.name))patch(q,'krempel66','if(vTa.y<.225)discard;if(vTa.y<.285){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.80,.90),.55);if(vTa.y>.279)diffuseColor.rgb*=.55;}')});if(zeichen)shirtMarke(m,'latzhose','die-psyche',{stil:'gestickt',farbe:'#ffffff',breite:.185});b.add(m);return m};
export const mann=(b,o={})=>neu(b,{gesicht:'Mann66',alter:52,groesse:1.78,gewicht:.34,haut:'#dcae94',haar:'scheitel',haarfarbe:'#b09a72',graue:.35,brauenfarbe:'#8d7a58',auge:'#56738c',teile:[TT('halbschuh','#4a3526'),TT('stoffhose','#6d7078',{gewebe:'wolle'}),TT('hemdzu','#f3efe4',{rein:true}),TT('weste','#7d4d2c',{gewebe:'strick'})]},o);
export const dame=(b,o={})=>neu(b,{gesicht:'Dame66',frau:true,alter:50,groesse:1.64,gewicht:.66,haut:'#e2b49d',haar:'locken',haarfarbe:'#6b2c17',haarlaenge:.8,ansatz:{stirn:-.10},brauenfarbe:'#5e2c17',auge:'#5d7a58',lippenfarbe:'#b8564f',teile:[TT('halbschuh','#3a2a24'),TT('kleid','#1f5a3c',{gewebe:'wolle'})]},o);
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'66',{r,rot:.08,blinz:.6,unruhe:.25,...o});
R('ruf',{jawOpen:.72,mouthSmile:.34,mouthUpperUp:.22,browOuterUp:.55,browInnerUp:.30,eyeWide:.18,cheekSquint:.22},{blinz:.1});
R('stolz',{mouthSmile:.62,browOuterUp:.50,browInnerUp:.12,eyeSquint:.14,cheekSquint:.30,mouthPress:.12},{rot:.1});
R('braue',{browOuterUpRight:1.0,browInnerUp:.10,browDownLeft:.35,mouthPress:.22,mouthSmileLeft:.22,mouthLeft:.14,eyeSquint:.14},{blinz:.4,unruhe:.08});
R('grins',{mouthSmile:.74,mouthSmileLeft:.16,browOuterUpRight:.90,browDownLeft:.20,cheekSquint:.36,eyeSquint:.18,mouthUpperUp:.12},{rot:.08});
R('froh',{mouthSmile:.56,browOuterUp:.24,browInnerUp:.16,cheekSquint:.28,eyeSquint:.08},{rot:.1});
R('staunt',{browInnerUp:.60,browOuterUp:.85,eyeWide:.42,jawOpen:.24,mouthFunnel:.10},{blinz:.2});
R('klagt',{browDown:.52,eyeSquint:.22,mouthFrown:.30,noseSneer:.22,jawOpen:.14,mouthStretch:.14},{blinz:.2});
R('ernst',{browDown:.34,browOuterUp:.22,mouthPress:.30,mouthShrugLower:.22,eyeSquint:.08},{rot:.02,blinz:.3,unruhe:.08});
R('streng',{browDown:.40,browOuterUp:.34,eyeWide:.16,mouthFrown:.12,jawOpen:.05},{blinz:.25});
R('schalk',{mouthSmile:.66,mouthSmileRight:.20,cheekSquint:.40,eyeSquint:.24,browOuterUpLeft:.45,browDownRight:.10,mouthPress:.08},{rot:.1});
R('igitt',{browInnerUp:.40,browDown:.30,noseSneer:.62,mouthStretch:.52,mouthLowerDown:.32,eyeSquint:.20,jawOpen:.06},{blinz:.2});
R('kraft',{browDown:.45,cheekPuff:.35,mouthPress:.50,eyeSquint:.30,browInnerUp:.15},{rot:.25,blinz:.3});
R('hoch',{browInnerUp:.70,browOuterUp:.85,eyeWide:.50,jawOpen:.38,mouthFunnel:.08},{blinz:.1});
R('wut',{browDown:.70,eyeSquint:.36,noseSneer:.36,mouthPress:.42,mouthFrown:.34},{rot:.18,blinz:.2,unruhe:.05});
R('empoert',{browDown:.42,browOuterUp:.38,eyeWide:.34,jawOpen:.30,mouthFunnel:.16,noseSneer:.12},{rot:.15,blinz:.2});
R('kling',{browInnerUp:.75,browOuterUp:.90,eyeWide:.66,jawOpen:.42,mouthFunnel:.10},{blinz:0,unruhe:.05});
R('ertappt',{browInnerUp:.80,browOuterUp:.35,mouthStretch:.42,mouthPress:.28,mouthSmile:.22,eyeSquint:.06},{rot:.42,blinz:.5});
R('baff',{browInnerUp:.70,browOuterUp:.90,eyeWide:.55,jawOpen:.46,mouthFunnel:.12},{blinz:.05});
R('starr',{browInnerUp:.70,browOuterUp:.80,eyeWide:.50,mouthStretch:.30,jawOpen:.08},{rot:.35,blinz:0,unruhe:.03});
R('verdutzt',{browInnerUp:.45,browOuterUpLeft:.75,browDownRight:.30,mouthPress:.18,mouthPucker:.14,jawOpen:.06},{blinz:.4});
R('lacht',{mouthSmile:.95,jawOpen:.34,cheekSquint:.58,eyeSquint:.38,browInnerUp:.22,browOuterUp:.30,mouthUpperUp:.38},{rot:.18,blinz:.3});
R('mild',{mouthSmile:.64,browInnerUp:.36,browOuterUp:.16,cheekSquint:.34,eyeSquint:.16},{rot:.12});
R('schrumm',{browInnerUp:.30,browDown:.20,mouthPucker:.24,mouthPress:.26,eyeSquint:.10},{blinz:.5});
R('achsel',{browInnerUp:.70,browOuterUp:.45,mouthPress:.32,mouthShrugLower:.40,mouthSmile:.18},{rot:.3,blinz:.5});
R('schlaf',{eyeBlink:1,mouthSmile:.10,mouthPress:.05,browInnerUp:.08},{blinz:0,unruhe:0});
R('schnarch',{eyeBlink:1,jawOpen:.36,mouthFunnel:.12,browInnerUp:.15},{blinz:0,unruhe:0});
R('gaehn',{jawOpen:.78,mouthFunnel:.22,eyeBlink:.72,browInnerUp:.55,browOuterUp:.35,noseSneer:.15},{blinz:0});
R('muede',{eyeBlink:.38,browInnerUp:.25,mouthFrown:.10,mouthPress:.10},{blinz:.8});
R('schuld',{browInnerUp:.95,browOuterUp:.30,mouthStretch:.40,mouthPress:.34,mouthFrown:.18,eyeWide:.12},{rot:.45,blinz:.5});
R('trotz',{browDown:.50,eyeWide:.18,noseSneer:.24,mouthFrown:.20,jawOpen:.20},{rot:.22,blinz:.1});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
