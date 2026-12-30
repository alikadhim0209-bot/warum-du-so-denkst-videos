// Figuren "In diesem Laden wird nicht geklaut". chefj = der Chef vor 67 Jahren, frauj = die Frau mit sieben
const E1 = require('../ep01-ein-bein/cast.js'), K4 = require('../k04-nachsitzen/cast.js'), R = require('../engine/rig.js'); R.Look.fingerInk = 1;
const C = {}; for (const n in K4) if (/^s\d+$/.test(n)) C[n] = { ...K4[n] };
C.specht = { voice: 'SPECHT', build: 'adult', h: 1.84, skin: '#efc6a4', iris: '#4a5a6a', nose: 'haken', noseC: '#e09a80', stache: 'small', stacheC: '#4a3428', bags: .4, headS: [.92, 1.08], hair: 'side', hairC: '#4a3428', hat: 'flat', hatC: '#8a7a54', outfit: 'coat', top: '#c9b07a', tie: '#7a3f4a', pants: '#5a4f48', shoes: '#3a2a24', seed: 1101 };
C.chef = { voice: 'CHEF', build: 'adult', h: 1.7, old: 1, skin: '#eec4aa', iris: '#5f86a8', nose: 'breit', noseC: '#df9a88', ears: 1.45, stache: 'big', stacheC: '#f2f0ee', glasses: 'round', glassC: '#8a6a3a', bags: 1, wrinkles: 1, hair: 'bald', hairC: '#eeeae6', outfit: 'coat', top: '#8fb0c4', tie: '#c8433a', pants: '#5a5f78', shoes: '#2e2a38', hunch: 8, seed: 1102 };
C.chefj = { ...C.chef, voice: undefined, old: 0, h: 1.78, wrinkles: 0, bags: 0, hunch: 0, glasses: undefined, stache: undefined, hair: 'side', hairC: '#5a3a24' };
C.frau = { voice: 'FRAU', build: 'woman', h: 1.54, old: 1, lash: 1, skin: '#d8a27c', iris: '#4a3020', nose: 'knopf', freckles: 1, bags: .8, wrinkles: 1, blush: .5, lips: '#b8504f', hair: 'curly', hairC: '#e6e2e6', outfit: 'coat', top: '#7a5fa8', tie: '#f2c14a', pants: '#4a4668', shoes: '#c8433a', hunch: 6, seed: 1103 };
C.frauj = { build: 'toddler', h: 1.08, lash: 1, skin: '#d8a27c', iris: '#4a3020', nose: 'knopf', freckles: 1, hair: 'curly', hairC: '#4a2f22', outfit: 'dress', top: '#7a5fa8', pants: '#d8a27c', shoes: '#c8433a', seed: 1104 };
C.mann = { ...E1.m3, hat: undefined, free: undefined, voice: undefined };
module.exports = C;
