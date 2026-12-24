// Kapitel 18, Version 2 - Schweigeangeln: 64 Angler, ein Eimer, ein Versprechen, das keiner hoert. Kulisse e2d_see, Fahrten sets/fahrten/e2d_see_da.py.
// Seiten: Quast links, DU rechts (Kamera vom Weg aus). DU ist auf null: nichts, was DU tut, macht ein Geraeusch.
const DU = 'du13', IRMI = 'irmimantel', QUAST = 'quastangel', PELIN = 'pelin', MAMA = 'mamabus';
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => {
  const See = require('../e2d_see')({ P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }), O = See.O, G = Math.PI / 180;
  // ---------- Requisiten ----------
  const handy = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, rr(-19, -74, 38, 78, 8), f, { lw: 6, shW: 8 }); shape(c, rr(-13, -66, 26, 54, 3), '#24304a', { lw: 0, sh: false }); c.restore(); };
  P.reg('e2d_da_handy', (c, o) => handy(c, 0, 0, 0, o.farbe || '#ff7a3d'));
  P.reg('e2d_da_eimer', (c, o) => { // Ursprung = Henkel oben Mitte; Eimer haengt darunter, .3 m hoch
    line(c, [[-60, 78], [-46, 22], [0, 0], [46, 22], [60, 78]], 8, '#5b6270'); shape(c, ell(0, 80, 64, 17), '#3a5a72', { lw: 7, sh: false });
    [[-34, 96, -.3, '#e8553c'], [30, 94, .26, '#5fb0d8'], [-6, 90, -.06, '#ffd23e'], [12, 104, .12, '#f4f6ff'], [-22, 108, -.12, '#6fc08a']].slice(0, o.n || 5).forEach(q => handy(c, ...q));
    if (o.neu) handy(c, 38, 104, .3, '#ff7a3d'); c.beginPath();
    shape(c, k => { k.moveTo(-64, 80); k.quadraticCurveTo(0, 114, 64, 80); k.lineTo(48, 196); k.quadraticCurveTo(0, 214, -48, 196); k.closePath(); }, '#4f9fd0', { shW: 22 }); });
  P.reg('e2d_da_heft', (c, o) => { // Quasts Klemmbrett von vorn schraeg; o.haken 0..1 = der letzte Haken waechst
    shape(c, rr(-82, -112, 164, 216, 10), '#a8703a', { shW: 14 }); shape(c, rr(-70, -92, 140, 184, 4), '#fffdf2', { lw: 5, sh: false }); shape(c, rr(-30, -122, 60, 26, 7), '#aab6c6', { lw: 6, sh: false });
    for (let i = 0; i < 4; i++) { const y = -62 + i * 34; line(c, [[-28, y], [54 - (i * 13) % 22, y]], 5, '#9aa3b8'); if (i < 3) line(c, [[-58, y - 2], [-50, y + 8], [-37, y - 12]], 6, '#3f8f5a'); }
    const h = o.haken || 0, y = 42; if (h > 0) { const a = Math.min(1, h / .4), b = Math.max(0, (h - .4) / .6), q = [[-60, y - 6], [-60 + 11 * a, y - 6 + 14 * a]]; if (b) q.push([-49 + 26 * b, y + 8 - 32 * b]); line(c, q, 9, '#3f8f5a'); } if (o.haut) shape(c, rr(-98, 66, 46, 26, 13), o.haut, { lw: 7, shW: 6 }); });
  P.reg('e2d_da_stift', c => { line(c, [[0, 0], [26, -92]], 17); line(c, [[2, -8], [26, -92]], 9, '#ffd23e'); });
  P.reg('e2d_da_karte', (c, o) => { shape(c, rr(-150, -52, 300, 104, 8), '#fffdf6', { shW: 16 }); c.save(); c.font = '31px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#2f2c55'); c.fillText('ENTSCHULDIGUNG', 0, 12); c.restore(); if (o.haut) for (const d of [-1, 1]) shape(c, rr(d * 142 - 22, 14, 44, 24, 12), o.haut, { lw: 7, shW: 6 }); });
  P.reg('e2d_da_decke', (c, o) => { // zusammengelegt, haengt ueber dem Unterarm
    shape(c, smooth([[-58, -8], [-40, -24], [40, -24], [58, -8], [60, 96], [56, 116], [-54, 122], [-62, 100]]), '#ff9a5a', { shW: 22 }); line(c, [[-58, 84], [58, 78]], 11, '#ffe08a'); line(c, [[-59, 100], [58, 94]], 6, '#ffe08a'); });
  P.reg('e2d_da_reiher', (c, o, t) => { // wie e2d_reiher, aber der Kopf dreht sich: o.kopf 1 = rechts, -1 = links
    const w = Math.sin(t * .7) * 2, f = o.kopf === undefined ? 1 : o.kopf; for (const x of [-9, 12]) { line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 13); line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 6, '#c9a94a'); }
    shape(c, smooth([[-100, -150], [-60, -218], [10, -252], [56, -226], [50, -180], [0, -150], [-50, -146]]), '#8fa3b8', { shW: 26 }); shape(c, smooth([[-112, -140], [-60, -200], [6, -214], [-20, -168], [-70, -146]]), '#5f7690', { lw: 7, sh: false });
    tube(c, [38, -218], [96, -300], [46 + w, -384], 24, '#dfe6ee'); c.save(); c.translate(54 + w, -392); const b = Math.sign(f || 1) * Math.max(.3, Math.abs(f)); c.scale(b, 1);
    line(c, [[-16, -6], [-74, 12]], 9); shape(c, poly([[18, -8], [104, 10], [18, 14]]), '#e8a93c', { lw: 7, sh: false }); shape(c, ell(0, 0, 28, 22), '#f2f5f8', { lw: 8, sh: false }); line(c, [[-24, -14], [12, -14]], 8); if (o.lid) line(c, [[2, -5], [18, -5]], 6, '#8fa3b8'); c.fillStyle = col(INK); c.beginPath(); c.arc(10, -2, 4.5, 0, 7); c.fill(); c.restore(); });
  // ---------- Figuren ----------
  const zurKamera = (k, w, blick) => { const K = k.q3.kam; return ((blick - Math.atan2(K[1] - w[1], K[0] - w[0]) / G) % 360 + 540) % 360 - 180; }; // 0 = zur Kamera, 90 = Profil rechts
  const GLAS = { L: [-.2, -.42, 'grip', 0, 'front', undefined, .62], R: [-.2, -.42, 'grip', 0, 'front', undefined, .62] };
  function irmi(k, o = {}, glas = 1) { // sitzt am Stegende, Fernglas vor den Augen
    const blick = o.blick === undefined ? 127 : o.blick, w = zurKamera(k, O.irmi, blick) * G, s = Math.sin(w), z = Math.cos(w);
    const rohr = c => { if (!glas || z < -.45) return; const y = 8, zug = [[-1, 0], [1, 0]].sort((a, b) => -(a[0] * s) + (b[0] * s)); // hinteres Rohr zuerst
      for (const [d] of zug) { const l = d * 54, A = [l * z + 146 * s, y], B = [l * z + 262 * s, y + 10 * z]; line(c, [A, B], 78); line(c, [A, B], 60, '#3b4a63'); line(c, [[A[0] * .5 + B[0] * .5, y + 4], B], 74); line(c, [[A[0] * .5 + B[0] * .5, y + 4], B], 58, '#55688a');
        if (z > .1) { shape(c, ell(B[0], B[1], 37 * Math.max(.3, z), 37), '#2b3348', { lw: 7, sh: false }); shape(c, ell(B[0], B[1], 25 * Math.max(.3, z), 25), '#7fc4e8', { lw: 4, sh: false }); line(c, [[B[0] - 10 * z, B[1] - 12], [B[0] + 2 * z, B[1] - 16]], 6, '#ffffff'); } } };
    return k.actor(IRMI, { welt: O.irmi, legs: 'sit', seat: See.sitzE(k, IRMI, .43), blick, ruhig: true, arms: glas ? GLAS : 'lap', emo: 'neutral', overHead: rohr, noblink: true, ...o });
  }
  const du = (k, o = {}) => k.actor(DU, { welt: O.du, zu: O.quast, ruhig: true, free: false, emo: 'deadpan', ...o });
  const HALT = { L: [.06, .34, 'fist', 0, 'front', undefined, .9], R: [.16, .95, 'relax'] };
  function quast(k, o = {}, eimer = 1) { // streng; der Eimer haengt an der Hand, die zu DU zeigt
    const a = k.actor(QUAST, { welt: O.quast, zu: O.du, ruhig: true, emo: 'deadpan', arms: eimer ? HALT : 'down', ...o });
    if (eimer) k.prop('e2d_da_eimer', { at: [a.handL[0], a.handL[1] + 6, a.ppm], rot: Math.sin(k.wt * 2.3) * 1.6, neu: eimer > 1 }); return a;
  }
  const still = i => ({ emo: rnd(i + 3) > .72 ? 'calm' : 'neutral', noblink: rnd(i) > .4 }), ohne = (...L) => i => L.includes(i) ? null : still(i);
  const stoepsel = (k, blick) => c => { const w = zurKamera(k, O.mama, blick); for (const d of [-1, 1]) { const L = (d * 97 + w) * G, z = Math.cos(L); if (z < -.15) continue; const x = Math.sin(L) * 156; shape(c, ell(x, 16, 15, 17), '#ff8a2a', { lw: 6, sh: false }); shape(c, ell(x + Math.sin(L) * 5, 15, 7, 9), '#ffc06a', { lw: 0, sh: false }); } };
  function mama(k, o = {}) { // schlaeft fest; Decke = 1: zugedeckt
    const blick = 114, { decke, ...r } = o; return k.actor(MAMA, { welt: O.mama, legs: 'sit', seat: See.sitzE(k, MAMA, .43), blick, ruhig: true, emo: 'sleep', arms: 'lap', tilt: 11 + Math.sin(k.wt * 1.5) * 1.6, talk: .16 + .1 * Math.sin(k.wt * 1.5), noblink: true, overHead: stoepsel(k, blick), tiefe: decke ? -.42 : undefined, ...r,
      front: decke ? (c, i) => { const [x, y] = i.neck, W = i.B.tw, s = Math.sin(i.dreh * G), br = Math.sin(k.wt * 1.5) * 3, f = s < 0 ? -1 : 1, X = v => x + f * v, a = Math.abs(s); // ueber Bauch, Knie und Schienbeine
        shape(c, smooth([[X(-W * .5), y + 40], [X(0), y + 14 - br], [X(W * .46), y + 34 - br], [X(W * .56 + 30 * a), y + 130], [X(W * .7 + 120 * a), y + 196], [X(W * .74 + 150 * a), y + 250], [X(W * .74 + 146 * a), y + 372], [X(W * .3 + 60 * a), y + 384], [X(-W * .2), y + 330], [X(-W * .6), y + 288], [X(-W * .62), y + 150]]), '#ff9a5a', { shW: 40 });
        line(c, [[X(W * .55 + 30 * a), y + 168], [X(W * .4), y + 214], [X(W * .1), y + 226]], 7, 'rgba(120,40,40,.35)'); line(c, [[X(W * .74 + 140 * a), y + 338], [X(W * .3 + 60 * a), y + 350], [X(-W * .2), y + 298], [X(-W * .56), y + 258]], 13, '#ffe08a'); } : undefined });
  }

  // 1 Totale vom Wasser: alle 64 in zwei Reihen, keiner sagt was
  S(1, 'e2d_see_leer', { fahrt: 'e2d_see_da1' }, k => { k.trans('fade', .25); k.mood('keine'); k.weg([0, .9, 'lin']); See.angler(k, still); mama(k); du(k, { arms: 'down' }); quast(k); irmi(k); k.sfx('chirp', .5, .22); });
  // 2 Die Reihe von der Seite; nur einer schaut kurz zum Nachbarn, der schaut nicht zurueck
  S([1, 'Angler'], 'e2d_see_leer', { fahrt: 'e2d_see_da2' }, k => { k.weg([0, 1, 'lin']); irmi(k); See.angler(k, i => i === 25 ? { emo: 'deadpan', look: [[0, 0, 0], [.7, 0, 0], [.85, .9, 0], [1.5, .9, 0], [1.65, 0, 0]] } : still(i)); k.sfx('drip', 1.0, .25); });
  // 3 Quast haelt den Eimer hin
  S([1, 'Herr'], 'e2d_see_leer', { fahrt: 'e2d_see_da3' }, k => {
    const h = k.w('hält') - .1; k.weg([0, .8, 'lin']); See.angler(k, still); irmi(k);
    quast(k, { arms: [[0, { L: [.2, .86, 'fist', 0, 'front', undefined, .3], R: HALT.R }], [h, HALT]] }); du(k, { arms: 'down', look: [[0, 0, 0], [h + .3, 0, .5]] });
  });
  // 4 In den Eimer: DUs Handy faellt hinein. Man hoert nichts
  S([2, 'Handys'], 'e2d_see_leer', { fahrt: 'e2d_see_da14', off: -.2 }, k => {
    const f = .45; k.weg(0); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.08]]); const X = 960, Y = 390, m = 1000, z = m / 400, wk = Math.sin(k.t * 2.2) * 1.2, faust = (c, farbe, haut) => { tube(c, [0, 0], [0, -120], [0, -420], 92, farbe); shape(c, rr(-50, -54, 100, 26, 9), shade(farbe, -.12), { lw: 7, sh: false }); shape(c, rr(-44, -34, 88, 74, 30), haut, { shW: 14 }); for (const x of [-20, 2, 24]) line(c, [[x, 4], [x, 34]], 6); };
    const g = k.kf([[0, 2], [f, 2], [f + .3, 96, 'in']]), los = k.kf([[f, 0], [f + .5, -150, 'io']]);
    if (k.t < f + .3) k.prop('e2d_da_handy', { at: [X + k.kf([[0, 84], [f, 84], [f + .3, 44, 'in']]) * z, Y + g * z - 60, m], rot: [[f, 20], [f + .3, 17]] });
    k.prop('e2d_da_eimer', { at: [X, Y, m], rot: wk, neu: k.t >= f + .3 }); k.draw(c => { c.save(); c.translate(X, Y); c.scale(z, z); c.save(); c.rotate(.5 * -1); faust(c, '#8fa866', '#ecbd9c'); c.restore(); c.translate(104, -88 + los); c.rotate(.62); faust(c, '#1f9d8f', '#e9b48a'); c.restore(); });
  });
  // 5 Ueber DUs Schulter: kein Mucks
  S([2, 'Und'], 'e2d_see_leer', { fahrt: 'e2d_see_da4' }, k => {
    k.weg([0, 1, 'lin']); See.angler(k, still); quast(k, { tilt: [[0, 0], [.5, 4], [1.1, 2]], arms: [[0, HALT], [.3, { L: HALT.L, R: [.42, -.12, 'pointup', 0, 'front', undefined, .3] }]] }, 2); du(k, { weich: 3.5 });
  });
  // 6 Nah: Versprochen?
  S([2, 'Versprochen'], 'e2d_see_leer', { fahrt: 'e2d_see_da5' }, k => { k.weg([.05, .22, 'lin']); See.angler(k, still); quast(k, { emo: 'deadpan', arms: 'down', tilt: 5, noblink: true }, 0); });
  // 7 DU sagt es. Laut und deutlich. Es kommt nichts
  S(3, 'e2d_see_leer', { fahrt: 'e2d_see_da6' }, k => { k.weg(.4); mama(k); du(k, { arms: 'down', emo: 'smile', tilt: [[0, 0], [.35, 4]], noblink: true }); });
  // 8 Quast wartet
  S(4, 'e2d_see_leer', { fahrt: 'e2d_see_da4' }, k => { k.weg(.9); See.angler(k, still); quast(k, { noblink: true, kopf: [[0, 0], [.15, 0], [.5, 42, 'io']], tilt: [[0, 3], [.15, 3], [.5, 9]] }, 2); du(k, { weich: 3.5, emo: 'smile' }); });
  // 9 Pointe: er nickt und macht einen Haken. Eine Grille
  S([4, 'Er', 2], 'e2d_see_leer', { fahrt: 'e2d_see_da5' }, k => {
    const z = k.w('zufrieden') - .1; k.weg([0, .12, 'lin']); See.angler(k, still); const h = clamp((k.t - z) / .3), weg = EASE.io(clamp((k.t - z - .35) / .3));
    const a = quast(k, { emo: [[0, 'deadpan'], [z + .3, 'smug']], pitch: [[0, 0], [.2, 0], [.38, .7], [.6, 0], [z - .1, 0], [z + .05, .8], [z + .5, .8], [z + .7, 0]], look: [[0, 0, 0], [z - .1, 0, 1], [z + .5, 0, 1], [z + .6, 0, 0]], arms: { L: [-.1, .3, 'grip', 0, 'front', undefined, .5], R: [-.05, .3, 'grip', 0, 'front', undefined, .55] }, noblink: true }, 0);
    k.prop('e2d_da_heft', { at: [a.neck[0] + .16 * a.ppm, a.neck[1] + .26 * a.ppm, a.ppm], rot: 5, haken: h, haut: '#ecbd9c' }); const m = a.ppm, SX = a.neck[0] + (.01 + h * .09 + weg * .13) * m, SY = a.neck[1] + (.385 - h * .1 + weg * .1) * m; k.prop('e2d_da_stift', { at: [SX, SY, m] });
    k.draw(c => { const q = m / 400; c.save(); c.translate(SX, SY); c.scale(q, q); const sx = (a.neck[0] + .25 * m - SX) / q, sy = (a.neck[1] + .1 * m - SY) / q; tube(c, [sx, sy], [Math.max(sx + 26, 120), 40], [50, -30], 58, '#8fa866'); shape(c, rr(2, -58, 54, 44, 19), '#ecbd9c', { lw: 7, shW: 8 }); for (const y of [-46, -33]) line(c, [[3, y], [24, y]], 5); c.restore(); });
    k.sfx('paper', z, .22); k.sfx('chirp', z + .75, .4);
  });
  // 10 Mama, wie jedes Jahr
  S(5, 'e2d_see_leer', { fahrt: 'e2d_see_da7' }, k => { k.mood('gemuetlich'); k.weg([0, .8, 'lin']); See.angler(k, ohne(33)); mama(k); });
  // 11 Zum Schlafen
  S([5, 'Zum'], 'e2d_see_leer', { fahrt: 'e2d_see_da8' }, k => { k.weg([0, 1, 'lin']); mama(k); });
  // 12 Decke?
  const pelin = (k, o = {}) => k.actor(PELIN, { welt: [3.75, -2.45], zu: O.mama, ruhig: true, emo: 'deadpan', ...o });
  S(6, 'e2d_see_leer', { fahrt: 'e2d_see_da7' }, k => {
    k.weg(1); See.angler(k, ohne(33)); mama(k); const a = pelin(k, { lean: [[0, -4], [.4, -9]], arms: { L: [.1, .3, 'palm', 0, 'front', undefined, .6], R: [-.05, .3, 'fist', 0, 'front', undefined, .55] } }); k.prop('e2d_da_decke', { at: [a.handR[0], a.handR[1], a.ppm] });
  });
  // 13 Zugedeckt. Hand auf
  S([6, 'Stunde'], 'e2d_see_leer', { fahrt: 'e2d_see_da7' }, k => { k.weg(1); See.angler(k, ohne(33)); mama(k, { decke: 1 }); pelin(k, { lean: -3, look: [0, .2], noblink: true, arms: { L: [.05, .18, 'open', 0, 'front', undefined, .46], R: [.15, .95, 'relax'] } }); k.sfx('kasse', .55, .3); });
  // 14 Ganz vorne Irmi: hebt das Fernglas
  S(7, 'e2d_see_leer', { fahrt: 'e2d_see_da9' }, k => { k.mood('ruhig'); const f = k.w('guckt') - .1; k.weg([0, .7, 'lin']); See.angler(k, still); irmi(k, { arms: [[0, 'lap'], [f, GLAS]] }, k.t > f + .2); });
  // 15 Fernglasblick: der Reiher steht da. Er dreht einmal den Kopf
  S([7, 'auf'], 'e2d_see_leer', { fahrt: 'e2d_see_da10' }, k => {
    k.weg(.5); k.cam([[0, 950, 540, 1.1], [k.d, 975, 535, 1.12]]); k.prop('e2d_da_reiher', { welt: O.reiher, s: 1.6, kopf: [[0, 1], [.55, 1], [.75, -1]] }); See.wellen(k, O.reiher[0], O.reiher[1], { r0: .3, r1: 1.4, a: .35 });
    k.screen(c => { c.beginPath(); c.rect(-20, -20, 1960, 1120); c.arc(690, 540, 500, 0, 7); c.fillStyle = '#10131f'; c.save(); c.beginPath(); c.moveTo(-20, -20); c.lineTo(1940, -20); c.lineTo(1940, 1100); c.lineTo(-20, 1100); c.closePath(); const q = Math.acos(270 / 500); c.moveTo(960, 540 - Math.sin(q) * 500); c.arc(690, 540, 500, -q, q, true); c.arc(1230, 540, 500, Math.PI - q, Math.PI + q, true); c.closePath(); c.fill('evenodd'); c.restore(); });
  });
  // 16 Sonst guckt sie keinen an: hinter ihr winkt einer
  S([7, 'Sonst'], 'e2d_see_leer', { fahrt: 'e2d_see_da15' }, k => { k.weg([0, 1, 'lin']); See.angler(k, i => i === 43 ? { arms: [[0, 'lap'], [.35, { L: [.6, -.72, 'open', .16], R: [.16, .95, 'relax'] }], [1.5, 'lap']], emo: 'smile', zu: O.irmi } : still(i)); irmi(k, { blick: 119 }); });
  // 17 Ueber DUs Schulter: der lange Steg, Irmis Ruecken
  S(8, 'e2d_see_leer', { fahrt: 'e2d_see_da11' }, k => { k.weg([0, .9, 'lin']); See.angler(k, still); irmi(k); du(k, { zu: O.irmi, weich: 3 }); });
  // 18 DU, die Karte in der Hand
  S([8, 'Aber'], 'e2d_see_leer', { fahrt: 'e2d_see_da6' }, k => {
    k.weg([.6, 1, 'lin']); mama(k); const a = du(k, { zu: undefined, blick: 84, emo: 'neutral', look: [[0, 0, 0], [.35, 0, .8], [.75, 0, .8], [.95, .5, -.1]], arms: { L: [-.1, .3, 'grip', 0, 'front', undefined, .5], R: [-.1, .3, 'grip', 0, 'front', undefined, .5] } });
    k.prop('e2d_da_karte', { at: [(a.handL[0] + a.handR[0]) / 2, (a.handL[1] + a.handR[1]) / 2 + .02 * a.ppm, a.ppm], rot: -2, haut: '#e9b48a' });
  });
  // 19 DUs Blick: ueber den See, heran an die Schwaene am anderen Ufer
  S([8, 'abholen'], 'e2d_see_leer', { fahrt: 'e2d_see_da12', off: .22 }, k => { k.weg([[0, 0], [.55, 1, 'io']]); See.wellen(k, 9, 110, { r0: .6, r1: 5 }); k.sfx('wind', .1, .15); });
  // 20 Nummer sieben, muede, zwischen den schoeneren
  S(9, 'e2d_see_verleih', { fahrt: 'e2d_see_da13', lead: .3 }, k => { k.weg([0, 1, 'lin']); k.cam([[0, 960, 540, 1.02], [k.d * .5, 960, 546, 1.03], [k.d, 960, 540, 1.04]]); See.wellen(k, 6, 141, { r0: 2.4, r1: 4.2 }); k.sfx('drip', .7, .3); });
};
