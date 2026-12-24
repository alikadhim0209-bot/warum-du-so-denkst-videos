// Bausteine für die Naht: Hautblock im Schnitt, geflochtener Faden, Fasern, Zellen, Wasser, Kette. Makro-Maßstab: 1 Einheit ≈ 1 mm im Block.
import {T,V,lerp,clamp,stufe,zufall,rausch as r0,malTex} from 'fakten3d';
const rausch=(x,y,z=0)=>.5+.5*r0(x,y,z); // 0..1
import {netz,smin,smax,kugel,ellipsoid,kapsel} from 'sdf';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const C=new Map();export const merk=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};
const PI=Math.PI,F=h=>new T.Color(h);
const fbm=(x,y,z=0)=>rausch(x,y,z)*.55+rausch(x*2.1+5,y*2.1,z)*.28+rausch(x*4.3,y*4.3+9,z)*.17;
// ---------- Schichten ----------
export const H=2.5,TIEF=1.5; // Blockhöhe, Tiefe des Schnitts
const epi=(x,z=0)=>-.20-.055*Math.sin(x*9.5+1.3*Math.sin(x*2.3+z))-.02*Math.sin(x*23);
const fettG=(x)=>-1.62-.10*Math.sin(x*1.9+.6)-.05*Math.sin(x*4.7);
// Öffnung: Anteil je Höhe (oben 1, unten 0)
export const profil=y=>{const u=clamp((y+TIEF)/TIEF);return Math.pow(u,.62)};
export const vers=(x,y,gap)=>x+(x<0?-1:1)*gap*profil(y)*stufe(2.6,.0,Math.abs(x)*.75);
function farbeSchnitt(x,y,z){const e=epi(x,z),f=fettG(x);let c;
  if(y>e){const u=y/e;c=u<.3?F('#ffdcb6'):F('#f0ab86').lerp(F('#d27a5e'),stufe(.45,1,u));const k=rausch(x*42,y*42,3);c.multiplyScalar(.92+.22*k);if(u<.3)c.multiplyScalar(1.0+.14*rausch(x*9,y*90,1))}
  else if(y>f){const s=fbm(x*2.2+.9*rausch(x*1.3,y*1.3,4),y*13+2.4*Math.sin(x*2.1+rausch(x*2,y*2,8)*3),2);c=F('#f09a8c').lerp(F('#ffd8c6'),clamp((s-.30)*2.6));c.lerp(F('#d8807a'),.30*stufe(e-.28,e,y));c.lerp(F('#eeb39c'),.4*stufe(f+.4,f,y))}
  else c=F('#ffc04a').multiplyScalar(.95+.3*fbm(x*3,y*3,1));
  return c}
const tex=()=>malTex('naht-schnitt',1500,940,(g,w,h)=>{const d=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=farbeSchnitt((i/w-.5)*5,-j/h*H,0).convertLinearToSRGB(),k=(j*w+i)*4;d.data[k]=c.r*255;d.data[k+1]=c.g*255;d.data[k+2]=c.b*255;d.data[k+3]=255}g.putImageData(d,0,0)});
const texB=()=>malTex('naht-relief',1500,940,(g,w,h)=>{const d=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i/w-.5)*5,y=-j/h*H;let v;if(y>epi(x))v=.5+.5*(rausch(x*42,y*42,3)-.5);else v=fbm(x*2.6+.9*rausch(x*1.3,y*1.3,4),y*19+3.2*Math.sin(x*2.1+rausch(x*2,y*2,8)*3),2);const k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=clamp(v)*255;d.data[k+3]=255}g.putImageData(d,0,0)},{farbe:false});
const texH=()=>malTex('naht-haut',1024,1024,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let r=0;r<3;r++)for(let i=0;i<70;i++){const a=[.5,-.62,1.7][r]+(zufall(i,r)-.5)*.3,x=zufall(i,r+3)*w,y=zufall(i,r+6)*h;g.strokeStyle=`rgba(20,20,20,${.20+.25*zufall(i,r+9)})`;g.lineWidth=1.5+3*zufall(i,r+12);g.beginPath();const l=w*.32,c=Math.cos(a),s=Math.sin(a);g.moveTo(x-c*l,y-s*l);g.quadraticCurveTo(x+s*40*(zufall(i,20)-.5),y-c*40,x+c*l,y+s*l);g.stroke()}for(let i=0;i<260;i++){const x=zufall(i,30)*w,y=zufall(i,31)*h,q=2+4*zufall(i,32),G=g.createRadialGradient(x,y,0,x,y,q*2);G.addColorStop(0,'rgba(0,0,0,.75)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(x-q*2,y-q*2,q*4,q*4)}},{farbe:false,wdh:[1.4,1.4]});
// weiches Durchleuchten: heller Rand + Grundglut
export function weich(m,{rand='#ff9a7a',st=.35,pot=2.2}={}){const U={uRd:{value:F(rand)},uRs:{value:st}};m.userData.rand=U;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform vec3 uRd;uniform float uRs;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=uRd*uRs*pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),${pot.toFixed(2)});`)};m.customProgramCacheKey=()=>'weich'+pot;return m}
export const W2=2.05,Z2=1.15; // halbe Breite und Tiefe
const LR=.13; // Rundung der Wundlippe
const lippe=x=>{const a=Math.abs(x);return a>LR?0:-(LR-Math.sqrt(Math.max(0,LR*LR-(LR-a)*(LR-a))))};
export class Hautblock extends T.Group{
  // breite/tiefe des Blocks fest; gap = halbe Öffnung oben
  constructor(b,{fett=true,fasern=true,gefaesse=true,hautfarbe='#e3ac8d'}={}){super();this.b=b;this.netze=[];
    const mS=weich(new T.MeshPhysicalMaterial({map:tex(),bumpMap:texB(),bumpScale:5,roughness:.52,clearcoat:.35,clearcoatRoughness:.38,side:T.DoubleSide}),{rand:'#ff8f78',st:.22});
    const mO=weich(new T.MeshPhysicalMaterial({color:hautfarbe,bumpMap:texH(),bumpScale:2.6,roughness:.5,sheen:.4,sheenColor:F('#ffb79a'),side:T.DoubleSide}),{rand:'#ff9d80',st:.22});
    const lap=(nu,nv,f,uv,m,aus)=>{const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);P.push(...p);U.push(...uv(...p))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}const g=new T.BufferGeometry();{const m0=(nv>>1)*(nu+1)+(nu>>1),A=V(...P.slice(m0*3,m0*3+3)),e1=V(...P.slice(m0*3+3,m0*3+6)).sub(A),e2=V(...P.slice((m0+nu+1)*3,(m0+nu+1)*3+3)).sub(A);if(e1.cross(e2).dot(V(...aus))<0)for(let i=0;i<I.length;i+=3){const k=I[i];I[i]=I[i+1];I[i+1]=k}}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.userData.ruhe=new Float32Array(P);q.frustumCulled=false;this.add(q);this.netze.push(q);return q};
    const uvS=(x,y,z)=>[(x+z*.7)/5+.5,1+y/H];
    const beule=(x,y,z)=>{const e=epi(x,z),f=fettG(x);return y<f?-.02:.035*(fbm(x*2.6,y*9,2)-.5)+.03*stufe(e+.03,e-.05,y)*0};
    for(const s of [-1,1]){const X=u=>s*(.0001+W2*(s>0?u:1-u)),y0=x=>lippe(x);
      const yv=(x,v)=>{const t=y0(x);return t-v*(H+t)};
      lap(120,130,(u,v)=>{const x=X(u),y=yv(x,v);return[x,y,Z2+beule(x,y,0)]},uvS,mS,[0,0,1]);            // Schnittfläche vorn
      lap(70,60,(u,v)=>{const x=s*(.0001+W2*Math.pow(s>0?u:1-u,1.5)),z=Z2-v*2*Z2;return[x,y0(x)+.012*(fbm(x*2,z*2)-.5)*stufe(.1,.4,Math.abs(x)),z]},(x,y,z)=>[x*.25,z*.25],mO,[0,1,0]);
      lap(40,90,(u,v)=>{const z=s>0?Z2-u*2*Z2:-Z2+u*2*Z2;const y=-LR-v*(H-LR);return[s*(.0001+.07*Math.abs(fbm(z*3,y*6,7))*stufe(-TIEF,-.3,y)*stufe(-LR,-LR-.1,y)),y,z]},uvS,mS,[-s,0,0]);  // Wundwand
      lap(12,60,(u,v)=>{const z=s>0?-Z2+u*2*Z2:Z2-u*2*Z2;return[s*W2,-v*H,z]},uvS,mS,[s,0,0])}
    for(const q of this.netze)q.geometry.computeVertexNormals();
    if(fett){this.fett=this._viele(330,new T.IcosahedronGeometry(1,3),weich(new T.MeshPhysicalMaterial({color:'#f3c55c',roughness:.28,clearcoat:.7,clearcoatRoughness:.25}),{rand:'#fff0a8',st:.55}),i=>{const sx=(i%22+.5+(zufall(i,2)-.5)*.75)/22*2*W2-W2,r=.10+.05*zufall(i,3),y=lerp(fettG(sx)-.10,-H+.07,((i/22|0)%5+.5*zufall(i,4)+.1)/4.4);if(i>=220){const k=i-220,z=Z2-((k%11)+.5)/11*2*Z2,yy=lerp(fettG(W2)-.1,-H+.07,(k/22|0)/4.2);return{p:[(k%22)<11?W2:-W2,yy,z],s:[r*.7,r,r*1.1]}}return{p:[sx,y,Z2-.03-.05*zufall(i,5)],s:[r*1.12,r,r*.85],r:[0,0,zufall(i,6)*3]}})}
    if(fasern){this.fasern=this._viele(620,wellGeo(),weich(new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.4,clearcoat:.4}),{rand:'#ffd9c4',st:.26}),i=>{const L=.45+.75*zufall(i,3),s=i%2?1:-1,x=s*(L*.5+.03+zufall(i,1)*(W2-L-.02)),y=lerp(-.34,fettG(x)+.10,zufall(i,2));return{p:[x,y,Z2+.006+.012*zufall(i,7)],s:[L,.010+.017*zufall(i,5)**2,.020],r:[0,0,(zufall(i,4)-.5)*.55*(i%5?1:2)]}});const f=['#f6c3ae','#eda593','#ffd8c6','#e58d80','#f9cbb0'].map(F);for(let i=0;i<620;i++)this.fasern.setColorAt(i,f[i%5])}
    if(gefaesse){const m=weich(new T.MeshPhysicalMaterial({color:'#c44a4a',roughness:.3,clearcoat:.8}),{rand:'#ff9a90',st:.4}),m2=weich(new T.MeshPhysicalMaterial({color:'#5a6fb0',roughness:.3,clearcoat:.8}),{rand:'#a8b8ff',st:.4});this.adern=[];
      const ad=(P,r,mm)=>{const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p))),60,r,10),mm);q.castShadow=true;q.userData.ruhe=q.geometry.attributes.position.array.slice();this.add(q);this.netze.push(q)};
      for(const s of [-1,1]){ad([[s*W2,-1.40,Z2+.01],[s*1.5,-1.33,Z2+.03],[s*.95,-1.42,Z2+.02],[s*.55,-1.30,Z2+.0]],.030,m);ad([[s*W2,-1.52,Z2+.01],[s*1.4,-1.48,Z2+.03],[s*.8,-1.55,Z2+.02],[s*.6,-1.6,Z2-.02]],.034,m2);
        for(const [x,h] of [[1.72,-.36],[1.22,-.34],[.72,-.38]]){ad([[s*x,-1.37,Z2+.015],[s*(x+.05),-.9,Z2+.03],[s*(x-.02),h-.06,Z2+.03],[s*(x+.035),h,Z2+.03],[s*(x+.08),h-.06,Z2+.03],[s*(x+.13),-.9,Z2+.03],[s*(x+.12),-1.48,Z2+.01]],.0125,s>0?m:m2)}}}
    this.gap=-1;this.setze(0)}
  _viele(n,geo,mat,fn){const m=new T.InstancedMesh(geo,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const o=new T.Object3D(),L=Array.from({length:n},(_,i)=>fn(i));m.setze=g=>{L.forEach((q,i)=>{o.position.set(vers(q.p[0],q.p[1],g),q.p[1],q.p[2]);o.rotation.set(...(q.r||[0,0,0]));o.scale.set(...q.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true};this.add(m);return m}
  setze(gap){if(gap===this.gap)return this;this.gap=gap;for(const q of this.netze){const r=q.userData.ruhe,p=q.geometry.attributes.position;for(let i=0;i<p.count;i++)p.array[i*3]=vers(r[i*3],r[i*3+1],gap);p.needsUpdate=true}this.fett?.setze(gap);this.fasern?.setze(gap);return this}
}
// gewellte Einheitsfaser entlang x (Länge 1, Radius 1 in y/z)
export const wellGeo=(w=1.0,n=26)=>merk('well'+w+n,()=>{const g=new T.CylinderGeometry(1,1,1,8,n,false);g.rotateZ(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=1-.55*Math.pow(Math.abs(x)*2,5);p.setY(i,p.getY(i)*k+w*1.1*Math.sin(x*13));p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g});
// gedrehtes Seil als Einheitsfaser entlang x: drei Stränge, leicht gewellt, Enden verjüngt
export const seilGeo=(w=.55,dreh=7)=>merk('seil'+w+dreh,()=>mergeGeometries([0,1,2].map(s=>{const g=new T.CylinderGeometry(.62,.62,1,7,56,false);g.rotateZ(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),k=1-.6*Math.pow(Math.abs(x)*2,7),a=s/3*2*PI+x*dreh*2*PI;p.setY(i,(p.getY(i)+Math.cos(a)*.56)*k+w*1.1*Math.sin(x*11));p.setZ(i,(p.getZ(i)+Math.sin(a)*.56)*k)}g.computeVertexNormals();return g})));
// ---------- Faden: geflochten aus Bündeln ----------
const fadenTex=()=>malTex('naht-faden',128,256,(g,w,h)=>{g.fillStyle='#999';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const x=i/16*w;const G=g.createLinearGradient(x,0,x+w/16,0);G.addColorStop(0,'#222');G.addColorStop(.5,'#fff');G.addColorStop(1,'#222');g.fillStyle=G;g.fillRect(x,0,w/16,h)}},{farbe:false});
export const fadenMat=(farbe='#7a4fd0',x={})=>weich(new T.MeshPhysicalMaterial({color:farbe,roughness:.36,clearcoat:.45,clearcoatRoughness:.3,bumpMap:fadenTex(),bumpScale:2,...x}),{rand:'#d9c4ff',st:.5});
export class Faden extends T.Mesh{
  constructor(r,mat,{seg=140,n=3,rund=8,dreh=5}={}){const g=new T.BufferGeometry(),v=(seg+1)*(rund+1)*n,I=[],U=new Float32Array(v*2);for(let s=0;s<n;s++)for(let i=0;i<=seg;i++)for(let j=0;j<=rund;j++){const a=(s*(seg+1)+i)*(rund+1)+j;U[a*2]=j/rund*2;U[a*2+1]=i/6;if(i<seg&&j<rund)I.push(a,a+1,a+rund+1,a+1,a+rund+2,a+rund+1)}
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);super(g,mat);Object.assign(this,{r,seg,n,rund,dreh});this.castShadow=this.receiveShadow=true;this.frustumCulled=false}
  // punkte: Kontrollpunkte; von/bis: gezeigter Abschnitt 0..1; dick: Faktor oder Funktion(u)
  setze(punkte,{von=0,bis=1,dick=1,spannung=.5}={}){const c=new T.CatmullRomCurve3(punkte.map(p=>p.isVector3?p:V(...p)),false,'catmullrom',spannung),{seg,n,rund,r}=this,P=this.geometry.attributes.position,N=this.geometry.attributes.normal;c.arcLengthDivisions=Math.max(100,punkte.length*16);const L=c.getLength();
    const Q=[];for(let i=0;i<=seg;i++)Q.push(c.getPointAt(lerp(von,bis,i/seg)));const tg=i=>Q[Math.min(seg,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize();let t0=tg(0),nn=Math.abs(t0.y)<.9?V(0,1,0):V(1,0,0);nn.addScaledVector(t0,-nn.dot(t0)).normalize();const bb=V(),q=V(),e=V();
    for(let i=0;i<=seg;i++){const t=tg(i);nn.addScaledVector(t,-nn.dot(t)).normalize();bb.crossVectors(t,nn);const u=lerp(von,bis,i/seg),d=r*(typeof dick==='function'?dick(u):dick);
      for(let s=0;s<n;s++){const a=s/n*2*PI+u*L/r/this.dreh*1.6,rr=n>1?d*.52:0,rs=n>1?d*.56:d,cx=Math.cos(a)*rr,cy=Math.sin(a)*rr;
        for(let j=0;j<=rund;j++){const w=j/rund*2*PI+a,x=Math.cos(w),y=Math.sin(w),k=((s*(seg+1)+i)*(rund+1)+j)*3;e.copy(nn).multiplyScalar(x).addScaledVector(bb,y);q.copy(Q[i]).addScaledVector(nn,cx).addScaledVector(bb,cy).addScaledVector(e,rs);P.array[k]=q.x;P.array[k+1]=q.y;P.array[k+2]=q.z;N.array[k]=e.x;N.array[k+1]=e.y;N.array[k+2]=e.z}}}
    P.needsUpdate=N.needsUpdate=true;this.kurve=c;return this}
}
// Fadenschlaufe um den Spalt in Ebene z. zug 0 = locker, 1 = fest. riss: Abstand der gerissenen Enden (0 = heil)
export function schlaufe(gap,z,zug=1,{weite=.62,unten=-1.22,vorn=0}={}){const hx=y=>vers(weite,y,gap),l=(1-zug);
  return[[-.02,.075+.42*l,z+.03],[-.22,.10+.52*l,z],[-hx(0)*.72,.09+.35*l,z],[-hx(0)-.03,.03+.08*l,z],[-hx(-.3)-.05,-.32,z+vorn],[-hx(-.8)+.02,-.82,z+vorn],[-.32,unten+.03,z+vorn],[0,unten-.03,z+vorn],[.32,unten+.03,z+vorn],[hx(-.8)-.02,-.82,z+vorn],[hx(-.3)+.05,-.32,z+vorn],[hx(0)+.03,.03+.08*l,z],[hx(0)*.72,.09+.35*l,z],[.22,.10+.52*l,z],[.02,.075+.42*l,z-.03]]}
// Knoten: zwei verschlungene Ringe und zwei Enden
export class Knoten extends T.Group{constructor(r,mat,{enden=.5}={}){super();const kn=(P,o)=>{const f=new Faden(r,mat,{seg:80,...o});f.setze(P);this.add(f);return f};const R=r*2.1;
    kn([[-R*1.5,0,0],[-R*.8,R*.9,R*.5],[R*.4,R*1.1,R*.7],[R*1.2,R*.2,R*.1],[R*.3,-R*.35,-R*.8],[-R*.9,R*.2,-R*.6],[-R*.6,R*1.35,-R*.1],[R*.5,R*1.6,R*.2],[R*1.5,R*.9,0]]);
    kn([[R*1.5,0,0],[R*.8,R*1.0,-R*.6],[-R*.4,R*1.2,-R*.8],[-R*1.2,R*.3,0],[-R*.3,-R*.2,R*.9],[R*.8,R*.4,R*.7],[R*.5,R*1.7,.0]]);
    if(enden){kn([[-R*.2,R*1.1,0],[-enden*.30,R*1.3+enden*.16,.05],[-enden*.66,R*1.3+enden*.42,.10]],{seg:40});kn([[R*.2,R*1.1,0],[enden*.32,R*1.2+enden*.22,-.05],[enden*.60,R*1.2+enden*.56,-.12]],{seg:40})}}}
// ---------- Fasern durch den Spalt ----------
// liste i -> {y,z,dicke,schief}; wachs(i) 0..1 von links (gerade) oder rechts (ungerade)
export class Bruecken extends T.InstancedMesh{constructor(n,mat,fn,{geo=seilGeo(),rand=.10}={}){super(geo,mat,n);this.rand=rand;this.fn=fn;this.n=n;this.castShadow=this.receiveShadow=true;this.frustumCulled=false;this.o=new T.Object3D()}
  setze(gap,wachs,dick=1){const o=this.o;for(let i=0;i<this.n;i++){const q=this.fn(i),u=clamp(typeof wachs==='function'?wachs(i):wachs),g=gap*profil(q.y)+(q.rand??this.rand);const dy=q.schief||0,L=2*g*u,s=i%2?-1:1,cx=s*(g-L/2)*-1;o.position.set(cx,q.y+dy*cx/(g||1),q.z);o.rotation.set(zufall(i,40)*6,0,Math.atan2(dy,g||1));if(u<=.01)o.scale.setScalar(0);else o.scale.set(L,q.dicke*dick,q.dicke*dick);o.updateMatrix();this.setMatrixAt(i,o.matrix)}this.instanceMatrix.needsUpdate=true;return this}}
// ---------- Bindegewebszelle: lange Spindel mit Ausläufern ----------
export function zellGeo(k=0){return merk('zelle'+k,()=>{const z=(a,b)=>zufall(k*9+a,b);const arme=[[1,.10*(z(1,1)-.5),0],[-1,.16*(z(2,1)-.5),0],[.62,.34,.12],[-.58,-.32,.10],[.5,-.28,-.16],[-.45,.26,-.2]];
  return netz((x,y,q)=>{let d=ellipsoid(x,y,q,[0,0,0],[.40,.17,.15]);for(const [a,b,c] of arme){const m=[a*.45,b*.35,c*.6];d=smin(d,kapsel(x,y,q,[0,0,0],m,.10,.045),.12);d=smin(d,kapsel(x,y,q,m,[a,b,c],.045,.010),.05)}return d+.012*(rausch(x*9,y*9,q*9+k)-.5)},[[-1.15,-.55,-.45],[1.15,.55,.45]],.026)})}
export const zellMat=(farbe='#3fb6a8',{deck=.62,rand='#b8fff0',st=1.1}={})=>{const m=weich(new T.MeshPhysicalMaterial({color:farbe,roughness:.22,clearcoat:.8,clearcoatRoughness:.2,transparent:true,opacity:deck,depthWrite:true}),{rand,st,pot:1.7});return m};
export class Zelle extends T.Group{constructor(k,mat,kern){super();this.m=new T.Mesh(zellGeo(k),mat);this.m.castShadow=true;this.m.renderOrder=2;this.kn=new T.Mesh(merk('kern',()=>new T.SphereGeometry(.105,24,16)),kern);this.kn.scale.set(1.35,.9,.85);this.add(this.kn,this.m)}
  kriech(t,ph=0){const s=Math.sin(t*3.4+ph);this.m.scale.set(1+.12*s,1-.09*s,1-.07*s);this.kn.position.x=.05*Math.sin(t*3.4+ph-.9);return this}}
// ---------- Wasser ----------
export const wasserGeo=()=>merk('h2o',()=>{const f=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)F(c).toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};const h=s=>f(new T.SphereGeometry(.60,20,14).translate(s*.76,-.60,0),'#f4f8ff');return mergeGeometries([f(new T.SphereGeometry(1,28,20),'#2f8fe8'),h(1),h(-1)])});
export const wasserMat=()=>weich(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.14,clearcoat:1,clearcoatRoughness:.08}),{rand:'#bfe6ff',st:.7});

// Makro-Umgebung: weiche Gewebeschleier im Hintergrund (Kugelschale mit Verlauf und verschwommenen Fasern)
export function gewebeWelt(b,{innen='#ff9a80',aussen='#7a2438',r=30}={}){const t=malTex('gewebe'+innen+aussen,1024,1024,(g,w,h)=>{const G=g.createRadialGradient(w/2,h*.42,30,w/2,h*.5,w*.62);G.addColorStop(0,innen);G.addColorStop(1,aussen);g.fillStyle=G;g.fillRect(0,0,w,h);g.filter='blur(7px)';for(let i=0;i<170;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,l=120+260*zufall(i,3),a=(zufall(i,4)-.5)*1.3;g.strokeStyle=i%3?'rgba(255,205,185,.13)':'rgba(90,12,40,.16)';g.lineWidth=5+18*zufall(i,5);g.beginPath();g.moveTo(x-Math.cos(a)*l,y-Math.sin(a)*l);g.quadraticCurveTo(x+40*zufall(i,6),y-50*zufall(i,7),x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
  const q=new T.Mesh(new T.PlaneGeometry(r*1.3,r*1.7),new T.MeshBasicMaterial({map:t,fog:false}));q.renderOrder=-5;b.add(q);b.hintergrund(aussen);b.effekte.push({setze(){const cam=b.cam,d=V();cam.updateMatrixWorld();cam.getWorldDirection(d);q.position.copy(cam.position).addScaledVector(d,r);q.quaternion.copy(cam.quaternion)}});return q}
// Kettenmolekül: Glieder i mit Lage; Verbindung wird als Stab gezeichnet
export function kettenTeile(){const v=weich(new T.MeshPhysicalMaterial({color:'#8a5be0',roughness:.25,clearcoat:.8}),{rand:'#e2d0ff',st:.6}),w=weich(new T.MeshPhysicalMaterial({color:'#f3efff',roughness:.25,clearcoat:.8}),{rand:'#ffffff',st:.4}),o=weich(new T.MeshPhysicalMaterial({color:'#ffb52e',roughness:.25,clearcoat:.8}),{rand:'#ffe9a8',st:.6});return{v,w,o}}

// Bühnengrund für Schnittbilder: Lichthof mit weichem Verlauf, hängt an der Kamera
export function lichtGrund(b,innen='#4fa3b5',aussen='#0e2f42',r=34){const t=malTex('grund'+innen+aussen,512,1024,(g,w,h)=>{g.fillStyle=aussen;g.fillRect(0,0,w,h);const G=g.createRadialGradient(w*.52,h*.36,10,w*.5,h*.42,h*.62);G.addColorStop(0,innen);G.addColorStop(.35,'#'+F(innen).lerp(F(aussen),.42).getHexString());G.addColorStop(1,aussen);g.fillStyle=G;g.fillRect(0,0,w,h);g.filter='blur(5px)';for(let i=0;i<34;i++){const R=8+34*zufall(i,3);g.fillStyle=`rgba(255,255,255,${.012+.03*zufall(i,4)})`;g.beginPath();g.arc(zufall(i,1)*w,zufall(i,2)*h,R,0,7);g.fill()}});
  const q=new T.Mesh(new T.PlaneGeometry(r*1.05,r*1.85),new T.MeshBasicMaterial({map:t,fog:false}));q.renderOrder=-5;b.add(q);b.hintergrund(aussen);b.effekte.push({setze(){const d=V();b.cam.updateMatrixWorld();b.cam.getWorldDirection(d);q.position.copy(b.cam.position).addScaledVector(d,r);q.quaternion.copy(b.cam.quaternion)}});return q}
