// Kapitel 22 loslassen, Haelfte a (Z1 bis Z13): zitternde Haende, Arme durch den Schlitz, falsches Loch, Gruen wird duenn
module.exports = (H, D, T, S) => { const { Z } = H, { shape, smooth, rr, line, ell, tube, hand, clamp, INK } = T, R2 = require('../../engine/rig2');
  const h = (x, y, f, w = 0) => [x, y, 'grip', w, 'front', undefined, f];
  const GRIFF = { L: h(.02, .07, .72), R: h(0, .13, .88) };                       // beide Haende um DUs Gelenke
  const BASIS = { blick: 180, kopf: 26, noblink: true };
  const M = (m = {}) => ({ ...BASIS, arms: GRIFF, sp: { short: 1 }, ...m, extra: { schlaufe: 0, aermel: 0, ...(m.extra || {}) } });
  const du = (o = {}) => ({ emo: 'neutral', schatten: 0, noblink: true, schnuere: { ohne: ['faden', 'mama'], pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } }, ...o });
  // Mamas Finger schliessen sich vorn um DUs Gelenke (der Arm der Figur liegt dahinter). faust 0..2, los verschiebt den Einsatz
  const HAUT = require('../cast.js').mama10s.skin;
  const finger = (k, a, n = 2, u = [1, 1]) => { if (!a) return; const A = a.gel.L, B = a.gel.R, q = a.ppm, cx = Math.cos(A.ang), sy = Math.sin(A.ang), oben = Math.min(A.y, B.y) - A.aw * .56, unten = Math.max(A.y, B.y) + A.aw * .5, h = unten - oben;
    for (let i = n - 1; i >= 0; i--) { const v = u[i]; if (v < .06) continue; const [X, Y] = platz(a, i), b = .0235 * q; H.schicht(k, [{ x: X, y: Y, r: h * .95, z: a.z - (i ? .3 : .13) }], c => { c.translate(X, Y); c.rotate(A.ang + (i ? .05 : -.04)); for (let j = 0; j < 4; j++) { const x = (j - 1.5) * b * .96, l = (h * (.86 - Math.abs(j - 1.4) * .06) + b * .3) * v, y1 = h * .5 + b * (.2 - Math.abs(j - 1.3) * .1); shape(c, rr(x - b / 2, y1 - l, b, l, b / 2), HAUT, { lw: Math.max(3.5, b * .17), shW: b * .25 }); } }); } };
  const platz = (a, i) => { const A = a.gel.L, B = a.gel.R, d = (i ? .185 : .075) * a.ppm; return [A.x - Math.cos(A.ang) * d, (Math.min(A.y, B.y) + Math.max(A.y, B.y)) / 2 - Math.sin(A.ang) * d]; };
  // Mamas naher Arm: Ellbogen tief, Unterarm von unten an DUs Gelenk (mund 0) oder mit dem Finger vor die Lippen (mund 1). Aermel hochgekrempelt
  const naherArm = (k, a, p, mund = 0, tief = 0) => { if (!p.s) return null; const q = a.ppm, w = p.aw * .74, [gx, gy] = platz(a, 1), z = a.z - .02, u = T.EASE.io(clamp(mund)), L = (.29 - .08 * u) * q, L2 = (.29 + .03 * u) * q, A0 = [gx + .02 * q, gy + (.04 + .13 * tief) * q], M1 = [p.m[0] + .062 * q, p.m[1] + .14 * q], b = [A0[0] + (M1[0] - A0[0]) * u - Math.sin(u * Math.PI) * .03 * q, A0[1] + (M1[1] - A0[1]) * u], dx = b[0] - p.s[0], dy = b[1] - p.s[1], d = Math.min(Math.hypot(dx, dy), (L + L2) * .98), m1 = (d * d + L * L - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L * L - m1 * m1)), e = [p.s[0] + dx / d * m1 + dy / d * h, p.s[1] + dy / d * m1 - dx / d * h], ang = Math.atan2(b[1] - e[1], b[0] - e[0]);
    H.schicht(k, [p.s, e, b].flatMap((v, i, l) => i ? [.25, .5, .75, 1].map(t => ({ x: l[i - 1][0] + (v[0] - l[i - 1][0]) * t, y: l[i - 1][1] + (v[1] - l[i - 1][1]) * t, r: .075 * q, z })) : [{ x: v[0], y: v[1], r: .08 * q, z }]).concat([{ x: b[0] + Math.cos(ang) * .06 * q, y: b[1] + Math.sin(ang) * .06 * q, r: .17 * q, z }]), c => { const o = { lw: Math.max(3, .0085 * q) }, m = (f, g, t) => [f[0] + (g[0] - f[0]) * t, f[1] + (g[1] - f[1]) * t];
      hand(c, u > .12 ? 'point' : tief > .3 ? 'open' : 'fist', b[0] + Math.cos(ang) * .02 * q, b[1] + Math.sin(ang) * .02 * q, u > .12 ? ang + .42 * u : ang, -1, q * .0021, HAUT); tube(c, p.s, e, b, w, HAUT, o); const t0 = m(p.s, e, .82); tube(c, p.s, m(p.s, e, .4), t0, p.aw * 1.04, '#c2334d', o); c.save(); c.translate(...t0); c.rotate(Math.atan2(e[1] - p.s[1], e[0] - p.s[0])); shape(c, rr(-.012 * q, -p.aw * .6, .03 * q, p.aw * 1.2, .01 * q), '#a62a42', { lw: o.lw, sh: false }); c.restore(); });
    return { x: b[0] + (e[0] - b[0]) * .26, y: b[1] + (e[1] - b[1]) * .26, ang, aw: w * .95, eb: 'vorn' }; };
  const inv = (m, x, y) => { const d = m.a * m.d - m.b * m.c, X = x - m.e, Y = y - m.f; return [(X * m.d - Y * m.c) / d, (Y * m.a - X * m.b) / d]; };
  const merk = (k, p, m) => { const basis = k.ctx.getTransform(), um = (c, X, Y) => { const g = c.getTransform(), v = [g.a * X + g.c * Y + g.e, g.b * X + g.d * Y + g.f]; return c.canvas === k.ctx.canvas ? inv(basis, ...v) : v; }, f0 = m.front;
    return { ...m, front(c, i) { if (f0) f0.call(this, c, i); p.s = um(c, ...i.aR.s); const g = c.getTransform(); p.aw = i.B.aw * Math.hypot(g.a, g.b) / (c.canvas === k.ctx.canvas ? Math.hypot(basis.a, basis.b) : 1); }, overHead(c) { p.m = um(c, ...R2.kugel(R2.gesicht((this.dreh || 0) + (this.kopf || 0)), 156)(0, 74)); } }; };
  const szene = (k, d = {}, m = {}, o = {}) => { const { faust = 2, schnur = {}, zu = [1, 1], mund = 0, nah = 1, tief = 0, ...q } = o, p = {}, mm = M(m), r = D.arme(k, { n: 2, koerper: d ? du(d) : 0, mama: merk(k, p, nah ? { ...mm, arms: { L: mm.links || h(.02, .16, .58), R: [0, -.9, 'fist', 0, 'weg', undefined, .1] } } : mm), ...q, schnur: false, arme: { x: .33, z: .85 } }), g = nah ? naherArm(k, r.a, p, mund, tief) : null; finger(k, r.a, faust, zu); if (g) r.m.gel.R = g; r.koerper = d && k._du.length ? k._du[k._du.length - 1].fig : null;
    H.schnur(k, [r.a, 'rechts'], mund === 0 && o.mund === undefined ? [r.m, 'links'] : [.47, -.1, .7], { farbe: 'gruen', dick: 2, schatten: 0, enden: ['knoten', o.mund === undefined ? 'band' : 'leer'], ueber: LOSE, ...schnur }); return r; };
  // Schweif und Schnuere draussen
  const wehe = (k, d, P0) => { const w = q => .06 * Math.sin(k.wt * 9 - q * 2.2), P1 = P0.map(([x, y, z], i) => [x, y, z + w(i + 1) * (1 + i * .4)]); if (d) H.schweif(k, d, { nach: P1[P1.length - 1], ueber: P1.slice(0, -1), boden: null, schatten: 0 }); };
  const DREI = [['pferd', 'orange'], ['leine', 'gelb'], ['jule', 'orange']];
  const OHNE = { ohne: ['faden', 'mama', 'pferd', 'leine', 'jule'] };
  // wie H.schnur, aber mit duennem Rand: H.schnur rechnet den Weg (unsichtbar), gemalt wird hier
  const fein = (k, von, nach, o) => { const { w, kontur, ...q } = o, s = H.schnur(k, von, nach, { ...q, alpha: 0, schatten: 0 }); if (!s) return; H.schicht(k, s.pts.flatMap((p, i, l) => i ? [0, .5].map(u => ({ x: l[i - 1].x + (p.x - l[i - 1].x) * u, y: l[i - 1].y + (p.y - l[i - 1].y) * u, r: w, z: p.z - .16 })) : []), c => H.strang(c, s.pts.map(p => [p.x, p.y]), { farbe: q.farbe, dick: 1.76, w, kontur })); };
  // Mama stemmt beide Fuesse gegen das Tuerblatt: eigene Beine statt der sitzenden (behind schneidet die alten weg, mid malt die neuen)
  const STEMMT = () => { const { B, U, sp } = H.mass('mama10s'), m = U * 400; return { behind(c, i) { c.save(); c.beginPath(); c.rect(i.hip[0] - 2000, i.hip[1] - 2000, 4000, 2000 - B.lw * .5); c.rect(i.hip[0] - B.tw * .42, i.hip[1] - B.lw * .6, B.tw * 2, B.lw * .6 + 18); c.clip(); },
    mid(c, i) { c.restore(); const hx = i.hip[0], hy = i.hip[1], f = .555 * m; for (const [dz, lx, dunkel] of [[.13, 0, 1], [-.02, 6, 0]]) { const a = [hx - lx, hy - 4], s = [hx - f, hy + dz * m], b = [s[0] + .085 * m, s[1] - 2], k0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .1 * m]; tube(c, a, k0, b, B.lw, dunkel ? T.shade(sp.pants || '#4a2558', -.18) : sp.pants || '#4a2558');
        c.save(); c.translate(...s); c.rotate(Math.PI / 2); const q = B.lw / 62; c.scale(q, q); shape(c, smooth([[34, -6], [36, -52], [4, -62], [-26, -48], [-72, -34], [-86, -6]]), sp.shoes || '#4a2a48', { lw: 8, shW: 10 }); shape(c, rr(-90, -12, 128, 18, 8), '#fffaf0', { lw: 7, sh: false }); c.restore(); } } }; };
  const zunge = function (c) { const w = (this.dreh || 0) + (this.kopf || 0), [X, Y] = R2.kugel(R2.gesicht(w), 156)(16, 74); c.save(); c.translate(X, Y); shape(c, smooth([[-13, -2], [13, -2], [15, 16], [3, 30], [-11, 18]]), '#ef6f7a', { lw: 6, sh: false }); line(c, [[1, 3], [3, 17]], 4, '#b8404e'); line(c, [[-34, -2], [0, 2], [20, -7]], 8, INK); c.restore(); };
  const LOSE = [[.35, -.14, .68], [.29, -.16, .57], [.2, -.14, .63]];                                                 // die Gruene haengt zwischen den Gelenken sichtbar durch

  // 1  Die Haende auf den Knien zittern
  Z('1', 'TU.s_hocker', k => { k.sfx('shiver', '1.zittern', .2); const w = i => .027 * Math.sin(k.t * 43 + i) + .007 * Math.sin(k.t * 67 + i * 2);
    D.klinke(k, { du: { noblink: true, schatten: 0, schnuere: { pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } } }, mama: { ...BASIS, blick: 222, kopf: 0, schatten: 0, sp: { short: 1 }, extra: { schlaufe: 0, aermel: 0 }, emo: 'worried', look: [0, .8], pitch: .3, arms: { L: [-.02, .74 + w(0), 'relax', 0, 'front', undefined, .5 + w(3)], R: [-.02, .74 + w(2), 'relax', 0, 'front', undefined, .5 + w(5)] } }, faden: { enden: ['knoten', 'band'], schatten: 0 } }); }, { mood: 'spannung', weg: .5, cam: [[0, 972, 650, 1.62], [2.6, 915, 655, 1.76]] });
  // 2  DU: Klinke, dann Schlitz
  Z('2', 'TU.s_links', k => { D.klinke(k, { du: { emo: 'neutral', noblink: true, schatten: 0, neigung: 8, schnuere: { pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } }, look: [[0, .5, .5], ['2.mal', .5, .5], ['2.fest', 0, -1]] } }); });
  // 3  Ein Arm, packen, der andere, draussen, drinnen
  H.bild('3', k => { k.sfx('swish', k.at('3.durch'), .3); H.voll(k, 'd_schlitznah', { arme: [['3.durch-.12', 0], ['3.durch+.26', 1, 'out']], tasten: [['3.durch+.2', 0], ['3.durch+.5', 1]], griff: 0, dick: 2 }); });
  Z('3.Mama', 'TU.s_rechts', k => { k.sfx('thud', k.at('3.packt'), .22); const g = k.at('3.packt'); const u = clamp((k.t - g - .08) / .13), hoch = T.EASE.io(clamp((k.t - g + .16) / .24)); szene(k, 0, { emo: 'determined', links: k.t < g - .1 ? [.02, .5, 'open', 0, 'front', undefined, .6] : h(.02, .5 - .3 * hoch, .6 - .02 * hoch) }, { n: 1, tief: 1 - hoch, zu: [u, clamp(u * 1.3 - .3)] }); });
  H.bild('3.Dann', k => { k.sfx('swish', k.at('3.andere') - .1, .3); H.voll(k, 'd_schlitznah', { arme: [['3.andere-.12', 1], ['3.andere+.26', 2, 'out']], griff: 1, dick: 2 }); }, { cam: [1000, 540, 1.08] });
  Z('3.Drei', 'TU.a_aussen', k => { k.sfx('streng', .1, .25); H.arme(k, { n: 2, koerper: du({ emo: 'strain', schnuere: OHNE }) }); const d = k._du[k._du.length - 1].fig, hinter = (x, y) => H.SN.zurueck(k.q3.kam, x, y, d.z + .22); wehe(k, d, [[-1.95, .2, 1.02], [-2.5, 0, .92], [-3.2, -.3, .7]]); DREI.forEach(([, farbe], i) => H.schnur(k, [-.03, .02, .97 - i * .02], ['links', 800 + i * 75], { farbe, dick: 2, zug: 1, randz: 1.5, rund: .2, schatten: 0, enden: ['leer', 'leer'], ueber: [hinter(d.hip[0] + .72 * d.ppm, d.hip[1] + (i * .05 - .02) * d.ppm), hinter(d.hip[0], d.hip[1] + (.02 + i * .03) * d.ppm), hinter(d.hip[0] - .5 * d.ppm, d.hip[1] + (.08 + i * .06) * d.ppm)] })); });
  Z('3.stemmt', 'TU.s_tot', k => { k.sfx('creak', k.at('3.gegen'), .25); const r = szene(k, { emo: 'strain' }, { emo: 'determined', ...STEMMT() }); wehe(k, r.koerper, [[-1.95, .1, 1.05], [-2.5, .05, .95], [-3.3, 0, .8]]); });
  // 4  Kein Zittern mehr
  Z('4', 'TU.s_rechts', k => { szene(k, {}, { emo: 'neutral', look: [0, .6] }); }, { weg: [.4, .7, 'lin'] });
  H.bild('4.Ihre', k => { H.voll(k, 'd_schlitznah', { arme: 2, griff: 1, dick: 2 }); }, { cam: [[0, 1060, 560, 1.12], [2.2, 1090, 565, 1.18]] });
  // 5  "Kannst du ein bisschen hoeher?"  hoeflich, wie Frau Becker
  Z('5', 'TU.s_links', k => { szene(k, { emo: 'smile', tilt: -8, look: [0, -.8] }); });
  Z('5.höher+.2', 'TU.s_rechts', k => { k.sfx('squeak', .2, .15); szene(k, {}, { emo: 'determined', dy: [[.15, 0], [.45, -26, 'out']] }); }, { weg: .5 });
  // 6  Tasten
  H.bild('6', k => { H.voll(k, 'd_schlitznah', { arme: 2, griff: 1, taste: [['6.Knopf', 0], ['6.Loch', 0], ['6.Loch+.3', 1]], dick: 2 }); }, { cam: [[0, 1060, 540, 1.1], [1.2, 1115, 540, 1.2]] });
  Z('6.Blind', 'TU.s_links', k => { szene(k, { emo: 'sleep', overHead: zunge }); }, { weg: [.6, .8, 'lin'] });
  Z('6.Tür', 'TU.s_tot', k => { k.sfx('streng', .05, .2); const r = szene(k, { emo: 'strain' }, { emo: 'determined', ...STEMMT() }); wehe(k, r.koerper, [[-1.95, .1, 1.05], [-2.5, .05, .95], [-3.3, 0, .8]]); }, { weg: .9 });
  Z('6.Pferdeschweif', 'TH.t_tot', k => { k.sfx('flap', .1, .25); const d = H.fliegt(k, 'du12s', [4.32, .6, 2.75], { koerper: 'links', arm: 'beide', emo: 'strain', schnuere: false }); const w = q => .09 * Math.sin(k.wt * 9 - q * 2.2);
    H.schweif(k, d, { nach: [.1, .3, .82], ueber: [[3.3, .5, 2.5 + .3 * w(1)], [2.95, .45, 2.0 + .15 * w(2)], [2.4, .4, 1.95], [1.6, .35, 1.74], [.8, .3, 1.26]], boden: null, schatten: 0 }); DREI.forEach(([, farbe], i) => { const v = i * .1; fein(k, [d, 'links'], [-4.6, -.1, .95 - v], { farbe, w: 9, kontur: 2.6, zug: .8, hang: .3, nr: i, rund: .1, enden: ['knoten', 'leer'], ueber: [[3.95, 1.0, 2.82 - v], [2.85, 1.0, 2.7 - v], [2.0, .5, 2.42 - v], [-.75, .4, .82 - v], [-3.72, -.34, .92 - v], [-4.02, -.2, .92 - v]] }); }); }, { cam: [1060, 500, 1.1] });
  // 7  Zu. Falsches Loch
  H.bild('7', k => { k.sfx('plopp', k.at('7.Zu') + .22, .35); H.voll(k, 'd_schlitznah', { arme: 2, griff: 1, taste: 1, dick: 2, zu: [[0, 0], ['7.Zu', 0], ['7.Zu+.35', 1, 'io']] }); }, { cam: [[0, 1140, 540, 1.24], [1.1, 1170, 535, 1.3]] });
  // 8  Die Gruene wird duenn
  const DUENN = [['8.dünn', 2], ['8.dünn+.4', 1.5]];
  const ZU = { extra: { knopf: 'schief' } };
  Z('8', 'TU.s_schlitz', k => { szene(k, {}, { extra: { ...ZU.extra, dick: DUENN } }, { schnur: { dick: DUENN } }); }, { mood: 'ruhig' });
  H.bild('8.Paketschnur', k => { k.sfx('swish', .05, .15); H.handgelenk(k, { seite: 'rechts', ort: 'tuer', schnuere: [{ name: 'faden', farbe: 'gruen', dick: [[0, 1.5], ['8.Paketschnur+.4', 1], ['8.Nähgarn-.2', 1], ['8.Nähgarn+.7', 0, 'lin']], zug: 0, ende: 'knoten', gross: 1 }] }); }, { cam: [[0, 960, 540, 1], [2.2, 900, 540, 1.12]] });
  // 9 bis 13
  const GRAU = { extra: { knopf: 'schief', dick: 0 } };
  const duenn = { schnur: { dick: 0, enden: ['knoten', 'band'] } };
  Z('9', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'deadpan', look: [0, 1], pitch: .4 }, duenn); });
  Z('10', 'TU.s_links', k => { szene(k, { emo: 'happy', look: [0, -.8] }, GRAU, duenn); });
  Z('11', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'smile', }, { ...duenn, mund: clamp((k.t - k.at('11.ni') + .1) / .3), zu: [1, 1 - clamp((k.t - k.at('11.ni') + .22) / .13)] }); });
  Z('12', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'touched' }, { ...duenn, mund: 1 - clamp((k.t - .1) / .42), zu: [1, clamp((k.t - .5) / .13)] }); }, { weg: .5 });
  Z('13', 'TU.s_links', k => { szene(k, { emo: 'curious' }, GRAU, duenn); });
};
