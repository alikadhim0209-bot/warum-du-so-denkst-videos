// Figuren "Opas Wecker". L/R = Bildseiten der Vorderansicht.
//   opab = Schlafanzug (Bett, Haustuer)   opaj = Jacke ueber dem Schlafanzug (Weg, Bahnuebergang)   lok = Lokfuehrer (Warnweste, Vollbart)
//   g1 .. g11 = Leute im Nachtbus, busf = Busfahrer (zusammen zwoelf)   dorf1, dorf2 = Nachbarn
const E1 = require('../ep01-ein-bein/cast.js'), E15 = require('../ep15-montag/cast.js');
require('../engine/rig.js').Look.fingerInk = 1;
const OHNE = { free: undefined, chair: undefined, koerperteil: undefined, badge: undefined, schuh: undefined };
const HOSE = '#b9c9dc';
const knoepfe = (c, r) => { r.line(c, [[0, -100], [0, 120]], 5, '#7d92ac'); for (let i = 0; i < 4; i++) r.shape(c, r.ell(11, -60 + i * 42, 6), '#ffffff', { lw: 4, sh: false }); };
const OPA = { ...E1.opasteht, ...OHNE, voice: 'OPA', h: 1.72, pants: HOSE, shoes: '#8a4a3a', seed: 201 };
const C = {
  opab: { ...OPA, outfit: 'tshirt', pattern: 'stripes', top: HOSE, top2: '#dfe8f2', sleeve: HOSE, cuff: '#94a9c2', badge: knoepfe },
  opaj: { ...OPA, outfit: 'cardigan', top: '#c77b35', top2: '#dfe8f2', sleeve: '#c77b35', cuff: '#8a4f22' },
  lok: { voice: 'LOK', build: 'adult', h: 1.84, skin: '#c98f66', iris: '#4a2a18', nose: 'rund', bags: .5, wrinkles: .4, hair: 'short', hairC: '#3a2620', beard: 1, bartart: 'straehnen', stacheC: '#5a3a28', hat: 'flat', hatC: '#2f4a86', outfit: 'overall', top: '#f3ead6', over: '#ef8a2c', pants: '#2f3a5e', shoes: '#2b2440', seed: 202 },
  busf: { ...E1.busfahrer, seed: 203 }, dorf1: { ...E1.trommel, seed: 204 }, dorf2: { ...E1.akkordeon, seed: 205 }, kid1: { ...E1.kiga2, seed: 206 }, kid2: { ...E1.kiga4, seed: 207 },
};
['freund1', 'm1', 'jule14', 'm2', 'm3', 'kind3', 'm7', 'm8', 'freund3', 'm11', 'schwester'].forEach((n, i) => { C['g' + (i + 1)] = { ...E1[n], hat: undefined, seed: 210 + i }; });
// zwei Zeitalter von Opa fuer "seit zwanzig Jahren"
C.opab1 = { ...C.opab, hairC: '#5a4030', stacheC: '#5a4030', wrinkles: 0, bags: .2, old: 0 }; C.opab2 = { ...C.opab, hairC: '#a39a94', stacheC: '#a39a94', wrinkles: .5, bags: .6 };
module.exports = C;
