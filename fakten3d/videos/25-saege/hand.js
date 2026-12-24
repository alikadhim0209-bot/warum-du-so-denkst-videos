// Große Makro-Hand (rechte Hand; links = gespiegelt). 1 Einheit = 10 cm. Finger +y, Handfläche +z, Daumen +x.
// Aus Formeln gebaut, mit Skelett je Fingerglied, Nägeln, Gelenkfalten, Handlinien, Schrumpel-Morph und Knochen im Inneren.
import {T,V,stufe,clamp,lerp,malTex,zufall} from 'fakten3d';
const poren=()=>malTex('k7poren',512,512,(c,w,h)=>{c.fillStyle='#909090';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,a=zufall(i,3)*3.14,l=5+zufall(i,4)*11;c.strokeStyle=i%2?'rgba(40,40,40,.30)':'rgba(235,235,235,.22)';c.lineWidth=1+zufall(i,5)*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},{farbe:false,wdh:[2.2,2.2]});
import {hautMat,stoffMat} from 'mensch';
import {netz,smin,smax,kugel,ellipsoid,kapsel,quader,rausch,faerben} from 'sdf';
const nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const G=(x,b)=>Math.exp(-(x*x)/(b*b));
const fing=(n,o,u,pad,l,r)=>{u=nrm(u);const k=dot(pad,u);pad=nrm(pad.map((v,i)=>v-k*u[i]));return{n,o,u,p:pad,w:kreuz(u,pad),l,j:[0,l[0],l[0]+l[1]],e:l[0]+l[1]+l[2],r}};
export const F={
 zei:fing('zei',[.30,.92,0],[.075,1,0],[0,0,1],[.43,.255,.225],[.106,.1,.094,.083]),
 mit:fing('mit',[.10,.97,.0],[.012,1,0],[0,0,1],[.465,.29,.235],[.108,.102,.096,.085]),
 rin:fing('rin',[-.10,.93,0],[-.06,1,0],[0,0,1],[.43,.27,.23],[.103,.097,.09,.08]),
 kle:fing('kle',[-.285,.83,0],[-.16,1,0],[0,0,1],[.345,.2,.2],[.092,.085,.079,.07]),
 dau:fing('dau',[.24,.2,.05],[.62,.86,.16],[-.72,.35,.62],[.46,.335,.285],[.155,.112,.106,.09])};
const FL=Object.values(F);
const lok=(f,x,y,z)=>{const a=x-f.o[0],b=y-f.o[1],c=z-f.o[2];return[a*f.u[0]+b*f.u[1]+c*f.u[2],a*f.p[0]+b*f.p[1]+c*f.p[2],a*f.w[0]+b*f.w[1]+c*f.w[2]]};
export const welt=(f,s,p,w)=>f.o.map((v,i)=>v+f.u[i]*s+f.p[i]*p+f.w[i]*w);
const nagelMass=f=>({m:f.e-.112*(f.r[3]/.077),L:.092*(f.r[3]/.077),B:f.r[3]*.8});
// Finger in lokalen Koordinaten: s entlang, p zur Beere, w seitlich
export function fingerSdf(f,s,p,w,detail=1){const [a,b,c,d]=f.r,j=f.j,e=f.e-d*.93;const h=clamp(s,-.05,e);let r=h<j[1]?lerp(a,b,clamp(h/j[1])):h<j[2]?lerp(b,c,(h-j[1])/(j[2]-j[1])):lerp(c,d,(h-j[2])/(e-j[2]));
  r+=.0055*(G(s-j[1],.06)+G(s-j[2],.05))-.004*(G(s-(j[0]+j[1])*.55,.08)+G(s-(j[1]+j[2])/2,.05));
  const u=s-h;let q=Math.hypot(u,p*(p>0?1:1.05),w)-r;
  if(p>0){q-=.011*G(s-(j[1]+j[2])/2,.07)*stufe(0,.06,p)+.015*G(s-(j[2]+f.e)/2,.075)*stufe(0,.06,p)+.008*G(s-j[1]*.62,.1)*stufe(0,.06,p)}
  else q=smax(q,-p-r*(.93-.13*stufe(j[2]+.03,f.e,s)),.03);
  if(detail){const x=stufe(-.02,.05,p);q+=x*(.0095*G(s-j[1]-.012*Math.cos(w*18),.009)+.007*G(s-j[1]+.03+.01*Math.cos(w*18),.008)+.0085*G(s-j[2]-.01*Math.cos(w*20),.009)+.006*G(s-j[0]-.2,.009)*(f.n==='dau'?0:1));
    const y=stufe(.0,-.05,p);q+=y*.0055*(G(s-j[1],.055)*Math.cos((s-j[1])*230+18*w*w*50)+.7*G(s-j[2],.032)*Math.cos((s-j[2])*260+w*w*600));
    const N=nagelMass(f);if(p<0){const k=Math.pow(Math.abs(w/N.B),3.2)+Math.pow(Math.abs((s-N.m)/N.L),3.2);q+=.013*stufe(1.05,.8,k)-.0075*G(k-1.25,.32)*(s>N.m+N.L*.75?0:1)}}
  return q}
const LIN=[[[.40,.70],[.2,.62],[.02,.52],[-.2,.44],[-.33,.40]],[[-.39,.64],[-.2,.66],[0,.73],[.13,.83],[.19,.92]],[[.40,.68],[.22,.56],[.11,.4],[.09,.22],[.13,.06]]];
const ADER=[[[-.02,-.55],[-.08,-.1],[-.16,.2],[-.2,.5],[-.19,.74]],[[-.1,.1],[.0,.32],[.02,.55],[.0,.78]],[[.02,.42],[.13,.56],[.2,.76]]];const ader=(x,y)=>{let m=9;x+=.02*Math.sin(y*17);for(const L of ADER)for(let i=0;i<L.length-1;i++){const [ax,ay]=L[i],[bx,by]=L[i+1],dx=bx-ax,dy=by-ay,q=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));m=Math.min(m,Math.hypot(x-ax-dx*q,y-ay-dy*q))}return m};
const linie=(x,y)=>{let m=9;for(const L of LIN)for(let i=0;i<L.length-1;i++){const [ax,ay]=L[i],[bx,by]=L[i+1],dx=bx-ax,dy=by-ay,h=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));m=Math.min(m,Math.hypot(x-ax-dx*h,y-ay-dy*h))}return m};
export function handSdf(x,y,z){
  const br=.66+.34*stufe(-.12,.72,y);let d=quader(x/br,y,z,[0,.34,-.01],[.405,.66-.1*Math.max(0,-x),.128],.115)*.93+.13*stufe(.22,-.32,y);
  d=smin(d,(Math.hypot(x*.86,(z+.005)*(1.22+.62*stufe(-.55,.08,y)))-(.235+.075*stufe(-.2,-1.5,y)))*.82+.7*Math.max(0,y+.15)**2,.15);
  d=smin(d,ellipsoid(x,y,z,[.235,.35,.075],[.165,.32,.13]),.14);d=smin(d,ellipsoid(x,y,z,[-.235,.36,.05],[.12,.34,.115]),.14);
  let fi=9;for(const f of FL){const [s,p,w]=lok(f,x,y,z);if(Math.hypot(Math.max(0,s-f.e,-s-.1),p,w)>.35){fi=Math.min(fi,Math.hypot(Math.max(0,s-f.e,-s-.1),p,w)-.16);continue}const q=fingerSdf(f,s,p,w);if(f.n==='dau')d=smin(d,q,.07);else{d=smin(d,q,.03+.05*stufe(.28,.1,s));d=smin(d,kugel(x,y,z,[f.o[0],f.o[1],-.045],.098),.05);const h=clamp(y/f.o[1]);if(z<0&&y>0)d-=.006*G(x-f.o[0]*(.35+.65*h),.034)*stufe(0,.3,y)*stufe(1,.8,y)*stufe(0,-.08,z)}}
  // Schwimmhaut-Einschnitte ergeben sich aus dem Abstand; Handlinien
  if(z>.04&&y>0&&y<1.02){const l=linie(x,y);if(l<.05)d+=.0065*G(l,.019)*stufe(.04,.08,z)}
  if(z<-.05&&y>-.6&&y<.85){const a=ader(x,y);if(a<.09)d-=.0085*G(a,.026)*stufe(-.05,-.09,z)}
  if(y<.12&&y>-.1&&z>.05)d+=.005*(G(y-.02+.05*x*x,.008)+G(y+.03+.05*x*x,.008));
  return d}
// Schrumpelfalten: Tiefe an der Fingerbeere
export function schrumpelTiefe(f,s,p,w,st=1){const zone=stufe(f.j[2]-.05,f.j[2]+.06,s)*stufe(-.045,.02,p+.3*Math.max(0,s-f.e+.09))+.35*stufe(.1,.2,s)*stufe(.0,.05,p)*(1-stufe(f.j[2]-.06,f.j[2],s));if(zone<=0)return 0;const id=f.o[0]*37;
  const ws=Math.atan2(w,p+.02)*.085,a=ws*27+1.0*rausch(s*7+id,ws*9,id)+.35*rausch(s*17,ws*15+id,3)+.5*Math.sin(s*9+id);const g=1-Math.abs(Math.sin(a*Math.PI/1));const b=s*15+1.6*rausch(s*8,ws*16,id+7)+2.2*ws*ws*60;const q=1-Math.abs(Math.sin(b*Math.PI*.5));
  return zone*st*(.0185*Math.pow(g,1.9)+.006*Math.pow(q,3)-.003)}
const cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
export const KN=['hand'];for(const f of FL)for(let i=0;i<3;i++)KN.push(f.n+i);
function gewicht(g){const P=g.attributes.position,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const W=[];let mi=9;const D=FL.map(f=>{const [s,p,w]=lok(f,x,y,z);const h=clamp(s,.0,f.e-.05);const d=Math.hypot(s-h,p,w)-f.r[1];mi=Math.min(mi,d);return[d,s,f]});
    const sn=D.reduce((a,b)=>b[0]<a[0]?b:a)[1],bw=lerp(.05,.004,stufe(.14,.24,sn));let su=0,cm=0,cs=0;for(const [d] of D){const c=Math.max(0,1-(d-mi)/bw)**2;cs+=c;cm=Math.max(cm,c)}const netzh=stufe(0,.5,(1-cm/cs)*2);D.forEach(([d,s,f],k)=>{let c=Math.max(0,1-(d-mi)/bw);c*=c;if(!c)return;su+=c;const J=f.j,b0=f.n==='dau'?.2:.13,b1=.06,t0=stufe(-b0,b0*.9,s)*(f.n==='dau'?stufe(.2,.02,d):1-netzh*stufe(0.24,0.05,s)),t1=stufe(J[1]-b1,J[1]+b1,s),t2=stufe(J[2]-b1*.9,J[2]+b1*.9,s);W.push([0,c*(1-t0)],[1+k*3,c*t0*(1-t1)],[2+k*3,c*t0*t1*(1-t2)],[3+k*3,c*t0*t1*t2])});
    const M=new Map();for(const [k,c] of W)M.set(k,(M.get(k)||0)+c/su);const E=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),q=E.reduce((a,e)=>a+e[1],0);E.forEach(([k,c],j)=>{si[i*4+j]=k;sw[i*4+j]=c/q})}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
const farbeHaut=(x,y,z)=>{let ro=0,he=1;for(const f of FL){const [s,p,w]=lok(f,x,y,z);if(s<-.1||Math.hypot(p,w)>.16||s>f.e+.05)continue;ro=Math.max(ro,.75*stufe(f.j[2]+.04,f.e,s),p<0?.5*G(s-f.j[1],.06)+.3*G(s-f.j[2],.045):0,p<0&&f.n!=='dau'?.4*G(s,.09):0);if(p>.02)he-=.2*(G(s-f.j[1],.013)+G(s-f.j[2],.012))}
  if(z>.05&&y<1.05&&y>0){const l=linie(x,y);he-=.16*G(l,.02);ro=Math.max(ro,.35*stufe(.1,.3,Math.hypot((x-.02)/.9,y-.52))*stufe(.0,.3,y)*stufe(1.05,.85,y))}const fl=.03*rausch(x*9,y*9,z*9);return[he+fl,he*(1-.17*ro)+fl*.6,he*(1-.19*ro)+fl*.5]};
// Engine v2: Hautmaterial liest Ruhelage (dm), Rötung und Verschattung aus eigenen Attributen
function v2Haut(g){const P=g.attributes.position,n=P.count,C=g.attributes.color,R=new Float32Array(n*3),A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);R.set([x,y-12,z],i*3);const h=C.getX(i),ro=clamp((1-C.getY(i)/Math.max(.2,h))*7+.12);A.set([0,0,0,ro],i*4);B.set([0,0,0,clamp(1-(1.0-h)*1.5,.5,1)],i*4)}
  g.setAttribute('ruhe',new T.BufferAttribute(R,3));g.setAttribute('maskeA',new T.BufferAttribute(A,4));g.setAttribute('maskeB',new T.BufferAttribute(B,4))}
function geo(){return merk('hand',()=>{const g=netz(handSdf,[[-.62,-1.75,-.36],[1.05,2.02,.5]],.0105);const P=g.attributes.position,n=P.count,N=g.attributes.normal,M=['x','zei'].map(wer=>{const q=new Float32Array(n*3);
    for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let t=0;for(const f of FL){const [s,p,w]=lok(f,x,y,z);if((f.n==='zei')===(wer==='zei')&&s>.05&&s<f.e+.03&&Math.hypot(p,w)<f.r[1]*1.35)t=Math.max(t,schrumpelTiefe(f,s,p,w))}q[i*3]=-N.getX(i)*t;q[i*3+1]=-N.getY(i)*t;q[i*3+2]=-N.getZ(i)*t}
    const h=g.clone(),hp=h.attributes.position;for(let i=0;i<n*3;i++)hp.array[i]+=q[i];const g0=g.clone();g0.computeVertexNormals();h.computeVertexNormals();const dn=new Float32Array(n*3);for(let i=0;i<n*3;i++)dn[i]=h.attributes.normal.array[i]-g0.attributes.normal.array[i];
    return[q,dn]});g.morphAttributes.position=M.map(m=>new T.BufferAttribute(m[0],3));g.morphAttributes.normal=M.map(m=>new T.BufferAttribute(m[1],3));g.morphTargetsRelative=true;faerben(g,farbeHaut);v2Haut(g);const U=new Float32Array(n*2);for(let i=0;i<n;i++){U[i*2]=P.getX(i)+P.getZ(i)*.7;U[i*2+1]=P.getY(i)+P.getZ(i)*.3}g.setAttribute('uv',new T.BufferAttribute(U,2));return gewicht(g)})}
// Nagel: gewölbte Platte in lokalen Koordinaten (s,p,w)
export function nagelGeo(f){return merk('nagel'+f.n,()=>{const N=nagelMass(f),nu=20,nv=26,P=[],I=[],C=[];const obenP=(s,w)=>{let p=-.2;for(let i=0;i<40;i++){const d=fingerSdf(f,s,p,w,0);if(d<.0004)break;p+=d*.7}return p};
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const v=j/nv*2-1,u=i/nu*2-1;const e=v<0?.3+.7*Math.pow(1-Math.pow(-v,2.4),1/2.0):1-.34*Math.pow(v,5);const w=u*N.B*e*.985,s=N.m+v*N.L*1.0+(v>0?.014*v*(1-.75*u*u):-(.0)*(1-u*u));const ss=Math.min(s,f.e-.035);const p=obenP(ss,w*.97)+.004-.004*(1-u*u)+.012*Math.pow(Math.abs(u),6)+(v<-.8?.014*(-v-.8)/.2:0)-(s>ss?(s-ss)*.05:0);const X=welt(f,s,p,w);P.push(...X);
      const fr=stufe(.80,.86,v+.10*u*u),lu=stufe(-.52,-.60,v+.35*u*u);const c=new T.Color('#eda894').lerp(new T.Color('#fbe3da'),lu*.75).lerp(new T.Color('#fff6ea'),fr);C.push(c.r,c.g,c.b)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})}
// Fingerknochen: Basis breit, Schaft schlank, Köpfchen; Achse +y, Länge 1 -> wird als Formel je Länge gebaut
export function knochenGeo(l,r,end=false){return merk('kn'+[l,r,end],()=>netz((x,y,z)=>{const h=clamp(y,r*.9,l-r*.8),m=(y/l);let d=Math.hypot(x,(y-h)*.9,z*1.12)-r*(.62+.30*G(m-.04,.2)+.18*G(m-.95,.13)-(end?.18*stufe(.4,.8,m):0));if(!end){d=smin(d,ellipsoid(Math.abs(x),y,z,[r*.42,l-r*.62,.0],[r*.46,r*.62,r*.72]),r*.3);d=smax(d,-(Math.hypot(x,(y-l-r*.12))-r*.2),r*.25)}else d=smin(d,ellipsoid(x,y,z,[0,l-r*.55,0],[r*.72,r*.5,r*.4]),r*.3);d=smax(d,-ellipsoid(x,y,z,[0,-r*.35,0],[r*.85,r*.55,r*.8]),r*.12);return d+r*.03*rausch(x*30,y*18,z*30)},[[-r*1.5,-r*.5,-r*1.5],[r*1.5,l+r*.5,r*1.5]],r*.09))}
export const knochenMat=(mehr={})=>new T.MeshPhysicalMaterial({color:'#f1e3c4',roughness:.55,clearcoat:.25,clearcoatRoughness:.4,...mehr});
function achse(o,u,p){const w=kreuz(u,p);return new T.Matrix4().makeBasis(V(...w).negate(),V(...u),V(...p)).setPosition(V(...o))} // x=-w,y=u,z=p (rechtshändig)
export const HAUTF={porzellan:'#e6cabd',hell:'#dcb098',rosig:'#d9ae9d',beige:'#cfa082',mittel:'#c0906f',warm:'#b18566',oliv:'#aa8260',bronze:'#946e53',braun:'#805743',tiefbraun:'#6c4c3c',dunkel:'#5d4133',ebenholz:'#4f372c'}; // Töne wie Engine v2
export class Hand extends T.Group{
  // haut, links, aermel:Farbe, skelett:true (Knochen innen), hautOpt: Materialzusätze (z.B. {transparent:true,opacity:.3})
  constructor({haut='hell',links=false,aermel=null,skelett=false,hautOpt={},arm=1}={}){super();this.links=links;const S=this.innen=new T.Group();if(links)S.scale.x=-1;this.add(S);this.k={};this.ruhe={};
    const wurzel=new T.Bone();this.k.hand=wurzel;S.add(wurzel);const liste=[wurzel];for(const f of FL){let pa=wurzel;for(let i=0;i<3;i++){const b=new T.Bone(),o=welt(f,f.j[i],0,0),po=i?welt(f,f.j[i-1],0,0):[0,0,0];b.position.set(...o.map((v,q)=>v-po[q]));pa.add(b);this.k[f.n+i]=b;liste.push(b);pa=b}}
    this.updateMatrixWorld(true);const farbe=HAUTF[haut]||haut;const m=this.mat=hautMat(farbe,{rot:1.15,poren:1.15,side:links?T.BackSide:T.FrontSide,...(hautOpt.transparent?{}:{bumpMap:poren(),bumpScale:.9}),...hautOpt});if(links){m.side=T.FrontSide}
    const sk=new T.Skeleton(liste);const h=this.haut=new T.SkinnedMesh(geo(),m);h.bind(sk,new T.Matrix4());h.frustumCulled=false;h.castShadow=h.receiveShadow=true;S.add(h);
    // Bind-Matrizen ohne Spiegelung
    if(links){S.scale.x=1;this.updateMatrixWorld(true);sk.calculateInverses();S.scale.x=-1}
    h.bindMode='attached';
    const nm=new T.MeshPhysicalMaterial({vertexColors:true,color:new T.Color(farbe).lerp(new T.Color('#ffffff'),.62),roughness:.22,clearcoat:.9,clearcoatRoughness:.12,side:T.DoubleSide,...(hautOpt.transparent?{transparent:true,opacity:Math.min(1,(hautOpt.opacity??1)*1.6),depthWrite:false}:{})});this.naegel=[];
    for(const f of FL){const n=new T.Mesh(nagelGeo(f),nm);n.position.set(...welt(f,f.j[2],0,0).map(v=>-v));n.receiveShadow=true;this.k[f.n+2].add(n);this.naegel.push(n)}
    if(aermel){const ag=merk('aermel',()=>netz((x,y,z)=>{const r=.35+.12*stufe(-.45,-1.7,y);let q=(Math.hypot(x*.88,z*1.12)-r-.010*Math.sin(y*26+5*Math.sin(x*3)+z*4)*stufe(-.62,-.8,y)-(y>-.6?.022:0))*.85;q=smax(q,y+.42,.03);q=smax(q,-(Math.hypot(x*.88,z*1.12)-r+.04)-3*Math.max(0,-.7-y),.01);return q+.004*rausch(x*14,y*14,z*14)},[[-.7,-2.9,-.6],[.7,-.38,.6]],.022));const a=this.aermel=new T.Mesh(ag,stoffMat(aermel,{side:T.DoubleSide}));a.castShadow=a.receiveShadow=true;S.add(a)}
    if(skelett){this.knochen=[];const km=this.knochenMat=knochenMat();const setz=(par,geo_,o,u,p,ur)=>{const q=new T.Mesh(geo_,km);q.applyMatrix4(achse(o.map((v,i)=>v-ur[i]),u,p));q.castShadow=true;par.add(q);this.knochen.push(q);return q};
      for(const f of FL){for(let i=0;i<3;i++){const l=f.l[i]-.028-(i===2?.05:0),r=f.r[i+1]*(i===2?.66:.72);setz(this.k[f.n+i],knochenGeo(+l.toFixed(3),+r.toFixed(3),i===2),welt(f,f.j[i]+.016,0,0),f.u,f.p,welt(f,f.j[i],0,0))}
        if(f.n!=='dau'){const a=[f.o[0]*.52,.2,-.01],d=[0,1,2].map(i=>f.o[i]-a[i]-(i===2?.012:0)),l=Math.hypot(...d)-.02,u=nrm(d),p0=nrm([0,-u[2],u[1]]);setz(wurzel,knochenGeo(+l.toFixed(3),.072),a,u,p0,[0,0,0])}}
      for(const [x,y,z,a,b,c] of [[.19,.1,.0,.075,.075,.07],[.065,.115,0,.07,.085,.075],[-.07,.105,0,.075,.08,.07],[-.17,.08,.02,.055,.065,.06],[.13,-.03,0,.09,.07,.08],[-.01,-.045,0,.085,.075,.08],[-.13,-.045,.01,.07,.06,.065]]){const q=new T.Mesh(merk('ca'+x,()=>netz((X,Y,Z)=>ellipsoid(X,Y,Z,[0,0,0],[a,b,c])+.012*rausch(X*16+x*9,Y*16,Z*16),[[-.12,-.12,-.12],[.12,.12,.12]],.008)),km);q.position.set(x,y,z);S.add(q);this.knochen.push(q)}
      for(const [x,r] of [[.09,.105],[-.12,.075]]){const q=new T.Mesh(knochenGeo(1.7,r),km);q.position.set(x*.9,-.13,0);q.rotation.z=Math.PI;S.add(q);this.knochen.push(q)}}
    this.pose({})}
  // Je Finger [Grund, Mitte, End]-Beugung in Bogenmaß, 4. Wert = Spreizung (+ = zur Daumenseite)
  pose(p={}){this.w={zei:[.18,.22,.12,0],mit:[.2,.25,.14,0],rin:[.24,.28,.15,0],kle:[.28,.3,.16,0],dau:[.1,.15,.15,0],...p};for(const f of FL)this._f(f,this.w[f.n]);return this}
  _f(f,w){const ax=V(...kreuz(f.u,f.p)),sp=V(...f.p).negate();for(let i=0;i<3;i++){const q=new T.Quaternion().setFromAxisAngle(ax,w[i]||0);if(i===0&&w[3])q.premultiply(new T.Quaternion().setFromAxisAngle(sp,w[3]));if(i===0&&w[4])q.premultiply(new T.Quaternion().setFromAxisAngle(V(...f.u),w[4]));this.k[f.n+i].quaternion.copy(q)}}
  schrumpel(x,zei=x){const m=this.haut.morphTargetInfluences;m[0]=x;m[1]=zei;return this}
  // Weltpunkt eines Fingers: s ab Endgelenk (Vorgabe: Mitte der Beere), p Höhe zur Beere
  punkt(n,s=null,p=null,w=0,glied=2){const f=F[n];s=s??f.e-.075;p=p??f.r[3]*1.05;const a=welt(f,s,p,w),o=welt(f,f.j[glied],0,0);let k=this.k[f.n+glied];this.updateWorldMatrix(true,true);return k.localToWorld(V(...a.map((v,i)=>v-o[i])))}
  // Beere des Fingers auf einen Weltpunkt bringen (Suche ab der aktuellen Pose). frei = welche Winkel
  tippe(n,ziel,{frei=[0,1,3],p=null,s=null,grenze=[[-.4,1.6],[0,1.9],[0,1.2],[-.45,.45]]}={}){ziel=ziel.isVector3?ziel:V(...ziel);const f=F[n],w=this.w[n]=[...(this.w[n])];while(w.length<4)w.push(0);const fehl=()=>{this._f(f,w);return this.punkt(n,s,p).distanceTo(ziel)};let d=fehl(),st=.25;for(let it=0;it<60&&st>.002;it++){let b=false;for(const i of frei)for(const v of [st,-st]){const a=w[i];w[i]=clamp(a+v,...grenze[i]);const e=fehl();if(e<d-1e-6){d=e;b=true}else w[i]=a}if(!b)st*=.5}this._f(f,w);this.rest=d;return this}
}
