// Mundraum von innen: 1 Einheit = 1 cm. Blick von vorn (+z) nach hinten auf Gaumenbögen, Zäpfchen und Rachenwand.
import {T,V,lerp,clamp,stufe,zufall,rausch as r0,malTex} from 'fakten3d';
import {netz,smin,smax,kugel,ellipsoid,kapsel,faerben} from 'sdf';
import {merk,weich} from './mikro.js';
const PI=Math.PI,F=h=>new T.Color(h),G=(x,b)=>Math.exp(-(x*x)/(b*b)),ra=(x,y,z=0)=>.5+.5*r0(x,y,z);
export const fbm=(x,y,z)=>ra(x,y,z)*.55+ra(x*2.1+5,y*2.1,z*2.1)*.28+ra(x*4.3,y*4.3+9,z*4.3)*.17;
const bogen=(x,y,hw,oben,mitte)=>{const s=-.4,m=mitte*G(x,.62);return y>s?(Math.hypot(x/hw,(y-s)/(oben-m-s))-1)*Math.min(hw,1.2):Math.abs(x)-hw-(s-y)*.12};
export const UV=[0,.98,-.12]; // Ansatz des Zäpfchens
const raum=(x,y,z)=>{let c=ellipsoid(x,y,z,[0,.15,3.4],[2.75,2.15,4.3]);c=smin(c,ellipsoid(x,y,z,[0,-.2,-1.55],[2.3,3.6,1.45]),.5);let d=-c;
  // Zunge mit Mittelfurche
  let zu=ellipsoid(x,y,z,[0,-2.15,2.9],[2.05,1.45,3.5]);zu+=.16*G(x,.16)*stufe(-.6,.8,z)+.02*(fbm(x*7,y*7,z*7)-.5);d=smin(d,zu,.18);
  // vorderer und hinterer Gaumenbogen, Mandeln in der Nische
  const b1=smax(Math.abs(z-.25)-.20,-bogen(x,y,1.95,1.35,.30),.22),b2=smax(Math.abs(z+.45)-.16,-bogen(x,y,1.50,1.15,.34),.18);d=smin(d,b1,.24);d=smin(d,b2,.2);
  const ax=Math.abs(x);d=smin(d,ellipsoid(ax,y,z,[1.93,-.62,-.12],[.34,.62,.34])+.05*fbm(x*5,y*5,z*5),.14);
  // Querfalten am harten Gaumen
  if(y>.8&&z>2.6)d-=.05*Math.max(0,Math.sin(z*5+ax*1.2))*stufe(2.6,3.4,z);
  return d-.035*(fbm(x*2.4,y*2.4,z*2.4)-.5)};
const haut=(x,y,z,trocken)=>{const zu=stufe(-.55,-.95,y)*stufe(-.6,.2,z)*stufe(2.2,1.9,Math.abs(x)),t=fbm(x*3,y*3,z*3);const c=F('#e2766c').lerp(F('#f2a493'),clamp((t-.3)*1.8));c.lerp(F('#c9505a'),.75*stufe(-.7,-2.2,z));c.lerp(F('#ec9a94'),zu*.7);c.lerp(F('#f6b6a2'),.5*stufe(1.0,1.9,y)*stufe(.8,2.5,z));return c};
const ader=()=>malTex('rachen-relief',1024,1024,(g,w,h)=>{const d=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=fbm(i/38,j/38,1)*.6+fbm(i/11,j/11,4)*.4,k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v*255;d.data[k+3]=255}g.putImageData(d,0,0)},{farbe:false});
const uvs=(g,f=.22)=>{const p=g.attributes.position,U=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){U[i*2]=(p.getX(i)+p.getZ(i)*.7)*f;U[i*2+1]=(p.getY(i)+p.getZ(i)*.3)*f}g.setAttribute('uv',new T.BufferAttribute(U,2));return g};
export const schleim=(x={},r={})=>weich(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.8,clearcoatRoughness:.24,bumpMap:ader(),bumpScale:1.2,side:T.DoubleSide,...x}),{rand:'#ff8a78',st:.13,...r});
export function zahnreihe(b,mat,unten=false){const g=new T.Group();const geo=k=>merk('zahn'+k,()=>netz((x,y,z)=>{const b_=[.42,.34,.38,.40,.46,.5][k],t=[.20,.20,.28,.36,.44,.46][k];let d=ellipsoid(x,y,z,[0,.05,0],[b_*.56,.62,t]);d=smax(d,-(y+.36+(k===2?.12*G(x,.1):k>2?.05*Math.cos(x*16):0)),.08);d=smax(d,y-.55,.1);return d},[[-.4,-.65,-.55],[.4,.8,.55]],.04));
  for(const s of [-1,1])for(let k=0;k<6;k++){const w=[.13,.40,.66,.92,1.18,1.42][k],R=[2.55,3.1],q=new T.Mesh(geo(k),mat);const x=Math.sin(w)*R[0]*(unten?.93:1),z=5.0+Math.cos(w)*R[1]*.62-(1-Math.cos(w))*2.2;q.position.set(s*x,unten?-1.62:1.52,z);q.rotation.set(unten?PI:0,s*w*.95*(unten?-1:1),0);q.castShadow=false;q.receiveShadow=true;g.add(q)}
  const zf=new T.Mesh(merk('zfl'+unten,()=>uvs(faerben(netz((x,y,z)=>{let m=9;for(let i=0;i<18;i++){const w=lerp(-1.6,1.6,i/17),X=Math.sin(w)*2.55*(unten?.93:1),Z=5.0+Math.cos(w)*1.92-(1-Math.cos(w))*2.2;m=Math.min(m,Math.hypot((x-X)*.95,(z-Z)*.95))}return (Math.hypot(m,(y-(unten?-2.25:2.18))*.75)-.44)*.8},[[-3.2,unten?-3:1.4,1.6],[3.2,unten?-1.4:3,7.6]],.09),()=>F('#e88f86')))),schleim());zf.castShadow=false;zf.receiveShadow=true;g.add(zf);b.add(g);return g}
// Zäpfchen: Ansatz bei (0,0,0), hängt nach -y; laenge 1.45
export const ZL=1.12;
export const zapfenF=(x,y,z,k=1)=>{const s=clamp(-y/ZL,-.3,1),r=.175+.44*Math.pow(1-clamp(s+.12),2.7)+.02*G(s-.78,.2);let d=(Math.hypot(x,z*1.25,Math.max(0,-y-ZL+r*.95,y-.12))-r)*.9;return d+.012*(fbm(x*6,y*6,z*6)-.5)*k};
export class Zapfen extends T.Group{
  constructor(mat,{s=.035}={}){super();const g=merk('zapfen'+s,()=>uvs(faerben(netz(zapfenF,[[-1.0,-1.35,-1.0],[1.0,.45,1.0]],s),(x,y,z)=>F('#ec7f7a').lerp(F('#f7a99c'),clamp((fbm(x*4,y*4,z*4)-.3)*1.7)).lerp(F('#e0666a'),.35*G(-y/ZL-.85,.2))),.5)).clone();this.m=new T.Mesh(g,mat||schleim());this.m.castShadow=this.m.receiveShadow=true;this.r=g.attributes.position.array.slice();this.add(this.m);this.b=[0,0,0]}
  // seitlich/vor: Ausschlag der Spitze in cm; dehn: Länge
  bieg(x=0,z=0,dehn=1,welle=0,t=0){this.b=[x,z,dehn,welle,t];const p=this.m.geometry.attributes.position,r=this.r;for(let i=0;i<r.length;i+=3){const q=this._p(r[i],r[i+1],r[i+2]);p.array[i]=q[0];p.array[i+1]=q[1];p.array[i+2]=q[2]}p.needsUpdate=true;return this}
  _p(x,y,z){const [a,c,d,w,t]=this.b,s=clamp(-y/ZL),k=Math.pow(s,1.6),o=w?w*Math.sin(t-s*3.2)*s:0,l=Math.hypot(a,c)*k;return[x+a*k,y*d+.35*l*l/ZL*1,z+c*k+o]}
  spitze(y=-ZL,z=0){return this.localToWorld(V(...this._p(0,y,z)))}}
export function tropfenMat(farbe='#e6f7ff'){return weich(new T.MeshPhysicalMaterial({color:farbe,roughness:.03,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.42,depthWrite:false}),{rand:'#ffffff',st:1.0,pot:1.6})}
export const tropfenGeo=()=>merk('tropfen',()=>new T.LatheGeometry(Array.from({length:22},(_,i)=>{const u=i/21,a=u*PI;return new T.Vector2(Math.sin(a)*Math.pow(1-u*.55,1.4)*1.15+1e-4,-Math.cos(a)*(u<.5?1:1.7))}),28));
export function mundraum(b,{farbe,zaehne=true,mat}={}){const g=new T.Group();b.add(g);const m=mat||schleim();const geo=merk('raum',()=>uvs(faerben(netz(raum,[[-3.4,-3.4,-3.3],[3.4,3.0,7.4]],.075),haut)));const r=new T.Mesh(geo,m);r.receiveShadow=true;r.castShadow=false;g.add(r);if(zaehne){const z=new T.MeshPhysicalMaterial({color:'#f4ecd9',roughness:.22,clearcoat:.8,clearcoatRoughness:.1});g.add(zahnreihe(b,z),zahnreihe(b,z,true))}
  const za=new Zapfen(schleim());za.position.set(...UV);g.add(za);b.hintergrund('#3a0d16');return{g,raum:r,za,m}}
export function mundLicht(b,{st=3.2,warm='#fff0dc'}={}){b.licht({sonne:[1.6,.9,9],farbe:warm,staerke:st,weite:3.6,ziel:[0,-.1,0],umgebung:.62,weich:6,kante:0});b.umgebung('studio',{staerke:.6});b.punkt([0,-.2,-1.6],'#ff6a5a',2.2,4)}
// Kleiner Rachen für den offenen Mund einer Figur: nur Gaumenbögen, Rachenwand und Zäpfchen. An m.kopf gehängt.
export function rachenImMund(b,m,{x=0,y=-.092,z=.057,s=.0098,tief=false}={}){const g=new T.Group();m.kopf.add(g);g.position.set(x,y,z);g.scale.set(s,s,s*.42);
  const geo=merk('raumklein',()=>uvs(faerben(netz((x,y,z)=>smax(raum(x,y,z),Math.hypot(x/1.15,y+.1)-2.3,.1),[[-2.9,-2.7,-3.2],[2.9,2.5,.62]],.08),(x,y,z)=>haut(x,y,z).lerp(F('#7e1f2c'),.78*stufe(-.55,-1.6,z)))));
  // tief: Gaumen, Wangen und Zunge laufen bis hinter die Zähne weiter, nach vorn dunkler; so sieht man im offenen Mund keine Schnittkante
  const ganz=()=>merk('raumtief',()=>uvs(faerben(netz((x,y,z)=>smax(smax(raum(x,y,z),Math.hypot(x/1.05,y+.1)-lerp(2.3,3.3,stufe(.35,1.3,y)),.1),z-lerp(1.9,4.4,stufe(-.7,1.1,y))+2.3*stufe(1.9,2.8,Math.abs(x))*stufe(2.2,1.5,y),lerp(.9,.1,stufe(-.7,.4,y))),[[-3.7,-2.7,-3.2],[3.7,3.4,4.7]],.075),(x,y,z)=>{const c=haut(x,y,z).lerp(F('#7e1f2c'),.78*stufe(-.55,-1.6,z)),zu=stufe(-.35,-.8,y)*stufe(2.1,1.7,Math.abs(x));c.lerp(F(fbm(x*5,y*5,z*5)>.5?'#cf6a68':'#c65f60'),.62*zu*stufe(-.6,.3,z));return c.lerp(F('#74222a'),.92*stufe(.35,2.1,z)*(1-zu))})));
  const r=new T.Mesh(tief?ganz():geo,schleim());r.receiveShadow=true;g.add(r);const zm=schleim({color:'#ffd9cf'},{rand:'#ffd0c4',st:.45});const za=new Zapfen(zm);za.position.set(...UV);g.add(za);const tm=tropfenMat();if(tief)tm.opacity=.30;const tr=new T.Mesh(tropfenGeo(),tm);g.add(tr);const li=new T.PointLight('#fff0d6',.035,.35,1.6);li.position.set(0,-.06,.15);m.kopf.add(li);
  return{g,za,tr,li,setze(sx,tp,fall=0){za.bieg(sx,0,1);const p=za._p(0,-ZL,0);tr.position.set(UV[0]+p[0],UV[1]+p[1]-.10-fall,UV[2]+p[2]+.1);tr.scale.set(tp,tp,tp*2)}}}
