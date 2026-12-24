// Kapitel 23, zweite Haelfte (Zeilen 12 bis 25): der Zettel, Jules drei Saetze, die Tuete, das letzte Broetchen.
// Bleistift: bis zum Ziehen (Zeile 20) an Jules Ohr, danach STIFT0. Der Zettel bleibt von Zeile 14 bis 20 in Jules Haenden.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 23), { Z, F, finger, aermel, fl, gl, lerp, bro, schrift } = H, C = require('./_bordstein_c')(H, T), B = { ...C }, { P, shape, line, poly, ell, smooth, kf, clamp } = T;
  for (const n of ['du', 'jule']) B[n] = (k, o) => C[n](k, k.d < 2.4 ? { noblink: true, ...o } : o); // kurze Einstellungen ohne Lidschlag, sonst flackert er am Schnitt
  const STIFT0 = { stift: 0 }, D = Math.PI / 180;
  // ---------- Requisiten ----------
  // weicher Zettel, 18 cm: falt 0 = offen, 1 = zweimal gefaltet
  P.reg('bordb_zettel', (c, o) => { const u = clamp(o.falt || 0), a = clamp(u * 2), b = clamp(u * 2 - 1), w = 37, h = 24, f = '#f8dc7c', r = { lw: 5, ink: F.GELBR, shW: 6 };
    const x1 = lerp(w, -w * .02, a), y1 = lerp(h, 1, b); shape(c, poly([[-w, -h], [0, -h + 1], [0, y1], [-w, y1 - 1]]), f, r); if (a < 1) { shape(c, poly([[0, -h + 1], [x1, -h - a * 9], [x1, y1 - a * 9], [0, y1]]), a > 0 ? '#ecca62' : f, r); }
    if (a < .5) { for (let i = 0; i < 8; i++) { const x = -w + 6 + (i % 4) * 17 * (i % 4 > 1 ? 1 - a : 1), y = -h + 8 + (i > 3 ? 18 : 0); fl(c, poly([[x, y], [x + 13, y], [x + 13, y + 14], [x, y + 14]]), '#fff6d6'); line(c, [[x + 3, y + 8], [x + 10, y + 7]], 2.4, F.TINTE); } }
    line(c, [[-w + 2, -1], [-2, 0]], 3, 'rgba(255,252,232,.9)'); if (b >= 1) { shape(c, poly([[-w, -h], [0, -h + 1], [0, 1], [-w, 0]]), f, r); fl(c, poly([[-w * .5, -h + 3], [-3, -h + 3], [-3, -h * .5], [-w * .5, -h * .5]]), 'rgba(255,255,255,.3)'); line(c, [[-w * .5, -h + 3], [-w * .5, -2]], 2, 'rgba(150,100,20,.5)'); line(c, [[-w + 3, -h * .5], [-3, -h * .5]], 2, 'rgba(150,100,20,.5)'); for (let i = 0; i < 3; i++) line(c, [[-w * .5 + 3 + i * 4.6, -h * .26], [-w * .5 + 6 + i * 4.6, -h * .26]], 1.6, 'rgba(120,85,20,.5)'); } });
  // Broetchentuete in der Hand, 30 cm hoch, Ursprung Mitte: wende 0 = vorn (Broetchenbild, Schrift, Ecke unten rechts) .. 1 = hinten (leer)
  P.reg('bordb_tuete', (c, o) => { const u = o.wende || 0, z = Math.cos(u * Math.PI), h = z < 0; c.save(); c.scale(Math.max(.06, Math.abs(z)), 1); const f = h ? '#dcb97e' : '#e8c890', d = h ? -1 : 1, e = o.ecke === undefined ? 1 : o.ecke, k = 27 * e;
    const um = poly([[-52, -66], [-39, -59], [-26, -67], [-13, -59], [0, -67], [13, -59], [26, -67], [39, -59], [52, -66], ...(d > 0 ? [[55, 66 - k], [55 - k, 66], [-55, 66]] : [[55, 66], [-55 + k, 66], [-55, 66 - k]])]); shape(c, um, f, { lw: 7, shW: 16 });
    if (e > .05) shape(c, poly([[d * 55, 66 - k], [d * (55 - k), 66], [d * (55 - k * .95), 66 - k * .95]]), F.OHR, { lw: 5, sh: false });
    if (!h) { shape(c, ell(0, -34, 21, 13), '#e2a458', { lw: 5, sh: false }); line(c, [[-8, -39], [-3, -31]], 4, '#f8dca4'); line(c, [[5, -40], [10, -32]], 4, '#f8dca4'); ['Kurz vor', 'sechs', 'schlaf ich.'].forEach((w, i) => schrift(c, 'DU', w, i > 1 ? -3 : 0, -4 + i * 15, 15)); }
    else if (o.schrift) { schrift(c, 'DU', 'schlaf', 0, -26, 22); line(c, [[-33, -32], [0, -35], [32, -36]], 3.4, F.TINTE); schrift(c, 'DU', 'komm', 0, 0, 27); } else schrift(c, 'DU', 'schlaf', 0, -8, 27); c.restore(); });
  // ---------- Haende ----------
  const daumen = (c, r, h, haut, s = 1) => { const q = r.ppm * s; shape(c, ell(h[0], h[1], q * .03, q * .04, .2), haut, { lw: Math.max(3, q * .012), shW: q * .01 }); };
  // Requisite zwischen beiden Haenden (oder an einer), Daumen darueber
  const halte = (k, r, n, o = {}) => { const { seiten = 'LR', s = 1, dy = 0, dx = 0, rot = 0, haut = F.HAUTJULE, ...q } = o, h = seiten === 'LR' ? [(r.handL[0] + r.handR[0]) / 2, (r.handL[1] + r.handR[1]) / 2] : seiten === 'L' ? r.handL : r.handR;
    k.draw((c, t) => { c.save(); c.translate(h[0] + dx * r.ppm, h[1] + dy * r.ppm); c.rotate(rot * D); const z = r.ppm / 400 * s; c.scale(z, z); P.draw(c, n, q, t); c.restore(); for (const e of seiten) daumen(c, r, e === 'L' ? r.handL : r.handR, haut); }); };
  // Haende im Schoss, beide am Zettel
  const SCHOSS = (t = .55, a = -.1, v = .72) => ({ L: [a, t, 'grip', 0, 'front', undefined, v], R: [a, t, 'grip', 0, 'front', undefined, v] }), RUHE = { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] };
  // DU schaut Jule an; im Bild von Jule steht DU weich am linken Rand
  const rand = (k, o = {}) => B.du(k, { blick: -12, kopf: 12, look: [.6, .05], weich: 4, noblink: true, ...o });
  const juleRand = (k, o = {}) => B.jule(k, { blick: -135, weich: 3, noblink: true, ...o });
  // ab Zeile 22 steckt der Zettel in Jules Brusttasche (Bild links), eine gelbe Ecke schaut heraus
  const tasche = (hoch = 0) => ({ mid: (c, i) => { const w = i.dreh * D, x = i.neck[0] - 33 * Math.cos(w) + 40 * Math.sin(w), y = i.neck[1] + 128; if (Math.cos(w) < .2) return; c.save(); c.beginPath(); c.rect(x - 60, y - 160, 120, 162); c.clip(); c.translate(0, -hoch); shape(c, poly([[x - 25, y + 90], [x - 24, y - 27], [x + 25, y - 21], [x + 25, y + 90]]), '#f8dc7c', { lw: 5, ink: F.GELBR, shW: 4 }); line(c, [[x + 1, y - 23], [x, y + 90]], 2.5, 'rgba(150,100,20,.5)'); c.restore(); line(c, [[x - 30, y + 3], [x + 30, y + 3]], 7); } }), TASCHE = tasche();
  // Boden von oben, dahinter weich; darueber grosse Dinge
  const boden = k => { k.schaerfe(.1, 8); };
  // grosse Hand mit Daumen oben, Ursprung = Daumenspitze; kommt aus Richtung ang
  const greif = (c, x, y, wer, ang, s = 1, flip = 1) => { c.save(); c.translate(x, y); c.rotate(ang * D); c.scale(s, s * flip); const w = H.WER[wer]; aermel(c, 210, 210, 45, 1700, 190, w.stoff); shape(c, ell(140, 130, 118, 100, .7), w.haut, { lw: 11, shW: 34, hi: false }); finger(c, 90, 120, 205, 150, 62, w.haut, { nagel: 1 }); c.restore(); };
  const stiftHand = c => { const h = F.HAUTDU; c.save(); c.translate(80, -118); aermel(c, 300, 285, 45, 1700, 190, F.PETROL); finger(c, 190, 235, 190, 90, 58, h); finger(c, 175, 195, 200, 92, 60, h); shape(c, ell(222, 212, 112, 104, .7), h, { lw: 11, shW: 34, hi: false }); c.save(); c.translate(-80, 118); c.rotate(-52 * D); P.draw(c, 'e7_bleistift', { gross: 1 }); c.restore(); finger(c, 185, 130, 219.6, 224, 60, h, { nagel: 1 }); finger(c, 130, 225, 232, 208, 62, h, { nagel: 1 }); c.restore(); };
  const finger4 = (c, x, y, wer, ang, s = 1, flip = 1, n = 0) => { const w = H.WER[wer]; c.save(); c.translate(x, y); c.rotate(ang * D); c.scale(s, s * flip); for (let i = 3; i >= 0; i--) finger(c, 60, -84 + i * 56, 180, [150, 164, 156, 128][i], 58, w.haut, { nagel: 0, pflaster: i < n, pu: .45 }); c.restore(); };

  const smoothPfad = (a, b, c) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map(j => v * v * a[j] + 2 * u * v * (b[j] * 1.5 - (a[j] + c[j]) * .25) + u * u * c[j]); });

  // ===== 12: der weiche Zettel =====
  Z(12, 'BA.tuete', k => { boden(k); k.sfx('paper', .25, .2);
    k.screen(c => { const u = T.EASE.io ? T.EASE.io(clamp((k.t + .1) / .7)) : gl((k.t + .1) / .7), x = lerp(1130, 930, u), y = lerp(740, 560, u) + Math.sin(k.t * 1.6) * 5; c.save(); c.translate(x, y); c.rotate((-7 + Math.sin(k.t * 1.3) * .8) * D); c.scale(.8, .8); finger4(c, 300, 60, 'du', 20); P.draw(c, 'e7_zettel', { gefaltet: 1, alt: 1 }, k.t); greif(c, 225, 95, 'du', -8); c.restore(); });
  }, { weg: .5 });
  // ===== 13 =====
  Z(13, 'BA.du', k => { B.szene(k);
    const r = B.du(k, { blick: -62, kopf: 12, look: [.35, 0], emo: 'neutral', pitch: [[0, .15], [.9, 0]], arms: { L: [.0, .74, 'relax', 0, 'front', undefined, .5], R: [.42, .52, 'grip', 0, 'front', undefined, .7] } });
    halte(k, r, 'bordb_zettel', { seiten: 'R', falt: 1, dx: .05, dy: -.02, s: 1.6, haut: F.HAUTDU }); juleRand(k, { look: [-.5, .5] });
  }, { weg: .5 });
  // ===== 14: sie nimmt ihn, faltet ihn wieder =====
  Z(14, 'BA.jule', k => { B.szene(k); k.sfx('paper', .7, .2); const t1 = .42;
    const d = rand(k, { arms: [[0, { L: RUHE.L, R: [.7, .36, 'grip', 0, 'front', undefined, .98] }], [t1 + .1, { L: RUHE.L, R: [.7, .36, 'open', 0, 'front', undefined, .98] }], [t1 + .5, RUHE]] });
    const r = B.jule(k, { blick: -122, look: [-.15, .8], pitch: .3, emo: 'tired', arms: [[0, { L: [.72, .5, 'grip', 0, 'front', undefined, .5], R: RUHE.R }], [t1 + .05, SCHOSS(.5, -.02)]] });
    const u = gl((k.t - t1) / .4), auf = gl((k.t - .7) / .2), zu = gl((k.t - 1.0) / .42), m = [(r.handL[0] + r.handR[0]) / 2, (r.handL[1] + r.handR[1]) / 2];
    k.draw(c => { const x = lerp(r.handL[0] - .05 * r.ppm, m[0], u), y = lerp(r.handL[1], m[1], u) - .02 * r.ppm, z = r.ppm / 400 * 1.6; c.save(); c.translate(x, y); c.scale(z, z); c.translate(16 * (1 - auf) + 16 * zu, 8 * (1 - auf) + 8 * zu); P.draw(c, 'bordb_zettel', { falt: zu > 0 ? zu : 1 - auf }); c.restore(); daumen(c, r, r.handL, F.HAUTJULE); if (u > .8) daumen(c, r, r.handR, F.HAUTJULE); });
  }, { weg: .5 });
  // ===== 14.Deiner: DU senkt den Kopf =====
  const zettelSchoss = (k, r, o) => halte(k, r, 'bordb_zettel', { falt: 1, s: 1.6, ...o });
  Z([14, 'Deiner'], 'BA.bordr', k => { B.szene(k);
    B.du(k, { blick: [[0, -50], [.9, -50], [1.6, -72]], kopf: [[0, 20], [.95, 20], [1.6, 0]], look: k.t < .8 ? [.5, 0] : [0, 1], pitch: [[0, 0], [.75, 0], [1.4, .8]], lean: [[0, 0], [.75, 0], [1.4, 5]], emo: [[0, 'neutral'], [.9, 'sad']], arms: RUHE });
    const r = B.jule(k, { blick: -88, look: k.t < .9 ? [-.6, 0] : [0, .5], emo: 'tired', arms: SCHOSS(.6) }); zettelSchoss(k, r);
  }, { weg: [.2, .55, 'lin'] });
  // ===== 15: DU macht mit der Hand die beissende Klappe nach (eine Einstellung, nah, damit man die Hand liest) =====
  // schnappende Hand: vier Finger oben, Daumen unten, Oeffnung nach links; auf in Grad. finger = der andere Zeigefinger steckt drin
  P.reg('bordb_schnapp', (c, o) => { const h = F.HAUTDU, a = o.auf || 0, kap = (x, y, w, L, b, pf) => { c.save(); c.translate(x, y); c.rotate(w * D); shape(c, T.rr(-b * .4, -b / 2, L + b * .4, b, b * .5), h, { lw: 3.8, shW: 5, hi: false }); if (pf) H.pflaster(c, L * .62, 0, 0, b, b * .7); c.restore(); };
    for (const [y, q] of [[-22, 6], [-13, 0]]) kap(-6 + q, y, 180 + a * .5, 62 - q, 19, !q); kap(-4, 14, 180 - a * .5, 50, 20); shape(c, ell(9, 2, 29, 30), h, { lw: 3.8, shW: 9, hi: false }); fl(c, ell(-12, -2, 13, 15), h); });
  Z(15, 'BA.du', k => { B.szene(k); const a = k.w('Briefkasten'), t0 = k.w('dachte'), hoch = gl((k.t - t0) / .45), auf = kf([[0, 8], [t0 + .1, 8], [t0 + .5, 52], [a + .05, 60], [a + .13, 0, 'in'], [a + .3, 0], [a + .42, 46], [a + .5, 0, 'in']], k.t);
    juleRand(k, { look: [-.5, .3] });
    const r = B.du(k, { blick: -66, kopf: 14, noblink: k.t > .8, extra: { pflaster: hoch > .3 ? 0 : 1 }, look: k.t < .2 ? [0, .7] : k.t < t0 + .2 ? [.35, 0] : k.t < a + .45 ? [.3, .6] : [.35, 0], pitch: [[0, .4], [.2, .4], [.6, 0]], arms: { L: [lerp(-.02, -.28, hoch), lerp(.74, .5, hoch), hoch > .3 ? 'fist' : 'relax', 0, 'front', undefined, lerp(.5, .72, hoch)], R: [lerp(-.02, .34, hoch), lerp(.74, .36, hoch), hoch > .3 ? 'fist' : 'relax', 0, 'front', undefined, lerp(.5, .6, hoch)] } });
    if (hoch > .3) k.draw(c => { const z = r.ppm / 400, p = [r.handR[0] - 8 * z, r.handR[1] + 12 * z], q = [r.handL[0] + 10 * z, r.handL[1] + 10 * z], e = [p[0] - 38 * z, p[1]], v = Math.atan2(e[1] - q[1], e[0] - q[0]) / D;
      finger(c, q[0], q[1], v, Math.hypot(e[0] - q[0], e[1] - q[1]), 19 * z, F.HAUTDU, { lw: 3.8 * z, falten: false, nagel: 0 }); shape(c, ell(q[0], q[1], 25 * z, 24 * z), F.HAUTDU, { lw: 3.8 * z, shW: 8 * z, hi: false }); for (const d of [-7, 3, 12]) line(c, [[q[0] + 4 * z, q[1] + d * z], [q[0] + 17 * z, q[1] + (d + 1) * z]], 2.6 * z, 'rgba(110,45,60,.5)');
      c.save(); c.translate(p[0], p[1]); c.scale(z, z); P.draw(c, 'bordb_schnapp', { auf }); c.restore(); });
    k.sfx('flap', a + .12, .12); k.sfx('flap', a + .49, .1);
  }, { weg: .5 });
  // ===== 16 =====
  Z(16, 'BA.jule', k => { B.szene(k); rand(k); const r = B.jule(k, { blick: -124, look: k.t < k.w('liest') - .1 ? [-.1, .55] : [-.6, .05], pitch: .15, emo: 'tired', arms: SCHOSS(.55) }); zettelSchoss(k, r); }, { weg: .5, mood: 'pause' });
  Z([16, 'nervt'], 'BA.bordr', k => { B.szene(k); B.du(k, { blick: -50, kopf: 20, look: [.5, 0], noblink: true, arms: RUHE }); const r = B.jule(k, { blick: -86, look: [-.4, .3], emo: 'tired', arms: SCHOSS(.6) }); zettelSchoss(k, r); }, { weg: .55 });
  // ===== 17 bis 19: eine Einstellung, die Kamera steht =====
  Z(17, 'BA.jule', k => { B.szene(k); rand(k); const w = k.l(19) + .75, r = B.jule(k, { blick: -118, noblink: k.t < .7 || k.t > k.le(18) - .2, kopf: [[0, -4], [w, -4], [w + .8, 28]], look: k.t < .9 ? [-.1, .6] : k.t < k.le(17) + .25 ? [-.45, .05] : k.t < w ? [0, .7] : [.55, .35], pitch: [[0, .2], [k.l(18) - .3, .2], [k.l(18) + .4, .35], [w, .35], [w + .7, .2]], emo: [[0, 'tired'], [k.l(18), 'sad']], blinz: .4, arms: SCHOSS(.55) }); zettelSchoss(k, r); }, { weg: .5, cam: [1040, 560, 1.14] });
  // 1,3 s Stille
  Z(19, 'BA.du', k => { B.szene(k); B.du(k, { blick: -66, kopf: 14, look: [.35, .05], emo: 'neutral', noblink: true, arms: RUHE }); juleRand(k, { blick: -60, kopf: 20, look: [.5, .3] }); }, { off: 1.4, weg: .5, cam: [900, 520, 1.12] });

  // ===== 20: der Bleistift. Enger Ausschnitt: Jules Kopf, das Ohr, DUs Hand kommt von unten; keine Schulter, das Gesicht bleibt frei =====
  Z(20, 'BA.jule', k => { B.rad(k); k.schaerfe(1.6, 6); const g = k.w('Bleistift'), z = g + .2, hin = gl((k.t - .1) / (g - .1)), zug = gl((k.t - z) / .3), ab = gl((k.t - z - .25) / .55);
    const r = H.jule(k, [.31, -1.76, -.2], -122, { n: 'jule14z', legs: 'sit', seat: H.sitzhoehe('jule14z', .4), kopf: -14, look: k.t < g - .15 ? [-.1, .6] : [-.6, .1], tilt: [[0, 0], [z, 0], [z + .25, 1.5], [z + .7, 0]], noblink: true, emo: 'tired', arms: SCHOSS(.6), extra: STIFT0, schatten: 0 });
    k.draw(c => { const f = r.ppm / 400 / H.mass('jule14z').U, ox = r.head[0] + 150 * f, oy = r.head[1] - 34 * f, dx = zug * 26 * f - ab * 40 * f, dy = -zug * 34 * f + ab * 620 * f, hx = ox + dx + 4 * f, hy = oy + dy + 40 * f + (1 - hin) * 560 * f, w = -.2 + zug * .22, S = f * .4;
      const hand = teil => { c.save(); c.translate(hx, hy); c.rotate(-26 * D); c.scale(-S, S); if (teil) greif(c, 0, 0, 'du', 0); else finger4(c, 70, 20, 'du', 0, 1); c.restore(); };
      if (hin > 0) hand(0); c.save(); c.translate(ox + dx, oy + dy); c.rotate(w); c.scale(f, f); const l = (a, b, d, q) => line(c, [[0, -a], [0, -b]], d, q); l(-62, 74, 28); l(-62, 74, 16, '#f0a92e'); l(74, 88, 14, '#f6dcae'); l(88, 93, 9, '#3a3546'); l(-64, -52, 16, '#f08a96'); c.restore(); if (hin > 0) hand(1); });
  }, { weg: .5, mood: 'gemuetlich' });
  // ===== 20.schreibst: die Tuete auf den Knien =====
  const TX = ['Kurz vor', 'sechs', 'schlaf ich.'], N = TX.join('').length, endeX = (c, u) => { let n = Math.round(N * u); for (let i = 0; i < 3; i++) { if (n <= TX[i].length) { c.save(); c.globalAlpha = 0; const b = n > 0 ? H.schrift(c, 'DU', TX[i].slice(0, n), 0, 0, 142, { align: 'left' }) : 0; c.restore(); return [[-290, -190, -350][i] + b + 12, -118 + i * 148]; } n -= TX[i].length; } return [360, 180]; };
  const tuete = (k, c, o) => { const { x, y, s, rot = 0, u = 1, stift, ...q } = o; c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s, s); P.draw(c, 'e7_tuete', { seite: 'v', text: u, ...q }, k.t); if (stift !== undefined) { const e = endeX(c, u), a = stift; c.translate(e[0] + a[0], e[1] + a[1]); stiftHand(c); } c.restore(); };
  Z([20, 'schreibst'], 'BA.tuete', k => { boden(k); const an = .75, u = clamp((k.t - 1.35) / .35) * .04; k.sfx('zip', 1.3, .15);
    k.screen(c => { const e = gl((k.t - .15) / an); tuete(k, c, { x: 960, y: 600, s: .66, rot: -6, u, stift: [lerp(900, 6 + Math.sin(k.t * 26) * 5 * (u > 0 ? 1 : 0), e), lerp(560, Math.sin(k.t * 21) * 8 * (u > 0 ? 1 : 0), e)] }); });
  }, { weg: .5 });
  Z([20, 'Kurz'], 'BA.tuete', k => { boden(k); const e = k.we ? k.w('ich') + .3 : 1.6, st = [[0, .04], [k.w('vor'), 5 / N], [k.w('sechs'), 8 / N], [k.w('schlaf'), 13 / N], [k.w('ich'), 20 / N], [e, 1]], u = t => kf(st.map(q => [...q, 'lin']), t); k.sfx('zip', .05, .16); k.sfx('zip', k.w('schlaf'), .13);
    k.screen(c => { const U = u(k.t), weg = gl((k.t - e - .05) / .4), m = U < 1 ? 1 : 0; tuete(k, c, { x: 960, y: 560, s: .98, rot: -3, u: U, stift: [Math.sin(k.t * 25) * 7 * m + weg * 700, Math.sin(k.t * 19) * 13 * m + weg * 460] }); });
  }, { weg: .5 });
  // ===== 21: der Daumen knickt die Ecke =====
  Z(21, 'BA.tuete', k => { boden(k); const a = k.w('unten'), b = k.w('um') + .05; k.sfx('swish', a + .1, .2);
    k.screen(c => { const e = kf([[0, 0], [a, 0], [b, 1, 'io']], k.t), kn = 44 * 980 / 140 * .8, x0 = lerp(1150, 0, gl(k.t / .5)), weg = gl((k.t - b - .3) / .5); c.save(); c.translate(560, 330); c.rotate(-3 * D); c.scale(1.12, 1.12); P.draw(c, 'e7_tuete', { seite: 'v', ecke: e }, k.t); const X = 490 - e * kn * .9, Y = 520 - e * kn * .9; greif(c, X + x0 * .6 + weg * 520 + 20, Y + x0 * .3 + weg * 320 + 10, 'du', 0, .95); c.restore(); });
  }, { weg: .5 });
  // ===== 22 und „Berichtigung.“ =====
  const TARM = SCHOSS(.6, .02, .78);
  Z(22, 'BA.jule', k => { B.szene(k); rand(k); const a = .98, w = kf([[0, 0], [a, 0], [a + .42, 1]], k.t), st = gl((k.t - .2) / .4); k.sfx('paper', a, .25); // erst steckt sie den Zettel weg, dann dreht sie um
    const r = B.jule(k, { blick: -118, noblink: k.t < .9, look: k.t < .5 ? [.35, .8] : [.05, .8], pitch: .25, emo: [[0, 'tired'], [a + .4, 'neutral']], extra: STIFT0, ...tasche(70 * (1 - st)), arms: [[0, { L: [.3, .72, 'grip', 0, 'front', undefined, .5], R: [-.42, lerp(.02, .36, st), 'grip', 0, 'front', undefined, .75] }], [.55, { L: [.3, .72, 'grip', 0, 'front', undefined, .5], R: [-.42, .36, 'grip', 0, 'front', undefined, .75] }], [.93, TARM]] });
    const an = gl((k.t - .6) / .3), h = [lerp(r.handL[0] - .13 * r.ppm, (r.handL[0] + r.handR[0]) / 2, an), r.handL[1] - .03 * r.ppm]; k.draw((c, t) => { c.save(); c.translate(h[0], h[1]); c.rotate(Math.sin(w * Math.PI) * -6 * D); const z = r.ppm / 400 * 1.15; c.scale(z, z); P.draw(c, 'bordb_tuete', { wende: w }, t); c.restore(); daumen(c, r, r.handL, F.HAUTJULE); if (an > .7) daumen(c, r, r.handR, F.HAUTJULE); });
  }, { weg: .5 });
  // ===== 23: hinten, schlaf -> komm, keine Welle =====
  Z([23, 'Es'], 'BA.tuete', k => { boden(k); const t0 = k.w('schlaf') + .08, tk = k.w('komm') - .2; k.sfx('swish', t0, .2); k.sfx('plopp', tk + .08, .22); // Strich auf „schlaf“, das neue Wort erst auf „komm“
    k.screen(c => { const q = clamp((k.t - tk) / .22); c.save(); c.translate(960, 560 + Math.sin(k.t * 1.4) * 3); c.rotate(2 * D); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); finger4(c, 560, 120, 'jule', 0, 1.05, 1, d > 0 ? 3 : 0); c.restore(); } P.draw(c, 'e7_tuete', { seite: 'h', ecke: 1, strich: clamp((k.t - t0) / .28), rein: q, neu: ' ' }, k.t);
      if (q > 0) { c.save(); c.beginPath(); c.rect(-484, -510, 968, 760); c.clip(); schrift(c, 'DU', 'komm', lerp(850, 0, 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2), 190, 250, { max: 700 }); c.restore(); }
      for (const d of [-1, 1]) { c.save(); c.translate(d * 455, 235); c.scale(d, 1); greif(c, 0, 0, 'jule', -8, 1); c.restore(); } c.restore(); });
  }, { weg: .5 });
  Z([23, 'komm'], 'BA.jule', k => { B.szene(k); rand(k); const r = B.jule(k, { blick: -118, look: [k.t < .3 ? -.12 : .1, .75], pitch: .2, emo: 'smile', noblink: true, extra: STIFT0, ...TASCHE, arms: SCHOSS(.55, .02, .78) }); halte(k, r, 'bordb_tuete', { wende: 1, schrift: 1, s: 1.15, dy: -.04 }); }, { off: 1.15, weg: .5, cam: [1010, 520, 1.18] });
  // ===== 24: sie schuettelt die Tuete am Ohr =====
  Z([24, 'Brötchen'], 'BA.bordr', k => { B.szene(k); const w = Math.sin(k.t * 24) * gl((k.t - .05) / .12) * gl((.6 - k.t) / .15); k.sfx('paper', .05, .3);
    B.du(k, { blick: -50, kopf: 20, look: [.5, .1], emo: 'neutral', arms: [[0, RUHE], [.72, { L: RUHE.L, R: [.72, .4, 'open', 0, 'front', undefined, .5] }]] });
    const r = B.jule(k, { blick: -86, look: (k.t < .6 ? [-.2, .5] : [-.65, 0]), emo: [[0, 'neutral'], [.6, 'neutral']], extra: STIFT0, ...TASCHE, arms: SCHOSS(.46 + w * .03, 0, .8) }); halte(k, r, 'bordb_tuete', { wende: 1, schrift: 1, dy: -.04, rot: w * 5 });
  }, { weg: .55, cam: [1080, 500, 1.12] });
  // ===== 25: er bricht es nicht, er gibt ihr das ganze =====
  Z(25, 'BA.tuete', k => { boden(k); // erst beide Haende wie zum Abbrechen, dann laesst eine los
    k.screen(c => { const g = gl((k.t - .4) / .45), n = gl((k.t - .55) / .45), x = lerp(1060, 930, g), y = 560 + Math.sin(k.t * 1.5) * 4, l = 1 - g;
      finger4(c, x + 250, y - 60, 'du', 8, 1); if (l > .01) finger4(c, x - 220 - g * 100, y - 30 + g * 900, 'du', 172, 1, -1, 1); if (n > 0) finger4(c, x - 235 - (1 - n) * 900, y - 40 + (1 - n) * 300, 'jule', 172, 1, -1, 3);
      c.save(); c.translate(x, y + 150); bro(c, 285, 300, 1, undefined, 12); c.restore(); greif(c, x + 195, y + 20, 'du', -10);
      if (l > .01) { c.save(); c.translate(x - 180 - g * 100, y + 40 + g * 900); c.scale(-1, 1); greif(c, 0, 0, 'du', 28); c.restore(); }
      if (n > 0) { c.save(); c.translate(x - 195 - (1 - n) * 900, y + 30 + (1 - n) * 300); c.scale(-1, 1); greif(c, 0, 0, 'jule', -10); c.restore(); } });
  }, { weg: .5 });
  // Schlussbild
  Z(25, 'BA.bord', k => { B.szene(k); B.du(k, { blick: -84, kopf: 18, look: [.5, .1], emo: 'neutral', noblink: true, arms: RUHE });
    const r = B.jule(k, { blick: -116, look: [0, .5], emo: 'neutral', extra: STIFT0, ...TASCHE, arms: [[0, SCHOSS(.42, -.1, .7)], [.3, SCHOSS(.2, -.1, .7)]] }); halte(k, r, 'e7_broetchen', { mode: 'liegt', dy: .05, s: 1.25 }); k.sfx('munch', .6, .15);
  }, { off: 1.4, weg: .6, cam: [900, 500, 1.15] });
};
