// Kapitel 10 "wahrheit" (Teil C). Das Herz der Folge: fast nichts passiert, jede Pause bleibt leer, hinten kein Gag, bis Frau Becker spricht.
// Dass das Brot weg ist, sieht man erst mit DU zusammen: ab "Die Uhr springt" ist kein Fenster zum Garten im Bild, bis Zeile 8.
// Je Einstellung: Koerper · Haende · Gesicht und Blick · neu nach 3 s · Geraeusche · 3D-Technik
module.exports = (S, T) => {
  const H = require('./_h')(T), C = require('./_teil_c')(T, H), { mix, gl } = H, { clamp } = T, B = C.B, FA = 'e14_halt_o', W = q => [q[0] + B[0], q[1] + B[1], q[2] + B[2]];
  const SH = (z, f, fn) => S(z, FA, { fahrt: FA + '_' + f }, k => { if (/^(du|ueber|hocke|raus|schluss)$/.test(f)) { const t = C.tc(k) - 20.9; t < 0 ? C.hausuhr(k, 5, 59, 20 + 40 * clamp(C.tc(k) / 20.9) - k.t) : C.tc(k) > 62 ? C.hausuhr(k, 6, 1, 4) : C.hausuhr(k, 6, 0, Math.min(50, t) - k.t); } if (f !== 'uhr') { const t = C.tc(k), s = t < 20.9 ? 20 + 40 * clamp(t / 20.9) : 0; C.busuhr(k, t < 20.9 ? 5 : 6, t < 20.9 ? 59 : t > 62 ? 1 : 0, t < 20.9 ? s : t > 62 ? 4 + t - 62 : Math.min(50, t - 20.9), { bus: B, sicht: 1 }); } fn(k); }), MU = { L: { p: 'muetze14', s: 1.05 } }, RUHE = { L: [-.15, .72, 'grip', 0, 'front'], R: [-.2, .8, 'relax', 0, 'front'] }, STANGE = [B[0] - 3.72, B[1] + .1, 1.02];
  const papa = (k, o = {}) => C.papaFahrt(k, { bus: B, wer: 'papa', lenkt: false, blick: 84, arms: RUHE, hold: MU, ...o });
  const du = (k, o = {}) => C.duBus(k, { bus: B, arms: { L: [.24, .95, 'relax'], R: [.4, .3, 'fist', 0, 'front'] }, greif: { R: STANGE }, ...o });
  T.EMO && (T.EMO.zu14 = { eyes: 'closed', brow: [2, 22], mouth: 'wavy' });
  const atmet = (k, a = 1) => a * .5 * Math.sin(k.t * 2.6);

  // 1a - · - · Uhr: 5:59 und zwanzig Sekunden, der Sekundenzeiger laeuft · - · tick, Herz · -
  SH(1, 'uhr', k => { k.weg([0, .8, 'lin']); k.hand(1.5); k.mood('keine'); k.sfx('raum', 0, .5, { was: 'r_garten' }); k.sfx('hall', 0, 1, { was: 'trocken' }); k.sfx('herz', 0, 1); C.busuhr(k, 5, 59, 20, { lauf: 1, bus: B }); C.tick(k, .7); });
  // 1b Bild in Schichten: Bus, Zaun, Brot, Haus · - · - · die Kamera gleitet am Zaun vorbei · Herz · Schatten des Brots auf dem Busdach
  SH([1, 'Zwischen'], 'schicht', k => { k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, 1, { was: 'r_garten' }); k.weg([.35, 1, 'sanft']); k.hand(1.5); C.brot(k, { neig: -21.5 }); });
  // 2a DU steht klein vor Papa, Schultern eng · eine Hand an der Stange, die andere zupft am Schlafanzug · sieht zu Boden, dann zu Papa hoch · Papas Ruecken bleibt still · Herz · Brot gross hinter der Scheibe
  SH(2, 'ueber', k => { k.sfx('hall', 0, 1, { was: 'trocken' }); k.sfx('raum', 0, .5, { was: 'r_garten' }); k.weg([0, .7, 'sanft']); k.hand(1.5); C.brot(k, { neig: -21.5 }); du(k, { greif: undefined, arms: { L: [-.1, .62, 'pinz', .02, 'front'], R: [-.1, .66, 'relax', .02, 'front'] }, lean: atmet(k), emo: 'worried', look: [[0, 0, .8], [1.3, 0, -.1]], pitch: [[0, .55], [1.2, .5], [1.6, -.05]] }); papa(k, { weich: 3, hold: undefined }); });
  // 2b Papa wartet: ein kleines, hoffnungsvolles Laecheln, das groesser wird · Haende auf der Muetze · Augen warm auf DU · Brauen gehen einen Hauch hoch · - · -
  SH([2, 'dann'], 'papa', k => { k.weg([.45, .8, 'lin']); k.hand(1.3); papa(k, { lean: 2 + atmet(k), emo: [[0, 'smile'], [.7, 'happy']], look: [0, .1] }); });
  // 2c DU nah: der Mund geht auf, nichts kommt, geht wieder zu; dann holt DU Luft · Finger um die Stange · Blick haelt Papa fest · 0,6 s nichts · Herz lauter · Brot hinter dem Fenster
  // 3, 4 im selben Bild weiter, ohne Schnitt: "Nein." Dann die Wahrheit, ganz schlicht. Schultern sinken.
  SH([2, 'Darin'], 'du', k => { k.weg([.15, .8, 'sanft']); k.hand(1.4); C.brot(k, { neig: -21.5 }); const n = k.l(3), g = k.l(4), e = k.le(4), auf = .55; du(k, { lean: atmet(k), dy: [[0, 0], [n - .55, 0], [n - .15, -7], [n + .3, 0], [e, 0], [e + .5, 5]], emo: [[0, 'worried'], [n - .1, 'determined'], [n + .75, 'sad'], [g, 'neutral'], [e, 'sad']], look: [[0, 0, -.05], [g - .5, 0, .5], [g - .12, 0, -.05]], laute: k.t < n - .02 ? [[0, 'zu'], [auf, 'a', .55], [auf + .42, 'a', .4], [auf + .75, 'zu']] : undefined }); });
  // 5a es bricht heraus: DU laesst die Stange los, beide Haende nach vorn · Brauen hoch, Augen glaenzen · hinten hinter der Scheibe bebt das Brot · leises Knarzen · Brot zittert als 3D-Koerper
  SH(5, 'du', k => { k.weg([.55, 1, 'sanft']); k.hand(2); C.brot(k, { neig: -21.5, beben: [[0, 0], [.5, .5], [2, 1]] }); du(k, { lean: [[0, 0], [.4, 5]], greif: { R: { welt: STANGE, k: [[0, 1], [.2, 0]] } }, arms: [[0, { L: [.24, .95, 'relax'], R: [.4, .3, 'fist', 0, 'front'] }], [.15, { L: [.35, .35, 'open', 0, 'front'], R: [.35, .35, 'open', 0, 'front'] }]], emo: [[0, 'sad'], [.3, 'worried']], traenen: [[0, 0], [2, .3]] }); });
  // 5b Papa hoert zu; das Laecheln geht ganz langsam weg · Haende werden still · Lider sinken, Blick bleibt auf DU · Kopf neigt sich ein wenig · - · -
  SH([5, 'davor'], 'papa', k => { k.weg([.6, .85, 'lin']); k.hand(1.2); papa(k, { lean: atmet(k), emo: [[0, 'smile'], [.35, 'neutral']], look: [0, .1], tilt: [[0, 0], [1.2, 3]] }); });
  // 5c "Sechs Jahre lang." DU leise, Blick faellt · Haende sinken · Traene steht im Auge, laeuft nicht · 0,8 s nichts · - · Gang des Busses dahinter, kein Garten
  SH([5, 'Sechs'], 'dug', k => { k.weg([0, .45, 'sanft']); k.hand(1.3); const e = k.le(5); du(k, { blick: 162, greif: undefined, arms: 'down', lean: atmet(k), dy: [[0, 0], [e, 0], [e + .6, 6]], emo: 'sad', look: [[0, -.2, -.05], [e, -.2, -.05], [e + .15, 0, .8]], pitch: [[0, 0], [e, 0], [e + .5, .45]], traenen: .32 }); });
  // 6a Papa sagt nichts · Haende auf der Muetze · der Blick geht einmal zu Boden und zurueck · Adamsapfel, ein Atemzug · Stille, nur Herz · -
  SH(6, 'papa', k => { k.weg([.75, 1, 'lin']); k.hand(1); papa(k, { lean: atmet(k, 1.4), emo: 'neutral', tilt: 3, look: [[0, 0, .1], [.55, 0, .85], [1.15, 0, .1]], pitch: [[0, 0], [.6, .2], [1.2, .05]] }); });
  // 6b - · - · Uhr: der Sekundenzeiger nimmt die letzten drei Striche, der Minutenzeiger springt auf sechs · - · tick, tick, tock · -
  SH([6, 'Uhr'], 'uhr', k => { k.weg([.5, 1, 'lin']); k.hand(1.2); const j = k.w('sechs') - .02, r = k.t - j, t = r < 0 ? 57 + (r + 3) : r; k.sfx('klack', j, .5); for (const q of [-2, -1]) if (j + q > 0) k.sfx('tick', j + q, .8); C.busuhr(k, r < 0 ? 5 : 6, r < 0 ? 59 : 0, Math.max(0, t), { bus: B }); });
  // 6c, 7 DU klammert sich mit beiden Haenden an die Stange, zieht die Schultern hoch, wartet auf den Schlag · Finger fest · Augen fest zu; nichts; bei "Kein Knack" zittert erst das eine Lid, dann geht es auf · die Haare hoeren auf zu zittern · Herz laut, dann weg, ein Vogel · nur Businneres im Bild
  SH([6, 'Du'], 'dug', k => { k.weg([.2, 1, 'sanft']); k.hand(1.2); const a = k.w('Augen'), z = k.l(7), e = k.le(7), zi = k.t < z ? .45 * Math.sin(k.t * 41) : 0, G = z => ({ welt: [STANGE[0], STANGE[1], z], k: [[0, 0], [.35, 1]] }); k.sfx('herz_schnell', 0, 1); k.sfx('stopp', z - .1, 1, { was: 'herz_schnell' }); k.sfx('raum', z + .1, .8, { was: 'r_garten' });
    du(k, { ort: [-3.56, .41, .36], blick: [[0, 162], [.4, 168]], kopf: [[0, 0], [.4, -4]], greif: { L: G(.98), R: G(.70) }, arms: 'front', lean: zi, dy: [[0, 0], [a, 0], [a + .3, 9], [z + .3, 9], [e + .1, 0]], emo: [[0, 'worried'], [a - .05, 'zu14'], [e - .1, 'worried']], look: [0, 0] }); });

  // 8a DUs Blick durch die Tuerscheibe: Haus im ersten Licht, davor nichts · - · - · Kamera geht bis an die Scheibe · Voegel · Glas, Morgensonne
  SH(8, 'raus', k => { k.weg([0, .95, 'sanft']); k.hand(2); });
  // 8b der leere Rasen: ein grosser Abdruck, der Zettel vom Amt liegt darin und hebt sich im Wind · - · - · - · Voegel, Papier · -
  SH([8, 'Davor'], 'abdruck', k => { k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, 1, { was: 'r_garten' }); k.weg([0, 1, 'sanft']); k.hand(2); k.sfx('papier', .7, .3); });
  // 8c vom Tor den Weg entlang tief hinunter zur Fussmatte: da liegt ein Brot, handgross, mit einem blauen Strich · - · - · es wird erkennbar, dann nah · Voegel · Flug mit echter Parallaxe, Kontaktschatten
  SH([8, 'Doch'], 'matte', k => { k.weg([0, 1, 'sanft']); k.hand(1.6); H.brot(k, 'mo', { farbe: { streif: 1 }, licht: H.LICHT.a, blick: 78, bisse: 0 }); });

  // 9 Papa sieht nach vorn durch die Scheibe, sagt es · Haende auf der Muetze · ganz ruhig, kein Laecheln, ein Mundwinkel · 0,8 s stehen lassen: nur ein Lidschlag · Stille · Morgensonne auf dem Gesicht
  SH(9, 'papav', k => { k.sfx('hall', 0, 1, { was: 'trocken' }); k.sfx('raum', 0, .6, { was: 'r_garten' }); k.weg([.1, .7, 'sanft']); k.hand(1.2); papa(k, { blick: 168, lean: atmet(k), emo: [[0, 'neutral'], [k.le(9) + .25, 'smile']], look: [[0, -.2, .1], [k.le(9) + .3, -.2, .3]] }); });
  // 10 DU, verbluefft, macht einen halben Schritt zu Papa · Haende fragend offen · Brauen zusammen, Augen gross · - · - · im Fenster das Haus, der leere Garten
  SH(10, 'du', k => { k.weg([.3, .7, 'lin']); k.hand(1.4); const w = k.w('warum'); du(k, { greif: { R: { welt: STANGE, k: [[0, 1], [w - .1, 1], [w + .15, 0]] } }, arms: [[0, { L: [.24, .95, 'relax'], R: [.4, .3, 'fist', 0, 'front'] }], [w, { L: [.4, .4, 'open', 0, 'front'], R: [.4, .4, 'open', 0, 'front'] }]], emo: 'confused', lean: [[0, 0], [w, 4]] }); });
  // 11 Papa sieht DU an, fast entschuldigend · eine Hand hebt sich, faellt wieder auf die Muetze · Brauen innen hoch, kleines Laecheln · - · - · -
  SH(11, 'papa', k => { k.weg([.35, .8, 'lin']); k.hand(1.3); const b = k.w('beste'); papa(k, { lean: atmet(k), arms: [[0, RUHE], [.25, { L: RUHE.L, R: [.25, .5, 'open', 0, 'front'] }], [b + .5, RUHE]], emo: [[0, 'neutral'], [b, 'touched']] }); });
  // 12 DU platzt heraus, halb lachend, halb weinend · Arme fallen an die Seiten · Augen glaenzen · 0,5 s · - · -
  SH(12, 'du', k => { k.weg([.55, .95, 'lin']); k.hand(1.6); const v = k.w('vier'), e = k.le(12); du(k, { greif: undefined, arms: [[0, { L: [.4, .4, 'open', 0, 'front'], R: [.4, .4, 'open', 0, 'front'] }], [v + .1, 'down']], emo: [[0, 'worried'], [v, 'touched'], [e + .25, 'sad']], look: [[0, 0, 0], [e + .2, 0, .5]], traenen: .34 }); });
  // 13 Papa steht vom Sitz auf, kommt in den Gang und geht vor DU in die Hocke: gleiche Augenhoehe · eine Hand am Knie · DU sieht zu Boden, dann zu ihm · - · Schritte, Stoff · beide ganz im Bild, hinter ihnen der Garten im Morgenlicht
  const UN = { L: [.2, .74, 'relax'], R: [.2, .74, 'relax'] };
  const PU_ = [1.42, 3.44, .36], DU_ = [-4.4, .55, .36];
  SH(13, 'hocke', k => { k.weg([0, .85, 'sanft']); k.hand(1.4); k.sfx('stoff', .1, .5); k.sfx('schritte_holz', .35, .3); k.sfx('schritte_holz', .85, .3); k.sfx('stoff', 1.35, .5);
    du(k, { ort: DU_, greif: undefined, blick: -8, kopf: [[0, -30], [1.2, -10]], arms: UN, emo: 'sad', look: [[0, 0, .6], [k.w('schlafen'), 0, 0]], traenen: .34 });
    k.actor('papa', { welt: [[0, 1.22, 2.70, .36, 'io'], [.25, 1.22, 2.74, .36, 'io'], [1.25, ...PU_, 'io'], [9, ...PU_]], blick: [[0, 60], [1.0, 70], [1.5, 172]], ruhig: true, legs: [[0, 'walk'], [1.25, 'stand'], [1.45, 'crouch']], arms: [[0, 'walk'], [1.45, { L: [-.1, .75, 'relax', 0, 'front'], R: [-.1, .75, 'relax', 0, 'front'] }]], emo: 'neutral' }); });
  const hockt = (k, o = {}) => k.actor('papa', { welt: PU_, blick: 174, ruhig: true, legs: 'crouch', arms: { L: [-.1, .75, 'relax', 0, 'front'], R: [-.1, .75, 'relax', 0, 'front'] }, ...o });
  const duH = (k, o = {}) => du(k, { ort: DU_, greif: undefined, blick: -6, arms: UN, traenen: .34, ...o });
  // 14a Papa auf einer Hoehe mit DU · Haende ruhig auf dem Knie · spricht leise, sieht dabei kurz auf seine Haende · - · nur Voegel, ganz leise Musik ab hier · -
  SH(14, 'hpapa', k => { k.weg([0, .6, 'sanft']); k.hand(1.2); hockt(k, { lean: atmet(k), emo: 'neutral', look: [[0, 0, .1], [k.w('bin') - .1, 0, .75], [k.w('weg') + .3, 0, .1]], pitch: [[0, 0], [k.w('bin') - .1, 0], [k.w('bin') + .2, .22], [k.w('weg') + .6, 0]] }); });
  // 14b DU hoert zu; das Kinn zittert · Haende halten den Schlafanzug · Augen fuellen sich · eine Traene loest sich · - · -
  SH([14, 'Und'], 'hdu', k => { k.weg([0, .6, 'sanft']); k.hand(1.2); duH(k, { lean: atmet(k), emo: [[0, 'sad'], [k.w('schon') + .3, 'touched']], traenen: [[0, .34], [1.2, .5], [4, .55]] }); });
  // 15 Papa: "die waren fuer dich." · hebt eine Hand und legt sie DU auf die Schulter (Hand geht aus dem Bild) · Augen glaenzen, warmes Laecheln, 0,6 s stehen lassen · - · Musik ganz leise · -
  SH(15, 'hpapa', k => { k.weg([.55, 1, 'sanft']); k.hand(1); k.mood('m_warm2'); const w = k.w('waren'); hockt(k, { lean: atmet(k), emo: [[0, 'neutral'], [w, 'touched']], arms: [[0, { L: [-.1, .75, 'relax', 0, 'front'], R: [-.1, .75, 'relax', 0, 'front'] }], [w - .1, { L: [-.1, .75, 'relax', 0, 'front'], R: [.15, .3, 'open', 0, 'front', undefined, .7] }]], traenen: .3 }); });
  // 15b DU macht einen Schritt und faellt Papa um den Hals; Papa schliesst die Arme · beide Haende auf dem Ruecken des anderen · Augen zu · - · Stoff · -
  const UM = [-3.93, .50, .36], arm = (k, o = {}) => { hockt(k, { arms: 'hug', emo: 'calm', lean: 3, ...o.p }); du(k, { ort: UM, greif: undefined, blick: 0, arms: 'hug', emo: 'calm', lean: 5, tiefe: -.2, traenen: .4, ...o.d }); };
  SH([15, 'dich'], 'hocke', k => { k.weg([.5, .95, 'sanft']); k.hand(1.2); const s = k.le(15) + .22; k.sfx('stoff', s + .25, .5); hockt(k, { arms: [[0, { L: [-.1, .75, 'relax', 0, 'front'], R: [.15, .3, 'open', 0, 'front', undefined, .7] }], [s + .15, 'hug']], emo: [[0, 'touched'], [s + .4, 'calm']], lean: [[0, 0], [s + .3, 3]] });
    du(k, { greif: undefined, ort: UM, welt: [[0, B[0] - 4.4, B[1] + .55, .36], [s, B[0] - 4.4, B[1] + .55, .36, 'io'], [s + .42, B[0] + UM[0], B[1] + UM[1], .36, 'io']], blick: -6, legs: [[0, 'stand'], [s, 'walk'], [s + .42, 'stand']], arms: [[0, UN], [s + .05, 'hug']], emo: [[0, 'touched'], [s + .3, 'calm']], lean: [[0, 0], [s + .3, 5]], tiefe: -.2, traenen: .4 }); });

  // 16 Frau Becker beugt sich vom Sitz in den Gang, hoeflich · Einkaufsnetz auf dem Schoss · Brauen hoch, sachlich, sieht nach vorn · blinzelt · Netz raschelt · der ganze Bus hinter ihr, leer
  SH(16, 'becker', k => { k.weg([.2, .9, 'lin']); k.hand(2); const e = k.le(16); C.becker(k, { bus: B, welt: [B[0] - 2.9, B[1] + .53, .45], tilt: [[0, 0], [.4, 15], [e + .3, 15]], lean: [[0, 0], [.4, 20], [e + .3, 20]], dx: [[0, 0], [.4, 60], [e + .3, 60]], blick: 184, emo: [[0, 'neutral'], [.3, 'curious'], [e + .12, 'deadpan']], look: [0, 0] }); });
  // 17 Papa ueber DUs Schulter: "Gleich." Augen noch zu, dann auf; sieht zum Fenster hinaus · Arme bleiben um DU · Stirn runzelt sich ehrlich erstaunt · 0,6 s suchender Blick · - · -
  SH(17, 'schuppen', k => { k.weg([0, .9, 'sanft']); k.hand(1.3); const w = k.w('Wo'), e = k.le(17); arm(k, { p: { emo: [[0, 'calm'], [w - .3, 'neutral'], [w + .2, 'think']], look: [[0, 0, 0], [w - .25, .5, 0], [e + .1, -.7, -.15], [e + .35, .6, .1]], kopf: [[0, -30], [w - .2, -30], [w + .35, -44]], tiefe: -.15 }, d: { tiefe: .12, traenen: .3 } }); });
  // 18a - · - · Uhr: 6:01, laeuft weiter · - · tick · -
  SH(18, 'uhr', k => { k.weg([.1, .7, 'lin']); k.hand(1.4); C.busuhr(k, 6, 1, 2, { lauf: 1, bus: B }); C.tick(k, .4); });
  // 18b Totale im Gang: unten die beiden, umarmt, oben die Uhr; Papa sieht nicht hin, er drueckt DU nur fester · Hand streicht einmal ueber den Ruecken · Augen zu · Sonne steigt, Licht wird waermer · Voegel, Musik · Staub im Licht
  SH([18, 'Papas'], 'schluss', k => { k.weg([.25, 1, 'sanft']); k.hand(1.6); arm(k, { p: { lean: 3 + atmet(k), welt: [1.38, 3.56, .36], dreh: -82, tiefe: .25 }, d: { lean: 5 + atmet(k), welt: [B[0] + UM[0], B[1] + UM[1] - .08, .36], dreh: 82, tiefe: -.3, traenen: .3 } }); });
};
