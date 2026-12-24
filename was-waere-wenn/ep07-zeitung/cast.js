// Figuren der Folge 7. Grundlage ist Folge 1; hier stehen nur Varianten und neue Figuren.
// voice = Sprechername im Skript: DU JULE PAPA MAMA OPA BRANDT BLEI KRANZ POLIZIST (N hat keine Figur).
// extra = Zusaetze, die nicht auf den Koerper gemalt werden koennen (Laub, Kohlenstaub, Bleistift, Pflaster, Tasche ...).
//         Sie erscheinen NUR, wenn die Figur ueber H.A / H.jule / H.du / H.kranz aus shots3d/_h.js gestellt wird (nicht mit nacktem k.actor).
//   extra-Schluessel: tasche, stift, pflaster 0..3, ringe 0..1, fussel, schwaerze, laub, kohle, kuppen, wickler, zahnb, pfeife, leine, loeffel, lose, kapuze
const { smooth } = require('../engine/rig.js');
const E1 = require('../ep01-ein-bein/cast.js');
const C = {}; for (const n in E1) C[n] = { ...E1[n], free: undefined };
const PETROL = '#1f9d8f', TUERKIS = '#6fd0c4';

// ---------- gemalte Teile auf dem Rumpf (Ursprung Brustmitte; wickeln sich mit) ----------
const guertel = f => (c, r) => { c.save(); c.translate(0, 40); r.shape(c, r.rr(-78, -13, 156, 26, 8), f, { lw: 6, shW: 8 }); r.shape(c, r.rr(8, 6, 18, 56, 6), f, { lw: 6, shW: 6 }); r.shape(c, r.rr(-14, -16, 28, 32, 9), f, { lw: 6, shW: 6 }); c.restore(); };
const schaerpe = hinten => (c, r) => { const s = hinten ? 1 : -1; r.shape(c, r.poly([[s * 92, -104], [s * 44, -110], [-s * 76, 72], [-s * 76, 128]]), '#e9b949', { lw: 7, shW: 12 }); if (!hinten) { c.save(); c.translate(6, 6); c.rotate(1.07); r.shape(c, r.ell(0, 0, 21, 21), '#fff3cf', { lw: 6, sh: false }); r.line(c, [[-9, 0], [-2, 8], [11, -8]], 6, '#b8792a'); c.restore(); } };
const kapuzeVorn = (c, r) => { // Kapuze unterm Kinn, Etikett am Kragen
  r.shape(c, smooth([[-66, -108], [0, -84], [66, -108], [60, -34], [30, 4], [0, 12], [-30, 4], [-60, -34]]), '#1b8c80', { lw: 8, shW: 18 }); r.line(c, [[-44, -78], [0, -34], [44, -78]], 7, '#14695f'); r.line(c, [[-34, -40], [0, -14], [34, -40]], 6, '#14695f');
  r.shape(c, r.rr(-17, -72, 34, 30, 3), '#ffffff', { lw: 5, sh: false }); r.line(c, [[-9, -62], [9, -62]], 4, '#e2453a'); r.line(c, [[-9, -53], [5, -53]], 4, '#8a90a6'); };
const beutelHinten = (c, r) => { r.shape(c, r.poly([[-40, 20], [40, 20], [58, 66], [-58, 66]]), '#1b8c80', { lw: 6, sh: false }); };
const falte = (c, r) => { r.line(c, [[-66, -92], [20, -30], [46, 66]], 6, 'rgba(120,90,60,.5)'); r.line(c, [[-60, 60], [60, 52]], 7, 'rgba(255,255,255,.9)'); r.line(c, [[-60, 78], [60, 70]], 7, 'rgba(255,255,255,.9)'); };
const traeger = (c, r) => { for (const d of [-1, 1]) { r.line(c, [[d * 62, -118], [d * 58, -34]], 24); r.line(c, [[d * 62, -118], [d * 58, -34]], 12, '#c9402f'); r.shape(c, r.rr(d * 58 - 11, -50, 22, 18, 4), '#f2c14a', { lw: 5, sh: false }); } };
const pyjama = (a, b, o = {}) => ({ outfit: 'tshirt', badge: undefined, ruecken: undefined, tie: undefined, whistle: undefined, cord: undefined, over: undefined, apron: undefined, backpack: undefined, short: undefined, shorts: undefined, belly: undefined, sleeve: undefined, pattern: 'stripes', top: a, top2: b, pants: a, longS: 1, ...o });
const barfuss = s => ({ shoes: s, sole: s, shoeC2: undefined });

// ---------- DU (Folge 1; geschlechtsneutral, 1,70 m) ----------
const DU = C.du14 = { ...E1.du14, free: undefined };
C.du14f = { ...DU, outfit: 'tshirt', cord: undefined, badge: kapuzeVorn, ruecken: beutelHinten };                       // 06: Hoodie falsch herum (Kapuze uebers Gesicht: H.du(..., { extra: { kapuze: 0..1 } }))
C.du14p = { ...DU, ...pyjama('#8a7fd6', '#aaa0ea'), ...barfuss(DU.skin) };                                              // Schlafanzug
C.du14n = { ...DU, pants: '#8a7fd6', shoeC2: '#ffffff', extra: { lose: 1 } };                                          // Hoodie ueber Schlafanzughose, offene Turnschuhe
C.du14s = { ...DU, badge: schaerpe(false), ruecken: schaerpe(true) };                                                    // Schaerpe
C.du14h = { ...DU, hair: 'bowl', hairC: '#54290f', outfit: 'dress', pattern: undefined, top: '#ffe7a6', cord: undefined, sleeve: DU.skin, cuff: DU.skin, tights: DU.skin, badge: falte, ...barfuss(DU.skin) }; // Handtuch, nasse Haare
C.du14w = { ...DU, hair: 'bowl', hairC: '#54290f', outfit: 'tshirt', pattern: undefined, top: DU.skin, sleeve: DU.skin, cuff: DU.skin, cord: undefined }; // nur fuer e7_wanne (bis zum Kinn im Schaum)

// ---------- JULE (Folge 1; dazu Jacke in Tuerkis, 1,56 m) ----------
const JULE = C.jule14 = { ...E1.jule14, free: undefined };
C.jule14z = { ...JULE, outfit: 'cardigan', pattern: undefined, top: TUERKIS, top2: '#ffffff', btn: '#ffffff', extra: { stift: 1 } };

// ---------- Herr Blei, Drucker ----------
C.blei = { voice: 'BLEI', build: 'fat', h: 1.55, old: 1, skin: '#efb894', nose: 'rund', noseC: '#e2836f', iris: '#4a5f86', bags: .7, wrinkles: 1, ears: 1.3, blush: .4, headS: [1.05, .97], hair: 'bald', hairC: '#c4c8d6', stache: 'small', stacheC: '#c4c8d6', hat: 'flat', hatC: '#2b3a67', outfit: 'apron', top: '#f4ead2', apron: '#2b3a67', badge: traeger, pants: '#6d5a48', shoes: '#4a2f22', seed: 61, extra: { kuppen: 1 } };
C.bleip = { ...C.blei, ...pyjama('#f4ead2', '#c9d6ea', { belly: .05 }), ...barfuss('#8a4f3a'), hat: 'nachtm', hatC: '#7f98c9', extra: { kuppen: 1, loeffel: 1 } };  // Denkbild 03

// ---------- Herr Brandt ----------
C.brandtlaub = { ...C.brandt, extra: { laub: 1 } };
C.brandtp = { ...C.brandt, ...pyjama('#2e9e57', '#5cc08a'), ...barfuss('#7a4a2b'), hat: undefined, extra: { pfeife: 1 } };

// ---------- Familie ----------
C.papak = { ...C.papa, extra: { kohle: 1 } };
C.papap = { ...C.papa, ...pyjama('#5f86b8', '#86a9d2'), ...barfuss('#8a5a3a') };
C.mamap = { ...C.mama, ...pyjama('#f29ab0', '#f9c3cf'), ...barfuss('#fff0f4') };
C.opasteht = { ...C.opasteht, shoes: '#a8573a' };  // Hausschuhe; steht mit legs 'stand' auf zwei Beinen, sitzt mit 'sit'

// ---------- Herr Kranz: lang, duenn, Regenmantel, Hut, Leine ----------
C.kranz = { voice: 'KRANZ', build: 'adult', h: 1.95, dims: { hr: 126, tw: 128, th: 232, leg: 268, arm: [122, 114], aw: 46, lw: 50 }, skin: '#ecc3a0', nose: 'lang', noseC: '#dd9a80', iris: '#5f7fa0', bags: 1.1, wrinkles: 1, ears: 1.25, hair: 'short', hairC: '#a9adba', stubble: 1, hat: 'melone', hatC: '#7a5636', outfit: 'coat', top: '#d9a321', collar: '#b98516', btn: '#7a5636', pants: '#5a5f78', shoes: '#5a3a26', headS: [.92, 1.08], hunch: 3, seed: 62, extra: { leine: 1 } };
C.kranzp = { ...C.kranz, ...pyjama('#e8c25a', '#f6e2a4'), collar: undefined, ...barfuss('#8a6a4a') };

// ---------- uebrige Rollen ----------
C.polizistp = { ...C.polizist, ...pyjama('#7f98d6', '#a9bcea'), ...barfuss('#5a3f2c') };
C.baecker = { build: 'fat', h: 1.72, skin: '#f0b79a', nose: 'rund', noseC: '#e2836f', blush: .6, bags: 1, stache: 'big', stacheC: '#a8562f', hair: 'short', hairC: '#a8562f', hat: 'chef', outfit: 'apron', top: '#ffffff', apron: '#f2dcb4', pants: '#7a8496', shoes: '#ffffff', seed: 65 };
C.julemama = { build: 'woman', h: 1.72, lash: 1, skin: '#b87a50', iris: '#4a2a18', nose: 'breit', lips: '#a0553f', earring: 1, bags: 1.2, wrinkles: .5, hair: 'ponytail', hairC: '#35203f', tieC: '#ff8a5a', outfit: 'coat', top: '#f0975f', collar: '#f8bf94', badge: guertel('#c96a3a'), pants: '#b87a50', shoes: '#fff0dc', seed: 66 };

// ---------- Klasse: kind1..3, freund1..3 aus Folge 1, dazu mit1..mit8 (stumm) ----------
C.mit1 = { build: 'teen', h: 1.68, skin: '#f0c9a8', nose: 'haken', hair: 'messy', hairC: '#c9702b', freckles: 1, outfit: 'hoodie', top: '#7a5fa8', cord: '#ffffff', pants: '#3b4a7a', shoes: '#ffffff', seed: 71 };
C.mit2 = { build: 'teen', h: 1.6, lash: 1, skin: '#8a5636', nose: 'breit', iris: '#2f1a10', hair: 'bun', hairC: '#2f1f1a', outfit: 'tshirt', pattern: 'dots', top: '#ff9ec2', top2: '#ffffff', pants: '#5a4b8c', shoes: '#ffd23e', seed: 72 };
C.mit3 = { build: 'teen', h: 1.72, skin: '#e9b48a', nose: 'rund', hair: 'buzz', hairC: '#3a2a20', ears: 1.3, outfit: 'shirt', pattern: 'plaid', top: '#c9553a', pants: '#40508a', shoes: '#ffffff', seed: 73 };
C.mit4 = { build: 'teen', h: 1.55, lash: 1, skin: '#f6d2b8', hair: 'bob', hairC: '#3a2a55', glasses: 'square', glassC: '#e23b7a', outfit: 'cardigan', top: '#8ecb4b', top2: '#ffffff', pants: '#40508a', shoes: '#e8453c', seed: 74 };
C.mit5 = { build: 'teen', h: 1.64, skin: '#c98f66', nose: 'lang', hair: 'side', hairC: '#2f2350', outfit: 'tshirt', pattern: 'stripes', top: '#f4f0e4', top2: '#4db4ff', pants: '#6b5a4b', shoes: '#ffffff', seed: 75 };
C.mit6 = { build: 'teen', h: 1.58, lash: 1, skin: '#7d4c30', nose: 'breit', iris: '#2f1a10', hair: 'curly', hairC: '#5a2f1a', outfit: 'overall', top: '#ffe08a', over: '#5a7fd0', pants: '#5a7fd0', shoes: '#ffffff', seed: 76 };
C.mit7 = { build: 'teen', h: 1.7, skin: '#f3cdb0', nose: 'knopf', hair: 'bowl', hairC: '#e0b04a', bags: .5, outfit: 'tshirt', pattern: 'band', top: '#e8553c', top2: '#ffe8c0', pants: '#3f6b5a', shoes: '#2f2c55', seed: 77 };
C.mit8 = { build: 'teen', h: 1.62, lash: 1, skin: '#dca37a', nose: 'knopf', hair: 'long', hairC: '#6b3b22', outfit: 'hoodie', top: '#ffb23e', cord: '#ffffff', pants: '#7a3f5a', shoes: '#ffffff', seed: 78 };

// ---------- sechzehn Nachbarn im Schlafanzug (aus m1..m16) ----------
const PJ = [['#f4a6bc', '#ffffff'], ['#7fb6e0', '#ffffff'], ['#f2c14a', '#fff0c0'], ['#9ad08a', '#ffffff'], ['#c9a6e8', '#ffffff'], ['#f09a6a', '#ffe0c8'], ['#8fa9d8', '#dfe8f8'], ['#e88a8a', '#ffffff']];
for (let i = 1; i <= 16; i++) { const [a, b] = PJ[(i * 3) % 8], e = {}; if (i % 5 === 2) e.wickler = 1; if (i % 4 === 1) e.zahnb = 1; const m = E1['m' + i];
  C['n' + i] = { ...m, ...pyjama(a, b, { pattern: i % 3 ? 'stripes' : 'dots' }), ...barfuss(['#ffffff', '#c9705a', '#6f7fb8'][i % 3]), hat: i % 5 === 3 ? 'nachtm' : undefined, hatC: a, glasses: m.glasses === 'sun' ? 'round' : m.glasses, bags: 1.2, extra: Object.keys(e).length ? e : undefined }; }
C.n7 = { ...C.n7, build: 'fat' };

module.exports = C;
