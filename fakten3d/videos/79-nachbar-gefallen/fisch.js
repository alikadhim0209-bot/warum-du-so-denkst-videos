// Der Riesenfisch: geschnitzter, lackierter Wels aus Holz auf hellem Sockel mit zwei Griffstangen. Kopf +x, Zeichen und Bruchseite +z, Ursprung Boden Mitte
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';import {netz,smin,smax,ellipsoid,kapsel,rausch,faerben} from 'sdf';
import {marke} from '../../engine/marke.js';
const {PI,sin,cos,abs,min,max,exp,hypot,atan2}=Math;
export const SH=.15,SL=1.12,ST=.36,GX=.655,GY=.115;// Sockelhöhe, Länge, Tiefe, Griffstange x,y
const FY=.40;// Achshöhe des Körpers
// Hohlmeisel-Kerben: versetzte flache Mulden, folgen der Körperachse
const kerbe=(x,y,z)=>{const a=atan2(z,y-FY)/.23,u=x/.058;let m=9;const i=Math.floor(u),j=Math.floor(a);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const h=zufall((i+p)*37+(j+q)*113,7),g=zufall((i+p)*71+(j+q)*29,3);const d=hypot(u-(i+p+.5+(h-.5)*.7),(a-(j+q+.5+(g-.5)*.7))*.85);m=min(m,d)}return m};
const form=(x,y,z)=>{const az=abs(z);let d=ellipsoid(x,y,z,[.12,FY,0],[.60,.215,.205]);
  d=smin(d,ellipsoid(x,y,z,[.50,FY-.015,0],[.275,.180,.235]),.10);
  d=smin(d,kapsel(x,y,z,[-.10,FY+.01,0],[-.60,FY+.085,0],.150,.050),.12);
  // breite Schnauze, Stirnbuckel
  d=smin(d,ellipsoid(x,y,z,[.665,FY-.050,0],[.110,.085,.185]),.06);
  d=smin(d,ellipsoid(x,y,az,[.555,FY+.110,.115],[.080,.060,.058]),.05);
  // Mund: Furche mit weichen Lippen, lächelt
  const my=FY-.075+.62*z*z*(az<.2?1:1),r=hypot(x-.50,z);if(x>.52){const q=hypot((y-my)*1.0,max(0,.15-r));d=smin(d,q-.030+max(0,az-.19)*.5+max(0,.20-r)*3,.03);d=smax(d,-(hypot(y-my,max(0,.20-r))-.0095),.012)}
  // Rückenflosse, Schwanzflosse, Afterflosse
  const flos=(cx,cy,rx,ry,rz,k)=>{const c=cos(k),s=sin(k),u=(x-cx)*c+(y-cy)*s,w=-(x-cx)*s+(y-cy)*c;return ellipsoid(u,w,z,[0,0,0],[rx,ry,rz])+.0035*sin(u*110+w*22)};
  d=smin(d,flos(.13,FY+.215,.105,.115,.020,.5),.03);d=smin(d,flos(-.70,FY+.195,.115,.060,.019,-.95),.03);d=smin(d,flos(-.70,FY-.015,.105,.055,.019,.85),.03);d=smin(d,flos(-.22,FY-.135,.19,.060,.017,.18),.03);
  // Brustflossen seitlich, leicht nach hinten und unten
  {const u=(x-(.30-(az-.2)*.42)),w=y-(FY-.105-(az-.2)*.16);d=smin(d,ellipsoid(u,w,az,[0,0,.315],[.078,.0165,.165])+.003*sin(u*120),.028)}
  return d};
const G_=()=>{const f=(x,y,z)=>{let d=form(x,y,z);if(d<.02&&d>-.02){const m=kerbe(x,y,z);d+=.0068*(1-min(1,m*m*2.1))}return d};
  const g=netz(f,[[-.86,.12,-.52],[.80,.78,.52]],.0082);
  const blau=new T.Color('#1a63c8'),dunkel=new T.Color('#123f93'),bauch=new T.Color('#f1dfb6'),holz=new T.Color('#c08d4e'),rosa=new T.Color('#e0826a'),c=new T.Color();
  return faerben(g,(x,y,z,nx,ny)=>{const k=kerbe(x,y,z),az=abs(z),h=y-FY;const be=stufe(-.055,-.115,h+.02*sin(x*23)-.10*stufe(.45,.7,x)*0)*stufe(.62,.40,az*1.2+.0);c.copy(blau).lerp(dunkel,stufe(.05,.24,h)*.75);const fl=az>.23||h>.20||x<-.60||(x<-.05&&h<-.13);if(!fl)c.lerp(bauch,be);else c.lerp(dunkel,.25);
    if(x>.55&&abs(h-(-.075+.62*z*z))<.032)c.lerp(rosa,.75);
    // Grate abgegriffen: Holz scheint durch
    const gr=stufe(.62,.86,k)*(.25+.45*rausch(x*30,y*30,z*30));c.lerp(holz,clamp(gr*.85));c.multiplyScalar(.93+.12*rausch(x*9,y*60,z*60));return c})};
let FG=null,BG=null;
// Lack über Holz: feine Maserung längs, Klarlack mit Unruhe, nicht spiegelglatt
let FM=null;const lackMat=()=>{if(FM)return FM.clone?mk():0;return mk()};
const mk=()=>{const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.52,clearcoat:.55,clearcoatRoughness:.24});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vFi;\n'+s.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vFi=position;');s.fragmentShader=`varying vec3 vFi;float hf(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define HH(q) fract(sin(dot(q,vec3(12.98,78.2,37.7)))*43758.5)
return mix(mix(mix(HH(i),HH(i+vec3(1,0,0)),f.x),mix(HH(i+vec3(0,1,0)),HH(i+vec3(1,1,0)),f.x),f.y),mix(mix(HH(i+vec3(0,0,1)),HH(i+vec3(1,0,1)),f.x),mix(HH(i+vec3(0,1,1)),HH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float r=length(vec2(vFi.y-.33,vFi.z*1.1))+.03*hf(vFi*vec3(3.,6.,6.));float g=.5+.5*sin(r*330.+3.*hf(vFi*vec3(5.,20.,20.)));float fa=hf(vFi*vec3(22.,340.,340.));diffuseColor.rgb*=.86+.16*g+.16*(fa-.5);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.22*(hf(vFi*vec3(14.,60.,60.))-.5),.2,1.);')};m.customProgramCacheKey=()=>'fisch79';return m};
// Bartfaden als Bezier: Wurzel an der Oberlippe, hängt wie ein Walrossbart außen herab. s = Seite
export const WURZ=s=>V(.700,FY-.030,s*.095);
const BK=s=>{const w=WURZ(s);return[w,w.clone().add(V(.045,.022,s*.055)),w.clone().add(V(.055,-.020,s*.150)),w.clone().add(V(.030,-.135,s*.215)),w.clone().add(V(.012,-.235,s*.255)),w.clone().add(V(.040,-.300,s*.315))]};
const BRU=.155;// Bruchstelle (Anteil der Länge)
const rad=u=>lerp(.0270,.0075,Math.pow(u,.62))*(1-.35*exp(-u*30));
const barGeo=(s,u0,u1,mitte)=>{const c=new T.CatmullRomCurve3(BK(s),false,'centripetal'),n=70,k=14,P=[],I=[],C=[];const h=new T.Color('#b98a44'),d=new T.Color('#8a6028'),q=new T.Color();for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),p=c.getPointAt(u),t=c.getTangentAt(u),a=V(0,0,1).cross(t).normalize(),b2=t.clone().cross(a);for(let j=0;j<=k;j++){const w=j/k*2*PI,r=rad(u)*(1+.055*sin(j%2*PI+i*.9)+.05*sin(w*4+u*30));P.push(p.x+(a.x*cos(w)+b2.x*sin(w))*r-mitte.x,p.y+(a.y*cos(w)+b2.y*sin(w))*r-mitte.y,p.z+(a.z*cos(w)+b2.z*sin(w))*r-mitte.z);q.copy(h).lerp(d,.5+.5*sin(w*5+u*9)*.8).multiplyScalar(.9+.2*zufall(j%k,5));C.push(q.r,q.g,q.b)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;I.push(a,a+1,b+1,a,b+1,b)}
  // Bruchflächen: helles, gezacktes Holz
  for(const [i,o] of [[0,-1],[n,1]]){const u=lerp(u0,u1,i/n);if(u<.01)continue;const p=c.getPointAt(u),t=c.getTangentAt(u).multiplyScalar(o),v=P.length/3;const z=new T.Color('#f0d8a4');P.push(p.x+t.x*.006-mitte.x,p.y+t.y*.006-mitte.y,p.z+t.z*.006-mitte.z);C.push(z.r,z.g,z.b);for(let j=0;j<=k;j++){const w=(i*(k+1)+j)*3,e=u>.95?0:.007*zufall(j%k,o+4);P.push(P[w]+t.x*e,P[w+1]+t.y*e,P[w+2]+t.z*e);C.push(z.r,z.g,z.b)}for(let j=0;j<k;j++)o>0?I.push(v,v+1+j,v+2+j):I.push(v,v+2+j,v+1+j)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};
const holzMat=()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,clearcoat:.22,clearcoatRoughness:.45});
export const GELB='#f7c81a';
export const bandMat=()=>new T.MeshPhysicalMaterial({color:GELB,roughness:.48,clearcoat:.12,clearcoatRoughness:.5,side:T.DoubleSide});
export function fisch(b,{zeichen=true,eltern,griffe=true,bart='ganz'}={}){const G=new T.Group();(eltern||b.s).add(G);
  FG??=G_();const k=new T.Mesh(FG,mk());k.castShadow=k.receiveShadow=true;G.add(k);G.koerper=k;
  // Glasaugen mit Holzlid
  const lid=new T.MeshPhysicalMaterial({color:'#174e9e',roughness:.5,clearcoat:.5,clearcoatRoughness:.25});
  for(const s of [-1,1]){const A=new T.Group();A.position.set(.575,FY+.128,s*.142);A.rotation.set(-s*.10,s*-.62+(s<0?0:0),0);A.rotation.y=s>0?.62-0:PI-.62;A.rotation.set(0,0,0);const n=V(.62,.30,s*.74).normalize();A.quaternion.setFromUnitVectors(V(0,0,1),n);G.add(A);const e=new T.Mesh(new T.SphereGeometry(.052,32,24),new T.MeshPhysicalMaterial({color:'#fbf6e6',roughness:.12,clearcoat:1,clearcoatRoughness:.04}));e.castShadow=e.receiveShadow=true;const iris=new T.Mesh(new T.SphereGeometry(.0526,32,20,0,2*PI,0,.62),new T.MeshPhysicalMaterial({color:'#c98a28',roughness:.15,clearcoat:1,clearcoatRoughness:.04})),pu=new T.Mesh(new T.SphereGeometry(.0531,28,18,0,2*PI,0,.36),new T.MeshPhysicalMaterial({color:'#0d0c10',roughness:.08,clearcoat:1}));iris.rotation.x=pu.rotation.x=PI/2;A.add(e,iris,pu);const r=new T.Mesh(new T.TorusGeometry(.050,.0125,12,40),lid);r.position.z=.010;r.scale.set(1.04,1.0,1);r.castShadow=true;A.add(r)}
  // Bärte: fern (−z) ganz, nah (+z) Stumpf + Faden
  const hm=holzMat();const N0=V();const fern=new T.Mesh(barGeo(-1,0,1,N0),hm);G.add(fern);const st=new T.Mesh(barGeo(1,0,BRU,N0),hm);G.add(st);
  const c=new T.CatmullRomCurve3(BK(1),false,'centripetal'),BP=c.getPointAt(BRU),BT=c.getTangentAt(BRU);const F=new T.Group();F.position.copy(BP);G.add(F);const fa=new T.Mesh(barGeo(1,BRU,1,BP),hm);F.add(fa);for(const o of [fern,st,fa])o.castShadow=o.receiveShadow=true;G.faden=F;G.bruch=BP;G.bruchT=BT;G.curve=c;G.fadenMitte=()=>F.localToWorld(c.getPointAt(.62).sub(BP));
  // Klebestreifen: schief um die Bruchstelle, eine Ecke steht ab. setzeEcke(u): 0 fest, 1 löst sich
  const QF=new T.Quaternion().setFromEuler(new T.Euler(.05,.03,-.09)),LG=c.getLength();const K=new T.Group();K.position.copy(BP);G.add(K);const kg=new T.BufferGeometry(),n=56,m=8,br=.052,P=new Float32Array((n+1)*(m+1)*3),I=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,d=a+m+1;I.push(a,a+1,d+1,a,d+1,d)}const at=new T.BufferAttribute(P,3);kg.setAttribute('position',at);kg.setIndex(I);const km=new T.Mesh(kg,bandMat());km.castShadow=km.receiveShadow=true;K.add(km);
  // Band folgt der gekrümmten Bartachse; Anfang hinten, Ende vorn oben steht ab
  const BU=[];{const A0=V(.72,.10,.68);for(let k=0;k<=60;k++){const u=lerp(.03,.34,k/60),p=c.getPointAt(u).sub(BP),t=c.getTangentAt(u);if(u>BRU){p.applyQuaternion(QF);t.applyQuaternion(QF)}const a=A0.clone().addScaledVector(t,-A0.dot(t)).normalize();BU.push([u,p,t,a,a.clone().cross(t).multiplyScalar(-1),rad(u)])}}
  const bu=u=>{const k=clamp((u-.03)/.31)*60,i=Math.min(59,Math.floor(k)),q=k-i,A=BU[i],B=BU[i+1];return[A[1].clone().lerp(B[1],q),A[3].clone().lerp(B[3],q).normalize(),A[4].clone().lerp(B[4],q).normalize(),lerp(A[5],B[5],q)]};
  G.ecke=(u=0,zup=0)=>{for(let i=0;i<=n;i++){const v=i/n,w=lerp(-4.0,.42,v);for(let j=0;j<=m;j++){const h=(j/m-.5)*br+.0085*Math.sin(w*1.0+.9)+.004,[p,a,e,r0]=bu(BRU+h/LG);const lo=stufe(.70,1,v+.14*(j/m-.5))*(.16+.84*u),r=r0*1.06+.0022+.0010*(v)+.0006*sin(w*7+j),ab=lo*lo*(.034+.003*sin(zup));const ww=w-lo*.55*u,k_=(i*(m+1)+j)*3;const x=a.clone().multiplyScalar(cos(ww)*(r+ab)).addScaledVector(e,sin(ww)*(r+ab*1.1)).add(p);P[k_]=x.x;P[k_+1]=x.y;P[k_+2]=x.z}}at.needsUpdate=true;kg.computeVertexNormals()};
  G.band=K;G.ecke(0);G.eckP=()=>{const i=(n*(m+1)+m)*3;return K.localToWorld(V(P[i],P[i+1],P[i+2]))};
  G.setBart=a=>{F.position.copy(BP);F.quaternion.identity();if(a==='klebe'){F.quaternion.copy(QF)}K.visible=a==='klebe'};G.setBart(bart);
  // Sockel
  W.requisit(B=>{const h='holz:#dcb47c',d='holz:#c79a60';B.q(SL,SH,ST,h,[0,0,0],null,{r:.012});B.q(SL+.05,.026,ST+.05,d,[0,0,0],null,{r:.008});for(const x of [-.27,.27])B.zyl(.045,.13,d,[x,SH-.005,0],null,{oben:.040});if(griffe)for(const s of [-1,1]){for(const z of [-.13,.13]){B.q(.13,.040,.034,d,[s*(SL/2+.050),GY-.020,z],null,{r:.010})}B.zyl(.0165,.36,'holz:#a8713a',[s*GX,GY,0],[PI/2,0,0],{mitte:true,seg:20})}})(b,{eltern:G});
  G.griff=(s,z=0)=>G.localToWorld(V(s*GX,GY,z));
  if(zeichen)G.zeichen=marke('die-psyche',{breite:.52,stil:'geschnitzt',farbe:'#3a200e',pos:[0,SH/2+.012,ST/2+.0012],eltern:G});
  // Glitzer: matte bunte Punkte auf dem Rücken
  G.glitzer=(an=1)=>{if(!G._gl){const p=FG.attributes.position,no=FG.attributes.normal,q=[],nq=1500;for(let i=0;q.length<nq&&i<nq*14;i++){const v=Math.floor(zufall(i,61)*p.count);if(no.getY(v)<.05+.6*zufall(i,62))continue;q.push(v)}const g=new T.CircleGeometry(.0052,6),M=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide}),q.length),o=new T.Object3D(),F=['#f2545b','#ffd23f','#3fc1a5','#8d6be0','#ff8f3f','#f5f1e6'].map(x=>new T.Color(x));q.forEach((v,i)=>{o.position.set(p.getX(v),p.getY(v),p.getZ(v)).add(V(no.getX(v),no.getY(v),no.getZ(v)).multiplyScalar(.0016));o.quaternion.setFromUnitVectors(V(0,0,1),V(no.getX(v)+.5*(zufall(i,63)-.5),no.getY(v),no.getZ(v)+.5*(zufall(i,64)-.5)).normalize());o.scale.setScalar(.6+.7*zufall(i,65));o.updateMatrix();M.setMatrixAt(i,o.matrix);M.setColorAt(i,F[i%6])});M.receiveShadow=true;G.add(M);G._gl=M;M.userData.n=q.length}G._gl.count=Math.round(G._gl.userData.n*clamp(an));return G._gl};
  return G}
