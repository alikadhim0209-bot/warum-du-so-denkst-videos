// Ein Dorf fuer alle Bilder: Trulli aus einzelnen Steinen, Ninos verputztes Haus, Haufen, Zudecken, Gelaende, Licht
import {T,V,lerp,clamp,stufe,zufall as zf,rausch,malTex} from 'fakten3d';import * as W from 'welt';
import {netz,smin,smax,kugel,ellipsoid,kapsel} from 'sdf';
const {PI,sin,cos,abs,min,max,sqrt,floor,round,hypot}=Math;
// ---------- Lageplan. [x,z,Winkel der Tuer (0 = nach +z, + = nach +x)]
export const HL=[.2,-6.6,.12],HN=[-1.8,-2.6,.92],HP=[4.9,-4.5,-.75];
export const HAEUSER=[HL,HP,[5.7,1.3,-1.45],[4.6,6.4,-2.45],[-.4,8.9,-3.05],[-5.2,5.9,2.25],[-6.1,.9,1.60],[-5.0,-7.6,.62]];
export const RA=1.70,WH=1.935,DH=2.16,NR=1.25; // Aussenradius, Wandhoehe, Dachhoehe; Ninos Haus
export const FEN={a:0,y:1.16,b:.36,h:.38};        // Ninos Fenster: Winkel, Mitte
export const hoehe=(x,z)=>{const r=hypot(x,z),w=clamp(.5-.62*z/max(r,.01)),u=stufe(12.5,31,r);return u*(lerp(.5,6.4,w*w)+1.1*rausch(x*.07,z*.07,3)*w+.35*rausch(x*.21,z*.21,5))-stufe(34,60,r)*3.2+.018*rausch(x*1.7,z*1.7,2)*stufe(.5,3,r)};
// ---------- Steinform: Kissenquader, 3 Varianten
const gc=new Map(),merk=(k,f)=>{if(!gc.has(k))gc.set(k,f());return gc.get(k)};
const stein=(v=0,ra=.13)=>merk('st'+v+ra,()=>{const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,q=x=>abs(x)<.2?x*(.5-ra)/.1667:x;for(let i=0;i<p.count;i++){let x=q(p.getX(i)),y=q(p.getY(i)),z=q(p.getZ(i));const c=[x,y,z].map(u=>clamp(u,-(.5-ra),.5-ra)),d=[x-c[0],y-c[1],z-c[2]],l=hypot(...d);if(l>0){x=c[0]+d[0]/l*ra;y=c[1]+d[1]/l*ra;z=c[2]+d[2]/l*ra}const n=(a,s)=>.045*rausch(x*2.3+v*7+s,y*2.3+s*3,z*2.3+a);p.setXYZ(i,x+n(1,1),y+n(2,4),z+n(3,8))}
  const K=new Map(),N=[];g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(u=>u.toFixed(3)).join();const a=K.get(k)||[0,0,0];a[0]+=nn.getX(i);a[1]+=nn.getY(i);a[2]+=nn.getZ(i);K.set(k,a);N.push(a)}for(let i=0;i<p.count;i++){const l=hypot(...N[i])||1;nn.setXYZ(i,N[i][0]/l,N[i][1]/l,N[i][2]/l)}return g});
const SH=(s)=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSt;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvSt=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+vec3(instanceColor.r*57.,instanceColor.g*91.,3.);\n#else\nvSt=position;\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSt;float hS(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nS(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hS(i),hS(i+vec3(1,0,0)),f.x),mix(hS(i+vec3(0,1,0)),hS(i+vec3(1,1,0)),f.x),f.y),mix(mix(hS(i+vec3(0,0,1)),hS(i+vec3(1,0,1)),f.x),mix(hS(i+vec3(0,1,1)),hS(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>','#include <color_fragment>\n{float a=nS(vSt*9.),b=nS(vSt*38.+7.),c=nS(vSt*3.);diffuseColor.rgb*=(.80+.26*a+.16*b)*mix(vec3(1.),vec3(1.03,.98,.88),smoothstep(.45,.8,c));diffuseColor.rgb*=1.-.30*smoothstep(.70,.80,b)*smoothstep(.4,.6,a);}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float e=.012;vec3 q=vSt*26.;float o=nS(q);normal=normalize(normal+.34*vec3(nS(q+vec3(.6,0,0))-o,nS(q+vec3(0,.6,0))-o,nS(q+vec3(0,0,.6))-o));}')};
const stMat=()=>{const m=new T.MeshStandardMaterial({roughness:.94});m.onBeforeCompile=SH;m.customProgramCacheKey=()=>'stein89';return m};
const O=new T.Object3D(),C=new T.Color();
// Menge von Steinen: L=[{p,q|r,s,f}] ; setze(fn(i)->{p,r|q,k}|null)
export function steine(b,L,{v=0,ra=.13,eltern}={}){const m=new T.InstancedMesh(stein(v,ra),stMat(),L.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;L.forEach((s,i)=>m.setColorAt(i,C.set(s.f)));(eltern||b.s).add(m);m.L=L;
  m.setze=fn=>{for(let i=0;i<L.length;i++){const s=L[i],q=fn?fn(s,i):s;if(!q||q.k===0){O.scale.setScalar(0);O.position.set(0,-9,0)}else{O.position.set(q.p[0],q.p[1],q.p[2]);O.rotation.set(q.r[0],q.r[1],q.r[2],'YXZ');const k=q.k??1;O.scale.set(s.s[0]*k,s.s[1]*k,s.s[2]*k)}O.updateMatrix();m.setMatrixAt(i,O.matrix)}m.instanceMatrix.needsUpdate=true};m.setze();return m}
const weiss=(i,s)=>{const h=.80+.17*zf(i,s);return new T.Color(h,h*(.965+.02*zf(i,s+1)),h*(.89+.05*zf(i,s+2)))},grau=(i,s)=>{const h=.20+.20*zf(i,s);return new T.Color(h*.985,h*.985,h*(.97+.05*zf(i,s+1)))};
// Haufen: n Plaetze auf einem Kegelhuegel, von unten nach oben sortiert
export function haufenPlaetze(n,{R=1.95,H=1.0,saat=1}={}){const P=[];const na=min(n,round(R*R*46)),ni=n-na;for(let i=0;i<ni;i++){const r=R*.72*sqrt(zf(i,saat)),a=6.283*zf(i,saat+1);P.push([sin(a)*r,(H*(1-r/R)-.16)*zf(i,saat+2)+.06,cos(a)*r])}
  for(let i=0;i<na;i++){const u=(i+.5)/na,r=R*sqrt(u)*(1+.05*sin(i*2.1)),a=i*2.39996+saat;const y=H*Math.pow(max(0,1-r/(R*1.04)),.85)*(1+.12*sin(a*3+saat))+.045;P.push([sin(a)*r,y,cos(a)*r])}
  P.sort((a,b)=>a[1]-b[1]);return P.map((p,i)=>({p,r:[(zf(i,saat+5)-.5)*.9,6.283*zf(i,saat+6),(zf(i,saat+7)-.5)*.9]}))}
// ---------- Trullo. Zustand z: {fall: Sekunden seit Dachfall (<0 = ganz), kipp, ab: 0..1 abgetragen, h: Haufengroesse 0..1, dach: false = ohne Dach}
export function trullo(b,[X,Z,tw],saat=1){const G=new T.Group();G.position.set(X,0,Z);G.rotation.y=tw;b.s.add(G);
  const LW=[],LD=[];const tb=.27; // Tuer bei Winkel 0
  for(let j=0;j<9;j++){const y=(j+.5)*.215,r=RA-.15-.012*j;const voll=j===8,n=voll?28:26,von=voll?0:tb+.02,bis=6.2832-von;const br=[];let su=0;for(let i=0;i<n;i++){const w=.78+.44*zf(i+j*31,saat);br.push(w);su+=w}let a=von+(voll?(j%2)*.11:0);for(let i=0;i<n;i++){const d=(bis-von)*br[i]/su,m=a+d/2;a+=d;if(voll&&(m<.30||m>5.98))continue;const hh=.205+.02*zf(i+j*7,saat+3);LW.push({p:[sin(m)*r,y,cos(m)*r],r:[(zf(i,saat+j)-.5)*.05,m,(zf(i,saat+j+9)-.5)*.04],s:[d*r*1.03,hh,.31+.05*zf(i,j+saat+4)],f:weiss(i+j*40,saat),j})}}
  LW.push({p:[0,8.5*.215,RA-.25],r:[0,0,0],s:[1.12,.225,.36],f:weiss(7,saat),j:8});
  for(let k=0;k<16;k++){const u=k/15,r=max(.02,1.80*(1-Math.pow(u,1.06)*.965)),n=max(1,round(2*PI*r/.335)),o=zf(k,saat+20)*6;for(let i=0;i<n;i++){const a=o+(i+.12*(zf(i+k*50,saat+21)-.5))/n*2*PI,d=k>12?min(.45,r+.10):.46;LD.push({p:[sin(a)*(r-d*.38),WH+.055+k*.136,cos(a)*(r-d*.38)],r:[.10+.05*(zf(i+k*9,saat+22)-.5),a,(zf(i+k*9,saat+23)-.5)*.05],s:k===15?[.36,.15,.36]:[2*PI*r/n*1.08,.145+.02*zf(i+k,saat+25),d],f:grau(i+k*37,saat),k,rr:r,a})}}
  LD.push({p:[0,WH+DH+.10,0],r:[0,0,0],s:[.20,.20,.20],f:weiss(3,saat+8),k:16,rr:.01,a:0});
  const w=steine(b,LW,{v:0,ra:.13,eltern:G}),d=steine(b,LD,{v:1,ra:.17,eltern:G});
  // dunkler Boden innen und dunkler Mantel (kein Durchscheinen), nur solange die Mauer steht
  const inn=b.mat('#2a231c',{rau:1}),bo=b.netz(new T.CircleGeometry(RA-.2,30),inn,[0,.012,0],[-PI/2,0,0],G);bo.castShadow=false;
  const N=LW.length+LD.length,H=haufenPlaetze(N,{saat});
  // Reihenfolge des Abtragens: Mauer von oben nach unten, dazwischen Dachsteine
  const ord=[];LW.forEach((s,i)=>ord.push([(8-s.j)*.1+.1*zf(i,saat+30),s]));LD.forEach((s,i)=>ord.push([zf(i,saat+31)*.86,s]));ord.sort((a,b)=>a[0]-b[0]).forEach(([,s],i)=>{s.o=i/N;s.h=H[i]});
  LD.forEach((s,i)=>{s.u=zf(i,saat+40);s.fr=1.22*sqrt(zf(i,saat+41));s.fy=.06+.52*zf(i,saat+42)*(1-.45*s.fr/1.22);s.t0=(16-s.k)*.062+.05*zf(i,saat+43);s.dr=[(zf(i,saat+44)-.5)*9,(zf(i,saat+45)-.5)*6,(zf(i,saat+46)-.5)*9]});
  G.zustand={};
  G.setze=({fall=-1,kipp=0,kr=0,ab=0,h=1,dach=true,wand=1}={})=>{const key=[fall,kipp,ab,h,dach,wand,kr].join();if(G._k===key)return;G._k=key;const weg=s=>{const q=s.h,hoch=q.p[1]*(.35+.65*h);if(s.o>ab)return null;if(h<1&&s.o>h*1.0)return{k:0};return{p:q.p,r:q.r}};
    w.setze(s=>{const g=weg(s);if(g)return g;return s});
    d.setze(s=>{const g=weg(s);if(g)return g;if(!dach)return{k:0};let p=s.p,r=s.r;if(kipp&&s.k>=9){const e=kipp*(1+.12*(s.k-9)),py=WH+9*.136,y=p[1]-py,c=cos(e),q=sin(e),ax=sin(kr),az=cos(kr),l=p[0]*ax+p[2]*az;const l2=l*c+y*q-l,y2=y*c-l*q*.6;p=[p[0]+ax*l2,py+y2,p[2]+az*l2];r=[r[0]+az*e*cos(s.a),r[1],r[2]]}
      const t=fall-s.t0;if(t<=0)return{p,r};const e=min(1,t/.42),zr=min(s.rr*.8,s.fr),vor=hypot(p[0],p[2]),R=lerp(vor,zr,e*e*(3-2*e)),yy=p[1]-4.905*Math.pow(max(0,t-.10),2),y=max(s.fy,yy),tl=.10+sqrt(max(0,p[1]-s.fy)/4.905),tt=min(t,tl);const a=s.a;return{p:[sin(a)*R,y,cos(a)*R],r:[r[0]+s.dr[0]*tt*.5,r[1]+s.dr[1]*tt*.3,r[2]+s.dr[2]*tt*.4]}})};
  G.spitze=()=>G.localToWorld(V(0,WH+1.75,.42));G.tuer=(r=RA+.3,y=0)=>V(X+sin(tw)*r,y,Z+cos(tw)*r);return G}
// ---------- Ninos Haus: glatt verputzt
const putzMat=b=>{const m=new T.MeshStandardMaterial({color:'#fbf8f0',roughness:.82});m.onBeforeCompile=s=>{SH(s);s.fragmentShader=s.fragmentShader.replace(/\{float a=nS\(vSt\*9\.\)[^\n]*\}/,'{float a=nS(vSt*3.),b=nS(vSt*vec3(9.,26.,9.));diffuseColor.rgb*=.93+.06*a+.04*b;float bo=smoothstep(.22,.0,vSt.y+.06*a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.54,.42),bo*.55);}\n').replace('float e=.012;vec3 q=vSt*26.','float e=.012;vec3 q=vSt*vec3(7.,16.,7.)').replace('.34*vec3','.13*vec3')};m.customProgramCacheKey=()=>'putz89';return m};
export const NT=HN[2]; // Tuerwinkel
export function ninoHaus(b,{innen=true}={}){const G=new T.Group();G.position.set(HN[0],0,HN[1]);b.s.add(G);
  const prof=(r,y)=>{const wa=max(r-(NR-.05*y),y-1.62),k=.62; // Wand
      const c=(r-(NR+.02)*(1-(y-1.55)/1.18))*.72,ke=max(c,1.50-y,y-2.72);return smin(wa,ke,.10)};
  const g=merk('nh',()=>netz((x,y,z)=>{const r=hypot(x,z);let d=prof(r,y);d=smin(d,kugel(x,y,z,[0,2.62,0],.13),.08);const i=max(r-(NR-.24),y-1.42);d=max(d,-i);
      // Tuer mit Rundbogen
      const u=x*cos(NT)-z*sin(NT),w=x*sin(NT)+z*cos(NT);if(w>0){const t=max(abs(u)-.35,y-1.04),bo=hypot(u,y-1.04)-.35;d=smax(d,-min(t,bo),.03)}
      if(z>0){const f=max(abs(x)-FEN.b/2,abs(y-FEN.y)-FEN.h/2);d=smax(d,-f,.03)}return max(d,-y-.02)},[[-1.42,-.03,-1.42],[1.42,2.86,1.42]],.024));
  const m=b.netz(g,putzMat(b),null,null,G);G.wand=m;
  // Fensterbank, Schwelle, Tuerblatt offen
  const st=stMat();b.netz(stein(0),(()=>{const q=new T.MeshStandardMaterial({color:'#d9d2c4',roughness:.9});return q})(),[0,FEN.y-FEN.h/2-.03,NR-.10],null,G).scale.set(.62,.07,.34);
  const sw=b.netz(stein(1),new T.MeshStandardMaterial({color:'#cfc7b6',roughness:.92}),[sin(NT)*(NR+.10),.06,cos(NT)*(NR+.10)],[0,NT,0],G);sw.scale.set(.98,.15,.52);
  if(innen){b.netz(new T.CylinderGeometry(NR-.26,NR-.26,1.8,30,1,true),new T.MeshStandardMaterial({color:'#46352a',roughness:1,side:T.BackSide}),[0,.9,0],null,G).castShadow=false;const f=b.netz(new T.CircleGeometry(NR-.25,30),b.mat('#3d3026',{rau:1}),[0,.014,0],[-PI/2,0,0],G);f.castShadow=false}
  G.dir=(a,r=NR,y=0)=>V(HN[0]+sin(a)*r,y,HN[1]+cos(a)*r);return G}
// ---------- Steinmantel ueber Ninos Haus. LOCH: Platz des Steins, der spaeter faellt (Winkel, Hoehe)
export const LOCH={a:0,y:1.16,b:.50,h:.40};
export const mantelR=(y,a)=>{const u=y/2.95;return max(.12,(1.70-.10*y)*(y<1.55?1:sqrt(max(0,1-Math.pow((y-1.55)/1.45,1.7))))+.05*sin(a*3+1)+.05*sin(a*5+y*2))};
export function mantel(b,saat=5){const L=[];let y=.11,j=0;while(y<2.86){const h=.205+.03*zf(j,saat),r0=mantelR(y,0),n=max(3,round(2*PI*r0/.37)),o=zf(j,saat+1)*6;for(let i=0;i<n;i++){const a=(o+(i+.18*(zf(i+j*60,saat+2)-.5))/n*2*PI)%(2*PI),aw=a>PI?a-2*PI:a,r=mantelR(y,a),bw=2*PI*r/n;const im=abs(aw-LOCH.a)*r<LOCH.b/2+bw*.22&&abs(y-LOCH.y)<LOCH.h/2+h*.30;if(im)continue;
      L.push({p:[HN[0]+sin(a)*(r-.12+.09*(zf(i+j*60,saat+7)-.5)),y+.06*(zf(i+j*60,saat+3)-.5),HN[1]+cos(a)*(r-.12+.09*(zf(i+j*60,saat+7)-.5))],r:[.42*(zf(i+j*60,saat+4)-.5)+(y>1.7?-.25:0),a+.62*(zf(i+j*60,saat+5)-.5),.46*(zf(i+j*60,saat+6)-.5)],s:[bw*(1.02+.42*zf(i+j*60,saat+9)),h*(1.05+.42*zf(i+j*60,saat+10)),.34+.10*zf(i,saat+j)],f:zf(i+j*60,saat+8)>.45?weiss(i+j*50,saat):grau(i+j*50,saat),y,a:aw})}y+=h*.94;j++}
  L.push({p:[HN[0],2.93,HN[1]],r:[.1,.4,.1],s:[.42,.22,.36],f:grau(1,saat),y:3,a:0,letzter:true});
  // lose Steine am Fuss
  for(let i=0;i<46;i++){const a=2*PI*zf(i,saat+11),aw=a>PI?a-2*PI:a,r=1.78+.55*zf(i,saat+12);if(abs(aw)<.62&&r<2.3)continue;const s=.7+.4*zf(i,saat+13);L.push({p:[HN[0]+sin(a)*r,.075*s,HN[1]+cos(a)*r],r:[(zf(i,saat+14)-.5)*.35,6*zf(i,saat+15),(zf(i,saat+16)-.5)*.3],s:[.32*s,.17*s,.27*s],f:zf(i,saat+17)>.4?weiss(i,saat+3):grau(i,saat+3),y:.2,a:9,lose:true})}
  L.sort((a,b)=>a.y-b.y||a.a-b.a);const N=L.length;L.forEach((s,i)=>{s.o=lerp(i/N,zf(i,saat+20),.10)*.97});L.find(s=>s.letzter).o=.999;
  // Rand um das Loch: passende Steine oben, unten, links, rechts
  const m=steine(b,L,{v:2,ra:.15});
  m.zu=(u,{ohneLetzten=false}={})=>{const k=u+(ohneLetzten?'x':'');if(m._k===k)return;m._k=k;m.setze(s=>s.o<=u&&!(ohneLetzten&&s.letzter)?s:{k:0})};
  const w=new T.Group();b.s.add(w);const wi=steine(b,[{p:[0,0,0],r:[0,0,0],s:[LOCH.b*1.02,LOCH.h*1.04,.34],f:new T.Color('#e4dccb')}],{v:0,ra:.15,eltern:w});m.schluss=w;m.platz=(r=mantelR(LOCH.y,0)-.14)=>V(HN[0]+sin(LOCH.a)*r,LOCH.y,HN[1]+cos(LOCH.a)*r);m.schliess=()=>{w.position.copy(m.platz());w.rotation.set(0,LOCH.a,0)};m.schliess();m.letzter=L.find(s=>s.letzter);return m}
// ---------- das ganze Dorf. o: {haeuser:[Nummern], mantel, nino}
export function dorf(b,{haus=[0,1,2,3,4,5,6,7],nino=true,mantel:mt=false,innen=true}={}){const D={h:[]};haus.forEach(i=>D.h[i]=trullo(b,HAEUSER[i],i*17+3));if(nino)D.n=ninoHaus(b,{innen});if(mt)D.m=mantel(b);D.alle=o=>D.h.forEach((h,i)=>h&&h.setze(typeof o==='function'?o(i):o));return D}
// ---------- Boden, Huegel, Baeume
export function land(b,{baeume=true,weg=true}={}){const c1=new T.Color('#fff'),c=new T.Color();W.gelaende(b,{weite:70,n:110,h:hoehe,stoff:'erde:#e2d6c0',naht:1.9,ton:(x,z,y)=>{const r=hypot(x,z),g=stufe(13,20,r+3*rausch(x*.3,z*.3,1)),f=.90+.16*rausch(x*.8,z*.8,4)+.10*rausch(x*3,z*3,6);c.setRGB(1.16,1.14,1.12).multiplyScalar(f);return c.lerp(c1.setRGB(.42,.60,.30),g*.92).clone()}});
  // flache Platzsteine und Kiesel
  const L=[];for(let i=0;i<150;i++){const r=11.5*sqrt(zf(i,3)),a=6.283*zf(i,4),x=sin(a)*r,z=cos(a)*r;if([...HAEUSER,HN].some(h=>hypot(x-h[0],z-h[1])<2.2))continue;const s=.35+.5*zf(i,5);L.push({p:[x,-.012,z],r:[0,6*zf(i,6),0],s:[s,.05,s*.8],f:new T.Color('#b9ab90').multiplyScalar(.75+.3*zf(i,7))})}for(let i=0;i<130;i++){const r=1+11*zf(i,13),a=6.283*zf(i,14),s=.03+.06*zf(i,15);L.push({p:[sin(a)*r,s*.25,cos(a)*r],r:[0,6*zf(i,16),0],s:[s*1.3,s*.8,s],f:new T.Color('#c9bea6').multiplyScalar(.7+.4*zf(i,17))})}steine(b,L,{v:2,ra:.2}).castShadow=false;
  if(baeume){const P=[[-11,-11.5,1],[3.2,-15.5,1],[9,-11,1],[-3.5,-15,1],[7.4,-18,1],[-9,-17,.8],[11.5,-15.5,.9],[14,-21,1.1],[-14,-22,1.1],[6.5,-24,.8],[-4,-25.5,.8],[-17,-11,1],[17,-8,1],[-13.5,9,1],[13.5,11,1]];W.baeume(b,[{art:'obst',hoehe:3.0,farbe:'#8ea37c'},{art:'zypresse',hoehe:5.4},{art:'obst',hoehe:2.6,farbe:'#7f9670',saat:4}],P.map(([x,z,s])=>({pos:[x,hoehe(x,z)-.1,z],rot:x,s})))}}
// ---------- Licht. art, o: ziel, weite
const LI={nacht:{art:'nacht',oben:'#0b1a40',mitte:'#1b3568',unten:'#3f5f96',nebelfarbe:'#2c4676',sonne:[-.55,.62,.55],st:1.5,sf:'#a9c3ff',um:.74,sterne:.8,wolken:4,nebel:.010,auf:[.62,'#ffd9b0']},
 tief:{art:'nacht',oben:'#101f45',mitte:'#2a4274',unten:'#5a749e',nebelfarbe:'#3c5480',sonne:[-.7,.36,.45],st:1.4,sf:'#b3c8f5',um:.72,sterne:.5,wolken:4,nebel:.011,auf:[.62,'#ffdcb8']},
 grau:{art:'nacht',oben:'#3a4a6c',mitte:'#7085a4',unten:'#b9bcc4',nebelfarbe:'#8291a8',grund:'#3a4250',sonne:[-.5,.6,.5],st:1.35,sf:'#cfdaf0',um:.95,sterne:.12,wolken:5,nebel:.012,auf:[.60,'#ffe0c4'],wolke:['#a7aebd','#5f6b80']},
 rosa:{art:'morgen',oben:'#5d78ac',mitte:'#c9a3b4',unten:'#ffc3a0',nebelfarbe:'#d3a8a8',sonne:[.62,.30,-.60],st:2.0,sf:'#ffc0a0',um:.85,wolken:7,nebel:.010,auf:[1.05,'#ffd9c4'],wolke:['#ffc4b0','#8d7f9c']},
 gold:{art:'morgen',oben:'#5f9bd0',mitte:'#c3d3d6',unten:'#ffd98c',sonne:[.66,.40,-.42],st:3.1,sf:'#ffcf86',um:.80,wolken:7,nebel:.008,auf:[1.25,'#ffe6c8'],wolke:['#fff0d2','#c8a898']},
 goldv:{art:'morgen',oben:'#5f9bd0',mitte:'#c3d3d6',unten:'#ffd98c',sonne:[.80,.46,.38],st:3.0,sf:'#ffd694',um:.78,wolken:7,nebel:.007,auf:[.75,'#ffe9d0'],wolke:['#fff0d2','#c8a898']},
 tag:{art:'mild',sonne:[-.55,.66,.52],st:3.2,um:.62,wolken:8,nebel:.005,auf:[.6,'#fff0dc']},
 abend:{art:'abend',sonne:[-.72,.34,.42],st:3.0,um:.72,wolken:8,nebel:.007,auf:[.75,'#ffd9b4']}};
export function licht(b,name,{ziel=[0,.9,0],weite=5,...mehr}={}){const {auf,...l}={...LI[name],...mehr};W.himmelswelt(b,{...l,ziel,weite});b.aufheller(...auf);b.look(name==='nacht'||name==='tief'?'klar':'warm',{farbtreu:.7,bloom:.35,...(mehr.look||{})})}
// ---------- Flammen: Oellampe auf Pfahl, Fackel
const glT=()=>malTex('glanz89',256,256,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,255,255,.6)');q.addColorStop(.35,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,w,h);g.fillStyle=q;g.fillRect(0,0,w,h)});
export function glanz(b,s=.5,farbe='#ffb35a',a=.8,eltern){const q=new T.Sprite(new T.SpriteMaterial({map:glT(),color:new T.Color(farbe).multiplyScalar(a),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));q.scale.setScalar(s);(eltern||b.s).add(q);return q}
const flG=()=>merk('flamme',()=>{const g=new T.SphereGeometry(1,20,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?Math.pow(1-y,.62):sqrt(1-y*y),l=hypot(p.getX(i),p.getZ(i))||1;p.setX(i,p.getX(i)/l*k*.8);p.setZ(i,p.getZ(i)/l*k*.8);p.setY(i,y>0?y*2.1:y*.8)}return g});
export function flamme(b,s=.06,eltern){const G=new T.Group();(eltern||b.s).add(G);const a=new T.Mesh(flG(),b.leucht('#ffa63a',.9)),c=new T.Mesh(flG(),b.leucht('#ffe9a0',1.4));a.scale.setScalar(s);c.scale.setScalar(s*.72);c.position.set(0,-s*.15,.0);G.add(a,c);a.material.transparent=true;a.material.opacity=.62;a.material.depthWrite=false;a.renderOrder=4;c.renderOrder=3;const g=glanz(b,s*15,'#ff9c46',.55,G);G.tick=(t,q=0)=>{const f=1+.10*sin(t*17+q)+.07*sin(t*29+q*2);a.scale.set(s*(1.02-.06*f),s*f,s*(1.02-.06*f));a.rotation.z=.10*sin(t*9+q);c.rotation.z=.08*sin(t*11+q);g.material.opacity=.85+.15*sin(t*19+q)};return G}
export function lampe(b,[x,z],{h=1.75,punkt=0,weite=6}={}){const G=new T.Group();G.position.set(x,hoehe(x,z),z);b.s.add(G);const ho=b.stoff('holz',{meter:true,farbe:'#7a5a3c'}),ei=b.mat('#33302d',{metall:.7,rau:.5});b.zylinder(.035,h,ho,[0,h/2,0],null,{oben:.028,eltern:G});b.zylinder(.05,.05,ei,[0,h+.02,0],null,{oben:.085,eltern:G});const f=flamme(b,.048,G);f.position.y=h+.11;if(punkt)G.licht=b.punkt([x,hoehe(x,z)+h+.25,z+.0],'#ffab58',punkt,weite);G.tick=t=>{f.tick(t,x);if(G.licht)G.licht.intensity=punkt*(1+.07*sin(t*17+x)+.05*sin(t*29))};return G}
