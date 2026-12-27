// Kapitel 06 baumarkt. Kulisse e11_baumarkt a: Gang laengs y. DU kommt aus `ankunft` (links), dort steckt die Klinke, bis DU sie am Ende abzieht und an `weiter` (rechts) ansetzt.
// Roter Faden: Eine Ausstellungstuer steht frei im Gang (Z3 kommt der Haendler hindurch, Z9 erklaert er daran die zwei Klinken). Davor das Musterregal mit der Klingel.
module.exports = (S, T) => {
  const H = require('./_h')(T), B = require('./_teil_b')(T, H), { A } = H, { clamp } = T, du = (k, w, o) => H.du(k, 6, w, o), F = n => ({ fahrt: 'e11_baumarkt_a_' + n }), G = 'e11_baumarkt_a';
  const REGAL = [1.36, 4.02, 0], TX = .62, TY = 4.55;
  const lose = k => k.prop('tuer', { welt: [-1.64, 2.25], blick: 0, farbe: '#c9804a' }); // steht bis auf Einstellung 3 einfach da
  const ankunft = (k, o = {}, ohne) => (ohne || lose(k), ankunft0(k, o));
  const ankunft0 = (k, o = {}) => B.innen(k, () => k.tuer({ welt: [-1.8, 3.66, 0], blick: 0, freistehend: false, farbe: '#5f9f8a', anschlag: 'rechts', klinke: 1, klinke2: 1, ring: 1, ...o }));
  const weiter = (k, o = {}) => B.innen(k, () => k.tuer({ welt: [1.8, 1.22, 0], blick: 180, freistehend: false, farbe: '#4f8fc0', anschlag: 'rechts', ...o }));
  const muster = (k, o = {}) => B.innen(k, () => k.tuer({ welt: [TX, TY, 0], blick: -90, farbe: '#e6c07e', klinke: 1, klinke2: 1, anschlag: 'links', seed: 5, ...o }));
  const regal = (k, o) => k.prop('b_muster', { welt: REGAL, ...o });
  // Flackernde Roehre hinten: nur ein weicher Schein, kurz und selten
  const roehre = (k, x, y, z) => { const t = k.T, f = Math.sin(t * 2.3) > .72 ? .5 + .5 * Math.sin(t * 47) * Math.sin(t * 31) : .15, p = k.p3(x, y, z); if (p.z < .5) return; k.draw(c => { const r = p.ppm * 1.3, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(255,255,236,${.34 * f})`); g.addColorStop(1, 'rgba(255,255,236,0)'); c.fillStyle = g; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }); };
  const hinten = k => { const u = k.T - 272; B.kunde(k, 'ehefrau', [-.7, 13.5], [.4, 6.8], -(u % 26) + 3, .62, { emo: 'think' }); B.kunde(k, 'ehemann', [1.0, 9.0], [.2, 14.2], -((u + 9) % 24), .5, {}); };

  // 1  Koerper: DU tritt aus der Tuer, bleibt stehen, Kopf in den Nacken · Haende: schiebt das Blatt auf, dann haengen sie · Blick: hoch, links, rechts · nach 3 s: Tuer faellt hinter DU zu, schwarzer Ring · Tuer, Schritte, Markt · langer Gang, spiegelnder Boden
  S(1, G, F('gang'), k => {
    k.weg([0, 1, 'sanft']); k.hand(3, 1); k.mood('m_verspielt2'); k.sfx('raum', 0, 1, { was: 'r_baumarkt' }); k.sfx('hall', 0, 1, { was: 'halle' });
    const L = T.folge(T.oeffnen(-.25, .85, { bis: .8 }), T.zufallen(2.1, .7, { von: .8 })); k.shake(2.8, .16, 4); k.sfx('zisch', 3.0, .5);
    hinten(k); roehre(k, .3, 9, 4.4); muster(k); regal(k); const t = ankunft(k, { ring: [[3.0, 0], [3.5, 1, 'out']], lauf: L, hinter: 'e11_schule_s_schlange' }); weiter(k);
    t.figur('du', { welt: [[0, -2.15, 3.62], [.2, -2.1, 3.62], [1.95, -.55, 3.3, 'lin'], [2.4, -.4, 3.1]], blick: [[1.7, 0], [2.4, -80]], sp: { aermel: 1 }, ruhig: true, legs: [[0, 'stand'], [.2, 'walk'], [2.4, 'stand']], arms: [[0, 'walk'], [2.45, 'down'], [3.7, { L: [.5, .5, 'open'], R: [.5, .5, 'open'] }]], emo: [[0, 'curious'], [2.1, 'surprised'], [3.8, 'joy']], pitch: [[1.9, 0], [2.5, -.6], [4.4, -.3]], kopf: [[2.4, 0], [3.0, 35], [4.2, -35]] }); t.davor(); B.schritte(k, 'schritte_flur', .3, 2.4, .46, .5, { dist: 6 });
  });
  // 2  Koerper: DU schlendert an den Tueren entlang, federnd · Haende: die nahe schwingt, die ferne tippt im Gehen an jede Tuer · Blick: Tueren, dann strahlend nach vorn · Neu: immer andere Tueren · leises Tippen auf Holz · Mitfahrt
  S([1, 'hundertzwanzig'], G, F('b_seite'), k => {
    const v = 1.06, y0 = 1.72; k.weg([[0, .04, 'lin'], [k.d, .04 + v * k.d / 4.4, 'lin']]); k.schaerfe(4, 4); k.hand(4, 1.1); ankunft(k);
    const L = [.35, 1.15, 1.95, 2.75], q = L.find(t => k.t < t + .42), tip = q === undefined ? 9 : q, y = y0 - v * tip - .62;
    du(k, [[0, -1.2, y0, 'lin'], [6, -1.2, y0 - v * 6, 'lin']], { blick: -90, legs: 'walk', arms: 'walk', emo: [[0, 'happy'], [1.8, 'joy']], kopf: [[0, 15], [1.5, 20], [2.2, 62]], greif: { L: { welt: [-1.76, y, .8], k: [[tip - .3, 0], [tip, 1], [tip + .1, 1], [tip + .4, 0]] } } });
    for (const t of L) k.sfx('klopfen', t, .3, { halbton: L.indexOf(t) * 2 }); B.schritte(k, 'schritte_flur', .1, k.d, .47, .5);
  });
  // 3  Koerper: DU hebt an, die Tuer kommt eine Handbreit hoch, kippt auf DU zu, gegenlehnen, zurueck · Haende: beide an der Kante · Gesicht: siegessicher, dann Anstrengung, Schreck, unschuldig · Neu nach 2 s: das Kippen · Holz, Aechzen, Rums
  S(2, G, F('b_heben'), k => {
    const a = k.w('leider'), b = k.w('wiegt'), e = b + 1.25; k.weg([.1, .9, 'sanft']); k.schaerfe(3.4, 4); k.hand(4, 1.1); k.shake(e, .3, 9); ankunft(k, {}, true);
    const w = k.wkf([[0, 0], [.5, 0], [a, -2.2, 'out'], [a + .35, -2], [a + .52, 0, 'in'], [b - .35, 0], [b + .15, 7.5, 'io'], [b + .5, 8.5], [e - .02, 0, 'in'], [e + .12, .8, 'out'], [e + .26, 0, 'in']]);
    const X = -1.64, Y = 2.25, p = k.p3(X, Y, 0), s = p.ppm / 400, piv = w > 0 ? 160 : -160, r = w * Math.PI / 180, ecke = (x, y) => { const dx = x - piv, c = Math.cos(r), n = Math.sin(r); return [p.x + (piv + dx * c - y * n) * s, p.y + (dx * n + y * c) * s]; }; // Drehpunkt = Unterkante links oder rechts
    k.prop('tuer', { welt: [X, Y], dx: piv * s * (1 - Math.cos(r)), dy: -piv * s * Math.sin(r), rot: w, farbe: '#c9804a' });
    du(k, [[0, -.86, 2.4], [b - .2, -.86, 2.4], [b + .3, -.76, 2.38], [e, -.82, 2.4]], { blick: [[0, -142], [e + .1, -142], [e + .6, -70]], arms: [[0, 'front'], [e + .25, 'behind']], greif: { L: { px: ecke(152, -118), k: [[0, .2], [.4, 1], [e + .05, 1], [e + .35, 0]] }, R: { px: ecke(157, -172), k: [[0, .2], [.4, 1], [e + .05, 1], [e + .35, 0]] } }, crouch: [[0, 0], [.45, .22], [a, .08], [a + .6, 0], [b + .2, .2], [e, .05], [e + .3, 0]], lean: [[0, 0], [.45, 6], [a, -7], [a + .6, 0], [b, -4], [b + .3, 12], [e, 5], [e + .4, 0]], emo: [[0, 'determined'], [.45, 'strain'], [a + .5, 'confused'], [b, 'shocked'], [b + .4, 'strain'], [e + .15, 'awkward']], look: [[0, 0, 0], [e + .2, 0, 0], [e + .5, .6, 0], [e + 1, -.5, 0]] });
    k.sfx('holz', .5, .5); k.sfx('holz', a + .52, .9); k.sfx('tuer_knarrt', b - .2, .5); k.sfx('holz', e, 1.1); k.sfx('atem', b + .4, .6);
  });
  // 4  Koerper: DU vor dem Regal, zaehlt Muenzen, drueckt · Hand: Zeigefinger auf den Knopf · Gesicht: ernuechtert, dann vergnuegt · Neu: ding, hinten bewegt sich die Ausstellungstuer · Klingel
  S([2, 'dein'], G, F('b_regal'), k => {
    const d = k.w('Klingel') + .1; k.weg([0, 1, 'sanft']); k.schaerfe(3.2, 4); k.hand(4, 1.1); hinten(k); muster(k, { auf: [[d + .45, 0], [k.d + .5, .22]] }); const dr = k.t > d && k.t < d + .16 ? 1 : 0; regal(k, { druck: dr });
    const f = du(k, [.66, 3.98], { blick: 4, kopf: [[0, -18], [d - .4, 0], [d + .45, 0], [d + .8, 60]], arms: [[0, { L: [.2, .45, 'palm', 0, 'front'], R: [.2, .92, 'relax'] }], [d - .6, { L: [.2, .7, 'relax'], R: [.3, .3, 'point', 0, 'front'] }]], greif: { R: { px: B.knopf(k, REGAL), k: [[d - .5, 0], [d - .04, 1], [d + .2, 1], [d + .55, 0]] } }, emo: [[0, 'sad'], [d - .7, 'think'], [d, 'happy'], [d + .4, 'smile']], pitch: [[0, .4], [d - .6, .1]] }); if (k.t < d - .62 && f.spitzeL) { const q = f.ppm / 400, h = f.spitzeL, X = h.x === undefined ? h[0] : h.x, Y = h.y === undefined ? h[1] : h.y; k.draw(c => { for (const [x, y, g] of [[18, -8, '#dfb65a'], [34, -2, '#c98a5a'], [30, -14, '#dfb65a']]) T.shape(c, T.ell(X + x * q, Y + y * q, 11 * q, 7 * q), g, { lw: 2.2 * q, sh: false }); }); }
    k.sfx('klingel', d, .8);
  });
  // 5  Koerper: Haendler tritt durch die Ausstellungstuer, breit und gemuetlich · Haende: eine am Griff, dann an der Weste · Blick: auf DU hinunter; DU dreht sich ertappt um · Neu: ein Verkaeufer, der aus der Ware kommt · Tuer, Schritte
  S(3, G, F('kreis'), k => {
    k.weg([.90, .72, 'sanft']); k.hand(4, 1.1); hinten(k); ankunft(k); regal(k); const t = muster(k, { lauf: T.folge(T.oeffnen(0, .8, { von: .22, bis: .86, klinke: false }), T.zufallen(1.6, 1.0, { von: .86 })) });
    t.figur('haendler', { welt: [[0, .56, 5.15], [.1, .56, 5.1], [1.0, .56, 4.2, 'lin'], [1.4, .74, 3.88]], blick: [[.9, -90], [1.5, -160]], ruhig: true, legs: [[0, 'walk'], [1.5, 'stand']], arms: [[0, 'walk'], [1.5, 'hipL']], emo: 'smile', pitch: .25, kopf: -10 }); t.davor();
    du(k, [[0, -.12, 3.35], [.5, -.12, 3.35], [1.2, -.46, 3.42]], { blick: [[0, 40], [.7, 25]], legs: [[0, 'stand'], [.5, 'walk'], [1.3, 'stand']], arms: [[0, 'down'], [1.4, 'behind']], emo: [[0, 'surprised'], [1.2, 'awkward']], pitch: -.2 }); B.schritte(k, 'schritte_flur', .2, 1.4, .42, .5);
  });
  // 6  Koerper: DU richtet sich auf, sagt es wie eine Bestellung · Haende: zeigt eine Tuerbreite · Gesicht: treuherzig, Blick hinauf · Haendler hoert zu, eine Braue hoch
  S(4, G, F('klinke'), k => {
    k.weg([.1, .55, 'lin']); k.schaerfe(3.2, 5); k.hand(4, 1.1); hinten(k); muster(k); regal(k); ankunft(k);
    A(k, 'haendler', [.78, 3.85], { zu: [-.42, 3.42], arms: 'hipL', emo: [[0, 'smile'], [.9, 'deadpan']], pitch: .25, weich: 0 });
    du(k, [-.42, 3.42], { zu: [.78, 3.85], kopf: 0, arms: [[0, 'down'], [k.w('Eine') - .1, { L: [.42, .3, 'open', 0, 'front'], R: [.42, .3, 'open', 0, 'front'] }], [k.w('Meer') + .45, 'down']], emo: [[0, 'smile'], [k.w('Meer'), 'happy']], pitch: -.25 });
  });
  // 7  Koerper: Haendler dreht sich zum Regal, sachlich · Hand: Knoechel klopfen auf Eiche, Buche, Kiefer, jedes klingt anders · Blick: Brett, dann zurueck zu DU (links ausser Bild)
  S(5, G, F('b_regal'), k => {
    const Z = [k.w('Eiche'), k.w('Buche'), k.w('Kiefer')].map(t => t + .06), i = k.t < Z[0] + .4 ? 0 : k.t < Z[1] + .35 ? 1 : 2, P0 = [0, 1, 2].map(j => B.brett(k, REGAL, j)), u = i ? H.gl((k.t - Z[i - 1] - .38) / .3) : 1, a = P0[Math.max(0, i - 1)], b = P0[i], px = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    k.weg([.15, 1, 'sanft']); k.hand(4, 1.1); hinten(k); muster(k); regal(k);
    A(k, 'haendler', [[Z[0] + .3, .46, 4.02], [Z[1] - .1, .62, 4.02], [Z[1] + .15, .62, 4.02], [Z[2] - .08, .8, 4.02]], { legs: [[0, 'stand'], [Z[0] + .3, 'walk'], [Z[1] - .1, 'stand'], [Z[1] + .15, 'walk'], [Z[2] - .08, 'stand']], blick: [[0, -165], [k.w('Nur') - .3, -165], [k.w('Nur') + .35, 5]], kopf: [[0, 0], [Z[0] + .2, -10], [Z[2] + .3, -10], [Z[2] + .8, -70]], arms: [[0, 'hipL'], [k.w('Nur'), 'klopfen_anR'], [Z[2] + .75, 'hipL']], klopfen: { R: Z }, greif: { R: { px, k: [[Z[0] - .55, 0], [Z[0] - .15, 1], [Z[2] + .4, 1], [Z[2] + .8, 0]] } }, emo: [[0, 'deadpan'], [k.w('Nur'), 'smile'], [Z[2] + .5, 'proud']] });
    Z.forEach((t, j) => k.sfx('klopfen', t, .9, { halbton: [-4, 0, 4][j] }));
  });
  // 8  Koerper: Haendler beugt sich langsam vor, erst wandern die Augen, dann der Kopf · Haende: Zollstock in der Hand sinkt · Blick: an DU vorbei zur Tuer · DU merkt es, sieht nach
  S(6, G, { ...F('klinke'), lead: .5 }, k => {
    k.weg([.3, .7, 'lin']); k.hand(3, 1); hinten(k); muster(k); regal(k); ankunft(k);
    A(k, 'haendler', [.62, 3.88], { zu: [-1.7, 3.5], kopf: [[0, 26], [.5, 26], [1.0, -4]], arms: 'hipL', look: [[0, 0, 0], [.3, -.9, .3]], emo: [[0, 'neutral'], [.5, 'curious']], lean: [[.6, 0], [1.4, 6]] });
    du(k, [-.42, 3.42], { zu: [.78, 3.85], kopf: [[0, 0], [1.0, 0], [1.5, 55]], arms: 'down', emo: [[0, 'smile'], [.9, 'awkward']], look: [[.8, 0, 0], [1.0, .8, 0]] });
  });
  // 9  Nur die Klinke in der Tuer, glaenzt, schwarzer Ring · Kamera schiebt sich heran · die Klinke wackelt einmal winzig (Nils auf der anderen Seite) · leises Klicken
  S([6, 'Klinke'], G, { ...F('b_griff'), off: -.3 }, k => { k.weg([0, 1, 'lin']); k.hand(3, 1); ankunft(k, { wackel: [[.5, 0], [.58, .8], [.72, -.2], [.86, 0]] }); k.sfx('klinke', .52, .35); });
  // 10  Haendler zeigt mit dem Bleistift, fachlich betruebt · DU sieht zwischen ihm und der Klinke hin und her
  S(7, G, F('kreis'), k => {
    const h = k.w('halbe'); k.weg([.86, .74, 'lin']); k.schaerfe(3.4, 4); k.hand(4, 1.1); hinten(k); ankunft(k); muster(k); regal(k);
    A(k, 'haendler', [[0, .74, 3.88], [.8, .56, 3.92]], { zu: [-1.7, 3.6], legs: [[0, 'walk'], [.8, 'stand']], arms: [[0, 'down'], [.3, 'pointF'], [h + .3, 'hipL']], emo: [[0, 'neutral'], [h, 'deadpan']], tilt: [[h, 0], [h + .3, 6]], pitch: .2 });
    du(k, [-.62, 3.4], { zu: [.6, 3.9], kopf: [[0, 40], [h - .1, 40], [h + .35, 0]], arms: 'down', emo: [[0, 'curious'], [h + .2, 'confused']], pitch: -.2 });
  });
  // 11  DU, Stirn kraus, legt den Kopf schief · Haende offen · sieht zum Haendler hoch
  S(8, G, F('klopapier'), k => {
    k.weg([.1, .6, 'lin']); k.hand(4, 1.1); ankunft(k);
    du(k, [-.62, 3.4], { blick: 12, kopf: -14, arms: [[0, 'down'], [k.w('Wieso') - .05, 'shrug'], [k.w('halb') + .55, 'down']], emo: [[0, 'confused'], [k.w('halb') + .5, 'curious']], tilt: [[0, 0], [.4, 8]], pitch: -.2 });
  });
  // 12  Ausstellungstuer offen, Kante zu uns: links DU am einen Griff, rechts der Haendler am anderen · beide Haende liegen auf · Blick: Griff, Griff, einander · Neu: „drinnen“ zeigt er seinen Griff
  const griffe = (k, wa, o = {}) => { const t = muster(k, { auf: .81, ...wa }); return t; };
  const HL = [.17, 3.76, .92]; // Griffhoehe an der Schlosskante des offenen Blatts
  S(9, G, F('b_blatt'), k => {
    const dr = k.w('draußen,'), ri = k.w('drinnen'); k.weg([0, .5, 'sanft']); k.schaerfe(3.4, 4); k.hand(3, 1); hinten(k); regal(k); griffe(k, { auf: [[0, .55], [.6, .81, 'out']] });
    A(k, 'haendler', [.84, 3.74], { zu: [-.5, 3.6], arms: [[0, 'hipL'], [.5, { L: [.4, .3, 'peace', 0, 'front'], R: [.24, .95, 'relax'] }], [dr - .2, { L: [.5, .1, 'point', 0, 'front'], R: [.24, .95, 'relax'] }], [ri - .3, { L: [.3, .5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }]], greif: { L: { welt: [HL[0] + .08, HL[1], HL[2]], k: [[ri - .35, 0], [ri, 1]] } }, emo: [[0, 'smile'], [ri, 'proud']], pitch: [[0, .1], [ri - .2, .4], [ri + .5, .15]] });
    du(k, [-.36, 3.66], { zu: [.9, 3.7], arms: [[0, 'down'], [dr, { R: [.3, .5, 'grip', 0, 'front'], L: [.24, .95, 'relax'] }]], greif: { R: { welt: [HL[0] - .08, HL[1], HL[2]], k: [[dr, 0], [dr + .4, 1]] } }, emo: [[0, 'curious'], [dr + .3, 'smile']], pitch: [[0, -.2], [dr, .3], [ri + .4, -.1]] }); k.sfx('tuer_knarrt', .1, .4);
  });
  // 13  Schnitt durch das Tuerblatt: Klinke, Eisenstift, Klinke; der Stift dreht sich ins Schloss · Metall
  S([9, 'Dazwischen'], G, F('b_blatt'), k => {
    const e = k.w('Eisenstift'); k.weg([.8, .9, 'lin']); k.schaerfe(.5, 16); k.hand(2, 1); k.draw(c => { const g = c.createRadialGradient(960, 520, 100, 960, 540, 1150); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#e3b98a'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
    k.draw(c => { c.fillStyle = 'rgba(95,159,138,.20)'; c.fillRect(0, 0, 960, 1080); B.text(c, 'DRAUSSEN', 330, 200, 92, '#3b6f60'); B.text(c, 'DRINNEN', 1590, 200, 92, '#a8623a'); });
    k.prop('e11_stift', { at: [960, 545, 400], s: [[0, 6.0], [k.d, 6.8, 'sanft']], auf: [[0, 1], [.35, 1], [e + .1, 0, 'io']], strich: .6, dreh: [[0, 0], [e + .35, 0], [e + .6, 32], [e + .85, 0], [e + 1.05, 26], [e + 1.3, 0]], shadow: false }); k.sfx('klinke_einstecken', e + .02, .9); k.sfx('klinke', e + .4, .6); k.sfx('klinke', e + .9, .5);
  });
  // 14  DU drueckt links, drinnen geht die Klinke mit · Haende: DU am Griff, der Haendler laesst seinen los und zeigt es vor · DU begeistert
  S([9, 'Wackelst'], G, F('b_blatt'), k => {
    const a = k.w('einen') - .1, D = [[a, 0], [a + .16, .95], [a + .36, .1], [a + .5, .9], [a + .72, 0]]; k.weg([.45, .8, 'sanft']); k.schaerfe(3.2, 4); k.hand(3, 1); hinten(k); regal(k); griffe(k, { druck: D });
    const dz = -.05 * k.wkf(D);
    A(k, 'haendler', [.84, 3.74], { zu: [-.5, 3.6], arms: { L: [.3, .5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, greif: { L: { welt: [HL[0] + .08, HL[1], HL[2]], k: [[.1, 1], [.5, .55]] } }, emo: [[0, 'smile'], [a + .3, 'proud']], pitch: [[0, .35], [a + .5, .15]] });
    du(k, [-.36, 3.66], { zu: [.9, 3.7], arms: { R: [.3, .5, 'grip', 0, 'front'], L: [.24, .95, 'relax'] }, greif: { R: { welt: [HL[0] - .08, HL[1], HL[2] + dz], k: [[k.d - .45, 1], [k.d - .1, 0]] } }, emo: [[0, 'smile'], [a, 'happy']], pitch: .35 }); for (const t of [a + .1, a + .5]) k.sfx('klinke', t, .7);
  });
  // 14b  Ganz nah auf die Kante: rechts drueckt die Hand des Haendlers, links bewegt sich DUs Klinke von allein, zweimal · niemand haelt sie · Metall, dann Stille
  S([9, 'wackelt'], G, F('b_hand'), k => {
    const D = [[.05, 0], [.2, 1], [.4, .1], [.55, 0], [.75, .9], [.95, 0]]; k.weg([0, 1, 'lin']); k.cam([[0, 780, 610, 1.2], [k.d, 770, 620, 1.25]]); k.hand(2, 1); regal(k); griffe(k, { druck: D });
    A(k, 'haendler', [1.0, 3.62], { zu: [-.5, 3.6], arms: { L: [.3, .5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, greif: { L: { welt: [HL[0] + .08, HL[1], HL[2] - .05 * k.wkf(D)], k: 1 } } }); for (const t of [.12, .7]) k.sfx('klinke', t, .8);
  });
  // 15  Haendler fragt beilaeufig, Kopf schief · DU sieht weg
  S(10, G, F('kreis'), k => {
    k.weg([.74, .60, 'sanft']); k.schaerfe(3.4, 4); k.hand(4, 1.1); hinten(k); ankunft(k); muster(k); regal(k);
    A(k, 'haendler', [.7, 3.85], { zu: [-.45, 3.45], arms: [[0, 'down'], [.3, 'hipL']], emo: [[0, 'curious'], [1.0, 'smile']], tilt: [[0, 0], [.5, 6]], pitch: .25 });
    du(k, [-.45, 3.45], { zu: [.7, 3.85], kopf: [[0, 0], [.9, 0], [1.4, -40]], arms: 'down', emo: [[0, 'neutral'], [.8, 'deadpan']], pitch: [[.8, -.1], [1.4, .3]] });
  });
  // 16  DU nah, sieht auf den Boden, die Schuhspitze reibt · Haende: eine haelt den eigenen Aermel · 0,6 s nach dem Satz nur Atem und Augen, Musik laeuft leise aus
  S(11, G, F('klopapier'), k => {
    const e = k.we('rede.'); k.weg([.1, .95, 'sanft']); k.schaerfe(2.6, 5); k.hand(3, .9); ankunft(k);
    du(k, [-.6, 3.42], { blick: -28, kopf: [[0, 0], [.35, 14]], arms: { L: [-.35, .62, 'grip', 0, 'front'], R: [.2, .92, 'relax'] }, emo: [[0, 'neutral'], [k.w('nicht'), 'sad'], [e + .2, 'deadpan']], look: [[0, 0, .2], [.5, -.4, .9], [e, -.4, .9], [e + .4, .3, .8]], pitch: [[0, .1], [.6, .45]] });
  });
  // 17  DU vorn mit dem Ruecken zur Tuer. Hinten geht sie langsam auf, Nils in Hausschuhen beugt sich heraus, sein Zimmer leuchtet warm · Haende: eine Rolle unterm Arm, die andere vor dem Gesicht · Kopf nach links, nach rechts · DU merkt nichts, atmet aus · Knarren, Schlurfen; Musik aus
  const nils = (k, t, o) => { const q = B.nilsKlopapier(k, (n, p) => t.figur(n, p), o); return q; };
  S(12, G, F('b_nils'), k => {
    const a = k.w('geht'), r = k.w('Einer'), g = k.w('guckt'); k.mood('keine'); k.weg([0, .6, 'sanft']); k.hand(3, .9);
    const t = ankunft(k, { lauf: T.oeffnen(a, 1.5, { bis: .72 }), hinter: B.NILS_TAG, schein: '#ffd9a0' });
    nils(k, t, { welt: [[0, -2.32, 3.6], [r - .2, -2.32, 3.6], [g - .1, -1.62, 3.44, 'lin']], blick: 0, kopf: [[g + .3, 0], [g + .8, 24], [g + 1.6, 24], [g + 2.2, -8]], legs: [[0, 'stand'], [r - .2, 'walk'], [g - .1, 'stand']], lean: [[a, 0], [a + .5, 8], [r - .2, 0], [g - .2, 0], [g + .4, 7]] }); t.davor(); B.schritte(k, 'schlurfen', r - .1, g, .45, .5);
    const o = 3.0; // Es knarrt: erst gehen die Augen zur Seite, dann kratzt sich DU am Ohr und sieht wieder weg
    du(k, [-.02, 4.0], { blick: -20, kopf: [[0, 6], [o + .1, 6], [o + .55, 16], [o + 1.9, 16], [o + 2.5, 0]], arms: [[0, { L: [-.35, .62, 'grip', 0, 'front'], R: [.2, .92, 'relax'] }], [o + .35, { L: [.62, -.6 + .05 * Math.sin(k.t * 22), 'fist', 0, 'front'], R: [.2, .92, 'relax'] }], [o + 1.75, { L: [-.35, .62, 'grip', 0, 'front'], R: [.2, .92, 'relax'] }]], emo: [[0, 'deadpan'], [1.4, 'sad'], [o, 'curious'], [o + 1.0, 'annoyed'], [o + 2.2, 'deadpan']], look: [[0, .3, .8], [1.6, -.3, .8], [o, -.3, .8], [o + .15, -.9, 0], [o + 1.1, -.9, .1], [o + 1.5, .6, .3], [o + 2.4, .2, .8]], tilt: [[o + .3, 0], [o + .7, 9], [o + 1.8, 9], [o + 2.3, 0]], pitch: [[0, .35], [o, .3], [o + .4, .05], [o + 2, .1], [o + 2.6, .35]] }); k.sfx('tuer_knarrt', o - .1, .5, { dist: 4 }); k.sfx('stoff', o + .5, .4);
  });
  // 18  Naeher: Nils sieht nach links, nach rechts, verweilt bei DU, zieht sich zurueck · die Rolle wandert mit dem Kopf und verdeckt ihn · DU angeschnitten
  S([12, 'Er'], G, { ...F('b_rolle'), off: -.7 }, k => {
    const l = k.w('links') - .25, r = k.w('rechts') - .55; k.weg([0, 1, 'lin']); k.hand(3, .9); const t = ankunft(k, { auf: .72, hinter: B.NILS_TAG, schein: '#ffd9a0' });
    nils(k, t, { welt: [[k.d - .55, -1.62, 3.44], [k.d, -2.5, 3.58, 'lin']], legs: [[0, 'stand'], [k.d - .55, 'walk']], blick: 0, kopf: [[l - .3, 0], [l + .15, 28], [r - .3, 28], [r + .2, -46]], lean: [[k.d - .7, 7], [k.d - .3, -4]] }); t.davor(); k.sfx('stoff', l, .4); k.sfx('stoff', r, .4);
  });
  // 19  Die Tuer faellt zu, erst dann dreht DU sich um: nichts · Haende: noch am Aermel, fallen herab · Gesicht: misstrauisch, dann Schulterzucken
  S(13, G, F('b_nils'), k => {
    k.weg([.3, .5, 'lin']); k.hand(4, 1.1); k.shake(.4, .18, 5); const t = ankunft(k, { lauf: T.zufallen(0, .4, { von: .55 }), hinter: B.NILS_TAG, schein: '#ffd9a0' }); t.davor();
    du(k, [[.85, -.02, 4.0], [k.d, -.62, 3.58, 'an']], { blick: [[.42, -20], [.86, -165]], legs: [[0, 'stand'], [.85, 'walk']], arms: [[0, { L: [-.35, .62, 'grip', 0, 'front'], R: [.2, .92, 'relax'] }], [.5, 'down']], emo: [[0, 'deadpan'], [.4, 'surprised'], [.95, 'think']], pitch: [[.35, .35], [.5, 0]] }); B.schritte(k, 'schritte_flur', .95, k.d, .4, .5);
  });
  // 20  Blick zurueck: der Haendler ruft hoeflich der Tuer nach und zeigt nach vorn zum Schild; DU steht schon an der Tuer und zieht die Klinke ab · Metall
  S([14, 'sind'], G, F('gegen'), k => {
    k.weg([.25, .6, 'lin']); k.hand(4, 1.1); const z = .92, t = ankunft(k, { klinke: [[z, 1], [z + .02, 0]] }); weiter(k);
    A(k, 'haendler', [.55, 3.75], { blick: [[0, 178], [.2, 178], [.6, 160]], arms: [[0, { L: [.4, -.05, 'open'], R: [.24, .95, 'relax'] }], [.12, 'pointF']], emo: 'smile', kopf: 10 });
    du(k, [[0, -.72, 3.5], [.42, -1.28, 2.98]], { blick: [[0, 175], [.42, 142], [z + .15, 142], [z + .55, 60]], legs: [[0, 'walk'], [.42, 'stand']], arms: [[0, 'walk'], [.35, 'front'], [z + .25, { L: [.2, .5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }]], greif: { L: { welt: [-1.70, 3.32, .92], k: [[.2, 0], [.5, 1], [z, 1], [z + .3, 0]] } }, hold: [[0, null], [z + .02, { L: 'klinke' }]], emo: [[0, 'think'], [z - .2, 'determined'], [z + .3, 'curious']] }); k.sfx('klinke', z, .7);
  });
  // 21  DU steckt die Klinke in die blaue Tuer, Augen zu, laechelt · unter dem Blatt wird es hell, Meer rauscht (Anschluss 07)
  S([14, 'Fliesen'], G, { ...F('b_weiter'), off: .55 }, k => {
    const d = .5; k.weg([.2, 1, 'sanft']); k.hand(4, 1.1); weiter(k, { klinke: [[d, 0], [d + .02, 1]], spalt: [[d + .25, 0], [d + .75, 1]], schein: '#e8fbff' });
    du(k, [[0, .8, 1.88], [.38, 1.25, 1.72]], { blick: -38, legs: [[0, 'walk'], [.4, 'stand']], arms: [[0, { L: [.2, .5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }]], greif: { L: { welt: [1.70, 1.56, .92], k: [[.1, 0], [d, 1]] } }, hold: [[0, { L: { p: 'klinke', rot: [[.12, 0], [d - .05, 36]] } }], [d + .01, null]], emo: [[0, 'curious'], [.25, 'smile'], [d + .15, 'calm']] }); k.sfx('klinke_einstecken', d, .9); k.sfx('raum', d + .2, .5, { was: 'r_meer', dumpf: .7 });
  });
};
