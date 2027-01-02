// Regel 31 (Claude-AI zentrale/kamera.md): Kamera nie still, nur 12 Bewegungen, je Einstellung genau eine. Wird in film.html VOR dem Film geladen.
// Tabelle je Film: web/fahrten/<film>.json = { "<Nr>": "Dolly In" | ["Side Tracking", { r, g, d, m, e, z }] }. Ohne Tabelle bleibt ein Film, wie er ist.
// Schnitte innerhalb einer Nummer werden von selbst gefunden: zweites Stueck heisst "<Nr>b", drittes "<Nr>c" …
// r Richtung (+1/-1), g Staerke (1), d Abstand zum Hauptding in Metern (sonst gemessen), m Ausgangsbild 0..1 (.5), e 1 = eigene Fahrt des Films behalten (Zoom wird zur Fahrt) und Zusatz .4
import { Maschine, THREE as T } from '/maschine.js';
const V = (...a) => new T.Vector3(...a), cl = (x, a, b) => Math.min(b, Math.max(a, x)), G = Math.PI / 180, EIGEN = ['POV', 'FPV', 'Selfie', 'Drone', 'Backward Tracking', '360 Arc'];
export const NAMEN = ['Vertical Arc', 'Backward Tracking', 'Crane Down', 'POV', 'Backward Orbit', 'Dolly In', 'FPV', '360 Arc', 'Selfie', 'Tilt', 'Side Tracking', 'Drone'];
export const F = window.FAHRT = { tab: null, plan: null, akt: null, merk: null, nur: null, letzte: '', aus: false };
const grund = new Map();
const lage = (c) => { c.updateMatrixWorld(true); return { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov }; };
const abstand = (s, c) => { const rc = new T.Raycaster(), netze = [], D = [], K = []; rc.near = .03; s.updateMatrixWorld(true);
  s.traverseVisible((o) => { if (o.isBone && /Head$/.test(o.name)) K.push(o); if (!o.isMesh || !o.material) return; const a = o.material.userData?.art; if (a === 'glas' || (a === 'licht' && o.material.transparent) || (o.material.transparent && o.material.opacity < .5)) return; if (o.isSkinnedMesh) { o.boundingSphere = null; o.boundingBox = null; } netze.push(o); });
  const wurf = (x, y) => { rc.setFromCamera(new T.Vector2(x, y), c); return rc.intersectObjects(netze, false)[0]?.distance ?? 9; };
  // ein Gesicht im Bild ist immer das Hauptding: Abstand zum naechsten Kopf, der nicht verdeckt ist
  let kopf = 9; for (const b of K) { const w = b.getWorldPosition(V()).add(V(0, .07, 0)), n = w.clone().project(c), d = w.distanceTo(c.position); if (n.z < 1 && Math.abs(n.x) < .85 && Math.abs(n.y) < .95 && d < kopf && d * Math.tan(c.fov * G / 2) < 1.3 && wurf(n.x, n.y) > d * .75) kopf = d; }
  for (const [x, y] of [[0, 0], [0, .3], [0, -.3], [-.3, 0], [.3, 0]]) D.push(wurf(x, y)); const k = [...D].sort((a, b) => a - b), d = D[0] < k[1] * 1.7 ? D[0] : k[1]; return cl(kopf < 9 && kopf < d * 3 ? kopf : d, .12, 9); };
function setze(c, scene) {
  const A = F.akt, e = A && A.e; if (!e || F.aus || window.XK) { F.letzte = ''; return null; }
  const [name, o = {}] = Array.isArray(e) ? e : [e], gs = A.gs, alt = lage(c); if (!gs?.length) return null;
  const b = gs.reduce((m, x) => { const n = x.p.distanceTo(alt.p) + x.q.angleTo(alt.q); return !m || n < m[1] ? [x, n] : m; }, null)[0], d = o.d || b.d, D = A.D, t = cl(A.s / D, 0, 1), k = .35 * t + .65 * t * t * (3 - 2 * t), m = k - .5, r = o.r || 1, eigen = o.e ?? EIGEN.includes(name), g = (o.g ?? (eigen ? .4 : 1)) * cl(D / 3.5, .6, 1.5);
  const q = (eigen ? alt.q : b.q).clone(), p = (eigen ? alt.p : b.p).clone(), R = V(1, 0, 0).applyQuaternion(q), H = V(0, 1, 0).applyQuaternion(q), N = V(0, 0, -1).applyQuaternion(q), Z = p.clone().addScaledVector(N, d);
  if (eigen) p.addScaledVector(N, d * (1 - Math.tan(alt.f * G / 2) / Math.tan(b.f * G / 2)) * (o.z ?? 1));
  const ziel = (P, z) => { const n = z.sub(P).normalize(); q.premultiply(new T.Quaternion().setFromUnitVectors(N, n)); p.copy(P); };
  if (g) { if (name === 'POV') q.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), r * 4.5 * G * g * m)); if (name === 'Dolly In' || name === 'POV' || name === 'FPV' || name === 'Selfie') p.addScaledVector(N, d * .20 * g * m);
    else if (name === 'Backward Tracking') p.addScaledVector(N, -d * .20 * g * m);
    else if (name === 'Side Tracking') { const s = R.clone().multiplyScalar(r * d * .24 * g * m); ziel(p.clone().add(s), Z.clone().addScaledVector(s, Math.min(.5, 1.2 * Math.tan(b.f * G / 2) * .5625 * .9))); }   // Hauptding wandert hoechstens 13 % der halben Bildbreite
    else if (name === 'Crane Down') { const s = V(0, -d * .26 * g * m, 0); ziel(p.clone().add(s), Z.clone().addScaledVector(s, .15)); }
    else if (name === 'Backward Orbit' || name === '360 Arc' || name === 'Drone') { const s = p.clone().sub(Z).applyAxisAngle(V(0, 1, 0), r * 15 * G * g * m).multiplyScalar(1 + .15 * g * m); ziel(Z.clone().add(s), Z.clone()); }
    else if (name === 'Vertical Arc') { const s = p.clone().sub(Z).applyAxisAngle(R, -r * 15 * G * g * m); ziel(Z.clone().add(s), Z.clone()); }
    else if (name === 'Tilt') q.premultiply(new T.Quaternion().setFromAxisAngle(R, r * Math.min(8, b.f * .22) * G * g * m)); }
  c.position.copy(p); c.quaternion.copy(q); if (c.fov !== b.f) { c.fov = b.f; c.updateProjectionMatrix(); } c.updateMatrixWorld(true); F.letzte = name + (eigen ? ' (eigen)' : ''); F.basis = b.p; return alt;
}
const um = (proto, art, wahl) => { const roh = proto[art]; proto[art] = function (...a) { const [s, c] = wahl(a), haupt = c === F.hk; if (F.merk) { { const l = lage(c); l.c = c; if (!F.merk.some((x) => x.c === c && x.p.distanceTo(l.p) < 1e-5 && x.q.angleTo(l.q) < 1e-4)) { l.d = F.tief ? abstand(s, c) : 0; F.merk.push(l); } } return; }
  const alt = haupt ? setze(c, s) : null; try { return F.nur ? F.nur(s, c) : roh.apply(this, a); } finally { if (alt) { c.position.copy(alt.p); c.quaternion.copy(alt.q); c.fov = alt.f; c.updateProjectionMatrix(); c.updateMatrixWorld(true); } } }; };
um(Maschine.prototype, 'zeichne', (a) => [a[0], a[1]]);
export async function lade(film) { F.plan = await (await fetch('/plan.json')).json().catch(() => null); const r = await fetch(`/fahrten/${film}.json`); if (r.ok) F.tab = await r.json(); if (!F.tab) return;
  if (film === 'hallenbad') { const W = await import('/wasser.js'); for (const k in W) if (W[k].prototype && Object.hasOwn(W[k].prototype, 'wasserbild')) um(W[k].prototype, 'wasserbild', (a) => [a[0].s, a[1]]); }
  let roh; Object.defineProperty(window, 'schau', { configurable: true, get: () => mit, set: (f) => { roh = f; } });
  const weite = (a, b) => a.p.distanceTo(b.p) / cl(a.d || 1.5, .3, 6) + a.q.angleTo(b.q), sieh = async (nr, t, js, tief) => { F.merk = []; F.tief = tief; F.akt = null; await roh({ nr, s: t, ohne: 1, js }); const m = F.merk; F.merk = null; F.hk = m.length ? m[m.length - 1].c : F.hk; return m.filter((q) => q.c === F.hk); };   // Hauptkamera = die zuletzt zeichnet, Spiegel und Bildschirme bleiben
  const stuecke = async (nr, D, js) => { const n = Math.ceil(D * 12), L = []; for (let i = 0; i <= n; i++) { const t = Math.min(D - .002, i / n * D); L.push([t, await sieh(nr, t, js, 0)]); } const G_ = [];
    for (let i = 1; i <= n; i++) { let [a, A_] = L[i - 1], [b, B_] = L[i]; if (!A_[0] || !B_[0]) continue; const w = weite(A_[0], B_[0]); if (w < .14) continue; for (let k = 0; k < 7; k++) { const m = (a + b) / 2, M_ = await sieh(nr, m, js, 0); if (weite(A_[0], M_[0]) > weite(M_[0], B_[0])) { b = m; B_ = M_; } else { a = m; A_ = M_; } } if (weite(A_[0], B_[0]) > .6 * w && weite(A_[0], B_[0]) > .12) G_.push(b); }
    const R = [0, ...G_.filter((x, i) => x > .12 && x < D - .12 && !(i && x - G_[i - 1] < .12)), D], o = []; for (let i = 0; i + 1 < R.length; i++) { const k = nr + (i ? 'abcdefghij'[i] : ''), vor = o[i - 1]?.e, e = F.tab[k] ?? (i && vor ? (vor[0] === 'POV' ? vor : vor[0] === 'Dolly In' ? ['Side Tracking', { r: i % 4 < 2 ? 1 : -1, g: .8 }] : ['Dolly In', {}]) : 0); o.push({ k, a: R[i], b: R[i + 1], e, gs: e ? await sieh(nr, R[i] + (R[i + 1] - R[i] - .004) * ((Array.isArray(e) && e[1]?.m) ?? .5), js, 1) : [] }); } return o; };
  const mit = async (x) => { const z = F.plan?.szenen.find((q) => q[0] === x.nr), e = F.tab?.[x.nr]; if (!z || !e || x.kam) { F.akt = null; return roh(x); } const D = z[2] - z[1];
    if (!grund.has(x.nr)) grund.set(x.nr, await stuecke(x.nr, D, x.js)); const s = Math.min(x.s || 0, D), S = grund.get(x.nr), k = S.find((q) => s < q.b - 1e-4) || S[S.length - 1]; F.stueck = S; F.akt = { nr: x.nr, k: k.k, s: s - k.a, D: k.b - k.a, e: k.e, gs: k.gs }; return roh(x); }; }
