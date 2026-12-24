// Kapitel 6 - acht: Dienstag, 19:50 bis 20:20 Uhr, Kreisverkehr am Abend. Papa ist nur im Handy zu hoeren (Licht im Takt).
// Kueche: Matti links am Tisch, Mama dahinter, DU neben ihr. Drinnen DU in Socken, Matti barfuss: ihre Schuhe stehen im Regal. Handy liegt auf dem Tisch.
module.exports = (S, T) => {
  const { P, shape, line, rr, ell, poly, smooth, col, INK, clamp } = T, { EMO } = require('../../engine/rig'), H = require('./_h')(S, T), { Z, A, gang } = H;
  // ---------- eigene Requisiten ----------
  P.reg('e6a_acht_handy', (c, o, t) => { // liegt auf dem Tisch, von schraeg vorn gesehen; Ursprung = Mitte
    const l = clamp(+o.leuchtet || 0); if (l) { c.save(); c.scale(1, .45); const g = c.createRadialGradient(0, 0, 20, 0, 0, 330); g.addColorStop(0, `rgba(200,232,255,${.8 * l})`); g.addColorStop(1, 'rgba(200,232,255,0)'); c.fillStyle = g; c.fillRect(-340, -340, 680, 680); c.restore(); }
    if (o.brummt) c.translate(Math.sin(t * 90) * 4, 0); const q = (x, y) => [x * (1 + y * .0012) - y * .0, y * .62];
    shape(c, poly([q(-112, -84), q(112, -84), q(112, 84), q(-112, 84)]), '#33344e', { lw: 9, sh: false }); shape(c, poly([q(-112, 84), q(112, 84), [122, 64], [-122, 64]]), '#22233a', { lw: 7, sh: false });
    c.save(); c.beginPath(); poly([q(-98, -70), q(98, -70), q(98, 70), q(-98, 70)])(c); c.clip(); c.fillStyle = col(o.foto ? '#5cc08a' : '#bfe6ff'); c.fillRect(-140, -70, 280, 140);
    if (o.foto) { c.save(); c.translate(-46, 6); c.scale(.23, .2); require('../../engine/rig2').kopf2(c, H.C.papa, { emo: 'happy', look: [0, 0], pitch: 0, talk: 0, ruhig: 1, noblink: 1, freezeFace: 1 }, 1, 0); c.restore(); }
    c.save(); c.translate(o.foto ? 48 : 0, 0); c.scale(1, .72); shape(c, rr(-40, -42, 72, 30, 6), '#ffffff', { lw: 6, sh: false }); shape(c, rr(32, -35, 8, 16, 3), '#ffffff', { lw: 5, sh: false }); c.fillStyle = col('#3fae6c'); c.fillRect(-35, -37, 61, 20); H.tx(c, '98', -2, 24, 62, INK); c.restore();
    c.restore(); });
  P.reg('e6a_acht_butter', c => { shape(c, ell(0, -8, 108, 22), '#fffaf0', { lw: 8, shW: 8 }); shape(c, poly([[-66, -60], [40, -60], [40, -14], [-66, -14]]), '#ffe071', { lw: 8, shW: 12 }); shape(c, poly([[-66, -60], [-40, -80], [64, -80], [40, -60]]), '#fff0a8', { lw: 7, sh: false }); shape(c, poly([[40, -60], [64, -80], [64, -34], [40, -14]]), '#f0c94e', { lw: 7, sh: false }); line(c, [[-36, -58], [-36, -16]], 5, '#e0b83e'); });
  // ---------- Helfer ----------
  const blick = (k, L) => [k.kf(L.map(q => [q[0], q[1]])), k.kf(L.map(q => [q[0], q[2]]))]; // [[t, x, y], ...]
  const RE = [.18, .93, 'relax'];
  // Fenster und Tuer noch ohne Licht, bis der Stecker steckt
  const FEN = [[2.03, .95, 3.73, 2.35], [2.08, 3.5, 3.68, 5.02], [-2.77, 3.5, -1.47, 4.95], [-2.87, .95, -1.37, 2.35], [-.4, 3.5, .4, 4.95], [-.47, .3, .47, 2.32]];
  const dunkel = (k, bis = 1e9) => { if (k.t >= bis) return; k.draw(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#4a4678'; const q = L => { c.beginPath(); L.forEach((p, i) => { const s = k.p3(...p); i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y); }); c.closePath(); c.fill(); };
    for (const [a, b, d, e] of FEN) q([[a, -.02, b], [d, -.02, b], [d, -.02, e], [a, -.02, e]]); for (const y of [2, 5]) for (const z of [.95, 3.5]) q([[-3.64, y - .5, z], [-3.64, y + .5, z], [-3.64, y + .5, z + 1.35], [-3.64, y - .5, z + 1.35]]); }); };
  const seil = (k, L, o = {}) => k.draw(c => { const s = L.map(p => Array.isArray(p) ? k.p3(...p) : p), m = s.reduce((a, p) => a + p.ppm, 0) / s.length, d = (o.dick || .035) * m, w = smooth(s.map(p => [p.x, p.y])); c.lineCap = c.lineJoin = 'round'; for (const [b, f] of [[d + 6, INK], [d, '#ff9a2e']]) { c.beginPath(); s.forEach((p, i) => { if (!i) c.moveTo(p.x, p.y); else if (i < s.length - 1) c.quadraticCurveTo(p.x, p.y, (p.x + s[i + 1].x) / 2, (p.y + s[i + 1].y) / 2); else c.lineTo(p.x, p.y); }); c.lineWidth = b; c.strokeStyle = col(f); c.stroke(); } });
  const auto = (k, y, x0, v, i, o = {}) => k.prop('e6_auto', { welt: [[0, x0, y], [6, x0 + 6 * v, y, 'lin']], f: H.AUTOF[i % 6], fahrer: 'fahrer' + (i % 6 + 1), lampen: 1, v, ...o });
  const verkehr = (k, v0 = 0) => { for (let i = 0; i < 4; i++) auto(k, 12.2, 3.5 - i * 7.2 + v0, 4.6, i + 2); for (let i = 0; i < 4; i++) auto(k, 9.25, -1.2 - i * 6.4 + v0, 5.2, i); };
  const HY = [1.82, .84, .76];
  const handy = (k, o = {}) => k.prop('e6a_acht_handy', { welt: HY, s: .62, schatten: 0, foto: 1, leuchtet: .35 + .65 * H.stimme(k, 'PAPA'), ...o });
  const butter = k => k.prop('e6a_acht_butter', { welt: [2.18, .92, .75], s: .5, schatten: 0 });
  // Plaetze am Tisch
  const matti = (k, o = {}) => H.sitzt(k, 'mattib', [1.0, .66], -8, { z: .42, arms: { L: [.0, .62, 'relax', 0, 'front', undefined, .5], R: [.0, .62, 'relax', 0, 'front', undefined, .5] }, look: [.6, .4], pitch: .15, ...o });
  const mama = (k, o = {}) => A(k, 'mama', [1.7, 1.38], -95, { look: [.2, .7], pitch: .3, ...o });
  const du = (k, o = {}) => A(k, 'du13o', [2.3, 1.42], -115, { look: [-.5, .6], pitch: .3, ...o });

  // Arm ueber den Tisch, in der Einstellung gezeichnet (die Figurenarme reichen nicht so weit): von Schulter a zur Hand b (beides Weltpunkte), Hand sitzt immer am Aermelende
  const mische = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const griff = (k, a, b, f, haut, o = {}) => k.draw(c => { const { dick = .1, bieg = .06, finger } = o, p = k.p3(...a), q = k.p3(...b), m = q.ppm, d = dick * m, e = [(p.x + q.x) / 2 + (o.quer || 0) * m, (p.y + q.y) / 2 + bieg * m], w = Math.atan2(q.y - e[1], q.x - e[0]), g = d / 46, h = [q.x - Math.cos(w) * 40 * g, q.y - Math.sin(w) * 40 * g], L = Math.max(5, d * .09);
    const zug = (b, F, dx = 0, dy = 0) => { c.beginPath(); c.moveTo(p.x + dx, p.y + dy); c.quadraticCurveTo(e[0] + dx, e[1] + dy, h[0] + dx, h[1] + dy); c.lineWidth = b; c.strokeStyle = col(F); c.stroke(); };
    c.lineJoin = 'round'; c.lineCap = 'round'; zug(d + L * 1.6, INK); zug(d, shade(f, -.14)); zug(d * .7, f, -Math.sin(w) * -d * .12, -Math.cos(w) * d * .12); zug(d * .16, shade(f, .22), Math.sin(w) * d * .24, -Math.abs(Math.cos(w)) * d * .24);
    c.save(); c.translate(q.x, q.y); c.rotate(finger ? w : clamp(w, -.5, .5) * .6); c.scale(g, g); const lw = L / g;
    if (finger) { for (const y of [-9, 9]) { line(c, [[8, y], [48, y * .8]], 13 + lw * 1.5); line(c, [[8, y], [48, y * .8]], 13, haut); } shape(c, smooth([[-34, -20], [-6, -26], [16, -18], [18, 16], [-4, 25], [-34, 20]]), haut, { lw, shW: 6 }); line(c, [[-10, 22], [12, 32], [24, 26]], 11 + lw * 1.5); line(c, [[-10, 22], [12, 32], [24, 26]], 11, haut); }
    else { shape(c, smooth([[-34, -10], [-22, -27], [6, -32], [34, -24], [47, -4], [38, 14], [4, 19], [-26, 14]]), haut, { lw, sh: false }); for (const x of [0, 15, 29]) line(c, [[x, 1], [x + 3, 14]], lw * .7); }
    c.rotate(finger ? 0 : (w - clamp(w, -.5, .5) * .6)); shape(c, rr(-48, -27, 17, 54, 7), shade(f, .1), { lw, sh: false }); c.restore(); });
  const WEG = [-.02, .6, 'relax', 0, 'back'], PET = '#1f7f8c', TOP = H.C.matti.top || '#4fae5c';
  const mdeckt = (k, u = 1) => griff(k, [1.92, 1.32, 1.02], [...mische([2.02, 1.16, .79], [HY[0] + .02, HY[1] + .02, HY[2] + .035], u).slice(0, 2), .79 + .11 * Math.sin(u * Math.PI)], PET, H.C.mama.skin, { dick: .11 });

  // 1 Regelbild am Abend: Mama geht mit der Kabeltrommel los, Autos bremsen
  Z(1, 'kreisel_n_tot', k => {
    dunkel(k);
    const m = gang(k, 'mama', [1.5, -1.6], [2.9, -3.0], -.4, 2.0, { arms: { L: [.2, .8, 'fist'], R: [.2, .85, 'grip'] } });
    k.prop('e6_kabeltrommel', { welt: [[0, 1.98, -1.75], [1.6, 3.2, -2.97, 'lin']], hoch: .06, s: 1.15, spin: [[0, 0], [1.6, 420, 'lin']] });
    seil(k, [[.05, -.3, .33], [.4, -1.1, .05], [1.3, -1.5, .02], [2 + k.t * .75, -1.8 - k.t * .75, .5]]);
    k.prop('e6_auto', { welt: [[0, -4.6, -6.5], [.9, -2.2, -6.5, 'out']], f: H.AUTOF[0], fahrer: 'fahrer1', bremst: 1, lampen: 1 });
    k.prop('e6_auto', { welt: [[0, 6.6, -6.5], [1.4, 12, -6.5, 'lin']], f: H.AUTOF[2], fahrer: 'fahrer3', lampen: 1 });
    k.sfx('engine', 0, .4);
  }, { mood: 'gemuetlich' });

  // 2 Kabel laeuft nach rechts aus dem Bild und ruckt; DU haelt das Hausende
  const KAB = z => [[1.15, -2.5, .02], [2.2, -2.5 + z, .02], [4.0, -2.4 - z, .02], [6.4, -3.2, .02], [9.5, -4.6, .02]];
  const DP = [.5, -2.3], duK = (k, o = {}) => A(k, 'du13s', DP, -85, { arms: { L: [.05, .5, 'grip', 0, 'front', undefined, .6], R: [.3, .42, 'grip', 0, 'front', undefined, .6] }, ...o });
  const steck = (k, d, u) => { // u 0..1: Stecker und Dose zusammen
    const a = d.handL, b = d.handR, m = d.ppm || 180, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; k.draw(c => { const g = m / 400 * 1.6, luecke = 62 * (1 - u); c.save(); c.translate(x, y); c.scale(g, g); shape(c, rr(6 + luecke, -34, 92, 68, 16), '#ff9a2e', { lw: 13, sh: false }); c.save(); c.translate(-70 - luecke * .6, 0); P.draw(c, 'e6_stecker', {}, 0); c.restore(); c.restore(); }); };
  const haus = (k, d) => seil(k, [[.0, -.15, .34], [.02, -.75, .34], [.05, -1.15, .03], [.2, -1.8, .02], { x: d.handL[0] - .1 * d.ppm, y: d.handL[1], ppm: d.ppm }]);
  Z([1, 'Kabeltrommel'], 'kreisel_n_halb', k => {
    dunkel(k); const r = clamp((k.t - .75) / .12) * (1 - clamp((k.t - .95) / .5)); 
    const d = duK(k, { blick: -75, lean: 9 * r, look: [.7, 0] }); d.ppm = d.ppm || k.p3(...DP, 0).ppm; haus(k, d);
    seil(k, [{ x: d.handR[0] + .12 * d.ppm, y: d.handR[1], ppm: d.ppm }, ...KAB(.28 * (1 - clamp((k.t - .7) / .15)))]); steck(k, d, 0); k.sfx('swish', .1, .3);
  }, { weg: .5, cam: [1180, 640, 1.06] });
  Z(2, 'kreisel_n_halb', k => {
    dunkel(k); const d = duK(k, { blick: -90, look: blick(k, [[0, .8, 0], [.7, .8, 0], [.9, .1, .1], [1.3, .1, .1], [1.5, .8, 0]]), lean: 2 * Math.sin(k.t * 2.2) }); d.ppm = d.ppm || k.p3(...DP, 0).ppm; haus(k, d); seil(k, [{ x: d.handR[0] + .12 * d.ppm, y: d.handR[1], ppm: d.ppm }, ...KAB(.1 * Math.sin(k.t * 5) * Math.exp(-k.t))]); steck(k, d, 0);
  }, { weg: [.3, .55, 'lin'], cam: [1080, 650, 1.14] });
  Z([2, 'Hätten'], 'kreisel_n_halb', k => {
    dunkel(k, .55); const d = duK(k, { blick: -88, look: blick(k, [[0, 0, .6], [.6, 0, .6], [.8, .8, 0]]), pitch: [[0, .3], [.7, 0], [.85, .35], [1.05, 0]] }); d.ppm = d.ppm || k.p3(...DP, 0).ppm; haus(k, d); seil(k, [{ x: d.handR[0] + .12 * d.ppm, y: d.handR[1], ppm: d.ppm }, ...KAB(0)]); steck(k, d, clamp((k.t - .4) / .14)); k.sfx('click', .54, .6);
  }, { weg: .55, cam: [1000, 745, 1.2] });

  // 5 Handy brummt auf die Butter zu
  Z(3, 'kueche_kn_e6atisch', k => {
    matti(k, { emo: 'neutral' }); butter(k); handy(k, { welt: [[0, 1.55, .72, .76], [3.6, 1.95, .86, .76, 'lin']], brummt: k.t < 3.4, leuchtet: .55 + .35 * Math.sin(k.t * 7) }); H.uhr(k, '20:00', .15); k.sfx('ding', .8, .5);
  }, { cam: [990, 560, 1.12] });
  // 6 EIN Bild: Ladekabel und Hausschuhe
  const regal = k => { for (const [n, x, b] of [['e6_schuhe_mama', -2.2, .15], ['e6_skischuhe', -1.72, .19], ['e6_stiefel', -1.17, .16]]) { k.draw(c => { const p = k.p3(x + .02, .95, .13); c.beginPath(); c.ellipse(p.x, p.y, b * p.ppm, .035 * p.ppm, 0, 0, 7); c.fillStyle = 'rgba(40,14,30,.5)'; c.filter = 'blur(5px)'; c.fill(); c.filter = 'none'; }); k.prop(n, { welt: [x, .95, .13], s: .62, tiefe: -.1, schatten: 0 }); } };
  const kabelW = (k, a = 28) => k.prop('e6_ladekabel', { welt: 'steckdose', s: .62, tiefe: -.55, schatten: 0, unten: 1.2, ende: [70 + Math.sin(k.t * 3.4) * a * Math.exp(-k.t * .4), 168] });
  Z([3, 'Das'], 'flur_a_schuhe', k => { regal(k); kabelW(k); k.prop('e6_hausschuhe', { welt: 'hausschuhe', s: .8 }); });

  // 7-9 Papa im Handy
  Z(4, 'kueche_kn_e6atischg', k => { mama(k, { emo: 'smile' }); du(k); matti(k); butter(k); handy(k); }, { mood: 'ruhig' });
  Z([4, 'Zuletzt'], 'kueche_kn_e6atisch', k => { mama(k, { emo: 'smile' }); du(k, { emo: 'neutral' }); k.prop('e6a_acht_butter', { welt: [2.3, .95, .75], s: .5, schatten: 0 }); handy(k, { welt: [2.0, .82, .76] }); matti(k, { arms: { L: WEG, R: RE } }); const x = k.kf([[0, 1.44], [.2, 1.44], [.9, 1.53]]); griff(k, [1.12, .56, .72], [x - .15, .4, .81], TOP, H.C.matti.skin, { dick: .085 }); k.prop('e6_holzlaster', { welt: [x, .38, .75], s: .8, schatten: 0 }); }, { cam: [900, 540, 1.12] });
  Z(5, 'kueche_kn_e6atischg', k => { mama(k, { emo: 'smile', pitch: [[0, .2], [1.0, 0]], look: blick(k, [[0, 0, .6], [.9, 0, .6], [1.1, -1, -.1]]), noblink: true }); du(k); matti(k); butter(k); handy(k); }, { cam: [1200, 470, 1.2] });
  Z(6, 'kueche_kn_fen', k => { verkehr(k); k.sfx('engine', 0, .4); }, { cam: [960, 585, 1.1] });
  Z(7, 'kueche_kn_fen', k => { verkehr(k, 2); A(k, 'mama', [.86, 1.05], -125, { emo: 'deadpan', look: [-.5, .1], noblink: true }); });
  // 8-10 Hand drauf, Fluestern
  Z(8, 'kueche_kn_e6atisch', k => { matti(k); mama(k, { emo: 'deadpan', arms: { L: RE, R: WEG } }); du(k); butter(k); handy(k); mdeckt(k, k.kf([[0, 0], [.4, 0], [.9, 1]])); k.sfx('plopp', .95, .3); });
  Z(9, 'kueche_kn_e6atischg', k => { du(k); mama(k, { look: [.6, 0], pitch: 0, arms: { L: RE, R: WEG } }); handy(k); mdeckt(k); });
  Z(10, 'kueche_kn_e6atisch', k => { const u = k.l(11); mama(k, { emo: 'deadpan', look: [.7, .1], pitch: 0, arms: { L: RE, R: WEG } }); du(k, { arms: [[0, 'down'], [u - .15, 'shrug']] }); butter(k); handy(k); mdeckt(k); }, { cam: [860, 500, 1.15] });
  Z(12, 'kueche_kn_fen', k => { k.prop('e6_schulbus', { welt: [[0, -3, 9.25], [1.6, 7, 9.25, 'lin']], fahrer: 'busfahrer', lampen: 1 }); A(k, 'mama', [.86, 1.05], -125, { emo: 'deadpan', look: blick(k, [[0, .2, .1], [.3, -1, 0]]), kopf: [[.1, 0], [.5, -28]], noblink: true }); const u = (k.t - .35) / .95; if (u > 0 && u < 1) k.draw(c => { const x = 500 + 1400 * u, g = c.createLinearGradient(x - 380, 0, x + 380, 0); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(.35, 'rgba(255,60,40,.27)'); g.addColorStop(.65, 'rgba(255,60,40,.27)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }); });
  Z(13, 'kueche_kn_fen', k => { verkehr(k, 1); A(k, 'mattib', 'hocker', 100, { blick: [[0, 100], [1.3, 100], [2.0, -20]], legs: 'stand' }); }, { cam: [1060, 590, 1.18] });
  Z(14, 'kueche_kn_e6atisch', k => { mama(k, { look: [-.6, .5], arms: { L: RE, R: WEG } }); du(k, { look: [-.8, .3] }); butter(k); handy(k); mdeckt(k); matti(k, { blick: -25, noblink: true, look: [.6, -.2], pitch: 0, arms: { L: WEG, R: RE } }); { const u = k.kf([[0, 0], [.12, 0], [.6, 1]]); griff(k, [1.12, .56, .72], [...mische([1.42, .5], [HY[0] - .04, HY[1] - .02], u), .775 + .08 * u + .05 * Math.sin(u * Math.PI)], TOP, H.C.matti.skin, { dick: .085 }); } }, { cam: [860, 560, 1.12] });

  // 15-16 Kissen und Tuerspalt
  // Schlafbild wie in Kap. 3 (dort geprueft), hier ohne Stiefel: die stehen im Regal
  const { shade } = T, SCHLAF = { kopf: [-2.08, 1.72, .585], s: 1.1, rot: 4, kragen: -1.55, saum: -.665, decke: '#58b368' };
  const flaeche = (k, c, w, f, lw = 0) => { const p = w.map(q => k.p3(...q)); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); if (f) { c.fillStyle = col(f); c.fill(); } if (lw) { c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } };
  const mix = (a, b, u) => a + (b - a) * u, reihe = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const schlafbild = (k, wer = {}, leer) => { // wer: Werte fuer den Schlaefer (emo, mund); leer: 1 = niemand drin
    const h = z => leer ? .665 + (z - .665) * .05 : z;
    const atem = leer ? 0 : Math.sin(k.t * 2.4) * .0075, { kragen: K, saum: E, decke: F } = SCHLAF, vonrechts = k.p3(-.62, 1.86, .5).x > k.p3(-.9, 1.86, .5).x && k.p3(-.585, 1.36, .3).x < k.p3(-.585, 2.36, .3).x, L = Math.max(4.5, k.p3(-1.3, 1.5, .6).ppm * .0085);
    if (!leer) H.schlaeft(k, 'matti', { welt: SCHLAF.kopf, s: SCHLAF.s, rot: SCHLAF.rot, tief: 20, tiefe: -.3, ...wer });
    k.draw(c => { c.save();
      if (vonrechts) { c.beginPath(); c.rect(-400, -400, 2800, 1900); const q = [[-.585, 1.36, .645], [-.64, 1.36, .645], [-.64, 1.36, -.02], [-.585, 1.36, -.02], [-.585, 2.36, -.02], [-.585, 2.36, .655], [-.62, 2.36, .66]].map(p => k.p3(...p)); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip('evenodd'); for (const y of [1.4, 2.32]) { const p = k.p3(-.62, y, .68); c.beginPath(); c.rect(-400, -400, 2800, 1900); c.arc(p.x, p.y, .046 * p.ppm, 0, 7); c.clip('evenodd'); } } // Fussteil bleibt vorn
      const zr = u => h(mix(1.1, .73, Math.pow(u, .85)) - .03 * Math.pow(u, 6) + atem * (1 - .7 * u));
      c.save(); { const p = reihe(16, u => k.p3(mix(K, E, u), 1.8, zr(u))), e = p[16]; c.beginPath(); c.moveTo(p[0].x, -500); p.forEach(q => c.lineTo(q.x, q.y)); c.lineTo(e.x + 400, e.y); c.lineTo(e.x + 400, -500); c.closePath(); c.clip(); } // unter der Decke nichts von den Stiefeln
      c.restore();
      const yr = 1.8, X = u => mix(K, E, u), wel = (u, a) => Math.sin(u * 21) * a;
      const ruecken = reihe(16, u => [X(u), yr, zr(u)]), vorn = reihe(16, u => [X(u), 1.34, .66 + wel(u, .006) + atem * .5]), unten = reihe(16, u => [X(u) + wel(u, .004), 1.325, .33 + wel(u, .014)]), hinten = reihe(8, u => [X(u * .88), 2.34, h(mix(.8, .585, u))]);
      const kragenW = [[K, 1.34, .66], [K - .05, 1.5, h(.87)], [K - .035, 1.68, h(1.01 + atem)]], saumW = [[E, 1.68, .7], [E, 1.5, .68], [E, 1.34, .655]];
      if (vonrechts) { flaeche(k, c, [[-1, 1.35, .645], [-.6, 1.35, .645], [-.6, 2.36, .645], [-1, 2.36, .645]], shade(F, -.3)); flaeche(k, c, [[-1, 1.34, .65], [-.6, 1.34, .65], [-.6, 1.34, .36], [-1, 1.34, .34]], shade(F, -.38)); } // gebaute blaue Decke am Fussteil verdecken
      flaeche(k, c, [...ruecken, ...hinten.reverse()], shade(F, -.1));
      const umriss = [...ruecken, ...saumW, ...unten.slice().reverse(), ...kragenW]; flaeche(k, c, umriss, F);
      c.save(); { const p = umriss.map(q => k.p3(...q)); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.clip(); }
      flaeche(k, c, [...vorn, ...unten.slice().reverse()], shade(F, -.17)); flaeche(k, c, [...reihe(12, u => [X(u), yr, zr(u) + (leer ? 0 : .02)]), ...reihe(12, u => [X(1 - u), 1.62, zr(1 - u) - (leer ? 0 : .06)])], shade(F, .13));
      for (const u of [.36, .68]) { const w = [[X(u), yr, zr(u)], [X(u) - .035, 1.55, zr(u) - .1], [X(u) - .01, 1.34, .66], [X(u) + .02, 1.325, .35]].map(q => k.p3(...q)); line(c, smooth(w.map(q => [q.x, q.y])) && w.map(q => [q.x, q.y]), L * .8, shade(F, -.25)); }
      flaeche(k, c, [[K, yr, zr(0) + .03], ...kragenW.slice().reverse(), [K, 1.32, .3], [K + .13, 1.32, .3], [K + .13, 1.34, .66], [K + .08, 1.5, h(.87)], [K + .1, 1.68, h(1.0 + atem)], [K + .13, yr, zr(.17) + .03]], shade(F, .55), L); c.restore();
      flaeche(k, c, umriss, null, L); c.restore(); }, true);
  };
  // Lider fallen in Stufen zu
  for (const [n, l] of [[1, .9], [2, 1.5], [3, 2.1]]) EMO['e6a_lid' + n] = { ...EMO.tired, lid: l }; EMO.e6a_kraus = { eyes: 'half', brow: [-9, -24], mouth: 'flat' };
  const schwelle = k => k.draw(c => { flaeche(k, c, [[.04, 2.38, .001], [.89, 2.38, .001], [.89, 2.62, .001], [.1, 2.62, .001]], '#b8622a'); flaeche(k, c, [[.04, 2.41, DHO - .035], [.89, 2.41, DHO - .035], [.89, 2.38, DHO + .01], [.04, 2.38, DHO + .01]], '#f2b84a'); }, true), DHO = 2.1;
  const kissen = (k, l, o = {}) => { schlafbild(k, { emo: 'tired', mund: 0, ...o }); k.prop('e6_handy', { welt: [-1.76, 1.24, .74], s: .66, rot: -24, schatten: 0, foto: 1, leuchtet: l === undefined ? .15 + .85 * H.stimme(k, 'PAPA') : l }); };
  const lausch = (k, o = {}) => { schwelle(k); schlafbild(k, { emo: 'tired', mund: 0 }); A(k, 'du13o', [.4, 2.0], -75, { kopf: 32, lean: -7, look: [-.8, .3], arms: { L: [.42, -.62, 'palm', 0, 'front', undefined, .1], R: RE }, noblink: true, ...o }); };
  Z(15, 'zimmer_ma_bett', k => { const u = k.t - (k.w('Papa') || 1.7); kissen(k, u < 0 ? .12 : .2 + .75 * Math.abs(Math.sin(u * 9) * Math.sin(u * 3.7 + .6))); }, { weg: [0, 1, 'lin'], cam: [860, 500, 1.12] });
  Z([15, 'Du'], 'zimmer_ma_tuer', k => { lausch(k); k.sfx('creak', .1, .2); });
  Z(16, 'zimmer_ma_tuer', k => { const t0 = k.w('Pferd'); lausch(k, { emo: [[0, 'neutral'], [t0 + .1, 'e6a_kraus']], tilt: [[0, 0], [t0 + .1, 0], [t0 + .5, 9]], look: blick(k, [[0, -.8, .3], [t0, -.8, .3], [t0 + .2, .1, -.5]]) }); }, { cam: [1040, 480, 1.2] });
  Z([16, 'Dass'], 'zimmer_ma_bett', k => { const n = Math.floor((k.t - .8) / .06); kissen(k, undefined, { emo: n < 0 ? 'tired' : n < 3 ? 'e6a_lid' + (n + 1) : 'sleep' }); }, { weg: [.2, .9, 'lin'], cam: [820, 480, 1.2] });
  // 17 Karte
  const karte = (k, schatten) => { k.prop('e6_karte', { welt: 'karte', orte: 2, tiefe: -.2 }); const p = k.p3(-1.2 + 146 / 400, 2.36, 1.6 + 10 / 400); k.prop('e6_holzlaster', { at: [p.x, p.y, p.ppm], s: .5 }); if (schatten) schatten(p); };
  Z(17, 'zimmer_ma_karte', k => karte(k, () => k.draw(c => { c.globalCompositeOperation = 'multiply'; const m = k.p3(-1.2, 2.36, 1.6), v = (-.5 + .16 * k.t) * m.ppm, g = c.createLinearGradient(m.x + v, 0, m.x + v + .4 * m.ppm, 0); g.addColorStop(0, 'rgba(96,88,150,0)'); g.addColorStop(1, 'rgba(96,88,150,.75)'); c.fillStyle = g; c.fillRect(0, -100, 2100, 1300); })), { cam: [[0, 960, 540, 1], [2.4, 975, 535, 1.05, 'lin']] });
  Z([17, 'Darauf'], 'zimmer_ma_karte', k => { karte(k); k.sfx('tock', .1, .3); }, { cam: [[0, 1010, 520, 1.14], [2.4, 1040, 505, 1.2, 'lin']] });
  // 18 Hausschuhe
  const paar = (k, u) => { k.prop('e6_hausschuhe', { welt: [-1.98, .62, 0], s: .8, einzeln: 1, schatten: .4 }); k.prop('e6_hausschuhe', { welt: [-1.6 - .1 * u, .5 + .1 * u, 0], s: .8, einzeln: 1, rot: 11 * (1 - u), schatten: .4 }); };
  Z(18, 'flur_a_schuhe', k => { regal(k); kabelW(k, 18); paar(k, 0); }, { cam: [[0, 960, 545, 1.02], [2.2, 960, 590, 1.1, 'lin']] });
  Z([18, 'Mama'], 'flur_a_schuhe', k => { regal(k); kabelW(k, 14); const u = k.kf([[0, 0], [.92, 0], [1.16, 1]]), x = k.kf([[0, -.35], [.5, -1.16, 'lin'], [1.42, -1.16], [1.98, -.2, 'lin']]), g = k.kf([[0, 0], [.5, 0], [.84, 1], [1.2, 1], [1.5, 0]]); paar(k, u);
    A(k, 'mama', [[0, -.35, .3], [.5, -1.16, .3, 'lin'], [1.42, -1.16, .3], [1.98, -.2, .3, 'lin']], 180, { blick: [[0, 180], [1.4, 180], [1.65, 0]], legs: [[0, 'walk'], [.5, 'stand'], [1.42, 'walk']], arms: { L: WEG, R: WEG }, lean: 8 * g });
    griff(k, [x - .02 - .1 * g, .28, 1.12 - .08 * g], mische([x - .06, .26, .66], [-1.56 - .1 * u, .44, .2], g), PET, H.C.mama.skin, { dick: .1, bieg: 0, quer: -.03 * g, finger: 1 }); }, { cam: [960, 610, 1.12] });
};
