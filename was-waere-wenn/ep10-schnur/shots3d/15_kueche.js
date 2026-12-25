// Kapitel 15 kueche: das leiseste Kapitel. Kamera steht fast immer, kein Zupp, keine Schnur ausser dem Faden (die vier liegen unter dem Tisch).
module.exports = (S, T) => {
  const { P, shape, rr, line, poly, hand, shade } = T;
  const H = require('./_h')(S, T, 15), { Z } = H;
  const NUR = { schnuere: { nur: ['faden'] } }, UNTEN = { schnuere: Object.fromEntries(['runden', 'pferd', 'leine', 'jule'].map((n, i) => [n, { nach: [-4, 1.0 + i * .12, .015], ueber: [[1.3, .75 + i * .06, .015], [.2, .95 + i * .1, .015]], enden: ['knoten', 'leer'], verliert: undefined }])) }, TISCH = .748;
  const HAENDE = { L: [-.1, .62, 'relax', 0, 'front', undefined, .72], R: [-.1, .62, 'relax', 0, 'front', undefined, .72] };
  const DU = (k, o = {}) => H.sitz(k, 'du12', H.PL.KN.DU, { arms: HAENDE, noblink: true, ...NUR, ...o });
  const MAMA = (k, o = {}) => H.sitz(k, 'mama10', H.PL.KN.MAMA, { arms: HAENDE, noblink: true, ...o, extra: { aermel: 1, ...(o.extra || {}) } });
  const tassen = (k, u = 1, hin) => { const t = (w, f, x) => k.prop('e10_tasse', { welt: w, f, dampf: 1, s: .95, schatten: .5, hoch: hin ? k.kf([[x - .3, .2], [x, 0, 'in']]) : 0 }); t([1.75, .62, TISCH], '#8fd0c4', hin ? .55 : 0); if (u) t([2.2, .66, TISCH], '#ffe1b0', hin ? 1.05 : 0); };

  const kocher = (k, o) => k.prop('e10_kocher', { welt: [.7, 2.08, .925], s: .72, schatten: .5, ...o });
  Z('1', 'KN.tot', k => { DU(k, { ...UNTEN, look: [.4, .2] }); H.mama(k, [2.45, .98, 0], 215, { extra: { aermel: 1 }, arms: [[0, { L: [.12, .52, 'grip', 0, 'front', undefined, .8], R: [-.06, .52, 'grip', 0, 'front', undefined, .8] }], [.55, { L: [.12, .52, 'grip', 0, 'front', undefined, .8], R: [-.06, .52, 'grip', 0, 'front', undefined, .8] }], [1.0, { L: [-.05, .6, 'relax', 0, 'front', undefined, .7], R: [-.05, .6, 'relax', 0, 'front', undefined, .7] }]], pitch: .3 }); tassen(k); kocher(k, {}); k.sfx('click', .1, .18); k.sfx('click', .5, .18); }, { mood: 'ruhig' });
  Z('1.Mama', 'e7_kueche/e10c_ueber/a', k => { H.schulter(k, 'du12', -1, NUR); MAMA(k, { emo: 'neutral' }); tassen(k); });

  Z('2', 'KN.du', k => { DU(k, { emo: 'neutral', kopf: [[0, 0], [.6, -6]], look: [.5, -.05] }); tassen(k, 0); }, { weg: .5 });
  Z('2.Versprochen', 'e7_kueche/e10c_ueber/a', k => { H.schulter(k, 'du12', -1, NUR); MAMA(k, { emo: [[0, 'neutral'], [.5, 'smile']], pitch: [[.25, 0], [.6, .28], [1.0, 0]] }); tassen(k); }, { weg: .5, cam: [1000, 500, 1.1] });

  Z('3', 'KN.du', k => { DU(k, { emo: 'neutral', look: [[0, .5, 0], [.3, .5, 0], [.7, .3, 1]], pitch: [[.25, 0], [.7, .7]] }); tassen(k, 0); }, { weg: .5, mood: 'pause' });
  // ein einziges Bild ueber die Zeilen 3 und 4: nur Dampf und eine ganz langsame Fahrt an die leeren Gelenke
  H.bild('3.Handgelenke', k => { H.handgelenke(k, { n: 2, decke: 1, tasse: 1 }); H.voll(k, 'e10c_rand', {}); }, { cam: [[0, 960, 540, 1.001], [6, 960, 640, 1.2, 'lin']] });

  Z('5', 'e7_kueche/e10c_ueber/a', k => { H.schulter(k, 'du12', -1, NUR); MAMA(k, { emo: [[0, 'neutral'], ['5.bisschen', 'smile']], kopf: [[0, 0], [.4, 6]], tilt: [[.2, 0], [.9, 4]] }); tassen(k); }, { weg: .5, cam: [1000, 500, 1.1] });
  const HOCH = { L: [-.1, .5, 'relax', 0, 'front', undefined, .74], R: [-.1, .5, 'relax', 0, 'front', undefined, .74] }, WEG = { ...H.PL.KN.MAMA, welt: [2.97, .7, 0] };
  const MAMAT = (k, o = {}) => H.sitz(k, 'mama10', WEG, { arms: HOCH, noblink: true, ...o, extra: { aermel: 1, ...(o.extra || {}) } });
  Z('6', 'KN.tisch', k => { DU(k, { arms: HOCH }); MAMAT(k); tassen(k); });
  Z('6.Wasserkocher', 'e7_kueche/e10c_kocher/a', k => { const x = k.at('6.klickt'); kocher(k, { an: k.t < x ? 1 : 0, druck: 0, ruettelt: k.t < x ? 1 : 0, dampf: k.kf([[0, 1.3], [x, 1.3], [x + .5, .7]]) }); k.sfx('bubbles', .05, .22); k.sfx('click', x, .3); });
  Z('6.und', 'KN.tot', k => { DU(k, { ...UNTEN, look: [-.2, 0] }); MAMA(k, { look: [.2, 0] }); tassen(k); kocher(k, { an: 0, dampf: k.kf([[0, 1], [.7, .6], [1.6, .12]]) }); }, { weg: .5, cam: [800, 540, 1.1] });
  // Der gestickte Aermel (rechtes Gelenk) geht Falte fuer Falte herunter, bis ueber die Hand. x = Vorderkante, n = Falten, die noch umgeschlagen sind
  // Mamas gestickter Rand, in allen Bildern gleich
  P.reg('e10c_rand', c => { shape(c, rr(196, 306, 268, 66, 14), '#f0c9c0', { lw: 11, shW: 14 }); for (let q = 0; q < 8; q++) { c.beginPath(); c.arc(222 + q * 31, 339, 10, 0, 5); c.lineWidth = 6; c.strokeStyle = '#fffaf0'; c.stroke(); } });
  P.reg('e10c_aermel', (c, o) => { const x = o.kante, n = o.n, F = '#c2334d', h = 146; c.scale(-1, 1); c.translate(-90, -50);
    shape(c, poly([[-1300, -h * 1.7], [x - 40, -h - 6], [x - 40, h + 6], [-1300, h * 1.7]]), F, { lw: 13, shW: 70 }); line(c, [[-900, -88], [x - 90, -66]], 16, 'rgba(255,255,255,.22)');
    const v = 1; /* der gestickte Rand bleibt bis zuletzt sichtbar */ for (let i = Math.ceil(n); i >= 0; i--) { const u = Math.max(0, Math.min(1, n - i + 1)); if (i && u < .05) continue; const w = i ? 62 * u : 62, X = x - 30 - i * 50 * (i ? u : 1); shape(c, rr(X - w / 2, -h - 10 - i * 9, w, 2 * h + 20 + i * 18, 24), i ? (i % 2 ? '#d9566c' : F) : '#8f1f38', { lw: 12, shW: 16 });
      if (!i && v > .05) shape(c, rr(X + w / 2 - w * v, -h - 10, w * v, 2 * h + 20, 24), '#f0c9c0', { lw: 12, shW: 16 }); if (!i && v > .6) for (let q = 0; q < 7; q++) { c.beginPath(); c.arc(X, -h + 22 + q * 41, 11, 0, 5); c.lineWidth = 7; c.strokeStyle = '#fffaf0'; c.stroke(); } } });
  Z('7', 'e7_kueche/e10c_ueber/a', k => { H.schulter(k, 'du12', -1, NUR); MAMA(k, { emo: 'neutral', look: [[0, -.3, .1], [.35, -.35, .9]], pitch: [[.1, 0], [.45, .4]], arms: { L: [.3, .12, 'relax', 0, 'front', undefined, .72], R: [-.3, .16, 'grip', 0, 'front', undefined, .62] } }); tassen(k); }, { weg: .5, cam: [1040, 500, 1.18] });
  H.bild('7.Ärmel', k => { H.handgelenk(k, { wer: 'mama', seite: 'rechts', ort: 'kueche', schnuere: [] }); const r = k.at('7.runter'), u = k.at('7.über'), g = k.at('7.Handgelenk');
    const x = k.kf([[0, -150], [r, -150], [r + .3, -50], [u, -50], [u + .3, 55], [g, 55], [g + .4, 190]]), n = k.kf([[0, 3], [r, 3], [r + .3, 2], [u, 2], [u + .3, 1], [g, 1], [g + .4, 0]]); H.voll(k, 'e10c_aermel', { kante: x, n }); }, { cam: [[0, 960, 540, 1.02], [3, 960, 540, 1.07]] });
  Z('8', 'KN.du', k => { DU(k, { emo: 'neutral', look: [[0, .5, .1], [.25, .5, .1], [.6, .4, 1]], pitch: [[.2, 0], [.6, .7]] }); tassen(k, 0); }, { weg: .5 });
  Z('8+1.0', 'KN.tot', k => { DU(k, { ...UNTEN, }); MAMA(k, { extra: { aermel: .13 } }); tassen(k); kocher(k, {}); }, { weg: [0, .25, 'lin'] });
};
