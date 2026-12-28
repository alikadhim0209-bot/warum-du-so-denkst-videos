// Render-Maschine: Cel-Shading + Tuschelinien + Look-Filter (Three.js r170)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ---------------------------------------------------------------- Material
const rampen = {};
export function rampe(stufen) {               // Helligkeitsstufen, z.B. [0.25,1] = harter Schatten
  const k = stufen.join(); if (rampen[k]) return rampen[k];
  const n = 64, a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    // Index 0..n = N·L von -1..1 ; Schatten beginnt knapp ueber 0
    const x = Math.max(0, (i / (n - 1)) * 2 - 1.08), v = stufen[Math.min(stufen.length - 1, x <= 0 ? 0 : 1 + Math.floor(x * (stufen.length - 1)))];
    a.set([v * 255, v * 255, v * 255, 255], i * 4);
  }
  const t = new THREE.DataTexture(a, n, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return (rampen[k] = t);
}
const toonMats = new Set();
let aktRampe = rampe([0, 1]);
export function setzeRampe(st) { aktRampe = rampe(st); toonMats.forEach((m) => { m.gradientMap = aktRampe; m.needsUpdate = true; }); }

let idZ = 1;
export const neueId = () => (idZ = (idZ * 73 + 41) % 251 + 2);

// Materialarten: stoff (cel), licht (leuchtet), tusche (schwarz, ohne Kante), auge, glas (durchsichtig, ohne Kante)
export function mat(farbe, o = {}) {
  const c = new THREE.Color(farbe);
  let m;
  if (o.art === 'licht') m = new THREE.MeshBasicMaterial({ color: c.multiplyScalar(o.kraft ?? 1.6), map: o.map || null, side: o.side ?? THREE.FrontSide, fog: false, vertexColors: !!o.vc });
  else if (o.art === 'glas') m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o.deck ?? 0.15, depthWrite: false, side: THREE.DoubleSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, map: o.map || null, fog: !o.add, vertexColors: !!o.vc });
  else {
    m = new THREE.MeshToonMaterial({ color: c, gradientMap: aktRampe, vertexColors: !!o.vc, side: o.side ?? THREE.FrontSide, map: o.map || null });
    if (o.glimm) { m.emissive.set(o.glimm); m.emissiveMap = o.map || null; }
    toonMats.add(m);
  }
  m.userData = { art: o.art || 'stoff', kante: o.kante ?? 1, id: o.id };
  return m;
}

// G-Puffer: Normale + ID (Alpha 0 = keine Linie)
const gMat = new THREE.ShaderMaterial({
  uniforms: { uId: { value: 0 }, uKante: { value: 1 } }, side: THREE.DoubleSide,
  vertexShader: `#include <common>
    #include <morphtarget_pars_vertex>
    #include <skinning_pars_vertex>
    varying vec3 vN;
    void main(){
      #include <beginnormal_vertex>
      #include <morphinstance_vertex>
      #include <morphnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #ifdef USE_INSTANCING
        objectNormal = mat3(instanceMatrix)*objectNormal;
      #endif
      vN = normalize(normalMatrix*objectNormal);
      #include <begin_vertex>
      #include <morphtarget_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
    }`,
  fragmentShader: `varying vec3 vN; uniform float uId,uKante;
    void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n.xy*.5+.5, uId/255., uKante); }`,
});

// ---------------------------------------------------------------- Nachbearbeitung
const POST = `
precision highp float; varying vec2 vUv;
uniform sampler2D tC,tG,tD; uniform vec2 uRes; uniform float uNear,uFar,uT;
uniform float uLinie,uWackel,uSens,uKorn,uVig,uSaett,uKontrast,uHell,uPoster,uHatch,uRaster,uPapier,uScan,uChroma,uPixel,uFisch,uKuwa,uInvert,uRotNur,uHart,uDuoMix,uLinDeck,uFlackLinie;
uniform vec3 uTint,uTusche,uDuoA,uDuoB,uDuoC,uPapF;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.125+ns(p*8.2)*.0625; }
float tiefe(vec2 u){ float z=texture2D(tD,u).x*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
vec3 srgb(vec3 c){ c=clamp(c,0.,1.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
vec3 ton(vec3 c){ c=max(c,0.); float m=max(c.r,max(c.g,c.b)); float k=m>.8? (.8+.2*(1.-exp(-(m-.8)*1.4)))/m:1.; return c*k; }
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
vec3 bild(vec2 u){
  if(uChroma>0.){ float d=uChroma*(.6+.8*ns(vec2(u.y*30.,uT*3.))); return srgb(ton(vec3(texture2D(tC,u+vec2(d,0)).r,texture2D(tC,u).g,texture2D(tC,u-vec2(d,0)).b))); }
  return srgb(ton(texture2D(tC,u).rgb)); }
float kante(vec2 u,float w){
  vec2 e=w/uRes; float d0=tiefe(u); 
  float duenn=clamp(7./d0,.45,1.25); e*=duenn;           // ferne Linien duenner
  vec4 g0=texture2D(tG,u); float r=0.;
  vec2 o[4]; o[0]=vec2(1,0);o[1]=vec2(0,1);o[2]=vec2(.7,.7);o[3]=vec2(.7,-.7);
  vec2 n0=g0.xy*2.-1.; float nz=sqrt(max(0.,1.-dot(n0,n0)));
  for(int i=0;i<4;i++){
    vec2 a=u+o[i]*e*.5,b=u-o[i]*e*.5; vec4 A=texture2D(tG,a),B=texture2D(tG,b); float dA=tiefe(a),dB=tiefe(b);
    float k=min(A.a,B.a); float mn=min(dA,dB);
    float id=step(.002,abs(A.b-B.b));
    float dd=abs(dA+dB-2.*d0)/mn; 
    float dz=smoothstep(.010,.022,dd)+smoothstep(.03,.06,abs(dA-dB)/mn*max(nz,.12)*1.6);
    vec2 nA=A.xy*2.-1.,nB=B.xy*2.-1.; float nn=smoothstep(uSens,uSens*1.5,length(nA-nB));
    float haut=step(abs(A.b-.02745),.002)*step(abs(B.b-.02745),.002);   // Haut (ID 7): aus der Ferne weniger Innenlinien
    nn*=mix(1.,smoothstep(3.1,1.3,d0),haut); dz*=mix(1.,.15+.85*smoothstep(3.6,1.5,d0),haut);
    float kh=step(abs(abs(A.b-B.b)-.078431),.0015)*step(.782,min(A.b,B.b));   // Kopf (200+) auf eigenem Hals (220+): keine Tuschelinie, nur Schatten
    r=max(r,clamp(id+dz+nn,0.,1.)*k*(1.-kh));
  }
  return r*clamp(1.5-d0*.03,.25,1.);
}
vec3 kuwa(vec2 u,float R){
  vec2 px=1./uRes; vec3 best=vec3(0);float bv=1e9;
  for(int q=0;q<4;q++){ vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.); vec3 m=vec3(0),v=vec3(0);
    for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec3 c=bild(u+s*vec2(i,j)*px*R); m+=c; v+=c*c; }
    m/=16.; v=abs(v/16.-m*m); float t=v.r+v.g+v.b; if(t<bv){bv=t;best=m;} }
  return best; }
float strich(vec2 p,float w,float abst){ p=mat2(cos(w),-sin(w),sin(w),cos(w))*p; float k=abs(fract(p.y/abst+ns(p*vec2(.012,.05))*.35)-.5)*2.; return k; }
void main(){
  vec2 u=vUv; float S=sqrt(uRes.x*uRes.y)/1240.;
  if(uFisch>0.){ vec2 c=u*2.-1.; float r=dot(c,c); u=(c*(1.-uFisch*.35+uFisch*.35*r*.55+uFisch*.1))*.5+.5; }
  if(uPixel>0.){ vec2 g=vec2(floor(uPixel*uRes.x/uRes.y),uPixel); u=(floor(u*g)+.5)/g; }
  if(uScan>0.){ u.x+=(ns(vec2(u.y*260.,uT*20.))-.5)*.0016*uScan; float b=smoothstep(.985,1.,sin(u.y*2.4+uT*.7+1.8)); u.x+=b*.012*(ns(vec2(u.y*90.,uT*9.))-.3); }
  vec2 P=u*uRes/S;                                       // Pixelmass bezogen auf 1080p
  vec2 uw=u; if(uWackel>0.) uw+=(vec2(fbm(P*.018+3.+floor(uT*uFlackLinie)),fbm(P*.018+40.+floor(uT*uFlackLinie)))-.47)*uWackel*S/uRes;
  vec3 c = uKuwa>0.? kuwa(u,uKuwa*S) : bild(uw);
  float druck=.72+.56*fbm(P*.011+7.);                   // Strichdruck variiert wie bei der Feder
  float L=uLinie>0.? kante(uw,uLinie*S*druck):0.;
  if(uWackel>3. ){ L=max(L,.75*kante(u+(vec2(fbm(P*.013+90.),fbm(P*.013+140.))-.47)*uWackel*1.6*S/uRes,uLinie*S*.55)); }
  c=pow(max(c*uHell,0.),vec3(1.)); c=(c-.5)*uKontrast+.5+ (uKontrast-1.)*.0; c=clamp(c,0.,1.);
  float l=lum(c); vec3 orig=c;
  float hs=1.-clamp(texture2D(tC,uw).a,0.,1.); // Haut echter Menschen: Alpha 0 (haut-mama.js), dort weniger Farbstich
  c=mix(vec3(l),c,mix(uSaett,1.,hs*.85))*mix(uTint,vec3(1.,.985,.97),hs*.72);
  if(uPoster>0.){ float lp=(floor(l*uPoster)+smoothstep(.42,.58,fract(l*uPoster)))/uPoster; c*= (lp+.02)/(l+.02); }
  if(uHart>0.){ float w=l+(fbm(P*.03)-.47)*.10; float s=0.; // Holzschnitt: Flaechen + geschnitzte Kerben
    float k1=strich(P,.62+fbm(P*.002)*.22,8.); s=smoothstep(.0,.05,w-(.20+.26*k1)); c=vec3(s); l=s; }
  if(uRaster>0.){ vec2 q=mat2(.707,-.707,.707,.707)*P/uRaster; float d=length(fract(q)-.5)*1.35; float g=l; float s=smoothstep(d-.08,d+.08,g*1.55-.05); 
    c=vec3(g>.62?1.:(g<.10?0.:s)); l=c.r; }
  if(uHatch>0.){ float a=0.; float p1=strich(P,.75,7.),p2=strich(P,-.7,7.5),p3=strich(P,.1,6.);
    a+=smoothstep(.55,.35,l)*smoothstep(.45,.75,p1)*.75; a+=smoothstep(.32,.18,l)*smoothstep(.45,.75,p2)*.7; a+=smoothstep(.16,.06,l)*smoothstep(.35,.65,p3)*.6;
    c=mix(c,mix(vec3(.93),c,.35)*(1.-clamp(a,0.,.95)),uHatch); }
  if(uDuoMix>0.){ float g=lum(c); vec3 d=g<.5? mix(uDuoA,uDuoB,g*2.):mix(uDuoB,uDuoC,g*2.-1.); c=mix(c,d,uDuoMix); }
  if(uRotNur>0.){ float r=clamp((orig.r-max(orig.g,orig.b)*1.55)*5.,0.,1.)*smoothstep(.12,.25,orig.r); c=mix(c,vec3(.78,.03,.05)*(0.35+orig.r*1.1),r*uRotNur); }
  if(uPapier>0.){ float pa=fbm(P*.35)*.5+fbm(P*.06)*.5; c*=1.-uPapier*.28*(pa-.25); c=mix(c,c*.82+uPapF*.18,uPapier*.8); 
    float rand=smoothstep(.0,.05,min(min(u.x,1.-u.x)*uRes.x/uRes.y,min(u.y,1.-u.y))+(fbm(P*.012)-.5)*.05); c=mix(uPapF,c,mix(1.,rand,step(.9,uPapier))); L*=mix(1.,rand,step(.9,uPapier)); }
  c=mix(c,uTusche,clamp(L,0.,1.)*uLinDeck);
  if(uInvert>0.) c=mix(c,1.-c,uInvert);
  if(uPixel>0.){ vec2 q=floor(u*vec2(floor(uPixel*uRes.x/uRes.y),uPixel)); float b=mod(q.x+q.y*2.,4.)/4.-.375; c=floor(c*15.+.5+b*.9)/15.; }
  if(uScan>0.) c*=1.-.16*uScan*(.5+.5*sin(gl_FragCoord.y/S*2.1));
  vec2 v=(vUv-.5)*vec2(1.,.95); c*=1.-uVig*smoothstep(.22,.82,length(v));
  c+=(h1(floor(gl_FragCoord.xy/S/1.3)+fract(uT)*91.)-.5)*uKorn;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
const V3 = (h) => { const c = new THREE.Color(); c.setStyle(h, THREE.LinearSRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };
export const STANDARD = { linie: 2.6, wackel: 1.2, sens: 0.62, korn: 0.03, vig: 0.62, saett: 1, kontrast: 1, hell: 1, poster: 0, hatch: 0, raster: 0, papier: 0, scan: 0, chroma: 0, pixel: 0, fisch: 0, kuwa: 0, invert: 0, rotNur: 0, hart: 0, duoMix: 0, linDeck: 1, flackLinie: 0,
  tint: '#ffffff', tusche: '#0a090c', duoA: '#000000', duoB: '#808080', duoC: '#ffffff', papF: '#e9dfc8', stufen: [0, 1], schatten: true };

export class Maschine {
  constructor(canvas, { w, h, ss = 1, erhalten = false } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: erhalten, powerPreference: 'high-performance' });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.u = { tC: { value: null }, tG: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2() }, uNear: { value: 0.1 }, uFar: { value: 100 }, uT: { value: 0 } };
    for (const k in STANDARD) { const n = 'u' + k[0].toUpperCase() + k.slice(1), v = STANDARD[k]; if (typeof v === 'number') this.u[n] = { value: v }; else if (typeof v === 'string') this.u[n] = { value: V3(v) }; }
    this.post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: POST }));
    this.post.frustumCulled = false; this.pS = new THREE.Scene(); this.pS.add(this.post); this.pC = new THREE.Camera();
    this.groesse(w, h, ss);
  }
  groesse(w, h, ss = 1) {
    this.r.setPixelRatio(1); this.r.setSize(w, h, false); const W = Math.round(w * ss), H = Math.round(h * ss);
    this.c?.dispose(); this.g?.dispose();
    this.c = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    this.g = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.g.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.u.tC.value = this.c.texture; this.u.tG.value = this.g.texture; this.u.tD.value = this.g.depthTexture; this.u.uRes.value.set(w, h);
  }
  look(l) {
    const o = { ...STANDARD, ...l }; this.aktuell = o;
    for (const k in STANDARD) { const n = 'u' + k[0].toUpperCase() + k.slice(1); if (!this.u[n]) continue; this.u[n].value = typeof o[k] === 'string' ? V3(o[k]) : o[k]; }
    setzeRampe(o.stufen);
  }
  zeichne(scene, cam, t = 0) {
    const r = this.r; this.u.uT.value = t; this.u.uNear.value = cam.near; this.u.uFar.value = cam.far;
    const hell = this.aktuell.tuscheHell || null; scene.traverse((o) => { const u = o.isMesh && o.material.userData; if (u && u.art === 'tusche' && (u.hell || null) !== hell) { u.hell = hell; o.material.vertexColors = !hell; o.material.color.set(hell || '#ffffff'); o.material.needsUpdate = true; } });
    r.setRenderTarget(this.c); r.setClearColor(scene.userData.himmel ?? 0x000000, 1); r.clear(); r.render(scene, cam);
    const weg = [], alt = [], bg = scene.background; scene.background = null;
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible) { if ((o.isPoints || o.isLine || o.isSprite) && o.visible) { o.visible = false; weg.push(o); } return; }
      const u = o.material.userData || {};
      if (u.art === 'glas' || u.art === 'tusche') { o.visible = false; weg.push(o); return; }
      if (o.userData.kf === undefined) { o.userData.kf = 1; o.userData.gid = o.userData.gid ?? u.id ?? neueId(); o.onBeforeRender = function (_r, _s, _c, _g, m) { if (m === gMat) { gMat.polygonOffset = !!o.userData.vor; gMat.polygonOffsetFactor = -3; gMat.polygonOffsetUnits = -24000; gMat.uniforms.uId.value = o.userData.gid; gMat.uniforms.uKante.value = o.userData.kante ?? 1; gMat.uniformsNeedUpdate = true; } }; o.userData.kante = o.userData.kante0 ?? u.kante ?? 1; }
      alt.push([o, o.material]); o.material = gMat;
    });
    const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam);
    r.shadowMap.autoUpdate = sm; alt.forEach(([o, m]) => (o.material = m)); weg.forEach((o) => (o.visible = true)); scene.background = bg;
    r.setRenderTarget(null); r.render(this.pS, this.pC);
  }
}

// ---------------------------------------------------------------- Stoffmuster (haften an der Ruhepose)
const MUSTER = { streifen: 1, karo: 2, blut: 3, schmutz: 4, punkte: 5, spitze: 6 };
function muster(m, [art, farbe, k]) {
  const f = new THREE.Color(farbe);
  m.onBeforeCompile = (s) => {
    s.uniforms.uMf = { value: f }; s.uniforms.uMk = { value: k };
    s.vertexShader = 'varying vec3 vRuhe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRuhe = position*10.;');
    s.fragmentShader = `varying vec3 vRuhe; uniform vec3 uMf; uniform float uMk;
      float mh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float mn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y); }
      float mf(vec2 p){ return mn(p)*.55+mn(p*2.1)*.28+mn(p*4.3)*.17; }
      float ms(float x,float a){ float w=fwidth(x)*.8; float t=abs(fract(x)-.5)*2.; return smoothstep(a-w*2.,a+w*2.,t); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 r=vRuhe; float m=0.; float q=r.x+r.z*.35*sign(r.x);
        ${art === 'streifen' ? 'm=ms(q*uMk,.62);' : ''}
        ${art === 'karo' ? 'm=max(ms(q*uMk,.78),ms(r.y*uMk,.78))*.85;' : ''}
        ${art === 'punkte' ? 'vec2 g=vec2(q,r.y)*uMk; float d=length(fract(g)-.5); m=1.-smoothstep(.24,.27,d);' : ''}
        ${art === 'spitze' ? 'vec2 g=vec2(q+r.y,q-r.y)*uMk; m=max(ms(g.x,.86),ms(g.y,.86))*.7;' : ''}
        ${art === 'blut' ? 'float n=mf(vec2(q,r.y*.8)*uMk+3.7); float t=mn(vec2(q*7.,r.y*.35)); m=step(.60,n)*step(0.,r.z)+step(.66,mf(vec2(q*2.4,r.y*.35)*uMk+9.))*step(.5,t)*step(0.,r.z); m=clamp(m,0.,1.);' : ''}
        ${art === 'schmutz' ? 'float h=r.y-uMk*2.*mf(vec2(q*1.3,r.y*.4)); m=clamp(step(h,.4)*.75+step(h,-.5)*.2,0.,1.);' : ''}
        diffuseColor.rgb=mix(diffuseColor.rgb,uMf,m); }`);
  };
  m.customProgramCacheKey = () => 'muster' + art; return m;
}

// ---------------------------------------------------------------- Figuren laden
const lader = new GLTFLoader();
export async function ladeFigur(url, daten) {
  const g = daten ? await lader.parseAsync(daten, '') : await lader.loadAsync(url);
  const f = new Figur(g); return f;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
export class Figur {
  constructor(g) {
    this.obj = g.scene; this.knochen = {}; this.netze = []; this.info = g.parser?.json?.extras || {};
    this.obj.traverse((o) => {
      if (o.isBone) this.knochen[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o;
      if (o.isMesh) {
        const a = o.userData.art || 'stoff'; o.frustumCulled = false; this.netze.push(o); o.castShadow = a !== 'tusche'; o.receiveShadow = a !== 'auge' && a !== 'tusche';
        if (a === 'tusche') { o.material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); o.material.userData = { art: 'tusche' }; }
        else if (a === 'licht') { o.material = mat('#ffffff', { art: 'licht', vc: true, kraft: 1.5 }); }
        else if (a === 'glas') { o.material = mat('#ffffff', { art: 'glas', vc: true, deck: .3 }); }
        else { o.material = mat('#ffffff', { vc: true, side: THREE.DoubleSide, kante: o.userData.kante ?? 1 }); if (o.userData.mu) muster(o.material, o.userData.mu); if (a === 'auge') { o.material.emissive.set('#ffffff'); o.material.emissiveIntensity = 0; o.userData.auge = true; } }
      }
    });
    this.augen(0.16);
  }
  augen(k) { this.netze.forEach((o) => { if (o.userData.auge) { o.material.onBeforeCompile = (s) => { s.uniforms.uGl = { value: k }; s.fragmentShader = 'uniform float uGl;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb*uGl;'); }; o.material.customProgramCacheKey = () => 'auge' + k; o.material.needsUpdate = true; } }); }
  // pose: {Knochen:[x,y,z] Grad} – Achsen sind Weltachsen in Ruhepose: x = nicken, y = drehen, z = zur Seite neigen
  pose(p) { for (const k in this.knochen) this.knochen[k].quaternion.identity(); for (const k in p) this.drehe(k, ...p[k]); return this; }
  drehe(k, x = 0, y = 0, z = 0) { const b = this.knochen[k]; if (!b) { console.warn('Knochen?', k); return; } b.quaternion.setFromEuler(_e.set(x * Math.PI / 180, y * Math.PI / 180, z * Math.PI / 180, 'YXZ')); }
  // Hand zu einem Punkt fuehren (Welt), ellbogen = Richtung, in die der Ellbogen zeigt; hand = Drehung [x,y,z] in Weltachsen der Ruhepose
  greif(seite, ziel, ellbogen = [0, -1, -.3], hand) {
    const A = this.knochen[seite + 'Arm'], F = this.knochen[seite + 'ForeArm'], H = this.knochen[seite + 'Hand']; A.parent.updateWorldMatrix(true, false);
    const inv = A.parent.matrixWorld.clone().invert(), s = A.position.clone(), z = new THREE.Vector3(...ziel).applyMatrix4(inv), po = new THREE.Vector3(...ellbogen).transformDirection(inv);
    const d1 = F.position.clone(), d2 = H.position.clone(), a = d1.length(), b = d2.length(), v = z.clone().sub(s), l = Math.min(v.length(), (a + b) * .998); v.normalize();
    const c = (a * a + l * l - b * b) / (2 * a * l), n = po.sub(v.clone().multiplyScalar(po.dot(v))).normalize(), e = v.clone().multiplyScalar(c * a).add(n.multiplyScalar(Math.sqrt(Math.max(0, 1 - c * c)) * a)), h = v.multiplyScalar(l);
    A.quaternion.setFromUnitVectors(d1.normalize(), e.clone().normalize()); const u = h.sub(e).normalize().applyQuaternion(A.quaternion.clone().invert()); F.quaternion.setFromUnitVectors(d2.normalize(), u);
    if (hand) { const q = A.quaternion.clone().multiply(F.quaternion).invert(); H.quaternion.copy(q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...hand.map((g) => g * Math.PI / 180), 'YXZ')))); } return this;
  }
  mimik(m) { this.netze.forEach((o) => { if (o.morphTargetDictionary) for (const k in o.morphTargetDictionary) o.morphTargetInfluences[o.morphTargetDictionary[k]] = m[k] || 0; }); return this; }
}
export { THREE };
