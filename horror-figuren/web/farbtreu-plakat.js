// Farbe bleibt unter jedem Licht dieselbe: Lichtfarbe wird zu neutral gezogen (neu), Helligkeit weich zwischen lo und hi begrenzt
import { THREE } from '/maschine.js';
const FERTIG = new Set();
export function farbtreu(ms, neu, lo, hi) { for (const m of [ms].flat()) { if (!m || !m.color || FERTIG.has(m.uuid)) continue; FERTIG.add(m.uuid); const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), U = { value: new THREE.Vector3(neu, lo, hi) }; m.userData = { ...m.userData, treu: U };
  m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.uTreu = U; if (!s.fragmentShader.includes('#include <opaque_fragment>')) return; s.fragmentShader = 'uniform vec3 uTreu;\n' + s.fragmentShader.replace('#include <opaque_fragment>', '{ vec3 bn = max(diffuseColor.rgb, vec3(.012)), ln = outgoingLight / bn; float hn = dot(ln, vec3(.36, .50, .14)); vec3 lz = mix(ln, vec3(hn), uTreu.x); float h2 = max(dot(lz, vec3(.36, .50, .14)), .0001), a = uTreu.y, b = uTreu.z, y = a + (b - a) * (1. - exp(-h2 / b)); lz *= y / h2; outgoingLight = bn * mix(vec3(y), lz, min(1., h2 / max(a, .001))); }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'treu' + (key ? key() : ''); m.needsUpdate = true; } }
export const netzeTreu = (f, re, neu, lo, hi) => farbtreu(f.netze.filter((o) => re.test(o.name)).map((o) => o.material), neu, lo, hi);
