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
    k.actor('du', { at: [600, 1130, 440], ruhig: true, dreh: 24, kopf: -8, lean: -10 + 1.5 * w, legs: 'sitfloor', arms: { L: [.7, .55, 'open'], R: [.95 + .12 * w, -.62, 'open', 0, 'front'] }, emo: 'scared', look: [.5, -.3], talk: true });
  });
};
