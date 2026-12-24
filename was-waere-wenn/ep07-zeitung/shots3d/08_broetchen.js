// Kapitel 08 "broetchen": Broetchen laufen weg (Fr 7:30), Jule bittet zum zweiten Mal, Samstag 5:58 allein am Kasten, danach gehen die Broetchen auf. Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 8), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, col, clamp, INK, rnd } = T, D = Math.PI / 180;
  const ARM = (a, u, h = 'relax', v = .5) => [a, u, h, 0, 'front', undefined, v], gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;

  // ---------- eigene Requisiten ----------
  // laufendes Broetchen, 36 cm hoch, mit langen Beinen und roten Schuhen (WELT, Ursprung = Boden). mode 'lauf' | 'steht' | 'schuh' | 'huepf' (Beine angezogen); q = Schrittphase in rad; dreh kommt aus blick
  const laib = (c, w, h) => { shape(c, smooth([[-w, -h * .34], [-w * .88, -h * .76], [-w * .4, -h], [w * .3, -h * 1.02], [w * .86, -h * .78], [w, -h * .34], [w * .78, -h * .03], [0, h * .02], [-w * .8, -h * .03]]), '#e2a458', { lw: 9, shW: h * .3, hiC: 'rgba(255,240,200,.5)' }); for (let i = -1; i < 2; i++) line(c, [[i * w * .46 - w * .1, -h * .88], [i * w * .46 + w * .05, -h * .74], [i * w * .46 + w * .12, -h * .5]], h * .1, '#f8dca4'); };
  P.reg('e7b_08_brot', (c, o, t) => {
    const w = o.dreh === undefined ? 80 : o.dreh, sn = Math.sin(w * D), cs = Math.cos(w * D), d0 = sn < 0 ? -1 : 1, m = o.mode || 'lauf', q = o.q === undefined ? t * 11 : o.q, lf = m === 'lauf', hu = lf ? Math.abs(Math.sin(q)) * 9 : 0, L = 60;
    const bein = d => { const a = lf ? Math.sin(q + (d > 0 ? Math.PI : 0)) : 0, he = lf ? Math.max(0, Math.cos(q + (d > 0 ? Math.PI : 0))) * 20 : m === 'huepf' ? 16 : o.tipp && d > 0 ? o.tipp * 13 : 0, sp = 23 * Math.max(.55, Math.abs(cs)) * d, x = sp + a * 30 * sn, y = -9 - he; const kx = (sp + x) / 2 + d0 * (he * .5 + 3) * Math.abs(sn), ky = -L * .52 - he * .5;
      const p = [[sp * .8, -L - hu], [kx, ky], [x, y]]; line(c, p, 21); line(c, p, 10, '#d9964a'); const sl = 9 + 11 * Math.abs(sn); shape(c, ell(x + d0 * 8 * Math.abs(sn), y + 1, sl + 2, 10), o.schuhe || '#d8432f', { lw: 6, shW: 4 }); };
    bein(-1); if (m !== 'schuh') bein(1);
    c.save(); c.translate(0, -L + 10 - hu); if (m === 'schuh') c.rotate(d0 * (.42 + Math.sin(t * 5) * .03)); else c.rotate(lf ? Math.sin(q) * .05 : 0); laib(c, 60, 78); c.restore();
    if (m === 'schuh') { bein(1); const z = Math.sin(t * 8) * 6, x = 23 * Math.max(.55, Math.abs(cs)) + d0 * 6; for (const e of [-1, 1]) { const p = [[d0 * 38 + e * 12, -44], [x + e * (24 + z), -34], [x + e * 8, -20]]; line(c, p, 17); line(c, p, 8, '#d9964a'); } line(c, [[x - 15 - z, -29], [x, -17], [x + 15 + z, -29]], 6, '#ffffff'); }
  });
  // Backwagen mit Blech (WELT, Ursprung = Boden, Blech auf z .72)
  P.reg('e7b_08_wagen', (c, o) => { for (const d of [-1, 1]) { line(c, [[d * 178, -285], [d * 178, -26]], 22); line(c, [[d * 178, -285], [d * 178, -26]], 11, '#c3cad8'); shape(c, ell(d * 178, -15, 15, 15), '#3b3f55', { lw: 6, sh: false }); } for (const y of [-90, -170]) { shape(c, rr(-184, y, 368, 14, 4), '#aeb6c6', { lw: 7, sh: false }); } shape(c, poly([[-190, -322], [190, -322], [222, -284], [-222, -284]]), '#6f7688', { lw: 8, shW: 8 }); shape(c, rr(-222, -288, 444, 16, 5), '#949cb0', { lw: 8, sh: false }); });
  // Klappe im Morgengrauen: gleiche Klappe, zum Licht der Kulisse passend abgedunkelt
  P.reg('e7b_08_klappe', (c, o, t) => { P.draw(c, 'e7_klappe', o, t); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(38,34,104,.42)'; c.fillRect(-120, -60, 240, 160); c.globalCompositeOperation = 'source-over'; });
  // breiter Broetchenhaufen: reihen = Zahl je Reihe von unten nach oben (WELT, Ursprung = unterste Reihe)
  P.reg('e7b_08_haufen', (c, o) => o.reihen.forEach((n, j) => { for (let i = 0; i < n; i++) { c.save(); c.translate((i - (n - 1) / 2) * 84 + (rnd(j * 9 + i + 3) - .5) * 20, -j * 44 - rnd(i * 7 + j) * 8); c.rotate((rnd(i + j * 5) - .5) * .3); laib(c, 50, 58); c.restore(); } }));
  // aufstehende Ladentuer: rechnet Weltpunkte in die Tafel um
  P.reg('e7b_08_ecken', (c, o) => { for (const f of o.flaechen) { shape(c, poly(f.p), f.f, { lw: f.lw === undefined ? 9 : f.lw, sh: false }); } });
  // riesiges Broetchen: b, h in Einheiten
  P.reg('e7b_08_riese', (c, o, t) => { const u = o.wackel ? Math.sin(t * 7) * .02 : 0; c.scale(1 + u, 1 - u); laibG(c, o.b, o.h); });
  const laibG = (c, w, h) => { shape(c, smooth([[-w, -h * .34], [-w * .9, -h * .74], [-w * .45, -h], [w * .35, -h * 1.02], [w * .88, -h * .76], [w, -h * .34], [w * .84, -h * .04], [0, 0], [-w * .84, -h * .04]]), '#e2a458', { lw: 9, shW: h * .3, hiC: 'rgba(255,240,200,.5)' }); for (let i = -1; i < 2; i++) { const p = [[i * w * .48 - w * .12, -h * .9], [i * w * .48 + w * .03, -h * .76], [i * w * .48 + w * .1, -h * .52]]; line(c, p, h * .11, '#f8dca4'); } };

  // ---------- Broetchenzuege ----------
  const zug = (k, list) => list.map(b => ({ b, z: k.p3(b.w[0], b.w[1], b.w[2] || 0).z })).sort((a, b) => b.z - a.z).forEach(({ b }) => k.prop('e7b_08_brot', { welt: b.w, blick: b.blick || 0, mode: b.mode || 'lauf', q: b.q, hoch: b.hoch || 0, tipp: b.tipp || 0, breit: .13, s: b.s || 1 }));
  // Punkt auf einem Weg (Liste von [x, y, z]) nach s Metern; davor und danach geradeaus weiter
  const weg = (P0, s) => { for (let i = 0; i + 1 < P0.length; i++) { const a = P0[i], b = P0[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i + 2 === P0.length) { const u = s / l; return { w: [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], clamp(u))], blick: Math.atan2(b[1] - a[1], b[0] - a[0]) / D }; } s -= l; } };
  // Zweierreihe: Paar j hat s = kopf - j * luecke
  const paare = (P0, kopf, n, o = {}) => { const { gap = .5, quer = .17, sprint = 26 } = o, r = []; for (let j = 0; j < n; j++) for (const d of [-1, 1]) { const s = kopf - j * gap; if (s < (o.ab === undefined ? -1e9 : o.ab)) continue; const p = weg(P0, s), b = p.blick * D; r.push({ w: [p.w[0] - Math.sin(b) * quer * d, p.w[1] + Math.cos(b) * quer * d, p.w[2]], blick: p.blick, q: s * sprint / 2 + j * .4 + (d > 0 ? .5 : 0) }); } return r; };
  const leucht = (k, gruen) => { const an = gruen ? [2.905, 3.075, 1.56] : [2.905, 3.075, 1.82], p = k.p3(...an), r = p.ppm * .082; k.draw(c => { const g = c.createRadialGradient(p.x, p.y, r * .5, p.x, p.y, r * 3.6); const f = gruen ? '70,255,130' : '255,60,50'; g.addColorStop(0, `rgba(${f},.6)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r * 3.6, 0, 7); c.fill(); shape(c, ell(p.x, p.y, r, r), gruen ? '#4dff8c' : '#ff4236', { lw: Math.max(3, r * .16), sh: false }); c.beginPath(); c.fillStyle = 'rgba(255,255,255,.75)'; c.ellipse(p.x - r * .3, p.y - r * .35, r * .28, r * .2, -.5, 0, 7); c.fill(); }); };

  // ---------- Baeckerei ----------
  const BACK = [1.62, 1.4];
  // 1 Der Baecker sitzt auf seinen Broetchen
  Z(1, 'BÄ.sc2', k => {
    k.prop('e7b_08_haufen', { welt: [1.9, .62, 1.05], reihen: [5, 5, 4, 3], breit: .6, tiefe: -.2 });   // auf der Theke statt dahinter: dort verdecken Theke und Kasse den Haufen
    H.liest(k, 'baecker', [2.1, .52, 1.04], -112, { seite: 'v', tief: .4, sitz: .12, emo: 'deadpan', look: [[0, -.3, .5], [.9, -.3, .5], [1.3, .4, .55], [2.1, .4, .55], [2.4, -.3, .8]], pitch: [[0, 0], [1.9, 0], [2.4, .12]], schatten: 0 });
    k.prop('e7b_08_haufen', { welt: [1.86, .18, 1.05], reihen: [5, 4], schatten: 0, tiefe: -.6 });
  }, { weg: [.2, .75, 'lin'], cam: [[0, 1110, 450, 1.2], [3.2, 1160, 403, 1.34, 'lin']], mood: 'froehlich' });
  // 2 DU schreibt
  const block = (k, n) => { const kt = [[418, 263], [476, 264], [535, 266], [593, 268], [410, 296], [471, 299], [533, 300], [596, 302]]; k.draw(c => { for (let i = 0; i < 8; i++) { const u = clamp(n - i); if (u <= 0) continue; const [x, y] = kt[i].map(v => v * 1.905), p = []; for (let j = 0; j <= 12 * u; j++) p.push([x - 34 + j * 5.6, y + 2 + Math.sin(j * 2.1 + i) * 9 - (j % 5 === 1 ? 10 : 0)]); if (p.length > 1) line(c, p, 6, '#2a2140'); } }); const i = Math.min(7, Math.floor(n)), u = clamp(n - i), [x, y] = kt[i].map(v => v * 1.905); return [x - 34 + 67 * u, y + 2 + Math.sin(u * 25) * 8]; };
  Z([1, 'Also'], 'DR.block', k => { const n = k.kf([[0, .3], [k.d, 5.6, 'lin']]), [x, y] = block(k, n); k.sfx('zip', .1, .2); H.voll(k, 'e7_hand', { art: 'stift', wer: 'du', x, y, s: 1.3 }); }, { weg: .5, cam: [960, 560, 1.15] });
  // 3 Zettel
  Z([1, 'gehen'], 'DR.block', k => { H.satz(k, 1); }, { weg: .5, cam: [960, 540, 1.01] });
  // 4 Broetchen huepfen vom Blech
  Z(2, 'BÄ.sc2', k => {
    const h0 = k.w('hüpfen'); for (const i of [0, 1, 2]) k.sfx('hop', h0 + i * .42, .4);
    const X = 1.0, Y = -.5, ab = 1 / Math.hypot(.66, .75), rx = .66 * ab, ry = -.75 * ab, W0 = .72 * 1.15;   // Blech quer zum Bild
    k.prop('e7b_08_wagen', { welt: [X, Y, 0], s: 1.15, breit: .5 });
    zug(k, [-.44, -.15, .15, .44].map((e, i) => { const x0 = X + rx * e, y0 = Y + ry * e, ta = h0 + .42 + i * .21, u = (k.t - ta) / .42, takt = k.t > h0 ? Math.abs(Math.sin((k.t - h0) * Math.PI / .42)) * .1 : 0, L = [x0 - rx * .75 - .25, y0 - ry * .75 - .2];
      if (u < 0) return { w: [x0 - .02, y0 - .02, W0], mode: 'steht', blick: -125, hoch: takt };
      if (u < 1) return { w: [lerp(x0, L[0], u), lerp(y0, L[1], u), 0], mode: 'huepf', blick: 170, hoch: W0 * (1 - u) + Math.sin(u * Math.PI) * .32 };
      const s = (u - 1) * .42 * 1.5; return { w: [L[0] - rx * s, L[1] - ry * s, 0], blick: 131, q: s * 13 }; }));
  }, { weg: [.75, 1, 'lin'], cam: [1080, 640, 1.1], off: .65 });
  // 5 Zweierreihe aus der Ladentuer
  const DX = 2.42, FY = 2.2;
  const tuer = k => { const b = k.p3(DX, FY - .3, 0), s = b.ppm / 400, e = (x, y, z) => { const p = k.p3(x, y, z); return [(p.x - b.x) / s, (p.y - b.y) / s]; }, y = FY - .13, x0 = DX - .5, x1 = DX + .5;
    k.prop('e7b_08_ecken', { welt: [DX, FY - .3, 0], schatten: 0, flaechen: [{ p: [e(x0, y, .12), e(x1, y, .12), e(x1, y, 2.18), e(x0, y, 2.18)], f: '#8a4a2c' }, { p: [e(x0 + .03, y, .12), e(x1, y, .12), e(x1 - .1, y, .62), e(x0 + .22, y, .62)], f: '#c9764a', lw: 0.01 }, { p: [e(x0 + .22, y, .62), e(x1 - .1, y, .62), e(x1 - .1, y, 2.0), e(x0 + .22, y, 2.0)], f: '#e9b070', lw: 0.01 }] });
    const X = x1 + .1, Y = y - .92; k.prop('e7b_08_ecken', { welt: [DX, FY - .34, 0], schatten: 0, tiefe: -.6, flaechen: [{ p: [e(x1, y, .12), e(X, Y, .12), e(X, Y, 2.18), e(x1, y, 2.18)], f: '#2f9f97' }, { p: [e(lerp(x1, X, .16), lerp(y, Y, .16), .95), e(lerp(x1, X, .84), lerp(y, Y, .84), .95), e(lerp(x1, X, .84), lerp(y, Y, .84), 2.03), e(lerp(x1, X, .16), lerp(y, Y, .16), 2.03)], f: '#cfe9f2', lw: 6 }] }); };
  const TW = [[DX + .08, 2.3, .1], [DX + .1, 1.4, .1], [DX - 1.3, -2.4, 0]];
  Z([2, 'Tür'], 'BÄ.cb5', k => { k.sfx('bell', .1, .22); k.sfx('hop', .3, .3); tuer(k); zug(k, paare(TW, 2.1 + k.t * 1.35, 4, { gap: .72, quer: .21, ab: .15 })); }, { weg: [.55, .7, 'lin'] });
  // 6 Die Strasse hinunter
  const G = .14;
  const turm = k => H.uhr(k, [62.15, -1.5, 14.18], 7, 30, 1.36, { art: 'zeiger' });   // am Tag sonst ein Zifferblatt ohne Zeiger
  Z([2, 'Straße'], 'ST.t_lang', k => { k.sfx('hop', .2, .3); k.sfx('hop', .62, .3); turm(k); zug(k, paare([[-6, 3.75, G], [9, 3.75, G]], 7.6 + k.t * 1.3, 6, { gap: .85, quer: .3 })); }, { weg: [0, .3, 'lin'], cam: [960, 620, 1.15] });
  // 7 Rot. Alle warten ordentlich
  const REIHE = [0, 1, 2, 3].flatMap(i => [[2.6 - i * .47, 3.3], [2.6 - i * .47, 4.0]]);
  Z([2, 'Ampel'], 'ST.t_ampel', k => { k.sfx('tick', .5, .3); k.sfx('tick', 1.1, .3); leucht(k, false); zug(k, REIHE.map(([x, y], i) => { const j = Math.floor(i / 2), an = .12 + j * .13, r = clamp(1 - k.t / an) * .3; return { w: [x - r, y, G], mode: k.t < an ? 'lauf' : 'steht', q: (x - r) * 13, blick: 0, tipp: i === 3 && k.t > .55 ? Math.max(0, Math.sin((k.t - .55) * 15)) : 0 }; })); }, { weg: .5, cam: [[0, 800, 600, 1.18], [1.4, 800, 604, 1.215, 'lin']] });
  // 8 Papa schaut nach unten
  const wirt = (k, w, b, o = {}) => A(k, 'baecker', w, b, { emo: 'deadpan', ...o });
  Z(3, 'BÄ.cb6', k => { wirt(k, [-1.2, .15], 8, { look: [.3, .2], arms: H.BEIDE(.5, .6), noblink: true }); A(k, 'papa', [.0, .5], -92, { noblink: true, look: [-.35, k.kf([[0, .1], [.25, .1], [.6, .9]])], pitch: k.kf([[0, .05], [.25, .05], [.7, .4]]), arms: H.HALTEN('R', .55, .55), hold: { R: H.halt('papa', 'e7_papiertuete', { y: 30 }) } }); }, { weg: .5, cam: [960, 540, 1.01] });
  // 9 Vier langsame
  Z([3, 'langsamen'], 'BÄ.cb5', k => { k.sfx('plopp', .75, .3);
    A(k, 'papa', [-1.15, .75], -25, { noblink: true, look: [.4, .8], pitch: .4, crouch: .25, arms: { L: ARM(.1, .72, 'grip', .75), R: ARM(.05, .72, 'grip', .75) }, front(c, i) { c.save(); c.translate((i.aL.h[0] + i.aR.h[0]) / 2 + 20, (i.aL.h[1] + i.aR.h[1]) / 2 + 110); const u = H.mass('papa').U * 1.7; c.scale(u, u); P.draw(c, 'e7_papiertuete', { n: 0 }); c.restore(); } });
    const v = [.32, .24, .2]; zug(k, [{ w: [-.2 - k.t * v[0], .35, 0], blick: 180, q: k.t * 5 }, { w: [.32 - k.t * v[1], .6, 0], blick: 180, q: k.t * 4 + 1 }, { w: [.85, .3, 0], mode: 'schuh', blick: 180 }, { w: [1.62 - k.t * v[2], .35, 0], blick: 180, q: k.t * 3.6 + 2 }]);
  }, { weg: [.42, .5, 'lin'] });

  // ---------- Strasse: Jule mit dem Kescher ----------
  // 10 hinterher
  Z(4, 'ST.t_lang', k => { k.sfx('whoosh', .2, .25); k.sfx('hop', .5, .2); k.sfx('hop', .95, .2); turm(k);
    zug(k, paare([[-6, 3.45, G], [9, 3.45, G]], 7.6 + k.t * 1.9, 5, { gap: .55, quer: .24 }));
    H.jule(k, [[0, -1.5, 4.1, G], [k.d, 1.5, 4.1, G, 'lin']], 0, { legs: 'run', arms: { L: ARM(.3, -.5, 'grip', .5), R: ARM(.3, .5, 'fist', .4) }, hold: { L: H.halt('jule14z', 'e7_kescher', { rot: 18 }) }, emo: 'determined' });
  }, { weg: [.2, .75, 'lin'] });
  // 11 Gruen
  Z([4, 'Kescher'], 'ST.t_ampel', k => { const t1 = .34; k.sfx('swish', .1, .35); k.sfx('boing', t1 + .05, .35); turm(k); leucht(k, true);
    zug(k, paare([[1.4, 3.6, G], [2.6, 3.4, G], [3.6, 2.7, .02], [4.2, -1, 0]], 2.2 + k.t * 1.7, 3, { gap: .55, quer: .22 }));
    const s = Math.max(0, k.t - t1 - .12), zx = s * .95, J = [1.5 + zx * .8, 4.1, G], B = [2.3 + zx * .8, 3.45, G]; zug(k, [{ w: B, q: k.t * 17, blick: 0 }]);
    const r = H.jule(k, J, -8, { legs: k.t < t1 ? 'lunge' : 'wide', lean: k.t < t1 ? .12 : -.14, arms: { L: ARM(.62, k.kf([[0, -.3], [t1, .42, 'in']]), 'grip', .7), R: ARM(.45, k.kf([[0, -.1], [t1, .5, 'in']]), 'grip', .7) }, emo: k.t < t1 ? 'determined' : 'surprised', look: [.6, .5] });
    const p = k.p3(...B), u = gl(k.t / t1), hy = lerp(p.y - 1.15 * p.ppm, p.y - .28 * p.ppm, u), hx = lerp(p.x - .1 * p.ppm, p.x, u), h = r.handL, a = Math.atan2(hy - h[1], hx - h[0]), L = Math.hypot(hx - h[0], hy - h[1]), z = p.ppm / 400;
    k.draw(c => { const e = [hx - Math.cos(a) * 60 * z, (hy - (u > .9 ? 100 * z : 0)) - Math.sin(a) * 60 * z]; line(c, [h, e], 19 * z); line(c, [h, e], 9 * z, '#c9935c'); c.save(); c.translate(hx, hy); c.scale(z, z); const netz = smooth([[-92, 60], [-84, -40], [-20, -100], [30, -100], [86, -40], [92, 60]]); c.save(); c.beginPath(); netz(c); c.closePath(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.clip(); for (let i = -8; i < 9; i++) { line(c, [[i * 24 - 90, -110], [i * 24 + 90, 80]], 3.5, '#8fa3c8'); line(c, [[i * 24 + 90, -110], [i * 24 - 90, 80]], 3.5, '#8fa3c8'); } c.restore(); c.beginPath(); netz(c); c.closePath(); c.lineWidth = 7; c.strokeStyle = col(INK); c.stroke(); c.beginPath(); c.ellipse(0, 60, 94, 20, 0, 0, 7); for (const [w, f] of [[17, INK], [8, '#dfe4ee']]) { c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); } c.restore(); });
  }, { weg: .5, cam: [960, 540, 1.01] });

  // ---------- Gartentor, Tag ----------
  const JW = [-.2, 4.2], JT = [-.36, 4.2], DW = [1.3, 4.15];
  const klappe = (k, n) => k.prop(n ? 'e7b_08_klappe' : 'e7_klappe', { welt: [.55, 4.575, 1.21], winkel: 0, schatten: 0 });
  const KESCH = { L: ARM(.06, .62, 'grip', .5), R: ARM(.12, .9, 'relax', .1) };
  const jt = (k, { blick = -40, ...o } = {}) => H.jule(k, JT, blick, { arms: KESCH, hold: { L: H.halt('jule14z', 'e7_kescher', { fang: 1, rot: blick > 0 ? 72 : -58 }) }, ...o });
  const zaehlt = { L: ARM(.0, .32, 'open', .7), R: ARM(.0, .32, 'open', .7) };
  const dt = (k, o = {}, w = DW) => H.du(k, w, 165, { arms: zaehlt, look: [-.1, 1.9], pitch: .1, tilt: -11, ...o });
  // 12 Zwei Pflaster
  Z([4, 'Zwei'], 'TO.t_prof', k => { klappe(k); dt(k); jt(k, { emo: 'tired', crouch: [[0, .12], [.3, 0], [.6, .1], [.9, .01]], lean: .05, look: [.2, .3] }); }, { weg: .5, cam: [860, 500, 1.1] });
  // 13 Die Bitte
  Z(5, 'TO.t_prof', k => { klappe(k); dt(k); jt(k, { emo: 'smile', look: [.4, 0] }); }, { weg: [.1, .9, 'lin'] });
  // 14 Finger
  Z(6, 'TO.t_gegen', k => { jt(k, { blick: 15, look: [.3, 0], noblink: true }); dt(k, { look: [-.2, 1.9], tilt: 11 }, [1.3, 3.85]); klappe(k); }, { weg: [0, .14, 'lin'] });
  // 15 Zaehlhand
  H.bild(7, k => { const a = k.w('Sechs'), b = k.w('sieben'), c = k.w('acht'); for (const t of [a, b, c]) k.sfx('click', t, .3); H.voll(k, 'e7_zaehlhand', { wer: 'du', daumen: 0, y: 560, n: [[0, 5], [Math.max(.02, a), 5], [Math.max(.02, a) + .2, 6], [b, 6], [b + .2, 7], [c, 7], [c + .2, 8]] }); }, { grund: 'blau' });
  // 16 Zum Scheitel
  Z(8, 'TO.t_prof', k => { k.sfx('hop', .9, .25); k.sfx('hop', 1.25, .25); klappe(k); dt(k); jt(k, { emo: [[0, 'neutral'], [.75, 'tired']], look: [.5, .1] }); zug(k, [{ w: [lerp(2.6, -1.1, clamp((k.t - .25) / 1.7)), lerp(3.82, 4.42, clamp((k.t - .25) / 1.7)), G], blick: 180, q: k.t * 13 }]); }, { weg: [.6, 1, 'lin'] });

  // ---------- Samstag, kurz vor sechs ----------
  const NACHT = { licht: [-.02, .03, '#a9c4ff', .4] };
  const zeitungHand = { L: H.halt('jule14z', 'e7_zeitung', { gefaltet: 1, y: 40, s: .95 }) };
  const jn = (k, w, b, o = {}) => H.jule(k, w, b, { ...NACHT, emo: 'neutral', arms: { L: ARM(.08, .62, 'grip', .5), R: ARM(.16, .92, 'relax', .1) }, hold: zeitungHand, ...o, extra: { tasche: 1, tief: 20, ...(o.extra || {}) } });
  const hinter = k => jn(k, undefined, undefined, { at: [1440, 1640, 640], dreh: -138, look: [-.3, -.7], pitch: -.4, noblink: true, hold: undefined, arms: 'down', shadow: false });   // steile Kamera: feste Bildstelle statt Weltpunkt
  // 17 allein vor dem Kasten
  Z(9, 'TO.d_tot', k => { klappe(k, 1); jn(k, JW, 15); }, { weg: [0, .35, 'lin'], mood: 'spannung' });
  // 18 5:58
  Z([9, 'kurz'], 'ST.d_turm', k => { k.sfx('tick', .3, .4); k.sfx('tick', .8, .3); H.uhr(k, [62.15, -1.5, 14.18], 5, 58, 1.36, { art: 'zeiger' }); }, { weg: .5, cam: [[0, 960, 540, 1.01], [1.2, 960, 530, 1.06, 'lin']] });
  // 19 hoch zum Fenster
  Z([9, 'Jule'], 'TO.d_hoch', k => { hinter(k); }, { weg: [0, .7, 'lin'] });
  // 20 stehend, naeher
  Z([9, 'Fenster'], 'TO.d_hoch', k => { k.sfx('snore', .25, .16); hinter(k); }, { weg: .7, cam: [940, 560, 1.15] });
  // 21 eine volle Minute
  Z([9, 'Eine'], 'TO.d_nah', k => { klappe(k, 1); jn(k, JW, 25, { emo: [[0, 'neutral'], [.55, 'tired']], look: [[0, .1, -.5], [.4, .1, -.5], [.8, .3, .35]], pitch: [[0, -.2], [.4, -.2], [.9, .15]], crouch: [[0, 0], [.35, 0], [.95, .05]], noblink: true }); }, { weg: .5, cam: [960, 540, 1.01] });
  // 22 Klapp
  H.bild(10, k => { const t0 = Math.max(.12, k.w('Klapp')); H.voll(k, 'e7_kastennah', { finger: 'jule', fp: 2, nacht: 1, zeitung: [[0, .8], [t0 - .02, .97], [t0, 1]], platt: [[0, 0], [t0 + .07, 0], [t0 + .1, 1]], ...H.schnapp(t0, 55) }); H.welle(k, t0 + .02); }, { off: -.42 });
  // 23 Au
  Z(11, 'TO.d_nah', k => { klappe(k, 1); jn(k, JW, 25, { emo: 'deadpan', look: [.25, 1.7], pitch: .05, tilt: 9, noblink: true, hold: undefined, arms: { L: ARM(.05, .1, 'pointup', .4), R: ARM(.16, .92, 'relax', .1) } }); }, { weg: .5, cam: [820, 520, 1.12] });

  // ---------- Kueche ----------
  const PK = H.PL.KU, TZ = .752;
  const tassen = k => { k.prop('e7_tasse', { welt: [1.72, .48, TZ], breit: .06, dampf: 1 }); k.prop('e7_tasse', { welt: [2.2, .5, TZ], breit: .06, f: '#7fb6e0', dampf: 1 }); };
  // 24 zwei Zeitungen, zwei Tassen
  Z(12, 'KU.e2k1', k => { H.uhr(k, [1.9, 2.38, 2.5], 9, 0, .2, { art: 'wand' }); k.sfx('sip', .8, .3); H.liest(k, 'papa', PK.PAPA.welt, 180, { sitz: .46, seite: 'v', ecke: 1, tief: .26, look: [0, 1.7], tilt: -9 }); H.liest(k, 'du14', PK.DU.welt, 0, { sitz: .46, seite: 'h', ecke: 1, tief: .26, look: [0, 1.7], tilt: 9 }); tassen(k); }, { weg: [.2, .7, 'lin'], mood: 'gemuetlich' });
  // 25 Berichtigung
  H.bild(13, k => { k.sfx('swish', .2, .2); k.sfx('plopp', .6, .25); H.voll(k, 'e7_rueckseite', { alt: 'weg', neu: 'auf', hand: 'JULE', y: 520, rot: -2, strich: [[.2, 0], [.5, 1, 'lin']], rein: [[.5, 0], [.501, .2], [.8, 1, 'lin']] }); });
  // 26 Papa bewundert die Schrift
  Z(14, 'KU.e2k4', k => { k.sfx('paper', .2, .25); const a = { L: ARM(.0, .3, 'grip', .97), R: ARM(.0, .3, 'grip', .97) }; H.liest(k, 'papa', PK.PAPA.welt, 180, { sitz: .42, seite: 'v', ecke: 1, tief: 0, noblink: true, arms: a, look: [-.2, 1.3], pitch: -.2, lean: -.06 }); }, { weg: .5, cam: [960, 540, 1.01], off: .25 });

  // ---------- Die Broetchen gehen auf ----------
  // 27 aus der Tuer gequollen
  Z(15, 'BÄ.cb5', k => { k.sfx('slide_up', .3, .3); k.sfx('pop', 1.55, .4); tuer(k); const u = gl((k.t - .2) / 1.5), ru = Math.sin(k.t * 9) * .02; wirt(k, [DX + .08, 1.95 - u * .5, .1], -115, { tiefe: -.75, emo: 'strain', arms: { L: ARM(.1, .3, 'palm', .8), R: ARM(.1, .3, 'palm', .8) }, look: [0, .3] }); k.prop('e7b_08_riese', { welt: [DX - u * .1, 1.7 - u * 1.1, .1 * (1 - u)], b: lerp(150, 236, u) * (1 + ru), h: lerp(210, 330, u) * (1 - ru), breit: .5, tiefe: -.9 * (1 - u) }); }, { weg: [.46, .6, 'lin'] });
  // 28 Sofakissen
  Z([15, 'So'], 'BÄ.cb6', k => { const U = H.mass('m9').U; H.gang(k, 'm9', [-1.3, .35], [.2, .5], 0, k.d + .3, { arms: { L: ARM(.12, .4, 'grip', .6), R: ARM(.12, .4, 'grip', .6) }, nah: (c, i) => { c.save(); c.translate((i.hip[0] + i.neck[0]) / 2 + 62, i.hip[1] + 30); c.rotate(-.08); c.scale(U, U); P.draw(c, 'e7b_08_riese', { b: 196, h: 178 }); c.restore(); } }); }, { weg: .5, cam: [960, 540, 1.01] });
  // 29 Ein halbes, bitte
  Z(16, 'BÄ.sc2', k => { A(k, 'papa', [-.35, 1.2], -48, { look: [.5, .15], emo: [[0, 'neutral'], [1.3, 'deadpan']] }); k.prop('e7b_08_riese', { welt: [.84, .38, .99], b: 292, h: 274, breit: .5, tiefe: -.6 }); }, { weg: .5, cam: [[0, 960, 480, 1.12], [1.9, 975, 470, 1.165, 'lin']] });
};
