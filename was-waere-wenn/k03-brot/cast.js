// Figuren "Dieser Baecker VERBRENNT jeden Morgen ein Brot"
const E1 = require('../ep01-ein-bein/cast.js'); require('../engine/rig.js').Look.fingerInk = 1;
const C = {}; for (const n in E1) if (/^m\d+$/.test(n)) C[n] = { ...E1[n], hat: undefined, free: undefined };
C.chef = { voice: 'BAECKER', build: 'fat', h: 1.78, skin: '#e3a27c', iris: '#4a3018', nose: 'breit', noseC: '#d8866a', bags: .8, wrinkles: .6, ears: 1.15, hair: 'buzz', hairC: '#b9b4ae', stache: 'big', stacheC: '#cfcac2', hat: 'chef', hatC: '#fffaf0', outfit: 'apron', top: '#6f9fc0', apron: '#fffaf0', pants: '#5c5470', shoes: '#f3ede2', seed: 401 };
C.nele = { voice: 'NELE', build: 'teen', h: 1.6, lash: 1, skin: '#f0c3a0', iris: '#3f7f8a', freckles: 1, nose: 'knopf', bags: 0, lips: '#c8605a', hair: 'ponytail', hairC: '#c8642c', outfit: 'apron', top: '#ef9a4a', apron: '#fff3dc', pants: '#3f5f94', shoes: '#e8553c', seed: 402 };
C.fischer = { voice: 'FISCHER', build: 'big', h: 1.82, skin: '#d08f68', iris: '#4f86b8', nose: 'rund', noseC: '#c8704f', bags: .8, wrinkles: .9, hair: 'messy', hairC: '#d8d4ce', beard: 1, stacheC: '#e4e0da', hat: 'beanie', hatC: '#c8433a', outfit: 'cardigan', top: '#efbe3a', top2: '#2f4a7a', pants: '#2f4a7a', shoes: '#2b2440', seed: 403 };
C.dorffrau = { ...E1.becker, free: undefined, voice: 'FRAU', glasses: undefined, hair: 'bun', hairC: '#8a7a78', top: '#4f8a86', top2: '#fff3dc', pants: '#5a4a6e', hunch: 0, h: 1.66, seed: 404 };
module.exports = C;
