// 58 Figuren, Kleidung, Griffe, Ausdrücke
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import {Mensch} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {PERSONEN} from '/engine/gesichter.js';
import {punktTex} from 'welt';
export {Mensch};
export const PI=Math.PI,s1=(t,a,b)=>stufe(a,b,t);const {sin,cos,abs,exp}=Math;
export const mix=(a,c,u)=>a.map((x,i)=>lerp(x,c[i],u));
export const kamBahn=(b,t,K,o={})=>{const k=kf(t,K.map(([z,p,q,f])=>[z,[...p,...q,f]]));b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,...o});b.cam.updateMatrixWorld(true);return k.slice(0,3)};
// ---------- Sommer: Hemdärmel hochgekrempelt (Stoff endet unter dem Ellbogen, darunter echte Haut)
const armLage=(F,x,y,z)=>{const s=x>0?'l':'r',A=F.k['ua_'+s],B=F.k['ha_'+s];const a=F._armA??={},q=a[s]??=(()=>{const n=F.ur;const i=F.skelett.bones.indexOf(A),j=F.skelett.bones.indexOf(B);const p=V(...n[i]),r=V(...n[j]).sub(p);return{p,d:r.clone().normalize(),l:r.length()}})();return V(x,y,z).sub(q.p).dot(q.d)/q.l};
const KRZ=.22;
class MenschKurz extends Mensch{verdecke(fn){const P=()=>this.form.P,me=this;super.verdecke(fn.map(f=>{const g=v=>{{const q=P();if(abs(q[v*3])<.24&&q[v*3+1]>.16&&q[v*3+1]<.86)return true}if(!f(v))return false;const p=P(),x=p[v*3];if(abs(x)<.22)return true;return armLage(me,x,p[v*3+1],p[v*3+2])<KRZ-.10};g.key=(f.key||'x')+'krz58'+(me.o.person||0)+me.o.groesse;return g}))}}
function gekrempelt(m,name,farbe,dick=.0445){m.traverse(o=>{if(!o.isSkinnedMesh||!o.name.startsWith(name))return;const g=o.geometry,p=g.attributes.position,I=g.index;if(!I)return;const A=I.array,N=[];const ok=i=>{const x=p.getX(i);return abs(x)<.22||armLage(m,x,p.getY(i),p.getZ(i))<KRZ};for(let i=0;i<A.length;i+=3)if(ok(A[i])&&ok(A[i+1])&&ok(A[i+2]))N.push(A[i],A[i+1],A[i+2]);const h=g.clone();h.setIndex(N);h.clearGroups?.();if(Array.isArray(o.material))o.material=o.material[0];o.geometry=h});
  const mt=new T.MeshStandardMaterial({color:farbe,roughness:.9});for(const s of ['l','r']){const q=m._armA[s],K=m.k['ua_'+s];for(let r=0;r<3;r++){const u=KRZ-.10+r*.05,R=dick*(1-.05*r);const g=new T.TorusGeometry(R,.0105-.0006*r,12,72),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),w=Math.atan2(y,x),f=1+.03*sin(w*3+r*2.1)+.02*sin(w*6+r);a.setXYZ(i,x*f,y*f*1.04,a.getZ(i)*1.5+.005*sin(w*2+r*1.7))}g.computeVertexNormals();const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;o.quaternion.setFromUnitVectors(V(0,0,1),q.d);o.position.copy(q.d).multiplyScalar(u*q.l);K.add(o)}}}
const FORM=n=>({...PERSONEN.find(p=>p.name===n).formen});
// Zwei Gesichtsformen mischen: neue Leute, keine aus den letzten Filmen
const MISCH=(a,b,u)=>{const A=FORM(a),B=FORM(b),o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))o[k]=(A[k]||0)*(1-u)+(B[k]||0)*u;return o};
export const BLAU='#9dbcd3',WEISS='#efece2';
// Haut: kleiner Leberfleck und Farbspritzer an festen Stellen der Ruheform. m.farbe58(0..1)
function hautflecken(m,mal,spr){const mt=m.hautMat,alt=mt.onBeforeCompile,ck=mt.customProgramCacheKey?.call(mt)??'';const A=m.form.auge.l.c,P=m.form.P;const U={uMa58:{value:V(9,9,9)},uSk58:{value:0},uSpz58:{value:Array.from({length:7},()=>new T.Vector4(9,9,9,.001))}};
  const vorn=(x,y)=>{let b=9,o=null;for(let v=0;v<13380;v++){const d=Math.hypot(P[v*3]-x,P[v*3+1]-y);if(P[v*3+2]>A[2]-.05&&d<b){b=d;o=V(P[v*3],P[v*3+1],P[v*3+2])}}return o};
  if(mal)U.uMa58.value.copy(vorn(A[0]+mal[0],A[1]+mal[1]));(spr||[]).slice(0,7).forEach(([x,y,r],i)=>{const q=vorn(x,A[1]+y);U.uSpz58.value[i].set(q.x,q.y,q.z,r)});
  mt.onBeforeCompile=(q,r)=>{alt&&alt.call(mt,q,r);Object.assign(q.uniforms,U);q.vertexShader='varying vec3 vK58;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK58=position;');q.fragmentShader='uniform vec3 uMa58;uniform float uSk58;uniform vec4 uSpz58[7];varying vec3 vK58;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`{float d=length(vK58-uMa58);outgoingLight*=mix(vec3(1.),vec3(.34,.24,.20),smoothstep(.0023,.0013,d));
   if(uSk58>.0){float hl=dot(outgoingLight,vec3(.45,.45,.1));for(int i=0;i<7;i++){vec3 e=vK58-uSpz58[i].xyz;float w=atan(e.y,e.x);float r=uSpz58[i].w*(1.+.22*sin(w*3.+float(i)*2.)+.12*sin(w*7.+float(i)));outgoingLight=mix(outgoingLight,hl*vec3(.50,.70,.24),smoothstep(r,r*.72,length(e))*uSk58*.95);}}}
  #include <opaque_fragment>`)};mt.customProgramCacheKey=()=>'hf58'+ck;m.farbe58=x=>{U.uSk58.value=x;m._sp&&(m._sp.value=x)};m.hautMat.needsUpdate=true}
// Spritzer auf Hemd und Hose
function stofffleck(m,re){const S=m._sp={value:0};m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name)||Array.isArray(o.material))return;const vor=o.material,alt=vor.onBeforeCompile,ck=vor.customProgramCacheKey?.call(vor)??'',mt=o.material=vor.clone();mt.onBeforeCompile=(s,r)=>{alt&&alt.call(mt,s,r);s.uniforms.uSp58=S;s.vertexShader='varying vec3 vK58;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK58=position;');s.fragmentShader=`uniform float uSp58;varying vec3 vK58;float h58(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(uSp58>0.){vec2 q=vK58.xy*vec2(9.,9.)+vK58.z*2.;float a=0.;for(int k=0;k<2;k++){vec2 c=floor(q),f=fract(q)-.5;float z=h58(c+float(k)*7.3+sign(vK58.z)*31.);vec2 o=(vec2(h58(c+3.1),h58(c+9.7))-.5)*.5;float w=atan(f.y-o.y,f.x-o.x);float r=(.05+.17*h58(c+5.5))*(1.+.25*sin(w*3.+z*9.));a=max(a,step(.82,z)*smoothstep(r,r*.75,length(f-o)));q=q*2.3+4.;}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.16,.09),a*uSp58);}`)};mt.customProgramCacheKey=()=>'sf58'+ck})}
// Schwarze Strähnen unter dem Mützenrand, Seitenscheitel, liegen auf der Stirn an
function tolle(m,n=56){const P=m.form.P,A=m.form.auge.l.c,u=m.ur[m.skelett.bones.indexOf(m.k.kopf)],F=[];for(let v=0;v<13380;v++)if(P[v*3+1]>A[1]+.005&&P[v*3+1]<A[1]+.13&&P[v*3+2]>A[2]-.09)F.push([P[v*3],P[v*3+1],P[v*3+2]]);const ob=(x,y)=>{let s=0,z=0;for(const f of F){const w=exp(-((f[0]-x)**2+(f[1]-y)**2)/.00006);s+=w;z+=w*f[2]}return s>1e-9?z/s:A[2]};const Q=[],N=[],I=[],C=[];for(let i=0;i<n;i++){const f=i/(n-1),x0=lerp(.052,-.060,f)+(zufall(i,3)-.5)*.004,y0=A[1]+.088,k=exp(-(((f-.62)/.30)**2)),x1=x0-lerp(.010,.030,f)*(.8+.4*zufall(i,1)),y1=A[1]+.062-.030*k-.008*zufall(i,2),w=.0040*(.7+.6*zufall(i,5)),v0=Q.length/3,S=9,hell=.7+.6*zufall(i,7);for(let j=0;j<=S;j++){const t=j/S,x=lerp(x0,x1,t*t*.6+t*.4),y=lerp(y0,y1,t),z=ob(x,y)+.0030+.0022*sin(PI*t)+.0012*zufall(i,6),b=w*(1-t*t*.93);for(const s of [-1,0,1]){Q.push(x+s*b-u[0],y-u[1]+s*b*.25,z-u[2]+(s?0:.0011*(1-t)));N.push(s*.6,.2,1);C.push(.012*hell,.009*hell,.008*hell)}}for(let j=0;j<S;j++)for(let q=0;q<2;q++){const a=v0+j*3+q;I.push(a,a+3,a+1,a+1,a+3,a+4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}));o.castShadow=false;o.receiveShadow=true;o.userData.amKopf=true;m.k.kopf.add(o)}
export const piet=(b,o={})=>{const {bart=0,...r}=o;const m=new MenschKurz({gesicht:MISCH('Anton','Arjun',.45),alter:22,groesse:1.78,gewicht:.24,muskel:.62,haut:'#a17a5c',herkunft:[.35,.65,0],haar:'scheitel',haarfarbe:'#120d0b',brauenfarbe:'#17100c',brauen:7,auge:'#3a2316',stoppel:bart,hut:{form:'matrosenmuetze',farbe:'#f1eee6'},teile:[{schnitt:'schnuerstiefel',farbe:'#2c2320'},{schnitt:'hemdarbeit',farbe:BLAU,rein:true},{schnitt:'stoffhose',farbe:WEISS}],...r});
  gekrempelt(m,'hemdarbeit','#93b3cb',.0415);tolle(m);hautflecken(m,[.012,-.026],[[-.030,-.046,.0058],[-.039,-.036,.0030],[.004,.044,.0048],[.030,-.058,.0036],[.021,-.066,.0020],[-.012,-.064,.0026],[-.024,.030,.0025]]);stofffleck(m,/hemd|hose/i);b.add(m);return m};
export const kapitaen=(b,o={})=>{const m=new Mensch({gesicht:MISCH('Oskar','Kofi',.42),alter:53,groesse:1.92,gewicht:.60,muskel:.8,bauch:.12,haut:'beige',herkunft:[1,0,0],haar:'kurz',haarfarbe:'#b9b8b4',brauenfarbe:'#8d8b86',brauen:9,auge:'#6f8ca0',bart:'kurz',bartfarbe:'#bdbbb5',hut:{form:'schirmmuetze',farbe:'#f3f1ea',band:'#d9d5c8',kordel:'#d9d5c8'},teile:[{schnitt:'halbschuh',farbe:'#e4dfd2'},{schnitt:'hemdkurz',farbe:'#f4f1e8',rein:true},{schnitt:'stoffhose',farbe:'#f0ede3'}],...o});b.add(m);return m};
const ST={wei:{gesicht:'Wei',alter:34,groesse:1.72,haut:'beige',haar:'igel'},kofi:{gesicht:'Kofi',alter:30,groesse:1.88},pablo:{gesicht:'Pablo',alter:28,groesse:1.68,haut:'mittel'},joao:{gesicht:'Joao',alter:36,groesse:1.80,haar:'kraus',bart:'kurz'}};
export const matrose=(b,n,o={})=>{const {hut=true,...r}=o;const m=new Mensch({...ST[n],...(hut?{hut:{form:'matrosenmuetze',farbe:'#ebe7dc'}}:{}),teile:[{schnitt:'schnuerstiefel',farbe:'#2c2320'},{schnitt:'hemdkurz',farbe:n==='kofi'?'#a5c0d4':n==='pablo'?'#93b2ca':BLAU,rein:true},{schnitt:n==='wei'?'arbeitshose':'stoffhose',farbe:n==='wei'?'#e2ddcf':WEISS}],...r});b.add(m);return m};
export function vorne(m,re,u=-1500){const L=[];m.traverse(o=>{if(!o.isMesh&&!o.isSkinnedMesh)return;L.push(o.name);if(!re.test(o.name)||/innen/.test(o.name))return;const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=vor.onBeforeCompile;mt.customProgramCacheKey=()=>'vo54'+(vor.customProgramCacheKey?.call(vor)??'');mt.polygonOffset=true;mt.polygonOffsetFactor=0;mt.polygonOffsetUnits=u});}
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'58',{r,rot:.1,blinz:.6,unruhe:.3,...o});
R('trotzgrins',{mouthSmile:.72,browDown:.22,browOuterUp:.25,cheekSquint:.22,eyeWide:.10,mouthUpperUp:.42,mouthLowerDown:.40,jawOpen:.02},{rot:.35,blinz:.4});
R('bruell',{browDown:.45,browInnerUp:.30,eyeWide:.35,jawOpen:.62,mouthUpperUp:.4,mouthLowerDown:.45,mouthStretch:.25,noseSneer:.35},{rot:.5,blinz:.2,unruhe:.5});
R('lach',{mouthSmile:1,jawOpen:.52,cheekSquint:.85,eyeSquint:.65,browOuterUp:.35,mouthUpperUp:.45},{rot:.5,blinz:.5,unruhe:.6});
R('ruhig',{mouthPress:.10,mouthSmile:.10,browOuterUp:.12},{rot:0,blinz:.7,unruhe:.15});
R('wissend',{mouthSmile:.34,mouthLeft:.12,mouthPress:.15,eyeSquint:.20,browOuterUp:.15},{rot:0,blinz:.6,unruhe:.15});
R('staun',{browInnerUp:.7,browOuterUp:.9,eyeWide:.5,jawOpen:.36,mouthFunnel:.12},{rot:.15,blinz:.4});
R('jubel',{mouthSmile:.95,jawOpen:.42,browOuterUp:.55,browInnerUp:.35,cheekSquint:.55,eyeSquint:.2,mouthUpperUp:.4},{rot:.35,blinz:.6,unruhe:.5});
R('schock',{browInnerUp:.85,browOuterUp:.55,eyeWide:.6,jawOpen:.30,mouthStretch:.25,mouthLowerDown:.2},{rot:.15,blinz:.2});
R('matt',{browInnerUp:.75,mouthFrown:.55,eyeBlink:.18,mouthShrugLower:.35,mouthPress:.15},{rot:.15,blinz:.7,unruhe:.2});
R('genervt',{browDown:.45,browOuterUpLeft:.45,eyeSquint:.25,mouthFrown:.35,mouthPress:.4,mouthLeft:.2},{rot:.1,blinz:.5});
R('fragend',{browOuterUpLeft:.95,browDownRight:.45,browInnerUp:.2,mouthPress:.3,mouthLeft:.22,eyeSquintRight:.2},{rot:.05,blinz:.7});
R('muehe',{browDown:.55,eyeSquint:.18,mouthPress:.5,mouthStretch:.45,cheekSquint:.4,noseSneer:.3,mouthLowerDown:.2},{rot:.5,blinz:.3});
R('strahl',{mouthSmile:.9,mouthUpperUp:.35,mouthLowerDown:.2,jawOpen:.10,browOuterUp:.45,cheekSquint:.4,eyeWide:.1},{rot:.25,blinz:.7});
R('empoert',{browDown:.30,browInnerUp:.35,eyeWide:.22,jawOpen:.14,mouthFrown:.35,mouthUpperUp:.25,mouthLowerDown:.30,mouthStretch:.18,noseSneer:.22},{rot:.45,blinz:.25,unruhe:.5});
R('puste',{mouthPucker:.75,mouthFunnel:.35,cheekPuff:.5,browDown:.25,eyeSquint:.4,jawOpen:.05},{rot:.35,blinz:.2});
R('schielernst',{browDown:.30,browOuterUpRight:.55,eyeSquint:.32,mouthPress:.35,mouthLeft:.35,mouthFrown:.25},{rot:.2,blinz:.2});
R('trotz',{browDown:.45,mouthPress:.45,mouthShrugLower:.45,mouthFrown:.20,eyeSquint:.12},{rot:.2,blinz:.4});
R('angst',{browInnerUp:.95,browOuterUp:.42,eyeWide:.62,jawOpen:.12,mouthStretch:.55,mouthLowerDown:.22,mouthFrown:.25},{rot:.1,blinz:.15,unruhe:.7});
R('erstarrt',{browInnerUp:.55,browOuterUp:.35,eyeWide:.30,mouthPress:.45,mouthStretch:.25},{rot:.1,blinz:.05,unruhe:.05});
R('nuechtern',{mouthPress:.12,browDown:.08},{rot:0,blinz:.6,unruhe:.08});
R('braue1',{mouthPress:.14,browOuterUpLeft:.95,browInnerUp:.25},{rot:0,blinz:.3,unruhe:.08});
R('schmunzel',{mouthSmileLeft:.62,mouthSmileRight:.40,cheekSquint:.32,eyeSquint:.25,browOuterUp:.22},{rot:.05,blinz:.5,unruhe:.15});
R('holtluft',{browOuterUp:.35,browInnerUp:.2,jawOpen:.26,mouthFunnel:.20,mouthSmile:.12},{rot:.05,blinz:.1});
R('erleichtert',{browInnerUp:.55,eyeBlink:.35,mouthFunnel:.35,jawOpen:.16,mouthSmile:.12},{rot:.2,blinz:.4});
// ---------- Griffe
export function kneif(m,n,ziel,op,w={}){const z=ziel.clone(),h=z.clone(),{f=.85,...r}=w;const setz=()=>{m.hand(n,h,op);m.finger(n,f,{zei:.62,mit:.75,dau:.55,...r})};setz();for(let i=0;i<4;i++){m.updateMatrixWorld(true);const a=m.k['zei3_'+n].getWorldPosition(V()),b=m.k['dau3_'+n].getWorldPosition(V());h.add(z.clone().sub(a.add(b).multiplyScalar(.5)));setz()}return h}
export function faust(m,n,ziel,op,w=.9,A=.075,B=.03,D=-.8){const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,w,{dau:D});m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}}
export function flach(m,n,ziel,op,w=.12,je={},A=.075,B=.018){const h=ziel.clone();for(let i=0;i<3;i++){m.hand(n,h,op);m.finger(n,w,je);m.updateMatrixWorld(true);if(i<2)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}}
export function kuppe(m,n,ziel,op,w={},f='zei'){const h=ziel.clone().addScaledVector(op.finger.clone().normalize(),-.15);for(let i=0;i<5;i++){m.hand(n,h,op);m.finger(n,.85,{zei:.05,mit:.85,rin:.9,kle:.9,dau:.6,...w});m.updateMatrixWorld(true);if(i<4){const a=m.k[f+'3_'+n].getWorldPosition(V()),b=m.k[f+'2_'+n].getWorldPosition(V());h.add(ziel.clone().sub(a.clone().add(a.clone().sub(b).setLength(.022))))}}}
export const ruhepunkt=(m,k,x,y,z)=>{const u=m.ur[m.skelett.bones.indexOf(m.k[k])];return m.k[k].localToWorld(V(x-u[0],y-u[1],z-u[2]))};
// Mimik mit verschobener Uhr: kein Blinzeln im ersten Bild
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
export const zit=(b,n,k)=>b.worte(n).slice(0,k);
export const kopf=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.07,0));
// Schweißtropfen auf Stirn und Schläfe (hängen an der Ruheform des Kopfs)
export function schweiss(b,m,liste=[[-.030,.050],[.024,.056],[.044,.022],[-.050,.012],[.004,.060]],r=.0042){const A=m.form.auge.l.c,P=m.form.P,g=new T.SphereGeometry(1,12,10),mt=new T.MeshPhysicalMaterial({color:'#e9f2f4',roughness:.05,transparent:true,opacity:.34,depthWrite:false,envMapIntensity:1.6});const L=liste.map(([x,y])=>{let q=9,o=V();for(let v=0;v<13380;v++){const d=Math.hypot(P[v*3]-x,P[v*3+1]-A[1]-y);if(P[v*3+2]>A[2]-.07&&d<q){q=d;o.set(P[v*3],P[v*3+1],P[v*3+2])}}const e=new T.Mesh(g,mt);e.castShadow=false;const u=m.ur[m.skelett.bones.indexOf(m.k.kopf)];e.position.set(o.x-u[0],o.y-u[1],o.z-u[2]);m.k.kopf.add(e);return e});const y0=L.map(e=>e.position.y);return(t,k=1)=>L.forEach((e,i)=>{const p=((t*.22+i*.31)%1);e.visible=k>.02;e.position.y=y0[i]-.012*p*p;e.scale.set(r*k*.8,r*k*(1+.5*p),r*k*.55)})}
