// bewegung_plus.js – Bewegung für Figuren im Stil „Tusche Plus“ (flach2d/figur_*_plus.js). Ersetzt bewegung2d.js für diese Figuren.
// Arbeitet nur über die gemeinsame Bedienung der Plus-Figuren: wurzel, knochen, zustand, pose('stehen'), gesicht, lider, mund,
// punkte(), aktualisiere(). Maße (Arm-/Beinlängen, Standbreite, Knöchelhöhe) werden je Figur einmal gemessen → passt für jede Größe.
// ALLES NUR AUS t: keine Zähler, kein Gedächtnis. Jedes Bild beginnt mit einer GRUNDHALTUNG, die die Figur ganz zurücksetzt.
//
// Reihenfolge je Bild und Figur:
//   1. Grundhaltung (genau eine):   ruhe(fig, t, { seed })  |  gehen(fig, t, {…})  |  rennen(fig, t, {…})  |  gehenVorn(fig, t, {…})
//   2. Haltungen mit Gewicht k:     sitzen, knien, liegen, hinfallen, aufstehen, jubeln, weinen, erschrecken, mischePosen, posenFolge
//   3. Zusätze:                     gefuehl, sprechen, schauZu, zeigen, greifen, halten, winken, schlag, gummiArm, tragen
//   4. fertig(fig)                  zeichnet die Figur (statt fig.aktualisiere()), setzt Gehaltenes, Schatten und Schraffur
// Koordinaten: „Welt“ = Pixel der Bühne. „Figur“ = Pixel der Figur (Boden y = 0, Mitte x = 0, L = +x = rechts im Bild).
// Winkel: Bogenmaß, 0 = Glied hängt nach unten, + = gegen den Uhrzeigersinn (Hand wandert nach +x).
import { klemme, mische, ease, easeEin, easeAus, weich, huegel, anteil, zufall } from './zeit.js';

const PI = Math.PI, TAU = 2 * PI, SEITEN = ['L', 'R'];
const sg = (X) => (X === 'L' ? 1 : -1), andere = (X) => (X === 'L' ? 'R' : 'L');
const nw = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dr = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const wv = (dx, dy) => Math.atan2(dx, -dy);                             // Winkel eines Glieds, das in Richtung (dx, dy) zeigt
const klon = (o) => JSON.parse(JSON.stringify(o));
const mix2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const LAENGEN = ['unterarm_', 'hand_', 'unterschenkel_', 'fuss_'];     // Knochen, deren Abstand zum Elternknochen die Gliedlänge ist

/** Gelenkgrenzen (wie GRENZEN in den Figurdateien). Eigene Werte: fig.grenzen = GRENZEN der Figur. */
export const GRENZEN_STD = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };

// ---------------------------------------------------------------- Maße, Grund, Umrechnen
const MASS = new WeakMap();
/** Maße der Figur (einmal im Stand gemessen): OA, UA, OS, US (Gliedlängen), bein, f (Größe gegenüber Ruffy), becken, knoechel,
 *  stand.L/R (Knöchel im Stand), schulter, hueft, hand, kopf, kopfH/kopfB (Kopfhöhe/Gesichtsbreite), hoehe, platz [x, y] (Standort in der Welt). */
export function masse(fig) {
  let M = MASS.get(fig);
  if (M) return M;
  const K = fig.knochen, w = fig.wurzel;
  fig.pose('stehen');
  const W = fig.punkte(), p = (n) => [W[n].p[0], W[n].p[1]];
  M = {
    OA: -K.unterarm_L.position.y, UA: -K.hand_L.position.y, OS: -K.unterschenkel_L.position.y, US: -K.fuss_L.position.y,
    becken: [K.becken.position.x, K.becken.position.y], knoechel: W.fuss_L.p[1],
    stand: { L: p('fuss_L'), R: p('fuss_R') }, schulter: { L: p('oberarm_L'), R: p('oberarm_R') }, hueft: { L: p('oberschenkel_L'), R: p('oberschenkel_R') },
    hand: { L: { p: p('hand_L'), a: W.hand_L.a }, R: { p: p('hand_R'), a: W.hand_R.a } }, kopf: p('kopf'), hals: p('hals'),
    kopfH: fig.kopfMass?.h ?? 255, kopfB: fig.kopfMass?.b ?? 280,
    platz: [w.position.x, w.position.y], Z0: klon(fig.zustand),
  };
  M.bein = M.OS + M.US; M.f = M.bein / 712; M.hoehe = M.kopf[1] + M.kopfH;
  MASS.set(fig, M);
  return M;
}

// Knochen, deren Ort null0() der Figuren NICHT zurücksetzt. Ohne das würde ein „kopf.position.y += …“ in einer Szene bei jedem Bild weiterzählen (der Kopf wandert weg).
const ORT_FEST = ['bauch', 'brust', 'hals', 'kopf', 'oberarm_L', 'oberarm_R', 'oberschenkel_L', 'oberschenkel_R'];
function orteZurueck(fig) {
  const K = fig.knochen, m = (fig.__orte ??= Object.fromEntries(ORT_FEST.filter((n) => K[n]).map((n) => [n, K[n].position.clone()])));
  for (const n in m) K[n].position.copy(m[n]);
}
/** Grundzustand: Gliedlängen, Stand-Pose, Zustand (Gesicht, Hände, Hut …) und Standort wie beim Bau. Jede Grundhaltung ruft das zuerst auf. */
export function grund(fig) {
  const M = masse(fig), K = fig.knochen, w = fig.wurzel;
  orteZurueck(fig);
  for (const X of SEITEN) { K['unterarm_' + X].position.y = -M.OA; K['hand_' + X].position.y = -M.UA; K['unterschenkel_' + X].position.y = -M.OS; K['fuss_' + X].position.y = -M.US; }
  fig.pose('stehen');
  Object.assign(fig.zustand, klon(M.Z0));
  w.rotation.z = 0; w.position.x = M.platz[0]; w.position.y = M.platz[1];
  w.scale.x = Math.sign(w.scale.x || 1) * Math.abs(w.scale.y);                                        // Drehung aus gehen()/rennen() zurück (Figuren sind sonst gleichmäßig skaliert)
  fig.__haelt = []; fig.__hub = 0;
  return fig;
}
/** Standort der Figur dauerhaft ändern (sonst: Ort beim Bau). Besser je Bild: ruhe(fig, t, { x, y }). */
export function setzePlatz(fig, x, y) { const M = masse(fig); if (x != null) M.platz[0] = x; if (y != null) M.platz[1] = y; return fig; }

/** Figur-Punkt → Weltpunkt. */
export function zuWelt(fig, [fx, fy]) { const w = fig.wurzel, q = dr([fx * w.scale.x, fy * w.scale.y], w.rotation.z); return [w.position.x + q[0], w.position.y + q[1]]; }
/** Weltpunkt → Figur-Punkt. */
export function zuFigur(fig, [x, y]) { const w = fig.wurzel, q = dr([x - w.position.x, y - w.position.y], -w.rotation.z); return [q[0] / w.scale.x, q[1] / w.scale.y]; }
/** Weltpunkt an einem Knochen: punktWelt(fig, 'hand_L', [0, -40]) (lokal: −y = entlang des Glieds zur Spitze). */
export function punktWelt(fig, name, lokal = [0, 0]) { const W = fig.punkte()[name], q = dr(lokal, W.a); return zuWelt(fig, [W.p[0] + q[0], W.p[1] + q[1]]); }
/** Mitte des Kopfs (Welt). */
export const kopfPunkt = (fig) => punktWelt(fig, 'kopf', [0, masse(fig).kopfH * 0.48]);
/** Mitte der Handfläche/Faust (Welt). */
export const handPunkt = (fig, X) => punktWelt(fig, 'hand_' + X, [0, -40 * masse(fig).f]);

// ---------------------------------------------------------------- Gelenke rechnen
/** Zwei-Knochen-IK wie in den Figuren: Winkel (absolut) für Glied 1 und 2 von a zum Ziel. knick ±1 = Seite des Gelenks. */
function ik2(a, z, L1, L2, knick) {
  const v = [z[0] - a[0], z[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(v[0], v[1])));
  const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(klemme((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return [t1, Math.atan2(z[0] - a[0] - L1 * Math.sin(t1), -(z[1] - a[1] + L1 * Math.cos(t1)))];
}
/** Ellbogenseite wählen: der tiefere Ellbogen (natürlich), bei gleich hohen der äußere. */
function knickTief(a, z, L1, L2, X) {
  const e = (kn) => { const [t1] = ik2(a, z, L1, L2, kn); return [a[0] + L1 * Math.sin(t1), a[1] - L1 * Math.cos(t1)]; }, p = e(1), q = e(-1);
  if (Math.abs(p[1] - q[1]) > 25) return p[1] < q[1] ? 1 : -1;
  return (p[0] - q[0]) * sg(X) > 0 ? 1 : -1;
}
const knickVon = (fig, X) => { const r = fig.knochen['unterschenkel_' + X].rotation.z; return r > 0.02 ? -1 : r < -0.02 ? 1 : sg(X); };

/**
 * Hand X zum Punkt `ziel` (Figur-Koordinaten = Handgelenk). Gemischt wird über die GELENKWINKEL (kein Umklappen), mit k = 0…1.
 * Schulter, Ellbogen und Hand starten nacheinander (versetzt). handWinkel = Richtung der Hand (absolut) oder null.
 * opt: knick 'tief' | 1 | −1, dehnbar (Gummi: Unterarm wächst bis zum Ziel), versetzt
 */
export function armZu(fig, X, ziel, handWinkel = null, k = 1, { knick = 'tief', dehnbar = false, versetzt = true } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), K = fig.knochen, W = fig.punkte(), a = W['oberarm_' + X].p, L1 = M.OA, D = Math.hypot(ziel[0] - a[0], ziel[1] - a[1]);
  const Lalt = -K['hand_' + X].position.y, Lneu = dehnbar && D > L1 + M.UA - 8 ? D - L1 * 0.985 : M.UA;
  const kn = knick === 'tief' ? knickTief(a, ziel, L1, Lneu, X) : knick, [t1, t2] = ik2(a, ziel, L1, Lneu, kn);
  let o = nw(t1 - W.brust.a);
  if (X === 'L' && o < -1.2) o += TAU; if (X === 'R' && o > 1.2) o -= TAU;                             // Arm hebt sich immer außen herum
  const neu = [o, nw(t2 - t1), handWinkel == null ? 0 : klemme(nw(handWinkel - t2), -1.1, 1.1)];
  ['oberarm_', 'unterarm_', 'hand_'].forEach((n, i) => {
    const b = K[n + X], ki = versetzt && k < 1 ? ease(klemme((k - i * 0.1) / 0.8)) : Math.min(1, k);
    b.rotation.z += (neu[i] - b.rotation.z) * ki;
  });
  const L = Lalt + (Lneu - Lalt) * Math.min(1, k);
  K['hand_' + X].position.y = -L;
  if (fig.zustand.dehn) fig.zustand.dehn[X] = L / M.UA;
  return fig;
}
/** Fuß X (Knöchel) zum Punkt (Figur-Koordinaten), mit den aktuellen Beinlängen. fussWinkel absolut (0 = flach). */
export function beinZu(fig, X, ziel, fussWinkel = 0, knick = sg(X)) {
  const K = fig.knochen, W = fig.punkte(), h = W['oberschenkel_' + X].p;
  const [t1, t2] = ik2(h, ziel, -K['unterschenkel_' + X].position.y, -K['fuss_' + X].position.y, knick);
  K['oberschenkel_' + X].rotation.z = nw(t1 - W.becken.a); K['unterschenkel_' + X].rotation.z = nw(t2 - t1); K['fuss_' + X].rotation.z = klemme(nw(fussWinkel - t2), -0.88, 0.88);
  return fig;
}
/** Bein X direkt setzen: Knie und Knöchel als Punkte (Figur). Die Gliedlängen folgen den Punkten → Verkürzung (Glied zeigt zur Kamera). */
export function setzeBein(fig, X, knie, knoechel, fussWinkel = 0) {
  const K = fig.knochen, W = fig.punkte(), h = W['oberschenkel_' + X].p;
  K['unterschenkel_' + X].position.y = -Math.max(10, Math.hypot(knie[0] - h[0], knie[1] - h[1]));
  K['fuss_' + X].position.y = -Math.max(10, Math.hypot(knoechel[0] - knie[0], knoechel[1] - knie[1]));
  const t1 = wv(knie[0] - h[0], knie[1] - h[1]), t2 = wv(knoechel[0] - knie[0], knoechel[1] - knie[1]);
  K['oberschenkel_' + X].rotation.z = nw(t1 - W.becken.a); K['unterschenkel_' + X].rotation.z = nw(t2 - t1); K['fuss_' + X].rotation.z = klemme(nw(fussWinkel - t2), -0.88, 0.88);
  return fig;
}
/** Körper bewegen (fn ändert Becken/Rumpf), die Füße bleiben genau, wo sie waren. */
export function haltFuesse(fig, fn) {
  const W = fig.punkte(), f = {};
  for (const X of SEITEN) f[X] = { p: [...W['fuss_' + X].p], a: W['fuss_' + X].a, kn: knickVon(fig, X) };
  fn();
  for (const X of SEITEN) beinZu(fig, X, f[X].p, f[X].a, f[X].kn);
  return fig;
}

// ---------------------------------------------------------------- Posen lesen, mischen
const STUFENLOS = new Set(['lid', 'mundAuf', 'blick', 'dreh', 'wind', 'windY', 'hutWinkel', 'hutHoch', 'braue', 'pupille', 'traenen', 'atem', 'handBiegung', 'backen',
  'augeOffen', 'offen', 'lidGes', 'rot', 'schweiss', 'handGr', 'dehn', 'blickG']);
function mischWert(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v) => typeof v === 'number')) return a.map((v, i) => v + (b[i] - v) * k);
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const r = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) r[n] = n in a && n in b ? mischWert(a[n], b[n], k) : (n in b ? b[n] : a[n]); return r; }
  return k < 0.5 ? a : b;
}
/** Aktuelle Pose der Figur als Tabelle (Gelenkwinkel, Becken, Gliedlängen, Zustand, Fußpunkte). */
export function lesePose(fig) {
  const K = fig.knochen, W = fig.punkte(), P = { rot: {}, bp: [K.becken.position.x, K.becken.position.y], len: {}, Z: klon(fig.zustand), fuss: {}, knick: {} };
  for (const n in K) P.rot[n] = K[n].rotation.z;
  for (const X of SEITEN) {
    for (const n of LAENGEN) P.len[n + X] = K[n + X].position.y;
    P.fuss[X] = { p: [...W['fuss_' + X].p], a: W['fuss_' + X].a }; P.knick[X] = knickVon(fig, X);
  }
  return P;
}
/** Pose setzen (Tabelle von lesePose). */
export const setzePose = (fig, P) => mischePosen(fig, P, P, 1, { fuesse: false });
/**
 * Zwei Posen über die Gelenkwinkel mischen (k = 0 → A, 1 → B). A/B: Tabellen von lesePose/alsPose.
 * fuesse: true = Knöchel wandern auf gerader Linie von A nach B (kein Rutschen/Schweben, wenn beide am Boden stehen).
 */
export function mischePosen(fig, A, B, k, { fuesse = true } = {}) {
  const K = fig.knochen, Z = fig.zustand;
  k = klemme(k);
  for (const n in K) K[n].rotation.z = A.rot[n] + (B.rot[n] - A.rot[n]) * k;
  K.becken.position.x = mische(A.bp[0], B.bp[0], k); K.becken.position.y = mische(A.bp[1], B.bp[1], k);
  for (const n in A.len) K[n].position.y = mische(A.len[n], B.len[n], k);
  for (const n of new Set([...Object.keys(A.Z), ...Object.keys(B.Z)])) {
    if (!(n in A.Z) || !(n in B.Z)) { Z[n] = n in B.Z ? klon(B.Z[n] ?? null) : klon(A.Z[n] ?? null); continue; }
    Z[n] = STUFENLOS.has(n) ? mischWert(A.Z[n], B.Z[n], k) : klon(k < 0.5 ? A.Z[n] : B.Z[n]);
  }
  if (fuesse && k > 0 && k < 1) for (const X of SEITEN) {
    const a = A.fuss[X], b = B.fuss[X];
    beinZu(fig, X, mix2(a.p, b.p, k), a.a + nw(b.a - a.a) * k, k < 0.5 ? A.knick[X] : B.knick[X]);
  }
  return fig;
}
/** Pose aus einer Funktion gewinnen: alsPose(fig, (f) => f.pose('stolz')) → Tabelle (ausgehend vom Grundzustand). */
export function alsPose(fig, fn) { const merk = lesePose(fig), w = fig.wurzel, ort = [w.position.x, w.position.y, w.rotation.z]; grund(fig); fn(fig); const P = lesePose(fig); setzePose(fig, merk); w.position.x = ort[0]; w.position.y = ort[1]; w.rotation.z = ort[2]; return P; }
/** Haltung mit Gewicht: fn setzt die Zielhaltung, die Figur steht danach k-weit zwischen der bisherigen Haltung und ihr. */
export function mitGewicht(fig, k, fn, opt) {
  if (k <= 0) return fig;
  if (k >= 1) { fn(); return fig; }
  const A = lesePose(fig); fn(); const B = lesePose(fig);
  return mischePosen(fig, A, B, k, opt);
}
/**
 * Ablauf aus Posen: liste = [{ t, pose, halte }] (t = Zeitpunkt, an dem die Pose erreicht ist; halte = so lange bleibt sie stehen).
 * pose = Tabelle (lesePose/alsPose), Name einer Pose der Figur ('stolz') oder Funktion (fig) => …. Weich von Pose zu Pose.
 */
export function posenFolge(fig, t, liste) {
  if (!liste.length) return fig;
  const P = (e) => (typeof e.pose === 'string' ? alsPose(fig, (f) => f.pose(e.pose)) : typeof e.pose === 'function' ? alsPose(fig, e.pose) : e.pose);
  let i = 0; while (i < liste.length - 1 && t >= liste[i + 1].t) i++;
  const a = liste[i], b = liste[i + 1];
  if (t < liste[0].t) return mitGewicht(fig, weich(t, liste[0].t - (liste[0].ein ?? 0.4), liste[0].t), () => setzePose(fig, P(liste[0])));
  if (!b) return setzePose(fig, P(a));
  return mischePosen(fig, P(a), P(b), ease(anteil(t, a.t + (a.halte ?? 0), b.t)));
}

// ---------------------------------------------------------------- Gesicht
const GEF = {
  froh: ['grinsen', 'laecheln', 'frech', 'laessig', 'angeber', 'lachen'], lachen: ['lachen', 'grinsen', 'laecheln', 'frech'], neutral: ['neutral', 'ernst'],
  ernst: ['ernst', 'neutral', 'wut'], wut: ['wut', 'ernst', 'schrei'], schrei: ['schrei', 'wut', 'lachen'], traurig: ['traurig', 'weinen', 'ernst'],
  weinen: ['weinen', 'traurig'], schreck: ['schreck', 'angst', 'schrei'], trotzig: ['trotzig', 'genervt', 'ernst', 'wut'], angst: ['angst', 'schreck', 'traurig'],
};
/** Gefühl setzen. name: froh | lachen | neutral | ernst | wut | schrei | traurig | weinen | schreck | trotzig | angst oder ein eigenes Gesicht der Figur
 *  (fig.gesichter). Hat die Figur den Namen nicht, wird das nächste passende Gesicht genommen. Nach der Grundhaltung aufrufen. */
export function gefuehl(fig, name) {
  const da = fig.gesichter, kand = [name, ...(GEF[name] ?? [])];
  for (const n of kand) {
    if (da && !da.includes(n)) continue;
    try { fig.gesicht(n); return fig; } catch { /* nächstes */ }
  }
  return fig;
}
/** Blinzeln, unregelmäßig (manchmal doppelt). seed je Figur verschieden. Steckt schon in ruhe(). */
export function blinzeln(fig, t, seed = 1) {
  const P = 3.3, i0 = Math.floor(t / P);
  let v = 1;
  for (const i of [i0 - 1, i0, i0 + 1]) {
    const tb = i * P + 0.5 + zufall(seed, 100 + i) * (P - 1);
    v = Math.min(v, Math.abs(t - tb) / 0.085);
    if (zufall(seed, 200 + i) < 0.22) v = Math.min(v, Math.abs(t - tb - 0.3) / 0.085);
  }
  fig.lider((fig.zustand.lid ?? 1) * Math.min(1, v));
  return fig;
}
function umsehen(fig, t, seed) {
  const P = 2.6, v = t / P + zufall(seed, 3), i = Math.floor(v), u = (v - i) * P, Z = fig.zustand;
  const ziel = (j) => (zufall(seed, 40 + j) < 0.5 ? [0, 0] : [(zufall(seed, 60 + j) * 2 - 1) * 0.55, (zufall(seed, 80 + j) * 2 - 1) * 0.2]);
  const a = ziel(i - 1), b = ziel(i);
  Z.blick = mix2(a, b, ease(klemme(u / 0.12)));                                                      // Augen zuerst …
  Z.dreh += 0.14 * mische(a[0], b[0], ease(klemme((u - 0.08) / 0.4)));                               // … dann der Kopf
}

// ---------------------------------------------------------------- Grundhaltungen
/**
 * Ruhe: steht, atmet, verlagert das Gewicht (Füße bleiben fest), blinzelt, kleine Blicke. Für JEDE Figur, die gerade nichts tut,
 * und als Grundlage für alle Haltungen/Zusätze. opt: seed (je Figur verschieden), staerke, x, y (Standort in der Welt), blick: false
 */
export function ruhe(fig, t, { seed = 1, staerke = 1, x = null, y = null, blick = true } = {}) {
  grund(fig);
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, w = fig.wurzel;
  if (x != null) w.position.x = x; if (y != null) w.position.y = y;
  const ph = zufall(seed, 1) * TAU, f = M.f * staerke;
  const atem = Math.sin(t * 2.1 + ph), last = 0.75 * Math.sin(t * 0.78 + ph * 1.7) + 0.25 * Math.sin(t * 0.31 + ph);
  K.becken.position.x += 9 * f * last; K.becken.position.y -= (3 + 2 * atem) * f; K.becken.rotation.z += 0.016 * last * staerke;
  K.brust.rotation.z += -0.022 * last * staerke; K.kopf.rotation.z += (0.014 * Math.sin(t * 0.53 + ph) + 0.012 * last) * staerke;
  for (const X of SEITEN) { beinZu(fig, X, M.stand[X]); K['oberarm_' + X].rotation.z += sg(X) * 0.012 * atem + 0.01 * last; }
  Z.atem = atem; Z.wind = 0.3 * Math.sin(t * 1.3 + ph) + 0.18 * Math.sin(t * 3.1 + ph * 2);
  if ('rauchZeit' in Z) Z.rauchZeit = t;
  blinzeln(fig, t, seed);
  if (blick) umsehen(fig, t, seed);
  return fig;
}

// Schrittplan: Füße landen an festen Weltpunkten. Schritt k: Fuß X von → nach, Zeit ta … tb.
function schrittPlan(M, m, { x0, x1, t0, t1, schritt = null, schritte = null, eng = 0.45 }, renn) {
  const D = Math.abs(x1 - x0), d = Math.sign(x1 - x0) || 1, w = M.stand.L[0] * m, s0 = schritt ?? (renn ? 0.62 : 0.42) * M.bein * m;
  const N = Math.max(2, schritte ?? Math.round(D / s0) + 1), sig = D / (N - 1), fuehr = d > 0 ? 'L' : 'R', T = (t1 - t0) / N;
  const wo = { L: x0 + w, R: x0 - w }, S = [];
  for (let k = 0; k < N; k++) {
    const X = k % 2 ? andere(fuehr) : fuehr, nach = x0 + d * sig * Math.min(k + 1, N - 1) + sg(X) * w * (k >= N - 2 ? 1 : eng);
    S.push({ X, von: wo[X], nach, ta: t0 + T * k, tb: t0 + T * (k + (renn ? 1.22 : 1)), k });
    wo[X] = nach;
  }
  return { S, N, sig, d, w, T };
}
function laufen(fig, t, o, renn) {
  const { x0, x1, t0, t1, seed = 1 } = o, d = Math.sign(x1 - x0) || 1;
  ruhe(fig, t, { seed, x: t < t0 ? x0 : x1, y: o.y ?? null });
  if (t <= t0 || t >= t1 || x0 === x1) return { k: t <= t0 ? 0 : 1, d, geht: 0 };
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, w = fig.wurzel, e = huegel(t, t0, t1, Math.min(0.3, (t1 - t0) / 3));
  // Körper dreht sich in Laufrichtung: die ganze Figur wird schmaler (wie eine Dreivierteldrehung), der Kopf dreht über zustand.dreh mit.
  const drehK = o.dreh ?? (renn ? 0.2 : 0.15), my = w.scale.y;
  w.scale.x = Math.sign(w.scale.x || 1) * Math.abs(my) * (1 - drehK * e);
  const m = w.scale.x, P = schrittPlan(M, my, { eng: 0.3, ...o }, renn), nah = d > 0 ? 'R' : 'L', fern = andere(nah);   // nah = Seite zur Kamera
  const fuss = (X) => {
    let r = { x: X === 'L' ? x0 + P.w : x0 - P.w, hub: 0, u: 0, erst: true, letzt: false, n: 0, roll: 0 }, n = 0;
    for (const s of P.S) {
      if (s.X !== X) continue;
      if (t < s.ta) { if (n > 0 || s.k > 0) r.roll = Math.max(r.roll, ease(klemme(1 - (s.ta - t) / (P.T * 0.42)))); break; }   // Abrollen vor dem Abheben: Ferse hebt sich
      const u = klemme((t - s.ta) / (s.tb - s.ta));
      r = { x: s.von + (s.nach - s.von) * (0.5 * u + 0.5 * ease(u)), hub: Math.sin(PI * u), u, erst: false, letzt: s.k >= P.N - 2, schwingt: u < 1, n, roll: 0, vor: n > 0 || s.k > 0 };
      n++;
    }
    return r;
  };
  const F = { L: fuss('L'), R: fuss('R') }, c = (F.L.x + F.R.x) / 2;
  const schwank = K.becken.position.x - M.becken[0], neig = renn ? 0.15 : 0.05;
  w.position.x = c;
  if (o.y1 != null) w.position.y = mische(o.y ?? M.platz[1], o.y1, (c - x0) / (x1 - x0));
  K.becken.position.x = M.becken[0] + schwank * (1 - e) + d * (renn ? 30 : 10) * M.f * e;
  K.becken.rotation.z = K.becken.rotation.z * (1 - e) - d * neig * e; K.brust.rotation.z += -d * neig * 0.6 * e; K.hals.rotation.z += d * neig * 0.55 * e;
  // Fußziele (Figur) und Beckenhöhe: so hoch, dass beide Beine den Boden erreichen → tief im Doppelstand, hoch über dem Standbein
  const hubH = (renn ? 0.2 : 0.075) * M.bein, ziel = {}, fw = {}, hy = M.hueft.L[1] - M.becken[1];
  let hoch = 1e9;
  for (const X of SEITEN) {
    const f = F[X], ro = f.roll * (f.letzt ? 0.4 : 1);
    ziel[X] = [(f.x - c) / m + d * 0.018 * M.bein * ro, M.knoechel + hubH * f.hub + (renn ? 0.07 : 0.05) * M.bein * ro];
    // Fußwinkel: rollt über den Ballen ab (Ferse hoch), schwingt durch, setzt mit der Ferse auf (Spitze hoch), liegt dann flach
    fw[X] = f.schwingt ? -d * (0.5 * (f.vor ? 1 - ease(klemme(f.u / 0.45)) : Math.sin(PI * klemme(f.u / 0.45))) - 0.3 * Math.sin(PI * klemme((f.u - 0.45) / 0.55))) : -d * 0.5 * ro;
    const dx = ziel[X][0] - (K.becken.position.x + M.hueft[X][0]);
    hoch = Math.min(hoch, ziel[X][1] + Math.sqrt(Math.max(0, (M.bein * 0.985) ** 2 - dx * dx)) - hy);
  }
  const takt = ((t - t0) / P.T) % 1, flug = renn ? 0.05 * M.bein * Math.sin(PI * takt) ** 2 : 0;
  K.becken.position.y = mische(K.becken.position.y, Math.min(M.becken[1] - 3 * M.f, hoch) + flug, Math.min(1, e * 1.5));
  for (const X of SEITEN) {
    const f = F[X], nat = sg(X) === d;                                                                // zeigt der Fuß von Natur aus in Laufrichtung?
    beinZu(fig, X, ziel[X], fw[X] * Math.min(1, e * 2), d);
    if (!nat && Z.fuss) { const gedreht = !f.erst && !(f.letzt && f.u > 0.5) && !(f.u < 0.5 && isErster(P, X, t)); Z.fuss[X] = (gedreht ? -1 : 1) * Math.abs(Z.fuss[X] ?? 1); }
  }
  // Das Bein und der Arm auf der Kamera-Seite liegen vorn, die der abgewandten Seite hinten (wie bei einem Gang im Halbprofil)
  if (e > 0.25) { Z.bein = { [nah]: 1, [fern]: 0 }; if (Z.arm) Z.arm[fern] = 'ganz_hinten'; }
  else Z.bein = { L: F.L.schwingt ? 1 : 0, R: F.R.schwingt && !F.L.schwingt ? 1 : 0 };
  // Arme gegengleich zu den Beinen (Ellbogen beugt beim Vorschwingen), Kopf und Blick in Laufrichtung
  const q = klemme(((F.L.x - F.R.x) - 2 * P.w * 0.3) * d / P.sig, -1.3, 1.3), A = renn ? 0.6 : 0.34;
  for (const X of SEITEN) {
    const vor = X === 'L' ? -q : q;
    K['oberarm_' + X].rotation.z += d * A * vor * e;
    K['unterarm_' + X].rotation.z += d * (renn ? 1.25 + 0.25 * vor : 0.14 + 0.26 * Math.max(0, vor)) * e;
    if (renn) Z.hand[X] = 'faust';
  }
  K.brust.rotation.z += 0.012 * q * e;                                                               // Schultern gehen leicht gegen die Hüfte
  Z.dreh = mische(Z.dreh, d * 0.42, e); Z.blick = mix2(Z.blick, [d * 0.6, 0], e);
  if (renn) Z.wind = -d * (0.8 + 0.2 * Math.sin(t * 9));
  return { k: (c - x0) / (x1 - x0), d, geht: e, schritt: P.sig };
}
// Der Fuß dreht sich in der Mitte seines ersten Schwungs in Laufrichtung (und in der Mitte des letzten zurück).
function isErster(P, X, t) { const s = P.S.find((v) => v.X === X); return s && t < s.tb; }

/**
 * Gehen von x0 nach x1 (Welt) zwischen t0 und t1. Vor t0 steht die Figur bei x0, nach t1 bei x1 (jeweils wie ruhe()).
 * Füße stehen fest an Weltpunkten (kein Rutschen), Becken wippt, Arme gegengleich, Kopf/Blick in Laufrichtung, kurzer erster und letzter Schritt.
 * opt: seed, schritt (Schrittlänge in Welt-Pixeln, Standard 0,42 × Beinlänge × Maßstab), schritte (Anzahl fest), y, y1 (Höhe am Ziel)
 * Echtes Tempo: ca. 600–900 px/s × Maßstab. Rückgabe { k: Weganteil 0…1, d: Richtung ±1, geht: 0…1 }.
 * Zwei Strecken nacheinander:  if (t < tB) gehen(fig, t, A); else gehen(fig, t, B);
 */
export function gehen(fig, t, o) { return laufen(fig, t, o, false); }
/** Rennen: wie gehen(), längere Schritte mit Flugphase, Körper vorgeneigt, Arme angewinkelt, Fäuste. Tempo ca. 2000–3000 px/s × Maßstab. */
export function rennen(fig, t, o) { return laufen(fig, t, o, true); }
/** Gehen auf der Stelle von vorn (Figur kommt auf die Kamera zu: Maßstab/Höhe dazu selbst ändern). opt: staerke 0…1, tempo (Schritte/s), seed */
export function gehenVorn(fig, t, { staerke = 1, tempo = 1.9, seed = 1, x = null, y = null } = {}) {
  ruhe(fig, t, { seed, x, y });
  if (staerke <= 0) return fig;
  const M = masse(fig), K = fig.knochen, ph = t * tempo * PI, s = Math.sin(ph);
  K.becken.position.x = M.becken[0] + 12 * M.f * s * staerke; K.becken.position.y = M.becken[1] - (6 + 8 * Math.abs(Math.cos(ph))) * M.f * staerke;
  K.brust.rotation.z = -0.035 * s * staerke; K.becken.rotation.z = 0.03 * s * staerke;
  for (const X of SEITEN) {
    const hub = Math.max(0, sg(X) * -s) ** 1.4 * 0.075 * M.bein * staerke;
    beinZu(fig, X, [M.stand[X][0] * (1 - 0.12 * staerke), M.knoechel + hub], 0, sg(X));
    K['oberarm_' + X].rotation.z += sg(X) * 0.05 * s * staerke; K['unterarm_' + X].rotation.z += sg(X) * (0.1 + 0.12 * sg(X) * s) * staerke;
  }
  return fig;
}

// ---------------------------------------------------------------- Haltungen mit Gewicht k
/** Passende Sitzhöhe über dem Standort der Figur (Welt-Pixel): Unterschenkel + Knöchel. sitzY = Standort-y + sitzHoehe(fig). */
export const sitzHoehe = (fig) => { const M = masse(fig); return (M.US + M.knoechel) * Math.abs(fig.wurzel.scale.y); };
/**
 * Sitzen auf einer Fläche in Welt-Höhe sitzY (Vorderkante von Bank, Kiste, Fass, Mauer). Blick leicht von oben:
 * Das Becken sitzt hinten auf der Fläche, die Oberschenkel liegen auf dem Sitz und zeigen zur Kamera (stark verkürzt, runde Knie an der
 * Sitzkante), die Unterschenkel hängen senkrecht VOR der Sitzkante, Füße auf dem Boden (niedriger Sitz: Knie kommen hoch; hoher Sitz: Füße baumeln).
 * k = 0…1 (Hinsetzen: k = weich(t, a, b)). opt: haende 'knie' | false, spreiz (Knieabstand), auf (Blick von oben: Hüfte so viel × Oberschenkel über dem Knie)
 * Der Sitz gehört auf eine Ebene HINTER der Figur; am besten mit sichtbarer Oberseite (hilf_plus.js sitzKiste). Standort der Figur ca. 15–25 px
 * unter der Unterkante des Sitzes (Füße stehen vor dem Sitz).
 */
export function sitzen(fig, sitzY, k = 1, { haende = 'knie', spreiz = 1, auf = 0.2 } = {}) {
  return mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, w = fig.wurzel, sy = (sitzY - w.position.y) / w.scale.y, r = 46 * M.f;
    const knieSitz = sy + 0.55 * r, knieBoden = M.knoechel + 0.98 * M.US, baumelt = knieSitz > M.knoechel + M.US + 8 * M.f;
    const knieY = Math.max(knieSitz, knieBoden), hueftY = sy + r + auf * M.OS;
    K.becken.position.x = M.becken[0]; K.becken.position.y = hueftY + (M.becken[1] - M.hueft.L[1]);
    K.becken.rotation.z = 0; K.bauch.rotation.z *= 0.5;
    const W = fig.punkte();
    for (const X of SEITEN) {
      const s = sg(X), h = W['oberschenkel_' + X].p, knie = [h[0] + s * 58 * M.f * spreiz, knieY];
      const kn = baumelt ? [knie[0] + s * 4 * M.f, knie[1] - M.US] : [knie[0] + s * 12 * M.f, M.knoechel];
      setzeBein(fig, X, knie, kn, 0);
      if (haende === 'knie') armZu(fig, X, [knie[0] - s * 4 * M.f, knie[1] + 52 * M.f], s * -0.25, 1, { knick: s });
    }
    if (fig.zustand.bein) fig.zustand.bein = { L: 1, R: 1 };
  });
}
/**
 * Knien. bein: 'beide' (beide Knie am Boden, Unterschenkel nach hinten-außen) oder 'L'/'R' = dieses Knie am Boden, der andere Fuß
 * steht vorn auf (Oberschenkel zeigt zur Kamera). k = 0…1. opt: haende 'knie' | false
 */
export function knien(fig, k = 1, { bein = 'R', haende = 'knie' } = {}) {
  return mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, kr = 34 * M.f;
    K.becken.position.x = M.becken[0]; K.becken.position.y = kr + 0.97 * M.OS + (M.becken[1] - M.hueft.L[1]); K.becken.rotation.z = 0;
    const W = fig.punkte();
    for (const X of SEITEN) {
      const h = W['oberschenkel_' + X].p, s = sg(X);
      if (bein === 'beide' || bein === X) {
        const knie = [h[0] + s * 14 * M.f, kr];
        setzeBein(fig, X, knie, [knie[0] + s * 0.5 * M.US, M.knoechel * 0.6], s * 0.75);
      } else {
        const knie = [h[0] + s * 52 * M.f, h[1] - 0.2 * M.OS];
        setzeBein(fig, X, knie, [knie[0] + s * 8 * M.f, M.knoechel], 0);
        if (haende === 'knie') armZu(fig, X, [knie[0] - s * 4 * M.f, knie[1] + 46 * M.f], s * -0.3, 1, { knick: s });
      }
    }
  });
}
/**
 * Liegen: die Figur kippt um ihre Füße auf den Boden (k = 0 steht, 1 liegt). richtung +1 = Kopf nach rechts (+x), −1 = nach links.
 * natur 0…1 (Standard 1): das obere Knie ist angewinkelt aufgestellt, die obere Hand liegt auf dem Bauch, der Kopf ist zur Seite gerollt –
 * sonst wirkt der Liegende wie eine gekippte stehende Figur. natur: 0 = ganz gerade (Bett, eigene Beinhaltung danach). Der Standort bleibt der Fußpunkt.
 */
export function liegen(fig, k = 1, { richtung = 1, natur = 1 } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), w = fig.wurzel, m = w.scale.x, r = richtung;
  mitGewicht(fig, Math.min(1, k * 1.3), () => {
    const K = fig.knochen;
    for (const X of SEITEN) {
      armZu(fig, X, [sg(X) * (Math.abs(M.schulter[X][0]) + 26 * M.f), M.schulter[X][1] - (M.OA + M.UA) * 0.96], 0, 1, { knick: sg(X) });
      beinZu(fig, X, [sg(X) * (Math.abs(M.hueft[X][0]) + 12 * M.f), M.knoechel]);
    }
    K.kopf.rotation.z = -r * 0.1;
    if (natur > 0) {
      const o = r > 0 ? 'R' : 'L', u = r > 0 ? 'L' : 'R', so = sg(o);                       // o = die Seite, die beim Liegen oben ist
      beinZu(fig, o, [so * 14 * M.f, M.knoechel + 0.34 * M.OS * natur], 0, so);
      armZu(fig, o, [so * 40 * M.f, M.becken[1] + 0.2 * M.OA + (1 - natur) * -0.5 * M.UA], -so * 0.9, natur, { knick: so });
      armZu(fig, u, [-so * (Math.abs(M.schulter[u][0]) + 34 * M.f), M.schulter[u][1] - (M.OA + M.UA) * 0.9], null, natur, { knick: -so });
      if (fig.zustand.arm) fig.zustand.arm[o] = 'vor'; if (fig.zustand.hand) fig.zustand.hand[o] = fig.zustand.hand[u] = 'locker';
      K.kopf.rotation.z = -r * (0.1 + 0.12 * natur); K.brust.rotation.z += r * 0.03 * natur;
    }
  }, { fuesse: false });
  const kk = klemme(k), phi = -r * (PI / 2) * kk, fw = (Math.abs(M.stand.L[0]) + 40 * M.f) * m, hw = (Math.abs(M.schulter.L[0]) + 62 * M.f) * m;
  const q = dr([-r * fw, 0], phi);
  w.rotation.z = phi;
  w.position.x += r * fw + q[0]; w.position.y += q[1] + (hw - fw) * kk * kk;
  return fig;
}
/** Hinfallen ab t0: kippt mit Gewicht (erst langsam, dann schnell), Arme rudern, kurzer Aufprall. opt: richtung ±1, dauer. Danach liegt die Figur. Rückgabe k. */
export function hinfallen(fig, t, t0, { richtung = 1, dauer = 0.55, natur = 0 } = {}) {
  if (t <= t0) return 0;
  const u = anteil(t, t0, t0 + dauer), k = easeEin(u) * 0.9 + 0.1 * u, K = fig.knochen, Z = fig.zustand, m = fig.wurzel.scale.x;
  const ruder = huegel(t, t0, t0 + dauer, dauer * 0.35);
  for (const X of SEITEN) { K['oberarm_' + X].rotation.z += sg(X) * (1.1 + 0.5 * Math.sin((t - t0) * 26 + sg(X))) * ruder; K['unterarm_' + X].rotation.z += sg(X) * 0.5 * ruder; if (ruder > 0.3) Z.hand[X] = 'offen'; }
  if (u < 1) { gefuehl(fig, 'schreck'); Z.mundAuf = 0.7; }
  liegen(fig, k, { richtung, natur });
  const nach = t - t0 - dauer;
  if (nach > 0) fig.wurzel.position.y += 22 * m * Math.abs(Math.sin(nach * 13)) * Math.exp(-nach * 9);
  return k;
}
/** Aufstehen ab t0 aus dem Liegen: richtet sich auf die Knie auf, stellt einen Fuß auf, steht. opt: richtung (wie beim Liegen), dauer. Rückgabe 0…1. */
export function aufstehen(fig, t, t0, { richtung = 1, dauer = 1.5, bein = 'R' } = {}) {
  const u = anteil(t, t0, t0 + dauer);
  if (u >= 1) return 1;
  const a = ease(klemme(u / 0.5)), b = ease(klemme((u - 0.5) / 0.5));
  knien(fig, u < 0.5 ? a : 1 - b, { bein });
  liegen(fig, 1 - a, { richtung, natur: 0 });
  return u;
}
/** Jubeln: beide Fäuste hoch, hüpft vor Freude, lacht. k = 0…1. */
export function jubeln(fig, t, k = 1, { seed = 1 } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), w = fig.wurzel, ph = t * 7.5 + seed, hupf = Math.abs(Math.sin(ph)) ** 1.3;
  mitGewicht(fig, k, () => {
    const K = fig.knochen, Z = fig.zustand;
    haltFuesse(fig, () => { K.becken.position.y -= 16 * M.f * (1 - hupf); K.brust.rotation.z = 0.04 * Math.sin(ph * 0.5); K.kopf.rotation.z = 0.06 * Math.sin(ph * 0.5 + 0.6); });
    for (const X of SEITEN) {
      const s = sg(X);
      armZu(fig, X, [s * (Math.abs(M.schulter[X][0]) + 0.42 * M.OA + 14 * M.f * Math.sin(ph + s)), M.schulter[X][1] + (M.OA + M.UA) * 0.8 + 18 * M.f * hupf], s * 2.95, 1, { knick: -s });
      Z.hand[X] = 'faust'; Z.arm[X] = 'vor';
    }
    gefuehl(fig, 'lachen'); Z.mundAuf = 0.5 + 0.3 * hupf;
  });
  fig.__hub = 36 * w.scale.y * M.f * hupf * klemme(k); w.position.y += fig.__hub;
  return fig;
}
/** Weinen: trauriges Gesicht, Tränen (wenn die Figur sie hat: zustand.traenen), Schultern zucken, Blick nach unten, Fäuste. k = 0…1.
 *  Fallende Tropfen dazu: hilf_plus.js traenenTropfen(). */
export function weinen(fig, t, k = 1) {
  if (k <= 0) return fig;
  const K = fig.knochen, Z = fig.zustand, M = masse(fig), schluchz = Math.sin(t * 11) * (0.5 + 0.5 * Math.sin(t * 2.3)) * k;
  gefuehl(fig, 'weinen');
  if ('traenen' in Z) Z.traenen = Math.max(Z.traenen ?? 0, k);
  haltFuesse(fig, () => { K.becken.position.y -= (6 + 4 * Math.abs(schluchz)) * M.f * k; K.brust.rotation.z += 0.014 * schluchz; });
  K.kopf.rotation.z += 0.03 * k + 0.012 * schluchz;
  Z.blick = mix2(Z.blick, [0, -0.55], k); Z.mundAuf = Math.max(Z.mundAuf, (0.18 + 0.12 * Math.abs(schluchz)) * k);
  for (const X of SEITEN) { K['oberarm_' + X].rotation.z += sg(X) * 0.07 * k; if (k > 0.5) Z.hand[X] = 'faust'; }
  return fig;
}
/**
 * Erschrecken/Zucken bei t0: Luft holen, Körper zuckt hoch und weg, Arme fahren hoch, Augen weit, Mund auf; klingt ab.
 * opt: von [x, y] (Welt: wovor), staerke, dauer, rest (so viel Anspannung bleibt, 0…1). Rückgabe: Stärke 0…1.
 */
export function erschrecken(fig, t, t0, { von = null, staerke = 1, dauer = 0.9, rest = 0 } = {}) {
  if (t < t0) return 0;
  const a = weich(t, t0, t0 + 0.07) * (1 - (1 - rest) * weich(t, t0 + 0.28, t0 + dauer)) * staerke;
  if (a <= 0) return 0;
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, d = von ? Math.sign(von[0] - fig.wurzel.position.x) || 1 : 0;
  haltFuesse(fig, () => { K.becken.position.x -= d * 20 * M.f * a; K.becken.position.y += 5 * M.f * a; K.brust.rotation.z += d * 0.07 * a; K.hals.rotation.z += d * 0.03 * a; });
  const a2 = weich(t, t0 + 0.03, t0 + 0.12) * (a > 0 ? Math.min(1, a / Math.max(0.01, staerke)) : 0) * staerke;
  for (const X of SEITEN) { K['oberarm_' + X].rotation.z += sg(X) * 0.42 * a2; K['unterarm_' + X].rotation.z += sg(X) * 0.55 * a2; if (a2 > 0.35) Z.hand[X] = 'offen'; }
  if (a > 0.3) { gefuehl(fig, 'schreck'); Z.lid = 1.12; Z.mundAuf = Math.max(Z.mundAuf, 0.6 * a); }
  if (von) schauZu(fig, von, Math.min(1, a * 2));
  return a;
}
export const zucken = erschrecken;

// ---------------------------------------------------------------- Zusätze
const silben = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouäöüy]+/g) ?? []).length);
/**
 * Sprechen: Mund je Silbe auf/zu (zwischen den Wörtern zu), dazu Kopfbewegung und eine Handgeste.
 * woerter = zitat(n).woerter oder woerterVon(a, b) (Filmzeit). Nur die Figur aufrufen, die gerade spricht.
 * opt: geste 'L' | 'R' | 'beide' | false, staerke, seed. Rückgabe: 0…1 (spricht gerade).
 */
export function sprechen(fig, t, woerter, { geste = 'R', staerke = 1, seed = 1 } = {}) {
  if (!woerter?.length) return 0;
  const s0 = woerter[0].s, e1 = woerter[woerter.length - 1].e, env = huegel(t, s0 - 0.15, e1 + 0.2, 0.2);
  if (env <= 0) return 0;
  const M = masse(fig), K = fig.knochen, Z = fig.zustand;
  let auf = 0, schlagK = 0;
  woerter.forEach((w, i) => {
    if (t >= w.s && t <= w.e) { const u = (t - w.s) / Math.max(0.05, w.e - w.s); auf = (0.3 + 0.7 * Math.abs(Math.sin(PI * silben(w.w) * u)) ** 0.8) * (0.7 + 0.3 * zufall(seed, 300 + i)) * Math.min(1, 6 * u + 0.4) * Math.min(1, 6 * (1 - u) + 0.3); }
    schlagK += Math.exp(-(((t - w.s - 0.05) / 0.13) ** 2)) * (i % 2 ? 0.6 : 1);                      // Betonung am Wortanfang
  });
  fig.mund(Math.max(Z.mundAuf ?? 0, auf * staerke));
  K.kopf.rotation.z += env * staerke * (0.03 * Math.sin(t * 4.6 + seed) - 0.022 * schlagK); K.hals.rotation.z += env * 0.012 * Math.sin(t * 2.9 + seed);
  K.brust.rotation.z += env * 0.01 * Math.sin(t * 3.3 + seed);
  for (const X of geste === 'beide' ? SEITEN : geste ? [geste] : []) {
    const s = sg(X), sch = M.schulter[X];
    armZu(fig, X, [sch[0] + s * (0.86 * M.UA + 14 * M.f * Math.sin(t * 3.1 + seed + s)), sch[1] - 0.42 * M.OA + 26 * M.f * schlagK], s * 2.25, env * staerke, { knick: -s });
    if (env > 0.5) Z.hand[X] = 'offen';
  }
  return env;
}
/** Zum Weltpunkt schauen: erst die Augen, dann dreht der Kopf nach (höchstens ca. 30° im Bild, weit unter 70°). k = 0…1. */
export function schauZu(fig, ziel, k = 1) {
  if (k <= 0) return fig;
  const Z = fig.zustand, K = fig.knochen, kp = kopfPunkt(fig), m = fig.wurzel.scale.x, dx = (ziel[0] - kp[0]) / m, dy = (ziel[1] - kp[1]) / m;
  const ke = ease(Math.min(1, k * 2.4)), kh = ease(klemme((k - 0.22) / 0.78));
  Z.blick = mix2(Z.blick, [klemme(dx / 420, -1, 1), klemme(dy / 520, -0.8, 0.8)], ke);
  Z.dreh = mische(Z.dreh, klemme(dx / 700, -0.5, 0.5), kh);
  K.kopf.rotation.z += kh * klemme(-dx / 700, -1, 1) * 0.05 * (dy < -200 ? -1 : 1);
  return fig;
}
/** Mit Arm X auf einen Weltpunkt zeigen (Arm gestreckt, Zeigefinger wenn die Figur die Hand 'zeigen' hat). k = 0…1. */
export function zeigen(fig, X, ziel, k = 1) {
  if (k <= 0) return fig;
  const M = masse(fig), z = zuFigur(fig, ziel), sch = fig.punkte()['oberarm_' + X].p, l = Math.hypot(z[0] - sch[0], z[1] - sch[1]) || 1, r = [(z[0] - sch[0]) / l, (z[1] - sch[1]) / l];
  const weit = Math.min(l - 30 * M.f, (M.OA + M.UA) * 0.97);
  armZu(fig, X, [sch[0] + r[0] * weit, sch[1] + r[1] * weit], wv(r[0], r[1]), k);
  if (k > 0.5) { fig.zustand.hand[X] = 'zeigen'; if (r[1] > 0.2) fig.zustand.arm[X] = 'vor'; }
  return fig;
}
/** Hand X an einen Weltpunkt führen (Handfläche liegt dort). k = 0…1. opt: handWinkel (absolut), knick, hand ('faust' | 'offen' | …) */
export function greifen(fig, X, ziel, k = 1, { handWinkel = null, knick = 'tief', hand = null } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), z = zuFigur(fig, ziel), sch = fig.punkte()['oberarm_' + X].p, hw = handWinkel ?? wv(z[0] - sch[0], z[1] - sch[1]);
  armZu(fig, X, [z[0] - 40 * M.f * Math.sin(hw), z[1] + 40 * M.f * Math.cos(hw)], hw, k, { knick });
  if (hand && k > 0.6) fig.zustand.hand[X] = hand;
  return fig;
}
/**
 * Gegenstand fest in Hand X: Die Hand wird zur Faust, das Ding (THREE.Object3D mit Griff im Ursprung, in einer Welt-Ebene ohne
 * eigene Verschiebung) sitzt nach fertig(fig) genau in der Faust und dreht mit ihr. opt: winkel (zusätzliche Drehung),
 * versatz [quer, längs] in Figur-Pixeln, faust: false = Hand bleibt, wie sie ist. Ebene des Dings: eine unter der Figur → Finger liegen darüber.
 */
export function halten(fig, X, ding, { winkel = 0, versatz = [0, 0], faust = true } = {}) {
  if (faust) fig.zustand.hand[X] = 'faust';
  (fig.__haelt ??= []).push({ X, ding, winkel, versatz });
  return fig;
}
/** Winken mit Hand X neben dem Kopf. k = 0…1. */
export function winken(fig, t, X = 'L', k = 1) {
  if (k <= 0) return fig;
  const M = masse(fig), s = sg(X), sch = M.schulter[X];
  armZu(fig, X, [sch[0] + s * (0.8 * M.UA + 28 * M.f * Math.sin(t * 9)), sch[1] + 0.86 * (M.OA + M.UA) * 0.62], s * (2.95 - 0.22 * Math.sin(t * 9 - 0.7)), k, { knick: -s });
  if (k > 0.4) { fig.zustand.hand[X] = 'offen'; fig.zustand.arm[X] = 'vor'; }
  return fig;
}
/**
 * Schlag mit Faust X auf den Weltpunkt `ziel`, Treffer genau bei t0: Ausholen (0,36 s vorher) → Treffer → Ausschwingen (dauer).
 * Der Körper dreht mit, die Füße bleiben stehen. opt: seite, ziel, dauer, gummi (Arm dehnt sich bis zum Ziel).
 * Rückgabe { a: Ausholen 0…1, s: Schlag 0…1, hand: [x, y] Welt }.
 */
export function schlag(fig, t, t0, { seite = 'R', ziel, dauer = 0.6, gummi = false } = {}) {
  const a = weich(t, t0 - 0.36, t0 - 0.14) * (1 - weich(t, t0 - 0.09, t0 - 0.01)), s = easeAus(anteil(t, t0 - 0.09, t0)) * (1 - weich(t, t0 + 0.1, t0 + dauer));
  if (a <= 0 && s <= 0) return { a: 0, s: 0, hand: handPunkt(fig, seite) };
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, X = seite, zf = zuFigur(fig, ziel), d = Math.sign(zf[0] - M.schulter[X][0]) || sg(X);
  haltFuesse(fig, () => { K.becken.position.x += d * (-16 * a + 30 * s) * M.f; K.becken.rotation.z += d * (0.03 * a - 0.05 * s); K.brust.rotation.z += d * (0.1 * a - 0.13 * s); });
  const sch = fig.punkte()['oberarm_' + X].p;
  if (a > 0) armZu(fig, X, [sch[0] - d * 0.5 * M.UA, sch[1] - 0.1 * M.OA], wv(d, 0.15), a, { knick: 'tief' });
  if (s > 0) {
    const r = [zf[0] - sch[0], zf[1] - sch[1]], hw = wv(r[0], r[1]), zw = [zf[0] - 40 * M.f * Math.sin(hw), zf[1] + 40 * M.f * Math.cos(hw)];
    if (gummi) armZu(fig, X, mix2(fig.punkte()['hand_' + X].p, zw, s), hw, 1, { dehnbar: true, versetzt: false }); else armZu(fig, X, zw, hw, s, { versetzt: false });
    if (s > 0.25) Z.arm[X] = 'vor';
  }
  Z.hand[X] = 'faust';
  return { a, s, hand: handPunkt(fig, X) };
}
/**
 * Gummi-Arm (Ruffy): Arm X dehnt sich zwischen t0 und t1 sichtbar lang bis zum Weltpunkt `ziel` und schnappt zurück.
 * Ablauf: kurz ausholen → Faust schießt hinaus (leicht übers Ziel) → hält → schnappt zurück → federt nach.
 * Der Arm bleibt mit Schulter und Hand verbunden (Unterarm wird lang, Gummi-Ringe), die Hand ist eine Faust. Füße bleiben stehen.
 * opt: seite, ziel [x, y] | (t) => [x, y], t0, t1, halte (Anteil 0…1 der Zeit am Ziel).
 * Rückgabe { s: Dehnung 0…1, hand: [x, y] Welt, da: am Ziel, tDa: Zeit, zu der die Faust ankommt, tWeg: Zeit, zu der sie zurückschnappt }.
 * Geht mit jeder Figur, deren zustand.dehn es gibt (Ruffy, Ruffy Kind …); andere strecken den Arm nur normal aus.
 */
export function gummiArm(fig, t, { seite = 'R', ziel, t0, t1, halte = 0.35 } = {}) {
  const X = seite, nachT = t - t1, T = t1 - t0, tA = t0 + Math.min(0.18, T * 0.2), tR = t1 - Math.min(0.2, T * 0.22), tH = Math.max(tA + 0.08, tR - halte * T);
  if (t <= t0 || nachT > 0.45) return { s: 0, hand: handPunkt(fig, X), da: false, tDa: tH, tWeg: tR };
  const M = masse(fig), K = fig.knochen, Z = fig.zustand;
  const zw = typeof ziel === 'function' ? ziel(t) : ziel, zf = zuFigur(fig, zw), d = Math.sign(zf[0] - M.schulter[X][0]) || sg(X);
  const aus = weich(t, t0, tA) * (1 - weich(t, tA, tA + 0.07));
  let s = t < tA ? 0 : t < tH ? 1 + 0.07 * Math.sin(PI * anteil(t, tA, tH)) * (anteil(t, tA, tH) > 0.6 ? 1 : 0) - (1 - easeAus(anteil(t, tA, tH))) : t < tR ? 1 : t < t1 ? 1 - easeEin(anteil(t, tR, t1)) : 0;
  const feder = nachT > 0 ? Math.exp(-nachT * 9) * Math.sin(nachT * 38) : 0;
  haltFuesse(fig, () => { K.becken.position.x += d * (-14 * aus + 26 * Math.min(1, s)) * M.f; K.brust.rotation.z += d * (0.09 * aus - 0.12 * Math.min(1, s)) + 0.02 * feder; });
  const sch = fig.punkte()['oberarm_' + X].p;
  if (aus > 0) armZu(fig, X, [sch[0] - d * 0.5 * M.UA, sch[1] - 0.1 * M.OA], wv(d, 0.15), aus);
  if (s > 0) {
    const hw = wv(zf[0] - sch[0], zf[1] - sch[1]), zg = [zf[0] - 40 * M.f * Math.sin(hw), zf[1] + 40 * M.f * Math.cos(hw)];   // Handgelenk so, dass die Faust-Mitte am Ziel liegt
    const ruh = fig.punkte()['hand_' + X].p, p = mix2(ruh, zg, s);
    armZu(fig, X, p, hw, 1, { dehnbar: !!Z.dehn, versetzt: false, knick: 'tief' });
    Z.arm[X] = 'vor';
  }
  if (feder) { K['oberarm_' + X].rotation.z += 0.08 * feder * d; K['unterarm_' + X].rotation.z += 0.16 * feder * d; }
  if (t < t1 + 0.2) Z.hand[X] = 'faust';
  return { s: Math.min(1, s), hand: handPunkt(fig, X), da: t >= tH && t < tR, tDa: tH, tWeg: tR };
}
/**
 * Tragen: `traeger` trägt `getragener` (beide vorher mit einer Grundhaltung setzen, danach beide mit fertig()).
 * art 'liegend': der Getragene liegt quer vor der Brust auf beiden Unterarmen (Kopf zur Seite `seite`).
 * art 'sitzend': der Getragene (Kind) sitzt auf dem Unterarm der Seite `seite`.
 * Der Getragene gehört auf eine Ebene ÜBER dem Träger (seine Unterarme verschwinden unter dem Körper).
 */
export function tragen(traeger, getragener, { art = 'liegend', seite = 'L', hoehe = 0 } = {}) {
  const T = masse(traeger), G = masse(getragener), s = sg(seite), gw = getragener.wurzel, mg = gw.scale.x, KG = getragener.knochen;
  if (art === 'sitzend') {
    const sitz = zuWelt(traeger, [s * (Math.abs(T.schulter[seite][0]) + 20 * T.f), T.schulter[seite][1] - T.OA * 0.92 + hoehe]);
    gw.position.x = sitz[0]; gw.position.y = sitz[1] - (G.hueft.L[1] - 0.4 * G.OS) * mg; gw.rotation.z = 0;   // Füße hängen frei
    sitzen(getragener, sitz[1], 1, { haende: false });
    armZu(traeger, seite, [s * (Math.abs(T.schulter[seite][0]) + 8 * T.f), T.schulter[seite][1] - T.OA * 0.95 + hoehe - 34 * T.f], s * 1.45, 1, { knick: s });
    armZu(getragener, andere(seite), zuFigur(getragener, zuWelt(traeger, [s * 30 * T.f, T.schulter[seite][1] + 20 * T.f])), null, 1);   // hält sich an der Schulter fest
    traeger.zustand.arm[seite] = 'hinter';
    return traeger;
  }
  const mitte = zuWelt(traeger, [0, T.schulter.L[1] - T.OA * 0.82 + hoehe]);
  for (const X of SEITEN) {
    armZu(getragener, X, [sg(X) * (Math.abs(G.schulter[X][0]) + 24 * G.f), G.schulter[X][1] - (G.OA + G.UA) * 0.95], 0, 1, { knick: sg(X) });
    KG['unterschenkel_' + X].rotation.z += s * 0.5;                                                  // Unterschenkel hängen herunter
    armZu(traeger, X, [sg(X) * (Math.abs(T.schulter[X][0]) + 34 * T.f), T.schulter[X][1] - T.OA * 0.9 + hoehe - 30 * T.f], sg(X) * 1.5, 1, { knick: sg(X) });
  }
  KG.kopf.rotation.z += -s * 0.16; getragener.zustand.dreh = 0;
  gw.rotation.z = -s * (PI / 2 - 0.1);
  const q = dr([0, (G.becken[1] + 0.12 * G.hoehe) * mg], gw.rotation.z);
  gw.position.x = mitte[0] - q[0]; gw.position.y = mitte[1] - q[1];
  return traeger;
}

// ---------------------------------------------------------------- Abschluss je Bild
const GEWARNT = new Set();
/** Gelenke prüfen: Namen der Knochen, die über ihrer Grenze liegen (die Figur würde sie beim Zeichnen zurückstellen → Hand/Fuß verrutscht). */
export function pruefeGrenzen(fig) {
  const G = fig.grenzen ?? GRENZEN_STD, K = fig.knochen, aus = [];
  for (const n in K) { const g = G[n.split('_')[0]]; if (g && Math.abs(nw(K[n].rotation.z)) > g + 0.02) aus.push(n); }
  return aus;
}
/**
 * Figur zeichnen (statt fig.aktualisiere()): prüft die Gelenkgrenzen (Warnung in der Konsole, je Gelenk einmal), zeichnet,
 * setzt gehaltene Dinge in die Hand und ruft die Nachläufer (Schatten, Schraffur aus hilf_plus.js figur()).
 */
export function fertig(fig) {
  for (const n of pruefeGrenzen(fig)) {
    const key = (fig.name ?? fig.wurzel.name) + ':' + n;
    if (!GEWARNT.has(key)) { GEWARNT.add(key); console.warn(`bewegung_plus: Gelenk ${key} über der Grenze (${nw(fig.knochen[n].rotation.z).toFixed(2)}) – wird zurückgestellt`); }
  }
  fig.aktualisiere();
  if (fig.__haelt?.length) {
    const M = masse(fig), W = fig.punkte(), w = fig.wurzel;
    for (const h of fig.__haelt) {
      const b = W['hand_' + h.X], q = dr([h.versatz[0], -(38 * M.f) - h.versatz[1]], b.a), p = zuWelt(fig, [b.p[0] + q[0], b.p[1] + q[1]]);
      h.ding.position.x = p[0]; h.ding.position.y = p[1]; h.ding.rotation.z = b.a + w.rotation.z + h.winkel;
    }
  }
  for (const fn of fig.__nach ?? []) fn(fig);
  return fig;
}
