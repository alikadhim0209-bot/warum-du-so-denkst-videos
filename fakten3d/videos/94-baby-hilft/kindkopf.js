// Kleinkindkopf: glatt geformte Kugel mit Pausbacken und Stupsnase; Augen, Brauen, Mund und Haaransatz zeichnet der Shader. Ersetzt den Kopf der Baukastenfigur (Skelett, Blick und Mimikregler bleiben)
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';
const {PI,sin,cos,abs,exp,sqrt,atan2,hypot}=Math;
const E=.150,CY=.092,CZ=.022;// Einheit (halbe Kopfbreite) und Mitte, im Kopfknochen gemessen
const g2=(x,y,mx,my,sx,sy)=>exp(-(((x-mx)/sx)**2+((y-my)/sy)**2));
const HL=[[0,.80],[.45,.76],[.80,.60],[1.08,.30],[1.30,.06],[1.52,.20],[1.75,.10],[2.05,-.30],[2.5,-.52],[PI,-.56]];
const linie=a=>{for(let i=0;i<HL.length-1;i++)if(a<=HL[i+1][0]){const u=(a-HL[i][0])/(HL[i+1][0]-HL[i][0]);return lerp(HL[i][1],HL[i+1][1],u*u*(3-2*u))}return HL[HL.length-1][1]};
// Punkt der Kopffläche (Einheiten) in Richtung d; M = Miene
const GR=(d,M,hv,dick)=>{const [dx,dy,dz]=d;let y=dy*(dy>0?1.20:1.10),rx=1-.17*stufe(-.45,-1.1,y)+.035*exp(-(((y+.42)/.35)**2))-.05*stufe(.5,1.2,y),x=dx*rx,z=dz*(dz>0?1.04:1.20);
  const v=stufe(.05,.5,dz),ax=abs(x),L=M.l,O=M.o;let n=0;
  n+=.085*g2(ax,y,.52,-.45+.06*L,.30,.27)*(1+.45*L);           // Backen
  n+=.055*g2(x,y,0,-.98,.24,.16);                              // Kinn
  n-=.050*g2(ax,y,.37,-.05,.20,.19);n+=.030*g2(ax,y,.37,-.06,.14,.12);// Augenhöhle, Augapfel
  n+=.030*g2(x,y,0,.42,.62,.40);                                // Stirn
  n+=.040*g2(x,y,0,-.64,.27,.15);                               // Mundpartie
  n+=.035*g2(x,y,0,-.20,.085,.17)+.150*g2(x,y,0,-.355,.105,.088)+.055*g2(ax,y,.095,-.385,.055,.055);// Nase
  const f=v;x+=dx*n*f*.35;z+=n*f;
  // Kiefer sinkt beim Öffnen, Backen heben sich
  const ki=O*.13*stufe(-.60,-.80,y)*v;y-=ki;x*=1-.05*O*stufe(-.6,-1,y)*v;
  if(hv>-.1){const q=stufe(-.02,.22,hv)*dick;x+=dx*q;y+=dy*q;z+=dz*q}
  return[x,y,z]};
const VS_K='attribute float aH;varying vec3 vF;varying vec3 vN0;varying float vH;\n';
const FS=`varying vec3 vF;varying vec3 vN0;varying float vH;uniform vec4 uA;uniform vec4 uB;uniform vec4 uM;uniform vec4 uN;uniform vec3 uIris,uHaar,uLippe,uBraue;
float hs(float n){return fract(sin(n*127.1)*43758.5453);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}
float ns2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i.x+i.y*57.),hs(i.x+1.+i.y*57.),f.x),mix(hs(i.x+(i.y+1.)*57.),hs(i.x+1.+(i.y+1.)*57.),f.x),f.y);}
float kn(float d,float w){return smoothstep(w,-w,d);}float fest;float glz;
`;
const FARBE=`{fest=.46;glz=.62;vec2 p=vF.xy;float vo=smoothstep(.10,.35,vN0.z)*step(0.,vF.z);float aa=max(length(vec2(fwidth(p.x),fwidth(p.y)))*.75,.0015);vec3 c=diffuseColor.rgb;float sx=sign(p.x);vec2 q=vec2(abs(p.x),p.y);
 // Backenrot, Nasenspitze, weiche Farbe
 c*=mix(vec3(1.),vec3(1.06,.74,.70),.75*vo*exp(-dot((q-vec2(.60,-.42))/vec2(.23,.19),(q-vec2(.60,-.42))/vec2(.23,.19))));c*=mix(vec3(1.),vec3(1.03,.86,.83),.45*vo*exp(-dot((p-vec2(0.,-.36))/vec2(.12,.10),(p-vec2(0.,-.36))/vec2(.12,.10))));
 {vec2 n=(q-vec2(.043,-.432))/vec2(.026,.015);c*=1.-.42*vo*exp(-dot(n,n)*1.2);}
 // Auge: uA = Öffnung links, rechts, Blick x, y; uB.x = Unterlid hoch
 {float o=p.x>0.?uA.x:uA.y;vec2 e=vec2(q.x-.375,p.y+.050);float W=.176,u=clamp(e.x/W,-1.,1.),rund=pow(max(1.-u*u,0.),.62);float un=-.128*rund+.075*uB.x*rund,ob=mix(un+.004-.020*rund,.158*rund,clamp(o,0.,1.))+.028*max(o-1.,0.)*rund;ob+=.012*u*0.;
  float in1=min(ob-e.y,e.y-un);float im=smoothstep(-aa,aa,in1)*step(abs(e.x),W)*vo;
  vec2 g=vec2(uA.z,uA.w)*vec2(sx,1.);vec2 ir=e-vec2(g.x*.050-.012,g.y*.042+.008);float r=length(ir);
  vec3 au=vec3(.90,.87,.84);au*=mix(.80,1.,smoothstep(0.,.07,ob-e.y));au*=mix(vec3(1.),vec3(.95,.80,.76),smoothstep(.11,.18,abs(e.x))*.6);
  vec3 ic=uIris*(.70+1.0*smoothstep(.05,-.10,ir.y))*(.90+.20*ns(atan(ir.y,ir.x)*14.));ic=mix(ic,uIris*.28,smoothstep(.088,.108,r));ic=mix(vec3(.012,.008,.007),ic,smoothstep(.052-aa,.058+aa,r));au=mix(au,ic,kn(r-.112,aa*1.5));
  vec2 gl=vec2(e.x*sx,e.y)-vec2(g.x*sx*.050-.012*sx,g.y*.042+.008);float k1=kn(length((gl-vec2(-.036,.046))/vec2(1.,1.1))-.027,aa*1.5),k2=kn(length(gl-vec2(.040,-.045))-.012,aa*2.);au=mix(au,vec3(1.35),k1*step(.3,o)*step(ir.y,ob+.2));au=mix(au,vec3(1.),k2*.55*step(.3,o));
  // Lidfalte, Wimpernrand
  float fa=abs(e.y-(ob+.040+.010*rund));c*=1.-.16*vo*exp(-fa*fa/.00016)*step(abs(e.x),W*.92)*smoothstep(.25,.7,o);
  c*=1.-.10*vo*exp(-pow((e.y-un+.030)/.020,2.))*step(abs(e.x),W*.85);
  c=mix(c,au,im);fest=mix(fest,.80,im);glz=mix(glz,.35,im);
  float bw=mix(.009,.021,smoothstep(-.12,.12,e.x));float wi=abs(e.y-ob-bw*.35);float wm=kn(wi-bw*.5*(.5+.5*rund),aa*1.3)*step(abs(e.x),W+.004)*vo;
  // drei kleine Wimpern außen
  for(int i=0;i<3;i++){float fi=float(i);vec2 a=vec2(.108+.030*fi,0.);float ua=a.x/W;a.y=ob+0.;float rr=pow(max(1.-ua*ua,0.),.62);a.y=mix(-.128*rr+.075*uB.x*rr+.004-.020*rr,.158*rr,clamp(o,0.,1.));vec2 di=normalize(vec2(.75+.15*fi,.75-.18*fi+min(0.,o-1.)*1.1)),w=e-a;float l=clamp(dot(w,di),0.,.046);float dd=length(w-di*l)-.0055*(1.-l/.050);wm=max(wm,kn(dd,aa*1.3)*vo);}
  c=mix(c,vec3(.055,.030,.022),wm*.94);fest=mix(fest,.3,wm);}
 // Brauen: uB.y außen hoch, uB.z innen hoch, uB.w zusammen
 {float x=q.x-.375;float t=clamp((x+.150)/.30,0.,1.);float by=.232+.050*sin(3.1416*min(t*.95+.06,1.))-.022*t+uB.y*.055*smoothstep(.2,1.,t)+uB.z*.070*(1.-smoothstep(0.,.75,t))-uB.w*.060*(1.-t);float h=.0165*sin(3.1416*pow(t*.96+.02,.75))+.004;float d=abs(p.y-by)-h;float m=smoothstep(.016,-.012,d)*step(-.158,x)*step(x,.158)*vo;m*=.55+.45*ns((x*1.6-(p.y-by)*1.2)*150.);c=mix(c,uBraue,m*.80);}
 // Mund: uM = halbe Breite, Ecken hoch, Öffnung, Zunge; uN.x = Schmollen
 {float w=uM.x;vec2 e=vec2(p.x,p.y+.655);float u=e.x/w,k=max(1.-u*u,0.);float mi=uM.y*(u*u-.45);float ob=mi+(.010+.020*uM.z)*k-.007*exp(-pow(e.x/.030,2.))*(1.-uM.z*.6),un=mi-(.004+.300*uM.z)*pow(k,.62);
  float da=step(abs(u),1.);float ow=(.036+.016*uN.x)*pow(k,.55)*(1.-.35*exp(-pow(e.x/.022,2.))),uw=(.044+.020*uN.x)*pow(k,.50);
  float lo=smoothstep(ob+ow+.010,ob+ow-.012,e.y)*smoothstep(ob-aa,ob+aa,e.y),lu=smoothstep(un-uw-.012,un-uw+.012,e.y)*smoothstep(un+aa,un-aa,e.y);float li=clamp(lo+lu,0.,1.)*da*vo;c=mix(c,uLippe*(1.+.10*lu),li*.72);glz=mix(glz,.42,li);c*=1.-.13*vo*da*exp(-pow((e.y-un+uw+.026)/.020,2.))*k;
  float in1=min(ob-e.y,e.y-un);float im=smoothstep(-aa,aa,in1)*da*vo;
  if(uM.z<.05){float s=exp(-pow((e.y-mi-.002)/.0085,2.))*smoothstep(1.,.80,abs(u))*vo;c=mix(c,uLippe*vec3(.40,.28,.28),s*.85*(1.-smoothstep(.02,.05,uM.z)));im*=smoothstep(.02,.05,uM.z);}
  vec3 mr=mix(vec3(.30,.060,.060),vec3(.150,.025,.030),smoothstep(un,ob,e.y));float hh=ob-un;vec2 zu=vec2(e.x/(w*.62),(e.y-un-.10*uM.z)/(.075+.13*uM.z));float zz=smoothstep(1.06,.92,length(zu));mr=mix(mr,vec3(.80,.33,.31)*(.88+.12*smoothstep(0.,.02,abs(e.x))),zz);
  float zl=min(.074,hh*.62);for(int i=0;i<2;i++){float cx=(i==0?-1.:1.)*.0345;vec2 z=vec2(e.x-cx,e.y-(ob+.01-zl*.5-.004));vec2 dq=abs(z)-vec2(.0300,zl*.5+.004)+.016;float d=length(max(dq,0.))+min(max(dq.x,dq.y),0.)-.016;mr=mix(mr,vec3(.97,.94,.88)*(.90+.10*smoothstep(-.03,.03,-z.y)),kn(d,aa*1.4));}
  c=mix(c,mr,im);fest=mix(fest,.66,im);glz=mix(glz,.5,im);
  float zo=uM.w;if(zo>.05){vec2 z=vec2(e.x/.082,(e.y-un+.022*zo)/(.052+.040*zo));float d=length(z)-1.;float zm=kn(d,.06)*step(e.y,un+.05)*vo;c=mix(c,vec3(.86,.38,.36)*(.90+.10*smoothstep(0.,.012,abs(e.x))),zm);fest=mix(fest,.55,zm);glz=mix(glz,.38,zm);}}
 // Haar: feine Strähnen zum Zopf, weicher Ansatz
 {float ps=atan(vF.x,-(vF.z+.10)*1.0+1e-4);vec3 r=normalize(vec3(vF.x,vF.y*.8,vF.z));float s1=ns(ps*46.),s2=ns(ps*120.+3.),s3=ns(ps*19.+7.);float an=vH+.075*(s1-.5)+.050*(s2-.5);float hm=smoothstep(-.005,.075,an);vec3 hc=uHaar*(.62+.42*s1+.30*s2+.18*s3);float gz=exp(-pow((vF.y-.86-.05*s3)/.13,2.))*.35*smoothstep(-.4,.5,vF.z);hc*=1.+gz;hc=mix(c*vec3(.72,.60,.52),hc,smoothstep(.10,.55,hm));c=mix(c,hc,hm);fest=mix(fest,.34,hm);glz=mix(glz,.72,hm);}
 diffuseColor.rgb=c;}`;
const LICHT='{vec3 bs=diffuseColor.rgb*vec3(1.02,.985,.955)*uHell;outgoingLight=mix(outgoingLight,bs,fest);}\n#include <opaque_fragment>';
// gleiche Grundhelligkeit für die übrige Haut (Hände, Hals)
export const HELL={value:.98};
export const hautHell=(m,st=.42)=>{for(const n of ['haut']){const o=m.teile[n],vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(s,r)=>{vor.onBeforeCompile?.call(mt,s,r);s.uniforms.uHell=HELL;s.vertexShader='varying vec3 vHk;\n'+s.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vHk=position;');s.fragmentShader='uniform float uHell;varying vec3 vHk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`if(vHk.y>1.34&&abs(vHk.x)<.17)discard;outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.02,.985,.955)*uHell,${st.toFixed(2)});\n#include <opaque_fragment>`)};mt.customProgramCacheKey=()=>'hh94'+st+(vor.customProgramCacheKey?.call(vor)??'')}return m};
export function kindkopf(m,{haut='#d9a27c',iris='#8a4f22',haar='#4a2c1a',braue='#5a3a26',lippe='#cf7468',frisur='palme',gummi='#ffc928'}={}){
  for(const n of ['gesicht','brauen','brauengrund','wimpern','zaehne','zunge','haar','haarkappe'])if(m.teile[n]){m.teile[n].visible=false;m.teile[n].castShadow=false;m.remove(m.teile[n])}
  for(const c of m.k.kopf.children.slice())if(c.isMesh)m.k.kopf.remove(c);
  const G=m.kk=new T.Group();G.position.set(0,CY,CZ);G.scale.setScalar(E);m.k.kopf.add(G);
  const NR=104,NS=128,D=[],H=[],U=[],I=[];for(let i=0;i<=NR;i++){const s=i/NR,al=PI*(.62*s+.38*s*s*s)/1.0;for(let j=0;j<=NS;j++){const ph=j/NS*2*PI,d=[sin(al)*cos(ph),sin(al)*sin(ph)*1,cos(al)];D.push(d);const y=d[1]*(d[1]>0?1.2:1.1);H.push(y-linie(abs(atan2(d[0],d[2]))));U.push(s,j/NS)}}
  // am Scheitel und Hinterkopf ist der Winkel unruhig: dort zählt nur die Höhe
  for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*(NS+1)+j;I.push(a,a+NS+1,a+1,a+1,a+NS+1,a+NS+2)}
  const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(D.length*3),3);g.setAttribute('position',P);g.setAttribute('aH',new T.BufferAttribute(new Float32Array(H),1));g.setIndex(I);
  const U_={uHell:HELL,uA:{value:new T.Vector4(1,1,0,0)},uB:{value:new T.Vector4()},uM:{value:new T.Vector4(.15,0,0,0)},uN:{value:new T.Vector4()},uIris:{value:new T.Color(iris)},uHaar:{value:new T.Color(haar)},uLippe:{value:new T.Color(lippe)},uBraue:{value:new T.Color(braue)}};
  const mt=new T.MeshPhysicalMaterial({color:haut,roughness:.62,sheen:.25,sheenRoughness:.6,sheenColor:new T.Color('#ffd9c4'),envMapIntensity:.45,specularIntensity:.5});mt.onBeforeCompile=s=>{Object.assign(s.uniforms,U_);s.vertexShader=VS_K+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=position;vN0=normal;vH=aH;');s.fragmentShader='uniform float uHell;\n'+FS+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+FARBE).replace('#include <roughnessmap_fragment>','float roughnessFactor=glz;').replace('#include <opaque_fragment>',LICHT)};mt.customProgramCacheKey=()=>'kindkopf94';
  const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.name='kindkopf';G.add(o);
  const flach=(c,r=.8,x={})=>{const q=new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.4,...x});q.onBeforeCompile=s=>{s.uniforms.uHell=HELL;s.fragmentShader='uniform float uHell;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.02,.985,.955)*uHell,.42);\n#include <opaque_fragment>')};q.customProgramCacheKey=()=>'kkf94';return q};
  // Ohren
  const hm=flach(haut,.62,{vertexColors:true});for(const s of [-1,1]){const e=new T.SphereGeometry(1,30,22),A=e.attributes.position,C=[];for(let i=0;i<A.count;i++){let x=A.getX(i),y=A.getY(i),z=A.getZ(i);const r=hypot(y,z),mu=x>0?exp(-((r/.62)**4)):0;x=x*.42-mu*.40;C.push(1,1-.22*mu,1-.25*mu);A.setXYZ(i,x*.16,y*.200*(1-.08*z)-.0,z*.135*(1+.18*y))}e.setAttribute('color',new T.Float32BufferAttribute(C,3));e.computeVertexNormals();const q=new T.Mesh(e,hm);q.castShadow=q.receiveShadow=true;const w=new T.Group();w.position.set(s*.985,-.10,-.06);w.rotation.set(0,s>0?-.42:PI+.42,s*-.10,'YXZ');w.add(q);G.add(w)}
  // Hals: läuft unten breit in den Kragen
  {const pr=[[.112,-.150],[.114,-.105],[.106,-.062],[.086,-.020],[.071,.018],[.064,.055],[.066,.115]].map(p=>new T.Vector2(...p)),q=new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(24),36),flach(haut,.65,{side:T.DoubleSide}));q.scale.z=.92;q.position.set(0,.02,.012);q.castShadow=false;q.receiveShadow=true;m.k.hals.add(q)}
  if(frisur==='palme'){const p=palme({farbe:haar,gummi});p.position.set(0,1.215,-.10);p.scale.setScalar(7.6);G.add(p);m.palmeG=p;m.palme=(v=0,s=0)=>{p.rotation.set(-.10+v,0,s);return m};m.palme()}
  if(frisur==='locken'){const R=.105,pts=[];for(let i=0;i<=26;i++){const u=i/26,a=u*2*PI*1.35,r=R*(1-.42*u);pts.push(V(cos(a)*r,sin(a)*r,.09*u))}const lg=new T.TubeGeometry(new T.CatmullRomCurve3(pts),34,.036,8),N=620,M=[],mx=new T.Matrix4();for(let i=0;i<N;i++){const y0=1-2*(i+.5)/N,r=sqrt(1-y0*y0),a=i*2.399963,d=[r*cos(a),y0,r*sin(a)],y=d[1]*(d[1]>0?1.2:1.1),hv=y-linie(abs(atan2(d[0],d[2])));if(hv<.05)continue;const p=GR(d,{l:0,o:0},hv,.05),n=V(...d).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),n).multiply(new T.Quaternion().setFromEuler(new T.Euler(.5*(zf(i,1)-.5),.5*(zf(i,2)-.5),zf(i,3)*6.28)));M.push(new T.Matrix4().compose(V(...p).addScaledVector(n,-.010),q,V(1,1,1).multiplyScalar((.80+.45*zf(i,4))*(hv<.18?.72:1)*(zf(i,5)>.5?1:1))))}
    const q=new T.InstancedMesh(lg,flach('#ffffff',.7),M.length),c=new T.Color(haar);M.forEach((x,i)=>{q.setMatrixAt(i,x);q.setColorAt(i,c.clone().multiplyScalar(.86+.30*zf(i,7)))});q.castShadow=q.receiveShadow=true;q.frustumCulled=false;G.add(q);m.palme=()=>m}
  let key='';const dick=frisur==='palme'?.045:.03;
  m._gesichtNeu=()=>{m._dreck=false;const w=m._w||{},z=n=>((w[n+'Left']||0)+(w[n+'Right']||0))/2+(w[n]||0),A=(a,b=1)=>clamp(a,0,b);const l=A(z('mouthSmile')),fr=A(z('mouthFrown')),pu=A((w.mouthPucker||0)+(w.mouthFunnel||0)*.8),jo=A(w.jawOpen||0,.6),zu=A(w.tongueOut||0),ew=A(z('eyeWide'));
    const oe=n=>clamp((1+.35*ew-.12*A(z('eyeSquint')))*(1-(w['eyeBlink'+n]||0)),0,1.3),bl=m._schau||[0,0];const O=clamp(jo*1.75,0,.8);
    U_.uA.value.set(oe('Left'),oe('Right'),clamp((bl[0]||0)*1.0,-1,1),clamp(bl[1]||0,-1,1));U_.uB.value.set(A(z('cheekSquint')*.45+l*.12,.5),A(z('browOuterUp')*.8),A((w.browInnerUp||0)*.55),A(z('browDown')));U_.uM.value.set(.150+.075*l-.045*pu+.008*fr+.02*O,.075*l-.050*fr,O,zu);U_.uN.value.set(pu,0,0,0);
    const M={l,o:O},k=l.toFixed(3)+O.toFixed(3);if(k===key)return;key=k;for(let i=0;i<D.length;i++){const p=GR(D[i],M,H[i],dick);P.setXYZ(i,...p)}P.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;
    for(let i=0;i<=NR;i++){const a=i*(NS+1),b=a+NS,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),q=n.getZ(a)+n.getZ(b),h=hypot(x,y,q)||1;n.setXYZ(a,x/h,y/h,q/h);n.setXYZ(b,x/h,y/h,q/h)}for(const [i,s] of [[0,1],[NR,-1]])for(let j=0;j<=NS;j++)n.setXYZ(i*(NS+1)+j,0,i?0:-.0,s)};
  m._dreck=true;m._gesichtNeu();return m}
// Büschel oben, weiche feine Strähnen
function palme({farbe,gummi,lang=.062}){const g=new T.Group(),n=95,k=7,P=[],N=[],C=[],I=[],c=new T.Color(farbe);for(let i=0;i<n;i++){const a=zf(i,1)*2*PI,r=Math.sqrt(zf(i,2)),L=lang*(.7+.45*zf(i,3)),aus=.10+.85*r,w=.0044*(.7+.6*zf(i,5)),f=.85+.6*zf(i,6);for(let j=0;j<=k;j++){const u=j/k,s=u*L,rr=.0055*r+aus*(.35*s+4.2*s*s),y=s*(1-.18*aus*aus)-5.0*aus*s*s,wx=w*(1-u*u*.85)*.5,cx=cos(a)*rr+.002*sin(u*5+i),cz=sin(a)*rr+.002*cos(u*4+i*2);for(const q of [-1,1]){P.push(cx-sin(a)*wx*q,y,cz+cos(a)*wx*q);N.push(0,1,0);C.push(c.r*f,c.g*f,c.b*f)}if(j<k){const b0=(i*(k+1)+j)*2;I.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2,b0,b0+2,b0+1,b0+1,b0+2,b0+3)}}}
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setAttribute('color',new T.Float32BufferAttribute(C,3));e.setIndex(I);const o=new T.Mesh(e,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.9,envMapIntensity:.6}));o.castShadow=true;g.add(o);
  const t=new T.Mesh(new T.TorusGeometry(.0095,.0042,10,24),new T.MeshStandardMaterial({color:gummi,roughness:.7}));t.rotation.x=PI/2;t.position.y=.004;t.castShadow=true;g.add(t);return g}
