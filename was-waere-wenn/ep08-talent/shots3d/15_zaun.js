// Kapitel 15 "zaun" (Teil C): Do 16:15 bis 16:35. EDDA traegt DUs Talent (Ruhekreis um sie), DU traegt Gruen und ruft es ueber den Platz.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 15), { Z, A, RE, LI, PL } = H, C = require('./_teil_c')(H, T), { P, shape, line, ell, smooth, clamp } = T;
  const gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }, RUHT = [.18, .93, 'relax'], E0 = [-2.25, 2.95], GEL = { L: [.1, -.16, 'grip', 0, 'front', undefined, .55], R: [.1, -.16, 'grip', 0, 'front', undefined, .55] };
  // Schiebermuetze in der Hand (WELT, Ursprung = Schirm)
  P.reg('e8c_muetze', c => { shape(c, smooth([[-8, 0], [-30, 14], [-92, 18], [-118, -6], [-96, -40], [-40, -46], [-4, -22]]), '#5a4a3a', { lw: 7, shW: 14 }); shape(c, smooth([[-34, 12], [4, 4], [24, 12], [0, 20], [-30, 20]]), '#4a3c2e', { lw: 6, sh: false }); });

  // Sonnenscheibe wie C.sonne, sinkt aber wirklich hinter die Daecher (Tiefenbild); der Schein liegt darueber
  const HIMMEL = 5e5;
  const sonne = (k, z) => k.draw(c => { const q = k.p3(-118, 260, z), zb = k.zb || (k.q3 && k.q3.tiefe ? k.q3.tiefe().z : null), r = Math.ceil(11 * q.ppm), w = 2 * r + 4, x0 = Math.round(q.x) - r - 2, y0 = Math.round(q.y) - r - 2;
    const b = H.E8.leinwand(w, w), g = b.getContext('2d'); g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(r + 2, r + 2, r, 0, 7); g.fill();
    if (zb) { const im = g.getImageData(0, 0, w, w), a = im.data; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0; if (X < 0 || Y < 0 || X >= 1920 || Y >= 1080 || zb[Y * 1920 + X] < HIMMEL) a[(y * w + x) * 4 + 3] = 0; } g.putImageData(im, 0, 0); }
    c.drawImage(b, x0, y0); H.schein(c, q.x, q.y, 44 * q.ppm, '#ffd88c', .55); });

  // ---------- Leute: feste Plaetze im ganzen Kapitel ----------
  // Die elf (Halbkreis um EDDA, ELF aus sets/fahrten/e8_rummel.py), alle in 2,40 m
  // je [Name, d, e, Startzahl]: d nach rechts, e nach hinten, gesehen vom Zaun (t_fern): so stehen elf Koepfe nebeneinander, Dutt und Krone nicht hinter EDDA
  const ELF = [['m9', -2.25, -.45, 13], ['m17', -1.95, 1.0, 9], ['m3', -1.6, .1, 3], ['m11', -1.27, 1.5, 6], ['m6', -.92, .5, 10], ['m2', -.6, 1.78, 4], ['m22', .36, 1.85, 16], ['m5', .9, 1.98, 11], ['m12', .85, .6, 1], ['m8', 1.48, 1.82, 5], ['m20', 1.4, .74, 2]].map(([n, d, e, saat]) => { const x = E0[0] + .9 * d + .43 * e, y = E0[1] - .43 * d + .9 * e; return { n, d, welt: [x, y, y > 3.9 && x > -2.2 ? .3 : 0], blick: d < 0 ? -102 - 22 * d : -90 - 24 * d, saat }; }); // hinten auf dem Podest (z .3) schauen sie ueber die vorderen
  const NAH = ELF.filter(e => e.n !== 'm6'); // in EDDAs Nahen ohne den Nachbarn direkt hinter ihr: seine Hand saehe aus wie ihre dritte
  // zweite Schlange vor dem Mandelstand, weit draussen: dort wird geschubst
  const STAND = [['m1', 4.9, 3.1, 70], ['m7', 4.1, 2.75, 40], ['m10', 5.3, 2.2, 95], ['m13', 4.2, 1.7, 60], ['m16', 5.6, 1.25, 110], ['m21', 4.4, .9, 70], ['m23', 5.9, .2, 100]].map(([n, x, y, blick], i) => ({ n, welt: [x + .05 * Math.sin(i * 9), y, 0], blick, saat: i * 3 + 2 }));
  const schubs = (k, L) => L.map((e, i) => { const s = Math.max(0, Math.sin(k.wt * 4.2 + i * 2.1)), z = Math.max(0, Math.sin(k.wt * 4.2 + i * 2.1 - 2.1)); return { ...e, welt: [e.welt[0] + .16 * s - .08 * z, e.welt[1] + .12 * s, 0], lean: 17 * s - 11 * z }; });
  const edda = (k, { griff, ...o } = {}) => { C.tritt(k); const f = A(k, 'eddaf', [E0[0], E0[1], C.TRITT], -80, { grau: 1, arms: GEL, emo: 'worried', ...o }); if (griff) finger(k, f); return f; };
  // Finger vorn ueber dem gelben Rohr (Rohr y 2.6, Oberkante z 1.05): die Rig-Hand liegt dahinter
  const finger = (k, f) => { const a = k.p3(-3, 2.6, 1.02), b = k.p3(-1.5, 2.6, 1.02); for (const [seite, haut] of [['rechts', H.GRAU], ['links', '#7a4a2e']]) { const x = f[seite][0], u = (x - a.x) / (b.x - a.x), y = a.y + (b.y - a.y) * u, m = (a.ppm + b.ppm) / 2 / 400; k.draw(c => { c.save(); c.translate(x, y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(m, m); shape(c, T.rr(-42, -36, 84, 30, 14), haut, { lw: 4.5, shW: 4 }); for (let i = 0; i < 4; i++) shape(c, T.rr(-40 + i * 20, -27, 21, 42 - Math.abs(i - 1.5) * 4, 10), haut, { lw: 4, shW: 3 }); c.restore(); }); } };
  const menge = (k, L, o = {}, ed = {}) => { let r; H.ruhe(k, L.map(e => ({ ...e, ...o })), E0, { vorn: [{ welt: [...E0, 0], fn: q => (r = edda(q, ed)) }] }); return r; };
  const leer = (k, buegel = 1) => H.gondel(k, [.35, 5, .3], [], { buegel });
  const koschel = (k, o = {}) => A(k, 'koschel', PL.RU.KOSCHEL.welt, -110, { emo: 'smile', arms: { [RE]: [.3, .5, 'open', 0, 'front', undefined, .5], [LI]: RUHT }, ...o });

  // ---------- 1 ----------
  Z(1, 'RU.t_tot', k => { sonne(k, 44); leer(k); H.tiefSort(k, [...ELF, ...STAND], e => e.welt).forEach(e => A(k, e.n, e.welt, e.blick, { talk: false })); edda(k); koschel(k, { talk: false }); }, { mood: 'ruhig' });
  Z([1, 'Ohne'], 'RU.t_einst', k => {
    leer(k); koschel(k, { talk: false }); menge(k, ELF, { schlag: .07 }, { schlag: .07, emo: [[0, 'worried'], [k.d * .55, 'sad']], look: [.3, .2], pitch: .15 });
  }, { cam: [760, 560, 1.12] });
  Z([1, 'keiner'], 'RU.t_stand', k => { koschel(k, { talk: false }); H.ruhe(k, schubs(k, STAND), E0); });
  Z([1, 'Nur'], 'RU.t_geln', k => { menge(k, NAH, {}, { griff: 1, emo: [[0, 'worried'], [k.d * .5, 'scared']], look: [[0, .6, .1], [.5, -.6, .1], [1.1, .1, .5]][Math.min(2, Math.floor(k.t / (k.d / 3)))].slice(1), lean: -2, crouch: .04, dx: Math.sin(k.t * 38) * 1.3 }); }, { scharf: [2.6, 4] });
  H.bild([1, 'zehn'], k => { k.cam([[0, 960, 540, 1], [k.d, 960, 542, 1.04, 'lin']]); H.finger(k, { wer: 'edda', kante: 'rummel', n: 10, grau: 1, zaehlerAb: [[0, 9], [.06, 10]], ton: 0 }); k.sfx('creak', .1, .25); });

  // ---------- 2: der Zaun ----------
  // DU steht auf dem Bordstein, damit Mund und Hand ueber den Latten bleiben
  const LATTE = { L: [.12, -.12, 'grip', 0, 'front', undefined, .7] }, ZP = [0, .55, .17], zaunDu = (k, o = {}) => A(k, 'du14', ZP, -90, { arms: { [RE]: LATTE.L, [LI]: RUHT }, leucht: 'edda', ...o }), handschein = (k, r, u = 1) => u > 0 && k.draw(c => H.schein(c, r.rechts[0] + .075 * r.ppm, r.rechts[1] - .035 * r.ppm, .17 * r.ppm, '#4cc35a', .8 * u)); // zusaetzlich auf dem Handruecken
  const zaunMit = (k, o) => { const r = zaunDu(k, o); handschein(k, r); return r; };
  Z(2, 'RU.z_tot', k => { zaunMit(k, { emo: [[0, 'curious'], [k.d * .6, 'worried']], look: [.1, 0] }); k.sfx('wind', 0, .15); });
  Z([2, 'Auf'], 'RU.t_fern', k => { leer(k); koschel(k, { talk: false }); menge(k, ELF, {}, { dx: Math.sin(k.t * 38) * .8 }); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05, 'lin']]); });

  // ---------- 3: DU ruft ----------
  const TR = { [RE]: [-.52, -.1, 'open', 0, 'front', undefined, .5], [LI]: [-.52, -.1, 'open', 0, 'front', undefined, .5] }, WINK = { [RE]: LATTE.L, [LI]: [.55, -.35, 'open', 0, 'front', undefined, .4] };
  Z(3, 'RU.z_du', k => { const d = Math.max(.5, k.w('Du') - .1); zaunMit(k, { emo: [[0, 'worried'], [d, 'curious']], noblink: true, look: [0, 0], arms: [[0, WINK], [d + .5, { [RE]: LATTE.L, [LI]: [.3, .3, 'palm', 0, 'front', undefined, .7] }]], lean: 3 * Math.sin(k.t * 7) * (k.t < d ? 1 : .3), pitch: -.15 }); }, { mood: 'pause' });
  Z([3, 'Das'], 'RU.z_du', k => { const e = k.we('jeder') - .12; zaunMit(k, { emo: [[0, 'curious'], [Math.max(.4, e), 'shocked']], noblink: true, arms: [[0, { [RE]: LATTE.L, [LI]: [.3, .3, 'palm', 0, 'front', undefined, .7] }], [Math.max(.4, e) + .12, { [RE]: LATTE.L, [LI]: [-.1, .5, 'relax', 0, 'front', undefined, .5] }]], pitch: [[0, -.15], [e, -.1], [e + .3, .12, 'io']] }); k.cam([[0, 960, 500, 1.15], [k.d, 960, 495, 1.19, 'lin']]); }, { weg: .7 });

  // ---------- 4, 5 ----------
  const tuete = (k, e) => { const q = H.pose(k, true, e.saat, e.n); return q.hold ? { arms: q.arms, hold: q.hold } : { arms: 'down', hold: undefined }; }; // wer Mandeln hat, behaelt sie in der Hand
  const blickZu = e => Math.atan2(E0[1] - e.welt[1], E0[0] - e.welt[0]) * 180 / Math.PI;
  Z(4, 'RU.t_fern', k => { const w = k.w('drehen'), L = ELF.map((e, i) => { const z = blickZu(e), v = e.d < 0 ? [-172, -200, -150][i % 3] : [-28, 0, -45][i % 3]; const d = ((z - v + 540) % 360) - 180; return { ...e, blick: [[0, v], [w, v], [w + .3, v + d * .72, 'io']], kopf: [[0, 0], [w, 0], [w + .22, Math.max(-40, Math.min(40, d * .28)), 'io']], look: [0, 0], emo: [[0, 'calm'], [w, 'curious']], pitch: 0, tilt: 0, ...tuete(k, e), talk: false, noblink: true }; });
    leer(k); koschel(k, { talk: false }); menge(k, L, {}, { emo: [[0, 'worried'], [w + .4, 'scared']], noblink: true }); k.sfx('whoosh', w, .18); k.cam([[0, 945, 590, 1.36], [k.d, 945, 586, 1.5, 'lin']]); });
  Z(5, 'RU.t_geln', k => { const L = NAH.map(e => ({ ...e, blick: blickZu(e), emo: 'curious', pitch: 0, tilt: 0, ...tuete(k, e), noblink: true }));
    menge(k, L, {}, { griff: 1, emo: 'sad', noblink: true, look: [k.kf([[0, .3], [.5, -.1, 'io']]), k.kf([[0, .1], [.5, .55, 'io']])], crouch: [[0, .02], [k.d * .75, .1, 'io']], pitch: [[0, 0], [k.d * .6, .3, 'io']], arms: GEL }); k.cam([[0, 960, 540, 1.06], [k.d, 960, 550, 1.12, 'lin']]); }, { weg: .5, scharf: [2.6, 5] });

  // ---------- 6 ----------
  P.reg('e8c_buegel', (c, o) => { const { x, y } = o, l = Math.hypot(x, y); c.rotate(Math.atan2(y, x)); line(c, [[0, 0], [l, 0]], 34); line(c, [[0, 0], [l, 0]], 20, '#fff6dc'); for (let i = 40; i < l - 40; i += 100) line(c, [[i, 0], [i + 44, 0]], 20, '#e2453a'); });
  Z(6, 'RU.t_einst', k => { leer(k, NaN); const w = .5, L = ELF.map(e => { const z = blickZu(e); const d = ((e.blick - z + 540) % 360) - 180; return { ...e, blick: [[0, z], [w, z], [w + .7, z + d, 'io']], emo: [[0, 'curious'], [w + .15, 'doest']], ...tuete(k, e), pitch: 0, tilt: 0, talk: false, noblink: k.t < w }; }); menge(k, L, { schlag: .07 }, { schlag: .07, emo: 'sad', look: [.2, .3] });
    const r = A(k, 'koscheloben', [1.64, 3.95, 0], 190, { talk: false, emo: [[0, 'smile'], [k.d * .55, 'curious']], arms: { [RE]: [-.1, .12, 'grip', 0, 'front', undefined, .92], [LI]: [.62, .42, 'grip', 0, 'front', undefined, .35] }, hold: { [LI]: H.halt('koschel', 'e8c_muetze', { x: 0, y: 8, s: 1.1 }) }, look: [-.3, 0], lean: [[0, 0], [k.d * .7, -5, 'io']] });
    const h = k.p3(.8, 4.6, .92), m = h.ppm / 400; k.draw((c, t) => { c.save(); c.translate(h.x, h.y); c.scale(m, m); P.draw(c, 'e8c_buegel', { x: (r.rechts[0] - h.x) / m, y: (r.rechts[1] - h.y) / m }, t); c.restore(); }); // Buegel aufgeschwenkt, liegt in Koschels Hand
  }, { mood: 'spannung', cam: [820, 560, 1.15], off: .2 });
  Z([6, 'Edda'], 'RU.t_geln', k => { const L = NAH.map(e => ({ ...e })), s = k.w('schüttelt'); menge(k, L, {}, { griff: 1, emo: [[0, 'worried'], [s, 'sad']], look: [.5, .1], noblink: true, kopf: 23 * Math.sin(Math.max(0, k.t - s + .1) * 9) * clamp((k.t - s + .1) / .15) * clamp((k.d - k.t) / .3) }); }, { weg: [.3, .8, 'lin'], scharf: [2.6, 4] });

  // ---------- 7: Sonnenuntergang ----------
  const abend = (k, a, b) => k.screen((c, t) => { const u = a + (b - a) * gl(t / k.d); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, H.mixc('#ffffff', '#a99fd8', u)); g.addColorStop(.55, H.mixc('#ffffff', '#f0b596', u)); g.addColorStop(1, H.mixc('#ffffff', '#b3a5cf', u)); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  Z(7, 'RU.t_tot', k => { sonne(k, k.kf([[0, 48], [k.d, 24, 'lin']])); leer(k); H.tiefSort(k, [...ELF, ...STAND], e => e.welt).forEach(e => A(k, e.n, e.welt, e.blick, { talk: false })); edda(k); koschel(k, { talk: false }); abend(k, 0, .85); }, { mood: 'traurig', weg: [.8, .3, 'lin'] });
  // heller Moment wie H.hell, aber nur auf allem, was hinter DU liegt (Tiefenbild): Zaun bleibt davor dunkel, Baeume und Haeuser leuchten kurz auf
  const hinten = (k, w, t) => { const u = (k.t - t - .5) / .6, e = u <= 0 || u >= 1 ? 0 : u < .25 ? u * 4 : u < .55 ? 1 : 1 - (u - .55) / .45; if (e <= 0) return; k.draw(c => { const q = k.p3(w[0], w[1], w[2] + 1), zb = k.zb || (k.q3 && k.q3.tiefe ? k.q3.tiefe().z : null), b = H.E8.leinwand(960, 540), g = b.getContext('2d'); g.scale(.5, .5); const x = q.x + .25 * q.ppm; H.schein(g, x, q.y, 1.4 * q.ppm, '#fff3cf', .6 * e); H.schein(g, x, q.y - .4 * q.ppm, 2.6 * q.ppm, '#ffe9b8', .3 * e);
    if (zb) { const im = g.getImageData(0, 0, 960, 540), a = im.data; for (let y = 0, i = 3; y < 540; y++) for (let X = 0; X < 960; X++, i += 4) { const z = zb[y * 2 * 1920 + X * 2]; if (z < q.z + .3) a[i] = 0; else if (z > 5e5) a[i] *= .4; } g.putImageData(im, 0, 0); } c.drawImage(b, 0, 0, 1920, 1080); }); };
  Z([7, 'Das'], 'RU.z_du', k => { const t = Math.min(.2, k.w('fliegt')); hinten(k, ZP, t);
    const r = zaunDu(k, { leuchtBis: t, emo: 'worried', noblink: true, look: [k.kf([[0, -.3], [t - .05, -.3], [t + .22, -.8, 'io']]), k.kf([[0, .4], [t - .05, .3], [t + .22, -1, 'io']])], kopf: [[0, 0], [Math.max(.02, t - .05), 0], [t + .4, -24, 'io']], pitch: [[0, .1], [Math.max(.02, t - .05), .1], [t + .35, -.75, 'io']] });
    H.heim(k, { von: r, talent: 'edda', t, seite: -1 }); abend(k, .85, 1); }, { weg: [0, .4, 'lin'] });
  Z([7, 'Du'], 'RU.z_du', k => { zaunDu(k, { leucht: undefined, emo: 'sad', look: [k.kf([[0, .5], [.12, -.5], [.28, .4], [.45, -.2], [.7, 0]]), .1], noblink: true, pitch: [[0, -.1], [k.d * .8, .18, 'io']], arms: [[0, { [RE]: LATTE.L, [LI]: RUHT }], [k.d * .45, 'down']] }); k.cam([[0, 960, 510, 1.16], [k.d, 960, 510, 1.2, 'lin']]); abend(k, 1, 1); }, { weg: .55 });

  // ---------- 8: leer ----------
  Z(8, 'RU.d_gel', k => { const D = Math.max(1, k.d); [['m8', -.3, 5.6, .5, .4], ['m12', -4.3, 4.7, -.75, .03], ['m6', -3.2, 4.9, -.62, .04]].forEach(([n, x, y, vx, vy]) => A(k, n, [[0, x, y, 0], [D, x + vx * D, y + vy * D, 0, 'lin']], Math.atan2(vy, vx) * 180 / Math.PI, { talk: false, legs: 'walk', arms: 'walk' })); const q = k.p3(-2.5, 2.6, 1.02); // ein Blatt weht dicht ueber das leere Gelaender
    k.draw((c, t) => { const u = t / D, x = q.x + (-.05 + 1.15 * u) * q.ppm, y = q.y + (.1 * u - .13 - .07 * Math.sin(t * 4)) * q.ppm; c.save(); c.translate(x, y); c.rotate(t * 2.4); c.scale(q.ppm / 420, q.ppm / 420 * (.4 + .6 * Math.abs(Math.sin(t * 3)))); shape(c, smooth([[-26, 0], [-8, -14], [14, -10], [28, 2], [10, 13], [-10, 11]]), '#c9762e', { lw: 5, sh: false }); c.restore(); });
  }, { mood: 'pause', weg: [.2, .6, 'lin'] });
};
