// 26 hochgucken, Abschnitt b (Z5 bis Z11): Papas Blick wandert, er fragt die Schuhe, „Guck hoch.“, „Darf ich?“, „Ja.“
// Papas Augen sind hier NIE zu sehen: tief .95 (etwas hoeher als E.ZU, damit das Pflaster zu sehen ist), dazu sehr kleine Augen (eyeS) unter dem Schirm, damit am Rand nichts hervorschaut. DU schaut nie nach oben zum eigenen Bild.
module.exports = (S, X, E) => { const { fa } = E, M = 'maisnacht_a';
  const puls = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2; }; // kurzer Zucker, weich an und ab
  // Atem 0..1: ein etwas schneller, aus etwas laenger. f = Atemzuege je Sekunde
  const atem = (t, f, ph = 0) => { const u = (t * f + ph) % 1; return u < .42 ? .5 - .5 * Math.cos(Math.PI * u / .42) : .5 + .5 * Math.cos(Math.PI * (u - .42) / .58); };
  const plus = (k, liste, n) => k.kf(liste) + n;
  // Kopfwinkel zur Kamera fuer den Schirm: E.kniet dreht ueber zu, H.papa kennt den Winkel dann nicht und setzte den Schirm neben die Nase
  const schirm = (k, kopf) => { const [x, y] = E.PAPA, K = k.q3.kam, G = 180 / Math.PI; let d = (Math.atan2(-3.2 - y, -.95 - x) - Math.atan2(K[1] - y, K[0] - x)) * G; while (d > 180) d -= 360; while (d < -180) d += 360; return d + kopf; };
  // Papa kniet: st = Staerke des Atems, knet = Finger kneten das Knie, pitch und lean = Kopf und Koerper in Stufen
  const papa = (k, o = {}) => { const { st = 1, f = 1.0, knet = 0, pitch = [[0, .4]], lean = [[0, 3]], ph = 0, kopf = 14, ...r } = o, a = atem(k.t, f, ph), s = E.wert(k, st), q = E.wert(k, knet) * Math.sin(k.t * 7.5);
    const p = E.kniet(k, { emo: 'curious', kopf, mdreh: schirm(k, kopf), tief: .95, sp: { eyeS: .3 }, lean: plus(k, lean, -2.6 * s * a), dy: -3.5 * s * a, pitch: plus(k, pitch, .45 - .05 * s * a), ...r,
      arms: { L: [-.06 + .012 * q, .70 + .018 * q, 'relax', 0, 'front', undefined, .2], R: [.16 - .010 * q, .80 - .02 * s * a, 'relax'] } }); E.schein(k, p, .10); return p; };
  const du = (k, o = {}) => { const { st = .5, f = .55, lean = [[0, -5]], ph = 0, zuck = 0, ...r } = o, a = atem(k.t, f, ph), s = E.wert(k, st);
    const p = E.du(k, { kopf: -16, lean: plus(k, lean, -1.6 * s * a), dy: -2 * s * a, beine: { R: { aus: 1.75 + .16 * zuck, vor: .47 - .07 * zuck } }, arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.10, .42, 'relax', 0, 'front', undefined, .36, [.8, .5, -.2]] }, ...r }); E.schein(k, p, .10); return p; };
  const vorn = { weich: 3.5, kopf: 0 }; // DU angeschnitten im Vordergrund

  // ===== Z5 Papas Blick: Schuh, Knoechel (DU zuckt), er hebt den Kopf eine Stufe, Knie, Ellbogen, Kinn, Halt =====
  S(5, M, fa('blick'), k => { const s = k.w('Schuh'), n = k.w('Knöchel'), z = puls(k.t, n + .06, .42); k.weg([[0, 0], [s, .02], [s + .8, .04], [n, .10], [n + .9, .13]]); k.cam([[0, 960, 540, 1.1], [s, 1010, 610, 1.2], [s + .8, 1010, 606, 1.2], [n, 960, 585, 1.2], [n + .9, 955, 580, 1.2]]); k.hand(2); E.hinten(k, 1);
    k.sfx('stoff', n + .08, .3); papa(k, {}); du(k, { zuck: z, lean: [[n, -5], [n + .22, -8], [n + .7, -6]], st: .7, f: .7 }); E.vorn(k); });
  S([5, 'Knöchel'], M, fa('papanah', { off: .55 }), k => { k.weg([0, .12, 'lin']); k.hand(2); E.hinten(k, 1); du(k, vorn); papa(k, { pitch: [[0, .72], [.15, .72], [.45, .5]], lean: [[.12, 7], [.48, 5]] }); E.vorn(k); });
  S([5, 'Das'], M, fa('blick'), k => { const e = k.w('Ellbogen'), n = k.w('Kinn'); k.weg([[0, .15], [.7, .17], [e, .29], [e + .5, .31], [n + .08, .45], [n + .5, .45], [n + .85, .425]]); k.cam([[0, 960, 560, 1.2], [.7, 960, 555, 1.2], [e, 1010, 520, 1.2], [e + .5, 1010, 515, 1.2], [n + .08, 930, 470, 1.2]]); k.hand(2); E.hinten(k, 1); papa(k, {}); du(k, { st: .8, f: .7 }); E.vorn(k); });
  S([5, 'auf'], M, fa('papanah'), k => { k.weg([.2, .55, 'lin']); k.hand(2); E.hinten(k, 1); du(k, vorn); k.sfx('atem', 1.1, .35); papa(k, { pitch: [[0, .34], [.25, .2], [.7, .3]], lean: [[0, 4], [.25, 2], [.7, 3]], emo: [[0, 'curious'], [1.5, 'worried']], st: [[.6, .5], [1.2, 1.7]], f: 1.25, knet: [[.9, 0], [1.3, 1]] }); E.vorn(k); });
  // ===== Z6 beide klein vor der Maschine =====
  S([6, 'Trotzdem'], M, fa('totale'), k => { k.weg([0, .55, 'lin']); k.hand(3); E.hinten(k, 1); papa(k, { kopf: 48, st: 1.3, f: 1.2, pitch: [[0, .4], [1.8, .4], [2.2, .3]] }); du(k, { emo: [[0, 'worried'], [1.6, 'curious']] }); E.vorn(k); });
  // ===== Z7 er fragt die Schuhe. Stille: DUs Mund geht auf fuer „Nix“ und wieder zu =====
  S(7, M, fa('papa'), k => { k.weg([.3, .6, 'lin']); k.hand(3); E.hinten(k, 1); papa(k, { st: .8, pitch: [[0, .4], [.8, .26]], lean: [[0, 3], [.8, 5]] }); du(k, vorn); E.vorn(k); });
  S([7, 'du', 1], M, fa('dunah', { off: .5 }), k => { k.weg([0, .3, 'lin']); k.hand(2); E.hinten(k, 1); du(k, { lean: [[.3, -5], [.6, -2], [1.05, -5]], laute: [[0, 'pause', 0], [.4, 'e', .8], [.7, 'i', .7], [.95, 'zu', .8], [1.2, 'pause', 0]], look: [[0, .8, -.1], [1.05, .8, .2]] }); k.sfx('schlucken', 1.15, .3); E.vorn(k); });
  // ===== Z8 der Blick geht zu Boden, dann auf seine Muetze =====
  S([8, 'Jahre'], M, fa('du'), k => { k.weg([.42, .95, 'lin']); k.hand(2); E.hinten(k, 1); du(k, { emo: [[0, 'worried'], [.8, 'sad'], [1.55, 'worried']], pitch: [[.4, 0], [.8, .4], [1.4, .4], [1.85, .05]], look: [[0, .8, -.1], [.35, .4, .9], [1.25, .4, .9], [1.42, .9, -.1]] }); E.vorn(k); });
  // ===== Z9 leise, Mut. Papa erstarrt =====
  S([8, 'gesagt'], M, fa('dunah', { off: .85 }), k => { const g = k.w('Guck'); k.weg([.4, .72, 'lin']); k.hand(2); E.hinten(k, 1); du(k, { traenen: .3, lean: [[0, -6], [g - .35, -7], [g, -3]], st: [[g - .4, .8], [g, .2]], look: [.85, -.12] }); E.vorn(k); });
  S([9, 'hoch'], M, fa('papanah', { off: .75 }), k => { k.weg([.6, .9, 'lin']); k.hand(2); E.hinten(k, 1); du(k, vorn); papa(k, { st: [[0, 1.3], [.15, 0], [.6, .1], [1.2, .5]], knet: [[0, 1], [.12, 0]], pitch: [[.1, .4], [.3, .3], [.55, .3], [.9, .22]] }); E.vorn(k); });
  // ===== Z11 =====
  S([10, 'ich'], M, fa('dunah', { off: .65 }), k => { const j = k.w('Ja'); k.weg([.72, 1, 'lin']); k.hand(2); E.hinten(k, 1); du(k, { emo: [[0, 'worried'], [j + .05, 'touched']], traenen: .3, pitch: [[j - .12, 0], [j + .1, .34], [j + .38, .02], [j + .58, .14], [j + .85, 0]], look: [.85, -.12] }); E.vorn(k); });
};
