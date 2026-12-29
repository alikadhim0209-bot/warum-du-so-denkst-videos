// Das rohe Brathuhn: sauber, ohne Kopf, blass rosig mit Gänsehaut. Ursprung = Griff am Bein, hängt nach -y, Brust nach +z
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {netz,faerben,smin,smax,ellipsoid,kapsel,rausch} from '../../engine/sdf.js';
const {sin,cos,abs,exp,PI}=Math,ME=V(.030,-.290,0);
let G0=null,G1=null,GK=null;
const bein=(x,y,z,A,K,H)=>{let d=smin(kapsel(x,y,z,A,K,.0125,.037),kapsel(x,y,z,K,H,.040,.046),.03);const kn=Math.min(Math.hypot(x-A[0]-.006,y-A[1]-.004,z-A[2])-.0125,Math.hypot(x-A[0]+.007,y-A[1]-.002,z-A[2]-.002)-.012);return smin(d,kn,.008)};
const FREI=[[.176,-.330,.085],[.128,-.236,.050],[.088,-.222,.012]];
const rumpf=(x,y,z)=>{let d=smin(ellipsoid(x,y,z,[.030,-.292,-.006],[.080,.118,.072]),ellipsoid(x,y,z,[.030,-.330,.026],[.074,.088,.062]),.05);
  // Brustbein: zarte Kante mit zwei Polstern
  d+=.0045*exp(-(((x-.030)/.010)**2))*stufe(-.22,-.28,y)*stufe(.03,.06,z)*stufe(-.43,-.40,y);
  d=smin(d,kapsel(x,y,z,[.030,-.200,-.032],[.030,-.158,-.052],.026,.011),.03);
  // Halsstummel: Haut zusammengefaltet
  d=smin(d,kapsel(x,y,z,[.030,-.395,.004],[.030,-.440,.014],.032,.019),.035);
  // Flügel, am Körper angelegt
  for(const s of [1,-1]){const X=(x-.030)*s;let f=smin(kapsel(X,y,z,[.066,-.372,.0],[.104,-.312,-.014],.022,.017),kapsel(X,y,z,[.104,-.312,-.014],[.100,-.384,.016],.017,.0125),.014);f=smin(f,kapsel(X,y,z,[.100,-.384,.016],[.086,-.432,.030],.012,.006),.012);d=smin(d,f,.010)}
  return d};
const form=(x,y,z)=>{let d=rumpf(x,y,z);d=smin(d,bein(x,y,z,[0,0,0],[-.012,-.122,.012],[-.030,-.215,.004]),.014);d=smin(d,bein(x,y,z,...FREI),.014);
  // Hautfalten und feine Unruhe
  return d+.0011*rausch(x*46,y*46,z*46)+.0012*sin(y*210+3*rausch(x*20,y*20,z*20))*stufe(-.385,-.425,y)};
const farb=(x,y,z,nx,ny,nz)=>{const c=new T.Color('#e8b79d'),ro=new T.Color('#d98f7e'),ge=new T.Color('#efcf9f'),hell=new T.Color('#f3d3c0'),kn=new T.Color('#e9d8c8');const n=.5+.5*rausch(x*15,y*15,z*15),e=.0065,oc=clamp(form(x+nx*e*1.8,y+ny*e*1.8,z+nz*e*1.8)/(e*1.8));
  c.lerp(hell,.55*n);c.lerp(ge,.45*stufe(.45,.8,.5+.5*rausch(x*9+4,y*9,z*9)));c.lerp(ro,.75*(1-oc));c.lerp(ro,.22*stufe(.55,.9,.5+.5*rausch(x*22+9,y*22,z*22)));
  for(const A of [[0,0,0],FREI[0]]){const d=Math.hypot(x-A[0],y-A[1],z-A[2]);c.lerp(ro,.45*exp(-(((d-.030)/.012)**2)));c.lerp(kn,stufe(.022,.012,d))}return c};
export function hautMat(){const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.46,clearcoat:.22,clearcoatRoughness:.35,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color('#ffb9a0')});
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vHu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHu=position;');s.fragmentShader=`varying vec3 vHu;
vec3 hH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float pore(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 o=hH(i+g)*.6+.2;d=min(d,length(g+o-f));}return smoothstep(.42,.05,d);}
`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat po=pore(vHu*150.);diffuseColor.rgb*=1.-.10*po;').replace('#include <emissivemap_fragment>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),a=cross(py,normal),b=cross(normal,px);float h0=po,hx=dFdx(po),hy=dFdy(po),dt=dot(px,a)*faceDirection;float w=clamp(.0024/(length(px)+1e-6)*.35,0.,1.);normal=normalize(abs(dt)*normal-sign(dt)*(hx*a+hy*b)*.0011*w);}
#include <emissivemap_fragment>`)};return m}
const geo=()=>G0??=faerben(netz(form,[[-.098,-.485,-.102],[.207,.03,.125]],.0036),farb);
export function huhn(b,{schatten=true}={}){const g=new T.Group(),m=new T.Mesh(geo(),hautMat());m.castShadow=schatten;m.receiveShadow=true;g.add(m);g.netz=m;g.mitte=ME.clone();if(b)b.add(g);
  // Griffpunkt in der Welt, Richtung der hängenden Achse (Einheitsvektor nach unten), Brustrichtung
  g.setze=(P,ab=V(0,-1,0),brust=V(0,0,1))=>{const y=ab.clone().normalize().negate(),z=brust.clone();z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);g.position.copy(P);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));g.updateMatrixWorld(true);return g};
  g.w=(x,y,z)=>g.localToWorld(V(x,y,z));return g}
// einzelnes Bein (für den Korb): Ursprung = Hüfte, Knochen nach +y
export function beinchen(b){GK??=faerben(netz((x,y,z)=>bein(x,y,z,[0,.215,0],[.012,.095,.010],[0,0,0])+.0011*rausch(x*46,y*46,z*46),[[-.07,-.065,-.07],[.075,.245,.075]],.0036),(x,y,z,nx,ny,nz)=>{const c=new T.Color('#e8b79d');c.lerp(new T.Color('#f3d3c0'),.5*(.5+.5*rausch(x*15,y*15,z*15)));const d=Math.hypot(x,y-.215,z);c.lerp(new T.Color('#d98f7e'),.5*exp(-(((d-.03)/.012)**2)));c.lerp(new T.Color('#e9d8c8'),stufe(.022,.012,d));return c});const m=new T.Mesh(GK,hautMat());m.castShadow=m.receiveShadow=true;b.add(m);return m}
// Bleistiftbild des echten Huhns: einmal gerechnet, dann schraffiert. Liefert eine Leinwand 512x640, durchsichtig
let BILD=null;
export function bleistift(b){if(BILD)return BILD;const W=512,H=640,r=b.r,rt=new T.WebGLRenderTarget(W,H,{samples:4}),s=new T.Scene(),m=new T.Mesh(geo(),new T.MeshStandardMaterial({color:'#ffffff',roughness:.9}));s.add(m,new T.HemisphereLight('#ffffff','#8a8a8a',.55));const l=new T.DirectionalLight('#fff',2.6);l.position.set(-1,1.3,1.4);s.add(l);const c=new T.OrthographicCamera(-.17,.17,.2125,-.2125,.1,3);c.position.set(.055,-.222,1);c.lookAt(.055,-.222,0);m.rotation.y=-.12;
  const alt=r.getRenderTarget(),tm=r.toneMapping,ca=r.getClearAlpha(),cc=r.getClearColor(new T.Color()),sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.toneMapping=T.NoToneMapping;r.setRenderTarget(rt);r.setClearColor('#000',0);r.clear();r.render(s,c);const D=new Uint8Array(W*H*4);r.readRenderTargetPixels(rt,0,0,W,H,D);r.setRenderTarget(alt);r.toneMapping=tm;r.setClearColor(cc,ca);r.shadowMap.autoUpdate=sh;rt.dispose();
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),I=g.createImageData(W,H),L=(x,y)=>{x=clamp(x,0,W-1)|0;y=clamp(y,0,H-1)|0;const i=((H-1-y)*W+x)*4;return[D[i]/255,D[i+3]/255]};const h=(a,q)=>{const v=sin(a*12.9898+q*78.233)*43758.5453;return v-Math.floor(v)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const [v,a]=L(x,y),i=(y*W+x)*4;let k=0;if(a>.4){const sc=1-Math.pow(clamp(v*1.25),.8);const l1=.5+.5*sin((x+y*.9)*.95+2*h(Math.floor((x+y*.9)/6.6),3)),l2=.5+.5*sin((x*.9-y)*.95);k=clamp(sc*1.15-.10)*(.55+.45*l1);if(sc>.5)k+=(sc-.5)*.7*l2;const kx=L(x+3,y)[0]-L(x-3,y)[0],ky=L(x,y+3)[0]-L(x,y-3)[0];k+=clamp(Math.hypot(kx,ky)*1.5-.12)*.8}const e=[L(x+2,y)[1],L(x-2,y)[1],L(x,y+2)[1],L(x,y-2)[1]];if(Math.max(...e,a)-Math.min(...e,a)>.4)k=1;k*=.82+.18*h(x,y);I.data[i]=52;I.data[i+1]=50;I.data[i+2]=56;I.data[i+3]=clamp(k)*255}
  g.putImageData(I,0,0);return BILD=cv}
