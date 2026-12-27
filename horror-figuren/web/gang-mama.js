// Gaenge auf fester Fussliste fuer den Mama-Film: Fuesse stehen durch Bauart still, weil jeder Tritt ein fester Punkt mit fester Zeit ist.
//   const L = laufListe([[x, y, z, Zeit], ...])  Mittellinie, abwechselnd links und rechts (erster Tritt links)
//   L.lage(t) -> { p (Mitte unter der Huefte), dir, quer, i, tempo }   fussTritt(L, t, seite, breit) -> { p, heb 0..1, q }
import * as THREE from 'three'; const V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), we = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export function laufListe(P, o = {}) {
  const Q = P.map(([x, y, z, t]) => ({ p: new V3(x, y, z), t })), n = Q.length, erst = o.erst ?? 0;
  const roh = (t) => { if (t <= Q[0].t) return Q[0].p.clone(); if (t >= Q[n - 1].t) return Q[n - 1].p.clone(); let i = 0; while (i < n - 2 && Q[i + 1].t < t) i++; return Q[i].p.clone().lerp(Q[i + 1].p, (t - Q[i].t) / (Q[i + 1].t - Q[i].t)); };
  const mitte = (t, b = .11) => { const s = new V3(); let g = 0; for (let i = -3; i <= 3; i++) { const w = 4 - Math.abs(i); s.addScaledVector(roh(t + i * b / 3), w); g += w; } return s.multiplyScalar(1 / g); };
  const dt = (i) => (Q[Math.min(n - 1, i + 1)].t - Q[Math.max(0, i - 1)].t) / (Math.min(n - 1, i + 1) - Math.max(0, i - 1));
  const richt = (t) => { const d = mitte(t + .09, .16).sub(mitte(t - .09, .16)); d.y = 0; return d.lengthSq() < 1e-6 ? (o.dir ? new V3(...o.dir) : new V3(0, 0, 1)) : d.normalize(); };
  return { Q, n, erst, dt, lage: (t) => { const d = richt(t), p = mitte(t + (o.vor ?? .05)); return { p, dir: d, quer: new V3(d.z, 0, -d.x), tempo: mitte(t + .05).distanceTo(mitte(t - .05)) / .1 }; }, seite: (i) => ((i + erst) % 2 ? -1 : 1), richt };
}
// sg = 1 links, -1 rechts. Stand = Anteil des Doppelschritts, den der Fuss steht
export function fussTritt(L, t, sg, breit = .085, stand = .56) {
  const { Q, n } = L, eigen = []; for (let i = 0; i < n; i++) if (L.seite(i) === sg) eigen.push(i);
  const ort = (i) => { const d = L.richt(Q[i].t + .05); return Q[i].p.clone().add(new V3(d.z, 0, -d.x).multiplyScalar(sg * breit)); };
  let a = -1; for (const i of eigen) if (Q[i].t <= t) a = i; if (a < 0) { const z = ort(eigen[0]); return { p: z, heb: 0, q: 0, dir: L.richt(Q[eigen[0]].t), i: eigen[0], nah: 0 }; }
  const b = eigen[eigen.indexOf(a) + 1]; if (b === undefined) return { p: ort(a), heb: 0, q: 0, dir: L.richt(Q[a].t), i: a, nah: 0 };
  const T = Q[b].t - Q[a].t, ab = Q[a].t + T * stand, q = cl((t - ab) / (T * (1 - stand))), A = ort(a), B = ort(b), dA = L.richt(Q[a].t + .05), dB = L.richt(Q[b].t + .05); if (q <= 0) return { p: A, heb: 0, q: 0, dir: dA, i: a, nah: cl((t - Q[a].t) / (T * stand)) };
  const k = we(q), auf = B.y - A.y, p = A.clone().lerp(B, k); p.y = A.y + auf * we(q * 1.7) + (.07 + .05 * cl(Math.abs(auf) * 4)) * Math.sin(Math.PI * q); return { p, heb: Math.sin(Math.PI * q), q, dir: dA.lerp(dB, k).normalize(), i: a, nah: 0 };
}
// Haende an einer Stange (z. B. Handlauf): greifen, stehen fest, waehrend der Koerper vorbeizieht, lassen los, fassen weiter vorn neu. punkt(s) = Ort bei Weg s, sKoerper(t) = Weg des Koerpers
export function handFolge(t, { t0, takt, versatz = 0, halt = .62, vor = .42, sK, punkt, ab = new V3(0, .10, 0) }) {
  const c = (t - t0) / takt - versatz, n = Math.floor(c), q = c - n, S = (m) => sK(t0 + (m + versatz) * takt) + vor, A = punkt(S(n)); if (q < halt) return { p: A, fest: 1, q: 0 };
  const k = we((q - halt) / (1 - halt)), B = punkt(S(n + 1)); return { p: A.lerp(B, k).addScaledVector(ab, Math.sin(Math.PI * k)), fest: 1 - Math.sin(Math.PI * k), q: k };
}
// Freie Schrittfolge (seitlich, rueckwaerts, Drehen): S = {x, z, g} Anfang; T = [{ s: 1 links | -1 rechts, t, d, x, z, g }] Koerpermitte, ueber der der Fuss landet; g Blickrichtung in Grad
//   .lage(t) -> { x, z, g, w (Gewicht 1 links .. -1 rechts), L, R: { x, z, g, heb, q } }  Das Gewicht wechselt VOR dem Abheben auf das Standbein
export function schrittFolge(S, T, o = {}) {
  const br = o.breit ?? .115, G = Math.PI / 180, wi = (a, b, k) => a + ((((b - a + 540) % 360) + 360) % 360 - 180) * k, fu = (q, s) => ({ x: q.x + Math.cos(q.g * G) * s * br, z: q.z - Math.sin(q.g * G) * s * br, g: q.g + s * 7 }), vor = o.vor ?? .17;
  const fuss = (t, s) => { let A = fu(S, s); for (const q of T) { if (q.s !== s || t <= q.t) continue; const B = fu(q, s), r = cl((t - q.t) / q.d); if (r >= 1) { A = B; continue; } const k = we(r); return { x: mix(A.x, B.x, k), z: mix(A.z, B.z, k), g: wi(A.g, B.g, k), heb: Math.sin(Math.PI * r), q: r }; } return { ...A, heb: 0, q: 0 }; };
  const KW = []; T.forEach((q, i) => { KW.push([q.t, -q.s]); const n = T[i + 1]; if (!n || n.t - q.t - q.d > .45) KW.push([q.t + q.d + .25, 0]); });
  const gew = (t) => { let w = 0; KW.forEach(([z, b], i) => { const a = Math.max(z - (b ? vor + .1 : .3), i ? KW[i - 1][0] + .02 : -1e9); w = mix(w, b, we((t - a) / Math.max(.05, z + (b ? .05 : 0) - a))); }); return w; };
  return { S, T, lage(t) { const L = fuss(t, 1), R = fuss(t, -1), w = gew(t), k = .5 - .5 * w * .62; return { x: mix(L.x, R.x, k), z: mix(L.z, R.z, k), g: wi(L.g - 7, R.g + 7, .5), w, L, R }; } };
}
// Schrittfolge aus Stationen [{x, z, g, t}]: je Station zwei Fuesse; art 'seit' = Fuss in Bewegungsrichtung zuerst, dann nachsetzen
export function stationen(S, P, o = {}) { const T = [], d = o.d ?? .34; let A = S; for (const q of P) { const G = Math.PI / 180, s = (q.x - A.x) * Math.cos(q.g * G) - (q.z - A.z) * Math.sin(q.g * G) >= 0 ? 1 : -1; T.push({ ...q, s, d }, { ...q, s: -s, t: q.t + d + (o.pause ?? .10), d }); A = q; } return schrittFolge(S, T, o); }
