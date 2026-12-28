// Haut der Menschen (Regel 92): farbiges Licht faerbt sie nur teilweise, die Schattengrenze ist weich, der Farbstich der Nacht greift schwaecher (Maske im Alpha der Farbe, siehe maschine.js).
import * as THREE from 'three';
const N = 64, D = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const x = i / (N - 1), s = (a, b) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); }, w = .10 + .28 * s(.18, .50) + .62 * s(.46, .82); D.set([w * 255, w * 255, w * 255, 255], i * 4); }
const RAMPE = new THREE.DataTexture(D, N, 1); RAMPE.minFilter = RAMPE.magFilter = THREE.LinearFilter; RAMPE.needsUpdate = true;
export const HAUT = { licht: { value: .70 }, blut: { value: .10 }, max: { value: .80 } };
export function hautEcht(netze) {
  for (const o of netze) { if (!/^(kopf|koerper|naegel|nagelhaut|ohr|hals|leib_koerper)/.test(o.name) || !o.material?.isMeshToonMaterial || o.userData.hautecht) continue; o.userData.hautecht = 1; const m = o.material = o.material.clone(), alt = m.onBeforeCompile, key = m.customProgramCacheKey?.() || ''; m.userData = { ...o.material.userData };
    Object.defineProperty(m, 'gradientMap', { get: () => RAMPE, set() {}, configurable: true });
    m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.uHLi = HAUT.licht; s.uniforms.uHBl = HAUT.blut; s.uniforms.uHMx = HAUT.max;
      s.fragmentShader = 'uniform float uHLi,uHBl,uHMx;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 W=vec3(.299,.587,.114),a=diffuseColor.rgb; float la=max(dot(a,W),.004),lo=dot(outgoingLight,W); lo=lo/(1.+max(0.,lo-.42)*.75); float dk=1.-smoothstep(.0,.22,lo);
        vec3 n=a*(lo/la); n*=mix(vec3(1.),vec3(1.10,.96,.90),uHBl*4.*dk); float hell=smoothstep(.05,.30,la); outgoingLight=mix(outgoingLight,n,uHLi*mix(.6,1.,hell)); float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(mx>uHMx) outgoingLight*=(uHMx+(1.-exp(-(mx-uHMx)*1.6))*.14)/mx; }
        #include <opaque_fragment>
        gl_FragColor.a=0.;`); };
    m.customProgramCacheKey = () => 'haut' + key + (alt ? alt.toString().length : ''); m.needsUpdate = true; }
}
