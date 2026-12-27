// 18 nichts: Leuchtturm im Sturm, 17:40 bis 17:52. Die Klinke steckt ab Z1 und bleibt stecken. DU hat den Hut in der eigenen linken Hand (R), der Karton steht bei (.62, -.62), bis ihn in Z6 die Welle holt.
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, rnd, clamp } = T;
  const M = 'e11_leuchtturm_s', F = (n, o) => ({ fahrt: 'e11_leuchtturm_s_' + n, ...o }), VOR = [.59, -.43], KARTON = [1.35, -1.05];
  const HUT = { R: { p: 'hut', s: .95 } }, HA = [.16, .82, 'grip', 0, 'mid'];
  const du = (k, w, o = {}) => H.du(k, 18, w, o);
  const karton = (k, o = {}) => k.prop('paket', { welt: KARTON, dreh: 24, zettel: 0, offen: 1, ...o });
  const wind = (k, v = .55) => { k.sfx('raum', 0, v, { was: 'r_sturm' }); k.sfx('hall', 0, 1, { was: 'aussen' }); };

  // 1  Koerper: DU steckt an, dreht, dreht noch mal, die Klinke laeuft leer durch · Hand: eigene rechte an der Klinke, links der Hut · Gesicht: zuversichtlich, dann kippt es · klinke_einstecken, klinke_leerdreh, Sturm · nasser Stein, Regen in der Tiefe
  S(1, M, F('ruettel'), k => {
    const a = k.w('an') - .15, b = k.w('dreht') - .1; k.weg([0, .45, 'lin']); k.hand(5); wind(k); k.mood('m_spannung2'); k.sfx('klinke_einstecken', a, .9);
    const t = Q.turmtuer(k, { klinke: [[a - .04, 0], [a, 1]], leerdreh: [[b, 0], [b + .75, 1.5, 'io']] }), g = t.griff(k); k.sfx('klinke_leerdreh', b, .9);
    karton(k); du(k, VOR, { blick: 142, arms: { L: [.5, .4, 'grip', 0, 'front'], R: HA }, hold: [[0, { L: { p: 'klinke', s: .62 }, ...HUT }], [a, HUT]], greif: { L: { px: [g.x, g.y], k: [[0, 0], [a - .05, 1]] } }, lean: [[0, 0], [a, 6], [b + .5, 2]], emo: [[0, 'determined'], [b + .5, 'confused']], look: [0, .5] }); Q.regen(k);
  });
  // 2  Ruetteln mit beiden Haenden, dieselbe Haltung wie in 01, 07, 09, Kamera am naechsten, das Gesicht am ernstesten. Handkanten rot
  S([1, 'rüttelst'], M, F('ruettel'), k => {
    const w = k.w('wehtun'); k.weg([.6, .95, 'lin']); k.hand(7, 1.4); k.cam([[0, 960, 540, 1.08], [k.d, 960, 530, 1.18]]); k.sfx('klinke_ruettelt', .05, 1); k.sfx('klinke_ruettelt', .95, .9); k.sfx('atem', w, .6);
    const r = [[0, 1], [w - .05, 1], [w + .2, 0]], t = Q.turmtuer(k, { wackel: r }), g = t.griff(k); du(k, VOR, { blick: 142, arms: 'd_ruettelL', hold: HUT, greif: { L: { px: [g.x, g.y] } }, ruetteln: r, emo: [[0, 'd_strain'], [w + .2, 'worried']], look: [0, .5], sp: { hat: undefined } }); karton(k); Q.regen(k);
  });
  // 3  DU dreht sich um: erst die Augen, dann der Kopf, dann der Koerper. Das Gesicht ist schon froh, bevor DU etwas sieht
  S([1, 'Und'], M, F('dreht'), k => {
    const u = k.w('um') - .25; k.weg([.0, .75, 'lin']); k.hand(4); Q.turmtuer(k);
    du(k, [.05, -.72], { blick: [[u - .6, 85], [u + .35, -88]], kopf: [[u - .85, 0], [u - .55, -35], [u + .1, 0]], arms: 'hut_halten', hold: { B: 'hut' }, emo: [[0, 'tired'], [u - .1, 'curious'], [u + .5, 'happy']], look: [[0, 0, 0], [u - .9, .8, 0], [u, 0, 0]], lean: [[u, 0], [u + .4, 3]] }); Q.regen(k);
  });
  // 4  Gegenblick ueber DUs Schulter: nichts, nur Meer. 0,5 s stehen
  S(2, M, F('gegen'), k => { k.weg([.1, .7, 'lin']); k.hand(4); k.sfx('welle', .4, .7); du(k, [.25, -1.75], { blick: [[0, -88], [1.2, -110], [2, -78]], arms: { L: [.12, .9, 'relax'], R: HA }, hold: HUT, weich: 2 }); Q.gischt(k, { welt: [-1.6, -5.2, -.6], t0: .5, s: 1.2, breit: 2.4, wind: 1.6 }); Q.regen(k); });
  // 5  Augen zu, ganz fest. Die Finger der freien Hand zaehlen mit
  S(3, M, F('dreht'), k => {
    const z = k.w('zählst') - .15, zahl = Math.floor((k.t - z) / .32); k.weg([.74, 1, 'lin']); k.hand(3); Q.turmtuer(k); k.sfx('tippen', z + .2, .15);
    du(k, [.05, -.72], { blick: -86, arms: { L: [.2, -.02, zahl < 0 ? 'fist' : ['point', 'peace', 'drei', 'open'][Math.min(3, zahl)], 0, 'front'], R: HA }, hold: HUT, emo: [[0, 'worried'], [.3, 'd_strain'], [z, 'calm']], tilt: [[z, 0], [z + 1, 5], [z + 2, -4]], squash: [[.3, 0], [.5, .03], [.9, .01]] }); Q.regen(k);
  });
  // 6  Ganz herumgedreht, langsam, ein Auge zuerst auf
  S([3, 'Du', 3], M, F('d_ohr'), k => {
    k.weg([.0, .5, 'lin']); k.hand(4); Q.turmtuer(k); du(k, [.0, -.7], { blick: [[0, 70], [.9, -20], [1.7, -100]], legs: 'stand', arms: { L: [.12, .9, 'relax'], R: HA }, hold: HUT, emo: [[0, 'calm'], [1.0, 'calm'], [1.4, 'curious']], look: [0, 0] }); Q.regen(k, .8);
  });
  // 7  Leeres Meer, dieselbe Welle, 0,4 s laenger als noetig
  S(4, M, F('leer'), k => { k.weg([.2, .8, 'lin']); k.hand(4); k.sfx('welle', .1, .8); Q.gischt(k, { welt: [.8, -4.9, -.6], t0: .25, s: 1.5, breit: 2.8, wind: 1.8 }); Q.regen(k); });
  // 8  Totale: ein Turm, ein Licht, eine winzige Figur ruft. Der Ruf geht in der Welle unter
  S(5, M, F('tot'), k => {
    k.weg([.1, .8, 'lin']); k.hand(3); k.sfx('stimme', 0, 1, { dauer: 1.6, was: 'fern' }); k.sfx('welle', .5, 1); k.sfx('r_brandung', 0, .5, { dauer: 2 }); k.sfx('herz', .9, .8, { dauer: 3 }); Q.feuer(k); Q.turmtuer(k); karton(k);
    du(k, [.1, -1.6], { blick: -92, arms: [[0, 'down'], [.12, 'mouth'], [1.3, 'down']], emo: 'shocked', lean: [[0, 0], [.2, 6], [1.2, 0]] }); Q.gischt(k, { welt: [-2.4, -4.6, -.7], t0: .7, s: 3.4, breit: 4, wind: 2.4, n: 120 }); Q.gischt(k, { welt: [2.6, -4.4, -.7], t0: 1.15, s: 2.6, breit: 3.4, wind: 2.4, n: 100 }); Q.regen(k);
  });
  // 9  DU nah: der Mund noch offen, der Wind nimmt alles mit. Die Hand mit dem Hut kommt an die Brust · Herz
  S(6, M, F('dreht'), k => {
    k.weg([.7, 1, 'lin']); k.hand(5, 1.3); k.sfx('atem', .4, .7); Q.turmtuer(k); du(k, [.05, -.72], { blick: -84, arms: 'hut_halten', hold: { B: 'hut' }, emo: [[0, 'shocked'], [.5, 'worried']], look: [[0, 0, 0], [.7, -.7, 0], [1.2, .7, .1]], lean: [[0, 0], [.5, -4]] }); Q.regen(k, 1.2);
  });
  // 10  Viertel vor sechs: DUs Uhr, nass
  S([6, 'Es'], M, F('dreht'), k => { k.weg([.3, .5, 'lin']); k.hand(5); k.schaerfe(.3, 9); k.sfx('raum', 0, .5, { was: 'r_sturm' }); Q.turmtuer(k); k.sfx('tippen', .3, .3); k.prop('d_duuhr', { at: [960, 560, 400], h: 17, m: 45, s: 1.75, rot: [[0, 5], [k.d, 2]], schatten: 0, shadow: 0 }); Q.regen(k, .7); });
  // 11  Die Welle steigt die Stufen herauf, nimmt den Karton mit, zieht sich zurueck. DU steht mit dem Hut an der Tuer, weicht zurueck
  S([6, 'und'], M, F('treppe'), k => {
    const h = k.w('holt') - .05; k.weg([.0, .38, 'lin']); k.hand(6, 1.3); k.sfx('welle', h - .75, 1); k.sfx('karton', h + .1, .7); Q.turmtuer(k);
    // Karton: schwimmt auf der Zunge zur Kante, kippt ueber die Stufen, treibt im Meer weg
    const u = clamp((k.t - h) / .8), v = clamp((k.t - h - .8) / .7), d = Math.max(0, k.t - h - 1.5), x = 1.35 - 1.05 * u * u + .1 * v, y = -1.05 - 2.15 * u * u - 1.5 * v - .35 * d, z = u <= 0 ? 0 : v <= 0 ? .05 * Math.min(1, u * 5) + .025 * Math.sin(u * 11) : .05 - .95 * v * v + (d > 0 ? .04 * Math.sin(d * 5) : 0);
    du(k, [[0, -.25, -.95], [h - .2, -.25, -.95], [h + .3, -.35, -.62]], { zu: [.9, -2.4], legs: [[0, 'stand'], [h - .2, 'walk'], [h + .3, 'stand']], arms: 'hut_halten', hold: { B: 'hut' }, emo: [[0, 'worried'], [h, 'shocked'], [h + .9, 'sad']], look: [0, .4] });
    Q.schwall(k, h - .67, 2.32); k.prop('paket', { welt: [x, y, z], dreh: 24 + u * 90 + v * 60, offen: 1, zettel: 0, rot: v > 0 ? 24 * Math.sin(Math.PI * v) + 6 * Math.sin(d * 4) : 5 * Math.sin(u * 9), schatten: u > .1 ? 0 : 1 });
    Q.gischt(k, { welt: [.2, -3.3, -.1], t0: h - .55, s: 1.5, breit: 3, wind: 1.8, n: 110 }); Q.regen(k);
  });
  // 12  "Denk nach." DU rutscht mit dem Ruecken an der Tuer herunter, Hut im Schoss. Stille im Kopf: Regen wird leiser
  S(7, M, F('sitz'), k => {
    k.weg([.3, .7, 'lin']); k.hand(3.5); k.mood('keine'); k.sfx('stoff', .15, .6); Q.turmtuer(k); k.prop('hut', { welt: [.52, -.55, 0], s: .95 });
    du(k, [0, -.3], { blick: -58, kopf: -26, legs: [[0, 'stand'], [.12, 'crouch'], [.75, 'sitfloor']], crouch: [[0, 0], [.7, .5], [.75, 0]], arms: 'lap', emo: [[0, 'sad'], [.6, 'd_strain'], [.75, 'think']], pitch: [[0, 0], [.5, .3]], look: [0, .5], squash: [[.5, 0], [.62, .05], [.8, 0]] }); Q.regen(k, .8, { dach: 1 });
  });
  // 13  Rueckblende Strand: Spuren mit Karomuster. Kamera laeuft vom Wasser an ihnen entlang zurueck bis zur alten Kabine
  S([7, 'Die'], 'e11_strand_t', { fahrt: 'e11_strand_t_spuren', ...H.rueck }, k => {
    const n = k.w('Sie'); k.weg([[0, .0], [n - .3, .3, 'lin'], [k.d, 1, 'io']]); k.hand(3); k.sfx('raum', 0, .35, { was: 'r_meer' }); Q.kabine(k);
    k.draw(c => { for (let i = 0; i < 17; i++) { const u = i / 16, x = .8 - .8 * u, y = -8.8 + 7.4 * u, z = -.34 + .34 * u, s = i % 2 ? 1 : -1, w = Math.atan2(7.4, -.8), p = k.p3(x + s * .11, y, z + .012), a = k.p3(x + s * .11 + Math.cos(w) * .13, y + Math.sin(w) * .13, z + .012), b = k.p3(x + s * .11 - Math.cos(w) * .13, y - Math.sin(w) * .13, z + .012); if (p.z < .8) continue; const r = .055 * p.ppm; c.save(); c.lineCap = 'round'; const mx = b.x + (a.x - b.x) * .5, my = b.y + (a.y - b.y) * .5, hx = b.x + (a.x - b.x) * .98, hy = b.y + (a.y - b.y) * .98; for (const [m, f] of [[1, 'rgba(120,70,40,.6)'], [.74, 'rgba(150,98,58,.5)']]) { c.strokeStyle = f; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(mx, my); c.lineWidth = r * 2.2 * m; c.stroke(); c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + (a.x - b.x) * .04, hy + (a.y - b.y) * .04); c.lineWidth = r * 1.55 * m; c.stroke(); } c.lineWidth = Math.max(1, r * .16); c.strokeStyle = 'rgba(90,50,34,.55)'; for (let j = -2; j <= 0; j++) { const q = .42 + j * .19, X = b.x + (a.x - b.x) * q, Y = b.y + (a.y - b.y) * q; c.beginPath(); c.moveTo(X - r * .7, Y); c.lineTo(X + r * .7, Y); c.stroke(); } c.restore(); } });
  });
  // 14  Rueckblende Eis: drei Klemmbretter gehen hoeflich in die alte Station hinein, der Letzte putzt sich die Schuhe ab
  S(8, 'e11_eis_t', { fahrt: 'e11_eis_t_ruettel', ...H.rueck }, k => {
    k.weg([.1, .8, 'lin']); k.hand(3); k.sfx('raum', 0, .4, { was: 'r_eis' }); k.sfx('schritte_schnee', 0, .6, { dauer: 1.6 });
    const t = k.tuer({ welt: [0, .1, .4], freistehend: false, farbe: 'station', oeffnet: 'innen', klinke: 1, ring: 1, auf: [[.1, 0], [.8, .85]], hinter: 'e11_nils_t_ueberdu', schein: '#ffe2b0' });
    [['pruef1', .45], ['pruef2', 1.25], ['pruef3', 9]].forEach(([n, a], i) => t.figur(n, { welt: i < 2 ? [[a - .3, .12 + i * .15, -.75 - i * .4, .4], [a + 1, .0, 1.3, .4, 'lin']] : [.88, -1.35, .4], blick: 92, legs: i < 2 ? 'walk' : 'stand', arms: { R: [-.05, .35, 'platte', 0, 'front'], L: [.1, .9, 'relax'] }, hold: { R: 'klemmbrett' }, ruhig: true, dx: i === 2 ? Math.sin(k.t * 9) * 5 : 0, emo: 'neutral' })); t.davor();
    k.fx('schneetreiben', { wind: 2, dichte: .3, tiefe: 'vorn' });
  });
  // 15  DUs Augen beginnen zu arbeiten: links, rechts, dann bleiben sie stehen. Der Regen laeuft das Gesicht hinunter
  S([8, 'alte'], M, F('sitz', { off: .1 }), k => {
    k.weg([.72, 1, 'lin']); k.hand(2.5); k.cam([[0, 960, 560, 1.12], [k.d, 960, 555, 1.2]]); k.sfx('raum', 0, .4, { was: 'r_sturm' }); Q.turmtuer(k); k.prop('hut', { welt: [.52, -.55, 0], s: .95 }); du(k, [0, -.3], { blick: -58, kopf: -26, legs: 'sitfloor', arms: 'lap', emo: [[0, 'think'], [.6, 'surprised']], look: [[0, .7, .3], [.2, .7, .3], [.3, -.6, .1], [.55, -.6, .1], [.65, 0, -.2]] }); Q.regen(k, .6, { dach: 1 });
  });
  // 16  Die Klinke im Schloss, dann der Schnitt durch das Tuerblatt: Stift, zweite Klinke. Beide drehen sich gemeinsam · klinke
  S(9, M, F('d_ohr'), k => {
    const z = k.w('zwei') - .1, a = k.w('andere') - .2; k.weg([.7, 1, 'lin']); k.hand(2.5); k.schaerfe(.3, 10); k.sfx('klinke', k.w('hast') - .1, .7); k.sfx('klinke', a, .6); k.cam([[0, 960, 540, 1.02], [k.d, 975, 540, 1.16]]); Q.turmtuer(k, { klinke: 0 });
    const x = k.kf([[0, 1330], [z, 1330], [a, 960], [k.d, 640, 'io']]); k.draw(c => { const g = c.createLinearGradient(x - 60, 0, x + 700, 0); g.addColorStop(0, 'rgba(24,18,48,.78)'); g.addColorStop(.06, 'rgba(96,58,30,.9)'); g.addColorStop(1, 'rgba(232,176,98,.93)'); c.fillStyle = 'rgba(20,18,50,.66)'; c.fillRect(-60, -60, x, 1200); c.fillStyle = g; c.fillRect(x - 60, -60, 2200, 1200); });
    k.prop('e11_stift', { at: [x, 540, 400], s: 6.2, dreh: [[0, 2], [k.w('hast') - .1, 2], [k.w('hast') + .3, 30], [k.w('hast') + .8, 2], [a, 2], [a + .4, 30], [a + 1, 2]], schatten: 0, shadow: 0 });
  });
  // 17 bis 19  Dieselbe Bewegung dreimal: Huette, Kabine, Station. Die verbrauchte Tuer geht auf, dahinter jedes Mal dasselbe warme Zimmer
  const montage = (ab, set, fahrt, tuer, raum, o = {}) => S(ab, set, { fahrt, ...H.rueck, ...o }, k => { k.weg(raum === 'r_wueste' ? [.05, .3, 'lin'] : [.35, .7, 'lin']); k.hand(3); if (raum === 'r_wueste') k.mood('m_teppich'); k.sfx('raum', 0, .4, { was: raum }); const t = k.tuer({ freistehend: false, klinke: 1, ring: 1, oeffnet: 'innen', auf: [[0, .34], [.5, .95]], hinter: 'e11_nils_t_ueberdu', schein: '#ffd27a', scheinKraft: 1.2, ...tuer });
    Q.hinterBlatt(k, t, () => t.figur('nilsa', { welt: t.punkt(o.px || .66, 1.75).slice(0, 3), blick: -112, ruhig: true, arms: 'hips', emo: 'tired', sp: { haende: o.h || 1 } })); t.davor(); });
  montage(10, 'e11_wueste_t', 'e11_wueste_t_auftakt', { welt: [0, .1, .05], farbe: 'huette' }, 'r_wueste', { px: .95 });
  montage([10, 'Tür'], 'e11_strand_t', 'e11_strand_t_ruettel', { welt: [0, .1, .12], farbe: 'kabine' }, 'r_meer', { h: 2 });
  montage([10, 'verbraucht'], 'e11_eis_t', 'e11_eis_t_ruettel', { welt: [0, .1, .4], farbe: 'station' }, 'r_eis', { h: 3 });
  // 20  Und jetzt: dasselbe Zimmer, goldenes Licht. Nils sitzt auf der Bettkante und sieht auf seine Klinke an der Tuer. 1 s
  S([10, 'die', 2], 'e11_nils_l', { fahrt: 'e11_nils_l_d_vomfenster' }, k => {
    k.weg([.0, .6, 'lin']); k.hand(2.5); k.sfx('raum', 0, .35, { was: 'r_uhr' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); Q.zimmertuer(k, { auf: 0 }); A(k, 'nils', [-2.38, -.46, .47], { blick: 58, legs: 'sit', seat: 16, dangle: 'tief', arms: 'stuetzen', schatten: 0, emo: [[0, 'neutral'], [1.6, 'worried']], look: [[0, 0, .1], [1.5, 0, .1], [1.8, 0, .7]], pitch: [[1.6, 0], [2.1, .25]] }); H.strahl(k, 80);
  });
  // 21  Drei harte Schnitte: ruetteln, ziehen, treten. Jedes Mal die Tuer, die nichts tut · Klang je Tat
  S(11, M, F('d_profil'), k => { k.weg([.5, 1, 'lin']); k.hand(4); k.sfx('raum', 0, .55, { was: 'r_sturm' }); k.sfx('hall', 0, 1, { was: 'aussen' }); k.schaerfe(3, 4); Q.turmtuer(k); du(k, [-.05, -.75], { blick: 40, kopf: [[0, 0], [1, 20]], arms: 'down', emo: [[0, 'think'], [1, 'tired']], look: [.2, .1], weich: 1 }); Q.regen(k, .6, { dach: 1 }); });
  S([11, 'Gerüttelt'], M, F('ruettel'), k => { k.weg([.5, .7, 'lin']); k.hand(8, 1.6); k.sfx('klinke_ruettelt', 0, 1); const t = Q.turmtuer(k, { wackel: 1 }), g = t.griff(k); du(k, VOR, { blick: 142, arms: 'ruetteln', greif: { B: { px: [g.x, g.y] } }, ruetteln: 1, emo: 'd_strain' }); Q.regen(k); });
  S([11, 'gezogen'], M, F('ruettel'), k => { k.weg([.84, .98, 'lin']); k.hand(5); k.sfx('stoff', 0, .8); const t = Q.turmtuer(k, { druck: 1 }), g = t.griff(k); du(k, [.7, -.56], { blick: 146, arms: 'd_steig', greif: { B: { px: [g.x, g.y] } }, lean: [[0, 2], [.3, 13], [k.d, 11]], legs: 'wide', emo: 'd_strain', dx: Math.sin(k.t * 30) * 2 }); Q.regen(k); });
  S([11, 'getreten'], M, F('sitz'), k => { k.weg([.3, .5, 'lin']); k.hand(5); const tr = .34; k.sfx('hammer', tr, .8, { halbton: -5, dauer: .4 }); k.shake(tr, .25, 9); const F0 = [.12, .02, .24]; Q.turmtuer(k, { wackel: [[tr - .01, 0], [tr, 1.4], [tr + .35, 0]] }); du(k, [[0, .74, -.62], [tr, .47, -.46, 'in'], [tr + .22, .47, -.46], [tr + .5, .72, -.64]], { blick: 136, legs: [[0, 'stand'], [.02, 'sitkick'], [tr + .16, 'sitkick'], [tr + .18, 'stand']], seat: 118, arms: [[0, 'balance'], [tr + .4, 'down']], lean: [[0, -2], [tr, 12], [tr + .22, 10], [tr + .4, 2]], emo: [[0, 'angry'], [tr + .05, 'shocked'], [tr + .5, 'sad']] }); k.prop('hut', { welt: [1.25, -.5, 0], s: .95 }); Q.gischt(k, { welt: F0, t0: tr, s: .3, breit: .4, wind: .4 }); Q.regen(k); });
  // 25  "Fast alles." DU sieht die eigene Hand an, die Faust schliesst sich langsam. Der Wind faellt weg. 1,2 s
  S(12, M, F('d_profil', { lead: .5 }), k => {
    const e = k.le(12); k.weg([.35, 1, 'sanft']); k.hand(2); k.mood('keine'); k.sfx('raum', 0, .5, { was: 'r_sturm' }); k.sfx('raum', e, .12, { was: 'r_sturm', dumpf: .8 }); k.sfx('stille', e, 1, { dauer: 1.5 }); Q.turmtuer(k);
    du(k, [-.05, -.75], { noblink: k.t > e + .5, blick: [[0, 34], [.3, 24], [e + .7, 24], [e + 1, 34]], arms: [[0, { L: [.12, .9, 'relax'], R: HA }], [.35, { L: [.98, -.02, 'open', 0, 'front'], R: HA }], [e + .1, { L: [.98, -.06, 'fist', 0, 'front'], R: HA }]], hold: HUT, emo: [[0, 'tired'], [.5, 'think'], [e + .4, 'curious'], [e + 1.1, 'determined']], look: [[0, 0, .2], [.3, -.8, .5], [e + .7, -.8, .45], [e + .9, .6, -.1]], pitch: [[.2, 0], [.6, .3], [e + .7, .3], [e + 1.1, 0]] }); Q.regen(k, .5, { dach: 1 });
  });
};
