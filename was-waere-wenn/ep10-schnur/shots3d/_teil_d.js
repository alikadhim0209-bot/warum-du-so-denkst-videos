// Folge 10, Teil D: gemeinsame Bausteine fuer 21 bis 24.   const D = require('./_teil_d')(H)
//   D.klinke(k, { du, mama, faden, hocker })   21: DU haengt an der Klinke, Mama sitzt, die Gruene geht durch den Schlitz  -> { du, m }
//   D.arme(k, { n, koerper, mama, schnur, arme })   22: DUs Arme durch den Schlitz (nie mehr als zwei), Mama auf dem Hocker  -> { a, m }
//   D.sitz(k, o)   nur Mama auf dem Hocker
module.exports = H => {
  const HOCKER = [.75, .15, 0];
  const sitz = (k, o = {}) => { const { hocker = HOCKER, ...q } = o; if (hocker) k.prop('e10_hocker', { welt: hocker }); return H.sitz(k, 'mama10s', H.PL.TU.MAMA, q); };
  const klinke = (k, o = {}) => { if (o.hocker !== false) k.prop('e10_hocker', { welt: o.hocker || HOCKER }); const du = H.klinke(k, o.du || {}), m = o.mama === false ? null : H.sitz(k, 'mama10s', H.PL.TU.MAMA, o.mama || {}); if (m) H.faden(k, du, m, o.faden || {}); return { du, m }; };
  const arme = (k, o = {}) => { k.prop('e10_hocker', { welt: o.hocker || HOCKER }); const a = H.arme(k, { n: 2, koerper: o.koerper || 1, ...(o.arme || {}), ...(o.n === undefined ? {} : { n: o.n }) }), m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, o.mama || {}); if (a && o.schnur !== false) H.schnur(k, [a, 'rechts'], [m, 'links'], { farbe: 'gruen', dick: 2, ...(o.schnur || {}) }); return { a, m }; };
  return { sitz, klinke, arme, HOCKER };
};
