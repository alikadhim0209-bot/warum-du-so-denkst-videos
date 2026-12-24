// Gemeinsame Requisiten aus dem Haus von Herrn Petersen (Folge 4): Kuechenstuhl, Tassen (Anker, Ente), Koffer, Gluehbirne, Fuss-schiebt-Stuhl.
//
// EINBINDEN (oben im Kapitel):   const PT = require('./_petersen').init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
//
// In Shots mit { fahrt } die Helfer PT.xyz(k, ...) nehmen: Sie zeichnen perspektivisch richtig aus JEDEM Kamerawinkel, Masse in Metern.
//   PT.stuhl(k, { welt, blick })                      leerer Stuhl; welt = Mitte der Sitzflaeche am Boden (Punkt, Anker oder Keyframes), blick = wohin man auf ihm schaut (0 = +x, 90 = hinten)
//   PT.stuhl(k, { welt, blick, kipp: 90, seite })     umgekippt; kipp 0..90 (Keyframes gehen), seite 'hinten' (auf der Lehne, Standard) | 'vorn' | 'links' | 'rechts'
//                                                     Kippen live: kipp: [[1, 0], [1.4, 90]]; der Stuhl faellt ueber die hinteren Beine nach hinten
//   PT.sitzen(k, 'petersen', { welt, blick, arms, emo, ... })   Figur + Stuhl in der richtigen Reihenfolge. Sitzhoehe .46 m und baumelnde Kinderbeine stellt es selbst ein.
//                                                     Alle Angaben von k.actor gelten (ruhig ist an). kante: .1 = sitzt vorne auf der Kante, stuhl: false = ohne Stuhl. Gibt zurueck, was k.actor liefert.
//   PT.tasse(k, { motiv: 'anker'|'ente', welt: [x, y, z], blick, nass, voll, dampf })   Ursprung = Unterkante. Tischplatte z = .72 (Anker tasse_p, tasse_g), Abtropfgitter: Anker 'gitter'.
//                                                     Ohne blick zeigt das Motiv zur Kamera (zur: Grad daneben, Standard 14). blick = feste Welt-Richtung (Motiv ist vorn UND hinten drauf). voll = Kakao drin, dampf = Kakao dampft, nass = Tropfen.
//   In der Hand:  hold: { R: { p: 'e4b_tasse', motiv: 'ente', halten: 1, voll: 1 } }      (halten = Ursprung ist die Mitte)
//   PT.koffer(k, { welt, blick, staub: 1 })           steht geschlossen am Boden (Anker 'koffer', Flur, blick 180); staub 0..1
//   PT.koffer(k, { welt: 'schrank_oben', blick: -90, offen: 1 })   liegt offen und leer (Epilog); offen 0..1 = Deckelwinkel
//   PT.birne(k, { welt, hoch, rot, an, kaputt })      Gluehbirne, Ursprung = Mitte; kaputt: 1 = zerbrochen am Boden. In der Hand: hold: { R: { p: 'e4b_birne' } }
//   PT.schein(k, st)                                  weicher Lichthof um die Lampe draussen vor dem Kuechenfenster (nachts, Fahrten fenstern, lampen, gittern; vor den Figuren aufrufen; die Lampe selbst steckt in der Kulisse)
// Ohne Fahrt (2D) gehen alle auch als k.prop('e4b_stuhl', { at, dreh, ... }) in schraeger Ansicht.
//
// BAUSTEIN "Der Fuss schiebt den Stuhl raus" (kehrt in 04, 07, 15, 19, 24 wieder: immer als eigenes ruhiges Bild, kein Effekt):
//   S(6, 'e4b_petersen_a', { fahrt: 'e4b_petersen_fuss' }, k => { k.weg(.5); PT.fussSchiebt(k, { t0: k.w('schiebt') }); });       // nah: Boden, Schuh, Stuhlbein
//   S(6, 'e4b_petersen_a', { fahrt: 'e4b_petersen_tisch' }, k => { PT.petersenSchiebt(k, { t0: 1, emo: 'neutral' }); });           // halbnah: er sitzt, der Stuhl rutscht, er verzieht keine Miene
//   Beide: t0 = Beginn, dauer (1.1 s). Der Stuhl geht von PT.REIN nach PT.RAUS; danach mit PT.stuhl(k, { welt: 'stuhl_raus', blick: 0 }) weiter.
//   Nachts gleich mit den Fahrten fussn / tischn. Epilog (du schiebst): PT.fussSchiebt(k, { seite: 'gast', wer: 'du14' }) mit Fahrt fussrn, halbnah tischn.
//
// PLAETZE: Herr Petersen sitzt immer rechts am Tisch (Anker petersen, blick 180), der Gast links (Anker gast, blick 0). Vom Fenster aus gesehen also gespiegelt.
const F3 = require('../../engine/fahrt');
const HOLZ = '#c98f52', SITZ = '#3f6fa8', BLAU = '#2f5f9a', D = Math.PI / 180;
let T = null;
const add = (a, b) => a.map((v, i) => v + b[i]), isKf = v => Array.isArray(v) && Array.isArray(v[0]);

// ---------- Raumkoerper im Figurenstil: Punkte [l, h, v] in Metern (l = seitlich, h = hoch, v = nach vorn) ----------
// Sicht: { V(p) -> [x, y] in Requisiten-Einheiten, N(p) -> Naehe zum Betrachter }
function schraeg(dreh = 0, neig = .2) { const s = Math.sin(dreh * D), z = Math.cos(dreh * D); return { V: p => [(p[0] * z + p[2] * s) * 400, (-p[1] + (p[2] * z - p[0] * s) * neig) * 400], N: p => p[2] * z - p[0] * s + p[1] * neig }; }
const sicht = o => o.sicht || schraeg(o.dreh, o.neig);
function huelle(P) { const q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), kr = (p, a, b) => (a[0] - p[0]) * (b[1] - p[1]) - (a[1] - p[1]) * (b[0] - p[0]), h = l => { const o = []; for (const p of l) { while (o.length > 1 && kr(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return h(q).concat(h(q.reverse())); }
const rund = (H, r) => c => { const n = H.length; H.forEach((p, i) => { const b = H[(i + 1) % n], a = H[(i + n - 1) % n], e = q => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = Math.min(r, L * .45) / L; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }, A = e(a), B = e(b); i ? c.lineTo(...A) : c.moveTo(...A); c.quadraticCurveTo(p[0], p[1], ...B); }); c.closePath(); };
const LEER = 'rgba(0,0,0,0)', FL = [[0, 1, 3, 2, 'l-'], [4, 5, 7, 6, 'l+'], [0, 1, 5, 4, 'h-'], [2, 3, 7, 6, 'h+'], [0, 2, 6, 4, 'v-'], [1, 3, 7, 5, 'v+']];
// Quader a..b (Ecken), f = Farbe, o.m = Punktabbildung (Drehen, Kippen), o.r Rundung, o.lw Umriss, o.farben = { 'h+': ... }
function kasten(c, S, a, b, f, o = {}) {
  const m = o.m || (p => p), E = []; for (const l of [a[0], b[0]]) for (const h of [a[1], b[1]]) for (const v of [a[2], b[2]]) E.push(m([l, h, v]));
  const mi = m(a.map((v, i) => (v + b[i]) / 2)), Q = E.map(S.V), H = huelle(Q), r = o.r === undefined ? 6 : o.r;
  c.save(); c.beginPath(); rund(H, r)(c); c.clip(); c.fillStyle = T.col(f); c.fill(); const kanten = [], x0 = S.V(mi)[0];
  for (const [i, j, k, n, nm] of FL) { const M = [0, 1, 2].map(q => (E[i][q] + E[j][q] + E[k][q] + E[n][q]) / 4), nv = M.map((v, q) => v - mi[q]), L = Math.hypot(...nv) || 1, au = add(M, nv.map(v => v / L * .01)); if (S.N(au) <= S.N(M)) continue;
    const hell = nv[1] / L > .7 ? .2 : nv[1] / L < -.7 ? -.3 : (S.V(M)[0] - x0) > 3 ? .02 : (S.V(M)[0] - x0) < -3 ? -.13 : -.04, F = (o.farben || {})[nm] || T.shade(f, hell); c.beginPath(); T.poly([Q[i], Q[j], Q[k], Q[n]])(c); c.fillStyle = T.col(F); c.fill(); kanten.push([Q[i], Q[j], Q[k], Q[n], Q[i]]); if (o.auf) o.auf(c, nm, [E[i], E[j], E[k], E[n]]); }
  if (o.kante !== false) for (const K of kanten) for (let i = 0; i < 4; i++) T.line(c, [K[i], K[i + 1]], 4, 'rgba(42,20,104,.38)'); c.restore();
  T.shape(c, rund(H, r), LEER, { sh: false, lw: o.lw === undefined ? 8 : o.lw });
}
const flaeche = (c, S, P, f, o = {}) => T.shape(c, T.poly(P.map(S.V)), f, { sh: false, lw: 0, ...o });

function anmelden() {
  const { P, shape, line, ell, smooth, tube, col, shade, poly, INK } = T;
  // ---------- Kuechenstuhl: teil 'alles' | 'rest' (Beine, Sitz) | 'lehne' (Pfosten, Sprossen) ----------
  P.reg('e4b_stuhl', (c, o) => {
    const S = sicht(o), t = o.teil || 'alles', ki = (o.kipp || 0) * D, se = o.seite || 'hinten', cs = Math.cos(ki), sn = Math.sin(ki);
    const B = .2, T0 = -.2, T1 = .2, b = .023; // halbe Breite, hinten, vorn, halbe Beindicke
    const vs = o.versatz || [0, 0], m0 = !ki ? p => p : se === 'hinten' ? ([l, h, v]) => { const x = v - T0 + b; return [l, h * cs + x * sn, T0 - b + x * cs - h * sn]; } : se === 'vorn' ? ([l, h, v]) => { const x = T1 + b - v; return [l, h * cs + x * sn, T1 + b - x * cs + h * sn]; } : (d => ([l, h, v]) => { const x = B + b - d * l; return [d * (B + b - x * cs + h * sn), h * cs + x * sn, v]; })(se === 'rechts' ? 1 : -1);
    const m = p => { const q = m0(p); return [q[0] - vs[0], q[1], q[2] - vs[1]]; }, k = (a, e, f, q) => () => kasten(c, S, a, e, f, { m, ...q }), T_ = [], mitte = (a, e) => S.N(m(a.map((v, i) => (v + e[i]) / 2))), teil = (gr, a, e, f, q) => T_.push({ gr, n: mitte(a, e), z: k(a, e, f, q) });
    for (const d of [-1, 1]) {
      teil('lehne', [d * B - b, 0, T0 - b], [d * B + b, .9, T0 + b], HOLZ);
      teil('beine', [d * B - b, 0, T1 - b], [d * B + b, .43, T1 + b], HOLZ);
      teil('beine', [d * B - .013, .17, T0 + b], [d * B + .013, .2, T1 - b], HOLZ, { lw: 6, r: 3 });
    }
    teil('beine', [-B + b, .24, T1 - .013], [B - b, .27, T1 + .013], HOLZ, { lw: 6, r: 3 });
    teil('sitz', [-B - .03, .42, T0 + .0], [B + .03, .46, T1 + .045], SITZ, { r: 12, farben: { 'h+': shade(SITZ, .14) } });
    for (const x of [-.1, 0, .1]) teil('spross', [x - .021, .55, T0 - .011], [x + .021, .8, T0 + .011], HOLZ, { lw: 7, r: 4 });
    teil('leiste', [-B + b * .6, .52, T0 - .015], [B - b * .6, .565, T0 + .015], HOLZ, { lw: 7, r: 4 });
    teil('leiste', [-B - .034, .79, T0 - .024], [B + .034, .9, T0 + .024], HOLZ, { r: 14 });
    const nach = (a, e) => a.n - e.n, G = n => T_.filter(q => q.gr === n).sort(nach), rest = [...G('beine'), ...G('sitz')], lehne = [...G('lehne'), ...G('spross'), ...G('leiste')];
    if (ki > .35) { for (const q of T_.sort(nach)) q.z(); return; }
    const hintenNah = S.N([0, .45, T0]) > S.N([0, .45, T1]); // Lehne zum Betrachter?
    const L = t === 'rest' ? rest : t === 'lehne' ? lehne : hintenNah ? [...rest, ...lehne] : [...lehne, ...rest];
    for (const q of L) q.z();
  });
  // ---------- Emaille-Becher ----------
  const ANKER = (c, k) => { line(c, [[0, -13], [0, 17]], 7.5 * k, '#1f3f7a'); line(c, [[-10, -7], [10, -7]], 6 * k, '#1f3f7a'); c.beginPath(); c.arc(0, -18.5, 5, 0, 7); c.strokeStyle = col('#1f3f7a'); c.lineWidth = 5 * k; c.stroke(); c.beginPath(); c.arc(0, 1, 17, .35, Math.PI - .35); c.lineWidth = 7 * k; c.lineCap = 'round'; c.stroke(); for (const d of [-1, 1]) shape(c, poly([[d * 11, 4], [d * 22, 2], [d * 18, 14]]), '#1f3f7a', { lw: 0, sh: false }); };
  const ENTE = c => { const g = '#ffc928'; shape(c, smooth([[-23, -3], [-17, 3], [-6, 0], [4, -5], [19, -2], [21, 9], [11, 18], [-9, 18], [-19, 10]]), g, { lw: 3.5, sh: false }); shape(c, ell(10, -13, 11.5, 11), g, { lw: 3.5, sh: false }); shape(c, ell(11, -4.5, 8, 5), g, { lw: 0, sh: false }); shape(c, smooth([[19, -16], [32, -12], [30, -7], [19, -8]]), '#f2801f', { lw: 3.2, sh: false }); shape(c, ell(13, -15.5, 2.5, 3), INK, { lw: 0, sh: false }); line(c, [[-10, 5], [-2, 11], [8, 5]], 3.4, '#d99412'); };
  P.reg('e4b_tasse', (c, o, t) => {
    const S = sicht(o), hh = .114, r = .055, y0 = o.halten ? -hh / 2 : 0, ri = (rr, h) => { const P_ = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI; P_.push(S.V([Math.sin(a) * rr, y0 + h, Math.cos(a) * rr])); } return P_; }, W = '#fdfaf2';
    if (o.nass && !o.halten) shape(c, poly(ri(r * 1.5, 0)), 'rgba(150,205,235,.55)', { lw: 0, sh: false });
    // Henkel (seitlich, l = +)
    const henkel = () => { const q = [[r * .95, .088], [r * 1.68, .09], [r * 1.72, .05], [r * 1.35, .03], [r * .93, .026]].map(([l, h]) => S.V([l, y0 + h, 0])); for (const [w, f] of [[13, INK], [6.5, W]]) { c.beginPath(); c.moveTo(...q[0]); c.bezierCurveTo(...q[1], ...q[2], ...q[3]); c.lineTo(...q[4]); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col(f); c.lineWidth = w; c.stroke(); } };
    const hv = S.N([r * 1.4, y0 + .05, 0]) > S.N([0, y0 + .05, 0]); if (!hv) henkel();
    const oben = ri(r, hh), unten = ri(r * .9, 0), H = huelle([...oben, ...unten, ...ri(r * .97, .03)]);
    shape(c, rund(H, 5), W, { lw: 7, shW: 13 });
    // Motive vorn und hinten auf dem Mantel
    c.save(); c.beginPath(); rund(H, 5)(c); c.clip();
    for (const d of [1, -1]) { const M = [0, y0 + hh * .46, d * r * .95]; if (S.N(M) <= S.N([0, M[1], 0]) + r * .22) continue; const p = S.V(M), q = S.V([d * .02, M[1], M[2]]), u = S.V([0, M[1] + .02, M[2]]); c.save(); c.transform((q[0] - p[0]) / 8, (q[1] - p[1]) / 8, (p[0] - u[0]) / 8, (p[1] - u[1]) / 8, p[0], p[1]); c.scale(.82, .82); if (o.motiv === 'ente') c.scale(-.78, .78); (o.motiv === 'ente' ? ENTE : ANKER)(c, 1); c.restore(); }
    c.restore();
    // Rand und Oeffnung
    shape(c, poly(oben), '#3b78bd', { lw: 6.5, sh: false }); const drin = ri(r * .84, hh); shape(c, poly(drin), o.voll || o.dampf ? '#7a4526' : '#dbe6ee', { lw: 3, sh: false });
    if (o.voll || o.dampf) shape(c, poly(ri(r * .5, hh).map(p => [p[0] - 4, p[1]])), 'rgba(214,160,110,.55)', { lw: 0, sh: false }); if (hv) henkel();
    if (o.nass) { // Tropfen auf der sichtbaren Seite: Winkel zur Kamera suchen
      let be = 0, bn = -1e9; for (let i = 0; i < 36; i++) { const n = S.N([Math.sin(i / 18 * Math.PI) * r, y0 + .05, Math.cos(i / 18 * Math.PI) * r]); if (n > bn) { bn = n; be = i / 18 * Math.PI; } }
      const auf = (a, h) => S.V([Math.sin(be + a) * r * .97, y0 + h, Math.cos(be + a) * r * .97]), tr = (x, y, g) => { shape(c, smooth([[x, y - g * 1.5], [x + g * .95, y + g * .2], [x, y + g], [x - g * .95, y + g * .2]]), '#8fd0f2', { lw: 3.4, sh: false }); shape(c, ell(x - g * .25, y + g * .1, g * .24, g * .3), '#ffffff', { lw: 0, sh: false }); };
      for (const [a, h, g] of [[-1.12, .072, 4.6], [-.98, .03, 3.8], [1.02, .052, 4.8], [.84, .088, 3.4], [-.62, .094, 3.6]]) tr(...auf(a, h), g);
      const ph = ((t || 0) * .42 + (o.phase || 0)) % 1; tr(...auf(1.16, .09 - .085 * Math.min(1, ph * 1.25) ** 1.6), 4.4); if (!o.halten) { const q = S.V([r * 1.45, y0, r * .5]); shape(c, ell(q[0], q[1], 7, 3), '#8fd0f2', { lw: 3, sh: false }); } }
    if (o.dampf) { const q = S.V([0, y0 + hh, 0]); for (let i = 0; i < 3; i++) { const ph = ((t || 0) * .38 + i / 3) % 1, x = q[0] + (i - 1) * 9, y = q[1] - 6 - ph * 46; c.globalAlpha = Math.sin(ph * Math.PI) * .7 * (typeof o.dampf === 'number' ? o.dampf : 1); line(c, [[x, y], [x + Math.sin((t || 0) * 1.6 + i * 2) * 13, y - 17], [x + 2, y - 36]], 6, '#ffffff'); } c.globalAlpha = 1; }
  });
  // ---------- Koffer ----------
  const LEDER = '#a8683a', RAND = '#6f3f22', FUTTER = '#e9dcc0', STAUB = '#d6cfc4';
  P.reg('e4b_koffer', (c, o, t) => {
    const S = sicht(o), st = o.staub === true ? 1 : o.staub || 0;
    if (!o.offen) { // steht auf der langen Kante, Griff oben. Breite .64, Hoehe .42, Tiefe .2
      const B = .32, H = .42, Q = .1;
      const deko = (cc, nm, E) => { if (nm[0] !== 'v' && nm !== 'h+' && nm[0] !== 'l') return; const v = nm === 'v+' ? Q : -Q, f = (P_, w) => flaeche(cc, S, P_, w);
        if (nm[0] === 'v') { for (const x of [-.17, .17]) { f([[x - .024, 0, v], [x + .024, 0, v], [x + .024, H, v], [x - .024, H, v]], RAND); f([[x - .03, H * .72, v], [x + .03, H * .72, v], [x + .03, H * .81, v], [x - .03, H * .81, v]], '#e2ab3c'); }
          for (const a of [-1, 1]) for (const h of [0, 1]) f([[a * B, h * H, v], [a * (B - .075), h * H, v], [a * B, h * H + (h ? -.075 : .075), v]], RAND); line(cc, [S.V([-B, H * .5, v]), S.V([B, H * .5, v])], 3, 'rgba(42,20,104,.25)'); }
        if (nm === 'h+') for (const x of [-.17, .17]) f([[x - .024, H, -Q], [x + .024, H, -Q], [x + .024, H, Q], [x - .024, H, Q]], RAND);
        if (nm[0] === 'l') { const l = nm === 'l+' ? B : -B; line(cc, [S.V([l, 0, 0]), S.V([l, H, 0])], 5, 'rgba(42,20,104,.4)'); } };
      kasten(c, S, [-B, 0, -Q], [B, H, Q], LEDER, { r: 16, lw: 9, auf: deko, farben: { 'h+': shade(LEDER, .14) } });
      if (st) { // dicke Staubschicht: deckt die Oberseite und haengt in weichen Boegen ueber die Kanten
        const d = .012 + .03 * st, hang = (x, i) => H - .02 - .035 * st * (.55 + .45 * Math.sin(x * 23 + i * 2.1) + .3 * Math.sin(x * 61 + i)), ob = [[-B - .004, H + d * .7, -Q], [B + .004, H + d * .7, -Q], [B + .004, H + d * .7, Q], [-B - .004, H + d * .7, Q]];
        const seite = (von, bis, i) => { const L = [], n = 16; for (let j = 0; j <= n; j++) { const u = j / n, p = von.map((v, q) => v + (bis[q] - v) * u); L.push([p[0], hang(p[0] + p[2] * 1.7, i), p[2]]); } return [[von[0], H + d * .7, von[2]], ...L, [bis[0], H + d * .7, bis[2]]]; }, F_ = [];
        for (const [a, b, i, n] of [[[-B, H, Q], [B, H, Q], 0, [0, H, Q]], [[B, H, -Q], [-B, H, -Q], 1, [0, H, -Q]], [[B, H, Q], [B, H, -Q], 2, [B, H, 0]], [[-B, H, -Q], [-B, H, Q], 3, [-B, H, 0]]]) if (S.N(n) > S.N([0, H, 0])) F_.push(seite(a, b, i));
        for (const q of F_) shape(c, poly(q.map(S.V)), STAUB, { lw: 5, sh: false });
        shape(c, rund(huelle(ob.map(S.V)), 12), shade(STAUB, .3), { lw: 5, sh: false });
        for (const [x, v, g] of [[-.24, .03, 9], [-.08, -.04, 7], [.12, .04, 10], [.25, -.02, 7], [.02, .02, 6]]) { const p = S.V([x, H + d * .8, v]); shape(c, ell(p[0], p[1] - 1, g * 1.5, g * .6), shade(STAUB, .55), { lw: 0, sh: false }); }
      }
      // Griff (Leder, liegt im Staub)
      const g = [[-.085, H + .005, 0], [-.075, H + .085, 0], [.075, H + .085, 0], [.085, H + .005, 0]].map(S.V); for (const [w, f] of [[21, INK], [11, st ? shade(RAND, .3) : '#8a5230']]) { c.beginPath(); c.moveTo(...g[0]); c.bezierCurveTo(...g[1], ...g[2], ...g[3]); c.lineCap = 'round'; c.strokeStyle = col(f); c.lineWidth = w; c.stroke(); }
      if (st) { const a = g[0], b = g[3], y = Math.min(g[1][1], g[2][1]) * .75 + a[1] * .25; line(c, [[a[0] * .55 + b[0] * .45, y - 5], [(a[0] + b[0]) / 2, y - 8], [a[0] * .45 + b[0] * .55, y - 5]], 6, shade(STAUB, .4)); line(c, [[a[0] * .75 + b[0] * .25, y - 1], [(a[0] + b[0]) / 2, y - 9], [a[0] * .25 + b[0] * .75, y - 1]], 7, shade(STAUB, .35));
        for (const [x, h, v] of [[-.27, .09, .1], [.24, .17, .1], [.05, .06, .1], [-.05, .25, .1]]) { const p = S.V([x, h, v]); if (S.N([x, h, v]) > S.N([x, h, 0])) shape(c, ell(p[0], p[1], 8, 3.5), 'rgba(224,217,206,.6)', { lw: 0, sh: false }); } }
      return;
    }
    // offen: liegt flach, Schale .64 x .42, .12 hoch; Deckel hinten am Scharnier hochgeklappt; leer, helles Futter mit blauen Streifen
    const of = Math.min(1, +o.offen || 1), B = .32, Q = .21, H = .125, w = .016, a = of * 104 * D, mD = ([l, h, v]) => { const y = h, x = v + Q; return [l, H + y * Math.cos(a) + x * Math.sin(a), -Q + x * Math.cos(a) - y * Math.sin(a)]; };
    const DT = .085, innen = shade(FUTTER, -.06), streif = (cc, pt, u0, u1) => { for (let i = 0; i < 7; i++) { const x = u0 + (u1 - u0) * (i + .5) / 7; line(cc, [S.V(pt(x, 0)), S.V(pt(x, 1))], 5, '#8db2cc'); } };
    const deckel = () => { // Deckel: Aussenkiste, dann die offene Seite (Futter)
      kasten(c, S, [-B, 0, -Q], [B, DT, Q], LEDER, { m: mD, r: 12, lw: 9 }); const I = (l, v, h = 0) => mD([l, h, v]), p0 = I(0, 0, 0), p1 = I(0, 0, -.01);
      if (S.N(p1) > S.N(p0)) { flaeche(c, S, [I(-B, -Q), I(B, -Q), I(B, Q), I(-B, Q)], shade(LEDER, .12)); shape(c, poly([I(-B + w, -Q + w), I(B - w, -Q + w), I(B - w, Q - w), I(-B + w, Q - w)].map(S.V)), FUTTER, { lw: 5, shW: 16 }); streif(c, (x, u) => I(x, -Q + w * 2 + u * (2 * Q - 4 * w)), -B + w, B - w); shape(c, poly([I(-B + .05, -Q + .05), I(B - .05, -Q + .05), I(B - .05, -.02), I(-B + .05, -.02)].map(S.V)), shade(FUTTER, .3), { lw: 5, shW: 12 }); line(c, [S.V(I(-B + .05, -.02)), S.V(I(B - .05, -.02))], 9, '#4d7c9b'); } };
    const schale = () => { kasten(c, S, [-B, 0, -Q], [B, H, Q], LEDER, { r: 12, lw: 9, auf: (cc, nm) => { if (nm === 'v+') { for (const x of [-.17, .17]) flaeche(cc, S, [[x - .024, 0, Q], [x + .024, 0, Q], [x + .024, H, Q], [x - .024, H, Q]], RAND); for (const x of [-1, 1]) flaeche(cc, S, [[x * B, 0, Q], [x * (B - .05), 0, Q], [x * B, .05, Q]], RAND); } } });
      const J = (l, v, h) => [l * (B - w), h, v * (Q - w)], loch = [J(-1, -1, H), J(1, -1, H), J(1, 1, H), J(-1, 1, H)].map(S.V); if (S.N([0, H + .01, 0]) <= S.N([0, H, 0])) return; c.save(); c.beginPath(); poly(loch)(c); c.clip(); c.fillStyle = col(shade(FUTTER, -.12)); c.fill();
      const wd = (A_, f) => flaeche(c, S, A_, f); wd([J(-1, -1, H), J(1, -1, H), J(1, -1, .015), J(-1, -1, .015)], innen); wd([J(-1, -1, H), J(-1, 1, H), J(-1, 1, .015), J(-1, -1, .015)], shade(FUTTER, -.2)); wd([J(1, -1, H), J(1, 1, H), J(1, 1, .015), J(1, -1, .015)], shade(FUTTER, -.14)); wd([J(-1, -1, .015), J(1, -1, .015), J(1, 1, .015), J(-1, 1, .015)], FUTTER); streif(c, (x, u) => [x, .015, (-1 + 2 * u) * (Q - w)], -B + w, B - w); c.restore(); shape(c, poly(loch), LEER, { lw: 6, sh: false }); };
    const griff = () => { const g = [[-.08, .075, Q], [-.07, .0, Q + .05], [.07, .0, Q + .05], [.08, .075, Q]].map(S.V); for (const [b, f] of [[19, INK], [10, '#8a5230']]) { c.beginPath(); c.moveTo(...g[0]); c.bezierCurveTo(...g[1], ...g[2], ...g[3]); c.lineCap = 'round'; c.strokeStyle = col(f); c.lineWidth = b; c.stroke(); } };
    if (S.N([0, 0, -Q]) > S.N([0, 0, Q])) { griff(); schale(); deckel(); } else { deckel(); schale(); griff(); }
  });
  // ---------- Gluehbirne: Ursprung = Mitte, Gewinde unten (rot dreht) ----------
  P.reg('e4b_birne', (c, o) => {
    const f = () => { for (let i = 0; i < 3; i++) shape(c, T.rr(-11 + i, 14 + i * 7, 22 - i * 2, 9, 4), '#c9d0da', { lw: 5, sh: false }); shape(c, T.rr(-5, 35, 10, 6, 2), '#4a4f63', { lw: 4, sh: false }); };
    const draht = () => { line(c, [[-6, 14], [-8, -8]], 3, '#8a93a5'); line(c, [[6, 14], [8, -8]], 3, '#8a93a5'); line(c, [[-8, -8], [-4, -13], [0, -8], [4, -13], [8, -8]], 3, o.an ? '#fff6c8' : '#c98a2a'); };
    if (o.kaputt) { // liegt am Boden: Gewinde mit gezacktem Glasrest, Scherben daneben; Ursprung = Boden
      c.save(); c.translate(-10, -11); c.rotate(-82 * D); f(); draht(); shape(c, poly([[-11, 14], [-22, -4], [-15, -1], [-13, -13], [-6, -4], [0, -12], [6, -3], [14, -14], [15, 0], [22, -7], [11, 14]]), 'rgba(232,246,252,.75)', { lw: 4.5, sh: false }); c.restore();
      for (const [x, y, g, r] of [[-62, -3, 13, .2], [-82, -1, 8, 1], [-46, 4, 9, 2], [34, 2, 11, .6], [52, -2, 7, 2.4], [10, 7, 7, 1.4], [-24, 9, 6, .3], [-100, 5, 5, .8]]) { c.save(); c.translate(x, y); c.scale(1, .55); c.rotate(r); shape(c, poly([[-g, g * .5], [g * .2, -g], [g, g * .7]]), 'rgba(226,243,251,.9)', { lw: 4, sh: false }); c.restore(); } return; }
    f(); if (o.an) { const g = c.createRadialGradient(0, -14, 8, 0, -14, 80); g.addColorStop(0, 'rgba(255,226,140,.75)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -14, 80, 0, 7); c.fill(); }
    shape(c, q => { q.moveTo(-11, 15); q.bezierCurveTo(-12, 3, -28, -3, -28, -18); q.bezierCurveTo(-28, -54, 28, -54, 28, -18); q.bezierCurveTo(28, -3, 12, 3, 11, 15); q.closePath(); }, o.an ? '#ffe9a0' : 'rgba(236,247,252,.82)', { lw: 6, shW: 10 }); draht(); line(c, [[-17, -22], [-14, -32], [-7, -37]], 4.5, '#ffffff');
  });
  // ---------- Bein mit Schuh, das nach vorn reicht: o.punkte = { h: Huefte, k: Knie, f: Knoechel } in Einheiten, o.r = Richtung (-1 links, 1 rechts) ----------
  P.reg('e4b_bein', (c, o) => { const { h, k, f } = o.punkte, r = o.r, b = o.b, sp = o.sp || {}, hose = sp.pants || '#6b5a4b'; tube(c, h, k, f, b, hose); const a = Math.atan2(f[1] - k[1], f[0] - k[0]);
    c.save(); c.translate(...f); c.rotate(a); shape(c, T.rr(-b * .16, -b * .56, b * .3, b * 1.12, 7), shade(hose, -.12), { lw: 7, shW: 8 }); c.restore();
    c.save(); c.translate(...f); c.rotate((o.fuss || 0) * D * r); c.scale(r * b / 60, b / 60);
    shape(c, q => { q.moveTo(-26, -20); q.lineTo(24, -22); q.quadraticCurveTo(40, -4, 68, 2); q.quadraticCurveTo(84, 10, 80, 26); q.lineTo(-32, 26); q.quadraticCurveTo(-34, 0, -26, -20); }, sp.shoes || '#7a4a2b', { shW: 16, lw: 8 }); shape(c, T.rr(-36, 20, 118, 15, 7), sp.sole || '#f2e6cf', { lw: 7, sh: false }); line(c, [[24, -14], [38, 2]], 5, shade(sp.shoes || '#7a4a2b', -.35)); line(c, [[12, -12], [28, 4]], 5, shade(sp.shoes || '#7a4a2b', -.35)); c.restore(); });
}

// ---------- echte Perspektive: Sicht fuer eine Requisite an Weltpunkt P mit Blickwinkel b (Grad) ----------
function weltSicht(k, o, s = 1) {
  const p = F3.stand(k, o, k.wt, 1), K = k.q3.kam, e = p.ppm / 400 * s, b = (typeof o.blick === 'number' ? o.blick : isKf(o.blick) ? k.wkf(o.blick) : -90) * D, ho = o.hoch || 0, cn = Math.cos(-p.nei), sn = Math.sin(-p.nei), f = [Math.cos(b), Math.sin(b)], l = [-Math.sin(b), Math.cos(b)];
  const W = q => [p.P[0] + s * (q[0] * l[0] + q[2] * f[0]), p.P[1] + s * (q[0] * l[1] + q[2] * f[1]), p.P[2] + ho + s * q[1]];
  return { p, W, V: q => { const a = F3.projekt(K, W(q)), dx = a.x - p.x, dy = a.y - p.y; return [(dx * cn - dy * sn) / e, (dx * sn + dy * cn) / p.ys / e]; }, N: q => { const w = W(q); return -Math.hypot(w[0] - K[0], w[1] - K[1], w[2] - K[2]); } };
}
const setze = (k, name, o, vor) => { const { blick, zu, hoch, ...r } = o, S = weltSicht(k, o, typeof o.s === 'number' ? o.s : 1); return k.prop(name, { ...vor, ...r, sicht: S }); };

const PT = {
  // feste Plaetze (Kueche)
  REIN: [-.54, .6], RAUS: [-.84, .6], PETERSEN: [.64, .6], SITZH: .46, TISCHH: .72,
  init(tools) { T = tools; anmelden(); return PT; },
  stuhl(k, o) {
    const q = { blick: 0, ...o }, ki = q.kipp ? (isKf(q.kipp) ? k.wkf(q.kipp) : q.kipp) : 0; if (!ki) return setze(k, 'e4b_stuhl', q, { breit: .3, dick: .2 });
    // umgekippt: Schatten und Tiefe wandern mit dem Schwerpunkt, der Stuhl selbst kippt ueber die Kante, auf der er liegt
    const w = .4 * Math.sin(ki * D), v = { hinten: [0, -w], vorn: [0, w], rechts: [w, 0], links: [-w, 0] }[q.seite || 'hinten'], P = F3.ortWelt(k, q.welt, k.wt), b = (isKf(q.blick) ? k.wkf(q.blick) : q.blick) * D;
    return setze(k, 'e4b_stuhl', { ...q, kipp: ki, versatz: v, welt: [P[0] + v[1] * Math.cos(b) - v[0] * Math.sin(b), P[1] + v[1] * Math.sin(b) + v[0] * Math.cos(b), P[2]] }, { breit: .3 + w * .4, dick: .24 });
  },
  tasse(k, o) { return setze(k, 'e4b_tasse', { blick: PT._zurKamera(k, o.welt, o.zur === undefined ? 14 : o.zur), ...o }, { breit: .05, dick: .05, schlag: .3 }); },
  _zurKamera(k, welt, plus) { const P = F3.ortWelt(k, welt, k.wt), K = k.q3.kam; return Math.atan2(K[1] - P[1], K[0] - P[0]) / D + plus; },
  koffer(k, o) { return setze(k, 'e4b_koffer', { blick: 180, ...o }, o.offen ? { breit: .26, dick: .3 } : { breit: .3, dick: .16 }); },
  birne(k, o) { return k.prop('e4b_birne', { breit: .05, dick: .05, ...o }); },
  // Figur auf dem Stuhl. o.welt = Stuhlmitte, o.blick = wohin sie schaut
  sitzen(k, name, o = {}) {
    const { spiegel, stuhl, kante = 0, stuhlO, blick = 0, welt = 'gast', ...r } = o, sp = { ...k.E.cast[name], ...(o.sp || {}) }, B = { ...k.R.BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }, e = (sp.h || B.h) / k.R.unitsTall(B), b = (isKf(blick) ? k.wkf(blick) : blick), P = F3.ortWelt(k, welt, k.wt), f = [Math.cos(b * D), Math.sin(b * D)], seat = PT.SITZH / e + B.lw * .42;
    const w = [P[0] + f[0] * (kante - .02), P[1] + f[1] * (kante - .02), P[2]], K = k.q3.kam, g = Math.atan2(K[1] - P[1], K[0] - P[0]) / D, rueck = Math.cos((b - g) * D) < -.12, so = { welt, blick: b, ...stuhlO };
    if (stuhl !== false) PT.stuhl(k, rueck ? { ...so, teil: 'rest' } : so);
    if (r.legs === 'amputeesit') { r.seat = seat + 26; w[2] -= 26 * e; } // fremdes Bein (_bein) uebernimmt, das andere steht am Boden
    const a = k.actor(name, { ruhig: true, welt: w, ...(spiegel ? { flip: true, dreh: -(((b - g) % 360 + 540) % 360 - 180) } : r.zu === undefined && r.dreh === undefined ? { blick: b } : {}), legs: 'sit', seat, dangle: seat > B.leg * 1.3 ? 1 : 0, arms: 'lap', ...r });
    if (stuhl !== false && rueck) PT.stuhl(k, { ...so, teil: 'lehne', tiefe: -.2, schatten: 0 });
    return a;
  },
  // Lage beim Schieben: u 0..1 -> Stuhl, Knoechel, Fussneigung. Ruhig: ansetzen, ein Zug, stehen lassen, Fuss zurueck
  _schub(k, o) {
    const t0 = o.t0 === undefined ? .8 : o.t0, d = o.dauer || 1.1, t = k.t, io = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, r = o.seite === 'gast' ? 1 : -1; // r = Richtung, in die geschoben wird
    const u = io((t - t0) / d), ran = io((t - t0 + .55) / .5), weg = o.bleibt ? 0 : io((t - t0 - d - .5) / .7), von = -r * PT.REIN[0], bis = -r * PT.RAUS[0], x = von + (bis - von) * u, kante = x - r * .235; // vordere Stuhlbeinkante
    const kn = kante - r * (.215 + .24 * (1 - ran) + .3 * weg), hx = -r * .64; return { u, x, r, stuhl: [x, .6], kn: [kn, .105 + .03 * Math.sin(ran * Math.PI) + .03 * Math.sin(weg * Math.PI)], h: [hx, .5], fuss: 0 };
  },
  // Bein von der Huefte zum Knoechel (Meter, Ebene y), als Tafel in der Welt
  _bein(k, o, q, y) {
    const wer = o.wer || 'petersen', sp = { ...k.E.cast[wer], ...(o.sp || {}) }, B = { ...k.R.BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }, e = (sp.h || B.h) / k.R.unitsTall(B), L = .54, dx = q.kn[0] - q.h[0], dy = q.kn[1] - q.h[1], a = Math.min(Math.hypot(dx, dy), 2 * L * .995), H = Math.sqrt(L * L - a * a / 4), m = [(q.h[0] + q.kn[0]) / 2, (q.h[1] + q.kn[1]) / 2], n = [-dy / a, dx / a], s = n[1] > 0 ? 1 : -1, kn = [m[0] + s * n[0] * H * .62, m[1] + s * n[1] * H * .62];
    const o2 = { welt: [q.kn[0], y], blick: -90 }, S = weltSicht(k, o2), U = p => S.V([p[0] - q.kn[0], p[1], 0]), li = S.V([.1, 0, 0])[0] < 0 ? -1 : 1;
    k.prop('e4b_bein', { welt: o2.welt, punkte: { h: U(q.h), k: U(kn), f: U(q.kn) }, r: q.r * li, b: B.lw * 1.1 * e * 400, sp, dick: .05, breit: .13, tiefe: o.tiefe || 0, weit: 2.4 });
  },
  // Figur sitzt und schiebt den Stuhl gegenueber raus. seite: 'petersen' (rechts, schiebt nach links) | 'gast' (links, schiebt nach rechts). y = Ebene des Schuhs
  schiebt(k, o = {}) {
    const { t0, dauer, bleibt, seite = 'petersen', wer = seite === 'gast' ? 'du14' : 'petersen', y = .42, ...r } = o, q = PT._schub(k, o), g = seite === 'gast';
    PT.stuhl(k, { welt: q.stuhl, blick: g ? 180 : 0 });
    const a = PT.sitzen(k, wer, { welt: g ? 'gast' : PT.PETERSEN, blick: g ? 0 : 180, legs: 'amputeesit', spiegel: g, emo: 'neutral', kopf: 0, ...r }); q.h = [g ? -.7 : .64, .465]; PT._bein(k, { ...o, wer }, q, y); return a;
  },
  petersenSchiebt(k, o = {}) { return PT.schiebt(k, o); },                    // HALBNAH (Fahrten tisch, tischn)
  fussSchiebt(k, o = {}) { return PT.schiebt(k, { y: .4, ...o }); },          // NAH: Boden, Schuh, Stuhlbein (Fahrten fuss, fussn; seite 'gast': fussr, fussrn)
  schein(k, st = 1) { const p = k.p3('laterne'); k.fx('glow', { x: p.x, y: p.y, r: .55 * p.ppm, rgb: [255, 214, 130], a: .5 * st }); return p; },
};
module.exports = PT;
