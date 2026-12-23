// Figur + Ort + Look: die 20 Paare, dazu Posen und Mimik.
export const HAENGEN = { LeftArm: [5, 0, -41], RightArm: [5, 0, 41], LeftForeArm: [0, -9, 0], RightForeArm: [0, 9, 0] };
const faust = (s, g = 40, d = 1) => Object.fromEntries(['Index', 'Middle', 'Ring', 'Pinky'].flatMap((n, i) => [1, 2, 3].map((k) => [`${s}Hand${n}${k}`, [0, 0, (s === 'Left' ? -1 : 1) * (g + i * 4) * d * (k === 1 ? .7 : 1)]])));
export { faust };
const ruhig = { ...HAENGEN, ...faust('Left', 16), ...faust('Right', 16) };
export const LOOKS = {
  klassik: { name: 'Tusche Klassik' },
  kaltlicht: { name: 'Kaltlicht', tint: '#dcf2ff', saett: .55, kontrast: 1.12, hell: 1.05, vig: .75, linie: 2.4 },
  graphit: { name: 'Bleistift', saett: 0, hatch: .92, papier: .8, wackel: 3.2, linie: 2.2, tusche: '#2a2a2e', hell: 1.35, korn: .04, papF: '#e6e1d6', vig: .3 },
  blutdruck: { name: 'Schwarz-Weiß-Rot', saett: 0, kontrast: 1.5, hell: 1.15, rotNur: 1, poster: 5, korn: .05, vig: .8 },
  manga: { name: 'Raster-Manga', saett: 0, raster: 6.5, hell: 1.5, linie: 3, vig: 0, korn: 0, tusche: '#050505', kontrast: 1.1 },
  vhs: { name: 'VHS 1994', scan: 1, chroma: .0032, saett: 1.25, kontrast: .92, hell: 1.12, korn: .10, linie: 2, tint: '#fff2f6', vig: .5 },
  holzschnitt: { name: 'Holzschnitt', hart: 1, saett: 0, hell: 1.25, linie: 3.6, wackel: 3, vig: 0, korn: .02, papier: .7, papF: '#e9dcc0', tint: '#ffffff', kontrast: 1.1 },
  nachtsicht: { name: 'Nachtsicht', saett: 0, duoMix: 1, duoA: '#020a04', duoB: '#2f8f45', duoC: '#d9ffcf', scan: .7, korn: .14, vig: 1.25, fisch: .5, hell: 1.35, linie: 2 },
  sepia: { name: 'Altes Foto', saett: 0, duoMix: .95, duoA: '#1c110a', duoB: '#8a6440', duoC: '#f3e0b8', papier: 1, papF: '#d8c094', korn: .09, vig: .55, hell: 1.15, linie: 2 },
  aquarell: { name: 'Aquarell', kuwa: 2.2, papier: .85, papF: '#f1ead9', saett: 1.05, hell: 1.32, wackel: 2.4, linie: 1.7, linDeck: .8, tusche: '#2b2730', korn: .02, vig: .1, kontrast: .92 },
  blaustunde: { name: 'Blaue Stunde', saett: .3, duoMix: .8, duoA: '#060a1c', duoB: '#3c5f9c', duoC: '#ffe2b8', hell: 1.15, vig: .7 },
  giftgruen: { name: 'Giftgrün', saett: .55, duoMix: .72, duoA: '#04100a', duoB: '#6f8f2a', duoC: '#f0f7b0', kontrast: 1.15, hell: 1.05, vig: .8 },
  negativ: { name: 'Röntgen', saett: 0, invert: 1, tint: '#ffe9d6', kontrast: 1.25, hell: 1.1, linie: 2.8, tusche: '#0a0604', vig: .25, korn: .05 },
  rohelinie: { name: 'Rohe Linie', linie: 4.2, wackel: 6.5, saett: .5, poster: 4, flackLinie: 6, korn: .05, vig: .55, hell: 1.08 },
  puppenhaft: { name: 'Puppenhaus', linie: 0, stufen: [0, .35, .6, .8, 1], saett: 1.15, hell: 1.08, vig: .7, korn: .015 },
  pixel: { name: 'Pixel 1998', pixel: 300, linie: 4, wackel: 0, korn: 0, saett: 1.12, vig: .55, hell: 1.08 },
  kreide: { name: 'Kreide auf Tafel', saett: .25, invert: 0, hell: .46, linie: 2.6, wackel: 4.6, tusche: '#f2efe2', tuscheHell: '#ffffff', korn: .09, papier: .3, papF: '#1a2320', vig: .2, kontrast: .9 },
  comic: { name: 'Comic', saett: 1.45, kontrast: 1.35, hell: 1.12, poster: 6, linie: 4.4, wackel: .4, korn: 0, vig: .35 },
  oel: { name: 'Ölgemälde', kuwa: 1.7, linie: 0, saett: 1.12, kontrast: 1.08, vig: .85, korn: .035, stufen: [0, .55, 1] },
  kamera: { name: 'Überwachungskamera', saett: .18, scan: .9, korn: .12, fisch: .8, kontrast: 1.12, hell: 1.08, chroma: .0012, linie: 2, vig: .95, tint: '#d8f0e4' },
};
export const PAARE = [
  { f: 'krause', o: 'treppenhaus', l: 'klassik', pose: { ...ruhig, Head: [2, 12, 9], Neck: [4, 0, 3] }, mimik: { grinsen: .75, weit: .8 }, cam: { p: [-.25, 1.5, 2.6], z: [.22, 1.22, 0], fov: 43 } },
  { f: 'ilse', o: 'krankenhaus', l: 'kaltlicht', pose: { ...ruhig, Head: [4, -10, -14] }, mimik: { grinsen: .5, weit: .6 }, cam: { p: [-.45, 1.35, 3.1], z: [.08, 1.24, 0], fov: 36 } },
  { f: 'rolf', o: 'heizungskeller', l: 'rohelinie', pose: { ...ruhig, Head: [8, -8, 0], Spine: [5, 0, 0], RightArm: [-24, 0, 44], RightForeArm: [0, 72, 0], ...faust('Right', 52) }, mimik: { wut: .9, schmal: .3 }, cam: { p: [.35, 1.25, 3.1], z: [.02, 1.2, 0], fov: 37 } },
  { f: 'mia', o: 'haltestelle', l: 'vhs', pose: { ...ruhig, Head: [6, 0, 8] }, mimik: {}, cam: { p: [-.3, .85, 2.7], z: [.16, .92, 0], fov: 35 } },
  { f: 'tankwart', o: 'tankstelle', l: 'comic', pose: { ...ruhig, Head: [0, -14, 6], LeftArm: [2, 0, -36], LeftForeArm: [0, -20, 10] }, mimik: { grinsen: 1, zaehne: .55, weit: .5 }, cam: { p: [.45, 1.2, 2.9], z: [.12, 1.32, 0], fov: 43 } },
  { f: 'gesichtslos', o: 'ubahn', l: 'blutdruck', pose: { ...ruhig, Head: [6, 0, -16] }, mimik: {}, cam: { p: [-.55, 1.35, 3.0], z: [.06, 1.2, 0], fov: 36 } },
  { f: 'schaffner', o: 'nachtzug', l: 'blaustunde', pose: { ...ruhig, Head: [12, 0, 5], Spine2: [5, 0, 0], RightArm: [-38, 0, 56], RightForeArm: [0, 40, 0] }, mimik: { schmal: .2, wut: .3 }, cam: { p: [.12, 1.2, 3.5], z: [0, 1.42, 0], fov: 40 } },
  { f: 'braut', o: 'friedhof', l: 'graphit', pose: { ...ruhig, Head: [8, 8, 13], Neck: [3, 0, 3], LeftArm: [-16, 0, -46], RightArm: [-16, 0, 46], LeftForeArm: [0, -44, 0], RightForeArm: [0, 44, 0] }, mimik: { angst: .8, traurig: 1 }, cam: { p: [.32, 1.1, 2.75], z: [-.16, 1.38, 0], fov: 46 } },
  { f: 'pippo', o: 'rummel', l: 'oel', pose: { ...ruhig, Head: [4, 10, 14] }, mimik: { grinsen: 1, zaehne: .7, weit: .6 }, cam: { p: [.1, .95, 2.9], z: [.18, 1.42, 0], fov: 46 } },
  { f: 'hedwig', o: 'wohnzimmer', l: 'sepia', pose: { ...ruhig, Head: [6, 0, -7], Spine1: [6, 0, 0], LeftArm: [-30, 0, -50], RightArm: [-30, 0, 50], LeftForeArm: [30, -70, -14], RightForeArm: [30, 70, 14] }, mimik: { grinsen: .9, weit: .4 }, cam: { p: [.32, 1.12, 2.75], z: [.0, 1.02, 0], fov: 37 } },
  { f: 'ertrunkener', o: 'steg', l: 'aquarell', pose: { ...ruhig, Head: [14, -6, 12], Spine2: [6, 0, 3], LeftArm: [0, 0, -46] }, mimik: { offen: .8, traurig: .7 }, cam: { p: [.4, 1.2, 3.2], z: [.02, 1.2, 0], fov: 37 } },
  { f: 'jaeger', o: 'wald', l: 'holzschnitt', pose: { ...ruhig, Neck: [14, 0, 14], Head: [2, 0, 16] }, mimik: { grinsen: .5, weit: 1 }, cam: { p: [-.3, .95, 6.3], z: [.05, 1.78, 0], fov: 40 } },
  { f: 'klara', o: 'dachboden', l: 'puppenhaft', pose: { ...ruhig, Head: [0, 0, 20] }, mimik: { weit: .5 }, cam: { p: [.32, .8, 2.45], z: [.03, .82, 0], fov: 37 } },
  { f: 'vogt', o: 'op', l: 'giftgruen', pose: { ...ruhig, Head: [6, 10, 0], RightArm: [-30, 0, 46], RightForeArm: [0, 70, 0], ...faust('Right', 50) }, mimik: { wut: .6, weit: .4 }, cam: { p: [-.5, 1.35, 3.1], z: [.12, 1.3, 0], fov: 37 } },
  { f: 'page', o: 'hotelflur', l: 'manga', pose: { ...ruhig, Head: [4, 0, -12] }, mimik: { grinsen: 1.05, zaehne: .6, weit: .8 }, cam: { p: [.05, 1.15, 3.1], z: [0, 1.2, 0], fov: 37 } },
  { f: 'jonas', o: 'jugendzimmer', l: 'pixel', pose: { ...ruhig, Head: [-2, 16, 4], Spine: [-3, 0, 0], LeftArm: [-30, 0, -44], RightArm: [-30, 0, 44], LeftForeArm: [30, -84, 24], RightForeArm: [30, 84, -24] }, mimik: { angst: 1, weit: 1, offen: .75 }, cam: { p: [-.42, 1.3, 2.3], z: [.16, 1.28, 0], fov: 38 } },
  { f: 'lehmann', o: 'klassenzimmer', l: 'kreide', pose: { ...ruhig, Head: [6, -6, 0], RightArm: [-40, 0, 52], RightForeArm: [0, 62, 0], ...faust('Right', 50) }, mimik: { wut: 1, weit: .4 }, cam: { p: [-.45, 1.35, 3.1], z: [.06, 1.32, 0], fov: 37 } },
  { f: 'sackmann', o: 'maisfeld', l: 'negativ', pose: { LeftArm: [0, 0, 26], RightArm: [0, 0, -26], LeftForeArm: [0, 0, -14], RightForeArm: [0, 0, 14], LeftHand: [0, 0, -40], RightHand: [0, 0, 40], Head: [10, 0, 20], Neck: [6, 0, 8] }, mimik: {}, cam: { p: [.4, 1.05, 5.2], z: [.02, 1.35, 0], fov: 38 } },
  { f: 'schlafwandler', o: 'badezimmer', l: 'nachtsicht', pose: { ...ruhig, Head: [-6, 0, 10], LeftArm: [-62, 0, -56], RightArm: [-62, 0, 56], LeftForeArm: [0, -8, 0], RightForeArm: [0, 8, 0] }, mimik: { offen: .5 }, cam: { p: [.42, 1.32, 2.9], z: [-.05, 1.2, 0], fov: 38 } },
  { f: 'nadine', o: 'supermarkt', l: 'kamera', pose: { ...ruhig, Head: [4, 0, 6], LeftArm: [-34, 0, -50], RightArm: [-34, 0, 50], LeftForeArm: [20, -52, 0], RightForeArm: [20, 52, 0] }, mimik: { grinsen: 1, zaehne: .7, weit: 1 }, cam: { p: [.32, 1.62, 2.5], z: [.0, 1.36, 0], fov: 37 } },
];
