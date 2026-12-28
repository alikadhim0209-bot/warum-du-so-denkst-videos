// 09 knie (Teil G). Kein Witz. Rueckblick e16_haus t (warm, weicher Rand), Kinderbett e11_klein zimmern, heute e16_haus v und e16_keller f.
// Oma damals: 63 im Flur, auf der Fuenf 58, gruene Strickjacke. DU mit vier oben in der Tuer, Schlafanzug. Heute: Punktekleid.
module.exports = (S0, T) => {
  const H = require('./_h')(T), G = require('./_teil_g')(T, H), { A, mix, gl } = H, { clamp, P, shape, line, rr, ell, poly } = T, V = 'e16_haus_v', R = 'e16_haus_r', K = G.K, Z = G.Z, fv = n => ({ fahrt: V + '_g_' + n }), fr = n => ({ fahrt: R + '_g_' + n }), fk = G.fk;
  const S = (z, set, o, f) => S0(z, set, o, k => { if (set === G.K) G.deko(k); f(k); });   // Schild, Hose und Schuhe auf der Kellertreppe
  const RAHMEN = [.43, .02, 1.05], OMA0 = [.0, -.32, 0], still = { L: [.14, .9, 'relax'], R: [.14, .9, 'relax'] }, FUENF = [0, 1.215, -1.1];
  const oma = (k, o = {}) => A(k, 'omaf70', OMA0, { blick: 88, arms: still, ...o });
  // Rueckblick: warmes Licht, weicher heller Rand, zum Schluss drueber
  const damals = (k, a = 1) => k.draw(c => { c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,190,96,${.42 * a})`; c.fillRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(960, 520, 470, 960, 520, 1130); g.addColorStop(0, 'rgba(255,236,200,0)'); g.addColorStop(1, `rgba(255,232,190,${.9 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const du4 = (k, o = {}) => { const { sp, ...r } = o; return A(k, 'du4', [.02, -.2, 0], { blick: 88, sp: { ...G.PYJAMA, ...(sp || {}) }, ...r }); };

  // 1a "Du warst vier.": DU mit vier kommt im Schlafanzug mit dem Kuscheltier in die Kellertuer getapst, sieht hinunter · Blick von unten · warm
  S(1, R, fr('rueckhoch'), k => { k.weg([0, .7, 'lin']); k.hand(1.6); k.mood('keine'); k.sfx('raum', 0, .3, { was: 'r_flur' }); k.sfx('schritte_barfuss', .1, .4, { dauer: .7 }); du4(k, { welt: [[0, .1, -1.0, 0], [.9, .02, -.2, 0, 'out']], legs: [[0, 'walk'], [.9, 'stand']], emo: [[0, 'happy'], [.85, 'joy'], [1.15, 'happy']], look: [0, .6], arms: { L: [.14, .85, 'relax'], R: [-.05, .5, 'fist', 0, 'front'] } }); damals(k); });
  // 1b Oma geht mit einem leeren Koerbchen hinunter, bleibt auf der fuenften Stufe · von oben hinter ihr · mit jeder Stufe juenger
  S([1, 'Oma'], R, fr('rueckrunter'), k => { k.weg([0, .7, 'lin']); k.hand(1.6); k.sfx('raum', 0, .3, { was: 'r_flur' }); const f = k.w('fünften') + .1, tk = .62; H.stufe(k, 'oma', { lauf: [[-9, 0], [f - 4 * tk, -1], [f - 3 * tk, -2], [f - 2 * tk, -3], [f - tk, -4], [f, -5]].map(([t, s]) => [t, s]), emo: 'smile', ton: .3, look: [0, .3] }); damals(k); });
  // 1c "du hast von oben nach ihr gerufen": das Kind reckt beide Arme hoch, wippt, strahlt
  S([1, 'und'], R, { ...fr('rueckhoch'), off: -.05 }, k => { k.weg([.5, 1, 'lin']); k.hand(1.5); k.sfx('raum', 0, .3, { was: 'r_flur' }); du4(k, { emo: [[0, 'happy'], [.5, 'joy']], arms: [[0, still], [.35, 'up']], legs: [[0, 'stand'], [.5, 'zehen']], dy: k.t > .6 ? -7 * Math.abs(Math.sin((k.t - .6) * 7)) : 0 }); damals(k); });
  // 1d Sie dreht sich um: erst der Kopf, dann der Koerper
  // 2a im selben Bild: ihr Gesicht, freundlich, wach, und voellig fremd. "Na? Wem gehoerst du denn?" Kopf leicht schief, wie zu einem Kind im Park
  S([1, 'Sie', 2], R, { ...fr('ruecknah'), off: -.15 }, k => { k.weg([0, .85, 'sanft']); k.hand(1.2); k.sfx('raum', 0, .3, { was: 'r_flur' }); const n = k.l(2), w = k.w('Wem'); A(k, 'oma58', FUENF, { blick: [[.1, 96], [1.1, -88]], kopf: [[0, 0], [.45, -34], [1.1, 0]], emo: [[0, 'curious'], [1.0, 'surprised'], [1.3, 'g_nett']], look: [[0, 0, 0], [1.0, 0, -.25]], noblink: k.t > n - .3 ? 1 : undefined, tilt: [[0, 0], [n - .15, 0], [n + .3, 10]], arms: still, lean: [[w - .2, 0], [w + .4, 3]] }); damals(k); });
  // 2b 0,9 s nur das Kind: die Arme sinken ganz langsam, das Laecheln bleibt noch einen Moment stehen und geht dann · kein Ton
  S([2, 'du'], R, { ...fr('rueckhoch'), off: .24 }, k => { k.weg([.8, 1, 'lin']); k.hand(1); du4(k, { emo: [[0, 'joy'], [.4, 'curious'], [.9, 'sad']], arms: [[0, 'up'], [.3, { L: [.36, .55, 'relax'], R: [.36, .55, 'relax'] }], [.95, still]], look: [0, .5], traenen: [[.6, 0], [1.3, .3]] }); damals(k); });
  // 3a Abend: DU liegt im Bett, sieht zur Decke, Traene · Oma sitzt davor auf dem Boden und haelt die Hand · Uhr tickt
  const bett = (k, o) => G.kinderbett(k, o);
  S(3, 'e11_klein_zimmern', { fahrt: 'e11_klein_zimmern_g_bett', tint: '#d9dcff', off: -.1 }, k => { k.weg([0, .7, 'lin']); k.hand(1.3); k.sfx('raum', 0, .35, { was: 'r_uhr' }); bett(k, { emo: 'sad', traenen: .32, traene: 1, oma: 'worried' }); damals(k, .35); });
  // 3b "Sie schon.": es ist hell geworden. DU schlaeft. Oma sitzt noch genauso da, wach
  S([3, 'Sie'], 'e11_klein_zimmer', { fahrt: 'e11_klein_zimmer_g_bett', off: -.12 }, k => { k.weg([.7, 1, 'lin']); k.hand(1.2); k.sfx('raum', 0, .35, { was: 'r_garten' }); bett(k, { emo: 'sleep', oma: 'tired' }); damals(k, .6); });

  // 4 Heute. Oma an der Tuer, nah, sagt es zur Treppe hinunter, nicht zu Becker · Finger am Rahmen · Augen feucht, keine Traene faellt · bei "fremdes" schliesst sie kurz die Augen
  S(4, V, fv('omanah'), k => { k.weg([.2, .95, 'lin']); k.hand(1.1); k.mood('schallplatte'); const d = k.w('Dann'), f = k.w('fremdes'), e = k.le(4); oma(k, { emo: [[0, 'sad'], [d, 'worried'], [f, 'g_zu'], [e + .15, 'sad']], look: [[0, .12, .62], [d - .15, -.35, .25], [d + 1, .1, .6]], pitch: [[0, .2], [d, .08], [d + 1, .24]], traenen: .3, greif: { L: { welt: RAHMEN } }, arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.1, .9, 'relax'] }, lean: .7 * Math.sin(k.wt * 1.8) }); });
  // 5 ZAEHLER eins · Herz schnell · es streckt schon eine Hand nach der Schnur
  S(5, K, { ...fk('zaehler'), off: -.1 }, k => { k.weg([.1, .4, 'lin']); k.hand(1.2); G.platte(k); G.herz(k, .46, .85); G.nebel(k, 1.2); G.fliesen(k, 1, .12); H.baby(k, { welt: [[0, 0, 6.3, Z], [k.d, 0, 6.52, Z, 'lin']], blick: 90, emo: 'laugh', look: [.4, -.5] }); H.ballon(k, { welt: G.BALLON, faden: .8, schatten: 0 }); });
  // 6a Die Hand legt sich ans Gelaender, die Knoechel werden weiss · ganz nah
  S(6, K, fk('gelaender'), k => { k.weg([0, .8, 'lin']); k.hand(1); G.platte(k, .4); G.herz(k, .5, .6); oma(k, { welt: [-.15, -.26, 0], blick: 84, emo: 'determined', look: [0, .6], greif: { R: { welt: [-.5, .27, .635], k: [[0, 0], [.55, 1]] } }, arms: { L: [.12, .9, 'relax'], R: [.3, .5, 'grip', 0, 'front'] } }); });
  // 6b "was sie immer macht": ihr Gesicht, sie atmet ein, schliesst die Augen, die Lippen ueben stumm · auf "vergessen darf" gehen die Augen auf
  S([6, 'Und'], V, { ...fv('omanah'), off: -.08 }, k => { k.weg([.5, 1, 'sanft']); k.hand(1.1); k.mood('schallplatte'); G.herz(k, .56, .5); const v = k.w('vergessen'); oma(k, { emo: [[0, 'worried'], [.5, 'g_sammelt'], [v, 'determined']], look: [0, .5], dy: [[.4, 0], [1.1, -8], [2.0, 0]], arms: still, greif: { R: { welt: [-.5, .16, .72] } }, laute: [[0, 'zu'], [1.3, 'i', .3], [1.55, 'zu'], [2.0, 'e', .3], [2.3, 'zu'], [2.8, 'o', .3], [3.0, 'zu']] }); });
  // 7a Der Fuss geht ueber die Kante. Dieselbe Hoehe wie in 03: Kante, Schuh, erste Kreidezahl. Er setzt auf.
  const T7 = [.55, 1.9];
  S(7, K, { ...fk('fuss'), off: -.35 }, k => { k.weg([0, 1, 'lin']); k.hand(.8); G.platte(k, .45); H.stufe(k, 'omaf', { lauf: [[-9, 0], [.95, -1]], emo: 'determined', ton: .7, tiefe: -.25, greif: { R: { welt: [-.5, .16, .72] } } }); });
  // 7 bis 15: EIN Weg. Oma von vorn, die Kamera weicht vor ihr zurueck. Mit jeder Stufe aufrechter, heller, juenger; das Gesicht vergisst. Rechts von ihr die Fotos: jedes wird dunkel, wenn sie vorbei ist. Musik kommt naeher.
  // Zeiten im Kapitel (aus cli info): Stufe 2 bei 34.6, 3 bei 36.1, 4 bei 39.4, 5 bei 41.0, 6 bei 43.9, 7 bei 44.9, 8 bei 45.7, 9 bei 47.9, 10 bei 48.9
  const WEG = [[32.75, -1], [34.55, -2], [36.1, -3], [39.35, -4], [41.05, -5], [43.85, -6], [44.85, -7], [45.75, -8], [47.95, -9], [48.95, -10]];
  const stueck = (ab, name, u, vol) => S(ab, K, { ...fk(name), off: -.12 }, k => { k.weg(u); k.hand(1.3); G.platte(k, vol); G.herz(k, .62, .45); const t = G.tc(k), o = t - k.t, L = WEG.map(([a, s]) => [a - o, s]); G.fotos(k, G.dunkel(t, WEG)); let st = -1; for (const [a, s] of WEG) if (t >= a) st = s;
    const auf = [[32, 'determined'], [36.6, 'worried'], [41.5, 'g_leer'], [46.2, 'g_nett'], [49.5, 'curious']].map(([a, e]) => [Math.max(0, a - o), e]).filter((e, i, A) => i === A.length - 1 || A[i + 1][0] > 0); H.stufe(k, 'omaf', { lauf: L, ton: .55, leiter: 0, emo: auf, look: [[Math.max(0, 41 - o), 0, .4], [Math.max(.01, 46 - o), 0, .05]], lean: Math.max(0, 3 + st * .4), greif: { R: { welt: G.handlauf(t, WEG) } } }); });
  stueck([7, 'Kind', 2], 'weg1', [0, .5, 'lin'], .5);
  stueck(8, 'weg1', [.5, 1, 'lin'], .6);
  stueck(10, 'weg2', [0, .6, 'lin'], .72);
  stueck(12, 'weg2', [.6, 1, 'lin'], .85);
  stueck(14, 'weg3', [0, .8, 'lin'], 1);
  // 15 "Hoch?" Die letzte Stufe. Eine schoene, wache Frau von sechzig, die nicht weiss, wo sie ist. Sie sieht sich freundlich um. 0,8 s. Kein Witz, kein Klang ausser der Platte.
  S(15, K, { ...fk('unten'), off: -.3 }, k => { k.weg([0, .8, 'lin']); k.hand(1.1); G.platte(k, 1); const e = k.le(15); A(k, 'omaf60', [0, 2.62, Z], { blick: [[0, 88], [e + .15, 88], [e + .8, 55]], arms: still, greif: { R: { welt: G.handlauf(60, WEG), k: [[0, 1], [e + .2, 1], [e + .65, 0]] } }, emo: [[0, 'curious'], [e + .1, 'confused'], [e + .6, 'g_nett']], look: [[0, 0, .1], [e, .7, -.1], [e + .45, -.6, -.1]], kopf: [[e, 0], [e + .35, 22], [e + .8, -10]] }); });
};
