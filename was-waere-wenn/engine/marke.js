// Wasserzeichen von Ali.Clips als Teil der Szene (Regel 21): oben @alis.clips_22, darunter 22. Reine Umrisse, geht darum auch auf Koerper (badge / ruecken), Tueten, Schilder.
// marke(c, breite, farbe) malt mittig um den Ursprung, breite = Breite der oberen Zeile. Rueckgabe: Gesamthoehe. In cast: badge / ruecken: marke.shirt(breite, farbe)
// Nie spiegeln: auf Tueten und Schildern vorher c.scale(-1, 1) aufheben.
const D = require('./marke.json');
const zug = (c, q, x, y, b) => { c.beginPath(); for (const [o, ...a] of q.z) { const v = a.map((w, i) => i % 2 ? y + w * b : x + w * b); if (o === 'M') c.moveTo(...v); else if (o === 'L') c.lineTo(...v); else if (o === 'Q') c.quadraticCurveTo(...v); else if (o === 'C') c.bezierCurveTo(...v); else c.closePath(); } c.fill(); };
const marke = (c, b, farbe = '#ffffff', o = {}) => { const h1 = D.oben.h * b, b2 = b * (o.unten || .44), h2 = D.unten.h * b2, l = b * .07, g = h1 + l + h2, y = -g / 2; c.fillStyle = farbe; zug(c, D.oben, 0, y, b); zug(c, D.unten, 0, y + h1 + l, b2); if (!o.ohneStrich) for (const d of [-1, 1]) c.fillRect(d > 0 ? b * .29 : -b * .5, y + h1 + l + h2 * .42, b * .21, b * .035); return g; };
marke.shirt = (b, farbe, o = {}) => (c, r) => { c.save(); c.translate(0, o.y || 0); marke(c, b, r.col(farbe || '#ffffff'), o); c.restore(); }; // o.y: negativ = hoeher
module.exports = marke;
