// Farbtreue: Haut und Kleidung behalten in jedem Licht ihre eigene Farbe, Schatten laufen weich aus und werden nie reinblau.
// FARB.k (0..1) wird je Einstellung gesetzt; im Dunkeln und draussen kleiner. Dazu Strick und Falten fuer den Pullover und ein Rollkragen am Hals.
import { THREE, mat } from '/maschine.js'; const { min, max, hypot, PI, cos, sin, abs } = Math, V3 = THREE.Vector3;
export const FARB = { k: { value: .85 }, ton: { value: new THREE.Color(1.03, 1, .95) }, tief: { value: .34 } };
const RAUSCH = `float fh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float fn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y); }`;
export function treu(m, o = {}) { const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.call(m) || ''; const strick = !!o.strick;
  m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.uFk = FARB.k; s.uniforms.uFt = FARB.ton; s.uniforms.uFl = FARB.tief;
    if (strick) s.vertexShader = 'varying vec3 vFr;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFr = position;');
    let f = 'uniform float uFk,uFl; uniform vec3 uFt;\n' + (strick ? 'varying vec3 vFr;\n' + RAUSCH + '\n' : '') + s.fragmentShader;
    // weiche Lichtgrenze statt harter Stufe
    f = f.replace('#include <gradientmap_pars_fragment>', `vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) { return vec3( smoothstep( -.02, ${o.weich ?? '.42'}, dot( normal, lightDirection ) ) ); }`);
    if (strick) f = f.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 r=vFr; float sei=step(.30,abs(r.x)); float a=mix(atan(r.x,r.z+.02)*.16, r.y*1.0+r.z*.5, sei), h=mix(r.y, abs(r.x), sei);
        vec2 g=vec2(a/.0125,h/.0100); float x=fract(g.x)-.5; float y=fract(g.y+abs(x)*1.1);                               // Maschen als V
        float w=max(fwidth(g.x),fwidth(g.y)); float ma=smoothstep(.0,.22,y)*smoothstep(1.,.80,y)*smoothstep(.5,.36,abs(x)); float nah=1.-smoothstep(.35,.95,w);
        float ri=.5+.5*cos(g.x*2.0944); float bund=1.-smoothstep(1.345,1.385,r.y)*(1.-smoothstep(.70,.72,abs(r.x))); 
        float n1=fn2(vec2(a*9.+h*5.,h*13.-a*3.)), n2=fn2(vec2(a*16.-h*7.,h*24.)); float fa=abs(n1-.5)*2.; float falte=smoothstep(.0,.16,fa); float bausch=mix(.80,1.12,n2);
        float k=mix(1.,mix(.62,1.10,ma),nah*.85); k*=mix(1.,mix(.72,1.06,smoothstep(.15,.6,ri)),bund*.8); k*=mix(.66,1.,falte)*bausch; diffuseColor.rgb*=k; }`);
    f = f.replace(/vec3 outgoingLight = [^;]+;/, (z) => z + `
      { vec3 alb=max(diffuseColor.rgb,vec3(.006)); vec3 li=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/alb; float g=dot(li,vec3(.30,.55,.15));
        float fl=uFl*${o.k ?? '1.'}; float z2=fl+(1.0-fl)*(1.-exp(-g*1.35)); vec3 neu=alb*uFt*z2*.96; outgoingLight=mix(outgoingLight,neu+totalEmissiveRadiance,uFk*${o.k ?? '1.'}); }`);
    s.fragmentShader = f; };
  m.customProgramCacheKey = () => 'treu' + (o.weich ?? '') + (o.k ?? '') + (strick ? 'S' : '') + key; m.needsUpdate = true; return m; }
export function figurTreu(f, wer = () => ({})) { for (const n of f.netze) { const m = n.material; if (!m.isMeshToonMaterial || n.userData.auge) continue; treu(m, wer(n) || {}); } }

// Rollkragen: Ringe um den Hals, unten breit im Pullover, oben eng umgeschlagen; geht mit Hals und Brust mit
export function kragen(f, farbe, o = {}) { const ko = f.netze.find((n) => n.name === 'koerper'), kl = f.netze.find((n) => n.name === (o.netz || 'kleidung1')); const P = ko.geometry.attributes.position, Q = kl.geometry.attributes.position, q = new V3();
  const N = 40, Y = o.y; const cx = o.cx ?? 0, cz = o.cz ?? 0; const mess = (y, a, h) => { let m = 0; for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); if (abs(q.y - y) > h) continue; const x = q.x - cx, z = q.z - cz, d = hypot(x, z); if (d > .13) continue; let w = abs(Math.atan2(x, z) - a); w = min(w, 2 * PI - w); if (w < .35) m = max(m, d); } return m; };
  const pos = [], idx = [], nor = [], si = [], sw = [], nah = (A, G, x, y, z) => { let b = 0, w = 9; for (let i = 0; i < A.count; i++) { const d = (A.getX(i) - x) ** 2 + (A.getY(i) - y) ** 2 + (A.getZ(i) - z) ** 2; if (d < w) { w = d; b = i; } } return [b, G]; };
  const RR = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI - PI; let r = 0; for (const y of Y.mess) r = max(r, mess(y, a, .025)); return r || .05; }); const R2 = RR.map((_, i) => { let s = 0; for (let k = -3; k <= 3; k++) s += max(RR[(i + k + N) % N], .045); return s / 7; });
  Y.ringe.forEach(([y0, d, wo], j) => { for (let i = 0; i < N; i++) { const a = i / N * 2 * PI - PI, y = y0 + (wo ? .020 * max(0, cos(a)) : 0), r = R2[i] + d + .0022 * cos(i * 2 * PI / 2); const x = cx + sin(a) * r, z = cz + cos(a) * r; pos.push(x, y, z); const [b, G] = wo ? nah(P, ko.geometry, x, y, z) : nah(Q, kl.geometry, x, y, z); for (let k = 0; k < 4; k++) { si.push(G.attributes.skinIndex.getComponent(b, k)); sw.push(G.attributes.skinWeight.getComponent(b, k)); } if (j) { const p = j * N + i, p1 = j * N + (i + 1) % N; idx.push(p, p1, p - N, p1, p1 - N, p - N); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, mat(farbe, { side: THREE.DoubleSide, kante: .8 })); m.name = 'rollkragen'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; ko.parent.add(m); m.position.copy(ko.position); m.quaternion.copy(ko.quaternion); m.scale.copy(ko.scale); m.bind(ko.skeleton, ko.bindMatrix); f.netze.push(m); return m; }
