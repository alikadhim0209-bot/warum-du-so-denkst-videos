// Zwei Zusaetze fuer die Figuren von "lacht": nasser Glanz im zweiten Mund, und Tupfen, die auf Rumpf, Armen und Beinen rund bleiben.
const { PI } = Math;
const dazu = (m, key, fn) => { const alt = m.onBeforeCompile, k0 = m.customProgramCacheKey?.call(m) || ''; m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); fn(s); }; m.customProgramCacheKey = () => key + k0; m.needsUpdate = true; };
export function nass(f) { for (const q of f.netze) { const st = /^halszahn/.test(q.name) ? .75 : /^hals(nass|zunge)/.test(q.name) ? .55 : 0; if (!st || q.userData.nass) continue; q.userData.nass = 1; dazu(q.material, 'nass' + st, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
  { vec3 n = normalize(normal), e = normalize(vViewPosition); float hell = clamp(dot(outgoingLight, vec3(.33)) * 2.2, .0, 1.); float a = pow(max(dot(n, normalize(e + vec3(-.35, .55, .25))), 0.), 70.), b = pow(max(dot(n, normalize(e + vec3(.55, .25, .1))), 0.), 40.) * .45; outgoingLight += vec3(.95, .98, 1.) * ${st.toFixed(2)} * (a + b) * hell; }
  #include <opaque_fragment>`); }); } }
export function tupfen(f) { const w0 = f.K.w0, ny = w0.Neck, hy = w0.Hips; const V = (p) => `vec3(${[p.x, p.y, p.z].map((x) => (x * 10).toFixed(4)).join()})`;
  for (const q of f.netze) { if (!/^kleidung/.test(q.name) || q.userData.mu?.[0] !== 'punkte' || q.userData.tupf) continue; q.userData.tupf = 1; dazu(q.material, 'tupf' + f.nm + q.name, (s) => { s.fragmentShader = s.fragmentShader.replace('vec2 g=vec2(q,r.y)*uMk;', `
    vec2 g; { float li = r.x < 0. ? -1. : 1.; vec3 p = vec3(abs(r.x), r.y, r.z); vec3 a, b; float n;
      vec3 sa = ${V(w0.LeftArm)}, el = ${V(w0.LeftForeArm)}, ha = ${V(w0.LeftHand)}, hu = ${V(w0.LeftUpLeg)}, kn = ${V(w0.LeftLeg)}, fu = ${V(w0.LeftFoot)};
      if (p.x > sa.x - .05 + .35 * smoothstep(sa.y, sa.y - 1.5, p.y) && p.y > hu.y - 1.) { float k = step(length(el - sa), dot(p - sa, normalize(el - sa))); a = mix(sa, el, k); b = mix(el, ha, k); n = k > .5 ? 7. : 9.; }
      else if (p.y < hu.y - .55) { float k = step(length(kn - hu), dot(p - hu, normalize(kn - hu))); a = mix(hu, kn, k); b = mix(kn, fu, k); n = k > .5 ? 14. : 18.; }
      else { a = vec3(0., ${(hy.y * 10).toFixed(3)}, ${(hy.z * 10).toFixed(3)}); b = a + vec3(0., 1., 0.); n = 22.; p.x = r.x; li = 1.; }
      vec3 x = normalize(b - a), z = normalize(vec3(0., 0., 1.) - x * x.z), y = cross(x, z), d = p - a; g = vec2((atan(dot(d, y), dot(d, z)) / 6.2831853 + .5) * n, dot(d, x) * uMk); g.x += .5 * mod(floor(g.y), 2.); }`).replace('float d=length(fract(g)-.5); m=1.-smoothstep(.24,.27,d);', 'float d=length(fract(g)-.5); m=1.-smoothstep(.22,.26,d);'); }); } }
