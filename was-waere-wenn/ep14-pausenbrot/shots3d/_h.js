// Folge 14 "Pausenbrot": gemeinsame Helfer (gehoeren Teil B, gelten fuer B und C). In jeder Kapiteldatei:
//     module.exports = (S, T) => { const H = require('./_h')(T), { A } = H;
//
// A(k, name, welt, o)            Figur, ruhig (welt wie k.actor)
// H.du(k, kap, welt, o)          DU im richtigen Kostuem des Kapitels (o.wer erzwingt eine Figur)
//
// ---- DAS BROT: echtes 3D-Netz, in allen Groessen dieselbe Form ----
// H.brot(k, tag, o)              tag: 'mo' .12 m | 'di' .25 | 'mi' .5 | 'do' 1 | 'fr' 2 | 'sa' 4 | 'so' 4 | 'riese' 8 | oder eine Laenge in m. Ohne o steht es an seinem Platz in e14_haus.
//   Verdeckung stimmt je Bildpunkt gegen Kulisse und Figuren, Schatten faellt auf Boden, Zaun und Haus. Reihenfolge egal: was spaeter gezeichnet wird und naeher ist, liegt vorn.
//   Liegt jemand oder etwas DARAUF: erst H.brot, dann die Figur mit welt-Hoehe aus b.P(...).
//   welt [x,y,z]     Ort des Punkts `um` (Vorgabe: liegend Mitte der Unterseite, stehend Mitte der Unterkante). Alle Zahlen auch als Schluesselbilder [[t, ...], ...].
//   lage             'liegt' (Daumenabdruck oben) | 'steht' (hochkant, runde Seite oben, Daumenabdruck zeigt nach `blick`)
//   blick            Welt-Grad. liegt: dorthin zeigt die runde Oberseite. steht: dorthin schaut die Seite mit dem Abdruck (-90 = Strasse)
//   neig, roll       Grad. neig: kippt um die Breitachse, positiv = Abdruckseite nach unten (stehend: es kippt nach vorn). roll: dreht um die Dickachse (stehend: seitlich schief)
//   um               Drehpunkt in eigenen Massen [u, v, w]: u -.4 .. .4, v 0 .. 1, w 0 .. .28 (alles mal Laenge)
//   auf              0 .. 150 Grad: aufklappen wie ein Buch (Scharnier u = -.4)
//   bisse            0 | 1  Kinderbisse (fr nach dem Essen, sa, so: Vorgabe an)
//   riss             { k: 0..1, von: [u,v], bis: [u,v], breit }   laeuft durch die obere Scheibe
//   farbe            { k: 0..1, bis: v, nass: 1 }  Papas Weinrot, Bahn fuer Bahn von links;  { streif: 1 }  der Strich auf dem kleinen Brot (10)
//   druck            [{ u, v, ru, rv, t }]  weich eingedrueckt (t = Tiefe in eigenen Massen, .06 = sechs Hundertstel der Laenge)
//   ruck             1.03 = kurz groesser (Knack);  beben 0..1 = zittert     weltform (x,y,z) => [x,y,z]  freie Verformung
//   nur: 1           nichts zeichnen, nur die Rueckgabe (Figur greift ans Brot und soll VOR dem Brot gezeichnet werden: erst H.brot({nur:1}), Figur, dann H.brot)
//   schatten, schlag, kontakt, strich, weich, alpha, licht {kraft, umgebung, farbe, himmel, boden, sonne}
//   Rueckgabe b: b.P(u, v, w) Weltpunkt auf dem Brot, b.p(u, v, w) Bildpunkt {x, y, z, ppm}, b.L
//   Punkte: H.DAUMEN = [.19, .60, .28] Daumenabdruck · [0, 1, .23] Kuppe der oberen Scheibe · [0, 0, .14] Unterkante · w .10 bis .135 Butter
// H.gurke(k, welt, L, o)         eine einzelne Gurkenscheibe vom Brot der Laenge L (fr: 54 cm breit); o: neig, blick, wie Brot
// In der Hand / auf dem Tisch / 2D: k.prop('brot14', { at|welt, L: .12, auf, dreh, neig, roll, bisse, farbe })  und  hold: { L: { p: 'brot14', ... } }  Vorgabe s 1.5 (Comic-Haende). Ansicht: dreh 0 = Abdruck zu uns, neig 0 steht, -60 liegt fast flach
//
// ---- Kulisse e14_haus (Masse: sets/E14.md) ----
// H.uhr(k, h, m, s, o)           Zeiger der Uhr ueber der Haustuer (0, 9.44, 2.62). Nur diese Uhr. o.lauf: true = Sekunden laufen mit k.t
// H.haustuer(k, o)               die Haustuer (k.tuer) im Loch der Front, oeffnet nach innen; o wie k.tuer (auf, klinke, lauf)
// H.schritte(k, was, t0, t1, takt, vol)   Schrittgeraeusche
module.exports = T => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK, shade } = T, B = require('./_brot'), N3 = B.N3, HA = require('../../engine/haende.js'), H = {}, D = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const A = H.A = (k, n, welt, o = {}) => k.actor(n, { welt, ruhig: true, ...o }); H.mix = mix; H.gl = gl; H.DAUMEN = [...B.DAUMEN, B.DICKE];
  const KOST = { 1: 'dur', 2: 'du', 3: 'du', 4: 'du', 5: 'du', 6: 'dug', 7: 'dug', 8: 'dus', 9: 'dus', 10: 'dus', 11: 'duk' }; H.kostuem = kap => KOST[kap];
  H.du = (k, kap, welt, o = {}) => { const { wer, fig, ...r } = o; return (fig || ((n, q) => k.actor(n, q)))(wer || KOST[kap], { welt, ruhig: true, ...r }); };
  // ---------- Brot ----------
  const TAG = H.TAG = { mo: { L: .12, welt: [.05, 9.05, .172], blick: 60 }, di: { L: .25, welt: [0, 9.05, .172], blick: 70 }, mi: { L: .5, welt: [0, 9.02, .172], blick: 75 }, do: { L: 1, welt: [.05, 8.05, .03], blick: 80 }, fr: { L: 2, welt: [.2, 7.2, .02], blick: 180 }, sa: { L: 4, welt: [2.2, 6.3, -.03], lage: 'steht', blick: -90, bisse: 1 }, so: { L: 4, welt: [2.2, 6.3, -.03], lage: 'steht', blick: -90, bisse: 1 }, riese: { L: 8, welt: [2.2, 6.6, -.05], lage: 'steht', blick: -90, bisse: 1 } };
  // Licht je Ansicht der Kulisse (linear). Sonne kommt aus der Fahrt.
  const LI = H.LICHT = { _: { ...B.LICHT0 }, d: { kraft: .34, farbe: [.8, .88, 1.15], himmel: [.62, .76, 1.12], boden: [.42, .44, .62], umgebung: .74 }, z: 'd', f: { kraft: .75, farbe: [1.1, .95, .8], himmel: [.82, .92, 1.15], boden: [.6, .58, .6], umgebung: .66 }, m: 'f', p: 'f', g: { kraft: 1, farbe: [1.12, .93, .7], himmel: [.95, .95, 1.02], boden: [.75, .66, .52], umgebung: .66 }, s: { ...B.LICHT0 }, t: 's', a: { kraft: .85, farbe: [1.2, .78, .5], himmel: [.95, .8, .92], boden: [.66, .5, .5], umgebung: .62 }, o: 'a', n: { kraft: .3, farbe: [.62, .75, 1.25], himmel: [.32, .42, .85], boden: [.22, .25, .45], umgebung: .62 } };
  const licht = (k, o = {}) => { const F = k.q3 && k.q3.F || {}, e = F.set === 'e14_haus' ? LI[F.ansicht] : null; return { ...LI._, ...(typeof e === 'string' ? LI[e] : e || {}), sonne: F.sonne || LI._.sonne, ...o }; }; H.licht = licht;
  const strichpx = g => Math.max(1.1, Math.min(6, 1 + g * .0125)); // Strichstaerke nach Groesse im Bild
  const kf1 = (k, v) => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number' ? k.wkf(v) : v;
  H.brot = (k, tag, o = {}) => { const V = typeof tag === 'number' ? { L: tag, welt: [0, 0, 0] } : TAG[tag], q = { ...V, ...o }; for (const n of ['blick', 'neig', 'roll', 'auf', 'ruck', 'beben', 'L', 'welt']) if (q[n] !== undefined) q[n] = kf1(k, q[n]); if (q.riss) q.riss = { ...q.riss, k: kf1(k, q.riss.k) }; if (q.farbe) q.farbe = { ...q.farbe, k: kf1(k, q.farbe.k) }; if (q.druck) q.druck = q.druck.map(d => ({ ...d, t: kf1(k, d.t) }));
    const bodenz = q.bodenz === undefined ? q.welt[2] : q.bodenz; if (q.ruck) q.L *= q.ruck; if (q.beben) { const t = k.wt; q.neig = (q.neig || 0) + q.beben * .35 * Math.sin(t * 47); q.roll = (q.roll || 0) + q.beben * .3 * Math.sin(t * 61 + 1); }
    const Z = B.stelle(q), S = { L: q.L, P: Z.P, p: (u, v, w) => k.p3(...Z.P(u, v, w)), N: Z.N, U: Z.U, V: Z.V, W: Z.W }; if (q.nur || !k.q3 || !B.fertig() || k.ctx.canvas.width < 100) return S;
    const m = k.p3(...Z.P(0, .5, .14)); if (m.z > .06) S.F = N3.malen(k, Z.N, B.stoffe(q.L, Z.achse, B.zustand(q, Z)), licht(k, q.licht), { schatten: q.schatten, schlag: q.schlag, kontakt: q.kontakt, bodenz, kontakthoch: Math.max(.02, .07 * q.L), trennt: B.trennt(Z, q.L), px: strichpx(q.L * m.ppm), strich: q.strich, weich: q.weich, alpha: q.alpha, tiefe: q.tiefe }); return S; };
  // einzelne Gurkenscheibe: Ausschnitt des Netzes
  let GN = null; const gurkennetz = () => { if (GN) return GN; const G = B.form(0), neu = new Map(), P0 = [], UV = [], AA = [], R = [], TT = [], M = []; for (let t = 0; t < G.M.length; t++) if (G.M[t] === 5) { const e = [0, 1, 2].map(j => G.T[3 * t + j]); if (!e.every(i => Math.hypot(G.P[3 * i] + .13, G.P[3 * i + 1] - .30) < .145)) continue; for (const i of e) { if (!neu.has(i)) { neu.set(i, P0.length / 3); P0.push(G.P[3 * i] + .13, G.P[3 * i + 1] - .30, G.P[3 * i + 2] - .152); UV.push(G.UV[2 * i], G.UV[2 * i + 1]); AA.push(1); R.push(0); } TT.push(neu.get(i)); } M.push(5); } return GN = { n: AA.length, P0, UV: new Float32Array(UV), A: new Float32Array(AA), R: new Float32Array(R), T: new Uint32Array(TT), M: new Uint8Array(M) }; };
  H.gurke = (k, welt, L = 2, o = {}) => { welt = kf1(k, welt); const G = gurkennetz(), b = (kf1(k, o.blick) || 0) * D, n = -(kf1(k, o.neig) || 0) * D, V = [Math.cos(b) * Math.cos(n), Math.sin(b) * Math.cos(n), -Math.sin(n)], U = [Math.sin(b), -Math.cos(b), 0], W = [Math.cos(b) * Math.sin(n), Math.sin(b) * Math.sin(n), Math.cos(n)], P1 = new Float32Array(3 * G.n), bi = o.biege || 0; for (let i = 0; i < G.n; i++) { const u = G.P0[3 * i] * L, v = G.P0[3 * i + 1] * L, w = G.P0[3 * i + 2] * L - bi * v * v; for (let j = 0; j < 3; j++) P1[3 * i + j] = welt[j] + u * U[j] + v * V[j] + w * W[j]; } if (!k.q3 || !B.fertig() || k.ctx.canvas.width < 100) return; const N = { ...G, P: P1, N: null }; N3.normalen(N); const m = k.p3(...welt); if (m.z > .06) N3.malen(k, N, B.stoffe(L, [[U, V, W], [U, V, W], [U, V, W]], B.zustand({}, { N: { T: G.T, TE: new Uint8Array(G.n) } })), licht(k, o.licht), { bodenz: o.bodenz === undefined ? welt[2] : o.bodenz, kontakthoch: .1 * L, px: strichpx(.27 * L * m.ppm), schatten: o.schatten, strich: o.strich }); };
  // Requisite: Bild wird in passender Groesse gerechnet und gemerkt
  const merk = new Map(); P.reg('brot14', (c, o) => { if (!B.fertig()) return; const m = c.getTransform ? c.getTransform() : { a: 1, b: 0 }, sk = Math.max(.2, Math.min(9, Math.hypot(m.a, m.b))) * (o.gross === undefined ? 1.5 : o.gross), st = Math.pow(2, Math.round(Math.log2(sk) * 4) / 4), r = v => Math.round((v || 0) * 2) / 2, L = o.L || .12, key = [st, L, r(o.auf), r(o.dreh), r(o.neig), r(o.roll), o.bisse || 0, o.farbe ? JSON.stringify(o.farbe) : ''].join(); let e = merk.get(key);
    if (!e) { const q = { L, welt: [0, 0, 0], lage: 'steht', blick: -90 + r(o.dreh), neig: r(o.neig), roll: r(o.roll), auf: r(o.auf), um: [0, .5, .14], bisse: o.bisse, farbe: o.farbe }, Z = B.stelle(q); e = N3.einzeln(Z.N, B.stoffe(L, Z.achse, B.zustand(q, Z)), { ...LI._, ...(o.licht || {}) }, 400 * st, { trennt: B.trennt(Z, L), px: strichpx(400 * st * L) }); if (merk.size > 60) merk.clear(); merk.set(key, e); }
    if (e) { const g = (o.gross === undefined ? 1.5 : o.gross) / st; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(e.c, e.x * g, e.y * g, e.w * g, e.h * g); c.restore(); } });
  HA.GRIFFE.brot14 = { griff: 'platte', bei: [0, 24], an: [0, 26], lage: 'steht', rand: 1 };
  // ---------- Kulisse ----------
  H.uhr = (k, h, m, s = 0, o = {}) => { const [x, y, z] = o.welt || [0, 9.44, 2.62], r = o.r || .2, t = o.lauf ? k.t : 0, S0 = s + t, mm = m + S0 / 60, hh = (h % 12) + mm / 60, W = (a, l) => { const w = a * D, p = k.p3(x + Math.sin(w) * l * r, y - .012, z + Math.cos(w) * l * r); return [p.x, p.y]; }, e = k.p3(x, y, z).ppm * r / 100; const tick = Math.floor(S0) + gl(((S0 % 1) + 1) % 1 * 7);
    k.draw(c => { c.lineCap = 'round'; line(c, [W(hh * 30, -.1), W(hh * 30, .5)], 12 * e); line(c, [W(mm * 6, -.12), W(mm * 6, .78)], 8 * e); if (o.sek !== 0) line(c, [W(tick * 6, -.2), W(tick * 6, .82)], 3.6 * e, '#d23b2f'); const p = W(0, 0); shape(c, ell(p[0], p[1], 7 * e, 7 * e), '#d23b2f', { lw: 3 * e, sh: false }); }); };
  H.haustuer = (k, o = {}) => k.tuer({ welt: [0, 9.5, .15], breite: .92, hoehe: 2.02, freistehend: false, oeffnet: 'innen', anschlag: 'links', farbe: 'rot', klinke: 1, ...o });
  H.schritte = (k, was, t0, t1, takt = .5, vol = .5, o = {}) => { for (let t = t0, i = 0; t < t1; t += takt, i++) k.sfx(was, t, vol * (i % 2 ? .9 : 1), o); };
  return H;
};
