// Kapitel 04 "leicht": Zeitraffer durch den Dienstag, die Regel in Bildern, das erste Klapp und die erste Rueckseite.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 4), { Z, A, F } = H, { P, shape, line, rr, ell, poly, smooth, INK } = T, D = Math.PI / 180;
  const zehn = k => H.uhr(k, [-2.1, 3.38, 2.32], 10, 0, .27, { art: 'wand' }); // Wanduhr der Klasse zeigt 10:00
  const gl = H.gl, cl = u => Math.max(0, Math.min(1, u));

  // ---------- eigene Requisiten ----------
  // Messingschlitz in der Theke (BILD): u 0..1 = der gelbe Zettel faellt hinein
  P.reg('e7a_schlitz', (c, o) => { const u = o.u || 0;
    shape(c, rr(-620, -60, 1240, 900, 40), '#d9ab45', { lw: 14, shW: 90 }); shape(c, rr(-560, 0, 1120, 260, 30), '#efc765', { lw: 9, shW: 30 }); for (const x of [-510, 510]) shape(c, ell(x, 130, 22), '#b8862a', { lw: 8, sh: false });
    shape(c, rr(-400, 76, 800, 96, 40), '#241a38', { lw: 12, sh: false });
    c.save(); c.beginPath(); c.rect(-1200, -1400, 2400, 1524); c.clip(); c.translate(o.sx || 0, -330 + 760 * u); c.rotate((-7 + 7 * cl(u * 1.8)) * D); c.scale(.56, .56); P.draw(c, 'e7_zettel', { woerter: o.w, p: Array(8).fill(1), fest: 1, hand: 'DU' }); c.restore();
    c.save(); c.beginPath(); c.rect(-420, 124, 840, 60); c.clip(); shape(c, rr(-400, 76, 800, 96, 40), 'rgba(0,0,0,0)', { lw: 12, sh: false }); c.restore();
    shape(c, rr(-190, 330, 380, 110, 14), '#c8973a', { lw: 7, shW: 14 }); H.tx(c, 'EINWURF', 0, 386, 66, '#4a2f12'); });
  P.reg('e7a_apfel', (c, o) => { shape(c, smooth([[-30, -8], [-26, -30], [0, -26], [26, -30], [31, -6], [18, 26], [0, 22], [-18, 26]]), '#e2453a', { lw: 6, shW: 12 }); line(c, [[0, -26], [5, -42]], 6, '#6b3b22'); if (o.biss) shape(c, ell(-27, -4, 13, 15), '#fff3cf', { lw: 5, sh: false }); });
  // Klappe halb offen, Feder bleibt oben am Scharnier
  P.reg('e7a_klappe', (c, o) => { const a = Math.min(70, o.winkel || 0); if (a < 6) return P.draw(c, 'e7_klappe', { winkel: 0 }); const y = 42 * Math.cos(a * D), v = 68 * (1 + .14 * Math.sin(a * D));
    P.draw(c, 'e7_klappe', { winkel: 0 }); shape(c, rr(-63, 0, 126, 40, 3), '#2a2140', { lw: 5, sh: false }); shape(c, poly([[-66, 0], [66, 0], [v, y], [-v, y]]), F.KLAPPE, { lw: 6, shW: 6 }); });
  // Rueckseite wie e7_rueckseite, aber das alte Wort rueckt ganz zur Seite, damit das neue frei steht
  P.reg('e7a_rueck', (c, o) => { const r = cl(o.rein || 0); if (r <= 0) return P.draw(c, 'e7_rueckseite', o); P.draw(c, 'e7_rueckseite', { ...o, leer: 1 }); c.translate(0, o.schwenk || 0); line(c, [[-560, 200], [560, 200]], 4, 'rgba(120,105,80,.4)');
    const u = gl(cl(r * 1.6)), z = 1 - .45 * u; c.save(); c.translate(-400 * u, 150 - 130 * u); c.scale(z, z); c.globalAlpha *= 1 - .2 * u; const b = H.schrift(c, 'JULE', o.alt, 0, 0, 190, { max: 560, bogen: false }) * .56, p = []; for (let i = 0; i <= 14; i++) { const q = i / 14; p.push([-b + 2 * b * q, -48 + Math.sin(q * 9) * 9 - q * 16]); } line(c, p, 17, F.BLEI); c.restore();
    const re = 1 + 2.7 * Math.pow(r - 1, 3) + 1.7 * Math.pow(r - 1, 2); c.save(); c.globalAlpha *= cl(r * 3); H.schrift(c, 'JULE', o.neu, 900 + (110 - 900) * re, 170, 200, { max: 760, f: '#3a3546' }); c.restore(); });
  // Aufgeschlagenes Heft, beide Seiten voll geschrieben
  P.reg('e7a_heft', c => { shape(c, rr(-104, -66, 208, 132, 5), '#3f7fd1', { lw: 5, shW: 8 }); for (const d of [-1, 1]) { shape(c, rr(d < 0 ? -98 : 0, -61, 98, 122, 3), '#fffdf4', { lw: 3.5, sh: false }); for (let i = 0; i < 6; i++) H.tx(c, ['1/2+1/4=3/4', '2/3+1/6=5/6', '7/8-3/8=1/2', '1/5+2/5=3/5', '3/4-1/2=1/4', '5/6-1/3=1/2'][(i + (d > 0 ? 3 : 0)) % 6], d * 49, -50 + i * 20, 17, '#2b3a8a', { font: 'Baloo', max: 86 }); } });
  const heft = (k, X, Y, z, w) => k.draw(c => { const a = w * D, p = (u, v) => k.p3(X + u * Math.cos(a) - v * Math.sin(a), Y + u * Math.sin(a) + v * Math.cos(a), z), M = p(0, 0), R = p(.12, 0), L = p(-.12, 0), V = p(0, -.1), I = p(0, .1), q = 1.0; c.save(); c.transform((R.x - L.x) / 96 * q, (R.y - L.y) / 96 * q, (V.x - I.x) / 80 * q, (V.y - I.y) / 80 * q, M.x, M.y); P.draw(c, 'e7a_heft', {}); c.restore(); });
  // Zeitung flach auf einer Platte
  const flach = (k, [X, Y, z], w, o = {}) => { const { gr = 1, ...q } = o; k.draw(c => { const a = w * D, p = (u, v) => k.p3(X + (u * Math.cos(a) - v * Math.sin(a)) * gr, Y + (u * Math.sin(a) + v * Math.cos(a)) * gr, z), M = p(0, 0), R = p(.12, 0), L = p(-.12, 0), V = p(0, -.17), I = p(0, .17); c.save(); c.transform((R.x - L.x) / 140, (R.y - L.y) / 140, (V.x - I.x) / 200, (V.y - I.y) / 200, M.x, M.y); P.draw(c, 'e7_zeitung', { seite: 'v', ...q }); c.restore(); }); };

  // ---------- Stellung ----------
  const HALB = { L: [.16, .92, 'relax'], R: [.06, .3, 'grip', 0, 'front', undefined, .55] };
  // Buecher im Gebuesch, feste Plaetze: [x, z]
  const BU = [[-1.75, .62], [-1.35, .98], [-1.0, .5], [-.72, 1.12], [-.35, .72], [.05, 1.08], [.38, .5], [.7, .9], [1.05, 1.14], [1.35, .6], [1.7, .92]];
  const buecher = (k, nur) => BU.forEach(([x, z], i) => { if (nur && !nur.includes(i)) return; k.prop('e7_mathebuch', { welt: [x, 1.42, z], art: 'busch', i, s: 1.25, rot: (i * 47 % 40) - 20, schatten: 0 }); });
  const fallen = (k, t0, x = .1, o = {}) => { const u = (k.t - t0) / .55; if (u < 0 || u > 1.05) return; durchs(k, [[-1, 3, 6.7], [1, 3, 6.7], [1, 3, 8.1], [-1, 3, 8.1]], k.t - t0 < .12 ? 1 : null, () => A(k, 'brandt', [[t0, x - 2.2, 3.1, 7.1], [t0 + .12, x - 1.0, 2.9, 7.1, 'lin'], [t0 + .22, x - .3, 2.2, 6.9, 'lin'], [t0 + .55, x + .3, 1.6, 3.6, 'in']], -60, { tiefe: -2.5, rot: 78, arms: { L: [.16, .9, 'relax'], R: [.5, -.05, 'grip', 0, 'front', undefined, .4] }, hold: { R: H.halt('brandt', 'e7_tasse', { rot: -78, s: 1.8, dampf: 1 }) }, emo: 'neutral', noblink: true, schatten: 0, ...o })); };
  // Flug durchs Fenster: jenseits der Wand (Bild links bzw. rechts von schnitt) ist die Figur nur im Fensterloch zu sehen
  const durchs = (k, ecken, schnitt, fn) => { const p = ecken.map(e => k.p3(...e)), c = k.ctx; c.save(); if (schnitt !== null) { c.beginPath(); c.moveTo(p[0].x, p[0].y); for (const q of p.slice(1)) c.lineTo(q.x, q.y); c.closePath(); const x = Math.min(...p.map(q => q.x)), b = Math.max(...p.map(q => q.x)) - x; if (schnitt < 1) c.rect(x + b * schnitt, -600, 4000, 2400); c.clip(); } fn(); c.restore(); };
  const am = [-.14, 4.2], RAD = [-1.45, 4.55];
  const klappe = (k, w = 0) => k.prop('e7a_klappe', { welt: [.55, 4.575, 1.21], winkel: w, schatten: 0 });

  // 1 Er faellt wieder. Diesmal mit Kaffee.
  Z(1, 'K7.fenster', k => {
    k.sfx('whoosh', 1.15, .35);
    durchs(k, [[-3.7, -.175, 2.7], [-3.7, 1.175, 2.7], [-3.7, 1.175, 1.3], [-3.7, -.175, 1.3]], k.t < 1.05 ? null : Math.min(1, (k.t - 1.05) / .44), () => A(k, 'brandt', [[0, -.2, 1.5, .8], [.95, -2.3, 1.2, 1.1, 'lin'], [1.4, -3.5, 1.02, 1.12, 'lin'], [2.0, -6.6, -.25, 1.0, 'lin']], undefined, { tiefe: -3, dreh: -32, rot: -84, arms: { L: [.16, .9, 'relax'], R: [.3, .1, 'grip', 0, 'front', undefined, .5] }, hold: { R: H.halt('brandt', 'e7_tasse', { rot: 84, x: -6, y: -6, s: 1.3, dampf: 1 }) }, noblink: true, schatten: 0 }));
  }, { mood: 'froehlich', weg: .5 });
  // 2 Noch zweimal. Die Klasse winkt, ohne hinzusehen.
  Z([1, 'dreimal'], 'K7.oben', k => {
    k.sfx('slide_down', 0, .3); k.sfx('slide_down', .57, .3);
    H.KLASSE.slice(0, 7).forEach((n, i) => { const v = i > 3, j = v ? i - 4 : i; H.fenster(k, n, v ? [-.62 + j * .6, 3.2, 6.72] : [-.75 + j * .5, 3.7, 7.02], -90 + [40, -35, 55, -50][i % 4], { look: [i % 2 ? .6 : -.6, 0], arms: 'down', noblink: true }); });
    // winkende Haende vor den Koepfen, gleichgueltig und nicht im Takt
    [[-.36, 5], [.24, 6], [.74, 2]].forEach(([x, w], i) => k.draw(c => { const b = k.p3(x, 3.02, 6.74), q = b.ppm / 400 * 1.5, h = H.mass(H.KLASSE[[4, 5, 6][i]]).sp.skin; c.save(); c.beginPath(); c.rect(b.x - 300, b.y - 900, 600, 900); c.clip(); c.translate(b.x, b.y); c.rotate(Math.sin(k.t * 9 + i * 2) * .2); c.scale(q, q); line(c, [[0, 40], [0, -62]], 46); line(c, [[0, 40], [0, -62]], 32, ['#e9b949', '#d8432f', '#5f86c8'][i]);
      for (const [fx, fy] of [[-26, -112], [-10, -132], [8, -133], [24, -118], [38, -84]]) { line(c, [[fx * .5, -84], [fx, fy]], 23); } for (const [fx, fy] of [[-26, -112], [-10, -132], [8, -133], [24, -118], [38, -84]]) line(c, [[fx * .5, -84], [fx, fy]], 12, h); shape(c, ell(0, -82, 24, 24), h, { lw: 5, sh: false }); for (const [fx, fy] of [[-26, -112], [-10, -132], [8, -133], [24, -118], [38, -84]]) line(c, [[fx * .5, -84], [fx, fy]], 12, h); c.restore(); }));
    fallen(k, -.36); fallen(k, .55, .15);
  }, { weg: .5 });
  // 3 Unterricht von unten
  Z([1, 'Danach'], 'K7.busch', k => {
    const r = A(k, 'brandtlaub', [0, 2.15], -100, { emo: 'neutral', pitch: -.35, look: [.1, -.8], arms: { L: [.3, -.95, 'grip', 0, 'front'], R: [.3, -.95, 'grip', 0, 'front'] } });
    k.draw(c => { const x = (r.handL[0] + r.handR[0]) / 2, y = (r.handL[1] + r.handR[1]) / 2, s = r.ppm / 400 * 2; c.save(); c.translate(x, y - 88 * s); c.rotate(Math.sin(k.t * 2) * .02); c.scale(s, s); P.draw(c, 'e7_tafel', { text: '1/2' }); c.restore(); });
  }, { weg: [0, .4, 'lin'], cam: [[0, 900, 440, 1.3], [1.8, 900, 430, 1.36, 'lin']] });
  // 4 Das Gebuesch traegt Fruechte
  Z(2, 'K7.busch', k => {
    k.sfx('chirp', .5, .4); buecher(k);
    k.prop('e7_taube', { welt: [.38, 1.4, 1.22], s: 1.5, dreh: -60, schatten: 0 }); k.prop('bookopen', { welt: [.06, 1.36, 1.2], s: .5, schatten: 0 });
  }, { weg: [.2, .9, 'lin'], cam: [[0, 960, 470, 1.12], [2.4, 990, 460, 1.18, 'lin']] });
  // 5 Jule pflueckt, DU isst
  const pflueckt = (k, o = {}) => { const r = H.jule(k, [.95, .95], -65, { emo: 'tired', arms: { L: [-.14, .62, 'grip', 0, 'front', undefined, .7], R: [-.14, .62, 'grip', 0, 'front', undefined, .7] }, front: undefined, ...o }); return r; };
  const stapel = (k, r, n = 10) => k.draw(c => { const s = r.ppm / 400 * 1.12, x = (r.handL[0] + r.handR[0]) / 2, y = Math.max(r.handL[1], r.handR[1]) + 12 * s; c.save(); c.translate(x, y); c.scale(s, s); P.draw(c, 'e7_mathebuch', { art: 'stapel', n }); c.restore(); });
  const duwiese = (k, w, o = {}) => H.du(k, w, -60, { legs: 'sit', seat: 62, breit: .4, ...o });
  Z(3, 'K7.busch', k => {
    buecher(k, [0, 1, 2]);
    const r = pflueckt(k, { look: [-.5, .1] }); stapel(k, r, 8);
    const d = duwiese(k, [-.75, .75], { zu: undefined, look: [.1, .3], arms: { L: [.2, .8, 'relax', 0, 'front'], R: [-.02, .12, 'grip', 0, 'front', undefined, .6] } }); H.an(k, d, 'R', 'e7a_apfel', { biss: 1, dy: -14 });
  }, { weg: [.1, .55, 'lin'], cam: [1000, 600, 1.2] });
  // 6 Geht von alleine weg
  Z(4, 'K7.busch', k => {
    k.sfx('munch', k.le(4) + .1, .35);
    buecher(k, [0, 1, 2]);
    duwiese(k, H.vor(k, 2.85, .5, 0), { blick: -88, arms: H.abwinken(k.w('alleine') - .15), look: [[0, -.5, .2], [.9, .3, .3]], emo: 'neutral', hold: { L: H.halt('du14', 'e7a_apfel', { biss: 1, y: -10 }) }, noblink: true });
  }, { weg: 1, scharf: [2.6, 5], cam: [1080, 560, 1.12] });

  // 7 Zettel in den Schlitz
  H.bild(5, k => { const t = k.w('Zeitung') - .25; k.sfx('plopp', t + .2, .35);
    H.voll(k, 'e7a_schlitz', { y: 470, u: [[0, 0], [.35, .06], [t - .25, .2], [t + .25, 1.05, 'in']], w: ['Mathe', 'fällt', 'ab', 'heute', 'in', 'der', 'Schule', 'aus'], s: [[0, 1], [2, 1.05, 'lin']] }); }, { grund: 'holz' });
  // 8 Zeitung in den Kasten
  H.bild([5, 'Morgen'], k => { const t = k.w('Wörtlich') + .02; k.sfx('paper', .3, .3); k.sfx('flap', t, .3);
    H.voll(k, 'e7_kastennah', { zeitung: [[0, .1], [.35, .15], [1.1, .8, 'lin'], [t - .1, 1]], trag: 'jule', ...H.schnapp(t, 58), s: [[0, 1.02], [1.8, 1.08, 'lin']] }); });
  // 9-10 Acht Finger, keine Daumen
  const felder = (k, zt) => k.screen(c => { for (let i = 0; i < 8; i++) { const x = 960 + (i - 3.5) * 148, an = zt ? k.t >= zt[i] : 0, b = zt && an ? Math.exp(-(k.t - zt[i]) * 12) * 10 : 0; shape(c, rr(x - 60 - b / 2, 930 - 60 - b / 2, 120 + b, 100 + b, 14), an ? '#ffd84a' : '#fffbe8', { lw: 9, ink: an && i === 7 ? '#1f9d8f' : '#7a5a1a', sh: false }); } });
  H.bild(6, k => { H.voll(k, 'e7_zaehlhand', { n: 8, daumen: 0, wer: 'du', y: 460, s: [[0, .93], [1.2, .97, 'lin']] }); felder(k); });
  H.bild([6, 'Zähl'], k => { const a = .22, dt = (k.d - .75) / 8, z = Array.from({ length: 8 }, (_, i) => a + (i + .5) * dt); z.forEach(t => k.sfx('click', t, .25));
    H.voll(k, 'e7_zaehlhand', { n: [[0, 8], [.2, 0], [a, 0], [a + 8 * dt, 8, 'lin']], daumen: 0, wer: 'du', y: 460, s: .97 }); felder(k, z); });
  // 11 Jetzt du
  Z([6, 'schreib'], 'KL.e2k2', k => { zehn(k); k.sfx('paper', .1, .3);
    const r = H.sitz(k, 'du14', H.PL.KL.DU, { zu: [-.85, -.75], dy: 45, look: [0, 0], emo: 'smile', arms: { L: [.2, .9, 'relax'], R: [.1, .12, 'grip', 0, 'front', undefined, .8] } }); H.an(k, r, 'R', 'e7_zettel', { s: .17, dy: -90, rot: [[0, -6], [1.2, -2]] }); k.draw(c => { const [x, y] = r.handR, q = r.ppm / 400; c.save(); c.translate(x, y); c.scale(q, q); shape(c, rr(-13, -4, 26, 46, 12), H.mass('du14').sp.skin, { lw: 6, shW: 6 }); c.restore(); });
  }, { weg: .5, scharf: [1.8, 5] });
  // 12 Neun
  Z(7, 'DR.blei', k => { k.sfx('engine', 0, .3); k.shake(0, 1, .15);
    A(k, 'blei', [-.5, 1.25, .3], -75, { emo: 'angry', arms: 'down', noblink: true });
    H.voll(k, 'e7_zaehlhand', { neun: 1, wer: 'blei', x: 960, y: [[0, 1150], [.22, 830, 'out']], s: .78 });
  }, { weg: .5 });

  // 13 Mittwoch, kurz vor sechs
  Z(8, 'KZ.e2b4', k => { k.sfx('snore', .5, .4); k.sfx('snore', 2.1, .35);
    H.uhr(k, [-.36, 2.1, .62], 5, 58, .1, { art: 'wecker' });
    const at = Math.sin(k.t * 2.2);
    H.du(k, [-.92, 1.8, .42], -90, { n: 'du14p', dreh: 12, rot: -90, emo: 'sleep', arms: { L: [.05, .5, 'relax'], R: [.05, .5, 'relax'] }, noblink: true, schatten: 0, sp: { h: 1.38 }, front: c => { c.save(); shape(c, smooth([[-104, 12], [-150, -110], [-150, -330 - at * 5], [0, -352 - at * 8], [150, -330 - at * 5], [150, -110], [104, 12]]), '#5f86c8', { lw: 9, shW: 40 }); line(c, [[-140, -290], [0, -312 - at * 6], [140, -290]], 16, '#dfe8f8'); c.restore(); } });
  }, { mood: 'schleich', weg: .5, tint: '#aab4e6' });
  // 14 Draussen
  Z([8, 'Draußen'], 'TO.d_tot', k => { klappe(k);
    k.prop('e7_rad', { welt: [RAD[0], RAD[1], .14], blick: 0, staender: 1 }); const r = H.jule(k, am, 15, { extra: { tasche: 1 }, arms: { L: [.1, .9, 'relax'], R: [0, .55, 'grip', 0, 'front', undefined, .75] } }); H.an(k, r, 'R', 'e7_zeitung', { gefaltet: 1, s: .85, rot: -14, dx: 26, dy: 20 });
  }, { weg: [.1, .4, 'lin'] });
  // 15 Zwei Haende, ein Finger
  const kasten = (k, w, o) => { k.prop('e7_rad', { welt: [RAD[0], RAD[1], .14], blick: 0, staender: 1 }); klappe(k, w); return H.jule(k, am, 15, { extra: { tasche: 1 }, noblink: true, ...o }); };
  Z([8, 'letzte'], 'TO.d_nah', k => { k.sfx('creak', .5, .25);
    const r = kasten(k, [[0, 0], [.45, 0], [.95, 55]], { dreh: 52, dx: 50, look: [.5, .3], pitch: .4, arms: { L: [.12, -.3, 'point', 0, 'front', undefined, .98], R: [0, .55, 'grip', 0, 'front', undefined, .75] } });
    H.an(k, r, 'R', 'e7_zeitung', { gefaltet: 1, s: .85, rot: -14, dx: 26, dy: 20 });
  }, { weg: .5 });
  // 16 Klapp.
  H.bild(9, k => { const t = k.w('Klapp') + .02; H.voll(k, 'e7_kastennah', { nacht: 1, finger: 'jule', fp: 1, platt: [[0, 0], [t + .04, 0], [t + .09, 1]], zeitung: [[0, .8], [t, 1, 'in']], ...H.schnapp(t, 58), s: 1.04 }); H.welle(k, t); });
  // 17 Au.
  Z(10, 'TO.d_nah', k => { kasten(k, 0, { dreh: 30, emo: 'deadpan', talk: undefined, look: [.45, .5], pitch: .2, arms: { L: [.02, .1, 'pointup', 0, 'front', undefined, .4], R: [.18, .92, 'relax'] } }); }, { weg: .5, cam: [880, 500, 1.08] });

  // 18 Fruehstueck: vorne und hinten
  const T0 = .76, tisch = (k, o = {}) => { k.prop('e7_tasse', { welt: o.t || [1.95, .5, T0], dampf: 1, schatten: 0 }); if (o.teller) { k.prop('e7_teller', { welt: [1.62, .42, T0], toast: 1, schatten: 0 }); k.prop('e7_teller', { welt: [2.3, .45, T0], toast: 1, schatten: 0 }); } };
  Z(11, 'KU.e2k1', k => { H.uhr(k, [1.89, 2.42, 2.47], 7, 15, .135, { art: 'wand' });
    H.liest(k, 'papa', H.PL.KU.PAPA.welt, 208, { seite: 'v', ecke: 1, sitz: .46, tief: .06, look: [0, .3] }); // eine Zeitung, zwei Seiten
    tisch(k, { teller: 1 });
    H.sitz(k, 'du14', H.PL.KU.DU, { blick: -12, look: [.6, 0], arms: { L: [-.02, .5, 'grip', 0, 'front', undefined, .65], R: [.2, .8, 'relax', 0, 'front'] }, hold: { L: H.halt('du14', 'e7_toast', { y: -14 }) } });
  }, { mood: 'gemuetlich', weg: [.1, .8, 'lin'] });
  // 19 Papa liest die Rueckseite
  Z([11, 'Papa'], 'KU.e2k2', k => { k.sfx('sip', .3, .3);
    H.liest(k, 'papa', H.PL.KU.PAPA.welt, 185, { seite: 'v', ecke: 1, sitz: .46, tief: .16, emo: 'neutral', noblink: true, pitch: .3, look: [[0, -.5, 1], [.25, -.5, 1], [1.1, .3, 1]] }); tisch(k, { t: [1.75, .95, T0] });
    H.sitz(k, 'du14', H.PL.KU.DU, { weich: 3, noblink: true, dx: -110 });
  }, { weg: .5 });
  // 20 Die erste Berichtigung
  H.bild(12, k => H.berichtigung(k, 'aus', 'leicht', { was: 'e7a_rueck', y: 520, rot: -2, t0: k.w('leicht') - .55, welle: false, schwenk: [[0, 620], [.15, 620], [.95, 0]] }), { grund: 'creme' });
  // 21 Die sollten da mal jemanden einstellen
  Z(13, 'KU.e2k4', k => { H.welle(k, .02, { rueck: 1 }); // erst hier, damit das Wort vorher frei steht
    H.sitz(k, 'papa', H.PL.KU.PAPA, { zu: [1.7, -.2], dy: 25, emo: 'neutral', look: [-.4, .4], kopf: [[0, -8], [.45, 9], [.9, -9], [1.35, 0]], arms: { L: [-.04, .5, 'grip', 0, 'front', undefined, .7], R: [.2, .85, 'relax'] }, hold: { L: H.halt('papa', 'e7_toast', { y: -14 }) } });
  }, { weg: .5, off: .72 });
  // 22 Das Eselsohr
  Z(14, 'KU.e2k8', k => { k.draw(c => { c.fillStyle = '#d27a38'; c.fillRect(1613, 240, 28, 70); }); // schwarzes Loch in der Stuhllehne der Kulisse
    k.prop('e7_teller', { welt: [2.45, .85, T0], kruemel: 1, schatten: 0 }); flach(k, [2.06, .36, T0], -34, { ecke: 1, gr: 1.3 }); }, { weg: .5, cam: [[0, 960, 540, 1], [2, 1130, 660, 1.2, 'lin']] });
  // 23 Glatt gestrichen
  H.bild([14, 'streichst'], k => { const e = [[0, 1], [.4, 1], [.85, 0]]; k.sfx('swish', .45, .3);
    H.voll(k, 'e7_zeitung', { fein: 1, x: 760, y: 20, s: 5.4, seite: 'v', ecke: e, glatt: [[0, 0], [.7, 0], [.9, 1]] });
    H.voll(k, 'e7_hand', { art: 'zeig', wer: 'du', x: [[0, 1230], [.35, 1000], [.85, 1140], [1.15, 1020], [1.45, 1150]], y: [[0, 690], [.35, 410], [.85, 545], [1.15, 430], [1.45, 560]], s: .9 }); }, { grund: 'holz' });
  // 24 Der Briefkasten beisst also auch Zeitungen
  Z([14, 'Briefkasten'], 'KU.e2k5', k => {
    const p = k.t > .3 && k.t < 1.1; const r = H.sitz(k, 'du14', H.PL.KU.DU, { zu: [1.75, -.3], dy: 45, pitch: .3, look: [.3, .6], emo: [[0, 'neutral'], [1.4, 'smug']], arms: [[0, { L: [-.02, .5, 'grip', 0, 'front', undefined, .7], R: [-.02, .5, 'grip', 0, 'front', undefined, .7] }]], front: (c, i) => { const x = (i.aL.h[0] + i.aR.h[0]) / 2, y = (i.aL.h[1] + i.aR.h[1]) / 2; c.save(); c.translate(x, y - 34); c.rotate(.05 + (p ? Math.sin(k.t * 34) * .02 : 0)); c.scale(1.2, 1.0); P.draw(c, 'e7_zeitung', { gefaltet: 1, seite: 'v', glatt: 1 }); c.restore(); } });
    k.sfx('whoosh2', .3, .12); if (p) k.draw(c => { const [x, y] = r.head, u = (k.t - .3) / .8, q = r.ppm; for (let i = -1; i < 2; i++) { const a = y + q * (.2 + .05 * u * 2), b = q * (.03 + .13 * ((u * 2 + i * .2 + 1) % 1)); line(c, [[x + i * q * .035 + q * .03, a + b], [x + i * q * .06 + q * .04, a + b + q * .06]], 11, '#dff2ff'); } });
  }, { weg: .5 });

  // 25 Er bleibt drin
  Z(15, 'K7.tafel', k => {
    A(k, 'brandt', [[0, -1.75, 1.95], [.5, -1.75, 1.95], [1.7, -.75, 2.4, 'lin']], 236, { legs: [[0, 'stand'], [.5, 'walk'], [1.7, 'stand']], arms: 'down', look: [-.6, -.1], emo: 'deadpan' });
  }, { weg: [0, .4, 'lin'], cam: [1190, 590, 1.32] }); // Ausschnitt ohne das offene Fenster: man sieht nur das geschlossene
  // 26 Gebuesch leer
  Z([15, 'Gebüsch'], 'K7.busch', k => { k.sfx('chirp', .4, .4); k.prop('e7_taube', { welt: [.5, 1.5, 1.2], s: 1.4, dreh: [[0, -70], [.8, -70], [1.0, 60]], schatten: 0 }); }, { weg: [.5, .9, 'lin'] });
  // 27 Mathe faellt leicht
  Z([15, 'Mathe'], 'K7.tafel', k => { [.1, .5, .9].forEach(t => k.sfx('zip', t, .22));
    const w = k.t * 17; A(k, 'brandt', [-2.55, 1.9], -30, { emo: 'deadpan', arms: 'crossed', look: [.6, 0] });
    const zeile = Math.min(2.99, k.t / .42), zu = zeile % 1, d = H.du(k, [.14, 2.45], 100, { arms: { L: [.2, .9, 'relax'], R: [.72 - zu * .12 + Math.sin(w * 1.6) * .04, -.86 + Math.floor(zeile) * .16, 'grip', 0, 'front'] } }); H.an(k, d, 'R', 'e7_kreide', { s: 1.4, dx: -14, dy: -14, rot: -40 });
    k.draw(c => { const [x, y] = d.handR, q = d.ppm / 400; for (let i = 0; i < 9; i++) { const u = (k.t * 1.5 + i / 9) % 1, z = q * (14 + 46 * u); c.save(); c.globalAlpha *= .5 * (1 - u) * cl(u * 8); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - q * 16 + Math.sin(i * 2.4) * q * 46 * u, y - q * (18 + 120 * u), z, 0, 7); c.fill(); c.restore(); } });
    [['1/2 + 1/4 = 3/4', -1.2, 1.62], ['2/3 + 1/6 = 5/6', -1.2, 1.4], ['7/8 - 3/8 = 1/2', -1.2, 1.18]].forEach(([x, X, z], i) => { const u = cl((k.t - .05 - i * .4) / .36), a = k.p3(X - .55, 2.86, z), b = k.p3(X + .55, 2.86, z); if (u > 0) k.draw(c => { c.save(); c.transform((b.x - a.x) / 440, (b.y - a.y) / 440, 0, a.ppm / 400, a.x, a.y); c.beginPath(); c.rect(-20, -90, 480 * u, 160); c.clip(); H.tx(c, x, 220, 0, 62, '#f4fff4', { font: 'Baloo', max: 420 }); c.restore(); }); });
  }, { weg: .5, cam: [1170, 560, 1.28] });
  // 28 Heft voll
  Z([15, 'kannst'], 'KL.e2k2', k => { zehn(k);
    H.sitz(k, 'du14', H.PL.KL.DU, { zu: [-.1, -1.2], emo: [[0, 'neutral'], [1.0, 'smug']], look: [[0, 0, .7], [.7, 0, .7], [.9, .3, 0]], lean: [[0, 3], [.8, 3], [1.3, -3]], dy: 45, arms: [[0, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }], [.75, { L: [.3, -.72, 'relax', 0, 'back', 1], R: [.3, -.72, 'relax', 0, 'back', 1] }]] }); heft(k, -.14, .02, .72, 176);
  }, { weg: .5, scharf: [1.8, 5] });
  // 29-30 Begabt. Praktisch.
  const muede = o => ({ emo: 'tired', arms: { L: [-.2, -.08, 'fist', 0, 'front', undefined, .45], R: [.2, .8, 'relax', 0, 'front'] }, ...o });
  Z(16, 'KL.e2k1', k => { zehn(k); H.sitz(k, 'jule14z', H.PL.KL.JULE, muede({ look: [0, .4], tilt: 6 })); H.sitz(k, 'du14', H.PL.KL.DU, { blick: -115, emo: 'smug', look: [-.4, 0] }); heft(k, -.14, .02, .72, 176); }, { weg: [.35, .6, 'lin'] });
  Z(17, 'KL.e2k6', k => { zehn(k); const t = k.le(17) + .12; k.sfx('thud', t + .3, .2);
    H.sitz(k, 'jule14z', H.PL.KL.JULE, muede({ emo: [[0, 'tired'], [t - .3, 'sleep']], noblink: true, tilt: [[0, 6], [t, 7], [t + .3, 22, 'in']], pitch: [[0, 0], [t, 0], [t + .3, .5, 'in']], dy: [[0, 0], [t, 0], [t + .3, 26, 'in']] }));
  }, { weg: .5, scharf: [2, 5] });
};
