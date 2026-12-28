// 17 erntefest (Teil C). Froehliches Fest, das in der letzten Sekunde kippt: Der Baer hoert mitten im Winken auf.
// ANSCHLUSS fuer 18/19/21/25: DU auf dem Hocker (0, 1.7, 1), Koerper -90, Haende auf den Knien, legs 'sitzbank', seat = SITZ.
// JULE steht bei (-1.2, 1.3, 1), Mikro fest_mikro in L (im Bild links) vor dem Mund. Kleidung beider wie cast.js, nichts darueber.
// BAER ueber DU: am Ende H.denk breit .97, hoch .12 (1,6 m hoch); vorher klein (.42 bis .48), bei "Baer" springt er auf .72. Er bleibt stehen mit P.draw(c, 'denkbaer', {}, BAERSTOPP), Pfote halb erhoben.
// MAEDCHEN (1.3, -3.6), Stiefel FE.STIEFEL, Arm R (im Bild rechts von vorn) bis zum Schluss kerzengerade oben.
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), { P, shape, line, ell, rr, smooth, rnd, clamp } = X, { gl, mix } = H, { BUILDS, unitsTall } = require('../../engine/rig.js'), C = require('../cast.js');
  const FA = n => ({ fahrt: 'festplatz_' + n, amb: [1, .94, .86] }), HOCKER = [0, 1.7, 1], JO = [-1.2, 1.3, 1], KI = [1.3, -3.6], BAERSTOPP = .1;
  const sitz = n => { const B = { ...BUILDS[C[n].build || 'teen'], ...(C[n].dims || {}) }; return .46 * unitsTall(B) / (C[n].h || B.h); }, SITZ = sitz('du');
  const KNIE = [-.02, .62, 'relax', 0, 'front', undefined, .55], KNIEE = { L: KNIE, R: KNIE }, frei = (x, y, p) => p.nr === 1 && p.seite === 1 && p.i === 0;
  const MIK = [.1, -.1, 'grip', 0, 'front', undefined, .5], mikro = R => ({ L: MIK, R });

  // ---------- Figuren ----------
  const du = (k, o = {}) => H.A(k, 'du', HOCKER, { blick: -90, legs: 'sitzbank', seat: SITZ, kipp: .2, tiefe: -.3, beine: { L: { vor: .4, aus: 1.15 }, R: { vor: .5 + .05 * Math.sin(k.t * 5), aus: 1.3 } }, arms: KNIEE, emo: 'happy', ...o });
  const jule = (k, o = {}) => H.A(k, 'jule', JO, { blick: -64, hold: { L: 'fest_mikro' }, arms: mikro([.6, .2, 'open']), emo: 'happy', ...o });
  // Arm geht kerzengerade hoch. u 0..1: schraeg am Kopf vorbei, damit das Gesicht frei bleibt; der kurze Kinderarm streckt sich dabei etwas
  const kind = (k, u, o = {}) => { const v = clamp(u, 0, 1.08), B = BUILDS.toddler, l = 1 + 1.25 * v; return H.A(k, 'maedchen', KI, { blick: 90, sp: { ...FE.STIEFEL, dims: { ...B, arm: [B.arm[0] * l, B.arm[1] * l] } }, legs: 'sitzbank', seat: sitz('maedchen'), kipp: .2, tiefe: -.3, schlag: 0, beine: { L: { vor: .4, aus: 1.05 }, R: { vor: .46, aus: 1.1 } }, arms: { L: [-.02 / l, .92 / l, 'relax', 0, 'front', undefined, .5 / l], R: [mix(.05, .63, v) + .3 * Math.sin(Math.PI * clamp(v)), mix(.62, -.81, v), 'flach', 0, v > .3 ? 'mid' : 'front', undefined, mix(.5, -.3, v)] }, tilt: -7 * v, ...o }); };

  // ---------- Bilder ueber DU ----------
  const hell = f => { const a = X.Look.amb; X.Look.amb = null; try { f(); } finally { X.Look.amb = a; } }; // Bilder leuchten selbst: ohne die warme Faerbung der Szene
  const baer = (k, a, breit, o = {}) => H.denk(k, a, { p: 'denkbaer', breit, hoch: .12, farbe: '214,230,255', ...o, mal: (c, b, hh) => hell(() => { c.translate(0, hh / 2); c.scale(hh / 1000, hh / 1000); P.draw(c, 'denkbaer', {}, o.zeit === undefined ? k.t : o.zeit); }) });
  const ente = (c, t) => { // 1000 breit, Ursprung Unterkante Mitte: Badeente unter der Brause
    for (let i = 0; i < 22; i++) { const u = (t * 1.7 + rnd(i)) % 1, x = -50 + (rnd(i + 9) - .5) * (150 + 420 * u); line(c, [[x, -880 + 760 * u], [x + (x + 50) * .05, -810 + 760 * u]], 15, 'rgba(120,196,240,.95)'); }
    line(c, [[330, -60], [360, -1080], [90, -1090]], 62); line(c, [[330, -60], [360, -1080], [90, -1090]], 36, '#aeb8c6'); shape(c, smooth([[-190, -900], [-130, -1010], [-50, -1050], [40, -1010], [100, -900], [-45, -876]]), '#d5dfea', { lw: 18, shW: 24 });
    shape(c, smooth([[-420, -330], [-330, -120], [-120, -20], [150, -20], [330, -130], [430, -400], [270, -330], [110, -350], [-120, -390]]), '#ffd23e', { lw: 20, shW: 60 }); shape(c, ell(-190, -540, 200, 190), '#ffd23e', { lw: 20, shW: 44 });
    shape(c, smooth([[-350, -540], [-470, -520], [-480, -470], [-340, -440], [-290, -480]]), '#ff8a1f', { lw: 16, shW: 14 }); line(c, [[-455, -497], [-340, -490]], 11); shape(c, ell(-250, -590, 28, 38), '#1c0f3a', { lw: 0, sh: false }); shape(c, ell(-242, -604, 11), '#ffffff', { lw: 0, sh: false });
    shape(c, smooth([[-40, -270], [120, -310], [260, -250], [130, -130], [0, -160]]), '#ffbe1f', { lw: 16, shW: 22 }); for (const [x, y, r] of [[-330, -20, 62], [-210, -4, 48], [200, -10, 58], [310, -30, 44], [-40, 0, 40]]) shape(c, ell(x, y, r), '#ffffff', { lw: 13, shW: 12 }); };

  // ---------- Leben auf dem Platz ----------
  const funkeln = k => k.draw(c => { if (!k.q3) return; c.globalCompositeOperation = 'screen'; let n = 0; const K = k.q3.kam, kette = (p, q, m, durch) => { for (let i = 0; i < m; i++) { const u = (i + .5) / m, w = [0, 1, 2].map(j => p[j] + (q[j] - p[j]) * u); w[2] -= durch * 4 * u * (1 - u) + .085; n++; const z = K[9] * (w[0] - K[0]) + K[10] * (w[1] - K[1]) + K[11] * (w[2] - K[2]); if (z < 1.2) continue; const s = k.p3(...w), r = s.ppm * .2, a = .30 + .30 * Math.sin(k.wt * (2 + 2.4 * rnd(n)) + n * 2.4); if (s.x < -r || s.x > 1920 + r || s.y < -r) continue; const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, `rgba(255,222,150,${a})`); g.addColorStop(.3, `rgba(255,205,120,${a * .4})`); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fillRect(s.x - r, s.y - r, 2 * r, 2 * r); } };
    const Y = [-1.6, -8.4, -15.2, -22]; for (let i = 1; i < 4; i++) { kette([-7, Y[i], 4.6], [7, Y[i], 4.6], 22, .55); for (const q of [-1, 1]) kette([q * 7, Y[i - 1], 4.6], [q * 7, Y[i], 4.6], 11, .4); } });
  // Katze von schraeg hinten, sitzt, Ursprung Sohle, 400 = 1 m. wach 0..1: Kopf hoch, Ohren steil. Schaut nach rechts hinten in den Mais
  const katze = (c, t, wach) => { const F = '#4a4358', ty = Math.sin(t * 2.3), hx = 26 + 8 * wach, hy = -168 - 22 * wach;
    const S1 = [[-46, -12], [-120, -4 - 10 * ty], [-150 - 14 * ty, -58 - 16 * ty]]; line(c, S1, 34); line(c, S1, 22, F); shape(c, smooth([[-66, -4], [-74, -58], [-44, -120], [8, -150 - 10 * wach], [48, -118], [58, -50], [60, -4], [0, 4]]), F, { lw: 8, shW: 24 });
    for (const [d, z] of [[-1, 0], [1, .5 * Math.max(0, Math.sin(t * 3.1) - .7)]]) shape(c, smooth([[hx + d * 44, hy - 26], [hx + d * (44 - 14 * z), hy - 82 - 10 * wach + 40 * z], [hx + d * 8, hy - 44]]), F, { lw: 8, shW: 8 }); shape(c, ell(hx, hy, 56, 48), F, { lw: 8, shW: 20 }); shape(c, ell(hx + 50, hy + 14, 20, 16), '#d9cfe0', { lw: 7, sh: false });
    for (const d of [-1, 0, 1]) line(c, [[hx + 56, hy + 12], [hx + 96, hy + 8 + d * 12]], 3); for (const y of [-96, -70, -44]) line(c, [[-62, y], [-40, y + 5], [-22, y + 2]], 8, '#332d42'); shape(c, ell(44, -4, 26, 12), F, { lw: 7, sh: false }); };
  // Lachen und Klatschen, jeder in seinem Takt. kraft 0..1 (Zahl oder Keyframes)
  const klatscht = (p, t) => { const u = Math.abs(Math.sin(t * (8.4 + 1.6 * p.q) + p.q2 * 6)), x = mix(-.34, .06, u); return { L: [x, .28, 'flach', 0, 'front', undefined, .72], R: [x, .24, 'flach', 0, 'front', undefined, .72] }; };
  const lacht = (k, kraft = 1, anteil = .45) => (p, t) => { const s = H.wert(k, kraft) * (.6 + .4 * p.q), w = t * (9 + 3 * p.q2) + p.q * 6; return { squash: .035 * s * Math.sin(w), lean: (p.q3 - .5) * 9 + 3.4 * s * Math.sin(t * (2.2 + p.q) + p.q2 * 6), pitch: -.35 * s * (.5 + .5 * Math.sin(t * 1.9 + p.q * 6)), ...(p.q3 < anteil ? { arms: klatscht(p, t) } : p.q3 > .9 ? { arms: 'mouth' } : {}) }; };
  const FROH = p => p.q > .5 ? 'laugh' : p.q2 > .55 ? 'joy' : p.q3 > .5 ? 'happy' : 'smile';
  // Klang des Festes unter jeder Einstellung, bis der Baer stehen bleibt
  const platz = (k, laut, dauer = k.d) => { k.sfx('r_menge', 0, laut, { dauer }); k.sfx('r_kapelle', 0, laut * .8, { dauer }); };

  // ===== Z1 =====
  // 1 Koerper: Jule holt weit aus wie eine Showmasterin, DU aufrecht auf dem Hocker, Reihen wippen · Haende: Jule Mikro links, rechter Arm schwingt hoch zum Baer; DU auf den Knien · Gesicht: Jule strahlt
  //   neu: Kamera sinkt unter Lichtern und Wimpeln durch den Gang, der Baer winkt · Geraeusche: Kapelle, Menge, Tuba, Jubel
  S(1, 'festplatz_a', FA('a_kran'), k => { k.weg([0, 1, 'lin']); k.hand(3); platz(k, .55); k.sfx('tuba', .05, .5); k.sfx('jubel', .5, .4, { dauer: k.d - .5 }); funkeln(k);
    jule(k, { emo: 'joy', blick: [[0, -80], [1.2, -58]], arms: [[0, mikro([.24, .92, 'relax'])], [.45, mikro([.92, -.5, 'open'])], [1.75, mikro([.95, .1, 'open'])]], lean: [[0, 2], [.5, -6], [1.7, 3]] });
    const a = du(k, { emo: 'happy' }); baer(k, a, .48); FE.menge(k, { hoch: .35, extra: lacht(k, .8, .5) }); FE.lichter(k, 30); });
  // 2 Koerper: 300 wippen, werfen sich zurueck · Haende: viele klatschen, einige halten sich den Mund · Gesicht: lachen, alle Augen nach oben zum Bild
  //   neu: alle von vorn, weisser Schimmer des Baeren auf den ersten Reihen · Geraeusche: Dorf lacht, Klatschen
  S([1, 'Erntefest'], 'festplatz_b', FA('b_saal'), k => { k.weg([0, .8, 'lin']); k.hand(3); platz(k, .5); k.sfx('dorf_lacht', .05, .6, { dauer: k.d }); k.sfx('klatsch', .5, .4); k.sfx('klatsch', 1.1, .35); funkeln(k);
    FE.menge(k, { hoch: .45, emo: FROH, ohne: frei, extra: lacht(k, 1, .55) }); kind(k, 0, { emo: 'smile', arms: KNIEE, look: [0, -.4] }); FE.weiss(k, .16, { von: [960, 1200], r: 1500 }); FE.lichter(k, 24); });
  // 3 Koerper: DU setzt sich gerade hin, ein Fuss wippt · Haende: rechte winkt klein ins Publikum, linke liegt am Knie · Gesicht: stolz, dann ein nervoeses Schlucken
  //   neu: DU winkt, der Baer winkt mit · Geraeusche: Kapelle leiser
  S([1, 'du'], 'festplatz_a', FA('a_zwei'), k => { k.weg([.55, 1, 'lin']); k.hand(3); platz(k, .38); k.sfx('stoff', .3, .25);
    jule(k, { blick: -40, emo: 'happy', arms: mikro([.5, .5, 'open']) });
    const a = du(k, { emo: [[0, 'happy'], [1.0, 'smile']], look: [[0, 0, .1], [.7, .5, .2], [1.2, -.4, .3]], squash: [[0, .02], [.4, -.02]], arms: [[0, KNIEE], [.3, { L: KNIE, R: [.62 + .06 * Math.sin(k.t * 10), -.12, 'open', 0, 'front', undefined, .3, [.7, .8, .1]] }], [1.15, KNIEE]] }); baer(k, a, .42); FE.lichter(k, 22); });
  // 4 Koerper: Buehne von der Seite, am Rand die leere Ecke, vorn sitzt eine Katze mit dem Ruecken zum Fest · Haende: keine · DU und Jule klein im Licht links, bleiben im Bild · neu: gleich hinter der Buehne steht das Feld; die Katze reckt den Kopf hinein, Schwanz schlaegt · Geraeusche: Kapelle gedaempft, Grillen
  S([1, 'Direkt'], 'festplatz_a', FA('a_seite'), k => { k.weg([0, .55, 'lin']); k.hand(3); platz(k, .2); k.sfx('r_grillen', 0, .5, { dauer: k.d });
    jule(k, { arms: [[0, mikro([.5, .4, 'open'])], [.7, mikro([.9, -.2, 'open'])]] }); const a = du(k); baer(k, a, .48); FE.inWelt(k, [7.2, 4.3], c => katze(c, k.t, k.kf([[.7, 0], [1.05, 1]])), { schatten: 1, breit: .2, s: 1.15 }); FE.lichter(k, 34, { hoch: 900 }); });

  // ===== Z2 =====
  // 5 Koerper: Jule beugt sich ins Publikum, dreht sich bei "redest" zu DU · Haende: Mikro links am Kinn, rechte Hand zeigt mit offener Flaeche auf DU · Gesicht: eine Braue hoch, Mund frei
  //   neu: Drehung · Geraeusche: Kapelle ganz leise, Stimme vorn
  S(2, 'festplatz_a', FA('a_jule'), k => { const g = k.w('redest'); k.weg([0, .8, 'lin']); k.hand(3); platz(k, .22); k.sfx('stoff', g, .25);
    const a = du(k, { emo: 'happy', look: [-.6, 0] }); baer(k, a, .42);
    jule(k, { blick: [[g - .1, -78], [g + .5, -38]], emo: [[0, 'curious'], [g + .2, 'smug']], lean: [[0, 5], [g + .4, -2]], arms: [[0, mikro([.35, .6, 'open'])], [g, mikro([.9, .1, 'open'])]] }); FE.lichter(k, 18); });
  // 6 Koerper: DU zuckt zusammen, Schultern hoch, dann breites Kruemelgrinsen · Haende: krallen die Knie · Gesicht: ertappt, Augen zur Seite, nie nach oben
  //   neu: Ente unter der Brause platzt neben dem kleinen Baeren auf; bei "Baer" springt er doppelt so gross davor, die Ente schaut noch am Rand heraus · Geraeusche: Leuchten, Wasser, Plopp
  S([2, 'Dusche'], 'festplatz_a', FA('a_zwei'), k => { const b = k.l(3) - .02; k.weg([.05, .45, 'lin']); k.hand(3); platz(k, .22); k.sfx('leuchten', .06, .4, { dauer: b }); k.sfx('r_dusche', .15, .35, { dauer: k.d - .15 }); k.sfx('plopp', b, .9); k.sfx('boing', b + .05, .3);
    jule(k, { blick: -20, emo: [[0, 'smug'], [.8, 'joy']], arms: { L: [.35, .1, 'grip', 0, 'front', undefined, .8], R: [.24, .9, 'relax'] } });
    const a = du(k, { emo: [[0, 'smile'], [.15, 'shocked'], [b + .15, 'awkward']], look: [[0, -.3, 0], [.3, .7, .2], [b + .2, 0, .15]], squash: [[.08, 0], [.22, -.05], [.5, .02], [b, .03], [b + .15, 0]] });
    const gross = k.kf([[b, 0], [b + .26, 1.07], [b + .4, .97], [b + .52, 1]]); H.denk(k, a, { breit: .66, hoehe: 1.1, hoch: .14, dx: [[b, .1], [b + .28, .3]], an: [[.14, 0], [.36, 1.1], [.48, .97], [.58, 1]], mal: (c, w) => hell(() => { c.translate(0, w * .55); c.scale(-w / 1000, w / 1000); ente(c, k.t); }) });
    baer(k, a, .38 + .34 * gross, { dx: [[.02, 0], [.32, -.62], [b, -.62], [b + .28, -.12]], schein: 0 }); FE.lichter(k, 18); });

  // ===== Z3 =====
  // 7 Koerper: alle biegen sich, einer schlaegt sich aufs Knie · Haende: Knieklopfen, Klatschen · Gesicht: lachen mit geschlossenen Augen · Geraeusche: grosses Lachen, Klaps im Takt
  S([3, 'Alle'], 'festplatz_b', FA('b_links'), k => { k.weg([0, .7, 'lin']); k.hand(4); platz(k, .4); k.sfx('dorf_lacht', 0, 1); k.sfx('kinder_lachen', .25, .4); for (const t of [.25, .6, .95]) k.sfx('klatsch', t, .45);
    const l = lacht(k, 1.3, .4); funkeln(k); FE.menge(k, { hoch: .3, emo: p => p.q > .35 ? 'laugh' : 'joy', extra: (p, t) => { const e = l(p, t); if (p.nr === 1 && p.seite === 0 && p.i === 4) { const u = Math.max(0, Math.cos((t - .25) / .35 * 2 * Math.PI)); return { ...e, emo: 'laugh', lean: 6 + 5 * Math.sin(t * 5), pitch: .3, arms: { L: KNIE, R: [mix(.18, -.02, u), mix(-.12, .62, u), 'flach', 0, 'front', undefined, .55] } }; } return e; } }); FE.weiss(k, .2, { von: [1700, -200] }); FE.lichter(k, 18); });

  // ===== Z4 =====
  // 8 Koerper: Kamera taucht ueber die lachenden Reihen auf das Maedchen zu, sie sitzt still wie eine Eins · Haende: bei "meldet" schiesst ihr Arm hoch und bleibt · Gesicht: ernst, prueft den Baeren; ihr Nachbar sieht erst den Arm, dann sie
  //   neu: Arm, dann Stiefel gross · Geraeusche: Lachen wird leiser, Stoff beim Armheben
  S(4, 'festplatz_b', FA('b_weg'), k => { const m = k.w('meldet'); k.weg([0, 1, 'sanft']); k.hand(3); platz(k, .42); k.sfx('stoff', m, .5); funkeln(k);
    const l = lacht(k, [[0, 1], [3, .45]], .35); FE.menge(k, { hoch: .35, ohne: frei, emo: FROH, extra: (p, t) => p.nr === 1 && p.seite === 1 && p.i === 1 ? { emo: [[0, 'laugh'], [2.3, 'smile'], [3, 'curious']], kopf: k.kf([[2.1, 0], [2.8, -52]]), look: [0, k.kf([[2.1, -.3], [2.9, .3]])], lean: k.kf([[2.1, 0], [2.9, 4]]) } : l(p, t) });
    kind(k, k.kf([[m, 0], [m + .13, -.08], [m + .62, 1.05], [m + .82, 1]]), { emo: [[0, 'neutral'], [2.4, 'curious']], look: [0, -.45], squash: [[m, .03], [m + .45, -.05], [m + .85, 0]] }); FE.lichter(k, 22); });

  // ===== Z5 =====
  // 9 Koerper: Maedchen aufrecht, Arm oben · Haende: linke flach auf dem Knie · Gesicht: voellig sachlich · neu: hinter ihr hoert schon einer auf zu lachen · Geraeusche: Lachen ebbt ab
  S(5, 'festplatz_b', FA('b_maedchen'), k => { k.weg([0, .8, 'lin']); k.hand(2.5); platz(k, .22); funkeln(k);
    const l = lacht(k, [[0, .4], [1.4, 0]], 0); FE.menge(k, { hoch: .3, ohne: frei, emo: p => [[0, 'smile'], [.5 + .8 * p.q, p.q2 > .5 ? 'neutral' : 'curious']], extra: (p, t) => p.nr === 1 && p.i === 1 && p.seite === 1 ? { emo: 'curious', kopf: k.kf([[0, -52], [.8, -20]]) } : l(p, t) });
    kind(k, 1, { emo: 'curious', look: [[0, 0, -.35], [.7, .25, -.45]], tilt: [[0, -7], [.8, -10]] }); FE.lichter(k, 16); });
  // 10 Koerper: ueber ihre Schulter: vorn beugen sich Koepfe zur Seite, um hinter den Baeren zu sehen; Jule laesst den Arm sinken · Haende: ihr Arm steht noch · Gesicht: DUs Laecheln bleibt stehen
  //   neu: der Baer hoert mitten im Winken auf · Geraeusche: Kapelle und Lachen reissen ab, ein Raunen, dann nur Grillen
  S([5, 'Bären'], 'festplatz_a', FA('a_maedchen'), k => { const e = k.le(5), T = e - .05, dau = .34; k.weg([.34, 1, 'lin']); k.hand(2); platz(k, .18, e); k.sfx('dorf_erschrickt', e, .3, { dauer: k.d - e }); k.sfx('r_grillen', e, .55, { dauer: k.d - e });
    const u = clamp((k.t - T) / dau), zeit = k.t < T ? BAERSTOPP - dau / 2 - (T - k.t) : BAERSTOPP - dau / 2 * (1 - u) ** 2;
    jule(k, { emo: [[0, 'joy'], [e, 'neutral']], blick: [[0, -50], [e + .1, -50], [e + .7, -20]], arms: [[0, mikro([.6, .2, 'open'])], [e, mikro([.24, .92, 'relax'])]] });
    const a = du(k, { emo: 'happy', noblink: true }); baer(k, a, .97, { zeit });
    const M = { hoch: .4, ohne: frei, emo: p => [[0, p.q > .4 ? 'happy' : 'smile'], [e - .3 + .5 * p.q, p.q2 > .5 ? 'neutral' : 'curious']], extra: (p, t) => p.nr === 1 && p.i === 1 ? { lean: 16 + 3 * gl(t, e, e + .7) } : ({ lean: (p.q3 - .5) * 6 + (p.q > .45 ? (p.q3 > .5 ? 1 : -1) * 11 * gl(t, e - .1 + .3 * p.q2, e + .5 + .3 * p.q2) : 0) }) };
    FE.menge(k, { ...M, bis: 1 }); kind(k, 1, { emo: 'neutral' }); FE.menge(k, { ...M, ohne: (x, y, p) => p.nr === 1 }); FE.lichter(k, 20); });
};
