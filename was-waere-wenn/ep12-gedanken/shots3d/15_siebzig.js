// 15 siebzig (Teil D). Nacht, Fahrt. Papa ahnt nichts: Er vermisst nur das eine Wort vom Abend. Kabine und Funk: _kabine_d.js
module.exports = (S, X) => { const H = require('./_h')(X), K = require('./_kabine_d')(X);
  // 1 Koerper: Papa lenkt, wippt mit der Maschine · Haende: beide am Lenkrad · Gesicht: von hinten, nur Muetze · neu: Mais laeuft ins Schneidwerk, Mikrofon pendelt am Kabel · Zaehler steht auf 70
  S(1, 'e12d_kabine_hinten', {}, k => { k.cam([[0, 990, 560, 1.04], [k.d, 930, 520, 1.15, 'lin']]); k.hand(3);
    k.sfx('mais_rascheln', .05, .5, { dumpf: .5 }); K.kabine(k, { kopf: [[0, 0], [.5, 0], [1.3, 7]], figur: { tilt: [[0, 0], [1.4, 3]] } }); H.meter(k, [[0, 70], [1.1, 70], [k.d, 69, 'lin']]); });
  // 2 Koerper: Dreiviertel, er schaut unter dem Schirm auf seine Schuhe · Haende: Lenkrad · neu: Kamera findet das baumelnde Mikrofon neben dem Kopf, bei "haengt" steht es gross im Bild
  S([1, 'Neben'], 'e12d_kabine_seite', {}, k => { const h = k.w('hängt'); k.cam([[0, 900, 560, 1.05], [h + .5, 1130, 500, 1.34], [k.d, 1150, 496, 1.38, 'lin']]); k.hand(3); k.sfx('klack', h, .2);
    K.kabine(k, { kopf: [[0, -6], [h, -6], [h + .8, 14]], figur: { pitch: .5, tilt: [[0, -2], [h + .8, 4]] } }); H.meter(k, [[0, 69], [k.d, 68, 'lin']]); });
  // 3 Koerper: Kopf dreht erst zum Funk, dann loest sich die Hand vom Lenkrad · Hand: steigt, bleibt offen eine Handbreit davor stehen, zuckt noch einmal hin, sinkt ein Stueck · Gesicht: Mund wird schmal · er drueckt nicht
  S([1, 'Da', 2], 'e12d_kabine_vorn', {}, k => { const a = k.w('jeden'), b = k.w('Wort'), e = k.we('hinein'); k.cam([[0, 960, 560, 1.05], [a, 1010, 545, 1.16], [k.d, 1090, 520, 1.44]]); k.hand(3); k.sfx('stoff', a - .1, .4); k.sfx('stoff', b + .1, .2); k.sfx('mais_rascheln', .2, .3, { dumpf: .7 });
    K.kabine(k, { mik: [[0, 0], [a - .15, 0], [a + .75, .94], [b, .98], [b + .32, 1.12], [b + .75, .9], [k.d, .8]], kopf: [[0, 0], [.35, 0], [a, 13], [b + .5, 15], [e + .35, 8]], figur: { emo: 'neutral', pitch: [[0, .3], [a, 0], [e + .2, .3]], tilt: [[0, 0], [a + .4, 5], [e + .4, -2]], lean: [[0, 0], [a + .5, 3], [e + .4, -1]] } }); H.meter(k, [[0, 68], [k.d, 66, 'lin']]); });
};
