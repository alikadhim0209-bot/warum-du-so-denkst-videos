// Kapitel 15 polizei (REGIE 4, 15). Formular fuer eine gestohlene Jule: Farbe, Wert, und das Kaestchen ist zu klein.
// Marktplatz a: POLIZIST links vom Pult, DU rechts. "Ich steh ja voll zu dir" = er steht wirklich neben DU, auf DUs Seite des Pults.
module.exports = (S, T) => { const H = require('./_h')(S, T, 15), { Z, A } = H, { P: PR, shape, line, rr, ell, poly, clamp, kf, shade } = T;
  const POL = [-7.9, -1.4, 0], DU = [-6.3, -1.4, 0], SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben'];
  const RUH = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };

  // ---------- eigene Requisiten ----------
  // Formular (860 x 1100, Ursprung Mitte). hand 0 = Polizist hat ausgefuellt, 1 = Jules Mutter; tuerkis 1 = Farbe steht drin; leer 1 = noch nichts
  PR.reg('e7c_polizei_form', (c, o) => { const f = o.hand ? '#5a3f7a' : '#31406e', lw = o.klein ? 26 : 10, tx = (s, x, y, g, a, ft, fa) => { c.font = `${g}px ${ft}`; c.textAlign = a; c.fillStyle = fa; c.fillText(s, x, y); };
    shape(c, rr(-430, -550, 860, 1100, 6), o.hand ? '#fdeedd' : '#fffdf4', { lw, shW: 40, shC: 'rgba(120,110,90,.18)' }); tx('FORMULAR 12 B', 0, -455, 66, 'center', 'Lilita', '#2a2140'); line(c, [[-370, -420], [370, -420]], 7, '#2a2140');
    [['Gegenstand', 330], ['Farbe', 330], ['Größe', 330], ['Wert', 0], ['Unterschrift', 350]].forEach(([s, w], i) => { const y = -330 + i * 170; tx(s, -370, y + 18, 54, 'left', 'Baloo', '#5a5470'); if (w) shape(c, rr(-40, y - 48, w + 70, 92, 6), '#ffffff', { lw: 6, sh: false }); else shape(c, rr(-36, y - 23, 46, 46, 5), '#ffffff', { lw: 6, sh: false }); });
    if (o.leer) return; if (!o.hand) { H.schrift(c, 'BLEI', 'Jule', 90, -312, 60, { f }); if (o.tuerkis) H.schrift(c, 'BLEI', 'türkis', 100, -142, 60, { f }); return; }
    // Jules Mutter: gross, schraeg, beerenrot, mit Schwung unterstrichen
    const mama = (w, x, y, g) => { c.save(); c.translate(x, y); c.transform(1, 0, -.32, 1, 0, 0); c.font = `${g}px Baloo`; c.textAlign = 'center'; c.fillStyle = '#c2255c'; [...w].forEach((z, i) => { const b = c.measureText(w).width; c.fillText(z, -b / 2 + c.measureText(w.slice(0, i)).width + c.measureText(z).width / 2, i % 2 ? -4 : 3); }); c.restore(); };
    mama('Jule', 100, -304, 82); mama('türkis', 110, -134, 76); mama('1,56 m', 110, 34, 70); mama('Mama', 120, 376, 88); c.beginPath(); c.moveTo(10, 392); c.quadraticCurveTo(130, 372, 260, 390); c.quadraticCurveTo(200, 384, 150, 400); c.lineWidth = 7; c.strokeStyle = '#c2255c'; c.stroke(); });
  PR.reg('e7c_polizei_stift', c => { line(c, [[-6, 36], [26, -92]], 30); line(c, [[-6, 36], [26, -92]], 16, '#d8432f'); line(c, [[-6, 36], [-10, 50]], 10); });

  // Titelseite mit DUs acht Woertern im gelben Kasten (gross genug zum Lesen, auch klein im Bild)
  PR.reg('e7c_polizei_blatt', (c, o, t) => { PR.draw(c, 'e7_zeitung', { seite: 'v', leer: 1, fein: 1 }, t); const w = 140, h = 200, bw = w * .2, bh = h * .1; SATZ.forEach((s, i) => { c.save(); c.translate(-w * .427 + (i % 4) * (bw + w * .018) + bw / 2, h * .212 + (i > 3 ? bh * 1.22 : 0) + bh * .7); c.scale(.1, .1); c.font = '140px Baloo'; c.textAlign = 'center'; c.fillStyle = '#2a2140'; const m = c.measureText(s).width, q = Math.min(1, 255 / m); c.scale(q, 1); c.fillText(s, 0, 0); c.restore(); }); });

  // Etwas flach auf die Pultplatte legen: u, v = Weltrichtung von rechts bzw. unten auf dem Blatt; m = Meter je Einheit
  const flach = (k, n, [x, y, z], grad, m, o = {}, kipp = 0) => k.draw((c, t) => { const a = grad * Math.PI / 180, e = .1, q = [Math.cos(a), Math.sin(a)], p = k.p3(x, y, z), r = k.p3(x + q[0] * e, y + q[1] * e, z), K = kipp * Math.PI / 180, d = k.p3(x + q[1] * e * Math.cos(K), y - q[0] * e * Math.cos(K), z - e * Math.sin(K)), s = m / e; c.save(); c.transform((r.x - p.x) * s, (r.y - p.y) * s, (d.x - p.x) * s, (d.y - p.y) * s, p.x, p.y); PR.draw(c, n, o, t); c.restore(); });
  const FORM = .21 / 860, ZEIT = 1 / 400;
  // Was auf dem Pult liegt. Zeitung fuer DU lesbar, Formular fuer den Polizisten
  const zeitung = (k, z = 1.012) => flach(k, 'e7_zeitung', [-7.2, -1.24, z], 90, ZEIT * .86, { gefaltet: 1, seite: 'v' });
  const formular = (k, o = {}) => flach(k, 'e7c_polizei_form', o.welt || [-7.2, -1.56, 1.012], o.grad === undefined ? -90 : o.grad, FORM * 1.1, { klein: 1, ...o });
  const pol = (k, o = {}, w = POL, b = 0) => A(k, 'polizist', w, b, { arms: RUH, ...o });
  const vorn = { weich: 3, noblink: true };
  // Tischschild, beidseitig bedruckt; Ursprung = Standkante Mitte, 42 x 16 cm
  PR.reg('e7c_polizei_schild', c => { shape(c, poly([[-84, 0], [-78, -66], [78, -66], [84, 0]]), '#d8432f', { lw: 7, shW: 8 }); c.font = '23px Lilita'; c.textAlign = 'center'; c.fillStyle = '#fffdf4'; c.fillText('GESCHLOSSEN', 0, -24); });
  // Blatt in Bildpunkten: m = [a, b, c, d, x, y]; liegt() = flach auf dem Pult, haengt() = aufrecht in der Hand; misch(A, B, u) blendet
  const liegt = (k, [x, y, z], grad, m) => { const a = grad * Math.PI / 180, e = .1, q = [Math.cos(a), Math.sin(a)], P0 = k.p3(x, y, z), r = k.p3(x + q[0] * e, y + q[1] * e, z), d = k.p3(x + q[1] * e, y - q[0] * e, z), f = m / e; return [(r.x - P0.x) * f, (r.y - P0.y) * f, (d.x - P0.x) * f, (d.y - P0.y) * f, P0.x, P0.y]; };
  const haengt = (h, ppm, m, dx = 0, dy = 0, rot = 0) => { const a = rot * Math.PI / 180, f = ppm * m; return [Math.cos(a) * f, Math.sin(a) * f, -Math.sin(a) * f, Math.cos(a) * f, h[0] + dx * f, h[1] + dy * f]; };
  const misch = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), mal = (k, n, m, o = {}) => k.draw((c, t) => { c.save(); c.transform(...m); PR.draw(c, n, o, t); c.restore(); });
  const daumen = (k, h, ppm, f = '#e2a67f') => k.draw(c => { c.save(); c.translate(h[0], h[1]); c.scale(ppm / 400, ppm / 400); shape(c, rr(-13, -26, 26, 46, 13), f, { lw: 7, shW: 6 }); c.restore(); });
  const glatt = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const BL = 1 / 400 * 1.2, SCHILD = [-7.08, -1.86, 1.0];

  // ---------- 1: DU kommt angerannt ----------
  Z(1, 'MA.t_du', k => { const an = .5, x = kf([[0, -5.5], [an, -6.3, 'out']], k.t), u = glatt(k.t, .4, .85); k.sfx('paper', .7, .3);
    H.du(k, [[0, -5.5, -1.4, 0], [an, -6.3, -1.4, 0, 'out']], 180, { legs: [[0, 'run'], [an, 'stand']], emo: 'worried', lean: [[an, 0], [an + .4, 7]], dy: [[0, 0], [an, 0], [an + .3, 5], [an + .6, 0], [an + .9, 5], [an + 1.2, 0]], arms: [[0, { L: [.05, .3, 'grip', 0, 'front', undefined, .85], R: [.1, .4, 'grip', 0, 'front', undefined, .8] }], [.45, { L: [.1, .62, 'open', 0, 'front', undefined, .8], R: [.1, .62, 'open', 0, 'front', undefined, .7] }]] });
    flach(k, 'e7_zeitung', [(x - .5) * (1 - u) - 7.2 * u, -1.3 + .06 * u, 1.04 - .028 * u], 90, ZEIT * .86, { gefaltet: 1, seite: 'v' }, 18 * (1 - u)); pol(k, vorn);
  }, { mood: 'keine', weg: .5, cam: [1000, 520, 1.04] });
  // ---------- 2: das kleine Pult vor dem grossen Rathaus ----------
  Z(2, 'MA.t_platz', k => { pol(k, { look: [.3, .2] }); zeitung(k); H.du(k, DU, 180, { lean: 4, arms: RUH }); });
  // ---------- 2.holt und 3: Formular, exakt gerade. Farbe? ----------
  Z([2, 'holt'], 'MA.t_poli', k => { const f = k.w('Farbe'), g = kf([[.75, -72], [1.05, -90]], k.t), u = kf([[.1, 0], [.6, 1]], k.t); k.sfx('paper', .15, .4);
    const auf = [.05, .5, 'open', 0, 'front', undefined, .72];
    pol(k, { look: [[0, .2, .9], [f - .1, .2, .9], [f + .1, .75, .15]], pitch: [[0, .4], [f - .1, .4], [f + .1, 0]], arms: [[0, { L: auf, R: auf }], [1.15, { L: auf, R: [.1, .3, 'grip', 0, 'front', undefined, .6] }]], hold: [[0, null], [1.2, { R: H.halt('polizist', 'e7c_polizei_stift') }]] });
    zeitung(k); formular(k, { leer: 1, grad: g, welt: [-7.42 + .22 * u, -1.5 - .06 * u, 1.2 - .188 * u] }); H.du(k, DU, 180, vorn);
  }, { cam: [860, 520, 1.12], weg: [0, .6, 'lin'] });
  // ---------- 4: Tuerkis. Also, die Jacke. ----------
  Z(4, 'MA.t_du', k => { const w = k.w('Also') - .1;
    H.du(k, DU, 180, { look: [[0, -.6, .1], [w, .8, .6], [w + 1, .8, .6]], arms: [[0, RUH], [w, { R: [.62, .02, 'relax', 0, 'front', undefined, .45], L: [-.95, .16, 'point', 0, 'front', undefined, .6] }]] });
    zeitung(k); formular(k); pol(k, vorn);
  }, { off: -.1, cam: [[0, 1110, 500, 1.14], [2.3, 1120, 495, 1.2, 'lin']], weg: .5 });
  // ---------- 5: Wert? ----------
  Z(5, 'MA.t_poli', k => { k.sfx('click', .02, .25);
    pol(k, { noblink: true, look: [[0, .2, .9], [.12, .2, .9], [.3, .75, .1]], arms: { L: [.05, .5, 'open', 0, 'front', undefined, .72], R: [.1, .3, 'grip', 0, 'front', undefined, .6] }, hold: { R: H.halt('polizist', 'e7c_polizei_stift') } });
    zeitung(k); formular(k, { tuerkis: 1 }); H.du(k, DU, 180, vorn);
  }, { off: -.12, cam: [[0, 800, 430, 1.16], [1.4, 800, 430, 1.2, 'lin']], weg: .5 });
  // ---------- 6: das Kaestchen ist kleiner als der Finger. DU nur bis zur Brust, die grosse Hand ist DUs Hand ----------
  Z(6, 'MA.t_du', k => { k.schaerfe(.5, 6);
    H.du(k, H.vor(k, 2.0, .68, -.12), undefined, { dreh: -28, weich: 0, look: [[0, -.5, .8], [1.05, -.5, .8], [1.25, -.7, 0]], arms: RUH });
    k.screen((c, t) => { c.save(); c.translate(560, 500); c.rotate(-.035); c.scale(1.2, 1.2); PR.draw(c, 'e7c_polizei_form', { tuerkis: 1 }, t); c.restore(); });
    const y = 742 + Math.sin(Math.max(0, k.t - .55) * 9) * 7; H.voll(k, 'e7_hand', { wer: 'du', art: 'zeig', x: [[0, 730], [.15, 730], [.5, 618]], y: k.t < .5 ? [[0, 830], [.15, 830], [.5, 742]] : y, s: 1 });
  }, { off: -.1, weg: .5 });
  // ---------- 7: daneben das Formular ihrer Mutter ----------
  H.bild(7, k => { k.sfx('paper', .25, .2);
    k.draw((c, t) => { for (const [x, r, o] of [[430, -2, { tuerkis: 1 }], [1420, 3, { hand: 1 }]]) { c.save(); c.translate(x, 540); c.rotate(r * Math.PI / 180); PR.draw(c, 'e7c_polizei_form', o, t); c.restore(); } });
  }, { grund: 'holz', mood: 'ruhig', cam: [[0, 700, 560, 1.05], [.3, 700, 560, 1.05], [1.5, 1290, 570, 1.24], [2.4, 1310, 610, 1.32]] });
  // ---------- 7.Da: DU guckt lange darauf. Der Polizist nimmt DUs Zeitung und kommt herum ----------
  Z([7, '=Da'], 'MA.t_amt', k => { const w = [[0, ...POL], [.75, ...POL], [1.75, -9.5, -2.7, 0, 'in']];
    H.du(k, DU, 180, { noblink: true, look: [[0, -.5, .85], [1.1, -.5, .85], [1.5, -.75, .5]], pitch: .3, arms: RUH });
    formular(k, { tuerkis: 1 });
    const r = pol(k, { look: [[0, .5, .8], [.7, .5, .8], [.9, 0, 0]], legs: [[0, 'stand'], [.75, 'walk']], arms: [[0, { L: [.1, .5, 'grip', 0, 'front', undefined, .85], R: RUH.R }], [.3, { L: [.1, .35, 'grip', 0, 'front', undefined, .6], R: RUH.R }]] }, w, [[0, 0], [.6, 0], [1.1, -125]]);
    mal(k, 'e7_zeitung', misch(liegt(k, [-7.2, -1.24, 1.012], 90, ZEIT * .86), haengt(r.handL, r.ppm, ZEIT * .86, 40, 10), glatt(k.t, .15, .6)), { gefaltet: 1, seite: 'v' }); if (k.t > .45) daumen(k, r.handL, r.ppm);
  }, { cam: [[0, 1120, 500, 1.14], [1.9, 1120, 480, 1.2]], weg: .5 });
  // ---------- 8: Er steht voll zu dir. Und liest dir aus deiner Zeitung vor ----------
  Z(8, 'MA.t_du', k => { const an = 1.0, a = k.w('Aber') - .1, u = glatt(k.t, a, a + .45); k.sfx('paper', a + .1, .35);
    H.du(k, DU, 180, { look: [[0, -.5, .85], [an, -.5, .85], [an + .2, .8, -.15], [a + .6, .8, -.15], [a + .8, .9, .6]], arms: RUH });
    formular(k, { tuerkis: 1 });
    const trag = { L: RUH.L, R: [.16, .7, 'grip', 0, 'front', undefined, .4] }, r = pol(k, { noblink: true, legs: [[0, 'walk'], [an, 'stand']], arms: [[0, trag], [a, { L: [-.02, .5, 'grip', 0, 'front', undefined, .7], R: [-.02, .5, 'grip', 0, 'front', undefined, .7] }]], look: [[0, -.3, 0], [an + .1, -.3, 0], [an + .3, -.8, .15], [a, -.8, .15], [a + .25, 0, .9], [a + 1.5, 0, .9], [a + 1.75, -.8, .15]] }, [[0, -5.3, -2.8, 0], [an, -6.3, -2.35, 0, 'out']], [[0, 165], [an - .3, 165], [an + .2, 180]]);
    const mitte = [(r.handL[0] + r.handR[0]) / 2, (r.handL[1] + r.handR[1]) / 2]; mal(k, 'e7_zeitung', misch(haengt(r.handR, r.ppm, BL, 0, 55, 6), haengt(mitte, r.ppm, BL * 1.1, 0, 30), u), { seite: 'h' }); daumen(k, r.handR, r.ppm); if (u > .6) daumen(k, r.handL, r.ppm);
  }, { off: -.5, cam: [[0, 1010, 540, 1.06], [1.6, 1010, 540, 1.06], [3.6, 1120, 580, 1.2]], weg: .5 });
  // ---------- 8.Bleiben: das letzte Wort, gross ----------
  Z([8, 'Bleiben', 2], 'MA.t_du', k => { k.schaerfe(.5, 6); k.sfx('click', .3, .2);
    A(k, 'polizist', H.vor(k, 2.15, -.6, -.12), undefined, { arms: RUH, dreh: 24, noblink: true, weich: 0, emo: 'sad', look: [[0, .7, .5], [.45, .7, .5], [.6, .1, 0]] });
    const tip = Math.sin(clamp((k.t - .15) / .3) * Math.PI) * 16;
    k.screen((c, t) => { c.save(); c.translate(1300, 480); c.rotate(.025); c.scale(4.7, 4.7); PR.draw(c, 'e7c_polizei_blatt', {}, t); c.restore(); });
    H.voll(k, 'e7_hand', { wer: 'polizist', art: 'zeig', x: 1512, y: 912 - tip, s: 1 });
  }, { weg: .5 });
  // ---------- 8.Da: Formular weg, Schild hin. Hinten Herr Kranz, der Hund zwei Meter dahinter ----------
  Z([8, '=Da'], 'MA.t_du', k => { const g = [-.35, .55, 'grip', 0, 'front', undefined, .5], R = [-.05, .55, 'grip', 0, 'front', undefined, .6], auf = [.78, .2, 'grip', 0, 'front', undefined, .62], an = 1.35; k.sfx('paper', .15, .3); k.sfx('click', an, .35);
    const q = (d, r) => [-9.4 + .832 * d + .555 * r, -3 + .555 * d - .832 * r, 0]; H.kranz(k, [[0, ...q(9.5, -.7)], [2.4, ...q(9.5, -3.6), 'lin']], 123.7);
    H.du(k, DU, 180, { arms: RUH, look: [[0, -.3, .7], [an - .3, -.3, .7], [an, .1, .85]], noblink: k.t > 1.3 });
    const r = pol(k, { noblink: true, look: [[0, -.7, .5], [.7, -.7, .5], [.9, -.7, .1], [an, -.7, .5]], arms: [[0, { L: auf, R }], [.15, { L: g, R }], [.8, { L: auf, R }]] }, [-6.42, -2.37, 0], 180);
    const f0 = liegt(k, [-7.02, -1.72, 1.012], -90, FORM * 1.1), u = glatt(k.t, .15, .55); if (k.t < .68) mal(k, 'e7c_polizei_form', misch(f0, haengt(r.handR, r.ppm, FORM * 1.1, -170, 100, -4), u), { klein: 1, tuerkis: 1 });
    else { const S0 = k.p3(...SCHILD), v = glatt(k.t, 1.05, an); mal(k, 'e7c_polizei_schild', misch(misch(haengt(r.handR, r.ppm, 1 / 400, -34, 40, -4), haengt(r.handL, r.ppm, 1 / 400, 0, 30), glatt(k.t, .72, 1)), haengt([S0.x, S0.y], S0.ppm, 1 / 400), v)); }
    mal(k, 'e7_zeitung', haengt(r.handR, r.ppm, BL, -34, 20, -4), { seite: 'h' }); daumen(k, r.handR, r.ppm);
  }, { cam: [1010, 540, 1.03], weg: .5 });
  // ---------- 9: Zeitung zurueck, der Polizist geht. Die Hand bleibt auf halbem Weg stehen ----------
  Z(9, 'MA.t_poli', k => { const w = k.w('alleine') - .3, [, a1] = H.abwinken(w), L = [.14, .42, 'grip', 0, 'front', undefined, .5], u = glatt(k.t, .15, .5);
    k.prop('e7c_polizei_schild', { welt: SCHILD, schatten: 0 });
    const d = H.du(k, DU, [[0, -72], [.9, -72], [1.6, -52]], { noblink: k.t > w - .3, look: [[0, -.5, .5], [.4, -.5, .1], [1, -.5, .1], [1.5, -.1, .1], [w + .75, -.1, .1], [w + 1.05, .45, .4]],
      arms: [[0, { L: [.3, .4, 'grip', 0, 'front', undefined, .7], R: RUH.R }], [.45, { L, R: RUH.R }], [w, { L, R: a1[1].R }], [w + .4, { L, R: [.48, -.04, 'palm', 0, 'front', undefined, .55] }]] });
    const r = pol(k, { ...vorn, legs: [[0, 'stand'], [.5, 'walk']], arms: [[0, { L: RUH.L, R: [.4, .4, 'grip', 0, 'front', undefined, .7] }], [.5, RUH]] }, [[0, -6.55, -2.45, 0], [.5, -6.55, -2.45, 0], [1.4, -7.6, -4.4, 0, 'in']], [[0, 100], [.4, 100], [.9, 240]]);
    mal(k, 'e7_zeitung', misch(haengt(r.handR, r.ppm, BL, 0, 20), haengt(d.handL, d.ppm, BL * .85, 0, 50, 4), u), { seite: 'v' }); daumen(k, d.handL, d.ppm, '#e9b48a');
  }, { cam: [[0, 970, 550, 1.02], [3.8, 1010, 568, 1.07, 'lin']], weg: .5 });
};
