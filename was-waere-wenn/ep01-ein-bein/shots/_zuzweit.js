// Gemeinsame Helfer der Kapitel zuzweit + danach (Hecke, Tragen, Laster, Ersatz-Anker solange eine Ansicht fehlt)
const FB = { // Anker nach sets/markt.py (Stand 17:16), falls eine Kulisse noch fehlt
  markt_a: { mitte: [939, 1012, 209], links: [425, 1006, 206], rechts: [1475, 1006, 206], hinten1: [588, 827, 116], hinten2: [1185, 820, 113], hinten3: [903, 786, 96], strasse: [949, 706, 57] },
  markt_b: { mitte: [950, 1028, 266], laster: [969, 883, 179], lastermitte: [932, 554, 86], lasteroben: [874, 402, 49] },
  markt_c: { brunnen: [779, 880, 227], opa: [867, 976, 267], mitte: [986, 956, 258], links: [718, 1020, 285], rechts: [1622, 997, 276], laster: [1171, 781, 176], strasse: [910, 763, 100], unten: [938, 705, 45] },
  markt_d: { jule: [974, 1039, 366], mitte: [1061, 1021, 352], links: [471, 1045, 371], rechts: [1547, 1035, 362] },
  markt_e: { hecke: [668, 856, 172], mitte: [897, 916, 211], beet: [1767, 847, 181], jule: [1767, 847, 181] },
  markt_f: { bordstein: [477, 971, 352], du: [477, 971, 352], opa: [1357, 1067, 376], links: [520, 1036, 361], rechts: [1410, 1066, 375], mitte: [956, 1056, 370] },
  markt_g: { huepfburg: [909, 813, 157], mitte: [917, 1021, 287], links: [287, 983, 263], rechts: [1534, 1050, 305], laster: [909, 897, 209] },
};
const Z = {
  FB,
  // Ort eines Ankers als {x,y,ppm}; dx/dy in Pixeln, z = Massstab-Faktor
  A(k, name, dx = 0, dy = 0, z = 1) { const v = k.plate.anchors[name], f = (FB[k.plate.name] || {})[name], p = v || (f && { x: f[0], y: f[1], ppm: f[2] }) || k.a(name); return { x: p.x + dx, y: p.y + dy, ppm: p.ppm * z }; },
  TR: 1.9, // Massstab des Lasters
  laster(k, at, o = {}) { k.prop('truckfront', { at, s: Z.TR, shadow: 330, ...o }); },
  // DU traegt eine steife Person quer vor dem Bauch (unter den Armen). u: 0 = Person steht noch neben DU, 1 = liegt quer.
  trag(k, who, at, o = {}) {
    const R = k.R, du = k.E.cast.du14, w = { ...k.E.cast[who], ...(o.sp || {}) }, d = o.dir || 1, u = o.u === undefined ? 1 : o.u;
    const Bw = R.BUILDS[w.build || 'teen'], Bd = R.BUILDS.teen, rel = ((w.h || Bw.h) / R.unitsTall(Bw)) / (du.h / R.unitsTall(Bd));
    const hipY = -Bw.leg * rel, ty = (o.ty === undefined ? -205 : o.ty), X = (o.sx || 190) * d * (1 - u) + (o.x === undefined ? -30 : o.x) * d * u, Y = (ty - hipY) * u;
    const st = { emo: 'joy', arms: 'down', legs: 'stand', noidle: true, noblink: true, freezeFace: true, ...(o.who || {}), rot: (o.rot === undefined ? 90 : o.rot) * d * u * (o.kopf || 1) };
    if (st.hold) { const h = st.hold; st.held = {}; for (const q of ['L', 'R']) if (h[q]) st.held[q] = { under: true, draw: c => { const n = typeof h[q] === 'string' ? { p: h[q] } : h[q]; c.save(); c.translate(n.x || 0, n.y || 0); if (n.rot) c.rotate(n.rot * Math.PI / 180); k.P.draw(c, n.p, n, 0); c.restore(); } }; }
    const draw = c => { const kp = R.Look.freeze; R.Look.freeze = 1; c.save(); c.translate(X, Y); c.scale(rel, rel); R.drawChar(c, w, st, 0); c.restore(); R.Look.freeze = kp; };
    return k.actor('du14', { at, legs: 'walk', freq: 2.6, yaw: d * .6, lean: -d * 6, emo: 'strain', arms: d > 0 ? { L: [.02, .5, 'open', 0, 'front'], R: [.42, .5, 'open', 0, 'front'] } : { L: [.42, .5, 'open', 0, 'front'], R: [.02, .5, 'open', 0, 'front'] }, [o.layer || 'mid']: draw, ...(o.st || {}) });
  },
  // Zwei ordentliche Reihen vor der Hecke. o.vorn/o.hinten Namen, o.st gemeinsame Werte (Funktion (name, i, hinten) => {...} moeglich)
  V: ['m4', 'm5', 'buergermeisterin', 'karussell', 'zwilling1', 'zwilling2', 'brandt'], H: ['m16', 'm8', 'm1', 'm18', 'm17', 'm2', 'm7'],
  pose: { m4: ['laugh', 'cheer'], m5: ['star', 'cheer'], buergermeisterin: ['smile', { L: [.24, .95, 'relax'], R: [.9, .2, 'open'] }], karussell: ['joy', 'wave'], zwilling1: ['laugh', 'cheer'], zwilling2: ['laugh', 'cheer'], brandt: ['annoyed', 'crossed'], m16: ['smug', 'down'], m8: ['happy', 'down'], m1: ['laugh', 'down'], m18: ['star', 'down'], m17: ['laugh', 'down'], m2: ['neutral', 'down'], m7: ['joy', 'down'] },
  reihen(k, o = {}) {
    const q = Z.A(k, 'hecke'), y0 = q.y, V = o.vorn || Z.V, H = o.hinten || Z.H, st = o.st || (() => ({})), x0 = o.x0 === undefined ? -20 : o.x0, G = o.gap || 206, P = Z.pose, r = {};
    H.forEach((n, i) => { r[n] = k.actor(n, { at: [x0 + G * (i + .5), y0 - 6, q.ppm * .99], emo: P[n] ? P[n][0] : 'joy', arms: 'down', yaw: ((i * 3) % 5 - 2) * .12, phase: i * .7, ...st(n, i, true) }); });
    V.forEach((n, i) => { r[n] = k.actor(n, { at: [x0 + G * i, y0 + 72, q.ppm * 1.14], emo: P[n] ? P[n][0] : 'joy', arms: P[n] ? P[n][1] : 'down', yaw: ((i * 2) % 5 - 2) * .12, phase: i * .5, ...st(n, i, false) }); });
    return r;
  },
  noch(k, n0, n1, t) { const o = { at: [1690, 120], size: 96, color: '#ffd23e', rot: 3 }; if (n1 === undefined) k.text('NOCH ' + n0, o); else { k.text('NOCH ' + n0, { ...o, t0: -1, t1: t }); k.text('NOCH ' + n1, { ...o, t0: t }); k.sfx('ding', t, .5); } },
};
module.exports = Z;
