import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {Tier,F,misch,ss,auge,merk} from './tier.js';
// Tokeh, sitzt auf der Fläche y=0, Kopf nach +z, Länge ca. 1,2 (stark vergrößert)
const vB=[[.075,.07,.14],[.175,.10,.10],[.235,.032,.185]],hB=[[.06,.065,-.17],[.185,.095,-.115],[.235,.032,-.215]];
const VF=[.25,.018,.205],HF=[.25,.018,-.225];
const SCHW=[[0,.062,-.22],[.0,.052,-.36],[.02,.04,-.50],[.07,.03,-.63],[.135,.022,-.74]],SR=[.05,.044,.034,.023,.008];
const f=(x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(x,y,z,[0,.075,-.01],[.095,.058,.20]);d=smin(d,ellipsoid(x,y,z,[0,.068,-.17],[.066,.05,.09]),.05);d=smin(d,kapsel(x,y,z,[0,.082,.12],[0,.088,.24],.058,.054),.05);
  d=smin(d,ellipsoid(x,y,z,[0,.088,.315],[.078,.047,.10]),.04);d=smin(d,ellipsoid(a,y,z,[.05,.076,.275],[.040,.040,.055]),.035);d=smin(d,ellipsoid(x,y,z,[0,.078,.405],[.047,.035,.062]),.035);
  d=smin(d,ellipsoid(a,y,z,[.054,.118,.345],[.027,.024,.032]),.018);d=smax(d,-kugel(a,y,z,[.071,.121,.352],.0235),.006);
  d+=.0035*Math.exp(-(((y-.071-.03*Math.max(0,.33-z))/.0035)**2))*(z>.25?1:0); // Maulspalte
  d=smax(d,-ellipsoid(a,y,z,[.019,.095,.458],[.0045,.004,.006]),.003);d=smax(d,-ellipsoid(a,y,z,[.093,.088,.252],[.010,.013,.008]),.005);
  for(let i=0;i<4;i++)d=smin(d,kapsel(x,y,z,SCHW[i],SCHW[i+1],SR[i],SR[i+1]),.012);if(z<-.25)d+=.002*Math.sin(z*150);
  const L=(q,F0,r)=>{let e=smin(kapsel(a,y,z,q[0],q[1],r[0],r[1]),kapsel(a,y,z,q[1],q[2],r[1]*.95,r[2]),.015);return smin(e,ellipsoid(a,y,z,F0,[.031,.0135,.031]),.018)};
  d=smin(d,L(vB,VF,[.034,.024,.015]),.03);d=smin(d,L(hB,HF,[.042,.030,.016]),.03);
  const o=ss(.03,.07,y);d-=.0032*o*Math.max(0,rausch(x*62,y*62,z*62)-.25);return smax(d,.0035-y,.004)};
const K={rumpf:[null,[0,.07,-.02],[0,.07,.05],.07],becken:['rumpf',[0,.068,-.08],[0,.066,-.18],.05],brust:['rumpf',[0,.075,.06],[0,.08,.15],.055],kopf:['brust',[0,.085,.20],[0,.088,.38],.05]};
SCHW.slice(0,4).forEach((p,i)=>K['s'+i]=[i?'s'+(i-1):'becken',p,SCHW[i+1],SR[i]*.6]);
for(const [n,s] of[['l',1],['r',-1]]){const m=p=>[p[0]*s,p[1],p[2]];for(const [e,B,FF] of[['v',vB,VF],['h',hB,HF]]){K[e+'o_'+n]=[e==='v'?'brust':'becken',m(B[0]),m(B[1]),.022,s];K[e+'u_'+n]=[e+'o_'+n,m(B[1]),m(B[2]),.014,s];K[e+'f_'+n]=[e+'u_'+n,m(B[2]),m(FF),.02,s]}}
const BL=F('#6f8ea3'),DU=F('#3f5668'),OR=F('#e0622a'),HE=F('#cfdde2'),BA=F('#e6ddd0');
function farbe(x,y,z,nx,ny,nz){let c=misch(DU,BL,clamp(.6+rausch(x*9,y*9,z*9)*.6));
  // Punktmuster aus Zellen
  const g=.040;let best=9,bi=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const X=Math.floor(x/g)+i,Y=Math.floor(y/g)+j,Z=Math.floor(z/g)+k,h=X*17+Y*131+Z*57,px=(X+.2+.6*zufall(h,1))*g,py=(Y+.2+.6*zufall(h,2))*g,pz=(Z+.2+.6*zufall(h,3))*g,q=Math.hypot(x-px,y-py,z-pz)/(.55+.6*zufall(h,4));if(q<best){best=q;bi=zufall(h,5)}}
  c=misch(c,bi>.42?OR:HE,ss(.0125,.0095,best));if(z<-.3){const st=ss(-.2,.35,Math.sin(z*42));c=misch(c,HE,st*.55)}
  c=misch(c,BA,ss(-.1,-.65,ny)*ss(.07,.045,y));const s=.88+.2*rausch(x*90,y*90,z*90);return c.map(v=>v*s)}
// Einzelner Zeh, Länge 1 entlang +z, Unterseite y=0; mit Lamellen
export function zehForm(x,y,z){let d=kapsel(x,y,z,[0,.12,-.1],[0,.13,.40],.095,.085);let p=ellipsoid(x,y,z,[0,.075,.62],[.205,.078,.37]);d=smin(d,p,.08);d=smin(d,kapsel(x,y,z,[0,.13,.75],[0,.135,1.0],.05,.026),.05);
  const boden=.012;const w=Math.exp(-(((z-.62)/.33)**8));const zz=z+x*x*1.6;d=smax(d,boden-y,.012);if(y<.06&&w>.01)d=Math.max(d,(.012+.03*w*Math.pow(.5+.5*Math.sin(zz*2*Math.PI/.052),1.5))-y-.012);return d}
export function zehGeo(fein=.0125){return merk('zeh'+fein,()=>faerben(netz(zehForm,[[-.25,-.02,-.22],[.25,.26,1.06]],fein),(x,y,z,nx,ny)=>{const zz=z+x*x*1.6,l=.5+.5*Math.sin(zz*2*Math.PI/.052),pad=Math.exp(-(((z-.62)/.35)**8));if(ny<.1&&y<.07){const c=misch(F('#f2e3d3'),F('#a9836f'),l*pad*.85);return c}let c=misch(DU,BL,clamp(.65+.5*rausch(x*9,y*9,z*9)));c=misch(c,OR,ss(.45,.6,rausch(x*13+3,y*13,z*13)));return misch(F('#e6ddd0'),c,ss(-.1,.35,ny))}))}
const WINKEL={v:[-1.25,-.55,.05,.65,1.35],h:[-.75,-.1,.5,1.1,2.0]};
// Körnige Schuppenhaut im Shader (Ruhelage-Koordinaten)
export function schuppen(m,k){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRu;vec3 hz(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5);}float zell(vec3 p){vec3 i=floor(p-.5);float d=9.;for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++){vec3 g=i+vec3(a,b,c);vec3 r=g+.1+.8*hz(g)-p;d=min(d,dot(r,r));}return sqrt(d);}')
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat zl=zell(vRu*'+k.toFixed(1)+');diffuseColor.rgb*=1.08-.26*smoothstep(.2,.75,zl);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float h=-zl*.0022;float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2));}')};return m}
export class Gecko extends Tier{
  constructor(){super({name:'gecko',f,box:[[-.31,-.005,-.77],[.31,.17,.49]],s:.0058,knochen:K,bl:.045,farbe,mat:schuppen(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.25,clearcoatRoughness:.4}),170)});
    const zg=zehGeo(.02),zm=merk('zm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55}));this.zehen={};
    for(const [n,s] of[['l',1],['r',-1]])for(const [e,FF] of[['v',VF],['h',HF]]){const A=this.zehen[e+n]=[];WINKEL[e].forEach((w,i)=>{const g=new T.Group();g.rotation.order='YXZ';const a=Math.PI/2-w*1.0-(e==='h'?.55:-.0);const W=e==='v'?Math.PI/2-w:Math.PI/2+w-.55;this.dran(e+'f_'+n,g,[FF[0]*s,0.0005,FF[2]]);g.rotation.y=W*s;g.w=W*s;const m=new T.Mesh(zg,zm);const l=.088*[.82,1,1.06,1.02,.8][i];m.scale.set(l*1.12,l*.95,l);m.position.set(0,0,.016);m.castShadow=m.receiveShadow=true;g.add(m);A.push(g)})}
    this.augen=[1,-1].map(s=>{const g=auge(.0245,{farbe:'#d99a2b',pupille:'gold'});this.dran('kopf',g,[.067*s,.121,.351]);g.rotation.set(-.15,1.05*s,0);return g})}
  rolle(q,r,i=null){this.zehen[q].forEach((g,j)=>{if(i===null||i===j)g.rotation.x=-r})}
  // ph Gangphase; Füße bleiben auf der Fläche (lokale y=0). heben: {vl:0..1}
  gang(ph=null,{schritt=.22,hub=.05,heben={}}={}){this.updateMatrixWorld(true);const q=this.getWorldQuaternion(new T.Quaternion()),off={vl:0,hr:.06,vr:.5,hl:.56};
    for(const [n,s] of[['l',1],['r',-1]])for(const [e,B,Bk] of[['v',vB,1],['h',hB,-1]]){let dz=0,dy=(heben[e+n]||0)*hub,yaw=0,ro=(heben[e+n]||0)*1.1;if(ph!==null){const p=((ph+off[e+n])%1+1)%1,st=.6;if(p<st)dz=schritt*(.5-p/st);else{const u=(p-st)/(1-st);dz=schritt*(-.5+u*u*(3-2*u));dy=hub*Math.sin(u*Math.PI);ro=1.1*Math.sin(clamp(u*1.15)*Math.PI)}}
      this.rolle(e+n,ro);const z=[B[2][0]*s,B[2][1]+dy,B[2][2]+dz];this.ik(e+'o_'+n,e+'u_'+n,this.p(...z),V(.5*s,.9,-.1*Bk).applyQuaternion(q),[.3*s,1,0]);this.welt(e+'f_'+n,q.clone())}return this}
  laufen(ph,o){const w=ph*2*Math.PI,k=this.k;k.brust.rotation.y=.20*Math.sin(w);k.becken.rotation.y=-.22*Math.sin(w);k.kopf.rotation.y=-.18*Math.sin(w);for(let i=0;i<4;i++)k['s'+i].rotation.y=.22*Math.sin(w-1-i*.8);return this.gang(ph,o)}
  schwanz(t,a=.12){for(let i=0;i<4;i++)this.k['s'+i].rotation.y=a*Math.sin(t*2.4-i*.8);return this}
}
