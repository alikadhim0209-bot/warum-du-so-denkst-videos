// Kapitel 15 polizei (REGIE 4, 15). Formular fuer eine gestohlene Jule: Farbe, Wert, und das Kaestchen ist zu klein.
// Marktplatz a: POLIZIST links vom Pult, DU rechts. "Ich steh ja voll zu dir" = er steht wirklich neben DU, auf DUs Seite des Pults.
module.exports = (S, T) => { const H = require('./_h')(S, T, 15), { Z, A } = H, { P: PR, shape, line, rr, ell, poly, clamp, kf, shade } = T;
  const POL = [-7.9, -1.4, 0], DU = [-6.3, -1.4, 0], SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben'];
  const RUH = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };

  // ---------- eigene Requisiten ----------
  // Formular (860 x 1100, Ursprung Mitte). hand 0 = Polizist hat ausgefuellt, 1 = Jules Mutter; tuerkis 1 = Farbe steht drin; leer 1 = noch nichts
  PR.reg('e7c_polizei_form', (c, o) => { const f = o.hand ? '#5a3f7a' : '#31406e', lw = o.klein ? 26 : 10, tx = (s, x, y, g, a, ft, fa) => { c.font = `${g}px ${ft}`; c.textAlign = a; c.fillStyle = fa; c.fillText(s, x, y); };
    shape(c, rr(-430, -550, 860, 1100, 6), '#fffdf4', { lw, shW: 40, shC: 'rgba(120,110,90,.18)' }); tx('FORMULAR 12 B', 0, -455, 66, 'center', 'Lilita', '#2a2140'); line(c, [[-370, -420], [370, -420]], 7, '#2a2140');
    [['Gegenstand', 330], ['Farbe', 330], ['Größe', 330], ['Wert', 0], ['Unterschrift', 350]].forEach(([s, w], i) => { const y = -330 + i * 170; tx(s, -370, y + 18, 54, 'left', 'Baloo', '#5a5470'); if (w) shape(c, rr(-40, y - 48, w + 70, 92, 6), '#ffffff', { lw: 6, sh: false }); else shape(c, rr(-36, y - 23, 46, 46, 5), '#ffffff', { lw: 6, sh: false }); });
    if (o.leer) return; H.schrift(c, 'BLEI', 'Jule', 90, -312, 60, { f }); if (o.tuerkis || o.hand) H.schrift(c, 'BLEI', 'türkis', 100, -142, 60, { f }); if (o.hand) { H.schrift(c, 'BLEI', '1,56 m', 100, 28, 58, { f }); line(c, [[-10, 366], [40, 330], [70, 372], [120, 336], [150, 368], [230, 340], [330, 356]], 7, f); } });
  PR.reg('e7c_polizei_stift', c => { line(c, [[-6, 36], [26, -92]], 30); line(c, [[-6, 36], [26, -92]], 16, '#d8432f'); line(c, [[-6, 36], [-10, 50]], 10); });

  // Titelseite mit DUs acht Woertern im gelben Kasten (gross genug zum Lesen, auch klein im Bild)
  PR.reg('e7c_polizei_blatt', (c, o, t) => { PR.draw(c, 'e7_zeitung', { seite: 'v', leer: 1, fein: 1 }, t); const w = 140, h = 200, bw = w * .2, bh = h * .1; SATZ.forEach((s, i) => { c.save(); c.translate(-w * .427 + (i % 4) * (bw + w * .018) + bw / 2, h * .212 + (i > 3 ? bh * 1.22 : 0) + bh * .7); c.scale(.1, .1); c.font = '140px Baloo'; c.textAlign = 'center'; c.fillStyle = '#2a2140'; const m = c.measureText(s).width, q = Math.min(1, 255 / m); c.scale(q, 1); c.fillText(s, 0, 0); c.restore(); }); });

  // Etwas flach auf die Pultplatte legen: u, v = Weltrichtung von rechts bzw. unten auf dem Blatt; m = Meter je Einheit
  const flach = (k, n, [x, y, z], grad, m, o = {}) => k.draw((c, t) => { const a = grad * Math.PI / 180, e = .1, q = [Math.cos(a), Math.sin(a)], p = k.p3(x, y, z), r = k.p3(x + q[0] * e, y + q[1] * e, z), d = k.p3(x + q[1] * e, y - q[0] * e, z), s = m / e; c.save(); c.transform((r.x - p.x) * s, (r.y - p.y) * s, (d.x - p.x) * s, (d.y - p.y) * s, p.x, p.y); PR.draw(c, n, o, t); c.restore(); });
  const FORM = .21 / 860, ZEIT = 1 / 400;
  // Was auf dem Pult liegt. Zeitung fuer DU lesbar, Formular fuer den Polizisten
  const zeitung = (k, z = 1.012) => flach(k, 'e7_zeitung', [-7.2, -1.24, z], 90, ZEIT * .86, { gefaltet: 1, seite: 'v' });
  const formular = (k, o = {}) => flach(k, 'e7c_polizei_form', o.welt || [-7.2, -1.56, 1.012], o.grad === undefined ? -90 : o.grad, FORM * 1.1, { klein: 1, ...o });
  const pol = (k, o = {}, w = POL, b = 0) => A(k, 'polizist', w, b, { arms: RUH, ...o });
  const vorn = { weich: 3, noblink: true };
  // Klappdeckel des Pults (Kasten, Scharnier auf DUs Seite). g = Grad, 0 = zu
  const deckel = (k, g) => k.draw(c => { const X = -6.89, L = .63, h = .125, w = g * Math.PI / 180, q = (l, y, z) => { const p = k.p3(X - Math.cos(w) * l + Math.sin(w) * z, y, 1.0 + Math.sin(w) * l + Math.cos(w) * z); return [p.x, p.y]; }, y0 = -1.98, y1 = -.82, f = (p, fa) => shape(c, poly(p), fa, { lw: 6, sh: false });
    const vk = k.p3(X, y0, 1).z < k.p3(X, y1, 1).z, F1 = [[0, y1, 0], [L, y1, 0], [L, y1, h], [0, y1, h]], hinten = F1.map(p => q(...p));
    if (!vk) f(hinten, '#a8683a'); f([q(0, y0, 0), q(0, y1, 0), q(0, y1, h), q(0, y0, h)], '#9a5c32'); f([q(L, y0, 0), q(L, y1, 0), q(L, y1, h), q(L, y0, h)], '#b87840'); f([q(0, y0, h), q(L, y0, h), q(L, y1, h), q(0, y1, h)], '#d39352'); f([q(0, y0, 0), q(L, y0, 0), q(L, y0, h), q(0, y0, h)], '#c98748'); });

  // ---------- 1: DU kommt angerannt ----------
  Z(1, 'MA.t_du', k => { const an = .5; k.sfx('paper', an, .25);
    H.du(k, [[0, -5.5, -1.4, 0], [an, -6.3, -1.4, 0, 'out']], 180, { legs: [[0, 'run'], [an, 'stand']], emo: 'worried', lean: [[an, 0], [an + .4, 7]], dy: [[0, 0], [an, 0], [an + .3, 5], [an + .6, 0], [an + .9, 5], [an + 1.2, 0]], arms: [[0, 'run'], [an, { L: [.1, .62, 'open', 0, 'front', undefined, .7], R: [.1, .62, 'open', 0, 'front', undefined, .7] }]] });
    if (k.t > an) zeitung(k); pol(k, vorn);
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
  }, { off: -.1, cam: [1130, 500, 1.18], weg: .5 });
  // ---------- 5: Wert? ----------
  Z(5, 'MA.t_poli', k => { k.sfx('click', .02, .25);
    pol(k, { noblink: true, look: [[0, .2, .9], [.12, .2, .9], [.3, .75, .1]], arms: { L: [.05, .5, 'open', 0, 'front', undefined, .72], R: [.1, .3, 'grip', 0, 'front', undefined, .6] }, hold: { R: H.halt('polizist', 'e7c_polizei_stift') } });
    zeitung(k); formular(k, { tuerkis: 1 }); H.du(k, DU, 180, vorn);
  }, { off: -.12, cam: [800, 430, 1.2], weg: .5 });
  // ---------- 6: das Kaestchen ist kleiner als der Finger ----------
  Z(6, 'MA.t_du', k => { k.schaerfe(.5, 6);
    H.du(k, DU, 180, { weich: 0, look: [-.5, .9], pitch: .3, arms: RUH, dx: 330 });
    k.screen((c, t) => { c.save(); c.translate(560, 390); c.rotate(-.04); c.scale(1.3, 1.3); PR.draw(c, 'e7c_polizei_form', { tuerkis: 1 }, t); c.restore(); });
    H.voll(k, 'e7_hand', { wer: 'du', art: 'zeig', x: [[0, 720], [.15, 720], [.55, 626]], y: [[0, 720], [.15, 720], [.55, 640]], s: 1 });
  }, { off: -.1, cam: [1130, 480, 1.18], weg: .5 });
  // ---------- 7: daneben das Formular ihrer Mutter ----------
  H.bild(7, k => { k.sfx('paper', .25, .2);
    k.draw((c, t) => { for (const [x, r, o] of [[430, -2, { tuerkis: 1 }], [1420, 3, { hand: 1 }]]) { c.save(); c.translate(x, 540); c.rotate(r * Math.PI / 180); PR.draw(c, 'e7c_polizei_form', o, t); c.restore(); } });
  }, { grund: 'holz', mood: 'ruhig', cam: [[0, 700, 620, 1.05], [.3, 700, 620, 1.05], [1.7, 1330, 690, 1.55]] });
  // ---------- 7.Da: DU guckt lange darauf ----------
  Z([7, '=Da'], 'MA.t_du', k => { H.du(k, DU, 180, { noblink: true, look: [-.5, .85], pitch: .3, arms: RUH }); zeitung(k); formular(k, { tuerkis: 1 }); }, { cam: [1160, 470, 1.2], weg: .5 });
  // ---------- 8: Er steht voll zu dir ----------
  Z(8, 'MA.t_du', k => { const an = 1.15;
    H.du(k, DU, 180, { look: [[0, -.5, .85], [an, -.5, .85], [an + .2, .8, -.15]], arms: RUH });
    pol(k, { noblink: true, legs: [[0, 'walk'], [an, 'stand']], arms: [[0, 'walk'], [an, RUH]], look: [[0, -.3, 0], [an + .3, -.3, 0], [an + .5, -.8, .15]] }, [[0, -5.2, -2.9, 0], [an, -6.3, -2.35, 0, 'out']], [[0, 165], [an - .3, 165], [an + .3, 180]]);
    zeitung(k); formular(k, { tuerkis: 1 });
  }, { off: -.45, cam: [1330, 540, 1.12], weg: .5 });
  // ---------- 8.Aber: er liest in DUs Zeitung (wir sehen die Rueckseite) ----------
  const HOCH = [.62, -.12, 'grip', 0, 'front', undefined, .5], blattL = (p, o) => ({ L: H.halt('polizist', p, { s: 1.5, x: -56, y: 60, ...o }) });
  Z([8, 'Aber'], 'MA.t_poli', k => { k.sfx('paper', .1, .4);
    pol(k, { arms: { L: HOCH, R: RUH.R }, hold: blattL('e7_zeitung', { seite: 'h', fein: 1 }), look: [-.9, .35], kopf: -28 }, [[0, -7.78, -1.65, 0], [.5, -7.9, -1.4, 0, 'out']]);
    formular(k, { tuerkis: 1 }); H.du(k, DU, 180, vorn);
  }, { cam: [860, 520, 1.1], weg: [0, .6, 'lin'] });
  // ---------- 8.Bleiben: dreht sie um und tippt auf das letzte Wort ----------
  Z([8, 'Bleiben', 2], 'MA.t_poli', k => { const tip = Math.sin(clamp((k.t - .2) / .25) * Math.PI) * .05;
    pol(k, { noblink: true, emo: 'sad', look: [.75, .1], arms: { L: [...HOCH.slice(0, 4), 'mid', undefined, .5], R: [-1.44, .36 - tip, 'point', 0, 'front', undefined, .6] }, hold: blattL('e7c_polizei_blatt') });
    formular(k, { tuerkis: 1 }); H.du(k, DU, 180, vorn);
  }, { cam: [760, 560, 1.2], weg: .5 });
  // ---------- 8.Da: Pult zu. Hinten Herr Kranz, der Hund zwei Meter dahinter ----------
  Z([8, '=Da'], 'MA.t_amt', k => { const t0 = .35, zu = .75, ZUS = H.halt('polizist', 'e7_zeitung', { gefaltet: 1, s: .9 }); k.sfx('metal', zu, .3); k.sfx('thud', zu, .3);
    H.kranz(k, [[0, -5.3, 1.2, 0], [3, -8, 1.2, 0, 'lin']], 180);
    H.du(k, DU, 180, { arms: RUH, look: [-.8, .1] });
    deckel(k, kf([[0, 30], [t0, 30], [zu, 0, 'in']], k.t));
    pol(k, { look: [.8, .1], arms: [[0, { L: [.1, .06, 'grip', 0, 'front', undefined, .8], R: RUH.R }], [t0, { L: [.1, .42, 'open', 0, 'front', undefined, .85], R: RUH.R }], [1, { L: [.1, .42, 'open', 0, 'front', undefined, .85], R: [.05, .4, 'open', 0, 'front', undefined, .9] }]], hold: [[0, { R: ZUS }], [1.3, null]] });
    if (k.t > 1.3) zeitung(k, 1.13);
  }, { weg: .5 });
  // ---------- 9: DU nimmt die Zeitung, geht einen Schritt weg. Die Hand bleibt auf halbem Weg stehen ----------
  Z(9, 'MA.t_du', k => { const w = k.w('alleine') - .3, [, a1] = H.abwinken(w), g0 = .45, g1 = 1.35, zei = H.halt('du14', 'e7_zeitung', { gefaltet: 1, s: .9, y: 20 });
    const haelt = { L: [.12, .55, 'grip', 0, 'front', undefined, .5], R: RUH.R }, mit = q => ({ ...q, L: haelt.L });
    H.du(k, [[0, ...DU], [g0, ...DU], [g1, -6.05, -2.25, 0]], [[0, 180], [g0, 180], [g1, 200]], { noblink: k.t > w - .3, legs: [[0, 'stand'], [g0, 'walk'], [g1, 'stand']],
      look: [[0, -.5, .7], [.5, -.6, .1], [w, -.6, .1], [w + .8, -.6, .1], [w + 1.1, .5, .4]],
      arms: [[0, { L: [.05, .4, 'grip', 0, 'front', undefined, .85], R: RUH.R }], [.2, haelt], [w, mit(a1[1])], [w + .34, { L: haelt.L, R: [.46, .16, 'open', 0, 'front', undefined, .6] }]], hold: { L: zei } });
    deckel(k, 0); pol(k, vorn);
  }, { cam: [[0, 1100, 520, 1.05], [1.4, 1330, 560, 1.2]], weg: .5 });
};
