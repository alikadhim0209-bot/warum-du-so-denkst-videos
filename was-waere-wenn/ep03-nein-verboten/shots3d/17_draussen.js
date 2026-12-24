// Kapitel 17 - DU geht als Einziges wieder hinaus. Alle anderen sagen Ja und bleiben drin.
module.exports = (S, L) => {
  const { O, Z, vor } = require('./_sa')(L), { P, line, shape, rr, ell, poly, col, INK } = L, F = 'obernicken_f', f = n => ({ fahrt: 'obernicken_f_' + n });
  // offene Haustuer von DU: dunkle Oeffnung und Tuerblatt nach aussen, Angel links wie in der Kulisse c (Ursprung = Schwelle Mitte); o.auf 0..1
  P.reg('dra_tuer', (c, o) => { const a = o.auf === undefined ? 1 : o.auf, b = 206, h = 850; if (a < .02) return; c.scale(-1, 1); c.fillStyle = col('#3a2540'); c.fillRect(-b, -h, b * 2, h); c.strokeStyle = col(INK); c.lineWidth = 9; c.strokeRect(-b, -h, b * 2, h); const w = Math.cos(a * 2.0) * 2 * b, t = Math.sin(a * 2.0) * 60; shape(c, poly([[b, -h], [b - w, -h - t], [b - w, t], [b, 0]]), '#e2452f', { lw: 9, shW: 24 }); if (Math.abs(w) > 90) shape(c, ell(b - w * .86, -h * .46, 15), '#f0b429', { lw: 6, sh: false }); });
  const tuer = (k, auf = 1) => k.prop('dra_tuer', { welt: [5.9, 8.12], s: 1, auf, schatten: 0, tiefe: -.05, dick: 1 }), CHORIN = (k, o = {}) => O.fig(k, 'saenger', { welt: [5.85, 7.85], blick: -110, tiefe: .1, ...o });
  // 1 Raus
  S(1, 'flur_a', { fahrt: 'flur_n1', tint: '#7d86c4' }, k => { k.mood('spannung'); k.weg(.6); O.renn(k, 'du14', vor(k, 3.2, -2.6, .6), vor(k, 2.7, 3.1, .6), 0, 1.15, { emo: 'determined', lean: 16 }); O.fig(k, 'chor2', { welt: vor(k, 4.2, .9, .6), dreh: -40, emo: 'surprised' }); k.sfx('thud', .95, .8); });
  S([1, 'Sie'], F, f('tuer'), k => { k.weg([.2, .6, 'lin']); tuer(k, [[0, .0], [.35, 1.12, 'out'], [.6, .95], [.8, 1]]); O.renn(k, 'du14', [5.9, 7.7], [5.1, 6.1], .12, .6, { emo: 'surprised' }); k.sfx('door', .05, .9); k.sfx('creak', .3, .4); O.laeuten(k, .4, .5); });
  S([1, 'Ganz'], F, f('tuer'), k => { k.weg(.7); tuer(k, [[0, 1], [.5, .92], [1.4, 1]]); O.du(k, { welt: vor(k, 2.9, .62, .7), dreh: [[0, -60], [.8, -150]], emo: 'neutral', noblink: true }); O.laeuten(k, .3, .4); k.sfx('squeak', .5, .3); });
  S(2, F, f('tuer'), k => { k.weg(.9); tuer(k); CHORIN(k, { lean: 10, emo: 'worried', arms: O.BITTE }); O.du(k, { welt: vor(k, 2.5, -.85, .9), dreh: 150, noblink: true }); });
  S(3, F, f('boden'), k => { k.weg([0, .5, 'lin']); k.schaerfe(3, 5); O.du(k, { welt: vor(k, 2.2, 0, .3), dreh: -14, emo: 'neutral', noblink: true, arms: [[0, 'down'], [.6, { L: [.12, .9, 'relax'], R: [.32, -.5, 'point', 0, 'front'] }], [2.0, 'down']] }); O.laeuten(k, .4); });
  S([3, 'Du', 2], F, f('tuer'), k => { k.weg(.5); k.cam([[0, 960, 560, 1.3], [k.d, 960, 555, 1.36, 'lin']]); tuer(k); CHORIN(k, { lean: 8, emo: 'sad', arms: O.BITTE, noblink: true }); O.laeuten(k, .4, .52); });
  S(4, F, f('tuer'), k => { k.weg(.5); tuer(k); CHORIN(k, { emo: 'sad' }); O.du(k, { welt: [[0, 5.0, 6.2], [k.d, 4.0, 5.2, 'lin']], blick: 225, legs: 'walk', arms: 'walk', emo: 'determined', noblink: true }); });
  // 5 Lotte haengt
  S(5, F, f('lotte'), k => { k.weg([0, .6, 'lin']); Z.oben(k); Z.lotte(k); O.du(k, { welt: vor(k, 2.9, .95, .2), dreh: 160, pitch: -.6, emo: 'worried' }); O.laeuten(k, .5); });
  S([5, 'Höher'], F, f('luft'), k => { k.weg([0, .5, 'lin']); Z.lotte(k); O.laeuten(k, .5, .4); });
  S([5, 'Das'], F, f('hoch'), k => { k.weg([0, .8, 'lin']); O.glocke(k, { an: 1, welt: [0, 8.2, 13.2], s: .85 }); Z.oben(k); Z.lotte(k, { y: 7.2 }); O.laeuten(k, .5, .3); });
  // Schraube in der Halterung (sichtbar gedreht), Seile laufen ueber die Rinne nach oben zum JA
  P.reg('dra_schraube', c => { shape(c, ell(0, 0, 60, 60), '#ffd21f', { lw: 11, sh: false }); shape(c, rr(-44, -10, 88, 20, 5), '#6b5200', { lw: 4, sh: false }); });
  const RSEIL = k => { for (const [u, o] of [[-.25, .02], [.0, .22], [1.05, 1.1]]) { const q = [k.p3(u, 7.35, 10), k.p3(o, 7.45, 11.2), k.p3(o + (o - u) * .8, 7.45, 13.2)], w = q[1].ppm * .04; k.draw(c => { c.lineCap = c.lineJoin = 'round'; for (const [f, b] of [[INK, w + 6], ['#f0dcae', w]]) { c.strokeStyle = col(f); c.lineWidth = b; c.beginPath(); q.forEach((a, n) => n ? c.lineTo(a.x, a.y) : c.moveTo(a.x, a.y)); c.stroke(); } }); } };
  const SCHR = (k, a, raus) => { const q = k.p3(.6, 7.4 - raus, 11.2); k.draw(c => { c.translate(q.x, q.y); const s = q.ppm * .13 / 60; c.scale(s, s); c.rotate(a * Math.PI / 180); P.draw(c, 'dra_schraube', {}, 0); }); };
  S([5, 'Die'], F, f('rinne'), k => { k.weg([0, .6, 'lin']); k.shake(.9, .3, 5); O.laeuten(k, .7, .2); k.sfx('squeak', .9, .7); SCHR(k, L.kf([[0, 12], [.9, 12], [1.2, 60, 'out']], k.t), 0); RSEIL(k); });
  S([5, 'Mit', 2], F, f('glocke'), k => { k.weg([0, .5, 'lin']); O.glocke(k, { an: 1 }); O.laeuten(k, .8, .3); k.shake(.35, .25, 6); k.sfx('squeak', .45, .6); });
  S([5, 'dreht'], F, f('rinne'), k => { k.weg(.8); k.cam([[0, 960, 500, 1.2], [k.d, 960, 480, 1.36, 'lin']]); const a = [.15, .15 + 1.12]; let w = 60, r = 0; a.forEach(s => { const u = L.EASE.out(L.clamp((k.t - s) / .35)); w += u * 80; r += u * .05; k.sfx('bell', s - .05, .8); k.sfx('squeak', s + .1, .6); k.shake(s, .25, 9); }); SCHR(k, w, r); RSEIL(k); });
  // 6 Herbert im Dienst
  S(6, F, f('tief'), k => { k.weg([0, .6, 'lin']); k.schaerfe(3, 5); for (let i = 0; i < 4; i++) O.seil(k, [1.7 + i * .22, 6.3, 4], [1.6 + i * .3, 6.1, .02], { b: .03, quer: .2 }); O.dackel(k, { welt: vor(k, 3.1, -.1, .3), s: 1.75, mode: 'sitz', flip: 1 }); O.laeuten(k, .5, .1); k.sfx('bark', 1.4, .5); });
  S([6, 'Aber'], F, f('lotte'), k => { k.weg([.3, .7, 'lin']); Z.oben(k); Z.lotte(k); const j = Math.max(0, O.S_((k.t - .3) * 5.2)); O.dackel(k, { welt: vor(k, 3.0, -.7, .5), hoch: .55 + j * .7, s: 1.25, mode: 'stand', kopf: -35, schatten: 0 }); O.laeuten(k, .5, .2); k.sfx('bark', .5, .6); k.sfx('bark', 1.7, .5); });
  // 7 Zwoelf braucht es
  const zieh = (k, n, w, o = {}) => { const u = Math.max(0, O.S_(k.t * 4)) * 8, du = q => O.du(k, { welt: w, dreh: 150, lean: -u, emo: 'strain', arms: Z.ZUG, ...o, ...q }), seile = (r, teil) => { for (let i = 0; i < n; i++) Z.anSeil(k, r, [1.5 + i * .5, 6.6, 5], { durch: 0, quer: i * .16, vorn: o.dreh < 0 ? -1 : 1, teil }); }; seile(du({ alpha: 0, schatten: 0 }), 'h'); const r = du({}); seile(r, 'v'); return r; };
  S(7, F, f('boden'), k => { k.weg([0, .5, 'lin']); for (let i = 0; i < 7; i++) { O.seil(k, [.7 + i * .32, 6.0, 4], [.5 + i * .4, 5.6, .02], { b: .03, quer: .15 }); O.seil(k, [.5 + i * .4, 5.6, .02], [.1 + i * .5, 4.9 + (i % 3) * .2, .02], { b: .03, quer: .2 }); } O.du(k, { welt: vor(k, 3.4, -1.0, .2), dreh: 60, look: [.3, .9], pitch: .5, emo: 'worried' }); });
  S([7, 'Du'], F, f('boden'), k => { const n = k.w('Nichts'); k.weg(.4); zieh(k, 1, vor(k, 3.3, 0), { dreh: 80, emo: [[0, 'strain'], [n, 'worried']] }); O.laeuten(k, .3, .3); });
  S([7, 'An', 2], F, f('tief'), k => { const n = k.w('Nichts'); k.weg(.5); zieh(k, 2, vor(k, 3.2, -.1), { dreh: -80, emo: [[0, 'strain'], [n, 'sad']] }); O.laeuten(k, .3, .1); });
  S([7, 'Dafür'], F, f('boden'), k => { k.weg(.8); k.schaerfe(3, 5); O.du(k, { welt: vor(k, 2.3, 0, .8), dreh: 24, emo: 'worried', noblink: true, look: [.1, -.8], pitch: -.3 }); });
  // 8 Alle Laeden zu
  S(8, F, f('volk'), k => { k.mood('traurig'); k.weg([0, .6, 'lin']); O.du(k, { welt: vor(k, 2.6, .3, .3), dreh: [[0, 60], [.6, 180, 'io']], noblink: true }); O.laeuten(k, .3); });
  S([8, 'Alle'], F, f('vogel'), k => { k.weg([.2, .6, 'lin']); O.du(k, { welt: [1.0, 3.4], blick: -60 }); });
  S(9, F, f('boden'), k => { k.weg([.5, .7, 'lin']); k.schaerfe(3, 5); O.du(k, { welt: vor(k, 2.2, 0, .6), dreh: 10, emo: 'worried', noblink: true, arms: { L: [.3, -.32, 'open', 0, 'front'], R: [.3, -.32, 'open', 0, 'front'] } }); });
  S(10, F, f('volk'), k => { k.weg(.5); O.du(k, { welt: vor(k, 3.2, 0), dreh: 180, noblink: true, arms: 'down' }); for (const [x, z] of [[-9, 4.4], [-2, 4.4], [4.8, 4.4]]) { const p = k.p3(x, -10, z); if (k.t < .75) O.puls(k, p.x, p.y, 190, .75); } });
  S(11, F, f('turm'), k => { k.weg(.6); Z.oben(k); Z.lotte(k); O.glocke(k, { an: 1 }); O.du(k, { welt: vor(k, 4.6, .1, .6), dreh: 0, emo: 'neutral', noblink: true }); O.laeuten(k, .25, .2); });
  S(12, F, f('boden'), k => { O.fenster(k, [[null, 330], ['filz', 960, { dreh: 14, emo: 'awkward', noblink: true, talk: k.t < .75 ? undefined : 0 }, [[0, 0], [.12, .62, 'out'], [.85, .62], [1.0, 0, 'in']]], [null, 1590]], { auf: 0, lad: '#c9533a' }); k.weg(.5); k.sfx('creak', 0, .5); k.sfx('shutter', .95, .9); });
};
