// Kapitel 3 - halbsechs. Montag 5:30 (blaugrau) und 6:00 (hell). Nett, nicht traurig.
// SCHLAFBILD (Shot 3/4) wird in Kap. 22 wiederholt, Kap. 21 blickt auf Shot 2 bis 5 zurueck: Masse nur in SCHLAF aendern.
module.exports = (S, T) => {
  const { P, INK, kf, col, line, shape, rr, ell, poly, smooth, rnd, clamp, shade } = T, H = require('./_h')(S, T), { Z, A } = H;

  // ---------- Schlafbild ----------
  // Bett der Kulisse: x -2.62 (Kopfteil) bis -.62 (Fussteil), y 1.36 (vorn) bis 2.36, Matratze oben z .58. Kopf ist e6_schlaefer, Matratze am Fussende, Stiefel und Decke sind in Weltpunkten gezeichnet.
  const SCHLAF = { kopf: [-2.08, 1.72, .585], s: 1.1, rot: 4, stiefel: [[-.72, 2.02, .8], [-.82, 1.72, .79]], kragen: -1.55, saum: -.665, decke: '#58b368', amb: [.84, .87, 1], weit: [[0, 860, 468, 1.1], [2.9, 852, 465, 1.13]], nah: [[0, 790, 413, 1.24], [1.4, 784, 411, 1.26]] };
  const flaeche = (k, c, w, f, lw = 0) => { const p = w.map(q => k.p3(...q)); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); if (f) { c.fillStyle = col(f); c.fill(); } if (lw) { c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } };
  const mix = (a, b, u) => a + (b - a) * u, reihe = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const schlafbild = (k, leer) => { // leer: 1 = niemand drin, Decke liegt flach
    const h = z => leer ? .665 + (z - .665) * .05 : z;
    const atem = leer ? 0 : Math.sin(k.t * 2.4) * .0075, { kragen: K, saum: E, decke: F } = SCHLAF, vonrechts = k.p3(-.62, 1.86, .5).x > k.p3(-.9, 1.86, .5).x && k.p3(-.585, 1.36, .3).x < k.p3(-.585, 2.36, .3).x, L = Math.max(4.5, k.p3(-1.3, 1.5, .6).ppm * .0085);
    if (!leer) H.schlaeft(k, 'matti', { welt: SCHLAF.kopf, s: SCHLAF.s, rot: SCHLAF.rot, tief: 20, tiefe: -.3 });
    k.draw(c => { c.save();
      if (vonrechts) { c.beginPath(); c.rect(-400, -400, 2800, 1900); const q = [[-.585, 1.36, .645], [-.64, 1.36, .645], [-.64, 1.36, -.02], [-.585, 1.36, -.02], [-.585, 2.36, -.02], [-.585, 2.36, .655], [-.62, 2.36, .66]].map(p => k.p3(...p)); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip('evenodd'); for (const y of [1.4, 2.32]) { const p = k.p3(-.62, y, .68); c.beginPath(); c.rect(-400, -400, 2800, 1900); c.arc(p.x, p.y, .046 * p.ppm, 0, 7); c.clip('evenodd'); } } // Fussteil bleibt vorn
      const zr = u => h(mix(1.1, .73, Math.pow(u, .85)) - .03 * Math.pow(u, 6) + atem * (1 - .7 * u));
      c.save(); { const p = reihe(16, u => k.p3(mix(K, E, u), 1.8, zr(u))), e = p[16]; c.beginPath(); c.moveTo(p[0].x, -500); p.forEach(q => c.lineTo(q.x, q.y)); c.lineTo(e.x + 400, e.y); c.lineTo(e.x + 400, -500); c.closePath(); c.clip(); } // unter der Decke nichts von den Stiefeln
      const st = T.Look.strich; T.Look.strich = .6; for (const w of leer ? [] : SCHLAF.stiefel) { const p = k.p3(...w); c.save(); c.translate(p.x, p.y); c.rotate(-Math.PI / 2 + .06); c.scale(1.2 * p.ppm / 400, 1.2 * p.ppm / 400); P.draw(c, 'e6_stiefel', { einzeln: 1 }, 0); c.restore(); } T.Look.strich = st; c.restore();
      const yr = 1.8, X = u => mix(K, E, u), wel = (u, a) => Math.sin(u * 21) * a;
      const ruecken = reihe(16, u => [X(u), yr, zr(u)]), vorn = reihe(16, u => [X(u), 1.34, .66 + wel(u, .006) + atem * .5]), unten = reihe(16, u => [X(u) + wel(u, .004), 1.325, .33 + wel(u, .014)]), hinten = reihe(8, u => [X(u * .88), 2.34, h(mix(.8, .585, u))]);
      const kragenW = [[K, 1.34, .66], [K - .05, 1.5, h(.87)], [K - .035, 1.68, h(1.01 + atem)]], saumW = [[E, 1.68, .7], [E, 1.5, .68], [E, 1.34, .655]];
      if (vonrechts) { flaeche(k, c, [[-1, 1.35, .645], [-.6, 1.35, .645], [-.6, 2.36, .645], [-1, 2.36, .645]], shade(F, -.3)); flaeche(k, c, [[-1, 1.34, .65], [-.6, 1.34, .65], [-.6, 1.34, .36], [-1, 1.34, .34]], shade(F, -.38)); } // gebaute blaue Decke am Fussteil verdecken
      flaeche(k, c, [...ruecken, ...hinten.reverse()], shade(F, -.1));
      const umriss = [...ruecken, ...saumW, ...unten.slice().reverse(), ...kragenW]; flaeche(k, c, umriss, F);
      c.save(); { const p = umriss.map(q => k.p3(...q)); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.clip(); }
      flaeche(k, c, [...vorn, ...unten.slice().reverse()], shade(F, -.17)); flaeche(k, c, [...reihe(12, u => [X(u), yr, zr(u) + (leer ? 0 : .02)]), ...reihe(12, u => [X(1 - u), 1.62, zr(1 - u) - (leer ? 0 : .06)])], shade(F, .13));
      for (const u of [.36, .68]) { const w = [[X(u), yr, zr(u)], [X(u) - .035, 1.55, zr(u) - .1], [X(u) - .01, 1.34, .66], [X(u) + .02, 1.325, .35]].map(q => k.p3(...q)); line(c, smooth(w.map(q => [q.x, q.y])) && w.map(q => [q.x, q.y]), L * .8, shade(F, -.25)); }
      flaeche(k, c, [[K, yr, zr(0) + .03], ...kragenW.slice().reverse(), [K, 1.32, .3], [K + .13, 1.32, .3], [K + .13, 1.34, .66], [K + .08, 1.5, h(.87)], [K + .1, 1.68, h(1.0 + atem)], [K + .13, yr, zr(.17) + .03]], shade(F, .55), L); c.restore();
      flaeche(k, c, umriss, null, L); c.restore(); }, true);
  };

  // ---------- Licht des Lasters: wandert ueber die Wand ----------
  const lichtstreif = (k, t0, d) => k.draw(c => { const u = (k.t - t0) / d; if (u < 0 || u > 1) return; const x = -2.5 + u * 2.6, a = Math.sin(u * Math.PI) * .5; c.save(); c.globalCompositeOperation = 'screen';
    for (const [b, q] of [[.42, .35], [.3, .5], [.16, .6]]) { const p = [[x - b, .72], [Math.min(-.12, x + b), .72], [Math.min(-.12, x + b + .3), 2.75], [x - b + .3, 2.75]].map(([X, z]) => k.p3(X, 2.375, z)); if (x - b > -.12) continue; c.beginPath(); p.forEach((r, i) => i ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y)); c.closePath(); c.filter = 'blur(14px)'; c.fillStyle = `rgba(255,226,160,${a * q})`; c.fill(); } c.filter = 'none'; c.restore(); }, true);

  const schwelle = (k, f = '#94501f') => k.draw(c => { flaeche(k, c, [[.06, 2.42, .001], [.87, 2.42, .001], [.87, 2.6, .001], [.125, 2.6, .001]], f); }, true); // schwarze Fuge der Kulisse an der Tuerschwelle

  // 1 Dunkles Zimmer, Lichtstreifen
  Z(1, 'zimmer_m5_tuer', k => {
    k.sfx('engine', .1, .5); schwelle(k); lichtstreif(k, .4, 2.8); schlafbild(k); H.uhr(k, '5:30', .15, 'rechts');
  }, { mood: 'ruhig', weg: [.35, 1, 'lin'], amb: SCHLAF.amb });

  // 2 DU in der Tuer, Hand an der Klinke
  const KLINKE = { L: [.18, .93, 'relax'], R: [.74, -.12, 'grip', 0, 'front', undefined, .3] };
  Z([1, 'Du'], 'zimmer_m5_tuer', k => {
    k.cam([[0, 1000, 500, 1.16], [2, 1000, 500, 1.2]]); schwelle(k); schlafbild(k);
    A(k, 'du13p', [.3, 1.95], -125, { tiefe: -.5, arms: KLINKE, look: [-.6, .35], emo: 'neutral', talk: kf([[.9, 0], [1.1, .4], [1.5, .4], [1.7, 0]], k.t) });
  }, { weg: .5, amb: SCHLAF.amb });

  // 3 + 4 Schlafbild
  Z([1, 'schläft'], 'zimmer_m5_bett', k => { k.cam(SCHLAF.weit); schlafbild(k); }, { weg: .5, amb: SCHLAF.amb });
  Z([1, 'Faust'], 'zimmer_m5_bett', k => { k.cam(SCHLAF.nah); schlafbild(k); }, { weg: .5, amb: SCHLAF.amb });

  // 5 DU geht rueckwaerts, Tuer zu. Fahrt e6a_zimmer_m5_offen: gleiche Kulisse, gleiches Licht, Tuerblatt fuer die Kamera unsichtbar (E6A_OHNETUER=1); das Blatt wird gezeichnet.
  const ANGEL = [.915, 2.37], BLATT = .91;
  const blattpkt = (a, u, z, d = 0) => { const w = a * Math.PI / 180; return [ANGEL[0] - Math.cos(w) * u + Math.sin(w) * d, ANGEL[1] - Math.sin(w) * u - Math.cos(w) * d, z]; }; // u Meter von der Angel, d nach vorn aus dem Blatt
  const tuerblatt = (k, a) => k.draw(c => { const zu = clamp((74 - a) / 70);
    if (zu > 0) { const p = k.p3(.35, 1.3, 0), g = c.createRadialGradient(p.x, p.y, 40, p.x, p.y, 1000); c.save(); c.globalCompositeOperation = 'multiply'; g.addColorStop(0, `rgba(58,58,98,${.86 * zu})`); g.addColorStop(.45, `rgba(92,92,132,${.6 * zu})`); g.addColorStop(1, `rgba(150,150,180,0)`); c.fillStyle = g; c.beginPath(); c.rect(-100, -100, 2200, 1400); [[.01, 2.4, .01], [.91, 2.4, .01], [.91, 2.4, 2.07], [.01, 2.4, 2.07]].forEach((q, i) => { const r = k.p3(...q); i ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y); }); c.closePath(); c.fill('evenodd'); c.restore(); } // Lichtkeil auf dem Boden geht mit, der Flur bleibt hell
    const vorn = a < 60, d = vorn ? .045 : 0, h0 = k.p3(...blattpkt(a, 0, 1, d)), h1 = k.p3(...blattpkt(a, BLATT, 1, d)), g = c.createLinearGradient(h0.x, 0, h1.x + (Math.abs(h1.x - h0.x) < 4 ? 4 : 0), 0);
    if (vorn) { g.addColorStop(0, '#77738f'); g.addColorStop(1, '#8f8ba6'); } else { g.addColorStop(0, '#ffe06a'); g.addColorStop(.35, '#ffd27a'); g.addColorStop(1, '#eaa866'); }
    const weg = w => { c.beginPath(); w.forEach((q, i) => { const p = k.p3(...q); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); }, B = (u0, u1, z0, z1, f) => { weg([blattpkt(a, u0, z0, d), blattpkt(a, u1, z0, d), blattpkt(a, u1, z1, d), blattpkt(a, u0, z1, d)]); c.fillStyle = f; c.fill(); }, knauf = q => { const p = k.p3(...blattpkt(a, .83, 1.0, q)), r = .035 * p.ppm, G = c.createRadialGradient(p.x - r * .3, p.y - r * .35, 1, p.x, p.y, r); G.addColorStop(0, '#ffd98a'); G.addColorStop(.5, '#c58a34'); G.addColorStop(1, '#6f4a22'); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = G; c.fill(); };
    if (!vorn) knauf(.1); B(0, BLATT, .01, 2.07, g);
    if (!vorn) { const o = k.p3(...blattpkt(a, .5, 2.0)).y, u = k.p3(...blattpkt(a, .5, .1)).y, v = c.createLinearGradient(0, o, 0, u); v.addColorStop(0, 'rgba(255,240,120,.22)'); v.addColorStop(.5, 'rgba(255,190,90,0)'); v.addColorStop(1, 'rgba(240,130,60,.28)'); B(0, BLATT, .01, 2.07, v); }
    for (const [z0, z1] of [[.18, .9], [1.05, 1.87]]) { B(.14, .77, z0, z1, vorn ? 'rgba(60,54,88,.42)' : 'rgba(170,100,40,.42)'); B(.15, .755, z0 + .012, z1 - .014, g); }
    weg([blattpkt(a, BLATT, .01), blattpkt(a, BLATT, .01, .045), blattpkt(a, BLATT, 2.07, .045), blattpkt(a, BLATT, 2.07)]); c.fillStyle = vorn ? '#e8a868' : '#b3a0a6'; c.fill(); knauf(vorn ? .1 : -.06); }, true);
  const kulissenflecken = k => k.draw(c => { const g = c.createLinearGradient(0, 165, 0, 838); g.addColorStop(0, '#8d7580'); g.addColorStop(.5, '#7c6d7c'); g.addColorStop(1, '#6d6472'); c.fillStyle = g; c.fillRect(964, 163, 26, 676); c.fillStyle = '#ffc961'; c.fillRect(947, 600, 17, 40); }, true); // Tuerrahmen, wo in e6a_zimmer_m5_offen das unsichtbare Blatt anliegt (Kulissenpixel, Kamera steht)
  Z(2, 'zimmer_m5_tuer', k => {
    k.cam([[0, 1000, 500, 1.2], [2.3, 990, 505, 1.17]]); const a = kf([[.7, 74], [1.95, 3.5, 'io']], k.t);
    schwelle(k); kulissenflecken(k); schlafbild(k);
    if (k.t < 1.75) A(k, 'du13p', [[.2, .3, 2.05], [1.2, .57, 2.9], [1.36, .57, 2.9], [1.7, .72, 2.95]], -125, { look: [-.5, .3], emo: 'smile', legs: [[0, 'stand'], [.2, 'walk'], [1.25, 'stand']], noblink: true });
    tuerblatt(k, a);
    k.sfx('creak', .75, .3); k.sfx('click', 1.95, .15);
  }, { weg: .5, amb: SCHLAF.amb, fahrt: 'e6a_zimmer_m5_offen' });

  // 6 Matti am Fenster
  const fenster = (k, o = {}) => A(k, 'matti', [1.62, 1.72], 90, { arms: { L: [.34, .3, 'relax', 0, 'back', undefined, .6], R: [.34, .3, 'relax', 0, 'back', undefined, .6] }, ...o });
  Z(3, 'zimmer_m6_fen', k => { fenster(k, { hoch: 0, dy: kf([[.2, 0], [.8, -14]], k.t) }); H.uhr(k, '6:00', .1, 'rechts'); }, { mood: 'gemuetlich' });
  // 7 nur der Kopf
  Z(4, 'zimmer_m6_fen', k => { k.cam([860, 560, 1.18]); fenster(k, { dy: -14, kopf: [[0, 10], [.35, 82]], look: [-.4, 0], emo: 'neutral', noblink: true }); });

  // 8 DU mit Zahnbuerste
  Z(5, 'zimmer_m6_tuer', k => {
    k.cam([960, 500, 1.15]); schwelle(k, '#b0602c'); schlafbild(k, 1);
    const a = A(k, 'du13p', [.3, 1.7], -86, { emo: 'smile', look: [.5, 0], arms: { L: [.18, .93, 'relax'], R: [.2, -.12, 'grip', 0, 'front', undefined, .62] }, hold: { R: { p: 'e6_zahnbuerste', schaum: 1, s: 1.7, rot: -28 } }, noblink: true });
    k.draw(c => { for (const [x, y, q] of [[.55, .62, .08], [.62, .7, .06], [.5, .72, .06]]) shape(c, ell(a.head[0] + x * a.r, a.head[1] + y * a.r, q * a.r), '#ffffff', { lw: 2.5, sh: false }); }, true); // Schaum am Mundwinkel
  }, { weg: [0, .4, 'lin'] });

  // 9 Strasse
  Z(6, 'zimmer_m6_fen', k => {     k.cam([[0, 1080, 560, 1.16], [2.6, 1080, 560, 1.2]]); // Stand, Rechteck und Ausschnitt wie im Rueckblick von Kap. 21
    k.draw(c => { const m = k.p3(4.05, 10.3, -1.2), b = .06 * m.ppm; c.save(); c.beginPath(); c.rect(0, 0, m.x - b, 1080); c.rect(m.x + b, 0, 1920, 1080); c.clip(); // Laternenmast bleibt frei
      c.filter = 'blur(3px)'; c.beginPath(); poly([[1040, 638], [1194, 634], [1206, 688], [1032, 692]])(c); c.fillStyle = 'rgba(214,220,232,.4)'; c.fill(); c.filter = 'blur(1.5px)'; c.beginPath(); c.ellipse(1086, 668, 20, 6, 0, 0, 7); c.ellipse(1110, 673, 7, 3, 0, 0, 7); c.fillStyle = 'rgba(28,28,52,.75)'; c.fill(); c.filter = 'none'; c.restore(); }, true);
    A(k, 'matti', [1.1, 1.95], 84, { tiefe: -.6, dy: -14, kopf: [[0, -6], [2.6, 10]], noblink: true }); });

  // ---------- Fruehstueck ----------
  P.reg('e6a_halb_box', c => { c.translate(0, 105); P.draw(c, 'e6_cornflakes', {}, 0); }); // Ursprung im Griff
  P.reg('e6a_halb_flocke', c => shape(c, rr(-17, -11, 34, 22, 7), '#8a4f2c', { lw: 6, sh: false }));
  const TZ = .745, SCH = [1.62, .7], DUK = [2.62, 1.4];
  const matti = (k, o = {}) => H.sitzt(k, 'matti', 'stuhll', -20, { emo: 'neutral', noblink: true, ...o });
  const GIESS = [.72, -.36, 'grip', 0, 'front', undefined, .4], AB = [.18, .93, 'relax'], VOR = [.62, .02, 'grip', 0, 'front', undefined, .5];
  const strahl = (k, a, t0, t1) => { if (!k.on(t0, t1 + .3)) return; const q = 113 * a.s, m = [a.handL[0] - q * .92, a.handL[1] + q * .42], z = k.p3(...SCH, TZ + .1); k.draw(c => { for (let i = 0; i < 26; i++) { const g = t0 + i * .055, u = (k.t - g) / .26; if (g > t1 || u < 0 || u > 1) continue; c.save(); c.translate(mix(m[0], z.x + (rnd(i) - .5) * 26, u), mix(m[1], z.y, u * u * .7 + u * .3)); c.rotate(i * 1.7 + u * 3); const e = a.ppm / 400; c.scale(e, e); shape(c, rr(-14, -9, 28, 18, 6), i % 3 ? '#8a4f2c' : '#6b3b22', { lw: 5, sh: false }); c.restore(); } }, true); }; // Flocken fallen aus der Oeffnung der Packung
  // 10
  Z([6, 'Dann'], 'kueche_tg_tisch', k => {
    const d = A(k, 'du13p', DUK, -115, { look: [-.6, .6], arms: [[0, { L: VOR, R: AB }], [1.05, { L: VOR, R: AB }], [1.5, { L: GIESS, R: AB }]], hold: { L: { p: 'e6a_halb_box', s: .78, rot: [[1.3, 0], [1.7, -115]] } } });
    matti(k, { look: [.6, .5] });
    k.prop('e6_schale', { welt: [[0, 2.05, .9, TZ], [.7, ...SCH, TZ, 'out']], leer: k.t < 1.95 });
    strahl(k, d, 1.7, 3.1); k.sfx('swish', 0, .2); k.sfx('munch', 1.6, .3);
  });
  // 11
  Z(7, 'kueche_tg_tischg', k => {
    A(k, 'mamah', [2.1, 2.05], -110, { look: [-.7, .5], emo: 'deadpan', noblink: true, arms: { L: AB, R: [.1, .42, 'grip', 0, 'front', undefined, .6] }, hold: { R: { p: 'e6_mamatasse', s: .9 } } });
    A(k, 'du13p', [1.55, 1.5], -75, { look: [.6, .1], arms: { L: AB, R: [.55, .15, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'e6a_halb_box', s: .8, y: -30 } } });
    matti(k, { look: [.5, .1] }); k.prop('e6_schale', { welt: [...SCH, TZ] }); k.sfx('sip', .05, .3);
  });
  // 12
  Z(8, 'kueche_tg_tisch', k => {
    k.cam([980, 530, 1.18]);
    const d = A(k, 'du13p', DUK, -115, { look: k.t < 1 ? [-.6, .5] : [-.25, 0], emo: 'deadpan', noblink: true, arms: { L: GIESS, R: AB }, hold: { L: { p: 'e6a_halb_box', s: .78, rot: [[.9, -115], [1.2, -60]] } } });
    matti(k, { arms: [[0, 'lap'], [.4, { L: [.02, -.86, 'grip', 0, 'front', undefined, .8], R: AB }], [1.12, 'lap']], hold: [[0, {}], [.5, { L: { p: 'e6a_halb_flocke', x: 10, y: -14, under: false } }], [1.08, {}]], talk: kf([[.95, 0], [1.03, .5], [1.1, 0], [1.17, .28], [1.24, 0], [1.31, .28], [1.38, 0]], k.t), look: [.5, .2] }); k.prop('e6_schale', { welt: [...SCH, TZ] }); strahl(k, d, -.3, .85); k.sfx('munch', 1.0, .4);
  }, { weg: .5 });
};
