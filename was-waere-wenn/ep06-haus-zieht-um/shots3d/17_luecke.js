// Folge 6, Kapitel 17 "luecke": Donnerstag, 22:40. Frau Beckers Waesche haengt in der Luecke, Papas fuenf Postkarten erklaeren alles.
// Rechts/links: DU sitzt auf der Matte und schaut nach rechts zur Laterne, Frau Becker steht rechts hinten an der Leine.
module.exports = (S, T) => {
  const { P, INK, clamp, col, line, shape, rr, ell } = T, H = require('./_h')(S, T), { Z, A, gang, tx } = H;
  const mix = (a, b, u) => a + (b - a) * u, io = u => { u = clamp(u); return u * u * (3 - 2 * u); };

  // ---------- Papas Karte: Bild wie e6_postkarte, darunter ein weisser Rand mit "5:30", eingekringelt ----------
  P.reg('lu_karte', (c, o) => { // Ursprung Mitte; art, kreis: 0..1
    shape(c, rr(-112, -100, 224, 200, 7), '#fffdf6', { lw: 7, shW: 12 });
    c.save(); c.translate(0, -27); c.save(); c.beginPath(); c.rect(-101, -65, 202, 130); c.clip(); P.draw(c, 'e6_postkarte', { art: o.art }, 0); c.restore(); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-101, -65, 202, 130); c.restore();
    c.save(); c.translate(0, 69); c.rotate(-.04); tx(c, '5:30', 0, 1, 42, '#2c4a7a'); c.restore();
    const u = clamp(o.kreis || 0); if (u > 0) { const p = []; for (let i = 0; i <= 44 * u; i++) { const a = -2.2 + i / 44 * 7.1, r = 1 + i * .0022; p.push([Math.cos(a) * 60 * r, 69 + Math.sin(a) * 25 * r]); } if (p.length > 1) line(c, p, 6, '#e2263c'); } });
  P.reg('lu_klammer', c => { for (const d of [-1, 1]) { const w = [[d * 5, -30], [d * 4, 2], [d * 15, 44]]; line(c, w, 20); line(c, w, 11, '#d9a05c'); } line(c, [[-11, 2], [11, 2]], 9); line(c, [[-9, 2], [9, 2]], 4, '#c3c9d6'); }); // Holzklammer, zwei Schenkel; Maul oben
  P.reg('lu_kasten', (c, o) => { for (const [x, r, f] of [[-52, -.5, '#fffdf6'], [28, .5, '#fffdf6'], [58, .9, '#d8ecff'], [-20, .1, '#ffe9a8']]) { c.save(); c.translate(x, -196); c.rotate(r); P.draw(c, 'e6_brief', { f }, 0); c.restore(); } if (o.zettel) { c.save(); c.translate(4, -224); c.rotate(-.1); P.draw(c, 'e6_strafzettel', {}, 0); c.restore(); } P.draw(c, 'e6_briefkasten', { pfosten: 0, voll: 0 }, 0); });
  P.reg('lu_haus', c => { shape(c, rr(-60, -84, 120, 84, 3), '#ffcf78', { lw: 8, shW: 14 }); shape(c, T.poly([[-76, -80], [0, -142], [76, -80]]), '#cf5638', { lw: 8, shW: 10 }); shape(c, rr(-40, -52, 30, 52, 3), '#d9482f', { lw: 6, sh: false }); shape(c, rr(12, -58, 34, 30, 3), '#bfe6f5', { lw: 6, sh: false }); });
  P.reg('lu_lenkrad', (c, o) => { c.save(); c.scale(1, .62); c.rotate(o.w || 0); for (const [b, f] of [[34, INK], [20, '#4a5070']]) { c.beginPath(); c.arc(0, 0, 74, 0, 7); c.lineWidth = b; c.strokeStyle = col(f); c.stroke(); for (const a of [.5, 2.6, 4.7]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 70, Math.sin(a) * 70); c.lineWidth = b * .8; c.stroke(); } } c.restore(); });

  // ---------- DU ----------
  const SITZ = [0, -.62, .02], LIES = { L: [-.06, .5, 'grip', 0, 'front', undefined, .72], R: [-.06, .5, 'grip', 0, 'front', undefined, .72] };
  const du = (k, blick, o = {}) => A(k, 'du13o', SITZ, blick, { legs: 'sitfloor', arms: 'lap', ...o });
  // Kamera w_nah sieht auf der gebauten Matte nur den Oberkoerper. Fuer ganze Figuren sitzt DU weiter hinten, Matte und Schuhe wandern als Requisiten mit
  const Q = [-.62, .32], RE = [.8, .6], neben = (m, v = 0) => [Q[0] + RE[0] * m + .6 * v, Q[1] + RE[1] * m - .8 * v, 0];
  const lager = (k, blick, o = {}, ski = {}) => { k.prop('e6_matte', { welt: neben(0, .05), s: 1.15 }); k.prop('e6_kuchen', { welt: neben(-.62), serviette: 1, s: .8 }); k.prop('e6_turnschuhe', { welt: neben(.68), vorn: 1, s: .9 }); if (ski) k.prop('e6_skischuhe', { welt: neben(1.12), vorn: 1, s: .9, ...ski }); return A(k, 'du13o', [...neben(0), .02], blick, { legs: 'sitfloor', arms: 'lap', ...o }); };
  const links = (k, o = {}) => A(k, 'du13o', H.vor(k, 2.3, -.72, .5), -28, { legs: 'sitfloor', arms: LIES, pitch: .3, look: [.6, .2], welt: [...H.vor(k, 2.3, -.66, .5), 0], schatten: 0, ...o });
  const schuhe = (k, o = {}) => { k.prop('e6_turnschuhe', { welt: [.62, -.66, 0], vorn: 1, s: .9 }); if (o.ski !== 0) k.prop('e6_skischuhe', { welt: [1.05, -.7, 0], vorn: 1, s: .9, ...o.ski }); };
  const kuchen = k => k.prop('e6_kuchen', { welt: [-.62, -.75, 0], serviette: 1, s: .8 });
  const becker = (k, blick, o = {}) => A(k, 'becker', [1.55, 1.25], blick, { ...o });
  const hud = (k, fn) => k.screen(c => { const a = T.Look.strich; T.Look.strich = 1; fn(c); T.Look.strich = a; });
  const dunkel = (k, f) => k.screen(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); });
  // Karte n faellt auf den Stapel, die alten bleiben schraeg darunter liegen
  const stapel = (k, n, neu = 1) => hud(k, c => { const L = [[-7, 0], [5, 26], [-4, -14], [6, 10], [-2, 0]]; for (let i = 0; i <= n; i++) { const u = i === n && neu ? io(k.t / .22) : 1; c.save(); c.translate(1370 + L[i][1] + (1 - u) * 420, 540 + (1 - u) * -260); c.rotate((L[i][0] + (1 - u) * 24) * Math.PI / 180); c.scale(4, 4); P.draw(c, 'lu_karte', { art: i }, 0); c.restore(); } });

  // 1 Regelbild ohne Haus. DU kommt von rechts und bleibt stehen
  Z(1, 'linde_w_tot', k => {
    becker(k, 180, { arms: [[0, { L: [.3, -.75, 'grip', 0, 'front'], R: [.3, -.75, 'grip', 0, 'front'] }], [2.2, 'down']], dreh: 150 });
    gang(k, 'du13s', [5.4, -3.6, .14], [2.3, -3.6, .14], 0, 2.7, { hold: { L: { p: 'e6_kuchen', serviette: 1, s: .7, y: -10, under: false } }, arms: H.HALTEN('L', .3), freq: 1.7 });
    k.sfx('flap', .4, .3); k.sfx('flap', 2.2, .2);
  }, { mood: 'ruhig' });
  // 2 Frau Becker, als waere ein Nachbar im Urlaub
  Z(2, 'linde_w_becker', k => { becker(k, -132, { arms: { L: [.08, .42, 'grip', 0, 'front', undefined, .6], R: [.08, .42, 'grip', 0, 'front', undefined, .6] }, hold: { L: { p: 'e6_waeschestueck', art: 'socke', f: '#ff8a5a', s: .7, under: false } }, emo: 'neutral', look: [-.3, .1] }); });
  // 3 DU vor der Matte
  const steht = (k, o = {}) => A(k, 'du13s', [-.62, .05, 0], -78, { arms: H.HALTEN('L', .35), hold: { L: { p: 'e6_kuchen', serviette: 1, s: .75, y: -10, under: false } }, ...o });
  Z(3, 'linde_w_becker', k => { becker(k, 190, { emo: 'neutral' }); steht(k, { emo: 'deadpan', look: [.3, .1], noblink: true }); }, { weg: .5, cam: [820, 520, 1.12] });
  // 4 Hilfsbereit
  Z(4, 'linde_w_becker', k => { const b = becker(k, -128, { arms: [[0, 'hips'], [.35, 'hips'], [.8, { L: [.18, .93, 'relax'], R: [.5, .3, 'palm', 0, 'front', undefined, .6] }]], emo: [[0, 'neutral'], [.5, 'smile']], tilt: [[0, 0], [.4, 0], [.9, 6]], noblink: true }); k.prop('lu_klammer', { at: [b.head[0] + .5 * b.r, b.head[1] + .62 * b.r, b.ppm], rot: -62, s: 1.25 });
  }, { cam: [1040, 500, 1.18], weg: [.4, .9, 'lin'] });
  // 5 DU
  Z(5, 'linde_w_nah', k => { A(k, 'du13s', [-1.05, .95, 0], -45, { arms: H.HALTEN('L', .35), hold: { L: { p: 'e6_kuchen', serviette: 1, s: .75, y: -10, under: false } }, emo: 'neutral', look: [.35, 0] }); }, { weg: [.4, .8, 'lin'] });
  Z([5, 'Falls'], 'linde_w_becker', k => { becker(k, 190, { emo: 'neutral' }); steht(k, { emo: [[0, 'neutral'], [.35, 'deadpan']], look: [[0, .4, 0], [.35, .4, 0], [.5, -.3, .5]], noblink: true }); }, { weg: .5, cam: [800, 480, 1.2] });
  // 6 Setzt sich, Skischuhe neben die Turnschuhe
  Z(6, 'linde_w_nah', k => { const b = k.w('neben') - .1; lager(k, -40, { legs: [[0, 'crouch'], [.25, 'sitfloor']], crouch: [[0, .6], [.4, 0]], look: [[0, .2, .2], [b - .3, .2, .2], [b, .8, .8]], kopf: [[0, 0], [b - .3, 0], [b, 18]] }, {}); k.sfx('thud', .4, .3); }, { weg: [0, .8, 'lin'] });
  // Briefkasten, Strafzettel
  Z([6, 'Im'], 'linde_w_nah', k => { const z = k.w('Strafzettel') - .15, u = [.18, .8, 'relax'], greif = k.t >= z; const G = [.92, -.06, 'grip', 0, 'front', undefined, .35], V = [.74, -.14, 'grip', 0, 'front', undefined, .5], K = H.vor(k, 2.4, .36, .3);
    k.prop('lu_kasten', { welt: [...K, 0], zettel: !greif, hoch: .12, s: .95, schatten: 0 });
    A(k, 'du13o', [...H.vor(k, 2.2, -.45, .3), 0], -34, { legs: 'sitfloor', schatten: 0, look: [[0, .7, .3], [z + .3, .7, .3], [z + .7, .6, -.1]], emo: [[0, 'neutral'], [z + 1, 'deadpan']], arms: [[0, 'lap'], [z - .65, { L: u, R: G }], [z + .55, { L: u, R: V }]], ...(greif ? { hold: { R: { p: 'e6_strafzettel', y: -96, rot: 4, s: 1.45, under: true } } } : {}) }); k.sfx('paper', z, .4); }, { cam: [860, 470, 1.15] });
  Z([6, 'fünf'], 'linde_w_nah', k => { links(k); hud(k, c => { for (let i = 0; i < 5; i++) { const u = io((k.t - .05 - i * .09) / .3); c.save(); c.translate(1300, 1230); c.rotate(((i - 2) * 19 * u - (1 - u) * 30) * Math.PI / 180); c.translate(0, -560 * mix(.75, 1, u)); c.scale(2.2, 2.2); P.draw(c, 'lu_karte', { art: i }, 0); c.restore(); } }); k.sfx('paper', .05, .4); }, { weg: [.35, .65, 'lin'], cam: [835, 470, 1.15] });

  // 7 Montag: Kreisverkehr
  Z(7, 'linde_w_nah', k => { links(k); stapel(k, 0); }, { weg: .5, cam: [835, 470, 1.15], mood: 'neugierig' });
  Z([7, 'Ein'], 'kreisel_o_tot', k => { // blinkt, faehrt aber nicht
    if (k.t % .62 < .34) for (const [x, y] of [[1250, 866]]) { k.fx('glow', { x, y, r: 90, rgb: [255, 170, 40], a: .8 }); k.draw(c => { c.fillStyle = '#ffd23e'; c.beginPath(); c.ellipse(x, y, 17, 11, 0, 0, 7); c.fill(); }); } k.sfx('engine', 0, .3); });
  Z([7, 'Seit'], 'kreisel_o_nah', k => { const w = Math.sin(k.t * 1.3) * 1.5; k.prop('lu_lenkrad', { welt: [2.86, .42, 2.05], w, schatten: 0, s: .95 }); H.sitzt(k, 'papaf', 'fahrerhaus', -110, { arms: H.LENKER, emo: 'tired', look: [[0, -.6, 0], [1.2, .6, 0], [2.3, -.6, .1]] });
    k.screen(c => { const u = io((k.t - .5) / (k.d - .6)), m = (a, b) => Math.round(mix(a, b, u)); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${m(255, 165)},${m(240, 165)},${m(235, 225)})`; c.fillRect(0, 0, 1920, 1080); }); k.sfx('engine', 0, .3); });
  Z([7, '=Ich'], 'kreisel_o_nah', k => { H.sitzt(k, 'papaf', 'fahrerhaus', -95, { arms: 'lap', emo: 'sleep', tilt: 14, talk: .1, noblink: true }); k.prop('lu_lenkrad', { welt: [2.86, .42, 2.05], w: .3, schatten: 0, s: .95 }); dunkel(k, 'rgb(165,165,225)'); k.sfx('snore', .5, .4); }, { weg: .5, cam: [1130, 470, 1.15] });

  // 8 Karte fuer Karte
  const blatt = (at, n, b, o = {}, q = {}) => Z(at, 'linde_w_nah', k => { links(k, o); stapel(k, n); k.sfx('paper', 0, .4); }, { cam: [835, 470, 1.15], ...q });
  blatt(8, 1, -30, {}, { weg: [0, .5, 'lin'] });
  blatt([8, 'eine'], 2, -30, { emo: 'neutral' }, { weg: [.5, .8, 'lin'] });
  blatt([8, '=ein'], 3, -30, { }, { weg: [.8, 1, 'lin'] });
  blatt([8, 'vierzig'], 4, -30, { }, { weg: 1 });
  Z([8, 'Und'], 'linde_w_nah', k => { const t0 = .35; du(k, -30, { arms: LIES, look: [.3, .6] }); dunkel(k, 'rgb(120,120,165)');
    hud(k, c => { [[420, 285, -3], [960, 265, 2], [1500, 290, -2], [690, 800, 3], [1230, 800, -3]].forEach(([x, y, r], i) => { const z = 1 + .05 * Math.max(0, 1 - Math.abs(k.t - t0 - i * .34 - .12) / .2); c.save(); c.translate(x, y); c.rotate(r * Math.PI / 180); c.scale(2.42 * z, 2.42 * z); P.draw(c, 'lu_karte', { art: i, kreis: (k.t - t0 - i * .34) / .28 }, 0); c.restore(); }); });
    k.sfx('tick', t0, .4); }, { weg: .5 });
  // 9 hoert auf zu blaettern
  Z(9, 'linde_w_nah', k => { lager(k, -48, { arms: LIES, hold: { L: { p: 'lu_karte', art: 0, kreis: 1, s: .5, under: false } }, emo: 'neutral', pitch: [[0, .5], [.7, .5], [1.2, 0]], look: [[0, 0, .8], [.75, 0, .8], [1.05, .3, -.1]], noblink: true }); }, { mood: 'spannung', weg: .5, cam: [960, 580, 1.15] });
  // 10 5:30 / 6:00
  Z(10, 'linde_w_nah', k => { du(k, -45, { welt: [...H.vor(k, 2.35, 0, .5), 0], schatten: 0, arms: 'lap', emo: 'neutral', look: [[0, -.7, -.3], [k.w('sechs') - .1, -.7, -.3], [k.w('sechs') + .15, .7, -.3]], noblink: true }); const b = k.w('sechs'); k.text('5:30', { at: [370, 300], size: 230, t0: .02, t1: 9, color: '#ffe28a', style: 'pop' }); k.text('6:00', { at: [1550, 300], size: 230, t0: b, t1: 9, color: '#ffe28a', style: 'pop' }); hud(k, c => { const zeig = (n, x, t0, z) => { const u = clamp((k.t - t0) / .2); if (!u) return; c.save(); c.translate(x, 560); c.scale(z * (.7 + .3 * u), z * (.7 + .3 * u)); P.draw(c, n, {}, 0); c.restore(); }; zeig('e6_holzlaster', 370, .08, 2.1); zeig('lu_haus', 1550, b + .06, 1.35); });
    k.sfx('tick', .05, .4); k.sfx('tock', b, .4); }, { weg: [.4, .6, 'lin'], cam: [960, 470, 1.15] });

  // 11 Rueckblick Dienstag
  const matti = (k, o = {}) => A(k, 'matti', 'mattifenster', -112, { ...H.KNAPP, lean: -7, look: [-.35, 1], pitch: .9, ...o });
  Z(11, 'kreisel_t_tot', k => { k.prop('e6_auto', { welt: [[0, -7.4, -6.5], [k.d, -2.9, -6.5, 'lin']], fahrer: 'fahrer1', v: 2 }); matti(k); });
  Z([11, 'Er'], 'kreisel_t_mfen', k => { matti(k, { pitch: [[0, .5], [.5, .9]], look: [[0, 0, .5], [.35, -.25, 1]] }); }, { scharf: [3.2, 9], cam: [900, 560, 1.18] });
  // Die Spur soll sichtbar eine Handbreit vor der Wand anfangen: Der gebaute Erdwulst stoesst an die Mauer, deshalb liegt Gras aus demselben Bild darueber (Bildpunkte im Ausschnitt cam 1.2)
  Z([11, 'Er', 2], 'kreisel_t_spur', k => { const Y = 512, Y2 = 602, u = io((k.t - .55) / .3), z = 1.85;
    if (k.q3 && k.q3.bild) k.screen(c => { for (const [x, b, q] of [[1096, 330, 600], [172, 268, 560]]) { c.drawImage(k.q3.bild, (q - 960) / 1.2 + 1120, (Y + 2 - 540) / 1.2 + 560, b / 1.2, (Y2 - Y) / 1.2, x, Y + 1, b, Y2 - Y); c.lineCap = 'round'; for (const [w, f, d] of [[22, '#7d4a30', 0], [9, '#a86a45', -5]]) { c.beginPath(); c.moveTo(x + 22, Y2 + d); c.quadraticCurveTo(x + b / 2, Y2 + 9 + d, x + b - 8, Y2 + d); c.lineWidth = w; c.strokeStyle = f; c.stroke(); } } });
    if (u > 0) k.screen(c => { const a = T.Look.strich; T.Look.strich = 1; c.save(); c.translate(1508 + (1 - u) * 420, 582 + (1 - u) * 260); c.scale(-z, z); line(c, [[-14, 40], [-150, 330]], 64); line(c, [[-14, 48], [-150, 330]], 49, '#58b368'); P.draw(c, 'e6_fingerspalt', { haut: H.C.matti.skin }, 0); c.restore(); T.Look.strich = a; }); }, { cam: [1120, 560, 1.2] });

  // 12 Detail von oben: zwei Karten auf der Matte, Mattis Mass dazwischen
  Z(12, 'linde_w_matte', k => { const u = io((k.t - .15) / .7); hud(k, c => { for (const [x, r, a] of [[395, -5, 0], [1545, 4, 1]]) { c.save(); c.translate(x, 560); c.rotate(r * Math.PI / 180); c.scale(3.3, 3.3); P.draw(c, 'lu_karte', { art: a, kreis: 1 }, 0); c.restore(); }
    c.save(); c.translate(1037, 640 + (1 - u) * 560); c.rotate(-Math.PI / 2); c.scale(4.8, 4.8); line(c, [[-14, 38], [-70, 14], [-190, -14]], 50); line(c, [[-22, 34], [-70, 14], [-190, -14]], 40, '#1f9d8f'); P.draw(c, 'e6_fingerspalt', { haut: H.C.du13.skin }, 0); c.restore(); }); }, { weg: [.2, .8, 'lin'] });
  // 13 Knapp
  Z(13, 'linde_w_nah', k => { du(k, -38, { ...H.KNAPP, look: [0, 0] }); }, { weg: .5, mood: 'gross' });
};
