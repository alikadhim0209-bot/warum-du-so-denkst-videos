// Weißer Rundkappenschirm: 28 Bahnen, Leinen, vier Tragegurte. Alles Formel aus t.
import {T,V,clamp,lerp,stufe,zufall,malTex} from 'fakten3d';import {rausch} from 'sdf';import {band,gurtMat} from './pilot.js';
export const BAHNEN=28;const S=4,NA=BAHNEN*S,NR=22;
const stoffTex=()=>{const t=malTex('kappe41',512,512,(g,w,h)=>{g.fillStyle='#f4f3ee';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){g.fillStyle='rgba(120,125,130,.10)';g.fillRect(i,0,1,h);g.fillRect(0,i,w,1)}for(let i=0;i<70;i++){g.fillStyle=`rgba(110,112,110,${.03+.05*zufall(i,3)})`;g.beginPath();g.ellipse(zufall(i,1)*w,zufall(i,2)*h,20+60*zufall(i,4),12+40*zufall(i,5),zufall(i,6)*3,0,7);g.fill()}
  // Naht an den Bahnrändern (u=0,1) und schräge Zwischennähte
  g.fillStyle='rgba(70,74,80,.55)';g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(8,0,3,h);g.fillRect(w-11,0,3,h);g.strokeStyle='rgba(80,84,90,.35)';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,k*h/4+20);g.lineTo(w,k*h/4+100);g.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
// Durchscheinender Stoff: Licht von hinten hellt die Innenseite auf
const kappMat=()=>{const m=new T.MeshStandardMaterial({color:'#ffffff',map:stoffTex(),roughness:.72,side:T.DoubleSide});const U=m.userData.licht={uDurch:{value:.35}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform float uDurch;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS>0
  {float dl=max(0.,dot(-normal,directionalLights[0].direction));reflectedLight.directDiffuse+=dl*directionalLights[0].color*diffuseColor.rgb*uDurch*.3183;}
  #endif`)};return m};
export function schirm(b,{R=2.75,yS=5.1,H=2.15,leinen=true}={}){const G=new T.Group();b.add(G);
  const g=new T.BufferGeometry(),n=(NA+1)*(NR+1),P=new Float32Array(n*3),U=new Float32Array(n*2),I=[];
  for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const k=j*(NA+1)+i;U[k*2]=i/S;U[k*2+1]=j/NR*2;if(j<NR&&i<NA){const c=k+NA+1;I.push(k,c,k+1,k+1,c,c+1)}}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,kappMat());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);G.kappe=m;
  const punkt=(i,v,t,o)=>{const a=i/NA*Math.PI*2,u=i/S%1,wo=Math.pow(Math.abs(Math.sin(Math.PI*u)),.75),{offen=1,flatter=0,puls=0,wind=[0,0]}=o,z=1-offen;
    const r0=lerp(.10+.09*v,1,Math.pow(offen,.8)),pr=Math.sin(Math.min(1,v)*Math.PI*.545)/Math.sin(Math.PI*.545);let r=R*lerp(.055+.03*v+.02*Math.sin(v*9+t*7),pr*(1+puls*.5*v),offen);
    r*=1+(.055*wo-.018)*v*offen;
    // eingeschlagene Falten, solange er noch nicht offen ist
    const f=Math.sin(a*7+v*2.2+t*1.4)*.5+Math.sin(a*11-t*2.1+v*5)*.3;r*=1+z*(.55*f)*(.3+.7*v)*(1-.35*z);
    let y=yS+(H+z*1.7)*lerp(1-v,Math.pow(Math.max(0,Math.cos(v*Math.PI/2)),.78),offen)-puls*.35*v+.13*wo*v*v*offen-.10*v*v;
    const fl=flatter*v*v;r+=fl*.16*rausch(a*2.6,v*3-t*7,1.5)+fl*.05*Math.sin(a*14+t*21);y+=fl*.12*rausch(a*3.1+9,t*6,v*2);
    const x=Math.sin(a)*r,zz=Math.cos(a)*r;const kip=1-v*.2;return[x+wind[0]*kip*(y/yS),y-.02*x*wind[0]*6,zz+wind[1]*kip*(y/yS)]};
  const lm=new T.MeshStandardMaterial({color:'#d9d6c8',roughness:.8}),le=leinen?b.viele(BAHNEN*2,new T.CylinderGeometry(1,1,1,5,1),lm,(i,t)=>G.L?.[i]||null):null;if(le)G.add(le);
  const gm=gurtMat('#f0e2b8'),rg=[0,1,2,3].map(()=>band(b,14,.043,gm,{eltern:G}));const ringM=b.mat('#a3a6a8',{metall:.95,rau:.35}),ringe=[0,1,2,3].map(()=>{const q=new T.Mesh(new T.TorusGeometry(.024,.0048,8,18),ringM);q.castShadow=true;G.add(q);return q});
  const link=[[1,1],[-1,1],[-1,-1],[1,-1]];G.link=link.map(([s,f])=>V(.25*s,2.42,-.02+.13*f));
  // schultern: Funktion s -> Weltpunkt; griff {l,r}: Weltpunkte, durch die der vordere Gurt läuft
  G.setze=(t,o={})=>{const schl=o.schlaff||0;for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const k=(j*(NA+1)+i)*3,p=punkt(i%NA,Math.max(.012,j/NR),t,o);P[k]=p[0];P[k+1]=p[1];P[k+2]=p[2]}g.attributes.position.needsUpdate=true;g.computeVertexNormals();
    {const N=g.attributes.normal.array;for(let j=0;j<=NR;j++){const a=j*(NA+1)*3,c=(j*(NA+1)+NA)*3;for(let e=0;e<3;e++){const s=N[a+e]+N[c+e];N[a+e]=N[c+e]=s/2}}}
    G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert();const zu=o.offen??1;
    if(leinen){G.L=[];for(let i=0;i<BAHNEN;i++){const k=((NR)*(NA+1)+i*S)*3,q=V(P[k],P[k+1],P[k+2]),a=i/BAHNEN*Math.PI*2,qi=Math.sin(a)>=0?(Math.cos(a)>=0?0:3):(Math.cos(a)>=0?1:2),A=G.link[qi];const mi=A.clone().lerp(q,.5);const zit=.006*Math.sin(t*37+i*2.1)+schl*.25*rausch(i*.7,t*1.6,3);mi.x+=zit+schl*.1*Math.cos(a);mi.z+=.006*Math.cos(t*41+i*1.3)+schl*.2*rausch(i*.9,t*1.4,8);
      for(const [p,c] of [[A,mi],[mi,q]]){const d=c.clone().sub(p),l=d.length();const h=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));G.L.push({p:p.clone().lerp(c,.5).toArray(),r:[h.x,h.y,h.z],s:[.0042,l,.0042]})}}le.setze(t)}
    if(o.schultern)link.forEach(([s,f],k)=>{const A=o.schultern(s).applyMatrix4(inv).add(V(0,0,f*.018)),E=G.link[k],gr=f>0&&o.griff?.[s>0?'l':'r'];const pk=[];if(gr){const q=(gr.isVector3?gr:V(...gr)).clone().applyMatrix4(inv);const c=new T.CatmullRomCurve3([A,A.clone().lerp(q,.5).add(V(.018*s,0,0)),q,E],false,'centripetal');for(let i=0;i<=14;i++)pk.push(c.getPoint(i/14))}else for(let i=0;i<=14;i++)pk.push(A.clone().lerp(E,i/14).add(V(.012*s*Math.sin(i/14*Math.PI),0,0)));
      rg[k].setze(pk,V(0,0,1));ringe[k].position.copy(E);ringe[k].rotation.set(0,Math.PI/2,0)})};
  G.punkt=punkt;return G}

// Schirm, der über einem Wipfel hängt: Länge entlang des Stoffs bleibt erhalten, Falten laufen nach unten zusammen. Ursprung = Wipfelspitze
export function behang(b,{L=3.3,eltern}={}){const g=new T.BufferGeometry(),n=(NA+1)*(NR+1),P=new Float32Array(n*3),U=new Float32Array(n*2),I=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const k=j*(NA+1)+i;U[k*2]=i/S;U[k*2+1]=j/NR*2;if(j<NR&&i<NA){const c=k+NA+1;I.push(k,c,k+1,k+1,c,c+1)}}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,kappMat());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;(eltern||b.s).add(m);
  const Y=[0],ns=60;for(let i=1;i<=ns;i++){const s=(i-.5)/ns*L*1.35,r=1.02*Math.exp(-s/1.75);Y.push(Y[i-1]+L*1.35/ns*Math.sqrt(Math.max(.02,1-r*r)))}const yv=s=>{const x=clamp(s/(L*1.35))*ns,i=Math.min(ns-1,Math.floor(x));return lerp(Y[i],Y[i+1],x-i)};
  m.ort=(i,v,t,f=1)=>{const a=(i%NA)/NA*Math.PI*2,wo=Math.pow(Math.abs(Math.sin(Math.PI*(i/S%1))),.75);const s=v*L*(1+.26*Math.cos(a-.55)+.10*Math.sin(3*a)),z=1-f;let r=1.785*(1-Math.exp(-s/1.75))*(1+z*.55),y=-yv(s)*(1-.42*z)+z*1.1;const fa=.40*Math.sin(6*a+.7+.5*v)+.20*Math.sin(11*a+2-.7*v)+.10*Math.sin(17*a+v*3);r*=1+v*fa*(.5+.5*v)*f+.045*wo*v;const fl=v*v*(.10*Math.sin(t*5.2+a*4+v*3)+.06*Math.sin(t*9.1+a*7))*(1+2*z);r+=fl;y+=fl*.6+.10*wo*v*v+.14*v*Math.sin(5*a+1);return[Math.sin(a)*r+.10*v*v*Math.sin(t*2.1),y+.10,Math.cos(a)*r]};
  m.setze=(t,f=1)=>{for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const k=(j*(NA+1)+i)*3,p=m.ort(i,Math.max(.012,j/NR),t,f);P[k]=p[0];P[k+1]=p[1];P[k+2]=p[2]}g.attributes.position.needsUpdate=true;g.computeVertexNormals();const N=g.attributes.normal.array;for(let j=0;j<=NR;j++){const a=j*(NA+1)*3,c=(j*(NA+1)+NA)*3;for(let e=0;e<3;e++){const s=N[a+e]+N[c+e];N[a+e]=N[c+e]=s/2}}};return m}
