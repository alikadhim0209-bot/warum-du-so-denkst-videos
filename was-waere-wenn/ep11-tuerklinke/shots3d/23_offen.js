// 23 offen: drei Wochen spaeter, Montag 7 Uhr. Finale. DU: Pullover, Jacke mit drei Streifen, Broetchentuete in der eigenen linken Hand (R), klopft mit rechts (L). Letztes Bild: DUs Gesicht im Lichtspalt.
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, rnd, clamp } = T;
  const W = 'e11_wagen_m', F = (n, o) => ({ fahrt: 'e11_wagen_m_' + n, ...o }), TUETE = { R: { p: 'broetchentuete', offen: .4 } }, ARM = [.26, .42, 'grip', 0, 'front'];
  const du = (k, w, o = {}) => H.du(k, 23, w, { hold: TUETE, arms: { L: [.12, .9, 'relax'], R: ARM }, ...o });
  // Bauwagentuer: geht nach aussen auf, steht einen Spalt offen, der Keil klemmt darunter, warmes Licht faellt heraus
  const wagen = (k, o = {}) => k.tuer({ welt: [0, .02, .55], blick: -90, freistehend: false, farbe: 'bauwagen', klinke: 1, klinke2: 1, auf: .075, keil: true, spalt: .8, seed: 9, hinter: { fahrt: 'e11_nils_a_ueberdu', bei: .5, hell: 1.15 }, schein: '#ffd27a', scheinKraft: 1.4, ...o });
  const klo = (k, o = {}) => k.tuer({ welt: [-4.2, .02, .14], blick: -90, freistehend: false, breite: .62, hoehe: 1.94, farbe: 'blau', klinke: 1, klinke2: 1, seed: 3, ...o });
  const rauch = k => k.draw(c => { const t = k.wt; for (let i = 0; i < 16; i++) { const u = ((i / 16 + t * .09) % 1), p = k.p3(3.2 - 1.6 * u * u - .35 * u, 1.5, 4.08 + 1.9 * u + Math.sin(i * 2 + t) * .04); if (p.z < 1) continue; const r = p.ppm * (.06 + .3 * u); c.globalAlpha = .34 * Math.sin(Math.PI * Math.min(1, u * 1.15 + .04)); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = '#f3ece6'; c.fill(); } });
  // Bodennebel in zwei Schichten, zieht langsam nach -x
  const nebel = (k, y, z, a = .3) => k.draw(c => { const t = k.wt; for (let i = 0; i < 12; i++) { const x = ((i * 1.7 - t * .16 + 40) % 20.4) - 11, p = k.p3(x, y + Math.sin(i * 3) * .4, z + .08 * Math.sin(i * 1.7)); if (p.z < 1) continue; const b = p.ppm * (1.3 + .5 * rnd(i)), h = p.ppm * .26, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,244,226,${a})`); g.addColorStop(1, 'rgba(255,240,220,0)'); c.save(); c.translate(p.x, p.y); c.scale(b, h); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); } });
  const dampf = (k, f) => k.draw(c => { const s = f.ppm / 400, h = f.handR, t = k.wt; for (let i = 0; i < 5; i++) { const u = (t * .5 + i / 5) % 1; c.globalAlpha = .4 * Math.sin(Math.PI * u); c.beginPath(); c.arc(h[0] + Math.sin(t * 2 + i * 2) * 9 * s - u * 26 * s, h[1] - (70 + 110 * u) * s, (9 + 20 * u) * s, 0, 7); c.fillStyle = '#fffaf0'; c.fill(); } });
  const lichtstreif = (k, f, u, breit = .5) => k.draw(c => { const r = f.r * 1.02, x = f.head[0] + r * u, b = r * breit; c.beginPath(); c.ellipse(f.head[0], f.head[1], r * .97, r * .98, 0, 0, 7); c.clip(); const g = c.createLinearGradient(x - b, 0, x + b, 0); g.addColorStop(0, 'rgba(255,206,112,0)'); g.addColorStop(.3, 'rgba(255,214,130,.85)'); g.addColorStop(.75, 'rgba(255,214,130,.8)'); g.addColorStop(1, 'rgba(255,206,112,0)'); c.fillStyle = g; c.globalCompositeOperation = 'soft-light'; c.fillRect(x - b, f.head[1] - r * 1.3, b * 2, r * 2.6); c.globalAlpha = .42; c.globalCompositeOperation = 'screen'; c.fillRect(x - b, f.head[1] - r * 1.3, b * 2, r * 2.6); });

  // 1  Postkarte unter dem Magneten am Kuehlschrank, DU daneben im Profil, liest, dreht den Kopf schief, tippt mit dem Finger auf das eine Wort · papier, tippen, Uhr
  S(1, 'e11_kueche_t', { fahrt: 'e11_kueche_t_suchen', lead: .24 }, k => {
    const d = k.w('Da') - .1, o = k.w('Ort') - .05; k.weg([.0, .1, 'lin']); k.hand(3); k.mood('m_warm'); k.sfx('raum', 0, .4, { was: 'r_wohnung' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('papier', .3, .7); k.sfx('tippen', o + .12, .6);
    k.prop('d_karte', { at: [1230, 470 + 14 * Math.exp(-5 * k.t), 400], s: 1.62, rot: [[0, -7], [.5, -3], [k.d, -4]], schatten: 0, shadow: 0 });
    const f = H.du(k, 23, { at: [430, 1560, 660] }, { dreh: [[0, 62], [k.d, 70]], arms: [[0, 'down'], [o - .4, { L: [.9, .05, 'point', 0, 'front'], R: [.12, .9, 'relax'] }]], greif: { L: { px: [1060, 640], k: [[o - .4, 0], [o + .12, 1], [o + .3, .97], [o + .5, 1]] } }, emo: [[0, 'curious'], [d, 'think'], [o + .3, 'smile']], tilt: [[d, 0], [d + .6, 7], [o, 0]], look: [.4, 0] });
  });
  // 2  Flur, sieben Uhr frueh: die Tuer hinten links. DU klopft zweimal kurz, obwohl keiner da ist, steckt an, nickt der Tuer zu
  S(2, 'e11_flur_t', { fahrt: 'e11_flur_t_klopf' }, k => {
    const n = k.w('Du') - .1, z = k.p3(-.03, .05, 1.12); k.weg([.0, .7, 'lin']); k.hand(3); k.sfx('raum', 0, .35, { was: 'r_uhr' }); k.sfx('klopfen', .75, .8, { dauer: .4 }); k.sfx('klopfen', 1.05, .7, { dauer: .4 }); k.sfx('klinke_einstecken', n + .35, .8);
    const t = k.tuer({ welt: [-.05, 0, 0], blick: 0, freistehend: false, raum: true, farbe: '#7a8f5f', schild: 'ANKLOPFEN', oeffnet: 'innen', seed: 4, klinke: k.t > n + .35 ? 1 : 0, klinke2: 0, auf: [[n + .75, 0], [n + 1.4, .7]], hinter: { fahrt: 'e11_wagen_m_gegen', bei: .5 }, schein: '#ffe6b8' }), g = t.griff(k);
    t.figur('du', { welt: [.62, -.12, 0], blick: 172, ruhig: true, sp: { aermel: 3 }, hold: k.t < n + .35 && k.t > n - .1 ? { L: 'klinke', ...TUETE } : TUETE, arms: [[0, { L: [.12, .9, 'relax'], R: ARM }], [.1, 'd_klopfL'], [1.35, { L: [.4, .4, 'grip', 0, 'front'], R: ARM }]], klopfen: { L: [.75, 1.05] }, greif: { L: k.t < 1.35 ? { px: [z.x, z.y], k: [[.1, 0], [.5, 1], [1.15, 1], [1.35, 0]] } : { px: [g.x, g.y], k: [[1.35, 0], [n + .3, 1]] } }, emo: [[0, 'neutral'], [1.2, 'smile']], tilt: [[1.1, 0], [1.4, 5], [1.8, 0]] }); t.davor();
  });
  // 3  Bauwiese im Nebel: die blaue Tuer geht auf, DU kommt heraus, Duft voran, die Tuete dampft. Atem in der kalten Luft. Zieht die Klinke ab, Tasche
  S([2, 'und'], W, F('klo'), k => {
    k.weg([.0, .8, 'lin']); k.hand(3.5); k.sfx('raum', 0, .4, { was: 'r_garten' }); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('schritte_gras', .7, .6, { dauer: 1.3 }); nebel(k, 3, .4, .34); const t = klo(k, { lauf: T.oeffnen(.05, .55, { von: 0, bis: .82 }), hinter: 'e11_flur_t_kreis' });
    const f = t.figur('du', { welt: [[0, -4.2, .7, .14], [.45, -4.2, .5, .14], [1.0, -4.2, -.25, .1, 'lin'], [1.65, -4.1, -1.0, -.03, 'lin']], blick: [[0, -90], [1.5, -90], [2, -52]], ruhig: true, sp: { aermel: 3 }, hold: TUETE, legs: [[0, 'stand'], [.45, 'walk'], [1.65, 'stand']], arms: { L: [.12, .9, 'relax'], R: ARM }, emo: [[0, 'neutral'], [1.2, 'smile']], look: [[1.2, 0, 0], [1.7, .6, -.1]], kopf: [[1.4, 0], [1.9, 30]] }); t.davor(); if (k.t > 1.1) { dampf(k, f); H.atem(k, f, { t0: 1.2, takt: 2.4 }); } nebel(k, -1.9, .12, .26);
  });
  // 4  Schwenk mit DU hinueber: Bauwagen, warmes Fenster, Rauch, Tuer. Schritte im nassen Gras
  S(3, W, F('schwenk'), k => {
    k.weg([.1, .95, 'io']); k.hand(3.5); k.sfx('schritte_gras', 0, .7, { dauer: 1.9 }); rauch(k); nebel(k, 3.4, .4, .32); klo(k, { auf: .5 }); wagen(k);
    const f = du(k, [[0, -3.7, -1.3, -.02], [2.0, -1.55, -1.45, -.02, 'lin']], { blick: 0, legs: 'walk', arms: { L: [.2, .8, 'relax'], R: ARM }, emo: 'smile', look: [.1, -.1], kopf: 12 }); dampf(k, f); H.atem(k, f, { t0: .2, takt: 1.6 }); nebel(k, -2.3, .1, .28);
  });
  // 5  Tief an der Schwelle: der fuenfte Keil unter der Tuer, Dreieck nach vorn, daneben der Lichtstreifen mit Staub
  S([3, 'Unter'], W, F('keil'), k => {
    const s = k.w('Spalt'); k.weg([.0, 1, 'sanft']); k.hand(2); k.mood('m_warm'); wagen(k); k.prop('holzkeil', { welt: [.24, -.09, .55], s: 1.3, rot: 0 }); H.staub(k, [-.55, -.1], [-.5, .0], [.6, 1.6], 26, { farbe: '#ffe2a0', r: .005, wind: -.05 }); nebel(k, -1.3, .02, .16);
  });
  // 6  DU geht die zwei Stufen hoch, langsam. Oben bleibt der Fuss stehen. Die Hand geht zur Klinke, haelt an, wird zur Faust
  S(4, W, F('kreis'), k => {
    const d = k.w('diesmal'), r = k.w('nicht'); k.weg([.1, .72, 'lin']); k.hand(3); k.sfx('schritte_holz', 1.0, .7, { dauer: 1.0 }); rauch(k); nebel(k, 3.4, .4, .3); wagen(k);
    const f = du(k, [[0, -.12, -1.75, -.02], [.7, -.1, -1.0, -.02, 'lin'], [1.05, -.1, -.6, .185, 'lin'], [9, -.1, -.6, .185]], { blick: 86, legs: [[0, 'walk'], [1.1, 'stand']], arms: [[0, { L: [.12, .9, 'relax'], R: ARM }], [1.25, { L: [.42, .42, 'open', 0, 'front'], R: ARM }], [r, { L: [.3, .3, 'fist', 0, 'front'], R: ARM }]], emo: [[0, 'smile'], [1.2, 'neutral'], [d + .6, 'think']], look: [0, -.05] }); dampf(k, f); nebel(k, -2.3, .06, .24);
  });
  // 7  Nah an der Tuer: DU klopft, drei Schlaege wie in 19 und 22. Dann wartet DU. Kamera ganz langsam heran, der Lichtspalt liegt auf dem Gesicht. "Ist offen." Laecheln. Ende auf dem Gesicht
  S([4, 'rein'], W, F('d_licht', { off: .36 }), k => {
    const e = k.le(4), K = [e + .42, e + .74, e + 1.06], o = k.l(5), oe = k.le(5); k.weg([[0, 0], [o, .55, 'lin'], [k.d, 1, 'lin']]); k.hand(1.6, .7); k.mood('keine'); k.sfx('raum', 0, .3, { was: 'r_garten' }); K.forEach(t => k.sfx('klopfen', t, .85, { dauer: .4 })); k.sfx('stimme', o - .05, 1, { dauer: 1, was: 'tuer' }); wagen(k);
    const z = k.p3(.04, -.03, 1.5), f = du(k, [-.14, -.58, .185], { blick: 36, kopf: -8, arms: [[0, 'd_klopfL'], [K[2] + .3, { L: [.16, .55, 'relax', 0, 'front'], R: ARM }]], greif: { L: { px: [z.x, z.y], k: [[0, .3], [.35, 1], [K[2] + .25, 1], [K[2] + .7, 0]] } }, klopfen: { L: K }, abstand: 2, emo: [[0, 'neutral'], [K[2] + .4, 'worried'], [oe - .15, 'touched'], [oe + .3, 'smile']], look: [[0, .2, 0], [K[2] + .3, .3, .1], [K[2] + 1.0, .1, .3], [o + .1, .35, -.1]], squash: [[o, 0], [o + .2, -.02], [o + .6, 0]], pitch: [[K[2] + .5, 0], [K[2] + 1, .08], [o + .1, 0]] });
    lichtstreif(k, f, .34, .42); H.atem(k, f, { t0: K[2] + .5, takt: 2.4 }); H.staub(k, [-.6, .3], [-.8, -.1], [1.0, 2.0], 26, { farbe: '#ffe2a0', r: .004, wind: -.04 });
  });
};
