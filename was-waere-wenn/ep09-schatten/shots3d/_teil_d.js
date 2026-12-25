// HINWEISE aus Teil B: (1) DUs Schatten wirkt als Klecks? Flachere sonne quer zur Kamera nehmen. (2) Wandschatten (24 KS.wand): wird H.schatten ein Klumpen, den Umriss mit H.inwelt flach auf die Wand zeichnen.
// (3) H.einrasten braucht .85 s bis zum Schnitt. (4) Ente mit { zu: 1 } ist fast unsichtbar: eigene Requisite mit P.draw. (5) Kein gleicher Bildaufbau laenger als etwa 4 s, ausser die Pause ist die Pointe. Plaetze und Requisiten ueber Schnitte gleich halten.
// (6) Festwiese: Schatten anderer Figuren, die hinter DUs Beinen durchlaufen, sehen wie DUs Schatten aus: Plaetze so waehlen, dass das nicht passiert. k.prop braucht dort z .4 von Hand.
// Folge 9, Teil D (21 bis 24): gemeinsame Bausteine. In der Kapiteldatei:  const H = require('./_h')(S, T, 21), D = require('./_teil_d')(H, T);
//   D.at(k, zeile, 'Wort', n)   Zeitpunkt im Shot, auch wenn er VOR dem Shot liegt (negativ). Ohne Wort = Zeilenanfang.
//   D.uhr(k)                    grosse Uhr in Kapitel 21: ein letzter Strich, laeuft an Papas Zahlen leer, ist bei "klingelt" (Z18) aus und verschwindet dann
//   D.volk(k, { seite: -1 | 1 | 0 = beide, n, ...je })   Leute hinter dem Seil, in jedem Shot dieselben am selben Platz
//   D.paar22(k, { du: {...}, wiebke: {...}, ente: {...}, uhr: 0|1 })   Kapitel 22: beide sitzen auf der Boeschungskante, Papas Jacke um beide, Ente, Eieruhr im Gras. Rueckgabe { du, wiebke, ente }
//                               du/wiebke: alle Angaben wie bei H.sitz (blick, kopf, look, pitch, arms, emo, talk, weich ...); { x: .75 } rueckt eine Figur seitlich (Anschnitt); du: 0 / wiebke: 0 / ente: 0 / uhr: 0 = nicht im Bild
//                               jacke: 1 | 0 = noch ohne | Keyframes 0..1 = faellt gerade herunter, jackehoch: m = Rueckenteil noch in der Luft; reicht DU bis zur Huefte, Wiebke nur bis zum Ellenbogen. NICHT zusaetzlich papajacke setzen
//                               zwischen: () => {...} zeichnet etwas zwischen Rueckenteil und den beiden (Papa dahinter). ente: { welt, blick, mode, kopf ... }; uhr: { rest, klingelt, welt, hoch ... } aendert die Eieruhr
module.exports = (H, T) => {
  const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
  const at = (k, zeile, wort, n = 1) => { const l = k.shot.ch.lines[zeile - 1]; if (!wort) return l.t0 - k.shot.t0; let i = n; for (const w of l.words) if (norm(w[0]).startsWith(norm(wort)) && --i === 0) return w[1] - k.shot.t0; throw new Error(`Wort "${wort}" (${n}.) fehlt in Zeile ${zeile}`); };
  const uhr = (k, o = {}) => { const e = at(k, 18, 'klingelt'); if (k.t > e + .35) return; H.uhr(k, [[at(k, 1), 1], [at(k, 6, 'Zehn'), .9, 'lin'], [at(k, 6, 'Neun'), .8, 'lin'], [at(k, 8, 'Sechs'), .6, 'lin'], [at(k, 8, 'Fünf'), .5, 'lin'], [at(k, 10), .35, 'lin'], [at(k, 12), .2, 'lin'], [at(k, 14), .1, 'lin'], [e, 0, 'lin']], o); };
  // Publikum wie C.publikum in _teil_c.js (Kapitel 15): dieselben Startzahlen, Plaetze und Leute
  const volk = (k, o = {}) => { const { seite = 0, ...q } = o; for (const s of seite ? [seite] : [-1, 1]) H.leute(k, s < 0 ? 15 : 21, 15, { x: s < 0 ? [-7.9, -3.7] : [3.7, 7.9], y: [-7.6, -1.2], blick: s < 0 ? 0 : 180, streu: 22, abstand: 1.4, ...q }); };
  // ---------- Kapitel 22: zwei auf der Kante, eine Jacke ----------
  const { shape, line, smooth, INK } = T, cast = require('../cast.js'), F3 = require('../../engine/fahrt'), GRAD = Math.PI / 180, JB = '#2c3a6b', STREIF = '#e9f0b8', mix = (p, q, u) => p + (q - p) * u;
  // Eine Haelfte der Jacke: liegt auf der aeusseren Schulter (seite 1 = R, im Bild rechts, wenn die Figur nach vorn schaut); lang = wie weit sie reicht (1 = Huefte), u 0..1 = faellt gerade herunter
  const halbjacke = (n, seite, lang, u) => { const alt = cast[n].koerperteil; return (c, wo, i) => { if (alt) alt(c, wo, i); if (u < .03) return; const z = Math.cos(i.dreh * GRAD), nk = i.neck, W = i.B.tw, ho = i.hip[1] - nk[1], y1 = nk[1] + ho * lang * u, d = seite, a = d * (z < 0 ? -1 : 1);
    if (z < -.15) return;
    if (wo === 'hinten') { shape(c, smooth([[nk[0] - W * .5, nk[1] + 16], [nk[0], nk[1] - 22], [nk[0] + W * .5, nk[1] + 16], [mix(nk[0], i.hip[0], lang) + W * .62, y1 + 8], [mix(nk[0], i.hip[0], lang) - W * .62, y1 + 8]]), '#232e56', { shW: 18 }); return; }
    if (wo !== 'vorn') return; const x = nk[0] + d * W * .5 * z, xi = nk[0] + d * W * .2 * z, dx = (i.hip[0] - nk[0]) * lang * u; const rand = q => { q.moveTo(nk[0] + d * W * .1 * z, nk[1] + 2); q.quadraticCurveTo(x + a * 16, nk[1] - 8, x + a * 38, nk[1] + 42); q.lineTo(x + a * 50 + dx, y1); q.quadraticCurveTo(x + a * 10 + dx, y1 + 18, xi + dx, y1 + 2); q.lineTo(xi - a * 8, nk[1] + 30); q.closePath(); };
    shape(c, rand, JB, { shW: 26 }); for (const v of [.64, .82]) { const yy = mix(nk[1], y1, v), m = dx * v; line(c, [[x + a * mix(38, 47, v) + m, yy], [xi - a * 2 + m, yy + 2]], 13, STREIF); }
    shape(c, smooth([[nk[0] + d * W * .06 * z, nk[1] + 2], [x - a * 4, nk[1] - 4], [x + a * 8, nk[1] + 18], [xi + a * 8, nk[1] + 36], [nk[0] + d * W * .1 * z, nk[1] + 22]]), '#36467f', { lw: 9, shW: 8 }); }; };
  // Rueckenteil, das sich von Schulter zu Schulter spannt (Weltebene hinter beiden). VOR den Figuren aufrufen
  const ruecken = (k, f, hoch, u, yw) => { const z = n => { const { B, sp } = H.mass(n); return .4 + B.th * (sp.h || B.h) / T.unitsTall(B); }, zw = z('wiebke') + hoch, zd = z('du') + hoch, P = (x, h) => { const p = F3.projekt(k.q3.kam, [x, yw - .1, h]); return [p.x, p.y]; }; if (u < .03) return; const un = h => mix(h - .06, .5, u);
    k.draw(c => { const p = [P(.62, zw - .05), P(.42, zw - .03), P(.02, (zw + zd) / 2 - .1), P(-.42, zd - .03), P(-.62, zd - .05), P(-.66, un(zd)), P(-.05, un(zd) + .04), P(.66, un(zw))]; const g = F3.projekt(k.q3.kam, [0, yw, .8]).ppm / 400; shape(c, smooth(p), JB, { lw: 11 * Math.sqrt(g), shW: 30 * g }); for (const v of [.52, .7]) line(c, [P(.62, mix(zw, un(zw), v)), P(.02, mix((zw + zd) / 2 - .1, un(zd) + .04, v)), P(-.62, mix(zd, un(zd), v))], 14 * g, STREIF); }); };
  const paar22 = (k, o = {}) => { const seit = /b_seite/.test(k.shot.opt.fahrt || ''), yw = seit ? -.55 : -.44, { du = {}, wiebke = {}, ente = {}, uhr: mitUhr = 1, jacke = 1, jackehoch = 0, zwischen } = o, f = {}, wt = v => Array.isArray(v) ? k.kf(v) : v, u = wt(jacke);
    if (u > .03 && du && wiebke) ruecken(k, f, wt(jackehoch), u, yw); if (zwischen) zwischen();
    const setz = (n, pl, seite, lang, q) => { const { jacke: j = u, x = pl.welt[0], extra, ...r } = q; return H.sitz(k, n, { ...pl, welt: [x, yw + (n === 'du' && !seit ? .08 : 0), 0] }, { schlag: 0, breit: .2, tiefe: -.12, ...r, extra: { ...(wt(j) > .03 ? { koerperteil: halbjacke(n, seite, lang, wt(j)) } : {}), ...(extra || {}) } }); };
    if (wiebke) f.wiebke = setz('wiebke', H.PL.FW.WIEBKE22, -1, .66, wiebke); if (du) f.du = setz('du', H.PL.FW.DU22, 1, 1.02, du);
    if (ente) { const { welt = [0, -.2, 0], blick = 90, ...q } = ente; f.ente = H.ente(k, welt, blick, q); }
    if (mitUhr) k.prop('e9_eieruhr', { welt: [.32, -.2, 0], hoch: .055, s: 1.25, rest: 0, breit: .06, dick: .06, ...(typeof mitUhr === 'object' ? mitUhr : {}) }); return f; };
  return { at, uhr, volk, paar22 };
};
// ---------- Ergaenzung (Kapitel 22): Zeiger auf den leeren Zifferblaettern der Festwiese ----------
//   D.turmuhr(k, [h, m])   ZUERST im Shot aufrufen (vor den Figuren). Uhr am Schulhaus, wenn die Kamera dorthin schaut, sonst beide sichtbaren Seiten des Kirchturms
const ohneUhr = module.exports, CAST = require('../cast.js');
module.exports = (H, T) => { const { P } = T, W = Math.SQRT1_2;
  const blatt = (k, m, r, R, zeit) => H.inwelt(k, [[m[0] - r[0] * R, m[1] - r[1] * R, m[2] + R], [m[0] + r[0] * R, m[1] + r[1] * R, m[2] + R], [m[0] - r[0] * R, m[1] - r[1] * R, m[2] - R]], 2 * R, 2 * R, c => { c.translate(R, R); c.scale(R / 100, R / 100); P.draw(c, 'e9_zeiger', { h: zeit[0], m: zeit[1] }, 0); }, { spiel: .6 });
  const turmuhr = (k, zeit) => { const f = k.shot.opt.fahrt || ''; if (!/^e9_festwiese/.test(f)) return; if (k.q3.kam[10] < 0) return blatt(k, [17.68, -25.54, 8.1], [-.822, -.569, 0], .85, zeit); blatt(k, [14.68, 28.68, 10.73], [W, -W, 0], 1.28, zeit); blatt(k, [17.32, 28.68, 10.73], [W, W, 0], 1.28, zeit); };
  // Kapitel 21: Uhrzeit der Turmuhr folgt der Zeile (14:59, ab dem Klingeln 15:00, Monika redet weiter 15:01, ab leer 15:02). Statt H.Z benutzen: const Z = D.Z21;
  const Z21 = (at, f, fn, o) => H.Z(at, f, k => { const z = k.shot.line; turmuhr(k, z < 18 ? [14, 59] : z < 24 ? [15, 0] : z < 30 ? [15, 1] : [15, 2]); fn(k); }, o);
  // Wiebkes Ballabdruck: Kopie von TA.fleck aus _teil_a.js (Kapitel 01), damit der Rueckblick in 22 gleich aussieht
  const fleck = (tr = 0) => (c, r) => { CAST.fleckwerte(0, 0).ruecken(c, r); const D = Math.PI / 180, x = 6, y = 24, R = 56, n = '#4a8571', f = '#1d4a40', p5 = (a, b, q, d) => r.poly([0, 1, 2, 3, 4].map(j => [a + Math.sin((j * 72 + d) * D) * q, b - Math.cos((j * 72 + d) * D) * q])), kreis = r.ell(x, y, R, R);
    r.shape(c, kreis, n, { lw: 0, sh: false }); c.save(); c.beginPath(); kreis(c); c.clip(); r.shape(c, p5(x, y, 21, 0), f, { lw: 0, sh: false }); for (let j = 0; j < 5; j++) { const a = j * 72, s = Math.sin(a * D), z = -Math.cos(a * D); r.line(c, [[x + s * 20, y + z * 20], [x + s * 40, y + z * 40]], 6, f); r.shape(c, p5(x + s * 54, y + z * 54, 21, a + 180), f, { lw: 0, sh: false }); } c.restore();
    if (tr > 0) { const e = y + R + 34 * tr * tr; r.line(c, [[x + 8, y + R - 6], [x + 8, e]], 8, n); r.shape(c, r.smooth ? r.smooth([[x + 8, e - 14], [x + 16, e + 4], [x + 8, e + 13], [x, e + 4]]) : r.ell(x + 8, e, 8, 12), '#cdf1ff', { lw: 4, sh: false }); } };
  return { ...ohneUhr(H, T), turmuhr, Z21, fleck }; };
