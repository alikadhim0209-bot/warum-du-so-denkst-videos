// Zwei Frösche aus einer Formel: art 'mini' = kleiner brauner, rundlicher Engmaulfrosch; 'gruen' = größerer, schlanker grüner Laubfrosch.
// Länge Schnauze–Steiß etwa 1, sitzt auf y=0, Kopf nach +z. Vier Finger, fünf Zehen.
import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {Tier,F,misch,ss,merk,auge} from './tier.js';
const MASS={
 mini:{leib:[[0,.255,-.13],[.275,.205,.36]],brust:[[0,.255,.12],[.215,.165,.24]],kopf:[[0,.285,.27],[.160,.115,.215]],nase:[[0,.285,.435],[.062,.052,.105]],aug:[.112,.348,.330],ar:.046,maul:[.262,.10],
  arm:[[.15,.19,.16],[.265,.115,.075],[.255,.045,.235]],ra:[.056,.042,.028],bein:[[.13,.16,-.36],[.335,.185,-.06],[.300,.055,-.36],[.335,.030,-.10]],rb:[.092,.066,.036,.026],hand:.135,fuss:.24,ball:0},
 gruen:{leib:[[0,.30,-.16],[.200,.165,.38]],brust:[[0,.33,.12],[.175,.145,.22]],kopf:[[0,.375,.30],[.185,.115,.205]],nase:[[0,.370,.44],[.115,.070,.085]],aug:[.150,.445,.325],ar:.074,maul:[.350,.13],
  arm:[[.14,.25,.15],[.285,.175,.085],[.275,.045,.265]],ra:[.050,.036,.024],bein:[[.11,.20,-.44],[.330,.260,-.04],[.300,.055,-.44],[.345,.028,-.10]],rb:[.080,.058,.030,.022],hand:.20,fuss:.30,ball:1}};
const maulY=(M,x,z)=>M.maul[0]-.06*Math.max(0,.36-z)-.10*x*x/.03*0+.012*ss(.25,.05,z);
function gliedForm(M,a,y,z,arm){const gl=(q,r)=>{let e=9;for(let i=0;i<q.length-1;i++)e=smin(e,kapsel(a,y,z,q[i],q[i+1],r[i],r[i+1]),.02);return e};
  const s0=(p,q,u)=>p.map((v,i)=>i?v:v),A=M.arm,B=M.bein;let d=gl([[A[0][0]*.55,A[0][1]+.02,A[0][2]-.01],A[0],A[1],A[2]],[M.ra[0]*1.1,...M.ra]);if(arm){d-=.0018*Math.max(0,rausch(a*42,y*42,z*42)-.1);return smax(d,.006-y,.006)}let o=smin(kapsel(a,y,z,B[0],B[1],M.rb[0],M.rb[1]*.85),ellipsoid(a,y,z,[lerp(B[0][0],B[1][0],.45),lerp(B[0][1],B[1][1],.45)-.01,lerp(B[0][2],B[1][2],.45)],[M.rb[0]*.95,M.rb[0]*1.02,.15]),.03),u=kapsel(a,y,z,B[1],B[2],M.rb[1]*.8,M.rb[2]);u=smin(u,ellipsoid(a,y,z,[lerp(B[1][0],B[2][0],.35),lerp(B[1][1],B[2][1],.35),lerp(B[1][2],B[2][2],.35)],[M.rb[1]*.9,M.rb[1]*.85,.13]),.03);const f=kapsel(a,y,z,B[2],B[3],M.rb[2],M.rb[3]);
  const kn=Math.hypot(a-B[1][0],y-B[1][1],z-B[1][2]),fe=Math.hypot(a-B[2][0],y-B[2][1],z-B[2][2]);let h=smin(o,u,.004+.05*ss(.16,.05,kn));h=smin(h,f,.004+.03*ss(.12,.04,fe));d=h;d-=.0018*Math.max(0,rausch(a*42,y*42,z*42)-.1);return smax(d,.006-y,.006)}
export const rueckenAbstand=(p,art='mini')=>form(MASS[art],'leib',true)(p.x,p.y,p.z);
function form(M,teil,roh){return(x,y,z)=>{const a=Math.abs(x);if(teil)if(teil!=='leib')return gliedForm(M,a,y,z,teil==='arm');
  let d=ellipsoid(x,y,z,...M.leib);d=smin(d,ellipsoid(x,y,z,...M.brust),.12);d=smin(d,ellipsoid(x,y,z,...M.kopf),.07);d=smin(d,ellipsoid(x,y,z,...M.nase),.09);
  d=smin(d,ellipsoid(a,y,z,[M.aug[0]*.92,M.aug[1]-.004,M.aug[2]],[M.ar*1.08,M.ar*1.02,M.ar*1.18]),.035);d=smax(d,-kugel(a,y,z,M.aug.map((v,i)=>i?v+(i===1?.004:.002):v+.010),M.ar*.90),.010);
  if(roh)return d;
  // Maulspalte mit kleiner Höhle dahinter, Nasenlöcher
  const my=maulY(M,x,z);if(z>.12){const tf=clamp(-d*.42-.002,0,.012);d=smax(d,-Math.max(Math.abs(y-my)-.0048-tf,.165-z),.003)}
  const ny=M.nase[0][1]+M.nase[1][1]*.55;d=smax(d,-ellipsoid(a,y,z,[M.nase[1][0]*.42,ny,M.nase[0][2]+M.nase[1][2]*.72],[.007,.006,.009]),.004);
  d-=.0022*Math.max(0,rausch(x*42,y*42,z*42)-.1)*ss(.12,.25,y);return smax(d,.006-y,.006)}}
function knochen(M){const k={rumpf:[null,[0,.24,-.10],[0,.25,.05],.12],becken:['rumpf',[0,.22,-.20],[0,.20,-.42],.12],kopf:['rumpf',[0,M.kopf[0][1]-.02,.14],[0,M.kopf[0][1],.45],.08],kiefer:['kopf',[0,M.maul[0]-.03,.15],[0,M.maul[0]-.05,.40],0],kehle:['rumpf',[0,.16,.16],[0,.15,.24],.02]};
  for(const [n,s] of[['l',1],['r',-1]]){const m=p=>[p[0]*s,p[1],p[2]],A=M.arm,B=M.bein;k['vo_'+n]=['rumpf',m(A[0]),m(A[1]),M.ra[0]*.6,s];k['vu_'+n]=['vo_'+n,m(A[1]),m(A[2]),M.ra[1]*.7,s];k['vf_'+n]=['vu_'+n,m(A[2]),m([A[2][0],.02,A[2][2]+.08]),.01,s];
    k['ho_'+n]=['becken',m(B[0]),m(B[1]),M.rb[0]*.55,s];k['hu_'+n]=['ho_'+n,m(B[1]),m(B[2]),M.rb[1]*.7,s];k['hf_'+n]=['hu_'+n,m(B[2]),m(B[3]),M.rb[2]*.7,s]}return k}
const GRUEN=[F('#4f9a2c'),F('#7fc23f'),F('#e9e3b4')],BRAUN=[F('#4a3526'),F('#80603f'),F('#d3c2a2'),F('#20150e')];
function farbe(M,art){const roh=form(M,'leib',true);return(x,y,z,nx,ny,nz)=>{const my=maulY(M,x,z);
  if(z>.15&&Math.abs(y-my)<.032&&roh(x,y,z)<-.007)return misch(art==='gruen'?F('#2c3a14'):F('#1d120c'),misch(F('#c9736a'),F('#5a1f1c'),ss(.36,.20,z)),ss(-.022,-.040,roh(x,y,z)));
  if(art==='gruen'){let c=misch(GRUEN[0],GRUEN[1],clamp(.5+.6*rausch(x*7,y*7,z*7)+.2*ny));c=misch(c,GRUEN[2],ss(.02,-.45,ny)*.95);const st=ss(.02,.008,Math.abs(y-(M.aug[1]-.075-.14*Math.max(0,.3-z))))*ss(.3,.6,Math.abs(nx))*(z<.35&&z>-.4?1:0);return misch(c,F('#f0e08a'),st*.8)}
  let n=rausch(x*9+3,y*9,z*9)+.5*rausch(x*21,y*21,z*21);let c=misch(BRAUN[0],BRAUN[1],clamp(.52+n*.55));c=misch(c,BRAUN[3],ss(.08,.30,rausch(x*13,y*13+7,z*13)+.4*rausch(x*31,y*31,z*31))*.72);
  const strich=ss(.007,.002,Math.abs(x))*(ny>.2?1:0)*ss(.50,.36,z);c=misch(c,BRAUN[2],strich*.42);
  const seite=ss(.25,.7,Math.abs(nx))*ss(-.35,0,ny)*ss(.45,.1,ny);c=misch(c,BRAUN[3],seite*.55*(z>-.4?1:0));
  const bauch=ss(-.05,-.5,ny);const fl=ss(-.05,.12,rausch(x*15,y*15+3,z*15));return misch(c,misch(BRAUN[2],BRAUN[3],fl*.8),bauch)}}
// feuchte, feinkörnige Haut mit Drüsenporen; netz = Größe der Körnung
function feucht(k,x={}){const m=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,clearcoat:.45,clearcoatRoughness:.30,...x});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRu;vec3 hz(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5);}
   float zell(vec3 p){vec3 i=floor(p-.5);float d=9.;for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++){vec3 g=i+vec3(a,b,c);vec3 r=g+.1+.8*hz(g)-p;d=min(d,dot(r,r));}return sqrt(d);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>\nfloat z1=zell(vRu*${k.toFixed(1)}),z2=zell(vRu*${(k*2.7).toFixed(1)});diffuseColor.rgb*=1.12-.30*smoothstep(.15,.75,z1)-.10*z2;`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(vColor.r>vColor.g*2.6){material.clearcoat=0.;material.roughness=.85;material.specularColor*=.25;}').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float h=-(z1*.55+z2*.2)*${(.42/k).toFixed(5)}*length(vec3(modelViewMatrix_s));float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2));}`)
  .replace('varying vec3 vRu;','varying vec3 vRu;varying vec3 modelViewMatrix_s;');
  s.vertexShader=s.vertexShader.replace('varying vec3 vRu;','varying vec3 vRu;varying vec3 modelViewMatrix_s;').replace('vRu=position;','vRu=position;modelViewMatrix_s=vec3(length(modelMatrix[0].xyz),0.,0.);')};m.customProgramCacheKey=()=>'feucht'+k;return m}
// Hand/Fuß: Ursprung am Gelenk, Finger nach +z, Unterseite y=0
function pfote(art,hinten){return merk('pfote'+art+hinten,()=>{const M=MASS[art],l=hinten?M.fuss:M.hand,w=hinten?[-.55,-.27,-.02,.22,.52]:[-.62,-.2,.2,.62],ll=hinten?[.42,.62,.82,1,.68]:[.72,.88,1,.74],r=hinten?.0125:.0120,dick=M.ball?.0260:.0150;
  const f=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,.020,.012],[.030,.020,.040]);w.forEach((a,i)=>{const L=l*ll[i],e=[Math.sin(a)*L,.011,Math.cos(a)*L],m=[Math.sin(a*1.1)*L*.5,.024,Math.cos(a*1.1)*L*.5];let q=smin(kapsel(x,y,z,[Math.sin(a)*.012,.018,.012],m,r*1.05,r*.9),kapsel(x,y,z,m,e,r*.9,r*.72),.006);q=smin(q,ellipsoid(x,y,z,[e[0],.012,e[2]],[dick,.0115,dick]),.006);d=smin(d,q,.014)});return smax(d,.0015-y,.003)};
  const c=farbe(M,art);return faerben(netz(f,[[-l*.8,-.004,-.05],[l*.8,.055,l*1.12]],.0052),(x,y,z,nx,ny)=>{const h=c(x+.3,.3,z,0,.8,0),t=art==='gruen'?F('#c9d06a'):F('#a98560');return misch(misch(h,t,ss(l*.55,l,Math.hypot(x,z))*.6),art==='gruen'?GRUEN[2]:BRAUN[2],ss(0,-.6,ny)*.7)})})}
export class Frosch extends Tier{
  constructor({art='mini',s=.2}={}){const M=MASS[art],my=(x,z)=>maulY(M,x,z);const mat=merk('fm'+art,()=>feucht(art==='gruen'?58:44,art==='gruen'?{roughness:.36}:{}));
    super({name:'frosch'+art,f:form(M),box:[[-.46,-.01,-.60],[.46,.56,.57]],s:.0082,knochen:knochen(M),bl:.075,farbe:farbe(M,art),mat,
      zwang:(x,y,z)=>{if(z>=.10&&Math.abs(x)<M.kopf[1][0]*1.12&&y>my(x,z)-.16){const u=ss(.10,.21,z);if(y<my(x,z)){const k=ss(.165,.29,z)*ss(my(x,z)-.16,my(x,z)-.08,y),r=1-k;return k>.99?[['kiefer',1]]:[['kiefer',k],['kopf',r*u*.7],[y<my(x,z)-.05?'kehle':'rumpf',r*(1-u*.7)]]}return u>.98?[['kopf',1]]:[['kopf',u],['rumpf',1-u]]}
        const q=ss(-.05,-.38,z);return[['rumpf',1-q],['becken',q]]},
      extra:[{f:form(M,'arm'),box:[[-.40,-.01,-.02],[.40,.36,.36]],s:.0078,nur:/^v[ouf]_/,bl:.05},{f:form(M,'bein'),box:[[-.48,-.01,-.62],[.48,.36,.14]],s:.0082,nur:/^h[ouf]_/,bl:.06}]});
    this.M=M;this.art=art;this.scale.setScalar(s);
    this.augen=[1,-1].map(q=>{const g=new T.Group();g.rotation.order='YXZ';const e=auge(M.ar*.94,{farbe:art==='gruen'?'#b9862c':'#7a4a22',pupille:'rund'});e.children[1].visible=false;const lin=merk('pup'+art,()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle=art==='gruen'?'#3b2a10':'#1c100a';x.fillRect(0,0,512,256);const G=x.createRadialGradient(128,128,16,128,128,58);if(art==='gruen'){G.addColorStop(0,'#f0cf6a');G.addColorStop(.55,'#c98f2c');G.addColorStop(1,'#3b2208')}else{G.addColorStop(0,'#c08a4a');G.addColorStop(.6,'#6b4020');G.addColorStop(1,'#1c100a')}x.fillStyle=G;x.beginPath();x.arc(128,128,58,0,7);x.fill();for(let i=0;i<220;i++){const a=zufall(i)*7,r=30+26*zufall(i,3);x.strokeStyle=`rgba(${art==='gruen'?'60,30,5':'20,8,2'},.45)`;x.lineWidth=1.2;x.beginPath();x.moveTo(128+Math.cos(a)*r*.6,128+Math.sin(a)*r*.6);x.lineTo(128+Math.cos(a+.2)*r,128+Math.sin(a+.2)*r);x.stroke()}x.fillStyle='#020101';x.beginPath();x.ellipse(128,128,art==='gruen'?36:27,art==='gruen'?17:22,0,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t});
      e.ball.material=merk('augm'+art,()=>new T.MeshPhysicalMaterial({map:lin,roughness:.06,clearcoat:1,clearcoatRoughness:.02}));g.add(e);
      const lidM=merk('lidm'+art,()=>new T.MeshPhysicalMaterial({color:art==='gruen'?'#6fae38':'#7a5636',roughness:.45,clearcoat:.6,side:T.DoubleSide}));const lid=(r,o)=>{const m=new T.Mesh(new T.SphereGeometry(M.ar*r,28,14,0,Math.PI*2,0,Math.PI/2),lidM);const p=new T.Group();p.add(m);g.add(p);return p};g.ob=lid(1.015);g.un=lid(1.0);g.e=e;
      this.dran('kopf',g,[(M.aug[0]+.010)*q,M.aug[1]+.004,M.aug[2]+.002]);g.rotation.set(-.12,(art==='gruen'?1.05:.98)*q,0);return g});
    this.pf={};for(const [n,q] of[['l',1],['r',-1]]){for(const [k,h,P,dreh] of[['v',0,M.arm[2],-.25],['h',1,M.bein[3],.22]]){const g=new T.Group();const m=new T.Mesh(pfote(art,h),mat);m.scale.x=q;m.position.y=0;m.castShadow=m.receiveShadow=true;g.add(m);const po=[P[0]*q,.0,P[2]];this.dran((k==='v'?'vf_':'hf_')+n,g,po);g.rotation.set(0,dreh*q,0);this.pf[k+n]=g}}
    const zm=merk('zungm',()=>new T.MeshPhysicalMaterial({color:'#d9736e',roughness:.3,clearcoat:.8}));this.zunge=new T.Mesh(new T.BufferGeometry(),zm);this.zunge.castShadow=true;this.zunge.frustumCulled=false;this.zunge.visible=false;this.sitz(0)}
  lid(u){for(const g of this.augen){g.ob.rotation.set(lerp(-1.12,.10,u),0,0);g.un.rotation.set(Math.PI+lerp(.95,.10,u),0,0)}return this}
  blick(x,y){this.augen.forEach((g,i)=>g.e.rotation.set(-y,x,0));return this}
  maul(u){this.k.kiefer.rotation.x=u*.46;this.k.kopf.rotation.x-=u*.14;return this}
  // Sitzen mit Atmen und Kehlenpumpen. nick = Kopf, hoch = Vorderkörper heben
  sitz(t,{blinzel=true,atem=1,nick=0,seite=0,hoch=0,lid=0}={}){this.null();const k=this.k,a=Math.sin(t*3.2);k.rumpf.scale.set(1+.012*a*atem,1+.014*a*atem,1);k.rumpf.rotation.x=-hoch;k.kopf.rotation.set(nick,seite,0);k.kehle.position.y+=-.010*atem*Math.pow(Math.sin(t*9),2);k.kehle.position.z+=.004*atem*Math.sin(t*9)**2;
    const c=(t+.7)%2.6,b=blinzel?Math.max(0,1-Math.abs(c-.12)/.10):0;this.lid(Math.max(lid,b));this.blick(.10*Math.sin(t*.9),.04*Math.sin(t*1.3));this.zunge.visible=false;if(hoch)this.fuesse();return this}
  // Füße in Ruhelage auf dem Boden halten (lokal), off = {vl:[x,y,z],…}
  fuesse(off={},nur){this.updateMatrixWorld(true);const Q=this.getWorldQuaternion(new T.Quaternion()),M=this.M;for(const [n,q] of[['l',1],['r',-1]]){for(const [e,P] of[['v',M.arm],['h',M.bein]]){if(nur&&!nur.includes(e))continue;const o=off[e+n]||off[e]||[0,0,0],z=this.p((P[2][0]+o[0])*q,P[2][1]+o[1],P[2][2]+o[2]);const pol=e==='v'?V(.7*q,.2,-.6):V(.55*q,.55,.75);this.ik(e+'o_'+n,e+'u_'+n,z,pol.applyQuaternion(Q),e==='v'?[.6*q,-.1,-.5]:[.6*q,.45,.7]);const w=(o[3]||0);this.welt(e+'f_'+n,Q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(w,(o[4]||0)*q,0))))}}return this}
  // Sprung: u 0..1, von/nach Weltpunkte [x,y,z], Blickrichtung aus dem Weg; Streckung der Hinterbeine
  sprung(u,von,nach,h=.4,{gier}={}){const g=gier??Math.atan2(nach[0]-von[0],nach[2]-von[2]);u=clamp(u);const vor=ss(0,.16,u),f=clamp((u-.16)/.68),land=ss(.84,1,u);const s=this.scale.x;this.null();this.zunge.visible=false;const w=[0,1,2].map(i=>lerp(von[i],nach[i],f));w[1]+=4*h*f*(1-f);
    const st=u<.16?vor*.35:lerp(1,0,ss(.45,.95,f))*ss(0,.10,f)+.35*(1-ss(0,.10,f)),nk=u<.16?-.30*vor:lerp(-.55,.30,ss(0,1,f))*(1-land);this.position.set(w[0],w[1]-(u<.16?.02*s*Math.sin(vor*Math.PI):0),w[2]);this.rotation.set(nk,g,0,'YXZ');this.updateMatrixWorld(true);
    if(u>.16&&f<1)this.fuesse({h:[-.13*st,-.02*st,-.62*st,1.35*st,.0],v:[-.02,-.02-.07*Math.sin(f*Math.PI),.10*ss(.3,.9,f)-.16*(1-ss(0,.5,f)),.5*Math.sin(f*Math.PI)]});this.lid(f>0&&f<1?.25:0);return this}
  // Zunge zum Weltpunkt: u 0..1..0 Ausfahren, liefert Spitze (Welt)
  zungeZu(ziel,u){const z=this.zunge;if(!z.parent&&this.parent)this.parent.add(z);if(u<=.001){z.visible=false;return null}this.updateMatrixWorld(true);const M=this.M,a=this.punkt('kiefer',[0,M.maul[0]-.018,.30]),m=this.punkt('kiefer',[0,M.maul[0]+.005,.46]),e=ziel.isVector3?ziel:V(...ziel),s=this.getWorldScale(V()).x,sp=m.clone().lerp(e,u),mi=m.clone().lerp(sp,.5).add(V(0,.05*s*u,0));const inv=this.parent.matrixWorld.clone().invert(),K=new T.CatmullRomCurve3([a,m,mi,sp].map(p=>p.clone().applyMatrix4(inv)));
    const n=26,q=12,fr=K.computeFrenetFrames(n,false),P=[],I=[];for(let i=0;i<=n;i++){const v=i/n,p=K.getPointAt(v),r=s*(.030*(1-.55*Math.sin(v*Math.PI)*u)+.020*Math.exp(-(((v-.95)/.07)**2)))*(i===n?0:Math.min(1,Math.sqrt((1-v)*14)));for(let j=0;j<=q;j++){const w=j/q*2*Math.PI,x=Math.cos(w)*r,y=Math.sin(w)*r;P.push(p.x+fr.normals[i].x*x+fr.binormals[i].x*y,p.y+fr.normals[i].y*x+fr.binormals[i].y*y,p.z+fr.normals[i].z*x+fr.binormals[i].z*y)}}
    for(let i=0;i<n;i++)for(let j=0;j<q;j++){const A=i*(q+1)+j,B=A+q+1;I.push(A,A+1,B,A+1,B+1,B)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();z.geometry.dispose();z.geometry=g;z.visible=true;return sp}
}
