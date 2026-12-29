// Figuren der Folge 18 "Schritte". Aufbau wie Folge 16 und 17; dieselben Gesichter fuer DU, Mama, Papa.
//   du (1,45 m, gelbes T-Shirt mit @alis.clips_22)    mira (1,43 m, dunkle Locken, orange Regenjacke)    mama  papa
//   polizist  einbrecher (Ringelpulli, Augenmaske)    ACHTUNG: 'L'/'R' = Bildseiten der Vorderansicht, die eigene rechte Hand ist 'L'
const R = require('../engine/rig.js'), E1 = require('../ep01-ein-bein/cast.js'), E11 = require('../ep11-tuerklinke/cast.js'), E14 = require('../ep14-pausenbrot/cast.js'), E16 = require('../ep16-stufen/cast.js');
const { HALBSCHUH } = E11.TEILE, T16 = E16.TEILE; R.Look.fingerInk = 1; const C = {};
C.du = E16['du10.83'];
C.mama = { ...E14.mama }; C.papa = { ...E14.papak, koerperteil: undefined, aermelhoch: undefined, schuh: HALBSCHUH('#33283a'), voice: 'PAPA' };
C.mira = { voice: 'MIRA', build: 'kid', h: 1.43, dims: { ...C.du.dims }, skin: '#b97a50', nose: 'klein', noseC: '#a5663e', iris: '#4a2c18', lash: 1, blush: .6, ears: .95, hair: 'curly', hairC: '#2f1d1c', browC: '#2f1d1c', browW: 11, outfit: 'tshirt', top: '#ef7d2e', sleeve: '#ef7d2e', top2: '#f9b27a', pants: '#3f5f8f', shoes: '#f2f0ea', sole: '#d8433a', schuhS: C.du.schuhS, seed: 1802 };
C.polizist = { ...E1.polizist, free: undefined, seed: 1803 };
C.einbrecher = { voice: 'EINBRECHER', build: 'adult', h: 1.8, skin: '#e8b48c', nose: 'lang', noseC: '#d99574', iris: '#4a6a4a', bags: .5, stubble: 1, ears: 1.15, hat: 'mask', hatC: '#2f2c55', outfit: 'tshirt', pattern: 'stripes', top: '#ffffff', top2: '#2f2c55', sleeve: '#2f2c55', pants: '#3b3860', shoes: '#1c1c3a', seed: 1804 };
module.exports = C; Object.defineProperty(C, 'TEILE', { enumerable: false, value: { ...T16 } });
