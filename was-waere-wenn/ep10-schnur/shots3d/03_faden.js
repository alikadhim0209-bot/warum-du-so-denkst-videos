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
  P.reg('a_faden_stift', c => { line(c, [[-6, 26], [16, -52]], 14); line(c, [[-6, 26], [16, -52]], 8, '#ffd23e'); line(c, [[-6, 26], [-10, 38]], 6); });
  P.reg('a_faden_schaum', (c, o, t) => { for (const [x, y, r] of [[-120, 6, 30], [-76, -8, 38], [-22, -14, 44], [40, -10, 40], [92, 0, 34], [130, 10, 22]]) shape(c, ell(x, y + Math.sin(t * 2 + x) * 2, r, r * .72), '#ffffff', { lw: 5, ink: '#8fa6c8', shW: 8 }); });
  // flach liegendes Ding (Tisch, Boden): Ursprung = Weltpunkt, 400 Einheiten = 1 m, x nach rechts, y nach vorn
  const flach = (k, w, rot, r, male, dz = .1) => { const [x, y, z] = w, a = rot * D, p = k.p3(x, y, z), e = .1, u = k.p3(x + Math.cos(a) * e, y + Math.sin(a) * e, z), v = k.p3(x + Math.sin(a) * e, y - Math.cos(a) * e, z), f = 1 / (e * 400); H.schicht(k, [{ x: p.x, y: p.y, r: r * p.ppm, z: p.z - dz }], c => { c.transform((u.x - p.x) * f, (u.y - p.y) * f, (v.x - p.x) * f, (v.y - p.y) * f, p.x, p.y); male(c); }); };
  const viereck = (k, L, f, dz = .02, o = {}) => { const Q = L.map(p => k.p3(...p)), xs = Q.map(q => q.x), ys = Q.map(q => q.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; H.schicht(k, [{ x: cx, y: cy, r: Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + 6, z: Math.min(...Q.map(q => q.z)) - dz }], c => { shape(c, poly(Q.map(q => [q.x, q.y])), f, { lw: 5, sh: false }); if (o.mehr) o.mehr(c, Q); }); };
  const TZ = .752;
  const heft = (k, w = [1.68, .5, TZ], rot = -84) => flach(k, w, rot, .26, c => { for (const s of [-1, 1]) { shape(c, rr(s < 0 ? -84 : 0, -58, 84, 116, 4), '#fffdf4', { lw: 5, sh: false }); for (let i = 0; i < 5; i++) line(c, [[s < 0 ? -74 : 10, -40 + i * 20], [s < 0 ? -12 : 72 - (i % 2) * 18, -40 + i * 20]], 3, '#a9b8d8'); } });
  const handy = (k, w, rot, an) => flach(k, w, rot, .2, c => { shape(c, rr(-20, -40, 40, 80, 7), '#33344e', { lw: 5, sh: false }); shape(c, rr(-15, -33, 30, 66, 4), an ? '#d3f0ea' : '#59617d', { lw: 2, sh: false }); if (an) { shape(c, ell(0, -10, 9), '#ffc62e', { lw: 2, sh: false }); shape(c, ell(-8, 20, 5), '#e8453c', { lw: 1.5, sh: false }); shape(c, ell(8, 20, 5), '#4fb86a', { lw: 1.5, sh: false }); if (an === 2) for (const d of [-1, 1]) for (const q of [29, 38]) { c.beginPath(); c.moveTo(d * q, -16); c.quadraticCurveTo(d * (q + 6), 0, d * q, 16); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = col('#2a2140'); c.stroke(); } } });

  // ==================== Plaetze und Haltungen ====================
  const KD = { welt: [1.08, .6, 0], blick: 0, z: .46 }, KM = { welt: [2.86, .66, 0], blick: 205, z: .46 };
  const TISCH = { L: [-.02, .3, 'relax', 0, 'front', undefined, .86], R: [-.02, .3, 'relax', 0, 'front', undefined, .86] };
  const du = (k, o = {}) => H.sitz(k, 'du12', KD, { arms: TISCH, ...o });
  const ma = (k, o = {}) => H.sitz(k, 'mama10', KM, { arms: TISCH, ...o });
  const SPUEL = [.16, 1.55, 0];
  const HOCH = [.92, -.42, 'relax', 0, 'front', undefined, .05]; // linke Hand mit dem Nadelkissen, trocken ueber dem Wasser
  // Von hinten malt der Helfer das Nadelkissen nicht (Arm liegt "hinten"): hier von Hand, mit dem einen Faden, der laenger haengt als noetig
  const kissen = (k, m) => { const g = m.gel.R, z = m.ppm / 400, w = Math.sin(k.t * 2.2) * 5; H.schicht(k, [{ x: g.x, y: g.y + 40 * z, r: 120 * z, z: m.z - .12 }], c => { c.translate(g.x, g.y); c.scale(z, z); c.beginPath(); c.moveTo(4, 14); c.bezierCurveTo(16, 44, -10 + w, 62, 6 + w, 118); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = col('#c4c2cc'); c.stroke(); c.save(); c.rotate(g.ang - Math.PI / 2); line(c, [[-23, 0], [23, 0]], 21); line(c, [[-23, 0], [23, 0]], 12, '#f0c9a8'); P.draw(c, 'e10_nadelkissen', { gross: .52 }, 0); c.restore(); }); };
  const spuelt = (k, o = {}) => { const w = Math.sin(k.t * 5.2) * .05; return H.mama(k, SPUEL, 104, { arms: { L: [.12 + w, .5 + w * .6, 'grip', 0, 'front', undefined, .66], R: HOCH }, look: [.1, .6], ...o }); };
  const trocknet = (k, o = {}) => { const w = Math.sin(k.t * 7) * .07; return H.mama(k, SPUEL, 48, { arms: { L: [-.1 + w, .4 + w * .5, 'grip', 0, 'front', undefined, .72], R: [-.16, .4, 'grip', 0, 'front', undefined, .86] }, ...o }); };
  const UEBER = d => [[1.62, .44 - d, TZ + .012], [1.98, .27 - d, TZ + .012], [2.36, .42 - d, TZ + .012]]; // vor der Obstschale ueber die Tischplatte
  const nachMama = m => ({ brot: { nach: [m, 'links'], nrB: 2, ueber: UEBER(0), boden: TZ, hang: .2 } });
  const HAELT = { L: [-.02, .34, 'relax', 0, 'front', undefined, .74], R: [-.1, -.2, 'grip', 0, 'front', undefined, .92] }; // Faden zwischen zwei Fingern der linken Hand
  const K5 = { welt: [.99, .8, 0], blick: 0, z: .46 }; // DU nah (e2k5): eine Handbreit weiter hinten, sonst schneidet der Bildrand die Haare
  const du5 = (k, o = {}) => { const d = H.sitz(k, 'du12', K5, { arms: TISCH, tiefe: -.32, ...o }), K = k.q3.kam, x = K[0] - d.P[0], y = K[1] - d.P[1], l = Math.hypot(x, y); d.z -= .32; d.P = [d.P[0] + x / l * .32, d.P[1] + y / l * .32, d.P[2]]; return d; }; // tiefe verschiebt nur die Tafel: Schnuere mitnehmen
  const hoch = (k, d) => { const K = k.q3.kam, f = H.SN.zurueck(K, d.handR[0], d.handR[1], d.z - .1), e = [f[0] + .06, f[1] - .04, f[2] - .34]; H.duSchnuere(k, d, { faden: { nach: e, ueber: [f], boden: null, hang: .35, rund: .02, dick: .2, enden: ['fluse', 'leer'], verliert: .25 } }); };

  // ==================== 1 Abends, Kueche ====================
  Z('1', 'KU.e2k7', k => {
    k.sfx('splash', .5, .18);
    k.prop('a_faden_schaum', { welt: [.1, 1.98], hoch: .94, s: .8, schatten: 0 });
    spuelt(k); heft(k);
    du(k, { blick: -22, kopf: -14, look: [.1, .7], pitch: .6, arms: { L: [-.02, .5, 'relax', 0, 'front', undefined, .8], R: [-.2 + Math.sin(k.t * 6) * .02, .46, 'grip', 0, 'front', undefined, .82] }, hold: { R: 'a_faden_stift' } });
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
    const m = H.mama(k, [.5, -.62], 172, { extra: { schuerze: 0 }, noblink: true, look: [0, .5], arms: { L: [-.1, .3, 'grip', 0, 'front', undefined, .9], R: [-.3 + .75 * u, .24 - .3 * u, 'grip', 0, 'front', undefined, .8 - .3 * u] } }), h = m.handR;
    k.draw(c => { line(c, [[cx, cy], [(cx + h[0]) / 2, (cy + h[1]) / 2 + 40 * (1 - u)], h], 5, '#8a87a0'); c.save(); c.translate(h[0], h[1]); c.rotate(.5 + u * .5); line(c, [[0, 8], [0, -52]], 10); line(c, [[0, 8], [0, -52]], 5, '#e6e9f2'); c.restore(); });
  }, { weg: [0, .3, 'lin'] });
  Z('1.Sogar', 'KU.n2', k => {
    k.sfx('drip', .6, .22); k.sfx('drip', .6 * k.d, .2);
    k.prop('a_faden_schaum', { welt: [.1, 1.98], hoch: .94, s: .8, schatten: 0 });
    const m = spuelt(k, { kopf: [[0, 0], ['1.Nadelkissen', 0], [k.at('1.Nadelkissen') + .5, -30]], hold: { L: 'a_faden_lappen' } }); kissen(k, m);
  }, { weg: [0, .5, 'lin'] });
  Z('1.überall', 'KU.n2', k => {
    k.prop('a_faden_schaum', { welt: [.1, 1.98], hoch: .94, s: .8, schatten: 0 });
    const m = spuelt(k, { hold: { L: 'a_faden_lappen' } }); kissen(k, m);
  }, { weg: .8, cam: [800, 560, 1.2] });

  // ==================== 2 Der Faden ====================
  Z('2', 'KU.e2k5', k => {
    k.mood('ruhig'); const z = clamp((k.t - .2) / (.4 * k.d)), y = -.02 - .2 * z;
    const d = du5(k, { schnuere: false, arms: { L: HAELT.L, R: [-.1, y, 'grip', 0, 'front', undefined, .92] }, emo: [[0, 'neutral'], [.6 * k.d, 'curious']], look: [[0, .5, .4], [.35 * k.d, .6, .1], [.7 * k.d, .4, .6]], kopf: 8 }); hoch(k, d);
  }, { weg: .5 });
  const LEER = { farbe: 'grau', dick: 0, ende: 'leer', pfad: [[-2000, 0], [-1999, 0]] }; // haelt Abstand zwischen Faden und Brot
  H.bild('2.schon', k => H.handgelenk(k, { seite: 'rechts', ort: '#b98560', nah: [[0, 1.12], [2.5, 1.2]], schnuere: [{ name: 'faden', farbe: 'gruen', dick: .1, ende: 'fluse' }, LEER, LEER, LEER, { name: 'brot', farbe: 'gelb', dick: 1, ende: 'knoten' }] }), { grund: 'creme' });

  // ==================== 3 Rueckblende: mit sieben ====================
  Z('3', 'KU.e2k7', k => {
    const e = .85 * k.d; heft(k, [1.75, .3, TZ], -70);
    const m = H.mama(k, [2.86, .66, 0], 205, { n: 'mama10', extra: { schuerze: 0 }, legs: 'sit', seat: H.sitzhoehe('mama10', .46), arms: { L: [-.1, .42, 'grip', 0, 'front', undefined, .7], R: [-.1, .42, 'grip', 0, 'front', undefined, .7] }, look: [0, .6] });
    H.an(k, m, 'L', 'a_faden_korb', { dx: 0, dy: 40, s: .8 });
    const d = H.du(k, [[0, -.1, .75], [e, .62, .12, 'lin']], -30, { n: 'du7', legs: 'walk', lean: 14, kopf: -12, arms: { L: [-.1, .38, 'grip', 0, 'front', undefined, .8], R: [-.1, .3, 'grip', 0, 'front', undefined, .85] }, look: [.2, .9], pitch: .7, emo: 'curious', schnuere: { faden: { dick: .2, nach: [2.62, .5, .6], ueber: [[1.75, .55, .01], [2.45, .5, .01]] } } });
  }, { mood: 'schleich', tint: '#ffe9c9', weg: [.1, .3, 'lin'] });
  H.bild('3.Mamas', k => { k.sfx('plopp', .15, .35); H.voll(k, 'e10_naehkorb', { blick: 'seite' }); });
  H.bild('3.zweihundert', k => H.voll(k, 'e10_naehkorb', { blick: 'oben', zieh: [[0, 0], [.75 * k.d, 1]] }));

  // ==================== 4 bis 8 Von wem ist der eigentlich? ====================
  Z('4', 'KU.e2k5', k => { // seitlich auf dem Stuhl, nach links zur Spuele
    const d = du5(k, { schnuere: false, blick: -84, arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .7], R: [.42, .02, 'grip', 0, 'front', undefined, .55] }, emo: 'neutral', look: [[0, .1, .5], [.25 * k.d, -.5, 0]], kopf: [[0, 0], [.2 * k.d, 0], [.5 * k.d, -28]] }); hoch(k, d);
  }, { mood: 'gemuetlich', weg: .2 });
  Z('5', 'KU.n2', k => {
    k.sfx('drip', .7 * k.d, .25);
    trocknet(k, { kopf: -22, hold: { R: { p: 'a_faden_teller', s: 1.35, y: -30 }, L: { p: 'a_faden_lappen', s: .8 } }, emo: 'neutral', noblink: true });
  }, { weg: .5, cam: [800, 500, 1.15] });
  Z('6', 'KU.e2k5', k => {
    du5(k, { blick: -84, arms: { L: [.1, .6, 'relax', 0, 'front', undefined, .6], R: [.42, .3, 'open', 0, 'front', undefined, .6] }, emo: [[0, 'deadpan'], [.6 * k.d, 'annoyed']], tilt: [[0, 0], [.5 * k.d, -6]], look: [-.5, 0], kopf: -30 });
  }, { weg: .8, cam: [930, 555, 1.03] });
  Z('7', 'KU.n2', k => {
    k.sfx('squeak', .25, .2);
    trocknet(k, { kopf: 8, hold: { R: { p: 'a_faden_teller', s: 1.35, y: -30 }, L: { p: 'a_faden_lappen', s: .8 } }, look: [0, .6], emo: 'deadpan', noblink: true });
  }, { weg: .1 });
  Z('8', 'KU.e2k5', k => {
    du5(k, { arms: 'crossed', lean: [[0, 0], [.6, -8]], emo: [[0, 'neutral'], [.5 * k.d, 'think']], look: [[0, .4, 0], [.35 * k.d, .5, -.6]], kopf: 24 });
  }, { weg: .5 });
  Z('8.Pferd', 'KU.e2k7', k => {
    const h = .3 * k.d;
    trocknet(k, { welt: SPUEL, blick: undefined, kopf: [[0, 0], [h, 0], [h + .4, 50]], hold: { R: { p: 'a_faden_teller', s: 1.35, y: -30 } }, noblink: true }); heft(k);
    du(k, { blick: -20, arms: TISCH, emo: 'neutral', look: [.8, -.35], kopf: [[0, -30], [.35 * k.d, -8]], noblink: true });
  }, { weg: .8 });

  // ==================== 9 bis 12 Der Aermel ====================
  const krempelt = (v = 0) => ({ L: [.04, .16, 'relax', 0, 'front', undefined, .8], R: [-.46, .36 - v, 'grip', 0, 'front', undefined, .7] });
  Z('9', 'KU.e2k1', k => {
    const a = k.at('9.krempelt'), b = .92 * k.d; heft(k);
    const d = du(k, { look: [.4, .1], emo: 'neutral', schnuere: false });
    const m = ma(k, { extra: { aermel: [[0, 0], [a, 0], [b, 1]] }, arms: krempelt(.06 * Math.sin(k.t * 6)), look: [.2, .7], emo: 'neutral' });
    H.duSchnuere(k, d, nachMama(m));
  }, { weg: [0, .5, 'lin'], cam: [1060, 525, 1.12] });
  H.bild('9.reingestickt', k => H.voll(k, 'e10_stickerei', {}), { mood: 'ruhig', cam: [[0, 940, 540, 1.02], [3, 990, 540, 1.1]] });
  const ZEILE = u => ({ L: [.02, .3, 'relax', 0, 'front', undefined, .84], R: [-.62 + .16 * u, .36 - .04 * u, 'point', 0, 'front', undefined, .74] });
  const ueberDu = (k, o = {}) => H.sitz(k, 'du12', { welt: [.96, .74, 0], blick: 8, z: .46 }, { arms: TISCH, kopf: 22, weich: 3, noblink: true, schnuere: false, ...o });
  const mb = (k, o = {}) => ma(k, { extra: { aermel: 1 }, ...o });
  const ueberMama = (k, o = {}) => mb(k, { weich: 3, talk: false, noblink: true, blick: 150, ...o });
  Z('10', 'KU.e2k2', k => {
    const m = mb(k, { arms: ZEILE(clamp(k.t / (.8 * k.d))), emo: [[0, 'neutral'], [.5 * k.d, 'smile']], look: [[0, 0, .8], [.62 * k.d, 0, .8], [.72 * k.d, 0, 0]] }), d = ueberDu(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [1040, 540, 1.09] });
  Z('10.Dafür', 'KU.e2k3', k => {
    const h = .45 * k.d, d = du(k, { schnuere: false, emo: 'neutral', look: [[0, .3, 0], [h, -.1, .9], [h + .8, .3, 0]], arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .8], R: [-.02, .5, 'relax', 0, 'front', undefined, .84] } });
    handy(k, [1.62, .42, TZ], -80, true);
    const m = ueberMama(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5 });
  Z('10.Und', 'KU.e2k2', k => {
    const m = mb(k, { arms: { L: [-.02, .3, 'relax', 0, 'front', undefined, .84], R: [-.1, .62, 'relax', 0, 'front', undefined, .7] }, emo: [[0, 'neutral'], [.55 * k.d, 'sad']], look: [[0, -.3, .7], [.8 * k.d, -.3, .7]], tilt: [[0, 0], [.5 * k.d, -4]], noblink: true }), d = ueberDu(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [1040, 500, 1.18] });
  Z('11', 'KU.e2k1', k => {
    heft(k); const u = clamp((k.t - .15) / .6), d = du(k, { schnuere: false, look: [.4, .2], emo: [[0, 'neutral'], [.5 * k.d, 'smile']] });
    const m = mb(k, { arms: { L: [.0, .34 - .04 * u, 'open', 0, 'front', undefined, .82 + .14 * u], R: [-.1, .56, 'relax', 0, 'front', undefined, .7] }, lean: [[0, 0], [.7, 6]], emo: 'smile', look: [0, 0], tilt: [[0, 0], [.6 * k.d, 0], [.8 * k.d, 5]] }); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .8, cam: [1000, 520, 1.1] });
  Z('12', 'KU.e2k3', k => {
    const d = du(k, { schnuere: false, emo: [[0, 'happy'], ['12.Versprochen', 'determined']], look: [.3, 0], arms: { L: [.0, .5, 'relax', 0, 'front', undefined, .8], R: [-.3, .28, 'palm', 0, 'front', undefined, .3] }, pitch: [[0, 0], [.2, .5], [.4, 0]] });
    handy(k, [1.62, .42, TZ], -80, false);
    const m = ueberMama(k); H.duSchnuere(k, d, nachMama(m));
  }, { weg: .5, cam: [900, 500, 1.12] });

  // ==================== 13 bis 18 Zupp, Handy, Flutsch, Flutsch ====================
  const blauMit = m => ({ ...nachMama(m), blau: { nach: [m, 'rechts'], ueber: UEBER(.09), boden: TZ, hang: .2 } });
  Z('13', 'KU.e2k1', k => {
    H.zupp(k, '13.Zupp'); const d = du(k, { schnuere: false, look: [.3, .1], emo: 'smile', noblink: true });
    const m = mb(k, { arms: { L: [.02, .34, 'open', 0, 'front', undefined, .88], R: [-.1, .56, 'relax', 0, 'front', undefined, .7] }, emo: 'smile', look: [0, .4], noblink: true }); H.duSchnuere(k, d, blauMit(m));
  }, { weg: .4 });
  Z('13.brummt', 'KU.e2k8', k => {
    k.sfx('rumble', .05, .2); k.sfx('rumble', .55 * k.d, .2); const an = Math.sin(k.t * 9) > -.6, q = an ? Math.sin(k.t * 90) * .006 : 0, u = clamp(k.t / k.d), x = 1.76 + .24 * u, y = .22 - .02 * u;
    const d = du(k, { schnuere: false }), m = mb(k); handy(k, [x + q, y, TZ], -70 + 26 * u + q * 500, an ? 2 : true);
    H.duSchnuere(k, d, { brot: { nach: [m, 'links'], nrB: 2, ueber: [[1.55, .4, TZ + .012], [2.0, .37, TZ + .012], [2.4, .46, TZ + .012]], boden: TZ, hang: .2 }, blau: { nach: [m, 'rechts'], ueber: [[1.52, .34, TZ + .012], [x + q * 4, y + .1 + q * 4, TZ + .012], [2.38, .36 + q * 3, TZ + .012]], boden: TZ, hang: .2 } });
  }, { weg: .5, cam: [900, 632, 1.2] });
  Z('14', 'KU.e2k2', k => {
    const b = .75 * k.d, m = mb(k, { extra: { aermel: [[0, 1], [.15, 1], [b, 0]] }, arms: krempelt(.05 * Math.sin(k.t * 7)), emo: [[0, 'neutral'], [.35 * k.d, 'smile']], look: [[0, 0, .1], [.5 * k.d, 0, .6]] }), d = ueberDu(k); H.duSchnuere(k, d, blauMit(m));
  }, { weg: .5, cam: [1040, 540, 1.09], mood: 'gemuetlich' });
  Z('15', 'KU.e2k1', k => {
    H.flutsch(k, '15.Flutsch'); const d = H.du(k, [[0, 1.1, .5], [.8 * k.d, .98, .28]], [[0, 0], [.8 * k.d, 20]], { schnuere: false, legs: 'stand', crouch: .5, lean: 10, emo: 'happy', look: [.3, 0], arms: { L: [.3, .66, 'relax', 0, 'front', undefined, .4], R: [.1, .5, 'relax', 0, 'front', undefined, .7] } });
    const m = ma(k, { emo: 'smile', look: [0, 0] }); const b = blauMit(m); for (const n in b) b[n].ueber = [[1.4, .34, TZ + .05], ...b[n].ueber]; H.duSchnuere(k, d, b);
  }, { weg: .5 });
  const schrank = (k, u) => { const x0 = -1.16, x1 = -.74, y = 2.13, z0 = 1.79, z1 = 2.51; viereck(k, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#6b4a3a', .03); const w = .42, a = u * 100 * D, X = x0 + Math.cos(a) * w, Y = y - Math.sin(a) * w; for (const [z, f] of [[z0 + .04, '#ffc62e'], [z0 + .38, '#5fb0d8']]) viereck(k, [[x0 + .05, y, z], [x1 - .08, y, z], [x1 - .08, y, z + .2], [x0 + .05, y, z + .2]], f, .05); viereck(k, [[x0, y, z0], [X, Y, z0], [X, Y, z1], [x0, y, z1]], '#5fae8a', .07); };
  Z('16', 'KU.n2', k => {
    k.sfx('creak', .05, .25); schrank(k, .4 + .6 * clamp(k.t / .4));
    H.mama(k, [-.45, 1.55], 122, { arms: { R: [.62 + .2 * clamp((k.t - .4 * k.d) / .45), -.78 + .6 * clamp((k.t - .4 * k.d) / .45), 'grip', 0, 'front', undefined, .1], L: [.2, .8, 'relax'] }, hold: { R: { p: 'a_faden_paket', y: -20 } } });
  }, { weg: .5 });
  Z('17', 'KU.e2k3', k => { // schon auf dem Weg zur Tuer; hinten am Schrank Mama mit dem Knaeckebrot
    H.flutsch(k, '17.Flutsch');
    const m = H.mama(k, [-.75, 1.45], -20, { arms: H.HALTEN('L', .3, .7), hold: { L: 'a_faden_paket' }, emo: 'smile', look: [.4, 0], noblink: true });
    const d = H.du(k, [1.62, 1.5], -46, { schnuere: false, arms: { L: [.86, -.2, 'relax', 0, 'front', undefined, .3], R: [.15, .85, 'relax'] }, look: [-.8, .3], kopf: -26, tilt: [[0, 0], [.45 * k.d, 0], [.8 * k.d, -6]], emo: [[0, 'neutral'], [.5 * k.d, 'annoyed']], noblink: true });
    H.duSchnuere(k, d, { brot: { nach: [m, 'links'], hang: .5 }, faden: { dick: .2 } });
  }, { weg: .5 });
  Z('18', 'KU.e2k8', k => {
    k.sfx('crack', k.at('18.Knäckebrot'), .25);
    flach(k, [2.0, .3, TZ], 0, .24, c => { shape(c, ell(0, 0, 78), '#ffffff', { lw: 6, shW: 8 }); c.beginPath(); ell(0, 0, 56)(c); c.lineWidth = 4; c.strokeStyle = col('#6fa8dc'); c.stroke(); }, .25);
    for (const [x, y, w] of [[1.92, .32, 14], [2.08, .28, -6]]) for (let h = 0; h < 5; h++) flach(k, [x, y, TZ + .01 + h * .004], w, .16, c => { shape(c, rr(-24, -40, 48, 80, 5), h < 4 ? '#a8743a' : '#d9a765', { lw: 4, sh: false, ink: h && h < 4 ? '#a8743a' : INK }); if (h > 3) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(-14 + i * 14, -30 + j * 15, 2.8, 0, 7); c.fillStyle = col('#a8743a'); c.fill(); } }, .3 + h * .004);
  }, { weg: .5, cam: [[0, 1010, 610, 1.12], [2, 1010, 610, 1.16]] });
};
