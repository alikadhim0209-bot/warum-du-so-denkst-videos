// Figuren: Nico, die Mechanikerin, das Mädchen, Kundschaft, Leute im Versuch, Schaufensterpuppe
import {T,V,clamp,lerp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';import {shirtMarke} from '../../engine/marke.js';
export const PI=Math.PI,sin=Math.sin,cos=Math.cos,exp=Math.exp,abs=Math.abs;
registriereGesicht('Nico57',{'eyes/eye-scale':.10,'head/head-square':.22,'head/head-oval':.38,'chin/chin-width':.12,'chin/chin-prominent':.30,'chin/chin-cleft':.35,'cheek/cheek-bones':.42,'nose/nose-scale-vert':.10,'nose/nose-scale-horiz':-.05,'nose/nose-point':.10,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.10,'eyebrows/eyebrows-angle':.22,'forehead/forehead-scale-vert':-.05,'mouth/mouth-dimples':.35});
registriereGesicht('Mechanikerin57',{'eyes/eye-scale':.44,'head/head-oval':.60,'head/head-diamond':.18,'head/head-scale-horiz':-.12,'nose/nose-hump':.42,'nose/nose-scale-vert':.18,'nose/nose-scale-horiz':-.18,'cheek/cheek-bones':.50,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.25,'mouth/mouth-lowerlip-volume':.50,'mouth/mouth-upperlip-volume':.35,'chin/chin-width':-.55,'chin/chin-prominent':-.10,'eyebrows/eyebrows-angle':.24,'forehead/forehead-scale-vert':-.18});
registriereGesicht('Maedchen57',{'eyes/eye-scale':.24,'head/head-round':.50,'nose/nose-scale-vert':-.12,'nose/nose-point':.25,'mouth/mouth-scale-horiz':.02,'mouth/mouth-angles':.35,'cheek/cheek-volume':.45,'chin/chin-width':-.10,'eyebrows/eyebrows-angle':.28});
export const HAUTF={nico:'hell',frau:'#cf9d78',kind:'beige'};
// ---------- Ausdrücke
const A=(n,r,o={})=>registriereAusdruck(n,{r,kopf:[0,0,0],blinz:.6,...o});
A('kippt57',{browInnerUp:.75,browOuterUp:.65,eyeWide:.62,jawOpen:.36,mouthFunnel:.22,mouthStretch:.18},{blinz:0});
A('huch57',{browInnerUp:.8,browOuterUp:.7,eyeWide:.45,jawOpen:.22,mouthFunnel:.35},{blinz:.2});
A('ratlos57',{browInnerUp:.7,browOuterUpLeft:.45,browDownRight:.25,mouthPress:.25,mouthLeft:.25,mouthFrown:.15});
A('lacht57',{mouthSmile:1,jawOpen:.52,cheekSquint:.85,eyeSquint:.60,browOuterUp:.40,mouthUpperUp:.42,noseSneer:.12},{blinz:.3});
A('kichert57',{mouthSmile:.95,jawOpen:.22,cheekSquint:.75,eyeSquint:.45,browOuterUp:.25,mouthUpperUp:.30});
A('eitel57',{mouthSmile:.52,mouthLeft:.28,browOuterUpLeft:.85,browDownRight:.25,eyeSquint:.22,cheekSquintLeft:.35,mouthUpperUp:.10});
A('strahlt57',{mouthSmile:.88,mouthUpperUp:.28,jawOpen:.05,browOuterUp:.35,cheekSquint:.45,eyeSquint:.12});
A('empoert57',{browDown:.45,browOuterUpLeft:.65,noseSneer:.30,mouthFrown:.45,mouthPress:.10,eyeWide:.18,jawOpen:.05});
A('grimm57',{browDown:.85,eyeSquint:.32,noseSneer:.32,mouthPress:.60,mouthFrown:.50});
A('schmoll57',{browDown:.55,mouthPucker:.45,mouthFrown:.45,mouthShrugLower:.45,eyeSquint:.15});
A('jammer57',{browInnerUp:.95,browOuterUp:.2,mouthFrown:.65,mouthStretch:.35,jawOpen:.16,eyeWide:.25,mouthLowerDown:.3});
A('lauscht57',{browDownRight:.35,browOuterUpLeft:.65,eyeSquint:.35,mouthPucker:.32,mouthPress:.2});
A('weise57',{browOuterUp:.45,mouthSmile:.32,mouthPress:.42,eyeSquint:.18,mouthShrugLower:.2});
A('schmunz57',{mouthSmile:.55,mouthPress:.32,cheekSquint:.45,eyeSquint:.30,browOuterUpRight:.25,mouthRight:.10});
A('braue57',{browOuterUpRight:.95,browDownLeft:.30,mouthPress:.28,mouthRight:.20,mouthSmile:.12,eyeSquintLeft:.25});
A('zuckt57',{browInnerUp:.55,browOuterUp:.70,mouthShrugLower:.55,mouthFrown:.35,mouthPress:.2});
A('frech57',{mouthSmile:.72,mouthLeft:.18,browOuterUp:.35,cheekSquint:.4,mouthUpperUp:.18});
A('fragt57',{browInnerUp:.55,browOuterUp:.55,mouthSmile:.18,eyeWide:.12});
A('baff57',{browInnerUp:.55,browOuterUp:.75,eyeWide:.42,jawOpen:.30,mouthFunnel:.12},{blinz:.25});
A('aha57',{browOuterUp:.95,browInnerUp:.6,eyeWide:.42,mouthSmile:.55,jawOpen:.32},{blinz:.3});
A('schwoert57',{browDown:.62,eyeWide:.30,eyeSquint:.10,mouthPress:.30,noseSneer:.15},{blinz:.15});
A('erstarrt57',{browInnerUp:.95,browOuterUp:.9,eyeWide:.95,mouthStretch:.55,mouthLowerDown:.35,jawOpen:.08,mouthPress:.10},{blinz:0});
A('peinlich57',{browInnerUp:.85,mouthStretch:.55,mouthSmile:.20,eyeSquint:.22,mouthPress:.35,mouthFrown:.15});
A('ernst57',{browDown:.18,mouthPress:.25,eyeSquint:.12});
A('gaehnt57',{browOuterUp:.25,mouthPress:.18,eyeBlink:.25,mouthSmile:.10});
// ---------- Röte im Gesicht
export function mitGlut(m){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt.call(h,s,r);s.uniforms.uGlut57=U;const f=s.fragmentShader;s.fragmentShader=f.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut57;').replace('diffuseColor.rgb=c0;',`{float gk=smoothstep(5.75,6.35,vRuhe.y)*max(0.,uGlut57),ax=abs(vRuhe.x);float wa=exp(-pow((ax-.42)/.26,2.)-pow((vRuhe.y-6.86)/.30,2.)),na=exp(-pow(ax/.14,2.)-pow((vRuhe.y-6.92)/.16,2.)),oh=smoothstep(.70,.80,ax),st=.42*smoothstep(7.75,7.2,vRuhe.y);float g=gk*clamp(st+.62*wa+.35*na+.65*oh,0.,1.);c0*=mix(vec3(1.),vec3(1.03,.60,.64),g);}diffuseColor.rgb=c0;`);if(s.fragmentShader===f)console.log('mitGlut greift nicht')};h.customProgramCacheKey=()=>'glut57'+alt.toString().length;h.needsUpdate=true;m._glut=U;return m}
export const glut=(m,w)=>{if(!m._glut)mitGlut(m);m._glut.value=w};
// ---------- Kaffeefleck vorn und Riss hinten: Muster in der Ruhelage des Sakkos
function sakkoMuster(m){const U={uKaf:{value:0},uLauf:{value:0},uRiss:{value:0}};m._sakko=U;m.traverse(o=>{if(!o.isSkinnedMesh||!/^(sakko|hemdzu)$/.test(o.name))return;const mt=o.material,alt=mt.onBeforeCompile,sk=o.name==='sakko';mt.onBeforeCompile=(s,r)=>{alt.call(mt,s,r);Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vR57;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR57=position;');const f=s.fragmentShader;
   s.fragmentShader='varying vec3 vR57;uniform float uKaf,uLauf,uRiss;\nfloat r57(float x){return fract(sin(x*127.1)*43758.5);}float n57(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(r57(i),r57(i+1.),f);}\n'+f.replace('diffuseColor.rgb*=kf;',`diffuseColor.rgb*=kf;
    if(uKaf>0.&&vR57.z>0.){vec2 q=vR57.xy-vec2(.095,1.245);float w=atan(q.y,q.x);float d=length(q*vec2(1.,.92))*(1.+.10*sin(w*2.+.6)+.05*sin(w*5.+2.)+.03*sin(w*11.));float R=.072*uKaf;float fl=1.-smoothstep(R-.006,R+.004,d);
      for(int i=0;i<5;i++){float fi=float(i),x0=-.048+fi*.022+.006*sin(fi*7.),L=(.075+.11*r57(fi+3.))*uLauf,br=.0055+.003*r57(fi+9.);float y=-q.y;float wx=q.x-x0-.004*sin(y*60.+fi);float k=(1.-smoothstep(br*.7,br,abs(wx)))*step(0.,y)*(1.-smoothstep(L+.02,L+.026,y));float kopf=1.-smoothstep(br*1.1,br*1.5,length(vec2(wx,y-L-.02)));fl=max(fl,max(k,kopf*step(.02,uLauf)));}
      for(int i=0;i<7;i++){float fi=float(i);vec2 c=vec2(cos(fi*2.4),sin(fi*2.4)*.8)*(.085+.035*r57(fi))*uKaf;fl=max(fl,1.-smoothstep(.004+.004*r57(fi+20.),.007+.004*r57(fi+20.),length(q-c)));}
      float rd=smoothstep(R-.022,R-.004,d);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.20,.095,.038),vec3(.11,.048,.018),rd*.8),fl*.94);}
    ${sk?`if(uRiss>0.&&vR57.z<.02){float y1=1.395,y0=y1-.36*uRiss,u=(vR57.y-y0)/max(y1-y0,.001);if(u>0.&&u<1.){float mi=.006*sin(vR57.y*38.)+.004*sin(vR57.y*91.);float b=.040*uRiss*pow(sin(3.14159*u),.62)*(.86+.28*n57(vR57.y*110.));float x=vR57.x-mi,ax=abs(x);float in_=1.-smoothstep(b-.0012,b+.0006,ax);
      vec3 hemd=vec3(.55,.43,.71)*(.92+.10*sin(vR57.x*900.)*sin(vR57.y*900.));hemd*=mix(.38,1.,smoothstep(0.,.016,b-ax))*(1.-.18*smoothstep(.0,.004,abs(fract(vR57.y*9.+x*3.)-.5)-.44));vec3 rand=diffuseColor.rgb*mix(1.12,.72,smoothstep(.007,.0,ax-b));float fr=step(.55,n57(vR57.y*420.))*(1.-smoothstep(b+.001,b+.009,ax))*step(b,ax);float fl_=.004+.013*n57(vR57.y*170.+sign(x)*31.),fd=step(.72,n57(vR57.y*560.+sign(x)*17.+(b-ax)*60.))*step(ax,b)*(1.-smoothstep(fl_-.002,fl_,b-ax));hemd=mix(hemd,vec3(.86,.81,.70),fd*.9);diffuseColor.rgb=mix(mix(rand,vec3(.95,.93,.88),fr*.6),hemd,in_);}}`:''}`);if(s.fragmentShader.length<f.length+400)console.log('sakkoMuster greift nicht')};const ck=mt.customProgramCacheKey;mt.customProgramCacheKey=()=>'sk57'+(sk?1:0)+(ck?ck.call(mt):'');mt.needsUpdate=true});return m}
export const kaffee=(m,k,l=k)=>{m._sakko.uKaf.value=k;m._sakko.uLauf.value=l};
export const riss=(m,u)=>{m._sakko.uRiss.value=u};
const neu=(b,o)=>{const m=new Mensch(o);b.add(m);return m};
const CREME='#efe6d2',KNOPF='#cbbb98';
export const nico=(b,o={})=>{const {hut=true,fleck=0,...x}=o;const m=neu(b,{gesicht:'Nico57',alter:31,haut:HAUTF.nico,haar:'scheitel',haarfarbe:'#3d2614',brauenfarbe:'#2b1b10',auge:'#5a3a22',stoppel:0,bart:null,gewicht:.45,muskel:.62,groesse:1.80,teile:[{schnitt:'halbschuh',farbe:'#a5622c'},{schnitt:'hemdzu',farbe:'#b9a2d6',rein:true},{schnitt:'stoffhose',farbe:'#e4dac3'},{schnitt:'sakko',farbe:CREME,stoffe:{3:KNOPF}}],...(hut?{hut:{form:'hut',farbe:'#eadfc6',band:'#6d3f9a',krempe:.056}}:{}),...x});sakkoMuster(m);if(fleck)kaffee(m,1,1);return m};
export const frau=(b,o={})=>{const {offen=false,...x}=o;const m=neu(b,{gesicht:'Mechanikerin57',frau:true,alter:34,haut:HAUTF.frau,herkunft:[.8,.1,.1],haar:'bob',haarfarbe:'#5b301d',brauenfarbe:'#3d2114',auge:'#6d7a55',brauen:4,wimpern:3,lippenfarbe:'#ad5145',gewicht:.42,muskel:.62,groesse:1.72,teile:offen?[{schnitt:'schnuerstiefel',farbe:'#5a4030'},{schnitt:'rolli',farbe:'#e6dccb',rein:true},{schnitt:'latzhose',farbe:'#2f5a96'}]:[{schnitt:'schnuerstiefel',farbe:'#5a4030'},{schnitt:'rolli',farbe:'#e6dccb',rein:true},{schnitt:'jeans',farbe:'#2f5a96',verwaschen:0},{schnitt:'mantel',farbe:'#26483a'}],...x});if(offen)shirtMarke(m,'latzhose','die-psyche',{stil:'gestickt'});return m};
export const maedchen=(b,o={})=>{const m=neu(b,{gesicht:'Maedchen57',frau:true,alter:9,groesse:1.33,haut:HAUTF.kind,herkunft:[.08,.92,0],haar:'bobpony',haarfarbe:'#15110f',auge:'#38251a',teile:[{schnitt:'sneaker',farbe:'#f0ede6'},{schnitt:'tshirt',farbe:'#f3f3ef',muster:'quer',farbe2:'#3f6cab',rein:true},{schnitt:'latzhose',farbe:'#e2604f'}],...o});
  // gelbe Haarspange
  const g=new T.Mesh(new T.CapsuleGeometry(.0052,.034,6,12).rotateZ(PI/2),new T.MeshStandardMaterial({color:'#f2c12e',roughness:.4}));g.position.set(.066,.062,.062);g.rotation.set(.2,.75,-.5);g.userData.amKopf=true;m.kopf.add(g);m._spange=g;return m};
// Kundschaft: gedeckte Farben, verschiedene Menschen
const KUNDE=[
 {gesicht:'Vito',teile:['halbschuh',{schnitt:'hemd',farbe:'#cfd4d2',rein:true},{schnitt:'stoffhose',farbe:'#6a6152'},{schnitt:'strickjacke',farbe:'#7a6a55'}]},
 {gesicht:'Chidera',teile:['ballerinas',{schnitt:'stoffhose',farbe:'#4a4f58'},{schnitt:'bluse',farbe:'#c7b49a'}]},
 {gesicht:'Pablo',teile:['sneaker',{schnitt:'jeans',farbe:'#51617a'},{schnitt:'pullover',farbe:'#7d8c79'}]},
 {gesicht:'Hedwig',groesse:1.56,teile:['halbschuh',{schnitt:'bluse',farbe:'#e4dccd',rein:'rock'},{schnitt:'rock',farbe:'#5e5866'},{schnitt:'strickjacke',farbe:'#9a8a9e'}]},
 {gesicht:'Omar',teile:['sneaker',{schnitt:'jeans',farbe:'#3e4654'},{schnitt:'hoodie',farbe:'#8c7f70'}]},
 {gesicht:'Rosalie',teile:['sneaker',{schnitt:'jeans',farbe:'#5d6d80'},{schnitt:'strickjacke',farbe:'#a08778'}]},
 {gesicht:'Takeshi',teile:['halbschuh',{schnitt:'hemd',farbe:'#dfe2e0',rein:true},{schnitt:'stoffhose',farbe:'#4d5058'},{schnitt:'sakko',farbe:'#6c747c'}]},
 {gesicht:'Clara',teile:['ballerinas',{schnitt:'kleid',farbe:'#8d99a3'}]}];
export const kunde=(b,i,o={})=>neu(b,{...KUNDE[i%8],...o});
// Leute im Versuch
export const probTuerkis=(b,o={})=>neu(b,{gesicht:'Imani',haar:'kraus',haut:'braun',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#4a5260'},{schnitt:'tshirt',farbe:'#27a7a4'}],...o});
export const probGelb=(b,o={})=>{const m=neu(b,{gesicht:'Elias',haar:'zopftief',bart:'kurz',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#54505a'},{schnitt:'tshirt',farbe:'#e3b32c'}],...o});shirtMarke(m,'tshirt','die-psyche',{breite:.29});return m};
export const probGrau=(b,o={})=>neu(b,{gesicht:'Wei',haar:'igel',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#3e4a5c'},{schnitt:'tshirt',farbe:'#8d9499'}],...o});
export const forscher=(b,o={})=>neu(b,{gesicht:'Musa',alter:58,haut:'warm',herkunft:[.6,.2,.2],haar:'geheimrat',haarfarbe:'#8f8b85',bart:'kurz',bartfarbe:'#a9a59e',brille:'rund',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#5b5448'},{schnitt:'pullover',farbe:'#26395c'}],...o});
// Schaufensterpuppe: weißer Lack, Kopf ohne Gesicht, gelbes Kleid
export function puppe(b,{hut=false}={}){const m=neu(b,{gesicht:'Svea',frau:true,alter:25,groesse:1.76,haar:'glatze',stoppel:0,teile:[{schnitt:'ballerinas',farbe:'#e9e6df'},{schnitt:'kleid',farbe:'#e9b92c'}],...(hut?{hut:{form:'hut',farbe:'#eadfc6',band:'#6d3f9a',krempe:.056}}:{})});
  shirtMarke(m,'kleid','die-psyche',{breite:.25});
  const w=new T.MeshPhysicalMaterial({color:'#efece6',roughness:.34,clearcoat:.5,clearcoatRoughness:.2});for(const [k,q] of Object.entries(m.teile)){if(!q?.isObject3D)continue;if(q===m.teile.haut||k==='gesicht')q.material=w;else if(/zaehne|zunge|brau|wimper|haar|bart|auge/.test(k))q.visible=false}
  const hu=m.zubehoer?.hut;m.kopf.traverse(o=>{if(o.isMesh&&o.parent!==hu)o.visible=false});if(m.gesicht)m.gesicht.material=w;
  const ei=new T.Mesh(new T.SphereGeometry(1,44,32),w);ei.scale.set(.0855,.129,.1215);ei.position.set(0,-.005,.0015);ei.castShadow=ei.receiveShadow=true;ei.userData.amKopf=true;m.kopf.add(ei);m._ei=ei;m._hut=hu;return m}

export function ruhepunkt(m,k,x,y,z){const i=m.skelett.bones.indexOf(m.k[k]),u=m.ur[i];return m.k[k].localToWorld(V(x-u[0],y-u[1],z-u[2]))}
