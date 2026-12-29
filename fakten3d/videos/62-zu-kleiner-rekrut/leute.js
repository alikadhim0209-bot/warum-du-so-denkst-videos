// Figuren: Tom, der Sergeant, der Pfarrer, zwei Kameraden. Kleidung um 1720 aus dem Bestand, dazu Kniehose, Halsbinde, hoher Hut
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
export {Mensch};
const {PI,sin,cos,abs,exp}=Math;
export const GELB='#e9a91e',TAUBE='#6f8aa6';
registriereGesicht('Tom62',{'eyes/eye-scale':.14,'head/head-oval':.38,'head/head-invertedtriangular':.18,'head/head-scale-horiz':-.04,'nose/nose-point':.22,'nose/nose-scale-horiz':-.08,'nose/nose-scale-vert':-.06,'mouth/mouth-scale-horiz':.24,'mouth/mouth-angles':.30,'mouth/mouth-lowerlip-volume':.18,'mouth/mouth-dimples':.45,'cheek/cheek-bones':.38,'chin/chin-width':-.08,'chin/chin-prominent':.16,'chin/chin-cleft':.7,'ears/ear-wing':.18,'eyebrows/eyebrows-angle':.10});
registriereGesicht('Serg62',{'eyes/eye-scale':.04,'head/head-square':.38,'head/head-rectangular':.18,'nose/nose-scale-vert':.34,'nose/nose-greek':.35,'nose/nose-scale-horiz':-.06,'mouth/mouth-scale-horiz':.10,'chin/chin-width':.38,'chin/chin-prominent':.38,'chin/chin-height':.18,'cheek/cheek-bones':.36,'eyebrows/eyebrows-trans':-.12,'eyebrows/eyebrows-angle':-.12});
registriereGesicht('Pfarr62',{'eyes/eye-scale':.12,'head/head-oval':.40,'head/head-scale-horiz':-.12,'nose/nose-scale-vert':.16,'nose/nose-point':.20,'nose/nose-scale-horiz':-.12,'mouth/mouth-scale-horiz':.02,'mouth/mouth-angles':.18,'cheek/cheek-bones':.35,'cheek/cheek-volume':-.08,'chin/chin-width':-.22,'eyebrows/eyebrows-angle':.22});
const FO=(g,t,x={})=>({schnitt:g,farbe:t,...x}),MESSING={3:{farbe:'#c39a48',gewebe:'metall'}};
// Teil eines Stoffs unterhalb/oberhalb einer Höhe (Ruhelage) weglassen. U.value = Höhe
export function schneide(m,re,wo,U){m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.uniforms.uS62=U;q.vertexShader='varying vec3 vS62;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vS62=position;');q.fragmentShader='uniform float uS62;varying vec3 vS62;\n'+q.fragmentShader.replace(/void main\(\)\s*\{/,`void main(){if(${wo})discard;`)};mt.customProgramCacheKey=()=>'s62'+wo+(vor.customProgramCacheKey?.call(vor)??'')});return m}
export const ur=(m,k)=>m.ur[m.skelett.bones.indexOf(m.k[k])];
export const TOMOP={gesicht:'Tom62',alter:20,groesse:1.63,gewicht:.26,muskel:.48,haut:'beige',haar:'zopftief',haarfarbe:'#b8843a',brauenfarbe:'#8a5f28',auge:'#7c8560',gummi:'#5a3a22',sommersprossen:.12,stoppel:0};
export const GRAU='#85888d',HOSE='#46562a';
// Fußhaut in Strumpffarbe, sonst scheinen Zehen durch das Gestrick
export function fusston(m,farbe){const f=new T.Color(farbe),o=m.teile.haut,vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader='varying float vF62;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vF62=position.y;');q.fragmentShader='varying float vF62;\n'+q.fragmentShader.replace(/void main\(\)\s*\{/,'void main(){if(vF62<.40)discard;')};mt.customProgramCacheKey=()=>'fu62'+(vor.customProgramCacheKey?.call(vor)??'');return m}
// Kniehose: lange Hose am Knie abgeschnitten und zum Bündchen gerafft; Strümpfe kommen von einer Zwillingsfigur, weil der Stoff darunter sonst ausgeblendet wird
const KY=.455;
export function kniehose(m,op,struempfe){const zw=new Mensch({...op,teile:[FO('kniestruempfe',struempfe,{gewebe:'feinstrick'}),FO('shorts','#333')],barfuss:true}),Z=[];zw.updateMatrixWorld(true);zw.traverse(o=>{if(o.isSkinnedMesh&&/^kniestruempfe/.test(o.name))Z.push(o)});let ziel;m.traverse(o=>{if(o.isSkinnedMesh&&/^stoffhose/.test(o.name)&&!/innen/.test(o.name))ziel??=o});
  for(const o of Z){o.removeFromParent();o.bind(m.skelett,ziel.bindMatrix);o.position.copy(ziel.position);o.scale.copy(ziel.scale);o.quaternion.copy(ziel.quaternion);o.frustumCulled=false;ziel.parent.add(o);o.name='strumpf62'}
  const kn={1:ur(m,'us_l'),'-1':ur(m,'us_r')};m.traverse(o=>{if(!o.isSkinnedMesh||!/^stoffhose/.test(o.name))return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position=g.attributes.position.clone();for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>KY+.13)continue;const x=p.getX(i),z=p.getZ(i),k=kn[x>0?1:-1],dx=x-k[0],dz=z-k[2]+.006,r=Math.hypot(dx,dz),u=clamp((y-KY)/.13),bund=y<KY+.030?.004:0,R=lerp(.0545,.108,u*u*(3-2*u))+bund+.0022*sin(Math.atan2(dz,dx)*17)*(1-u)*(bund?0:1),f=Math.min(1,R/r);if(y<KY){const v=clamp((KY-y)/.04),R2=lerp(.0545,.020,v),f2=Math.min(1,R2/r);p.setXYZ(i,k[0]+dx*f2,v<1?KY+.0006:KY-1,k[2]-.006+dz*f2)}else p.setXYZ(i,k[0]+dx*f,y,k[2]-.006+dz*f)}});
  fusston(m,struempfe);m.uHose={value:KY};schneide(m,/^stoffhose/,'vS62.y<uS62',m.uHose);return m}
export function tom(b,o={}){const {schuhe=0,lang=0,...r}=o,op={...TOMOP,...r},m=new Mensch({...op,teile:[FO('kniestruempfe',GRAU,{gewebe:'feinstrick'}),...(schuhe?[FO('halbschuh','#2e2119')]:[]),FO('stoffhose',HOSE,{gewebe:'wolle'}),FO('hemdarbeit','#efe4cc',{rein:true}),FO('weste',GELB,{gewebe:'wolle'})],...(schuhe?{}:{barfuss:true})});if(!lang)kniehose(m,op,GRAU);else if(!schuhe)fusston(m,GRAU);b.add(m);return m}
// Dicke Absätze: Sohle und hoher Block an jedem Stiefel. Die Figur steht damit ABS höher; m.steh(t,op) stellt die Füße passend
export const ABS=.050,SPZ=.20;
export function absaetze(b,m){const S=m.scale.x,mt=new T.MeshStandardMaterial({color:'#17110e',roughness:.75}),kt=new T.MeshStandardMaterial({color:'#4b3322',roughness:.8});m.absatz=1;for(const n of ['l','r']){const f=ur(m,'fu_'+n),z=ur(m,'ze_'+n),s=n==='l'?1:-1;
  const sh=new T.Shape();sh.absarc(0,0,.034,PI,2*PI,false);sh.lineTo(.030,.040);sh.lineTo(-.030,.040);const h=.070,q=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:16});q.rotateX(PI/2);const o=new T.Mesh(q,kt);o.castShadow=true;o.position.set(0,-(f[1]+m.sohle)+.012,-.030);o.rotation.x=-SPZ;m.k['fu_'+n].add(o);
  const p=new T.Mesh(new T.CylinderGeometry(.043,.043,.024,28),mt);p.scale.z=1.7;p.castShadow=true;p.position.set(.004*s,-(z[1]+m.sohle)-.010,.012);m.k['ze_'+n].add(p)}return m}
// Füße des Sergeanten mit Absatz auf Höhe y stellen: x,z örtlich
export const FY=.022;
export function absatzfuss(m,n,x,z,o={}){m.fuss(n,m._p(x,FY/m.scale.y,z),{spitze:SPZ,abrollen:'ballen',...o})}
export function sergeant(b,o={}){const {stiefel=1,hut=1,...r}=o,m=new Mensch({gesicht:'Serg62',alter:45,groesse:1.64,gewicht:.50,muskel:.80,bauch:.10,haut:'mittel',haar:'zopftief',haarfarbe:'#121013',brauenfarbe:'#0f0d0e',brauen:9,auge:'#3a2415',gummi:'#2f5fa8',stoppel:.18,teile:[...(stiefel?[FO('stoffhose','#d9ceb4',{gewebe:'wolle',rein:'gummistiefel'}),FO('gummistiefel','#1d1715',{gewebe:'leder',farbe_z:'#120e0c'})]:[FO('stoffhose','#d9ceb4',{gewebe:'wolle'})]),FO('hemdstehkragen','#f2ede0',{rein:true}),FO('halstuch','#f3efe6',{gewebe:'baumwolle'}),FO('gehrock',TAUBE,{gewebe:'tuch',stoffe:MESSING})],...(stiefel?{}:{barfuss:true}),...r});if(stiefel)absaetze(b,m);else kniehose(m,{...m.o,teile:undefined},'#e4dccb');b.add(m);return m}
export function pfarrer(b,o={}){const m=new Mensch({gesicht:'Pfarr62',alter:52,groesse:1.74,gewicht:.24,muskel:.35,haut:'rosig',haar:'locken',haarfarbe:'#c9c7c3',graue:.6,brauenfarbe:'#8f8b86',auge:'#5b84ad',brille:{form:'rund',farbe:'#8a7440'},teile:[FO('halbschuh','#1a1614'),FO('stoffhose','#17161a'),FO('hemdstehkragen','#1b1a1e',{rein:true}),FO('mantel','#1d1c21',{gewebe:'wolle'})],...o});b.add(m);
  const g=new T.Group(),mt=new T.MeshStandardMaterial({color:'#efece2',roughness:.9,side:T.DoubleSide});for(const s of [-1,1]){const q=new T.PlaneGeometry(.040,.135,4,10),P=q.attributes.position;for(let i=0;i<P.count;i++){const v=.5-P.getY(i)/.135;P.setX(i,P.getX(i)*(1+.35*v));P.setZ(i,.012*v*v+.003*sin(P.getX(i)*90))}q.computeVertexNormals();const o=new T.Mesh(q,mt);o.position.set(s*.026,-.0675,0);o.rotation.z=s*.06;o.castShadow=o.receiveShadow=true;g.add(o)}m.beff=g;m.k.brust.add(g);return m}
export function kamA(b,o={}){const m=new Mensch({gesicht:'Samuel',alter:24,groesse:1.86,gewicht:.32,muskel:.62,haut:'dunkel',haar:'kraus',haarfarbe:'#15100e',bart:null,brille:false,teile:[FO('schnuerstiefel','#33261c'),FO('stoffhose','#4b4438',{gewebe:'wolle'}),FO('hemdarbeit','#e6dcc4',{rein:true}),FO('weste','#3f5b33',{gewebe:'wolle'})],...o});b.add(m);return m}
export function kamB(b,o={}){const m=new Mensch({gesicht:'Bruno',alter:26,groesse:1.72,gewicht:.78,muskel:.45,bauch:.35,haut:'rosig',haar:'locken',haarfarbe:'#6b3219',graue:0,bart:null,stoppel:0,brille:false,teile:[FO('schnuerstiefel','#33261c'),FO('stoffhose','#524a42',{gewebe:'wolle'}),FO('hemdarbeit','#e9e0ca',{rein:true}),FO('weste','#7f3a26',{gewebe:'wolle'})],...o});b.add(m);return m}

// Pfarrer: Beffchen an der Brust ausrichten
export const beffchen=m=>{const u=ur(m,'brust');m.beff.position.set(-u[0],1.42-u[1],.152-u[2]);m.beff.rotation.x=-.18};
// Höchster Punkt des Haars, örtlich zum Kopf; danach m.scheitel() in jedem Bild
export function scheitelMass(m,o=.0){m.scheitel=()=>m.k.kopf.localToWorld(V(0,SCH-ur(m,'kopf')[1]+o,0));return m}
export const SCH=1.795;
// Ruhig und gerade stehen (Messhaltung): z = Zehenstand 0..1, w = Wackeln
export function gerade(m,t,{zeh=0,w=0,fuss=.085,...op}={}){const a=.35*sin(t*1.9),h=zeh*.062;m.pose({atem:a,tief:.004-h,versatz:[w*.012*sin(t*13),0,.028*zeh],becken:[0,0,w*.02*sin(t*13)],neigen:-w*.02*sin(t*13),kopf:[-.02*zeh,0,w*.03*sin(t*11+1)],...op});for(const [n,s] of [['l',1],['r',-1]]){m.fuss(n,m._p(fuss*s,0,0),zeh>.01?{spitze:.50*zeh+w*.05*sin(t*15+s),abrollen:'ballen'}:{});m._haengen(n,{vor:.08,ab:.12,beuge:.035});m.finger(n,.26,{zei:.18,kle:.32,dau:.3})}return m}
// Stehen mit Absätzen
export function breit(m,t,{fuss=.13,...op}={}){const s1=m.scale.x;m.stehen(t,{tief:-.034,...op});for(const [n,s] of [['l',1],['r',-1]])absatzfuss(m,n,fuss*s,s*.012);return m}

// ---------- Gesichter
const A=(n,r,o={})=>registriereAusdruck(n+'62',{r,rot:.08,blinz:.6,unruhe:.25,...o});
A('backen',{cheekPuff:1.0,mouthPucker:.30,mouthPress:.55,browInnerUp:.75,browOuterUp:.25,eyeWide:.30},{rot:.55,blinz:0,unruhe:.6});
A('bruellt',{browDown:.95,noseSneer:.55,eyeSquint:.15,eyeWide:.35,jawOpen:.42,mouthUpperUp:.40,mouthLowerDown:.40,mouthStretch:.30},{rot:.35,blinz:0});
A('kneif',{eyeBlinkRight:1,eyeSquintRight:.8,cheekSquintRight:.9,browDownRight:.8,eyeWideLeft:.25,browOuterUpLeft:.75,browInnerUp:.35,mouthRight:.35,mouthStretch:.55,mouthUpperUpRight:.5,mouthLowerDown:.25,noseSneerRight:.6},{rot:.1,blinz:0});
A('schielt',{browInnerUp:.95,browOuterUp:.35,mouthPress:.35,mouthStretch:.30,eyeWide:.45},{blinz:0});
A('streng',{browDown:.80,eyeSquint:.30,mouthPress:.45,mouthFrown:.35,jawForward:.15,noseSneer:.15},{rot:.05});
A('traurig',{browInnerUp:1,browOuterUp:-.2,mouthFrown:.65,mouthShrugLower:.45,mouthPucker:.12,eyeWide:.15},{blinz:0});
A('sehnt',{browInnerUp:.75,mouthSmile:.45,jawOpen:.12,eyeWide:.20,mouthPucker:.10,cheekSquint:.2},{});
A('grinst',{mouthSmileLeft:1.0,mouthSmileRight:.62,mouthUpperUp:.42,jawOpen:.07,cheekSquint:.55,eyeSquint:.22,browOuterUpLeft:.45,mouthDimple:.35},{});
A('strahlt',{mouthSmile:1.0,mouthUpperUp:.50,jawOpen:.20,cheekSquint:.65,browInnerUp:.40,browOuterUp:.40,mouthDimple:.3},{});
A('riesig',{eyeWide:1.25,browInnerUp:.95,browOuterUp:1.05,jawOpen:.26,mouthFunnel:.20,mouthPress:.0},{blinz:0,unruhe:.4});
A('entsetzt',{eyeWide:1.15,browInnerUp:1.1,browOuterUp:.45,mouthStretch:.65,mouthFrown:.45,jawOpen:.14,mouthLowerDown:.30},{blinz:0,unruhe:.5,rot:-.15});
A('fassungslos',{browInnerUp:1,browOuterUp:.55,eyeWide:.70,jawOpen:.34,mouthFrown:.25,mouthLowerDown:.15},{blinz:.2});
A('jubelt',{mouthSmile:1.05,mouthUpperUp:.60,jawOpen:.50,cheekSquint:.8,eyeSquint:.40,browOuterUp:.55,browInnerUp:.35},{rot:.3,blinz:0});
A('schluckt',{browInnerUp:.95,mouthPress:.65,mouthRollLower:.3,mouthFrown:.35,eyeWide:.35,mouthStretch:.2},{rot:-.1});
A('ekelt',{noseSneer:1.05,mouthUpperUp:.55,browDown:.55,eyeSquint:.75,eyeBlink:.35,mouthFrown:.55,mouthStretch:.35},{rot:-.1,blinz:0});
A('sucht',{eyeBlinkLeft:.80,eyeSquintLeft:.5,cheekSquintLeft:.45,browDownLeft:.5,browOuterUpRight:.8,eyeWideRight:.25,mouthPress:.35,mouthLeft:.2},{blinz:0});
A('muehe',{browDown:.55,eyeBlink:.55,eyeSquint:.8,cheekSquint:.65,mouthStretch:.75,mouthLowerDown:.35,mouthUpperUp:.35,noseSneer:.35,jawOpen:.05},{rot:.35,blinz:0,unruhe:.7});
A('ratlos',{browInnerUp:.65,browOuterUpRight:.65,browDownLeft:.25,mouthPress:.35,mouthLeft:.45,mouthFrown:.25},{});
A('misstraut',{browDown:.70,eyeSquint:.60,eyeBlink:.15,mouthPress:.30,mouthRight:.35,noseSneer:.20},{});
A('muede',{eyeBlink:.55,browInnerUp:.45,browOuterUp:-.2,mouthFrown:.20,jawOpen:.03},{blinz:0});
A('stolz',{mouthSmile:.40,mouthPress:.30,browOuterUp:.65,browInnerUp:.25,eyeBlink:.28,mouthShrugLower:.35},{});
A('pfeift',{mouthPucker:1.05,mouthFunnel:.55,jawOpen:.07,browInnerUp:.85,browOuterUp:.65},{blinz:.3});
A('kaut',{mouthPress:.40,mouthSmile:.45,cheekPuff:.35,cheekSquint:.35,browInnerUp:.35,browOuterUp:.3},{blinz:0});
A('denkt',{browInnerUp:.45,browOuterUp:.40,mouthPress:.25,mouthPucker:.15,eyeWide:.15},{});
A('wuetend',{browDown:1,noseSneer:.75,eyeSquint:.35,eyeWide:.2,mouthPress:.25,mouthUpperUp:.35,mouthLowerDown:.35,mouthStretch:.35,jawOpen:.08},{rot:.45,blinz:0});
A('schlaeft',{eyeBlink:1,mouthSmile:.35,jawOpen:.10,cheekSquint:.15,browInnerUp:.12},{blinz:0});

// Strohhalme an der Kleidung: Punkte in Ruhelage der Brust
export function strohAn(m,k='brust',L0=[[-.06,1.30,.128],[.07,1.21,.128],[.03,1.40,.112],[-.09,1.14,.12],[.11,1.34,.10]]){const u=ur(m,k),mt=new T.MeshStandardMaterial({color:'#dcc070',roughness:.9});L0.forEach(([x,y,z],i)=>{const o=new T.Mesh(new T.CylinderGeometry(.0018,.0022,.055+.02*zufall(i,2),6),mt);o.position.set(x-u[0],y-u[1],z-u[2]);o.rotation.set(.3*(zufall(i,3)-.5),0,(zufall(i,4)-.5)*2.6);o.castShadow=true;m.k[k].add(o)})}
export const MOR=1.652/1.628;// morgens gewachsen

// Punkt in Ruhelage eines Knochens als Weltpunkt
export const punkt=(m,k,x,y,z)=>{const u=ur(m,k);m.updateMatrixWorld(true);return m.k[k].localToWorld(V(x-u[0],y-u[1],z-u[2]))};

export const auge=(m,n='l')=>{const c=m.form.auge[n].c,u=ur(m,'kopf');return m.k.kopf.localToWorld(V(c[0]-u[0],c[1]-u[1],c[2]-u[2]))};
