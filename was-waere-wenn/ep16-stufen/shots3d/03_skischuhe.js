// 03 skischuhe (Teil F). Keller e16_keller_g (Geruempel), Flur e16_haus_t. Papa: Karohemd, gelber Zettel auf der Brust (da steht alles drauf, er sieht nie hin). Kein Schild an der Wand.
// Oma: gruene Jacke, die Fuesse bleiben genau vor der ersten Stufe (Schwelle y 0). DU: T-Shirt, Jeans, Turnschuhe.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, mix, gl } = H, { shape, line, rr, clamp, shade, P } = T, HA = require('../../engine/haende.js');
  const FL = 'e16_haus_t', K = 'e16_keller_g', fl = { fahrt: 'e16_haus_t_tot' }, fk = n => ({ fahrt: 'e16_keller_' + n + '_g' }), Z = -2.2;
  // Taucherflossen: das zweite Paar
  P.reg('flossen03', c => { for (const [x, w, f] of [[-34, -.1, '#f2c230'], [34, .1, '#f7cf4a']]) { c.save(); c.translate(x, 0); c.rotate(w); shape(c, p => { p.moveTo(-15, -58); p.quadraticCurveTo(-24, -100, -36, -150); p.quadraticCurveTo(-18, -166, 0, -156); p.quadraticCurveTo(18, -166, 36, -150); p.quadraticCurveTo(24, -100, 15, -58); p.closePath(); }, f, { lw: 7, shW: 14 }); for (const d of [-1, 0, 1]) line(c, [[d * 6, -66], [d * 17, -142]], 5, '#c98f1c'); shape(c, rr(-22, -64, 44, 62, 18), '#2b3a5c', { lw: 7, shW: 12 }); shape(c, rr(-12, -30, 24, 20, 9), '#131a30', { lw: 4, sh: false }); c.restore(); } });
  HA.TRAGEN.flossen03 = { p: 'flossen03', M: [130, 110, 60], wie: 'seite' };
  P.reg('koffer03', (c, o) => { const f = o.farbe || '#b8472f'; line(c, [[-24, -124], [-20, -142], [20, -142], [24, -124]], 16); line(c, [[-24, -124], [-20, -142], [20, -142], [24, -124]], 8, '#5a3a24'); shape(c, rr(-104, -128, 208, 128, 14), f, { lw: 8, shW: 26 }); for (const x of [-62, 62]) { shape(c, rr(x - 9, -128, 18, 128, 2), '#6b4326', { lw: 5, sh: false }); shape(c, rr(x - 13, -84, 26, 20, 4), '#e9c65c', { lw: 4.6, sh: false }); } for (const [x, y] of [[-104, -128], [80, -128], [-104, -24], [80, -24]]) shape(c, rr(x, y, 24, 24, 7), shade(f, -.35), { lw: 5, sh: false }); });
  HA.TRAGEN.koffer03 = { p: 'koffer03', M: [208, 128, 60], wie: 'seite' };
  P.reg('stehlampe03', c => { shape(c, rr(-46, -16, 92, 16, 7), '#6b4326', { lw: 6, sh: false }); line(c, [[0, -14], [0, -470]], 20); line(c, [[0, -14], [0, -470]], 10, '#c99a4a'); shape(c, p => { p.moveTo(-46, -600); p.lineTo(46, -600); p.lineTo(94, -462); p.lineTo(-94, -462); p.closePath(); }, '#e8a04a', { lw: 8, shW: 26 }); for (let x = -84; x < 90; x += 21) line(c, [[x, -458], [x, -438]], 7, '#c4552f'); });
  const papa = (k, o) => H.stufe(k, 'papa', { ...o, sp: { zettel: 1 } });
  const papaA = (k, n, w, o) => A(k, n, w, { ...o, sp: { zettel: 1 } });
  const fallen = (k, was, p, t0, h = .72) => { const u = k.wt - t0; if (u < 0) return; k.prop(was, { welt: p, hoch: Math.max(0, h - 4.9 * u * u) }); };
  const FALL = Math.sqrt(.72 / 4.9), SKI = [-.62, -.66], FLO = [.62, -.6], PLATZ = [-.92, 2.78, -2.2];

  // 1a Koerper: Papa kommt aus der Wohnung, marschiert zur Kellertuer · Haende: tippt auf den Zettel an der Brust · Gesicht: ein Mann mit Plan
  S(1, FL, fl, k => { k.mood('m_verspielt'); k.sfx('r_flur', 0, .22, { dauer: k.d }); k.weg([0, .35, 'lin']); k.hand(3); H.schritte(k, 'schritte_flur', .85, 2.1, .36, .4); k.sfx('papier', .25, .3);
    papaA(k, 'papa', [[0, 1.3, -.62], [.75, 1.3, -.62], [2.05, .12, -.5, 'lin']], { blick: [[0, -120], [.75, -165], [2.0, -190]], legs: [[0, 'stand'], [.8, 'walk']], arms: [[0, { L: [.14, .9, 'relax'], R: [-.25, .3, 'point', 0, 'front'] }], [.8, 'walk']], emo: [[0, 'smug'], [.8, 'determined']], look: [[0, 0, .1], [.8, .3, .1]] }); });
  // 1b/2a Koerper: zehn Stufen hinunter, jede ein Ruck juenger · Haende: Finger hoch (was war das noch?), dann beide leer, dann nichts mehr · Gesicht: Plan, Zweifel, leer, gute Laune · neu: mit jeder Stufe mehr Haare · 3D: Kamera weicht vor ihm die Treppe hinunter
  const TR = [[2.2, 0], [3.0, -1], [3.75, -2], [4.95, -3], [5.55, -4], [6.15, -5], [6.75, -6], [7.35, -7], [7.95, -8], [8.5, -9], [9.05, -10]], weg = L => L.map(([t, s]) => [Math.max(0, t), -s / 10, 'lin']);
  S([1, 'Denn'], K, fk('k03_treppe'), k => { const o = k.l(1) + 0, L = TR.map(([t, s]) => [t - 2.2 + (s ? 0 : -.1), s]); k.sfx('r_keller', 0, .35, { dauer: k.d }); k.weg(weg(L)); k.hand(2.2); k.prop('skischuhe16', { welt: PLATZ });
    papa(k, { lauf: L, blick: 90, ton: .55, leiter: 1, emo: [[0, 'determined'], [2.5, 'neutral'], [3.6, 'confused'], [5.2, 'neutral'], [6.0, 'smile']], look: [[0, 0, .4], [2.6, .5, -.2], [4.2, -.5, -.3], [5.3, 0, .1]],
      arms: [[0, 'walk'], [2.7, { L: [.62, -.12, 'point', 0, 'front'], R: [.14, .9, 'relax'] }], [4.2, { L: [.5, .42, 'open', 0, 'front'], R: [.5, .42, 'open', 0, 'front'] }], [5.6, 'walk']] }); });
  // 2b Koerper: steht im Keller, dreht sich einmal ganz herum · Gesicht: freundlich, leer · Glühbirne ueber ihm
  S([2, 'Unten'], K, fk('tot'), k => { k.weg([0, .7, 'lin']); k.hand(2.5); k.sfx('schritte_stein', .1, .35); k.sfx('schritte_stein', 1.1, .3);
    papaA(k, 'papa33', [.05, 4.75, Z], { blick: [[.15, 60], [2.1, -95]], emo: [[0, 'curious'], [1.7, 'confused']], look: [[0, .5, -.2], [1.0, -.6, -.1], [1.9, 0, 0]], arms: [[0, 'down'], [.7, { L: [.4, .75, 'open'], R: [.4, .75, 'open'] }]] }); });
  // 2c Koerper: sieht an sich hinunter, genau auf den Zettel, sieht wieder hoch, zuckt mit den Schultern
  S([2, 'was'], K, fk('k03_papa'), k => { k.weg([0, .4, 'lin']); k.hand(2); k.prop('skischuhe16', { welt: PLATZ }); papaA(k, 'papa33', [0, 3.9, Z], { blick: 82, emo: [[0, 'neutral'], [.9, 'smile']], look: [[0, .35, 1], [.8, 0, 0]], pitch: [[0, .2], [.2, 1.1], [.75, 1.1], [1, 0]], arms: [[0, { L: [.14, .9, 'relax'], R: [-.1, .42, 'pinz', 0, 'front'] }], [.85, 'shrug']] }); });
  // 3 Koerper: bueckt sich, hebt die Skischuhe ins Bild · Haende: beide am Schaft · Gesicht: hochzufrieden
  S(3, K, fk('k03_papa'), k => { k.weg([.45, .9, 'lin']); k.hand(2); const a = .42; k.sfx('skischuhe', a, .6); papaA(k, 'papa33', [0, 3.9, Z], { blick: 82, lean: [[0, 0], [.32, 20], [.5, 18], [.85, -3]], dy: [[0, 0], [.35, 70], [.5, 70], [.85, 0]], emo: [[0, 'curious'], [.75, 'joy']], look: [[0, 0, 1], [.8, 0, .5], [1.2, 0, 0]], arms: 'down', ...(k.wt > a ? { hold: { B: 'skischuhe16' } } : {}) }); });

  // 4/5 Koerper: kommt die letzten Stufen hoch, drei Rucke aelter, bleibt stehen, es faellt ihm ein · Haende: Skischuhe fallen, Hand klatscht an die Stirn · Ton: Skischuhe, Klatsch
  const klatsch = (t0, beide) => [[t0 + .05, 'down'], [t0 + .3, beide ? 'face' : { L: [-.02, -.92, 'flat', 0, 'front'], R: [.2, .85, 'relax'] }]];
  S(4, FL, fl, k => { k.weg([.35, .6, 'lin']); k.hand(3); const m = k.l(5), f = m + .02; k.sfx('r_flur', 0, .22, { dauer: k.d }); k.sfx('skischuhe', f + FALL, .75); k.sfx('klatsch', f + .3, .6); k.shake(f + FALL, .12, 4);
    if (k.wt < f) papa(k, { lauf: [[-.1, -3], [.35, -2], [.8, -1], [1.25, 0]], x: 0, blick: -88, nach: [f - .05, .0, -.62, 0], hold: { B: 'skischuhe16' }, arms: 'down', emo: [[0, 'happy'], [.85, 'neutral'], [1.4, 'curious']], look: [[0, 0, 0], [1.4, .3, -.2]] });
    else papaA(k, 'papa', [0, -.62], { blick: -88, emo: [[0, 'shocked'], [f + .55, 'annoyed'], [k.le(5) + .1, 'deadpan']], arms: klatsch(f), look: [[0, 0, 0], [k.le(5) + .1, -.4, .8]], squash: [[f, 0], [f + .3, .1], [f + .5, 0]] });
    fallen(k, 'skischuhe16', [mix(0, SKI[0], gl((k.wt - f) / FALL)), mix(-.8, SKI[1], gl((k.wt - f) / FALL))], f); });
  // 6a dreht um und ist weg  6b dieselbe Treppenfahrt, viermal so schnell, die Toene purzeln
  S(6, FL, fl, k => { k.weg([.6, .66, 'lin']); k.hand(3); k.prop('skischuhe16', { welt: SKI }); papa(k, { stil: 'rennt', vor: [.06, 0, -.62, 0], lauf: [[.3, 0], [.5, -1]], ton: .5, leiter: 0, blick: [[0, -88], [.22, 88]], emo: 'determined' }); });
  S([6, 'noch'], K, fk('k03_treppe'), k => { const L = Array.from({ length: 11 }, (_, i) => [i * .1 - .05, -i]); k.weg([[0, 0], [.97, 1, 'lin']]); k.hand(4); papa(k, { stil: 'rennt', lauf: L, blick: 90, ton: .5, leiter: 1, emo: [[0, 'determined'], [.4, 'neutral'], [.75, 'happy']] }); });
  // 7 dasselbe Bild noch einmal, schneller: hoch, Flossen fallen, beide Haende vors Gesicht · neu: im Flur stehen jetzt zwei Paar Dinge
  S(7, FL, { ...fl, off: -.36 }, k => { k.weg([.6, .85, 'lin']); k.hand(3); const m = k.l(7), f = m + .06; k.sfx('ablegen', f + FALL, .7); k.sfx('klatsch', f + .28, .75); k.shake(f + FALL, .12, 4); k.prop('skischuhe16', { welt: SKI });
    if (k.wt < f) papa(k, { stil: 'rennt', lauf: [[-.1, -2], [.05, -1], [.2, 0]], nach: [f, 0, -.62, 0], blick: -88, ton: .5, leiter: 0, hold: { B: 'flossen03' }, arms: 'down', emo: [[0, 'happy'], [.25, 'curious']] });
    else papaA(k, 'papa', [0, -.62], { blick: -88, emo: [[0, 'shocked'], [f + .6, 'strain'], [k.le(7) + .05, 'tired']], arms: [...klatsch(f, 1), [k.le(7) + .05, 'down']], look: [[0, 0, 0], [k.le(7) + .1, .4, .8]], squash: [[f, 0], [f + .28, .13], [f + .5, 0]] });
    fallen(k, 'flossen03', [mix(0, FLO[0], gl((k.wt - f) / FALL)), mix(-.8, FLO[1], gl((k.wt - f) / FALL))], f); });
  // 8a Papa zwischen lauter Kellersachen, haelt noch einen Koffer, keine Marmelade · Blick wandert ueber den Haufen
  S(8, FL, fl, k => { k.weg([.85, 1, 'lin']); k.hand(2.5); k.prop('stehlampe03', { welt: [-.95, -.35] }); k.prop('koffer03', { welt: [1.0, -.42] }); k.prop('koffer03', { welt: [1.03, -.44], hoch: .37, farbe: '#3f8f86' }); papaA(k, 'papa', [0, -.62], { blick: -88, hold: { B: { p: 'koffer03', farbe: '#d99a35' } }, emo: [[0, 'tired'], [.9, 'deadpan']], look: [[0, -.7, .7], [.75, .7, .6], [1.35, 0, 0]] }); k.prop('skischuhe16', { welt: SKI }); k.prop('flossen03', { welt: FLO }); });
  // 8b Unten: er steht mit dem Ruecken genau vor vierzig Glaesern Marmelade und gruebelt · neu: er sieht sich um, zuckt, sieht wieder weg
  S([8, 'und'], K, fk('k03_regal'), k => { k.weg([0, .8, 'lin']); k.hand(2); k.sfx('r_keller', 0, .35, { dauer: k.d }); const w = k.w('was'); papaA(k, 'papa33', [-1.75, 3.45, Z], { blick: [[0, 5], [w, -8]], arms: [[0, 'think'], [w + .55, 'shrug']], emo: [[0, 'think'], [w + .55, 'smile']], look: [[0, .5, -.7], [w - .1, -.8, -.1], [w + .5, 0, 0]], tilt: [[0, 5], [w, -4]] }); });

  // 9 Frau Becker, dreimal dieselbe Kamera, dreimal derselbe Korb: morgens, mittags, abends. Beim dritten Mal dampft die Waesche schon · Haende: Korb an beiden Seiten · Gesicht: summt zufrieden
  // Dampf ueber dem Korb: weiche Ballen steigen, werden breiter und duenner
  const dampf = (k, w, kraft) => { if (!kraft) return; const a = k.p3(...w); k.draw(c => { for (let i = 0; i < 9; i++) { const u = (k.t * .55 + i / 9) % 1, r = a.ppm * (.05 + .13 * u), x = a.x + a.ppm * (.2 * Math.sin(i * 2.4) + .05 * Math.sin(k.t * 2 + i * 1.7)), y = a.y - a.ppm * .62 * u, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${.8 * kraft * Math.sin(Math.PI * Math.pow(u, .7))})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }); };
  const wasch = (ab, i, u) => S(ab, K, { ...fk('k03_wasch'), ...(i === 2 ? { tint: '#ffdcbc' } : i === 0 ? { tint: '#eaf2ff' } : {}) }, k => { k.weg(u); k.hand(2.5); H.schritte(k, 'schritte_stein', .05, .75, .28, .4); if (i) k.sfx('waschmaschine_piept', .05, .45); if (!i) k.sfx('summen', .1, .35, { dauer: 1 }); if (i === 2) k.sfx('zisch', .3, .25);
    const v = clamp(k.wt / .75), bx = mix(1.72, 1.42, v), by = mix(1.98, 2.74, v); // nahe Hand sitzt an der Korbkante
    A(k, 'becker51', [[0, 1.72, 1.98, Z], [.75, 1.42, 2.74, Z, 'lin']], { greif: { R: { welt: [bx - .24, by + .12, Z + .8] } }, blick: [[0, 112], [.6, 116], [1.0, 142]], legs: [[0, 'walk'], [.8, 'stand']], hold: { B: { p: 'waeschekorb16', voll: 1 - i * .12, dampf: [0, .45, 1][i] } }, emo: ['happy', 'smile', 'neutral'][i], look: [[0, 0, .2], [.9, 0, .6]] }); dampf(k, k.wt < .75 ? [mix(1.72, 1.42, k.wt / .75) - .2, mix(1.98, 2.74, k.wt / .75) + .2, Z + 1.02] : [1.2, 2.92, Z + 1.02], [0, .35, 1][i]); });
  wasch(9, 0, [0, .3, 'lin']); wasch([9, 'dreimal'], 1, [.3, .6, 'lin']); wasch([9, 'Immer'], 2, [.6, 1, 'lin']);
  // 10 Koerper: Korb vor dem Bauch, Kopf vor · Gesicht: empoert, sucht den Schuldigen links und rechts · Pointe: ihre eigene Waesche dampft ihr ins Gesicht
  S(10, K, fk('k03_becker'), k => { k.weg([0, .9, 'lin']); k.hand(2); const e = k.le(10), h = k.w('hier'); A(k, 'becker51', [1.5, 2.7, Z], { blick: [[0, 128], [h, 150]], hold: { B: { p: 'waeschekorb16', dampf: 1 } }, emo: [[0, 'annoyed'], [h, 'angry'], [e + .1, 'deadpan']], look: [[0, 0, .8], [.5, .5, 0], [h, 0, .7], [e, -.8, 0]], lean: [[0, 0], [.4, 5], [e, 0]] }); dampf(k, [1.3, 2.92, Z + 1.02], 1); });

  // ---- Oma ---- Fusspunkt (0, -.16, 0), Schuhspitzen an der Schwelle y 0. Hand am Rahmen (.42, .1, 1.05). Beides kommt in 09 wieder.
  const RAHMEN = [.42, .1, 1.05], oma = (k, o = {}) => H.stufe(k, 'oma', { lauf: [[-9, 0]], blick: 88, arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.14, .9, 'relax'] }, greif: { L: { welt: RAHMEN } }, ...o });
  // 11a Koerper: steht in der Tuer, sieht die Treppe hinunter · eine Hand am Rahmen · Licht im Ruecken
  S(11, K, fk('k03_oma'), k => { k.weg([0, .6, 'lin']); k.hand(1.8); k.sfx('r_keller', 0, .3, { dauer: k.d }); oma(k, { emo: [[0, 'neutral'], [1.4, 'worried']], look: [[0, 0, .3], [1.0, 0, .75]] }); });
  // 11b SCHLUESSELBILD: der Schuh genau vor der ersten Stufe. Er hebt sich, schiebt sich zwei Fingerbreit ueber die Kante, haelt, geht zurueck an dieselbe Stelle
  S([11, 'Wenn'], K, fk('k03_fuss'), k => { k.weg([0, 1, 'lin']); k.hand(.8); const u = k.kf([[0, 0], [.7, 0], [1.25, 1], [1.95, 1], [2.45, 0]]); k.sfx('stoff', .8, .3); k.sfx('schritte_flur', 2.42, .3);
    oma(k, { emo: 'worried', look: [0, .8], bein: B => { const g = B.tw * .27; return { L: [-g * .7, 0, 0, 0], R: [g * .7, 14 * u, 26 * u, -9 * u], hip: B.leg * .03 }; } }); });
  // 12 Koerper: Oma nah, sagt ihre Liste zur Treppe hinunter, nickt im Takt · der Einkaufszettel in der freien Hand · neu: Frau Becker greift von hinten zu und geht mit dem Zettel; Oma sagt weiter auf
  S(12, K, fk('k03_omanah'), k => { k.weg([0, .9, 'lin']); k.hand(1.4); const m = k.w('Milch', 2), n = m + .35, weg = k.wt > n; k.sfx('papier', n, .5); k.sfx('schritte_flur', m - .7, .3);
    A(k, 'becker', [[0, -1.05, -1.1, 0], [m - .75, -1.05, -1.1, 0], [m - .1, -.82, -.72, 0], [n + .35, -.82, -.72, 0], [n + 1.2, -1.15, -1.25, 0]], { blick: [[0, 40], [n + .3, 40], [n + .7, 200]], legs: [[0, 'stand'], [m - .75, 'walk'], [m - .1, 'stand'], [n + .35, 'walk']], emo: 'smile', look: [0, .4], arms: [[0, 'down'], [m - .15, 'down']], greif: { L: { welt: [-.44, -.25, .76], k: [[m - .2, 0], [n - .08, 1], [n + .15, 1], [n + .45, 0]] } }, ...(weg ? { hold: { L: { p: 'zettel' } } } : {}) });
    oma(k, { emo: [[0, 'neutral'], [n + .1, 'determined']], look: [[0, 0, .5], [n, -.5, .1], [n + .5, 0, .5]], pitch: [[0, .1], [k.w('Eier'), .3], [k.w('Butter'), .1], [m, .3], [k.w('Eier', 2), .1], [k.w('Butter', 2), .3]], arms: { L: [.3, .4, 'grip', 0, 'front'], R: weg ? [.05, .45, 'relax', 0, 'front'] : [.42, .28, 'pinz', 0, 'front'] }, ...(weg ? {} : { hold: { R: { p: 'zettel' } } }) }); });

  // 13a im Flur: DU steht neben Oma, zeigt die Treppe hinunter · Oma sieht zu DU, die Hand bleibt am Rahmen, die Fuesse bleiben an der Schwelle
  const DX = -.24, OX = .16, du1 = (k, o) => H.stufe(k, 'du', { lauf: [[-9, -1]], x: 0, blick: -86, kreide: 0, ...o });
  S(13, FL, { fahrt: 'e16_haus_t_f_duoma' }, k => { k.weg([.1, .45, 'lin']); k.hand(2); const g = k.w('geh');
    A(k, 'oma', [.14, -.16, 0], { zu: [-.72, -.95], arms: 'down', greif: { L: { welt: [.36, -.12, 1.0], hinten: 1 } }, emo: 'smile', look: [0, .2] });
    A(k, 'du', [-.74, -.98, 0], { blick: 8, emo: [[0, 'happy'], [g, 'joy']], arms: [[0, 'down'], [.3, 'pointN']], look: [0, -.3] }); });
  // 13a' „runter!“: springt auf die erste Stufe, ein Ruck, neun
  S([13, 'runter'], K, { ...fk('k03_oma'), off: -.25 }, k => { k.weg([.75, 1, 'lin']); k.hand(2); const r = .42; oma(k, { x: OX, emo: [[0, 'smile'], [r, 'surprised']], look: [[0, -.5, .2], [r, -.4, .7]] });
    H.stufe(k, 'du', { x: DX, stil: 'huepft', lauf: [[0, 0], [r, -1]], blick: 78, emo: 'joy', arms: 'down', ton: .7, tiefe: -.1 }); });
  // 13b DU auf der ersten Stufe, neun, strahlt zu Oma hoch
  S([13, 'Da'], K, fk('k03_du'), k => { k.weg([0, .3, 'lin']); k.hand(2); du1(k, { emo: 'joy', look: [.3, -.6], arms: [[0, 'down'], [.25, { L: [.34, .2, 'open', 0, 'front'], R: [.34, .2, 'open', 0, 'front'] }], [.95, 'down']], dy: [[0, 0], [.3, -10], [.55, 0]] }); });
  // 14 Musik aus. Koerper: Oma richtet sich auf, die Hand geht vom Rahmen zum Bein · Gesicht: zu schnell, sieht vorbei
  S(14, K, fk('k03_omanah'), k => { k.mood('keine'); k.weg([.3, .7, 'lin']); k.hand(1.3); const e = k.we('Knie'); oma(k, { emo: [[0, 'neutral'], [e + .15, 'worried']], look: [[0, .7, -.1], [e, .85, .2]], tilt: [[0, 0], [.3, 5]], arms: { L: [.3, .4, 'grip', 0, 'front'], R: [.02, .75, 'relax', 0, 'front'] } }); });
  // 15 DU rechnet an den Fingern: eins, drei, alle · Gesicht: Zunge im Mundwinkel, dann Triumph, haelt 0,7 s
  S(15, K, fk('k03_du'), k => { k.weg([.3, 1, 'lin']); k.hand(1.6); const z = k.w('zehn'), e = k.we('jünger'), F = (h, x = 0) => ({ L: [.12, .1 - x, h, 0, 'front'], R: [-.18, .32, 'point', 0, 'front'] }); du1(k, { emo: [[0, 'think'], [z, 'curious'], [k.w('jünger'), 'smug'], [e + .25, 'happy']], look: [[0, -.2, .5], [z + .35, .3, -.6]], arms: [[0, F('point')], [.5, F('peace', .03)], [.95, F('drei', .05)], [z, { L: [.42, -.12, 'open', 0, 'front'], R: [.42, -.12, 'open', 0, 'front'] }]] }); });
  // 16a Oma sagt nichts. Erst gehen die Augen, dann der Kopf: weg von DU, hinunter · Raumklang allein
  S(16, K, fk('k03_omanah'), k => { k.weg([.7, 1, 'lin']); k.hand(1); oma(k, { emo: [[0, 'smile'], [.4, 'worried']], noblink: 1, look: [[0, -.6, .3], [.4, 0, .75]], pitch: [[0, 0], [.55, .35]] }); });
  // 16b wohin sie sieht: die fuenfte Stufe, leer. Ganz oben ihre Schuhe an der Kante. Steht 0,8 s
  S([16, 'nichts'], K, fk('k03_fuenf'), k => { k.weg([0, .7, 'lin']); k.hand(.9); k.sfx('r_keller', 0, .4, { dauer: k.d }); oma(k, { emo: 'sad', look: [0, .8] }); const a = k.p3(0, 1.09, -1.03), r = a.ppm * .3, g = .3 * gl((k.wt - .2) / .7); k.draw(c => { c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, r); q.addColorStop(0, `rgba(255,206,110,${g})`); q.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = q; c.fillRect(a.x - r, a.y - r, 2 * r, 2 * r); }); });
};
