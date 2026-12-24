// Kopf im Längsschnitt (Mitte). Einheit cm, Ursprung = Hinterkante des harten Gaumens; +z Gesicht, +y oben, Schnittfläche x=0, Kamera bei +x (Gesicht links).
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {netz,smin,smax,ellipsoid,kapsel,faerben} from 'sdf';
import {merk,weich} from './mikro.js';
import {fbm,schleim} from './rachen.js';
const F=h=>new T.Color(h),PI=Math.PI;
const e2=(z,y,c,r)=>ellipsoid(0,y,z,[0,c[1],c[0]],[1,r[1],r[0]]),k2=(z,y,a,b,r,q)=>kapsel(0,y,z,[0,a[1],a[0]],[0,b[1],b[0]],r,q);
const kopf=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,8.2,-2.2],[7.2,6.6,8.6]);d=smin(d,ellipsoid(x,y,z,[0,1.6,1.2],[5.6,6.6,4.9]),1.6);d=smin(d,ellipsoid(x,y,z,[0,-3.6,2.6],[3.2,1.9,2.7]),1.4);d=smin(d,kapsel(x,y,z,[0,-3,-2.4],[0,-13,-3.2],4.1,4.6),1.6);
  d=smin(d,kapsel(x,y,z,[0,5.2,5.6],[0,2.0,7.0],.55,.95),.9);d=smin(d,ellipsoid(x,y,z,[0,1.5,6.2],[1.6,.7,1.0]),.5);d=smin(d,ellipsoid(x,y,z,[0,-.75,5.75],[2.2,.48,.62]),.35);d=smin(d,ellipsoid(x,y,z,[0,-1.85,5.55],[2.0,.50,.62]),.35);d=smin(d,ellipsoid(x,y,z,[0,-4.1,4.9],[1.6,1.1,.9]),.7);return d};
// Hohlräume
export const zungeF=(x,y,z)=>smin(ellipsoid(x,y,z,[0,-2.75,2.0],[2.4,2.05,2.75]),ellipsoid(x,y,z,[0,-3.6,.3],[2.1,2.4,1.55]),.8);
const hohl=(x,y,z)=>{let n=ellipsoid(x,y,z,[0,2.5,2.6],[1.35,2.05,3.1]);n=smin(n,kapsel(x,y,z,[0,1.5,3],[0,1.0,6.4],.55,.42),.5);n=smin(n,ellipsoid(x,y,z,[0,1.6,-1.0],[1.6,1.55,1.35]),.6);n=smax(n,-(y-.38),.12);
  for(const [a,b] of [[1.6,.40],[2.7,.36],[3.7,.28]])n=smax(n,-ellipsoid(x,y,z,[-1.15,a,2.5],[.85,b,2.0]),.12);
  let m=ellipsoid(x,y,z,[0,-1.9,2.4],[2.9,2.0,3.05]);m=smin(m,ellipsoid(x,y,z,[0,-1.3,4.9],[1.8,.28,1.3]),.25);m=smin(m,ellipsoid(x,y,z,[0,-1.75,-.55],[1.7,1.6,1.15]),.3);m=smax(m,y+.12,.12);
  let p=kapsel(x,y,z,[0,1.0,-1.55],[0,-5.4,-1.7],.80,.72);p=smax(p,Math.abs(x)-1.6,.1);let d=smin(n,p,.25);d=smin(d,m,.25);d=smax(d,-zungeF(x,y,z),.12);
  d=smin(d,kapsel(x,y,z,[0,-5.2,-.9],[0,-13,-.7],.62,.78),.3);d=smin(d,kapsel(x,y,z,[0,-5.4,-1.95],[0,-13,-2.55],.42,.30),.2);d=smax(d,-(k2(z,y,[-.35,-5.0],[-1.35,-3.7],.16,.07)+Math.max(0,Math.abs(x)-.9)),.08);return d};
const f=(x,y,z)=>smax(smax(kopf(x,y,z),x,.10),-hohl(x,y,z),.10);
const hart=(z,y)=>{let d=Math.max(Math.abs(y-.14+.012*z*z*.3)-.20,-z+.02,z-4.6);d=Math.min(d,e2(z,y,[4.55,.1],[.55,.62]));d=Math.min(d,e2(z,y,[4.35,-3.35],[.52,1.0]));return d};
function schnittfarbe(z,y){const a=-kopf(0,y,z),t=fbm(z*2,y*2,1),q=(d,w=.06)=>stufe(w,-w,d);let c=F('#f0a08c').lerp(F('#e58476'),t);c.lerp(F('#f6cf8a'),.55*stufe(.9,.35,a)*(.7+.5*t));c.lerp(F('#e9b795'),stufe(.34,.24,a));
  // Zunge mit Muskelfasern
  const zu=zungeF(0,y,z);if(zu<.1){const s=.5+.5*Math.sin(Math.atan2(y+5,z-1.5)*34+t*3);c.lerp(F('#d9645f').lerp(F('#ee938a'),s*.7+t*.3),q(zu))}
  const sc=ellipsoid(0,y,z,[0,8.4,-2.3],[1,5.95,7.95]),br=ellipsoid(0,y,z,[0,8.6,-2.3],[1,5.35,7.35]);if(y>4.2+.25*(z+2)*.4){c.lerp(F('#f4e8cf').multiplyScalar(.9+.15*t),q(sc));if(br<.1){const w=Math.sin(z*2.6+3*fbm(z*.8,y*.8,4)*6)*Math.sin(y*2.4+3*fbm(z*.7,y*.9,8)*6);c.lerp(F('#eeb1ab').lerp(F('#c97f86'),stufe(-.15,-.45,w)),q(br))}}
  c.lerp(F('#f6ecd6').multiplyScalar(.86+.2*fbm(z*5,y*5,2)),q(hart(z,y)));
  for(let i=0;i<7;i++){const Y=2.4-i*2.05,Z=-4.05-.10*i-.25*Math.sin(i*.7);c.lerp(F('#f4e6c8').multiplyScalar(.84+.24*fbm(z*5,y*5,3)),q(Math.max(Math.abs(z-Z)-.82,Math.abs(y-Y)-.74)));c.lerp(F('#a9c4cf'),q(Math.max(Math.abs(z-Z)-.78,Math.abs(y-Y+1.02)-.18)));c.lerp(F('#f4e6c8'),q(Math.max(Math.abs(z-Z+2.6)-.9,Math.abs(y-Y+.4+.25*(z-Z+2.6))-.36)))}
  c.lerp(F('#f7e3a4'),q(Math.max(Math.abs(z+5.55+.02*y)-.36,y-4.6))*.95);
  if(a<.10)c.lerp(F('#d99a7a'),.8);return c}
export function kopfschnitt(b){const g=new T.Group();b.add(g);
  const tx=malTex('kopfschnitt',1330,1610,(c,w,h)=>{const d=c.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const z=lerp(-11.5,8,i/w),y=lerp(11,-12,j/h),q=schnittfarbe(z,y).convertLinearToSRGB(),k=(j*w+i)*4;d.data[k]=q.r*255;d.data[k+1]=q.g*255;d.data[k+2]=q.b*255;d.data[k+3]=255}c.putImageData(d,0,0)});
  const geo=merk('kopfgeo',()=>{const a=netz(f,[[-6.4,-11.5,-11.4],[.3,10.8,8.4]],.13);faerben(a,(x,y,z)=>{const h=hohl(x,y,z),k=-kopf(x,y,z);if(k<.25&&h>.3)return F('#d9a184').multiplyScalar(.95+.1*fbm(x,y,z));const t=fbm(x*2,y*2,z*2);return F('#e0706a').lerp(F('#f09c90'),t)});const p=a.attributes.position,n=a.attributes.normal,U=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){U[i*2]=(p.getZ(i)+11.5)/19.5;U[i*2+1]=(p.getY(i)+12)/23}a.setAttribute('uv',new T.BufferAttribute(U,2));const I=a.index.array,A=[],B=[];for(let i=0;i<I.length;i+=3){let s=1;for(let j=0;j<3;j++)if(p.getX(I[i+j])<-.09)s=0;(s?A:B).push(I[i],I[i+1],I[i+2])}a.setIndex([...A,...B]);a.addGroup(0,A.length,0);a.addGroup(A.length,B.length,1);return a});
  const ms=weich(new T.MeshPhysicalMaterial({map:tx,roughness:.5,clearcoat:.4,clearcoatRoughness:.35}),{rand:'#ffb09a',st:.12}),mw=weich(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.4,clearcoat:.6,clearcoatRoughness:.25}),{rand:'#ff9a86',st:.18});const m=new T.Mesh(geo,[ms,mw]);m.castShadow=m.receiveShadow=true;g.add(m);
  const za=new T.MeshPhysicalMaterial({color:'#fbf6ea',roughness:.2,clearcoat:.8});for(const [z,y,o] of [[4.62,-.82,1],[4.42,-2.05,-1]]){const q=new T.Mesh(new T.CapsuleGeometry(.24,.62,8,20),za);q.position.set(-.18,y,z);q.scale.set(1.4,1,.72);q.rotation.x=o*.12;q.castShadow=true;g.add(q)}
  // Gaumensegel mit Zäpfchen: Streifen, wird je Bild neu gebogen
  const nu=46,nv=20,sg=new T.BufferGeometry(),P=new Float32Array((nu+1)*(nv+1)*3),I=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}sg.setAttribute('position',new T.BufferAttribute(P,3));sg.setIndex(I);const segel=new T.Mesh(sg,weich(new T.MeshPhysicalMaterial({color:'#f0817c',roughness:.34,clearcoat:.9,clearcoatRoughness:.15,side:T.DoubleSide}),{rand:'#ff9a90',st:.15}));segel.castShadow=segel.receiveShadow=true;segel.frustumCulled=false;g.add(segel);
  // hoch 0 = hängt, 1 = schließt zur Nase ab
  const mitte=(u,h,wip=0)=>{const A=[[.25,-.02],[-.55,-.35],[-1.05,-1.15],[-1.28,-2.05],[-1.30,-2.75]],B=[[.25,-.05],[-.60,.12],[-1.40,.42],[-2.05,.18],[-2.16,-.55]],q=A.map((a,i)=>[lerp(a[0],B[i][0],h)+wip*i*i*.05,lerp(a[1],B[i][1],h)]);const k=u*4,i=Math.min(3,Math.floor(k)),t=k-i,p=j=>q[clamp(j,0,4)],cr=c=>{const a=p(i-1)[c],b_=p(i)[c],d=p(i+1)[c],e=p(i+2)[c];return .5*(2*b_+(d-a)*t+(2*a-5*b_+4*d-e)*t*t+(3*b_-a-3*d+e)*t*t*t)};return[cr(0),cr(1)]};
  const setze=(h,wip=0,kurz=0)=>{for(let i=0;i<=nu;i++){const u=i/nu*(1-kurz*.40),c=mitte(u,h,wip),c2=mitte(Math.min(1,u+.01),h,wip),c1=mitte(Math.max(0,u-.01),h,wip),tz=c2[0]-c1[0],ty=c2[1]-c1[1],l=Math.hypot(tz,ty)||1,nz=-ty/l,ny=tz/l,v0=i/nu,en=v0>.93?Math.sqrt(Math.max(0,1-((v0-.93)/.07)**2)):1,di=(lerp(.30,.36,Math.sin(u*PI))*(u>.6?lerp(1,.62,stufe(.6,.8,u)):1))*en,br=lerp(1.5,.34,stufe(.50,.74,u))*(v0>.74?en:1);for(let j=0;j<=nv;j++){const a=PI*j/nv,k=(i*(nv+1)+j)*3,s=Math.cos(a)*di,x=-Math.sin(a)*br;P[k]=x+.02;P[k+1]=c[1]+ny*s;P[k+2]=c[0]+nz*s}}sg.attributes.position.needsUpdate=true;sg.computeVertexNormals();return g};setze(0);
  g.setze=setze;g.spitze=(h,w=0)=>{const c=mitte(1,h,w);return V(0,c[1],c[0])};return g}
