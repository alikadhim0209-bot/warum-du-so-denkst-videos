// Gegenstände: Tür, Stadtplan, Zeitung, Eisbecher mit Löffel, Stofftasche
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {marke,aufGeo} from '../../engine/marke.js';
import {KI} from './leute.js';
const PI=Math.PI,{sin,cos,abs}=Math;
export const lathe=(P,seg=40)=>new T.LatheGeometry(P.map(([x,y])=>new T.Vector2(x,y)),seg);
// ---------- Tür: 1,20 × 2,10 × 0,045 m. Ursprung = Mitte der Unterkante
export const TW=1.20,TB=2.10,TD=.045;
const lackTex=(k,f)=>malTex('lack63'+k,512,1024,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,l=60+zufall(i,3)*260;c.fillStyle=i%2?`rgba(255,255,255,${.05+.10*zufall(i,4)})`:`rgba(${f},${.03+.07*zufall(i,5)})`;c.fillRect(x,y,1+zufall(i,6)*3,l)}for(let i=0;i<46;i++){const x=zufall(i,11)<.5?zufall(i,12)*26:w-zufall(i,12)*26,y=zufall(i,13)*h;c.fillStyle='rgba(150,118,80,.55)';c.beginPath();c.ellipse(x,y,1.5+zufall(i,14)*3,2+zufall(i,15)*8,0,0,7);c.fill()}});
export function tuer(b,{farbe='#4a9ae2',zeichen=true,braun=false}={}){const g=new T.Group();b.add(g);const tx=lackTex(braun?'b':'a',braun?'60,30,10':'20,70,120'),m=new T.MeshPhysicalMaterial({color:farbe,map:tx,bumpMap:tx,bumpScale:.5,roughness:.55,clearcoat:.12,clearcoatRoughness:.5}),q=(w,h,d,x,y,z,r=.006,mt=m)=>b.quader(w,h,d,mt,[x,y+h/2,z],null,{r,eltern:g});
  const R=.135,M=.13;// Rahmenfries, Füllungen vertieft
  q(TW,TB,TD-.018,0,0,0,.004);
  for(const s of [-1,1])for(const x of [-1,1])q(R,TB,.010,x*(TW/2-R/2),0,s*(TD/2-.005),.004);
  for(const s of [-1,1]){for(const [y,h] of [[0,.20],[.78,.14],[TB-.14,.14]])q(TW-R*2+.004,h,.010,0,y,s*(TD/2-.005),.004);
    // Zierleisten der Füllungen
    for(const [y,h] of [[.20,.58],[.92,TB-.14-.92]]){const wi=TW-R*2;for(const x of [-1,1])q(.018,h,.013,x*(wi/2-.009),y,s*(TD/2-.0085),.004);for(const yy of [y,y+h-.018])q(wi,.018,.013,0,yy,s*(TD/2-.0085),.004);if(h<.7)q(wi-.13,h-.13,.012,0,y+.065,s*(TD/2-.010),.006)}}
  const me=new T.MeshPhysicalMaterial({color:'#c9973e',metalness:.9,roughness:.32});
  for(const s of [-1,1]){q(.045,.20,.008,TW/2-.062,.98,s*(TD/2+.003),.004,me);b.rohr([V(TW/2-.062,1.10,s*(TD/2)),V(TW/2-.062,1.10,s*(TD/2+.045)),V(TW/2-.085,1.10,s*(TD/2+.052)),V(TW/2-.18,1.095,s*(TD/2+.050))],.0095,me,{eltern:g,seg:30})}
  for(const y of [.25,1.72])b.zylinder(.011,.11,me,[-TW/2-.002,y+.055,TD/2-.004],null,{eltern:g,seg:16});
  let z=null;if(zeichen)z=marke('die-psyche',{breite:.56,stil:'gemalt',farbe:'#ffffff',pos:[.13,1.62,TD/2-.0035],eltern:g});
  g.zeichen=z;g.kante=(s,y)=>g.localToWorld(V(s*TW/2,y,0));
  g.setze=(x,y,z,yaw=0,roll=0)=>{g.position.set(x,y,z);g.rotation.set(0,yaw,roll);g.updateMatrixWorld(true)};return g}
// ---------- Stadtplan: Faltblatt 4 × 2 Felder, ohne Schrift
const planTex=()=>malTex('plan63',1024,700,(c,w,h)=>{c.fillStyle='#f3ecd6';c.fillRect(0,0,w,h);const F=['#f7e2b0','#f1d6b8','#e6e0c6','#efe6cd'];for(let i=0;i<16;i++)for(let j=0;j<11;j++){c.fillStyle=F[Math.floor(zufall(i*13+j,1)*4)];c.fillRect(i*w/16+4,j*h/11+4,w/16-8,h/11-8)}
  c.fillStyle='#a9cf86';for(const [x,y,a,d] of [[.18,.25,.09,.12],[.72,.68,.12,.10],[.55,.18,.06,.07],[.33,.82,.08,.07]]){c.beginPath();c.ellipse(x*w,y*h,a*w,d*h,.3,0,7);c.fill()}
  c.strokeStyle='#8fc3e0';c.lineWidth=44;c.lineCap='round';c.beginPath();c.moveTo(-20,h*.55);c.bezierCurveTo(w*.3,h*.25,w*.5,h*.95,w+20,h*.45);c.stroke();
  c.strokeStyle='#ffffff';c.lineWidth=13;for(const [a,d,e,f] of [[0,.38,1,.12],[.05,0,.42,1],[.62,0,.80,1],[0,.90,1,.74],[.25,0,.98,.95]]){c.beginPath();c.moveTo(a*w,d*h);c.lineTo(e*w,f*h);c.stroke()}c.strokeStyle='#e8a33a';c.lineWidth=9;c.beginPath();c.moveTo(0,h*.38);c.lineTo(w,h*.12);c.stroke();
  c.strokeStyle='#d6443a';c.lineWidth=7;c.setLineDash([18,14]);c.beginPath();c.moveTo(w*.2,h*.7);c.lineTo(w*.45,h*.6);c.lineTo(w*.5,h*.35);c.lineTo(w*.7,h*.3);c.stroke();c.setLineDash([]);c.fillStyle='#d6443a';c.beginPath();c.arc(w*.7,h*.3,15,0,7);c.fill();
  c.fillStyle='rgba(90,70,40,.16)';for(let i=1;i<4;i++)c.fillRect(i*w/4-2,0,4,h);c.fillRect(0,h/2-2,w,4)});
export const PW=.46,PH=.315;
export function plan(b){const nx=16,ny=8,P=[],U=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,zx=abs(((u*4)%2)-1),zy=abs(((v*2)%2)-1);P.push((u-.5)*PW,(v-.5)*PH,(zx-.5)*.020+(zy-.5)*.010-.03*(2*u-1)**2);U.push(u,v)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const n=g.toNonIndexed();n.computeVertexNormals();
  const G=new T.Group(),t=planTex(),mk=s=>new T.MeshStandardMaterial({map:t,roughness:.92,side:s,emissive:'#fff2d8',emissiveMap:t,emissiveIntensity:.10});const m=new T.Mesh(n,mk(T.DoubleSide));m.castShadow=m.receiveShadow=true;G.add(m);b.add(G);
  // Mitte C, X = rechte Richtung des Blatts, Y = oben
  G.setze=(C,X,Y)=>{const x=X.clone().normalize(),y=Y.clone().addScaledVector(x,-Y.dot(x)).normalize(),z=x.clone().cross(y);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));G.position.copy(C);G.updateMatrixWorld(true)};G.rand=(u,v)=>G.localToWorld(V((u-.5)*PW,(v-.5)*PH,-.03*(2*u-1)**2));return G}
// ---------- Zeitung, aufgeschlagen, ohne lesbare Schrift: graue Zeilen und Bilder
const zeitTex=k=>malTex('zeit63'+k,768,1080,(c,w,h)=>{c.fillStyle='#ece8dc';c.fillRect(0,0,w,h);const Z=(x,y,a,d,n)=>{for(let i=0;i<n;i++){c.fillStyle=`rgba(50,48,46,${.30+.14*zufall(i,k)})`;c.fillRect(x,y+i*d,a*(i%7===6?.55:.93+.07*zufall(i,k+3)),d*.42)}};
  const B=(x,y,a,d,f)=>{const g=c.createLinearGradient(x,y,x,y+d);g.addColorStop(0,f[0]);g.addColorStop(.55,f[1]);g.addColorStop(.56,f[2]);g.addColorStop(1,f[3]);c.fillStyle=g;c.fillRect(x,y,a,d)};
  c.fillStyle='#3a3836';if(k%2===0){c.fillRect(50,54,w-100,46);c.fillRect(50,118,w-320,30);B(50,180,w-100,320,['#b8c4cc','#dfe4e4','#6f7a68','#4f574a']);c.fillStyle='rgba(60,60,60,.8)';c.beginPath();c.arc(w*.4,330,54,0,7);c.fill();c.fillRect(w*.4-70,384,140,116);for(let i=0;i<3;i++)Z(50+i*228,530,206,17,28)}
  else{for(let i=0;i<3;i++)Z(50+i*228,60,206,17,i===1?10:26);c.fillStyle='#3a3836';c.fillRect(278,250,206,24);B(278,300,434,250,['#c9c1b0','#e4ddcc','#8a7f6c','#5f584b']);c.fillStyle='#3a3836';c.fillRect(50,590,w-100,34);for(let i=0;i<3;i++)Z(50+i*228,650,206,17,21)}});
export const ZW=.285,ZH=.39;
export function zeitung(b){const G=new T.Group();b.add(G);const nx=12,ny=6;
  const blatt=(s,tx,tief=.075,o=0)=>{const P=[],U=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;P.push(s*ZW*u*.97,(v-.5)*ZH,-tief*u**1.6+.012*sin(PI*u)*(1-2*v)*.5+o-.006*sin(u*9+v*2)*u);U.push(s>0?u:1-u,v)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;s>0?I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1):I.push(a,a+nx+2,a+1,a,a+nx+1,a+nx+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:zeitTex(tx),roughness:.95,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m};
  for(const [s,t] of [[1,0],[-1,1]]){G.add(blatt(s,t));G.add(blatt(s,t+2,.070,-.004))}
  const D=new T.Group();D.add(blatt(1,2,.02));G.add(D);D.visible=false;
  // C = Mitte des Falzes, X = links des Lesers, Y = oben; +z zeigt vom Leser weg
  G.setze=(C,X,Y)=>{const x=X.clone().normalize(),y=Y.clone().addScaledVector(x,-Y.dot(x)).normalize(),z=x.clone().cross(y);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));G.position.copy(C);G.updateMatrixWorld(true)};
  G.rand=(s,v=.5)=>G.localToWorld(V(s*ZW*.955,(v-.5)*ZH,-.072));
  // Umblättern: u 0..1, das Blatt schwenkt auf der Leserseite von rechts (-x) nach links (+x). Liefert den Griffpunkt
  G.blaettern=u=>{D.visible=u>0&&u<1;const a=lerp(PI-.24,.24,u);D.rotation.y=a;D.position.z=-.006;D.updateMatrixWorld(true);return D.localToWorld(V(ZW*.95,-ZH*.22,-.019))};
  return G}
// ---------- Eisbecher mit Holzlöffel
const eisMat=(f)=>{const t=malTex('eis63',256,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=i%2?'rgba(255,255,255,.4)':'rgba(120,70,60,.10)';c.beginPath();c.arc(zufall(i,1)*w,zufall(i,2)*h,1+zufall(i,3)*4,0,7);c.fill()}});return new T.MeshPhysicalMaterial({color:f,map:t,bumpMap:t,bumpScale:1.6,roughness:.62,sheen:.4,sheenColor:'#fff'})};
export const kugelRauh=(r,saat=1,st=.10)=>{const g=new T.SphereGeometry(r,40,28),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=sin(v.x/r*5+saat)*cos(v.y/r*6+saat*2)*sin(v.z/r*5.5+saat*3)+.5*sin(v.x/r*13+v.y/r*11+saat)*sin(v.z/r*12);v.multiplyScalar(1+st*n*.6);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
export const CR=.044,CH=.082;
export function becher(b,{zeichen=false,eis=true}={}){const G=new T.Group();b.add(G);const tx=malTex('pappe63',256,256,(c,w,h)=>{c.fillStyle='#fdf6e6';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle=i%2?'rgba(255,255,255,.4)':'rgba(120,90,50,.05)';c.fillRect(zufall(i,1)*w,zufall(i,2)*h,2,2)}c.fillStyle='#e8746a';c.fillRect(0,h*.90,w,h*.05)});
  const m=new T.MeshStandardMaterial({map:tx,roughness:.85,side:T.DoubleSide});const co=b.netz(lathe([[0,0],[.033,0],[.034,.004],[CR,CH-.004],[CR+.0022,CH-.002],[CR+.0022,CH+.001],[CR-.0008,CH],[CR-.0025,CH-.004],[.032,.006],[0,.006]],48),m,null,null,G);
  if(eis){const K=[['#f3a7b8',.026,-.017,CH+.002,.006],['#fbeecb',.026,.018,CH+.004,.004],['#8a5a3a',.024,0,CH+.004,-.020]];K.forEach(([f,r,x,y,z],i)=>b.netz(kugelRauh(r,i+1),eisMat(f),[x,y,z],null,G));b.netz(lathe([[0,.070],[.038,.069],[.0405,.066]],32),eisMat('#f6cdbf'),null,null,G)}
  if(zeichen)G.zeichen=marke('die-psyche',{breite:.098,stil:'druck',farbe:'#2f6f77',radius:.0405,pos:[0,.044,.0398],abstand:.0006,rot:[-.12,0,0],eltern:G});
  G.setze=(P,auf=V(0,1,0),yaw=0)=>{G.position.copy(P);G.quaternion.setFromUnitVectors(V(0,1,0),auf.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw));G.updateMatrixWorld(true)};return G}
export const LL=.125;
export function loeffel(b,{klecks=false}={}){const G=new T.Group();b.add(G);const s=new T.Shape(),w=.0042,B=.0105;s.moveTo(-w,0);s.lineTo(-w*.8,LL*.6);s.bezierCurveTo(-B,LL*.68,-B,LL*.98,0,LL);s.bezierCurveTo(B,LL*.98,B,LL*.68,w*.8,LL*.6);s.lineTo(w,0);s.quadraticCurveTo(0,-.004,-w,0);const g=new T.ExtrudeGeometry(s,{depth:.0014,bevelEnabled:true,bevelSize:.0005,bevelThickness:.0005,bevelSegments:2,curveSegments:14});b.netz(g,new T.MeshStandardMaterial({color:'#d9b380',roughness:.8}),[0,0,-.0007],null,G);if(klecks){const k=b.netz(kugelRauh(.0085,4),eisMat('#f3a7b8'),[0,LL*.84,.004],null,G);k.scale.set(1,1.3,.6)}
  // P = Stielende, d = Richtung zur Mulde, n = Oberseite
  G.setze=(P,d,n=V(0,1,0))=>{const y=d.clone().normalize(),z=n.clone().addScaledVector(y,-n.dot(y)).normalize(),x=y.clone().cross(z);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));G.position.copy(P);G.updateMatrixWorld(true)};G.stiel=u=>G.localToWorld(V(0,LL*u,0));return G}
// ---------- Stofftasche quer über der Schulter: Gurt und Beutel liegen auf der Kleidung und folgen dem Körper
export function tasche(b,m,{farbe='#dcc9a2',zeichen=true}={}){const f=m.ur[KI('oa_l')][1]/1.44,pk=[];for(const n in m.teile){if(/schuh|sohle|stiefel|sneaker|gesicht|haar|hand|zaehne|zunge|brau|wimp|brille/.test(n))continue;const p=m.teile[n].geometry.attributes.position;if(!m.teile[n].geometry.attributes.skinIndex)continue;for(let i=0;i<p.count;i++){const y=p.getY(i)/f,x=p.getX(i)/f;if(y>.80&&y<1.60&&abs(x)<.235-.05*stufe(1.3,1.5,y))pk.push([x,y,p.getZ(i)/f])}}
  const yk=['huefte','bauch','bauch2','brust1','brust'].map(n=>m.ur[KI(n)][1]),K=['huefte','bauch','bauch2','brust1','brust'].map(KI),wk=y=>{let a=0;while(a<4&&y>yk[a+1])a++;const e=a<4?clamp((y-yk[a])/(yk[a+1]-yk[a])):0;return[K[a],K[Math.min(4,a+1)],1-e,e]};
  // Schnitt der Schrägebene mit dem Körper: für jeden Winkel der äußerste Punkt nahe der Ebene
  const A=V(.075,1.50,0),E=V(-.175,.93,.0),ax=E.clone().sub(A).normalize(),nn=V(-ax.y,ax.x,0).normalize(),M=A.clone().lerp(E,.5),L=A.distanceTo(E)/2,n=72,rad=[];for(let i=0;i<n;i++){const a=i/n*2*PI,dx=cos(a),dz=sin(a);let r=0;for(const [x,y,z] of pk){const px=x-M.x,py=y-M.y,h=px*nn.x+py*nn.y;if(abs(h)>.022)continue;const s=px*ax.x+py*ax.y,l=s*dx+z*dz,q=abs(s*dz-z*dx);if(l>r&&q<.02+.03*l)r=l}rad.push(r)}
  for(let k=0;k<4;k++){const o=rad.slice();for(let i=0;i<n;i++)rad[i]=Math.max(o[i],(o[(i+n-1)%n]+o[i]+o[(i+1)%n])/3,(o[(i+n-2)%n]+o[(i+2)%n])/2*.985)}
  const P=[],U=[],I=[],SI=[],SW=[],bh=.017;const pkt=(i,h,o)=>{const a=(i%n)/n*2*PI,r=rad[i%n]+.004+o;return M.clone().addScaledVector(ax,cos(a)*r).addScaledVector(nn,h).add(V(0,0,sin(a)*r)).multiplyScalar(f)};
  for(let i=0;i<=n;i++)for(const [h,o] of [[-bh,-.001],[-bh,.0025],[bh,.0025],[bh,-.001]]){const p=pkt(i,h,o);P.push(p.x,p.y,p.z);U.push(i*.12,h/bh*.5+.5);const w=wk(p.y);SI.push(w[0],w[1],0,0);SW.push(w[2],w[3],0,0)}for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k,c=a+4;I.push(a,a+1,c,a+1,c+1,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();
  const tx=malTex('leinen63',256,256,(c,w,h)=>{c.fillStyle='#f2f2f2';c.fillRect(0,0,w,h);for(let y=0;y<64;y++)for(let x=0;x<64;x++){c.fillStyle=(x+y)%2?`rgba(0,0,0,${.06+.10*zufall(x*64+y,3)})`:`rgba(255,255,255,.4)`;c.fillRect(x*4,y*4,4,4)}},{wdh:[3,3]}),mt=new T.MeshStandardMaterial({map:tx,bumpMap:tx,bumpScale:.6,color:farbe,roughness:.95,side:T.DoubleSide});const gurt=m.netzTeil('gurt',g,mt);m.teile.gurt=gurt;
  // Beutel: flaches Kissen an der rechten Hüfte, am Hüftknochen, leicht nach vorn gedreht
  const hu=m.ur[KI('huefte')],W=.31,H=.33,bg=new T.SphereGeometry(1,48,32),q=bg.attributes.position,se=(v,e)=>Math.sign(v)*Math.pow(abs(v),e);for(let i=0;i<q.count;i++){const x=se(q.getX(i),.32),y=se(q.getY(i),.30),z=q.getZ(i),ra=Math.max(abs(x),abs(y));q.setXYZ(i,x*W/2*(1-.05*y),y*H/2-.012*(1-x*x)*(y>0?1:0),z*.040*(1-.35*y)+.004*sin(x*7+y*3)*(1-ra**4));bg.attributes.uv.setXY(i,x*W/2/.30,y*H/2/.30)}bg.computeVertexNormals();
  const B=new T.Mesh(bg,mt);B.castShadow=B.receiveShadow=true;const G=new T.Group();G.add(B);if(zeichen){G.zeichen=marke('die-psyche',{breite:.25,stil:'stempel',farbe:'#7a3326',pos:[0,-.01,.0475],rot:[-.085,0,0],eltern:G})}
  // Lasche oben am Beutel zum Gurt
  G.position.set(-.232*f-hu[0],.90*f-hu[1],.075*f-hu[2]);G.rotation.set(-.02,-.95,0,'YXZ');m.k.huefte.add(G);m.tasche=G;return G}

// ---------- Zeitung gerollt (zum Weglaufen)
export function rolle(b){const G=new T.Group();b.add(G);const m=new T.MeshStandardMaterial({map:zeitTex(1),roughness:.95,side:T.DoubleSide});const P=[],U=[],I=[],n=60;for(let i=0;i<=n;i++){const a=i/n*4.4*PI,r=.012+.0032*a/PI*1.0;for(const y of [-.17,.17]){P.push(cos(a)*r,y,sin(a)*r);U.push(i/n,y>0?1:0)}}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();b.netz(g,m,null,null,G);G.setze=(C,auf)=>{G.position.copy(C);G.quaternion.setFromUnitVectors(V(0,1,0),auf.clone().normalize());G.updateMatrixWorld(true)};return G}
// ---------- Bauzaun mit Schild
export function bauzaun(b,pos,rot=0){const G=new T.Group();b.add(G);G.position.set(...pos);G.rotation.y=rot;const m=b.mat('#a9b1b6',{rau:.45,metall:.7}),w=2.6,h=1.18;for(const x of [-1,0,1])b.zylinder(.019,h,m,[x*w/2,h/2+.03,0],null,{eltern:G,seg:16});for(const y of [.10,h])b.zylinder(.017,w,m,[0,y+.02,0],[0,0,PI/2],{eltern:G,seg:16});for(let i=1;i<32;i++)b.zylinder(.0026,h-.1,m,[-w/2+i*w/32,h/2+.05,0],null,{eltern:G,seg:6});for(let i=1;i<7;i++)b.zylinder(.0026,w,m,[0,.10+i*.155,.003],[0,0,PI/2],{eltern:G,seg:6});for(const x of [-1,1])b.quader(.26,.12,.62,b.mat('#5c6064',{rau:.95}),[x*w/2,.06,0],null,{eltern:G,r:.02});
  const s=b.netz(new T.PlaneGeometry(1,1),b.mat('#fff'),[0,0,-5],null,G);s.visible=false;const z=marke('die-psyche',{breite:.66,stil:'emaille',pos:[0,.74,.026],eltern:G});G.zeichen=z;return G}
