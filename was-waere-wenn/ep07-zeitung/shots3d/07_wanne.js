// Kapitel 7 "wanne": Schulsprecherwahl, Zettel "nie wieder zu spaet", Badewanne im Klassenzimmer, spaet -> kurz, Ruehrei und Jules Butterbrot.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 7), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, col, INK, clamp, kf } = T, F = H.F;
  const D = Math.PI / 180, fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };

  // ---------- eigene Requisiten (WELT, 400 = 1 m) ----------
  const SCHNEIT = ['Heute', 'schneit', 'es', 'im', 'ganzen', 'Ort', 'nur', 'Vanilleeis'];
  // Brotscheibe, untere Haelfte in der Vanilleeis-Zeitung (e7_zeitung mit eis); Ursprung = Griff; biss 0 | 1; daumen
  P.reg('e7b_07_brot', (c, o) => { const b = o.biss || 0;
    shape(c, q => { q.moveTo(-50, 20); q.lineTo(-50, -62); q.quadraticCurveTo(-62, -96, -30, -100); if (b > .5) { q.quadraticCurveTo(-26, -72, -4, -76); q.quadraticCurveTo(0, -52, 24, -60); q.quadraticCurveTo(28, -40, 50, -44); } else { q.lineTo(30, -100); q.quadraticCurveTo(62, -96, 50, -62); } q.lineTo(50, 20); q.closePath(); }, '#f3d49a', { lw: 5.5, ink: INK, shW: 12 });
    line(c, [[-44, 10], [-44, -62], [-47, -80]], 6, '#b87a3a');
    const p = poly([[-68, -38], [-28, -26], [6, -40], [40, -24], [70, -36], [64, 62], [-62, 62]]);
    c.save(); c.beginPath(); p(c); c.clip(); c.fillStyle = col('#eedfb8'); c.fillRect(-90, -60, 180, 140); c.rotate(-4 * D); c.scale(.9, 1); c.translate(0, -37); P.draw(c, 'e7_zeitung', { eis: 1, fein: 1, seite: 'v', satz: SCHNEIT, hand: 'BLEI' }); c.restore();
    c.beginPath(); p(c); c.lineWidth = 5.5; c.lineJoin = 'round'; c.strokeStyle = col(INK); c.stroke(); line(c, [[-28, -26], [-22, -2]], 3, 'rgba(110,80,60,.5)'); line(c, [[40, -24], [34, -2]], 3, 'rgba(110,80,60,.5)');
    if (o.daumen) { shape(c, ell(-58, 44, 14, 24, .75), '#e9b48a', { lw: 5, shW: 6 }); } });
  // zwei Stimmzettel, flach auf dem Tisch; a, b 0..1 = fallen nacheinander hin
  P.reg('e7b_07_stimmen', (c, o) => { [[o.a, -76, 0], [o.b, 0, 76]].forEach(([u, x0], i) => { if (!(u > 0)) return; c.save(); c.globalAlpha *= clamp(u * 4); c.translate(0, (1 - u) * -90); c.rotate((1 - u) * (i ? .5 : -.5)); c.scale(1, .82); c.beginPath(); c.rect(x0, -60, 76, 120); c.clip(); P.draw(c, 'e7_stimmzettel', { n: 2 }); c.restore(); }); });
  P.reg('e7b_07_staender', c => { for (const d of [-1, 1]) { line(c, [[d * 70, -300], [d * 104, 0]], 20); line(c, [[d * 70, -300], [d * 104, 0]], 10, '#c98746'); } line(c, [[-84, -120], [84, -120]], 18); line(c, [[-84, -120], [84, -120]], 9, '#b8763a'); });
  P.reg('e7b_07_kreide', (c, o) => { line(c, [[0, 12], [0, -34]], 19); line(c, [[0, 12], [0, -34]], 10, '#ffffff'); const u = clamp(1 - (o.weg || 0)); if (u > .03) { c.translate(4, -40); c.scale(u, u); P.draw(c, 'e7b_07_schaum', {}); } });
  P.reg('e7b_07_dose', c => { shape(c, rr(-62, -78, 124, 52, 10), '#ff9a6a', { lw: 7, shW: 10 }); shape(c, rr(-68, -34, 136, 34, 9), '#ff8a5a', { lw: 7, shW: 10 }); shape(c, ell(0, -34, 60, 13), '#ffe2cf', { lw: 6, sh: false }); fl(c, ell(-24, -33, 4, 2.4), '#b87a3a'); fl(c, ell(10, -30, 3, 2), '#b87a3a'); });
  // Ruehrei-Berg aus einzelnen Flocken (der glatte Berg aus e7_teller sah nah wie ein Kaese aus); f = Hoehe wie berg
  P.reg('e7b_07_ruehrei', (c, o) => { const f = o.f || .55, r = T.rnd, G = ['#ffd84a', '#ffcf33', '#ffe27a', '#ffc72e']; shape(c, ell(0, 0, 92, 21), '#ffffff', { lw: 8, shW: 12 });
    const h = 200 * f, reihen = Math.max(3, Math.round(h / 13)), B = []; let n = 0; // eine Aussenkontur um alles, innen weiche Flocken ohne dunkle Linien
    for (let j = 0; j < reihen; j++) { const u = j / reihen, b = 72 * Math.sqrt(1 - u * u * .94), m = Math.max(3, Math.round(b / 9));
      for (let i = 0; i < m; i++) { n++; const x = -b + 2 * b * (i + .5) / m + (r(n * 3.7) - .5) * 10, y = -12 - u * h + (r(n * 5.3) - .5) * 9 + (j ? 0 : 6 * (1 - Math.abs(x) / 80)), R = 12 + 8 * r(n * 7.1), dr = (r(n * 2.9) - .5) * 1.6, q = [];
        for (let e = 0; e < 9; e++) { const w = e / 9 * 2 * Math.PI, z = R * (e % 2 ? .72 : 1.05) * (.85 + .3 * r(n * 11 + e * 1.7)), a = Math.cos(w) * z * 1.5, d = Math.sin(w) * z * .8; q.push([x + a * Math.cos(dr) - d * Math.sin(dr), y + a * Math.sin(dr) + d * Math.cos(dr)]); }
        B.push([smooth(q), x, y, R, n, dr]); } }
    for (const [q] of B) { c.beginPath(); q(c); c.lineWidth = 19 * (T.Look && T.Look.strich || 1); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.stroke(); }
    c.beginPath(); smooth(B.length ? [[-58, -8], [-50, -h * .5], [-24, -h * .82], [24, -h * .82], [50, -h * .5], [58, -8]] : [])(c); c.fillStyle = col('#ffc72e'); c.fill();
    for (const [q, x, y, R, m, dr] of B) { c.beginPath(); q(c); c.fillStyle = col(G[m % 4]); c.fill(); c.lineWidth = 2.6; c.strokeStyle = col('#e09a1a'); c.stroke(); fl(c, ell(x - R * .2, y - R * .3, R * .6, R * .16, dr), 'rgba(255,248,205,.8)'); if (m % 6 === 2) for (const d of [-6, 5]) line(c, [[x + d, y + 3], [x + d + 5, y]], 4, '#4faf4f'); } });
  P.reg('e7b_07_kruemel', c => shape(c, ell(0, 0, 9, 7), '#ffc22e', { lw: 4, sh: false }));
  P.reg('e7b_07_heft', c => { shape(c, poly([[-44, -26], [50, -26], [62, 8], [-56, 8]]), '#fffdf4', { lw: 6, shW: 7 }); shape(c, poly([[-44, -26], [2, -26], [2, 8], [-56, 8]]), '#fff6e0', { lw: 5, sh: false }); for (let i = 0; i < 3; i++) { line(c, [[-40 - i * 2, -18 + i * 8], [-8, -18 + i * 8]], 3, '#8fa9d8'); line(c, [[12, -18 + i * 8], [44 + i * 2, -18 + i * 8]], 3, '#8fa9d8'); } });
  P.reg('e7b_07_schaum', (c, o) => { const p = [[-34, -8, 15], [-14, -16, 20], [12, -13, 18], [32, -7, 13]]; for (const [x, y, r] of p) { c.beginPath(); ell(x, y, r + 4)(c); c.fillStyle = col(INK); c.fill(); } for (const [x, y, r] of p) { c.beginPath(); ell(x, y, r)(c); c.fillStyle = col('#ffffff'); c.fill(); } for (const [x, y, r] of p) { c.beginPath(); ell(x + r * .2, y + r * .35, r * .55, r * .4)(c); c.fillStyle = 'rgba(150,185,230,.28)'; c.fill(); } });
  P.reg('e7b_07_buch', (c, o) => { shape(c, rr(-62, -44, 124, 88, 6), '#2f6b9a', { lw: 8, shW: 12 }); shape(c, rr(-54, -36, 108, 72, 3), '#fffdf4', { lw: 5, sh: false }); for (let i = 0; i < 4; i++) { line(c, [[-44, -24 + i * 16], [14, -24 + i * 16]], 4, '#a9b4cc'); if (i < 2 || o.haken) line(c, [[26, -26 + i * 16], [31, -19 + i * 16], [44, -33 + i * 16]], 5, F.PETROL); } });

  // Plakat mit Schnurrbart: u 0..1 = rechte Haelfte entsteht unter dem Stift, weg 0..1 = Hand geht zurueck; der Malarm liegt vor dem Plakat
  P.reg('e7b_07_malen', (c, o) => { P.draw(c, 'e7_plakat', {}); const u = clamp(o.u || 0), w = clamp(o.weg || 0), x = 58 * u;
    c.save(); c.beginPath(); c.rect(-80, -60, 80 + x + (u >= 1 ? 20 : 0), 100); c.clip(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, -2); c.bezierCurveTo(d * 20, -16, d * 44, 6, d * 58, -18); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#1c1c3a'; c.stroke(); } c.restore();
    const sx = x + 6 + w * 46, sy = -4 - 12 * u + w * 10, hx = sx + 46, hy = sy - 12; line(c, [[312, 2], [hx + 14, hy + 2]], 62); line(c, [[312, 2], [hx + 14, hy + 2]], 52, '#7a5fa8');
    c.save(); c.translate(sx, sy); c.rotate(-30 * D); c.scale(1.9, 1.9); P.draw(c, 'e7_stift', {}); c.restore(); T.hand(c, 'grip', hx, hy, 180 * D, -1, .95, '#f0c9a8'); });

  // gefaltetes Handtuch ueber der Hand: Umschlag, Borte, Fransen
  P.reg('e7b_07_tuch', c => { shape(c, rr(-50, -64, 120, 140, 16), '#d9604f', { lw: 7, sh: false });
    shape(c, q => { q.moveTo(-60, -44); q.quadraticCurveTo(-60, -62, -42, -62); q.lineTo(44, -62); q.quadraticCurveTo(58, -62, 58, -46); q.quadraticCurveTo(52, 10, 60, 66); q.quadraticCurveTo(30, 58, 0, 66); q.quadraticCurveTo(-30, 74, -62, 64); q.quadraticCurveTo(-54, 10, -60, -44); q.closePath(); }, '#ff8f7a', { lw: 7, shW: 14 });
    line(c, [[-52, 26], [-20, 32], [20, 24], [51, 27]], 10, '#ffffff'); line(c, [[-53, 44], [-20, 50], [20, 42], [53, 45]], 5, '#ffffff'); line(c, [[-18, -40], [-22, 8]], 4, 'rgba(150,40,40,.35)'); line(c, [[22, -36], [20, 4]], 4, 'rgba(150,40,40,.35)'); });

  // ---------- Kuerzel ----------
  const stimme = (k, wer) => { const l = k.E.active; return l && l.sp === wer ? l.env[Math.floor((k.T - l.t0) * k.E.tl.fps_env)] || 0 : 0; };
  const uhrKL = (k, h, m) => H.uhr(k, [-2.1, 3.38, 2.32], h, m, .25, { art: 'wand' });
  const DU = { ...H.PL.KL.DU, welt: [-.5, .62, 0] }, JU = { ...H.PL.KL.JULE, welt: [.56, .62, 0] };
  const hinten = (k, o = {}) => { A(k, 'mit3', [-1.55, 1.95, 0], -90, { seat: 150, legs: 'sit', arms: 'lap', noblink: true, ...o }); A(k, 'mit4', [1.55, 1.95, 0], -90, { seat: 150, legs: 'sit', arms: 'lap', noblink: true, ...o }); };
  const anF = (k, r, seite, p, o = {}) => { const h = seite === 'L' ? r.handL : r.handR, { dx = 0, dy = 0, s = 1, rot = 0, flip, ...q } = o; k.draw((c, t) => { c.save(); c.translate(h[0], h[1]); const z = r.ppm / 400 * s; c.scale(flip ? -z : z, z); c.rotate(kf(Array.isArray(rot) ? rot : [[0, rot]], t) * D); c.translate(dx, dy); P.draw(c, p, q, t); c.restore(); }); };

  // ==================== 1 Wahl ====================
  Z(1, 'KL.e2k1', k => { uhrKL(k, 10, 5); hinten(k);
    H.sitz(k, 'jule14z', JU, { blick: -100, emo: 'tired', look: [-.6, .5], noblink: true });
    H.sitz(k, 'du14', DU, { blick: -78, emo: 'smile', look: [.35, .8], pitch: .2, noblink: true });
    const r = kf([[0, -8], [.45, -8], [.8, 3], [1.05, 0]], k.t), q = k.p3(-.3, -.12, .71); k.prop('e7_urne', { welt: [-.3, -.12, .71], rot: r, zettel: 1 });
    // DUs Arm liegt vor dem Karton, die Hand am Deckelrand
    k.draw(c => { const z = q.ppm / 400; c.save(); c.translate(q.x, q.y); c.rotate(r * D); c.scale(z, z); line(c, [[-190, -40], [-140, -52], [-98, -84]], 62); line(c, [[-190, -40], [-140, -52], [-98, -84]], 48, F.PETROL); T.hand(c, 'grip', -88, -92, -30 * D, 1, .95, F.HAUTDU); c.restore(); });
  }, { mood: 'gemuetlich', weg: [.72, 1, 'lin'] });

  Z([1, 'neun'], 'KL.e2k5', k => { uhrKL(k, 10, 5); hinten(k); k.sfx('zip', .45, .2); k.sfx('zip', .95, .2);
    H.sitz(k, 'jule14z', JU, { emo: 'tired' }); H.sitz(k, 'du14', DU, { emo: 'smile', blick: -70, look: [.4, .4] });
    const m = A(k, 'mit1', [1.27, -.2, 0], 215, { emo: 'smile', look: [0, .4], crouch: .25, lean: .1, arms: { R: [-.1, .12, 'grip', 0, 'front', undefined, .95], L: [.18, .93, 'relax'] }, hold: { R: H.halt('mit1', 'e7_stift', { rot: -20 }) } });
    k.prop('e7b_07_staender', { welt: [.62, -.72, 0] }); k.prop('e7b_07_malen', { welt: [.62, -.74, .84], s: 1.1, schatten: 0, u: [[0, 0], [.2, 0], [1.15, 1, 'lin']], weg: [[0, 0], [1.2, 0], [1.6, 1]] });
  }, { weg: .5 });

  Z([1, 'Letztes'], 'KL.e2k4', k => { k.sfx('paper', .2, .35); k.sfx('paper', .6, .35);
    k.prop('e7b_07_stimmen', { welt: [-.15, .0, .72], schatten: 0, a: [[0, 0], [.08, 0], [.3, 1, 'out']], b: [[0, 0], [.45, 0], [.7, 1, 'out']] });
  }, { weg: .5, cam: [[0, 860, 520, 1.12], [2, 820, 520, 1.2, 'lin']] });

  Z([1, 'Deine'], 'KL.e2k6', k => { uhrKL(k, 10, 5); const da = k.t > .9;
    H.sitz(k, 'jule14z', H.PL.KL.JULE, { blick: -100, emo: 'neutral', pitch: [[0, .1], [1.0, .1], [1.2, .32], [1.4, .1]], look: [-.4, .3], noblink: true, extra: { stift: da ? 1 : 0 }, hold: da ? undefined : { R: H.halt('jule14z', 'e7_bleistift', { rot: -120 }) },
      arms: [[0, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.1, .2, 'grip', 0, 'front', undefined, .6] }], [.15, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.1, .2, 'grip', 0, 'front', undefined, .6] }], [.45, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.62, -.8, 'grip', 0, 'front', undefined, .2] }], [.85, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.62, -.8, 'grip', 0, 'front', undefined, .2] }], [1.08, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }]] });
  }, { weg: .5 });

  Z([1, 'Also'], 'KL.e2k5', k => { k.sfx('tick', .1, .35); k.sfx('tick', 1.05, .35); uhrKL(k, 8, 10); hinten(k, { emo: 'deadpan' });
    A(k, 'du14', [[0, -2.5, .95], [1.7, -1.6, .85, 'lin']], -10, { emo: 'awkward', legs: 'walk', arms: { L: [.1, .5, 'relax', 0, 'front', undefined, .45], R: [.1, .5, 'relax', 0, 'front', undefined, .45] }, crouch: .55, lean: .22, look: [.4, 0] });
    H.sitz(k, 'jule14z', JU, { emo: 'tired' });
  }, { weg: .5, cam: [820, 470, 1.2] });

  // ==================== 2 Zettel ====================
  Z(2, 'KL.e2k1', k => { H.satz(k, 2, { halten: 'du', s: kf([[0, 1], [3, 1.05, 'lin']], k.t) }); }, { weg: .5 });

  // ==================== 3, 4 Wanne im Bad (2D) ====================
  const ZM = .78;                                    // Zoom der Wanne im Matchcut (letztes Bild Bad = erstes Bild Klasse)
  // Lage der Wanne in e7_wannenah bei Zoom z: Massstab, Fusspunkt x, y (Bildpunkte)
  const MATCH = { s: 1.86 * ZM, x: 960 - 40 + (ZM - 1) * 330, y: 540 + 528 + 1.86 * ZM * (ZM - 1) * 330 };
  const flocke = (k, t0) => k.draw(c => { const u = clamp((k.t - t0) / 1.3); if (u <= 0) return; const e = 1 - (1 - u) ** 2, x = 905 + e * 640, y = 640 - Math.sin(e * 2.5) * 230 + Math.sin(k.t * 7) * 10; c.fillStyle = col(INK); c.beginPath(); ell(x, y, 34, 30)(c); c.fill(); c.fillStyle = col('#ffffff'); c.beginPath(); ell(x, y, 26, 22)(c); c.fill(); });
  H.bild(3, k => { k.sfx('bubbles', .2, .35); H.voll(k, 'e7_wannenah', { zoom: ZM, h: 7, m: 58, emo: 'smug' }); }, { mood: 'pause', off: 1.0, cam: [[0, 930, 560, 1], [2.4, 900, 580, 1.08, 'lin']] });
  H.bild([3, 'liegst'], k => { k.sfx('tick', .1, .3); k.sfx('tick', 1.1, .3); H.voll(k, 'e7_wannenah', { zoom: 1, h: 7, m: 58, emo: 'neutral', gesicht: 22, look: [.6, 0], talk: [[0, 0], [.2, 0], [.3, .35], [.6, .35], [.72, 0]], noblink: true }); flocke(k, .32); });
  H.bild([3, 'Kinn'], k => { k.sfx('drip', .35, .35); H.voll(k, 'e7_wannenah', { zoom: 1, h: 7, m: 58, emo: 'smug', noblink: true }); }, { cam: [[0, 830, 520, 1.3], [1, 800, 515, 1.42, 'lin']] });
  H.bild(4, k => { const t8 = k.w('acht'); k.sfx('tock', t8, .5); H.voll(k, 'e7_wannenah', { zoom: ZM, h: k.t < t8 ? 7 : 8, m: k.t < t8 ? 59 : 0, emo: k.t < .3 ? 'smug' : 'sleep', noblink: true }); }, { cam: [[0, 960, 540, 1.045], [1.45, 960, 540, 1, 'lin']] });

  // ==================== 5 Klassenzimmer ====================
  const W7 = [-.327, .527, 0], wanne = (k, o = {}, welt = W7) => k.prop('e7_wanne', { welt, emo: 'sleep', breit: .62, ...o });
  // Weltpunkt, an dem ein Fuss bei Kamera-Ausschnitt z genau Massstab m und Bild-x hat
  const suche = (k, ppm, x) => { let X = 0, Y = .5; for (let i = 0; i < 40; i++) { const p = k.p3(X, Y, 0), a = k.p3(X + .01, Y, 0), b = k.p3(X, Y + .01, 0), e = [ppm - p.ppm, x - p.x], j = [(a.ppm - p.ppm) * 100, (b.ppm - p.ppm) * 100, (a.x - p.x) * 100, (b.x - p.x) * 100], d = j[0] * j[3] - j[1] * j[2]; X += (e[0] * j[3] - e[1] * j[1]) / d; Y += (j[0] * e[1] - j[2] * e[0]) / d; } return [X, Y, 0]; };
  Z(5, 'K7.wanne', k => { const z = 1.2, w = suche(k, MATCH.s * 400 / z, 960 + (MATCH.x - 960) / z), p = k.p3(...w); k.cam([[0, 954, p.y - (MATCH.y - 540) / z + 4, z], [.9, 954, p.y - (MATCH.y - 540) / z + 4, z * 1.025, 'lin']]); k.sfx('plopp', .02, .4); wanne(k, { noblink: true }, w); }, { weg: .5 });
  Z([5, 'Klassenzimmer'], 'KL.e2k5', k => { uhrKL(k, 8, 0); hinten(k, { emo: 'deadpan' });
    k.prop('e7b_07_schaum', { welt: [.0, -.16, .71] }); k.prop('e7b_07_heft', { welt: [[0, .22, -.1, .72], [.3, .22, -.1, .72], [.75, .55, -.06, .72]], s: .9 });
    H.sitz(k, 'jule14z', JU, { emo: 'deadpan', noblink: true, blick: -105, look: [-.5, .5], arms: { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.05, .62, 'palm', 0, 'front', undefined, .8] } });
    wanne(k, { noblink: true }, [-.2, -1.2, 0]);
  }, { weg: .5 });

  // ==================== 6 Brandt ====================
  const HELD = { L: [-.12, .5, 'grip', 0, 'front', undefined, .72], R: [.12, .3, 'grip', 0, 'front', undefined, .6] }, HAKT = { ...HELD, R: [-.42, .4, 'grip', 0, 'front', undefined, .78] };
  Z(6, 'K7.tafel', k => { k.sfx('squeak', .4, .22); k.sfx('squeak', 1.25, .18);
    const b = A(k, 'brandt', [.35, 2.2], -75, { emo: 'neutral', look: [[0, .4, .3], [.8, .4, .3], [1.0, -.4, .6]], noblink: true, arms: [[0, HELD], [.75, HELD], [1.15, HAKT], [1.45, HAKT], [1.85, HELD]] });
    H.an(k, b, 'L', 'e7b_07_buch', { s: 1.35, dx: -10, dy: -12, haken: k.t > 1.25 ? 1 : 0 }); H.an(k, b, 'R', 'e7b_07_kreide', { s: 1.5, weg: [[0, 0], [.35, 0], [.65, 1]] });
    wanne(k, { emo: k.t < .5 ? 'sleep' : 'neutral', look: [.5, -.2] });
  }, { mood: 'froehlich', weg: .5, cam: [1100, 550, 1.16] });

  // ==================== 7, 8 Handtuch ====================
  const JW = [.78, .1, 0], REICHT = { L: [-.05, .3, 'palm', 0, 'front', undefined, .8], R: [-.05, .3, 'palm', 0, 'front', undefined, .72] };
  const reicht = (k, o = {}) => { const j = H.jule(k, JW, 195, { emo: 'neutral', arms: REICHT, look: [.7, -.1], kopf: 25, extra: { tasche: 1 }, noblink: true, ...o }); return j; };
  Z(7, 'K7.wanne', k => { k.sfx('paper', .3, .3); const j = reicht(k); wanne(k, { emo: 'neutral', gesicht: 20, look: [.6, .5] }); H.an(k, j, 'L', 'e7b_07_tuch', { dy: 12 });
  }, { weg: [0, .5, 'lin'], cam: [1000, 580, 1.08] });
  Z(8, 'K7.wanne', k => { k.sfx('drip', .3, .35); const j = reicht(k); const q = k.p3(...W7), z = q.ppm / 400, u = kf([[0, 0], [.2, 0], [.85, 1]], k.t), S0 = [q.x + 62 * z, q.y - 190 * z], ZI = [j.handL[0] - 50 * z, j.handL[1] - 52 * z], hx = S0[0] + (ZI[0] - S0[0]) * u, hy = S0[1] + (ZI[1] - S0[1]) * u, el = [S0[0] + (hx - S0[0]) * .45, Math.min(S0[1], hy) + 10 * z - 34 * z * u], arm = [S0, el, [hx - 16 * z, hy - 8 * z]];
    const hand = c => T.hand(c, 'grip', hx, hy, 25 * D, 1, 1.05 * z, F.HAUTDU); k.draw(c => { line(c, arm, 56 * z); line(c, arm, 40 * z, F.HAUTDU); if (u < .85) hand(c); });            // Arm hinter Schaum und Ente, Hand greift oben auf das Handtuch
    wanne(k, { emo: 'neutral', gesicht: 34, look: [.6, .5], talk: stimme(k, 'DU') }); H.an(k, j, 'L', 'e7b_07_tuch', { dy: 12 });
    if (u >= .85) k.draw(hand);
  }, { weg: .5, cam: [1000, 600, 1.2] });
  Z(9, 'KL.e2k1', k => { A(k, 'mit3', [-1.55, 1.95, 0], -90, { seat: 150, legs: 'sit', arms: 'lap' }); uhrKL(k, 8, 1); H.jule(k, [.12, -.42], 215, { emo: 'deadpan', look: [.2, .1], extra: { tasche: 1, tief: -45 }, noblink: true, arms: { L: [.18, .93, 'relax'], R: [.42, .62, 'relax', 0, 'front', undefined, .3] } }); }, { weg: .5, cam: [980, 530, 1.02] });

  // ==================== 10 bis 12 Ruehrei ====================
  const KD = H.PL.KU.DU, KP = H.PL.KU.PAPA, TD = [1.6, .74, .75], TP = [2.33, .48, .75], BERG = .68;
  const UHR = [1.9, 2.38, 2.5];
  const uhrKU = k => H.uhr(k, UHR, 7, 15, .2, { art: 'wand' });
  const teller = (k, welt, o = {}) => o.berg ? k.prop('e7b_07_ruehrei', { welt, s: .85, f: o.berg, ...o }) : k.prop('e7_teller', { welt, s: .85, ...o });
  // Mama hinter dem Tisch: Pfanne links im Bild, Loeffel in der anderen Hand
  const mama = (k, loeffel, o = {}, voll = 1) => { const m = A(k, 'mama', [1.9, 1.55], -95, { emo: 'smile', look: [-.4, .6], arms: loeffel, ...o }); return m; };
  Z(10, 'KU.e2k7', k => { uhrKU(k); k.sfx('chirp', .2, .3); const m = A(k, 'mama', [[0, -.55, 1.2], [1.7, -.08, 1.15, 'lin']], -8, { emo: 'smile', legs: 'walk', arms: { L: [.1, .5, 'grip', 0, 'front', undefined, .7], R: [.18, .93, 'relax'] } }); anF(k, m, 'L', 'e7_pfanne', { dx: -170, dy: 30, flip: 1, ei: 1 });
    H.liest(k, 'papa', KP.welt, KP.blick, { seite: 'v', ecke: 1, tief: .42, sitz: .46, look: [0, .7], noblink: true }); teller(k, TD); H.sitz(k, 'du14', KD);
  }, { weg: [0, .5, 'lin'] });
  H.bild(11, k => { k.sfx('swish', .2, .2); k.sfx('plopp', .52, .25); H.voll(k, 'e7_rueckseite', { alt: 'spät', neu: 'kurz', hand: 'JULE', y: 520, rot: -2, s: [[0, 1], [2.2, 1.03, 'lin']], strich: [[.2, 0], [.5, 1, 'lin']], rein: [[.5, 0], [.501, .2], [.8, 1, 'lin']] }); });
  const GIB = [.5, .5, 'grip', 0, 'front', undefined, .9], HOL = [.1, .4, 'grip', 0, 'front', undefined, .6], PF = [.42, .55, 'grip', 0, 'front', undefined, .55];
  Z(12, 'KU.e2k3', k => { k.sfx('plopp', 1.0, .4); teller(k, TP); H.sitz(k, 'du14', KD, { look: [.3, .7] }); teller(k, TD, { ei: k.t < 1.0 ? 0 : kf([[1.0, .2], [1.12, 1, 'out']], k.t) });
    const m = mama(k, [[0, { L: HOL, R: PF }], [.2, { L: HOL, R: PF }], [.8, { L: GIB, R: PF }], [1.25, { L: GIB, R: PF }], [1.7, { L: HOL, R: PF }]]); anF(k, m, 'R', 'e7_pfanne', { dx: -170, dy: 30, ei: .9 }); anF(k, m, 'L', 'e7_loeffel', { dx: -60, was: k.t < 1.0 ? 'ei' : undefined, rot: [[0, 0], [.85, 0], [1.02, -28]] });
  }, { weg: .5, off: .1 });
  Z([12, 'Mama'], 'KU.e2k1', k => { uhrKU(k); const TT = [.2, .62, 1.04]; for (const t of TT) k.sfx('plopp', t, .4); const n = TT.filter(t => k.t >= t).length;
    const m = mama(k, { L: [.3, .42, 'grip', 0, 'front', undefined, .8], R: PF }); anF(k, m, 'R', 'e7_pfanne', { dx: -170, dy: 30, ei: [.8, .55, .3, .05][n] });
    H.sitz(k, 'papa', KP, { look: [-.3, .5] }); H.sitz(k, 'du14', KD, { look: [.3, .6] }); teller(k, TD, { berg: kf([[0, .2], [.2, .2], [.3, .36, 'back'], [.62, .36], [.72, .52, 'back'], [1.04, .52], [1.14, BERG, 'back']], k.t) }); teller(k, TP);
    const hub = Math.min(...TT.map(t => Math.abs(k.t - t))); anF(k, m, 'L', 'e7_loeffel', { dx: -60, dy: -Math.min(1, hub / .2) * 50, was: hub > .1 && n < 3 ? 'ei' : undefined });
  }, { weg: [.45, .7, 'lin'] });
  Z([12, 'Alles'], 'KU.e2k8', k => { k.sfx('tick', .38, .3); H.sitz(k, 'papa', KP, { arms: { L: [.05, .5, 'grip', 0, 'front', undefined, .6], R: [.05, .5, 'grip', 0, 'front', undefined, .6] } });
    teller(k, TP); k.prop('e7b_07_kruemel', { welt: TP, s: .75, tiefe: -.1, hoch: kf([[.1, .5], [.38, .012, 'in'], [.46, .03, 'out'], [.54, .012, 'in']], k.t), schatten: 0 }); teller(k, [1.73, .56, .75], { berg: .55, s: .74, tiefe: -.4 }); }, { weg: .5, cam: [900, 606, 1.14] });

  // ==================== 13, 14 Butterbrot ====================
  const HOCH = { L: [-.2, -.16, 'grip', 0, 'front', undefined, .62], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }, TIEF = { ...HOCH, L: [-.02, .34, 'grip', 0, 'front', undefined, .66] };
  Z(13, 'KL.e2k2', k => { uhrKL(k, 9, 45); k.sfx('munch', .62, .45); const d = H.sitz(k, 'du14', H.PL.KL.DU, { blick: -80, look: [0, .7], noblink: true, arms: [[0, TIEF], [.22, HOCH], [.76, TIEF]], talk: [[0, 0], [.35, 0], [.55, .8], [.66, 0], [.85, 0], [.95, .15], [1.05, 0], [1.15, .15], [1.25, 0]] }); H.an(k, d, 'L', 'e7b_07_brot', { daumen: 1, biss: k.t > .62 ? 1 : 0 }); }, { weg: .5, cam: [900, 590, 1.12] });
  Z([13, 'Jules'], 'KL.e2k1', k => { uhrKL(k, 9, 45); hinten(k); k.prop('e7b_07_dose', { welt: [.5, -.08, .71] }); H.sitz(k, 'jule14z', JU, { blick: -100, look: [0, .8], pitch: .2, noblink: true, arms: { L: [.0, .52, 'open', 0, 'front', undefined, .8], R: [.0, .52, 'open', 0, 'front', undefined, .8] } }); const d = H.sitz(k, 'du14', DU, { blick: -80, look: [.1, .7], arms: TIEF, talk: [[0, 0], [.2, .15], [.35, 0], [.55, .15], [.7, 0], [.9, .15], [1.05, 0], [1.25, .15], [1.4, 0]] }); H.an(k, d, 'L', 'e7b_07_brot', { daumen: 1, biss: 1 }); }, { weg: .97, cam: [930, 540, 1.02] });
  Z(14, 'KL.e2k6', k => { uhrKL(k, 9, 45); k.sfx('rumble', 1.0, .3); H.sitz(k, 'jule14z', H.PL.KL.JULE, { emo: 'smile', noblink: true, look: [-.3, .1] }); }, { weg: .5, cam: [960, 540, 1.02] });

};
