// 05 regel: Kueche, Tag, DU ist neun. Kulisse kueche a, Fahrten b05_* (sets/fahrten/kueche_ep12b_regel.py).
// Seiten: Mama links (-.55, .4) mit leerer Schuessel, DU rechts (.95, .5), ab "stoesst" einen Schritt weiter rechts (1.37, .5). Lampe haengt bei (2.0, .5), Tisch dahinter, Tuer zum Flur und Kinderzimmer hinten rechts.
// Gedanken haben sonst kein Gewicht: Das Anstossen an der Lampe steht im Text. Die Lampe ist ein Pendel mit dem Pudding als Anschlag.
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, mix, gl } = H, { P, shape, line, ell, poly, rr, smooth, rnd, clamp, shade, INK, col } = X, HA = require('../../engine/haende.js'), D = Math.PI / 180;
  const KU = 'kueche_a', fa = n => ({ fahrt: 'kueche_b05_' + n }), MA = [-.55, .4], X0 = .95, X1 = 1.37, DY = .5, LA = [2.0, .5, 2.85], RIM = .87, RAD = .23, BAUCH = .625;

  // ---------- Requisiten ----------
  P.reg('b05_lampe', (c, o) => { // Ursprung = Aufhaengung an der Decke, 400 Einheiten = 1 m
    shape(c, rr(-26, -6, 52, 18, 7), '#fff3dc', { lw: 6, sh: false }); c.rotate(-o.w); line(c, [[0, 8], [0, 270]], 9, '#2f3550');
    shape(c, ell(0, 346, 34, 32), '#fff1c0', { lw: 7, sh: false });
    shape(c, g => { g.moveTo(-24, 266); g.lineTo(24, 266); g.lineTo(92, 342); g.quadraticCurveTo(0, 362, -92, 342); g.closePath(); }, '#f0604d', { lw: 10, shW: 20 }); shape(c, rr(-17, 250, 34, 20, 6), '#f0604d', { lw: 7, sh: false }); line(c, [[-34, 292], [-58, 322]], 7, 'rgba(255,255,255,.55)');
  });
  P.reg('b05_schuessel', (c, o) => { // leere Puddingschuessel, kipp 0..1: Oeffnung dreht sich zu uns
    const u = clamp(o.kipp || 0), R = 88, ry = R * mix(.16, .72, u), y = mix(-34, -8, u), t = mix(74, 66, u);
    shape(c, g => { g.moveTo(-R, y); g.bezierCurveTo(-R * .98, y + t * .85, -R * .5, y + t + 8, -R * .36, y + t + 8); g.lineTo(R * .36, y + t + 8); g.bezierCurveTo(R * .5, y + t + 8, R * .98, y + t * .85, R, y); g.closePath(); }, '#5fb0d8', { lw: 9, shW: 18 });
    shape(c, ell(0, y, R, ry), '#fff6e4', { lw: 9, sh: false }); c.save(); c.beginPath(); c.ellipse(0, y, R * .86, ry * .82, 0, 0, 7); c.fillStyle = col('#dfe9ee'); c.fill(); c.clip();
    c.fillStyle = col('#8a4a2c'); c.beginPath(); c.ellipse(0, y + ry * .5, R * .62, ry * .34, 0, 0, 7); c.fill(); c.lineCap = 'round'; c.strokeStyle = col('#8a4a2c'); for (const [a, b, w] of [[-.62, -.3, 9], [-.2, -.52, 7], [.3, -.4, 8], [.62, -.1, 7]]) { c.lineWidth = w; c.beginPath(); c.moveTo(a * R, y + ry * .45); c.quadraticCurveTo(a * R * 1.12, y, a * R * .9, y + ry * b); c.stroke(); }
    c.strokeStyle = col('#dfe9ee'); c.lineWidth = 6; for (const d of [-.25, .1]) { c.beginPath(); c.moveTo((d - .16) * R, y + ry * .66); c.quadraticCurveTo(d * R, y + ry * .4, (d + .2) * R, y + ry * .6); c.stroke(); } c.restore(); // ausgekratzt
  });
  HA.TRAGEN.b05_schuessel = { M: [176, 84, 150], wie: 'seite' };
  // brauner Rest um den Mund: haengt am Mund und dreht mit dem Kopf (Ursprung = Mundmitte)
  const rest = g => { g.fillStyle = col('#7a3f24'); for (const L of [[[-24, -9], [-44, -17], [-52, -2], [-45, 13], [-27, 11], [-31, 1]], [[22, -10], [38, -19], [49, -6], [41, 6], [47, 15], [29, 12], [30, 0]], [[-13, 17], [4, 14], [15, 18], [11, 29], [-4, 25], [-12, 28]]]) { g.beginPath(); L.forEach((p, i) => { const q = L[(i + 1) % L.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const z = L[L.length - 1]; g.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); g.closePath(); g.fill(); } g.fillStyle = col('#a5623f'); g.beginPath(); g.ellipse(-42, -5, 4, 6, .3, 0, 7); g.fill(); };

  // ---------- Pudding und Lampe: eine Uhr fuer das ganze Kapitel, Null = Wort "stoesst" ----------
  const uhr = k => k.t + k.shot.t0 - k.E.find(k.shot.ch, k.shot.ch.lines[3].t0 - .05, 'stößt', 1)[1];
  const pudX = T => mix(X0, X1, X.EASE.io(clamp((T + .32) / .74)));                                      // Schritt zur Seite: Pudding immer genau ueber dem Kopf
  const BAHN = (() => { const dt = 1 / 480, L = [], w2 = 9.81 / .8, wand = T => { const s = (pudX(T) + BAUCH + .006 * Math.sin(T * 6) - LA[0] + RAD) / RIM; return Math.asin(clamp(s, -1, .9)); }; let a = 0, v = 0; L.stoss = []; for (let i = 0, T = -1; T < 9; i++, T += dt) { v += (-w2 * Math.sin(a) - .7 * v) * dt; a += v * dt; const b = wand(T), vb = (b - wand(T - dt)) / dt; if (a < b) { a = b; if (v < vb) { if (vb - v > .35) L.stoss.push([T, vb - v]); v = vb + .62 * (vb - v > .12 ? vb - v : 0); } } L.push(a); } return L; })();
  const winkel = T => T < -1 ? 0 : BAHN[Math.min(BAHN.length - 1, Math.round((T + 1) * 480))];
  const lampe = k => { const a = k.p3(...LA), b = k.p3(LA[0], LA[1], LA[2] - RIM), q = Math.hypot(b.x - a.x, b.y - a.y) / (RIM * 400); k.draw(c => { c.translate(a.x, a.y); c.rotate(Math.atan2(a.x - b.x, b.y - a.y)); c.scale(q, q); P.draw(c, 'b05_lampe', { w: winkel(uhr(k)) + .008 * Math.sin(k.wt * 1.1) }, k.t); }); }; // Drehpunkt steht fest an der Decke
  // Leben hinten: Topf dampft auf dem Herd, draussen zieht eine Wolke, ein Falter flattert am Fenster vorbei
  P.reg('b05_wolke', c => { for (const [x, y, q] of [[-90, 0, 60], [0, -34, 84], [96, -4, 62], [10, 20, 70]]) shape(c, ell(x, y, q, q * .8), '#ffffff', { lw: 0, sh: false }); });
  P.reg('b05_falter', (c, o, t) => { const f = .25 + .75 * Math.abs(Math.sin(t * 15)); for (const d of [-1, 1]) { shape(c, ell(d * 17 * f, -9, 17 * f, 16), '#ffd23e', { lw: 4, sh: false }); shape(c, ell(d * 12 * f, 11, 11 * f, 11), '#ff9a3c', { lw: 4, sh: false }); } line(c, [[0, -14], [0, 16]], 6, INK); });
  const leben = k => { const T = uhr(k) + 7.6, g = { schatten: 0, free: true }; k.prop('b05_wolke', { welt: [-1.9 + T * .16, 6.6, 0], hoch: 2.35, s: 1.5, gross: 6, ...g }); k.prop('b05_falter', { welt: [-.75 + T * .13, 3.1, 0], hoch: 1.62 + .13 * Math.sin(T * 2.1) + .05 * Math.sin(T * 5.3), s: .9, gross: 6, ...g }); k.prop('pot', { welt: [-1.78, 2.05, .925], s: .62, ...g }); k.prop('steam', { welt: [-1.78, 2.05, .925], hoch: .2, s: .55, ...g }); };
  const stoesse = k => BAHN.stoss.forEach(([T, v], i) => { const t = T + k.t - uhr(k); if (t > 0 && t < k.d) k.sfx(i % 2 ? 'klack' : 'birnen_klirren', t, clamp(.12 + v * .16, .1, .5)); });
  const pudding = (k, a, o) => { const x = pudX(uhr(k)), p = k.p3(x, DY, 1.5), { hoch = .03, ...q } = o; return H.denk(k, { ...a, r: 0, head: [a.head[0], a.head[1] - a.r * 1.42 - hoch * a.ppm] }, { p: 'denkpudding', hoch: 0, hell: .32, dx: (p.x - a.head[0]) / a.ppm, ...q }); }; // die zwei Punkte zum Kopf liegen so ganz hinter dem Teller
  const du = (k, o = {}) => { const { sp, ...r } = o; return A(k, 'du9', [pudX(uhr(k)), DY], { blick: -110, tiefe: -.4, emo: 'happy', arms: 'behind', sp: { mundteil: rest, ...sp }, ...r }); };
  const mama = (k, o = {}) => { const { kipp = .15, ...r } = o; return A(k, 'mama', MA, { blick: -28, emo: 'deadpan', hold: { B: { p: 'b05_schuessel', y: -30, kipp: H.wert(k, kipp) } }, ...r }); };

  // Z1  DU nah: wischt sich mit dem Aermel ueber den Mund (bleibt braun), Haende schnell hinter den Ruecken, viel zu unschuldig. Kleiner Pudding ueber dem Kopf
  S(1, KU, fa('du'), k => { k.weg([0, .55, 'lin']); k.hand(3); k.schaerfe(3.4, 4); k.sfx('stoff', .12, .5); k.sfx('r_wohnung', 0, .25, { dauer: 14.9 });
    leben(k); lampe(k); const a = du(k, { arms: [[0, 'mouth'], [.74, 'behind']], greif: { R: { welt: [[0, .72, .28, .84], [.17, .97, .28, .87], [.36, .72, .28, .84], [.56, .97, .28, .87]], k: [[0, 1], [.6, 1], [.8, 0]] } }, emo: [[0, 'worried'], [.68, 'happy']], look: [[0, -.7, .1], [.4, -.5, 0], [1.0, -.7, -.05]], tilt: [[.5, 0], [1.1, 7]] }); pudding(k, a, { breit: .62, hoch: .06 }); });
  // Z2  Mama halbnah: kippt die leere Schuessel zu uns, streng
  S(2, KU, fa('mama'), k => { k.weg([0, .8, 'lin']); k.hand(3); k.schaerfe(3, 4); const p = k.w('Pudding'); k.sfx('stoff', p - .25, .35);
    leben(k); mama(k, { kipp: [[p - .3, .1], [p + .15, 1]], emo: [[0, 'annoyed'], [p + .9, 'deadpan']], lean: [[0, -1], [p + .2, 5]], tilt: [[p, 0], [p + .7, -4]], look: [[0, .5, .15], [p + .1, .6, .25]] }); });
  // Z3  DU nah: Schultern hoch, und der Pudding waechst mit der Luege
  S(3, KU, fa('du'), k => { k.weg([.5, 1, 'lin']); k.hand(3); k.schaerfe(3.4, 4); const w = k.w('Ahnung'); k.sfx('boing', w, .3);
    leben(k); lampe(k); const a = du(k, { arms: [[0, 'behind'], [.12, 'shrug']], emo: 'touched', look: [[0, -.7, 0], [w, -.5, .05]], tilt: [[0, 3], [w, -6]] }); pudding(k, a, { breit: [[w - .1, .62], [w + .45, .84, 'back']] }); });
  // Z4a Totale: der Pudding geht auf zwei Meter auf, Mama guckt langsam an DU vorbei nach oben
  S(4, KU, fa('tot'), k => { k.weg([0, 1, 'lin']); k.hand(3); const z = k.w('zwei'), g = k.w('Pudding'); k.sfx('leuchten', z - .15, .6); k.sfx('boing', z - .1, .4); k.sfx('wusch_sanft', g, .4);
    leben(k); lampe(k); mama(k, { emo: [[0, 'deadpan'], [z - .2, 'curious']], look: [[.1, .6, .2], [z + .6, .8, -1]], pitch: [[.3, 0], [z + .5, -1]] });
    const a = du(k, { arms: [[0, 'shrug'], [.55, 'behind']], emo: 'happy', look: [[0, -.7, -.05], [z + .5, -.5, 0], [z + 1, -.8, 0]], tilt: [[0, -4], [1, 2]] }); pudding(k, a, { breit: [[g - .1, .84], [g + .5, 1.25], [z - .1, 1.32], [z + .42, 2, 'back']], hell: .38 }); });
  // Z4b Lampe von unten: DU weicht einen Schritt zur Seite, der Pudding faehrt mit und stoesst an die Lampe
  S([4, 'Er'], KU, { ...fa('lampe'), off: -.3 }, k => { k.weg([0, 1, 'lin']); k.hand(3); stoesse(k); const T = uhr(k), s = k.t - T; k.sfx('schritte_flur', s - .3, .3);
    leben(k); lampe(k); const a = du(k, { welt: [[s - .32, X0, DY], [s + .42, X1, DY]], legs: [[0, 'stand'], [s - .34, 'walk'], [s + .42, 'stand']], emo: [[0, 'happy'], [s + .02, 'worried']], look: [[0, -.7, 0], [s + .35, .2, .1], [s + .9, -.7, .05]] }); pudding(k, a, { breit: 2, hell: .38 }); });
  // Z5  Mama nah, ganz ruhig, sieht nach oben
  S(5, KU, fa('mama'), k => { k.weg([.45, 1, 'lin']); k.cam([[0, 900, 450, 1.13], [k.d, 890, 440, 1.2]]); k.hand(2.5); k.schaerfe(3, 4); stoesse(k); const w = k.w('Löffel');
    leben(k); mama(k, { kipp: .1, emo: 'determined', noblink: true, look: [[0, .7, -1], [w + .5, .75, -.95]], pitch: -.9, tilt: [[0, -9], [w, -5]] }); });
  // Z6a Plopp: der Loeffel kommt dazu. DU guckt weiter brav geradeaus
  S(6, KU, fa('loeffel'), k => { k.weg([0, 1, 'lin']); k.hand(3); stoesse(k); const w = k.w('kommt'); k.sfx('plopp', w, .9);
    leben(k); lampe(k); const a = du(k, { emo: [[0, 'worried'], [w - .2, 'happy'], [w + .75, 'worried']], look: [[0, -.7, 0], [w + .2, 0, .05], [w + .8, -.6, .1]], tilt: [[0, 0], [w + .1, 5]] }); const d = pudding(k, a, { breit: 2, hell: .38 }); loeffel(k, d, w); });
  const loeffel = (k, d, w) => { const u = k.t < w ? 0 : 1 + .28 * Math.exp(-7 * (k.t - w)) * Math.cos(22 * (k.t - w)) - Math.exp(-26 * (k.t - w)); if (u < .02) return; k.draw(c => { const m = d.w; c.translate(d.x - m * .25, d.y + d.h * .27); c.rotate(-.42); c.scale(m / 1000 * .62 * u, m / 1000 * .62 * u); P.draw(c, 'denkloeffel', {}, k.t); }); };
  // Z6b Das Gedankenbild ganz gross: unter dem Bett liegt der Loeffel
  S([6, 'Er'], KU, { ...fa('loeffel'), blur: 6, off: -.12 }, k => { k.weg([.9, 1, 'lin']); k.sfx('wusch_sanft', 0, .5); const u = gl(k.t, 0, .22), z = mix(1, 1.13, gl(k.t, .1, 1.4)), l = k.w('unter');
    k.draw(c => { c.translate(960, 500); c.scale(mix(.52, .94, u), mix(.52, .94, u)); H.schein(c, 0, 0, 1300, '255,246,214', .5);
      const W = [], n = 18; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; W.push([Math.cos(a) * 800, Math.sin(a) * 372, 150 * (1 + .1 * Math.sin(i * 2.4))]); } for (const [x, y, r] of W) shape(c, ell(x, y, r), '#ffffff', { lw: 14, sh: false }); c.beginPath(); c.ellipse(0, 0, 800, 372, 0, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); for (const [x, y, r] of W) { c.beginPath(); c.arc(x, y, r - 6, 0, 7); c.fill(); }
      c.beginPath(); c.ellipse(0, 0, 790, 400, 0, 0, 7); c.clip(); c.scale(z, z); c.translate(0, mix(0, -26, gl(k.t, .1, 1.4))); bett(c, k, l); }); });
  const bett = (c, k, l) => {
    c.fillStyle = col('#ffe2ad'); c.fillRect(-1000, -600, 2000, 780); c.fillStyle = col('#d99a5c'); c.fillRect(-1000, 180, 2000, 500); for (const y of [232, 300, 384]) line(c, [[-1000, y], [1000, y]], 5, '#b9783f');
    c.fillStyle = col('#4a3550'); c.beginPath(); c.moveTo(-560, 60); c.lineTo(560, 60); c.lineTo(600, 262); c.lineTo(-600, 262); c.closePath(); c.fill();
    for (const x of [-560, 560]) shape(c, rr(x - 32, 40, 64, 246, 12), '#c98748', { lw: 14, shW: 16 }); shape(c, rr(-640, -330, 74, 470, 26), '#c98748', { lw: 15, shW: 20 }); shape(c, rr(566, -170, 74, 310, 26), '#c98748', { lw: 15, shW: 20 });
    shape(c, rr(-570, -150, 1140, 120, 30), '#fff6e4', { lw: 15, shW: 24 }); shape(c, smooth([[-540, -150], [-520, -235], [-400, -262], [-270, -240], [-250, -160], [-390, -138]]), '#ffffff', { lw: 14, shW: 26 });
    shape(c, g => { g.moveTo(-210, -176); g.bezierCurveTo(-60, -250, 380, -240, 566, -170); g.lineTo(566, 30); g.quadraticCurveTo(480, 58, 390, 26); g.quadraticCurveTo(290, 60, 180, 28); g.quadraticCurveTo(60, 64, -40, 26); g.quadraticCurveTo(-130, 52, -216, 20); g.closePath(); }, '#3d97b8', { lw: 15, shW: 46 }); for (const [x, y] of [[-90, -130], [70, -70], [240, -150], [400, -60], [500, -140], [-60, -20], [250, -20]]) shape(c, ell(x, y, 26), '#ffd23e', { lw: 0, sh: false });
    shape(c, rr(-590, -30, 1180, 84, 16), '#d99a56', { lw: 15, shW: 20 }); line(c, [[-560, 4], [540, 4]], 7, '#b9783f');
    shape(c, smooth([[330, 262], [318, 196], [352, 158], [400, 160], [402, 200], [440, 214], [470, 240], [440, 266]]), '#e8453c', { lw: 11, shW: 14 }); line(c, [[338, 182], [400, 184]], 10, '#ffffff'); // Socke
    for (const [x, y, r] of [[-430, 238, 30], [-392, 246, 20], [-468, 248, 18]]) { c.beginPath(); c.arc(x + 4 * Math.sin(k.t * 2), y, r, 0, 7); c.fillStyle = col('#a99ab0'); c.fill(); } // Staubmaus
    H.schein(c, -20, 215, 330, '255,240,190', .55 * gl(k.t, l - .1, l + .3)); c.fillStyle = 'rgba(14,8,24,.35)'; c.beginPath(); c.ellipse(-20, 262, 320, 16, 0, 0, 7); c.fill(); c.save(); c.translate(-20, 268); c.rotate(-.05); c.scale(.62, .62); P.draw(c, 'denkloeffel', {}, k.t); c.restore();
    const g = (k.t - l) * 2.2; if (g > .06 && g < .94) { c.save(); c.translate(-190, 170); c.rotate(g * .8); const s = 34 * Math.sin(g * Math.PI); shape(c, poly([[0, -s * 1.6], [s * .3, -s * .3], [s * 1.6, 0], [s * .3, s * .3], [0, s * 1.6], [-s * .3, s * .3], [-s * 1.6, 0], [-s * .3, -s * .3]]), '#ffffff', { lw: 5, sh: false }); c.restore(); } };
  // Z6c Mama geht in die Knie und sieht an DU vorbei Richtung Flur und Kinderzimmer, dann trocken zu DU. DU merkt etwas, sieht aber nicht nach oben
  S([6, 'Bett'], KU, { ...fa('schluss'), off: .02 }, k => { k.weg([0, .85, 'lin']); k.hand(3); stoesse(k); k.sfx('stoff', .05, .5); k.sfx('schlucken', .95, .5);
    leben(k); lampe(k); mama(k, { kipp: .1, legs: [[0, 'stand'], [.06, 'kneel']], lean: [[0, 4], [.4, 7]], emo: [[0, 'curious'], [.6, 'deadpan']], noblink: true, look: [[0, .7, 0], [.15, 1, -.1], [.52, 1, -.05], [.7, .6, .1]], blick: [[0, -22], [.32, -4], [.52, -4], [.8, -24]] });
    const a = du(k, { emo: [[0, 'happy'], [.8, 'worried']], noblink: true, look: [[.45, -.7, 0], [.8, .75, .05]], tilt: [[.4, 3], [1, -3]] }); const d = pudding(k, a, { breit: 2, hell: .38 }); loeffel(k, d, -5); });
};
