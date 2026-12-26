// Kapitel 3 "platz": Edda setzt sich neben dich, zehn Finger an der Tischkante, das Heft, "Danebensitzen", Zuschauer-Aufruf.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 3), { Z, A, RE, LI, PL } = H, { P, shape, line, ell, poly, col, kf, clamp } = T, cast = require('../cast.js');
  const RUHT = [.18, .93, 'relax'], PD = { ...PL.KL.DU, welt: [-.5, .62, 0] }, PE = { ...PL.KL.EDDA, welt: [.54, .62, 0] }, M = H.MITTE.KLDU, D = Math.PI / 180;

  // ---------- eigene Requisiten ----------
  P.reg('e8a_flieger', c => { shape(c, poly([[-60, 6], [64, -10], [-34, -34]]), '#fffdf4', { lw: 5, sh: false }); shape(c, poly([[-60, 6], [64, -10], [-40, 26]]), '#dfe6f2', { lw: 5, sh: false }); });
  P.reg('e8a_fliegerl', (c, o, t) => { c.scale(-1, 1); P.draw(c, 'e8a_flieger', o, t); });
  P.reg('e8a_lineal', c => { shape(c, T.rr(-130, -14, 260, 28, 4), '#ffd23e', { lw: 5, shW: 8 }); for (let i = -11; i < 12; i++) line(c, [[i * 11, -12], [i * 11, i % 5 ? -5 : 2]], 3, '#2a2140'); });
  // Rad im Brillenglas (Zeile 14)
  const BRILLE = (c, vorn, i) => { cast.edda.kopfteil(c, vorn, i); if (!vorn || Math.cos(i.w * D) < .1) return; const g = i.g(156), y = i.ey + 2; for (const d of [-1, 1]) { const x = d * 62 - 16, R = 25; g.save(); g.globalAlpha *= .85; g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 14, R, 2.5, 7.0); g.stroke(); g.lineWidth = 2.5; for (let j = 0; j < 6; j++) { const a = j * 1.047 + .3; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + Math.cos(a) * R, y - 14 + Math.sin(a) * R); g.stroke(); } g.restore(); } };

  // Riesenrad im Aufbau, weit draussen (Totalen); 400 = 1 m, Ursprung am Boden
  P.reg('e8a_rad', c => { const R = 8200, W = 420, f = '#eef0ea', g = '#e0b04a'; c.lineCap = 'round'; const li = (a, b, w, q) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineWidth = w; c.strokeStyle = col(q); c.stroke(); }; for (const d of [-1, 1]) li([0, -8400], [d * 3600, 0], 480, '#3f62a8'); for (let i = 0; i < 24; i++) { const a = i * .2618, up = -Math.sin(a); if (up < -.82) continue; li([0, -8400], [Math.cos(a) * R, -8400 + Math.sin(a) * R], 170, f); } for (const [q, w, b] of [[R, W, f], [R * .84, 300, g]]) { c.beginPath(); c.arc(0, -8400, q, -.62, Math.PI + .62); c.lineWidth = w; c.strokeStyle = col(b); c.stroke(); } });
  const HOLZ = ['#ffac62', '#fba75c'];
  const radFern = k => k.prop('e8a_rad', { welt: [-126, 86, -7], weit: 26, gross: 46, schatten: 0 });
  // Eddas blaues Heft liegt fest in der Kulisse: bevor sie sitzt, deckt Tischfarbe es zu (a = Deckkraft)
  const ohneHeft = (k, a = 1) => a > 0 && k.draw(c => { const p = [[.37, -.23], [.64, -.23], [.645, .145], [.365, .145]].map(([x, y]) => k.p3(x, y, .707)); c.save(); c.globalAlpha *= a; const g = c.createLinearGradient(p[0].x, p[0].y, p[1].x, p[1].y); g.addColorStop(0, HOLZ[0]); g.addColorStop(1, HOLZ[1]); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fillStyle = g; c.fill();
    // Schatten der Lehne laeuft hinten ueber die Flaeche weiter
    const s = [[.355, .15], [.63, .15], [.665, -.05], [.345, -.05]].map(([x, y]) => k.p3(x, y, .707)), dx = s[1].x - s[0].x, dy = s[1].y - s[0].y, l = dx * dx + dy * dy, w = ((s[3].y - s[0].y) * dx - (s[3].x - s[0].x) * dy) / l, h = c.createLinearGradient(s[0].x, s[0].y, s[0].x - dy * w, s[0].y + dx * w); [[0, 1], [.5, 1], [.62, .5], [.74, 0]].forEach(([u, v]) => h.addColorStop(u, `rgba(196,124,76,${v})`)); c.beginPath(); s.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.filter = "blur(4px)"; c.fillStyle = h; c.fill(); c.filter = "none"; c.restore(); });

  // ---------- Figuren ----------
  const AUFTISCH = { L: [-.06, .6, 'relax', 0, 'front', undefined, .72], R: [-.1, .6, 'relax', 0, 'front', undefined, .72] };
  const KRALL = { L: [.02, .56, 'grip', 0, 'front', undefined, .74], R: [.02, .56, 'grip', 0, 'front', undefined, .74] };
  const EINE = { [RE]: [.02, .56, 'grip', 0, 'front', undefined, .74], [LI]: RUHT }; // die letzten Finger sind an der ... Hand, die auf der Kante bleibt
  const du = (k, o = {}) => H.sitz(k, 'du14', PD, { arms: AUFTISCH, ...o });
  const edda = (k, o = {}) => H.sitz(k, 'edda', PE, { arms: KRALL, ...o });
  const LINEAL = { L: [.1, .42, 'grip', 0, 'front', undefined, .7], R: [.1, .42, 'grip', 0, 'front', undefined, .7] };
  // Klasse: die Reihe hinter DU ist ruhig, die hinteren Ecken nicht (2,40 m um DU)
  const klasse = (k, vorn = [], o = {}) => { const L = [{ n: 'mit3', welt: [-1.55, 1.95, 0], blick: -90, saat: 7, seat: 150, legs: 'sit', emo: 'sleep', pitch: .45, tilt: 7, arms: H.SCHOSS, noblink: true, hold: undefined }, { n: 'mit4', welt: [1.55, 1.95, 0], blick: -96, saat: 12, seat: 150, legs: 'sit', emo: 'doest', arms: H.SCHOSS, talk: 0, look: [.4, .1], hold: undefined },
      { n: 'mit5', welt: [.55, 3.0, 0], blick: -70, saat: 1, sp: undefined }, { n: 'mit6', welt: [2.55, 2.95, 0], blick: 190, saat: 6, emo: 'angry', arms: LINEAL }, { n: 'mit7', welt: [1.6, 3.0, 0], blick: -15, saat: 9, emo: 'angry', arms: LINEAL }, { n: 'mit8', welt: [-2.7, 2.9, 0], blick: -30, saat: 21 }, { n: 'mit2', welt: [-1.75, 3.05, 0], blick: 200, saat: 23 }].filter(e => !(o.ohne || []).includes(e.n)).map(e => { const q = { ...e }; if (q.sp === undefined) delete q.sp; return q; });
    H.ruhe(k, L, M, { vorn: vorn.map(([w, fn]) => ({ welt: w, fn })).concat({ welt: [2.05, 2.9, 0], fn: () => k.prop('e8a_lineal', { welt: [2.05 + .06 * Math.sin(k.t * 7), 2.9, 0], hoch: 1.02, rot: 5 * Math.sin(k.t * 5), schatten: 0 }) }) }); };
  const seite = (k, d, e = {}) => klasse(k, [[PD.welt, () => du(k, d)], [PE.welt, () => edda(k, { blick: 196, arms: EINE, look: [-.3, 0], talk: 0, noblink: true, ...e })]], { ohne: ['mit5', 'mit7'] });
  const zwei = (k, d, e, o) => klasse(k, [[PD.welt, () => du(k, d)], [PE.welt, () => edda(k, e)], ...((o && o.mehr) || [])], o);
  const flug = (k, t0, t1, a, b, hoch = .35) => { const u = (k.t - t0) / (t1 - t0); if (u < 0 || u > 1) return; const p = a.map((v, i) => H.lerp(v, b[i], u)); k.prop('e8a_flieger', { welt: [p[0], p[1], 0], hoch: p[2] + Math.sin(u * Math.PI) * hoch, rot: (b[0] < a[0] ? 1 : -1) * 0 + H.lerp(-14, 16, u), flip: b[0] < a[0], schatten: 0 }); };
  const stehBrandt = { welt: [1.42, .1, 0], blick: 172 };
  const brandt = (k, o = {}) => A(k, 'brandt', stehBrandt.welt, stehBrandt.blick, { arms: 'hips', ...o });

  // DUs hingehaltene Hand vor Edda (steht vorn im Bild, die Rigfigur sitzt dahinter)
  const handVorn = k => k.draw((c, t) => { const y = 5 * Math.sin(t * 2.2), a = [[180, 1180 + y], [430, 1010 + y], [650, 925 + y]]; line(c, a, 104); line(c, a, 86, '#1f9d8f'); line(c, [[632, 932 + y], [676, 916 + y]], 104); line(c, [[632, 932 + y], [676, 916 + y]], 84, '#17857a'); T.hand(c, 'open', 728, 896 + y, -20 * D, 1, 1.75, cast.du14.skin); });

  // ==================== Z1 ====================
  Z(1, 'KL.b_tot', k => { k.sfx('bell', .05, .3); radFern(k); ohneHeft(k); klasse(k, [[PD.welt, () => du(k, { look: [[0, .3, 0], [1.1, .6, 0]], emo: [[0, 'neutral'], [1.2, 'curious']], blick: [[.7, -90], [1.3, -60]] })]]); flug(k, .3, 1.5, [2.4, 2.7, 1.5], [-2.4, 2.7, 1.5]); H.einblend(k, 'MONTAG', { dauer: 1.3 }); }, { mood: 'neugierig' });
  H.bild([1, 'Jule'], k => { H.voll(k, 'e8_stuhlzettel', {}); k.cam([[0, 960, 540, 1], [k.d, 960, 480, 1.12, 'lin']]); }, { grund: 'creme' });
  Z([1, 'Da'], 'KL.b_tot', k => { const g = Math.max(.75, k.d * .62), da = clamp((k.t - g - .22) / .1); radFern(k); ohneHeft(k, 1 - da); klasse(k, [[PD.welt, () => du(k, { look: [[0, .7, 0], [g, .5, 0]], blick: -50, emo: 'curious' })], [PE.welt, () => A(k, 'edda', [[0, 2.6, .8], [g, .95, .7, 'lin'], [g + .3, .54, .62, 'io']], [[g - .1, 184], [g + .35, 268]], { legs: [[0, 'walk'], [g, 'sit']], seat: 150, arms: [[0, 'walk'], [g + .1, KRALL]], sp: { heft: k.t < g + .24 ? 1 : 0 }, emo: 'neutral' })]]); }, { weg: [.8, 1, 'lin'] });
  Z([1, 'Edda'], 'KL.b_edda', k => { zwei(k, {}, { blick: -100, arms: [[0, { ...KRALL }], [.12, { [RE]: [.16, -.42, 'point', 0, 'front', undefined, .45], [LI]: KRALL[LI] }]], look: [0, 0] }); k.cam([[0, 960, 540, 1], [k.d, 960, 530, 1.05]]); }, { off: -.25 });

  // ==================== Z2 bis 5: Weste ====================
  Z(2, 'KLALT.e2k1', k => { zwei(k, { blick: -60, look: [.5, -.2] }, { blick: -50, look: [.3, -.3] }, { mehr: [[stehBrandt.welt, () => brandt(k, { emo: [[0, 'annoyed'], [.8, 'curious']], lean: 9, look: [-.2, .5], pitch: .2 })]] }); }, { weg: [0, .3, 'lin'] });
  Z(3, 'KL.b_edda', k => { zwei(k, {}, { blick: -62, look: [[0, .5, -.4], [k.w('über'), .15, 0]], emo: 'neutral' }); });
  Z(4, 'KLALT.e2k1', k => { const t = k.w('Übersieht'); zwei(k, { blick: -60, look: [.4, 0] }, { blick: -50, look: [.3, -.3] }, { mehr: [[stehBrandt.welt, () => brandt(k, { emo: [[0, 'annoyed'], [t, 'neutral'], [t + .7, 'smile']], lean: 11, pitch: [[0, .4], [t, .15]], look: [[0, -.1, .8], [t, -.2, .3]], arms: [[0, 'hips'], [t - .1, 'back']] })]] }); }, { weg: [.12, .34, 'lin'] });
  Z(5, 'KL.b_edda', k => { zwei(k, {}, { blick: -70, emo: 'neutral', look: [0, 0], noblink: true }); const t = k.we('alle') - .12, d = Math.min(.85, Math.max(.45, k.d - t - .03)), u = clamp((k.t - t) / d); H.voll(k, 'e8a_fliegerl', { x: H.lerp(2060, -140, u), y: 190 - 95 * Math.sin(u * Math.PI), rot: H.lerp(9, -11, u), s: 2.3, alpha: u > 0 && u < 1 ? 1 : 0 }); k.sfx('whoosh', t, .2); }, { cam: [940, 530, 1.08] });

  // ==================== Z6: zehn, acht, fuenf, zwei ====================
  const fing = (k, n, o = {}) => H.finger(k, { wer: 'edda', kante: 'tisch', n, zaehler: true, ...o });
  H.bild(6, k => { fing(k, 10); k.sfx('creak', .15, .25); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.07, 'lin']]); }, { mood: 'schleich' });
  Z([6, 'Du'], 'KLALT.e2k1', k => { const j = k.t * 7.5, a = i => .12 * Math.sin(j + i * Math.PI); zwei(k, { blick: -35, emo: [[0, 'smile'], [.7, 'joy']], talk: .3 + .3 * Math.sin(k.t * 13), look: [.4, -.4 + .2 * Math.sin(j)], arms: { L: [.2, .1 + a(0), 'palm', 0, 'front', undefined, .7], R: [.2, .1 + a(1), 'palm', 0, 'front', undefined, .7] } }, { blick: -140, emo: [[0, 'neutral'], [.9, 'curious']], look: [-.3, -.1], tilt: [[.8, 0], [1.3, -5]] }, { ohne: ['mit5'] }); }, { weg: [.8, 1, 'lin'] });
  H.bild([6, 'Acht'], k => { fing(k, [[0, 10], [.12, 8], [k.w('Fünf'), 5], [k.w('Zwei'), 2]]); k.cam([[0, 960, 540, 1], [k.d, 980, 540, 1.08, 'lin']]); });

  // ==================== Z7 bis 9 ====================
  Z(7, 'KLALT.e2k2', k => { seite(k, { blick: -62, emo: 'curious', look: [[0, .5, .7], [k.w('Klavier'), .5, .1]], pitch: [[0, .3], [k.w('Klavier'), 0]] }); });
  const HAND = { [RE]: [-.06, .1, 'open', 0, 'front', undefined, .92], [LI]: AUFTISCH[LI] };
  Z(8, 'KLALT.e2k1', k => { zwei(k, { blick: [[0, -70], [.5, -25]], emo: 'smile', look: [.4, .1], arms: [[0, AUFTISCH], [Math.max(.4, k.w('hältst')), HAND]] }, { blick: -120, arms: EINE, look: [[0, -.3, 0], [.9, -.5, .6]] }, { ohne: ['mit5'] }); }, { weg: [.85, 1, 'lin'], cam: [960, 500, 1.12] });
  Z(9, 'KL.b_edda', k => { klasse(k, [[PD.welt, () => du(k, { blick: -35, emo: 'smile', look: [.5, 0], arms: { L: RUHT, R: RUHT } })], [PE.welt, () => edda(k, { blick: -118, arms: EINE, emo: [[0, 'neutral'], [k.w('Bazillen'), 'deadpan']], pitch: [[0, .35], [.5, .1]], look: [[0, -.5, .8], [.5, -.45, .1]], noblink: true })]], { ohne: ['mit2', 'mit3', 'mit5', 'mit8'] }); handVorn(k); }, { mood: 'pause', cam: [[0, 1050, 600, 1.4], [2, 1045, 597, 1.46, 'lin']] });

  // ==================== Z10 und 11: das Heft ====================
  Z([10, 'In'], 'KLALT.e2k4', k => { const u = k.t / Math.max(.8, k.d); H.voll(k, 'e8_heft', { grundlos: 1, s: 1, y: 925, seite: 'liste', naechste: 'liste', blatt: (u * 2) % 1 * .98 + .01 }); k.sfx('paper', .05, .4); k.sfx('paper', k.d * .5, .35); });
  H.bild([10, 'dreiundfünfzig'], k => { H.voll(k, 'e8_heft', { seite: '53', u: [[0, 0], [Math.min(.9, k.d * .6), 1, 'lin']], daumen: 0 }); k.sfx('zip', .35, .2); k.cam([[0, 960, 540, 1], [k.d, 1000, 640, 1.14]]); }, { grund: 'creme' });
  Z([10, 'Die'], 'KL.b_edda', k => { const v = Math.max(1, k.w('vergessen') - .15); zwei(k, { blick: [[0, -84], [v - .5, -84], [v, -52]], look: [[0, -.1, .3], [v - .5, -.1, .3], [v - .2, .6, 0]], emo: [[0, 'neutral'], [v, 'curious']] }, { blick: -84, arms: { [RE]: [-.05, .5, 'grip', 0, 'front', undefined, .7], [LI]: [-.1, .54, 'grip', 0, 'front', undefined, .7] }, emo: [[0, 'neutral'], [1.1, 'think'], [2, 'neutral']], look: [[0, 0, .8], [v - .3, 0, .8], [v, .5, -.9], [v + .8, .5, -.9], [v + 1.1, 0, 0]], pitch: [[v - .3, .3], [v, -.25], [v + 1, 0]] }); });
  Z(11, 'KL.b_edda', k => { zwei(k, { blick: -60 }, { blick: [[0, -84], [.5, -112]], look: [[0, 0, 0], [.35, -.5, 0]], emo: 'neutral', arms: EINE }); }, { cam: [1130, 480, 1.45] });
  Z(12, 'KLALT.e2k2', k => { const t = k.w('getestet'); seite(k, { blick: -58, emo: [[0, 'neutral'], [t, 'smug']], arms: [[0, AUFTISCH], [.15, 'shrug'], [Math.max(.7, t), AUFTISCH]], tilt: [[0, 0], [.3, 5], [t, 0]], look: [.4, 0] }); });

  // ==================== Z13 und 14: Riesenrad ====================
  H.bild(13, k => { { const q = [.45, .75, 1.35].reduce((a, t0) => a + Math.sin(clamp((k.t - t0) / .24) * Math.PI), 0); H.voll(k, 'e8_haende', { wer: 'edda', kante: 'tisch', n: 2, auf: [0, 0, 0, 0, 0, 0, 0, 0, 1 - .3 * q, 1], fest: 0, zaehler: 2 }); } k.cam([[0, 960, 540, 1.02], [k.d, 945, 550, 1.05, 'lin']]); }, { mood: 'ruhig' });
  Z([13, 'Auf', 2], 'KL.b_fenster', k => { zwei(k, { welt: [-.62, .66, 0], blick: -50, emo: 'neutral', look: [.4, 0] }, { welt: [.3, .66, 0], blick: -125, arms: EINE, look: [-.5, 0] }); }, { weg: .5, cam: [1010, 540, 1.05] });
  Z([13, 'Aus'], 'KL.b_rad', k => { rad(k); k.sfx('creak', .5, .25); }, { cam: [[0, 850, 480, 1.2], [2.9, 836, 450, 1.45, 'lin']] });
  // der Kran hebt eine gelbe Gondel: die kleine eingebaute wird mit Himmel ueberdeckt, unsere haengt groesser davor
  const rad = k => k.draw((c, t) => { const u = H.gl(clamp(t / Math.max(1.5, k.d))), y = H.lerp(600, 400, u), w = Math.sin(t * 1.7) * .07; const g = c.createLinearGradient(0, 316, 0, 414); g.addColorStop(0, '#a0cef1'); g.addColorStop(1, '#a8d2f0'); c.fillStyle = g; c.fillRect(804, 310, 54, 104); c.fillStyle = '#9cccef'; c.beginPath(); poly([[905, 272], [1093, 272], [1093, 297.6], [905, 278.9]])(c); c.fill(); for (const y2 of [350, 362]) line(c, [[803, y2], [1032, y2 + 4]], 4, '#d9634a'); for (let i = 0; i < 12; i++) line(c, [[803 + i * 19, i % 2 ? 350 : 362], [822 + i * 19, i % 2 ? 362 : 351]], 2.5, '#d9634a');
    c.save(); c.translate(832, 360); c.rotate(w); line(c, [[0, 0], [0, y - 392]], 4, '#4a4660'); c.translate(0, y - 360); shape(c, poly([[-30, -20], [0, -38], [30, -20]]), '#fff0d0', { lw: 4, sh: false }); for (const x of [-20, 20]) line(c, [[x, -20], [x, 4]], 4); shape(c, k2 => { k2.moveTo(-28, 2); k2.lineTo(28, 2); k2.quadraticCurveTo(24, 26, 0, 26); k2.quadraticCurveTo(-24, 26, -28, 2); k2.closePath(); }, '#f2b632', { lw: 4, shW: 6 }); c.restore(); });
  Z(14, 'KL.b_edda', k => { zwei(k, { blick: -80 }, { blick: [[0, -108], [k.w('Höhe'), -100]], sp: { kopfteil: BRILLE }, look: [-.4, -.35], emo: [[0, 'neutral'], [k.w('Höhe'), 'worried']], arms: EINE }); });
  Z([14, 'Da'], 'KL.b_fenster', k => { zwei(k, { welt: [-.62, .66, 0], blick: [[0, -60], [.6, -130]], look: [[0, .3, 0], [.4, -.6, -.3]], emo: 'curious' }, { welt: [.3, .66, 0], blick: -120, look: [-.6, -.3], emo: 'neutral', arms: EINE }); });
  Z([14, 'Mir'], 'KL.b_edda', k => { zwei(k, { blick: -28, look: [.4, 0], emo: 'curious' }, { blick: [[0, -112], [.9, -96]], look: [[0, -.4, -.2], [.7, 0, .3], [1.5, -.35, 0]], emo: 'neutral', arms: EINE }); }, { cam: [[0, 940, 530, 1.05], [2.3, 930, 520, 1.12, 'lin']] });

  // ==================== Z15 bis 18: Danebensitzen ====================
  Z(15, 'KLALT.e2k2', k => { seite(k, { blick: -56, emo: [[0, 'confused'], [.8, 'think']], look: [[0, .5, 0], [.9, .3, -.4]], arms: [[0, AUFTISCH], [.2, { ...AUFTISCH, [LI]: [.3, .35, 'palm', 0, 'front', undefined, .6] }]] }); }, { cam: [960, 530, 1.06] });
  Z(16, 'KL.b_edda', k => { zwei(k, { blick: -28, look: [.4, 0] }, { blick: -108, look: [-.4, 0], emo: 'neutral', arms: EINE, noblink: true }, { ohne: ['mit5'] }); }, { cam: [1130, 575, 1.48] });
  Z(17, 'KLALT.e2k2', k => { seite(k, { blick: -66, emo: [[0, 'smile'], [.6, 'smug']], look: [[0, .4, 0], [.8, -.3, 0]], arms: [[0, AUFTISCH], [.12, { ...AUFTISCH, [RE]: [.32, .18, 'open', 0, 'front', undefined, .5] }], [.85, AUFTISCH]] }); });
  Z(18, 'KL.b_edda', k => { const t = k.we('ja'); zwei(k, { blick: -70 }, { blick: -98, look: [[0, -.35, 0], [t, 0, .5]], emo: 'neutral', arms: EINE, pitch: [[t, 0], [t + .15, .35], [t + .4, .05]], noblink: true }); k.sfx('tick', t + .15, .2); }, { cam: [920, 515, 1.12] });

  // ==================== Z19 ====================
  Z(19, 'KLALT.e2k1', k => { const t = .12; zwei(k, { blick: -50, seat: 150 + 34 * H.gl((k.t - t) / .3), emo: 'happy', look: [[0, .4, 0], [1, .2, -.3]], lean: [[0, 0], [t + .3, -5]], arms: [[0, AUFTISCH], [t, { L: [.7, -.12, 'palm', 0, 'front', undefined, .3], R: [.28, .42, 'palm', 0, 'front', undefined, .5] }]] }, { blick: [[.2, -120], [.6, -70]], emo: [[0, 'neutral'], [.5, 'annoyed']], look: [-.6, 0], arms: [[0, KRALL], [.3, { [RE]: [-.1, .52, 'open', 0, 'front', undefined, .85], [LI]: [-.02, .52, 'open', 0, 'front', undefined, .85] }]] }, { ohne: ['mit5'] }); }, { weg: [.7, .95, 'lin'] });
  // DU mustert die eigene (noch leere) Hand: aus DUs Sicht, sie kippt einmal hin und her
  H.bild([19, 'Ich', 2], k => { const d = k.d; H.voll(k, 'e8_hand', { wer: 'du', art: 'innen', grundlos: 1, rot: [[0, -10], [d * .3, 9], [d * .62, -6], [d * .85, 3]], y: [[0, 620], [.3, 560, 'out'], [d, 545]], s: [[0, 1], [d, 1.1, 'lin']] }); }, { grund: 'tag' });

  // ==================== Z20 und 21: der neben dir ====================
  const sofa = (at, phase, fn, o) => H.bild(at, k => { const u = fn(k); H.voll(k, 'e8_sofa', { phase, u }); }, o);
  sofa(20, 'sitze', k => { k.sfx('pop', k.w('dir'), .3); k.cam([[0, 960, 540, 1], [k.d, 1010, 560, 1.1, 'lin']]); return 1; }, { mood: 'froehlich' });
  H.bild([20, 'Was'], k => { const n = Math.max(.7, k.w('Fußball')), a = Math.max(.9, n - .55), h = a / 2; k.cam([[0, 1120, 500, 1.22], [k.d, 1130, 490, 1.27, 'lin']]); H.voll(k, 'e8_sofa', { phase: 'fussball', u: [[a, 0], [a + .22, .3, 'lin'], [n + .05, .55, 'lin'], [n + .25, .75, 'lin']] });
    [['e8_einrad', 0, h, .9, 152], ['e8_kochloeffel', h, a, 1.9, 34]].forEach(([p, t0, t1, s, dy], i) => { const u = clamp((k.t - t0) / .2), v = s * H.back(u); if (k.t < t0 + .01 || k.t >= t1) return; k.draw(c => H.schein(c, 1380, 320, 300, '#ffffff', .5)); H.voll(k, p, { x: 1380, y: 320 + dy * v / s, s: v, rot: 8 * Math.sin(k.t * 4) }); k.sfx('pop', t0 + .02, .2); }); });
  sofa([20, 'Eher'], 'pizza', k => { const z = Math.max(.6, k.w('Pizza')); k.sfx('whoosh', z, .4); k.sfx('munch', z + .5, .4); k.cam([[0, 960, 560, 1.06], [z, 960, 640, 1.16, 'lin']]); return [[0, 0], [z, .45, 'lin'], [z + .28, .6, 'lin'], [z + .85, 1, 'lin']]; });
  sofa([20, 'Schreib'], 'blase', k => { k.sfx('pop', .05, .35); k.cam([[0, 1080, 500, 1.06], [k.d, 1100, 490, 1.12, 'lin']]); return [[0, 0], [.35, .25, 'lin']]; });
  sofa(21, 'klaps', k => { const t = Math.max(.45, k.w('nicht')), e = Math.max(t + .75, k.d - .1); k.sfx('knock', t + .02, .35); return [[0, 0], [t - .1, .36, 'lin'], [t, .5, 'lin'], [t + .4, .56, 'lin'], [e, .9, 'lin']]; }, { cam: [1040, 600, 1.14] });
  sofa([21, 'Er'], 'weiter', k => { k.sfx('munch', Math.min(1.2, k.d * .7), .35); return [[.1, 0], [k.d * .55, .5], [k.d * .9, 1]]; }, { cam: [1000, 620, 1.1] });
};
