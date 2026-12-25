// besetzung.js – Besetzungsliste der menschlichen Nebenfiguren (zorogeboren01). Jede Figur = ein Parameter-Satz für person.js.
//   import { erstelle, NAMEN } from './besetzung.js';
//   const fig = erstelle('kuina', stil, { x: 540, y: 230, massstab: 1 });   // massstab 1 = Zoro (heute) hat Maßstab 1
//   fig.pose('schwert_halten'); fig.gesicht('weinen'); fig.blick(0.5, 0); fig.zeige('wado', false); fig.aktualisiere();
// hoehe = Körpergröße im Verhältnis zu Zoro (heute). Merkmale sind im Code nachgebaut, keine Bilder.
import { erstellePerson, POSEN_NAMEN, GESICHTER_NAMEN } from './person.js';
import { schaltbar as sb2, kreis as kr2 } from './t2_werk.js';
import { strich as st2, ellipse as el2 } from '../flach2d/form2d.js';
import { kochmuetze, kochjacke, helmJudge, bartLang, schnurrZopf, kopftuch, ruffyNachher, brautkleid, umhang, holzbein, beinStumpf, stirnband, eingefallen, zerlumpt, wolf, schleier } from './zusatz.js';

const WEISS = 0xf4f1ea, SCHWARZ = 0x1e1e24, MARINE_BLAU = 0x2f4f8a;
const KIND_KOPF = { cy: 1292, kinn: 'rund' };
const FRAU_KOPF = { cy: 1282, kinn: 'rund' };
const gi = (guertel = SCHWARZ) => ({ oben: { art: 'gi', farbe: WEISS, bis: 776 }, guertel: { art: 'knoten', farbe: guertel, y0: 822, y1: 866 } });

// Nami (vor den zwei Jahren): weißes Shirt mit blauen Streifen, oranger Minirock mit weißen Ringen an den Seiten, blaues Tattoo (Mandarine + Windrad) am linken Oberarm, Kletterstab.
function namiTeile(fig, spaet = false) {
  sb2(fig, 'tattoo_mandarine', ({ T, F, S }) => {                                   // linker Oberarm (Bild rechts): Mandarine + Windrad, blau
    const bl = 0x2f5fa8, mx = 177, my = 1010;
    F('oberarm_L', st2(kr2(mx, my + 26, 12, 12, 16), 3.2), bl, 30.6); F('oberarm_L', el2(mx, my + 26, 6, 6, 0, 10), bl, 30.6);
    F('oberarm_L', [[mx - 2, my + 40], [mx + 8, my + 52], [mx + 14, my + 44]], bl, 30.6);                            // Blatt
    for (let k = 0; k < 4; k++) { const a = k * 1.5708; F('oberarm_L', [[mx, my - 12], [mx + Math.cos(a) * 20, my - 12 + Math.sin(a) * 20], [mx + Math.cos(a + 0.9) * 14, my - 12 + Math.sin(a + 0.9) * 14]], bl, 30.6); }
    S('oberarm_L', [[mx, my - 12], [mx, my - 34]], 2.6, bl, 30.6); void T;
  });
  sb2(fig, 'strahne_armreif', ({ T, F }) => {                                       // längere Strähne vor dem linken Ohr; goldener Armreif + Log Port am linken Handgelenk (Bild rechts)
    if (!spaet) T('kopf', [[84, 1372], [96, 1340], [98, 1290], [92, 1232], [84, 1250], [86, 1300], [78, 1346]], { farbe: 0xee8a2c, L: 26.2, glatt: 1, kontur: 0.8 });
    if (!spaet) T('unterarm_L', [[148, 764], [232, 764], [234, 730], [146, 730]], { farbe: 0xe0b440, L: 33.4, kontur: 0.7 });
    T('unterarm_L', [[160, 738], [214, 738], [214, 700], [160, 700]].map(([u, v]) => [u, v + 4]), { farbe: 0x2a2a34, L: 33.5, kontur: 0.7 });
    F('unterarm_L', el2(187, 720, 11, 11, 0, 14), 0xe8e8f0, 33.6); F('unterarm_L', st2([[187, 720], [193, 726]], 2.2), 0xc0292b, 33.7);
  });
  if (!spaet) sb2(fig, 'rockringe', ({ F }) => { for (const s of [-1, 1]) for (const y of [740, 690]) F('rock', st2(kr2(s * 150, y, 15, 15, 16), 4), 0xffffff, 10.5); });
  if (spaet) namiSpaetTeile(fig);
  sb2(fig, 'kletterstab', ({ T, F }) => {                                           // Kletterstab (Clima-Tact) in der linken Hand (Bild rechts)
    const hx = 190;
    T('hand_L', [[hx - 7, 760], [hx + 7, 760], [hx + 7, 400], [hx - 7, 400]], { farbe: 0x3f6fb5, L: 34.9, kontur: 0.7 });
    T('hand_L', [[hx - 9, 770], [hx + 9, 770], [hx + 9, 740], [hx - 9, 740]], { farbe: 0xe8c848, L: 34.95, kontur: 0.5 });
    F('hand_L', el2(hx, 784, 10, 10, 0, 12), 0xf4f1ea, 34.95);
  });
}
// Nami (nach den zwei Jahren): grün-weiß gestreiftes Bikini-Oberteil (Träger im Nacken), Jeans tief auf der Hüfte mit Gürtel, Sandalen mit Absatz.
function namiSpaetTeile(fig) {
  sb2(fig, 'bikini_streifen', ({ T, F, S, C, CS }) => {                             // Dreiecks-Bikini: grün-weiß gestreift, Träger im Nacken, Rückenband
    const GR = 0x3f9a5a, WEI = 0xf4f1ea;
    for (const s of [-1, 1]) {
      const cup = T('brust', [[s * 6, 1134], [s * 60, 1150], [s * 120, 1134], [s * 112, 1070], [s * 70, 996], [s * 30, 1054]], { farbe: GR, L: 12.6, glatt: 1, kontur: 0.9 });
      for (const [x0, y0, x1, y1] of [[8, 1106, 116, 1118], [16, 1082, 106, 1094], [34, 1054, 88, 1066]]) CS(cup, 'brust', [[s * x0, y0], [s * x1, y1]], 6.4, WEI);
      F('brust', st2([[s * 30, 1130], [s * 44, 1222]], 4.6), GR, 12.55);                                          // Träger zum Nacken
    }
    F('brust', st2([[-112, 1086], [-150, 1084]], 4.6), GR, 12.55); F('brust', st2([[112, 1086], [150, 1084]], 4.6), GR, 12.55);   // Band um den Rücken
    F('brust', st2([[-6, 1126], [6, 1126]], 5), 0x2f7a46, 12.65);                                                // Steg zwischen den Schalen
  });
  sb2(fig, 'gurtel_jeans', ({ T, F, S }) => {
    T('becken', [[-160, 834], [160, 834], [160, 800], [-160, 800]], { farbe: 0x6a4a2c, L: 10.8, kontur: 0.7 });
    T('becken', [[-24, 830], [24, 830], [24, 804], [-24, 804]], { farbe: 0xd9b24a, L: 10.9, kontur: 0.6 });
    for (const s of [-1, 1]) S('becken', [[s * 70, 800], [s * 90, 740]], 2.4, 0x2a4a7a, 6.5);                                                // Taschennaht
  });
}
// Lysop: weiße Schärpe um die Hüfte, gestreiftes Armband, Schleuder im Gürtel.
function lysopTeile(fig) {
  sb2(fig, 'schaerpe', ({ T, F }) => {
    T('brust', [[-160, 880], [160, 880], [156, 826], [-156, 826]], { farbe: 0xf4f1ea, L: 12.6, kontur: 0.6 });
    T('brust', [[90, 840], [140, 840], [150, 740], [118, 760], [96, 720]], { farbe: 0xf4f1ea, L: 12.62, kontur: 0.6 });   // hängendes Ende
    for (const y of [856, 840]) F('brust', st2([[-156, y], [156, y]], 2), 0xbab6a8, 12.7);
  });
  sb2(fig, 'armband', ({ T, F }) => {                                               // blau-weiß gestreiftes Schweißband am LINKEN Unterarm (Bild rechts)
    T('unterarm_L', [[148, 760], [232, 760], [234, 700], [146, 700]], { farbe: 0xf4f1ea, L: 33.4, kontur: 0.6 });
    for (const y of [748, 732, 716]) F('unterarm_L', st2([[148, y], [232, y]], 5), 0x2f6fd0, 33.5);
  });
}
// Frauengesicht für Nami: große Anime-Augen (braune Iris), feine Brauen, winzige Nase, volle Lippen, leichtes Wangenrot.
const NAMI_KOPF = { ...FRAU_KOPF, breit: 0.94 };
const NAMI_GESICHT = { augen: 'anime', augenGroesse: 1.28, augenY: 4, braueY: -9, iris: 0x9a5426, abstand: 36, brauen: 'zart', braueFarbe: 0xc2641c, nase: 'zart', offen: 0.95, lippen: 0xd9606e, lippenVoll: true, mundBreite: 1.1 };
export const BESETZUNG = {
  // ---------- werden zuerst gebraucht ----------
  kuina: {
    hoehe: 0.63, alter: 'kind', bau: 'kind', masse: { kopf: 1.3, schulter: 0.84, brust: 0.8, hals: 0.66 }, haut: 0xf3cba6, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'bob', farbe: 0x2c3a6e, glanz: 0x6f86c8 },
    gesicht: { augen: 'gross', augenGroesse: 1.3, augenY: -12, abstand: 36, iris: 0x2b3560, brauen: 'weich', braueFarbe: 0x1c2444, nase: 'punkt', mundBreite: 0.72, offen: 0.96 },
    oben: { art: 'hemd', farbe: 0xf6e8ee, knoepfe: 0x8a8fb0, aermel: 'kurz' },
    unten: { art: 'kurz', farbe: 0x4f1c24 }, schuhe: { art: 'schuhe', farbe: 0x7a3a48 },
    zubehoer: [{ art: 'schwert', typ: 'wado', ort: 'hand_R', scheide: true, name: 'wado', f: 0.8, kipp: -2.9 }],   // länger (Ali 13.12.); im Stehen aufrecht an der Schulter (kipp ≈ −π), Posen mit Schwert unverändert
    ausdruck: 'neutral',
  },
  koshiro: {
    hoehe: 1.0, bau: 'schmal', masse: { kopf: 1.06 }, haut: 0xf1caa4, linien: 1, kopf: { cw: 22, cy: 1278, jx: 72, jy: 1328, kinn: 'weich' },
    frisur: { art: 'zopf', farbe: 0x1c1c22, bis: 1090, band: 0xd9cba7 },
    gesicht: { augen: 'zu', brauen: 'weich', braueFarbe: 0x1c1c22, nase: 'linie', brille: 'rund', offen: 0.8 },
    oben: { art: 'kimono', farbe: 0x2f5a3c, kragen: 0x244830, unter: WEISS, rock: { bis: 120, farbe: 0x2f5a3c, saum: 0x244830 } },
    guertel: { art: 'obi', farbe: 0x1f2a24, kordel: 0x3a4a3e, y0: 800, y1: 880 },
    unten: { art: 'lang', farbe: 0x2f5a3c }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    ausdruck: 'laecheln',
  },
  ruffy: {
    hoehe: 0.95, bau: 'schmal', masse: { muskel: 1, schulter: 0.9, arm: 0.8, unterarm: 0.82 }, haut: 0xf0bf94, linien: 0, kopf: { cy: 1284, kinn: 'rund' },
    frisur: { art: 'stachel', farbe: 0x1c1c22, len: 0.42, n: 13, pony: true, koteletten: false, struppig: true },
    hut: { art: 'strohhut', farbe: 0xe9c75e, band: 0xc0392b },
    gesicht: { augen: 'rund', augenGroesse: 1.28, augenKreis: true, pupille: 4.6, abstand: 33, brauen: 'duenn', braueY: 6, nase: 'klein', narbe: 'auge_L', offen: 0.96, mundBreite: 1.3 },   // große kreisrunde Augen, kleine schwarze Pupille
    oben: { art: 'weste', farbe: 0xc8322c, innen: 0x8f2220, knoepfe: 0xe9c75e, muskel: 0.5, bis: 852 },
    unten: { art: 'kurz', farbe: 0x3f6fb5, bis: 470, fransen: true }, schuhe: { art: 'sandalen', farbe: 0x7a5a36 },
    zubehoer: [                                                                    // Zoros Schwerter (Szene C07), beide zuerst aus: zeige('schwert') / zeige('buendel')
      { art: 'schwert', typ: 'yubashiri', ort: 'hand_R', name: 'schwert', an: false, kipp: 2.39 },                           // blank in der rechten Faust, Klinge nach oben
      { art: 'schwert', typ: 'wado', mit: 'kitetsu', ort: 'hand_L', scheide: true, name: 'buendel', an: false, fassen: 215, kipp: -0.7 },   // zwei Schwerter in der Scheide, die linke Faust fasst die Scheiden
    ],
    ausdruck: 'grinsen',
  },
  ruffy_heute: {                                                                   // Ruffy nach dem Zeitsprung: rotes langärmliges offenes Hemd, X-Narbe, gelbe Schärpe, Hose mit Fellsaum. Auch: erstelle('ruffy', stil, { aendern: { zeit: 'nachher' } })
    hoehe: 0.97, bau: 'schmal', masse: { muskel: 1, schulter: 0.92, arm: 0.84, unterarm: 0.84 }, haut: 0xf0bf94, linien: 0, kopf: { cy: 1284, kinn: 'rund' },
    frisur: { art: 'stachel', farbe: 0x1c1c22, len: 0.42, n: 13, pony: true, koteletten: false, struppig: true },
    hut: { art: 'strohhut', farbe: 0xe9c75e, band: 0xc0392b },
    gesicht: { augen: 'rund', augenGroesse: 1.28, augenKreis: true, pupille: 4.6, abstand: 33, brauen: 'duenn', braueY: 6, nase: 'klein', narbe: 'auge_L', offen: 0.96, mundBreite: 1.3 },   // große kreisrunde Augen, kleine schwarze Pupille
    oben: { art: 'mantel', farbe: 0xc8322c, innen: 0xa82824, kragen: 0xa82824, offen: 84, muskel: 1 },
    guertel: { art: 'knoten', farbe: 0xf0c53a, y0: 800, y1: 858 },
    unten: { art: 'kurz', farbe: 0x3f6fb5, bis: 470 }, schuhe: { art: 'sandalen', farbe: 0x7a5a36 },
    ausdruck: 'grinsen', nach: (f) => ruffyNachher(f),
  },
  mihawk: {
    hoehe: 1.05, bau: 'normal', masse: { muskel: 2, schulter: 1.13, brust: 1.1, taille: 1.0, arm: 1.24, unterarm: 1.16, hals: 0.92 }, haut: 0xecc3a0, linien: 2, kopf: { cw: 20, cy: 1272, jx: 72, jy: 1326 },
    frisur: { art: 'stachel', farbe: 0x1c1c22, len: 0.3, n: 11, pony: false, koteletten: false },
    hut: { art: 'hut_feder', farbe: 0x1e1e24, band: 0x7a1c1f, feder: 0xf1ede0 },
    gesicht: { augen: 'falke', iris: 0xf2c81e, brauen: 'schraeg', nase: 'spitz', bart: 'falke', offen: 0.7 },
    oben: { art: 'mantel', farbe: 0x1e1e24, innen: 0x8a1c22, kragen: 0x8a1c22, kragenHoch: true, offen: 78, manschette: 0x8a1c22, manschetteMuster: 0xd9b24a, schoss: { bis: 330, innen: 64 } },
    guertel: { art: 'schnalle', farbe: 0x3a2a22, schnalle: 0xc9a23a, y0: 812, y1: 852 },
    unten: { art: 'lang', farbe: 0xd8d2dc }, schuhe: { art: 'stiefel', farbe: 0x1e1e24 },
    zubehoer: [
      { art: 'schwert', typ: 'yoru', ort: 'ruecken', name: 'yoru' },
      { art: 'kette', typ: 'messer', farbe: 0xc9a23a },                              // Kreuz-Kette mit dem kleinen Messer (Name: kette_messer)
      { art: 'schwert', typ: 'messer_mihawk', ort: 'hand_R', name: 'messer', an: false, f: 1, ruhe: 0, kipp: 0.2 },
      { art: 'schwert', typ: 'yoru', ort: 'hand_R', name: 'yoru_hand', an: false, f: 0.9, kipp: -0.2 },
    ],
    ausdruck: 'ernst',
  },

  // ---------- Strohhut-Bande und Shells Town ----------
  nami: {
    hoehe: 0.93, bau: 'weiblich', masse: { arm: 0.8, unterarm: 0.8, huefte: 1.08 }, haut: 0xf5cda8, linien: 0, kopf: NAMI_KOPF,
    frisur: { art: 'kinn', farbe: 0xf08a24, glanz: 0xffc260, ponyGlatt: true },                       // kurz, kinnlang, runder Haaransatz (Ali 13.12.)
    gesicht: NAMI_GESICHT,
    oben: { art: 'tshirt', farbe: WEISS, streifen: 0x3f6fb5, kragen: 0x3f6fb5, bis: 836 },
    unten: { art: 'rock', farbe: 0xee8a2c, bis: 610, weit: 186, saum: 0xf6c15a }, schuhe: { art: 'sandalen', farbe: 0x8a5a36 },
    zubehoer: [{ art: 'geldschein', ort: 'hand_R', name: 'geldschein' }],
    ausdruck: 'laecheln', nach: (f) => namiTeile(f),
  },
  nami_spaet: {                                                                      // nach den zwei Jahren (erstelle('nami', st, { outfit: 'spaet' }))
    hoehe: 0.94, bau: 'weiblich', masse: { arm: 0.8, unterarm: 0.8, huefte: 1.1, taille: 0.62, bein: 0.74 }, haut: 0xf5cda8, linien: 0, kopf: NAMI_KOPF,
    frisur: { art: 'lang', farbe: 0xf08a24, glanz: 0xffc260, bis: 760, vornBis: 800, welle: 15, ansatz: 'sanft' },
    gesicht: NAMI_GESICHT,
    oben: { art: 'nackt', muskel: 0 },
    unten: { art: 'lang', farbe: 0x3b5f94 }, schuhe: { art: 'sandalen', farbe: 0x8a5a36 },
    zubehoer: [],
    ausdruck: 'laecheln', nach: (f) => { namiTeile(f, true); f.zeige('kletterstab', false); },
  },
  lysop: {
    hoehe: 0.96, bau: 'schmal', haut: 0xd9a676, linien: 0, kopf: { cw: 20, cy: 1280, jx: 72, jy: 1328, kinn: 'weich' },
    frisur: { art: 'locken', farbe: 0x1c1c22 },
    hut: { art: 'kopftuch', farbe: 0x7a5230, muster: 0x4a2f18, brille: true },
    gesicht: { augen: 'rund', brauen: 'dick', nase: 'lang', offen: 0.95, mundBreite: 1.3, lippen: 0xa8503e },
    oben: { art: 'latzhose', farbe: 0x7a5230, knoepfe: 0xd9b24a }, unten: { art: 'lang', farbe: 0x7a5230 }, schuhe: { art: 'stiefel', farbe: 0xb8895a },
    guertel: null,
    zubehoer: [{ art: 'tasche', farbe: 0xd9b24a, gurt: 0x6a4a2c }],
    ausdruck: 'laecheln', nach: (f) => lysopTeile(f),
  },
  sanji: {
    hoehe: 0.98, bau: 'schmal', masse: { arm: 0.92, unterarm: 0.92 }, haut: 0xf3cda9, linien: 1, kopf: { cw: 19, cy: 1274, jx: 70, jy: 1326 },
    frisur: { art: 'auge', farbe: 0xf0cf4e },
    gesicht: { augen: 'scharf', iris: 0x3a5a8a, brauen: 'kringel', braueFarbe: 0x141214, nase: 'linie', bart: 'kinn', bartFarbe: 0x8a6a1e, offen: 0.76 },
    oben: { art: 'anzug', farbe: 0x1e1e24, hemd: 0x5b8fd6, krawatte: 0x16161a, knoepfe: 0x3a3a44 },
    unten: { art: 'lang', farbe: 0x1e1e24 }, schuhe: { art: 'schuhe', farbe: 0x16161a },
    zubehoer: [{ art: 'zigarette' }],
    ausdruck: 'laecheln',
  },
  rika: {
    hoehe: 0.52, alter: 'kleinkind', bau: 'kind', haut: 0xf5cfab, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'zoepfe', farbe: 0x7a4a2a, band: 0xe2572b, glieder: 6 },
    gesicht: { augen: 'gross', augenGroesse: 1.25, augenY: -10, abstand: 35, iris: 0x5a3a22, brauen: 'weich', braueFarbe: 0x5a3a22, nase: 'punkt', mundBreite: 0.8, offen: 0.95 },
    oben: { art: 'kleid', farbe: 0x7fb8d8, kragen: WEISS, saum: WEISS, rock: { bis: 540, weit: 214, farbe: 0x7fb8d8, saum: WEISS } },
    unten: { art: 'rock', farbe: 0x7fb8d8, bis: 540, weit: 214, saum: WEISS }, schuhe: { art: 'schuhe', farbe: 0x8a3a2c },
    zubehoer: [{ art: 'teller', name: 'teller' }],
    ausdruck: 'laecheln', pose: 'tragen',
  },
  helmeppo: {
    hoehe: 0.97, bau: 'schmal', haut: 0xf3cda9, linien: 1, kopf: { cw: 22, cy: 1266, jx: 68, jy: 1322 },
    frisur: { art: 'topf', farbe: 0xf0d45a, hoch: 1.2 },
    gesicht: { augen: 'scharf', iris: 0x4a5a3a, brauen: 'duenn', braueFarbe: 0x8a7a2a, nase: 'spitz', kinnspalte: true, offen: 0.7 },
    oben: { art: 'anzug', farbe: 0x7a4fa0, hemd: WEISS, krawatte: 0xd9b24a, knoepfe: 0xd9b24a, tuch: WEISS },
    unten: { art: 'lang', farbe: 0x7a4fa0 }, schuhe: { art: 'schuhe', farbe: 0x3a2a22 },
    ausdruck: 'arrogant',
  },
  marine_a: {
    hoehe: 0.98, bau: 'normal', haut: 0xeec29c, linien: 1,
    frisur: { art: 'stachel', farbe: 0x4a3626, len: 0.2, n: 11, pony: false },
    hut: { art: 'marine_muetze', farbe: WEISS, band: MARINE_BLAU },
    gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'dick', braueFarbe: 0x3a2a1e, nase: 'normal', offen: 0.78 },
    oben: { art: 'marine', farbe: WEISS, kragen: MARINE_BLAU, tuch: MARINE_BLAU, saum: MARINE_BLAU },
    unten: { art: 'lang', farbe: MARINE_BLAU }, schuhe: { art: 'schuhe', farbe: 0x1e1e24 },
    guertel: { art: 'schnalle', farbe: 0x1e1e24, schnalle: 0xc9a23a, y0: 808, y1: 842 },
    ausdruck: 'ernst',
  },
  marine_b: {
    hoehe: 1.02, bau: 'muskuloes', masse: { muskel: 1, schulter: 1.06, arm: 1.0, unterarm: 1.0 }, haut: 0xd9a87e, linien: 2, kopf: { cw: 30, cy: 1276, jx: 80, jy: 1332 },
    frisur: { art: 'glatze' },
    hut: { art: 'marine_muetze', farbe: WEISS, band: MARINE_BLAU },
    gesicht: { augen: 'scharf', iris: 0x2a2a20, brauen: 'dick', nase: 'breit', bart: 'stoppel', offen: 0.7 },
    oben: { art: 'marine', farbe: WEISS, kragen: MARINE_BLAU, tuch: 0xc0392b, saum: MARINE_BLAU },
    unten: { art: 'lang', farbe: MARINE_BLAU }, schuhe: { art: 'stiefel', farbe: 0x1e1e24 },
    guertel: { art: 'schnalle', farbe: 0x1e1e24, schnalle: 0xc9a23a, y0: 808, y1: 842 },
    ausdruck: 'ernst',
  },

  // ---------- Dojo und Dorf ----------
  schueler_a: {
    hoehe: 0.98, bau: 'normal', haut: 0xeec29c, linien: 1,
    frisur: { art: 'stachel', farbe: 0x1c1c22, len: 0.5, n: 13 },
    gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'dick', nase: 'normal', offen: 0.78 },
    ...gi(SCHWARZ), unten: { art: 'lang', farbe: 0x2c3350 }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    zubehoer: [{ art: 'schwert', typ: 'bokken', ort: 'hand_R', name: 'bokken' }],
    ausdruck: 'ernst',
  },
  schueler_b: {
    hoehe: 1.03, bau: 'muskuloes', masse: { muskel: 1, schulter: 1.04, arm: 0.98, unterarm: 0.98 }, haut: 0xd9a87e, linien: 2, kopf: { cw: 28, cy: 1276, jx: 78, jy: 1332 },
    frisur: { art: 'zopf_hoch', farbe: 0x4a3626, band: WEISS },
    gesicht: { augen: 'scharf', iris: 0x2a2a20, brauen: 'dick', braueFarbe: 0x3a2a1e, nase: 'breit', bart: 'stoppel', offen: 0.72 },
    ...gi(0x6a4a2c), unten: { art: 'lang', farbe: WEISS }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    zubehoer: [{ art: 'schwert', typ: 'bokken', ort: 'hand_R', name: 'bokken' }],
    ausdruck: 'ernst',
  },
  schueler_c: {
    hoehe: 0.95, bau: 'schmal', haut: 0xf3cda9, linien: 1, kopf: { cw: 20, cy: 1280, jx: 72, jy: 1328, kinn: 'weich' },
    frisur: { art: 'topf', farbe: 0x3a2a22, hoch: 1.06 },
    gesicht: { augen: 'rund', brauen: 'duenn', nase: 'klein', offen: 0.92 },
    ...gi(WEISS), unten: { art: 'lang', farbe: 0x34363f }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    zubehoer: [{ art: 'schwert', typ: 'bokken', ort: 'hand_R', name: 'bokken' }],
    ausdruck: 'neutral',
  },
  dorf_a: {
    hoehe: 0.96, bau: 'normal', masse: { taille: 1.08, huefte: 1.04 }, haut: 0xe6b78c, linien: 2, kopf: { cw: 28, cy: 1278, jx: 78, jy: 1332, kinn: 'weich' },
    frisur: { art: 'kranz', farbe: 0x5a4636 },
    gesicht: { augen: 'rund', brauen: 'dick', braueFarbe: 0x4a3626, nase: 'breit', bart: 'schnurr', bartFarbe: 0x4a3626, offen: 0.9 },
    oben: { art: 'hemd', farbe: 0xc9a86a, knoepfe: 0x6a4a2c, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x6a5238 }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    guertel: { art: 'schnalle', farbe: 0x4a3626, schnalle: 0xb9bcc4, y0: 808, y1: 840 },
    ausdruck: 'laecheln',
  },
  dorf_b: {
    hoehe: 0.92, bau: 'weiblich', haut: 0xf1c8a2, linien: 0, kopf: FRAU_KOPF,
    frisur: { art: 'zopf', farbe: 0x4a2f22, bis: 1000, band: 0xc0392b, geflochten: true, koteletten: false },
    gesicht: { augen: 'gross', iris: 0x4a3626, brauen: 'duenn', braueFarbe: 0x4a2f22, nase: 'klein', offen: 0.9, wimpern: true, lippen: 0xc9705a },
    oben: { art: 'kleid', farbe: 0x5f8a56, kragen: 0xe8e2d0, saum: 0xe8e2d0, rock: { bis: 330, weit: 204, farbe: 0x5f8a56, schuerze: 0xe8e2d0 } },
    unten: { art: 'rock', farbe: 0x5f8a56, bis: 330, weit: 204, schuerze: 0xe8e2d0 }, schuhe: { art: 'schuhe', farbe: 0x5a3c24 },
    ausdruck: 'laecheln',
  },

  // ---------- Gegner und spätere Figuren ----------
  mr1: {
    hoehe: 1.05, bau: 'muskuloes', haut: 0xc99a72, linien: 2, kopf: { cw: 30, cy: 1274, jx: 80, jy: 1332 },
    frisur: { art: 'glatze' },
    gesicht: { augen: 'scharf', iris: 0x2a2a20, brauen: 'dick', nase: 'breit', offen: 0.62 },
    oben: { art: 'nackt', muskel: 2 }, unten: { art: 'lang', farbe: 0x2a2c36 }, schuhe: { art: 'stiefel', farbe: 0x1e1e24 },
    guertel: { art: 'schnalle', farbe: 0x1e1e24, schnalle: 0xb9bcc4, y0: 806, y1: 846 },
    armklingen: true, armKontur: true, brustZeichen: { farbe: 0x23262e }, posenErsatz: { arme_verschraenkt: 'arme_verschraenkt_breit' },
    ausdruck: 'ernst',
  },
  ryuma: {
    hoehe: 1.0, bau: 'schmal', haut: 0xa9b894, linien: 3, kopf: { cw: 20, cy: 1272, jx: 70, jy: 1326 },
    frisur: { art: 'zopf_hoch', farbe: 0xd9dccf, wild: true, band: 0x7a2a2a, koteletten: false },
    gesicht: { augen: 'zombie', brauen: 'duenn', braueFarbe: 0x55604a, nase: 'linie', narbe: 'naehte', offen: 0.9, mund: 0x2a3324 },
    oben: { art: 'kimono', farbe: 0x3a3144, kragen: 0x2a2433, muster: 0x8a7a9a, rock: { bis: 330, farbe: 0x3a3144, weit: 196 } },
    guertel: { art: 'obi', farbe: 0x7a2a2a, kordel: 0xd9b24a, y0: 804, y1: 872 },
    unten: { art: 'lang', farbe: 0x2a2433 }, schuhe: { art: 'sandalen', farbe: 0x4a3a2c },
    zubehoer: [{ art: 'schal', farbe: 0xe8e2d0 }, { art: 'schwert', typ: 'shusui', ort: 'hand_R', scheide: true, name: 'shusui' }],
    ausdruck: 'grinsen',
  },
  king: {
    hoehe: 1.30, alter: 'gross', bau: 'muskuloes', masse: { muskel: 0 }, haut: 0x8a5a3c, linien: 0, kopf: { cw: 24, cy: 1276, jx: 78, jy: 1330 },
    frisur: { art: 'glatze' },
    hut: { art: 'maske', farbe: 0x1e1e24, auge: 0xe2572b },
    gesicht: { augen: 'leer' },
    oben: { art: 'leder', farbe: 0x1e1e24, knoepfe: 0xc9a23a, schulter: 0x3a3c4a, manschette: 0x3a3c4a }, handschuh: 0x1e1e24, handschuhLang: true,
    guertel: { art: 'schnalle', farbe: 0x3a3c4a, schnalle: 0xc9a23a, y0: 804, y1: 846 },
    unten: { art: 'lang', farbe: 0x1e1e24 }, schuhe: { art: 'stiefel', farbe: 0x1e1e24 },
    zubehoer: [{ art: 'flamme' }, { art: 'fluegel', farbe: 0x1c1c22 }, { art: 'schwert', typ: 'yubashiri', ort: 'hand_R', name: 'schwert', f: 1.45 }],
    ausdruck: 'ernst',
  },
  kozaburo: {
    hoehe: 0.9, bau: 'schmal', haut: 0xe2b68e, linien: 3, kopf: { cw: 22, cy: 1278, jx: 72, jy: 1330 },
    frisur: { art: 'kranz', farbe: 0xc9c9c4 },
    gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'dick', braueFarbe: 0xc9c9c4, nase: 'breit', bart: 'voll', bartFarbe: 0xc9c9c4, offen: 0.6 },
    oben: { art: 'kimono', farbe: 0x6a5a48, kragen: 0x4a3e32, unter: 0xe8e2d0, rock: { bis: 330, farbe: 0x6a5a48, weit: 194 } },
    guertel: { art: 'obi', farbe: 0x3a3028, kordel: 0x4a3e32, y0: 806, y1: 866 },
    unten: { art: 'lang', farbe: 0x4a3e32 }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    zubehoer: [{ art: 'pfeife' }],
    ausdruck: 'ernst',
  },
  ipponmatsu: {                                                                    // Schwertverkäufer in Loguetown: rundlich, Halbglatze mit Haarkranz und Dutt, Schnurrbart, Kimono mit Schürze
    hoehe: 0.9, bau: 'normal', masse: { schulter: 1.02, brust: 1.2, taille: 1.46, huefte: 1.3, arm: 0.98, unterarm: 0.96, hals: 1.04, kopf: 1.1, beinAbst: 1.1 }, haut: 0xeebd92, linien: 2,
    kopf: { cw: 40, cy: 1270, jx: 87, jy: 1332, kinn: 'weich' },
    frisur: { art: 'kranz', farbe: 0x1c1c22, dutt: true, band: 0x8a2a2a },
    gesicht: { augen: 'rund', brauen: 'buschig', braueFarbe: 0x1c1c22, nase: 'breit', bart: 'schnurr', bartFarbe: 0x1c1c22, offen: 0.9, mundBreite: 1.1, doppelkinn: true },
    oben: { art: 'kimono', bauch: true, farbe: 0x4f6e62, kragen: 0x34493f, unter: 0xe8e2d0, rock: { bis: 330, farbe: 0x4f6e62, weit: 200, schuerze: 0x2c3a5e } },
    guertel: { art: 'obi', farbe: 0x2c3a5e, kordel: 0xd9cba7, y0: 806, y1: 862 },
    unten: { art: 'lang', farbe: 0x34493f }, schuhe: { art: 'sandalen', farbe: 0x6a4a2c },
    ausdruck: 'laecheln',
  },
  hiyori: {
    hoehe: 0.92, bau: 'weiblich', haut: 0xf7d6b8, linien: 0, kopf: FRAU_KOPF,
    frisur: { art: 'lang', farbe: 0x35bdb4, bis: 800, vornBis: 846, ansatz: 'scheitel', glanz: 0xa8ece4 },          // sehr lang, bis zur Hüfte
    gesicht: { augen: 'gross', iris: 0x2f8a8a, brauen: 'weich', braueFarbe: 0x2a8a84, nase: 'klein', offen: 0.86, wimpern: true, lippen: 0xd9506a },
    oben: { art: 'kimono', farbe: 0xe89ab0, kragen: 0xc0395a, unter: WEISS, saum: 0xc0395a, blumen: { farbe: 0xfdf0f4, farbe2: 0xc0395a, mitte: 0xf6d04a }, rock: { bis: 110, farbe: 0xe89ab0, saum: 0xc0395a } },
    guertel: { art: 'obi', farbe: 0x7a3fa0, kordel: 0xf6d04a, muster: 0xa878c8, oben: 0xf6e2a0, y0: 792, y1: 926 },   // breiter Obi
    unten: { art: 'lang', farbe: 0xe89ab0 }, schuhe: { art: 'sandalen', farbe: 0x8a3a2c },
    zubehoer: [{ art: 'haarschmuck', typ: 'schleife', farbe: 0xd9405a, bluete: 0xfbe3ea }, { art: 'schwert', typ: 'enma', ort: 'hand_R', scheide: true, name: 'enma', kipp: -0.7 }],
    ausdruck: 'laecheln',
  },
  // ---------- sanjigeboren01: Familie Vinsmoke, Baratie, Gegner (Zusatzteile aus zusatz.js über „nach“) ----------
  judge: {                                                                         // Vater: groß, breite Schultern, blonder langer Bart, Helm-Maske, Umhang
    hoehe: 1.32, alter: 'gross', bau: 'muskuloes', masse: { schulter: 1.24, brust: 1.18, muskel: 0, arm: 1.16 }, haut: 0xeec29c, linien: 2, kopf: { cw: 28, cy: 1274, jx: 80, jy: 1330 },
    frisur: { art: 'lang', farbe: 0xe8c85a, bis: 1130, vornBis: 1236, ansatz: 'hoch' },
    gesicht: { augen: 'scharf', iris: 0x3a4a6a, brauen: 'dick', braueFarbe: 0xb9962e, nase: 'breit', bart: 'voll', bartFarbe: 0xe8c85a, offen: 0.68 },
    oben: { art: 'leder', farbe: 0x2c3150, knoepfe: 0xd9a63e, schulter: 0xd9a63e, manschette: 0xd9a63e }, handschuh: 0x1e1e24,
    guertel: { art: 'schnalle', farbe: 0x8a1c22, schnalle: 0xd9a63e, y0: 804, y1: 850 },
    unten: { art: 'lang', farbe: 0x23263c }, schuhe: { art: 'stiefel', farbe: 0x1e1e24 },
    ausdruck: 'ernst', nach: (f) => { umhang(f, { farbe: 0xe8e2d0, innen: 0x8a1c22, bis: 240, weit: 1.12 }); bartLang(f, { farbe: 0xe8c85a }); helmJudge(f); },
  },
  ichiji: {                                                                        // Bruder (rot), Kind: Kringelbraue andersherum, fieses Grinsen
    hoehe: 0.52, alter: 'kind', bau: 'kind', masse: { kopf: 1.3, schulter: 0.86, brust: 0.82, hals: 0.66 }, haut: 0xf3cba6, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'stachel', farbe: 0xd8322c, len: 0.62, n: 11, pony: true, koteletten: false },
    gesicht: { augen: 'gross', augenGroesse: 1.2, augenY: -12, abstand: 36, iris: 0x7a1c1c, brauen: 'kringel_gegen', braueFarbe: 0x141214, nase: 'punkt', mundBreite: 0.95, offen: 0.8 },
    oben: { art: 'hemd', farbe: WEISS, knoepfe: 0xd8322c, aermel: 'kurz' }, unten: { art: 'kurz', farbe: 0x2c3350 }, schuhe: { art: 'schuhe', farbe: 0x1e1e24 },
    ausdruck: 'grinsen', nach: (f) => umhang(f, { farbe: 0xd8322c, innen: 0x8a1c22, bis: 470, weit: 0.8 }),
  },
  niji: {                                                                          // Bruder (blau), Kind
    hoehe: 0.52, alter: 'kind', bau: 'kind', masse: { kopf: 1.3, schulter: 0.86, brust: 0.82, hals: 0.66 }, haut: 0xf3cba6, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'stachel', farbe: 0x2f6fd8, len: 1.0, n: 9, pony: false, koteletten: false, wild: 0.4 },
    gesicht: { augen: 'gross', augenGroesse: 1.2, augenY: -12, abstand: 36, iris: 0x1c3a7a, brauen: 'kringel_gegen', braueFarbe: 0x141214, nase: 'punkt', mundBreite: 0.95, offen: 0.8 },
    oben: { art: 'hemd', farbe: WEISS, knoepfe: 0x2f6fd8, aermel: 'kurz' }, unten: { art: 'kurz', farbe: 0x2c3350 }, schuhe: { art: 'schuhe', farbe: 0x1e1e24 },
    ausdruck: 'grinsen', nach: (f) => umhang(f, { farbe: 0x2f6fd8, innen: 0x1c3a7a, bis: 470, weit: 0.8 }),
  },
  yonji: {                                                                         // Bruder (grün), Kind
    hoehe: 0.54, alter: 'kind', bau: 'kind', masse: { kopf: 1.3, schulter: 0.9, brust: 0.86, hals: 0.7 }, haut: 0xf3cba6, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'tolle', farbe: 0x3fae4c, koteletten: false },                                // Tolle (hochgekämmte Haarwelle), kein Topfschnitt
    gesicht: { augen: 'gross', augenGroesse: 1.2, augenY: -12, abstand: 36, iris: 0x1c5a2a, brauen: 'kringel_gegen', braueFarbe: 0x141214, nase: 'punkt', mundBreite: 1.0, offen: 0.8 },
    oben: { art: 'hemd', farbe: WEISS, knoepfe: 0x3fae4c, aermel: 'kurz' }, unten: { art: 'kurz', farbe: 0x2c3350 }, schuhe: { art: 'schuhe', farbe: 0x1e1e24 },
    ausdruck: 'grinsen', nach: (f) => umhang(f, { farbe: 0x3fae4c, innen: 0x1c5a2a, bis: 470, weit: 0.8 }),
  },
  reiju_kind: {                                                                    // Schwester als Kind: rosa lange Haare
    hoehe: 0.57, alter: 'kind', bau: 'kind', masse: { kopf: 1.3, schulter: 0.82, brust: 0.8, hals: 0.66 }, haut: 0xf5cfab, linien: 0, kopf: KIND_KOPF,
    frisur: { art: 'lang', farbe: 0xf08ab4, bis: 960, vornBis: 1060, ansatz: 'pony', pony: true, glanz: 0xfbd0e2 },
    gesicht: { augen: 'gross', augenGroesse: 1.25, augenY: -12, abstand: 36, iris: 0x4a6a9c, brauen: 'kringel_gegen', kringelX: 50, kringelR: 9.5, braueY: -5, braueFarbe: 0x141214, nase: 'punkt', mundBreite: 0.72, offen: 0.95, wimpern: true },
    oben: { art: 'kleid', farbe: 0xf6e8ee, kragen: 0xe0508a, saum: 0xe0508a, rock: { bis: 520, weit: 210, farbe: 0xf6e8ee, saum: 0xe0508a } },
    unten: { art: 'rock', farbe: 0xf6e8ee, bis: 520, weit: 210, saum: 0xe0508a }, schuhe: { art: 'schuhe', farbe: 0x8a2c50 },
    ausdruck: 'neutral',
  },
  sora: {                                                                          // Mutter: blond, lange Haare, krank, sanft (im Bett: pose('sitzen'), Decke baut die Szene)
    hoehe: 0.93, bau: 'weiblich', haut: 0xfbeee6, linien: 0, kopf: FRAU_KOPF,                 // sehr blass (krank)
    frisur: { art: 'lang', farbe: 0xf3d870, bis: 880, vornBis: 960, ansatz: 'scheitel', glanz: 0xfff4c0 },
    gesicht: { augen: 'gross', iris: 0x4a6a9c, brauen: 'weich', braueFarbe: 0xc9a23a, nase: 'klein', offen: 0.5, wimpern: true, lippen: 0xdcb4b0, wangen: false, augenringe: 0x8a78a8 },   // müde, halb gesenkte Lider, Augenringe, kein Wangenrot
    oben: { art: 'kleid', farbe: 0xdfe8f2, kragen: WEISS, saum: WEISS, rock: { bis: 130, farbe: 0xdfe8f2, saum: WEISS } },
    unten: { art: 'lang', farbe: 0xdfe8f2 }, schuhe: { art: 'sandalen', farbe: 0xc9b89a },
    ausdruck: 'laecheln',
  },
  jeff: {                                                                          // alter Koch: sehr hohe Kochmütze, langer geflochtener Schnurrbart, Kochjacke, Holzbein rechts. aendern: { marke: true } = Markenzeichen
    hoehe: 1.0, bau: 'normal', masse: { schulter: 1.0, brust: 1.0 }, haut: 0xe6b78c, linien: 3, kopf: { cw: 26, cy: 1276, jx: 78, jy: 1332 },
    frisur: { art: 'stachel', farbe: 0xe8c85a, len: 0.18, n: 11, pony: false },
    gesicht: { augen: 'scharf', iris: 0x3a3a30, brauen: 'buschig', braueFarbe: 0xc9a23a, nase: 'breit', offen: 0.66 },
    oben: { art: 'hemd', farbe: 0xf7f5ef, knoepfe: 0xf7f5ef, schulter: 0xf7f5ef }, unten: { art: 'lang', farbe: 0x3a4a6e }, schuhe: { art: 'schuhe', farbe: 0x2a2a2e },
    guertel: { art: 'schnalle', farbe: 0x3f6fb5, schnalle: 0xc9a23a, y0: 806, y1: 840 },
    ausdruck: 'ernst', nach: (f) => { kochjacke(f, { tuch: 0x3f6fb5, marke: !!f.satz.marke }); schnurrZopf(f); kochmuetze(f, { hoch: 330 }); holzbein(f, 'R'); },
  },
  jeff_pirat: {                                                                    // jünger, als Pirat „Rotfuß Jeff“: beide Beine, Kapitänsmantel, Piraten-Kopftuch (keine Kochmütze)
    hoehe: 1.02, bau: 'normal', masse: { schulter: 1.04, brust: 1.04, muskel: 1 }, haut: 0xe6b78c, linien: 1, kopf: { cw: 26, cy: 1276, jx: 78, jy: 1332 },
    frisur: { art: 'stachel', farbe: 0xe8c85a, len: 0.18, n: 11, pony: false },
    gesicht: { augen: 'scharf', iris: 0x3a3a30, brauen: 'buschig', braueFarbe: 0xc9a23a, nase: 'breit', offen: 0.72 },
    oben: { art: 'hemd', farbe: 0xf7f5ef, knoepfe: 0xc9a23a, schulter: 0xf7f5ef }, unten: { art: 'lang', farbe: 0x2a2c3a }, schuhe: { art: 'stiefel', farbe: 0x8a1c22 },
    guertel: { art: 'schnalle', farbe: 0x8a1c22, schnalle: 0xc9a23a, y0: 800, y1: 852 },
    ausdruck: 'grinsen', nach: (f) => { umhang(f, { farbe: 0x23263c, innen: 0x8a1c22, bis: 330, spange: 0xc9a23a }); schnurrZopf(f, { bis: 1130 }); kopftuch(f); },   // Pirat: rotes Kopftuch statt Kochmütze
  },
  jeff_mager: {                                                                    // auf dem Felsen: abgemagert, zerlumpt, rechtes Bein fehlt (Verband)
    hoehe: 1.02, bau: 'schmal', masse: { taille: 0.76, brust: 0.8, arm: 0.6, unterarm: 0.62, bein: 0.7 }, haut: 0xd9a87e, linien: 3, kopf: { cw: 22, cy: 1272, jx: 72, jy: 1328 },
    frisur: { art: 'stachel', farbe: 0xd9bc58, len: 0.3, n: 11, pony: false },
    gesicht: { augen: 'scharf', iris: 0x3a3a30, brauen: 'buschig', braueFarbe: 0xc9a23a, nase: 'breit', bart: 'stoppel', bartFarbe: 0xb9962e, offen: 0.6 },
    oben: { art: 'hemd', farbe: 0xcfc6ae, knoepfe: 0x8a7a5a, schulter: 0xcfc6ae, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x3a3c48 }, schuhe: { art: 'stiefel', farbe: 0x6a2a2a },
    ausdruck: 'ernst', nach: (f) => { eingefallen(f); zerlumpt(f); schnurrZopf(f, { bis: 1130 }); kochmuetze(f, { hoch: 210, farbe: 0xd9d2bc }); beinStumpf(f, 'R'); },
  },
  gin: {                                                                           // hungriger Pirat: Stirnband, eingefallen
    hoehe: 0.99, bau: 'schmal', masse: { taille: 0.8, arm: 0.66, unterarm: 0.7 }, haut: 0xd9b08a, linien: 3, kopf: { cw: 20, cy: 1270, jx: 70, jy: 1326 },
    frisur: { art: 'stachel', farbe: 0x2a2a30, len: 0.3, n: 13, pony: false },
    gesicht: { augen: 'scharf', iris: 0x2a2a20, brauen: 'duenn', nase: 'linie', bart: 'stoppel', offen: 0.6 },
    oben: { art: 'hemd', farbe: 0x7f8794, knoepfe: 0x4a4e5a, schulter: 0x6a7080 }, unten: { art: 'lang', farbe: 0x3a3c48 }, schuhe: { art: 'schuhe', farbe: 0x2a2a2e },
    guertel: { art: 'schnalle', farbe: 0x4a3626, schnalle: 0xb9bcc4, y0: 806, y1: 840 },
    ausdruck: 'ernst', nach: (f) => { eingefallen(f); stirnband(f); },
  },
  koch_a: {                                                                        // Baratie-Koch Typ 1: groß und breit, Stoppelbart, kurze Ärmel. aendern: { marke: true } = Markenzeichen auf der Jacke
    hoehe: 1.06, bau: 'muskuloes', masse: { muskel: 1, taille: 1.08 }, haut: 0xdcaa80, linien: 2, kopf: { cw: 30, cy: 1276, jx: 80, jy: 1332 },
    frisur: { art: 'stachel', farbe: 0x4a3626, len: 0.16, n: 11, pony: false },
    gesicht: { augen: 'scharf', iris: 0x2a2a20, brauen: 'dick', braueFarbe: 0x3a2a1e, nase: 'breit', bart: 'stoppel', offen: 0.74, mundBreite: 1.15 },
    oben: { art: 'hemd', farbe: 0xf7f5ef, knoepfe: 0xf7f5ef, schulter: 0xf7f5ef, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x34363f }, schuhe: { art: 'schuhe', farbe: 0x2a2a2e },
    guertel: { art: 'knoten', farbe: 0xe8e2d0, y0: 812, y1: 850 },
    ausdruck: 'grinsen', nach: (f) => { kochjacke(f, { tuch: 0xc0392b, marke: !!f.satz.marke }); kochmuetze(f, { hoch: 150 }); },
  },
  koch_b: {                                                                        // Baratie-Koch Typ 2: schmal, Schnurrbart, runde Brille
    hoehe: 0.97, bau: 'schmal', haut: 0xf1caa4, linien: 1, kopf: { cw: 20, cy: 1278, jx: 72, jy: 1328, kinn: 'weich' },
    frisur: { art: 'stachel', farbe: 0x1c1c22, len: 0.2, n: 11, pony: false },
    gesicht: { augen: 'rund', brauen: 'duenn', nase: 'spitz', bart: 'schnurr', bartFarbe: 0x1c1c22, brille: 'rund', offen: 0.86 },
    oben: { art: 'hemd', farbe: 0xf7f5ef, knoepfe: 0xf7f5ef, schulter: 0xf7f5ef }, unten: { art: 'lang', farbe: 0x34363f }, schuhe: { art: 'schuhe', farbe: 0x2a2a2e },
    ausdruck: 'neutral', nach: (f) => { kochjacke(f, { tuch: 0x2f8a5a, marke: !!f.satz.marke }); kochmuetze(f, { hoch: 200 }); },
  },
  jabra: {                                                                         // Wolfsmensch (CP9): Fell, Wolfskopf mit Schnauze und Ohren, Schwanz, langer Zopf
    hoehe: 1.16, alter: 'gross', bau: 'muskuloes', masse: { muskel: 2, schulter: 1.34, brust: 1.3, taille: 1.04, huefte: 1.06, arm: 1.42, unterarm: 1.36, hand: 1.18, bein: 1.16, hals: 1.2 }, haut: 0xc9a27e, linien: 2, kopf: { cw: 26, cy: 1276, jx: 80, jy: 1332 },
    frisur: { art: 'zopf', farbe: 0x1c1c22, bis: 1000, band: 0xd9b24a, geflochten: true, koteletten: false },
    gesicht: { augen: 'falke', iris: 0xf2c81e, brauen: 'dick', braueFarbe: 0x1c1c22, nase: 'klein', offen: 0.7 },
    oben: { art: 'weste', farbe: 0x1e1e24, innen: 0x34363f, knoepfe: 0xd9b24a, muskel: 2, bis: 846 }, unten: { art: 'lang', farbe: 0x1e1e24 }, schuhe: { art: 'sandalen', farbe: 0x3a2a22 },
    guertel: { art: 'schnalle', farbe: 0x8a1c22, schnalle: 0xd9b24a, y0: 806, y1: 846 },
    ausdruck: 'wuetend', nach: (f) => wolf(f),
  },
  pudding: {                                                                       // Braut: braune lange Zöpfe, Hochzeitskleid, Schleier
    hoehe: 0.9, bau: 'weiblich', haut: 0xf5cfab, linien: 0, kopf: FRAU_KOPF,
    frisur: { art: 'zoepfe', farbe: 0x8a5a36, band: 0xf4f1ea, glieder: 11, lang: 470, ansatz: 'pony' },
    gesicht: { augen: 'gross', iris: 0x6a4a2a, brauen: 'weich', braueFarbe: 0x6a4a2a, nase: 'klein', offen: 0.92, wimpern: true, lippen: 0xe0607a },
    oben: { art: 'kleid', farbe: 0xfbf8f4, kragen: 0xf1dfe6, saum: 0xf1dfe6, rock: { bis: 110, farbe: 0xfbf8f4, saum: 0xf1dfe6 } },
    guertel: { art: 'obi', farbe: 0xf1dfe6, kordel: 0xd9a63e, y0: 810, y1: 870 },
    unten: { art: 'lang', farbe: 0xfbf8f4 }, schuhe: { art: 'schuhe', farbe: 0xf1dfe6 },
    ausdruck: 'laecheln', nach: (f) => { brautkleid(f); schleier(f); },
  },
};

export const NAMEN = Object.keys(BESETZUNG);
export const POSEN = POSEN_NAMEN, GESICHTER = GESICHTER_NAMEN;

/** Figur aus der Besetzungsliste bauen. aendern = einzelne Werte des Satzes überschreiben (z. B. { ausdruck: 'weinen' }). */
export function erstelle(name, stil, { x = 540, y = 230, massstab = 1, aendern = null, outfit = null } = {}) {
  if (name === 'nami' && (outfit === 'spaet' || outfit === 'nachher' || outfit === 'heute')) name = 'nami_spaet';   // Nami nach dem Zeitsprung (Standard = früh, kurze Haare)
  if (name === 'ruffy' && aendern && (aendern.zeit === 'nachher' || aendern.zeit === 'heute')) name = 'ruffy_heute';   // Ruffy nach dem Zeitsprung (Standard bleibt das alte Aussehen)
  const satz = BESETZUNG[name];
  if (!satz) throw new Error(`besetzung.js: Figur „${name}“ gibt es nicht. Vorhanden: ${NAMEN.join(', ')}`);
  const fig = erstellePerson(stil, aendern ? { ...satz, ...aendern } : satz, { x, y, massstab });
  const S2 = aendern ? { ...satz, ...aendern } : satz;
  if (S2.nach) { S2.nach(fig); fig.pose(S2.pose ?? 'stehen'); fig.gesicht(S2.ausdruck ?? 'neutral'); fig.aktualisiere(); }   // Zusatzteile (zusatz.js)
  fig.name = name;
  return fig;
}
