// Kapitel 10 - Eisbahn. Fahrten: e5_hallenbad g1 g2 g3 g4 g6 (alle mit Eis; das Wasser vom Anfang liegt gezeichnet darueber und friert weg).
// Welt: Becken x -4..4, y 0..12, Eis bei z -.12, DUs Block (0, -.45, .62), Herr Brandt in der Mitte (.4, 6.2).
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, INK } = T, { createCanvas } = require('@napi-rs/canvas');
  const EIS = -.12, W = 1920, HH = 1080, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ABEND = '#e3d6ff';

  // ---------- Wasser ueber dem Eis ----------
  const wc = createCanvas(W, HH), rauh = i => 1 + (rnd(i * 7 + 3) - .5) * .2 + (i % 2 ? .035 : -.035);
  // o.eis = Halbmesser der Eisflaeche um o.von; was hoeher als der Beckenrand liegt (Block, Leitern), bleibt frei
  const wasser = (k, o = {}) => {
    const K = k.q3.kam, vorn = K[1] > 0, yA = 0, yB = vorn ? K[1] - .7 : 12, c = wc.getContext('2d'), q = (x, y, z = EIS) => { const p = k.p3(x, y, z); return [p.x, p.y]; }, t = k.t;
    const eck = L => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, HH); c.lineCap = c.lineJoin = 'round';
    const kante = o.nah ? 1.2 : 12.34, xl = o.xl === undefined ? -4 : o.xl, xr = o.xr === undefined ? 4 : o.xr;
    // Rand ohne Schnee
    const rand = (L, f) => { eck(L); c.fillStyle = f; c.fill(); };
    if (!vorn) for (const L of [[[xl - .34, 0], [xl, 0], [xl, 12], [xl - .34, 12]], [[xr, 0], [xr + .34, 0], [xr + .34, 12], [xr, 12]], [[-4.34, 12], [4.34, 12], [4.34, 12.34], [-4.34, 12.34]]]) if (!o.nah || L[0][0] === xr) rand(L.map(([x, y]) => q(x, y, 0)), '#f3e6c6');
    rand([[xl - .34, -.36], [xr + .34, -.36], [xr + .34, 0], [xl - .34, 0]].map(([x, y]) => q(x, y, 0)), '#f3e6c6');
    if (vorn) rand([q(xl, 0, 0), q(xr, 0, 0), q(xr, 0, EIS), q(xl, 0, EIS)], '#d9c69a');
    c.strokeStyle = 'rgba(176,150,96,.55)'; for (let x = Math.ceil(xl * 2) / 2; x <= xr; x += .5) { const a = q(x, -.36, 0), b = q(x, 0, 0), m = k.p3(x, 0, 0).ppm; c.lineWidth = Math.max(1.2, .012 * m); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    // Flaeche
    const F = [q(xl, yA), q(xr, yA), q(xr, yB), q(xl, yB)], ys = F.map(p => cl(p[1], 0, HH)), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, '#7fdcea'); g.addColorStop(.35, '#45bfdc'); g.addColorStop(1, '#2a9fcd');
    c.save(); eck(F); c.fillStyle = g; c.fill(); c.clip();
    for (const x of [-2.4, -.8, .8, 2.4]) if (x > xl && x < xr) { c.beginPath(); for (let i = 0; i <= 60; i++) { const y = mix(yA + .05, yB, i / 60), p = q(x + Math.sin(y * 3.1 + t * 2.2 + x) * .035, y); i ? c.lineTo(...p) : c.moveTo(...p); } c.lineWidth = .11 * k.p3(x, mix(yA, yB, .3), EIS).ppm; c.strokeStyle = 'rgba(20,92,150,.26)'; c.stroke(); }
    for (let i = 0; i < 150; i++) { const x = mix(xl, xr, rnd(i)), y = mix(yA, yB, Math.pow(rnd(i + 200), 1.25)), l = .16 + rnd(i + 400) * .42, m = k.p3(x, y, EIS); if (m.z < .3) continue; c.beginPath(); for (let j = 0; j <= 6; j++) { const p = q(x + (j / 6 - .5) * l + Math.sin(t * .9 + i) * .08, y + Math.sin(j * 1.15 + t * 2.6 + i * 2) * .045); j ? c.lineTo(...p) : c.moveTo(...p); } c.lineWidth = Math.max(1, .022 * m.ppm); c.strokeStyle = `rgba(255,255,255,${(.32 + .3 * Math.sin(t * 2 + i * 1.7)).toFixed(3)})`; c.stroke(); }
    c.restore();
    // Eis, das vom Finger aus losrennt
    if (o.eis > .02) { const [X, Y] = o.von, B = [], A = [], n = 72; for (let i = 0; i <= n; i++) { const a = Math.PI * 2 * i / n; let r = o.eis * rauh(i); const ort = r => [X + Math.cos(a) * r, Math.max(-.7, Y + Math.sin(a) * r)]; while (r > .05 && k.p3(...ort(r), EIS).z < (o.nah ? .05 : .25)) r *= .8; B.push(q(...ort(r))); A.push([a, r]); }
      c.globalCompositeOperation = 'destination-out'; eck(B); c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over';
      c.save(); if (!vorn) { eck([q(xl, 0, 0), q(xr, 0, 0), q(xr, yB), q(xl, yB)]); c.clip(); } // nichts laeuft ueber den Beckenrand
      for (const [f, br] of [['rgba(255,255,255,.55)', .16], ['#ffffff', .05]]) for (let i = 0; i < n; i++) { const w = [X + Math.cos(A[i][0]) * A[i][1], Y + Math.sin(A[i][0]) * A[i][1]]; if (w[1] < 0 || Y + Math.sin(A[i + 1][0]) * A[i + 1][1] < 0 || w[1] > 12 || Math.abs(w[0]) > 4) continue; const p = k.p3(...w, EIS); if (p.z < .3) continue; c.beginPath(); c.moveTo(...B[i]); c.lineTo(...B[i + 1]); c.lineWidth = Math.min(br * 300, Math.max(2, br * p.ppm)); c.strokeStyle = f; c.stroke(); // Zacken voraus
        if (br < .1 && i % 2 && Y + Math.sin(A[i][0]) * (A[i][1] + .16 + rnd(i) * .3) > .03) { const e = q(X + Math.cos(A[i][0]) * (A[i][1] + .16 + rnd(i) * .3), Y + Math.sin(A[i][0]) * (A[i][1] + .16 + rnd(i) * .3)); c.beginPath(); c.moveTo(...B[i]); c.lineTo(...e); c.lineWidth = Math.min(9, Math.max(1.6, .03 * p.ppm)); c.stroke(); } } c.restore(); }
    if (k.q3.tiefe) { const z = k.q3.tiefe().z, im = c.getImageData(0, 0, W, HH), a = im.data, f = 1 / K[12]; for (let y = 0, i = 0; y < HH; y++) { const vy = (y + .5 - HH / 2) * f, w0 = K[8] * vy + K[11], wx = K[5] * f; for (let x = 0; x < W; x++, i++) if (a[i * 4 + 3] && K[2] + z[i] * (w0 + wx * (x + .5 - W / 2)) > .13) a[i * 4 + 3] = 0; } c.putImageData(im, 0, 0); }
    k.draw(c2 => c2.drawImage(wc, 0, 0));
  };
  const spritzer = (k, w, t, o = {}) => k.draw((c, tt) => { const p = k.p3(w[0], w[1], EIS); for (let i = 0; i < 9; i++) { const u = (tt * 1.5 + i / 9 + (o.i || 0)) % 1, x = p.x + (rnd(i) - .5) * 1.5 * p.ppm * (.5 + u), y = p.y - Math.sin(u * Math.PI) * (.2 + rnd(i + 9) * .35) * p.ppm; c.globalAlpha = (1 - u) * .95; shape(c, ell(x, y, (.03 + rnd(i + 5) * .03) * p.ppm), '#eafaff', { lw: Math.max(1.5, .012 * p.ppm), sh: false }); } }, true);
  const ring = (k, w, o = {}) => k.draw((c, tt) => { const p = k.p3(w[0], w[1], EIS); for (let i = 0; i < 3; i++) { const u = (tt * .7 + i / 3) % 1; c.globalAlpha = (1 - u) * .7; c.beginPath(); c.ellipse(p.x, p.y + .03 * p.ppm, (.35 + u * .9) * p.ppm, (.35 + u * .9) * p.ppm * (o.flach || .2), 0, 0, 7); c.lineWidth = Math.max(1.5, .025 * p.ppm); c.strokeStyle = '#ffffff'; c.stroke(); } }, true);

  // ---------- Schlittschuhe an nackten Fuessen ----------
  const stiefel = (c, { L }) => { // Knoechel (0, -34), Boden y 16
    shape(c, k => { k.moveTo(-36, 11); k.lineTo(66 * L, 11); k.quadraticCurveTo(84 * L, 8, 80 * L, -2); k.lineTo(90 * L, -2); k.quadraticCurveTo(92 * L, 16, 68 * L, 17); k.lineTo(-38, 17); k.closePath(); }, '#c3d2e4', { lw: 5, sh: false });
    for (const x of [-20, 40 * L]) shape(c, rr(x, -4, 12, 16, 2), '#8fa3bd', { lw: 4, sh: false });
    shape(c, k => { k.moveTo(-31, -82); k.lineTo(22, -82); k.lineTo(25, -44); k.quadraticCurveTo(38 * L, -30, 64 * L, -26); k.quadraticCurveTo(78 * L, -18, 74 * L, -3); k.lineTo(-33, -3); k.closePath(); }, '#ffffff', { lw: 8, shW: 14 });
    for (let i = 0; i < 4; i++) line(c, [[(4 + i * 7) * L, -72 + i * 13], [(24 + i * 8) * L, -70 + i * 13]], 5, '#e8453c'); };
  const KUFE = { schuh: stiefel, zehen: 0 };
  const FL = { L: [.8, .3, 'open'], R: [.8, .34, 'open'] };
  const laeuft = (k, n, a, b, o = {}) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, { dauer = k.d, ab = 0, ...r } = o; // gleiten: langer Schritt, etwas vorgebeugt
    return H.A(k, n, [[ab, a[0], a[1], EIS], [ab + dauer, b[0], b[1], EIS, 'lin']], g, { legs: 'walk', freq: .75, phase: rnd(n.length + n.charCodeAt(n.length - 1)) * 3, lean: 5, arms: 'balance', ...r, sp: { ...KUFE, ...r.sp } }); };
  const fluegel = f => ({ front: (c, i) => { for (const a of [i.aL, i.aR]) { const v = a.eb === 'hinten' || a.eb === 'hinten2' ? 1.05 : .72, x = mix(a.s[0], a.k[0], v), y = mix(a.s[1], a.k[1], v); /* hinterer Arm: weiter aussen, neben dem Rumpf */ c.save(); c.translate(x, y); c.rotate(Math.atan2(a.k[1] - a.s[1], a.k[0] - a.s[0])); shape(c, ell(0, 0, 38, 47), f, { lw: 8, shW: 16 }); shape(c, ell(0, -4, 11, 40), T.shade(f, .28), { lw: 0.01, sh: false }); shape(c, rr(20, -50, 14, 14, 4), '#ffffff', { lw: 5, sh: false }); c.restore(); } } });
  // Kratzer hinter der Kufe
  const spur = (k, a, b, u) => k.draw(c => { const p = k.p3(...a, EIS), q = k.p3(mix(a[0], b[0], u), mix(a[1], b[1], u), EIS); if (p.z < .3 || q.z < .3) return; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; for (const d of [0, .05]) { c.lineWidth = Math.max(1.5, .014 * q.ppm); c.beginPath(); c.moveTo(p.x, p.y + d * p.ppm); c.lineTo(q.x, q.y + d * q.ppm); c.stroke(); } });

  // ---------- Herr Brandt im Eis ----------
  const TIEF = .64, MITTE = [.4, 6.2]; // so weit steckt er drin
  const wulst = (k, w, vorn, br = .5, al = 1) => al > 0 && k.draw(c => { c.globalAlpha = al; const p = k.p3(w[0], w[1], EIS), m = p.ppm, n = 0; if (p.z < .3) return;
    if (vorn) for (const [x0, b, h, f] of [[-.8, .42, .05, '#d3ecfb'], [.72, .5, .06, '#d3ecfb'], [-.42, .5, .085, '#eef9ff'], [.36, .56, .075, '#e6f5fe'], [.02, .44, .05, '#ffffff']]) { const X = p.x + x0 * br * m, Y = p.y + (1 - Math.abs(x0)) * .06 * m, B = b * br * m * 1.15, H0 = h * m; shape(c, poly([[X - B, Y + H0 * .5], [X - B * .5, Y - H0 * .75], [X + B * .1, Y - H0], [X + B * .6, Y - H0 * .55], [X + B, Y + H0 * .55], [X + B * .2, Y + H0 * .95]]), f, { lw: 0.01, sh: false }); line(c, [[X - B, Y + H0 * .5], [X - B * .5, Y - H0 * .75], [X + B * .1, Y - H0], [X + B * .6, Y - H0 * .55], [X + B, Y + H0 * .55]], Math.max(1.5, .012 * m), '#8fc6ea'); line(c, [[X + B * .1, Y - H0], [X + B * .2, Y + H0 * .95]], Math.max(1, .008 * m), '#b5dcf3'); }
    else { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .2, r1 = br * 1.02, r2 = br * (1.4 + rnd(i) * 1.1), A = k.p3(w[0] + Math.cos(a) * r1, w[1] + Math.sin(a) * r1, EIS), M = k.p3(w[0] + Math.cos(a + .12) * mix(r1, r2, .5), w[1] + Math.sin(a + .12) * mix(r1, r2, .5), EIS), B = k.p3(w[0] + Math.cos(a) * r2, w[1] + Math.sin(a) * r2, EIS); c.lineWidth = Math.max(1.5, .02 * m); c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(M.x, M.y); c.lineTo(B.x, B.y); c.stroke(); } } });
  const brandt = (k, w, blick, o = {}) => { wulst(k, w, false); const f = H.A(k, 'brandtn', [w[0], w[1], EIS - TIEF], blick, { arms: 'crossed', emo: 'deadpan', schatten: 0, ...o }); wulst(k, w, true); return f; };
  const zug = (t, f = 1.05) => { const a = t * f * Math.PI * 2, h = d => { const s = Math.sin(a + d), c = Math.cos(a + d); return [.42, .12 - .62 * Math.max(-.35, s), 'palm', 0, 'front', undefined, .55 + .4 * c]; }; return { L: h(0), R: h(Math.PI) }; }; // Kraulzug

  // Reif bei -50 Grad: sitzt auf den Brauen selbst, dazu ein paar Flocken im Haar (ersetzt den Reif aus _h.js)
  // Die Reifstriche aus _h.js am Halsansatz liefen uebers Kinn: Hals solange weit nach unten legen (nach dem Kopf), in front zurueckholen und Flocken auf die Aermel setzen
  const REIF = (u = 1, hals = null, y0 = 0) => ({ mid: (c, i) => { hals = i.neck; y0 = hals[1]; }, front: (c, i) => { hals[1] = y0; if (u <= .05) return; for (const a of [i.aL, i.aR]) { if (a.eb === 'hinten' || a.eb === 'hinten2') continue; for (const [v, x, r] of [[.34, -15, 5], [.42, 12, 6], [.58, -6, 4.5], [.66, 17, 4]]) { c.beginPath(); c.arc(mix(a.s[0], a.k[0], v) + x, mix(a.s[1], a.k[1], v), r * u, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } } }, e5: { reif: 0 }, sp: u > .05 ? { browC: '#ffffff', browW: 11 + 8 * u } : {}, overHead: c => { hals[1] = y0 + 1e4; if (u <= .05) return; for (const [x, y, r] of [[-104, -92, 7], [-62, -128, 5], [-20, -108, 6], [30, -134, 7], [72, -106, 5], [108, -88, 7]]) { c.beginPath(); c.arc(x, y, r * u, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } } });

  // ================= Einstellungen =================
  // 1 Totale von hinten: Das Becken ist voll. Herr Brandt schwimmt schon.
  H.S(1, 'bad.g6', k => {
    wasser(k); const y = 6.4 - k.t * .55; k.sfx('splash', .1, .2); ring(k, [1.15, y]); H.A(k, 'brandtn', [1.15, y, EIS - 1.12], -90, { arms: zug(k.t), emo: 'neutral', schatten: 0 }); spritzer(k, [1.15, y - .1]);
    H.A(k, 'du13b', 'block', 74, { look: [.2, .2] });
  }, { weg: [0, .5, 'lin'] });
  // 2 Der Schwur auf dem Startblock, vor Zeugen
  H.S([1, 'Und'], 'bad.v1', k => {
    const h = k.w('versprochen') - .35;
    H.A(k, 'du13b', 'block', 74, { look: [.25, .35], emo: 'neutral', arms: [[0, 'down'], [h, { L: [.74, -.3, 'palm', 0, 'front', undefined, .2], R: [.18, .93, 'relax'] }]], noblink: k.t > h });
    ring(k, [.95, 1.35]); H.A(k, 'brandtn', [.95, 1.35, EIS - 1.0], -118, { arms: 'crossed', emo: 'neutral', schatten: 0, pitch: -.4 });
  }, { weg: [.45, 1, 'lin'], cam: [980, 540, 1.16] });
  // 3 Das Raedchen
  H.S([1, 'Also'], 'bad.v1', k => {
    const m = .22, w = [[0, 37], [m + .36, -50, .25]]; k.sfx('tick', m, .6); k.sfx('tick', m + .14, .5); k.sfx('freeze', m + .3, .35);
    H.handruecken(k, { wer: 'du', wert: w, x: 690, y: 640, hoch: 760, seite: 'L', nackt: 620, dreh: 1 });
    H.thermo(k, { wert: Math.round(kf([[m, 37], [m + .36, -50, 'lin']], k.t)), rad: [[m, 0], [m + .4, -260, 'lin']], wackel: [[m + .36, 0], [m + .42, 5, 'lin'], [m + .5, -3, 'lin'], [m + .58, 0, 'lin']], x: 1390, y: 540, hoch: 800, schatten: 1 });
  }, { weg: .1, scharf: [.4, 13], cam: [960, 380, 1.18] });
  // 4 Reif schiesst ueber die Brauen. DU findet das in Ordnung.
  H.S([1, 'fünfzig'], 'bad.v1', k => {
    H.A(k, 'du13b', [.62, 2.45, .16], 82, { ...REIF(EASE.io(cl((k.t - .22) / .25))), wert: [[-1, 37], [-.06, -50, .5]], look: [[0, 0, 0], [.5, 0, 0], [.62, .1, .9]], emo: 'deadpan', noblink: true });
  }, { weg: 1, scharf: [2.3, 7], cam: [960, 470, 1.12], off: .02 });
  // 5 Ein Finger
  H.S([2, 'einen'], 'bad.g2', k => {
    const r = k.w('rein') + .1, von = [-.72, .55], p = k.p3(...von, EIS); wasser(k, { nah: 1, von, eis: Math.max(0, k.t - r) ** 1.7 * 5 }); k.sfx('plopp', r, .4); k.sfx('freeze', r + .06, .6);
    if (k.t > r) k.draw(c => { const u = cl((k.t - r) / .3); c.globalAlpha = 1 - u * .5; c.beginPath(); c.ellipse(p.x, p.y, 26 + u * 40, 9 + u * 14, 0, 0, 7); c.lineWidth = 6; c.strokeStyle = '#ffffff'; c.stroke(); });
    const dy = kf([[0, -150], [r - .28, -110], [r, 0, 'in']], k.t), rot = 158, s = .8, a = rot * Math.PI / 180, sp = [-48, -262]; // Fingerkuppe
    const X = p.x - s * (sp[0] * Math.cos(a) - sp[1] * Math.sin(a)), Y = p.y + 12 - s * (sp[0] * Math.sin(a) + sp[1] * Math.cos(a)) + dy;
    H.handruecken(k, { wer: 'du', wert: -50, x: X, y: Y, hoch: 560 * s, rot, seite: 'R', nackt: 900, zahl: false, beug: [1, 0, 1.25, 1.25, 1.25] });
    k.draw(c => { c.translate(X, Y); c.rotate((rot - 180) * Math.PI / 180); H.txr(c, '−50', 0, -50 * s, 118 * s, '#ffffff', '#3f74b8', .15); }, true);
  }, { weg: .5, scharf: [2.4, 5] });
  // 6 Knister. Die Eiskante rennt einmal durchs Becken und an Herrn Brandt vorbei.
  H.S([2, 'Knister'], 'bad.g6', k => {
    const r = .7 + 13 * cl((k.t - .05) / .95) ** 1.25, y = 5.0, z = .42, st = Math.min(k.t, z); wasser(k, { von: [-.75, .15], eis: r }); k.sfx('freeze', 0, .7); k.sfx('crack', .1, .4); k.sfx('crack', z + .06, .3);
    if (k.t < z) ring(k, [.7, y]); else wulst(k, [.7, y], false); H.A(k, 'brandtn', [.7, y, EIS - 1.0], -90, { arms: zug(1.32 + st), emo: 'neutral', schatten: 0, noblink: true, look: [[0, 0, 0], [z + .22, 0, 0], [z + .3, -.3, .9]] }); if (k.t < z) spritzer(k, [.7, y - .1]); else wulst(k, [.7, y], true);
    H.A(k, 'du13b', [-.72, -.36, 0], 88, { ...REIF(), wert: -50, legs: 'crouch', lean: 10, look: [0, .8], pitch: .8, arms: { L: [.2, .6, 'relax'], R: [.05, .98, 'point', 0, 'front', undefined, .6] } });
  }, { weg: .85, off: .02 });
  // 7 Sportunterricht
  H.S(3, 'bad.g1', k => {
    k.sfx('swish', .1, .4); k.sfx('swish', .85, .35); const d = k.d;
    H.A(k, 'du13b', 'block', 78, { ...REIF(), wert: -50, arms: 'hips', emo: 'deadpan' });
    for (const [n, a, b, o] of [['b3', [1.5, .42], [1.08, .42], { arms: 'walk' }], ['b6', [-.7, .45], [-1.75, .42], { arms: FL }], ['b2', [2.6, 1.2], [2.0, 1.25], { arms: 'walk' }], ['b5', [-1.6, 1.1], [-2.9, 1.0], { lean: 9 }]]) { spur(k, a, b, cl(k.t / d)); laeuft(k, n, a, b, o); }
  }, { weg: [.05, .55, 'lin'], mood: 'froehlich' });
  // 8 Einer hat Schwimmfluegel an. Sicher ist sicher.
  H.S([3, 'Badesachen'], 'bad.g4', k => {
    k.sfx('swish', .15, .4);
    laeuft(k, 'b9', [1.5, 2.9], [.5, 2.5]);
    laeuft(k, 'b7', [2.5, 5.5], [1.5, 5.0], { arms: 'balance', lean: -3, freq: .9, emo: 'determined', look: [0, .5], ...fluegel('#ff8a2a') });
  }, { weg: .5, scharf: [3.2, 5], off: .04 });
  // 9 In der Mitte
  H.S([3, 'Mitte'], 'bad.g6', k => {
    const Q = [.2, 5.6], w0 = k.t * .25, L = ['b1', 'b10', 'b3', 'b5', 'b2'].map((n, i) => { const a = w0 + [-35, 45, 82, 120, 185][i] * Math.PI / 180, R = [2.75, 2.1]; return { n, x: Q[0] + Math.cos(a) * R[0], y: Q[1] + Math.sin(a) * R[1], b: Math.atan2(Math.cos(a) * R[1], -Math.sin(a) * R[0]) * 180 / Math.PI, i }; }).sort((a, b) => b.y - a.y);
    k.sfx('swish', .3, .35); let da = 0; for (const p of L) { if (!da && p.y < Q[1]) { brandt(k, Q, -84); da = 1; } H.A(k, p.n, [p.x, p.y, EIS], p.b, { legs: 'walk', freq: .75, phase: p.i, lean: 6, arms: p.i % 2 ? 'balance' : 'walk', sp: KUFE }); }
  }, { weg: [0, .7, 'lin'], off: .2 });
  // 10 bis zum Bauch
  H.S([3, 'bis'], 'bad.g3', k => {
    brandt(k, [-.05, 5.2], 214, { noblink: true, look: [[0, 0, 0], [.5, 0, 0], [.6, .5, 0]] });
  }, { weg: [0, .5, 'lin'], scharf: [2.9, 5] });
  // 11 Jule bremst
  H.S([3, 'Eis'], 'bad.g4', k => {
    const s = .5, J = [2.3, 5.6]; k.sfx('squeak', s - .12, .4); k.sfx('swish', .05, .3);
    H.A(k, 'juleb', [[0, 3.9, 4.4, EIS], [s, ...J, EIS, 'out']], 140, { legs: [[0, 'walk'], [s - .22, 'wide'], [s + .5, 'stand']], freq: .75, lean: [[0, 6], [s - .15, 6], [s, -9, 'io'], [s + .3, 0, 'io']], arms: [[0, 'balance'], [s + .3, 'behind']], look: [0, .3], emo: 'neutral', tilt: [[s + .3, 0], [s + .6, 7, 'io']], sp: KUFE });
    if (k.t > s - .14 && k.t < s + .5) k.draw(c => { const p = k.p3(J[0], J[1], EIS), u = (k.t - s + .14) / .64; for (let i = 0; i < 26; i++) { const v = .3 + rnd(i) * .9; c.globalAlpha = 1 - u; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x + (.1 + v * u) * p.ppm * .9, p.y - (Math.sin(u * 2.6) * rnd(i + 40) * .4) * p.ppm, (.012 + rnd(i + 70) * .03) * p.ppm, 0, 7); c.fill(); } });
    brandt(k, [.35, 5.53], 0, { zu: J, weich: 1.5 });
  }, { weg: .5, off: .04 });
  // 12 Noch zehn Bahnen!
  H.S(5, 'bad.g3', k => {
    const a = k.w('zehn') - .15, u = Math.max(0, k.t - a); k.sfx('swish', a + .1, .25); k.sfx('squeak', a + .5, .25);
    brandt(k, [-.3, 4.98], 226, { emo: 'neutral', arms: k.t < a ? 'crossed' : zug(.2 + u, .8), noblink: true });
  }, { weg: 1, scharf: [2.6, 6], off: .02 });
  // 13 Die Feuerwehr saegt, wie im Zeichentrick
  const kreis = (k, w, r, u) => k.draw(c => { c.beginPath(); for (let i = 0; i <= 60 * u; i++) { const a = -2.2 + i / 60 * 6.2832, p = k.p3(w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, EIS); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } const m = k.p3(...w, EIS).ppm; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.lineWidth = .07 * m; c.stroke(); c.strokeStyle = '#2d6f9f'; c.lineWidth = .035 * m; c.stroke(); });
  const block = (k, w, h, { al = 1, ...o } = {}) => { const z = EIS - .86 + h; H.A(k, 'brandtn', [w[0], w[1], z + .04], o.blick, { arms: 'crossed', emo: 'deadpan', schatten: h > .5 ? .5 : 0, ...o }); k.prop('e5_eisblock', { welt: [w[0], w[1], z], br: 370, ho: 350, a: .5, alpha: al, tiefe: -.12, schatten: h > .5 ? 1 : 0, breit: .45, weit: 1.2, gross: 2 }); };
  const fuge = (k, w, r, von, bis) => k.draw(c => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = mix(von, bis, i / 40), p = k.p3(w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, EIS); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } const m = k.p3(...w, EIS).ppm; c.lineCap = 'round'; for (const [f, b] of [['#ffffff', .07], ['#2d6f9f', .035]]) { c.strokeStyle = f; c.lineWidth = b * m; c.stroke(); } });
  // Griff in den Haenden, Blatt laeuft genau auf den Punkt ziel in der Fuge zu und verschwindet dort im Eis
  // ab u > 0 wird sie aus der Fuge gezogen und flach aufs Eis gelegt (Mitte bei ort)
  const saege = (k, f, d, s, ziel, u = 0, ort = ziel) => k.draw(c => { const hx = (f.handL[0] + f.handR[0]) / 2, hy = (f.handL[1] + f.handR[1]) / 2, q = k.p3(...ziel, EIS), n = Math.hypot(q.x - hx, q.y - hy), m = Math.max(f.ppm / 400 * .8, n / 225);
    if (u > 0) { const e = k.p3(...ort, EIS), g = e.ppm / 400 * .8, w = Math.atan2(q.y - hy, q.x - hx) + Math.PI, M = mix(m, g, u), W1 = d > 0 ? Math.PI * 2 : Math.PI; c.beginPath(); c.rect(0, 0, W, mix(q.y, HH, cl(u * 3)) + .012 * f.ppm); c.clip(); c.translate(mix(hx, e.x + d * 128 * g, u), mix(hy, e.y, u) - Math.sin(u * Math.PI) * .06 * f.ppm); c.rotate(mix(w, W1, u)); c.scale(M, d * M * mix(1, .6, u)); c.translate(-128 + s * 300 * (1 - u), 0); P.draw(c, 'e5_saege', {}, 0); return; }
    for (let i = 0; i < 7; i++) { const u = (k.t * 2.6 + i / 7) % 1; c.globalAlpha = 1 - u; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q.x + (rnd(i) - .5) * .34 * u * f.ppm, q.y - Math.sin(u * 2.8) * (.06 + rnd(i + 9) * .1) * f.ppm, .016 * f.ppm, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(0, 0, W, q.y + .012 * f.ppm); c.clip(); c.translate(hx, hy); c.rotate(Math.atan2(q.y - hy, q.x - hx) + Math.PI); c.scale(m, d * m); c.translate(-128 + s * 300, 0); P.draw(c, 'e5_saege', {}, 0); c.restore(); });
  H.S(6, 'bad.g3', k => {
    const h = k.w('raus') - .12, u = cl(k.t / h), hub = mix(.86 - .04 - TIEF, .62, EASE.io(cl((k.t - h) / .5))), weg = k.t < h ? 0 : cl((k.t - h) / .16), leg = k.t < h ? 0 : EASE.io(cl((k.t - h + .02) / .34)), s = Math.sin(Math.min(k.t, h) * 15) * .05, B = [.45, 5.4], arm = () => ({ L: [.0 + s, .62, 'grip', 0, 'front', undefined, .7 + s * 2], R: [.0 + s, .62, 'grip', 0, 'front', undefined, .7 + s * 2] });
    k.sfx('metal', .15, .25); k.sfx('metal', .75, .2); k.sfx('crack', h, .4);
    const RE = -.71, LI = RE + Math.PI, off = .3, st = mix(-off, off, u), an = a => [B[0] + Math.cos(a) * .66, B[1] + Math.sin(a) * .66]; // Fuge fast rundum fertig, das letzte Stueck schliessen die beiden Saegen links und rechts
    if (k.t < h) { fuge(k, B, .66, RE + off, LI + st); fuge(k, B, .66, LI + off, RE + st + Math.PI * 2); } else kreis(k, B, .66, 1);
    const f2 = H.A(k, 'fw2', [-.46, 6.17, EIS], -30, { legs: 'kneel', arms: [[0, arm()], [h, H.TRAEGT]], look: [0, .5], lean: 8 }); saege(k, f2, -1, s, an(LI + st), leg, [-.47, 5.62]);
    if (k.t < h) brandt(k, B, 224, {}); else { wulst(k, B, false, .5, 1 - weg); block(k, B, hub, { blick: 224, al: weg }); wulst(k, B, true, .5, 1 - weg); }
    const f1 = H.A(k, 'fw1', [1.44, 4.53, EIS], 150, { legs: 'kneel', arms: [[0, arm()], [h, H.HALT(.7, .3)]], look: [0, .5], lean: 8 }); saege(k, f1, 1, -s, an(RE + st), leg, [.95, 4.45]);
  }, { weg: [.1, .8, 'lin'], tint: ABEND, off: .06 });
  // 14 Er klopft gegen die Stoppuhr
  H.S([6, 'Er'], 'bad.g4', k => {
    const T0 = k.w('klopft') + .1, n = [T0, T0 + .34, T0 + .68], v = n.reduce((a, t) => a + Math.max(0, 1 - Math.abs(k.t - t) / .14), 0); n.forEach(t => k.sfx('knock', t, .3));
    H.A(k, 'brandtn', [.55, 6.55, -.42], 128, { emo: 'deadpan', look: [.15, .8], pitch: .5, noblink: true, arms: { L: [.02, .36, 'grip', 0, 'front', undefined, .6], R: [mix(.08, -.12, v), .15, 'point', 0, 'front', undefined, .62] }, hold: { L: { p: 'e5_stoppuhr', s: 2.4, y: -78, zeit: 1.1 } } });
  }, { weg: .5, tint: ABEND, scharf: [2.0, 6] });
  // 15 Eingefroren. Zaehlt nicht.
  H.S(7, 'bad.g3', k => {
    const B = [.6, 5.95]; kreis(k, B, .6, 1); block(k, B, .86, { blick: 224, noblink: true, look: [[0, .1, .8], [.7, .1, .8], [.82, 0, 0]] });
  }, { weg: [.4, 1, 'lin'], tint: ABEND, scharf: [4.2, 4] });
  // 16 Pokalfigur. Die Feuerwehr wartet. Keiner sagt etwas.
  H.S([7, 'Mittwoch'], 'bad.g6', k => {
    const B = [.25, 4.2]; kreis(k, B, .62, 1);
    H.A(k, 'fw2', [-1.15, 4.75, EIS], -70, { arms: 'hips' }); block(k, B, .86, { blick: -82, noblink: true }); H.A(k, 'fw1', [1.6, 4.5, EIS], -112, {});
    H.A(k, 'du13b', [-.72, -.36, 0], 80, { ...REIF(), wert: -50 }); H.A(k, 'juleb', [1.55, -.45, 0], 108, { arms: 'behind' });
  }, { weg: .4, tint: ABEND, off: .04 });
};
