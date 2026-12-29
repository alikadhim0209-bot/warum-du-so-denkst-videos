// Figuren des Films: Opa, Papa, Emil (Tag/Nacht), Forscherin, zwei Kinder, Uropa, Baby. Dazu Zipfelmütze, Dino-Kapuze, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {shirtMarke} from '../../engine/marke.js';
import {schuerze,mitGlut,glut,webStoff} from './schuerze.js';
import {tunika} from './nachthemd.js';
import {patch} from './patch.js';
export {Mensch,glut};
const PI=Math.PI,{sin,cos,abs,exp}=Math,G=registriereGesicht;
export const KI=n=>KNOCHEN.findIndex(k=>k.name===n);
G('Opa76',{'eyes/eye-scale':.04,'head/head-round':.70,'head/head-scale-horiz':.10,'nose/nose-volume':.72,'nose/nose-scale-horiz':.34,'nose/nose-scale-vert':-.04,'nose/nose-point':-.10,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.34,'mouth/mouth-laugh-lines':.40,'cheek/cheek-volume':.42,'cheek/cheek-bones':.30,'chin/chin-width':.06,'eyebrows/eyebrows-angle':.10});
G('Papa76',{'eyes/eye-scale':.06,'head/head-square':.22,'head/head-oval':.24,'nose/nose-scale-vert':.08,'nose/nose-greek':.10,'nose/nose-scale-horiz':.06,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.20,'mouth/mouth-lowerlip-volume':.12,'cheek/cheek-bones':.30,'cheek/cheek-volume':-.06,'chin/chin-width':.26,'chin/chin-prominent':.20,'chin/chin-cleft':.80,'eyebrows/eyebrows-angle':.06});
G('Emil76',{'eyes/eye-scale':.16,'head/head-round':.72,'nose/nose-scale-vert':-.20,'nose/nose-point':.16,'nose/nose-volume':.12,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.26,'cheek/cheek-volume':.62,'chin/chin-width':-.06,'ears/ear-wing':.55});
G('Forsch76',{'eyes/eye-scale':.06,'head/head-oval':.36,'nose/nose-scale-horiz':.16,'nose/nose-scale-vert':-.04,'mouth/mouth-scale-horiz':.18,'mouth/mouth-lowerlip-volume':.24,'mouth/mouth-angles':.30,'cheek/cheek-bones':.40,'cheek/cheek-volume':.20,'chin/chin-width':-.40,'head/head-round':.25,'eyebrows/eyebrows-angle':.2});
G('KindA76',{'eyes/eye-scale':.12,'head/head-round':.55,'nose/nose-scale-vert':-.18,'mouth/mouth-angles':.20,'cheek/cheek-volume':.50,'chin/chin-width':-.18});
G('KindB76',{'eyes/eye-scale':.10,'head/head-oval':.30,'head/head-round':.30,'nose/nose-point':.22,'mouth/mouth-angles':.26,'cheek/cheek-volume':.44,'chin/chin-width':-.24});
G('Uropa76',{'eyes/eye-scale':.02,'head/head-oval':.34,'head/head-square':.18,'nose/nose-volume':.52,'nose/nose-scale-horiz':.24,'nose/nose-scale-vert':.10,'mouth/mouth-angles':.24,'cheek/cheek-volume':.14,'chin/chin-width':.10});
export const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);return m};
export const PETROL='#1f6b73',WEIN='#7d1f2e',BLAU='#3f6d9e',NACHTBLAU='#a9cbe6',MINT='#8fd6b4';
// ---------- Opa
const OP={gesicht:'Opa76',alter:68,groesse:1.66,gewicht:.74,bauch:.50,haut:'#dda78f',sommersprossen:.14,haar:'afro',haarfarbe:'#f4f2ec',haarlaenge:.80,graue:1,brauenfarbe:'#f2efe8',brauen:12,auge:'#5b3a20',bart:null,stoppel:0};
export const opa=(b,o={})=>{const {zeichen=true,...r}=o,m=new Mensch({...OP,teile:[TT('halbschuh','#5a3b28'),TT('stoffhose','#5d5648',{gewebe:'wolle'}),TT('hemdzu','#f1e6cc',{rein:true}),TT('fliege','#1f4a34'),TT('weste',WEIN,{gewebe:'strick'})],...r});schuerze(b,m,{farbe:BLAU,lang:.60,latz:.172,oben:1.29,ab:.012,weit:1.02});{const f=m.ur[KI('oa_l')][1]/1.44,z=v=>v.toFixed(4);for(const n in m.teile)if(/^(weste|hemdzu)/.test(n)){const q=m.teile[n];if(!Array.isArray(q.material))patch(q,'unterschuerze76',`{float h=vTa.y/${z(f)};float br=(h>1.045?mix(.215,.172,smoothstep(1.045,1.12,h)):.2193)*${z(f)}-.012;if(vTa.z>-.02&&h<1.278&&abs(vTa.x)<br&&vTa.y>.70)discard;}`)}}if(zeichen){const [x,y]=m.ur[KI('oa_l')],f=y/1.44;shirtMarke(m,m.teile.schuerze,'die-psyche',{breite:.268,stil:'gestickt',farbe:'#fff6df',hoch:1.175*f-(y-.105*x/.19)})}b.add(m);return m};
export const opaNacht=(b,o={})=>{const m=neu(b,{...OP,haarlaenge:.60,barfuss:true,teile:[TT('tshirt','#f3f0e8'),TT('schlafhemd','#f3f0e8',{gewebe:'baumwolle'})]},o);tunika(m,{arm:.9,hals:9,y0:.93,lang:2.0});shirtMarke(m,'schlafhemd','die-psyche',{breite:.27,stil:'druck',farbe:'#b8323a',hoch:-.062});m.muetze=zipfel(b,m);return m};
// ---------- Papa
const PA={gesicht:'Papa76',alter:35,groesse:1.85,gewicht:.36,muskel:.55,haut:'#e0ae92',sommersprossen:.42,haar:'lockenoben',haarlaenge:.72,haarfarbe:'#3f2415',brauenfarbe:'#2c1a10',brauen:9,auge:'#5a3318',bart:null,stoppel:0};
export const papa=(b,o={})=>mitGlut(neu(b,{...PA,teile:[TT('socken','#d9a53a',{gewebe:'strick'}),TT('stoffhose','#45484f'),TT('hemd',PETROL,{gewebe:'hemdstoff',rein:true})]},o));
export const papaNacht=(b,o={})=>{const m=mitGlut(neu(b,{...PA,barfuss:true,teile:[TT('tshirt','#e6eef4'),TT('schlafhose',NACHTBLAU,{gewebe:'baumwolle'}),TT('schlafhemd',NACHTBLAU,{gewebe:'baumwolle'})]},o));shirtMarke(m,'schlafhemd','die-psyche',{breite:.27,stil:'druck',farbe:'#223f7c',hoch:-.062});return m};
// ---------- Emil
const EM={gesicht:'Emil76',alter:4,groesse:1.05,gewicht:.56,haut:'#e4b599',sommersprossen:.40,haar:'locken',haarlaenge:.82,haarfarbe:'#4a2b18',brauenfarbe:'#3a2214',auge:'#5a3318'};
export const emil=(b,o={})=>luecke(neu(b,{...EM,teile:[TT('socken','#c9342c',{gewebe:'strick'}),TT('pullover','#f2bd2c',{gewebe:'jersey'}),TT('latzhose','#2f5c3b')]},o));
export const emilNacht=(b,o={})=>{const m=luecke(neu(b,{...EM,haarlaenge:.30,teile:[TT('socken',MINT,{gewebe:'strick'}),TT('jogginghose',MINT,{gewebe:'jersey'}),TT('pullover',MINT,{gewebe:'jersey'})]},o));dino(b,m);return m};
// Zahnlücke: dunkler Klotz sitzt auf einem Schneidezahn (Zahn wird per Shader weggelassen)
function luecke(m){m.zaehne?.traverse?.(q=>{if(!q.isMesh)return;const a=q.material.onBeforeCompile,mt=q.material=q.material.clone();mt.onBeforeCompile=(s,r)=>{a?.call(mt,s,r);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','if(vZa.x>.5&&vZa.z>.5&&vRu.x>.002&&vRu.x<.069&&vRu.z>1.2)discard;\n#include <color_fragment>')};mt.customProgramCacheKey=()=>'luecke76'});return m}
// ---------- Nebenfiguren
export const forscherin=(b,o={})=>neu(b,{gesicht:'Forsch76',frau:true,alter:34,groesse:1.67,gewicht:.44,haut:'#e6b99d',herkunft:[1,0,0],haar:'afro',haarlaenge:.42,haarfarbe:'#c98a3c',brauenfarbe:'#8f6028',auge:'#5b7f92',lippenfarbe:'#b8605c',teile:[TT('schnuerstiefel','#5b4433'),TT('stoffhose','#4e5348'),TT('hemdzu','#f4f2ea',{rein:true}),TT('weste','#7c7a45',{gewebe:'baumwolle'})]},o);
export const kindA=(b,o={})=>neu(b,{gesicht:'KindA76',alter:4,groesse:1.06,gewicht:.46,haut:'#eabd9f',haar:'strubbel',haarfarbe:'#b5532a',auge:'#5f8a6a',teile:[TT('socken','#f0efe8',{gewebe:'strick'}),TT('jeans','#4d6288'),TT('pullover','#2f6fc0',{gewebe:'strick'})]},o);
export const kindB=(b,o={})=>neu(b,{gesicht:'KindB76',frau:true,alter:4,groesse:1.03,gewicht:.44,haut:'#e6b89c',haar:'zoepfe',haarfarbe:'#9a6a35',auge:'#5d7f97',teile:[TT('socken','#e8d9b0',{gewebe:'strick'}),TT('jogginghose','#5a5f6e'),TT('pullover','#ef7f2a',{gewebe:'strick'})]},o);
export const uropa=(b,o={})=>hellHemd(neu(b,{gesicht:'Uropa76',alter:40,groesse:1.74,gewicht:.52,haut:'#d9a487',sommersprossen:.12,haar:'seitenscheitel',haarfarbe:'#2c1c12',brauenfarbe:'#2c1c12',brauen:12,auge:'#4a2f1a',bart:'zwirbel',bartfarbe:'#2c1c12',teile:[TT('halbschuh','#3a281c'),TT('stoffhose','#5b4a38',{gewebe:'wolle'}),TT('hemdzu','#ece0c6',{rein:true}),TT('hosentraeger','#5a2f22')]},o));
// dunkle Flecken an den Achseln weg: eingebackenen Schatten im Hemd auf fast hell setzen
const hellHemd=m=>{const q=m.teile.hemdzu,a=q.geometry,g=new T.BufferGeometry();for(const n in a.attributes)g.setAttribute(n,a.attributes[n]);const ao=a.attributes.ao.clone();for(let i=0;i<ao.count;i++)ao.setX(i,Math.max(ao.getX(i),.93));g.setAttribute('ao',ao);g.setIndex(a.index);q.geometry=g;if(q.userData.innen)q.userData.innen.geometry=g;return m};
export const baby=(b,o={})=>{const m=neu(b,{gesicht:'Emil76',alter:1,groesse:.78,gewicht:.62,haut:'#ecbda2',haar:'locken',haarlaenge:.55,haarfarbe:'#8a6238',brauenfarbe:'#8a6238',auge:'#5b3a20',teile:[TT('socken','#efe6d2'),TT('leggings','#efe6d2'),TT('pullover','#efe6d2',{gewebe:'strick'})]},o);return m};
// ---------- Schale über dem Kopf: aus wirklicher Kopfform. un(a)=Unterkante (Erhebungswinkel) je Winkel a (0 vorn), dick = Abstand
export function schale(m,{un,dick=.02,N=64,L=24,farbe,rund=4,haar=0,mat}){const R=m.gesicht.geometry.attributes.ruhe.array,F=m.form.fein,k=m._r('kopf'),e=m.form.auge.l.c,pk=[];let z0=9,z1=-9,y1=-9;for(let i=0;i<R.length/3;i++){if(R[i*3+1]<6.1)continue;const p=[F[i*3],F[i*3+1],F[i*3+2]];pk.push(p);if(R[i*3+1]>7.3){z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}y1=Math.max(y1,p[1])}
  const c=[0,lerp(e[1],y1,.30),(z0+z1)/2],Q=pk.map(p=>[p[0]-c[0],p[1]-c[1],p[2]-c[2]]),rad=[],dir=[];
  for(let j=0;j<=L;j++)for(let i=0;i<=N;i++){const a=i/N*2*PI,w=Math.min(a,2*PI-a),el=lerp(un(w),PI/2,j/L),d=[sin(a)*cos(el),sin(el),cos(a)*cos(el)];let r=.02;for(const q of Q){const x=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];if(x<=r)continue;const l=Math.hypot(...q);if(x/l>.972)r=x}dir.push(d);rad.push(r)}
  for(let w=0;w<rund;w++){const o=rad.slice(),I=(j,i)=>j*(N+1)+((i%N)+N)%N;for(let j=0;j<=L;j++)for(let i=0;i<=N;i++){let s=0,n=0;for(const [dj,di] of [[0,0],[0,1],[0,-1],[1,0],[-1,0]]){if(j+dj<0||j+dj>L)continue;s+=o[I(j+dj,i+di)];n++}rad[j*(N+1)+i]=Math.max(s/n,o[I(j,i)]-.002)}}
  const P=[],U=[],I=[],D=(n)=>typeof dick==='function'?dick(dir[n],Math.floor(n/(N+1))/L):dick;rad.forEach((r,n)=>{const rr=r+D(n);P.push(dir[n][0]*rr+c[0]-k.x,dir[n][1]*rr+c[1]-k.y,dir[n][2]*rr+c[2]-k.z);U.push((n%(N+1))/N*6,Math.floor(n/(N+1))/L*3)});for(let j=0;j<L;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,d=a+N+1;I.push(a,a+1,d,a+1,d+1,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();{const nn=g.attributes.normal;for(let j=0;j<=L;j++){const a=j*(N+1),b=a+N,v=V(nn.getX(a)+nn.getX(b),nn.getY(a)+nn.getY(b),nn.getZ(a)+nn.getZ(b)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z)}}
  const mt=mat||webStoff(farbe);mt.side=T.DoubleSide;const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;const G2=new T.Group();G2.add(q);const at=(j,i)=>V(...[0,1,2].map(x=>P[(j*(N+1)+i)*3+x]));G2.at=at;G2.N=N;G2.L=L;G2.mt=mt;G2.mitte=V(c[0]-k.x,c[1]-k.y,c[2]-k.z);G2.rand=(r,m2)=>{const l=[];for(let i=0;i<N;i++)l.push(at(0,i));const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l,true),120,r,8,true),m2||mt);t.castShadow=true;G2.add(t);return t};m.k.kopf.add(G2);G2.fertig=()=>G2.traverse(o=>o.userData.amKopf=true);return G2}
// Dino-Kapuze mit Zacken und Schwanz am Einteiler
const haarWeg=(m,h,a,e,w0,w1,zu)=>{const k=m._r('kopf'),c=h.mitte,f=v=>v.toFixed(4);patch(m.haar,'haarweg76'+a+f(c.y),`{vec3 hd=normalize(vTa-vec3(${f(c.x+k.x)},${f(c.y+k.y)},${f(c.z+k.z)}));float hw=abs(atan(hd.x,hd.z));if(asin(clamp(hd.y,-1.,1.))>mix(${f(a)},${f(e)},smoothstep(${f(w0)},${f(w1)},hw))+${f(zu)})discard;}`)};
export function dino(b,m){const h=schale(m,{un:w=>lerp(.40,-1.02,stufe(.55,1.45,w)),dick:(d,u)=>.024+.006*(1-u)+.006*clamp(-d[2]),farbe:MINT});h.rand(.0062);
  const zm=webStoff('#3f9a78');const zack=(p,n,vor,gr)=>{const g=new T.ConeGeometry(gr,gr*1.7,4,1);g.rotateY(PI/4);g.scale(.34,1,1);const q=new T.Mesh(g,zm);const y=n.clone().normalize(),x=y.clone().cross(vor).normalize(),z=x.clone().cross(y);q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));q.position.copy(p).addScaledVector(y,gr*.72);q.castShadow=true;return q};
  for(let i=0;i<5;i++){const el=lerp(1.15,2.85,i/4),d=V(0,sin(el),cos(el)),vorn=el<PI/2;// auf der Mittellinie von vorn oben nach hinten unten
    const N=h.N,L=h.L;let best=null,bd=9;for(const c of [0,N/2])for(let j=0;j<=L;j++){const p=h.at(j,c),q=p.clone().sub(h.mitte).normalize().distanceTo(d);if(q<bd){bd=q;best=p}}const nn=best.clone().sub(h.mitte).normalize();h.add(zack(best,nn,V(0,-cos(el),sin(el)).negate(),.024*(1-.10*abs(i-1.5))))}
  h.fertig();m.kapuze=h;haarWeg(m,h,.40,-1.02,.55,1.45,.03);
  // Schwanz am Rücken
  const f=m.ur[KI('huefte')],s=new T.Group(),c=new T.CatmullRomCurve3([V(0,.02,-.05),V(0,-.05,-.13),V(0,-.11,-.20),V(0,-.12,-.27)]),g=new T.TubeGeometry(c,24,1,16),p=g.attributes.position;for(let i=0;i<=24;i++){const u=i/24,z=c.getPointAt(u),r=lerp(.052,.006,u);for(let k=0;k<=16;k++){const j=i*17+k;const v=V().fromBufferAttribute(p,j).sub(z).multiplyScalar(r).add(z);p.setXYZ(j,v.x,v.y,v.z)}}g.computeVertexNormals();const t=new T.Mesh(g,webStoff(MINT));t.castShadow=true;s.add(t);m.k.huefte.add(s);
  return m}
// Zipfelmütze: enge Kappe über den Locken, Zipfel als Schlauch, Bommel. setze(ziel|null): Bommel hängt bzw. liegt an einem Weltpunkt
export function zipfel(b,m){const mt=webStoff('#f1ede4');const s=schale(m,{un:w=>lerp(.62,.24,stufe(.5,2.2,w)),dick:(d,u)=>lerp(.052,.034,u),mat:mt});s.rand(.0115,webStoff('#b8323a'));s.fertig();haarWeg(m,s,.62,.24,.5,2.2,.02);
  const NS=26,NR=18,g=new T.BufferGeometry(),P=new Float32Array((NS+1)*(NR+1)*3),U=[],I=[];for(let i=0;i<=NS;i++)for(let k=0;k<=NR;k++)U.push(k/NR*3,i/NS*4);for(let i=0;i<NS;i++)for(let k=0;k<NR;k++){const a=i*(NR+1)+k,d=a+NR+1;I.push(a,d,a+1,a+1,d,d+1)}const at=new T.BufferAttribute(P,3);g.setAttribute('position',at);g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;b.s.add(q);
  // Bommel aus kurzen Fäden
  const bo=new T.Group(),kg=new T.SphereGeometry(.030,24,18);bo.add(new T.Mesh(kg,new T.MeshStandardMaterial({color:'#a52c34',roughness:1})));{const Pp=[],Nn=[],Ix=[],C=[];const n=1500;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,w=i*2.399963,r=Math.sqrt(1-y*y),d=V(cos(w)*r,y,sin(w)*r);d.x+=(zufall(i,1)-.5)*.3;d.y+=(zufall(i,2)-.5)*.3;d.z+=(zufall(i,3)-.5)*.3;d.normalize();const se=V(0,1,.3).cross(d).normalize().applyAxisAngle(d,zufall(i,4)*6),o=Pp.length/3,l=.040+.004*zufall(i,5);for(const [a,e] of [[.024,.0016],[l,.0022]])for(const v of [-1,1]){Pp.push(d.x*a+se.x*e*v,d.y*a+se.y*e*v,d.z*a+se.z*e*v);Nn.push(d.x,d.y,d.z);const c=a<.03?.45:.85+.3*zufall(i,6);C.push(c,c,c)}Ix.push(o,o+1,o+2,o+1,o+3,o+2)}const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(Pp,3));f.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));f.setAttribute('color',new T.Float32BufferAttribute(C,3));f.setIndex(Ix);const z=new T.Mesh(f,new T.MeshStandardMaterial({color:'#c2363e',vertexColors:true,roughness:1,side:T.DoubleSide}));z.castShadow=true;bo.add(z)}b.s.add(bo);
  const setze=(ziel,t=0,seite=1)=>{m.k.kopf.updateMatrixWorld(true);const lo=p=>m.k.kopf.localToWorld(p),o=s.at(s.L,0),A=lo(o.clone().add(V(0,-.030,0))),B=lo(o.clone().add(V(0,.050,-.012))),Z=ziel||lo(V(seite*.155,.020+.004*sin(t*2.3),.045)),C=lo(o.clone().add(V(seite*.075,.085,.0))),D=Z.clone().add(V(0,ziel?.12:.10,ziel?-.05:0));const c=new T.CatmullRomCurve3([A,B,C,D,Z],false,'centripetal');const auf=V(0,1,0).applyQuaternion(m.k.kopf.getWorldQuaternion(new T.Quaternion()));let n=V(0,0,1);
    for(let i=0;i<=NS;i++){const u=i/NS,p=c.getPointAt(u),t0=c.getTangentAt(u);n.addScaledVector(t0,-n.dot(t0)).normalize();const e=t0.clone().cross(n),r=lerp(.060,.010,Math.pow(u,.62))*(1+.06*sin(u*22));for(let k=0;k<=NR;k++){const a=k/NR*2*PI,j=(i*(NR+1)+k)*3;P[j]=p.x+(n.x*cos(a)+e.x*sin(a))*r;P[j+1]=p.y+(n.y*cos(a)+e.y*sin(a))*r;P[j+2]=p.z+(n.z*cos(a)+e.z*sin(a))*r}}at.needsUpdate=true;g.computeVertexNormals();bo.position.copy(Z)};
  return{setze,bo}}
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'76',{r,rot:.08,blinz:.6,unruhe:.22,...o});
R('ernst',{browDown:.36,browOuterUp:.24,mouthPress:.34,mouthShrugLower:.28,eyeSquint:.08},{rot:.03,blinz:.3,unruhe:.05});
R('spitz',{mouthPucker:.95,mouthFunnel:.12,browInnerUp:.55,browOuterUp:.62,eyeBlink:.42,cheekSquint:.12},{rot:.10,blinz:.2,unruhe:.04});
R('selig',{mouthPucker:.80,browInnerUp:.70,browOuterUp:.45,eyeBlink:.80,cheekSquint:.25},{rot:.18,blinz:0,unruhe:.03});
R('staunt',{browInnerUp:.60,browOuterUp:.80,eyeWide:.35,jawOpen:.34,mouthFunnel:.14},{blinz:.15,unruhe:.05});
R('starr',{browInnerUp:.42,browOuterUp:.60,eyeWide:.42,mouthPress:.12,jawOpen:.05},{rot:0,blinz:.1,unruhe:.03});
R('roll',{browOuterUp:.55,browInnerUp:.25,mouthPress:.30,mouthLeft:.22,eyeBlink:.12},{rot:0,blinz:0,unruhe:.03});
R('hae',{browOuterUpRight:1.0,browInnerUp:.15,browDownLeft:.55,mouthLeft:.20,noseSneerLeft:.34,mouthUpperUpLeft:.16,mouthPress:.10,jawOpen:.05,eyeSquintLeft:.25},{rot:0,blinz:.25,unruhe:.05});
R('zunge',{tongueOut:.62,jawOpen:.16,browDown:.30,browInnerUp:.22,mouthSmile:.18,eyeSquint:.12},{rot:.08,blinz:.3,unruhe:.05});
R('kitzelt',{noseSneer:.75,eyeBlink:.95,browInnerUp:.60,mouthPucker:.30,mouthPress:.20,cheekSquint:.50},{rot:.12,blinz:0});
R('wuerde',{browOuterUp:.55,browInnerUp:.12,mouthPucker:.55,mouthPress:.16,eyeBlink:.24},{rot:.06,blinz:.3});
R('lacht',{mouthSmile:.95,jawOpen:.40,cheekSquint:.58,eyeSquint:.36,browInnerUp:.25,browOuterUp:.35,mouthUpperUp:.40},{rot:.16,blinz:.3});
R('groelt',{mouthSmile:1.0,jawOpen:.72,cheekSquint:.80,eyeBlink:.72,browInnerUp:.45,browOuterUp:.30,mouthUpperUp:.50},{rot:.30,blinz:0});
R('grins',{mouthSmile:.86,cheekSquint:.42,eyeSquint:.18,browOuterUpRight:.75,browOuterUpLeft:.25,mouthUpperUp:.30,jawOpen:.06},{rot:.10,blinz:.4});
R('froh',{mouthSmile:.62,browOuterUp:.26,browInnerUp:.16,cheekSquint:.30,eyeSquint:.08},{rot:.10});
R('stur',{browDown:.62,mouthPress:.42,mouthShrugLower:.48,eyeWide:.10,noseSneer:.12},{rot:.06,blinz:.1,unruhe:.03});
R('zuck',{eyeBlink:1,browDown:.55,noseSneer:.60,cheekSquint:.75,mouthStretch:.55,jawOpen:.08},{blinz:0,unruhe:0});
R('lippe',{browInnerUp:.85,mouthShrugLower:.75,mouthFrown:.42,mouthPucker:.12,eyeWide:.08},{rot:.12,blinz:.6,unruhe:.05});
R('schleich',{browOuterUp:.45,browInnerUp:.25,mouthPucker:.30,mouthPress:.25,eyeWide:.22},{rot:0,blinz:.3});
R('aua',{eyeBlink:.94,browInnerUp:.75,browDown:.35,cheekSquint:.80,noseSneer:.45,cheekPuff:.75,mouthPress:.55},{rot:.35,blinz:0});
R('zoeger',{browInnerUp:.80,browOuterUp:.25,mouthPress:.42,mouthStretch:.22,eyeWide:.22},{rot:.04,blinz:.35,unruhe:.05});
R('zwinker',{eyeBlinkLeft:1,eyeSquintLeft:.6,browDownLeft:.55,browOuterUpRight:.6,mouthStretch:.40,mouthPress:.30,mouthSmileLeft:.2},{rot:.05,blinz:0,unruhe:.03});
R('donner',{eyeBlink:.92,browInnerUp:.70,browDown:.30,noseSneer:.40,mouthStretch:.75,jawOpen:.12,mouthLowerDown:.40,cheekSquint:.55},{rot:.05,blinz:0,unruhe:.03});
R('lausch',{browInnerUp:.75,browOuterUp:.70,eyeWide:.42,mouthPress:.30,mouthPucker:.12},{rot:.05,blinz:0,unruhe:.05});
R('erwischt',{browInnerUp:.80,browOuterUp:.72,eyeWide:.62,mouthStretch:.50,jawOpen:.12,mouthPress:.05},{rot:.10,blinz:0,unruhe:.03});
R('unschuld',{browInnerUp:.85,browOuterUp:.55,eyeWide:.15,mouthSmile:.40,mouthPress:.42,mouthStretch:.20},{rot:.45,blinz:1});
R('scham',{browInnerUp:.95,browOuterUp:.20,eyeBlink:.22,mouthPress:.40,mouthStretch:.30,cheekSquint:.30},{rot:1.0,blinz:.6});
R('schlaf',{eyeBlink:.93,browOuterUp:.38,browInnerUp:.30,mouthFrown:.10,jawOpen:.05},{blinz:0,unruhe:.03});
R('strahl',{mouthSmile:.88,jawOpen:.18,cheekSquint:.46,eyeSquint:.16,browInnerUp:.32,browOuterUp:.42,mouthUpperUp:.26},{rot:.12,blinz:.4});
R('friert',{browInnerUp:.55,browOuterUp:.60,eyeWide:.30,mouthSmile:.30,mouthPress:.12,jawOpen:.06},{rot:.05,blinz:.15,unruhe:.03});
R('ratlos',{browInnerUp:.70,browOuterUp:.55,mouthPress:.42,mouthShrugLower:.55,mouthFrown:.18},{rot:.05,blinz:.6});
R('kaut',{cheekPuff:.42,mouthSmile:.42,mouthPress:.25,cheekSquint:.32,eyeSquint:.18,browOuterUp:.25},{rot:.12,blinz:.5});
R('denkt',{browOuterUpLeft:.72,browDownRight:.34,mouthLeft:.25,mouthPucker:.24,mouthPress:.14,eyeSquint:.12},{rot:.04,blinz:.5,unruhe:.06});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
