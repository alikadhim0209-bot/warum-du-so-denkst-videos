// Fotos: echte Aufnahmen der Figuren als Bild. Vorderseite +z, x+ = im Bild rechts. Rückseite: weißes Papier, durch das im Gegenlicht das Bild scheint
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';const {sin,cos,abs,PI,max,min}=Math;
export const FW=.30,FH=.38;
const lade=n=>new Promise((ok,nein)=>new T.TextureLoader().load(new URL('./bilder/'+n+'.jpg',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.MirroredRepeatWrapping;ok(t)},undefined,nein));
const TX=Object.fromEntries(await Promise.all(['f1','f2','f3','m1'].map(async n=>[n,await lade(n)])));
// gezackte Risskante: x-Lage auf Höhe v (0 unten..1 oben)
export const kante=(v,s=0)=>.0075*sin(v*9+1+s)+.0042*sin(v*31+s*2)+.0024*sin(v*83+s)+.0016*(((v*47+s)%1)-.5);
const NU=9,NV=46;
const halbGeo=(seite,s)=>{const P=[],U=[],E=[],I=[];for(let j=0;j<=NV;j++){const v=j/NV,k=kante(v,s);for(let i=0;i<=NU;i++){const a=(i/NU)**1.35,x=seite>0?lerp(k,FW/2,a):lerp(-FW/2,k,1-a);P.push(x,(v-.5)*FH,0);U.push(x/FW+.5,v);E.push(abs(x-k))}}for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;seite>0?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('rk',new T.Float32BufferAttribute(E,1));g.setIndex(I);g.computeVertexNormals();return g};
const mat=(bild,spiegel,riss)=>{const t=TX[bild],u={uL:{value:0},uB:{value:0},uR:{value:riss?1:0}},m=new T.MeshStandardMaterial({map:t,roughness:.42,side:T.DoubleSide,color:'#ffffff'});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float rk;varying float vRk;varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRk=rk;vF=uv;');
  s.fragmentShader='uniform float uL,uB,uR;varying float vRk;varying vec2 vF;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 fu=vec2(${spiegel?'1.-vF.x':'vF.x'},vF.y);vec4 bi=texture2D(map,fu);vec3 papier=vec3(.93,.925,.90);
   float ra=uR*(1.-smoothstep(.0012,.0030,vRk+.0009*sin(vF.y*420.)));float ba=(1.-smoothstep(.0150,.0158,abs(vF.x-.5)*${FW.toFixed(3)}))*step(1.-uB,vF.y)*step(.02,vF.y)*step(vF.y,.98);
   vec3 fr=mix(bi.rgb,papier,ra);fr=mix(fr,fr*.80+vec3(.20,.19,.15),ba*.75);
   vec3 rue=papier*(1.-.05*bi.b);rue=mix(rue,rue*vec3(.93,.90,.80),ba);rue*=1.-.22*uR*(1.-smoothstep(.0004,.0014,vRk));
   vec3 duf=fr;vec3 gl=vec3(0.);if(!gl_FrontFacing){duf=mix(rue,vec3(.02),uL);vec3 d=pow(bi.rgb,vec3(.92));d*=mix(vec3(1.),vec3(.80,.74,.56),ba);d*=1.-.45*uR*(1.-smoothstep(.0006,.0022,vRk));float mi=1.-.22*smoothstep(.2,.75,length((vF-.5)*vec2(1.,1.1)));gl=d*uL*mi*1.22+vec3(.27,.262,.245)*(1.-uL)*(1.-.10*ba);}
   diffuseColor.rgb*=duf;`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;')};m.customProgramCacheKey=()=>'foto99'+(spiegel?1:0);m.u=u;return m};
// g.form(fn): fn(seite,x,y,P) verformt; g.licht(k) Durchlicht der Rückseite; g.band(k) Klebeband von oben 0..1
export function foto(b,{bild='f1',spiegel=false,riss=false,saat=0,eltern}={}){const g=new T.Group();(eltern||b.s).add(g);const m=mat(bild,spiegel,riss);g.halb=[-1,1].map(s=>{const o=new T.Mesh(halbGeo(s,saat),m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.R=o.geometry.attributes.position.array.slice();g.add(o);return o});const p=V();
  g.form=fn=>{g.B=[0,0];g.halb.forEach((o,k)=>{const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){fn(k?1:-1,o.R[i*3],o.R[i*3+1],p);P.setXYZ(i,p.x,p.y,p.z)}P.needsUpdate=true;o.geometry.computeVertexNormals()});return g};
  g.bieg=(k=.02,q=0)=>{g.form((s,x,y,P)=>P.set(x,y,-k*(x/FW*2)**2+q*(y/FH*2)**2));g.B=[k,q];return g};g.licht=k=>{m.u.uL.value=k;return g};g.band=k=>{m.u.uB.value=k;return g};g.mat=m;
  // Punkt auf dem Foto (u,v in 0..1 von vorn gesehen) als Weltpunkt
  g.pt=(u,v,z=0)=>g.localToWorld(V((u-.5)*FW,(v-.5)*FH,z-g.B[0]*(u*2-1)**2+g.B[1]*(v*2-1)**2));g.bieg();return g}
// einzelne Hälfte als starres Blatt mit Wölbung
let GG={};export function haelfte(b,{bild='f1',seite=1,saat=0,rund=.02,eltern,m}={}){const key=seite+'_'+saat+'_'+rund;let g=GG[key];if(!g){g=GG[key]=halbGeo(seite,saat);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)-seite*FW/4,y=P.getY(i);P.setXYZ(i,x,y,rund*((x/.075)**2*.5+(y/.19)**2*sin(saat*3+1)))}g.computeVertexNormals()}const o=new T.Mesh(g,m||mat(bild,false,true));o.castShadow=o.receiveShadow=true;(eltern||b.s).add(o);return o}
export const fotoMat=(bild)=>mat(bild,false,true);
