// Folge 5, Kapitel 15 "scheibe": Montag frueh am Kuechenfenster. Bewusst ruhig, neun Einstellungen, dieselben Bilder wie in 03, nur ohne Punkt.
const _h = require('./_h'), NEBEL = require('@napi-rs/canvas').createCanvas(480, 520);
const VAN = { rot: '#b96354', rotDach: '#c46c5b', dunkel: '#8c4a47', glas: '#4a5a75', creme: '#e8dfcd', grau: '#5a6277', reifen: '#465266', silber: '#b4bccd', holz: '#d39a62', schnee: '#cfd6ea', schneeU: '#aab3cd', innen: '#343c55' };
module.exports = (S, T) => {
  const H = _h(S, T), { P, col, clamp, rr, shape, line, rnd, smooth, ell, shade } = T;
  const cl = (v, a = 0, b = 1) => clamp(v, a, b), mix = (a, b, u) => a + (b - a) * u;

  // ---------- Papas Lieferwagen, Punkt fuer Punkt nach sets/e5_teile.py (Mitte x, y 7.2, Schnauze nach links), ohne Konturen wie die Kulisse ----------
  const flaeche = (k, c, pts, f) => { c.beginPath(); pts.forEach((p, i) => { const q = k.p3(...p); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }); c.closePath(); c.fillStyle = typeof f === 'string' ? col(f) : f; c.fill(); };
  const tuerOffen = (k, X = 1.6) => { // offene Fahrertuer: dunkler Einstieg, dann das Tuerblatt, vorn angeschlagen
    H.imBild(k, [X - .8, 6.28], c => {
      const F = 6.3, e = [[-1.28, .46], [-.33, .46], [-.33, 1.86], [-.76, 1.88], [-1.28, 1.3]].map(([x, z]) => [X + x, F, z]);
      flaeche(k, c, e, VAN.innen); flaeche(k, c, [[X - .95, F, .5], [X - .42, F, .5], [X - .42, F, .98], [X - .9, F, .92]], '#5d4a52'); flaeche(k, c, [[X - .54, F, .9], [X - .4, F, .9], [X - .37, F, 1.62], [X - .5, F, 1.62]], '#5d4a52');
      const w = 108 * Math.PI / 180, t = (u, z) => [X - 1.3 + Math.cos(w) * u, F - Math.sin(w) * u, z];
      flaeche(k, c, [t(0, .46), t(.95, .46), t(.95, 1.88), t(.52, 1.9), t(0, 1.3)], shade(VAN.rot, -.1)); flaeche(k, c, [t(.12, 1.28), t(.86, 1.28), t(.86, 1.8), t(.56, 1.81)], '#7286a4');
      flaeche(k, c, [t(.02, .92), t(.93, .92), t(.93, 1.04), t(.02, 1.04)], shade(VAN.creme, -.08)); flaeche(k, c, [t(.95, .46), t(.985, .46), t(.985, 1.87), t(.95, 1.88)], VAN.dunkel);
    }, { tiefe: -.2, weit: 6 }); };
  const wagen = (k, X, roll) => H.imBild(k, [1.6, 6.5], c => { // fahrender Wagen, X = Mitte
    const F = 6.32, B = 8.08, s = (x, z, y = F) => [X + x, y, z], q = (x0, z0, x1, z1, f, y = F) => flaeche(k, c, [s(x0, z0, y), s(x1, z0, y), s(x1, z1, y), s(x0, z1, y)], f);
    const oval = (x, z, rx, rz, f, y = F) => flaeche(k, c, Array.from({ length: 28 }, (_, i) => s(x + Math.cos(i / 28 * 6.2832) * rx, z + Math.sin(i / 28 * 6.2832) * rz, y)), f);
    flaeche(k, c, [s(-2.15, .01, 6.1), s(2.2, .01, 6.1), s(2.25, .01, 8.1), s(-2.2, .01, 8.1)], 'rgba(60,72,104,.5)');
    for (const x of [-1.32, 1.32]) oval(x, .36, .36, .36, VAN.reifen, 7.98);
    // Flaechen quer: Schnauze, Haube, Frontscheibe, Dach
    const quer = (x0, z0, x1, z1, f, y0 = F, y1 = B) => flaeche(k, c, [s(x0, z0, y0), s(x1, z1, y0), s(x1, z1, y1), s(x0, z0, y1)], f);
    quer(2.1, .36, 2.1, 1.92, shade(VAN.rot, -.12)); quer(-2.1, .36, -2.1, .95, shade(VAN.rot, -.05)); quer(-2.1, .95, -1.98, 1.1, VAN.rotDach); quer(-1.98, 1.1, -1.32, 1.28, VAN.rotDach); quer(-1.32, 1.28, -.78, 1.96, '#8f9bb8'); quer(-.78, 1.96, -.55, 2.05, VAN.rotDach);
    for (let i = 0; i < 5; i++) for (let j = 5; j >= 0; j--) oval(-1.93 + i * .13, 1.14 + i * .032, .13, .055, i % 2 ? VAN.schnee : shade(VAN.schnee, -.03), 6.5 + j * .26);
    // Seite
    const seite = [[-2.1, .36], [2.1, .36], [2.1, 1.92], [2.0, 2.05], [-.55, 2.05], [-.78, 1.96], [-1.32, 1.28], [-1.98, 1.1], [-2.1, .95]].map(([x, z]) => s(x, z)), o = k.p3(X, F, 2.05), u = k.p3(X, F, .36), g = c.createLinearGradient(0, o.y, 0, u.y); g.addColorStop(0, col(VAN.rotDach)); g.addColorStop(.12, col(VAN.rot)); g.addColorStop(1, col(shade(VAN.rot, -.05)));
    flaeche(k, c, seite, g); q(-2.13, .22, 2.13, .38, VAN.grau);
    q(.75 - 1.275, .92, .75 + 1.275, 1.04, VAN.creme); q(-1.4, .92, -.6, 1.04, VAN.creme);
    flaeche(k, c, [s(-1.14, 1.26), s(-.42, 1.26), s(-.42, 1.84), s(-.72, 1.84)], VAN.glas); // Tuerfenster, dahinter Papas Umriss
    c.save(); c.beginPath(); [[-1.14, 1.26], [-.42, 1.26], [-.42, 1.84], [-.72, 1.84]].forEach((p, i) => { const v = k.p3(...s(...p)); i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y); }); c.clip(); oval(-.62, 1.24, .17, .17, '#38445c'); oval(-.63, 1.52, .1, .14, '#38445c'); c.restore();
    flaeche(k, c, [s(-1.24, 1.3), s(-.82, 1.82), s(-.82, 1.86), s(-1.27, 1.3)], VAN.creme);
    q(-1.329, .74, -1.311, 1.25, VAN.dunkel); q(-.339, .5, -.321, 1.88, VAN.dunkel); q(.991, .5, 1.009, 1.88, VAN.dunkel); q(-.3, 1.885, .9, 1.915, VAN.dunkel); q(-.545, 1.1, -.395, 1.14, VAN.silber, 6.28);
    q(.175, 1.1, 1.525, 1.54, VAN.creme); const a = .35, L = .31; flaeche(k, c, [[-L, -.042], [L, -.042], [L, .042], [-L, .042]].map(([x, z]) => s(.85 + x * Math.cos(a) - z * Math.sin(a), 1.33 + x * Math.sin(a) + z * Math.cos(a))), '#bd6552');
    for (const m of [-1, 1]) { oval(.85 + m * .31, 1.33 + m * .115, .1, .1, '#bd6552'); oval(.85 + m * .35, 1.33 + m * .115, .05, .05, VAN.creme); }
    q(-1.2, 1.18, -1.12, 1.38, VAN.dunkel, 6.2); q(2.05, .65, 2.11, .95, '#c9403a'); q(-2.13, .74, -2.07, .9, '#efe6c4');
    for (const x of [-1.32, 1.32]) { // Radlauf, Reifen, Kappe
      flaeche(k, c, Array.from({ length: 17 }, (_, i) => s(x + Math.cos(i / 16 * Math.PI) * .43, .37 + Math.sin(i / 16 * Math.PI) * .43)), VAN.dunkel); oval(x, .36, .36, .36, VAN.reifen, 6.28); oval(x, .36, .2, .2, VAN.creme, 6.26); for (let i = 0; i < 4; i++) { const w = roll + i * 1.5708; oval(x + Math.cos(w) * .13, .36 + Math.sin(w) * .13, .025, .025, shade(VAN.creme, -.18), 6.255); } oval(x, .36, .06, .06, VAN.silber, 6.25); }
    for (let i = 0; i < 8; i++) oval(-.4 + i * .33, 2.09, .26, .075, i % 2 ? VAN.schnee : VAN.schneeU, 6.6); for (const x of [-.2, 1.7]) q(x - .03, 2.0, x + .03, 2.14, VAN.grau, 6.45); q(-.75, 2.13, 2.25, 2.21, VAN.holz, 6.65); q(-.75, 2.185, 2.25, 2.21, '#e2ab72', 6.65);
  }, { tiefe: 0, weit: 8, gross: 4 });

  // ---------- Reif, der den Arm hinaufkriecht (von der Hand zur Schulter) ----------
  const reifArm = u => (c, i) => { if (u <= 0) return; for (const a of [i.aL, i.aR]) { if (a.eb === 'hinten' || a.eb === 'hinten2') continue; const w = i.B.aw * .5; for (let j = 0; j < 34; j++) { const v = .3 + .7 * j / 33, da = cl((u - v) * 6); if (da <= 0) continue; const [A, B, m] = v < .5 ? [a.h, a.k, v * 2] : [a.k, a.s, v * 2 - 1], x = mix(A[0], B[0], m) + (rnd(j * 3 + 1) - .5) * w * 1.7, y = mix(A[1], B[1], m) + (rnd(j * 5 + 2) - .5) * w * 1.2, r = (6 + rnd(j) * 6) * da;
    for (let n = 0; n < 3; n++) { const h = n * 1.0472 + j; line(c, [[x - Math.cos(h) * r, y - Math.sin(h) * r], [x + Math.cos(h) * r, y + Math.sin(h) * r]], 3.4, '#f4fbff'); } } } };

  // ---------- Schwindender Beschlag: Aussehen wie e5_nebelhand, aber jeder Finger fuer sich steuerbar ----------
  P.reg('e5c_scheibe_nebel', (c, o) => { const s = NEBEL.getContext('2d'), te = o.teller; if (te <= .01) return; s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, 480, 520); s.translate(240, 260); s.scale(4, 4);
    for (const [plus, al, bl] of [[6, .3, 11], [.6, 1, 4.5]]) { s.save(); s.filter = `blur(${bl}px)`; s.globalAlpha = al; s.beginPath(); H.handform(s, { finger: o.finger.map(v => v < .04 ? 0 : v), teller: mix(.35, 1, te), plus: plus * te }); s.fillStyle = '#f4fbff'; s.fill(); s.restore(); }
    s.globalAlpha = .9 * te; for (let i = 0; i < 9; i++) { s.beginPath(); s.arc((rnd(i + 3) - .5) * 40 * mix(.5, 1, te), 38 + rnd(i + 8) * 9, 1 + rnd(i) * 1.1, 0, 7); s.fillStyle = 'rgba(190,225,245,.95)'; s.fill(); }
    for (const [x, l] of [[-11, 13], [7, 20], [15, 9]]) { s.beginPath(); s.moveTo(x, 44); s.lineTo(x + .6, 44 + l); s.lineCap = 'round'; s.lineWidth = 2.2; s.strokeStyle = 'rgba(225,244,255,.8)'; s.stroke(); }
    c.save(); c.globalAlpha *= .75 * cl(te * 1.6); c.drawImage(NEBEL, -60, -65, 120, 130); c.restore(); });

  // ---------- Feste Orte ----------
  const DU = [.8, 1.7, 0], HAND = [.34, 2.47], PA = [.54, 3.5, 0], WG = [.64, 5.95, 0], BLICK_W = [.35, 2.4];
  const HALB = { L: [.18, .93, 'relax'], R: [.06, .0, 'relax', 0, 'front', undefined, .62] };
  P.reg('e5c_scheibe_autoschluessel', c => { const f = '#eef3fa'; c.rotate(-1.5); shape(c, k => { k.arc(0, -26, 25, 0, 6.2832); k.moveTo(9, -34); k.arc(0, -36, 8, 0, 6.2832, true); }, '#3a4358', { lw: 5, shW: 8 }); shape(c, rr(-7, -4, 14, 68, 4), f, { lw: 5, sh: false }); for (const y of [28, 46]) shape(c, rr(6, y, 15, 10, 2), f, { lw: 4, sh: false }); }); // heller Autoschluessel mit dunklem Griff
  // Papas Arm an der Scheibe (Fuss der Tafeln z 0, damit Schnee und Brett davor liegen): Hand auf dem Glas, Aermel ueber den Ellbogen bis zu seiner Schulter. h 0 = Hand liegt auf, 1 = Arm unten
  const armAnScheibe = (k, r, h) => {
    const o = [.34 + .16 * h, 2.47 + .8 * h, 1.56 - .62 * h], hs = .187, w = k.p3(o[0], o[1], o[2] - .0935), l = r.neck, m = r.s, sch = [l[0] - r.B.tw * .47 * m, l[1] + 44 * m], el = [mix(w.x, sch[0], .42), Math.max(w.y, sch[1]) + 150], ho = [w.x, w.y], b = 170 * hs * w.ppm / 400;
    H.imBild(k, [.45, 3.35, 0], c => T.tube(c, sch, el, ho, b, r.sp.sleeve || r.sp.top), { tiefe: 0 });
    const m0 = k.p3(...o), g = hs * m0.ppm / 400; H.imBild(k, [o[0], o[1], 0], c => { c.translate(m0.x, m0.y); c.rotate(.25 * h - .02); c.scale(g, g); P.draw(c, 'e5_handruecken', { wer: 'papa', haut: '#dcb298', seite: 'L', dreh: -1, aermel: r.sp.sleeve || r.sp.top, zahl: false, lang: 40 }, k.t); }, { tiefe: 0 }); };
  const papaWagen = (k, o = {}) => { tuerOffen(k); return H.A(k, 'papajl', WG, undefined, { zu: BLICK_W, arms: H.HALTEN('L', .5), hold: { L: { p: 'e5c_scheibe_autoschluessel', s: 1.3, y: 26 } }, ...o }); };

  // 1 Montag frueh: DU am Fenster, draussen tritt Papa an die Scheibe
  H.S(1, 'kueche.s6', k => {
    H.A(k, 'papajl', [[0, .65, 3.42, 0], [1.2, .54, 3.12, 0, 'out']], undefined, { zu: [.6, 1.8], legs: [[0, 'walk'], [1.1, 'stand']], look: [0, .1], noblink: true });
    H.A(k, 'du13', DU, undefined, { zu: HAND, look: [0, 0] });
  }, { weg: [0, .45, 'lin'], mood: 'traurig' });

  // 2 Hand drauf, Hand weg. Fuenf Finger bleiben. Dahinter geht Papa zum Wagen
  H.S([1, 'Hand'], 'kueche.s5', k => {
    const auf = k.w('drauf'), ab = k.w('weg'), g0 = ab + .6, h = T.kf([[auf - .3, 1], [auf, 0, 'out'], [ab, 0], [ab + .4, 1, 'io']], k.t), arm = k.t > auf - .3 && k.t < ab + .4; tuerOffen(k);
    const s = k.t < g0 ? { zu: [.55, 1.35] } : { blick: [[g0, -96], [g0 + .6, 80]] }, UNTEN = [.24, .95, 'relax'];
    const p = H.A(k, 'papajl', [[g0 + .3, ...PA], [g0 + 2.1, ...WG, 'lin']], undefined, { ...s, noblink: k.t < g0, look: [[0, -.35, .1], [ab + .3, -.35, .1], [ab + .5, 0, 0]], legs: [[0, 'stand'], [g0 + .3, 'walk']], arms: arm ? { L: [.02, .74, 'fist', 0, 'back', 1], R: UNTEN } : [[0, 'down'], [g0 + .3, 'walk']] });
    for (let i = 0; i < 2; i++) H.nebelhand(k, { drauf: auf, hand: false }); if (arm) armAnScheibe(k, p, h);
  }, { weg: .5, scharf: [2.6, 5] });

  // 3 DU, Hand halb oben, 37 grau. Draussen kommt Papa am Wagen an
  H.S(2, 'kueche.s6', k => {
    papaWagen(k, { zu: undefined, blick: [[0, 80], [.2, 80], [.7, -97]], ...(k.t < .55 ? { arms: 'down', hold: undefined } : {}) }); H.nebelhand(k, { hand: false, drauf: -5 });
    H.A(k, 'du13', DU, undefined, { zu: HAND, wert: 37, zahl: 'R', zahlG: 1.25, arms: [[0, 'down'], [.35, HALB]], look: [[0, .1, 0], [k.w('siebenund'), .1, 0], [k.w('siebenund') + .2, .1, .55]], pitch: [[k.w('siebenund'), 0], [k.w('siebenund') + .4, .35]] });
  }, { weg: [.55, .8, 'lin'] });

  // 4 Hand nah: Zahl grau, die Finger senken sich
  H.S([2, 'Heute'], 'kueche.s6', k => {
    const n = k.w('nichts');
    papaWagen(k, { noblink: true }); H.nebelhand(k, { hand: false, drauf: -5 });
    H.handruecken(k, { wer: 'du', wert: 37, x: [[0, 905], [2.2, 925, 'lin']], y: [[0, 660], [.5, 610, 'out'], [2.2, 622, 'lin']], hoch: 700, rot: [[0, -7], [2.2, -3, 'lin']], dreh: T.kf([[0, .55], [.55, 1]], k.t), beug: [.05, .1, .07, .1, .16].map((b, i) => b + T.kf([[0, 0], [n + i * .04, 0], [n + .7 + i * .04, .5]], k.t)) });
  }, { weg: 1, scharf: [.5, 9] });

  // 5 Finger im Anschnitt, einen Zentimeter vor dem Glas. Bleibt. Geht zurueck
  H.S(3, 'kueche.s5', k => {
    const z = k.w('nicht'), p = T.kf([[0, .75], [.2, 1, 'out'], [z + .05, 1], [z + .5, -.35, 'io']], k.t);
    papaWagen(k, { noblink: true }); for (let i = 0; i < 2; i++) H.nebelhand(k, { hand: false, drauf: -5 });
    const q = k.p3(.34, 2.47, 1.5075), zi = Math.sin(k.t * 9) * 1.2, w = -38, s = .92, D = Math.PI / 180, fx = -118 * s, fy = -285 * s; // Kuppe des Zeigefingers in der Hand
    const ox = fx * Math.cos(w * D) - fy * Math.sin(w * D), oy = fx * Math.sin(w * D) + fy * Math.cos(w * D);
    H.handruecken(k, { wer: 'du', wert: 37, x: q.x - 24 - ox + (1 - p) * 420 + zi, y: q.y - 50 - oy + (1 - p) * 400, hoch: 560 * s, rot: w, beug: [.9, 0, 1.25, 1.3, 1.3], spreiz: .6, lang: 1500 });
  }, { weg: .5, scharf: [2.4, 7] });

  // 6 Papa am Auto, Tuer offen, Schluessel in der Hand. Er schaut zum Fenster
  H.S([4, 'steht'], 'kueche.s8', k => {
    const a = .35, w = k.w('wartet');
    papaWagen(k, { look: [[0, 0, -.05], [a, 0, -.05], [a + .2, -.1, .8], [w - .1, -.1, .8], [w + .1, 0, -.05]], pitch: [[a, 0], [a + .3, .4], [w - .1, .4], [w + .3, 0]], noblink: k.t > w });
  }, { weg: .5, cam: [[0, 825, 604, 1.8], [3, 825, 598, 1.86, 'lin']] });

  // 7 Der Beschlag geht: erst der Daumen, dann die vier Finger. Dahinter steht Papa immer noch
  H.S(5, 'kueche.s5', k => {
    const d = k.w('Daumen'), v = k.w('anderen'), e = k.w('vier'), f = [T.kf([[d - .3, 1], [d + .5, 0, 'io']], k.t), ...[1, 0, 2, 3].map(i => T.kf([[v - .2 + i * .17, 1], [v + .5 + i * .17, 0, 'io']], k.t))], te = T.kf([[e + .1, 1], [e + .8, 0, 'io']], k.t);
    papaWagen(k, { noblink: true }); H.wandbild(k, [.34, 2.47, 1.56], [1.34, 2.47, 1.56], [.34, 2.47, 2.56], c => { for (let i = 0; i < 2; i++) P.draw(c, 'e5c_scheibe_nebel', { finger: f, teller: te }, 0); });
    k.sfx('drip', d + .1, .1); k.sfx('drip', e + .2, .1);
  }, { weg: .5, scharf: [2.4, 7] });

  // 8 Raedchen: entschlossen, zu fest. 37 -> -40
  H.S(6, 'kueche.s6o', k => {
    const t0 = k.w('drehst') + .2, r = H.ritsch(k, t0, { von: 37, auf: -40, zurueck: 1, ton: false }), st = T.kf([[0, 0], [t0, 0], [t0 + .12, 1, 'out']], k.t); k.sfx('tick', t0, .8); k.sfx('freeze', t0 + .12, .5); k.sfx('door', 0, .15); wagen(k, 1.6, 0); // Papa ist eingestiegen, die Tuer ist zu
    H.gross(k, 'e5_handruecken', { wer: 'du', wert: r.wert, x: 760, y: 1010, s: 1.15, rot: 16, dreh: -1, zahl: false, lang: 900 });
    H.gross(k, 'e5_thermo', { x: 830, y: 500, s: 1.75, rot: -4, ...r.thermo, wert: H.messwert([[0, 37], [t0, 11], [t0 + .07, -17], [t0 + .13, -40]]) });
    H.gross(k, 'e5_handruecken', { wer: 'du', wert: r.wert, x: 1345, y: 335 + st * 40, s: 1.15, rot: -78, zahl: false, beug: [.2, .1, .75, .85, .9], spreiz: .5, lang: 1200 });
  }, { weg: 1, scharf: [.5, 10] });

  // 9 Minus vierzig. Reif kriecht hoch. Draussen faehrt der Wagen weg
  H.S([6, 'minus'], 'kueche.s6o', k => {
    const x = 1.3 - .7 * k.t - .95 * k.t * k.t, u = T.kf([[0, .1], [1.3, 1, 'lin']], k.t);
    wagen(k, x, (1.6 - x) / -.36);
    H.A(k, 'du13', DU, undefined, { zu: HAND, wert: -40, zahl: 'R', zahlG: 1.05, arms: HALB, look: [[0, .1, .5], [.4, .1, .5], [.6, .15, -.05]], pitch: [[0, .35], [.6, 0]], noblink: true, front: reifArm(u) });
    k.sfx('engine', 0, .15);
  }, { weg: [.8, 1, 'lin'], off: .2 });
};
