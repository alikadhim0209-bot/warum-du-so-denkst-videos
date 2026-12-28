// Figuren der Folge 13 "Ein Klo". voice = Sprechername im Skript. Gesichter aus Folge 1, Buergermeister und Baecker wie in Folge 10.
// Alle sehen ein bisschen angespannt aus: Knie zusammen, kleine Schritte. LORE ist die Einzige, die ruhig steht.
const E1 = require('../ep01-ein-bein/cast.js'), marke = require('../engine/marke.js');
const amtskette = (c, r) => { c.beginPath(); c.moveTo(-56, -96); c.quadraticCurveTo(0, 34, 56, -96); c.strokeStyle = r.col('#2a1468'); c.lineWidth = 25; c.stroke(); c.strokeStyle = r.col('#f0c23e'); c.lineWidth = 13; c.setLineDash([16, 7]); c.stroke(); c.setLineDash([]); r.shape(c, r.ell(0, -18, 28), '#f0c23e', { lw: 7, shW: 12 }); r.line(c, [[-10, -18], [0, -8], [12, -28]], 5, '#a8741a'); };
const DU = { ...E1.du13, voice: 'DU', free: true, plaster: undefined, bags: .35, freckles: 1, pants: '#5f7fc4' };
const BM = { voice: 'BUERGERMEISTER', build: 'fat', h: 1.62, skin: '#f0b597', nose: 'rund', noseC: '#e07f6c', iris: '#5a6f8f', bags: .8, wrinkles: .8, ears: 1.2, blush: .6, headS: [1.06, .97], hair: 'kranz', hairC: '#dcdfe9', stache: 'big', stacheC: '#fbfbff', hat: 'hut', hatC: '#3a3450', outfit: 'suit', top: '#2f4f7a', tie: '#f0c23e', badge: amtskette, pants: '#27405f', shoes: '#33241c', seed: 81 };
const LORE = { voice: 'LORE', build: 'old', h: 1.48, old: 1, lash: 1, skin: '#f0c9ae', nose: 'rund', noseC: '#e8a08c', iris: '#5f86b8', bags: .9, wrinkles: 1, blush: .5, ears: 1.05, lips: '#c97a72', hair: 'bun', hairC: '#dfe2ec', outfit: 'apron', top: '#f4e2c4', apron: '#3f6fb8', pants: '#6a5f78', shoes: '#4a6a5a', seed: 131 };
// FAN traegt Alis Wasserzeichen auf dem Shirt, vorn und hinten. Immer gleich.
const FAN = { ...E1.m24, hair: 'buzz', stache: undefined, top: '#d8453a', pants: '#3f4f86', seed: 222, badge: marke.shirt(140, '#ffffff'), ruecken: marke.shirt(152, '#ffffff', { y: -34 }) };
const ALLE = {
  fan: FAN,
  du: DU, jule: { ...E1.jule14, voice: 'JULE' }, papa: { ...E1.papa, voice: 'PAPA' }, mama: E1.mama,
  becker: E1.becker, brandt: E1.brandt, polizist: E1.polizist, bm: BM, bmohne: { ...BM, hat: undefined }, lore: LORE,
  baecker: { voice: 'BAECKER', build: 'fat', h: 1.72, skin: '#f0b79a', nose: 'rund', noseC: '#e2836f', blush: .6, bags: .6, stache: 'big', stacheC: '#a8562f', hair: 'short', hairC: '#a8562f', hat: 'chef', outfit: 'apron', top: '#ffffff', apron: '#f2dcb4', schuerze: marke.shirt(148, '#8a3b22', { y: 6 }), pants: '#7a8496', shoes: '#ffffff', seed: 65 },
  ...Object.fromEntries(Array.from({ length: 24 }, (_, i) => ['m' + (i + 1), E1['m' + (i + 1)]])),
};
module.exports = Object.fromEntries(Object.entries(ALLE).map(([n, f]) => [n, { ...f, koerper2: true }]));
