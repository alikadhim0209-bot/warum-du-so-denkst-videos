// Kapitel 14 maentel: Lampenlicht im Kindergarten, blaues Dunkel in der Garderobe. Um sieben geht Rot ab, um acht faellt es auf.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 14), { Z } = H, { P, shape, line, smooth, rr } = T;
  P.reg('e10c_hose', c => { shape(c, smooth([[-52, -12], [0, -24], [52, -12], [60, 96], [66, 210], [34, 218], [14, 120], [4, 110], [-10, 200], [-44, 206], [-60, 90]]), '#a3a0ad', { lw: 9, shW: 26 }); for (const [x, y] of [[-34, 40], [26, 60], [40, 130], [-36, 130]]) line(c, [[x - 10, y - 6], [x - 3, y + 8], [x + 3, y - 5], [x + 11, y + 7]], 5, 'rgba(70,64,90,.55)'); });

  P.reg('e10c_kratzbein', (c, o) => { const h = o.h || 0, w = (o.w || 0) * 16, K = [-96 * h, -78 + 10 * h], F = [-30 - 96 * h + w, -20 - 170 * h + w * .5]; c.translate(0, 0); c.globalAlpha *= Math.min(1, h * 6); const q = smooth([[34, -176], [26, -120], [K[0] + 6, K[1] + 32], [F[0] - 16, F[1] + 8], [F[0] + 30, F[1] - 18], [K[0] + 34, K[1] - 34], [-30, -176]]); shape(c, q, '#a3a0ad', { lw: 9, shW: 14 }); c.save(); c.translate(...F); c.rotate(-.5 * h); shape(c, smooth([[-62, 14], [-58, -18], [-18, -30], [28, -30], [34, 14]]), '#ffffff', { lw: 9, shW: 12 }); c.restore(); }); // Hinterbein, das am Bauch kratzt
  P.reg('e10c_maske', c => { c.fillStyle = T.col('#5f5a6e'); c.beginPath(); c.ellipse(20, 20, 128, 128, 0, 0, 7); c.fill(); P.draw(c, 'e10_pferdemaske', { dreh: 38 }); }); // derselbe Pferdekopf wie auf dem Kopf, leer
  P.reg('e10c_handy', c => { shape(c, rr(-25, -58, 50, 92, 9), '#33344e', { lw: 6, sh: false }); c.fillStyle = '#bfe6f5'; c.fillRect(-18, -49, 36, 70); });

  // ---------- Treppenhaus, Donnerstag frueh ----------
  const TIPP = { L: [.02, .5, 'relax', 0, 'front', undefined, .5], R: [-.05, .4, 'grip', 0, 'front', undefined, .85] };
  const morgen = (k, o = {}, m = {}) => { const ma = H.mama(k, H.PL.TH.MAMA.welt, 180, { emo: 'neutral', pitch: -.35, arms: 'down', extra: { knopf: 'offen' }, ...m }); const d = H.du(k, H.PL.TH.DU.welt, 0, { arms: TIPP, hold: { R: H.halt('du12', 'e10c_handy') }, look: [.1, .9], pitch: .4, emo: 'deadpan', ...o }); return [d, ma]; };
  Z('1', 'TH.t_ober', k => { const [d] = morgen(k, { hold: {}, arms: [[0, { ...TIPP, L: [.1, .8, 'relax', 0, 'front', undefined, .4] }], ['1.hoch', { ...TIPP, L: [-.1, .1, 'grip', 0, 'front', undefined, .95] }]] }); H.duSchnuere(k, d); H.an(k, d, 'R', 'e10c_handy', { s: 1.25, dy: -14, tiefe: 0 }); }, { mood: 'gemuetlich' });
  H.bild('1.Du', k => { H.knopf(k, { wer: 'mama', finger: 'du', handy: 1, faden: 1, zu: [[.15, 0], [.75, 1]] }); k.sfx('plopp', .7, .35); });
  Z('1.Handy', 'TH.t_oberr', k => { const [d] = morgen(k, { emo: 'deadpan', blick: -20, hold: {}, look: [.25, .85], arms: { R: [.14, .02 + .012 * Math.sin(k.t * 9), 'grip', 0, 'front', undefined, .55], L: [.14, .85, 'relax', 0, 'front', undefined, .3] } }, { extra: { knopf: 'zu' }, look: [0, .1] }); { const g = d.gel && d.gel.R; if (g) for (const i of ['x', 'hx', 'ex']) g[i] -= .13 * d.ppm; /* Knoten sitzen am Aermel neben dem Display */ } H.duSchnuere(k, d); H.an(k, d, 'R', 'e10c_handy', { s: 1.3, dx: -3, dy: -14 }); k.sfx('click', .35, .22); k.sfx('click', .8, .18); }, { weg: .5 });
  Z('1.Finger', 'TH.t_knopf', k => { morgen(k, {}, { extra: { knopf: 'zu' }, pitch: .3, look: [-.4, .75], emo: 'neutral', noblink: true }); }, { weg: .5, cam: [1010, 510, 1.16] });

  // ---------- Kindergarten, Probe ----------
  const ORT = [-.42, 1.1], ORTK = [.1, 1.1];
  // Farbige Schnuere laufen immer bis ueber den Bildrand (nie ausblenden, kein Knick). pts = Bodenpunkte, sx/sy = Abstand je Schnur
  const spur = (pts, sx = .03, sy = .11) => ({ schnuere: Object.fromEntries(['runden', 'pferd', 'leine', 'sechs', 'jule'].map((n, i) => { const P = pts.map(([x, y], j) => [x + i * sx * (j < pts.length - 1 ? 1 : 0), y + i * sy * (j ? 1 : .45), .01]); return [n, { nach: P[P.length - 1], ueber: P.slice(0, -1), rund: .55, hang: .3, enden: ['knoten', 'leer'] }]; })) });
  const weg = (x, y) => spur([[x + .4, y - .22], [x + 1.2, y - .1], [x + 3.2, y + .05]]), WEG = weg(-.15, .6), HINTER = { schnuere: spur([[-.35, 1.3], [1.0, 1.35], [3.6, 1.4]]).schnuere };
  const vorn = d => { if (d.gel) d.gel.R.eb = 'vorn'; return d; };
  const uhr = (k, h, m) => H.uhr(k, h, m, { welt: [.1, 2.68, 1.93], tiefe: -.12, r: .35, blick: -90, schatten: 0 });
  const VORAN = { L: [.05, .78, 'relax', 0, 'front', undefined, .62], R: [.05, .7, 'relax', 0, 'front', undefined, .85] }; // Gelenk vor dem Tuch, nicht darauf
  const probe = (k, o = {}) => H.pferd(k, ORT, 180, { gang: 0, vorn: 'du12k', hinten: 'jule12h', ...o, vO: { ...(o.gang ? {} : { arms: VORAN, ...HINTER }), ...(o.vO || {}) } });
  Z('2', 'KI.k1', k => { uhr(k, 18, 0); H.pferd(k, ORTK, 232, { gang: 0, vorn: 'du12k', hinten: 'jule12h', vO: { arms: VORAN, ...HINTER, kopf: [[0, 0], [.5, 0], [1.2, 38]] }, hO: { legs: [[0, 'stand'], [1.3, 'oneleg'], [1.8, 'stand']] } }); }, { mood: 'froehlich' });
  Z('2.Im', 'KI.sto7', k => { uhr(k, 18, 0); const u = k.kf([[.3, 0], [.55, 1], [1.35, 1], [1.6, 0]]); probe(k, { hO: { legs: [[0, 'stand'], [.3, 'high'], [1.35, 'stand']], }, vO: { kopf: [[.4, 0], [.9, 30]], emo: [[0, 'neutral'], [.8, 'deadpan']] } }); if (u > .02) k.prop('e10c_kratzbein', { welt: [.1, .84, 0], h: u, w: Math.sin(k.t * 26) * (u > .9 ? 1 : 0), schatten: 0, tiefe: -.2 }); k.sfx('squeak', .4, .25); k.sfx('squeak', .9, .2); }, { weg: .5 });
  Z('2.vorne', 'KI.sto4', k => { uhr(k, 18, 0); H.du(k, [-.1, .62, 0], -40, { n: 'du12k', emo: 'smug', look: [.2, 0], ...WEG }); });
  Z('2.hinten', 'KI.sto7', k => { uhr(k, 18, 0); probe(k, { raus: 1, hO: { emo: 'deadpan', blick: 215 } }); }, { weg: .5, cam: [1080, 520, 1.15] });
  Z('3', 'KI.sto4', k => { uhr(k, 18, 0); H.A(k, 'jule12h', [-.05, .62, 0], -35, { emo: 'deadpan', look: [.1, 0], arms: [[0, 'down'], ['3.immer', { L: [.3, .55, 'open', 0, 'front', undefined, .5], R: [.12, .9, 'relax'] }]] }); });
  H.bild('3.Krippenspiel', k => { H.voll(k, 'e10_foto', { was: 'krippe', kipp: [[0, -.02], [2, .02]] }); k.sfx('shutter', .02, .3); });
  H.bild('3.Klassenfoto', k => { H.voll(k, 'e10_foto', { was: 'klasse', kipp: [[0, .02], [2, -.01]] }); k.sfx('shutter', .02, .3); });
  const RECHTS12 = spur([[-.42, .5], [-.25, -.3], [.0, -1.3]], .13, 0);
  Z('4', 'KI.sto7', k => { uhr(k, 18, 0); H.A(k, 'jule12h', [.85, 1.2, 0], 195, { emo: [[0, 'deadpan'], ['4.vorne', 'surprised']], extra: { stoff: 0 } }); const d = vorn(H.du(k, [-.72, 1.0, 0], -48, { n: 'du12k', extra: { pferdekopf: 0 }, kopf: 30, emo: [[0, 'happy'], ['4.Versprochen', 'determined']], arms: [[0, { L: [.3, .62, 'grip', 0, 'front', undefined, .4], R: [.16, .88, 'relax', 0, 'front', undefined, .3] }], ['4.vorne', { L: [.3, .62, 'grip', 0, 'front', undefined, .4], R: [-.3, .3, 'open', 0, 'front', undefined, .8] }]], ...RECHTS12 })); H.an(k, d, 'L', 'e10c_maske', { s: .52, dx: -30, dy: 30, gross: .7 }); }, { weg: .5 });
  H.bild('4.Versprochen+.25', k => { H.handgelenk(k, { seite: 'links', ort: 'kita' }); H.zupp(k, '4$'); });
  Z('5', 'KI.sto7', k => { uhr(k, 18, 0); H.A(k, 'jule12h', [.62, 1.1, 0], [[.3, 195], [1.1, 240]], { extra: { pferd: 'vorn', pferdekopf: 'auf', stoff: 0 }, arms: [[0, 'hips'], [.6, 'hips']], dy: [[.35, 0], [.5, -26], [.65, 0], [.8, -16], [.95, 0]] }); vorn(H.du(k, [-.85, 1.0, 0], -40, { n: 'du12k', extra: { pferdekopf: 0 }, kopf: 25, arms: { L: [.14, .9, 'relax'], R: [.2, .8, 'relax', 0, 'front', undefined, .35] }, ...RECHTS12, emo: [[0, 'neutral'], ['5.Kopf', 'smile']] })); k.sfx('plopp', .05, .3); }, { weg: .5 });
  H.bild('6', k => { const u0 = k.at('6.zieht'), u = Math.max(0, Math.min(1, (k.t - u0) / .45)), g = u * u * (3 - 2 * u); // Rot schwenkt weich von lose nach straff rechts
    const S = H.buch(14, null, k).filter(q => q.hand === 'links').map((q, i, L) => { if (q.name !== 'sechs') return q; const w = H.SN.stufe([7, 30, 66, 290], q.dick), X = -6 - L.slice(0, i).length * 56 - w / 2, z = g > .95 ? Math.sin(k.t * 88) * 3 : 0, A = [[X, 60], [X - 10, 190], [X - 100, 330], [X - 198, 760]], B = [[X, 40], [X + 60, 170 + z], [400, 330 + z], [1200, 488]], P4 = A.map((a, j) => [a[0] + (B[j][0] - a[0]) * g, a[1] + (B[j][1] - a[1]) * g]); return { ...q, zug: 0, pfad: Array.from({ length: 27 }, (_, j) => { const t = j / 26, v = 1 - t; return [0, 1].map(e => v * v * v * P4[0][e] + 3 * v * v * t * P4[1][e] + 3 * v * t * t * P4[2][e] + t * t * t * P4[3][e]); }) }; });
    H.handgelenk(k, { seite: 'links', ort: 'kita', uhr: [18, 10], nah: 1.12, zittern: 1, schnuere: S }); k.sfx('creak', '6.zieht', .3); });
  Z('7', 'KI.k1', k => { uhr(k, 18, 10); H.A(k, 'jule12h', [1.5, 1.15, 0], 200, { extra: { pferd: 'vorn', pferdekopf: 'auf', stoff: 0 } }); H.du(k, [-.2, .5, 0], -60, { n: 'du12k', extra: { pferdekopf: 0 }, emo: [[0, 'smile'], [.9, 'neutral']], look: [.4, .8], pitch: .35, arms: { L: [.12, .9, 'relax'], R: [.5, .62, 'palm', 0, 'front', undefined, .5] }, schnuere: { ...WEG.schnuere, sechs: { nach: 'rechts', zug: 1 } } }); }, { cam: [960, 520, 1.12] });
  const SIEBEN = '#e4c4b4', ACHT = '#cfb2b4'; // draussen wird es Abend
  Z('8', 'KI.sto7', k => { uhr(k, 19, 0); probe(k, { gang: 1, vorn: 'jule12k', hinten: 'du12s', hO: { schnuere: { ...spur([[.55, 1.2], [1.4, 1.3], [3.6, 1.4]]).schnuere, sechs: { nach: 'rechts', zug: 1 } } } }); }, { tint: SIEBEN });
  const GAMAMA = (k, o = {}) => (k.prop('e10_hocker', { welt: [-.02, 2.24, 0], s: .95 }), H.sitz(k, 'mama10', H.PL.GA.HOCKER, { emo: 'neutral', blick: -60, ...o }));
  Z('8.Flutsch', 'GA.a_mama', k => { GAMAMA(k, { emo: 'neutral', look: [-.3, .3], talk: .12 + .4 * Math.abs(Math.sin(k.t * 8)), dy: 45 }); H.flutsch(k, '8.Flutsch'); }, { weg: .5 });
  const LEER = { L: [.14, .9, 'relax'], R: [-.2, .3, 'open', 0, 'front', undefined, .8] };
  Z('8.Einfach', 'KI.sto7', k => { uhr(k, 19, 0); H.A(k, 'jule12k', [-.98, 1.15, 0], 185, {}); H.du(k, [.74, 1.0, 0], -95, { n: 'du12s', emo: 'neutral', look: [.5, .55], pitch: .25, noblink: true, arms: LEER, ...weg(.74, 1.0) }); }, { weg: .5, cam: [1040, 520, 1.1], tint: SIEBEN });
  const B0 = H.mass('du12s').B, LANG = { ...(H.mass('du12s').sp.dims || {}), arm: B0.arm.map(v => v * 3.1) }; // Faust ueber den grossen Kopf
  Z('9', 'KI.k1', k => { uhr(k, 19, 0); H.A(k, 'jule12k', [1.42, 1.2, 0], 200); H.du(k, [-.2, .5, 0], -70, { n: 'du12s', emo: 'joy', noblink: true, ...WEG, arms: { L: [.1, .26, 'relax'], R: [k.kf([[0, .1], [.25, .36, 'out']]), k.kf([[0, -.15], [.25, -1, 'out']]), 'fist', 0, 'mid', undefined, .05] }, sp: { dims: LANG }, dy: [[0, 0], [.18, -22], [.36, 0]] }); }, { cam: [1000, 530, 1.05], tint: SIEBEN });

  H.bild('10', k => { H.uhr(k, 20, 0, { rahmen: 'kueche' }); k.sfx('tick', .3, .3); k.sfx('tick', .9, .25); }, { mood: 'pause' });
  Z('10.welche', 'KI.sto4', k => { uhr(k, 20, 0); H.du(k, [-.1, .6, 0], -40, { n: 'du12s', ...WEG, emo: [[0, 'happy'], [.95, 'worried']], look: [[0, .2, 0], [.8, .2, 0], [1.1, -.2, .3]], noblink: true }); }, { weg: .5, tint: ACHT });

  // ---------- Garderobe, dunkel ----------
  const FALL = { schnuere: Object.fromEntries(['runden', 'pferd', 'leine', 'sechs', 'jule'].map((n, i) => [n, { nach: [.04 - i * .07, -.3, .01], hang: .3, enden: ['knoten', 'leer'] }])) }, RAUS = spur([[1.32, -.55], [2.0, -.72], [3.6, -.95]]), AM = { L: [.12, .9, 'relax'], R: [-.05, .45, 'fist', 0, 'front', undefined, .7] };
  const spaet = (k, w, b, o = {}) => H.du(k, w, b, { n: 'du12', extra: { ranzen: 0 }, arms: AM, ...o });
  const RAND = [.95, -.35, 0], rand = (k, o = {}) => H.an(k, spaet(k, RAND, 118, { ...RAUS, ...o }), 'R', 'e10c_hose', { s: .8 });
  const SCHUL = [-.08, -.52, 0], NAHDU = H.PL.GA.ABENDDU.welt;
  Z('11', 'GA.a_tot', k => { GAMAMA(k); rand(k, { dy: k.kf([[0, 0], [.35, -5], [.7, 0], [1.05, -4], [1.4, 0]]) }); }, { mood: 'traurig' });
  Z('11.Mama', 'GA.a_gasse', k => { GAMAMA(k, { tiefe: -.8, look: [-.2, .5], pitch: .25 }); });
  Z('11.Ärmel', 'GA.a_mama', k => { GAMAMA(k, { look: [-.2, .4], pitch: .2, dy: 45 }); }, { weg: .5, cam: [[0, 960, 540, 1.01], [2.2, 940, 560, 1.07]] });
  const BEWEIS = { L: [.12, .9, 'relax'], R: [.34, -.02, 'open', 0, 'front', undefined, .5] };
  Z('12', 'GA.a_du', k => { spaet(k, NAHDU, 80, { emo: 'worried', arms: [[0, { L: [.12, .9, 'relax'], R: [.1, .7, 'open', 0, 'front', undefined, .5] }], [.15, BEWEIS]], look: [0, .05], ...FALL }); }, { weg: .5 });
  Z('13', 'GA.a_mama', k => { GAMAMA(k, { blick: -72, emo: 'neutral', look: [[0, 0, .3], [.35, -.15, 0], ['13.nicht', -.15, 0], ['13.nicht+.6', -.05, .45]], tilt: [[.3, 0], [1.0, -4]], noblink: true, dy: 45 }); }, { weg: .5, cam: [[0, 940, 560, 1.07], [3, 940, 560, 1.1]] });
  Z('14', 'GA.a_ueber', k => { spaet(k, SCHUL, 100, { weich: 3, ...spur([[.3, -.8], [1.2, -1.2], [2.6, -1.6]]) }); GAMAMA(k, { emo: 'neutral', kopf: [[0, 0], [.3, 0], [.8, 24]], look: [.2, 0] }); });
  Z('14.Mänteln', 'GA.a_gasse', k => { GAMAMA(k, { tiefe: -.8, kopf: [[0, 0], [.15, 0], [.75, 30]], look: [.4, -.1] }); }, { weg: [.4, .8, 'lin'] });
  Z('15', 'GA.a_du', k => { spaet(k, NAHDU, 80, { emo: 'neutral', look: [0, .1], noblink: true, ...FALL }); }, { weg: .5 });
  // steht vor dem rechten Mantel der Kulisse: Kragen bei (.79, 1.6, 1.72)
  const MA0 = H.mass('mama10'), LANGM = { ...(MA0.sp.dims || {}), arm: MA0.B.arm.map(v => v * 1.25) }, STEHT = [.42, 1.62, 0], glatt = k => { const u = Math.sin(k.wt * 4); return { L: [.12, .9, 'relax'], R: [.52 + u * .02, -.8 + u * .1, 'grip', 0, 'front', undefined, .25] }; };
  const streicht = (k, blick, o) => { k.prop('e10_hocker', { welt: [.06, 2.24, 0], s: .95 }); return H.mama(k, STEHT, blick, { tiefe: -.5, sp: { dims: LANGM }, look: [.35, -.25], arms: glatt(k), ...o }); };
  Z('16', 'GA.a_gasse', k => { streicht(k, -70, { kopf: 26, emo: 'smile' }); }, { weg: .5 });
  Z('16.zugehört', 'GA.a_tot', k => { streicht(k, -92, { emo: 'neutral', kopf: 26 }); rand(k, { noblink: true }); }, { weg: [.5, .9, 'lin'] });
};
