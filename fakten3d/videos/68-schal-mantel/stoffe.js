// Weiche Stoffe: Mantel (gehalten, am Bügel, im Paket, auf dem Tisch), Schal als Band mit Fransen, Preisschild
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
const {sin,cos,abs,PI,floor,sqrt,exp,max,min}=Math;
const s1=(t,a,b)=>stufe(a,b,t);
// weiches Rauschen
export const rau=(x,y,s=1)=>{const f=u=>u*u*(3-2*u),X=floor(x),Y=floor(y),a=f(x-X),c=f(y-Y),q=(i,j)=>zufall((X+i)*157+(Y+j)*311+s*17,s+3);return lerp(lerp(q(0,0),q(1,0),a),lerp(q(0,1),q(1,1),a),c)*2-1};
// ---------- Oberflächen
let WT,FT;
const bild=(n,fn)=>{const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=clamp(fn(x,y),0,1)*255,i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
const wolltuch=()=>WT??=bild(128,(x,y)=>.45+.05*sin((x+y)*PI/4)+.30*(zufall(x*131+y,5)-.5)+.42*(zufall(floor(x/3)*77+floor(y/5),7)-.5));
const fischgrat=()=>FT??=bild(128,(x,y)=>{const k=floor(x/16)%2?1:-1,q=((x%16)*k+y+256)%8;return .30+.55*(q<4?1:0)*(.8+.2*zufall(x*91+y,9))+.12*zufall(x+y*133,3)});
export const mantelMat=(farbe,o={})=>new T.MeshPhysicalMaterial({color:farbe,roughness:.88,bumpMap:wolltuch(),bumpScale:o.bump??.7,sheen:.22,sheenRoughness:.7,sheenColor:new T.Color(farbe).lerp(new T.Color('#ffffff'),.22),side:T.DoubleSide,...(o.mat||{})});
export const schalMat=(farbe,o={})=>new T.MeshPhysicalMaterial({color:farbe,roughness:.62,bumpMap:fischgrat(),bumpScale:o.bump??1.1,sheen:.9,sheenRoughness:.35,sheenColor:new T.Color(farbe).lerp(new T.Color('#ffffff'),.55),side:T.DoubleSide,...(o.mat||{})});
// ---------- Netz-Sammler: Raster aus Funktionen p(u,v) -> [x,y,z,h,v,a,r,hell]; h = Auflage über dem Rumpf, v/a/r = Ärmelmaße
function raster(R,nu,nv,p,uv,o={}){const a=R.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=p(i/nu,j/nv);R.p.push(q[0],q[1],q[2]);R.h.push(q[3]||0);R.v.push(q[4]||0);R.a.push(q[5]||0);R.r.push(q[6]||0);const c=q[7]??1;R.c.push(c,c,c);R.t.push(o.t||0);R.u.push(...uv(i/nu,j/nv))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const A=a+j*(nu+1)+i,B=A+1,C=A+nu+1,D=C+1;if(o.um)R.x.push(A,B,C,B,D,C);else R.x.push(A,C,B,B,C,D)}if(o.zu)for(let j=0;j<=nv;j++)R.naht.push([a+j*(nu+1),a+j*(nu+1)+nu])}
const LG=1.04,SW=.205;                 // Länge, halbe Schulterbreite
const breit=s=>s<.08?lerp(.150,SW,sqrt(clamp(s/.08))):lerp(SW,.262,Math.pow((s-.08)/.92,1.15))-.012*sin(PI*clamp((s-.15)/.5)),tief=s=>s<.10?lerp(.030,.062,s/.10):lerp(.062,.090,(s-.10)/.90);
const fallS=(x,s)=>.074*Math.pow(min(1.15,abs(x)/SW),1.25)*(1-stufe(0,.45,s));
// Umriss des Revers: innere und äußere Kante bei s
const revIn=(v,r)=>lerp(.062,r?.050:.026,Math.pow(v,.8)),revW=v=>v<.34?lerp(.052,.108,v/.34):lerp(.108,.0,Math.pow((v-.34)/.66,1.05));
function rumpf(a,s,F=1){const sx=sin(a),cz=cos(a),e=.78,B=breit(s),D=tief(s);let x=Math.sign(sx)*Math.pow(abs(sx),e)*B,z=Math.sign(cz)*Math.pow(abs(cz),e)*D;const f=F*stufe(.22,1,s);const fal=.021*f*sin(a*7+1.3*sin(a*2)+s*1.4)+.012*f*sin(a*13+2+s*3)+.004*rau(a*4+9,s*9,2);x+=sx*fal;z+=cz*fal;
  let y=-s*LG-fallS(x,s),c=1-.16*clamp(-fal*38);if(s<.03)y-=.028*(cz>0?1:.2)*exp(-(x*x)/.0045);
  if(cz>0){const k=.055-x;z+=.0075*stufe(-.002,.002,k)*stufe(-.16,-.12,x)*stufe(.02,.10,s);c*=1-.50*exp(-Math.pow((k+.004)/.006,2))*stufe(.34,.40,s);
    const v=clamp((s-.012)/.348);if(s<.37){const r=x>0,ka=revIn(v,r)+revW(v),d=abs(x)-ka;if(d>-.012)c*=1-.62*exp(-Math.pow(max(0,d)/.011,1.3))}
    for(const q of [-1,1]){const u=(q*x-.085)/.12;if(u>-.06&&u<1.06)c*=1-.60*exp(-Math.pow((s-.663)/.010,2))*(s>.655?1:0)}}
  if(cz<0)c*=1-.4*exp(-Math.pow(x/.004,2));
  return[x,y,z,0,0,0,0,c]}
const vorn=(x,s)=>{let lo=-PI/2,hi=PI/2;for(let i=0;i<22;i++){const m=(lo+hi)/2;rumpf(m,s)[0]<x?lo=m:hi=m}return rumpf((lo+hi)/2,s)};
let BASIS;
function basis(){if(BASIS)return BASIS;const R={p:[],u:[],x:[],naht:[],h:[],v:[],a:[],r:[],c:[],t:[]};
  raster(R,120,64,(u,v)=>rumpf(-PI+u*2*PI,v),(u,v)=>[u*5,v*6],{zu:1,um:0});
  const AM=(s,v)=>[s*(SW-.062+.092*sin(min(1,v*2.2)*PI/2)+.014*v),-.088-.61*v+.034*(1-v)*(1-v),.004+.034*v*v],AR=v=>lerp(.074,.057,Math.pow(v,.8))*(v<.12?sqrt(clamp(.02+.98*v/.12)):1);
  for(const s of [-1,1]){raster(R,30,40,(u,v)=>{const a=u*2*PI,w=sin(v*30+sin(a+.6)*2.1+s)*exp(-Math.pow((v-.50)/.17,2))*(.5+.5*cos(a+1)),r=AR(v)+.0042*w+.0030*sin(a*3+v*7+s),k=AM(s,v);return[k[0]+cos(a)*r*.90,k[1],k[2]+sin(a)*r*1.0,0,v,a,r,1-.13*max(0,-w)-.35*(1-stufe(0,.10,v))]},(u,v)=>[u*2,v*4],{zu:1,um:1,t:s});
    raster(R,30,4,(u,v)=>{const a=u*2*PI,q=.885+.115*v,k=AM(s,q),r=.0628-.002*abs(v-.5);return[k[0]+cos(a)*r*.92,k[1],k[2]+sin(a)*r*1.02,0,q,a,r,v<.1?.6:1]},(u,v)=>[u*2,v*.4],{zu:1,um:1,t:s})}
  for(const s of [-1,1])raster(R,10,26,(u,v)=>{const st=lerp(.012,.36,v),x=s*(revIn(v,s>0)+u*revW(v)),q=vorn(x,st),h=(.017*(1-.42*u*u)*(.62+.38*sin(PI*min(1,v*1.4)))+.0045)*(1-.55*stufe(.8,1,v));return[q[0],q[1],q[2]+h,h,0,0,0,(u>.86?1.18:1)*(u<.12?.80:1)]},(u,v)=>[u*.8,v*2],{um:s>0?0:1});
  raster(R,44,12,(u,v)=>{const a=lerp(-2.24,2.24,u),w=PI+a,r=.070+(v<.35?.006*v/.35:.006+.034*(v-.35)/.65),y=.010+(v<.35?.034*sin(v/.35*PI/2):.034-.066*Math.pow((v-.35)/.65,1.2)),ff=stufe(1.45,2.24,abs(a)),x=sin(a)*r*(1.06+.16*ff);return[x,y-.034*ff-fallS(x,0)*.35,-cos(a)*r*.72+.022*ff-.006,.010,0,0,0,v>.88?1.18:v<.2?.7:1]},(u,v)=>[u*2.4,v*.6]);
  for(const s of [-1,1])raster(R,12,6,(u,v)=>{const x=s*lerp(.085,.205,u),st=.60+.058*v+.006*sin(u*PI),q=vorn(x,st),h=.0085*sin(PI*clamp(.12+v*.8))+.002;return[q[0],q[1],q[2]+h,h,0,0,0,v>.8?1.15:v<.12?.65:1]},(u,v)=>[u,v*.5],{um:s>0?0:1});
  // Knöpfe: je drei Hilfspunkte am Ende (nicht im Netz)
  const kn=[],hp=(q,h,v,a,r,t)=>{R.p.push(q[0],q[1],q[2]);R.h.push(h);R.v.push(v);R.a.push(a);R.r.push(r);R.c.push(1,1,1);R.t.push(t);R.u.push(0,0)};
  for(const s of [.40,.555,.71]){kn.push(R.h.length);for(const [dx,ds] of [[0,0],[.008,0],[0,-.008]]){const q=vorn(.018+dx,s+ds);hp([q[0],q[1],q[2]+.0065],.0065,0,0,0,0)}}
  for(const s of [-1,1]){kn.push(R.h.length);for(const [da,dv] of [[0,0],[-.12,0],[0,-.012]]){const v=.945+dv,a=PI/2+da,k=AM(s,v),r=.066;hp([k[0]+cos(a)*r*.92,k[1],k[2]+sin(a)*r*1.02],0,v,a,r,s)}}
  const F=k=>Float32Array.from(R[k]);return BASIS={p:F('p'),u:F('u'),c:F('c'),h:F('h'),v:F('v'),a:F('a'),r:F('r'),t:Int8Array.from(R.t),x:R.x,naht:R.naht,kn}}
// Mantel. setze(fn): fn(x,y,z,i) -> [x,y,z] verformt die Ruhelage. Ursprung = Halsansatz hinten, y nach unten, Vorderseite +z
export function mantel(b,o={}){const B=basis(),g=new T.Group();(o.eltern||b.s).add(g);const G=new T.BufferGeometry(),P=new Float32Array(B.p),mat=o.mat||mantelMat(o.farbe||'#5c1026',{mat:{vertexColors:true}});G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('uv',new T.BufferAttribute(B.u,2));G.setAttribute('color',new T.BufferAttribute(B.c,3));G.setIndex(B.x);const m=new T.Mesh(G,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
  const km=new T.MeshPhysicalMaterial(o.knopf?{color:o.knopf,metalness:1,roughness:.25}:{color:'#1f0a10',roughness:.3,clearcoat:.5}),kg=new T.CylinderGeometry(.0145,.0130,.0055,22).rotateX(PI/2),K=B.kn.map((q,i)=>{const k=new T.Mesh(kg,km);k.castShadow=true;if(i>2)k.scale.setScalar(.70);g.add(k);return k});
  const n=G.attributes.normal=new T.BufferAttribute(new Float32Array(P.length),3);const a=V(),c=V(),d=V();
  g.setze=fn=>{for(let i=0,k=0;i<P.length;i+=3,k++){const q=fn(B.p[i],B.p[i+1],B.p[i+2],k);P[i]=q[0];P[i+1]=q[1];P[i+2]=q[2]}G.attributes.position.needsUpdate=true;G.computeVertexNormals();for(const [i,j] of B.naht)for(let k=0;k<3;k++){const w=(n.array[i*3+k]+n.array[j*3+k])/2;n.array[i*3+k]=n.array[j*3+k]=w}n.needsUpdate=true;
    K.forEach((k,i)=>{const q=B.kn[i];a.fromArray(P,q*3);c.fromArray(P,q*3+3).sub(a);d.fromArray(P,q*3+6).sub(a);const e=c.clone().cross(d).normalize();k.position.copy(a);k.quaternion.setFromUnitVectors(V(0,0,1),e)})};
  g.mat=mat;g.setze((x,y,z)=>[x,y,z]);g.punkt=(x,s,h=.01)=>{const q=vorn(x,s);return[q[0],q[1],q[2]+h]};return g}
// Verformungen
// gehalten an zwei Schulterpunkten: Mitte sackt, unten schwingt. o: {w: Schwung x, wz: Schwung z, sack}
export const gehalten=({w=0,wz=0,sack=.03,eng=1,t=0,flatter=.006}={})=>(x,y,z)=>{const v=clamp(-y/LG),q=x/SW;let X=x*lerp(1,eng,v),Y=y-sack*(1-min(1,q*q))*(1-.4*v),Z=z;X+=w*v*v;Z+=wz*v*v+flatter*v*sin(t*7+x*14+y*5);Y+=(abs(w)+abs(wz))*.25*v*v;return[X,Y,Z]};
// Boden bei y0 (in Mantelkoordinaten): was tiefer hängt, legt sich in Falten auf. gx,gz = größte Ausdehnung
export const aufBoden=(fn,y0,gx=.24,gz=.15)=>(x,y,z,i)=>{const q=fn(x,y,z,i);if(q[1]<y0+.05){const d=y0+.05-q[1],k=1-exp(-d*9);q[2]+=.10*sin(d*17+x*5)*k*.8;q[0]+=.03*sin(d*23+z*20)*k;q[1]=y0+.05*exp(-d*14)+.012*k*(1+sin(d*21+x*13));const l=stufe(.0,.08,d);q[0]=lerp(q[0],gx*Math.tanh(q[0]/gx),l);q[2]=lerp(q[2],gz*Math.tanh(q[2]/gz),l)}return q};
// Auf dem Tisch: oben Kragen, Revers und Knöpfe, vorn und hinten umgeschlagen, ein Ärmel quer darüber, einer daneben. Ursprung = Tischfläche unter der Mitte. luft 0..1: wird getragen, Ränder hängen
const L1=.40,RF=.030,H3=.104,H2=.060,H1=.018;
const wulst=(X,Z,saat)=>.013*rau(X*8+saat,Z*7,3)+.008*(1-abs(rau(X*15+Z*6,Z*9+saat,4))*2)+.004*rau(X*31,Z*27+saat,5);
export const liegt=({luft=0,druck=0,t=0,saat=1}={})=>{const B=basis();
  const flaeche=(X,Z)=>{const r=abs(X)/.262,e=lerp(H3,.022,Math.pow(clamp(r),3.2))+wulst(X,Z,saat)*.9;return e*(1-.55*Math.pow(clamp((Z-.165)/.07),2))};
  return (x,y,z,i)=>{const h=B.h[i],T0=B.t[i];let X,Y,Z;
  if(T0){const v=B.v[i],a=B.a[i],r=B.r[i],re=T0>0,kn=stufe(.40,.62,v);let c,d;
    if(re){c=[lerp(.185,.035,v)-.02*kn,0,-.135+.30*v-.035*sin(v*PI)];d=[-.42,0,.90]}else{c=[-.205-.085*sin(v*PI*.62),0,-.130+.40*v];d=[.06,0,-1]}
    // Querrichtung flach, Dicke gering
    const q=re?[.88,0,.47]:[1,0,.12],fl=.34;X=c[0]+q[0]*cos(a)*r*.98;Z=c[2]+q[2]*cos(a)*r*.98;const u=re?flaeche(c[0]+q[0]*cos(a)*r*.7,min(.17,Z)):.006+.5*max(0,flaeche(X,Z)-.02)*(X>-.25?1:0)*(v<.35?1:.6);Y=u+.010*(re?1:0)+r*fl*(1+sin(a))*.92+.004*sin(v*24+a);if(v<.12)Y=lerp(H3*.62,Y,v/.12)}
  else{const s=-y+.045,d=z*.24-h*.24+h*1.25;let n=1,Y0;const b1=L1,b2=b1+PI*RF*.9,b3=b2+L1-.02,b4=b3+PI*.024;
  if(s<b1){Z=-.20+s;Y0=H3}else if(s<b2){const a=(s-b1)/(b2-b1)*PI;Z=-.20+L1+RF*sin(a);Y0=lerp(H3,H2,(1-cos(a))/2);n=cos(a)}else if(s<b3){Z=-.20+L1-(s-b2);Y0=H2;n=-1}else if(s<b4){const a=(s-b3)/(b4-b3)*PI;Z=-.18-.02*sin(a);Y0=lerp(H2,H1,(1-cos(a))/2);n=-cos(a)}else{Z=-.18+(s-b4);Y0=H1;n=1}
    X=x*.93;Z+=d*sqrt(max(0,1-n*n))*.8;const r=clamp(abs(X)/.262),k=Y0/H3;Y=lerp(Y0,max(.012+.30*(Y0-.02)*.6,.012),Math.pow(r,3.2))+wulst(X,Z,saat)*.9*k+d*n;if(s<b1)Y*=1-.0*r}
  if(luft>0){Y-=luft*(.75*X*X+.9*Math.pow(max(0,abs(Z)-.05),2)*2);Y+=luft*.012*sin(t*22+X*20)}Y*=1-.30*druck;X*=1+.07*druck;Z*=1+.05*druck;if(luft<.5)Y=max(.003,Y);return[X,Y,Z]}};
// Auflage: H(x,z) = Höhe der Unterlage in Mantelkoordinaten; was tiefer hängt, legt sich in Richtung dir darauf
export const aufFlaeche=(fn,H,dir=[1,0],k=.82)=>(x,y,z,i)=>{const q=fn(x,y,z,i),h=H(q[0],q[2]);if(q[1]<h+.02){const d=h+.02-q[1],e=d-.05*(1-exp(-d/.05));q[0]+=dir[0]*e*k;q[2]+=dir[1]*e*k+z*.1;const h2=H(q[0],q[2]);q[1]=h2+.006+.012*(1+sin(d*17+x*5))*(1-exp(-d*20))+max(0,z+.06)*.12}return q};
export {LG,SW};
// Kleiderbügel mit Haken: Ursprung = Halsansatz des Mantels
export function buegel(b,eltern,farbe='#8a5a36'){const g=new T.Group();eltern.add(g);const h=b.mat(farbe,{rau:.4,lack:.3}),c=b.mat('#c9ccd0',{metall:1,rau:.25});b.rohr([V(-.165,-.082,-.004),V(-.09,-.040,-.004),V(0,-.012,-.006),V(.09,-.040,-.004),V(.165,-.082,-.004)],.0095,h,{seg:30,eltern:g});const P=[V(0,-.004,-.006),V(0,.055,-.006)];for(let i=0;i<=12;i++){const a=-PI/2+i/12*PI*1.35;P.push(V(cos(a)*.022+.0,.079+sin(a)*.022,-.006))}b.rohr(P,.0024,c,{seg:40,eltern:g});g.haken=.101;return g}
// ---------- Schal: Band aus Mittellinie P(s), Querrichtung Q(s), s 0..1. setze(fn): fn(s) -> {p,q,n?,b,f} (Ort, Quer (Einheit), Breite, Faltentiefe)
export function schal(b,o={}){const N=o.n||120,M=18,FR=30,NF=5,g=new T.Group();(o.eltern||b.s).add(g);const G=new T.BufferGeometry(),nv=(N+1)*(M+1),P=new Float32Array(nv*3),U=new Float32Array(nv*2),I=[],L=o.l||1.7;
  for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){const k=j*(M+1)+i;U[k*2]=i/M*2.4;U[k*2+1]=j/N*L*8}for(let j=0;j<N;j++)for(let i=0;i<M;i++){const A=j*(M+1)+i;I.push(A,A+M+1,A+1,A+1,A+M+1,A+M+2)}G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('uv',new T.BufferAttribute(U,2));G.setIndex(I);const mat=o.mat||schalMat(o.farbe||'#f2c012'),m=new T.Mesh(G,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
  // Fransen: schmale Bänder an beiden Enden
  const F=new T.BufferGeometry(),nf=2*FR*(NF+1)*2,FP=new Float32Array(nf*3),FI=[];for(let e=0;e<2;e++)for(let i=0;i<FR;i++)for(let k=0;k<NF;k++){const A=((e*FR+i)*(NF+1)+k)*2;FI.push(A,A+2,A+1,A+1,A+2,A+3)}F.setAttribute('position',new T.BufferAttribute(FP,3));F.setIndex(FI);const fm=new T.Mesh(F,new T.MeshStandardMaterial({color:o.farbe||'#f2c012',roughness:.8,side:T.DoubleSide}));fm.castShadow=fm.receiveShadow=true;fm.frustumCulled=false;g.add(fm);
  // Etikett
  if(o.etikett!==false){}
  g.setze=(fn,{t=0,franse=.055}={})=>{const S=[];for(let j=0;j<=N;j++)S.push(fn(j/N));const tan=j=>S[min(N,j+1)].p.clone().sub(S[max(0,j-1)].p).normalize();for(let j=0;j<=N;j++){const c=S[j],q=c.q.clone(),ta=tan(j);const n=c.n?c.n.clone():q.clone().cross(ta).normalize();c.N=n;const f=c.f??.012,w=c.b;for(let i=0;i<=M;i++){const u=i/M-.5,k=(j*(M+1)+i)*3,h=f*(sin(u*PI*(c.k??5)+j*.05+(c.ph||0))+.35*sin(u*PI*11+j*.11))+(c.wo?c.wo(u):0);P[k]=c.p.x+q.x*u*w+n.x*h;P[k+1]=c.p.y+q.y*u*w+n.y*h;P[k+2]=c.p.z+q.z*u*w+n.z*h}}
    G.attributes.position.needsUpdate=true;G.computeVertexNormals();
    for(let e=0;e<2;e++){const j=e?N:0,c=S[j],r=tan(j).multiplyScalar(e?1:-1);for(let i=0;i<FR;i++){const u=(i+.5)/FR-.5,fi=clamp((u+.5)*M,0,M-.001),i0=floor(fi),fr=fi-i0,A=(j*(M+1)+i0)*3,D=A+3,o0=V(lerp(P[A],P[D],fr),lerp(P[A+1],P[D+1],fr),lerp(P[A+2],P[D+2],fr)),l=franse*(.88+.24*zufall(i,e+3)),dir=c.fd?c.fd.clone():r.clone();for(let k=0;k<=NF;k++){const v=k/NF,a=((e*FR+i)*(NF+1)+k)*6;const p=o0.clone().addScaledVector(dir,l*v).addScaledVector(c.q,.006*(zufall(i,e+5)-.5)*v*2+.002*sin(t*5+i)*v).addScaledVector(c.N,.004*(zufall(i,e+6)-.5)*v);if(c.boden!==undefined)p.y=max(p.y,c.boden+.003);const h=.0032*(1-.35*v);for(const [z,s] of [[0,-1],[3,1]]){FP[a+z]=p.x+c.q.x*h*s;FP[a+z+1]=p.y+c.q.y*h*s;FP[a+z+2]=p.z+c.q.z*h*s}}}}F.attributes.position.needsUpdate=true;F.computeVertexNormals()};
  g.mat=mat;return g}
// Band entlang von Stützpunkten: [Ort, Quer, Breite, Faltentiefe, Faltenzahl]
export const bahn=(K,o={})=>{const c=new T.CatmullRomCurve3(K.map(k=>k[0]),false,'centripetal'),n=K.length-1,c2=new T.CatmullRomCurve3(K.map(k=>k[1]),false,'uniform');return s=>{const u=clamp(s)*n,i=min(n-1,floor(u)),f=u-i,A=K[i],B=K[i+1],e=1e-3,p=c.getPoint(clamp(s)),t=c.getPoint(min(1,s+e)).sub(c.getPoint(max(0,s-e))).normalize(),q=c2.getPoint(clamp(s));q.addScaledVector(t,-q.dot(t)).normalize();return{p,q,b:lerp(A[2],B[2],f),f:lerp(A[3]??.012,B[3]??.012,f),k:A[4]??4,...o}}};
// um den Hals gewickelt, in der Ruhelage der Figur; schwung hebt die Enden. m: Figur
export const amHals=(m,{t=0,schwung=[0,0,0],aus=0,l=1}={})=>{const M=m.k.brust.matrixWorld,r=m._r('brust'),W=(x,y,z)=>V(x-r.x,y-r.y,z-r.z).applyMatrix4(M),q0=new T.Quaternion().setFromRotationMatrix(M),D=(x,y,z)=>V(x,y,z).applyQuaternion(q0).normalize(),[sx,sy,sz]=schwung,w=(k,ph)=>.010*sin(t*3.1+ph)*k;
  const e=(x,y,z,k,s)=>W(x+s*aus*k*k*.30+sx*k*k,1.42-(1.42-y)*l+sy*k*k+aus*k*k*.24,z+sz*k*k+w(k,s)+aus*k*.10);
  const K=[[e(-.075,1.00,.235,1,-1),D(1,0,.05),.150,.010],[e(-.078,1.14,.232,.66,-1),D(1,0,0),.145,.011],[e(-.080,1.28,.222,.33,-1),D(1,0,0),.125,.012],[W(-.074,1.405,.205),D(.85,-.4,.1),.064,.008,3]];
  const R=[[-.02,0],[.35,.0],[1.05,.004],[1.85,.010],[2.65,.012],[3.45,.012],[4.25,.010],[5.05,.008],[5.75,.010],[6.25,.018]];for(const [a,d] of R)K.push(((bw,tf)=>[W(sin(a)*(.100+d),1.492-.026*cos(a)+(a>5?-.008:0),(cos(a)>0?.138:.094)*cos(a)+cos(a)*d),D(.55*sin(a),-1,.60*cos(a)),bw,tf,4])(...(a<.2||a>6?[.058,.006]:a<.6||a>5.5?[.082,.008]:[.098,.010])));
  K.push([W(.056,1.395,.222),D(-.85,-.45,.1),.066,.008,3],[e(.070,1.27,.240,.33,1),D(-1,0,0),.125,.012],[e(.074,1.12,.252,.66,1),D(-1,0,0),.145,.011],[e(.072,.96,.250,1,1),D(-1,0,-.05),.150,.010]);return bahn(K)};
// ordentlich gefaltet auf dem Tisch: drei Lagen, Fransen vorn. Mitte M (Tischfläche), Breite w, Länge l, Drehung
export const gelegt=(M,{w=.20,l=.30,rot=0,druck=0,saat=1}={})=>{const X=V(cos(rot),0,-sin(rot)),Z=V(sin(rot),0,cos(rot)),r=[.017,.013,.013];const len=[l,l*.94,l*.90,l*.86],W=PI*.012,ges=len.reduce((a,c)=>a+c,0)+3*W;
  return s=>{let d=s*ges,y,z,k=0;for(;;){if(d<len[k]||k===3){const u=min(d,len[k])/len[k];z=(k%2?1:-1)*(u-.5)*len[k]*-1;z=(k%2===0?(.5-u):(u-.5))*len[k];y=.010+k*.0225;break}d-=len[k];if(d<W){const a=d/W*PI;z=(k%2===0?-1:1)*(len[k]/2+.010*sin(a));y=.010+k*.0225+.0225*(1-cos(a))/2;break}d-=W;k++}
    const X2=X.clone();const p=M.clone().addScaledVector(Z,z).addScaledVector(X,.004*sin(s*19+saat)+.006*(k-1));p.y+=y*(1-.18*druck)+.0035*sin(z*21+k*2+saat);const c={p,q:X2,b:w*(1-.03*k)*(1+.05*druck),f:.0022,k:3,n:V(0,1,0),boden:M.y};return c}};
// ---------- Preisschild mit Faden. Loch oben; setze(Aufhängepunkt, Richtung nach unten, Drehung um die Hängeachse)
export function schild(b,text,{b:w=.115,h=.075,farbe='#fbf7ec',faden=.045,eltern}={}){const g=new T.Group(),k=new T.Group();(eltern||b.s).add(g);g.add(k);const tx=malTex('schild68'+text+farbe,512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle=farbe;c.fillRect(0,0,W,H);c.strokeStyle='#b8321f';c.lineWidth=H*.045;c.strokeRect(H*.07,H*.07,W-H*.14,H*.86);c.fillStyle='#1c1512';let f=H*.66;c.font=`900 ${f}px Montserrat`;const z=c.measureText(text).width;if(z>W*.80)f*=W*.80/z;c.font=`900 ${f}px Montserrat`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H*.555);c.fillStyle='#5a4a3c';c.beginPath();c.arc(W/2,H*.085,H*.035,0,7);c.fill()});
  const m=new T.MeshStandardMaterial({map:tx,roughness:.8,side:T.FrontSide}),m2=new T.MeshStandardMaterial({color:'#e9e1cf',roughness:.85});const A=new T.Mesh(new T.PlaneGeometry(w,h),m),R=new T.Mesh(new T.BoxGeometry(w,h,.0012),m2);A.position.set(0,-h/2+.006,.0009);R.position.set(0,-h/2+.006,0);R.castShadow=true;k.add(R,A);k.position.y=-faden;const f=new T.Mesh(new T.CylinderGeometry(.0009,.0009,1,6).translate(0,-.5,0),new T.MeshStandardMaterial({color:'#d9c9a8',roughness:.9}));f.scale.y=faden;g.add(f);g.k=k;g.setze=(p,ab=V(0,-1,0),dreh=0,nei=0)=>{g.position.copy(p);g.quaternion.setFromUnitVectors(V(0,-1,0),ab.clone().normalize());k.rotation.set(nei,dreh,0)};return g}
