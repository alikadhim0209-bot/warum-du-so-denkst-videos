// Besetzung der vier Folgen (und des Originals). Felder siehe doc_figur.md.
import { besetzung, passant } from './figur_besetzung.js';
const B = besetzung(), dale = {
  haar: 'dale', haarfarbe: '#634639', kleidung: 'hemd', farbe: '#f2c511', knoepfe: 2, hose: '#dccfb9', guertel: '#6a3a1c', schnalle: '#e8c34a', nase: true, glanz: '#cdb09d', saat: 0.2,
  brille: { art: 'sonne', farbe: '#eabd2e' }, brillensitz: 'weg', gesicht: { augen: 'halb', brauen: 'normal', mund: 'schief' },
  ...(B.held || {}),
};
const V = (a, b) => ({ ...a, ...b, gesicht: { ...(a.gesicht || {}), ...(b.gesicht || {}) } });
const polizist = {
  haar: 'seite', haarfarbe: '#5b4334', kleidung: 'uniform', farbe: '#9298b0', hose: '#3b3743', krawatte: '#2c2833', hut: { art: 'polizei' }, saat: 1.1, statur: { breit: 1.06 }, bein: 1.06,
  gesicht: { augen: 'halb', brauen: 'wuetend', mund: 'klein' },
  ...(B.polizist || {}),
};
const oma = { haar: 'dutt', haarfarbe: '#c9c6cf', kleidung: 'kleid', farbe: '#8a4fa8', muster: 'blumen', kragen: '#fbf6fb', perlen: true, brille: { art: 'halb', farbe: '#d8a63a' }, brillensitz: 'nase', wimpern: true, saat: 2.1, groesse: 0.9, statur: { breit: 1.06, bauch: 0.05 }, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } };
const feuerwehr = { haar: 'kurz', haarfarbe: '#4a3328', kleidung: 'overall', farbe: '#3a3f55', streifen: '#ffd83a', hose: '#2c3044', hut: { art: 'feuerwehr', text: '9' }, bart: 'schnauzer', saat: 0.7, statur: { breit: 1.1 }, gesicht: { augen: 'halb', brauen: 'wuetend', mund: 'zu' } };

export const LOOKS = {
  // ---------- Dale in allen Aufzuegen ----------
  dale,
  daleBrille: V(dale, { brillensitz: 'auf', gesicht: { mund: 'grinsen' } }),
  daleHoch: V(dale, { brillensitz: 'hoch' }),
  dalePelz: V(dale, { kleidung: 'pelzmantel', farbe: '#8a5a38', innen: dale.farbe, aermel: '#8a5a38', brillensitz: 'auf', goldkette: true, uhr: 'l', gesicht: { mund: 'grinsen' } }),
  daleUhr: V(dale, { brillensitz: 'auf', uhr: 'l' }),
  daleVerkaeufer: V(dale, { krawatte: '#c8303a', knoepfe: 0, bart: 'klebe', bartfarbe: '#2c1c18', kragen: true, gesicht: { augen: 'offen', mund: 'laecheln' } }),
  daleMedaille: V(dale, { brillensitz: 'auf', medaille: { text: 'SAFEST DRIVER' }, gesicht: { mund: 'grinsen' } }),
  daleHaendler: V(dale, { hut: { art: 'stroh' }, kragen: true }),
  // ---------- Figuren des Originals ----------
  kid: { haar: 'kid', haarfarbe: '#a4552a', kleidung: 'tshirt', farbe: '#45a42d', guertel: null, hose: '#4b566e', saat: 0.9, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'offen' } },
  kid2: { haar: 'lockig', haarfarbe: '#4a332c', kleidung: 'hemd', farbe: '#23744a', streifen: '#b4e226', knoepfe: 1, guertel: null, hose: '#26694a', saat: 1.7, bein: 1.15, gesicht: { augen: 'weit', brauen: 'keine', mund: 'traurig' } },
  chef: { haar: 'slick', haarfarbe: '#23222c', kleidung: 'anzug', farbe: '#2b4375', hose: '#22345c', innen: '#fbf9fb', krawatte: '#c22a33', nadel: '#f2c23a', saat: 0.4, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'laecheln' } },
  doktor: { haar: 'grau', haarfarbe: '#c9c5c2', kleidung: 'kittel', farbe: '#eeebee', innen: '#a9c8e4', hose: '#5a6478', krawatte: '#3a68b0', stethoskop: true, saat: 1.4, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'klein' } },
  polizist,
  ruhigeFrau: { haar: 'zottel', haarfarbe: '#2b2024', kleidung: 'hoodie', farbe: '#a3204c', hose: '#33416e', ohr: 'stoepsel', saat: 2.6, gesicht: { augen: 'halb', brauen: 'streng', mund: 'klein' } },
  // ---------- Folge Parkkralle ----------
  geiger: { haar: 'slick', haarfarbe: '#2a2126', kleidung: 'frack', farbe: '#2a2733', hose: '#242230', innen: '#fdfbfd', fliege: '#fbf8fb', einstecktuch: false, saat: 0.6, bein: 1.08, statur: { breit: 0.95 }, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } },
  feuerwehr1: feuerwehr,
  feuerwehr2: V(feuerwehr, { haar: 'kid', haarfarbe: '#b0602c', bart: null, saat: 2.2, statur: { breit: 1.0 }, hut: { art: 'feuerwehr', text: '9', farbe: '#f2b51c' }, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'zaehne' } }),
  abschlepper: { haar: 'kurz', haarfarbe: '#3c2a22', kleidung: 'warnweste', farbe: '#5b6b86', weste: '#ff7d1c', hose: '#3f4a68', guertel: '#33271f', hut: { art: 'kappe', farbe: '#d9552a', text: 'TOW ' }, bart: 'stoppel', bartfarbe: '#4a3a34', saat: 1.9, statur: { breit: 1.08, bauch: 0.1 }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  platzwart: { haar: 'glatze', haarfarbe: '#6b5a50', kleidung: 'overall', farbe: '#5f7488', hose: '#4e6276', schild: 'IMPOUND', bart: 'schnauzer', saat: 2.9, statur: { breit: 1.1, bauch: 0.12 }, gesicht: { augen: 'halb', brauen: 'traurig', mund: 'zu' } },
  beamtin: { haar: 'dutt', haarfarbe: '#7a4a2e', kleidung: 'anzug', farbe: '#5e4a78', hose: '#4a3a62', innen: '#fdfafd', klammer: false, einstecktuch: false, brille: { art: 'eckig', farbe: '#2a1c26' }, brillensitz: 'auf', wimpern: true, saat: 1.2, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } },
  assistent: { haar: 'seite', haarfarbe: '#8a6238', kleidung: 'hemd', farbe: '#dfe6f2', krawatte: '#4a7a5a', knoepfe: 0, hose: '#5a5148', guertel: '#4a3020', brille: { art: 'rund', farbe: '#3a2c30' }, brillensitz: 'auf', saat: 0.1, groesse: 0.94, gesicht: { augen: 'offen', brauen: 'keine', mund: 'zu' } },
  oma: V(oma, { farbe: '#5d8f8c', hut: { art: 'haartuch', farbe: '#c4506a' } }),
  junge: { haar: 'kid', haarfarbe: '#c98b3a', kleidung: 'hemd', farbe: '#3d86d8', streifen: '#ffffff', knoepfe: 0, guertel: null, hose: '#8a6a48', hut: { art: 'kappe', farbe: '#e0412f' }, saat: 0.8, groesse: 0.68, bein: 0.82, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o' } },
  zeitungsmann: { haar: 'glatze', haarfarbe: '#8a7f78', kleidung: 'regenmantel', farbe: '#c0a06a', hose: '#5a4c40', brille: { art: 'halb', farbe: '#4a3a30' }, brillensitz: 'nase', bart: 'schnauzer', saat: 2.4, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  // ---------- Folge Bodenschwelle ----------
  ruhiger: { haar: 'zottel', haarfarbe: '#b9b6bc', kleidung: 'strickjacke', farbe: '#8a5a36', innen: '#efe6d4', innenknopf: true, hose: '#5c5148', schuhe: 'haus', saat: 1.5, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  ruhigerRegen: { haar: 'zottel', haarfarbe: '#b9b6bc', kleidung: 'regenmantel', farbe: '#8c97a6', hose: '#5c5148', saat: 1.5, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  nachbarin: { haar: 'lockig', haarfarbe: '#c2622e', kleidung: 'bademantel', farbe: '#f09ab8', hose: '#fdf9f5', aermel: '#f09ab8', wimpern: true, schuhe: 'haus', saat: 0.3, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' } },
  kuchendame: V(oma, { farbe: '#d86a7c', muster: 'punkte', perlen: false, schuerze: '#fdfaf4', haarfarbe: '#e4e0e2', gesicht: { augen: 'strahlend', mund: 'laecheln' } }),
  toupetmann: { haar: 'glatze', haarfarbe: '#8a5a34', kleidung: 'hemd', farbe: '#e8edf4', karo: '#6a9ad8', knoepfe: 4, hose: '#a08a60', hut: { art: 'toupet', farbe: '#7a4722' }, saat: 2.0, statur: { bauch: 0.14 }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  gartenzwerg: { haar: 'ohne', kleidung: 'hemd', farbe: '#2f70c8', knoepfe: 3, guertel: '#3a2418', hose: '#8a5a34', hut: { art: 'zipfel' }, bart: 'voll', bartfarbe: '#fbfaf8', saat: 0.5, groesse: 0.34, bein: 0.45, gesicht: { augen: 'offen', brauen: 'keine', mund: 'zu' } },
  // ---------- Folge Kilometerzaehler ----------
  kaeuferin: { haar: 'pferdeschwanz', haarfarbe: '#9a5a2c', kleidung: 'strickjacke', farbe: '#3f9a58', innen: '#fdf6ea', hose: '#3f5a94', wimpern: true, saat: 1.0, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } },
  krankenschwester: { haar: 'dutt', haarfarbe: '#4a332e', kleidung: 'kittel', kasack: true, farbe: '#8cc8ea', hose: '#7ab8dc', hut: { art: 'schwester' }, augenringe: true, wimpern: true, saat: 1.8, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'zu' } },
  vater: { haar: 'zottel', haarfarbe: '#8a5f3a', kleidung: 'hemd', farbe: '#8fa3b8', knoepfe: 2, hose: '#4a5872', guertel: '#4a3020', tragetuch: '#e0a23c', fleck: true, augenringe: true, bart: 'stoppel', saat: 0.25, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'wellig' } },
  reifentreter: { haar: 'kurz', haarfarbe: '#6a4a34', kleidung: 'hemd', farbe: '#c4473a', karo: '#3a2a3a', knoepfe: 4, hose: '#4a6090', guertel: '#5a3420', hut: { art: 'kappe', farbe: '#3d6e4a' }, bart: 'schnauzer', saat: 2.7, statur: { breit: 1.12, bauch: 0.26 }, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } },
  mietoma: V(oma, { farbe: '#8a4fb4' }),
  dmv: { haar: 'glatze', haarfarbe: '#4a3a38', kleidung: 'anzug', farbe: '#34323f', hose: '#2a2833', krawatte: '#3f7a6a', brille: { art: 'eckig', farbe: '#2a1c22' }, brillensitz: 'auf', saat: 1.3, statur: { bauch: 0.08 }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  regenmann: { haar: 'seite', haarfarbe: '#574a48', kleidung: 'regenmantel', farbe: '#7f8894', hose: '#3d3a44', krawatte: '#44506a', brille: { art: 'rund', farbe: '#2a1c22' }, brillensitz: 'auf', uhr: 'l', uhrfarbe: '#3a3a44', saat: 2.3, gesicht: { augen: 'offen', brauen: 'normal', mund: 'zu' } },
  schreiber: { haar: 'seite', haarfarbe: '#7a6a5c', kleidung: 'hemd', farbe: '#e6e0d2', krawatte: '#6a5a8a', knoepfe: 0, hose: '#5a5160', hut: { art: 'kappe', farbe: '#3f7d58' }, saat: 0.95, gesicht: { augen: 'muede', brauen: 'normal', mund: 'zu' } },
  fahrgastTaxi: { haar: 'slick', haarfarbe: '#3a2c28', kleidung: 'anzug', farbe: '#6a6f7c', hose: '#585c68', krawatte: '#d0a030', saat: 1.6, uhr: 'l', gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } },
  // ---------- Folge Blitzer ----------
  rennfahrer: { haar: 'slick', haarfarbe: '#3f3a40', schlaefen: '#b9b9c2', kleidung: 'overall', farbe: '#2b3f7c', streifen: '#e9e6ee', hose: '#22336a', brille: null, saat: 0.45, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } },
  rennfahrerHelm: { haar: 'slick', haarfarbe: '#3f3a40', schlaefen: '#b9b9c2', kleidung: 'overall', farbe: '#2b3f7c', streifen: '#e9e6ee', hose: '#22336a', hut: { art: 'rennhelm' }, saat: 0.45, gesicht: { augen: 'halb', brauen: 'keine', mund: 'zu' } },
  polizistOhneHut: V(polizist, { hut: null, streif: true, gesicht: { augen: 'halb' } }),
  kumpel: { haar: 'kurz', haarfarbe: '#2a2124', kleidung: 'tshirt', farbe: '#d02a34', guertel: '#2a2228', hose: '#3a4668', brille: { art: 'sonne', farbe: '#2a2630', glas: '#23222c' }, brillensitz: 'auf', bart: 'stoppel', saat: 1.95, statur: { breit: 1.1 }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'grinsen' } },
  fahrgast: { haar: 'kid', haarfarbe: '#8a5230', kleidung: 'hemd', farbe: '#45a42d', knoepfe: 2, guertel: '#4a3020', hose: '#566080', saat: 2.5, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'offen' } },
  kunde: { haar: 'zottel', haarfarbe: '#a06a3c', kleidung: 'bademantel', farbe: '#5f8fd0', aermel: '#5f8fd0', hose: '#fdf9f5', schuhe: 'haus', saat: 1.05, gesicht: { augen: 'muede', brauen: 'normal', mund: 'laecheln' } },
  richterin: { haar: 'dutt', haarfarbe: '#b4b1ba', kleidung: 'robe', farbe: '#2b2733', aermel: '#2b2733', brille: { art: 'halb', farbe: '#c9a04a' }, brillensitz: 'nase', augenringe: true, wimpern: true, saat: 1.65, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } },
  fotograf: { haar: 'lockig', haarfarbe: '#3a2a26', kleidung: 'strickjacke', farbe: '#c08a3a', innen: '#f4efe6', hose: '#5a5148', saat: 2.15, gesicht: { augen: 'offen', mund: 'laecheln' } },
};
// acht weitere Polizisten: gleiche Uniform, andere Koepfe, blasser Streifen vom Hut
[['kurz', '#2d2326'], ['kid', '#b86a30'], ['lockig', '#3b2a26'], ['slick', '#8a6a3c'], ['glatze', '#6a5a52'], ['zottel', '#d0a85a'], ['grau', '#c6c2c4'], ['pferdeschwanz', '#6a3e28']].forEach(([haar, haarfarbe], i) => {
  LOOKS['polizist' + (i + 2)] = V(LOOKS.polizistOhneHut, { haar, haarfarbe, saat: 0.4 + i * 0.77, statur: { breit: [1.0, 0.94, 1.1, 1.02, 1.08, 0.96, 1.0, 0.93][i], bauch: [0, 0, 0.16, 0, 0.2, 0, 0.05, 0][i] }, bein: [1.1, 0.92, 1, 1.14, 0.9, 1.04, 0.98, 1][i], bart: [null, null, 'schnauzer', null, 'schnauzer', 'stoppel', null, null][i], wimpern: haar === 'pferdeschwanz', gesicht: { augen: ['halb', 'offen', 'halb', 'wuetend', 'halb', 'muede', 'halb', 'offen'][i], brauen: ['normal', 'hoch', 'streng', 'wuetend', 'traurig', 'normal', 'skeptisch', 'normal'][i], mund: ['zu', 'o', 'zu', 'traurig', 'zu', 'wellig', 'klein', 'zu'][i] } });
});
// Passanten und Nachbarn (Erwachsene) fuer den Hintergrund
[
  { haar: 'lang', haarfarbe: '#5a3a26', kleidung: 'kleid', farbe: '#3f8f9c', muster: 'punkte', wimpern: true },
  { haar: 'kurz', haarfarbe: '#3a2a26', kleidung: 'hemd', farbe: '#e8764a', knoepfe: 4, hose: '#4a5a80' },
  { haar: 'pferdeschwanz', haarfarbe: '#d8a24a', kleidung: 'tshirt', farbe: '#e6557e', hose: '#3c4a78', guertel: null, wimpern: true },
  { haar: 'slick', haarfarbe: '#2c2630', kleidung: 'anzug', farbe: '#6b6f80', hose: '#5a5e70', krawatte: '#3a78c0' },
  { haar: 'glatze', haarfarbe: '#7a5a44', kleidung: 'strickjacke', farbe: '#6a7f4a', hose: '#6a5a4a', brille: { art: 'rund' }, brillensitz: 'auf' },
  { haar: 'lockig', haarfarbe: '#2c2024', kleidung: 'hoodie', farbe: '#4b63b8', hose: '#33384c' },
  { haar: 'seite', haarfarbe: '#9a5b2e', kleidung: 'latzhose', farbe: '#f0ece2', hose: '#44689c' },
  { haar: 'dutt', haarfarbe: '#8a8088', kleidung: 'strickjacke', farbe: '#b0567a', innen: '#fdf6ee', hose: '#4a4458', wimpern: true },
  { haar: 'zottel', haarfarbe: '#7a4a2a', kleidung: 'tshirt', farbe: '#7a4fc0', guertel: null, hose: '#3b4a5a' },
  { haar: 'grau', haarfarbe: '#cfcbca', kleidung: 'hemd', farbe: '#6fb6d8', knoepfe: 4, hose: '#8a7a60', bart: 'schnauzer', bartfarbe: '#cfcbca' },
].forEach((l0, i) => {
  const l = passant(B, l0, i);
  LOOKS['passant' + (i + 1)] = { saat: (i * 1.31) % 3, groesse: 0.92 + ((i * 37) % 17) / 100, bein: 0.95 + ((i * 23) % 13) / 100, gesicht: { augen: ['offen', 'halb', 'offen', 'halb', 'offen'][i % 5], brauen: ['normal', 'hoch', 'normal', 'skeptisch'][i % 4], mund: ['zu', 'laecheln', 'klein'][i % 3] }, ...l };
  LOOKS['nachbar' + (i + 1)] = LOOKS['passant' + (i + 1)];
});
export const PASSANTEN = Array.from({ length: 10 }, (_, i) => LOOKS['passant' + (i + 1)]);
export const variante = V;
