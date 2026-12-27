// Kapitel 12 "fieber": neununddreissig Komma fuenf, im Bett. Tag (kinderzimmer a) -> Abend (b) -> Morgen (a, gelb).
// Das Bett steht in der Kulisse (x -2,62..-,62, y 1,36..2,36, Decke bei z ,6, Kopfende links). DU steckt dahinter im Bett, die Beule der Decke wird als Gitter dazu gezeichnet.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), R = require('../../engine/rig'), F3 = require('../../engine/fahrt'), CAST = require('../cast'), { P, shape, line, rr, ell, poly, smooth, tube, col, shade, rnd, clamp, INK, EASE } = T, Look = R.Look, D = Math.PI / 180;
  const mix = (a, b, u) => a + (b - a) * u, st = (x, a, b) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const MORGEN = '#ffe9c4', ABENDL = [.78, .76, .98], STUHL = [-2.47, 1.08];

  // ---------- Hand genau an einen Bildpunkt fuehren ----------
  // greif(k, name, ort, blick, { ...H.A-Optionen, ziel: { R: [x, y, 'hand'], L: ... } }): rechnet die Armhaltung aus (Probelauf ohne Zeichnen, dreimal nachgestellt)
  const greif = (k, n, welt, blick, o = {}) => {
    const { ziel, ...r } = o, B = Object.assign({}, R.BUILDS[CAST[n].build || 'teen'], CAST[n].dims || {}), LEN = B.arm[0] + B.arm[1], alt = F3.setzen, ruhe = typeof r.arms === 'object' && !Array.isArray(r.arms) ? r.arms : { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] }, arms = { ...ruhe };
    for (const s in ziel) arms[s] = [.1, .4, ziel[s][2] || 'open', 0, 'front', undefined, .4];
    F3.setzen = () => {};
    try { for (let i = 0; i < 3; i++) { const f = H.A(k, n, welt, blick, { ...r, hold: undefined, arms }), w = (f.dreh || 0) * D, s = Math.sin(w), z = Math.cos(w);
      for (const q in ziel) { const d = q === 'L' ? -1 : 1, a = arms[q] = [...arms[q]], dx = (ziel[q][0] - f['hand' + q][0]) / f.s / LEN, dy = (ziel[q][1] - f['hand' + q][1]) / f.s / LEN; if (Math.abs(z) > Math.abs(s)) a[0] += dx * d / z; else a[6] += dx / s; a[1] += dy; a[0] = clamp(a[0], -1.2, 1.4); a[1] = clamp(a[1], -1.2, 1.4); a[6] = clamp(a[6], -1.2, 1.4); } } } finally { F3.setzen = alt; }
    return H.A(k, n, welt, blick, { ...r, arms }); };

  // ---------- Decke mit Beule ----------
  const PROF = { sitzt: [[-1.8, 0], [-1.64, .15], [-1.34, .26], [-1.1, .19], [-.95, .12], [-.68, 0]], liegt: [[-1.86, .03], [-1.79, .38], [-1.62, .37], [-1.3, .27], [-1.0, .2], [-.86, .13], [-.68, 0]] };
  const hoehe = (L, x) => { if (x <= L[0][0] || x >= L[L.length - 1][0]) return 0; let i = 1; while (x > L[i][0]) i++; return mix(L[i - 1][1], L[i][1], st(x, L[i - 1][0], L[i][0])); };
  const decke = (k, art, o = {}) => { const L = PROF[art], x0 = L[0][0], x1 = L[L.length - 1][0], N = 30, M = 12, y0 = 1.43, y1 = 2.24, atem = 1 + (o.atem || 0) * Math.sin(k.t * 1.7);
    const z = (x, v) => .606 + hoehe(L, x) * atem * Math.pow(Math.sin(Math.PI * clamp(v)), .7) + (o.falte ? o.falte(x, v) : 0), pkt = (i, j) => { const x = mix(x0, x1, i / N), v = j / M; return [x, mix(y0, y1, v), z(x, v)]; };
    H.imBild(k, [art === 'liegt' ? -1.22 : -1.6, 1.87, .6], c => { const G = []; for (let i = 0; i <= N; i++) { G.push([]); for (let j = 0; j <= M; j++) { const w = pkt(i, j); G[i].push({ w, p: k.p3(...w) }); } }
      const K = k.q3.kam, F = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = G[i][j], b = G[i + 1][j], d = G[i][j + 1], e = G[i + 1][j + 1], u = b.w.map((v, q) => v - a.w[q]), v = d.w.map((x, q) => x - a.w[q]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n), hell = (n[0] * .22 - n[1] * .5 + n[2] * .84) / l; F.push({ q: [a, b, e, d], t: (a.p.z + e.p.z) / 2, hell, i }); }
      F.sort((a, b) => b.t - a.t); const pfad = q => { c.beginPath(); q.forEach((e, i) => i ? c.lineTo(e.p.x, e.p.y) : c.moveTo(e.p.x, e.p.y)); c.closePath(); }; c.lineJoin = 'round';
      const basis = o.f || '#ff9e42';
      for (const f of F) { pfad(f.q); const s = clamp(f.hell, -.2, 1), g = f.i < (art === 'liegt' ? 3 : 2) && o.saum !== 0 ? '#f7e3bd' : basis, w = shade(g, (s - .84) * .62); c.fillStyle = c.strokeStyle = col(w); c.lineWidth = 1.6; c.fill(); c.stroke(); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -1.72 + i * .2 + (j % 2) * .1, v = .1 + j * .25; if (x > x1 - .08 || x < x0 + .16) continue; const yy = mix(y0, y1, v), pts = []; for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283 + i, ra = .042 * (q % 2 ? .45 : 1), X = x + Math.cos(a) * ra, V = v + Math.sin(a) * ra / (y1 - y0); pts.push(k.p3(X, mix(y0, y1, V), z(X, V) + .003)); } const m = k.p3(x, yy, z(x, v) + .003), vor = k.p3(x, yy - .12, z(x, v - .12 / (y1 - y0))); if (vor.y < m.y + 1) continue; c.beginPath(); pts.forEach((e, q) => q ? c.lineTo(e.x, e.y) : c.moveTo(e.x, e.y)); c.closePath(); c.fillStyle = col('#fff0c9'); c.fill(); }
    }, { tiefe: 0, weit: 6, gross: 4, unten: 2 }); };

  // ---------- DU im Bett ----------
  const duSitzt = (k, o = {}) => { const { profil = 'sitzt', ohneDecke, x = -1.76, ...r } = o; const f = greif(k, 'du13n', [x, 1.9, .16], -28, { wert: 39.5, emo: 'deadpan', schatten: 0, tiefe: .12, arms: { L: [.1, .7, 'relax', 0, 'front', undefined, .4], R: [.1, .7, 'relax', 0, 'front', undefined, .4] }, ...r }); if (!ohneDecke) decke(k, profil); return f; };
  const lappenAuf = (reif = 0) => c => { c.save(); c.translate(6, -84); c.rotate(.03); c.scale(1.75, 1.5); P.draw(c, 'e5_lappen', { reif, tropft: 0 }, 0); c.restore(); };
  const duLiegt = (k, o = {}) => { const { lappen, reif = 0, rot = -58, x = -1.3, ...r } = o; const f = H.A(k, 'du13n', [x, 1.9, .2], undefined, { dreh: 16, rot, emo: 'sleep', noblink: true, schatten: 0, tiefe: 0, legs: 'stand', arms: { L: [.02, .8, 'relax'], R: [.02, .8, 'relax'] }, wert: 37, overHead: lappen ? lappenAuf(reif) : undefined, ...r }); decke(k, 'liegt', { atem: .02 }); return f; };
  const STIRN = (f, rot = -58) => { const a = rot * D, x = f.head[0] - f.hip[0], y = f.head[1] - f.hip[1] - f.r * .56; return [f.hip[0] + x * Math.cos(a) - y * Math.sin(a), f.hip[1] + x * Math.sin(a) + y * Math.cos(a)]; }; // f.head kennt die Drehung rot nicht

  // H.A zeichnet das Loch im Handschuh nicht, wenn der Arm als 'hinten' gilt (erhobener ferner Arm): hier nachgetragen
  const KUPPE = { open: [-5, 56], grip: [14, 26], relax: [3, 42] };
  const lochHinten = (c, i) => { const a = i.aR; if (a.eb !== 'hinten') return; const s = Math.sin(i.dreh * D), hd = Math.abs(s) > .5 ? Math.sign(s) : a.d * Math.sign(Math.cos(i.dreh * D)), g = i.B.aw / 54 * 1.02 * 1.42 * (CAST.papal.handS || 1), W = CAST.papal.handschuh, fl = (p, f, lw) => shape(c, p, f, { lw, sh: false });
    c.save(); c.translate(a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16); c.rotate(a.ang - Math.PI / 2); c.scale(hd * g, g); c.translate(...(KUPPE[a.type] || KUPPE.relax)); fl(ell(0, -3, 13, 9), shade(W, -.22), 0); fl(ell(0, 4, 8.5, 10), '#d9b49c', 4); line(c, [[-3, 8], [3, 8]], 2.4, '#f3dccb'); for (const d of [-1, 1]) line(c, [[d * 11, -4], [d * 14, 3]], 3, shade(W, -.3)); c.restore(); };
  // Holzleiste ueber dem Spalt zwischen Dielen und Flur (Tueroeffnung x 0..,92, Wand bei y 2,4)
  const schwelle = (k, f = '#d08a45') => H.imBild(k, [.46, 2.47, .01], c => { const e = (x, y, z) => { const p = k.p3(x, y, z); return [p.x, p.y]; }, zu = (L, g) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = col(g); c.fill(); };
    zu([e(0, 2.395, 0), e(.9, 2.395, 0), e(.9, 2.395, .02), e(0, 2.395, .02)], shade(f, -.35)); zu([e(0, 2.395, .02), e(.9, 2.395, .02), e(.9, 2.57, .02), e(0, 2.57, .02)], f); }, { tiefe: .02, weit: 2 });

  // ---------- Papa auf dem Stuhl neben dem Kopfende ----------
  const papaSitzt = (k, o = {}) => { H.inWelt(k, 'e5_stuhl', [STUHL[0], STUHL[1] + .06], { breit: .24, tiefe: .1 }); const { zielR, zielL, ...r } = o, B = CAST.papal; return greif(k, 'papal', STUHL, 28, { legs: 'sit', seat: H.sitz(B.h || 1.85, 'adult', .4), tiefe: -.1, schlag: 0, noblink: true, lean: -3, front: lochHinten, emo: 'neutral', arms: { L: [-.02, .74, 'relax', 0, 'front', undefined, .3], R: [-.02, .78, 'relax', 0, 'front', undefined, .3] }, ...r, ziel: { ...(zielR ? { R: zielR } : {}), ...(zielL ? { L: zielL } : {}) } }); };
  const THERM = (o = {}) => ({ p: 'e5_thermo', s: .42, messen: 1, wert: 39.5, ...o });
  const arzt = (k, welt, blick, o = {}) => greif(k, 'aerztin', welt, blick, { emo: 'deadpan', schlag: .25, ...o });

  // ---------- Schwimmbad: offenes Wasser zwischen Schollen ----------
  const SCHOLLEN = Array.from({ length: 26 }, (_, i) => [-3.4 + (i % 5) * 1.7 + (rnd(i) - .5) * .7, .75 + Math.floor(i / 5) * 1.25 + (rnd(i + 9) - .5) * .5, .36 + rnd(i + 5) * .36, i]);
  const wasser = (k, o = {}) => H.imBild(k, [0, o.y || 5, -.12], c => { const zu = L => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); }, nah = p => p.z > .35;
    const ran = [], Y1 = o.y1 || 11.9; for (const [x, y] of [[-3.93, .1], [3.93, .1], [3.93, Y1], [-3.93, Y1]]) ran.push(k.p3(x, y, -.1)); zu(ran); c.fillStyle = col('#2fa9c4'); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 60; i++) { const x = -3.8 + rnd(i) * 7.6, y = .3 + rnd(i + 70) * (Y1 - .6), a = k.p3(x, y, -.1), b = k.p3(x + .35 + rnd(i + 3) * .4, y + .04 * Math.sin(k.t * 2 + i), -.1); if (nah(a) && nah(b)) line(c, [[a.x, a.y], [(a.x + b.x) / 2, a.y - 3 - Math.sin(k.t * 2 + i) * 2], [b.x, b.y]], 4, '#8fe0ea'); } c.restore();
    for (const [x, y, r, i] of SCHOLLEN) { if (y + r > Y1) continue; const n = 7, X = x + Math.sin(k.t * .5 + i) * .05, w = Math.sin(k.t * 1.3 + i * 2) * .012, ecke = z => Array.from({ length: n }, (_, j) => { const a = j / n * 6.283 + rnd(i) * 3, q = r * (.78 + rnd(i * 7 + j) * .34); return k.p3(X + Math.cos(a) * q * 1.15, y + Math.sin(a) * q, z + w); }), u = ecke(-.12), v = ecke(-.02); if (![...u, ...v].every(nah)) continue; const lw = clamp(v[0].ppm / 40, 2, 6); c.lineJoin = 'round'; for (const [Q, f] of [[u, '#7fc0e2'], [v, '#eef9ff']]) { zu(Q); c.strokeStyle = col(INK); c.lineWidth = lw * 1.6; c.stroke(); c.fillStyle = col(f); c.fill(); } } }, { tiefe: 0, weit: 12, gross: 6, unten: 6 });

  // ======================================================================================================================
  // 1 Schwimmbad: Schollen im Becken
  H.S(1, 'bad.g6', k => { wasser(k); k.sfx('splash', .35, .2);
    H.A(k, 'brandt', [-.48, -.75], 78, { arms: 'hips' });
  }, { weg: [.1, .6, 'lin'], mood: 'froehlich' });
  // Herr Brandt will trotzdem starten
  H.S([1, 'Herr'], 'bad.g1', k => { const z = k.w('trotzdem') - .05; wasser(k, { y: 1.6, y1: 5.2 });
    H.A(k, 'b3', [1.55, -1.7], 100, { arms: 'crossed', emo: 'worried' }); H.A(k, 'juleb', [.95, -1.75], 100, { arms: 'crossed', emo: 'deadpan', look: [0, .4] }); H.A(k, 'b5', [2.2, -1.75], 100, { arms: 'crossed', emo: 'worried', look: [0, .5] });
    H.A(k, 'brandt', [-.95, -.55], [[0, 60], [.4, 48]], { arms: [[0, 'hips'], [z, { L: [.2, .5, 'fist'], R: [.75, .52, 'point', 0, 'front', undefined, .5] }]], emo: 'smug', noblink: k.t > z });
    k.sfx('whistle', z, .25);
  }, { weg: .55 });
  // DU liegt krank im Bett. Und sieht sehr gesund aus.
  const comic = (k, f, o = {}) => k.draw(c => { const x = (f.handL[0] + f.handR[0]) / 2, y = (f.handL[1] + f.handR[1]) / 2, s = f.ppm / 400; c.translate(x + (o.dx || 0), y - 12 * s); c.scale(s * 1.02, s * 1.02); Look.strich = F3.strich(s); P.draw(c, 'e5_comic', {}, k.t); Look.strich = 1; });
  H.S([1, 'Also'], 'zimmer.sz1', k => { const t = k.w('krank') - .1; k.sfx('tick', t, .5);
    const p = k.p3(-1.46, 1.75, .93); duSitzt(k, { look: [[0, .1, .8], [t - .3, .1, .8], [t - .1, .5, .5]], hold: { R: { p: 'e5_thermo', s: .42, wert: [[0, 37], [t, 37], [t + .05, 39.5, 'lin']], rad: [[t - .3, 0], [t + .3, 160]] } }, ziel: { R: [p.x + 26, p.y, 'grip'], L: [p.x - 40, p.y + 26, 'open'] } }); H.inWelt(k, 'e5_comic', [-.98, 1.5, .74], { rot: 8, s: .95, schatten: 0, tiefe: -.3 });
  }, { weg: [0, .5, 'lin'], cam: [900, 480, 1.5] });
  // 39,5
  H.S([1, 'Neununddreißig'], 'zimmer.sz2', k => { k.schaerfe(.4, 9);
    H.handruecken(k, { wer: 'du', wert: 39.5, x: [[0, 900], [.3, 930]], y: [[0, 720], [.3, 640]], hoch: 760, aermel: '#3fbdac', rot: -8 }); H.thermo(k, { wert: 39.5, hoch: 560, x: 1560, y: 520, rad: 160 });
  }, { weg: .5, cam: [[0, 860, 560, 1.3], [2.2, 875, 545, 1.38, 'lin']] });

  function comicHand(k) { const p = k.p3(-1.5, 1.75, .92), b = .13 * p.ppm; return { L: [p.x - b, p.y, 'grip'], R: [p.x + b, p.y, 'grip'] }; }
  function arztMund(k, v, q) { const a = k.p3(FUSS[0] - .74, FUSS[1], 1.2); return [mix(q.x + .12 * q.ppm, a.x, v), mix(q.y - .2 * q.ppm, a.y, v), 'grip']; }
  // 2 Die Aerztin misst: Ohr, Arm, grosser Zeh. Immer derselbe Ernst.
  const LINKS = [-2.36, 1.08], FUSS = [-.3, 1.62];
  const ZEH = [-.9, 1.78, .7]; // grosser Zeh und Fuss, der hinten aus der Decke schaut
  const zeh = k => H.imBild(k, [-.8, 1.8, .6], c => { const q = k.p3(...ZEH), s = q.ppm / 400, f = '#eda58a', wulst = [[-74, 34], [-52, 2], [-10, -12], [38, -4], [72, 34], [40, 58], [-40, 58]]; c.translate(q.x, q.y); c.scale(s, s); shape(c, smooth([[-34, 40], [-38, -40], [-32, -78], [24, -82], [40, -40], [32, 40]]), f, { lw: 9, shW: 16 }); for (const [x, y, r] of [[31, -86, 12], [15, -94, 13], [-3, -97, 14]]) shape(c, ell(x, y, r, r * 1.15), f, { lw: 7, sh: false }); shape(c, ell(-29, -102, 22, 28), f, { lw: 8, shW: 8 }); shape(c, rr(-41, -122, 22, 20, 8), shade(f, .3), { lw: 5, sh: false }); shape(c, smooth(wulst), '#ff9e42', { lw: 0, sh: false }); line(c, [[-60, 12], [-36, -4], [-8, -11], [34, -4], [60, 16]], 9, '#f7e3bd'); }, { tiefe: -.25 });
  // Ohr
  H.S([2, 'Die'], 'zimmer.sz1', k => { const t = k.w('Ohr') - .02; k.sfx('ding', t, .3);
    const f = duSitzt(k, { look: [[0, .1, .8], [t, .1, .8], [t + .12, -.7, -.1]], noblink: k.t > t - .1, ziel: comicHand(k) }); comic(k, f);
    const e = [f.head[0] - f.r * 1.12, f.head[1] + f.r * .18], u = st(k.t, t - .45, t); arzt(k, [-2.51, 1.0], 34, { tiefe: -.7, ziel: { R: [mix(e[0] - .5 * f.ppm, e[0] - .13 * f.ppm, u), mix(e[1] + .5 * f.ppm, e[1] + .17 * f.ppm, u), 'grip'] }, hold: { R: { ...THERM(), wert: k.t < t ? 37 : 39.5, rot: [[0, -88], [t - .45, -88], [t, -132]], under: true } }, look: [.6, .1], noblink: k.t > t - .1 });
  }, { weg: [.2, .45, 'lin'], cam: [720, 400, 1.7] });
  // unterm Arm
  H.S([2, 'unterm'], 'zimmer.sz2', k => { const t = k.w('Arm') - .02; k.sfx('ding', t, .3);
    const f = duSitzt(k, { look: [-.7, .4], emo: 'deadpan', noblink: true, arms: { L: [.8, -.9, 'open', 0, 'front', undefined, .1], R: [.1, .6, 'relax', 0, 'front', undefined, .5] } });
    arzt(k, [-2.36, 1.08], 34, { dy: 130, ziel: { R: [f.neck[0] - .2 * f.ppm - f.r * .5, f.neck[1] + f.r * .62, 'grip'] }, hold: { R: { ...THERM(), rot: -88 } }, look: [.6, .3], noblink: true });
  }, { weg: .1, cam: [720, 440, 1.08] });
  // am grossen Zeh
  H.S([2, 'und'], 'zimmer.sz1', k => { const t = k.w('Zeh') - .02; k.sfx('ding', t, .3);
    const f = duSitzt(k, { look: [.7, .3], noblink: k.t > t - .1, ziel: comicHand(k) }); comic(k, f); zeh(k);
    const q = k.p3(...ZEH), m = q.ppm, x = q.x - .02 * m, y = q.y - .27 * m, u = st(k.t, t - .4, t); arzt(k, [-.1, 1.62], 186, { dy: 0, ziel: { R: [mix(x + .55 * m, x + .28 * m, u), mix(y + .12 * m, y, u), 'grip'] }, hold: { R: { ...THERM(), rot: 90, under: true } }, look: [.4, .5], noblink: k.t > t - .1 });
  }, { weg: .6, cam: [1080, 420, 1.62] });
  // 3 "Neununddreissig fuenf. Ueberall."
  H.S(3, 'zimmer.sz2', k => { const u = k.w('Überall') - .1; k.sfx('ding', u + .1, .2);
    const f = duSitzt(k, { x: -1.64, look: [[0, .1, .8], [u, .1, .8], [u + .1, -.8, .2]], ziel: comicHand(k) }); comic(k, f);
    const q = k.p3(-2.54, 2.2, .95), v = st(k.t, u - .3, u + .1), w = k.p3(-2.02, 1.2, .98); arzt(k, [-2.48, 1.08], [[0, 0], [u - .3, 0], [u + .1, 20]], { dy: 74, ziel: { R: [mix(w.x, q.x, v), mix(w.y, q.y - .23 * q.ppm, v), 'grip'] }, hold: { R: { ...THERM(), rot: [[0, 0], [u - .3, 0], [u + .1, 8]] } }, look: [[0, .3, .6], [.4, .1, 0], [u - .3, .1, 0], [u, .6, .6]] });
  }, { weg: [.1, .5, 'lin'], cam: [740, 440, 1.12] });
  // 4 Die Bettdecke auch. Und sie selbst.
  H.S(4, 'zimmer.sz1', k => { const a = k.w('Bettdecke') - .05, s = k.w('auch') + .3; k.sfx('ding', a, .2); k.sfx('ding', s + .25, .2);
    const f = duSitzt(k, { look: [[0, .8, .4], [s, .8, .4], [s + .3, .8, -.1]], noblink: true, ziel: comicHand(k) }); comic(k, f);
    const q = k.p3(-1.12, 1.6, .8), v = st(k.t, s - .1, s + .25); arzt(k, FUSS, [[0, 200], [s, 200], [s + .3, 194]], { hold: { R: { ...THERM(), rot: [[0, 30], [s, 30], [s + .3, -96]] } }, look: [[0, -.2, .3], [a, 0, 0], [s, 0, 0], [s + .2, -.2, -.6]], noblink: k.t > s - .2, ziel: { R: arztMund(k, v, q) } });
  }, { weg: .75, cam: [1080, 440, 1.5] });
  // 5 "Es steht auf deiner Hand."
  H.S(5, 'zimmer.sz1', k => { const w = k.w('Hand') + .02, u = st(k.t, w + .12, w + .62), p = k.p3(-1.44, 1.7, .98), q = k.p3(-1.28, 1.7, .72);
    H.A(k, 'mama', [-2.34, .72], -18, { arms: 'crossed', lean: -5, emo: 'deadpan', look: [.3, .1], noblink: k.t > w });
    duSitzt(k, { zahl: 'R', zahlG: 1.25, look: [[0, -.7, 0], [w - .3, -.7, 0], [w - .1, .2, .8], [w + .5, .2, .8], [w + .62, .7, -.1]], noblink: k.t > w - .3, ziel: { R: [mix(p.x, q.x, u), mix(p.y, q.y + 46, u), 'relax'] } });
  }, { weg: .15, cam: [640, 440, 1.6] });

  // 6 Abend. In der Tuer steht Papa. Er sieht die Zahl.
  H.S(6, 'zimmer.cs6', k => { const g = k.le(6) === undefined ? 1.2 : 0, b = k.w('Ihm') - .3 + .0, a = b - .48; k.sfx('glass', b, .6); k.sfx('door', .02, .15);
    const f = H.A(k, 'papajl', [.7, 3.08], 218, { arms: { L: [.15, .92, 'relax'], R: [[0, 0]] && [.12, .52, k.t < a ? 'grip' : 'open', 0, 'front', undefined, .55] }, emo: [[0, 'neutral'], [a - .12, 'worried']], look: [[0, 0, 0], [a - .3, -.3, .2]], noblink: true });
    const u = clamp((k.t - a) / .48); if (u < 1) k.draw(c => { const s = f.ppm / 400; c.translate(f.handR[0] + 6 * s, f.handR[1] + 26 * s + u * u * 1.15 * f.ppm); c.rotate(u * 1.1); c.scale(s, s); Look.strich = F3.strich(s); P.draw(c, 'e5_tasse', { art: 'ruhig' }, 0); Look.strich = 1; });
  }, { weg: [0, .55, 'lin'], mood: 'ruhig' });
  H.S([6, 'Ihm'], 'zimmer.cs4', k => { k.schaerfe(9, 0); schwelle(k);
    H.A(k, 'papajl', [.44, 2.42], 232, { arms: 'down', emo: 'worried', noblink: true });
    H.aufBoden(k, c => { const u = 1 + .18 * clamp(k.t); c.scale(u, u); shape(c, smooth([[-150, -8], [-96, -62], [-10, -50], [70, -70], [140, -26], [150, 34], [70, 56], [10, 88], [-60, 58], [-128, 48]]), '#b5652a', { lw: 9, sh: false }); for (const [x, y, w] of [[-86, 34, 46], [40, 52, 34], [104, -20, 26]]) line(c, [[x - w / 2, y], [x + w / 2, y - 4]], 8, '#f0b98a'); }, [.3, 2.08, .012]);
    k.prop('e5_scherben', { welt: [.32, 2.1], s: 1.05, schatten: .3 });
  }, { weg: .8, cam: [900, 800, 2.5] });
  H.S([6, 'Tasse'], 'zimmer.cs6', k => { H.A(k, 'papajl', [.7, 3.08], 218, { arms: { L: [.15, .92, 'relax'], R: [.12, .55, 'open', 0, 'front', undefined, .5] }, emo: 'worried', look: [-.3, .2], tilt: [[0, 0], [1.2, 3]], noblink: true }); }, { weg: [.6, 1, 'lin'], cam: [1130, 420, 1.25] });

  // 7 Er setzt sich mit einem Lappen an dein Bett
  H.S(7, 'zimmer.cs4', k => { for (const t of [.3, .85, 1.4, 1.95]) k.sfx('thud', t, .1); schwelle(k); duLiegt(k, { wert: 39.5, x: -1.62 }); // Kopf bleibt links ausserhalb des Bildes
    const f = H.gang(k, 'papal', [.42, 2.35], [-.98, .62], -.35, 2.25, { arms: { L: [.2, .7, 'grip', 0, 'front', undefined, .2], R: [.1, .5, 'grip', 0, 'front', undefined, .5] }, look: [.2, .2], noblink: true, hold: { R: { p: 'e5_lappen', s: .8, y: 34, tropft: 1 } } });
    k.draw(c => { const s = f.ppm / 400; c.translate(f.handL[0], f.handL[1] + 230 * s); c.rotate(-.12); c.scale(s, s); Look.strich = F3.strich(s); P.draw(c, 'e5_stuhl', {}, 0); Look.strich = 1; });
  }, { weg: [.1, .6, 'lin'] });
  const SCHOSS = k => { const p = k.p3(-2.1, .98, .72); return [p.x, p.y, 'grip']; };
  // Lappen drauf. Lappen weg. Der Takt, den es noch einmal geben wird.
  const auflegen = (k, dr, we, o = {}) => { const an = k.t >= dr && k.t < we, u = k.t < dr ? st(k.t, dr - .42, dr) : k.t < we ? 1 : 1 - st(k.t, we, we + .42), f = duLiegt(k, { wert: 39.5, emo: 'sleep', lappen: an, ...o.du }), q = STIRN(f), s = SCHOSS(k), hoch = Math.sin(u * Math.PI) * 46, h = an ? 1 : 0;
    const z = [mix(s[0], q[0] - 26, u), mix(s[1], q[1] - 4, u) - hoch * .6, an ? 'open' : 'grip'];
    return papaSitzt(k, { tiefe: -.75, emo: 'worried', look: [.5, .3], pitch: .2, zielR: z, hold: an ? undefined : { R: { p: 'e5_lappen', s: 1, y: 40, tropft: 1 } }, ...o.papa }); };
  H.S([7, 'Lappen', 2], 'zimmer.e2b4', k => { const a = k.w('drauf') - .02, b = k.w('weg') - .02; k.sfx('drip', a, .15); k.sfx('drip', b + .2, .15); auflegen(k, a, b); }, { weg: .5, amb: ABENDL, cam: [500, 420, 1.55] });
  // 8 Um neun macht es ritsch
  H.S(8, 'zimmer.e2b4', k => { const t = k.w('ritsch'), r = H.ritsch(k, t, { von: 39.5 }); k.schaerfe(.4, 9);
    H.handruecken(k, { wer: 'du', wert: r.wert, x: 860, y: 640, hoch: 760, aermel: '#3fbdac', rot: 10, hell: .55 }); H.thermo(k, { ...r.thermo, hoch: 560, x: 1540, y: 540 });
  }, { weg: .5, amb: ABENDL, cam: [[0, 900, 560, 1.4], [2.2, 915, 545, 1.48, 'lin']] });
  // Papa bleibt trotzdem sitzen
  H.S([8, 'Papa'], 'zimmer.e2b4', k => { auflegen(k, .55, 1.25, { du: { wert: 37 } }); }, { weg: .5, amb: ABENDL, cam: [600, 470, 1.25] });
  // ... bis es hell wird: vier Bilder, er sitzt in jedem gleich
  H.S([8, 'bis'], 'zimmer.e2b4', k => { const n = Math.min(3, Math.floor(k.t / k.d * 4)); for (let i = 1; i < 4; i++) k.sfx('tick', i * k.d / 4, .3); schwelle(k);
    duLiegt(k, { wert: 37, lappen: 1 }); papaSitzt(k, { tiefe: -.75, noidle: true, noblink: true, emo: n > 1 ? 'tired' : 'neutral', look: [.5, .3], pitch: .2, sp: n > 1 ? { bags: 1.8 } : {}, zielR: SCHOSS(k).slice(0, 2).concat('relax') });
    k.screen(c => { const F = [['#0b0a30', .5, 'multiply'], ['#2a3f9a', .35, 'multiply'], ['#9fb0cc', .17, 'source-over'], ['#ffe6bd', .5, 'overlay']][n]; c.save(); c.globalCompositeOperation = F[2]; c.globalAlpha = F[1]; c.fillStyle = F[0]; c.fillRect(0, 0, 1920, 1080); c.restore(); });
  }, { weg: .5, amb: ABENDL });

  // 9 Morgen. Der Lappen ist immer noch eiskalt.
  const MUEDE = { bags: 2.1 }, papaM = (k, o = {}) => papaSitzt(k, { sp: MUEDE, emo: 'tired', look: [.5, .2], ...o });
  H.S(9, 'zimmer.sz2', k => { const a = k.w('aufwachst') - .05; duLiegt(k, { lappen: 1, reif: 1, emo: [[0, 'sleep'], [a, 'tired']], look: [[0, 0, 0], [a + .3, 0, -.9]], noblink: true }); papaM(k, { tiefe: -.75 }); }, { weg: [0, .2, 'lin'], tint: MORGEN, cam: [760, 460, 1.4] });
  // Ueber gut 61 Grad zum Bild legt das Rig den fernen Arm hinter den Rumpf: Blick so nachfuehren, dass er in der Fahrt vorn bleibt
  const papaRuhig = k => { const K = k.q3.kam, g = Math.atan2(K[1] - STUHL[1], K[0] - STUHL[0]) / D; return Math.min(28, g + 59); };
  const haelt = (k, f, o = {}) => H.imBild(k, [-1.52, 1.7, .9], c => { const s = f.ppm / 400, x = (f.handL[0] + f.handR[0]) / 2, y = (f.handL[1] + f.handR[1]) / 2; c.translate(x, y - 20 * s); c.scale(s * 1.15, s * 1.3); Look.strich = F3.strich(s); P.draw(c, 'e5_lappen', { reif: 1, tropft: 0, ...o }, k.t); Look.strich = 1; }, { tiefe: -.7 });
  const lappenHand = k => { const p = k.p3(-1.52, 1.7, .9), b = .15 * p.ppm; return { L: [p.x - b, p.y, 'grip'], R: [p.x + b, p.y, 'grip'] }; };
  H.S([9, 'ist'], 'zimmer.sz2', k => { const e = k.w('eiskalt') - .05; k.sfx('crack', e, .15); papaM(k, { blick: papaRuhig(k) }); const f = duSitzt(k, { wert: 37, emo: 'neutral', kopf: 8, look: [.1, 1], pitch: .8, noblink: k.t > e, ziel: lappenHand(k) }); haelt(k, f); }, { weg: [.3, .7, 'lin'], tint: MORGEN, cam: [830, 400, 1.35] });
  // Eine Schuessel hat er gar nicht dabei
  H.S([9, 'Eine'], 'zimmer.sz1', k => { const g = k.w('gar') - .1; papaM(k, { noblink: true, look: [[0, .5, .2], [g + .5, .4, 0]] }); const f = duSitzt(k, { wert: 37, emo: 'neutral', kopf: [[0, 0], [.6, -48]], look: [[0, -.3, .5], [.3, -.8, 1]], pitch: [[0, 0], [.6, 1]], lean: [[0, 0], [.6, -12]], noblink: k.t > .4, ziel: lappenHand(k) }); haelt(k, f); }, { weg: [.1, .4, 'lin'], tint: MORGEN, cam: [740, 520, 1.25] });
  // 10 "Papa? Das war doch gar nicht echt."
  H.S(10, 'zimmer.sz1', k => { papaM(k, { look: [[0, .3, .5], [.35, .3, .5], [.6, .6, 0]], lean: [[0, 9], [.4, 9], [.8, 0]] }); const f = duSitzt(k, { wert: 37, emo: 'neutral', kopf: [[0, -10], [.4, -42]], look: [-.8, 0], ziel: lappenHand(k) }); haelt(k, f); }, { weg: [.35, .8, 'lin'], tint: MORGEN, cam: [800, 420, 1.65] });
  // 11 "Weiss ich."
  H.S(11, 'zimmer.sz2', k => { const a = k.le(11) + .1; papaM(k, { look: [[0, .5, 0], [a, .5, 0], [a + .2, .2, .6]], noblink: true }); const f = duSitzt(k, { wert: 37, emo: 'neutral', kopf: -42, look: [-.8, 0], ziel: lappenHand(k) }); haelt(k, f); }, { weg: .5, tint: MORGEN, cam: [480, 370, 1.5] });
  // 12 "Man weiss ja nie." Er zieht die Decke glatt, ohne dich zu beruehren.
  H.S(12, 'zimmer.sz1', k => { const g = .55, f = duSitzt(k, { wert: 37, emo: 'neutral', kopf: 34, look: [[0, .7, -.2], [g + .3, .5, .5], [1.4, .7, -.2]], noblink: true, ziel: lappenHand(k) }); haelt(k, f);
    H.inWelt(k, 'e5_stuhl', [STUHL[0], STUHL[1] + .1], { breit: .24 }); k.sfx('swish', g, .15);
    const v = st(k.t, g, g + .75), a = k.p3(-1.0, 1.62, .74), b = k.p3(-.62, 1.6, .7);
    greif(k, 'papal', FUSS, 198, { sp: MUEDE, emo: 'tired', lean: [[0, -4], [g, -10], [g + .75, -5]], look: [[0, .5, .1], [g, .3, .7], [g + .9, .3, .7], [g + 1.1, .5, .1]], noblink: true, ziel: { R: [mix(a.x, b.x, v), mix(a.y, b.y, v), 'open'] } });
  }, { weg: .4, tint: MORGEN, cam: [860, 480, 1.25] });
};
