// Erstes Bild der Folge: DU mit Gesicht mitten in der Handlung, dahinter der Maehdrescher, am Steuer Papa mit dem Schirm im Gesicht.
// Bewegte Fassung (8 s, echte Einzelbilder): probe/bewegung/
module.exports = (S, X) => { const { kegel, lenken } = require('./_gedanke.js')(X);
  S(1, 'maisnacht_a', { amb: [.88, .92, 1] }, k => {
    const t = k.t, A = n => k.a(n), L = [0, 1, 2, 3, 4, 5].map(i => A('lampe' + i)), f = A('fahrer'), m = f.ppm, s = [-1, -.45, .45, 1, -1, 1];
    k.cam([960, 560, 1.03]);
    k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(f.x - m, f.y - 1.7 * m, 2 * m, 1.55 * m); k.ctx.clip(); // nur der Raum ueber der Bruestung
    lenken(k, { at: [f.x, f.y + .39 * m, .85 * m], dreh: 3 * Math.sin(t * .8), kopf: 2, tief: .74, rad: { x: f.x, y: f.y - .35 * m, rx: .17 * m, ry: .055 * m, phi: .08 * Math.sin(t * 1.4) }, figur: { pitch: .4, look: [0, 1], emo: 'awkward' } });
    k.ctx.restore(); k.fg();
    kegel(k, L.map((p, i) => [p.x, p.y, p.x + s[i] * 330, p.y + (i < 4 ? 640 : 380), i < 4 ? 190 : 130, i < 4 ? .9 : .7]), .30, 84);
    const w = Math.sin(t * 9.7);
    k.actor('du', { at: [600, 985, 400], ruhig: true, dreh: 27, kopf: -8, lean: -11 + 1.3 * w, legs: 'sitboden', arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.50 + .47 * Math.sin(.6 + .35 * w), .13 - .47 * Math.cos(.6 + .35 * w), 'open', 0, 'front', undefined, .3, [.7, .8, .1]] }, emo: 'scared', look: [.5, -.3], talk: true });
  });
};
