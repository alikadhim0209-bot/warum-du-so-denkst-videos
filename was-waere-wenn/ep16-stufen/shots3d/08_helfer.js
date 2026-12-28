// 08 helfer (Teil G). Oben e16_haus v (Sonne, Flur voll), unten e16_keller f. Oma blaues Punktekleid ohne Krone. Die Platte laeuft durch: unten froehlich laut, oben dumpf. Das Herz wird mit jedem Zaehler schneller.
// Baby (y): 1b 3,75 · 5b unterm Tisch · 9 = drei Meter 4,43 · 12 hinter dem Schlauch der Waschmaschine · 13 = zwei Meter 5,43
// Oma steht die ganze Zeit mit den Fussspitzen VOR der ersten Stufe (y -.3). Erst in 09 geht der Fuss darueber.
module.exports = (S0, T) => {
  const H = require('./_h')(T), G = require('./_teil_g')(T, H), { A, mix, gl } = H, { clamp, P } = T, V = 'e16_haus_v', K = G.K, Z = G.Z, fv = n => ({ fahrt: V + '_g_' + n }), fk = G.fk;
  const TUCH = ['#f1c293', '#e6bb97'];
  const S = (z, set, o, f) => S0(z, set, o, k => { if (set === G.K) G.deko(k); f(k); });   // Schild, Hose und Schuhe auf der Kellertreppe
  const RAHMEN = [.43, .02, 1.05], OMA0 = [.0, -.32, 0], still = { L: [.14, .9, 'relax'], R: [.14, .9, 'relax'] };
  const oben = k => G.platte(k, .3, 'oben');
  const oma = (k, o = {}) => A(k, 'omaf70', OMA0, { blick: 88, arms: still, ...o });

  // 1a Oma tritt an die Kellertuer, bleibt an der Kante stehen · eine Hand sucht den Rahmen · Augen suchen unten, Brauen gehen zusammen · Kamera von der Treppe, steigt ihr entgegen · Schritte, Platte
  S(1, V, fv('oma'), k => { k.weg([0, .7, 'sanft']); k.hand(2.2); oben(k); k.sfx('schritte_flur', .15, .4, { dauer: .8 });
    oma(k, { welt: [[0, .02, -1.0, 0], [.95, ...OMA0, 'out']], legs: [[0, 'walk'], [.95, 'stand']], greif: { L: { welt: RAHMEN, k: [[0, 0], [.8, 0], [1.25, 1]] } }, emo: [[0, 'g_nett'], [1.3, 'curious'], [1.9, 'worried']], look: [[0, 0, 0], [1.1, 0, .7], [1.7, .35, .9]], pitch: [[0, 0], [1.2, .35]], lean: [[0, 0], [1.2, 5]] }); });
  // 1b Ihr Blick: Treppe hinab, unten auf dem hellen Streifen wandert ganz allein ein grosses gelbes T-Shirt; ab "allein" verschwindet es hinter dem Tischtuch · Kreidezahlen · Stoff schleift
  S([1, 'nur'], K, fk('vonoben'), k => { k.weg([0, .8, 'lin']); k.hand(2); oben(k); k.sfx('krabbeln', .2, .35, { dauer: k.d - .3 }); H.baby(k, { welt: [[0, .15, 3.05, Z], [k.d, -.32, 3.95, Z, 'lin']], blick: 112, emo: 'happy' }); });
  // 2 Sie ruft: beugt sich vor, Hand am Mund · Augen weit · der Koerper will los, der Fuss nicht
  S(2, V, { ...fv('omanah'), off: -.15 }, k => { k.weg([.1, .8, 'lin']); k.hand(2.6); oben(k); oma(k, { emo: 'worried', look: [.2, .7], pitch: .25, greif: { L: { welt: RAHMEN } }, arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.02, .02, 'flach', 0, 'front'] }, lean: [[0, 3], [.35, 11]] }); });
  // 3a Der Trichter bebt riesig, Schallringe, der Tonarm wandert auf der Platte, die Limonade im Glas zittert
  S(3, K, fk('trichter'), k => { k.weg([0, 1, 'lin']); k.hand(2 + 1.2 * Math.abs(Math.sin(k.wt * 9))); G.platte(k, 1); H.tonarm(k, H.TONARM(k)); G.schall(k); });
  // 3b Ganz oben in der hellen Tuer, winzig: Oma ruft mit beiden Haenden am Mund. Man sieht sie rufen und hoert nur die Platte
  S([3, 'viel'], K, { ...fk('hoch'), off: -.05 }, k => { k.weg([.2, .8, 'lin']); k.hand(1.8); G.platte(k, 1); A(k, 'omaf70', OMA0, { blick: 88, emo: 'shocked', arms: { L: [.16, .06, 'flach', .03, 'front'], R: [.16, .06, 'flach', .03, 'front'] }, lean: 8, laute: [[0, 'zu'], [.3, 'a'], [.7, 'i'], [1.1, 'zu'], [1.4, 'a'], [1.9, 'zu']] }); });

  // 4 Becker schiebt sich entschlossen ins Bild, krempelt den Aermel, Kinn vor · Oma weicht mit dem Oberkoerper aus, Hoffnung
  S(4, V, { ...fv('becker'), off: -.2 }, k => { k.weg([0, .6, 'lin']); k.hand(2.6); oben(k); oma(k, { welt: [-.74, -.86], blick: [[0, 60], [.5, -10]], emo: [[0, 'worried'], [.8, 'touched']], arms: { L: [-.1, .4, 'flach', 0, 'front'], R: [-.1, .4, 'flach', 0, 'front'] } });
    A(k, 'becker61', [[0, .9, -1.35, 0], [.7, .12, -.62, 0, 'out'], [1.25, .12, -.6, 0], [k.d, .02, -.2, 0, 'an']], { blick: [[0, 140], [.6, 110], [1.2, 92]], kopf: [[0, 0], [.4, -40], [1.2, 0]], legs: [[0, 'walk'], [.7, 'stand'], [1.3, 'walk']], emo: 'determined', arms: [[0, 'walk'], [.6, { L: [-.2, .35, 'fist', 0, 'front'], R: [.1, .55, 'fist', 0, 'front'] }]] }); });
  // 5a Zehn Stufen, zehn Jahre: Becker von vorn, die Braue sinkt mit jeder Stufe, das Haar wird rot, der Schritt leicht · Toene abwaerts, Kreidezahlen
  S(5, K, fk('runter'), k => { k.weg(G.vorher(.12, .188)); k.hand(2.4); G.platte(k); const tk = .188; H.stufe(k, 'becker', { lauf: G.lauf(.12, tk, 0, -10), emo: [[0, 'determined'], [tk * 4, 'neutral'], [tk * 8, 'smile']], look: [[0, 0, .3], [tk * 8, .3, -.1]], stil: 'geht', arms: [[0, 'walk']] }); });
  // 5b Unten: sie sieht sich freundlich um, nach links; rechts unter dem Tischtuch schaut ein gelber Zipfel und eine kleine Hand heraus, zieht sich zurueck · "piept": Kopf faehrt zur Waschmaschine, ihre Lampe blinkt
  S([5, 'Du'], K, fk('tisch'), k => { k.weg([0, .8, 'lin']); k.hand(2); G.platte(k); const p = k.w('piept') - .05; for (const q of [0, .28, .56]) k.sfx('waschmaschine_piept', p + q, .7); 
    // unter dem Tisch: das Tuch liegt wie eine Haube auf dem Baby, nur Gesicht und Haende schauen heraus
    { const m = k.p3(-.83, 4.1, Z), q = m.ppm, BI = .3, HO = .47, X = (x, y) => [m.x + x * q, m.y + y * q], at = .008 * Math.sin(k.wt * 5), bogen = (c, b, o, u) => { c.moveTo(...X(-b, u)); c.bezierCurveTo(...X(-b * 1.02, -o * .62), ...X(-b * .62, -o + at), ...X(0, -o + at)); c.bezierCurveTo(...X(b * .62, -o + at), ...X(b * 1.02, -o * .6), ...X(b, u - .015)); };
      k.draw(c => { c.beginPath(); bogen(c, BI, HO, .05); c.closePath(); c.fillStyle = '#3d2420'; c.fill(); });
      H.baby(k, { welt: [-.8, 4.1, Z], blick: 40, pose: 'haelt', tiefe: -.5, s: .92, emo: [[0, 'happy'], [1.4, 'laugh']], look: [0, -.4] });
      k.draw(c => { const g = c.createLinearGradient(...X(-.5, 0), ...X(.5, 0)); g.addColorStop(0, TUCH[0]); g.addColorStop(1, TUCH[1]); c.save(); c.beginPath(); bogen(c, .43, .72, .06); c.lineTo(...X(BI, .05)); // Haube: aussen in Tuchfarbe, innen frei
        c.bezierCurveTo(...X(BI * 1.02, -HO * .6), ...X(BI * .62, -HO + at), ...X(0, -HO + at)); c.bezierCurveTo(...X(-BI * .62, -HO + at), ...X(-BI * 1.02, -HO * .62), ...X(-BI, .055)); c.closePath(); c.shadowColor = TUCH[1]; c.shadowBlur = .05 * q; c.fillStyle = g; c.fill(); c.restore(); c.lineCap = 'round';
        c.beginPath(); bogen(c, BI, HO, .055); c.strokeStyle = '#2a1a4a'; c.lineWidth = .013 * q; c.stroke(); c.beginPath(); bogen(c, BI + .018, HO + .022, .055); c.strokeStyle = 'rgba(160,110,60,.55)'; c.lineWidth = .008 * q; c.stroke();
        for (const [x, y, u, v] of [[-.32, -.2, -.39, -.4], [-.2, -.47, -.27, -.64], [.02, -.52, .03, -.7], [.21, -.46, .29, -.62], [.33, -.18, .4, -.36]]) { c.beginPath(); c.moveTo(...X(x, y)); c.quadraticCurveTo(...X((x + u) / 2 - .02, (y + v) / 2), ...X(u, v)); c.strokeStyle = 'rgba(150,100,60,.35)'; c.lineWidth = .014 * q; c.stroke(); } }); }
    A(k, 'becker51', [.55, 2.95, Z], { blick: [[0, 95], [.8, 38], [1.4, 38], [p - .1, 62], [p + .3, 2]], emo: [[0, 'smile'], [p + .1, 'surprised'], [p + .5, 'happy']], arms: still, look: [[0, 0, -.1], [p, .8, 0]] }); });
  // 6 Becker nimmt den Korb auf die Huefte, sehr zufrieden, Kinn hoch · hinter ihr krabbelt das T-Shirt von links nach rechts vorbei · Waesche dampft · 0,5 s stehen
  S(6, K, fk('masch'), k => { k.weg([0, .7, 'lin']); k.hand(2); G.platte(k); H.baby(k, { welt: [[0, 1.45, 2.5, Z], [k.d, .62, 2.62, Z, 'lin']], blick: 175, emo: 'happy' }); k.sfx('krabbeln', .3, .3, { dauer: 1.8 });
    A(k, 'becker51', [1.5, 3.3, Z], { blick: 138, hold: { B: { p: 'waeschekorb16', dampf: 1 } }, emo: [[0, 'smile'], [.5, 'proud'], [k.le(6), 'smug']], look: [0, .2], dy: [[0, 10], [.35, 0]] }); });

  // 7 Oben: Becker steht strahlend mit dem Korb in der Tuer · Oma zeigt mit ganzem Arm hinunter · Becker sieht den Korb an, sieht Oma an: es faellt ihr ein
  S(7, V, { ...fv('becker'), off: -.35 }, k => { k.weg([.2, .6, 'lin']); k.hand(2.4); oben(k); const e = k.le(7); oma(k, { welt: [-.72, -.86], blick: [[0, 20], [.3, 40]], emo: 'shocked', arms: [[0, still], [.3, { L: [.1, .4, 'relax'], R: [.7, .3, 'point', 0, 'front'] }]], lean: [[0, 0], [.4, 6]] });
    A(k, 'becker61', [.24, -.42], { blick: -128, hold: { B: { p: 'waeschekorb16', dampf: .8 } }, emo: [[0, 'happy'], [e - .25, 'neutral'], [e + .02, 'shocked']], look: [[0, -.3, 0], [e - .3, 0, .8], [e, -.4, 0]] }); });
  // 8 Der Korb faellt (0,38 s), Waesche huepft, Becker schlaegt beide Haende an die Wangen
  S(8, V, { ...fv('becker'), off: -.08 }, k => { k.weg([.6, 1, 'lin']); k.hand(2.6); oben(k); const f = .22, zF = k.t < f ? .74 : Math.max(0, .74 - 4.905 * (k.t - f) ** 2), l = f + .39; k.sfx('karton', l, .8); k.shake(l, .18, 6); oma(k, { welt: [-.72, -.86], blick: 40, emo: 'worried', arms: still, look: [.6, .3] });
    A(k, 'becker61', [.24, -.42], { blick: -120, emo: [[0, 'shocked'], [1.0, 'worried']], arms: [[0, { L: [-.02, .5, 'platte', 0, 'front'], R: [-.02, .5, 'platte', 0, 'front'] }], [f, 'cheeks']], look: [[0, 0, .6], [.7, -.5, 0]] }); k.prop('waeschekorb16', { welt: [.12, -.74, 0], hoch: zF, dampf: .7, neig: k.t < l ? (k.t > f ? (k.t - f) * 16 : 0) : 6 * Math.exp(-6 * (k.t - l)) * Math.cos((k.t - l) * 22) }); });

  const zaehler = (z, n, y, takt, emo = 'happy') => S(z, K, { ...fk('zaehler'), off: -.1 }, k => { k.weg([.1, .4, 'lin']); k.hand(1.4); G.platte(k); G.herz(k, takt, .75); G.nebel(k); G.fliesen(k, n, .12, .17); H.baby(k, { welt: [[0, 0, y - .12, Z], [k.d, 0, y + .1, Z, 'lin']], blick: 90, emo, look: [.4, -.4] }); H.ballon(k, { welt: G.BALLON, faden: .8, schatten: 0 }); });
  // 9 ZAEHLER drei: gleiches Bodenbild wie in 07
  zaehler(9, 3, 4.43, .72);

  // 10a Beim Baecker: Papa dreht eine Tasche nach der anderen um, legt Schnur, Schraube, Kaugummi auf die Theke · Mama sieht nach draussen in die Sonne · Tageslicht
  S(10, 'baeckerei_a', { fahrt: 'baeckerei_g_papa' }, k => { k.weg([0, .9, 'lin']); k.hand(2.4); k.mood('keine'); k.sfx('raum', 0, .5, { was: 'r_menge' }); const s = k.w('sucht') - .1; A(k, 'mama', [-1.12, .1], { blick: [[0, -35], [s + .8, -35], [s + 1.3, -15]], arms: 'hips', emo: [[0, 'neutral'], [s + .9, 'annoyed']], look: [.5, .2] });
    A(k, 'papa43', [-.28, .1], { blick: [[0, -100], [s, -85]], emo: [[0, 'smile'], [s, 'confused'], [s + 1, 'worried']], arms: [[0, still], [s, { L: [-.02, .72, 'fist', 0, 'front'], R: [.05, .78, 'fist', 0, 'front'] }], [s + .5, { L: [.5, .5, 'open', 0, 'front'], R: [.05, .78, 'fist', 0, 'front'] }], [s + 1, { L: [.1, .2, 'pinz', 0, 'front'], R: [.5, .5, 'open', 0, 'front'] }]], look: [[0, .4, 0], [s, 0, .9]], pitch: [[s - .1, 0], [s + .2, .35]] }); k.sfx('papier', s + .3, .4); k.sfx('stoff', s, .5); });
  // 10b Der Zettel ragt aus dem Skischuh im Flur · Kamera gleitet am Boden heran · vorn unscharf der Schlitten
  S([10, 'Der'], V, { ...fv('skischuhe'), off: -.05 }, k => { k.weg([0, 1, 'sanft']); k.hand(1.8); k.sfx('raum', 0, .5, { was: 'r_flur' }); const p = k.p3(-1.58, -1.225, .318), q = p.ppm; k.draw(c => { c.save(); c.beginPath(); c.rect(p.x - .2 * q, p.y - .3 * q, .4 * q, .328 * q); c.ellipse(p.x + .003 * q, p.y + .028 * q, .05 * q, .012 * q, 0, 0, Math.PI * 2); c.clip(); c.translate(p.x - .004 * q, p.y + .006 * q); c.rotate(-.12 + .02 * Math.sin(k.wt * 1.8)); c.scale(q / 400 * .8, q / 400 * .8); T.P.draw(c, 'zettel16', {}, 0); c.restore(); }); });

  // 11a Der Postbote steht an der Kellertuer, tippt sich an die Stirn: er hat eine Idee, zieht den Stift hinterm Ohr hervor · Oma daneben, Haende gefaltet
  S(11, V, { ...fv('post'), off: -.15 }, k => { k.weg([0, .6, 'lin']); k.hand(2.2); oben(k); oma(k, { welt: [-.78, -.86], blick: -35, emo: 'worried', arms: { L: [-.1, .42, 'flach', 0, 'front'], R: [-.1, .42, 'flach', 0, 'front'] }, look: [.5, -.2] }); A(k, 'post25', [.16, -.6], { blick: [[0, -120], [.7, -75]], emo: [[0, 'determined'], [.5, 'smug']], arms: [[0, still], [.35, 'pointup']], hold: k.t > .35 ? {} : undefined, look: [[0, -.3, 0], [.9, 0, .4]] }); });
  // 11b Seine Hand gross: KIND HOLEN entsteht unter dem Stift · Finger zucken, es kitzelt · Kratzen
  S([11, 'schreibt'], V, { ...fv('post'), blur: 0, off: -.05 }, k => { k.weg([.55, .75, 'lin']); k.hand(2); k.schaerfe(.3, 9); oben(k); const a = .1, e = k.w('holen') + .3, u = clamp((k.t - a) / (e - a)); k.sfx('stift', a, .7, { dauer: e - a }); k.prop('hand16', { at: [900 + 3 * Math.sin(k.wt * 1.7), 600 + 26 * gl(1 - k.t * 3), 640], free: true, shadow: 0, u, stift: k.t < e + .1 ? 1 : 1 - gl((k.t - e - .1) / .3), rot: Math.sin(k.wt * 1.1) * 1.2 }); });
  // 11c Er laeuft die Treppe hinunter: mit jeder Stufe schmaler, die Jacke groesser, er liest immer wieder die Hand · bei "fuenfzehn" laechelt er: Zahnspange
  S([11, 'Er', 2], K, { ...fk('runter'), off: -.1 }, k => { k.weg(G.vorher(.3, .235)); k.hand(2.4); G.platte(k); const tk = .235, f = k.w('fünfzehn'); H.stufe(k, 'post', { lauf: G.lauf(.3, tk, 0, -10), emo: [[0, 'determined'], [1.4, 'curious'], [f + .1, 'joy']], look: [[0, -.2, .8], [.7, 0, .1], [1.3, -.2, .8], [2.2, 0, 0]], arms: { L: [-.05, .3, 'open', 0, 'front'], R: [.2, .85, 'fist'] }, sp: { hand: 1 } }); });
  // 12 Unten: liest die Hand, dreht sie um, sieht sich um, Schultern hoch · hinter dem Schlauch der Waschmaschine grinst das Baby, er sieht genau darueber hinweg · 0,7 s stehen
  S(12, K, fk('schlauch'), k => { k.weg([0, .8, 'lin']); k.hand(1.8); G.platte(k); const i = k.w('Ich'), e = k.le(12); H.baby(k, { welt: [1.9, 4.15, Z], blick: 205, pose: 'haelt', emo: [[0, 'happy'], [i + .5, 'laugh']], look: [-.3, -.5] });
    A(k, 'post15', [.15, 4.5, Z], { blick: [[0, -112], [i, -112], [i + .4, -40], [i + 1.1, -150], [e - .1, -118]], sp: { hand: 1 }, arms: [[0, { L: [-.12, .16, 'open', 0, 'front'], R: [.16, .9, 'relax'] }], [i + .5, { L: [.1, .5, 'open', 0, 'front'], R: [.16, .9, 'relax'] }], [e - .15, 'shrug']], emo: [[0, 'confused'], [i + .4, 'curious'], [e - .1, 'deadpan']], look: [[0, -.2, .5], [i, .7, -.2], [i + .8, -.6, -.2], [e, 0, 0]] }); });
  // 13 ZAEHLER zwei
  zaehler(13, 2, 5.43, .6);

  // 14 Oben: Becker voellig ausser Atem, Haende in die Seiten, platzt heraus · ab "Wegen" kleine wegwerfende Hand · Postbote hinten liest immer noch seine Hand
  S(14, V, { ...fv('oma'), off: -.1 }, k => { k.weg([.2, .9, 'lin']); k.hand(2.2); k.mood('schallplatte'); k.sfx('raum', 0, .4, { was: 'r_flur' }); G.herz(k, .6, .5); const w = k.w('Wegen'); oma(k, { emo: 'worried', look: [[0, .1, .8], [.5, .5, 0], [w, 0, .7]], pitch: .15, greif: { L: { welt: RAHMEN } }, arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.12, .9, 'relax'] } });
    A(k, 'becker61', [-.62, -.82], { blick: 42, emo: [[0, 'furious'], [w, 'annoyed']], arms: [[0, 'hips'], [w, { L: [.02, .74, 'fist'], R: [.45, .3, 'open', .05, 'front'] }]], dy: 5 * Math.sin(k.wt * 7), lean: 4 }); });
  // 15 Oma ganz nah. Sie sieht nicht zu Becker, sie sieht hinunter auf die fuenfte Stufe. Leise. Nichts bewegt sich ausser ihrem Atem. 0,9 s · kein Schnitt, kein Geraeusch
  S(15, V, { ...fv('omanah'), off: -.15 }, k => { k.weg([.55, .75, 'lin']); k.hand(.7); k.mood('schallplatte'); oma(k, { emo: [[0, 'sad'], [k.le(15), 'sad']], look: [.12, .62], pitch: .22, arms: still, lean: .8 * Math.sin(k.wt * 1.7), leben: .5 }); });
};
