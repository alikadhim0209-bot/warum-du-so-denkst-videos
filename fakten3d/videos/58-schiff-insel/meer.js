// 58 Meer mit Dünung, Bugwelle, Kielwasser, Ufersaum
import {T,V,lerp,clamp,zufall} from 'fakten3d';
import * as W from 'welt';
import {WL,hw,rausch} from './schiff.js';
const {sin,cos,abs,PI,exp,pow,max}=Math;
// Wellen: [Richtung x, z, Länge m, Anteil, Tempo]
const WE=[[.55,.83,17,.55,1],[-.80,.60,9.4,.34,1],[.95,-.31,5.6,.22,1],[-.20,-.98,3.5,.13,1],[.40,.92,2.2,.075,1]];
const kreis=l=>2*PI/l,om=l=>Math.sqrt(9.81*2*PI/l)*.62;
// Höhe des Wassers an (x,z) zur Zeit t (ohne Schiffswellen)
export const hoehe=(x,z,t,A)=>WE.reduce((s,[a,b,l,k])=>s+A*k*sin((x*a+z*b)*kreis(l)+t*om(l)),0);
export function meer(b,{farbe='#14707f',tief='#0a3a52',flach='#3fb5a4',weite=330,n=150,wellen=.22,rau=.13,fahrt=0,schiffe=1,seicht=null,mitte=[0,0],gischt=1,schaum=1,fein=1,hell=1,glanz=1,spiegel='#ffffff',eltern}={}){const g=new T.PlaneGeometry(2,2,n,n);g.rotateX(-PI/2);const p=g.attributes.position,se=new Float32Array(p.count).fill(0);const w=u=>Math.sign(u)*(.10*abs(u)+.90*pow(abs(u),2.6))*weite;for(let i=0;i<p.count;i++){const x=w(p.getX(i))+mitte[0],z=w(p.getZ(i))+mitte[1];p.setXYZ(i,x,0,z);if(seicht)se[i]=seicht(x,z)}g.setAttribute('seicht',new T.BufferAttribute(se,1));
  const o=W.ober(b.r,'welle');const U={uT:{value:0},uFl:{value:0},uV:{value:fahrt},uS:{value:new T.Vector4(0,0,0,1)},uA:{value:wellen},uTi:{value:new T.Color(tief)},uSe:{value:new T.Color(flach)},uR:{value:rausch()},uG:{value:gischt},uWe:{value:schaum},uHw:{value:null},uSp:{value:new T.Color(spiegel)},uGl:{value:glanz}};
  {const N=64,d=new Float32Array(N*4);for(let i=0;i<N;i++){const z=lerp(-15.5,15.5,i/(N-1));d[i*4]=abs(z)>15?0:hw(z)}const t=new T.DataTexture(d,N,1,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uHw.value=t}
  const m=new T.MeshStandardMaterial({color:farbe,roughness:rau,metalness:0,normalMap:o.normal,envMapIntensity:1.35*hell});
  const well=WE.map(([a,c,l,k],i)=>`{float ph=dot(q,vec2(${a.toFixed(3)},${c.toFixed(3)}))*${kreis(l).toFixed(4)}+uT*${om(l).toFixed(4)};float k=uA*${k.toFixed(3)}*fa*${i<2?'1.':'fb'};h+=k*sin(ph);d+=vec2(${a.toFixed(3)},${c.toFixed(3)})*k*${kreis(l).toFixed(4)}*cos(ph);}`).join('\n');
  const SCHIFF=`uniform sampler2D uHw;uniform vec4 uS;uniform float uV;
  vec2 lokal(vec2 p){vec2 e=p-uS.xy;float c=cos(uS.z),s=sin(uS.z);return vec2(c*e.x-s*e.y,s*e.x+c*e.y);}
  float hwz(float z){return texture2D(uHw,vec2((z+15.5)/31.,.5)).r;}
  float schwelle(vec2 l,out float schaum){float ax=abs(l.x),hwv=hwz(clamp(l.y,-15.,14.8)),d=ax-hwv;float vs=uV*uS.w;float r=0.;schaum=0.;if(uS.w<.5)return 0.;
   float s=14.2-l.y;float arm=ax-(.25+max(s,0.)*.36);float ga=.28+.055*max(s,0.);float bug=exp(-arm*arm/(ga*ga))*step(0.,s+.6)*exp(-max(s,0.)/15.);r+=vs*.42*bug;
   float ks=exp(-pow((l.y-12.6)/1.5,2.))*exp(-max(d,0.)*max(d,0.)/.55);r+=vs*.55*ks;
   if(l.y>-15.2&&l.y<14.8&&d>-.4){schaum+=exp(-max(d,0.)/mix(.20,.55,vs))*(.26+vs*(.22+.5*smoothstep(4.,13.5,l.y)));}
   schaum+=vs*(bug*(.42+.45*exp(-max(s,0.)/4.))+ks*.8);
   float h=-14.6-l.y;if(h>0.){float br=1.5+h*.05;schaum+=vs*smoothstep(br,br*.35,ax)*exp(-h/38.)*1.05;float hk=ax-(1.7+h*.30);schaum+=vs*.40*exp(-hk*hk/(.35+.03*h))*exp(-h/26.);r+=vs*.12*sin(h*1.4)*smoothstep(3.2+h*.1,.0,ax)*exp(-h/14.);}
   return r;}`;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uT,uFl,uA;attribute float seicht;varying float vSe,vH;varying vec2 vQ,vL;varying vec3 vNw;\n'+SCHIFF+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec2 wp=position.xz;vec2 q=wp+vec2(0.,uFl);float fe=length(wp-cameraPosition.xz);float fa=mix(1.,.55,smoothstep(60.,200.,fe))*(1.-.75*seicht),fb=1.-smoothstep(25.,75.,fe);float h=0.;vec2 d=vec2(0.);
   ${well}
   vec2 l=lokal(wp);float sc;float r=schwelle(l,sc);float sc2;vec2 e=vec2(.18,0.);d+=vec2(schwelle(lokal(wp+e),sc2)-r,schwelle(lokal(wp+e.yx),sc2)-r)/.18*.8;transformed.y+=h+r;vH=h;vSe=seicht;vQ=q;vL=l;vNw=normalize(vec3(-d.x,1.,-d.y));}`).replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>').replace('#include <project_vertex>','vNormal=normalMatrix*vNw;\n#include <project_vertex>');
   s.fragmentShader='uniform vec3 uSp;uniform float uGl,uT,uA,uG,uWe;uniform vec3 uTi,uSe;uniform sampler2D uR;varying float vSe,vH;varying vec2 vQ,vL;varying vec3 vNw;float gSch;\n'+SCHIFF+'\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 v=normalize(cameraPosition-(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz);float st=clamp(v.y,0.,1.);float ho=clamp(vH/max(uA,.01)*.5+.5,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uTi,clamp(.25+.55*st-.45*ho,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,uSe,smoothstep(.12,.80,vSe)*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.55,.40),smoothstep(.80,1.,vSe)*.8);
     vec4 a=texture2D(uR,vQ*.23+vec2(uT*.012,-uT*.009)),c=texture2D(uR,vQ*.071-vec2(uT*.006,0.)),e=texture2D(uR,vQ*.62+vec2(-uT*.02,uT*.016));float no=a.g*.5+e.r*.3+c.b*.35;
     float s1;schwelle(vL,s1);float f=s1*uG;float netz=smoothstep(.75-min(f,1.2)*.52,.98-min(f,1.2)*.40,no);float sch=netz*clamp(f*1.7,0.,1.);
     sch+=smoothstep(.70,.95,ho)*smoothstep(.62,.80,no)*smoothstep(.14,.30,uA)*.55;
     float uf=smoothstep(.62,.86,vSe+.10*(c.r-.5)+.045*sin(uT*.8+c.g*9.));sch=max(sch,uf*smoothstep(.42,.70,no)*.85);
     gSch=clamp(sch,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.87)*uWe,gSch);}`)
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#if defined(RE_IndirectSpecular)\nradiance*=uSp;\n#endif')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=uGl;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,gSch);')
   .replace('#include <normal_fragment_maps>',`{vec2 q=vQ/3.;float t=uT;vec3 a=texture2D(normalMap,q+vec2(t*.021,t*.013)).xyz*2.-1.,b=texture2D(normalMap,q.yx*1.7+vec2(-t*.027,t*.018)).xyz*2.-1.,c=texture2D(normalMap,q*.27+vec2(t*.006,-t*.008)).xyz*2.-1.;float fe=1./(1.+length(vViewPosition)*.030);vec2 w=((a.xy+b.xy)*.30*fe+c.xy*.30)*${fein.toFixed(2)};normal=normalize(normalize(vNormal)+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}`)};m.customProgramCacheKey=()=>'meer58b'+fein;
  const k=new T.Mesh(g,m);k.position.y=WL;k.receiveShadow=true;k.frustumCulled=false;(eltern||b.s).add(k);k.U=U;U.uS.value.w=schiffe?1:0;
  // tick: t, fahrt (Tempo 0..1), Weg (m, den das Wasser nach hinten gelaufen ist)
  k.setze=(t,{v=fahrt,weg=0,x=0,z=0,rot=0}={})=>{U.uT.value=t;U.uV.value=v;U.uFl.value=weg;U.uS.value.set(x,z,-rot,U.uS.value.w)};k.hoehe=(x,z,t,weg=0)=>WL+hoehe(x,z+weg,t,U.uA.value);return k}
// Gischt am Bug: feine Tropfenschleier
export const gischt=(b,{v=1,S=null,n=70}={})=>b.teilchen(n,'ballen',(i,t)=>{const T0=.75+.35*zufall(i,3),u=((t/T0+zufall(i,1))%1+1)%1,k=Math.floor(t/T0+zufall(i,1)),s=i%2?1:-1,a=zufall(i+k*7,4),z0=13.0-1.8*a;const x=s*(hw(z0)+.12+1.15*u*(.5+a)),y=WL+.18+1.5*u*(.45+.6*zufall(i+k,5))-2.2*u*u,z=z0-1.6*u*v*1.6;if(y<WL-.05)return null;const p=V(x,y,z);if(S)p.applyMatrix4(S.matrixWorld);return{p:p.toArray(),s:.07+.20*u,a:.26*v*(1-u)*Math.min(1,u*9),r:i+u,c:[.92,.96,.98],e:.35}},{boden:null});
