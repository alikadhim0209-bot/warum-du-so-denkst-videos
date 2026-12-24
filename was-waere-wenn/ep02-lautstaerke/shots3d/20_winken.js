// Kapitel 20, Folge 2 – Winken: DU steckt im Schwan fest, 80 m weiter winken 64 Angler freundlich zurueck.
// Echte Kamera (sets/fahrten/e2d_see_dc.py). Kamera immer auf der Ostseite der Achse Schwan-Ufer: DU schaut nach links, die Angler nach rechts.
// Alles, was DU tut, ist LAUTLOS: keine Geraeusche, keine Schallringe. Zu hoeren ist nur der See.
const DU = 'du13', IRMI = 'irmimantel', QUAST = 'quastangel', PELIN = 'pelin';
module.exports = (S, R) => {
  const { P, rnd, clamp, shape, line, rr, ell, poly, col, INK } = R, See = require('../e2d_see')(R), { kugel, gesicht, A3 } = require('../../engine/rig2'), { ARMS } = require('../../engine/rig'), G = Math.PI / 180;
  // ---------- Requisiten ----------
  P.reg('e2d_dc_karte', (c, o) => { // weisse Filzkarte, Ursprung = Mitte
    const w = o.w || 470, h = o.h || 134, sz = o.sz || 62, z = o.text || []; shape(c, rr(-w / 2, -h / 2, w, h, 14), '#fffdf6', { shW: 12 }); c.save(); c.setLineDash([9, 8]); c.strokeStyle = col('#c9c2d8'); c.lineWidth = 3; c.beginPath(); rr(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 9)(c); c.stroke(); c.restore();
    c.fillStyle = col(INK); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${sz}px Lilita`; z.forEach((q, i) => c.fillText(q, 0, (i - (z.length - 1) / 2) * sz * 1.06 - (z.length > 1 ? 4 : 8), w - 34)); });
  P.reg('e2d_dc_heft', c => { shape(c, poly([[-62, -34], [58, -44], [66, 22], [-54, 34]]), '#3f6f8a', { lw: 7, shW: 12 }); shape(c, poly([[-54, -36], [54, -45], [60, 12], [-48, 22]]), '#fffaf0', { lw: 5, sh: false }); for (let i = 0; i < 3; i++) line(c, [[-38, -20 + i * 14], [36 - i * 9, -26 + i * 14]], 4, '#7a86a8'); });
  P.reg('e2d_dc_stift', c => { line(c, [[-6, 22], [20, -44]], 15); line(c, [[-4, 17], [20, -44]], 8, '#ffb52e'); });
  P.reg('e2d_dc_pfeife', c => { // rote Trillerpfeife; Ursprung = Mundstueck, Koerper nach rechts
    line(c, [[62, 20], [92, 60], [70, 96]], 7, '#f2f2f8'); shape(c, rr(0, -13, 58, 24, 5), '#e8453c', { lw: 7, shW: 8 }); shape(c, ell(62, 10, 30, 28), '#e8453c', { lw: 7, shW: 12 }); shape(c, rr(26, -16, 16, 10, 2), INK, { lw: 0, sh: false }); shape(c, ell(62, 10, 11), '#ffd9b0', { lw: 5, sh: false }); shape(c, ell(92, 14, 8), '#d9dee8', { lw: 5, sh: false }); });
  P.reg('e2d_dc_knopf', (c, o) => { // Lautstaerkeknopf des Weckers, Zeiger auf 0 (links unten); o.z = Zittern in Grad
    const W = v => (-225 + v / 200 * 270) * G; shape(c, ell(0, 0, 118), '#ffd23e', { shW: 24 }); for (let v = 0; v <= 200; v += 20) { const a = W(v), l = v % 100 ? 12 : 22; line(c, [[Math.cos(a) * 104, Math.sin(a) * 104], [Math.cos(a) * (104 - l), Math.sin(a) * (104 - l)]], v % 100 ? 5 : 8); }
    c.save(); c.rotate(W(0) + (o.z || 0) * G); shape(c, ell(0, 0, 64), '#f4f1ff', { shW: 16 }); line(c, [[18, 0], [56, 0]], 17); line(c, [[18, 0], [56, 0]], 8, '#e8453c'); c.restore();
    c.font = '50px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col(INK); c.fillText('0', -122, 104); });
  // ---------- Bausteine ----------
  const OBEN = { L: [.5, -.86, 'fist', 0, 'back', undefined, 0], R: [.5, -.86, 'fist', 0, 'back', undefined, 0] };
  const RUF = { L: [.8, .12, 'open', 0, 'front', undefined, .2], R: [.8, .12, 'open', 0, 'front', undefined, .2] };
  const zieh = { L: [-.12, .74, 'grip', 0, 'front', undefined, .62], R: [-.12, .74, 'grip', 0, 'front', undefined, .62] };
  // Kahlkoepfe ohne Hut bekommen kurze Haare (der Haarkranz wirkt von hinten wie ein Kasten)
  const ang = (k, fn = () => ({}), o) => See.angler(k, (i, a) => { const q = fn(i, a), n = i * 7 % 16; return q && (n === 6 || n === 7 || n > 13) ? { ...q, sp: { ...(n === 15 ? { hair: 'buzz', hairC: '#9a9caa', hat: 'cap', hatC: '#3f7f5a' } : { hair: 'buzz' }), ...q.sp } } : q; }, o);
  const MX = 3.0, MY = 88.4;
  const see = k => See.wellen(k, MX, MY, { r0: 2.0, r1: 4.6, n: 3, tempo: .22, a: .28 });
  // Kamera wiegt mit dem Wasser
  const wipp = (k, x, y, z, n = 6, dz = 0) => k.cam(Array.from({ length: 25 }, (_, i) => { const t = i / 24 * Math.max(k.d, .5); return [t, x + Math.sin(t * 1.1) * n * .5, y + Math.sin(t * 1.9 + .6) * n, z + dz * i / 24, 'lin']; }));
  const du = (k, v, o = {}) => { const a = See.sitzt(k, DU, v, 'du', { noblink: true, ...o }); if (v === 'm2' && o.saum !== false) See.saum(k, v, 'du', .3); return a; };
  // Unterschenkel unter Wasser: ab der Wasserlinie knapp unter dem Knie kommt wieder die Kulisse, um die Schienbeine laufen kleine Ringe
  const unterWasser = (k, a) => { if (!k.q3.bild) return; const m = a.ppm, y = a.y - .25 * m + Math.sin(k.t * 2.2) * .008 * m;
    k.draw(c => { c.save(); c.beginPath(); c.rect(a.x - m, y, m * 1.35, m * .6); c.clip(); c.drawImage(k.q3.bild, 0, 0); c.restore(); c.strokeStyle = '#eafaff'; c.lineCap = 'round';
      for (const x of [-.31, -.06]) for (let i = 0; i < 3; i++) { const u = i ? (k.t * .5 + i / 2) % 1 : 0, r = m * (.105 + u * .13); c.globalAlpha = i ? (1 - u) * .5 : .85; c.lineWidth = i ? 4 : 7; c.beginPath(); c.ellipse(a.x + x * m, y, r, r * .42, 0, i ? 0 : .1, i ? 7 : 3.04); c.stroke(); } }); };
  const kanne = (k, v) => k.prop('e2d_kanne', { welt: See.im(v, 'kanne'), schatten: 0, tiefe: -.1 });
  const lang = k => ({ dims: { ...(k.E.cast[DU].dims || {}), arm: [146, 138] } }); // Arme reichen ueber den Haarschopf
  const haut = (k, n) => k.E.cast[n].skin || '#f3c6a0';
  // Karte zwischen beiden Haenden (nach den Armen gezeichnet, die Daumen kommen davor)
  const karte = (k, name, text, m = {}) => (c, i) => { const a = i.aL.h, b = i.aR.h, w = m.w || 470, h = m.h || 134; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h * .4 + (m.dy || 0)); c.rotate((m.rot || 0) * G); P.draw(c, 'e2d_dc_karte', { text, w, h, sz: m.sz }, 0); c.restore(); for (const p of [a, b]) shape(c, ell(p[0], p[1] - 10, 15, 21), haut(k, name), { lw: 7, shW: 6 }); };
  const ENT = k => karte(k, DU, ['ENTSCHULDIGUNG']);
  // Trillerpfeife am Mund, pralle Backen (nach dem Kopf gezeichnet)
  const pfeifen = (k, puste) => (c, i) => { const s = i.B.hr / 150, W = i.dreh * G, K = kugel(gesicht(i.dreh)); c.save(); c.translate(...i.head); c.scale(s, s);
    for (const d of W < 0 ? [1, -1] : [-1, 1]) { const q = Math.cos(W + d * 34 * G); if (q < .1) continue; const p = K(d * 72, 74), r = 34 + puste * 12, rx = r * (.6 + .4 * q); shape(c, ell(p[0], p[1], rx, r), haut(k, DU), { lw: 7, shW: 10 }); c.save(); c.globalAlpha = .45; c.fillStyle = col('#ff7a6a'); c.beginPath(); c.ellipse(p[0], p[1] + 2, rx * .5, r * .5, 0, 0, 7); c.fill(); c.restore(); }
    const m = K(0, 78); c.translate(m[0] + (W < 0 ? 10 : -10), m[1]); if (W < 0) c.scale(-1, 1); P.draw(c, 'e2d_dc_pfeife', {}, 0); c.restore(); };
  ARMS.e2d_dc_ohren = { L: [.1, -.6, 'palm', 0, 'front'], R: [.1, -.6, 'palm', 0, 'front'] }; A3.e2d_dc_ohren = { k: [184, 24] }; // Haende auf den Ohren
  const fernglas = (c, i) => { const s = i.B.hr / 150, W = i.dreh * G, sn = Math.sin(W), cs = Math.max(.38, Math.cos(W)); if (Math.cos(W) < -.3) return; c.save(); c.translate(...i.head); c.scale(s, s); for (const d of sn > 0 ? [1, -1] : [-1, 1]) { const x0 = Math.sin(W + d * 17 * G) * 146, x1 = x0 + sn * 96; if (Math.abs(sn) > .35) { line(c, [[x0, 2], [x1, 2]], 62); line(c, [[x0, 2], [x1, 2]], 46, '#3b3f63'); } shape(c, ell(x1, 2, 34 * cs, 37), '#5a6090', { lw: 7, shW: 8 }); shape(c, ell(x1 + sn * 4, 2, 22 * cs, 25), '#bfe8ff', { lw: 5, sh: false }); } c.restore(); };
  const irmi = (k, o = {}) => k.actor(IRMI, { welt: See.O.irmi, legs: 'sit', seat: See.sitzE(k, IRMI, .43), blick: 122, kopf: 0, ruhig: true, noblink: true, emo: 'neutral', arms: 'face', front: fernglas, ...o });
  const quast = (k, o = {}) => k.actor(QUAST, { welt: See.O.quast, blick: 82, ruhig: true, noblink: true, ...o });
  const winkarm = (t, i, v = 7) => ({ L: [.24, .8, 'relax', 0, 'front'], R: [.66 + Math.sin(t * v + i) * .28, -.74 + Math.abs(Math.sin(t * v + i)) * .08, 'open', 0, 'back', undefined, 0] });
  const beide = t => { const u = .5 + .5 * Math.sin(t * 7.5 - 1), a = [.98 - u * .58, -.15 - u * .77, 'open', 0, 'back', undefined, 0]; return { L: a, R: a }; };
  const nick = (t, t0) => { const u = t - t0; return u < 0 || u > 1.3 ? 0 : Math.max(0, Math.sin(u / 1.3 * Math.PI * 4)) * 1.3; };

  // ================= Fest =================
  // 1 "Du ziehst": Fuss im Loch
  S(1, 'e2d_see_m1', { fahrt: 'e2d_see_dc2' }, k => { k.mood('spannung'); k.weg([0, .7, 'lin']); const z = k.w('ziehst') - .1, zug = clamp((k.t - z) * 5), rk = zug * Math.sin(k.t * 34) * .012; wipp(k, 960, 560, 1.06);
    const a = du(k, 'm1', { arms: 'lap', legs: 'amputeesit', emo: 'strain', lean: [[0, 0], [z, -4], [z + .35, 13, 'out'], [k.d, 9]] }), loch = See.im('m1', 'loch');
    k.draw(c => { const kn = k.p3(See.im('m1', [-.38 - zug * .03 + rk, .42, .50 + zug * .04])), hu = k.p3(See.im('m1', [-.66, .46, .5])), f = k.p3(loch), b = a.s * 60, hose = k.E.cast[DU].pants || '#33336b'; c.fillStyle = col('#123848'); c.beginPath(); c.ellipse(f.x, f.y, b * 1.25, b * .55, 0, 0, 7); c.fill(); R.tube(c, [hu.x, hu.y], [kn.x, kn.y], [f.x, f.y], b, hose);
      c.fillStyle = col('#2f86b8'); c.beginPath(); c.ellipse(f.x, f.y + b * .5, b * .95, b * .34, 0, 0, 7); c.fill(); c.strokeStyle = '#eafaff'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (k.t * .9 + i / 3) % 1; c.globalAlpha = (1 - u) * .85; c.lineWidth = 7 - u * 4; c.beginPath(); c.ellipse(f.x, f.y + b * .32, b * (.6 + u * 1.3), b * (.24 + u * .5), 0, 0, 7); c.stroke(); } });
    k.sfx('drip', .5, .3); });
  // 2 "Du drehst"
  S([1, 'Du', 2], 'e2d_see_m1', { fahrt: 'e2d_see_dc3' }, k => { k.weg([0, .5, 'lin']); wipp(k, 960, 500, 1.02); see(k); kanne(k, 'm1'); du(k, 'm1', { arms: zieh, emo: 'strain', blick: [[0, -57], [.2, -57], [.55, -5, 'io'], [.95, -100, 'io']], lean: [[0, 6], [.55, -8], [.95, 12]] }); });
  // 3 "Du zerrst"
  S([1, 'Du', 3], 'e2d_see_m1', { fahrt: 'e2d_see_dc1' }, k => { k.weg([0, .6, 'lin']); wipp(k, 960, 540, 1.04, 8); const a = du(k, 'm1', { arms: zieh, emo: 'strain', lean: [[0, -6], [.35, 17, 'out'], [.6, -3], [1, 20, 'out']], dx: Math.sin(k.t * 40) * 5 * clamp(k.t * 4) }); k.fx('sweatfly', { x: a.head[0], y: a.head[1], r: a.r * 1.1 }); });
  // 4 "Nichts."
  S([1, 'Nichts'], 'e2d_see_m1', { fahrt: 'e2d_see_dc5' }, k => { k.weg(.5); wipp(k, 960, 540, 1.03, 5); du(k, 'm1', { arms: 'lap', emo: 'tired', look: [[0, 0, .6], [.7, 0, .6], [.8, -.1, 0]] }); k.sfx('chirp', .5, .25); });
  // 5 80 m
  S([2, 'Anglern'], 'e2d_see_m1', { fahrt: 'e2d_see_dc10' }, k => { k.weg([0, .7, 'lin']); const q = k.p3(MX, MY, 0); du(k, 'm1'); irmi(k); ang(k); k.text('80 m', { at: [q.x, q.y - 205], size: 180, color: '#ffd23e', t0: k.w('achtzig') }); k.sfx('wind', .1, .2); });
  // 6 "So weit kann jeder rufen": Luft holen
  S([2, 'So'], 'e2d_see_m1', { fahrt: 'e2d_see_dc4' }, k => { k.weg([0, .6, 'lin']); wipp(k, 960, 540, 1.03); const h = k.w('rufen') - .45; ang(k); du(k, 'm1', { blick: -92, arms: [[0, 'lap'], [.5, RUF]], lean: [[0, 0], [h, 0], [h + .6, -4]], dy: [[0, 0], [h, 0], [h + .6, -9]] }); });
  // 7 "Hilfe!" und nichts passiert
  S(3, 'e2d_see_m1', { fahrt: 'e2d_see_dc5' }, k => { const e = k.le(3), on = k.t < e; k.weg([0, .35, 'lin']); wipp(k, 960, 540, 1.03, 5); k.mood('keine'); du(k, 'm1', { blick: -78, emo: [[0, 'shocked'], [e + .15, 'surprised'], [e + .95, 'deadpan']], talk: on ? 1.5 : 0, lean: [[0, 0], [.12, -9, 'out'], [e, -7], [e + .6, 0]], tilt: on ? Math.sin(k.t * 30) * 1.2 : 0, look: [[0, -.3, 0], [e + 1.1, -.3, 0], [e + 1.3, -.5, -.6], [e + 1.7, -.3, 0]] }); k.sfx('wind', e + .3, .18); });
  // 8 Kein Kopf dreht sich: einer gaehnt
  S([4, 'Kein', 2], 'e2d_see_leer', { fahrt: 'e2d_see_dc12', off: -.35 }, k => { k.weg(.2); const g = Math.sin(clamp((k.t - .05) / 1.15) * Math.PI); ang(k, i => i === 41 ? { emo: 'sleep', talk: g, arms: { L: [-.2, .8, 'relax', 0, 'front'], R: [-.3, .1 - g * .42, 'open', 0, 'front'] }, tilt: -g * 7 } : { emo: i % 3 ? 'neutral' : 'deadpan' }); k.sfx('chirp', .3, .3); });
  // 9 Der Reiher auch nicht
  S([4, 'dreht'], 'e2d_see_leer', { fahrt: 'e2d_see_dc17' }, k => { k.weg(.5); wipp(k, 960, 560, 1.05, 2); See.wellen(k, -14, 25, { r0: .25, r1: 1.1, n: 2, tempo: .3, a: .4 }); k.prop('e2d_reiher', { welt: See.O.reiher, breit: .2 }); });
  // 10 "Hilfe! Ich stecke fest!"
  S(5, 'e2d_see_m1', { fahrt: 'e2d_see_dc1' }, k => { const i = k.w('Ich'), e = k.le(5), zeig = { L: [-.05, .8, 'point', 0, 'front', undefined, .5], R: [-.05, .8, 'point', 0, 'front', undefined, .5] }; k.weg([.2, .9, 'lin']); wipp(k, 960, 500, 1.02, 6, .04); du(k, 'm1', { blick: -72, emo: 'shocked', talk: k.t < e ? 1 + .4 * Math.sin(k.t * 21) : 0, arms: [[0, RUF], [i + .1, zeig]], dy: k.t > i && k.t < e ? -Math.abs(Math.sin(k.t * 9)) * 8 : 0, lean: [[0, -8], [i, -8], [i + .3, 0]] }); });
  // 11 Quast schreibt zufrieden
  S([5, 'fest'], 'e2d_see_leer', { fahrt: 'e2d_see_dc15', off: .78 }, k => { k.weg([0, .5, 'lin']); k.cam([840, 470, 1.2]); ang(k, i => i >= 30 ? null : {}); const s = Math.sin(k.t * 15) * .035; quast(k, { emo: 'proud', arms: { L: [-.22, .42, 'grip', 0, 'front', undefined, .6], R: [-.1 + s + (k.t * .22) % .2, .36, 'grip', 0, 'front', undefined, .62] }, pitch: .25, tilt: Math.sin(k.t * 2) * 1.5, hold: { L: { p: 'e2d_dc_heft', s: 1.25, x: 34, y: -4 }, R: { p: 'e2d_dc_stift', s: 1.5, x: 6, y: -26, under: false } } }); k.sfx('paper', .25, .35); });

  // ================= Winken =================
  // 12 Mit beiden Armen
  S([6, 'winkst'], 'e2d_see_m1', { fahrt: 'e2d_see_dc3' }, k => { k.weg([.1, .8, 'lin']); wipp(k, 960, 500, 1.02, 7); see(k); kanne(k, 'm1'); du(k, 'm1', { sp: lang(k), blick: -5, kopf: -22, emo: 'worried', arms: beide(k.t), lean: Math.sin(k.t * 7.5) * 4 }); });
  // 13/14 64 Angler winken zurueck: die ganze Reihe, dann nah die Gesichter. Arme gestreckt ueber dem eigenen Kopf, damit kein Nachbar verdeckt wird
  const freundlich = (k, t0) => i => { const a = t0 + rnd(i + 5) * .3, w = Math.sin(k.t * 8 + rnd(i) * 1.6) * .24, auf = [.6 + w, -.84 + Math.max(0, w) * .5, 'open', 0, 'back', undefined, 0], ruh = [.24, .8, 'relax', 0, 'front'];
    return { emo: k.t > a ? 'smile' : 'neutral', noblink: true, sp: { dims: { arm: [150, 142] } }, tilt: k.t > a ? w * 9 : 0, arms: [[0, 'lap'], [a, { L: ruh, R: auf }]] }; };
  S(7, 'e2d_see_leer', { fahrt: 'e2d_see_dc12' }, k => { k.mood('froehlich'); k.weg([0, .3, 'lin']); const f = freundlich(k, -.12); ang(k, i => i > 42 ? null : f(i)); });
  S([7, 'Angler'], 'e2d_see_leer', { fahrt: 'e2d_see_dc20', off: .3 }, k => { k.weg([0, .3, 'lin']); ang(k, freundlich(k, -3)); });
  // 15 Nur Irmi nicht
  S([7, 'zurück'], 'e2d_see_leer', { fahrt: 'e2d_see_dc14', off: .8 }, k => { k.weg(.4); wipp(k, 960, 540, 1.02, 1); ang(k, i => ({ emo: 'smile', arms: winkarm(k.t + 2, rnd(i) * 1.2, 6) })); irmi(k, { pitch: Math.sin(k.t * 1.4) * .04 }); });

  // ================= Trillerpfeife =================
  // 16 unterm Sitz vorholen, ansehen
  S(8, 'e2d_see_m1', { fahrt: 'e2d_see_dc1' }, k => { k.mood('schleich'); const h = k.w('Trillerpfeife') - .15, T = [.1, 1, 'grip', 0, 'mid', undefined, -.3], ru = [-.05, .72, 'relax', 0, 'front']; k.weg([.6, .1, 'lin']); wipp(k, 960, 540, 1.04, 5);
    du(k, 'm1', { blick: -58, emo: [[0, 'neutral'], [h + .3, 'curious'], [h + 1.3, 'smile']], arms: [[0, { L: ru, R: T }], [h, { L: ru, R: [-.05, .12, 'grip', 0, 'front', undefined, .6] }]], lean: [[0, 4], [.35, -26, 'io'], [h - .15, -26], [h + .4, 0, 'out']], look: [[0, 0, .8], [h, 0, .8], [h + .3, .1, .45]], pitch: [[0, .4], [h, .4], [h + .4, 0]], hold: k.t > h - .05 ? { R: { p: 'e2d_dc_pfeife', s: 1.25, x: -26, y: -34, rot: -8 } } : null }); });
  // 17 Pfeifen mit prallen Backen
  S([8, 'Du'], 'e2d_see_m1', { fahrt: 'e2d_see_dc5' }, k => { const p = k.w('pfeifst') - .1, q = clamp((k.t - p) * 5) * (.85 + .15 * Math.sin(k.t * 26)); k.weg([0, .3, 'lin']); wipp(k, 960, 540, 1.03, 4, .04); du(k, 'm1', { blick: -70, kopf: 0, emo: 'determined', arms: { L: [-.05, .72, 'relax', 0, 'front'], R: [0, -.24, 'grip', 0, 'front', undefined, .7] }, front: pfeifen(k, q), lean: [[0, 0], [p, 5], [p + .2, -8, 'out']], tilt: Math.sin(k.t * 31) * 1.1 * q }); });
  // 18 Herrliche Ruhe am Ufer
  S([8, 'die'], 'e2d_see_leer', { fahrt: 'e2d_see_dc13' }, k => { k.weg(.5); wipp(k, 960, 540, 1.03, 1); ang(k, i => i === 36 || i === 38 || i > 41 ? null : i === 41 ? { emo: 'calm', tilt: -3 } : i === 40 ? { emo: 'neutral', look: [[0, 0, 0], [.4, 0, 0], [.6, .2, -.7]] } : {}); k.sfx('chirp', .35, .35); });
  // 19 Nur dir
  S([8, 'Nur'], 'e2d_see_m1', { fahrt: 'e2d_see_dc5' }, k => { k.weg([.5, .8, 'lin']); wipp(k, 960, 540, 1.03, 4); du(k, 'm1', { blick: -42, arms: 'e2d_dc_ohren', emo: [[0, 'dizzy'], [.55, 'tired']], tilt: [[0, 5], [.3, -4], [.6, 0]] }); });

  // ================= Der Schwan sinkt =================
  // 20 Wasser am Knie
  S(9, 'e2d_see_m2', { fahrt: 'e2d_see_dc19' }, k => { k.weg([0, .7, 'lin']); wipp(k, 960, 540, 1.02, 8); const w = k.w('Knie') - .3; const a = du(k, 'm2', { saum: false, emo: [[0, 'neutral'], [w, 'worried']], look: [[0, 0, .2], [.3, 0, .9]], pitch: [[0, 0], [.3, 0], [.7, .6]], arms: [[0, 'lap'], [w, { L: [.35, .3, 'open', 0, 'front'], R: [.35, .3, 'open', 0, 'front'] }]] }); unterWasser(k, a); k.sfx('bubbles', .3, .3); });
  // 21 Tele: hinten taucht er ein
  S([9, 'Der'], 'e2d_see_m2', { fahrt: 'e2d_see_dc8' }, k => { k.weg([0, .5, 'lin']); wipp(k, 960, 560, 1.03, 8); see(k); du(k, 'm2', { sp: lang(k), blick: -92, emo: 'worried', arms: beide(k.t) }); k.sfx('quack', 1.0, .3); });
  // 22 Ein Angler zeigt drauf
  S([9, 'Ein'], 'e2d_see_m2', { fahrt: 'e2d_see_dc9' }, k => { const z = k.w('zeigt') - .15; k.weg([0, .6, 'lin']); du(k, 'm2', { sp: lang(k), blick: -92, emo: 'worried', arms: beide(k.t) }); irmi(k); ang(k, i => i === 40 ? { emo: 'smile', arms: [[0, 'lap'], [z, { L: [.68, -.56, 'point', 0, 'front', undefined, 0], R: [-.2, .8, 'relax', 0, 'front'] }]], kopf: [[0, 0], [z + .3, 0], [z + .6, 45]] } : i === 41 ? { kopf: [[0, 0], [z + .1, 0], [z + .5, -30], [z + .9, 0]] } : i === 39 || i === 42 ? null : {}); });
  // 23 "Das machen Schwaene so."
  S([9, 'und'], 'e2d_see_leer', { fahrt: 'e2d_see_dc13' }, k => { k.weg([.3, .7, 'lin']); const d = k.w('Das') - .1; ang(k, i => i === 36 || i === 38 || i > 41 ? null : i === 40 ? { emo: 'smile', arms: { L: [.24, .8, 'relax', 0, 'front'], R: [.5, -.05, 'point', 0, 'front', undefined, .85] }, noblink: true, kopf: [[0, 0], [.35, 0], [.7, -38]] } : i === 41 ? { emo: [[0, 'neutral'], [d, 'smug']], noblink: true, kopf: [[0, 0], [.4, 0], [.75, 24], [d + 1.2, 24]], pitch: nick(k.t, d + .1) } : {}); });

  // ================= Die Karte =================
  // 24 Dir bleibt nur die Karte
  S(10, 'e2d_see_m2', { fahrt: 'e2d_see_dc6' }, k => { const g = k.w('Karte') - .45, h = [.12, .42, 'grip', 0, 'front', undefined, .5]; k.weg([.6, 1, 'lin']); wipp(k, 1000, 520, 1.1, 8); see(k); du(k, 'm2', { blick: -12, kopf: -14, emo: [[0, 'worried'], [g + .3, 'determined']], look: [[0, -.2, .3], [g, 0, .6]], arms: [[0, 'lap'], [.35, { L: h, R: h }]], front: k.t > g ? karte(k, DU, [], { w: 200, h: 120, dy: 20 }) : undefined }); });
  // 25 Hochgerissen: ENTSCHULDIGUNG
  S([10, 'Du'], 'e2d_see_m2', { fahrt: 'e2d_see_dc7' }, k => { const h = k.w('reißt') - .05, u = [-.1, .5, 'fist', 0, 'front']; k.weg([0, .6, 'lin']); wipp(k, 960, 540, 1.02, 7); du(k, 'm2', { sp: lang(k), blick: -50, emo: 'determined', arms: [[0, { L: u, R: u }], [h, OBEN]], lean: [[0, 0], [h, 4], [h + .25, -2, 'out']], front: ENT(k) }); });
  // 26 Vom Ufer aus: klein, aber lesbar
  S(11, 'e2d_see_m2', { fahrt: 'e2d_see_dc8' }, k => { k.weg([.5, .9, 'lin']); wipp(k, 960, 560, 1.03, 8); see(k); du(k, 'm2', { sp: lang(k), blick: -84, emo: 'determined', arms: OBEN, front: ENT(k) }); });
  // 27 64 Angler nicken
  S(12, 'e2d_see_leer', { fahrt: 'e2d_see_dc20' }, k => { k.weg([.3, 0, 'lin']); const n = k.w('nicken') - .6; ang(k, i => { const q = nick(k.t, n + rnd(i + 9) * .25); return { emo: k.t > n - .1 ? 'smile' : 'neutral', pitch: q, lean: q * 7, noblink: true }; }); });
  // 28 Schon gut
  S([12, 'Schon'], 'e2d_see_leer', { fahrt: 'e2d_see_dc15' }, k => { k.weg([.5, .9, 'lin']); k.cam([840, 470, 1.2]); ang(k, i => i >= 30 ? null : { emo: 'smile', pitch: nick(k.t, .1 + rnd(i) * .3) }); quast(k, { emo: 'smile', arms: [[0, 'down'], [.12, { L: [.42, -.95, 'grip', 0, 'front', undefined, .1], R: [.24, .95, 'relax'] }]], pitch: [[0, 0], [.4, 0], [.6, .45], [.95, 0]] }); });
  // 29 Pelin: RECHNUNG KOMMT
  S(13, 'e2d_see_leer', { fahrt: 'e2d_see_dc16' }, k => { const h = k.w('Karte') - .5, li = [-.1, .72, 'relax', 0, 'front']; k.weg([0, .7, 'lin']); ang(k, i => i >= 33 && i <= 40 ? null : {});
    k.cam([1010, 560, 1.18]); k.actor(PELIN, { welt: See.O.pelin, blick: 88, ruhig: true, noblink: true, emo: [[0, 'neutral'], [h, 'deadpan']], arms: [[0, { L: li, R: [.1, .8, 'grip', 0, 'front'] }], [h, { L: li, R: [1, -.22, 'grip', 0, 'front', undefined, .1] }]], front: (c, i) => { const p = i.aR.h; c.save(); c.translate(p[0] + 20, p[1] - 86); c.rotate(.04); P.draw(c, 'e2d_dc_karte', { text: k.t > h + .08 ? ['RECHNUNG', 'KOMMT'] : [], w: 270, h: 166, sz: 58 }, 0); c.restore(); shape(c, ell(p[0], p[1] - 12, 15, 21), haut(k, PELIN), { lw: 7, shW: 6 }); } }); k.sfx('kasse', k.w('Rechnung'), .35); });

  // ================= Zwanzig Stunden, fuenf Minuten =================
  // 31 Der Knopf klemmt noch
  S([13, 'kommt'], 'e2d_see_m2', { fahrt: 'e2d_see_dc6', off: .6 }, k => { k.mood('traurig'); k.weg([.2, .6, 'lin']); wipp(k, 960, 540, 1.02, 8); see(k); const s = k.w('zwanzig') - .1, a = du(k, 'm2', { sp: lang(k), blick: -14, kopf: -20, emo: 'tired', arms: OBEN, front: ENT(k), look: [[0, 0, 0], [.4, -.4, -.4]] });
    k.bubble('', { at: [480, 300], to: [a.head[0] - a.r * 1.1, a.head[1] - a.r * .2], think: true, w: 470, h: 390, t0: k.l(14) - .1, draw: c => { c.save(); c.translate(0, -48); P.draw(c, 'e2d_dc_knopf', { z: Math.max(0, Math.sin(k.t * 22)) * 5 * clamp((k.t - k.l(14) - .1) * 4) * clamp((s - k.t) * 5) }, 0); c.restore(); if (k.t > s) { c.font = '78px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col(INK); c.fillText('20 Std.', 0, 142); } } }); });
  // 32 Allein auf dem See
  S([14, 'Der', 2], 'e2d_see_m2', { fahrt: 'e2d_see_dc18' }, k => { k.weg([0, 1, 'lin']); wipp(k, 960, 540, 1.02, 5); const s = k.w('fünf') - .1, l = s + .7, u = [-.1, .6, 'fist', 0, 'front']; ang(k); irmi(k); See.wellen(k, MX, MY, { r0: 2.0, r1: 6.5, n: 4, tempo: .2, a: .4 });
    du(k, 'm2', { sp: lang(k), blick: -92, emo: 'tired', arms: [[0, OBEN], [l, { L: u, R: u }]], front: k.t < l + .1 ? karte(k, DU, [], { dy: -46 }) : undefined }); const q = k.p3(MX, MY, 2.3); k.text('5 Min.', { at: [q.x + 30, q.y - 85], size: 110, t0: s }); k.sfx('wind', .2, .25); k.sfx('bubbles', 1.2, .25); });
};
