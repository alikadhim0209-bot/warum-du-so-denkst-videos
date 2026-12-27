// "Der Pudding ueber dir ist zwei Meter breit." DU weiss nichts davon, Mama guckt hoch, Papa guckt auf seine Schuhe.
module.exports = (S, X) => { const { denk, schirm } = require('./_gedanke.js')(X);
  S(6, 'kueche_a', k => {
    k.cam([960, 540, 1]);
    k.actor('mama', { at: 'links', dx: 150, ruhig: true, dreh: 42, kopf: 10, emo: 'deadpan', look: [.7, -.8], arms: 'hips' });
    denk(k, { kopf: [1120, 420], w: 590, h: 170, hoch: 30, mitte: [1130, 178], wolke: 1, a: .3, mal: c => { c.translate(0, 142); c.scale(.56, .5); X.P.draw(c, 'denkpudding', {}, k.t); } });
    k.actor('du', { at: 'mitte', dx: 120, dy: 34, ruhig: true, dreh: -24, emo: 'awkward', look: [-.8, -.1], arms: 'behind' });
    const p = k.actor('papa', { sp: { hat: undefined }, at: 'rechts', dx: 235, dy: 10, ruhig: true, dreh: -30, pitch: .6, look: [-.2, 1], emo: 'neutral', arms: 'down' });
    schirm(k, p, -30, .95);
  });
};
