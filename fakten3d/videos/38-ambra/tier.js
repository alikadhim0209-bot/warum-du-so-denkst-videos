// Werkzeug für Tiere: SDF-Körper mit Skelett, Fell/Federn aus echten Halmen, IK. Dazu Naturkulissen.
import {T,V,clamp,zufall,rausch} from 'fakten3d';
import {netz,kapsel,faerben} from 'sdf';
const C=new Map();export const merk=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};
export const F=h=>new T.Color(h).toArray();
export const misch=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function gewichte(g,K,N,bl,nur){const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4),L=N.map(k=>K[k]);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let m=9;const e=L.map(([,a,b,r=0,seite],n)=>{if(nur&&!nur.test(N[n]))return[9,n];let d=Math.max(0,kapsel(x,y,z,a,b,0)-r);if(seite&&x*seite<-.004)d+=.3;if(d<m)m=d;return[d,n]});
    const q=e.map(([d,n])=>[Math.max(0,1-(d-m)/bl)**2,n]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=q.reduce((a,v)=>a+v[0],0);q.forEach(([w,n],j)=>{si[i*4+j]=n;sw[i*4+j]=w/s})}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
// zwang(x,y,z)->[[knochen,gewicht],…] (überschreibt) oder null
function zwang(g,N,fn){const p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;for(let i=0;i<p.count;i++){const l=fn(p.getX(i),p.getY(i),p.getZ(i));if(!l)continue;const a=[0,0,0,0],b=[0,0,0,0];l.slice(0,4).forEach(([n,w],j)=>{a[j]=N.indexOf(n);b[j]=w});si.setXYZW(i,...a);sw.setXYZW(i,...b)}}
// Halme auf einer Fläche: fell={n,l(x,y,z,nx,ny,nz),breit,kamm(...)->[x,y,z],steh,wirr,krumm,farbe(...)}
export function halme(g,o){const p=g.attributes.position,nn=g.attributes.normal,I=g.index.array,nt=I.length/3,cum=new Float32Array(nt),a=V(),b=V(),c=V();let S=0;
  for(let i=0;i<nt;i++){a.fromBufferAttribute(p,I[i*3]);b.fromBufferAttribute(p,I[i*3+1]).sub(a);c.fromBufferAttribute(p,I[i*3+2]).sub(a);let w=b.cross(c).length();if(o.dichte){w*=o.dichte(a.x,a.y,a.z)}S+=w;cum[i]=S}
  const P=[],N=[],CO=[],SI=[],SW=[],X=[],si=g.attributes.skinIndex,sw=g.attributes.skinWeight,d=V(),n=V(),q=V(),r=V(),e=V();let zaehl=0;
  for(let i=0;i<o.n;i++){const t=(i+zufall(i,1))/o.n*S;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<t?lo=m+1:hi=m}
    let u=zufall(i,2),v=zufall(i,3);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,A=I[lo*3],B=I[lo*3+1],D=I[lo*3+2];
    a.fromBufferAttribute(p,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(p,B),u).addScaledVector(b.fromBufferAttribute(p,D),v);n.fromBufferAttribute(nn,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(nn,B),u).addScaledVector(b.fromBufferAttribute(nn,D),v).normalize();
    let l=o.l(a.x,a.y,a.z,n.x,n.y,n.z);if(!(l>.0004))continue;l*=.7+.6*zufall(i,4);const k=o.kamm(a.x,a.y,a.z,n.x,n.y,n.z);d.set(...k);d.addScaledVector(n,-d.dot(n));if(d.lengthSq()>1e-8)d.normalize();
    const wi=o.wirr??.35;d.addScaledVector(n,o.steh??.6);d.x+=(zufall(i,5)-.5)*wi;d.y+=(zufall(i,6)-.5)*wi;d.z+=(zufall(i,7)-.5)*wi;d.normalize();
    q.crossVectors(d,n);if(q.lengthSq()<1e-6)q.set(1,0,0);q.normalize();if(!o.flach){r.crossVectors(q,d);const f=(zufall(i,8)-.5)*2.2;q.multiplyScalar(Math.cos(f)).addScaledVector(r,Math.sin(f))}
    const br=(typeof o.breit==='function'?o.breit(a.x,a.y,a.z):o.breit)*(.7+.6*zufall(i,9)),kr=o.krumm??.35,co=o.farbe(a.x,a.y,a.z,n.x,n.y,n.z,i),h=.82+.36*zufall(i,10);a.addScaledVector(n,-(o.tief??.001));
    const base=P.length/3;const form=o.feder?[[0,.55],[.5,1],[.85,.75]]:[[0,1],[.55,.8]];
    for(const [s,bb] of form){for(const g1 of [-1,1]){e.copy(a).addScaledVector(d,l*s).addScaledVector(n,-kr*l*s*s).addScaledVector(q,g1*br*.5*bb);P.push(e.x,e.y,e.z);const ab=(o.wurzel??.55)+(1-(o.wurzel??.55))*s;CO.push(co[0]*h*ab,co[1]*h*ab,co[2]*h*ab)}}
    e.copy(a).addScaledVector(d,l).addScaledVector(n,-kr*l);P.push(e.x,e.y,e.z);const sp=o.spitze??1.12;CO.push(co[0]*h*sp,co[1]*h*sp,co[2]*h*sp);
    const m=form.length*2+1;for(let j=0;j<m;j++){N.push(n.x,n.y,n.z);if(si){const M=w>u&&w>v?A:u>v?B:D;for(let z=0;z<4;z++){SI.push(si.array[M*4+z]);SW.push(sw.array[M*4+z])}}}
    for(let j=0;j<form.length-1;j++){const f=base+j*2;X.push(f,f+1,f+2,f+1,f+3,f+2)}X.push(base+m-3,base+m-2,base+m-1);zaehl++}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(CO,3));if(si){G.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4))}G.setIndex(X);return G}
export const fellMat=(x={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide,...x});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m};
// o={name,f,box,s,knochen:{n:[eltern,[a],[b],radius,seite]},bl,farbe,fell,mat}
export class Tier extends T.Group{
  constructor(o){super();this.K=o.knochen;const N=Object.keys(o.knochen);this.k={};
    const bs=N.map(n=>{const b=new T.Bone(),[pa,a]=o.knochen[n],p=pa?o.knochen[pa][1]:[0,0,0];b.position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);this.k[n]=b;(pa?this.k[pa]:this).add(b);return b});this.updateMatrixWorld(true);const sk=new T.Skeleton(bs);
    const [g,h]=merk('tier'+o.name,()=>{const g=gewichte(faerben(netz(o.f,o.box,o.s),o.farbe),o.knochen,N,o.bl??.06,o.nur);if(o.zwang)zwang(g,N,o.zwang);const fs=o.fell?(Array.isArray(o.fell)?o.fell:[o.fell]).map(f=>halme(g,{farbe:o.farbe,...f})):[];return[g,fs]});
    const add=(g,m,sch)=>{const s=new T.SkinnedMesh(g,m);s.bind(sk,new T.Matrix4());s.castShadow=sch;s.receiveShadow=true;s.frustumCulled=false;this.add(s);return s};
    this.extra=(o.extra||[]).map((x,i)=>add(merk('tier'+o.name+'x'+i,()=>gewichte(faerben(netz(x.f,x.box,x.s),x.farbe||o.farbe),o.knochen,N,x.bl??.05,x.nur)),o.mat,true));
    this.haut=add(g,o.mat||new T.MeshPhysicalMaterial({vertexColors:true,roughness:.8}),true);this.fell=h.map(x=>add(x,fellMat(o.fellMat),false));this.ruhe={};for(const n of N)this.ruhe[n]=this.k[n].position.clone();}
  // starres Teil (Kralle, Auge, Nase) in Ruhelage-Koordinaten an Knochen hängen
  dran(n,obj,pos,rot){const a=this.K[n][1];if(pos)obj.position.set(...pos);if(rot)obj.rotation.set(...rot);obj.position.sub(V(...a));obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});this.k[n].add(obj);return obj}
  null(){for(const n in this.k){this.k[n].rotation.set(0,0,0);this.k[n].position.copy(this.ruhe[n]);this.k[n].scale.set(1,1,1)}return this}
  welt(n,q){const b=this.k[n],p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(q));b.updateMatrixWorld(true);return this}
  // zwei Knochen a->b, Ende auf ziel (Welt); pol = Knickrichtung (Welt), ruhePol = in Ruhelage
  ik(a,b,ziel,pol,ruhePol){this.updateMatrixWorld(true);const s=this.getWorldScale(V()).x,[,a0,a1]=this.K[a],[,b0,b1]=this.K[b],r1=V(...b0).sub(V(...a0)),r2=V(...b1).sub(V(...b0)),l1=r1.length()*s,l2=r2.length()*s,o=this.k[a].getWorldPosition(V());ziel=ziel.isVector3?ziel:V(...ziel);pol=pol.isVector3?pol:V(...pol);ruhePol=V(...ruhePol);
    const z=ziel.clone().sub(o);let d=clamp(z.length(),Math.abs(l1-l2)+.002*s,(l1+l2)*.9995);z.normalize();const p=pol.clone().addScaledVector(z,-pol.dot(z)).normalize(),c=(l1*l1+d*d-l2*l2)/(2*l1*d),h=Math.sqrt(Math.max(0,1-c*c)),m=o.clone().addScaledVector(z,l1*c).addScaledVector(p,l1*h),e=o.clone().addScaledVector(z,d);
    const B=(x,y)=>{const u=x.clone().normalize(),v=y.clone().addScaledVector(u,-y.dot(u)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,u.clone().cross(v)))},Q=(r,w)=>B(w,p).multiply(B(r,ruhePol).invert());
    this.welt(a,Q(r1,m.clone().sub(o)));this.welt(b,Q(r2,e.clone().sub(m)));return e}
  punkt(n,p){return this.k[n].localToWorld(V(...p).sub(V(...this.K[n][1])))}
  p(x,y,z){return this.localToWorld(V(x,y,z))}
}
export function auge(r,{farbe='#2a1608',pupille='rund',ring}={}){const g=new T.Group(),k='au'+farbe+pupille;const t=merk(k,()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle=farbe;x.fillRect(0,0,512,256);const cx=128,cy=128;const G=x.createRadialGradient(cx,cy,10,cx,cy,75);const f=new T.Color(farbe);G.addColorStop(0,'#'+f.clone().multiplyScalar(1.9).getHexString());G.addColorStop(.8,farbe);G.addColorStop(1,'#120a05');x.fillStyle=G;x.fillRect(0,0,256,256);if(pupille==='gold'){for(let i=0;i<260;i++){x.strokeStyle=`rgba(${60+zufall(i)*60},${35+zufall(i)*30},10,.5)`;x.lineWidth=1;const a=zufall(i,2)*7;x.beginPath();x.moveTo(cx+Math.cos(a)*18,cy+Math.sin(a)*18);x.lineTo(cx+Math.cos(a+.15)*70,cy+Math.sin(a+.15)*70);x.stroke()}}x.fillStyle='#030202';x.beginPath();if(pupille==='schlitz'||pupille==='gold')x.ellipse(cx,cy,9,62,0,0,7);else x.arc(cx,cy,pupille==='gross'?46:34,0,7);x.fill();const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;return q});
  const m=new T.Mesh(new T.SphereGeometry(r,40,28),new T.MeshPhysicalMaterial({map:t,roughness:.08,clearcoat:1,clearcoatRoughness:.03}));g.add(m);g.ball=m;const gl=new T.Mesh(new T.SphereGeometry(r*.17,12,8),new T.MeshBasicMaterial({color:'#fff'}));gl.position.set(-r*.32,r*.42,r*.83);g.add(gl);return g}
// Kralle: gebogener, spitzer Kegel von Ursprung nach +z, krümmt nach -y
export function kralle(l,r,mat,krumm=.35){const n=10,s=12,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,q=r*Math.pow(1-u,.75)*(i===n?0:1);for(let j=0;j<=s;j++){const a=j/s*2*Math.PI;P.push(Math.cos(a)*q*.75,Math.sin(a)*q-krumm*l*u*u,u*l)}}for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*(s+1)+j,b=a+s+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return new T.Mesh(g,mat)}
