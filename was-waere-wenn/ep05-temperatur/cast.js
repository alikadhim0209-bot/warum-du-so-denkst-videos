// Figuren der Folge 5 "Temperatur". Hauptfiguren wie in Folge 1, dazu Kleidung nach REGIE.md 2.9.
// voice = Sprecher im Skript. Feld e5 = Zusaetze, die nur H.A / H.kleid (shots3d/_h.js) zeichnet (Schals, Bund, Loch, Kueken, Schnee ...).
// Darum Figuren dieser Folge immer mit H.A(k, name, welt, blick, {...}) aufstellen, nicht direkt mit k.actor.
// NAMEN
//  DU      du13 Hoodie | du13s Sommer | du13b Badesachen | du13n Schlafanzug | du13w offene Winterjacke | du13h Aermel hochgeschoben | du13nass nasses Hemd
//          du1f Baby mit Fieberwangen | du1 Baby gesund | du1h Baby mit Laetzchen (Hochstuhl)
//  PAPA    papa Hemd, Handschuhe heil | papal Loch | papaj Jacke heil | papajl Jacke, Loch | papaski dicke Skihandschuhe | papast Sturm, blosse blaue Haende
//          papablau Hemd, blaue Haende | papajuli kurze Aermel, blaue Unterarme | papa0 vor 13 Jahren warm | papa0b mit blauer Hand | papa3 drei Jacken (Loch) | papa3b drei Jacken, damals
//  MAMA    mama Kleid | mamas Sommer | mamab Bademantel | mamaw Wintermantel | mama0 vor 13 Jahren
//  JULE    jule drei Schals | julew Wintermantel, drei | julew4 | julew5 | juleb Badesachen | julebl mit Locken
//  BRANDT  brandt | brandtl lockiger Schnauzer | brandtn Neopren | brandtk acht Kueken | brandtkw dazu vier Waermflaschen
//  BECKER  becker Sonnenhut | beckerw Wintermantel | beckerh ohne Hut
//  weitere aerztin, verkaeufer, verkaeuferb (falscher Bart), polizist, busfahrer, frau, mann, postbote, fw1, fw2, opa
//  Klasse  k1..k10 Alltag | b1..b10 Badesachen | l1..l10 Badesachen mit Locken | e1..e10 Schlittschuhe     (gleiche Zahl = gleiches Kind)
//  Menge   s1..s12 Badehose/Badeanzug | m1..m16 Wintermantel (auch die Haltestelle) | es1..es3, em1..em3 Eltern mit Kind auf dem Arm
const DU = { voice: 'DU', free: true, hair: 'wirbel', hairC: '#7a3b1e', skin: '#e9b48a', iris: '#3f8f6b', nose: 'knopf', freckles: 1, bags: .55, plaster: [-74, 66], ears: 1.12, headS: [.97, 1.03], outfit: 'hoodie', top: '#1f9d8f', cord: '#ffe08a', pattern: 'band', top2: '#ffcf4a', pants: '#3b3f63', shoes: '#ff7a3d', seed: 1 };
const JULE = { voice: 'JULE', skin: '#b87a50', iris: '#4a2a18', nose: 'breit', lash: 1, lips: '#a0553f', earring: 1, hairC: '#35203f', hair: 'ponytail', tieC: '#ffd23e', outfit: 'tshirt', top: '#ffffff', pattern: 'stripes', top2: '#6fd0c4', pants: '#2f9fb5', shoes: '#ffffff', build: 'teen', h: 1.56, seed: 6 };
const MAMA = { voice: 'MAMA', build: 'woman', lash: 1, hair: 'bun', hairC: '#8a4a26', skin: '#edbd95', iris: '#3f8f6b', nose: 'lang', bags: .8, wrinkles: .5, noForehead: 1, freckles: 1, lips: '#d4697a', outfit: 'dress', top: '#e2557a', shoes: '#7a2f5a', seed: 4 };
const PAPA = { voice: 'PAPA', build: 'adult', hair: 'short', hairC: '#5a3320', stubble: 1, skin: '#d3a487', iris: '#6b4a2c', nose: 'haken', bags: 1, wrinkles: .5, ears: 1.2, headS: [.98, 1.05], outfit: 'shirt', pattern: 'plaid', top: '#a8442f', pants: '#5a4b6e', shoes: '#4a2f22', belly: .08, seed: 5 };
const OPA = { voice: 'OPA', build: 'old', old: 1, hair: 'oldpart', hairC: '#dfe3ee', stache: 'big', stacheC: '#dfe3ee', outfit: 'cardigan', top: '#2f8f6b', top2: '#fff3d6', pants: '#6b5a4b', shoes: '#7a4a2b', glasses: 'round', glassC: '#c98a3a', skin: '#efc3a2', iris: '#5f86b8', nose: 'rund', noseC: '#e79b86', bags: 1, wrinkles: 1, ears: 1.35, mole: [92, 34], headS: [.96, 1.05], seed: 3 };
const WOLLE = '#8f97a3', BUND = '#a8442f', BLAU = '#a9c9ee', NACKT = .704; // Hand in eigener Farbe, aber normaler Groesse: handschuh + handS NACKT
const fuss = h => ({ shoes: h, sole: '#c98f6a', zehen: 1 });

// ---------- Zeichnungen auf der Brust ----------
const guertel = f => (c, r) => { c.save(); c.translate(0, 40); r.shape(c, r.rr(-78, -13, 156, 26, 8), f, { lw: 6, shW: 8 }); r.shape(c, r.rr(8, 6, 18, 56, 6), f, { lw: 6, shW: 6 }); r.shape(c, r.rr(-14, -16, 28, 32, 9), f, { lw: 6, shW: 6 }); c.restore(); };
const offen = (innen, streifen, w = 40) => (c, r) => { // offene Jacke: Streifen vom Kragen bis zum Saum zeigt, was darunter ist
  r.shape(c, r.poly([[-w * .8, -130], [w * .8, -130], [w * 1.12, 150], [-w * 1.12, 150]]), innen, { lw: 7, shW: 10 }); if (streifen) { c.fillStyle = r.col(streifen); c.fillRect(-w * .86, -4, w * 1.72, 34); } for (const d of [-1, 1]) r.line(c, [[d * w * .92, -128], [d * w * 1.24, 150]], 5, '#ffd23e'); };
const jacke = (c, r) => { offen('#a8442f', null, 24)(c, r); for (const d of [-1, 1]) { r.shape(c, r.rr(d * 62 - 24, 14, 48, 44, 6), '#66738f', { lw: 5, shW: 6 }); r.line(c, [[d * 62 - 24, 26], [d * 62 + 24, 26]], 4); } };
const stoppuhr = (c, r) => { r.line(c, [[-34, -120], [0, 14], [34, -120]], 5, '#ffd23e'); r.shape(c, r.ell(0, 26, 19), '#dfe5ee', { lw: 5, shW: 6 }); r.shape(c, r.ell(0, 26, 12), '#ffffff', { lw: 3, sh: false }); r.line(c, [[0, 26], [5, 18]], 3); };
const neo = (c, r) => { r.line(c, [[0, -130], [0, 30]], 7, '#ffb52e'); for (const d of [-1, 1]) r.line(c, [[d * 60, -120], [d * 74, 20], [d * 52, 120]], 15, '#3f8fd0'); };
const post = (c, r) => { r.shape(c, r.rr(-66, -74, 44, 30, 5), '#ffd23e', { lw: 5, sh: false }); r.line(c, [[-60, -70], [-44, -56], [-28, -70]], 4); r.line(c, [[70, -110], [-50, 90]], 15, '#ffd23e'); };
const reflex = (c, r) => { for (const y of [-30, 34]) { c.fillStyle = r.col('#f2f7c0'); c.fillRect(-160, y, 320, 20); } };
const latz = (c, r) => { r.shape(c, p => { p.moveTo(-36, -52); p.lineTo(36, -52); p.quadraticCurveTo(48, 30, 0, 30); p.quadraticCurveTo(-48, 30, -36, -52); p.closePath(); }, '#fff6dc', { lw: 5, shW: 6 }); r.shape(c, r.ell(8, -4, 10, 7), '#e8853c', { lw: 0.01, sh: false }); };

const C = {};
// ---------- DU ----------
C.du13 = { ...DU, build: 'teen', h: 1.58 };
C.du13s = { ...C.du13, outfit: 'tshirt', pattern: 'band', top: '#22b3a2', short: 1, shorts: 1, pants: '#4a5488', cord: undefined };
C.du13b = { ...C.du13, outfit: 'tshirt', pattern: undefined, top: '#22b3a2', short: 1, shorts: 1, pants: '#27386f', cord: undefined, ...fuss(DU.skin) };
C.du13n = { ...C.du13, outfit: 'tshirt', pattern: undefined, top: '#3fbdac', cuff: '#ffcf4a', pants: '#3fbdac', cord: undefined, ...fuss(DU.skin), e5: { bund: '#ffcf4a', kragen: '#ffcf4a' } };
C.du13w = { ...C.du13, outfit: 'cardigan', pattern: undefined, top: '#3f4f8c', top2: '#1f9d8f', btn: '#3f4f8c', badge: offen('#1f9d8f', '#ffcf4a'), e5: { kapuze: '#1f9d8f' } };
C.du13h = { ...C.du13, e5: { unterarm: 'haut' } };
C.du13nass = { ...C.du13, outfit: 'shirt', pattern: 'stripes', top: '#e6eff6', top2: '#c3dbee', collar: '#f4f8fb', cuff: '#1f9d8f', e5: { kapuze: '#1f9d8f', nass: 1 } };
C.du1 = { ...DU, bags: 0, plaster: undefined, build: 'baby', cord: undefined, shoes: '#ffffff' };
C.du1f = { ...C.du1, outfit: 'tshirt', pattern: 'dots', top: '#cfeee6', top2: '#ffcf4a', pants: '#cfeee6', skin: '#f0ab8c', blush: 1, e5: { fieber: 1 } };
C.du1h = { ...C.du1, badge: latz };

// ---------- Familie ----------
C.opa = { ...OPA };
C.papa = { ...PAPA, handschuh: WOLLE, e5: { bund: BUND } };
C.papal = { ...C.papa, e5: { bund: BUND, loch: 1 } };
const JACKE = { outfit: 'cardigan', pattern: undefined, top: '#55617a', top2: '#a8442f', btn: '#55617a', badge: jacke };
C.papaj = { ...C.papa, ...JACKE };
C.papajl = { ...C.papal, ...JACKE };
C.papaski = { ...PAPA, outfit: 'coat', pattern: undefined, top: '#7a5a48', collar: '#c9a27c', handschuh: '#3d5a80', handS: 1.16, e5: { bund: '#2c4364', schals: ['#a8442f'] } };
C.papast = { ...PAPA, ...JACKE, handschuh: BLAU, handS: NACKT, e5: { unterarm: BLAU, schnee: 1, blau: 1 } };
C.papablau = { ...PAPA, handschuh: BLAU, handS: NACKT, e5: { unterarm: BLAU, blau: 1 } };
C.papajuli = { ...PAPA, handschuh: BLAU, handS: NACKT, e5: { unterarm: BLAU, unterarmL: 1.16, blau: 1 } };
const JUNG = { bags: .3, wrinkles: 0, stubble: 0, belly: 0, hair: 'messy', skin: '#dca37a', top: '#c9573d' };
C.papa0 = { ...PAPA, ...JUNG };
C.papa0b = { ...C.papa0, skin: '#d3a487', handschuh: BLAU, handS: NACKT, e5: { blau: 1 } };
const DREI = { dims: { tw: 236, aw: 82 }, pattern: undefined, outfit: 'cardigan', top: '#55617a', top2: '#a8442f', btn: '#ffd23e' };
C.papa3 = { ...C.papal, ...DREI, handS: .7, e5: { bund: BUND, loch: 1, jacken: 3 } };
C.papa3b = { ...C.papa0, ...DREI, skin: '#d3a487', handschuh: WOLLE, handS: .7, e5: { bund: BUND, jacken: 3 } };
C.mama = { ...MAMA };
C.mamas = { ...MAMA, short: 1, pattern: 'dots', top2: '#ffd9e6', shoes: '#ffcf4a', glasses: 'sun' };
C.mamab = { ...MAMA, outfit: 'coat', top: '#f29ab0', collar: '#fbc4d2', badge: guertel('#d4697a'), pants: '#edbd95', shoes: '#fff0f4', bags: 1.2 };
C.mamaw = { ...MAMA, outfit: 'coat', top: '#a63f6c', collar: '#f6d9c4', btn: '#ffe2a8', pants: '#5a3f5a', hat: 'beanie', hatC: '#e2557a', bommel: 28, e5: { schals: ['#ffcf4a'] } };
C.mama0 = { ...MAMA, bags: .3, wrinkles: 0, hair: 'bob' };
const SCHAL = ['#e2453a', '#ffcf4a', '#6a5bd0', '#4fae6a', '#ff8fb0'];
C.jule = { ...JULE, e5: { schals: SCHAL.slice(0, 3) } };
const JW = { ...JULE, outfit: 'coat', pattern: undefined, top: '#2f8fb0', collar: '#bfe6e2', btn: '#ffd23e', pants: '#35406e', shoes: '#8a4f3a' };
C.julew = { ...JW, e5: { schals: SCHAL.slice(0, 3) } }; C.julew4 = { ...JW, e5: { schals: SCHAL.slice(0, 4) } }; C.julew5 = { ...JW, e5: { schals: SCHAL } };
C.juleb = { ...JULE, hair: 'buzz', outfit: 'tshirt', pattern: 'stripes', short: 1, shorts: 1, pants: '#2f7f95', ...fuss(JULE.skin), sole: '#8f5a38', e5: { kappe: '#ffd23e', schals: ['#e2453a'] } };
C.julebl = { ...C.juleb, e5: { ...C.juleb.e5, locken: '#35203f' } };

// ---------- Sprechrollen ----------
const BRANDT = { skin: '#e8a582', nose: 'breit', noseC: '#dd7f66', bags: .8, wrinkles: .5, stubble: 1, headS: [1.05, .98], voice: 'BRANDT', build: 'big', hair: 'buzz', hairC: '#3a2a20', stache: 'big', outfit: 'track', top: '#2e9e57', pants: '#2e9e57', whistle: 1, hat: 'cap', hatC: '#ffffff', shoes: '#ffffff', seed: 7 };
C.brandt = { ...BRANDT, badge: stoppuhr };
C.brandtl = { ...C.brandt, e5: { schnurrlocken: 1 } };
C.brandtn = { ...BRANDT, outfit: 'neo', whistle: 0, hat: undefined, top: '#26304e', pants: '#26304e', cuff: '#3f8fd0', badge: neo, shoes: '#1d2440', sole: '#3f8fd0' };
C.brandtk = { ...BRANDT, whistle: 0, e5: { kueken: 8 } };
C.brandtkw = { ...C.brandtk, dims: { tw: 372, th: 268 }, e5: { kueken: 8, flaschen: 1 } };
const BECKER = { skin: '#f3cdb4', nose: 'haken', mole: [-88, 62], bags: 1, lips: '#c94f6d', iris: '#6a5a8c', voice: 'BECKER', build: 'woman', h: 1.6, old: 1, hair: 'curly', hairC: '#c9b6e6', glasses: 'square', glassC: '#e23b7a', outfit: 'cardigan', top: '#a56bd6', top2: '#ffe9f2', pants: '#6a5a8c', hunch: 5, shoes: '#5a3f7a', seed: 8 };
C.beckerh = { ...BECKER };
C.becker = { ...BECKER, e5: { sonnenhut: '#f3dfa0', hutband: '#a56bd6' } };
C.beckerw = { ...BECKER, outfit: 'coat', top: '#7d4fae', collar: '#e9dcf7', btn: '#ffe9f2', hat: 'beanie', hatC: '#a56bd6', bommel: 30, e5: { schals: ['#ffe9f2'] } };
C.aerztin = { skin: '#c98f66', nose: 'lang', bags: .8, iris: '#4a2a18', lips: '#a34b4b', mole: [58, 92], voice: 'AERZTIN', build: 'woman', lash: 1, hair: 'bob', hairC: '#2f2350', glasses: 'square', glassC: '#3fb7a5', outfit: 'coat', top: '#ffffff', pants: '#5aa9c9', shoes: '#ffffff', seed: 13 };
C.verkaeufer = { skin: '#f0c9a8', nose: 'lang', bags: .6, wrinkles: .4, headS: [.92, 1.08], voice: 'VERKAEUFER', build: 'adult', hair: 'curly', hairC: '#2f2350', stache: 'small', outfit: 'apron', top: '#7b4fc0', apron: '#f8e3a0', pants: '#4a3a78', shoes: '#2b2248', seed: 11, e5: { waffel: '#d9a94a' } };
C.verkaeuferb = { ...C.verkaeufer, stache: 'big', beard: 1, stacheC: '#d9772e', e5: { waffel: '#d9a94a', bartband: 1 } };
C.polizist = { skin: '#e2a67f', nose: 'rund', bags: .9, wrinkles: .5, scar: 1, headS: [1.04, 1], voice: 'POLIZIST', build: 'big', h: 1.9, hair: 'short', hairC: '#3a2a20', stache: 'big', hat: 'police', hatC: '#2f56b0', outfit: 'uniform', top: '#3f6fd0', pants: '#26315e', shoes: '#1c1c3a', seed: 12 };
C.busfahrer = { skin: '#8a5636', nose: 'breit', stache: 'big', stacheC: '#2a1a14', bags: 1.8, wrinkles: .6, build: 'adult', hair: 'buzz', hairC: '#444444', hat: 'flat', hatC: '#33508f', outfit: 'shirt', top: '#9fc3ea', pants: '#33508f', seed: 21 };
C.frau = { build: 'woman', h: 1.7, hair: 'bob', hairC: '#c9702b', skin: '#f3cdb0', iris: '#5f86b8', nose: 'knopf', lash: 1, lips: '#c2566a', bags: .8, outfit: 'coat', top: '#d9a03a', collar: '#fff0cf', pants: '#5a3f4a', shoes: '#5a3a2a', seed: 41, e5: { schals: ['#3f7f8f'] } };
C.mann = { build: 'fat', h: 1.76, hair: 'bald', hairC: '#6a5a50', skin: '#e2a67f', iris: '#4a3a2a', nose: 'rund', stache: 'big', stacheC: '#6a5a50', bags: 1.2, wrinkles: .8, hat: 'flat', hatC: '#5a6a4a', outfit: 'coat', top: '#5f6f56', collar: '#8f9f80', pants: '#4a4a55', shoes: '#3a2a24', seed: 42 };
C.postbote = { build: 'adult', h: 1.82, hair: 'side', hairC: '#3a2a20', skin: '#9a6440', iris: '#2f1a10', nose: 'breit', bags: .6, hat: 'cap', hatC: '#ffd23e', outfit: 'cardigan', top: '#2f4f8a', top2: '#ffd23e', btn: '#ffd23e', badge: post, pants: '#2f3f63', shoes: '#2b2a3a', seed: 43 };
const FW = { build: 'adult', outfit: 'cardigan', top: '#c0392b', top2: '#2b2a4a', btn: '#f2f7c0', badge: reflex, pants: '#2b2a4a', shoes: '#1d1830', hat: 'fire', hatC: '#e8453c', handschuh: '#3a3550', handS: .85 };
C.fw1 = { ...FW, h: 1.86, hair: 'short', hairC: '#c98a3a', stache: 'big', skin: '#f0c3a0', nose: 'rund', bags: .9, wrinkles: .4, seed: 44 };
C.fw2 = { ...FW, build: 'woman', h: 1.74, hair: 'ponytail', hairC: '#2a1a16', skin: '#7d4c30', iris: '#2f1a10', nose: 'breit', lash: 1, seed: 45 };

// ---------- Klasse: gleiche Zahl = gleiches Kind ----------
const KIND = [
  { hair: 'short', hairC: '#3a2a20', skin: '#c98a5f', nose: 'breit', f: '#e8553c', g: '#ff8a5a' }, { hair: 'ponytail', hairC: '#d8a040', skin: '#f4c8a8', lash: 1, m: 1, freckles: 1, f: '#8a6fd0', g: '#c5b3f2' },
  { hair: 'bowl', hairC: '#1f1a24', skin: '#edc39a', f: '#4fa84f', g: '#9fd890' }, { hair: 'bob', hairC: '#a34a2a', skin: '#f6d2ba', lash: 1, m: 1, freckles: 1, f: '#e2557a', g: '#ffc0d0' },
  { hair: 'messy', hairC: '#e0b04a', skin: '#f3cdb0', nose: 'lang', f: '#3f7fd1', g: '#a8cdf4' }, { hair: 'bun', hairC: '#2a1a16', skin: '#7a4c34', nose: 'breit', iris: '#2f1a10', lash: 1, m: 1, f: '#ffb52e', g: '#fff0c0' },
  { hair: 'side', hairC: '#6b3b22', skin: '#e9b48a', glasses: 'round', glassC: '#3f6fb0', f: '#5a6a8a', g: '#cfd8e8' }, { hair: 'pigtails', hairC: '#5a3320', skin: '#dca37a', lash: 1, m: 1, tieC: '#ff5d73', f: '#2fa08f', g: '#a6e6da' },
  { hair: 'buzz', hairC: '#2f2350', skin: '#9a6440', nose: 'breit', iris: '#2f1a10', f: '#d1772f', g: '#ffd9a8' }, { hair: 'side', hairC: '#c9702b', skin: '#f6d2b8', nose: 'rund', lash: 1, m: 1, f: '#4a8fd8', g: '#d6ebff' }];
const teen = i => ({ build: i % 3 === 0 ? 'kid' : 'teen', h: [1.52, 1.6, 1.46, 1.62, 1.56, 1.5, 1.66, 1.48, 1.58, 1.54][i], bags: [0, .3, 0, .4][i % 4], ears: 1 + (i % 4) * .1, seed: 60 + i });
KIND.forEach(({ f, g, m, ...o }, i) => {
  const n = i + 1, a = { ...o, ...teen(i) };
  C['k' + n] = { ...a, outfit: ['tshirt', 'hoodie', 'shirt', 'cardigan'][i % 4], top: f, top2: g, pattern: [undefined, 'band', undefined, undefined, 'stripes', 'dots'][i % 6], pants: ['#3f5a8a', '#4a4a6a', '#5a4a3a', '#7a4a6a', '#3a4a5a'][i % 5], shoes: ['#ffffff', '#e8453c', '#ffd23e'][i % 3] };
  const bad = m ? { outfit: 'bad', top: f, pattern: i % 4 === 1 ? 'dots' : undefined, top2: g, sleeve: o.skin, pants: f } : { outfit: 'bad', top: i % 4 === 2 ? g : o.skin, sleeve: i % 4 === 2 ? undefined : o.skin, pants: f };
  C['b' + n] = { ...a, ...bad, short: 1, shorts: 1, ...fuss(o.skin), sole: '#a8704c' };
  C['l' + n] = { ...C['b' + n], hair: 'curly' };
  C['e' + n] = { ...a, outfit: i % 2 ? 'cardigan' : 'hoodie', top: f, top2: g, pants: '#3f4a6e', shoes: '#ffffff', sole: '#8fa3bd', hat: i % 3 ? 'beanie' : undefined, hatC: g, bommel: i % 3 ? 26 : undefined, e5: { schals: [g] } };
});

// ---------- Menge ----------
const HA = ['short', 'bob', 'curly', 'side', 'tuft', 'bald', 'messy', 'ponytail', 'bowl', 'bun', 'buzz', 'oldpart'], HC = ['#5a3320', '#2f2350', '#c9702b', '#e0b04a', '#8a4a26', '#b9bdd0', '#a8442f'], HT = ['#f3cdb0', '#b87a50', '#e9b48a', '#7d4c30', '#f6d2b8', '#dca37a', '#9a6440'];
const MF = ['#8a4a5a', '#3f6f8f', '#6a7a4a', '#c98a3a', '#5a4f8a', '#b8553f', '#3f7f6f', '#7a5a48', '#a86a9a', '#4a5a72', '#d0a04a', '#8f3f3f', '#5f8fb0', '#6b5a7a', '#4f7f4f', '#c0708a'], BF = ['#e8453c', '#ffb52e', '#3f7fd1', '#4fae6a', '#c58bff', '#ff8a5a', '#2fa08f', '#e2557a', '#5a6fd0', '#ffd23e', '#4db4ff', '#8a4fae'];
const leute = i => { const w = i % 2, h = HA[(i * 7) % 12]; return { build: i % 7 === 3 ? 'big' : i % 6 === 4 ? 'fat' : i % 8 === 5 ? 'old' : w ? 'woman' : 'adult', lash: w, hair: w && ['bald', 'buzz', 'oldpart'].includes(h) ? 'bob' : h, hairC: HC[(i * 5) % 7], skin: HT[(i * 4) % 7], nose: ['knopf', 'rund', 'lang', 'breit', 'haken'][(i * 3) % 5], iris: ['#6b4a2c', '#5f86b8', '#3f8f6b', '#3a2014'][i % 4], bags: [0, .7, 1, .4][(i * 3) % 4], wrinkles: [0, .5, 1][i % 3], stache: !w && i % 4 === 0 ? 'big' : undefined, beard: !w && i % 6 === 2 ? 1 : 0, stubble: !w && i % 3 ? 1 : 0, glasses: i % 6 === 1 ? 'round' : undefined, ears: 1 + (i % 4) * .1, headS: [[1, 1], [.94, 1.05], [1.04, .98]][i % 3], lips: w ? '#c2566a' : undefined, seed: 80 + i }; };
for (let i = 1; i <= 16; i++) { const p = leute(i); C['m' + i] = { ...p, outfit: 'coat', top: MF[i - 1], collar: ['#f3e2c8', '#d8dfe8', '#c9a27c'][i % 3], pants: ['#3f3f5a', '#5a4a3f', '#4a4f5a'][i % 3], shoes: ['#4a2f22', '#2b2a3a', '#6a4a3a'][i % 3], hat: i % 3 === 0 ? undefined : i % 5 === 2 ? 'flat' : 'beanie', hatC: MF[(i + 6) % 16], bommel: i % 3 && i % 5 !== 2 ? 26 : undefined, e5: i % 4 === 3 ? undefined : { schals: [BF[(i * 5) % 12]] } }; }
for (let i = 1; i <= 12; i++) { const p = leute(i + 2), w = p.lash; C['s' + i] = { ...p, glasses: i % 4 === 1 ? 'sun' : p.glasses, outfit: 'bad', top: w ? BF[i - 1] : p.skin, sleeve: p.skin, pattern: w && i % 4 === 2 ? 'dots' : undefined, top2: '#ffffff', pants: BF[i - 1], short: 1, shorts: 1, belly: p.build === 'fat' ? .2 : .06, ...fuss(p.skin), sole: '#a8704c' }; }
const KLEIN = { build: 'toddler', h: .95 };
C.tk1 = { ...KLEIN, hair: 'bowl', hairC: '#8a4a26', skin: '#f3cdb0', outfit: 'tshirt', top: '#ff8a7a', pants: '#3f7fd1', shoes: '#ffd23e', seed: 101 };
C.tk2 = { ...KLEIN, hair: 'pigtails', hairC: '#e0b04a', skin: '#f6d2b8', lash: 1, outfit: 'dress', top: '#c58bff', shoes: '#ffffff', seed: 102 };
C.tk3 = { ...KLEIN, hair: 'curly', hairC: '#2f2350', skin: '#7d4c30', iris: '#2f1a10', nose: 'breit', outfit: 'tshirt', top: '#ffe08a', pants: '#e8553c', shoes: '#ffffff', seed: 103 };
for (let i = 1; i <= 3; i++) { C['es' + i] = { ...C['s' + [2, 5, 9][i - 1]], e5: { kind: 'tk' + i } }; C['em' + i] = { ...C['m' + [1, 6, 8][i - 1]], e5: { ...C['m' + [1, 6, 8][i - 1]].e5, kind: 'tk' + (4 - i) } }; }
module.exports = C;
