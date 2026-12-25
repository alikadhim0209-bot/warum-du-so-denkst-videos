// Echtes Haar, Straehne fuer Straehne: Scheitel, Haarwirbel, geflochtene Zoepfe aus drei Straengen, Haargummis, abstehende Haerchen.
// Alles sitzt im Raum des Kopfknochens (Meter, y oben, z vorn). Kopfhautform kommt aus modelle/zp-kopf.json (bau/zopf.py).
import * as THREE from 'three';
const { sin, cos, PI, abs, max, min, exp, sqrt, asin, atan2, floor } = Math, G = PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const zufall = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export class Kopfhaut {
  constructor(j) { this.c = V(...j.c); this.S = j.skal; this.j = j; this.R = j.R; let R = j.R.map((r) => [...r]); for (let k = 0; k < 14; k++) R = R.map((r, i) => r.map((x, q) => .4 * x + .15 * (r[(q + 1) % 60] + r[(q + 59) % 60] + R[max(0, i - 1)][q] + R[min(30, i + 1)][q]))); this.W = R.map((r, i) => r.map((x, q) => max(x, j.R[i][q] * .985) + .0012));
    let F = j.R.map((r) => r.map((x) => x + .0045)); for (let k = 0; k < 3; k++) F = F.map((r, i) => r.map((x, q) => max(j.R[i][q] + .0045, .4 * x + .15 * (r[(q + 1) % 60] + r[(q + 59) % 60] + F[max(0, i - 1)][q] + F[min(30, i + 1)][q])))); this.F = F.map((r, i) => r.map((x, q) => (q <= 15 || q >= 45 ? max(x, this.W[i][q] + .004) : this.W[i][q] + .0025)));
    const nah = (i, q) => { const e = i * 6 - 90, a = q > 30 ? q * 6 - 360 : q * 6; return .013 * Math.exp(-((a / 13) ** 2 + ((e + 28) / 15) ** 2)); }; this.F = this.F.map((r, i) => r.map((x, q) => x + nah(i, q))); }
  les(R, d) { const e = asin(cl(d.y, -1, 1)), a = (atan2(d.x, d.z) + 2 * PI) % (2 * PI), x = a / (6 * G), y = cl((e + PI / 2) / (6 * G), 0, 29.999), i = floor(x) % 60, j = floor(y), u = x - floor(x), v = y - j, k = (i + 1) % 60; return (R[j][i] * (1 - u) + R[j][k] * u) * (1 - v) + (R[j + 1][i] * (1 - u) + R[j + 1][k] * u) * v; }
  r(d) { return this.les(this.vorn ? this.F : this.W, d); }
  p(d, h = 0) { return d.clone().multiplyScalar(this.r(d) + h).add(this.c); }
  n(d) { const x = Math.abs(d.y) > .95 ? V(1, 0, 0) : V(0, 1, 0), a = V().crossVectors(x, d).normalize(), b = V().crossVectors(d, a), e = .09, P = (u, v) => { const q = d.clone().addScaledVector(a, u).addScaledVector(b, v).normalize(); return this.p(q); }; return P(e, 0).sub(P(-e, 0)).cross(P(0, e).sub(P(0, -e))).normalize(); }
}
export const richt = (a, e) => V(sin(a * G) * cos(e * G), sin(e * G), cos(a * G) * cos(e * G));
const HAARLINIE = [[0, 35], [22, 34], [40, 28], [54, 17], [66, 4], [76, -4], [90, 6], [104, 0], [114, -26], [135, -43], [180, -47]], LINIEVORN = [[0, -50], [40, -50], [62, -40], [78, -14], [90, 6], [104, 0], [114, -26], [135, -43], [180, -47]];
const linie = (L, a) => { a = abs(a); for (let i = 1; i < L.length; i++) if (a <= L[i][0]) { const k = (a - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return mix(L[i - 1][1], L[i][1], k); } return L[L.length - 1][1]; };

// ---- Sammler fuer Netze
export class Netz {
  constructor() { this.P = []; this.N = []; this.T = []; this.U = []; this.C = []; this.I = []; this.M = []; this.n = 0; }
  v(p, n, t, u, l, c, m = 0) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.T.push(t.x, t.y, t.z); this.U.push(u, l); this.C.push(c[0], c[1], c[2]); this.M.push(m); return this.n++; }
  // Haarband entlang P (Punkte), N (Normalen); breite(k), farbe(k), haare = Anzahl Haare im Band
  band(P, N, breite, farbe, saat, haare, m = 0) {
    let L = 0; for (let i = 0; i < P.length; i++) { const t = P[min(i + 1, P.length - 1)].clone().sub(P[max(i - 1, 0)]).normalize(), k = i / (P.length - 1), q = V().crossVectors(t, N[i]).normalize(), b = breite(k), c = farbe(k); if (i) L += P[i].distanceTo(P[i - 1]);
      this.v(P[i].clone().addScaledVector(q, -b / 2), N[i], t, saat, L, c, m); this.v(P[i].clone().addScaledVector(q, b / 2), N[i], t, saat + haare, L, c, m); if (i) { const a = this.n - 4; this.I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  }
  faden(P, r, farbe, m = 0) { const n = 3; for (let i = 0; i < P.length; i++) { const t = P[min(i + 1, P.length - 1)].clone().sub(P[max(i - 1, 0)]).normalize(), a = V().crossVectors(t, abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), b = V().crossVectors(t, a), k = i / (P.length - 1), R = r * (1 - .8 * k * k); for (let j = 0; j < n; j++) { const w = 2 * PI * j / n, d = a.clone().multiplyScalar(cos(w)).addScaledVector(b, sin(w)); this.v(P[i].clone().addScaledVector(d, R), d, t, .5, k * .1, farbe, m); } if (i) for (let j = 0; j < n; j++) { const A = this.n - 2 * n, x = A + j, y = A + (j + 1) % n; this.I.push(x, y, x + n, y, y + n, x + n); } } }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('aT', f(this.T, 3)); g.setAttribute('aU', f(this.U, 2)); g.setAttribute('color', f(this.C, 3)); g.setIndex(this.I); g.userData.m = Float32Array.from(this.M); return g; }
}
// ---- Haarglanz: weicher Verlauf, feine Haarlinien, zwei Glanzbaender quer zur Haarrichtung
const verlauf = (() => { const n = 64, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, v = .92 * sm((x + .22) / .95) * .55 + .45 * sm((x - .05) / .35); a.set([v * 255, v * 255, v * 255, 255], i * 4); } const t = new THREE.DataTexture(a, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
export function haarstoff(o = {}) {
  const m = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: verlauf, vertexColors: true, side: THREE.DoubleSide }); m.userData = { art: 'stoff', kante: o.kante ?? .55 }; const G1 = o.glanz ?? 1, nass = o.nass ?? 0, ST = (o.streu ?? 1).toFixed(2);
  m.onBeforeCompile = (s) => {
    s.uniforms.uNass = { value: nass }; s.vertexShader = 'attribute vec3 aT; attribute vec2 aU; varying vec3 vT; varying vec2 vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = normalMatrix*aT; vU = aU;');
    s.fragmentShader = `varying vec3 vT; varying vec2 vU; uniform float uNass; float hh(float x){ return fract(sin(x*127.1+3.7)*43758.5453); }
      float hz(float u){ float i=floor(u),f=fract(u); return mix(hh(i),hh(i+1.),smoothstep(.25,.75,f)); }
      float gl(vec3 T, vec3 L, vec3 V, float e){ vec3 H=normalize(L+V); float d=dot(T,H); return pow(max(0.,1.-d*d), e*.5)*smoothstep(-1.,0.,d); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float w_=fwidth(vU.x), fe=1.-smoothstep(.45,1.1,w_), h1_=hz(vU.x), h2_=hz(vU.x*.31+17.3), h3_=hz(vU.x*2.7+vU.y*3.+5.);
        float li=mix(1., .66+.52*h1_, fe)*mix(1.,.80+.40*h2_,1.-smoothstep(.5,1.2,w_*.31))*mix(1.,.86+.28*h3_,1.-smoothstep(.45,1.1,w_*2.7));
        diffuseColor.rgb*=li; diffuseColor.rgb=mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.22,.92,.72), h2_*.45);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 Vw=normalize(vViewPosition), T0=normalize(vT); float sh=((h2_-.5)*.34+(h1_-.5)*.16)*${ST}; vec3 T1=normalize(T0+normal*(sh+.10)), T2=normalize(T0+normal*(sh-.16)); float a1=0., a2=0.;
          #if NUM_DIR_LIGHTS > 0
          #pragma unroll_loop_start
          for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) { a1+=gl(T1,directionalLights[ i ].direction,Vw,170.); a2+=gl(T2,directionalLights[ i ].direction,Vw,42.); }
          #pragma unroll_loop_end
          #endif
          #if NUM_SPOT_LIGHTS > 0
          #pragma unroll_loop_start
          for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) { a1+=gl(T1,normalize(spotLights[ i ].position+vViewPosition),Vw,170.); a2+=gl(T2,normalize(spotLights[ i ].position+vViewPosition),Vw,42.); }
          #pragma unroll_loop_end
          #endif
          #if NUM_POINT_LIGHTS > 0
          #pragma unroll_loop_start
          for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) { a1+=gl(T1,normalize(pointLights[ i ].position+vViewPosition),Vw,170.); a2+=gl(T2,normalize(pointLights[ i ].position+vViewPosition),Vw,42.); }
          #pragma unroll_loop_end
          #endif
          float hell=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*.25,vec3(.333))/max(.02,dot(diffuseColor.rgb,vec3(.333)));
          reflectedLight.directDiffuse+=${G1.toFixed(2)}*hell*(vec3(1.,.80,.58)*min(a1,1.2)*(.20+uNass*.5)*(.5+h1_*.9)+diffuseColor.rgb*vec3(1.5,1.05,.75)*min(a2,1.3)*.95); }`); s.fragmentShader = ohneDrehung(s.fragmentShader);
  }; m.customProgramCacheKey = () => 'haar' + G1 + '_' + nass + '_' + ST; return m;
}
// beidseitig ohne Umdrehen der Normale (Baender duerfen nie auf der Rueckseite schwarz werden)
const ohneDrehung = (f) => f.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;');
const FARBE = new THREE.Color('#6f351b'), TIEF = new THREE.Color('#2a0f08'), HELL = new THREE.Color('#a9562a');
export const ton = (k, r) => { const c = TIEF.clone().lerp(FARBE, cl(k)); if (r > .72) c.lerp(HELL, (r - .72) * 1.7); else c.multiplyScalar(.82 + r * .26); return [c.r, c.g, c.b]; };
export const kurve = (P, n) => new THREE.CatmullRomCurve3(P.map((p) => (p.isVector3 ? p : V(...p))), false, 'centripetal').getPoints(n);

// ---- Zopf: C = Mittellinie (Vector3), aussen(k) = Richtung nach aussen, o: breite, gummi (Farbe), lose (0..1 wie unordentlich), quaste (Laenge)
export function zopf(netz, C, aussen, o, r) {
  const n = C.length, S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + C[i].distanceTo(C[i - 1])); const LL = S[n - 1], b0 = o.breite ?? .021, P = o.schlag ?? b0 * 5.2, lose = o.lose || 0, seg = 26, haare = 30, Tn = [], Nn = [], Qn = [];
  for (let i = 0; i < n; i++) { const t = C[min(i + 1, n - 1)].clone().sub(C[max(i - 1, 0)]).normalize(), a = aussen(i / (n - 1)).clone(); a.addScaledVector(t, -a.dot(t)).normalize(); Tn.push(t); Nn.push(a); Qn.push(V().crossVectors(t, a).normalize()); }
  const A = (k) => b0 * (k < .1 ? mix(.72, 1, sm(k / .1)) : mix(1, .66, sm((k - .1) / .9))) * (1 + lose * .16 * sin(k * 17 + 1));
  const mitte = (i, j) => { const k = S[i] / LL, a = A(k), f = 2 * PI * S[i] / P + 2 * PI * j / 3, z = lose ? lose * .3 * a * sin(k * 11 + j * 2.1) : 0; return { p: C[i].clone().addScaledVector(Qn[i], a * .98 * sin(f) + z).addScaledVector(Nn[i], a * .52 * sin(2 * f)), f, a }; };
  for (let j = 0; j < 3; j++) {
    const M = [...Array(n).keys()].map((i) => mitte(i, j)), R = []; const ph = [r() * 6, r() * 6, r() * 6], s0 = floor(r() * 900) + 11;
    const ring = (i, w, ab = 1) => { const t = M[min(i + 1, n - 1)].p.clone().sub(M[max(i - 1, 0)].p).normalize(), nn = Nn[i].clone().addScaledVector(t, -Nn[i].dot(t)).normalize(), q = V().crossVectors(t, nn), a = M[i].a, g = 1 + .055 * sin(5 * w + ph[0] + i * .06) + .045 * sin(9 * w + ph[1] - i * .05) + .03 * sin(17 * w + ph[2]); const bw = a * .80 * g * ab, bh = a * .56 * g * ab; return { p: M[i].p.clone().addScaledVector(q, bw * cos(w)).addScaledVector(nn, bh * sin(w)), n: q.clone().multiplyScalar(cos(w) / .80).addScaledVector(nn, sin(w) / .56).normalize(), t, tief: (a * .52 * sin(2 * M[i].f) + bh * sin(w)) / a }; };
    const basis = netz.n; for (let i = 0; i < n; i++) for (let k = 0; k <= seg; k++) { const w = 2 * PI * k / seg, e = ring(i, w), g = .055 * 5 * cos(5 * w + ph[0] + i * .06) + .045 * 9 * cos(9 * w + ph[1] - i * .05) + .03 * 17 * cos(17 * w + ph[2]), q = V().crossVectors(e.t, e.n); const nn = e.n.clone().addScaledVector(q, g * .35).normalize(), ao = sm((e.tief + .55) / 1.35); netz.v(e.p, nn, e.t, s0 + k * haare / seg * 2, S[i], ton(.10 + .95 * ao, .40 + .22 * sin(3 * w + ph[1])), 1 + S[i]); }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = basis + i * (seg + 1) + k, b = a + seg + 1; netz.I.push(a, b, a + 1, a + 1, b, b + 1); }
    // einzelne Haarbaendchen auf dem Strang, leicht versetzt: gibt echte Haarkanten
    for (let q = 0; q < 130; q++) { const i0 = floor(r() * (n - 14)), l = 10 + floor(r() * 26), w0 = PI * (.02 + .96 * r()), dw = (r() - .5) * .9, h = 1.015 + r() * .05 + lose * r() * .07, Pq = [], Nq = [], x = r(); let ao = 0; for (let i = i0; i < min(n, i0 + l); i += 2) { const k = (i - i0) / l, e = ring(i, w0 + dw * k, h + .02 * sin(k * PI)); Pq.push(e.p); Nq.push(e.n); ao += e.tief; } if (Pq.length < 4) continue; ao = sm((ao / Pq.length + .55) / 1.35); netz.band(Pq, Nq, (k) => (.0010 + .0016 * x) * sin(PI * cl(k, .02, .98)) ** .6, () => ton(.25 + .85 * ao, r()), floor(r() * 999), 2 + x * 4, 1 + S[i0]); }
  }
  // Haerchen, die aus dem Geflecht abstehen
  const nh = floor((o.haerchen ?? 60) * (1 + lose * 2)); for (let q = 0; q < nh; q++) { const i = floor(4 + r() * (n - 10)), w = PI * (r() * 1.3 - .15), a = A(S[i] / LL), d = Qn[i].clone().multiplyScalar(cos(w)).addScaledVector(Nn[i], sin(w)), p = C[i].clone().addScaledVector(Qn[i], a * 1.45 * cos(w)).addScaledVector(Nn[i], a * .9 * sin(w)), l = (.008 + r() * .022) * (1 + lose), kr = r() - .5, dn = Tn[i].clone(); o.fein.faden([0, .2, .4, .6, .8, 1].map((k) => p.clone().addScaledVector(d, l * k * (.55 + .2 * kr) - .002).addScaledVector(dn, l * (k * .9 + kr * k * k))),   .00015, ton(.9, r()), 1 + S[i]); }
  // Haargummi: drei Wicklungen und die Quaste
  const e = n - 1, a = A(1), Te = Tn[e], Ne = Nn[e], Qe = Qn[e], ort = (s) => C[e].clone().addScaledVector(Te, s), gf = new THREE.Color(o.gummi || '#7a1f2b');
  o.gummis.push({ p: ort(.002), t: Te.clone(), n: Ne.clone(), r: a * 1.08, s: 1 + LL, f: gf });
  const QL = o.quaste ?? .075; for (let q = 0; q < 150; q++) { const w = 2 * PI * r(), rr = sqrt(r()), d = Qe.clone().multiplyScalar(cos(w)).addScaledVector(Ne, sin(w) * .75), l = QL * (.55 + .5 * r()), sp = .75 + .5 * r(), kr = (r() - .5) * .012, y = (r() - .5) * .010, Pq = [], Nq = []; for (let i = 0; i <= 7; i++) { const k = i / 7, bau = a * (.62 + .75 * sin(PI * min(1, k * 1.25 + .06)) * sp * (1 - .75 * k)); Pq.push(ort(-.003 + l * k).addScaledVector(d, bau * rr).addScaledVector(Qe, kr * sin(k * 3.4) + y * k * k).addScaledVector(Ne, .006 * k * k)); Nq.push(d.clone().addScaledVector(Ne, .5).normalize()); } netz.band(Pq, Nq, (k) => (.0032 + .002 * r()) * (1 - .9 * k * k), (k) => ton(.35 + .65 * rr, .3 + .5 * r()), floor(r() * 999), 7, 1 + LL + .01); }
}
export function gummi(g) {   // gewickelter Haargummi aus Stoff mit Glanzfaden
  const gr = new THREE.Group(), z = g.t.clone().normalize(); for (let i = 0; i < 4; i++) { const geo = new THREE.TorusGeometry(g.r * (.86 + (i % 2) * .05), g.r * .17, 10, 36), m = new THREE.Mesh(geo, g.mat); m.position.copy(z).multiplyScalar((i - 1.5) * g.r * .26); m.quaternion.setFromUnitVectors(V(0, 0, 1), z.clone().addScaledVector(g.n, (i % 2 ? .10 : -.08)).normalize()); m.castShadow = m.receiveShadow = true; gr.add(m); } gr.position.copy(g.p); return gr;
}

// ---- Kopfhaar. o.art: 'hinten' (zwei Zoepfe, hinten geflochten) | 'vorn' (ueber das Gesicht geflochten) | 'schief' (ein schiefer Zopf) ; o.wirbel: Groesse der Wirbel
export const WIRBEL = (s, vorn = false) => richt(vorn ? s * 30 : s * 150, 17);
export function kopfhaar(K, o = {}) {
  K.vorn = o.art === 'vorn'; const r = zufall(o.saat ?? 5), fein = new Netz(), art = o.art || 'hinten', vorn = art === 'vorn', netz = new Netz(), L = vorn ? LINIEVORN : HAARLINIE, lose = o.lose || 0;
  const Z = o.ziel || (vorn ? (s) => richt(s * 58, -37) : (s) => richt(s * 128, -34)), wi = o.wirbel ?? (vorn ? 0 : 1), X = V(1, 0, 0), dick = o.dick ?? .011, drin = (d, zu = 0) => { const a = atan2(d.x, d.z) / G, e = asin(cl(d.y, -1, 1)) / G; return e > linie(L, a) + zu; };
  const feld = (d, s, g0) => { let g = g0; if (vorn) { const k = sm((d.z + .30) / .5); if (k < 1) g = richt(s * 92, -6).lerp(g0, k).normalize(); } const zg = g.clone().addScaledVector(d, -g.dot(d)).normalize(), q = X.clone().multiplyScalar(s); q.addScaledVector(d, -q.dot(d)).normalize(); const x = asin(cl(abs(d.x))), nahe = exp(-((x / .30) ** 2)), v = zg.multiplyScalar(1 - nahe * .72).addScaledVector(q, nahe * .95); if (wi) { const w = WIRBEL(s, false), c = d.clone().sub(w), ab = c.length(), k = exp(-((ab / .21) ** 2)) * wi; c.addScaledVector(d, -c.dot(d)).normalize(); const kreis = V().crossVectors(d, c).multiplyScalar(s); v.multiplyScalar(1 - .93 * min(1, k * 1.5)).addScaledVector(c, .50 * k).addScaledVector(kreis, 1.25 * k); } return v.normalize(); };
  const enden = {}; for (const s of [1, -1]) { const g = Z(s), n = K.n(g); enden[s] = { d: g, p: K.p(g, o.raus ?? .012), n }; }
  const strich = (d0, s, h0, sch, breit, saat) => {
    const g = enden[s].d, P = [], N = [], sw = .055; let d = d0.clone(), l = 0, da = 0; const hz = dick * (.35 + .75 * sch), zx = (r() - .5) * .016, zy = (r() - .5) * .016, sp = .055 + .05 * r(), rauh = (r() - .5) * .10 * (1 + lose * 2), rp = r() * 6;
    for (let i = 0; i < 60; i++) { const w = d.angleTo(g), wul = .013 * exp(-((w / .42) ** 2)), dW = wi ? d.distanceTo(WIRBEL(s)) : 9, einW = wi ? 1 - (o.punkte === 0 ? .35 : .75) * exp(-((dW / .075) ** 2)) : 1, h = mix(h0, hz * einW, sm(l / .045)) + wul * sm(l / .06); P.push(K.p(d, h)); N.push(d); if (w < sp) { da = 1; break; } const f = feld(d, s, g); if (rauh) { const q = V().crossVectors(d, f); f.addScaledVector(q, rauh * sin(l * 38 + rp)); } const st = dW < .2 ? .024 : sw; d = d.clone().addScaledVector(f, st).normalize(); if (s * d.x < .004) d.x = s * .004; l += st * .125; }
    if (P.length < 4) return; if (da) { const e = enden[s], q = V().crossVectors(e.n, V(0, 1, 0)).normalize(); P.push(e.p.clone().addScaledVector(q, zx).add(V(0, zy, 0))); N.push(e.n); P.push(e.p.clone().addScaledVector(q, zx * .5).add(V(0, -.012, 0))); N.push(e.n); }
    // Normalen: Kopfhaut plus leichte Verkippung, damit jede Straehne eigenen Glanz hat
    const kp = (r() - .5) * .55, x = r(), Nn = P.map((p, i) => { const t = P[min(i + 1, P.length - 1)].clone().sub(P[max(0, i - 1)]).normalize(), q = V().crossVectors(t, N[i]).normalize(); return N[i].clone().addScaledVector(t, -N[i].dot(t)).addScaledVector(q, kp).normalize(); });
    netz.band(P, Nn, (k) => breit * (.30 + .70 * sm(k / .16)) * (da ? 1 - .35 * sm((k - .75) / .25) : 1 - .9 * sm((k - .5) / .5)), (k) => ton((.42 + .58 * sch) * mix(.80, 1, sm(k / .16)), x), saat, 5 + breit * 1600, 0);
  };
  const e0 = vorn ? -48 : linie(L, 0), bis = 180 + 45, scheitel = (k) => { const w = mix(e0, bis, k) * G; return V(0, sin(w), cos(w)); };
  const nS = o.n ?? 1; for (const s of [1, -1]) {
    for (let i = 0; i < 760 * nS; i++) { const d = scheitel(cl((i + r()) / (760 * nS))); d.x = s * (.0105 + .0040 * r()); d.normalize(); if (!drin(d)) continue; strich(d, s, .0006 + .0010 * r(), r(), .0026 + .0020 * r(), floor(r() * 9999)); }
    const N1 = 1500 * nS; for (let i = 0; i < N1 * 2; i++) { const y = 1 - (i + .5) / (N1 * 2) * 2, w = i * 2.399963, q = sqrt(1 - y * y), d = V(q * cos(w), y, q * sin(w)); if (s * d.x < .03 || !drin(d) || (wi && d.distanceTo(WIRBEL(s)) < .16)) continue; const rand = !drin(d, -7); strich(d, s, .0008, .15 + .6 * r(), .0028 + .0024 * r(), floor(r() * 9999)); }
    // Haaransatz: feine kurze Anfaenge am Rand
    for (let i = 0; i < 260; i++) { const a = s * r() * 180, d = richt(a, linie(L, a) + r() * 3 + .3); if (s * d.x < .02) continue; strich(d, s, .0002, r() * .5, .0016 + .0014 * r(), floor(r() * 9999)); }
    if (wi) for (let i = 0; i < 230; i++) { const w = WIRBEL(s), a = V().crossVectors(w, V(0, 1, 0)).normalize(), b = V().crossVectors(w, a), q = 2 * PI * (i + r()) / 230, ab = (o.punkte === 0 ? .003 : .009) + .085 * r() * r(); strich(w.clone().addScaledVector(a, ab * cos(q)).addScaledVector(b, ab * sin(q)).normalize(), s, o.punkte === 0 ? .0030 : .0004, .3 + .7 * r(), .0018 + .0016 * r(), floor(r() * 9999)); }
  }
  // einzelne abstehende Haerchen auf dem ganzen Kopf, besonders am Scheitel
  const nf = o.haerchen ?? 420; for (let i = 0; i < nf; i++) { const amS = r() < .45; let d, s = r() < .5 ? 1 : -1; if (amS) { d = scheitel(r()); d.x = s * (.015 + .06 * r()); d.normalize(); } else { const y = r() * 1.6 - .6, w = r() * 2 * PI, q = sqrt(max(0, 1 - y * y)); d = V(q * cos(w), y, q * sin(w)).normalize(); s = d.x > 0 ? 1 : -1; } if (!drin(d, 2) || abs(d.x) < .01) continue; const P = [], l = 6 + floor(r() * 9), hub = (.002 + (amS ? .004 : .009) * r() * r()) * (1 + lose), rp = r() * 6; let q = d.clone(); for (let j = 0; j < l; j++) { const k = j / (l - 1); P.push(K.p(q, dick * .92 * (amS ? sm((j + .3) / 3) : 1) + hub * sin(k * PI * .8))); const f = feld(q, s, enden[s].d), t = V().crossVectors(q, f); q = q.clone().addScaledVector(f, .05).addScaledVector(t, .016 * sin(k * 4 + rp)).normalize(); } fein.faden(P, .00016, ton(1, .5 + .5 * r())); }
  if (lose) for (let i = 0; i < 70 * lose; i++) { const s = r() < .5 ? 1 : -1, a = s * (58 + r() * 60), d0 = richt(a, linie(L, a) + 2 + r() * 22), P = [], N = [], l = .05 + r() * .13, kr = (r() - .5) * .05, w = r() * 6, b = .0008 + .0022 * r() * r(), p0 = K.p(d0, dick * .8), aus = V(d0.x, 0, d0.z).normalize(), q = V(-aus.z, 0, aus.x); for (let j = 0; j <= 10; j++) { const k = j / 10; P.push(p0.clone().addScaledVector(aus, .014 * sin(k * 2.2) + .006 * k).addScaledVector(q, kr * k * k + .006 * sin(k * 5 + w)).add(V(0, -l * k + .010 * sin(k * PI), 0))); N.push(aus.clone().addScaledVector(q, r() * .3).normalize()); } fein.band(P, N, (k) => b * (1 - .9 * k), () => ton(.9, r()), floor(r() * 999), 2, 0); }
  // dunkle Unterlage, damit nie Kopfhaut durchscheint
  const u = new Netz(), nx = 40, ny = 64; for (const s of [1, -1]) { const b = u.n; for (let i = 0; i <= ny; i++) for (let j = 0; j <= nx; j++) { const m = scheitel(i / ny), w = mix(.021, PI / 2 + .35, j / nx), d = m.clone().multiplyScalar(cos(w)); d.x = s * sin(w); d.normalize(); const a = atan2(d.x, d.z) / G, e = asin(d.y) / G, rand = e - linie(L, a); u.v(K.p(d, rand < (vorn ? 2 : 6) ? (vorn ? -.004 : -.012) : .0012 + dick * .28 * sm((w - .02) / .16) * (wi ? sm((d.distanceTo(WIRBEL(s)) - .035) / .08) : 1)), d, V(s, 0, 0), i * 7.3 + j * .3, j * .01, ton(.34, .3).map((x) => x * (wi && o.punkte !== 0 ? mix(.10, 1, sm((d.distanceTo(WIRBEL(s)) - .05) / .10)) : 1))); } for (let i = 0; i < ny; i++) for (let j = 0; j < nx; j++) { const a = b + i * (nx + 1) + j, c = a + nx + 1; u.I.push(a, a + 1, c, a + 1, c + 1, c); } }
  // weisser Scheitel: schmaler Streifen heller Kopfhaut mit Haarwurzeln, dazu die hellen Punkte in den Wirbeln
  const h = new Netz(), Hw = [.93, .82, .74], q = o.scheitelbreite ?? .0145; for (let i = 0; i <= 160; i++) { const d0 = scheitel(i / 160), t = scheitel(min(1, i / 160 + .01)).sub(d0).normalize(); for (let j = -3; j <= 3; j++) { const d = d0.clone(); d.x = q * 1.5 * j / 3; d.normalize(); const k = abs(j) / 3; h.v(K.p(d, .0027 - .0014 * k), d, t, 0, 0, Hw.map((x, z) => x * (1 - .20 * k * k) * (1 + (r() - .5) * .025))); } if (i) for (let j = 0; j < 6; j++) { const a = h.n - 14 + j; h.I.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } }
  if (wi && o.punkte !== 0) for (const s of [1, -1]) { const w = WIRBEL(s), a = V().crossVectors(w, V(0, 1, 0)).normalize(), b = V().crossVectors(w, a), m = h.v(K.p(w, .0026), w, V(1, 0, 0), 0, 0, Hw); let v0 = h.n; for (const rr of [.006, .015]) for (let j = 0; j < 20; j++) { const f = 2 * PI * j / 20, d = w.clone().addScaledVector(a, rr * cos(f)).addScaledVector(b, rr * sin(f)).normalize(); h.v(K.p(d, rr > .01 ? .0008 : .0024), d, V(1, 0, 0), 0, 0, Hw.map((x) => x * (rr > .01 ? .12 : .75))); } for (let j = 0; j < 20; j++) { const k = (j + 1) % 20; h.I.push(m, v0 + j, v0 + k, v0 + j, v0 + 20 + j, v0 + k, v0 + k, v0 + 20 + j, v0 + 20 + k); } }
  return { netz, fein, unter: u, haut: h, enden, r };
}
// ---- offenes Haar: Vorhang aus langen Straehnen vom Scheitel/Oberkopf bis auf den Ruecken. gesicht = halber Winkel, den das Gesicht vorn freilaesst
export function vorhang(K, o = {}) {
  K.vorn = false; const r = zufall(o.saat ?? 21), netz = new Netz(), n = o.n ?? 1900, frei = o.gesicht ?? 64;
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, a = frei + (182 - frei) * ((i + r()) / n), w = mix(42, 104, sm((a - frei) / (118 - frei))) + (r() - .5) * 9, w2 = w - 46 * r() ** 1.4 * sm((a - 95) / 30), st = V(s * (.010 + .010 * r()), sin(w2 * G), cos(w2 * G)).normalize(), zi = richt(s * a, -20 + 30 * r()), sch = r(), P = [], N = [], off = .013 + .011 * sch, l = (o.lang ?? .43) * (.80 + .28 * r()), wl = (r() - .5) * .010, wf = 7 + 5 * r(), wp = r() * 6, m = 11, om = st.angleTo(zi);
    for (let j = 0; j <= m; j++) { const k = j / m, d = st.clone().multiplyScalar(sin((1 - k) * om) / sin(om)).addScaledVector(zi, sin(k * om) / sin(om)).normalize(); P.push(K.p(d, .002 + off * sm(k / .34))); N.push(d.clone()); }
    const e = P[m].clone(), h = V(e.x - K.c.x, 0, e.z - K.c.z).normalize(), q = V(-h.z, 0, h.x), hin = sm((a - 90) / 50); for (let j = 1; j <= 14; j++) { const k = j / 14, y = l * k, schulter = .030 * sm(k * 2.2) * hin - .012 * sin(k * PI) + .012 * sch * k; P.push(e.clone().addScaledVector(h, schulter + (1 - hin) * .050 * sm(k * 1.5)).addScaledVector(q, wl * sin(k * wf + wp) * k * 1.6).add(V(0, -y, 0))); N.push(h.clone().add(V(0, .15, 0)).normalize()); }
    for (let q_ = 0; q_ < 9; q_++) { const A = P.map((x) => x.clone()), B = N.map((x) => x.clone()); for (let j = 5; j < 20; j++) { P[j].copy(A[j]).multiplyScalar(.4).addScaledVector(A[j - 1], .3).addScaledVector(A[j + 1], .3); N[j].copy(B[j]).multiplyScalar(.4).addScaledVector(B[j - 1], .3).addScaledVector(B[j + 1], .3).normalize(); } }   // kein Knick auf Ohrhoehe
    const kp = (r() - .5) * .6, Nn = N.map((x, j) => { const t = P[min(j + 1, P.length - 1)].clone().sub(P[max(0, j - 1)]).normalize(); return x.clone().addScaledVector(t, -x.dot(t)).addScaledVector(V().crossVectors(t, x).normalize(), kp).normalize(); }), x = r(), b = .0042 + .0034 * r(); netz.band(P, Nn, (k) => b * (.10 + .90 * sm(k / .22)) * (1 - .85 * sm((k - .72) / .28)), (k) => ton((.45 + .55 * sch) * mix(.85, 1, sm(k / .1)), x), floor(r() * 9999), 6 + b * 900, 0); }
  return netz;
}
// ---- fertige Frisur als Gruppe fuer den Kopfknochen
export function frisur(K, o, matStoff) {
  const H = kopfhaar(K, o), g = new THREE.Group(), m = haarstoff({ ...o, kante: .9 }), mz = haarstoff({ ...o, kante: .75 }), mf = haarstoff({ ...o, kante: 0 }), z = new Netz(), gummis = []; (o.zoepfe || []).forEach((q) => { const C = kurve([H.enden[q.s].p.clone().addScaledVector(H.enden[q.s].n, -.004), ...q.bahn], q.n ?? 150); zopf(z, C, (k) => V(...(typeof q.aussen === 'function' ? q.aussen(k) : q.aussen)).normalize(), { ...q, gummis, fein: H.fein }, H.r); });
  const N = (geo, mt, kante, name) => { const x = new THREE.Mesh(geo, mt); x.name = name; x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.userData.kante = kante; g.add(x); return x; }; g.teile = {}; const id = 254;
  g.teile.unter = N(H.unter.geo(), m, .9, 'unter'); g.teile.kopf = N(H.netz.geo(), m, .9, 'kopfhaar'); if (z.n) g.teile.zopf = N(z.geo(), mz, .75, 'zopf'); const hm = matStoff('#ffffff', { vc: true, kante: .9 }); hm.side = THREE.DoubleSide; hm.emissive.set('#8f8078'); hm.emissiveIntensity = o.scheitelglimm ?? .22; hm.onBeforeCompile = (x) => { x.fragmentShader = ohneDrehung(x.fragmentShader); }; hm.customProgramCacheKey = () => 'scheitel'; g.teile.haut = N(H.haut.geo(), hm, .9, 'scheitel'); g.teile.fein = N(H.fein.geo(), mf, 0, 'haerchen'); g.teile.fein.castShadow = false; g.teile.haut.receiveShadow = g.teile.haut.castShadow = false; g.teile.unter.userData.gid = g.teile.kopf.userData.gid = g.teile.haut.userData.gid = id;
  g.gummis = gummis.map((q) => { q.mat = matStoff('#' + q.f.getHexString(), { kante: .8 }); const x = gummi(q); g.add(x); return x; }); g.enden = H.enden; if (o.vorhang) { g.teile.vorhang = N(vorhang(K, o.vorhang).geo(), haarstoff({ ...o, kante: 0, glanz: .75, streu: 2.6 }), 0, 'vorhang'); g.teile.vorhang.userData.gid = 253; } return g;
}
export async function ladeKopf(url = '/modelle/zp-kopf.json') { return new Kopfhaut(await (await fetch(url)).json()); }
