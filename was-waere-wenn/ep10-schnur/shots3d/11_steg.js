// Kapitel 11 - Steg. Zeltlager in der dritten Klasse: Mama bringt alles nach, nur sonntags nicht. Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 11), { Z, A } = H, B = require('./_teil_b')(T, H), { P, shape, line, ell, poly } = T;
  const RUHE = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] }, D8 = [6.42, 5.85, .05], MN = [7.3, 5.0, .05], DS = [6.5, 5.9, .05], MS = [7.2, 4.8, .05];
  const uhr = (k, h, m) => H.uhr(k, h, m, { welt: [5.14, -.8, 2.62], r: .33 });
  // Faden im Rueckblick: grau, auch wenn er kurz Paketschnur ist; solange er dick ist, sitzt am Gelenk ein glatter Ring, nie etwas Knotiges (vor 18)
  const fad = (k, d, m, dick) => { const v = typeof dick === 'number' ? dick : H.SN.wertAn(k, dick, 0); H.faden(k, d, m, { farbe: 'grau', dick: v, enden: [v > .3 ? 'band' : 'fluse', 'leer'] }); };
  // Ausgebrannter Sonnenreflex links auf dem See: nur dunkler machen ("darken"), bis er so aussieht wie das Wasser daneben. Vor den Figuren aufrufen
  const dunst = k => k.draw(c => { const p = k.p3(5.2, -.6, 0), s = p.ppm / 300, y1 = p.y - 26 * s, y0 = y1 - 420 * s, g = c.createLinearGradient(0, y0, 0, y1); for (const [u, f] of [[0, '#ffffff'], [.12, '#fbe6da'], [.35, '#e6d8cd'], [.6, '#c6cccb'], [1, '#a2bcc2']]) g.addColorStop(u, f); c.save(); c.globalCompositeOperation = 'darken'; c.fillStyle = g; const x1 = p.x - 330 * s, b = 24 * s; c.fillRect(-400, y0, x1 + 400, y1 - y0); for (let i = 0; i < 12; i++) { c.globalAlpha = 1 - (i + .5) / 12; c.fillRect(x1 + i * b, y0, b, y1 - y0); } c.restore(); });
  const gibt = { L: [.05, .3, 'grip', 0, 'front', undefined, .95], R: [.18, .93, 'relax'] };

  // Deckel der Zahnpasta: hellblau, geriffelt, etwas groesser als echt
  P.reg('e10b_deckel', c => { shape(c, poly([[-30, 0], [30, 0], [17, -46], [-17, -46]]), '#4fb4e0', { lw: 6, shW: 14 }); shape(c, ell(0, -46, 17, 5), '#6cc6ea', { lw: 5, sh: false }); for (const x of [-20, -7, 7, 20]) line(c, [[x * .9, -7], [x * .6, -37]], 4.5, '#2f7fa8'); });

  Z('1', 'SE.h_steg', k => {
    k.sfx('wind', .1, .15); uhr(k, 8, 50); const L = [[6.45, 4.6], [7.3, 4.0], [6.45, 3.1], [7.3, 2.5], [6.45, 1.5], [7.3, .8]];
    L.forEach(([x, y], i) => A(k, 'kl' + (i + 1), [[0, x, y - 1.2, .05], [Math.max(1, k.d), x, y, .05, 'lin']], 90, { legs: 'walk', arms: 'walk', phase: i * .3, extra: { rucksack: ['#e8693c', '#4d8fd8', '#ffc83e', '#b0563a', '#7a6ac0', '#3f9fb0'][i] } }));
    H.du(k, [[0, 8.72, -1.95, 0], [Math.max(1, k.d), 8.35, -1.35, 0, 'lin']], 90, { legs: 'walk', arms: 'walk', kopf: [[0, 0], ['1.See', 0], ['1.See+.6', 45]], emo: 'neutral' });
  }, { mood: 'ruhig' });

  const FARB = ['#ff8a5a', '#4db4ff', '#ffcf4a', '#e8453c'], kind = (k, n, w, b, o = {}) => A(k, n, w, b, { ...o, sp: { h: 1.24, build: 'kid', shoes: FARB[+n.slice(2) % 4], ...(o.sp || {}) } });
  const lagerUhr = k => H.uhr(k, 7, 0, { welt: [5.14, -.78, 2.62], r: .33 });
  Z('1.schon', 'SE.r_lager', k => {
    k.sfx('chirp', .3, .25); kind(k, 'kl4', [2.3, -6.6], 170); lagerUhr(k);
    A(k, 'jule8', [.15, -7.6], 195, { emo: 'happy' }); H.du(k, [-.75, -7.6], -20, { n: 'du8', emo: 'smile', tilt: [[0, 0], [.4, 0], [.8, 4]] });
  }, { trans: ['dissolve', .4] });
  H.bild('1.vierzehn', k => { for (let i = 0; i < 4; i++) k.sfx('click', .1 + i * .28, .25); H.voll(k, 'e10_karte', { art: 'bus', u: [[0, 0], [Math.max(.8, k.d - .4), 1, 'lin']], zug: 0 }); });

  Z('2', 'SE.r_lager', k => { lagerUhr(k); kopfRaus(k); }, { weg: .8, cam: [900, 520, 1.16] });
  Z('2.=Am', 'SE.r_steg', k => { dunst(k); uhr(k, 7, 0); A(k, 'mamau', [6.6, 5.2, .05], -90, { emo: 'deadpan', arms: RUHE, noblink: true }); H.du(k, [[0, 7.25, .1, .05], [Math.max(1, k.d), 7.2, 1.2, .05, 'lin']], 90, { n: 'du8', legs: 'walk', arms: 'walk' }); });
  Z('2.=In', 'SE.r_nah', k => { const m = A(k, 'mamau', MN, 160, { emo: 'proud', arms: [[0, RUHE], [.15, gibt]], hold: { L: H.halt('mamau', 'e10_zahnbuerste') } }), d = H.du(k, D8, -72, { n: 'du8', emo: [[0, 'tired'], [.6, 'neutral']], look: [0, -.4] }); fad(k, d, m, [[0, 0], ['2.Uniform', 1], ['2.Zahnbürste+.4', 1]]); });
  Z('3', 'SE.r_nah', k => { const m = A(k, 'mamau', [7.14, 5.16, .05], 160, { emo: 'proud', pitch: [[0, 0], [.08, 0], [.4, -1]], tilt: [[0, 0], [.08, 0], [.4, 17]], look: [-.1, -1], arms: RUHE, noblink: true }), d = H.du(k, D8, -72, { n: 'du8', emo: 'neutral', look: [.2, -.7], noblink: true, arms: { L: [.2, -.12, 'open', 0, 'front', undefined, .95], R: [.2, -.3, 'open', 0, 'front', undefined, .95] } }); fad(k, d, m, 1); }, { weg: .5, cam: [1010, 435, 1.45] });
  H.bild('3.Knopf', k => { k.sfx('plopp', k.at('3.zu'), .3); H.knopf(k, { wer: 'mama', finger: 'klein', loch2: 0, zu: [[0, .1], ['3.zu', 1]] }); });
  Z('3.zurück', 'SE.r_steg', k => { k.sfx('engine', .1, .18); dunst(k); uhr(k, 7, 5); const d = H.du(k, DS, -90, { n: 'du8', emo: 'smile', arms: { L: [.3, -.5, 'open', .6, 'front', undefined, .3], R: [.18, .93, 'relax'] } }); const m = A(k, 'mamau', [[0, 7.1, 3.4, .05], [Math.max(1, k.d), 7.05, 1.6, .05, 'lin']], -90, { legs: 'walk', arms: 'walk', emo: 'neutral', extra: { knopf: 'zu' } }); fad(k, d, m, .3); }, { weg: [.3, .6, 'lin'] });

  Z('4', 'SE.r_steg', k => { k.sfx('chirp', .15, .25); dunst(k); uhr(k, 7, 0); const d = H.du(k, [6.45, 2.5, .05], -35, { n: 'du8', emo: 'neutral', look: [0, -.5], arms: RUHE }), m = A(k, 'mamau', [7.45, 2.4, .05], 200, { emo: 'proud', pitch: -.6, arms: [[0, RUHE], ['4.bringt', gibt]], hold: { L: H.halt('mamau', 'e10_zahnpasta', { zu: 0 }) } }); fad(k, d, m, [[0, 1], ['4.bringt', 1], ['4.bringt+.4', 0]]); }, { mood: 'gemuetlich', weg: .9, cam: [1010, 520, 1.2] });
  Z('5', 'SE.r_nah', k => { k.sfx('click', k.at('5.Deckel'), .2); const m = A(k, 'mamau', MN, 160, { emo: 'proud', noblink: true, extra: { knopf: 'zu' }, arms: { L: [.05, .22, 'grip', 0, 'front', undefined, .95], R: [.18, .93, 'relax'] }, hold: { L: H.halt('mamau', 'e10b_deckel', { s: 1.15, x: -16, y: 2 }) } }), d = H.du(k, D8, -72, { n: 'du8', emo: 'deadpan', look: [0, .3], noblink: true }); fad(k, d, m, [[0, 1], [.5, 1], [.9, 0]]); }, { weg: .5, cam: [980, 500, 1.35] });

  Z('6', 'SE.r_lager', k => { lagerUhr(k); A(k, 'jule8', [.15, -7.6], 200, { emo: 'curious', extra: { schaum: 1 }, hold: { R: H.halt('jule8', 'e10_zahnbuerste') }, arms: { R: [.35, .05, 'grip', 0, 'front', undefined, .6], L: [.18, .93, 'relax'] } }); H.du(k, [-.75, -7.6], -40, { n: 'du8', emo: 'neutral', extra: { schaum: 1 } }); }, { weg: .5 });
  Z('7', 'SE.r_lager', k => { lagerUhr(k); A(k, 'jule8', [.15, -7.6], 190, { emo: 'neutral', extra: { schaum: 1 } }); H.du(k, [-.75, -7.6], -35, { n: 'du8', emo: 'neutral', extra: { schaum: 1 }, hold: { L: H.halt('du8', 'e10_zahnbuerste') }, arms: { L: [.35, .1, 'grip', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] } }); }, { mood: 'ruhig', weg: .7, cam: [850, 520, 1.2] });
  Z('7.Sonntag', 'SE.r_steg', k => { dunst(k); uhr(k, 7, 0); }, { weg: [0, .5, 'lin'] });
  Z('7.frei', 'SE.r_steg', k => { dunst(k); uhr(k, 7, 5); k.sfx('splash', .5, .1); }, { weg: .9, cam: [1000, 500, 1.18] });

  // Nur der Kopf liegt draussen im Gras, der Rest steckt im Schlafsack im Zelt
  function kopfRaus(k) { const X = -1.16, Y = -5.75, p = k.p3(X, Y, 0), m = p.ppm / 400; k.draw(c => { c.save(); c.translate(p.x - 26 * m, p.y - 4 * m); c.scale(m, m); shape(c, T.smooth([[-215, 0], [-220, -90], [-160, -165], [-40, -190], [90, -170], [150, -90], [150, 0]]), '#7a6ac0', { lw: 9, shW: 40 }); for (const x of [-140, -60, 20, 95]) line(c, [[x - 12, -150], [x - 20, -8]], 5, 'rgba(50,40,110,.35)'); c.restore(); });
    B.oben(k, p.y + 3, () => H.fenster(k, 'du8', [X, Y, .02], -58, { schnuere: false, emo: [[0, 'sleep'], [.45, 'sleep'], [.75, 'tired'], [1.35, 'curious']], look: [[0, 0, 0], [1.2, 0, 0], [1.6, .8, -.2]], tilt: [[0, -9], [1.2, -9], [1.7, 3]] }));
    k.draw(c => { for (let i = 0; i < 9; i++) { const x = p.x + (-150 + i * 38) * m, h = (18 + (i * 37 % 5) * 7) * m; line(c, [[x, p.y + 8 * m], [x + (i % 2 ? 7 : -6) * m, p.y - h]], 7 * m, ['#7fa862', '#8fb56d', '#6f9a58'][i % 3]); } }); }
};
