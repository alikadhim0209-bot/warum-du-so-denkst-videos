// PBR-Stoffe: Farbe + Normale + Rauheit (1024 px) aus daten/stoffe, im Shader entkachelt (versetzte Doppelabtastung + Makrovariation), wahlweise in echten Metern (meter) oder je Fläche (wdh).
import * as T from 'three';
const D=(m,rau,x={})=>({m,rau,...x});
// m = Kantenlänge einer Kachel in Metern, rau = mittlere Rauheit der Karte, st = Normalenstärke, reg = regelmäßiges Muster (nicht entkacheln), farbe = Vorgabeton für neutrale Karten, mak = Makrovariation
export const STOFFE={
  asphalt:D(1.1,.80),beton:D(2,.80),sichtbeton:D(2.4,.75,{reg:1}),putz:D(1.6,.90,{mak:.6}),erde:D(1.4,.92,{st:1.1}),sand:D(1.6,.93),kies:D(1,.78),gras:D(1.1,.70,{mak:1.5}),moos:D(.7,.95,{mak:1.3}),laub:D(1.5,.70),schnee:D(2,.62,{mak:.35}),fels:D(2.4,.86,{mak:1.2}),rinde:D(1.1,.93,{st:1.2}),
  pflaster:D(1.3,.68,{reg:1}),ziegel:D(1.25,.80,{reg:1,mak:1.1}),klinker:D(1.6,.80,{reg:1}),mauerstein:D(2.2,.75,{reg:1}),fliesen:D(.8,.16,{reg:1,mak:.3}),steinfliesen:D(1.4,.45,{reg:1}),marmor:D(2,.12,{mak:.4}),
  holz:D(.9,.55,{reg:1}),nussbaum:D(.9,.50,{reg:1}),dielen:D(2,.50,{reg:1}),altholz:D(2,.70,{reg:1}),holzparkett:D(1.7,.42,{reg:1}),
  metall:D(.8,.36,{metall:1,mak:.4,reg:1}),gusseisen:D(.5,.52,{metall:.85,mak:.7}),blech:D(.7,.41,{metall:1,mak:.4}),riffelblech:D(.6,.42,{metall:.9,reg:1}),rost:D(.9,.88,{metall:.15,mak:1.2}),
  leder:D(.35,.44,{farbe:'#7a4526',mak:.7}),textil:D(.12,.92,{farbe:'#7c93ad',reg:1,flor:.5,mak:.5}),leinen:D(.4,.85,{farbe:'#d8ccb4',reg:1,flor:.3}),samt:D(.4,.8,{farbe:'#a3213c',reg:1,flor:1.2}),karo:D(.35,.85,{reg:1,flor:.3}),teppich:D(.5,.95,{farbe:'#8d8f96',reg:1,flor:.4}),
  papier:D(.3,.94,{mak:.3}),karton:D(.5,.93,{mak:.5}),haut:D(.06,.48,{farbe:'#e3a987',mak:.6,flor:.25}),fell:D(.35,.72,{farbe:'#a8794c',mak:1,flor:.6,reg:1}),
};
export const ladend=new Set();const tex=new Map(),lader=new T.TextureLoader(),ort=new URL('./daten/stoffe/',import.meta.url).href;let ANISO=4;
export function holTex(datei,farbe=false){const k=datei;if(tex.has(k))return tex.get(k);const p=new Promise((ok,nein)=>{const t=lader.load(ort+datei,()=>{ladend.delete(p);ok()},undefined,()=>nein(new Error('Stoffdatei fehlt: '+datei)));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=ANISO;t.colorSpace=farbe?T.SRGBColorSpace:T.NoColorSpace;tex.set(k,t)});ladend.add(p);p.catch(()=>{});return tex.get(k)}
export const wartenAufStoffe=async()=>{while(ladend.size)await Promise.all([...ladend])};
// Kachelbares Rauschen (R grob, G mittel, B fein, A sehr fein)
let RT=null;export const rauschTex=()=>{if(RT)return RT;const zz=(i,s)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};const N=256,d=new Uint8Array(N*N*4),g=(n,s)=>{const P=new Float32Array(n*n);for(let i=0;i<n*n;i++)P[i]=zz(i,s);return(x,y)=>{x*=n;y*=n;const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>P[((i%n)+n)%n+n*(((j%n)+n)%n)];const a=q(X,Y),b=q(X+1,Y),c=q(X,Y+1),e=q(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v}};
  for(let k=0;k<4;k++){const o=[0,1,2,3,4].map(i=>g(6*2**i,k*7+i));for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,w=0,A=1;for(const f of o){s+=f(x/N,y/N)*A;w+=A;A*=.55}d[(y*N+x)*4+k]=Math.min(1,Math.max(0,(s/w-.5)*1.7+.5))*255}}
  RT=new T.DataTexture(d,N,N,T.RGBAFormat);RT.wrapS=RT.wrapT=T.RepeatWrapping;RT.minFilter=T.LinearMipmapNearestFilter;RT.magFilter=T.LinearFilter;RT.generateMipmaps=true;RT.needsUpdate=true;return RT};
const geklont=(t,w)=>{const c=t.clone();c.repeat.set(...w);c.needsUpdate=false;return c};
// hell = Helligkeitsfaktor der Farbkarte (altholz ist nah sehr dunkel: hell:1.8). flecken = Schwankung der Rauheit (1 = wie Karte, 0 = gleichmäßig; Metall spiegelt sonst nah in dunklen Flecken).
// sichtbeton zeigt waagrechte Schalungsbretter und gehört an Wände; fugen:false = glatter Beton für Böden und Platten
export function stoffMaterial(name,{wdh,meter,farbe,rau,tiefe,metall,nass=0,makro,entkacheln,belag,hell=1,flecken,fugen,...x}={}){
  if(fugen===false&&name==='sichtbeton')name='beton';
  const s=STOFFE[name];if(!s)throw new Error(`Stoff "${name}" gibt es nicht. Vorhanden: ${Object.keys(STOFFE).join(' ')}`);
  const tf=holTex(name+'_f.avif',true),tn=holTex(name+'_n.avif');const box=meter!==undefined&&meter!==false,ph=!!(s.flor||x.clearcoat||x.sheen||x.transmission||x.iridescence);
  const m=new (ph?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({map:tf,normalMap:tn,color:farbe??s.farbe??'#ffffff',roughness:1,metalness:metall??s.metall??0,...x});if(hell!==1)m.color.multiplyScalar(hell);
  if(s.flor&&x.sheen===undefined){m.sheen=s.flor;m.sheenRoughness=.5;m.sheenColor=new T.Color(m.color).lerp(new T.Color('#fff'),.45)}
  // alte Aufrufe übergaben tiefe als bumpScale (Vorgabe 1.2) -> relative Normalenstärke
  const st=(s.st??1)*(tiefe===undefined?1:tiefe/1.2);m.normalScale.set(st,st);m.envMapIntensity=x.envMapIntensity??1;
  const w=Array.isArray(wdh)?wdh:[wdh??1,wdh??1],ent=entkacheln??(!s.reg&&(box||Math.max(...w)>1.6)),sk=box?1/(s.m*(meter===true?1:meter)):1;
  const U={uRa:{value:rau===undefined?0:rau-s.rau},uFl:{value:new T.Vector2(flecken??(s.metall>.5?.6:1),s.rau)},uRt:{value:rauschTex()},uMk:{value:(makro??1)*(s.mak??1)},uSk:{value:box?new T.Vector2(sk*(w[0]||1),sk*(w[1]||1)):new T.Vector2(...w)},uNass:{value:nass}};m.userData.stoff=U;m.userData.name=name;
  m.customProgramCacheKey=()=>`stoff${box?'B':''}${ent?'E':''}${nass?'N':''}`;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOp;varying vec3 vOn;').replace('#include <begin_vertex>',`#include <begin_vertex>
      {mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
        mm=mm*instanceMatrix;
      #endif
      vec3 sk=vec3(length(mm[0].xyz),length(mm[1].xyz),length(mm[2].xyz));vOp=position*sk;vOn=normal/max(sk,vec3(1e-5));}`);
    let f=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vOp;varying vec3 vOn;uniform sampler2D uRt;uniform float uRa,uMk,uNass;uniform vec2 uSk,uFl;`);
    f=f.replace('#include <map_fragment>',`
      ${box?'vec3 an=abs(vOn);vec2 sUv=(an.y>=an.x&&an.y>=an.z)?vec2(vOp.x,-vOp.z*sign(vOn.y)):(an.x>an.z?vec2(-vOp.z*sign(vOn.x),vOp.y):vec2(vOp.x*sign(vOn.z),vOp.y));sUv*=uSk;':'vec2 sUv=vMapUv*uSk;'}
      vec2 dx_=dFdx(sUv)*1024.,dy_=dFdy(sUv)*1024.;float lodN=.5*log2(max(min(dot(dx_,dx_),dot(dy_,dy_))*4.+.5*max(dot(dx_,dx_),dot(dy_,dy_)),1e-4))-.7;
      vec4 mk=texture2D(uRt,sUv*.093+.21);
      ${ent?`float ix=mk.a*9.;float iA=2.*floor((ix+1.)*.5),iB=2.*floor(ix*.5)+1.;vec2 oA=sin(vec2(3.,7.)*iA)*.5,oB=sin(vec2(3.,7.)*iB)*.5;float fm=smoothstep(.34,.66,1.-abs(ix-iB));vec3 tx;
        if(fm<.004)tx=textureLod(map,sUv+oA,lodN).rgb;else if(fm>.996)tx=textureLod(map,sUv+oB,lodN).rgb;else{vec3 ta=textureLod(map,sUv+oA,lodN).rgb,tb=textureLod(map,sUv+oB,lodN).rgb;fm=smoothstep(.15,.85,fm-.5*(ta.r+ta.g+ta.b-tb.r-tb.g-tb.b)*fm*(1.-fm));tx=mix(ta,tb,fm);}
        vec3 nx=textureLod(normalMap,sUv+(fm<.5?oA:oB),lodN).rgb;`
      :'vec3 tx=textureLod(map,sUv,lodN).rgb;vec3 nx=textureLod(normalMap,sUv,lodN).rgb;'}
      float mv=(mk.r-.5)*.46+(mk.g-.5)*.22;tx*=max(.3,1.+mv*uMk);tx*=1.+vec3(.10,.01,-.12)*(mk.b-.5)*uMk;float sRau=clamp(mix(uFl.y,nx.b,uFl.x)+uRa+(mk.g-.5)*.12*uMk,.03,1.);
      ${nass?'float pf=smoothstep(.62-uNass*.42,.74-uNass*.30,mk.r*.75+mk.b*.25)*step(.6,(inverseTransformDirection(normalize(vNormal),viewMatrix)).y);float ns=max(uNass*.75,pf);tx*=mix(1.,.52,ns);sRau=mix(sRau*mix(1.,.45,uNass),.035,pf);':''}
      diffuseColor.rgb*=tx;`);
    f=f.replace('#include <roughnessmap_fragment>','float roughnessFactor=sRau;');
    f=f.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replaceAll('vNormalMapUv','sUv'));
    f=f.replace('#include <normal_fragment_maps>',`vec3 mapN=vec3(nx.xy*2.-1.,0.);mapN.xy*=normalScale${nass?'*(1.-pf*.96)':''};mapN.z=sqrt(max(.04,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);`);
    // Rauer Boden spiegelt in der Ferne nicht wie ein Teich (Mikroschatten fehlen im Standardmodell)
    f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=mix(1.-.55*sRau,.22,smoothstep(3.,22.,length(vViewPosition)));');
    sh.fragmentShader=f};
  return m}
// Durchsichtig mit Fresnel: Kanten spiegeln, Mitte bleibt klar. brechung:true = echte Lichtbrechung (rendert die Szene ein zweites Mal, nur für Großaufnahmen)
// spiegel = Stärke der Umgebungsspiegelung (0 = keine, 1 = normal, 2 = kräftig; envMapIntensity wirkt bei scene.environment nicht). Sonnenglanz bleibt, ist aber weich begrenzt
export function glasMaterial(farbe='#dff3ff',{deck=.22,rau=.04,brechung=false,dicke=.05,spiegel=1,...x}={}){
  if(brechung)return new T.MeshPhysicalMaterial({color:farbe,roughness:rau,transmission:1,thickness:dicke,ior:1.45,envMapIntensity:1.4,specularIntensity:1,attenuationColor:new T.Color(farbe),attenuationDistance:dicke*8,...x});
  const m=new T.MeshPhysicalMaterial({color:farbe,roughness:rau,transparent:true,opacity:deck,envMapIntensity:1.7,side:T.DoubleSide,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,...x});
  const uGs=m.userData.spiegel={value:spiegel};
  // Der weiße Schleier (Streulicht) wächst bei schrägem Blick nicht mit der Deckkraft mit, sonst wirkt klares Glas milchig
  m.onBeforeCompile=s=>{s.uniforms.uGs=uGs;s.fragmentShader='uniform float uGs;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#if defined(RE_IndirectSpecular)\nradiance*=uGs;\n#endif').replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.);float sp=max(max(totalSpecular.r,totalSpecular.g),totalSpecular.b);if(sp>1.4){float gk=(1.4+(sp-1.4)/(1.+(sp-1.4)*.45))/sp;totalSpecular*=gk;sp*=gk;}
float dk0=diffuseColor.a;diffuseColor.a=clamp(mix(dk0,.92,fr*.62*(.25+.75*min(uGs,1.)))+sp*.55,0.,1.);outgoingLight=totalDiffuse*.35*mix(1.,dk0/max(diffuseColor.a,.001),.3)+totalSpecular/max(diffuseColor.a,.25);
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'glas';return m}
// Wasser: zwei wandernde Wellennormalen, Fresnel-Spiegelung, Tiefe über Blickwinkel. zeit = Uniform {value:t}
export function wasserMaterial(zeit,{farbe='#1f7f92',tief='#063347',meter=2.6,wellen=1,deck=.88,rau=.09,fluss=[.03,.02],...x}={}){
  const m=new T.MeshStandardMaterial({color:farbe,roughness:rau,metalness:0,transparent:deck<1,opacity:deck,normalMap:holTex('wasser_n.avif'),envMapIntensity:1.5,...x});m.normalScale.setScalar(.34*wellen);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:zeit,uM:{value:1/meter},uTief:{value:new T.Color(tief)},uFl:{value:new T.Vector2(...fluss)}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWo=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWo;uniform float uT,uM;uniform vec3 uTief;uniform vec2 uFl;').replace('#include <map_fragment>','vec2 wUv=vWo.xz*uM;')
      .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replaceAll('vNormalMapUv','wUv'))
      .replace('#include <normal_fragment_maps>','{vec2 a=texture2D(normalMap,wUv+uFl*uT*1.6).xy*2.-1.,b=texture2D(normalMap,wUv.yx*1.73+vec2(-.021,.035)*uT*1.4+.37).xy*2.-1.,c=texture2D(normalMap,wUv*.31-uFl*uT*.6).xy*2.-1.;vec2 n=(a*.6+b*.45+c*1.15)*normalScale/(1.+.05*length(vViewPosition));vec3 V_=normalize(vViewPosition),up_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;/* flacher Blick: Wellen verdecken sich, Neigung begrenzen */float gz=max(abs(dot(V_,up_)),.06);n*=min(1.,gz*1.5/max(length(n),1e-3));normal=normalize(tbn*vec3(n,1.));vec3 R_=reflect(-V_,normal);float ry=dot(R_,up_);float rq=ry-.16,hb=.16+.5*(rq+sqrt(rq*rq+.03));/* Spiegelung nie unter den Horizont */if(dot(V_,up_)>0.)normal=normalize(V_+normalize(R_+up_*(hb-ry)));float fv=clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uTief,fv*fv*.85);diffuseColor.a=mix(1.,diffuseColor.a,fv);}')};m.customProgramCacheKey=()=>'wasser';return m}
