// Erdkugel und Schnittmodell mit echten Küstenlinien (land.js: Natural Earth 1:50 Mio., gemeinfrei, Paket world-atlas).
// Kartenmalerei nach videos/23-blutgefaesse/teile.js. Achse +y = Norden, Drehung +y = nach Osten.
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import LAND from './land.js';
const PI=Math.PI,G=PI/180;
export const ort=(lat,lon)=>{const p=(lon+180)*G,l=lat*G;return V(-Math.cos(p)*Math.cos(l),Math.sin(l),Math.sin(p)*Math.cos(l))};
const bogen=(a,b)=>{let d=Math.abs(a-b)%360;return d>180?360-d:d};
const fleck=(la,lo,L)=>L.reduce((m,[a,o,ra,ro])=>{const d=Math.hypot((la-a)/ra,bogen(lo,o)/ro);return Math.max(m,1-stufe(.55,1.15,d))},0);
const WUESTE=[[23,5,12,28],[23,46,11,14],[-25,132,9,16],[42,103,6,16],[-23,18,8,6],[31,63,7,9],[34,-112,8,9],[-24,-69,9,3],[-45,-69,7,4],[40,60,6,10]];
const REGEN=[[-5,-62,13,14],[0,22,7,12],[2,112,11,18],[14,-88,7,7],[15,102,9,9],[12,76,8,4]];
const BERGE=[[[34,72],[30,80],[28,88],[29,97]],[[44,7],[46.5,10],[47,14]],[[60,-140],[50,-118],[40,-108],[30,-104],[18,-98]],[[8,-74],[-8,-77],[-20,-67],[-33,-70],[-50,-73]],[[42,43],[36,52],[30,55]],[[42,75],[44,85],[50,92]],[[34,97],[30,100],[25,100]],[[60,60],[66,60]],[[10,38],[0,37],[-8,35]],[[61,8],[67,16]],[[34,-5],[36,5]],[[-28,30],[-31,28]],[[-6,141],[-4,137]],[[35,138],[43,143]]];
const berg=(la,lo)=>{let m=0;for(const L of BERGE)for(let i=1;i<L.length;i++){const [a,b]=[L[i-1],L[i]],c=Math.cos(la*G),dx=(b[1]-a[1])*c,dy=b[0]-a[0],px=((lo-a[1]+540)%360-180)*c,py=la-a[0],h=clamp((px*dx+py*dy)/(dx*dx+dy*dy)),d=Math.hypot(px-dx*h,py-dy*h);m=Math.max(m,Math.exp(-d*d/14))}return m};
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*rausch(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s};
let EK=null;
function karten(){if(EK)return EK;const W=4096,H=2048,w=1024,h=512;const cv=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
  // Ringe über die Datumsgrenze (Tschukotka, Wrangelinsel) abwickeln und beidseitig zeichnen
  const RING=LAND.map(r=>{const o=[r[0],r[1]];let v=0;for(let i=2;i<=r.length;i+=2){const j=i%r.length,d=r[j]-r[i-2];if(d>1800)v-=3600;else if(d<-1800)v+=3600;if(j)o.push(r[j]+v,r[j+1])}const quer=v===0&&o.some((x,i)=>!(i&1)&&Math.abs(x)>1801);return v===0?[o,quer]:[r,false]});
  const pfad=(g,W,H)=>{g.beginPath();for(const [r,quer] of RING)for(const s of quer?[-3600,0,3600]:[0]){for(let i=0;i<r.length;i+=2){const x=((r[i]+s)/10+180)/360*W,y=(90-r[i+1]/10)/180*H;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}};
  const mk=cv(w,h),mg=mk.getContext('2d',{willReadFrequently:true});mg.fillStyle='#000';mg.fillRect(0,0,w,h);mg.fillStyle='#fff';pfad(mg,w,h);mg.fill('evenodd');const maske=mg.getImageData(0,0,w,h).data;
  const lc=cv(w,h),oc=cv(w,h),hc=cv(w,h),L=lc.getContext('2d'),O=oc.getContext('2d'),HH=hc.getContext('2d'),dl=L.createImageData(w,h),dox=O.createImageData(w,h),dh=HH.createImageData(w,h),hoehe=new Float32Array(w*h);
  const C=s=>{const c=new T.Color(s).getRGB({},T.SRGBColorSpace);return[c.r*255,c.g*255,c.b*255]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const gr=C('#5c9a38'),dg=C('#2c6e35'),tr=C('#1f6b34'),sa=C('#dcb26a'),sr=C('#c98a4a'),tu=C('#8f9a63'),ei=C('#f4f8fb'),fe=C('#8b7355'),o1=C('#0c4a94'),o2=C('#1668b4');
  for(let j=0;j<h;j++){const la=90-(j+.5)/h*180;for(let i=0;i<w;i++){const lo=(i+.5)/w*360-180,p=ort(la,lo),n=fbm(p.x*5+3,p.y*5,p.z*5),n2=fbm(p.x*19,p.y*19+7,p.z*19,3),k=(j*w+i)*4,al=Math.abs(la);
      const d=fleck(la+n*9,lo+n*9,WUESTE),re=fleck(la+n*6,lo,REGEN),b=berg(la,lo);let c=mix(gr,dg,clamp(.4+n*1.6));c=mix(c,dg,stufe(48,58,la)*.7);c=mix(c,tr,re);c=mix(c,mix(sa,sr,clamp(.4+n2*2)),d);c=mix(c,tu,stufe(60,70,al));c=mix(c,fe,clamp(b*1.1+n2*.7)*.9*(b>.2?1:0));c=mix(c,ei,Math.max(stufe(70,77,al+n*10),stufe(.72,.95,b+n2*.6)));if(la>60&&lo>-58&&lo<-18)c=ei;if(la<-61)c=ei;const f=1+n2*.45;for(let q=0;q<3;q++)dl.data[k+q]=c[q]*f;dl.data[k+3]=255;
      const oz=mix(o1,o2,clamp(.5+n*1.4));for(let q=0;q<3;q++)dox.data[k+q]=oz[q];dox.data[k+3]=255;
      const lnd=maske[k]/255,hh=lnd*(.22+.75*b*(.75+n2*1.4)+.22*Math.max(0,n+.15));hoehe[j*w+i]=hh;const v=clamp(hh)*255;dh.data[k]=dh.data[k+1]=dh.data[k+2]=v;dh.data[k+3]=255}}
  L.putImageData(dl,0,0);O.putImageData(dox,0,0);HH.putImageData(dh,0,0);
  const c=cv(W,H),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(oc,0,0,W,H);
  for(const [br,fa] of [[34,'rgba(70,190,215,.10)'],[20,'rgba(80,205,220,.16)'],[9,'rgba(130,230,230,.30)']]){g.strokeStyle=fa;g.lineWidth=br;g.lineJoin='round';pfad(g,W,H);g.stroke()}
  g.save();pfad(g,W,H);g.clip('evenodd');g.drawImage(lc,0,0,W,H);g.strokeStyle='rgba(236,214,160,.55)';g.lineWidth=5;pfad(g,W,H);g.stroke();g.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;
  const rc=cv(2048,1024),r=rc.getContext('2d');r.fillStyle='rgb(0,88,0)';r.fillRect(0,0,2048,1024);r.fillStyle='rgb(0,225,0)';pfad(r,2048,1024);r.fill('evenodd');const rt=new T.CanvasTexture(rc);rt.wrapS=T.RepeatWrapping;const bt=new T.CanvasTexture(hc);bt.wrapS=T.RepeatWrapping;
  const probe=(la,lo)=>{const x=((lo+180)/360*w-.5+w)%w,y=clamp((90-la)/180*h-.5,0,h-1.01),i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,q=(a,b)=>hoehe[b*w+a%w];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)};
  return EK={t,rt,bt,probe,land:(la,lo)=>maske[(clamp(Math.floor((90-la)/180*h),0,h-1)*w+((Math.floor((lo+180)/360*w)%w)+w)%w)*4]>128}}

// Weltwinkel θ (0 = zur Kamera +z, + nach rechts/Osten) eines Längengrads -> Drehung der Kugel
export const drehFuer=(lon,th)=>(th-90-lon)*G;
const matErde=()=>{const K=karten();return new T.MeshStandardMaterial({map:K.t,roughness:.86,bumpMap:K.bt,bumpScale:2})};
export function luft(r,k=1){return new T.Mesh(new T.SphereGeometry(r*1.045,96,64),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,uniforms:{k:{value:k},s:{value:V(-1,0,.2)}},vertexShader:'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);w=normalize(mat3(modelMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k;uniform vec3 s;varying vec3 n,v,w;void main(){float f=pow(clamp(-dot(n,v)*3.0,0.,1.),2.4);float d=smoothstep(-.35,.45,dot(w,normalize(s)));gl_FragColor=vec4(vec3(.16,.42,1.)*f*k*(.06+d),0.);}'}))}
export function erde(b,r=2){const g=new T.Group(),I=new T.Group();g.add(I);b.add(g);const m=new T.Mesh(new T.SphereGeometry(r,256,128),matErde());I.add(m);g.innen=I;g.luft=luft(r);g.add(g.luft);g.mat=m.material;g.r=r;g.ort=(la,lo,h=0)=>ort(la,lo).multiplyScalar(r+h);return g}
// Scheiben zwischen den Breiten B[i]..B[i+1]; Schnittflächen zeigen den Aufbau; Rand leuchtet
export function scheiben(b,r,B,{ring=.012,farbe='#ffd21f'}={}){const g=new T.Group(),I=new T.Group();g.add(I);b.add(g);const M=matErde(),S=[];
  const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');for(const [q,f] of [[1,'#8a5a3a'],[.985,'#c4552a'],[.93,'#d9662c'],[.80,'#e67f33'],[.66,'#ee9a3e'],[.54,'#f4b24a'],[.38,'#f8cb62'],[.2,'#ffe6a0']]){x.fillStyle=f;x.beginPath();x.arc(512,512,512*q,0,7);x.fill()}const im=x.getImageData(0,0,1024,1024),d=im.data;for(let i=0;i<d.length;i+=4){const X=(i/4)%1024,Y=(i/4/1024)|0,n=1+.16*rausch(X*.02,Y*.02,2)+.10*rausch(X*.07,Y*.07,5);d[i]*=n;d[i+1]*=n;d[i+2]*=n}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const K=new T.MeshStandardMaterial({map:t,roughness:.8});
  for(let i=0;i<B.length-1;i++){const s=new T.Group();I.add(s);const t0=(90-B[i+1])*G,t1=(90-B[i])*G,ge=new T.SphereGeometry(r,192,24,0,2*PI,t0,t1-t0),u=ge.attributes.uv;for(let k=0;k<u.count;k++)u.setY(k,1-(t0+(1-u.getY(k))*(t1-t0))/PI);const m=new T.Mesh(ge,M);m.castShadow=m.receiveShadow=true;s.add(m);
    const kappe=(la,oben)=>{const R=r*Math.cos(la*G),y=r*Math.sin(la*G);if(R<.01)return;const k=new T.Mesh(new T.CircleGeometry(R,128),K);{const q=k.geometry.attributes.uv,p=k.geometry.attributes.position;for(let j=0;j<q.count;j++)q.setXY(j,.5+p.getX(j)/r*.5,.5+p.getY(j)/r*.5)}k.rotation.x=oben?-PI/2:PI/2;k.position.y=y;k.receiveShadow=k.castShadow=true;s.add(k)};kappe(B[i],false);kappe(B[i+1],true);
    const R=r*Math.cos(B[i+1]*G),lm=b.leucht(farbe,1.1);if(R>.02){const ri=new T.Mesh(new T.TorusGeometry(R+ring*.4,ring,10,160),lm);ri.rotation.x=PI/2;ri.position.y=r*Math.sin(B[i+1]*G);s.add(ri);s.ring=ri}s.R=R;s.y0=r*Math.sin(B[i+1]*G);S.push(s)}
  g.innen=I;g.S=S;return g}
