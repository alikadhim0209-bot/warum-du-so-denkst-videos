// Eigene Helfer von Teil C (Kapitel 14 bis 20). Aufruf: const C = require('./_teil_c')(S, T, H)
module.exports = (S, T, H) => {
  const { P, col } = T;
  // Zwei Fuesse, die hinter der Tuer im Lichtstreifen stehen: nur der Schatten, das Licht gehoert zur Kulisse. x = Versatz in m, a = Deckkraft
  P.reg('e10c_fuesse', (c, o) => { const x = (o.x || 0) * 400; c.save(); c.globalAlpha *= o.a === undefined ? 1 : o.a; for (const [d, h] of [[-44, o.links || 0], [44, o.rechts || 0]]) { c.fillStyle = col('#3a2436'); c.beginPath(); c.roundRect(x + d - 32, -14 - h, 64, 15, 4); c.fill(); const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, 'rgba(50,30,60,.62)'); g.addColorStop(1, 'rgba(50,30,60,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + d - 32, 0); c.lineTo(x + d + 32, 0); c.lineTo(x + d * 1.4 + 48, 130); c.lineTo(x + d * 1.4 - 48, 130); c.closePath(); c.fill(); } c.restore(); });
  // Jules Pferdemaske abgenommen, genau so gross wie auf ihrem Kopf (400 = 1 m, Ursprung = Mitte der Maske). dreh: Blickrichtung, 0 = zu uns
  const MU = H.mass('jule12k').U; P.reg('e10c_maske', (c, o) => { c.scale(1 / MU, 1 / MU); const X = Math.sin((o.dreh || 0) * Math.PI / 180) * 60; c.fillStyle = col('#6b6678'); c.beginPath(); c.ellipse(X, 12, 128, 116, 0, 0, 7); c.fill(); P.draw(c, 'e10_pferdemaske', { dreh: o.dreh || 0 }); });
  return {};
};
