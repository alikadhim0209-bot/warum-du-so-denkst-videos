// Kapitel 01 "wueste": die ersten 64 Sekunden. Ablauf und Regeln: plan.md, REGIE.md 4/01.
// Fahrten: e11_wueste (mit E11_ROTOR=0 rechnen, das Windrad dreht die Engine): t_auftakt t_kreis t_a_ring t_spur t_hinten t_a_fern t_a_bote t_links t_rechts t_a_block t_rot t_rotnah t_a_aermel
//          e11_klein: zimmera_tuer    e11_schule: k_tot k_brandt k_tuer k_klasse    nur als Blick durch eine Tuer: e11_nils_t_ueberdu
// Wo steckt die Klinke? Zimmertuer (Z2) -> Huettentuer bis Z15 -> rote Tuer -> Klassentuer.   Paket: Bote bis Z9, danach DU unter dem linken Arm.   Keil: Z11 aufgehoben, in die Jackentasche.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A } = H, { P, shape, line, ell, poly, rr, smooth, rnd, clamp, shade, INK } = T, mix = H.mix, gl = H.gl, D = Math.PI / 180;

  // ---------- Welt ----------
  const NABE = [-4.72, 3.27, 5.80], SCHWELLE = [0, 0, .05], ROT = [5, -.9, 0], WIND = 1.5;
  // Windrad: 14 Blaetter, jedes ein echtes Viereck in der Welt
  const windrad = (k, o = {}) => { const m = k.p3(...NABE); if (m.z < 2 || m.x < -500 || m.x > 2400 || m.y < -400 || m.y > 1300) return; const w = (k.shot.t0 + k.t) * (o.tempo || 1.25), X = (r, s, d) => k.p3(NABE[0] + .94 * r + .34 * d, NABE[1] - .342 * r + .94 * d, NABE[2] + s);
    k.draw(c => { if (o.weich) c.filter = `blur(${o.weich}px)`; const lw = Math.max(1.2, m.ppm * .011), kreis = r => { const L = []; for (let i = 0; i <= 40; i++) { const q = X(Math.cos(i / 40 * 6.2832) * r, Math.sin(i / 40 * 6.2832) * r, .03); L.push([q.x, q.y]); } return L; };
      for (const r of [.62, .95]) line(c, kreis(r), lw * 1.2, '#8a8078');
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832 - w, ca = Math.cos(a), sa = Math.sin(a), e = (r, b, s) => { const q = X(ca * r - sa * b * s, sa * r + ca * b * s, .05 * s); return [q.x, q.y]; }, f = i % 7 === 0 ? '#d95a3c' : ['#e9e2d0', '#ddd3bd', '#e4d8c2'][i % 3]; shape(c, poly([e(.3, .05, -1), e(1.03, .17, -1), e(1.03, .17, 1), e(.3, .05, 1)]), shade(f, .1 * Math.cos(a - 2.4)), { lw, sh: false }); line(c, [e(.32, 0, 1), e(1, .1, .2)], lw * .8, 'rgba(120,70,40,.35)'); }
      shape(c, ell(m.x, m.y, m.ppm * .1, m.ppm * .1), '#b3b7b6', { lw, sh: false }); c.filter = 'none'; }); };
  // Hitzeflimmern: duenne helle Schlieren dicht ueber dem fernen Sand
  const flimmern = (k, y0, y1, a = .1) => { const t = k.wt, Z = k.q3 && k.q3.z; if (!Z || k.ctx.canvas.width < 100) return; k.draw(c => { c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = mix(y0, y1, (i + .5) / 7) + Math.sin(t * 1.1 + i * 2) * 5, al = a * (.35 + .65 * Math.abs(Math.sin(t * .8 + i))); c.strokeStyle = `rgba(255,240,212,${al})`; c.lineWidth = 7; let an = false; c.beginPath(); for (let x = 0; x < 1920; x += 40) { const yy = y + Math.sin(x * .011 + t * (2 + i * .2) + i) * 4 + Math.sin(x * .027 - t * 3 + i * 3) * 2, z = Z[Math.max(0, Math.min(1079, yy | 0)) * 1920 + x], f = z > 28 && z < 900; if (f) an ? c.lineTo(x, yy) : c.moveTo(x, yy); an = f; } c.stroke(); } }); };
  // Fussspuren im Sand, von a nach b (Nils kam aus der Huette und ging zurueck). bis 0..1 = so weit schon getreten
  const spuren = (k, a, b, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / .36), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; k.draw(c => { for (let i = 0; i < n * (o.bis === undefined ? 1 : o.bis); i++) { const s = i % 2 ? 1 : -1, x = a[0] + dx * i * .36 - dy * s * .09, y = a[1] + dy * i * .36 + dx * s * .09, e = (l, q) => { const p = k.p3(x + dx * l - dy * q, y + dy * l + dx * q, .006); return [p.x, p.y, p.z]; }, m = e(0, 0); if (m[2] < .6) continue; const R = 14, F = (v) => Array.from({ length: R }, (_, j) => { const w = j / R * 6.2832; return e(Math.cos(w) * .13 + v * .4, Math.sin(w) * .05 + v); }); c.beginPath(); F(.012).forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = 'rgba(255,226,170,.55)'; c.fill(); c.beginPath(); F(0).forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = 'rgba(140,82,52,.5)'; c.fill(); } }); };
  // Sand in der Luft und ueber dem Boden, eine Windrichtung fuer alles
  const sand = (k, x, y, n = 70, o = {}) => H.wehen(k, x, y, 0, n, { tempo: WIND, ...o });
  // Huettentuer: nach aussen, Klinke rechts; ring 1 = verbraucht
  const huette = (k, o = {}) => k.tuer({ welt: SCHWELLE, freistehend: false, farbe: 'huette', klinke: 1, ring: 1, ...o });
  const rot = (k, o = {}) => k.tuer({ welt: ROT, farbe: 'rot', nass: 1, oeffnet: 'innen', seed: 4, ...o });
  // Punkt auf dem Hebel, an dem die Faust sitzt (u = 0 am Schild, 1 am Ende)
  const halt = (t, k, u = 1.0) => { const a = t.griff(k).welt, b = t.griff(k, 'ende').welt; return a.map((v, i) => v + (b[i] - v) * u); };
  // Farbtropfen: k.fx('tropfen') faerbt nur den Aufschlag, der fallende Tropfen bliebe wasserblau. o wie dort
  const farbtropfen = (k, o) => { const q = o.welt ? k.p3(...o.welt) : { x: o.x, y: o.y, ppm: o.ppm, z: 9 }, m = q.ppm, h = o.hoch, F = Math.sqrt(2 * h / 9.81), R = Math.max(1.6, o.r * m); if (q.z < .3) return;
    for (let i = 0; i < (o.n || 1); i++) { const u = k.t - o.t0 - i * o.takt; if (u < 0) break; if (u >= .4 + F) { k.fx('platscher', { x: q.x, y: q.y + h * m, ppm: m, s: .12, n: 5, seed: i + 1, farbe: o.farbe, t0: o.t0 + i * o.takt + .4 + F }); continue; }
      const v = Math.max(0, u - .4), g = R * (.25 + .75 * Math.min(1, u / .4)), y = q.y + g + 9.81 * v * v / 2 * m, l = 1.5 + Math.min(1.4, v * 4); k.draw(c => { shape(c, w => { w.moveTo(q.x, y - g * l); w.quadraticCurveTo(q.x + g * 1.05, y - g * .3, q.x + g, y + g * .1); w.arc(q.x, y + g * .1, g, 0, Math.PI); w.quadraticCurveTo(q.x - g * 1.05, y - g * .3, q.x, y - g * l); w.closePath(); }, o.farbe, { lw: Math.max(1.2, g * .3), sh: false }); c.beginPath(); c.arc(q.x - g * .35, y - g * .05, g * .22, 0, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }); } };
  // rote Farbe tropft von Klinkenhoehe und Unterkante in den Sand
  const tropft = (k, t0 = 0) => { for (const [i, x, z] of [[0, -.31, .16], [1, .22, .1], [2, -.05, .13]]) farbtropfen(k, { welt: [ROT[0] + x, ROT[1] - .05, z], farbe: '#d23b2f', hoch: z - .01, r: .009, n: 5, takt: 1.7 + i * .35, t0: t0 + i * .6 }); };

  // Sand, den ein Fuss beim Rennen nach hinten wirft
  const stiebt = (k, x, y, t0, n = 0) => { const u = k.t - t0; if (u < 0 || u > .6) return; k.draw(c => { for (let i = 0; i < 16; i++) { const a = rnd(i + n * 20), v = 1 + 1.6 * rnd(i + 7 + n * 20), h = Math.max(0, .03 + (1.1 + 1.2 * rnd(i + 3 + n * 20)) * u - 4.9 * u * u), p = k.p3(x - v * u * (.6 + .5 * a), y + (a - .5) * .5 * u, h); c.globalAlpha = 1 - u / .6; c.fillStyle = i % 3 ? '#e2b26a' : '#fbe0a6'; c.beginPath(); c.arc(p.x, p.y, p.ppm * (.012 + .012 * rnd(i + 11)), 0, 7); c.fill(); } }); };

  // ---------- Figuren ----------
  const LATSCHEN = { shoes: '#6fb6a8', shoeC2: '#4c8f84', sole: '#efe6d2' };
  const DU = (k, welt, o = {}) => H.du(k, 1, welt, { ...o, sp: { ...LATSCHEN, ...(o.sp || {}) } });
  const PK = { p: 'paket', griff: 'platte', bei: [0, 24], an: [0, 46], lage: 'steht', zettel: true, dreh: -34, s: .92 };   // Paket unter dem linken Arm, Hand an der Unterkante
  const UNTER = { R: [.26, .86, 'open', 0, 'front', undefined, .3] };                                                  // Arm dazu
  const KL = { p: 'klinke', s: .7 };                                                                                 // lose Klinke in der rechten Hand, so gross wie die an der Tuer
  const BOTE = (k, welt, o = {}) => A(k, 'bote', welt, { emo: 'happy', ...o });

  // ==================== Einstellungen ====================
  // 1 | Koerper: DU steht neben der Klinke, stemmt sich dagegen, ruckt mit Schultern und Kopf. | Haende: beide um die Klinke. | Gesicht: angestrengt, bei 2 s Pause, Blick ueber die Schulter in die Leere, Schultern sinken.
  //     nach 3 s neu: Kamera ist hoch und weit weg, nur noch Wueste; DU ruettelt klein weiter. | Geraeusche: Klinke ruettelt, Wind, Sand. | 3D: Duenen, Sandflug, Windrad dreht, lange Schatten.
  S(1, 'e11_wueste_t', { fahrt: 'e11_wueste_t_auftakt' }, k => {
    k.weg([[0, 0, 'lin'], [1.2, .07, 'io'], [k.d, 1, 'sanft']]); k.hand(4, 1.1); k.mood('m_schleich'); k.sfx('raum', 0, 1, { was: 'r_wueste' }); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('stoff', 1.75, .5); k.sfx('klinke_ruettelt', 2.9, .5, { dist: 6 }); k.sfx('klinke_ruettelt', 3.7, .35, { dist: 11 });
    windrad(k); sand(k, [-9, 9], [-9, 3], 90); const t = huette(k, { lauf: T.ruetteln(0, 1.6), wackel: undefined });
    DU(k, [.8, -.42], { fig: (n, q) => t.figur(n, q), blick: [[1.75, 158], [2.5, 215]], kopf: [[0, 4], [1.6, 4], [2.15, 30]], arms: [[0, 'ruetteln'], [1.75, 'down'], [2.7, 'down']], ruetteln: [[0, 1], [1.55, 1], [1.7, 0]], greif: { B: { welt: halt(t, k), k: [[0, 1], [1.7, 1], [2.05, 0]] } }, legs: 'stand', emo: [[0, 'strain'], [1.0, 'furious'], [1.75, 'worried']], lean: [[0, 5], [.5, -6], [1.0, 6], [1.55, -5], [1.9, 0]], look: [[1.7, .1, .2], [2.0, .7, 0]] });
    t.davor(); sand(k, [-7, 4], [-6, -2], 40, { hoch: 2 });
  });

  // ---------- Rueckblick: DUs Zimmer, 7:52 ----------
  const ZT = [.95, .05, 0], zimmertuer = (k, o = {}) => k.tuer({ welt: ZT, freistehend: false, farbe: '#e8a03c', raum: true, oeffnet: 'innen', hinter: { fahrt: 'e11_wueste_t_links' }, schein: '#ffd58a', scheinKraft: 2.2, ...o });
  // 2a | Koerper: DU streckt sich, gaehnt, tappt zur Tuer und steckt die Klinke an; nichts weiter dabei gedacht. | Haende: rechte Hand haelt die Klinke am Griff, steckt sie ins Loch; linke zupft die Jacke zu. | Gesicht: halb zu, Gaehnen, dann muede auf die Tuer.
  //      nach 3 s neu: die Klinke sitzt, DU laesst los und friert. | Geraeusche: Raumklang Wohnung, Gaehnen (atem), Klinke einstecken. | 3D: warmes Lampenlicht, Staub.
  S([2, 'Dienstag'], 'e11_klein_zimmera', { fahrt: 'e11_klein_zimmera_tuer', ...H.rueck, lead: .1 }, k => {
    k.weg([.35, .85, 'lin']); k.hand(3, 1); k.schaerfe(3.4, 3); k.sfx('raum', 0, .8, { was: 'r_wohnung' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('stoff', .2, .5); k.sfx('stoff', 1.5, .5); k.sfx('klinke_einstecken', 2.3, .9);
    H.staub(k, [-1.4, 2], [-2, -.3], [.4, 2], 26, { farbe: '#ffe6b0' }); H.uhr(k, { welt: [.05, -.02, 1.98], h: 7, m: 52, s: .62, schatten: 0 });
    const t = zimmertuer(k, { klinke: [[2.14, 0], [2.34, 1, 'in']] });
    DU(k, [[0, 1.35, -.95], [.9, 1.35, -.95], [1.7, 1.58, -.5]], { fig: (n, q) => t.figur(n, q), blick: [[0, -112], [.9, -112], [1.6, 160]], kopf: [[1.7, 0], [2.7, 0], [3.1, 24]], legs: [[0, 'stand'], [.9, 'walk'], [1.7, 'stand']],
      arms: [[0, { L: [.95, -.3, 'fist'], R: [.7, -.75, 'fist'] }], [.95, { L: [.24, .5, 'fist', 0, 'front'], R: [.1, .4, 'fist', 0, 'front'] }], [2.75, 'down'], [3.3, 'hug']], hold: [[0, { L: KL }], [2.15, null]], greif: { L: { welt: halt(t, k), k: [[1.7, 0], [2.12, 1], [2.7, 1], [2.95, 0]] } },
      emo: [[0, 'sleep'], [1.05, 'tired'], [2.9, 'annoyed']], laute: [[-.4, 'a', 1.3], [.45, 'a', 1.45], [.85, 'o', .8], [1.05, 'pause', 1]], pitch: [[0, -.35], [.8, -.25], [1.2, .15]], tilt: [[0, -7], [1, 3], [2.4, 0]], lean: [[0, -4], [1, 0], [2.0, 5], [2.5, 0]] });
    t.davor();
  });
  // 2b | Koerper: DU friert, tritt von einem Bein aufs andere; Tuer geht auf, Waerme und Sand kommen, DU lehnt sich zurueck, geht hinein. | Haende: reiben die Oberarme; bei "kurz" greift die rechte an die Klinke und drueckt. | Gesicht: bibbert, dann vertraeumt (Augen zu), dann "oh".
  //      nach 3 s neu: die Tuer schwingt auf, goldenes Licht, Sand laeuft ueber die Dielen. | Geraeusche: Zaehne, Stoff, Klinke, Tuer, Wind von drueben. | 3D: Licht durch die Tuer, Sandteilchen.
  S([2, 'Aber'], 'e11_klein_zimmera', { fahrt: 'e11_klein_zimmera_tuer', ...H.rueck, lead: .1 }, k => {
    const w = k.w('ganz') - .1, a = k.w('an') + .1; k.weg([[0, .0, 'lin'], [k.d, .55, 'lin']]); k.hand(3, 1); k.schaerfe(3.4, 3); k.sfx('zaehne', .15, .6); k.sfx('stoff', .3, .5); k.sfx('stoff', .9, .4); k.sfx('raum', a + .2, .8, { was: 'r_wueste' }); k.sfx('sand_schuettet', a + .45, .6);
    H.staub(k, [-1.4, 2], [-2, -.3], [.4, 2], 26, { farbe: '#ffe6b0' });
    const t = zimmertuer(k, { klinke: 1, lauf: T.oeffnen(a - .22, .95, { bis: .9 }), mitbringsel: { art: 'sand', t: a + .1, dauer: 1.2, menge: 1 } });
    DU(k, [[0, 1.58, -.5], [a + .75, 1.58, -.5], [a + 1.15, 1.2, -.42, 'lin'], [a + 1.7, 1.0, .5, 'lin']], { fig: (n, q) => t.figur(n, q), blick: [[0, 178], [w - .5, 178], [w, 155], [a + .75, 150], [a + 1.1, 100]], legs: [[0, 'stand'], [a + .75, 'walk']], arms: [[0, 'hug'], [w - .3, 'down'], [a + .4, { L: [.5, .2, 'open'], R: [.5, .3, 'open'] }], [a + 1.1, 'walk']],
      greif: { L: { welt: halt(t, k), k: [[w - .15, 0], [w + .25, 1], [a + .2, 1], [a + .5, 0]] } }, hx: 0, emo: [[0, 'annoyed'], [w - .7, 'calm'], [a + .12, 'surprised'], [a + 1.0, 'curious']], tilt: [[0, 0], [.2, 3], [.4, -3], [.6, 3], [.8, -3], [1.0, 2], [1.3, 0], [w, 7], [a + .2, 5], [a + .5, 0]], lean: [[a + .25, 0], [a + .55, -8], [a + 1, 2]], crouch: [[0, .1], [.3, .03], [.6, .1], [.9, .03], [1.4, 0]] });
    t.davor();
  });

  // ---------- Wueste ----------
  // 3 | Koerper: DU steht vor der Tuer im Sand, sieht an sich herunter, hebt einen Fuss, Sand rieselt aus dem Hausschuh. | Haende: zupfen den Schlafanzug vom Bauch weg, dann haengen sie. | Gesicht: erst staunend in die Ferne, dann nach unten, dann trocken geradeaus.
  //     nach 3 s neu: Schnitt auf die Huette. | Geraeusche: Wind, Sand unter den Schuhen, Rieseln. | 3D: Riffeln, Sandflug, weiche Duenen.
  S(3, 'e11_wueste_t', { fahrt: 'e11_wueste_t_kreis' }, k => {
    const b = k.w('Schlafanzug') - .35, f = k.w('Jacke'); k.weg([.52, .68, 'lin']); k.hand(4, 1); k.sfx('raum', 0, 1, { was: 'r_wueste' }); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('schritte_sand', 0, .5, { dauer: .5 }); k.sfx('stoff', b + .1, .5); k.sfx('sand_schuettet', f + .1, .4);
    windrad(k); flimmern(k, 470, 560); sand(k, [-9, 1], [-3, 3], 70); const t = huette(k, { ring: 0 });
    const g = DU(k, [[0, .1, -.45], [.6, .2, -.98]], { blick: [[0, -85], [.7, -72]], kopf: [[0, -30], [.5, -40], [1.0, 25], [b, 25], [b + .3, 0]], legs: [[0, 'walk'], [.6, 'stand'], [f - .1, 'high'], [f + .75, 'stand']], arms: [[0, 'walk'], [.5, 'down'], [b, { L: [.12, .56, 'pinz', 0, 'front'], R: [.12, .56, 'pinz', 0, 'front'] }], [f - .15, { L: [.5, .55, 'relax'], R: [.5, .55, 'relax'] }], [f + .75, 'down']],
      emo: [[0, 'curious'], [b - .1, 'neutral'], [f + .5, 'deadpan']], pitch: [[b - .1, 0], [b + .3, 1.2], [f + .4, 1.1], [f + .75, 0]], look: [[0, -.4, -.1], [.8, .5, -.1], [b, 0, .9], [f + .4, 0, .8], [f + .75, 0, 0]], lean: [[.4, 4], [.8, 0]] });
    if (k.t > f) k.fx('sand', { x: (g.footR || [g.hip[0], g.hip[1] + 60])[0], y: g.hip[1] + g.ppm * .3, ppm: g.ppm, hoch: .28, dauer: .5, menge: .5, t0: f + .05 });
    t.davor(); sand(k, [-3, 2.6], [-2.6, -1.9], 24, { hoch: 1.5 });
  });
  // 4a | Koerper: DU dreht sich zur Huette um, macht einen Schritt darauf zu. | Haende: haengen, dann zeigt eine auf die Tuer. | Gesicht: ueber die Schulter, Augen zuerst. | Geraeusche: Schritte im Sand, Knarren. | 3D: Kreisfahrt um die Huette, Sandflug.
  S(4, 'e11_wueste_t', { fahrt: 'e11_wueste_t_auftakt' }, k => {
    k.weg([.42, .3, 'lin']); k.hand(4, 1); k.sfx('schritte_sand', .55, .6, { dauer: .9 }); k.sfx('tuer_knarrt', .9, .25, { dist: 5 }); windrad(k); flimmern(k, 330, 420); sand(k, [-7, 8], [-1.5, 6], 60);
    const t = huette(k, { ring: 0 }); DU(k, [[0, .35, -1.6], [.6, .35, -1.6], [1.5, .72, -.75]], { blick: [[.25, -95], [.95, 78], [1.5, 128]], kopf: [[0, 0], [.1, 0], [.45, 60], [.95, 0], [1.6, 18]], legs: [[0, 'stand'], [.6, 'walk'], [1.5, 'stand']], arms: [[0, 'down'], [.6, 'walk'], [1.5, 'down']], emo: [[0, 'deadpan'], [.5, 'curious']], look: [[0, .8, 0], [.8, 0, 0]] });
    sand(k, [-4, 3], [-3.2, -2], 26, { hoch: 1.6 });
  });
  // 4b | Koerper: DU beugt sich zum Schloss, Gesicht rechts nah. | Haende: rechte an der Klinke, dreht sie leer im Kreis, laesst los. | Gesicht: neugierig, zuckt beim Rauch zurueck, dann trocken in die Kamera.
  //      nach 3 s neu: die Klinke dreht leer durch. | Geraeusche: Zischen, Klinke leer. | 3D: Holzmaserung nah, Rauch, Messing.
  S([4, 'Aber'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_ring', lead: .1 }, k => {
    const z = k.w('einziges') - .1, d = k.w('durch') + .05; k.weg([0, 1, 'sanft']); k.hand(3, 1); k.schaerfe(1.8, 5); k.sfx('klinke_leerdreh', d + .02, .9);
    sand(k, [1, 7], [-2, 2], 30); const t = huette(k, { ring: [[z, 0], [z + .5, 1]], lauf: T.folge(T.verbrauchen(z, .55), T.leerdrehen(d, .85, 2)) });
    DU(k, [[0, .83, -.44], [z + .1, .81, -.44], [z + .3, .93, -.5], [d - .4, .82, -.44]], { fig: (n, q) => t.figur(n, q), blick: 165, arms: 'down', greif: { L: { welt: halt(t, k), k: [[.3, 0], [.7, 1], [z + .02, 1], [z + .2, 0], [d - .45, 0], [d - .1, 1], [d + .95, 1], [d + 1.25, 0]] } }, emo: [[0, 'think'], [z + .1, 'shocked'], [z + .75, 'worried'], [d + .8, 'deadpan']], pitch: [[0, .45], [z + .1, .45], [z + .3, 0], [d, .4], [d + .85, .3], [d + 1.15, 0]], look: [[0, -.5, .5], [d + .85, -.4, .5], [d + 1.1, .1, 0]], lean: [[0, 8], [z + .05, 8], [z + .25, -7], [d - .3, 6], [d + 1, 6], [d + 1.3, 0]] });
    t.davor();
  });
  // 5a | Koerper: DU verschwindet gerade hinten um die Ecke; vorn geht die Huettentuer auf, eine rote Tuer kommt auf zwei Beinen heraus und geht nach rechts weg. | Haende: nur Finger an den Tuerkanten. | Gesicht: keines, das ist der Witz.
  //      nach 1 s neu: die rote Tuer. | Geraeusche: Schritte im Sand (DU fern), Tuer, Schlurfen, Tuer zu. | 3D: Licht aus Nils' Zimmer in der Huette, Kontaktschatten, Sandflug.
  S(5, 'e11_wueste_t', { fahrt: 'e11_wueste_t_spur', lead: .5 }, k => {
    k.weg([0, 1, 'lin']); k.hand(3, 1); k.sfx('schritte_sand', 0, .45, { dauer: .9, dist: 6 }); k.sfx('schlurfen', 1.15, .8, { dauer: 1.3, dist: 4 }); windrad(k); flimmern(k, 380, 450); sand(k, [-6, 9], [2, 8], 40);
    DU(k, [[0, 1.85, 2.5, .3, 'lin'], [.45, 1.5, 3.5, .2, 'lin'], [1.0, .1, 3.85, .05, 'lin']], { blick: [[.3, 100], [.55, 172]], legs: 'walk', arms: 'walk', emo: 'curious' });
    const t = huette(k, { lauf: T.folge(T.oeffnen(.42, .62, { klinke: true, bis: .88 }), T.zufallen(2.0, .55, { von: .88 })), hinter: { fahrt: 'e11_nils_t_ueberdu' }, schein: '#ffcf86' });
    const X = [[0, .02, .75], [.95, .02, .55], [1.25, .04, -.35, 'lin'], [1.6, .45, -1.0, 'lin'], [2.7, 2.7, -1.75, 'lin']];
    const loch = [[-.43, .05], [.43, .05], [.43, 2.05], [-.43, 2.05]].map(([x, z]) => k.p3(x, 0, z)); // solange er drinnen ist, nur in der Oeffnung zu sehen
    if (k.t > .88) H.traegt({ __proto__: k, actor: (n, q) => t.figur(n, q), draw: f => k.draw(c => { if (k.t < 1.14) { c.beginPath(); loch.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.clip(); } f(c); }) }, 'rot', X, { blick: [[1.1, -90], [1.6, -18]], breit: k.kf([[0, .74], [1.3, .76], [1.65, .86]]), neig: 1 });
    t.davor(); sand(k, [-3, 5], [-3.4, -2.4], 26, { hoch: 1.6 });
  });
  // 5b | Koerper: DU kommt an der Rueckwand an, bleibt vor dem Schild stehen, Kopf wandert ueber die Zeile. | Haende: in die Hueften. | Gesicht: liest, dann trockener Blick zur Kamera. | Geraeusche: Schritte, Wind. | 3D: angewehter Sand, Schild, Bank.
  S([5, 'Hinten'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_hinten', lead: .2 }, k => {
    k.weg([.35, .7, 'lin']); k.cam([[0, 860, 560, 1.12], [k.d, 850, 555, 1.17]]); k.hand(4, 1); k.sfx('schritte_sand', 0, .6, { dauer: .6 }); sand(k, [-6, 6], [4, 7], 50); const z = .2;
    DU(k, [[0, 1.75, 3.1, z], [.55, 1.32, 3.5, z]], { blick: [[0, 150], [.55, 212]], kopf: [[.5, 0], [.68, 10], [.82, 10], [1.02, -60]], legs: [[0, 'walk'], [.55, 'stand']], arms: [[0, 'walk'], [.55, 'hips']], emo: [[0, "curious"], [.8, "deadpan"]], look: [[0, 0, -.2], [.8, .3, -.2], [.95, 0, 0]] });
    sand(k, [-3, 3], [5.6, 6.4], 24, { hoch: 1.6 });
  });
  // 5c | Koerper: DU ruettelt noch mal, diesmal mit dem ganzen Gewicht nach hinten. | Haende: beide an der Klinke. | Gesicht: Augen zu vor Anstrengung (darum sieht DU nichts). Hinten rechts laeuft unscharf die rote Tuer durch die Duenen.
  //      | Geraeusche: Ruetteln, Sand, ein Atemzug. | 3D: Tiefenschaerfe, Sandflug, Duenen.
  S([5, 'Du', 2], 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_fern', lead: .1 }, k => {
    k.weg([0, 1, 'lin']); k.hand(4, 1.2); k.schaerfe(2.6, 5); k.sfx('schlurfen', .2, .22, { dauer: 1.6, dist: 12 }); k.sfx('atem', 1.35, .5); flimmern(k, 400, 470); sand(k, [2, 12], [-2, 5], 60);
    H.traegt(k, 'rot', [[0, 7.2, -.35, 0, 'lin'], [2.4, 10.2, -1.6, .3, 'lin']], { blick: -20 });
    const t = huette(k, { lauf: T.ruetteln(.12, 1.2) });
    DU(k, [.82, -.43], { fig: (n, q) => t.figur(n, q), blick: 160, arms: [[0, 'ruetteln'], [1.45, 'down']], ruetteln: [[.05, 0], [.15, 1.1], [1.25, 1.1], [1.4, 0]], greif: { B: { welt: halt(t, k), k: [[0, 1], [1.4, 1], [1.75, 0]] } }, emo: [[0, 'strain'], [1.4, 'tired']], lean: [[0, 4], [.25, -8], [.6, 4], [.95, -9], [1.3, 0], [1.6, 5]], tilt: [[1.4, 0], [1.7, -5]] });
    t.davor();
  });

  // ---------- Der Paketbote ----------
  const BO = [-1.35, -1.3], DP = [.42, -.72];
  // 6a | Koerper: Bote steht da, als waere nichts; DU steht noch an der Klinke, erst Augen, dann Kopf, dann Koerper. | Haende: Bote mit beiden Haenden am Paket; DUs Haende rutschen von der Klinke. | Gesicht: Bote hoeflich; DU erstarrt, Augen weit.
  //      | Geraeusche: Raeuspern, Stoff. | 3D: Kreisfahrt, lange Schatten.
  S(6, 'e11_wueste_t', { fahrt: 'e11_wueste_t_kreis', lead: .35 }, k => {
    k.weg([.72, .92, 'lin']); k.hand(3, 1); k.sfx('raeuspern', .05, .5); k.sfx('stoff', 1.05, .5); windrad(k); flimmern(k, 330, 420); sand(k, [-7, 8], [-1, 6], 50); const t = huette(k);
    BOTE(k, BO, { blick: -8, kopf: -14, hold: { B: { p: 'paket', zettel: true } }, emo: 'happy', tilt: [[0, 0], [.5, 5], [1.3, 2]], lean: [[.2, 0], [.6, 4], [1.2, 0]] });
    DU(k, [[.9, .66, -.5], [1.4, .5, -.62]], { fig: (n, q) => t.figur(n, q), blick: [[.95, 140], [1.55, 200]], kopf: [[.55, 0], [.85, 52], [1.0, 52], [1.5, 0]], look: [[.3, 0, 0], [.42, -.95, 0], [.85, -.4, 0]], arms: [[0, 'down']], greif: { L: { welt: halt(t, k), k: [[0, 1], [.9, 1], [1.25, 0]] } }, emo: [[0, 'tired'], [.5, 'surprised'], [1.6, 'confused']], legs: [[0, 'stand'], [.95, 'walk'], [1.45, 'stand']] });
    sand(k, [-4, 3], [-3.4, -2.6], 24, { hoch: 1.6 });
  });
  // 6b | Koerper: Bote beugt sich freundlich vor, hebt das Paket ein Stueck. | Haende: beide am Paket, kippt es zu uns. | Gesicht: Brauen hoch, laechelt, wartet. nach 2 s neu: er nickt zur Leere hin. | Geraeusche: Karton. | 3D: Tiefenschaerfe.
  S([6, 'Können'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_bote', lead: .1 }, k => {
    const n = k.w('Nachbarn'), e = k.w('annehmen'); k.weg([0, .4, 'lin']); k.cam([[0, 960, 590, 1.08], [k.d, 960, 600, 1.12]]); k.hand(3, 1); k.schaerfe(2.6, 4); k.sfx('karton', k.w('Paket') - .05, .5); windrad(k, { weich: 2 }); sand(k, [-9, -2], [-4, 3], 50);
    BOTE(k, [-1.95, -1.47], { blick: -14, hold: { B: { p: 'paket', zettel: true } }, arms: [[0, 'paket_tragen'], [k.w('Paket') - .15, 'paket_tragen'], [k.w('Paket') + .15, { L: [.12, .2, 'platte', 0, 'front', undefined, .8], R: [.12, .2, 'platte', 0, 'front', undefined, .8] }]], emo: [[0, 'happy'], [k.w('Paket'), 'happy'], [e + .5, 'joy']], tilt: [[0, 0], [.4, -4], [n, 4], [e + .5, 7]], pitch: [[n - .2, 0], [n, .25], [n + .3, 0]], lean: [[0, 0], [k.w('Paket') - .1, 0], [k.w('Paket') + .25, 7], [e + .3, 4]], look: [[0, .1, 0], [n - .1, .9, 0], [n + .45, .1, 0]] });
    sand(k, [-3, 0], [-1.4, -1.0], 16, { hoch: 2 });
  });
  // 7a | Koerper: DU im Vordergrund, Kopf geht nach links, bleibt stehen. | Haende: haengen. | Gesicht: im Profil, Augen suchen den Horizont ab, eine Braue hoch. | Geraeusche: nur Wind. | 3D: Duenen bis zum Horizont, Flimmern.
  S(7, 'e11_wueste_t', { fahrt: 'e11_wueste_t_links' }, k => {
    const s = k.w('Sand'); k.weg([0, 1, 'lin']); k.hand(4, 1); k.schaerfe(6, 2); k.sfx('stoff', .2, .35); flimmern(k, 430, 540); sand(k, [-14, -1], [-9, -2], 90);
    DU(k, [-.55, -2.15], { blick: [[0, 300], [.7, 272]], kopf: [[0, 20], [.15, 20], [.75, -20], [s + .55, -20], [s + 1.0, 22]], emo: [[0, 'confused'], [s + .3, 'deadpan']], look: [[0, .4, 0], [.3, -.8, 0], [s - .1, -.5, -.1], [s + .2, -.8, -.1], [s + .8, 0, 0]], arms: 'down' });
    sand(k, [-3, 1], [-2.6, -2.2], 20, { hoch: 2 });
  });
  // 7b | Koerper: DU sieht nach rechts; nichts. DU dreht den Kopf zurueck, und genau dann rennt weit hinten, hinter DUs Kopf hervor, klein die rote Tuer durchs Bild. | Haende: haengen, eine kratzt am Bein. | Gesicht: sucht, gibt auf. | Geraeusche: Wind, ganz fern Schlurfen. | 3D: Tiefe, DUs Kopf verdeckt die Tuer bis zuletzt.
  S([7, 'Du', 2], 'e11_wueste_t', { fahrt: 'e11_wueste_t_rechts', lead: .1 }, k => {
    const s = k.w('Auch'); k.weg([0, 1, 'lin']); k.hand(4, 1); k.schaerfe(9, 1.5); k.sfx('stoff', .15, .35); k.sfx('schlurfen', s + .1, .14, { dauer: 1, dist: 16 }); flimmern(k, 430, 540); sand(k, [1, 16], [-12, -3], 90);
    H.traegt(k, 'rot', [[0, 14, -4.5, .5, 'lin'], [s + .1, 14, -4.5, .5, 'lin'], [s + 1.3, 14.4, -9.6, .25, 'lin']], { blick: -84, legs: 'run' });
    DU(k, [.62, -2.62], { blick: [[0, -130], [.7, -100]], kopf: [[0, -20], [.15, -20], [.75, 20], [s, 20], [s + .4, -40]], emo: [[0, 'confused'], [s + .1, 'annoyed']], look: [[0, -.4, 0], [.3, .8, 0], [s - .1, .5, -.1], [s + .1, -.6, 0], [s + .6, -.2, 0]], arms: 'down' });
    sand(k, [0, 4], [-3, -2.6], 20, { hoch: 2 });
  });
  // 8 | Koerper: DU steht vor der Tuer, wiegt den Kopf. | Haende: eine halb hoch, Flaeche nach oben, zeigt ins Leere. | Gesicht: ganz trocken, eine Braue hoch, haelt nach der Frage. | Geraeusche: Wind, Stoff. | 3D: nah am Holz, Sand treibt vorbei.
  S(8, 'e11_wueste_t', { fahrt: 'e11_wueste_t_auftakt' }, k => {
    const w = k.w('welchen'); k.weg([[0, .05, 'lin'], [k.d, .12, 'lin']]); k.hand(3, 1); k.schaerfe(3, 3); k.sfx('stoff', w - .1, .4); sand(k, [1, 9], [-2, 4], 50); const t = huette(k);
    DU(k, [.62, -.75], { blick: 196, emo: [[0, 'deadpan'], [w, 'annoyed'], [w + .9, 'deadpan']], arms: [[0, 'down'], [w - .15, { L: [.62, .28, 'palm', 0, 'front'], R: [.1, .95, 'relax'] }], [w + 1.0, 'down']], tilt: [[w - .2, 0], [w + .1, 6], [w + 1, 3]], look: [[0, 0, -.25], [w, .5, -.1], [w + .4, 0, -.25]] });
    sand(k, [-1.5, 1.5], [-1.3, -.95], 16, { hoch: 2.5 });
  });
  // 9 | Koerper: Bote drueckt DU das Paket unter den Arm und hat schon das Klemmbrett in der Hand. | Haende: Paket geht von seinen Haenden in DUs linken Arm; dann haelt er das Brett hin. | Gesicht: Bote froh, DU sieht ueberrumpelt auf das Paket.
  //     | Geraeusche: Karton, Papier. | 3D: Kreisfahrt, Schatten.
  S(9, 'e11_wueste_t', { fahrt: 'e11_wueste_t_kreis', lead: .15 }, k => {
    const g = .55; k.weg([.86, .74, 'lin']); k.cam([[0, 960, 590, 1.12], [k.d, 950, 590, 1.18]]); k.hand(3, 1); k.sfx('karton', g - .1, .8); k.sfx('papier', g + .45, .6); windrad(k); sand(k, [-7, 8], [-1, 6], 50); const t = huette(k);
    const b = BOTE(k, [[0, -1.2, -1.45], [.35, -.86, -1.42]], { blick: 12, legs: [[0, 'walk'], [.35, 'stand']], hold: [[0, { B: { p: 'paket', zettel: true } }], [g, { L: 'klemmbrett' }]], arms: [[0, 'paket_tragen'], [g, { R: [.16, .8, 'relax'], L: [.1, .7, 'platte', 0, 'front', undefined, .2] }], [g + .3, { R: [.16, .8, 'relax'], L: [.2, .3, 'platte', 0, 'front', undefined, .75] }]], emo: 'happy', lean: [[0, 0], [g, 7], [g + .5, 2]], tilt: [[0, 0], [k.w('hier'), 5]] });
    DU(k, [[0, .22, -1.1], [g, .22, -1.1], [g + .3, .16, -1.15]], { blick: 200, hold: [[0, null], [g, { R: PK }]], arms: [[0, 'down'], [g - .35, { L: [.5, .4, 'open', 0, 'front'], R: [.4, .5, 'open', 0, 'front', undefined, .6] }], [g + .05, { L: [.2, .8, 'relax'], ...UNTER }]], emo: [[0, 'confused'], [g, 'surprised'], [g + .7, 'confused']], look: [[0, 0, 0], [g, .3, .7], [g + .7, -.2, .5]], pitch: [[g - .1, 0], [g + .2, .5], [g + .8, .4]], lean: [[g - .05, 0], [g + .15, -5], [g + .5, 0]] });
    sand(k, [-4, 3], [-3.4, -2.6], 24, { hoch: 1.6 });
  });
  // 10a | Koerper: DU beugt sich ueber das Klemmbrett. Dahinter laufen unscharf Hausschuhe zur Huettentuer hinein, sie faellt zu. | Haende: rechte schreibt (Stift im Dreifingergriff, Spitze auf dem Papier), linker Arm haelt das Paket; Bote haelt das Brett. | Gesicht: Zunge im Mundwinkel, Blick auf dem Papier.
  //       | Geraeusche: Stift, schnelle Schritte, klack. | 3D: Blick von oben, Tiefenschaerfe.
  S(10, 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_block', lead: .75 }, k => {
    const w = .25, r = .35; k.weg([0, 1, 'lin']); k.hand(3, 1); k.schaerfe(1.9, 5); k.sfx('stift', w, .8); k.sfx('schlurfen', r, .35, { dauer: .9, dist: 5 });
    const t = huette(k, { lauf: T.folge(T.oeffnen(r + .15, .4, { klinke: true, bis: .8 }), T.zufallen(r + 1.0, .32, { von: .8 })), hinter: { fahrt: 'e11_nils_t_ueberdu' }, schein: '#ffcf86' });
    t.figur('nilsa', { welt: [[r, 2.2, -1.1, 'lin'], [r + .72, .5, -.55, 'lin'], [r + 1.0, .02, .3, 'lin'], [r + 1.3, .02, 1.2, 'lin']], ruhig: true, blick: [[r + .5, 160], [r + .85, 95]], legs: 'run', arms: 'run', emo: 'strain' });
    const b = BOTE(k, [-1.02, -1.62], { blick: 42, hold: { R: { p: 'klemmbrett', lage: 'steht', s: 1.5, name: clamp((k.t - w) / 1.15) } }, arms: { L: [.16, .8, 'relax'], R: [.4, .72, 'platte', 0, 'front', undefined, .7] } }), q = b.ppm / 400;
    DU(k, [-.12, -1.32], { blick: 218, tiefe: -.55, greif: { L: { px: [b.handR[0] + (16 + 40 * clamp((k.t - w) / 1.15) + Math.sin(k.t * 21) * 7) * q, b.handR[1] - (-2 + Math.sin(k.t * 17) * 6) * q], k: [[0, 1], [w + 1.25, 1], [w + 1.5, 0]] } }, hold: { L: 'stift', R: PK }, arms: { L: [.0, .5, 'stift', 0, 'front', undefined, .7], ...UNTER }, emo: 'think', pitch: .7, look: [-.1, .9], lean: 6, tilt: [[0, 0], [.5, 4], [1.2, -2]] });
  });

  // ---------- Die rote Tuer ----------
  // 10b | Koerper: DU richtet sich auf, dreht erst den Kopf, dann den Koerper, geht drei Schritte hinueber und bleibt stehen; Kamera schwenkt mit dem Blick. | Haende: Paket links unterm Arm, rechte haengt. | Gesicht: arglos, dann bleibt der Mund offen.
  //       nach 2 s neu: die rote Tuer kommt ins Bild. | Geraeusche: Schritte im Sand, Musik hoert auf. | 3D: Schwenk, Fussspuren von der Huette zur Tuer und zurueck.
  const HIN = [[.15, -.55], [4.7, -1.35]], HER = [[4.4, -1.6], [.3, -.8]];
  S([10, 'drehst'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_rot', lead: .1 }, k => {
    const e = k.w('da'); k.weg([[0, 0, 'lin'], [.35, .04, 'io'], [e + .5, .9, 'io'], [k.d, 1, 'lin']]); k.hand(3, 1); k.mood('keine'); k.sfx('schritte_sand', .75, .7, { dauer: 1.2 }); k.sfx('tropfen', e + 1.0, .3); k.sfx('tropfen', e + 2.3, .3); windrad(k); flimmern(k, 400, 470); sand(k, [-6, 12], [0, 7], 60);
    spuren(k, ...HIN); spuren(k, ...HER); huette(k); rot(k); tropft(k, 0);
    BOTE(k, [-1.05, -1.65], { blick: [[0, 30], [.6, 5]], hold: { R: 'klemmbrett' }, arms: { L: [.16, .85, 'relax'], R: [.3, .62, 'platte', 0, 'front', undefined, .5] } });
    DU(k, [[0, .0, -1.45], [.6, .05, -1.45], [e + .75, 2.75, -2.2], [e + 2.35, 2.75, -2.2], [e + 3.9, 4.9, -2.35, 'lin']], { blick: [[.1, 200], [.55, 320], [1.0, 345]], kopf: [[0, 0], [.1, 0], [.4, 55], [.9, 5], [e + .6, 0], [e + 1.5, 0], [e + 1.8, -40], [e + 2.4, -40], [e + 2.8, 30]], hold: { R: PK }, arms: { L: [.2, .9, 'relax'], ...UNTER }, legs: [[0, 'stand'], [.6, 'walk'], [e + .75, 'stand'], [e + 2.35, 'walk']], emo: [[0, 'neutral'], [.6, 'curious'], [e + .3, 'surprised'], [e + 1.3, 'confused']], look: [[0, 0, 0], [.1, .9, 0], [.6, .3, 0]] });
    sand(k, [-3, 6], [-3.6, -2.8], 30, { hoch: 1.6 });
  });
  // 11 | Koerper: DU kommt rechts um die Tuer herum, sieht an ihr hoch und runter, bueckt sich nebenbei, hebt einen Holzkeil aus dem Sand, steckt ihn ein. | Haende: Paket links, rechte nimmt den Keil im Spitzengriff, dann Jackentasche. | Gesicht: ratlos, der Keil ist nicht wichtig.
  //      nach 3 s neu: der Keil verschwindet, DU legt den Kopf schief. | Geraeusche: Tropfen, Stoff, ein leises Holzklicken. | 3D: nasse Farbe tropft in den Sand, Spuren.
  S([11, 'Sie'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_rotnah', lead: .15 }, k => {
    const g = 1.25, X = 5.95, Y = -1.62; k.weg([0, .45, 'lin']); k.hand(3, 1); k.schaerfe(3.4, 4); k.sfx('tropfen', .5, .5); k.sfx('tropfen', 2.0, .5); k.sfx('stoff', g - .35, .4); k.sfx('holz', g, .3); k.sfx('stoff', g + 1.15, .5); sand(k, [3, 13], [0, 8], 60);
    spuren(k, ...HIN); spuren(k, ...HER); rot(k); tropft(k, -1.2);
    if (k.t < g) k.prop('holzkeil', { welt: [X - .3, Y + .04, 0], s: 1.2, rot: 8 });
    DU(k, [[0, X + .55, Y + .3, 'lin'], [.5, X, Y]], { blick: [[0, 205], [g + .9, 205], [g + 1.3, 190]], kopf: [[0, 0], [g + .9, 0]], hold: [[0, { R: PK }], [g, { R: PK, L: 'holzkeil' }], [g + 1.2, { R: PK }]], arms: [[0, { L: [.2, .9, 'relax'], ...UNTER }], [.5, { L: [-.1, 1.05, 'pinz', 0, 'front', undefined, .35], ...UNTER }], [g + .25, { L: [-.05, .4, 'pinz', 0, 'front', undefined, .6], ...UNTER }], [g + .95, { L: [.1, .78, 'pinz', 0, 'front'], ...UNTER }], [g + 1.45, { L: [.2, .9, 'relax'], ...UNTER }]],
      legs: [[0, 'walk'], [.5, 'stand'], [.6, 'crouch'], [g + .15, 'stand']], lean: [[.55, 0], [g - .1, 20], [g + .2, 20], [g + .6, 0]], emo: [[0, 'confused'], [g + .3, 'curious'], [g + 1.2, 'think']], pitch: [[0, -.35], [.4, .2], [g - .1, 1], [g + .3, .6], [g + .9, .2], [g + 1.4, -.35]], tilt: [[g + 1.2, 0], [g + 1.6, 9]] });
    sand(k, [2, 6], [-2.6, -2.2], 20, { hoch: 2 });
  });
  // 12 | Koerper: DU dreht sich ueber die Schulter zum Boten, Daumen zeigt auf die Tuer hinter sich. | Haende: rechter Daumen nach hinten, links das Paket. | Gesicht: misstrauisch, dann fragend. | Geraeusche: Stoff, Tropfen. | 3D: Farbe tropft weiter, Sandflug.
  S(12, 'e11_wueste_t', { fahrt: 'e11_wueste_t_rotnah', lead: .2 }, k => {
    const w = k.w('wer'); k.weg([.6, 1, 'lin']); k.cam([[0, 1120, 560, 1.13], [k.d, 1140, 560, 1.2]]); k.hand(3, 1); k.schaerfe(3, 4); k.sfx('stoff', .1, .45); k.sfx('tropfen', 1.2, .4); sand(k, [3, 13], [0, 8], 60); spuren(k, ...HIN); spuren(k, ...HER); rot(k); tropft(k, -3);
    DU(k, [5.95, -1.72], { blick: [[0, 175], [.1, 175], [.65, 222]], kopf: [[0, 0], [.3, 35], [.7, 0]], hold: { R: PK }, arms: [[0, { L: [.2, .9, 'relax'], ...UNTER }], [w - .25, { L: [.62, .02, 'thumb', 0, 'mid'], ...UNTER }], [w + 1.35, { L: [.2, .9, 'relax'], ...UNTER }]], emo: [[0, 'think'], [.5, 'confused'], [w, 'curious']], tilt: [[0, 9], [.5, 0], [w + .3, -5]], look: [[0, 0, 0], [.6, -.3, -.15]] });
    sand(k, [2, 6], [-2.7, -2.3], 20, { hoch: 2 });
  });
  // 13 | Koerper: Bote steht da und strahlt; sonst nichts. | Haende: Klemmbrett unterm Arm. | Gesicht: "Ja." sehr freundlich, haelt, ein Zwinkern. | Geraeusche: nur Wind (Stille der Musik). | 3D: Sand treibt vorbei.
  S(13, 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_bote', lead: .3 }, k => {
    const j = k.w('Ja'); k.weg([.55, 1, 'lin']); k.cam([[0, 960, 520, 1.1], [k.d, 960, 512, 1.16]]); k.hand(2, 1); k.schaerfe(2.6, 4); windrad(k, { weich: 2 }); sand(k, [-9, -2], [-4, 3], 50);
    BOTE(k, [-1.35, -1.55], { blick: -14, hold: { R: 'klemmbrett' }, arms: { L: [.16, .85, 'relax'], R: [.12, .6, 'platte', 0, 'front', undefined, .3] }, emo: 'happy', pitch: [[j - .05, 0], [j + .15, .3], [j + .45, 0]], tilt: [[j + .3, 0], [j + .7, 5]], look: [.1, 0] });
    sand(k, [-3, 0], [-1.4, -1.0], 14, { hoch: 2 });
  });
  // 14 | Koerper: Bote winkt, dreht um und geht pfeifend in die Duenen; DU sieht ihm nach, die Hand hebt sich halb und bleibt haengen. | Haende: Bote winkt mit der Rechten; DU links Paket. | Gesicht: DU offen fragend, dann Lider halb.
  //      | Geraeusche: Schritte im Sand (leiser werdend), Wind. | 3D: weite Duenen, lange Schatten.
  S(14, 'e11_wueste_t', { fahrt: 'e11_wueste_t_links', lead: .25 }, k => {
    const u = k.w('noch') + .18; k.weg([.2, 1, 'lin']); k.hand(4, 1); k.sfx('schritte_sand', u + .1, .6, { dauer: 1.1, dist: 4 }); flimmern(k, 430, 540); sand(k, [-14, -1], [-9, -2], 90);
    BOTE(k, [[0, -2.5, -3.75, 'lin'], [u, -2.5, -3.75, 'lin'], [u + .25, -2.62, -3.82, 'lin'], [u + 4, -8.2, -6.0, 'lin']], { blick: [[u - .1, 8], [u + .45, 202]], hold: { R: 'klemmbrett' }, arms: [[0, { L: [.6, -.55, 'open', .12, 'front'], R: [.16, .7, 'platte'] }], [u, { L: [.3, .8, 'relax'], R: [.16, .7, 'platte'] }]], legs: [[0, 'stand'], [u, 'walk']], emo: 'joy', tilt: [[0, 4], [.4, -3], [.8, 3], [u, 0]] });
    DU(k, [-.62, -2.2], { blick: 250, kopf: [[0, -8], [u, -8], [u + .7, -18]], hold: { R: PK }, arms: [[0, { L: [.2, .9, 'relax'], ...UNTER }], [.45, { L: [.5, .1, 'open', 0, 'front'], ...UNTER }], [u + .5, { L: [.3, .6, 'relax', 0, 'front'], ...UNTER }]], emo: [[0, 'confused'], [u + .3, 'deadpan']] });
    sand(k, [-3, 1], [-2.6, -2.2], 20, { hoch: 2 });
  });
  // 15a | Hand zieht die Klinke aus der Huettentuer, das Vierkantloch bleibt. DU ist schon halb im Laufen. | Haende: rechte fest am Griff, links das Paket. | Gesicht: entschlossen. | Geraeusche: Klinke raus. | 3D: Ring aus Russ, Holz nah.
  S(15, 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_ring', lead: .3 }, k => {
    const z = .34; k.weg([.7, 1, 'lin']); k.hand(4, 1.3); k.schaerfe(1.8, 5); k.mood('m_spannung'); k.sfx('klinke_einstecken', z - .02, .9); k.sfx('schritte_sand', z + .12, .7, { dauer: .4 }); sand(k, [1, 7], [-2, 2], 30);
    const t = huette(k, { klinke: [[z, 1], [z + .1, 0]] }), gr = halt(t, k);
    DU(k, [[0, .84, -.46], [z + .1, .86, -.48], [z + .5, 1.5, -.95]], { fig: (n, q) => t.figur(n, q), blick: [[z + .05, 165], [z + .4, 20]], hold: [[0, { R: PK }], [z + .09, { R: PK, L: KL }]], arms: [[0, { L: [.3, .4, 'grip', 0, 'front'], ...UNTER }], [z + .15, { L: [.4, .5, 'grip', 0, 'front'], ...UNTER }]], greif: { L: { welt: gr, k: [[0, 1], [z + .1, 1], [z + .28, 0]] } }, emo: 'determined', lean: [[0, 4], [z, -8], [z + .3, 6]], legs: [[0, 'stand'], [z + .1, 'run']] });
  });
  // 15b | Koerper: DU rennt von der Huette zur roten Tuer, vorgebeugt, Sand spritzt an den Fersen. | Haende: Klinke in der Rechten, Paket links. | Gesicht: Augen auf der Tuer. | Geraeusche: schnelle Schritte im Sand, Stoff. | 3D: Mitschwenk, Spuren, Staub an den Fuessen.
  S(15, 'e11_wueste_t', { fahrt: 'e11_wueste_t_rot', off: .42, lead: 0 }, k => {
    k.weg([.45, 1, 'lin']); k.hand(6, 1.4); k.sfx('schritte_sand', 0, .9, { dauer: k.d }); k.sfx('stoff', .15, .5); windrad(k); flimmern(k, 400, 470); sand(k, [-6, 12], [0, 7], 60); spuren(k, ...HIN); spuren(k, ...HER); huette(k, { klinke: 0 }); rot(k); tropft(k, -4);
    const x = u => mix(2.0, 5.3, u); DU(k, [[0, 2.0, -1.7, 'lin'], [k.d + .1, 5.3, -1.62, 'lin']], { blick: -10, kopf: -14, legs: 'run', hold: { R: PK, L: KL }, arms: { L: [.35, .35, 'grip', 0, 'front'], ...UNTER }, emo: 'determined', lean: 12 });
    for (let i = 0; i < 4; i++) stiebt(k, x((.05 + i * .18) / k.d) - .2, -1.72, .05 + i * .18, i);
    sand(k, [0, 8], [-3.6, -2.8], 30, { hoch: 1.6 });
  });
  // 15c | Koerper: DU bremst neben der Klinke, steckt sie an, steht einen Moment ganz still, drueckt und geht los. | Haende: rechte steckt, haelt, drueckt; links Paket. | Gesicht: Augen fest zu beim Denken, dann auf.
  //       nach .6 s neu: Augen zu; nach 1,3 s geht die Tuer auf, dahinter die Klasse. | Geraeusche: Einstecken, Klinke, Tuer, Sand. | 3D: Durchblick in die Klasse, nasse Farbe, Licht.
  S([15, 'Klinke'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_rotnah', lead: .06 }, k => {
    const an = .32, zu = k.w('an') - .2, au = k.w('denken') - .16; k.weg([.35, 1, 'lin']); k.hand(3, 1.1); k.schaerfe(3.6, 3); k.sfx('klinke_einstecken', an, 1); k.sfx('sand_schuettet', au + .7, .5); sand(k, [3, 13], [0, 8], 60); spuren(k, ...HIN); spuren(k, ...HER);
    const t = rot(k, { klinke: [[an - .13, 0], [an + .03, 1, 'in']], lauf: T.oeffnen(au, .54, { bis: .85 }), hinter: { fahrt: 'e11_schule_k_klasse' }, schein: '#fff0cf' }); tropft(k, -5);
    DU(k, [[0, 5.52, -1.46], [.2, 5.62, -1.36], [au + .34, 5.62, -1.36], [au + .6, 5.24, -1.25, 'lin'], [au + .84, 5.14, -.55, 'lin'], [au + 1.3, 5.02, .8, 'lin']], { fig: (n, q) => t.figur(n, q), blick: [[0, 100], [.25, 158], [au + .3, 158], [au + .62, 95]], hold: [[0, { R: PK, L: KL }], [an - .12, { R: PK }]], arms: [[0, { L: [.35, .35, 'grip', 0, 'front'], ...UNTER }], [au + .5, { L: [.55, .35, 'open', 0, 'front'], ...UNTER }]], greif: { L: { welt: halt(t, k, .45), k: [[0, .3], [an - .13, 1], [au + .3, 1], [au + .5, 0]] } },
      legs: [[0, 'walk'], [.2, 'stand'], [au + .34, 'walk']], emo: [[0, 'determined'], [zu, 'calm'], [au, 'determined']], pitch: [[zu, 0], [zu + .2, .2], [au, 0]], lean: [[0, 8], [.3, 0], [au + .3, 0], [au + .6, 9]], sp: { aermel: 0 } });
    t.davor(); sand(k, [2, 6], [-2.6, -2.2], 20, { hoch: 2 });
  });

  // Nasser Glanz und Farbnasen auf demselben Pfosten; der Glanz rutscht mit der Zeit
  const pfostenglanz = k => { const y = ROT[1] - .052, q = (u, z) => { const p = k.p3(ROT[0] + mix(.432, .497, u), y, z); return [p.x, p.y]; }, m = k.p3(ROT[0] + .46, y, .75).ppm, g = .1 * k.t; k.draw(c => { c.lineCap = 'round';
      for (const [u, a, b, w, al] of [[.24, 1.05, .8, .0075, .75], [.24, .77, .745, .0075, .75], [.22, .69, .45, .0065, .6], [.4, 1.02, .9, .003, .5]]) line(c, [q(u, a - g), q(u, b - g)], m * w, `rgba(255,255,255,${al})`);
      for (const [u, z, l, v] of [[.72, .93, .05, .05], [.62, .63, .045, .06], [.8, .58, .03, .04]]) { const e = z - l - v * k.t, [x, y1] = q(u, e), R = m * .0062; line(c, [q(u, z), [x, y1]], R * 1.1, '#a8231d'); shape(c, ell(x, y1, R, R * 1.35), '#d8362c', { lw: m * .002, sh: false }); c.beginPath(); c.arc(x - R * .3, y1 - R * .2, R * .25, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); } }); };
  // Wischspur auf der Vorderseite des rechten Pfostens, von z0 hinab bis z1: Farbe weggewischt, Streifen vom Stoff, am Ende ein Wulst
  const wischspur = (k, z0, z1) => { const h = z0 - z1; if (h < .004) return; const x0 = ROT[0] + .432, x1 = ROT[0] + .497, y = ROT[1] - .053, q = (u, z) => { const p = k.p3(mix(x0, x1, u), y, z); return [p.x, p.y]; }, m = k.p3(x0, y, z1).ppm, n = 12, L = [], R = [];
    for (let i = 0; i <= n; i++) { const v = i / n, z = z0 - v * h; L.push(q(.1 + .07 * Math.sin(i * 1.7), z)); R.push(q(.9 + .06 * Math.sin(i * 2.3 + 1), z)); }
    k.draw(c => { shape(c, smooth([q(.45, z0 + .012), ...R, q(.5, z1 - .006), ...L.reverse()]), '#f08a78', { lw: m * .0028, sh: false }); c.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const u = .2 + i * .12, a = z0 - .012 - .02 * rnd(i), b = z1 + .008 + .02 * rnd(i + 9); if (a > b) line(c, [q(u, a), q(u + .03 * Math.sin(i), (a + b) / 2), q(u, b)], m * (.0025 + .003 * rnd(i + 3)), i % 2 ? '#c4362c' : '#f9b3a4'); }
      shape(c, smooth([q(.02, z1 + .006), q(.5, z1 + .001), q(.98, z1 + .006), q(.92, z1 - .012), q(.5, z1 - .018), q(.08, z1 - .012)]), '#c62f27', { lw: m * .0028, sh: false }); line(c, [q(.25, z1 - .003), q(.6, z1 - .006)], m * .003, 'rgba(255,255,255,.8)'); }); };
  // 15d | NAH: der rechte Aermel am nassen Pfosten. Koerper: DU geht am linken Bildrand vorbei in die Tuer, merkt nichts. | Haende: rechter Unterarm sinkt und schleift dabei am Pfosten hinab, loest sich, geht mit hinein. | Gesicht: nicht im Bild.
  //       nach .4 s neu: Wischspur im Rahmen, roter Streifen auf dem Aermel. | Geraeusche: Stoff, leise. | 3D: Kamera dicht dran, Glanz wandert, Klasse unscharf hinter der Tuer.
  S([15, 'durch'], 'e11_wueste_t', { fahrt: 'e11_wueste_t_a_aermel', lead: .12 }, k => {
    const a = .1, b = .5, z = k.kf([[0, .84], [a, .84], [b, .66], [k.d, .6]]); k.weg([0, 1, 'lin']); k.cam([[0, 1180, 600, 1.32], [k.d, 1090, 640, 1.4]]); k.hand(2, 1); k.schaerfe(1.2, 4); k.sfx('stoff', a, .35); sand(k, [3, 9], [0, 6], 30);
    const t = rot(k, { klinke: 1, auf: .85, hinter: { fahrt: 'e11_schule_k_klasse' }, schein: '#fff0cf' }); pfostenglanz(k); wischspur(k, .84, Math.max(z, .66));
    DU(k, [[0, 4.98, -1.0, 'lin'], [b, 4.95, -1.0, 'lin'], [k.d, 4.82, -1.0, 'lin']], { blick: 100, legs: 'walk', hold: { R: PK }, arms: { L: [.7, .4, 'relax', 0, 'front'], ...UNTER }, greif: { L: { welt: [k.kf([[0, 5.6], [b, 5.57], [k.d, 5.4]]), -1.0, z - .02], k: 1 } }, emo: 'determined', sp: { aermel: k.t > a + .12 ? 1 : 0, nass: 1 } });
    t.davor();
  });

  // ---------- Die Klasse ----------
  const KT = [2.95, 3.55, 0], klassentuer = (k, o = {}) => k.tuer({ welt: KT, freistehend: false, farbe: '#d9624a', raum: true, oeffnet: 'aussen', anschlag: 'rechts', klinke: 0, klinke2: 1, hinter: { fahrt: 'e11_wueste_t_links' }, schein: '#ffd58a', scheinKraft: 1.6, ...o });
  // 28 Kinder: zwei je Bank (Stuhl .48 vor der Bankmitte), acht stehen hinten an den Haken auf
  const BANK = [[-2.75, 1.35], [2.85, .75], [-2.55, -1.0], [2.6, -1.15], [-.95, -.2], [.95, -.35], [-1.0, -2.0], [.85, -2.1], [2.7, -2.75], [-2.65, -2.7]], SITZE = [];
  BANK.forEach(([x, y], b) => { for (const d of [-.27, .27]) SITZE.push([x + d, y - .48, b]); });
  const klasse = (k, wahl, f) => SITZE.map((q, i) => ({ q, i })).filter(({ q }) => wahl(q)).sort((a, b) => b.q[1] - a.q[1]).forEach(({ q, i }) => { const o = f(q, i); A(k, 'wk' + (i + 1), [q[0], q[1]], { legs: 'sit', seat: 150, arms: [[0, { L: [.14, .5, 'relax', 0, 'front', undefined, .6], R: [.14, .5, 'relax', 0, 'front', undefined, .6] }]], ...o, sp: { muetzeab: 1, rucksack: 0, ...(o.sp || {}) } }); });
  // Zwei Eimer Sand: ein Faecher, der von der Schwelle ueber die Dielen laeuft
  const sandfaecher = (k, u) => { if (u <= 0) return; const L = [], n = 34, g = 1 - (1 - clamp(u)) ** 2.2; for (let i = 0; i <= n; i++) { const w = (182 + 176 * i / n) * D, r = (.35 + 1.5 * g) * (.9 + .07 * Math.sin(i * .9) + .05 * Math.sin(i * 2.1 + 1)) * (.62 + .38 * Math.abs(Math.sin(w))), p = k.p3(2.93 + Math.cos(w) * r * .62, 3.5 + Math.sin(w) * r, .012); L.push([p.x, p.y]); }
    const h = k.p3(2.9, 2.9, 0).ppm; k.draw(c => { shape(c, smooth(L), '#e3b56c', { lw: h * .012, shW: h * .05 }); for (let i = 0; i < 60; i++) { const a = (190 + 160 * rnd(i)) * D, r = (.3 + 1.75 * g) * (.3 + .85 * rnd(i + 40)), p = k.p3(2.93 + Math.cos(a) * r * .6, 3.5 + Math.sin(a) * r, .015); if (p.z < .4) continue; c.fillStyle = i % 3 ? '#c9954c' : '#f4d391'; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * .012, p.ppm * .006, 0, 0, 7); c.fill(); } }); };
  // 15e | Koerper: DU platzt durch die Klassentuer, stolpert zwei Schritte, eine Bugwelle Sand laeuft voraus ueber die Dielen. | Haende: rechte noch vorgestreckt, links das Paket. | Gesicht: Augen gerade wieder auf, "oh". Kinder vorn drehen die Koepfe zur Tuer.
  //       nach 1 s neu: der Sand laeuft bis unter die erste Bank. | Geraeusche: Tuer, Sand (zwei Eimer), Murmeln reisst ab. | 3D: Wuestenlicht durch die Tuer, Staub.
  S([15, 'Mit'], 'e11_schule_k', { fahrt: 'e11_schule_k_tot', lead: .02 }, k => {
    k.weg([0, .5, 'lin']); k.cam([[0, 1060, 560, 1.02], [k.d, 1150, 620, 1.2]]); k.hand(4, 1); k.shake(.18, .2, 6); k.mood('keine'); k.sfx('raum', 0, .7, { was: 'r_uhr' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('klasse_murmelt', 0, .5, { dauer: .6 }); k.sfx('sand_schuettet', .2, 1); k.sfx('sand_schuettet', 1.0, .7); k.sfx('schritte_holz', .3, .6, { dauer: .7 });
    const t = klassentuer(k, { lauf: T.oeffnen(-.12, .34, { bis: .95 }), mitbringsel: { art: 'sand', t: .08, dauer: 1.9, menge: 2 } }); sandfaecher(k, (k.t - .15) / 1.7);
    DU(k, [[0, 2.95, 4.15, 'lin'], [.32, 2.88, 3.35, 'lin'], [.75, 2.66, 2.55], [1.0, 2.62, 2.45]], { fig: (n, q) => t.figur(n, q), blick: [[0, -95], [.9, -110]], legs: [[0, 'run'], [.8, 'stand']], hold: { R: PK }, arms: [[0, { L: [.5, .1, 'open', 0, 'front'], ...UNTER }], [.7, { L: [.7, .2, 'open'], ...UNTER }], [1.4, { L: [.22, .9, 'relax'], ...UNTER }]], emo: [[0, 'determined'], [.35, 'surprised'], [1.5, 'nervous']], lean: [[0, 12], [.6, 14], [.95, -6], [1.3, 0]], look: [[1.2, 0, 0], [1.45, -.7, 0], [1.9, .6, 0]], sp: { aermel: 1, nass: 1 } });
    t.davor(); A(k, 'brandt', [-.25, 2.85], { blick: -100, legs: 'stand', arms: 'unterschreiben', hold: { L: 'stift', R: { p: 'klemmbrett', name: .4 } }, emo: 'neutral', pitch: .6, look: [0, .8] });
    klasse(k, q => q[2] < 2 || (q[2] === 5 && q[0] > 1), (q, i) => ({ blick: 88, kopf: [[.25 + rnd(i) * .3, 0], [.6 + rnd(i) * .3, clamp((Math.atan2(2.6 - q[1], 2.7 - q[0]) / D) - 88, -70, 70)]], emo: 'surprised', pitch: [[0, .3], [.5, 0]] }));
    H.staub(k, [1.2, 3.6], [1.6, 3.4], [.1, 1.8], 50, { farbe: '#ffe0a0' });
  });
  // 16 | Koerper: Herr Brandt schreibt weiter, nur eine Braue geht hoch. | Haende: Stift im Dreifingergriff auf dem Klemmbrett. | Gesicht: Blick bleibt unten, Mund streng. | Geraeusche: Stift kratzt, Uhr tickt. | 3D: Bogen um ihn, Tafel dahinter.
  S(16, 'e11_schule_k', { fahrt: 'e11_schule_k_brandt', lead: .15 }, k => {
    k.weg([.3, .5, 'lin']); k.hand(2, 1); k.schaerfe(2.4, 3); k.sfx('stift', 0, .7); k.sfx('stift', .9, .5); H.staub(k, [-2, 2], [1.4, 3], [.6, 2.2], 26);
    A(k, 'brandt', [-.2, 2.65], { blick: -95, arms: 'unterschreiben', hold: { L: 'stift', R: { p: 'klemmbrett', name: [[0, .3], [k.d, .8]] } }, schreiben: [0, 9], emo: 'annoyed', pitch: .45, look: [0, .9], tilt: [[.1, 0], [.35, -3], [.9, 0]] });
  });
  // 17a | Koerper: DU steht vor der Klassentuer, hebt den rechten Arm und dreht ihn. | Haende: rechte Hand offen, Aermel nach vorn; links das Paket. | Gesicht: Augen folgen dem Arm, Blick bleibt haengen, Mund schief.
  //       nach 1 s neu: ein roter Tropfen faellt. | Geraeusche: Stoff, Tropfen. | 3D: nasse Farbe glaenzt, Wueste noch in der Tuer.
  S(17, 'e11_schule_k', { fahrt: 'e11_schule_k_tuer', lead: .15 }, k => {
    const a = k.w('rechter') - .25, r = k.w('rot'); k.weg([0, 1, 'lin']); k.hand(3, 1); k.schaerfe(2.2, 3); k.cam([[0, 960, 560, 1.03], [k.d, 900, 610, 1.2]]); k.sfx('stoff', a, .5); k.sfx('tropfen', r - .1, .6); k.sfx('tropfen', r + .55, .5);
    const t = klassentuer(k, { lauf: T.oeffnen(-2, .5, { bis: .95 }) }); sandfaecher(k, 1);
    const f = DU(k, [2.72, 2.7], { blick: -118, hold: { R: PK }, arms: [[0, { L: [.2, .9, 'relax'], ...UNTER }], [a, { L: [.9, .22, 'open'], ...UNTER }], [r + .3, { L: [.93, .1, 'open'], ...UNTER }]], emo: [[0, 'nervous'], [a + .4, 'confused'], [r, 'worried']], look: [[0, 0, 0], [a + .1, -.8, .3]], tilt: [[a + .2, 0], [a + .5, -6]], pitch: [[a, 0], [a + .3, .3]], sp: { aermel: 1, nass: 1 } });
    if (k.t > r - .45 && f.handL) farbtropfen(k, { x: mix(f.handL[0], f.hip[0], .15), y: f.handL[1] + f.ppm * .07, ppm: f.ppm, farbe: '#d23b2f', hoch: .7, r: .024, n: 2, takt: .65, t0: r - .4 });
    H.staub(k, [1.2, 3.6], [1.6, 3.4], [.1, 1.8], 40, { farbe: '#ffe0a0' });
  });
  // 17b | Koerper: 28 Kinder sitzen oder stehen starr da, alle Koepfe zu DU; DU vorn angeschnitten von hinten, Arm noch oben. | Haende: DUs nasser Aermel gross im Bild; ein Kind laesst den Stift fallen. | Gesicht: 28-mal offener Mund, einer grinst.
  //       nach 1 s neu: hinten hebt ein Kind langsam die Hand. | Geraeusche: Luftholen der Klasse, Stift faellt, Uhr tickt. | 3D: Tiefe der ganzen Klasse, Sonnenflecken.
  S([17, 'Die'], 'e11_schule_k', { fahrt: 'e11_schule_k_klasse', lead: .08 }, k => {
    k.weg([0, .3, 'lin']); k.cam([[0, 940, 620, 1.12], [k.d, 960, 610, 1.17]]); k.hand(3, 1); k.sfx('klasse_erschrickt', .1, .7); k.sfx('holz', 1.35, .4); k.sfx('tropfen', .9, .6); k.sfx('tropfen', 1.75, .6);
    const zu = (x, y) => Math.atan2(2.1 - y, 2.1 - x) / D;
    for (let i = 20; i < 28; i++) { const x = -2.1 + (i - 20) * .62, y = -3.15; A(k, 'wk' + (i + 1), [x, y], { blick: clamp(zu(x, y), 40, 90), legs: 'stand', arms: i === 23 ? [[.9, 'down'], [1.5, { L: [.12, 1.15, 'relax'], R: [.25, -.95, 'open'] }]] : 'down', emo: ['surprised', 'shocked', 'surprised', 'curious'][i % 4], sp: { muetzeab: 1, rucksack: 0 } }); }
    klasse(k, q => q[2] !== 1, (q, i) => ({ blick: clamp(zu(q[0], q[1]), 35, 140), emo: i === 11 ? 'grin' : ['surprised', 'shocked', 'curious', 'surprised', 'scared'][i % 5], tilt: (rnd(i) - .5) * 8, lean: 3 * rnd(i + 5) }));
    H.staub(k, [-2, 2.5], [-2, 2], [.4, 2.2], 40);
    DU(k, [2.95, 1.5], { blick: 222, kopf: [[0, 0], [1.2, 0], [1.6, 26]], hold: { R: PK }, arms: [[0, { L: [.72, -1.0, 'open'], ...UNTER }], [1.5, { L: [.72, -1.0, 'open'], ...UNTER }], [2.1, { L: [.86, -.5, 'relax'], ...UNTER }]], emo: 'nervous', sp: { aermel: 1, nass: 1 } });
  });
};
