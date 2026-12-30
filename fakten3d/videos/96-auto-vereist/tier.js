// Werkzeug für Tiere: SDF-Körper mit Skelett, mehreren Feinheiten, Fell (Strich im Shader + echte Halme), Beine über Zielpunkte
// Grundlage: 44-honigvogel/tier.js, erweitert um Netze verschiedener Feinheit, Haarstrich, Gang und Schwanzkette
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {netz,kapsel,faerben} from 'sdf';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const C=new Map();export const merk=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};
export const F=h=>new T.Color(h).toArray();
export const misch=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const puls=(t,a,b,r=.08)=>ss(a,a+r,t)*(1-ss(b-r,b,t));
export const mix=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
// ---------- Netze verschiedener Feinheit: teile=[{box,s,aus:[Nummern feinerer Teile]}]
const drin=(p,b,r)=>p[0]>b[0][0]+r&&p[0]<b[1][0]-r&&p[1]>b[0][1]+r&&p[1]<b[1][1]-r&&p[2]>b[0][2]+r&&p[2]<b[1][2]-r;
export function netze(f,teile){return teile.map((t,i)=>{const g=netz(f,t.box,t.s);if(!t.aus&&!t.nur)return g;const p=g.attributes.position,x=g.index.array,I=[],c=[0,0,0];for(let k=0;k<x.length;k+=3){for(let a=0;a<3;a++)c[a]=(p.getComponent(x[k],a)+p.getComponent(x[k+1],a)+p.getComponent(x[k+2],a))/3;if(t.aus&&t.aus.some(j=>teile[j].nur?teile[j].nur(...c,-t.s):drin(c,teile[j].box,t.s*1.6)))continue;if(t.nur&&!t.nur(...c,t.s))continue;I.push(x[k],x[k+1],x[k+2])}g.setIndex(I);return g})}
export function gewichte(g,K,N,bl,extra){const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4),L=N.map(k=>K[k]);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let m=9;const e=[];for(let n=0;n<L.length;n++){const [,a,b,r=0,seite]=L[n];if(r<0)continue;let d=Math.max(0,kapsel(x,y,z,a,b,0)-r);if(seite&&x*seite<-.004)d+=.3;if(d<m)m=d;e.push([d,n])}
    let q=e.map(([d,n])=>[Math.max(0,1-(d-m)/bl)**2,n]).filter(a=>a[0]>0);if(extra)q=extra(x,y,z,q,N)||q;q.sort((a,b)=>b[0]-a[0]);q=q.slice(0,4);const s=q.reduce((a,v)=>a+v[0],0);q.forEach(([w,n],j)=>{si[i*4+j]=n;sw[i*4+j]=w/s})}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
// Farbe + Schatten in Mulden (aus der Formel) + Haarstrich
export function fell(g,f,farbe,strich,ao=1){faerben(g,farbe);const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,S=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=n.getX(i),Y=n.getY(i),Z=n.getZ(i);let a=1;if(ao)for(const [r,k] of [[.02,.35],[.06,.35]]){const h=f(x+X*r,y+Y*r,z+Z*r)*1.1;a-=k*ao*clamp(1-h/r)}a=clamp(a,.4,1);c.setXYZ(i,c.getX(i)*a,c.getY(i)*a,c.getZ(i)*a);S.set(strich(x,y,z,X,Y,Z),i*3)}g.setAttribute('strich',new T.BufferAttribute(S,3));return g}
const RAUSCH=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Fellshader: Rauschen quer zum Haarstrich fein, längs gestreckt. fein = Haare je Meter; mal = GLSL vec3 malen(vec3 farbe, vec3 ruhepunkt, inout float bemalt)
export function fellShader(m,{fein=300,staerke=.5,mal='',uni={},strich=true,schwung=false,glatt=0,gl=[.16,.36]}={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(strich?'attribute vec3 strich;varying vec3 vStr;':'')+'varying vec3 vRuhe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRuhe=position;'+(strich?'vStr=strich-normal*dot(strich,normal);':''));if(schwung)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float lang;uniform vec3 uSchw;uniform float uZeit;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=lang*lang*3.2;transformed+=uSchw*w+vec3(sin(uZeit*2.1+position.y*9.+position.z*5.),.4*sin(uZeit*1.7+position.x*11.),sin(uZeit*1.6+position.x*8.))*.035*w;}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#ifndef GLATT76
#define GLATT76 ${glatt.toFixed(1)}
#endif
varying vec3 vRuhe;${strich?'varying vec3 vStr;':''}float fH=0.;float bemalt=0.;
${RAUSCH}
${mal}`).replace('#include <color_fragment>',`#include <color_fragment>
{${strich?`vec3 st=normalize(vStr+1e-5);float lod=clamp(1.6-length(vViewPosition)*.42,0.,1.);
 vec3 q=vRuhe-st*dot(vRuhe,st)*.86;q+=.007*vec3(n3(vRuhe*31.),n3(vRuhe*31.+7.),n3(vRuhe*31.+13.));
 float a=n3(q*${fein.toFixed(1)}),b=n3(q*${(fein*.42).toFixed(1)}+17.);float c3=n3(q*${(fein*.17).toFixed(1)}+5.);fH=(a*.52+b*.36+c3*.12)-.5;float gr=n3(vRuhe*9.)-.5;
 diffuseColor.rgb*=1.+${staerke.toFixed(2)}*(fH*1.5*mix(.35,1.,lod))*(1.-.86*smoothstep(${gl[0].toFixed(2)},${gl[1].toFixed(2)},vColor.r)*GLATT76)+.16*gr;`:''}
 ${mal?'diffuseColor.rgb=malen(diffuseColor.rgb,vRuhe,bemalt);':''}}`);
  if(!strich){s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))}
  else s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(fH),hy=dFdy(fH);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 gd=sign(det)*(hx*r1+hy*r2);float ma=1.6*length(vViewPosition)/900.;normal=normalize(abs(det)*normal-.0006*gd*clamp(1.-ma*30.,.0,1.));}`)};
  m.customProgramCacheKey=()=>'fell50'+[fein,staerke,mal.length,strich,schwung,glatt,...gl].join();return m}
// ---------- Halme auf einer Fläche: o={n,l,breit,kamm,steh,wirr,krumm,farbe,dichte,form}
export function halme(g,o){const p=g.attributes.position,nn=g.attributes.normal,I=g.index.array,nt=I.length/3,cum=new Float32Array(nt),a=V(),b=V(),c=V();let S=0;
  for(let i=0;i<nt;i++){a.fromBufferAttribute(p,I[i*3]);b.fromBufferAttribute(p,I[i*3+1]).sub(a);c.fromBufferAttribute(p,I[i*3+2]).sub(a);let w=b.cross(c).length();if(o.dichte)w*=o.dichte(a.x,a.y,a.z);S+=w;cum[i]=S}
  const LA=[],P=[],N=[],CO=[],SI=[],SW=[],X=[],si=g.attributes.skinIndex,sw=g.attributes.skinWeight,d=V(),n=V(),q=V(),r=V(),e=V();
  const form=o.form||[[0,1],[.55,.8]],sa=o.saat||0;
  for(let i=0;i<o.n;i++){const t=(i+zufall(i,1+sa))/o.n*S;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<t?lo=m+1:hi=m}
    let u=zufall(i,2+sa),v=zufall(i,3+sa);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,A=I[lo*3],B=I[lo*3+1],D=I[lo*3+2];
    a.fromBufferAttribute(p,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(p,B),u).addScaledVector(b.fromBufferAttribute(p,D),v);n.fromBufferAttribute(nn,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(nn,B),u).addScaledVector(b.fromBufferAttribute(nn,D),v).normalize();
    let l=o.l(a.x,a.y,a.z,n.x,n.y,n.z);if(!(l>.0004))continue;l*=.7+.6*zufall(i,4);const k=o.kamm(a.x,a.y,a.z,n.x,n.y,n.z);d.set(...k);d.addScaledVector(n,-d.dot(n));if(d.lengthSq()>1e-8)d.normalize();
    const wi=o.wirr??.35;d.addScaledVector(n,typeof o.steh==='function'?o.steh(a.x,a.y,a.z):o.steh??.6);d.x+=(zufall(i,5)-.5)*wi;d.y+=(zufall(i,6)-.5)*wi;d.z+=(zufall(i,7)-.5)*wi;d.normalize();
    q.crossVectors(d,n);if(q.lengthSq()<1e-6)q.set(1,0,0);q.normalize();if(!o.flach){r.crossVectors(q,d);const f=(zufall(i,8)-.5)*2.2;q.multiplyScalar(Math.cos(f)).addScaledVector(r,Math.sin(f))}
    const br=(typeof o.breit==='function'?o.breit(a.x,a.y,a.z):o.breit)*(.7+.6*zufall(i,9)),kr=o.krumm??.35,co=o.farbe(a.x,a.y,a.z,n.x,n.y,n.z,i),h=.82+.36*zufall(i,10),fa=o.fall||0;const x0=a.x,y0=a.y,z0=a.z;a.addScaledVector(n,-(o.tief??.001));
    const base=P.length/3,wz=o.wurzel??.55;const pt=s=>{e.copy(a).addScaledVector(d,l*s).addScaledVector(n,-kr*l*s*s);e.y-=fa*l*s*s;return e};
    for(const [s,bb] of form){const ab=wz+(1-wz)*s;pt(s);for(const g1 of [-1,1]){P.push(e.x+q.x*g1*br*.5*bb,e.y+q.y*g1*br*.5*bb,e.z+q.z*g1*br*.5*bb);CO.push(co[0]*h*ab,co[1]*h*ab,co[2]*h*ab);LA.push(l*s)}}
    pt(1);P.push(e.x,e.y,e.z);LA.push(l);const sp=o.spitze??1.12;CO.push(co[0]*h*sp,co[1]*h*sp,co[2]*h*sp);
    const m=form.length*2+1;for(let j=0;j<m;j++){N.push(n.x,n.y,n.z);if(si){const M=w>u&&w>v?A:u>v?B:D;for(let z=0;z<4;z++){SI.push(si.array[M*4+z]);SW.push(sw.array[M*4+z])}}}
    for(let j=0;j<form.length-1;j++){const f=base+j*2;X.push(f,f+1,f+2,f+1,f+3,f+2)}X.push(base+m-3,base+m-2,base+m-1)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(CO,3));if(si){G.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4))}if(o.lang)G.setAttribute('lang',new T.Float32BufferAttribute(LA,1));G.setIndex(X);return G}
// ---------- Tier mit Skelett. o={knochen:{n:[eltern,[a],[b],radius(-1 = kein Gewicht),seite]}}
export class Tier extends T.Group{
  constructor(K){super();this.K=K;this.N=Object.keys(K);this.k={};
    this.bs=this.N.map(n=>{const b=new T.Bone(),[pa,a]=K[n],p=pa?K[pa][1]:[0,0,0];b.position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);this.k[n]=b;(pa?this.k[pa]:this).add(b);return b});this.updateMatrixWorld(true);this.sk=new T.Skeleton(this.bs);this.ruhe={};for(const n of this.N)this.ruhe[n]=this.k[n].position.clone()}
  haut(g,m,sch=true){const s=new T.SkinnedMesh(g,m);s.bind(this.sk,new T.Matrix4());s.castShadow=sch;s.receiveShadow=true;s.frustumCulled=false;this.add(s);return s}
  // starres Teil, Lage in Ruhekoordinaten, an Knochen n
  dran(n,obj,pos,rot){const a=this.K[n][1];if(pos)obj.position.set(...pos);if(rot)obj.rotation.set(...rot);obj.position.sub(V(...a));obj.traverse(m=>{if(m.isMesh){m.castShadow??=true;m.receiveShadow=true}});this.k[n].add(obj);return obj}
  null(){for(const n in this.k){this.k[n].rotation.set(0,0,0,'XYZ');this.k[n].position.copy(this.ruhe[n]);this.k[n].scale.set(1,1,1)}return this}
  welt(n,q){const b=this.k[n],p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(q));b.updateMatrixWorld(true);return this}
  // Drehung eines Knochens gegen das Tier (nicht gegen die Eltern)
  lage(n,q){return this.welt(n,this.getWorldQuaternion(new T.Quaternion()).multiply(q))}
  ik(a,b,ziel,pol,ruhePol){this.updateWorldMatrix(true,false);this.k[a].parent.updateWorldMatrix(true,false);this.k[a].updateMatrixWorld(true);const s=this.getWorldScale(V()).x,[,a0,a1]=this.K[a],[,b0,b1]=this.K[b],r1=V(...b0).sub(V(...a0)),r2=V(...b1).sub(V(...b0)),l1=r1.length()*s,l2=r2.length()*s,o=this.k[a].getWorldPosition(V());ziel=ziel.isVector3?ziel:V(...ziel);pol=pol.isVector3?pol:V(...pol);ruhePol=V(...ruhePol);
    const z=ziel.clone().sub(o);this.zuWeit=z.length()-(l1+l2);let d=clamp(z.length(),Math.abs(l1-l2)+.002*s,(l1+l2)*.9995);z.normalize();const p=pol.clone().addScaledVector(z,-pol.dot(z)).normalize(),c=(l1*l1+d*d-l2*l2)/(2*l1*d),h=Math.sqrt(Math.max(0,1-c*c)),m=o.clone().addScaledVector(z,l1*c).addScaledVector(p,l1*h),e=o.clone().addScaledVector(z,d);
    const B=(x,y)=>{const u=x.clone().normalize(),v=y.clone().addScaledVector(u,-y.dot(u)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,u.clone().cross(v)))},Q=(r,w)=>B(w,p).multiply(B(r,ruhePol).invert());
    this.welt(a,Q(r1,m.clone().sub(o)));this.welt(b,Q(r2,e.clone().sub(m)));return e}
  punkt(n,p){this.updateMatrixWorld(true);return this.k[n].localToWorld(V(...p).sub(V(...this.K[n][1])))}
  p(x,y,z){this.updateWorldMatrix(true,false);return this.localToWorld(V(x,y,z))}
  r(x,y,z){return V(x,y,z).applyQuaternion(this.getWorldQuaternion(new T.Quaternion()))}
}
// Schwanzkette: Rohr mit Quaste, n Glieder, hängt in Ruhe von (0,0,0) nach -y. winkel(i,u) -> [seitlich, nach hinten]
export function schwanz({l=.8,n=9,r=u=>.02*(1-.6*u),farbe,quaste={ab:.74,l:.22,n:260,breit:.007,farbe:()=>[.03,.02,.015]},mat,matQ}){const G=new T.Group(),bs=[],dl=l/n;let p=G;for(let i=0;i<=n;i++){const b=new T.Bone();b.position.set(0,i?-dl:0,0);p.add(b);bs.push(b);p=b}G.updateMatrixWorld(true);const sk=new T.Skeleton(bs);
  const [g,q]=merk('schwanz'+l+n+r(0)+r(.5)+farbe(.1,0)+quaste.n,()=>{const S=n*4,R=10,P=[],N=[],CO=[],SI=[],SW=[],ST=[],I=[];const gew=y=>{const f=clamp(-y/dl,0,n-1e-4),i=Math.floor(f),w=f-i;const s=w<.5?[i,Math.max(0,i-1),.5+w]:[i,Math.min(n,i+1),1.5-w];return[s[0],s[1],s[2]]};for(let j=0;j<=S;j++){const u=j/S,rr=r(u);for(let k=0;k<=R;k++){const a=k/R*6.2832;P.push(Math.cos(a)*rr,-u*l,Math.sin(a)*rr);N.push(Math.cos(a),0,Math.sin(a));CO.push(...farbe(u,k));ST.push(0,-1,0);const [i0,i1,w]=gew(-u*l);SI.push(i0,i1,0,0);SW.push(w,1-w,0,0)}}for(let j=0;j<S;j++)for(let k=0;k<R;k++){const a=j*(R+1)+k,b=a+R+1;I.push(a,a+1,b,a+1,b+1,b)}
    const mach=(P,N,CO,SI,SW,I,ST)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(CO,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));if(ST)g.setAttribute('strich',new T.Float32BufferAttribute(ST,3));g.setIndex(I);return g};const g=mach(P,N,CO,SI,SW,I,ST);
    const Pq=[],Nq=[],Cq=[],Sq=[],Wq=[],Iq=[];for(let i=0;i<quaste.n;i++){const a=zufall(i,1)*6.283,u=lerp(quaste.ab,1,Math.pow(zufall(i,2),.8)),rr=r(u),L=quaste.l*(.6+.6*zufall(i,3)),bau=(quaste.bauch??.05)*(.4+.9*zufall(i,4)),c=quaste.farbe(i,u),h=quaste.ruhig?.92+.16*zufall(i,5):.7+.6*zufall(i,5),b0=Pq.length/3,br=quaste.breit*(.6+.7*zufall(i,6)),qa=a+1.57+zufall(i,7);[[0,.6,0],[.35,1,.7],[.7,.85,1],[1,.05,.45]].forEach(([s,w,o])=>{const y=-u*l-L*s,x=Math.cos(a)*(rr+bau*o),z=Math.sin(a)*(rr+bau*o);for(const e of [-1,1]){Pq.push(x+Math.cos(qa)*e*br*w*.5,y,z+Math.sin(qa)*e*br*w*.5);Nq.push(Math.cos(a),.2,Math.sin(a));const m=h*(.75+.45*s);Cq.push(c[0]*m,c[1]*m,c[2]*m);const [i0,i1,wg]=gew(Math.max(-l,y));Sq.push(i0,i1,0,0);Wq.push(wg,1-wg,0,0)}});for(let j=0;j<3;j++){const f=b0+j*2;Iq.push(f,f+1,f+2,f+1,f+3,f+2)}}
    return[g,mach(Pq,Nq,Cq,Sq,Wq,Iq)]});
  const add=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.bind(sk,new T.Matrix4());s.castShadow=s.receiveShadow=true;s.frustumCulled=false;G.add(s)};add(g,mat);add(q,matQ);
  G.bs=bs;G.stell=fn=>{for(let i=0;i<=n;i++){const [s,h]=fn(i,i/n);bs[i].rotation.set(h,0,s,'XYZ')}return G};return G}
// Fußweg im Gang: Phase 0–1, Standanteil st, Schrittlänge L -> {z,y,k(ipp)}
export function schritt(ph,L,{st=.64,hub=.09}={}){ph=((ph%1)+1)%1;const D=L*st;if(ph<st){const u=ph/st;return{z:D/2-D*u,y:0,k:.0+.55*ss(.80,1,u)*.6,steht:1}}const u=(ph-st)/(1-st),e=u*u*(3-2*u);return{z:-D/2+D*e,y:hub*Math.sin(Math.PI*Math.pow(u,.85)),k:lerp(.33,-.12,ss(0,.8,u))*(1-ss(.85,1,u))+.0,steht:0}}
// verjüngtes gebogenes Horn/Rohr mit Farbe je Länge
export function hornGeo(pts,r,farbe,{seg=44,rund=16,rillen=0}={}){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,seg,1,rund),p=g.attributes.position,q=V(),n=g.attributes.normal,col=new Float32Array(p.count*3);for(let i=0;i<=seg;i++){const u=i/seg,m=c.getPointAt(u);let rr=r(u);if(rillen)rr*=1+.035*Math.sin(u*rillen*6.283)*(1-ss(.45,.6,u));for(let k=0;k<=rund;k++){const j=i*(rund+1)+k;q.fromBufferAttribute(p,j).sub(m).multiplyScalar(rr).add(m);p.setXYZ(j,q.x,q.y,q.z);col.set(farbe(u,k),j*3)}}g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
export {mergeGeometries};
