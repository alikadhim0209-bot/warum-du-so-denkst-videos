// form2d.js – Zeichenkern für den Comic-Stil (Three.js, orthografisch, y nach unten).
// Jedes Teil: schwarze Außenkontur -> Fläche -> Schattenkante -> Schraffur -> Glanz -> Linien.
// Teile derselben Ebene verschmelzen: ihre Konturen liegen alle UNTER ihren Flächen (keine Fuge am Gelenk).
import * as THREE from 'three';

export const SCHWARZ = '#0d0d10';
let zaehler = 0, maske = 0;

/** Punkte [x,y] = weich, [x,y,1] = Ecke. Liefert abgetastete Kurve (Bezier aus Catmull-Rom). */
export function kurve(p, zu = true, n = 10) {
  const L = p.length, aus = [], ecke = [];
  const q = i => zu ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))];
  const segs = zu ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2);
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-6;
    const tang = (u, v, eck) => {
      let x = (v[0] - u[0]) / 6, y = (v[1] - u[1]) / 6;
      if (eck) { x = (c[0] - b[0]) / 3; y = (c[1] - b[1]) / 3; }
      const m = Math.hypot(x, y), max = len * 0.38;
      return m > max ? [x * max / m, y * max / m] : [x, y];
    };
    const t1 = tang(a, c, b[2] || (!zu && i === 0)), t2 = tang(b, d, c[2] || (!zu && i === segs - 1));
    const gerade = b[2] && c[2], N = gerade ? (b[3] ? n : 1) : n;
    if (gerade && b[3]) { // [x,y,1,wölbung]: Bogen zur nächsten Ecke (Haarsträhnen, Stoffsäume)
      const mx = (b[0] + c[0]) / 2 + (c[1] - b[1]) * b[3], my = (b[1] + c[1]) / 2 - (c[0] - b[0]) * b[3];
      for (let k = 0; k < n; k++) { const t = k / n, s = 1 - t; aus.push([s * s * b[0] + 2 * s * t * mx + t * t * c[0], s * s * b[1] + 2 * s * t * my + t * t * c[1]]); ecke.push(k === 0); }
      continue;
    }
    for (let k = 0; k < N; k++) {
      const t = k / N, s = 1 - t;
      const f = j => s * s * s * b[j] + 3 * s * s * t * (b[j] + t1[j]) + 3 * s * t * t * (c[j] - t2[j]) + t * t * t * c[j];
      aus.push([f(0), f(1)]); ecke.push(k === 0 && !!b[2]);
    }
  }
  if (!zu) { aus.push([p[L - 1][0], p[L - 1][1]]); ecke.push(true); }
  aus.ecke = ecke;
  return aus;
}

const flaeche = pts => new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))));
function dreiecke(v) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}
const orient = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.sign(a) || 1; };

/** Kontur mit lebendiger Breite: Lichtseite (oben links) dünner, Schattenseite dicker. Kurven weich, Ecken spitz. */
function konturGeo(pts, w) {
  const v = [], L = pts.length, o = orient(pts), ln = [];
  const nor = i => { const a = pts[(i + L) % L], b = pts[(i + 1 + L) % L], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [o * (b[1] - a[1]) / l, -o * (b[0] - a[0]) / l]; };
  const br = n => w * (0.9 + 0.32 * (n[0] * 0.6 + n[1] * 0.8));
  for (let i = 0; i < L; i++) { const m = nor(i - 1), n = nor(i), d = m[0] * n[0] + m[1] * n[1], sx = m[0] + n[0], sy = m[1] + n[1], l = Math.hypot(sx, sy) || 1; ln.push({ m, n, d, s: [sx / l, sy / l], f: Math.min(1 / Math.max(.05, l / 2), 3), cr: (m[0] * n[1] - m[1] * n[0]) * o }); }
  const aussen = (i, seg) => { const q = ln[i], weich = q.d > 0.8, r = weich ? q.s : seg, k = br(weich ? q.s : seg); return [pts[i][0] + r[0] * k, pts[i][1] + r[1] * k]; };
  for (let i = 0; i < L; i++) {
    const j = (i + 1) % L, a = pts[i], b = pts[j], n = ln[i].n, A = aussen(i, n), B = aussen(j, n), q = ln[i];
    v.push(a[0], a[1], 0, b[0], b[1], 0, B[0], B[1], 0, a[0], a[1], 0, B[0], B[1], 0, A[0], A[1], 0);
    if (q.d <= 0.8 && q.cr > 0) { const M = aussen(i, q.m), bw = br(q.s) * q.f, S = [a[0] + q.s[0] * bw, a[1] + q.s[1] * bw]; v.push(a[0], a[1], 0, M[0], M[1], 0, S[0], S[1], 0, a[0], a[1], 0, S[0], S[1], 0, A[0], A[1], 0); }
  }
  return dreiecke(v);
}

/** Tuschestrich, an den Enden dünner. spitz: 0 = gleich breit, 1 = beide Enden spitz */
function strichGeo(pts, w, spitz = 1) {
  const v = [], L = pts.length; let ges = 0; const s = [0];
  for (let i = 1; i < L; i++) { ges += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); s.push(ges); }
  const R = [];
  for (let i = 0; i < L; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(L - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = s[i] / (ges || 1), k = w / 2 * (1 - spitz + spitz * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)))));
    const n = [(b[1] - a[1]) / l * k, -(b[0] - a[0]) / l * k];
    R.push([pts[i][0] + n[0], pts[i][1] + n[1], pts[i][0] - n[0], pts[i][1] - n[1], k]);
  }
  for (let i = 0; i < L - 1; i++) { const a = R[i], b = R[i + 1]; v.push(a[0], a[1], 0, b[0], b[1], 0, b[2], b[3], 0, a[0], a[1], 0, b[2], b[3], 0, a[2], a[3], 0); }
  for (const [p, r] of [[pts[0], R[0][4]], [pts[L - 1], R[L - 1][4]]]) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832, b = (k + 1) / 10 * 6.2832; v.push(p[0], p[1], 0, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, 0, p[0] + Math.cos(b) * r, p[1] + Math.sin(b) * r, 0); }
  return dreiecke(v);
}

const innen = (pts, y, c, s) => { // Schnitt-Intervalle einer Schraffurzeile (gedreht)
  const x = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ay = -a[0] * s + a[1] * c, by = -b[0] * s + b[1] * c;
    if ((ay > y) !== (by > y)) { const t = (y - ay) / (by - ay); x.push((a[0] * c + a[1] * s) * (1 - t) + (b[0] * c + b[1] * s) * t); }
  }
  return x.sort((a, b) => a - b);
};
/** Schraffur in Fläche `pts`, ohne den Bereich `ohne` (= Lichtseite). */
function schraffGeo(pts, ohne, winkel, abstand, w) {
  const c = Math.cos(winkel), s = Math.sin(winkel), v = [];
  let lo = 1e9, hi = -1e9; for (const p of pts) { const y = -p[0] * s + p[1] * c; lo = Math.min(lo, y); hi = Math.max(hi, y); }
  let z = 0;
  for (let y = lo + abstand * 0.6; y < hi; y += abstand, z++) {
    let iv = []; const x = innen(pts, y, c, s); for (let i = 0; i + 1 < x.length; i += 2) iv.push([x[i], x[i + 1]]);
    if (ohne) { const u = innen(ohne, y, c, s); for (let i = 0; i + 1 < u.length; i += 2) iv = iv.flatMap(([a, b]) => { const r = []; if (u[i] > a) r.push([a, Math.min(b, u[i])]); if (u[i + 1] < b) r.push([Math.max(a, u[i + 1]), b]); return r; }); }
    for (let [a, b] of iv) {
      if (b - a < abstand * 0.35) continue;
      a += (Math.sin(z * 7.3) * 0.5 + 0.5) * Math.min(3 * w, (b - a) * 0.25);
      const P = (X, d) => [X * c - (y + d) * s, X * s + (y + d) * c], h = w / 2;
      const p1 = P(a, -h * 0.5), p2 = P(a, h * 0.5), p3 = P(b, h), p4 = P(b, -h);
      v.push(...p1, 0, ...p2, 0, ...p3, 0, ...p1, 0, ...p3, 0, ...p4, 0);
    }
  }
  return dreiecke(v);
}

export function dunkler(f, k = 0.78, warm = 0) { const c = new THREE.Color(f), h = {}; c.getHSL(h); return '#' + new THREE.Color().setHSL((h.h + warm + 1) % 1, Math.min(1, h.s * 1.04), h.l * k).getHexString(); }

const material = (farbe, ref, schreibt, alpha = 1) => new THREE.MeshBasicMaterial({
  color: farbe, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, opacity: alpha,
  stencilWrite: ref !== null, stencilRef: ref ?? 0, stencilFunc: schreibt ? THREE.AlwaysStencilFunc : THREE.EqualStencilFunc,
  stencilZPass: schreibt ? THREE.ReplaceStencilOp : THREE.KeepStencilOp });

function netz(gr, geo, mat, ebene, stufe) {
  const m = new THREE.Mesh(geo, mat); m.renderOrder = ebene * 1e6 + stufe * 1e5 + (++zaehler % 1e5); m.frustumCulled = false; gr.add(m); return m;
}

/**
 * teil(gruppe, punkte, optionen)
 * farbe, ebene, kontur (Breite, 0 = keine), schatten [dx,dy] (harte Kante unten rechts), schattenFarbe,
 * schraffur [dx,dy] + schraffAbstand/-Winkel/-Breite, randlicht (Farbe für dunkle Teile),
 * flecken [{p,farbe}], linien [{p,b,farbe,spitz}], zu = Punkte schon abgetastet
 */
export function teil(gr, punkte, o = {}) {
  const pts = o.fertig ? punkte : kurve(punkte), e = o.ebene ?? 1, f = o.farbe ?? '#ccc';
  const ref = (maske = maske % 254 + 1), T = { pts, ref, ebene: e, gr };
  if (o.kontur !== 0) netz(gr, konturGeo(pts, o.kontur ?? 4), material(o.konturFarbe ?? SCHWARZ, null), e, 0);
  const sf = o.schattenFarbe ?? dunkler(f);
  netz(gr, flaeche(pts), material(o.schatten ? sf : f, ref, true), e, 1);
  if (o.schatten) netz(gr, flaeche(pts.map(p => [p[0] - o.schatten[0], p[1] - o.schatten[1]])), material(f, ref), e, 2);
  for (const x of o.flecken ?? []) netz(gr, flaeche(kurve(x.p)), material(x.farbe ?? sf, ref, false, x.alpha ?? 1), e, 3);
  if (o.schraffur) netz(gr, schraffGeo(pts, pts.map(p => [p[0] - o.schraffur[0], p[1] - o.schraffur[1]]), o.schraffWinkel ?? 0.7, o.schraffAbstand ?? 5, o.schraffBreite ?? 1.3), material(o.schraffFarbe ?? SCHWARZ, ref), e, 4);
  for (const x of o.schraffFelder ?? []) netz(gr, schraffGeo(kurve(x.p), null, x.winkel ?? 0.7, x.abstand ?? 5, x.b ?? 1.3), material(x.farbe ?? SCHWARZ, ref), e, 4);
  if (o.randlicht) {
    const d = o.randAbstand ?? 3, k = orient(pts); let lauf = [];
    const raus = () => { if (lauf.length > 5) netz(gr, strichGeo(lauf, o.randBreite ?? 1.5, 1), material(o.randlicht, ref, false, 0.85), e, 5); lauf = []; };
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [k * (b[1] - a[1]) / l, -k * (b[0] - a[0]) / l];
      if (n[0] * -0.85 + n[1] * -0.5 > 0.6) lauf.push([a[0] - n[0] * d, a[1] - n[1] * d]); else raus();
    } raus();
  }
  for (const x of o.linien ?? []) linie(T, x.p, x);
  return T;
}
/** Linie auf einem Teil (abgeschnitten an dessen Rand) oder frei (T = {gr, ebene}) */
export function linie(T, p, { b = 2, farbe = SCHWARZ, spitz = 1, alpha = 1, frei = false, stufe = 6 } = {}) {
  return netz(T.gr, strichGeo(kurve(p, false), b, spitz), material(farbe, frei || T.ref == null ? null : T.ref, false, alpha), T.ebene, stufe);
}
export const oval = (x, y, rx, ry = rx, w = 0, n = 44) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; return [x + X * Math.cos(w) - Y * Math.sin(w), y + X * Math.sin(w) + Y * Math.cos(w)]; });
export const gruppe = (eltern, x = 0, y = 0, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.set(s, s, 1); eltern?.add(g); return g; };
export function kamera(b = 1080, h = 1920) { const c = new THREE.OrthographicCamera(0, b, 0, h, -10, 10); return c; }
export { THREE };
