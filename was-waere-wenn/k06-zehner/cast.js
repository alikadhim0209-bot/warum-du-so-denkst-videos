// Figuren "Er steht seit 6 STUNDEN auf dem Zehner". Badegaeste bad1..bad20 und Kinder bk1..bk8 aus Folge 17
const E1 = require('../ep01-ein-bein/cast.js'), E17 = require('../ep17-wetter/cast.js'), R = require('../engine/rig.js'), { shape, line, ell, rr, smooth } = R; R.Look.fingerInk = 1;
const C = {}; for (const n in E17) if (/^(bad\d+|bk\d+)$/.test(n)) C[n] = { ...E17[n], voice: undefined };
// Badekappe mit Blumen, von allen Seiten gleich
const KAPPE = (c, vorn, i) => { if (!vorn) return; shape(c, q => { q.moveTo(-154, -34); q.bezierCurveTo(-160, -226, 160, -226, 154, -34); q.quadraticCurveTo(0, -104, -154, -34); q.closePath(); }, '#f6f1e6', { lw: 8, shW: 24 }); [[-104, -104, '#e2557a'], [-46, -150, '#f2b63c'], [24, -166, '#3f8fc9'], [88, -122, '#e2557a'], [-6, -112, '#5fae8a'], [118, -72, '#f2b63c']].forEach(([x, y, f]) => { for (let a = 0; a < 5; a++) shape(c, ell(x + 13 * Math.cos(a * 1.257), y + 13 * Math.sin(a * 1.257), 10), f, { lw: 3.5, sh: false }); shape(c, ell(x, y, 7), '#fff3c4', { lw: 3, sh: false }); }); };
const NACKT = E17.bad1;
C.dieter = { voice: 'DIETER', build: 'adult', h: 1.8, skin: '#eebd98', iris: '#5a6a80', nose: 'breit', noseC: '#df9474', stache: 'big', stacheC: '#7a4a2c', bags: .5, wrinkles: .3, hair: 'short', hairC: '#7a4a2c', outfit: 'overall', top: '#f4efe2', over: '#3f6fb0', pants: '#3f6fb0', shoes: '#4a3a34', seed: 611 };
C.eismann = { ...E1.eismann, free: undefined, voice: 'EISMANN', hat: undefined, outfit: 'tshirt', top: '#f7a6bd', sleeve: '#f7a6bd', apron: '#ffffff', pants: '#5c6a94', seed: 612 };
// ohne eigene Arme: beim Haendehalten malt die Szene sie
for (const n of ['dieter', 'eismann']) C[n + 'o'] = { ...C[n], dims: { arm: [2, 2], aw: 3 }, handS: .01 };
C.kind = { ...E17.bk1, voice: 'KIND', build: 'toddler', h: 1.12, skin: '#e2a982', iris: '#3a2a20', freckles: 1, nose: 'knopf', hair: 'messy', hairC: '#c46a2c', lash: undefined, top: '#e2a982', sleeve: '#e2a982', shorts: '#38a3a5', pants: '#38a3a5', shoes: '#e2a982', sole: '#e2a982', seed: 613 };
C.krause = { ...NACKT, voice: undefined, build: 'woman', h: 1.52, old: 1, lash: 1, skin: '#f1cbb2', iris: '#4f86b0', nose: 'rund', noseC: '#e8a08c', bags: .9, wrinkles: 1, blush: .6, lips: '#cf4f5f', hair: 'bald', hairC: '#f2f0f4', glasses: undefined, top: '#7a4fb0', sleeve: '#f1cbb2', shorts: '#7a4fb0', pants: '#7a4fb0', shoes: '#f1cbb2', sole: '#f1cbb2', kopfteil: KAPPE, seed: 614 };
C.meister = { ...NACKT, voice: undefined, build: 'big', h: 1.86, skin: '#c98a5f', iris: '#3a2418', nose: 'breit', hair: 'buzz', hairC: '#2f2434', top: '#fff6e2', sleeve: '#fff6e2', shorts: '#e2453a', pants: '#e2453a', shoes: '#c98a5f', sole: '#c98a5f', seed: 615 };
for (const n of ['akkordeon', 'tuba', 'trommel']) C[n] = { ...E1[n], free: undefined };
module.exports = C;
