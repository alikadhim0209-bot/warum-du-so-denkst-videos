// abschnitt_I.js – I Drei Schalen (Sätze 109–114)
import { kurz, liest, T, S, hand, fasse, amKopf, aufrecht, erstelleSabo, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleRuffy19, erstelleVater, erstelleAceZeitung, erstelleTrinkschale, sabo_orte, berg, grab, dressrosa, weich, knieSitz, ohneBlessuren, figur, ruhe, gefuehl, fertig, kopfPunkt, setzeEbene } from './besetzung.js';
import { umarmung, V } from './abschnitt_G.js';

const drei = (W) => [[erstelleSaboKind, 62], [erstelleAceKind, 29], [erstelleRuffyKindBerg, 63]].map(([e, eb]) => ohneBlessuren(W.f(e, 0.55, eb)));
export const szenen = [
  kurz({ id: 'I01', von: 109, bis: 112, stark: ['Grab', 'spät', 'bleibst', 'Namen', 'Haus', 'Schale'], ein: { art: 'vordergrund', sorte: 'wolke' } }, (W) => {
    const g = W.ort(grab, { teil: 'grab', ace: true, schalen: 2, schale3: T(110, 'bleibst', 0.2), massstab: 0.42 }), A = g.anker, S3 = A.schale_3, SX = S3[0] + 150, SY = A.vor_grab[1] - 6, zi = W.ort(sabo_orte, { teil: 'zimmer' }), wald = W.ort(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), ST = wald.anker.stumpf_oben;
    const sabo = W.f(erstelleSabo, 0.42, 60), vater = W.f(erstelleVater, 0.5, 60), kind = drei(W), sch = [66, 30, 67].map((e) => W.d(erstelleTrinkschale, 0.16, e)), Xi = ['L', 'R', 'R'];
    const knie = () => { knieSitz(sabo, 1, { hoch: 0.8 }); sabo.bodenY = SY - 36; };
    return [
      { t: T(109), n: 'kommt', o: g, f: [S(sabo, 0, SY, 'traurig', [A.hut[0], A.hut[1]], { geh: [SX + 380, SX + 20, 0, 2.4] })], k: { x: (A.grab[0] + SX) / 2 + 60, y: SY + 470, zoom: 1.05, fahrt: [-40, 0] }, tu() { sabo.zustand.traenen = 0; } },
      { t: T(110), n: 'hut', o: g, f: [], k: { x: A.hut[0] + 10, y: A.hut[1] - 60, zoom: 2.4, fahrt: [0, 20] } },
      { t: T(110, 'und', -0.05), n: 'schale', o: g, f: [S(sabo, SX, SY, 'laecheln_traenen', S3)], k: { x: (A.grab[0] + SX) / 2, y: SY + 400, zoom: 1.35 }, tu(t) { knie(); const tA = T(110, 'bleibst', 0.2); fasse(sabo, 'R', [S3[0] + 22, S3[1] + 34], 1 - weich(t, tA + 0.05, tA + 0.5), 'locker'); sabo.zustand.traenen = 0.4; } },
      { t: T(111), n: 'vater', o: zi, f: [S(vater, 540, 400, 'ernst')], k: { p: vater, g: 0.15 }, tu(t, I) { vater.zustand.stock = 1; hand(vater, 'L', 0.75, -0.7, weich(I.s, 0.4, 0.9), 'offen'); } },
      { t: T(111, 'und', 0), n: 'haus', o: zi, f: [S(kind[0], 540, 300, 'traurig', [540, 500])], k: { x: 540, y: 1150, zoom: 0.82, fahrt: [0, 60] }, tu() { kind[0].zustand.hut = 0; } },
      { t: T(112), n: 'brueder', o: wald, z: sch, f: kind.map((f, i) => S(f, ST[0] + [-250, 0, 250][i], [390, 430, 390][i], 'lachen')), k: { a: 0.52 }, tu(t, I) { const k = weich(I.s, 0.9, 1.4); kind.forEach((f, i) => { const X = Xi[i], s = X === 'L' ? 1 : -1; if (k < 1) hand(f, X, 0.55 * s, -1.0, 1); if (k > 0) fasse(f, X, [ST[0] + [-64, 0, 64][i], 770 + [0, 30, 0][i] + 4 * Math.sin(t * 3)], k); aufrecht(f, X, sch[i]); }); } },
    ].map((e) => { const f = e.tu; e.tu = (t, I) => { setzeEbene(kind[1], 29); f?.(t, I); }; return e; });
  }),
  kurz({ id: 'I02', von: 113, bis: 114, stark: ['Familie', 'Namen', 'Herz', 'wiederfindet', 'Morgen', 'Zeitung'], ein: { art: 'iris' } }, (W) => {
    const wald = W.ort(berg, { teil: 'lichtung', zeit: 'abend', leute: false }), gang = W.ort(dressrosa, { teil: 'gang' }), zelt = W.ort(sabo_orte, { teil: 'zelt', tisch: true }), g = W.ort(grab, { teil: 'grab', ace: true, schalen: 3, massstab: 0.42 }), A = g.anker, S3 = A.schale_3 ?? [A.grab[0] + 120, A.vor_grab[1]], SX = S3[0] + 150, SY = A.vor_grab[1] - 6;
    const kind = drei(W), sabo = W.f(erstelleSabo, V, 68), sG = W.f(erstelleSabo, 0.42, 60), ruffy = W.f(erstelleRuffy19, V, 66), z = W.d(erstelleAceZeitung, 0.42, 70, { punkt: 'mitte' }), um = umarmung(W, ruffy, sabo);
    const erin = W.bild(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }, (i, ort) => { const s = ort.anker.stumpf, L = [[erstelleAceKind, 0, 30, 56], [erstelleSaboKind, -330, -6, 60], [erstelleRuffyKindBerg, 330, -6, 61]].map(([e, dx, dy, eb], n) => ohneBlessuren(figur(i, e, { x: s[0] + dx, y: s[1] + dy, massstab: 0.5, ebene: eb, name: 'k' + n }))); return { kam: [s[0], s[1] + 330, 0.86], mal(t) { L.forEach((f, n) => { ruhe(f, t, { seed: 5 + n }); gefuehl(f, 'lachen'); fertig(f); }); } }; });
    return [
      { t: T(113), n: 'drei', o: wald, f: [S(kind[1], 0, 330, 'grinsen', null, { geh: [330, 560] }), S(kind[0], 0, 380, 'lachen', null, { geh: [110, 340] }), S(kind[2], 0, 370, 'lachen', null, { geh: [560, 790] })], k: { x: 480, y: 800, zoom: 1.1, fahrt: [100, 0] } },
      { t: T(113, 'sondern', -0.05), n: 'findet', o: gang, f: [S(ruffy, 470, 400, 'lachen'), S(sabo, 700, 400, 'laecheln_traenen')], k: { x: 640, y: 1090, zoom: 1.6, fahrt: [0, 30] }, hug: 1, tu(t) { um.pose(t, 1, 700, 400); } },
      { t: T(114), n: 'morgen', o: zelt, f: [S(sabo, 540, 400, 'neutral')], z: [z], k: { p: sabo, g: 0.13, tief: 1.2 }, tu(t) { liest(sabo, z, t); } },
      { t: T(114, 'an', 1.0), n: 'schluss', o: g, f: [S(sG, SX, SY, 'laecheln_traenen', [A.hut[0], A.hut[1]])], k: { x: (A.grab[0] + SX) / 2, y: SY + 560, zoom: 1.25, fahrt: [0, 20] }, utFrei: true, tu() { knieSitz(sG, 1, { hoch: 0.8 }); sG.bodenY = SY - 36; }, nach(t, I) { erin.zeichne(t, weich(I.s, 0.0, 0.45), [540, 1430], kopfPunkt(sG)); } },
    ].map((e) => { const n = e.nach; e.nach = (t, I) => { um.nach(!!e.hug); n?.(t, I); }; return e; });
  }),
];
void amKopf;
