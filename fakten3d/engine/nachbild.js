// Nachbearbeitung: Szene -> HDR-Puffer (MSAA) -> AO + Kontaktschatten + Dunst -> Tiefenschärfe -> Bloom -> Farbgebung (3D-LUT) -> Vignette, Körnung.
// Zustandslos: das Bild hängt nur von Szene, Kamera und t ab. Flache Farben (toneMapped:false) werden so vorverzerrt, dass sie nach der Filmkurve wieder stimmen.
import * as T from 'three';
import {TON,vorTon} from './licht.js';
const VS='out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}';
const KOPF='precision highp float;precision highp sampler3D;in vec2 u;out vec4 o;';
const mat=(fs,un,x={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:KOPF+fs,uniforms:un,depthTest:false,depthWrite:false,...x});
// Durchsichtiges, das Tiefe schreibt (transparent:true ohne depthWrite:false), zählt als feste Fläche: der Hintergrund dahinter wird nach der Tiefe der Scheibe geschärft, und AO/Kontaktschatten legen einen dunklen Saum darum.
// Am einfachsten depthWrite:false setzen (b.glas tut das). Braucht das Netz die Tiefe für die eigene Sortierung (durchsichtiger Körper): material.userData.tiefe=false = zählt weder für Schärfe noch AO,
// material.userData.ao=false = behält seine Schärfe, wirft aber kein AO und keinen Kontaktschatten. Kostet einen zweiten Szenendurchgang, nur wenn benutzt.
// ---------- Looks: Farbstimmung als 3D-LUT (Eingang log2, Ausgang sRGB) ----------
// farbtreu 0–1 (Vorgabe 0): helle Farben und leucht() bleiben farbig statt nach Weiß zu laufen, z. B. b.look('neugier',{farbtreu:1,bloom:.6})
export const LOOKS={
  neutral:{},
  neugier:{belichtung:1.0,kontrast:1.10,saett:1.10,schatten:[-.010,.002,.016],lichter:[.016,.006,-.014],vignette:.26},
  lustig:{belichtung:1.14,kontrast:1.03,saett:1.18,schatten:[.006,.000,.012],lichter:[.020,.010,-.014],vignette:.16},
  spannung:{belichtung:1.08,kontrast:1.12,saett:.98,schatten:[-.022,.004,.030],lichter:[.030,.008,-.026],vignette:.42},
  dunkel:{belichtung:.70,kontrast:1.20,saett:.84,schatten:[-.016,.002,.036],lichter:[.012,.010,-.004],vignette:.55},
  warm:{belichtung:1.05,kontrast:1.08,saett:1.08,schatten:[.004,.000,.006],lichter:[.040,.014,-.040],vignette:.30},
  kalt:{belichtung:1.0,kontrast:1.10,saett:.90,schatten:[-.018,.002,.030],lichter:[-.014,.004,.022],vignette:.32},
  alt:{belichtung:1.0,kontrast:.95,saett:.42,schatten:[.020,.010,-.006],lichter:[.040,.020,-.050],vignette:.5}};
const LN=32,LMIN=-10,LMAX=4,luts=new Map();
function lut(L){const k=JSON.stringify(L);if(luts.has(k))return luts.get(k);const {belichtung=1,kontrast=1,saett=1,schatten=[0,0,0],lichter=[0,0,0],farbtreu=0}=L,d=new Uint8Array(LN**3*4),f=TON.f,MF=TON.inv(.93),s=x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055,cl=x=>x<0?0:x>1?1:x;let i=0;
  const E=Array.from({length:LN},(_,k)=>k===0?0:2**(LMIN+(LMAX-LMIN)*k/(LN-1))*belichtung);
  for(let z=0;z<LN;z++)for(let y=0;y<LN;y++)for(let x=0;x<LN;x++){let c=[E[x],E[y],E[z]],m=Math.max(...c,1e-6);if(farbtreu&&m>MF){const q=1+(MF/m-1)*farbtreu;c=c.map(v=>v*q);m*=q}const fm=f(m),w=Math.min(1,Math.max(0,(m-2.5)/14));
    // Mischung aus Kanalkurve (filmische Entsättigung) und farbtreuer Kurve, Glanzlichter laufen nach Weiß
    let r=c.map(v=>{const a=f(v),b=v/m*fm;return .55*a+.45*(b+(fm-b)*w)}).map(v=>s(cl(v)));
    const l=.2126*r[0]+.7152*r[1]+.0722*r[2],sat=saett*(1-.35*l*l*Math.max(0,saett-1));r=r.map(v=>l+(v-l)*sat);
    r=r.map((v,j)=>{v=v<.5?.5*Math.pow(cl(2*v),kontrast):1-.5*Math.pow(cl(2-2*v),kontrast);return v+schatten[j]*4*l*(1-l)*(1-l)*1.6+lichter[j]*4*l*l*(1-l)*1.6});
    for(const v of r)d[i++]=Math.round(cl(v)*255);d[i++]=255}
  const t=new T.Data3DTexture(d,LN,LN,LN);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;luts.set(k,t);return t}
// ---------- Bausteine ----------
const TIEFE=`uniform sampler2D tTiefe;uniform vec4 uP;uniform vec2 uNF;
float zv(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}           // Abstand entlang der Blickachse (positiv)
vec3 ort(vec2 p,float z){return vec3((p*2.-1.)*uP.xy*z,-z);}`;
const DUNST=`uniform vec4 uDunst;uniform vec4 uDunstF;uniform vec3 uSonneV,uSonneF;uniform mat4 uCamW;uniform float uDunstOn;
vec3 dunst(vec3 c,vec2 p,float z){if(uDunstOn<.5)return c;vec3 v=ort(p,min(z,120.));float L=length(v);vec3 r=v/L;vec3 w=mat3(uCamW)*r;float y0=uCamW[3].y-uDunst.z;
  float k=uDunst.y,a=k*w.y*L;float s=abs(a)>.001?(1.-exp(-a))/a:1.;float m=1.-exp(-uDunst.x*exp(-k*max(y0,0.))*L*s);float g=pow(max(dot(r,uSonneV),0.),6.);return mix(c,uDunstF.rgb+uSonneF*g*uDunst.w,m*uDunstF.a);}`;
const cache=new Map();
export class Nachbild{
  static fuer(r,W,H){const k=W+'x'+H;if(!cache.has(k))cache.set(k,new Nachbild(r,W,H));return cache.get(k)}
  constructor(r,W,H){this.r=r;this.W=W;this.H=H;const hw=W>>1,hh=H>>1;this.hw=hw;this.hh=hh;
    const rt=(w,h,x={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...x});
    this.bild=rt(W,H,{samples:4,depthBuffer:true});const dt=new T.DepthTexture(W,H,T.UnsignedIntType);dt.minFilter=dt.magFilter=T.NearestFilter;this.bild.depthTexture=dt;
    this.neben=[0,1].map(()=>{let z;return()=>z??=(()=>{const t=new T.DepthTexture(W,H,T.UnsignedIntType);t.minFilter=t.magFilter=T.NearestFilter;return rt(W,H,{type:T.UnsignedByteType,depthBuffer:true,depthTexture:t})})()});
    this.ao=rt(hw,hh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.ao2=rt(hw,hh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    this.halb=rt(hw,hh);this.halb2=rt(hw,hh);this.halb3=rt(hw,hh);
    this.bl=[1,2,3,4,5].map(i=>rt(Math.max(2,hw>>i),Math.max(2,hh>>i)));this.bh=[1,2,3,4].map(i=>rt(Math.max(2,hw>>i),Math.max(2,hh>>i)));
    this.szene=new T.Scene();this.drei=new T.Mesh(new T.BufferGeometry(),null);this.drei.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));this.drei.frustumCulled=false;this.szene.add(this.drei);this.kam=new T.Camera();
    const U=this.U={tTiefe:{value:dt},tBild:{value:this.bild.texture},tAO:{value:this.ao.texture},uP:{value:new T.Vector4()},uNF:{value:new T.Vector2()},uHalb:{value:new T.Vector2(1/hw,1/hh)},uPx:{value:new T.Vector2(1/W,1/H)},uRad:{value:.3},uSonneV:{value:new T.Vector3()},uSonneF:{value:new T.Color()},uKon:{value:1},uAO:{value:1},
      uDunst:{value:new T.Vector4()},uDunstF:{value:new T.Vector4()},uDunstOn:{value:0},uCamW:{value:new T.Matrix4()},uFok:{value:new T.Vector4()},uSch:{value:2.6},uZT:{value:0},uS:{value:new T.Vector2()},tA:{value:null},tB:{value:null},uStaerke:{value:1}};
    // Umgebungsverdeckung + Kontaktschatten (halbe Auflösung)
    this.mAO=mat(TIEFE+`uniform vec2 uHalb,uPx;uniform float uRad,uKon;uniform vec3 uSonneV;
      float Z(vec2 p){return zv(textureLod(tTiefe,p,0.).r);}
      void main(){vec2 p=(floor(gl_FragCoord.xy)*2.+.5)*uPx;float d=textureLod(tTiefe,p,0.).r;if(d>=.99999){o=vec4(1.,1.,1e4,1.);return;}
        float z=zv(d);vec3 P=ort(p,z);vec2 e=uPx*2.;
        float zr=Z(p+vec2(e.x,0.)),zl=Z(p-vec2(e.x,0.)),zo=Z(p+vec2(0.,e.y)),zu=Z(p-vec2(0.,e.y));
        vec3 dx=abs(zr-z)<abs(z-zl)?ort(p+vec2(e.x,0.),zr)-P:P-ort(p-vec2(e.x,0.),zl);
        vec3 dy=abs(zo-z)<abs(z-zu)?ort(p+vec2(0.,e.y),zo)-P:P-ort(p-vec2(0.,e.y),zu);
        vec3 N=normalize(cross(dx,dy));
        ivec2 q=ivec2(gl_FragCoord.xy)&3;float n=float((q.x*4+q.y*7+((q.x^q.y)&1)*2)&15)/16.+.03;        // 4x4-Muster, wird exakt weggemittelt
        float R=uRad*clamp(z*.45,.5,3.);float rp=min(R/(z*uP.y*2.),.16);float A=0.;
        for(int i=0;i<8;i++){float s=(float(i)+n)/8.;float w=(float(i)*2.4+n*6.2832);vec2 k=vec2(cos(w)*uP.y/uP.x,sin(w))*rp*(s*s*.92+.02);vec2 t=p+k;float zs=Z(t);vec3 v=ort(t,zs)-P;float vv=dot(v,v),vn=dot(v,N)-.0025*z;A+=max(vn,0.)/(vv+.004*R*R+1e-7)*sqrt(vv)*max(0.,1.-vv/(R*R));}
        float ao=clamp(1.-A*.25,0.,1.);
        float kon=1.;if(uKon>0.&&dot(N,uSonneV)>.02){float len=R*.55;vec3 st=uSonneV*len/7.;vec3 s=P+N*.004*z+st*(n+.15);for(int i=0;i<7;i++){vec2 t=s.xy/(-s.z*uP.xy)*.5+.5;float dz=-s.z-Z(t);if(dz>.0015*z&&dz<len*.55+.01*z){kon=float(i)/7.;kon*=kon;break;}s+=st;}kon=mix(1.,kon,smoothstep(.02,.25,dot(N,uSonneV)));}
        o=vec4(ao,kon,z,1.);}`,U);
    // 4 Punkte waagrecht/senkrecht, tiefenbewusst
    this.mAOw=mat(`uniform sampler2D tA;uniform vec2 uS;void main(){vec4 c=textureLod(tA,u,0.);float W=1.;vec2 s=c.xy;for(int i=-2;i<=1;i++){if(i==0)continue;vec4 q=textureLod(tA,u+uS*float(i),0.);float w=max(0.,1.-abs(q.z-c.z)/(c.z*.03));s+=q.xy*w;W+=w;}o=vec4(s/W,c.z,1.);}`,U);
    // Grundfarbe mit AO, Kontaktschatten, Dunst
    const FARBE=TIEFE+DUNST+`uniform sampler2D tBild,tAO;uniform vec2 uHalb;uniform float uAO;
      vec3 anw(vec3 c,vec2 a){float l=dot(c,vec3(.3,.59,.11));float k=mix(1.,a.x,uAO*(1.-smoothstep(.6,3.2,l)*.75));vec3 al=clamp(c/(max(max(c.r,c.g),c.b)+.0001),0.,1.);vec3 m=mix(vec3(k),pow(vec3(k),1.15-al*.45),.7);return c*m*mix(1.,mix(.42,1.,a.y),1.-smoothstep(2.4,3.2,max(max(c.r,c.g),c.b)));}`;
    this.mHalb=mat(FARBE+`uniform vec4 uFok;uniform float uZT;float coc(float z){float d=1.-uFok.x/z;float k=d<0.?.42:(z>300.?.45:1.);return clamp(sign(d)*max(0.,abs(d)*(d<0.?.8:1.)-uFok.z)*uFok.y*k,-uFok.w,uFok.w);}
      void main(){vec4 q=textureLod(tBild,u,0.);q.a=min(q.a,1.);/* AdditiveBlending addiert auch Alpha (>1): AO würde sonst überzogen und schwarz */vec3 c=min(q.rgb,vec3(24.));vec4 a=texelFetch(tAO,ivec2(gl_FragCoord.xy),0);if(uZT>.5){float d=texelFetch(tTiefe,ivec2(gl_FragCoord.xy)*2,0).r;a.z=d>=.99999?1e4:zv(d);}c=anw(c,mix(vec2(1.),a.xy,q.a*q.a));c=dunst(c,u,a.z*mix(.12,1.,q.a));o=vec4(c,coc(a.z)*smoothstep(.08,.72,q.a));}`,U);
    // Bokeh: goldener Winkel, Streuen-als-Sammeln
    this.mDof=mat(`uniform sampler2D tA;uniform vec2 uHalb;uniform vec4 uFok;void main(){vec4 c=textureLod(tA,u,0.);float M=uFok.w;vec3 s=c.rgb;float W=1.;float nah=0.;ivec2 q=ivec2(gl_FragCoord.xy)&1;float n=float(q.x*2+q.y)*.25;
      float r0=0.;for(int i=0;i<6;i++){float w=float(i)*1.0472+.3;r0=max(r0,-textureLod(tA,u+vec2(cos(w),sin(w))*M*.6*uHalb,0.).a);}
      float R=max(abs(c.a),r0);if(R<.4){o=vec4(c.rgb,0.);return;}
      for(int i=0;i<22;i++){float r=sqrt((float(i)+n+.125)/22.)*R;float w=float(i)*2.39996+n*6.2832*.382;vec4 t=textureLod(tA,u+vec2(cos(w),sin(w))*r*uHalb,0.);
        float k=mix(abs(t.a),min(abs(t.a),max(abs(c.a),-t.a)),smoothstep(-2.5,0.,t.a-c.a));float g=smoothstep(r-.9,r+.9,k+.1);nah+=g*clamp((-t.a-.5)/2.,0.,1.);g*=1.+min(dot(t.rgb,vec3(.33)),6.)*.12;s+=t.rgb*g;W+=g;}
      o=vec4(s/W,max(clamp((abs(c.a)-.45)/2.2,0.,1.),clamp(nah/7.6,0.,1.)));}`,U);
    this.mDofw=mat(`uniform sampler2D tA;uniform vec2 uHalb;void main(){vec4 c=textureLod(tA,u,0.);if(c.a<=0.&&textureLod(tA,u+uHalb*vec2(2.),0.).a<=0.&&textureLod(tA,u-uHalb*vec2(2.),0.).a<=0.){o=c;return;}vec4 s=c*2.;s+=textureLod(tA,u+uHalb*vec2(.9,.35),0.);s+=textureLod(tA,u+uHalb*vec2(-.35,.9),0.);s+=textureLod(tA,u+uHalb*vec2(-.9,-.35),0.);s+=textureLod(tA,u+uHalb*vec2(.35,-.9),0.);o=s/6.;}`,U);
    // Bloom
    this.mHell=mat(`uniform sampler2D tA;uniform vec2 uS;uniform float uSch;void main(){vec3 s=vec3(0.);float W=0.;for(int i=0;i<4;i++){vec3 c=textureLod(tA,u+(vec2(i&1,i>>1)*2.-1.)*uS,0.).rgb;float m=max(max(c.r,c.g),c.b);float k=max(0.,m-uSch);k=k*k/(k+1.2);vec3 b=c*(k/max(m,1e-4))+c*.006;float w=1./(1.+m);s+=b*w;W+=w;}o=vec4(s/W,1.);}`,U);
    this.mRunter=mat(`uniform sampler2D tA;uniform vec2 uS;void main(){vec3 s=textureLod(tA,u,0.).rgb*4.;for(int i=0;i<4;i++)s+=textureLod(tA,u+(vec2(i&1,i>>1)*2.-1.)*uS,0.).rgb;o=vec4(s/8.,1.);}`,U);
    this.mRauf=mat(`uniform sampler2D tA,tB;uniform vec2 uS;uniform float uStaerke;void main(){vec3 s=vec3(0.);s+=textureLod(tA,u+uS*vec2(2.,0.),0.).rgb+textureLod(tA,u-uS*vec2(2.,0.),0.).rgb+textureLod(tA,u+uS*vec2(0.,2.),0.).rgb+textureLod(tA,u-uS*vec2(0.,2.),0.).rgb;for(int i=0;i<4;i++)s+=2.*textureLod(tA,u+(vec2(i&1,i>>1)*2.-1.)*uS,0.).rgb;o=vec4(textureLod(tB,u,0.).rgb+s/12.*uStaerke,1.);}`,U);
    // Endmischung in voller Auflösung
    Object.assign(U,{tDof:{value:this.halb2.texture},tBloom:{value:this.bh[0].texture},tLut:{value:null},uDofOn:{value:1},uBloom:{value:1},uVig:{value:.25},uKorn:{value:.012},uT:{value:0},uBlende:{value:new T.Vector4(0,0,0,0)},uWisch:{value:new T.Matrix4()},uWischOn:{value:0},uSeite:{value:W/H}});
    this.mEnd=mat(FARBE+`uniform sampler2D tDof,tBloom;uniform sampler3D tLut;uniform vec2 uPx;uniform float uDofOn,uBloom,uVig,uKorn,uT,uWischOn,uSeite;uniform vec4 uBlende;uniform mat4 uWisch;
      vec2 aoHoch(float z){vec2 p=gl_FragCoord.xy*.5-.5;ivec2 b=ivec2(floor(p));vec2 f=p-vec2(b);ivec2 m=textureSize(tAO,0)-1;vec2 s=vec2(0.);float W=0.;for(int i=0;i<4;i++){ivec2 k=ivec2(i&1,i>>1);vec4 q=texelFetch(tAO,clamp(b+k,ivec2(0),m),0);float w=((k.x==1?f.x:1.-f.x)*(k.y==1?f.y:1.-f.y)+.02)/(.004*z+abs(q.z-z));s+=q.xy*w;W+=w;}return s/W;}
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      void main(){ivec2 ip=ivec2(gl_FragCoord.xy);vec3 c;float dk=1.;float d=texelFetch(tTiefe,ip,0).r;float z=zv(d);
        if(uWischOn>.5){vec4 q=uWisch*vec4(u*2.-1.,d*2.-1.,1.);vec2 v=(q.xy/q.w*.5+.5-u);v*=min(1.,.12/max(length(v),1e-5));float n=h(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<9;i++)c+=textureLod(tBild,u+v*((float(i)+n)/9.),0.).rgb;c/=9.;}
        else{vec4 q=texelFetch(tBild,ip,0);c=q.rgb;dk=min(q.a,1.);}
        if(d<.99999)c=anw(c,mix(vec2(1.),aoHoch(z),dk*dk));c=dunst(c,u,(d<.99999?z:120.)*mix(.12,1.,dk));
        if(uDofOn>.5){vec4 b=textureLod(tDof,u,0.);c=mix(c,b.rgb,smoothstep(0.,1.,b.a));}
        c+=textureLod(tBloom,u,0.).rgb*uBloom;
        vec2 v=(u-.5)*vec2(min(1.,uSeite*1.25),1.);c*=1.-uVig*smoothstep(.12,.62,dot(v,v)*1.9);
        float mm=max(max(c.r,c.g),c.b);c=mix(c,vec3(mm),smoothstep(8.,24.,mm)); // Überstrahltes wird weiß, nicht bunt
        vec3 l=clamp((log2(max(c,vec3(1e-6)))-(${LMIN.toFixed(1)}))/${(LMAX-LMIN).toFixed(1)},0.,1.);c=textureLod(tLut,l*${((LN-1)/LN).toFixed(6)}+${(.5/LN).toFixed(6)},0.).rgb;
        float g=h(gl_FragCoord.xy+fract(uT*7.13)*191.7)+h(gl_FragCoord.yx+fract(uT*3.71)*97.3)-1.;c+=g*uKorn*(1.-.6*dot(c,vec3(.33)));
        o=vec4(mix(c,uBlende.rgb,uBlende.a),1.);}`,U)}
  pass(m,ziel){this.drei.material=m;this.r.setRenderTarget(ziel);this.r.render(this.szene,this.kam)}
  // Tiefe der Szene ohne die Materialien in weg
  tiefeOhne(s,cam,weg,ziel){const aus=new Set(weg),r=this.r,bg=s.background;s.traverseVisible(o=>{for(const m of [].concat(o.material||[]))if(m.transparent&&!m.depthWrite)aus.add(m)});const zu=[...aus].filter(m=>m.visible);
    for(const m of zu)m.visible=false;s.background=null;r.setRenderTarget(ziel);r.render(s,cam);s.background=bg;for(const m of zu)m.visible=true;return ziel.depthTexture}
  // o: {look,lookMehr,fokus:Abstand,blende,ao,kontakt,sonne:Vector3 (Weltrichtung zur Sonne),dunst,bloom,korn,t,wisch:Matrix4|null,blenden:[r,g,b,a],vorn:bool}
  zeichne(s,cam,o={}){const r=this.r,U=this.U,L={...(LOOKS[o.look]||LOOKS.neugier),...(o.lookMehr||{})};
    const alt=[r.toneMapping,r.autoClear,r.shadowMap.autoUpdate];r.toneMapping=T.NoToneMapping;r.autoClear=true;
    let bg=null;if(s.background?.isColor){bg=s.background;s.background=vorTon(bg.clone())}
    const lm=cam.layers.mask;cam.layers.set(0);r.setRenderTarget(this.bild);r.render(s,cam);if(bg)s.background=bg;
    const auto=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
    const oT=[],oA=[];s.traverseVisible(o=>{for(const m of [].concat(o.material||[]))if(m.userData.tiefe===false)oT.push(m);else if(m.userData.ao===false)oA.push(m)});
    const tS=oT.length?this.tiefeOhne(s,cam,oT,this.neben[0]()):this.bild.depthTexture,tA=oA.length?this.tiefeOhne(s,cam,[...oT,...oA],this.neben[1]()):tS;U.tTiefe.value=tA;U.uZT.value=tA===tS?0:1;
    const e=cam.projectionMatrix.elements;U.uP.value.set(1/e[0],1/e[5],0,0);U.uNF.value.set(cam.near,cam.far);U.uCamW.value.copy(cam.matrixWorld);
    const f=Math.max(cam.near*2,o.fokus||3),bl=o.blende??1;U.uRad.value=o.aoRadius??Math.min(.5,Math.max(.012,f*.09));U.uAO.value=o.ao??1;
    if(o.sonne&&(o.kontakt??1)>0){U.uSonneV.value.copy(o.sonne).transformDirection(cam.matrixWorldInverse);U.uKon.value=1}else U.uKon.value=0;
    const D=o.dunst;U.uDunstOn.value=D?1:0;if(D){U.uDunst.value.set(D.dichte,D.abfall,D.hoehe,D.sonne);const c=vorTon(new T.Color(D.farbe));U.uDunstF.value.set(c.r,c.g,c.b,D.max??1);U.uSonneF.value.copy(vorTon(new T.Color(D.sonnenfarbe||'#ffe2b0')))}
    this.pass(this.mAO,this.ao);U.tA.value=this.ao.texture;U.uS.value.set(1/this.hw,0);this.pass(this.mAOw,this.ao2);U.tA.value=this.ao2.texture;U.uS.value.set(0,1/this.hh);this.pass(this.mAOw,this.ao);U.tAO.value=this.ao.texture;U.tTiefe.value=tS;
    // Tiefenschärfe: maximaler Zerstreuungskreis in halben Pixeln
    const kk=bl*this.hh*.021,mx=Math.min(this.hh*.02*Math.max(1,bl*.8),this.hh*.04);U.uFok.value.set(f,kk,(o.tiefe??.1)/Math.max(.5,bl),mx);this.pass(this.mHalb,this.halb);
    const dof=bl>.01;U.uDofOn.value=dof?1:0;if(dof){U.tA.value=this.halb.texture;this.pass(this.mDof,this.halb3);U.tA.value=this.halb3.texture;this.pass(this.mDofw,this.halb2)}
    const B=this.bl,H=this.bh,tx=(t)=>U.uS.value.set(1/t.width,1/t.height);
    U.tA.value=this.halb.texture;tx(this.halb);this.pass(this.mHell,B[0]);for(let i=1;i<5;i++){U.tA.value=B[i-1].texture;tx(B[i-1]);this.pass(this.mRunter,B[i])}
    let v=B[4];for(let i=3;i>=0;i--){U.tA.value=v.texture;U.tB.value=B[i].texture;U.uStaerke.value=1.05;U.uS.value.set(.5/v.width,.5/v.height);this.pass(this.mRauf,H[i]);v=H[i]}
    U.uBloom.value=.16*(o.bloom??1);U.uVig.value=o.vignette??L.vignette??.22;U.uKorn.value=o.korn??.016;U.uT.value=o.t||0;U.tLut.value=lut(L);U.uBlende.value.set(...(o.blenden||[0,0,0,0]));
    U.uWischOn.value=o.wisch?1:0;if(o.wisch)U.uWisch.value.copy(o.wisch);
    this.pass(this.mEnd,null);
    // Beschriftung (Ebene 1) unverfälscht obenauf
    if(o.vorn){r.autoClear=false;const b2=s.background,e2=s.environment;s.background=null;cam.layers.set(1);r.clearDepth();r.render(s,cam);s.background=b2}
    cam.layers.mask=lm;[r.toneMapping,r.autoClear,r.shadowMap.autoUpdate]=alt}
}
