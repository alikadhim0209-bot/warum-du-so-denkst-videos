// Figuren der Folge 4 "Strasse". DU, Mama, Papa, Jule wie in Folge 1; Nachbarn neu.
// Endung p = Schlafanzug mit Gloeckchen und barfuss (s = schwarze Fuesse), b = Bademantel.
const DU = { voice: 'DU', free: true, hair: 'wirbel', hairC: '#7a3b1e', skin: '#e9b48a', iris: '#3f8f6b', nose: 'knopf', freckles: 1, bags: .55, plaster: [-74, 66], ears: 1.12, headS: [.97, 1.03], outfit: 'hoodie', top: '#1f9d8f', cord: '#ffe08a', pattern: 'band', top2: '#ffcf4a', pants: '#3b3f63', shoes: '#ff7a3d', seed: 1 };
const JULE = { voice: 'JULE', skin: '#b87a50', iris: '#4a2a18', nose: 'breit', lash: 1, lips: '#a0553f', earring: 1, hairC: '#35203f', hair: 'pigtails', tieC: '#ffd23e', outfit: 'overall', top: '#ffffff', pattern: 'stripes', top2: '#6fd0c4', over: '#2f9fb5', pants: '#2f9fb5', shoes: '#ffffff', seed: 6 };
const MAMA = { voice: 'MAMA', build: 'woman', lash: 1, hair: 'bun', hairC: '#8a4a26', skin: '#edbd95', iris: '#3f8f6b', nose: 'lang', bags: 1, wrinkles: .5, noForehead: 1, freckles: 1, lips: '#d4697a', outfit: 'dress', top: '#e2557a', shoes: '#7a2f5a', seed: 4 };
const PAPA = { voice: 'PAPA', build: 'adult', hair: 'short', hairC: '#5a3320', stubble: 1, skin: '#dca37a', iris: '#6b4a2c', nose: 'haken', bags: 1, wrinkles: .5, ears: 1.2, headS: [.98, 1.05], outfit: 'shirt', pattern: 'plaid', top: '#a8442f', pants: '#5a4b6e', shoes: '#4a2f22', belly: .08, seed: 5 };

// ---------- Zeichnungen auf der Brust ----------
const glocke = (c, r, s = 1) => { r.shape(c, r.rr(-7 * s, -21 * s, 14 * s, 12 * s, 5), '#ff5d73', { lw: 5, sh: false }); r.shape(c, r.ell(0, 0, 19 * s, 19 * s), '#ffd23e', { lw: 6, shW: 8 }); r.line(c, [[-14 * s, 3], [14 * s, 3]], 5, '#a86a12'); c.beginPath(); c.arc(0, 10 * s, 4 * s, 0, 7); c.fillStyle = r.col('#2a1468'); c.fill(); };
const mitGlocke = dy => (c, r) => { c.save(); c.translate(0, dy); glocke(c, r, 1.15); c.restore(); };
const guertel = f => (c, r) => { c.save(); c.translate(0, 40); r.shape(c, r.rr(-78, -13, 156, 26, 8), f, { lw: 6, shW: 8 }); r.shape(c, r.rr(8, 6, 18, 56, 6), f, { lw: 6, shW: 6 }); r.shape(c, r.rr(-14, -16, 28, 32, 9), f, { lw: 6, shW: 6 }); c.restore(); };
const reflex = (c, r) => { for (const y of [-6, 44]) { c.fillStyle = r.col('#f2f7c0'); c.fillRect(-112, y, 224, 20); } };

const C = {};
const HAUT = { shoes: '#e9b48a', sole: '#d99f74' }, SCHWARZ = { shoes: '#3b3450', sole: '#1d1830', zehen: 1 };
const alter = { 4: { build: 'toddler', h: 1.06 }, 7: { build: 'kid', h: 1.2 }, 8: { build: 'kid', h: 1.26 }, 10: { build: 'kid', h: 1.38 }, 11: { build: 'kid', h: 1.44 }, 12: { build: 'kid', h: 1.5 }, 14: { build: 'teen', h: 1.7 } };
const pulli = { 4: { outfit: 'tshirt', top: '#1f9d8f', shorts: 1 }, 7: { outfit: 'tshirt', top: '#1f9d8f' }, 8: {}, 10: {}, 11: {}, 12: {}, 14: { pants: '#2f3352' } };
for (const a in alter) {
  C['du' + a] = { ...DU, ...alter[a], ...pulli[a] };
  const p = { ...DU, ...alter[a], outfit: 'tshirt', pattern: 'stripes', top: '#7fa9e6', top2: '#a9c8f5', pants: '#7fa9e6', longS: 1, ...HAUT, badge: mitGlocke(a < 5 ? 14 : a < 11 ? -8 : -14) };
  C[`du${a}p`] = p; C[`du${a}s`] = { ...p, ...SCHWARZ };
}
C.du14p = { ...C.du14p, badge: undefined, top: '#8a7fd6', top2: '#aaa0ea', pants: '#8a7fd6' }; C.du14s = { ...C.du14p, ...SCHWARZ };  // ohne Gloeckchen
C.du14g = { ...C.du14p, badge: mitGlocke(-34) };                                                                                        // noch mit Gloeckchen (Hook, Schere)
C.du14gs = { ...C.du14g, ...SCHWARZ };
C.jule = { ...JULE, build: 'kid', h: 1.38 };
C.julep = { ...C.jule, outfit: 'tshirt', pattern: 'dots', top: '#ffd9a0', top2: '#ff8a6a', pants: '#ffd9a0', bags: 1.6, shoes: '#b87a50', sole: '#a0663f' };
C.mama = { ...MAMA }; C.papa = { ...PAPA };
C.mamab = { ...MAMA, outfit: 'coat', top: '#f29ab0', collar: '#fbc4d2', badge: guertel('#d4697a'), pants: '#edbd95', shoes: '#fff0f4', bags: 1.4 };
C.papab = { ...PAPA, pattern: undefined, outfit: 'coat', top: '#4f8fa8', collar: '#7fb6c9', badge: guertel('#2f6378'), pants: '#c9d4e6', shoes: '#8a5a3a', bags: 1.4, belly: 0 };

// ---------- Nachbarn mit Stimme ----------
C.petersen = { voice: 'PETERSEN', build: 'old', h: 1.72, hair: 'side', hairC: '#eef0f2', beard: 1, stache: 'big', stacheC: '#eef0f2', skin: '#d99a72', iris: '#3f78b0', nose: 'haken', wrinkles: 1.6, bags: 1.3, ears: 1.3, headS: [1, 1.05], outfit: 'cardigan', top: '#2c4a7a', top2: '#f4efe0', btn: '#e0b050', pants: '#6a6254', shoes: '#5a3a26', hunch: .4, seed: 21 };
C.petersenp = { ...C.petersen, outfit: 'cardigan', pants: '#9fb0c8', shoes: '#8a4f3a' };
C.petersenk = { ...C.petersen, outfit: 'shirt', top: '#dfeaf4', collar: '#f4f8fc' };                                                 // Krankenhaus
C.petersen0 = { ...C.petersen, h: 1.76, hunch: .2, bags: 1.7 };
C.petersenG = { ...C.petersen, badge: (c, r) => { c.save(); c.translate(-46, 34); glocke(c, r, 1); c.restore(); } };
C.zoellner = { voice: 'ZOELLNER', build: 'woman', h: 1.7, hair: 'bob', hairC: '#a9adb8', skin: '#f0c8a8', iris: '#5a6b7a', nose: 'lang', glasses: 'square', glassC: '#3a3550', wrinkles: 1.2, bags: 1.2, mole: [58, 74], lips: '#a8555f', lash: 1, outfit: 'cardigan', top: '#5f7a52', top2: '#fdf6e6', pants: '#4a4258', shoes: '#3a2f3f', seed: 22 };
C.zoellnerb = { ...C.zoellner, outfit: 'coat', top: '#8a9a62', collar: '#aab884', badge: guertel('#5f6e3f'), pants: '#f0c8a8', shoes: '#5f6e3f', bags: 1.6 };
C.kalle = { voice: 'KALLE', build: 'big', h: 1.92, hair: 'buzz', hairC: '#6a4a30', beard: 1, stache: 'big', stacheC: '#7a5534', skin: '#e0a078', iris: '#4a3a2a', nose: 'breit', wrinkles: .8, bags: 2, ears: 1.2, outfit: 'tshirt', top: '#ff8a1f', pants: '#e8761a', badge: reflex, shoes: '#3a3040', belly: .16, seed: 23 };
C.kalleo = { ...C.kalle, shoes: '#c94f5f', sole: '#a83d4c' };                                                                       // auf Socken
C.kalle0 = { ...C.kalle, bags: 0, wrinkles: .3, blush: 1 };                                                                         // ausgeschlafen
C.kalleb = { ...C.kalle, outfit: 'coat', top: '#7a5fa8', collar: '#9a82c4', badge: guertel('#54407a'), pants: '#e0a078', shoes: '#54407a', belly: .1 };
C.marquardt = { voice: 'MARQUARDT', build: 'woman', h: 1.68, hair: 'curly', hairC: '#2f1f26', skin: '#8a5636', iris: '#3a2418', nose: 'breit', lash: 1, lips: '#c4574f', bags: 1.1, wrinkles: .5, earring: 1, outfit: 'apron', top: '#f2b53a', apron: '#fff6ea', pants: '#7a3f4a', shoes: '#ffffff', seed: 24 };
C.marquardtb = { ...C.marquardt, outfit: 'coat', top: '#f2b53a', collar: '#f8d07a', badge: guertel('#b9791a'), pants: '#8a5636', shoes: '#b9791a', bags: 1.5 };
C.timo = { voice: 'TIMO', build: 'adult', h: 1.82, hair: 'messy', hairC: '#c98a3a', skin: '#f2c4a0', iris: '#4a7fa8', nose: 'knopf', stubble: 1, ears: 1.25, headS: [.95, 1.06], outfit: 'tshirt', top: '#5fa8d8', pattern: 'band', top2: '#ffffff', pants: '#5a6a4a', shorts: 1, shoes: '#8a8f9a', seed: 25 };
C.timob = { ...C.timo, bags: 1.4, pattern: 'dots', top: '#3f6f9f', top2: '#ffd23e' };
C.erzieherin = { voice: 'ERZIEHERIN', build: 'woman', h: 1.72, hair: 'ponytail', hairC: '#c9572f', skin: '#f4cbb0', iris: '#5a8a4a', nose: 'knopf', freckles: 1, lash: 1, lips: '#d4697a', outfit: 'cardigan', top: '#e8a23a', top2: '#ffffff', pants: '#3f6f9f', shoes: '#ffffff', seed: 26 };

// ---------- stumme Nachbarn ----------
C.n1 = { build: 'old', h: 1.6, hair: 'bun', hairC: '#dcdce4', skin: '#efc6a6', iris: '#5a7a9a', nose: 'lang', wrinkles: 1.8, bags: 1.5, glasses: 'round', glassC: '#8f4f80', lips: '#b8606a', outfit: 'coat', top: '#c77fb4', collar: '#e0a6d0', badge: guertel('#8f4f80'), pants: '#efc6a6', shoes: '#f4a6c4', hunch: .7, seed: 31 };
C.n2 = { build: 'fat', h: 1.7, hair: 'bald', hairC: '#6a5a50', skin: '#e8a98a', iris: '#5a4a3a', nose: 'kartoffel', stache: 'small', stacheC: '#6a5a50', wrinkles: 1, bags: 1.6, outfit: 'coat', top: '#d9604a', collar: '#ee8a74', badge: guertel('#97382a'), pants: '#e8a98a', shoes: '#6a4a3a', seed: 32 };
C.n3 = { build: 'adult', h: 1.88, hair: 'curly', hairC: '#1f1a24', skin: '#6f4630', iris: '#2a1a12', nose: 'breit', beard: 1, bags: 1.5, glasses: 'round', glassC: '#d9a03a', outfit: 'coat', top: '#3fa08a', collar: '#74c4b2', badge: guertel('#24705f'), pants: '#6f4630', shoes: '#2f3550', seed: 33 };
C.n4 = { build: 'woman', h: 1.66, hair: 'long', hairC: '#d8b04a', skin: '#f6d0b4', iris: '#4a8a7a', nose: 'knopf', lash: 1, lips: '#e0607a', bags: 1.7, freckles: 1, outfit: 'coat', top: '#7fb8e8', collar: '#b4d8f4', badge: guertel('#4a80b4'), pants: '#f6d0b4', shoes: '#ffffff', seed: 34 };
C.n5 = { build: 'adult', h: 1.78, hair: 'oldpart', hairC: '#8a8f98', skin: '#d8a27c', iris: '#5a5a4a', nose: 'haken', stache: 'big', stacheC: '#8a8f98', wrinkles: 1.4, bags: 1.4, outfit: 'coat', top: '#6a5a4a', collar: '#8f7d68', badge: guertel('#3f342a'), pants: '#c9d0dc', shoes: '#3f342a', seed: 35 };
C.n6 = { build: 'woman', h: 1.72, hair: 'bob', hairC: '#1a1420', skin: '#edc39a', iris: '#2a1a12', nose: 'klein', lash: 1, lips: '#c04a5a', bags: 1.5, mole: [-60, 70], outfit: 'coat', top: '#e88a4a', collar: '#f6b384', badge: guertel('#a85520'), pants: '#edc39a', shoes: '#a85520', seed: 36 };
C.n7 = { build: 'adult', h: 1.84, hair: 'ponytail', hairC: '#a33f2a', skin: '#f4c8ae', iris: '#4a7a4a', nose: 'lang', beard: 1, stubble: 1, bags: 1.7, scar: 1, outfit: 'coat', top: '#4a4f7a', collar: '#7278a8', badge: guertel('#2c3054'), pants: '#f4c8ae', shoes: '#8a4a3a', seed: 37 };
const tags = { n1: ['cardigan', '#c77fb4', '#6a5a70'], n2: ['shirt', '#d9604a', '#4a5a6a'], n3: ['shirt', '#3fa08a', '#3a3f5a'], n4: ['dress', '#7fb8e8', '#7fb8e8'], n5: ['cardigan', '#6a5a4a', '#4a4a5a'], n6: ['dress', '#e88a4a', '#e88a4a'], n7: ['tshirt', '#4a4f7a', '#5a4a3a'] };
for (const n in tags) { const [outfit, top, pants] = tags[n]; C[n + 't'] = { ...C[n], outfit, top, pants, top2: '#ffffff', collar: undefined, badge: undefined, shoes: '#4a3a3a' }; }   // Tageskleidung
// Klassenfahrt: alle mit Sonnenbrille
for (const n of ['papa', 'mama', 'kalle', 'marquardt', 'timo', 'petersen', 'n1t', 'n2t', 'n3t', 'n4t', 'n5t', 'n6t', 'n7t']) C['s_' + n] = { ...C[n], glasses: 'sun', glassC: '#26233a' };
// Kinder
const K = (o, i) => ({ build: 'kid', h: 1.36, seed: 50 + i, shoes: '#ffffff', ...o });
[{ hair: 'short', hairC: '#3a2a20', skin: '#c98a5f', top: '#e8553c', pants: '#3f5a8a' }, { hair: 'ponytail', hairC: '#d8a040', skin: '#f4c8a8', top: '#8a6fd0', pants: '#4a4a6a', lash: 1 }, { hair: 'bowl', hairC: '#1f1a24', skin: '#edc39a', top: '#4fa84f', pants: '#5a4a3a' }, { hair: 'curly', hairC: '#2a1a16', skin: '#7a4c34', top: '#ffb52e', pants: '#2f6f8f' }, { hair: 'long', hairC: '#a34a2a', skin: '#f6d2ba', top: '#3f9fd1', pants: '#7a4a6a', lash: 1, freckles: 1 }, { hair: 'messy', hairC: '#8a6a3a', skin: '#eab890', top: '#d1577a', pants: '#3a4a5a', glasses: 'round', glassC: '#3f6fb0' }].forEach((o, i) => { C['k' + (i + 1)] = K({ outfit: i % 2 ? 'hoodie' : 'tshirt', ...o }, i); C['g' + (i + 1)] = { ...C['k' + (i + 1)], build: 'toddler', h: 1.06 }; });
C.pfleger = { build: 'adult', h: 1.8, hair: 'short', hairC: '#2a2026', skin: '#a86f4a', iris: '#2a1a12', nose: 'breit', stubble: 1, bags: 1, outfit: 'tshirt', top: '#6fc4b4', pants: '#6fc4b4', shoes: '#ffffff', seed: 41 };
module.exports = C;
