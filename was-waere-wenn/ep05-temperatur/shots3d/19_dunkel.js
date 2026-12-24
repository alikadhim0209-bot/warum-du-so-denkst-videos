// Kapitel 19, dunkel: Stromausfall. Bis auf DUs Glut (66) ist alles dunkel. DU allein, Hoodie, ohne Jacke hinaus.
// Kueche: DU steht rechts vom Kuehlschrank (nur 6 von links), Thermometer im Glas auf der Theke, Faeustling trocknet an der Ofenstange, Schulschluessel an der Loeffelleiste, Winterjacke haengt ueber dem Stuhl (und bleibt dort).
const fs = require('fs'), path = require('path');
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, col, rnd, INK } = T, { Image, createCanvas } = require('@napi-rs/canvas');
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, weich01 = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const G = { wert: 66, zahl: true };

  // ---------- Requisiten ----------
  // Zettel wie e5_zettel, aber mit wachsender Zeichnung: u 0..1 Ei, 1..2 Pfeil, 2..3 Haus, 3..4 Uhr
  P.reg('e5c_dunkel_zettel', (c, o) => {
    const u = o.u === undefined ? 4 : o.u, blau = '#2c4a7a'; shape(c, poly([[-92, -64], [90, -70], [94, 62], [-88, 68]]), '#fffaf0', { lw: 6, shW: 12 });
    const zug = (L, a, w = 6) => { if (a <= 0) return; const l = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])); let r = cl(a) * l.reduce((x, y) => x + y, 0); c.beginPath(); c.moveTo(...L[0]); for (let i = 0; i < l.length && r > 0; i++) { const q = Math.min(1, r / l[i]); c.lineTo(mix(L[i][0], L[i + 1][0], q), mix(L[i][1], L[i + 1][1], q)); r -= l[i]; } c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col(blau); c.stroke(); };
    const rund = (x, y, a, b, oben = 0) => Array.from({ length: 25 }, (_, i) => { const w = -Math.PI / 2 + i / 24 * 6.2832, s = Math.sin(w); return [x + Math.cos(w) * a * (1 - oben * (s < 0 ? -s : 0)), y + s * b]; });
    zug(rund(-60, -4, 22, 31, .22), u); zug([[-28, 0], [10, -1]], (u - 1) * 1.8); zug([[-2, -12], [11, -1], [-1, 11]], (u - 1.55) * 2.2);
    zug([[26, 40], [26, -8], [52, -34], [78, -8], [78, 40], [26, 40]], u - 2); zug(rund(52, 8, 13, 13), (u - 3) * 1.8, 5); zug([[52, 0], [52, 8], [58, 11]], (u - 3.55) * 2.2, 4);
    if (o.magnet) { shape(c, ell(0, -60, 11), '#e8453c', { lw: 5, shW: 6 }); } });
  P.reg('e5c_dunkel_stift', c => { c.save(); c.rotate(.5); shape(c, poly([[0, 0], [-8, -20], [8, -20]]), '#f3d3a4', { lw: 4, sh: false }); shape(c, rr(-8, -112, 16, 93, 2), '#ffcf4a', { lw: 5, shW: 5 }); shape(c, rr(-8, -124, 16, 15, 4), '#e2557a', { lw: 5, sh: false }); shape(c, poly([[0, 1], [-3, -7], [3, -7]]), '#2c4a7a', { lw: 0, sh: false }); c.restore(); });
  // Winterjacke am Haken, Ursprung = Aufhaenger
  P.reg('e5c_dunkel_jacke', c => {
    line(c, [[-14, 34], [0, 0], [14, 34]], 7, '#ffcf4a'); for (const d of [-1, 1]) { shape(c, smooth([[d * 60, 52], [d * 104, 88], [d * 122, 210], [d * 116, 306], [d * 74, 308], [d * 70, 190]]), '#36447c', { lw: 7, shW: 12 }); line(c, [[d * 76, 290], [d * 116, 288]], 9, '#ffcf4a'); }
    shape(c, smooth([[-84, 62], [-40, 30], [40, 30], [84, 62], [88, 200], [92, 326], [0, 334], [-92, 326], [-88, 200]]), '#3f4f8c', { lw: 7, shW: 20 }); shape(c, smooth([[-50, 40], [-30, 18], [30, 18], [50, 40], [26, 84], [0, 96], [-26, 84]]), '#1f9d8f', { lw: 6, shW: 10 }); line(c, [[0, 92], [0, 326]], 7, '#ffcf4a'); for (const d of [-1, 1]) line(c, [[d * 34, 226], [d * 66, 216]], 6); });
  // Stadt hinter dem Kuechenfenster (verdeckt den Lieferwagen: Papa ist unterwegs). Ursprung = Boden; aus = Zeit je Haus, ab der es dunkel ist (null = alles dunkel)
  const AUS = [.2, .52, .36, .74, .9];
  P.reg('e5c_dunkel_stadt', (c, o, t) => {
    const g = c.createLinearGradient(0, -1900, 0, 0); g.addColorStop(0, '#1c2150'); g.addColorStop(1, '#343c7c'); c.fillStyle = g; c.fillRect(-1700, -1900, 3400, 1900);
    const haus = (x, b, h, dach, f, zeit, i) => { const an = o.an || (!o.dunkel && t < zeit); shape(c, poly([[x - b, 0], [x - b, -h], [x + b, -h], [x + b, 0]]), f, { lw: 0, sh: false }); shape(c, poly([[x - b - 26, -h + 14], [x, -h - dach], [x + b + 26, -h + 14]]), '#8c98cc', { lw: 0, sh: false }); shape(c, rr(x + b * .4, -h - dach * .9, 40, 90, 3), '#4b3350', { lw: 0, sh: false }); shape(c, rr(x + b * .4 - 5, -h - dach * .9 - 12, 50, 18, 8), '#a5b0de', { lw: 0, sh: false });
      for (const d of [-.5, .5]) for (const y of [.74, .36]) { const X = x + d * b * 1.05, Y = -h * y; if (an) { const r = c.createRadialGradient(X, Y, 10, X, Y, 105); r.addColorStop(0, 'rgba(255,190,90,.5)'); r.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = r; c.fillRect(X - 170, Y - 170, 340, 340); } shape(c, rr(X - 34, Y - 42, 68, 84, 3), '#737cb0', { lw: 0, sh: false }); shape(c, rr(X - 27, Y - 35, 54, 70, 2), an ? '#ffd672' : '#191c44', { lw: 0, sh: false }); line(c, [[X, Y - 35], [X, Y + 35]], 5, '#737cb0'); line(c, [[X - 27, Y], [X + 27, Y]], 5, '#737cb0'); } };
    for (const [x, b, h, d, f, z] of [[-1000, 190, 640, 210, '#3d3f78', AUS[4]], [-420, 170, 700, 190, '#454278', AUS[3]], [130, 180, 660, 200, '#3a4a7c', AUS[4]], [640, 170, 720, 190, '#4a4070', AUS[3]], [1120, 190, 650, 210, '#3d3f78', AUS[4]]]) haus(x, b, h + 190, d, f, z);
    for (const [x, b, h, d, f, z] of [[-720, 230, 620, 230, '#4d4a86', AUS[2]], [-120, 220, 640, 220, '#574a80', AUS[0]], [420, 235, 600, 230, '#45558a', AUS[1]], [960, 230, 640, 230, '#574a80', AUS[2]]]) haus(x, b, h, d, f, z);
    shape(c, smooth([[-1700, 40], [-1700, -300], [-900, -335], [-200, -300], [500, -340], [1200, -305], [1700, -330], [1700, 40]]), '#6d7bc4', { lw: 0, sh: false });
    for (let i = 0; i < 90; i++) { const z = .6 + rnd(i), x = ((rnd(i + 9) * 3400 - t * 900 * z) % 3400 + 3400) % 3400 - 1700, y = -((rnd(i + 31) * 1900 - t * 160 * z) % 1900 + 1900) % 1900; c.globalAlpha = .7; c.beginPath(); c.ellipse(x, y, 13 * z, 6 * z, .1, 0, 7); c.fillStyle = '#e8eeff'; c.fill(); } c.globalAlpha = 1; });

  // ---------- Bausteine ----------
  // Dunkel mit warmem Loch: faerbt nur die Kulisse (vor den Figuren aufrufen). p = Weltpunkt der Glut, r = Reichweite in m
  const dunkel = (k, p, r = 1.5, a = .62, o = {}) => { const q = p ? k.p3(...p) : null; k.draw(c => { c.globalCompositeOperation = 'multiply'; const f = v => `rgb(${v.map(Math.round).join(',')})`, nacht = [mix(255, 60, a), mix(255, 62, a), mix(255, 128, a)]; if (!q) { c.fillStyle = f(nacht); c.fillRect(0, 0, 1920, 1080); return; } const R = r * q.ppm, g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, f([mix(255, nacht[0], .3), mix(240, nacht[1], .3), mix(225, nacht[2], .3)])); g.addColorStop(1, f(nacht)); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, R * .95), fl = 1 + Math.sin(k.t * 2.1) * .03, w = (o.warm === undefined ? .34 : o.warm) * fl; h.addColorStop(0, `rgba(255,150,66,${w})`); h.addColorStop(.5, `rgba(255,140,60,${w * .42})`); h.addColorStop(1, 'rgba(255,130,50,0)'); c.fillStyle = h; c.fillRect(0, 0, 1920, 1080); }, true); };
  const stadt = (k, p, o = {}) => k.prop('e5c_dunkel_stadt', { welt: p, schatten: 0, gross: 6, weit: 6, unten: 1, weich: 1.6, ...o });
  const HAKEN = [3.36, .86, 1.66];
  const jacke = k => k.prop('e5c_dunkel_jacke', { welt: HAKEN, s: .9, schatten: 0, tiefe: -.3, gross: .5, unten: 1.4 });
  const du = (k, w, b, o) => H.A(k, 'du13', w, b, { ...G, emo: 'deadpan', ...o });
  const THERMO = { p: 'e5_thermo', s: .24, wert: 66, y: 10 }, KEY = { p: 'e5_schulschluessel', s: .75, lang: 60, y: 8 }, GREIF = [[.2, .2, 'grip', 0, 'front', undefined, .95], [.2, -.55, 'grip', 0, 'front', undefined, .95]];
  const TOAST = { p: 'e5_toast', s: 1.35, stufe: 1, y: 6 };
  const GLAS = [-2.0, 1.72, .93];
  // Dinge in der Kueche, bis DU sie nimmt
  const dinge = (k, { thermo = 1, faust = 1, schluessel = 1 } = {}) => {
    if (thermo) k.prop('e5_thermo', { welt: GLAS, hoch: .13, s: .24, wert: 66, rot: 8, schatten: 0, gross: .5, tiefe: .02 });
    k.prop('e5_glas', { welt: GLAS, s: 1.15, pegel: 0, schatten: .4 });
    if (faust) H.haengt(k, 'e5_faeustling', [-1.88, 1.9, .8], { s: 1, tiefe: -.15 });
    if (schluessel) H.haengt(k, 'e5_schulschluessel', [-1.89, 2.44, 1.06], { s: .75, lang: 255, tiefe: -.1 }); };
  const ZETTEL = { p: [-3.12, 1.76, 1.22], s: .95 }, FAUST = [1048, 628], EI = Array.from({ length: 25 }, (_, i) => { const w = -Math.PI / 2 + i / 24 * 6.2832, s = Math.sin(w); return [-60 + Math.cos(w) * 22 * (1 - .22 * (s < 0 ? -s : 0)), -4 + s * 31]; });
  const aufZug = (L, v) => { const l = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])); let q = cl(v) * l.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { if (q <= l[i]) return [mix(L[i][0], L[i + 1][0], q / l[i]), mix(L[i][1], L[i + 1][1], q / l[i])]; q -= l[i]; } return L[L.length - 1]; };
  const zettelAn = (k, u, magnet) => H.anWand(k, 'e5c_dunkel_zettel', ZETTEL.p, { u, magnet, s: ZETTEL.s });

  // 1 Kuechentisch: zwei leere Stuehle, die Jacke ueber dem dritten. DU nimmt ein Brot und geht nach links aus dem Bild.
  const BISS = { L: [.18, .93, 'relax'], R: [-.1, -.02, 'grip', 0, 'front', undefined, .62] };
  H.S(1, 'kueche.a2', k => {
    const g = k.w('Mama') + .55; k.mood('spannung'); k.sfx('rumble', .1, .12); k.schaerfe(3.4, 3); stadt(k, [-.1, 5.0], { an: 1 }); jacke(k);
    du(k, [[0, .32, 1.05], [g, .32, 1.05], [k.d + .35, -1.0, .75, 'an']], [[0, -14], [g, -14], [g + .55, -168]], { arms: H.HALTEN('R', .5), hold: { R: TOAST }, legs: [[0, 'stand'], [g + .1, 'walk']], look: [[0, .5, .1], [k.w('Mama') - .1, .5, .1], [k.w('Mama') + .1, .9, 0], [g, .9, 0], [g + .2, 0, 0]] });
  }, { weg: [0, .7, 'lin'], scharf: null });
  // 2 Vor dem Kuehlschrank: Papas Haken sind leer, das Laempchen leuchtet, es brummt
  const VOR = [-1.8, 1.4];
  H.S([1, 'und'], 'kueche.a9', k => {
    k.sfx('rumble', .1, .24); k.sfx('munch', .75, .3); brumm(k, 1); dinge(k);
    du(k, VOR, 214, { arms: [[0, H.HALTEN('R', .5)], [.45, BISS], [1.15, H.HALTEN('R', .42)]], hold: { R: TOAST }, look: [0, 0] });
  }, { weg: .5 });
  // 3 Klack. Gleiche Kamera, gleiches Bild, nur DU leuchtet noch
  H.S(2, 'kueche.n9', k => {
    k.mood('keine'); k.sfx('click', .1, .9); dunkel(k, [VOR[0] - .2, VOR[1], 1.15], 2.0, .8); dinge(k);
    du(k, VOR, 214, { arms: H.HALTEN('R', .42), hold: { R: TOAST }, noblink: true, look: [[0, 0, 0], [.55, 0, 0], [.65, .3, -.55], [1.2, .3, -.55], [1.3, 0, 0]] });
  }, { weg: .5 });
  // 4 Blick hinaus: Haus fuer Haus geht das Licht aus
  H.S(3, 'kueche.n6', k => { for (const t of [AUS[0], AUS[1], AUS[3]]) k.sfx('tick', t, .3); dunkel(k, null, 0, .5); stadt(k, [1.92, 5.0]); }, { weg: [.1, .3, 'lin'] });
  // 5 Die Stadt von oben, Welle bis zum letzten Fenster
  H.S([3, 'ist'], 'haus.n1', k => { const s = k.w('schwarz'); k.sfx('tick', s - .1, .25); k.sfx('bass_drop', s + .4, .3); lichter(k, s); H.schnee(k, { waagrecht: 1, n: 80, staerke: .7 }); }, { weg: 0 });
  // 6 DU und der Kuehlschrank sehen sich an
  H.S([3, 'Du'], 'kueche.n9', k => {
    dunkel(k, [-2.5, 1.0, 1.2], 1.7, .74); dinge(k);
    du(k, [-2.72, .72], 50, { kopf: -18, arms: H.HALTEN('R', .5), hold: { R: TOAST }, noblink: true, tilt: [[0, 0], [.7, 0], [1.0, 5]], look: [.1, -.1] });
  }, { weg: .5 });
  // 7 Am Fenster: "in der Schule steht auch einer"
  H.S([3, 'In'], 'kueche.n6', k => {
    const e = k.w('einer'); dunkel(k, [.4, 1.6, 1.3], 1.5, .72); stadt(k, [1.92, 5.0], { dunkel: 1 });
    du(k, [.7, 1.72], 106, { arms: 'down', hold: { R: TOAST }, kopf: [[0, 0], [e - .1, 0], [e + .35, 76]], emo: [[0, 'deadpan'], [e, 'worried']], look: [[0, .3, -.1], [e, .3, -.1], [e + .15, 0, 0]], noblink: true });
  }, { weg: [.4, .8, 'lin'] });

  // 8 Kein Netz: Handy hoch, Balken durchgestrichen
  H.S(4, 'kueche.n1', k => {
    const p = H.vorKamera(k, 2.3, -.34), m = k.w('Netz') + .02; dunkel(k, [p[0], p[1], 1.2], 1.9, .72); stadt(k, [1.3, 5.0], { dunkel: 1 }); jacke(k);
    du(k, p, -42, { arms: [[0, { R: [.18, .93, 'relax'], L: [.45, .3, 'grip', 0, 'front', undefined, .95] }], [m - .05, { R: [.18, .93, 'relax'], L: [.5, .24, 'grip', 0, 'front', undefined, 1] }]], hold: { L: { p: 'e5_handy', s: 1.45, y: -52, rot: 0 } }, look: [[0, .4, .5], [m, .5, .3]], noblink: true });
  }, { weg: .5, scharf: [2.4, 5] });
  // 9 Zettel am Kuehlschrank: DU zeichnet. Der Stift liegt vor der Figur im Stapel (Finger greifen darueber): Spitze genau am Strich, Schaft durch die Faust
  H.S([4, 'Du'], 'kueche.n9', k => {
    const u = k.t * .75, e = ZETTEL.s / 400, q = Math.sin(k.t * 4.4) * .05, sp = aufZug(EI, u), z = k.p3(ZETTEL.p[0] + sp[0] * e, ZETTEL.p[1], ZETTEL.p[2] - sp[1] * e);
    dunkel(k, [-2.6, 1.5, 1.35], 1.6, .74); dinge(k); zettelAn(k, u, 1); k.sfx('paper', .05, .35);
    H.gross(k, 'e5c_dunkel_stift', { x: z.x, y: z.y, s: 1.7, rot: Math.atan2(FAUST[1] - z.y, FAUST[0] - z.x) * 180 / Math.PI + 90 - 28.65 });
    du(k, [-2.07, 1.46], 208, { arms: { R: [.18, .93, 'relax'], L: [.3, -.78 + q, 'grip', 0, 'front', undefined, 1] }, look: [0, -.1] });
  }, { weg: .5, cam: [980, 470, 1.12] });
  // 10 Nah: Ei, Pfeil, Haus mit Uhr. Mit dem Magnet fest
  H.S([4, 'Bin'], 'kueche.n9', k => {
    const e = k.w('Ei') + .12, u = T.kf([[0, 1.75], [.12, 2, 'lin'], [e - .12, 3, 'lin'], [e + .22, 4, 'lin']], k.t);
    // Stiftspitze folgt dem Strich
    const HAUS = [[26, 40], [26, -8], [52, -34], [78, -8], [78, 40], [26, 40]], bahn = v => aufZug(HAUS, v);
    const uhr = v => { const w = -Math.PI / 2 + cl(v) * 6.2832; return [52 + Math.cos(w) * 13, 8 + Math.sin(w) * 13]; }, zu = (a, b, v) => [mix(a[0], b[0], weich01(v)), mix(a[1], b[1], weich01(v))];
    const sp = u < 2 ? zu([11, -1], HAUS[0], (u - 1.75) * 4) : u < 3 ? bahn(u - 2) : u < 4 ? uhr((u - 3) * 1.8) : zu([58, 11], [92, 30], (k.t - e - .22) / .3), w2 = -2 * Math.PI / 180, hx = 850 + 4.3 * (sp[0] * Math.cos(w2) - sp[1] * Math.sin(w2)), hy = 510 + 4.3 * (sp[0] * Math.sin(w2) + sp[1] * Math.cos(w2));
    k.draw(c => { const g = c.createRadialGradient(1080, 560, 60, 1080, 560, 1250); g.addColorStop(0, '#f0a84a'); g.addColorStop(.45, '#a86a2c'); g.addColorStop(1, '#2c2140'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.fillStyle = 'rgba(40,20,40,.35)'; c.fillRect(1560, 0, 16, 1080); c.save(); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(40,16,40,.4)'; c.fillRect(478, 230, 800, 590); c.restore(); }, true);
    k.sfx('paper', .05, .3); k.sfx('paper', .5, .25);
    H.gross(k, 'e5c_dunkel_zettel', { x: 850, y: 510, s: 4.3, u, rot: -2, magnet: 1 });
    H.gross(k, 'e5c_dunkel_stift', { x: hx, y: hy, s: 3.1, rot: 34 });
    H.handruecken(k, { wer: 'du', wert: 66, seite: 'R', lang: 900, x: hx + 330, y: hy + 48, hoch: 640, rot: -58, beug: [.15, .55, 1.0, 1.0, 1.0], spreiz: .3 });
  }, { weg: .5, amb: [1, .95, .88] });
  // 11 Griff: Thermometer aus dem Glas
  H.S([4, 'Dann'], 'kueche.n9', k => {
    const g = k.w('Thermometer'), hat = k.t >= g; dunkel(k, [-2.1, 1.4, 1.2], 1.9, .72); zettelAn(k, 4, 1); dinge(k, { thermo: !hat }); k.sfx('swish', g - .1, .3); k.sfx('tick', g, .45);
    du(k, [[0, -2.46, 1.4], [g - .12, -2.44, 1.5]], [[0, 215], [.05, 215], [g - .12, 394]], { arms: [[0, 'down'], [g - .5, { R: [.18, .93, 'relax'], L: [.2, -.42, 'grip', 0, 'front', undefined, 1] }], [g + .2, { R: [.18, .93, 'relax'], L: [.1, .3, 'grip', 0, 'front', undefined, .55] }]], hold: [[0, null], [g, { L: THERMO }]], look: [.3, .2], noblink: true });
  }, { weg: .5 });
  // 12 Griff, Griff: Faeustling von der Ofenstange um den Hals, Schluessel von der Leiste
  H.S([4, 'Fäustling'], 'kueche.n9', k => {
    const f = .2, h = f + .32, s = k.w('Schulschlüssel') + .05; dunkel(k, [-2.0, 1.5, 1.1], 1.7, .72); dinge(k, { thermo: 0, faust: k.t < f, schluessel: k.t < s }); zettelAn(k, 4, 1); k.sfx('swish', f, .35); k.sfx('metal', s, .22);
    const d = du(k, [[0, -2.2, 1.35], [s - .3, -2.2, 1.35], [s, -1.97, 1.42]], [[0, 34], [k.d - .3, 34], [k.d, 0]], { arms: [[0, { R: [.18, .6, 'grip', 0, 'front', undefined, .3], L: GREIF[0] }], [f + .02, { R: [.18, .8, 'grip', 0, 'front', undefined, .4], L: [.0, .06, 'grip', 0, 'front', undefined, .4] }], [s - .25, { R: [.18, .8, 'grip', 0, 'front', undefined, .4], L: GREIF[1] }], [s + .25, { R: [.18, .8, 'grip', 0, 'front', undefined, .4], L: [.1, .4, 'grip', 0, 'front', undefined, .5] }]], hold: [[0, { R: THERMO }], [f, { R: THERMO, L: { p: 'e5_faeustling', s: 1, y: -6, schnur: 30 } }], [h, { R: THERMO }], [s, { R: THERMO, L: KEY }]], noblink: true });
    if (k.t >= h) H.faeustling(k, { an: d });
  }, { weg: .5, cam: [1400, 600, 1.3] });
  // 13 Quer durch die Kueche zur Tuer, an der Jacke vorbei
  H.S([4, 'und', 2], 'kueche.n1', k => {
    const a = [.05, -.7], b = [1.6, 1.9], u = cl(k.t / .72); dunkel(k, [mix(a[0], b[0], u), mix(a[1], b[1], u), 1], 2.2, .74); stadt(k, [1.3, 5.0], { dunkel: 1 }); jacke(k);
    du(k, [[0, a[0], a[1]], [.72, b[0], b[1], 'lin']], 72, { legs: 'run', arms: 'run', hold: { R: THERMO, L: KEY } });
  }, { weg: .5 });
  // 14 Aus der Haustuer, an uns vorbei. Das Bild bleibt stehen, der Weg bleibt schwarz und dampft
  H.S(5, 'haus.n2o', k => {
    const t0 = .12, W1 = [[1.35, -3.05, .15], [1.36, -3.8, .1], [1.42, -4.4], [1.75, -5.3], [2.45, -6.6], [3.55, -7.6], [4.6, -8.1]], L = [0]; for (let i = 1; i < W1.length; i++) L.push(L[i - 1] + Math.hypot(W1[i][0] - W1[i - 1][0], W1[i][1] - W1[i - 1][1])); const v = 3.9, Z = L.map(l => t0 + l / v), ort = t => { let i = 0; while (i < Z.length - 2 && t > Z[i + 1]) i++; const u = cl((t - Z[i]) / (Z[i + 1] - Z[i])); return [0, 1, 2].map(j => mix(W1[i][j] || 0, W1[i + 1][j] || 0, u)); };
    k.mood('spannung'); k.sfx('door', .02, .6); k.sfx('wind', .15, .7); k.sfx('hiss', .5, .4); k.sfx('hiss', 1.5, .25);
    const p = ort(k.t); weg(k, Z, ort); k.draw(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8f93c4'; c.fillRect(0, 0, 1920, 1080); }, true);
    // offene Tuer: dunkler Flur, innen angelehntes Blatt
    H.wandbild(k, [.86, -2.83, .17], [1.86, -2.83, .17], [.86, -2.83, 1.17], c => { c.fillStyle = '#17132e'; c.fillRect(-2, -850, 404, 852); shape(c, poly([[0, 0], [0, -848], [70, -800], [70, -52]]), '#6b2338', { lw: 5, sh: false }); const g = c.createRadialGradient(190, -330, 10, 190, -330, 420); const a = .55 * (1 - cl((k.t - .1) / .7)); g.addColorStop(0, `rgba(255,150,66,${a})`); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(-2, -850, 404, 852); });
    k.dampfWeg();
    if (k.t < Z[Z.length - 1]) { H.licht(k, p[0], p[1], .1, 1.5, .5, '255,150,70'); const q = ort(k.t + .12), d = du(k, Z.map((z, i) => [z, W1[i][0], W1[i][1], W1[i][2] || 0, 'lin']), Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, { legs: 'run', arms: 'run', hold: { R: THERMO, L: KEY }, emo: 'determined', noblink: true }); H.faeustling(k, { an: d, wind: 1 }); }
    H.schnee(k, { waagrecht: 1, staerke: 1, n: 130 });
  }, { weg: .5 });

  // ---- Helfer, die oben benutzt werden (Funktionen werden vorgezogen) ----
  function brumm(k, a) { k.draw((c, t) => { const z = Math.sin(t * 70) * 2.2; c.globalAlpha = .55 * a; for (const [x, y, d] of [[806, 330, -1], [806, 620, -1], [1090, 150, 1]]) for (let i = 0; i < 2; i++) { if (d > 0) continue; c.beginPath(); for (let j = 0; j <= 16; j++) { const Y = y + j * 6 - 48, X = x + d * i * 18 + Math.sin(j * .8 + t * 34) * 5 + z; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#8a4a1c'; c.stroke(); } }, true); }
  // Fenster in der Kulisse (Fahrt n1, Anfang): Glasfarbe in diesen Kaesten wird warm, bis die Zeit um ist. Kasten in Bildpunkten, dazu Vorsprung vor "schwarz"
  function lichter(k, s) {
    const L = [[-10, 280, 30, 370, .42], [-40, 425, 50, 515, .42], [282, 250, 335, 320, .3], [380, 245, 430, 305, .3], [468, 235, 500, 292, .18], [295, 370, 355, 440, .3], [60, 288, 80, 320, .1], [1470, 355, 1502, 400, .2], [1598, 380, 1634, 428, .08], [1658, 385, 1695, 434, .08], [1598, 474, 1622, 518, .08], [1645, 478, 1676, 526, .08], [1936, 400, 1970, 456, 0], [1912, 518, 1960, 572, 0], [1568, 262, 1588, 298, 0]];
    k.draw((c, t) => {
      for (const [x0, y0, x1, y1, vor] of L) { if (t >= s + .5 - vor * 1.7) continue; const X = Math.max(0, x0), Y = y0, w = Math.min(1920, x1) - X, h = y1 - Y, im = c.getImageData(X, Y, w, h), a = im.data; for (let i = 0; i < a.length; i += 4) { const m = cl((58 - a[i]) / 22) * cl((62 - a[i + 1]) / 18) * cl((a[i + 2] - 52) / 14); if (m > 0) { a[i] = mix(a[i], 255, m); a[i + 1] = mix(a[i + 1], 208, m); a[i + 2] = mix(a[i + 2], 104, m); } } c.putImageData(im, X, Y); c.globalCompositeOperation = 'lighter'; const mx = X + w / 2, my = Y + h / 2, R = h * 1.5, g = c.createRadialGradient(mx, my, 0, mx, my, R); g.addColorStop(0, 'rgba(255,176,80,.62)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(mx - R, my - R, 2 * R, 2 * R); c.globalCompositeOperation = 'source-over'; }
      if (t < s + .1) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(92, 372, 0, 92, 372, 260); g.addColorStop(0, 'rgba(255,214,140,.95)'); g.addColorStop(.12, 'rgba(255,190,100,.6)'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(0, 100, 400, 540); } }, true);
    k.draw((c, t) => { c.globalCompositeOperation = 'multiply'; const u = weich01((t - s + .2) / .7); c.fillStyle = `rgb(${mix(225, 120, u) | 0},${mix(225, 122, u) | 0},${mix(245, 178, u) | 0})`; c.fillRect(0, 0, 1920, 1080); }, true); }
  // schmelzender Weg: Bild n2 (gleiche Kamera, mit Weg) wird entlang der Spur ueber n2o aufgedeckt, .15 s hinter den Schritten, dazu Dampf
  function weg(k, Z, ort) {
    const f = path.join(__dirname, '../../build/fahrten/e5_schneehaus_n2'); if (!weg.im) { weg.im = new Image(); weg.im.src = fs.readFileSync(path.join(f, 'k0.png')); weg.mass = JSON.parse(fs.readFileSync(path.join(f, 'fahrt.json'))).mass; weg.c = createCanvas(1920, 1080); weg.m = createCanvas(1920, 1080); }
    const zEnd = Z[Z.length - 1], N = 60, t = k.t, m = weg.m.getContext('2d'), c = weg.c.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, 1920, 1080); m.filter = 'blur(9px)'; m.fillStyle = '#fff'; let etwas = false;
    const breit = z => .86 * weich01((t - z - .1) / .6), L = [], R2 = [];
    for (let i = 0; i <= N; i++) { const z = Z[1] - .06 + (zEnd - Z[1]) * i / N, b = breit(z), a = ort(z), n = ort(z + .05), w = Math.atan2(n[1] - a[1], n[0] - a[0]); if (b <= .01) break; const z0 = b * (1 + .16 * Math.sin(i * 1.9) * (1 - b)), p = k.p3(a[0] - Math.sin(w) * z0, a[1] + Math.cos(w) * z0, 0), q = k.p3(a[0] + Math.sin(w) * z0, a[1] - Math.cos(w) * z0, 0); if (p.z < .5 || q.z < .5) break; L.push([p.x, p.y]); R2.unshift([q.x, q.y]); etwas = true; }
    if (etwas && L.length > 1) { m.beginPath(); [...L, ...R2].forEach((p, i) => i ? m.lineTo(...p) : m.moveTo(...p)); m.closePath(); m.fill(); if (t > zEnd + .5) m.fillRect(0, 860, 1920, 220); m.filter = 'none';
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1920, 1080); const bw = 1920 * weg.mass; c.drawImage(weg.im, (weg.im.width - bw) / 2, (weg.im.height - bw * 9 / 16) / 2, bw, bw * 9 / 16, 0, 0, 1920, 1080); c.globalCompositeOperation = 'destination-in'; c.drawImage(weg.m, 0, 0); k.draw(x => x.drawImage(weg.c, 0, 0), true); }
    k.dampfWeg = () => k.draw(x => { for (let i = 0; i < 34; i++) { const z = Z[1] + .12 + (Z[4] - Z[1] - .1) * (i + rnd(i + 3)) / 34, start = z + .12, per = 1.5 + rnd(i + 8) * .8, a = t - start; if (a < 0) continue; const u = (a % per) / per, o = ort(z), p = k.p3(o[0] + (rnd(i + 20) - .5) * .5, o[1], .04 + u * .75), r = p.ppm * (.08 + u * .2), al = Math.sin(u * Math.PI) * (a < per ? .16 : .13), X = p.x - u * u * p.ppm * .5, g = x.createRadialGradient(X, p.y, 0, X, p.y, r); g.addColorStop(0, `rgba(236,242,255,${al})`); g.addColorStop(1, 'rgba(236,242,255,0)'); x.fillStyle = g; x.fillRect(X - r, p.y - r, 2 * r, 2 * r); } }, true);
  }
};
