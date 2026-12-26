// Mund im fertigen Film: klare Lippenkante (Farbverlauf der Ecken wird je Bildpunkt zur Kante) und dunkle Mundhoehle, solange der Mund (fast) zu ist (keine einzelnen Zahnreste in den Winkeln)
import { THREE } from '/maschine.js';
const lin = (c) => { const n = parseInt(c.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = new THREE.Color(); f.r = q[0]; f.g = q[1]; f.b = q[2]; return f; };
// Lippenform als glatte Kurve (Amorbogen oben, runde Unterlippe) in der Ruhelage, je Bildpunkt; innen bleibt die Lippe rot
export function lippenkante(f, haut, lippe, farbe) {
  const h = lin(haut), li = lin(lippe), d = new THREE.Vector3(li.r - h.r, li.g - h.g, li.b - h.b), L2 = d.lengthSq(); let n = 0;
  for (const o of f.netze) { if (!/kopf/.test(o.name)) continue; const G = o.geometry, C = G.attributes.color, P = G.attributes.position, N = C.count, a = new Float32Array(N), kern = [], fern = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = C.getX(i) - h.r, g = C.getY(i) - h.g, b = C.getZ(i) - h.b, s = (r * d.x + g * d.y + b * d.z) / L2; fern[i] = Math.hypot(r - s * d.x, g - s * d.y, b - s * d.z); a[i] = s; if (s > .93 && s < 1.07 && fern[i] < .02) kern.push(i); }
    const q = kern.map((i) => [P.getX(i), P.getY(i), P.getZ(i)]); n += kern.length; f.kern = kern;
    for (let i = 0; i < N; i++) { let m = 9; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (a[i] > .02) for (const p of q) m = Math.min(m, Math.hypot(x - p[0], y - p[1], z - p[2])); a[i] = m > .012 || a[i] < .02 ? 0 : fern[i] > .05 || a[i] > .97 ? 1 : a[i]; }
    G.setAttribute('lippe', new THREE.BufferAttribute(a, 1)); const alt = o.material.onBeforeCompile;
    o.material.onBeforeCompile = (s, r) => { alt?.call(o.material, s, r); s.uniforms.uLd = { value: d }; const e = lin(farbe); s.uniforms.uLn = { value: new THREE.Vector3(e.r - h.r, e.g - h.g, e.b - h.b) }; s.vertexShader = 'attribute float lippe; varying float vLi; varying vec3 vLp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLi = lippe; vLp = position;'); s.fragmentShader = 'varying float vLi; varying vec3 vLp; uniform vec3 uLd, uLn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float x = abs(vLp.x), q = min(x/.0238, 1.), ym = 1.7128 - .0016*q*q; float top = ym + .0068*pow(1. - pow(q, 2.1), .85) - .0013*exp(-x*x/.0000100), bot = ym - .0088*pow(1. - q*q, .62);\n      float sd = min(top - vLp.y, vLp.y - bot); if (x > .0238) sd = -.001; float w = max(fwidth(vLp.y), .00012)*.9; float m = smoothstep(-w, w, sd)*step(.13, vLp.z); float innen = step(vLp.z, .1675 - 26.*x*x)*step(.5, vLi); m = max(m, innen); diffuseColor.rgb += m*uLn - vLi*uLd; if ((!gl_FrontFacing && vLp.z > .12 && abs(vLp.y - 1.712) < .030) || (x < .0275 && abs(vLp.y - 1.712) < .014 && vLp.z < .1630 - 26.*x*x)) diffuseColor.rgb = vec3(.055, .009, .011); }'); };
    o.material.customProgramCacheKey = () => 'lippe' + o.name; o.material.needsUpdate = true; }
  if (!n) throw new Error('keine Lippe gefunden: ' + f.nm + ' ' + f.netze.map((o) => o.name + ':' + (o.geometry.attributes.color ? [0, 1, 2].map((i) => o.geometry.attributes.color.array[i]) : '-')).join(' | '));
}
// Spalt zwischen Ober- und Unterlippe in der Mitte (mm), aus den bewegten Lippenpunkten selbst
export function spalt(f) {
  const o = f.netze.find((q) => /kopf/.test(q.name) && q.geometry.attributes.lippe), G = o.geometry, P = G.attributes.position, D = o.morphTargetDictionary, Q = G.morphAttributes.position, K = Q[D.kiefer], mitte = f.kern.filter((i) => Math.abs(P.getX(i)) < .0045), tief = Math.min(...mitte.map((i) => K.getY(i)));
  const oben = mitte.filter((i) => K.getY(i) > tief * .4), unten = mitte.filter((i) => K.getY(i) <= tief * .4), rel = G.morphTargetsRelative; if (!oben.length || !unten.length) throw new Error('Lippen nicht gefunden');
  const y = (i, m) => { let v = P.getY(i); for (const k in m) if (m[k] && k in D) v += m[k] * (Q[D[k]].getY(i) - (rel ? 0 : P.getY(i))); return v; };
  return (m) => 1000 * (Math.min(...oben.map((i) => y(i, m))) - Math.max(...unten.map((i) => y(i, m))));
}
export function dunkel(f, a, b) { const Z = f.netze.filter((o) => /mund/.test(o.name)), alt = f.mimik.bind(f), c = lin('#2a0a0e'), sp = spalt(f); f.mimik = (m) => { f.vorher?.(m); f.auf = sp(m); const u = Math.min(1, Math.max(0, (f.auf - a) / (b - a))), k = u * u * (3 - 2 * u); for (const o of Z) o.material.color.setRGB(c.r + (1 - c.r) * k, c.g + (1 - c.g) * k, c.b + (1 - c.b) * k); return alt(m); }; }
