// Kapitel 3 - Der Faden. Abends in der Kueche (KU), kurze Rueckblende in die Garderobe (GA).
// Welt KU: runder Tisch (1.98, .62) Halbmesser .54, Platte .745; Stuehle links (1.12, .62) und rechts (2.84, .62); Spuele hinten (.1, 1.9 bis 2.4), Oberschrank (-.95, 2.14, 1.78 bis 2.52); Tuer hinten (1.9, 2.5).
// DU rechts Faden (nie ein Knoten) und Brot (gelb, laeuft zu Mama), links ab 13 bis 15 Blau. Mama: Nadelkissen links, Stickerei rechts (Aermel hoch von 9 bis 14).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 3), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, col, INK, clamp } = T, D = Math.PI / 180;

  // ==================== Requisiten ====================
  P.reg('a_faden_teller', (c, o) => { shape(c, ell(0, 0, 62 * (o.schmal || 1), 62), '#ffffff', { lw: 7, shW: 12 }); c.beginPath(); ell(0, 0, 40 * (o.schmal || 1), 40)(c); c.lineWidth = 4; c.strokeStyle = col('#c9d4e6'); c.stroke(); c.beginPath(); ell(0, 0, 52 * (o.schmal || 1), 52)(c); c.lineWidth = 5; c.strokeStyle = col('#6fa8dc'); c.stroke(); });
  P.reg('a_faden_lappen', (c, o) => { shape(c, smooth([[-40, -26], [8, -34], [44, -14], [38, 34], [20, 78], [-6, 62], [-30, 84], [-44, 30]]), '#ffe1a6', { lw: 6, shW: 12 }); for (const y of [2, 26, 50]) line(c, [[-38, y], [34, y - 4]], 5, '#f0604d'); });
  P.reg('a_faden_knopf', (c, o) => { shape(c, ell(0, 0, 30), o.f || '#f0b93a', { lw: 7, shW: 8 }); for (const [a, b] of [[-8, -8], [8, 8], [8, -8], [-8, 8]]) { c.beginPath(); c.arc(a, b, 4.5, 0, 7); c.fillStyle = col('#6b3f12'); c.fill(); } });
  P.reg('a_faden_nadel', (c, o) => { line(c, [[0, 0], [0, -74]], 9); line(c, [[0, 0], [0, -74]], 4.5, '#e6e9f2'); c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(30, 30, -16, 60, 24, 100); c.lineWidth = 5; c.strokeStyle = col('#8a87a0'); c.stroke(); });
  P.reg('a_faden_paket', c => { shape(c, rr(-62, -46, 124, 92, 8), '#e8693c', { lw: 7, shW: 16 }); shape(c, rr(-44, -26, 88, 52, 6), '#d9a765', { lw: 5, sh: false }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(-30 + i * 20, -10 + j * 20, 4, 0, 7); c.fillStyle = col('#a8743a'); c.fill(); } });
  P.reg('a_faden_korb', (c, o) => { for (let i = 0; i < 5; i++) { c.save(); c.translate(-62 + i * 31, -92 + (i % 2) * 8); P.draw(c, 'e10_garn', { f: ['#e8453c', '#4d8fd8', '#ffc62e', '#ff8a5a', '#b79af0'][i] }, 0); c.restore(); } shape(c, smooth([[-108, -92], [0, -82], [108, -92], [92, -8], [70, 0], [-70, 0], [-92, -8]]), '#e0a65a', { lw: 8, shW: 20 }); for (let y = 0; y < 3; y++) line(c, [[-96 + y * 5, -66 + y * 22], [96 - y * 5, -66 + y * 22]], 4, '#a86a2e'); });
  P.reg('a_faden_stift', c => { line(c, [[-6, 26], [16, -52]], 14); line(c, [[-6, 26], [16, -52]], 8, '#e8453c'); line(c, [[-6, 26], [-10, 38]], 6); });
  P.reg('a_faden_schaum', (c, o, t) => { for (const [x, y, r] of [[-120, 6, 30], [-76, -8, 38], [-22, -14, 44], [40, -10, 40], [92, 0, 34], [130, 10, 22]]) shape(c, ell(x, y + Math.sin(t * 2 + x) * 2, r, r * .72), '#ffffff', { lw: 5, ink: '#8fa6c8', shW: 8 }); });
  P.reg('a_faden_blase', c => { c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 4; c.strokeStyle = col('#8fa6c8'); c.stroke(); });
  P.reg('a_faden_schwamm', c => { shape(c, rr(-34, -20, 68, 40, 12), '#ff9a5a', { lw: 6, shW: 10 }); for (const [x, y, q] of [[-30, 18, 13], [-8, 24, 16], [18, 20, 14], [34, 8, 10]]) shape(c, ell(x, y, q), '#ffffff', { lw: 4, ink: '#8fa6c8', sh: false }); });
  P.reg('a_faden_kopfueber', (c, o, t) => { // Kind steckt kopfueber im Naehkorb auf Mamas Schoss
    shape(c, smooth([[-1150, 330], [-560, 262], [0, 300], [560, 262], [1150, 330], [1150, 760], [-1150, 760]]), '#6d2440', { lw: 13, shW: 60 }); shape(c, smooth([[-520, 268], [0, 320], [520, 268], [590, 760], [-590, 760]]), '#f4ead2', { lw: 11, shW: 40 });
    const g = ['#e8453c', '#4d8fd8', '#ffc62e', '#b79af0', '#ffb0c4', '#fff3dc']; for (const [x, y, w, i] of [[-430, -10, -.4, 0], [-330, -36, .2, 2], [-240, -20, -.15, 3], [250, -24, .3, 1], [345, -34, -.2, 4], [440, -6, .4, 5]]) { c.save(); c.translate(x, y + 40); c.rotate(w); c.scale(2.7, 2.7); P.draw(c, 'e10_garn', { f: g[i] }, 0); c.restore(); }
    for (const d of [-1, 1]) { const w = Math.sin(t * 9 + d * 1.6), K = [d * 92 + w * 16, -262 + w * 10], F = [d * 118 + w * 74, -430 - Math.cos(t * 9 + d * 1.6) * 26], H0 = [d * 58, -40]; line(c, [H0, K, F], 112); line(c, [H0, K, F], 92, '#2f3a6b'); line(c, [[H0[0] - 22, H0[1]], [K[0] - 22, K[1]]], 10, 'rgba(255,255,255,.16)'); const a = Math.atan2(F[1] - K[1], F[0] - K[0]) + Math.PI / 2; c.save(); c.translate(F[0], F[1]); c.rotate(a); shape(c, rr(-40, -26, 80, 30, 8), '#ffffff', { lw: 9, sh: false }); c.scale(d, 1); shape(c, smooth([[-50, -20], [-54, -74], [10, -84], [92, -70], [118, -42], [104, -18]]), '#ff7a3d', { lw: 11, shW: 16 }); shape(c, rr(-60, -100, 184, 26, 12), '#ffffff', { lw: 9, sh: false }); c.restore(); }
    shape(c, smooth([[-178, 60], [-168, -52], [-96, -104], [0, -116], [96, -104], [168, -52], [178, 60]]), '#1f9d8f', { lw: 12, shW: 34 }); line(c, [[-160, -48], [0, -76], [160, -48]], 26, '#ffc62e');
    const kb = smooth([[-540, 0], [0, 40], [540, 0], [486, 350], [350, 430], [-350, 430], [-486, 350]]); shape(c, kb, '#d99a50', { lw: 14, shW: 80 }); c.save(); c.beginPath(); kb(c); c.clip(); for (let i = -7; i <= 7; i++) line(c, [[i * 76, -20], [i * 64, 460]], 13, '#a8692c'); for (let y = 0; y < 9; y++) for (let i = -8; i < 8; i++) if ((i + y) % 2 === 0) { const X = i * 74, Y = 62 + y * 44 - Math.abs(X) * .06; c.beginPath(); c.moveTo(X - 66, Y + 6); c.quadraticCurveTo(X, Y - 24, X + 66, Y + 6); c.lineCap = 'round'; c.lineWidth = 34; c.strokeStyle = col('#a8692c'); c.stroke(); c.lineWidth = 25; c.strokeStyle = col(y % 3 ? '#e8b46c' : '#dfa456'); c.stroke(); } c.restore();
    const rand = []; for (let i = 0; i <= 26; i++) { const u = i / 26 * 2 - 1; rand.push([u * 546, 30 - u * u * 34]); } line(c, rand, 62); line(c, rand, 42, '#e8b46c'); for (let i = 0; i < 26; i++) line(c, [[rand[i][0] - 2, rand[i][1] - 20], [rand[i + 1][0] + 2, rand[i + 1][1] + 20]], 6, '#a8692c');
    for (let i = 0; i < 4; i++) line(c, [[-214 + i * 27, -4], [-214 + i * 27, 42]], 34); for (let i = 0; i < 4; i++) line(c, [[-214 + i * 27, -4], [-214 + i * 27, 42]], 22, '#e0a274'); // eine Hand haelt sich am Rand
    const w = Math.sin(t * 9) * 10; c.beginPath(); c.moveTo(214, 0); c.bezierCurveTo(300, 120 + w, 200, 220, 286, 330); c.bezierCurveTo(360, 420, 560, 420 + w, 1000, 470); c.lineWidth = 9; c.strokeStyle = col('#a9a7b0'); c.stroke(); });
  // flach liegendes Ding (Tisch, Boden): Ursprung = Weltpunkt, 400 Einheiten = 1 m, x nach rechts, y nach vorn
  const flach = (k, w, rot, r, male, dz = .03) => { const [x, y, z] = w, a = rot * D, p = k.p3(x, y, z), e = .1, u = k.p3(x + Math.cos(a) * e, y + Math.sin(a) * e, z), v = k.p3(x + Math.sin(a) * e, y - Math.cos(a) * e, z), f = 1 / (e * 400); const st = []; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const q = k.p3(x + i / 14 * r, y + j / 14 * r, z); st.push({ x: q.x, y: q.y, r: r / 14 * q.ppm + 1, z: q.z - dz }); } H.schicht(k, st, c => { c.transform((u.x - p.x) * f, (u.y - p.y) * f, (v.x - p.x) * f, (v.y - p.y) * f, p.x, p.y); male(c); }); };
  const viereck = (k, L, f, dz = .02, o = {}) => { const Q = L.map(p => k.p3(...p)), xs = Q.map(q => q.x), ys = Q.map(q => q.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; H.schicht(k, [{ x: cx, y: cy, r: Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + 6, z: Math.min(...Q.map(q => q.z)) - dz }], c => { shape(c, poly(Q.map(q => [q.x, q.y])), f, { lw: 5, sh: false }); if (o.mehr) o.mehr(c, Q); }); };
  const TZ = .752, F = require('../cast.js'), DU_HAUT = F.du12.skin, MA_HAUT = F.mama10.skin;
  // In der Kulisse sind die Pfostenkoepfe der beiden Esstischstuehle schwarz (zwei Flaechen liegen aufeinander): Holzfarbe darueber
  const pfosten = k => { if (/n2$/.test(k.shot.opt.fahrt)) return; for (const X of [.94, 3.02]) for (const Y of [.445, .795]) for (const d of [-1, 1]) { const x = X + d * .0232, q = [[x, Y - .0235, .815], [x, Y + .0235, .815], [x, Y + .0235, .924], [x, Y - .0235, .924]].map(v => k.p3(...v)), c0 = k.p3(x, Y, .87); H.schicht(k, [{ x: c0.x, y: c0.y, r: .07 * c0.ppm, z: c0.z - .012 }], c => { c.fillStyle = col(HOLZ); c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y)); c.closePath(); c.fill(); }); } }, HOLZ = '#d08142';
  const heft = (k, w = [1.74, .86, TZ], rot = -45) => { pfosten(k); flach(k, w, rot, .22, c => { c.scale(.8, .8); for (const s of [-1, 1]) { shape(c, rr(s < 0 ? -84 : 0, -58, 84, 116, 4), '#fffdf4', { lw: 5, sh: false }); for (let i = 0; i < 5; i++) line(c, [[s < 0 ? -74 : 10, -40 + i * 20], [s < 0 ? -12 : 72 - (i % 2) * 18, -40 + i * 20]], 3, '#a9b8d8'); } }); };
  const handy = (k, w, rot, an) => flach(k, w, rot, .2, c => { shape(c, rr(-20, -40, 40, 80, 7), '#33344e', { lw: 5, sh: false }); shape(c, rr(-15, -33, 30, 66, 4), an ? '#d3f0ea' : '#59617d', { lw: 2, sh: false }); if (an) { c.fillStyle = col('#ffffff'); c.beginPath(); c.arc(0, -10, 14, 0, 7); c.fill(); c.save(); c.translate(-1, -11); c.scale(.075, .075); shape(c, smooth([[-30, -130], [56, -140], [104, -70], [84, 20], [40, 60], [22, 118], [-34, 124], [-56, 50], [-62, -60]]), '#b87a50', { lw: 22, sh: false }); c.beginPath(); c.moveTo(-14, -84); c.bezierCurveTo(70, -110, 78, -10, 22, 10); c.bezierCurveTo(-10, 24, 16, 56, -6, 76); c.lineWidth = 20; c.strokeStyle = col('#7a4526'); c.stroke(); c.beginPath(); c.arc(-4, 160, 28, 0, 7); c.lineWidth = 18; c.strokeStyle = col('#f0a800'); c.stroke(); c.restore(); shape(c, ell(-8, 20, 5), '#e8453c', { lw: 1.5, sh: false }); shape(c, ell(8, 20, 5), '#4fb86a', { lw: 1.5, sh: false }); if (an === 2) for (const d of [-1, 1]) for (const q of [29, 38]) { c.beginPath(); c.moveTo(d * q, -16); c.quadraticCurveTo(d * (q + 6), 0, d * q, 16); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = col('#2a2140'); c.stroke(); } } });

  const HP = [1.92, .19, TZ], sachen = (k, an) => { heft(k); handy(k, HP, -78, an); }; // Heft und Handy liegen die ganze Szene ueber da
  // Abend: draussen vor dem Fenster (hinter Rahmen, Vorhang, Blumen) Abendrot, Wanduhr auf sieben. Vor den Figuren aufrufen
  // Im Haus gibt es kein Brot: ueber die Laibe auf dem Kuehlschrank kommt ein Geschirrtuch
  const brotWeg = k => { const E = []; for (const x of [-3.42, -2.82]) for (const y of [1.94, 2.36]) for (const z of [2.09, 2.31]) E.push(k.p3(x, y, z)); if (E.some(q => q.z < .5)) return; const x0 = Math.min(...E.map(q => q.x)), x1 = Math.max(...E.map(q => q.x)), y0 = Math.min(...E.map(q => q.y)), y1 = Math.max(...E.map(q => q.y)), w = x1 - x0, h = y1 - y0, P2 = (u, v) => [x0 + w * u, y0 + h * v];
    H.schicht(k, [{ x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: Math.hypot(w, h) * .62, z: Math.min(...E.map(q => q.z)) - .04 }], c => { const f = smooth([P2(-.03, .98), P2(.0, .42), P2(.14, .06), P2(.4, -.03), P2(.66, .02), P2(.9, .1), P2(1.0, .5), P2(1.03, 1.0), P2(.8, 1.12), P2(.62, 1.02), P2(.42, 1.14), P2(.2, 1.02)]), g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f2dcae'); g.addColorStop(1, '#d9b27c'); c.save(); c.beginPath(); f(c); c.fillStyle = g; c.fill(); c.clip(); for (const u of [.2, .5, .8]) { c.beginPath(); c.moveTo(...P2(u, -.1)); c.quadraticCurveTo(...P2(u + .06, .5), ...P2(u - .02, 1.2)); c.lineWidth = w * .06; c.strokeStyle = 'rgba(224,88,62,.85)'; c.stroke(); } c.restore(); }, { weich: 1.2 }); };
  const abend = (k, n2) => { brotWeg(k); const x0 = -.6, x1 = .8, z0 = 1.1, z1 = 2.28, y = 2.72, st = []; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 10; j++) { const p = k.p3(x0 + (x1 - x0) * i / 14, y, z0 + (z1 - z0) * j / 10); st.push({ x: p.x, y: p.y, r: .09 * p.ppm, z: p.z }); }
    const E = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => k.p3(a, y, b)), o = k.p3(.1, y, z1), u = k.p3(.1, y, z0); H.schicht(k, st, c => { const g = c.createLinearGradient(0, o.y, 0, u.y); g.addColorStop(0, 'rgba(96,84,160,.86)'); g.addColorStop(.45, 'rgba(240,130,96,.84)'); g.addColorStop(.7, 'rgba(255,176,84,.72)'); g.addColorStop(1, 'rgba(92,64,96,.72)'); c.fillStyle = g; c.beginPath(); E.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fill(); });
    const w = n2 ? [1.27, 2.4, 2.42] : [1.9, 2.4, 2.5], p = k.p3(...w), z = .155 * p.ppm / 420; H.schicht(k, [{ x: p.x, y: p.y, r: .2 * p.ppm, z: p.z }], c => { c.translate(p.x, p.y); c.scale(z, z); P.draw(c, 'e10_uhr', { h: 7, m: 0, f: '#f0604d' }, 0); }); };

  // ==================== Plaetze und Haltungen ====================
  const KD = { welt: [1.08, .6, 0], blick: 0, z: .46 }, KM = { welt: [2.86, .66, 0], blick: 205, z: .46 };
  const TISCH = { L: [-.02, .3, 'relax', 0, 'front', undefined, .86], R: [-.02, .3, 'relax', 0, 'front', undefined, .86] };
  const du = (k, o = {}) => H.sitz(k, 'du12', KD, { arms: TISCH, ...o });
  const ma = (k, o = {}) => H.sitz(k, 'mama10', KM, { arms: TISCH, ...o });
  const SPUEL = [.16, 1.55, 0];
  const HOCH = [.74, -.62, 'relax', 0, 'front', undefined, .05]; // linke Hand mit dem Nadelkissen, trocken ueber dem Wasser
  // Von hinten malt der Helfer das Nadelkissen nicht (Arm liegt "hinten"): hier von Hand, mit dem einen Faden, der laenger haengt als noetig
  const kissen = (k, m, weich) => { const g = m.gel.R, z = m.ppm / 400, w = Math.sin(k.t * 2.2) * 5; H.schicht(k, [{ x: g.x, y: g.y + 40 * z, r: 120 * z, z: m.z - .34 }], c => { c.translate(g.x, g.y); c.scale(z, z); c.beginPath(); c.moveTo(4, 14); c.bezierCurveTo(16, 44, -10 + w, 62, 6 + w, 118); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = col('#c4c2cc'); c.stroke(); c.save(); c.rotate(g.ang - Math.PI / 2); line(c, [[-23, 0], [23, 0]], 21); line(c, [[-23, 0], [23, 0]], 12, '#f0c9a8'); P.draw(c, 'e10_nadelkissen', { gross: .52 }, 0); c.restore(); }, { weich }); };
  // Teller steckt im Schaum, die rechte Hand schrubbt ihn im Kreis; ein paar Blasen steigen
  const spuelt = (k, o = {}) => { const n2 = /n2$/.test(k.shot.opt.fahrt), a = k.t * 9, x = (n2 ? .5 : .62) + Math.cos(a) * .1, y = (n2 ? .08 : .28) + Math.sin(a) * .1; k.prop('a_faden_teller', { welt: [n2 ? .22 : .36, 1.96], hoch: 1.07, s: 1.5, schatten: 0 }); k.prop('a_faden_schaum', { welt: [.14, 1.92], hoch: .95, s: 1.25, schatten: 0 });
    for (let i = 0; i < 5; i++) { const u = (k.t * .45 + i * .21) % 1; k.prop('a_faden_blase', { welt: [.0 + i * .13 + Math.sin(k.t * 2 + i) * .02, 1.95], hoch: 1.05 + u * .5, s: .5 + (i % 3) * .2, alpha: 1 - u * u, schatten: 0 }); }
    const m = H.mama(k, n2 ? [-.2, 1.55, 0] : SPUEL, 104, { arms: { L: [x, y, 'grip', 0, 'front', undefined, .55], R: HOCH }, hold: { L: 'a_faden_schwamm' }, look: [.1, .6], ...o }); m.gel.R.eb = m.gel.L.eb = 'vorn'; return m; };
  // KU.n2: DU sitzt hinter dem Tisch auf dem Stuhl, der dort in der Kulisse steht (rechts von Mama wie in der Totale)
  const duN2 = (k, m, o = {}) => { const d = H.sitz(k, 'du12', { welt: [1.9, 1.4, 0], blick: -112, z: .46 }, { arms: TISCH, schnuere: false, talk: false, ...o }); m.gel.R.eb = 'vorn'; H.duSchnuere(k, d, { brot: { nach: [m, 'links'], nrB: 3, ueber: [[1.35, 1.25, .01], [.7, 1.05, .01], [.2, 1.15, .01]], hang: .3 } }); return d; };
  const zurSpuele = m => { m.gel.R.eb = 'vorn'; return { brot: { nach: [m, 'links'], nrB: 3, ueber: [[1.2, .1, .01], [.62, .5, .01], [.2, 1.05, .01]], hang: .3 } }; };
  const trocknet = (k, { blick = 48, ...o } = {}) => { const w = Math.sin(k.t * 7) * .07; return H.mama(k, SPUEL, blick, { arms: { L: [-.1 + w, .4 + w * .5, 'grip', 0, 'front', undefined, .72], R: [-.16, .4, 'grip', 0, 'front', undefined, .86] }, ...o }); };
  const UEBER = d => [[1.62, .46 - d, TZ + .012], [1.98, .36 - d, TZ + .012], [2.36, .46 - d, TZ + .012]]; // vor der Obstschale ueber die Tischplatte
  const nachMama = m => ({ brot: { nach: [m, 'links'], nrB: 3, ueber: UEBER(0), boden: TZ, hang: .2, schatten: 0 } });
  const HAELT = { L: [-.02, .34, 'relax', 0, 'front', undefined, .74], R: [-.1, -.2, 'grip', 0, 'front', undefined, .92] }; // Faden zwischen zwei Fingern der linken Hand
  const K5 = { welt: [.99, .8, 0], blick: 0, z: .46 }; // DU nah (e2k5): eine Handbreit weiter hinten, sonst schneidet der Bildrand die Haare
  const du5 = (k, o = {}) => { const d = H.sitz(k, 'du12', K5, { arms: TISCH, tiefe: -.32, ...o }), K = k.q3.kam, x = K[0] - d.P[0], y = K[1] - d.P[1], l = Math.hypot(x, y); d.z -= .32; d.P = [d.P[0] + x / l * .32, d.P[1] + y / l * .32, d.P[2]]; return d; }; // tiefe verschiebt nur die Tafel: Schnuere mitnehmen
  const runter = (k, d) => { const w = H.SN.zurueck(k.q3.kam, d.gel.L.x, d.gel.L.y, d.z - .07); return { brot: { nach: [w[0] + .03, w[1] - .06, .02], boden: null, hang: .1, enden: ['knoten', 'leer'], verliert: 0 } }; }; // Brot haengt nur unten aus dem Bild
  // Mama hinten links an der Spuele, waehrend DU ueber die Schulter mit ihr spricht
  const hinten = k => { const w = Math.sin(k.t * 7) * .07, m = H.mama(k, [-.74, 1.5, 0], 96, { talk: false, arms: { L: [.3 + w, .34 + w * .5, 'grip', 0, 'front', undefined, .6], R: HOCH } }); m.gel.R.eb = 'vorn'; H.schnur(k, [.95, .45, .01], [m, 'links'], { farbe: 'gelb', dick: 1, nrB: 3, ueber: [[.3, .9, .01], [-.2, 1.2, .01]], enden: ['leer', 'schlaufe'], hang: .3 }); kissen(k, m); return m; };
  // Etwas wirklich in die Hand: Punkt zwischen den Fingern, Ding dort malen, Daumen darueber
  const griffPunkt = (f, sd) => { const g = f.gel[sd]; return [g.hx + Math.cos(g.ang) * g.aw * .72, g.hy + Math.sin(g.ang) * g.aw * .72]; };
  const griff = (k, f, sd, haut, male) => { const g = f.gel[sd], [x, y] = griffPunkt(f, sd), a = g.aw; H.schicht(k, [{ x, y, r: a * 3, z: f.z - .4 }], c => { if (male) { c.save(); c.translate(x, y); male(c, f.ppm / 400); c.restore(); } c.translate(x, y); c.rotate(g.ang); shape(c, rr(-a * .48, -a * .19, a * .8, a * .38, a * .19), haut, { lw: Math.max(2, a * .05), sh: false }); }); };
  const hoch = (k, d) => { const K = k.q3.kam, gp = griffPunkt(d, 'R'), f = H.SN.zurueck(K, gp[0], gp[1], d.z - .16), e = [f[0] + .06, f[1] - .04, f[2] - .34]; H.duSchnuere(k, d, { ...runter(k, d), faden: { nach: e, ueber: [f], boden: null, hang: .35, rund: .02, dick: .2, enden: ['fluse', 'leer'], verliert: .25 } }); griff(k, d, 'R', DU_HAUT); };

  // ==================== 1 Abends, Kueche ====================
  Z('1', 'KU.e2k7', k => {
    k.sfx('splash', .5, .18);
    abend(k); const m = spuelt(k); sachen(k);
    const d = du(k, { blick: -22, kopf: -14, look: [.1, .7], pitch: .6, arms: { L: [-.04 + Math.sin(k.t * 6) * .02, .34, 'grip', 0, 'front', undefined, .86], R: [-.1, .42, 'relax', 0, 'front', undefined, .8] }, schnuere: false }); kissen(k, m); H.duSchnuere(k, d, zurSpuele(m)); griff(k, d, 'L', DU_HAUT, (c, z) => { c.scale(z * 1.25, z * 1.25); c.rotate(.5); line(c, [[0, 22], [0, -62]], 15); line(c, [[0, 22], [0, -62]], 9, '#e8453c'); line(c, [[0, 22], [0, 36]], 7); });
  }, { mood: 'gemuetlich', weg: [0, .5, 'lin'] });

  const KUNDE = [['m2', '#e8453c', .5, -.12, 160], ['m6', '#4d8fd8', 1.5, -.5, 170], ['m5', '#fff3dc', 2.15, -.95, 174]];
  Z('1.Garderobe', 'GA.t_tot', k => {
    const w = Math.sin(k.t * 9) * .06;
    H.mama(k, [-.2, 1.0], -62, { extra: { schuerze: 0 }, arms: { L: [-.2 + w, .3 - w, 'grip', 0, 'front', undefined, .7], R: [-.22, .36, 'grip', 0, 'front', undefined, .7] }, look: [0, .5], hold: { L: 'a_faden_nadel' } });
    [...KUNDE].reverse().forEach(([n, f, x, y, b], j) => { const i = 2 - j; A(k, n, [x, y], b, { arms: H.HALTEN('R', .2, .74), hold: { R: { p: 'a_faden_knopf', f, s: 1.5, y: -26 } }, emo: ['smile', 'neutral', 'deadpan'][i], look: i === 2 ? [[0, 0, .6], [.8, .3, -.1]] : [.2, .1], tilt: i === 1 ? [[0, 0], [.7, 4]] : 0 }); });
  });
  Z('1.Knöpfe', 'GA.t_knopf', k => {
    k.sfx('zip', .2, .3); const u = clamp((k.t - .2) / Math.min(.3, .35 * k.d));
    const f = A(k, 'm2', [-.3, .12], -52, { emo: [[0, 'neutral'], [.6 * k.d, 'smile']], look: [.2, .8], noblink: true }), cx = f.neck[0] + .1 * f.ppm, cy = f.neck[1] + .2 * f.ppm;
    H.schicht(k, [{ x: cx, y: cy, r: .1 * f.ppm, z: f.z - .2 }], c => { c.translate(cx, cy); const z = f.ppm / 400 * 1.25; c.scale(z, z); P.draw(c, 'a_faden_knopf', { f: '#e8453c' }, 0); });
    const m = H.mama(k, [.5, -.62], 172, { extra: { schuerze: 0 }, noblink: true, look: [0, .5], arms: { L: [-.1, .3, 'grip', 0, 'front', undefined, .9], R: [-.3 + .75 * u, .24 - .3 * u, 'grip', 0, 'front', undefined, .8 - .3 * u] } }), h = griffPunkt(m, 'R');
    k.draw(c => { line(c, [[cx, cy], [(cx + h[0]) / 2, (cy + h[1]) / 2 + 40 * (1 - u)], h], 5, '#8a87a0'); }); griff(k, m, 'R', MA_HAUT, (c, z) => { c.scale(z, z); c.rotate(-.35 + u * .3); line(c, [[0, 14], [0, -62]], 11); line(c, [[0, 14], [0, -62]], 5.5, '#eef1f8'); });
  }, { weg: [0, .3, 'lin'] });
  Z('1.Sogar', 'KU.n2', k => {
    k.sfx('drip', .6, .22); k.sfx('drip', .6 * k.d, .2);
    abend(k, 1); sachen(k);
    const m = spuelt(k, { kopf: [[0, 0], ['1.Nadelkissen', 0], [k.at('1.Nadelkissen') + .5, -30]] }); duN2(k, m, { look: [-.1, .8], pitch: .6 }); kissen(k, m);
  }, { weg: [0, .5, 'lin'] });
  Z('1.überall', 'KU.n2', k => {
    abend(k, 1); sachen(k);
    const m = spuelt(k); duN2(k, m, { look: [-.1, .8], pitch: .6 }); kissen(k, m);
  }, { weg: .8, cam: [690, 520, 1.6], scharf: [4.4, 5] });

  // ==================== 2 Der Faden ====================
  Z('2', 'KU.e2k5', k => {
    abend(k); sachen(k);
    k.mood('ruhig'); const z = clamp((k.t - .2) / (.4 * k.d)), y = -.02 - .2 * z;
    const d = du5(k, { schnuere: false, arms: { L: HAELT.L, R: [-.1, y, 'grip', 0, 'front', undefined, .92] }, emo: [[0, 'neutral'], [.6 * k.d, 'curious']], look: [[0, .5, .4], [.35 * k.d, .6, .1], [.7 * k.d, .4, .6]], kopf: 8 }); hoch(k, d);
  }, { weg: .5 });
  const LEER = { farbe: 'grau', dick: 0, ende: 'leer', pfad: [[-2000, 0], [-1999, 0]] }; // haelt Abstand zwischen Faden und Brot
  H.bild('2.schon', k => H.handgelenk(k, { seite: 'rechts', ort: '#b98560', nah: [[0, 1.12], [2.5, 1.2]], schnuere: [LEER, LEER, { name: 'faden', farbe: 'gruen', dick: .1, ende: 'fluse' }, LEER, LEER, LEER, { name: 'brot', farbe: 'gelb', dick: 1, ende: 'knoten' }] }), { grund: 'creme' });

  // ==================== 3 Rueckblende: mit sieben ====================
  Z('3', 'KU.e2k7', k => {
    pfosten(k); const e = .85 * k.d, m = ma(k, { blick: 184, extra: { schuerze: 0 }, arms: { L: [-.1, .42, 'grip', 0, 'front', undefined, .7], R: [-.1, .42, 'grip', 0, 'front', undefined, .7] }, look: [0, .6] });
    H.an(k, m, 'L', 'a_faden_korb', { dx: 0, dy: 40, s: .8 });
    const d = H.du(k, [[0, -.1, 1.0], [e, .6, .42, 'lin']], -30, { n: 'du7', legs: 'walk', lean: 14, kopf: -12, arms: { L: [-.1, .38, 'grip', 0, 'front', undefined, .8], R: [-.1, .3, 'grip', 0, 'front', undefined, .85] }, look: [.2, .9], pitch: .7, emo: 'curious', schnuere: { faden: { farbe: 'grau', dick: .42, nach: [2.62, .5, .6], ueber: [[1.75, .55, .01], [2.45, .5, .01]] } } });
    k.screen(c => { c.fillStyle = 'rgba(255,238,206,.34)'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#fbf3df'; c.beginPath(); c.rect(-5, -5, 1930, 1090); c.roundRect(74, 62, 1772, 956, 14); c.fill('evenodd'); c.lineWidth = 7; c.strokeStyle = 'rgba(120,86,50,.55)'; c.beginPath(); c.roundRect(74, 62, 1772, 956, 14); c.stroke(); c.strokeStyle = 'rgba(190,150,96,.35)'; c.lineWidth = 16; c.strokeRect(0, 0, 1920, 1080); });
  }, { cam: [985, 556, 1.04], mood: 'schleich', tint: '#ffe9c9', weg: [.1, .3, 'lin'] });
  H.bild('3.Mamas', k => { k.sfx('plopp', .15, .35); H.voll(k, 'a_faden_kopfueber', { y: 600 }); });
  H.bild('3.zweihundert', k => { H.voll(k, 'e10_naehkorb', { blick: 'oben', zieh: 1 }); // deiner wird von innen langsam ins Gewirr gezogen
    const u = clamp((k.t - .1) / (k.d - .4)), B = []; for (let i = 0; i <= 160; i++) { const v = i / 160, w = 1 - v; B.push([w * w * w * 800 + 3 * w * w * v * 980 + 3 * w * v * v * 560 + v * v * v * 1010, w * w * w * 1090 + 3 * w * w * v * 860 + 3 * w * v * v * 720 + v * v * v * 520]); }
    k.draw(c => { const L = B.slice(Math.floor(u * 146)).map(([x, y], i) => [x + Math.sin(i * .16 + k.t * 5) * 9 * (1 - i / 170), y + Math.cos(i * .13 + k.t * 4) * 7]); if (L.length > 1) { line(c, L, 27); line(c, L, 17, '#c3c1cb'); } const F = ['#e8453c', '#4d8fd8', '#ffc62e', '#b79af0', '#ffb0c4', '#fff3dc', '#ff8a5a']; for (let i = 0; i < 16; i++) { const a = i * 2.4, X = 1000 + Math.cos(i * 1.9) * 60, Y = 520 + Math.sin(i * 2.7) * 46; for (const [w, f] of [[11, 'rgba(50,25,50,.5)'], [7, F[i % 7]]]) { c.beginPath(); c.moveTo(X + Math.cos(a) * 190, Y + Math.sin(a) * 150); c.quadraticCurveTo(X, Y + 30, X - Math.cos(a + .5) * 200, Y - Math.sin(a + .5) * 160); c.lineWidth = w; c.strokeStyle = f; c.stroke(); } } }, true); });

  // ==================== 4 bis 8 Von wem ist der eigentlich? ====================
  Z('4', 'KU.e2k5', k => { // seitlich auf dem Stuhl, nach links zur Spuele
    abend(k); hinten(k); sachen(k);
    const d = du5(k, { schnuere: false, blick: -112, arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .7], R: [.42, .02, 'grip', 0, 'front', undefined, .55] }, emo: 'neutral', look: [[0, .1, .5], [.25 * k.d, -.5, 0]], kopf: [[0, 0], [.2 * k.d, 0], [.5 * k.d, -34]] }); hoch(k, d);
  }, { mood: 'gemuetlich', weg: .2 });
  Z('5', 'KU.n2', k => {
    k.sfx('drip', .7 * k.d, .25);
    abend(k, 1); sachen(k); const m = trocknet(k, { kopf: -22, hold: { R: { p: 'a_faden_teller', s: 1.35, y: -30 }, L: { p: 'a_faden_lappen', s: .8 } }, emo: 'neutral', noblink: true }); duN2(k, m, { kopf: -18, look: [-.7, 0] }); kissen(k, m);
  }, { weg: .5, cam: [965, 500, 1.15] });
  Z('6', 'KU.e2k5', k => {
    abend(k); hinten(k); sachen(k);
    const d = du5(k, { schnuere: false, blick: -112, arms: { L: [.1, .6, 'relax', 0, 'front', undefined, .6], R: [.42, .3, 'open', 0, 'front', undefined, .6] }, emo: [[0, 'deadpan'], [.6 * k.d, 'annoyed']], tilt: [[0, 0], [.5 * k.d, -6]], look: [-.7, 0], kopf: -34 }); H.duSchnuere(k, d, runter(k, d));
  }, { weg: .8, cam: [930, 555, 1.03] });
  Z('7', 'KU.n2', k => {
    k.sfx('squeak', .25, .2);
    const e = Math.max(.45, k.d - .32), a = clamp(k.t / e) * 4 * Math.PI, X = Math.sin(a) * .2, Y = (1 - Math.cos(a)) * .16; // zwei Wischkreise auf dem Teller, dann halten
    abend(k, 1); sachen(k); const m = trocknet(k, { arms: { L: [-.1 - X * .3, .12 + Y, 'grip', 0, 'front', undefined, .74 + X], R: [-.16, .58, 'grip', 0, 'front', undefined, .74] }, kopf: 8, hold: { R: { p: 'a_faden_teller', s: 1.6, y: -86 } }, look: [0, .6], emo: 'deadpan', noblink: true }); duN2(k, m, { kopf: -18, look: [-.7, 0], emo: 'deadpan' }); kissen(k, m);
    const h = m.handL, z = m.ppm / 400; H.schicht(k, [{ x: h[0], y: h[1], r: 110 * z, z: m.z - .4 }], c => { c.translate(h[0], h[1] - 6 * z); c.rotate(Math.sin(a) * .35); c.scale(z * .95, z * .95); P.draw(c, 'a_faden_lappen', {}, 0); for (let i = 0; i < 4; i++) shape(c, rr(-24 + i * 12, -14, 12, 25, 6), '#e8ab80', { lw: 5, sh: false }); });
  }, { weg: .1 });
  Z('8', 'KU.e2k5', k => {
    abend(k); sachen(k);
    const d = du5(k, { schnuere: false, arms: 'crossed', lean: [[0, 0], [.6, -8]], emo: [[0, 'neutral'], [.5 * k.d, 'think']], look: [[0, .4, 0], [.35 * k.d, .5, -.6]], kopf: 24 }); H.duSchnuere(k, d, runter(k, d));
  }, { weg: .5 });
  Z('8.Pferd', 'KU.e2k7', k => {
    const h = .3 * k.d;
    abend(k); const m = trocknet(k, { blick: -78, kopf: [[0, 0], [h, 0], [h + .4, 40]], hold: { R: { p: 'a_faden_teller', s: 1.35, y: -30 } }, noblink: true }); sachen(k);
    const d = du(k, { schnuere: false, blick: -20, arms: TISCH, emo: 'neutral', look: [.8, -.35], kopf: [[0, -30], [.35 * k.d, -8]], noblink: true }); H.duSchnuere(k, d, zurSpuele(m)); kissen(k, m);
  }, { weg: .8 });

  // ==================== 9 bis 12 Der Aermel ====================
  const krempelt = (v = 0) => ({ L: [.04, .16, 'relax', 0, 'front', undefined, .8], R: [-.46, .36 - v, 'grip', 0, 'front', undefined, .7] });
  const stick = (k, m, u) => { const g = m.gel.L, v = .94 - .64 * u * u * (3 - 2 * u); if (u < .1 || /^hinten/.test(g.eb || '')) return m; const q = g.aw, x = g.ex + (g.hx - g.ex) * v, y = g.ey + (g.hy - g.ey) * v; H.schicht(k, [{ x, y, r: q, z: m.z - .34 }], c => { c.translate(x, y); c.rotate(g.ang); shape(c, rr(-.2 * q, -.63 * q, .34 * q, 1.26 * q, .1 * q), '#f0c4bc', { lw: Math.max(1.5, .06 * q), sh: false }); for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(0, (-.42 + j * .28) * q, q * .1, 0, 7); c.strokeStyle = col('#5f6cd0'); c.lineWidth = q * .075; c.stroke(); } }); return m; };
  const mb = (k, o = {}) => { const m = ma(k, { extra: { aermel: 1 }, ...o }), a = (o.extra || { aermel: 1 }).aermel; return o.weich ? m : stick(k, m, Array.isArray(a) ? T.kf(a, k.t) : a); };
  Z('9', 'KU.e2k1', k => {
    const a = k.at('9.krempelt'), b = .92 * k.d; abend(k); sachen(k);
    const d = du(k, { look: [.4, .1], emo: 'neutral', schnuere: false });
    const m = mb(k, { extra: { aermel: [[0, 0], [a, 0], [b, 1]] }, arms: krempelt(.06 * Math.sin(k.t * 6)), look: [.2, .7], emo: 'neutral' });
    H.duSchnuere(k, d, nachMama(m));
  }, { weg: [0, .5, 'lin'], cam: [1060, 525, 1.12] });
  H.bild('9.reingestickt', k => H.voll(k, 'e10_stickerei', {}), { mood: 'ruhig', cam: [[0, 940, 540, 1.02], [3, 990, 540, 1.1]] });
  const ZEILE = u => ({ L: [.02, .3, 'relax', 0, 'front', undefined, .84], R: [-.62 + .16 * u, .36 - .04 * u, 'point', 0, 'front', undefined, .74] });
  const ueberDu = (k, o = {}) => H.sitz(k, 'du12', { welt: [.96, .74, 0], blick: 8, z: .46 }, { arms: TISCH, kopf: 22, weich: 3, noblink: true, schnuere: false, ...o });
  const ueberMama = (k, o = {}) => { const m = mb(k, { weich: 3, talk: false, noblink: true, blick: 150, ...o }); m.gel.R.eb = 'vorn'; kissen(k, m, 3); return m; };
  Z('10', 'KU.e2k2', k => {
    sachen(k); const m = mb(k, { arms: ZEILE(clamp(k.t / (.8 * k.d))), emo: [[0, 'neutral'], [.5 * k.d, 'smile']], look: [[0, 0, .8], [.62 * k.d, 0, .8], [.72 * k.d, 0, 0]] }), d = ueberDu(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [1040, 540, 1.09] });
  Z('10.Dafür', 'KU.e2k3', k => {
    abend(k); sachen(k); const h = .45 * k.d, d = du(k, { schnuere: false, emo: 'neutral', look: [[0, .3, 0], [h, .1, .9], [h + .8, .3, 0]], arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .8], R: [-.02, .5, 'relax', 0, 'front', undefined, .84] } });
    const m = ueberMama(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5 });
  Z('10.Und', 'KU.e2k2', k => {
    sachen(k); const n = clamp((k.t - .1) / .5), m = mb(k, { arms: { L: [.1, .3 - .12 * n, 'open', 0, 'front', undefined, .84], R: [-.1, .62, 'relax', 0, 'front', undefined, .7] }, emo: [[0, 'neutral'], [.55 * k.d, 'sad']], look: [-.7, 1], pitch: [[0, .2], [.6, 1]], kopf: [[0, 0], [.6, -16]], tilt: [[0, 0], [.6, -5]], noblink: true }), d = ueberDu(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [1040, 500, 1.18] });
  Z('11', 'KU.e2k1', k => {
    abend(k); sachen(k); const u = clamp((k.t - .15) / .6), d = du(k, { schnuere: false, look: [.4, .2], emo: [[0, 'neutral'], [.5 * k.d, 'smile']] });
    const m = mb(k, { arms: { L: [.0, .34 - .04 * u, 'open', 0, 'front', undefined, .82 + .14 * u], R: [-.1, .56, 'relax', 0, 'front', undefined, .7] }, lean: [[0, 0], [.7, 6]], emo: 'smile', look: [0, 0], tilt: [[0, 0], [.6 * k.d, 0], [.8 * k.d, 5]] }); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .8, cam: [1000, 520, 1.1] });
  Z('12', 'KU.e2k3', k => {
    abend(k); sachen(k); const d = du(k, { schnuere: false, emo: [[0, 'happy'], ['12.Versprochen', 'smile']], look: [.3, 0], arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .8], R: [-.3, .28, 'palm', 0, 'front', undefined, .3] }, pitch: [[0, 0], [.2, .5], [.4, 0]] });
    const m = ueberMama(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [900, 500, 1.12] });

  // ==================== 13 bis 18 Zupp, Handy, Flutsch, Flutsch ====================
  const blauMit = m => { const n = nachMama(m), z = TZ + .012; n.brot.ueber = [[1.62, .47, z], [1.98, .43, z], [2.36, .5, z]]; return { ...n, blau: { nach: [m, 'rechts'], ueber: [[1.45, .33, TZ + .045], [1.62, .35, z], [1.98, .31, z], [2.36, .4, z]], boden: TZ, hang: .2, schatten: 0 } }; }; // Blau vorn, Gelb hinten, das Handy liegt frei davor
  Z('13', 'KU.e2k1', k => {
    H.zupp(k, '13.Zupp'); abend(k); sachen(k); const d = du(k, { schnuere: false, look: [.3, .1], emo: 'smile', noblink: true });
    const m = mb(k, { arms: { L: [.02, .34, 'open', 0, 'front', undefined, .88], R: [-.1, .56, 'relax', 0, 'front', undefined, .7] }, emo: 'smile', look: [0, .4], noblink: true }); H.duSchnuere(k, d, blauMit(m));
  }, { weg: .4 });
  Z('13.brummt', 'KU.e2k8', k => {
    k.sfx('rumble', .05, .2); k.sfx('rumble', .55 * k.d, .2); const an = Math.sin(k.t * 9) > -.6, q = an ? Math.sin(k.t * 90) * .006 : 0, u = clamp(k.t / k.d), x = HP[0] + .16 * u, y = HP[1] - .02 * u; heft(k);
    const d = du(k, { schnuere: false }), m = mb(k); handy(k, [x + q, y, TZ], -78 + 26 * u + q * 500, an ? 2 : true);
    H.duSchnuere(k, d, { brot: { nach: [m, 'links'], nrB: 3, ueber: [[1.55, .4, TZ + .012], [2.0, .42, TZ + .012], [2.4, .5, TZ + .012]], boden: TZ, hang: .2, schatten: 0 }, blau: { nach: [m, 'rechts'], ueber: [[1.52, .34, TZ + .012], [x + q * 4, y + .125 + q * 4, TZ + .012], [2.38, .36 + q * 3, TZ + .012]], boden: TZ, hang: .2, schatten: 0 } });
  }, { weg: .5, cam: [900, 632, 1.2] });
  Z('14', 'KU.e2k2', k => {
    sachen(k, true); const b = .75 * k.d, m = mb(k, { extra: { aermel: [[0, 1], [.15, 1], [b, 0]] }, arms: krempelt(.05 * Math.sin(k.t * 7)), emo: [[0, 'neutral'], [.35 * k.d, 'smile']], look: [[0, 0, .1], [.5 * k.d, 0, .6]] }), d = ueberDu(k); H.duSchnuere(k, d, blauMit(m));
  }, { weg: .5, cam: [1040, 540, 1.09], mood: 'gemuetlich' });
  Z('15', 'KU.e2k1', k => {
    H.flutsch(k, '15.Flutsch'); abend(k); sachen(k); const u = clamp(k.t / Math.min(.6, .7 * k.d)), e = u * u * (3 - 2 * u);
    const d = H.du(k, [.95, .36], 4, { schnuere: false, legs: 'stand', crouch: .12 * (1 - e), lean: 16 - 5 * e, emo: 'happy', look: [.3, 0], arms: { L: [-.02, .3, 'relax', 0, 'front', undefined, .84], R: [-.02, .34, 'relax', 0, 'front', undefined, .84] } });
    const m = ma(k, { emo: 'smile', look: [0, 0] }); const b = blauMit(m); for (const n in b) if (n === 'brot') b[n].ueber = [[1.45, .4, TZ + .04], ...b[n].ueber]; H.duSchnuere(k, d, b);
  }, { weg: .5 });
  const TUER = ['#649868', '#558759'];
  const schrank = (k, u) => { const x0 = -1.15, x1 = -.75, y = 2.13, z0 = 1.8, z1 = 2.51, V = (x, z, b, h) => [[x, y, z], [x + b, y, z], [x + b, y, z + h], [x, y, z + h]]; viereck(k, V(x0, z0, x1 - x0, z1 - z0), '#5a3b2a', .03); viereck(k, V(x0 + .01, z0 + .34, x1 - x0 - .02, .025), '#c98748', .04);
    for (const [x, z, h, f] of [[-1.0, z0 + .02, .19, '#e8a04a'], [-.87, z0 + .02, .24, '#b8503c'], [-.98, z0 + .37, .2, '#5b8aa0'], [-.85, z0 + .37, .15, '#e8c48a']]) { viereck(k, V(x - .05, z, .1, h), f, .05); viereck(k, V(x - .055, z + h, .11, .03), '#c9ced8', .055); }
    const w = x1 - x0, a = u * 100 * D, ca = Math.cos(a) * w, sa = Math.sin(a) * w, T0 = (q, z) => [x0 + ca * q, y - sa * q, z], fl = (q0, q1, a0, a1) => [T0(q0, a0), T0(q1, a0), T0(q1, a1), T0(q0, a1)]; viereck(k, fl(0, 1, z0, z1), TUER[0], .07); viereck(k, fl(.16, .84, z0 + .07, z1 - .07), TUER[1], .08); };
  Z('16', 'KU.n2', k => {
    k.sfx('creak', .05, .25); abend(k, 1); heft(k); schrank(k, .4 + .6 * clamp(k.t / .4));
    const m = H.mama(k, [-.45, 1.55], 122, { arms: { R: [.62 + .2 * clamp((k.t - .4 * k.d) / .45), -.78 + .6 * clamp((k.t - .4 * k.d) / .45), 'grip', 0, 'front', undefined, .1], L: [.2, .8, 'relax'] }, hold: { R: { p: 'a_faden_paket', y: -20 } } }); const d = H.du(k, [-.42, .12], 62, { schnuere: false, arms: { L: [.05, .8, 'relax', 0, 'front', undefined, .3], R: [.15, .85, 'relax'] }, look: [.4, -.1], emo: 'neutral', tilt: [[0, 0], [.5 * k.d, 0], [.8 * k.d, 5]] });
    m.gel.R.eb = 'vorn'; H.duSchnuere(k, d, { brot: { nach: [m, 'links'], nrB: 3, ueber: [[-.3, .5, .01], [-.35, 1.1, .01]], hang: .3 } }); kissen(k, m);
  }, { weg: .5 });
  Z('17', 'KU.e2k3', k => { // schon auf dem Weg zur Tuer; hinten am Schrank Mama mit dem Knaeckebrot
    H.flutsch(k, '17.Flutsch'); abend(k); heft(k);
    const m = H.mama(k, [-.3, 1.62], -30, { arms: H.HALTEN('L', .3, .7), hold: { L: 'a_faden_paket' }, emo: 'smile', look: [-.4, 0], noblink: true });
    const d = H.du(k, [.22, .24], -34, { schnuere: false, arms: { L: [.34, .12, 'relax', 0, 'front', undefined, .7], R: [.15, .85, 'relax'] }, look: [-.6, .8], pitch: .5, kopf: -14, tilt: [[0, 0], [.45 * k.d, 0], [.8 * k.d, -6]], emo: [[0, 'neutral'], [.5 * k.d, 'annoyed']], noblink: true });
    H.duSchnuere(k, d, { brot: { nach: [m, 'links'], nrB: 3, hang: .5 }, faden: { dick: .2 } });
  }, { weg: .5, cam: [820, 590, 1.12] });
  Z('18', 'KU.e2k8', k => {
    k.sfx('crack', k.at('18.Knäckebrot'), .25);
    flach(k, [2.0, .3, TZ], 0, .24, c => { shape(c, ell(0, 0, 78), '#ffffff', { lw: 6, shW: 8 }); c.beginPath(); ell(0, 0, 56)(c); c.lineWidth = 4; c.strokeStyle = col('#6fa8dc'); c.stroke(); }, .035);
    heft(k); const rau = (i, e) => { const L = []; for (let j = 0; j < 44; j++) { const v = j / 44 * 4, q = Math.floor(v), f = v - q, W = 27, Q = 42, [x, y] = [[-W + 2 * W * f, -Q], [W, -Q + 2 * Q * f], [W - 2 * W * f, Q], [-W, Q - 2 * Q * f]][q], n = (T.rnd(i * 60 + j) - .5) * 2.4; L.push([x + n + e, y + n * .8]); } return poly(L); };
    [[1.92, .32, 14], [2.08, .28, -6]].forEach(([x, y, w], i) => { for (const h of [0, 1]) flach(k, [x, y, TZ + .01 + h * .007], w, .16, c => { shape(c, rau(i, 0), h ? '#ecc88e' : '#b98548', { lw: 3, sh: false, ink: h ? '#8a5a2a' : '#6b4320' }); if (h) for (let a = 0; a < 4; a++) for (let b = 0; b < 6; b++) { c.beginPath(); c.ellipse(-18 + a * 12, -33 + b * 13, 3.6, 2.6, 0, 0, 7); c.fillStyle = col('#c4935a'); c.fill(); c.beginPath(); c.ellipse(-18 + a * 12, -32 + b * 13, 2.4, 1.4, 0, 0, 7); c.fillStyle = col('#dcb276'); c.fill(); } }, .075 + i * .1 + h * .05); });
    flach(k, [2.0, .3, TZ + .004], 0, .24, c => { for (let i = 0; i < 16; i++) { const a = T.rnd(i + 5) * 6.28, q = 44 + T.rnd(i + 40) * 26; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, 1.3 + T.rnd(i) * 1.6, 0, 7); c.fillStyle = col('#c4935a'); c.fill(); } }, .06);
  }, { weg: .5, cam: [[0, 1010, 610, 1.12], [2, 1010, 610, 1.16]] });
};
