// Kapitel 11 beliebt. Schulflur e11_schule s (Freitag, Sonne), Omas Hauseingang e11_klein oma/omal (Daemmerung), Wohnungsflur e11_flur a (Abend).
// Aufbau: DU steht rechts neben der Schultuer (1.85, 6.4) wie an einem Schalter, die Schlange steht laengs bis durch den offenen Ausgang auf den Hof zu den Fahrraedern.
// Jede Schultuer geht nur einmal: eigene Farbe, Klinke steckt sichtbar, danach der Ring. Omas Haustuer gehoert zur Kulisse und bleibt ihre eigene.
module.exports = (S, T) => {
  const H = require('./_h')(T), B = require('./_teil_b')(T, H), { A } = H, { rnd } = T, s = 'e11_schule_s', F = n => ({ fahrt: s + '_' + n }), O = 'e11_klein_oma', OL = 'e11_klein_omal';
  T.EMO.b11_streng = { eyes: 'squint', brow: [-4, -18], mouth: 'teeth', red: .5 }; T.EMO.b11_verlegen = { eyes: 'half', brow: [10, 16], mouth: 'crooked' }; // wie strain/awkward, ohne Tropfen
  const DU = [1.04, 6.8], du = (k, w, o) => H.du(k, 11, w, { ...o, sp: { rucksack: 1, ...(o.sp || {}) } });
  // Oeffnet nach innen, Klinke auf DUs Seite: so verdeckt das offene Blatt nie das Loch
  const tuer = (k, farbe, nr, o = {}) => B.innen(k, () => k.tuer({ welt: [1.85, 6.4, 0], blick: 180, freistehend: false, scheinSanft: 1, farbe, seed: nr, anschlag: 'rechts', oeffnet: 'innen', ...o }));
  const KLASSE = '#f3e6cc', LILA = '#8a6fb0', PINK = '#d8668f', ORANGE = '#e2893f', RELAX = [.24, .9, 'relax'], ZEIGT = { L: [.34, .3, 'grip', 0, 'front'], R: RELAX }, GURT = { L: [.02, .28, 'grip', 0, 'front', undefined, .12], R: [.02, .28, 'grip', 0, 'front', undefined, .12] };
  // ---- Schlange: i = 0 vorn. 0..13 = sk1..sk14 im Flur, danach wk1.. mit Jacken auf dem Hof. Jeder mit eigener Haltung, Miene, Blick und eigenem Takt.
  const ARM = ['down', { L: [.22, .9, 'relax'], R: [.3, .42, 'fist', 0, 'front'] }, 'hipL', 'behind', 'crossed', { L: [-.1, .55, 'relax', 0, 'front'], R: [-.05, .6, 'relax', 0, 'front'] }, 'down', 'hips', 'thinkL', { L: [.24, .9, 'relax'], R: [.2, .92, 'relax'] }];
  const EMO = ['happy', 'curious', 'smile', 'joy', 'think', 'smile', 'happy', 'neutral', 'curious', 'proud'];
  const platz = i => [.60 + (i % 2 ? -.07 : .06) + (rnd(i + 3) - .5) * .07 - (i > 13 ? .12 : 0), 5.84 - i * .68 + (rnd(i + 31) - .5) * .12];
  const kind = (k, i, o = {}) => { const n = i < 14 ? 'sk' + (i + 1) : 'wk' + ((i - 14) % 28 + 1), [x, y] = platz(i), t = k.T * (.5 + .22 * rnd(i + 5)) + i * 1.7, dreh = i % 5 === 2 ? -58 : i % 5 === 4 ? 40 : i % 7 === 3 ? 150 : 0, p = k.p3(x, y, 0); if (p.z < .35 && !o.welt) return; const { ruck, ...r } = o;
    const u = ruck ? 1.2 + i * .13 : 0; // eins rueckt auf, die Bewegung laeuft nach hinten durch
    return k.actor(n, { welt: u ? [[u, x, y - .2], [u + .55, x, y, 'lin']] : [x, y], legs: u ? [[u, 'stand'], [u + .02, 'walk'], [u + .55, 'stand']] : 'stand', blick: 90 + dreh + 9 * Math.sin(t), kopf: 26 * Math.sin(t * 1.3 + i) - dreh * .35, look: [.7 * Math.sin(t * 2.1 + i * 2), .15 * Math.sin(t * 1.1)], tilt: 5 * Math.sin(t * .9 + i * 3), lean: i % 6 === 1 ? 4 + 3 * Math.sin(t) : 0, arms: ARM[(i * 3 + (i > 13 ? 1 : 0)) % ARM.length], emo: EMO[(i * 7) % EMO.length], ruhig: true, talk: false, ...(p.z > 5 ? { schlag: 0 } : {}), ...r }); };
  const schlange = (k, von, bis, o = {}) => { for (let i = bis; i >= von; i--) kind(k, i, o); };
  const staub = k => H.staub(k, [-1.6, 1.2], [1.5, 6.5], [.4, 2.2], 26, { r: .005 });
  // Handtuch ueber der Schulter: breit, bunt gestreift, haengt vorn und hinten herunter. Ersetzt das schmale Tuch aus cast.js (dort liest es sich als Schal)
  const TUCH = (c, wo, i) => { if (wo !== 'vorn') return; const w = i.dreh * Math.PI / 180, S = Math.sin(w), Z = Math.cos(w), W = i.B.tw / 2, h = i.B.th; c.save(); c.translate(...i.hip); c.rotate(i.lean); const mx = W * .74 * Z, br = W * (.86 + .3 * Math.abs(S)), n = Z < -.2 ? .62 : .84, wehen = Math.sin(i.t * 1.6) * 3;
    const L = h * n, form = q => { q.moveTo(mx - br * .5, -h + 16); q.quadraticCurveTo(mx - br * .2, -h - 20, mx + br * .1, -h - 16); q.quadraticCurveTo(mx + br * .5, -h - 10, mx + br * .56, -h + 26); q.lineTo(mx + br * .55 + wehen, -h + L); q.lineTo(mx - br * .5 + wehen, -h + L + 5); q.closePath(); }; T.shape(c, form, '#fff4df', { shW: 14 });
    c.save(); c.beginPath(); form(c); c.clip(); [['#ef7a3c', .16, .15], ['#2f9fb0', .37, .13], ['#f3b83a', .55, .1], ['#ef7a3c', .71, .15]].forEach(([f, a, b]) => { c.fillStyle = T.col ? T.col(f) : f; c.beginPath(); c.moveTo(mx - br, -h + L * a); c.quadraticCurveTo(mx, -h + L * a + 9, mx + br, -h + L * a - 2); c.lineTo(mx + br, -h + L * (a + b) - 2); c.quadraticCurveTo(mx, -h + L * (a + b) + 9, mx - br, -h + L * (a + b)); c.fill(); }); c.restore();
    for (let j = 0; j < 7; j++) { const x = mx - br * .44 + j * br * .155 + wehen; T.line(c, [[x, -h + L + 2], [x + wehen * .4, -h + L + 17]], 6, '#ef7a3c'); } c.restore(); };
  const brandt = (k, w, o) => A(k, 'brandth', w, { ...o, sp: { koerperteil: TUCH, ...(o.sp || {}) } });
  // Oles Griff am Aermel: genau auf dem gruenen Streifen von DUs rechtem Unterarm (Bildpunkt aus dem gezeichneten Arm). Rot bleibt auf der Handseite, Gelb auf der Ellbogenseite frei.
  const STREIF = { aermel: 0, farbeDazu: [['#d23b2f', -.35], ['#3f9b57', 1], ['#f0b92e', 2.35]].map(([farbe, i]) => ({ farbe, wo: 'aermelL', i, nass: 0 })), rucksack: 1 };
  const gruen = (r, a, q = .47) => r && a ? r.W([a.h[0] + (a.k[0] - a.h[0]) * q, a.h[1] + (a.k[1] - a.h[1]) * q]) : null;
  const oleHaelt = (k, w, px, o) => A(k, 'ole', w, { ...o, sp: { dims: { ...k.E.cast.ole.dims, arm: [84, 80] }, handS: .8 }, greif: { L: { px, ...(o.kf ? { k: o.kf } : { k: 1 }) } } });
  // Gluehwuermchen: weicher Schein, jedes blinkt in eigenem Takt und zieht kleine Schleifen
  const gluehen = (k, n = 16, kraft = 1) => k.draw(c => { const t = k.T; for (let i = 0; i < n; i++) { const x = -2.6 + 4.0 * rnd(i + 2) + .22 * Math.sin(t * (.5 + .3 * rnd(i)) + i * 2), y = -2.3 + 1.7 * rnd(i + 21) + .15 * Math.cos(t * .6 + i), z = .25 + 1.35 * rnd(i + 44) + .12 * Math.sin(t * .9 + i * 3), p = k.p3(x, y, z); if (p.z < .5) continue; const a = kraft * Math.pow(.5 + .5 * Math.sin(t * (1.1 + .7 * rnd(i + 9)) + i * 2.4), 2), r = Math.min(34, p.ppm * .05), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(255,250,190,${.95 * a})`); g.addColorStop(.18, `rgba(236,246,120,${.7 * a})`); g.addColorStop(1, 'rgba(220,240,110,0)'); c.fillStyle = g; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); } });

  // 1  Koerper: DU lehnt neben der Schultuer wie hinter einem Schalter, richtet sich auf · Haende: rechte Hand haelt die Klinke hoch, linke winkt den Naechsten heran · Gesicht: stolz, Blick zu den Ersten, dann die Schlange hinunter · nach 1,2 s rueckt die ganze Schlange auf, eins nach dem anderen · Stimmengewirr, Schritte · Sonnenbahnen, Staub, 24 verschiedene Kinder
  S(1, s, F('b_schalter'), k => {
    k.weg([0, .8, 'sanft']); k.schaerfe(4.5, 4); k.hand(4, 1.1); k.mood('m_ukulele'); k.sfx('raum', 0, 1, { was: 'r_menge' }); k.sfx('hall', 0, 1, { was: 'flur' }); staub(k);
    schlange(k, 0, 23, { ruck: 1 }); tuer(k, KLASSE, 12); const hoch = [.62, .24, 'grip', 0, 'front'];
    du(k, DU, { blick: [[0, 205], [2.2, 205], [2.9, 222]], kopf: [[0, -26], [1.6, -30], [2.4, 14]], arms: [[0, { L: hoch, R: RELAX }], [1.2, { L: hoch, R: [.42, .22, 'open', .5, 'front'] }], [2.5, ZEIGT]], hold: { L: 'klinke' }, emo: [[0, 'smile'], [1.1, 'happy'], [2.6, 'smile']], pitch: -.05 });
    B.schritte(k, 'schritte_flur', 1.25, 3.4, .21, .35);
  });
  // 2  Schlange · die Kamera laeuft an allen vorbei zum offenen Ausgang, draussen stehen sie bis zu den Fahrraedern · jedes Kind anders, zwei drehen sich nach uns um · Neu: immer andere Gesichter, dann der sonnige Hof · Gemurmel, draussen heller
  S([1, 'Schlange'], s, F('b_lang'), k => { k.weg([.02, 1, 'sanft']); k.hand(4, 1.1); staub(k); schlange(k, 1, 25); k.sfx('wusch_sanft', .2, .35); });
  // 3  Koerper: Kind mit Baskenmuetze stellt sich auf die Zehen · Haende: eine an der Kamera, die andere streckt sich ueber die Muetze · Blick zu DU, strahlend · DU nickt fachlich
  S([1, 'Einer'], s, F('b_vorn'), k => {
    k.weg([0, .3, 'lin']); k.schaerfe(3.6, 4); k.hand(4, 1.1); schlange(k, 1, 9); tuer(k, KLASSE, 12);
    kind(k, 0, { sp: { dims: { arm: [k.kf([[.3, 70], [.55, 158, 'io']]), k.kf([[.3, 66], [.55, 150, 'io']])] } }, welt: [.62, 5.72], dy: [[.25, 0], [.6, 15]], blick: [[0, 88], [.4, 122]], kopf: [[0, 18], [.4, -20], [1.0, 4]], look: [0, -.1], lean: 0, tilt: [[0, 0], [.4, -10], [1.2, -8]], arms: [[0, 'down'], [.12, { L: [.0, .22, 'grip', 0, 'front'], R: [.4, -1.05, 'pointup', 0, 'front'] }]], legs: [[0, 'stand'], [.25, 'zehen']], emo: [[0, 'smile'], [.3, 'joy']] });
    du(k, DU, { blick: 214, kopf: [[0, -20], [.7, -6]], arms: ZEIGT, hold: { L: 'klinke' }, emo: 'smile', pitch: [[.5, -.05], [.75, .3], [1.0, 0]] }); k.sfx('stoff', .2, .4);
  });
  // 4  Koerper: Kind mit Sonnenhut und Schwimmring wippt · Haende: haelt den Ring, dann Arm hoch mit der Uhr · Blick: DU, dann Uhr bei „sechsten“, streng · DU sieht auch auf die Uhr
  S([1, 'Eine', 2], s, F('b_vorn'), k => {
    const a = k.w('aber') - .1, u = k.w('sechsten'), UHR = [-.05, .22, 'fist', 0, 'front']; k.weg([.45, .85, 'lin']); k.schaerfe(3.2, 4); k.hand(4, 1.1); schlange(k, 2, 10); tuer(k, KLASSE, 12);
    // Uhr sitzt fest am Handgelenk, das ganze Bild lang
    const uhr = (c, i) => { const A = i.aR; if (!A) return; const x = A.h[0] + (A.k[0] - A.h[0]) * .3, y = A.h[1] + (A.k[1] - A.h[1]) * .3; c.save(); c.translate(x, y); c.rotate(Math.atan2(A.k[1] - A.h[1], A.k[0] - A.h[0])); T.shape(c, T.rr(-10, -23, 20, 46, 5), '#e8604a', { lw: 5, sh: false }); T.shape(c, T.ell(0, 0, 17, 17), '#fffdf4', { lw: 5, sh: false }); c.rotate(-Math.atan2(A.k[1] - A.h[1], A.k[0] - A.h[0])); T.line(c, [[0, 0], [0, -11]], 3); T.line(c, [[0, 0], [7, 0]], 3); c.restore(); };
    kind(k, 1, { front: uhr, welt: [.62, 5.72], blick: 84, kopf: [[0, 20], [a, 20], [a + .4, 6], [u + .7, 24]], tilt: 0, lean: 0, look: [[0, 0, 0], [a + .1, -.2, .8], [u + .6, 0, 0]], pitch: [[0, 0], [a, 0], [a + .35, .55], [u + .6, .55], [u + .9, 0]], crouch: [[0, 0], [.4, .08], [.8, 0], [1.2, .08], [1.5, 0]], arms: [[0, 'hips'], [a, { L: RELAX, R: UHR }], [u + .8, 'hips']], emo: [[0, 'joy'], [a + .1, 'determined'], [u + .8, 'smile']] });
    du(k, DU, { blick: 214, kopf: [[0, -20], [a, -20], [a + .5, 0]], arms: ZEIGT, hold: { L: 'klinke' }, emo: [[0, 'happy'], [a + .3, 'curious'], [u + .8, 'smile']], pitch: [[a, 0], [a + .4, .2], [u + .9, 0]] });
  });
  // 5  Koerper: Brandt steht als Letzter zwischen Fahrraedern und Kindern, Handtuch ueber der Schulter, wippt auf den Fersen · Haende auf dem Ruecken · Blick: weg, hoch in den Himmel, ein Seitenblick zu uns, schnell wieder weg · das Kind vor ihm dreht sich langsam um · Voegel, Hof
  S(2, s, F('b_hof'), k => {
    k.weg([[0, .06, 'lin'], [1.5, .8, 'io'], [k.d, .96, 'lin']]); k.schaerfe(4.2, 4); k.hand(4, 1.1); k.sfx('raum', 0, .8, { was: 'r_garten' }); schlange(k, 14, 21);
    kind(k, 22, { welt: [.16, -9.1], blick: [[0, 84], [1.2, 84], [1.9, 212]], kopf: [[1.1, 0], [1.5, 30], [1.9, 14]], arms: 'behind', emo: [[0, 'neutral'], [1.8, 'curious']], pitch: [[1.6, 0], [2.1, -.35]], lean: 0 });
    brandt(k, [-.12, -9.95], { blick: 112, kopf: [[0, 72], [1.3, 72], [1.7, 4], [2.1, 4], [2.45, 76]], look: [[0, .3, -.6], [1.4, .3, -.6], [1.6, -.2, 0], [2.15, 0, 0], [2.3, .6, -.6]], pitch: [[0, -.3], [1.4, -.3], [1.7, 0], [2.2, 0], [2.6, -.4]], arms: 'behind', emo: [[0, 'neutral'], [1.7, 'b11_verlegen'], [2.3, 'neutral']], legs: [[0, 'stand'], [.8, 'zehen'], [1.2, 'stand']] });
  });
  // 6  Koerper: Brandt steht ploetzlich ganz vorn, sieht sich um, beugt sich zu DU hinunter · Hand halb vor dem Mund · Blick: ueber die Schulter, dann DU · dahinter lehnen sich zwei Kinder seitlich heraus · leise
  S(3, s, F('b_vorn'), k => {
    const w = k.w('Wie'); k.weg([.1, .5, 'lin']); k.schaerfe(3.6, 4); k.hand(3, 1); tuer(k, KLASSE, 12); k.sfx('raum', 0, 1, { was: 'r_menge' });
    for (let i = 9; i >= 2; i--) kind(k, i, i < 5 ? { lean: [[1, 0], [1.6, i % 2 ? 12 : -12]], emo: 'curious', kopf: 10 } : {});
    brandt(k, [.42, 5.62], { blick: [[0, 70], [w, 62]], kopf: [[0, 50], [.7, 50], [1.2, 0], [w, 6]], lean: [[0, 0], [w - .5, 0], [w + .2, -9]], arms: [[0, 'down'], [w - .45, { L: [.2, .9, 'relax'], R: [.12, .02, 'flach', 0, 'front', undefined, .3] }]], emo: [[0, 'b11_verlegen'], [w, 'curious']], pitch: [[0, 0], [w, .3]] });
    du(k, DU, { blick: 222, kopf: [[0, -14], [1, 0]], arms: ZEIGT, hold: { L: 'klinke' }, emo: [[0, 'surprised'], [1.0, 'curious']], pitch: -.35 }); k.sfx('schritte_flur', .1, .4); k.sfx('stoff', w, .4);
  });
  // 7  DU nah, Augen auf das Handtuch, dann hoch, eine Braue · Haende: Klinke sinkt · Brandt links angeschnitten von hinten, unscharf · 0,6 s trocken halten
  S([3, 'Wetter'], s, F('klassetuer'), k => {
    k.weg([.55, .85, 'lin']); k.schaerfe(3.4, 4); k.hand(3, .9); tuer(k, KLASSE, 12);
    brandt(k, [.5, 5.42], { blick: 58, weich: 3, kopf: [[0, 0], [.9, 0], [1.2, -8]], lean: 7, arms: 'down', pitch: .3, emo: 'curious' });
    du(k, [1.42, 6.8], { blick: 214, kopf: 0, arms: ZEIGT, hold: { L: 'klinke' }, blinz: -.2, emo: [[0, 'curious'], [.42, 'deadpan'], [1.35, 'smile']], tilt: [[0, 0], [.35, 0], [.6, -6], [1.3, -4]], look: [[0, .4, .7], [.45, .4, .7], [.62, .5, -.4]], pitch: [[0, .22], [.45, .22], [.75, -.2]] });
  });
  // 8  Koerper: Ole tritt vor, drei kleine Schritte, stellt die Schuhe genau nebeneinander · Haende an den Rucksackgurten · Blick zu DU hinauf · die anderen dahinter sehen zu · Schritte einzeln zu hoeren
  S(4, s, F('b_vorn'), k => {
    k.weg([.25, .7, 'sanft']); k.schaerfe(3.4, 4); k.hand(3, 1); tuer(k, KLASSE, 12); schlange(k, 2, 9);
    A(k, 'ole', [[0, .6, 4.75], [.2, .6, 4.75], [1.2, .56, 5.55, 'lin']], { blick: [[0, 90], [1.1, 90], [1.5, 60]], kopf: [[1.1, 0], [1.6, 14]], legs: [[0, 'stand'], [.2, 'walk'], [1.2, 'stand']], arms: GURT, emo: [[0, 'neutral'], [1.5, 'worried'], [2.2, 'smile']], pitch: [[1.1, .25], [1.7, -.25]] });
    du(k, DU, { blick: 218, kopf: [[0, -16], [.8, 0]], arms: ZEIGT, hold: { L: 'klinke' }, emo: [[0, 'happy'], [1.3, 'curious'], [2.2, 'smile']], pitch: [[0, -.1], [1, .2]] }); B.schritte(k, 'schritte_flur', .3, 1.2, .3, .35);
  });
  // 9  Koerper: Ole zeigt, wie weit das ist: beide Arme so breit es geht, dann noch ein bisschen auf die Zehen, es reicht nicht · Blick: linke Hand, rechte Hand, DU · laesst die Arme fallen
  S([4, 'Vierhundert'], s, F('b_ole'), k => {
    k.weg([0, .45, 'sanft']); k.schaerfe(2.6, 5); k.hand(3, .9);
    A(k, 'ole', [.42, 6.95], { blick: -42, kopf: [[.2, 0], [.6, -34], [1.0, 34], [1.5, 24]], legs: [[0, 'stand'], [.7, 'zehen'], [1.6, 'stand']], arms: [[0, { L: [.3, .4, 'open', 0, 'front'], R: [.3, .4, 'open', 0, 'front'] }], [.1, { L: [.98, -.08, 'open', 0, 'front'], R: [.98, -.12, 'open', 0, 'front'] }], [1.55, 'down']], emo: [[0, 'curious'], [.7, 'b11_streng'], [1.5, 'smile']], look: [[.2, 0, 0], [.5, -.8, 0], [.9, .8, 0], [1.4, .5, -.3]] }); k.sfx('stoff', .1, .4);
  });
  // 10  Koerper: DU steckt an, die Tuer schwingt nach innen auf, Knie beugen, Anlauf; Ruck; beide werden einen Schritt gezogen · Haende: rechte steckt die Klinke ein, drueckt sie; Oles Hand packt den Aermel · Blick: Klinke, Oma-Haus, erschrocken zurueck · Klicken, Tuer, Stoff
  const oma = { klinke: 1, auf: .74, hinter: { fahrt: O + '_b_tor', zoom: 1.7 }, schein: '#c9b8ff', scheinKraft: .5 };
  S(5, s, F('b_anlauf'), k => {
    const a = k.w('an') - .02, r = k.w('reinrennen') - .1, h = k.w('hält'); k.mood('m_warm'); k.weg([0, .75, 'sanft']); k.hand(4, 1.1); k.shake(h + .08, .16, 5);
    // klinke .02 .. 1: die Tuer zeichnet Griff und Vierkant selbst, 20 cm davor bis ganz eingesteckt; die Hand folgt ihr bis das Blatt aufgeht
    const t = tuer(k, KLASSE, 12, { hinter: O + '_b_tor', schein: oma.schein, scheinKraft: .5, klinke: [[0, 0, 'hold'], [a, 1, 'hold']], lauf: T.oeffnen(a + .3, .9, { bis: .74 }) }), gr = t.griff(k).welt, g = [gr[0] - k.kf([[0, .26], [a - .3, .16], [a - .13, .07], [a, 0]]), gr[1], gr[2] - k.kf([[0, .36], [a - .3, .3], [a - .13, .2], [a, 0]])];
    const DX = [[0, 1.14, 6.98], [.3, 1.14, 6.98], [a - .1, 1.32, 6.97], [r, 1.32, 6.97], [h - .36, 1.28, 6.99], [h, 1.5, 6.76, 'in'], [h + .1, 1.53, 6.73, 'out'], [h + .42, 1.38, 6.9, 'io']], kx = n => k.wkf(DX.map(q => [q[0], q[n], q[3] || 'io'])), x = kx(1), y = kx(2); let arm;
    const D = t.figur('du', { welt: DX, blick: [[0, -48], [r, -52], [h + .3, -52], [h + .9, -78]], ruhig: true, sp: { ...STREIF, dims: { ...k.E.cast.du.dims, arm: [k.kf([[r - .1, 92], [r + .2, 72]]), k.kf([[r - .1, 88], [r + .2, 70]])] } }, hold: [[0, { L: { p: 'klinke', rot: [[0, 4], [a - .3, 4], [a, -16]] } }], [a, null]], front: (c, i) => { arm = i.aL; }, kopf: [[0, -14], [a + .4, 0], [h + .2, 0], [h + .7, -52]], legs: [[0, 'stand'], [.3, 'walk'], [a - .1, 'stand'], [h - .36, 'walk'], [h + .06, 'wide'], [h + .5, 'stand']], crouch: [[r - .1, 0], [r + .16, .2], [r + .34, .08], [h - .38, .26], [h - .08, .02]], lean: [[r, 0], [r + .2, -6], [h - .38, -8], [h - .04, 13], [h + .12, 15], [h + .42, -4], [h + .8, 0]], arms: [[0, { L: [.3, .4, 'grip', 0, 'front'], R: RELAX }], [r + .05, { L: [.5, .62, 'relax'], R: [.3, .3, 'fist', 0, 'front'] }], [h + .5, { L: [.6, .55, 'relax'], R: RELAX }]], greif: { L: { welt: k.t < r ? g : [x - .37, y + .02, .4], k: [[0, 1], [a + .56, 1], [a + .82, 0], [h - .34, 0], [h - .06, 1]] } }, emo: [[0, 'determined'], [a + .5, 'joy'], [h + .05, 'surprised'], [h + .6, 'curious']] });
    oleHaelt(k, [[0, .1, 6.98], [h - .4, .1, 6.98], [h - .06, .44, 6.89], [h + .1, .56, 6.84], [h + .42, .38, 6.94]], gruen(D, arm) || [0, 0], { kf: [[h - .32, 0], [h - .06, 1]], blick: 0, kopf: [[0, -30], [h, -10], [h + .5, -34]], legs: [[0, 'stand'], [h - .4, 'walk'], [h - .06, 'wide']], lean: [[h - .1, 0], [h + .1, -11], [h + .6, -5]], arms: [[0, GURT], [h - .42, { L: [.5, .1, 'grip', 0, 'front'], R: [.2, .7, 'relax'] }]], emo: [[0, 'curious'], [h - .4, 'worried'], [h + .1, 'b11_streng'], [h + .7, 'worried']] }); t.davor();
    k.sfx('klinke_einstecken', a - .03, .9); k.sfx('schritte_flur', .5, .4); B.schritte(k, 'schritte_flur', h - .3, h + .1, .2, .5); k.sfx('stoff', h, 1);
  });
  // 11  Nur Hand und Aermel: Oles kleine Hand haelt genau den gruenen Streifen zwischen rot und gelb · DUs Hand laesst locker · Stoff zieht Falten, dann still
  S([5, 'Am', 2], s, F('b_aermel'), k => {
    k.weg([0, 1, 'lin']); k.hand(2, .9); const z = .4 + .008 * Math.sin(k.t * 3), t = tuer(k, KLASSE, 12, oma); let arm;
    const D = t.figur('du', { welt: [1.38, 6.9], blick: -78, kopf: -52, ruhig: true, sp: { ...STREIF }, front: (c, i) => { arm = i.aL; }, arms: { L: [.6, .55, 'relax'], R: RELAX }, greif: { L: { welt: [1.01, 6.92, z], k: 1 } }, emo: 'curious', pitch: .3 });
    oleHaelt(k, [.53, 6.92], gruen(D, arm) || [0, 0], { blick: 0, kopf: -20, lean: -5, arms: { L: [.5, .1, 'grip', 0, 'front'], R: [.2, .7, 'relax'] }, emo: 'worried', pitch: .3 }); k.sfx('stoff', .15, .5);
  });
  // 12  Ole nah, haelt weiter fest · Augen erst auf dem Streifen, dann langsam hoch zu DU · sagt es ganz leise, kein Laecheln vorher, danach ein kleines · Musik nur ganz leise, Atem · 0,5 s nach dem Satz stehen lassen
  S(6, s, F('b_ole'), k => {
    const o = k.w('klopft') - .15; k.weg([.1, .5, 'sanft']); k.schaerfe(2.3, 6); k.hand(2, .8); k.cam([[0, 960, 612, 1.16], [k.d, 960, 606, 1.16]]); let arm;
    const D = du(k, [1.4, 6.9], { blick: -100, kopf: -50, weich: 2, arms: { L: [.6, .55, 'relax'], R: RELAX }, sp: { ...STREIF, aermel: 0 }, streifen: 0, front: (c, i) => { arm = i.aL; }, greif: { L: { welt: [.8, 6.9, .52], k: 1 } }, emo: 'neutral', pitch: .3, look: [-.6, .4] }); k.sfx('atem', .1, .25);
    oleHaelt(k, [.6, 6.92], gruen(D, arm, .72) || [0, 0], { tiefe: -.5, blick: -18, kopf: [[0, 0], [o, 0], [o + .55, 8]], arms: { L: [.5, .1, 'grip', 0, 'front'], R: [.2, .8, 'relax'] }, look: [[0, .5, .8], [o - .1, .5, .8], [o + .12, .4, -.5]], pitch: [[0, .4], [o, .4], [o + .6, -.22]], emo: [[0, 'neutral'], [o + .3, 'worried'], [k.d - .7, 'smile']], tilt: [[o, 0], [o + .6, 4]] });
  });
  // 13  Durch die offene Schultuer: Omas Haus in der Daemmerung · Ole geht voran, DU hinterher · Haende: Oles an den Gurten, DUs haengen · Schritte von Linoleum auf Stein
  S(7, s, F('b_durch'), k => {
    k.weg([0, .7, 'lin']); k.hand(3, 1); const t = tuer(k, KLASSE, 12, oma), P = (x, y) => t.punkt(x, y).slice(0, 2);
    t.figur('ole', { welt: [[0, ...P(-.12, -.1)], [k.d, ...P(-.22, 1.35), 'lin']], blick: 0, ruhig: true, legs: 'walk', arms: GURT, emo: 'calm' });
    t.figur('du', { welt: [[0, 1.04, 7.46], [.3, 1.04, 7.46], [k.d, 1.16, 7.26, 'lin']], blick: -48, kopf: 0, ruhig: true, sp: { aermel: 3, rucksack: 1 }, legs: [[0, 'stand'], [.3, 'walk']], arms: 'down', emo: 'curious' }); t.davor(); B.schritte(k, 'schritte_stein', .15, k.d, .38, .4);
  });
  // 14  Koerper: Ole steht seitlich an Omas eigener Tuer, Ohr nah am Holz · Hand: zwei Knoechel, zweimal, ganz leise · Blick: aufs Holz, dann horcht er · DU daneben haelt die Luft an · Gluehwuermchen, Grillen · dunkles Fenster
  // Beide Figuren spielen 14 und 15 in EINER Zeit durch (Z = Sekunden seit Beginn von 14), so passt der Lichtwechsel ohne Doppelbild
  const KN = [.33, .0, .7], KL = [.62, 1.12];
  const haustuer = (k, hell, L) => { // L = Zeitpunkt, an dem das Licht angeht
    const ton = hell ? '#efdccb' : '#d2c8ea', haende = { L: [.0, .45, 'relax', 0, 'front'], R: [.02, .5, 'relax', 0, 'front'] };
    du(k, [-.98, -1.3, -.09], { ton, blick: [[0, 34], [L + .5, 34], [L + 1.1, 24]], kopf: [[0, 0], [1.7, 0], [2.2, -14], [L + .1, -14], [L + .5, -4]], arms: [[0, 'down'], [1.2, haende], [L + .8, 'down']], emo: [[0, 'curious'], [1.6, 'worried'], [L + .25, 'surprised'], [L + .85, 'touched']], look: [[0, .1, 0], [1.6, .3, -.2], [L + .2, .3, -.2], [L + .35, .4, -.7]], pitch: [[0, -.05], [L + .2, -.05], [L + .7, -.35]] });
    const ab = k.wkf([[0, .05], [.36, .12], [KL[0], 0, 'in'], [KL[0] + .06, 0], [.86, .11], [KL[1], 0, 'in'], [KL[1] + .1, 0], [1.4, .05]]), nah = 1 - Math.min(1, ab / .06), F = [KN[0], KN[1] - ab, KN[2] + ab * .35], q = k.p3(KN[0], KN[1], KN[2]); // Kontaktschatten: wandert von der Seite unter die Knoechel und wird dabei dunkel und scharf
    if (k.wt < 1.5) k.draw(c => { const m = q.ppm, d = -.006 + .05 * (1 - nah), g = c.createRadialGradient(q.x + m * d, q.y + m * d * 1.2, 0, q.x + m * d, q.y + m * d * 1.2, m * (.055 + .03 * (1 - nah))); g.addColorStop(0, `rgba(12,8,34,${(.28 + .42 * nah) * Math.min(1, (1.5 - k.wt) / .25)})`); g.addColorStop(1, 'rgba(12,8,34,0)'); c.fillStyle = g; c.fillRect(q.x - m * .2, q.y - m * .2, m * .4, m * .4); });
    A(k, 'ole', [.075, -.34, .04], { ton, blick: 38, arms: [[0, 'klopfen_anR'], [1.42, 'down']], greif: { R: { welt: F, k: [[0, 1], [1.24, 1], [1.5, 0]] } }, lean: [[0, 0], [1.5, 0], [2.0, 7], [2.6, 7], [L + .4, 0]], crouch: [[1.5, 0], [1.75, -.03], [2.1, .02]], kopf: [[0, 0], [1.4, 0], [1.9, 18], [2.5, 18], [2.7, 10], [L + .1, 10], [L + .4, 0]], tilt: [[1.4, 0], [1.9, 10], [L + .1, 10], [L + .45, 0]], emo: [[0, 'neutral'], [1.6, 'curious'], [L + .35, 'smile']], look: [[0, .4, .3], [1.5, .4, .3], [1.8, .5, 0], [2.3, -.2, .1], [2.6, .5, -.3]], pitch: [[0, .15], [1.4, .15], [1.8, 0], [L + .2, 0], [L + .6, -.2]] });
  };
  S([7, 'Zweimal'], O, { fahrt: O + '_b_klopf' }, k => {
    k.weg([0, .62, 'lin']); k.hand(1, .9); k.sfx('raum', 0, .8, { was: 'r_nacht' }); k.sfx('hall', 0, .3, { was: 'aussen' }); gluehen(k, 16, .85); haustuer(k, 0, k.w('Licht') - .06);
    for (const t of KL) k.sfx('klopfen', t, .32, { halbton: 3 }); k.sfx('atem', 1.55, .3);
  });
  // 15  dieselbe Fahrt, jetzt brennt Licht: Fenster, Lampe, warmer Schein auf dem Weg · Ole richtet sich auf, laechelt klein · DU sieht das Licht an, der Mund geht ein wenig auf, wird ruhig · nach dem Satz 0,8 s nichts als Gluehwuermchen
  S([7, 'Licht'], OL, { fahrt: OL + '_b_klopf' }, k => {
    const v = k.E.shots[k.shot.i - 1], k2 = Object.create(k), ab = v ? v.d : 2.9; k2.t = k.t + ab; k2.wt = k.wt + ab; k.trans('dissolve', .2); k.weg([.62, 1, 'lin']); k.hand(1, .9); gluehen(k, 16, .85); haustuer(k2, 1, ab); k.sfx('diele', .25, .3, { dumpf: .6 });
  });
  // 16  DU mittendrin, von vorn; ringsum winkende Haende im Vordergrund · DU klatscht ab, dreht den Kopf hin und her, lacht · Stimmen laut, Musik wieder froehlich
  const drum = (k, L) => L.forEach(([n, x, y, b, a, o = {}]) => k.actor(n, { welt: [x, y], ruhig: true, talk: false, blick: b, arms: a, emo: 'joy', crouch: [[0, .1], [.22 + x * .1, 0], [.5, .1], [.8, 0]], ...o }));
  S(8, s, F('klassetuer'), k => {
    k.mood('m_ukulele'); k.sfx('raum', 0, 1.2, { was: 'r_menge' }); k.sfx('hall', 0, 1, { was: 'flur' }); k.weg([.0, .5, 'lin']); k.hand(5, 1.3); tuer(k, KLASSE, 12, { ring: 1 });
    const KP = [.6, 7.2, .57], kz = [[0, .2], [.12, .05], [.32, 1, 'in'], [.4, 1], [.56, 0]]; // abklatschen: beide holen kurz aus, Handflaechen treffen sich im selben Punkt
    drum(k, [['sk5', .26, 7.36, -20, { L: [.5, .1, 'open', 0, 'front'], R: RELAX }, { crouch: [[0, .08], [.3, 0], [.55, .06], [.8, 0]], greif: { L: { welt: KP, k: kz } }, kopf: -14 }]]); du(k, [1.1, 6.95], { blick: 214, kopf: [[0, -22], [.45, -22], [.8, 18]], arms: [[0, { L: [.55, .5, 'open', 0, 'front'], R: RELAX }], [.46, { L: [.34, .7, 'relax', 0, 'front'], R: [.95, .1, 'open', 0, 'front'] }]], greif: { L: { welt: KP, k: kz } }, crouch: [[0, .06], [.3, 0]], emo: 'joy' });
    drum(k, [['sk6', .85, 5.1, 96, { L: RELAX, R: [.3, -.15, 'open', .9, 'front', undefined, .95] }, { weich: 3 }]]); k.sfx('klasse_murmelt', 0, .6); k.sfx('kinder_lachen', 0, .8, { nr: 0, dauer: 3 }); k.sfx('landung', .32, .5, { halbton: 9 });
  });
  // 17  Tuer lila: Paris in der Morgensonne · Kind mit Baskenmuetze huepft hindurch, Kamera schwingt · DU steht daneben und winkt durch
  const halten = (k, o = {}) => du(k, [1.06, 7.42], { blick: [[0, 230], [.4, 250]], kopf: 10, arms: { L: RELAX, R: [.42, -.2, 'open', .6, 'front'] }, emo: 'happy', ...o });
  const los = (k, t, { zx = -.26, xs = -.12, ys = -.45, ...o } = {}) => ({ welt: [[0, ...t.punkt(xs, ys).slice(0, 2)], [k.d + .1, ...t.punkt(zx, 2.2).slice(0, 2), 'lin']], blick: 0, ruhig: true, talk: false, legs: 'run', arms: 'run', emo: 'joy', ...o });
  const reise = (k, farbe, nr, hinter, schein, wer, o = {}, ho = {}) => { const t = tuer(k, farbe, nr, { klinke: 1, auf: .74, hinter, schein, ...o.tuer }); halten(k, ho); t.figur(wer, los(k, t, o.kind)); t.davor(); B.schritte(k, o.schritt || 'schritte_flur', .05, .5, .2, .5); };
  S([8, 'reden'], s, F('b_durch'), k => { k.weg([.1, .8, 'lin']); k.hand(5, 1.3); reise(k, LILA, 8, { fahrt: 'e11_klein_paris_tot', bei: 0, zoom: 1.0, dreh: 15, neigung: -6, weich: 0 }, '#ffe2a8', 'sk1'); });
  // 18  Tuer pink: Strand · Sonnenhut mit Schwimmring rennt los, der Pferdeschwanz fliegt · Wellen
  S([8, 'dir'], s, F('klassetuer'), k => { k.weg([.7, .1, 'lin']); k.hand(5, 1.3); reise(k, PINK, 9, 'e11_strand_t_gegen', '#e8fbff', 'sk2', { kind: { zx: -1.15, xs: -.2, ys: .35 }, tuer: { auf: .62 } }, { blick: 262, kopf: 34 }); k.sfx('welle', 0, .5); });
  // 19  Tuer orange: Schnee weht heraus · Kind mit Skibrille stapft hinein · Wind
  S([8, 'wollen'], s, F('b_durch'), k => { k.weg([.9, .2, 'lin']); k.hand(5, 1.3); reise(k, ORANGE, 10, 'e11_eis_t_gegen', '#e6f2ff', 'sk3', { kind: { sp: { kopfteil: (c, vorn, i) => { k.E.cast.sk3.kopfteil(c, vorn, i); if (!vorn || Math.cos((i.w || 0) * Math.PI / 180) > .3) return; T.line(c, [[-166, -78], [-60, -66], [60, -66], [166, -78]], 34); T.line(c, [[-166, -78], [-60, -66], [60, -66], [166, -78]], 23, '#5f7cb0'); T.shape(c, T.rr(-26, -84, 52, 36, 8), '#8fa8d6', { lw: 6, sh: false }); } } }, schritt: 'schritte_schnee', tuer: { mitbringsel: { art: 'schnee', t: 0, dauer: 1.2 } } }, { emo: 'laugh' }); });
  // 20  Tuer zu, Ring wird schwarz, DU zieht die Klinke ab und haelt sie hoch · ringsum gehen alle Haende hoch · DU lacht, mittendrin · Zischen, Metall
  S([8, 'irgendwohin'], s, { ...F('b_anlauf'), off: .5 }, k => {
    k.weg([.2, .8, 'lin']); k.hand(5, 1.2); const t = tuer(k, ORANGE, 10, { klinke: [[0, 1, 'hold'], [.14, 0, 'hold']], lauf: T.verbrauchen(.02, .2) }), gr = t.griff(k).welt, g = [gr[0] - k.kf([[.14, 0], [.36, .24, 'out']]), gr[1], gr[2] - k.kf([[.16, 0], [.38, .22]])]; drum(k, [['sk10', .85, 9.0, -60, { L: [.45, -1.0, 'open', 0, 'front'], R: [.45, -1.0, 'open', 0, 'front'] }]]);
    du(k, [[0, 1.32, 6.97], [.12, 1.32, 6.97], [.4, 1.22, 7.0]], { blick: [[0, -48], [.34, -48], [.62, -110]], kopf: [[.34, 0], [.62, -20]], arms: [[0, { L: [.3, .4, 'grip', 0, 'front'], R: RELAX }], [.34, { L: [1.0, .15, 'grip', 0, 'front'], R: RELAX }], [.54, { L: [.75, -.95, 'grip', 0, 'front'], R: [.3, .6, 'fist'] }]], hold: [[0, null], [.14, { L: { p: 'klinke', rot: [[.14, -16], [.36, 4]] } }]], greif: { L: { welt: g, k: [[0, 1], [.32, 1], [.52, 0]] } }, sp: { dims: { ...k.E.cast.du.dims, arm: [k.kf([[.2, 92], [.5, 76]]), k.kf([[.2, 88], [.5, 74]])] } }, emo: 'joy' });
    drum(k, [['sk12', -.34, 6.55, 14, 'waveR']]); k.sfx('klinke_einstecken', .14, .8);
  });
  // 21  Abends, Flur leer. DU geht am Bild entlang, erst im Tempo des Tages, dann langsamer; vor Nils' Tuer kaum noch ein Schritt · Haende haengen · Blick: nach vorn, dann hinunter auf den Lichtstreifen · 0,7 s · keine Musik, Uhr, einzelne Schritte
  S(9, 'e11_flur_a', { fahrt: 'e11_flur_a_b_vorbei', tint: '#d9d0ea' }, k => {
    k.mood('keine'); k.sfx('raum', 0, .7, { was: 'r_wohnung' }); k.sfx('hall', 0, .3, { was: 'zimmer' }); k.sfx('r_uhr', 0, .5); k.hand(2, .8); k.weg([[0, .05, 'lin'], [1.5, .72, 'lin'], [k.d, 1, 'out']]);
    B.innen(k, () => k.tuer({ welt: [-.05, 0, 0], blick: 0, freistehend: false, farbe: '#7a8f5f', schild: 'ANKLOPFEN', anschlag: 'links', oeffnet: 'innen', klinke: 0, spalt: 1, schein: '#ffd27a' }));
    k.draw(c => { const fl = .94 + .06 * Math.sin(k.T * 5.3) * Math.sin(k.T * 2.1), z = .006; c.save(); c.globalCompositeOperation = 'lighter'; for (const [tief, weit, st, bl] of [[1.7, 1.45, .75, .06], [1.0, .8, .4, .035], [.3, .5, .5, .015]]) { const P = [[.0, -.42], [tief, -weit * 1.35], [tief, weit], [.0, .42]].map(q => k.p3(q[0], q[1], z)), m = k.p3(0, 0, z), e = k.p3(tief, 0, z), g = c.createLinearGradient(m.x, m.y, m.x, e.y); g.addColorStop(0, `rgba(255,206,110,${st * fl})`); g.addColorStop(.62, `rgba(255,190,96,${st * .55 * fl})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.filter = `blur(${(m.ppm * bl).toFixed(1)}px)`; c.fillStyle = g; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fill(); } c.restore(); }); // Lichtfaecher unter der Tuer bis an DUs Schuhe
    du(k, [[0, .85, -2.75], [1.4, .85, -1.5, 'lin'], [2.35, .85, -1.08, 'out'], [k.d, .85, -1.0, 'lin']], { blick: 90, kopf: [[0, -14], [1.3, -14], [2.1, -4]], legs: [[0, 'walk'], [2.5, 'stand']], arms: [[0, 'walk'], [2.3, 'down']], emo: [[0, 'neutral'], [2.1, 'worried']], pitch: [[1.3, 0], [2.2, .3]], look: [[1.2, 0, 0], [1.5, .3, .85]] });
    for (const [t, v] of [[.1, .4], [.62, .4], [1.15, .36], [1.75, .3], [2.4, .22]]) k.sfx('schritte_holz', t, v);
  });
};
