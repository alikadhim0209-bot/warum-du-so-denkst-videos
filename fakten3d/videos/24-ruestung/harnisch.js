// Harnisch um 1600 aus gewölbten Blechen: Brust, Rücken, Bauchreifen, Beintaschen, Schultern, Arme, Beine, Helm. Dazu Waffen und Rüstungsständer.
// Koordinaten: Ruhehaltung der Figur (Füße y=0, Blick +z), Meter.
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {KNOCHEN} from 'mensch';
const PI=Math.PI,G=T.Group,ga=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
// ---------- Stahl ----------
const kratzer=()=>malTex('kratzer',1024,1024,(g,W,H)=>{g.fillStyle='#8c8c8c';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){const v=90+zufall(i,1)*110|0,r=30+zufall(i,2)*120;const x=zufall(i,3)*W,y=zufall(i,4)*H;for(const dx of [-W,0,W])for(const dy of [-H,0,H]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(${v},${v},${v},.16)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,r*2,r*2)}}
  g.lineWidth=1;for(let i=0;i<2600;i++){const x=zufall(i,5)*W,y=zufall(i,6)*H,l=6+zufall(i,7)*70,a=(zufall(i,8)-.5)*.5+(i%5===0?1.4:0),v=zufall(i,9)>.5?205:70;g.strokeStyle=`rgba(${v},${v},${v},${.08+.16*zufall(i,10)})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}},{wdh:[1,1],farbe:false});
export const stahl=(o={})=>new T.MeshPhysicalMaterial({color:'#c9ced6',metalness:1,roughness:.42,roughnessMap:kratzer(),bumpMap:kratzer(),bumpScale:.35,side:T.DoubleSide,...o});
export const messing=()=>new T.MeshPhysicalMaterial({color:'#d2a24a',metalness:1,roughness:.3,side:T.DoubleSide});
export const leder=(b,f='#5b3a22')=>b.stoff('leder',{farbe:f,meter:.5});
// Blech: fn(u,v)->[x,y,z], doppelwandig mit Rand. mass = Texturkachel in m
export function blech(nu,nv,fn,{dicke=.0016,um=false,mass=.3}={}){const n=nu+1,N=(nv+1)*n,A=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)A.push(fn(i/nu,j/nv));
  const nor=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=(a,c)=>A[clamp(c,0,nv)*n+(um?((a%nu)+nu)%nu:clamp(a,0,nu))];const p=k(i+1,j),q=k(i-1,j),r=k(i,j+1),s=k(i,j-1);const ax=p[0]-q[0],ay=p[1]-q[1],az=p[2]-q[2],bx=r[0]-s[0],by=r[1]-s[1],bz=r[2]-s[2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;nor.push([x/l,y/l,z/l])}
  const P=[],U=[],I=[];const L=[0];let su=0;for(let k=0;k<2;k++)for(let j=0;j<=nv;j++){su=0;for(let i=0;i<=nu;i++){const a=A[j*n+i],m=nor[j*n+i],q=k?-dicke:0;P.push(a[0]+m[0]*q,a[1]+m[1]*q,a[2]+m[2]*q);U.push(a[0]/mass+a[2]/mass*.6,a[1]/mass)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*n+i;I.push(a,a+1,a+n+1,a,a+n+1,a+n);const c=a+N;I.push(c,c+n+1,c+1,c,c+n,c+n+1)}
  const g=new T.BufferGeometry();const naht=(l)=>{for(let i=0;i<l.length-1;i++){const s=P.length/3;for(const q of [l[i],l[i+1],l[i+1]+N,l[i]+N]){P.push(P[q*3],P[q*3+1],P[q*3+2]);U.push(U[q*2],U[q*2+1])}I.push(s,s+2,s+1,s,s+3,s+2)}};
  const R=[...Array(n).keys()];naht(R);naht(R.map(i=>nv*n+i).reverse());if(!um){naht([...Array(nv+1).keys()].map(j=>j*n).reverse());naht([...Array(nv+1).keys()].map(j=>j*n+nu))}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  if(um){const q=g.attributes.normal;for(let k=0;k<2;k++)for(let j=0;j<=nv;j++){const a=k*N+j*n,c=a+nu,v=V(q.getX(a)+q.getX(c),q.getY(a)+q.getY(c),q.getZ(a)+q.getZ(c)).normalize();q.setXYZ(a,...v);q.setXYZ(c,...v)}}
  return g}
const glattForm=(pts,n=60)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),true,'catmullrom',.45);return new T.Shape(c.getPoints(n).map(q=>new T.Vector2(q.x,q.y)))};
const netz=(g,geo,mat,p,r)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;if(p)m.position.set(...p);if(r)m.rotation.set(...r);g.add(m);return m};
const wulst=(g,mat,pts,r=.005,zu=false)=>netz(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),zu),Math.max(24,pts.length*2),r,8,zu),mat);
const nieten=(g,mat,pts,r=.0042)=>{const im=new T.InstancedMesh(new T.SphereGeometry(r,10,7),mat,pts.length),M=new T.Matrix4();pts.forEach((p,i)=>im.setMatrixAt(i,M.makeTranslation(...p)));im.castShadow=true;im.frustumCulled=false;g.add(im);return im};
// ---------- Brustplatte: Fläche um den Rumpf. a = Winkel (0 vorn), h = 0 Taille … 1 Schulter ----------
export const TAILLE=1.035,HB=.40,DELLE={a:-.40,h:.52};
const wB=h=>lerp(.150,.186,stufe(0,.55,h))-.020*stufe(.62,1,h),tB=h=>.128+.040*ga(h,.34,.30)-.014*stufe(.6,1,h)-.008*stufe(.25,0,h);
const oben=a=>{const q=Math.abs(a);return q<.72?lerp(.775,1,stufe(.18,.66,q)):lerp(1,.42,stufe(.72,1.52,q)**.8)};
export function brustPunkt(a,h,d=0,dick=0){const grat=.012*Math.exp(-Math.abs(a)/.11)*stufe(0,.12,h),s=Math.sin(a),c=Math.cos(a);let r=1;let x=s*(wB(h)+dick),y=TAILLE+h*HB,z=.012+Math.sign(c)*Math.abs(c)**.86*(tB(h)+dick)+grat;
  if(d){const p=DELLP,q=Math.hypot(x-p[0],y-p[1]),e=d*Math.exp(-((q/.022)**2.4))-d*.12*ga(q,.038,.010);x-=DELLN[0]*e;y-=DELLN[1]*e;z-=DELLN[2]*e}return[x,y,z]}
let DELLP=null,DELLN=null;{const p=brustPunkt(DELLE.a,DELLE.h),q=brustPunkt(DELLE.a+.01,DELLE.h),r=brustPunkt(DELLE.a,DELLE.h+.01);const n=V(...q).sub(V(...p)).cross(V(...r).sub(V(...p))).normalize();DELLP=p;DELLN=n.toArray()}
export const delleOrt=()=>[DELLP,DELLN];
export function brust(b,{fein=1,delle=0,ma,gold,zier=true,dick=0}={}){const g=new G(),S=ma||stahl(),M=gold||messing(),A=1.5;const f=d=>(u,v)=>{const a=(u*2-1)*A;return brustPunkt(a,v*oben(a),d,dick)};
  const nu=Math.round(150*fein),nv=Math.round(110*fein),m=netz(g,blech(nu,nv,f(delle),{dicke:.0022+dick}),S);g.userData.platte=m;let da=delle;
  g.userData.delle=d=>{if(Math.abs(d-da)<1e-5)return;da=d;const q=blech(nu,nv,f(d),{dicke:.0022});m.geometry.attributes.position.copy(q.attributes.position);m.geometry.attributes.normal.copy(q.attributes.normal);m.geometry.attributes.position.needsUpdate=m.geometry.attributes.normal.needsUpdate=true};
  const rand=(v,o=0,n=70)=>Array.from({length:n+1},(_,i)=>{const a=(i/n*2-1)*A;return brustPunkt(a,oben(a)*v,0,o+dick)});
  wulst(g,S,rand(1,-.001),.0055);wulst(g,S,rand(0,.002),.005);
  // Taillenflansch
  netz(g,blech(80,5,(u,v)=>{const a=(u*2-1)*A,p=brustPunkt(a,0,0,dick);const e=1+.17*v*v;return[p[0]*e,p[1]-.026*v,.012+(p[2]-.012)*e]},{dicke:.0018}),S);
  if(zier){const linie=(fn,r=.0017,n=90)=>wulst(g,M,Array.from({length:n+1},(_,i)=>fn(i/n)),r);linie(u=>{const a=(u*2-1)*A;return brustPunkt(a,oben(a)*.955,0,.0012+dick)});linie(u=>{const a=(u*2-1)*A;return brustPunkt(a,oben(a)*.90,0,.0010+dick)});linie(u=>brustPunkt((u*2-1)*A,.05,0,.0012+dick));
    nieten(g,M,Array.from({length:25},(_,i)=>{const a=((i+.5)/25*2-1)*A*.97;return brustPunkt(a,oben(a)*.928,0,.0015+dick)}),.0036)}
  return g}
export function ruecken(b,{fein=1,ma,dick=0}={}){const g=new G(),S=ma||stahl();const f=(u,v)=>{const a=PI+(u*2-1)*1.5,q=Math.abs(a-PI),h=v*(q<.7?lerp(.93,1,stufe(.1,.6,q)):lerp(1,.42,stufe(.7,1.5,q)**.8));const d=.112+.030*ga(h,.68,.3)-.012*stufe(.7,1,h);return[Math.sin(a)*(wB(h)+.004+dick),TAILLE+h*HB,-.004+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.86*(d+dick)]};
  netz(g,blech(80*fein|0,60*fein|0,f,{dicke:.002+dick}),S);wulst(g,S,Array.from({length:61},(_,i)=>f(i/60,1)),.005);return g}
// Schulterriemen und Gürtel
export function riemen(b,{f='#4a2c18'}={}){const g=new G(),L=leder(b,f),M=messing();for(const s of [-1,1]){const a=brustPunkt(s*.62,.93,0,.004),p=[a,[s*.112,TAILLE+HB+.014,.055],[s*.112,TAILLE+HB+.016,0],[s*.105,TAILLE+HB-.01,-.075]];const c=new T.CatmullRomCurve3(p.map(q=>V(...q)));netz(g,blech(24,2,(u,v)=>{const q=c.getPoint(u);return[q.x+(v-.5)*.03,q.y+.003,q.z]},{dicke:.004}),L);const n=netz(g,new T.TorusGeometry(.013,.0028,8,20),M,[a[0],a[1]+.012,a[2]+.004],[-.5,0,0]);n.scale.set(1.2,1,1)}return g}
// Bauchreifen (vorn, 3 Folgen) + Beintaschen aus geschobenen Folgen
export function taschen(b,{ma,dick=0,fein=1}={}){const g=new G(),S=ma||stahl(),M=messing();
  for(let k=0;k<2;k++)netz(g,blech(60*fein|0,4,(u,v)=>{const a=(u*2-1)*1.35,e=1.13+.07*(k+v),p=brustPunkt(a,0,0,dick);return[p[0]*e,TAILLE-.018-.030*(k+v*1.15),.012+(p[2]-.012)*e*.97]},{dicke:.0016+dick*.7}),S);
  for(const s of [-1,1])for(let k=0;k<5;k++){const y0=TAILLE-.075-k*.042;netz(g,blech(26,5,(u,v)=>{const w=.098-.004*k-.012*stufe(3.4,5,k+v),a=(u*2-1)*1.05;return[s*(.098+.004*k)+Math.sin(a)*w,y0-.050*v+(k===4?-.012*Math.cos(a):0),.075+.004*(k&1)+Math.cos(a)*(.080+dick)+.012*Math.sin(v*PI)-.012*k*.35]},{dicke:.0015+dick*.7}),S);nieten(g,M,[-1,1].map(q=>[s*(.098+.004*k)+q*.075,y0-.012,.125-.012*k*.35+dick]),.0036)}
  return g}
// ---------- Glieder: Hülse um Knochenachse ----------
const achse=(m,a,c)=>{const n=x=>m.ur[KNOCHEN.findIndex(k=>k.name===x)],p=V(...n(a)),q=V(...n(c)),d=q.clone().sub(p),L=d.length();const g=new G();g.position.copy(p);g.quaternion.setFromUnitVectors(V(0,-1,0),d.normalize());return[g,L]};
// f(y 0..1) -> Radius ; Winkelbereich w (halb), Mitte wm (0 = vorn)
const huelse=(L,y0,y1,f,{w=PI*.98,wm=0,dick=0,nu=40,nv=14,tief=1}={})=>blech(nu,nv,(u,v)=>{const a=wm+(u*2-1)*w,y=lerp(y0,y1,v),r=f(v)+dick;return[Math.sin(a)*r,-y*L,Math.cos(a)*r*tief]},{dicke:.0015+dick*.8});
export function armzeug(b,m,s,{ma,dick=0}={}){const S=ma||stahl(),M=messing(),q=s>0?'l':'r',T_={};
  // Schulter: Kuppel + drei Folgen
  {const [g,L]=achse(m,'oa_'+q,'ua_'+q);const k=new G();g.add(k);for(let i=0;i<5;i++)netz(k,blech(40,6,(u,v)=>{const a=(u*2-1)*1.9+s*PI/2,t=(i+v*1.25)/5,r=(.088+.016*Math.sin(t*PI*.8)-.012*t+dick)*(i?1:Math.sqrt(1-(1-v)**2*.92));return[Math.sin(a)*r+s*.004,.062-.205*t+(i?0:(1-v)*.012),Math.cos(a)*r*1.05]},{dicke:.0016+dick*.7}),S);nieten(k,M,[0,1,2,3].flatMap(i=>[-1,1].map(z=>[s*.06,.03-.041*i,z*(.09+dick)])),.0038);T_.schulter={knochen:'oa_'+q,g};
   const [h]=achse(m,'oa_'+q,'ua_'+q);netz(h,huelse(L,.40,.88,v=>.062-.006*v+.004*ga(v,0,.1)+.004*ga(v,1,.1),{dick}),S);T_.oberarm={knochen:'oa_'+q,g:h}}
  {const [g,L]=achse(m,'ua_'+q,'ha_'+q);for(let i=0;i<3;i++)netz(g,blech(34,8,(u,v)=>{const a=(u*2-1)*2.2+PI,t=(i+v*1.2-1.6)/1.6,r=.058+.012*Math.cos(t*1.2)+dick+(i===1?.006:0);return[Math.sin(a)*r,-t*.062,Math.cos(a)*r*1.08]},{dicke:.0015+dick*.7}),S);
   const f=netz(g,blech(20,10,(u,v)=>{const a=u*2*PI;return[s*(.066+dick)+s*.012*(1-v*v),Math.sin(a)*.058*v,Math.cos(a)*.058*v-.01]},{um:true}),S);T_.ellbogen={knochen:'ua_'+q,g};
   const [h]=achse(m,'ua_'+q,'ha_'+q);netz(h,huelse(L,.24,.97,v=>.054-.012*v+.005*ga(v,1,.08)+.010*Math.sin(v*PI),{dick}),S);for(const z of [-1,1])nieten(h,M,[.35,.6,.85].map(y=>[z*(.052+dick),-y*L,.012]),.0036);T_.unterarm={knochen:'ua_'+q,g:h}}
  return T_}
export function beinzeug(b,m,s,{ma,dick=0}={}){const S=ma||stahl(),M=messing(),q=s>0?'l':'r',T_={};
  {const [g,L]=achse(m,'os_'+q,'us_'+q);for(let i=0;i<8;i++)netz(g,blech(34,5,(u,v)=>{const a=(u*2-1)*1.75+s*.12,t=(i+v*1.2)/8,r=.112-.028*t+dick+.0022*(i&1)+.003*Math.sin(v*PI);return[Math.sin(a)*r,-(.20+.62*t)*L,Math.cos(a)*r*1.02+.004]},{dicke:.0015+dick*.7}),S);nieten(g,M,Array.from({length:8},(_,i)=>[s*(.075-.02*i/8)+s*dick*.7,-(.23+.62*i/8)*L,.082-.018*i/8+dick*.7]),.0038);T_.schenkel={knochen:'os_'+q,g}}
  {const [g,L]=achse(m,'us_'+q,'fu_'+q);for(let i=0;i<4;i++)netz(g,blech(34,8,(u,v)=>{const a=(u*2-1)*1.7,t=(i+v*1.2-2)/2,r=.066+.012*Math.cos(t*1.3)+dick+(i===1?.005:0);return[Math.sin(a)*r,-t*.085,Math.cos(a)*r*1.12+.008]},{dicke:.0015+dick*.7}),S);T_.knie={knochen:'us_'+q,g};
   const [h]=achse(m,'us_'+q,'fu_'+q);netz(h,huelse(L,.24,.93,v=>.066+.010*Math.sin(v*PI*.9)-.018*v+.004*ga(v,1,.08),{dick,nu:40,nv:18,tief:1.08}),S);T_.schiene={knochen:'us_'+q,g:h}}
  return T_}
// ---------- Sturmhaube: Glocke mit Kamm, Augenschirm, Wangenklappen, Nackenfolgen. Ursprung = Kopfmitte (m.kopf) ----------
export function helm(b,{ma,dick=0,federn=null}={}){const g=new G(),S=ma||stahl(),M=messing(),k=1+dick*4;
  const gl=(a,t)=>{const th=t*PI/2,r=Math.cos(th)**.9,kamm=.030*Math.exp(-((Math.sin(a)*r/.13)**2))*stufe(.12,.6,t)*(1);return[Math.sin(a)*r*.121*k,.020+Math.sin(th)*.118*k+kamm,-.008+Math.cos(a)*r*.140*k]};
  netz(g,blech(96,40,(u,v)=>gl(u*2*PI,v*.995),{um:true,dicke:.0018+dick*.5}),S);
  // Kamm
  netz(g,blech(60,8,(u,v)=>{const w=lerp(.06,1.02,u)*PI,h=.034*Math.sin(clamp(u*.96+.02)*PI)**.6,z=-.008+Math.cos(w)*.136*k,y=.020+Math.sin(w)*.121*k;const q=v*2-1;return[.004*q*(1-.0*q),y+Math.sin(w)*h*(1-q*q),z+Math.cos(w)*h*(1-q*q)]},{dicke:.001}),S);
  // Augenschirm
  netz(g,blech(40,8,(u,v)=>{const a=(u*2-1)*1.15,r=1+.36*v*Math.cos(a*1.15)**.8;return[Math.sin(a)*.124*k*(1+.08*v),.024+.006*v-.020*v*v,-.008+Math.cos(a)*.143*k*r]},{dicke:.0018}),S);
  const sr=Array.from({length:41},(_,i)=>{const a=(i/40*2-1)*1.15,r=1+.36*Math.cos(a*1.15)**.8;return[Math.sin(a)*.134*k,.010,-.008+Math.cos(a)*.143*k*r]});wulst(g,S,sr,.0034);
  // Nacken: vier Folgen
  for(let i=0;i<4;i++)netz(g,blech(40,5,(u,v)=>{const a=PI+(u*2-1)*1.28,t=i+v*1.2,e=1-.012*t+.030*Math.max(0,t-1.6)**1.6;return[Math.sin(a)*.122*k*e,.018-.030*t,-.008+Math.cos(a)*.141*k*e-.004*t]},{dicke:.0015}),S);
  // Wangenklappen
  for(const s of [-1,1]){netz(g,blech(16,18,(u,v)=>{const a=s*(1.75-(.62+.34*v*v)*u),w=1-.06*v*v;return[Math.sin(a)*(.120-.030*v*v)*k,.024-.150*v-.012*Math.sin(u*PI)*v,-.006+Math.cos(a)*.128*k*w+.030*v*v]},{dicke:.0015}),S);nieten(g,M,[[s*.1225*k,.004,.012],[s*.121*k,.004,-.015]],.0045)}
  nieten(g,M,Array.from({length:22},(_,i)=>{const p=gl(i/22*2*PI,.05);return[p[0]*1.012,p[1],p[2]*1.012]}),.0036);
  if(federn)g.add(feder_(b,federn,[0,.10,-.135],1.1));return g}
// Straußenfeder: gebogener Kiel mit dichten Fahnen
export function feder_(b,farbe,pos,s=1){const g=new G(),P=[],I=[],C=[];const c=new T.CatmullRomCurve3([[0,0,0],[0,.10,-.03],[.01,.17,-.11],[.02,.15,-.21],[.02,.07,-.26]].map(p=>V(...p).multiplyScalar(s))),f=new T.Color(farbe);const n=230;for(let i=0;i<n;i++)for(const q of [-1,1]){const u=.05+.95*i/n,p=c.getPoint(u),t=c.getTangent(u),L=(.030+.022*Math.sin(u*PI))*s*(.75+.4*zufall(i,q+3)),d=V(q,.25*zufall(i,5),0).addScaledVector(t,.55).normalize(),e=p.clone().addScaledVector(d,L*.6).add(V(0,-.004*s,0)),h=p.clone().addScaledVector(d,L).add(V(0,-.016*s*(1+zufall(i,7)),0)),w=t.clone().multiplyScalar(.0022*s);const k=P.length/3;for(const x of [p,e,h]){P.push(x.x-w.x,x.y-w.y,x.z-w.z,x.x+w.x,x.y+w.y,x.z+w.z);const v=.72+.4*zufall(i,9);C.push(f.r*v,f.g*v,f.b*v,f.r*v,f.g*v,f.b*v)}I.push(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+5,k+2,k+5,k+4)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('color',new T.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();netz(g,ge,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));g.position.set(...pos);return g}
// An Knochen hängen (Objekt liegt in Ruhekoordinaten der Figur)
export function an(m,knochen,o){const i=KNOCHEN.findIndex(k=>k.name===knochen),h=new G();h.position.set(...m.ur[i].map(v=>-v));h.add(o);m.k[knochen].add(h);return o}
// Ganzer Feldharnisch an einer Figur. Rückgabe: Liste {name,g}
export function ausblenden(m,fn){for(const n of ['oben','unten','pullover','hemdstehkragen','weste','stoffhose','rolli','tshirt']){const t=m.teile[n];if(!t||t.userData.ausg)continue;t.userData.ausg=1;t.traverse(o=>{if(!o.geometry?.index)return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position,x=g.index.array,e=g.index.teil?g.index.teil[0]:x.length,I=[];for(let i=0;i<e;i+=3)if(!(fn(p,x[i])&&fn(p,x[i+1])&&fn(p,x[i+2])))I.push(x[i],x[i+1],x[i+2]);g.setIndex(I)});if(t.userData.innen?.isObject3D)t.userData.innen.visible=false}}
export function ruesten(b,m,{dick=0,helmDick=dick,teile=['brust','ruecken','taschen','arme','beine','helm'],ma,delle=0,federn,masse=1}={}){const L=[],S=ma||stahl(),hat=x=>teile.includes(x);const rein=(n,k,g)=>{an(m,k,g);L.push({name:n,g,knochen:k})};
  const zu=(m.groesse||1.8)/1.8;const tor=o=>{const w=new G();w.add(o);const bi=m.ur[KNOCHEN.findIndex(k=>k.name==='oa_l')];const f=bi[1]/1.44;w.scale.set(1.10*masse,f,1.24*masse);w.position.z=.004;return w};
  if(hat('brust')){const f=m.ur[KNOCHEN.findIndex(k=>k.name==='oa_l')][1]/1.44;ausblenden(m,(p,i)=>{const x=Math.abs(p.getX(i)),y=p.getY(i)/f,z=p.getZ(i);return y>1.0&&!(x>.165&&y>1.30)&&y<(z>0?lerp(1.315,1.40,stufe(.03,.10,x)):1.38)&&x<.205});const g=new G();g.add(brust(b,{ma:S,dick,fein:.7,delle}),riemen(b));rein('brust','brust1',tor(g))}if(hat('ruecken'))rein('ruecken','brust1',tor(ruecken(b,{ma:S,dick,fein:.7})));if(hat('taschen'))rein('taschen','huefte',tor(taschen(b,{ma:S,dick})));
  for(const s of [1,-1]){if(hat('arme')){const q=armzeug(b,m,s,{ma:S,dick});for(const n in q)rein(n+(s>0?'L':'R'),q[n].knochen,q[n].g)}if(hat('beine')){const q=beinzeug(b,m,s,{ma:S,dick});for(const n in q)rein(n+(s>0?'L':'R'),q[n].knochen,q[n].g)}}
  if(hat('helm')){const h=helm(b,{ma:S,dick:helmDick,federn});m.kopf.add(h);L.push({name:'helm',g:h,knochen:'kopf'})}return L}
// ---------- Ständer: Holzpfosten mit Schulterholz; Harnisch leer. Rückgabe g.userData {kipp,brust} ----------
export function staender(b,{delle=0,arme=true,ma}={}){const g=new G(),k=new G(),hz=b.stoff('holz',{farbe:'#9a6a3e',meter:true});b.add(g);g.add(k);const H=(r,h,p,ro)=>netz(k,new T.CylinderGeometry(r,r*1.06,h,20),hz,p,ro);
  H(.034,1.36,[0,.70,-.01]);H(.030,.30,[0,1.415,.0],[0,0,PI/2]);H(.026,.12,[0,1.48,0]);netz(k,new T.SphereGeometry(.04,20,14),hz,[0,1.555,0]);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;const q=netz(k,new T.BoxGeometry(.05,.05,.36),hz,[Math.sin(a)*.17,.028,Math.cos(a)*.17],[0,a,0]);const w=netz(k,new T.CylinderGeometry(.014,.014,.30,10),hz,[Math.sin(a)*.10,.16,Math.cos(a)*.10]);w.rotation.set(0,0,0);w.quaternion.setFromUnitVectors(V(0,1,0),V(-Math.sin(a)*.55,1,-Math.cos(a)*.55).normalize())}
  const S=ma||stahl(),br=brust(b,{ma:S,delle});k.add(br,ruecken(b,{ma:S}),riemen(b),taschen(b,{ma:S}));
  if(arme)for(const s of [-1,1]){const o=new G();o.position.set(s*.185,1.385,0);o.rotation.z=s*.10;for(let i=0;i<5;i++)netz(o,blech(40,6,(u,v)=>{const a=(u*2-1)*1.9+s*PI/2,t=(i+v*1.25)/5,r=(.086+.018*Math.sin(t*PI*.8)-.012*t)*(i?1:Math.sqrt(1-(1-v)**2*.92));return[Math.sin(a)*r,.055-.21*t+(i?0:(1-v)*.012),Math.cos(a)*r*1.05]}),S);nieten(o,messing(),[0,1,2,3].flatMap(i=>[-1,1].map(z=>[s*.045,.02-.042*i,z*.098])),.0038);k.add(o)}
  g.userData={kipp:k,brust:br,delle:br.userData.delle};return g}
// ---------- Waffen: Lauf entlang +z, Griff am Ursprung ----------
export function pistole(b){const g=new G(),S=stahl({color:'#8f959e',roughness:.4}),E=b.mat('#3b3f45',{metall:1,rau:.38}),hz=b.stoff('nussbaum',{farbe:'#7a4526',meter:.4}),M=messing(),K=b.mat('#efe6d0',{rau:.45,lack:.4});
  netz(g,new T.LatheGeometry([[.0062,0],[.0062,.10],[.0066,.36],[.0068,.36],[.0125,.36],[.0128,.352],[.0112,.34],[.0112,.10],[.0145,.02],[.0145,0]].map(p=>new T.Vector2(...p)),40),S,[0,.052,.05],[PI/2,0,0]);netz(g,new T.CylinderGeometry(.0062,.0062,.01,20),b.mat('#050505'),[0,.052,.28],[PI/2,0,0]);
  const sch=glattForm([[.332,.042],[.334,.031],[.24,.026],[.12,.019],[.05,.008],[.0,-.020],[-.032,-.058],[-.058,-.092],[-.080,-.106],[-.100,-.096],[-.088,-.055],[-.062,-.012],[-.030,.024],[.02,.043],[.12,.046],[.24,.045]],110);netz(g,new T.ExtrudeGeometry(sch,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.007,bevelSegments:4,curveSegments:16}),hz,[.009,0,0],[0,-PI/2,0]);
  const kn=netz(g,new T.SphereGeometry(.031,28,20),hz,[0,-.105,-.088]);for(let i=0;i<3;i++)netz(g,new T.TorusGeometry(.0312*Math.cos((i-1)*.6),.0018,6,36),M,[0,-.105+Math.sin((i-1)*.6)*.031,-.088],[PI/2,0,0]);
  // Schloss: Platte, Rad, Hahn, Pfanne (rechte Seite = -x)
  netz(g,new T.ExtrudeGeometry(new T.Shape([[.10,.050],[.10,.022],[.02,.012],[-.05,-.002],[-.055,.012],[.0,.045]].map(p=>new T.Vector2(...p))),{depth:.003,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:2}),S,[-.0165,0,0],[0,-PI/2,0]);
  const rad=new G();rad.position.set(-.024,.030,.042);g.add(rad);netz(rad,new T.CylinderGeometry(.019,.019,.008,36),S,null,[0,0,PI/2]);netz(rad,new T.CylinderGeometry(.006,.006,.016,6),E,[-.004,0,0],[0,0,PI/2]);for(let i=0;i<24;i++){const a=i/24*2*PI;netz(rad,new T.BoxGeometry(.008,.0022,.0016),E,[0,Math.cos(a)*.0192,Math.sin(a)*.0192],[a,0,0])}
  const hahn=new G();hahn.position.set(-.024,.020,.088);g.add(hahn);wulst(hahn,E,[[0,0,0],[-.002,.016,.008],[-.002,.032,.002],[-.001,.040,-.014]],.0038);netz(hahn,new T.BoxGeometry(.011,.009,.016),E,[0,.041,-.020]);netz(hahn,new T.BoxGeometry(.006,.005,.010),b.mat('#b8a05a',{metall:.6,rau:.5}),[0,.036,-.030]);
  netz(g,new T.BoxGeometry(.012,.006,.018),E,[-.020,.050,.050]);wulst(g,E,[[0,.004,.045],[0,-.022,.036],[0,-.026,.005],[0,-.012,-.018]],.0024);wulst(g,E,[[0,.006,.018],[0,-.008,.016],[0,-.017,.022]],.0022);netz(g,new T.CylinderGeometry(.0035,.0035,.26,12),hz,[0,.026,.21],[PI/2,0,0]);
  for(const z of [.15,.24,.325])nieten(g,K,[[.0165,.036-.02*(.33-z),z],[-.0165,.036-.02*(.33-z),z]],.0045);g.userData={rad,hahn,muendung:[0,.052,.415],pfanne:[-.022,.058,.050]};return g}
export function muskete(b){const g=new G(),S=stahl({color:'#8a9099',roughness:.42}),E=b.mat('#36393f',{metall:1,rau:.4}),hz=b.stoff('nussbaum',{farbe:'#6b3c20',meter:.5}),M=messing();
  netz(g,new T.LatheGeometry([[.0098,0],[.0098,1.12],[.0165,1.12],[.0175,1.10],[.0155,1.07],[.0165,.4],[.0225,.05],[.0225,0]].map(p=>new T.Vector2(...p)),40),S,[0,.050,.06],[PI/2,0,0]);netz(g,new T.CylinderGeometry(.0098,.0098,.01,20),b.mat('#050505'),[0,.05,1.0],[PI/2,0,0]);
  const sch=glattForm([[1.02,.043],[1.022,.026],[.7,.018],[.30,.008],[.08,-.006],[-.02,-.024],[-.12,-.042],[-.26,-.085],[-.395,-.128],[-.425,-.120],[-.432,-.06],[-.425,-.004],[-.36,.006],[-.22,.012],[-.13,.022],[-.03,.043],[.3,.045],[.7,.044]],150);netz(g,new T.ExtrudeGeometry(sch,{depth:.026,bevelEnabled:true,bevelSize:.007,bevelThickness:.008,bevelSegments:4,curveSegments:16}),hz,[.013,0,0],[0,-PI/2,0]);
  netz(g,new T.BoxGeometry(.004,.030,.17),S,[-.023,.024,.045]);netz(g,new T.BoxGeometry(.018,.008,.026),E,[-.029,.048,.085]);wulst(g,E,[[-.027,.018,.0],[-.030,.045,-.004],[-.030,.070,.022],[-.030,.066,.052]],.0042);wulst(g,b.mat('#d9c9a0',{rau:.9}),[[-.030,.060,.064],[-.030,.066,.050],[-.034,.060,.02],[-.05,.0,-.03],[-.06,-.10,-.05]],.0036);const glut=netz(g,new T.SphereGeometry(.0046,12,8),b.leucht('#ff7a2a',1.6),[-.030,.059,.066]);glut.castShadow=false;
  wulst(g,E,[[0,-.006,.05],[0,-.040,.03],[0,-.046,-.05],[0,-.034,-.10]],.0032);netz(g,new T.CylinderGeometry(.0042,.0042,.92,12),hz,[0,.022,.62],[PI/2,0,0]);for(const z of [.35,.68,.98])netz(g,new T.TorusGeometry(.021,.003,8,28),M,[0,.040,z]);g.userData={muendung:[0,.05,1.18]};return g}
export function gabel(b,h=1.32){const g=new G(),hz=b.stoff('holz',{farbe:'#8a5d34',meter:true}),E=b.mat('#3c4046',{metall:1,rau:.4});netz(g,new T.CylinderGeometry(.013,.015,h-.08,18),hz,[0,(h-.08)/2+.03,0]);netz(g,new T.ConeGeometry(.015,.07,16),E,[0,.03,0],[PI,0,0]);wulst(g,E,[[-.036,h+.045,0],[-.034,h+.0,0],[0,h-.034,0],[.034,h+.0,0],[.036,h+.045,0]],.0062);netz(g,new T.CylinderGeometry(.018,.016,.06,18),E,[0,h-.06,0]);return g}
// Bleikugel, platt: Fladen mit eingerissenem Rand, Blick +z
export function fladen(r=.016){const n=48,P=[],I=[];const R=a=>r*(1+.06*Math.sin(a*5+1)+.025*Math.sin(a*11));for(const [k,z] of [[.0,.0052],[.45,.0056],[.8,.0040],[1,.0014],[.98,-.0002],[0,-.0006]])for(let i=0;i<=n;i++){const a=i/n*2*PI;P.push(Math.cos(a)*R(a)*k,Math.sin(a)*R(a)*k,(z+.0003*Math.sin(a*7)*k)*r/.016)}for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
export const blei=b=>b.mat('#6f7378',{metall:.75,rau:.52});
