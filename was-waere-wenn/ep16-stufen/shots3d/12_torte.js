// 12 torte (Teil G). Fest im Flur, alle echt alt: DU 10, Oma 70, Papa 43, Mama, Becker 61, Mann vom Amt 59 (oben 67). Kulisse e16_haus f.
// Anschluss: Oma blaues Punktekleid und Papierkrone, sitzt auf dem Stuhl (-.72, -1.15). DU wieder in Jeans und Schuhen. Mann vom Amt traegt Hausschuhe und sitzt ab Z7 wieder oben auf der Bank.
module.exports = (S, T) => {
  const H = require('./_h')(T), G = require('./_teil_g')(T, H), { A, mix, gl } = H, { clamp } = T, FA = 'e16_haus_f', fa = n => ({ fahrt: FA + '_g_' + n }), KR = { krone: 1 }, TAKT = .5;
  const STUHL = [-.72, -1.19, 0], still = { L: [.12, .92, 'relax'], R: [.12, .92, 'relax'] };
  const TELLER = { L: [.14, .5, 'platte', 0, 'front'], R: [.16, .62, 'pinz', 0, 'front'] };
  const sitzt = (k, o = {}) => A(k, 'omaf70', STUHL, { blick: -24, legs: 'sit', seat: G.sitz('omaf70', .47), arms: 'lap', schatten: .5, tiefe: -.12, ...o, sp: { ...KR, ...(o.sp || {}) } });
  const oben = (k, o = {}) => A(k, 'amt67', [0, -6.5, 1.44], { blick: 90, legs: 'sit', seat: G.sitz('amt67', .47), arms: TELLER, hold: { L: { p: 'torte16', rest: .7 }, R: 'gabel16' }, emo: 'happy', look: [0, .3], ...o, sp: { hausschuhe: 1, tasche: 0, ...(o.sp || {}) } });
  const mama = (k, o = {}) => A(k, 'mama', [1.92, -.72], { blick: -95, arms: still, ...o }), becker = (k, o = {}) => A(k, 'becker61', [1.28, -.62], { blick: -92, arms: still, ...o }), papa = (k, o = {}) => A(k, 'papa43', [.64, -.5], { blick: -88, arms: still, ...o });
  const raum = (k, v = .5) => { k.sfx('raum', 0, v, { was: 'r_menge' }); };
  const wippt = (k, a = 1) => a * Math.max(0, Math.sin(k.wt * Math.PI * 2 / TAKT));

  // 1a Alle da · Oma sitzt mit Papierkrone, Becker und Mama klatschen, Papa traegt die Marmelade vor sich her · Blick zu Oma · Flug vom Absatz unter den Wimpeln hindurch, Konfetti faellt · Raumklang, Jubel · Tortenschild lesbar
  S(1, FA, fa('fest'), k => { k.weg([0, .82, 'sanft']); k.hand(2.5); raum(k); k.mood('m_warm'); k.sfx('familie_jubelt', .1, .5); G.staub(k, [-1.6, 2], [-3, -.3], [.4, 2.3]);
    const kl = i => ({ L: [-.12, .34 + .05 * Math.sin(k.wt * 15 + i), 'flach', 0, 'front'], R: [-.12, .34 - .05 * Math.sin(k.wt * 15 + i), 'flach', 0, 'front'] });
    mama(k, { emo: 'happy', arms: kl(1), zu: STUHL }); becker(k, { emo: 'happy', arms: kl(2.2), zu: STUHL }); papa(k, { emo: [[0, 'smile'], [2.4, 'happy']], look: [-.5, .3], arms: { L: [.1, .9, 'relax'], R: [.16, .9, 'relax'] } });
    sitzt(k, { emo: [[0, 'happy'], [2.2, 'laugh'], [3.6, 'happy']], look: [[0, .5, -.1], [2.4, .8, -.2], [3.7, 0, 0]], arms: 'lap' });
    A(k, 'du10.83', [.02, -.72], { blick: [[0, -150], [2.6, -150], [3.2, -95]], emo: 'happy', arms: [[0, kl(4)], [2.7, still]], look: [-.5, .1] }); G.kerzen(k); G.konfetti(k, .1, [-1.6, 2], [-3.2, -.8]); });
  // 1b "wie er ist": Schnitt naeher auf Oma und DU, Oma rueckt die Krone nicht zurecht, sie sitzt wie eine Koenigin
  S([1, 'jeder'], FA, fa('oma'), k => { k.weg([0, .35, 'lin']); k.hand(2); raum(k); sitzt(k, { emo: 'happy', look: [[0, .3, -.1], [.9, -.3, 0]], tilt: [[0, 0], [.9, -5]], arms: 'lap' }); G.konfetti(k, -1.2, [-1.4, .4], [-2.6, -.6], 2.5, 40); });

  // 2 Papa haelt das Marmeladenglas mit beiden Haenden vor die Augen, dreht es zum Licht · beeindruckt, Brauen hoch · DU neben ihm sehr bescheiden, Blick zu Oma, ein Mundwinkel · ab "Wie": Papa beugt sich vertraulich herunter · Glas
  S(2, FA, fa('papa'), k => { k.weg([0, .8, 'lin']); k.hand(2.4); raum(k, .4); const w = k.w('Wie'); sitzt(k, { emo: 'smug', look: [.8, -.1] });
    A(k, 'du10.83', [-.12, -.95], { blick: [[0, -40], [w + .5, -45], [w + 1.5, -120]], arms: 'behind', emo: [[0, 'smile'], [w + .9, 'smug']], look: [[0, .7, -.5], [w + 1.5, -.8, 0]] });
    A(k, 'papa43', [.66, -1.0], { blick: [[0, -120], [w - .1, -150]], hold: { B: 'marmelade16' }, arms: { L: [-.1, .2, 'handy', 0, 'front'], R: [-.1, .2, 'handy', 0, 'front'] }, emo: [[0, 'surprised'], [w, 'curious']], look: [[0, 0, .45], [w - .1, 0, .3]], lean: [[0, 0], [w - .1, 0], [w + .4, 8]], pitch: [[0, .15], [w, .35]] }); });

  // 3 Der Mann vom Amt kommt die acht Stufen herunter: mit jeder Stufe ein Jahr juenger, Haar dunkler, aufrechter · Hausschuhe, die Haende reiben sich vor Vorfreude · Blick auf die Torte · Kamera rueckwaerts · acht Toene abwaerts
  S(3, FA, fa('amtrunter'), k => { k.weg([0, 1, 'lin']); k.hand(2.5); raum(k, .4); const t0 = .85, tk = .47; G.staub(k, [-.6, .6], [-6, -3], [.4, 3], 20);
    H.stufe(k, 'amt', { treppe: 'haus', lauf: G.lauf(t0, tk, 8, 0), nach: [k.d + .4, .1, -2.55, 0], sp: { hausschuhe: 1, tasche: 0 }, emo: [[0, 'happy'], [t0 + tk * 5, 'smile']], look: [0, .5], ton: .55 }); });

  // 4a Er steht am Tisch, fuehrt den ersten Bissen zum Mund, kaut selig · dann bleibt der Mund stehen, Augen auf, "Oh nein." · Gabel sinkt · neu: Schultern sacken bei "arbeite" · Blick ins Leere, dann auf die Hausschuhe
  S(4, FA, { ...fa('amtbiss'), off: -.62 }, k => { k.weg([0, .9, 'sanft']); k.hand(1.8); raum(k, .35); const o = k.l(4), i = k.w('Ich'); mama(k, { emo: 'smile', zu: [.5, -1.95] }); becker(k, { emo: 'deadpan', zu: [.5, -1.95] }); sitzt(k, { emo: 'smile', look: [.4, 0] });
    A(k, 'amt59', [.32, -1.98], { blick: -78, sp: { hausschuhe: 1, tasche: 0 }, hold: { L: { p: 'torte16', rest: .7 }, R: { p: 'gabel16', bissen: k.t < .32 ? 1 : 0 } }, arms: [[0, { L: [.14, .52, 'platte', 0, 'front'], R: [-.16, .06, 'pinz', 0, 'front'] }], [.45, { L: [.14, .52, 'platte', 0, 'front'], R: [.12, .5, 'pinz', 0, 'front'] }], [i, { L: [.14, .62, 'platte', 0, 'front'], R: [.16, .8, 'pinz', 0, 'front'] }]], emo: [[0, 'joy'], [o - .1, 'shocked'], [i, 'worried'], [k.le(4), 'deadpan']], look: [[0, .2, .2], [o - .12, 0, -.1], [i + .6, 0, 1], [k.le(4) + .1, 0, 0]], pitch: [[0, 0], [i + .55, 0], [i + .75, .45], [k.le(4), .45], [k.le(4) + .25, 0]], dy: [[0, 0], [i, 0], [i + .4, 7]] }); G.kerzen(k, .6); });
  // 5 Dreht um, traegt den Teller wie einen Schatz vor sich her die Treppe hinauf · mit jeder Stufe entspannter, Haar wird wieder weiss · Toene aufwaerts
  S(5, FA, { ...fa('amthoch'), off: -.12 }, k => { k.weg([0, 1, 'lin']); k.hand(2.4); raum(k, .35); H.stufe(k, 'amt', { treppe: 'haus', lauf: G.lauf(.5, .3, 0, 7), vor: [-.4, .1, -2.9, 0], sp: { hausschuhe: 1, tasche: 0 }, hold: { L: { p: 'torte16', rest: .7 } }, arms: { L: [.2, .3, 'platte', 0, 'front'], R: [.12, .9, 'relax'] }, emo: 'happy', look: [0, 0], ton: .45 }); });

  // 6 Die fuenfte Stufe: das neue Schild, gemalte rote Hand, daneben ein durchgestrichener Ballon. DU mit fuenf steht davor, sieht es an wie ein grosses Kunstwerk, haelt die eigene Hand daneben, sie ist kleiner · ab "Ohne Buchstaben": nickt zweimal, sehr zufrieden · 0,6 s
  S(6, G.K, { ...G.fk('schild5'), off: -.1 }, k => { k.weg([0, 1, 'sanft']); k.hand(1.6); k.sfx('raum', 0, .3, { was: 'r_menge' }); G.neuesSchild(k); const o = k.w('Ohne') - .1, n = k.t > o ? 5 * Math.max(0, Math.sin((k.t - o) * 9)) * Math.exp(-(k.t - o) * .9) : 0;
    A(k, 'du5', [-.02, 1.215, -1.1], { blick: [[0, 55], [o + .9, 55], [o + 1.4, 80]], emo: [[0, 'curious'], [1.6, 'think'], [o, 'proud']], look: [[0, .7, -.35], [1.5, .5, .1], [o, .6, -.3], [o + 1.2, 0, 0]], arms: [[0, { L: [.14, .9, 'relax'], R: [.14, .9, 'relax'] }], [.9, { L: [.14, .9, 'relax'], R: [.5, .05, 'open', 0, 'front'] }], [o + .2, { L: [.14, .9, 'relax'], R: [.14, .9, 'relax'] }]], pitch: n * .09, sp: { rutsch: .1 } }); });

  // 7 "Und wer raeumt das alles auf?" Mama stemmt die Haende in die Seiten, sieht ueber Boot, Schlitten, Konfetti · ab "alles": Schnitt, einer nach dem anderen dreht den Kopf zu DU · DU von hinten, erstarrt
  S(7, FA, fa('mamanah'), k => { k.weg([0, .7, 'lin']); k.hand(2); raum(k, .3); const a = k.w('das'); mama(k, { blick: -104, arms: [[0, still], [.5, 'hips']], emo: [[0, 'smile'], [.35, 'deadpan']], look: [[0, -.2, 0], [.5, -.9, .3], [a, .7, .5], [a + .5, -.8, .1]], kopf: [[0, 0], [.6, -16], [a, 14], [a + .5, -14]] }); G.kerzen(k, .6); });
  S([7, 'alles'], FA, fa('mama'), k => { k.weg([0, .7, 'lin']); k.hand(2); raum(k, .25); k.mood('keine'); const DU_ = [-.3, -3.02], bl = (t, a, b) => [[t, a], [t + .4, b]], z = p => Math.atan2(DU_[1] - p[1], DU_[0] - p[0]) * 180 / Math.PI;
    mama(k, { arms: 'hips', emo: 'deadpan', blick: z([1.92, -.72]) }); becker(k, { emo: [[0, 'smile'], [.5, 'deadpan']], blick: bl(.35, -92, z([1.28, -.62])) }); papa(k, { emo: [[0, 'happy'], [.7, 'deadpan']], blick: bl(.55, -60, z([.64, -.5])) }); sitzt(k, { emo: [[0, 'smile'], [.9, 'smug']], kopf: [[.75, 0], [1.1, 10]], look: [.4, 0] });
    A(k, 'du10.83', DU_, { blick: 70, arms: still, emo: 'neutral', weich: 2.5, dy: [[0, 0], [1.25, 0], [1.45, 6], [1.7, 0]] }); G.kerzen(k, .6); });

  // 8 Acht Stufen, acht Toene: dieselbe Kamera wie Bild 1 der Folge, rueckwaerts vor DU her; unten sehen alle nach · DU rennt nicht, DU geht sehr gefasst · mit jeder Stufe ein Jahr
  S(8, FA, { ...fa('rennt'), off: -.05 }, k => { k.weg([0, .93, 'lin']); k.hand(2.5); raum(k, .25); const tk = .262, t0 = .32; mama(k, { arms: 'hips', emo: 'deadpan', blick: -125 }); becker(k, { emo: 'deadpan', blick: -115 }); papa(k, { emo: 'curious', blick: -100 }); sitzt(k, { emo: 'smug', look: [0, -.2] });
    H.stufe(k, 'du', { treppe: 'haus', lauf: G.lauf(t0, tk, 0, 8), stil: 'rennt', vor: [-.4, 0, -2.75, 0], emo: [[0, 'determined'], [t0 + 4 * tk, 'neutral'], [t0 + 7 * tk, 'smug']], look: [0, -.1], ton: .7 }); });
  // 9 DUG laessig am Gelaender, Ellbogen auf dem Handlauf, T-Shirt spannt, Hose Hochwasser · halbe Lider · hinter ihm auf der Bank der Mann vom Amt, Fuesse hoch, isst Torte und nickt
  S([9, 0], FA, { ...fa('achtzehn'), off: -.2 }, k => { k.weg([0, .8, 'lin']); k.hand(1.8); raum(k, .2); const e = k.le(9); oben(k, { welt: [-.52, -6.5, 1.44], arms: [[0, TELLER], [e + .1, { L: TELLER.L, R: [-.14, .1, 'pinz', 0, 'front'] }]], emo: 'happy', pitch: [[e, 0], [e + .2, .25], [e + .4, 0]] });
    A(k, 'du18', [.3, -5.72, 1.44], { blick: 86, arms: { L: [.2, .52, 'relax', 0, 'front'], R: [.34, .62, 'grip', 0, 'front'] }, emo: 'smug', lean: 5, look: [[0, .1, .3], [e + .2, .1, .3], [e + .45, .9, 0]], tilt: [[0, -4], [e, -4], [e + .5, 3]] }); });
  // 10 Mama gibt auf und sieht hoffnungsvoll zu Oma · Haende falten sich · Brauen hoch · 0,8 s warten
  S(10, FA, { ...fa('mamanah'), off: -.1 }, k => { k.weg([.45, 1, 'lin']); k.hand(1.6); raum(k, .2); mama(k, { blick: [[0, -112], [.35, -150]], arms: [[0, 'hips'], [.35, { L: [-.16, .42, 'flach', 0, 'front'], R: [-.16, .42, 'flach', 0, 'front'] }]], emo: [[0, 'deadpan'], [.3, 'happy']], look: [[0, -.2, 0], [.35, -.5, .15]], tilt: [[.4, 0], [.9, 7]] }); G.kerzen(k, .6); });
  // 11 Oma, Torte auf dem Teller, kaut, sieht Mama freundlich an. "Knie." Dann nimmt sie den naechsten Bissen, und das Bein wippt im Takt der Musik · Kamera sinkt zum Bein · hell, bis zum letzten Bild in Bewegung
  S(11, FA, { ...fa('oma'), off: -.55 }, k => { k.weg([0, 1, 'sanft']); k.hand(1.4); raum(k, .35); const n = k.l(11), e = k.le(11), w = clamp((k.t - e) / .25) * wippt(k); if (k.t >= 0) k.mood('m_warm'); sitzt(k, { arms: [[0, { L: [.12, .52, 'platte', 0, 'front'], R: [.12, .5, 'pinz', 0, 'front'] }]], hold: { L: { p: 'torte16', rest: .8 }, R: { p: 'gabel16', bissen: 1 } }, emo: [[0, 'smile'], [n - .05, 'deadpan'], [e + .12, 'smug']], look: [[0, .8, -.1], [e + .35, 0, .1]], ...G.wippbein('omaf70', .47, w) }); G.staub(k, [-1.6, .6], [-2.6, -.5], [.3, 2], 24); });
};
