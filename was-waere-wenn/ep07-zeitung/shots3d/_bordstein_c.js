// Kapitel 23, gemeinsamer Aufbau vor der Baeckerei (BA.*), benutzt von _bordstein_a.js und _bordstein_b.js. Oben in der Datei:
//     const B = require('./_bordstein_c')(H, T);
//     Z(5, 'BA.bord', k => { B.szene(k); B.du(k, { ... }); B.jule(k, { ... }); });
// B.szene(k, { druck, rad })   Rad mit zwei Schloessern und beide Broetchensitze. IMMER zuerst aufrufen. druck 0..1 = eingesunken (Zahl oder Stuetzen); ohne Angabe 1 = nach Zeile 5 immer so lassen
// Jules Tasche liegt im ganzen Kapitel rechts neben ihrem Broetchen auf B.TASCHE (kommt mit B.szene; { tasche: false } = ohne). Sie traegt sie hier also NICHT.
// B.du(k, o) / B.jule(k, o)    sitzen auf ihrem Broetchen: DU links (x -.55), JULE rechts (x .65). o wie bei H.A (emo, arms, kopf, look, pitch, lean ...); blick -90 = zur Strasse, DU zu Jule etwa -45, Jule zu DU etwa -135.
//                              druck: denselben Wert wie bei szene geben, wenn er sich bewegt. Pflaster (DU 1, Jule 3) und Ringe .6 kommen von selbst.
// Rad: fest auf B.RAD (rechts von Jule, etwas dahinter), blick 180, Staender, zwei Schloesser. Gleicher Platz im ganzen Kapitel.
module.exports = (H, T) => {
  const { P, shape, line, smooth, ell, kf } = T, lerp = (a, b, u) => a + (b - a) * u, wert = (v, t) => Array.isArray(v) ? kf(v, t) : v;
  const PLATZ = { du: [-.55, -1.2, -.1], jule: [.65, -1.2, -.1] }, BROT = { du: [-.55, -1.1, .02], jule: [.65, -1.1, .02] }, RAD = [2.0, -.55, .02], TASCHE = [1.27, -1.0, .02];
  // Broetchensitz 80 x 34 cm mit Delle: druck 0 = prall, 1 = eingesunken (Mitte 5 cm tiefer, Seiten quellen)
  P.reg('bord_sitz', (c, o) => { const u = o.druck || 0, w = 160 + 9 * u, h = 136 - 5 * u, m = 26 * u;
    shape(c, smooth([[-w, -h * .34], [-w * .88, -h * .78], [-w * .56, -h * 1.0], [-w * .28, -h + m * .7], [w * .02, -h * 1.02 + m], [w * .3, -h + m * .7], [w * .58, -h * 1.0], [w * .88, -h * .78], [w, -h * .34], [w * .8, -h * .04], [0, 0], [-w * .8, -h * .04]]), '#e2a458', { lw: 9, shW: 40, hiC: 'rgba(255,240,200,.5)' });
    for (const i of [-1, 0, 1]) line(c, [[i * w * .52 - w * .1, -h * .8 + (i ? 0 : m)], [i * w * .52 + w * .04, -h * .66 + (i ? 0 : m * .8)], [i * w * .52 + w * .1, -h * .44]], 13, '#f8dca4'); });
  const rad = (k, o = {}) => k.prop('e7_rad', { welt: RAD, blick: 180, schloesser: 2, staender: 1, ...o });
  const szene = (k, o = {}) => { const { druck = 1, rad: r = true, tasche = true } = o; if (r) rad(k); if (tasche) k.prop('e7_tasche', { welt: TASCHE, flip: true, s: .85 }); for (const n of ['du', 'jule']) k.prop('bord_sitz', { welt: BROT[n], druck }); };
  const hoehe = d => .44 - .015 * d - .06 * d; // Sitzflaeche ueber der Fahrbahn in m
  const setz = (k, wer, o) => { const { druck = 1, blick, ...q } = o, n = q.n || (wer === 'du' ? 'du14n' : 'jule14z'); return H[wer](k, PLATZ[wer], q.zu === undefined ? blick === undefined ? (wer === 'du' ? -60 : -112) : blick : undefined,
    { legs: 'sit', seat: H.sitzhoehe(n, hoehe(wert(druck, k.t))), arms: { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }, tiefe: -.35, ...q, n }); };
  return { szene, rad, du: (k, o = {}) => setz(k, 'du', o), jule: (k, o = {}) => setz(k, 'jule', o), PLATZ, BROT, RAD, TASCHE };
};
