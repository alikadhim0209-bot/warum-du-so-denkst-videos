// 01 achtzehn (Teil F). Kulisse e16_haus: t = Flur Alltag, s = Schnitt durch das Haus. DU: T-Shirt, Jeans, Turnschuhe. Mama: Waeschekorb. Oma: gruene Jacke, strickt.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, mix, gl } = H, FL = 'e16_haus_t', fa = n => ({ fahrt: 'e16_haus_t_' + n });
  const RENN = [[-.3, 0], [.12, 1], [.58, 2], [1.04, 3], [1.6, 4]]; // Bild 1 ist mitten im Lauf; der vierte Schritt faellt schon in den Schnitt
  const mama = (k, welt, o = {}) => A(k, 'mama', welt, { hold: { B: 'waeschekorb16' }, ...o });
  const oma = (k, o = {}) => A(k, 'oma', [-1.0, -.62], { blick: -62, legs: 'sit', hold: { B: 'strick16' }, look: [0, .5], ...o });

  // 1a Koerper: DU rennt die Treppe hoch, jede Stufe ein Jahr und ein Ruck (elf, zwoelf, dreizehn) · Haende: schwingen locker, T-Shirt frei · Gesicht: voller Vorfreude
  //    3D: Kamera laeuft rueckwaerts nah vor DU her
  S(1, FL, fa('f_renn'), k => { k.mood('m_schleich'); k.sfx('r_flur', 0, .25, { dauer: k.d }); k.hand(4, 1.2); k.schaerfe(2.4, 4);
    k.weg([[0, .04], [.36, .28, 'lin'], [.8, .62, 'lin'], [1.4, 1, 'lin']]);
    H.stufe(k, 'du', { treppe: 'haus', stil: 'rennt', sprung: 1.5, lauf: RENN, blick: -90, arms: 'walk', leiter: 1, emo: [[0, 'happy'], [.7, 'joy']], look: [0, 0] }); });
  // 1b Blitz durch das Leben: harte Schnitte mitten im Schritt, immer derselbe Bildpunkt und dieselbe Schrittphase: achtzehn (Absatz), sechsundzwanzig, zweiundvierzig, achtundfuenfzig
  const blitz = (alter, set, fahrt, welt, blick, ab, ton, emo) => S(ab[0], set, { fahrt, off: ab[1] }, k => { k.weg([0, 1, 'lin']); k.hand(4, 1.2); k.sfx('aelter', 0, .6, { halbton: ton }); k.sfx('stufe', 0, .5); k.sfx('stufe', .28, .4);
    const F = H.FEDER(k.wt + .1, 1); A(k, 'du' + alter, welt, { blick, legs: 'walk', arms: 'walk', freq: 3.4, phase: k.shot.t0, emo, s: 1 + (F.s - 1) * 1.6, squash: F.q * .8, haarschwung: F.haar * 1.3 }); });
  blitz(18, FL, 'e16_haus_t_f_blitz', [0, -5.5, 1.44], -90, [[1, 'wenn'], 0], 3, 'smug');
  blitz(26, 'e16_haus_h1', 'e16_haus_h1_f_blitz', [-1.2, -3.3, 0], 90, [[1, 'wenn'], .45], 5, 'happy');
  blitz(42, 'e16_haus_h2', 'e16_haus_h2_f_blitz', [-1.2, -3.3, 0], 90, [[1, 'wenn'], .9], 7, 'neutral');
  blitz(58, 'e16_haus_h3', 'e16_haus_h3_f_blitz', [-1.2, -3.3, 0], 90, [[1, 'wenn'], 1.35], 9, 'strain');
  // 1c Koerper: siebenundsechzig, ganz oben in der Dachluke, keucht, Schultern heben sich · Haende: beide am Lukenrand · Gesicht: verdutzt in die Kamera
  S([1, 'Jahr'], 'e16_haus_d', { fahrt: 'e16_haus_d_f_blitz' }, k => { k.weg([0, 1, 'aus']); k.hand(3); k.sfx('aelter', 0, .65, { halbton: 11 }); k.sfx('atem', .25, .6); const F = H.FEDER(k.wt + .1, 1), a = Math.sin(k.wt * 9) * .5 + .5;
    A(k, 'du67', [0, 0, -.75], { blick: -84, s: 1 + (F.s - 1) * 1.6, squash: F.q * .8 + a * .022, haarschwung: F.haar * 1.3, arms: 'stuetzen', greif: { L: [-.36, -.36, .16], R: [.36, -.36, .16] }, emo: [[0, 'strain'], [.45, 'surprised'], [1.0, 'confused']], look: [[0, 0, .3], [.4, 0, 0]] }); });

  // 2 Koerper: Mama kommt mit dem Korb an die Treppe, legt den Kopf zurueck · Haende: Korb fest an beiden Seiten · Gesicht: muede, hoeflich
  S(2, FL, fa('f_unten'), k => { k.weg([0, .5, 'lin']); k.hand(3); k.sfx('schritte_flur', .1, .4); k.sfx('schritte_flur', .5, .35);
    H.stufe(k, 'du', { treppe: 'haus', lauf: [[0, 8]], blick: [[0, 80], [.8, 62]], arms: 'hipL', emo: 'smug' });
    mama(k, [[0, .55, -1.5], [.75, .25, -2.35, 'out']], { blick: [[0, -104], [1, -96]], legs: [[0, 'walk'], [.75, 'stand']], emo: 'tired', look: [[0, 0, 0], [.7, 0, -.7]] }); });

  // 3 Koerper: DU mit achtzehn lehnt am Gelaender, T-Shirt spannt · Haende: eine in der Huefte, eine auf dem Handlauf · Gesicht: sehr zufrieden mit sich
  const oben = (k, o) => H.stufe(k, 'du', { treppe: 'haus', lauf: [[0, 8]], blick: 78, arms: 'hipL', lean: 4, ...o });
  S(3, FL, fa('f_oben'), k => { k.weg([0, .55, 'lin']); k.hand(3); oben(k, { emo: 'smug', look: [0, .35], tilt: [[0, 0], [.7, 5]] }); });

  // 4 Koerper: Mama hebt den Korb an, sofort munter · Gesicht: freundlich wie am Schalter
  S(4, FL, fa('voraus'), k => { k.weg([.3, .36, 'lin']); k.hand(3);
    mama(k, [.1, -2.35], { blick: -88, emo: [[0, 'happy']], look: [0, -.5], tilt: [[0, 0], [.5, -5]] }); });
  // 5 das coole Gesicht faellt: Brauen hoch, Schultern sinken, der Blick geht zur Seite
  S([4, 'Miete'], FL, fa('f_oben'), k => { k.weg([.55, .9, 'lin']); k.hand(2.5); oben(k, { emo: [[0, 'smug'], [.4, 'surprised'], [.95, 'worried']], arms: [[0, 'hipL'], [.55, 'down']], look: [[0, 0, .35], [.75, .7, .1]], lean: [[0, 4], [.6, 0]] }); });

  // 6 Koerper: DU sitzt auf dem Handlauf und rutscht hinunter, mit jeder Stufe juenger und kleiner, landet auf beiden Fuessen · Haende: hoch in der Luft · Gesicht: Freude
  //   Geraeusche: Toene abwaerts, Landung
  //   zwei Kameras: 6a vom Absatz (er kommt auf uns zu), 6b im Flur, sobald er unter der Decke hervorrutscht. Die Bewegung laeuft ueber den Schnitt weiter
  const rutsch = (k, o = {}) => { const t = k.wt - k.l(5) + .12, da = t - k.wt, t0 = .2, t1 = 1.75, u = Math.pow(T.clamp((t - t0) / (t1 - t0)), 1.6), s = 8 * (1 - u), n = Math.min(8, Math.ceil(s)), zeit = m => t0 + (t1 - t0) * Math.pow((8 - m) / 8, 1 / 1.6), F = H.FEDER(t - zeit(n), .4), alt = n === 8 ? 18 : H.alter('du', n + 1) + (H.alter('du', n) - H.alter('du', n + 1)) * F.a;
    const y = -3.6 - .28 * (s - .5), z = .18 * s + .84, sp = k.sprung(t1 - da, [.5, -3.46, .84], [.35, -2.85, 0], .05), e = sp.t1;
    for (let i = 7; i >= 0; i--) if (zeit(i) - da >= 0 && zeit(i) - da < k.d) k.sfx('juenger', zeit(i) - da, .5, { halbton: i - 7 });
    if (t < t1) A(k, 'du' + Math.round(alt * 50) / 50, [.53, y, z], { blick: 2, legs: 'sit', seat: 16, dangle: 'tief', arms: 'cheer', lean: -8, emo: 'joy', squash: F.q * .5, ...o });
    else A(k, 'du', sp.welt, { blick: [[0, 90], [e + .4, 90], [e + 1, 58]], legs: [[0, 'jump'], [e, 'landen'], [e + .35, 'stand']], arms: [[0, 'cheer'], [e + .3, 'hips']], emo: [[0, 'joy'], [e + .6, 'smile'], [e + 1.3, 'happy']] }); return e; };
  S(5, FL, fa('f_los'), k => { k.weg([0, 1, 'lin']); k.hand(4); k.sfx('stoff', .15, .4); rutsch(k, { tiefe: -1.6, blick: 68 }); });
  S([5, 'runter'], FL, { ...fa('f_rutsch'), off: .28 }, k => { k.weg([[0, .57], [.75, .92, 'io'], [2.6, 1]]); k.hand(3.5); const e = rutsch(k); k.sfx('landung', e, .6); k.shake(e, .2, 6); });

  // 7 Schnitt durch das ganze Haus, nur kurz ganz, dann in einem Zug heran: DU winkt im Flur · eine Stufe hoch (aelter), zurueck, eine runter (juenger). Die Kreidezahl leuchtet
  S(6, 'e16_haus_s', { fahrt: 'e16_haus_s_f_heran' }, k => { const h = k.w('hoch'), r = k.w('runter'); k.weg([[0, 0], [.7, .03, 'lin'], [1.75, .68, 'io'], [k.d, 1, 'lin']]); k.hand(1.2); k.sfx('wusch_sanft', .75, .35);
    if (k.wt < h - .9) A(k, 'du', [0, -3.0], { blick: 0, tiefe: -.95, emo: 'happy', arms: [[0, 'down'], [.25, 'wave'], [1.35, 'down']] });
    else if (k.wt < h + 1.05) H.stufe(k, 'du', { tiefe: -.95, treppe: 'haus', vor: [h - .9, 0, -3.0, 0], lauf: [[h - .35, 0], [h, 1], [h + .75, 0]], emo: [[0, 'curious'], [h + .1, 'surprised'], [h + .8, 'happy']] });
    else H.stufe(k, 'du', { tiefe: -.95, treppe: 'keller', vor: [h + 1.05, 0, -3.32, 0], lauf: [[r + .1, 0], [r + .55, -1]], stil: 'geht', kreide: 0, emo: [[0, 'happy'], [r + .65, 'joy']] });
    H.zahl(k, 1, r + .55); });

  // 8 Alle draengen zur Kellertuer, nur Oma sitzt und strickt
  //   einer nach dem anderen durch die offene Tuer und die Kellertreppe hinunter, Kopf fuer Kopf verschwindet. Bei „Nie.“ ist der Flur leer, nur Omas Nadeln laufen weiter
  S(7, FL, fa('tot'), k => { k.weg([0, 1, 'sanft']); k.hand(3); const n = k.w('Nur'), nie = k.w('Nie');
    oma(k, { emo: [[0, 'smile'], [n, 'calm'], [nie, 'smug']], look: [[0, .6, .1], [n, 0, 0], [nie - .35, .9, 0], [nie + .05, 0, 0]] });
    const runter = (wer, x, y, an, o) => { const ab = an + .1, L = [[ab, 0]]; for (let i = 1; i <= 7; i++) L.push([ab + i * .27, -i]); if (k.wt < ab + 7 * .27) { if (k.wt < an) A(k, wer, [[0, x, y], [an, 0, -.3, 'lin']], { legs: 'walk', arms: 'walk', blick: 95, ...o }); else H.stufe(k, wer, { treppe: 'keller', lauf: L, stil: 'geht', kreide: 0, ton: 0, ...o }); } };
    runter('papa', .4, -1.7, .7, { emo: 'happy' });
    runter('becker', 1.3, -1.5, 1.5, { emo: 'determined', hold: { B: 'waeschekorb16' }, arms: undefined });
    runter('post', 1.95, -1.05, 2.35, { emo: 'smile' }); H.schritte(k, 'schritte_flur', .1, 3.9, .3, .35); });

  // 9 DU fragt Oma
  S(8, FL, fa('f_duoma'), k => { k.weg([0, .7, 'lin']); k.hand(3); oma(k, { emo: 'smile' }); A(k, 'du', [.42, -.95], { blick: 118, emo: 'curious', arms: [[0, 'down'], [.3, 'shrug'], [1.2, 'down']], look: [0, .1] }); });
  // 10 „Knie.“ Nadeln stehen still
  S(9, FL, fa('f_oma'), k => { k.mood('keine'); k.weg([0, .8, 'lin']); k.hand(2); const e = k.we('Knie'); oma(k, { blick: -70, hold: { B: { p: 'strick16', still: k.t > .1 && k.t < e + .75 ? 1 : 0 } }, emo: [[0, 'deadpan'], [e + .3, 'worried']], look: [[0, .3, .1], [e + .1, .9, .2]] }); });

  // 11 Vorschau: der grosse Keller von oben, darin klein ein T-Shirt mit einem Babykopf · Gesicht: vergnuegt, dreht sich um
  //    neu: erst nur Stoff, bei „ganz allein“ kommt der Kopf hoch · Geraeusche: Kellerraum, Brabbeln
  S(10, FL, fa('f_oma'), k => { k.mood('m_spannung'); k.weg([.8, 1, 'lin']); k.hand(1.5); oma(k, { blick: -70, emo: 'worried', look: [[0, .9, .2], [.35, -.8, .1], [.95, 0, .7]] }); });
  S([10, 'Samstag'], 'e16_keller_f', { fahrt: 'e16_keller_oben_f' }, k => { k.sfx('r_keller', 0, .4, { dauer: k.d }); k.weg([0, .5, 'lin']); k.hand(2); const a = k.w('sitzt'), z = k.w('zehn');
    if (k.wt < a) H.tshirt(k, { welt: [0, 5.4, -2.2], h: .25, regt: k.p01(a - .9, a - .1) }); else H.baby(k, { welt: [0, 5.4, -2.2], pose: 'sitzt', blick: [[a, -60], [z, -110]], emo: [[0, 'curious'], [z, 'joy']], squash: [[a, .3], [a + .14, -.1], [a + .4, 0]] }); k.sfx('baby_brabbelt', z, .5); });
  // 12 Die Kante, die elf, kuehler Nebel. Der rote Ballon schwebt genau darueber und dreht sich langsam
  S(11, 'e16_keller_f', { fahrt: 'e16_keller_kante2_f' }, k => { k.sfx('r_kohlenkammer', 0, .5, { dauer: k.d }); k.weg([0, 1, 'sanft']); k.hand(1.5); H.ballon(k, { welt: [[0, .02, 7.35, -1.82], [k.d, .06, 7.72, -1.86, 'lin']], faden: .42 }); });
};
