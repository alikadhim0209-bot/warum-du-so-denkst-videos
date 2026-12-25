// wesen_plus.js – Tiere und Monster im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen). Film ruffyleben01.
// Eigene Bauweise (kein Menschen-Skelett): Rumpf und Hals als Kette runder Kapseln entlang einer Mittellinie (rohr), Köpfe, Beine, Flossen als Formen mit Kontur,
// Schatten mit hellem Rand (form), Falten/Schuppen als Tuschestriche, Glanz. Alles in Figur-Koordinaten (Pixel, y nach oben, Boden y = 0; Ruffy 1,74 m = 1479 px).
// Bedienung für alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Bewegliches NUR über fig.zustand, danach aktualisiere().
//
// erstelleSeekoenig  Aal-Drache, „Herr der Küste“. Gebaut: Kopf ca. 2,2 m lang, Hals 3400 px hoch (echte Seekönige sind viel größer) → EMPFOHLENER FILM-MASSSTAB 0,34 neben Ruffy
//                    (Kopf + Hals passen dann ins Hochformat). zustand: maul 0..1, auftauchen 0..1 (0 = nur Gischt, 1 = ganz oben), welle (Phase, rad), blick (−1..1), gischt.
//                    Farben: Rücken tiefblau 0x2e5a78, Bauch cremegrün 0xcfdcb4, Flossen/Kamm rot 0xb83a3a, Augen glühend rot 0xe02a2a, Zähne weiß.
// erstelleKaidoDrache  langer blauer östlicher Drache (Kaido). Gebaut: Länge 5200 px (≈ 6 m; echt über 100 m) → EMPFOHLENER FILM-MASSSTAB 0,25. Hörner, Bart, Mähne, Schuppen,
//                    vier Beine, Wolken an den Klauen. zustand: maul 0..1, kurve = null | [[x,y],…] (Kopf zuerst; Figur-Koordinaten) – der Körper folgt der Kurve,
//                    sonst Sinuswelle (amp, wellen, phase, laenge, hoehe); fig.seil(a, b, { durchhang, phase, schwung }) setzt die Kurve wie ein Springseil zwischen zwei Händen.
//                    punkte(): kopf, schwanz, mitte (jeweils {p, a}) – dort kann eine Hand greifen. Farben: Schuppen blau 0x2f6ab0, Bauch hell 0xbcd8e8, Mähne/Bart weiß 0xe8eef4, Hörner Elfenbein.
// erstelleKrokodil / erstelleTiger / erstelleBaer  Vierbeiner (Seitenansicht nach rechts, Hauptstand = Standbild, gehen = Phase), bedrohlich.
//                    zustand: gehen (Phase, rad; mit zustand.schritt 0..1 = Schrittweite), maul 0..1, schwanz (rad), kopf (rad), brüllen = maul. Längen: Krokodil 5 m (4250 px), Tiger 2,8 m, Bär 2,4 m stehend 3 m aufgerichtet (zustand.aufrichten 0..1 beim Bären).
//                    Tiger und Bär (Fassung 2, 24.12.): eigener Körperbau über raubtier() (Rumpf-Silhouette, Keule/Schulter, 3-gliedrige Beine, Pranken); Krokodil weiter über vierbeiner().
//                    Kaido-Drache Fassung 2: Körper 1,7× dicker, Linien 2,6× (für Film-Maßstab 0,25); bei zustand.kurve folgt der Kopf der Kurvenrichtung (wird gespiegelt, wenn er nach links zeigt).
// erstelleRiesenschlange  Anakonda/Python, 9 m, S-förmig aufgerichtet: zustand: welle (Phase), maul 0..1, hoehe 0..1 (Kopf hoch), zunge 0..1.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const satz = (h, o = {}) => {
  const c = () => new THREE.Color(h);
  return { h, s: o.s ?? c().multiplyScalar(0.5).lerp(new THREE.Color(0x2c2650), 0.08).getHex(), r: o.r ?? c().multiplyScalar(0.8).getHex(), l: o.l ?? c().multiplyScalar(0.2).getHex(), g: o.g ?? c().lerp(new THREE.Color(0xffffff), 0.5).getHex() };
};
export const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Gemeinsame Hülle: Gruppe, Zeichner, aktualisiere(). zeichne(T, Z, fig) füllt fig.pt (Punkte). */
export function huelle(stil, name, { x = 540, y = 230, massstab = 1 }, Z, zeichne) {
  const wurzel = new THREE.Group(); wurzel.name = name; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const haut = new THREE.Group(); wurzel.add(haut); const T = new Tusche(stil, haut);
  const fig = { wurzel, zustand: Z, zeichner: T, pt: {}, variante: name,
    aktualisiere() { T.beginne(); fig.pt = {}; zeichne(T, Z, fig); T.ende(); wurzel.updateMatrixWorld(true); return fig; },
    punkte() { if (!Object.keys(fig.pt).length) fig.aktualisiere(); return fig.pt; }, gesicht() { return fig; }, pose() { return fig; } };
  return fig;
}
/** Schuppenreihen quer zu einem rohr: an(t, q) */
function schuppen(T, ref, an, t0, t1, farbe, { dt = 0.022, w = 2.2, q = 0.78 } = {}) {
  let k = 0; for (let t = t0; t < t1; t += dt, k++) for (const o of k % 2 ? [-0.55, 0.05, 0.65] : [-0.25, 0.35, 0.95]) T.linie([an(t, o - q * 0.4), an(t + dt * 0.5, o), an(t, o + q * 0.4)], w, farbe, { ref, a: 0.3, e: 0.3, n: 3 });
}
const spitze = (T, c, ref, pts, farbe, kontur = 5, d = 5) => T.form([kurve(pts)], farbe, { kontur, d, schraff: false, ...(ref ? {} : {}) });

// =====================================================================================================================================
//  SEEKÖNIG
// =====================================================================================================================================
const SK = { blau: satz(0x2e5a78, { s: 0x14304a, r: 0x244a66, l: 0x0a1a28, g: 0x6aa0c0 }), bauch: satz(0xcfdcb4, { s: 0x8a9a78, r: 0xb4c498, l: 0x4a5a3a, g: 0xf4fae4 }), rot: satz(0xb83a3a, { s: 0x6e1620, r: 0x962a30, l: 0x3a0a10, g: 0xf08070 }), zahn: satz(0xf4f0e4, { s: 0xb4b0a0, l: 0x6a6658, g: 0xffffff }), maul: 0x6a1420, auge: 0xe02a2a };
export function erstelleSeekoenig(stil, o = {}) {
  const Z = { maul: 0, auftauchen: 1, welle: 0, blick: 0, gischt: 1 };
  return huelle(stil, 'seekoenig', o, Z, (T, Z, fig) => {
    const A = Math.max(0.02, Z.auftauchen), H = 3400 * A, N = 26, sp = [];
    for (let i = 0; i <= N; i++) { const s = i / N; sp.push([330 - 1300 * s + 240 * Math.sin(s * 8.4 + Z.welle) * Math.min(1, s * 3) * A, H * Math.pow(1 - s, 1.15) + (s > 0.97 ? 0 : 0)]); }
    // Kamm und Rückenflosse hinter dem Körper
    const hals = rohr(sp, [[0, 150], [0.1, 138], [0.25, 168], [0.5, 205], [0.8, 240], [1, 270]], 40, 0.5);
    const hr = Math.atan2(sp[0][1] - sp[2][1], sp[0][0] - sp[2][0]) * 0.0 - 0.1;
    const back = (t) => hals.an(t, -1);
    for (let t = 0.1; t < 0.97; t += 0.045) { const b0 = back(t), b1 = back(t + 0.03), n = hals.an(t + 0.015, -2.3); T.form([kurve([b0, n, b1])], SK.rot, { kontur: 5, d: 5, schraff: false }); }
    const r = T.form(hals.polys, SK.blau, { d: 26, kontur: 8 });
    // heller Bauchstreifen und Schuppen
    const strip = []; for (let t = 0.04; t <= 1; t += 0.02) strip.push(hals.an(t, 0.48)); const strip2 = []; for (let t = 1; t >= 0.04; t -= 0.02) strip2.push(hals.an(t, 1.05));
    T.clip(r, [...strip, ...strip2], SK.bauch.h); for (let t = 0.06; t < 0.98; t += 0.04) T.linie([hals.an(t, 0.5), hals.an(t, 1.0)], 3, SK.bauch.l, { ref: r, a: 0.4, e: 0.4 });
    schuppen(T, r, hals.an, 0.06, 1, SK.blau.l, { dt: 0.024, w: 2.6, q: 0.9 }); T.linie(Array.from({ length: 14 }, (_, i) => hals.an(0.04 + i * 0.07, -0.85)), 6, SK.blau.g, { ref: r, a: 0.3, e: 0.3 });
    // Kopf
    const hw = -0.12 - Z.maul * 0.05, hp = sp[0], K = ([u, v]) => { const q = rot([u, v], hw); return [hp[0] + q[0] - 40, hp[1] + q[1] - 20]; };
    const kie = [[90, -30], [330, -52], [600, -58], [820, -30], [920, 14], [905, 46], [770, 0], [560, -22], [330, -12], [110, 46]];
    const ang = -Z.maul * 0.62, KJ = ([u, v]) => { const q = rot([u - 90, v + 30], ang); return K([q[0] + 90, q[1] - 30]); };
    const jaw = T.form([kurve(kie.map(KJ))], SK.blau, { d: 14, kontur: 7 });
    T.clip(jaw, kurve([[110, 10], [330, -30], [600, -36], [820, -14], [880, 14], [800, -2], [560, -28], [330, -14]].map(KJ)), SK.bauch.h);
    if (Z.maul > 0.03) {
      const ob = [[120, 6], [330, 22], [560, 32], [780, 40], [930, 30]].map(K), un = [[110, 46], [330, -12], [560, -22], [770, 0], [900, 40]].map(KJ).reverse();
      const mi = T.flaeche([kurve([...ob, ...un])], { farbe: SK.maul, kontur: 0 });
      T.clip(mi, kurve([[300, -14], [520, -6], [640, 14], [420, 30]].map(KJ)), 0xd8607a);                // Zunge
    }
    for (let i = 0; i < 9; i++) { const u = 260 + i * 68, a = KJ([u, -14 + Math.sin(u / 160) * 4]); T.form([[[a[0] - 17, a[1]], [a[0], KJ([u, 52 + (i % 2) * 14])[1]], [a[0] + 17, a[1]]]], SK.zahn, { kontur: 4, d: 3, schraff: false }); }
    const up = [[-130, 170], [40, 262], [300, 276], [520, 226], [760, 196], [900, 154], [970, 100], [980, 58], [930, 24], [780, 36], [560, 30], [300, 20], [120, 0], [-60, -40], [-150, 40]];
    // Kamm hinter dem Kopf
    for (let i = 0; i < 7; i++) { const a = 1.9 + i * 0.17, p0 = K([-60, 190 + i * 6]), p1 = K([-60 + Math.cos(a) * 620, 190 + Math.sin(a) * 620 * (i === 0 ? 0.8 : 1)]), p2 = K([-60 + Math.cos(a + 0.3) * 260, 190 + Math.sin(a + 0.3) * 260]); T.form([kurve([p0, p1, p2])], SK.rot, { kontur: 6, d: 7, schraff: false }); }
    const kopf = T.form([kurve(up.map(K))], SK.blau, { d: 18, kontur: 8 });
    T.clip(kopf, kurve([[120, 8], [330, 24], [560, 34], [780, 40], [930, 30], [900, 6], [560, 6], [300, 0]].map(K)), SK.bauch.h);
    for (let i = 0; i < 12; i++) { const u = 220 + i * 62, a = K([u, 26]), b = K([u + 20, 28]); T.form([[[a[0], a[1]], [(a[0] + b[0]) / 2 + 2, a[1] - 46 - (i % 3) * 10 - Z.maul * 8], [b[0], b[1]]]], SK.zahn, { kontur: 4, d: 3, schraff: false }); }
    schuppen(T, kopf, (t, q) => K([40 + t * 520, 170 + q * 60]), 0, 1, SK.blau.l, { dt: 0.06, w: 2.4, q: 0.8 });
    T.linie([[60, 232], [300, 252], [520, 210], [780, 180]].map(K), 7, SK.blau.g, { ref: kopf, a: 0.3, e: 0.2 });
    // Auge
    const e = K([380, 168]), kn = T.form([kurve([[200, 190], [330, 236], [460, 216], [520, 170], [470, 140], [330, 134]].map(K))], SK.blau, { d: 6, kontur: 5, schraff: false });
    T.flaeche([ellipse(e[0], e[1], 62 + Z.blick * 4, 50)], { farbe: SK.auge, kontur: 5 }); T.flaeche([ellipse(e[0] + Z.blick * 14, e[1], 52, 40)], { farbe: 0xff6a3a, kontur: 0 });
    T.flaeche([ellipse(e[0] + Z.blick * 20, e[1], 13, 38)], { farbe: TINTE, kontur: 0 }); T.flaeche([ellipse(e[0] - 18, e[1] + 18, 10, 8)], { farbe: 0xffffff, kontur: 0 });
    T.linie([[e[0] - 88, e[1] + 66], [e[0] + 10, e[1] + 36], [e[0] + 96, e[1] + 6]], 17, TINTE, { a: 0.5, e: 0.9 }); void kn;      // zornige Braue
    const nas = K([900, 122]); T.flaeche([ellipse(nas[0], nas[1], 22, 12, -0.4)], { farbe: SK.blau.l, kontur: 3 });
    // Barteln
    for (const [u, v, dx, dy] of [[900, 44, -260, -380], [860, 30, -180, -420], [700, 40, -300, -300]]) { const a = K([u, v]); T.linie([a, [a[0] + dx * 0.3, a[1] + dy * 0.2 + Math.sin(Z.welle) * 20], [a[0] + dx * 0.7 + Math.sin(Z.welle + 1) * 40, a[1] + dy * 0.55], [a[0] + dx, a[1] + dy]], 9, SK.rot.h, { a: 1, e: 0.1 }); }
    // Gischt am Wasser
    const b = sp[N];
    if (Z.gischt > 0) for (const [dx, dy, rx, ry] of [[-170, 20, 190, 60], [0, 40, 260, 90], [190, 16, 180, 60], [-60, 100, 150, 70], [100, 110, 130, 60], [-250, 80, 90, 44], [290, 70, 90, 40]]) T.flaeche([ellipse(b[0] + dx, b[1] + dy, rx * Z.gischt, ry * Z.gischt)], { farbe: 0xf4fbff, kontur: 5, schatten: 0xb4d4e2, d: 12 });
    fig.pt = { kopf: { p: K([450, 100]), a: hw }, maul: { p: K([930, 20]), a: hw }, auge: { p: e, a: 0 }, wasser: { p: b, a: 0 } };
  });
}

// =====================================================================================================================================
//  KAIDO-DRACHE
// =====================================================================================================================================
const KD = { blau: satz(0x2f6ab0, { s: 0x163a6a, r: 0x2858a0, l: 0x0a1c38, g: 0x78b0e8 }), bauch: satz(0xbcd8e8, { s: 0x7a9ab4, r: 0xa4c4d8, l: 0x3a5068, g: 0xf0f8ff }), weiss: satz(0xe8eef4, { s: 0xa4b0c4, r: 0xd0d8e4, l: 0x5a6478, g: 0xffffff }), horn: satz(0xe8dcb4, { s: 0xa8986a, r: 0xd0c298, l: 0x5a4c28, g: 0xfff6d0 }), krall: satz(0xf0ecd8, { s: 0xa8a488, l: 0x504c38 }), fern: satz(0x24528c, { s: 0x122c54, r: 0x1c4478, l: 0x08162c }) };
/** Mittellinie des Drachen: gegebene Kurve (neu abgetastet) oder Sinuswelle. */
function drachenLinie(Z, n) {
  if (Z.kurve && Z.kurve.length > 1) {
    const L = [0]; for (let i = 1; i < Z.kurve.length; i++) L.push(L[i - 1] + Math.hypot(Z.kurve[i][0] - Z.kurve[i - 1][0], Z.kurve[i][1] - Z.kurve[i - 1][1]));
    return Array.from({ length: n + 1 }, (_, i) => { const d = (i / n) * L[L.length - 1]; let k = 1; while (k < L.length - 1 && L[k] < d) k++; const q = (d - L[k - 1]) / ((L[k] - L[k - 1]) || 1); return mixp(Z.kurve[k - 1], Z.kurve[k], q); });
  }
  const { amp = 330, wellen = 2.4, phase = 0, laenge = 4600, hoehe = 1500 } = Z;
  return Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [330 - laenge * s, hoehe + amp * Math.sin(s * wellen * Math.PI * 2 + phase) * (0.4 + 0.6 * s) + 120 * (1 - s)]; });
}
export function erstelleKaidoDrache(stil, o = {}) {
  const Z = { maul: 0, kurve: null, amp: 330, wellen: 2.4, phase: 0, laenge: 4600, hoehe: 1500, wolke: 1 };
  const KK = 2.6, HS = 1.7;                                   // KK: Linien dicker (Film-Maßstab 0,25 → ca. 5–6 px), HS: Kopf größer
  const fig = huelle(stil, 'kaido_drache', o, Z, (T, Z, fig) => {
    const N = 44, sp = drachenLinie(Z, N), W = [[0, 250], [0.05, 236], [0.14, 225], [0.5, 205], [0.85, 120], [1, 26]];
    const hals = rohr(sp, W, 60, 0.5), r0 = Math.atan2(sp[0][1] - sp[2][1], sp[0][0] - sp[2][0]);
    const flip = !!Z.kurve && Math.cos(r0) < 0, sg = flip ? -1 : 1, an = (t, q) => hals.an(Math.max(0, Math.min(1, t)), q * sg);   // Kopf zeigt nach links → spiegeln, Mähne bleibt oben
    // Mähne hinter dem Körper (große wehende Zacken auf dem Rücken)
    for (let t = 0.02; t < 0.86; t += 0.03) { const b0 = an(t, -0.9), b1 = an(t + 0.036, -0.9), n = an(t + 0.055, -2.5 - 0.7 * Math.sin(t * 40 + Z.phase)); T.form([kurve([b0, n, b1])], KD.weiss, { kontur: 4.6 * KK, d: 10, schraff: false }); }
    // Beine (hinter dem Körper): vier kräftige Beine mit Krallen und Wolken
    const bein = (t, seite) => {
      const a = an(t, 0.6), d = Math.sin(t * 20 + Z.phase) * 40, f = [a[0] + seite * 110 + d, a[1] - 540], k = [a[0] + seite * 170, a[1] - 270];
      const rh = rohr([a, k, f], [[0, 96], [0.5, 70], [1, 52]], 12, 0.3); T.form(rh.polys, seite < 0 ? KD.fern : KD.blau, { d: 18, kontur: 6 * KK });
      for (let i = -1; i <= 1; i++) { const c = [f[0] + i * 46, f[1] - 26]; T.form([kurve([[c[0] - 20, c[1] + 12], [c[0] + i * 16, c[1] - 100], [c[0] + 22, c[1] + 12]])], KD.krall, { kontur: 4 * KK, d: 6, schraff: false }); }
      if (Z.wolke > 0) for (const [dx, dy, rx, ry] of [[-90, -90, 120, 70], [0, -125, 145, 86], [105, -84, 112, 68], [-16, -60, 170, 62]]) T.flaeche([ellipse(f[0] + dx, f[1] + dy, rx * Z.wolke, ry * Z.wolke)], { farbe: 0xf4f8ff, kontur: 5 * KK, schatten: 0xb4c8e0, d: 20 });
    };
    bein(0.22, -1); bein(0.22, 1); bein(0.56, -1); bein(0.56, 1);
    const r = T.form(hals.polys, KD.blau, { d: 46, kontur: 8 * KK });
    // Schuppenbauch: heller Streifen mit Querplatten
    const s1 = [], s2 = []; for (let t = 0.03; t <= 1; t += 0.02) { s1.push(an(t, 0.42)); } for (let t = 1; t >= 0.03; t -= 0.02) s2.push(an(t, 1.15));
    T.clip(r, [...s1, ...s2], KD.bauch.h);
    const s3 = [], s4 = []; for (let t = 0.03; t <= 1; t += 0.02) { s3.push(an(t, 0.42)); } for (let t = 1; t >= 0.03; t -= 0.02) s4.push(an(t, 0.56)); T.clip(r, [...s3, ...s4], KD.bauch.s);
    for (let t = 0.04; t < 0.98; t += 0.02) T.linie([an(t, 0.45), an(t + 0.006, 0.8), an(t, 1.05)], 3.4 * KK, KD.bauch.l, { ref: r, a: 0.5, e: 0.5, n: 3 });
    schuppen(T, r, an, 0.04, 1, KD.blau.l, { dt: 0.028, w: 2.3 * KK, q: 0.8 }); T.linie(Array.from({ length: 22 }, (_, i) => an(0.03 + i * 0.043, -0.8)), 6 * KK, KD.blau.g, { ref: r, a: 0.3, e: 0.3 });
    // Schwanzquaste
    const e = sp[N], dd = Math.atan2(sp[N][1] - sp[N - 2][1], sp[N][0] - sp[N - 2][0]);
    for (let i = 0; i < 5; i++) { const a = dd + (i - 2) * 0.35, l = 440 - Math.abs(i - 2) * 50; T.form([kurve([e, [e[0] + Math.cos(a - 0.2) * l * 0.6, e[1] + Math.sin(a - 0.2) * l * 0.6], [e[0] + Math.cos(a) * l, e[1] + Math.sin(a) * l], [e[0] + Math.cos(a + 0.2) * l * 0.5, e[1] + Math.sin(a + 0.2) * l * 0.5]])], KD.weiss, { kontur: 4.6 * KK, d: 9, schraff: false }); }
    // Kopf (in Kopf-Koordinaten u nach vorn, v nach oben; HS-fach vergrößert)
    const hp = sp[0], hw = Z.kurve ? r0 : 0.05 - Z.maul * 0.04, K = ([u, v]) => { const q = rot([(u - 40) * HS, (v - 30) * HS * sg], hw); return [hp[0] + q[0], hp[1] + q[1]]; };
    const el = (c, rx, ry) => ellipse(c[0], c[1], rx * HS, ry * HS, hw);
    // Hörner (hinter dem Kopf)
    for (const [b, c1, sp2, w] of [[[150, 230], [30, 500], [-320, 600], 70], [[250, 240], [170, 530], [-110, 700], 58]]) {
      const hrn = rohr([K(b), K(c1), K(sp2)], [[0, w * HS], [0.5, w * HS * 0.62], [1, 12]], 20, 0.5), rh = T.form(hrn.polys, KD.horn, { d: 14, kontur: 6 * KK, schraff: false });
      for (const t of [0.2, 0.4, 0.6, 0.78]) T.linie([hrn.an(t, -1), hrn.an(t, 1)], 2.4 * KK, KD.horn.l, { ref: rh, a: 0.4, e: 0.4 });
      T.form([[hrn.an(0.38, 0.5 * sg), hrn.an(0.6, 2.7 * sg), hrn.an(0.52, 0.5 * sg)]], KD.horn, { kontur: 4 * KK, d: 6, schraff: false });
    }
    const kie = [[60, 20], [260, -30], [480, -52], [660, -12], [740, 34], [690, 44], [560, -14], [300, 6]], ang = -Z.maul * 0.55, KJ = ([u, v]) => { const q = rot([u - 60, v - 10], ang); return K([q[0] + 60, q[1] + 10]); };
    // Bart unter dem Kinn
    for (let i = 0; i < 5; i++) { const a = [440 - i * 70, -40], b = [370 - i * 120 + Math.sin(Z.phase + i) * 30, -250 - i * 28], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; T.form([kurve([a, [m[0] - 50, m[1]], b, [m[0] + 34, m[1] - 20]].map(K))], KD.weiss, { kontur: 5 * KK, d: 10, schraff: false }); }
    const jaw = T.form([kurve(kie.map(KJ))], KD.blau, { d: 22, kontur: 7 * KK });
    T.clip(jaw, kurve([[100, 24], [260, -14], [480, -30], [660, 0], [700, 30]].map(KJ)), KD.bauch.h);
    if (Z.maul > 0.03) { const ob = [[80, 6], [260, 16], [480, 24], [700, 40]].map(K), un = [[70, 28], [260, -14], [480, -26], [690, 34]].map(KJ).reverse(); const mi = T.flaeche([kurve([...ob, ...un])], { farbe: 0x7a1c2c, kontur: 0 }); T.clip(mi, kurve([[200, -6], [420, -12], [520, 8], [300, 14]].map(KJ)), 0xd8607a); }
    for (let i = 0; i < 6; i++) { const u = 300 + i * 70, v = -22 + (i % 2) * 4; T.form([[[u - 16, v], [u + 2, v + 52 + (i === 5 ? 18 : 0)], [u + 16, v]].map(KJ)], KD.krall, { kontur: 3.4 * KK, d: 5, schraff: false }); }
    const up = [[-110, 140], [20, 226], [220, 254], [420, 214], [560, 236], [660, 270], [740, 252], [770, 190], [740, 120], [640, 74], [460, 46], [260, 26], [60, 8], [-120, 50]];
    const kopf = T.form([kurve(up.map(K))], KD.blau, { d: 30, kontur: 8 * KK });
    T.clip(kopf, kurve([[100, 22], [260, 26], [460, 48], [640, 76], [730, 120], [680, 60], [460, 26], [260, 8]].map(K)), KD.bauch.h);
    for (let i = 0; i < 7; i++) { const u = 300 + i * 56, v = 42 + i * 4; T.form([[[u - 14, v], [u + 4, v - 46 - (i % 2) * 10 - (i === 6 ? 16 : 0)], [u + 16, v]].map(K)], KD.krall, { kontur: 3.4 * KK, d: 5, schraff: false }); }
    schuppen(T, kopf, (t, q) => K([20 + t * 420, 140 + q * 60]), 0, 1, KD.blau.l, { dt: 0.09, w: 2.2 * KK, q: 0.8 }); T.linie([[40, 220], [240, 244], [420, 206], [600, 234]].map(K), 7 * KK, KD.blau.g, { ref: kopf, a: 0.3, e: 0.2 });
    // Mähne am Hinterkopf (über dem Halsansatz)
    for (let i = 0; i < 5; i++) T.form([kurve([[-60 + i * 30, 150 + i * 14], [-330 - i * 20, 250 + i * 60 + Math.sin(Z.phase + i) * 20], [-40 + i * 34, 90 + i * 20]].map(K))], KD.weiss, { kontur: 4.6 * KK, d: 9, schraff: false });
    const ea = K([300, 154]); T.form([kurve([[150, 190], [300, 236], [440, 206], [450, 150], [330, 124]].map(K))], KD.blau, { d: 9, kontur: 5 * KK, schraff: false });
    T.flaeche([el(ea, 54, 48)], { farbe: 0xf2d24a, kontur: 5 * KK }); T.flaeche([el(K([306, 154]), 17, 38)], { farbe: TINTE, kontur: 0 }); T.flaeche([el(K([288, 174]), 9, 8)], { farbe: 0xffffff, kontur: 0 });
    T.linie([[216, 232], [310, 206], [392, 164]].map(K), 17 * HS, TINTE, { a: 0.4, e: 0.9 });
    T.flaeche([el(K([700, 210]), 24, 15)], { farbe: KD.blau.l, kontur: 0 });
    for (const [u, v, dx, dy] of [[730, 120, 400, -130], [700, 90, 360, -300]]) T.linie([[u, v], [u + dx * 0.4, v + dy * 0.1 + 30 * Math.sin(Z.phase)], [u + dx * 0.8, v + dy * 0.7], [u + dx, v + dy]].map(K), 22, KD.weiss.h, { a: 1, e: 0.15 });
    for (const [u, v, dx, dy] of [[730, 120, 400, -130], [700, 90, 360, -300]]) T.linie([[u, v], [u + dx * 0.4, v + dy * 0.1 + 30 * Math.sin(Z.phase)], [u + dx * 0.8, v + dy * 0.7], [u + dx, v + dy]].map(([a, b]) => K([a + 3, b - 5])), 6, KD.weiss.s, { a: 1, e: 0.15 });
    fig.pt = { kopf: { p: K([300, 100]), a: hw }, schwanz: { p: sp[N], a: dd }, mitte: { p: sp[Math.floor(N / 2)], a: 0 }, hals: { p: sp[3], a: 0 }, maul: { p: K([720, 60]), a: hw } };
  });
  /** Springseil: Kurve als Bogen zwischen zwei Händen a, b (Figur-Koordinaten); durchhang >0 hängt durch, schwung (−1..1) wölbt nach oben/unten; Kopf und Schwanz sind die Enden. */
  fig.seil = (a, b, { durchhang = 600, phase = 0, schwung = 0, n = 24, ueberstand = 700 } = {}) => {
    const pts = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l];
    for (let i = 0; i <= n; i++) {
      const t = i / n, k = -1 + 2 * t, x = a[0] + dx * t, y = a[1] + dy * t - durchhang * (1 - k * k) * (schwung >= 0 ? 1 : -1) * Math.abs(schwung || 1) + Math.sin(t * Math.PI * 3 + phase) * 60 * (1 - Math.abs(schwung || 0) * 0.5) * Math.sin(t * Math.PI);
      pts.push([x, y]);
    }
    pts.unshift([a[0] - u[0] * ueberstand, a[1] - u[1] * ueberstand]); pts.push([b[0] + u[0] * ueberstand, b[1] + u[1] * ueberstand]);
    Z.kurve = pts; return fig;
  };
  return fig;
}

// =====================================================================================================================================
//  VIERBEINER (Krokodil, Tiger, Bär) – gemeinsamer Aufbau, Blick nach rechts
// =====================================================================================================================================
const ik2 = (a, z, l1, l2, dir) => {
  const dx = z[0] - a[0], dy = z[1] - a[1], d = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), base = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), a1 = base + dir * c;
  return [a[0] + Math.cos(a1) * l1, a[1] + Math.sin(a1) * l1];
};
/** Beinbahn: Fußziel für Phase p (0..2π): Schrittweite sw, Hubhöhe hh */
const fussZiel = (x0, ph, sw, hh) => [x0 + Math.cos(ph) * sw, Math.max(0, Math.sin(ph)) * hh];

function vierbeiner(stil, name, o, Z, S) {
  return huelle(stil, name, o, Z, (T, Z, fig) => {
    const ph = Z.gehen, sw = S.schritt * Z.schritt, hh = S.hub * Z.schritt, bob = Math.abs(Math.sin(ph)) * S.wippe * Z.schritt;
    const G = S.grund, hip = [S.hx, G + S.hy + bob], sho = [S.sx, G + S.sy + bob];
    const beinPaar = (nah) => {
      for (const [base, rest, off, vorn] of [[sho, S.sx + 10, 0, true], [hip, S.hx - 10, Math.PI, false]]) {
        const p = ph + off + (nah ? Math.PI : 0), z = fussZiel(rest, p, sw, hh), L1 = vorn ? S.vo1 : S.hi1, L2 = vorn ? S.vo2 : S.hi2, k = ik2(base, [z[0], G + z[1] + S.pfote], L1, L2, vorn ? -1 : 1);
        const fb = [z[0], G + z[1] + S.pfote], col = nah ? S.farbe : S.fernFarbe;
        const rh = rohr([base, k, fb], [[0, vorn ? S.bw1 : S.bw1 * 1.1], [0.5, S.bw2], [1, S.bw3]], 14, 0.3), rr = T.form(rh.polys, col, { d: 10, kontur: 7 });
        if (S.fell) S.fell(T, rr, rh, nah);
        const pf = T.form([kurve([[fb[0] - S.pw * 0.6, fb[1] + 20], [fb[0] + S.pw, fb[1] + 14], [fb[0] + S.pw * 1.25, fb[1] - S.pfote], [fb[0] - S.pw * 0.8, fb[1] - S.pfote]])], col, { d: 6, kontur: 6, schraff: false });
        for (let i = 0; i < 4; i++) { const cx = fb[0] + S.pw * 0.35 + i * S.pw * 0.26 - S.pw * 0.2; T.form([kurve([[cx - 6, fb[1] - S.pfote + 4], [cx + 4, fb[1] - S.pfote - 22], [cx + 8, fb[1] - S.pfote + 4]])], satz(0xf0ecd8, { s: 0xa8a488, l: 0x504c38 }), { kontur: 3.4, d: 2, schraff: false }); }
        void pf;
      }
    };
    // Schwanz hinten
    const tp = [[S.hx - S.rump + 30, G + S.hy + 40 + bob], [S.hx - S.rump - S.tl * 0.4, G + S.hy + S.tho + Math.sin(Z.schwanz) * 40], [S.hx - S.rump - S.tl * 0.75, G + S.hy + S.tho * 0.7 + Math.sin(Z.schwanz + 0.8) * 110], [S.hx - S.rump - S.tl, G + S.hy + S.tho * 0.5 + Math.sin(Z.schwanz + 1.4) * 170]];
    const sch = rohr(tp, S.tw, 20, 0.5), sr = T.form(sch.polys, S.farbe, { d: 14, kontur: 7 }); if (S.schwanzFell) S.schwanzFell(T, sr, sch);
    beinPaar(false);
    // Rumpf: Hüfte → Mitte → Schulter → Halsansatz
    const rp = [[S.hx - S.rump, G + S.hy + 20 + bob], hip, mixp(hip, sho, 0.5).map((v, i) => v + (i ? S.rueckenSack : 0)), sho, [S.sx + S.hals * 0.5, G + S.sy + S.nacken + bob]];
    const rump = rohr(rp, S.rw, 36, 0.5), rr = T.form(rump.polys, S.farbe, { d: 22, kontur: 8 });
    const ba = []; for (let t = 0.06; t <= 0.96; t += 0.04) ba.push(rump.an(t, 0.55)); const ba2 = []; for (let t = 0.96; t >= 0.06; t -= 0.04) ba2.push(rump.an(t, 1.1));
    if (S.bauch) T.clip(rr, [...ba, ...ba2], S.bauch);
    if (S.fellRumpf) S.fellRumpf(T, rr, rump);
    beinPaar(true);
    // Hals und Kopf
    const hb = [S.sx + S.hals * 0.5, G + S.sy + S.nacken + bob], hk = [S.sx + S.hals + 60, G + S.sy + S.nacken + S.kopfH + bob + Math.sin(Z.kopf) * 40];
    const hr = rohr([[S.sx - 40, G + S.sy + S.nacken * 0.6 + bob], hb, hk], S.hw, 16, 0.4), hrr = T.form(hr.polys, S.farbe, { d: 16, kontur: 7 }); if (S.fellHals) S.fellHals(T, hrr, hr);
    const KA = Z.kopf * 0.5 + S.kopfWinkel, K = ([u, v]) => { const q = rot([u, v], KA); return [hk[0] + q[0], hk[1] + q[1]]; };
    S.kopf(T, Z, K, fig);
    fig.pt = { kopf: { p: hk, a: KA }, schulter: { p: sho, a: 0 }, huefte: { p: hip, a: 0 }, schwanz: { p: tp[3], a: 0 } };
  });
}

// ---------- Krokodil ----------
const KRO = { haut: satz(0x5c7a44, { s: 0x2e4228, r: 0x4a6636, l: 0x16240e, g: 0x9ab87a }), fern: satz(0x4a6636, { s: 0x24351e, l: 0x12200c }), bauch: 0xc8c48a };
export function erstelleKrokodil(stil, o = {}) {
  const Z = { gehen: 0, schritt: 0.4, maul: 0.3, schwanz: 0, kopf: 0 };
  const S = { grund: 0, hx: 700, hy: 190, sx: 2300, sy: 190, rump: 350, schritt: 190, hub: 80, wippe: 6, pfote: 26, pw: 120, vo1: 210, vo2: 190, hi1: 220, hi2: 190, bw1: 70, bw2: 54, bw3: 40, farbe: KRO.haut, fernFarbe: KRO.fern, bauch: KRO.bauch, rueckenSack: -10, hals: 260, nacken: 90, kopfH: 20, kopfWinkel: -0.02,
    rw: [[0, 90], [0.2, 128], [0.55, 130], [0.85, 116], [1, 100]], hw: [[0, 100], [0.5, 96], [1, 92]], tl: 1850, tho: 10, tw: [[0, 100], [0.4, 70], [0.8, 34], [1, 5]],
    fellRumpf(T, r, rh) { for (let t = 0.08; t < 0.95; t += 0.065) for (const q of [-0.85, -0.45, -0.05]) T.form([[rh.an(t, q - 0.18), rh.an(t + 0.03, q - 0.28), rh.an(t + 0.05, q - 0.18), rh.an(t + 0.03, q - 0.04)]], satz(0x4a6636), { kontur: 3.4, d: 3, schraff: false }); },
    schwanzFell(T, r, rh) { for (let t = 0.04; t < 0.9; t += 0.07) { const a = rh.an(t, -1), b = rh.an(t + 0.04, -1), n = rh.an(t + 0.02, -1.8 + t * 0.9); T.form([kurve([a, n, b])], KRO.fern, { kontur: 4, d: 3, schraff: false }); } },
    fell(T, r, rh) { for (const t of [0.3, 0.55, 0.8]) T.linie([rh.an(t, -0.8), rh.an(t, 0.8)], 2.4, KRO.haut.l, { ref: r, a: 0.4, e: 0.4 }); },
    kopf(T, Z, K) {
      const kie = [[0, -10], [300, -40], [640, -60], [900, -48], [960, -26], [930, 4], [640, -22], [300, 10]], ang = -Z.maul * 0.6, KJ = ([u, v]) => { const q = rot([u, v + 10], ang); return K([q[0], q[1] - 10]); };
      const jaw = T.form([kurve(kie.map(KJ))], KRO.haut, { d: 12, kontur: 7 }); T.clip(jaw, kurve([[60, -2], [400, -30], [880, -34], [920, -22], [700, -16], [300, 0]].map(KJ)), KRO.bauch);
      if (Z.maul > 0.04) { const ob = [[40, 14], [400, 12], [900, 6]].map(K), un = [[0, -2], [300, 10], [640, -22], [930, 4]].map(KJ).reverse(); const mi = T.flaeche([kurve([...ob, ...un])], { farbe: 0x8a2a34, kontur: 0 }); T.clip(mi, kurve([[200, -12], [520, -20], [620, -8], [300, 2]].map(KJ)), 0xd8708a); }
      for (let i = 0; i < 9; i++) { const u = 330 + i * 70, a = KJ([u, -24 + (i % 2) * 10]); T.form([[[a[0] - 10, a[1]], [a[0] + (i % 2) * 6, a[1] + 40 + (i % 3) * 6], [a[0] + 12, a[1]]]], satz(0xf4f0e4, { s: 0xb4b0a0, l: 0x6a6658 }), { kontur: 3.6, d: 3, schraff: false }); }
      const up = [[-40, 120], [100, 150], [300, 130], [520, 98], [760, 90], [940, 70], [980, 30], [930, 8], [640, 20], [300, 24], [0, 10], [-60, 50]];
      const k = T.form([kurve(up.map(K))], KRO.haut, { d: 14, kontur: 8 }); T.clip(k, kurve([[40, 30], [300, 28], [640, 22], [930, 8], [900, 36], [640, 40], [300, 44]].map(K)), KRO.bauch);
      for (let i = 0; i < 10; i++) { const u = 330 + i * 62, a = K([u, 26]); T.form([[[a[0] - 11, a[1]], [a[0] + 4, a[1] - 38 - (i % 2) * 8], [a[0] + 12, a[1]]]], satz(0xf4f0e4, { s: 0xb4b0a0, l: 0x6a6658 }), { kontur: 3.6, d: 3, schraff: false }); }
      for (const [u, v] of [[380, 110], [530, 100], [700, 88], [240, 130]]) T.flaeche([ellipse(...K([u, v]), 22, 14)], { farbe: KRO.fern.h, kontur: 3 });
      const e = K([260, 138]); T.form([kurve([[170, 150], [260, 192], [350, 160], [320, 128], [210, 124]].map(K))], KRO.haut, { d: 4, kontur: 5, schraff: false });
      T.flaeche([ellipse(e[0], e[1], 30, 26)], { farbe: 0xf0d24a, kontur: 4 }); T.flaeche([ellipse(e[0] + 2, e[1], 9, 24)], { farbe: TINTE, kontur: 0 }); T.flaeche([ellipse(e[0] - 8, e[1] + 10, 6, 5)], { farbe: 0xffffff, kontur: 0 });
      T.linie([[e[0] - 50, e[1] + 34], [e[0] + 10, e[1] + 22], [e[0] + 60, e[1] + 2]], 9, TINTE, { a: 0.4, e: 0.9 });
      const n = K([950, 62]); T.flaeche([ellipse(n[0], n[1], 14, 9)], { farbe: KRO.haut.l, kontur: 0 });
    },
  };
  return vierbeiner(stil, 'krokodil', o, Z, S);
}

// =====================================================================================================================================
//  RAUBTIERE (Tiger, Bär) – echter Körperbau: Rumpf als eigene Silhouette im Rumpf-Rahmen B([längs, quer]) (Ursprung Hüftgelenk, Achse zur Schulter),
//  Keule und Schulter verschmelzen mit dem Rumpf (eine Form), Beine mit 3 Gliedern (vorn: Ellbogen nach hinten, Handgelenk; hinten: Knie nach vorn, Sprunggelenk nach hinten),
//  Pranken mit Krallen, Gang in Viertakt (Standphase 62 %, Füße bleiben am Boden). Bär: zustand.aufrichten 0..1 dreht die Rumpfachse auf die Hinterbeine.
// =====================================================================================================================================
const pl = (a, b) => [a[0] + b[0], a[1] + b[1]];
/** Zotteliger Umriss: Polygon gleichmäßig abtasten und in Sägezähnen nach außen versetzen (unten/hinten stärker). */
function zottel(poly, step, amp) {
  if (!amp) return poly;
  const n = poly.length, out = []; let A = 0; for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const sg = A > 0 ? 1 : -1; let rest = 0, k = 0;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue;
    const nx = (b[1] - a[1]) / l * sg, ny = -(b[0] - a[0]) / l * sg, m = 0.55 + 0.45 * Math.max(0, -ny);
    let d = rest; while (d < l) { const t = d / l, z = (k % 3 === 0 ? amp : k % 3 === 1 ? amp * 0.3 : 0) * m; out.push([a[0] + (b[0] - a[0]) * t + nx * z - 0.25 * z, a[1] + (b[1] - a[1]) * t + ny * z - 0.2 * z]); d += step; k++; } rest = d - l;
  }
  return out;
}
/** Teilflächen innerhalb einer Form neu decken (Schattenrand rechts unten). */
const decke = (T, ref, polys, f, d = 12) => { for (const p of polys) T._poly(p, f.s, { ref }); for (const p of polys) T._poly(p.map(([x, y]) => [x - 0.8 * d, y + 0.6 * d]), f.h, { ref }); };
const kante = (T, r, q, t0, t1, w = 8) => T.linie(Array.from({ length: 9 }, (_, i) => r.an(t0 + (t1 - t0) * i / 8, q)), w, TINTE, { a: 0.03, e: 0.85, n: 3 });
const pranke = (F, fa, w, h) => kurve([[-0.5, 0, 1], [-0.64, 0.45], [-0.45, 0.96], [0.3, 1.0], [0.9, 0.72], [1.14, 0.3], [1.06, 0, 1]].map(([x, y, e]) => { const q = pl(F, rot([x * w, y * h], fa)); return e ? [...q, 1] : q; }));
const KRALLE = satz(0xf0ecd8, { s: 0xa8a488, l: 0x504c38 });

function raubtier(stil, name, o, Z, S) {
  return huelle(stil, name, o, Z, (T, Z, fig) => {
    const au = S.auf ? Math.max(0, Math.min(1, Z.aufrichten || 0)) : 0, A = au * au * (3 - 2 * au), g = Z.schritt * (1 - A), ph = Z.gehen, bob = Math.sin(ph * 2) * S.wippe * g;
    const Hj = [S.hip[0] + (S.auf ? S.auf.hip[0] : 0) * A, S.hip[1] + (S.auf ? S.auf.hip[1] : 0) * A + bob];
    const th = S.achse + ((S.auf ? S.auf.winkel : S.achse) - S.achse) * A + Math.sin(ph * 2 + 1) * 0.012 * g;
    const B = ([al, pe]) => [Hj[0] + Math.cos(th) * al - Math.sin(th) * pe, Hj[1] + Math.sin(th) * al + Math.cos(th) * pe];
    const fuss = (x0, p) => {
      const c = ((p / (2 * Math.PI)) % 1 + 1) % 1; if (c < 0.62) return [x0 + S.schritt * g * (1 - 2 * c / 0.62), 0, 0];
      const u = (c - 0.62) / 0.38, e = u * u * (3 - 2 * u); return [x0 + S.schritt * g * (-1 + 2 * e), Math.sin(Math.PI * u) * S.hub * g, -Math.sin(Math.PI * u) * S.knick * g];
    };
    const zu = (a, b, l) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx / d * l, a[1] + dy / d * l]; };
    const hinten = (nah) => {
      const v = nah ? [0, 0] : S.fern, [fx, fy, fa] = fuss(S.hx0 + v[0] + (S.auf ? S.auf.fuss : 0) * A, ph + (nah ? 0 : Math.PI)), F = [fx, fy], hj = pl(Hj, v);
      const K2 = pl(F, rot(S.mt, fa)), kn = ik2(hj, K2, S.hi1, S.hi2, 1), K3 = zu(kn, K2, S.hi2);
      return { ob: rohr([pl(B(S.keule), v), kn], S.ow, 12, 0.3), un: rohr([kn, K3], S.uw, 10, 0.3), fu: rohr([K3, pl(F, rot([0, S.phh * 0.55], fa))], S.fw, 8, 0.3), F, fa };
    };
    const vorn = (nah) => {
      const v = nah ? [0, 0] : S.fern, sp = pl(B(S.sp), v), [fx, fy, fa0] = fuss(S.vx0 + v[0], ph + (nah ? -Math.PI / 2 : Math.PI / 2));
      const F = S.auf ? mixp([fx, fy], pl(sp, S.auf.pfote[nah ? 0 : 1]), A) : [fx, fy], fa = fa0 * (1 - A) + (S.auf ? S.auf.knick : 0) * A;
      const W = pl(F, rot(S.mc, fa)), el = ik2(sp, W, S.vo1, S.vo2, -1), W3 = zu(el, W, S.vo2);
      return { ob: rohr([pl(B(S.wi), v), sp, el], S.sw, 14, 0.5), un: rohr([el, W3], S.aw, 10, 0.3), fu: rohr([W3, pl(F, rot([0, S.phh * 0.55], fa))], S.mw, 8, 0.3), F, fa };
    };
    const zz = (p, f = 1) => zottel(p, 24, (S.zottel || 0) * f);
    const teile = (b) => [zz(b.ob.polys[0]), zz(b.un.polys[0], 0.8), b.fu.polys[0], pranke(b.F, b.fa, S.pw, S.phh)];
    const krallen = (b) => { for (let i = 0; i < 4; i++) { const bx = S.pw * (0.42 + 0.2 * i), by = S.phh * 0.3, M = (q) => pl(b.F, rot(q, b.fa)); T.form([kurve([M([bx - 10, by + 14]), M([bx + S.kralle, 3]), M([bx + 15, by - 12])])], KRALLE, { kontur: 4, d: 3, schraff: false }); } };
    // ferne Beine
    for (const b of [hinten(false), vorn(false)]) { T.form(teile(b), S.fernFarbe, { kontur: 8, d: 12 }); krallen(b); }
    const schwanz = S.schwanz(T, B, Z);
    // Rumpf + Hals + nahe Beine als EINE Form
    const hkR = S.auf ? mixp(S.kopfP, S.auf.kopfP, A) : S.kopfP, hk = pl(B(hkR), [0, Math.sin(Z.kopf) * 40]);
    const hals = rohr([B(S.halsP), hk], S.hw, 12, 0.3), nah = { hi: hinten(true), vo: vorn(true) };
    const R = T.form([zz(kurve(S.umriss.map(B))), zz(hals.polys[0], 0.7), ...teile(nah.hi), ...teile(nah.vo)], S.farbe, { kontur: 9, d: 22 });
    if (S.muster) S.muster(T, R, B, hals, nah, A);
    kante(T, nah.hi.ob, 1, 0.22, 1, 8); kante(T, nah.hi.ob, -1, 0.6, 1, 6); kante(T, nah.vo.ob, -1, 0.42, 1, 8); kante(T, nah.vo.ob, 1, 0.45, 1, 6);
    if (A > 0.3) for (const q of [-1, 1]) { kante(T, nah.vo.un, q, 0, 1, 7); }
    for (const b of [nah.hi, nah.vo]) { krallen(b); for (const i of [0, 1, 2]) { const M = (q) => pl(b.F, rot(q, b.fa)), x = S.pw * (0.5 + 0.2 * i); T.linie([M([x, S.phh * 0.62]), M([x + 8, S.phh * 0.3])], 4, S.farbe.l, { ref: R, a: 0.3, e: 0.6 }); } }
    // Kopf
    const KA = Z.kopf * 0.5 + S.kopfWinkel + (S.auf ? S.auf.kopfW : 0) * A, K = ([u, v]) => pl(hk, rot([u * S.ks, v * S.ks], KA));
    S.kopf(T, Z, K, S.ks);
    fig.pt = { kopf: { p: hk, a: KA }, schulter: { p: B(S.sp), a: th }, huefte: { p: Hj, a: th }, schwanz: { p: schwanz, a: 0 }, maul: { p: K(S.maulP), a: KA } };
  });
}

// ---------- Tiger ----------
const TI = { fell: satz(0xe07a22, { s: 0x9a4812, r: 0xc2661a, l: 0x4a2008, g: 0xffb868 }), fern: satz(0xb85c18, { s: 0x7a3a10, r: 0x9a4c14, l: 0x3a1806 }), weiss: 0xf6efe0, ws: satz(0xf6efe0, { s: 0xb8ac94, r: 0xd8ccb4, l: 0x5a5040, g: 0xffffff }), schwarz: 0x1a1018 };
export function erstelleTiger(stil, o = {}) {
  const Z = { gehen: 0, schritt: 0.5, maul: 0.3, schwanz: 0, kopf: 0 };
  const S = { hip: [620, 760], achse: 0.04, sp: [1060, -140], wi: [970, 55], keule: [20, -40], hx0: 650, vx0: 1650, mt: [-90, 290], mc: [-15, 160], hi1: 330, hi2: 350, vo1: 280, vo2: 310, schritt: 200, hub: 120, knick: 0.9, wippe: 10,
    fern: [70, 0], pw: 122, phh: 90, kralle: 36, farbe: TI.fell, fernFarbe: TI.fern, ks: 1.3, kopfWinkel: -0.1, halsP: [1030, 10], kopfP: [1345, 135], maulP: [640, 20],
    ow: [[0, 190], [0.55, 176], [1, 102]], uw: [[0, 102], [0.5, 84], [1, 60]], fw: [[0, 60], [1, 64]], sw: [[0, 112], [0.45, 172], [1, 114]], aw: [[0, 114], [0.5, 96], [1, 72]], mw: [[0, 72], [1, 74]], hw: [[0, 215], [1, 170]],
    umriss: [[-235, -60], [-215, 70], [-90, 150], [150, 168], [450, 112], [750, 132], [960, 212], [1130, 176], [1230, 40], [1245, -130], [1150, -345], [950, -405], [650, -350], [380, -280], [150, -228], [-60, -238], [-200, -180]],
    schwanz(T, B, Z) {
      const b = B([-215, 20]), w = Z.schwanz, pts = [b, pl(b, [-230, -120]), pl(b, [-390, -430 + Math.sin(w) * 30]), pl(b, [-560, -620 + Math.sin(w + 0.8) * 70]), pl(b, [-800, -600 + Math.sin(w + 1.4) * 140]), pl(b, [-930, -430 + Math.sin(w + 1.9) * 190])];
      const sch = rohr(pts, [[0, 62], [0.5, 46], [1, 42]], 24, 0.5), r = T.form(sch.polys, TI.fell, { kontur: 8, d: 12 });
      for (let t = 0.14; t < 0.86; t += 0.105) T.clip(r, [sch.an(t, -1.3), sch.an(t + 0.04, -1.3), sch.an(t + 0.03, 1.3), sch.an(t + 0.012, 1.3)], TI.schwarz);
      T.clip(r, [sch.an(0.9, -1.4), sch.an(0.99, -1.6), sch.an(0.99, 1.6), sch.an(0.9, 1.4)], TI.schwarz); return pts[5];
    },
    muster(T, R, B, hals, nah) {
      const E = (p) => p.map(([x, y, e]) => (e ? [...B([x, y]), 1] : B([x, y])));
      T.clip(R, kurve(E([[-70, -200], [200, -182], [450, -238], [700, -305], [950, -350], [1150, -288], [1250, -130], [1330, -60], [1400, -420], [600, -600], [-150, -430]])), TI.weiss);
      T.clip(R, [hals.an(0, -0.3), hals.an(0.5, -0.36), hals.an(1, -0.3), hals.an(1, -1.3), hals.an(0, -1.3)], TI.weiss);
      const keil = (al, w, len, lean, y0 = 340, s = -1) => T.clip(R, kurve(E([[al - w, y0, 1], [al + w, y0, 1], [al + w * 0.5 + lean * 0.4, y0 + s * len * 0.5], [al + lean, y0 + s * len, 1], [al - w * 0.6 + lean * 0.4, y0 + s * len * 0.5]])), TI.schwarz);
      [[250, 30, 400, 40], [365, 24, 330, -30], [475, 30, 420, 30], [590, 24, 340, -24], [700, 30, 400, 36], [810, 24, 330, -20]].forEach(([a, w, l, le]) => keil(a, w, l, le));
      [[310, 20, 330, -30], [530, 22, 360, 30], [760, 22, 400, -24]].forEach(([a, w, l, le]) => keil(a, w, l, le, -500, 1));
      for (const t of [0.3, 0.62]) T.clip(R, kurve([[...hals.an(t - 0.07, 1.15), 1], [...hals.an(t + 0.07, 1.15), 1], [...hals.an(t + 0.06, -0.1), 1]]), TI.schwarz);
      const alle = [nah.hi, nah.vo].flatMap((b) => [b.ob.polys[0], b.un.polys[0], b.fu.polys[0], pranke(b.F, b.fa, 122, 90)]); decke(T, R, alle, TI.fell, 12);
      const quer = (r, t, q0, q1, dt = 0.05) => T.clip(R, kurve([[...r.an(t - dt, q0), 1], [...r.an(t + dt, q0), 1], [...r.an(t + dt * 0.8, q1), 1]]), TI.schwarz);
      for (const [t, s] of [[0.3, -1], [0.46, 1], [0.62, -1], [0.78, 1]]) quer(nah.hi.ob, t, s * 1.02, -s * 0.2);
      for (const [t, s] of [[0.2, -1], [0.5, 1], [0.78, -1]]) quer(nah.hi.un, t, s * 1.05, -s * 0.5, 0.07);
      for (const [t, s] of [[0.36, 1], [0.52, -1], [0.68, 1], [0.84, -1]]) quer(nah.vo.ob, t, s * 1.02, -s * 0.15, 0.04);
      for (const [t, s] of [[0.2, 1], [0.5, -1], [0.8, 1]]) quer(nah.vo.un, t, s * 1.05, -s * 0.5, 0.07);
    },
    kopf(T, Z, K, ks) {
      const ang = -Z.maul * 0.62, KJ = ([u, v]) => { const q = rot([u - 210, v - 20], ang); return K([q[0] + 210, q[1] + 20]); }, el = (c, rx, ry) => ellipse(c[0], c[1], rx * ks, ry * ks);
      const zahn = (M, u, v, h, w = 15) => T.form([[[u - w, v], [u + 3, v + h], [u + w, v]].map(M)], satz(0xf8f4ea, { s: 0xb8b4a4, l: 0x5a5648 }), { kontur: 4, d: 3, schraff: false });
      for (const [du, f] of [[80, TI.fern], [0, TI.fell]]) { const oh = T.form([kurve([[40 + du, 250], [78 + du, 372], [150 + du, 386], [206 + du, 268]].map(K))], f, { d: 6, kontur: 7, schraff: false }); if (!du) { T.clip(oh, kurve([[80, 285], [100, 352], [146, 362], [180, 288]].map(K)), 0x2a1410); T.clip(oh, el(K([126, 326]), 16, 20), TI.weiss); } }
      const jaw = T.form([kurve([[190, 40], [300, -70], [470, -104], [600, -84], [642, -30], [600, 0], [470, -10], [320, 10]].map(KJ))], TI.fell, { d: 10, kontur: 8 });
      T.clip(jaw, kurve([[330, -84], [470, -110], [610, -90], [650, -30], [600, 4], [470, -8], [345, -20]].map(KJ)), TI.weiss);
      if (Z.maul > 0.04) { const ob = [[230, 30], [420, 24], [640, 40]].map(K), un = [[230, 30], [330, 8], [470, -10], [600, 0]].map(KJ).reverse(); const mi = T.flaeche([kurve([...ob, ...un])], { farbe: 0x7a1c28, kontur: 0 }); T.clip(mi, kurve([[300, -4], [450, -18], [545, -6], [400, 6]].map(KJ)), 0xd8708a); }
      zahn(KJ, 585, -6, 66); zahn(KJ, 520, -10, 30, 11); zahn(KJ, 470, -10, 26, 11);
      zahn(K, 612, 44, -92, 17); zahn(K, 548, 36, -40, 12); zahn(K, 494, 32, -32, 12); zahn(K, 440, 30, -28, 12);
      const kopf = T.form([kurve([[-70, 40], [-40, 200], [60, 300], [200, 332], [340, 304], [450, 254], [560, 218], [650, 192], [692, 140], [682, 70], [640, 36], [480, 26], [330, 30], [230, 24], [120, -30], [-20, -30]].map(K))], TI.fell, { d: 16, kontur: 9 });
      T.clip(kopf, kurve([[455, 150], [600, 176], [692, 140], [682, 70], [640, 36], [480, 26], [390, 60]].map(K)), TI.weiss);
      T.clip(kopf, kurve([[360, 262], [430, 276], [500, 240], [430, 246]].map(K)), TI.weiss);
      for (const p of [[[150, 340], [172, 280], [150, 236]], [[245, 332], [268, 276], [250, 230]], [[330, 306], [352, 268], [338, 240]], [[60, 215], [120, 180], [84, 130]], [[-34, 190], [24, 136], [-10, 80]], [[250, 150], [300, 128], [280, 90]]]) T.linie(p.map(K), 17, TI.schwarz, { ref: kopf, a: 0.9, e: 0.1 });
      T.linie([[600, 130], [640, 40]].map(K), 4, TINTE, { ref: kopf, a: 0.6, e: 0.6 }); for (const [u, v] of [[540, 110], [575, 96], [545, 78], [585, 66]]) T.flaeche([el(K([u, v]), 5, 5)], { farbe: TI.schwarz, kontur: 0 });
      // Backenbart
      const bb = T.form([[[262, 104], [222, 14], [190, 50], [136, -66], [104, 6], [26, -84], [22, 14], [-52, -34], [-18, 92], [90, 128]].map(([u, v]) => K([110 + (u - 110) * 0.72, 40 + (v - 40) * 0.72]))], TI.ws, { kontur: 7, d: 8, schraff: false });
      for (const p of [[[168, 84], [146, 40], [124, 4]], [[88, 90], [70, 40], [52, -10]]]) T.linie(p.map(K), 10, TI.schwarz, { ref: bb, a: 0.9, e: 0.1 });
      // Auge mit zorniger Braue
      T.flaeche([kurve([[378, 222], [428, 262], [484, 240], [440, 208]].map(K))], { farbe: 0xf2d24a, kontur: 5 }); T.flaeche([el(K([436, 234]), 8, 20)], { farbe: TINTE, kontur: 0 }); T.flaeche([el(K([422, 244]), 5, 5)], { farbe: 0xffffff, kontur: 0 });
      T.linie([[340, 304], [430, 282], [520, 226]].map(K), 20, TINTE, { a: 0.4, e: 0.9 }); T.linie([[478, 232], [540, 190], [600, 176]].map(K), 7, TINTE, { a: 0.9, e: 0.1 });
      T.form([kurve([[648, 198], [700, 184], [698, 142], [660, 150]].map(K))], satz(0x8a3a3a, { s: 0x4a1a1c, l: 0x2a0a0c }), { kontur: 5, d: 3, schraff: false });
      for (const dv of [44, 10, -28]) T.linie([K([560, 96]), K([690, 96 + dv * 0.6]), K([800, 80 + dv * 1.6])], 4, 0xfaf6ec, { a: 1, e: 0.2 });
    },
  };
  return raubtier(stil, 'tiger', o, Z, S);
}

// ---------- Bär ----------
const BA = { fell: satz(0x6a4a30, { s: 0x3a2616, r: 0x56391f, l: 0x1c1008, g: 0xa8805a }), fern: satz(0x4c321c, { s: 0x2a1a0c, r: 0x3c2614, l: 0x140a04 }), schnauze: 0xb08a64 };
export function erstelleBaer(stil, o = {}) {
  const Z = { gehen: 0, schritt: 0.4, maul: 0.5, schwanz: 0, kopf: 0, aufrichten: 0 };
  const S = { hip: [560, 800], achse: 0.09, sp: [1040, -230], wi: [960, 120], keule: [60, -70], hx0: 700, vx0: 1640, mt: [-190, 100], mc: [-50, 100], hi1: 400, hi2: 400, vo1: 300, vo2: 350, schritt: 130, hub: 90, knick: 0.5, wippe: 14,
    fern: [80, 0], pw: 150, phh: 112, kralle: 56, farbe: BA.fell, fernFarbe: BA.fern, ks: 1.3, kopfWinkel: -0.2, halsP: [1000, 110], kopfP: [1335, 140], maulP: [540, 20], zottel: 22,
    auf: { winkel: 1.36, hip: [140, 70], fuss: 80, pfote: [[560, -150], [470, 40]], knick: -0.6, kopfP: [1420, -40], kopfW: 0.1 },
    ow: [[0, 275], [0.55, 235], [1, 150]], uw: [[0, 150], [0.5, 125], [1, 104]], fw: [[0, 100], [1, 96]], sw: [[0, 190], [0.45, 235], [1, 160]], aw: [[0, 160], [0.5, 136], [1, 112]], mw: [[0, 110], [1, 104]], hw: [[0, 300], [1, 235]],
    umriss: [[-270, -80], [-240, 130], [-60, 255], [330, 250], [680, 268], [920, 362], [1130, 310], [1255, 110], [1270, -150], [1110, -385], [760, -435], [360, -405], [60, -335], [-180, -270]],
    schwanz(T, B) { const c = B([-262, 60]); T.form([zottel(ellipse(c[0], c[1], 74, 60), 22, 16)], BA.fell, { kontur: 8, d: 8 }); return c; },
    muster(T, R, B, hals, nah) {
      const tick = (p, w = 5) => T.linie(p, w, BA.fell.l, { ref: R, a: 0.2, e: 0.2, n: 3 });
      for (let al = -150; al < 1200; al += 118) for (const pe of [170, 40, -110, -260]) { const j = Math.sin(al * 12.9 + pe * 7.3) * 30; tick([B([al + j, pe + 30]), B([al + j + 16, pe - 12]), B([al + j + 44, pe - 26])]); tick([B([al + j + 26, pe + 22]), B([al + j + 40, pe - 6]), B([al + j + 62, pe - 14])], 4); }
      T.linie([[120, 215], [420, 212], [700, 232], [900, 318]].map(B), 9, BA.fell.g, { ref: R, a: 0.2, e: 0.2 });
      for (const r of [nah.hi.ob, nah.vo.ob, nah.hi.un, nah.vo.un]) for (const t of [0.3, 0.55, 0.8]) for (const q of [-0.4, 0.3]) tick([r.an(t - 0.05, q + 0.1), r.an(t, q - 0.1), r.an(t + 0.06, q - 0.25)]);
    },
    kopf(T, Z, K, ks) {
      const ang = -Z.maul * 0.52, KJ = ([u, v]) => { const q = rot([u - 170, v - 20], ang); return K([q[0] + 170, q[1] + 20]); }, el = (c, rx, ry) => ellipse(c[0], c[1], rx * ks, ry * ks);
      const zahn = (M, u, v, h, w = 15) => T.form([[[u - w, v], [u + 3, v + h], [u + w, v]].map(M)], satz(0xf4f0e4, { s: 0xb4b0a0, l: 0x6a6658 }), { kontur: 4, d: 3, schraff: false });
      for (const [bx, by, f] of [[200, 318, BA.fern], [70, 300, BA.fell]]) { const c = K([bx, by]); T.form([ellipse(c[0], c[1], 70 * ks, 66 * ks)], f, { d: 6, kontur: 7, schraff: false }); T.flaeche([el(K([bx + 6, by - 4]), 38, 36)], { farbe: 0x8a5a40, kontur: 0 }); }
      T.form([kurve([[150, 30], [250, -84], [400, -108], [505, -66], [488, 0], [380, -6], [260, 14]].map(KJ))], BA.fell, { d: 10, kontur: 8 });
      if (Z.maul > 0.04) { const ob = [[190, 34], [380, 26], [540, 40]].map(K), un = [[190, 30], [260, 14], [380, -6], [488, 0]].map(KJ).reverse(); const mi = T.flaeche([kurve([...ob, ...un])], { farbe: 0x7a1c28, kontur: 0 }); T.clip(mi, kurve([[250, 0], [380, -18], [450, -8], [330, 8]].map(KJ)), 0xd8708a); }
      zahn(KJ, 478, -4, 60); zahn(KJ, 420, -8, 28, 11); zahn(KJ, 372, -8, 24, 11);
      zahn(K, 522, 44, -82, 17); zahn(K, 462, 34, -36, 12); zahn(K, 412, 30, -30, 12); zahn(K, 364, 30, -26, 12);
      const kopf = T.form([zottel(kurve([[-80, 60], [-50, 220], [60, 312], [220, 322], [340, 274], [420, 218], [520, 192], [572, 152], [578, 90], [540, 40], [400, 24], [260, 30], [160, 10], [40, -44], [-60, -20]].map(K)), 22, 14)], BA.fell, { d: 16, kontur: 9 });
      T.clip(kopf, kurve([[372, 196], [520, 192], [572, 152], [578, 90], [540, 40], [400, 24], [322, 86]].map(K)), BA.schnauze);
      for (const p of [[[400, 214], [430, 196], [470, 196]], [[390, 186], [424, 170], [462, 172]], [[60, 200], [84, 160], [124, 150]], [[150, 250], [176, 214], [214, 204]], [[10, 110], [40, 76], [84, 70]], [[150, 120], [176, 88], [216, 84]]]) T.linie(p.map(K), 5, BA.fell.l, { ref: kopf, a: 0.2, e: 0.2 });
      T.flaeche([el(K([332, 208]), 21, 18)], { farbe: 0x1a0e08, kontur: 4 }); T.flaeche([el(K([326, 214]), 6, 6)], { farbe: 0xffffff, kontur: 0 }); T.flaeche([el(K([338, 206]), 7, 9)], { farbe: 0xc8402a, kontur: 0 });
      T.linie([[262, 284], [340, 262], [416, 210]].map(K), 21, TINTE, { a: 0.4, e: 0.9 });
      T.form([kurve([[528, 200], [588, 186], [596, 136], [548, 128], [524, 160]].map(K))], satz(0x1a1018, { s: 0x08060a, g: 0x6a6670 }), { kontur: 5, d: 4, schraff: false });
      T.linie([K([560, 128]), K([548, 44])], 5, TINTE, { a: 1, e: 1 });
    },
  };
  return raubtier(stil, 'baer', o, Z, S);
}

// =====================================================================================================================================
//  RIESENSCHLANGE
// =====================================================================================================================================
const SC = { haut: satz(0x6a8a3a, { s: 0x34481a, r: 0x58762e, l: 0x182208, g: 0xb8d890 }), bauch: satz(0xe0d49a, { s: 0xa8a068, l: 0x58502a, g: 0xfff4c0 }), fleck: 0x3a2a14 };
export function erstelleRiesenschlange(stil, o = {}) {
  const Z = { welle: 0, maul: 0.3, hoehe: 1, zunge: 0.7 };
  return huelle(stil, 'riesenschlange', o, Z, (T, Z, fig) => {
    const N = 40, sp = [], hh = 1500 * Z.hoehe + 120;
    const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i <= N; i++) { const s = i / N, f = Math.max(0, 1 - s * 3.3), lieg = glatt(0.3, 0.5, s); sp.push([380 - s * 3000 - 420 * f * Math.sin(f * Math.PI) * Z.hoehe + 40 * Math.sin(s * 9 + Z.welle) * lieg, 110 + hh * f ** 2.3 + 40 * (1 + Math.sin(s * 15 + Z.welle)) * lieg * (1 - glatt(0.85, 1, s))]); }
    const rh = rohr(sp, [[0, 100], [0.04, 98], [0.1, 120], [0.4, 170], [0.8, 130], [1, 12]], 70, 0.5), r = T.form(rh.polys, SC.haut, { d: 22, kontur: 8 });
    const s1 = [], s2 = []; for (let t = 0.05; t <= 1; t += 0.02) s1.push(rh.an(t, 0.45)); for (let t = 1; t >= 0.05; t -= 0.02) s2.push(rh.an(t, 1.1));
    T.clip(r, [...s1, ...s2], SC.bauch.h); for (let t = 0.06; t < 0.98; t += 0.022) T.linie([rh.an(t, 0.48), rh.an(t, 1.0)], 3, SC.bauch.l, { ref: r, a: 0.4, e: 0.4 });
    for (let t = 0.1; t < 0.98; t += 0.05) T.form([kurve([rh.an(t, -0.7), rh.an(t + 0.014, -0.25), rh.an(t + 0.034, -0.7), rh.an(t + 0.014, -1.05)])], satz(SC.fleck), { kontur: 0, d: 0, schraff: false });
    schuppen(T, r, rh.an, 0.05, 1, SC.haut.l, { dt: 0.016, w: 2.2, q: 0.9 });
    // Kopf
    const hp = sp[0], hw = Math.atan2(sp[0][1] - sp[3][1], sp[0][0] - sp[3][0]) * 0.0 - 0.18, K = ([u, v]) => { const q = rot([u, v], hw); return [hp[0] + q[0] - 40, hp[1] + q[1] - 10]; };
    const ang = -Z.maul * 0.62, KJ = ([u, v]) => { const q = rot([u - 20, v + 20], ang); return K([q[0] + 20, q[1] - 20]); };
    if (Z.zunge > 0.02) { const m = K([420 + Z.zunge * 20, 20]), len = 200 * Z.zunge; T.linie([m, [m[0] + len * 0.5, m[1] + 4], [m[0] + len, m[1] + 14]], 7, 0xd03a48, { a: 1, e: 0.4 }); T.linie([[m[0] + len, m[1] + 14], [m[0] + len + 50, m[1] + 38]], 5, 0xd03a48, { a: 1, e: 0.1 }); T.linie([[m[0] + len, m[1] + 14], [m[0] + len + 50, m[1] - 8]], 5, 0xd03a48, { a: 1, e: 0.1 }); }
    const jaw = T.form([kurve([[20, -20], [180, -66], [320, -56], [440, -22], [400, 6], [200, 4]].map(KJ))], SC.haut, { d: 8, kontur: 7 }); T.clip(jaw, kurve([[100, -30], [300, -42], [420, -14], [250, -8]].map(KJ)), SC.bauch.h);
    if (Z.maul > 0.04) { const ob = [[20, 14], [250, 10], [420, 2]].map(K), un = [[20, -20], [200, 4], [400, 6]].map(KJ).reverse(); const mi = T.flaeche([kurve([...ob, ...un])], { farbe: 0x8a2a34, kontur: 0 }); void mi; }
    for (const u of [400, 350, 300]) { const a = K([u, 6]); T.form([[[a[0] - 7, a[1]], [a[0] + 2, a[1] - 52], [a[0] + 9, a[1]]]], satz(0xfaf6e8), { kontur: 3.4, d: 2, schraff: false }); }
    const kopf = T.form([kurve([[-80, 80], [40, 150], [200, 150], [340, 110], [440, 60], [450, 10], [300, 8], [140, 4], [20, 14], [-90, 20]].map(K))], SC.haut, { d: 12, kontur: 8 });
    T.clip(kopf, kurve([[200, 12], [440, 6], [440, 50], [300, 36]].map(K)), SC.bauch.h); for (let i = 0; i < 4; i++) T.linie([K([100 + i * 60, 140 - i * 14]), K([130 + i * 60, 80])], 12, satz(SC.fleck).h, { ref: kopf, a: 0.2, e: 0.2 });
    const e = K([310, 76]); T.flaeche([ellipse(e[0], e[1], 22, 20)], { farbe: 0xf0c83a, kontur: 4 }); T.flaeche([ellipse(e[0] + 2, e[1], 7, 18)], { farbe: TINTE, kontur: 0 }); T.flaeche([ellipse(e[0] - 6, e[1] + 8, 5, 5)], { farbe: 0xffffff, kontur: 0 });
    T.linie([[e[0] - 38, e[1] + 32], [e[0] + 8, e[1] + 22], [e[0] + 42, e[1] + 4]], 10, TINTE, { a: 0.4, e: 0.9 });
    fig.pt = { kopf: { p: K([220, 70]), a: hw }, maul: { p: K([440, 20]), a: hw }, schwanz: { p: sp[N], a: 0 } };
  });
}
