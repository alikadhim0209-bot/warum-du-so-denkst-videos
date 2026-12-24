// Bühne: Szene, Licht, Kamera, Material- und Requisiten-Helfer. Jede Szene bekommt eine eigene Buehne (b).
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {rausch} from './sdf.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const lerp=T.MathUtils.lerp,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),stufe=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const raus=u=>1-Math.pow(1-clamp(u),3),rein=u=>clamp(u)**3,feder=u=>{u=clamp(u);return u===0?0:u===1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*2.094)*-1*-1};
// Schlüsselbilder: kf(t,[[0,a],[1.2,b],...]) – Zahlen oder Arrays, weich dazwischen
export const kf=(t,k,e=u=>u*u*(3-2*u))=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=e((t-k[i-1][0])/(k[i][0]-k[i-1][0])),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((v,j)=>v+(b[j]-v)*u):a+(b-a)*u}return k[k.length-1][1]};
export const zufall=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
export {rausch,T,RoundedBoxGeometry};
const texC=new Map();
export function malTex(key,w,h,fn,{wdh=[1,1],farbe=true}={}){const k=key+wdh.join();if(texC.has(k))return texC.get(k);const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...wdh);t.anisotropy=8;texC.set(k,t);return t}
const punkte=(g,w,h,n,f)=>{for(let i=0;i<n;i++)f(zufall(i,1)*w,zufall(i,2)*h,zufall(i,3),zufall(i,4),i)};
// Oberflächen: b.stoff('beton',{wdh:[4,4]}) – alle selbst gemalt
const MUSTER={
  beton:(g,w,h)=>{g.fillStyle='#b9b4aa';g.fillRect(0,0,w,h);punkte(g,w,h,5200,(x,y,a,b)=>{g.fillStyle=a>.5?`rgba(255,255,255,${b*.12})`:`rgba(40,35,30,${b*.13})`;g.beginPath();g.arc(x,y,1+a*b*7,0,7);g.fill()})},
  asphalt:(g,w,h)=>{g.fillStyle='#5a5b5f';g.fillRect(0,0,w,h);punkte(g,w,h,9000,(x,y,a,b)=>{const v=Math.floor(50+a*110);g.fillStyle=`rgba(${v},${v},${v+4},${.25+b*.5})`;g.beginPath();g.arc(x,y,.8+b*2.2,0,7);g.fill()})},
  erde:(g,w,h)=>{g.fillStyle='#7a5637';g.fillRect(0,0,w,h);punkte(g,w,h,5000,(x,y,a,b)=>{g.fillStyle=a>.6?`rgba(170,130,90,${b*.5})`:`rgba(50,30,15,${b*.4})`;g.beginPath();g.ellipse(x,y,1+a*6,1+b*4,a*6,0,7);g.fill()})},
  sand:(g,w,h)=>{g.fillStyle='#d9b983';g.fillRect(0,0,w,h);punkte(g,w,h,9000,(x,y,a,b)=>{g.fillStyle=a>.5?`rgba(255,240,205,${b*.5})`:`rgba(140,100,55,${b*.35})`;g.fillRect(x,y,1.5+a,1.5+b)})},
  gras:(g,w,h)=>{g.fillStyle='#5d8f3a';g.fillRect(0,0,w,h);punkte(g,w,h,8000,(x,y,a,b)=>{g.strokeStyle=`hsla(${85+a*30},${40+b*25}%,${25+a*28}%,.7)`;g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+(a-.5)*9,y-6-b*10);g.stroke()})},
  holz:(g,w,h)=>{g.fillStyle='#a8713f';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=i%3?`rgba(80,42,15,${.08+zufall(i)*.2})`:`rgba(230,175,115,${zufall(i,5)*.25})`;g.lineWidth=1+zufall(i,2)*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,zufall(i,3)*h+Math.sin(x*.006*(1+(i%4))+i)*9);g.stroke()}},
  dielen:(g,w,h)=>{MUSTER.holz(g,w,h);for(let i=0;i<5;i++){g.fillStyle=`rgba(${i%2?0:255},${i%2?0:210},${i%2?0:150},.07)`;g.fillRect(0,i*h/5,w,h/5);g.fillStyle='rgba(35,15,5,.75)';g.fillRect(0,i*h/5,w,4);g.fillRect(zufall(i,9)*w,i*h/5,4,h/5)}},
  ziegel:(g,w,h)=>{g.fillStyle='#c9bba8';g.fillRect(0,0,w,h);const R=8,C=4;for(let r=0;r<R;r++)for(let c=-1;c<=C;c++){const i=r*7+((c+C)%C);g.fillStyle=`hsl(${10+zufall(i)*8},${42+zufall(i,2)*14}%,${36+zufall(i,3)*12}%)`;g.fillRect((c+(r%2)*.5)*w/C+4,r*h/R+4,w/C-8,h/R-8)}},
  fliesen:(g,w,h)=>{g.fillStyle='#c3cfd2';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<4;c++){const v=236+zufall(r*4+c)*12;g.fillStyle=`rgb(${v-6},${v},${v})`;g.fillRect(c*w/4+3,r*h/4+3,w/4-6,h/4-6)}},
  pflaster:(g,w,h)=>{g.fillStyle='#6e675e';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<=8;c++){const i=r*11+((c+8)%8),v=118+zufall(i)*50;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.beginPath();g.roundRect((c+(r%2)*.5)*w/8+4,r*h/8+4,w/8-8,h/8-8,12);g.fill()}},
  metall:(g,w,h)=>{g.fillStyle='#aeb3b8';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=`rgba(${i%2?255:60},${i%2?255:65},${i%2?255:75},${zufall(i,2)*.12})`;g.fillRect(0,zufall(i)*h,w,1+zufall(i,3)*2)}},
  rinde:(g,w,h)=>{g.fillStyle='#6b4a30';g.fillRect(0,0,w,h);for(let i=0;i<240;i++){const x=zufall(i)*w,y=zufall(i,2)*h;g.strokeStyle=i%2?'rgba(35,20,10,.55)':'rgba(165,125,90,.35)';g.lineWidth=2+zufall(i,3)*7;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+14*(zufall(i,4)-.5),y+40,x+22*(zufall(i,5)-.5),y+80,x+12*(zufall(i,6)-.5),y+90+zufall(i,7)*90);g.stroke()}},
};
let ENV=null;const umg=r=>ENV||(ENV=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture);
export class Buehne{
  constructor(renderer,W,H){this.r=renderer;this.W=W;this.H=H;this.s=new T.Scene();this.cam=new T.PerspectiveCamera(32,W/H,.02,400);this.s.environment=umg(renderer);this.s.environmentIntensity=.55;this.s.background=new T.Color('#9fc8ea')}
  add(...o){this.s.add(...o);return o[0]}
  // Licht: sonne=Richtung/Position, weite = halbe Breite des Schattenbereichs um ziel
  licht({sonne=[3,6,4],farbe='#fff0dc',staerke=3,umgebung=.55,weite=4,ziel=[0,.8,0],himmel:hi,weich=5}={}){const l=this.sonne=new T.DirectionalLight(farbe,staerke);l.position.set(...sonne).add(V(...ziel));l.target.position.set(...ziel);l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera;c.left=c.bottom=-weite;c.right=c.top=weite;c.near=.1;c.far=40;l.shadow.radius=weich;l.shadow.bias=-.0004;l.shadow.normalBias=weite*.006;this.s.add(l,l.target);this.s.environmentIntensity=umgebung;if(hi)this.s.add(new T.HemisphereLight(hi[0],hi[1],hi[2]??1));return l}
  punkt(pos,farbe='#ffd9a0',staerke=6,weite=6){const l=new T.PointLight(farbe,staerke,weite,1.6);l.position.set(...pos);this.s.add(l);return l}
  // Himmel mit Verlauf + optional Nebel in Horizontfarbe
  himmel(oben='#4f97dc',unten='#dcecf5',{nebel=0}={}){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(oben)},b:{value:new T.Color(unten)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.55,h)),1.);\n#include <colorspace_fragment>\n}'});const k=new T.Mesh(new T.SphereGeometry(180,24,16),m);k.frustumCulled=false;this.s.add(k);if(nebel)this.s.fog=new T.FogExp2(unten,nebel);return k}
  hintergrund(farbe){this.s.background=new T.Color(farbe)}
  // Studio-Hohlkehle in einer Farbe (für Nahaufnahmen/Querschnitte)
  studio(farbe='#3f7fb8',{rund=1}={}){this.hintergrund(farbe);const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push([-6-Math.sin(a)*3*rund,3*rund-Math.cos(a)*3*rund])}const g=new T.BufferGeometry(),P=[],I=[];const all=[[12,0],...pts,[-6-3*rund,30]];all.forEach(([z,y])=>P.push(-40,y,z,40,y,z));for(let i=0;i<all.length-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:farbe,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;this.s.add(m);return m}
  mat(farbe,{rau=.6,metall=0,lack=0,...x}={}){return new T.MeshPhysicalMaterial({color:farbe,roughness:rau,metalness:metall,clearcoat:lack,clearcoatRoughness:.15,...x})}
  stoff(name,{wdh=[1,1],farbe='#ffffff',rau=.85,tiefe=1.2,metall=0,...x}={}){const t=malTex(name,512,512,MUSTER[name],{wdh});return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:tiefe,color:farbe,roughness:rau,metalness:metall,...x})}
  glas(farbe='#dff3ff',{deck=.22,rau=.04}={}){return new T.MeshPhysicalMaterial({color:farbe,roughness:rau,transparent:true,opacity:deck,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.2,side:T.DoubleSide,depthWrite:false})}
  leucht(farbe,staerke=1){return new T.MeshBasicMaterial({color:new T.Color(farbe).multiplyScalar(staerke),toneMapped:false})}
  netz(geo,mat,pos,rot,eltern){const m=new T.Mesh(geo,typeof mat==='string'?this.mat(mat):mat);m.castShadow=!m.material.transparent;m.receiveShadow=true;if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);(eltern||this.s).add(m);return m}
  quader(w,h,t,mat,pos,rot,{r=.012,eltern}={}){return this.netz(new RoundedBoxGeometry(w,h,t,3,Math.min(r,w/2.01,h/2.01,t/2.01)),mat,pos,rot,eltern)}
  kugel(r,mat,pos,eltern){return this.netz(new T.SphereGeometry(r,40,28),mat,pos,null,eltern)}
  zylinder(r,h,mat,pos,rot,{oben=r,seg=48,offen=false,eltern}={}){return this.netz(new T.CylinderGeometry(oben,r,h,seg,1,offen),mat,pos,rot,eltern)}
  rohr(punkte,r,mat,{seg=64,eltern,zu=false}={}){return this.netz(new T.TubeGeometry(new T.CatmullRomCurve3(punkte.map(p=>p.isVector3?p:V(...p)),zu),seg,r,14,zu),mat,null,null,eltern)}
  dreh(profil,mat,pos,rot,{seg=64,eltern}={}){return this.netz(new T.LatheGeometry(profil.map(p=>new T.Vector2(...p)),seg),mat,pos,rot,eltern)}
  form(punkte,tiefe,mat,pos,rot,{fase=.01,loecher=[],eltern}={}){const s=new T.Shape(punkte.map(p=>new T.Vector2(...p)));loecher.forEach(l=>s.holes.push(new T.Path(l.map(p=>new T.Vector2(...p)))));return this.netz(new T.ExtrudeGeometry(s,{depth:tiefe,bevelEnabled:fase>0,bevelSize:fase,bevelThickness:fase,bevelSegments:3,curveSegments:32}),mat,pos,rot,eltern)}
  boden(mat,gr=60){const m=this.netz(new T.PlaneGeometry(gr,gr),mat,null,[-Math.PI/2,0,0]);m.castShadow=false;return m}
  // Schrift als Fläche (Schilder, Etiketten). hoehe in m. rahmen/hinter = Farben
  schrift(text,{hoehe=.12,farbe='#fff',hinter=null,rand='#111',dicke=.16,eltern,pos=[0,0,0],immerVorn=false}={}){const z=String(text).split('\n'),c=document.createElement('canvas'),g=c.getContext('2d'),F='900 120px Montserrat';g.font=F;const w=Math.max(...z.map(s=>g.measureText(s).width))+90;c.width=w;c.height=z.length*140+50;g.font=F;if(hinter){g.fillStyle=hinter;g.beginPath();g.roundRect(4,4,c.width-8,c.height-8,34);g.fill()}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';z.forEach((s,i)=>{const y=95+i*140;if(rand&&!hinter){g.strokeStyle=rand;g.lineWidth=120*dicke*1.6;g.strokeText(s,w/2,y)}g.fillStyle=farbe;g.fillText(s,w/2,y)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const h=hoehe*z.length*1.35,m=new T.Mesh(new T.PlaneGeometry(h*c.width/c.height,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:!immerVorn,side:T.DoubleSide}));if(immerVorn)m.renderOrder=20;m.position.set(...pos);(eltern||this.s).add(m);return m}
  pfeil(von,nach,farbe='#ff3b30',r=.018,{eltern}={}){const a=V(...von),d=V(...nach).sub(a),l=d.length(),g=new T.Group(),m=new T.MeshStandardMaterial({color:farbe,roughness:.4,emissive:farbe,emissiveIntensity:.35});const s=new T.Mesh(new T.CylinderGeometry(r,r,l-r*4,16),m),k=new T.Mesh(new T.ConeGeometry(r*2.6,r*5,24),m);s.position.y=(l-r*4)/2;k.position.y=l-r*2.5;g.add(s,k);g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());(eltern||this.s).add(g);return g}
  // Viele gleiche Teile: fn(i,t)->{p:[x,y,z],s:Zahl|[x,y,z],r:[x,y,z]} ; im tick .setze(t) rufen
  viele(n,geo,mat,fn,{schatten=true}={}){const m=new T.InstancedMesh(geo,typeof mat==='string'?this.mat(mat):mat,n),o=new T.Object3D();m.castShadow=m.receiveShadow=schatten;m.frustumCulled=false;m.setze=t=>{for(let i=0;i<n;i++){const q=fn(i,t);if(!q){o.scale.setScalar(0)}else{o.position.set(...q.p);o.rotation.set(...(q.r||[0,0,0]));Array.isArray(q.s)?o.scale.set(...q.s):o.scale.setScalar(q.s??1)}o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};m.setze(0);this.s.add(m);return m}
  // Kamera setzen; wackeln = Handkamera-Stärke
  kamera(pos,ziel,fov=32,{t=0,wackeln=.004,roll=0,schuettel=0}={}){const c=this.cam;c.fov=fov;c.position.set(...pos);const w=V(...pos).distanceTo(V(...ziel))*wackeln;c.position.x+=w*(Math.sin(t*1.1)+.5*Math.sin(t*2.3));c.position.y+=w*(Math.sin(t*1.4+1)+.4*Math.sin(t*2.9));if(schuettel){c.position.x+=schuettel*Math.sin(t*83);c.position.y+=schuettel*Math.sin(t*97+2)}c.lookAt(...ziel);c.rotateZ(roll);c.updateProjectionMatrix()}
}
