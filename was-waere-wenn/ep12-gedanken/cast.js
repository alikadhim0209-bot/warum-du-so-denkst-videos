// Figuren der Folge 12 "Gedanken" (Stand Probe). voice = Sprechername im Skript. Gesichter kommen aus Folge 1.
// PAPA traegt in dieser Folge immer die gruene Schirmmuetze; das ist sein Zeichen (Schirm runter = guckt nicht).
const E1 = require('../ep01-ein-bein/cast.js');
const DU = { ...E1.du13, voice: 'DU', free: true, plaster: undefined, bags: .35, freckles: 1, pants: '#7397dc' }; // helle Jeans: Beine muessen sich vom Acker abheben
const PAPA = { ...E1.papa, voice: 'PAPA', hat: 'cap', hatC: '#3f8a4e', plaster: undefined, nasenPflaster: true, outfit: 'overall', top: '#fff0cf', over: '#2f5f7a', pants: '#2f5f7a', shoes: '#4a2f22' };
const ALLE = {
  du: DU, du4: { ...DU, freckles: undefined, bags: .2, build: 'toddler', h: 1.05 }, du7: { ...DU, bags: .3, build: 'kid', h: 1.25 }, du9: { ...DU, bags: .3, build: 'kid', h: 1.32 }, du11: { ...DU, build: 'kid', h: 1.45 },
  papa: PAPA, papafrei: { ...PAPA, hatC: '#3f8a4e' }, mama: E1.mama, jule: { ...E1.jule14, voice: 'JULE' }, jule7: { ...E1.jule10, voice: 'JULE' },
  brandt: E1.brandt, becker: E1.becker, buergermeister: { ...E1.buergermeisterin, voice: 'BUERGERMEISTER' }, aerztin: E1.aerztin, bote: { ...E1.fahrer, voice: 'PAKETBOTE' },
  maedchen: { ...E1.kind2, voice: 'MAEDCHEN', h: 1.2, build: 'toddler', shorts: 0, outfit: 'dress', top: '#ffd23e', shoes: '#e8453c', seed: 61 },
  ...Object.fromEntries(Array.from({ length: 24 }, (_, i) => ['m' + (i + 1), E1['m' + (i + 1)]])),
};
// koerper2: neue Haende, neue Sitzhaltungen und weicher Schweisstropfen in engine/rig2.js. Schalter nur fuer neue Folgen, Folge 1 bis 11 haben ihn nicht.
module.exports = Object.fromEntries(Object.entries(ALLE).map(([n, f]) => [n, { ...f, koerper2: true }]));
