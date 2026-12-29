// Grüne Ringelsocken: weich geformte, zusammengefallene Strickschläuche mit Bund, Ferse und Spitze. Viele auf einmal als Instanzen
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {patch} from './patch.js';
const {PI,sin,cos,abs,exp}=Math;
export const GRUEN='#2f9443',HELL='#e6f2cf',DUNKEL='#1c6a35';
const CG=new T.Color(GRUEN),CH=new T.Color(HELL),CD=new T.Color(DUNKEL);
// feines Strickbild als Höhe
let NT;const strick=()=>{if(NT)return NT;const n=128,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x/n*8)%1,v=(y/n*8)%1,s=u<.5?1:-1,uu=abs((u%.5)*4-1),h=(1-uu*uu)*(.55+.45*cos((v+s*(u%.5)*1.1)*2*PI));const i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=clamp(h)*255;d[i+3]=255}NT=new T.DataTexture(d,n,n,T.RGBAFormat);NT.wrapS=NT.wrapT=T.RepeatWrapping;NT.magFilter=T.LinearFilter;NT.minFilter=T.LinearMipmapLinearFilter;NT.generateMipmaps=true;NT.repeat.set(3,7);NT.needsUpdate=true;return NT};
// Formen: Mittellinie in Metern (Bund -> Spitze), liegt etwa in der xz-Ebene, Unterseite y=0. welle = Knautschen
const FORM=[
 {l:[[-.02,.012,-.15],[-.012,.014,-.08],[0,.013,-.01],[.03,.013,.045],[.095,.012,.075],[.15,.010,.072]],w:.4},
 {l:[[.05,.012,-.12],[-.005,.020,-.09],[-.02,.026,-.03],[.012,.020,.03],[.06,.013,.055],[.115,.012,.02]],w:1},
 {l:[[-.09,.016,-.05],[-.05,.040,-.04],[0,.046,-.01],[.03,.030,.035],[.0,.016,.075],[-.055,.012,.085]],w:1.3},
 {l:[[.0,.012,-.13],[.03,.016,-.07],[.02,.030,-.01],[-.03,.026,.03],[-.075,.014,.02],[-.12,.012,-.03]],w:.8}];
const schlauch=(P,{welle=.6,saat=1,flach=.40,b=.040,N=44,K=16,boden=true}={})=>{const c=new T.CatmullRomCurve3(P.map(p=>p.isVector3?p:V(...p)),false,'centripetal'),pos=[],col=[],uv=[],ix=[];let a=V(0,1,0);const F=new T.Color();
  for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u);a=a.clone().addScaledVector(t,-a.dot(t)).normalize();const q=t.clone().cross(a);
    let br=b*(.94+.06*cos(u*PI*2))*(1+.16*exp(-(((u-.52)/.10)**2)));if(u>.86)br*=Math.sqrt(Math.max(.0,1-((u-.86)/.142)**2));if(u<.02)br*=1.04;const kn=welle*.10*(sin(u*31+saat*2)*.6+sin(u*53+saat)*.4);
    const ring=Math.floor(u*15);if(u<.10)F.copy(CD);else if(u>.88||abs(u-.53)<.035)F.copy(CD);else F.copy(ring%2?CH:CG);
    for(let j=0;j<=K;j++){const w=j/K*2*PI,x=cos(w)*br*(1+kn*.5*sin(w*2+u*9)),h=sin(w)*br*flach*(1+.22*exp(-(((u-.52)/.12)**2)))*(1+kn)+welle*.0035*sin(u*44+w*2+saat*3);const y=p.y+a.y*h+q.y*x;pos.push(p.x+a.x*h+q.x*x,boden?Math.max(.0008,y):y,p.z+a.z*h+q.z*x);col.push(F.r,F.g,F.b);uv.push(j/K,u)}}
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const A=i*(K+1)+j,B=A+K+1;ix.push(A,B,B+1,A,B+1,A+1)}
  // Bund: nach innen gestülpter, dunkler Rand
  const s0=pos.length/3,p0=c.getPointAt(0),t0=c.getTangentAt(0);for(let j=0;j<=K;j++){const k=j*3;pos.push(lerp(pos[k],p0.x+t0.x*.03,.32),boden?Math.max(.002,lerp(pos[k+1],p0.y,.32)):lerp(pos[k+1],p0.y,.32),lerp(pos[k+2],p0.z+t0.z*.03,.32));col.push(CD.r*.35,CD.g*.35,CD.b*.35);uv.push(j/K,.06)}for(let j=0;j<K;j++)ix.push(j,j+1,s0+j+1,j,s0+j+1,s0+j);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
export const sockGeo=(i=0)=>schlauch(FORM[i%4].l,{welle:FORM[i%4].w,saat:i+1}).scale(.84,.84,.84);
export const sockMat=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.93,bumpMap:strick(),bumpScale:.9,side:T.DoubleSide});
// N Socken als Instanzen: lage(i) -> {p:V,q:Quaternion,s} oder null
export function sockenFeld(b,N,eltern){const M=[0,1,2,3].map(i=>{const n=Math.ceil((N-i)/4),m=new T.InstancedMesh(sockGeo(i),sockMat(),Math.max(1,n));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;(eltern||b.s).add(m);return m}),X=new T.Matrix4(),nul=new T.Matrix4().makeScale(0,0,0);
  return{M,setze(f){for(let i=0;i<N;i++){const r=f(i),m=M[i%4];m.setMatrixAt(Math.floor(i/4),r?X.compose(r.p,r.q||new T.Quaternion(),V(1,1,1).multiplyScalar(r.s??1)):nul)}for(const m of M)m.instanceMatrix.needsUpdate=true}}}
export function socke(b,i=0,eltern){const m=new T.Mesh(sockGeo(i),sockMat());m.castShadow=m.receiveShadow=true;(eltern||b.s).add(m);return m}
// Socke, die an einem Punkt gehalten wird und hängt: Ursprung = Griffpunkt am Bund, hängt nach -y; pend = Ausschlag
export function haengesocke(b,eltern,saat=1){const m=new T.Mesh(new T.BufferGeometry(),sockMat());m.castShadow=m.receiveShadow=true;(eltern||b.s).add(m);let alt=null;return{m,setze(p,pend=0,dreh=0){const k=Math.round(pend*200);if(k!==alt){alt=k;const a=pend,P=[[0,.012,0],[a*.02,-.045,.004],[a*.06,-.115,.0],[a*.11+.012,-.165,.004],[a*.15+.055,-.195,.004],[a*.18+.10,-.205,0]];const g=schlauchHaeng(P,saat);m.geometry.dispose();m.geometry=g}m.position.copy(p);m.rotation.set(0,dreh,0);m.visible=true}}}
const schlauchHaeng=(P,saat)=>{const c=P.map(p=>V(p[0],p[1]+2,p[2])),g=schlauch(c,{welle:.7,saat,flach:.36,N:36});const a=g.attributes.position.array;for(let i=1;i<a.length;i+=3)a[i]-=2;return g};
// Ringel auf die Kniestrümpfe einer Figur
export const ringelFuss=m=>{const f=c=>`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;m.traverse(o=>{if(o.isSkinnedMesh&&/^(socken|schaft66)/.test(o.name))patch(o,'ringel66'+/^schaft/.test(o.name),(/^schaft/.test(o.name)?'':'if(vTa.y>.072&&vTa.z>-.02||vTa.y>.10)discard;')+`if(vTa.y<.34){float s=vTa.y>.105?vTa.y*42.:4.41+(vTa.z+.02)*42.;float w=smoothstep(.44,.5,abs(fract(s)-.5)*2.);w=step(.5,fract(s));vec3 c=mix(${f(CG)},${f(CH)},w);if(vTa.z>.155||(vTa.z<-.028&&vTa.y<.075))c=${f(CD)};diffuseColor.rgb=c;}`)});return m};
// Socke quer über dem Kopf (Ursprung Kopfmitte)
export function kopfsocke(m,{art=0,dreh=0,y=0,z=0,neig=0}={}){const P=[[[-.128,-.035,.0],[-.112,.045,0],[-.055,.112,.0],[.030,.122,.0],[.100,.070,.004],[.128,-.005,.018],[.134,-.070,.050]],[[-.075,.098,-.03],[-.02,.128,-.01],[.055,.112,.01],[.104,.052,.014],[.112,-.01,.02],[.108,-.060,.045]]][art],g=schlauch(P,{welle:.5,saat:art+3,flach:.30,boden:false,N:52,b:.033}),o=new T.Mesh(g,sockMat());o.castShadow=o.receiveShadow=true;o.position.set(0,y,z);o.rotation.set(neig,dreh,0,'YXZ');m.kopf.add(o);return o}
