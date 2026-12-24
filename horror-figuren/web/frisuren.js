// Die Frisuren des Films "Frisch geflochten" (Bahnen im Raum des Kopfknochens, Meter)
const ROT = '#7a1f2b';
export const FRISUR = {
  hinten: { art: 'hinten', wirbel: 1, zoepfe: [1, -1].map((s) => ({ s, bahn: [[s * .088, -.05, -.095], [s * .085, -.12, -.115], [s * .078, -.22, -.135], [s * .070, -.34, -.140], [s * .066, -.44, -.135]], aussen: [s * .12, .1, -1], breite: .0185, gummi: ROT, quaste: .07 })) },
  vorn: { art: 'vorn', saat: 9, zoepfe: [1, -1].map((s) => ({ s, bahn: [[s * .088, -.055, .085], [s * .092, -.12, .110], [s * .090, -.22, .150], [s * .084, -.32, .165], [s * .082, -.40, .160]], aussen: [s * .12, .1, 1], breite: .0185, gummi: ROT, quaste: .07 })) },
};
