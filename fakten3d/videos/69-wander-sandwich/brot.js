// Das Wander-Sandwich (immer gleich, nie angebissen), das Ziegelstein-Brot, zwei Teller
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
const PI=Math.PI,{sin,cos,abs,pow,sign}=Math;
export const HX=.088,HZ=.070,HOCH=.084;                          // halbe Breite, halbe Tiefe, Höhe des Wander-Sandwichs
const krume=(name,grund,pore,roest)=>malTex(name,512,512,(g,w,h)=>{g.fillStyle=grund;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=1+5*pow(zufall(i,3),4)*2;g.fillStyle=`rgba(${pore},${.10+.25*zufall(i,4)})`;g.beginPath();g.ellipse(x,y,r*1.3,r,zufall(i,5)*3,0,7);g.fill()}for(let i=0;i<90;i++){const x=zufall(i,6)*w,y=zufall(i,7)*h,r=20+60*zufall(i,8),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${roest},.20)`);q.addColorStop(1,`rgba(${roest},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}});
const min1=x=>Math.min(1,x);const eck=(a,rx,rz,e)=>{const c=cos(a),s=sin(a);return[sign(c)*pow(abs(c),2/e)*rx,sign(s)*pow(abs(s),2/e)*rz]};
// geschlossene Scheibe: um(a)->[x,z], y(rho,a)->Höhe der Mitte, dick(rho)
export function scheibe({rx,rz,e=2,um,y,dick,rand=0,farbe,kruste,N=88,M=12,mat}){um??=(a=>eck(a,rx,rz,e));const P=[],U=[],C=[],I=[],R=[];for(let k=0;k<=M;k++)R.push([Math.pow(k/M,.8),1]);for(let k=1;k<5;k++)R.push([1,1-k/2.5,k]);for(let k=M;k>=0;k--)R.push([Math.pow(k/M,.8),-1]);const f=new T.Color(farbe),kr=new T.Color(kruste||farbe);
  R.forEach(([rho,s,seit])=>{for(let i=0;i<=N;i++){const a=i/N*2*PI,[x,z]=um(a),w=Math.sqrt(Math.max(0,1-pow(rho,10)*(seit?0:.55))),h=dick*.5*(seit?s*.62:s*w),aus=seit?1+.012*(1-s*s):1,b=rand&&rho>.5?1+0:1;P.push(x*rho*aus*b,y(rho,a)+h,z*rho*aus);U.push(x*rho/.2+.5,z*rho/.2+.5);const q=kruste?stufe(.88,.965,rho):0,t=f.clone().lerp(kr,q).multiplyScalar(.90+.18*zufall(i*7+Math.round(rho*40),9));C.push(t.r,t.g,t.b)}});
  const n=N+1;for(let k=0;k<R.length-1;k++)for(let i=0;i<N;i++){const a=k*n+i;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
const stoffe=()=>({brot:new T.MeshPhysicalMaterial({map:krume('krume69','#ffffff','120,70,25','205,140,60'),bumpMap:krume('krume69','#ffffff','120,70,25','205,140,60'),bumpScale:.9,vertexColors:true,roughness:.92,side:T.DoubleSide}),salat:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide,sheen:.3}),glatt:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),kaese:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide})});
const scheibenrand=(rx,rz)=>a=>{const [x,z]=eck(a,rx,rz,4.2);const b=z<0?1+.10*cos(clamp(x/rx,-1,1)*PI/2):1;return[x*(z<0?1.03:1),z*b]};
// ---------- Wander-Sandwich. Ursprung = Mitte Unterseite. dehne(L,{sack}) zieht es in x wie Gummi, L=1 normal
export function sandwich(b,{eltern}={}){const g=new T.Group();(eltern||b.s).add(g);const S=stoffe(),um=scheibenrand(HX,HZ),L=[];const add=o=>{const m=scheibe(o);g.add(m);L.push(m)};
  add({um,y:()=>.0105,dick:.021,farbe:'#eec88a',kruste:'#a5611f',mat:S.brot});
  const blatt=(y0,k,s)=>add({um:a=>{const [x,z]=um(a),r=1.10+.05*sin(a*7+s)+.035*sin(a*13+s*2);return[x*r,z*r]},y:(r,a)=>y0+(.0075*sin(a*9+s)+.004*sin(a*17+s*3))*pow(r,5)-.005*pow(r,8)*k,dick:.0028,farbe:'#9ccb3e',kruste:'#3f9326',mat:S.salat,N:150});
  blatt(.0245,1,.4);
  add({um:a=>{const [x,z]=um(a),r=1.055+.03*sin(a*5+1);return[x*r,z*r]},y:(r,a)=>.0305+.0035*sin(a*6)*pow(r,6)-.004*pow(r,9),dick:.0055,farbe:'#ec9c94',kruste:'#d96f70',mat:S.glatt});
  add({um:a=>{const [x,z]=eck(a,HX*1.09,HZ*1.12,7);return[x,z]},y:(r,a)=>.0375-.014*pow(r,7)*pow(abs(sin(2*a)),2.2),dick:.0055,farbe:'#f7c233',mat:S.kaese,N:120});
  for(const [x,z] of [[-.048,.026],[.020,.034],[.052,-.020],[-.022,-.026]])add({um:a=>[x+.037*cos(a),z+.037*sin(a)],y:()=>.0465,dick:.0085,farbe:'#e0452c',kruste:'#b81d18',mat:S.glatt,N:40,M:6});
  blatt(.0545,.9,2.1);
  add({um,y:(r)=>.0700+.0045*(1-r*r),dick:.023,farbe:'#eec07a',kruste:'#9a5519',mat:S.brot});
  const R=L.map(m=>m.geometry.attributes.position.array.slice());let alt=1;
  g.dehne=(l=1,{sack=0}={})=>{const key=l+sack*7;if(key===alt)return;alt=key;const k=(l-1)/.8,a=HX;L.forEach((m,j)=>{const p=m.geometry.attributes.position.array,q=R[j];for(let i=0;i<q.length;i+=3){const s=clamp(q[i]/a,-1,1),rest=q[i]-s*a,d=1+k*(1-s**4),v=Math.pow(d,-.32);p[i]=a*(s+k*(s-s**5/5))+rest;p[i+1]=HOCH/2+(q[i+1]-HOCH/2)*v-sack*(1-s*s);p[i+2]=q[i+2]*v}m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals()})};
  g.ende=l=>HX*(1+(l-1));return g}
// ---------- Ziegelstein-Brot: dunkles eckiges Schwarzbrot auf einem Holzbrett. deckel(a) klappt die obere Scheibe nach hinten
export const ZX=.128,ZZ=.082,ZH=.118;
const ziegel=()=>malTex('ziegel69',512,256,(g,w,h)=>{g.fillStyle='#b9452a';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const z=k=>zufall(i,k+20);g.fillStyle=['rgba(90,24,14,.35)','rgba(226,130,92,.35)','rgba(60,20,16,.3)','rgba(240,190,150,.25)'][i%4];const r=.6+3.2*pow(z(3),5)*3;g.beginPath();g.ellipse(z(1)*w,z(2)*h,r*1.4,r,z(4)*3,0,7);g.fill()}});
export function ziegelbrot(b,{eltern}={}){const g=new T.Group();(eltern||b.s).add(g);const S=stoffe();S.brot.color.set('#ffffff');const um=a=>eck(a,ZX,ZZ,9),DU='#7a4a28',KR='#3b1f10';
  const inn=new T.Group();g.add(inn);inn.add(scheibe({um,y:()=>.011,dick:.022,farbe:DU,kruste:KR,mat:S.brot}));
  const tx=ziegel(),mz=new T.MeshStandardMaterial({map:tx,bumpMap:tx,bumpScale:2.2,roughness:.95});const st=b.quader(.212,.062,.112,mz,[0,.022+.031,.004],null,{r:.004,eltern:inn});g.stein=st;
  // Salat: Blatt auf dem Stein, Rüsche ringsum
  const blatt=scheibe({um:a=>{const r=1+.10*sin(a*7)+.06*sin(a*13+1);return[.060*r*cos(a)+.052,.040*r*sin(a)+.004]},y:(r,a)=>.0885+.007*sin(a*8)*pow(r,3)+.004*r,dick:.0026,farbe:'#a8d848',kruste:'#3f9a2a',mat:S.salat,N:120});inn.add(blatt);
  {const N=220,K=7,P=[],C=[],I=[],h=new T.Color('#8fbf45'),d=new T.Color('#2f7424');for(let k=0;k<=K;k++)for(let i=0;i<=N;i++){const a=i/N*2*PI,[x,z]=um(a),u=k/K,w=(.010*sin(a*23+u*2)+.006*sin(a*41+u*5))*sin(PI*min1(u*1.1))+.011*sin(a*17+1)*u*u,l=Math.hypot(x,z);P.push(x*(.955+w/l*1.1+.05*sin(PI*u)),.0215+.079*u+.005*sin(a*19)*u*(1-u),z*(.945+w/l*1.1+.05*sin(PI*u)));const c=h.clone().lerp(d,.25+.75*pow(abs(u-.35)*1.4,1.2)).multiplyScalar(.85+.25*zufall(i,k));C.push(c.r,c.g,c.b)}for(let k=0;k<K;k++)for(let i=0;i<N;i++){const a=k*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.setIndex(I);q.computeVertexNormals();const m=new T.Mesh(q,S.salat);m.castShadow=m.receiveShadow=true;inn.add(m);g.ruesche=m}
  const D=new T.Group();D.position.set(0,.094,-ZZ);g.add(D);const o=scheibe({um,y:r=>.0125+.004*(1-r*r),dick:.024,farbe:DU,kruste:KR,mat:S.brot});o.position.z=ZZ;D.add(o);
  // Rüsche zeigt vorn nicht über den Stein, sobald der Deckel offen ist: sie klappt nach außen
  g.deckel=a=>{D.rotation.x=-a;g.ruesche.scale.y=lerp(1,.40,stufe(0,.8,a));g.ruesche.position.y=.0215*(1-g.ruesche.scale.y)};g.D=D;return g}
// ---------- Teller: cremeweiß mit breitem blauem Rand und Goldstrich
export const TELL=.128;
export function teller(b,{eltern,farbe='#2752a8'}={}){const g=new T.Group();(eltern||b.s).add(g);const c=(p,m)=>{const e=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),72),m);e.castShadow=e.receiveShadow=true;g.add(e)},w=new T.MeshPhysicalMaterial({color:'#f4ecd8',roughness:.28,clearcoat:.5,side:T.DoubleSide}),r=new T.MeshPhysicalMaterial({color:farbe,roughness:.25,clearcoat:.6,side:T.DoubleSide}),go=new T.MeshStandardMaterial({color:'#d8a53c',roughness:.3,metalness:.9,side:T.DoubleSide});
  c([[0,.001],[.070,.001],[.074,.004],[.100,.0125],[TELL,.0185]],w);c([[TELL,.0185],[TELL+.0005,.0205],[TELL-.002,.0213]],go);c([[TELL-.002,.0213],[.100,.0150]],r);c([[.100,.0150],[.0985,.0143]],go);c([[.0985,.0143],[.078,.0065],[0,.0062]],w);g.ab=.0066;return g}
