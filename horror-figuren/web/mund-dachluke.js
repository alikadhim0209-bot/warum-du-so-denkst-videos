// Mund im fertigen Film: klare Lippenkante (Farbverlauf der Ecken wird je Bildpunkt zur Kante) und dunkle Mundhoehle, solange der Mund (fast) zu ist (keine einzelnen Zahnreste in den Winkeln)
import { THREE } from '/maschine.js';
const lin = (c) => { const n = parseInt(c.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = new THREE.Color(); f.r = q[0]; f.g = q[1]; f.b = q[2]; return f; };
export function lippenkante(f, haut, lippe) {
  const h = lin(haut), li = lin(lippe), d = new THREE.Vector3(li.r - h.r, li.g - h.g, li.b - h.b), L2 = d.lengthSq(); let n = 0;
  for (const o of f.netze) { if (!/kopf/.test(o.name)) continue; const G = o.geometry, C = G.attributes.color, P = G.attributes.position, N = C.count, a = new Float32Array(N), kern = [], fern = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = C.getX(i) - h.r, g = C.getY(i) - h.g, b = C.getZ(i) - h.b, s = (r * d.x + g * d.y + b * d.z) / L2; fern[i] = Math.hypot(r - s * d.x, g - s * d.y, b - s * d.z); a[i] = s; if (s > .93 && s < 1.07 && fern[i] < .02) kern.push(i); }
    const q = kern.map((i) => [P.getX(i), P.getY(i), P.getZ(i)]); n += kern.length;
    for (let i = 0; i < N; i++) { let m = 9; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (a[i] > .02) for (const p of q) m = Math.min(m, Math.hypot(x - p[0], y - p[1], z - p[2])); a[i] = m > .012 || a[i] < .02 ? 0 : fern[i] > .05 || a[i] > .97 ? 1 : a[i]; }
    G.setAttribute('lippe', new THREE.BufferAttribute(a, 1)); const alt = o.material.onBeforeCompile;
    o.material.onBeforeCompile = (s, r) => { alt?.call(o.material, s, r); s.uniforms.uLd = { value: d }; s.vertexShader = 'attribute float lippe; varying float vLi;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLi = lippe;'); s.fragmentShader = 'varying float vLi; uniform vec3 uLd;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float w = max(fwidth(vLi)*1.1, .02); diffuseColor.rgb += (smoothstep(.56 - w, .56 + w, vLi) - vLi)*uLd; }'); };
    o.material.customProgramCacheKey = () => 'lippe' + o.name; o.material.needsUpdate = true; }
  if (!n) throw new Error('keine Lippe gefunden: ' + f.nm + ' ' + f.netze.map((o) => o.name + ':' + (o.geometry.attributes.color ? [0, 1, 2].map((i) => o.geometry.attributes.color.array[i]) : '-')).join(' | '));
}
export const offen = (m) => (m.kiefer || 0) + (m.spalt || 0) * .6 + (m.offen || 0) + (m.schrei || 0) + (m.zaehne || 0) + ((m.unterlippe || 0) + ((m.oberlippe_l || 0) + (m.oberlippe_r || 0)) * .5) * .3 - (m.press || 0) * .5;
export function dunkel(f, a, b) { const Z = f.netze.filter((o) => /mund/.test(o.name)), alt = f.mimik.bind(f), c = lin('#2a0a0e'); f.mimik = (m) => { f.vorher?.(m); const u = Math.min(1, Math.max(0, (offen(m) - a) / (b - a))), k = u * u * (3 - 2 * u); f.auf = offen(m); for (const o of Z) o.material.color.setRGB(c.r + (1 - c.r) * k, c.g + (1 - c.g) * k, c.b + (1 - c.b) * k); return alt(m); }; }
