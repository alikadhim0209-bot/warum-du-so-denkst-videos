// Wasser (Baustein, neu fuer den Hallenbad-Film): ruhige Oberflaeche bei y = 0 mit Ringen, Spiegelung, Brechung, Lichtring am Boden, Unterseite und Kamera halb ueber, halb unter Wasser.
// Alles haengt an EINER Hoehenfunktion (GLSL und JS gleich), darum passen Ring oben, Lichtring unten und Bewegung der Figuren immer zusammen.
import * as M from './maschine.js'; const { THREE } = M, V3 = THREE.Vector3;
export const NR = 10;                                        // so viele Ringe gleichzeitig
export const W = { uWt: { value: 0 }, uRing: { value: [...Array(NR)].map(() => new THREE.Vector4(0, 0, -99, 0)) }, uTempo: { value: 3.2 }, uUnruhe: { value: .25 }, uLicht: { value: 1 }, uTiefe: { value: new THREE.Color('#0d3a2c') } };
const LAENGE = .42, BREIT = .46;                              // Wellenlaenge und Breite eines Rings in Metern
export const HOEHE = `uniform float uWt, uTempo, uUnruhe; uniform vec4 uRing[${NR}];
  float hw_(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec3 welle_(vec2 p){ // x = Hoehe, yz = Steigung
    vec3 o=vec3(0.); for(int i=0;i<${NR};i++){ vec4 q=uRing[i]; float al=uWt-q.z; if(al<=0.||q.w<=0.) continue; vec2 d=p-q.xy; float r=max(length(d),.02),f=r-uTempo*al,e=exp(-f*f/${(BREIT * BREIT).toFixed(4)}); if(e<.002) continue; float ab=q.w/(1.+.16*r)*exp(-al*.16),k=${(2 * Math.PI / LAENGE).toFixed(4)}; float s=cos(k*f); o.x+=ab*e*s; o.yz+=d/r*ab*e*(-k*sin(k*f)-2.*f/${(BREIT * BREIT).toFixed(4)}*s); }
    for(int i=0;i<5;i++){ float a=float(i)*2.4+.7,k=2.1+float(i)*1.73; vec2 w=vec2(cos(a),sin(a)); float ph=dot(p,w)*k+uWt*sqrt(9.8*k)*.62+float(i)*1.9,am=.0085*uUnruhe/(1.+float(i)*.55); o.x+=am*sin(ph); o.yz+=w*am*k*cos(ph); }
    return o; }
  float lichtring_(vec2 p){ float o=0.; for(int i=0;i<${NR};i++){ vec4 q=uRing[i]; float al=uWt-q.z; if(al<=0.||q.w<=0.) continue; float r=length(p-q.xy),f=r-uTempo*al,st=clamp(q.w*38.,0.,1.6)/(1.+.02*r)*exp(-al*.05)*smoothstep(.0,.35,al); o+=st*(1.35*exp(-f*f/.010)+.50*exp(-(f+.36)*(f+.36)/.008)+.22*exp(-(f+.66)*(f+.66)/.008)); } return o; }
  float netz_(vec2 p,float t){ float o=0.; vec2 q=p; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t*.6+float(i)),cos(q.x*1.5-t*.5+float(i)*2.))*.55; } o=1.-abs(sin(q.x*1.6+q.y*.6)*cos(q.y*1.7-q.x*.4)); return pow(clamp(o,0.,1.),9.); }\n`;
export function hoehe(x, z, t = W.uWt.value) { let o = 0; for (const q of W.uRing.value) { const al = t - q.z; if (al <= 0 || q.w <= 0) continue; const r = Math.max(Math.hypot(x - q.x, z - q.y), .02), f = r - W.uTempo.value * al, e = Math.exp(-f * f / (BREIT * BREIT)); o += q.w / (1 + .16 * r) * Math.exp(-al * .16) * e * Math.cos(2 * Math.PI / LAENGE * f); }
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + .7, k = 2.1 + i * 1.73; o += .0085 * W.uUnruhe.value / (1 + i * .55) * Math.sin((x * Math.cos(a) + z * Math.sin(a)) * k + t * Math.sqrt(9.8 * k) * .62 + i * 1.9); } return o; }
export const ringe = (L) => W.uRing.value.forEach((q, i) => L[i] ? q.set(...L[i]) : q.set(0, 0, -99, 0));   // [x, z, Startzeit, Staerke in m]
export const ankunft = (ring, x, z) => ring[2] + Math.hypot(x - ring[0], z - ring[1]) / W.uTempo.value;      // wann der Ring dort ist

// Stoffe unter Wasser: Lichtring, Lichtnetz, Fliesen. art: 'fliesen' (Weltmass), 'haut' (haftet an der Ruhepose), null (nur Licht)
export function nass(m, o = {}) {
  const alt = m.onBeforeCompile, g = (o.groesse ?? .15).toFixed(4); m.onBeforeCompile = (q, r_) => { alt?.call(m, q, r_); Object.assign(q.uniforms, W, { uFg: { value: new THREE.Color(o.fuge ?? '#5b5a48') }, uLinF: { value: new THREE.Color(o.linie ?? '#2b2320') } });
    q.vertexShader = 'varying vec3 vWp_, vRp_, vRn_;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp_ = position; vRn_ = normal;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp_ = (modelMatrix * vec4(transformed, 1.)).xyz;');
    q.fragmentShader = 'varying vec3 vWp_, vRp_, vRn_; uniform vec3 uFg, uLinF; uniform float uLicht;\n' + HOEHE + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      ${o.art ? `{ vec3 P_ = ${o.art === 'haut' ? 'vRp_' : 'vWp_'}, N_ = abs(normalize(${o.art === 'haut' ? 'vRn_' : 'cross(dFdx(vWp_), dFdy(vWp_))'})); vec2 f_ = N_.y > max(N_.x, N_.z) ? P_.xz : N_.x > N_.z ? P_.zy : P_.xy; f_ += vec2(.013, .021); vec2 z_ = f_ / ${g}, c_ = floor(z_), u_ = abs(fract(z_) - .5) * 2.; vec2 w_ = fwidth(z_) * 2.; float br_ = ${(o.breit ?? .06).toFixed(3)}; vec2 l_ = smoothstep(1. - br_ - w_, 1. - br_ + w_ * .3, u_); float fu_ = max(l_.x, l_.y) * clamp(1.4 - max(w_.x, w_.y) * .9, .12, 1.); float h_ = hw_(c_ + 3.7), h2_ = hw_(c_ * 1.7 + 9.1);
        diffuseColor.rgb *= .90 + .17 * h_; ${o.art === 'haut' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105, .125, .10), step(.955, h2_)); diffuseColor.rgb *= 1. - .30 * step(.86, h2_); fu_ *= .95;' : `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.72, .80, .70), step(.93, h2_)); ${o.bahn ? 'float bx_ = abs(abs(mod(vWp_.x + 1.25, 2.5) - 1.25)); diffuseColor.rgb = mix(diffuseColor.rgb, uLinF, (1. - smoothstep(.13, .14, bx_)) * step(.8, N_.y));' : ''}`} diffuseColor.rgb = mix(diffuseColor.rgb, uFg, fu_ * .85); }` : ''}`)
      .replace('#include <opaque_fragment>', `{ float un_ = step(vWp_.y, .0), no_ = ${o.art === 'fliesen' ? 'mix(.16, 1., abs(normalize(cross(dFdx(vWp_), dFdy(vWp_))).y))' : 'clamp(normalize(cross(dFdx(vWp_), dFdy(vWp_))).y * .5 + .75, .25, 1.)'}; float li_ = lichtring_(vWp_.xz) * no_; outgoingLight += un_ * (vec3(.80, 1., .74) * li_ * ${(o.ring ?? .85).toFixed(2)} * uLicht * (.35 + diffuseColor.rgb) + vec3(.32, .55, .38) * netz_(vWp_.xz * 1.3, uWt) * (.10 + .30 * uUnruhe) * no_ * diffuseColor.rgb); }\n#include <opaque_fragment>`); };
  const key = 'nass' + JSON.stringify(o) + (m.customProgramCacheKey ? m.customProgramCacheKey() : ''); m.customProgramCacheKey = () => key; m.extensions = { derivatives: true }; m.needsUpdate = true; return m;
}

// Oberflaeche von oben: spiegelt die Halle, zeigt gebrochen, was darunter ist
const OV = `varying vec3 vW; varying vec4 vS; uniform mat4 uSpM; ${HOEHE} void main(){ vec4 w=modelMatrix*vec4(position,1.); w.y+=welle_(w.xz).x; vW=w.xyz; vS=uSpM*vec4(w.x,0.,w.z,1.); gl_Position=projectionMatrix*viewMatrix*w; }`;
const oben = new THREE.ShaderMaterial({ uniforms: { ...W, uSpM: { value: new THREE.Matrix4() }, tSp: { value: null }, tBr: { value: null }, uRes: { value: new THREE.Vector2() }, uStr: { value: new V3() }, uKraft: { value: 1 } }, vertexShader: OV, fragmentShader: `varying vec3 vW; varying vec4 vS; uniform sampler2D tSp,tBr; uniform vec2 uRes; uniform vec3 uTiefe,uStr; uniform float uKraft; ${HOEHE}
  vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
  void main(){ vec3 h=welle_(vW.xz); vec3 n=normalize(vec3(-h.y,1.,-h.z)); vec3 v=normalize(cameraPosition-vW); float d=length(cameraPosition-vW); float c=max(dot(n,v),0.);
    float fr=clamp(.03+.97*pow(1.-c,4.2),0.,.94); vec2 st=n.xz*vec2(-1.,1.); vec2 a=vS.xy/vS.w+st*.42; vec3 sp=texture2D(tSp,clamp(a,.002,.998)).rgb;
    vec2 b=gl_FragCoord.xy/uRes+st*.20/(1.+d*.10); vec3 br=lin(texture2D(tBr,clamp(b,.002,.998)).rgb);
    vec3 o=mix(br,sp,fr); vec3 l=normalize(uStr-vW); float gl=pow(max(dot(reflect(-l,n),v),0.),900.); o+=vec3(1.,.93,.74)*smoothstep(.30,.7,gl)*.8*uKraft;
    float k=dot(h.yz,h.yz); float ho=dot(normalize(h.yz+1e-5),normalize(uStr.xz-vW.xz)); o+=vec3(.55,.85,.66)*smoothstep(.0016,.02,k)*smoothstep(.2,.9,-ho)*.42*uKraft; o*=1.-.38*smoothstep(.0016,.02,k)*smoothstep(.1,.8,ho);
    gl_FragColor=vec4(o,1.); }` });
oben.userData = { art: 'stoff', kante: 0 };
// Unterseite: ausserhalb des hellen Fensters nach oben spiegelt sie das Gruen, Ringe laufen als helle Linien
const unten = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...W, uStr: { value: new V3() }, uAnz: { value: new V3() } }, vertexShader: OV, fragmentShader: `varying vec3 vW; uniform vec3 uTiefe,uStr,uAnz; ${HOEHE}
  void main(){ vec3 h=welle_(vW.xz); vec3 n=normalize(vec3(h.y,-1.,h.z)); vec3 v=normalize(cameraPosition-vW); float d=length(cameraPosition-vW),c=max(dot(n,v),0.); float f=smoothstep(.56,.74,c);
    vec3 o=mix(uTiefe*1.55,vec3(.030,.026,.050),f); vec3 l=normalize(uStr-vW); float g=smoothstep(9.,0.,length(vW.xz-uStr.xz)); o+=vec3(.55,.62,.36)*g*g*.55; float r=smoothstep(2.6,0.,length(vW.xz-uAnz.xz)*.55); o+=vec3(.9,.10,.05)*r*.30;
    float k=length(h.yz); float s=dot(h.yz,normalize(vec2(.4,.9))); o+=vec3(.55,.95,.66)*smoothstep(.03,.20,s)*.65; o*=1.-.45*smoothstep(.03,.2,-s);
    o=mix(uTiefe,o,exp(-d*.085)); gl_FragColor=vec4(o,1.); }` });
unten.userData = { art: 'stoff', kante: 0 };

const GANZ = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class WasserMaschine extends M.Maschine {
  constructor(c, o) { super(c, o); const { w, h } = o; this.b = w; this.h_ = h; const ft = () => { const t = new THREE.FramebufferTexture(w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; }; this.tO = ft(); this.tU = ft(); this.tB = ft(); this.rS = new THREE.WebGLRenderTarget(Math.round(w * .6), Math.round(h * .6), { type: THREE.HalfFloatType, samples: 2 }); this.kS = new THREE.PerspectiveCamera(); this.kU = new THREE.PerspectiveCamera(); this.r.localClippingEnabled = false;
    const g = new THREE.PlaneGeometry(30, 34, 300, 340); g.rotateX(-Math.PI / 2); this.oben = new THREE.Mesh(g, oben); this.unten = new THREE.Mesh(g, unten); for (const q of [this.oben, this.unten]) { q.frustumCulled = false; q.userData.gid = 3; }
    this.mix = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...W, tO: { value: this.tO }, tU: { value: this.tU }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new V3() }, uNah: { value: .30 }, uFall: { value: 0 } }, vertexShader: GANZ, fragmentShader: `varying vec2 vUv; uniform sampler2D tO,tU; uniform mat4 uInv; uniform vec3 uCam; uniform float uNah,uFall; ${HOEHE}
      void main(){ vec4 p=uInv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uCam),q=uCam+d*uNah; float h=welle_(q.xz).x*.8+.0035*sin(q.x*21.+uWt*1.7)+.0025*sin(q.x*47.-uWt*2.3); float s=(q.y-h)/uNah;   // >0 ueber Wasser
        vec3 o=texture2D(tO,vUv+vec2(0.,-.02*exp(-max(s,0.)*60.))).rgb, u=texture2D(tU,vUv+vec2(0.,.02*exp(-max(-s,0.)*40.))).rgb; vec3 c=mix(u,o,smoothstep(-.0015,.0015,s));
        float b=smoothstep(-.030,-.004,s)*smoothstep(.0035,.0,s); c=mix(c,vec3(.02,.07,.05),b*.78); float l=smoothstep(-.0055,-.0025,s)*smoothstep(.0012,-.0008,s); c=mix(c,vec3(.62,.86,.70),l*.70); gl_FragColor=vec4(c,1.); }` })); this.mix.frustumCulled = false; this.mS = new THREE.Scene(); this.mS.add(this.mix); }
  hol(t) { this.r.setRenderTarget(null); this.r.copyFramebufferToTexture(t); }
  // welt: { s, strahler, anzeige, tag(art) } ; tag schaltet Dinge je Durchgang um ('oben' | 'unten' | 'bruch' | 'spiegel')
  wasserbild(welt, cam, t = 0) {
    const { s } = welt, r = this.r; if (this.oben.parent !== s) s.add(this.oben, this.unten); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); const y = cam.position.y, nah = .30, th = Math.tan(cam.fov * Math.PI / 360) * nah * 1.3; const mitO = y > -th - .05, mitU = y < th + .05; oben.uniforms.uStr.value.copy(welt.strahler); unten.uniforms.uStr.value.copy(welt.strahler); unten.uniforms.uAnz.value.copy(welt.anzeige);
    const nebel = new THREE.FogExp2(W.uTiefe.value.clone(), welt.truebe ?? .085);
    if (mitO) { const kO = cam.clone(); if (kO.position.y < .035) kO.position.y = .035; kO.updateMatrixWorld(true);
      // Spiegelung: gleiche Kamera, an der Oberflaeche gekippt
      const K = this.kS, z = new V3(0, 0, -1).applyQuaternion(kO.quaternion), up = new V3(0, 1, 0).applyQuaternion(kO.quaternion); K.position.set(kO.position.x, -kO.position.y, kO.position.z); K.up.set(-up.x, up.y, -up.z).normalize(); K.up.set(up.x, -up.y, up.z).multiplyScalar(-1); K.lookAt(K.position.x + z.x, K.position.y - z.y, K.position.z + z.z); K.projectionMatrix.copy(kO.projectionMatrix); K.near = cam.near; K.far = cam.far; K.updateMatrixWorld(true); K.matrixWorldInverse.copy(K.matrixWorld).invert();
      this.oben.visible = this.unten.visible = false; s.fog = null; welt.tag?.('spiegel'); r.clippingPlanes = [new THREE.Plane(new V3(0, 1, 0), .004)]; r.setRenderTarget(this.rS); r.setClearColor(s.userData.himmel ?? 0, 1); r.clear(); r.render(s, K); r.clippingPlanes = [];
      oben.uniforms.uSpM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(K.projectionMatrix).multiply(K.matrixWorldInverse); oben.uniforms.tSp.value = this.rS.texture;
      s.fog = nebel; const hi = s.userData.himmel; s.userData.himmel = W.uTiefe.value.getHex(THREE.LinearSRGBColorSpace); welt.tag?.('bruch'); r.clippingPlanes = [new THREE.Plane(new V3(0, -1, 0), .01)]; this.zeichne(s, kO, t); r.clippingPlanes = []; this.hol(this.tB); s.userData.himmel = hi; s.fog = null; oben.uniforms.tBr.value = this.tB; oben.uniforms.uRes.value.set(this.c.width, this.c.height);
      this.oben.visible = true; welt.tag?.('oben'); this.zeichne(s, kO, t); this.hol(this.tO); }
    if (mitU) { const kU = cam.clone(); if (kU.position.y > -.035) kU.position.y = -.035; if (mitO) kU.fov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) / (welt.lupe ?? 1.33)) * 180 / Math.PI; kU.updateProjectionMatrix(); kU.updateMatrixWorld(true); this.oben.visible = false; this.unten.visible = true; s.fog = nebel; const hi = s.userData.himmel; s.userData.himmel = W.uTiefe.value.getHex(THREE.LinearSRGBColorSpace); welt.tag?.('unten'); this.zeichne(s, kU, t); this.hol(this.tU); s.userData.himmel = hi; s.fog = null; }
    const u = this.mix.material.uniforms; u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.uCam.value.copy(cam.position); r.setRenderTarget(null); if (mitO && mitU) r.render(this.mS, this.pC); this.unten.visible = this.oben.visible = false;
  }
}
export { THREE };
