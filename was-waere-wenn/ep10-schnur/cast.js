// Figuren der Folge 10 "Schnur". Grundlage ist Folge 1 (gleiche Gesichter); hier stehen Varianten und neue Figuren.
// voice = Sprechername im Skript: DU MAMA JULE BECKER BUERGERMEISTER BRANDT ROSI ROHRBACH (N hat keine Figur, Oskar spricht nie).
//
// DU       du12  du12p (Schlafanzug)  du12k (vorderer Pferdeteil, Pferdekopf)  du12s (Pferdehosen, Schweif)  du8  du7  du4 (ein Schuh)
// MAMA     mama10  mama10s (Samstag, ohne Nadelkissen, Knopf offen)  mamau (frueher, laengerer Pony)  mamaj (erster Tag)
// JULE     jule12  jule12h (hinterer Pferdeteil)  jule12k (Pferdekopf)  jule8
// ERWACHSENE  becker  bm (Buergermeister)  bmjunge  brandt  rosi  rosi8  rohrbach  vater  braeutigam  braut  onkel  altera  alteb
// KINDER   oskar  nk1..nk9 (die neun Kinder am Vater)  kl1..kl10 (Klasse)
// BAHN     zugmann  zugfrau  schaffner  reisender  kaffeefrau
// LAEDEN   v1 Haushaltswaren  v2 Friseur  v3 Baecker  v4 Blumen  v5 Schuhe  v6 Buecher  v7 Spielzeug  v8 Angelbedarf
// STRASSE  ku1..ku7 (Kunden von Herrn Rohrbach, in 02 und 24 dieselben)  blumenmann  leser  haltestelle  nachbar1  nachbar2  kuchenfrau  m1..m24 (Stadtleute)
//
// extra = Zusaetze, die an Hand, Arm oder Kopf haengen. Sie erscheinen NUR ueber H.A / H.du / H.mama aus shots3d/_h.js (nicht mit nacktem k.actor):
//   kissen (Nadelkissen am linken Gelenk)  aermel 0..1 (rechter Aermel hochgekrempelt, Stickerei innen)  knopf 'offen' | 'zu' | 'schief'  faeden (Zahl loser Faeden)
//   schuerze  jacken (sieben Jacken ueberm Arm)  klammern  lolli  pferdekopf 'auf' | 'arm'  pferd 'vorn' | 'hinten' | 'hose'  laken  socken  nass  stoppuhr  programm  schirm
const { smooth } = require('../engine/rig.js');
const E1 = require('../ep01-ein-bein/cast.js');
const C = {}; for (const n in E1) C[n] = { ...E1[n], free: undefined };
const PETROL = '#1f9d8f', KIRSCH = '#c2334d', PASPEL = '#8f1f38', GOLD = '#f0b93a', FELL = '#a3a0ad';
for (const n in C) if (C[n].top === '#7ee08a') C[n].top = '#9db7a6'; // Knallgruen gehoert in dieser Folge nur der Schnur

// ---------- gemalte Teile auf dem Rumpf (Ursprung Brustmitte; wickeln sich mit) ----------
const uniform = o => (c, r) => { // Paspel und goldene Knopfreihe; der oberste Knopf ist ein Zusatz (H.A, extra.knopf)
  r.line(c, [[-3, -92], [-3, 96]], 7, PASPEL); for (const d of [-1, 1]) { r.line(c, [[d * 56, -40], [d * 26, -36]], 7, PASPEL); r.line(c, [[d * 58, 46], [d * 26, 50]], 9, PASPEL); }
  for (let i = 0; i < 3; i++) { r.shape(c, r.ell(13, -26 + i * 42, 11, 11), GOLD, { lw: 5, sh: false }); c.beginPath(); c.arc(10, -29 + i * 42, 2.4, 0, 7); c.arc(16, -23 + i * 42, 2.4, 0, 7); c.fillStyle = r.col('#8a5a12'); c.fill(); }
  if (o && o.falten) for (const d of [-1, 1]) r.line(c, [[d * 40, -84], [d * 38, 92]], 4, 'rgba(255,255,255,.4)'); };
const fliege = (f, hemd = '#ffffff') => (c, r) => { r.shape(c, r.poly([[-3, -72], [-30, -88], [-30, -54]]), f, { lw: 6, sh: false }); r.shape(c, r.poly([[3, -72], [30, -88], [30, -54]]), f, { lw: 6, sh: false }); r.shape(c, r.ell(0, -72, 9), f, { lw: 5, sh: false }); };
const amtskette = (c, r) => { c.beginPath(); c.moveTo(-56, -96); c.quadraticCurveTo(0, 34, 56, -96); c.strokeStyle = r.col('#2a1468'); c.lineWidth = 25; c.stroke(); c.strokeStyle = r.col('#f0c23e'); c.lineWidth = 13; c.setLineDash([16, 7]); c.stroke(); c.setLineDash([]); r.shape(c, r.ell(0, -18, 28), '#f0c23e', { lw: 7, shW: 12 }); r.line(c, [[-10, -18], [0, -8], [12, -28]], 5, '#a8741a'); };
const papierkette = (c, r) => { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2, x = a * 56, y = -92 + (1 - a * a) * 78; r.shape(c, r.ell(x, y, 13, 10), ['#f6d25a', '#e8c04a'][i % 2], { lw: 5, sh: false }); } r.shape(c, r.ell(0, 8, 22), '#fff3cf', { lw: 6, sh: false }); r.line(c, [[-8, 8], [0, 16], [10, -2]], 5, '#c98a12'); };
const knoepfe2 = (f, k) => (c, r) => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) r.shape(c, r.ell(d * 24, -36 + i * 42, 9), k, { lw: 5, sh: false }); };
const blumeAmRevers = f => (c, r) => { r.shape(c, r.ell(44, -46, 15), f, { lw: 6, sh: false }); r.shape(c, r.ell(44, -46, 6), '#ffffff', { lw: 3, sh: false }); r.line(c, [[44, -30], [46, -14]], 5, '#5f8f6a'); };
const bleistifttasche = (c, r) => { r.shape(c, r.rr(-30, -44, 60, 42, 6), '#a8521f', { lw: 6, shW: 8 }); r.line(c, [[14, -62], [14, -28]], 13); r.line(c, [[14, -60], [14, -30]], 7, '#ffd23e'); r.line(c, [[-10, -58], [-10, -28]], 13); r.line(c, [[-10, -56], [-10, -30]], 7, '#e8e2d2'); };
const schlaufeHinten = f => (c, r) => { for (const d of [-1, 1]) { r.shape(c, r.ell(d * 26, 24, 24, 15, d * .4), f, { lw: 6, sh: false }); r.line(c, [[d * 5, 32], [d * 18, 66]], 14); r.line(c, [[d * 5, 32], [d * 18, 66]], 7, f); } r.shape(c, r.ell(0, 26, 9), f, { lw: 5, sh: false }); };
const herz = (c, r) => { r.shape(c, smooth([[0, 26], [-34, -6], [-24, -34], [0, -18], [24, -34], [34, -6]]), '#ff8fa3', { lw: 6, sh: false }); };
const pyjama = (a, b, o = {}) => ({ outfit: 'tshirt', badge: undefined, ruecken: undefined, tie: undefined, whistle: undefined, cord: undefined, over: undefined, apron: undefined, backpack: undefined, short: undefined, shorts: undefined, belly: undefined, sleeve: undefined, pattern: 'stripes', top: a, top2: b, pants: a, longS: 1, ...o });
const barfuss = s => ({ shoes: s, sole: s, shoeC2: undefined });

// Fellhose: Bueschel an Huefte und Knien, hinten ein runder Rumpf (Schweif zeichnet H.schweif)
const fellhose = (c, wo, i) => { const { shape, line } = require('../engine/rig.js'), s = Math.sin(i.dreh * Math.PI / 180), z = Math.cos(i.dreh * Math.PI / 180), W = i.B.tw / 2, [x, y] = i.hip;
  if (wo === 'hinten' && z > -.6) { shape(c, smooth([[x - s * W * .5, y - 40], [x - s * W * 1.75 - 8, y - 22], [x - s * W * 2.0 - 8, y + 22], [x - s * W * 1.5, y + 56], [x, y + 50], [x + 10, y]]), FELL, { shW: 16 }); return; }
  if (wo !== 'mitte') return; c.save(); c.translate(x, y); const w = W * 1.06, p = []; const n = 9; for (let j = 0; j <= n; j++) p.push([-w + 2 * w * j / n, 30 + (j % 2 ? 20 : 4)]); shape(c, q => { q.moveTo(-w * .98, -20); q.quadraticCurveTo(0, -8, w * .98, -20); q.lineTo(w * 1.04, 22); for (let j = p.length - 1; j >= 0; j--) q.lineTo(p[j][0], p[j][1]); q.closePath(); }, FELL, { shW: 12, lw: 8 }); if (z < -.3) shape(c, smooth([[-W * .8, -22], [W * .8, -22], [W * 1.0, 24], [W * .5, 62], [0, 52], [-W * .5, 62], [-W * 1.0, 24]]), FELL, { shW: 18, lw: 8 }); c.restore();
  for (const k of ['L', 'R']) { const q = i.knie && i.knie[k]; if (q) { line(c, [[q[0] - 15, q[1] - 6], [q[0] - 8, q[1] + 8], [q[0] - 2, q[1] - 4], [q[0] + 6, q[1] + 9], [q[0] + 14, q[1] - 5]], 5, 'rgba(70,64,90,.6)'); } } };

// ==================== DU (geschlechtsneutral, zwoelf Jahre, 1,50 m) ====================
const DU = { ...E1.du12, free: undefined };
C.du12 = DU;
C.du12p = { ...DU, ...pyjama('#8a7fd6', '#aaa0ea'), ...barfuss(DU.skin) };                                 // 16: Schlafanzug
C.du12s = { ...DU, pants: FELL, koerperteil: fellhose, extra: { pferd: 'hose' } };                       // 17 bis 23: Hoodie, Pferdehosen, Schweif ueber H.schweif(k, du)
C.du12k = { ...DU, pants: FELL, koerperteil: fellhose, extra: { pferd: 'vorn', pferdekopf: 'auf' } };    // 14: vorderer Teil, Kopf abnehmbar { extra: { pferdekopf: 'arm' | 0 } }
C.du8 = { ...DU, bags: .3, build: 'kid', h: 1.28, shoes: '#ffcf4a', dims: { hr: 146, th: 128, leg: 104 } };  // 11: dritte Klasse, gelbe Gummistiefel
C.du7 = { ...DU, bags: .3, build: 'kid', h: 1.22, dims: { hr: 148, th: 124, leg: 100 }, plaster: [70, 60] }; // 03
C.du4 = { ...DU, bags: 0, build: 'toddler', h: 1.0, plaster: undefined, outfit: 'tshirt', top: PETROL, cord: undefined, socke: '#ffffff', koerperteil: (c, wo, i) => { if (wo !== 'mitte' || !i.knie) return; const { line } = require('../engine/rig.js'), k = i.knie.R; /* Ringelsocke am schuhlosen Fuss */ const x = k[0], y0 = k[1] + 14; for (let j = 0; j < 3; j++) line(c, [[x - 17, y0 + j * 13], [x + 17, y0 + j * 13]], 7, ['#e8453c', '#ffffff'][j % 2]); } }; // 21: vier Jahre, nur ein Schuh

// ==================== MAMA ====================
const MAMA = { ...E1.mama, free: undefined, h: 1.68 };
const UNI = { outfit: 'shirt', top: KIRSCH, collar: PASPEL, btn: KIRSCH, badge: uniform(), cuff: PASPEL, pants: '#6d2440', shoes: '#4a1d33' };
C.mama = MAMA;
C.mama10 = { ...MAMA, ...UNI, extra: { kissen: 1, faeden: 5, knopf: 'zu', gestickt: 1, aermel: 0 } };
C.mama10s = { ...MAMA, ...UNI, extra: { faeden: 5, knopf: 'offen', gestickt: 1, aermel: 1, schlaufe: 'gruen' } };   // Samstag: kein Nadelkissen, die Schlaufe liegt frei
C.mamau = { ...MAMA, ...UNI, bags: .5, wrinkles: .2, noForehead: 0, hair: 'bob', hairC: '#8a4a26', extra: { kissen: 1, faeden: 3, knopf: 'offen', aermel: 0 } };   // 11: frueher, laengerer Pony
C.mamaj = { ...MAMA, ...UNI, badge: uniform({ falten: 1 }), bags: .2, wrinkles: 0, hair: 'ponytail', tieC: PASPEL, extra: { faeden: 0, knopf: 'offen', aermel: 0 } }; // 21: erster Tag, Buegelfalten

// ==================== JULE ====================
const JULE = { ...E1.jule14, free: undefined, build: 'kid', h: 1.46, tieC: '#ffd23e' };
C.jule12 = { ...JULE, outfit: 'cardigan', pattern: undefined, top: '#6fd0c4', top2: '#ffffff', btn: '#ffffff', pants: '#2f9fb5' };
C.jule12h = { ...C.jule12, pants: FELL, koerperteil: fellhose, extra: { pferd: 'hinten' } };             // 14: hinterer Teil, Gesicht schaut aus dem Stoff
C.jule12k = { ...C.jule12, extra: { pferdekopf: 'auf' } };                                                // 17 bis 23: Pferdekopf auf oder { extra: { pferdekopf: 'arm' } }
C.jule8 = { ...E1.jule10, free: undefined, h: 1.24, shoes: '#ff8a5a' };

// ==================== bekannte Erwachsene ====================
C.becker = { ...E1.becker, free: undefined, outfit: 'dress', top: '#b79ad9', pattern: 'dots', top2: '#d9c6ee', extra: { klammern: 1 } };
C.brandt = { ...E1.brandt, free: undefined, h: 1.84, extra: { stoppuhr: 1 } };

// ==================== Buergermeister ====================
C.bm = { voice: 'BUERGERMEISTER', build: 'fat', h: 1.62, skin: '#f0b597', nose: 'rund', noseC: '#e07f6c', iris: '#5a6f8f', bags: .8, wrinkles: .8, ears: 1.2, blush: .6, headS: [1.06, .97], hair: 'bald', hairC: '#eceef4', stache: 'big', stacheC: '#fbfbff', outfit: 'suit', top: '#2f6b4f', tie: '#f0c23e', badge: amtskette, pants: '#2a5a43', shoes: '#33241c', seed: 81 };
C.bmjunge = { build: 'kid', h: 1.3, skin: '#f0b597', nose: 'rund', noseC: '#e9937f', iris: '#5a6f8f', ears: 1.35, blush: .8, freckles: 1, hair: 'bowl', hairC: '#c98a4a', belly: .16, outfit: 'shirt', top: '#cfe0c8', collar: '#ffffff', badge: papierkette, pants: '#2f6b4f', shorts: 1, shoes: '#6a4a30', seed: 82 };

// ==================== Rosi vom Kiosk ====================
const ROSI = { skin: '#e3a478', nose: 'rund', noseC: '#d98a66', iris: '#3f7f6f', lash: 1, freckles: 1, lips: '#c9503f', earring: 1, hair: 'curly', hairC: '#c9402b' };
C.rosi = { ...ROSI, voice: 'ROSI', build: 'woman', h: 1.64, bags: .7, wrinkles: .4, blush: .4, dims: { tw: 158 }, outfit: 'apron', top: '#7fa8c9', apron: '#f2b632', ruecken: schlaufeHinten('#f2b632'), pants: '#4a5a78', shoes: '#b0563a', seed: 83 };
C.rosi8 = { ...ROSI, earring: 0, lips: undefined, build: 'kid', h: 1.24, hair: 'curly', outfit: 'dress', top: '#f2b632', pattern: 'dots', top2: '#fff0c0', shoes: '#b0563a', seed: 84 };

// ==================== Herr Rohrbach, Handwerker ====================
C.rohrbach = { voice: 'ROHRBACH', build: 'adult', h: 1.93, dims: { hr: 128, tw: 126, th: 226, leg: 262, arm: [120, 112], aw: 48, lw: 54 }, skin: '#d99e76', nose: 'lang', noseC: '#cd8462', iris: '#5a4a3a', bags: 1, wrinkles: .9, stubble: 1, ears: 1.3, headS: [.93, 1.07], hair: 'short', hairC: '#8a7a6a', hat: 'flat', hatC: '#5a6a7a', outfit: 'overall', top: '#efe4cc', over: '#c9672f', badge: bleistifttasche, pants: '#c9672f', shoes: '#5a4030', hunch: 4, seed: 85,
  koerperteil: (c, wo, i) => { if (wo !== 'mitte' || !i.knie) return; const { shape, rr, line } = require('../engine/rig.js'); for (const k of ['L', 'R']) { const q = i.knie[k]; if (!q) continue; shape(c, rr(q[0] - 30, q[1] - 34, 60, 66, 20), '#3f4656', { lw: 8, shW: 12 }); line(c, [[q[0] - 14, q[1] - 6], [q[0] + 14, q[1] - 6]], 6, '#8a94aa'); line(c, [[q[0] - 14, q[1] + 10], [q[0] + 14, q[1] + 10]], 6, '#8a94aa'); } } };
C.rohrbacho = { ...C.rohrbach, hat: undefined };   // 24: ohne Muetze

// ==================== Oskar, sein Vater, die neun Kinder ====================
C.oskar = { build: 'toddler', h: 1.06, skin: '#f3cdb4', nose: 'knopf', iris: '#6a5a8c', blush: .8, ears: 1.15, hair: 'messy', hairC: '#e6c27a', outfit: 'overall', top: '#ffffff', pattern: 'stripes', top2: '#f09a6a', over: '#f6c52e', pants: '#f6c52e', shoes: '#e8553c', seed: 86, extra: { lolli: 1 } };
C.vater = { build: 'adult', h: 1.8, skin: '#f0c6aa', nose: 'haken', iris: '#6a5a8c', bags: 1.5, wrinkles: .3, stubble: 1, hair: 'messy', hairC: '#c9a05a', glasses: 'round', glassC: '#4a5a8a', outfit: 'cardigan', top: '#5a7fa8', top2: '#f4ead2', pants: '#7a6a58', shoes: '#4a3a30', seed: 87 };
const NK = [['bowl', '#8a4a26', '#f3cdb0', 'tshirt', '#ff8a7a', '#3f7fd1'], ['pigtails', '#e0b04a', '#f6d2b8', 'dress', '#c58bff', '#c58bff'], ['curly', '#2f2350', '#7d4c30', 'overall', '#ffe08a', '#e8553c'], ['messy', '#c9702b', '#e9b48a', 'tshirt', '#6f9fd8', '#5a4b8c'], ['ponytail', '#5a2f1a', '#c98f66', 'tshirt', '#ffb23e', '#7a3f5a'], ['buzz', '#3a2a20', '#9a6440', 'hoodie', '#e8829a', '#40508a'], ['bun', '#2a1a14', '#e2a67f', 'dress', '#ff9ec2', '#ff9ec2'], ['side', '#d9b060', '#f3cdb0', 'shirt', '#8fd0e8', '#6b5a4b'], ['bob', '#a8442f', '#f6d2b8', 'cardigan', '#f2c14a', '#2f7f9f']];
NK.forEach(([hair, hairC, skin, outfit, top, pants], i) => { C['nk' + (i + 1)] = { build: 'toddler', h: 1.02 + (i * 5 % 4) * .035, skin, iris: skin === '#7d4c30' || skin === '#9a6440' ? '#2f1a10' : ['#5f86b8', '#4a7a5a', '#6b4a2c'][i % 3], nose: ['knopf', 'knopf', 'breit', 'rund', 'breit', 'breit', 'knopf', 'knopf', 'knopf'][i], lash: [1, 4, 6, 8].includes(i) ? 1 : 0, freckles: i === 3 || i === 8 ? 1 : 0, blush: .6, glasses: i === 0 ? 'round' : i === 7 ? 'square' : undefined, glassC: i ? '#e8553c' : '#3f7fd1', hair, hairC, outfit, top, top2: '#ffffff', over: pants, pattern: [ 'stripes', 'dots', undefined, 'dots', 'band', undefined, undefined, undefined, undefined][i], pants, shoes: ['#ffd23e', '#ffffff', '#ffffff', '#e8453c', '#6fd0c4', '#ffffff', '#c9553a', '#3f7fd1', '#ffffff'][i], seed: 90 + i }; });

// ==================== Hochzeit ====================
C.braeutigam = { build: 'adult', h: 1.8, skin: '#c98f66', nose: 'lang', iris: '#4a2a18', bags: .3, blush: .5, ears: 1.2, hair: 'side', hairC: '#2a1c18', outfit: 'suit', top: '#8a93a6', tie: '#c9d0de', collar: '#ffffff', badge: blumeAmRevers('#ffd9e2'), pants: '#7d869a', shoes: '#2b2a38', seed: 101 };
C.braut = { build: 'woman', h: 1.7, lash: 1, skin: '#f3cdb0', nose: 'knopf', iris: '#4a7a9a', freckles: 1, lips: '#d4566a', earring: 1, blush: .5, hair: 'bun', hairC: '#c98a3a', outfit: 'dress', top: '#fffdf6', badge: herz && ((c, r) => { r.line(c, [[-46, -60], [0, -44], [46, -60]], 5, '#e6dcc8'); for (let i = 0; i < 5; i++) r.shape(c, r.ell(-40 + i * 20, 50, 5), '#f4ead2', { lw: 3, sh: false }); }), shoes: '#fff6e8', seed: 102, extra: { schleier: 1 } };
C.onkel = { build: 'fat', h: 1.66, old: 1, skin: '#edb896', nose: 'haken', noseC: '#dc8f74', iris: '#4a5f7a', bags: 1.1, wrinkles: 1, ears: 1.3, glasses: 'round', glassC: '#6a5a3a', hair: 'oldpart', hairC: '#b9b4b0', stache: 'small', stacheC: '#b9b4b0', outfit: 'coat', top: '#8a6a4a', collar: '#6a4e34', btn: '#efe4cc', pants: '#4a4454', shoes: '#33241c', seed: 103, extra: { programm: 1 } };
C.altera = { build: 'old', h: 1.62, old: 1, skin: '#f0c9ae', nose: 'lang', iris: '#5f86b8', bags: 1, wrinkles: 1.1, ears: 1.35, hair: 'bald', hairC: '#e4e6ee', glasses: 'round', glassC: '#a8843a', outfit: 'suit', top: '#6a5f86', tie: '#e9d9a8', pants: '#5a5076', shoes: '#33241c', seed: 104 };
C.alteb = { build: 'woman', h: 1.52, old: 1, hunch: 6, skin: '#e2ab86', nose: 'knopf', iris: '#4a3a2a', bags: 1, wrinkles: 1.1, lips: '#b8556a', earring: 1, hair: 'bun', hairC: '#eceaf2', outfit: 'dress', top: '#8fa6c9', pattern: 'dots', top2: '#dfe8f4', shoes: '#5a4a6a', seed: 105 };

// ==================== Bahnhof ====================
C.zugmann = { build: 'adult', h: 1.78, skin: '#e8b48c', nose: 'rund', noseC: '#dd8f74', iris: '#4a6a8a', bags: .7, wrinkles: .4, stache: 'small', stacheC: '#6b4a2c', hair: 'side', hairC: '#6b4a2c', outfit: 'suit', top: '#a8763f', tie: '#3f6f9f', pants: '#8a5f33', shoes: '#33241c', seed: 111 };
C.zugfrau = { build: 'woman', h: 1.68, lash: 1, skin: '#8a5636', nose: 'breit', iris: '#2f1a10', lips: '#a8404a', earring: 1, hair: 'bob', hairC: '#2a1a14', outfit: 'coat', top: '#f08a7a', collar: '#f6b2a4', btn: '#fff0dc', pants: '#5a3a4a', shoes: '#c9402b', seed: 112 };
C.schaffner = { build: 'adult', h: 1.76, skin: '#f0c9a8', nose: 'haken', iris: '#5a6a8a', bags: .6, wrinkles: .5, stache: 'big', stacheC: '#8a5a3a', hair: 'short', hairC: '#8a5a3a', hat: 'police', hatC: '#3a4a78', outfit: 'suit', top: '#3a4a78', tie: '#e8453c', pants: '#2f3c62', shoes: '#1c1c3a', seed: 113 };
C.reisender = { build: 'big', h: 1.82, skin: '#9a6440', nose: 'breit', iris: '#2f1a10', bags: .8, wrinkles: .5, beard: 1, stacheC: '#2a1a14', hair: 'buzz', hairC: '#2a1a14', glasses: 'square', glassC: '#d9a441', outfit: 'scarfcoat', top: '#4f6f7f', scarf: '#f2c14a', pants: '#3a4452', shoes: '#4a3222', seed: 114 };
C.kaffeefrau = { build: 'woman', h: 1.66, lash: 1, skin: '#f6d2b8', nose: 'lang', iris: '#5f86b8', lips: '#c9505a', bags: .8, glasses: 'round', glassC: '#c23b4e', hair: 'bob', hairC: '#7a4a9a', outfit: 'cardigan', top: '#d9a0c0', top2: '#ffffff', pants: '#4a5a8a', shoes: '#ffffff', seed: 115 };

// ==================== acht Verkaeufer ====================
C.v1 = { build: 'big', h: 1.76, skin: '#e2a67f', nose: 'breit', iris: '#5a4a3a', bags: .8, wrinkles: .6, stubble: 1, hair: 'bald', hairC: '#6b4a2c', stache: 'big', stacheC: '#6b4a2c', outfit: 'coat', top: '#8a9ab0', collar: '#ffffff', pants: '#4a5468', shoes: '#33241c', seed: 121 };
C.v2 = { ...E1.friseur, free: undefined, h: 1.78, seed: 122 };
C.v3 = { build: 'fat', h: 1.72, skin: '#f0b79a', nose: 'rund', noseC: '#e2836f', blush: .6, bags: 1, stache: 'big', stacheC: '#a8562f', hair: 'short', hairC: '#a8562f', hat: 'chef', outfit: 'apron', top: '#ffffff', apron: '#f2dcb4', pants: '#7a8496', shoes: '#ffffff', seed: 65 };
C.v4 = { build: 'woman', h: 1.66, lash: 1, skin: '#9a6440', nose: 'breit', iris: '#2f1a10', lips: '#b0485a', hair: 'bun', hairC: '#2a1a14', hat: 'straw', hatC: '#efcf86', outfit: 'apron', top: '#ff9eb4', apron: '#fff6e0', pants: '#6a5a4a', shoes: '#c9672f', seed: 124 };
C.v5 = { build: 'adult', h: 1.9, dims: { hr: 126, tw: 124, th: 222, leg: 252 }, skin: '#f3cdb0', nose: 'lang', noseC: '#e79b86', iris: '#4a6a9a', bags: 1, hair: 'side', hairC: '#d98a3a', outfit: 'suit', top: '#6a4a8a', tie: '#ffd9a0', pants: '#55396f', shoes: '#c9402b', seed: 125 };
C.v6 = { build: 'old', h: 1.6, old: 1, skin: '#e9c0a0', nose: 'haken', iris: '#5a5a6a', bags: 1.2, wrinkles: 1, beard: 1, stacheC: '#d6d8e2', hair: 'oldpart', hairC: '#d6d8e2', glasses: 'square', glassC: '#5a3a26', outfit: 'cardigan', top: '#8a4a3a', top2: '#efe4cc', pants: '#5a5468', shoes: '#4a2f22', seed: 126 };
C.v7 = { build: 'woman', h: 1.6, lash: 1, skin: '#f6d2b8', nose: 'knopf', freckles: 1, blush: .8, iris: '#4a7a9a', hair: 'pigtails', hairC: '#ff8a4a', tieC: '#4db4ff', glasses: 'round', glassC: '#ffb23e', outfit: 'overall', top: '#fff0a8', over: '#4d8fd8', pants: '#4d8fd8', shoes: '#e8453c', seed: 127 };
C.v8 = { build: 'big', h: 1.84, skin: '#c98f66', nose: 'rund', noseC: '#b87552', iris: '#3a5a6a', bags: .7, wrinkles: .7, beard: 1, stacheC: '#e8a23a', hair: 'messy', hairC: '#e8a23a', hat: 'flat', hatC: '#5a7a8a', outfit: 'cardigan', top: '#6a7f8f', top2: '#f0d9a8', pants: '#5a5040', shoes: '#33404a', seed: 128 };

// ==================== sieben Kunden von Herrn Rohrbach (02 und 24) ====================
C.ku1 = { build: 'woman', h: 1.7, lash: 1, skin: '#f3cdb0', nose: 'haken', iris: '#5a6a4a', lips: '#b8404a', bags: .8, hair: 'bob', hairC: '#5a5a66', outfit: 'suit', top: '#5a6fa8', tie: '#ffffff', pants: '#4a5c90', shoes: '#2f2c55', seed: 131 };
C.ku2 = { build: 'fat', h: 1.7, skin: '#efb894', nose: 'rund', noseC: '#dd7f66', iris: '#4a5f86', bags: 1, stubble: 1, hair: 'bald', hairC: '#7a5636', outfit: 'tshirt', pattern: 'stripes', top: '#f2e6c8', top2: '#c9553a', pants: '#4a5468', shoes: '#7a4a2b', seed: 132 };
C.ku3 = { build: 'adult', h: 1.82, skin: '#7d4c30', nose: 'breit', iris: '#2f1a10', bags: .6, hair: 'curly', hairC: '#2a1a14', stache: 'small', stacheC: '#2a1a14', outfit: 'cardigan', top: '#e09a3c', top2: '#ffffff', pants: '#3a4a5a', shoes: '#ffffff', seed: 133 };
C.ku4 = { build: 'old', h: 1.58, old: 1, skin: '#f0c9ae', nose: 'lang', iris: '#5f86b8', bags: 1.2, wrinkles: 1, hair: 'oldpart', hairC: '#dfe3ee', hat: 'flat', hatC: '#7a6a8a', outfit: 'cardigan', top: '#7a8f6a', top2: '#f4ead2', pants: '#5a5468', shoes: '#4a2f22', seed: 134 };
C.ku5 = { build: 'woman', h: 1.74, lash: 1, skin: '#b87a50', nose: 'lang', iris: '#3a2014', lips: '#9a3f4a', earring: 1, hair: 'curly', hairC: '#7a2f3a', outfit: 'dress', top: '#e0708a', pattern: 'dots', top2: '#ffe0e6', shoes: '#ffffff', seed: 135 };
C.ku6 = { build: 'adult', h: 1.76, skin: '#e9b48a', nose: 'haken', iris: '#4a7a6a', bags: .9, stubble: 1, hair: 'bowl', hairC: '#9a6a3a', glasses: 'sun', outfit: 'shirt', pattern: 'plaid', top: '#6a8fc0', pants: '#6b5a4b', shoes: '#c9672f', seed: 136 };
C.ku7 = { build: 'big', h: 1.64, skin: '#f6d2b8', nose: 'knopf', iris: '#6a4a3a', lash: 1, lips: '#c9505a', blush: .7, bags: .6, hair: 'ponytail', hairC: '#e0b04a', tieC: '#e8553c', outfit: 'hoodie', top: '#a88fd0', cord: '#ffffff', pants: '#40508a', shoes: '#ffd23e', seed: 137 };

// ==================== Strassenleute ====================
C.blumenmann = { build: 'adult', h: 1.74, skin: '#dca37a', nose: 'lang', iris: '#4a3a2a', bags: 1.3, stubble: 1, hair: 'messy', hairC: '#3a2a20', outfit: 'shirt', top: '#e8b0b8', collar: '#ffffff', pants: '#4a4a68', shoes: '#33241c', seed: 141 };
C.leser = { build: 'adult', h: 1.8, skin: '#f0c9a8', nose: 'haken', iris: '#5a6a8a', bags: .8, wrinkles: .6, stache: 'small', stacheC: '#8a8ea6', hair: 'short', hairC: '#8a8ea6', hat: 'melone', hatC: '#4a4a5c', outfit: 'coat', top: '#7a7f94', collar: '#5f6478', btn: '#33364a', pants: '#4a4e60', shoes: '#33241c', seed: 142 };
C.haltestelle = { build: 'woman', h: 1.72, lash: 1, skin: '#c98f66', nose: 'knopf', iris: '#3a2014', lips: '#a8404a', bags: .7, hair: 'ponytail', hairC: '#1f1a2a', tieC: '#f2c14a', outfit: 'scarfcoat', top: '#d9763f', scarf: '#fff0dc', pants: '#3f4a6a', shoes: '#5a2f1a', seed: 143 };
C.nachbar1 = { build: 'fat', h: 1.68, skin: '#f3c4a4', nose: 'rund', noseC: '#e2836f', iris: '#4a6a8a', bags: 1, wrinkles: .6, hair: 'side', hairC: '#a8703a', outfit: 'tshirt', top: '#8fb0c9', pants: '#8a7a5a', shoes: '#c9553a', seed: 144 };
C.nachbar2 = { build: 'adult', h: 1.84, dims: { tw: 126 }, skin: '#9a6440', nose: 'lang', iris: '#2f1a10', bags: .8, hair: 'buzz', hairC: '#2a1a14', glasses: 'round', glassC: '#c9a03a', outfit: 'cardigan', top: '#c9a860', top2: '#ffffff', pants: '#4a5a6a', shoes: '#6a4a3a', seed: 145 };
C.kuchenfrau = { build: 'woman', h: 1.62, old: 1, skin: '#f0c3a0', nose: 'rund', iris: '#5a6a4a', bags: .9, wrinkles: .8, blush: .7, lips: '#c9606a', hair: 'bun', hairC: '#c9a08a', glasses: 'round', glassC: '#7a4a9a', outfit: 'apron', top: '#9ac0c9', apron: '#ffffff', pants: '#6a5a6a', shoes: '#8a4a3a', seed: 146 };

// ==================== Klasse: zehn echte Figuren, dahinter e10_menge ====================
const KL = [
  { h: 1.44, skin: '#f0c9a8', nose: 'haken', iris: '#5f7f9f', hair: 'messy', hairC: '#c9702b', freckles: 1, outfit: 'hoodie', top: '#7a5fa8', cord: '#ffffff', pants: '#3b4a7a', shoes: '#ffffff' },
  { h: 1.4, lash: 1, skin: '#8a5636', nose: 'breit', iris: '#2f1a10', hair: 'bun', hairC: '#2f1f1a', outfit: 'tshirt', pattern: 'dots', top: '#ff9ec2', top2: '#ffffff', pants: '#5a4b8c', shoes: '#ffd23e' },
  { h: 1.52, skin: '#e9b48a', nose: 'rund', hair: 'buzz', hairC: '#3a2a20', ears: 1.35, outfit: 'shirt', pattern: 'plaid', top: '#c9553a', pants: '#40508a', shoes: '#ffffff' },
  { h: 1.36, lash: 1, skin: '#f6d2b8', nose: 'knopf', hair: 'bob', hairC: '#3a2a55', glasses: 'square', glassC: '#e23b7a', outfit: 'cardigan', top: '#e0b050', top2: '#ffffff', pants: '#40508a', shoes: '#e8453c' },
  { h: 1.48, skin: '#c98f66', nose: 'lang', hair: 'side', hairC: '#2f2350', outfit: 'tshirt', pattern: 'stripes', top: '#f4f0e4', top2: '#4db4ff', pants: '#6b5a4b', shoes: '#ffffff' },
  { h: 1.42, lash: 1, skin: '#7d4c30', nose: 'breit', iris: '#2f1a10', hair: 'curly', hairC: '#5a2f1a', outfit: 'overall', top: '#ffe08a', over: '#5a7fd0', pants: '#5a7fd0', shoes: '#ffffff' },
  { h: 1.46, skin: '#f3cdb0', nose: 'knopf', hair: 'bowl', hairC: '#e0b04a', bags: .5, outfit: 'tshirt', pattern: 'band', top: '#e8553c', top2: '#ffe8c0', pants: '#5a6a7a', shoes: '#2f2c55' },
  { h: 1.44, lash: 1, skin: '#dca37a', nose: 'knopf', hair: 'ponytail', tieC: '#5a7fd0', hairC: '#6b3b22', outfit: 'hoodie', top: '#ffb23e', cord: '#ffffff', pants: '#7a3f5a', shoes: '#ffffff' },
  { h: 1.38, skin: '#b87a50', nose: 'breit', iris: '#3a2014', hair: 'curly', hairC: '#2a1a14', glasses: 'round', glassC: '#3f7fd1', outfit: 'hoodie', top: '#5a9fc9', cord: '#ffe08a', pants: '#4a4a5c', shoes: '#e8a23a' },
  { h: 1.5, lash: 1, skin: '#f3cdb0', nose: 'haken', freckles: 1, hair: 'pigtails', hairC: '#a8442f', tieC: '#ffffff', outfit: 'tshirt', top: '#c9a0e0', pants: '#3f4a78', shoes: '#ff8a5a' } ];
KL.forEach((k, i) => { C['kl' + (i + 1)] = { build: 'kid', ...k, seed: 151 + i }; });

module.exports = C;
