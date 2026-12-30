// Figuren "Nummer 48 wartet seit 11 TAGEN". pohl (Tag 1), pohl4 (Stoppeln), pohl9/pohl11 (Bart). Familie Kessler im Schlafanzug: vater mutter bub maedel
const E1 = require('../ep01-ein-bein/cast.js'), R = require('../engine/rig.js'); R.Look.fingerInk = 1;
const C = {}; for (const n in E1) if (/^m\d+$/.test(n)) C[n] = { ...E1[n], hat: undefined, free: undefined };
C.pohl = { voice: 'POHL', build: 'adult', h: 1.78, skin: '#f0c4a2', iris: '#6a5a3a', nose: 'rund', noseC: '#e39c84', bags: .4, ears: 1.15, hair: 'side', hairC: '#8a5f3a', outfit: 'suit', top: '#7f9a5f', tie: '#c8433a', pants: '#5a4a5e', shoes: '#4a3226', seed: 801 };
C.pohl4 = { ...C.pohl, stubble: 1, stubbleC: '#7a5230', bags: .7 }; C.pohl11 = { ...C.pohl, beard: 'full', beardC: '#8a5f3a', bags: 1, hair: 'messy' };
C.moeller = { build: 'woman', h: 1.6, lash: 1, old: .4, skin: '#e8b08c', iris: '#4f7f8f', nose: 'knopf', wrinkles: .6, lips: '#c8504f', hair: 'curly', hairC: '#c9c4cc', glasses: 'round', glassC: '#b8344e', outfit: 'cardigan', top: '#d8649a', top2: '#fff3ea', pants: '#5a5478', shoes: '#c8433a', seed: 802 };
const PYJ = (a, b) => ({ outfit: 'tshirt', pattern: 'stripes', top: a, top2: b, sleeve: a, pants: a, shoes: '#e58a6a', cord: undefined }), FAM = { skin: '#dba67c', iris: '#3a2a18', nose: 'lang', noseC: '#cf8f68' };
C.vater = { ...FAM, voice: 'VATER', build: 'fat', h: 1.8, bags: .8, stache: 'big', stacheC: '#3a2a28', hair: 'side', hairC: '#3a2a28', ...PYJ('#7fa8d8', '#e6f0fa'), seed: 803 };
C.mutter = { ...FAM, voice: 'MUTTER', build: 'woman', h: 1.66, lash: 1, lips: '#b8504f', hair: 'bun', hairC: '#6a3a26', ...PYJ('#e58aa8', '#fde6ee'), seed: 804 };
C.mutters = { ...C.mutter, voice: undefined, outfit: 'cardigan', pattern: undefined, top: '#8a6ac8', sleeve: undefined, top2: '#fff3ea', pants: '#4a5a7e', shoes: '#ff9ab8' };
C.bub = { ...FAM, build: 'kid', h: 1.24, hair: 'bowl', hairC: '#3a2a28', ...PYJ('#7ec8a0', '#e6f8ee'), seed: 805 };
C.maedel = { ...FAM, build: 'toddler', h: 1.02, lash: 1, hair: 'pigtails', hairC: '#6a3a26', tieC: '#ffd23e', ...PYJ('#f2c14a', '#fff3cf'), seed: 806 };
C.wurst = { voice: 'WURSTMANN', build: 'big', h: 1.86, skin: '#e9a688', iris: '#5a6a80', nose: 'breit', noseC: '#d97f66', blush: .7, bags: 1, stubble: 1, stubbleC: '#6a4a3a', hair: 'buzz', hairC: '#6a4a3a', hat: 'cap', hatC: '#d8392f', outfit: 'apron', top: '#ffffff', apron: '#d8392f', pants: '#4a5268', shoes: '#2e2a38', seed: 807 };
module.exports = C;
