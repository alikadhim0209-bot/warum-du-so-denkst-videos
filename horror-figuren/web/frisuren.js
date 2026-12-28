// Die Frisuren des Films "Frisch geflochten" (Bahnen im Raum des Kopfknochens, Meter)
import { richt } from './haar.js';
const ROT = '#7a1f2b', hinten = (s) => ({ s, bahn: [[s * .088, -.05, -.095], [s * .085, -.12, -.115], [s * .078, -.22, -.135], [s * .070, -.34, -.140], [s * .066, -.44, -.135]], aussen: [s * .12, .1, -1], breite: .0185, gummi: ROT, quaste: .07 });
export const FRISUR = {
  hinten: { art: 'hinten', wirbel: 1, zoepfe: [1, -1].map(hinten) },
  // Alltag im Film: Wirbel nur angedeutet, keine hellen Punkte (sie wuerden den Schluss verraten)
  still: { art: 'hinten', wirbel: .78, punkte: 0, zoepfe: [1, -1].map(hinten) },
  // nachts beim Flechten: einer fertig, der andere liegt ueber der Schulter und ist unten noch offen
  flecht: { art: 'hinten', wirbel: .78, punkte: 0, zoepfe: [{ s: 1, bahn: [[.092, -.062, -.060], [.120, -.082, -.004], [.122, -.100, .066], [.106, -.150, .135], [.092, -.205, .165], [.086, -.235, .172]], aussen: (k) => (k < .3 ? [.8, .4, -.7 + k * 3] : [.5, .25, 1]), breite: .0195, gummi: ROT, quaste: .012 }, hinten(-1)] },
  vorn: { art: 'vorn', saat: 9, wirbel: 1, zoepfe: [1, -1].map((s) => ({ s, bahn: [[s * .088, -.055, .085], [s * .092, -.12, .110], [s * .090, -.22, .150], [s * .084, -.32, .165], [s * .082, -.40, .160]], aussen: [s * .12, .1, 1], breite: .0185, gummi: ROT, quaste: .07 })) },
  schief: { art: 'hinten', saat: 31, wirbel: 0, lose: .9, haerchen: 900, ziel: (s) => richt(s > 0 ? 142 : -168, -30), raus: .010, zoepfe: [{ s: 1, bahn: [[.082, -.050, -.056], [.108, -.080, -.020], [.120, -.098, .030], [.118, -.130, .085], [.110, -.190, .140], [.102, -.275, .175], [.096, -.365, .185]], aussen: (k) => (k < .3 ? [.8, .4, -.7 + k * 3] : [.5, .25, 1]), breite: .0195, gummi: '#3c6e7a', quaste: .06, lose: .45 }] },
  offen: { art: 'hinten', wirbel: 1, zoepfe: [], vorhang: {} },
};
