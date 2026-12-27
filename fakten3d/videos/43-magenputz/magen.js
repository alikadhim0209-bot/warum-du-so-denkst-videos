// Magenhalle: weiche rosa Falten, wandernder Ring, Besen, Krümel, Luftblasen. Achse läuft nach -z zum Ausgang (s = Weg).
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,C=h=>new T.Color(h);
export const AUS=8.2,ENDE=14.5;                                  // Ausgang (Pförtner) und Ende des Darmstücks
const ax=s=>[.55*sin(s*.42-.2)+(s>AUS?.17*(s-AUS)**2:0),.35*sin(s*.36+.6)-.02*s,-s];
const R0=s=>{const a=s<2.6?2.0*Math.sqrt(Math.max(0,1-((s-2.6)/2.9)**2)):lerp(2.0,.95,stufe(2.6,7.0,s));return s<7?a:lerp(.95,.30,stufe(7,AUS,s))+(s>AUS?lerp(0,.62,stufe(AUS,9.6,s)):0)};
// Zustand z: {sw:Ort des Rings,k:Tiefe,b:Breite,auf:Pförtner offen 0..1,glatt:0..1 Falten flach,ring:[[s,Stärke]…] Echo,atem}
export const Z0={sw:-9,k:0,b:.85,auf:0,glatt:0,echo:[],t:0};
const falte=(a,s)=>{const w=a*13+1.5*sin(s*.9+sin(a*2)*1.2)+.9*sin(s*2.1+a*3)+.5*sin(s*4.3-a*5);const h=.5+.5*cos(w);const q=.5+.5*sin(s*3.1+2.2*sin(a*4+s*.7)+a*2);return Math.pow(h,.62)*(.72+.28*q)};
export function punkt(a,s,z=Z0,ab=0){const [cx,cy,cz]=ax(s);let R=R0(s);const kante=s>AUS?1-stufe(AUS,9.4,s):stufe(6.6,AUS,s);if(z.auf)R+=.36*z.auf*Math.exp(-(((s-AUS)/.75)**2));
  const d=(s-z.sw)/z.b,ri=z.k*Math.exp(-d*d);R*=1-ri*(.94+.06*sin(a*5+s));let am=.17*(1-.75*z.glatt)*(R0(s)/2)*(1+.9*ri)*(s>AUS?.55:1)*(s<.4?stufe(-.3,.4,s):1);const f=falte(a,s);
  for(const [es,st] of z.echo){const e=(s-es)/.26;R-=st*.30*Math.exp(-e*e)}
  R+=.018*sin(z.t*1.3+s*1.7+a*2);let r=R-am*f-ab;const y=sin(a);let X=cos(a)*r*1.04,Y=y*r*.92;
  // Boden etwas flacher, damit etwas darauf stehen kann
  const fl=-R*.70;if(Y<fl)Y=fl+(Y-fl)*.42;if(ri>0)Y+=.10*ri*Math.max(0,-y);
  return[cx+X,cy+Y,cz,f,ri]}
// Bodenpunkt bei seitlichem Versatz x (−1..1)
export const boden=(x,s,z,ab=0)=>{const a=-PI/2+x*.62,p=punkt(a,s,z);const [cx,cy]=ax(s),l=Math.hypot(cx-p[0],cy-p[1])||1;return V(p[0]+(cx-p[0])/l*ab,p[1]+(cy-p[1])/l*ab,p[2])};
// größte Neigung nach +x, bei der der Stiel (Länge L) die Wand gerade berührt
export const lehne=(x,s,z,L=.92)=>{const p=boden(x,s,z),[cx,cy]=ax(s);for(let w=1.45;w>0;w-=.02){let ok=true;for(const l of [.45,.7,1]){const X=p.x+sin(w)*L*l-cx,Y=p.y+cos(w)*L*l-cy,q=punkt(Math.atan2(Y/.92,X/1.04),s,z);if(Math.hypot(X,Y)>Math.hypot(q[0]-cx,q[1]-cy)-.03){ok=false;break}}if(ok)return w}return 0};
export const mitte=s=>V(...ax(s));
let RN=null;const relief=()=>{if(RN)return RN;const n=512,Z=22,H=new Float32Array(n*n),pt=(i,j)=>{const a=((i%Z)+Z)%Z,b=((j%Z)+Z)%Z;return[i+.5+(zufall(a+b*Z,1)-.5)*.9,j+.5+(zufall(a+b*Z,2)-.5)*.9]};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*Z,v=y/n*Z,X=Math.floor(u),Y=Math.floor(v);let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=pt(X+i,Y+j),d=Math.hypot(q[0]-u,q[1]-v);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}H[y*n+x]=1.15*Math.exp(-d1*d1*2.6)}
  const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),I=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],b=H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x],l=Math.hypot(a*1.8,b*1.8,1),k=(y*n+x)*4;I.data[k]=(-a*1.8/l*.5+.5)*255;I.data[k+1]=(b*1.8/l*.5+.5)*255;I.data[k+2]=(1/l*.5+.5)*255;I.data[k+3]=255}g.putImageData(I,0,0);RN=new T.CanvasTexture(c);RN.wrapS=RN.wrapT=T.RepeatWrapping;RN.anisotropy=8;return RN};
// Luftblase: nur Rand, Glanzpunkte und ein Hauch Farbe
const blasenMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:`varying vec3 n;varying vec3 v;void main(){vec4 p=vec4(position,1.);vec3 q=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;q=mat3(instanceMatrix)*q;
#endif
vec4 m=modelViewMatrix*p;v=-m.xyz;n=normalize(normalMatrix*q);gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec3 n;varying vec3 v;void main(){vec3 N=normalize(n),Vv=normalize(v);float f=1.-abs(dot(N,Vv));float r=pow(f,2.4);float g=smoothstep(.955,.985,dot(N,normalize(vec3(-.42,.62,.66))))+.55*smoothstep(.97,.99,dot(N,normalize(vec3(.5,-.45,.74))));float s=.35*smoothstep(.2,.9,N.y)*pow(f,1.2);vec3 c=mix(vec3(1.,.80,.78),vec3(1.,.97,.93),r)+vec3(g);gl_FragColor=vec4(c*1.05,clamp(.07+r*.85+g+s,0.,1.));
#include <colorspace_fragment>
}`});
export const blasen=(b,n,fn)=>{const m=b.viele(n,new T.IcosahedronGeometry(1,5),blasenMat(),fn,{schatten:false});m.renderOrder=4;return m};
const krumenGeo=k=>{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.72+.42*rausch(x*1.6+k*7+4,y*1.6+3,z*1.6+5)+.22*rausch(x*4+k,y*4+9,z*4);p.setXYZ(i,x*r*1.15,y*r*.8,z*r)}g.computeVertexNormals();return g};
export const kruemel=(b,n,fn)=>{const g=[0,1,2].map(krumenGeo),M=g.map((x,k)=>b.viele(Math.ceil(n/3),x,b.mat(['#c08a4c','#a87238','#d3a062'][k],{rau:.88}),(i,t)=>{const j=i*3+k;return j<n?fn(j,t):null}));return{setze:t=>M.forEach(m=>m.setze(t))}};

export function halle(b,{nu=300,nv=230,s0=-.2999,s1=ENDE,licht=1}={}){b.hintergrund('#7a2438');b.s.fog=new T.FogExp2('#d9707a',.075);b.umgebung('studio');b.licht({sonne:[1.5,6,2.5],farbe:'#ffe9d6',staerke:2.1*licht,umgebung:.42,weite:3.2,ziel:[0,-.6,-3.6],weich:4,kante:.4,kantenfarbe:'#ffc2c8'});
  const n=(nu+1)*(nv+1),P=new Float32Array(n*3),CO=new Float32Array(n*3),UV=new Float32Array(n*2),I=[];const S=j=>{const v=j/nv;return lerp(s0,s1,v)};for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=j*(nu+1)+i;UV[a*2]=i/nu*9;UV[a*2+1]=S(j)*.8;if(i<nu&&j<nv){const c=a+nu+1;I.push(a,c,a+1,a+1,c,c+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(CO,3));g.setAttribute('uv',new T.BufferAttribute(UV,2));g.setIndex(I);
  const mt=new T.MeshPhysicalMaterial({vertexColors:true,normalMap:relief(),normalScale:new T.Vector2(.55,.55),roughness:.46,clearcoat:.22,clearcoatRoughness:.38,sheen:.7,sheenRoughness:.5,sheenColor:C('#ff9a90'),emissive:C('#5a1420'),emissiveIntensity:.35,side:T.DoubleSide});
  const m=b.netz(g,mt);m.castShadow=false;m.frustumCulled=false;const tal=C('#a83c4e'),mi=C('#e2747a'),gr=C('#ffc0b2'),q=new T.Color();
  const p1=b.punkt([0,1.1,-2.4],'#ffd9c0',7*licht,6),p2=b.punkt([.2,.8,-5.8],'#ffb39c',4*licht,5),p3=b.punkt([.4,0,-10.4],'#ff9a6a',5*licht,5);
  const h={netz:m,licht:[p1,p2,p3],setze(z){z={...Z0,...z};for(let j=0;j<=nv;j++){const s=S(j);for(let i=0;i<=nu;i++){const k=(j*(nu+1)+i)*3,p=punkt((i%nu)/nu*2*PI,s,z);P[k]=p[0];P[k+1]=p[1];P[k+2]=p[2];const f=p[3];q.copy(f<.5?tal:mi).lerp(f<.5?mi:gr,f<.5?f*2:f*2-1);let e=1+.16*p[4]+.10*rausch(i*.09,j*.09,3)-.05;for(const [es,st] of z.echo)e+=st*1.05*Math.exp(-(((s-es)/.24)**2))-st*.22*Math.exp(-(((s-es)/.8)**2));CO[k]=q.r*e;CO[k+1]=q.g*e;CO[k+2]=q.b*e}}
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),c=a+nu;const x=N.getX(a)+N.getX(c),y=N.getY(a)+N.getY(c),zz=N.getZ(a)+N.getZ(c),l=Math.hypot(x,y,zz)||1;N.setXYZ(a,x/l,y/l,zz/l);N.setXYZ(c,x/l,y/l,zz/l)}}};
  return h}

// ================= Besen: Stiel, Bund, Borsten (biegsam), Kopftuch. Ursprung = Borstenspitzen, Höhe .92
export function besen(b){const g=new T.Group();b.add(g);const ho=b.stoff('holz',{meter:true,farbe:'#d9a261'}),oben=new T.Group();g.add(oben);const st=new T.CylinderGeometry(.0165,.0195,.66,18,24);const p=st.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.006*sin(y*7));p.setZ(i,p.getZ(i)+.004*sin(y*11+1))}st.computeVertexNormals();b.netz(st,ho,[0,.60,0],null,oben);b.netz(new T.SphereGeometry(.0205,18,12),ho,[-.004,.93,.002],null,oben);
  const ko=b.stoff('holz',{meter:true,farbe:'#b5743a'});b.quader(.27,.055,.075,ko,[0,.245,0],null,{eltern:oben,r:.02});b.zylinder(.032,.05,b.mat('#c23f36',{rau:.5}),[0,.292,0],null,{eltern:oben,oben:.024});for(const y of [.279,.304])b.netz(new T.TorusGeometry(.0305,.0028,8,30),b.mat('#f0c25a',{metall:.6,rau:.35}),[0,y,0],[PI/2,0,0],oben);
  // Tupfentuch am Stiel, zwei Zipfel wehen nach
  const tu=b.mat('#d8433c',{rau:.8}),pu=b.mat('#fff4e2',{rau:.8});const wu=b.netz(new T.TorusGeometry(.026,.015,14,34),tu,[0,.80,0],[PI/2+.12,0,0],oben);wu.scale.set(1,1,1.5);b.netz(new T.SphereGeometry(.019,16,12),tu,[.026,.80,.022],null,oben);for(let i=0;i<9;i++){const a=i*.7;b.netz(new T.SphereGeometry(.0042,8,6),pu,[cos(a)*.0405,.80+.010*sin(i*2.4),sin(a)*.0405],null,oben)}
  const zip=[0,1].map(k=>{const s=new T.Shape();s.moveTo(-.012,0);s.quadraticCurveTo(-.042,-.07,-.034,-.115);s.lineTo(.030,-.10);s.quadraticCurveTo(.03,-.04,.012,0);const q=new T.ExtrudeGeometry(s,{depth:.003,bevelSize:.0012,bevelThickness:.0012,bevelSegments:2,curveSegments:10});const P=q.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)+.012*sin(P.getY(i)*45+k*2));q.computeVertexNormals();const m=b.netz(q,tu,[.030,.80,.030],null,oben);for(let i=0;i<4;i++)b.netz(new T.SphereGeometry(.0052,8,6),pu,[-.012+.022*(i%2),-.03-.022*i,.004+.012*sin((-.03-.022*i)*45+k*2)],null,m).scale.z=.35;return m});
  const nb=230,ns=6,nr=5,vn=nb*(ns+1)*nr,BP=new Float32Array(vn*3),BC=new Float32Array(vn*3),BI=[];const fb=['#e8c274','#d8ab58','#f1d493','#c9964a'].map(C);for(let i=0;i<nb;i++){for(let k=0;k<=ns;k++)for(let r=0;r<nr;r++){const a=(i*(ns+1)+k)*nr+r,f=fb[i%4],h=.62+.38*k/ns;BC[a*3]=f.r*h;BC[a*3+1]=f.g*h;BC[a*3+2]=f.b*h;if(k<ns){const c=(i*(ns+1)+k)*nr+(r+1)%nr;BI.push(a,c,a+nr,c,c+nr,a+nr)}}}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(BP,3));bg.setAttribute('color',new T.BufferAttribute(BC,3));bg.setIndex(BI);const bm=b.netz(bg,b.mat('#ffffff',{vertexColors:true,rau:.82}),[0,0,0],null,oben);bm.frustumCulled=false;
  // biege: seitliche Auslenkung der Spitzen (m), stauch: 0..1 zusammengedrückt, zipfel: Nachwehen
  g.setze=(bx=0,bz=0,stauch=0,zw=0)=>{for(let i=0;i<nb;i++){const x0=(zufall(i,1)-.5)*.245,z0=(zufall(i,2)-.5)*.055,L=.225*(1-.10*zufall(i,3)),sp=1.28+.10*zufall(i,4),jx=(zufall(i,5)-.5)*.02,jz=(zufall(i,6)-.5)*.02;for(let k=0;k<=ns;k++){const u=k/ns,q=u*u,x=x0*lerp(1,sp+stauch*.5,u)+jx*q+bx*q*(.85+.3*zufall(i,7)),z=z0*lerp(1,1.9+stauch*2.2,u)+jz*q+bz*q*(.85+.3*zufall(i,8)),y=.225-L*u*(1-stauch*.30)+Math.hypot(bx,bz)*q*.28;const rr=.0019*(1-.45*u);for(let r=0;r<nr;r++){const a=((i*(ns+1)+k)*nr+r)*3,w=r/nr*2*PI;BP[a]=x+cos(w)*rr;BP[a+1]=y;BP[a+2]=z+sin(w)*rr}}}bg.attributes.position.needsUpdate=true;bg.computeVertexNormals();zip[0].rotation.set(.2+zw*.5,.3,.25+zw);zip[1].rotation.set(.15-zw*.3,-.5,-.55+zw*1.2)};
  g.setze();g.oben=oben;return g}
