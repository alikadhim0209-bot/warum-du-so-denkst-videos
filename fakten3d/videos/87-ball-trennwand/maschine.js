// Ballmaschine: großer Fangtrichter mit Netzrand, Rinne, Löffelarm. sx=-1 links, +1 rechts. Alles gespiegelt gebaut, x nach außen
import {T,V,clamp,lerp,stufe} from 'fakten3d';import {bau} from './raum.js';import {MX,MZ,DREH,ARM,RINNE,RB,armW,RUHE} from './ball.js';import {brot} from './dinge.js';
const {PI,sin,cos,abs}=Math;
export const HEB=[-.140,.535,.074],KNAUF=.150; // Drehpunkt des Hebels (x innen/außen, y, z), Länge
export function maschine(b,sx,{hebel=true,kaese=false}={}){const g=new T.Group();b.s.add(g);g.position.set(sx*MX,0,MZ);const X=x=>sx*x,mi='plast:#8fcfb4',mi2='plast:#6fb79b',we='plast:#f1f1ec',du='plast:#39474a',me='metall:#b4bbbe';
  bau(b,g,B=>{B.kontakt(.75,.60);B.polster(.54,.60,.34,mi,[0,.09,-.12],null,{r:.06,bauch:.05,n:8});B.q(.50,.045,.30,du,[0,.055,-.12],null,{r:.012});for(const x of [-1,1])for(const z of [-1,1]){B.zyl(.034,.026,'gummi:#1e2224',[x*.21,.034,-.12+z*.12],[0,0,PI/2],{seg:22,mitte:true});B.q(.030,.03,.05,me,[x*.21,.05,-.12+z*.12])}
   // Trichter
   B.dreh([[.115,.68],[.125,.74],[.285,1.06],[.300,1.075],[.300,1.090],[.284,1.090],[.110,.745],[.100,.69]],mi2,[0,0,-.12],null,{seg:56});for(const a of [.6,2.5,3.8,5.6])B.stab([cos(a)*.12,.60,-.12+sin(a)*.10],[cos(a)*.262,1.02,-.12+sin(a)*.262],.010,me,{seg:10});
   // Auswurföffnung und Rinne
   B.q(.022,.215,.225,du,[X(.268),.485,-.12],null,{r:.03});
   // Arm: Achse und Lager
   B.zyl(.045,.05,we,[0,DREH[1],.045],[PI/2,0,0],{seg:30});B.zyl(.017,DREH[2]-.03,me,[0,DREH[1],.05],[PI/2,0,0],{seg:20});
   // Schaltplatte mit zwei Bögen
   if(sx<0||1){B.q(.215,.185,.014,we,[X(-.140),.505,.052],null,{r:.02})}
   B.q(.030,.030,.02,'lack:#3f9b5d',[X(.19),.62,.054],null,{r:.006})},9);
  // Rinne als halbes Rohr
  {const C=new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>{const p=RINNE(i/13*.70);return V(X(p[0]),p[1]-RB-.012,p[2])})),n=40,k=14,P=[],I=[];for(let i=0;i<=n;i++){const p=C.getPointAt(i/n),t=C.getTangentAt(i/n),q=V(0,1,0).cross(t).normalize(),u=t.clone().cross(q).normalize();for(let j=0;j<=k;j++){const a=-PI*.5+(j/k-.5)*PI*.86,r=RB+.010;P.push(p.x+q.x*cos(a)*r+u.x*(sin(a)+1)*r*.95-u.x*.006,p.y+q.y*cos(a)*r+u.y*(sin(a)+1)*r*.95-.006,p.z+q.z*cos(a)*r+u.z*(sin(a)+1)*r*.95);if(i<n&&j<k){const A=i*(k+1)+j;I.push(A,A+1,A+k+1,A+1,A+k+2,A+k+1)}}}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setIndex(I);ge.computeVertexNormals();const m=new T.Mesh(ge,new T.MeshPhysicalMaterial({color:'#e9ece6',roughness:.4,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;g.add(m)}
  // weicher Netzrand
  {const ma=new T.MeshStandardMaterial({color:'#f3f5f0',roughness:.95}),r=new T.Mesh(new T.TorusGeometry(.300,.017,14,72),ma);r.rotation.x=PI/2;r.position.set(0,1.093,-.12);r.castShadow=true;g.add(r);const L=[];for(let i=0;i<40;i++)for(const s of [-1,1]){const P=[];for(let j=0;j<=6;j++){const u=j/6,a=i/40*2*PI+s*u*.34;P.push(V(cos(a)*lerp(.300,.250,u),1.09-.105*u,-.12+sin(a)*lerp(.300,.250,u)))}L.push(P)}for(const P of L){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),8,.0022,4),ma);g.add(m)}}
  // Löffelarm
  const arm=new T.Group();arm.position.set(0,DREH[1],DREH[2]);g.add(arm);bau(b,arm,B=>{B.zyl(.034,.030,mi2,[0,0,-.015],[PI/2,0,0],{seg:28});B.q(ARM-.07,.030,.020,we,[(ARM-.07)/2+.01,-.015,0],null,{r:.008});B.dreh([[0,-.088],[.045,-.076],[.078,-.040],[.092,.004],[.098,.006],[.084,-.047],[.050,-.086],[0,-.099]],mi2,[ARM,0,0],null,{seg:36})});
  // Hebel mit Kugel
  const he=new T.Group();he.position.set(X(HEB[0]),HEB[1],.066);g.add(he);const bogen=(r,a0,a1,f,w)=>{const m=new T.Mesh(new T.TorusGeometry(r,w,8,30,a1-a0),new T.MeshStandardMaterial({color:f,roughness:.6}));m.rotation.z=a0;return m};
  // kurzer und langer Bogen aufgemalt: links kurz, rechts lang
  for(const [x,rx,ry] of [[.055,.022,.018],[-.045,.040,.052]]){const P=[];for(let i=0;i<=16;i++){const a=i/16*PI;P.push(V(X(HEB[0]+x)+cos(a)*rx,.555+sin(a)*ry,.0605))}const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),24,.0042,6),new T.MeshStandardMaterial({color:'#2f5f8f',roughness:.7}));g.add(m);const k=new T.Mesh(new T.SphereGeometry(.0095,14,10),new T.MeshStandardMaterial({color:'#f2b90f',roughness:.6}));k.scale.z=.4;k.position.copy(P[sx<0?16:0]).setY(.555);g.add(k)}
  const st=new T.MeshPhysicalMaterial({color:'#c3c9cc',metalness:.85,roughness:.3}),ku=new T.MeshPhysicalMaterial({color:'#24557f',roughness:.28,clearcoat:.6});const s1=new T.Mesh(new T.CylinderGeometry(.0075,.0075,.075,14),st);s1.position.y=.0375;he.add(s1);const ab=new T.Group();ab.position.y=.075;he.add(ab);const s2=new T.Mesh(new T.CylinderGeometry(.0075,.0075,KNAUF-.095,14),st);s2.position.y=(KNAUF-.095)/2;ab.add(s2);const k=new T.Mesh(new T.SphereGeometry(.025,28,20),ku);k.position.y=KNAUF-.075;ab.add(k);const gel=new T.Mesh(new T.CylinderGeometry(.017,.017,.02,24),st);gel.rotation.x=PI/2;he.add(gel);he.traverse(o=>{if(o.isMesh)o.castShadow=true});he.position.z=.074;
  g.hebel=he;g.ab=ab;g.stellung=u=>{he.rotation.z=sx*lerp(-.62,.62,u);he.rotation.x=.42;g.updateMatrixWorld(true)};g.stellung(1); // 1 = langer Bogen
  // Käsebrot klemmt am Netzrand
  if(kaese){const br=brot(b,{eltern:g});br.position.set(X(-.02),1.135,.175);br.rotation.set(.62,.35,.22);br.scale.setScalar(1);g.brot=br}
  g.setze=(t,L)=>{const w=armW(t,L);const c=cos(w),s=sin(w);const ax=V(X(-c),s,0),up=V(-ax.y,ax.x,0);if(up.y<0&&abs(c)>.2)up.negate();const z=ax.clone().cross(up);arm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ax,up,z));arm.updateMatrixWorld(true);const ruck=L.reduce((a,x)=>a+(t>x-.02?Math.exp(-(t-x+.02)*9)*sin((t-x)*50):0),0);g.rotation.z=.006*ruck;g.updateMatrixWorld(true)};g.setze(-9,[]);return g}
