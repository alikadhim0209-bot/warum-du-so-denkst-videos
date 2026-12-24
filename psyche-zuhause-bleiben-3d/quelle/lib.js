import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,p)=>a+(b-a)*p;
export const ss=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const back=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const S=Math.sin,PI=Math.PI;
const INK=new T.MeshBasicMaterial({color:0x15131f,side:T.BackSide});
const grad=(()=>{const d=new Uint8Array([120,165,205,235,255]);const t=new T.DataTexture(d,5,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const mc=new Map();
export function mat(c,o={}){const k=c+JSON.stringify(o);if(!mc.has(k))mc.set(k,o.basic?new T.MeshBasicMaterial({color:c,...(delete(o={...o}).basic,o)}):new T.MeshToonMaterial({color:c,gradientMap:grad,...o}));return mc.get(k)}
export function newMat(c,o={}){return new T.MeshToonMaterial({color:c,gradientMap:grad,...o})}
function hull(g,w){let h=g.clone();for(const a of Object.keys(h.attributes))if(a!=='position')h.deleteAttribute(a);h=mergeVertices(h,1e-4);h.computeVertexNormals();const p=h.attributes.position,n=h.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);return h}
export function M(g,m,o={}){const w=o.w??.014;const me=new T.Mesh(g,typeof m==='number'?mat(m):m);me.castShadow=o.cast??true;me.receiveShadow=o.recv??true;if(w){const h=new T.Mesh(hull(g,w),INK);h.castShadow=false;me.add(h);me.ink=h}if(o.p)me.position.set(...o.p);if(o.r)me.rotation.set(...o.r);if(o.s)me.scale.set(...o.s);return me}
export const box=(x,y,z,c,o={})=>M(new RoundedBoxGeometry(x,y,z,2,Math.min(o.rad??.03,x/2.01,y/2.01,z/2.01)),c,o);
export const cyl=(a,b,h,c,o={})=>M(new T.CylinderGeometry(a,b,h,o.seg??20),c,o);
export const sph=(r,c,o={})=>{const g=new T.SphereGeometry(r,o.seg??24,o.seg2??16);if(o.gs)g.scale(...o.gs);return M(g,c,o)};
export const cap=(r,h,c,o={})=>{const g=new T.CapsuleGeometry(r,h,6,16);if(o.gs)g.scale(...o.gs);return M(g,c,o)};
export const plane=(x,y,c,o={})=>M(new T.PlaneGeometry(x,y),c,{w:0,cast:false,...o});
export const grp=(...k)=>{const g=new T.Group();k.forEach(x=>x&&g.add(x));return g};
export const at=(o,x,y,z,ry)=>{o.position.set(x,y,z);if(ry!==undefined)o.rotation.y=ry;return o};
let font;export async function loadFont(){font=await new FontLoader().loadAsync('node_modules/three/examples/fonts/helvetiker_bold.typeface.json')}
export function text3(s,size,c,o={}){const g=new TextGeometry(s,{font,size,depth:o.depth??size*.28,curveSegments:8,bevelEnabled:true,bevelSize:size*.035,bevelThickness:size*.035,bevelSegments:3});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,o.base?-b.min.y:-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2);const m=M(g,c,{w:0,...o});m.halfW=(b.max.x-b.min.x)/2;
 if(o.ol!==0){const h=new T.Mesh(g,INK);h.scale.set(1+.05*size/m.halfW*1.2,1+.09,1.12);m.add(h)}return m}
// 2D-Textur
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.redraw=(f)=>{x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true};return t}
export function rr(x,a,b,w,h,r,fill,stroke,lw=6){x.beginPath();x.roundRect(a,b,w,h,r);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.lineWidth=lw;x.strokeStyle=stroke;x.stroke()}}
export function glow(c,size,op=1){if(!glow.t)glow.t=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});const s=new T.Sprite(new T.SpriteMaterial({map:glow.t,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.scale.set(size,size,1);return s}
// ---------- Figur ----------
function limb(r,c){const g=new T.CylinderGeometry(r,r,1,12);g.translate(0,.5,0);const o=new T.Group();const m=M(g,c,{w:0});const h=new T.Mesh(new T.CylinderGeometry(r+.014,r+.014,1,12,1,true).translate(0,.5,0),INK);const j=M(new T.SphereGeometry(r,12,10),c,{w:.014});o.add(m,h,j);o.cy=[m,h];o.j=j;return o}
const UP=V(0,1,0);
function setLimb(l,a,b){const d=b.clone().sub(a),n=d.length()||1e-4;l.position.copy(a);l.quaternion.setFromUnitVectors(UP,d.divideScalar(n));l.cy.forEach(c=>c.scale.set(1,n,1))}
function ik(a,t,l1,l2,pole){let d=t.clone().sub(a),n=d.length();const mx=(l1+l2)*.999;if(n>mx){d.multiplyScalar(mx/n);n=mx}const e=a.clone().add(d);const u=d.clone().normalize();const x=(l1*l1-l2*l2+n*n)/(2*n);const h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return[a.clone().addScaledVector(u,x).addScaledVector(p,h),e]}
const HR=.4;
function onHead(x,y,lift=.004){const sx=x/1.06;return V(x,y,Math.sqrt(Math.max(.001,HR*HR-sx*sx-y*y))+lift)}
function arc(w,curv,th,c,y=0,x0=0){const p=[];for(let i=0;i<=10;i++){const u=i/5-1;p.push(onHead(x0+u*w,y-curv*(1-u*u),.004))}return M(new T.TubeGeometry(new T.CatmullRomCurve3(p),14,th,6),c,{w:0,cast:false})}
function fillMouth(w,h,c){const s=new T.Shape();s.moveTo(-w,0);s.quadraticCurveTo(0,h*.12,w,0);s.quadraticCurveTo(w*.8,-h,0,-h);s.quadraticCurveTo(-w*.8,-h,-w,0);const g=new T.ShapeGeometry(s,14);const p=g.attributes.position;for(let i=0;i<p.count;i++){const q=onHead(p.getX(i),p.getY(i)-.12,.008);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return M(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}),{w:0,cast:false})}
const BK=new T.MeshBasicMaterial({color:0x17141f}),WH=new T.MeshBasicMaterial({color:0xffffff});
export class Char{
 constructor(o={}){
  const c=this.c={skin:0xfff3ea,hair:0x2a2230,top:0x3f9c6b,leg:0x59607a,shoe:0xe8e2d8,style:'short',...o};
  this.g=new T.Group();this.tor=new T.Group();this.g.add(this.tor);
  const f=c.fat??1;
  const pts=[[0,-.1],[.15,-.09],[.215,-.02],[.225,.08],[.2,.25],[.165,.38],[.1,.45],[0,.47]].map(p=>new T.Vector2(p[0]*f,p[1]));
  const bg=new T.LatheGeometry(new T.SplineCurve(pts).getPoints(20),22);bg.scale(1,1,.82);this.body=M(bg,c.top);this.tor.add(this.body);
  if(c.hood){this.tor.add(M(new T.TorusGeometry(.14,.055,10,20).scale(1,1,1),c.top,{p:[0,.42,-.03],r:[1.25,0,0]}));this.tor.add(box(.2,.1,.04,c.top,{p:[0,.09,.17],rad:.02,w:.008,r:[-.05,0,0]}));}
  if(c.coat){this.tor.add(box(.05,.36,.02,0xffffff,{p:[0,.2,.175],w:0,r:[-.1,0,0]}));this.tor.add(box(.055,.2,.025,0xb03a48,{p:[0,.3,.17],w:.006,r:[-.16,0,0]}))}
  if(c.tie)this.tor.add(box(.055,.22,.02,c.tie,{p:[0,.27,.172],w:.006,r:[-.16,0,0]}));
  if(c.belt)this.tor.add(sph(.07,c.belt,{p:[0,.3,.17]}));
  this.head=new T.Group();this.head.position.y=.47;this.tor.add(this.head);
  const H=this.H=new T.Group();H.position.y=.33;this.head.add(H);
  H.add(sph(HR,c.skin,{gs:[1.06,1,1],seg:32,seg2:24,w:.018}));
  H.add(sph(.06,c.skin,{p:[-.42,-.04,0]}),sph(.06,c.skin,{p:[.42,-.04,0]}));
  // Gesicht
  const E=this.eyes=[];for(const s of[-1,1]){const e=new T.Group();e.position.copy(onHead(s*.145,.0,-.012));e.lookAt(e.position.clone().multiplyScalar(2));const b=new T.Mesh(new T.SphereGeometry(.058,16,12).scale(1,1.4,.42),BK);const w=new T.Mesh(new T.SphereGeometry(.018,8,8),WH);w.position.set(.018,.035,.022);const w2=new T.Mesh(new T.SphereGeometry(.009,8,8),WH);w2.position.set(-.016,-.03,.022);e.add(b,w,w2);H.add(e);E.push(e);e.base=e.position.clone()}
  this.closed=[-1,1].map(s=>{const a=arc(.062,.03,.013,BK,.0,s*.145);H.add(a);return a});
  this.happy=[-1,1].map(s=>{const a=arc(.062,-.045,.013,BK,-.02,s*.145);H.add(a);return a});
  this.brow=[-1,1].map(s=>{const m=new T.Mesh(new T.CapsuleGeometry(.014,.085,4,8).rotateZ(PI/2),c.hair===0xffffff?mat(0xb9b9c4):BK);const g=new T.Group();g.position.copy(onHead(s*.15,.15,.01));g.rotation.x=-.35;g.add(m);H.add(g);g.y0=g.position.y;return g});
  const ck=new T.MeshBasicMaterial({color:c.cheek??0xf3a6a0,transparent:true,opacity:.6,depthWrite:false});
  for(const s of[-1,1]){const m=new T.Mesh(new T.CircleGeometry(.05,18),ck);m.position.copy(onHead(s*.235,-.095,.006));m.lookAt(m.position.clone().multiplyScalar(3));H.add(m)}
  const y=-.13;this.m={smile:arc(.075,.045,.012,BK,y),flat:arc(.055,0,.012,BK,y),sad:arc(.065,-.04,.012,BK,y-.04),smirk:arc(.05,.03,.012,BK,y,.04),grin:fillMouth(.095,.1,0x5b1f2c),small:arc(.028,.014,.012,BK,y)};
  const om=new T.Mesh(new T.SphereGeometry(.042,14,12).scale(.85,1.2,.3),new T.MeshBasicMaterial({color:0x5b1f2c}));om.position.copy(onHead(0,y,-.002));om.rotation.x=.3;this.m.o=om;Object.values(this.m).forEach(k=>H.add(k));
  this.hairG=new T.Group();H.add(this.hairG);this.mkHair(c);
  if(c.glasses){for(const s of[-1,1])H.add(M(new T.TorusGeometry(.085,.011,8,24),BK,{w:0,p:onHead(s*.145,.0,.045).toArray(),r:[0,s*.33,0]}));H.add(M(new T.CylinderGeometry(.01,.01,.12,6).rotateZ(PI/2),BK,{w:0,p:[0,.01,.43]}))}
  if(c.beard){const b=new T.SphereGeometry(.4,24,14,0,PI*2,PI*.62,PI*.38);b.scale(1.1,1.08,1.08);H.add(M(b,c.hair,{w:.012}))}
  // Arme/Beine
  this.a=[-1,1].map(s=>({s,u:limb(.062,c.top),l:limb(.058,c.sleeve??c.top),h:sph(.075,c.skin)}));
  this.b=[-1,1].map(s=>({s,u:limb(.085,c.skirt?c.skin:c.leg),l:limb(.075,c.skirt?c.skin:c.leg),f:grp(M(new T.SphereGeometry(.1,18,12).scale(.85,.68,1.45).translate(0,0,.05),c.shoe))}));
  if(c.skirt){const s=M(new T.CylinderGeometry(.2,.32,.3,20),c.skirt,{p:[0,-.12,0]});this.tor.add(s)}
  this.a.concat(this.b).forEach(l=>this.g.add(l.u,l.l,l.h||l.f));
  this.scale=c.scale??1;this.g.scale.setScalar(this.scale);this.pose({});this.face('smile');
 }
 mkHair(c){const G=this.hairG,h=c.hair;const capH=(k,tilt,th=PI*.5)=>{const g=new T.SphereGeometry(HR*k,30,16,0,PI*2,0,th);g.scale(1.07,1.02,1.03);return M(g,mat(h,{side:T.DoubleSide}),{w:.014,r:[tilt,0,0]})};
  if(c.style==='short'){G.add(capH(1.07,-.42,PI*.53));for(const[x,y,z,r]of[[.0,.41,.12,.1],[.13,.37,.16,.085],[-.13,.37,.16,.085],[.22,.27,.2,.07],[-.22,.27,.2,.07]])G.add(sph(r,h,{p:[x,y,z],gs:[1.2,.7,1]}))}
  if(c.style==='long'){G.add(capH(1.08,-.38,PI*.55));const b=M(new T.SphereGeometry(.42,24,18).scale(1.08,1.25,.72),h,{p:[0,-.12,-.14]});G.add(b);for(const s of[-1,1])G.add(M(new T.CapsuleGeometry(.07,.3,6,12),h,{p:[s*.4,-.14,.04],r:[0,0,s*.08]}))}
  if(c.style==='bun'){G.add(capH(1.07,-.4,PI*.54));G.add(sph(.15,h,{p:[0,.47,-.12]}))}
  if(c.style==='curly'){for(let i=0;i<26;i++){const a=i*2.4,y=1-i/25*1.05,r=Math.sqrt(1-y*y);const z=S(a)*r;if(z>.2&&y<.5)continue;G.add(sph(.125,h,{seg:12,seg2:8,p:[Math.cos(a)*r*.41,y*.38+.03,z*.38-.04]}))}}
  if(c.style==='bald'){for(const s of[-1,1])for(let i=0;i<3;i++)G.add(sph(.09,h,{p:[s*(.36-.02*i),.04-.02*i,-.1-.1*i]}))}
  if(c.style==='side'){G.add(capH(1.07,-.5,PI*.52));G.add(M(new T.SphereGeometry(.2,18,12).scale(1.35,.6,.8),h,{p:[.1,.33,.2],r:[.3,0,-.3]}))}
  if(c.hat){const k=grp(M(new T.ConeGeometry(.14,.32,18),c.hat),sph(.05,0xffe27a,{p:[0,.17,0]}));k.position.set(.06,.55,0);k.rotation.z=-.15;H0(G,k)}
  if(c.beanie){const g=new T.SphereGeometry(HR*1.12,28,14,0,PI*2,0,PI*.42);G.add(M(g,c.beanie,{r:[-.16,0,0]}));G.add(M(new T.TorusGeometry(HR*1.07,.05,10,28),c.beanie,{p:[0,.12,-.02],r:[PI/2-.16,0,0]}));G.add(sph(.09,0xffffff,{p:[0,.48,-.07]}))}
  function H0(a,b){a.add(b)}}
 face(m,e={}){const o={open:1,brow:0,by:0,lx:0,ly:0,eye:'open',...e};for(const k in this.m)this.m[k].visible=k===m;
  const op=o.eye==='open'&&o.open>.12;this.eyes.forEach(x=>{x.visible=op;x.scale.set(1,o.open,1);x.position.copy(x.base);x.position.x+=o.lx*.035;x.position.y+=o.ly*.03});
  this.closed.forEach(x=>x.visible=!op&&o.eye!=='happy');this.happy.forEach(x=>x.visible=o.eye==='happy');
  this.brow.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=s*o.brow;b.position.y=b.y0+o.by*.05})}
 // Pose: hip, lean, roll, twist, hr (Kopf), Haende hl/hrt, Fuesse
 pose(p){const o={hip:[0,.52,0],lean:0,roll:0,tw:0,nod:0,turn:0,tilt:0,l:[-.34,.55,.08],r:[.34,.55,.08],fl:[-.12,.07,0],fr:[.12,.07,0],fp:0,kp:[0,0,1],ep:null,...p};
  this.tor.position.set(...o.hip);this.tor.rotation.set(o.lean,o.tw,o.roll,'YXZ');this.head.rotation.set(o.nod,o.turn,o.tilt,'YXZ');this.tor.updateMatrix();
  this.a.forEach(A=>{const sh=V(A.s*.17*(this.c.fat??1),.36,0).applyMatrix4(this.tor.matrix);const t=V(...(A.s<0?o.l:o.r));const pole=o.ep?V(o.ep[0]*A.s,o.ep[1],o.ep[2]):V(A.s*.7,-.6,-.5);const[e,h]=ik(sh,t,.25,.25,pole);setLimb(A.u,sh,e);setLimb(A.l,e,h);A.h.position.copy(h)});
  this.b.forEach(B=>{const hp=V(B.s*.1,-.02,0).applyMatrix4(this.tor.matrix);const t=V(...(B.s<0?o.fl:o.fr));t.y+=.03;const[k,f]=ik(hp,t,.26,.26,V(...o.kp));setLimb(B.u,hp,k);setLimb(B.l,k,f);B.f.position.copy(f);B.f.position.y-=.03;B.f.rotation.set(o.fp,B.s*.18,0)});return this}
 // fertige Posen
 stand(t,k=0,p={}){const b=S(t*2.1+k);return this.pose({hip:[0,.52+b*.006,0],roll:S(t*.9+k)*.02,l:[-.3,.5+b*.01,.1],r:[.3,.5+b*.01,.1],...p})}
 walk(t,sp=1,p={}){const a=t*sp*7;const s=S(a),c=Math.cos(a);return this.pose({hip:[0,.5+Math.abs(c)*.035,0],lean:.06,roll:s*.05,l:[-.27,.55,-s*.24],r:[.27,.55,s*.24],fl:[-.1,.07+Math.max(0,c)*.13,s*.24],fr:[.1,.07+Math.max(0,-c)*.13,-s*.24],...p})}
 dance(t,k=0,p={}){const a=t*PI*2*1.0+k;const j=Math.abs(S(a));return this.pose({hip:[S(a)*.06,.49+j*.07,0],roll:S(a)*.13,tw:S(a*.5)*.3,l:[-.38,.95+S(a)*.22,.15],r:[.38,.95-S(a)*.22,.15],fl:[-.14,.07+Math.max(0,S(a))*.1,0],fr:[.14,.07+Math.max(0,-S(a))*.1,0],tilt:S(a)*.12,...p})}
 sit(t,p={}){const h=p.h??.5;const b=S(t*1.7)*.005;return this.pose({hip:[0,h+b,0],lean:-.08,fl:[-.13,.07,.34],fr:[.13,.07,.34],l:[-.2,h+.08,.28],r:[.2,h+.08,.28],...p})}
 blink(t,k=0){const x=(t+k*1.7)%3.4;return x<.13?0.05:1}
}
// Katze
export class Cat{constructor(c=0xe59a4a){const g=this.g=new T.Group();this.b=sph(.17,c,{gs:[.85,.85,1.3],p:[0,.17,0]});g.add(this.b);const h=this.h=new T.Group();h.position.set(0,.33,.2);h.add(sph(.15,c,{gs:[1.1,.95,.95]}));for(const s of[-1,1]){h.add(M(new T.ConeGeometry(.055,.11,10),c,{p:[s*.09,.15,0],r:[0,0,-s*.25]}));const e=new T.Mesh(new T.SphereGeometry(.02,10,8).scale(1,1.3,.5),BK);e.position.set(s*.06,.02,.138);h.add(e);(this.e??=[]).push(e)}h.add(sph(.014,0xe07a80,{w:0,p:[0,-.02,.148]}));g.add(h);this.t=[];for(let i=0;i<7;i++){const s=sph(.04,i>4?0xfff3e0:c,{seg:10,seg2:8});g.add(s);this.t.push(s)}for(const x of[-.08,.08])for(const z of[-.12,.14])g.add(cap(.035,.06,c,{p:[x,.06,z]}))}
 pose(t,sleep){this.h.rotation.set(sleep?.35:0,S(t*.7)*.25,S(t*.5)*.1);this.h.position.y=sleep?.24:.33;this.e.forEach(e=>e.scale.y=sleep||((t%3.1)<.12)?.15:1);this.b.scale.setScalar(1+S(t*2)*.015);this.t.forEach((s,i)=>s.position.set(S(t*1.6-i*.4)*.03*i,.17+i*.045,-.2-.03*i+.006*i*i))}}
