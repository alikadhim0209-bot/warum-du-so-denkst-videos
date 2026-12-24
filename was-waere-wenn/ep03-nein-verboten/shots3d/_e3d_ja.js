// Folge 3, Teil D: das groesste Ja der Welt als echtes 3D-Ding (neun Meter, zwei Buchstaben), zwoelf Seile, Knoten-Schaukel.
// Alles wird aus Weltpunkten gezeichnet (k.p3) und stimmt darum aus jeder Kamera: von vorn, von der Seite, von unten.
//   const J3 = require('./_e3d_ja')({ P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look });
//   const b = J3.ballon(k, { ...J3.HAKEN });           // zeichnet den Ballon, liefert b.oben = 12 Seil-Ansaetze (Weltpunkte), b.lasche
//   J3.seile(k, b, { knoten: J3.LOTTE });              // zwoelf Seile zum Knoten, Enden haengen aufs Pflaster
//   J3.lotte(k, { runter: 1 });                        // Lotte sitzt auf dem Knoten
// Reihenfolge = Verdeckung (keine Tiefenpruefung): Ballon -> Seile -> Lotte -> Leute davor.
module.exports = ({ P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look }) => {
  const S = Math.sin, C = Math.cos, D = Math.PI / 180, cl = clamp, mix = (a, b, u) => a + (b - a) * u, m3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
  // ---------- Buchstaben als Mittellinien in Metern: u = rechts, v = hoch (0 = Unterkante, 9 = Oberkante) ----------
  const bogen = (p, n = 9) => { // weiche Kurve durch Punkte
    const L = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; L.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } L.push(p[p.length - 1]); return L; };
  const dicht = L => { const o = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .16)); for (let j = 1; j <= n; j++) o.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); } return o; };
  const RAD = .68, JOT = [dicht([[-3.5, 8.3], [-1.2, 8.3]]), dicht([...[[-1.45, 8.3], [-1.45, 3.0]], ...bogen([[-1.45, 3.0], [-1.6, 1.75], [-2.35, .85], [-3.3, .95], [-3.95, 1.75], [-4.1, 2.6]])])];
  const AAA = [dicht([[.45, .75], [2.6, 8.25]]), dicht([[2.6, 8.25], [4.75, .75]]), dicht([[1.2, 2.75], [4.0, 2.75]])];
  const ANSATZ = [-3.75, -3.3, -2.85, -2.4, -1.95, -1.6, .25, .5, .8, 4.4, 4.7, 4.95], LASCHE = [-3.7, .55];
  // ---------- Zustaende (Fusspunkt pos = Welt, unten Mitte) ----------
  // voll: 0..1 Gas. auf: [Winkel unten, Winkel oben], 0 = liegt am Boden (Oberkante nach hinten), 90 = steht. neig: kippt im Bild nach rechts (Grad). dreh: um die Hochachse (Grad)
  const LEER = { pos: [0, 0, .12], voll: .04, auf: [0, 0] }, HALB = { pos: [0, 0, .3], voll: .5, auf: [4, 14] };       // liegt vor dem Turm, Mitte des Platzes
  const VOLL = { pos: [.3, .4, 6.0], voll: 1, auf: [90, 90] };                                                         // steht in der Luft, zwoelf Seile straff
  const HAKEN = { pos: [4.3, 6.55, 10.75], voll: 1, auf: [90, 90], neig: 7, haken: true };                             // Lasche haengt in der Regenrinne bei der Schraube
  const STARTKNOTEN = [0, -.6, .5];                                                                                     // hier macht Lotte den Knoten (Kapitel seile), Ballon VOLL genau darueber
  const RINNE = [.55, 7.45, 10.95], LOTTE = [1.95, 6.9, 5.0];                                                          // LOTTE = Knoten (Sitz), Haus der Familie rechts daneben
  const los = u => ({ pos: [mix(4.3, 4.9, u), mix(6.55, 5.2, u), 10.75 + 2 * u], voll: 1, auf: [90, 90], neig: mix(7, -3, u) }); // losgerissen: u 0..1 = Knoten von 5 auf 7 m
  const sinkt = u => ({ pos: [mix(4.9, 1.2, u), mix(5.2, 2.4, u), mix(12.75, 5.75, u)], voll: 1, auf: [90, 90], neig: mix(-3, 0, u) }); // zwoelf ziehen: u 0..1 = Knoten von 7 m bis auf den Boden
  const zwischen = (a, b, u) => { const n = (x, y) => mix(x || 0, y || 0, u); return { pos: m3(a.pos, b.pos, u), voll: n(a.voll, b.voll), auf: m3(a.auf, b.auf, u), neig: n(a.neig, b.neig), dreh: n(a.dreh, b.dreh), haken: u < .5 ? a.haken : b.haken }; };
  // Abbildung (u, v, tiefe) -> Welt
  const form = (o, t) => {
    const e0 = o.auf[0] * D, e1 = o.auf[1] * D, N = 36, T = [[0, 0]]; for (let i = 0; i < N; i++) { const e = mix(e0, e1, (i + .5) / N); T.push([T[i][0] + C(e) * 9 / N, T[i][1] + S(e) * 9 / N]); }
    const ng = (o.neig || 0) * D, dr = (o.dreh || 0) * D, w = (o.wiege === undefined ? 1 : o.wiege) * .055, gas = o.voll, stand = S(mix(e0, e1, .5));
    return (u, v, d = 0) => {
      const uu = u * C(ng) + v * S(ng) * stand, vv = v * C(ng) - u * S(ng) * stand, q = cl(vv / 9, -.2, 1.2) * N, i = cl(Math.floor(q), 0, N - 1), f = q - i, a = T[i], b = T[i + 1], e = mix(e0, e1, cl(vv / 9));
      let y = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; y -= d * S(e); z += d * C(e); // d > 0 = zur Vorderseite
      z += (1 - stand) * (.10 + .5 * gas) * (S(u * 2.3 + 1) * S(vv * 1.7 + u) * .5 + .5) * Math.min(1, gas * 1.6); // liegend: Beulen, wo schon Gas ist
      const sch = S(t * 1.25 + vv * .35 + u * .2) * w * (.4 + vv / 9), x = uu + sch * 1.6 + (1 - gas) * S(vv * 3 + u * 2) * .12; y += sch;
      return [o.pos[0] + x * C(dr) - y * S(dr) * 0 - (y * S(dr)), o.pos[1] + x * S(dr) + y * C(dr), Math.max(.03, o.pos[2] + z)]; };
  };
  // ---------- Ballon ----------
  function ballon(k, o = {}) {
    o = { ...VOLL, ...o }; const t = k.wt, W = form(o, t), v = cl(o.voll), R = RAD * (.3 + .7 * Math.pow(v, .7)), knit = 1 - v, G = '#ffcb12';
    const stand = S(mix(o.auf[0], o.auf[1], .5) * D), fl = mix(.42 + .5 * v, 1, stand); // liegend flacher
    const K = L => L.map(([u, w], i) => { const p = k.p3(...W(u, w)), r = R * (1 + (rnd(i * 3 + u) - .5) * .34 * knit); return { x: p.x, y: p.y, z: p.z, r: r * p.ppm, ppm: p.ppm }; }).filter(p => p.z > .3);
    const teile = [AAA, JOT].map(b => b.map(K)); teile.sort((a, b) => b[0][0].z - a[0][0].z);
    const ppm = teile[0][0][0].ppm, lw = Math.max(2.2, Math.min(9, 5 + (ppm * .05 - 4.5) * .3)) * (o.strich || 1), nah = ppm > 60;
    k.draw(c => {
      if (o.alpha !== undefined) c.globalAlpha = o.alpha;
      const kreis = (L, f, dx, dy, plus = 0) => { for (const S1 of L) for (const p of S1) { const r = p.r * f + plus; c.moveTo(p.x + p.r * dx + r, p.y + p.r * dy); c.ellipse(p.x + p.r * dx, p.y + p.r * dy, r, r * fl, 0, 0, 7); } };
      const lage = (L, F, f, dx, dy, plus) => { c.beginPath(); kreis(L, f, dx, dy, plus); c.fillStyle = col(F); c.fill(); };
      for (const L of teile) {
        lage(L, INK, 1, 0, 0, lw); lage(L, shade(G, -.3), 1, 0, 0); lage(L, shade(G, -.12), .9, -.06, -.08); lage(L, G, .74, -.13, -.16); lage(L, '#ffe35e', .42, -.25, -.3); // rund: dunkel -> hell, Licht von links oben
        // Folienfalten quer zur Naht
        for (const S1 of L) for (let i = 3; i < S1.length - 3; i += 4) { const a = S1[i - 1], b = S1[i + 1], n = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / n, ny = (b.x - a.x) / n, p = S1[i], w1 = .92, w0 = mix(.72, .1, knit) - rnd(i + 5) * .16; for (const s of rnd(i) > .5 ? [1, -1] : [-1, 1]) { const q = [[p.x + nx * p.r * w1 * s, p.y + ny * p.r * w1 * s * fl], [p.x + nx * p.r * w0 * s + (rnd(i + 9) - .5) * p.r * .3, p.y + ny * p.r * w0 * s * fl]]; let innen = false; for (const S2 of L) if (S2 !== S1) for (const z of S2) if (Math.hypot(z.x - q[0][0], (z.y - q[0][1]) / fl) < z.r * .9) innen = true; if (!innen) line(c, q, Math.max(1.6, lw * (.45 + .3 * knit)), shade(G, -.36)); } }
        // Glanz
        c.lineCap = 'round'; for (const S1 of L) { if (S1.length < 14) continue; const A = S1.slice(Math.floor(S1.length * .12), Math.floor(S1.length * (.34 + .1 * v))); c.beginPath(); A.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x - p.r * .4, p.y - p.r * .42 * fl)); c.strokeStyle = 'rgba(255,255,255,' + (.35 + .45 * v) + ')'; c.lineWidth = A[0].r * .13; c.stroke(); }
      }
      // Lasche (rot) unten links am J, daran haengt er spaeter in der Regenrinne
      const l0 = k.p3(...W(...LASCHE)), l1 = o.haken ? k.p3(...RINNE) : k.p3(...W(LASCHE[0] - .12, LASCHE[1] - .62)); line(c, [[l0.x, l0.y], [l1.x, l1.y]], .15 * ppm + lw * 1.4); line(c, [[l0.x, l0.y], [l1.x, l1.y]], .15 * ppm, '#e2362c');
      c.beginPath(); c.ellipse(l1.x, l1.y, .16 * ppm, .17 * ppm, 0, 0, 7); c.lineWidth = .1 * ppm + lw * 1.2; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = .1 * ppm; c.strokeStyle = col('#e2362c'); c.stroke();
    });
    const oben = ANSATZ.map((u, i) => W(u, i < 6 ? (i === 0 ? .85 : i === 5 ? .7 : .3) : .12)); return { oben, lasche: W(...LASCHE), W, o };
  }
  // Schlagschatten auf dem Pflaster (vor Ballon und Leuten aufrufen)
  function schatten(k, o = {}, st = .3) {
    o = { ...VOLL, ...o }; const W = form(o, k.wt), F = k.q3.F, so = F.sonne || [0, 0, -1], n = p => { const h = p[2] / Math.max(.3, -so[2]); return k.p3(p[0] + so[0] * h, p[1] + so[1] * h, .01); };
    k.draw(c => { c.beginPath(); for (const L of [...JOT, ...AAA]) for (let i = 0; i < L.length; i += 2) { const p = n(W(...L[i])); if (p.z < .5) continue; const r = RAD * p.ppm * 1.05; c.moveTo(p.x + r, p.y); c.ellipse(p.x, p.y, r, r * .42, 0, 0, 7); } c.fillStyle = `rgba(40,22,58,${st})`; c.filter = 'blur(6px)'; c.fill(); });
  }
  // ---------- Seile ----------
  const FARBE = ['#fff1cf', '#ffd9a0'];
  // ein Seil durch Weltpunkte; breit in m
  function zug(k, L, o = {}) {
    const p = L.map(q => k.p3(...q)).filter(q => q.z > .25); if (p.length < 2) return; const b = o.breit || .045;
    k.draw(c => { const weg = () => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q.x, q.y)); }, pm = p[Math.floor(p.length / 2)].ppm, w = Math.max(1.7, b * pm), r = Math.max(1.5, Math.min(5, w * .55)); c.lineCap = c.lineJoin = 'round'; weg(); c.strokeStyle = col(INK); c.lineWidth = w + r * 2; c.stroke(); c.strokeStyle = col(o.farbe || FARBE[0]); c.lineWidth = w; c.stroke(); if (w > 7) { weg(); c.setLineDash([w * .35, w * .75]); c.lineCap = 'butt'; c.strokeStyle = col('#dfbd84'); c.lineWidth = w * .7; c.stroke(); c.setLineDash([]); } });
  }
  // Kurve von a nach b mit Durchhang d (m), nie unter dem Pflaster
  const hang = (a, b, d = 0, n = 22) => { const L = []; for (let i = 0; i <= n; i++) { const u = i / n, p = m3(a, b, u); p[2] = Math.max(.03, p[2] - d * 4 * u * (1 - u)); L.push(p); } return L; };
  // zwoelf Seile. o.enden = Weltpunkte der Haende (fehlende: undefined), o.durch = Durchhang in m (Zahl oder je Seil), ODER o.knoten = [x, y, z]: alle zum Knoten,
  // Enden (o.enden2 = Laenge auf dem Boden, 0 = keine) haengen nach unten. o.nur = [i, ...] nur diese Seile
  function seile(k, b, o = {}) {
    const nur = i => !o.nur || o.nur.includes(i), dh = i => Array.isArray(o.durch) ? o.durch[i] || 0 : o.durch || 0;
    if (!o.knoten) { b.oben.forEach((a, i) => { const e = o.enden && o.enden[i]; if (e && nur(i)) zug(k, hang(a, e, dh(i)), { farbe: FARBE[i % 2], breit: o.breit }); }); return; }
    const K = o.knoten, g = o.griff || .37, hz = o.griffhoch || .98; // zwei Buendel links und rechts am Kopf vorbei, Haende bei +-.35 / .52 ueber dem Knoten
    b.oben.forEach((a, i) => { if (!nur(i)) return; const s = i % 2 ? 1 : -1, q = Math.floor(i / 2), h = [K[0] + s * (g + (q - 2.5) * .008), K[1] + (q % 3 - 1) * .012, K[2] + hz]; zug(k, [...hang(a, h, dh(i)), [K[0] + s * (.345 + (q - 2.5) * .008), K[1], K[2] + .5], [K[0] + s * .09, K[1], K[2] + .02]], { farbe: FARBE[q % 2], breit: o.breit }); });
    if (o.unten !== false) enden(k, K, o);
  }
  // die zwoelf losen Enden unter dem Knoten: Buendel bis z = 1, dann aufgefaechert, Rest auf dem Pflaster. o.zieht = { i: [x, y, z] } dieses Ende haelt jemand
  function enden(k, K, o = {}) {
    const t = k.wt, luft = K[2]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .4, r = .35 + rnd(i) * .55, sw = S(t * 1.3 + i) * .03 * Math.min(1, luft / 2), z = o.zieht && o.zieht[i];
      if (z) { zug(k, [[K[0], K[1], K[2]], ...hang([K[0] + C(a) * .05, K[1] + S(a) * .05, K[2] * .72], z, .02, 6)], { farbe: FARBE[i % 2], breit: o.breit }); continue; }
      const L = [], n = 9; for (let j = 0; j <= n; j++) { const u = j / n, f = .05 + r * .5 * u * u; L.push([K[0] + C(a) * f + sw * u, K[1] + S(a) * f * .7, Math.max(o.schleif ? .03 : .03, luft * (1 - u))]); }
      const len = o.boden === undefined ? 1.1 : o.boden; if (len) for (let j = 1; j <= 18; j++) { const u = j / 18, w = S(u * 5.5 + i * 2.1) - S(i * 2.1), q = r * .5 + len * u * (.7 + .5 * rnd(i + 20)); L.push([K[0] + C(a) * q - S(a) * w * .17 * u ** .5, K[1] + S(a) * q * .7 + C(a) * w * .14 * u ** .5, .03]); }
      zug(k, L, { farbe: FARBE[i % 2], breit: o.breit }); }
  }
  // ---------- Knoten-Schaukel: Lotte sitzt darauf ----------
  P.reg('e3d_knoten', (c) => { shape(c, ell(0, 0, 66, 50), '#ffe3ae', { shW: 18 }); for (const [x0, y0, x1, y1, x2, y2] of [[-50, -26, -6, -4, 40, 34], [-20, -46, 20, -14, 60, 8], [-60, 6, -24, 16, 2, 46]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = col('#b98848'); c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); } for (const x of [-34, -12, 12, 34]) line(c, [[x, 44], [x * 1.3, 74]], 18), line(c, [[x, 44], [x * 1.3, 74]], 9, '#ffd9a0'); });
  // o.knoten (Vorgabe LOTTE), o.pendel = Ausschlag in m, o.runter 0..1 Muetze, sonst alles wie k.actor. Liefert das actor-Ergebnis plus knoten
  const schwing = (k, K, a = .05) => [K[0] + S(k.wt * 1.3) * a, K[1], K[2]];
  function lotte(k, o = {}) {
    const K = o.knoten || LOTTE, num = v => Array.isArray(v) ? k.kf(v) : v || 0, { knoten, runter, sp, ...r } = o;
    k.prop('e3d_knoten', { welt: [K[0], K[1] + .02, K[2] - .1], schatten: 0, dick: 9, s: 1.5 });
    const HALT = { L: [.95, -.12, 'grip', 0, 'front'], R: [.95, -.12, 'grip', 0, 'front'] };
    return { ...k.actor('lotte', { welt: [K[0], K[1], K[2] - .14], blick: -80, ruhig: true, emo: 'neutral', legs: 'sit', seat: 88, dangle: 1, schatten: 0, dick: 9, arms: HALT, ...r, sp: { runter: num(runter), ...(sp || {}) } }), knoten: K };
  }
  // zwoelf Plaetze im Halbkreis um den liegenden/stehenden Ballon (Platz 0 = DU, vorn links von der Mitte)
  const PLAETZE = [[-1.4, -3.2], [-3.1, -2.8], [-4.7, -1.6], [-5.6, .2], [-5.6, 2.2], [-4.9, 4.2], [1.4, -3.2], [3.1, -2.8], [4.7, -1.6], [5.6, .2], [5.6, 2.2], [4.9, 4.2]];
  return { ballon, schatten, seile, enden, zug, hang, lotte, schwing, zwischen, los, sinkt, form, LEER, HALB, VOLL, HAKEN, RINNE, LOTTE, STARTKNOTEN, PLAETZE, RAD, mix, m3 };
};
