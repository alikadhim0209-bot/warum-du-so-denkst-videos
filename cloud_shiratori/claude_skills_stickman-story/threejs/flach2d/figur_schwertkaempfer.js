// figur_schwertkaempfer.js – flacher 2D-Schwertkämpfer mit echtem Skelett. Varianten:
//   'kaito'    – eigene Figur: dunkelblaue Stachelhaare, rotes Stirnband, blaue Tunika, ockerfarbene Schärpe, braune Stiefel.
//   'zoro'     – Zoro nach dem Zeitsprung, oberkörperfrei (Standard): nackter Oberkörper mit Narbe, Tuch am linken Oberarm, Obi, Hose, Stiefel.
//   'zoro_mantel' – wie 'zoro', dazu langer dunkelgrüner Mantel (Kimono-Schnitt, vorn offen, Revers, weite Ärmel,
//                Schöße an den Oberschenkeln), offene Brust mit diagonaler Narbe, dunkelroter Obi mit Knoten, schwarzes
//                Tuch am linken Oberarm, Narbe übers linke Auge (Auge dauerhaft zu), drei goldene Tropfen-Ohrringe.
//   'zoro_alt' – Zoro vor dem Zeitsprung: weißes Shirt, grüner Haramaki, schwarzes Tuch am linken Oberarm.
// Maße in Pixeln bei 1080×1920, Ursprung = Mitte zwischen den Füßen am Boden, y nach oben. Links der Figur = +x.
// Licht kommt von links oben (Bild), Schatten liegen auf der +x-Seite und unten.
//
// Skelett: becken → bauch → brust → hals → kopf → (kiefer, lid_L/R, braue_L/R)
//          brust → oberarm_X → unterarm_X → hand_X → finger_X_1..4_a/b/c, daumen_X_a/b
//          becken → oberschenkel_X → unterschenkel_X → fuss_X ;  becken → schwerter
import * as THREE from 'three';
import { Bau2D } from './bau2d.js';
import { kapsel, ellipse, strich, spiegel, glied, tropfen, verschiebe } from './form2d.js';

export const FARBEN = {
  haut: 0xe8b48a, haar: 0x232a3c, stirnband: 0xc23b30, hemd: 0x2f4a6b, schaerpe: 0xc08a3a,
  hose: 0x3c3d45, stiefel: 0x5b3b26, bandage: 0xe6dcc6, auge: 0xfaf7f2, iris: 0x4a3222, pupille: 0x15100c,
  linie: 0x2a1c18, mund: 0x7a3e30, scheide: [0xc3c9d2, 0x1f2a48, 0x6e2a22], griff: 0x29241f, ito: 0xd9cba7,
  metall: 0xb79f5e, dunkelmetall: 0x4a4038,
};

export const ZORO = { haar: 0x3f9a4c, hemd: 0xf4f1ea, schaerpe: 0x3d8a46, hose: 0x1e1f24, stiefel: 0x18181b,
  scheide: [0xf2f2f0, 0x1a1a1e, 0x8c1f22], tuch: 0x1b1b1f, gold: 0xe3b23c, glanz: 0x8fd69a, hemdLinie: 0xc9c4b8, schaerpeLinie: 0x2a6533,
  iris: 0x2f2a24, mund: 0x6a3a2e, haarDunkel: 0x2c7a38, same: 0xe8e0c8, ito: [0x4a1418, 0x1a1a20, 0x1a1a20],
  mantel: 0x2f5a3a, mantelDunkel: 0x24482d, mantelLinie: 0x1b3522, obi: 0x7a1c1f, obiLinie: 0x541214, narbe: 0xc07868, narbeDunkel: 0x7a3a30,
  augeZu: true };

const rechts = (x0) => [[x0, 2000], [600, 2000], [600, -200], [x0, -200]];   // Schattenbereich rechts von x0 (Licht links oben)

// nur Zoro neu (nach Alis Zeichnung): helleres Mintgrün, etwas hellere Haut
export const ZORO_NEU = { haar: 0x7fcf9b, haarDunkel: 0x3f9a5e, glanz: 0xd4f6de, haut: 0xf0c6a0 };

// ---------- Zoro: Gesichts- und Körpervarianten (Auswahl für Ali). Standard = v11 ----------
// Gesicht: Kieferform (cw Kinnbreite, cy Kinnhöhe, jx/jy Kieferwinkel), hx Kopfbreite, mf Gesichtslänge unten,
// Augen (rx, ry, iris, blick, lid, form), Brauen (bi innen, bo außen, bd Dicke, bL Versatz links), Nase, Mund,
// Haare (n Zahl, len Länge, seite Faktor an den Seiten, wild Unordnung, neig Neigung nach außen), det Linien/Schatten, bart.
export const GESICHT0 = { gm: [48, 1288], cw: 21, cy: 1258, jx: 77, jy: 1328, mb: -1, hx: 1, mf: 0.8, rx: 17, ry: 6.5, iris: 6.4, blick: 4, lid: 6, form: 'scharf',
  bi: 0, bo: 0, bd: 4, bL: 0, nase: 'v11', mund: 'ernst', n: 21, len: 0.65, seite: 1, wild: 0, neig: 0.12, det: 1, bart: 26, glatt: 1 };
export const GESICHTER = {
  g1: { cw: 13, jx: 68, jy: 1318, hx: 0.93, mf: 0.84, rx: 18, ry: 4.6, iris: 5, blick: 6, lid: 7, bi: -4, bo: 6, bd: 3, nase: 'linie', mund: 'schmal', n: 26, len: 0.5, det: 1, bart: 0 },
  g2: { cw: 34, jx: 84, jy: 1316, hx: 1.06, mf: 0.78, rx: 15, ry: 5.2, iris: 5.6, blick: 2, lid: 7, bi: -8, bo: 2, bd: 7.5, nase: 'breit', mund: 'grimmig', n: 18, len: 0.9, det: 2, bart: 46 },
  g3: { cw: 22, jx: 74, jy: 1332, hx: 0.98, rx: 19, ry: 10, iris: 8.6, blick: 2, lid: 4.5, form: 'gross', offen: 0.95, bi: 4, bo: -2, bd: 3, nase: 'klein', mund: 'laecheln', n: 22, len: 0.75, wild: 0.6, det: 0, bart: 0 },
  g4: { cw: 25, jx: 78, jy: 1326, rx: 17, ry: 7.5, iris: 6.6, blick: 3, bi: 2, bo: -2, bL: 7, nase: 'spitz', mund: 'grinsen', n: 16, len: 1.05, seite: 0.6, neig: 0.3, det: 1, bart: 18 },
  g5: { cw: 30, cy: 1268, jx: 82, jy: 1318, hx: 1.03, mf: 0.74, rx: 16, ry: 4.2, iris: 4.8, blick: 5, lid: 6.5, bi: -2, bo: -2, bd: 6, nase: 'spitz', mund: 'ernst', n: 22, len: 1.35, seite: 0.05, det: 1, bart: 30 },
  g6: { cw: 26, jx: 72, jy: 1312, mb: 6, hx: 0.97, mf: 0.82, rx: 17, ry: 7, iris: 6.6, blick: 0, lid: 5, form: 'halb', offen: 0.42, bi: 3, bo: 0, bd: 3.4, nase: 'linie', mund: 'ruhig', n: 22, len: 0.6, det: 0, bart: 10, glatt: 2 },
  g7: { rx: 17, ry: 6, iris: 6, blick: 6, bi: -2, bo: 4, bL: 8, nase: 'v11', mund: 'schief', n: 19, len: 0.85, wild: 1, det: 1, bart: 22 },
  g8: { cw: 17, jx: 70, jy: 1300, hx: 0.96, mf: 0.86, rx: 16, ry: 5.4, iris: 5.4, blick: 3, form: 'tief', bi: -5, bo: 3, bd: 4, nase: 'lang', mund: 'grimmig', n: 15, len: 1.15, neig: 0.35, det: 2, bart: 34 },
  g9: { cw: 28, cy: 1262, jx: 74, jy: 1322, mb: 4, mf: 0.8, rx: 17, ry: 8.4, iris: 7.6, blick: 2, lid: 5, form: 'gross', offen: 0.9, bi: 1, bo: 0, bd: 3, nase: 'klein', mund: 'ruhig', n: 34, len: 0.34, det: 0, bart: 0, glatt: 2 },
  g10: { cw: 24, jx: 79, jy: 1324, hx: 1.02, rx: 18, ry: 7, iris: 4.6, blick: 1, lid: 7, bi: -10, bo: 6, bd: 5.5, nase: 'breit', mund: 'zaehne', n: 17, len: 1.25, wild: 1.4, det: 2, bart: 30 },
};
// Alis Wahl (13.12.): Gesicht g4 mit den wilden Haaren von g10, ~38 % kürzer; Standard für zoro (v11 weiter mit -g0-k0)
GESICHTER.final = { ...GESICHTER.g4, n: 17, len: 0.78, wild: 1.4, seite: 1, neig: 0.12 };
// Körper: Breite je Höhe (huefte, taille, brust, schulter), arm/unterarm/hand Dicke, bein Dicke, beinAbst, lang Beinlänge,
// bauch Zahl der Bauchreihen (3/4), linien 0 dezent / 1 normal / 2 viele, brustTief (Brust-Unterkante tiefer), pose.
export const KOERPER0 = { huefte: 1, taille: 1, brust: 1, schulter: 1, arm: 1, unterarm: 1, hand: 1, bein: 1, beinAbst: 1, lang: 1, bauch: 4, linien: 1, brustTief: 0, kopf: 1, pose: 'griff' };
export const KOERPER = {
  final: null,
  k1: { huefte: 0.9, taille: 0.86, brust: 0.88, schulter: 0.88, arm: 0.8, unterarm: 0.84, hand: 0.94, bein: 0.86, beinAbst: 0.9, lang: 1.05, bauch: 3, linien: 0, pose: 'haengen' },
  k2: { huefte: 0.9, taille: 0.8, brust: 1.06, schulter: 1.14, arm: 0.96, unterarm: 0.94, bein: 0.92, beinAbst: 0.92, lang: 1.04, bauch: 4, linien: 1, brustTief: -4, pose: 'griff' },
  k3: { huefte: 1.08, taille: 1.02, brust: 1.16, schulter: 1.2, arm: 1.32, unterarm: 1.22, hand: 1.08, bein: 1.18, beinAbst: 1.08, bauch: 4, linien: 2, brustTief: -10, pose: 'huefteBeide' },
  k4: { huefte: 1.1, taille: 1.1, brust: 1.08, schulter: 1.08, arm: 1.16, unterarm: 1.14, hand: 1.06, bein: 1.16, beinAbst: 1.1, lang: 0.88, bauch: 3, linien: 1, pose: 'haengenFaust' },
  k5: { huefte: 0.92, taille: 0.84, brust: 0.94, schulter: 0.96, arm: 0.86, unterarm: 0.9, bein: 0.88, beinAbst: 0.92, lang: 1.1, bauch: 4, linien: 2, pose: 'griff' },
  k6: { taille: 0.94, brust: 1.02, schulter: 1.04, arm: 1.08, unterarm: 1.06, bauch: 4, linien: 1, pose: 'huefteL' },
  k7: { huefte: 1.02, taille: 0.92, brust: 1.1, schulter: 1.12, arm: 1.14, unterarm: 1.1, bein: 1.06, beinAbst: 1.14, bauch: 4, linien: 1, brustTief: -6, pose: 'huefteBeide' },
  k8: { taille: 0.96, brust: 0.98, schulter: 0.98, arm: 0.94, unterarm: 0.96, bein: 0.96, bauch: 3, linien: 0, pose: 'haengen' },
  k9: { huefte: 1.04, taille: 0.9, brust: 1.04, schulter: 1.08, arm: 1.06, bein: 1.04, beinAbst: 1.24, lang: 0.98, bauch: 4, linien: 1, pose: 'griffFaust' },
  k10: { huefte: 0.96, taille: 0.84, brust: 1.12, schulter: 1.16, arm: 1.16, unterarm: 1.12, hand: 1.04, bein: 1.02, beinAbst: 1.04, lang: 1.06, bauch: 4, linien: 2, brustTief: -8, pose: 'huefteR' },
};
KOERPER.final = { ...KOERPER.k10, arm: 1.07, unterarm: 1.08, kopf: 1.07 };   // Oberarm etwas schlanker: kein Buckel an der Schulter

export function erstelleSchwertkaempfer(stil, { x = 540, y = 230, massstab = 1, variante = 'kaito', gesicht = null, koerper = null } = {}) {
  const Z = variante === 'zoro' || variante === 'zoro_alt' || variante === 'zoro_mantel';
  const NEU = variante === 'zoro' || variante === 'zoro_mantel';   // nach dem Zeitsprung
  const MANTEL = variante === 'zoro_mantel';                  // mit grünem Mantel (sonst oberkörperfrei)
  const F = Z ? { ...FARBEN, ...ZORO, ...(NEU ? ZORO_NEU : {}) } : FARBEN;
  const AUGE_ZU = NEU && F.augeZu;
  if (variante === 'zoro') { gesicht = gesicht ?? 'final'; koerper = koerper ?? 'final'; }   // neuer Standard (Alis Wahl)
  const GV = NEU && gesicht ? GESICHTER[gesicht] ?? {} : {};
  const G = { ...GESICHT0, ...(Object.keys(GV).length ? { gm: null } : {}), ...GV };
  const KP = { ...KOERPER0, ...(NEU && koerper ? KOERPER[koerper] ?? {} : {}) };
  const M = (yy) => (NEU && yy < 1390 ? 1390 - (1390 - yy) * G.mf : yy);
  const GM = G.gm ?? [(G.cw + G.jx) / 2 + G.mb, (G.cy + G.jy) / 2];                    // Mitte der Kieferlinie
  const KOPF_AB = NEU ? 14 : 0;                                              // neu: Kopf sitzt tiefer (kürzerer Hals zum kürzeren Gesicht)   // neu: untere Gesichtshälfte gestaucht (Gesicht ~14 % kürzer)
  const b = new Bau2D(stil);
  const K = b.K;
  b.wurzel.position.set(x, y, 0);
  b.wurzel.scale.setScalar(massstab);
  // Körpervariante als Verformung der Ruhe-Koordinaten je Knochen (Fläche und Gelenk nutzen dieselbe Abbildung)
  const faustTeile = {};
  const KV = NEU && koerper && KOERPER[koerper];
  const LL = KP.lang;
  const Ym = (yy) => (yy < 800 ? yy * LL : yy + 800 * (LL - 1));
  const TWk = [[700, KP.huefte], [800, KP.huefte], [900, KP.taille], [1000, (KP.taille + KP.brust) / 2], [1090, KP.brust], [1170, KP.schulter], [1232, (KP.schulter + 1) / 2], [1290, 1]];
  const TW = (yy) => { if (yy <= TWk[0][0]) return TWk[0][1]; for (let k = 1; k < TWk.length; k++) if (yy <= TWk[k][0]) { const [y0, f0] = TWk[k - 1], [y1, f1] = TWk[k]; return f0 + (f1 - f0) * (yy - y0) / (y1 - y0); } return 1; };
  const karte = (name, [u, v]) => {
    if (!KV) return [u, v];
    const teile = name.split('_'), art = teile[0], s = teile[1] === 'L' ? 1 : -1;
    if (art === 'hals' && v > 1250) { const q = 1 + (KP.kopf - 1) * Math.min(1, (v - 1250) / 40); return [u * q, Ym(1250 + (v - 1250) * KP.kopf)]; }
    if (art === 'becken' || art === 'bauch' || art === 'brust' || art === 'hals') return [u * TW(v), Ym(v)];
    if (art === 'schwerter') return [u + 130 * (TW(860) - 1), Ym(v)];
    const dSch = 168 * s * (TW(1195) - 1);
    if (art === 'oberarm' || art === 'unterarm') {
      const ax = s * (168 + 22 * (1195 - v) / 505);
      const blend = art === 'oberarm' ? Math.min(1, Math.max(0, (1236 - v) / 130)) : 1;   // oben an der Schulter keine Verdickung (kein Buckel)
      const vv = v;
      return [u + dSch + (u - ax) * ((art === 'oberarm' ? KP.arm : KP.unterarm) - 1) * blend, Ym(vv)];
    }
    if (art === 'hand' || art === 'finger' || art === 'daumen') return [u + dSch + (u - s * 190) * (KP.hand - 1), Ym(v)];
    if (art === 'oberschenkel' || art === 'unterschenkel' || art === 'fuss') {
      const c = s * 85, f = art === 'fuss' ? (KP.bein + 1) / 2 : KP.bein;
      return [c * KP.beinAbst + (u - c) * f, Ym(v)];
    }
    return [u * KP.kopf, Ym(1250 + (v - 1250) * KP.kopf)];                     // Kopf und Gesichtsteile: Größe um den Halsansatz
  };
  if (KV) {
    const meshK = b._mesh.bind(b), knK = b.knochen.bind(b);
    b._mesh = (k, pts, mat, order) => meshK(k, pts.map((p) => karte(k.userData.nm ?? '', p)), mat, order);
    b.knochen = (n, e, r) => { const k = knK(n, e, karte(n, r)); k.userData.nm = n; return k; };
  }
  const C = !!stil.schwarz;                                  // Comic-Stil: Linien kräftiger/dunkler
  const LH = C ? 0x4a2a1c : 0xbf8660;                        // Hautlinien (Muskeln, Falten)
  const LS = C ? 0x24201c : F.hemdLinie;                     // Stofffalten weißes Shirt
  const LD = C ? 0x4c4e5a : 0x34363e;                        // Falten auf Schwarz (Hose, Stiefel, Tuch)

  // ---------- Knochen (Ruhepose) ----------
  const becken = b.knochen('becken', null, [0, 810]);
  const bauch = b.knochen('bauch', becken, [0, 900]);
  const brust = b.knochen('brust', bauch, [0, 1010]);
  const hals = b.knochen('hals', brust, [0, 1205]);
  const kopf = b.knochen('kopf', hals, [0, 1250]);
  b.knochen('kiefer', kopf, [0, M(1300)]);
  const schwerter = b.knochen('schwerter', becken, [130, 860]);

  // ---------- Beine ----------
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const os = b.knochen('oberschenkel_' + X, becken, [s * 85, 800]);
    const us = b.knochen('unterschenkel_' + X, os, [s * 82, 420]);
    const fu = b.knochen('fuss_' + X, us, [s * 80, 62]);
    const oR = b.teil(os, kapsel([s * 85, 800], [s * 82, 420], 72, 56), { farbe: F.hose, L: 6, schatten: [[s * 85 + 22, 860], [s * 85 + 120, 860], [s * 82 + 120, 380], [s * 82 + 16, 380]] });
    const uR = b.teil(us, NEU ? kapsel([s * 82, 430], [s * 81, 300], 55, 47) : kapsel([s * 82, 430], [s * 80, 62], 55, 46), { farbe: F.hose, L: 7, schatten: [[s * 82 + 18, 480], [s * 82 + 100, 480], [s * 80 + 100, 40], [s * 80 + 14, 40]] });
    const ax = s * 80, ay = 62, o = s * 5;
    if (Z) {                                                                                       // Hosenfalten am Knie
      const kx = s * 82;
      b.clip(oR, strich([[kx - 36, 474], [kx - 10, 458], [kx + 22, 468]], 2.8), LD);
      b.clip(oR, strich([[kx - 30, 508], [kx - 4, 496]], 2.4), LD);
      b.clip(oR, strich([[kx + 14, 560], [kx + 30, 520]], 2.4), LD);
      b.clip(uR, strich([[kx - 30, 396], [kx - 2, 386], [kx + 26, 392]], 2.6), LD);
      b.clip(uR, strich([[kx - 20, 330], [kx + 8, 318]], 2.2), LD);
    }
    // Stiefel
    const st = [[-44, 212], [44, 212], [42, 72], [50 + o, 22], [56 + o, -28], [53 + o, -55], [44 + o, -62], [44 + o, -62],
      [-46 + o, -62], [-46 + o, -62], [-54 + o, -55], [-56 + o, -28], [-50 + o, 22], [-42, 72]].map(([u, v]) => [ax + u, ay + v]);
    if (NEU) {
      // Stiefel: Schaft bis knapp unter das Knie, am Knöchel schmaler, Fuß leicht nach außen, runde Spitze, flache Sohle + kleiner Absatz
      const W = (u, v) => [ax + u * s, ay + v];
      const sp = [[-50, 318], [-20, 323], [20, 323], [50, 318], [53, 250], [47, 170], [41, 100], [39, 52], [48, 22], [63, -8], [72, -32], [68, -53], [52, -62],
        [0, -64], [-38, -62], [-50, -54], [-51, -30], [-43, 2], [-40, 52], [-42, 100], [-48, 170], [-53, 250]].map(([u, v]) => W(u, v));
      const sR2 = b.teil(fu, sp, { farbe: F.stiefel, L: 8, glatt: 2, schatten: rechts(ax + 10) });
      b.clip(sR2, [W(-90, -50), W(90, -50), W(90, -90), W(-90, -90)], 0x2a2a2f);                                  // Sohle
      b.clip(sR2, strich([W(-60, -50), W(80, -50)], 2.4), 0x55555e);
      b.clip(sR2, [W(-60, -50), W(-14, -50), W(-14, -80), W(-60, -80)], 0x3a3a40);                               // kleiner Absatz
      b.clip(sR2, strich([W(-14, -50), W(-14, -70)], 2.2), 0x0b0a0c);
      b.clip(sR2, strich([W(-34, -18), W(10, -4), W(54, -20)], 2.4), LD);                                         // Kappe der Spitze
      b.clip(sR2, strich([W(-30, 74), W(6, 84), W(34, 70)], 2.6), LD);                                             // Falten am Knöchel
      b.clip(sR2, strich([W(-26, 44), W(14, 54)], 2.2), LD);
      b.clip(sR2, strich([[ax - 38, ay + 296], [ax - 34, ay + 200], [ax - 30, ay + 120]], 3.2), 0x6c7080);       // Glanzkante (Licht links)
      b.clip(sR2, strich([[ax - 28, ay + 40], [ax - 16, ay + 4]], 2.6), 0x6c7080);
      b.teil(fu, [W(-55, 330), W(0, 336), W(55, 330), W(53, 314), W(0, 309), W(-53, 314)],                          // Hose wölbt sich über den Schaftrand
        { farbe: F.hose, L: 8.5, glatt: 2, kontur: 0.6, schatten: rechts(ax + 20) });
    }
    const stR = NEU ? null : b.teil(fu, st, { farbe: F.stiefel, L: 8, glatt: 2, schatten: [[ax + 14, 230], [ax + 90, 230], [ax + 90, -70], [ax + 20, -70]] });
    if (NEU) { /* Stiefel oben gebaut */ } else if (Z) {
      b.clip(stR, [[ax - 80, ay - 46], [ax + 80, ay - 46], [ax + 80, ay - 80], [ax - 80, ay - 80]], 0x2c2c31);                // Sohle
      b.clip(stR, strich([[ax - 70, ay - 46], [ax + 70, ay - 46]], 2.6), 0x55555e);                                       // Sohlenkante
      b.clip(stR, strich([[ax - 46, ay + 180], [ax + 46, ay + 180]], 4), 0x3c3c44);                                       // Schaftkante
      b.clip(stR, strich([[ax - 30 + o, ay + 34], [ax + 22 + o, ay + 48]], 2.6), LD);                                     // Falten am Knöchel
      b.clip(stR, strich([[ax - 26 + o, ay + 14], [ax + 14 + o, ay + 22]], 2.4), LD);
      b.clip(stR, strich([[ax + 10 + o, ay + 120], [ax + 26 + o, ay + 92]], 2.2), LD);
      b.clip(uR, strich([[ax - 44, ay + 226], [ax - 10, ay + 220], [ax + 30, ay + 228]], 2.6), LD);                     // Hose staucht sich über dem Schaft
    } else {
      b.clip(stR, [[ax - 80, ay - 50], [ax + 80, ay - 50], [ax + 80, ay - 80], [ax - 80, ay - 80]], 0x2e1d12);            // Sohle
      b.clip(stR, strich([[ax - 46, ay + 186], [ax + 46, ay + 186]], 5), 0x3d271a);                                         // Schaftkante
      b.clip(stR, strich([[ax - 10 + o, ay - 20], [ax + 30 + o, ay - 4]], 3.5), 0x3d271a);                                  // Falte
    }
    // Zoro mit Mantel: Mantelschöße fallen über die Oberschenkel (hängen am Oberschenkel, bewegen sich mit)
    if (MANTEL) {
      const sp = [[22, 832], [168, 832], [180, 700], [204, 452], [120, 440], [30, 436], [24, 640]].map(([u, v]) => [s * u, v]);
      const sR = b.teil(os, sp, { farbe: F.mantel, L: 10.6, glatt: 1, schatten: rechts(s > 0 ? 150 : -60) });
      b.clip(sR, [[s * 18, 836], [s * 48, 836], [s * 58, 430], [s * 26, 430]], F.mantelDunkel);                          // Futter/Revers innen
      b.clip(sR, strich([[s * 48, 832], [s * 58, 436]], 2.6), F.mantelLinie);
      b.clip(sR, strich([[s * 120, 800], [s * 132, 620], [s * 150, 470]], 2.6), F.mantelLinie);                          // Falten
      b.clip(sR, strich([[s * 86, 760], [s * 92, 600]], 2.2), F.mantelLinie);
      b.clip(sR, strich([[s * 30, 452], [s * 200, 466]], 2.4), F.mantelLinie);                                          // Saumnaht
    }
  }

  // ---------- Becken, Hose oben ----------
  const hoR = b.teil(becken, [[-158, 830], [158, 830], [161, 740], [150, 690], [40, 652], [0, 640], [-40, 652], [-150, 690], [-161, 740]],
    NEU ? { farbe: F.hose, L: 10, glatt: 2, konturL: 5.9, ohneSchatten: true } : { farbe: F.hose, L: 10, glatt: 2, schatten: [[70, 840], [200, 840], [200, 640], [80, 640]] });
  b.flach(becken, strich([[0, 760], [2, 650]], 3.5), stil.kontur ? stil.konturFarbe : 0x2a2a30, 10.5);
  if (Z) for (const s of [-1, 1]) { b.clip(hoR, strich([[s * 48, 782], [s * 40, 700]], 2.6), LD); b.clip(hoR, strich([[s * 100, 784], [s * 112, 716]], 2.4), LD); }

  // ---------- Hals + Brust-Haut ----------
  let tR;
  if (Z) {
    // Kragen des Mantels hinter dem Nacken
    if (MANTEL) b.teil(brust, [[-112, 1224], [-84, 1270], [0, 1284], [84, 1270], [112, 1224], [62, 1242], [0, 1248], [-62, 1242]], { farbe: F.mantelDunkel, L: 10.9, glatt: 1 });
    // breiter Hals mit Trapez-Ansatz; Kinn wirft einen schmalen Schatten (Comic: Sichel statt Balken)
    const kinn = NEU ? [[-(G.jx + 3), G.jy + 10], [-G.jx, G.jy], [-G.cw, G.cy - 1], [G.cw, G.cy - 1], [G.jx, G.jy], [G.jx + 3, G.jy + 10]].map(([u, v]) => [u * G.hx, M(v) - KOPF_AB]) : [[-62, 1302], [-50, 1284], [-26, 1262], [26, 1262], [50, 1284], [62, 1302]];
    const unterKinn = (dy) => [...kinn, ...kinn.slice().reverse().map(([u, v]) => [u * 0.96, v - dy])];
    const hsR = b.teil(hals, NEU ? [[-57, 1300], [-58, 1250], [-82, 1236], [-122, 1220], [-136, 1208], [0, 1096], [136, 1208], [122, 1220], [82, 1236], [58, 1250], [57, 1300]] : [[-46, 1300], [-47, 1252], [-66, 1238], [-112, 1218], [-124, 1208], [0, 1096], [124, 1208], [112, 1218], [66, 1238], [47, 1252], [46, 1300]],
      { farbe: F.haut, L: 11, glatt: 2, schatten: unterKinn(26), wurf: { schwarz: unterKinn(9), schraffur: verschiebe(unterKinn(16), 0, -8) } });
    for (const s of [-1, 1]) {
      b.clip(hsR, strich([[s * 36, 1274], [s * 25, 1242], [s * 10, 1222]], 2.6), LH);                 // Kopfwender
      b.clip(hsR, strich(NEU ? [[s * 58, 1266], [s * 86, 1240], [s * 124, 1222]] : [[s * 48, 1262], [s * 72, 1238], [s * 104, 1222]], 2.4), LH);                // Trapez
      if (!NEU) b.clip(hsR, strich([[s * 52, 1212], [s * 30, 1199], [s * 10, 1196]], 3), LH);         // Schlüsselbein (im V)
      if (!NEU) b.clip(hsR, strich([[s * 32, 1160], [s * 15, 1149], [s * 2, 1151]], 2.6), LH);        // Brustmuskel
    }
    if (!NEU) b.clip(hsR, strich([[-6, 1191], [0, 1185], [6, 1191]], 2.2), LH);                       // Drosselgrube
  } else {
    b.teil(hals, [[-37, 1290], [-39, 1232], [-62, 1236], [0, 1105], [62, 1236], [39, 1232], [37, 1290]],
      { farbe: F.haut, L: 11, glatt: 1, schatten: [[-80, 1300], [80, 1300], [80, 1238], [0, 1222], [-80, 1238]] });
  }

  // ---------- Oberkörper ----------
  if (NEU) {
    // offene Brust (Haut), darüber die beiden Mantelhälften mit Revers. v7: V-Form (breite Schultern, schmale Taille), Mantel weiter offen
    const torso = [[-58, 1300], [-58, 1250], [-82, 1236], [-122, 1220], [-166, 1208], [-192, 1202], [-206, 1188], [-213, 1166], [-212, 1140], [-206, 1084], [-184, 1000], [-160, 900], [-154, 822], [-154, 822],
      [154, 822], [154, 822], [160, 900], [184, 1000], [206, 1084], [212, 1140], [213, 1166], [206, 1188], [192, 1202], [166, 1208], [122, 1220], [82, 1236], [58, 1250], [58, 1300]];
    const kante = (w) => [[140 - w, 1234], [84 - w, 822], [88, 822], [144, 1234]];                  // Schatten der linken Manteltafel auf der Brust
    tR = b.teil(brust, torso, MANTEL ? { farbe: F.haut, L: 12, glatt: 2, schatten: kante(20), wurf: { schwarz: kante(6), schraffur: kante(18) } }
      : { farbe: F.haut, L: 12, glatt: 2, schatten: [[150, 1250], [300, 1250], [300, 780], [132, 780], [150, 960], [170, 1100]] });
    const HS = C ? 0xcf9a74 : 0xd6a27c, HS2 = C ? 0xb98060 : 0xc08a66, HG = 0xfde4cc;              // warme braune Schatten, Glanz
    for (const s of [-1, 1]) {
      b.clip(tR, strich([[s * 82, 1214], [s * 44, 1200], [s * 10, 1198]], 3), LH);                    // Schlüsselbein
      // große Brustmuskeln: klare Unterkante, Schattenfläche darunter, Außenbogen
      const bt = KP.brustTief, pk = [[s * 132, 1128 + bt * 0.3], [s * 112, 1090 + bt * 0.7], [s * 76, 1066 + bt], [s * 36, 1064 + bt], [s * 6, 1080 + bt * 0.6]];
      b.clip(tR, [...pk, ...pk.slice().reverse().map(([u, v]) => [u * 0.97, v - 18])], HS);
      b.clip(tR, [...pk, ...pk.slice().reverse().map(([u, v]) => [u * 0.98, v - 7])], HS2);
      b.clip(tR, strich(pk, 4), LH);
      b.clip(tR, strich([[s * 132, 1128], [s * 136, 1162], [s * 124, 1192]], 2.6), LH);              // Außenbogen zur Achsel
      b.clip(tR, strich([[s * 8, 1182], [s * 6, 1092]], 2), LH);
      if (s < 0) { b.clip(tR, strich([[-96, 1160], [-70, 1172], [-42, 1170]], 6), HG, { alpha: 0.8 }); b.clip(tR, strich([[-112, 1130], [-100, 1146]], 4), HG, { alpha: 0.7 }); }
      // Achterpack: 4 Reihen, jede Platte mit Schattenfläche unten
      const reihen = KP.bauch === 3 ? [[1062 + bt, 1008, 46], [1006, 958, 43], [956, 908, 38]] : [[1062 + bt, 1022, 44], [1020, 982, 42], [980, 944, 40], [942, 906, 36]];
      const ab = KP.linien === 0 ? 0.55 : 1;                                                        // dezente Bauchmuskeln: schwächer
      for (const [y0, y1, w] of reihen) {
        b.clip(tR, [[s * 5, y1 + 9], [s * w * 0.55, y1 + 11], [s * w, y1 + 8], [s * w, y1 - 1], [s * w * 0.55, y1 + 1], [s * 5, y1 - 1]], HS, { alpha: ab });
        b.clip(tR, strich([[s * 5, y1 + 1], [s * w * 0.55, y1 + 2], [s * w, y1]], 2.8 * ab), LH);
        b.clip(tR, [[s * 5, y0 - 2], [s * 10, y0 - 2], [s * 9, y1 + 4], [s * 5, y1 + 4]], HS);        // Schatten an der Mittelfurche
      }
      b.clip(tR, strich([[s * 46, 1064], [s * 44, 990], [s * 40, 930], [s * 34, 880]], 3), LH);    // seitliche Kante des Bauchs
      b.clip(tR, [[s * 46, 1062], [s * 58, 1050], [s * 54, 960], [s * 42, 900], [s * 40, 930], [s * 44, 990]], HS);
      // schräge Bauchmuskeln und Serratus-Zacken an den Rippen
      if (KP.linien === 2) {                                                                          // viele Linien: Brustfasern, vierte Zacke, Venen am Bauch
        for (const k of [0, 1, 2]) b.clip(tR, strich([[s * (40 + k * 26), 1150 - k * 6], [s * (62 + k * 24), 1110 - k * 8 + bt * 0.5]], 1.6), LH);
        b.clip(tR, [[s * 120, 986], [s * 98, 980], [s * 120, 974]], HS);
        b.clip(tR, strich([[s * 58, 900], [s * 64, 870], [s * 60, 836]], 1.6), LH);
      }
      if (KP.linien > 0) for (const [yy, l] of [[1052, 30], [1028, 28], [1004, 24]]) {
        b.clip(tR, [[s * 120, yy + 6], [s * (120 - l), yy - 2], [s * 120, yy - 8]], HS);
        b.clip(tR, strich([[s * 122, yy + 6], [s * (120 - l), yy - 2], [s * 122, yy - 8]], 2.2), LH);
      }
      if (KP.linien > 0) b.clip(tR, strich([[s * 62, 1004], [s * 80, 950], [s * 86, 880]], 2.4), LH);   // schräger Bauchmuskel
    }
    b.clip(tR, strich([[0, 1186], [0, 1100]], 2.4), LH);                                              // Brustbein
    b.clip(tR, strich([[0, 1070], [0, 900]], 2.4), LH);                                               // Mittellinie Bauch
    b.clip(tR, strich([[-6, 1190], [0, 1184], [6, 1190]], 2.2), LH);
    // große diagonale Narbe: linke Schulter (+x oben) → rechte Hüfte (−x unten), mit Querstichen
    const nA = [138, 1196], nB = [-120, 880];
    const nl = [nA, [68, 1118], [0, 1036], [-62, 958], nB];
    b.clip(tR, strich(nl, 11), C ? 0x1a0f0c : F.narbeDunkel);
    b.clip(tR, strich(nl, 7), F.narbe);
    b.clip(tR, strich(nl.map(([u, v]) => [u - 1.5, v + 1.5]), 2), 0xe2a593);                         // Glanzkante der Narbe
    const nd = [nB[0] - nA[0], nB[1] - nA[1]], nlen = Math.hypot(...nd), nu = [nd[0] / nlen, nd[1] / nlen], nq = [-nu[1], nu[0]];
    for (let t = 24; t < nlen - 16; t += 20) {
      const m = [nA[0] + nu[0] * t, nA[1] + nu[1] * t];
      b.clip(tR, strich([[m[0] - nq[0] * 13 + nu[0] * 3, m[1] - nq[1] * 13 + nu[1] * 3], [m[0] + nq[0] * 13 - nu[0] * 3, m[1] + nq[1] * 13 - nu[1] * 3]], 2.6), C ? 0x1a0f0c : F.narbeDunkel);
    }
    if (!MANTEL) for (const s of [-1, 1]) {                                                        // oberkörperfrei: Flanken, Latissimus, Hüftlinie
      if (KP.linien > 0) b.clip(tR, strich([[s * 214, 1096], [s * 186, 1020], [s * 166, 940]], 2.6), LH);
      b.clip(tR, [[s * 216, 1092], [s * 200, 1090], [s * 176, 1010], [s * 160, 930], [s * 172, 1000]], HS);
      b.clip(tR, strich([[s * 136, 1130], [s * 150, 1066], [s * 150, 1000]], 2.2), LH);
      b.clip(tR, strich([[s * 96, 900], [s * 60, 850], [s * 30, 830]], 2.6), LH);                 // Hüftlinie (V zum Obi)
      b.clip(tR, strich([[s * 120, 980], [s * 104, 920]], 2.2), LH);
    }
    // Mantelhälften (Revers = breiter dunklerer Streifen an der Innenkante), weiter offen
    if (MANTEL) for (const s of [-1, 1]) {
      const m0 = [[-140, 1234], [-170, 1222], [-210, 1206], [-232, 1190], [-250, 1142], [-224, 1084], [-190, 1000], [-166, 900], [-161, 816], [-161, 816],
        [-84, 816], [-84, 816], [-104, 960], [-124, 1100]];
      const mp = s < 0 ? m0 : spiegel(m0);
      const mR = b.teil(brust, mp, { farbe: F.mantel, L: 12.5, glatt: 1, schatten: rechts(s > 0 ? 178 : -110) });
      const rev = [[-140, 1234], [-124, 1100], [-104, 960], [-84, 816], [-118, 816], [-138, 980], [-156, 1120], [-172, 1222]];
      const rv = b.teil(brust, s < 0 ? rev : spiegel(rev), { farbe: F.mantelDunkel, L: 12.6, glatt: 1, kontur: 0.6, schatten: rechts(s > 0 ? 140 : -100) });
      b.clip(rv, strich([[s * 154, 1200], [s * 124, 1000], [s * 104, 840]], 2.2), F.mantelLinie);
      b.clip(mR, strich([[s * 182, 1092], [s * 162, 1040], [s * 152, 960]], 2.8), F.mantelLinie);    // Achselfalten
      b.clip(mR, strich([[s * 196, 1060], [s * 178, 1010]], 2.4), F.mantelLinie);
      b.clip(mR, strich([[s * 140, 1000], [s * 136, 880]], 2.4), F.mantelLinie);
    }
  } else if (Z) {
    const torso = [[-54, 1229], [-54, 1229], [-104, 1214], [-152, 1204], [-200, 1178], [-212, 1140], [-194, 1084], [-172, 1000], [-158, 900], [-155, 822], [-155, 822],
      [155, 822], [155, 822], [158, 900], [172, 1000], [194, 1084], [212, 1140], [200, 1178], [152, 1204], [104, 1214], [54, 1229], [54, 1229], [0, 1124], [0, 1124]];
    tR = b.teil(brust, torso, { farbe: F.hemd, L: 12, glatt: 2, schatten: [[98, 1260], [260, 1260], [260, 800], [108, 800], [92, 1000]] });
    b.clip(tR, strich([[-52, 1224], [0, 1130], [52, 1224]], 8), F.hemdLinie);                        // Kragenblende
    b.clip(tR, strich([[-50, 1214], [0, 1118], [50, 1214]], 2), LS);                                 // Steppnaht
    for (const s of [-1, 1]) {
      b.clip(tR, strich([[s * 176, 1112], [s * 144, 1092], [s * 120, 1086]], 3), LS);                // Achselfalten
      b.clip(tR, strich([[s * 170, 1074], [s * 146, 1058]], 2.6), LS);
      b.clip(tR, strich([[s * 122, 1108], [s * 74, 1092], [s * 28, 1102]], 2.4), LS);                // Brustmuskel unter dem Stoff
      b.clip(tR, strich([[s * 158, 1010], [s * 140, 960]], 2.4), LS);
    }
    [[-128, 38], [-80, 52], [-36, 40], [14, 56], [62, 44], [112, 50]].forEach(([xx, h], k) =>      // gerafft an der Bauchbinde
      b.clip(tR, strich([[xx, 902], [xx + (k % 2 ? 5 : -5), 902 + h * 0.5], [xx + 2, 902 + h]], 2.4), LS));
  } else {
    const torso = [[-50, 1231], [-50, 1231], [-150, 1220], [-194, 1188], [-202, 1148], [-186, 1088], [-166, 1000], [-153, 900], [-151, 822], [-151, 822],
      [151, 822], [151, 822], [153, 900], [166, 1000], [186, 1088], [202, 1148], [194, 1188], [150, 1220], [50, 1231], [50, 1231], [0, 1128], [0, 1128]];
    tR = b.teil(brust, torso, { farbe: F.hemd, L: 12, glatt: 2, schatten: [[98, 1260], [260, 1260], [260, 800], [108, 800], [92, 1000]] });
    b.clip(tR, strich([[-48, 1226], [0, 1132], [48, 1226]], 9), 0x3d5c82);                                                   // Kragenblende
    b.clip(tR, strich([[-120, 1040], [-108, 960]], 3), 0x243a55);                                                            // Falten
    b.clip(tR, strich([[40, 990], [70, 930]], 3), 0x243a55);
  }

  // ---------- Schärpe / Haramaki / Obi ----------
  const sashPts = [[-162, 898], [0, 905], [162, 898], [166, 790], [0, 784], [-166, 790]];
  if (NEU) {
    const oR = b.teil(becken, [[-166, 884], [0, 890], [166, 884], [168, 800], [0, 794], [-168, 800]], { farbe: F.obi, L: 14, glatt: 1, schatten: [[92, 920], [220, 920], [220, 770], [96, 770]] });
    b.clip(oR, strich([[-170, 868], [170, 864]], 2.4), F.obiLinie);
    b.clip(oR, strich([[-170, 814], [170, 812]], 2.4), F.obiLinie);
    for (const xx of [-110, -40, 30, 100]) b.clip(oR, strich([[xx, 880], [xx + 10, 846], [xx + 4, 806]], 2.2), F.obiLinie);
    // Knoten an der rechten Hüfte (Bild links), Enden hängen über den Mantelschoß
    const e1 = b.teil(becken, [[-124, 830], [-98, 832], [-84, 660], [-100, 628], [-116, 664]], { farbe: F.obi, L: 15, glatt: 1, schatten: [[-104, 840], [-60, 840], [-60, 600], [-100, 600]] });
    const e2 = b.teil(becken, [[-132, 826], [-160, 676], [-146, 650], [-122, 686], [-112, 828]], { farbe: F.obi, L: 15.1, glatt: 1, schatten: [[-128, 840], [-90, 840], [-90, 600], [-132, 600]] });
    b.clip(e1, strich([[-108, 800], [-98, 680]], 2), F.obiLinie);
    b.clip(e2, strich([[-128, 800], [-142, 690]], 2), F.obiLinie);
    const kn = b.teil(becken, ellipse(-118, 842, 27, 22, 0.15), { farbe: F.obi, L: 15.2, schatten: ellipse(-108, 834, 20, 16) });
    b.clip(kn, strich([[-134, 852], [-118, 846], [-102, 834]], 2.4), F.obiLinie);
    b.clip(kn, strich([[-130, 832], [-112, 826]], 2), F.obiLinie);
  } else if (Z) {
    const sR = b.teil(becken, sashPts, { farbe: F.schaerpe, L: 14, glatt: 1, schatten: [[92, 920], [220, 920], [220, 770], [96, 770]] });
    for (let xx = -164; xx <= 164; xx += 9) b.clip(sR, strich([[xx, 806], [xx + 1, 884]], 1.7), F.schaerpeLinie, { alpha: 0.6 });   // Strickrippen
    for (const [y0, y1] of [[886, 912], [776, 802]]) {                                                                         // Bündchen
      b.clip(sR, [[-180, y1], [180, y1], [180, y0], [-180, y0]], 0x347a3c);
      for (let xx = -166; xx <= 166; xx += 5.5) b.clip(sR, strich([[xx, y0 + 2], [xx, y1 - 2]], 1.5), F.schaerpeLinie, { alpha: 0.75 });
      b.clip(sR, strich([[-176, y0 + (y0 > 850 ? 0 : 26)], [176, y0 + (y0 > 850 ? 0 : 26)]], 2.6), F.schaerpeLinie);
    }
  } else {
    const sR = b.teil(becken, sashPts, { farbe: F.schaerpe, L: 14, glatt: 1, schatten: [[92, 920], [220, 920], [220, 770], [96, 770]] });
    b.clip(sR, strich([[-160, 852], [160, 846]], 3.5), 0x9c6c28);
    b.clip(sR, strich([[-160, 822], [160, 818]], 2.5), 0x9c6c28);
    b.teil(becken, [[-122, 830], [-96, 832], [-86, 700], [-104, 662], [-114, 700]], { farbe: F.schaerpe, L: 15, glatt: 1, schatten: [[-104, 840], [-60, 840], [-60, 640], [-100, 640]] });
    b.teil(becken, [[-128, 826], [-152, 690], [-140, 668], [-118, 702], [-110, 828]], { farbe: F.schaerpe, L: 15.1, glatt: 1, schatten: [[-128, 840], [-90, 840], [-90, 640], [-132, 640]] });
    b.teil(becken, ellipse(-112, 842, 25, 21), { farbe: F.schaerpe, L: 15.2, schatten: ellipse(-100, 834, 18, 16) });
  }

  // ---------- Schwerter (linke Hüfte) ----------
  const SW = [ // [Stichblatt, Ende der Scheide, Farbe]
    [[150, 868], [282, 395], F.scheide[2]],
    [[132, 858], [244, 368], F.scheide[1]],
    [[112, 848], [205, 338], F.scheide[0]],
  ];
  const griffInfo = [];
  SW.forEach(([ts, en, fc], i) => {
    const dx = en[0] - ts[0], dy = en[1] - ts[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], n = [-u[1], u[0]];
    const P = (d, q = 0) => [ts[0] + u[0] * d + n[0] * q, ts[1] + u[1] * d + n[1] * q];
    const wink = Math.atan2(u[1], u[0]) + Math.PI / 2;
    if (Z) {
      const hell = new THREE.Color(fc).r > 0.8 && new THREE.Color(fc).g > 0.8;
      const sc = b.teil(schwerter, kapsel(P(4), en, 13, 12), { farbe: fc, L: 13, schatten: kapsel(P(0, 8), P(l, 8), 7, 7) });
      if (hell) b.clip(sc, kapsel(P(24, 6.5), P(l - 40, 6.5), 1.6, 1.6), 0xb9b9b4);                                       // Schattenlinie weiße Scheide
      else b.clip(sc, kapsel(P(24, -6.5), P(l - 40, -6.5), 2, 2), 0xffffff, { alpha: 0.5 });                             // Glanzkante
      b.clip(sc, [P(5, -16), P(16, -16), P(16, 16), P(5, 16)], hell ? 0x2a2a2e : F.dunkelmetall);                       // Koiguchi
      for (const d of [62, 80]) b.clip(sc, strich([P(d, -15), P(d, 15)], 3.2), F.metall);                                // Ringe
      b.teil(schwerter, ellipse(...P(71, -15), 6, 5, wink), { farbe: F.metall, L: 13.2, kontur: 0.5 });                  // Kurikata
      b.teil(schwerter, kapsel(P(l - 26), en, 14, 13), { farbe: F.dunkelmetall, L: 13 });                                // Endkappe
      // Griff: helles Rochenleder, darüber gekreuzte Wicklung → Rautenmuster
      const g = b.teil(schwerter, kapsel(P(-8), P(-170), 12.5, 11.5), { farbe: F.same, L: 16 });
      for (let d = -14; d > -166; d -= 19) {
        b.clip(g, strich([P(d, -14), P(d - 19, 14)], 7), F.ito[i]);
        b.clip(g, strich([P(d, 14), P(d - 19, -14)], 7), F.ito[i]);
      }
      b.teil(schwerter, kapsel(P(-4), P(-14), 13.5, 13.5), { farbe: F.metall, L: 16.05, kontur: 0.6 });                   // Fuchi
      const ka = b.teil(schwerter, kapsel(P(-166), P(-180), 13, 11), { farbe: F.dunkelmetall, L: 16.05, kontur: 0.8 });   // Kashira
      b.clip(ka, strich([P(-170, -12), P(-170, 12)], 2.4), F.metall);
      // Tsuba mit Rand und Muster
      const tsF = i === 1 ? 0x2c2c30 : F.metall;
      const tb = b.teil(schwerter, ellipse(...P(0), 28, 8.5, wink), { farbe: tsF, L: 16.1, schatten: ellipse(...P(2, 10), 18, 8, wink) });
      b.clip(tb, ellipse(...P(0), 22, 5.2, wink), i === 1 ? 0x45454c : 0x8c7434);
      b.clip(tb, ellipse(...P(0), 19, 3.6, wink), tsF);
      for (const q of [-14, -5, 5, 14]) b.clip(tb, ellipse(...P(0, q), 2.4, 1.6, wink), i === 1 ? F.gold : 0x5e4a1e);
    } else {
      const sc = b.teil(schwerter, kapsel(P(4), en, 13, 12), { farbe: fc, L: 13, schatten: kapsel(P(0, -8), P(l, -8), 7, 7) });
      if (stil.glanz) b.clip(sc, kapsel(P(30, 6), P(l - 40, 6), 2.5, 2.5), 0xffffff, { alpha: 0.4 });
      b.teil(schwerter, kapsel(P(l - 26), en, 14, 13), { farbe: F.dunkelmetall, L: 13 });                                   // Endkappe
      b.clip(sc, kapsel(P(70, -16), P(70, 16), 3, 3), F.metall);                                                            // Kordelöse
      const g = b.teil(schwerter, kapsel(P(-6), P(-172), 12.5, 11.5), { farbe: F.griff, L: 16 });
      for (let d = -22; d > -160; d -= 22) b.clip(g, [P(d, 0).map((v, k) => v + u[k] * 8), P(d, 9), P(d, 0).map((v, k) => v - u[k] * 8), P(d, -9)], F.ito);
      b.teil(schwerter, ellipse(...P(-176), 13, 9, wink), { farbe: F.dunkelmetall, L: 16 });    // Knauf
      b.teil(schwerter, ellipse(...P(0), 26, 8, wink), { farbe: F.metall, L: 16, schatten: ellipse(...P(0, -10), 16, 8) }); // Stichblatt
    }
    griffInfo.push({ ts, u, P });
  });

  // ---------- Arme + Hände ----------
  const ARM = { R: { sch: [-168, 1195], ell: [-180, 922], hg: [-190, 690] }, L: { sch: [168, 1195], ell: [180, 922], hg: [190, 690] } };
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', A = ARM[X];
    const oa = b.knochen('oberarm_' + X, brust, A.sch);
    const ua = b.knochen('unterarm_' + X, oa, A.ell);
    const ha = b.knochen('hand_' + X, ua, A.hg);
    const sx = A.sch[0];
    const axAt = (yy) => A.sch[0] + (A.ell[0] - A.sch[0]) * (A.sch[1] - yy) / (A.sch[1] - A.ell[1]);
    const fa = (t, q) => [A.ell[0] + (A.hg[0] - A.ell[0]) * t + q, A.ell[1] + (A.hg[1] - A.ell[1]) * t];
    if (Z) {
      const krA = s > 0 ? 1.12 : 1;
      // nackter Oberarm: runde Muskelprofile aus weichen Wölbungen (viele Punkte, keine Ecken)
      const buckel = (tt, c, w) => (Math.abs(tt - c) < w ? Math.cos((Math.PI / 2) * (tt - c) / w) ** 2 : 0);
      const armAus = (tt) => 40 - 3 * tt + 17 * buckel(tt, 0.08, 0.42) + 15 * krA * buckel(tt, 0.58, 0.4);   // Delta + Trizeps (außen)
      const armIn = (tt) => 46 - 9 * tt + 7 * buckel(tt, 0.04, 0.34) + 28 * krA * buckel(tt, 0.55, 0.36);      // Bizeps (innen)
      const pa = NEU && !MANTEL ? Array.from({ length: 31 }, (_, k) => { const tt = k / 30; return [tt, armAus(tt), armIn(tt)]; })
        : NEU ? [[0, 48, 46], [0.16, 54, 46], [0.36, 45, 47], [0.56, 48, 51], [0.8, 41, 42], [1, 35, 35]] : [[0, 44, 44], [0.5, 43, 42], [0.85, 36, 35], [1, 33, 33]];
      const NACKT = NEU && !MANTEL;
      const oaR = b.teil(oa, glied(A.sch, A.ell, s > 0 || !NEU ? pa : pa.map(([q, l, r]) => [q, r, l]), 12, NACKT ? [0.45, 1] : [1, 1]), { farbe: F.haut, L: 30, glatt: NACKT ? 2 : 1, konturL: NACKT ? 11.9 : undefined, schatten: kapsel([A.sch[0] + 22, A.sch[1]], [A.ell[0] + 18, A.ell[1]], 20, 16) });
      if (NEU && !MANTEL) {                                                                        // nackter Arm: Deltamuskel, Bizeps, Trizeps in Haut, Comic-Schatten
        const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
        const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];   // q > 0 = außen
        const HS = C ? 0xcf9a74 : 0xd6a27c, HS2 = C ? 0xb98060 : 0xc08a66, HG = 0xfde4cc;
        const bog = (t0, t1, q, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const tt = t0 + (t1 - t0) * k / n; return Q(tt, q(tt, k / n)); });   // runde Kurve
        const sinb = (u) => Math.sin(Math.PI * u);
        // Delta: läuft keilförmig zwischen Bizeps (vorn) und Trizeps (hinten) aus, Spitze bei t 0.46
        const dSp = Q(0.46, 6);
        const dV = bog(0.1, 0.44, (tt, u) => -armIn(tt) * (0.78 - 0.68 * u * u)).concat([dSp]);     // Vorderkante (zum Bizeps)
        const dH = bog(0.14, 0.44, (tt, u) => armAus(tt) * (0.86 - 0.74 * u * u)).concat([dSp]);    // Hinterkante (zum Trizeps)
        b.clip(oaR, [...dV, ...bog(0.44, 0.12, (tt, u) => -armIn(tt) * (0.1 + 0.8 * u) - 10 * sinb(u))], HS, { alpha: 0.75 });   // weicher Schatten vor dem Keil
        b.clip(oaR, [...dH, ...bog(0.44, 0.16, (tt, u) => armAus(tt) * (0.16 + 0.78 * u) + 2)], HS2, { alpha: 0.35 });
        b.clip(oaR, strich(dV, 2.2), LH);
        b.clip(oaR, strich(dH, 2.2), LH);
        // Bizeps: Halbmond-Schatten unter der Wölbung (Innenseite), gebogene Unterkante
        const bA = bog(0.5, 0.86, (tt) => -armIn(tt) - 4);
        const bI = bog(0.86, 0.5, (tt, u) => -armIn(tt) * (1 - 0.42 * sinb(u)));
        b.clip(oaR, [...bA, ...bI], HS, { alpha: 0.85 });
        b.clip(oaR, strich(bI, 2.4), LH);
        b.clip(oaR, strich(bog(0.84, 0.8, (tt, u) => -armIn(tt) * 0.62 * (1 - u) - 4 + 10 * u, 10).concat([Q(0.83, 6)]), 2.4), LH);   // Bizeps-Unterkante, rund zum Ellbogen
        // Trennung Bizeps/Trizeps: sanfter Bogen
        b.clip(oaR, strich(bog(0.46, 0.8, (tt, u) => 6 + 5 * sinb(u)), 2), LH);
        // Trizeps: Halbmond außen
        const tA = bog(0.46, 0.84, (tt) => armAus(tt) + 4);
        const tI = bog(0.84, 0.46, (tt, u) => armAus(tt) * (1 - 0.34 * sinb(u)));
        b.clip(oaR, [...tA, ...tI], HS2, { alpha: 0.6 });
        b.clip(oaR, strich(tI, 2.2), LH);
        b.clip(oaR, strich(bog(0.92, 1.0, (tt, u) => 18 - 14 * u + 4 * sinb(u), 8), 2.2), LH);                 // Ellbogen
        // Glanz: runde Bögen oben auf Schulter und Bizeps
        b.clip(oaR, strich(bog(0.14, 0.04, (tt, u) => -14 + 34 * u - 6 * sinb(u), 10), 6), HG, { alpha: 0.85 });
        b.clip(oaR, strich(bog(0.42, 0.62, (tt, u) => -armIn(tt) * (0.62 + 0.14 * sinb(u)), 12), 4.5), HG, { alpha: 0.75 });
        // Kontur liegt hinter dem Rumpf: Innenkante des Arms ab der Achsel als eigener Strich, Delta-Brust-Furche dünn
        const iw = (tt) => { for (let k = 1; k < pa.length; k++) if (tt <= pa[k][0]) { const [t0, , i0] = pa[k - 1], [t1, , i1] = pa[k]; return i0 + (i1 - i0) * (tt - t0) / (t1 - t0); } return pa[pa.length - 1][2]; };
        const KL = C ? 0x15100e : F.linie, kd = stil.kontur ?? 3;
        b.flach(oa, strich(Array.from({ length: 33 }, (_, k) => 0.3 + 0.66 * k / 32).map((tt) => Q(tt, -armIn(tt) - kd * 0.45)), kd), KL, 30.6);
        b.flach(oa, strich([Q(0.22, -iw(0.22) + 6), Q(0.27, -iw(0.27) - 2), Q(0.31, -iw(0.31) - 12)], kd * 0.8), KL, 30.6);   // Achsel-Einbuchtung
        b.flach(oa, ellipse(...Q(0.3, -iw(0.3) - 8), 7, 5), HS2, 30.55);
        b.clip(oaR, strich([Q(-0.02, -22), Q(0.1, -38), Q(0.22, -iw(0.22) + 4)], 1.8), LH);                            // Delta-Brust-Furche
      }
      if (MANTEL) {                                                                                // Comic-Muskellinien: Deltamuskel, Bizeps, Trizeps, Ellbogen
        const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
        const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];   // q > 0 = außen
        b.flach(oa, strich([Q(0.42, 44), Q(0.33, 26), Q(0.24, 6), Q(0.2, -16)], 3), LH, 30.5);              // Deltamuskel-Ansatz
        b.flach(oa, strich([Q(0.36, -40), Q(0.5, -30), Q(0.66, -22), Q(0.8, -30)], 2.6), LH, 30.5);          // Bizeps-Wölbung
        b.flach(oa, strich([Q(0.8, -32), Q(0.76, -14), Q(0.8, 2)], 2.8), LH, 30.5);                           // Bizeps-Unterkante
        b.flach(oa, strich([Q(0.46, 8), Q(0.6, 12), Q(0.76, 8)], 2.2), LH, 30.5);                             // Trennlinie Bizeps/Trizeps
        b.flach(oa, strich([Q(0.5, 36), Q(0.66, 34), Q(0.8, 30)], 2.4), LH, 30.5);                            // Trizeps
        b.flach(oa, strich([Q(0.95, 18), Q(1.0, 6)], 2.2), LH, 30.5);                                         // Ellbogen
      }
      if (!NEU) {                                                                                  // Muskellinien Oberarm
        b.flach(oa, strich([[axAt(1000) - s * 30, 1000], [axAt(978) - s * 16, 976], [axAt(966) - s * 2, 966]], 2.6), LH, 30.5);   // Bizeps
        b.flach(oa, strich([[axAt(1056) + s * 36, 1056], [axAt(1030) + s * 26, 1030], [axAt(1012) + s * 22, 1010]], 2.6), LH, 30.5); // Deltamuskel
        b.flach(oa, strich([[axAt(990) + s * 30, 992], [axAt(960) + s * 27, 958]], 2.2), LH, 30.5);                       // Trizeps
      }
      b.teil(ua, glied(A.ell, A.hg, NEU ? (s > 0 ? [[0, 40, 38], [0.2, 56, 45], [0.42, 48, 40], [0.72, 32, 30], [1, 26, 25]] : [[0, 38, 40], [0.2, 45, 56], [0.42, 40, 48], [0.72, 30, 32], [1, 25, 26]]) : [[0, 34, 34], [0.22, 37, 35], [0.55, 31, 30], [1, 26, 25]]), { farbe: F.haut, L: 32, glatt: 1, konturL: NACKT ? 29.9 : undefined, schatten: kapsel([A.ell[0] + 16, A.ell[1]], [A.hg[0] + 14, A.hg[1]], 16, 12) });
      const AV = C ? 0x7a4632 : 0xc98a62;                                                          // Adern + Sehnen
      b.flach(ua, strich([fa(0.22, -6 * s), fa(0.48, -2 * s), fa(0.72, -9 * s), fa(0.9, -7 * s)], 2.2), AV, 32.5);
      b.flach(ua, strich([fa(0.48, -2 * s), fa(0.62, 6 * s), fa(0.8, 9 * s)], 1.9), AV, 32.5);
      b.flach(ua, strich([fa(0.83, 3), fa(0.96, 2)], 1.6), AV, 32.5);
      b.flach(ua, strich([fa(0.85, -5), fa(0.96, -6)], 1.6), AV, 32.5);
      b.flach(ua, strich([fa(0.03, -s * 22), fa(0.08, -s * 12)], 2.2), LH, 32.5);                 // Ellbogenfalte
      if (MANTEL) {
        // weiter Mantelärmel bis über den Ellbogen, innen dunkles Futter
        // enger Mantelärmel bis knapp über den Ellbogen; der Stoff zeigt Deltamuskel, Bizeps (innen) und Trizeps (außen)
        const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
        const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];   // q > 0 = außen
        // starker Bizeps-Buckel innen, Einschnürung zur Schulter und zum Ellbogen, Trizeps außen; links (angespannt, gebeugt) stärker
        const kr = s > 0 ? 1.2 : 1.08;
        const swA = [[-0.06, 52, 50], [0.13, 70, 56], [0.26, 50, 47], [0.42, 58, 74 * kr], [0.52, 63 * kr, 88 * kr], [0.64, 58, 80 * kr], [0.76, 47, 52], [0.86, 45, 46], [0.93, 45, 45]];   // [t, außen, innen]
        const sws = s > 0 ? swA : swA.map(([q, a2, i2]) => [q, i2, a2]);
        const slR = b.teil(oa, glied(A.sch, A.ell, sws, 10, [1, 0.4]), { farbe: F.mantel, L: 31, glatt: 1, schatten: rechts(sx + 24) });
        const ML = C ? 0x0f1a12 : F.mantelLinie, SW_ = C ? 0x0b0a0c : F.mantelDunkel;
        const innen = (t) => { for (let k = 1; k < swA.length; k++) if (t <= swA[k][0]) { const [t0, , i0] = swA[k - 1], [t1, , i1] = swA[k]; return i0 + (i1 - i0) * (t - t0) / (t1 - t0); } return 45; };
        const aussen = (t) => { for (let k = 1; k < swA.length; k++) if (t <= swA[k][0]) { const [t0, a0] = swA[k - 1], [t1, a1] = swA[k]; return a0 + (a1 - a0) * (t - t0) / (t1 - t0); } return 45; };
        b.clip(slR, [Q(0.9, -60), Q(0.925, 0), Q(0.9, 60), Q(1.1, 60), Q(1.1, -60)], F.mantelDunkel);                // Saum: runder, fallender Umschlag
        b.clip(slR, strich([Q(0.9, -60), Q(0.925, 0), Q(0.9, 60)], 2.6), ML);
        b.clip(slR, strich([Q(0.36, 58), Q(0.27, 36), Q(0.2, 10), Q(0.16, -18), Q(0.2, -40)], 3.6), ML);              // Deltamuskel-Rundung
        // dicke Schattenkante + Schraffur unter dem Buckel (folgt der Unterseite der Wölbung)
        const ts = [0.52, 0.58, 0.64, 0.7, 0.75];
        const unten = ts.map((t) => Q(t, -innen(t) + 4));
        const unten2 = ts.map((t, k) => Q(t - 0.05, -innen(t) * (0.15 + 0.17 * k)));
        const bogen = [Q(0.53, -innen(0.53)), Q(0.62, -innen(0.62) * 0.72), Q(0.7, -innen(0.7) * 0.4), Q(0.74, -6)];
        if (C) b.clip(slR, [...bogen, Q(0.86, -8), Q(0.86, -70), Q(0.6, -100)], 0x0b0a0c, { muster: 2 });
        b.clip(slR, [...bogen, ...bogen.slice().reverse().map(([u, v]) => [u + uu[0] * 9, v + uu[1] * 9])], SW_);
        b.clip(slR, strich(ts.map((t) => Q(t, -innen(t))), 7), SW_);                                                 // Schattenseite des Buckels
        // Glanzlicht oben auf der Wölbung
        b.clip(slR, strich([Q(0.36, -innen(0.36) * 0.62), Q(0.44, -innen(0.44) * 0.74), Q(0.52, -innen(0.52) * 0.74)], 6), 0x5fa06b);
        b.clip(slR, strich([Q(0.4, -innen(0.4) * 0.45), Q(0.46, -innen(0.46) * 0.52)], 3), 0x8ccf98);
        // Spannungsfalten: vom Bizeps zur Achsel und zum Ellbogen
        b.clip(slR, strich([Q(0.4, -innen(0.4) * 0.6), Q(0.3, -40), Q(0.18, -40)], 2.4), ML);
        b.clip(slR, strich([Q(0.46, -innen(0.46) * 0.35), Q(0.32, -22), Q(0.22, -24)], 2.2), ML);
        b.clip(slR, strich([Q(0.66, -innen(0.66) * 0.5), Q(0.8, -36), Q(0.88, -34)], 2.4), ML);
        b.clip(slR, strich([Q(0.7, -18), Q(0.84, -16), Q(0.89, -20)], 2.2), ML);
        // Trizeps außen + Trennlinie
        b.clip(slR, strich([Q(0.42, aussen(0.42) * 0.82), Q(0.54, aussen(0.54) * 0.8), Q(0.68, aussen(0.68) * 0.7)], 2.6), ML);
        b.clip(slR, strich([Q(0.44, 6), Q(0.58, 12), Q(0.72, 6)], 2.2), ML);
        // dickere Kontur am Buckel (über dem Ärmel, am Oberarm-Knochen)
        b.flach(oa, strich([0.34, 0.42, 0.5, 0.58, 0.66, 0.74].map((t) => Q(t, -innen(t) - 3)), C ? 6 : 4), C ? 0x0b0a0c : F.mantelLinie, 31.4);
      } else if (!NEU) {
        const sl = [[sx - 56, 1222], [sx - 10, 1242], [sx + 46, 1226], [sx + 60, 1150], [sx + 58, 1050], [sx - 58, 1050], [sx - 62, 1150]];
        const slR = b.teil(oa, sl, { farbe: F.hemd, L: 31, glatt: 2, schatten: [[sx + 18, 1260], [sx + 90, 1260], [sx + 90, 1030], [sx + 20, 1030]] });
        b.clip(slR, strich([[sx - 62, 1066], [sx + 62, 1066]], 2.4), LS);                         // Saum
        for (let xx = sx - 52; xx < sx + 52; xx += 11) b.clip(slR, strich([[xx, 1059], [xx + 5.5, 1059]], 1.8), LS);   // Naht
        b.clip(slR, strich([[sx - s * 40, 1124], [sx - s * 24, 1092]], 2.4), LS);
        b.clip(slR, strich([[sx + s * 38, 1176], [sx + s * 24, 1134]], 2.4), LS);
      }
      // schwarzes Tuch am linken Oberarm, gebunden mit Knoten und kurzen Enden
      if (s > 0) {
        const ty = NEU ? 1126 : 1030, br = NEU ? 54 : 48, ax = axAt(ty);   // neu: höher an der Einschnürung unter dem Deltamuskel, Buckel bleibt frei
        const tu = [[ax - br, ty + 22], [ax, ty + 26], [ax + br, ty + 19], [ax + br + 2, ty - 21], [ax, ty - 18], [ax - br + 1, ty - 18]];
        const tuR = b.teil(oa, tu, { farbe: F.tuch, L: 31.5, glatt: 1, schatten: [[ax + 10, ty + 40], [ax + 90, ty + 40], [ax + 90, ty - 40], [ax + 14, ty - 40]] });
        b.clip(tuR, strich([[ax - br + 6, ty + 10], [ax - 10, ty + 4], [ax + br - 18, ty + 8]], 2.4), LD);
        b.clip(tuR, strich([[ax - br + 10, ty - 6], [ax + 14, ty - 8]], 2), LD);
        b.clip(tuR, strich([[ax + 20, ty + 16], [ax + 36, ty - 14]], 2), LD);
        const kx = ax + br + 2;
        b.teil(oa, [[kx + 4, ty + 6], [kx + 30, ty - 22], [kx + 24, ty - 32], [kx - 2, ty - 4]], { farbe: F.tuch, L: 31.55, glatt: 1, kontur: 0.8, schatten: [[kx, ty + 10], [kx + 40, ty + 10], [kx + 40, ty - 40], [kx, ty - 40]] });
        b.teil(oa, [[kx + 6, ty + 2], [kx + 16, ty - 36], [kx + 6, ty - 40], [kx - 4, ty - 6]], { farbe: F.tuch, L: 31.56, glatt: 1, kontur: 0.8, schatten: [[kx, ty + 10], [kx + 40, ty + 10], [kx + 40, ty - 50], [kx, ty - 50]] });
        const knR = b.teil(oa, ellipse(kx, ty, 13, 11, 0.3), { farbe: F.tuch, L: 31.6, kontur: 0.8, schatten: ellipse(kx + 3, ty - 2, 10, 9) });
        b.clip(knR, strich([[kx - 8, ty + 4], [kx + 2, ty - 2], [kx + 8, ty - 8]], 2), LD);
      }
    } else {
      b.teil(oa, kapsel(A.sch, A.ell, 40, 32), { farbe: F.haut, L: 30, schatten: kapsel([A.sch[0] + 22, A.sch[1]], [A.ell[0] + 18, A.ell[1]], 20, 16) });
      b.teil(oa, [[sx - 50, 1218], [sx - 10, 1238], [sx + 40, 1222], [sx + 54, 1150], [sx + 52, 1052], [sx - 53, 1052], [sx - 56, 1150]],
        { farbe: F.hemd, L: 31, glatt: 2, schatten: [[sx + 18, 1260], [sx + 90, 1260], [sx + 90, 1030], [sx + 20, 1030]] });
      b.teil(ua, kapsel(A.ell, A.hg, 32, 25), { farbe: F.haut, L: 32, schatten: kapsel([A.ell[0] + 16, A.ell[1]], [A.hg[0] + 14, A.hg[1]], 16, 12) });
      const bd = b.teil(ua, kapsel([A.ell[0] + s * 4, 845], [A.hg[0], 700], 33, 27), { farbe: F.bandage, L: 33, schatten: [[A.ell[0] + 12, 860], [A.ell[0] + 60, 860], [A.ell[0] + 60, 680], [A.ell[0] + 10, 680]] });
      for (let yy = 830; yy > 700; yy -= 24) b.clip(bd, strich([[A.hg[0] - 40, yy - 6], [A.hg[0] + 40, yy + 6]], 2.6), 0xb9ab8c);
    }
    hand(b, ha, X, s, A.hg, Z ? { detail: true, seite: X === 'R' ? 0.72 : 1, LH, haut: F.haut } : {});
    if (NEU && !MANTEL) {                                                    // geschlossene Faust, Handrücken nach außen (versteckt; an mit fig.faustForm)
      const vor = ha.children.length;
      faustHand(b, ha, s, A.hg, { LH, haut: F.haut });
      faustTeile[X] = ha.children.slice(vor).filter((o) => !o.isBone);
      faustTeile[X].forEach((o) => { o.visible = false; });
    }
  }

  // ---------- Kopf ----------
  // neu: alle Kopfteile unterhalb der Augen über M() gestaucht (Ohren und Ohrringe ausgenommen)
  const mesh0 = b._mesh.bind(b), kn0 = b.knochen.bind(b);
  let mapAn = false;
  if (NEU) {
    b._mesh = (k, pts, mat, order) => mesh0(k, mapAn ? pts.map(([u, v]) => [u * G.hx, M(v)]) : pts, mat, order);
    b.knochen = (n, e, r) => kn0(n, e, mapAn ? [r[0] * G.hx, M(r[1])] : r);
  }
  for (const s of [-1, 1]) {                                                                                                 // Ohren
    if (Z) {
      const ox = NEU ? s * (4 + 87 * (G.hx - 1)) : 0;
      const o = b.teil(kopf, NEU ? ellipse(s * 87 * G.hx, 1384, 16, 28, s * 0.12) : ellipse(s * 80, 1386, 14, 25, s * 0.12), { farbe: F.haut, L: 19, schatten: ellipse(s * 84 + ox, 1380, 7, 16) });
      b.clip(o, strich([[s * 79 + ox, 1402], [s * 87 + ox, 1394], [s * 87 + ox, 1376], [s * 81 + ox, 1366]], 2.8), C ? 0x4a2a1c : 0xb57a55);
      b.clip(o, strich([[s * 80 + ox, 1388], [s * 84 + ox, 1382]], 2.4), C ? 0x4a2a1c : 0xb57a55);
    } else {
      const o = b.teil(kopf, ellipse(s * 79, 1386, 14, 26, s * 0.12), { farbe: F.haut, L: 19, schatten: ellipse(s * 82, 1380, 7, 16) });
      b.clip(o, strich([[s * 78, 1400], [s * 84, 1386], [s * 79, 1372]], 3), 0xb57a55);
    }
  }
  if (NEU) {
    // ===== Zoro neu: Kopf nach Alis Zeichnung (aus Code nachgebaut) =====
    mapAn = true;
    const SH = 0xc79574, SH2 = 0xa8765a, DL = C ? 0x15100e : F.linie;
    const sw = Math.max(G.jx + 2, 79);
    const rechtsG = [[G.cw, G.cy], [G.cw, G.cy], [GM[0], GM[1]], [G.jx, G.jy], [sw, 1356], [80, 1400], [80, 1446], [78, 1476], [40, 1488], [0, 1490]];
    const gesicht = [...rechtsG, ...rechtsG.slice(0, -1).reverse().map(([u, v]) => [-u, v])];
    const gR = b.teil(kopf, gesicht, { farbe: F.haut, L: 20, glatt: G.glatt, schatten: [[44, 1500], [130, 1500], [130, 1250], [10, 1250], [42, 1290], [56, 1340], [60, 1420]] });
    // warme braune Schattenflächen: unter den Wangenknochen, Nasenseite, Zornesfalten
    for (const s of [-1, 1]) {
      b.clip(gR, [[s * 48, 1354], [s * 78, 1348], [s * 78, 1332], [s * 62, 1340]], SH, { alpha: G.det === 0 ? 0.45 : 1 });
      if (G.det > 0) {
        b.clip(gR, [[s * 7, 1398], [s * 19, 1414], [s * 22, 1428], [s * 12, 1414]], SH);                    // Falten neben der Nasenwurzel
        b.clip(gR, strich([[s * 9, 1392], [s * 13, 1401]], 1.8), DL);
        b.clip(gR, strich([[s * 34, 1432], [s * 50, 1435]], 2), LH);                                        // kurze Falten über der Braue
        b.clip(gR, strich([[s * 32, 1439], [s * 44, 1441]], 1.8), LH);
        b.clip(gR, strich([[s * 64, 1420], [s * 40, 1418], [s * 16, 1410]], 2.4), LH);                     // kantige Brauenpartie
      }
      if (G.det === 2) {                                                                                     // mehr Linien: Nasolabialfalte, Wangenknochen, Augenringe
        b.clip(gR, strich([[s * 18, 1356], [s * 26, 1338], [s * 30, 1318]], 2), LH);
        b.clip(gR, strich([[s * 50, 1366], [s * 66, 1360]], 2), LH);
        b.clip(gR, strich([[s * 20, 1378], [s * 32, 1374], [s * 42, 1378]], 1.6), LH);
      }
      b.clip(gR, strich([[s * (G.jx - 7), 1376], [s * (G.jx - 5), G.jy + 12], [s * GM[0], GM[1] + 6], [s * (G.cw + 3), G.cy + 8]], 2.6), LH);   // Kieferlinie, läuft hoch bis zur Kotelette
    }
    if (G.det > 0) b.clip(gR, [[0, 1402], [-9, 1414], [-7, 1426], [0, 1432], [7, 1426], [9, 1414]], SH);   // Zornesfalte Mitte
    if (G.nase === 'v11' || G.nase === 'breit') b.clip(gR, [[3, 1398], [12, 1376], [17, 1354], [10, 1346], [4, 1352], [8, 1374]], SH);   // Schattenseite der Nase
    if (G.nase === 'spitz' || G.nase === 'lang') b.clip(gR, [[2, 1404], [10, 1372], [14, 1346], [6, 1342], [4, 1366]], SH);
    b.clip(gR, strich([[-10, G.cy + 14], [0, G.cy + 10], [10, G.cy + 14]], 2), LH);                        // Kinn
    let sd = 11;
    const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let k = 0; k < G.bart; k++) {                                                                     // Bartstoppeln am Kinn
      const xx = -(G.cw + 13) + rnd() * (2 * G.cw + 26), yy = G.cy + 4 + rnd() * 22;
      b.clip(gR, strich([[xx, yy], [xx + (xx > 0 ? 1 : -1), yy - 6]], 1.5), 0x9a7458);
    }
    // Augen
    for (const s of [-1, 1]) {
      const X = s > 0 ? 'L' : 'R', ex = s * 31, ey = 1390, rx = G.rx, ry = G.ry;
      if (G.form === 'tief') b.clip(gR, ellipse(ex, ey + 4, rx + 7, ry + 8), SH, { alpha: 0.55 });   // tief liegende Augen
      const lid = b.knochen('lid_' + X, kopf, [ex, ey + ry]);
      lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * ry;
      if (AUGE_ZU && s > 0) {
        lid.userData.zu = true;                                                                            // geschlossen: Lidbogen + kleine Wimpern
        b.flach(kopf, strich([[ex - rx, ey + 1], [ex - 6, ey - 2], [ex + 6, ey - 2], [ex + rx + 1, ey + 2]], 4.6), DL, 21.5);
        for (const [a, c] of [[[ex + 13, ey - 1], [ex + 15, ey - 6]], [[ex + 17, ey + 1], [ex + 21, ey - 3]], [[ex + 19, ey + 2], [ex + 25, ey + 0.5]]]) b.flach(kopf, strich([a, c], 2), DL, 21.5);
        b.flach(kopf, strich([[ex - 12, ey + 7], [ex, ey + 8.5], [ex + 13, ey + 6]], 2), LH, 21.4);
      } else {
        const sk = b.teil(kopf, [[ex - rx, ey + 1], [ex - 6, ey + ry], [ex + 8, ey + ry - 0.5], [ex + rx, ey - 1], [ex + 6, ey - ry + 0.5], [ex - 8, ey - ry + 1.5]], { farbe: F.auge, L: 21, glatt: 1, kontur: 0.4, konturFarbe: DL });
        const bx = ex + G.blick, ir = G.iris;
        b.clip(sk, ellipse(bx, ey - 0.5, ir, ir), 0x8fa594);                                              // grau-grüne Iris, Blick zur Seite
        if (G.form === 'gross') b.clip(sk, ellipse(bx, ey - 0.5 - ir * 0.4, ir * 0.9, ir * 0.55), 0x6f8a78);   // dunklerer Irisrand oben
        b.clip(sk, ellipse(bx + 0.5, ey - 0.5, ir * 0.4375, ir * 0.4375), 0x141414);
        b.clip(sk, ellipse(bx - ir * 0.3125, ey + ir * 0.3125, ir * 0.25, ir * 0.25), 0xffffff);
        if (G.form === 'gross') b.clip(sk, ellipse(bx + ir * 0.35, ey - ir * 0.4, ir * 0.13, ir * 0.13), 0xffffff);
        b.clip(sk, [[ex - 30, ey + ry - 0.5], [ex + 30, ey + ry - 0.5], [ex + 30, ey + ry + 40], [ex - 30, ey + ry + 40]], F.haut, { knochen: lid });
        b.flach(lid, strich([[ex - rx - 2, ey + 3], [ex - 6, ey + ry + 2.5], [ex + 8, ey + ry + 1], [ex + rx + 2, ey + ry - 3.5]], G.lid), DL, 21.5);   // dicker oberer Lidstrich
        b.flach(lid, strich([[ex - rx - 2, ey + 3], [ex - rx - 7, ey + 6]], 3), DL, 21.5);
        if (G.form === 'gross') b.flach(kopf, strich([[ex - rx + 3, ey - ry + 1], [ex, ey - ry - 0.5], [ex + rx - 3, ey - ry + 1]], 2.2), DL, 21.45);
        b.flach(kopf, strich([[ex - 14, ey + ry + 8], [ex, ey + ry + 9.5], [ex + 13, ey + ry + 6]], 2), LH, 21.4);   // Lidfalte
        b.flach(kopf, strich([[ex - 12, ey - ry - 2], [ex + 12, ey - ry - 1]], 2), SH2, 21.4);            // Unterlid
      }
      const br = b.knochen('braue_' + X, kopf, [s * 32, 1410]);
      const bm = (G.bi + G.bo) / 2, bv = s > 0 ? G.bL : 0;
      const brR = [[-60, 1416 + G.bo], [-36, 1412 + bm], [-14, 1403 + G.bi], [-13, 1403 + G.bi - G.bd], [-36, 1412 + bm - G.bd * 1.25], [-60, 1416 + G.bo - G.bd]].map(([u, v]) => [u, v + bv]);   // Brauen je Variante
      b.teil(br, s > 0 ? spiegel(brR) : brR, { farbe: 0x141214, L: 23, glatt: 1, kontur: 0 });
    }
    // Narbe: dünne senkrechte Linie von der Stirn über Braue und Auge bis auf die Wange
    b.flach(kopf, strich([[35, 1446], [33, 1420], [31, 1392], [29, 1366], [27, 1344]], 3), DL, 23.5);
    // Nase
    if (G.nase === 'v11') {
      b.flach(kopf, strich([[6, 1398], [12, 1372], [14, 1356]], 2), SH2, 22);
      b.flach(kopf, strich([[-10, 1353], [-3, 1348], [3, 1349], [10, 1354]], 2.8), 0x8a5a3e, 22.1);
      b.flach(kopf, strich([[-6, 1352], [-4, 1350]], 2), 0x6a4030, 22.1);
    } else if (G.nase === 'spitz' || G.nase === 'lang') {                                                   // spitze, längere Nase
      const nt = G.nase === 'lang' ? 1340 : 1346;
      b.flach(kopf, strich([[5, 1402], [11, 1374], [15, nt + 4], [10, nt - 2], [3, nt + 1]], 2.4), DL, 22);
      b.flach(kopf, strich([[-7, nt + 3], [-3, nt + 1]], 2), 0x6a4030, 22.1);
    } else if (G.nase === 'breit') {                                                                        // breite Nase mit Nasenflügeln
      b.flach(kopf, strich([[6, 1398], [12, 1372], [15, 1358]], 2.2), SH2, 22);
      b.flach(kopf, strich([[-15, 1358], [-12, 1350], [-4, 1347], [4, 1347], [12, 1350], [15, 1358]], 3), 0x8a5a3e, 22.1);
      for (const s of [-1, 1]) b.flach(kopf, strich([[s * 9, 1352], [s * 5, 1350]], 2.2), 0x6a4030, 22.1);
    } else if (G.nase === 'linie') {                                                                        // nur eine Linie
      b.flach(kopf, strich([[7, 1396], [12, 1362], [5, 1352], [-2, 1353]], 2.4), DL, 22);
    } else {                                                                                                // klein
      b.flach(kopf, strich([[8, 1372], [9, 1358], [3, 1354]], 2.2), SH2, 22);
      b.flach(kopf, strich([[-5, 1353], [0, 1350], [5, 1353]], 2.4), 0x8a5a3e, 22.1);
    }
    // Mund: ernst, gerade, Winkel leicht nach unten (eigener Knochen, damit „Schwert im Mund“ ihn ausblenden kann)
    const kiefer = K.kiefer;
    const mo = b.knochen('mund_offen', kiefer, [0, 1322]);
    b.flach(mo, ellipse(0, 1318, 15, 9), 0x5a2420, 22.2);
    const ml = b.knochen('mund_linie', kiefer, [0, 1321]);
    const MU = G.mund;
    if (MU === 'ernst' || MU === 'schmal' || MU === 'grimmig') {
      const w = MU === 'schmal' ? 17 : 22, d = MU === 'grimmig' ? 10 : 6;
      b.flach(ml, strich([[-w, 1321], [-8, 1322], [8, 1322], [w, 1321]], MU === 'schmal' ? 3.2 : 4), F.mund, 22.3);
      for (const s of [-1, 1]) b.flach(ml, strich([[s * w, 1321], [s * (w + 5), 1321 - d]], 3), F.mund, 22.3);
    } else if (MU === 'ruhig' || MU === 'laecheln') {
      const u = MU === 'laecheln' ? 5 : 1.5;
      b.flach(ml, strich([[-20, 1321 + u], [-8, 1319], [8, 1319], [20, 1321 + u]], 3.6), F.mund, 22.3);
    } else if (MU === 'schief') {                                                                           // schiefes Lächeln: ein Mundwinkel oben
      b.flach(ml, strich([[-22, 1317], [-8, 1320], [8, 1321], [20, 1325], [26, 1331]], 3.8), F.mund, 22.3);
      b.flach(ml, strich([[-22, 1317], [-26, 1313]], 2.6), F.mund, 22.3);
      b.flach(ml, strich([[24, 1335], [28, 1332]], 2), LH, 22.3);
    } else if (MU === 'grinsen' || MU === 'zaehne') {                                                       // Zähne sichtbar
      const gr = MU === 'grinsen';
      const zp = gr ? [[-24, 1326], [-10, 1320], [10, 1320], [24, 1326], [16, 1312], [0, 1309], [-16, 1312]] : [[-21, 1326], [21, 1326], [21, 1312], [-21, 1312]];
      const zr = b.teil(ml, zp, { farbe: 0xfafafa, L: 22.25, glatt: gr ? 1 : 0, kontur: 0.45, konturFarbe: DL });
      b.clip(zr, strich([[-24, 1319], [24, 1319]], 1.6), 0x9aa0a8);
      for (const xx of [-14, -5, 4, 13]) b.clip(zr, strich([[xx, 1326], [xx, 1312]], 1.2), 0xb0b4ba);
      if (gr) b.flach(ml, [[11, 1319.5], [17, 1319.5], [14, 1312]], 0xfafafa, 22.35);                         // Eckzahn
    }
    if (MU !== 'grinsen' && MU !== 'zaehne') b.flach(ml, strich([[-9, 1309], [9, 1309]], 2.4), 0xc99070, 22.3);
    // Option „Schwert im Mund“: Zähne beißen auf den Griff (Standard aus, fig.schwertImMund(true))
    const sm = b.knochen('schwert_mund', kiefer, [0, 1320]);
    b.teil(sm, kapsel([-330, 1320], [-128, 1320], 6, 5), { farbe: 0xd9dde2, L: 22.4, kontur: 0.6 });                     // Klinge
    const gm = b.teil(sm, kapsel([-122, 1320], [170, 1320], 12, 12), { farbe: F.same, L: 22.5, kontur: 0.8, schatten: [[-200, 1314], [200, 1314], [200, 1290], [-200, 1290]] });
    for (let xx = -110; xx < 165; xx += 22) { b.clip(gm, strich([[xx, 1333], [xx + 22, 1307]], 7), 0x1a1a20); b.clip(gm, strich([[xx, 1307], [xx + 22, 1333]], 7), 0x1a1a20); }
    b.teil(sm, ellipse(-124, 1320, 8, 30), { farbe: F.gold, L: 22.6, kontur: 0.7, schatten: ellipse(-120, 1316, 5, 26) });      // Tsuba
    const zo = b.teil(sm, [[-26, 1336], [26, 1336], [24, 1329], [-24, 1329]], { farbe: 0xfafafa, L: 22.7, glatt: 1, kontur: 0.5 }); // obere Zähne
    const zu = b.teil(sm, [[-24, 1311], [24, 1311], [22, 1305], [-22, 1305]], { farbe: 0xfafafa, L: 22.7, glatt: 1, kontur: 0.5 }); // untere Zähne
    for (const xx of [-12, 0, 12]) { b.clip(zo, strich([[xx, 1336], [xx, 1329]], 1.4), 0x9aa0a8); b.clip(zu, strich([[xx, 1311], [xx, 1305]], 1.4), 0x9aa0a8); }
    sm.visible = false;
    // Haare: helleres Mintgrün, Stacheln rundum nach außen und oben
    const ell = (a, f = 1) => [90 * f * Math.cos(a), 1408 + 102 * f * Math.sin(a)];
    const aussen = [];
    const N = G.n;
    let sh = 5; const rh = () => { sh = (sh * 9301 + 49297) % 233280; return sh / 233280; };
    for (let k = 0; k < N; k++) {
      const a0 = (8 + (164 * k) / N) * Math.PI / 180, a1 = (8 + (164 * (k + 1)) / N) * Math.PI / 180, am = (a0 + a1) / 2;
      const sn2 = Math.pow(Math.max(0, Math.sin(am)), 2), jit = G.wild ? 1 + G.wild * (rh() - 0.5) * 0.9 : 1;
      const len = G.len * (G.seite + (1 - G.seite) * sn2) * (14 + 16 * sn2 + (k % 2 ? 7 : 0)) * jit;   // v10: Spitzen ~35 % kürzer (len 0.65)
      aussen.push(ell(a0, 0.99));
      const tp = ell(am - Math.cos(am) * G.neig + (G.wild ? (rh() - 0.5) * 0.12 * G.wild : 0), 1 + len / 100);
      aussen.push([tp[0] + Math.cos(am) * 6, tp[1] + 1.5]);
    }
    aussen.push(ell((172 * Math.PI) / 180, 0.99));
    const ansatz = [[-89, 1420], [-80, 1444], [-56, 1448], [-30, 1450], [0, 1452], [30, 1450], [56, 1448], [80, 1444], [89, 1420]];   // über dem Ohr endend; mit Tolle in der Stirnmitte
    const hR = b.teil(kopf, [...aussen, ...ansatz], { farbe: F.haar, L: 25, glatt: 0, kante: 5, lichtSenk: 0, schatten: [[30, 1560], [130, 1560], [130, 1390], [40, 1390], [52, 1470]] });
    { const st = ansatz.filter(([u]) => Math.abs(u) <= 70); b.flach(kopf, [...st, ...st.slice().reverse().map(([u, v]) => [u, v - 11])], F.haut, 25.9); }
    for (let k = 0; k < 16; k++) {                                                                         // einzelne Haarlinien innen
      const a = (14 + k * 10 + rnd() * 5) * Math.PI / 180, f0 = 0.6 + rnd() * 0.12, f1 = f0 + 0.16 + rnd() * 0.1;
      b.clip(hR, strich([ell(a, f0), ell(a - Math.cos(a) * 0.08, (f0 + f1) / 2), ell(a - Math.cos(a) * 0.16, f1)], 2), F.haarDunkel);
    }
    for (const [a0, a1, f] of [[112, 148, 0.84], [98, 108, 0.82]]) {                                     // Glanz (Licht links oben)
      const pl = [];
      for (let t = 0; t <= 6; t++) pl.push(ell((a0 + (a1 - a0) * t / 6) * Math.PI / 180, f));
      b.clip(hR, strich(pl, 5), F.glanz);
    }
    // Stirnsträhnen: drei weiche, spitze Strähnen fallen in die Stirnmitte
    for (const [a, tx, ty, w, kb, r] of [[-17, -13, 1426, 8, 3, 1], [0, 3, 1412, 9, -1, 0], [17, 15, 1428, 8, -3, 2]].map(([a, tx, ty, w, kb, r]) => [a, tx, ty, w, kb, r])) {
      const my = (1450 + ty) / 2 + 2, mx = (a + tx) / 2 + kb;                                         // leicht gebogen
      const li = [[a - w, 1450], [mx - w * 0.5, my], [tx, ty]], re = [[a + w, 1450], [mx + w * 0.55, my], [tx, ty]];
      b.teil(kopf, [[a - w, 1474], [a + w, 1474], ...re, ...li.slice(0, 2).reverse()], { farbe: F.haar, L: 26.2, glatt: 1, kontur: 0, lichtSenk: 0 });
      b.flach(kopf, strich(li, r === 2 ? 1.6 : 2.4), r === 2 ? F.haarDunkel : DL, 26.3);           // außen dunkle Kontur, innen nur Haarlinie
      b.flach(kopf, strich(re, r === 1 ? 1.6 : 2.4), r === 1 ? F.haarDunkel : DL, 26.3);
      b.flach(kopf, strich([[a, 1454], [mx, my + 2], [tx + 0.5, ty + 8]], 1.5), F.haarDunkel, 26.25);
    }
    // Koteletten mit Strichlinien
    for (const s of [-1, 1]) {
      const kt = [[s * 70, 1446], [s * 81, 1446], [s * 80, 1380], [s * 77, 1352], [s * 72, 1392]];
      b.clip(gR, [[s * 66, 1450], [s * 90, 1450], [s * 90, 1350], [s * 78, 1348], [s * 68, 1390]], F.haar);
      for (let yy = 1436; yy > 1362; yy -= 8) b.clip(gR, strich([[s * 72, yy], [s * 84, yy - 2]], 1.5), F.haarDunkel);
      b.clip(gR, strich([[s * 76, 1446], [s * 76, 1384], [s * 81, 1352]], 1.8), F.haarDunkel);
    }
    mapAn = false;
    // Ohrringe: drei kleine Ringe durch das Ohrläppchen (Bild rechts), lange Gold-Pendel hängen direkt darunter, leicht gefächert
    for (const [xx, yy, ln, w] of [[84, 1366, 40, -0.12], [90.5, 1362, 48, 0], [97, 1366, 42, 0.12]].map(([a, b2, c, d]) => [a + 87 * (G.hx - 1), b2, c, d])) {
      const ry = yy - 5, by = [xx + Math.sin(w) * ln, ry - Math.cos(w) * ln];
      const pd = b.teil(kopf, kapsel([xx, ry - 2], by, 1.9, 2.8), { farbe: F.gold, L: 20.6, kontur: 0.3, konturFarbe: 0x2a1a08 });
      b.clip(pd, strich([[xx + 1.2, ry - 4], [by[0] + 1.4, by[1] + 2]], 1.4), 0xa87a1c);
      b.clip(pd, strich([[xx - 0.8, ry - 6], [xx - 0.8 + Math.sin(w) * 20, ry - 6 - Math.cos(w) * 20]], 1.1), 0xffffff);
      const ring = [];                                                                               // Ring durchs Läppchen
      for (let k = 0; k <= 20; k++) { const al = (k / 20) * 2 * Math.PI; ring.push([xx + 3.4 * Math.sin(al), yy - 2.2 + 3.8 * Math.cos(al)]); }
      b.flach(kopf, strich(ring, 1.8), 0x2a1a08, 20.65);
      b.flach(kopf, strich(ring, 1.1), F.gold, 20.66);
    }
    // Bartstoppeln am Hals
    for (let k = 0; k < 14; k++) {
      const xx = -34 + rnd() * 68, yy = 1250 + rnd() * 14;
      b.flach(hals, strich([[xx, yy], [xx + (xx > 0 ? 1 : -1), yy - 5]], 1.4), 0x9a7458, 12.32);
    }
  } else {
  mapAn = NEU;
  if (!Z) b.teil(kopf, [[-84, 1456], [-140, 1404], [-126, 1394], [-80, 1442]], { farbe: F.stirnband, L: 19.2, glatt: 1, schatten: [[-140, 1410], [-80, 1450], [-80, 1430], [-140, 1390]] });
  if (!Z) b.teil(kopf, [[-86, 1452], [-152, 1430], [-148, 1414], [-84, 1440]], { farbe: F.stirnband, L: 19.1, glatt: 1 });
  const gesicht = NEU
    ? [[-21, 1258], [21, 1258], [21, 1258], [48, 1288], [77, 1328], [77, 1328], [80, 1384], [77, 1432], [62, 1472], [0, 1488], [-62, 1472], [-77, 1432], [-80, 1384], [-77, 1328], [-77, 1328], [-48, 1288], [-21, 1258], [-21, 1258]]
    : Z
    ? [[-26, 1264], [26, 1264], [50, 1280], [66, 1306], [74, 1340], [78, 1384], [76, 1432], [62, 1472], [0, 1488], [-62, 1472], [-76, 1432], [-78, 1384], [-74, 1340], [-66, 1306], [-50, 1280]]
    : [[-24, 1266], [24, 1266], [56, 1290], [72, 1330], [78, 1380], [76, 1432], [62, 1472], [0, 1488], [-62, 1472], [-76, 1432], [-78, 1380], [-72, 1330], [-56, 1290]];
  const gR = b.teil(kopf, gesicht, { farbe: F.haut, L: 20, glatt: Z ? 1 : 2, rueck: [10, 0],
    schatten: [[44, 1500], [130, 1500], [130, 1250], [10, 1250], [42, 1290], [56, 1340], [60, 1420]] });
  b.clip(gR, ellipse(0, 1258, 70, 26), 0xcf9a72, { alpha: 0.5, order: 6.5 });                                              // Kinnschatten-Kante
  if (Z) {
    for (const s of [-1, 1]) {
      b.clip(gR, strich([[s * 54, 1362], [s * 60, 1350]], 2.2), LH, { alpha: 0.8 });                                // Wangenknochen
    }
    b.clip(gR, strich([[-9, 1284], [0, 1281], [9, 1284]], 2.2), LH);                                 // Kinn
    if (NEU) for (const s of [-1, 1]) b.clip(gR, strich([[s * 72, 1338], [s * 52, 1306], [s * 30, 1276]], 2.6), LH);   // Kieferlinie
  }
  // Augen
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', ex = s * 31, ey = 1390, rx = Z ? 16 : 15.5, ry = Z ? 7.5 : 9.5;
    const lid = b.knochen('lid_' + X, kopf, [ex, ey + ry]);
    lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * ry;
    if (AUGE_ZU && s > 0) {
      // linkes Auge dauerhaft zu: gebogene Lidlinie mit Lidfalte, keine Iris
      lid.userData.zu = true;
      b.flach(kopf, strich([[ex - rx - 2, ey + 2], [ex - 6, ey - 2.5], [ex + 6, ey - 2.5], [ex + rx + 3, ey + 1.5]], 4.4), F.linie, 21.5);
      b.flach(kopf, strich([[ex + rx + 3, ey + 1.5], [ex + rx + 7, ey - 2]], 3), F.linie, 21.5);
      b.flach(kopf, strich([[ex - 12, ey + 8], [ex, ey + 9.5], [ex + 13, ey + 7]], 2.2), LH, 21.4);
      b.flach(kopf, strich([[ex - 8, ey - 8], [ex + 8, ey - 8]], 2), 0xc58a64, 21.4);
    } else {
      const sk = b.teil(kopf, ellipse(ex, ey, rx, ry), { farbe: F.auge, L: 21, kontur: 0.45, konturFarbe: F.linie });
      const ir = Z ? 6.8 : 8;
      b.clip(sk, ellipse(ex - s * 1, ey - 1, ir, ir), F.iris);
      b.clip(sk, ellipse(ex - s * 1, ey - 1, ir / 2, ir / 2), F.pupille);
      b.clip(sk, ellipse(ex - s * 1 - 3, ey + 2, 2, 2), 0xffffff);
      // Lid: Hautfläche von der Lidkante nach oben; Kante liegt am Knochen. offen=1 → Kante oben (Rest), 0 → zu.
      b.clip(sk, [[ex - 30, ey + ry - 0.5], [ex + 30, ey + ry - 0.5], [ex + 30, ey + ry + 40], [ex - 30, ey + ry + 40]], F.haut, { knochen: lid });
      if (Z) {
        b.flach(lid, strich([[ex - s * (rx + 2), ey + ry - 3], [ex - s * 4, ey + ry + 1.5], [ex + s * (rx + 5), ey + ry + 0.5], [ex + s * (rx + 7), ey + ry - 3]], 4.8), F.linie, 21.5);
        b.flach(kopf, strich([[ex - s * 11, ey + ry + 7], [ex + s * 2, ey + ry + 9], [ex + s * 15, ey + ry + 6]], 2.2), LH, 21.4);   // Lidfalte
      } else {
        b.flach(lid, strich([[ex - s * (rx + 3), ey + ry - 2], [ex, ey + ry + 1.5], [ex + s * (rx + 4), ey + ry + 1]], 4.6), F.linie, 21.5);
      }
      b.flach(kopf, strich([[ex - 9, ey - ry - 3], [ex + 9, ey - ry - 3]], 2.4), 0xc58a64, 21.4);                            // Unterlid
    }
    const br = b.knochen('braue_' + X, kopf, [s * 32, 1410]);
    const brR = NEU ? [[-56, 1422], [-34, 1419], [-13, 1414], [-13, 1410], [-34, 1415], [-56, 1418]] : Z ? [[-62, 1430], [-38, 1428], [-12, 1416], [-10, 1405], [-36, 1415], [-60, 1419]] : [[-56, 1420], [-12, 1407], [-11, 1396], [-55, 1411]];
    b.teil(br, s > 0 ? spiegel(brR) : brR, { farbe: NEU ? 0x141214 : F.haar, L: 23, glatt: 1, kontur: NEU ? 0 : 0.35 });
  }
  if (AUGE_ZU) {
    // Narbe übers linke Auge (Bild rechts): senkrechter Schnitt von der Braue bis auf die Wange, mit Querstrichen
    const nl = [[34, 1436], [32, 1404], [31, 1380], [29, 1352]];
    b.flach(kopf, strich(nl, 9.5), C ? 0x1a0f0c : F.narbeDunkel, 23.5);
    b.flach(kopf, strich(nl, 6), F.narbe, 23.6);
    for (const yy of [1424, 1410, 1372, 1360]) b.flach(kopf, strich([[24, yy - 1.5], [40, yy + 1.5]], 2.4), C ? 0x1a0f0c : F.narbeDunkel, 23.7);
  }
  // Nase
  if (Z) {
    b.flach(kopf, strich([[7, 1400], [10, 1372], [8, 1362]], 2.8), 0xc0845f, 22);                  // Nasenrücken-Schatten
    b.flach(kopf, ellipse(5, 1350, 8, 2.6), 0xcf946c, 22.05);
    b.flach(kopf, strich([[-11, 1358], [-4, 1353], [0, 1355], [4, 1353], [11, 1358]], 3.2), 0x8a5a3e, 22.1);
  } else {
    b.flach(kopf, strich([[3, 1392], [7, 1362]], 3), 0xc0845f, 22);
    b.flach(kopf, strich([[-9, 1356], [0, 1351], [10, 1356]], 3.6), 0x8a5a3e, 22.1);
  }
  // Mund (am Kiefer): Linie + offene Form (Skalierung über mund())
  const kiefer = K.kiefer;
  const mo = b.knochen('mund_offen', kiefer, [0, 1322]);
  b.flach(mo, ellipse(0, 1318, 15, 9), 0x5a2420, 22.2);
  if (Z) {
    b.flach(kiefer, strich([[-21, 1322], [-8, 1323.5], [8, 1323.5], [21, 1321]], 4), F.mund, 22.3);
    b.flach(kiefer, strich([[-21, 1322], [-25, 1318]], 3), F.mund, 22.3);                          // Mundwinkel
    b.flach(kiefer, strich([[21, 1321], [25, 1317]], 3), F.mund, 22.3);
    b.flach(kiefer, strich([[-8, 1309], [8, 1309]], 2.6), 0xcd9670, 22.3);
  } else {
    b.flach(kiefer, strich([[-19, 1322], [0, 1323.5], [19, 1320]], 4), F.mund, 22.3);
    b.flach(kiefer, strich([[-7, 1310], [7, 1310]], 2.6), 0xcd9670, 22.3);
  }
  // Haare
  if (Z) {
    // kurzer, dichter Stoppelschnitt flach am Kopf, Haaransatz über der Stirn, Schläfen
    const aussen = [];
    const ell = (a, f = 1) => [90 * f * Math.cos(a), 1408 + 102 * f * Math.sin(a)];
    if (NEU) {                                                                                       // kurze spitze Stacheln, oben höher, an den Seiten kurz
      const N = 26;
      for (let k = 0; k < N; k++) {
        const a0 = (-6 + (192 * k) / N) * Math.PI / 180, a1 = (-6 + (192 * (k + 1)) / N) * Math.PI / 180, am = (a0 + a1) / 2;
        const len = 5 + 17 * Math.pow(Math.max(0, Math.sin(am)), 3) + (k % 3 === 1 ? 4 : 0);
        const lean = Math.cos(am) * 0.09;                                                            // leicht zur Seite
        aussen.push(ell(a0, 0.99));
        const tp = ell(am - lean, 1 + len / 100);
        aussen.push([tp[0] + Math.cos(am) * 3, tp[1]]);
      }
      aussen.push(ell((186 * Math.PI) / 180, 0.99));
    } else {
    const N = 64;
    for (let i = 0; i <= N; i++) {
      const a = (-6 + (192 * i) / N) * Math.PI / 180, f = i % 2 ? 1.022 : 1.0;
      aussen.push(ell(a, f));
    }
    }
    const ansatz = [[-80, 1394], [-77, 1418], [-72, 1434], [-58, 1440], [-44, 1447], [-32, 1441], [-20, 1450], [-8, 1443], [4, 1452], [16, 1444], [28, 1449], [42, 1441], [58, 1440], [72, 1434], [77, 1418], [80, 1394]];
    const hR = b.teil(kopf, [...aussen, ...ansatz], { farbe: F.haar, L: 25, glatt: NEU ? 0 : 1, kante: 5, lichtSenk: NEU ? 0 : 0.45,
      schatten: [[30, 1560], [130, 1560], [130, 1390], [40, 1390], [52, 1470]] });
    if (!NEU) b.clip(gR, [...ansatz.map(([u, v]) => [u, v - 7]), [90, 1520], [-90, 1520]], 0xc98f68, { alpha: 0.75 });   // Haarschatten auf der Stirn
    if (NEU) {                                                                                       // Haaransatz ohne Kontur: Stirnhaut geht direkt ins Haar über
      const st = ansatz.filter(([u]) => Math.abs(u) <= 70);
      b.flach(kopf, [...st, ...st.slice().reverse().map(([u, v]) => [u, v - 11])], F.haut, 25.9);
    }
    let sd = 7;
    const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let k = 0; k < 70; k++) {                                                                  // Stoppel-Striche
      const a = (8 + rnd() * 164) * Math.PI / 180, f = 0.5 + rnd() * 0.46;
      const p0 = [90 * f * Math.cos(a), 1408 + 102 * f * Math.sin(a)];
      b.clip(hR, strich([p0, [p0[0] + Math.cos(a) * 9, p0[1] + Math.sin(a) * 9]], 2.2), F.haarDunkel);
    }
    for (const [a0, a1, f] of [[112, 150, 0.86], [96, 108, 0.84], [130, 146, 0.7]]) {               // grüne Glanzlichter (Licht links oben)
      const pl = [];
      for (let t = 0; t <= 6; t++) { const a = (a0 + (a1 - a0) * t / 6) * Math.PI / 180; pl.push([90 * f * Math.cos(a), 1408 + 102 * f * Math.sin(a)]); }
      b.clip(hR, strich(pl, 5), F.glanz);
    }
    for (const [xx, yy] of [[-40, 1478], [-24, 1488], [-56, 1466]]) b.clip(hR, strich([[xx, yy], [xx - 3, yy + 9]], 2.6), F.glanz);
    mapAn = false;
    // Ohrringe: drei goldene Tropfen am linken Ohrläppchen (Bild rechts)
    const OR = NEU ? [[96, 1394, 26, 8.5], [97, 1374, 26, 8.5], [98, 1354, 26, 8.5]] : [[83, 1364, 17, 4.6], [88, 1369, 17, 4.6], [92, 1375, 17, 4.6]];
    for (const [xx, yy, len, r] of OR) {                                                             // neu: untereinander am Ohrrand, doppelt so groß
      const tp = b.teil(kopf, tropfen(xx, yy, len, r), { farbe: F.gold, L: 20.6, kontur: NEU ? 0.6 : 0.45, konturFarbe: NEU ? 0x2a1a08 : undefined });
      const f = r / 4.6;
      b.clip(tp, ellipse(xx + 2.4 * f, yy - len + r * 1.1, 1.8 * f, 3 * f), 0xa87a1c);
      b.clip(tp, ellipse(xx - 1.8 * f, yy - len + r * 1.3, 1.5 * f, 2 * f), 0xffffff, { alpha: 0.95 });
    }
  } else {
    const haar = [[-80, 1398], [-84, 1442], [-100, 1462], [-100, 1462], [-76, 1474], [-86, 1506], [-86, 1506], [-50, 1494], [-44, 1532], [-44, 1532],
      [-12, 1504], [6, 1542], [6, 1542], [26, 1504], [50, 1530], [50, 1530], [58, 1494], [90, 1504], [90, 1504], [80, 1474], [100, 1458], [100, 1458],
      [84, 1440], [80, 1398], [72, 1430], [0, 1446], [-72, 1430]];
    b.teil(kopf, haar, { farbe: F.haar, L: 25, glatt: 1, schatten: [[30, 1560], [130, 1560], [130, 1390], [40, 1390], [52, 1470]],
      glanz: [strich([[-50, 1488], [-24, 1498]], 6), strich([[-4, 1494], [14, 1500]], 5), strich([[34, 1488], [52, 1482]], 5)], glanzFarbe: 0x8fa3d6 });
    b.teil(kopf, [[-90, 1426], [0, 1434], [90, 1426], [92, 1460], [0, 1468], [-92, 1460]], { farbe: F.stirnband, L: 26, glatt: 1, schatten: [[50, 1480], [120, 1480], [120, 1410], [56, 1410]] });
    b.teil(kopf, ellipse(-92, 1446, 13, 15), { farbe: F.stirnband, L: 27, schatten: ellipse(-86, 1440, 8, 10) });
  }
  }

  b._mesh = mesh0; b.knochen = kn0;
  kopf.position.y -= KOPF_AB;

  // ---------- API ----------
  const fig = {
    wurzel: b.wurzel, knochen: K, bau: b, griffe: griffInfo, variante, karte, pose: KP.pose, KP,
    /** Lokale Drehung eines Knochens (rad, gegen den Uhrzeigersinn). */
    drehe(name, rad) { K[name].rotation.z = rad; return fig; },
    /** Lider: 1 = offen (Ruhe), 0 = zu. Ein dauerhaft geschlossenes Auge (Zoro links) bleibt zu. */
    lider(offen) {
      for (const X of ['L', 'R']) { const l = K['lid_' + X]; if (!l.userData.zu) l.position.y = l.userData.offenY - (1 - offen) * l.userData.hub; }
      return fig;
    },
    /** Mund: 0 = zu, 1 = ganz offen. */
    mund(o) { K.mund_offen.scale.y = Math.max(0.001, o); K.kiefer.position.y = K.kiefer.userData.rest[1] - K.kopf.userData.rest[1] - o * 6; return fig; },
    /** 2-Knochen-IK: Handgelenk von Arm X ('L'/'R') auf Punkt ziel [x,y] (Figurkoordinaten), Ellbogen nach außen. */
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
      const P = b.weltWinkel(K.brust);
      const R1 = t1 - a1r, R2 = t2 - a2r;
      K['oberarm_' + X].rotation.z = R1 - P;
      K['unterarm_' + X].rotation.z = R2 - R1;
      if (handWinkel !== null) K['hand_' + X].rotation.z = handWinkel - R2;
      return fig;
    },
    aktualisiere() { b.aktualisiere(); return fig; },
    faustForm(X, an = true) {                                                 // Hand als geschlossene Faust (Handrücken) statt Finger zeigen
      if (!faustTeile[X]) return fig;
      faustTeile[X].forEach((o) => { o.visible = an; });
      for (let i = 1; i <= 4; i++) K['finger_' + X + '_' + i + '_a'].visible = !an;
      K['daumen_' + X + '_a'].visible = !an;
      for (const o of K['hand_' + X].children) if (!o.isBone && !faustTeile[X].includes(o)) o.visible = !an;
      return fig;
    },
    /** Zoro neu: Schwert quer im Mund (Zähne beißen auf den Griff). */
    schwertImMund(an = true) { if (K.schwert_mund) { K.schwert_mund.visible = an; K.mund_linie.visible = !an; } return fig; },
  };
  fig.lider(Z ? G.offen ?? 0.7 : 0.74);
  fig.mund(0);
  return fig;
}

// Hand mit Handrücken, 4 Fingern à 3 Glieder und Daumen à 2 Glieder (alles Knochen).
// opt.detail: Knöchel, Sehnen, Gelenkfalten; opt.seite < 1: Hand seitlich (Handfläche zum Körper), Finger enger gestaffelt.
/** Faust von der Handrücken-Seite: Knöchelreihe, eingerollte Finger, Daumen an der Innenseite. Ruhe-Koordinaten wie hand(). */
export function faustHand(b, ha, s, W, opt = {}) {
  const inn = -s, haut = opt.haut ?? FARBEN.haut, LH = opt.LH ?? 0xbf8660, LG = b.stil.schwarz ? 0x6a3a26 : 0xb97c57;
  const w = (dx, dy) => [W[0] + dx, W[1] + dy];
  const sch = (dx) => [w(dx + 12, 12), w(dx + 70, 12), w(dx + 70, -110), w(dx + 12, -110)];
  // Daumen an der Innenseite, Spitze liegt vorn auf dem Mittelglied des Zeigefingers
  b.teil(ha, kapsel(w(inn * 30, -10), w(inn * 40, -46), 11.5, 10.5), { farbe: haut, L: 34.7, kontur: 0.8, schatten: sch(inn * 30) });
  b.teil(ha, kapsel(w(inn * 40, -46), w(inn * 33, -74), 10.5, 9), { farbe: haut, L: 34.75, kontur: 0.8, schatten: sch(inn * 36) });
  b.flach(ha, strich([w(inn * 40 - 6, -47), w(inn * 40, -49), w(inn * 40 + 6, -47)], 1.6), LG, 34.76);
  b.flach(ha, ellipse(...w(inn * 34, -69), 4.6, 5.4), 0xf3c9a6, 34.76);
  // Handrücken
  const rk = b.teil(ha, [w(-24, 4), w(24, 4), w(31, -26), w(31, -56), w(-31, -56), w(-31, -26)], { farbe: haut, L: 34.5, glatt: 2, kontur: 0.8, schatten: sch(10) });
  for (const fx of [-21, -7, 7, 21]) b.clip(rk, strich([w(fx * 0.35, -6), w(fx * 0.9, -46)], 1.6), 0xd49a72);   // Sehnen
  // eingerollte Finger: vier Glieder nebeneinander, Knöchel oben, Fingerfalten unten
  const fl = [[-22, 8.4], [-7.5, 8.9], [7.5, 8.9], [22, 8.2]];
  fl.forEach(([fx, r], i) => {
    const L = 34.6 + i * 0.01;
    b.teil(ha, kapsel(w(fx, -52), w(fx, -78 + Math.abs(fx) * 0.12), r, r * 0.96), { farbe: haut, L, kontur: 0.7, schatten: sch(fx) });
    b.flach(ha, strich([w(fx - r * 0.6, -55), w(fx, -51), w(fx + r * 0.6, -55)], 2), LH, L + 0.001);           // Knöchel
    b.flach(ha, strich([w(fx - r * 0.55, -70), w(fx, -72), w(fx + r * 0.55, -70)], 1.6), LG, L + 0.001);       // Fingerfalte
  });
}

export function hand(b, ha, X, s, W, opt = {}) {
  const F_ = { ...FARBEN, haut: opt.haut ?? FARBEN.haut }, inn = -s; // Innenseite (zum Körper) = Daumenseite
  const sx = opt.seite ?? 1, D = !!opt.detail;
  const w = (dx, dy) => [W[0] + dx, W[1] + dy];
  const LH = opt.LH ?? 0xbf8660, LG = b.stil.schwarz ? 0x6a3a26 : 0xb97c57;
  b.teil(ha, [w(-23 * sx, 4), w(23 * sx, 4), w(31 * sx, -28), w(30 * sx, -64), w(-30 * sx, -64), w(-31 * sx, -28)],
    { farbe: F_.haut, L: 34, glatt: 2, kontur: 0.8, schatten: [w(12 * sx, 10), w(60, 10), w(60, -90), w(16 * sx, -90)] });
  const finger = [[-20, 64, 8.6], [-6.5, 70, 8.9], [7, 66, 8.4], [19.5, 52, 7.4]]; // von innen nach außen (für s=-1 gespiegelt)
  if (D && sx === 1) finger.forEach(([fx0], i) => {                                                     // Knöchel + Sehnen auf dem Handrücken
    const x0 = -fx0 * inn * sx;
    b.flach(ha, strich([w(x0 - 5, -50), w(x0, -46), w(x0 + 5, -50)], 2), LH, 34.5);
    if (sx === 1) b.flach(ha, strich([w(x0 * 0.4, -8), w(x0 * 0.9, -40)], 1.6), 0xd49a72, 34.5);
  });
  const reihe = sx < 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];                                       // seitlich: Zeigefinger zuoberst
  reihe.forEach((i, rang) => {
    const [fx0, len, r] = finger[i];
    const x0 = -fx0 * inn * sx;
    const gl = [0.44, 0.31, 0.25].map((q) => q * len);
    let y = -60, eltern = ha, k = 0;
    for (const g of gl) {
      const name = `finger_${X}_${i + 1}_${'abc'[k]}`;
      const kn = b.knochen(name, eltern, w(x0, y));
      const rr = r * [1, 0.95, 0.9][k];
      const Lf = 35 + rang * 0.01 + k * 0.001;
      b.teil(kn, kapsel(w(x0, y), w(x0, y - g + (k === 2 ? rr * 0.6 : 0)), rr, rr * 0.94), { farbe: F_.haut, L: Lf, kontur: 0.6,
        schatten: [w(x0 + rr * 0.35, y + 12), w(x0 + 40, y + 12), w(x0 + 40, y - g - 12), w(x0 + rr * 0.35, y - g - 12)] });
      if (D && k > 0) b.flach(kn, strich([w(x0 - rr * 0.55, y - 1), w(x0, y - 3), w(x0 + rr * 0.55, y - 1)], 1.6), LG, Lf + 0.0003);   // Gelenkfalte
      if (k === 2) {                                                                          // Nagel am Fingerende
        if (D) b.flach(kn, ellipse(...w(x0, y - g + rr * 0.75), rr * 0.66, rr * 0.8), LG, Lf + 0.0004);
        b.flach(kn, ellipse(...w(x0, y - g + rr * 0.75), rr * 0.52, rr * 0.66), 0xf3c9a6, Lf + 0.0005);
      }
      eltern = kn; y -= g; k++;
    }
  });
  // Daumen (Innenseite)
  const dx0 = inn * 26 * sx;
  const d1 = b.knochen(`daumen_${X}_a`, ha, w(dx0, -16));
  const d2 = b.knochen(`daumen_${X}_b`, d1, w(dx0 + inn * 4, -46));
  b.teil(d1, kapsel(w(dx0, -16), w(dx0 + inn * 4, -46), 11, 10), { farbe: F_.haut, L: 36, kontur: 0.6, schatten: [w(dx0 + 4, 0), w(dx0 + 40, 0), w(dx0 + 40, -60), w(dx0 + 4, -60)] });
  b.teil(d2, kapsel(w(dx0 + inn * 4, -46), w(dx0 + inn * 5, -66), 10, 9), { farbe: F_.haut, L: 36.1, kontur: 0.6, schatten: [w(dx0 + 5, -30), w(dx0 + 40, -30), w(dx0 + 40, -90), w(dx0 + 5, -90)] });
  if (D) b.flach(d2, strich([w(dx0 + inn * 4 - 6, -47), w(dx0 + inn * 4, -49), w(dx0 + inn * 4 + 6, -47)], 1.6), LG, 36.15);
  if (D) b.flach(d2, ellipse(...w(dx0 + inn * 5, -63), 5.2, 6.4), LG, 36.16);
  b.flach(d2, ellipse(...w(dx0 + inn * 5, -63), 4, 5), 0xf3c9a6, 36.17);
  d1.rotation.z = inn * 0.3;
}

/** Ruhepose: rechter Arm hängt locker (leicht gebeugt), linke Hand greift den vorderen Schwertgriff. */
export function poseStehenGriff(fig) {
  const K = fig.knochen;
  const Z = fig.variante === 'zoro' || fig.variante === 'zoro_alt' || fig.variante === 'zoro_mantel';
  const pose = fig.pose ?? 'griff';
  const finger = (X, a, b2, c, da, db) => {                                       // Finger eines Arms (Vorzeichen je Seite wie in der Ruhepose)
    for (let i = 1; i <= 4; i++) { K[`finger_${X}_${i}_a`].rotation.z = typeof a === 'function' ? a(i) : a; K[`finger_${X}_${i}_b`].rotation.z = b2; K[`finger_${X}_${i}_c`].rotation.z = c; }
    K['daumen_' + X + '_a'].rotation.z = da; K['daumen_' + X + '_b'].rotation.z = db;
  };
  const sgn = (X) => (X === 'R' ? 1 : -1);
  const locker = (X) => {                                                          // Arm hängt locker, Finger leicht gekrümmt
    const g = sgn(X);
    fig.drehe('oberarm_' + X, -0.05 * g).drehe('unterarm_' + X, 0.09 * g).drehe('hand_' + X, (Z ? -0.16 : 0.05) * g);
    if (Z) finger(X, (i) => (0.1 + 0.03 * i) * g, 0.28 * g, 0.22 * g, 0.15 * g, 0.25 * g);
    else finger(X, 0.05 * g, 0.1 * g, 0.08 * g, 0, 0.1 * g);
  };
  const faust = (X) => finger(X, (i) => 0.04 * (i - 2.5), 2.6, 0.7, 0.55, 0.2);          // Faust (Krümmung auf beiden Seiten gleich, wie am Griff)
  const huefte = (X) => {                                                          // Faust in die Hüfte gestemmt, Ellbogen nach außen
    const g = -sgn(X), kar = fig.karte ?? ((n, p) => p);
    const ziel = kar('becken', [g * 200, 880]);
    fig.greife(X, ziel, g * 0.25);
    fig.faustForm(X, true);
    faust(X);
  };
  const griffL = () => {
    const g = fig.griffe[2], u = g.u;
    const griff = fig.karte ? fig.karte('schwerter', g.P(-78)) : g.P(-78);       // Griffpunkt auf dem Griff
    const dd = [u[1], -u[0]];                                                      // Handachse senkrecht zum Griff, zur Körpermitte (nach -x)
    const th = Math.atan2(dd[0], -dd[1]);
    const wrist = [griff[0] - 80 * dd[0], griff[1] - 80 * dd[1]];
    fig.greife('L', wrist, th);
    for (let i = 1; i <= 4; i++) {
      K[`finger_L_${i}_a`].rotation.z = 0.04 * (i - 2.5);
      K[`finger_L_${i}_b`].rotation.z = Z ? 2.75 : 2.5;                      // eingerollt hinter den Griff (Faust)
      K[`finger_L_${i}_c`].rotation.z = Z ? 0.55 : 1.2;
    }
    K.daumen_L_a.rotation.z = Z ? 0.55 : -0.38 - 0.3;                             // Zoro: Daumen liegt über dem Zeigefinger
    K.daumen_L_b.rotation.z = Z ? 0.2 : -0.25;
  };
  // rechter Arm
  if (pose === 'huefteR' || pose === 'huefteBeide') huefte('R');
  else { locker('R'); if (pose === 'haengenFaust' || pose === 'griffFaust') faust('R'); }
  // linker Arm
  if (pose === 'huefteBeide' || pose === 'huefteL') huefte('L');
  else if (pose === 'haengen' || pose === 'haengenFaust') { locker('L'); if (pose === 'haengenFaust') faust('L'); }
  else griffL();
  fig.aktualisiere();
  return fig;
}
