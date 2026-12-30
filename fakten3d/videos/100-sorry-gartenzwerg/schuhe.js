// Hausschuhe (Bauform aus Film 65), Farbe frei. m.schuh_l / m.schuh_r = Gruppe am Fuß
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {netz,smin,smax,rausch} from '../../engine/sdf.js';const PI=Math.PI;
let FG=null;
function schuhGeo(){if(FG)return FG;const top=z=>lerp(.086,.050,stufe(.02,.15,z)),wid=z=>lerp(.036,.048,stufe(-.02,.10,z))*lerp(1,.80,stufe(.13,.20,z));
  const um=(x,z,e)=>{const zz=clamp(z,-.020,.150);const w=wid(z)+e;return Math.hypot(x-.004,z-zz)-w};
  const ober=(x,y,z)=>smax(um(x,z,0),smax(y-top(z)-.0,.012-y,.01),.034)+.0006*rausch(x*900,y*900,z*900);
  const off=(x,y,z)=>Math.hypot(x/.030,(z+.004)/.040)*.034-.034; // Einschlupf
  const o=netz((x,y,z)=>smax(ober(x,y,z),-Math.max(off(x,y,z),.052-y),.006),[[-.07,0,-.08],[.07,.11,.22]],.0036);
  const s=netz((x,y,z)=>smax(um(x,z,.004),smax(y-.016,.0-y,.006),.007),[[-.07,-.01,-.08],[.07,.03,.22]],.0040);
  const L=[];for(let i=0;i<=60;i++){const a=i/60*2*PI;L.push(V(.0305*Math.sin(a)+.002,.0835-.012*stufe(.0,.05,Math.cos(a)*.040),Math.cos(a)*.0405-.004))}
  const r=new T.TubeGeometry(new T.CatmullRomCurve3(L.slice(0,-1),true),60,.0062,8,true);
  const N=[];for(let i=0;i<84;i++){const u=i/84;const a=u*2*PI;let x=Math.sin(a),z=Math.cos(a);/* Naht über der Sohle */let lo=0,hi=.3;for(let k=0;k<18;k++){const m=(lo+hi)/2;um(x*m+.004,z*m+.06,0)<0?lo=m:hi=m}N.push([x*(lo+.0012)+.004,.0225,z*(lo+.0012)+.06,Math.atan2(x,z)])}
  return FG={o,s,r,N}}
export function hausschuhe(b,m,{f1='#c4212b',f2='#8f1620',f3='#e8c9a0',filz=true}={}){m.sohle=.016;const g=schuhGeo(),fi=filz?b.stoff('teppich',{meter:true,farbe:f1,rau:1,tiefe:.6}):b.mat(f1,{rau:.55}),fi2=filz?b.stoff('teppich',{meter:true,farbe:f2,rau:1,tiefe:.6}):b.mat(f2,{rau:.55}),so=b.mat(f3,{rau:.85}),na=b.mat(f2,{rau:.9}),st=new T.SphereGeometry(.0013,6,5).scale(1.9,1,1);
  m.schuhe65=[];for(const n of ['l','r']){const G=new T.Group(),f=m._r('fu_'+n);G.position.set(0,-f.y-.016,0);const z=m._r('ze_'+n);G.rotation.y=Math.atan2(z.x-f.x,z.z-f.z);m.k['fu_'+n].add(G);const S=1.06*(z.z-f.z)/.125;G.scale.set(S*1.03,1,S);for(const [q,mt] of [[g.o,fi],[g.s,so],[g.r,fi2]]){const h=new T.Mesh(q,mt);h.castShadow=h.receiveShadow=true;G.add(h)}
    const I=new T.InstancedMesh(st,na,g.N.length),O=new T.Object3D();g.N.forEach((p,i)=>{O.position.set(p[0],p[1],p[2]);O.rotation.set(0,p[3],0);O.updateMatrix();I.setMatrixAt(i,O.matrix)});G.add(I);m.schuhe65.push(G);m['schuh_'+n]=G}m.schuhGeo=()=>G2(b,[fi,so,fi2]);return m}
const G2=(b,M)=>{const g=schuhGeo(),G=new T.Group();[g.o,g.s,g.r].forEach((q,i)=>{const h=new T.Mesh(q,M[i]);h.castShadow=h.receiveShadow=true;G.add(h)});b.s.add(G);return G};