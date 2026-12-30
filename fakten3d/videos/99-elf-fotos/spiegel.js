// Echter ebener Spiegel mit Dampf auf dem Glas. Rechnung nach three/examples Reflector, je Bild genau einmal gerechnet.
// Weil das Glas die wirkliche Figur zeigt, stimmen Seiten, Hände und Blick von selbst.
import {T,V} from 'fakten3d';
const VS=`uniform mat4 uTM;out vec4 vR;out vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xy;vR=uTM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;in vec4 vR;in vec2 vP;uniform sampler2D tS;uniform vec4 uF;uniform vec4 uStr;uniform vec4 uW;uniform vec4 uW2;uniform vec4 uH;uniform float uSt,uT,uRand,uR,uR2,uTr,uAlt;uniform vec3 uDf,uGe;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float kaps(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/max(dot(d,d),1e-8),0.,1.);return length(p-a-d*h);}
// Tröpfchen: Rasterpunkte, liefern Neigung (xy) und Deckung (z)
vec3 tropf(vec2 p,float g,float dichte){vec2 q=p*g,i=floor(q);vec3 r=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y),o=h2(c);if(h1(c+3.7)>dichte)continue;vec2 d=q-c-.2-.6*o;d.y*=.86;float ra=.14+.30*h1(c+9.1)*h1(c+2.2);float l=length(d)/ra;if(l<1.)r=vec3(d/ra,sqrt(1.-l*l));}return r;}
void main(){vec2 uv=vR.xy/vR.w;vec2 p=vP;float n=fb(p*26.),nf=fb(p*95.+3.);
  // Randbeschlag: die Mitte ist frei gewischt
  vec2 e=abs(p-uF.xy)/uF.zw;float rnd=pow(pow(e.x,2.6)+pow(e.y,2.6),1./2.6);float f=uRand*smoothstep(.70,1.02,rnd+(n-.5)*.40);
  // Streifen über den Augen
  float mx=(p.x-uStr.x)/uStr.z,my=(p.y-uStr.y-.004*sin(p.x*38.+1.)-(n-.5)*.014)/uStr.w;
  float s=uSt*smoothstep(1.06,.86,abs(my)+(nf-.5)*.18)*smoothstep(1.05,.92,abs(mx)+(n-.5)*.10);
  // Wischspuren: vier Fingerbahnen, dazwischen bleiben feine Schlieren
  float w=0.;{float d=kaps(p,uW.xy,uW.zw);float q=(p.y-mix(uW.y,uW.w,clamp((p.x-uW.x)/(abs(uW.z-uW.x)<1e-5?1e-5:uW.z-uW.x),0.,1.)));w=smoothstep(uR,uR*.86,d+(nf-.5)*.006)*step(.0005,uR);float ri=.5+.5*cos(q*6.2832/.0185);w*=1.-.24*smoothstep(.80,1.,ri)*(.4+.9*n);}
  s*=1.-w;
  // Hauch vom Schnaufen
  float hd=length((p-uH.xy)*vec2(1.,1.25))/max(uH.z,1e-4);float ha=uH.w*smoothstep(1.,.25,hd+(n-.5)*.35);
  float dampf=clamp(max(max(f,s),ha),0.,1.);
  // Tropfen am Glas
  vec3 t1=0.*tropf(p,150.,.30*(1.-.75*dampf)*smoothstep(.45,1.0,rnd)+.10*w*uSt),t2=0.*tropf(p+3.1,330.,.42*dampf+.22*w*uSt);
  // zwei laufende Rinnsale
  {float ge=mix(1.-uGe.z*smoothstep(1.35,1.0,length((p-uGe.xy)/vec2(.088,.125))),1.,dampf*dampf);t1*=ge;t2*=ge;}/* keine Tropfen auf dem gespiegelten Gesicht: sehen dort wie Pickel aus */
  float ri=0.;vec2 rn=vec2(0.);for(int i=0;i<3;i++){float fi=float(i);float x0=uF.x+(i==0?-.215:i==1?.196:.335)+.0035*sin(p.y*70.+fi*2.)+.0025*sin(p.y*31.);float y0=uF.y+.30-mod(uT*(.030+.012*fi)+.21*fi,.62);float dx=(p.x-x0)/.0032;float an=step(y0,p.y)*smoothstep(.30,.0,p.y-y0);float b=an*max(0.,1.-dx*dx);float k=length((p-vec2(x0,y0))/vec2(.0046,.0062));if(k<1.)b=1.;if(b>ri){ri=b;rn=vec2(dx*.6,0.);if(k<1.)rn=(p-vec2(x0,y0))/vec2(.0046,.0062);}}
  ri*=uTr;dampf*=1.-.85*ri;
  vec2 off=(t1.xy*t1.z*.030+t2.xy*t2.z*.012)+rn*ri*.02;off+=(vec2(vn(p*14.),vn(p*14.+5.))-.5)*.0016;
  float lod=dampf*5.6;vec2 u2=uv+off;vec3 c=textureLod(tS,u2,max(0.,lod-1.)).rgb;
  if(dampf>.02){float r=dampf*.022;vec3 a=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*.785+h1(p*900.)*.7;a+=textureLod(tS,u2+vec2(cos(an),sin(an)*.6)*r*(i%2==0?1.:.55),lod*.8).rgb;}c=mix(c,a/8.,min(1.,dampf*2.));}
  vec3 mi=textureLod(tS,uv,7.).rgb;float ko=.93+.14*nf;
  vec3 nebel=(mi*.55+uDf)*ko;c=c*vec3(.955,.972,.965);
  c=mix(c,nebel,dampf*(.80+.12*n));
  // Glanzpunkte der Tröpfchen, alte Flecken im Silber am Rand
  c+=vec3(1.,.93,.82)*(pow(max(0.,dot(normalize(vec3(t1.xy,.6)),normalize(vec3(-.5,.6,.6)))),18.)*step(.01,t1.z)*.55+pow(max(0.,dot(normalize(vec3(t2.xy,.6)),normalize(vec3(-.5,.6,.6)))),14.)*step(.01,t2.z)*.20);
  c+=vec3(.9,.95,1.)*ri*.05*max(0.,rn.x);
  float fl=smoothstep(.60,.78,fb(p*9.+21.)+.25*(rnd-.9))*smoothstep(.93,1.06,rnd)*uAlt;c*=1.-.35*fl;
  gl_FragColor=vec4(max(c,0.),1.);}`;
export function spiegelglas(b,{geo,mitte=[0,1.375],halb=[.40,.375],z=0,schaerfe=1}={}){
  const rt=new T.WebGLRenderTarget(Math.round(b.W*schaerfe),Math.round(b.H*schaerfe),{type:T.HalfFloatType,samples:2,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  const u={tS:{value:rt.texture},uTM:{value:new T.Matrix4()},uF:{value:new T.Vector4(mitte[0],mitte[1],halb[0],halb[1])},uStr:{value:new T.Vector4(0,1.27,.2,.024)},uW:{value:new T.Vector4()},uW2:{value:new T.Vector4()},uH:{value:new T.Vector4(0,1.1,.05,0)},uSt:{value:0},uT:{value:0},uRand:{value:1},uR:{value:0},uR2:{value:0},uTr:{value:1},uAlt:{value:1},uDf:{value:new T.Color(.30,.285,.255)},uGe:{value:new T.Vector3()}};
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:VS.replace('out vec4 vR;out vec2 vP','varying vec4 vR;varying vec2 vP'),fragmentShader:FS.replace('in vec4 vR;in vec2 vP','varying vec4 vR;varying vec2 vP')});m.toneMapped=false;
  const me=new T.Mesh(geo||new T.PlaneGeometry(halb[0]*2,halb[1]*2),m);me.position.z=z;b.add(me);me.castShadow=me.receiveShadow=false;me.frustumCulled=true;me.name='spiegelglas';
  const vc=new T.PerspectiveCamera(),pl=new T.Plane(),n=V(),rw=V(),cw=V(),ro=new T.Matrix4(),la=V(),vw=V(),tg=V(),gp=V(),cp=new T.Vector4(),q=new T.Vector4();let frisch=true;
  const S={mesh:me,u,rt,versteckt:[],nur:[],// Dinge, die im Spiegel nicht zu sehen sein sollen (Zeichen vor der Kamera)
    setze({t=0,st=0,rand=1,streif,wisch,r=0,hauch,rinn=1}={}){frisch=true;u.uT.value=t+7;u.uSt.value=st;u.uRand.value=rand;u.uTr.value=rinn;if(streif)u.uStr.value.set(...streif);if(wisch){u.uW.value.set(...wisch)}u.uR.value=wisch?r:0;if(hauch)u.uH.value.set(...hauch);else u.uH.value.w=0}};
  me.onBeforeRender=(r,s,cam)=>{if(!frisch||s.overrideMaterial||cam!==b.cam)return;rw.setFromMatrixPosition(me.matrixWorld);cw.setFromMatrixPosition(cam.matrixWorld);n.set(0,0,1);vw.subVectors(rw,cw);if(vw.dot(n)>0)return;frisch=false;if(S.gesicht){gp.copy(S.gesicht());const g=amGlas(cam,gp,z);u.uGe.value.set(g.x,g.y,1)}vw.reflect(n).negate().add(rw);ro.extractRotation(cam.matrixWorld);la.set(0,0,-1).applyMatrix4(ro).add(cw);tg.subVectors(rw,la).reflect(n).negate().add(rw);
    vc.position.copy(vw);vc.up.set(0,1,0).applyMatrix4(ro).reflect(n);vc.lookAt(tg);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
    u.uTM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n,rw).applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=vc.projectionMatrix;q.x=(Math.sign(cp.x)+P.elements[8])/P.elements[0];q.y=(Math.sign(cp.y)+P.elements[9])/P.elements[5];q.z=-1;q.w=(1+P.elements[10])/P.elements[14];cp.multiplyScalar(2/cp.dot(q));P.elements[2]=cp.x;P.elements[6]=cp.y;P.elements[10]=cp.z+1-.003;P.elements[14]=cp.w;vc.projectionMatrixInverse.copy(P).invert();
    const weg=[me,...S.versteckt].filter(o=>o.visible);weg.forEach(o=>o.visible=false);S.nur.forEach(o=>o.visible=true);const alt=r.getRenderTarget(),xr=r.xr.enabled,sh=r.shadowMap.autoUpdate,ac=r.autoClear,tm=r.toneMapping,ce=r.getClearColor(new T.Color()),ca=r.getClearAlpha();r.xr.enabled=false;r.shadowMap.autoUpdate=false;r.toneMapping=T.NoToneMapping;r.setRenderTarget(rt);r.state.buffers.depth.setMask(true);r.autoClear=true;r.setClearColor('#2a2018',1);r.clear();r.render(s,vc);r.xr.enabled=xr;r.shadowMap.autoUpdate=sh;r.autoClear=ac;r.toneMapping=tm;r.setClearColor(ce,ca);r.setRenderTarget(alt);weg.forEach(o=>o.visible=true);S.nur.forEach(o=>o.visible=false)};
  return S}
// Punkt auf dem Glas, durch den man von der Kamera aus den gespiegelten Punkt p sieht
export const amGlas=(cam,p,z=0)=>{const c=cam.getWorldPosition(V()),q=V(p.x,p.y,2*z-p.z);return c.clone().lerp(q,(c.z-z)/(c.z-q.z))};
