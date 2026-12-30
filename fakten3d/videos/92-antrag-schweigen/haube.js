// Ihr glatt zurückgekämmtes Haar: eine geschlossene, glänzende Haube auf der Kopfhaut, alle Strähnen laufen zum Zopfansatz oben am Hinterkopf
import {T,V,lerp,clamp,stufe} from 'fakten3d';
export const ZA=[0,.108,-.082];// Zopfansatz am Kopf (m.kopf)
const LI=[[0,7.74],[14,7.75],[27,7.73],[38,7.67],[48,7.53],[56,7.36],[63,7.24],[70,7.24],[76,7.33],[86,7.40],[96,7.28],[103,6.98],[114,6.66],[126,6.50],[150,6.40],[180,6.40]],F=.80,G=Math.PI/180;
const wert=(LI,x,y,z)=>{const ph=Math.atan2(Math.abs(x),z-.45)/G,u=ph*G*F;let d=1e9,ym=0;for(let i=0;i<LI.length-1;i++){const [a,b]=LI[i],[c,e]=LI[i+1];if(ph>=a&&ph<=c)ym=lerp(b,e,(ph-a)/(c-a));const ax=a*G*F,vx=(c-a)*G*F,vy=e-b,t=clamp(((u-ax)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1);d=Math.min(d,Math.hypot(u-ax-vx*t,y-b-vy*t))}return y>ym?d:-d};
export function haube(m,farbe='#1d1310',{za=ZA,li=LI,key:ky='92',rauh=.62}={}){const g0=m.gesicht.geometry,R=g0.attributes.ruhe.array,P=m.form.fein,N=m.form.nor,n=g0.attributes.position.count,ix=g0.index.array.subarray(0,g0.index.teil[0]),W=new Float32Array(n).fill(-9),da=new Uint8Array(n),I=[];
  const ohr=(x,y,z)=>Math.abs(x)>.69&&((y-7.03)/.34)**2+((z-.52)/.24)**2<1;
  for(const v of ix)if(!da[v]){da[v]=1;const x=R[v*3],y=R[v*3+1],z=R[v*3+2];if(y>6.2)W[v]=ohr(x,y,z)?-1:wert(li,x,y,z)}
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if(Math.max(W[a],W[b],W[c])>-.05&&Math.min(W[a],W[b],W[c])>-.6)I.push(a,b,c)}
  const p=new Float32Array(P),k=m._r('kopf'),lo=new Float32Array(n*3),de=new Float32Array(n);
  for(const v of new Set(I)){const w=W[v],h=-.0012+.0024*stufe(-.02,.05,w)+.0085*stufe(.02,.42,w);for(let c=0;c<3;c++)p[v*3+c]+=N[v*3+c]*h;de[v]=w}
  // glätten: Beulen der Kopfform verschwinden
  const nb=new Map();for(let i=0;i<I.length;i+=3)for(const [a,b,c] of [[I[i],I[i+1],I[i+2]],[I[i+1],I[i+2],I[i]],[I[i+2],I[i],I[i+1]]]){if(!nb.has(a))nb.set(a,new Set());nb.get(a).add(b).add(c)}
  const key=new Map(),zu=new Map();for(const v of nb.keys()){const q=[0,1,2].map(c=>Math.round(p[v*3+c]*2e4)).join();if(!key.has(q))key.set(q,[]);key.get(q).push(v)}for(const l of key.values())for(const v of l)zu.set(v,l[0]);
  for(let r=0;r<10;r++){const Q=new Map();for(const l of key.values()){const w=stufe(.08,.3,W[l[0]]);if(!w)continue;let x=0,y=0,z=0,s=0;for(const v of l)for(const q of nb.get(v)){x+=p[q*3];y+=p[q*3+1];z+=p[q*3+2];s++}Q.set(l,[x/s,y/s,z/s,w*.5])}for(const [l,q] of Q)for(const v of l)for(let c=0;c<3;c++)p[v*3+c]=lerp(p[v*3+c],q[c],q[3])}
  const kp=V(0,0,0);for(const v of nb.keys()){lo[v*3]=p[v*3]-k.x;lo[v*3+1]=p[v*3+1]-k.y;lo[v*3+2]=p[v*3+2]-k.z}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));for(const a of ['skinIndex','skinWeight'])g.setAttribute(a,g0.attributes[a]);g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('lok',new T.BufferAttribute(lo,3));g.setAttribute('de',new T.BufferAttribute(de,1));g.setIndex(I);g.computeVertexNormals();{const A=g.attributes.normal;for(const l of key.values()){if(l.length<2)continue;const s=V();for(const v of l)s.add(V().fromBufferAttribute(A,v));s.normalize();for(const v of l)A.setXYZ(v,s.x,s.y,s.z)}}
  const mt=new T.MeshPhysicalMaterial({color:farbe,roughness:rauh,specularIntensity:.55,sheen:.30,sheenRoughness:.5,sheenColor:new T.Color('#7a5236'),side:T.DoubleSide,alphaToCoverage:true});
  // Achse der Strähnen: vom Zopfansatz durch den Kopf
  const A=V(...za),D=V(0,-.045,.075).sub(A).normalize(),X=V(1,0,0),Y=D.clone().cross(X).normalize(),v3=q=>`vec3(${q.toArray().map(z=>z.toFixed(5)).join()})`;
  mt.onBeforeCompile=s=>{s.vertexShader='attribute vec3 lok;attribute float de;varying vec3 vLo;varying float vDe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLo=lok;vDe=de;');
    s.fragmentShader=`varying vec3 vLo;varying float vDe;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float strang(vec3 p,out float r){vec3 q=p-${v3(A)};float x=dot(q,${v3(X)}),y=dot(q,${v3(Y)});r=length(q);float a=atan(y,x)*14.;a+=.35*sin(r*60.+a*.4);return .50*n1(a*2.3+40.)+.30*n1(a*7.+90.)+.20*n1(a*19.+200.);}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float r;float s=strang(vLo,r);float rand=n1(atan(vLo.x,vLo.z)*90.)*.5+n1(atan(vLo.x,vLo.z)*33.+7.)*.5;if(vDe<.005+.060*rand)discard;diffuseColor.rgb*=.50+1.0*s;diffuseColor.rgb*=mix(1.25,1.,smoothstep(.0,.12,vDe));}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float r;float s=strang(vLo,r);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(s),hy=dFdy(s);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 gr=sign(dt)*(hx*R1+hy*R2)*.0007;normal=normalize(abs(dt)*normal-gr);}`)};
  mt.customProgramCacheKey=()=>'haube'+ky;const o=m.netzTeil('haube',g,mt,{amKopf:true});return o}
