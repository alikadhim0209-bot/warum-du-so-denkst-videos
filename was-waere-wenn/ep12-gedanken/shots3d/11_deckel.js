// 11 deckel: Jule trainiert mit DU, eine Woche. Montag: Topf und Deckel. Dann Unterhose, Babyfoto, Zeugnis; der Baer ist jedes Mal schneller. Samstag kommt Mama.
// Fahrten: sets/fahrten/kinderzimmer_ep12b_deckel.py (b11_*). Seiten: DU sitzt links auf der Bettkante, Jule steht rechts daneben, Tuer rechts hinten.
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, mix, gl } = H, { P, shape, line, ell, rr, smooth, poly, clamp, INK } = X, KZ = 'kinderzimmer_a', fa = n => ({ fahrt: 'kinderzimmer_b11_' + n });
  const R = require('../../engine/rig.js'), GR = require('../../engine/haende.js'), cast = require('../cast.js'), e = n => { const f = cast[n], B = { ...R.BUILDS[f.build || 'teen'], ...(f.dims || {}) }; return (f.h || B.h) / R.unitsTall(B); };
  const DU = [-2.0, 1.3], JU = [-.95, 1.12], BETT = [-.98, 1.62, .6];

  // ---------- Requisiten ----------
  const herz = (c, x, y, s, f, lw = 0) => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, g => { g.moveTo(0, 42); g.bezierCurveTo(-70, -4, -40, -52, 0, -18); g.bezierCurveTo(40, -52, 70, -4, 0, 42); g.closePath(); }, f, { lw, sh: false }); c.restore(); };
  // Unterhose mit Herzchen, 200 breit, Ursprung = Mitte des Gummibunds. weh = Stoff schwingt nach
  P.reg('e11_hose', (c, o, t) => { const w = (o.weh === undefined ? 1 : o.weh) * Math.sin(t * 5.2) * 5, lw = o.lw || 9;
    const koerper = g => { g.moveTo(-98, -4); g.quadraticCurveTo(-108, 60, -116 + w, 128); g.quadraticCurveTo(-66 + w, 146, -14 + w, 138); g.quadraticCurveTo(-8, 104, 0, 92); g.quadraticCurveTo(8, 104, 14 + w, 138); g.quadraticCurveTo(66 + w, 146, 116 + w, 128); g.quadraticCurveTo(108, 60, 98, -4); g.closePath(); };
    shape(c, koerper, '#fff1dc', { lw, shW: 16 }); c.save(); c.beginPath(); koerper(c); c.clip(); for (const [x, y, s] of [[-70, 44, .42], [-22, 74, .36], [34, 40, .44], [78, 78, .4], [-78, 104, .4], [48, 112, .36], [-34, 118, .3], [88, 26, .28], [-40, 24, .26]]) herz(c, x + w * y / 140, y, s, '#ef3b57'); for (const x of [-64, 64]) line(c, [[x + w, 128], [x * 1.02, 100]], 3.5, 'rgba(120,70,80,.45)'); c.restore();
    line(c, [[2, 18], [2, 70], [12, 90]], 4, 'rgba(120,70,80,.5)'); line(c, [[-112 + w, 118], [-62 + w, 134], [-16 + w, 127]], 4, '#ef3b57'); line(c, [[112 + w, 118], [62 + w, 134], [16 + w, 127]], 4, '#ef3b57');
    shape(c, rr(-102, -18, 204, 34, 10), '#ef3b57', { lw, shW: 8 }); for (let i = -4; i < 5; i++) line(c, [[i * 22, -9], [i * 22, 8]], 4, 'rgba(255,255,255,.5)'); });
  // Babyfoto: Baby in der Wanne, Schaumbart, Ente auf dem Kopf. 200 x 230, Ursprung Mitte
  P.reg('e11_foto', (c, o) => { const lw = o.lw || 9; shape(c, rr(-100, -115, 200, 230, 5), '#fffaf0', { lw, shW: 8 }); c.save(); c.beginPath(); c.rect(-84, -99, 168, 166); c.clip(); c.fillStyle = '#8fd6d2'; c.fillRect(-84, -99, 168, 166); for (let i = -2; i < 4; i++) { line(c, [[i * 34, -99], [i * 34, 67]], 3, 'rgba(255,255,255,.5)'); line(c, [[-84, i * 34], [84, i * 34]], 3, 'rgba(255,255,255,.5)'); }
    shape(c, ell(0, 42, 50, 44), '#f3c39c', { lw: 6, shW: 8 }); for (const d of [-1, 1]) shape(c, ell(d * 50, -14, 11, 14), '#f3c39c', { lw: 6, sh: false }); shape(c, ell(0, -20, 50, 46), '#f3c39c', { lw: 6, shW: 10 });
    for (const d of [-1, 1]) { shape(c, ell(d * 18, -24, 6, 8), INK, { lw: 0, sh: false }); shape(c, ell(d * 18 + 2, -27, 2, 2.4), '#ffffff', { lw: 0, sh: false }); shape(c, ell(d * 31, -8, 9, 6), 'rgba(255,110,130,.5)', { lw: 0, sh: false }); }
    shape(c, smooth([[-34, 0], [-14, -8], [0, -4], [14, -8], [34, 0], [28, 24], [8, 36], [-10, 35], [-30, 22]]), '#ffffff', { lw: 5, sh: false }); shape(c, ell(0, 6, 9, 6), '#c2384c', { lw: 4, sh: false });
    shape(c, smooth([[-20, -64], [-6, -78], [18, -76], [26, -62], [4, -56]]), '#ffd23e', { lw: 5, sh: false }); shape(c, ell(20, -80, 12, 11), '#ffd23e', { lw: 5, sh: false }); shape(c, poly([[30, -84], [44, -79], [30, -75]]), '#ff8a1f', { lw: 4, sh: false }); shape(c, ell(22, -83, 2.4, 3), INK, { lw: 0, sh: false });
    shape(c, smooth([[-96, 46], [-60, 38], [-30, 48], [0, 42], [34, 50], [64, 40], [96, 48], [96, 90], [-96, 90]]), '#ffffff', { lw: 5, sh: false }); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-84, -99, 168, 166); });
  P.reg('e11_zeugnis', (c, o, t) => { c.save(); c.translate(0, 115); c.scale(.30, .30); P.draw(c, 'denkzeugnis', {}, t); c.restore(); });
  // dieselbe Hose, links am Bund gehalten; kipp dreht sie um die Hand (Bogenmass)
  P.reg('e11_hose1', (c, o, t) => { c.save(); c.rotate(o.kipp || 0); c.translate(90, 0); P.draw(c, 'e11_hose', { weh: o.weh }, t); c.restore(); });
  GR.GRIFFE.e11_hose1 = { griff: 'pinz', bei: [13, 46], an: [0, 0], lage: 'steht' };
  for (const n of ['e11_hose', 'e11_foto', 'e11_zeugnis']) GR.TRAGEN[n] = { M: [200, 60, 10], wie: 'seite' };
  const HAELT = { hose: { p: 'e11_hose', M: [200, 56, 10] }, foto: { p: 'e11_foto', M: [200, 90, 10] }, zeugnis: { p: 'e11_zeugnis', M: [184, 90, 10] } };
  // Topf: Griff rechts, Socke schaut heraus. Ursprung = Griff. Deckel: Ursprung = Knauf
  P.reg('e11_topf', (c, o, t) => { c.save(); c.translate(-128, 6); if (o.socke) { shape(c, smooth([[-62, -50], [-84, -62], [-112, -48], [-128, -10], [-130, 30], [-110, 42], [-96, 24], [-92, -8], [-78, -34]]), '#e23b30', { lw: 8, shW: 8 }); line(c, [[-126, 2], [-96, 8]], 7, '#fff3dc'); }
    if (!o.zu) shape(c, ell(0, -44, 78, 15), '#33455f', { lw: 8, sh: false }); if (!o.zu && o.socke) shape(c, smooth([[-50, -40], [-62, -66], [-30, -78], [10, -70], [34, -48], [0, -38]]), '#e23b30', { lw: 8, shW: 8 }); shape(c, g => { g.moveTo(-70, -42); g.quadraticCurveTo(0, -22, 70, -42); g.quadraticCurveTo(79, -42, 78, -32); g.lineTo(72, 38); g.quadraticCurveTo(0, 64, -72, 38); g.lineTo(-78, -32); g.quadraticCurveTo(-79, -42, -70, -42); g.closePath(); }, '#3f9fd8', { lw: 9, shW: 18 }); line(c, [[-56, -16], [-52, 26]], 9, 'rgba(255,255,255,.5)'); c.restore(); line(c, [[-52, -8], [34, -2]], 30, INK); line(c, [[-50, -8], [32, -2]], 15, '#2b3350'); });
  P.reg('e11_deckel', c => { shape(c, g => { g.moveTo(-88, 46); g.quadraticCurveTo(-70, 12, 0, 10); g.quadraticCurveTo(70, 12, 88, 46); g.quadraticCurveTo(0, 68, -88, 46); g.closePath(); }, '#59b8e6', { lw: 9, shW: 14 }); line(c, [[-56, 32], [-26, 22]], 8, 'rgba(255,255,255,.6)'); shape(c, ell(0, -2, 27, 20), '#ffd23e', { lw: 8, sh: false }); });
  GR.GRIFFE.e11_topf = { griff: 'kraft', bei: [0, 18], an: [6, -4], lage: 'steht' }; GR.GRIFFE.e11_deckel = { griff: 'pinz', bei: [13, 46], an: [0, -16], lage: 'steht' };

  // ---------- Gedanke mit Deckel: Sache geht auf, Baer waechst rechts daneben und schiebt sich davor. auf, baer, vor = Keyframes 0..1 ----------
  const SACHE = { hose: [(c, b) => { const s = b / 236; c.translate(0, -b * .30); c.scale(s, s); }, 'e11_hose', .70], foto: [(c, b) => { const s = b * .80 / 200; c.scale(s, s); }, 'e11_foto', .92], zeugnis: [(c, b) => { const s = b * .80 / 184; c.scale(s, s); }, 'e11_zeugnis', 1.06], apfel: [(c, b) => { c.translate(0, b * .34); c.scale(b * .62 / 1000, b * .62 / 1000); }, 'denkapfel', .72] };
  const deck = (k, du, o) => { const [stell, name, h] = SACHE[o.was], a = clamp(H.wert(k, o.auf, 1), 0, 1.15), g = clamp(H.wert(k, o.baer, 1), 0, 1.15), v = clamp(H.wert(k, o.vor, 1), 0, 1.1), stoss = Math.sin(Math.PI * clamp(v)) * .05;
    return H.denk(k, du, { breit: o.breit, hoehe: o.hoehe || 1.05, hoch: o.hoch === undefined ? .08 : o.hoch, dx: o.dx, hell: .45, schein: .72, mal: (c, b, hh) => {
      c.save(); c.translate(-b * (.02 + .10 * v) - b * stoss, (o.dy || 0) * b); const ru = H.wert(k, o.rutsch, 0); c.translate(-.10 * b * ru, .10 * b * ru); c.rotate(-.05 * v - .16 * ru - stoss + .015 * Math.sin(k.t * 2)); c.scale(a, a); stell(c, b); P.draw(c, name, { lw: 7, weh: 1 }, k.t); c.restore();
      if (g > .01) { const q = hh * (o.gross || 1.04) / 1000 * g; c.save(); c.translate(b * mix(.62, .03, v), hh * .5); c.rotate(-.16 * Math.sin(Math.PI * clamp(v))); c.scale(q, q); P.draw(c, 'denkbaer', {}, k.t); c.restore(); } } }); };

  // ---------- Figuren ----------
  const du = (k, o = {}) => A(k, 'du', [DU[0], DU[1], .2], { legs: 'sitzbank', seat: .4 / e('du'), kipp: .22, blick: -80, schatten: 0, arms: 'lap', ...o });
  const jule = (k, o = {}) => A(k, 'jule', JU, { blick: -115, ...o });
  // Staub im Licht: hinten bewegt sich immer etwas
  const staub = (k, f = '255,244,210') => k.draw(c => { for (let i = 0; i < 26; i++) { const p = k.p3(-2.4 + 3.6 * X.rnd(i) + .1 * Math.sin(k.t * .5 + i), .3 + 1.8 * X.rnd(i + 40), .5 + ((X.rnd(i + 80) * 2 + k.t * .035) % 2)); c.fillStyle = `rgba(${f},${.25 + .25 * Math.sin(k.t * .9 + i)})`; c.beginPath(); c.arc(p.x, p.y, p.ppm * .006, 0, 7); c.fill(); } });

  // ===== Z1: Jule erklaert wie eine Trainerin =====
  // 1a Totale: DU denkt an einen Apfel, der Baer draengelt sich davor; Jule zeigt mit dem Deckel darauf
  S(1, KZ, fa('tot'), k => { const d = k.w('drängelt'); k.weg([0, .85, 'lin']); k.hand(4); k.schaerfe(4.2, 3); staub(k); k.sfx('plopp', d - .1, .4); k.sfx('wusch_sanft', d + .05, .4); k.sfx('schritte_holz', 0, .3);
    const a = du(k, { emo: [[0, 'neutral'], [d + .3, 'awkward']], look: [[0, .7, .05], [1.2, .5, .1]], kopf: 22 });
    jule(k, { welt: [[0, -.45, .92], [.75, ...JU, 'lin']], legs: [[0, 'walk'], [.75, 'stand']], blick: [[0, -182], [.7, -182], [1.2, -120]], emo: [[0, 'proud'], [d + .3, 'smug']], look: [[0, -.5, -.1], [d, -.6, -.6], [d + .9, -.5, 0]], arms: [[0, { L: [.12, .8, 'pinz', 0, 'front'], R: [.12, .5, 'kraft', 0, 'front'] }], [1.2, { L: [.62, -.36, 'pinz', 0, 'front'], R: [.12, .5, 'kraft', 0, 'front'] }]], hold: { L: 'e11_deckel', R: { p: 'e11_topf', socke: 1 } } });
    deck(k, a, { was: 'apfel', breit: .7, auf: 1, baer: [[0, 0], [d - .1, 0], [d + .15, 1, 'back']], vor: [[0, 0], [d + .1, 0], [d + .5, 1]] }); });
  // 1b Nah: Jule macht den Deckel auf den Topf, ein Zipfel schaut heraus
  S([1, 'Also'], KZ, fa('jule'), k => { const w = k.w('Deckel'); k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(2.3, 5); staub(k); k.sfx('topf', w, .7); k.sfx('stoff', .3, .25); const zu = k.t > w;
    const z = k.kf([[0, .85], [w - .35, .88], [w, .865, 'in']]);
    jule(k, { blick: -92, emo: [[0, 'smug'], [w + .25, 'proud']], look: [[0, -.6, 0], [w - .3, 0, .6], [w + .35, -.5, 0]], tilt: [[0, 0], [w, 4], [w + .5, -4]], arms: { L: [.1, .4, 'pinz', 0, 'front'], R: [.1, .5, 'kraft', 0, 'front'] }, hold: { L: 'e11_deckel', R: { p: 'e11_topf', socke: 1, zu } }, kopf: [[0, -14], [w - .3, -14], [w + .4, -18]], greif: { R: [JU[0] + .135, JU[1] - .2, .64], L: [JU[0] - k.kf([[0, .52], [w - .35, .50], [w, .392, 'in']]), JU[1] - .2, z] } }); });

  // ===== Z2: eine Woche Uebung =====
  const zeigt = (was, y = -75) => ({ hold: { B: { ...HAELT[was], y } } });
  // 2a Unterhose: der Baer braucht noch lange
  S(2, KZ, fa('ue1'), k => { k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(4, 3); staub(k); k.sfx('stoff', .02, .6); k.sfx('leuchten', .24, .5); k.sfx('plopp', .3, .4); k.sfx('wusch_sanft', .8, .55);
    const a = du(k, { emo: [[0, 'curious'], [.22, 'shocked'], [.62, 'strain'], [1.2, 'smile']], look: [[0, .6, .1], [.7, 0, .4], [1.25, .6, .1]], kopf: [[0, 26], [.7, 4], [1.25, 22]], crouch: [[0, 0], [.3, .1], [1.2, 0]] });
    jule(k, { welt: BETT, schatten: .3, emo: [[0, 'smug'], [1.05, 'happy']], look: [[0, -.6, 0]], crouch: [[0, .12], [.2, 0]], ...zeigt('hose') });
    deck(k, a, { was: 'hose', breit: .76, hoehe: .98, auf: [[0, 0], [.22, 0], [.45, 1.08], [.6, 1]], baer: [[0, 0], [.62, 0], [.85, 1, 'back']], vor: [[0, 0], [.8, 0], [1.2, 1]] }); });
  // 2b Babyfoto: schon schneller
  S([2, 'Was'], KZ, fa('ue2'), k => { k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(4, 3); staub(k, '235,242,255'); k.sfx('kinder_lachen', .62, .14); k.sfx('papier', .02, .6); k.sfx('plopp', .18, .5); k.sfx('wusch_sanft', .42, .55);
    const a = du(k, { emo: [[0, 'neutral'], [.18, 'annoyed'], [.75, 'smile']], look: [[0, .6, .1], [.4, .1, .3], [.8, .6, 0]], kopf: [[0, 20], [.4, 4], [.9, 22]] });
    jule(k, { welt: BETT, schatten: .3, emo: [[0, 'happy'], [.6, 'laugh']], look: [-.6, 0], ...zeigt('foto', 5) });
    deck(k, a, { was: 'foto', breit: .76, auf: [[0, 0], [.1, 0], [.28, 1.08], [.38, 1]], baer: [[0, 0], [.3, 0], [.46, 1, 'back']], vor: [[0, 0], [.42, 0], [.66, 1]] }); });
  // 2c Zeugnis: DU isst dabei einen Apfel, der Baer ist sofort da
  S([2, 'da'], KZ, fa('ue3'), k => { k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(4, 3); staub(k, '255,206,140'); k.sfx('papier', .02, .6); k.sfx('wusch_sanft', .2, .6); k.sfx('kinder_lachen', .95, .14); k.sfx('stoff', .8, .4); k.sfx('landung', 1.14, .4);
    const a = du(k, { emo: [[0, 'deadpan'], [.8, 'smug']], look: [[0, .5, .1], [.9, 0, 0]], kopf: [[0, 16], [.9, 0]], arms: 'crossed' });
    jule(k, { welt: [[0, ...BETT], [.8, ...BETT], [.98, -.98, 1.62, .74, 'steig'], [1.16, -.98, 1.62, .57, 'fall'], [1.34, ...BETT]], legs: [[0, 'stand'], [.8, 'jump'], [1.16, 'stand']], schatten: .3, blick: -84, kopf: -34, emo: [[0, 'smug'], [.45, 'surprised'], [.9, 'joy']], look: [[0, -.6, 0], [.4, -.6, -.5], [1.1, -.6, 0]], ...zeigt('zeugnis', 18) });
    deck(k, a, { was: 'zeugnis', breit: .76, auf: [[0, 0], [.12, 1]], baer: [[0, 0], [.16, 0], [.28, 1, 'back']], vor: [[0, 0], [.24, 0], [.4, 1]] }); });

  // ===== Z3, Z4: Mama =====
  const TUER = { welt: [.46, 2.4, 0], breite: .9, hoehe: 2.05, griffHoehe: 1, freistehend: false, raum: true, farbe: { art: 'wohnung', f: '#f6e2b0', r: '#fbeccb', m: '#f6e2b0', kratzer: 0 }, anschlag: 'rechts', klinke: 0, klinke2: 0, rahmen: .012 };
  // Blatt wie in der Kulisse: zwei Felder, rotes Schild, runder Messingknauf. Liefert den Knauf als Weltpunkt fuer Mamas Hand
  const haut = (k, t) => { const B = t.e.blaetter[0], V = (u, z, h = .002) => B.f(u, z, h), Z = p => k.p3(...p), kr = f => { const [a, b, c] = [f(.1, .3), f(.8, .3), f(.8, 1.8)].map(Z); return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); };
    k.draw(c => { c.fillStyle = '#efe2bf'; c.beginPath(); [[-.03, .02], [.006, .02], [.006, 2.07], [-.03, 2.09]].forEach(([x, z], i) => { const p = k.p3(x, 2.3, z); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); c.fill(); });
    const vorn = kr(V) > 0, F = vorn ? V : (u, z, h = .002) => B.r(u, z, h), fl = (c, u0, u1, z0, z1, f, h) => { c.fillStyle = f; c.beginPath(); [[u0, z0], [u1, z0], [u1, z1], [u0, z1]].forEach(([u, z], i) => { const p = Z(F(u, z, h)); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); c.fill(); }, w = .9, knauf = F(w - .08, 1, .055);
    if (Math.abs(kr(F)) > 400) k.draw(c => { fl(c, .008, w - .008, .012, 2.04, '#f6e2b0'); for (const [z0, z1] of [[.18, .9], [1.05, 1.87]]) { fl(c, .135, w - .135, z0 - .008, z1, '#dcae74'); fl(c, .135, w - .135, z0, z1, '#f7c887'); }
      if (vorn) { const [a, b, d] = [[.68, 1.62], [.22, 1.62], [.68, 1.42]].map(q => Z(F(...q, .006))); c.save(); c.transform((b.x - a.x) / 230, (b.y - a.y) / 230, (d.x - a.x) / 100, (d.y - a.y) / 100, a.x, a.y); c.rotate(.05); c.fillStyle = '#c9603f'; c.fillRect(0, 4, 230, 100); c.fillStyle = '#f87b54'; c.fillRect(0, 0, 230, 100); c.font = '800 58px Baloo, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#f6efd6'; c.fillText('MEINS!', 115, 70); c.restore(); }
      const f = Z(F(w - .08, 1, .004)), p = Z(knauf), r = p.ppm * .036; c.lineCap = 'round'; c.strokeStyle = '#a8761c'; c.lineWidth = r * .9; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(p.x, p.y); c.stroke(); const g = c.createRadialGradient(p.x - r * .35, p.y - r * .4, r * .1, p.x, p.y, r); g.addColorStop(0, '#fff0b8'); g.addColorStop(.35, '#e9b244'); g.addColorStop(1, '#b27a1e'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); });
    return B.r(w - .08, 1, .055); };
  // Jule und die Hose in einer Hand: q 0 = vor dem Bauch (rechte Hand hilft), 1 = hinter der Huefte
  const einhand = (k, q, los) => { const [x, y] = JU, u = X.clamp(q); return { hold: { L: { p: 'e11_hose1', kipp: 1.25 * los, weh: 1 - .6 * u, s: 1 } },
    arms: { L: [.2, .5, 'pinz', 0, 'front'], R: los > .5 ? [.2, .9, 'relax', 0, 'front'] : [.2, .5, 'pinz', 0, 'front'] },
    greif: { L: { welt: [x - mix(.17, .35, u) - .20 * Math.sin(Math.PI * u), y - mix(.2, -.12, u), mix(.80, .92, u) + .04 * Math.sin(Math.PI * u)], hinten: u > .5 }, R: { welt: [x + .21, y - .2, .765], k: 1 - los } } }; };
  // 3a Mama macht die Tuer auf; Jule laesst die Unterhose hinter dem Ruecken verschwinden
  S([3, 'Warum'], KZ, { ...fa('tuer'), off: -.46 }, k => { k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(5, 3); staub(k); k.sfx('stoff', .62, .6); k.sfx('schritte_flur', 0, .35);
    const a = du(k, { emo: [[0, 'smug'], [.35, 'shocked'], [.95, 'awkward']], look: [[0, .5, 0], [.3, .9, 0]], kopf: [[0, 14], [.3, 14], [.7, 45]], blinz: 0 });
    const t = k.tuer({ ...TUER, lauf: X.oeffnen(0, .6, { von: 0, bis: .82 }) }); const knauf = haut(k, t);
    t.figur('mama', { tiefe: k.kf([[.55, .35], [.72, -.5]]), welt: [[0, .45, 2.85], [.1, .45, 2.85], [.75, .4, 1.98, 'lin']], legs: [[0, 'walk'], [.75, 'stand']], blick: -110, ruhig: true, emo: [[0, 'neutral'], [.7, 'curious']], look: [[0, 0, 0], [.7, -.6, -.9]], pitch: [[0, 0], [.7, 0], [1, -.5]], greif: { hand: 'R', punkt: knauf, an: [[0, 1]] } }); t.davor();
    const los = gl(k.t, .42, .62), q = gl(k.t, .5, .86);
    jule(k, { noblink: true, emo: [[0, 'happy'], [.32, 'shocked'], [1, 'awkward']], look: [[0, -.6, 0], [.3, .6, 0]], blick: [[0, -112], [.42, -112], [.9, -56]], kopf: [[0, 0], [.3, 0], [.6, 24], [.9, 10]], ...einhand(k, q, los) });
    deck(k, a, { was: 'hose', breit: .76, hoehe: .98 }); });
  // 3b Nah: Mama liest den Baeren
  S([3, 'da'], KZ, fa('mama'), k => { const b = k.w('Bär'); k.weg([0, .9, 'lin']); k.hand(3); k.schaerfe(3, 4);
    const t = k.tuer({ ...TUER, auf: .82 }), knauf = haut(k, t); t.figur('mama', { tiefe: -.5, welt: [.4, 1.98], blick: -118, ruhig: true, emo: [[0, 'curious'], [b + .1, 'tired']], pitch: [[0, -.5], [b + .1, -.5], [b + .5, 0]], look: [[0, -.6, -.9], [b + .1, -.6, -.8], [b + .35, -.8, .1]], tilt: [[0, 0], [b, -5]], greif: { hand: 'R', punkt: knauf, an: [[0, 1]] } }); t.davor(); });
  // 4 "Ich mag Baeren." Mama nickt sehr langsam, hinter dem Baeren schaut der Zipfel heraus
  S(4, KZ, fa('ende'), k => { const b = k.w('Bären'); k.weg([0, .9, 'lin']); k.hand(3); k.schaerfe(4.5, 3); staub(k); k.sfx('stoff', b + .7, .4);
    const a = du(k, { emo: [[0, 'awkward'], [b + .45, 'smug']], look: [[0, .8, 0], [b + .6, 0, .05]], kopf: [[0, 40], [b + .5, 40], [b + 1, 12]] });
    const t = k.tuer({ ...TUER, auf: .82 }), knauf = haut(k, t);
    t.figur('mama', { tiefe: -.5, welt: [.4, 1.98], blick: -112, ruhig: true, emo: 'tired', look: [-.7, -.1], pitch: [[0, -.4], [b - .1, -.4], [b + .5, 1.5], [b + 1.25, -.1]], lean: [[0, 0], [b - .1, 0], [b + .5, -9], [b + 1.25, 0]], crouch: [[0, 0], [b - .1, 0], [b + .5, .1], [b + 1.25, 0]], greif: { hand: 'R', punkt: knauf, an: [[0, 1]] } }); t.davor();
    jule(k, { blick: -56, kopf: 10, emo: [[0, 'awkward'], [b + 1.1, 'smile']], look: [[0, .6, 0], [b + .9, .6, 0], [b + 1.05, .2, 0]], ...einhand(k, 1, 1) });
    deck(k, a, { was: 'hose', breit: .76, hoehe: .98, rutsch: [[0, 0], [b + .62, 0], [b + .95, 1]] }); });
};
