// Kapitel 19 - leise (Samstag, halb fuenf frueh). Die Maschine steht zum ersten Mal still. Alles klein, alles ruhig.
// Welt wie sets/fahrten/e7_druckerei.py: Blei hinter der Theke [-.5, 1.25, .3], DU davor [-.9, -.35], Maschinenhebel [.64, 1.74], Jules Hocker [2.35, .75].
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 19), { Z, A } = H, { P, shape, line, rr, ell, poly, INK } = T;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben'];

  // ---------- Requisiten ----------
  // Hebelkasten vor dem gebauten Hebel (deckt ihn ab): u 0 = oben, laeuft; 1 = unten, steht. Lampe gruen/rot. Ursprung Mitte, 104 x 220
  P.reg('e7c_leise_hebel', (c, o) => { const u = o.um || 0; shape(c, rr(-56, -112, 112, 224, 14), '#4d5a78', { lw: 7, shW: 18 }); shape(c, rr(-13, -72, 26, 150, 13), '#1f2238', { lw: 5, sh: false });
    const an = u < .8; shape(c, ell(-34, -88, 11), an ? '#7be07a' : '#3c5a48', { lw: 4, sh: false }); shape(c, ell(34, -88, 11), an ? '#6a3030' : '#ff5a44', { lw: 4, sh: false });
    const y = mix(-56, 62, u); line(c, [[0, 3], [0, y]], 25); line(c, [[0, 3], [0, y]], 13, '#dfe4ee'); shape(c, ell(0, y, 27), '#e2392c', { lw: 7, shW: 12 }); });
  // DUs linke Hand, flach, kommt von links unten (e7_hand kennt kein Spiegeln)
  P.reg('e7c_leise_linke', (c, o, t) => { c.scale(-1, 1); P.draw(c, 'e7_hand', { wer: 'du', art: 'flach', rot: 15 }, t); });
  // Tasse mit Bleis Fingern am Henkel (Ursprung = Hand)
  P.reg('e7c_leise_tasse', (c, o, t) => { c.save(); c.translate(-38, 27); P.draw(c, 'e7_tasse', { dampf: 1 }, t); c.restore(); for (let i = 0; i < 3; i++) { const y = -13 + i * 12; shape(c, rr(-20, y, 40, 13, 6.5), '#efb894', { lw: 4.5, sh: false }); shape(c, rr(-20, y, 14, 13, 6.5), '#3a3546', { lw: 4.5, sh: false }); } });
  // Blatt flach auf eine waagrechte Flaeche legen (Mitte welt, breit m, dreh Grad)
  const flach = (k, n, [x, y, z], br, dreh, o) => { const w = dreh * Math.PI / 180, p = (a, b) => k.p3(x + a * Math.cos(w) - b * Math.sin(w), y + a * Math.sin(w) + b * Math.cos(w), z), m = br / 140, L = p(-br / 2, 0), R = p(br / 2, 0), V = p(0, -100 * m), O = p(0, 100 * m), M = p(0, 0); k.draw((c, t) => { c.save(); c.transform((R.x - L.x) / 140, (R.y - L.y) / 140, (V.x - O.x) / 200, (V.y - O.y) / 200, M.x, M.y); P.draw(c, n, o, t); c.restore(); }); };

  // Ein fallendes Blatt, schraeg von oben, wie das oberste im e7_stapel
  P.reg('e7c_leise_blatt', c => { shape(c, poly([[-68, 0], [70, 0], [58, -34], [-54, -34]]), '#fff8e6', { lw: 6, shW: 9 }); line(c, [[-40, -27], [44, -27]], 6, '#2a2140'); for (let i = 0; i < 2; i++) line(c, [[-46, -19 + i * 6], [50, -19 + i * 6]], 2.4, 'rgba(70,60,110,.4)'); });
  // Kiste neben dem Hocker fuer die fertigen Zeitungen, Ursprung Boden, 52 cm hoch
  P.reg('e7c_leise_kiste', c => { for (let i = 0; i < 3; i++) shape(c, rr(-92, -66 - i * 66, 184, 60, 5), i % 2 ? '#c58a4e' : '#b97d42', { lw: 6, shW: 12 }); for (const x of [-80, 80]) shape(c, rr(x - 13, -204, 26, 204, 4), '#a06a35', { lw: 6, shW: 6 }); });
  // Laufende Druckwalze: bedruckte Bahn auf der gebauten Walze (Achse [1.9, 2.22, 1.2], Radius .5), weg = gelaufener Bogen in Umdrehungen. Jeder Streifen wird mit k.p3 gerechnet, sitzt also immer genau
  P.reg('e7c_leise_walze', (c, o) => { const { k, p0, weg } = o, q = (x, a) => { const p = k.p3(x, 2.2 - .515 * Math.cos(a), 1.2 + .515 * Math.sin(a)); return [(p.x - p0.x) / p0.ppm * 400, (p.y - p0.y) / p0.ppm * 400]; };
    const feld = (x0, x1, u0, u1, f) => { const n = Math.ceil((u1 - u0) / .06), v = i => mix(u0, u1, i / n); for (let i = 0; i < n; i++) { const a = cl(v(i), -.75, 1.0), b = cl(v(i + 1), -.75, 1.0); if (b - a < .002) continue; c.beginPath(); [q(x0, a), q(x1, a), q(x1, b), q(x0, b)].forEach((r, j) => j ? c.lineTo(r[0], r[1]) : c.moveTo(r[0], r[1])); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = f; c.lineWidth = 1.2; c.stroke(); } };
    feld(.93, 2.87, -.75, 1.0, '#f5ecd6'); const per = 1.15; for (let j = -3; j < 5; j++) { const b = j * per - (weg * per) % per; for (const X of [.98, 1.94]) { feld(X, X + .88, b + .92, b + 1.0, '#2a2140'); for (let i = 0; i < 5; i++) { feld(X, X + .4, b + .8 - i * .09, b + .825 - i * .09, '#a9a2b4'); feld(X + .48, X + .88, b + .8 - i * .09, b + .825 - i * .09, '#a9a2b4'); } feld(X, X + .88, b + .1, b + .3, '#ffd84a'); } } });
  const walze = (k, weg) => { const w = [1.9, 1.7, 0]; k.prop('e7c_leise_walze', { welt: w, k, p0: k.p3(...w), weg, schatten: 0, tiefe: -.35 }); };

  // ---------- Wiederkehrendes ----------
  const UHRV = [.82, -2.88, 1.35];
  const ENDE = 1.1;   // Stand der Bahn, wenn die Walze steht (Shot 3), danach immer derselbe
  const raum = (k, { um = 1, blatt = 0, stapel = 40, bahn = um === 1 ? ENDE : null } = {}) => { if (bahn !== null) walze(k, bahn); H.uhr(k, [.32, 2.84, 2.42], 4, 30, .225, { art: 'wand', tiefe: -.25 }); k.prop('e7_kalender', { welt: [.32, 2.84, 1.95], s: 1.55, tag: 'Fr', naechster: 'Sa', blatt, schatten: 0 }); k.prop('e7c_leise_hebel', { welt: [.64, 1.66, 0], hoch: 1.2, um, schatten: 0, tiefe: -.3 }); if (stapel) k.prop('e7_stapel', { welt: [1.42, 1.44, 0], hoch: .8, n: stapel, s: .85, schatten: 0, tiefe: -.2 }); };
  const vorn = k => H.uhr(k, UHRV, 4, 30, .19, { art: 'wand', tiefe: -.4 });   // zweite gebaute Uhr neben der Tuer
  const AUF = { L: [.12, .72, 'relax', 0, 'front', undefined, .6], R: [.12, .72, 'relax', 0, 'front', undefined, .6] };   // Haende ruhen auf der Theke
  const blei = (k, o = {}) => { const { welt = [-.5, 1.25, .3], blick = -100, ...r } = o; return A(k, 'blei', welt, blick, { arms: AUF, ...r }); };
  const du = (k, o = {}) => { const { welt = [-.9, -.35, 0], blick = 90, ...r } = o; return H.du(k, welt, blick, { n: 'du14n', extra: { tasche: 1 }, ...r }); };
  const nah = (k, o = {}) => du(k, { welt: [-.75, -.4, 0], blick: 100, ...o });
  // DU auf Jules Hocker, Blatt auf den Knien. hand 'L' (Bild links, Schreibhand) | 'R'; wechsel = Zeit, zu der der Stift hinueberwandert; schreibt(t) 0..1; schuettelt(t) 0..1
  const SITZT = (k, o = {}) => { const { schreibt = 1, weh = 0, wx = 0, ...r } = o, t = k.t, z = schreibt * Math.sin(t * 17) * .035, y = schreibt * Math.sin(t * 11) * .02, s = weh * Math.sin(t * 26);
    const schreib = d => [-.16 + z * d, .64 + y, 'grip', 0, 'front', undefined, .62], halt = [.16, .72, 'relax', 0, 'front', undefined, .62], mitte = d => [-.24, .52, 'grip', 0, 'front', undefined, .62], schuett = [.72 + s * .12, .12 + s * .16, 'grip', 0, 'front', undefined, .3];
    const m = (a, b, u) => a.map((v, i) => typeof v === 'number' ? mix(v, b[i], es(u)) : u < .5 ? v : b[i]), u1 = cl(wx * 2), u2 = cl(wx * 2 - 1), drueben = wx > .5;
    const L = weh ? m(schreib(1), schuett, cl(weh * 1.4)) : drueben ? m(mitte(), halt, u2) : m(schreib(1), mitte(), u1), R = drueben ? m(mitte(), schreib(-1), u2) : m(halt, mitte(), u1);
    const stift = seite => H.halt('du14n', 'e7_bleistift', { rot: seite === 'L' ? -50 : -130, x: 0, y: 14, s: 1.25 });
    return H.sitz(k, 'du14n', H.PL.DR.HOCKER, { arms: { L, R }, hold: drueben ? { R: stift('R') } : { L: stift('L') }, look: [-.15, 1], pitch: .5, extra: { tasche: 1 },
      nah: (c, i) => { c.save(); c.translate(i.hip[0], i.hip[1] + 4); c.transform(1.15, 0, 0, -.36, 0, 0); P.draw(c, 'e7_zeitung', { seite: 'h', berichtigt: false }); c.restore(); }, ...r }); };
  // Der Stapel wandert: links ungeschrieben auf der Ablage, rechts davon fertig auf der Kiste
  const fertig = (k, n) => { k.prop('e7c_leise_kiste', { welt: [1.72, .85, 0], s: .9 }); if (n >= 1) k.prop('e7_stapel', { welt: [1.72, .83, 0], hoch: .45, n: Math.floor(n), s: .9, schatten: 0 }); };

  // 1 Halb fuenf. Nur die Lampe, die Maschine laeuft noch
  Z(1, 'DR.tot', k => { k.sfx('engine', 0, .22); k.shake(0, k.d, 1.2); raum(k, { um: 0, stapel: 38 }); walze(k, k.t * .9); blei(k); du(k, { welt: [-1.7, -.2, 0], blick: 62 }); }, { weg: [.5, 1, 'lin'], mood: 'keine' });
  // 2 Die letzte Zeitung faellt auf den Stapel
  Z([1, 'vierzig'], 'DR.hocker', k => { k.sfx('engine', 0, .2); k.shake(0, k.d, 1.2); const u = cl((k.t - .1) / .45); raum(k, { um: 0, stapel: 39 }); walze(k, k.t * .9 + .6); k.sfx('paper', .5, .4);
    if (u < 1) k.prop('e7c_leise_blatt', { welt: [1.42, 1.44, 0], hoch: mix(1.75, 1.12, u * u), s: .85, rot: mix(-14, 0, u), schatten: 0, tiefe: -.4 }); }, { weg: [0, .4, 'lin'], cam: [820, 560, 1.15] });
  // 3 Hebel um: Walze laeuft aus und steht, Lampe rot. Stille
  Z([1, 'macht'], 'DR.zwischen', k => { const a = k.w('aus') - .3, u = es((k.t - a) / .35), b = a + .3, w = t => t < b ? t * .9 : b * .9 + .9 * .22 * (1 - Math.exp(-(t - b) / .22)); k.sfx('engine', 0, .18); k.sfx('click', b, .5); k.shake(0, b, 1.2);
    raum(k, { um: u, bahn: w(k.t) + ENDE - (b + .22) * .9 }); const f = es((k.t - b - .3) / .5), P1 = [.56, mix(-.42, -.06, u), 'grip', 0, 'front', undefined, .2]; blei(k, { welt: [.04, 1.3, .3], blick: -62, arms: { L: AUF.L, R: [mix(P1[0], .12, f), mix(P1[1], .72, f), f > .5 ? 'relax' : 'grip', 0, 'front', undefined, mix(.2, .6, f)] }, look: [.7, .2] }); du(k, { welt: [-1.12, -.35, 0], noblink: true }); }, { weg: .2, cam: [1080, 520, 1.12] });
  // 4 Blei redet leise
  Z(2, 'DR.blei', k => { raum(k); const H0 = [.42, -.98, 'grip', 0, 'front', undefined, .3]; blei(k, { arms: [[0, { L: AUF.L, R: H0 }], [.7, AUF]] }); }, { weg: [0, .8, 'lin'] });
  // 5 DU hoert zu
  Z([2, 'Da', 2], 'DR.ueberblei', k => { vorn(k); du(k, { welt: [-.45, -.35, 0], blick: 100 }); blei(k, { welt: [-1.0, 1.05, .3], blick: -40, kopf: 40, weich: 3 }); }, { weg: [0, .5, 'lin'] });
  // 6 Ohne Vorwurf
  Z([2, 'Hab'], 'DR.blei', k => { raum(k); blei(k, { noblink: true }); }, { weg: .8, cam: [880, 460, 1.16] });
  // 7
  Z(3, 'DR.nah', k => { nah(k, { look: [[0, 0, 0], [.5, .3, .35]] }); }, { weg: .5, mood: 'ruhig' });
  // 8 Dreimal, drei schwarze Finger
  Z(4, 'DR.blei', k => { raum(k); blei(k, { arms: [[0, AUF], [.3, { L: AUF.L, R: [.82, -.36, 'drei', 0, 'front', undefined, .2] }]] }); }, { weg: [.2, .7, 'lin'] });
  // 9
  Z(5, 'DR.nah', k => { nah(k, { blick: 55, kopf: 22, look: [[0, .2, .5], [.35, 0, 0]] }); }, { weg: .5, cam: [900, 470, 1.17] });
  // 10 Rueckseite auf der Theke, Finger auf dem leeren Feld
  Z(6, 'DR.block', k => { flach(k, 'e7_zeitung', [-.62, .57, .958], .4, 3, { seite: 'h', berichtigt: false, fein: 1 }); const z = mix(1.14, 1.2, cl(k.t / 1.7)), q = k.p3(-.6, .385, .958), X = (q.x - 960) * z + 960, Y = (q.y - 580) * z + 540, tipp = a => -34 * Math.sin(cl((k.t - a) / .3) * Math.PI), ein = 1 - Math.pow(1 - cl(k.t / .45), 3);
    H.voll(k, 'e7_hand', { wer: 'blei', x: X + 420 * (1 - ein), y: Y + 470 * (1 - ein) + tipp(.6) + tipp(1.0) }); k.sfx('paper', .1, .3); }, { weg: .5, cam: [[0, 960, 580, 1.14], [1.7, 960, 580, 1.2, 'lin']] });
  // 11 Der Stapel daneben
  Z([6, 'alle'], 'DR.zwischen', k => { raum(k, { stapel: 0 }); blei(k, { arms: { L: AUF.L, R: [.62, .5, 'relax', 0, 'front', undefined, .4] }, look: [.5, .3] }); k.prop('e7_stapel', { welt: [.02, .62, .95], n: 40, s: 1 }); du(k, { welt: [-1.12, -.35, 0], kopf: -25 }); }, { weg: [.6, .8, 'lin'], cam: [1060, 520, 1.15] });
  // 12 Ein Wort raus, eins rein: der Finger zeigt es in der Luft
  H.bild([6, 'Ein'], k => { const a = k.w('raus') - .1, b = k.w('rein') - .1; H.voll(k, 'e7_rueckseite', { leer: 1, y: 470, rot: -2 }); k.sfx('swish', a, .2);
    k.draw((c, t) => { c.save(); c.translate(960, 470); c.rotate(-.035); const feld = (x, f) => { c.beginPath(); rr(x - 220, 10, 440, 150, 20)(c); c.lineWidth = 7; c.setLineDash([26, 18]); c.strokeStyle = f; c.stroke(); c.setLineDash([]); }; const u = cl((t - a) / .35), v = es((t - b) / .3); c.globalAlpha = 1 - .55 * es((t - a - .3) / .3); feld(-270, '#8a8494'); if (u > 0) line(c, [[-470, 92], [mix(-470, -70, u), 78]], 15, '#4a4658'); c.globalAlpha = v; feld(270, '#1f9d8f'); c.restore(); }, true);
    H.voll(k, 'e7_hand', { wer: 'blei', x: [[0, 560], [a, 510], [a + .35, 900, 'lin'], [b, 1080], [b + .3, 1230]], y: [[0, 640], [a, 575], [a + .35, 560, 'lin'], [b, 660], [b + .3, 560]] }); }, { grund: '#a98672' });
  // 13 Eine pro Zeitung. Blick zur Tasche
  Z([6, '=Eine'], 'DR.blei', k => { raum(k); const m = k.w('Und'); blei(k, { arms: [[0, { L: AUF.L, R: [.66, -.05, 'pointup', 0, 'front', undefined, .3] }], [m, AUF]], look: [[0, -.2, 0], [m + .3, -.2, 0], [m + .7, -.55, .7]] }); }, { weg: [1, .3, 'lin'], cam: [930, 510, 1.08] });
  // 14 Hand am Riemen von Jules Tasche
  Z(7, 'DR.nah', k => { nah(k, { blick: 112, arms: { L: [.18, .93, 'relax'], R: [-.1, .3, 'grip', 0, 'front', undefined, .5] }, look: [[0, 0, .6], [.7, 0, 0]] }); }, { weg: .5, cam: [[0, 960, 540, 1], [2.2, 960, 560, 1.07, 'lin']] });
  // 15 Ein Kalenderblatt weiter
  Z(8, 'DR.blei', k => { const a = .72; raum(k, { blatt: es((k.t - a) / .5) }); k.sfx('flap', a + .05, .4); blei(k, { welt: [-.42, 1.45, .3], arms: { L: AUF.L, R: [mix(.34, .93, es((k.t - .22) / .36)), mix(-.1, -.62, es((k.t - .08) / .36)) + .22 * es((k.t - a) / .2), 'point', 0, 'front', undefined, .1] }, blick: -80 }); }, { weg: [.45, .6, 'lin'] });
  // 16 DU versteht
  Z([8, 'Vorher'], 'DR.ueberblei', k => { vorn(k); du(k, { welt: [-.5, -.35, 0], blick: 100, noblink: true, look: [[0, 0, 0], [.9, 0, .5]] }); }, { weg: [.8, .98, 'lin'], cam: [1000, 500, 1.2] });
  // 17 Das sechste Wort, mit dem Finger abgezaehlt
  H.bild(9, k => { const pos = i => [960 + 9.5 * (-59.78 + (i % 4) * 30.52 + 16), -60 + 9.5 * (42.4 + (i > 3 ? 24.4 : 0) + 17)], T0 = i => .2 + i * .21; H.voll(k, 'e7_zeitung', { fein: 1, satz: SATZ, s: 9.5, y: -60, seite: 'v' });
    let x = pos(0)[0], y = pos(0)[1]; for (let i = 0; i < 6; i++) { const u = es((k.t - T0(i) + .1) / .12); x = mix(x, pos(i)[0], u); y = mix(y, pos(i)[1], u); const v = (k.t - T0(i)) / .16; if (i < 5 && v > -.8 && v < .4) y -= 26 * Math.sin(cl((v + .8) / 1.2) * Math.PI); k.sfx('click', T0(i), i === 5 ? .4 : .22); } for (const a of [1.5, 1.8]) y -= 20 * Math.sin(cl((k.t - a) / .28) * Math.PI);
    const s6 = es((k.t - T0(5)) / .25); if (s6 > 0) k.draw(c => { const [X, Y] = pos(5); c.save(); c.globalAlpha = s6; c.beginPath(); rr(960 + 9.5 * (-59.78 + 30.52) - 6, -60 + 9.5 * 66.8 - 6, 278, 202, 14)(c); c.lineWidth = 13; c.strokeStyle = '#1f9d8f'; c.stroke(); c.restore(); }, true);
    H.voll(k, 'e7_hand', { wer: 'du', x, y }); }, { grund: '#a98672', off: -.35, mood: 'spannung', cam: [[0, 960, 540, 1], [2.2, 960, 560, 1.04, 'lin']] });
  // 18 Sofort sicher
  Z([9, 'Welches'], 'DR.nah', k => { nah(k, { blick: 46, kopf: 14, look: [[0, .1, .7], [.45, .1, .7], [.75, 0, 0]], noblink: true, arms: { L: [.62, -.12, 'grip', 0, 'front', undefined, .3], R: [.18, .93, 'relax'] }, hold: { L: H.halt('du14n', 'e7_bleistift', { rot: -70, y: 10, s: 1.25 }) } }); }, { weg: .5, cam: [[0, 960, 560, 1.03], [1.4, 960, 560, 1.08, 'lin']] });
  // 19 Das alte Wort raus. Das neue verdeckt die Hand
  H.bild([9, 'sofort'], k => { const t = k.t; H.voll(k, 'e7_rueckseite', { alt: 'wirklich', neu: ' ', hand: 'DU', stift: 0, strich: [[.1, 0], [.4, 1, 'lin']], rein: [[.42, 0], [.62, 1, 'lin']], y: 440, rot: -2 }); k.sfx('swish', .1, .2); k.sfx('zip', .7, .25);
    H.voll(k, 'e7_hand', { wer: 'du', art: 'stift', x: t < .7 ? mix(640, 1290, cl((t - .1) / .3)) - 320 * es((t - .42) / .28) : 970 + Math.sin((t - .7) * 17) * 22, y: mix(556, 532, cl((t - .1) / .3)) + 60 * es((t - .42) / .28) }); H.voll(k, 'e7c_leise_linke', { x: [[.35, 700], [.66, 1075, 'out']], y: [[.35, 1300], [.66, 500, 'out']] }); }, { grund: '#a98672' });
  // 20 Vierzigmal
  Z([10, 'vierzigmal'], 'DR.hocker', k => { const n = 6 + k.t * 9; raum(k, { blatt: 1, stapel: Math.round(40 - n) }); fertig(k, n); SITZT(k); k.sfx('zip', .1, .25); k.sfx('paper', .6, .2); }, { weg: [0, .3, 'lin'] });
  // 21 Die Hand tut weh
  Z([10, 'Ab'], 'DR.hocker', k => { const a = k.w('tut') - .1, w = k.t < a ? 0 : cl((k.t - a) / .35); raum(k, { blatt: 1, stapel: 20 }); fertig(k, 20); SITZT(k, { schreibt: 1 - w, weh: w, look: [[0, -.15, 1], [a, -.15, 1], [a + .3, -.7, .5]], pitch: [[0, .5], [a, .5], [a + .4, .2]] }); }, { weg: .8, cam: [1130, 500, 1.2] });
  // 22 Blei haelt eine Tasse hin
  Z(11, 'DR.blei', k => { raum(k, { blatt: 1, stapel: 20 }); const b = blei(k, { blick: -62, arms: { L: AUF.L, R: [.5, .36, 'grip', 0, 'front', undefined, .7] }, noblink: true }); H.an(k, b, 'R', 'e7c_leise_tasse', { s: 1.35, dx: 4 }); }, { weg: .3, cam: [1010, 540, 1.1] });
  // 23 Stift in die andere Hand. Halten
  Z(11, 'DR.hocker', k => { const wx = cl((k.t - .15) / .65); raum(k, { blatt: 1, stapel: 20 }); fertig(k, 20); SITZT(k, { wx, schreibt: wx < 1 || k.t > 1.2 ? 0 : .8, noblink: true }); k.sfx('zip', 1, .15); }, { weg: .5, off: .9, cam: [1130, 540, 1.13] });
};
