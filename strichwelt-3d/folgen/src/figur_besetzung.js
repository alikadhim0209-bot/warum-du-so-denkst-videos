// Besetzung je Folge: dieselbe Strichwelt, aber jede Folge hat ihre eigene Hauptfigur, eigene Polizisten und anders gekleidete Passanten.
// Ausgewaehlt ueber ?scene=FOLGE (page.html) oder ?besetzung=FOLGE (Probeseiten). Ohne Treffer bleibt die Besetzung des Originals.
// held ueberschreibt LOOKS.dale; alle Aufzuege (daleBrille, dalePelz, ...) leiten sich davon ab. Alles nur Kleidung, Haar, Bart, Brille: Masse des Koerpers bleiben gleich, damit Griffe und Sitzplaetze stimmen.
export const BESETZUNG = {
  // Falschparker: Lebemann mit Locken, Schnauzer und tuerkisem Hemd
  kralle: {
    held: { haar: 'lockig', haarfarbe: '#3a2620', glanz: '#b98a6c', kleidung: 'hemd', farbe: '#19bdb4', streifen: '#fff1cf', knoepfe: 2, hose: '#f3ead8', guertel: '#7a3a1c', bart: 'schnauzer', bartfarbe: '#3a2620', saat: 0.5, brille: { art: 'sonne', farbe: '#ff8a3c' } },
    polizist: { farbe: '#3f5a94', hose: '#2b3350', krawatte: '#1f2338', haar: 'kurz', haarfarbe: '#8a5a34', bart: 'schnauzer', bartfarbe: '#8a5a34' },
    dreh: 40, haar: 3,
  },
  // Briefkastenverkaeufer: blond, Seitenscheitel, lila Hemd, gelbe Krawatte
  schwelle: {
    held: { haar: 'seite', haarfarbe: '#e2a93a', glanz: '#fff0bf', kleidung: 'hemd', farbe: '#9a5cf0', knoepfe: 2, hose: '#3d4468', guertel: '#f2c23a', schnalle: '#fff2c0', schlips: '#ffd02e', saat: 1.3, brille: { art: 'sonne', farbe: '#ffffff' } },
    polizist: { farbe: '#c9a468', hose: '#6a4f34', krawatte: '#4a3324', haar: 'kurz', haarfarbe: '#3a2a24' },
    dreh: 150, haar: 5,
  },
  // Gebrauchtwagenhaendler: schwarzes Gelhaar, gezwirbelter Schnurrbart, oranger Anzug, gruene Krawatte
  tacho: {
    held: { haar: 'slick', haarfarbe: '#262334', glanz: '#a9b6ff', bart: 'klebe', bartfarbe: '#262334', kleidung: 'anzug', farbe: '#ff8a24', hose: '#d9661a', innen: '#fff8ea', krawatte: '#1f9a6a', einstecktuch: true, klammer: true, guertel: '#5a2c14', saat: 0.9, brille: { art: 'sonne', farbe: '#eabd2e' } },
    polizist: { farbe: '#5f7f78', hose: '#34443f', krawatte: '#22302c', haar: 'kid', haarfarbe: '#b0602c' },
    dreh: 220, haar: 7,
  },
  // Raser: feuerrote Zotteln, weisses Rennhemd mit rotem Brustring
  blitzer: {
    held: { haar: 'zottel', haarfarbe: '#e0561c', glanz: '#ffc79a', kleidung: 'tshirt', farbe: '#fbf8f2', streifen: '#e5262e', knoepfe: 0, hose: '#2f5fc4', guertel: '#231c28', schnalle: '#e9e6ee', saat: 2.4, brille: { art: 'sonne', farbe: '#2b2733', glas: '#ff8a1f' } },
    dreh: 290, haar: 2,
  },
};
// Neue Folgen brauchen hier keinen Eintrag: steht in FOLGE.text.json ein Feld "held": { "besetzung": { held, polizist, dreh, haar } }, gilt das.
const FOLGE = (() => { const q = new URLSearchParams(typeof location === 'undefined' ? '' : location.search); return q.get('besetzung') || (q.get('scene') || '').split('_')[0]; })();
const EIGENE = FOLGE && !BESETZUNG[FOLGE] && typeof fetch !== 'undefined' ? await fetch(`./${FOLGE}.text.json`).then((r) => (r.ok ? r.json() : null)).then((j) => j?.held?.besetzung).catch(() => null) : null;
export const besetzung = () => BESETZUNG[FOLGE] || EIGENE || {};
const HAARE = ['#2c2024', '#5a3a26', '#8a5230', '#c2622e', '#d8a24a', '#e8c878', '#3f3a48', '#a4552a', '#7a4a2a', '#cfcbca'];
// Farbton einer Hexfarbe um grad drehen (Saettigung und Helligkeit bleiben)
export function drehfarbe(hex, grad) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (d < 0.06) return hex;
  const h = ((M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + grad + 720) % 360, x = d * (1 - Math.abs(((h / 60) % 2) - 1)), k = Math.floor(h / 60), f = [[d, x, 0], [x, d, 0], [0, d, x], [0, x, d], [x, 0, d], [d, 0, x]][k];
  return '#' + f.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}
// Passant i neu einkleiden
export const passant = (B, l, i) => (B.dreh ? { ...l, farbe: drehfarbe(l.farbe, B.dreh + i * 23), haarfarbe: HAARE[(i * 3 + B.haar) % 10], ...(l.bartfarbe ? { bartfarbe: HAARE[(i * 3 + B.haar) % 10] } : {}) } : l);
