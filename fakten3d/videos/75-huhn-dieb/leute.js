// Figuren des Films: Dieb, Polizistin, Friseurin, Kundin, Schaumkunde, Dame, Forscherin, Zeugen, Leinwandmann. Dazu Brille, Umhang, Folien, Schaumbart, Schürze, Ausdrücke
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE} from '/engine/haare.js';import {BRILLEN} from '/engine/zubehoer.js';
import {shirtMarke} from '../../engine/marke.js';import {schuerze} from './schuerze.js';import {foliengeo,FOLIE,PETROL} from './dinge.js';import {haut} from './spiel.js';
export {Mensch};
const PI=Math.PI,{sin,cos,abs,exp,sqrt}=Math,KI=n=>KNOCHEN.findIndex(k=>k.name===n),G=registriereGesicht;
G('Dieb75',{'eyes/eye-scale':.05,'head/head-oval':.52,'head/head-rectangular':.12,'head/head-scale-horiz':-.10,'nose/nose-scale-horiz':-.30,'nose/nose-scale-vert':.16,'nose/nose-point':.16,'nose/nose-greek':.20,'mouth/mouth-scale-horiz':.26,'mouth/mouth-angles':.28,'mouth/mouth-laugh-lines':.10,'cheek/cheek-bones':.50,'cheek/cheek-volume':-.10,'chin/chin-prominent':.16,'chin/chin-width':-.10,'eyebrows/eyebrows-angle':.24});
G('Poli75',{'eyes/eye-scale':.18,'head/head-oval':.62,'nose/nose-greek':.16,'nose/nose-scale-vert':.02,'nose/nose-point':.12,'nose/nose-scale-horiz':-.20,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.18,'mouth/mouth-lowerlip-volume':.26,'mouth/mouth-upperlip-volume':.14,'cheek/cheek-bones':.62,'chin/chin-prominent':.10,'chin/chin-width':-.20,'eyebrows/eyebrows-angle':.34});
G('Fris75',{'eyes/eye-scale':.16,'head/head-round':.42,'head/head-invertedtriangular':.18,'nose/nose-scale-vert':-.24,'nose/nose-point':.34,'nose/nose-curve':.34,'nose/nose-scale-horiz':-.14,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'mouth/mouth-lowerlip-volume':.20,'cheek/cheek-volume':.16,'cheek/cheek-bones':.40,'chin/chin-width':-.24,'eyebrows/eyebrows-angle':.20});
G('Kund75',{'eyes/eye-scale':.08,'head/head-round':.70,'head/head-fat':.36,'nose/nose-scale-horiz':.30,'nose/nose-volume':.22,'nose/nose-scale-vert':-.04,'mouth/mouth-scale-horiz':.26,'mouth/mouth-lowerlip-volume':.42,'mouth/mouth-upperlip-volume':.34,'mouth/mouth-laugh-lines':.24,'mouth/mouth-angles':.16,'cheek/cheek-volume':.52,'cheek/cheek-bones':.44,'eyebrows/eyebrows-angle':.18});
G('Schaum75',{'eyes/eye-scale':.22,'head/head-oval':.42,'nose/nose-scale-horiz':.18,'nose/nose-volume':.12,'mouth/mouth-scale-horiz':.16,'mouth/mouth-lowerlip-volume':.32,'mouth/mouth-upperlip-volume':.24,'cheek/cheek-bones':.42,'chin/chin-width':-.04,'ears/ear-wing':.24,'eyebrows/eyebrows-angle':.14});
G('Dame75',{'head/head-oval':.40,'nose/nose-scale-vert':.16,'nose/nose-scale-horiz':-.10,'mouth/mouth-scale-horiz':.10,'mouth/mouth-laugh-lines':.40,'cheek/cheek-bones':.44,'chin/chin-width':-.14});
G('Forsch75',{'eyes/eye-scale':.06,'head/head-oval':.50,'nose/nose-scale-horiz':-.16,'nose/nose-greek':.18,'mouth/mouth-scale-horiz':.12,'mouth/mouth-angles':.24,'cheek/cheek-bones':.54,'chin/chin-width':-.12});
G('ZBlau75',{'eyes/eye-scale':.12,'head/head-square':.22,'head/head-oval':.20,'nose/nose-scale-vert':.10,'nose/nose-scale-horiz':.10,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.12,'cheek/cheek-bones':.34,'chin/chin-width':.10});
G('ZRot75',{'eyes/eye-scale':.14,'head/head-round':.36,'nose/nose-point':.22,'nose/nose-scale-horiz':-.12,'mouth/mouth-scale-horiz':.14,'mouth/mouth-lowerlip-volume':.24,'cheek/cheek-volume':.20,'chin/chin-width':-.20});
G('ZGelb75',{'eyes/eye-scale':.10,'head/head-oval':.44,'nose/nose-scale-horiz':.20,'mouth/mouth-scale-horiz':.18,'mouth/mouth-lowerlip-volume':.32,'mouth/mouth-upperlip-volume':.24,'cheek/cheek-bones':.44,'chin/chin-width':.04});
// ---------- große runde Brille
const kreis=(rx,ry)=>a=>[cos(a)*rx,sin(a)*ry];
BRILLEN.rund75??={form:kreis(.0248,.0242),stark:.0036,tief:.0046,farbe:'#d3141c'};
// ---------- langer Flechtzopf über die linke Schulter
if(!STILE.zopf75){const F=STILE.flechtzopf;STILE.zopf75={...F,haarlaenge:1}}
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const neu=(b,g,o)=>{const m=new Mensch({...g,...o});b.add(m);m.traverse(q=>{const k=q.isMesh&&/schuh|stiefel/.test(q.name)&&q.material.userData?.kleid;if(k)k.uA.value.forEach((v,i)=>{if(i<3){v.z=.62;v.w*=.25}})});return m};
export const GRUEN='#143324',GELB='#f2b81c',NAVY='#22304f';
// ---------- Schaukelnde Ohrringe
function ohrringe(m,farbe){const R=m.gesicht.geometry.attributes.ruhe.array,A=m.form.fein,n=R.length/3,k=m._r('kopf'),mat=new T.MeshPhysicalMaterial({color:farbe,roughness:.24,clearcoat:.8});
  m.ringe=[1,-1].map(s=>{let bv=0,bd=1e9;for(let v=0;v<n;v++){if(R[v*3]*s<.62)continue;const d=(R[v*3+1]-6.86)**2*3+(R[v*3+2]+.02)**2*.6-.35*R[v*3]*s;if(d<bd){bd=d;bv=v}}const g=new T.Group();g.position.set(A[bv*3]-k.x+s*.003,A[bv*3+1]-k.y,A[bv*3+2]-k.z);const k1=new T.Mesh(new T.SphereGeometry(.006,20,14),mat),r=new T.Group(),t=new T.Mesh(new T.SphereGeometry(.0145,28,20),mat);t.scale.set(.34,1.15,1);t.position.y=-.026;r.add(t);r.rotation.y=.5*s;g.add(k1,r);g.traverse(o=>{o.castShadow=true});m.k.kopf.add(g);g.r=r;return g})}
export const schaukel=(m,t,a=.1)=>m.ringe?.forEach((g,i)=>{g.r.rotation.x=a*sin(t*7+i);g.r.rotation.z=a*.6*sin(t*5.3+i*2)});
// ---------- Kopfhautpunkt in Richtung d (Kopfkoordinaten)
const kopfPkt=(m)=>{const A=m.form.fein,k=m._r('kopf'),R=m.gesicht.geometry.attributes.ruhe.array,L=[];for(let v=0;v<R.length/3;v++){const q=[A[v*3]-k.x,A[v*3+1]-k.y,A[v*3+2]-k.z];if(q[1]>-.04&&abs(R[v*3])<.80)L.push(q)}return(c,d)=>{let b=null,bd=-1;for(const q of L){const x=q[0]-c.x,y=q[1]-c.y,z=q[2]-c.z,l=Math.hypot(x,y,z),e=(x*d.x+y*d.y+z*d.z)/l;if(e>bd){bd=e;b=q}}return V(...b)}};
const C0=V(0,.055,-.012);
// ---------- Folien im ganzen Haar. m.folie(t,wild) wackelt, m.folieAus = Nummern der fehlenden
export function folien(m){const p=kopfPkt(m),ge=[1,2,3].map(foliengeo),mt=FOLIE(),L=[],g=new T.Group();m.k.kopf.add(g);
  const reihen=[[.10,2,0],[.36,7,.3],[.62,10,0],[.88,12,.25],[1.14,13,0],[1.42,12,.3]];let n=0;for(const [th,z,o] of reihen)for(let i=0;i<z;i++){const a=(i+o)/z*2*PI,vor=cos(a);if(th>.8&&vor>.62)continue;if(th>1.1&&vor>.30)continue;if(th>1.3&&vor>.0)continue;const d=V(sin(th)*sin(a),cos(th),sin(th)*cos(a)),q=p(C0,d);const out=q.clone().sub(C0).normalize();const f=new T.Mesh(ge[n%3],mt);f.castShadow=f.receiveShadow=true;
    // hängt vom Ansatz nach außen und unten
    const ho=V(out.x,0,out.z);if(ho.length()<.05)ho.set(.2,0,.3);ho.normalize();const ab=ho.clone().multiplyScalar(lerp(1.0,.42,th/1.45)).add(V(0,lerp(-.10,-1.0,th/1.45)-.10*zufall(n,3),0)).normalize();const y=ab.clone().negate(),z1=out.clone().addScaledVector(y,-out.dot(y)).normalize(),x=y.clone().cross(z1);const piv=new T.Group();piv.position.copy(q).addScaledVector(out,.006);piv.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z1));piv.add(f);const s=.92+.22*zufall(n,5);f.scale.set(s,s,1);g.add(piv);L.push({f,p:piv,n});n++}
  m.folien=L;m.folie=(t,w=.05,aus=[])=>{for(const e of L){e.f.rotation.x=w*sin(t*19+e.n*1.7)-w*.4;e.f.rotation.z=w*.5*sin(t*23+e.n*2.3);e.f.visible=!aus.includes(e.n)}};m.folie(0);return m}
// ---------- Lockenwickler
function wickler(m){const p=kopfPkt(m),g=new T.Group();m.k.kopf.add(g);const ha=new T.MeshPhysicalMaterial({color:'#c9c8c6',roughness:.55,sheen:.6,sheenColor:new T.Color('#fff')}),st=['#e58aa6','#7fb6c9'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.5})),ge=new T.CylinderGeometry(.0165,.0165,.052,22,1),P=ge.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i))}
  const re=[[.12,1],[.50,6],[.88,9],[1.24,10]];let n=0;for(const [th,z] of re)for(let i=0;i<z;i++){const a=(i+(n%2)*.0+.5*(z%2))/z*2*PI;if(th>1.2&&cos(a)>.55)continue;const d=V(sin(th)*sin(a),cos(th),sin(th)*cos(a)),q=p(C0,d),o=q.clone().sub(C0).normalize();const quer=V(0,1,0).cross(o);if(quer.length()<.2)quer.set(1,0,0);quer.normalize();const w=new T.Group();w.position.copy(q).addScaledVector(o,.014);w.quaternion.setFromUnitVectors(V(0,1,0),quer);const c=new T.Mesh(ge,ha);c.castShadow=c.receiveShadow=true;w.add(c);for(const s of [-1,1]){const r=new T.Mesh(new T.TorusGeometry(.0135,.0035,8,20),st[n%2]);r.rotation.x=PI/2;r.position.y=s*.027;w.add(r)}g.add(w);n++}return m}
// ---------- Rasierschaum als Vollbart: eigene Haut über Kinn und Wangen. setze({loch, rutsch}) 0..1
const H3=(x,y,z)=>{const h=(a,b,c)=>{const v=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const l=lerp;return l(l(l(h(X,Y,Z),h(X+1,Y,Z),u),l(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),l(l(h(X,Y,Z+1),h(X+1,Y,Z+1),u),l(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)};
export const LOCH=[.20,6.10];
export function schaumbart(m){const ge=m.gesicht.geometry,R=ge.attributes.ruhe.array,A=m.form.fein,k=m._r('kopf'),n=R.length/3,ix=ge.index.array,w=new Float32Array(n),nor=new Float32Array(n*3);
  for(let i=0;i<ix.length;i+=3){const [a,b,c]=[ix[i],ix[i+1],ix[i+2]],p=q=>V(A[q*3],A[q*3+1],A[q*3+2]),u=p(b).sub(p(a)).cross(p(c).sub(p(a)));for(const q of [a,b,c]){nor[q*3]+=u.x;nor[q*3+1]+=u.y;nor[q*3+2]+=u.z}}
  for(let v=0;v<n;v++){const x=abs(R[v*3]),y=R[v*3+1],z=R[v*3+2];
    let q=stufe(5.62,5.80,y)*stufe(-.02,.22,z)*stufe(lerp(6.42,7.02,stufe(.30,.62,x))+.05,lerp(6.42,7.02,stufe(.30,.62,x))-.09,y);
    // Oberlippe
    const ob=stufe(6.74,6.79,y)*stufe(6.98,6.92,y)*stufe(.44,.36,x)*(z>.6?1:0);q=Math.max(q,ob*.8);
    // Mund frei
    const mu=Math.hypot(x/.34,(y-6.63)/.115);q*=stufe(1.0,1.45,mu)*(1)+(ob>0?.0:0);if(ob>.1)q=Math.max(q,ob*.75);if(x>.72)q*=stufe(.80,.72,x);w[v]=clamp(q)}
  const id=new Int32Array(n).fill(-1),L=[],I=[];const nimm=v=>{if(id[v]<0){id[v]=L.length;L.push(v)}return id[v]};for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if(Math.max(w[a],w[b],w[c])<.03)continue;const d=Math.max(V(A[a*3]-A[b*3],A[a*3+1]-A[b*3+1],A[a*3+2]-A[b*3+2]).length());if(d>.03)continue;I.push(nimm(a),nimm(b),nimm(c))}
  // doppelte Punkte an Nähten zusammenlegen: Normale mitteln
  const key=v=>`${A[v*3].toFixed(5)},${A[v*3+1].toFixed(5)},${A[v*3+2].toFixed(5)}`,Mp=new Map();for(const v of L){const s=Mp.get(key(v))||V();s.add(V(nor[v*3],nor[v*3+1],nor[v*3+2]));Mp.set(key(v),s)}
  const g=new T.BufferGeometry(),P=new Float32Array(L.length*3);g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);const mat=new T.MeshPhysicalMaterial({color:'#f7f7f4',roughness:.62,sheen:.4,sheenColor:new T.Color('#fff'),side:T.DoubleSide});const q=new T.Mesh(g,mat);q.castShadow=q.receiveShadow=true;m.k.kopf.add(q);
  const N=L.map(v=>Mp.get(key(v)).clone().normalize());m.schaum=q;m.schaumMat=mat;
  m.bart=({loch=0,weg=0}={})=>{for(let i=0;i<L.length;i++){const v=L[i],x=A[v*3],y=A[v*3+1],z=A[v*3+2],r=[R[v*3],R[v*3+1]];let h=w[v];const d=Math.hypot(r[0]-LOCH[0],r[1]-LOCH[1]);h*=1-loch*stufe(.17,.11,d);
      // rutscht ab: von oben nach unten verschwindet die Dicke
      h*=1-stufe(0,.25,weg*1.35-(r[1]-5.6)/1.5*-.0-(1-(r[1]-5.6)/1.5)*.35);const b=.55*H3(x*95,y*95,z*95)+.35*H3(x*210,y*210,z*210)+.35;const o=h>.02?h*.026*b+.0004:-.0022;P[i*3]=x-k.x+N[i].x*o;P[i*3+1]=y-k.y+N[i].y*o-.010*h;P[i*3+2]=z-k.z+N[i].z*o}g.attributes.position.needsUpdate=true;g.computeVertexNormals()};m.bart();return m}
// ---------- Salonumhang: fällt je Bild neu über Schultern, Arme und Knie. Nach der Pose rufen: m.umhang(o)
// o.saum = Höhe des Saums, o.arme = [l,r] Anteil des Unterarms, der unter dem Stoff bleibt, o.rutsch = 0..1 gleitet nach vorn herab
export function umhang(b,m,{farbe=PETROL,saum=.60}={}){const NA=84,NV=44,P=new Float32Array((NA+1)*(NV+1)*3),U=[],I=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NA;i++)U.push(i/NA*3,j/NV*2);for(let j=0;j<NV;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;I.push(a,a+NA+1,a+1,a+1,a+NA+1,a+NA+2)}
  const g=new T.BufferGeometry(),at=new T.BufferAttribute(P,3);g.setAttribute('position',at);g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const mt=new T.MeshPhysicalMaterial({color:farbe,roughness:.52,sheen:.5,sheenRoughness:.4,sheenColor:new T.Color(farbe).lerp(new T.Color('#bfe6ea'),.45),side:T.DoubleSide});const s=new T.Mesh(g,mt);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;b.add(s);
  const kr=new T.Mesh(new T.TorusGeometry(.066,.0085,12,48),mt);kr.castShadow=true;b.add(kr);const w=k=>m.k[k].getWorldPosition(V()),f=m.scale.x,dick=1+.55*(m.o.gewicht||.3);
  const RP=[];{const seen=new Set(),sx=m._r('oa_l').x;m.traverse(q=>{if(!q.isSkinnedMesh||!/pullover|hemd|sakko|stoffhose|jeans/.test(q.name))return;const p=q.geometry.attributes.position;for(let i=0;i<p.count;i+=1){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(abs(x)>sx*1.02||y<m._r('huefte').y-.12)continue;const k=[x/.034,y/.034,z/.034].map(Math.round).join();if(seen.has(k))continue;seen.add(k);RP.push([q,i,V(x,y,z)])}})}
  m.stoff=s;m.umhang=(o={})=>{m.updateMatrixWorld(true);const sa=(o.saum??saum),hals=w('hals'),br=w('brust'),hu=w('huefte'),K=[];const Q=m.getWorldQuaternion(new T.Quaternion()),iq=Q.clone().invert(),lok=p=>p.clone().sub(m.position).applyQuaternion(iq);const H=lok(hals),ax=H.x,az=H.z-.012,yo=H.y+.035*f;
    const kap=(A,B,ra,rb,n)=>{for(let i=0;i<=n;i++){const u=i/n;K.push([lerp(A.x,B.x,u)-ax,lerp(A.y,B.y,u),lerp(A.z,B.z,u)-az,lerp(ra,rb,u)])}};const top=H.y-.030*f;
    for(const [q,i,p] of RP){const l=lok(q.applyBoneTransform(i,p.clone()));K.push([l.x-ax,Math.min(l.y,H.y+.0),l.z-az,.020])}
    const hb=lok(br),hh=lok(hu);if(!RP.length)kap(V(hb.x,hb.y-.02,hb.z+.02),V(hh.x,hh.y,hh.z+.01),.125*f*sqrt(dick),.135*f*dick,8);if(!RP.length)for(const x of [-1,1]){const y=hb.y-.10*f;kap(V(hb.x+x*.075*f,y,hb.z+.045*f),V(hh.x+x*.06*f,hh.y+.08,hh.z+.05*f),.085*f*sqrt(dick),.10*f*dick,6)}
    for(const [i,n] of ['l','r'].entries()){const A=lok(w('oa_'+n)),B=lok(w('ua_'+n)),C=lok(w('ha_'+n));kap(V(H.x,H.y-.005,H.z-.01),A,.060*f,.066*f,6);const teil=(o.arme?.[i]??.8);const E=B.clone().lerp(C,teil);if(teil>=1&&C.y<top){const HP=lok(m.handpunkt(n,.12,.0));kap(C,HP,.062,.070,6);kap(HP,lok(m.handpunkt(n,.17,.01)),.062,.052,2)}
      const kapA=(X,Y,ra,rb,n)=>{for(let q=0;q<=n;q++){const p=X.clone().lerp(Y,q/n);if(p.y>top+.05)break;K.push([p.x-ax,Math.min(p.y,top),p.z-az,lerp(ra,rb,q/n)])}};kapA(A,B,.078*f*sqrt(dick),.064*f*sqrt(dick),7);if(B.y<top+.05)kapA(B,E,(.058+(o.weit||0))*f,(.050+(o.weit||0))*f,8);
      if(o.sitz){const X=lok(w('os_'+n)),Y=lok(w('us_'+n)),Z=lok(w('fu_'+n));kap(X,Y,.112*f*sqrt(dick),.094*f,12);kap(Y,Y.clone().lerp(Z,.55),.092*f,.088*f,6)}}
    const R=new Float32Array((NA+1)*(NV+1));const Yv=v=>v<.42?lerp(yo,H.y-.13*f,Math.pow(v/.42,.85)):lerp(H.y-.13*f,sa,(v-.42)/.58);
    for(let j=0;j<=NV;j++){const y=Yv(j/NV);for(let i=0;i<=NA;i++){const a=i/NA*2*PI,dx=sin(a),dz=cos(a);let r=lerp(.064,.075,stufe(yo,H.y,y))*f;for(const c of K){const yy=y-c[1];let q=c[3]+.010;if(yy>=q)continue;if(yy>0)q=sqrt(q*q-yy*yy);const l=c[0]*dx+c[2]*dz,h=c[0]*dz-c[2]*dx;if(abs(h)>=q)continue;const e=l+sqrt(q*q-h*h);if(e>r)r=e}R[j*(NA+1)+i]=r}}
    // glätten, nie nach innen; dazu fällt der Stoff nach unten nicht wieder ein
    for(let j=1;j<=NV;j++)for(let i=0;i<=NA;i++){const k=j*(NA+1)+i;R[k]=Math.max(R[k],R[k-NA-1]*(j>16?.996:.985))}
    for(let z=0;z<5;z++){const S=R.slice();for(let j=2;j<=NV;j++)for(let i=0;i<=NA;i++){const l=S[j*(NA+1)+(i+NA-1)%NA],r=S[j*(NA+1)+(i+1)%NA],u=S[(j-1)*(NA+1)+i],d=S[Math.min(NV,j+1)*(NA+1)+i],c=S[j*(NA+1)+i];R[j*(NA+1)+i]=Math.max(c-.0015,(l+r+u+d+2*c)/6)}}
    const t=o.t||0,ru=o.rutsch||0;for(let j=0;j<=NV;j++){const v=j/NV,y0=Yv(v);for(let i=0;i<=NA;i++){const a=i/NA*2*PI,k=j*(NA+1)+i,fa=stufe(.30,1,v);let r=R[k]+fa*(.010*sin(a*11+2*sin(a*3)+.4)+.006*sin(a*23+1.3)+.003*sin(t*1.7+a*4))+.0025*sin(a*17+v*9)*stufe(.15,.4,v);let y=y0+.012*fa*sin(a*5+1);
      // gleitet an der Hülle des Körpers herab: neue Höhe, dort der passende Umfang, darum sticht nie etwas durch
      if(ru){y=Math.max(sa+.02*v,y-ru*1.05*(.86+.14*cos(a)));let q=0;while(q<NV&&Yv((q+1)/NV)>y)q++;const y1=Yv(q/NV),y2=Yv(Math.min(NV,q+1)/NV),u=clamp((y1-y)/Math.max(1e-4,y1-y2)),e=Math.max(R[q*(NA+1)+i],R[Math.min(NV,q+1)*(NA+1)+i]);r=Math.max(r,lerp(R[q*(NA+1)+i],e,Math.max(u,.7)))+.012+.012*sin(a*7+1)**2+.010*sin(v*14+a*2)**2*ru}
      const p=V(ax+sin(a)*r,y,az+cos(a)*r);
      p.applyQuaternion(Q).add(m.position);P[k*3]=p.x;P[k*3+1]=p.y;P[k*3+2]=p.z}}at.needsUpdate=true;g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=NV;j++){const a=j*(NA+1),c=a+NA,n=V(N.getX(a)+N.getX(c),N.getY(a)+N.getY(c),N.getZ(a)+N.getZ(c)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(c,n.x,n.y,n.z)}
    kr.position.copy(V(ax,yo-.002,az).applyQuaternion(Q).add(m.position));kr.quaternion.copy(Q).multiply(new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0)));kr.scale.set(f,f*1.0,f);kr.visible=!(ru>.02);return s};return m}
// Punkt auf dem Umhang vorn: x,y in Figurmaßen
export const stoffPunkt=(m,x,y,ab=0)=>{const P=m.stoff.geometry.attributes.position,Z=m._p(x,y,0),v=m._r_(0,0,1),l=m._r_(1,0,0);let b=9,q=null;for(let i=0;i<P.count;i++){const p=V(P.getX(i),P.getY(i),P.getZ(i)).sub(Z);if(p.dot(v)<.02)continue;const d=p.dot(l)**2+p.y*p.y;if(d<b){b=d;q=p}}return q.add(Z).addScaledVector(v,ab)};
// ---------- Einmalhandschuhe: die Hand färben
export function handschuhe(m){const mt=new T.Color('#7db9de');m.traverse(o=>{if(o!==m.teile.haut)return;const vor=o.material,mat=o.material=vor.clone();mat.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mat,q,r);q.vertexShader='varying vec3 vHs;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vHs=position;');const gr=(m._r('ha_l').x-.045).toFixed(4);q.fragmentShader='varying vec3 vHs;\n'+q.fragmentShader.replace('#include <lights_physical_fragment>',`if(abs(vHs.x)>${gr})diffuseColor.rgb=vec3(${mt.r.toFixed(3)},${mt.g.toFixed(3)},${mt.b.toFixed(3)});\n#include <lights_physical_fragment>`)};mat.customProgramCacheKey=()=>'hs75'+(vor.customProgramCacheKey?.call(vor)??'')});return m}
// ---------- Besetzung
export const dieb=(b,o={})=>neu(b,{gesicht:'Dieb75',alter:42,groesse:1.77,gewicht:.24,muskel:.42,haut:'#e8bb9c',herkunft:[1,0,0],haar:'scheitel',haarfarbe:'#b39a72',ansatz:{stirn:-.16,ecken:-.16},brauenfarbe:'#8f7850',brauen:7,auge:'#6d8aa3',bart:null,stoppel:0,brille:{form:'rund75',farbe:'#d3141c'},teile:[TT('halbschuh','#17171a'),TT('hemdzu','#b9a2d6',{rein:true}),TT('stoffhose','#3a3d44'),TT('sakko',GRUEN,{gewebe:'fleece'})]},o);
export const polizistin=(b,{gloves=false,...o}={})=>{const m=neu(b,{gesicht:'Poli75',frau:true,alter:41,groesse:1.80,gewicht:.36,muskel:.55,haut:'#9d745b',herkunft:[.7,.3,0],haar:'zopf75',haarfarbe:'#0f0c0c',brauenfarbe:'#17100e',brauen:5,auge:'#4a2a12',lippenfarbe:'#9a4a48',teile:[TT('halbschuh','#17181c'),TT('hemdzu','#22355f',{rein:true}),TT('stoffhose','#1a2440'),TT('guertel','#14151a')]},o);if(gloves)handschuhe(m);return m};
export const friseurin=(b,{zeichen=true,...o}={})=>{const m=neu(b,{gesicht:'Fris75',frau:true,alter:27,groesse:1.60,gewicht:.26,muskel:.42,haut:'#efc4ad',herkunft:[1,0,0],haar:'pixie',haarfarbe:'#f0a9bd',brauenfarbe:'#a8707c',brauen:8,auge:'#7d8a96',lippenfarbe:'#c9656d',teile:[TT('sneaker','#f1efe9'),TT('jeans','#ece9e2'),TT('pullover','#1b1b20',{gewebe:'jersey'})]},o);ohrringe(m,'#17b0ac');schuerze(b,m,{farbe:GELB,lang:.60,oben:1.31});if(zeichen){const [x,y]=m.ur[KI('oa_l')],f=y/1.44;shirtMarke(m,m.teile.schuerze,'die-psyche',{breite:.275,stil:'gemalt',farbe:'#2a1f4e',hoch:1.20*f-(y-.105*x/.19)})}return m};
export const kundin=(b,o={})=>{const m=neu(b,{gesicht:'Kund75',frau:true,alter:60,groesse:1.65,gewicht:.82,bauch:.30,haut:'#6a4330',herkunft:[0,0,1],haar:'pixie',haarfarbe:'#2a2220',brauenfarbe:'#231a16',brauen:7,auge:'#2c1a10',lippenfarbe:'#a13c30',teile:[TT('ballerinas','#5a2a34'),TT('stoffhose','#2c2b33'),TT('pullover','#1b7480',{gewebe:'jersey'})]},o);folien(m);umhang(b,m,{saum:.56});return m};
export const schaumkunde=(b,{schaum=true,...o}={})=>{const m=neu(b,{gesicht:'Schaum75',alter:25,groesse:1.78,gewicht:.26,muskel:.44,haut:'#5d3b29',herkunft:[0,0,1],haar:'kurz',haarfarbe:'#120e0d',brauenfarbe:'#120e0d',brauen:9,auge:'#2a180e',bart:null,teile:[TT('sneaker','#e9e6e0'),TT('jeans','#33425a'),TT('pullover','#1b7480',{gewebe:'jersey'})]},o);if(schaum)schaumbart(m);umhang(b,m,{saum:.40});return m};
export const dame=(b,o={})=>{const m=neu(b,{gesicht:'Dame75',frau:true,alter:72,groesse:1.62,gewicht:.40,haut:'#e9c4ae',herkunft:[1,0,0],haar:'dutttief',haarfarbe:'#cfcdca',brauenfarbe:'#b3aca4',auge:'#7d8a96',lippenfarbe:'#c07a78',teile:[TT('ballerinas','#7a6a70'),TT('stoffhose','#6b6470'),TT('pullover','#1b7480',{gewebe:'jersey'})]},o);wickler(m);umhang(b,m,{saum:.40});return m};
export const forscherin=(b,o={})=>neu(b,{gesicht:'Forsch75',frau:true,alter:50,groesse:1.68,gewicht:.36,haut:'#e6bd9f',herkunft:[1,0,0],haar:'dutttief',haarfarbe:'#b9a27c',brauenfarbe:'#8c7650',auge:'#6d8398',lippenfarbe:'#b5655c',teile:[TT('halbschuh','#4a3c32'),TT('stoffhose','#4b4f5a'),TT('pullover','#7e93ab',{gewebe:'strick'})]},o);
export const zeuge=(b,i,o={})=>neu(b,[{gesicht:'ZBlau75',alter:23,groesse:1.80,gewicht:.36,muskel:.5,haut:'#e2b08c',haar:'strubbel',haarfarbe:'#5a3b24',brauenfarbe:'#4a3020',auge:'#5a7c8a',teile:[TT('sneaker','#e9e6e0'),TT('jeans','#3a4560'),TT('hoodie','#2f63b8')]},{gesicht:'ZRot75',frau:true,alter:22,groesse:1.67,gewicht:.30,haut:'#d8a482',haar:'bob',haarfarbe:'#1d1614',brauenfarbe:'#1d1614',auge:'#4a2f1a',lippenfarbe:'#b5564f',teile:[TT('sneaker','#e9e6e0'),TT('jeans','#2a2f3e'),TT('pullover','#c23a30',{gewebe:'strick'})]},{gesicht:'ZGelb75',alter:24,groesse:1.76,gewicht:.34,muskel:.45,haut:'#6e462f',herkunft:[0,0,1],haar:'kurz',haarfarbe:'#120e0d',brauenfarbe:'#120e0d',auge:'#2a180e',teile:[TT('sneaker','#e9e6e0'),TT('jeans','#4a4e5a'),TT('tshirt','#eebb2c')]}][i],o);
export const grauer=(b,o={})=>neu(b,{gesicht:'MannG75',alter:36,groesse:1.78,gewicht:.36,muskel:.45,haut:'#dcae8e',haar:'kurz',haarfarbe:'#4a3a2c',brauenfarbe:'#4a3a2c',auge:'#5a4a38',bart:null,teile:[TT('halbschuh','#4a4a4e'),TT('stoffhose','#6d7076'),TT('pullover','#9a9da3',{gewebe:'jersey'})]},o);
G('MannG75',{'head/head-oval':.4,'mouth/mouth-scale-horiz':.12,'nose/nose-scale-vert':.06});
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'75',{r,rot:.05,blinz:.6,unruhe:.25,...o});
R('spott',{mouthSmile:.72,mouthSmileLeft:.22,cheekSquint:.26,eyeSquint:.10,browOuterUp:.30,browOuterUpLeft:.20,mouthPress:.05},{rot:.06,blinz:.4});
R('grinst',{mouthSmile:.92,jawOpen:.10,mouthUpperUp:.26,cheekSquint:.38,eyeSquint:.10,browOuterUp:.42,browInnerUp:.12},{rot:.06,blinz:.4});
R('baff',{browInnerUp:.65,browOuterUp:.90,eyeWide:.50,jawOpen:.34,mouthFunnel:.10},{blinz:.1});
R('huch',{browInnerUp:.70,browOuterUp:.80,eyeWide:.46,jawOpen:.34,mouthFunnel:.55,mouthPucker:.15},{blinz:.1});
R('strahlt',{mouthSmile:.95,jawOpen:.14,cheekSquint:.44,eyeSquint:.10,browInnerUp:.30,browOuterUp:.50,mouthUpperUp:.28},{rot:.12});
R('jubel',{mouthSmile:.95,jawOpen:.36,cheekSquint:.50,browInnerUp:.42,browOuterUp:.62,mouthUpperUp:.32},{rot:.14,blinz:.3});
R('gespannt',{mouthSmile:.50,browOuterUp:.78,browInnerUp:.36,eyeWide:.28,jawOpen:.05,cheekSquint:.15},{blinz:.3});
R('eifer',{mouthSmile:.45,browOuterUp:.60,browInnerUp:.30,eyeWide:.30,jawOpen:.10},{blinz:.3});
R('stutzt',{browOuterUpRight:.80,browInnerUp:.15,browDownLeft:.45,mouthPress:.25,mouthLeft:.18,eyeSquint:.12},{blinz:.3,unruhe:.05});
R('leer',{browInnerUp:.35,browOuterUp:.30,eyeWide:.12,jawOpen:.04},{blinz:1.2});
R('ratlos',{browInnerUp:.75,browOuterUp:.20,mouthFrown:.30,mouthStretch:.18,mouthLeft:.14},{blinz:.8});
R('sicher',{browDown:.18,browOuterUp:.35,mouthSmile:.35,mouthPress:.15,jawOpen:.05},{blinz:.4});
R('trotzig',{browDown:.45,browOuterUpLeft:.35,mouthFrown:.35,mouthPucker:.18,noseSneer:.15},{blinz:.4});
R('genervt',{browDown:.10,browInnerUp:.05,eyeBlink:.32,mouthPress:.42,mouthFrown:.25,cheekPuff:.05},{blinz:.5,unruhe:.05});
R('erwartet',{browOuterUp:.70,browInnerUp:.40,eyeWide:.22,mouthSmile:.22,mouthPress:.12},{blinz:.6});
R('malt',{browDown:.30,browInnerUp:.10,mouthLeft:.30,mouthPucker:.18,mouthPress:.10,jawOpen:.08,eyeSquint:.15},{blinz:.4});
R('faellt',{browInnerUp:.85,browOuterUp:.60,eyeWide:.45,jawOpen:.05},{blinz:.1});
R('klappt',{browInnerUp:.80,browOuterUp:.75,eyeWide:.52,jawOpen:.68,mouthStretch:.08},{blinz:.1});
R('schreck',{browInnerUp:.85,browOuterUp:.70,eyeWide:.62,mouthStretch:.40,jawOpen:.34},{blinz:.05});
R('riesig',{browInnerUp:.85,browOuterUp:.85,eyeWide:.78,jawOpen:.12,mouthStretch:.22},{blinz:0,unruhe:.05});
R('angst',{browInnerUp:.90,browOuterUp:.30,eyeWide:.42,mouthStretch:.42,mouthPress:.10},{blinz:.4});
R('klagt',{browDown:.55,browOuterUpLeft:.55,mouthPucker:.20,mouthFrown:.35,eyeSquint:.20},{blinz:.3});
R('schnuppert',{noseSneer:.40,browInnerUp:.35,browOuterUp:.20,mouthPress:.18,eyeSquint:.18},{blinz:.5});
R('eklig',{noseSneer:.75,browDown:.40,mouthUpperUp:.35,mouthFrown:.45,eyeSquint:.35},{blinz:.4});
R('ertappt',{browInnerUp:.70,browOuterUp:.55,eyeWide:.32,mouthSmile:.55,mouthStretch:.38,mouthPress:.08},{rot:.12,blinz:.5});
R('verdacht',{browDown:.62,eyeSquint:.42,mouthPress:.35,mouthLeft:.12},{blinz:.2});
R('dämmert',{browInnerUp:.60,browOuterUp:.80,eyeWide:.60,jawOpen:.22,mouthFunnel:.12},{blinz:.05});
R('triumph',{mouthSmile:.98,jawOpen:.44,mouthUpperUp:.36,cheekSquint:.45,browOuterUp:.60,browDown:.12},{rot:.12,blinz:.2});
R('unschuld',{browInnerUp:.80,browOuterUp:.60,eyeWide:.35,mouthPucker:.10,mouthShrugLower:.35},{blinz:.8});
R('peinlich',{browInnerUp:.85,mouthPress:.32,mouthStretch:.38,mouthSmile:.22,eyeWide:.12},{rot:.2,blinz:.7});
R('schläft',{eyeBlink:1,jawOpen:.36,browInnerUp:.12},{blinz:0,unruhe:.05});
R('platt',{browInnerUp:.45,browOuterUp:.80,eyeWide:.55,jawOpen:.18,mouthFunnel:.25,mouthPucker:.10},{blinz:.1});
R('ruhig',{browInnerUp:.10,mouthSmile:.08},{unruhe:.15});
R('stolz',{mouthSmile:.60,browOuterUp:.35,browInnerUp:.18,cheekSquint:.28},{rot:.06});
R('gruebelt',{browDown:.35,browInnerUp:.35,mouthPucker:.30,mouthLeft:.20,eyeSquint:.12},{});
// Blick nach oben und zur Seite begrenzt, sonst rollt die Iris weg
export const mf=(m,t,l,o={kopf:false},v=3.45)=>{if(m._schau&&m._schau[1]>0)m._schau[1]=.05*Math.tanh(m._schau[1]/.05);const e=m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n==='zwinkern'?n:n+'75',...r]),o);if(m._blick)m._blick[0]=Math.max(-.42,Math.min(.42,m._blick[0]));if(m._blick&&m._blick[1]>.06){m._blick[1]=.06;m._dreck=true}return e};
