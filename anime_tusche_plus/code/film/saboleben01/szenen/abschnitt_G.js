// abschnitt_G.js – G Lucy (Sätze 81–93)
import * as Q from './besetzung.js';
import { kurz, helmFall, feuerAce, erstelleAce, flammen, lucyHelm, anKopf, bartAnKinn, T, S, hand, fasse, amKopf, erstelleSabo, erstelleRuffy19, erstelleFeuerfrucht, dressrosa, weich, rede, flamme, falscherBart, hintergrundLeute, traenenTropfen, weinen, haltFuesse, kippe, geist, gleiche, greifen, punktWelt, kopfPunkt, masse, fertig, jubeln } from './besetzung.js';

export const V = 0.46;
/** Publikum auf dem untersten Rang der Arena */
export const ranken = (b, seed = 20) => { const z = hintergrundLeute(b, Array.from({ length: 9 }, (_, i) => ({ name: ['dorf_a', 'dorf_b', 'koch_b', 'koch_a'][i % 4], x0: -560 + i * 190, y: 830, massstab: 0.3, ebene: 29, steht: true, pose: 'jubeln', seed: seed + i }))); return (t, an) => { z.zeichne(t); z.leute.forEach((l, i) => { l.fig.wurzel.visible = !!an; if (an) l.fig.wurzel.position.y = 830 + 22 * Math.abs(Math.sin(t * 6.5 + i * 1.3)); }); }; };
/** Umarmung Ruffy (links) und Sabo (rechts) wie in M03 des Ruffy-Films. SX = Fuß von Sabo, BO = Boden */
export function umarmung(W, ruffy, sabo) {
  const b = W.b, gR = geist(b, erstelleRuffy19, { teile: 'kopf', ebene: 70, x: 0, y: 0, massstab: V, name: 'rk' }), gS = geist(b, erstelleSabo, { teile: 'arme', ebene: 72, x: 0, y: 0, massstab: V, name: 'sa' });
  return { pose(t, hug, SX, BO) {
    const zuck = Math.sin(t * 11) * (0.5 + 0.5 * Math.sin(t * 2.3)) * hug, Mr = masse(ruffy), Kr = ruffy.knochen;
    haltFuesse(ruffy, () => { Kr.becken.position.y -= (80 + 8 * zuck) * Mr.f * hug; Kr.bauch.rotation.z -= 0.1 * hug; Kr.brust.rotation.z -= 0.12 * hug; }); kippe(ruffy, -0.07 * hug, [0, 0]);
    greifen(ruffy, 'L', [SX + 78, BO + 590 + 4 * zuck], hug, { hand: 'faust' }); greifen(ruffy, 'R', [SX - 40, BO + 470], hug, { hand: 'faust' }); ruffy.zustand.arm.L = ruffy.zustand.arm.R = 'vor';
    const rk = kopfPunkt(ruffy), sc = ruffy.wurzel.scale.x, schu = punktWelt(ruffy, 'oberarm_L');
    greifen(sabo, 'R', [schu[0] - 6, schu[1] - 24], hug, { hand: 'offen' }); greifen(sabo, 'L', [SX - 5, BO + 535 + 4 * Math.sin(t * 2.6)], hug, { hand: 'offen' }); void rk; void sc; sabo.zustand.arm.L = sabo.zustand.arm.R = 'vor';
  }, nach(an) { gleiche(gR, ruffy, an); if (gR.wurzel.visible) fertig(gR); gleiche(gS, sabo, an); if (gS.wurzel.visible) fertig(gS); } };
}
export const szenen = [
  kurz({ id: 'G01', von: 81, bis: 83, stark: ['Feuer', 'Frucht', 'Turnier', 'Dressrosa', 'Fremder'], ein: { art: 'wirbel', farbe: 0xff8a22 } }, (W, b) => {
    const ar = W.ort(dressrosa, { teil: 'arena' }), st = W.ort(dressrosa, { teil: 'stadt' }), P = ar.anker.podest, FX = P[0], FY = P[1] + 70, fr = W.d(erstelleFeuerfrucht, 0.5, 62, { punkt: 'mitte' }), ace = feuerAce(W, erstelleAce, flammen, 0.62, 58), sabo = W.f(erstelleSabo, 0.5, 62), rang = ranken(b);
    const frucht = (t) => { fr.halter.position.set(FX, FY + 8 * Math.sin(t * 3), 0); fr.halter.rotation.z = 0.06 * Math.sin(t * 2); };
    return [
      { t: T(81), n: 'flamme', o: ar, z: [...ace.z, fr], f: [S(ace.fig, FX, FY - 40, 'lachen')], k: { x: FX, y: FY + 330, zoom: 1.0, fahrt: [0, -60] }, utFrei: true, tu(t, I) { frucht(t); ace.gross(1 - 0.93 * weich(I.s, 1.2, 2.25)); }, nach(t, I) { ace.zeichne(t, 1 - weich(I.s, 2.1, 2.45)); } },
      { t: T(81, 'wieder', -0.1), n: 'frucht', o: ar, z: [fr], f: [], k: { x: FX, y: FY - 80, zoom: 2.6, fahrt: [0, 14] }, tu: frucht },
      { t: T(82), n: 'stadt', o: st, f: [], k: { x: 540, y: 1100, zoom: 0.86, fahrt: [70, 0] } },
      { t: T(82, 'gewinnt', -0.1), n: 'arena', o: ar, rang: 1, z: [fr], f: [], k: { x: 440, y: 1000, zoom: 0.8, fahrt: [0, -60] }, tu: frucht },
      { t: T(83), n: 'sucht', o: st, f: [S(sabo, 0, 420, 'ernst', null, { geh: [330, 640], wind: 0.8 })], k: { x: 520, y: 880, zoom: 1.08, fahrt: [60, 0] } },
      { t: T(83, 'schwörst', -0.1), n: 'schwur', o: st, f: [S(sabo, 540, 420, 'ernst', null, { wind: 0.8 })], k: { p: sabo, g: 0.2 }, tu(t, I) { hand(sabo, 'L', 0.6, -0.8, weich(I.s, 0.1, 0.45)); } },
    ].map((e) => { const f = e.tu; e.tu = (t, I) => { rang(t, e.rang); f?.(t, I); }; return e; });
  }),
  kurz({ id: 'G02', von: 84, bis: 88, stark: ['Kolosseum', 'Helm', 'Bart', 'Lucy', 'sofort', 'Bruder'], ein: { art: 'schub', richtung: 'links' } }, (W, b) => {
    const ar = W.ort(dressrosa, { teil: 'arena' }), gang = W.ort(dressrosa, { teil: 'gang' }), lucy = W.f(erstelleRuffy19, V, 62), sabo = W.f(erstelleSabo, V, 64), helm = lucyHelm(W, 71), bart = falscherBart(b, 70), rang = ranken(b, 40); W.dinge.push(bart);
    const nach = () => { anKopf(helm, lucy); bartAnKinn(bart, lucy); }, z = [helm, bart];
    return [
      { t: T(84), n: 'kampf', o: ar, rang: 1, z, f: [S(lucy, 540, 400, 'grinsen')], k: { x: 540, y: 900, zoom: 0.95, fahrt: [0, -30] }, nach, tu(t, I) { jubeln(lucy, t, weich(I.s, 0.2, 0.6)); } },
      { t: T(84, 'mit', -0.1), n: 'helm', o: ar, rang: 1, z, f: [S(lucy, 540, 400, 'grinsen')], k: { p: lucy, g: 0.2 }, nach, tu(t, I) { hand(lucy, 'R', -0.18, -0.62, weich(I.s, 1.2, 1.6), 'offen'); } },
      { t: T(85), n: 'lucy', o: ar, rang: 1, z, f: [S(lucy, 540, 400, 'grinsen')], k: { a: 0.6 }, nach, tu(t, I) { hand(lucy, 'L', 0.62, 0.45, weich(I.s, 0.1, 0.4)); } },
      { t: T(86), n: 'erkennt', o: gang, f: [S(sabo, 640, 400, 'schreck', [200, 1000])], k: { p: sabo, g: 0.2 }, tu(t, I) { sabo.zustand.pupille = 1 - 0.3 * weich(I.s, 0.1, 0.4); sabo.zustand.mundAuf = 0.15; } },
      { t: T(87), n: 'vor', o: gang, z, f: [S(lucy, 330, 400, 'neutral', sabo), S(sabo, 0, 400, 'ernst', lucy, { geh: [1120, 760, 0, 1.1] })], k: { x: 560, y: 830, zoom: 1.12 }, nach },
      { t: T(87, 'sagst', -0.1), n: 'sagt', o: gang, z, f: [S(lucy, 330, 400, 'neutral', sabo), S(sabo, 760, 400, 'ernst', lucy)], k: { p: sabo, g: 0.17, dx: -60 }, nach, tu(t, I) { sabo.zustand.mundAuf = 0.12 + 0.22 * Math.max(0, Math.sin(t * 13)) * (1 - weich(I.s, 1.9, 2.2)); hand(sabo, 'R', -0.95, -1.35, weich(I.s, 0.8, 1.2), 'offen'); } },
      { t: T(88), n: 'niemals', o: gang, z, f: [S(lucy, 330, 400, 'wut', sabo), S(sabo, 760, 400, 'neutral', lucy)], k: { p: lucy, g: 0.18, dx: 50 }, nach, tu(t, I) { rede(lucy, t, 88, { staerke: 1.4 }); hand(lucy, 'L', 0.75, -0.75, weich(I.s, 0.0, 0.3)); } },
    ].map((e) => { const f = e.tu; e.tu = (t, I) => { rang(t, e.rang); f?.(t, I); }; return e; });
  }),
  kurz({ id: 'G03', von: 89, bis: 93, stark: ['wer', 'zittern', 'Sabo', 'tot', 'Hals', 'lebst'], ein: { art: 'vordergrund', sorte: 'mantel' } }, (W, b) => {
    const gang = W.ort(dressrosa, { teil: 'gang' }), ruffy = W.f(erstelleRuffy19, V, 66), sabo = W.f(erstelleSabo, V, 68), helm = lucyHelm(W, 71), bart = falscherBart(b, 70), um = umarmung(W, ruffy, sabo), tr = traenenTropfen(b, ruffy, { n: 8, ebene: 73 }); W.dinge.push(bart);
    const BO = 400, SX = 700, z = [helm, bart], tH = T(92, 'Hals', -0.35), an = () => { anKopf(helm, ruffy); };
    return [
      { t: T(89), n: 'sabo', o: gang, f: [S(sabo, SX, BO, 'laecheln_traenen', [380, 1000])], k: { p: sabo, g: 0.2 }, tu(t, I) { sabo.zustand.traenen = 0.3; hand(sabo, 'R', -0.52, 0.62, weich(I.s, 0.2, 0.6) * (1 - weich(I.s, 1.5, 1.9))); } },
      { t: T(90), n: 'starrt', o: gang, z, f: [S(ruffy, 330, BO, 'schreck', sabo)], k: { p: ruffy, g: 0.18 }, nach(t, I) { an(); bartAnKinn(bart, ruffy, I.s - 0.75); } },
      { t: T(90, 'seine', -0.1), n: 'zittert', o: gang, z: [helm], f: [S(ruffy, 330, BO, 'traurig', sabo)], k: { p: ruffy, g: 0.25, tief: 0.2 }, tu(t, I) { ruffy.zustand.mundAuf = 0.14 + 0.1 * Math.sin(t * 31); ruffy.zustand.traenen = weich(I.s, 0.6, 1.5); }, nach: an },
      { t: T(91), n: 'name', o: gang, z: [helm], f: [S(ruffy, 330, BO, 'traurig', sabo), S(sabo, SX, BO, 'laecheln_traenen', ruffy)], k: { a: 0.6 }, tu(t) { rede(ruffy, t, 91); ruffy.zustand.traenen = 1; }, nach: an },
      { t: T(91, 'Du', -0.1), n: 'tot', o: gang, z: [helm], f: [S(ruffy, 330, BO, 'traurig', sabo)], k: { p: ruffy, g: 0.2 }, tu(t) { weinen(ruffy, t, 0.8); rede(ruffy, t, 91, { staerke: 1.3 }); }, tr: 1, nach(t, I) { helmFall(helm, ruffy, I.s - 0.85); } },
      { t: T(92), n: 'springt', o: gang, f: [S(ruffy, 0, BO, 'traurig', null, { renn: [300, 470, 0, 0.75] }), S(sabo, SX, BO, 'laecheln_traenen', ruffy)], k: { auf: [sabo], a: 0.6, x: 590 }, hug: (t) => weich(t, tH, tH + 0.45) },
      { t: T(92, 'heult', -0.1), n: 'heult', o: gang, f: [S(ruffy, 470, BO, 'traurig'), S(sabo, SX, BO, 'laecheln_traenen')], k: { x: 640, y: 1130, zoom: 1.75 }, hug: () => 1, tr: 1 },
      { t: T(93), n: 'danke', o: gang, f: [S(ruffy, 470, BO, 'traurig'), S(sabo, SX, BO, 'laecheln_traenen')], k: { x: 680, y: 1160, zoom: 1.95 }, hug: () => 1, tu(t) { rede(sabo, t, 93); }, tr: 0.6 },
    ].map((e) => { const f = e.tu, n = e.nach; e.tu = (t, I) => { if (e.hug) { const h = e.hug(t); if (h > 0.02) { weinen(ruffy, t, 1); um.pose(t, h, SX, BO); } } f?.(t, I); }; e.nach = (t, I) => { um.nach(!!e.hug && e.hug(t) > 0.3); tr.zeichne(t, e.tr ?? 0); n?.(t, I); }; return e; });
  }),
];
void Q; void fasse; void amKopf;
