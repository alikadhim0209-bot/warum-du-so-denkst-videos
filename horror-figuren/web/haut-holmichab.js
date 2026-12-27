// Gesichtshaut fuer „Standort“: Zeichnung statt glatter Flaeche. Augenringe, geroetete Lider, verlaufene Wimperntusche, Traenen als Tropfen mit Spur,
// weiche Falten, die mit der Mimik kommen und gehen, Nasenruecken und Nasenfluegel. Alles je Bildpunkt an der Ruheform, wandert also mit der Haut mit.
import { THREE } from '/maschine.js';
const GL = `
varying vec3 vGes; uniform vec4 uGa, uGf, uGr, uGt; uniform vec3 uGring, uGfalt; uniform float uGtu, uGfl, uGmal, uGmu;
float gh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float gn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z); }
// Abstand zur Bogenlinie a-b-c: x = Abstand mit Vorzeichen, y = Lauf 0..1
vec2 gbog(vec2 p, vec2 a, vec2 b, vec2 c){ float m=9.,tt=0.,sg=1.; vec2 o=a; for(int i=1;i<=9;i++){ float u=float(i)/9.; vec2 q=mix(mix(a,b,u),mix(b,c,u),u),d=q-o,w=p-o; float h=clamp(dot(w,d)/dot(d,d),0.,1.); float l=length(w-d*h); if(l<m){ m=l; tt=u-(1.-h)/9.; sg=sign(d.x*w.y-d.y*w.x); } o=q; } return vec2(m*sg,tt); }
// Falte: dunkle Rinne, daneben ein heller Wulst
vec2 gfal(vec2 p, vec2 a, vec2 b, vec2 c, float w){ vec2 g=gbog(p,a,b,c); float e=pow(max(0.,sin(3.1416*clamp(g.y,0.,1.))),.6); float ww=w*(.45+.55*e)+fwidth(g.x)*.5; return vec2(exp(-pow(abs(g.x)/ww,2.))*e, exp(-pow((g.x-2.4*w)/(1.7*w),2.))*e); }
`;
const MAL = `
{ float s=uGa.z, sd=vGes.x>0.?1.:-1.; float A=abs(vGes.x)/s, B=(vGes.y-uGa.y)/s; vec2 p=vec2(A+sd*.006,B+sd*.006), q=vec2((abs(vGes.x)-uGa.x)/s,B); vec3 v=vGes/s; float vorn=smoothstep(uGa.w,uGa.w+.35*s,vGes.z);
  float px=max(length(vec2(dFdx(v.x)+dFdx(v.z),dFdy(v.y))),1e-5);
  // Flecken, Adern, Poren
  float n1=gn(v*3.1), n2=gn(v*9.+7.), n3=gn(v*27.+3.), po=gn(v*85.)*smoothstep(.02,.004,px); vec3 c=diffuseColor.rgb;
  c*=1.+uGmal*((n1-.5)*.16+(n2-.5)*.12+(n3-.5)*.09-(po>.0?smoothstep(.60,.85,po)*.12:0.));
  float rot=(exp(-pow(length(vec2(A,B+.36)*vec2(1.,1.1))/.15,2.))*.8+exp(-pow(length(vec2(A-.47,B+.34)/vec2(.22,.17)),2.))*(.5+.6*n2))*vorn; c*=mix(vec3(1.),vec3(1.02,.80,.78),clamp(rot*uGr.z,0.,1.));
  { vec3 z=floor(v*13.); float h=gh(z+2.); vec3 m=(z+.3+.4*vec3(gh(z+5.),gh(z+9.),gh(z+13.)))/13.; float d=length(v-m); c*=1.-uGfl*step(.80,h)*smoothstep(.022*(.6+h),.008,d)*.34; }
  // Muttermal auf der linken Wange, leicht unregelmaessig
  if(uGmu>0. && sd>0.){ vec2 mm=vec2(A-.455,B+.565); float r=length(mm*vec2(1.,1.12))/(.0235*(1.+.22*(gn(v*30.)-.5))); c=mix(c,c*vec3(.34,.22,.19),smoothstep(1.12,.80,r)*uGmu*(.86+.14*n3)); c*=1.+.22*exp(-pow(length(mm+vec2(-.007,-.008))/.007,2.))*uGmu; }
  // Augenhoehle: Ring, Traenensack, geroetete Lider
  float u=q.x/.225, aus=smoothstep(1.25,.55,length(vec2(u,(q.y+.055)/.175))), unten=smoothstep(.02,-.06,q.y), ring=aus*(unten+.45*(1.-unten)); ring*=.80+.4*n2; ring+=.5*exp(-pow(length(vec2(q.x+.145,q.y+.03)/vec2(.055,.09)),2.));
  c*=mix(vec3(1.),uGring,clamp(ring*uGr.x,0.,1.)*vorn);
  float lid=exp(-pow((length(vec2(q.x/.190,(q.y+.005)/.088))-1.05)/.20,2.))*vorn; c*=mix(vec3(1.),vec3(1.04,.60,.58),lid*uGr.y);
  vec2 f; float k=0.,hell=0.;
  f=gfal(q,vec2(-.150,-.085),vec2(-.01,-.225),vec2(.165,-.095),.012); k+=f.x*uGr.w; hell-=f.y*0.; hell+=exp(-pow(length(vec2(q.x/.13,(q.y+.118)/.028)),2.))*uGr.w*.55;
  f=gfal(q,vec2(-.135,-.115),vec2(.00,-.285),vec2(.13,-.165),.010); k+=f.x*uGr.w*.45;
  f=gfal(p,vec2(.150,-.265),vec2(.285,-.40),vec2(.335,-.675),.017); k+=f.x*uGf.x; hell+=f.y*uGf.x*.6;
  f=gfal(p,vec2(.335,-.715),vec2(.375,-.80),vec2(.330,-.905),.013); k+=f.x*uGf.w; hell+=f.y*uGf.w*.4;
  for(int i=0;i<3;i++){ float y=.515+.088*float(i), wl=.012*sin(v.x*9.+float(i)*2.1)+.008*sin(v.x*21.+float(i)); f=gfal(vec2(v.x,B+wl),vec2(-.33+.03*float(i),y),vec2(.02,y+.045),vec2(.32-.05*float(i),y-.005),.012); k+=f.x*uGf.y*(1.-.18*float(i)); hell+=f.y*uGf.y*.4; }
  f=gfal(p,vec2(.050,.155),vec2(.072,.24),vec2(.050,.335),.012); k+=f.x*uGf.z; f=gfal(p,vec2(.108,.18),vec2(.122,.25),vec2(.112,.30),.009); k+=f.x*uGf.z*.6;
  f=gfal(q,vec2(.245,.02),vec2(.31,.045),vec2(.37,.11),.008); k+=f.x*uGf.x*.6; f=gfal(q,vec2(.245,-.025),vec2(.32,-.035),vec2(.385,-.02),.008); k+=f.x*uGf.x*.6; f=gfal(q,vec2(.235,-.065),vec2(.30,-.10),vec2(.355,-.125),.008); k+=f.x*uGf.x*.45;
  // Nase: Ruecken, Fluegel
  k+=exp(-pow((A-mix(.075,.055,smoothstep(-.25,.05,B)))/.026,2.))*smoothstep(-.31,-.18,B)*smoothstep(.14,-.04,B)*.24*vorn; hell+=exp(-pow(A/.024,2.))*smoothstep(-.34,-.26,B)*smoothstep(.12,-.05,B)*.32*vorn;
  f=gfal(p,vec2(.100,-.255),vec2(.185,-.300),vec2(.128,-.395),.0125); k+=f.x*.62; k+=exp(-pow(length(vec2(A/.030,(B+.445)/.035)),2.))*.16*vorn;
  k*=vorn; c=mix(c,c*uGfalt,clamp(k,0.,.92)); c*=1.+.16*clamp(hell,0.,1.)*vorn;
  // Wimperntusche: Schleier unterm Lid und duenne Laeufer
  if(uGtu>0.){ float ru=exp(-pow((q.y+.112)/.030,2.))*smoothstep(.20,.13,abs(q.x))*(.35+.9*n3); float la=0.; for(int i=0;i<4;i++){ float fi=float(i), x0=-.085+.066*fi+.012*sd*sin(fi*3.), le=(.13+.24*fract(sin(fi*7.3+sd)*43.7))*uGtu, d=q.x-x0-.022*sin((q.y+.1)*13.+fi*2.); float y=-(q.y+.105); la+=exp(-pow(d/(.0085+.010*smoothstep(0.,le,y)),2.))*smoothstep(-.01,.015,y)*smoothstep(le,le*.35,y)*(.55+.5*n3); } c=mix(c,vec3(.018,.014,.018),clamp(ru*.62+la*.60,0.,.80)*min(1.,uGtu*1.5)*vorn); }
  // Traenen: feuchte Spur und Tropfen
  float gl=0.; for(int i=0;i<4;i++){ float h=i==0?uGt.x:i==1?uGt.y:i==2?uGt.z:uGt.w; if(h<=0.) continue; if((i<2)!=(sd>0.)) continue; bool in_=(i==0||i==2); float x0=in_?-.045:.085, le=in_?.64:.46, y=-(q.y+.088), uu=y/le, x=x0+.045*sin(uu*2.6+float(i))+.030*uu; float kopf=min(h,1.), tr=h<1.?h:fract(h); float d=(q.x-x), br=.0095+.003*sin(y*40.+float(i)); float an=smoothstep(-.01,.01,y)*smoothstep(kopf+.01,kopf-.02,uu); float sp=smoothstep(br+px,br-px,abs(d))*an; c*=1.-.10*sp-.24*sp*smoothstep(br*.35,br*.9,d); gl+=sp*(smoothstep(.45,.95,sin(y*52.+float(i)*2.+n2*5.))*.55+.22)*smoothstep(br*.9,0.,abs(d+br*.35));
    x=x0+.045*sin(tr*2.6+float(i))+.030*tr; float ky=y-tr*le; vec2 t=vec2(q.x-x,ky)/vec2(.026,.037); if(ky<0.) t.x*=1.+(-ky)/.030*1.1; float r=length(t); float dr=smoothstep(1.+px*40.,1.-px*40.,r)*smoothstep(.0,.05,tr)*smoothstep(1.,.93,tr); c=mix(c,c*mix(1.10,.62,smoothstep(.35,1.,r)*smoothstep(.7,-.5,t.y)),dr*.85); gl+=dr*(smoothstep(.34,.16,length(t-vec2(-.30,-.28)))*.9+.35*smoothstep(.55,.95,r)*smoothstep(.0,.9,t.y)*smoothstep(1.,.9,r)); }
  // nasser Lidrand
  float na=min(1.,max(max(uGt.x,uGt.y),max(uGt.z,uGt.w))*8.); gl+=na*exp(-pow((q.y+.083-.25*q.x*q.x)/.007,2.))*smoothstep(.15,.09,abs(q.x))*.4;
  diffuseColor.rgb=c; vGl=gl*vorn; }
`;
// o: ring [r,g,b] Farbfaktor, staerke, lid, wange, sack, falt [r,g,b], grund [Nase-Mund, Stirn, Zorn, Mundwinkel], flecken, mal
export function gesichtshaut(f, o) {
  f.obj.updateMatrixWorld(true); let ey = null; f.obj.traverse((n) => { if (n.isSkinnedMesh && !ey) { const i = n.skeleton.bones.findIndex((b) => b.name === 'Auge_L'); if (i >= 0) ey = new THREE.Vector3().setFromMatrixPosition(n.skeleton.boneInverses[i].clone().invert()); } });
  const U = { uGa: { value: new THREE.Vector4(Math.abs(ey.x), ey.y, .1 * (o.kopf || 1), ey.z - .055) }, uGf: { value: new THREE.Vector4(...o.grund) }, uGr: { value: new THREE.Vector4(o.staerke, o.lid, o.wange ?? .6, o.sack) }, uGt: { value: new THREE.Vector4(0, 0, 0, 0) }, uGring: { value: new THREE.Vector3(...o.ring) }, uGfalt: { value: new THREE.Vector3(...o.falt) }, uGtu: { value: 0 }, uGfl: { value: o.flecken ?? .5 }, uGmal: { value: o.mal ?? 1 }, uGmu: { value: o.muttermal ?? 0 } };
  for (const n of f.netze) { if (!/^kopf/.test(n.name)) continue; const m = n.material, alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vGes;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGes = position;'); s.fragmentShader = GL + 'float vGl;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vGl = 0.;' + MAL).replace('#include <opaque_fragment>', 'outgoingLight += vGl * (.10 + .75 * dot(outgoingLight, vec3(.3333)) / max(dot(diffuseColor.rgb, vec3(.3333)), .02)) * vec3(.86, .94, 1.);\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'ges' + f.nm + (key ? key() : ''); m.needsUpdate = true; }
  const alt = f.mimik.bind(f), g = o.grund, p = (m, k) => Math.max(m[k + '_l'] || 0, m[k + '_r'] || 0), c1 = (x) => Math.min(1, Math.max(0, x));
  f.mimik = (m) => { const r = alt(m); U.uGf.value.set(c1(g[0] + .55 * p(m, 'laecheln') + .5 * p(m, 'oberlippe') + .25 * (m.traurig || 0) + .3 * p(m, 'breit')) * .85, c1(g[1] + .7 * p(m, 'b_hoch') + .65 * p(m, 'b_innen') + .35 * (m.traurig || 0)) * .75, c1(g[2] + .8 * p(m, 'b_runter') + .9 * (m.wut || 0)) * .85, c1(g[3] + .8 * p(m, 'ecke_runter') + .45 * (m.traurig || 0)) * .75); return r; };
  // Traenen: vier Laeufer, jeder braucht etwa zwei Sekunden, die Spur bleibt. an = Zeitpunkt, ab dem geweint wird
  f.haut = { U, weint(t, an, tusche) { const V = [[0, 2.3], [1.15, 1.9], [.55, 2.2], [1.9, 2.0]]; U.uGt.value.set(...V.map(([d, l]) => { const u = (t - an - d) / l; if (u <= 0) return 0; const n = Math.floor(u / 1.35), w = Math.min(1, (u - n * 1.35)); return Math.min(n, 1) + Math.min(.999, w * w * (3 - 2 * w) * .75 + w * .25); })); U.uGtu.value = tusche; if (o.lidweint) { const u = Math.min(1, Math.max(0, (t - an) / 3)); U.uGr.value.y = o.lid + (o.lidweint - o.lid) * u * u * (3 - 2 * u); } } }; return f.haut; }
// Hautton und Haarfarbe bleiben unter jedem Licht gleich: Lichtfarbe wird zu neutral gezogen
// eng: Haut bleibt zwischen Licht- und Schattenseite in einem festen Rahmen [dunkelste, hellste Beleuchtung], weich begrenzt; so ist der Hautton in jeder Einstellung derselbe
export function lichtneutral(f, wie, eng) { for (const o of f.netze) { const k = wie[Object.keys(wie).find((n) => o.name.startsWith(n))]; if (!k || !o.material.color) continue; const m = o.material, alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), U = m.userData.neutral = { value: k, voll: k }, EN = { value: eng && /^(kopf|koerper|naegel)/.test(o.name) ? new THREE.Vector2(...eng) : new THREE.Vector2(0, 9) };
    m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.uNeu = U; s.uniforms.uEng = EN; s.fragmentShader = 'uniform float uNeu; uniform vec2 uEng;\n' + s.fragmentShader.replace('#include <opaque_fragment>', '{ vec3 bn = max(diffuseColor.rgb, vec3(.01)), ln = outgoingLight / bn; float hn = dot(ln, vec3(.36, .50, .14)); vec3 lz = mix(ln, vec3(hn), uNeu); if (uEng.x > 0.) { float a = uEng.x, b = uEng.y, h2 = dot(lz, vec3(.36, .50, .14)), z = sqrt((h2 - a) * (h2 - a) + .004), y = .5 * (h2 + a + z), w = sqrt((y - b) * (y - b) + .004); y = .5 * (y + b - w); lz *= y / max(h2, .001); lz = mix(vec3(y), lz, min(1., h2 / a)); } outgoingLight = bn * min(lz, vec3(1.22)); }\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'neu' + o.name + f.nm + (key ? key() : ''); m.needsUpdate = true; } }
// Schrift auf der Dienstmarke
export function markenschrift(f) { const o = f.netze.find((n) => /^marke/.test(n.name)), g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox, c = document.createElement('canvas'); c.width = 512; c.height = 604; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; const bog = (s, r, von, gr) => { x.font = `800 ${gr}px Mont`; const n = s.length; for (let i = 0; i < n; i++) { const a = von * (i / (n - 1) * 2 - 1); x.save(); x.translate(256, 302); x.scale(1, 1.18); x.rotate(r > 0 ? a : -a); x.translate(0, -r); x.fillText(s[i], 0, 0); x.restore(); } }; x.fillStyle = '#3a2608'; bog('KRIMINALPOLIZEI', 192, 1.75, 42); bog('SEEKREIS', -192, .62, 40); x.fillStyle = '#f1d68c'; x.font = '800 62px Mont'; x.fillText('KRIPO', 256, 262); x.font = '800 58px Mont'; x.fillText('4117', 256, 340); x.fillRect(176, 298, 160, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(.0512, .0604), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.material.userData = { art: 'stoff', kante: 0 }; m.castShadow = false; const B = o.skeleton.bones, i = B.findIndex((q) => /Spine2$/.test(q.name)), M = new THREE.Matrix4().makeTranslation((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z + .0006); m.applyMatrix4(new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[i], M)); B[i].add(m); return m; }
