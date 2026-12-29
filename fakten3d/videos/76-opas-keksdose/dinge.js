// Dinge: Glasdose mit Klappe, Kekse, Kochlöffel, Feder, Tablet, Brotkasten, Fotorahmen, Foto mit Knick, Krümel, Stuhl
import {T,V,lerp,clamp,stufe,zufall,malTex,rausch} from 'fakten3d';
import * as W from 'welt';
import {netz,smin,ellipsoid,faerben} from 'sdf';
import {marke,markeTex} from '../../engine/marke.js';
const {PI,sin,cos,abs,exp}=Math,C=new Map(),merk=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};
const me=(g,m,e,p,r,s=true)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=s;o.receiveShadow=true;e.add(o);return o};
// ---------- Keks: r .046
export const KR=.047,KD=.017;
const keksGeo=i=>merk('keks76'+i,()=>{const ch=Array.from({length:9},(_,k)=>{const a=k*2.4+i*1.3,r=k?.012+.024*Math.sqrt(k/9)*(.8+.3*zufall(k,i)):.002;return[cos(a)*r,sin(a)*r,.0055+.0022*zufall(k,i+4)]});
  const f=(x,y,z)=>{const w=Math.atan2(y,x),R=KR*(1+.035*sin(w*3+i)+.022*sin(w*7+i*2));const q=Math.hypot(x,y);let d=ellipsoid(x,y,z,[0,0,0],[R,R,KD*.62]);d=Math.max(d,abs(z)-KD*.5+.003*stufe(.6,1,q/R));d+=.0011*rausch(x*170,y*170,z*170+i)+.0009*rausch(x*70+i,y*70,z*70);for(const c of ch)d=smin(d,ellipsoid(x,y,z,[c[0],c[1],KD*.40],[c[2]*1.1,c[2],c[2]*.8]),.0014);return d};
  const g=netz(f,[[-.054,-.054,-.014],[.054,.054,.018]],.0020),A=new T.Color('#c98a44'),B=new T.Color('#e0ad66'),D=new T.Color('#94572a'),S=new T.Color('#3a1c10'),c=new T.Color();
  return faerben(g,(x,y,z,nx,ny,nz)=>{for(const q of ch)if(Math.hypot((x-q[0])/1.1,y-q[1])<q[2]*.98&&z>KD*.40)return S;const r=Math.hypot(x,y)/KR;c.copy(B).lerp(A,clamp(.45+.6*rausch(x*60+i,y*60,z*60))).lerp(D,.65*stufe(.72,1.0,r));return c})});
export function keks(eltern,i=0){const m=me(keksGeo(i),merk('keksmat76',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92})),eltern);return m}
// angebissener Keks: Bissstelle oben (lokal +y)
export function keksBiss(eltern,i=0){const g=merk('biss76'+i,()=>{const a=keksGeo(i).clone(),p=a.attributes.position,x=a.index.array,I=[],in_=(v)=>{for(const [cx,cy,r] of [[-.016,.044,.019],[.012,.046,.020],[.033,.036,.014]])if((p.getX(v)-cx)**2+(p.getY(v)-cy)**2<r*r)return true;return false};for(let k=0;k<x.length;k+=3)if(!in_(x[k])&&!in_(x[k+1])&&!in_(x[k+2]))I.push(x[k],x[k+1],x[k+2]);a.setIndex(I);return a});const mt=merk('bissmat76',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}));return me(g,mt,eltern)}
// ---------- Glasdose. Ursprung: Tischplatte Mitte. Vorn +z. Deckeloberkante DECK, Knopf KNOPF, Öffnung unten vorn
export const DO={b:.235,t:.175,fuss:.080,hoch:.190,kw:.128,kh:.112};export const DECK=DO.fuss+DO.hoch+.022;
const rund=(w,d,r,n=8)=>{const P=[];for(const [x,y,a] of [[w/2-r,d/2-r,0],[-w/2+r,d/2-r,1],[-w/2+r,-d/2+r,2],[w/2-r,-d/2+r,3]])for(let i=0;i<=n;i++){const q=(a+i/n)*PI/2;P.push([x+cos(q)*r,y+sin(q)*r])}return P};
export function dose(b,{pos=[0,.75,-.20],kekse=3,holz='holz:#8a5a34'}={}){const g=new T.Group();b.s.add(g);g.position.set(...pos);const {b:w,t:d,fuss,hoch,kw,kh}=DO;
  W.requisit(B=>{B.kontakt(w*1.35,d*1.5);B.form(rund(w+.026,d+.026,.030),fuss,holz,[0,0,0],[-PI/2,0,0],{fase:.004})})(b,{eltern:g}).rotation.y=0;
  const gl=b.glas('#e4f3f1',{deck:.13,rau:.04});gl.depthWrite=false;gl.side=T.DoubleSide;gl.envMapIntensity=1.1;const kante=new T.MeshPhysicalMaterial({color:'#bfe0da',roughness:.12,transparent:true,opacity:.62,clearcoat:.6,envMapIntensity:1.3});
  // Wand mit Aussparung vorn unten
  {const P=[],I=[],R=[];const L=[];const Q=rund(w,d,.026,8);const add=(x,z)=>L.push([x,z]);for(let i=0;i<Q.length;i++){const a=Q[i],e=Q[(i+1)%Q.length];add(a[0],a[1]);/* vordere Gerade fein teilen */if(abs(a[1]-d/2)<1e-4&&abs(e[1]-d/2)<1e-4&&abs(a[0]-e[0])>.05){const s=Math.sign(e[0]-a[0]);add(-s*kw/2,d/2);add(-s*(kw/2-1e-4),d/2);add(s*(kw/2-1e-4),d/2);add(s*kw/2,d/2)}}
    L.push(L[0]);const v=y=>L.map(([x,z])=>[x,y([x,z]),z]);const un=([x,z])=>abs(z-d/2)<1e-4&&abs(x)<kw/2-5e-5?kh:0,A=v(un),O=v(()=>hoch);for(const q of [...A,...O])P.push(...q);const n=L.length;for(let i=0;i<n-1;i++)I.push(i,i+1,n+i,i+1,n+i+1,n+i);const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);const qq=q.toNonIndexed();qq.computeVertexNormals();const m=me(qq,gl,g,[0,fuss,0],null,false);m.renderOrder=2;
    const ring=(y,r)=>{const c=new T.CatmullRomCurve3(rund(w,d,.026,5).map(p=>V(p[0],y,p[1])),true);const k=me(new T.TubeGeometry(c,120,r,8,true),kante,g,[0,fuss,0],null,false);k.renderOrder=3};ring(.002,.0030);ring(hoch-.002,.0030);
    const st=(a,e,r=.0022)=>{const c=new T.LineCurve3(V(...a),V(...e));me(new T.TubeGeometry(c,2,r,8),kante,g,[0,fuss,0],null,false).renderOrder=3};st([-kw/2,0,d/2],[-kw/2,kh,d/2]);st([kw/2,0,d/2],[kw/2,kh,d/2]);st([-kw/2,kh,d/2],[kw/2,kh,d/2])}
  // Deckel: dicke Glasplatte mit Fase
  const de=new T.Group();g.add(de);{const s=new T.Shape(rund(w+.016,d+.016,.030).map(p=>new T.Vector2(...p))),ge=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:4,curveSegments:8});ge.rotateX(-PI/2);const dm=new T.MeshPhysicalMaterial({color:'#cfe9e4',roughness:.08,transparent:true,opacity:.42,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.4,depthWrite:false});const m=me(ge,dm,de,[0,fuss+hoch+.005,0]);m.renderOrder=4;m.castShadow=false}
  // Klappe: dreht oben, roter Knopf unten Mitte
  const kl=new T.Group();kl.position.set(0,fuss+kh-.003,d/2+.004);g.add(kl);const KH=kh-.008;const pl=me(new T.BoxGeometry(kw-.006,KH,.005),b.glas("#e4f3f1",{deck:.12,rau:.04}),kl,[0,-KH/2,0],null,false);pl.renderOrder=3;for(const [a,e] of [[[-1,0],[-1,1]],[[1,0],[1,1]],[[-1,1],[1,1]],[[-1,0],[1,0]]]){const c=new T.LineCurve3(V(a[0]*(kw/2-.004),-a[1]*KH,0),V(e[0]*(kw/2-.004),-e[1]*KH,0));me(new T.TubeGeometry(c,2,.0032,8),kante,kl,null,null,false).renderOrder=3}
  const rot=new T.MeshPhysicalMaterial({color:'#d01f26',roughness:.28,clearcoat:.8});me(new T.CylinderGeometry(.0065,.0085,.012,20),rot,kl,[0,-KH+.022,.008],[PI/2,0,0]);const kn=me(new T.SphereGeometry(.0150,28,20),rot,kl,[0,-KH+.022,.021]);kn.scale.set(1,1,.78);
  // Kekse: 0 = vorn Mitte (rutscht zuerst), 1 = rechts hinten, 2 = links hinten; ruhend schräg angelehnt
  const K=[0,1,2].map(i=>{const k=keks(g,i);k.renderOrder=1;return k});
  const RUHE=[[[.004,fuss+KR-.001,.040],[-.16,0,.3]],[[.058,fuss+KR+.003,-.018],[-.34,-.06,1.1]],[[-.056,fuss+KR+.003,-.016],[-.36,.06,2.3]]],ALLEIN=[[0,fuss+KR-.001,.012],[-.30,0,2.3]];
  const o={g,kekse:K,klappe:kl,deckel:de,auf:0,
    setz(n,auf=0){K.forEach((k,i)=>{k.visible=i>=3-n;const [p,r]=(n===1&&i===2)?ALLEIN:RUHE[i];k.position.set(...p);k.rotation.set(...r)});kl.rotation.x=-1.25*auf;o.auf=auf;g.updateMatrixWorld(true);return o},
    // Keks i rutscht: u 0..1 von der Ruhe durch die Öffnung bis P (Welt)
    P:(x=0,z=0)=>g.localToWorld(V(x,DECK,z)),knopf:()=>{g.updateMatrixWorld(true);return kl.localToWorld(V(0,-KH+.022,.026))},welt:(x,y,z)=>g.localToWorld(V(x,y,z))};
  o.setz(kekse);return o}
// ---------- Kochlöffel: +y zum Kopf, Ursprung = Griffpunkt. LL = Abstand Griff–Kopfmitte
export const LL=.225;
export function loeffel(b,{farbe='#b98552',eltern}={}){const g=new T.Group();(eltern||b.s).add(g);const geo=merk('loeffel76',()=>{const f=(x,y,z)=>{const k=(X,Y,Z,a,c,ra,rb)=>{const h=clamp((Y-a)/(c-a));return Math.hypot(X,Y-lerp(a,c,h),Z)-lerp(ra,rb,h)};let d=k(x,y,z,-.075,.19,.0082,.0058);let e=ellipsoid(x,y,z,[0,LL+.004,0],[.030,.046,.0115]);d=smin(d,e,.014);const m=ellipsoid(x,y,z,[0,LL+.006,.013],[.022,.036,.012]);return-smin(-d,m,.003)};return netz(f,[[-.036,-.09,-.017],[.036,.285,.017]],.0024)});const mt=b.stoff('holz',{farbe,meter:.12}).clone();const p=geo.attributes.position;if(!geo.attributes.uv){const u=[];for(let i=0;i<p.count;i++)u.push(p.getX(i)*3+.3,p.getY(i)*3);geo.setAttribute('uv',new T.Float32BufferAttribute(u,2))}me(geo,mt,g);return g}
// ---------- Feder: +y zur Spitze, Ursprung = Griffpunkt am Kiel. FL = Abstand zur Spitze
export const FL=.265;
export function feder(b,{eltern}={}){const g=new T.Group();(eltern||b.s).add(g);const ki=u=>V(.034*u*u,-.055+(FL+.055)*u,.010*sin(u*PI));const N=170,P=[],I=[],C_=[],Nn=[];
  for(let k=0;k<N*2;k++){const u=.27+.73*(Math.floor(k/2)/(N-1)),s=k%2?1:-1,p=ki(u),v=(u-.27)/.73,br=.0300*Math.pow(sin(PI*clamp(.10+.88*v)),.55)*(s>0?1.05:.80)*(1-.10*(zufall(Math.floor(k/14),s+3)>.75?1:0)),e=p.clone().add(V(s*br,br*.95,-.006*v+.0012*sin(k*1.7))),m=p.clone().lerp(e,.55).add(V(0,-br*.09,.003)),h=.0030,o=P.length/3,w=.90+.10*zufall(k,3);
    for(const [q,f] of [[p,1],[m,1.05],[e,.35]]){P.push(q.x,q.y-h*f,q.z,q.x,q.y+h*f,q.z)}for(let q=0;q<6;q++){C_.push(w,w*.99,w*.965);Nn.push(s*.25,.05,1)}I.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5)}
  // Flaum unten
  for(let i=0;i<70;i++){const u=.20+.10*zufall(i,1),p=ki(u),a=zufall(i,2)*2*PI,l=.012+.012*zufall(i,3),e=p.clone().add(V(cos(a)*l,.004+.010*zufall(i,4),sin(a)*l*.6)),o=P.length/3;P.push(p.x,p.y-.001,p.z,p.x,p.y+.001,p.z,e.x,e.y,e.z);for(let q=0;q<3;q++){C_.push(1,.99,.97);Nn.push(0,.2,1)}I.push(o,o+1,o+2)}
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(P,3));f.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));f.setAttribute('color',new T.Float32BufferAttribute(C_,3));f.setIndex(I);me(f,new T.MeshStandardMaterial({color:'#fbf8f0',vertexColors:true,roughness:.95,side:T.DoubleSide}),g);
  me(new T.TubeGeometry(new T.CatmullRomCurve3([0,.2,.4,.6,.8,.98].map(ki)),30,.0024,8),new T.MeshStandardMaterial({color:'#e9dfc4',roughness:.55}),g);
  // Schleife
  const rm=new T.MeshStandardMaterial({color:'#c91f2c',roughness:.55,side:T.DoubleSide}),s0=ki(.24);const sg=new T.Group();sg.position.copy(s0);g.add(sg);me(new T.SphereGeometry(.0062,16,12),rm,sg,[0,0,.003]);
  for(const s of [-1,1]){const c=new T.CatmullRomCurve3([V(0,0,.003),V(s*.014,.011,.006),V(s*.026,.006,.004),V(s*.024,-.006,.004),V(s*.012,-.005,.005),V(0,0,.004)]),ge=new T.TubeGeometry(c,30,.0040,8);ge.scale(1,1,1);me(ge,rm,sg);const e=new T.CatmullRomCurve3([V(0,0,.002),V(s*.008,-.014,.006),V(s*.012,-.032,.004)]),t=new T.TubeGeometry(e,14,.0036,6);me(t,rm,sg)}
  return g}
// ---------- Tablet: Bildschirm zeigt +z. TB breit, TH hoch (hochkant)
export const TW=.165,TH=.235;
export function tablet(b,tex){const g=new T.Group();b.s.add(g);const s=new T.Shape(rund(TW,TH,.012).map(p=>new T.Vector2(...p)));const ge=new T.ExtrudeGeometry(s,{depth:.006,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:3});me(ge,new T.MeshPhysicalMaterial({color:'#2b3038',roughness:.45,metalness:.4}),g,[0,0,-.004]);
  const mt=new T.MeshBasicMaterial({color:'#ffffff',map:tex||null,toneMapped:true});const m=me(new T.PlaneGeometry(TW-.014,TH-.018),mt,g,[0,0,.0036],null,false);m.receiveShadow=false;g.bild=mt;g.schirm=m;return g}
let AFT=null;export async function affeTex(){if(AFT)return AFT;try{const t=await new T.TextureLoader().loadAsync('/videos/76-opas-keksdose/affe.jpg');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.repeat.set(1/4,1/2);AFT=t}catch{AFT=malTex('affeleer',64,64,(g,w,h)=>{g.fillStyle='#7f9c6a';g.fillRect(0,0,w,h)})}return AFT}
export const affeBild=(tex,t)=>{const n=((Math.floor(t*8)%8)+8)%8;tex.offset.set((n%4)/4,n<4?.5:0)};
// ---------- Brotkasten mit eingebranntem Zeichen
export function brotkasten(b,{pos=[0,.90,-2.30],zeichen=true}={}){const g=new T.Group();b.s.add(g);g.position.set(...pos);const m='holz:#c99659',w=.60,h=.265,d=.27;W.requisit(B=>{B.kontakt(w*1.15,d*1.5);const pr=[];for(let i=0;i<=12;i++){const a=i/12*PI/2;pr.push([d/2-.12+sin(a)*.12-0,h-.12+cos(a)*.12])}const P=[[-d/2,0],[d/2,0],...pr.reverse(),[-d/2,h]];B.form(P.map(([a,y])=>[a,y]),w-.05,'holz:#d6a566',[(w-.05)/2,0,0],[0,-PI/2,0],{fase:.002});for(const s of [-1,1])B.form(P.map(([a,y])=>[a*1.05,y*1.035]),.024,'holz:#b07c44',[s*(w/2-.013)+.012,0,0],[0,-PI/2,0],{fase:.002});B.q(w+.01,.014,d+.02,'holz:#a8743f',[0,-.0,0],null,{r:.003});B.stab([-.05,h-.028,d/2+.012-.02],[.05,h-.028,d/2+.012-.02],.007,'gold:#b9975a')})(b,{eltern:g});
  if(zeichen){g.marke=marke('die-psyche',{breite:.47,stil:'schablone',farbe:'#3a1a0c',deck:.96,pos:[0,.090,d/2+.0025],eltern:g})}return g}
// ---------- Bilderrahmen (leer oder mit Foto) und Foto mit Knick. Foto: ganze Breite FB, sichtbarer Teil links FV
export const FB=.300,FV=.172,FH=.170;
let FOT=null;export async function fotoTex(){if(FOT)return FOT;try{const t=await new T.TextureLoader().loadAsync('/videos/76-opas-keksdose/foto.jpg');t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;FOT=t}catch{FOT=malTex('fotoleer',300,170,(g,w,h)=>{g.fillStyle='#a88a62';g.fillRect(0,0,w,h);g.fillStyle='#6a4a2c';g.fillRect(60,30,60,140)})}return FOT}
export function foto(b,tex,{leer}={}){const g=new T.Group();b.s.add(g);const vo=new T.MeshStandardMaterial({map:tex,roughness:.7,side:T.FrontSide}),rm=malTex('fotorueck',256,256,(c,w,h)=>{c.fillStyle='#d9c6a0';c.fillRect(0,0,w,h);for(let i=0;i<500;i++){c.fillStyle=`rgba(${zufall(i,1)>.5?'120,90,50':'250,240,215'},${.05+.06*zufall(i,2)})`;c.beginPath();c.arc(zufall(i,3)*w,zufall(i,4)*h,2+9*zufall(i,5),0,7);c.fill()}}),hi=new T.MeshStandardMaterial({map:rm,roughness:.9,side:T.BackSide});
  const teil=(x0,x1,e,vo_=vo)=>{const w=x1-x0,q=new T.PlaneGeometry(w,FH,8,1),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(x0+u.getX(i)*w)/FB);q.translate(w/2,0,0);const a=me(q,vo_,e),c=me(q,hi,e);c.castShadow=false;const k=me(new T.BoxGeometry(w,.0026,.0012),new T.MeshStandardMaterial({color:'#efe2c4',roughness:.9}),e,[w/2,FH/2,-.0008]);me(k.geometry,k.material,e,[w/2,-FH/2,-.0008]);return[a,c]};
  const L=new T.Group();L.position.x=-FV/2;g.add(L);teil(0,FV,L);const R=new T.Group();R.position.set(FV,0,0);L.add(R);teil(FV,FB,R,leer?new T.MeshStandardMaterial({map:rm,roughness:.9}):vo);
  // knick 0 = nach hinten umgeschlagen, 1 = aufgeklappt
  g.knick=u=>{R.rotation.y=lerp(PI*.985,.10*(1-u),u);R.position.z=-.0016*(1-u)};g.knick(0);return g}
export function rahmen(b,{eltern,zeichen}={}){const g=new T.Group();(eltern||b.s).add(g);W.requisit(B=>{const m='holz:#6d452a',w=FV+.004,h=FH+.004,r=.024;for(const s of [-1,1]){B.q(r,h+r*2,.020,m,[s*(w/2+r/2-.004),-(h/2+r),0],null,{r:.005});B.q(w+.004,r,.020,m,[0,s*(h/2+r/2-.004)-r/2,0],null,{r:.005})}B.q(w+.02,h+.02,.004,'karton:#8a6a48',[0,-(h+.02)/2,-.010])})(b,{eltern:g});
  // Zeichen einzeilig auf der oberen Leiste (obere Zeile der Zeichentextur)
  if(zeichen){const o=markeTex('die-psyche',{stil:'druck',farbe:'#f6e3b8'}),A=.155,q=new T.PlaneGeometry(.152,.152*A),u=q.attributes.uv,k=A/o.userData.seiten;for(let i=0;i<u.count;i++)u.setY(i,1-k*(1-u.getY(i)));const z=me(q,new T.MeshStandardMaterial({map:o,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}),g,[0,FH/2+.0095,.0106]);z.castShadow=false}
  return g}
// ---------- Krümel: n Stück fliegen ab T0 aus P, bleiben auf Höhe yb liegen
export function kruemel(b,n=14,saat=1,gr=.0032){const m=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#c08542',roughness:.95}),n);m.castShadow=true;m.frustumCulled=false;b.s.add(m);const M=new T.Matrix4(),q=new T.Quaternion(),s=V(),p=V();return(t,T0,P,yb)=>{const x=t-T0;m.visible=x>0;if(x<=0)return;for(let i=0;i<n;i++){const a=zufall(i,saat)*2*PI,v=.10+.28*zufall(i,saat+1),vy=.15+.5*zufall(i,saat+2),d=zufall(i,saat+3)*.18,z=Math.max(0,x-d),tl=(vy+Math.sqrt(vy*vy+2*9.81*Math.max(.001,P.y-yb)))/9.81,u=Math.min(z,tl);p.set(P.x+cos(a)*v*u,Math.max(yb+gr*.5,P.y+vy*u-4.905*u*u),P.z+sin(a)*v*u+.05*u);q.setFromEuler(new T.Euler(u*9*zufall(i,5),u*7,i));const k=z>0?gr*(.5+.9*zufall(i,saat+4)):0;s.set(k,k*.8,k);m.setMatrixAt(i,M.compose(p,q,s))}m.instanceMatrix.needsUpdate=true}}
