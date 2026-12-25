// Kapitel 4 "treppe": zehn Finger am Gelaender, ein geliehener Finger, Stufe fuer Stufe, der blaue Chip.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 4), { Z, A, RE, LI, PL } = H, { P, shape, line, ell, clamp, lerp, rnd } = { ...T, lerp: H.lerp };
  const HAUT = require('../cast.js').du14.skin, RUHT = [.18, .93, 'relax'], OBEN = 1.8;
  const EP = PL.TR.EDDA.welt, DP = [3.75, .85, OBEN];
  P.reg('e8a_gurke', c => { shape(c, ell(0, 0, 19, 13), '#8ecb4b', { lw: 4.5, shW: 5 }); shape(c, ell(0, -1, 13, 8), '#dff0b4', { lw: .01, sh: false }); });
  // Stufen: Fuss x -.75, .29 breit, .18 hoch, Podest ab x 2.15
  const boden = x => x >= 2.15 ? OBEN : x < -.75 ? 0 : .18 * (Math.floor((x + .75) / .29) + 1);
  const stufe = i => [-.75 + .29 * (i - .5), .18 * i];
  // Treppab: x laeuft gleichmaessig, z sinkt kurz hinter jeder Kante
  const ab = (x0, x1, y, t0, t1) => { const L = [], N = Math.max(8, Math.round(Math.abs(x1 - x0) / .29 * 4)); for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N), z = (boden(x + .05) + boden(x - .05) + boden(x + .11)) / 3; L.push([lerp(t0, t1, i / N), x, y, z, 'lin']); } return L; };

  // ---------- die halbe Schule: feste Plaetze oben im Flur ----------
  const SCHULE = [['mit4', 4.75, .5], ['mit1', 5.05, 1.02], ['mit7', 5.65, .9], ['mit2', 6.1, 1.05], ['mit9', 6.6, .85], ['freund1', 6.75, 1.0], ['mit6', 7.4, .75], ['mit3', 7.6, .95], ['freund2', 7.95, .5], ['mit8', 5.6, 1.75], ['mit5', 6.45, 1.8], ['kind3', 7.0, 1.7], ['kind1', 5.72, .52], ['kind2', 6.32, .5], ['freund3', 6.95, .52], ['m20', 6.1, 1.95]];
  const schule = (k, mitte, o = {}) => H.ruhe(k, SCHULE.filter(([n]) => !(o.ohne || []).includes(n)).concat(o.dazu || []).map(([n, x, y], i) => ({ n, welt: [x, y, OBEN], blick: -140 + (rnd(i * 3) - .5) * 40, saat: [2, 11, 21, 16, 31, 4, 8, 41, 13, 25, 19, 36, 6, 9, 14, 22, 11, 16][i], ...(o.je ? o.je(n, i) || {} : {}) })), mitte, { vorn: o.vorn || [] });
  // drei auf den Stufen, an die Wand gelehnt, mit Pausenbrot: im Sitzen liefe der Handlauf quer durch die Gesichter
  const pause = (k, n, i, y, o = {}) => { const [x, z] = Array.isArray(i) ? i : stufe(i), { biss = 0, gibt, phase = 0, ...q } = o, t = k.wt + phase, m = biss ? clamp(Math.sin(t * 2.2) * 1.6) : 0;
    const r = A(k, n, [x, y, z], -112, { talk: false, emo: biss ? 'kaut' : 'doest', lean: -3, arms: { [RE]: gibt ? [.5, .52, 'grip', 0, 'front', undefined, .5] : [-.2, lerp(.34, .1, m), 'grip', 0, 'front', undefined, .7], [LI]: gibt ? [-.2, .3, 'grip', 0, 'front', undefined, .7] : [.02, .62, 'grip', 0, 'front', undefined, .5] }, ...(biss ? { talk: .14 + .14 * Math.sin(t * 9) } : {}), ...q });
    H.an(k, r, gibt ? 'links' : 'rechts', 'e8_pausenbrot', { s: 1.15, dy: -12, biss }); if (gibt) H.an(k, r, 'rechts', 'e8a_gurke', { s: 1.5, dy: -18 }); return r; };

  const WEG = { L: [-.25, .5, 'fist', 0, 'back'], R: [-.25, .5, 'fist', 0, 'back'] }; // Righaende hinter dem Ruecken: die sichtbaren Haende zeichnen griff und duFinger
  const GROSS = { sp: { h: 1.62 }, pitch: -.18 }, OBENE = [EP[0], .9, OBEN + .05]; // am Podestgelaender von unten: Mund frei ueber dem Lauf
  const edda = (k, o = {}, w = EP, b = -90) => A(k, 'edda', w, b, { emo: 'worried', arms: WEG, ...o });
  const du = (k, o = {}, w = DP, b = -90) => A(k, 'du14', w, b, { emo: 'neutral', look: [-.2, -.15], ...o });

  // Eddas Haende liegen vor dem Handlauf (die Figur steht dahinter)
  const lauf = x => x >= 2.15 ? 2.735 : 2.735 + (x - 2.15) * .18 / .29; // Oberkante Handlauf
  const strich = s => 7 / Math.max(1, s * 1.15), aermel = (c, von, nach, f, s) => { const w = 44 * s, o = strich(s) * s; line(c, [[von.x, von.y], [nach.x, nach.y]], w + 2 * o); line(c, [[von.x, von.y], [nach.x, nach.y]], w, f); };
  const griff = (k, x = 2.56 /* dort, wo Eddas Koerper von der Kamera aus hinter dem Lauf erscheint */, D = [-.18, .16], arm = 1) => k.draw(c => { for (const d of D) { const q = k.p3(x + d, .1, lauf(x + d)), s = q.ppm / 400, lw = strich(s); if (arm) aermel(c, Array.isArray(arm) ? k.p3(...arm) : k.p3(EP[0] + d * 1.6, .6, 2.6), { x: q.x, y: q.y - 10 * s }, '#8b90a0', s); c.save(); c.translate(q.x, q.y); c.scale(s, s); shape(c, T.rr(-34, -30, 68, 46, 20), '#7a4a2e', { lw, shW: 12 }); for (const i of [-1, 0, 1]) line(c, [[i * 16, -4], [i * 16, 12]], lw * .65); c.restore(); } });
  // DUs Hand auf demselben Handlauf, ein Finger ausgestreckt neben Eddas Haenden
  const duFinger = (k, x = 3.02) => k.draw(c => { const q = k.p3(x, .1, 2.735), s = q.ppm / 400, lw = strich(s); aermel(c, k.p3(DP[0] - .17, .8, 2.66), { x: q.x + 14 * s, y: q.y - 14 * s }, '#1f9d8f', s); c.save(); c.translate(q.x, q.y); c.scale(s, s); shape(c, T.rr(-54, -16, 60, 24, 12), HAUT, { lw, shW: 6 }); shape(c, T.rr(-22, -36, 70, 52, 24), HAUT, { lw, shW: 12 }); for (const i of [0, 1]) line(c, [[-4 + i * 16, -2], [-4 + i * 16, 12]], lw * .65); c.restore(); });

  // ---------- Z1 ----------
  Z(1, 'TR.a_oben', k => { schule(k, null, { vorn: [{ welt: OBENE, fn: () => edda(k, { ...GROSS, look: [[0, 0, .2], [.9, 0, .2], [1.2, -.5, .6]], squash: .03 }, OBENE) }] }); griff(k); k.sfx('bell', 0, .2); }, { mood: 'schleich' });
  H.bild([1, 'Zehn'], k => { H.finger(k, { wer: 'edda', kante: 'treppe', n: 10, zaehler: true }); k.sfx('creak', .1, .3); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.07, 'lin']]); });
  Z([1, 'hinter'], 'TR.a_tot', k => { schule(k, null, { vorn: [{ welt: OBENE, fn: () => edda(k, GROSS, OBENE) }] }); griff(k, 2.32); k.sfx('honk', .2, .18); });

  // ---------- Z2: an der Wand ----------
  Z(2, 'TR.a_oben', k => { const e = Math.max(1, k.d - .15), a = [4.6, 1.02, OBEN], w = [[0, ...a], [e, 3.72, 1.02, OBEN, 'lin']], x = lerp(4.6, 3.72, clamp(k.t / e));
    schule(k, [x, 1.02], { ohne: ['mit1'], vorn: [{ welt: [x, 1.02, OBEN], fn: () => du(k, { legs: 'walk', arms: { L: [.3, .55, 'open', 0, 'mid'], R: [.3, .55, 'open', 0, 'mid'] }, look: [.2, -.2], emo: 'awkward' }, w, 215) }, { welt: OBENE, fn: () => edda(k, { ...GROSS, look: [.1, .4] }, OBENE) }] }); griff(k); }, { weg: [0, .3, 'lin'] });
  Z([2, 'Runter'], 'TR.a_oben', k => { schule(k, DP, { ohne: ['mit1'], vorn: [{ welt: DP, fn: () => du(k, { emo: [[0, 'neutral'], [.6, 'awkward']], look: [[0, 0, -.2], [.5, 0, -.2], [.75, .5, -.6]], noblink: true }) }, { welt: OBENE, fn: () => edda(k, { ...GROSS, look: [[0, 0, .3], [.4, 0, .3], [.65, .8, 0]], kopf: [[.4, 0], [.8, 18]] }, OBENE) }] }); griff(k); }, { weg: [.4, .9, 'lin'], cam: [1040, 480, 1.2] });

  // ---------- Z3 bis Z5 ----------
  const zwei = (k, d = {}, e = {}, dz) => { schule(k, DP, { ohne: ['mit1'], vorn: [{ welt: DP, fn: () => du(k, d, DP, -108) }, { welt: EP, fn: () => edda(k, e, EP, -100) }] }); griff(k); if (dz) duFinger(k); };
  Z(3, 'TR.a_hand', k => zwei(k, { look: [-.7, .1], emo: 'curious' }, { emo: [[0, 'neutral'], [k.w('schlimmer'), 'worried']], look: [[0, .1, .6], [.8, .1, .6], [1.05, .7, 0]], kopf: [[.8, -8], [1.2, 9]] }), { cam: [[0, 960, 540, 1], [2.2, 970, 540, 1.04, 'lin']], scharf: [3, 5] });
  Z(4, 'TR.a_hand', k => zwei(k, { emo: [[0, 'think'], [.7, 'curious']], look: [[0, .3, -.6], [.6, .3, -.6], [.85, -.7, .1]] }, { emo: 'neutral', look: [.8, 0], kopf: 9 }), { cam: [1200, 520, 1.2], scharf: [3, 5] });
  Z(5, 'TR.a_hand', k => zwei(k, { look: [-.7, .1], emo: 'neutral' }, { emo: [[0, 'deadpan']], look: [.85, 0], kopf: 9, noblink: true }), { cam: [[0, 1050, 540, 1.13], [1.4, 1040, 540, 1.15, 'lin']], scharf: [3, 5] });

  // ---------- Z6 bis Z9: ein Finger ----------
  H.bild(6, k => { H.finger(k, { wer: 'edda', kante: 'treppe', n: 10, dazu: [[0, 0], [Math.max(.4, k.w('Finger')), 1]], zaehler: true }); k.cam([[0, 960, 540, 1], [k.d, 1030, 540, 1.1, 'lin']]); }, { mood: 'ruhig' });
  const DAZU = { [RE]: WEG[RE], [LI]: RUHT };
  Z(7, 'TR.a_hand', k => zwei(k, { emo: 'smile', look: [[0, -.7, .3], [.7, -.7, .3], [.95, -.75, 0]], arms: DAZU }, { emo: 'surprised', look: [.5, .8], kopf: 6 }, 1), { cam: [990, 540, 1.04], scharf: [3, 5] });
  Z(8, 'TR.a_hand', k => { const d = k.d; zwei(k, { emo: 'doest', look: [-.7, 0], arms: DAZU }, { emo: 'curious', look: [[0, .45, .9], [.32 * d, .45, .9], [.32 * d + .14, .9, -.1], [.68 * d, .9, -.1], [.68 * d + .14, .45, .9]], pitch: [[0, .3], [.32 * d, .3], [.32 * d + .16, 0], [.68 * d, 0], [.68 * d + .16, .3]], kopf: 9, noblink: true }, 1); }, { cam: [1080, 540, 1.15], scharf: [3, 5] });
  H.bild([8, 'Dann'], k => { const n = Math.max(.4, k.w('nimmt')), neun = k.w('Neun'), acht = Math.max(neun + .3, k.w('Acht')); H.finger(k, { wer: 'edda', kante: 'treppe', n: [[0, 10], [n, 9], [acht, 8]], dazu: 1, zaehlerAb: [[0, 10], [neun, 9], [acht, 8]], ton: 0 }); k.sfx('tick', neun, .25); k.sfx('tick', acht, .25); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06, 'lin']]); });
  const paar = (k, x0, x1, t1, o = {}) => ({ d: ab(x0 + .78, x1 + .78, 1.0, 0, t1), e: ab(x0, x1, .5, 0, t1) });
  const geht = { legs: 'walk' }, GRIFFARM = { [LI]: [.12, .02, 'fist', 0, 'front', undefined, .55], [RE]: RUHT };
  const ort = (w, t) => T.kf(w, t);
  const sitzer = (k, wo) => [['mit8', 9, .95, { biss: 1, phase: .7 }], ['mit3', 7, 1.0, { gibt: 1, look: [-.4, -.1] }], ['mit4', 5, 1.0, { biss: 0, look: [.7, .1], kopf: 20, phase: 1.4 }]].map(([n, i, y, o], j) => { const q = wo ? [wo[j], OBEN] : stufe(i); return { welt: [q[0], y, q[1]], fn: () => pause(k, n, q, y, o) }; });
  Z([9, 'Stufe'], 'TR.a_lauf', k => { const w = paar(k, 1.05, .32, k.d + .1), dw = ort(w.d, k.wt), ew = ort(w.e, k.wt);
    schule(k, [dw[0], dw[1]], { ohne: ['mit1', 'mit4', 'mit8', 'mit3'], dazu: [['mit1', 4.45, .75], ['mit7s', 4.65, .5]], vorn: [...sitzer(k, [3.85, 3.3, 2.76]), { welt: dw, fn: () => du(k, { ...geht, look: [-.1, -.2], emo: 'smile', arms: { L: [.3, .55, 'open', 0, 'mid'], R: [.3, .55, 'open', 0, 'mid'] } }, w.d, 195) }, { welt: ew, fn: () => edda(k, { ...geht, emo: 'neutral', look: [0, .5], arms: WEG }, w.e, 200) }] });
    griff(k, ew[0], [-.24], [ew[0] + .02, .4, ew[2] + .74]); for (let i = 0; i < 3; i++) k.sfx('tick', .15 + i * .36, .2); }, { weg: [0, .16, 'lin'] });
  Z([9, 'Weiter'], 'TR.a_tot', k => { const w = paar(k, -.5, -1.15, k.d + .1), dw = ort(w.d, k.wt), ew = ort(w.e, k.wt);
    // drei Faeuste ueber den Koepfen, hinter der Menge hervor
    k.draw((c, t) => { [[5.35, '#e0a878', '#4db4ff'], [6.25, '#7a4a2e', '#ffd23e'], [7.1, '#f0c4a0', '#e2453a']].forEach(([x, haut, stoff], i) => { const w = Math.sin(t * 10 + i * 2.1), q = k.p3(x, 1.05, OBEN + 1.42), h = k.p3(x + .1 + .07 * w, 1.05, OBEN + 2.02 + .05 * Math.abs(w)), s = q.ppm / 400; line(c, [[q.x, q.y], [h.x, h.y]], 66 * s); line(c, [[q.x, q.y], [h.x, h.y]], 46 * s, stoff); c.save(); c.translate(h.x, h.y); c.scale(s, s); shape(c, T.rr(-44, -46, 88, 78, 32), haut, { lw: 12, shW: 14 }); for (const d of [-16, 2, 20]) line(c, [[d, -34], [d, -8]], 7); c.restore(); }); });
    schule(k, [dw[0], dw[1]], { ohne: ['mit1', 'mit4', 'mit8', 'mit3'], je: (n, i) => { const f = ['mit7', 'kind2', 'mit9', 'freund3'].indexOf(n); if (f < 0) return; const w = Math.sin(k.wt * 11 + f * 2); return { emo: 'furious', talk: .55 + .45 * Math.sin(k.wt * 9 + f), arms: { [f % 2 ? RE : LI]: [.62, -.95 + .16 * w, 'fist', 0, 'front', undefined, .1], [f % 2 ? LI : RE]: [.4, .5, 'fist', 0, 'front', undefined, .3] }, lean: 3 * w }; }, vorn: [...sitzer(k), { welt: dw, fn: () => du(k, { ...geht, look: [0, -.2], emo: 'smile' }, w.d, 190) }, { welt: ew, fn: () => edda(k, { ...geht, emo: 'neutral', look: [0, .4], arms: GRIFFARM }, w.e, 195) }] });
    k.sfx('honk', .15, .2); }, { weg: [.3, .9, 'lin'], cam: [1090, 480, 1.16] });
  Z([9, 'Die'], 'TR.a_lauf', k => { const w = paar(k, -.95, -2.05, k.d + .1), dw = ort(w.d, k.wt), ew = ort(w.e, k.wt);
    schule(k, [dw[0], dw[1]], { ohne: ['mit1', 'mit4', 'mit8', 'mit3'], vorn: [...sitzer(k, 3), { welt: dw, fn: () => du(k, { ...geht, look: [0, -.2], emo: 'smile' }, w.d, 190) }, { welt: ew, fn: () => edda(k, { ...geht, emo: 'neutral', look: [0, .4], arms: GRIFFARM }, w.e, 195) }] });
    k.sfx('paper', .3, .3); }, { weg: [.35, .52, 'lin'] });

  // ---------- Z10 ----------
  H.bild(10, k => { H.finger(k, { wer: 'edda', kante: 'treppe', n: 0, schwebt: 1, zaehler: true }); k.draw((c, t) => { const y = Math.sin(t * 2) * 8; /* locker eingerollte Finger unter der schwebenden Hand */ for (const [x, h] of [[-228, 40], [-114, 58], [0, 66], [114, 58], [228, 40]]) { c.save(); c.translate(1024 + x, 288 + y); shape(c, T.rr(-43, -40, 86, 44 + h, 40), '#7a4a2e', { lw: 11, shW: 14 }); shape(c, ell(0, h - 20, 24, 16), '#d9a98a', { lw: 5, sh: false }); c.restore(); } }); k.sfx('ding', k.w('null'), .25); k.cam([[0, 960, 540, 1], [k.d, 960, 530, 1.06, 'lin']]); });

  // ---------- Z11 und Z12: der Chip ----------
  const DF = [-1.78, -.2, 0], EF = [-.66, -.2, 0];
  const unten = (k, d = {}, e = {}, nach, dx = 0) => { const rd = du(k, { look: [.5, 0], emo: 'curious', ...d }, [DF[0] + dx, DF[1], 0], -50); const re = edda(k, { emo: 'neutral', arms: 'down', look: [-.4, 0], ...e }, EF, -115); if (nach) nach(rd, re); };
  Z(11, 'TR.a_unten', k => unten(k, {}, { look: [.1, .9], pitch: .3, arms: { [RE]: [-.12, .62 + .03 * Math.sin(k.t * 16), 'fist', 0, 'front', undefined, .3], [LI]: RUHT } }), { mood: 'gemuetlich' });
  H.bild([11, 'blauen'], k => { H.voll(k, 'e8_chip', { y: 390, wer: 'edda', licht: 'tag', glanz: [[.2, 0], [Math.min(1.3, k.d - .3), 1, 'lin']] }); k.draw(c => { /* dunkler Handrand, graues Buendchen und Aermel */ const Z = (x, y) => [(x - 960) / 1.07 + 960, (y - 540) / 1.07 + 540];
      const rand = (P0, inn) => { c.beginPath(); c.moveTo(...Z(...P0[0])); for (let n = 1; n < 3; n++) c.quadraticCurveTo(...Z(...P0[n * 2 - 1]), ...Z(...P0[n * 2])); for (let n = 0; n < 2; n++) c.quadraticCurveTo(...Z(...inn[n * 2]), ...Z(...inn[n * 2 + 1])); c.closePath(); c.fillStyle = T.col('#7a4a2e'); c.fill(); };
      rand([[652, 596], [616, 650], [616, 745], [622, 850], [692, 990]], [[652, 870], [646, 745], [642, 660], [652, 596]]);
      shape(c, T.poly([Z(690, 1050), Z(1220, 1050), Z(1290, 1240), Z(620, 1240)]), '#8b90a0', { lw: 14, shW: 40 }); shape(c, T.rr(690, 968, 536, 72, 26), '#767b8c', { lw: 14, shW: 18 }); for (let i = 1; i < 9; i++) line(c, [[690 + i * 60, 984], [690 + i * 60, 1024]], 5, '#5f6474'); });
    k.sfx('ding', .15, .2); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.12, 'lin']]); });
  Z([11, 'Eine', 2], 'TR.a_unten', k => { const d = k.d, gr = .24 * d, w = .46 * d, st = .7 * d, aus = st + .4, tasche = { [RE]: [.12, .72, 'fist', 0, 'front', undefined, .2], [LI]: RUHT }, hin = { [RE]: [-.2, .3, 'grip', 0, 'front', undefined, .97], [LI]: RUHT }, nah = { [RE]: [-.12, .26, 'grip', 0, 'front', undefined, .62], [LI]: RUHT }, gibt = { [RE]: [.62, .3, 'palm', 0, 'front', undefined, .5], [LI]: RUHT };
    unten(k, { arms: [[0, 'down'], [Math.max(.02, gr - .4), hin], [gr + .3, nah], [st, tasche]], look: [[0, .5, .5], [st, .4, .6], [st + .2, .7, 0]], emo: [[0, 'curious'], [w, 'smile']] }, { look: [[0, -.6, .4], [w, -.6, .4], [w + .2, -.7, 0]], kopf: -12, emo: [[0, 'neutral'], [w, 'doest']], arms: [[0, gibt], [gr + .15, 'down']] },
      (rd, re) => { if (k.wt > aus) return; const u = H.gl(clamp((k.wt - gr + .1) / .2)), s = rd.ppm / 400 * 1.4, x = lerp(re.rechts[0], rd.rechts[0] + 12 * s, u), y = lerp(re.rechts[1], rd.rechts[1], u) - lerp(-13, 24, u) * s, wend = Math.cos(clamp((k.wt - w) / .55) * Math.PI * 2), a = clamp((aus - k.wt) / .04); k.draw((c, t) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (Math.abs(wend) < .14 ? .14 : wend), s * lerp(.72, 1, u)); P.draw(c, 'e8_chip', { klein: 1, r: 24 }, t); c.restore();
        if (u > .5) { c.save(); c.translate(x, y); c.scale(s, s); for (const i of [0, 1]) shape(c, T.rr(-22 + i * 3, 8 + i * 11, 26, 11, 5.5), HAUT, { lw: 4, shW: 3 }); c.restore(); } }); }); }, { cam: [900, 540, 1.1], weg: [.4, .9, 'lin'] });
  Z(12, 'TR.a_unten', k => unten(k, { look: [.6, 0], emo: 'curious' }, { look: [[0, -.4, 0], [.4, -.4, 0], [.6, -.6, -.95]], pitch: [[.35, 0], [.8, -.6]], emo: 'neutral', kopf: [[.35, 0], [.9, -40]] }, 0, -.27), { weg: [.1, .5, 'lin'] });
  Z([12, 'Daneben'], 'TR.a_unten', k => unten(k, { look: [[0, .6, 0], [k.d * .6, .6, 0], [k.d * .6 + .2, .3, .5]], emo: [[0, 'curious'], [k.w('gewohnt'), 'worried']] }, { pitch: [[0, -.6], [k.w('drei'), -.6], [k.w('drei') + .45, .2]], look: [[0, -.6, -.95], [k.w('drei'), -.6, -.95], [k.w('drei') + .2, -.3, .7]], emo: [[0, 'neutral'], [k.w('drei'), 'sad']], kopf: [[0, -40], [k.w('drei'), -40], [k.w('drei') + .5, -20]], noblink: true }, 0, -.27), { weg: .6, cam: [[0, 840, 465, 1.16], [3.2, 860, 465, 1.19, 'lin']] });
};
