// Fuß (Sohle zu +z, Zehen nach oben, 1 Einheit = 10 cm), Gehirn mit Kleinhirn, Roboterarm
import {T,V,stufe,clamp,lerp} from 'fakten3d';
import {hautMat} from 'mensch';
import {netz,smin,smax,kugel,ellipsoid,kapsel,rausch,faerben} from 'sdf';
const G=(x,b)=>Math.exp(-(x*x)/(b*b));
const cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
// rechter Fuß: große Zehe +x
const ZEH=[[.315,1.90,.36,2.40,.148,.158],[.085,1.93,.115,2.40,.09,.105],[-.085,1.87,-.075,2.29,.084,.096],[-.235,1.78,-.245,2.14,.078,.088],[-.365,1.66,-.40,1.96,.072,.08]];
export function fussSdf(x,y,z){
  let d=ellipsoid(x,y,z,[0,.36,-.34],[.345,.42,.36]);
  d=smin(d,kapsel(x,y,z,[-.13,.6,-.34],[-.15,1.4,-.30],.27,.27),.22);
  d=smin(d,ellipsoid(x,y,z,[.19,1.66,-.25],[.27,.31,.24]),.2);d=smin(d,ellipsoid(x,y,z,[-.2,1.52,-.25],[.265,.36,.23]),.16);
  d=smin(d,kapsel(x,y,z,[.02,.55,-.72],[.07,1.65,-.36],.34,.21),.2);
  d=smin(d,kapsel(x,y,z,[0,.42,-.8],[0,.62,-3.6],.31,.46),.25);d=smin(d,kugel(Math.abs(x),y,z,[.30,.52,-.82],.11),.12);
  let Z=9;ZEH.forEach(([x0,y0,x1,y1,r0,r1],i)=>{let q=kapsel(x,y,z,[x0,y0-.12,-.24],[x1,y1-r1,-.17],r0*.98,r1*.80);q=smin(q,ellipsoid(x,y,z,[x1,y1-r1*1.15,-.115],[r1*.95,r1*1.3,r1*.92]),.09);q+=.006*G(y-(y1-r1*2.5),.014)*stufe(-.3,-.05,z);Z=Math.min(Z,q)});
  d=smin(d,Z,.075);
  if(z>-.45){d+=.007*(G(y-1.12-.25*x*x+.05*x,.012)+.8*G(y-1.0-.2*x+.2*x*x,.011)+.7*G(y-.86-.1*x,.011)+.6*G(y-1.24+.1*x,.012))*stufe(-.42,.1,x)*stufe(.4,.2,x);d+=.007*G(x-.1-.1*(y-1.3),.014)*stufe(.8,1.0,y)*stufe(1.6,1.4,y)}
  return d}
export const sohleZ=(x,y)=>{let z=.35;for(let i=0;i<60;i++){const d=fussSdf(x,y,z);if(d<.0006)break;z-=d*.8}return z};
function fussGeo(){return merk('fuss',()=>{const g=netz(fussSdf,[[-.62,-.12,-3.4],[.62,2.6,.12]],.0145),P=g.attributes.position,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const D=ZEH.map(([x0,y0,x1,y1,r0])=>kapsel(x,y,z,[x0,y0,-.24],[x1,y1,-.17],r0));const mi=Math.min(...D);let su=0;const C=D.map(d=>{const c=Math.max(0,1-(d-mi)/.045)**2;su+=c;return c});let W=[[0,0]];C.forEach((c,k)=>{if(!c)return;const [,y0,,y1]=ZEH[k],t=stufe(y0-.10,y0+.13,y)*(y>1.5?1:0);W[0][1]+=c/su*(1-t);W.push([k+1,c/su*t])});W.sort((a,b)=>b[1]-a[1]);W=W.slice(0,4);const s=W.reduce((a,w)=>a+w[1],0);W.forEach(([k,c],j)=>{si[i*4+j]=k;sw[i*4+j]=c/s})}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  faerben(g,(x,y,z)=>{let ro=0;const v=stufe(-.45,-.1,z);ro=Math.max(ro,v*G(Math.hypot(x,y-.32)*.9,.3),v*.95*G(Math.hypot(x-.2,y-1.66),.24),v*.8*G(Math.hypot(x+.2,y-1.5),.26));for(const [,,x1,y1,,r] of ZEH)ro=Math.max(ro,v*G(Math.hypot(x-x1,y-y1+r),r*1.0));const f=.03*rausch(x*8,y*8,z*8);return[1+f,1-.2*ro+f*.6,1-.23*ro+f*.5]});return v2Haut(g)})}
// Engine v2: Hautmaterial liest Ruhelage (dm), Rötung und Verschattung aus eigenen Attributen
function v2Haut(g){const P=g.attributes.position,n=P.count,C=g.attributes.color,R=new Float32Array(n*3),A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),v=stufe(-.45,-.1,z);R.set([x,y-14,z],i*3);const falz=v*Math.max(G(y-1.12-.25*x*x+.05*x,.016),.8*G(y-1.0-.2*x+.2*x*x,.015),.7*G(y-.86-.1*x,.015))*stufe(-.42,.1,x)*stufe(.4,.2,x);A.set([0,0,0,clamp((1-C.getY(i)/C.getX(i))*4.2+.10)],i*4);B.set([0,0,0,1-.35*falz],i*4)}
  g.setAttribute('ruhe',new T.BufferAttribute(R,3));g.setAttribute('maskeA',new T.BufferAttribute(A,4));g.setAttribute('maskeB',new T.BufferAttribute(B,4));return g}
export class Fuss extends T.Group{constructor(farbe='#dcb098'){super();const w=new T.Bone();this.add(w);this.z=[];for(const [x,y] of ZEH){const b=new T.Bone();b.position.set(x,y,-.24);w.add(b);this.z.push(b)}this.updateMatrixWorld(true);const m=new T.SkinnedMesh(fussGeo(),hautMat(farbe,{rot:1.2,poren:1.2}));m.bind(new T.Skeleton([w,...this.z]),new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.add(m);this.haut=m}
  // Krümmung je Zehe (+ = zur Sohle), Spreizung
  zehen(fn,sp=0){this.z.forEach((b,i)=>b.rotation.set(typeof fn==='function'?fn(i):fn,0,-(1.6-i)*sp*.5));return this}}
// ---- Gehirn: Einheit ~ 1 = halbe Länge; Stirn +z, oben +y
const rille=(x,y,z)=>{const a=x*2.1+1.3*rausch(x*1.7,y*1.7,z*1.7+4),b=y*2.1+1.3*rausch(x*1.7+7,y*1.7,z*1.7),c=z*2.1+1.3*rausch(x*1.7,y*1.7+9,z*1.7);const n=rausch(a*2.3,b*2.3,c*2.3);return G(n,.15)};
export const grossSdf=(x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(a,y,z,[.31,.12,0],[.46,.60,.98]);d=smin(d,ellipsoid(a,y,z,[.44,-.22,.22],[.27,.27,.55]),.12);d=smax(d,-(y+.34+.10*z),.12);d=smax(d,.015-a+.02*stufe(.5,-.2,y),.05);if(d<.2){d+=.05*rille(x+ (x>0?3:0),y,z)-.012;d+=.05*G(y+.02-.35*(z-.1),.03)*stufe(.35,.5,a)*stufe(-.3,-.05,z)*stufe(.75,.55,z)}return d*.8};
export const kleinSdf=(x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(a,y,z,[.22,-.50,-.56],[.34,.25,.34]);d=smin(d,ellipsoid(x,y,z,[0,-.50,-.62],[.13,.2,.27]),.05);d+=.05*G(a-.05*(1),.03)*stufe(-.5,-.75,z);const r=Math.hypot(y+.36,z+.25);d+=.018*(.5+.5*Math.sin((r*9+.4*rausch(x*3,y*3,z*3))*8.5));return d*.8};
const stammSdf=(x,y,z)=>smin(kapsel(x,y,z,[0,-.30,-.16],[0,-.95,-.36],.14,.10),ellipsoid(x,y,z,[0,-.50,-.15],[.17,.17,.16]),.08);
const feucht=(f,x={})=>new T.MeshPhysicalMaterial({color:f,roughness:.42,clearcoat:.85,clearcoatRoughness:.22,vertexColors:true,sheen:.3,sheenColor:new T.Color('#ff9a8a'),sheenRoughness:.5,...x});
export function gehirn(b,{eltern=null,klein='#ff8a1c'}={}){const g=new T.Group();const mk=(k,f,box,s,m)=>{const q=new T.Mesh(merk(k,()=>faerben(netz(f,box,s),(x,y,z)=>{if(k==='gross'){const q=rille(x+(x>0?3:0),y,z),n=rausch(x*5,y*5,z*5)*.05,ad=G(rausch(x*3.1+5,y*3.1,z*3.1),.022)*(1-q)*.55;return[1-.42*q+n-ad*.35,1-.62*q+n-ad*.75,1-.60*q+n-ad*.70]}if(k==='klein'){const u=Math.hypot(y+.36,z+.25),q=.5+.5*Math.sin((u*9+.4*rausch(x*3,y*3,z*3))*8.5);return[1-.30*q,1-.42*q,1-.42*q]}return[1,1,1]})),m);q.castShadow=q.receiveShadow=true;g.add(q);return q};
  g.gross=mk('gross',grossSdf,[[-.85,-.6,-1.1],[.85,.82,1.1]],.019,feucht('#d9a79c'));g.klein=mk('klein',kleinSdf,[[-.65,-.85,-1.0],[.65,-.15,-.15]],.013,feucht(klein,{emissive:klein,emissiveIntensity:.25}));g.stamm=mk('stamm',stammSdf,[[-.25,-1.1,-.6],[.25,-.1,.1]],.022,feucht('#dcb99a'));if(eltern)eltern.add(g);return g}
export const geist=(farbe,{deck=.12,kante=1,p=2}={})=>{const m=new T.MeshStandardMaterial({color:farbe,emissive:farbe,emissiveIntensity:.35,roughness:.4,transparent:true,depthWrite:false});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),${p.toFixed(1)});diffuseColor.a=clamp(${deck.toFixed(3)}+fr*${kante.toFixed(2)},0.,1.)*opacity;\n#include <opaque_fragment>`)};return m};
// ---- Roboterarm: Sockel, 2 Glieder, Stab mit Schaumstoff. ziel = Unterkante Schaumstoff
export class Robo extends T.Group{constructor(b,{sockel=[0,0,0],l1=1.6,l2=1.6,farbe='#f4f6f8',akz='#ff8a1c',schaum='#ffd84a',gr=1}={}){super();this.o=V(...sockel);this.l=[l1,l2];const w=b.mat(farbe,{rau:.3,lack:.7}),d=b.mat('#39424f',{rau:.4,metall:.5}),a=b.mat(akz,{rau:.35,lack:.6});
    const S=new T.Group();S.position.copy(this.o);this.add(S);b.zylinder(.42*gr,.12,d,[0,.06,0],null,{eltern:S});b.zylinder(.34*gr,.5,w,[0,.36,0],null,{oben:.26*gr,eltern:S});this.dreh=new T.Group();this.dreh.position.set(0,.72,0);S.add(this.dreh);
    const gel=(p,r=.24*gr)=>{b.zylinder(r,.46*gr,w,[0,0,0],[0,0,Math.PI/2],{eltern:p});for(const s of [-1,1]){b.zylinder(r*.8,.03,a,[s*.24*gr,0,0],[0,0,Math.PI/2],{eltern:p});b.zylinder(r*.3,.05,d,[s*.25*gr,0,0],[0,0,Math.PI/2],{eltern:p})}};
    gel(this.dreh);this.g1=new T.Group();this.dreh.add(this.g1);b.netz(new T.CapsuleGeometry(.15*gr,l1-.1,8,24),w,[0,l1/2,0],null,this.g1);this.g2=new T.Group();this.g2.position.y=l1;this.g1.add(this.g2);gel(this.g2,.2*gr);b.netz(new T.CapsuleGeometry(.115*gr,l2-.1,8,24),w,[0,l2/2,0],null,this.g2);b.zylinder(.122*gr,.1,a,[0,l2*.55,0],null,{eltern:this.g2});
    this.g3=new T.Group();this.add(this.g3);b.netz(new T.SphereGeometry(.15*gr,28,20),d,[0,0,0],null,this.g3);b.zylinder(.045*gr,.5,d,[0,-.27,0],null,{eltern:this.g3});b.zylinder(.12*gr,.05,a,[0,-.5,0],null,{eltern:this.g3});this.block=b.quader(.36*gr,.24,.26*gr,b.mat(schaum,{rau:1}),[0,-.64,0],null,{eltern:this.g3,r:.05});this.H=.76}
  setze(z,neig=0){z=V(...z);const h=z.clone().add(V(0,this.H,0));this.g3.position.copy(h);this.g3.rotation.set(neig,0,0);const s=this.o.clone().add(V(0,.72,0)),v=h.clone().sub(s);this.dreh.rotation.y=Math.atan2(v.x,v.z);this.g3.rotation.y=0;const [a,b]=this.l,D=clamp(v.length(),.1,(a+b)*.999),el=Math.atan2(v.y,Math.hypot(v.x,v.z)),c=Math.acos(clamp((a*a+D*D-b*b)/(2*a*D),-1,1)),e=Math.acos(clamp((a*a+b*b-D*D)/(2*a*b),-1,1));const w1=el+c;this.g1.rotation.x=Math.PI/2-w1;this.g2.rotation.x=Math.PI-e;return this}}
