// Hemdkragen mit Krawatte (Krawatte kann baumeln) und Halstuch, passgenau zur Ruhelage der Figur, hängen am Brustknochen
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
const PI=Math.PI,{sin,cos,abs}=Math;
const flaeche=(f,n,m)=>{const P=[],U=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const q=f(i/n,j/m);P.push(q[0],q[1],q[2]);U.push(i/n,j/m)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=i*(m+1)+j,B=A+m+1;I.push(A,B,A+1,A+1,B,B+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
// Halsring der Figur: a = Winkel (0 vorn), h = Höhe über dem Ring, e = Abstand nach außen
const ringP=R=>(a,h,e)=>{const c=(1+cos(a))/2;return[(R.rx+e)*sin(a),lerp(R.yh,R.yv,c)+h,lerp(R.zh,R.zv,c)+e*cos(a)]};
const front=(m,re)=>{let A=null;m.traverse(o=>{if(!A&&o.isSkinnedMesh&&re.test(o.name))A=o.geometry.attributes.position});return y=>{let z=-9;for(let i=0;i<A.count;i++)if(abs(A.getY(i)-y)<.012&&abs(A.getX(i))<.03&&A.getZ(i)>z)z=A.getZ(i);return z}};
export function kragen(b,m,{hemd='#f4f5f6',schlips='#f2b51d',re=/^hemdzu/}={}){const G=new T.Group(),br=m._r('brust');G.position.copy(br).negate();m.k.brust.add(G);const st=new T.MeshPhysicalMaterial({color:hemd,roughness:.8,side:T.DoubleSide,sheen:.2}),R={rx:.070,yh:1.530,yv:1.476,zh:-.052,zv:.100},r=ringP(R);
  const add=(g,mt,e=G)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;e.add(q);return q};
  add(flaeche((u,v)=>r(lerp(.05,2*PI-.05,u),-.010+.044*v,.001+.003*v),64,4),st);
  for(const s of [1,-1])add(flaeche((u,v)=>{const a=lerp(lerp(.07,.50,v),PI+.02,u),bo=lerp(-.040,-.006,stufe(0,.42,u)),w=Math.min(1,v*5),h=v<.2?.034+.005*sin(w*PI*.5):lerp(.039,bo,(v-.2)/.8),hi=stufe(.55,.85,u),e=(.004+.010*w+.012*Math.max(0,v-.2)*lerp(1.4,.7,u))*(1-.55*hi);const p=r(a,lerp(h,Math.max(h,.018),hi),e);return[p[0]*s,p[1],p[2]]},34,12),st);
  // Knoten und Blatt der Krawatte
  const f=front(m,re),kr=new T.MeshPhysicalMaterial({color:schlips,roughness:.62,side:T.DoubleSide,sheen:.6,sheenRoughness:.5,sheenColor:new T.Color('#ffe39a')}),K=new T.Group(),ky=1.487,kz=f(1.465)+.012;K.position.set(0,ky,kz);G.add(K);
  const kg=new T.SphereGeometry(1,28,20),p=kg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=(y+1)/2;const w=lerp(.0125,.0225,Math.pow(v,.8));const q=n=>Math.sign(n)*Math.pow(abs(n),.75);p.setXYZ(i,q(x)*w,q(y)*.0215-.003,q(z)*.012*(1-.25*abs(x))+.0012*sin(x*3+y*7))}kg.computeVertexNormals();add(kg,kr,K);
  const Y0=-.018,LEN=.405,zz=[];for(let i=0;i<=40;i++)zz.push(f(ky+Y0-LEN*i/40)+lerp(.010,.0005,stufe(.55,.80,i/40))-kz);const gl=zz.map((_,i)=>{let s=0,n=0;for(let k=-3;k<=3;k++){const q=zz[clamp(i+k,0,40)];if(q>-1){s+=q;n++}}return s/n});
  const bg=flaeche((u,v)=>{const y=Y0-LEN*v,w=lerp(.0125,.040,stufe(0,.75,v))*(v>.93?lerp(1,.05,(v-.93)/.07):1),x=(u-.5)*2;return[x*w,y,gl[Math.round(v*40)]+.004*(1-x*x)*(1-v*.9)]},10,40);const B=add(bg,kr,K);
  // baumeln: w = Winkel nach vorn (0 = liegt an), q seitlich
  const ruhe=bg.attributes.position.array.slice(),A=bg.attributes.position;m.schlips=(w=0,q=0)=>{if(w<.10){w=0;q=0}for(let i=0;i<A.count;i++){const x=ruhe[i*3],y=ruhe[i*3+1]-Y0,z=ruhe[i*3+2],k=stufe(0,-.10,y),c=cos(w*k),s=sin(w*k),z1=lerp(z,.004,clamp(w*3)*k);A.setXYZ(i,x+q*y*k,y*c+Y0,z1-y*s)}A.needsUpdate=true;bg.computeVertexNormals()};
  m.kragen=G;return G}
// Halstuch: weicher gefalteter Ring mit kleinem Knoten links vorn und zwei Zipfeln
export function tuch(b,m,farbe='#17707c'){const G=new T.Group();G.position.copy(m._r('brust')).negate();m.k.brust.add(G);const mt=new T.MeshPhysicalMaterial({color:farbe,roughness:.62,side:T.DoubleSide,sheen:.5,sheenRoughness:.5,sheenColor:new T.Color('#7fd0d6')}),R={rx:.066,yh:1.520,yv:1.448,zh:-.050,zv:.088},r=ringP(R);
  const add=(g,e=G)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;e.add(q);return q};
  add(flaeche((u,v)=>{const a=u*2*PI,w=v*2*PI,fa=1+.16*sin(w*4+a*2.0)+.10*sin(w*7-a*3),di=lerp(.020,.026,(1+cos(a))/2),h=cos(w)*di*fa*1.35,e=.010+sin(w)*di*.72*fa;return r(a,h+.004,e)},96,40));
  const kp=r(.62,-.004,.034);const k=add(new T.SphereGeometry(.0165,20,14));k.position.set(...kp);k.scale.set(.95,.75,.5);
  for(const [dx,l,dr] of [[.010,.085,.18],[-.014,.070,-.28]])add(flaeche((u,v)=>{const x=(u-.5)*2,w=lerp(.007,.026,Math.pow(v,.8));const y=-l*v*(1+.12*x*(dr>0?1:-1));return[kp[0]+dx*.4+dr*l*v+x*w,kp[1]-.008+y,kp[2]+.004+.006*sin(x*5+v*3)*v-.004*v]},12,12));
  return G}
// Ohrringe: kleine Perlen am Ohrläppchen
export function perlen(b,m){let A=null;m.traverse(o=>{if(o.name==='gesicht')A=o.geometry.attributes.position});const k=m._r('kopf');for(const s of [1,-1]){let bi=-1,d=-9;for(let i=0;i<A.count;i++){const x=A.getX(i)*s,y=A.getY(i),z=A.getZ(i);if(z<k.z-.045||z>k.z+.03||y<k.y-.02||y>k.y+.03)continue;const q=x-1.2*abs(y-(k.y+.004));if(q>d){d=q;bi=i}}const q=new T.Mesh(new T.SphereGeometry(.0052,18,14),new T.MeshPhysicalMaterial({color:'#f5efe4',roughness:.2,clearcoat:.8,sheen:.3}));q.position.set(A.getX(bi)+s*.003,A.getY(bi),A.getZ(bi)).sub(k);q.castShadow=true;m.k.kopf.add(q)}}
