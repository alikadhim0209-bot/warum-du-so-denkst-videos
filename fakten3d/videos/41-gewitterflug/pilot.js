// Der Pilot: erfundene Figur, khakigrüner Anzug, Gurtzeug, gelber Helm. Überall dieselbe Bauweise, damit er in jeder Szene gleich aussieht.
import {T,V,clamp,lerp,stufe,zufall,rausch,malTex} from 'fakten3d';import {Mensch} from 'mensch';
import {netz,smin,smax,ellipsoid,quader,kapsel,rausch as sr} from 'sdf';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const ANZUG='#6d6f4c';
// ---------- Band entlang von Punkten, Breite quer zu Normale und Laufrichtung
export function band(b,n,breite,mat,{dick=.004,eltern}={}){const N=n+1,g=new T.BufferGeometry(),P=new Float32Array(N*4*3),U=new Float32Array(N*4*2),I=[];
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,c=i*4+(j+1)%4;I.push(a,c,a+4,c,c+4,a+4)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;(eltern||b.s).add(m);
  m.setze=(pk,quer)=>{let L=0;for(let i=0;i<N;i++){const p=pk[i],q=pk[Math.min(n,i+1)],o=pk[Math.max(0,i-1)],t=q.clone().sub(o).normalize(),w=(Array.isArray(quer)?quer[i]:quer).clone();w.addScaledVector(t,-w.dot(t)).normalize();const nn=t.clone().cross(w);if(i)L+=p.distanceTo(pk[i-1]);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],j)=>{const k=(i*4+j);P[k*3]=p.x+w.x*x*breite/2+nn.x*y*dick/2;P[k*3+1]=p.y+w.y*x*breite/2+nn.y*y*dick/2;P[k*3+2]=p.z+w.z*x*breite/2+nn.z*y*dick/2;U[k*2]=(x+1)/2;U[k*2+1]=L/breite})}
    g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()};return m}
export const gurtMat=(farbe='#b9ab84')=>{const t=malTex('gurt41',64,64,(g,w,h)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){g.fillStyle=y%8?'#bdbdbd':'#e6e6e6';g.fillRect(0,y,w,2)}for(let x=0;x<w;x+=4){g.fillStyle='rgba(60,60,60,.18)';g.fillRect(x,0,1.5,h)}g.fillStyle='rgba(40,38,30,.5)';g.fillRect(6,0,2,h);g.fillRect(w-8,0,2,h);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,0,2,h);g.fillRect(w-2,0,2,h)});t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial({color:farbe,map:t,bumpMap:t,bumpScale:.8,roughness:.88,side:T.DoubleSide})};
// ---------- Helm (Kopfmaße: Mitte zwischen den Augen .003 hoch, Schädel .0775 breit)
let HG=null;
function helmGeos(){if(HG)return HG;
  const aus=(x,y,z)=>smin(ellipsoid(x,y,z,[0,.020,-.018],[.1225,.128,.150]),Math.min(ellipsoid(x,y,z,[.100,-.030,-.012],[.030,.046,.044]),ellipsoid(x,y,z,[-.100,-.030,-.012],[.030,.046,.044])),.03);
  const inn=(x,y,z)=>ellipsoid(x,y,z,[0,.016,-.012],[.1125,.118,.140]);
  const oeff=(x,y,z)=>quader(x,y,z,[0,-.095,.150],[.0835,.150,.135],.05); // Gesichtsöffnung
  const unten=(x,y,z)=>-(y+.082+.16*(z+.02)*(z>-.02?0:-.25)); // Unterkante, hinten tiefer
  const schale=(x,y,z)=>smax(smax(smax(aus(x,y,z),-inn(x,y,z),.006),-oeff(x,y,z),.008),unten(x,y,z),.008);
  const box=[[-.145,-.10,-.18],[.145,.165,.145]],s=.0042;
  const g=netz(schale,box,s);
  // Randgummi: dort, wo Außenhaut und Öffnung zusammentreffen
  const gummi=netz((x,y,z)=>{const d=Math.abs(smax(aus(x,y,z),-inn(x,y,z),.004)+.004),o=Math.abs(smax(oeff(x,y,z)*-1,unten(x,y,z),.006)+.002);return smax(Math.hypot(Math.max(0,d-.004),o)-.0052,unten(x,y,z)-.004,.004)},box,s);
  // Visiergehäuse: zweite Schale auf der Stirn, darunter schaut die getönte Kante vor
  const geh=netz((x,y,z)=>{const a=ellipsoid(x,y,z,[0,.022,-.014],[.1255,.1335,.1590]),i=ellipsoid(x,y,z,[0,.020,-.018],[.1200,.1255,.1470]);return smax(smax(smax(a,-i,.004),-(y-.062+.10*(z-.1)),.008),-(z+.004+.30*(y-.06)-.25*Math.max(0,.09-Math.abs(x))*.4),.008)},box,s);
  const visier=netz((x,y,z)=>{const a=ellipsoid(x,y,z,[0,.022,-.014],[.1290,.1370,.1625]),i=ellipsoid(x,y,z,[0,.022,-.014],[.1215,.1295,.1550]);return smax(smax(smax(a,-i,.003),-(y-.056+.10*(z-.1)),.004),smax(y-.0655+.10*(z-.1),-(z+.004+.30*(y-.06)),.004),.003)},box,.0032);
  return HG={g,gummi,geh,visier}}
const kratzTex=()=>malTex('helm41',512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,a=zufall(i,3)*6.3,l=8+60*zufall(i,4)**3;g.strokeStyle=`rgba(${zufall(i,5)>.4?'225,225,225':'40,40,40'},${.12+.35*zufall(i,6)})`;g.lineWidth=.6+1.6*zufall(i,7);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+4,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}for(let i=0;i<60;i++){g.fillStyle=`rgba(230,230,230,${.05+.12*zufall(i,9)})`;g.beginPath();g.ellipse(zufall(i,10)*w,zufall(i,11)*h,6+30*zufall(i,12),4+16*zufall(i,13),zufall(i,14)*3,0,7);g.fill()}});
export function helm(b,{riemen=true,nass=0}={}){const H=helmGeos(),G=new T.Group(),k=kratzTex();k.wrapS=k.wrapT=T.RepeatWrapping;
  const uv=g=>{if(g.attributes.uv)return g;const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=Math.atan2(p.getX(i),p.getZ(i))/Math.PI*1.5;u[i*2+1]=p.getY(i)*6}g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
  const lack=new T.MeshPhysicalMaterial({color:'#f2b705',roughness:.42-.12*nass,roughnessMap:k,bumpMap:k,bumpScale:.35,clearcoat:.35+.4*nass,clearcoatRoughness:.28-.14*nass});lack.roughness=.75-.25*nass;
  const lack2=lack.clone();lack2.color.set('#e2a704');
  const gum=b.mat('#1c1b1a',{rau:.78}),sch=b.mat('#2a2723',{rau:.95});
  b.netz(uv(H.g),lack,null,null,G);b.netz(H.gummi,gum,null,null,G);b.netz(uv(H.geh),lack2,null,null,G);
  b.netz(H.visier,new T.MeshPhysicalMaterial({color:'#17191a',roughness:.12,metalness:.1,clearcoat:1,clearcoatRoughness:.05}),null,null,G);
  // Visierknauf und Führung, Schrauben, Ohrkappen
  const me=b.mat('#8d9094',{metall:.9,rau:.42}),dk=b.mat('#26282a',{rau:.6});
  b.zylinder(.0085,.012,dk,[0,.118,.106],[.95,0,0],{eltern:G});b.quader(.010,.006,.055,dk,[0,.1385,.078],[.60,0,0],{r:.002,eltern:G});
  for(const s of [1,-1]){b.zylinder(.012,.006,me,[s*.1275,.040,.030],[0,0,Math.PI/2],{eltern:G});b.zylinder(.019,.006,gum,[s*.1295,-.030,-.012],[0,0,Math.PI/2],{eltern:G});b.zylinder(.007,.008,me,[s*.1305,-.030,-.012],[0,0,Math.PI/2],{eltern:G})}
  if(riemen){const gm=gurtMat('#4d4a40'),R=band(b,22,.017,gm,{dick:.0045,eltern:G}),P=[],Q=[];const c=new T.CatmullRomCurve3([V(.101,-.058,.034),V(.083,-.092,.052),V(.045,-.1185,.074),V(0,-.1235,.083),V(-.045,-.1185,.074),V(-.083,-.092,.052),V(-.101,-.058,.034)]);for(let i=0;i<=22;i++){const p=c.getPoint(i/22);P.push(p);Q.push(V(0,.80,.60))}R.setze(P,Q);G.riemen=R;
    b.quader(.012,.020,.006,me,[.070,-.103,.062],[.2,.9,.5],{r:.002,eltern:G})}
  G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});G.lack=lack;return G}
// ---------- Gurtzeug: Bänder auf die Kleidung gelegt (Strahl auf die Ruhelage), Skin-Gewichte vom nächsten Punkt
const cache=new Map();
function gurtGeo(m){const key='g';if(cache.has(key))return cache.get(key);
  const L=['arbeitshose','hemdarbeit'].map(n=>m.teile[n].geometry),netze=L.map(g=>{const q=new T.BufferGeometry();q.setAttribute('position',g.attributes.position);const t=g.index.teil?.[0];q.setIndex(t?new T.BufferAttribute(g.index.array.subarray(0,t),1):g.index);const x=new T.Mesh(q,new T.MeshBasicMaterial({side:T.DoubleSide}));x.updateMatrixWorld(true);return x});
  const R=new T.Raycaster();const auf=(von,nach,ab)=>{const d=nach.clone().sub(von);const l=d.length();d.normalize();R.set(von,d);R.far=l+.05;const h=R.intersectObjects(netze,false)[0];return h?h.point.clone().addScaledVector(d,-ab):nach.clone().addScaledVector(d,-.02)};
  const naechst=p=>{let bd=9,bg=0,bi=0;L.forEach((g,k)=>{const a=g.attributes.position.array;for(let i=0;i<a.length;i+=3){const d=(a[i]-p.x)**2+(a[i+1]-p.y)**2+(a[i+2]-p.z)**2;if(d<bd){bd=d;bg=k;bi=i/3}}});return[bg,bi]};
  const teile=[],anker={};
  const lege=(pk,breite,ab=.005,n=40,zu=false,glatt=2)=>{const c1=new T.CatmullRomCurve3(pk.map(q=>V(...q[0])),zu),c2=new T.CatmullRomCurve3(pk.map(q=>V(...q[1])),zu);let P=[],D=[];for(let i=0;i<=n;i++){const a=c1.getPoint(i/n),z=c2.getPoint(i/n);P.push(auf(a,z,ab));D.push(a.clone().sub(z).normalize())}
    for(let k=0;k<glatt;k++)P=P.map((p,i)=>{const a=P[i?i-1:zu?n-1:0],c=P[i<n?i+1:zu?1:n];const q=p.clone().multiplyScalar(2).add(a).add(c).multiplyScalar(.25);/* nie nach innen glätten */const d=q.clone().sub(p).dot(D[i]);if(d<0)q.addScaledVector(D[i],-d);return q});
    const pos=[],uv=[],si=[],sw=[],ix=[];let Lg=0;const N=P.length;
    const G0=P.map(p=>{const [k,j]=naechst(p),A=L[k].attributes,o={};for(let e=0;e<4;e++){const w=A.skinWeight.array[j*4+e];if(w)o[A.skinIndex.array[j*4+e]]=(o[A.skinIndex.array[j*4+e]]||0)+w*(A.skinWeight.normalized?1/255:1)}return o});
    // Gewichte entlang des Bandes mitteln, sonst zuckt der Rand
    const GW=G0.map((_,i)=>{const o={};for(let d=-3;d<=3;d++){let j=i+d;if(zu)j=(j+N-1)%(N-1);if(j<0||j>=N)continue;const w=4-Math.abs(d);for(const k in G0[j])o[k]=(o[k]||0)+G0[j][k]*w}const l=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4),u=l.reduce((a,x)=>a+x[1],0);while(l.length<4)l.push([0,0]);return l.map(([k,w])=>[+k,w/u])});P.forEach((p,i)=>{const t=(P[Math.min(N-1,i+1)].clone().sub(P[Math.max(0,i-1)])).normalize(),w=t.clone().cross(D[i]).normalize(),nn=w.clone().cross(t).normalize();if(i)Lg+=p.distanceTo(P[i-1]);
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],jj)=>{const q=p.clone().addScaledVector(w,x*breite/2).addScaledVector(nn,y*.003);pos.push(q.x,q.y,q.z);uv.push((x+1)/2,Lg/breite);for(const [k,g] of GW[i]){si.push(k);sw.push(g)}});if(i<N-1)for(let j=0;j<4;j++){const a=i*4+j,c=i*4+(j+1)%4;ix.push(a,c,a+4,c,c+4,a+4)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(ix);g.computeVertexNormals();teile.push(g);return P};
  for(const s of [1,-1]){const x=.108*s;
    // Hauptgurt: Hüfte vorn hoch, über die Schulter, hinten runter
    const P=lege([[[.138*s,.858,.34],[.112*s,.858,0]],[[.142*s,.96,.35],[.10*s,.96,0]],[[.135*s,1.10,.36],[.09*s,1.10,0]],[[x,1.28,.38],[x*.9,1.28,0]],[[x*1.05,1.42,.34],[x*.98,1.36,-.02]],[[x*1.12,1.62,.16],[x*1.05,1.36,-.02]],[[x*1.12,1.70,-.02],[x*1.05,1.36,-.02]],[[x*1.05,1.60,-.22],[x,1.36,-.03]],[[x*.95,1.44,-.36],[x*.9,1.36,-.03]],[[x*.85,1.22,-.38],[x*.8,1.22,0]],[[x*1.0,1.00,-.38],[x*.9,1.0,0]]],.043,.0125,70);
    // Beinschlaufe: schräg um den Oberschenkel, außen an der Hüfte hoch
    const O=[],mi=[.118*s,.845,.004];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,c=Math.cos(a),q=Math.sin(a);O.push([[mi[0]+s*q*.30,mi[1]+.065*q+.01,mi[2]+c*.30],[mi[0]+s*q*.02,mi[1]+.065*q,mi[2]+c*.02]])}lege(O,.043,.010,52,true,3)}
  lege([[[.16,1.268,.34],[.10,1.268,0]],[[.08,1.262,.38],[.06,1.262,0]],[[0,1.258,.40],[0,1.258,0]],[[-.08,1.262,.38],[-.06,1.262,0]],[[-.16,1.268,.34],[-.10,1.268,0]]],.043,.0175,26,false,6);
  // Reißverschlussleiste über den Knöpfen
  const reiss=[];const alt=teile.length;lege([[[0,1.44,.36],[0,1.40,0]],[[0,1.30,.38],[0,1.30,0]],[[0,1.12,.38],[0,1.12,0]],[[0,.995,.38],[0,.995,0]]],.034,.0085,34,false,5);reiss.push(teile.splice(alt,1)[0]);
  const o={gurt:mergeGeometries(teile),reiss:reiss[0]};cache.set(key,o);return o}
const reissMat=()=>{const t=malTex('reiss41',64,64,(g,w,h)=>{g.fillStyle='#77794f';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,2,h);g.fillRect(w-2,0,2,h);g.fillRect(8,0,1.5,h);g.fillRect(w-9,0,1.5,h);g.fillStyle='#2c2c26';g.fillRect(24,0,16,h);for(let y=0;y<h;y+=8){g.fillStyle='#b8b29c';g.fillRect(26+(y%16?0:4),y,8,5)}});t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1,roughness:.75,side:T.DoubleSide})};
export function pilot(b,{helm:mitHelm=true,gurt=true,nass=0,packung=true}={}){const f='#'+new T.Color(ANZUG).multiplyScalar(1-.42*nass).getHexString();
  const m=new Mensch({gesicht:34,haar:'kurz',hut:mitHelm?undefined:undefined,...(mitHelm?{frisur:false}:nass?{haarfarbe:'#5b4128'}:{}),teile:[{schnitt:'schnuerstiefel',farbe:'#2c2019'},{schnitt:'arbeitshose',farbe:f,farbe_z:f},{schnitt:'tshirt',farbe:nass?'#b4b0a4':'#dcd8cc'},{schnitt:'hemdarbeit',farbe:f,rein:true}]});b.add(m);
  if(gurt){const G=gurtGeo(m);m.netzTeil('gurtzeug',G.gurt,gurtMat('#'+new T.Color('#f0e2b8').multiplyScalar(1-.3*nass).getHexString()));m.netzTeil('reissverschluss',G.reiss,reissMat());
    // Beschläge am Brustknochen
    const br=m.k.brust,r=m._r('brust'),me=b.mat('#a3a6a8',{metall:.95,rau:.36}),S=(x,y,z)=>[x-r.x,y-r.y,z-r.z];const zs=.135;
    m.beschlag=new T.Group();br.add(m.beschlag);
    // Schulterschnallen: hier hängen die Tragegurte des Schirms im Gurtzeug
    for(const s of [1,-1]){const q=new T.Group();q.position.set(...S(.119*s,1.496,.006));q.rotation.set(.12,0,-.30*s);m.beschlag.add(q);for(const e of [1,-1]){b.quader(.054,.007,.007,me,[0,.004,e*.017],null,{r:.003,eltern:q});b.quader(.007,.007,.040,me,[e*.025,.004,0],null,{r:.003,eltern:q})}}
    if(packung){const pm=b.stoff('leinen',{meter:true,farbe:'#7d7a55'}),rk=new T.Group();br.add(rk);b.netz(new T.CapsuleGeometry(.075,.22,6,18),pm,S(0,1.27,-.158),null,rk).scale.set(1.9,1,.62)}
    m.metallMat=me}
  if(mitHelm){m.helm=helm(b,{nass});m.kopf.add(m.helm)}
  // Aufhängepunkte der Tragegurte an der Schulter (Welt)
  m.schulter=s=>m.k.brust.localToWorld(V(.119*s,1.499,.006).sub(m._r('brust')));return m}
// ---------- Im Gurt hängen: beine 0 = lang, 1 = hochgeklappt. haende {l,r}: Höhe des Griffs oder null
export function haengen(m,t,{beine=0,schwung=0,beugen=.04,kopf=[0,0,0],strampeln=1,spreiz=0,atem}={}){const a=Math.sin(t*3.1)*strampeln,c=Math.sin(t*2.3+1)*strampeln;
  m.pose({beugen:beugen+.16*beine,becken:[-.10-.55*beine,.03*c,.03*a],atem:atem??Math.sin(t*3.4),kopf,tief:0});
  for(const [n,s,q] of [['l',1,a],['r',-1,-a]]){const lang=[.115*s+.02*c+spreiz*s*.08,.055+.03*Math.max(0,q),.10+.10*q+schwung],hoch=[.17*s+spreiz*s*.12,.80+.05*q,.66+.05*q];const u=beine;const w=u*1.75;/* Bogen um die Hüfte statt gerade durch */
    const L=.90-.13*u,hy=.96,ang=.09+w*.78+.11*q*(1-u)+schwung;const p=[lerp(lang[0],hoch[0],u),hy-L*Math.cos(ang)+.06*u,L*Math.sin(ang)*.98];m.fuss(n,m._p(...p),{spitze:.55-.75*u+.1*q,drehung:.12,knie:m._r_?m._r_(.10*s,.55*u+.1,1):undefined})}}
