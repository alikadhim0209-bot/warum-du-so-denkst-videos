// Kapitel 6 - Oskar (Kindergarten, Dienstag 15 Uhr). Oskar spricht nie: Er nickt, und der Lolli nickt mit.
// Aufstellung in allen Shots von links nach rechts: DU, Oskar, Frau Becker. So liegt DUs linkes Gelenk (orange) neben Oskars rechtem (Schlaufe), der Faden haengt frei am Bildrand.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 6), { Z, A } = H, { P, shape, line, ell, kf } = T, R2 = require('../../engine/rig2');
  const AZ = { oskar: 64.9, becker: 119.7, rutsche: 64.4, tot: 61.1 }, D = Math.PI / 180;
  const b = (f, dreh) => Array.isArray(dreh) ? dreh.map(([t, v, ...r]) => [t, AZ[f] + 180 + v, ...r]) : AZ[f] + 180 + dreh; // Drehung zur Kamera -> Welt-Grad

  // ---------- Oskar: Lolli haengt am Mund und macht jedes Nicken mit (der Lolli aus _h.js kennt pitch nicht) ----------
  const lolli = (k, seite, stups) => function (c) {
    const w = (this.dreh || 0) + (this.kopf || 0); if (Math.cos(w * D) < -.1) return;
    const s = Array.isArray(seite) ? kf(seite, k.t) : seite, pi = this.pitch || 0, [X, Y0] = R2.kugel(R2.gesicht(w), 156)(0, 74), Y = Y0 + pi * 32 + 2, e = [X + s * 92, Y + 34 + (1 - Math.abs(s)) * 26 + pi * 16], m = [X + s * 8, Y + 4];
    line(c, [m, e], 17); line(c, [m, e], 9, '#ffffff'); shape(c, ell(m[0], m[1], 27, 24), '#e8453c', { lw: 7, shW: 9 }); c.beginPath(); c.arc(m[0], m[1], 13, .5, 4.4); c.lineWidth = 5; c.strokeStyle = T.col('#ffd9d2'); c.stroke();
  };
  // nick: Zeiten der Nicker (Sekunden oder Anker); jeder dauert .5 s: runter, hoch, Ruhe
  const nicken = (k, L, tief = 1.5) => { const q = [[0, 0]]; for (const a of L) { const t = H.wann(k, a); q.push([t, 0], [t + .15, tief, 'io'], [t + .34, -.35, 'io'], [t + .48, 0, 'io']); } return q; };
  const oskar = (k, w, bl, o = {}) => { const { nick = [], tief, seite = 1, kipp = 1, ...q } = o, p = nicken(k, nick, tief); return A(k, 'oskar', w, bl, { emo: 'neutral', look: [0, 0], kopf: 0, pitch: p, tilt: p.map(([t, v, ...r]) => [t, v * 5 * kipp, ...r]), ...q, extra: { lolli: 0 }, overHead: lolli(k, seite) }); };
  const HAENGT = { L: [.34, .8, 'relax'], R: [.34, .8, 'relax'] };

  // linker Arm so, dass die Knoten vor dem Koerper liegen; Runden laeuft hinter DU nach links weg
  const VORN = { L: [.16, .95, 'relax'], R: [.42, .82, 'relax', 0, 'front', undefined, .25] };
  // Feste Regel der Folge: farbige Schnuere laufen voll gedeckt bis ueber den Bildrand (hier links, hinter DU vorbei). a = Gelenk rechts neben der Koerpermitte in m
  const weg = (V, d, s, a = .47) => { const e = -(d + .6) * .86, l = u => s - .1 + (e - s + .1) * u; return { nach: V(d + .6, e, .01), ueber: [V(d + .1, s + a, .13), V(d + .24, s + a - .11, .02), V(d + .38, s - .1, .01), V(d + .5, l(.35), .01), V(d + .57, l(.7), .01)], enden: ['knoten', 'leer'], hang: .25, rund: .6 }; };
  // gemaltes Pony, Ursprung = Mitte der Oberkante, 200 breit; die Daumen malt der Shot
  P.reg('a_oskar_pony', c => {
    const st = (q, w, f) => { c.beginPath(); T.smooth(q, false)(c); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = T.col(f); c.stroke(); }, fl = (q, f) => { c.beginPath(); q(c); c.fillStyle = T.col(f); c.fill(); }, BR = '#c98a5a', DU_ = '#4a2f2a';
    shape(c, T.rr(-100, -8, 200, 152, 4), '#fffdf4', { lw: 6, shW: 8 }); fl(ell(-74, 20, 14), '#ffd23e'); for (let i = 0; i < 5; i++) { const a = i * .5 - .3; st([[-74 + Math.cos(a) * 19, 20 + Math.sin(a) * 19], [-74 + Math.cos(a) * 28, 20 + Math.sin(a) * 28]], 4, '#ffd23e'); }
    st([[-90, 129], [-30, 126], [30, 130], [90, 127]], 7, '#a9bf8a'); for (const x of [-34, -17, 20, 36]) { st([[x, 84], [x - 2, 122]], 11, BR); st([[x - 2, 120], [x, 123]], 12, DU_); }
    for (const [a, b] of [[-74, 104], [-66, 110], [-58, 108]]) st([[-46, 64], [-64, 70], [a, b]], 8, DU_);
    fl(ell(0, 74, 50, 25), BR); st([[36, 66], [50, 38]], 27, BR); fl(ell(64, 34, 25, 15), BR); fl(ell(82, 40, 11, 10), '#e0ab7e'); st([[47, 22], [45, 9]], 9, BR);
    for (const [x, y] of [[41, 16], [34, 28], [28, 41], [22, 53]]) st([[x + 5, y], [x - 6, y + 5], [x - 13, y + 15]], 9, DU_); st([[52, 14], [60, 22]], 8, DU_); fl(ell(65, 30, 3.6), T.INK); st([[74, 45], [82, 48], [88, 44]], 3, DU_);
  });

  // ---------- der Vater, ein Baum aus neun Kindern. P0 = Fusspunkt, az = Blickrichtung der Kamera ----------
  const baum = (k, P0, az, o = {}) => {
    const r = [Math.cos((az - 90) * D), Math.sin((az - 90) * D)], f = [Math.cos(az * D), Math.sin(az * D)], w = (x, vor, z = 0) => [P0[0] + r[0] * x - f[0] * vor, P0[1] + r[1] * x - f[1] * vor, z], bl = d => az + 180 + d, s = (h, f1, ph) => Math.sin(k.wt * f1 + ph) * h;
    const still = { schatten: 0 }, sitz = n => ({ legs: 'sit', seat: H.sitzhoehe(n, .1), dangle: 1, swing: .5, ...still }), an = { L: [.42, -.6, 'fist', 0, 'front', undefined, .3], R: [.42, -.6, 'fist', 0, 'front', undefined, .3] }, K = [];
    const kind = (i, wo, d, q) => { K[i] = A(k, 'nk' + i, wo, bl(d), { phase: i * .37, ...q }); return K[i]; };
    const v = A(k, 'vater', w(0, 0), bl(o.dreh || 0), { emo: 'deadpan', noblink: true, arms: { L: [.93, -.34, 'fist', 0, 'front', undefined, .1], R: [.93, -.34, 'fist', 0, 'front', undefined, .1] }, sp: { dims: { arm: [142, 134] } }, ...(o.vater || {}) });
    // auf den Armen: 6 schlaeft an seinem Kopf, 7 schaut sich um
    kind(6, w(-.62, .02, 1.2), 14, { ...sitz('nk6'), emo: 'sleep', tilt: 13 + s(1.2, 1.4, 0) + 5 * (o.ruck || 0), arms: { L: [.1, .6, 'relax', 0, 'front', undefined, .4], R: [.1, .6, 'relax', 0, 'front', undefined, .4] } });
    kind(7, w(.62, .02, 1.2), -20, { ...sitz('nk7'), emo: 'happy', kopf: [[0, 20], [1.1, 20], [1.5, -18, 'io']], arms: { L: [.3, .55, 'fist', 0, 'front', undefined, .3], R: [.5, -.3, 'open', 6, 'front', undefined, .3] }, ...(o.zupf || {}) });
    // auf dem Kopf
    kind(1, w(0, .12, 1.7), 0, { ...sitz('nk1'), sp: { glasses: undefined }, rot: 5 * (o.ruck || 0), emo: 'smile', arms: { L: [.12, .8, 'relax', 0, 'front', undefined, .5], R: [.12, .8, 'relax', 0, 'front', undefined, .5] }, ...(o.oben || {}) });
    // an den Armen haengend
    kind(3, w(-1.06, .16, .26), 18, { ...still, legs: 'baumelt', emo: 'joy', arms: an, rot: s(3, 2.1, 0) }); kind(9, w(1.02, .16, .16), -16, { ...still, legs: 'baumelt', emo: 'determined', arms: an, rot: s(3, 2.4, 1) });
    // auf den Schuhen, Arme ums Bein
    kind(2, w(-.4, .3), 22, { legs: 'sitfloor', emo: 'smile', arms: { L: [.86, .3, 'fist', 0, 'front', undefined, .3], R: [-.1, .3, 'open', 0, 'front', undefined, .5] } }); kind(8, w(.42, .3), -22, { legs: 'sitfloor', emo: 'neutral', look: [[0, 0, -.6], [1.4, 0, -.6], [1.7, .4, 0]], arms: { L: [-.1, .3, 'open', 0, 'front', undefined, .5], R: [.86, .3, 'fist', 0, 'front', undefined, .3] } });
    // links und rechts daneben, ziehen an ihrer Schnur
    kind(4, w(-1.6, .02), 42, { emo: 'annoyed', lean: -9 + s(2, 3.1, 0), legs: 'wide', arms: { L: [.3, .8, 'relax'], R: [.75, .1, 'fist', 0, 'front', undefined, .5] } }); kind(5, w(...(o.fuenf || [1.65, .1])), -40, { emo: 'laugh', dy: -Math.abs(s(.045, 5, 0)) * k.p3(...w(1.65, .1)).ppm, arms: { L: [.2, -.2, 'open', 5, 'front', undefined, .4], R: [.4, .6, 'open'] } });
    if (o.schnur !== 0) [[6, 'rechts', 0], [3, 'rechts', 1], [2, 'rechts', 2], [4, 'rechts', 3], [1, 'rechts', 4], [7, 'links', 1], [9, 'links', 2], [8, 'links', 3], [5, 'links', 4]].forEach(([i, s0, nr]) => H.schnur(k, [v, s0], [K[i], [3, 4, 7, 8].includes(i) ? 'links' : 'rechts'], { farbe: 'orange', dick: 1, nr, hang: .75, boden: null, phase: i, ...(i === 1 ? { ueber: [w(-.52, .26, 1.3), w(-.36, .24, 1.56)], hang: .1 } : i === 4 ? { ueber: [w(-.86, .4, .74), w(-1.0, .38, .6)], hang: .1 } : i === 2 || i === 8 ? { ueber: [w(i === 2 ? -.84 : .84, .52, .85)], hang: 0 } : {}) }));
    return { v, K, w };
  };

  // 1 Garten: Frau Becker kommt mit dem leeren Bollerwagen, DU hinterher
  Z('1', 'KG.t_tot', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), a = [V(6.0, -1.95), V(6.0, -.9)], q = p => [0, 1].map(i => [i * k.d, a[i][0] + p[0], a[i][1] + p[1], ...(i ? ['lin'] : [])]), R = [Math.sin(61.1 * D), -Math.cos(61.1 * D)], h = m => [R[0] * m, R[1] * m];
    k.sfx('laugh', .3, .2);
    A(k, 'nk2', V(8.0, 2.2), b('tot', -60), { emo: 'happy' }); A(k, 'nk5', V(8.4, 1.5), b('tot', 60), { emo: 'smile', arms: 'cheer' });
    A(k, 'nk4', [[0, ...V(7.6, 3.6)], [k.d, ...V(7.0, .5), 'lin']], b('tot', -80), { emo: 'joy', legs: 'run', arms: 'run' });
    A(k, 'nk8', V(5.4, 1.55), b('tot', -35), { legs: 'sitfloor', arms: 'lap', emo: 'neutral', look: [0, .7] }); A(k, 'nk7', V(5.5, 2.65), b('tot', -75), { emo: 'smile', legs: 'sitfloor', arms: 'lap' });
    oskar(k, V(6.6, .55), b('tot', -50), { arms: HAENGT });
    k.prop('e10_bollerwagen', { welt: q(h(-.88)), blick: b('tot', 90), rad: k.t * 2.6 });
    A(k, 'becker', q([0, 0]), b('tot', 78), { emo: 'smile', legs: 'walk', arms: { L: [-.25, .8, 'fist', 0, 'back', undefined, -.3], R: [.2, .9, 'relax'] } });
    H.du(k, q(h(-1.8)), b('tot', 74), { legs: 'walk', arms: 'walk', emo: 'neutral', schnuere: { runden: weg(V, 6, -3.75 + 1.05 * k.t / k.d, .2) } });
  }, { mood: 'gemuetlich' });

  // 2 "Den aus dem Bollerwagen."
  Z('1.Den', 'KG.t_oskar', k => {
    const V = (d, s, z) => H.vor(k, d, s, z); k.prop('e10_bollerwagen', { welt: V(2.75, -.62), blick: b('oskar', 90) });
    k.draw(c => { const p = k.p3(...V(2.7, -.82, .5)); c.save(); c.translate(p.x, p.y); c.scale(p.ppm / 400, p.ppm / 400); P.draw(c, 'e10_socke', {}, k.t); P.draw(c, 'e10_klammer', { f: '#f2c14a' }, k.t); c.restore(); }, true);
    oskar(k, V(2.45, .5), b('oskar', -24), { arms: { L: [.5, .42, 'open'], R: [.16, .95, 'relax'] }, look: [[0, -.5, .2], [.4 * k.d, -.5, .2], [.4 * k.d + .25, 0, 0]], kopf: [[0, -14], [.4 * k.d, -14], [.4 * k.d + .45, 20, 'io']], noblink: true });
  }, { weg: .5, scharf: [2.9, 5] });

  // 3 Uebergabe: seine Hand in deine, dann ist sie auch schon weg
  Z('1.festhalten', 'KG.t_becker', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), t = .4 * k.d;
    A(k, 'becker', [[t, ...V(3.15, .95)], [t + 1.3, ...V(3.1, 1.7), 'lin']], b('becker', [[t - .1, -35], [t + .45, 75, 'io']]), { emo: 'smile', legs: [[0, 'stand'], [t, 'walk']], arms: [[0, { L: [.62, .74, 'open', 0, 'front', undefined, .3], R: [.2, .9, 'relax'] }], [t, 'walk']] });
    const d = H.du(k, V(3.1, -.72), b('becker', 26), { emo: [[0, 'neutral'], [t + .3, 'worried']], arms: { L: [.16, .95, 'relax'], R: [.42, .86, 'grip', 0, 'front', undefined, .3] }, look: [[0, .2, .5], [t + .1, .2, .5], [t + .35, .7, 0]], schnuere: { runden: weg(V, 3.1, -.72, .42) } });
    oskar(k, V(2.95, .1), b('becker', -12), { arms: { L: [.72, -.05, 'fist', 0, 'front', undefined, .3], R: [[0, 0]].length && [.3, .8, 'relax'] }, look: [0, -.3] });
  }, { weg: .5, scharf: [3.6, 4] });

  // 4 "ist fuenf und hat immer einen Lolli": von links nach rechts
  Z('1.fünf', 'KG.t_oskar', k => {
    const t = Math.min(k.at('1.Lolli'), .7 * k.d); k.sfx('plopp', t + .05, .2);
    oskar(k, H.vor(k, 1.75, 0), b('oskar', 16), { arms: HAENGT, seite: [[t - .05, -1], [t + .3, 1, 'io']], look: [[0, 0, 0], [t - .1, 0, 0], [t, -.3, .3], [t + .5, 0, 0]], noblink: k.t > t });
  }, { weg: [0, .5, 'lin'], scharf: [2.1, 6] });

  // 5 DU fragt etwas. Er nickt. DU fragt nichts. Er nickt.
  Z('1.Deshalb', 'KG.t_oskar', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), n = k.at('1.nickt');
    H.du(k, V(2.75, -.65), b('oskar', 48), { talk: k.t < n - .05 ? .5 + .5 * Math.sin(k.t * 19) : 0, emo: [[0, 'curious'], [n + .45, 'confused']], lean: 13, crouch: .5, pitch: .3, look: [.4, .3], arms: { L: [.16, .95, 'relax'], R: [.5, .6, 'palm', 0, 'front', undefined, .3] }, noblink: true, schnuere: { runden: weg(V, 2.75, -.65, .45) } });
    oskar(k, V(2.45, .55), b('oskar', -34), { nick: [n - .05, n + .48], arms: HAENGT, noblink: true, look: [-.2, -.2] });
  }, { weg: .5, scharf: [2.8, 5] });

  // 6 Frau Becker, Waesche, nebenbei
  Z('2', 'KG.t_becker', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), u = Math.min(.45, .3 * k.d);
    k.prop('e10_bollerwagen', { welt: V(2.95, -.66), blick: b('becker', 90), s: 1.25 }); k.prop('e10_waeschekorb', { welt: V(2.9, -.68, .58), s: 1.15, schatten: 0 }); const B = A(k, 'becker', V(2.6, .22), b('becker', -34), { emo: 'smile', pitch: [[0, .7], [u + .1, .7], [u + .5, .1, 'io']], look: [[0, -.4, .7], [u, -.4, .7], [u + .3, -.5, .1]], arms: [[0, { L: [.72, .5, 'grip', 0, 'front', undefined, .5], R: [-.2, .56, 'grip', 0, 'front', undefined, .5] }], [u, { L: [.62, -.02, 'grip', 0, 'front', undefined, .45], R: [-.1, .02, 'grip', 0, 'front', undefined, .5] }]] });
    k.draw(c => { const x = (B.handL[0] + B.handR[0]) / 2, y = (B.handL[1] + B.handR[1]) / 2, w = Math.hypot(B.handL[0] - B.handR[0], B.handL[1] - B.handR[1]); c.save(); c.translate(x, y - .02 * B.ppm); c.rotate(Math.atan2(B.handR[1] - B.handL[1], B.handR[0] - B.handL[0])); const s = Math.max(1, Math.min(1.7, w / (.27 * B.ppm))) * B.ppm / 400; c.scale(s, s); P.draw(c, 'e10_hemdchen', { f: '#ffe1e6' }, k.t); c.restore(); }, true);
  }, { weg: [0, .5, 'lin'], scharf: [3, 5] });

  // 7 "Er wuenscht sich ein Pferd": sehr gross. DU sieht es nicht als Problem
  Z('2.Er', 'KG.t_becker', k => {
    const p = Math.min(k.at('2.Pferd') - .35, k.d - .7), V = (d, s, z) => H.vor(k, d, s, z);
    A(k, 'becker', V(2.95, .72), b('becker', -20), { emo: [[0, 'smile'], [p + .2, 'proud']], arms: [[0, { L: [.4, .3, 'open', 0, 'front', undefined, .5], R: [.4, .3, 'open', 0, 'front', undefined, .5] }], [p, { L: [.85, -.4, 'open', 0, 'front', undefined, .2], R: [.7, -.68, 'open', 0, 'front', undefined, .2] }]], look: [-.4, 0] });
    oskar(k, V(2.7, -.2), b('becker', -6), { nick: ['2.Pferd'], arms: HAENGT, look: [0, 0] });
    H.du(k, V(2.95, -1.05), b('becker', 42), { emo: 'neutral', look: [[0, .5, 0], [p + .2, .5, 0], [p + .45, .5, -.6]], schnuere: { runden: weg(V, 2.95, -1.05, .3) } });
  }, { weg: .5, scharf: [3.2, 4], cam: [960, 520, 1.04] });

  // 8 "Samstag um elf. Da war irgendwas."
  Z('3', 'KG.t_oskar', k => {
    H.du(k, H.vor(k, 2.8, -.26), b('oskar', 24), { emo: [[0, 'neutral'], [.35 * k.d, 'confused']], look: [[0, .3, 0], [.3 * k.d, .3, 0], [.3 * k.d + .25, .75, -.85]], tilt: [[0, 0], [.35 * k.d, 0], [.35 * k.d + .4, 7, 'io']], arms: [[0, VORN], [.3 * k.d, 'thinkL']], noblink: k.t > .3 * k.d, schnuere: { runden: weg((d, s, z) => H.vor(k, d, s, z), 2.8, -.26, .4) } });
  }, { weg: .5, scharf: [2.6, 6], cam: [768, 432, 1.25] });
  // 9
  H.bild('3.irgendwas', k => H.voll(k, 'e10_denkblase', { grund: 0, zerfall: [[0, 0], [.45 * k.d, 0], [.86 * k.d, 1]], alpha: [[0, 1], [.76 * k.d, 1], [.88 * k.d, 0]] }), { mood: 'pause' });

  // 10 Oskar guckt. Lange. (steht)
  Z('4', 'KG.t_oskar', k => { oskar(k, H.vor(k, 1.62, 0), b('oskar', -8), { arms: HAENGT, noblink: true, look: [-.15, -.35], pitch: -.25, tilt: 0, seite: 1 }); }, { weg: .8, scharf: [2, 7], mood: 'keine' });

  // 11 "Mal gucken."
  Z('5', 'KG.t_becker', k => {
    H.du(k, H.vor(k, 2.15, -.1), b('becker', 30), { emo: 'worried', pitch: .15, lean: -4, arms: { L: [.16, .95, 'relax'], R: [.62, .12 + .05 * Math.sin(k.t * 9), 'palm', 9, 'front', undefined, .5] }, look: [[0, .5, .3], [.55 * k.d, .5, .3], [.55 * k.d + .2, .6, -.1]], tilt: 5, noblink: true, schnuere: { runden: weg((d, s, z) => H.vor(k, d, s, z), 2.15, -.1, .5) } });
  }, { weg: .5, scharf: [2.4, 6] });

  // 12 Zupp
  H.bild('6', k => { H.zupp(k, '6.Zupp'); H.handgelenk(k, { ort: 'kita' }); });

  // 13 "Ich hab nur mal gucken gesagt!"
  Z('7', 'KG.t_becker', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), g = k.at('7.gucken'); const B = A(k, 'becker', V(2.85, .8), b('becker', -42), { emo: 'neutral', look: [[0, -.4, .2], [g, -.4, .2], [g + .25, -.5, 0]], arms: 'front', noblink: true });
    H.du(k, V(2.6, -.72), b('becker', 36), { emo: [[0, 'shocked'], [.5, 'worried']], arms: { L: [.16, .95, 'relax'], R: [.86, .06, 'open', 0, 'front', undefined, .3] }, look: [.6, 0], lean: [[0, 0], [g - .1, 0], [g + .2, 4, 'io']], schnuere: { runden: weg(V, 2.6, -.72, .55), pferd: { nach: V(2.35, .25, .15), enden: ['knoten', 'leer'], hang: .3 } } });
  }, { weg: .5, scharf: [3.1, 5] });

  // 14 "Er hat genickt." Er nickt noch. (steht)
  Z('8', 'KG.t_oskar', k => {
    const n = k.at('8.genickt'), o = oskar(k, H.vor(k, 1.93, -.17), b('oskar', -8), { arms: HAENGT, noblink: true, look: [-.15, -.35], nick: [.12, n + .02], seite: 1 });
    H.schnur(k, ['links', 760], [o, 'rechts'], { farbe: 'orange', dick: 1, boden: null, hang: .6 });
  }, { weg: .8, scharf: [2, 7], cam: [800, 610, 1.2] });

  // 15 "Muss es denn ein ganzes sein?" So? Oder nur so?
  Z('9', 'KG.t_becker', k => {
    const t = k.at('9.ganzes'), f = (a, u) => ({ L: [a, u, 'palm', 0, 'front', undefined, .55], R: [a, u, 'palm', 0, 'front', undefined, .55] });
    H.du(k, H.vor(k, 2.3, -.15), b('becker', 24), { emo: [[0, 'awkward'], [t + .35, 'smile']], arms: [[0, f(.72, .1)], [Math.min(t + .1, k.d - .65), f(.08, .22)]], look: [.55, 0], tilt: [[0, -3], [t, -3], [t + .35, 6, 'io']], schnuere: { runden: weg((d, s, z) => H.vor(k, d, s, z), 2.3, -.15, .45), pferd: { nach: H.vor(k, 2.1, .8, .3), enden: ['knoten', 'leer'], hang: .3 } } });
  }, { weg: [.1, .5, 'lin'], scharf: [2.6, 6], mood: 'froehlich' });

  // 16 "Wer will denn ein halbes Pferd?" Beide gucken DU an. (steht)
  Z('10', 'KG.t_oskar', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), e = k.at('10$'); A(k, 'becker', V(2.95, .72), b('oskar', -34), { emo: [[0, 'neutral'], [e, 'deadpan']], look: [-.5, 0], arms: 'hips', noblink: true });
    const o = oskar(k, V(2.6, -.15), b('oskar', -30), { arms: { L: [.75, .08, 'relax', 0, 'front', undefined, .3], R: [.34, .8, 'relax'] }, noblink: true, look: [-.4, -.35], kopf: [[0, 40], [.4, 40], [.75, -6, 'io']] });
    H.schulter(k, 'du12', -1, { dist: 1.55, weit: .92, schnuere: { pferd: { nach: [o, 'rechts'] } } });
  }, { weg: .5, scharf: [3.2, 4], cam: [800, 462, 1.2] });

  // 17 Oskars Vater
  Z('11', 'KG.t_rutsche', k => { // ein Kind zupft ihm dreimal am Ohr. Er bewegt sich nicht
    const n = Math.min(k.at('11.bewegt'), k.d - 1.75), g = kf([[n - .45, 0], [n - .1, 1, 'io'], [n + 1.35, 1], [n + 1.7, 0, 'io']], k.t), z = kf([[n, 0], [n + .16, 1, 'out'], [n + .4, 0, 'io'], [n + .46, 0], [n + .62, 1, 'out'], [n + .86, 0, 'io'], [n + .92, 0], [n + 1.08, 1, 'out'], [n + 1.35, 0, 'io']], k.t); // g = greift, z = zieht
    baum(k, H.vor(k, 5.3, -1.52), AZ.rutsche, { fuenf: [1.88, 1.62], ruck: z, vater: { tilt: z * 8 }, zupf: { noblink: true, emo: [[0, 'happy'], [n - .1, 'determined'], [n + 1.4, 'smile']], kopf: [[0, 20], [n - .5, 20], [n - .1, -34, 'io']], look: [[0, 0, 0], [n - .5, 0, 0], [n - .3, -.6, .3]], lean: g * -5 + z * 15, arms: { L: [.3 + g * .5 - z * .1, .55 - g * .55, 'fist', 0, 'front', undefined, .3], R: [.5, -.3, 'open', 6, 'front', undefined, .3] } } });
  }, { weg: [0, .5, 'lin'], cam: [857, 500, 1.12] });
  // 18 neun Kinder
  Z('11.neun', 'KG.t_rutsche', k => { k.sfx('laugh', .1, .18); const { K } = baum(k, H.vor(k, 4.25, -.7), AZ.rutsche, { fuenf: [1.6, .55], vater: { noblink: false, zwinker: kf([[.4 * k.d, 0], [.4 * k.d + .08, 1], [.4 * k.d + .2, 1], [.4 * k.d + .3, 0]], k.t) } }); const h = K[6].head; k.fx('zzz', { x: h[0] - 90, y: h[1] - 120 }); }, { weg: .5, cam: [889, 500, 1.08] });

  // 19 DU rechnet: Oskar, Vater, Oskar
  Z('11.Beim', 'KG.t_oskar', k => {
    baum(k, [1.23, 1.54, 0], AZ.oskar); // zuerst, steht hinten
    const V = (d, s, z) => H.vor(k, d, s, z), a = .28 * k.d, c = .68 * k.d, o = oskar(k, V(2.45, .55), b('oskar', -30), { arms: HAENGT, look: [-.3, -.35], nick: [c + .25] });
    H.du(k, V(2.75, -.62), b('oskar', 30), { emo: [[0, 'neutral'], [a + .3, 'worried'], [c + .2, 'scared']], arms: VORN, kopf: [[0, 12], [a, 12], [a + .4, 44, 'io'], [c, 44], [c + .4, 12, 'io']], pitch: [[0, .5], [a, .5], [a + .4, -.3, 'io'], [c, -.3], [c + .4, .5, 'io']], look: [[0, .4, .6], [a, .4, .6], [a + .2, .6, -.25], [c, .6, -.25], [c + .2, .4, .6]], schnuere: { runden: weg(V, 2.75, -.62), pferd: { nach: [o, 'rechts'] } }, noblink: true });
  }, { weg: .5, scharf: [2.8, 5] });

  // 20 "gibt's ein Pony"
  Z('11.Nächstes', 'KG.t_rutsche', k => {
    // Das Bild kippt vors Gesicht (auf "ein Pony"), rutscht aus den Haenden und bleibt auf den Koepfen der zwei unten stehen. Darueber die Augen des Vaters: unveraendert
    const t = Math.min(k.at('11.Pony') - .3, k.d - 1.25), e = Math.min(k.at('11.Pony') + .25, k.d - .8), u = kf([[t - .05, 0], [t + .25, 1, 'io']], k.t), v = kf([[e, 0], [e + .38, 1, 'in']], k.t), h = kf([[e, 0], [e + .3, 1, 'io']], k.t), kipp = kf([[e, 0], [e + .3, -3], [e + .46, 2, 'io'], [e + .6, 0, 'io']], k.t);
    const hd = [.5 - u * .04 - h * .1, -.2 + u * 1.06 - h * .3, h > .5 ? 'relax' : 'fist', 0, 'front', undefined, .3]; k.sfx('paper', t, .35); k.sfx('paper', e, .2);
    const { K, v: va, w } = baum(k, H.vor(k, 4.15, -.7), AZ.rutsche, { fuenf: [1.6, .55], vater: { look: [0, 0] }, oben: { emo: 'happy', noblink: true, sp: { glasses: undefined, dims: { arm: [76, 72] } }, arms: { L: hd, R: hd }, pitch: u * .8 } });
    k.draw(c => { const a = K[1].handL, d = K[1].handR, q = k.p3(...w(.02, .3, 1.31)), s = va.ppm * .0032, x = (a[0] + d[0]) / 2, y = (a[1] + d[1]) / 2; c.save(); c.translate(x + (q.x - x) * v, y + (q.y - y) * v); c.rotate(kipp * D); c.scale(s, s); P.draw(c, 'a_oskar_pony', {}, k.t); if (h < .1) for (const x of [-1, 1]) for (const y of [-7, 7, 21]) shape(c, ell(x * 96, y, 15, 9), '#f3cdb0', { lw: 5, sh: false }); c.restore(); }, true);
  }, { weg: .5, cam: [800, 450, 1.2] });

  // 21 Totale: vorn DU mit einem Kind an der Schnur, hinten der Vater mit neun (steht)
  Z('12', 'KG.t_tot', k => {
    const V = (d, s, z) => H.vor(k, d, s, z), j = k.at('12.nächstes'); baum(k, V(5.7, 1.55), AZ.tot);
    const o = oskar(k, V(3.75, -.75), b('tot', 20), { arms: HAENGT, look: [.2, -.3], nick: ['12$'] });
    H.du(k, V(3.6, -1.75), b('tot', 26), { emo: 'worried', arms: VORN, kopf: [[0, 14], [j, 14], [j + .5, 42, 'io']], look: [[0, .3, .3], [j - .1, .3, .3], [j + .1, .6, -.1]], schnuere: { runden: weg(V, 3.6, -1.75), pferd: { nach: [o, 'rechts'] } }, noblink: true });
  }, { weg: .5 });
};
