// 07 elfte (Teil G). Keller im Fest-Zustand, die Platte spielt froehlich weiter: das ist das Unheimliche. DU ist zehn Monate alt, nur Kopf, Haende, Fussspitzen schauen aus dem T-Shirt. Es lacht. Nie Angst zeigen.
// Anschluss an 06: Stoffhaufen am Fuss der Treppe (0, 2.78), Hose auf Stufe 5, Schuhe auf 6 und 7. Tonarm laeuft nach H.TONARM.
module.exports = (S0, T) => {
  const H = require('./_h')(T), G = require('./_teil_g')(T, H), { A, mix, gl } = H, { clamp } = T, K = G.K, Z = G.Z, fk = G.fk, START = [0, 2.78, Z];
  const S = (z, set, o, f) => S0(z, set, o, k => { if (set === G.K) G.deko(k); f(k); });   // Schild, Hose und Schuhe auf der Kellertreppe
  const ballon = (k, o = {}) => H.ballon(k, { welt: G.BALLON, faden: .8, schatten: 0, ...o });

  // 1a Der Stoffhaufen. Es regt sich etwas, eine Beule wandert nach oben, plopp: ein Kopf im Halsausschnitt, staunt, lacht · zwei kleine Haende patschen auf den Boden · Schrift gross · Stoff, Plopp, Brabbeln
  S(1, K, fk('haufen'), k => { k.weg([0, .8, 'sanft']); k.hand(1.8); G.platte(k, .9); const p = 1.35; k.sfx('stoff', .3, .6); k.sfx('stoff', .9, .6); k.sfx('plopp', p, .6); k.sfx('baby_brabbelt', p + .5, .7);
    if (k.t < p) H.tshirt(k, { welt: START, h: mix(.3, .75, gl((k.t - .7) / .65)), regt: mix(.4, 1, clamp(k.t / .6)) }); else { const u = k.t - p; H.baby(k, { welt: START, blick: 76, pose: 'sitzt', emo: [[0, 'surprised'], [p + .75, 'surprised'], [p + 1.0, 'joy']], look: [[0, 0, -.6], [p + .8, 0, -.2]], squash: .22 * Math.exp(-7 * u) * Math.cos(u * 20), tilt: [[p, 0], [p + .5, 6], [p + 1.2, -4]], arms: [[0, { L: [.3, .75, 'flach', 0, 'front'], R: [.3, .75, 'flach', 0, 'front'] }]] }); } });
  // 1b Sein Blick: die Lampions von ganz unten, riesig, sie schaukeln, das warme Licht wandert · Kamera auf 25 cm Hoehe
  S([1, 'weißt'], K, fk('kinderblick'), k => { k.weg([0, 1, 'lin']); k.hand(4); G.platte(k, .9); G.staub(k, [-1.2, 1.4], [3, 6], [-1.6, -.4], 26); });
  // 1c "wunderbar": es klatscht, das ganze Zelt wackelt
  S([1, 'findest'], K, { ...fk('haufen'), off: -.08 }, k => { k.weg([.62, .84, 'lin']); k.hand(1.8); G.platte(k, .9); k.sfx('baby_lacht', .15, .6); const f = Math.sin(k.wt * 13), q = k.t > .3 ? .5 + .5 * f : 1; H.baby(k, { welt: START, blick: 76, pose: 'sitzt', emo: 'laugh', look: [0, -.4], arms: { L: [mix(-.12, .25, q), .35, 'flach', 0, 'front'], R: [mix(-.12, .25, q), .35, 'flach', 0, 'front'] }, dy: -3 * Math.abs(f), tilt: 3 * f }); });

  // 2a Der Ballon zieht knapp ueber dem Boden mit dem Luftzug auf die halb offene Tuer zu, die Schnur schleift · die Tuer schwingt eine Handbreit, Nebel · Kamera fliegt hinterher
  S(2, K, fk('ballon'), k => { k.weg([0, 1, 'lin']); k.hand(2.4); G.platte(k, .7); k.sfx('raum', .4, .6, { was: 'r_kohlenkammer' }); G.nebel(k, .9); H.baby(k, { welt: START, blick: 75, pose: 'haelt', emo: 'happy' }); ballon(k, { welt: [[0, .55, 4.1, -1.25], [k.d, .16, 7.35, -1.35, 'lin']], faden: .95, boden: Z }); });
  // 2b "Und vor der Kohlenkammer ...": Kante von schraeg oben: Fliesen, Stufe, darunter dunkel; ab "Die elfte" gleitet der Ballon darueber zum Stehen, die Kreidezahl 11 wird deutlich
  S([2, 'Und'], K, fk('elf'), k => { k.weg([0, 1, 'sanft']); k.hand(1.6); G.platte(k, .5); k.sfx('raum', 0, .7, { was: 'r_kohlenkammer' }); G.nebel(k, 1.3); ballon(k, { welt: [[0, .2, 7.45, -1.3], [2.2, ...G.BALLON, 'aus']] }); });

  // 3 SCHNITT DURCH DAS HAUS: zehn Kreidezahlen gehen von oben nach unten nacheinander an, ein ganzes Leben, dazu kleine Kreidezeichen: Schultuete, Dreirad, Rassel. Bei "Eine Stufe mehr" will die 11 angehen, glimmt, geht aus. Danach 0,8 s nur die dunkle Stufe.
  S(3, 'e16_haus_sf', { fahrt: 'e16_haus_sf_haus' }, k => { k.weg([0, 1, 'lin']); k.hand(.8); G.platte(k, .45); const t0 = .1, tk = .235, L = k.w('Leben'), e = 99;
    H.baby(k, { welt: [0, 3.1, Z], blick: 60, pose: 'haelt', emo: 'happy' }); H.ballon(k, { welt: [0, 7.8, -1.25], faden: .8, schatten: 0 });
    for (let i = 1; i <= 10; i++) { const t = t0 + (10 - i) * tk; if (k.t < t) continue; k.sfx('kreide', t, .25); G.kreideS(k, i, Math.max(k.t > e ? .55 : .8, 1.5 - (k.t - t) * 2)); } G.zeichen(k, 'tuete', 5, k.t - t0 - 5 * tk); G.zeichen(k, 'dreirad', 8, k.t - t0 - 2 * tk); G.zeichen(k, 'rassel', 10, k.t - t0); });
  // 3b "Eine Stufe mehr": naeher: das Baby, fuenf Fliesen, die elfte. Die 11 will angehen, glimmt, flackert, geht aus · es wird dunkel in der Kammer · 0,8 s nur das
  S([3, 'Eine'], 'e16_haus_sf', { fahrt: 'e16_haus_sf_g_elf', off: -.12 }, k => { k.weg([0, 1, 'sanft']); k.hand(.8); G.platte(k, .35); k.sfx('raum', 0, .6, { was: 'r_kohlenkammer' }); const n = k.w('noch'); H.baby(k, { welt: [0, 3.1, Z], blick: 40, pose: 'haelt', emo: [[0, 'happy'], [1.6, 'laugh']], look: [.5, -.4] }); H.ballon(k, { welt: [0, 7.8, -1.25], faden: .8, schatten: 0 }); for (let i = 1; i <= 10; i++) G.kreideS(k, i, .55);
    const g = Math.max(0, .8 * Math.sin(clamp(k.t / 1.6) * Math.PI) * (.6 + .4 * Math.sin(k.wt * 23))) * (k.t < n ? 1 : Math.max(0, 1 - (k.t - n) * 2)); G.kreideS(k, 11, g); G.dunkelelf(k, gl((k.t - n + .6) / 1.2)); });

  // 4a ZAEHLER vier: Bodenbild, vier Fliesen leuchten nacheinander, das Baby sitzt vor der ersten
  S(4, K, { ...fk('zaehler'), off: -.1 }, k => { k.weg([.1, .4, 'lin']); k.hand(1.4); G.platte(k, .8); G.herz(k, .85, .55); G.nebel(k); G.fliesen(k, 4, .1, .2); const l = k.w('Du'); H.baby(k, { welt: [[0, 0, 3.28, Z], [l, 0, 3.28, Z], [k.d, 0, 3.4, Z, 'an']], blick: 90, pose: [[0, 'haelt'], [l, 'krabbelt']], emo: 'happy', look: [.4, -.4] }); ballon(k); });
  // 4b "krabbelst los": tief am Boden vor ihm: Haende patschen auf uns zu, das Hemd schleift, die Augen haengen am Ballon ueber uns
  // 5a ... in der Luft haengt die Schnur ins Bild
  S([4, 'krabbelst'], K, fk('krabbel'), k => { k.weg([0, 1, 'lin']); k.hand(2.6); G.platte(k, .8); G.herz(k, .85, .5); k.sfx('krabbeln', .1, .7, { dauer: k.d }); H.baby(k, { armhinten: 1, welt: [[0, .02, 3.4, Z], [k.d, .06, 4.05, Z, 'lin']], blick: 90, emo: [[0, 'happy'], [.7, 'laugh']], look: [0, -.8] }); });
  // 5b "Kind?" Vom Boden die Treppe hinauf: ganz oben die helle Tuer, Omas Schatten, eine Hand am Rahmen
  S([5, 0], K, { ...fk('hoch'), off: -.35 }, k => { k.weg([0, .8, 'sanft']); k.hand(1.6); G.platte(k, .9); k.sfx('raum', 0, .3, { was: 'r_keller' }); A(k, 'omaf70', [0, -.32, 0], { blick: 88, emo: 'worried', look: [.1, .7], greif: { L: [.43, .02, 1.05] }, arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.14, .9, 'relax'] }, lean: 5, amb: [.42, .36, .46] }); });
};
