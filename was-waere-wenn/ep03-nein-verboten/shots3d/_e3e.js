// Teil E (Kapitel 19-24): kleine Ergaenzungen zu _ob.js.
// Glocke: Requisiten werden .5 m unter ihrem Ursprung abgeschnitten. Darum liegt der Ursprung hier unter der Glocke, das Bild bleibt gleich.
module.exports = (O, L) => {
  const { P } = L, T = 760, S0 = .62;
  P.reg('e3e_glocke', (c, o, t) => { c.translate(0, -T); P.draw(c, 'ob_glocke', o, t); });
  O.glocke = (k, o = {}) => k.prop('e3e_glocke', { welt: [0, 9, 13.95 - T * S0 / 400], s: S0, schatten: 0, weit: 3, gross: 4, dick: .3, ...o });
  return O;
};
