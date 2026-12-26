// banaro.js – Insel Banaro bei Nacht (N5), für aceleben01, Szene G03 (Sätze 96–101: Ace stellt Blackbeard).
// Eine zerstörte Straße von vorn. Links hinten ein Mauerrest, in der Mitte freier Blick die Straße hinunter bis zum Meer,
// rechts ein Trümmerblock mit flacher Oberseite (Blackbeards Sitz) vor einem Schutthaufen, dahinter eine hohe Giebelwand ohne Dach.
// Der Ort ist kühl und neutral (Tiefblau, Violett, graue Mauern). Orange gibt es hier nur als kleine Glut in Rissen und Balken.
// Das große Orange (Aces Feuerkugel) und das Schwarz (Blackbeards Finsternis) sind Effekte der Szene, nicht des Orts.
// Abgeleitet von marineford.js Teil 'ruinen' (Krater, Glut-Risse, Trümmer) und muellberg_brand.js (Bauweise, Nacht, Funken, Asche).
// Frei aus Formen gezeichnet. Kein Bild, kein Logo, kein Markenzeichen.
//
// Optionen:
//   teil:     'ruine' (einzige Ansicht; alle Einstellungen sind nur Kamera, siehe ort.kamera)
//   zeit:     'nacht' (einzige Tageszeit)
//   glut:     0 … 1 (Standard 0.6). Stärke der Glut in Rissen, Balken und Nestern, Zahl der Funken. 0 = keine Glut, kein Funke.
//   sitzH:    Höhe der Sitzkante über dem Boden in Pixel (Standard SITZ_H = 188, erlaubt 120 … 320).
//             Für Blackbeard: sitzH = SITZ_HOEHE × SK × massstab = 672 × massstab (massstab = MS × FILM_MASSSTAB; bei MS 0,45 → 188).
//   schleier: 0 … 0.3 (Standard 0.08). Blauer Nachtschleier über allem (Ebene 88, auch über den Figuren). 0 = aus.
//
// Maße: breite 3200 (x −1060 … 2140), hoehe 3400, y0 −500 (y −500 … 2900), boden 400. Hintere Bodenkante: y 520.
// Figuren: auf y 400 ± 60, Ebene 50–79. Ace Maßstab 0,45. Blackbeard 0,45 × FILM_MASSSTAB (0,62) = 0,279.
//
// Anker (Welt, Parallaxe 1):
//   mitte [540,400] · ace [300,400] Standplatz Ace · sitz [980,400] Standort für Blackbeard (Füße vor dem Block, Boden eben)
//   sitz_oben [980, 400 + sitzH] Sitzkante (Becken) · block_l [720,400], block_r [1240,400] Kanten des Blocks
//   hut [480,400] freie, hellere Fläche für den Hut · krater [640,352] flacher Krater (x 556 … 724, y 332 … 372)
//   sonne [250,1900] Mitte der Feuerkugel (nur Himmel dahinter) · finsternis [1150,1500] Mitte der schwarzen Wand
//   pfosten [-40,400] Pfosten mit Schild und Stofffetzen · schild [70,845] · rad [1372,560] Wagenrad am Haufen
//   horizont [540,1000] · mond [800,1700] · turm [1900,1300] · giebel [1000,1740]
//   (horizont, mond, turm und giebel liegen auf fernen Ebenen. Die Punkte stimmen bei Kamera 540/960, sonst wandern sie mit der Parallaxe.)
// mehr: glut, sitzH, sitzY (= 400 + sitzH), y0, ton, kamera { gk_ace, ht_blackbeard, gk_beide, unten_ace, totale, hut } (Vorschläge, je { x, y, zoom }).
//
// Ebenen (Parallaxe):
//   0 Nachthimmel, matter Mond (0,05) · 3 Sterne, Rauchschleier vor dem Mond (0,12) · 6 Meer, Felsnadeln und Tafelberge (0,2)
//   10 ferne Stadtreste: Turmstumpf, Dachgerippe (0,3) · 12 Rauchsäulen (0,4) · 14 mittlere Ruinen: Giebel ohne Dach (0,5)
//   18 Dunst zieht (0,65) · 22 nahe Mauerreste, umgestürzter Wasserturm (0,8) · 26 Boden: Pflaster, Risse mit Glut, Krater (1)
//   30 Schutthaufen, Trümmerblock, Balken, Wagenrad (1) · 32 kleine Trümmer, Glutnester, Pfosten mit Schild (1)
//   34 hinter den Figuren: Staub, Funken, Asche (1) · VOR den Figuren: 84 Balken und Steine unten in den Ecken (1,12; nur y < 240,
//   der Streifen x 150 … 950 bleibt frei) · 86 wenige Funken und Flocken (1,1; Funken nur unter y 760) · 87 Rauchfahnen unten (1,1; y < 300)
//   88 Nachtschleier (1)
//
// Farben: 5 Töne je Material (FARBEN: mauer, fels, holz, boden, eisen, tuch). Mauer, Boden und Himmel sind etwas heller als im Steckbrief,
//   der Ton [0x1c2a5c, 0.22] ist schwächer: so bleibt die Nacht lesbar (mittlere Helligkeit um 73 von 255, nichts ist reines Schwarz).
//
// Bewegt (alles nur aus t): Rauchsäulen steigen · Rauchschleier ziehen vor dem Mond · Sterne funkeln · Mondglanz auf dem Meer flimmert
//   Dunst zieht · Glut flackert in Rissen, Balken und Nestern · Funken steigen · Asche fällt · Staub weht über den Boden
//   Stofffetzen flattern (Pfosten, Balken am Haufen) · das Schild pendelt · Steinchen rieseln (linke Mauer, Haufen rechts) · Rauchfahnen vorn.
//
// Rücksicht: Die Bühnenmitte (x 150 … 950) ist ruhig: hinten nur Dunst, Meer und niedrige Reste, vorn nichts. Hinter Blackbeard steht
//   eine helle, schlichte Wand, damit sein schwarzer Mantel lesbar bleibt. Glut hat keinen weißen Kern (Kern 0xffc068), Lichthöfe höchstens 12 %.
import { Ort, himmel, stein, staub, sterne, dunkler, heller, mische, R, zufall, klemme, drehe, schiebe } from './bau_ort.js';
import { ellipse, versatz } from '../flach2d/form2d.js';
import { mod, sm } from './o1_teile.js';
import { nebel } from './o3_helfer.js';

/** Sitzhöhe für Blackbeard bei Film-Maßstab 0,45 × 0,62 (SITZ_HOEHE 420 × SK 1,6 × 0,279). */
export const SITZ_H = 188;
// je Material 5 Töne: h Grundton, s Schatten, r Rücklicht (Mond), l Linie, g Glanz
const mk = (h, s, r, l, g) => ({ h, s, r, l, g });
export const FARBEN = {
  mauer: mk(0x766e84, 0x4c4664, 0xa49eba, 0x2e2940, 0xc6c0d8),
  fels: mk(0x36324e, 0x24213a, 0x6a68a0, 0x17152a, 0x8886b8),
  holz: mk(0x2a2024, 0x18121a, 0x54506a, 0x0e0a0e, 0x746c84),
  boden: mk(0x5e576c, 0x413b54, 0x837b92, 0x2a2538, 0xa6a0b6),
  eisen: mk(0x3e3c4c, 0x25232f, 0x62627e, 0x16141c, 0x8c8ca8),
  tuch: mk(0x7c6c7c, 0x504456, 0x9c90a2, 0x32293c, 0xc2b8c8),
};
const SKY = [0x40347a, 0x372e6e, 0x2f2a64, 0x282658, 0x22224e, 0x1c1e44, 0x181b3c];      // von unten (Horizont) nach oben
const GLUT = 0xc8421c, GLUT_H = 0xff8a2a, GLUT_K = 0xffc068, MOND = 0xd9d4c0, DU = 0x4a4680, TON = [0x1c2a5c, 0.22];
const KAMERA = {
  gk_ace: { x: 300, y: 860, zoom: 1.05 }, ht_blackbeard: { x: 980, y: 780, zoom: 1.1 }, gk_beide: { x: 640, y: 860, zoom: 0.9 },
  unten_ace: { x: 300, y: 1330, zoom: 0.72 }, totale: { x: 640, y: 1300, zoom: 0.62 }, hut: { x: 480, y: 500, zoom: 1.9 },
};

export function baue(b, opt = {}) {
  if (opt.teil && opt.teil !== 'ruine') console.warn('banaro.js: Ansicht "' + opt.teil + '" gibt es nicht. Es gilt "ruine".');
  if (opt.zeit && opt.zeit !== 'nacht') console.warn('banaro.js: Tageszeit "' + opt.zeit + '" gibt es nicht. Es gilt "nacht".');
  const zahl = (name, v, d, a, e) => { const n = Number(v ?? d), w = klemme(Number.isFinite(n) ? n : d, a, e); if (w !== n) console.warn('banaro.js: ' + name + ' = "' + v + '" geht nicht (erlaubt ' + a + ' … ' + e + '). Es gilt ' + w + '.'); return w; };
  const G = zahl('glut', opt.glut, 0.6, 0, 1), SH = zahl('sitzH', opt.sitzH, SITZ_H, 120, 320), SV = zahl('schleier', opt.schleier, 0.08, 0, 0.3);
  const ort = new Ort(b, { breite: 3200, hoehe: 3400, y0: -500, boden: 400, ton: TON });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, WY = 520, HY = 1000, S = 400 + SH, INK = ort.kf;
  const F = FARBEN, rz = zufall(53);
  /** Weicher Fleck aus dünnen Ringen (keine sichtbare Kante). gesamt = Deckung in der Mitte. */
  const weich = (m, x, y, rx, ry, farbe, gesamt, n = 10) => { for (let k = 1; k <= n; k++) { const u = (k / n) ** 0.8; m.flach(ellipse(x, y, rx * u, ry * u, 0, 40), farbe, { alpha: gesamt / n }); } };
  /** Mehrere Flächen als EINE Masse: erst alle Konturen, dann alle Flächen, dann die Schattenkanten. */
  const masse = (m, polys, hex, o = {}) => {
    const kw = o.kontur ?? m.kontur;
    if (kw > 0) for (const p of polys) m.flach(versatz(p, kw), INK);
    for (const p of polys) m.flach(p, hex);
    if (o.schatten) for (const p of polys) m.kante(p, o.schatten, o.schattenFarbe ?? dunkler(hex, 0.4), { gleich: true });
  };
  /** Balken mit Kontur, Mondkante oben und (mit glut) glimmender Bruchstelle am Ende b. */
  const balken = (s, m, a, e, w, o = {}) => {
    const kw = o.kontur ?? m.kontur, f = o.f ?? F.holz, dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o1 = ny > 0 ? 1 : -1;
    m.linie([[a[0] - dx / l * kw, a[1] - dy / l * kw], [e[0] + dx / l * kw, e[1] + dy / l * kw]], w + 2 * kw, INK);
    m.linie([a, e], w, f.h);
    m.linie([[a[0] - nx * o1 * w * 0.3, a[1] - ny * o1 * w * 0.3], [e[0] - nx * o1 * w * 0.3, e[1] - ny * o1 * w * 0.3]], w * 0.3, f.s);
    m.linie([[a[0] + nx * o1 * w * 0.36, a[1] + ny * o1 * w * 0.36], [e[0] + nx * o1 * w * 0.36, e[1] + ny * o1 * w * 0.36]], Math.max(2, w * 0.16), f.r);
    if (o.glut && G > 0.02) glimm(s, [[e[0] - dx * 0.26, e[1] - dy * 0.26], [e[0] - dx * 0.04, e[1] - dy * 0.04]], w * 0.42, o.seed ?? a[0]);
  };
  /** Glimmende Linie: dunkelrote Glut liegt fest, der helle Kern flackert (zwei Gruppen, verschieden schnell). */
  const glutFest = {}, glutKern = [];
  const glimm = (s, pl, w, seed = 1) => {
    const key = s.ebene;
    if (!glutFest[key]) { glutFest[key] = s.maler({ kontur: 0, ohneTon: true }); for (let i = 0; i < 3; i++) glutKern.push({ m: s.maler({ kontur: 0, ohneTon: true }), key, i }); }
    glutFest[key].linie(pl, w * (0.7 + 0.3 * G), GLUT, { alpha: 0.5 + 0.5 * G });
    const k = glutKern.filter((q) => q.key === key)[Math.abs(Math.round(seed)) % 3].m;
    k.linie(pl, w * 0.5 * (0.6 + 0.4 * G), GLUT_H, { alpha: 0.4 + 0.6 * G });
    k.linie(pl.map(([x, y], i) => [x + (i % 2) * 2, y + 1]), Math.max(1.4, w * 0.2), GLUT_K, { alpha: 0.3 + 0.6 * G });
  };

  // ================================================================ 0 Nachthimmel, matter Mond
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 400, X1 + 400, HY, 2500, SKY);
  m0.flach(R(X0 - 400, 2490, X1 + 400, 4700), SKY[6]);
  weich(m0, 540, HY + 10, 2300, 360, 0x5a56a0, 0.34, 22);                                  // heller Dunst über dem Horizont (trennt die Schattenrisse vom Himmel)
  const MX = 800, MY = 1700, MR = 96, MF = mische(MOND, SKY[2], 0.26);
  weich(m0, MX, MY, 340, 340, 0x8088c4, 0.2, 26);                                           // Hof (matt)
  m0.flach(ellipse(MX, MY, MR + 3.5, MR + 3.5, 0, 48), 0x0d0b10);
  m0.flach(ellipse(MX, MY, MR, MR, 0, 48), MF);
  const aw = Math.atan2(-0.482, 0.876), sichel = [];
  for (let i = 0; i <= 20; i++) { const a = aw - 1.4 + 2.8 * i / 20; sichel.push([MX + Math.cos(a) * MR, MY + Math.sin(a) * MR]); }
  for (let i = 20; i >= 0; i--) { const a = aw - 1.4 + 2.8 * i / 20; sichel.push([MX - 0.876 * 30 + Math.cos(a) * MR, MY + 0.482 * 30 + Math.sin(a) * MR]); }
  m0.flach(sichel, mische(MF, SKY[2], 0.42)); m0.flach(sichel, mische(MF, SKY[2], 0.7), { art: 2 });
  for (const [dx, dy, r] of [[-30, 26, 22], [22, 40, 12], [-8, -34, 16], [36, -6, 10], [-48, -14, 9]]) m0.flach(ellipse(MX + dx, MY + dy, r, r * 0.86, 0.3, 18), mische(MF, SKY[2], 0.22));

  // ================================================================ 3 Sterne, Rauchschleier ziehen (einer vor dem Mond)
  const s3 = ort.schicht(3, 0.12), m3 = s3.maler({ kontur: 0, ohneTon: true });
  sterne(m3, X0 - 200, 1280, X1 + 200, 3400, 120, { seed: 9, farbe: 0xc8d0f0 });
  const laufS = ort.breite + 1500;
  for (const w of [{ x: 420, y: 1690, b: 900, h: 70, v: 15, seed: 3 }, { x: 1500, y: 1930, b: 760, h: 60, v: 11, seed: 6 }, { x: -700, y: 2200, b: 1000, h: 84, v: 9, seed: 8 },
    { x: 2300, y: 1420, b: 700, h: 54, v: 18, seed: 12 }, { x: -200, y: 1330, b: 620, h: 46, v: 13, seed: 15 }, { x: 900, y: 2520, b: 1100, h: 90, v: 7, seed: 19 }]) {
    const m = s3.maler({ kontur: 2.4, ohneTon: true }), r = zufall(w.seed), N = 28, top = [], bot = [], hi = [];
    for (let i = 0; i <= N; i++) { const u = i / N, env = Math.sin(Math.PI * u) ** 0.55, y = w.h * env * (0.5 + 0.28 * Math.sin(u * 11 + w.seed) + 0.22 * r()); top.push([(u - 0.5) * w.b, y]); if (i > 2 && i < N - 2) hi.push([(u - 0.5) * w.b, y - 7 - w.h * 0.08]); }
    for (let i = N; i >= 0; i--) { const u = i / N, env = Math.sin(Math.PI * u) ** 0.55; bot.push([(u - 0.5) * w.b, -w.h * 0.42 * env * (0.6 + 0.4 * Math.sin(u * 7 + w.seed * 2))]); }
    m.teil([...top, ...bot], 0x3c3b68, { glatt: 1 });
    m.linie(hi, [2, 5], 0x62659a, { alpha: 0.9 });                                         // Mondlicht auf dem Rücken
    m.linie(bot.slice(4, -4).map(([x, y]) => [x, y + 6 + w.h * 0.06]), [5, 2], 0x24244a, { alpha: 0.9 });
    m.mesh.position.y = w.y;
    ort.jeBild((t) => { m.mesh.position.x = ort.x0 - 750 + mod(w.x - ort.x0 + 750 + w.v * t, laufS); m.mesh.scale.y = 1 + 0.06 * Math.sin(t * 0.5 + w.seed); });
  }

  // ================================================================ 6 Meer, Felsnadeln und Tafelberge (Schattenriss)
  const s6 = ort.schicht(6, 0.2), m6 = s6.maler({ kontur: 3, dunst: [DU, 0.3] });
  const MEER = 0x3e4888, FE = F.fels.h, FR = mische(F.fels.r, 0x8088c4, 0.3);
  m6.rechteck(X0 - 600, 100, X1 - X0 + 1200, HY - 100, MEER, { kontur: 0 });
  m6.linie([[X0 - 600, HY], [X1 + 600, HY]], 3, mische(MEER, 0xa8b0e0, 0.45));
  for (let i = 0; i < 46; i++) { const x = X0 - 400 + rz() * (X1 - X0 + 800), y = 820 + rz() * 165, w = 30 + rz() * 80; m6.linie([[x, y], [x + w, y]], 2.4, i % 3 ? dunkler(MEER, 0.25) : heller(MEER, 0.18)); }
  const glanz = [0, 1].map(() => s6.maler({ kontur: 0, ohneTon: true }));                   // Mondglanz auf dem Wasser flimmert
  for (let i = 0; i < 22; i++) { const y = 850 + rz() * 140, br = 24 + (990 - y) * 0.9, x = MX + (rz() - 0.5) * br * 2.2, w = 16 + rz() * 44; glanz[i % 2].linie([[x - w / 2, y], [x + w / 2, y]], 3, 0xb4bce4, { alpha: 0.7 }); }
  ort.jeBild((t) => glanz.forEach((m, i) => { m.mesh.position.x = Math.sin(t * 1.3 + i * 2.4) * 7; m.mesh.visible = Math.sin(t * (2.3 + i * 1.1) + i * 2) > -0.45; }));
  const nadel = (x, w, h, kr, seed) => {
    const r = zufall(seed), L = [], Rr = [], N = 9, y0 = HY - 30;
    for (let i = 0; i <= N; i++) { const u = i / N, ww = w * 0.5 * (1 - u) ** 0.75 + 7, cx = x + kr * u * u + (i && i < N ? (r() - 0.5) * w * 0.1 : 0); L.push([cx - ww, y0 + h * u]); Rr.push([cx + ww, y0 + h * u]); }
    m6.teil([...L, ...Rr.reverse()], FE, { schatten: w * 0.14, schraffur: false, schattenFarbe: F.fels.s });
    m6.linie(L.slice(2).map(([px, py]) => [px + 5, py]), 3, FR);
    for (const u of [0.22, 0.45, 0.66]) m6.linie([[x + kr * u * u - w * 0.3 * (1 - u), y0 + h * u], [x + kr * u * u + w * 0.2 * (1 - u), y0 + h * u + 5]], 2.2, F.fels.l);
  };
  const tafel = (x, w, h, seed) => {
    const r = zufall(seed), y0 = HY - 30, t = w * 0.34;
    const top = [[x - t, y0 + h], [x - t * 0.35, y0 + h + 4 + 8 * r()], [x + t * 0.2, y0 + h - 12 * r()], [x + t, y0 + h - 4]];
    m6.teil([[x - w / 2, y0], [x - w / 2 + w * 0.08, y0 + h * 0.5], [x - t - 16, y0 + h * 0.84], ...top, [x + t + 20, y0 + h * 0.78], [x + w / 2 - w * 0.07, y0 + h * 0.42], [x + w / 2, y0]], FE, { schatten: w * 0.07, schraffur: false, schattenFarbe: F.fels.s });
    m6.linie(top.map(([px, py]) => [px, py - 5]), 3, FR); m6.linie([[x - t - 12, y0 + h * 0.84], [x - t + 2, y0 + h - 4]], 3, FR);
    for (const u of [0.3, 0.56, 0.78]) m6.linie([[x - w * 0.34 * (1 - u * 0.3), y0 + h * u], [x + w * 0.26, y0 + h * u + 6]], 2.2, F.fels.l);
  };
  tafel(-1500, 700, 360, 2); tafel(-930, 540, 440, 4); nadel(-560, 150, 640, 70, 5); nadel(-360, 110, 420, 40, 7); nadel(-180, 80, 250, -20, 9);
  tafel(140, 320, 110, 11); tafel(560, 260, 80, 13); nadel(1010, 70, 190, 20, 14);
  nadel(1290, 130, 540, -60, 15); tafel(1660, 600, 390, 17); nadel(2060, 170, 720, -80, 19); nadel(2240, 110, 470, -30, 21); tafel(2620, 640, 420, 23);

  // ================================================================ Bausteine für Ruinen
  /** Mauerfugen: kurze Striche, nur stellenweise. */
  const fugen = (m, x0, y0, x1, y1, f, seed, dichte = 0.4) => {
    const r = zufall(seed);
    for (let y = y0 + 30; y < y1 - 10; y += 36) { let x = x0 + 8 + r() * 60; while (x < x1 - 60) { const w = 44 + r() * 90; if (r() < dichte) { m.linie([[x, y], [Math.min(x1 - 8, x + w), y]], 2.2, f); if (r() < 0.6 && y - 32 > y0) m.linie([[x + w * 0.5, y], [x + w * 0.5, y - 32]], 2.2, f); } x += w + 24 + r() * 90; } }
  };
  /**
   * Ruinenwand: Sockel, Pfeiler mit echten Fensterlöchern dazwischen, darüber ein Band mit abgebrochener Oberkante.
   * pfeiler: [[xa, xb, hoch?], …] (Welt-x; hoch = eigene Höhe, wenn der Pfeiler abgebrochen ist) · oben: Linie der Bruchkante von links nach rechts (null = kein Band)
   */
  /** Niedrigste Höhe der Bruchkante über dem Stück xa … xb (−1e9, wenn die Kante dort fehlt). */
  const bandH = (oben, xa, xb) => {
    if (xa < oben[0][0] - 1 || xb > oben[oben.length - 1][0] + 1) return -1e9;
    let h = 1e9;
    for (let i = 0; i <= 8; i++) { const x = xa + (xb - xa) * i / 8; for (let k = 0; k < oben.length - 1; k++) { const [x0, y0] = oben[k], [x1, y1] = oben[k + 1]; if (x >= x0 - 0.01 && x <= x1 + 0.01) { h = Math.min(h, x1 - x0 < 0.01 ? Math.min(y0, y1) : y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } } }
    return h;
  };
  const wand = (m, y, ySockel, yFenster, pfeiler, oben, f, o = {}) => {
    const xa = pfeiler[0][0], xb = pfeiler[pfeiler.length - 1][1], polys = [R(xa, y, xb, ySockel)];
    for (const [pa, pb, hoch] of pfeiler) polys.push(hoch ? [[pa, ySockel - 2], [pb, ySockel - 2], [pb, hoch - 14], [pa + (pb - pa) * 0.55, hoch + 10], [pa + (pb - pa) * 0.3, hoch - 20], [pa, hoch]] : R(pa, ySockel - 2, pb, yFenster + 2));
    if (oben) polys.push([[oben[0][0], yFenster], [oben[oben.length - 1][0], yFenster], ...oben.slice().reverse()]);
    masse(m, polys, f.h, { schatten: o.schatten ?? 12, schattenFarbe: f.s });
    fugen(m, xa + 10, y + 20, xb - 10, ySockel - 6, f.l, o.seed ?? xa, o.dichte ?? 0.4);
    for (let i = 0; i < pfeiler.length - 1; i++) {                                          // Fensterbank, Ruß über dem Fenster, Mondkante an der Laibung
      const fa = pfeiler[i][1], fb = pfeiler[i + 1][0];
      m.rechteck(fa - 8, ySockel - 12, fb - fa + 16, 14, f.r, { kontur: m.kontur * 0.7 });
      m.linie([[fb + 4, ySockel + 6], [fb + 4, Math.min(yFenster, pfeiler[i + 1][2] ?? yFenster) - 8]], 3, f.r);
      const ru = oben ? Math.min(96, bandH(oben, fa, fb) - yFenster - 14) : 0;                                                                // Ruß nur, wo Mauer über dem Fenster steht
      if (ru > 34) m.flach([[fa + 6, yFenster + 4], [fb - 6, yFenster + 4], [fb - 22, yFenster + ru * 0.62], [fa + (fb - fa) * 0.5, yFenster + ru], [fa + 18, yFenster + ru * 0.56]], f.s, { alpha: 0.55 });
    }
    if (oben) m.linie(oben.map(([px, py]) => [px + 2, py - 5]), 3.2, f.r);
    m.linie([[xa + 5, y + 10], [xa + 5, (oben ? oben[0][1] : yFenster) - 8]], 3.2, f.r);
  };
  /** Dachgerippe: First, Sparren links und rechts, einige abgebrochen. */
  const gerippe = (s, m, xa, xb, y, h, seed, o = {}) => {
    const r = zufall(seed), xm = (xa + xb) / 2 + (o.schief ?? 0), n = o.n ?? 5, w = o.w ?? 12;
    for (let i = 0; i <= n; i++) {
      const u = i / n, k = r() < 0.34 ? 0.35 + 0.4 * r() : 1;
      for (const sx of [-1, 1]) { const fx = sx < 0 ? xa + (xm - xa) * u * 0.92 : xb - (xb - xm) * u * 0.92, kk = sx < 0 ? k : (r() < 0.4 ? 0.3 + 0.5 * r() : 1); balken(s, m, [fx, y], [fx + (xm - fx) * kk * 0.2 + (sx < 0 ? 1 : -1) * 4, y + h * (1 - u * 0.25) * kk], w * 0.8, { glut: o.glut && kk < 1 && i % 2 === 0, seed: seed + i }); }
    }
    balken(s, m, [xa - 16, y], [xb + 16, y + 6], w * 1.2, {});
    balken(s, m, [xa + (xm - xa) * 0.3, y + h * 0.93], [xm + (xb - xm) * (0.3 + 0.5 * r()), y + h * 0.99], w, { glut: o.glut, seed });
  };
  /** Rauchsäule: Ballen steigen, wachsen und ziehen nach rechts. Kühl, etwas heller als der Himmel. */
  const BALL = [[0, 0, 26, 20], [20, 9, 18, 15], [-19, 8, 17, 14], [3, 18, 18, 14], [-6, -8, 20, 12]];
  const saeule = (s, x, y, o = {}) => {
    const n = o.n ?? 13, H = o.hoehe ?? 1500, dauer = o.dauer ?? 13, f = o.farbe ?? 0x585678, gr0 = o.groesse ?? 2.4;
    for (let i = 0; i < n; i++) {
      const m = s.maler({ kontur: 0, ohneTon: true });
      for (const [kx, ky, rx, ry] of BALL) m.flach(ellipse(kx, ky, rx + 2.4 / gr0, ry + 2.4 / gr0, 0, 18), 0x0d0b10);
      for (const [kx, ky, rx, ry] of BALL) m.flach(ellipse(kx, ky, rx, ry, 0, 18), f);
      m.flach(ellipse(-6, 11, 16, 8, 0, 14), mische(f, 0x9aa0d4, 0.3)); m.flach(ellipse(-16, 9, 8, 5, 0, 10), mische(f, 0x9aa0d4, 0.3));     // Mondlicht links oben
      m.flach(ellipse(6, -8, 19, 6, 0, 14), mische(f, 0x14122a, 0.4)); m.flach(ellipse(19, 2, 8, 6, 0, 10), mische(f, 0x14122a, 0.3));       // Schatten unten rechts
      ort.jeBild((t) => {
        const u = mod(t / dauer + i / n, 1), gr = gr0 * Math.min(1, u * 9) * Math.min(1, (1 - u) * 5) ** 0.8 * (0.62 + u * 1.0);
        m.mesh.position.set(x + (o.drift ?? 260) * u * u + Math.sin(u * 9 + i) * 14 + (i % 2 ? 16 : -16) * gr0 * 0.4, y + H * u ** 0.92, 0); m.mesh.scale.set(gr, gr, 1); m.mesh.rotation.z = Math.sin(u * 3 + i) * 0.5;
      });
    }
  };

  // ================================================================ 10 ferne Stadtreste: Turmstumpf, Dachgerippe, falsche Fronten
  const s10 = ort.schicht(10, 0.3), m10 = s10.maler({ kontur: 3, dunst: [DU, 0.3] });
  const f10 = (x) => 902 + 14 * Math.sin(x * 0.006 + 1) + 8 * Math.sin(x * 0.019), FM = F.mauer;
  wand(m10, 840, 1010, 1110, [[-900, -850], [-790, -740], [-680, -640, 1060]], [[-900, 1180], [-860, 1196], [-800, 1150], [-760, 1168], [-740, 1120]], FM, { seed: 3, schatten: 8 });
  gerippe(s10, m10, -560, -280, 1000, 190, 5, { n: 4, w: 9 }); m10.rechteck(-570, 840, 300, 164, FM.h, { schatten: 8, schraffur: false, schattenFarbe: FM.s });
  m10.teil([[90, 840], [250, 840], [250, 960], [214, 990], [190, 950], [150, 1010], [120, 966], [90, 980]], FM.h, { schatten: 7, schraffur: false, schattenFarbe: FM.s });
  m10.teil([[700, 840], [840, 840], [840, 946], [800, 930], [770, 972], [730, 940], [700, 960]], FM.h, { schatten: 7, schraffur: false, schattenFarbe: FM.s });
  wand(m10, 840, 1030, 1130, [[1180, 1230], [1290, 1340], [1400, 1450]], [[1180, 1230], [1230, 1250], [1300, 1250], [1340, 1300], [1380, 1280], [1400, 1226], [1450, 1180]], FM, { seed: 7, schatten: 8 });
  gerippe(s10, m10, 1540, 1760, 1010, 170, 9, { n: 4, w: 9, schief: 30 }); m10.rechteck(1530, 840, 240, 174, FM.h, { schatten: 8, schraffur: false, schattenFarbe: FM.s });
  // Turmstumpf (Anker turm)
  m10.teil([[1790, 840], [2010, 840], [2000, 1250], [1960, 1300], [1930, 1262], [1890, 1330], [1850, 1284], [1820, 1304], [1800, 1240]], FM.h, { kontur: 3.5, schatten: 16, schraffur: false, schattenFarbe: FM.s });
  fugen(m10, 1800, 860, 2000, 1230, FM.l, 11, 0.5);
  m10.teil([[1866, 1040], [1934, 1040], [1934, 1130], [1900, 1164], [1866, 1130]], FM.l, { kontur: 2.6 }); m10.rechteck(1858, 1030, 84, 12, FM.r, { kontur: 2 });
  m10.linie([[1802, 860], [1806, 1236]], 3.2, FM.r); m10.linie([[1820, 1298], [1850, 1278], [1890, 1324], [1930, 1256]], 3.2, FM.r);
  wand(m10, 840, 1000, 1090, [[2180, 2230], [2300, 2350], [2420, 2480]], [[2180, 1150], [2260, 1170], [2330, 1130], [2400, 1160], [2480, 1110]], FM, { seed: 13, schatten: 8 });
  wand(m10, 840, 990, 1080, [[-1500, -1440], [-1370, -1320], [-1250, -1190]], [[-1500, 1120], [-1400, 1150], [-1330, 1110], [-1250, 1140], [-1190, 1100]], FM, { seed: 17, schatten: 8 });
  { const top = []; for (let x = X0 - 500; x <= X1 + 500; x += 50) top.push([x, f10(x)]);
    m10.teil([[X0 - 500, 250], ...top, [X1 + 500, 250]], mische(F.boden.h, F.fels.h, 0.45), { kontur: 3 });
    m10.linie(top.map(([x, y]) => [x, y - 5]), 3, mische(F.boden.r, DU, 0.3));
    for (let i = 0; i < 40; i++) { const x = X0 - 300 + rz() * (X1 - X0 + 600), y = 740 + rz() * 140, w = 30 + rz() * 70; m10.linie([[x, y], [x + w, y + (rz() - 0.5) * 8]], 2.6, i % 2 ? F.boden.s : F.boden.r); } }
  if (G > 0.02) { const mg = s10.maler({ kontur: 0, ohneTon: true }); for (let i = 0; i < 16; i++) { const x = X0 - 200 + rz() * (X1 - X0 + 400), y = 760 + rz() * 120; mg.flach(ellipse(x, y, 7 + rz() * 8, 2.6, 0, 8), GLUT, { alpha: 0.75 * G }); } }

  // ================================================================ 12 Rauchsäulen (hinter den mittleren Ruinen)
  const s12 = ort.schicht(12, 0.4);
  saeule(s12, 1130, 1200, { n: 13, hoehe: 1500, drift: 300, groesse: 2.1, dauer: 14 });                // hinter der Giebelwand: steigt rechts vom Mond auf
  saeule(s12, -150, 800, { n: 13, hoehe: 1500, drift: 240, groesse: 1.9, dauer: 12, farbe: 0x504e70 });
  saeule(s12, 1700, 900, { n: 14, hoehe: 1600, drift: 320, groesse: 2.3, dauer: 15 });
  saeule(s12, -1250, 860, { n: 13, hoehe: 1500, drift: 260, groesse: 2.0, dauer: 13, farbe: 0x504e70 });
  saeule(s12, 2560, 860, { n: 13, hoehe: 1500, drift: 220, groesse: 2.0, dauer: 12.5 });

  // ================================================================ 14 mittlere Ruinen: Giebel ohne Dach (hinter Blackbeard), Haus und Schornstein links, Fronten rechts
  const s14 = ort.schicht(14, 0.5), m14 = s14.maler({ kontur: 3.5, dunst: [DU, 0.14] });
  const f14 = (x) => 704 + 16 * Math.sin(x * 0.007 + 2) + 9 * Math.sin(x * 0.023) + 26 * Math.exp(-(((x - 240) / 260) ** 2));
  // Haus links mit Dachgerippe
  gerippe(s14, m14, -830, -410, 1166, 250, 21, { n: 5, w: 13, glut: true });
  wand(m14, 640, 1000, 1160, [[-840, -770], [-670, -590], [-490, -400]], [[-840, 1200], [-700, 1200], [-660, 1176], [-560, 1196], [-520, 1168], [-400, 1168]], FM, { seed: 23 });
  // Schornstein mit niedrigem Mauerrest
  m14.teil([[-250, 640], [-166, 640], [-170, 1196], [-246, 1204]], FM.h, { schatten: 12, schraffur: false, schattenFarbe: FM.s });
  m14.teil([[-262, 1196], [-156, 1188], [-160, 1240], [-196, 1262], [-220, 1232], [-258, 1250]], FM.h, { schatten: 8, schraffur: false, schattenFarbe: FM.s });
  fugen(m14, -246, 660, -170, 1190, FM.l, 27, 0.55); m14.linie([[-245, 660], [-241, 1196]], 3.2, FM.r); m14.linie([[-258, 1244], [-220, 1226], [-196, 1256], [-160, 1234]], 3.2, FM.r);
  m14.teil([[-166, 640], [70, 640], [70, 770], [20, 800], [-20, 780], [-70, 850], [-110, 826], [-166, 900]], FM.h, { schatten: 10, schraffur: false, schattenFarbe: FM.s });
  m14.linie([[-164, 894], [-110, 820], [-70, 844], [-20, 774], [20, 794], [70, 764]], 3.2, FM.r); fugen(m14, -160, 660, 60, 770, FM.l, 29, 0.5);
  // große Giebelwand ohne Dach (Anker giebel): ruhige, helle Fläche hinter Blackbeard, Fenster erst über Kopfhöhe
  const GA = 540, GB = 1250;
  wand(m14, 640, 1270, 1420, [[GA, 650], [770, 880], [1000, 1105], [1200, GB, 1340]],
    [[GA, 1490], [1000, 1740], [1026, 1704], [1044, 1640], [1070, 1662], [1084, 1560], [1105, 1500]], FM, { seed: 31, schatten: 14, dichte: 0.26 });
  m14.teil(ellipse(860, 1560, 46, 46, 0, 26), FM.l, { kontur: 3 }); m14.linie(ellipse(860, 1560, 54, 54, 0, 26).slice(4, 17), 5, FM.r);        // Rundfenster im Giebel (dunkle Höhle)
  m14.linie([[GA + 6, 1486], [996, 1732]], 5, FM.g, { alpha: 0.5 });                                                                            // Mondlicht am Giebelrand
  for (const [x0, y0, x1, y1] of [[610, 1040, 700, 1130], [1060, 880, 1150, 800], [900, 1120, 960, 1180]]) m14.linie([[x0, y0], [(x0 + x1) / 2 + 12, (y0 + y1) / 2 - 8], [x1, y1]], 2.6, FM.l);   // Risse
  m14.flach([[640, 760], [800, 752], [830, 880], [700, 900], [630, 850]], FM.r, { alpha: 0.22 }); m14.flach([[980, 960], [1130, 950], [1160, 1080], [1010, 1100]], FM.r, { alpha: 0.18 });        // helle Putzflecken
  // Fronten rechts
  wand(m14, 640, 1040, 1190, [[1440, 1510], [1600, 1690], [1780, 1850]], [[1440, 1300], [1560, 1300], [1560, 1340], [1700, 1340], [1730, 1290], [1770, 1310], [1800, 1250], [1850, 1228]], FM, { seed: 37 });
  gerippe(s14, m14, 1960, 2330, 1050, 230, 39, { n: 5, w: 13, schief: -40, glut: true });
  wand(m14, 640, 880, 1040, [[1950, 2020], [2110, 2190], [2280, 2350]], null, FM, { seed: 41 }); m14.rechteck(1936, 1036, 428, 18, FM.r, { kontur: 2.6 });
  wand(m14, 640, 960, 1100, [[-1500, -1420], [-1330, -1250], [-1150, -1080]], [[-1500, 1240], [-1380, 1210], [-1300, 1250], [-1200, 1180], [-1080, 1150]], FM, { seed: 43 });
  { const top = []; for (let x = X0 - 400; x <= X1 + 400; x += 44) top.push([x, f14(x)]);
    m14.teil([[X0 - 400, 250], ...top, [X1 + 400, 250]], mische(F.boden.h, F.mauer.s, 0.4), { kontur: 3.5 });
    m14.linie(top.map(([x, y]) => [x, y - 6]), 3.2, mische(F.boden.r, DU, 0.2));
    for (let i = 0; i < 60; i++) { const x = X0 - 300 + rz() * (X1 - X0 + 600), y = 580 + rz() * 100, w = 26 + rz() * 70; m14.linie([[x, y], [x + w, y + (rz() - 0.5) * 10]], 3, i % 2 ? F.boden.s : F.boden.r); }
    for (const [x, w, h] of [[-560, 150, 70], [-330, 110, 50], [150, 120, 44], [420, 90, 36], [1330, 140, 60], [1900, 120, 54], [2400, 160, 70]]) stein(m14, x, f14(x) - 14, w, h, FM.h, { kontur: 3, seed: x }); }

  // ================================================================ 18 Dunst zieht zwischen den Ruinen (hebt die Figuren vom Hintergrund ab)
  const s18 = ort.schicht(18, 0.65);
  nebel(ort, s18, 690, 300, 0x7a7cb8, 0.2, 9, 4, { n: 7, P: 1600, ohneTon: true });
  nebel(ort, s18, 930, 220, 0x6c6eac, 0.12, 14, 8, { n: 5, P: 1900, ohneTon: true });

  // ================================================================ 22 nahe Mauerreste (links hoch, Mitte niedrig), umgestürzter Wasserturm rechts
  const s22 = ort.schicht(22, 0.8), m22 = s22.maler({ kontur: 4 });
  const f22 = (x) => 552 + 8 * Math.sin(x * 0.011 + 1) + 5 * Math.sin(x * 0.037), FN = mk(mische(FM.h, 0x1a1626, 0.14), FM.s, FM.r, FM.l, FM.g);
  // linke Mauer mit Fensterloch, nach rechts abgetreppt
  wand(m22, 480, 800, 1010, [[-900, -770], [-600, -470], [-330, -290, 880]], [[-900, 1170], [-800, 1196], [-760, 1150], [-690, 1168], [-650, 1100], [-560, 1120], [-520, 1066], [-470, 1050]], FN, { seed: 51, schatten: 16 });
  m22.teil([[-292, 480], [-130, 480], [-130, 610], [-160, 650], [-200, 630], [-236, 700], [-292, 730]], FN.h, { schatten: 12, schraffur: false, schattenFarbe: FN.s }); m22.linie([[-290, 724], [-236, 694], [-200, 624], [-160, 644], [-130, 604]], 3.4, FN.r);
  // Wasserturm: Fass liegt auf der Seite, die Beine ragen schräg hoch
  const WX = 1560, WYt = 690, wt = (pts) => schiebe(drehe(pts, -0.2), WX, WYt), HZ = mk(0x4a4050, 0x2c2636, 0x6e6884, 0x1a1622, 0x8c86a0);
  for (const [a, e] of [[[150, 60], [470, 250]], [[150, -70], [500, 30]], [[180, 100], [440, -20]], [[330, 180], [330, -10]]]) { const [p, q] = wt([a, e]); balken(s22, m22, p, q, 20, { f: HZ, kontur: 3.5 }); }
  m22.teil(wt([[-190, -120], [150, -128], [170, -60], [172, 60], [150, 128], [-190, 120], [-204, 60], [-204, -60]]), HZ.h, { glatt: 1, schatten: 18, schraffur: false, schattenFarbe: HZ.s });
  for (let i = -3; i <= 3; i++) m22.linie(wt([[-196, i * 34], [164, i * 35]]), 2.6, HZ.l);
  for (const x of [-120, 0, 110]) m22.teil(wt([[x - 11, -128], [x + 11, -128], [x + 11, 128], [x - 11, 128]]), F.eisen.h, { kontur: 3 });
  for (const x of [-120, 0, 110]) m22.linie(wt([[x - 7, 100], [x - 7, 124]]), 3, F.eisen.g);
  m22.teil(wt(ellipse(-196, 0, 36, 118, 0, 26)), HZ.l, { kontur: 3.5 }); m22.linie(wt([[-222, 60], [-228, 0], [-222, -60]]), 4, HZ.r);                      // offenes Ende (innen dunkel)
  m22.linie(wt([[-180, 122], [140, 130]]), 4, HZ.r);
  { const top = []; for (let x = X0 - 300; x <= X1 + 300; x += 40) top.push([x, f22(x)]);
    m22.teil([[X0 - 300, 250], ...top, [X1 + 300, 250]], mische(F.boden.h, F.boden.s, 0.45), { kontur: 4 });
    m22.linie(top.map(([x, y]) => [x, y - 6]), 3.4, F.boden.r, { alpha: 0.8 }); }
  // niedrige Reste in der Mitte (ruhig, höchstens y 650)
  m22.teil([[60, 520], [270, 520], [270, 600], [236, 622], [200, 596], [150, 640], [110, 610], [60, 630]], FN.h, { schatten: 9, schraffur: false, schattenFarbe: FN.s }); m22.linie([[62, 624], [110, 604], [150, 634], [200, 590], [236, 616], [270, 594]], 3.2, FN.r);
  for (const [x, w, h] of [[430, 130, 54], [560, 90, 40], [690, 150, 60], [-60, 120, 60], [1300, 150, 70], [1960, 170, 80], [-1010, 200, 90]]) stein(m22, x, f22(x) - 16, w, h, FN.h, { kontur: 3.4, seed: x });
  // Steinchen rieseln von der Bruchkante der linken Mauer
  const riesel = (s, x, yO, yU, n, phase, per, f) => {
    for (let i = 0; i < n; i++) {
      const m = s.maler({ kontur: 1.8 }), g = 4 + (i % 3) * 2.2; m.teil([[-g, -g * 0.6], [g * 0.7, -g * 0.8], [g, g * 0.5], [-g * 0.5, g * 0.8]], i % 2 ? f.h : f.r, {});
      ort.jeBild((t) => { const u = mod(t - phase - i * 0.13, per), d = 0.95, an = u < d; m.mesh.visible = an; if (!an) return; const q = u / d; m.mesh.position.set(x + i * 9 + (i % 2 ? 34 : -14) * q, yO - (yO - yU) * q * q, 0); m.mesh.rotation.z = t * 7 + i; });
    }
  };
  riesel(s22, -520, 1060, 560, 6, 0.4, 3.4, FN);

  // ================================================================ 26 Boden: aufgerissenes Pflaster, Risse mit Glut, flacher Krater, helle Fläche für den Hut
  const s26 = ort.schicht(26, 1), mb = s26.maler({ kontur: 3.5 }), BF = F.boden, rb = zufall(61);
  mb.rechteck(X0, -2600, X1 - X0, WY + 2600, BF.h, { kontur: 0 });
  mb.flach(R(X0, WY - 56, X1, WY), BF.s, { art: 2 }); mb.flach(R(X0, WY - 22, X1, WY), BF.s, { alpha: 0.7 });
  mb.linie([[X0, WY], [X1, WY]], 5, INK); mb.linie([[X0, WY - 5], [X1, WY - 5]], 3, BF.r, { alpha: 0.85 });
  // Pflaster: Reihen werden nach vorn größer, Fugen laufen auf einen Fluchtpunkt zu, viele Steine fehlen
  const VP = [540, 1150], reihe = (k) => WY - 24 - 30 * k - 5.5 * k * k;
  for (let k = 0; k < 14; k++) {
    const ya = reihe(k), yb = reihe(k + 1), sp = 96 + 24 * k;
    for (let x = X0 - 400 + (k % 2) * sp * 0.5; x < X1 + 400; x += sp) {
      const z = rb(); if (z < 0.42) continue;
      const xa = VP[0] + (x - VP[0]) * (VP[1] - ya) / (VP[1] - WY), xb = VP[0] + (x - VP[0]) * (VP[1] - yb) / (VP[1] - WY), w = sp * (VP[1] - ya) / (VP[1] - WY);
      mb.linie([[xa, ya], [xa + w * (0.5 + 0.5 * rb()), ya]], 2.4 + k * 0.16, BF.l, { alpha: 0.55 });
      if (z > 0.6) mb.linie([[xa, ya], [xb, yb]], 2.4 + k * 0.16, BF.l, { alpha: 0.55 });
      if (z > 0.9) mb.flach([[xa + 6, ya - 4], [xa + w - 8, ya - 4], [xb + w * 1.05 - 8, yb + 5], [xb + 6, yb + 5]], BF.r, { alpha: 0.16 });      // einzelner heller Stein
    }
  }
  for (let i = 0; i < 90; i++) { const x = X0 + rb() * (X1 - X0), y = WY - 40 - rb() * 900, sc = 0.5 + (WY - y) / 900; mb.linie([[x, y], [x + (20 + rb() * 50) * sc, y + (rb() - 0.5) * 6]], 2.6 * sc, i % 3 ? BF.r : BF.s, { alpha: 0.7 }); }
  for (let i = 0; i < 16; i++) { const x = X0 + rb() * (X1 - X0), y = -260 + rb() * 720, w = 100 + rb() * 170; mb.flach(ellipse(x, y, w, w * 0.18, 0, 22), BF.s, { alpha: 0.3 }); }       // Asche-Flecken
  mb.flach(ellipse(480, 394, 190, 36, 0, 30), BF.g, { alpha: 0.1 }); mb.flach(ellipse(480, 394, 140, 26, 0, 30), BF.g, { alpha: 0.12 });                                              // helle Fläche für den Hut
  mb.flach(ellipse(300, 392, 210, 34, 0, 30), BF.r, { alpha: 0.1 });
  // Krater (klein und flach)
  const KX = 640, KY = 352;
  mb.flach(ellipse(KX, KY, 96, 25, 0, 30), BF.r, { alpha: 0.5 }); mb.teil(ellipse(KX, KY - 1, 84, 20, 0, 30), BF.s, { kontur: 3 });
  mb.flach(ellipse(KX + 8, KY - 5, 62, 12, 0, 24), BF.l, { alpha: 0.75 }); mb.linie(ellipse(KX, KY - 1, 84, 20, 0, 30).slice(8, 22), 3, BF.g, { alpha: 0.7 });
  for (const [dx, dy, w] of [[-112, 10, 34], [60, 38, 26], [96, 22, 30], [116, -10, 24], [30, -34, 22]]) stein(mb, KX + dx, KY + dy, w, w * 0.5, BF.r, { kontur: 2.4, seed: dx });
  // Risse: dunkle Spalte, darin Glut
  const RISSE = [[[716, 350], [800, 338], [862, 350], [936, 330], [1010, 336]], [[612, 334], [592, 298], [640, 262], [622, 214], [668, 170]], [[-600, 468], [-500, 432], [-400, 442], [-316, 400], [-250, 352]],
    [[1300, 330], [1404, 300], [1474, 252], [1604, 236]], [[1700, 470], [1790, 442], [1900, 454], [1990, 420]], [[40, 250], [140, 222], [226, 238], [330, 190]], [[890, 232], [990, 204], [1086, 222], [1170, 186]],
    [[-960, 300], [-860, 262], [-760, 276], [-660, 230]], [[1980, 250], [2080, 210], [2200, 226]], [[-260, 120], [-150, 80], [-40, 96], [60, 40]], [[1380, 110], [1500, 70], [1610, 90]], [[470, 60], [580, 20], [700, 44], [790, -10]]];
  RISSE.forEach((pl, i) => {
    const sc = 0.8 + (WY - pl[0][1]) / 600;
    mb.linie(pl, [11 * sc, 5 * sc], INK); mb.linie(pl.map(([x, y]) => [x, y + 3 * sc]), [5 * sc, 2 * sc], BF.r, { alpha: 0.6 });
    for (let k = 1; k < pl.length - 1; k += 2) mb.linie([pl[k], [pl[k][0] + 34 * sc * (k % 4 ? 1 : -1), pl[k][1] - 26 * sc]], 4 * sc, INK);
    if (G > 0.02) glimm(s26, pl.slice(0, -1), 6 * sc, i);
  });
  // Glutnester am Boden (nur außerhalb der Standplätze)
  const NESTER = [[-420, 478], [-120, 492], [120, 486], [700, 500], [1320, 470], [1660, 492], [2010, 480], [-820, 470], [860, 286], [-180, 250], [1500, 180], [1210, 372]];
  if (G > 0.02) NESTER.forEach(([x, y], i) => {
    const sc = 0.8 + (WY - y) / 600; mb.flach(ellipse(x, y, 40 * sc, 11 * sc, 0, 16), 0x1a141a, { alpha: 0.7 });
    for (let k = 0; k < 4; k++) glimm(s26, [[x - 26 * sc + k * 15 * sc, y + (k % 2) * 4 * sc], [x - 18 * sc + k * 15 * sc, y + 2 * sc - (k % 2) * 3 * sc]], 5 * sc, i + k);
  });
  // schwacher Lichthof über den stärksten Glutstellen (pulsiert, zusammen höchstens 12 %)
  if (G > 0.02) [[820, 344, 230, 60], [-420, 440, 260, 70], [1420, 290, 260, 70], [180, 226, 220, 56], [1030, 208, 220, 56]].forEach(([x, y, rx, ry], i) => {
    const m = s26.maler({ kontur: 0, ohneTon: true }); weich(m, 0, 0, rx, ry, GLUT_H, 0.12 * G, 8); m.mesh.position.set(x, y, 0);
    ort.jeBild((t) => { const p = 1 + 0.07 * Math.sin(t * 6.1 + i * 2) + 0.04 * Math.sin(t * 15 + i); m.mesh.scale.set(p, p, 1); });
  });

  // ================================================================ 30 Schutthaufen, Trümmerblock (Blackbeards Sitz), Balken, Wagenrad
  const s30 = ort.schicht(30, 1), mh = s30.maler({ kontur: 4 }), BA = 720, BB = 1240, SX = 980;
  const hk = (x) => S + 22 + 250 * Math.exp(-(((x - 1400) / 230) ** 2)) + 70 * Math.exp(-(((x - 1140) / 120) ** 2)) + 44 * Math.exp(-(((x - 800) / 110) ** 2)) + 14 * Math.sign(Math.sin(x * 0.045)) + 10 * Math.sin(x * 0.11);
  mh.flach(ellipse(1180, 426, 600, 34, 0, 30), 0x100c14, { alpha: 0.3 });                                                             // Schatten am Boden
  { const top = []; for (let x = 670; x <= 1720; x += 30) top.push([x, Math.max(440, hk(x) * sm((x - 640) / 90) * sm((1740 - x) / 150) + 430 * (1 - sm((x - 640) / 90) * sm((1740 - x) / 150)))]);
    const SF = mk(mische(FM.h, F.boden.h, 0.5), FM.s, FM.r, FM.l, FM.g);
    mh.teil([[660, 424], ...top, [1740, 424]], SF.h, { schatten: 16, schraffur: false, schattenFarbe: SF.s });
    mh.linie(top.slice(1, -1).map(([x, y]) => [x, y - 6]), 3.4, SF.r);
    const rh = zufall(71);
    for (let i = 0; i < 44; i++) { const x = 700 + rh() * 980, yo = hk(x) - 30, y = 450 + rh() * Math.max(10, yo - 460); if (x > BA - 10 && x < BB + 10 && y < S + 70) continue; const w = 30 + rh() * 60; mh.linie([[x, y], [x + w, y + (rh() - 0.5) * 16]], 3, i % 3 ? SF.s : SF.r); }
    for (const [x, w, h] of [[1300, 130, 80], [1470, 170, 100], [1610, 120, 66], [1380, 110, 70], [1540, 90, 56], [1290, 80, 50]]) stein(mh, x, Math.min(hk(x) - 60, 430 + (hk(x) - 430) * 0.45), w, h, x % 20 ? FM.h : FM.r, { kontur: 3.4, seed: x });
  }
  // Balken im Haufen (verkohlt, glimmen am Bruch), Wagenrad
  balken(s30, mh, [1260, S + 70], [1560, S + 470], 30, { glut: true, seed: 1 }); balken(s30, mh, [1620, 470], [1420, S + 330], 24, { glut: true, seed: 2 });
  balken(s30, mh, [1180, S + 90], [1300, S + 250], 20, { seed: 3 }); balken(s30, mh, [690, 452], [800, S + 96], 18, { seed: 4 });
  const RX = 1372, RY = 560, RR = 108, sp = [];
  mh.kreis(RX, RY, RR, F.holz.h, { ry: RR * 0.96, n: 30 }); mh.kreis(RX, RY, RR - 20, mische(FM.h, F.boden.h, 0.5), { ry: (RR - 20) * 0.96, kontur: 3, n: 28 });
  for (let j = 0; j < 6; j++) { const a = j * Math.PI / 6 + 0.2; if (j === 4) continue; sp.push([[RX - Math.cos(a) * (RR - 18), RY - Math.sin(a) * (RR - 18) * 0.96], [RX + Math.cos(a) * (RR - 18), RY + Math.sin(a) * (RR - 18) * 0.96]]); }
  for (const l of sp) mh.linie(l, 15, INK); for (const l of sp) mh.linie(l, 9, F.holz.h); mh.kreis(RX, RY, 22, F.holz.s, { kontur: 3, n: 14 }); mh.kreis(RX, RY, 8, F.eisen.g, { kontur: 2, n: 10 });
  mh.linie(ellipse(RX, RY, RR - 6, (RR - 6) * 0.96, 0, 30).slice(9, 17), 5, F.holz.r);
  // Trümmerblock: Vorderseite, Sitzkante, flache Oberseite (mindestens 500 breit)
  mh.flach(ellipse(SX, 412, 290, 16, 0, 26), 0x100c14, { alpha: 0.4 });
  mh.teil([[BA + 2, 414], [BB - 2, 414], [BB, S - 10], [BA, S - 10]], FM.h, { schatten: 18, schraffur: false, schattenFarbe: FM.s });
  mh.flach(R(BA, 414, BB, 440), FM.s, { alpha: 0.55 }); mh.flach(R(BA, 440, BB, 462), FM.s, { art: 2 });
  for (const y of [414 + (S - 424) * 0.36, 414 + (S - 424) * 0.7]) mh.linie([[BA + 8, y], [BB - 30, y]], 2.6, FM.l);
  for (const [x, i] of [[820, 0], [1030, 0], [900, 1], [1130, 1], [780, 2], [990, 2], [1160, 2]]) { const ya = 414 + (S - 424) * [0, 0.36, 0.7][i], yb = 414 + (S - 424) * [0.36, 0.7, 1][i]; mh.linie([[x, ya], [x, yb]], 2.6, FM.l); }
  mh.linie([[870, S - 14], [884, S - 50], [862, S - 84], [880, 430]], 2.8, FM.l); mh.teil([[BA - 2, 412], [BA + 60, 412], [BA + 34, 444], [BA - 2, 470]], F.boden.s, { kontur: 3 });       // Riss, abgeplatzte Ecke
  mh.teil([[BA + 26, S + 4], [BB - 26, S + 4], [BB - 62, S + 58], [BA + 62, S + 58]], mische(FM.r, FM.g, 0.45), { kontur: 3.5 });                                                       // Oberseite (hell vom Mond)
  mh.linie([[BA + 80, S + 30], [BA + 250, S + 34]], 2.4, FM.r); mh.linie([[BB - 250, S + 24], [BB - 110, S + 20]], 2.4, FM.r); mh.linie([[BA + 300, S + 46], [BA + 380, S + 44]], 2.4, FM.h);
  mh.teil([[BA - 8, S - 16], [BB + 8, S - 16], [BB + 8, S + 5], [BA - 8, S + 5]], FM.r, { kontur: 3.5 });                                                                                // Sitzkante
  mh.linie([[BA - 4, S + 1], [BB + 4, S + 1]], 3, FM.g);
  if (G > 0.02) { glimm(s30, [[1296, 446], [1322, 450]], 6, 1); glimm(s30, [[1500, 452], [1530, 448]], 6, 2); glimm(s30, [[1650, 446], [1676, 450]], 5, 3); }

  // ================================================================ 32 kleine Trümmer, Pfosten mit Schild und Stofffetzen, Steinchen am Haufen
  const s32 = ort.schicht(32, 1), mk32 = s32.maler({ kontur: 3.5 }), PX = -40;
  for (const [x, y, w, h] of [[-470, 474, 90, 44], [-250, 486, 60, 30], [96, 494, 54, 26], [246, 500, 40, 18], [560, 498, 46, 20], [-700, 470, 130, 62], [1850, 474, 110, 54], [2080, 486, 70, 34], [-900, 486, 80, 40]]) stein(mk32, x, y, w, h, x % 4 ? FM.h : F.boden.r, { seed: x });
  mk32.flach(ellipse(PX + 20, 436, 90, 12, 0, 20), 0x100c14, { alpha: 0.35 });
  balken(s32, mk32, [PX - 4, 430], [PX + 12, 1010], 26, {});
  balken(s32, mk32, [PX - 20, 936], [PX + 190, 950], 16, {});
  balken(s32, mk32, [PX + 8, 870], [PX + 80, 940], 10, {});
  stein(mk32, PX - 30, 430, 70, 34, FM.h, { seed: 5 }); stein(mk32, PX + 34, 432, 54, 26, FM.r, { seed: 6 });
  // Schild pendelt an zwei kurzen Ketten (ohne Schrift: nur zerkratzte Striche und ein Loch)
  const sk = s32.knoten(); sk.position.set(PX + 110, 940, 0);
  const ms = s32.maler({ eltern: sk, kontur: 3.5 }), TB = mk(0x56495a, 0x342c3e, 0x7a708a, 0x1e1826, 0x9a90a8);
  for (const x of [-52, 52]) ms.linie([[x, 0], [x, -30]], 5, INK); for (const x of [-52, 52]) ms.linie([[x, 0], [x, -30]], 2.2, F.eisen.g);
  ms.teil([[-78, -30], [78, -30], [80, -122], [40, -128], [28, -112], [-76, -126]], TB.h, { schatten: 8, schraffur: false, schattenFarbe: TB.s });
  ms.linie([[-74, -34], [74, -34]], 3, TB.r); for (const [a, e] of [[[-56, -62], [30, -58]], [[-50, -84], [10, -82]], [[-58, -104], [-10, -100]]]) ms.linie([a, e], 3, TB.l);
  ms.kreis(46, -86, 7, TB.l, { kontur: 0, n: 10 });
  ort.jeBild((t) => { sk.rotation.z = 0.15 * Math.sin(t * 1.9) + 0.05 * Math.sin(t * 4.3 + 1); });
  // Stofffetzen flattern nach rechts (Wind von links)
  const fetzen = (s, x, y, bL, h, f, phase) => {
    const m = s.maler({ kontur: 3 });
    m.wiege((px, py) => { const k = klemme((px - x) / bL, 0, 1.1); return [k * h * 0.1, k * h * 0.42, -k * 4.6 + phase, 4.4]; });
    const top = [], bot = [], N = 12;
    for (let i = 0; i <= N; i++) top.push([x + bL * i / N, y - (bL * 0.16) * (i / N)]);
    for (let i = N; i >= 0; i--) bot.push([x + bL * i / N * (i === N ? 0.9 : 1), y - h * (1 - 0.35 * i / N) - (bL * 0.16) * (i / N) + (i % 2 ? 9 : -5) * (i > N - 6 ? 1.6 : 0.6)]);
    m.teil([...top, ...bot], f.h, {});
    m.linie(top.map(([px, py]) => [px, py - 5]), 3, f.r); m.linie([[x + bL * 0.3, y - h * 0.2], [x + bL * 0.36, y - h * 0.74]], 2.4, f.s); m.linie([[x + bL * 0.64, y - h * 0.26], [x + bL * 0.7, y - h * 0.66]], 2.4, f.s);
    m.wiege(null);
  };
  fetzen(s32, PX + 22, 1004, 190, 78, F.tuch, 0);
  fetzen(s32, 1566, S + 462, 150, 60, mk(0x6a5c74, 0x443a50, 0x8a8098, 0x2a2236, 0xb0a8be), 2.1);
  riesel(s32, 1268, S + 150, 440, 5, 1.9, 4.1, FM);

  // ================================================================ 34 hinter den Figuren: Staub weht, Funken steigen, Asche fällt. 86 dasselbe sparsam davor
  const s34 = ort.schicht(34, 1), s86 = ort.schicht(86, 1.1), rf = zufall(29);
  staub(ort, s34, { n: 6, y: 478, streu: 70, farbe: F.boden.r, v: 80, seed: 33 });
  const nF = Math.round(34 * G), nA = 30;
  for (let i = 0; i < nF; i++) {
    // 3 von 4 Funken steigen HINTER den Figuren (Ebene 34). Die vorderen (Ebene 86) bleiben unter y 760: kein Funke vor einem Gesicht.
    const hinten = i % 4 !== 0, m = (hinten ? s34 : s86).maler({ kontur: 0, ohneTon: true }), g = 3.4 + rf() * 4.6;
    m.flach([[-g, 0], [0, g * 1.5], [g, 0], [0, -g * 1.5]], i % 2 ? GLUT_H : GLUT_K);
    const x = X0 + 100 + rf() * (X1 - X0 - 200), ph = rf(), d = (hinten ? 4 : 2.6) + rf() * 4, sw = 30 + rf() * 60, y0 = hinten ? 450 + rf() * 60 : 30 + rf() * 250, hub = hinten ? 1500 : 460;
    ort.jeBild((t) => { const u = mod(t / d + ph, 1), sc = Math.sin(Math.PI * u) ** 0.6 * (hinten ? 1 : 1.3); m.mesh.position.set(x + sw * Math.sin(u * 7 + i) + (hinten ? 260 : 90) * u, y0 + u * hub, 0); m.mesh.scale.set(sc, sc, 1); m.mesh.rotation.z = t * 3 + i; });
  }
  for (let i = 0; i < nA; i++) {
    // Asche: 3 von 4 Flocken fallen hinter den Figuren durch das ganze Bild. Die vorderen entstehen erst unter y 900.
    const hinten = i % 4 !== 0, m = (hinten ? s34 : s86).maler({ kontur: 0, ohneTon: true }), g = 4.5 + rf() * 5.5;
    m.flach(ellipse(0, 0, g, g * 0.55, 0, 8), i % 3 ? 0x8a88a6 : 0x5c5a78, { alpha: 0.9 });
    const x = X0 + rf() * (X1 - X0), ph = rf(), d = (hinten ? 8 : 4.6) + rf() * 5, sw = 50 + rf() * 60, yo = hinten ? 2500 : 900, weg = hinten ? 2040 : 940;
    ort.jeBild((t) => { const u = mod(t / d + ph, 1), k = Math.min(1, u * 8, (1 - u) * 8); m.mesh.position.set(x + sw * Math.sin(u * 5 + i) + 170 * u, yo - u * weg, 0); m.mesh.rotation.z = t * 1.4 + i; m.mesh.scale.set(k, k * (0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))), 1); });
  }

  // ================================================================ 84 Vordergrund unten (nur y < 240; der Streifen x 150 … 950 bleibt frei)
  const s84 = ort.schicht(84, 1.12), mv = s84.maler({ kontur: 4.5, ohneTon: true }), VD = 0x16131f, VM = 0x221e30, VR = 0x4a4c78;
  for (const [x, d] of [[-1080, 1], [-530, -1], [1240, 1], [1760, -1], [2230, 1]]) {
    mv.flach(ellipse(x, -100, 340, 36, 0, 26), 0x0c0a12, { alpha: 0.35 });
    mv.teil([[x - 260, -130], [x + 230, -130], [x + 196, -30], [x + 96, 34], [x - 50, 2], [x - 180, 50], [x - 244, -26]], VM, { glatt: 1 });                                  // Schutt
    mv.linie([[x - 236, -22], [x - 180, 44], [x - 56, 0]], 4, VR, { alpha: 0.8 });
    mv.linie([[x - 262 * d, -64], [x + 206 * d, 60 + 40 * d]], 62, INK); mv.linie([[x - 256 * d, -64], [x + 200 * d, 60 + 40 * d]], 50, VD);                              // verkohlter Balken quer
    mv.linie([[x - 250 * d, -42], [x + 196 * d, 82 + 40 * d]], 5, VR, { alpha: 0.8 });
    mv.teil([[x + 80 * d, -120], [x + 220 * d, -120], [x + 206 * d, 20], [x + 150 * d, 70], [x + 96 * d, 30]], VM, {}); mv.linie([[x + 100 * d, 30], [x + 150 * d, 64]], 4, VR, { alpha: 0.8 });
    if (G > 0.02) glimm(s84, [[x - 150 * d, -30], [x - 60 * d, -4 + 16 * d]], 9, x);                                                              // Glut in einer Ritze des Balkens
  }
  mv.rechteck(X0 - 400, -2000, X1 - X0 + 800, 1280, VD, { kontur: 0 });                                                              // dunkler Sockel ganz unten (y < −720)

  // ================================================================ 87 Rauchfahnen vorn unten (flach, halb durchsichtig, nur y < 300)
  const s87 = ort.schicht(87, 1.1), laufR = ort.breite + 1200;
  for (let i = 0; i < 5; i++) {
    const m = s87.maler({ kontur: 0, ohneTon: true }), w = 230 + (i % 3) * 70;
    for (const [dx, dy, rx, ry] of [[0, 0, w, 30], [w * 0.5, 12, w * 0.6, 26], [-w * 0.55, 8, w * 0.5, 22], [w * 0.1, 22, w * 0.5, 20]]) for (const [fk, a] of [[1, 0.1], [0.74, 0.1], [0.48, 0.12]]) m.flach(ellipse(dx, dy, rx * fk, ry * fk, 0, 22), 0x6a6c9c, { alpha: a });
    const x0 = i * 870 + 200, y = 40 + (i % 3) * 70, v = 46 + (i * 17) % 30;
    ort.jeBild((t) => { m.mesh.position.set(ort.x0 - 600 + mod(x0 + v * t, laufR), y + 14 * Math.sin(t * 0.6 + i), 0); m.mesh.scale.set(1 + 0.1 * Math.sin(t * 0.5 + i * 2), 1 + 0.16 * Math.sin(t * 0.8 + i), 1); });
  }

  // ================================================================ 88 Nachtschleier (bindet die Figuren in die Nacht ein; nie dunkler als 30 %)
  if (SV > 0.005) { const m = ort.schicht(88, 1).maler({ kontur: 0, ohneTon: true }); m.flach(R(X0 - 600, -2200, X1 + 600, 5000), 0x1c2a5c, { alpha: SV }); }

  // Glut flackert: drei Gruppen heller Kerne je Ebene, verschieden schnell. Nie ganz aus (die dunkelrote Glut darunter liegt fest).
  ort.jeBild((t) => { for (const { m, i, key } of glutKern) m.mesh.visible = Math.sin(t * (4.3 + i * 2.1) + i * 2 + key * 0.37) + 0.55 * Math.sin(t * (11 + i * 3.7) + key) > -0.5; });

  return ort.fertig({
    mitte: [540, 400], ace: [300, 400], sitz: [SX, 400], sitz_oben: [SX, S], block_l: [BA, 400], block_r: [BB, 400],
    hut: [480, 400], krater: [KX, KY], sonne: [250, 1900], finsternis: [1150, 1500],
    pfosten: [PX, 400], schild: [PX + 110, 845], rad: [RX, RY],
    horizont: [540, HY], mond: [MX, MY], turm: [1900, 1300], giebel: [1000, 1740],
  }, { glut: G, sitzH: SH, sitzY: S, y0: -500, ton: TON, kamera: KAMERA });
}
