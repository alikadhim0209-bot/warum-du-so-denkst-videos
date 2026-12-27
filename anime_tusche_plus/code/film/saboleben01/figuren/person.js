// person.js – Baukasten für menschliche Nebenfiguren (flach 2D, Stil 3 Comic) mit dem Zoro-Skelett.
// Eine Figur = ein Parameter-Satz (Größe/Alter, Körperbau, Haut, Frisur, Kopfbedeckung, Gesicht, Oberteil, Unterteil,
// Schuhe, Zubehör, Farben). Fertige Sätze: besetzung.js → erstelle(name, stil, { x, y, massstab }).
//
//   const fig = erstellePerson(stil, satz, { x, y, massstab });
//   fig.wurzel (THREE.Group, innen nur Bone/Object3D) · fig.knochen · fig.drehe(name, rad) · fig.greife('L'|'R', [x, y], handWinkel)
//   fig.pose(name, staerke = 1, von = 'stehen')   Posen: fig.posen   (weich: staerke 0…1 blendet von → name)
//   fig.gesicht(name)                              Gesichter: fig.gesichter
//   fig.blick(dx, dy)  (−1…1) · fig.lider(wert)  (wie Zoro: Ruhe = Grundöffnung der Figur, 0 = zu) · fig.mund(0…1 | 'zu' | 'halb' | 'offen')
//   fig.zeige(name, an)  Zubehör ein/aus (fig.zubehoer = Namen) · fig.flackern(t) (Flamme) · fig.aktualisiere()
//   fig.dingDreh(name, rad | null)  Gegenstand in der Hand fest drehen (rad = Drehung zur Hand; null = wieder nach Pose)
//   Posen (Fassung 2): sitzen_stuhl (Sitz-Regel: Oberschenkel verkürzt auf der Sitzfläche, Unterschenkel senkrecht, Füße am Boden;
//   Sitzfläche = fig.sitzHoehe über dem Boden, × massstab) · arme_verschraenkt_breit (Unterarme übereinander, für breite Figuren;
//   Satz.posenErsatz = { arme_verschraenkt: 'arme_verschraenkt_breit' } tauscht eine Pose je Figur aus).
//
// Maße wie Zoro: Pixel bei 1080×1920, Ursprung = Mitte zwischen den Füßen, y nach oben, links der Figur = +x, Licht von links oben.
// Skelett (Namen wie Zoro): becken → bauch → brust → hals → kopf → kiefer · brust → oberarm_X → unterarm_X → hand_X →
//   finger_X_1..4_a/b/c, daumen_X_a/b · becken → oberschenkel_X → unterschenkel_X → fuss_X. Zusätze: lid_X, mund_offen (Bone),
//   rock, ding_X_<name> (Gegenstand in der Hand), ruecken_<name>, fluegel_X, flamme; Gesichts-Knoten (braue_X, iris_X, mund_<form>,
//   traenen) sind Object3D, damit bewegung2d.js sie nicht zurücksetzt.
// Posen-Tabellen: Knochen → Winkel (rad). Zusatz-Schlüssel: '<knochen>.kurz' (Verkürzung 0…1: Glied zeigt zur Kamera, ohne Scherung),
//   'becken.x' / 'becken.y' (Versatz in Figur-Pixeln). Kein Date.now/Math.random: alles fest.
import * as THREE from 'three';
import { Bau2D } from '../flach2d/bau2d.js';
import { kapsel, ellipse, strich, glied } from '../flach2d/form2d.js';
import { zeichneSchwert } from './schwerter.js';

const ZORO_HOEHE = 1541;                                   // Scheitel der Zoro-Figur (final) über dem Boden bei Maßstab 1

// ---------- Körperbau: Faktoren auf die Grundform (Zoro-Maße) ----------
export const BAU = {
  normal:    { schulter: 0.93, brust: 0.93, taille: 0.97, huefte: 0.97, arm: 0.84, unterarm: 0.86, hand: 0.94, bein: 0.9, beinAbst: 0.98, hals: 0.84, muskel: 0 },
  schmal:    { schulter: 0.85, brust: 0.84, taille: 0.86, huefte: 0.88, arm: 0.72, unterarm: 0.76, hand: 0.9, bein: 0.8, beinAbst: 0.92, hals: 0.74, muskel: 0 },
  muskuloes: { schulter: 1.14, brust: 1.1, taille: 0.94, huefte: 0.98, arm: 1.14, unterarm: 1.1, hand: 1.04, bein: 1.04, beinAbst: 1.04, hals: 1.04, muskel: 2 },
  weiblich:  { schulter: 0.78, brust: 0.8, taille: 0.66, huefte: 0.92, arm: 0.7, unterarm: 0.72, hand: 0.82, bein: 0.9, beinAbst: 0.9, hals: 0.64, muskel: 0, frau: true },
  kind:      { schulter: 0.78, brust: 0.78, taille: 0.84, huefte: 0.84, arm: 0.62, unterarm: 0.66, hand: 0.84, bein: 0.76, beinAbst: 0.84, hals: 0.7, muskel: 0 },
};
export const ALTER = {
  erwachsen: { lang: 1.04, rumpf: 1, kopf: 1, halsLang: 1 },
  gross:     { lang: 1.08, rumpf: 1.02, kopf: 0.97, halsLang: 1 },
  kind:      { lang: 0.72, rumpf: 0.8, kopf: 1.3, halsLang: 0.6 },
  kleinkind: { lang: 0.62, rumpf: 0.76, kopf: 1.42, halsLang: 0.5 },
};

// ---------- Posen ----------
// Schreibweise: Arm-Winkel „nach außen positiv“ (wird je Seite gespiegelt), Beine/Rumpf als echte Winkel (gegen den Uhrzeigersinn).
const FINGER = {
  locker: [(i) => -(0.1 + 0.03 * i), -0.28, -0.22, -0.15, -0.25],
  offen: [(i) => 0.07 * (i - 2.5), -0.04, -0.03, -0.55, -0.1],
  gespreizt: [(i) => 0.2 * (i - 2.5), 0.02, 0, -0.85, 0.1],
  faust: [(i) => 0.04 * (i - 2.5), 2.6, 0.7, 0.55, 0.2],
  halb: [(i) => -(0.12 + 0.03 * i), -0.75, -0.6, -0.1, -0.35],
  zeig: [(i) => (i === 1 ? 0 : 0.04 * (i - 2.5)), (i) => (i === 1 ? 0 : 2.6), (i) => (i === 1 ? 0 : 0.7), 0.5, 0.2],
};
function arm(X, oa, ua, ha = 0.12, finger = 'locker', kurz = null) {
  const s = X === 'L' ? 1 : -1, r = { ['oberarm_' + X]: s * oa, ['unterarm_' + X]: s * ua, ['hand_' + X]: s * ha };
  const [a, b, c, da, db] = FINGER[finger], w = (f, i) => (typeof f === 'function' ? f(i) : f);
  for (let i = 1; i <= 4; i++) { r[`finger_${X}_${i}_a`] = s * w(a, i); r[`finger_${X}_${i}_b`] = s * w(b, i); r[`finger_${X}_${i}_c`] = s * w(c, i); }
  r['daumen_' + X + '_a'] = s * da; r['daumen_' + X + '_b'] = s * db;
  if (kurz) { if (kurz[0] != null) r['oberarm_' + X + '.kurz'] = kurz[0]; if (kurz[1] != null) r['unterarm_' + X + '.kurz'] = kurz[1]; }
  return r;
}
const arme = (oa, ua, ha, finger, kurz) => ({ ...arm('L', oa, ua, ha, finger, kurz), ...arm('R', oa, ua, ha, finger, kurz) });
const bein = (X, os, us = 0, fu = 0, kurz = null) => {
  const r = { ['oberschenkel_' + X]: os, ['unterschenkel_' + X]: us, ['fuss_' + X]: fu };
  if (kurz) { if (kurz[0] != null) r['oberschenkel_' + X + '.kurz'] = kurz[0]; if (kurz[1] != null) r['unterschenkel_' + X + '.kurz'] = kurz[1]; }
  return r;
};

export const POSEN_ROH = {
  stehen: { ...arme(0.05, -0.09, 0.12, 'locker') },
  arme_verschraenkt: { ...arm('R', -0.27, -1.2, -0.35, 'halb', [0.74, 1]), ...arm('L', -0.27, -1.44, -0.35, 'halb', [0.74, 1]), brust: 0, kopf: 0 },
  arme_verschraenkt_breit: { ...arm('R', -0.3, -1.32, 0, 'locker', [0.6, 1]), ...arm('L', -0.3, -1.25, 0, 'faust', [0.8, 1]), brust: 0, kopf: 0 },   // Ellbogen vor dem Rumpf, rechter Unterarm oben, jede Hand am anderen Arm
  zeigen: { ...arm('R', 1.28, 0.2, 0, 'zeig'), ...arm('L', 0.08, -0.14, 0.12, 'locker'), brust: 0.03, kopf: 0.05 },
  hand_reichen: { ...arm('R', 0.5, 0.42, -0.1, 'offen', [0.82, 0.9]), ...arm('L', 0.05, -0.09, 0.12, 'locker'), brust: 0.03 },
  schwert_halten: { ...arm('R', 0.3, -1.0, 0, 'faust', [1, 0.9]), ding_R: 1.97, ...arm('L', 0.25, -0.7, 0, 'faust'),
    ...bein('L', 0.13, -0.05, -0.08), ...bein('R', -0.13, 0.05, 0.08), 'becken.y': -12, brust: -0.03, kopf: 0.02 },
  hieb: { ...arm('R', -0.25, -0.3, 0, 'faust'), ding_R: 0.6, ...arm('L', 0.75, 0.5, 0, 'faust'),
    ...bein('L', 0.4, -0.55, 0.15), ...bein('R', -0.3, 0.1, 0.2), 'becken.y': -34, 'becken.x': 30, becken: -0.04, brust: -0.1, kopf: 0.06 },
  erschrocken: { ...arme(0.72, 1.5, 0, 'gespreizt'), ...bein('L', 0.07, 0, -0.07), ...bein('R', -0.07, 0, 0.07), 'becken.y': -6, brust: 0, hals: 0, kopf: 0 },
  jubeln: { ...arme(2.5, 0.28, 0, 'gespreizt'), 'becken.y': 0, kopf: 0 },
  sitzen: { ...arme(0.1, -0.42, 0.1, 'locker', [1, 0.8]), ...bein('L', 0.04, -0.04, 0, [0.36, 1]), ...bein('R', -0.04, 0.04, 0, [0.36, 1]), 'becken.y': -243, 'rock.kurz': 0.62 },
  sitzen_stuhl: { ...arme(0.13, -0.5, 0.1, 'locker', [1, 0.6]), ...bein('L', 0.34, -0.34, 0, [0.34, 1]), ...bein('R', -0.34, 0.34, 0, [0.34, 1]), 'becken.y': -257, 'rock.kurz': 0.7 },
  sitzen_boden: { ...arme(0.16, -0.5, 0.1, 'locker', [1, 0.8]), ...bein('L', 1.22, -2.72, 0.6, [1, 0.92]), ...bein('R', -1.22, 2.72, -0.6, [1, 0.92]), 'becken.y': -688, 'rock.kurz': 0.2 },
  liegen: { ...arme(0.14, -0.1, 0.1, 'locker'), becken: Math.PI / 2, 'becken.y': -705, ...bein('L', 0.03), ...bein('R', -0.03) },
  treten: { ...arm('R', 0.45, -0.7, 0, 'faust'), ...arm('L', 0.8, 0.3, 0, 'faust'), ...bein('R', -0.95, 0.22, 0.5), ...bein('L', 0.06, -0.02, -0.14),
    becken: 0.1, brust: 0.06, kopf: -0.08, 'becken.x': 40, 'becken.y': -4 },
  tragen: { ...arme(0.5, -2.23, 0, 'halb', [1, 0.83]) },
  knien: { ...arme(0.1, -0.4, 0.1, 'locker', [1, 0.85]), ...bein('L', 0.03, -0.03, 0, [1, 0.09]), ...bein('R', -0.03, 0.03, 0, [1, 0.09]), 'becken.y': -384, 'rock.kurz': 0.56, 'fuss_L.kurz': 0.02, 'fuss_R.kurz': 0.02 },   // kniet aufrecht zur Kamera: Knie am Boden, Unterschenkel liegen dahinter (Füße unsichtbar)
  weinen: { ...arm('L', 0.5, -2.97, -0.26, 'halb', [0.3, 0.92]), ...arm('R', 0.04, -0.12, 0.1, 'locker'), brust: -0.03, hals: -0.03, kopf: -0.06, 'becken.y': -4 },
};

const ARM_KN = [];
for (const X of ['L', 'R']) {
  ARM_KN.push('oberarm_' + X, 'unterarm_' + X, 'hand_' + X, 'daumen_' + X + '_a', 'daumen_' + X + '_b');
  for (let i = 1; i <= 4; i++) for (const g of 'abc') ARM_KN.push(`finger_${X}_${i}_${g}`);
}
const POSE_KN = ['becken', 'bauch', 'brust', 'hals', 'kopf', ...ARM_KN, 'oberschenkel_L', 'unterschenkel_L', 'fuss_L', 'oberschenkel_R', 'unterschenkel_R', 'fuss_R', 'ding_L', 'ding_R'];
const KURZ_KN = ['oberarm_L', 'unterarm_L', 'oberarm_R', 'unterarm_R', 'oberschenkel_L', 'unterschenkel_L', 'oberschenkel_R', 'unterschenkel_R', 'fuss_L', 'fuss_R', 'rock'];
/** Vollständige Posen (jeder Schlüssel belegt), damit zwei Posen ohne Sprung gemischt werden können. */
export const POSEN = {};
for (const [name, roh] of Object.entries(POSEN_ROH)) {
  const p = {};
  for (const k of POSE_KN) p[k] = roh[k] ?? (/^(finger|daumen|oberarm|unterarm|hand)/.test(k) ? POSEN_ROH.stehen[k] : 0);
  for (const k of KURZ_KN) p[k + '.kurz'] = roh[k + '.kurz'] ?? 1;
  p['becken.x'] = roh['becken.x'] ?? 0; p['becken.y'] = roh['becken.y'] ?? 0;
  POSEN[name] = p;
}
export const POSEN_NAMEN = Object.keys(POSEN);

// ---------- Gesichter ----------
export const AUSDRUCK = {
  neutral:  { mund: 'neutral', br: 0, by: 0, lid: 1 },
  laecheln: { mund: 'laecheln', br: -0.05, by: 1.5, lid: 0.96 },
  grinsen:  { mund: 'grinsen', br: -0.03, by: 2, lid: 0.92 },
  ernst:    { mund: 'ernst', br: 0.2, by: -3, lid: 0.84 },
  wuetend:  { mund: 'wuetend', br: 0.5, by: -8, lid: 0.72, zorn: true },
  schreck:  { mund: 'schreck', br: -0.2, by: 13, lid: 1.3, iris: 0.6, schweiss: true },
  weinen:   { mund: 'weinen', br: -0.46, by: 4, lid: 0.55, traenen: true },
  arrogant: { mund: 'arrogant', br: 0.08, by: 3, lid: 0.6, schief: 0.14 },
  augen_zu: { mund: 'laecheln', br: -0.06, by: 1, lid: 0 },
};
export const GESICHTER_NAMEN = Object.keys(AUSDRUCK);

// ---------- Standardwerte eines Satzes ----------
const STANDARD = {
  hoehe: 1, alter: 'erwachsen', bau: 'normal', haut: 0xecbd96, linien: 1,
  kopf: {},
  frisur: { art: 'stachel', farbe: 0x2a2a30 },
  hut: null,
  gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'duenn', nase: 'normal', bart: null, brille: null, narbe: null, offen: 0.8 },
  oben: { art: 'tshirt', farbe: 0xf4f1ea },
  unten: { art: 'lang', farbe: 0x34363f },
  schuhe: { art: 'schuhe', farbe: 0x2a2a2e },
  zubehoer: [],
  ausdruck: 'neutral', pose: 'stehen',
};
const C3 = (h) => (h instanceof THREE.Color ? h.clone() : new THREE.Color(h));
const misch = (a, b, t) => C3(a).lerp(C3(b), t);
const hell = (h) => { const c = C3(h); return c.r + c.g + c.b; };
const SCH = [[0, 0], [1, 0], [1, 1]];                       // Platzhalter: Comic-Schatten wird aus der Form selbst gerechnet
const sp = (p) => p.map(([x, y]) => [-x, y]).reverse();     // spiegeln

export function erstellePerson(stil0, satz = {}, { x = 540, y = 230, massstab = 1 } = {}) {
  const S = { ...STANDARD, ...satz };
  for (const k of ['kopf', 'frisur', 'gesicht', 'oben', 'unten', 'schuhe']) S[k] = { ...STANDARD[k], ...(satz[k] ?? {}) };
  const PR = { ...(BAU[S.bau] ?? BAU.normal), ...(ALTER[S.alter] ?? ALTER.erwachsen), ...(S.masse ?? {}) };
  const LL = PR.lang, RL = PR.rumpf, KS = PR.kopf;
  const Ym = (v) => (v < 800 ? v * LL : v <= 1205 ? 800 * LL + (v - 800) * RL : 800 * LL + 405 * RL + (v - 1205) * PR.halsLang);
  const KY = Ym(1250), SCHEITEL = KY + 240 * KS;
  const groesse = (S.hoehe * ZORO_HOEHE) / SCHEITEL;
  const KF = Math.min(1.5, Math.max(0.75, Math.pow(groesse, -0.8))), LW = Math.min(1.4, Math.max(0.8, Math.pow(groesse, -0.5)));
  const stil = { ...stil0, kontur: (stil0.kontur ?? 0) * KF };
  const C = !!stil.schwarz, KONTUR = stil.kontur ? stil.konturFarbe : 0x2a2a30;

  const TWk = [[700, PR.huefte], [800, PR.huefte], [900, PR.taille], [1000, (PR.taille + PR.brust) / 2], [1090, PR.brust], [1170, PR.schulter],
    [1232, (PR.schulter + PR.hals) / 2], [1250, PR.hals], [1290, PR.hals]];
  const TW = (v) => { if (v <= TWk[0][0]) return TWk[0][1]; for (let k = 1; k < TWk.length; k++) if (v <= TWk[k][0]) { const [y0, f0] = TWk[k - 1], [y1, f1] = TWk[k]; return f0 + ((f1 - f0) * (v - y0)) / (y1 - y0); } return PR.hals; };
  const FEST = {};                                           // Gegenstände: eigener Maßstab um ihren Ankerpunkt
  const karte = (name, p) => {
    const fx = FEST[name];
    if (fx) { const m = karte(fx.wie, fx.o); return [m[0] + (p[0] - fx.o[0]) * fx.f, m[1] + (p[1] - fx.o[1]) * fx.f]; }
    const [u, v] = p, t = name.split('_'), art = t[0], s = t[1] === 'L' ? 1 : t[1] === 'R' ? -1 : 0;
    if (art === 'klinge') return karte('unterarm_' + t[1], p);
    if (art === 'becken' || art === 'bauch' || art === 'brust' || art === 'rock' || art === 'kette') return [u * TW(v), Ym(v)];
    if (art === 'hals') return v > 1250 ? [u * PR.hals, KY + (v - 1250) * KS] : [u * TW(v), Ym(v)];
    if (art === 'ruecken' || art === 'fluegel' || art === 'flamme') return [u * (0.5 + 0.5 * TW(1170)), Ym(v)];
    const dSch = 168 * s * (TW(1195) - 1);
    if (art === 'oberarm' || art === 'unterarm') {
      const ax = s * (168 + (22 * (1195 - v)) / 505), bl = art === 'oberarm' ? Math.min(1, Math.max(0, (1236 - v) / 130)) : 1;
      return [u + dSch + (u - ax) * ((art === 'oberarm' ? PR.arm : PR.unterarm) - 1) * bl, Ym(v)];
    }
    if (art === 'hand' || art === 'finger' || art === 'daumen' || art === 'ding') return [u + dSch + (u - s * 190) * (PR.hand - 1), Ym(690) + (v - 690) * (0.5 + 0.5 * PR.hand)];
    if (art === 'oberschenkel' || art === 'unterschenkel' || art === 'fuss' || art === 'schoss') {
      const c = s * 85, f = art === 'fuss' ? (PR.bein + 1) / 2 : PR.bein;
      return [c * PR.beinAbst + (u - c) * f, Ym(v)];
    }
    return [u * KS, KY + (v - 1250) * KS];                    // Kopf und alles daran
  };

  const b = new Bau2D(stil), K = b.K;
  b.wurzel.position.set(x, y, 0);
  b.wurzel.scale.setScalar(massstab * groesse);
  const mesh0 = b._mesh.bind(b), kn0 = b.knochen.bind(b);
  b._mesh = (k, pts, mat, order) => mesh0(k, pts.map((p) => karte(k.userData.nm ?? '', p)), mat, order);
  b.knochen = (n, e, r) => { const k = kn0(n, e, karte(n, r)); k.userData.nm = n; return k; };
  /** Knoten ohne Bone (Gesicht, Schalter): bewegung2d.js fasst nur Bones an. */
  const knoten = (n, e, r) => {
    const o = new THREE.Object3D(), m = karte(n, r), p = (e ?? b.wurzel).userData.rest;
    o.name = n; o.userData.rest = m; o.userData.nm = n;
    o.position.set(m[0] - p[0], m[1] - p[1], 0);
    (e ?? b.wurzel).add(o); K[n] = o;
    return o;
  };

  // ---------- Farben und kleine Helfer ----------
  const haut = S.haut;
  const LH = C ? misch(haut, 0x2a0c02, 0.74) : misch(haut, 0x7a3a1a, 0.4);           // Hautlinien
  const HS = misch(haut, 0x9a5630, 0.3), HS2 = misch(haut, 0x7a3c20, 0.42), HG = misch(haut, 0xffffff, 0.55);
  const falte = (h) => (hell(h) < 0.25 ? 0x4c4e5a : misch(h, 0x0b0a0c, C ? 0.8 : 0.4));
  const dunkler = (h, t = 0.3) => misch(h, 0x0b0a0c, t), heller = (h, t = 0.3) => misch(h, 0xffffff, t);
  const T = (k, pts, o = {}) => b.teil(k, pts, { schatten: SCH, ...o });
  const ln = (ref, pl, w, farbe, o) => b.clip(ref, strich(pl, w * LW), farbe, o);
  const fl = (k, pl, w, farbe, L) => b.flach(k, strich(pl, w * LW), farbe, L);
  const O = S.oben, U = S.unten, SHU = S.schuhe;
  /** Blüte (5 Blätter + Kern) als Muster auf ein Teil (O.blumen = { farbe, farbe2, mitte }). */
  const blume = (ref, [x, y], r, f, mitte = 0xf6d04a) => {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + 0.3 + x * 0.07; b.clip(ref, ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.47, r * 0.47, 0, 10), f); }
    b.clip(ref, ellipse(x, y, r * 0.3, r * 0.3, 0, 8), mitte);
  };
  const BLU = O.blumen ?? null;
  const hoseLang = U.art === 'lang', hoseKurz = U.art === 'kurz';
  const NACKT = ['nackt', 'weste', 'latzhose', 'mantel'].includes(O.art);           // Brust ist Haut
  const AERMEL = O.aermel ?? { tshirt: 'kurz', hemd: 'lang', anzug: 'lang', gi: 'weit', kimono: 'weit', mantel: 'lang', marine: 'kurz', kleid: 'kurz', leder: 'lang' }[O.art] ?? null;
  const SCHULTER_HAUT = NACKT && !AERMEL && O.art !== 'weste';                        // Arm geht ohne Naht in die Schulter über

  // ---------- Knochen (Ruhepose) ----------
  const becken = b.knochen('becken', null, [0, 810]);
  const bauch = b.knochen('bauch', becken, [0, 900]);
  const brust = b.knochen('brust', bauch, [0, 1010]);
  const hals = b.knochen('hals', brust, [0, 1205]);
  const kopf = b.knochen('kopf', hals, [0, 1250]);
  const kiefer = b.knochen('kiefer', kopf, [0, 1318]);
  const rock = b.knochen('rock', becken, [0, 846]);

  // ---------- Beine ----------
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', c = s * 85, kx = s * 82;
    const os = b.knochen('oberschenkel_' + X, becken, [c, 800]);
    const us = b.knochen('unterschenkel_' + X, os, [kx, 420]);
    const fu = b.knochen('fuss_' + X, us, [s * 80, 62]);
    const stiefel = SHU.art === 'stiefel', LD = falte(U.farbe ?? 0x333333);
    const prO = [[0, 68, 72], [0.25, 73, 70], [0.6, 64, 60], [0.86, 54, 53], [1, 52, 52]];                     // Oberschenkel: außen gewölbt, zum Knie schmaler
    const oR = T(os, glied([c, 800], [kx, 420], s > 0 ? prO : prO.map(([q, l, r]) => [q, r, l]), 9), { farbe: hoseLang ? U.farbe : haut, L: 6, glatt: 1, konturL: 5.5 });
    let uR;
    if (hoseLang) {
      const prU = [[0, 52, 52], [0.22, 56, 52], [0.6, 48, 44], [1, 43, 42]];
      uR = T(us, stiefel ? kapsel([kx, 430], [s * 81, 300], 55, 47) : glied([kx, 430], [s * 80, U.saum ?? 106], s > 0 ? prU : prU.map(([q, l, r]) => [q, r, l]), 8), { farbe: U.farbe, L: 7, glatt: stiefel ? 0 : 1, konturL: 5.5 });   // U.saum: Hosensaum höher (Brook: Knöchel frei)
      ln(oR, [[kx - 36, 474], [kx - 10, 458], [kx + 22, 468]], 2.8, LD);
      ln(oR, [[kx - 30, 508], [kx - 4, 496]], 2.4, LD);
      ln(oR, [[kx + 14, 560], [kx + 30, 520]], 2.4, LD);
      ln(uR, [[kx - 30, 396], [kx - 2, 386], [kx + 26, 392]], 2.6, LD);
      ln(uR, [[kx - 20, 330], [kx + 8, 318]], 2.2, LD);
      if (!stiefel) { ln(uR, [[kx - 26, 150], [kx + 4, 138], [kx + 26, 146]], 2.4, LD); ln(uR, [[kx - 50, 70], [kx + 50, 70]], 5, dunkler(U.farbe, 0.35)); }
    } else {
      const pr = [[0, 50, 50], [0.24, 57, 51], [0.6, 44, 39], [1, 31, 30]];
      uR = T(us, glied([kx, 430], [s * 80, 84], s > 0 ? pr : pr.map(([q, l, r]) => [q, r, l]), 8), { farbe: haut, L: 7, konturL: 5.5 });
      ln(oR, [[kx - 22, 452], [kx - 2, 444], [kx + 20, 452]], 2.2, LH);             // Knie
      ln(uR, [[kx - 14, 408], [kx + 2, 402], [kx + 16, 408]], 2, LH);
      ln(uR, [[kx - s * 6, 330], [kx - s * 2, 230]], 1.8, LH);                       // Schienbein
      ln(uR, [[kx + s * 38, 372], [kx + s * 46, 330], [kx + s * 40, 280]], 1.8, LH);  // Wade
      ln(oR, [[kx + s * 30, 560], [kx + s * 40, 500]], 1.8, LH); ln(oR, [[kx - 16, 470], [kx, 462], [kx + 16, 470]], 2, LH);
    }
    if (hoseKurz) {                                            // kurze Hose: Bein bis über das Knie, Saum
      const bis = U.bis ?? 500;
      const zack = []; if (U.fransen) for (let i = 0; i <= 12; i++) zack.push([c + 72 - 12 * i, bis + (i % 2 ? -12 : 6)]);
      const kR = T(os, U.fransen ? [[c - 79, 834], [c + 79, 834], ...zack] : [[c - 79, 834], [c + 79, 834], [c + 72, bis + 6], [c, bis], [c - 70, bis + 6]], { farbe: U.farbe, L: 6.4, glatt: U.fransen ? 0 : 1 });
      if (U.fransen) for (let i = 0; i < 12; i += 2) ln(kR, [[c + 66 - 12 * i, bis + 34], [c + 64 - 12 * i, bis + 8]], 1.8, LD);
      ln(kR, [[c - 40, 700], [c - 30, 600]], 2.4, LD); ln(kR, [[c + 30, 660], [c + 38, 560]], 2.4, LD);
      if (U.saum != null) { b.clip(kR, [[c - 90, bis + 34], [c + 90, bis + 34], [c + 90, bis - 10], [c - 90, bis - 10]], U.saum); ln(kR, [[c - 90, bis + 34], [c + 90, bis + 34]], 2.4, falte(U.saum)); }
      else ln(kR, [[c - 90, bis + 24], [c + 90, bis + 24]], 2.2, LD);
    }
    // ----- Fuß / Schuh -----
    const ax = s * 80, ay = 62, W = (u, v) => [ax + u * s, ay + v];
    if (stiefel) {
      const f = SHU.farbe, LDs = falte(f), dkl = hell(f) < 0.25;
      const spz = [[-50, 318], [-20, 323], [20, 323], [50, 318], [53, 250], [47, 170], [41, 100], [39, 52], [48, 22], [63, -8], [72, -32], [68, -53], [52, -62],
        [0, -64], [-38, -62], [-50, -54], [-51, -30], [-43, 2], [-40, 52], [-42, 100], [-48, 170], [-53, 250]].map(([u, v]) => W(u, v));
      const sR = T(fu, spz, { farbe: f, L: 8, glatt: 2 });
      b.clip(sR, [W(-90, -50), W(90, -50), W(90, -90), W(-90, -90)], dkl ? 0x2a2a2f : dunkler(f, 0.5));
      ln(sR, [W(-60, -50), W(80, -50)], 2.4, dkl ? 0x55555e : dunkler(f, 0.75));
      b.clip(sR, [W(-60, -50), W(-14, -50), W(-14, -80), W(-60, -80)], dkl ? 0x3a3a40 : dunkler(f, 0.4));
      ln(sR, [W(-34, -18), W(10, -4), W(54, -20)], 2.4, LDs);
      ln(sR, [W(-30, 74), W(6, 84), W(34, 70)], 2.6, LDs);
      ln(sR, [W(-26, 44), W(14, 54)], 2.2, LDs);
      ln(sR, [[ax - 38, ay + 296], [ax - 34, ay + 200], [ax - 30, ay + 120]], 3.2, dkl ? 0x6c7080 : heller(f, 0.35));
      if (SHU.rand != null) { b.clip(sR, [W(-70, 330), W(70, 330), W(70, 286), W(-70, 286)], SHU.rand); ln(sR, [W(-70, 286), W(70, 286)], 2.4, falte(SHU.rand)); }
      if (hoseLang) T(fu, [W(-55, 330), W(0, 336), W(55, 330), W(53, 314), W(0, 309), W(-53, 314)], { farbe: U.farbe, L: 8.5, glatt: 2, kontur: 0.6 });
    } else if (SHU.art === 'sandalen') {
      const fp = [[-33, 60], [0, 62], [33, 60], [35, 22], [50, -6], [62, -30], [60, -50], [48, -59], [0, -61], [-34, -59], [-46, -51], [-46, -28], [-39, 6]].map(([u, v]) => W(u, v));
      const fR = T(fu, fp, { farbe: haut, L: 8, glatt: 2, konturL: 5.5 });
      const rf = SHU.farbe ?? 0x6a4a2c;
      b.clip(fR, [W(-90, -49), W(90, -49), W(90, -90), W(-90, -90)], dunkler(rf, 0.25));              // Sohle
      ln(fR, [W(-70, -49), W(80, -49)], 2.2, 0x1a1210);
      for (const u of [-28, -10, 9, 28, 44]) ln(fR, [W(u, -36), W(u + 1, -48)], 1.8, LH);            // Zehen
      ln(fR, [W(-48, -14), W(2, -22), W(60, -12)], 9, rf);                                           // Riemen über den Zehen
      ln(fR, [W(2, -22), W(0, 30)], 7, rf);
      ln(fR, [W(-40, 34), W(40, 34)], 8, rf);                                                        // Knöchelriemen
      ln(fR, [W(-12, 58), W(-2, 46), W(10, 58)], 1.8, LH);                                           // Knöchel
    } else {
      const f = SHU.farbe, LDs = falte(f), dkl = hell(f) < 0.25;
      const pp = [[-40, 46], [0, 50], [40, 46], [42, 12], [58, -12], [68, -34], [65, -53], [52, -62], [0, -64], [-38, -62], [-50, -54], [-51, -30], [-44, 6]].map(([u, v]) => W(u, v));
      const sR = T(fu, pp, { farbe: f, L: 8, glatt: 2 });
      b.clip(sR, [W(-90, -50), W(90, -50), W(90, -90), W(-90, -90)], dkl ? 0x2a2a2f : dunkler(f, 0.5));
      ln(sR, [W(-60, -50), W(80, -50)], 2.2, dkl ? 0x55555e : dunkler(f, 0.75));
      ln(sR, [W(-32, -16), W(8, -4), W(52, -18)], 2.4, LDs);
      ln(sR, [W(-30, 26), W(0, 34), W(30, 26)], 2.4, LDs);
      if (!hoseLang) ln(sR, [W(-40, 40), W(40, 40)], 4, dkl ? 0x55555e : dunkler(f, 0.3));
    }
    // ----- Mantelschoß (hängt am Oberschenkel) -----
    if (O.schoss) {
      const bis = O.schoss.bis ?? 440, mf = O.farbe, md = O.innen ?? dunkler(mf, 0.25), ML = falte(mf);
      const pk = b.knochen('schoss_' + X, os, [c, 800]);
      const in0 = O.schoss.innen ?? 22, pp = [[in0, 834], [170, 834], [183, 700], [206, bis + 16], [120, bis + 4], [in0 + 8, bis], [in0 + 2, 640]].map(([u, v]) => [s * u, v]);
      const sR = T(pk, pp, { farbe: mf, L: 10.6, glatt: 1 });
      b.clip(sR, [[s * (in0 - 4), 838], [s * (in0 + 28), 838], [s * (in0 + 40), bis - 6], [s * (in0 + 4), bis - 6]], md);
      ln(sR, [[s * (in0 + 28), 834], [s * (in0 + 40), bis]], 2.6, ML);
      ln(sR, [[s * 122, 800], [s * 134, 620], [s * 152, bis + 30]], 2.6, ML);
      ln(sR, [[s * 88, 760], [s * 94, 600]], 2.2, ML);
      ln(sR, [[s * 30, bis + 16], [s * 202, bis + 30]], 2.4, ML);
      if (O.schoss.rand != null) b.clip(sR, [[s * 150, 834], [s * 240, 834], [s * 260, bis - 20], [s * 186, bis - 20], [s * 166, 700]], O.schoss.rand);
    }
  }

  // ---------- Becken ----------
  const beckenF = hoseLang || hoseKurz ? U.farbe : U.farbe ?? O.farbe;
  const hoR = T(becken, [[-158, 830], [158, 830], [161, 740], [150, 690], [40, 652], [0, 640], [-40, 652], [-150, 690], [-161, 740]], { farbe: beckenF, L: 10, glatt: 2, konturL: 5.9, ohneSchatten: true });
  if (hoseLang || hoseKurz) {
    fl(becken, [[0, 760], [2, 650]], 3.5, KONTUR, 10.5);
    for (const s of [-1, 1]) { ln(hoR, [[s * 48, 782], [s * 40, 700]], 2.6, falte(U.farbe)); ln(hoR, [[s * 100, 784], [s * 112, 716]], 2.4, falte(U.farbe)); }
  }
  // ---------- Rock / Kleid / langer Kimono (eigener Knochen: lässt sich für Sitzen/Knien verkürzen) ----------
  const RK = U.art === 'rock' ? { bis: U.bis ?? 640, weit: U.weit ?? 198, farbe: U.farbe, saum: U.saum, schuerze: U.schuerze } : O.rock ?? null;
  if (RK) {
    const f = RK.farbe ?? O.farbe, RL2 = falte(f), bis = RK.bis, w = RK.weit ?? 200;
    const lang = bis < 300;
    const pts = lang ? [[-166, 852], [166, 852], [178, 640], [172, 330], [156, bis + 8], [0, bis], [-156, bis + 8], [-172, 330], [-178, 640]]
      : [[-164, 852], [164, 852], [164 + (w - 164) * 0.36, 852 - (852 - bis) * 0.3], [164 + (w - 164) * 0.72, 852 - (852 - bis) * 0.66], [w, bis + 20], [w - 6, bis + 8], [w * 0.5, bis + 2], [0, bis], [-w * 0.5, bis + 2], [-w + 6, bis + 8], [-w, bis + 20], [-164 - (w - 164) * 0.72, 852 - (852 - bis) * 0.66], [-164 - (w - 164) * 0.36, 852 - (852 - bis) * 0.3]];
    const rR = T(rock, pts, { farbe: f, L: 10.2, glatt: 1 });
    if (lang) {                                               // Kimono: vordere Bahn liegt über, Saum
      ln(rR, [[40, 852], [64, 600], [84, bis]], 3, RL2);
      ln(rR, [[-110, 800], [-118, 560], [-112, 330]], 2.4, RL2);
      ln(rR, [[124, 760], [132, 520]], 2.2, RL2);
      ln(rR, [[-40, 420], [-44, 220]], 2.2, RL2);
      if (RK.saum != null) b.clip(rR, [[-200, bis + 40], [200, bis + 40], [200, bis - 20], [-200, bis - 20]], RK.saum);
      ln(rR, [[-170, bis + 40], [170, bis + 40]], 2.2, RL2);
      if (BLU) [[-112, 716, 19], [62, 668, 15], [-34, 590, 13], [124, 540, 19], [-132, 452, 15], [22, 420, 20], [104, 318, 14], [-84, 300, 19], [-8, 214, 13], [132, 196, 16], [-140, 186, 12], [56, 532, 10], [-70, 372, 10]]
        .forEach(([u, v, r], i) => { if (v > bis + 60) blume(rR, [u, v], r, i % 3 === 1 ? BLU.farbe2 ?? BLU.farbe : BLU.farbe, BLU.mitte); });
    } else {
      for (const [x0, x1] of [[-110, -140], [-50, -66], [14, 18], [70, 92], [124, 158]]) ln(rR, [[x0, 836], [(x0 + x1) / 2, (840 + bis) / 2], [x1, bis + 26]], 2.4, RL2);
      if (RK.saum != null) { b.clip(rR, [[-300, bis + 44], [300, bis + 44], [300, bis - 20], [-300, bis - 20]], RK.saum); ln(rR, [[-300, bis + 44], [300, bis + 44]], 2.2, falte(RK.saum)); }
      else ln(rR, [[-w, bis + 40], [0, bis + 26], [w, bis + 40]], 2.2, RL2);
      if (RK.schuerze != null) {                              // Schürze vorn
        const aR = T(rock, [[-84, 852], [84, 852], [96, bis + 50], [0, bis + 40], [-96, bis + 50]], { farbe: RK.schuerze, L: 10.3, glatt: 1, kontur: 0.7 });
        ln(aR, [[-40, 830], [-44, bis + 70]], 2, falte(RK.schuerze)); ln(aR, [[36, 820], [42, bis + 80]], 2, falte(RK.schuerze));
      }
    }
  }

  // ---------- Kopfform (wird schon für den Kinnschatten am Hals gebraucht) ----------
  // kinn: 'kantig' (Standard, wie Zoro) | 'weich' (gerundete Ecken) | 'rund' (rundes Kinn, runde Wangen: Kinder, Frauen, Ruffy)
  const G = { cw: 24, cy: 1280, jx: 76, jy: 1330, glatt: 1, mb: 0, kinn: 'kantig', ...S.kopf };
  const RUND = G.kinn === 'rund', WEICH = G.kinn === 'weich';
  if (RUND) { G.cw = 12; G.jx = 75; G.jy = G.cy + 62; G.glatt = 2; }
  const BR = G.breit ?? 1;                                 // Gesicht breiter (Faktor auf die Breite der Kopfform, Ruffy 18.12.)
  if (BR !== 1) G.jx *= BR;
  if (WEICH) G.glatt = 2;
  const GM = [(G.cw + G.jx) / 2 + G.mb, (G.cy + G.jy) / 2];
  const kinnRechts0 = RUND ? [[10, G.cy], [30, G.cy + 5], [49, G.cy + 18], [64, G.cy + 38], [G.jx, G.jy]]
    : WEICH ? [[G.cw * 0.7, G.cy], [G.cw + 8, G.cy + 4], GM, [G.jx, G.jy]] : [[G.cw, G.cy], [G.cw, G.cy], GM, [G.jx, G.jy]];
  const kinnRechts = BR === 1 ? kinnRechts0 : kinnRechts0.map(([u, v], i, a) => [i === a.length - 1 ? u : u * BR, v]);

  // ---------- Hals ----------
  {
    const q = KS / PR.hals;
    const kr = kinnRechts.filter((pt, i) => i === 0 || pt[0] !== kinnRechts[i - 1][0]).map(([u, v]) => [u, v - 1]);
    const kinn = [...[...kr, [G.jx + 3, G.jy + 10]].reverse().map(([u, v]) => [-u, v]), ...kr, [G.jx + 3, G.jy + 10]].map(([u, v]) => [u * q, v]);
    const unterKinn = (dy) => [...kinn, ...kinn.slice().reverse().map(([u, v]) => [u * 0.96, v - dy])];
    const trapez = PR.muskel >= 2 || NACKT;
    const hp = trapez ? [[-57, 1300], [-58, 1250], [-82, 1236], [-122, 1220], [-136, 1208], [0, 1096], [136, 1208], [122, 1220], [82, 1236], [58, 1250], [57, 1300]]
      : [[-57, 1300], [-58, 1252], [-66, 1238], [-88, 1226], [-116, 1214], [0, 1096], [116, 1214], [88, 1226], [66, 1238], [58, 1252], [57, 1300]];
    const hsR = b.teil(hals, hp, { farbe: haut, L: 11, glatt: 2, schatten: unterKinn(26), wurf: { schwarz: unterKinn(5), schraffur: unterKinn(11).map(([u, v]) => [u, v - 5]) } });
    if (S.linien > 0) for (const s of [-1, 1]) {
      ln(hsR, [[s * 36, 1272], [s * 25, 1242], [s * 10, 1222]], 2.4, LH);
      if (!trapez) ln(hsR, [[s * 60, 1244], [s * 84, 1230]], 1.8, LH);
      if (trapez) ln(hsR, [[s * 58, 1266], [s * 86, 1240], [s * 124, 1222]], 2.2, LH);
    }
    if (S.gesicht.narbe === 'naehte') {                        // Naht rund um den Hals
      ln(hsR, [[-70, 1252], [0, 1246], [70, 1252]], 2.6, 0x1a1210);
      for (let u = -48; u <= 48; u += 16) ln(hsR, [[u - 3, 1258], [u + 3, 1240]], 2.2, 0x1a1210);
    }
  }

  // ---------- Oberkörper ----------
  const TH = [[54, 1229], [104, 1214], [152, 1204], [200, 1178], [212, 1140], [194, 1084], [172, 1000], [158, 900], [155, 822]];
  const torsoForm = (ausschnitt, unten = 822) => {
    const r = TH.map(([u, v]) => [u, v === 822 ? unten : v]), li = r.map(([u, v]) => [-u, v]), re = r.slice().reverse();
    return [li[0], ...li, li[li.length - 1], re[0], ...re, re[re.length - 1], ...ausschnitt];
  };
  const AUS = { v: (t = 1124) => [[0, t], [0, t]], rund: () => [[40, 1210], [20, 1198], [0, 1194], [-20, 1198], [-40, 1210]], hoch: () => [[30, 1238], [0, 1242], [-30, 1238]] };
  const brustFalten = (tR, f) => {
    const LS = falte(f);
    for (const s of [-1, 1]) {
      ln(tR, [[s * 176, 1112], [s * 144, 1092], [s * 120, 1086]], 2.8, LS);
      ln(tR, [[s * 170, 1074], [s * 146, 1058]], 2.4, LS);
      ln(tR, [[s * 158, 1010], [s * 140, 960]], 2.4, LS);
      if (PR.frau) ln(tR, [[s * 30, 1092], [s * 70, 1070], [s * 116, 1082], [s * 136, 1106]], 2.4, LS);       // Brustlinie
      else if (PR.muskel >= 1) ln(tR, [[s * 122, 1108], [s * 74, 1092], [s * 28, 1102]], 2.4, LS);
    }
    ln(tR, [[-120, 900], [-108, 860]], 2.2, LS); ln(tR, [[96, 910], [110, 850]], 2.2, LS);
  };
  /** nackter Oberkörper (Haut) mit Muskeln je nach Stufe 0…2 */
  const hautTorso = (stufe) => {
    const torso = [[-58, 1244], [-58, 1244], [-82, 1236], [-122, 1220], [-166, 1208], [-192, 1202], [-206, 1188], [-213, 1166], [-212, 1140], [-206, 1084], [-184, 1000], [-160, 900], [-154, 822], [-154, 822],
      [154, 822], [154, 822], [160, 900], [184, 1000], [206, 1084], [212, 1140], [213, 1166], [206, 1188], [192, 1202], [166, 1208], [122, 1220], [82, 1236], [58, 1244], [58, 1244]];
    const tR = T(brust, torso, { farbe: haut, L: 12, glatt: 2, konturL: 10.5 });
    const st = stufe >= 2 ? 1 : stufe >= 1 ? 0.8 : 0.55;
    for (const s of [-1, 1]) {
      ln(tR, [[s * 82, 1214], [s * 44, 1200], [s * 10, 1198]], 2.8, LH);                                    // Schlüsselbein
      const pk = [[s * 132, 1128], [s * 112, 1090], [s * 76, 1068], [s * 36, 1066], [s * 6, 1082]];           // Brustmuskel
      if (stufe >= 1) b.clip(tR, [...pk, ...pk.slice().reverse().map(([u, v]) => [u * 0.97, v - 14])], HS);
      ln(tR, pk, stufe >= 2 ? 3.8 : 2.8, LH);
      if (stufe >= 1) ln(tR, [[s * 132, 1128], [s * 136, 1162], [s * 124, 1192]], 2.4, LH);
      if (s < 0 && stufe >= 1) ln(tR, [[-96, 1160], [-70, 1172], [-42, 1170]], 6, HG);
      if (stufe >= 0.5) {
        const reihen = stufe >= 2 ? [[1064, 1022, 44], [1020, 982, 42], [980, 944, 40], [942, 906, 36]] : [[1058, 1010, 42], [1008, 962, 40], [960, 914, 36]];
        for (const [y0, y1, w] of reihen) {
          if (stufe >= 2) b.clip(tR, [[s * 5, y1 + 9], [s * w * 0.55, y1 + 11], [s * w, y1 + 8], [s * w, y1 - 1], [s * w * 0.55, y1 + 1], [s * 5, y1 - 1]], HS);
          ln(tR, [[s * 5, y1 + 1], [s * w * 0.55, y1 + 2], [s * w, y1]], 2.6 * st, LH);
        }
        if (stufe >= 1) ln(tR, [[s * 46, 1064], [s * 44, 990], [s * 40, 930], [s * 34, 880]], 2.6 * st, LH);
        if (stufe >= 2) {
          b.clip(tR, [[s * 46, 1062], [s * 58, 1050], [s * 54, 960], [s * 42, 900], [s * 40, 930], [s * 44, 990]], HS);
          for (const [yy, l] of [[1052, 30], [1028, 28], [1004, 24]]) ln(tR, [[s * 122, yy + 6], [s * (120 - l), yy - 2], [s * 122, yy - 8]], 2.2, LH);
          ln(tR, [[s * 62, 1004], [s * 80, 950], [s * 86, 880]], 2.4, LH);
          ln(tR, [[s * 214, 1096], [s * 186, 1020], [s * 166, 940]], 2.6, LH);
        }
        ln(tR, [[s * 96, 900], [s * 60, 850], [s * 30, 830]], 2.4, LH);                                     // Hüftlinie
      } else ln(tR, [[s * 150, 1010], [s * 142, 940]], 2, LH);
    }
    ln(tR, [[0, 1186], [0, 1100]], 2.2, LH);
    if (stufe >= 0.5) ln(tR, [[0, 1070], [0, 900]], 2.2 * (stufe >= 1 ? 1 : 0.8), LH); else ln(tR, [[0, 1040], [0, 960]], 1.8, LH);
    ln(tR, [[-6, 1190], [0, 1184], [6, 1190]], 2, LH);
    ln(tR, [[-4, 884], [0, 878], [4, 884]], 2.2, LH);                                                       // Nabel
    return tR;
  };
  let tR = null;
  const brustZeichen = (r) => { if (!S.brustZeichen) return; const f = S.brustZeichen.farbe ?? 0x23262e;
    ln(r, [[-34, 1150], [34, 1152]], 9, f); ln(r, [[-22, 1128], [22, 1129]], 6, f); ln(r, [[-28, 1106], [30, 1108]], 7, f); ln(r, [[0, 1166], [0, 1100]], 5, f); };
  const of = O.farbe, OL = falte(of ?? 0xffffff);
  if (O.art === 'nackt') {
    tR = hautTorso(O.muskel ?? PR.muskel); brustZeichen(tR);
  } else if (O.art === 'weste' || O.art === 'mantel') {
    // offene Weste / offener langer Mantel: Haut in der Mitte, zwei Hälften darüber
    tR = hautTorso(O.muskel ?? Math.max(1, PR.muskel));
    const mantel = O.art === 'mantel', unten = mantel ? 816 : O.bis ?? 846, off = O.offen ?? (mantel ? 84 : 66);
    const md = O.innen ?? dunkler(of, 0.3);
    if (mantel) T(brust, [[-116, 1222], [-96, 1286], [-40, 1262], [0, 1258], [40, 1262], [96, 1286], [116, 1222], [62, 1240], [0, 1246], [-62, 1240]], { farbe: O.kragen ?? md, L: 10.9, glatt: 1 });
    for (const s of [-1, 1]) {
      const m0 = mantel ? [[-140, 1234], [-170, 1222], [-204, 1204], [-213, 1176], [-215, 1140], [-206, 1084], [-188, 1000], [-166, 900], [-161, unten], [-161, unten], [-off, unten], [-off, unten], [-(off + 20), 960], [-(off + 40), 1100]]
        : [[-124, 1232], [-160, 1222], [-196, 1206], [-212, 1176], [-214, 1140], [-204, 1084], [-184, 1000], [-164, 900], [-160, unten], [-160, unten], [-off, unten], [-off, unten], [-(off + 14), 960], [-(off + 30), 1100]];
      const mR = T(brust, s < 0 ? m0 : sp(m0), { farbe: of, L: 12.5, glatt: 1 });
      if (mantel) {
        const rev = [[-140, 1234], [-(off + 40), 1100], [-(off + 20), 960], [-off, unten], [-(off + 34), unten], [-(off + 54), 980], [-(off + 72), 1120], [-172, 1222]];
        const rv = T(brust, s < 0 ? rev : sp(rev), { farbe: md, L: 12.6, glatt: 1, kontur: 0.6 });
        ln(rv, [[s * (off + 70), 1200], [s * (off + 40), 1000], [s * (off + 20), 840]], 2.2, falte(md));
        if (O.kragenHoch) {                                   // hoher, ausgestellter Kragen neben dem Hals
          const kr = [[-96, 1226], [-150, 1232], [-176, 1296], [-150, 1330], [-112, 1300], [-92, 1262]];
          const kR = T(brust, s < 0 ? kr : sp(kr), { farbe: of, L: 12.7, glatt: 1 });
          b.clip(kR, (s < 0 ? [[-96, 1226], [-112, 1300], [-150, 1330], [-128, 1290], [-110, 1250]] : sp([[-96, 1226], [-112, 1300], [-150, 1330], [-128, 1290], [-110, 1250]])), O.kragen ?? md);
        }
      } else {
        ln(mR, [[s * (off + 8), unten + 6], [s * (off + 22), 960], [s * (off + 38), 1100], [s * 130, 1226]], 5, md);        // Blende
        if (O.knoepfe != null && s > 0) for (const yy of [1060, 980, 900]) { const kn = T(brust, ellipse(s * (off + 30), yy, 9, 9), { farbe: O.knoepfe, L: 12.6, kontur: 0.5 }); b.clip(kn, ellipse(s * (off + 28), yy + 2, 3, 3), heller(O.knoepfe, 0.5)); }
      }
      ln(mR, [[s * 182, 1092], [s * 162, 1040], [s * 152, 960]], 2.8, OL);
      ln(mR, [[s * 196, 1060], [s * 178, 1010]], 2.4, OL);
      ln(mR, [[s * 140, 1000], [s * 136, 880]], 2.4, OL);
      ln(mR, [[s * 150, unten + 14], [s * (off + 4), unten + 12]], 2.2, OL);
      if (!mantel) { ln(mR, [[s * 166, unten + 7], [s * (off + 2), unten + 5]], 6, md); ln(mR, [[s * 136, 1226], [s * 176, 1204], [s * 200, 1170], [s * 204, 1120]], 5, md); }   // Saum unten und am Armloch
    }
  } else if (O.art === 'latzhose') {
    tR = hautTorso(O.muskel ?? PR.muskel);
    const lf = U.farbe, LL2 = falte(lf);
    const bund = T(brust, [[-160, 880], [160, 880], [156, 820], [-156, 820]], { farbe: lf, L: 12.3, glatt: 1 });
    const lz = T(brust, [[-84, 1112], [84, 1112], [104, 870], [-104, 870]], { farbe: lf, L: 12.5, glatt: 1 });
    ln(lz, [[-78, 1096], [78, 1096]], 2.2, LL2);
    b.clip(lz, [[-40, 1040], [40, 1040], [36, 960], [0, 946], [-36, 960]], dunkler(lf, 0.18)); ln(lz, [[-40, 1040], [40, 1040], [36, 960], [0, 946], [-36, 960], [-40, 1040]], 2.2, LL2);   // Tasche
    ln(bund, [[-160, 868], [160, 868]], 2, LL2);
    for (const s of [-1, 1]) {
      const tr = T(brust, strich([[s * 74, 1104], [s * 96, 1176], [s * 112, 1226]], 30), { farbe: lf, L: 12.4, kontur: 0.8 });
      ln(tr, [[s * 82, 1104], [s * 104, 1176], [s * 120, 1226]], 1.8, LL2);
      const kn = T(brust, ellipse(s * 70, 1088, 10, 10), { farbe: O.knoepfe ?? 0xd9b24a, L: 12.6, kontur: 0.5 });
      b.clip(kn, ellipse(s * 68, 1090, 3.4, 3.4), 0xfff2c0);
    }
  } else {
    // geschlossene Oberteile
    const art = O.art;
    const aus = art === 'gi' || art === 'kimono' ? AUS.v(O.tief ?? 1096) : art === 'anzug' ? AUS.v(1012) : art === 'hemd' || art === 'marine' ? AUS.v(1150) : art === 'leder' ? AUS.hoch() : O.ausschnitt === 'v' ? AUS.v(1150) : AUS.rund();
    const unten = art === 'anzug' || art === 'leder' ? 770 : O.bis ?? 822;
    if (art === 'anzug') {                                    // Hemd und Krawatte unter der Jacke
      const hf = O.hemd ?? 0xf4f1ea;
      const hR = T(brust, [[-70, 1238], [70, 1238], [52, 1000], [-52, 1000]], { farbe: hf, L: 11.5, kontur: 0, ohneSchatten: true });
      ln(hR, [[10, 1180], [8, 1010]], 2, falte(hf));
      if (O.krawatte != null) {
        const kf = O.krawatte;
        T(brust, [[-13, 1196], [13, 1196], [17, 1060], [0, 1026], [-17, 1060]], { farbe: kf, L: 11.7, glatt: 1, kontur: 0.7 });
        T(brust, [[-15, 1222], [15, 1222], [11, 1194], [-11, 1194]], { farbe: kf, L: 11.8, glatt: 1, kontur: 0.7 });
      }
      for (const s of [-1, 1]) T(brust, [[s * 5, 1220], [s * 48, 1240], [s * 54, 1212], [s * 24, 1192]], { farbe: hf, L: 12.7, kontur: 0.6, ohneSchatten: true });   // Hemdkragen
    }
    tR = T(brust, torsoForm(aus, unten), { farbe: of, L: 12, glatt: 2 });
    brustFalten(tR, of);
    if (O.bauch) { ln(tR, [[-134, 1000], [-112, 930], [-60, 890], [0, 878], [60, 890], [112, 930], [134, 1000]], 2.8, OL); b.clip(tR, [[-112, 930], [-60, 890], [0, 878], [60, 890], [112, 930], [60, 876], [0, 864], [-60, 876]], dunkler(of, 0.16)); }   // runder Bauch: Bogen über dem Gürtel
    if (art === 'tshirt') {
      ln(tR, [[-170, unten + 16], [0, unten + 12], [170, unten + 16]], 2, OL);
      const kb = O.kragen ?? dunkler(of, 0.16);
      if (O.streifen != null) for (let yy = 1190; yy > 830; yy -= 56) b.clip(tR, [[-260, yy], [260, yy], [260, yy - 26], [-260, yy - 26]], O.streifen);
      ln(tR, O.ausschnitt === 'v' ? [[-52, 1224], [0, 1140], [52, 1224]] : [[-46, 1216], [-22, 1196], [0, 1190], [22, 1196], [46, 1216]], 8, kb);
      if (O.knoepfe != null) for (const yy of [1160, 1120, 1080]) b.clip(tR, ellipse(0, yy, 6, 6), O.knoepfe);
    } else if (art === 'hemd' || art === 'marine') {
      ln(tR, [[0, 1150], [0, unten]], 2.4, OL);                                                               // Knopfleiste
      if (art === 'hemd') for (const yy of [1110, 1040, 970, 900]) b.clip(tR, ellipse(8, yy, 5, 5), O.knoepfe ?? dunkler(of, 0.45));
      for (const s of [-1, 1]) {
        if (art === 'hemd') T(brust, [[s * 2, 1150], [s * 50, 1236], [s * 70, 1214], [s * 36, 1146]], { farbe: O.kragen ?? of, L: 12.6, glatt: 1, kontur: 0.75 });
        else {                                                // Matrosenkragen mit weißem Streifen
          const kR = T(brust, [[s * 2, 1140], [s * 46, 1236], [s * 150, 1212], [s * 132, 1150], [s * 60, 1120]], { farbe: O.kragen ?? 0x2f4f8a, L: 12.6, glatt: 1, kontur: 0.75 });
          ln(kR, [[s * 16, 1136], [s * 62, 1134], [s * 122, 1160], [s * 138, 1204]], 3, 0xf4f1ea);
        }
      }
      if (art === 'marine') {                                 // Halstuch mit Knoten
        const tf = O.tuch ?? 0x2f4f8a;
        T(brust, [[-12, 1130], [-34, 1050], [-14, 1040], [0, 1112]], { farbe: tf, L: 12.62, glatt: 1, kontur: 0.7 });
        T(brust, [[12, 1130], [30, 1056], [12, 1044], [0, 1112]], { farbe: tf, L: 12.63, glatt: 1, kontur: 0.7 });
        T(brust, ellipse(0, 1132, 15, 13), { farbe: tf, L: 12.64, kontur: 0.7 });
      }
    } else if (art === 'anzug') {
      const rf = O.revers ?? dunkler(of, 0.22);
      for (const s of [-1, 1]) {
        const rv = T(brust, [[s * 52, 1232], [s * 98, 1160], [s * 60, 1122], [s * 76, 1104], [s * 6, 1010], [s * 30, 1120]], { farbe: rf, L: 12.6, glatt: 0, kontur: 0.7 });
        ln(rv, [[s * 60, 1122], [s * 92, 1150]], 2, falte(rf));
        ln(tR, [[s * 150, 800], [s * 100, 796]], 2.4, OL);                                                    // Taschenklappe
      }
      ln(tR, [[4, 1010], [10, 770]], 2.6, OL);
      for (const yy of [960, 890]) { const kn = T(brust, ellipse(14, yy, 8, 8), { farbe: O.knoepfe ?? dunkler(of, 0.5), L: 12.65, kontur: 0.45 }); b.clip(kn, ellipse(12, yy + 2, 2.6, 2.6), heller(of, 0.4)); }
      if (O.tuch != null) T(brust, [[-136, 1118], [-112, 1132], [-96, 1112], [-104, 1100], [-130, 1100]], { farbe: O.tuch, L: 12.65, kontur: 0.5 });
    } else if (art === 'gi' || art === 'kimono') {
      const kf = O.kragen ?? (hell(of) > 2.2 ? misch(of, 0x8a8478, 0.3) : heller(of, 0.14)), tief = O.tief ?? 1096;
      if (O.unter != null) T(brust, [[-64, 1238], [64, 1238], [0, tief - 30]], { farbe: O.unter, L: 11.5, kontur: 0, ohneSchatten: true });
      const k1 = T(brust, strich([[-58, 1236], [-34, 1164], [-14, tief - 8]], 25, 3), { farbe: kf, L: 12.55, kontur: 0.7, ohneSchatten: true });       // rechte Seite (liegt unten)
      const k2 = T(brust, strich([[58, 1236], [16, 1150], [-36, 1052], [-118, 890]], 25, 3), { farbe: kf, L: 12.6, kontur: 0.7, ohneSchatten: true }); // linke Seite (liegt oben)
      ln(k2, [[50, 1236], [8, 1150], [-44, 1052], [-120, 902]], 1.8, falte(kf));
      ln(k1, [[-50, 1236], [-20, 1164]], 1.8, falte(kf));
      ln(tR, [[-100, 920], [-50, 1040]], 2.2, OL);
      if (BLU) [[-124, 1104, 16], [120, 1062, 18], [98, 944, 14], [-142, 982, 14], [142, 1164, 12], [-96, 1010, 10]].forEach(([u, v, r], i) => blume(tR, [u, v], r, i % 3 === 1 ? BLU.farbe2 ?? BLU.farbe : BLU.farbe, BLU.mitte));
      if (O.muster != null) for (const [u, v] of [[-120, 1100], [120, 1060], [96, 940], [-140, 980], [140, 1160]]) for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + 0.3; b.clip(tR, ellipse(u + Math.cos(a) * 9, v + Math.sin(a) * 9, 6, 6, 0, 10), O.muster); }
    } else if (art === 'leder') {
      const LD2 = falte(of);
      ln(tR, [[-30, 1238], [-44, 1100], [-40, 780]], 2.8, LD2);                                               // doppelreihige Front
      ln(tR, [[30, 1238], [64, 1150], [60, 780]], 2.2, LD2);
      for (const yy of [1150, 1080, 1010, 940]) for (const u of [-18, 38]) { const kn = T(brust, ellipse(u, yy, 8, 8), { farbe: O.knoepfe ?? 0xc9a23a, L: 12.6, kontur: 0.45 }); b.clip(kn, ellipse(u - 2, yy + 2, 2.6, 2.6), 0xfff2c0); }
      const kr = T(brust, [[-60, 1228], [0, 1222], [60, 1228], [56, 1276], [0, 1270], [-56, 1276]], { farbe: of, L: 12.7, glatt: 1, kontur: 0.8 });   // Stehkragen
      ln(kr, [[0, 1270], [0, 1224]], 2.2, LD2);
      for (const s of [-1, 1]) {                              // Schulterstücke
        const sR = T(brust, [[s * 110, 1222], [s * 170, 1218], [s * 222, 1188], [s * 214, 1160], [s * 150, 1180], [s * 110, 1196]], { farbe: O.schulter ?? misch(of, 0x555866, 0.35), L: 12.7, glatt: 1, kontur: 0.8 });
        ln(sR, [[s * 120, 1204], [s * 204, 1176]], 2, LD2);
      }
    }
    if (art === 'kleid') {
      if (O.kragen != null) for (const s of [-1, 1]) T(brust, [[s * 3, 1198], [s * 34, 1220], [s * 56, 1202], [s * 38, 1180], [s * 10, 1182]], { farbe: O.kragen, L: 12.6, glatt: 1, kontur: 0.6, ohneSchatten: true });
      if (O.streifen != null) for (let u = -190; u <= 190; u += 44) b.clip(tR, [[u, 1260], [u + 16, 1260], [u + 16, 800], [u, 800]], O.streifen);
    }
  }

  // ---------- Gürtel / Obi / Schärpe (am Becken) ----------
  const GU = S.guertel;
  if (GU) {
    const gf = GU.farbe, GL = falte(gf), y0 = GU.y0 ?? 800, y1 = GU.y1 ?? 884;
    const gR = T(becken, [[-166, y1], [0, y1 + 6], [166, y1], [168, y0], [0, y0 - 6], [-168, y0]], { farbe: gf, L: 14, glatt: 1 });
    ln(gR, [[-170, y1 - 14], [170, y1 - 16]], 2.2, GL);
    if (y1 - y0 > 60) { ln(gR, [[-170, y0 + 14], [170, y0 + 12]], 2.2, GL); for (const u of [-110, -40, 30, 100]) ln(gR, [[u, y1 - 4], [u + 8, (y0 + y1) / 2], [u + 4, y0 + 6]], 2, GL); }
    if (GU.art === 'knoten') {                                // gebundener Gürtel (Gi): Knoten vorn, zwei Enden
      const e1 = T(becken, [[-14, y0 + 30], [8, y0 + 34], [-10, y0 - 110], [-32, y0 - 124], [-40, y0 - 96]], { farbe: gf, L: 15, glatt: 1 });
      const e2 = T(becken, [[4, y0 + 34], [26, y0 + 30], [58, y0 - 92], [48, y0 - 122], [26, y0 - 104]], { farbe: gf, L: 15.1, glatt: 1 });
      ln(e1, [[-8, y0 + 10], [-24, y0 - 100]], 1.8, GL); ln(e2, [[16, y0 + 10], [42, y0 - 100]], 1.8, GL);
      const kn = T(becken, ellipse(4, (y0 + y1) / 2, 24, 20, 0.1), { farbe: gf, L: 15.2 });
      ln(kn, [[-10, (y0 + y1) / 2 + 8], [6, (y0 + y1) / 2], [16, (y0 + y1) / 2 - 10]], 2.2, GL);
    } else if (GU.art === 'schnalle') {
      const sn = T(becken, [[-22, y1 + 2], [22, y1 + 2], [22, y0 - 2], [-22, y0 - 2]], { farbe: GU.schnalle ?? 0xc9a23a, L: 15, glatt: 1, kontur: 0.7 });
      b.clip(sn, [[-12, y1 - 10], [12, y1 - 10], [12, y0 + 10], [-12, y0 + 10]], gf);
    } else if (GU.art === 'obi') {                            // breiter Obi mit Kordel
      if (GU.muster != null) for (let u = -140; u <= 140; u += 56) for (const v of [y0 + (y1 - y0) * 0.24, y0 + (y1 - y0) * 0.78]) b.clip(gR, [[u, v + 9], [u + 11, v], [u, v - 9], [u - 11, v]], GU.muster);   // Rauten
      if (GU.oben != null) { b.clip(gR, [[-180, y1 + 10], [180, y1 + 10], [180, y1 - 15], [-180, y1 - 17]], GU.oben); ln(gR, [[-170, y1 - 16], [170, y1 - 15]], 2, falte(GU.oben)); }   // Obiage: helles Tuch am oberen Rand
      ln(gR, [[-170, (y0 + y1) / 2], [170, (y0 + y1) / 2 - 2]], 7, GU.kordel ?? 0xc23b30);
      T(becken, ellipse(0, (y0 + y1) / 2, 13, 11), { farbe: GU.kordel ?? 0xc23b30, L: 15, kontur: 0.6 });
    }
  }

  // ---------- Arme + Hände ----------
  const ARM = { R: { sch: [-168, 1195], ell: [-180, 922], hg: [-190, 690] }, L: { sch: [168, 1195], ell: [180, 922], hg: [190, 690] } };
  const ELLBOGEN = [];
  const schalter = {};                                       // Zubehör: Name → Knoten (ein/aus)
  const handF = S.handschuh ?? haut;
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', A = ARM[X];
    const oa = b.knochen('oberarm_' + X, brust, A.sch);
    const ua = b.knochen('unterarm_' + X, oa, A.ell);
    const ha = b.knochen('hand_' + X, ua, A.hg);
    const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
    const Q = (t, q = 0) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];           // Oberarm: q > 0 = außen
    const vl = Math.hypot(A.hg[0] - A.ell[0], A.hg[1] - A.ell[1]), vu = [(A.hg[0] - A.ell[0]) / vl, (A.hg[1] - A.ell[1]) / vl], vn = [-vu[1] * s, vu[0] * s];
    const fa = (t, q = 0) => [A.ell[0] + vu[0] * vl * t + vn[0] * q, A.ell[1] + vu[1] * vl * t + vn[1] * q];           // Unterarm: q > 0 = außen
    const prof = (p) => (s > 0 ? p : p.map(([t, a, i]) => [t, i, a]));                                                   // [t, außen, innen]
    const mus = PR.muskel >= 2, lang = AERMEL === 'lang', weit = AERMEL === 'weit';
    // ----- Haut -----
    if (!lang && !weit) {
      const buckel = (tt, c, w) => (Math.abs(tt - c) < w ? Math.cos(((Math.PI / 2) * (tt - c)) / w) ** 2 : 0);
      const aAus = (tt) => (mus ? 40 - 3 * tt + 17 * buckel(tt, 0.08, 0.42) + 15 * buckel(tt, 0.58, 0.4) : 40 - 8 * tt * tt + 7 * buckel(tt, 0.14, 0.3) + 2 * buckel(tt, 0.98, 0.12));
      const aIn = (tt) => (mus ? 46 - 9 * tt + 7 * buckel(tt, 0.04, 0.34) + 28 * buckel(tt, 0.55, 0.36) : 43 - 11 * tt * tt + 5 * buckel(tt, 0.48, 0.36));
      const pa = Array.from({ length: 21 }, (_, k) => { const tt = k / 20; return [tt, aAus(tt), aIn(tt)]; });
      const oaR = T(oa, glied(A.sch, A.ell, prof(pa), 12, SCHULTER_HAUT ? [0.45, 1] : [0.6, 1]), { farbe: haut, L: 30, glatt: 1, konturL: SCHULTER_HAUT ? 11.9 : 29.5 });
      if (SCHULTER_HAUT) {                                     // Kontur liegt hinter dem Rumpf → Seitenlinien ab der Achsel extra (auch vor dem Körper sichtbar)
        const kd = stil.kontur ?? 3, ts = Array.from({ length: 25 }, (_, k) => 0.3 + (0.68 * k) / 24);
        b.flach(oa, strich(ts.map((tt) => Q(tt, -aIn(tt) - kd * 0.45)), kd), KONTUR, 29.6);
        b.flach(oa, strich(ts.map((tt) => Q(tt, aAus(tt) + kd * 0.45)), kd), KONTUR, 29.6);
        ln(oaR, [Q(-0.02, -22), Q(0.1, -36), Q(0.22, -aIn(0.22) + 4)], 1.8, LH);
      }
      if (S.armKontur) {                                       // ganze Armkontur auch vor dem anderen Arm sichtbar (Ali 13.12.: von der Hand bis zur Schulter)
        const kd = stil.kontur ?? 3, ts = Array.from({ length: 25 }, (_, k) => 0.3 + (0.72 * k) / 24);
        b.flach(oa, strich(ts.map((tt) => Q(tt, -aIn(Math.min(1, tt)) - kd * 0.45)), kd), KONTUR, 30.4);
        b.flach(oa, strich(ts.map((tt) => Q(tt, aAus(Math.min(1, tt)) + kd * 0.45)), kd), KONTUR, 30.4);
      }
      if (mus) {
        ln(oaR, [Q(0.42, 42), Q(0.33, 26), Q(0.24, 6), Q(0.2, -16)], 2.6, LH);        // Delta
        ln(oaR, [Q(0.36, -40), Q(0.5, -34), Q(0.66, -30), Q(0.8, -34)], 2.4, LH);     // Bizeps
        ln(oaR, [Q(0.8, -36), Q(0.77, -16), Q(0.8, 2)], 2.4, LH);
        ln(oaR, [Q(0.46, 8), Q(0.6, 12), Q(0.76, 8)], 2, LH);
        ln(oaR, [Q(0.14, -14), Q(0.06, 14)], 6, HG);
        b.clip(oaR, [Q(0.5, -aIn(0.5) - 4), Q(0.68, -aIn(0.68) - 4), Q(0.86, -aIn(0.86) - 4), Q(0.8, -aIn(0.8) * 0.6), Q(0.62, -aIn(0.62) * 0.62)], HS);
      } else { ln(oaR, [Q(0.94, 16), Q(1.0, 5)], 2, LH); ln(oaR, [Q(0.3, 30), Q(0.24, 14), Q(0.2, -4)], 1.8, LH); ln(oaR, [Q(0.42, -30), Q(0.62, -28)], 1.6, LH); }
      if (S.tattoo && S.tattoo.arm === X) {                    // einfaches Zeichen auf dem Oberarm
        const tf = S.tattoo.farbe ?? 0x2f5fa8, [mx, my] = Q(0.66, 0);
        ln(oaR, Array.from({ length: 17 }, (_, k) => { const a = k * 0.5, r = 3 + k * 1.15; return [mx + Math.cos(a) * r, my + Math.sin(a) * r]; }), 4.2, tf);
        for (const a of [0.6, 2.2, 3.8, 5.4]) ln(oaR, [[mx + Math.cos(a) * 22, my + Math.sin(a) * 22], [mx + Math.cos(a + 0.5) * 31, my + Math.sin(a + 0.5) * 31]], 4, tf);
      }
    }
    {
      const pu = mus && !lang && !weit ? [[0, 40, 38], [0.2, 56, 45], [0.42, 48, 40], [0.72, 32, 30], [1, 26, 25]] : [[0, 33, 33], [0.08, 35, 34], [0.24, 41, 36], [0.55, 33, 31], [0.85, 27, 25], [1, 25, 24]];
      const uaR = T(ua, glied(A.ell, A.hg, prof(pu)), { farbe: S.handschuh != null && (lang || S.handschuhLang) ? handF : haut, L: 32, glatt: 1, konturL: 29.5 });
      if (!lang && !weit) { ln(uaR, [fa(0.03, -22), fa(0.08, -12)], 2, LH); if (!mus) ln(uaR, [fa(0.2, 20), fa(0.42, 16)], 1.6, LH); if (mus) { ln(uaR, [fa(0.22, 6), fa(0.48, 2), fa(0.72, 9)], 2, LH); ln(uaR, [fa(0.83, -3), fa(0.96, -2)], 1.6, LH); } }
      if (S.armKontur && !lang && !weit) {                     // nackte Unterarme: Seitenlinien liegen über dem anderen Arm (verschränkte Arme bleiben lesbar, Ali 13.12.)
        const kd = stil.kontur ?? 3, ipU = (t, k) => { for (let i = 1; i < pu.length; i++) if (t <= pu[i][0]) { const a0 = pu[i - 1], a1 = pu[i], f = (t - a0[0]) / (a1[0] - a0[0]); return a0[k] + (a1[k] - a0[k]) * f; } return pu[pu.length - 1][k]; };
        const ts = Array.from({ length: 27 }, (_, k) => (1.05 * k) / 26);
        b.flach(ua, strich(ts.map((t) => fa(t, ipU(t, 1) + kd * 0.45)), kd), KONTUR, 32);     // Ebene 32: über dem eigenen Unterarm, der hintere Arm bleibt hinter dem vorderen
        b.flach(ua, strich(ts.map((t) => fa(t, -ipU(t, 2) - kd * 0.45)), kd), KONTUR, 32);
        const wa = ipU(0, 1) + kd * 0.45, wi = ipU(0, 2) + kd * 0.45, bog = Array.from({ length: 17 }, (_, k) => { const a = -Math.PI / 2 + (Math.PI * k) / 16, w = a < 0 ? wi : wa; return fa(-(Math.cos(a) * (wa + wi) * 0.42) / vl, Math.sin(a) * w); });
        const kap = b.flach(ua, strich(bog, kd), KONTUR, 32);                                 // Ellbogen-Bogen: nur bei stark gebeugtem Arm sichtbar (sonst wäre es eine Fuge)
        kap.visible = false; ELLBOGEN.push([kap, ua]);
      }
      if (S.armklingen) {                                      // Klingen an den Unterarmen (Zubehör „klingen“)
        const kk = knoten('klinge_' + X, ua, A.ell);
        const kR = T(kk, [fa(0.0, 20), fa(0.12, 50), fa(0.5, 60), fa(0.95, 46), fa(1.3, 22), fa(0.95, 18)], { farbe: 0xd4d8e0, L: 31.6 });
        ln(kR, [fa(0.14, 44), fa(0.5, 52), fa(0.95, 40), fa(1.24, 23)], 2.2, 0x8a90a0);
        ln(kR, [fa(0.1, 28), fa(0.9, 26)], 1.8, 0xffffff);
        (schalter.klingen ??= []).push(kk);
      }
    }
    // ----- Ärmel -----
    if (AERMEL) {
      const af = O.aermelFarbe ?? of, AL = falte(af);
      if (AERMEL === 'kurz') {
        const te = O.aermelBis ?? 0.47;
        const sl = T(oa, glied(A.sch, Q(te), prof([[0, 37, 44], [0.2, 45, 46], [0.5, 47, 46], [1, 46, 44]]), 9, [0.62, 0.16]), { farbe: af, L: 31, glatt: 1 });
        if (O.saum != null) b.clip(sl, [Q(te - 0.07, -80), Q(te - 0.07, 80), Q(te + 0.1, 80), Q(te + 0.1, -80)], O.saum);
        ln(sl, [Q(te - 0.07, -70), Q(te - 0.07, 70)], 2.2, AL);
        ln(sl, [Q(0.12, -30), Q(0.26, -44)], 2.2, AL); ln(sl, [Q(0.2, 20), Q(0.34, 36)], 2.2, AL);
        if (O.streifen != null && O.art === 'tshirt') for (const tt of [0.14, 0.33]) b.clip(sl, [Q(tt, -80), Q(tt, 80), Q(tt + 0.09, 80), Q(tt + 0.09, -80)], O.streifen);
      } else {
        const ob = T(oa, glied(A.sch, A.ell, prof(weit ? [[0, 37, 44], [0.16, 45, 46], [0.6, 51, 50], [1, 56, 54]] : [[0, 37, 44], [0.16, 44, 46], [0.45, 46, 46], [1, 41, 41]]), 10, [0.62, 1]), { farbe: af, L: 31, glatt: 1, konturL: 30.5 });
        ln(ob, [Q(0.16, -34), Q(0.3, -46)], 2.2, AL); ln(ob, [Q(0.78, -30), Q(0.9, -8), Q(0.86, 24)], 2.4, AL); ln(ob, [Q(0.5, 30), Q(0.66, 40)], 2.2, AL);
        const to = O.aermelBis ?? (weit ? (O.art === 'kimono' ? 0.8 : 0.52) : 0.94);
        const un2 = T(ua, glied(A.ell, fa(to), prof(weit ? (O.art === 'kimono' ? [[0, 58, 56], [1, 84, 76]] : [[0, 56, 54], [1, 70, 64]]) : [[0, 41, 41], [0.3, 42, 40], [1, 34, 32]]), 8, [1, weit ? 0.1 : 0.18]), { farbe: af, L: 33, glatt: 1, konturL: 30.5 });
        ln(un2, [fa(0.1, -30), fa(0.22, -10)], 2.2, AL); ln(un2, [fa(to * 0.5, 24), fa(to * 0.72, 30)], 2.2, AL);
        if (hell(af) < 0.25 && !weit) {                        // dunkler Ärmel: helle Randlinien, damit verschränkte Arme lesbar bleiben (Ali 13.12.)
          const RF = 0x9a9eb0, rw = 3.4;
          const ip = (pr, t, k) => { for (let i = 1; i < pr.length; i++) if (t <= pr[i][0]) { const a0 = pr[i - 1], a1 = pr[i], f = (t - a0[0]) / (a1[0] - a0[0]); return a0[k] + (a1[k] - a0[k]) * f; } return pr[pr.length - 1][k]; };
          const pO = [[0, 37, 44], [0.16, 44, 46], [0.45, 46, 46], [1, 41, 41]], pU = [[0, 41, 41], [0.3, 42, 40], [1, 34, 32]];
          const tsO = Array.from({ length: 13 }, (_, k) => 0.3 + (0.7 * k) / 12), tsU = Array.from({ length: 13 }, (_, k) => k / 12);
          ln(ob, tsO.map((t) => Q(t, ip(pO, t, 1) - 4)), rw, RF); ln(ob, tsO.map((t) => Q(t, -(ip(pO, t, 2) - 4))), rw, RF);
          ln(un2, tsU.map((t) => fa(t * to, ip(pU, t, 1) - 4)), rw, RF); ln(un2, tsU.map((t) => fa(t * to, -(ip(pU, t, 2) - 4))), rw, RF);
        }
        if (BLU) { blume(un2, fa(to * 0.36, 14), 15, BLU.farbe, BLU.mitte); blume(un2, fa(to * 0.72, -22), 17, BLU.farbe2 ?? BLU.farbe, BLU.mitte); blume(un2, fa(to * 0.8, 40), 11, BLU.farbe, BLU.mitte); blume(ob, Q(0.5, 4), 14, BLU.farbe, BLU.mitte); }
        if (weit) { ln(un2, [fa(to - 0.07, -84), fa(to - 0.07, 84)], 2.2, AL); if (O.saum != null) b.clip(un2, [fa(to - 0.06, -90), fa(to - 0.06, 90), fa(to + 0.1, 90), fa(to + 0.1, -90)], O.saum); }
        else {
          const mf = O.manschette ?? af;
          const mR = T(ua, [fa(to - 0.1, -37), fa(to - 0.1, 39), fa(to + 0.005, 37), fa(to + 0.005, -35)], { farbe: mf, L: 33.2, glatt: 1, kontur: 0.75 });
          ln(mR, [fa(to - 0.06, -40), fa(to - 0.06, 40)], 1.8, falte(mf));
          if (O.manschetteMuster != null) for (const q of [-22, 0, 22]) b.clip(mR, ellipse(...fa(to - 0.03, q), 6, 6), O.manschetteMuster);
        }
      }
    }
    hand(ha, X, s, A.hg);
  }

  /** Hand: Handrücken, 4 Finger mit 3 Gliedern, Daumen mit 2 Gliedern (alles Knochen), Knöchel, Gelenkfalten, Nägel. */
  function hand(ha, X, s, W) {
    const inn = -s, w = (dx, dy) => [W[0] + dx, W[1] + dy], bloss = S.handschuh == null;
    const LG = misch(handF, 0x3a1608, bloss ? 0.5 : 0.55), nagel = misch(handF, 0xffffff, 0.35);
    const rk = T(ha, [w(-23, 4), w(23, 4), w(31, -28), w(30, -64), w(-30, -64), w(-31, -28)], { farbe: handF, L: 34, glatt: 2, kontur: 0.8, konturL: 31.9 });
    const finger = [[-20, 64, 8.6], [-6.5, 70, 8.9], [7, 66, 8.4], [19.5, 52, 7.4]];                    // von innen (Zeigefinger) nach außen
    finger.forEach(([fx0], i) => {
      const x0 = -fx0 * inn;
      ln(rk, [w(x0 - 5, -50), w(x0, -46), w(x0 + 5, -50)], 1.9, LG);                                 // Knöchel
      if (bloss && S.linien > 0) ln(rk, [w(x0 * 0.4, -10), w(x0 * 0.9, -40)], 1.4, misch(handF, 0x7a3a1a, 0.25));
    });
    finger.forEach(([fx0, len, r], i) => {
      const x0 = -fx0 * inn, gl = [0.44, 0.31, 0.25].map((q) => q * len);
      let yy = -60, eltern = ha, k = 0;
      for (const g of gl) {
        const kn = b.knochen(`finger_${X}_${i + 1}_${'abc'[k]}`, eltern, w(x0, yy));
        const rr = r * [1, 0.95, 0.9][k], Lf = 35 + i * 0.01 + k * 0.001;
        T(kn, kapsel(w(x0, yy), w(x0, yy - g + (k === 2 ? rr * 0.6 : 0)), rr, rr * 0.94), { farbe: handF, L: Lf, kontur: 0.6 });
        if (k > 0) b.flach(kn, strich([w(x0 - rr * 0.55, yy - 1), w(x0, yy - 3), w(x0 + rr * 0.55, yy - 1)], 1.6 * LW), LG, Lf + 0.0003);
        if (k === 2 && bloss) b.flach(kn, ellipse(...w(x0, yy - g + rr * 0.75), rr * 0.52, rr * 0.66), nagel, Lf + 0.0005);
        eltern = kn; yy -= g; k++;
      }
    });
    const dx0 = inn * 26;
    const d1 = b.knochen(`daumen_${X}_a`, ha, w(dx0, -16));
    const d2 = b.knochen(`daumen_${X}_b`, d1, w(dx0 + inn * 4, -46));
    T(d1, kapsel(w(dx0, -16), w(dx0 + inn * 4, -46), 11, 10), { farbe: handF, L: 36, kontur: 0.6 });
    T(d2, kapsel(w(dx0 + inn * 4, -46), w(dx0 + inn * 5, -66), 10, 9), { farbe: handF, L: 36.1, kontur: 0.6 });
    b.flach(d2, strich([w(dx0 + inn * 4 - 6, -47), w(dx0 + inn * 4, -49), w(dx0 + inn * 4 + 6, -47)], 1.6 * LW), LG, 36.15);
    if (bloss) b.flach(d2, ellipse(...w(dx0 + inn * 5, -63), 4, 5), nagel, 36.17);
  }

  // ---------- Kopf ----------
  const GE = S.gesicht, FR = S.frisur, DL = C ? 0x15100e : 0x2a1c18;
  const MASKE = S.hut?.art === 'maske';
  for (const s of [-1, 1]) {                                   // Ohren
    if (FR.art === 'kinn') continue;                           // liegen ganz unter den Seitenhaaren
    const o = T(kopf, ellipse(s * 86, 1384, 16, 28, s * 0.12), { farbe: haut, L: 19 });
    ln(o, [[s * 80, 1402], [s * 88, 1394], [s * 88, 1376], [s * 82, 1366]], 2.6, LH);
    ln(o, [[s * 81, 1388], [s * 85, 1382]], 2.2, LH);
  }
  const rechtsG = [...kinnRechts, [Math.max(G.jx + 2, 79 * BR), RUND ? G.jy + 26 : 1364], [80 * BR, 1400], [80 * BR, 1440], [73 * BR, 1476], [50 * BR, 1500], [0, 1509]];
  const gR = T(kopf, [...rechtsG, ...rechtsG.slice(0, -1).reverse().map(([u, v]) => [-u, v])], { farbe: haut, L: 20, glatt: G.glatt, kante: 5, ohneSchatten: S.linien === 0 });
  if (S.linien === 0) b.clip(gR, [[82, 1450], [82, 1380], [78, G.cy + 70], [64, G.cy + 36], [44, G.cy + 12], [20, G.cy], [42, G.cy + 20], [58, G.cy + 42], [68, G.cy + 72], [71, 1380], [72, 1450]], HS);   // weiche Wangen-Schattenfläche statt Schraffur (kein Bartschatten)
  const AF = { scharf: { rx: 17, ry: 7, ir: 6.6, ey: 1390, lid: 5.4 }, gross: { rx: 19, ry: 11.5, ir: 9.8, ey: 1386, lid: 6 }, rund: { rx: 14.5, ry: 13.5, ir: 4.2, ey: 1390, lid: 4.2 },
    falke: { rx: 18.5, ry: 7.6, ir: 7.6, ey: 1390, lid: 6.6 }, zombie: { rx: 15, ry: 9.5, ir: 3.2, ey: 1390, lid: 4.4 }, zu: { rx: 17, ry: 6, ir: 0, ey: 1388, lid: 5 }, anime: { rx: 18.5, ry: 17, ir: 15.5, ey: 1384, lid: 6.4 }, leer: { rx: 17, ry: 7, ir: 0, ey: 1390, lid: 0 } }[GE.augen] ?? { rx: 17, ry: 7, ir: 6.6, ey: 1390, lid: 5.4 };
  { const f = GE.augenGroesse ?? 1; AF.rx *= f; AF.ry *= f; AF.ir *= f; AF.ey += GE.augenY ?? 0; if (GE.augenKreis) AF.ry = AF.rx; if (GE.pupille != null) AF.ir = GE.pupille; }   // augenKreis: kreisrund · pupille: fester Radius
  const jung = GE.augen === 'gross' || GE.augen === 'rund' || GE.augen === 'anime';
  const ANIME = GE.augen === 'anime';                           // neue Option (Nami, Robin): große Anime-Augen, Wimpern, Lidfalte; fehlt sie, bleibt alles wie vorher
  const mundF = GE.mund ?? (C ? misch(haut, 0x2a0a06, 0.8) : misch(haut, 0x7a2a20, 0.6));
  if (!MASKE) {
    // Schattenflächen und Linien im Gesicht
    for (const s of [-1, 1]) {
      if (S.linien > 0) b.clip(gR, [[s * 48, 1354], [s * 78, 1348], [s * 78, 1332], [s * 62, 1340]], HS);
      if (jung && GE.wangen !== false) b.clip(gR, ellipse(s * 52, 1350, 14, 7), misch(haut, 0xe8705a, 0.3));   // Wangen (gesicht.wangen: false = blass, kein Wangenrot)
      if (GE.hohl) b.clip(gR, [[s * 46, 1358], [s * 80, 1366], [s * 80, 1330], [s * 62, 1322], [s * 50, 1306], [s * 40, 1312], [s * 44, 1334]], misch(haut, 0x5a3a2a, GE.hohl === true ? 0.26 : GE.hohl));   // eingefallene Wangen (bleibt in der Gesichtsform)
      if (S.linien > 0) ln(gR, [[s * (G.jx - 7), 1372], [s * (G.jx - 5), G.jy + 12], [s * GM[0], GM[1] + 6], [s * (G.cw + 3), G.cy + 8]], 2.2, LH);
      if (S.linien >= 2) {                                     // kantig / alt: Wangenknochen, Nasolabialfalte, Stirn
        ln(gR, [[s * 18, 1354], [s * 27, 1338], [s * 30, 1322]], 2, LH);
        ln(gR, [[s * 50, 1366], [s * 66, 1360]], 2, LH);
        ln(gR, [[s * 22, 1376], [s * 34, 1372], [s * 44, 1376]], 1.6, LH);
      }
      if (S.linien >= 3) { ln(gR, [[s * 54, 1396], [s * 66, 1402]], 1.6, LH); ln(gR, [[s * 54, 1386], [s * 67, 1384]], 1.6, LH); }   // Krähenfüße
    }
    if (S.linien >= 3) for (const [yy, w] of [[1452, 34], [1464, 26]]) ln(gR, [[-w, yy], [0, yy + 3], [w, yy]], 1.8, LH);            // Stirnfalten
    if (S.linien > 0) ln(gR, [[-9, G.cy + 13], [0, G.cy + 10], [9, G.cy + 13]], 2, LH);                                             // Kinn
    if (GE.kinnspalte) ln(gR, [[0, G.cy + 4], [0, G.cy + 18]], 2.4, LH);
    if (GE.doppelkinn) ln(gR, [[-G.cw - 12, G.cy + 22], [-G.cw * 0.5, G.cy + 11], [0, G.cy + 8], [G.cw * 0.5, G.cy + 11], [G.cw + 12, G.cy + 22]], 2.2, LH);
    if (GE.bart === 'stoppel') { let sd = 11; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }; for (let k = 0; k < 26; k++) { const xx = -(G.cw + 14) + rnd() * (2 * G.cw + 28), yy = G.cy + 4 + rnd() * 24; ln(gR, [[xx, yy], [xx + (xx > 0 ? 1 : -1), yy - 6]], 1.5, misch(haut, 0x3a2a20, 0.5)); } }
    if (GE.narbe === 'naehte') {                               // Nähte quer übers Gesicht
      const nl = [[-70, 1440], [-30, 1418], [8, 1372], [44, 1340], [66, 1300]];
      ln(gR, nl, 2.6, 0x1a1210);
      for (let k = 0; k < nl.length - 1; k++) for (const q of [0.3, 0.75]) { const [a, c2] = [nl[k], nl[k + 1]], m = [a[0] + (c2[0] - a[0]) * q, a[1] + (c2[1] - a[1]) * q]; ln(gR, [[m[0] - 7, m[1] - 6], [m[0] + 7, m[1] + 6]], 2.2, 0x1a1210); }
    }
    // ----- Augen -----
    for (const s of [-1, 1]) {
      const X = s > 0 ? 'L' : 'R', ex = s * (GE.abstand ?? 31), ey = AF.ey, rx = AF.rx, ry = AF.ry;
      const E = (o, v) => [ex + s * o, ey + v];                                                             // o > 0 = nach außen
      const lid = b.knochen('lid_' + X, kopf, [ex, ey + ry]);
      lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * ry * KS;
      const iris = knoten('iris_' + X, kopf, [ex, ey]);
      if (GE.augen === 'zu') {                                 // immer geschlossen, freundlicher Bogen
        lid.userData.zu = true;
        fl(kopf, [E(-rx, -2), E(-rx * 0.45, 3.5), E(rx * 0.45, 3.5), E(rx, -2)], 4.4, DL, 21.5);
      } else if (GE.augen !== 'leer') {
        if (GE.augen === 'zombie') b.clip(gR, ellipse(ex, ey, rx + 11, ry + 11), misch(haut, 0x1a1420, 0.72));
        const form = ANIME ? [E(-rx, 0), E(-rx * 0.9, ry * 0.55), E(-rx * 0.55, ry * 0.93), E(0, ry), E(rx * 0.55, ry * 0.93), E(rx * 0.92, ry * 0.5), E(rx, -ry * 0.05), E(rx * 0.86, -ry * 0.55), E(rx * 0.45, -ry * 0.92), E(0, -ry), E(-rx * 0.5, -ry * 0.9), E(-rx * 0.88, -ry * 0.55)]
          : GE.augen === 'rund' || GE.augen === 'zombie' ? ellipse(ex, ey, rx, ry)
          : GE.augen === 'gross' ? [E(-rx, -1), E(-rx * 0.5, ry * 0.92), E(rx * 0.3, ry), E(rx, ry * 0.25), E(rx * 0.55, -ry * 0.85), E(-rx * 0.4, -ry)]
          : [E(-rx, -1), E(-rx * 0.35, ry), E(rx * 0.45, ry * 0.95), E(rx, 2), E(rx * 0.4, -ry * 0.9), E(-rx * 0.45, -ry)];
        const sk = b.teil(kopf, form, { farbe: 0xfaf7f2, L: 21, glatt: GE.augen === 'gross' || ANIME ? 2 : 1, kontur: 0.4, konturFarbe: DL });
        const ir = AF.ir, kI = { knochen: iris }, ic = GE.iris;
        if (ANIME) {                                             // Iris: dunkler Rand, Farbe, heller Schimmer unten, Pupille, zwei Glanzpunkte
          const ix = ir * 0.84, iy = ir * 1.02;
          b.clip(sk, ellipse(ex, ey - 1, ix, iy), dunkler(ic, 0.55), kI);
          b.clip(sk, ellipse(ex, ey - 1, ix * 0.88, iy * 0.9), ic, kI);
          b.clip(sk, ellipse(ex, ey - 1 + iy * 0.5, ix * 0.9, iy * 0.42), dunkler(ic, 0.3), kI);
          b.clip(sk, ellipse(ex, ey - 1 - iy * 0.5, ix * 0.62, iy * 0.32), GE.irisLicht ?? misch(ic, 0xffc878, 0.5), kI);
          b.clip(sk, ellipse(ex, ey - 0.5, ix * 0.36, iy * 0.44), 0x141414, kI);
          b.clip(sk, ellipse(ex - ix * 0.34, ey + iy * 0.36, ix * 0.26, ix * 0.26), 0xffffff, kI);
          b.clip(sk, ellipse(ex + ix * 0.38, ey - iy * 0.4, ix * 0.13, ix * 0.13), 0xffffff, kI);
        } else if (GE.augen === 'rund' || GE.augen === 'zombie') { if (GE.irisRing) { b.clip(sk, ellipse(ex, ey - 0.5, ir * 1.75, ir * 1.75), GE.irisRing, kI); b.clip(sk, ellipse(ex, ey - 0.5, ir * 1.3, ir * 1.3), 0xfdfdfd, kI); } b.clip(sk, ellipse(ex, ey - 0.5, GE.irisRing ? ir * 0.8 : ir, GE.irisRing ? ir * 0.8 : ir), GE.irisRing ? 0x7a1426 : 0x141414, kI); }   // irisRing (nur zusätzlich): farbiger Ring um die Pupille
        else {
          b.clip(sk, ellipse(ex, ey - 0.5, ir, ir), ic, kI);
          if (GE.augen === 'gross') b.clip(sk, ellipse(ex, ey - 0.5 + ir * 0.4, ir * 0.95, ir * 0.6), dunkler(ic, 0.4), kI);
          if (GE.augen === 'falke') { b.clip(sk, strich(ellipse(ex, ey - 0.5, ir * 0.72, ir * 0.72, 0, 20).concat([[ex + ir * 0.72, ey - 0.5]]), 1.6), dunkler(ic, 0.62), kI); b.clip(sk, strich(ellipse(ex, ey - 0.5, ir, ir, 0, 20).concat([[ex + ir, ey - 0.5]]), 1.8), 0x141414, kI); }
          b.clip(sk, ellipse(ex, ey - 0.5, ir * (GE.augen === 'falke' ? 0.3 : 0.44), ir * (GE.augen === 'falke' ? 0.3 : 0.44)), 0x141414, kI);
          b.clip(sk, ellipse(ex - ir * 0.32, ey + ir * 0.34, ir * 0.26, ir * 0.26), 0xffffff, kI);
          if (GE.augen === 'gross') b.clip(sk, ellipse(ex + ir * 0.36, ey - ir * 0.36, ir * 0.14, ir * 0.14), 0xffffff, kI);
        }
        b.clip(sk, [[ex - rx - 14, ey + ry - 0.5], [ex + rx + 14, ey + ry - 0.5], [ex + rx + 14, ey + ry + 44], [ex - rx - 14, ey + ry + 44]], GE.augen === 'zombie' ? misch(haut, 0x1a1420, 0.72) : haut, { knochen: lid });
        b.flach(lid, form.map(([u, v]) => (GE.augen === 'rund' && GE.augenKreis) ? [ex + (u - ex) * 1.16, ey + 2 * ry + (v - ey) + 4] : [ex + (u - ex) * 1.16, ey + 2 * ry + (v - ey) * 1.12 + 1.5]), GE.augen === 'zombie' ? misch(haut, 0x1a1420, 0.72) : haut, 21.3);   // hautfarbenes Lid: deckt beim Schließen auch den Augenumriss
        const lk = GE.augen === 'rund' && GE.augenKreis ? Array.from({ length: 11 }, (_, i) => { const w = Math.PI * (0.06 + 0.88 * i / 10); return E(rx * Math.cos(w) * 1.0, ry * Math.sin(w)); })   // exakter Halbkreis oben, nichts ragt über den Rand (Ruffy, Ali 18.12.)
          : GE.augen === 'rund' || GE.augen === 'zombie' ? [E(-rx - 1, 2), E(-rx * 0.6, ry * 0.86 + 1), E(0, ry + 1.5), E(rx * 0.6, ry * 0.86 + 1), E(rx + 1, 2)]
          : ANIME ? [E(-rx - 1, -ry * 0.1), E(-rx * 0.86, ry * 0.52), E(-rx * 0.5, ry * 0.92 + 1), E(0, ry + 1.8), E(rx * 0.5, ry * 0.92 + 1.4), E(rx * 0.88, ry * 0.5), E(rx + 1.5, -ry * 0.12), E(rx + 6, -ry * 0.3)]
          : [E(-rx - 2, 1), E(-rx * 0.4, ry + 1.6), E(rx * 0.4, ry + 1.6), E(rx + 3, 3.5)];
        if (!(GE.augen === 'rund' && GE.augenKreis)) fl(lid, lk, AF.lid, DL, 21.5);
        if (ANIME) {                                           // 3 Wimpern außen am Oberlid, Lidfalte, feine untere Lidlinie
          b.flach(lid, [E(rx * 0.62, ry * 0.9), E(rx * 0.9, ry * 0.62), E(rx + 10, ry * 0.5), E(rx * 0.86, ry * 0.46)], DL, 21.5);                  // Wimpern außen: spitze Keile
          b.flach(lid, [E(rx * 0.92, ry * 0.36), E(rx + 2, ry * 0.12), E(rx + 12, ry * 0.02), E(rx * 0.98, ry * 0.04)], DL, 21.5);
          b.flach(lid, [E(rx + 1, -ry * 0.12), E(rx + 4, -ry * 0.28), E(rx + 11, -ry * 0.4), E(rx + 1.5, -ry * 0.02)], DL, 21.5);
          fl(lid, [E(-rx * 0.95, ry * 0.15), E(-rx - 3, ry * 0.42)], 2.2, DL, 21.5);
          fl(kopf, [E(-rx * 0.55, ry + 6.5), E(0, ry + 8.4), E(rx * 0.6, ry + 6.6), E(rx * 0.95, ry * 0.7)], 1.5, misch(haut, 0x7a3a2a, 0.5), 21.4);
          fl(kopf, [E(-rx * 0.4, -ry - 0.4), E(0, -ry - 1.2), E(rx * 0.5, -ry * 0.96)], 1.3, misch(haut, 0x7a3a2a, 0.45), 21.4);
        }                                                                       // oberer Lidstrich
        if (GE.augen !== 'rund' && GE.augen !== 'zombie') fl(lid, [E(rx + 2, 3.5), E(rx + 9, 7.5)], 3, DL, 21.5);
        if (GE.wimpern) fl(lid, [E(rx - 3, ry * 0.7 + 2), E(rx + 6, ry + 5)], 2.2, DL, 21.5);
        if (GE.augen === 'scharf' || GE.augen === 'falke') { fl(kopf, [E(-rx * 0.7, ry + 8), E(0, ry + 9.5), E(rx * 0.75, ry + 6.5)], 2, LH, 21.4); fl(kopf, [E(-rx * 0.6, -ry - 2.2), E(rx * 0.6, -ry - 1.6)], 2, HS2, 21.4); }
        if (S.linien >= 3) fl(kopf, [E(-rx * 0.8, -ry - 5), E(0, -ry - 8), E(rx * 0.8, -ry - 5)], 1.8, LH, 21.4);       // Tränensack
        if (GE.augenringe != null) {                           // müde / krank: dunkler Schatten und feine Linie unter dem Auge
          b.clip(gR, ellipse(ex, ey - ry - 5, rx * 0.95, 6.5), misch(haut, GE.augenringe, 0.3));
          fl(kopf, [E(-rx * 0.75, -ry - 4.5), E(0, -ry - 8), E(rx * 0.8, -ry - 4)], 1.8, misch(haut, GE.augenringe, 0.6), 21.4);
        }
      }
      // Braue
      const br = knoten('braue_' + X, kopf, [s * 32, 1414]);
      if (GE.augen !== 'leer') {
        const BF = { duenn: [0, 0, 4.6], dick: [-3, 2, 9], buschig: [2, -1, 8.5], kringel: [0, 0, 6.5], kringel_innen: [0, 0, 6.5], kringel_gegen: [0, 0, 6.5], weich: [2, -1, 4], schraeg: [-6, 5, 6] }[GE.brauen] ?? [0, 0, 4.6];
        const [bi, bo, bd] = BF, bm = (bi + bo) / 2, by = (jung ? 5 : 0) + (GE.braueY ?? 0) + (GE.augenY ?? 0) + ((GE.augenGroesse ?? 1) - 1) * 12, bf = GE.braueFarbe ?? 0x141214;
        const brR = [[-58, 1420 + bo], [-36, 1418 + bm], [-13, 1410 + bi], [-13, 1410 + bi - bd], [-36, 1418 + bm - bd * 1.2], [-58, 1420 + bo - bd * 0.8]].map(([u, v]) => [u, v + by]);
        if (GE.brauen === 'kringel_innen') {                   // Sanjis Brüder: Kringel sitzt innen an der Nase (andersherum als bei Sanji)
          const m = (pts) => pts.map(([u, v]) => [s * 70 - u, v]);
          const cx = s * 55, cyy = 1424.5 + by, pl = [[s * 13, 1409 + by], [s * 27, 1410.5 + by], [s * 42, 1411 + by]], N = 44, W = 1.75;
          for (let k = 0; k <= N; k++) { const q = k / N, a = -Math.PI / 2 + s * q * W * 2 * Math.PI, r = 13.5 - 10.3 * q; pl.push([cx + Math.cos(a) * r, cyy + Math.sin(a) * r]); }
          b.flach(br, strich(m(pl), 4.6), bf, 23.1);
          b.flach(br, m([[s * 11, 1412 + by], [s * 30, 1414 + by], [s * 44, 1413.5 + by], [s * 44, 1408.5 + by], [s * 28, 1407.5 + by], [s * 12, 1405.5 + by]]), bf, 23.1);
        } else if (GE.brauen === 'kringel_gegen') {            // Sanjis Geschwister: BEIDE Kringel zeigen zur selben Seite (zu ihrer linken = im Bild nach rechts), entgegengesetzt zu Sanji.
          // Braue rechts im Bild (ihre linke): Kringel am äußeren Ende. Braue links im Bild (ihre rechte): dieselbe Form verschoben, Kringel am INNEREN Ende an der Nase.
          const r0 = GE.kringelR ?? 10.5, kx = GE.kringelX ?? 64, dx = s > 0 ? 0 : -(kx + 15), yl = 1414 + by, cyy = yl - r0, pl = [[13 + dx, yl - 4], [28 + dx, yl - 1.5], [kx - 20 + dx, yl]], N = 44, W = 1.75;
          for (let k = 0; k <= N; k++) { const q = k / N, a = Math.PI / 2 - q * W * 2 * Math.PI, r = r0 - (r0 - 2.6) * q; pl.push([kx + dx + Math.cos(a) * r, cyy + Math.sin(a) * r]); }
          b.flach(br, strich(pl, 4.4), bf, 23.1);
          b.flach(br, [[11, yl - 1], [30, yl + 1.5], [kx - 20, yl + 2.2], [kx - 20, yl - 2.5], [28, yl - 4.5], [12, yl - 7.5]].map(([u, v]) => [u + dx, v]), bf, 23.1);   // Anfang etwas kräftiger
        } else if (GE.brauen === 'kringel') {                         // EIN Strich: Braue läuft unten in die Spirale und rollt außen nach oben ein (1¾ Windungen)
          const cx = s * 55, cyy = 1424.5 + by, pl = [[s * 13, 1409 + by], [s * 27, 1410.5 + by], [s * 42, 1411 + by]], N = 44, W = 1.75;
          for (let k = 0; k <= N; k++) { const q = k / N, a = -Math.PI / 2 + s * q * W * 2 * Math.PI, r = 13.5 - 10.3 * q; pl.push([cx + Math.cos(a) * r, cyy + Math.sin(a) * r]); }
          b.flach(br, strich(pl, 4.6), bf, 23.1);
          b.flach(br, [[s * 11, 1412 + by], [s * 30, 1414 + by], [s * 44, 1413.5 + by], [s * 44, 1408.5 + by], [s * 28, 1407.5 + by], [s * 12, 1405.5 + by]], bf, 23.1);   // innen etwas kräftiger
        } else if (GE.brauen === 'zart') {                              // feine geschwungene Braue (Nami, Robin)
          const zR = [[-13, 1418], [-22, 1426], [-34, 1431], [-46, 1429], [-58, 1421], [-58, 1419.5], [-46, 1426], [-34, 1428], [-22, 1423.5], [-13, 1415.5]].map(([u, v]) => [u, v + by]);
          b.teil(br, s > 0 ? sp(zR) : zR, { farbe: bf, L: 23, glatt: 1, kontur: 0 });
        } else b.teil(br, s > 0 ? sp(brR) : brR, { farbe: bf, L: 23, glatt: 1, kontur: 0 });
      }
    }
    // ----- Nase -----
    const NA = GE.nase;
    if (NA === 'lang') {                                       // lange Nase, schräg nach unten zur Seite
      const nR = T(kopf, kapsel([3, 1374], [-72, 1340], 13.5, 13), { farbe: haut, L: 22.5, kontur: 0.8 });
      ln(nR, [[-10, 1380], [-58, 1358]], 4, HG);
      fl(kopf, [[8, 1398], [12, 1384]], 2, HS2, 22);
    } else if (NA === 'spitz') {
      fl(kopf, [[5, 1402], [11, 1374], [15, 1350], [10, 1344], [3, 1347]], 2.4, DL, 22);
      fl(kopf, [[-7, 1349], [-3, 1347]], 2, misch(haut, 0x3a1608, 0.6), 22.1);
    } else if (NA === 'breit') {
      fl(kopf, [[6, 1398], [12, 1372], [15, 1358]], 2.2, HS2, 22);
      fl(kopf, [[-15, 1358], [-12, 1350], [-4, 1347], [4, 1347], [12, 1350], [15, 1358]], 3, misch(haut, 0x3a1608, 0.55), 22.1);
      for (const s of [-1, 1]) fl(kopf, [[s * 9, 1352], [s * 5, 1350]], 2.2, misch(haut, 0x2a0c02, 0.7), 22.1);
    } else if (NA === 'ruffy') {                               // Ruffy: schwarze Seitenlinie, lang bis zur Augenhöhe, Nasenspitze mit Haken (Ali 18.12.)
      fl(kopf, [[-3, 1398], [-5, 1384], [-7, 1368], [-7, 1358], [-3, 1353]], 3, DL, 22);   // Seite: Bildseite links (Ali 18.12.)
      fl(kopf, [[-5, 1353], [0, 1350.5], [5, 1353]], 2.8, DL, 22.1);
    } else if (NA === 'klein') {
      fl(kopf, [[7, 1368], [8, 1358], [3, 1354]], 2, HS2, 22);
      fl(kopf, [[-4, 1353], [0, 1351], [5, 1353]], 2.4, misch(haut, 0x3a1608, 0.55), 22.1);
    } else if (NA === 'zart') {                                // winzige zarte Nase: kleiner Schatten + Nasenspitzen-Strich
      fl(kopf, [[6, 1364], [6.5, 1357.5], [3.5, 1354.5]], 1.6, HS2, 22);
      fl(kopf, [[-3, 1353.5], [0.5, 1352], [4, 1353.5]], 1.8, misch(haut, 0x7a3a2a, 0.55), 22.1);
    } else if (NA === 'punkt') {
      fl(kopf, [[-3, 1356], [1, 1353], [5, 1356]], 2.2, misch(haut, 0x3a1608, 0.5), 22.1);
    } else if (NA === 'linie') {
      fl(kopf, [[7, 1396], [12, 1362], [5, 1352], [-2, 1353]], 2.4, DL, 22);
    } else {
      b.clip(gR, [[3, 1398], [12, 1376], [17, 1354], [10, 1346], [4, 1352], [8, 1374]], HS);
      fl(kopf, [[6, 1398], [12, 1372], [14, 1356]], 2, HS2, 22);
      fl(kopf, [[-10, 1353], [-3, 1348], [3, 1349], [10, 1354]], 2.8, misch(haut, 0x3a1608, 0.55), 22.1);
      fl(kopf, [[-6, 1352], [-4, 1350]], 2, misch(haut, 0x2a0c02, 0.7), 22.1);
    }
    // ----- Bart (unter Nase und Mund eingeordnet) -----
    const bartF = GE.bartFarbe ?? FR.farbe ?? 0x1a1a1e;
    if (GE.bart === 'voll') {
      const bR = T(kiefer, [[-80, 1362], [-62, 1344], [-30, 1338], [0, 1341], [30, 1338], [62, 1344], [80, 1362], [76, 1296], [46, 1250], [0, 1230], [-46, 1250], [-76, 1296]], { farbe: bartF, L: 21.9, glatt: 2 });
      const BL2 = falte(bartF);
      for (const [u, v0, v1] of [[-50, 1320, 1268], [-24, 1300, 1244], [0, 1296, 1238], [24, 1300, 1244], [50, 1320, 1268]]) ln(bR, [[u, v0], [u * 0.9, v1]], 2, BL2);
      b.clip(bR, [[-30, 1336], [0, 1331], [30, 1336], [42, 1318], [0, 1326], [-42, 1318]], heller(bartF, 0.25));                 // Schnurrbart
      ln(bR, [[-42, 1318], [0, 1326], [42, 1318]], 2, BL2);
    } else if (GE.bart === 'schnurr') {
      T(kiefer, [[0, 1344], [22, 1346], [40, 1336], [44, 1326], [22, 1332], [0, 1334], [-22, 1332], [-44, 1326], [-40, 1336], [-22, 1346]], { farbe: bartF, L: 22.15, glatt: 1, kontur: 0.5 });
    } else if (GE.bart === 'falke') {                           // schmaler Schnurrbart, Kinnbart, spitze Koteletten
      for (const s of [-1, 1]) {
        fl(kiefer, [[s * 3, 1340], [s * 16, 1338], [s * 30, 1330]], 3.4, bartF, 22.15);
        b.clip(gR, [[s * 82, 1420], [s * 82, 1344], [s * 50, 1330], [s * 70, 1356], [s * 68, 1410]], bartF);
      }
      b.clip(gR, [[-12, 1306], [12, 1306], [9, G.cy + 6], [0, G.cy - 2], [-9, G.cy + 6]], bartF);
    } else if (GE.bart === 'kinn') {
      b.clip(gR, [[-14, 1302], [14, 1302], [16, G.cy + 8], [0, G.cy - 2], [-16, G.cy + 8]], bartF);
    }
    // ----- Mund: je Form ein Knoten am Kiefer (gesicht() schaltet um), dazu der offene Mund fürs Sprechen -----
    const mw = GE.mundBreite ?? 1, MY = 1322;
    const mo = b.knochen('mund_offen', kiefer, [0, MY]);
    b.flach(mo, ellipse(0, MY - 4, 15 * Math.min(1.25, mw), 10), 0x4a1a18, 22.2);
    b.flach(mo, ellipse(0, MY - 9, 9 * Math.min(1.25, mw), 4.4), 0xc8605a, 22.21);
    if (GE.lippenVoll) b.flach(mo, strich(ellipse(0, MY - 4, 15 * Math.min(1.25, mw), 10, 0, 28).concat([[15 * Math.min(1.25, mw), MY - 4]]), 4.4), GE.lippen ?? 0xc8505e, 22.215);
    const form = (name) => knoten('mund_' + name, kiefer, [0, MY]);
    const VL = GE.lippenVoll ? GE.lippen ?? 0xc8505e : null;       // volle Lippen: Ober- und Unterlippe als Flächen, Glanz, dunkle Mundlinie
    const lippenVoll = (k, kr, hub = 1) => {                       // kr = Mundwinkel-Hub (+ lächelnd, − ernst); Mundlinie y(x) = MY − 2 + kr·(x/W)²
      const W = 21 * mw, sy = (x) => MY - 2 + kr * (x / W) * (x / W), xs = Array.from({ length: 11 }, (_, i) => -W + (2 * W * i) / 10);
      const ob = xs.map((x) => { const q = Math.abs(x) / W, h = 3.4 + 1.2 * Math.exp(-Math.pow((Math.abs(x) - 5.5 * mw) / (4.5 * mw), 2)) - 1.6 * Math.exp(-Math.pow(x / (2.2 * mw), 2)); return [x, sy(x) + h * (1 - q * q * 0.85) * hub]; });
      const un = xs.slice().reverse().map((x) => { const q = Math.abs(x) / W; return [x, sy(x) - 6.8 * Math.pow(Math.max(0, 1 - q * q), 0.8) * hub]; });
      b.teil(k, [...ob, ...un], { farbe: VL, L: 22.28, glatt: 1, kontur: 0.5, konturFarbe: misch(VL, 0x2a0a10, 0.55) });
      b.flach(k, strich(xs.map((x) => [x, sy(x)]), 1.8 * LW), misch(VL, 0x2a0a10, 0.62), 22.29);
      b.flach(k, ellipse(-3 * mw, sy(0) - 3.8, 5.5 * mw, 1.4, 0, 10), 0xfff0f0, 22.295);
    };
    const lippe = (k) => { if (GE.lippen != null) b.flach(k, strich([[-10 * mw, MY - 5], [0, MY - 7.5], [10 * mw, MY - 5]], 4 * LW), GE.lippen, 22.28); else if (S.linien > 0) b.flach(k, strich([[-9, MY - 13], [9, MY - 13]], 2.2 * LW), HS2, 22.28); };
    const zaehne = (k, zp, glatt2, gitter = false) => {
      const zr = b.teil(k, zp, { farbe: 0xfafafa, L: 22.25, glatt: glatt2, kontur: 0.5, konturFarbe: DL });
      const xs = zp.map((p) => p[0]), ys = zp.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      b.clip(zr, strich([[x0, (y0 + y1) / 2 + 1], [x1, (y0 + y1) / 2 + 1]], 1.7 * LW), 0x8a9098);
      const n = Math.max(4, Math.round((x1 - x0) / 9));
      for (let i = 1; i < n; i++) b.clip(zr, strich([[x0 + ((x1 - x0) * i) / n, y1], [x0 + ((x1 - x0) * i) / n, y0]], (gitter ? 1.5 : 1.2) * LW), 0xa8acb4);
      return zr;
    };
    { const k = form('neutral'); if (VL != null) lippenVoll(k, 1.8); else { fl(k, [[-17 * mw, MY - 1], [0, MY - 2], [17 * mw, MY - 1]], 3.6, mundF, 22.3); lippe(k); } }
    { const k = form('laecheln'); if (VL != null) { lippenVoll(k, 5.2); for (const s of [-1, 1]) fl(k, [[s * 21 * mw, MY + 3.2], [s * (21 * mw + 3.5), MY + 5.6]], 2, misch(VL, 0x2a0a10, 0.6), 22.3); } else { fl(k, [[-22 * mw, MY + 4], [-10 * mw, MY - 2.5], [10 * mw, MY - 2.5], [22 * mw, MY + 4]], 3.6, mundF, 22.3); for (const s of [-1, 1]) fl(k, [[s * 22 * mw, MY + 4], [s * (22 * mw + 4), MY + 7]], 2.4, mundF, 22.3); lippe(k); } }
    { const k = form('grinsen');
      const pts = GE.mundEcken ? [[-29, MY + 10], [-20, MY + 3], [-11, MY], [11, MY], [20, MY + 3], [29, MY + 10], [22, MY - 4], [17, MY - 12], [0, MY - 16], [-17, MY - 12], [-22, MY - 4]]   // Mundwinkel laufen nach oben weiter, keine Striche (Ruffy, Ali 18.12.)
        : [[-26, MY + 6], [-11, MY], [11, MY], [26, MY + 6], [17, MY - 12], [0, MY - 16], [-17, MY - 12]];
      zaehne(k, pts.map(([u, v]) => [u * mw, GE.mundHoehe ? MY - 5 + (v - MY + 5) * GE.mundHoehe : v]), 1);
      if (!GE.mundEcken) for (const s of [-1, 1]) fl(k, [[s * 26 * mw, MY + 6], [s * (26 * mw + 5), MY + 10]], 2.6, mundF, 22.3); }
    { const k = form('ernst'); if (VL != null) lippenVoll(k, -2.4); else { fl(k, [[-22 * mw, MY - 7], [-13 * mw, MY - 1.5], [0, MY], [13 * mw, MY - 1.5], [22 * mw, MY - 7]], 4.2, mundF, 22.3); } if (VL != null) { /* fertig */ } else if (GE.lippen != null) lippe(k); else if (S.linien > 0) b.flach(k, strich([[-8, MY - 12], [8, MY - 12]], 2.2 * LW), HS2, 22.28); }   // fester Strich, Mundwinkel klar nach unten: lächelt nie
    { const k = form('wuetend'); zaehne(k, [[-23, MY + 9], [23, MY + 9], [28, MY - 12], [-28, MY - 12]].map(([u, v]) => [u * mw, v]), 0, true); for (const s of [-1, 1]) fl(k, [[s * 27 * mw, MY - 10], [s * (27 * mw + 7), MY - 18]], 3.2, mundF, 22.3); }
    { const k = form('schreck'); const or = b.teil(k, ellipse(0, MY - 8, 15 * Math.min(1.3, mw), 21), { farbe: 0x4a1a18, L: 22.25, kontur: 0.5, konturFarbe: DL }); b.clip(or, [[-30, MY + 15], [30, MY + 15], [30, MY + 6], [-30, MY + 6]], 0xfafafa); b.clip(or, ellipse(0, MY - 23, 11, 9), 0xc8605a); }
    { const k = form('weinen'); const or = b.teil(k, [[-25, MY + 5], [-9, MY + 8], [9, MY + 8], [25, MY + 5], [21, MY - 13], [9, MY - 19], [-9, MY - 19], [-21, MY - 13]].map(([u, v]) => [u * Math.min(1.3, mw), v]), { farbe: 0x4a1a18, L: 22.25, glatt: 1, kontur: 0.5, konturFarbe: DL }); b.clip(or, [[-40, MY + 12], [40, MY + 12], [40, MY + 2], [-40, MY + 2]], 0xfafafa); b.clip(or, ellipse(0, MY - 17, 13, 7), 0xc8605a); }
    { const k = form('arrogant'); if (VL != null) lippenVoll(k, 3); else { fl(k, [[-18 * mw, MY - 3], [0, MY - 2], [14 * mw, MY + 1], [24 * mw, MY + 8]], 3.6, mundF, 22.3); fl(k, [[24 * mw, MY + 8], [24 * mw + 5, MY + 5]], 2.4, mundF, 22.3); lippe(k); } }
    // ----- Tränen -----
    const tr = knoten('traenen', kopf, [0, 1380]);
    for (const s of [-1, 1]) {
      const ex = s * (GE.abstand ?? 31), y0 = AF.ey - AF.ry - 1;
      const tR = b.teil(tr, [[ex - 6, y0], [ex + 6, y0], [ex + s * 10, 1340], [ex + s * 16, 1300], [ex + s * 6, 1296], [ex - s * 2, 1340]], { farbe: 0xbfe6fa, L: 21.7, glatt: 1, kontur: 0.35, konturFarbe: 0x3a6a8a });
      b.clip(tR, strich([[ex - 2, y0 - 2], [ex + s * 4, 1340], [ex + s * 9, 1302]], 2), 0xffffff);
      b.teil(tr, [[ex + s * 12, 1292], [ex + s * 18, 1278], [ex + s * 12, 1268], [ex + s * 6, 1278]], { farbe: 0xbfe6fa, L: 21.7, glatt: 1, kontur: 0.35, konturFarbe: 0x3a6a8a });
    }
    tr.visible = false;
    // ----- Zornfalten zwischen den Brauen (wuetend), Schweißtropfen an der Schläfe (schreck) -----
    const BY = (jung ? 5 : 0) + (GE.braueY ?? 0) + (GE.augenY ?? 0) + ((GE.augenGroesse ?? 1) - 1) * 12;
    const zo = knoten('zorn', kopf, [0, 1404]);
    for (const s of [-1, 1]) { fl(zo, [[s * 6.5, 1415 + BY], [s * 3.2, 1398 + BY]], 2.6, DL, 23.2); fl(zo, [[s * 12, 1397 + BY], [s * 5, 1393 + BY]], 2, LH, 23.2); }
    zo.visible = false;
    const sw = knoten('schweiss', kopf, [66, 1372]);
    { const t0 = b.teil(sw, [[66, 1386], [72, 1372], [71, 1364], [66, 1360], [61, 1364], [60, 1372]], { farbe: 0xbfe6fa, L: 23.6, glatt: 1, kontur: 0.35, konturFarbe: 0x3a6a8a }); b.clip(t0, ellipse(64, 1367, 2, 3), 0xffffff); }
    sw.visible = false;
    // ----- Brille, Narbe -----
    if (GE.brille === 'rund') {
      const bf = GE.brilleFarbe ?? 0x1c1c22, ey = AF.ey;
      for (const s of [-1, 1]) {
        const ex = s * 33;
        b.flach(kopf, ellipse(ex, ey, 24, 24), misch(haut, 0xdff0f6, 0.4), 20.9);
        fl(kopf, [[ex - 12, ey + 14], [ex - 2, ey + 4]], 3, 0xffffff, 20.95);
        b.flach(kopf, strich(ellipse(ex, ey, 25, 25, 0, 36).concat([[ex + 25, ey]]), 4.6), bf, 23.8);
        fl(kopf, [[s * 58, ey + 4], [s * 84, ey + 10]], 3.6, bf, 23.8);
      }
      fl(kopf, [[-9, ey + 5], [0, ey + 9], [9, ey + 5]], 4, bf, 23.8);
    }
    if (GE.narbe === 'auge_L') {                               // kleine Narbe unter dem linken Auge mit zwei Stichen
      const y0 = AF.ey - AF.ry - 9;
      fl(kopf, [[20, y0], [31, y0 - 2], [43, y0 + 1]], 2.6, DL, 23.5);
      for (const u of [26, 37]) fl(kopf, [[u - 1, y0 + 5], [u + 1, y0 - 8]], 2.2, DL, 23.5);
    }
  } else {
    for (const X of ['L', 'R']) { const s = X === 'L' ? 1 : -1; const lid = b.knochen('lid_' + X, kopf, [s * 31, 1397]); lid.userData.offenY = lid.position.y; lid.userData.hub = 14; lid.userData.zu = true; knoten('iris_' + X, kopf, [s * 31, 1390]); knoten('braue_' + X, kopf, [s * 32, 1414]); }
    b.knochen('mund_offen', kiefer, [0, 1322]);
  }

  // ---------- Haare ----------
  const hf = FR.farbe ?? 0x2a2a30, hDunkel = hell(hf) < 0.25;
  const hl = FR.linie ?? (hDunkel ? misch(hf, 0x8a90a8, 0.45) : dunkler(hf, C ? 0.5 : 0.3));       // Haarlinien
  const hg = FR.glanz ?? (hDunkel ? misch(hf, 0x9aa6c8, 0.5) : heller(hf, 0.5));
  const rad = (g) => (g * Math.PI) / 180;
  const ell = (a, f = 1, fy = f) => [90 * f * Math.cos(a), 1408 + 102 * fy * Math.sin(a)];
  let sh = 5; const rh = () => { sh = (sh * 9301 + 49297) % 233280; return sh / 233280; };
  const ANS = {
    gerade: [[-89, 1420], [-80, 1444], [-56, 1448], [-30, 1450], [0, 1452], [30, 1450], [56, 1448], [80, 1444], [89, 1420]],
    hoch: [[-89, 1416], [-82, 1450], [-58, 1466], [-28, 1472], [0, 1474], [28, 1472], [58, 1466], [82, 1450], [89, 1416]],
    pony: [[-90, 1396], [-86, 1430], [-73, 1436], [-58, 1428], [-42, 1438], [-36, 1430], [-14, 1440], [-6, 1431], [22, 1440], [30, 1431], [48, 1438], [56, 1429], [73, 1436], [86, 1430], [90, 1396]],
    sanft: [[-90, 1396], [-86, 1430], [-66, 1437], [-40, 1432], [-14, 1439], [12, 1436], [38, 1432], [64, 1437], [86, 1430], [90, 1396]],   // weiche Fransen (nur wenn ansatz: 'sanft')
    scheitel: [[-90, 1392], [-85, 1428], [-62, 1452], [-30, 1468], [0, 1477], [30, 1468], [62, 1452], [85, 1428], [90, 1392]],
    seite: [[-90, 1394], [-86, 1432], [-68, 1454], [-44, 1468], [-34, 1474], [-10, 1462], [24, 1452], [56, 1444], [84, 1430], [90, 1394]],
    topf: [[-92, 1392], [-90, 1434], [-60, 1439], [0, 1441], [60, 1439], [90, 1434], [92, 1392]],
  };
  const kappe = ({ f = 1, fy = f, a0 = 8, a1 = 172, stachel = null, locken = 0, ansatz = ANS.gerade, L = 25, glatt = 0, linien = 12, ohneAnsatz = false, seiten = null } = {}) => {
    const aussen = [];
    if (stachel) {
      const N = stachel.n ?? 15;
      for (let k = 0; k < N; k++) {
        const k0 = rad(a0 + ((a1 - a0) * k) / N), k1 = rad(a0 + ((a1 - a0) * (k + 1)) / N), am = (k0 + k1) / 2;
        const sn2 = Math.max(0, Math.sin(am)) ** 2, wild = stachel.wild ?? 1, jit = wild ? 1 + wild * (rh() - 0.5) * 0.9 : 1, seite = stachel.seite ?? 1;
        const len = (stachel.len ?? 0.7) * (seite + (1 - seite) * sn2) * (14 + 16 * sn2 + (k % 2 ? 7 : 0)) * jit;
        aussen.push(ell(k0, 0.99 * f));
        const tp = ell(am - Math.cos(am) * (stachel.neig ?? 0.12) + (wild ? (rh() - 0.5) * 0.12 * wild : 0), f + len / 100);
        aussen.push([tp[0] + Math.cos(am) * 6, tp[1] + 1.5]);
      }
      aussen.push(ell(rad(a1), 0.99 * f));
    } else if (locken) {
      const N = Math.round((a1 - a0) / 26);
      for (let k = 0; k < N; k++) {
        const k0 = a0 + ((a1 - a0) * k) / N, d = (a1 - a0) / N, o = locken * (0.85 + 0.3 * rh());
        aussen.push(ell(rad(k0), f, fy), ell(rad(k0 + d * 0.22), f + o * 0.8, fy + o * 0.8), ell(rad(k0 + d * 0.5), f + o, fy + o), ell(rad(k0 + d * 0.78), f + o * 0.8, fy + o * 0.8));
      }
      aussen.push(ell(rad(a1), f, fy));
    } else for (let i = 0; i <= 26; i++) aussen.push(ell(rad(a0 + ((a1 - a0) * i) / 26), f, fy));
    const hR = T(kopf, seiten ? [...aussen, ...seiten.slice().reverse().map(([u, v]) => [-u, v]), ...ansatz, ...seiten] : [...aussen, ...ansatz], { farbe: hf, L, glatt, kante: 5, lichtSenk: 0 });
    if (!ohneAnsatz) {                                         // Haaransatz ohne Linie: Stirnhaut geht direkt ins Haar über
      const st = ansatz.filter(([u]) => Math.abs(u) <= 74);
      if (st.length > 1) b.flach(kopf, [...st, ...st.slice().reverse().map(([u, v]) => [u, v - 10 * KF])], haut, L + 0.9);
    }
    for (let k = 0; k < linien; k++) {
      const a = rad(16 + k * (148 / linien) + rh() * 5), f0 = (0.6 + rh() * 0.12) * f, f1 = f0 + 0.16 + rh() * 0.1;
      ln(hR, [ell(a, f0), ell(a - Math.cos(a) * 0.08, (f0 + f1) / 2), ell(a - Math.cos(a) * 0.16, f1)], 2, hl);
    }
    for (const [g0, g1, ff] of [[112, 148, 0.84], [98, 108, 0.82]]) ln(hR, Array.from({ length: 7 }, (_, q) => ell(rad(g0 + ((g1 - g0) * q) / 6), ff * f, ff * fy)), 5, hg);
    return hR;
  };
  const straehne = (pts, L, linien = [], glatt = 2) => { const r = T(kopf, pts, { farbe: hf, L, glatt, lichtSenk: 0 }); for (const l of linien) ln(r, l, 2, hl); return r; };
  const band = (cx, cy, rx, ry, L, farbe = FR.band ?? 0xc23b30) => T(kopf, ellipse(cx, cy, rx, ry), { farbe, L, kontur: 0.6 });
  const stirn = () => {                                       // drei weiche, spitze Stirnsträhnen
    for (const [a, tx, ty, w, kb, r] of [[-17, -13, 1426, 8, 3, 1], [0, 3, 1414, 9, -1, 0], [17, 15, 1428, 8, -3, 2]]) {
      const my = (1450 + ty) / 2 + 2, mx = (a + tx) / 2 + kb, li = [[a - w, 1450], [mx - w * 0.5, my], [tx, ty]], re = [[a + w, 1450], [mx + w * 0.55, my], [tx, ty]];
      b.teil(kopf, [[a - w, 1474], [a + w, 1474], ...re, ...li.slice(0, 2).reverse()], { farbe: hf, L: 26.2, glatt: 1, kontur: 0 });
      fl(kopf, li, r === 2 ? 1.6 : 2.4, r === 2 ? hl : DL, 26.3); fl(kopf, re, r === 1 ? 1.6 : 2.4, r === 1 ? hl : DL, 26.3);
    }
  };
  const koteletten = () => { for (const s of [-1, 1]) { b.clip(gR, [[s * 66, 1452], [s * 92, 1452], [s * 92, 1352], [s * 78, 1350], [s * 69, 1392]], hf); for (let yy = 1436; yy > 1364; yy -= 9) ln(gR, [[s * 72, yy], [s * 84, yy - 2]], 1.5, hl); } };
  const FA = FR.art;
  if (!MASKE) {
    if (FA === 'stachel') {
      kappe({ stachel: { n: FR.n ?? 15, len: FR.len ?? 0.7, wild: FR.wild ?? 1, seite: FR.seite ?? 1 }, ansatz: ANS.gerade });
      if (FR.pony !== false) stirn();
      if (FR.koteletten !== false) koteletten();
      if (FR.struppig) for (const s of [-1, 1]) {                // wilde Büschel, die seitlich unter dem Hut hervorstehen
        b.teil(kopf, [[s * 76, 1462], [s * 104, 1452], [s * 124, 1430], [s * 100, 1432], [s * 118, 1400], [s * 96, 1410], [s * 108, 1376], [s * 88, 1392], [s * 94, 1356], [s * 78, 1384]], { farbe: hf, L: 26.1, kontur: 0.8 });
        fl(kopf, [[s * 84, 1446], [s * 100, 1436]], 1.8, hl, 26.15); fl(kopf, [[s * 84, 1420], [s * 96, 1410]], 1.8, hl, 26.15);
      }
    } else if (FA === 'bob') {
      // schulterlang, am Kopf anliegend: Kappe mit Strähnen-Pony und zwei Seitenpartien in EINER Fläche (keine Fuge), Enden in Spitzen
      straehne([[-88, 1440], [-92, 1320], [-94, 1270], [-84, 1246], [-66, 1262], [-48, 1242], [-28, 1258], [-8, 1240], [12, 1258], [32, 1242], [50, 1262], [70, 1244], [90, 1268], [92, 1320], [88, 1440]], 4,
        [[[-40, 1300], [-44, 1262]], [[30, 1300], [34, 1262]]], 0);
      const sr = [[72, 1426], [70, 1384], [70, 1340], [73, 1310], [78, 1288], [77, 1266], [84, 1280], [88, 1254], [94, 1276], [100, 1260], [102, 1290], [104, 1320], [104, 1350], [101, 1372]];
      const po = [[-88, 1398], [-86, 1428], [-74, 1440], [-66, 1428], [-54, 1442], [-44, 1431], [-30, 1444], [-20, 1430], [-6, 1444], [4, 1432], [18, 1444], [30, 1429], [44, 1442], [54, 1430], [64, 1440], [72, 1426]];
      const hR = kappe({ f: 1.07, fy: 1.04, a0: -14, a1: 194, ansatz: po.slice(2, -1), glatt: 0, seiten: sr, linien: 14 });
      for (const s of [-1, 1]) { ln(hR, [[s * 88, 1420], [s * 92, 1340], [s * 90, 1272]], 2, hl); ln(hR, [[s * 80, 1396], [s * 82, 1320], [s * 81, 1280]], 2, hl); ln(hR, [[s * 98, 1380], [s * 99, 1310], [s * 97, 1272]], 2, hl); }
      for (const u of [-56, -34, -8, 16, 42]) ln(hR, [[u - 4, 1470], [u, 1446]], 2, hl);
      ln(hR, Array.from({ length: 9 }, (_, q) => ell(rad(58 + q * 8), 0.9, 0.86)), 4, hg);                     // Glanzbogen
    } else if (FA === 'kinn') {
      // kurz und kinnlang (Nami): Haar am Hinterkopf endet am Kinn; runder Haaransatz mit Seitenpony (keine Ecken an den Schläfen);
      // die Seitenpartien liegen vor den Ohren neben dem Gesicht und enden in einer kleinen Spitze nach innen. Nichts liegt auf dem Gesicht.
      const bis = FR.bis ?? G.cy + 4;
      straehne([[-88, 1440], [-90, 1366], [-90, 1322], [-86, bis + 24], [-74, bis + 10], [-58, bis + 18], [-40, bis + 4], [-14, bis + 12], [14, bis + 12], [40, bis + 4], [58, bis + 18], [74, bis + 10], [86, bis + 24], [90, 1322], [90, 1366], [88, 1440]], 4,
        [[[-50, bis + 52], [-52, bis + 20]], [[46, bis + 52], [50, bis + 20]]], 0);
      const sr = [[75, 1430], [73, 1394], [72, 1354], [70, 1326], [65, bis + 27], [58, bis + 11], [70, bis + 7], [82, bis + 12], [91, bis + 28], [96, 1332], [97, 1358], [95.5, 1380]];
      const po = FR.ponyGlatt ? [[-64, 1440], [-52, 1432], [-40, 1424], [-26, 1431], [-12, 1436], [2, 1429], [14, 1436], [28, 1442], [42, 1434], [54, 1439], [68, 1440]]   // weiche Fransen statt Zacken (nur mit FR.ponyGlatt)
        : [[-64, 1441], [-53, 1436], [-44, 1448], [-31, 1440], [-20, 1452], [-7, 1443], [6, 1454], [17, 1441], [26, 1451], [40, 1445], [50, 1452], [60, 1445], [68, 1440]];
      const hR = kappe({ f: 1.08, fy: 1.05, a0: -14, a1: 194, ansatz: po, glatt: 1, seiten: sr, linien: 12 });
      for (const s of [-1, 1]) { ln(hR, [[s * 89, 1420], [s * 93, 1350], [s * 88, bis + 30]], 2, hl); ln(hR, [[s * 81, 1396], [s * 82, 1330], [s * 76, bis + 26]], 2, hl); ln(hR, [[s * 99, 1376], [s * 99, 1330]], 2, hl); }
      for (const [u, d] of [[-44, -6], [-20, -4], [6, -2], [26, 3], [50, 6]]) ln(hR, [[u + d, 1482], [u, 1456]], 2, hl);     // Ponysträhnen
      ln(hR, Array.from({ length: 9 }, (_, q) => ell(rad(58 + q * 8), 0.9, 0.86)), 4, hg);
    } else if (FA === 'lang') {
      const bis = FR.bis ?? 990;
      const wv = FR.welle ? (pts) => pts.map(([u, v]) => (v >= 1250 ? [u, v] : [u + FR.welle * Math.sin(v / 24) * Math.min(1, (1250 - v) / 90), v])) : (pts) => pts;   // welliges Haar (nur wenn FR.welle gesetzt)
      const wl = (ls) => (FR.welle ? ls.map(wv) : ls);
      straehne(wv([[-92, 1460], [-100, 1380], [-116, 1290], [-142, 1180], [-154, 1090], [-146, bis], [-70, bis - 18], [0, bis - 8], [70, bis - 18], [146, bis], [154, 1090], [142, 1180], [116, 1290], [100, 1380], [92, 1460]]), 4,
        wl([[[-110, 1200], [-116, bis + 20]], [[112, 1180], [118, bis + 20]], [[-60, 1080], [-62, bis]], [[64, 1080], [60, bis]]]));
      kappe({ f: 1.06, a0: -10, a1: 190, ansatz: ANS[FR.ansatz ?? 'scheitel'], glatt: 1 });
      const vk = (1240 - (FR.vornBis ?? 1030)) / 210, vy = (pts) => pts.map(([u, v]) => [u, v >= 1240 ? v : 1240 - (1240 - v) * vk]);   // FR.vornBis: so tief fallen die vorderen Strähnen (Standard 1030 = Brust)
      for (const s of [-1, 1]) straehne(wv(vy([[s * 88, 1452], [s * 98, 1410], [s * 104, 1380], [s * 109, 1330], [s * 112, 1290], [s * 116, 1240], [s * 119, 1190], [s * 118, 1140], [s * 116, 1100], [s * 112, 1048], [s * 104, 1082], [s * 98, 1030], [s * 91, 1076], [s * 84, 1050], [s * 83, 1096], [s * 85, 1140], [s * 85, 1180], [s * 82, 1230], [s * 79, 1270], [s * 77, 1310], [s * 75, 1350], [s * 73, 1390], [s * 72, 1420]])), 26.3,
        wl([[[s * 94, 1410], [s * 100, 1300], [s * 104, 1180], [s * 104, 1076]], [[s * 84, 1380], [s * 90, 1270], [s * 94, 1170], [s * 92, 1090]], [[s * 108, 1300], [s * 112, 1190], [s * 110, 1110]]].map(vy)), 0);
      if (FR.pony) { stirn(); for (const [u0, u1] of [[-60, -52], [-36, -30], [36, 30], [60, 52]]) fl(kopf, [[u0, 1484], [u1, 1456]], 2, hl, 26.25); }
    } else if (FA === 'zopf') {
      kappe({ f: 1.03, ansatz: ANS.hoch, glatt: 1, linien: 9 });
      if (FR.koteletten !== false) koteletten();
      const bis = FR.bis ?? 1076, zs = FR.seite ?? 1;                                                // Zopf fällt vorn über die Schulter
      straehne([[30, 1302], [58, 1300], [84, 1240], [96, 1160], [92, bis + 20], [76, bis], [66, bis + 40], [70, 1170], [60, 1236], [36, 1262]].map(([u, v]) => [zs * u, v]), 12.9,
        [[[zs * 56, 1280], [zs * 80, 1200], [zs * 82, bis + 30]]]);
      band(zs * 62, 1252, 15, 10, 12.95, FR.band ?? 0xd9cba7);
      if (FR.geflochten) for (let yy = 1230; yy > bis + 30; yy -= 34) fl(kopf, [[zs * 68, yy], [zs * 92, yy - 16]], 2.2, hl, 12.93);
    } else if (FA === 'zopf_hoch') {
      T(kopf, [[-20, 1500], [-26, 1540], [-8, 1568], [0, 1548], [10, 1572], [28, 1540], [20, 1500]], { farbe: hf, L: 24.8, glatt: 1 });
      band(0, 1506, 20, 9, 24.9, FR.band ?? 0xd9cba7);
      kappe({ f: 1.02, stachel: FR.wild ? { n: 13, len: 0.4, wild: 1 } : null, ansatz: ANS.hoch, glatt: FR.wild ? 0 : 1, linien: 9 });
      if (FR.koteletten !== false) koteletten();
    } else if (FA === 'zoepfe') {
      kappe({ f: 1.05, a0: -8, a1: 188, ansatz: ANS[FR.ansatz ?? 'pony'], glatt: 0 });
      for (const s of [-1, 1]) {
        const n = FR.glieder ?? 6;
        for (let i = 0; i < n; i++) { const q = i / (n - 1), cx = s * (100 + 16 * q + (i % 2 ? 5 : -3)), cy = 1356 - (FR.lang ?? 190) * q; const z = T(kopf, ellipse(cx, cy, 21 - 3 * q, 25, s * 0.25), { farbe: hf, L: 26.3 + i * 0.01, kontur: 0.75 }); ln(z, [[cx - s * 12, cy + 12], [cx + s * 10, cy - 12]], 2, hl); }
        { const dz = (FR.lang ?? 190) - 190; T(kopf, [[s * 106, 1160 - dz], [s * 126, 1156 - dz], [s * 132, 1112 - dz], [s * 118, 1086 - dz], [s * 104, 1114 - dz]], { farbe: hf, L: 26.28, glatt: 1, kontur: 0.75 }); }
        band(s * 96, 1378, 13, 10, 26.45); band(s * 117, 1160 - ((FR.lang ?? 190) - 190), 13, 9, 26.45);
      }
    } else if (FA === 'locken') {
      kappe({ f: 1.1, fy: 1.02, a0: -42, a1: 222, locken: 0.24, ansatz: [[-60, 1330], [60, 1330]], L: 18, glatt: 1, linien: 0, ohneAnsatz: true });
      const top = kappe({ f: 1.0, a0: 4, a1: 176, locken: 0.16, ansatz: ANS.gerade, glatt: 1, linien: 0 });
      for (let k = 0; k < 12; k++) { const p = ell(rad(20 + k * 13), 0.86 + 0.12 * (k % 2)); ln(top, Array.from({ length: 6 }, (_, q) => [p[0] + Math.cos(q * 0.9 + k) * 7, p[1] + Math.sin(q * 0.9 + k) * 7]), 2, hl); }
    } else if (FA === 'topf') {
      const top = kappe({ f: 1.1, fy: FR.hoch ?? 1.14, a0: -6, a1: 186, ansatz: ANS.topf, glatt: 1, linien: 0 });
      ln(top, Array.from({ length: 9 }, (_, q) => ell(rad(40 + q * 12.5), 0.78 * 1.1, 0.8 * (FR.hoch ?? 1.14))), 2, hl);
      for (const u of [-60, -30, 0, 30, 60]) ln(top, [[u, 1466], [u * 1.02, 1446]], 2, hl);
    } else if (FA === 'tolle') {                               // Tolle (Yonji): kurze Seiten, vorn eine hochgekämmte Haarwelle über der Stirn
      kappe({ f: 1.03, ansatz: ANS.hoch, glatt: 1, linien: 6 });
      if (FR.koteletten !== false) koteletten();
      const to = straehne([[-76, 1454], [-92, 1490], [-88, 1532], [-62, 1566], [-22, 1584], [26, 1584], [66, 1564], [90, 1528], [90, 1492], [74, 1466], [46, 1476], [16, 1469], [-16, 1474], [-46, 1464]], 26.2,
        [[[-64, 1484], [-58, 1530], [-26, 1562]], [[-30, 1486], [-16, 1532], [20, 1562]], [[14, 1484], [32, 1526], [58, 1546]], [[50, 1488], [68, 1512]]]);
      ln(to, [[-74, 1512], [-58, 1546], [-28, 1566]], 5, hg);                                                // Glanzbogen
    } else if (FA === 'auge') {
      kappe({ f: 1.07, a0: -10, a1: 190, ansatz: ANS.seite, glatt: 1, linien: 8 });
      straehne([[-94, 1450], [-103, 1390], [-101, 1332], [-89, 1310], [-79, 1334], [-77, 1390], [-73, 1436]], 26.1, [[[-92, 1420], [-94, 1340]]]);
      straehne([[96, 1404], [103, 1344], [95, 1314], [81, 1328], [79, 1384]], 26.15, []);
      straehne([[-42, 1476], [10, 1484], [70, 1472], [95, 1442], [101, 1386], [93, 1340], [77, 1324], [63, 1352], [45, 1369], [21, 1379], [3, 1401], [-13, 1433], [-30, 1458]], 26.2,
        [[[-20, 1466], [30, 1440], [70, 1380], [80, 1338]], [[10, 1474], [56, 1450], [88, 1400]], [[-6, 1440], [26, 1400], [50, 1372]]]);
    } else if (FA === 'kranz') {
      for (const s of [-1, 1]) straehne([[s * 66, 1482], [s * 80, 1466], [s * 90, 1440], [s * 92, 1410], [s * 84, 1404], [s * 79, 1424], [s * 74, 1450]], 25, [[[s * 78, 1462], [s * 86, 1420]], [[s * 72, 1470], [s * 80, 1436]]]);
      ln(gR, [[-52, 1462], [-34, 1476], [-12, 1482]], 5, HG);
      if (FR.dutt) {                                           // kleiner Haarknoten oben auf der Halbglatze
        const du = T(kopf, [[-15, 1504], [-23, 1520], [-18, 1538], [0, 1546], [18, 1538], [23, 1520], [15, 1504]], { farbe: hf, L: 24.8, glatt: 2 });
        ln(du, [[-9, 1512], [-11, 1532]], 2, hl); ln(du, [[5, 1512], [8, 1534]], 2, hl);
        band(0, 1507, 15, 6, 24.9, FR.band ?? 0x8a2a2a);
      }
    } else if (FA === 'glatze') ln(gR, [[-52, 1462], [-34, 1476], [-12, 1482]], 5, HG);
  }

  // ---------- Kopfbedeckung ----------
  const HU = S.hut;
  if (HU?.art === 'strohhut') {
    const sf = HU.farbe ?? 0xe6c35c, sl = dunkler(sf, C ? 0.55 : 0.3);
    const kr = T(kopf, ellipse(0, 1468, 202, 33, 0, 48), { farbe: sf, L: 27 });
    for (const [rx, ry] of [[168, 25], [132, 17]]) ln(kr, Array.from({ length: 25 }, (_, q) => { const a = Math.PI + (Math.PI * q) / 24; return [rx * Math.cos(a), 1468 + ry * Math.sin(a)]; }), 1.8, sl);
    for (const u of [-150, -90, -30, 30, 90, 150]) ln(kr, [[u * 0.72, 1452], [u, 1440]], 1.8, sl);
    const kn = T(kopf, [[-102, 1472], [-105, 1514], [-85, 1553], [-40, 1573], [0, 1577], [40, 1573], [85, 1553], [105, 1514], [102, 1472]], { farbe: sf, L: 27.2, glatt: 2 });
    b.clip(kn, [[-140, 1504], [140, 1504], [140, 1460], [-140, 1460]], HU.band ?? 0xc0392b);
    ln(kn, [[-110, 1504], [110, 1504]], 2.2, dunkler(HU.band ?? 0xc0392b, 0.6));
    for (const [yy, w] of [[1528, 84], [1550, 62]]) ln(kn, [[-w, yy], [0, yy + 6], [w, yy]], 1.8, sl);
  } else if (HU?.art === 'hut_feder') {
    const f = HU.farbe ?? 0x1e1e24;
    const kr = T(kopf, ellipse(0, 1470, 224, 35, -0.03, 48), { farbe: f, L: 27 });
    ln(kr, Array.from({ length: 25 }, (_, q) => { const a = Math.PI + (Math.PI * q) / 24; return [180 * Math.cos(a), 1470 + 24 * Math.sin(a)]; }), 2, 0x4c4e5a);
    const kn = T(kopf, [[-98, 1476], [-106, 1532], [-80, 1576], [0, 1592], [80, 1576], [106, 1532], [98, 1476]], { farbe: f, L: 27.2, glatt: 2 });
    b.clip(kn, [[-140, 1506], [140, 1506], [140, 1460], [-140, 1460]], HU.band ?? 0x7a1c1f);
    const fe = T(kopf, [[56, 1496], [90, 1560], [150, 1616], [226, 1640], [290, 1616], [318, 1560], [300, 1512], [270, 1500], [284, 1548], [258, 1584], [204, 1592], [150, 1566], [110, 1520], [84, 1484]], { farbe: HU.feder ?? 0xf1ede0, L: 27.4, glatt: 2 });
    const kiel = [[70, 1494], [110, 1552], [160, 1596], [226, 1614], [280, 1594], [302, 1552], [290, 1516]];
    ln(fe, kiel, 2.2, 0x8a8478);
    for (let q = 1; q < kiel.length - 1; q++) { const [u, v] = kiel[q]; ln(fe, [[u, v], [u + 14, v + 18]], 1.6, 0x8a8478); ln(fe, [[u, v], [u - 4, v - 20]], 1.6, 0x8a8478); }
  } else if (HU?.art === 'kopftuch') {
    const f = HU.farbe ?? 0x6c7a3a, TL = falte(f), aussen = [];
    for (let i = 0; i <= 26; i++) aussen.push(ell(rad(4 + (172 * i) / 26), 1.06));
    for (const pts of [[[98, 1442], [130, 1410], [121, 1394], [94, 1428]], [[98, 1438], [116, 1382], [103, 1376], [90, 1424]]]) T(kopf, pts, { farbe: f, L: 27.1, glatt: 1, kontur: 0.8 });
    const tu = T(kopf, [...aussen, [-94, 1428], [-60, 1438], [0, 1442], [60, 1438], [94, 1428]], { farbe: f, L: 27.2, glatt: 1 });
    ln(tu, [[-60, 1470], [-20, 1520], [10, 1500]], 2.2, TL); ln(tu, [[40, 1460], [66, 1490]], 2.2, TL); ln(tu, [[-94, 1444], [0, 1458], [94, 1444]], 2.2, TL);
    if (HU.muster != null) for (const [u, v] of [[-50, 1500], [0, 1480], [50, 1500], [-24, 1470], [26, 1530], [-10, 1536]]) b.clip(tu, ellipse(u, v, 7, 7, 0, 12), HU.muster);
    T(kopf, ellipse(99, 1440, 13, 11), { farbe: f, L: 27.3, kontur: 0.8 });
    if (HU.brille) {                                          // Schutzbrille auf der Stirn
      const rm = T(kopf, strich([[-93, 1450], [-40, 1462], [0, 1464], [40, 1462], [93, 1450]], 13, 3), { farbe: 0x2a2a30, L: 27.4, kontur: 0.6 });
      for (const s of [-1, 1]) { const gl = T(kopf, ellipse(s * 31, 1464, 25, 19), { farbe: 0x8a8f9a, L: 27.5 }); b.clip(gl, ellipse(s * 31, 1464, 18, 13), 0x9fd0e0); b.clip(gl, strich([[s * 31 - 10, 1470], [s * 31 - 2, 1474]], 3), 0xffffff); }
      void rm;
    }
  } else if (HU?.art === 'marine_muetze') {
    const f = HU.farbe ?? 0xf4f1ea, bl = HU.band ?? 0x2f4f8a;
    const kn = T(kopf, [[-93, 1458], [-99, 1502], [-83, 1540], [0, 1552], [83, 1540], [99, 1502], [93, 1458]], { farbe: f, L: 27, glatt: 2 });
    b.clip(kn, [[-140, 1484], [140, 1484], [140, 1440], [-140, 1440]], bl);
    ln(kn, [[-110, 1484], [110, 1484]], 2, dunkler(bl, 0.5));
    const em = T(kopf, ellipse(0, 1514, 13, 11), { farbe: 0xc9a23a, L: 27.1, kontur: 0.5 }); b.clip(em, ellipse(0, 1514, 6, 5), bl);
    const sc = T(kopf, [[-95, 1462], [95, 1462], [102, 1444], [60, 1434], [0, 1431], [-60, 1434], [-102, 1444]], { farbe: bl, L: 27.3, glatt: 1 });
    ln(sc, [[-80, 1444], [0, 1439], [80, 1444]], 2, heller(bl, 0.4));
  } else if (MASKE) {
    // King: spitze schwarze Ledermaske. Stachelkamm, Nähte mit Nieten, Stirnriemen mit Spitznieten, Schutzbrille mit glühendem Sichtschlitz, Atemgitter.
    const f = HU.farbe ?? 0x1e1e24, ML = 0x55586a, MG = 0x7a7e92, NI = HU.niete ?? 0xb9bcc4, RA = 0x34363f;
    for (const [u, h, br] of [[-80, 40, 12], [-55, 66, 14], [-28, 94, 15], [0, 120, 16], [28, 94, 15], [55, 66, 14], [80, 40, 12]]) {      // Stachelkamm (hinter der Haube)
      const y0 = 1486 - Math.abs(u) * 0.3;
      const st = T(kopf, [[u - br, y0], [u + br, y0], [u * 1.22, y0 + h]], { farbe: f, L: 26.9, kontur: 0.9 });
      ln(st, [[u - br * 0.4, y0 + 8], [u * 1.19 - 1, y0 + h - 12]], 2.2, MG);
      b.clip(st, [[u - br - 2, y0 + 15], [u + br + 2, y0 + 15], [u + br + 2, y0 + 7], [u - br - 2, y0 + 7]], RA);                    // Metallring am Fuß des Stachels
    }
    const mk = T(kopf, [[-(G.cw + 8), G.cy - 10], [G.cw + 8, G.cy - 10], [G.jx + 12, G.jy - 4], [101, 1390], [97, 1452], [76, 1492], [36, 1518], [0, 1534], [-36, 1518], [-76, 1492], [-97, 1452], [-101, 1390], [-(G.jx + 12), G.jy - 4]], { farbe: f, L: 27, glatt: 1 });
    const niete = (u, v, r = 4.2) => { b.clip(mk, ellipse(u, v, r + 1.6, r + 1.6, 0, 12), 0x0b0a0c); b.clip(mk, ellipse(u, v, r, r, 0, 12), NI); b.clip(mk, ellipse(u - r * 0.3, v + r * 0.3, r * 0.34, r * 0.34, 0, 8), 0xffffff); };
    ln(mk, [[0, 1532], [0, 1424]], 2.4, ML);                                                                                       // Mittelnaht mit Stichen
    for (let v = 1522; v > 1430; v -= 13) ln(mk, [[-5, v], [5, v - 3]], 1.8, ML);
    ln(mk, [[-72, 1474], [-52, 1500], [-26, 1514]], 4.5, MG);                                                                      // Lederglanz
    ln(mk, [[-88, 1420], [-92, 1380]], 3.5, MG);
    for (const s of [-1, 1]) {
      ln(mk, [[s * 58, 1506], [s * 80, 1452], [s * 86, 1384], [s * 70, 1318], [s * 40, G.cy + 2]], 2.4, ML);                       // Seitennaht
      for (const [u, v] of [[70, 1478], [84, 1436], [84, 1340], [62, 1306]]) niete(s * u, v, 3.8);
      ln(mk, [[s * 96, 1440], [s * 72, 1448]], 2.2, ML);
    }
    b.clip(mk, [[-110, 1454], [0, 1462], [110, 1454], [110, 1436], [0, 1444], [-110, 1436]], RA);                                  // Stirnriemen
    ln(mk, [[-100, 1454], [0, 1462], [100, 1454]], 1.8, ML); ln(mk, [[-100, 1436], [0, 1444], [100, 1436]], 1.8, 0x0b0a0c);
    for (const u of [-66, -34, 0, 34, 66]) {                                                                                       // Spitznieten auf dem Riemen
      const v = 1453 - Math.abs(u) * 0.07;
      const sn = T(kopf, [[u - 8, v - 6], [u + 8, v - 6], [u * 1.06, v + 22]], { farbe: NI, L: 27.06, kontur: 0.55 });
      b.clip(sn, [[u - 9, v - 7], [u - 1, v - 7], [u * 1.06 - 1, v + 22]], 0xffffff);
    }
    b.clip(mk, [[-104, 1408], [-60, 1404], [60, 1404], [104, 1408], [104, 1384], [60, 1388], [-60, 1388], [-104, 1384]], RA);      // Brillenband um den Kopf
    for (const s of [-1, 1]) {                                                                                                     // Schutzbrille: Metallrahmen, dunkles Glas, glühender Sichtschlitz
      const rah = [[10, 1396], [20, 1416], [54, 1422], [72, 1404], [64, 1378], [26, 1370], [12, 1380]].map(([u, v]) => [s * u, v]);
      const ra = T(kopf, rah, { farbe: 0x4a4c5a, L: 27.1, glatt: 1, kontur: 0.75 });
      const mx = s * 40, my = 1396;
      b.clip(ra, rah.map(([u, v]) => [mx + (u - mx) * 0.76, my + (v - my) * 0.72]), 0x2a0e0a);
      b.clip(ra, [[s * 20, 1392], [s * 56, 1407], [s * 61, 1399], [s * 25, 1385]], HU.auge ?? 0xe2572b);
      b.clip(ra, [[s * 25, 1391], [s * 52, 1402.5], [s * 55, 1399], [s * 28, 1387.5]], 0xffd27a);
      b.clip(ra, strich([[s * 20, 1411], [s * 34, 1414]], 2.6), 0xb9bcc4);
      for (const [u, v] of [[14, 1396], [66, 1402]]) { b.clip(ra, ellipse(s * u, v, 2.6, 2.6, 0, 8), 0xd8dbe0); }
    }
    T(kopf, [[-12, 1402], [12, 1402], [10, 1388], [-10, 1388]], { farbe: 0x4a4c5a, L: 27.12, kontur: 0.6 });                        // Steg
    const gi = T(kopf, [[-34, 1350], [34, 1350], [40, 1322], [26, G.cy + 6], [-26, G.cy + 6], [-40, 1322]], { farbe: 0x2a2b33, L: 27.08, glatt: 1, kontur: 0.7 });   // Atemgitter
    for (const v of [1340, 1326, 1312, 1298]) if (v > G.cy + 12) b.clip(gi, strich([[-24 + (1340 - v) * 0.12, v], [24 - (1340 - v) * 0.12, v]], 4), 0x0b0a0c);
    for (const s of [-1, 1]) { b.clip(gi, ellipse(s * 30, 1342, 3.2, 3.2, 0, 8), NI); ln(mk, [[s * 40, 1330], [s * 84, 1352]], 5, RA); }
    ln(mk, [[-8, 1374], [0, 1364], [8, 1374]], 2.4, ML);
  }

  // ---------- Zubehör ----------
  const dinge = [], waagrecht = [];
  const merke = (name, o) => { (schalter[name] ??= []).push(o); return o; };
  for (const z of S.zubehoer ?? []) {
    const nm = z.name ?? z.art;
    if (z.art === 'schwert') {
      if (z.ort === 'ruecken') {
        const bei = z.bei ?? [-238, 1467], name = 'ruecken_' + nm;
        FEST[name] = { o: bei, f: (z.f ?? 0.9) / groesse, wie: z.eltern ?? 'brust' };
        const r = zeichneSchwert(b, z.eltern ? K[z.eltern] : brust, z.typ, { bei, L: z.L ?? 2, name, scheide: z.scheide ?? false, winkel: z.winkel ?? 3.576 });   // z.eltern: z. B. 'kopf' (Schwert im Mund)
        merke(nm, r.knochen);
      } else {
        const X = z.ort === 'hand_L' ? 'L' : 'R', A = ARM[X], bei = [A.hg[0], A.hg[1] - 70], name = 'ding_' + X + '_' + nm;
        FEST[name] = { o: bei, f: (z.f ?? 1) / groesse, wie: 'hand_' + X };            // Schwerter in echter Größe (unabhängig von der Figurgröße)
        const fas = z.fassen ?? 0;                             // fassen > 0: die Faust hält die Scheide (so weit über der Griffmitte), nicht den Griff
        let r;
        if (fas) {
          const piv = b.knochen(name, K['hand_' + X], bei);   // Drehpunkt bleibt in der Faust
          FEST[name + '_1'] = FEST[name];
          zeichneSchwert(b, piv, z.typ, { bei: [bei[0], bei[1] - fas], L: z.L ?? 34.5, name: name + '_1', scheide: z.scheide ?? false });
          r = { knochen: piv };
        } else r = zeichneSchwert(b, K['hand_' + X], z.typ, { bei, L: z.L ?? 34.5, name, scheide: z.scheide ?? false });
        if (z.mit) {                                           // zweites Schwert im selben Griff (Bündel): liegt dahinter, leicht gefächert
          const n2 = name + '_2', sx = X === 'L' ? 1 : -1;
          FEST[n2] = { o: bei, f: (z.f ?? 1) / groesse, wie: 'hand_' + X };
          zeichneSchwert(b, r.knochen, z.mit, { bei: [bei[0] + sx * 15, bei[1] + 6 - fas], L: (z.L ?? 34.5) - 0.2, name: n2, scheide: z.scheide ?? false, winkel: -sx * 0.11 });
        }
        dinge.push({ kn: r.knochen, nm, X, halte: z.halte ?? 'faust', ruhe: z.ruhe ?? Math.PI, kipp: z.kipp ?? -0.3 });
        merke(nm, r.knochen);
      }
      if (z.an === false) schalter[nm].forEach((o) => { o.visible = false; });
    } else if (z.art === 'geldschein') {
      const X = z.ort === 'hand_L' ? 'L' : 'R', A = ARM[X], bei = [A.hg[0], A.hg[1] - 66], name = 'ding_' + X + '_' + nm;
      FEST[name] = { o: bei, f: 1, wie: 'hand_' + X };
      const kn = b.knochen(name, K['hand_' + X], bei), w = (u, v) => [bei[0] + u, bei[1] + v], gf = z.farbe ?? 0x8cc084;
      const sR = T(kn, [w(-34, 34), w(34, 34), w(34, -100), w(-34, -100)], { farbe: gf, L: 34.5, glatt: 0 });
      ln(sR, [w(-26, 26), w(26, 26), w(26, -92), w(-26, -92), w(-26, 26)], 2, dunkler(gf, 0.5));
      b.clip(sR, ellipse(...w(0, -33), 15, 19), dunkler(gf, 0.28)); ln(sR, [w(-4, -24), w(4, -30), w(-4, -38), w(4, -44)], 2.4, dunkler(gf, 0.7));
      for (const [u, v] of [[-18, 16], [18, 16], [-18, -82], [18, -82]]) b.clip(sR, ellipse(...w(u, v), 4.5, 4.5), dunkler(gf, 0.5));
      dinge.push({ kn, nm, X, halte: 'faust', ruhe: 0, kipp: 0.12 });
      merke(nm, kn);
    } else if (z.art === 'teller') {
      const X = 'R', A = ARM[X], bei = [A.hg[0], A.hg[1] - 96], name = 'ding_' + X + '_' + nm;
      FEST[name] = { o: bei, f: z.f ?? 1.15, wie: 'hand_' + X };
      const kn = b.knochen(name, K['hand_' + X], bei), w = (u, v) => [bei[0] + u, bei[1] + v];
      const tl = T(kn, ellipse(...w(0, 16), 124, 22, 0, 48), { farbe: 0xf2efe6, L: 36.5 });
      b.clip(tl, ellipse(...w(0, 20), 96, 13), 0xdcd8cc); ln(tl, Array.from({ length: 21 }, (_, q) => { const a = Math.PI + (Math.PI * q) / 20; return w(110 * Math.cos(a), 16 + 15 * Math.sin(a)); }), 1.8, 0x9a968a);
      for (const [u, k] of [[-46, 0], [42, 1]]) {              // Reisbällchen: rundes Dreieck, unten ein Streifen Alge
        const rb = T(kn, [w(u - 42, 22), w(u - 36, 14), w(u + 36, 14), w(u + 42, 22), w(u + 22, 64), w(u + 6, 92), w(u - 6, 92), w(u - 22, 64)], { farbe: 0xfbfaf6, L: 36.6 + k * 0.01, glatt: 2 });
        b.clip(rb, [w(u - 20, 10), w(u + 20, 10), w(u + 20, 46), w(u - 20, 46)], 0x1f2a22); ln(rb, [w(u - 20, 46), w(u + 20, 46)], 1.8, 0x0b0a0c);
        for (const [du, dv] of [[-10, 62], [8, 70], [0, 80], [14, 56]]) b.clip(rb, ellipse(...w(u + du, dv), 2.2, 1.6), 0xc9c4b4);
      }
      dinge.push({ kn, X, halte: null, ruhe: 0, kipp: 0 }); waagrecht.push(kn);
      merke(nm, kn);
    } else if (z.art === 'kette') {
      const kk = knoten('kette', brust, [0, 1130]);
      for (const s of [-1, 1]) fl(kk, [[s * 50, 1226], [s * 26, 1160], [0, 1132]], 3, z.farbe ?? 0xc9a23a, 12.82);
      if (z.typ === 'messer') {
        const bei = [0, 1112], name = 'kette_messer';
        FEST[name] = { o: bei, f: 0.95, wie: 'brust' };
        const r = zeichneSchwert(b, kk, 'messer_mihawk', { bei, L: 12.9, name, scheide: true, winkel: Math.PI });
        merke('kette_messer', r.knochen);
      } else {
        const kz = T(kk, [[-6, 1134], [6, 1134], [6, 1120], [18, 1120], [18, 1108], [6, 1108], [6, 1078], [-6, 1078], [-6, 1108], [-18, 1108], [-18, 1120], [-6, 1120]], { farbe: z.farbe ?? 0xc9a23a, L: 12.9, kontur: 0.6 });
        b.clip(kz, ellipse(0, 1114, 3, 3), 0xa81e28);
      }
      merke(nm, kk);
    } else if (z.art === 'zigarette') {
      const kk = merke(nm, knoten('zigarette', kiefer, [14, 1321]));
      const zg = T(kk, kapsel([14, 1321], [52, 1310], 3.8, 3.8), { farbe: 0xfafafa, L: 22.6, kontur: 0.45, ohneSchatten: true });
      b.clip(zg, [[44, 1326], [60, 1320], [58, 1300], [42, 1304]], 0xe2572b); b.clip(zg, [[50, 1326], [62, 1320], [60, 1300], [50, 1302]], 0x9a9a9a);
      fl(kk, [[56, 1318], [62, 1338], [54, 1354], [62, 1372], [56, 1388]], 3, 0xd8dbe0, 22.6);
    } else if (z.art === 'pfeife') {
      const kk = merke(nm, knoten('pfeife', kiefer, [14, 1320]));
      T(kk, kapsel([12, 1320], [92, 1296], 3.4, 3.4), { farbe: 0x8a6a3a, L: 22.6, kontur: 0.45, ohneSchatten: true });
      T(kk, kapsel([10, 1321], [26, 1316], 4.2, 4.2), { farbe: 0xb9bcc4, L: 22.62, kontur: 0.45, ohneSchatten: true });
      T(kk, [[84, 1304], [104, 1298], [108, 1318], [98, 1322], [92, 1296]], { farbe: 0xb9bcc4, L: 22.63, glatt: 1, kontur: 0.5 });
      fl(kk, [[102, 1324], [108, 1344], [100, 1360], [108, 1378]], 3, 0xd8dbe0, 22.6);
    } else if (z.art === 'tasche') {
      const f = z.farbe ?? 0xd9b24a, TL = falte(f), kk = merke(nm, knoten('tasche', brust, [0, 1010]));
      const gu = T(kk, strich([[112, 1228], [40, 1100], [-60, 960], [-150, 850]], 22, 2), { farbe: z.gurt ?? dunkler(f, 0.35), L: 12.85, kontur: 0.7, ohneSchatten: true });
      ln(gu, [[104, 1228], [32, 1100], [-68, 960]], 1.6, falte(z.gurt ?? dunkler(f, 0.35)));
      const ta = T(kk, [[-206, 872], [-96, 872], [-90, 770], [-106, 742], [-196, 742], [-212, 770]], { farbe: f, L: 29, glatt: 1 });
      b.clip(ta, [[-220, 880], [-80, 880], [-84, 826], [-150, 806], [-216, 826]], dunkler(f, 0.14));
      ln(ta, [[-214, 828], [-150, 806], [-86, 828]], 2.2, TL);
      b.clip(ta, ellipse(-150, 812, 8, 8), 0x8a6a3a); ln(ta, [[-190, 770], [-186, 750]], 2, TL); ln(ta, [[-112, 770], [-116, 750]], 2, TL);
    } else if (z.art === 'schal') {
      const f = z.farbe ?? 0xe8e2d0, SL = falte(f);
      const e = T(brust, [[36, 1196], [86, 1200], [96, 1040], [72, 1022], [50, 1036]], { farbe: f, L: 13.05, glatt: 1 });
      ln(e, [[62, 1190], [72, 1040]], 2, SL); for (const u of [56, 68, 80]) ln(e, [[u, 1040], [u + 2, 1024]], 2, SL);
      const sR = T(brust, [[-98, 1252], [-62, 1280], [0, 1288], [62, 1280], [98, 1252], [106, 1206], [62, 1178], [0, 1170], [-62, 1178], [-106, 1206]], { farbe: f, L: 13.1, glatt: 2 });
      ln(sR, [[-96, 1230], [-30, 1214], [40, 1222], [100, 1240]], 2.4, SL); ln(sR, [[-80, 1200], [0, 1192], [70, 1200]], 2.2, SL);
    } else if (z.art === 'fluegel') {
      const f = z.farbe ?? 0x1c1c22;
      for (const s of [-1, 1]) {
        const fk = b.knochen('fluegel_' + (s > 0 ? 'L' : 'R'), brust, [s * 110, 1150]);
        const pts = [[90, 1180], [200, 1330], [360, 1450], [520, 1500], [600, 1470], [590, 1380], [620, 1300], [560, 1240], [580, 1160], [500, 1110], [510, 1030], [420, 1000], [400, 920], [310, 930], [270, 860], [190, 900], [120, 980]].map(([u, v]) => [s * u, v]);
        const fR = T(fk, pts, { farbe: f, L: 1.5, glatt: 1 });
        for (const [p0, p1] of [[[150, 1220], [560, 1290]], [[150, 1180], [520, 1150]], [[140, 1130], [440, 1030]], [[130, 1080], [330, 950]], [[200, 1300], [540, 1440]]]) ln(fR, [[s * p0[0], p0[1]], [s * p1[0], p1[1]]], 2.6, 0x55586a);
        merke(nm, fk);
      }
    } else if (z.art === 'flamme') {
      const fk = merke(nm, b.knochen('flamme', brust, [0, 1250]));
      const au = [[-120, 1240], [-172, 1340], [-132, 1420], [-152, 1524], [-82, 1470], [-62, 1584], [0, 1500], [30, 1644], [82, 1500], [132, 1564], [132, 1440], [182, 1360], [120, 1240]];
      const fR = T(fk, au, { farbe: 0xf2702b, L: 1.2, glatt: 1, ohneSchatten: true });
      b.clip(fR, au.map(([u, v]) => [u * 0.7, 1240 + (v - 1240) * 0.76]), 0xfbb03b);
      b.clip(fR, au.map(([u, v]) => [u * 0.4, 1240 + (v - 1240) * 0.5]), 0xfff1a8);
    } else if (z.art === 'haarschmuck' && z.typ === 'schleife') {
      // große Schleife seitlich oben im Haar (zwei Schlaufen, Knoten, zwei kurze Enden) + zwei goldene Haarnadeln mit Blüte auf der anderen Seite
      const c = [52, 1502], sf = z.farbe ?? 0xd9405a, SL = falte(sf), kk = merke(nm, knoten('haarschmuck', kopf, c));
      const P2 = (pts) => pts.map(([u, v]) => [c[0] + u, c[1] + v]);
      for (const [pts, L] of [[[[2, 0], [-8, -30], [-22, -42], [-26, -30], [-12, -4]], 26.46], [[[2, 0], [16, -26], [30, -34], [32, -22], [12, 0]], 26.47]]) T(kk, P2(pts), { farbe: sf, L, glatt: 1, kontur: 0.7 });
      for (const [q, L] of [[1, 26.5], [-0.86, 26.49]]) {
        const lo = T(kk, P2([[0, 6], [18, 34], [48, 46], [68, 30], [66, 4], [48, -14], [16, -8], [0, -6]].map(([u, v]) => [u * q, v * (q > 0 ? 1 : 0.92)])), { farbe: sf, L, glatt: 2, kontur: 0.8 });
        ln(lo, P2([[6 * q, 2], [30 * q, 16], [52 * q, 16]]), 2.2, SL); ln(lo, P2([[10 * q, -2], [34 * q, 0]]), 2, SL);
        b.clip(lo, P2([[20, 30], [44, 38], [58, 28], [40, 30]].map(([u, v]) => [u * q, v])), heller(sf, 0.35));
      }
      const kn = T(kk, ellipse(c[0], c[1], 12, 14), { farbe: dunkler(sf, 0.12), L: 26.52, kontur: 0.7 });
      ln(kn, [[c[0] - 5, c[1] + 8], [c[0] - 3, c[1] - 8]], 1.8, SL); ln(kn, [[c[0] + 4, c[1] + 9], [c[0] + 5, c[1] - 8]], 1.8, SL);
      for (const [x0, y0, x1, y1] of [[-56, 1478, -104, 1536], [-44, 1486, -74, 1556]]) {
        T(kk, strich([[x0, y0], [x1, y1]], 5), { farbe: 0xd9b24a, L: 26.44, kontur: 0.5, ohneSchatten: true });
        for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + 0.3; T(kk, ellipse(x1 + Math.cos(a) * 8, y1 + Math.sin(a) * 8, 6.5, 6.5, 0, 12), { farbe: z.bluete ?? 0xfbe3ea, L: 26.45 + k * 0.001, kontur: 0.45, ohneSchatten: true }); }
        T(kk, ellipse(x1, y1, 4.4, 4.4, 0, 10), { farbe: 0xf6d04a, L: 26.46, kontur: 0.4, ohneSchatten: true });
      }
    } else if (z.art === 'haarschmuck') {
      const kk = merke(nm, knoten('haarschmuck', kopf, [72, 1470]));
      for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + 0.3; T(kk, ellipse(72 + Math.cos(a) * 11, 1470 + Math.sin(a) * 11, 8.5, 8.5, 0, 14), { farbe: z.farbe ?? 0xf2a7b8, L: 26.5 + k * 0.001, kontur: 0.5, ohneSchatten: true }); }
      T(kk, ellipse(72, 1470, 5.5, 5.5, 0, 12), { farbe: 0xf6d04a, L: 26.51, kontur: 0.4, ohneSchatten: true });
    }
  }
  b._mesh = mesh0; b.knochen = kn0;

  // ---------- Schnittstelle ----------
  const bp0 = [becken.position.x, becken.position.y], kieferY0 = kiefer.position.y;
  for (const X of ['L', 'R']) { K['braue_' + X].userData.p0 = K['braue_' + X].position.clone(); K['iris_' + X].userData.p0 = K['iris_' + X].position.clone(); }
  const KURZ_ALLE = ['oberarm', 'unterarm', 'hand', 'oberschenkel', 'unterschenkel', 'fuss'].flatMap((n) => [n + '_L', n + '_R']).concat(['rock']).map((n) => K[n]).filter(Boolean);
  const mundFormen = Object.keys(K).filter((n) => n.startsWith('mund_') && n !== 'mund_offen');
  const lid0 = AUSDRUCK[S.ausdruck]?.lid || 1;
  let aus = AUSDRUCK[S.ausdruck] ?? AUSDRUCK.neutral, lidWert = GE.offen * (AUSDRUCK[S.ausdruck]?.lid ?? 1), mundWert = 0, dingWinkel = { L: 0, R: 0 };
  const fingerSetzen = (X, art) => { const t = arm(X, 0, 0, 0, art); for (const [k, v] of Object.entries(t)) if (/^(finger|daumen)/.test(k) && K[k]) K[k].rotation.z = v; };
  const dingFest = {};
  const posenName = (n) => S.posenErsatz?.[n] ?? n;
  const haltGriff = () => {
    for (const d of dinge) {
      if (!d.kn.visible) continue;
      const sg = d.X === 'R' ? 1 : -1, v = dingWinkel[d.X], k = Math.min(1, Math.abs(v) / 0.6);
      if (!waagrecht.includes(d.kn)) d.kn.rotation.z = dingFest[d.nm] != null ? dingFest[d.nm] : d.ruhe + sg * (d.kipp + (v - d.kipp) * k);
      if (d.halte) fingerSetzen(d.X, d.halte);
    }
  };
  const fig = {
    wurzel: b.wurzel, knochen: K, bau: b, satz: S, groesse, hoehe: SCHEITEL * groesse, karte,
    sitzHoehe: (Ym(420) - 58 * PR.bein) * groesse,            // Pose sitzen_stuhl: Höhe der Sitzfläche über dem Boden (× massstab der Figur)
    posen: POSEN_NAMEN, gesichter: GESICHTER_NAMEN, zubehoer: Object.keys(schalter), poseName: null, ausdruck: null,
    /** Lokale Drehung eines Knochens (rad, gegen den Uhrzeigersinn). */
    drehe(name, r) { if (K[name]) K[name].rotation.z = r; return fig; },
    /** Lider: Wert wie bei Zoro (Ruhe = Grundöffnung der Figur, 0 = zu). Der Gesichtsausdruck wirkt als Faktor darauf. */
    lider(offen) {
      lidWert = offen;
      let w = Math.max(0, Math.min(1.08, (offen * aus.lid) / lid0));
      if (GE.augenKreis && GE.augen === 'rund' && w > 0.3) w = 1;                 // Kreis-Augen: Ausdruck verengt sie nie, nur ein echtes Blinzeln schließt sie (Ruffy)
      for (const X of ['L', 'R']) { const l = K['lid_' + X]; if (!l.userData.zu) l.position.y = l.userData.offenY - (1 - w) * l.userData.hub; }
      return fig;
    },
    /** Mund fürs Sprechen: 0 = zu … 1 = ganz offen, oder 'zu' | 'halb' | 'offen'. */
    mund(o) {
      const w = typeof o === 'string' ? { zu: 0, halb: 0.5, offen: 1 }[o] ?? 0 : Math.max(0, Math.min(1, o ?? 0));
      mundWert = w;
      K.mund_offen.scale.y = Math.max(0.001, w);
      K.kiefer.position.y = kieferY0 - w * 5 * KS;
      for (const n of mundFormen) K[n].visible = n === 'mund_' + aus.mund && w < 0.22;
      return fig;
    },
    /** Gesichtsausdruck: neutral, laecheln, grinsen, ernst, wuetend, schreck, weinen, arrogant, augen_zu. */
    gesicht(name) {
      aus = AUSDRUCK[name] ?? AUSDRUCK.neutral; fig.ausdruck = AUSDRUCK[name] ? name : 'neutral';
      for (const X of ['L', 'R']) {
        const s = X === 'L' ? 1 : -1, br = K['braue_' + X], ir = K['iris_' + X], schief = X === 'L' ? aus.schief ?? 0 : 0;
        br.rotation.z = s * (aus.br - schief); br.position.y = br.userData.p0.y + (aus.by + schief * 40) * KS;
        ir.scale.setScalar(aus.iris ?? 1);
      }
      if (K.traenen) K.traenen.visible = !!aus.traenen;
      if (K.zorn) K.zorn.visible = !!aus.zorn;
      if (K.schweiss) K.schweiss.visible = !!aus.schweiss;
      fig.lider(lidWert); fig.mund(mundWert);
      return fig;
    },
    /** Blickrichtung: dx, dy von −1 … 1 (rechts im Bild / oben positiv). */
    blick(dx = 0, dy = 0) {
      for (const X of ['L', 'R']) { const ir = K['iris_' + X]; ir.position.set(ir.userData.p0.x + dx * 4.6 * KS, ir.userData.p0.y + dy * 3 * KS, 0); }
      return fig;
    },
    /** Pose name mit Stärke 0…1 über die Pose „von“ blenden (alle Knochen, Verkürzungen und der Beckenversatz werden gesetzt). */
    pose(name, staerke = 1, von = 'stehen') {
      const A = POSEN[posenName(von)] ?? POSEN.stehen, B = POSEN[posenName(name)] ?? POSEN.stehen, w = Math.max(0, Math.min(1, staerke)), mi = (k) => A[k] + (B[k] - A[k]) * w;
      for (const k of POSE_KN) { if (k === 'ding_L' || k === 'ding_R') dingWinkel[k.slice(-1)] = mi(k); else if (K[k]) K[k].rotation.z = mi(k); }
      for (const k of KURZ_KN) if (K[k]) K[k].userData.kurz = mi(k + '.kurz');
      if (K.rock && RK && (A === POSEN.sitzen_stuhl || B === POSEN.sitzen_stuhl)) {   // auf dem Stuhl deckt ein kurzer Rock immer den Schoß
        const rmin = Math.min(1, 226 / (852 - RK.bis)), ra = A === POSEN.sitzen_stuhl ? Math.max(A['rock.kurz'], rmin) : A['rock.kurz'], rb = B === POSEN.sitzen_stuhl ? Math.max(B['rock.kurz'], rmin) : B['rock.kurz'];
        K.rock.userData.kurz = ra + (rb - ra) * w;
      }
      becken.position.set(bp0[0] + mi('becken.x'), bp0[1] + mi('becken.y') * LL, 0);
      fig.poseName = name;
      haltGriff();
      return fig;
    },
    /** Zubehör ein-/ausschalten (Namen: fig.zubehoer). */
    zeige(name, an = true) { for (const o of schalter[name] ?? []) o.visible = !!an; haltGriff(); return fig; },
    /** Gegenstand in der Hand fest drehen: rad = Drehung des Gegenstands zur Hand (Schwert: 0 = Klinge zum Unterarm, π = Klinge in Fingerrichtung); null = wieder aus Pose/Ruhewinkel. */
    dingDreh(name, rad = null) { dingFest[name] = rad; haltGriff(); return fig; },
    /** 2-Knochen-IK wie bei Zoro: Handgelenk von Arm X auf Punkt ziel [x, y] (Figur-Koordinaten), Ellbogen nach außen. */
    greife(X, ziel, handWinkel = null) {
      const A0 = ARM[X], s = X === 'L' ? 1 : -1;
      const A = { sch: karte('oberarm_' + X, A0.sch), ell: karte('unterarm_' + X, A0.ell), hg: karte('hand_' + X, A0.hg) };
      const L1 = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), L2 = Math.hypot(A.hg[0] - A.ell[0], A.hg[1] - A.ell[1]);
      const a1r = Math.atan2(A.ell[0] - A.sch[0], -(A.ell[1] - A.sch[1])), a2r = Math.atan2(A.hg[0] - A.ell[0], -(A.hg[1] - A.ell[1]));
      const vx = ziel[0] - A.sch[0], vy = ziel[1] - A.sch[1];
      const d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(vx, vy)));
      const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      const th = Math.atan2(vx, -vy), t1 = th + s * a;
      const e = [A.sch[0] + L1 * Math.sin(t1), A.sch[1] - L1 * Math.cos(t1)];
      const t2 = Math.atan2(ziel[0] - e[0], -(ziel[1] - e[1]));
      const P = b.weltWinkel(K.brust), R1 = t1 - a1r, R2 = t2 - a2r;
      K['oberarm_' + X].rotation.z = R1 - P; K['unterarm_' + X].rotation.z = R2 - R1;
      K['oberarm_' + X].userData.kurz = 1; K['unterarm_' + X].userData.kurz = 1;
      if (handWinkel !== null) K['hand_' + X].rotation.z = handWinkel - R2;
      return fig;
    },
    /** Flamme (falls vorhanden) flackert aus t. */
    flackern(t) { const f = K.flamme; if (f) { f.scale.set(1 + 0.05 * Math.sin(t * 11), 1 + 0.1 * Math.sin(t * 13 + 1), 1); f.rotation.z = 0.04 * Math.sin(t * 7); } return fig; },
    aktualisiere() {
      for (const [m, kn] of ELLBOGEN) m.visible = Math.abs(kn.rotation.z) > 0.95;
      for (const d of waagrecht) d.rotation.z = -b.weltWinkel(d.parent);
      for (const k of KURZ_ALLE) {                              // Verkürzung ohne Scherung: Kind hebt die Stauchung des Elternknochens auf
        const q = k.userData.kurz ?? 1, pq = k.parent.userData?.kurz ?? 1;
        if (k === K.fuss_L || k === K.fuss_R) k.visible = q > 0.05;   // ganz verkürzter Fuß (Knien) = hinter dem Bein, sonst bleiben gestauchte Strich-Reste
        if (q === 1 && pq === 1) { k.matrixAutoUpdate = true; continue; }
        k.matrixAutoUpdate = false;
        const c = Math.cos(k.rotation.z), sn = Math.sin(k.rotation.z), sx = k.scale.x, sy = k.scale.y * q;
        k.matrix.set(c * sx, -sn * sy, 0, k.position.x, (sn * sx) / pq, (c * sy) / pq, 0, k.position.y, 0, 0, 1, 0, 0, 0, 0, 1);
      }
      b.aktualisiere();
      return fig;
    },
  };
  fig.pose(S.pose ?? 'stehen');
  fig.gesicht(S.ausdruck ?? 'neutral');
  fig.lider(GE.offen * lid0).mund(0).aktualisiere();
  return fig;
}
