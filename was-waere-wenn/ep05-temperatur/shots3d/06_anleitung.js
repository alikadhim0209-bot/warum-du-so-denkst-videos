// Kapitel 06 "Anleitung": Papa liest auf der Schwelle aus dem einzigen Buch vor, DU leuchtet unter der Loeschdecke und schlaeft ein. Ritsch: aus.
// Kulisse kinderzimmer Ansicht b, eigene Fahrten e5a_* (Bett mit silberner Loeschdecke, Kuechenstuhl): w Totale, d DU nah, p Papa nah, m Papa und Flur, u ueber DU, n Nachttisch, t ohne Stuhl und Tuerblatt
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, shade, INK, rnd, kf } = T, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), D = Math.PI / 180;
  const Z = (at, id, fn, o = {}) => S(at, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e5a_' + id, amb: [.76, .76, 1], ...o }, fn);
  const BETT = [-1.8, 1.86, -.02], STUHL = [.42, 2.02], FLUR = '#ffce8a';
  const LIEGT = { L: [.16, .27, 'relax', 0, 'front', undefined, .6], R: [.16, .27, 'relax', 0, 'front', undefined, .6] };
  // DU: halb aufgerichtet am Kissen, Beine unter der Decke (die steht als Koerper in der Kulisse)
  const du = (k, o = {}) => {
    const { an = 1, ort = BETT, ...r } = o; if (an > 0) for (const [x, z, g] of [[-1.62, .74, .62], [-1.2, .74, .5]]) H.licht(k, x, 1.8, z, g, .34 * an, '255,150,60');
    return H.A(k, 'du13n', ort, r.blick === undefined ? -14 : r.blick, { legs: 'stand', lean: -46, tilt: -6, arms: LIEGT, tiefe: -.14, schatten: 0, wert: 200, zahl: 'R', ...r });
  };
  const SCHLAF = { emo: 'sleep', lean: -58, tilt: 4, kopf: 0, noblink: true, look: [0, 0] };
  const BUCH = { L: [-.12, .5, 'grip', 0, 'front', undefined, .6], R: [-.12, .5, 'grip', 0, 'front', undefined, .6] };
  const papa = (k, o = {}) => { const { buch = { offen: 1 }, ...r } = o; return H.sitzt(k, 'papa', STUHL, r.blick === undefined ? 205 : r.blick, .46, { arms: BUCH, pitch: .2, look: [0, .8], noblink: true, licht: [.03, .02, FLUR, .5], hell: .7, schatten: .8, ...(buch ? { front: (c, i) => { const a = i.aL.h, b = i.aR.h; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 26); P.draw(c, 'e5_anleitung', buch, k.t); c.restore(); for (const h of [a, b]) shape(c, ell(h[0], h[1] - 4, 15, 21), '#8f97a3', { lw: 6, shW: 8 }); } } : {}), ...r }); };
  const WAERM = { L: [.12, .5, 'grip', 0, 'front', undefined, .6], R: [.12, .5, 'grip', 0, 'front', undefined, .6] };
  const mama = (k, a, b, o = {}) => H.gang(k, 'mamab', a, b, 0, k.d + .01, { arms: WAERM, hell: .6, tilt: 3, noblink: true, front: (c, i) => { const p = i.aL.h, q = i.aR.h, x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; c.save(); c.translate(x, y - 2); c.scale(1.12, 1.12); P.draw(c, 'e5_waermstapel', {}, k.t); c.restore();
    for (const h of [p, q]) for (let j = 0; j < 4; j++) shape(c, rr(h[0] - 24 + j * 12, y - 16, 13, 27, 6.5), '#d9a58a', { lw: 4.5, sh: false }); }, ...o }); // Haende unter dem Stapel, Finger greifen vorn um die unterste Flasche

  const VORN = { ort: [-1.98, 1.86, -.27], blick: 0, lean: -5, tilt: 8, pitch: 0 };
  const steht = (k, o) => { k.prop('anleitung_halter', { welt: [-.36, 2.08, .5], s: .36, schatten: .5 }); H.mitLicht(k, .75, () => k.prop('e5_thermo', { welt: [-.36, 2.08, .5], hoch: .19, s: .34, schatten: .4, ...o })); };
  // Handruecken mit dem gelben Bund des Schlafanzugs
  P.reg('anleitung_hand', (c, o, t) => { P.draw(c, 'e5_handruecken', o, t); shape(c, rr(-112, 158, 224, 62, 20), '#ffcf4a', { lw: 12, shW: 20 }); for (let i = -4; i < 5; i++) line(c, [[i * 23, 172], [i * 23, 206]], 7, '#c79a1e'); });
  // die Anleitung aufgeschlagen: links Kapitel 1, zerlesen; rechts Kapitel 2, unberuehrt, mit Baendchen und Spinnwebe
  P.reg('anleitung_offen', (c, o, t) => {
    shape(c, rr(-236, -146, 472, 300, 12), '#3f7f9a', { lw: 7, shW: 20 });
    for (const d of [-1, 1]) { for (const e of [10, 5, 0]) shape(c, p => { p.moveTo(0, -122 + e); p.quadraticCurveTo(d * 90, -150 + e, d * (218 + e), -132 + e); p.lineTo(d * (218 + e), 132 + e); p.quadraticCurveTo(d * 90, 114 + e, 0, 142 + e); p.closePath(); }, d < 0 ? (e ? '#dcc9a0' : '#ead9b2') : (e ? '#e9e4d6' : '#fffdf6'), { lw: 5, shW: 14 }); }
    const kap = (x, n, f) => { c.fillStyle = f; c.textAlign = 'center'; c.font = '62px Lilita'; c.fillText(n, x, -66); };
    kap(-112, '1', '#5a4a3a'); kap(120, '2', '#2f3a63');
    const kuehl = (x, y, f) => { shape(c, rr(x - 34, y - 52, 68, 104, 8), f, { lw: 5, sh: false }); line(c, [[x - 32, y - 12], [x + 32, y - 12]], 4); line(c, [[x - 22, y - 36], [x - 22, y - 22]], 5); line(c, [[x - 22, y + 2], [x - 22, y + 24]], 5); };
    kuehl(-150, 10, '#efe2c4'); for (let i = 0; i < 6; i++) line(c, [[-100, -36 + i * 18], [-32 - rnd(i) * 26, -36 + i * 18]], 5, '#8a7a62'); for (let i = 0; i < 3; i++) line(c, [[-196, 80 + i * 17], [-40 - rnd(i + 9) * 40, 80 + i * 17]], 5, '#8a7a62');
    for (const [x, y, r] of [[-70, 92, 24], [-186, -70, 18], [-196, 110, 20]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = 'rgba(138,90,40,.4)'; c.lineWidth = 6; c.stroke(); c.fillStyle = 'rgba(150,100,50,.14)'; c.fill(); }
    shape(c, poly([[-218, -132], [-176, -140], [-218, -92]]), '#cdb88a', { lw: 5, sh: false });
    kuehl(82, 10, '#f3f6fb'); for (let i = 0; i < 6; i++) line(c, [[134, -36 + i * 18], [200 - rnd(i + 3) * 26, -36 + i * 18]], 5, '#7a86a8'); for (let i = 0; i < 2; i++) line(c, [[48, 82 + i * 17], [194 - rnd(i + 5) * 40, 82 + i * 17]], 5, '#7a86a8');
    line(c, [[8, -132], [14, 0], [6, 120], [18, 196]], 17, INK); line(c, [[8, -132], [14, 0], [6, 120], [18, 196]], 10, '#e8453c');
    const W = '#aeb6cc'; for (const [x, y] of [[128, -138], [160, -84], [214, -54]]) line(c, [[218, -132], [x, y]], 3, W); for (const u of [.4, .7, .98]) line(c, [[218 - 90 * u, -132 - 6 * u], [218 - 58 * u + 5, -132 + 48 * u - 4], [218 - 4 * u, -132 + 78 * u]], 3, W); // Spinnwebe
    const sx = 176 + Math.sin(t * 2.6) * 7, sy = -34 + Math.sin(t * 1.3) * 5; line(c, [[180, -110], [sx, sy]], 2.5, W); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) line(c, [[sx, sy], [sx + d * 13, sy - 9 + i * 5], [sx + d * 17, sy - 2 + i * 6]], 2.5); shape(c, ell(sx, sy, 9, 10), '#4a3f63', { lw: 3, sh: false });
    for (const d of [-1, 1]) { c.save(); c.translate(d * 226, 70); c.scale(d, 1); shape(c, rr(-44, -22, 92, 44, 21), '#8f97a3', { lw: 8, shW: 14 }); for (let i = 0; i < 4; i++) line(c, [[-28 + i * 17, -10], [-22 + i * 17, 0], [-28 + i * 17, 10]], 3.5, '#737b88'); c.restore(); } });
  P.reg('anleitung_halter', c => { shape(c, rr(-46, -34, 92, 34, 9), '#8a5630', { lw: 7, shW: 12 }); });
  // Loeschdecke von oben, bildfuellend
  P.reg('anleitung_folie', (c, o, t) => { const n = 9, m = 6, q = (i, j) => [(i + (rnd(i * 7 + j * 31) - .5) * .8) * 250 - 160, (j + (rnd(i * 13 + j * 17 + 5) - .5) * .8) * 230 - 120]; const F = ['#8d9cc4', '#a5b2d6', '#7787b2', '#b9c5e4', '#96a4cc', '#6c7ba8'];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let s = 0; s < 2; s++) { const p = s ? [q(i, j), q(i + 1, j), q(i + 1, j + 1)] : [q(i, j), q(i + 1, j + 1), q(i, j + 1)]; c.beginPath(); p.forEach((v, x) => x ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); c.fillStyle = c.strokeStyle = F[Math.floor(rnd(i * 5 + j * 11 + s * 3) * 6)]; c.lineWidth = 2; c.fill(); c.stroke(); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (rnd(i * 3 + j * 19) > .45) { c.beginPath(); c.moveTo(...q(i, j)); c.lineTo(...q(i + 1, j + (rnd(i + j * 7) > .5 ? 1 : 0))); c.strokeStyle = 'rgba(232,240,255,.55)'; c.lineWidth = 5; c.stroke(); } });

  // 1 Jeden Abend sitzt Papa auf dem Stuhl in deiner Tuer
  Z(1, 'w', k => {
    k.mood('gemuetlich'); k.weg([0, 1, 'lin']); steht(k, { wert: 200 }); papa(k, { look: [[0, 0, .7], [1.6, .5, .1], [2.5, 0, .7]] });
    du(k, { emo: 'deadpan', look: [.6, 0] });
  });
  // Hinter ihm traegt Mama vier Waermflaschen vorbei
  Z([1, 'Hinter'], 'f', k => {
    k.weg(.5); papa(k, { noblink: true }); mama(k, [1.75, 3.15], [.35, 3.15], { blick: 146 }); for (let i = 0; i < 4; i++) k.sfx('thud', .2 + i * .55, .1);
  });
  // 2 Vier?
  Z(2, 'd', k => { k.weg(.3); du(k, { emo: 'deadpan', look: [.8, -.1], kopf: 8 }); });
  // 3 Ich hab viel Ruecken
  Z(3, 'f', k => {
    k.weg(.5); k.cam([1010, 500, 1.22]); papa(k, { look: [0, .9], pitch: .4 }); mama(k, [.62, 3.15], [-.24, 3.15], { blick: 132, look: [-.2, 0] }); for (let i = 0; i < 3; i++) k.sfx('thud', .2 + i * .6, .1);
  });
  // 4 Dann liest Papa dir vor
  Z(4, 'u', k => {
    k.weg([0, 1, 'lin']); k.sfx('paper', .7, .4); papa(k, { blick: 195, buch: { offen: 1, blatt: k.kf([[.6, 0], [1.2, 1]]) } }); du(k, { emo: 'deadpan', hof: false, ort: [-1.85, 1.77, -.38], lean: -26 });
  });
  // Er hat nur das eine Buch
  Z([4, 'Er'], 'p', k => {
    k.weg(.5); k.cam([[0, 960, 500, 1.02], [k.d, 960, 480, 1.09]]); steht(k, { wert: 200 }); papa(k, { buch: {}, look: [-.5, .1], pitch: 0, emo: 'neutral' });
  });
  // 5 Kuehlschrank, zweituerig
  Z(5, 'm', k => { k.weg(.5); k.cam([[0, 960, 640, 1.34], [k.d, 960, 650, 1.44]]); steht(k, { wert: 200 }); papa(k, { look: [0, .9] }); });
  // Kapitel eins: die Lider sinken
  Z([5, 'Kapitel'], 'd', k => { k.weg([.2, .6, 'lin']); du(k, { emo: [[0, 'deadpan'], [.45, 'tired']], look: [.5, .1], tilt: [[0, -6], [1.1, -2]] }); });
  Z([5, 'Vor'], 'p', k => { k.weg([.1, 1, 'lin']); k.cam([960, 520, 1.12]); steht(k, { wert: 200 }); papa(k, { emo: 'calm', tilt: [[0, 0], [.8, 4]] }); });
  // 6 Kapitel zwei hast du noch nie gehoert: Kopf faellt um
  Z(6, 'd', k => {
    k.mood('ruhig'); k.weg([.6, 1, 'lin']); du(k, { ...SCHLAF, emo: [[0, 'tired'], [.35, 'sleep']], lean: [[0, -46], [.4, -46], [.85, -58]], tilt: [[0, -2], [.4, 0], [.85, 8], [1.05, 4]] }); k.sfx('snow', .75, .2);
  });
  // das Lesebaendchen steckt unberuehrt
  Z([6, 'nie'], 'p', k => {
    k.weg(.5); k.schaerfe(.5, 12); H.mitLicht(k, .85, () => H.gross(k, 'anleitung_offen', { x: 960, y: 560, s: [[0, 3.0], [k.d, 3.14, 'lin']], rot: -3 }));
  });
  // 7 Ritsch
  Z(7, 'n', k => {
    k.weg(.5); const t0 = k.l(7) + .05, r = H.ritsch(k, t0, { von: 200 }), an = 1 - cl((k.t - t0 - .1) / .35);
    du(k, { ...SCHLAF, ...VORN, wert: r.wert, an }); steht(k, r.thermo);
  }, { off: -.32 });
  // 8 Das Raedchen springt auf siebenunddreissig: es wackelt nach und steht
  Z(8, 'n', k => {
    k.weg(.5); k.schaerfe(.8, 10); du(k, { ...SCHLAF, ...VORN, wert: 37, zahl: false, an: 0 });
    H.mitLicht(k, .9, () => H.gross(k, 'e5_thermo', { x: 1250, y: 570, s: [[0, 2.15], [k.d, 2.28, 'lin']], wert: 37, rad: [[0, 90], [.5, 130, 'out'], [.8, 122], [1.0, 126]], rot: [[0, 0], [.12, 2.4], [.3, -1.6], [.48, .8], [.66, 0]] }));
  });
  // Das heisst: aus
  Z([8, 'Das', 2], 'd', k => {
    k.weg(.5); H.mitLicht(k, .35, () => { H.gross(k, 'anleitung_folie', { x: 0, y: 0, s: 1 }); const a = k.w('aus') - .05; H.mitLicht(k, .75, () => H.gross(k, 'anleitung_hand', { wer: 'du', wert: 37, seite: 'R', aermel: '#3fbdac', x: 960, y: 560, s: [[0, 1.44], [k.d, 1.53, 'lin']], rot: [[0, -12.6], [k.d, -11, 'lin']], beug: [.05, .1, .1, .1, .1].map(v => v + .22 * cl((k.t - a) / .5)) })); });
  });
  // Papa guckt auf die Zahl
  Z([8, 'Papa'], 'p', k => { k.weg(.5); steht(k, { wert: 37 }); papa(k, { buch: {}, lean: [[0, 0], [.2, 0], [.8, -14]], look: [-.8, .5], noblink: true, schatten: 0 }); });
  // Erst dann macht er die Tuer zu: Stuhl am Arm, Blatt schwenkt, der Lichtstreifen wird schmal
  Z([8, 'Erst'], 't', k => {
    k.weg(.5); const a0 = k.w('macht') + .1, zu = Math.min(k.d - .32, a0 + 1.25), w = kf([[a0, 74], [zu, 0, 'io']], k.t), ex = .915 - .905 * Math.cos(w * D), ey = 2.37 - .905 * Math.sin(w * D), u = 1 - w / 74; k.sfx('tock', .4, .1); k.sfx('creak', a0, .12); k.sfx('door', zu - .04, .3);
    du(k, { ...SCHLAF, wert: 37, an: 0 }); steht(k, { wert: 37 });
    const q = (x, y, z) => { const p = k.p3(x, y, z); return [p.x, p.y]; }, bahn = (c, L) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
    // Zimmer wird dunkler, zuerst rechts von der Lichtkante
    k.draw(c => { const tuer = [q(0, 2.4, 0), q(.92, 2.4, 0), q(.92, 2.4, 2.08), q(0, 2.4, 2.08)]; c.beginPath(); c.rect(-50, -50, 2020, 1180); tuer.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip('evenodd');
      c.globalCompositeOperation = 'multiply'; const m = v => Math.round(255 + (v - 255) * u); c.fillStyle = `rgb(${m(128)},${m(136)},${m(200)})`; c.fillRect(0, 0, 1920, 1080);
      if (u > 0) { const r = (x, y) => [.35 + (x - .35) * (3.85 - y) / 1.45, y], e = Math.min(.92, ex); c.filter = 'blur(14px)'; c.globalAlpha = cl(u * 4); c.fillStyle = '#5a5c8c'; bahn(c, [q(e, 2.36, 0), q(...r(e, .2), 0), q(3, .2, 0), q(3, 2.3, 0), q(1.02, 2.36, 0)]); c.fill(); const v = cl((u - .7) / .3); if (v > 0) { c.filter = 'blur(26px)'; c.globalAlpha = v * .85; bahn(c, [q(-.2, 2.36, 0), q(e + .02, 2.36, 0), q(...r(e + .02, .2), 0), q(-1.02, .2, 0)]); c.fill(); } c.filter = 'none'; } });
    H.A(k, 'papa', [.6, 2.85], 240, { hell: .7, look: [[0, .5, .6], [.3, .5, .6], [.55, -.7, .4]], emo: 'neutral', arms: { L: [.2, .3, 'grip', 0, 'front', undefined, .6], R: [.62, .42, 'grip', 0, 'front', undefined, .2] }, noblink: true,
      front: (c, i) => { const h = i.aR.h; c.save(); c.translate(h[0] - 8, h[1] + 340 + kf([[0, 22], [.12, 22], [.5, 0]], k.t) + Math.sin(k.t * 3) * 2); c.rotate(-.06); P.draw(c, 'e5_stuhl', {}, k.t); c.restore(); shape(c, ell(h[0], h[1] - 2, 17, 22), '#8f97a3', { lw: 6, shW: 8 }); const l = i.aL.h; c.save(); c.translate(l[0], l[1] - 8); c.rotate(.12); P.draw(c, 'e5_anleitung', {}, k.t); c.restore(); shape(c, ell(l[0] + 26, l[1] + 6, 22, 15), '#8f97a3', { lw: 6, shW: 8 }); } });
    k.draw(c => { const hell = H.misch('#e9c79a', '#5663a6', cl(u * 1.6)), F = (x, z) => q(.915 - x * Math.cos(w * D), 2.37 - x * Math.sin(w * D), z); c.lineJoin = 'round';
      const G = (x, z) => q(.915 - x * Math.cos(w * D) + .045 * Math.sin(w * D), 2.37 - x * Math.sin(w * D) - .045 * Math.cos(w * D) + .045, z); // zweite Seite: Blatt 4,5 cm dick
      bahn(c, [F(.905, .01), G(.905, .01), G(.905, 2.07), F(.905, 2.07)]); c.fillStyle = H.misch('#ffe2b0', '#7f8cc8', u); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(40,24,80,.55)'; c.stroke();
      bahn(c, [F(0, .01), F(.905, .01), F(.905, 2.07), F(0, 2.07)]); c.fillStyle = hell; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(40,24,80,.55)'; c.stroke();
      for (const [z0, z1] of [[.18, .9], [1.05, 1.87]]) { bahn(c, [F(.14, z0), F(.765, z0), F(.765, z1), F(.14, z1)]); c.fillStyle = shade(hell, -.1); c.fill(); c.lineWidth = 3; c.strokeStyle = shade(hell, .16); c.stroke(); }
      const g = F(.82, 1.02); c.beginPath(); c.arc(g[0], g[1], 9, 0, 7); c.fillStyle = '#c79a3c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      if (u > .02) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,190,90,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(...F(.905, .01)); c.lineTo(...F(.905, 2.07)); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(...F(0, .005)); c.lineTo(...F(.905, .005)); c.stroke(); } });
  });
};
