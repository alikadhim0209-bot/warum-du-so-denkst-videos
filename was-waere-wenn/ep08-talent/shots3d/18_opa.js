// Kapitel 18 "opa": DU leiht sich Opas Talent (Einschlafen) und verschlaeft das eigene Experiment.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 18), { Z, A, RE, LI, PL, SCHOSS } = H, GA = PL.GA, { P } = T, K22 = require('./_22h')(H, T);
  const RUHT = [.18, .93, 'relax'], TINT = '#d3d5ee'; // Nacht heller als Standard, damit die Gesichter lesbar bleiben
  const LICHT = [.016, -.018, '#ffdf9c', .6], sitzt = (n, z = .46) => ({ legs: 'sit', seat: H.sitzhoehe(n, z), dick: .4 });
  const n = { tint: TINT };
  // Laubblatt mit duenner Kontur; Hand in Opas Dunkelblau
  const lb = (c, x, y, z, w, f) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(z, z); T.shape(c, T.smooth([[-26, 0], [-6, -13], [18, -9], [28, 0], [16, 10], [-8, 12]]), f, { lw: 3.4, sh: false }); T.line(c, [[-20, 0], [20, 0]], 2, '#8a4a22'); c.restore(); };
  const LF = ['#e8a13a', '#d9702e', '#c98d3a', '#b8542a', '#e2b24a'], BLAU = { handFarbe: { [RE]: H.mixc('#e9b48a', '#34449a', .62) } };
  // Laub auf DUs Schultern und Schoss, haengt am Rumpf (geht mit, wenn DU sich neigt)
  const amKoerper = (c, i, S) => { const z = Math.cos(i.dreh * Math.PI / 180), W = i.B.tw / 2, h = i.B.th; c.save(); c.translate(...i.hip); c.rotate(i.lean); for (const [x, y, w, f] of S ? [[-1.2, -h + 26, -.7, 1], [-.92, -h + 12, -.2, 4], [1.1, -h + 18, .6, 3]] : [[.2, -h * .34, .9, 4], [-.5, 2, .2, 2], [.34, 8, -.5, 1]]) lb(c, x * W * Math.max(.45, z), y, 1.05, w, LF[f]); c.restore(); };
  const LAUBIG = { koerperteil: (c, wo, i) => { K22.sitz('du14l').koerperteil(c, wo, i); if (wo === 'mitte' || wo === 'vorn') amKoerper(c, i, wo === 'vorn'); } };
  const opa = (k, o = {}) => H.sitz(k, 'opa', GA.OPA, { sp: K22.sitz('opa'), dick: .9, ...o }), du = (k, o = {}) => H.sitz(k, 'du14l', GA.DU, { sp: LAUBIG, dick: .9, ...o });
  // vier Schlaefer: BRIEFTRAEGER, Nachbarin, PAPA auf der Bank, Jogger im Ausfallschritt davor
  const atmen = (k, i) => Math.sin(k.wt * 1.5 + i * 1.7);
  const schlaf = (k, i, o = {}) => ({ emo: 'sleep', talk: false, noblink: true, pitch: .35 + .06 * atmen(k, i), schatten: 1, ...o });
  const schlaefer = k => {
    // von hinten nach vorn zeichnen (die Reihenfolge haengt an der Kamera), dick .9: wer vorn sitzt, liegt immer ganz ueber dem Nachbarn
    const V = (nr, i, m) => schlaf(k, i, { sp: K22.sitz(nr), licht: LICHT, dick: .9, ...m });
    H.tiefSort(k, [['brieftraeger', GA.S1, V('brieftraeger', 1, { tilt: 14, lean: 4 })], ['nachbarin', GA.S2, V('nachbarin', 2, { tilt: 11, lean: 5 })], ['papa', { ...GA.S3, welt: [3.05, .3, 0] }, V('papa', 3, { tilt: -13, lean: -5, arms: { L: [.34, .5, 'grip', 0, 'front', undefined, .6], R: SCHOSS.R } })]], e => e[1].welt).forEach(e => H.sitz(k, ...e));
    k.prop('e8_rechen', { welt: [2.76, .0, 0], rot: -6 });
    k.prop('e8_aktentasche', { welt: [1.32, -.12, 0], f: '#d9a52e' });
    k.prop('e8c_netz', { welt: [2.42, -.08, 0] });
    A(k, 'jogger', [-1.66, -.15, 0], 10, schlaf(k, 4, { dick: 1.1, legs: 'lunge', arms: { L: [.2, .8, 'relax'], R: [.2, .8, 'relax'] }, tilt: 9, pitch: .5, licht: LICHT }));
  };
  const blatt = (k, r, dx, dy, s = 1, w = -.3, f) => k.draw(c => { const z = r.ppm / 400 * s; c.save(); c.translate(r.head[0] + dx * r.ppm, r.head[1] + dy * r.ppm); c.scale(z, z); P.draw(c, 'e8_laub', { art: 'blatt', gr: 1.2, w, f }, 0); c.restore(); });

  // Einkaufsnetz der Nachbarin: Orangen und Lauch, steht im Gras
  P.reg('e8c_netz', c => { T.line(c, [[-34, -96], [-12, -178], [12, -178], [34, -96]], 7, '#6b4a2c'); T.shape(c, T.rr(10, -190, 17, 110, 7), '#7fae4e', { lw: 5, sh: false }); T.shape(c, T.rr(12, -120, 13, 50, 6), '#eef0dc', { lw: 4, sh: false });
    for (const [x, y] of [[-26, -28], [24, -26], [-2, -62], [-34, -72], [34, -70]]) T.shape(c, T.ell(x, y, 27, 27), '#f08c2e', { lw: 6, shW: 9 }); c.save(); c.beginPath(); T.smooth([[-46, -96], [46, -96], [64, -40], [40, -2], [-40, -2], [-64, -40]])(c); c.clip(); for (let i = -6; i < 7; i++) { T.line(c, [[i * 20 - 60, 0], [i * 20 + 40, -100]], 4, '#f4ead2'); T.line(c, [[i * 20 + 60, 0], [i * 20 - 40, -100]], 4, '#f4ead2'); } c.restore(); T.line(c, [[-46, -96], [46, -96]], 8, '#6b4a2c'); });
  // 1 Garten im Laub
  Z(1, 'GA.t_tot', k => { opa(k, { emo: 'smile', look: [-.5, 0], kopf: -25 }); H.sitz(k, 'du14', GA.DU, { sp: K22.sitz('du14'), emo: 'neutral', look: [.6, 0], kopf: 25 }); }, { mood: 'gemuetlich' });
  // 2 Haendedruck
  Z([1, 'gibst'], 'GA.t_nah', k => {
    const t = Math.min(.45, k.d * .35); H.paar(k, ['opa', GA.OPA.welt, -145, { ...sitzt('opa'), noblink: true, emo: [[0, 'smile'], [t + .8, 'curious']], look: [-.6, .1] }], ['du14', GA.DU.welt, -34, { ...sitzt('du14'), noblink: true, emo: [[0, 'smile'], [t + .9, 'happy']], look: [.6, .1] }], { talent: 'opa', t, los: 9, vorher: 1 });
  }, { weg: [0, .4, 'lin'] });
  // 3 Versuchsanordnung, Augen klappen zu, DU kippt im selben Bild seitlich weg ins Laub ("um" = Landung, naechster Shot)
  Z(2, 'GA.t_nah', k => {
    const a = k.w('drauf'), b = k.w('ob'), e = Math.min(k.w('du'), k.le(2) - .25), u = k.kf([[b, 0], [k.le(2), 1, 'in']]), s0 = Math.max(k.le(2) + .1, k.d - .62), v = k.kf([[s0, 0], [k.d, 1, 'in']]);
    opa(k, { grau: 1, emo: [[0, 'neutral'], [b, 'curious'], [s0 + .25, 'surprised']], look: [-.8, .3 * v], kopf: -35 });
    H.sitz(k, 'du14', { ...GA.DU, welt: [-.25 - .3 * v, .3 - .1 * v, 0] }, { sp: { ...K22.sitz('du14'), ...BLAU }, blick: -62 - 20 * v, leucht: 'opa', emo: [[0, 'smug'], [a, 'tired'], [e, 'sleep']], pitch: .5 * u, tilt: -13 * u, lean: -9 * u - 74 * v, noblink: true, look: [.4, 0], arms: [[0, { [LI]: [.52, -.18, 'pointup', 0, 'front', undefined, .3], [RE]: SCHOSS[RE] }], [Math.max(.6, e), { [LI]: [.3, .55, 'relax', 0, 'front', undefined, .5], [RE]: SCHOSS[RE] }]] });
  }, { weg: [.4, .75, 'lin'] });
  // zwei Hosenbeine mit Turnschuhen ragen aus dem Haufen: hoch 0..1 = wie weit herausgefedert; unten vom Laub abgeschnitten
  const schuhe = (k, x, hoch = 1, w = 0, o = {}) => k.draw((c, t) => { const { y = -.02, z0 = .47, gr = 1 } = o, b = k.p3(x, y, z0), m = b.ppm / 400 * gr, lw = Math.max(1.6, 5.5 / m / 2);
    c.save(); c.beginPath(); c.moveTo(b.x - 260 * m, b.y - 700 * m); c.lineTo(b.x + 260 * m, b.y - 700 * m); for (let i = 12; i >= 0; i--) c.lineTo(b.x + (i - 6) * 40 * m, b.y + (i % 2 ? 9 : -9) * m); c.closePath(); c.clip();
    for (const [d, r, h] of [[38, .26, 0], [-26, -.17, 14]]) { c.save(); c.translate(b.x + d * m, b.y + (1 - hoch) * 190 * m); c.rotate(r + .14 * w * (d < 0 ? 1 : .7)); c.scale(m, m); T.line(c, [[0, 60], [-2, -40], [0, -112 - h]], 58 + lw * 2, T.INK); T.line(c, [[0, 60], [-2, -40], [0, -112 - h]], 58, '#3b3f63');
      T.shape(c, T.smooth([[-34, -100 - h], [28, -100 - h], [40, -124 - h], [88, -134 - h], [98, -158 - h], [66, -168 - h], [-34, -166 - h]]), '#ff7a3d', { lw, shW: 12 }); T.shape(c, T.rr(-39, -180 - h, 140, 19, 9), '#ffffff', { lw, sh: false }); c.restore(); }
    c.restore(); for (let i = 0; i < 26; i++) lb(c, b.x + (i - 12.5) * 11 * m, b.y + (T.rnd(i) * 34 - 10) * m, m * 1.05, i * 1.7, LF[i % 5]); });
  // 4 Landung: Blaetterschwall, die Beine federn hoch
  Z([3, 'um'], 'GA.t_laub', k => {
    k.sfx('thud', 0, .3); k.sfx('paper', .05, .4);
    const hoch = k.kf([[0, .25], [.13, 1.12, 'out'], [.26, .95], [.4, 1]]), w = Math.exp(-k.t * 5) * Math.sin(k.t * 24);
    const schwall = (a, b) => k.draw((c, t) => { for (let i = a; i < b; i++) { const x = t + .05, q = k.p3(-1.72 + (T.rnd(i) - .5) * .8, -.1, .46), v = 1.0 + T.rnd(i + 20) * 1.7, h = v * x - 2.4 * x * x; if (h < -.35) continue; lb(c, q.x + (T.rnd(i + 60) - .5) * 3.4 * x * q.ppm, q.y - h * q.ppm, q.ppm / 400 * (.9 + .5 * T.rnd(i + 9)), x * (3 + 5 * T.rnd(i)) + i, LF[i % 5]); } });
    schwall(12, 46); schuhe(k, -1.7, hoch, w); schwall(0, 12);
  }, { mood: 'pause', cam: [960, 520, 1.04] });
  // 5 Opa hellwach
  Z(4, 'GA.t_nah', k => { k.sfx('snore', .2, .3); const b = k.w('einschlafen'); opa(k, { grau: 1, emo: [[0, 'surprised'], [b, 'awkward']], look: k.t < b ? [0, .05] : [-.7, .3], blick: -88, noblink: true, arms: { [RE]: [-.05, .42, 'open', 0, 'front', undefined, .6], [LI]: SCHOSS[LI] } }); }, { cam: [1020, 540, 1.1], weg: [.2, .5, 'lin'], off: .2 });
  // 6 Dunkel, vier Schlaefer
  Z(5, 'GA.n_tot', k => { k.sfx('wind', 0, .2); opa(k, { emo: 'annoyed', look: [.7, 0], kopf: 30, licht: LICHT }); schlaefer(k); schuhe(k, -1.1, 1, 0, { y: -.1, z0: .27, gr: .72 }); }, { mood: 'schleich', ...n });
  // 7 DU taucht von unten links aus dem Laub auf und setzt sich, Blaetter fallen ab
  Z([5, 'du', 3], 'GA.n_nah', k => { k.sfx('paper', .1, .3); const d = Math.min(.95, k.d * .55), u = k.kf([[0, 1], [.1, .97], [d, 0, 'io']]); schlaefer(k); opa(k, { emo: 'annoyed', look: [-.5, .1], kopf: -20, licht: LICHT });
    const r = H.sitz(k, 'du14l', { ...GA.DU, welt: [-.25 - .34 * u, .3 - .2 * u, -.42 * u] }, { sp: LAUBIG, dick: .9, emo: [[0, 'sleep'], [d + .05, 'confused']], lean: -30 * u, tilt: -8 * u, look: [.1, .1], noblink: k.t < d + .4, licht: LICHT }); blatt(k, r, .07, .05, .75);
    k.draw((c, t) => { for (let i = 0; i < 20; i++) { const t0 = T.rnd(i + 3) * d, x = t - t0; if (x < 0) continue; const q = k.p3(-.25 - .34 * (1 - t0 / d) + (T.rnd(i) - .5) * .8, .05, .75 + T.rnd(i + 30) * .55), h = -.25 * x - 1.1 * x * x; if (q.z && h < -1.5) continue; lb(c, q.x + Math.sin(x * 5 + i) * .05 * q.ppm, q.y - h * q.ppm, q.ppm / 400 * 1.1, x * (2 + 3 * T.rnd(i)) + i, LF[i % 5]); } }); }, { ...n, cam: [900, 540, 1.06] });
  // 8 Opa empoert
  Z(6, 'GA.n_nah', k => { schlaefer(k); opa(k, { blick: -110, emo: [[0, 'annoyed'], [k.w('ewig') - .1, 'angry']], look: [-.6, 0], arms: { [RE]: [.72, .22, 'open', 0, 'front', undefined, .2], [LI]: SCHOSS[LI] }, licht: LICHT }); const r = du(k, { emo: 'tired', look: [.7, 0], kopf: 25, licht: LICHT }); blatt(k, r, .235, .075, .75); }, { ...n, cam: [1060, 530, 1.14] });
  // 9 sechs Haeufchen, nach Groesse sortiert; liegen ab hier auch in 12 am selben Platz
  const haeufchen = k => { let x = -.95; for (let i = 0; i < 6; i++) { const b = .15 + i * .085; x += b / 2 + .05; k.prop('e8_laub', { welt: [x, -1.25, 0], art: 'haufen', b, h: b * .55, gross: 1.5 }); x += b / 2 + .05; } };
  Z([6, 'Was'], 'GA.n_tot', k => { schlaefer(k); opa(k, { blick: -105, emo: 'annoyed', look: [-.5, .8], arms: { [RE]: [.02, .72, 'point', 0, 'front', undefined, .72], [LI]: SCHOSS[LI] }, licht: LICHT }); const r = du(k, { emo: 'tired', look: [.1, .9], kopf: 15, licht: LICHT }); blatt(k, r, -.015, .085, .7);
    haeufchen(k); }, { ...n, cam: [930, 600, 1.1] });
  // 10 letzte Hoffnung
  Z(7, 'GA.n_nah', k => { schlaefer(k); opa(k, { blick: -110, emo: 'neutral', look: [-.6, 0], licht: LICHT }); du(k, { blick: -58, emo: [[0, 'curious'], [k.w('kann'), 'happy']], look: [.7, 0], lean: 9, licht: LICHT }); }, { ...n, cam: [760, 520, 1.14] });
  // 11 Opa schuettelt den Kopf
  Z(8, 'GA.n_nah', k => { schlaefer(k); opa(k, { blick: -108, kopf: -4 + 13 * Math.sin(k.t * 6) * (k.t < 1.1 ? 1 : 0), emo: 'neutral', look: [-.5, 0], licht: LICHT }); du(k, { blick: -62, emo: [[0, 'happy'], [k.w('gemerkt') + .2, 'sad']], look: [.6, .1], licht: LICHT }); }, { ...n, mood: 'gemuetlich', cam: [1080, 520, 1.2] });
  // 12 die vier
  Z([8, 'Vier'], 'GA.n_tot', k => { k.sfx('snore', .3, .35); k.sfx('snore', 1.4, .3); schlaefer(k); opa(k, { blick: -70, emo: 'deadpan', look: [.7, 0], arms: { [LI]: [.5, .3, 'open', 0, 'front', undefined, .5], [RE]: SCHOSS[RE] }, licht: LICHT }); du(k, { emo: 'sad', look: [.6, .1], kopf: 25, licht: LICHT }); haeufchen(k); }, { ...n, cam: [1000, 590, 1.1] });
  // 13 "Nur ich nicht"
  Z([8, 'Nur'], 'GA.n_nah', k => { schlaefer(k); opa(k, { blick: -100, emo: 'annoyed', look: [[0]].length && [k.t > k.le(8) ? .3 : -.3, .1], pitch: .15, noblink: true, licht: LICHT }); du(k, { emo: 'sad', look: [-.4, .7], pitch: .3, licht: LICHT }); }, { ...n, cam: [1000, 540, 1.12], weg: .5 });
  // 14 Taschen umgestuelpt: Futter haengt aus dem Schlitz an der Huefte, die Finger halten den Zipfel
  const FUTTER = u => ({ koerperteil: (c, wo, i) => { LAUBIG.koerperteil(c, wo, i); if (wo !== 'mitte' || u <= .03) return; const W = i.B.tw / 2, [hx, hy] = i.hip;
    for (const [a, d] of [[i.aL, -1], [i.aR, 1]]) { const ax = hx + d * W * .72, bx = hx + d * W * 1.02, y0 = hy - 14, y1 = hy + 30, q = v => v[0] + (v[1] - v[0]) * u, tx = q([(ax + bx) / 2, a.h[0]]), ty = q([y1, a.h[1] + 16]);
      T.shape(c, k => { k.moveTo(ax, y0 - 6); k.quadraticCurveTo((ax + tx) / 2 + d * 4, y0 - 6 + (ty - y0) * .25, tx + d * 2, ty - 16); k.lineTo(tx + d * 15, ty + 4); k.lineTo(tx - d * 6, ty + 15); k.quadraticCurveTo((bx + tx) / 2 - d * 6, Math.max(y1, ty) + 24, bx - d * 26, y1 + 10); k.closePath(); }, '#f3ead6', { lw: 6, shW: 8 });
      T.line(c, [[(ax + bx) / 2 - d * 4, y0 + 20], [(ax + tx) / 2, (y0 + ty) / 2 + 14], [tx - d * 6, ty]], 3, '#cdbd96'); T.line(c, [[ax - d * 3, y0 - 12], [bx - d * 28, y1 + 12]], 9, '#24264a'); } } });
  Z(9, 'GA.n_nah', k => {
    const u = k.kf([[k.w('drehst'), 0], [k.w('Taschen'), 1, 'out']]), f = k.w('um'); k.sfx('paper', k.w('Taschen'), .3); schlaefer(k); opa(k, { emo: 'neutral', look: [-.7, .4], kopf: -25, licht: LICHT });
    const arm = [.1 + .42 * u, .74, 'grip', 0, 'front', undefined, .3 - .1 * u], r = du(k, { sp: FUTTER(u), emo: 'sad', look: [0, .8], pitch: .25, licht: LICHT, arms: { L: arm, R: arm } });
    k.draw((c, t) => { const z = r.ppm / 400, x = t - f + .2; if (x > 0) for (const [h, d] of [[r.rechts, -1], [r.links, 1]]) { const px = h[0] + d * 30 * z * x, py = h[1] + 24 * z + (d < 0 ? 150 : 420) * z * x * x; if (d < 0) lb(c, px, py, z * 1.5, Math.sin(x * 5) * .7, LF[0]); else { c.save(); c.translate(px, py); c.scale(z, z); T.shape(c, T.smooth([[-15, 2], [-6, -12], [10, -10], [16, 3], [4, 13]]), '#d9a45e', { lw: 4, sh: false }); c.restore(); } } });
  }, { ...n, mood: 'pause', cam: [760, 600, 1.16] });
  // 15 blauer Chip
  H.bild([9, 'Nur'], k => { const g = k.w('Chip'); k.sfx('ding', g, .2); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.08, 'lin']]); H.voll(k, 'e8_chip', { wer: 'du', licht: 'nacht', glanz: [[g, 0], [g + .8, 1, 'lin']] }); }, { grund: 'nacht' });
};
