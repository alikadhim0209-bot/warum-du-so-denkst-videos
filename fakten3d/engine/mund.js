// Zähne, Zahnfleisch und Zunge: eigene Zahnbögen in natürlichen Maßen (dm), warm elfenbeinfarben, Kinder mit Milch- und Wechselgebiss.
// Oben fest am Schädel, unten starr am Unterkiefer (Kippung aus den Kieferpunkten der Mimik), die Zunge liegt immer hinter und unter der unteren Schneidekante.
// Einbau durch mensch.js: mundBauen(m) -> m.zaehne, m.zunge. Zungen-Regler tongueOut: 0–.2 Spitze hebt sich (Sprechen), darüber kommt sie über die Unterlippe heraus.
import * as T from 'three';
import {D} from './koerper.js';
import {teil,paketPunkte} from './mensch.js';
const {clamp,lerp}=T.MathUtils,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},zf=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
const KOPF=D.knochen.findIndex(k=>k[0]==='kopf'),NP=D.pos.length/3;
// Zahnbogen von oben: Bogenlänge ab der Mitte -> x, z und Richtung nach außen
const bogen=(a,d,z0)=>{const n=90,S=[0],P=[[0,z0]];for(let i=1;i<=n;i++){const w=i/n*1.52;P.push([a*Math.sin(w),z0-d*(1-Math.cos(w))]);S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))}return s=>{const v=s<0?-1:1,q=Math.abs(s);let i=0;while(i<n-1&&S[i+1]<q)i++;const f=clamp((q-S[i])/(S[i+1]-S[i]),0,1.5),tx=P[i+1][0]-P[i][0],tz=P[i+1][1]-P[i][1],l=Math.hypot(tx,tz);return[lerp(P[i][0],P[i+1][0],f)*v,lerp(P[i][1],P[i+1][1],f),-tz/l*v,tx/l]}};
// saum = Zahnhals, b/h = Kronenbreiten und -höhen ab der Mitte, vz = Wuchsrichtung
const OBEN={a:.290,d:.50,z:1.505,saum:6.690,b:[.086,.068,.077,.070,.069,.10],h:[.103,.096,.101,.089,.080,.070],vz:-1},UNTEN={a:.250,d:.47,z:1.462,saum:6.432,b:[.054,.059,.068,.070,.072,.10],h:[.090,.092,.100,.086,.080,.074],vz:1};
const MILCHO={...OBEN,b:[.066,.054,.066,.070,.084,.09],h:[.062,.058,.066,.060,.056,.05],saum:6.655},MILCHU={...UNTEN,b:[.044,.048,.060,.068,.086,.09],h:[.056,.056,.064,.060,.056,.05],saum:6.462};
function gebiss(alter,saat){if(alter>=13)return[OBEN,UNTEN,{}];
  if(alter<6)return[MILCHO,MILCHU,{spalt:.0015}];
  // Wechselgebiss: große neue Schneidezähne zwischen kleinen Milchzähnen, je nach Kind eine Lücke oder ein halb gewachsener Zahn
  const q=ss(6,12,alter),mi=(A,B,k)=>A.map((x,i)=>lerp(x,B[i],i<k?1:q)),art=Math.floor(zf(saat,5)*3);
  return[{...OBEN,saum:lerp(6.664,6.684,q),b:mi(MILCHO.b,OBEN.b,1),h:mi(MILCHO.h,OBEN.h.map((x,i)=>i?x:x*lerp(.82,.95,q)),1)},{...UNTEN,saum:6.452,b:mi(MILCHU.b,UNTEN.b,2),h:mi(MILCHU.h,UNTEN.h.map(x=>x*.86),2)},{spalt:lerp(.0014,.0008,q),mitte:alter<10?.0035:.0015,halb:alter<10&&art===0?[1,1]:alter<9&&art===1?[1,-1]:null,fehlt:null}]}
function reihe(G,B,oben,schmal,X,saat){const f=bogen(B.a*schmal,B.d,B.z),vz=B.vz;
  const pkt=(s,y,aus,zahn,t,q)=>{const [x,z,nx,nz]=f(s);G.p.push(x+nx*aus,y,z+nz*aus);G.c.push(zahn,t,oben?1:0,q);return G.p.length/3-1};
  const loft=L=>{const n=L[0].length;for(let i=0;i<L.length-1;i++)for(let j=0;j<n-1;j++){const a=L[i][j],b=L[i][j+1],c=L[i+1][j],d=L[i+1][j+1];vz<0?G.ix.push(a,b,c,b,d,c):G.ix.push(a,c,b,b,c,d)}};
  const T0=[-.16,.06,.28,.52,.76,.92,1],m=8,grenzen=[];
  for(const v of [-1,1]){let s=(X.mitte||0)*.5;for(let i=0;i<(oben?6:5);i++){const nr=saat*31+i*2+(v>0?1:0)+(oben?0:40),b=B.b[i]*schmal,h=B.h[i]*(1+(zf(nr,1)-.5)*(i<2?.025:.05))*(X.halb&&oben&&X.halb[0]===i&&X.halb[1]===v?.45:1),fehlt=oben&&X.fehlt&&X.fehlt[0]===i&&X.fehlt[1]===v;
    grenzen.push([v*s,v*(s+b),fehlt]);if(!fehlt){const dr=(zf(nr,2)-.5)*.006,vor=(zf(nr,3)-.5)*.004*(i<4?1:0),sp=[],spitz=i===2?.009:i>2?.004:0,lk=(X.spalt||.0004);
      for(let k=0;k<=m;k++){const q=k/m*2-1,aq=Math.abs(q),L=[];for(const t of T0){const br=lerp(.80,1,ss(-.1,.55,t))*(1-.025*ss(.85,1,t)),x=v*(s+b/2)+q*(b/2-lk)*br,ecke=ss(.80,1,t)*(.07*Math.pow(aq,4)*(i===1?1.25:1)),y=B.saum+vz*h*(t-ecke)+vz*spitz*ss(.6,1,t)*(1-aq*1.6),ba=.0125*Math.pow(Math.max(0,1-Math.pow(aq,2.8)),.6)*(.45+.55*Math.sin(Math.PI*clamp(t*.8+.18,0,1)))-.006*ss(.75,1,t);L.push(pkt(x,y,ba+vor+dr*q-(oben?0:.050*(1-clamp(t,0,1))),1,Math.max(0,t),aq))}
        const x=v*(s+b/2)+q*(b/2-lk)*.95;L.push(pkt(x,B.saum+vz*h*.985,-.018+vor,1,1,aq),pkt(x,B.saum+vz*h*.55,-.040,1,.6,1),pkt(x,B.saum,-.055,1,.2,1));sp.push(L)}loft(sp)}s+=b}}
  // Zahnfleisch: Wulst mit Bogen über jedem Zahn und Papille dazwischen
  const R=[],n=84,L=(oben?.42:.30)*schmal;for(let k=0;k<=n;k++){const s=(k/n*2-1)*L;let q=0,zu=0;for(const [a,b,fe] of grenzen){const t=(s-a)/(b-a);if(t>=0&&t<=1){q=Math.sin(Math.PI*t);zu=fe?1:0;break}}const y=B.saum+vz*((zu?.012:.020)-(zu?0:.020)*Math.pow(q,.7));R.push([pkt(s,B.saum-vz*(oben?.15:.030),oben?-.05:-.13,0,0,0),pkt(s,B.saum-vz*(oben?.075:.024),oben?0:-.085,0,0,0),pkt(s,B.saum-vz*(oben?.032:.014),oben?.013:-.050,0,.3,0),pkt(s,y-vz*.010,oben?.0125:-.034,0,.8,0),pkt(s,y,oben?.004:-.040,0,1,0),pkt(s,y-vz*.004,oben?-.03:-.075,0,1,0)])}loft(R)}
// gewichtete Mittelpunkte der Kieferpunkte, an denen das Gebiss hängt
const KIEFER=(()=>{let r=null;return()=>r??=(()=>{const p=teil('kiefer'),g=paketPunkte(p,D.pos,1),vo=[],hi=[],ob=[];for(let i=0;i<p.punkte;i++){const y=g[i*3+1],z=g[i*3+2];if(y<6.50)(z>1.30?vo:z<.95?hi:[]).push(i);if(y>6.58)ob.push(i)}const R=l=>{const m=new Map();let s=0;for(const i of l)for(let c=0;c<3;c++){const w=p.gewichte[i*3+c];if(w>0){const v=p.refs[i*3+c];m.set(v,(m.get(v)||0)+w);s+=w}}return[...m].map(([v,w])=>[v*3,w/s])};
  const LI=D.masken.subarray(D.maskenNamen.indexOf('lips')*NP),B=D.pos,ml=[],ul=[];let zl=-1e9;for(let v=0;v<13380;v++){const x=B[v*3],y=B[v*3+1],z=B[v*3+2];if(LI[v]<=100)continue;if(Math.abs(x)<.07&&Math.abs(y-6.607)<.022&&z>1.40){ml.push(v);zl=Math.max(zl,z)}if(Math.abs(x)<.12&&y<6.597&&y>6.52&&z>1.45)ul.push(v)}
  const ecke=x=>{let b=0,d=1e9;for(let v=0;v<13380;v++){const q=(B[v*3]-x)**2+(B[v*3+1]-6.607)**2+.3*(B[v*3+2]-1.42)**2;if(q<d){d=q;b=v}}return b*3};return{p,vo:R(vo),hi:R(hi),ob,ml,zl,ul:ul.map(v=>[v*3,1/ul.length]),e:[ecke(.262),ecke(-.262)]}})()})();
const NETZE=new Map();
function zahnMat(m){const ma=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.34,specularIntensity:.5,envMapIntensity:.45,side:T.DoubleSide});ma.onBeforeCompile=s=>{s.uniforms.uMund=m._mundU;s.uniforms.uTon={value:m._zahnton};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 ruhe;attribute vec4 zahn;varying vec3 vRu;varying vec4 vZa;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=ruhe;vZa=zahn;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMund;uniform vec3 uTon;varying vec3 vRu;varying vec4 vZa;')
     .replace('#include <color_fragment>',`float zh=step(.5,vZa.x),zt=clamp(vZa.y,0.,1.);vec3 zk=uTon*mix(vec3(.90,.80,.64),vec3(1.),smoothstep(.0,.55,zt));zk=mix(zk,uTon*vec3(.88,.92,.97),smoothstep(.86,1.,zt)*.5);
       zk*=1.-.30*smoothstep(.80,1.,vZa.w);zk*=1.-.12*smoothstep(.12,.24,abs(vRu.x));vec3 gu=vec3(.50,.185,.165)*(.92+.10*zt);diffuseColor.rgb=mix(gu,zk,zh);`)
     .replace('#include <opaque_fragment>',`{float tief=smoothstep(1.02,1.44,vRu.z);float md=mix(.04,1.,tief*tief)*mix(.70,1.,uMund)*(1.-.80*smoothstep(.13,.29,abs(vRu.x)));
      md*=mix(mix(.50,1.,smoothstep(.0,.95,zt)),mix(.60,1.,smoothstep(.0,.8,zt)),vZa.z)*mix(.74,1.,vZa.z);                                   // Lippenschatten: oben am Zahnhals, unten insgesamt
      float l=dot(outgoingLight,vec3(.3,.5,.2));outgoingLight=mix(outgoingLight,l*mix(vec3(1.62,.70,.62),vec3(1.17,1.,.74),zh),.80);outgoingLight=min(outgoingLight,vec3(.92,.80,.62))*md*1.06;}\n#include <opaque_fragment>`)};ma.customProgramCacheKey=()=>'zahnR2';return ma}
function zungenMat(m){const mz=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.46,specularIntensity:.5,envMapIntensity:.5,side:T.DoubleSide});mz.onBeforeCompile=s=>{s.uniforms.uMund=m._mundU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 zu;varying vec3 vZu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvZu=zu;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMund;varying vec3 vZu;')
     .replace('#include <color_fragment>','float pa=sin(vZu.x*86.)*sin(vZu.y*120.+sin(vZu.x*31.)*2.);diffuseColor.rgb=mix(vec3(.50,.185,.175),vec3(.60,.25,.235),smoothstep(.45,1.,vZu.y))*(1.+.05*pa)*(1.-.30*exp(-vZu.x*vZu.x*70.)*smoothstep(1.,.75,vZu.y))*(1.-.22*smoothstep(.55,1.,abs(vZu.x)));')
     .replace('#include <opaque_fragment>','float md=mix(.03,1.,pow(smoothstep(.10,1.,vZu.y),1.2))*mix(.6,1.,uMund);md=mix(md*.80,1.,smoothstep(.0,.35,vZu.z));float zl=dot(outgoingLight,vec3(.3,.5,.2));outgoingLight=mix(outgoingLight,zl*vec3(1.72,.62,.58),.5)*md;\n#include <opaque_fragment>')};mz.customProgramCacheKey=()=>'zungeR2';return mz}
export function mundBauen(m){const o=m.o,F=m.form,s=F.s,K=KIEFER(),kind=o.alter<13,saat=((o.person??0)*7+Math.round(o.alter)*3+(o.haarfarbe?.length||0))%89;m._mundU={value:0};
  {const alt=ss(35,80,o.alter),v=(zf(saat,9)-.5)*.05;m._zahnton=new T.Color(lerp(.82,.74,alt)+v,lerp(.76,.655,alt)+v,lerp(.645,.50,alt)+v*.6);if(kind)m._zahnton.setRGB(.84,.79,.70)}
  const schl=kind?'k'+o.alter+'_'+saat:'e'+saat;if(!NETZE.has(schl)){const G={p:[],c:[],ix:[]},[A,B,X]=gebiss(o.alter,saat);reihe(G,A,1,1,X,saat);const nO=G.p.length/3;reihe(G,B,0,1,{...X,mitte:0,halb:null,fehlt:null},saat);NETZE.set(schl,{...G,nO})}
  const G=NETZE.get(schl),nO=G.nO,n=G.p.length/3;
  // Ruhekoordinaten -> Figur: Breite aus dem angepassten Kiefer, Höhe von der Lippenlinie, Tiefe hinter der Lippeninnenseite
  let y=0,z=-1e9;for(const v of K.ml){y+=F.P[v*3+1]-(D.pos[v*3+1]-6.607)*s;z=Math.max(z,F.P[v*3+2])}y/=K.ml.length;const g1=paketPunkte(K.p,F.P,s),g0=paketPunkte(K.p,D.pos,1);let a0=0,a1=0;for(const i of K.ob){a0=Math.max(a0,Math.abs(g0[i*3]));a1=Math.max(a1,Math.abs(g1[i*3]))}const sx=clamp(a1/a0,s*.82,s*1.06);
  const mb=Math.abs(F.P[K.e[0]]-F.P[K.e[1]])/2,ab=(x,c)=>c===0?x*sx:c===1?y+(x-6.607)*s:z+(x-K.zl)*s*.98,P0=new Float32Array(n*3);
  for(let i=0;i<n;i++){P0[i*3]=ab(G.p[i*3],0);P0[i*3+1]=ab(G.p[i*3+1]+(i<nO?.012:.014),1);P0[i*3+2]=ab(G.p[i*3+2]+(i<nO?(kind?-.022:-.012):-.030),2)}const pos=P0.slice();
  const netz=(pos,ix,name,mat,mehr)=>{const g=new T.BufferGeometry(),k=pos.length/3,pa=new T.BufferAttribute(pos,3),si=new Uint16Array(k*4),sw=new Float32Array(k*4);for(let i=0;i<k;i++){si[i*4]=KOPF;sw[i*4]=1}g.setAttribute('position',pa);for(const q in mehr)g.setAttribute(q,mehr[q]);g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.setIndex(ix);g.computeVertexNormals();const h=m.netzTeil(name,g,mat,{amKopf:true});h.receiveShadow=h.castShadow=false;return[h,pa,g]};
  const [zae,pa]=netz(pos,G.ix,'zaehne',zahnMat(m),{ruhe:new T.BufferAttribute(Float32Array.from(G.p),3),zahn:new T.BufferAttribute(Float32Array.from(G.c),4)});m.zaehne=zae;
  // Unterkiefer als starre Kippung zwischen vorderen und hinteren Kieferpunkten
  const weg=(l,P)=>{const d=[0,0,0];for(const [v,w] of l)for(let c=0;c<3;c++)d[c]+=(P[v+c]-F.P[v+c])*w;return d},zv=ab(1.42,2),zh=ab(.82,2),yv=ab(6.47,1);let yl=0,zl=-1e9;for(const [v,w] of K.ul){yl+=F.P[v+1]*w;zl=Math.max(zl,F.P[v+2])}
  // Zunge: Reihen entlang der Mittellinie (u 0 Wurzel … 1 Spitze), Spalten quer
  const NU=22,NQ=14,zp=new Float32Array((NU+1)*(NQ+1)*3),zu=new Float32Array((NU+1)*(NQ+1)*3),zi=[];for(let i=0;i<NU;i++)for(let j=0;j<NQ;j++){const a=i*(NQ+1)+j,b=a+1,c=a+NQ+1,d=c+1;zi.push(a,c,b,b,c,d)}
  const [zun,za,zg]=netz(zp,zi,'zunge',zungenMat(m),{zu:new T.BufferAttribute(zu,3)});m.zunge=zun;const saum=(kind?.075:.092)*s,UK=ab((kind?6.462+.056:6.432+.090)+.014,1);
  const zunge=(hebe,raus,fy,fz,lipY,lipZ)=>{// fy(y,z), fz(y,z): Kieferlage; Stützpunkte der Mittellinie
    const w0=Math.min(.20*sx,mb*.92),r=ss(.18,.9,raus),h=ss(.02,.16,hebe)*(1-r),C=[[.74,6.40],[.92,6.560],[1.10,6.590],[1.25,6.560+.06*h],[1.355,6.500+.12*h]].map(([Z,Y])=>{const Y1=ab(Y,1),Z1=ab(Z,2);return[fy(Y1,Z1),fz(Y1,Z1)]});
    if(r>0){const q=[[C[0][0]+.02*s*r,C[0][1]],[C[1][0]+.06*s*r,C[1][1]],[Math.max(C[2][0],lipY+.030*s),lerp(C[2][1],lipZ-.14*s,r)],[lipY+.030*s,lerp(C[3][1],lipZ+.03*s,r)],[lerp(C[4][0],lipY-.17*s*raus,r),lerp(C[4][1],lipZ+(.10+.05*raus)*s,r)]];for(let i=0;i<5;i++)for(let c=0;c<2;c++)C[i][c]=lerp(C[i][c],q[i][c],ss(0,.4,r))}
    const cu=new T.CatmullRomCurve3(C.map(([y,z])=>new T.Vector3(0,y,z)));for(let i=0;i<=NU;i++){const u=i/NU,c=cu.getPoint(u),t=cu.getTangent(u),ny=t.z,nz=-t.y,ru=Math.sqrt(Math.max(0,1-Math.pow(clamp((u-.72)/.28,0,1),2))),br=w0*lerp(.94,lerp(.82,.74,r),ss(.3,.9,u))*lerp(1,.80,r*ss(.1,.4,u))*Math.max(.02,Math.pow(ru,lerp(.8,1,r))),di=.055*s*Math.max(.05,ru);
      for(let j=0;j<=NQ;j++){const a=j/NQ*Math.PI*(1.24-.24*r)-Math.PI*.12*(1-r),x=Math.cos(a),hq=Math.sin(a),k=(i*(NQ+1)+j)*3,fu=-.012*s*Math.exp(-x*x*22)*ss(1,.7,u)*(1-.3*r),rand=.010*s*x*x*(1-r);zp[k]=x*br;zp[k+1]=c.y+(hq*di-di+fu+rand)*ny;zp[k+2]=c.z+(hq*di-di+fu)*nz;zu[k]=x;zu[k+1]=u;zu[k+2]=r}}
    za.needsUpdate=true;zg.attributes.zu.needsUpdate=true;zg.computeVertexNormals();zg.attributes.normal.needsUpdate=true};
  m.mitMimik.push({mesh:zae,rechne:P=>{const a=weg(K.vo,P),c=weg(K.hi,P),li=weg(K.ul,P);a[1]=Math.max(a[1],li[1]-.03*s);a[2]=Math.min(a[2],li[2]);c[1]=Math.max(c[1],a[1]*.8);const w=clamp(Math.atan2(a[1]-c[1],zv-zh),-.7,.2),co=Math.cos(w),si=Math.sin(w),fy=(y,z)=>yv+a[1]+(y-yv)*co+(z-zv)*si,fz=(y,z)=>zv+a[2]+(z-zv)*co-(y-yv)*si;
    const lipY=yl+li[1],lipZ=zl+li[2],xc=Math.max(.06*s,Math.abs(P[K.e[0]]-P[K.e[1]])/2);
    // Schneidekante höchstens so weit über den Lippenrand, dass sie sichtbar, aber nicht bissig wirkt
    let kante=fy(UK,ab(1.416,2)),zuviel=kante-clamp(kante,lipY+(kind?.018:.026)*s,lipY+.044*s),kz=fz(UK,ab(1.42,2)),zurueck=kz-clamp(kz,zl+Math.min(li[2],a[2])-.100*s,lipZ-.078*s);/* vorgeschobene Lippen (Kuss, Pusten) nehmen die Zähne nicht mit */
    for(let i=0;i<n;i++){const x=P0[i*3],unten=i>=nO;let X=Math.min(Math.abs(x),xc*.95),y=P0[i*3+1],z=P0[i*3+2];const u=X/xc;if(unten){const t=clamp((z-zh)/(zv-zh),0,1);const Y=fy(y,z)-zuviel*t;pos[i*3+2]=fz(y,z)-(zurueck+.05*s*u*u)*t;pos[i*3+1]=Y;X+=lerp(c[0],a[0],t)*Math.sign(x)}else{pos[i*3+1]=y;pos[i*3+2]=z}pos[i*3]=Math.sign(x)*X}pa.needsUpdate=true;
    const out=m._w?.tongueOut||0;zunge(out,out,(y,z)=>fy(y,z)-zuviel,(y,z)=>fz(y,z)-zurueck,lipY,lipZ)}})}
