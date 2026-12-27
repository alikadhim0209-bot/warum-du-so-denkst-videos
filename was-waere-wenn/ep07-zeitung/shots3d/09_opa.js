// Kapitel 9 "opa": Opas Kegelbahn ist zu, er ist ab heute gut drauf, und zwar auf allem. Jule kommt mit Leiter und zwei Decken.
// Marktplatz: DU steht rechts vom Brunnen, Jule zwischen Brunnen und DU, Rathaus immer links. DU guckt Jule nie an.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 9), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, clamp, shade } = T;
  // Licht am Markt wird von Schnitt zu Schnitt dunkler, nie im Shot
  const L6 = '#e8e8f8', L7 = '#dadef5', L9 = '#cad0f0', NACHT = '#b9c0ea';
  const OPAD = [-16.0, -2.6, 8.62], DUP = [2.5, -1.05, 0], JUP = [1.42, -1.7, 0];

  // ---------- Requisiten ----------
  P.reg('e7b_09_muetze', c => { // Schiebermuetze, Ursprung = Griff am Schirm
    c.translate(0, -30); shape(c, smooth([[-58, 14], [-54, -20], [-14, -42], [36, -34], [58, -4], [50, 18], [0, 24]]), '#8a5a3a', { lw: 7, shW: 14 }); shape(c, smooth([[-66, 12], [-30, 8], [-14, 24], [-40, 34], [-72, 28]]), '#6d4429', { lw: 6, sh: false }); line(c, [[-6, -40], [-2, 20]], 4, '#6d4429'); shape(c, ell(-2, -40, 7, 5), '#6d4429', { lw: 4, sh: false }); });
  P.reg('e7b_09_leiter', (c, o) => { // zusammengeschobene Schiebeleiter, waagrecht, Ursprung = Auflage auf der Schulter
    const a = -450, b = 295; for (const [v, f] of [[-26, '#a9713a'], [0, '#d9a05a']]) { for (let i = 0; i < 9; i++) { const x = a + 60 + i * 80 + (v ? 26 : 0); line(c, [[x, v - 34], [x, v + 34]], 20); line(c, [[x, v - 34], [x, v + 34]], 9, shade(f, .12)); } for (const d of [-34, 34]) { line(c, [[a + (v ? 30 : 0), v + d], [b + (v ? 30 : 0), v + d]], 25); line(c, [[a + (v ? 30 : 0), v + d], [b + (v ? 30 : 0), v + d]], 13, f); } } });
  P.reg('e7b_09_decken', c => { // zwei gefaltete Wolldecken uebereinander, Ursprung = Mitte; rot #c9553a und blau #3f6fae wie e7_decke (Kapitel 18)
    for (const [y, f] of [[44, '#d9573a'], [-44, '#3f74bd']]) { if (y < 0) for (let i = 0; i < 7; i++) line(c, [[-134, y - 32 + i * 11], [-156, y - 34 + i * 11.6]], 7, '#fff0d8'); shape(c, rr(-138, y - 42, 276, 84, 34), f, { lw: 9, shW: 20 }); for (const x of [-92, -66]) line(c, [[x, y - 36], [x, y + 36]], 12, '#fff0d8'); line(c, [[-44, y - 13], [104, y - 13]], 5, shade(f, -.3)); line(c, [[-44, y + 14], [104, y + 14]], 5, shade(f, -.3)); line(c, [[104, y - 13], [112, y], [104, y + 14]], 5, shade(f, -.3)); } });
  // ausgezogene Leiter in der Welt, von unten nach oben
  const leiter = (k, u, o) => { const a = k.p3(...u), b = k.p3(...o), m = (a.ppm + b.ppm) / 2; k.draw(c => { const n = 20, q = .2, wx = m * q; const p = (t, d) => [a.x + (b.x - a.x) * t + d * wx, a.y + (b.y - a.y) * t]; for (let i = 1; i < n; i++) { line(c, [p(i / n, -1), p(i / n, 1)], 4.4); line(c, [p(i / n, -1), p(i / n, 1)], 2, '#d9a05a'); } for (const d of [-1, 1]) { line(c, [p(0, d), p(1, d)], 6.5); line(c, [p(0, d), p(1, d)], 3.2, '#d9a05a'); } }); };

  // ---------- Figuren ----------
  const kugelSchoss = (c, i) => { const U = H.mass('opasteht').U, s = Math.sin(i.dreh * Math.PI / 180); c.save(); c.translate(i.hip[0] + s * 104, i.hip[1] - 10); c.scale(U * 1.12, U * 1.12); P.draw(c, 'e7_kugel', { roll: 20 }); c.restore(); };
  const SOFA = { welt: [-1.2, 1.38, 0], blick: -16, z: .55 };
  // Jule mit Leiter auf der Schulter (Bildseite links) und zwei Decken unterm anderen Arm
  // Leiter auf der hinteren Schulter, zwei Decken unterm vorderen Arm
  const TRAG = { L: [-.04, .62, 'relax', 0, 'front', undefined, .42], R: [0, .24, 'grip', 0, 'front', undefined, .5] }, RUECK = { L: TRAG.L, R: [-.1, .42, 'grip', 0, 'front', undefined, .4] };
  const DECK = 1.05;
  const beladen = (k, welt, blick, o = {}) => { const { extra, kipp = 13, ...q } = o, U = H.mass('jule14z').U;
    return H.jule(k, welt, blick, { arms: TRAG, extra: { tasche: 1, ...(extra || {}) },
      behind: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 26); c.rotate(kipp * Math.PI / 180); c.scale(U, U); P.draw(c, 'e7b_09_leiter', {}); c.restore(); },
      nah: (c, i) => { const w = i.dreh * Math.PI / 180; c.save(); c.translate((i.hip[0] + i.neck[0]) / 2 - Math.cos(w) * 30 + Math.sin(w) * 40, i.hip[1] - 48); c.scale(U * DECK, U * DECK); P.draw(c, 'e7b_09_decken'); c.restore(); }, ...q }); };

  // Laternen am Markt (nur MA.a_tot): u = Weg der Fahrt (0 bis .5), an = Sekunden, ab denen die sechs Lichter brennen; 9 = noch aus
  const LAT = [[962, 519, 1.5, 951, 520], [36, 627, 1, 9, 626], [602, 614, 1, 591, 614], [932, 608, 1, 919, 608], [1070, 612, 1, 1058, 610], [1406, 622, 1, 1400, 622]];
  const laternen = (k, u, an = [0, 0, 0, 0, 0, 0]) => k.draw(c => LAT.forEach(([x0, y0, s, x1, y1], i) => { const x = x0 + (x1 - x0) * u * 2, y = y0 + (y1 - y0) * u * 2, t0 = an[i], v = t0 ? clamp((k.t - t0) / .12) : 1, fl = v >= 1 || v > .3 && v < .6;
    if (!fl) { c.fillStyle = '#57557a'; c.beginPath(); for (const [a, b] of [[-7.8, -10], [7.8, -10], [6.4, 13], [-6.4, 13]]) c.lineTo(x + a * s, y + b * s); c.closePath(); c.fill(); } else { const r = 95 * s, g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,226,150,.75)'); g.addColorStop(.35, 'rgba(255,200,110,.28)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }));

  // ---------- Wohnzimmer ----------
  const uhrWO = k => { H.uhr(k, [-.42, 2.44, 2.29], 6, 0, .195, { art: 'wand' }); }; // deckt die gemalte Uhr (drei Uhr) zu
  Z(1, 'WO.e2w1', k => {
    H.sitz(k, 'opasteht', SOFA, { emo: 'sad', sp: { h: 1.6 }, look: [.1, .7], pitch: .3, tiefe: -.2, front: kugelSchoss, arms: [[0, { L: [-.05, .52, 'relax', 0, 'front', undefined, .74], R: [-.02, .33, 'relax', 0, 'front', undefined, .3] }], [.7, { L: [-.05, .52, 'relax', 0, 'front', undefined, .74], R: [.02, .37, 'relax', 0, 'front', undefined, .48] }], [1.4, { L: [-.05, .52, 'relax', 0, 'front', undefined, .74], R: [-.02, .33, 'relax', 0, 'front', undefined, .3] }], [2.1, { L: [-.05, .52, 'relax', 0, 'front', undefined, .74], R: [.02, .37, 'relax', 0, 'front', undefined, .48] }]] });
  }, { mood: 'gemuetlich', weg: [0, .7, 'lin'], scharf: [4, 4] });
  Z([1, 'Kegelbahn'], 'WO.e2w1', k => {
    H.sitz(k, 'opasteht', SOFA, { emo: 'sad', sp: { h: 1.6 }, tiefe: -.2, noblink: true, look: [[.3, .1, .8], [1.2, .9, .8]], pitch: .3, arms: { L: [-.1, .7, 'relax', 0, 'front', undefined, .55], R: [-.1, .7, 'relax', 0, 'front', undefined, .55] } });
    // rollt vom Schoss, faellt frei (0,56 m = 0,34 s), kommt auf .42 auf (Geraeusch), ein kleiner Hopser, rollt aus
    k.prop('e7_kugel', { welt: [[0, -.98, 1.22, 0], [.08, -.94, 1.19, 0, 'fall'], [.42, -.6, 1.02, 0, 'lin'], [2.2, .75, .8, 0, 'steig']], hoch: [[0, .56], [.08, .56], [.42, 0, 'fall'], [.51, .04, 'steig'], [.6, 0, 'fall']], roll: [[0, 20], [.42, 90, 'fall'], [2.2, 800, 'steig']], breit: .12 });
    k.sfx('slide_down', .1, .15); k.sfx('thud', .42, .35);
  }, { weg: .7, scharf: [4, 4] });
  Z([1, 'Also'], 'DR.block', k => {
    H.voll(k, 'e7_hand', { wer: 'du', art: 'stift', s: 1.15, x: [[0, 800], [.22, 805], [.42, 850], [.62, 905], [.82, 955], [1.1, 985]], y: [[0, 505], [.22, 480], [.42, 510], [.62, 484], [.82, 512], [1.1, 490]] }); k.sfx('zip', .12, .18);
  }, { cam: [1000, 560, 1.12], weg: .5 });
  Z([1, 'Opa', 2], 'DR.block', k => { H.satz(k, 1, ['Opa', 2], 'drauf', { s: 1 + .009 * k.t }); }, { weg: .5, off: -.12, cam: [[0, 960, 540, 1], [3.6, 960, 540, 1.06, 'lin']] });

  Z(2, 'WO.woh2', k => {
    const hoch = 2.15; uhrWO(k);
    A(k, 'opasteht', [-2.84, .5, 0], -8, { tiefe: -.4, noblink: true, seat: H.sitzhoehe('opasteht', 2.26), legs: 'sit', dangle: true, swing: .7, emo: 'happy', kopf: 12, schatten: 0, sp: { h: 1.38 }, arms: { L: [.12, .82, 'relax', 0, 'front', undefined, .2], R: [.12, .82, 'relax', 0, 'front', undefined, .2] } });
    A(k, 'papap', [[0, .4, .82, 0], [1.75, -1.75, .3, 0, 'lin']], [[0, 186], [1.75, 186], [2.2, 180]], { legs: [[0, 'walk'], [1.75, 'stand']], look: [[0, -.2, 0], [.8, -.2, -.1], [1.3, -.4, -.9]], emo: 'tired', arms: [[0, 'walk'], [1.75, 'down'], [hoch, { L: [.12, -.7, 'open', 0, 'front', undefined, .55], R: [.12, -.7, 'open', 0, 'front', undefined, .55] }]] });
    k.sfx('creak', .25, .3);
  }, { weg: [0, .8, 'lin'], off: .8 }); // der Zettel bleibt nach "drauf" gut eine Sekunde stehen
  Z([2, 'hebt'], 'WO.woh4', k => {
    uhrWO(k);
    // Papa traegt Opa quer durchs Bild und senkt ihn dabei ab; er haelt ihn unter den Armen, Opas Beine baumeln
    const a = H.vor(k, 2.9, -1.5, 0), b = H.vor(k, 2.9, 1.1, 0), u = k.t / k.d, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = .74 - .16 * u, T2 = { L: [.1, -.42, 'grip', 0, 'front', undefined, .62], R: [.1, -.42, 'grip', 0, 'front', undefined, .62] };
    A(k, 'papap', [[0, a[0], a[1], 0], [k.d, b[0], b[1], 0, 'lin']], 12, { legs: 'walk', arms: T2, emo: 'tired', noblink: true, look: [.3, -.5] });
    A(k, 'opasteht', [x + .56, y - .1, z], 12, { legs: 'stand', rot: [[0, 5], [k.d, -5, 'lin']], arms: 'down', schatten: 0, emo: 'happy' }); k.sfx('whoosh', .1, .18);
  }, { weg: .5, scharf: [2.9, 5] });
  Z(3, 'WO.woh2', k => {
    uhrWO(k);
    const w = [-1.15, .9], m = H.mass('papap'), z = (m.sp.h || m.B.h) * (m.B.leg + m.B.th) / T.unitsTall(m.B);
    // sitzt auf den Schultern: Rumpf hinter Papas Kopf, Beine haengen vorn herunter, Papa haelt sie fest
    A(k, 'opasteht', [w[0] - .05, w[1] + .1, z - .16], -36, { schatten: 0, emo: 'happy', noblink: true, arms: { L: [.5, .3, 'open', 0, 'front', undefined, .1], R: [.5, .3, 'open', 0, 'front', undefined, .1] } });
    const beine = (c, i) => { const a = i.dreh * Math.PI / 180, z = Math.cos(a), s = Math.sin(a); for (const d of [-1, 1]) { const x = i.neck[0] + d * 50 * z + s * 26, y = i.neck[1]; T.tube(c, [x, y - 30], [x + d * 4, y + 60], [x + d * 6, y + 165], 58, '#6b5a4b'); } };
    const schuhe = (c, i) => { const a = i.dreh * Math.PI / 180, z = Math.cos(a), s = Math.sin(a); for (const d of [-1, 1]) { const x = i.neck[0] + d * 50 * z + s * 26, y = i.neck[1]; c.save(); c.translate(x + d * 6, y + 182); c.scale(1.25, 1.25); shape(c, smooth([[-26, -14], [24, -14], [44 * (s < -.2 ? -1 : d * z > 0 || s > .2 ? 1 : -1), 6], [26, 18], [-26, 18]]), '#a8573a', { lw: 7, shW: 8 }); c.restore(); } };
    A(k, 'papap', [...w, 0], -36, { emo: 'deadpan', look: [0, 0], noblink: true, nah: beine, front: schuhe, arms: { L: [-.02, .5, 'grip', 0, 'front', undefined, .5], R: [-.02, .5, 'grip', 0, 'front', undefined, .5] } }); k.sfx('plopp', .1, .3);
  }, { weg: .9, cam: [860, 450, 1.2] });

  // ---------- Garage ----------
  Z(4, 'ST.t_garage', k => {
    const h = (a, b) => ({ L: [.18, .93, 'relax'], R: [a, b, 'grip', 0, 'front', undefined, 0] });
    A(k, 'opasteht', [-3.9, 6.9, 2.5], -76, { emo: 'happy', arms: [[0, h(1, -.35)], [.45, h(.72, -.78)], [.9, h(1, -.35)], [1.35, h(.72, -.78)], [1.8, h(1, -.35)]], hold: { R: H.halt('opasteht', 'e7b_09_muetze', { s: 1.1 }) } });
  }, { weg: .5, cam: [718, 400, 1.36] });

  // ---------- Rathaus ----------
  const oben = (k, o = {}) => A(k, 'opasteht', OPAD, -8, { tiefe: -.3, emo: 'happy', ...o });
  // in den Totalen steht Opa etwas groesser und kraeftiger umrandet auf dem First, mit hellem Schein vor dem Himmel, damit man ihn sofort findet
  const fern = (k, o = {}) => { const p = k.p3(OPAD[0], OPAD[1], OPAD[2] + 1.15), r = p.ppm * 1.9; k.draw(c => { const g = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, r); g.addColorStop(0, 'rgba(255,226,180,.55)'); g.addColorStop(.45, 'rgba(255,205,170,.26)'); g.addColorStop(1, 'rgba(255,190,160,0)'); c.fillStyle = g; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }); return oben(k, { sp: { h: 2.15 }, strich: 1.3, ...o }); };
  const zeig = { L: [.18, .93, 'relax'], R: [.86, -.12, 'point', 0, 'front', undefined, .5] }, runter = { L: [.18, .93, 'relax'], R: [.2, .93, 'relax', 0, 'front', undefined, .12] }, schirm = { L: [.18, .93, 'relax'], R: [.5, -.74, 'open', 0, 'front', undefined, .12] };
  Z([4, 'Abends'], 'MA.a_tot', k => { laternen(k, 0, [9, 9, 9, 9, 9, 9]); fern(k, { arms: schirm }); }, { weg: 0, cam: [[0, 700, 400, 1.36], [1.1, 620, 350, 1.56, 'lin']] });
  Z([4, 'Rathaus'], 'MA.a_dach', k => { oben(k, { arms: schirm, look: [.5, 0] }); k.sfx('wind', 0, .25); }, { weg: .2, cam: [820, 560, 1.38] });
  Z(5, 'MA.a_dach', k => { oben(k, { arms: [[0, schirm], [.2, zeig]], look: [.7, 0] }); }, { weg: [.2, .75, 'lin'], cam: [900, 540, 1.06] });
  Z([5, 'Hat'], 'MA.a_dach', k => { oben(k, { arms: [[0, zeig], [.45, runter]], look: [.6, 0], noblink: true }); }, { weg: .75, cam: [800, 545, 1.42] });
  Z(6, 'MA.a_tot', k => {
    laternen(k, 0, [.25, .5, .7, .9, 1.05, 1.2]);
    fern(k, { emo: 'cold', arms: [[0, 'down'], [.55, 'hug']], dx: [[0, 0], [.95, 0], [1.02, 1.5], [1.09, -1.5], [1.16, 1.5], [1.23, -1.5], [1.3, 0]] });
    k.sfx('wind', 0, .3); k.sfx('shiver', .8, .25);
  }, { weg: 0, cam: [[0, 640, 360, 1.5], [1.85, 620, 350, 1.56, 'lin']], mood: 'ruhig', tint: L6 });

  // ---------- Am Brunnen ----------
  Z(7, 'MA.a_brunnen', k => { H.du(k, DUP, 212, { look: [-.5, -.7], arms: H.abwinken(k.w('bis')) }); }, { tint: L7, weg: [0, .35, 'lin'], cam: [1180, 560, 1.12], scharf: [6, 4] });
  Z(8, 'MA.a_tot', k => {
    laternen(k, .3);
    fern(k, { arms: 'hug' }); H.du(k, DUP, 180, { look: [-.4, -.6] });
    beladen(k, [[0, -3.6, -4.6, 0], [k.d, -2.2, -3.6, 0, 'lin']], 34, { legs: 'walk' });
  }, { tint: L7, weg: .3 });
  Z([8, 'Mit'], 'MA.a_brunnen', k => {
    H.du(k, DUP, 205, { look: [[0, -.5, -.6], [.6, -.5, -.6], [.9, -.35, .9]] });
    beladen(k, [[0, .45, -3.4, 0], [.7, ...JUP, 'lin']], [[0, 25], [.6, 25], [1.2, -20]], { legs: [[0, 'walk'], [.7, 'stand']] });
  }, { tint: L7, weg: .4, mood: 'traurig', scharf: [6, 4] });
  Z(9, 'MA.a_brunnen', k => { H.du(k, DUP, 212, { look: [-.1, 1.4], pitch: .5, tilt: -7 }); beladen(k, JUP, 0); }, { tint: L9, weg: .4, cam: [1240, 640, 1.2], scharf: [6, 4] });
  Z(10, 'MA.a_brunnen', k => {
const u = k.kf([[0, 14], [.55, 14], [.8, -8], [1, 0]]); beladen(k, JUP, -52, { extra: { tief: u }, arms: [[0, TRAG], [.2, RUECK], [.95, TRAG]] }); k.sfx('creak', .6, .1);
  }, { tint: L9, weg: [.4, .7, 'lin'], cam: [1050, 680, 1.25], scharf: [6, 4] });
  Z(11, 'MA.a_tot', k => {
    laternen(k, .5);
    fern(k, { arms: 'hug' }); beladen(k, JUP, 40, {});
    H.du(k, [[0, ...DUP], [.3, ...DUP], [k.d, 3.4, .05, 0, 'lin']], 222, { legs: [[0, 'stand'], [.3, 'walk']], arms: [[0, 'down'], [.3, 'walk']], look: [-.6, .5] });
  }, { tint: NACHT, weg: .5 });
  Z(12, 'MA.a_brunnen', k => { beladen(k, JUP, -30, { look: [.5, 0], noblink: true }); }, { tint: NACHT, weg: .7, cam: [1050, 680, 1.36], scharf: [6, 4] });
  Z(12, 'MA.a_tot', k => {
    laternen(k, .5);
    fern(k, { arms: 'hug' }); const u = [-11.7, -4.0, 0], o = [-13.35, -4.0, 6.6]; leiter(k, u, o);
    H.jule(k, [[0, -11.75, -4.05, 1.0], [k.d + .5, -12.15, -4.05, 2.6, 'lin']], 180, { legs: 'walk', freq: 1.6, schatten: 0, arms: { L: [.2, -.3, 'grip', 0, 'front', undefined, .5], R: [.2, -.1, 'grip', 0, 'front', undefined, .5] }, extra: { tasche: 1 }, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 92); c.scale(.95, .95); P.draw(c, 'e7b_09_decken'); c.restore(); }, sp: { h: 1.95 }, strich: 1.3 });
    H.du(k, [[0, 3.4, .1, 0], [1.4, 5.8, 3.0, 0, 'lin']], 51, { legs: 'walk', arms: 'walk' }); k.sfx('wind', .1, .3);
  }, { off: .9, tint: NACHT, weg: .5, cam: [[0, 925, 520, 1.04], [.25, 925, 520, 1.04], [1.05, 640, 370, 1.5], [1.6, 630, 365, 1.53, 'lin']] });
};
