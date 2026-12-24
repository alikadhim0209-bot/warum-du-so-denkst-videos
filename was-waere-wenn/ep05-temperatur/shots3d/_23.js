// Gemeinsame Haltungen fuer Kapitel 23: Papa (links) und DU (rechts) sitzen unter der Tafel, Laken um beide, Haende in Kontakt.
//   const _s = require('./_23'); ... const Q = _s(H, T);
//   Q.sitzen(k, 'n14', { papa: {...}, du: {...}, ... }) -> { p, d, hand: [x, y], s }     p, d = Ergebnis von H.A, hand = Bildpunkt der beiden Haende, s = Bildpunkte je Einheit dort
//     Eigene Fahrten n14_e5d (heran), n14q_e5d (seitlich), n15_e5d, n16_e5d, m14_e5d benutzen die Plaetze von n14, n15, n16.
//     2. Angabe = Fahrt (n13..n18, auch m13 m14 m17): waehlt die geprueften Plaetze. n15 = Papa allein nah, n16 = DU allein nah (der andere sitzt ausserhalb des Bildes, das Laken laeuft zu ihm hin).
//     n18: DU von der Seite im Anschnitt, Blick zum Fenster, Papa wird nicht gezeichnet (allein: 'du').
//     papa / du: alles, was H.A kann (emo, look, kopf, tilt, lean, noblink, blinz, sp, ort: [x, y]). Vorgabe: beide schauen geradeaus nach vorn.
//     wert: 37 (Vorgabe, grau) oder Keyframes; Papa und DU einzeln: papa: { wert: 8 }, du: { wert: [[0, 37], ...] }
//     hell: .72 (Zahl! Gesichter warm in der Nacht; am Morgen 0) · laken: 0 = ohne · haende: 0 = ohne (nach dem Ritsch, sonst immer Kontakt) · zahl: 0 = ohne graue 37
//     faeust: { ei: 1, riss, kueken: 1, nass } haengt an DUs Schnur vor dem Laken (0 = weg)
//   Wer in n15/n16 zur anderen Person schaut: papa look [.8, 0], du look [-.8, 0]. Kopf nach vorn lassen, nicht zueinander drehen.
module.exports = (H, T) => {
  const R = require('../../engine/rig'), F3 = require('../../engine/fahrt'), Look = R.Look, { P, shape, line, col, INK, rr } = T, LAK = '#fbf7ec', STREIF = '#7fb2dd', mix = (a, b, u) => a + (b - a) * u;
  const PLATZ = { n13: [[-1.06, 3.15], [-.3, 3.15]], n14: [[-1.06, 3.3], [-.12, 3.3]], n15: [[-.93, 3.15], [.42, 3.15]], n16: [[-1.5, 3.2], [-.36, 3.15]], n17: [[-1.08, 3.15], [-.3, 3.15]], n18: [[-1.1, 3.15], [-.36, 3.24]], n15_e5d: [[-.93, 3.15], [.64, 3.15]], n16_e5d: [[-1.95, 3.2], [-.36, 3.15]] };
  const lakenUm = (c, l, r, t, o) => { // Umriss folgt den echten Schultern
    const sl = l.s, sr = r.s, m = (l.ppm + r.ppm) / 800, [lx, ly] = l.neck, [rx, ry] = r.neck, wl = l.B.tw * .62 * sl, wr = r.B.tw * .66 * sr, bl = l.y - 14 * m, br = r.y - 14 * m, M = [(lx + wl + rx - wr) / 2, Math.max(ly, ry) + 92 * m], bm = (bl + br) / 2 + 12 * m;
    const p = k => { k.moveTo(lx - wl * 1.12, ly + 64 * sl); k.bezierCurveTo(lx - wl, ly + 6 * sl, lx - wl * .5, ly + 8 * sl, lx, ly + 26 * sl); k.bezierCurveTo(lx + wl * 1.1, ly + 14 * sl, M[0] - 26 * m, M[1] - 66 * m, M[0], M[1]); k.bezierCurveTo(M[0] + 26 * m, M[1] - 66 * m, rx - wr * 1.1, ry + 14 * sr, rx, ry + 26 * sr); k.bezierCurveTo(rx + wr * .5, ry + 8 * sr, rx + wr, ry + 6 * sr, rx + wr * 1.12, ry + 64 * sr);
      k.bezierCurveTo(rx + wr * 1.4, mix(ry, br, .5), rx + wr * 1.5, br - 30 * m, rx + wr * 1.75, br); k.quadraticCurveTo(mix(M[0], rx + wr * 1.5, .5), Math.max(br, bm) + 26 * m, M[0], bm); k.quadraticCurveTo(mix(M[0], lx - wl * 1.5, .5), Math.max(bl, bm) + 26 * m, lx - wl * 1.75, bl); k.bezierCurveTo(lx - wl * 1.5, bl - 30 * m, lx - wl * 1.4, mix(ly, bl, .5), lx - wl * 1.12, ly + 64 * sl); k.closePath(); };
    shape(c, p, LAK, { lw: 8 * m, shW: 30 * m }); c.save(); c.beginPath(); p(c); c.clip();
    for (const d of [24, 50]) { c.beginPath(); c.moveTo(lx - wl * 1.8, bl - d * m); c.quadraticCurveTo(mix(M[0], lx - wl * 1.5, .5), Math.max(bl, bm) + (22 - d) * m, M[0], bm - d * m); c.quadraticCurveTo(mix(M[0], rx + wr * 1.5, .5), Math.max(br, bm) + (22 - d) * m, rx + wr * 1.8, br - d * m); c.lineWidth = 13 * m; c.strokeStyle = col(STREIF); c.stroke(); }
    const f = 'rgba(110,110,160,.24)', b = 10 * m; for (const [x, y, w, s, y1] of [[lx, ly, wl, sl, bl], [rx, ry, wr, sr, br]]) { line(c, [[x - w * .62, y + 60 * s], [x - w * .8, mix(y, y1, .55)], [x - w * 1.0, y1]], b, f); line(c, [[x + w * .6, y + 74 * s], [x + w * .74, mix(y, y1, .55)], [x + w * .92, y1]], b, f); }
    line(c, [M, [M[0] + 10 * m, mix(M[1], bm, .5)], [M[0] - 4 * m, bm]], 7 * m, 'rgba(60,40,110,.55)'); // hier schlagen die Kanten uebereinander
    if (o.abdruck !== 0) { c.translate(rx + wr * .72, mix(ry, br, .62)); c.rotate(.2); c.scale(m, m); P.draw(c, 'e5_abdruck', {}, 0); } c.restore();
    c.beginPath(); p(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = 8 * m * Look.strich; c.stroke(); return { M, m };
  };
  const haende = (c, l, r, M, m, o) => { // DUs Hand haelt das Laken zu, Papas Hand liegt darueber
    const g = f => R.hand, h = (f, x, y, w, d) => { const sp = f.sp, s = f.s * f.B.aw / 54 * (sp.handS || 1) * 1.02 * 1.42; g()(c, 'grip', x, y, w, d, s, sp.handschuh || sp.skin); };
    h(r, M[0] + 17 * m, M[1] + 22 * m, Math.PI - .25, -1); h(l, M[0] - 8 * m, M[1] + 8 * m, .3, 1);
    if (o.zahl !== 0) { const z = o.zahlen || ['37', '#8d8784', 'rgba(255,255,255,.6)', .1]; c.save(); c.translate(M[0] + 10 * m, M[1] + 14 * m); c.rotate(-.12); c.scale(.1, .1); c.font = `${(o.zahlG || 40) * m * 10}px Lilita`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = z[2]; c.lineWidth = 40 * m * 10 * z[3]; c.strokeText(z[0], 0, 0); c.fillStyle = col(z[1]); c.fillText(z[0], 0, 0); c.restore(); }
  };
  const UNTER = { L: [-.12, .52, 'relax', 0, 'front', undefined, .12], R: [-.12, .52, 'relax', 0, 'front', undefined, .12] }; // echte Arme bleiben unter dem Laken
  const lakenEiner = (c, f) => { const [x, y] = f.neck, s = f.s, w = f.B.tw * .7 * s, y1 = f.y, p = k => { k.moveTo(x - w * 1.1, y + 60 * s); k.bezierCurveTo(x - w, y + 4 * s, x - w * .5, y + 14 * s, x - w * .1, y + 30 * s); k.bezierCurveTo(x + w * .5, y + 6 * s, x + w, y - 6 * s, x + w * 1.15, y + 60 * s); k.bezierCurveTo(x + w * 1.5, mix(y, y1, .5), x + w * 1.6, y1, x + w * 1.7, y1); k.lineTo(x - w * 1.9, y1); k.bezierCurveTo(x - w * 1.5, y1, x - w * 1.4, mix(y, y1, .5), x - w * 1.1, y + 60 * s); k.closePath(); }; shape(c, p, LAK, { lw: 8 * s, shW: 30 * s }); for (const d of [-.5, .4]) line(c, [[x + d * w, y + 60 * s], [x + d * w * 1.5, mix(y, y1, .6)], [x + d * w * 1.8, y1]], 10 * s, 'rgba(110,110,160,.24)'); };
  const sitzen = (k, fahrt = 'n13', o = {}) => {
    const id = 'n' + fahrt.slice(1).replace(/q?_.*/, ''), pl = PLATZ['n' + fahrt.slice(1)] || PLATZ[id] || PLATZ.n13, nacht = fahrt[0] === 'n', hell = o.hell === undefined ? nacht ? .72 : 0 : o.hell, w = o.wert === undefined ? 37 : o.wert, { ort: op, ...pa } = o.papa || {}, { ort: od, ...du } = o.du || {};
    const [px, py] = op || pl[0], [dx, dy] = od || pl[1], geist = id === 'n18';
    if (nacht) H.licht(k, (px + dx) / 2, 3.2, .75, 1.5, .16, '255,190,120');
    const p = H.boden(k, 'papast', [px, py], -90, { arms: UNTER, wert: w, hell, look: [0, .1], tiefe: -.3, ...(geist ? { alpha: 0, schatten: 0 } : {}), ...pa });
    const d = H.boden(k, 'du13', [dx, dy], geist ? -114 : -90, { arms: UNTER, wert: w, hell, look: [0, .1], tiefe: -.35, ...du });
    const wo = [(px + dx) / 2, Math.min(py, dy), 0]; let e = {};
    if (o.laken !== 0 && !geist) H.mitLicht(k, hell * .55, () => H.imBild(k, wo, c => { const { M, m } = lakenUm(c, p, d, k.t, o); if (o.haende !== 0) haende(c, p, d, M, m, o); }, { tiefe: -.6, weit: 6 }));
    if (o.laken !== 0 && geist) H.mitLicht(k, hell * .55, () => H.imBild(k, d.welt, c => lakenEiner(c, d), { tiefe: -.6 }));
    { const m = (p.ppm + d.ppm) / 800, wl = p.B.tw * .62 * p.s, wr = d.B.tw * .66 * d.s; e = { hand: [(p.neck[0] + wl + d.neck[0] - wr) / 2, Math.max(p.neck[1], d.neck[1]) + 100 * m], s: m }; }
    if (o.faeust !== 0 && !geist) H.mitLicht(k, hell * .55, () => H.faeustling(k, { an: { ...d, welt: [wo[0], wo[1] - .6, 0] }, nass: .5, ei: 1, schnur: 70, ...(o.faeust || {}) }));
    return { p, d, ...e };
  };
  return { sitzen, PLATZ };
};
