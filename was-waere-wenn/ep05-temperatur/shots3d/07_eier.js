// Kapitel 7 - Neun Eier. Klassenzimmer am hellen Schneetag (e5_klasse t1-t5), Mo 1. Dezember.
// Aufstellung: Kuehlschrank links an der Fensterwand, DU davor (Seite des Reglers), Brandt an der Tafel, Klasse in der Raummitte.
const _h = require('./_h');
module.exports = (S, T) => {
  const R = require('../../engine/rig'), F3 = require('../../engine/fahrt'), CAST = require('../cast'), H = _h(S, T), { P, shape, line, rr, ell, smooth, col, INK } = T, D = Math.PI / 180, cl = v => Math.max(0, Math.min(1, v));
  // Weltpunkt d Meter vor der Kamera einer Fahrt, s Meter nach rechts im Bild (fest, auch wenn die Kamera danach faehrt)
  const KAM = { t1: [2.9, -3, -1, 1.3], t2: [-.5, -2.6, -3, -.8], t4: [1.5, .3, -.45, 3.4], t5: [-.9, 3, .7, -1.4] };
  const ort = (f, d, s) => { const [x, y, a, b] = KAM[f], l = Math.hypot(a - x, b - y), u = (a - x) / l, v = (b - y) / l; return [x + u * d + v * s, y + v * d - u * s, 0]; };

  // ---------- Requisiten ----------
  P.reg('eier_becher', (c, o) => { // Fruehstuecksei im Becher, Kappe ab
    shape(c, p => { p.moveTo(-15, -14); p.quadraticCurveTo(-13, 8, -4, 10); p.lineTo(-5, 20); p.lineTo(-13, 26); p.lineTo(13, 26); p.lineTo(5, 20); p.lineTo(4, 10); p.quadraticCurveTo(13, 8, 15, -14); p.closePath(); }, '#4db4ff', { lw: 5, shW: 6 });
    shape(c, smooth([[-14, -13], [-13, -26], [-7, -31], [0, -28], [7, -32], [13, -26], [14, -13], [0, -9]]), '#fdf3e0', { lw: 4, shW: 5 }); shape(c, ell(0, -28, 8, 3.6), '#ffb52e', { lw: 3, sh: false }); });
  P.reg('eier_loeffel', c => { line(c, [[0, 27], [0, -16]], 14); line(c, [[0, 27], [0, -16]], 6.5, '#d9dee8'); shape(c, ell(0, -26, 8, 12), '#d9dee8', { lw: 4, shW: 4 }); shape(c, ell(0, -29, 6, 6), '#ffb52e', { lw: 2.5, sh: false }); });
  P.reg('eier_stummel', c => shape(c, rr(-7, -13, 14, 26, 4), '#ffffff', { lw: 5, shW: 5 }));
  P.reg('eier_rest', c => shape(c, p => { p.moveTo(-7, 30); p.lineTo(-7, -10); p.lineTo(-2, -17); p.lineTo(1, -9); p.lineTo(7, -14); p.lineTo(7, 30); p.closePath(); }, '#ffffff', { lw: 5, shW: 5 })); // Kreide nach dem Bruch, zackig
  P.reg('eier_nest', (c, o) => { // Nest von hinten, nah: Strohhalme
    const F = ['#f0cf6a', '#d9ab3c', '#f7dd8c']; for (let i = 0; i < 46; i++) { const a = T.rnd(i + (o.i || 0)) * 2 - 1, y = (T.rnd(i + 40) - .5) * 9, w = 5 + T.rnd(i + 80) * 6, b = (T.rnd(i + 9) - .5) * 5; const p = [[a * 17 - w, y - 2 - Math.abs(a) * 4 - b], [a * 17, y], [a * 17 + w, y - 2 - Math.abs(a) * 4 + b]]; line(c, p, 2.6); line(c, p, 1.6, F[i % 3]); } });

  // ---------- Tafel: entsteht Strich fuer Strich, Ende deckungsgleich mit H.tafel(k, 'eimer') ----------
  // u: { e1, e2, pf, e3, z } je 0..1 (Eimer 90, Eimer 10, Pfeile, dritter Eimer, "50"). Jedes Stueck haengt an seinem eigenen Wandpunkt, damit die Perspektive stimmt.
  // Welcher Strich zu welchem Stueck gehoert, ergibt sich aus der Reihenfolge in e5_tafelbild: Eimer 1, "90", Eimer 2, "10", Pfeile (6 Striche), Eimer 3, "50".
  const TEILE = [['e1', -470, 40], ['e2', -250, 40], ['pf', -200, -160], ['e3', 130, 20]], FY = 3.385, MZ = 1.7, MX = -.45;
  // Zeichenfolge je Strich [von, bis, Laenge]: erst der Bogen, dann seine Spitze; erst Eimerumriss, Rand, Henkel, dann das Wasser von unten nach oben
  const FOLGE = { pf1: [0, .85, 560], pf2: [.85, .93, 30], pf3: [.92, 1, 30], pf4: [.2, .85, 330], pf5: [.85, .93, 30], pf6: [.92, 1, 30], e31: [0, .4, 620], e32: [.35, .6, 470], e33: [.5, .7, 320] }; for (let j = 0; j < 6; j++) FOLGE['e3' + (4 + j)] = [.7 + (5 - j) * .045, .775 + (5 - j) * .045, 210];
  const tafel = (k, u = {}) => { const v = n => { const w = u[n]; return w === undefined ? 1 : Array.isArray(w) ? k.kf(w) : w; };
    for (const [n, x, y] of TEILE) { const a = v(n), z = v('z'); if (a <= 0) continue; const p = [MX + x / 400, FY, MZ - y / 400];
      H.wandbild(k, p, [p[0] + 1, p[1], p[2]], [p[0], p[1], p[2] + 1], c => { c.save(); c.translate(-x, -y); c.beginPath(); c.rect(-632, -250, 1264, 500); c.clip(); if (n === 'e3') { c.translate(130, 40); c.scale(.85, .85); c.translate(-130, -40); } if (a < 1 && n !== 'pf' && n !== 'e3') c.setLineDash([a * 760, 4000]);
        const ft = c.fillText, st = c.stroke; let ph = 0, m = 0; const jetzt = () => ph < 2 ? ['e1', 'e2'][ph] : m <= 6 ? 'pf' : 'e3';
        const el = c.ellipse; c.ellipse = (x0, y0, a0, b0, ...q) => el.call(c, x0, y0, a0, b0 > 100 ? 78 : b0, ...q); // dritter Eimer etwas kleiner, Henkel flacher: bleibt unter Tafelkante und Rahmen
        c.stroke = (...q) => { if (ph === 2) m++; if (jetzt() !== n) return; const f = a < 1 && FOLGE[n + (n === 'pf' ? m : m - 6)]; if (f) { const g = cl((a - f[0]) / (f[1] - f[0])); if (g <= 0) return; c.setLineDash([g * f[2], 4000]); } st.apply(c, q); };
        c.fillText = (s, ...q) => { const wer = ['e1', 'e2', 'e3'][ph++], w = s === '50' ? z : cl(a * 3 - 2); if (wer !== n || w <= 0) return; c.save(); c.globalAlpha *= w; ft.call(c, s, ...q); c.restore(); };
        P.draw(c, 'e5_tafelbild', { zustand: 'eimer' }); delete c.fillText; delete c.stroke; delete c.ellipse; c.setLineDash([]); c.restore(); }); } };
  // Kreidestrich Punkt fuer Punkt auf die Tafel projiziert (bleibt auch ueber die ganze Breite auf dem Brett); u 0..1
  const strich = (k, q, u, w = 11) => { if (u <= 0) return; const p = q.map(([x, y]) => k.p3(MX + x / 400, FY, MZ - y / 400)), b = w / 400 * p[0].ppm; k.draw(c => { const L = p.slice(1).reduce((s, a, i) => s + Math.hypot(a.x - p[i].x, a.y - p[i].y), 0); c.save(); if (u < 1) c.setLineDash([L * u, 9999]); c.beginPath(); p.forEach((a, i) => i ? c.lineTo(a.x, a.y) : c.moveTo(a.x, a.y)); c.lineCap = u < 1 ? 'butt' : 'round'; c.lineJoin = 'round'; c.strokeStyle = col('#f3f1e6'); c.lineWidth = b; c.globalAlpha *= .95; c.stroke(); c.restore(); }, true); };
  const RAHMEN = [[276, 218], [-586, 220], [-592, -236], [272, -238], [276, 214]], U = [[[64, 146], [204, 142]], [[72, 163], [210, 160]], [[62, 181], [186, 177]]];

  const DRITTER = .7; // so weit kommt der dritte Strich, bevor die Kreide bricht
  const anTafel = (x, y) => [MX + x / 400, FY, MZ - y / 400];
  // Arm so stellen, dass Kreide- oder Fingerspitze auf einem Weltpunkt liegt. S = 'L' | 'R', o: { welt, zu | blick }, ab = [rechts, runter] Abstand der Spitze von der Handmitte in Figureneinheiten, vor = Anteil nach vorn
  const greift = (k, n, S, ziel, hand, o, ab = [0, -68], vor = .4) => { const sp = CAST[n], B = Object.assign({}, R.BUILDS[sp.build], sp.dims || {}), p = F3.stand(k, o, k.t, 1.5), g = F3.drehung(k, o, p, k.t) * D, si = Math.sin(g), co = Math.cos(g), s = (sp.h || B.h) * p.ppm / R.unitsTall(B), d = S === 'L' ? -1 : 1, L = B.arm[0] + B.arm[1], q = k.p3(...ziel), l0 = d * (B.tw * .5 - B.aw * .22);
    const x = ((q.x - p.x) / s - ab[0] - l0 * co * (1 - .1 * si * si) - si * B.tw * .02) / L, y = ((q.y - p.y) / (s * p.ys) - ab[1] + B.leg + B.th - B.aw * .62) / L; return Math.abs(si) > .75 ? [.1, y, hand, 0, 'front', undefined, (x - d * .1 * co) / si] : [(x - vor * si) / (d * co), y, hand, 0, 'front', undefined, vor]; };

  // ---------- Figuren ----------
  const TIPPT = (x, y) => ({ L: [x, y, 'point', 0, 'mid'], R: [.2, .92, 'relax'] }); // Finger seitlich an ein Schild
  const ZEIGL = { L: [.9, -.25, 'point', 0, 'mid'], R: [.2, .92, 'relax'] }; // zeigt im Bild nach links
  const HAENGT = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] }, HINTEN = 'behind';
  const KREIDE = { R: { p: 'e5_kreide', s: 1.4, y: -26 } }, KREIDEL = { L: { p: 'e5_kreide', s: 1.4, y: -26 } };
  const kette = (c, i) => { const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D); if (z < -.2) return; c.save(); c.translate(i.neck[0] + s * 34, i.neck[1] + 128); c.scale(Math.max(.55, z), 1); P.draw(c, 'e5_schulschluessel', { lang: 128 }); c.restore(); };
  const du = (k, welt, blick, o = {}) => { const { key, ...r } = o; return H.A(k, 'du13', welt, blick, { emo: 'deadpan', ...(key ? { mid: kette } : {}), ...r }); };
  const brandt = (k, welt, blick, o = {}) => H.A(k, 'brandt', welt, blick, { emo: 'determined', ...o });
  const SCHILD28 = [-2.71, -.504, 1.37]; const DUK = ort('t2', 2.55, -.95), DUB = 50, BRK = ort('t2', 3.1, 1.46), BRL = [-2.12, 2.92, 0], BRR = [1.02, 2.98, 0], EI = [-3.0, -.9];
  const JULE5 = ort('t5', 2.45, .3);
  // Klasse in der Raummitte, fuer den Blick von der Tafel (t5)
  const REIHE = [['k3', 3.0, -1.15], ['k6', 3.6, -.55], ['k5', 3.0, 1.2], ['k2', 4.3, .95], ['k9', 4.4, -1.75], ['k8', 3.9, 1.95]];
  const klasse = (k, fuer = () => ({}), ohne = []) => { for (const [n, x] of [['k10', .4], ['k1', -1.15]]) H.sitzt(k, n, [x, -3.08, 0], 90, .46, { tiefe: .1, ...fuer(n, x) }); for (const [n, d, s] of [...REIHE].sort((a, b) => b[1] - a[1])) if (!ohne.includes(n)) H.A(k, n, ort('t5', d, s), undefined, { zu: [-.3, 3.3], ...fuer(n, s) }); };
  const an37 = (k, t0 = -1) => { if (k.t < t0) return; H.wandbild(k, [-3.218, -1.17, 1.81], [-3.218, -.17, 1.81], [-3.218, -1.17, 2.81], c => { c.font = '30px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#fff6d8'); c.fillText('37', 0, 1); }); };

  // ================================================================ Satz 1: der Kuehlschrank
  H.S(1, 'klasse.t1', k => {
    brandt(k, ort('t1', 5.3, 1.75), 205, { arms: HINTEN }); for (const [n, d, s, b] of [['e10', 5.2, .66, -80], ['e8', 5.0, -.28, -72]]) H.A(k, n, ort('t1', d, s), undefined, { dreh: b, arms: HAENGT });
    H.A(k, 'julew', ort('t1', 5.1, -1.22), undefined, { dreh: -75, arms: H.ACHSEL, emo: 'tired' });
  }, { weg: [0, 1, 'lin'], mood: 'neugierig', trans: ['iris', .5] });
  H.S([1, 'Kühlschrank'], 'klasse.t2', k => {
    k.sfx('rumble', 0, .15); H.A(k, 'e8', ort('t2', 3.0, 1.55), undefined, { zu: EI, arms: HAENGT, emo: 'curious' }); du(k, DUK, DUB, { emo: 'curious', arms: HINTEN, look: [.5, .1] });
  }, { weg: [0, .5, 'lin'], off: -.12 });
  H.S([1, 'Papa'], 'klasse.t2', k => {
    const z = k.w('siebenunddreißig'); k.sfx('spark', .55, .2); k.sfx('click', z, .5); an37(k, z);
  }, { weg: 1, cam: [[0, 690, 420, 1.42], [2.2, 660, 360, 1.55, 'io']] });

  // ================================================================ Satz 2: neun Eier, ein Lehrer
  H.S([2, 'Drin'], 'klasse.t3', k => {}, { weg: .5, cam: [[0, 960, 540, 1], [2.5, 1000, 600, 1.1, 'lin']] });
  H.S([2, 'Herr'], 'klasse.t4', k => {
    const b = k.w('Bio'), m = k.w('Mathe'), s = k.w('Sport');
    brandt(k, ort('t4', 2.75, .05), undefined, { zu: [1.3, .2], noblink: true, arms: { L: [.2, .85, 'fist'], R: [.42, -.12, 'grip', 0, 'front', undefined, .5] }, hold: k.t < s - .05 ? {} : { R: k.t < b - .05 ? { p: 'ball', s: 1.2, y: -66, under: false } : k.t < m - .05 ? { p: 'e5_ei', s: 3, y: -4, nr: 0, under: false } : { p: 'e5_kreide', s: 2, y: -34 } } });
    k.sfx('pop', s, .3); k.sfx('pop', b, .3); k.sfx('pop', m, .3);
  }, { weg: [0, 1, 'lin'], scharf: [3.3, 4] });
  H.S([2, 'alles'], 'klasse.t4', k => {
    const p = k.w('Pfeife'); k.sfx('whistle', p, .7);
    H.A(k, 'jule', ort('t4', 2.25, -.62), undefined, { zu: [1.5, .3], emo: k.t > p + .03 ? 'sleep' : 'tired', noblink: true, look: [0, 0], arms: 'down' });
    brandt(k, ort('t4', 2.45, .68), undefined, { zu: [-.4, 1.3], sp: { whistle: 0 }, arms: HINTEN, noblink: true, overHead: c => { c.save(); c.translate(-128, 88); c.scale(-1.7, 1.7); P.draw(c, 'e5_pfeife', {}); c.restore(); } });
  }, { weg: 0, scharf: [2.8, 6] });

  // ================================================================ Satz 3: Brandt erklaert
  H.S(3, 'klasse.t1', k => { // tippt auf Tag 21, dann das Kueken: zwei Fluegelschlaege, sonst nichts
    const f = k.w('Küken'), d = k.w('dann'), w = k.t > f - .05 && k.t < f + .55 ? Math.abs(Math.sin((k.t - f) * 11)) : 0; k.sfx('punch', k.w('Einundzwanzig') + .1, .2); k.sfx('flap', f, .4);
    for (const [n, a, b] of [['k3', 4.1, -.75], ['k6', 3.9, .1]]) H.A(k, n, ort('t1', a, b), undefined, { zu: [1, 3], arms: HAENGT });
    brandt(k, [.55, 3.0, 0], undefined, { zu: [1.6, -2], noblink: true, arms: k.t < d ? { L: HAENGT.L, R: [.34, -.93, 'point'] } : { L: [.62, .45 - .4 * w, 'fist'], R: [.62, .45 - .4 * w, 'fist'] } });
  }, { weg: .95, cam: [[0, 1240, 380, 1.4], [2.8, 1300, 400, 1.55, 'lin']] });
  H.S([3, 'Unter'], 'klasse.t2', k => {
    an37(k); const o = { welt: ort('t2', 2.95, 1.36), zu: [-.9, -2.2] };
    brandt(k, o.welt, undefined, { zu: o.zu, arms: { L: greift(k, 'brandt', 'L', SCHILD28, 'point', o, [-62, -40]), R: HAENGT.R }, emo: k.t > k.w('vorbei') ? 'deadpan' : 'determined', noblink: true });
  }, { weg: 1, cam: [1090, 480, 1.14] });
  H.S([3, 'Über'], 'klasse.t2', k => {
    k.sfx('knock', .12, .4); k.sfx('knock', .4, .3); an37(k); brandt(k, ort('t2', 2.85, 1.66), undefined, { zu: [-.9, -2.2], arms: TIPPT(k.kf([[0, .5], [.12, .68], [.26, .58], [.4, .68]]), -.2) });
  }, { weg: 1, cam: [[0, 1100, 410, 1.85], [1.24, 1100, 410, 1.92, 'lin']] });
  H.S([3, 'Frühstück'], 'klasse.t5', k => {
    const z = ort('t5', 2.3, .05); klasse(k, () => ({ zu: z, emo: 'neutral' }), ['k6']);
    H.A(k, 'k7', z, undefined, { zu: [-.9, 3], noblink: true, emo: 'awkward', arms: { L: [.0, .42, 'grip', 0, 'front', undefined, .6], R: [.12, .12, 'grip', 0, 'front', undefined, .6] }, hold: { L: { p: 'eier_becher', s: 1.7, y: 6, under: false }, R: { p: 'eier_loeffel', s: 1.6, y: 0 } } });
  }, { weg: .5, scharf: [2.8, 5], off: -.12 });

  // ================================================================ Satz 4: Nummer neun und der Schluessel
  H.S(4, 'klasse.t3', k => {}, { weg: .5, cam: [[0, 1180, 620, 1.3], [1.4, 1290, 660, 1.42, 'io']] });
  H.S([4, 'Du'], 'klasse.t2', k => {
    an37(k); const a = k.w('Eierdienst'), h = k.kf([[0, .6], [a, .05, 'io']]);
    du(k, ort('t2', 2.75, -.4), undefined, { zu: BRK, emo: 'neutral', noblink: true, arms: HAENGT });
    brandt(k, ort('t2', 2.75, 1.0), undefined, { zu: ort('t2', 2.6, -.4), arms: { L: [.05, h, 'grip', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] }, hold: { L: { p: 'e5_schulschluessel', lang: 110, s: .9, y: 120 } } });
  }, { weg: [0, 1, 'lin'] });
  H.S([4, 'den', 2], 'klasse.t2', k => {
    an37(k); const s = k.w('Schlüssel'); k.sfx('metal', s + .05, .3);
    du(k, ort('t2', 2.3, -.1), undefined, { zu: [-.4, -2.3], key: 1, emo: 'deadpan', noblink: true, look: [[0, 0, .9], [s + .45, 0, .9], [s + .55, 0, 0]], pitch: [[0, .8], [s + .45, .8], [s + .8, 0, 'io']] });
  }, { weg: .3, scharf: [2.7, 7] });

  // ================================================================ Satz 5 bis 7: nicht anfassen
  H.S(5, 'klasse.t4', k => {
    const p = ort('t4', 2.4, .1); brandt(k, p, undefined, { zu: [1.0, .1], noblink: true, arms: { L: HAENGT.L, R: [.4, -.5, 'peace', 0, 'mid'] } });
  }, { weg: 1, scharf: [2.9, 5] });
  H.S([5, 'Anfassen'], 'klasse.t5', k => {
    klasse(k, (n, s) => ({ emo: 'smile', arms: { L: [.6, -.6, 'open', 0, 'mid'], R: [.6, -.6, 'open', 0, 'mid'] } })); k.sfx('pop', .1, .2);
    H.A(k, 'jule', JULE5, undefined, { zu: [-.9, 3], emo: 'tired', arms: H.ACHSEL });
  }, { weg: .5 });
  H.S(6, 'klasse.t2', k => { an37(k);
    du(k, DUK, DUB, { key: 1, arms: { R: [.18, .93, 'relax'], L: [.0, k.kf([[0, .5], [.6, -.2, 'io']]), 'point', 0, 'front', undefined, .95] }, look: [.6, 0], noblink: true });
  }, { weg: .6, cam: [760, 570, 1.3] });
  H.S(7, 'klasse.t2', k => { an37(k);
    k.sfx('whistle', .02, .3);
    du(k, DUK, DUB, { key: 1, noblink: true, arms: [[0, { R: [.18, .93, 'relax'], L: [.0, -.2, 'point', 0, 'front', undefined, .95] }], [.75, HINTEN]], kopf: [[0, 0], [.3, 22, 'io']] });
    brandt(k, BRK, undefined, { zu: ort('t2', 1.4, -.2), arms: TIPPT(.42, -.2), noblink: true });
  }, { weg: 0 });

  // ================================================================ Satz 8 bis 10: zwei Eimer
  H.S(8, 'klasse.t4', k => {
    k.sfx('squeak', .35, .3); k.sfx('squeak', k.w('Eimer'), .35); const z = anTafel(k.kf([[0, -420], [.3, -520], [.6, -430], [.85, -500], [1.0, -440], [1.3, -200], [1.5, -300], [1.75, -210], [1.95, -270], [2.2, -220]]), k.kf([[0, -120], [.45, 80], [.75, -20], [1.0, 160], [1.3, -110], [1.6, 80], [1.8, 20], [2.0, 160]]));
    tafel(k, { e1: [[.1, 0], [1.1, 1, 'lin']], e2: [[1.1, 0], [2.0, 1, 'lin']], pf: 0, e3: 0 });
    const o = { welt: [[0, -.14, 2.85], [.95, -.14, 2.85], [1.3, .32, 2.85]], blick: 140 }; brandt(k, o.welt, o.blick, { arms: { L: HAENGT.L, R: greift(k, 'brandt', 'R', z, 'grip', o, [0, -68], .15) }, hold: KREIDE, noblink: true, tiefe: -.5 });
  }, { weg: .3 });
  H.S(9, 'klasse.t4', k => {
    const z = k.w('zehn'); tafel(k, { pf: 0, e3: 0 });
    const o = { welt: [.45, 2.9, 0], zu: [.6, .9] }; brandt(k, o.welt, undefined, { zu: o.zu, noblink: true, tiefe: -.5, arms: { L: greift(k, 'brandt', 'L', anTafel(k.kf([[z - .2, -400], [z + .1, -215, 'io']]), k.kf([[z - .2, 236], [z + .1, 240, 'io']])), 'point', o, [k.kf([[z - .2, -72], [z + .1, -66]]), k.kf([[z - .2, -18], [z + .1, -26]])], .3), R: HAENGT.R } });
  }, { weg: 1, cam: [860, 490, 1.4] });
  H.S([9, 'Zusammenkippen'], 'klasse.t4', k => {
    k.sfx('squeak', .15, .35); k.sfx('splash', .55, .15); tafel(k, { pf: [[.0, 0], [.42, 1, 'lin']], e3: [[.32, 0], [.95, 1, 'lin']], z: 0 });
    brandt(k, [.95, 2.95, 0], undefined, { zu: [.2, .9], arms: [[0, { L: [.42, .0, 'fist', 0, 'front'], R: [.3, .0, 'fist', 0, 'front'] }], [.45, { L: [.02, .12, 'fist', 0, 'front'], R: [.02, .12, 'fist', 0, 'front'] }]] });
  }, { weg: .5, cam: [1000, 560, 1.04] });
  H.S([9, 'Wie'], 'klasse.t5', k => {
    const L = { k3: [0, -1], k5: [-.8, .9], k2: [1, -.4], k9: [-1, 0], k8: [0, 1], k6: [.9, -.8], k10: [0, 1], k1: [0, 1] };
    klasse(k, n => ({ look: L[n], noblink: true, emo: 'neutral', pitch: L[n][1] * .7, arms: n === 'k3' ? { L: HAENGT.L, R: [.5, -.78, 'fist', 0, 'mid'] } : HAENGT })); H.A(k, 'jule', JULE5, undefined, { zu: [-.9, 3], emo: 'tired', arms: H.ACHSEL });
  }, { weg: .5 });
  H.S(10, 'klasse.t5', k => {
    H.A(k, 'k5', ort('t5', 3.2, 1.3), undefined, { zu: JULE5, arms: HAENGT }); H.A(k, 'k6', ort('t5', 3.3, -.8), undefined, { zu: JULE5, arms: HAENGT });
    H.A(k, 'jule', ort('t5', 2.0, .1), undefined, { zu: [-.4, 3], emo: 'tired', arms: H.ACHSEL, noblink: true, look: [0, .1] });
  }, { weg: .5, scharf: [2.4, 6] });
  H.S([10, 'Zusammenzählen'], 'klasse.t4', k => {
    const z = k.w('zwei'); k.sfx('squeak', .6, .3); k.sfx('squeak', 1.0, .3); tafel(k, { z: [[.5, 0], [1.1, 1, 'lin']] });
    brandt(k, BRR, 125, { arms: { L: [.18, .93, 'relax'], R: [k.kf([[.45, .72], [.75, .6], [1.1, .42], [1.5, .42], [1.8, .6]]), k.kf([[.45, -.4], [.6, -.3], [.75, -.42], [.95, -.3], [1.5, -.35], [1.8, .1]]), 'grip', 0, 'mid'] }, hold: KREIDE });
    H.A(k, 'jule', ort('t4', 2.35, -1.15), 60, { emo: 'tired', arms: H.ACHSEL, look: [.6, -.1] });
  }, { weg: 0 });

  // ================================================================ Satz 11 bis 13: Und bei dir?
  H.S(11, 'klasse.t5', k => { // aus dem Kuehlschrank gesehen
    du(k, ort('t5', 1.65, 0), undefined, { zu: [-.9, 3], key: 1, arms: HINTEN, emo: 'curious', look: [0, .9], pitch: .6, tilt: [[0, 0], [.7, 0], [1.2, 6, 'io']], blinz: 1 });
    kuehl(k);
  }, { weg: .5, scharf: [1.9, 9] });
  const kuehl = k => k.draw(c => { const W = 1920, HO = 1080;
    c.save(); c.beginPath(); c.rect(-200, -200, W + 400, HO + 400); rr(250, 70, 1420, 1200, 70)(c); c.fillStyle = col('#c4dbe6'); c.fill('evenodd'); c.restore();
    c.beginPath(); rr(250, 70, 1420, 1200, 70)(c); c.lineWidth = 34; c.strokeStyle = col('#eef6fa'); c.stroke(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    shape(c, rr(-60, 985, W + 120, 260, 14), '#dca868', { lw: 9, shW: 30 });
    for (const [x, s, n] of [[1590, 9.6, 8], [960, 9.6, 9]]) { // von innen: links der 9 ist der Rand, rechts daneben die 8
      c.save(); c.translate(x, 1010); c.scale(s, s); const g = c.createRadialGradient(0, -14, 2, 0, -14, 17); P.draw(c, 'e5_ei', { nr: 0 }); g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(-9, -25, 18, 24); c.save(); c.scale(-1, 1); c.globalAlpha = .62; c.font = '10px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#8a3a20'); c.fillText(String(n), 0, -16); c.restore(); P.draw(c, 'eier_nest', { i: n * 7 }); c.restore(); }
  }, true);
  H.S(12, 'klasse.t4', k => {
    tafel(k); brandt(k, ort('t4', 2.6, 1.02), undefined, { zu: [-1.2, -.6], arms: ZEIGL, noblink: true });
  }, { weg: .7 });
  H.S([12, 'Was'], 'klasse.t5', k => {
    const z = [-3.0, -1.0], v = { k3: .1, k6: .22, k5: .05, k2: .3, k9: .35, k8: .15, k10: .3, k1: .2 }; const dreh = (n, p) => { const a = Math.atan2(3.3 - p[1], -.3 - p[0]) / D, b = Math.atan2(z[1] - p[1], z[0] - p[0]) / D; return [[v[n] || .1, a], [(v[n] || .1) + .55, b < a - 180 ? b + 360 : b, 'io']]; };
    for (const [n, x] of [['k10', .4], ['k1', -1.15]]) H.sitzt(k, n, [x, -3.08, 0], 90, .46, { tiefe: .1, kopf: [[v[n], 0], [v[n] + .4, 55, 'io']] });
    for (const [n, d, s] of REIHE.map(([n, d, s]) => [n, d, s + ({ k3: -.2, k6: -.3, k5: .2, k8: .35 }[n] || 0)]).sort((a, b) => b[1] - a[1])) { const p = ort('t5', d, s); H.A(k, n, p, dreh(n, p), { arms: HAENGT }); }
    H.A(k, 'jule', JULE5, dreh('jule', JULE5), { arms: H.ACHSEL, emo: 'tired' });
  }, { weg: .5 });
  H.S(13, 'klasse.t2', k => { an37(k);
    du(k, ort('t2', 2.25, -.85), undefined, { zu: [-.6, -2.0], key: 1, arms: HINTEN, noblink: true });
  }, { weg: .4, scharf: [3.6, 4] });

  // ================================================================ Satz 14: Das bleibt stehen
  H.S(14, 'klasse.t4', k => { // Rahmen, dann die Fuenfzig dreimal unterstrichen; beim dritten bricht die Kreide
    const ST = [.68, .98, 1.28], br = ST[2] + .2 * DRITTER; k.sfx('squeak', .05, .35); k.sfx('squeak', ST[0], .35); k.sfx('crack', br, .3);
    const ur = k.kf([[0, .83], [.5, 1, 'lin']]), us = ST.map((t, i) => Math.min(i === 2 ? DRITTER : 1, cl((k.t - t) / .2))), auf = (i, u) => [U[i][0][0] + (U[i][1][0] - U[i][0][0]) * u, U[i][0][1] + (U[i][1][1] - U[i][0][1]) * u];
    tafel(k); strich(k, RAHMEN, ur, 13); U.forEach((p, i) => strich(k, p, us[i], 10));
    // Kreidespitze: letzte Rahmenkante, hinueber zur Fuenfzig, drei Striche mit Rueckweg dazwischen
    const weg = [[0, 272, -238], [.5, 276, 214]]; ST.forEach((t, i) => { weg.push([t, ...auf(i, 0)], i === 2 ? [br, ...auf(i, DRITTER)] : [t + .2, ...auf(i, 1)]); }); const spitze = [1, 2].map(n => k.kf(weg.map((w, i) => i ? [w[0], w[n], 'lin'] : [w[0], w[n]]))), o = { welt: BRR, zu: [.5, .6] };
    const u = k.t - br, zk = u > 0 ? cl(u / .16) : 0, lang = p => ({ L: { p, s: 1.4, y: -46 } }); // nach dem Bruch zuckt die Hand zurueck und gibt den dritten Strich frei
    brandt(k, BRR, undefined, { zu: [.5, .6], noblink: true, tiefe: -.5, look: u > .2 ? [-.8, .5] : undefined, arms: { L: greift(k, 'brandt', 'L', anTafel(spitze[0] - 26 * zk, spitze[1] + 34 * zk), 'grip', o, [0, -88]), R: HAENGT.R }, hold: lang(u < 0 ? 'e5_kreide' : 'eier_rest') });
    if (u >= 0) { const q = k.p3(...anTafel(...auf(2, DRITTER))); k.draw(c => { c.save(); c.translate(q.x - 30 - 230 * u, q.y - 18 - 330 * u + 1150 * u * u); c.rotate(-.3 - 9 * u); c.scale(2.1, 2.1); P.draw(c, 'eier_stummel', {}); c.restore(); }, true); }
  }, { weg: .5 });
  H.S([14, 'können'], 'klasse.t4', k => {
    tafel(k); strich(k, RAHMEN, 1, 13); U.forEach((p, i) => strich(k, p, i === 2 ? DRITTER : 1, 10));
  }, { weg: 0, off: .28, cam: [[0, 960, 540, 1], [.9, 960, 540, 1.03, 'lin']] });
};
