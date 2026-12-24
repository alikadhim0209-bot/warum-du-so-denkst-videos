// Honigbiene (Arbeiterin) und Erdhummel, organisch modelliert. Länge ~1, Kopf nach +z, oben +y. Alles reine Funktion der übergebenen Werte.
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {netz,smin,smax,ellipsoid,kapsel,faerben,kugel} from 'sdf';
const C=h=>new T.Color(h),PI=Math.PI,cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};

// ---- Haare: gebogene, spitz zulaufende Strähnen, zufällig auf einer Fläche verteilt ----
export const haarGeo=(r=.02,bieg=.35,ringe=4)=>merk('haar'+[r,bieg,ringe],()=>{const P=[],N=[],F=[],I=[];for(let j=0;j<=ringe;j++){const v=j/ringe,q=r*(1-v*.93);for(let i=0;i<3;i++){const a=i/3*PI*2;P.push(Math.cos(a)*q,v,Math.sin(a)*q+bieg*v*v);const n=V(Math.cos(a)*.75,.65,Math.sin(a)*.75).normalize();N.push(n.x,n.y,n.z);const h=.42+.75*v;F.push(h,h,h)}}for(let j=0;j<ringe;j++)for(let i=0;i<3;i++){const a=j*3+i,b=j*3+(i+1)%3;I.push(a,a+3,b,b,a+3,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(F,3));g.setIndex(I);return g});
// fn(p,n,k) -> {l:Länge, c:Farbe, d:Dicke, leg:[Richtung], w:Anteil} oder null
export function pelz(geo,n,fn,{saat=1,r=.02,rau=.62,eltern}={}){
  const p=geo.attributes.position,no=geo.attributes.normal,ix=geo.index?geo.index.array:Array.from({length:p.count},(_,i)=>i),nt=ix.length/3,S=new Float32Array(nt);let s=0;const a=V(),b=V(),c=V(),e=V(),f=V();
  for(let i=0;i<nt;i++){a.fromBufferAttribute(p,ix[i*3]);b.fromBufferAttribute(p,ix[i*3+1]);c.fromBufferAttribute(p,ix[i*3+2]);s+=e.subVectors(b,a).cross(f.subVectors(c,a)).length();S[i]=s}
  const L=[],m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),O=V(0,1,0);
  for(let k=0;k<n;k++){const z=(k+zufall(k,saat))/n*s;let lo=0,hi=nt-1;while(lo<hi){const h=(lo+hi)>>1;S[h]<z?lo=h+1:hi=h}let u=zufall(k,saat+1),v=zufall(k,saat+2);if(u+v>1){u=1-u;v=1-v}
    const g=[0,1,2].map(j=>ix[lo*3+j]);const P=V(),N=V();[1-u-v,u,v].forEach((w,j)=>{P.addScaledVector(e.fromBufferAttribute(p,g[j]),w);N.addScaledVector(e.fromBufferAttribute(no,g[j]),w)});N.normalize();
    const h=fn(P,N,k);if(!h)continue;const d=N.clone().addScaledVector(V(...(h.leg||[0,0,0])),1).add(V(zufall(k,saat+3)-.5,zufall(k,saat+4)-.5,zufall(k,saat+5)-.5).multiplyScalar(h.wirr??.7)).normalize();
    q.setFromUnitVectors(O,d).multiply(q2.setFromAxisAngle(O,zufall(k,saat+6)*6.28));const l=h.l*(.65+.6*zufall(k,saat+7)),di=(h.d??1)*r*50*l**.5*.33;L.push([m.clone().compose(P.clone().addScaledVector(N,-.004),q,V(di*.35,l,di*.35)),h.c])}
  const mat=new T.MeshPhysicalMaterial({color:'#fff',vertexColors:true,roughness:rau,sheen:.6,sheenRoughness:.4,sheenColor:C('#ffe9c0'),side:T.DoubleSide});
  const M=new T.InstancedMesh(haarGeo(),mat,L.length);L.forEach(([a,c],i)=>{M.setMatrixAt(i,a);M.setColorAt(i,c)});M.castShadow=true;M.receiveShadow=true;M.frustumCulled=false;eltern?.add(M);return M}

const drehKoerper=(prof,sx,sy,ns=56)=>{ // prof(v)->[z,r], entlang -z
  const nv=26,P=[],I=[];for(let j=0;j<=nv;j++){const [z,r]=prof(j/nv);for(let i=0;i<=ns;i++){const a=i/ns*PI*2;P.push(Math.cos(a)*r*sx,Math.sin(a)*r*sy,z)}}for(let j=0;j<nv;j++)for(let i=0;i<ns;i++){const a=j*(ns+1)+i,b=a+ns+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};

// ---- Flügel ----
const fluegelUmriss=(art)=>art==='v'?[[0,.02],[.1,.045],[.3,.06],[.5,.07],[.64,.062],[.69,.03],[.7,-.01],[.67,-.07],[.58,-.125],[.46,-.155],[.34,-.15],[.2,-.105],[.08,-.05],[0,-.02]]:[[0,.015],[.12,.03],[.28,.035],[.42,.025],[.49,-.01],[.48,-.055],[.4,-.095],[.28,-.115],[.15,-.1],[.05,-.05],[0,-.015]];
const adern={v:[[[0,.02],[.2,.05],[.42,.065],[.6,.058]],[[0,.01],[.15,.02],[.3,.012],[.36,.02]],[[.3,.012],[.4,-.01],[.5,-.03],[.63,-.03]],[[0,-.01],[.12,-.03],[.24,-.06],[.36,-.09],[.45,-.12]],[[.12,-.03],[.22,-.015],[.3,.012]],[[.24,-.06],[.3,-.04],[.4,-.05],[.52,-.08],[.56,-.11]],[[.36,.02],[.43,.045],[.55,.045],[.6,.058]],[[.36,.02],[.38,-.01],[.4,-.05]],[[.43,.045],[.47,.0],[.5,-.03]],[[.4,-.05],[.36,-.09]],[[.47,.0],[.52,-.08]],[[.55,.045],[.57,0],[.55,-.03]],[[.08,-.045],[.2,-.09],[.34,-.13]]],
 h:[[[0,.01],[.15,.025],[.3,.03],[.44,.015]],[[0,-.005],[.14,-.02],[.28,-.03],[.42,-.045]],[[.14,-.02],[.2,-.06],[.27,-.1]],[[.2,.027],[.24,-.027]],[[.05,-.03],[.14,-.07],[.18,-.095]]]};
const fluegelTex=(art,dunkel)=>merk('ft'+art+dunkel,()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),X=x=>x*1400+12,Y=y=>(.1-y)*1400+60;const U=fluegelUmriss(art);
  const pfad=()=>{g.beginPath();const n=U.length;for(let i=0;i<n;i++){const a=U[i],b=U[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;i?g.quadraticCurveTo(X(a[0]),Y(a[1]),X(mx),Y(my)):g.moveTo(X((U[n-1][0]+a[0])/2),Y((U[n-1][1]+a[1])/2)),i||g.quadraticCurveTo(X(a[0]),Y(a[1]),X(mx),Y(my))}g.closePath()};
  pfad();g.fillStyle=dunkel?'rgba(150,120,80,.42)':'rgba(226,214,186,.30)';g.fill();g.save();pfad();g.clip();for(let i=0;i<2600;i++){g.fillStyle=`rgba(70,45,20,${.10+.12*zufall(i,3)})`;g.fillRect(zufall(i,1)*1024,zufall(i,2)*400,1.6,1.6)}g.lineCap='round';for(const [k,l] of adern[art].entries()){g.strokeStyle='rgba(74,40,14,.95)';g.lineWidth=k===0?9:k<4?5.5:4;g.beginPath();l.forEach(([x,y],i)=>{if(!i)return g.moveTo(X(x),Y(y));const p=l[i-1],n=l[i+1]||[x,y];i<l.length-1?g.quadraticCurveTo(X(x),Y(y),X((x+n[0])/2),Y((y+n[1])/2)):g.lineTo(X(x),Y(y))});g.stroke()}g.restore();pfad();g.strokeStyle='rgba(84,48,18,.8)';g.lineWidth=4;g.stroke();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
const fluegelGeo=(art,s)=>{const g=new T.PlaneGeometry(.725,.36,18,9);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const u=uv.getX(i),v=uv.getY(i),x=(u*1024-12)/1400,y=.1-((1-v)*512-60)/1400;p.setXYZ(i,x*s,.012*Math.sin(y*46)*stufe(0,.15,x)+.03*x*x,y)}g.computeVertexNormals();return g}; // x nach außen, +z... y->z

// ---- Tier ----
export function biene({art='honig',fremd=false,haare=1,stachel=true}={}){
  const H=art==='hummel',G=new T.Group(),k=new T.Group();G.add(k);
  const chitin=(f,o={})=>new T.MeshPhysicalMaterial({color:f,roughness:.36,clearcoat:.55,clearcoatRoughness:.28,vertexColors:false,...o});
  const dunkel=C(H?'#0f0b09':fremd?'#1a0d07':'#241309'),gelb=H?C('#e2a01c'):fremd?C('#8a4a1c'):C('#c87f28'),hell=H?C('#f4efe2'):fremd?C('#a5774a'):C('#e8c88c'),orange=fremd?C('#5a2c10'):C('#c4701c');
  // Brust
  const bs=H?1.28:1,brust=merk('brust'+bs,()=>netz((x,y,z)=>{let d=ellipsoid(x,y,z,[0,.015,0],[.172*bs,.165*bs,.19*bs]);d=smin(d,ellipsoid(x,y,z,[0,.09*bs,-.075],[.125*bs,.085*bs,.10*bs]),.07);d=smin(d,ellipsoid(x,y,z,[0,-.075,.02],[.12*bs,.10*bs,.15*bs]),.07);return smin(d,kapsel(x,y,z,[0,-.01,.15*bs],[0,-.015,.21*bs],.06),.05)},[[-.3,-.3,-.32],[.3,.3,.34]],.016));
  const bm=new T.Mesh(brust,chitin(dunkel.clone()));bm.castShadow=bm.receiveShadow=true;k.add(bm);
  pelz(brust,Math.round((H?26000:19000)*haare),(p,n,i)=>{if(p.z>.19*bs)return null;const u=zufall(i,40);const l=(H?.105:.066)*(p.y<-.1?.75:1);let c=gelb.clone().lerp(hell,.25+.6*u);if(H){const band=stufe(.035,.075,p.z+p.y*.15);c=C('#17110d').lerp(gelb.clone().lerp(C('#ffd35c'),u*.6),band>.5+.3*(u-.5)?1:0)}else if(p.y<-.09)c.lerp(hell,.6);const q=Math.hypot(p.x,p.y)||1;return{l,c,d:1.25,leg:[-p.y/q*.15*Math.sign(p.x||1),.25,-.95],wirr:.95}},{saat:3,eltern:k});
  // Kopf
  const kopf=new T.Group();kopf.position.set(0,-.045,.225*bs);k.add(kopf);const ks=H?1.1:1;kopf.scale.setScalar(ks);
  const kg=merk('kopf',()=>netz((x,y,z)=>{x=Math.abs(x);let d=ellipsoid(x,y,z,[0,.015,.03],[.135,.125,.066]);d=smin(d,ellipsoid(x,y,z,[0,-.085,.045],[.066,.075,.048]),.06);d=smin(d,ellipsoid(x,y,z,[0,-.045,.085],[.05,.055,.026]),.03);return smin(d,ellipsoid(x,y,z,[0,.10,.035],[.075,.04,.04]),.04)},[[-.2,-.22,-.08],[.2,.2,.16]],.0095));
  const km=new T.Mesh(kg,chitin(dunkel));km.castShadow=km.receiveShadow=true;kopf.add(km);
  // Facettenaugen
  const facett=merk('facett',()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,128);for(let j=-1;j<9;j++)for(let i=-1;i<9;i++){const x=(i+(j%2?.5:0))*16+8,y=j*16+8,r=g.createRadialGradient(x,y,1,x,y,9);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.beginPath();g.arc(x,y,8.6,0,7);g.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,9);t.anisotropy=8;return t});
  const am=new T.MeshPhysicalMaterial({color:H?'#120d0b':'#2a120a',roughness:.24,clearcoat:.7,clearcoatRoughness:.12,bumpMap:facett,bumpScale:1.2,sheen:.4,sheenColor:C('#a0522d')});
  for(const s of [-1,1]){const e=new T.Mesh(new T.SphereGeometry(1,48,32),am);e.scale.set(.042,.098,.056);e.position.set(s*.118,.022,.032);e.rotation.set(-.05,s*.32,s*.20);e.castShadow=true;kopf.add(e)}
  for(const [x,y] of [[0,.118],[-.026,.136],[.026,.136]]){const o=new T.Mesh(new T.SphereGeometry(.0115,16,12),new T.MeshPhysicalMaterial({color:'#2b130a',roughness:.08,clearcoat:1}));o.position.set(x,y,.062);kopf.add(o)}
  pelz(kg,Math.round(5200*haare),(p,n,i)=>{const ax=Math.abs(p.x);if(ax>.088&&p.y>-.07&&p.y<.11)return null;if(p.y<-.10&&n.z>.2)return null;const u=zufall(i,41),oben=p.y>.05;return{l:(oben?.05:.03)*(H?1.25:1),c:H?C(u>.85?'#5a4420':'#1b1410'):gelb.clone().lerp(hell,.45+.5*u),leg:[Math.sign(p.x)*.5,oben?.6:-.75,.1],wirr:.8,d:1.05}},{saat:9,eltern:kopf});
  // Oberkiefer, Rüssel
  for(const s of [-1,1]){const q=new T.Mesh(new T.CapsuleGeometry(.019,.05,6,14),chitin('#5a2a0e'));q.scale.set(1,1,.6);q.position.set(s*.03,-.155,.066);q.rotation.set(.1,0,s*-.55);q.castShadow=true;kopf.add(q)}
  {const r=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.14,.05),V(0,-.17,.03),V(0,-.165,-.04),V(0,-.13,-.11)]),24,.014,10),chitin('#7a4315'));kopf.add(r)}
  // Fühler: Schaft + zehngliedrige Geißel
  const fuehler=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.026,-.005,.098);kopf.add(a);const m=chitin(H?'#0e0a08':'#2a1408',{roughness:.5});const sch=new T.Mesh(new T.CapsuleGeometry(.0088,.105,5,12).translate(0,.055,0),m);sch.castShadow=true;a.add(sch);const kn=new T.Group();kn.position.y=.115;a.add(kn);let q=kn;for(let i=0;i<10;i++){const g=new T.Group();if(i){g.position.y=.0185;g.rotation.x=.035}q.add(g);const me=new T.Mesh(new T.CylinderGeometry(.0098,.0086,.0172,12).translate(0,.0095,0),m);me.castShadow=true;g.add(me);q=g}return{a,kn,s}});
  // Hinterleib: sechs übereinandergeschobene Ringe, biegbar
  const nA=6,LA=H?.60:.565,rM=H?.225:.168,prof=s=>rM*Math.pow(Math.sin(PI*clamp(.035+.945*Math.pow(s,H?.62:.74))),H?.55:.62)*(1-.18*s),leib=new T.Group();leib.position.set(0,-.012,-.175*bs);k.add(leib);
  {const st=new T.Mesh(new T.CapsuleGeometry(.028,.05,5,12).rotateX(PI/2),chitin(dunkel));st.position.z=0;leib.add(st)}
  const ringe=[];let q=leib;for(let i=0;i<nA;i++){const g=new T.Group();if(i)g.position.z=-LA/nA;q.add(g);ringe.push(g);q=g;const s0=i/nA,s1=(i+1)/nA;
    const geo=drehKoerper(v=>{const s=lerp(Math.max(0,s0-.10),s1+(i<nA-1?.022:-.004),v),r=prof(s)*(1+.030*v*(i<nA-1?1:0))-(v>.985&&i<nA-1?.012:0)-(i?.016*(1-stufe(0,.4,v)):0);return[-(s-s0)*LA,Math.max(r,i===nA-1&&v===1?.012:.006)]},1,.93);
    const vz=p=>clamp(-p/LA*nA);faerben(geo,(x,y,z,nx,ny)=>{const v=vz(z),m=rausch(x*30,y*30,z*30)*.08;let c;if(H)c=dunkel.clone();else{const b=[.52,.42,.34,.22,.08,-.2][i];c=dunkel.clone().lerp(orange.clone().multiplyScalar(1.15+.3*rausch(x*60,y*60,z*60)),1-stufe(.50+m,.60+m,v));if(i>=4)c.lerp(dunkel,.25+.2*(i-4));if(y<-.05)c.lerp(orange,.25)}return c});
    const me=new T.Mesh(geo,chitin('#ffffff',{vertexColors:true,roughness:.3,clearcoat:.7}));me.castShadow=me.receiveShadow=true;g.add(me);
    pelz(geo,Math.round((H?4200:1900)*haare*[1.5,1.9,1.8,1.6,1.3,.8][i]),(p,n,j)=>{const v=vz(p.z),u=zufall(j,42);if(H){let c=i===1?gelb.clone().lerp(C('#ffd35c'),u*.6):i>=4?hell.clone():C('#17110d');if(i===0)c=C('#17110d');return{l:.085*(i===5?.7:1),c,leg:[0,0,-.7],wirr:.7}}
      const band=v<.30&&v>.13&&i>0;if(!band&&(i>1||v>.8)&&u>.10)return null;return{l:band?.034:i===0?.055:.034,c:band?hell.clone().lerp(C('#fff4dc'),u*.5):gelb.clone().lerp(hell,.3+u*.4),leg:[0,0,band?-2.2:-1.3],wirr:.5,d:band?1.35:.8}},{saat:20+i,eltern:g})}
  const spitze=new T.Group();spitze.position.z=-LA/nA*.93;ringe[5].add(spitze);
  let sta=null;if(stachel){sta=new T.Group();sta.rotation.x=PI/2;spitze.add(sta);const m=chitin('#6b3410',{roughness:.2,clearcoat:1});const sg=new T.Mesh(new T.ConeGeometry(.0105,.135,14).translate(0,-.0675+.02,0).rotateX(0),m);sg.geometry.rotateX(PI).translate(0,-.0,0);sta.add(sg);sta.userData.netz=sg}
  // Beine: Hüfte, Schenkel, Schiene, Fuß mit Krallen
  const beinM=chitin(H?'#0d0907':fremd?'#1c0e07':'#2a1508',{roughness:.42}),glied=(l,r0,r1,fl=1,bauch=.25)=>drehKoerper(v=>[-v*l,Math.max(.002,lerp(r0,r1,v)*(1+bauch*Math.sin(v*PI))*Math.pow(Math.sin(PI*clamp(.06+.88*v)),.28))],1,fl,16);
  const BM=[{h:[.085,-.115,.105],f:.17,t:.15,s:.175},{h:[.10,-.13,.005],f:.18,t:.175,s:.20},{h:[.095,-.12,-.095],f:.20,t:.225,s:.235}],beine=[];
  for(const s of [1,-1])BM.forEach((d,i)=>{const w=bs,o={s,i,h:V(d.h[0]*s*w,d.h[1]*w,d.h[2]*w),f:d.f*w,t:d.t*w,ta:d.s*w},hi=i===2;const mk=(geo,n,l,sa)=>{const g=new T.Group(),m=new T.Mesh(geo,beinM);m.castShadow=m.receiveShadow=true;g.add(m);k.add(g);if(n)pelz(geo,Math.round(n*haare),(p,nn,j)=>({l,c:H?C('#1b1410'):gelb.clone().lerp(hell,zufall(j,5)*.6),leg:[0,0,-.9],wirr:.5,d:.7}),{saat:sa,eltern:g});return g};
    o.F=mk(glied(o.f,.024,.019,.85),160,.034,60+i);o.T=mk(glied(o.t,.014,hi?.034:.02,hi?.5:.8,.15),hi?420:140,hi?.045:.026,70+i);
    const tg=new T.Group();k.add(tg);o.S=tg;const L=[.44,.13,.11,.10,.17],R0=[hi?.027:.014,.0105,.0095,.009,.0085];let z=0,q=tg;L.forEach((a,j)=>{const g=new T.Group();if(j){g.position.z=-z;g.rotation.x=[0,.10,.10,.08,.05][j]}q.add(g);const l=a*o.ta,geo=glied(l*1.03,R0[j]*w,R0[j]*w*(j?1.1:.9),j||!hi?.9:.5,.05),m=new T.Mesh(geo,beinM);m.castShadow=true;g.add(m);if(!j)pelz(geo,Math.round((hi?260:90)*haare),(p,nn,jj)=>({l:.022,c:H?C('#2a1d10'):gelb.clone().lerp(orange,.4),leg:[0,0,-.9],wirr:.4,d:.7}),{saat:80+i,eltern:g});z=l;q=g});
    for(const c of [-1,1]){const kr=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,0,-z*.95),V(c*.016,.012,-z-.022),V(c*.014,-.014,-z-.03)),8,.0034,6),beinM);q.add(kr)}
    beine.push(o)});
  const Z=V(0,0,-1),richte=(g,a,b)=>{g.position.copy(a);const d=V().subVectors(b,a).normalize();const x=V(0,1,0).cross(d.clone().negate()).normalize();if(x.lengthSq()<.01)x.set(1,0,0);const z=d.clone().negate(),y=z.clone().cross(x);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
  // Fußziel in Tierkoordinaten; knick = Höhe des Knöchels
  G.bein=(n,ziel,{hoch=.055,ein=.42,knie=1}={})=>{const o=beine[n],p=V(...ziel),h=o.h,w=V(p.x-h.x,0,p.z-h.z),lw=w.length()||1e-4;w.divideScalar(lw);const an=p.clone().addScaledVector(w,-o.ta*ein*1.9*Math.min(1,lw/.15)).add(V(0,hoch,0));const dn=p.clone().sub(an);an.copy(p).addScaledVector(dn.normalize(),-o.ta*.93);
    const v=V().subVectors(an,h);let l=clamp(v.length(),Math.abs(o.f-o.t)+.01,o.f+o.t-.003);v.normalize();const an2=h.clone().addScaledVector(v,l);const ca=(o.f*o.f+l*l-o.t*o.t)/(2*o.f*l),sa=Math.sqrt(Math.max(0,1-ca*ca));let up=V(w.x*.35,1*knie,w.z*.35);up.addScaledVector(v,-up.dot(v)).normalize();const kn=h.clone().addScaledVector(v,ca*o.f).addScaledVector(up,sa*o.f);richte(o.F,h,kn);richte(o.T,kn,an2);if(an2.distanceTo(p)>o.ta*1.12)p.copy(an2).addScaledVector(dn,o.ta);richte(o.S,an2,p);return G};
  // Flügel: 0 vorn, 1 hinten je Seite. In Ruhe gefaltet, im Flug mehrere Phasen übereinander
  const fl=[];for(const s of [1,-1])for(const a of ['v','h']){const geo=merk('fg'+a+H,()=>fluegelGeo(a,1).rotateX(0));const sch=[];for(let i=0;i<7;i++){const g=new T.Group();g.position.set(s*.085*bs,(a==='v'?.118:.10)*bs,(a==='v'?.045:-.015)*bs);const m=new T.Mesh(geo,new T.MeshPhysicalMaterial({map:fluegelTex(a,H),transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.18,iridescence:.45,iridescenceIOR:1.35,iridescenceThicknessRange:[180,420],specularIntensity:.8,envMapIntensity:.8}));m.scale.set(H?.92*1.05:1,1,s>0?1:1);if(s<0)m.scale.x*=-1;m.castShadow=false;m.renderOrder=3;g.add(m);k.add(g);sch.push({g,m})}fl.push({s,a,sch})}
  // flug 0–1: 0 gefaltet; t für die Phase
  G.fluegel=(flug,t=0,{spreiz=0,zittern=0}={})=>{for(const f of fl)f.sch.forEach(({g,m},i)=>{const s=f.s,v=f.a==='v';if(flug<=0){g.visible=i===0;m.material.opacity=1;const y=(v?1.40:1.27)-spreiz*.75;g.rotation.set(0,s*y,s*(.05+(v?.055:.02)+spreiz*.25+zittern*Math.sin(t*190+(v?0:.6))*.12),'YZX');g.children[0].rotation.x=v?-.18:-.1;return}
      g.visible=true;m.castShadow=false;const ph=(i+.5)/7,w=Math.sin((ph-.5)*PI)*.86+.10,j=Math.sin(t*61+i*2.1+(s>0?0:.3))*.09;m.material.opacity=(i===0||i===6?.62:.30)*(.85+.3*Math.sin(t*47+i*1.7));g.rotation.set(0,s*(.18+.22*w+(v?0:.30)),s*(w+j),'YZX');g.children[0].rotation.x=-.35*Math.cos((ph-.5)*PI)});return G};
  // Hinterleib biegen: b gesamt in rad (positiv = Spitze nach unten/vorn), puls atmet
  G.leib=(b,t=0,{atem=1,seit=0,gewicht=[.7,.9,1.1,1.1,1.1,1.1]}={})=>{ringe.forEach((g,i)=>{g.rotation.x=-b/6*gewicht[i];g.rotation.y=seit/6;if(i)g.position.z=-LA/nA*(1+.035*atem*Math.sin(t*9-i*.25))});return G};
  G.fuehlen=(t,{l=0,hoch=0}={})=>{for(const f of fuehler){const q=f.s>0?0:1.7;f.a.rotation.set(.75-hoch+.16*Math.sin(t*5.1+q)+l,0,-f.s*(.75+.12*Math.sin(t*3.7+q)),'ZXY');f.kn.rotation.set(1.35+.22*Math.sin(t*6.3+q*2),0,-f.s*(.35+.1*Math.sin(t*4.4+q)))}return G};
  G.kopfDrehen=(x,y=0,z=0)=>{kopf.rotation.set(x,y,z);return G};
  // Standbild auf dem Boden (Tierhöhe h über den Füßen); schritt = Laufphase
  G.fussplatz=(n,h=.27)=>{const o=beine[n];return[o.s*[.25,.36,.33][o.i]*bs,-h,[.31,.03,-.37][o.i]*bs]};
  G.stehen=(t,{h=.27,schritt=0,weite=.12,hoehe=.05}={})=>{for(let n=0;n<6;n++){const p=G.fussplatz(n,h),ph=((schritt+((n%3===1)===(n<3)?.5:0))%1+1)%1;if(schritt){const a=ph<.5?ph*2:1-(ph-.5)*2;p[2]+=(ph<.5?lerp(-1,1,stufe(0,1,ph*2)):lerp(1,-1,(ph-.5)*2))*weite*.5;p[1]+=ph<.5?Math.sin(ph*2*PI)*hoehe:0}G.bein(n,p)}return G};
  G.fliegen=(t)=>{for(let n=0;n<6;n++){const o=beine[n],w=Math.sin(t*3.1+n)*.012;G.bein(n,[o.s*[.10,.15,.12][o.i]*bs+w,[-.27,-.33,-.36][o.i]*bs+w,[.14,-.09,-.36][o.i]*bs],{hoch:.10,ein:.1})}G.fluegel(1,t);return G};
  Object.assign(G,{k,kopf,leibG:leib,ringe,spitze,stachel:sta,beine,fl,fuehler,bs});G.leib(.15).stehen(0).fuehlen(0).fluegel(0);return G}

// ---- Stachelapparat: Spitze bei y=0, Schaft nach oben, Länge 1. Zwei Stechborsten mit Widerhaken in einer Stachelrinne, Kolben, Giftblase, Chitinplatten ----
export function apparat({glatt=false,blase=true,durchsicht=false,fein=1,nur}={}){
  const G=new T.Group(),am=(f,o={})=>new T.MeshPhysicalMaterial({color:f,roughness:.24,clearcoat:.9,clearcoatRoughness:.15,...o});
  const rS=y=>.004+.052*Math.pow(clamp(y),.8);
  const rinne=netz((x,y,z)=>{const r=rS(y);let d=Math.hypot(x*1.05,z+r*.32)-r*.86;d=Math.max(d,-y-.0,y-1.02);const Q=[0,0,0];return smin(d,ellipsoid(x,y,z,[0,1.12,-.01],[.095,.20,.085]),.10)},[[-.14,-.03,-.13],[.14,1.36,.12]],.0085/fein);
  faerben(rinne,(x,y,z)=>C('#4a1f08').lerp(C('#c57a2c'),stufe(-.1,1.1,y)*.8+.12*rausch(x*50,y*14,z*50)));
  const rm=new T.Mesh(rinne,am('#fff',{vertexColors:true,...(durchsicht?{transparent:true,opacity:.38,depthWrite:false}:{})}));rm.castShadow=!durchsicht;G.add(rm);
  // Stechborste mit rückwärts gerichteten Zähnen
  const borste=s=>{const hk=Array.from({length:glatt?0:10},(_,i)=>.045+.047*i+.0012*i*i);const f=(x,y,z)=>{const r=rS(y),cx=s*r*.50,cz=r*.34;let d=Math.hypot(x-cx,(z-cz))-r*.50;d=Math.max(d,-y-.012,y-1.25);for(const h of hk){if(Math.abs(y-h-.025)>.07)continue;const g=.55+.45*Math.sin(PI*clamp((h-.0)/.56));d=smin(d,kapsel(x,y,z,[s*r*.72,h-.012,r*.42],[s*(rS(h)+.040*g),h+.034*g,r*.62],.0135*g,.0046),.012)}return d};const g=netz(f,s>0?[[-.02,-.03,-.02],[.13,1.27,.10]]:[[-.13,-.03,-.02],[.02,1.27,.10]],.0052/fein);faerben(g,(x,y,z)=>C('#3a1605').lerp(C('#d98a34'),clamp(stufe(-.1,.9,y)*.6+.38*stufe(.8,1.6,Math.abs(x)/rS(y)))));const m=new T.Mesh(g,am('#fff',{vertexColors:true}));m.castShadow=m.receiveShadow=true;const q=new T.Group();q.add(m);G.add(q);return q};
  const L=borste(1),R=borste(-1);
  const bl=new T.Group();G.add(bl);let sack,saft;
  if(blase){const f=(x,y,z)=>{let d=ellipsoid(x,y,z,[.035,1.80,-.05],[.22,.27,.20]);d=smin(d,kapsel(x,y,z,[0,1.26,-.02],[.02,1.62,-.04],.045,.11),.16);return smin(d,kapsel(x,y,z,[.05,2.0,-.05],[.10,2.13,-.05],.06,.018),.10)+.006*rausch(x*9,y*9,z*9)};const g=netz(f,[[-.3,1.2,-.36],[.34,2.2,.26]],.02);sack=new T.Mesh(g,am('#f3ead2',{transparent:true,opacity:durchsicht?.26:.42,roughness:.12,depthWrite:!durchsicht,sheen:.5,sheenColor:C('#fff'),side:T.FrontSide}));sack.renderOrder=4;bl.add(sack);
    const g2=netz((x,y,z)=>f(x,y,z)+.035,[[-.3,1.2,-.36],[.34,2.2,.26]],.022);saft=new T.Mesh(g2,am('#efc65e',{transparent:true,opacity:.8,roughness:.3,emissive:'#c98a1a',emissiveIntensity:durchsicht?.45:.12}));saft.renderOrder=3;bl.add(saft);{const dr=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(.10,2.11,-.05),V(.17,2.23,-.03),V(.10,2.32,.05),V(-.03,2.27,.08),V(-.10,2.36,.02),V(-.02,2.45,-.03)]),60,.016,8),am('#efe2c4',{roughness:.4}));dr.castShadow=true;bl.add(dr)}
    // Chitinplatten (Quadrat-, Dreieck-, Längsplatte) und helle Muskeln
    for(const s of [-1,1]){const p=netz((x,y,z)=>{x*=s;let d=ellipsoid(x,y,z,[.20,1.32,.02],[.035,.20,.13]);d=smin(d,ellipsoid(x,y,z,[.15,1.12,.05],[.028,.12,.06]),.05);return smin(d,kapsel(x,y,z,[.17,1.05,.06],[.06,.98,.05],.02,.016),.04)},s>0?[[0,.9,-.16],[.28,1.6,.2]]:[[-.28,.9,-.16],[0,1.6,.2]],.0125);faerben(p,(x,y,z)=>C('#7a3b12').lerp(C('#dca052'),stufe(1,1.55,y)));const m=new T.Mesh(p,am('#fff',{vertexColors:true,...(durchsicht?{transparent:true,opacity:.55}:{})}));m.castShadow=true;bl.add(m);
      const mu=netz((x,y,z)=>{x*=s;const w=.006*Math.sin((x*6+y*2+z*8)*18);return smin(ellipsoid(x,y,z,[.135,1.42,-.06],[.075,.20,.10]),ellipsoid(x,y,z,[.12,1.2,-.03],[.05,.13,.07]),.06)+w},s>0?[[0,.98,-.22],[.25,1.7,.1]]:[[-.25,.98,-.22],[0,1.7,.1]],.0125);const mm=new T.Mesh(mu,am('#eadfca',{roughness:.45,clearcoat:.4,...(durchsicht?{transparent:true,opacity:.45,depthWrite:false}:{})}));mm.castShadow=true;bl.add(mm);bl.userData['m'+s]=mm}}
  // Pumpen: Borsten gleiten abwechselnd, Muskeln und Blase pulsieren
  G.pumpe=(t,{hub=.045,tempo=9}={})=>{const w=Math.sin(t*tempo);L.position.y=hub*w;R.position.y=-hub*w;if(sack){const q=1+.018*Math.sin(t*tempo*2);sack.scale.set(q,1,q);for(const s of [-1,1]){const m=bl.userData['m'+s];m.position.y=s*w*.022;m.scale.set(1,1-.03*s*w,1)}}};
  Object.assign(G,{rinne:rm,L,R,blaseG:bl,sack,saft,rS});G.pumpe(0);return G}

// Leichte Biene als ein einziges Netz für Schwärme (Länge ~1, Kopf +z): Kopf, Augen, Brust, gestreifter Hinterleib, vier Flügel, sechs Beine
export const schwarmGeo=()=>merk('schwarm',()=>{const L=[],F=(g,fn)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.computeVertexNormals();const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)fn(p.getX(i),p.getY(i),p.getZ(i),i).toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));L.push(g)};const o=C('#c8741f'),d=C('#1c0e07'),y=C('#b98a45');
  F(new T.SphereGeometry(1,14,10).scale(.13,.13,.07).translate(0,-.03,.26),()=>d);for(const s of [-1,1])F(new T.SphereGeometry(1,8,6).scale(.04,.09,.05).translate(s*.115,0,.27),()=>C('#2a120a'));
  F(new T.IcosahedronGeometry(1,3).scale(.18,.175,.20),(a,b,c,i)=>y.clone().multiplyScalar(.7+.6*zufall(Math.floor(i/3),2)));
  F(new T.SphereGeometry(1,16,24).rotateX(PI/2).scale(.155,.145,.30).translate(0,-.10,-.42),(a,b,c)=>Math.sin((c+.42)*52)>.05?o:d);
  for(const s of [-1,1]){for(const [w,l,z,r] of [[.11,.33,.03,.5],[.08,.23,-.08,.15]])F(new T.CircleGeometry(1,14).rotateX(-PI/2).scale(l,1,w).translate(l,0,0).rotateZ(r).scale(s,1,1).translate(s*.08,.12,z),()=>C('#cfc6b2'));for(const z of [.10,0,-.1])F(new T.CylinderGeometry(.012,.008,.3,5).rotateX(.35).rotateZ(s*.3).translate(s*.13,-.25,z-.05),()=>d)}
  return mergeGeometries(L)});
