// Masse und Formen aller Fahrzeuge (Meter, vorn = +x). Neues Modell = neuer Eintrag.
const gerade = (x, y0, y1) => [[y0, x], [y1, x]];
const limo = { // rote Fliessheck-Limousine aus dem Original
  farbe: 0xf00a22, L: 4.75, W: 1.88, wb: 2.86, r: 0.37, sill: 0.25, innen: 0x5a2f34,
  plan: [[2.375, 0], [2.35, 0.56, 0.5], [2.2, 0.875, 0.3], [1.25, 0.94, 0.9], [-1.35, 0.945, 0.9], [-2.2, 0.875, 0.3], [-2.35, 0.55, 0.5], [-2.375, 0]],
  top: [[-2.4, 1.045], [-2.2, 1.075], [-1.9, 1.05], [-1.4, 1.02], [0, 0.975], [0.95, 0.95], [1.7, 0.895], [2.2, 0.825], [2.4, 0.79]],
  F: 1.02, RF: 0.14, RR: -0.86, R: -1.9, roof: 1.44, tw: 0.61, ecken: [0.34, 0.5, 0.55], glasdach: true, finne: true, lippe: 0.72,
  fenster: [{ tuer: 'F', b: [-0.18, -0.33], r: 0.03 }, { tuer: 'H', a: [-0.3, -0.44], b: [-1.2, -0.9], r: 0.03 }, { a: [-1.28, -0.97], r: 0.03 }], saeuleBis: -1.4,
  tueren: { F: { vorn: [[0.3, 0.9], [0.95, 0.88], [1.4, 0.86]], hinten: [[0.3, -0.26], [0.95, -0.26], [1.44, -0.4]] }, H: { vorn: [[0.3, -0.27], [0.95, -0.27], [1.44, -0.41]], hinten: [[0.3, -0.86], [0.7, -1.15], [1.0, -1.24], [1.44, -0.93]] } },
  kopf: { z: 0.5, xe: 1.86, y0: 0.625, y1: 0.775, keil: 0.55 }, grill: { z: 0.47, y0: 0.685, y1: 0.75, rund: 0.01, tief: 0.02 }, schlund: { z: 0.62, y0: 0.3, y1: 0.49, rund: 0.03 },
  rueck: { z: 0.66, xe: -1.95, y0: 0.845, y1: 0.955, band: true }, kz: [0.6], auspuff: [0.45, -0.45], diffusor: 0.17, stoss: 0.53, kofferY: 0.74, kofferZ: 0.62,
};
const gelaende = { // weisser/tuerkiser Gelaendewagen
  farbe: 0xf2f3f4, L: 4.75, W: 1.98, wb: 2.86, r: 0.405, rb: 0.27, sill: 0.34, innen: 0x6a5148, tuck: 0.04, schulter: 0.04,
  plan: [[2.375, 0], [2.36, 0.62, 0.4], [2.26, 0.92, 0.2], [1.3, 0.985, 0.9], [-1.4, 0.99, 0.9], [-2.26, 0.92, 0.22], [-2.35, 0.62, 0.4], [-2.375, 0]],
  top: [[-2.4, 1.1], [-2.2, 1.13], [-1.5, 1.125], [0, 1.1], [1.1, 1.09], [2.0, 1.05], [2.25, 1.02], [2.4, 1.0]],
  F: 1.12, RF: 0.5, RR: -1.98, R: -2.24, roof: 1.8, tw: 0.735, ecken: [0.16, 0.5, 0.12], reling: true, klappe: 'heck', kofferY: 0.62, kofferZ: 0.7, haubenSicke: 0.014,
  fenster: [{ tuer: 'F', b: [-0.16, -0.2] }, { tuer: 'H', a: [-0.27, -0.31], b: [-1.16, -1.14] }, { a: [-1.27, -1.24] }], saeuleBis: -1.3,
  tueren: { F: { vorn: [[0.4, 0.98], [1.1, 0.98], [1.7, 0.9]], hinten: [[0.4, -0.22], [1.1, -0.22], [1.8, -0.26]] }, H: { vorn: [[0.4, -0.23], [1.1, -0.23], [1.8, -0.27]], hinten: [[0.4, -0.9], [0.8, -1.16], [1.1, -1.22], [1.8, -1.2]] } },
  kopf: { z: 0.57, xe: 1.93, y0: 0.755, y1: 0.945, keil: 0.6, dicke: 0.03, rund: 0.02 }, grill: { z: 0.545, y0: 0.7, y1: 0.93, rund: 0.012, art: 'flaeche', emblem: 0.84 }, schlund: { z: 0.72, y0: 0.3, y1: 0.6, rund: 0.03 }, schlitze: [{ z: 0.79, b: 0.034, y0: 0.47, y1: 0.68 }],
  schwellerSchwarz: 0.11, rueck: { z: 0.7, xe: -2.08, y0: 0.9, y1: 1.05, rund: 0.02 }, kz: [0.76], stoss: 0.6, diffusor: 0.2, kofferraum: { x1: -1.35, y: 0.62, y1: 1.06 },
};
const pickup = { // schwarzer Pickup mit Dachlampen
  farbe: 0x14131c, L: 5.7, W: 2.02, wb: 3.55, r: 0.43, rb: 0.29, sill: 0.42, innen: 0x5b4a52, tuck: 0.03, schulter: 0.035, eckig: true, tonOben: 0.16, achsen: [1.84, -1.72],
  plan: [[2.85, 0], [2.84, 0.7, 0.4], [2.76, 0.95, 0.14], [1.4, 1.0, 0.9], [-1.6, 1.0, 0.9], [-2.8, 0.98, 0.08], [-2.84, 0.7, 0.3], [-2.85, 0]],
  top: [[-2.9, 1.16], [-0.8, 1.16], [0, 1.16], [1.2, 1.16], [2.4, 1.12], [2.9, 1.08]],
  F: 1.25, RF: 0.68, RR: -0.78, R: -0.98, roof: 1.9, tw: 0.77, ecken: [0.12, 0.4, 0.12], klappe: 'offen', haubenSicke: 0.022, heckWoelb: 0,
  fenster: [{ tuer: 'F', b: [0.16, 0.12] }, { tuer: 'H', a: [0.06, 0.02] }], sx: 0.42, sitze: [0.42, -0.42],
  tueren: { F: { vorn: [[0.4, 1.12], [1.1, 1.12], [1.8, 1.02]], hinten: [[0.4, 0.1], [1.1, 0.1], [1.9, 0.06]] }, H: { vorn: [[0.4, 0.09], [1.1, 0.09], [1.9, 0.05]], hinten: [[0.4, -0.86], [1.9, -0.86]] } },
  kopf: { z: 0.68, xe: 2.62, y0: 0.82, y1: 1.02, keil: 0, art: 'rund', rund: 0.02 }, grill: { z: 0.64, y0: 0.8, y1: 1.02, rund: 0.012, art: 'flaeche' }, schlund: { z: 0.86, y0: 0.4, y1: 0.68, rund: 0.03 }, schwellerSchwarz: 0.07,
  rueck: { z: 0.84, xe: -2.68, y0: 0.76, y1: 1.06, rund: 0.012, art: 'kasten', teilung: [0.5] }, kz: [0.72], stoss: 0.62, diffusor: 0.05, stossChrom: true, kofferraum: { x1: -1.06, y: 0.72, y1: 1.15 }, zusatz: 'pickup', spiegelM: 'schwarz', spiegel: [0.15, 0.17, 0.25], hofK: 3.2,
};
const sport = { // gruener Sportwagen mit Fluegeltueren
  farbe: 0x8ee60a, L: 4.6, W: 2.0, wb: 2.72, r: 0.36, rb: 0.3, sill: 0.17, innen: 0x24242c, tuck: 0.075, schulter: 0.1, radluft: 0.045, kotfluegel: 0.03,
  plan: [[2.3, 0], [2.2, 0.52, 0.5], [1.86, 0.93, 0.5], [1.2, 0.985, 0.6], [0.1, 0.93, 0.9], [-1.3, 1.0, 0.8], [-2.05, 0.96, 0.4], [-2.24, 0.6, 0.4], [-2.3, 0]],
  top: [[-2.35, 0.9], [-2.0, 0.955], [-1.3, 0.96], [-0.5, 0.87], [0.4, 0.84], [1.0, 0.865], [1.4, 0.875], [1.75, 0.82], [2.05, 0.7], [2.35, 0.55]],
  F: 1.22, RF: 0.06, RR: -0.5, R: -1.75, roof: 1.2, tw: 0.54, motorX1: 1.74, ecken: [0.5, 0.4, 0.6], haubenWoelb: 0.02, haubenSicke: 0.02, fensterRand: 0.035, rahmenV: 0.07, rahmenH: 0.17, glasHeck: 1,
  fenster: [{ tuer: 'F', b: [-0.72, -0.42], r: 0.04 }], saeulen: 'lack', fluegel: true, tueren: { F: { vorn: [[0.25, 0.86], [0.8, 1.02], [1.15, 0.9]], hinten: [[0.25, -0.42], [0.8, -0.52], [1.18, -0.42]], unten: 0.27 } },
  kopf: { z: 0.56, xe: 1.62, y0: 0.44, y1: 0.535, keil: 0.75, dicke: 0.018, zellen: [[0.12, 0.3], [0.34, 0.52]], rund: 0.015 }, schlund: { z: 0.62, y0: 0.18, y1: 0.36, rund: 0.03 }, grill: { z: 0.05, y0: 0.47, y1: 0.49 },
  rueck: { z: 0.62, xe: -1.98, y0: 0.68, y1: 0.82, keil: 0.4, band: true, art: 'umriss', rund: 0.015, dick: 0.009 }, kz: [0.58], auspuff: [0.16, -0.16], stoss: 0.45, diffusor: 0.2, kofferY: 0.66, kofferZ: 0.56, sx: 0.12, sitze: [0.12], sitzZ: 0.36, kopfstuetze: false, felge: 'sport', folien: 'sport', zusatz: 'sport', spiegel: [0.13, 0.09, 0.2], spiegelX: -0.12, spiegelY: 0.13, dichtung: 0.018, zierrand: false, kofferraum: { x1: -1.5, y: 0.48, y1: 0.88 }, griffTief: 0.14,
};
const kombi = { // alter Kombi mit Holzstreifen
  farbe: 0xd6d5be, L: 4.8, W: 1.8, wb: 2.74, r: 0.335, rb: 0.2, sill: 0.29, innen: 0x8d8b7a, innen2: 0x34363a, himmel: 0xa7a18c, tuck: 0.03, schulter: 0.05, sicke: 0.5, kante: 0.03, eckig: true, griff: 'chrom', griffHell: 0xc9c8b8, radInnen: 0.03, grund: 0.2,
  plan: [[2.4, 0], [2.38, 0.62, 0.3], [2.32, 0.86, 0.14], [1.2, 0.9, 0.9], [-1.3, 0.9, 0.9], [-2.33, 0.87, 0.12], [-2.39, 0.62, 0.3], [-2.4, 0]],
  top: [[-2.45, 0.95], [-2.2, 0.965], [0, 0.95], [0.98, 0.93], [2.0, 0.86], [2.45, 0.81]],
  F: 0.98, RF: 0.28, RR: -1.98, R: -2.26, roof: 1.45, tw: 0.665, ecken: [0.08, 0.4, 0.1], klappe: 'heck', kofferY: 0.56, kofferZ: 0.62, haubenSicke: 0, haubenWoelb: 0.018, dachBogen: 0.018, reling: true,
  fenster: [{ tuer: 'F', b: [-0.12, -0.38], r: 0.025 }, { tuer: 'H', a: [-0.21, -0.47], b: [-1.08, -1.2], r: 0.025 }, { a: [-1.17, -1.29], r: 0.025 }], saeuleBis: -1.4, zierrand: false, dichtung: 0.024,
  tueren: { F: { vorn: [[0.35, 0.86], [0.95, 0.86], [1.4, 0.82]], hinten: [[0.35, -0.17], [0.95, -0.17], [1.45, -0.42]] }, H: { vorn: [[0.35, -0.18], [0.95, -0.18], [1.45, -0.43]], hinten: [[0.35, -0.88], [0.7, -1.06], [0.97, -1.12], [1.45, -1.24]] } },
  kopf: { z: 0.53, z1: 0.8, y0: 0.61, y1: 0.76, keil: 0, art: 'rund', rund: 0.015 }, grill: { z: 0.49, y0: 0.615, y1: 0.755, rund: 0.01, art: 'chrom', n: 4, stern: false }, rueck: { z: 0.68, xe: -2.24, y0: 0.6, y1: 0.86, rund: 0.012, art: 'kasten', teilung: [0.33, 0.66], chrom: true }, kz: [0.68], stoss: 0.5, stossChrom: true, diffusor: 0.06, felge: 'alt', folien: 'holz', zusatz: 'kombi', kofferraum: { x1: -1.35, y: 0.55, y1: 0.93, farbe: 0x6b6a5c }, spiegel: [0.12, 0.12, 0.19], hofK: 5,
};
export const stufe = { // klassische US-Stufenhecklimousine (Taxi, Streifenwagen, Zivil)
  farbe: 0x3b6fc4, L: 5.1, W: 1.94, wb: 2.92, r: 0.355, rb: 0.23, sill: 0.27, innen: 0x3c3f4a, tuck: 0.05, schulter: 0.055,
  plan: [[2.55, 0], [2.52, 0.6, 0.5], [2.38, 0.9, 0.24], [1.3, 0.97, 0.9], [-1.4, 0.97, 0.9], [-2.38, 0.91, 0.24], [-2.52, 0.6, 0.5], [-2.55, 0]],
  top: [[-2.6, 0.99], [-2.3, 1.035], [-1.4, 1.035], [0, 1.0], [0.98, 0.98], [1.7, 0.93], [2.3, 0.86], [2.6, 0.8]],
  F: 1.0, RF: 0.3, RR: -0.88, R: -1.46, roof: 1.5, tw: 0.655, ecken: [0.2, 0.5, 0.2],
  fenster: [{ tuer: 'F', b: [-0.17, -0.25] }, { tuer: 'H', a: [-0.27, -0.35], b: [-1.16, -1.02] }], saeuleBis: -1.05,
  tueren: { F: { vorn: [[0.35, 0.88], [1.0, 0.87], [1.44, 0.82]], hinten: [[0.35, -0.23], [1.0, -0.23], [1.5, -0.31]] }, H: { vorn: [[0.35, -0.24], [1.0, -0.24], [1.5, -0.32]], hinten: [[0.35, -0.92], [0.7, -1.16], [1.02, -1.22], [1.5, -1.04]] } },
  hofK: 4.2, kopf: { z: 0.5, xe: 2.22, y0: 0.63, y1: 0.775, keil: 0.25, zellen: [[0.1, 0.42], [0.47, 0.72]] }, grill: { z: 0.44, y0: 0.625, y1: 0.77, rund: 0.03, art: 'chrom', n: 4, stern: false }, schlund: { z: 0.66, y0: 0.24, y1: 0.4, rund: 0.03 },
  rueck: { z: 0.6, xe: -2.36, y0: 0.77, y1: 0.93, rund: 0.02, art: 'kasten', teilung: [0.5] }, kz: [0.83], stoss: 0.56, diffusor: 0.09, kofferY: 0.68, kofferZ: 0.575, felge: 'taxi', auspuff: [0.55], kofferraum: { x1: -1.3, y: 0.44 },
};
const taxi = { ...stufe, farbe: 0xffb703, innen: 0x3a3a44, folien: 'taxi', zusatz: 'taxi' };
const polizei = { ...stufe, farbe: 0x171923, zweit: 0xf2f4f8, zweitTuer: true, zweitDach: true, folien: 'polizei', zusatz: 'polizei', tonOben: 0.12 };
const abschlepp = { // Abschleppwagen: Fahrerhaus mit Haube, flache Pritsche, Ausleger mit Haken
  farbe: 0xffb200, L: 6.3, W: 2.16, wb: 3.7, r: 0.46, rb: 0.3, sill: 0.46, innen: 0x3d3f4c, tuck: 0.03, schulter: 0.035, eckig: true, achsen: [2.05, -1.75],
  plan: [[3.15, 0], [3.13, 0.72, 0.4], [3.02, 1.0, 0.2], [1.6, 1.08, 0.6], [-1.6, 1.08, 0.9], [-3.1, 1.07, 0.08], [-3.14, 0.7, 0.3], [-3.15, 0]],
  top: [[-3.2, 1.06], [-0.34, 1.06], [-0.2, 1.3], [1.6, 1.3], [2.6, 1.23], [3.2, 1.16]],
  F: 1.62, RF: 1.12, RR: 0.1, R: -0.1, roof: 2.14, tw: 0.84, ecken: [0.12, 0.4, 0.12], klappe: 'keine', haubenSicke: 0.02, heckWoelb: 0, heckBogen: 0,
  fenster: [{ tuer: 'F', b: [0.42, 0.38] }], saeulen: 'lack', sx: 0.78, sitze: [0.78], sitzHoch: 0.12, sitzZ: 0.44, tueren: { F: { vorn: [[0.5, 1.44], [1.3, 1.44], [2.05, 1.36]], hinten: [[0.5, 0.36], [1.3, 0.36], [2.14, 0.32]] } },
  kopf: { z: 0.7, z1: 0.96, y0: 0.84, y1: 1.05, keil: 0, art: 'rund', rund: 0.03 }, grill: { z: 0.62, y0: 0.76, y1: 1.08, rund: 0.03, art: 'chrom', n: 5, stern: false }, rueck: { z: 0.78, z1: 1.0, y0: 0.72, y1: 0.86, art: 'kasten', rund: 0.015, chrom: true }, kz: [0.62], stoss: 0.52, diffusor: 0.2, felge: 'lkw', folien: 'abschlepp', zusatz: 'abschlepp', spiegelM: 'schwarz', spiegel: [0.13, 0.27, 0.19], spiegelY: 0.2, hofK: 4.5,
};
const lieferwagen = { // weisser Lieferwagen mit hohem Aufbau
  farbe: 0xf3f4f6, L: 5.7, W: 2.08, wb: 3.45, r: 0.4, rb: 0.24, sill: 0.4, innen: 0x3b3d49, tuck: 0.03, schulter: 0.03, achsen: [1.86, -1.62],
  plan: [[2.85, 0], [2.82, 0.66, 0.4], [2.66, 0.96, 0.26], [1.5, 1.04, 0.8], [-1.6, 1.04, 0.9], [-2.78, 1.02, 0.1], [-2.84, 0.7, 0.3], [-2.85, 0]],
  top: [[-2.9, 1.27], [0, 1.27], [1.5, 1.25], [2.2, 1.16], [2.6, 1.05], [2.9, 0.97]],
  F: 1.72, RF: 1.08, RR: -2.66, R: -2.74, roof: 2.42, tw: 0.86, ecken: [0.3, 0.5, 0.14], klappe: 'heck', ohneHeck: true, kofferY: 0.62, kofferZ: 0.86, haubenSicke: 0.012, dachBogen: 0.05, bauch: 0.05,
  fenster: [{ tuer: 'F', b: [0.5, 0.48] }], saeulen: 'lack', sx: 0.88, sitze: [0.88], sitzHoch: 0.28, sitzZ: 0.44, tueren: { F: { vorn: [[0.45, 1.5], [1.25, 1.5], [2.2, 1.32]], hinten: [[0.45, 0.44], [1.25, 0.44], [2.42, 0.42]] } },
  kopf: { z: 0.62, xe: 2.32, y0: 0.76, y1: 0.95, keil: 0.3, art: 'led', dicke: 0.026 }, grill: { z: 0.58, y0: 0.68, y1: 0.93, rund: 0.03, art: 'lamellen', n: 6 }, schlund: { z: 0.8, y0: 0.4, y1: 0.58, rund: 0.03 }, schwellerSchwarz: 0.1, rueck: { z: 0.88, xe: -2.68, y0: 0.72, y1: 1.12, rund: 0.012, art: 'kasten', teilung: [0.33, 0.66] }, kz: [0.78], stoss: 0.6, diffusor: 0.21, felge: 'lkw', spiegelM: 'schwarz', spiegel: [0.13, 0.26, 0.18], spiegelY: 0.18, zusatz: 'lieferwagen', folien: 'liefer', kofferraum: { x1: -0.3, y: 0.62, y1: 1.25, farbe: 0x5c5f6c },
};
const bus = { // Stadtbus
  bau: 'kasten', farbe: 0x2f6fd0, L: 9.6, W: 2.5, H: 2.95, roof: 2.95, r: 0.48, rb: 0.28, sill: 0.34, achsen: [3.05, -2.7], innen: 0x2f4f9a, innen2: 0x3a3e4e, tuck: 0.02, schulter: 0.03, sicke: 0, kotfluegel: 0.006, kante: 0.12, boden: 0.62, wb: 5.75, tonOben: 0.1,
  plan: [[4.8, 0], [4.78, 0.9, 0.5], [4.6, 1.2, 0.24], [3.5, 1.25, 0.6], [-3.5, 1.25, 0.9], [-4.68, 1.22, 0.2], [-4.78, 0.9, 0.4], [-4.8, 0]],
  front: { z: 1.08, y0: 1.18, y1: 2.42 }, anzeige: { z: 0.95, y0: 2.52, y1: 2.8, text: '42 DOWNTOWN' }, heckfenster: { z: 0.9, y0: 1.6, y1: 2.45 },
  seiten: { y0: 1.38, y1: 2.42, L: [[4.05, 3.2], [2.95, 1.75], [1.65, 0.45], [0.35, -0.85], [-0.95, -2.15], [-2.25, -3.45], [-3.55, -4.45]], R: [[2.75, 1.7], [1.6, 0.45], [0.35, -0.85], [-0.95, -2.15], [-2.25, -3.45], [-3.55, -4.45]] },
  tueren: { FR: { x0: 2.95, x1: 4.2, y0: 0.42, y1: 2.5, art: 'falt' } },
  kopf: { z: 0.72, xe: 4.45, y0: 0.7, y1: 0.88, keil: 0.2, dicke: 0.024 }, grill: { z: 0.5, y0: 0.72, y1: 0.86, rund: 0.02, stern: true }, schlund: { z: 0.95, y0: 0.4, y1: 0.55 }, rueck: { z: 0.95, xe: -4.6, y0: 0.9, y1: 1.3, art: 'kasten', teilung: [0.33, 0.66], rund: 0.02 }, kz: [0.72], felge: 'lkw', folien: 'bus', zusatz: 'bus', hofK: 5,
};
const feuerwehr = { // kompaktes Loeschfahrzeug
  bau: 'kasten', farbe: 0xe0121c, L: 7.0, W: 2.36, H: 2.6, roof: 2.6, r: 0.49, rb: 0.3, sill: 0.45, achsen: [2.2, -1.75], innen: 0x34363f, innen2: 0x2c2f3c, tuck: 0.02, schulter: 0.02, sicke: 0, kotfluegel: 0.012, kante: 0.1, boden: 0.85, wb: 3.95,
  plan: [[3.5, 0], [3.48, 0.8, 0.5], [3.3, 1.12, 0.26], [2.2, 1.18, 0.6], [-2.4, 1.18, 0.9], [-3.42, 1.16, 0.1], [-3.49, 0.8, 0.3], [-3.5, 0]],
  front: { z: 1.0, y0: 1.38, y1: 2.32, steg: true }, seiten: { y0: 1.42, y1: 2.28, L: [[3.02, 2.02], [1.72, 0.92]], R: [[3.02, 2.02], [1.72, 0.92]] },
  tueren: { FL: { x0: 1.88, x1: 3.14, y0: 0.78, y1: 2.4, art: 'dreh' }, FR: { x0: 1.88, x1: 3.14, y0: 0.78, y1: 2.4, art: 'dreh' }, HL: { x0: 0.8, x1: 1.84, y0: 0.62, y1: 2.4, art: 'dreh' }, HR: { x0: 0.8, x1: 1.84, y0: 0.62, y1: 2.4, art: 'dreh' } }, wand: 0.6,
  kopf: { z: 0.72, z1: 1.02, y0: 0.88, y1: 1.12, keil: 0, art: 'rund', rund: 0.02 }, grill: { z: 0.62, y0: 0.84, y1: 1.16, rund: 0.03, art: 'chrom', n: 5, stern: false }, rueck: { z: 0.92, z1: 1.12, y0: 0.9, y1: 1.3, art: 'kasten', teilung: [0.5], rund: 0.02, chrom: true }, kz: [0.72], felge: 'lkw', folien: 'feuer', zusatz: 'feuerwehr', hofK: 4.5,
};
export const TYPEN = { limo, gelaende, pickup, sport, kombi, stufe, taxi, polizei, abschlepp, lieferwagen, bus, feuerwehr };
