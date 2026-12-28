// Grüne irische Wiese mit Steinmauern, Hütte, Windsack, Schafen; Flugzeug steht auf Rädern und Sporn
import {T,V,kf,lerp,clamp,stufe,zufall,rausch,malTex} from 'fakten3d';import * as W from 'welt';import * as F from './flieger.js';import {schaf} from './schaf.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const fb=(x,z,o,s)=>{let a=0,w=.5,f=1;for(let i=0;i<o;i++){a+=w*(rausch?.(x*f+s*7,z*f+s*3,s)??sin(x*f+s)*cos(z*f));w*=.5;f*=2.1}return a};
export const H=(x,z)=>{const d=Math.hypot(x,z),k=clamp((d-16)*.03);return k*k*(5.5+3.0*sin(x*.035+1.2)+2.4*cos(z*.045+x*.012)+1.2*sin((x+z)*.08))+.03*sin(x*.9)*sin(z*.7)*clamp((d-3)*.2)};
const mauer=(B,P,h=.85)=>{// Trockenmauer aus Feldsteinen
  for(let k=0;k<P.length-1;k++){const [x0,z0]=P[k],[x1,z1]=P[k+1],l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/.42),r=Math.atan2(x1-x0,z1-z0);for(let i=0;i<n;i++)for(let j=0;j<3;j++){const u=(i+.5+(j%2)*.5+B.zf(-.12,.12))/n;if(u>1)continue;const x=lerp(x0,x1,u),z=lerp(z0,z1,u);B.polster(.44+B.zf(-.05,.12),h/3+.07,.40-.06*j,'fels:'+['#a7a89d','#8f9288','#b8b6a6','#7f857d'][Math.floor(B.zf(0,3.99))],[x,H(x,z)+j*h/3.1-.04,z],[B.zf(-.12,.12),r+PI/2+B.zf(-.2,.2),B.zf(-.12,.12)],{r:.10,n:5,bauch:.2})}}};
export function wiese(b,{ziel=[1.1,1.1,0],weite=5,schafe=[[9,-9,.6],[-7,-13,2.2],[-12,-6,4]],sonne=[.62,.62,.40],gras=1,blick=[3,0],flug=true,fest=true,nah=true}={}){
  W.himmelswelt(b,{art:'tag',sonne,weite,ziel,fern:24,um:.62,wolken:8});const E=new T.Group();b.s.add(E);const B=new W.Bauer(b,17);
  W.gelaende(b,{weite:170,h:H,n:110,stoff:'wiese',eltern:E,ton:(x,y,z)=>{const u=clamp(.5+.5*sin(x*.05+sin(z*.03)*2)*cos(z*.045));return new T.Color('#cdf0b4').lerp(new T.Color('#9ed27a'),u)}});
  if(gras)W.gras(b,{eltern:E,weite:10*gras,tiefe:10*gras,mitte:[blick[0]-3,0,blick[1]],hoehe:.13,farbe:['#2f6a1e','#7fc044'],gelaende:H,blick,max:11000,dichte:1.1});W.blumenwiese(b,{eltern:E,n:260,weite:9,tiefe:9,mitte:[-1,0,-2],gelaende:H,hoehe:.17,farben:['#ffffff','#f6d743','#ffffff','#f3e27a']});
  mauer(B,[[-9,16],[-10,4],[-13,-10],[-22,-24]]);mauer(B,[[-13,-10],[-2,-17],[14,-19],[34,-15]],.8);
  for(const [x0,z0,x1,z1] of [[-60,-46,40,-62],[-60,-46,-88,20],[-30,-52,-44,-96],[20,-60,28,-110],[-74,-14,-130,-30],[40,-60,86,-30]])for(let i=0;i<40;i++){const u=i/40,x=lerp(x0,x1,u),z=lerp(z0,z1,u)+2*sin(i*.6);B.q(3.2,.9,.8,'fels:#8f948a',[x,H(x,z)-.1,z],[0,-Math.atan2(z1-z0,x1-x0),0],{r:.2})}
  W.baeume(b,[{art:'eiche',hoehe:8,saat:3},{art:'linde',hoehe:7,saat:5}],Array.from({length:26},(_,i)=>{const a=zufall(i,1)*PI*1.35+PI*.62,r=38+70*zufall(i,2),x=cos(a)*r,z=sin(a)*r;return{pos:[x,H(x,z)-.15,z],s:lerp(.8,1.35,zufall(i,3))}}),{eltern:E});
  // Hütte aus Bruchstein mit rotem Blechdach, Windsack
  B.in([-15.5,H(-15.5,-4.5),-4.5],[0,PI/2-.25,0],1,()=>{B.q(5.2,2.3,3.4,'putz:#f1ece0',[0,0,0],null,{r:.03});B.form([[-1.95,0],[1.95,0],[0,1.35]],5.5,'holz:#8c3a2a',[-2.75,2.28,0],[0,PI/2,0]);B.q(.95,1.9,.06,'holz:#2f6a4a',[-.7,0,1.71]);B.q(.8,.7,.06,'scheibe:#cfdde2',[1.1,1.0,1.71]);B.q(.94,.06,.10,'holz:#f4efe2',[1.1,.94,1.72]);B.q(.5,1.0,.5,'ziegel:#a05a42',[1.7,3.1,-.1])});
  B.in([-7.6,H(-7.6,-9),-9],null,1,()=>B.stab([0,0,0],[0,4.4,0],.045,'holz:#e9e4d6'));
  W.vogelschwarm(b,{eltern:E});E.add(B.ende());
  // Windsack
  const wg=new T.CylinderGeometry(.13,.27,1.7,20,14,true);wg.rotateZ(PI/2);wg.translate(.85,0,0);const wp=wg.attributes.position,w0=wp.array.slice();const wt=malTex('sack53',256,16,(g)=>{for(let i=0;i<5;i++){g.fillStyle=i%2?'#f3eee2':'#d5582a';g.fillRect(i*51.2,0,52,16)}});wt.colorSpace=T.SRGBColorSpace;const uvw=wg.attributes.uv;for(let i=0;i<uvw.count;i++)uvw.setXY(i,(w0[i*3])/1.7,uvw.getX(i));const sack=new T.Mesh(wg,new T.MeshStandardMaterial({map:wt,side:T.DoubleSide,roughness:.9}));sack.position.set(-7.6,H(-7.6,-9)+4.2,-9);sack.rotation.y=.5;sack.castShadow=true;E.add(sack);
  const S=schafe.map(([x,z,r],i)=>{const s=schaf(b);s.position.set(x,H(x,z),z);s.rotation.y=r;b.s.add(s);return s});
  let G=null;if(flug){G=F.flieger(b,{laeuft:false,innen:true});if(fest){G.rotation.x=-F.STEH;G.position.y=F.BODEN}G.glut(0);G.updateMatrixWorld(true)}
  b.look('klar',{farbtreu:.75,bloom:.3});
  return{G,S,w:p=>G.localToWorld(V(...p)),tick(t){for(let i=0;i<wp.count;i++){const x=w0[i*3],k=x/1.7;wp.setXYZ(i,x,w0[i*3+1]-.30*k*k+.10*k*sin(t*7-k*5),w0[i*3+2]+.14*k*sin(t*5.3-k*4))}wp.needsUpdate=true}}}
