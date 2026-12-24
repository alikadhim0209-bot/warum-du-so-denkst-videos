// Kapitel 13 - tausend. Der Juli auf dem Marktplatz. Kulissen: e5_schneehaus t1 t2 (Anfang), e5_markt a1-a6 (Mittag), b1 b2 b4 (Abend).
// Welt markt: DU auf der Kiste (0, -6), Kreidestrich Radius 10 darum. Leute stehen ausserhalb (Radius 10.4), die Liegestuehle bei 11 sind Kulisse.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), R = require('../../engine/rig'), CAST = require('../cast'), { P, shape, line, rr, ell, poly, smooth, col, shade, INK, rnd, kf } = T;
  const D = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const M = [0, -6], AUF = [0, -6.1], KISTE = .4;
  // ---------- Bildausschnitt auf einen Weltpunkt (k.cam wird vor der Kamera gelesen, darum hier selbst gerechnet) ----------
  const KAM = { a2: [[1.75, -9.05, 1.3], [0, -6, 1.05], 33], a3: [[2.4, .5, 1.35], [7.6, 3, 1], 28], a4: [[.75, -4.4, 1.75], [-2.6, -12.6, .9], 30], a5: [[2.75, -14.2, 1.4], [-4.4, -11.4, 1], 28], a6: [[8, -3.7, 1.2], [9.7, -1.5, .95], 34], a1: [[4, -18.65, 6.1], [0, -3, .4], 26], t1: [[-.65, -9.6, 1.5], [-.4, -4.9, 1.05], 29], t2: [[-3.9, -5.9, 1.5], [.6, -4.95, 1.1], 32] };
  const nah = (f, p, z, dx = 0, dy = 0) => { const [o, q, l] = KAM[f], n = v => { const s = Math.hypot(...v); return v.map(x => x / s); }, w = n(q.map((v, i) => v - o[i])), r = n([w[1], -w[0], 0]), u = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]], e = p.map((v, i) => v - o[i]), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], t = d(e, w), F = 1920 * l / 36; return [960 + F * d(e, r) / t + dx, 540 - F * d(e, u) / t + dy, z]; };

  // ---------- Requisiten ----------
  P.reg('tsd_creme', c => { shape(c, rr(-15, -46, 30, 58, 8), '#ffb52e', { lw: 6, shW: 8 }); shape(c, rr(-8, -60, 16, 16, 4), '#ffffff', { lw: 5, sh: false }); shape(c, ell(0, -18, 8), '#e8453c', { lw: 0, sh: false }); });
  P.reg('tsd_waffel', (c, o, t) => { c.save(); c.scale(-1, 1); P.draw(c, 'e5_waffel', {}, t); c.restore(); }); // Halm zeigt zum Mund, wenn die Figur nach rechts schaut
  P.reg('tsd_box', c => { shape(c, rr(-112, -140, 224, 140, 14), '#e8483c', { lw: 8, shW: 24 }); shape(c, rr(-118, -166, 236, 34, 10), '#ffffff', { lw: 8, shW: 10 }); });
  P.reg('tsd_lampe', c => { // Haengelampe, an der Eiszapfen haengen. Ursprung = Decke
    line(c, [[0, -300], [0, 74]], 13); line(c, [[0, -300], [0, 74]], 5, '#6a5a50'); for (const [x, l] of [[-56, 34], [-38, 62], [-18, 40], [2, 78], [22, 46], [42, 66], [58, 30]]) shape(c, poly([[x - 9, 124], [x + 9, 124], [x, 126 + l]]), '#e6f6ff', { lw: 5, shW: 6 });
    shape(c, poly([[-24, 70], [24, 70], [72, 128], [-72, 128]]), '#e8a53a', { lw: 7, shW: 14 }); shape(c, smooth([[-30, 72], [0, 58], [30, 72], [18, 82], [-18, 82]]), '#ffffff', { lw: 5, sh: false }); });
  // Leute hinter einer Scheibe: Fenster = [x, z unten, breit, hoch], Teil der Scheibe zwischen den Vorhaengen
  const scheibe = (k, [x, z, b, h], y, fn, vor = [.5, .92]) => H.wandbild(k, [x, y, z], [x + 1, y, z], [x, y, z + 1], (c, t) => {
    const B = b * 200, Hh = h * 400, m = Hh * .58, xo = v => mix(B * vor[1], B * vor[0], v / Hh), felder = [[0, m - 2], [m + 20, Hh - 6]];
    c.beginPath(); for (const [u, o] of felder) for (const s of [-1, 1]) { c.moveTo(s * 11, -u); c.lineTo(s * xo(u), -u); c.lineTo(s * xo(o), -o); c.lineTo(s * 11, -o); c.closePath(); } c.clip(); c.fillStyle = 'rgba(70,96,140,.62)'; c.fillRect(-B, -Hh, 2 * B, Hh); fn(c, t);
    c.fillStyle = 'rgba(225,242,255,.16)'; c.beginPath(); c.moveTo(-B, -Hh * .2); c.lineTo(-B, -Hh * .5); c.lineTo(B, -Hh); c.lineTo(B, -Hh * .75); c.fill(); });
  const hinterGlas = (c, n, x, fuss, st, t) => { const { gr = 1, ...sx } = st, sp = CAST[n], B = R.BUILDS[sp.build], s = gr * 400 * (sp.h || B.h || 1.68) / R.unitsTall(B); c.save(); c.translate(x, fuss); c.scale(s, s); R.drawChar(c, sp, { v2: 1, ruhig: true, dreh: 0, kopf: 0, legs: 'stand', arms: 'down', emo: 'neutral', ...sx }, t); c.restore(); };
  const decke = (c, x, y, b, f, f2) => { const p = smooth([[x - b * .42, y - 26], [x - b, y + 34], [x - b * 1.16, y + 330], [x + b * 1.16, y + 330], [x + b, y + 34], [x + b * .42, y - 26], [x + 8, y + 40]]); shape(c, p, f, { lw: 8, shW: 24 }); c.save(); c.beginPath(); p(c); c.clip(); for (let i = -3; i < 4; i++) line(c, [[x + i * b * .36, y - 50], [x + i * b * .42, y + 340]], 9, f2); for (let i = 0; i < 6; i++) line(c, [[x - b * 1.3, y + 40 + i * 52], [x + b * 1.3, y + 40 + i * 52]], 9, f2); c.restore(); line(c, [[x + 8, y + 40], [x - 6, y + 200]], 7); };

  // ---------- Leute am Rand ----------
  const polar = (w, r) => [M[0] + Math.cos(w * D) * r, M[1] + Math.sin(w * D) * r];
  const POSE = [{ arms: 'down' }, { arms: 'hips' }, { legs: 'sitfloor', arms: 'lap' }, { arms: 'crossed' }, { legs: 'sitfloor', arms: 'lap' }, { arms: 'eat', hold: { R: { p: 'e5_waffel', s: .9 } } }, { arms: { L: [.2, .92, 'relax'], R: [.3, .3, 'open', 0, 'front'] } }];
  const EMO = ['happy', 'neutral', 'calm', 'smile', 'neutral', 'happy'];
  const gast = (k, i, w, r, o = {}) => { const [x, y] = polar(w, r), q = POSE[(i * 3 + (i >> 2)) % 7], { zu, ...rest } = o; return H.A(k, 's' + (i % 12 + 1), [x, y], undefined, { zu: zu || [M[0] + (rnd(i) - .5) * 9, M[1] + (rnd(i + 9) - .5) * 9], emo: EMO[i % 6], phase: i * .7, ...q, ...rest }); };
  // vor = { Nummer: [Winkel dazu, Radius] } rueckt einzelne Gaeste vor die Stuhlkante
  // Kranz von w0 bis w1 Grad, dichter Rand; aus = freie Winkel [Mitte, Breite], steh = Nummern, die stehen muessen, weil sonst ein Liegestuhl vor dem Gesicht steht
  const kranz = (k, w0, w1, n, o = {}) => { const L = []; for (let i = 0; i < n; i++) { const w = mix(w0, w1, (i + .5 + (rnd(i + 3) - .5) * .6) / n); if ((o.aus || []).some(([m, b]) => Math.abs(((w - m + 540) % 360) - 180) < b)) continue; L.push([i, w, (o.r || 10.45) + (i % 3 === 1 && !o.eng ? 1.35 : 0) + (rnd(i + 5) - .5) * .3]); const e = L[L.length - 1], v = (o.vor || {})[i]; if (v) { e[1] += v[0]; e[2] = v[1]; } }
    const c = k.q3.kam || [0, 0, 0]; L.map(e => { const p = polar(e[1], e[2]); return [...e, Math.hypot(p[0] - c[0], p[1] - c[1])]; }).sort((a, b) => b[3] - a[3]).forEach(([i, w, r]) => gast(k, i + (o.ab || 0), w, r, { ...(r > 11.3 ? { legs: 'stand', arms: 'down', hold: undefined } : {}), ...((o.steh || []).includes(i) ? { legs: 'stand', arms: 'hips' } : {}), ...(o.fuer ? o.fuer(i) : {}) })); };
  // DU bei tausend Grad: wie H.sitzt, aber der weisse Schleier auf dem Gesicht ist schwaecher, damit beide Augen lesbar bleiben. schein = Staerke des Lichts um die Figur
  const KNIE = { L: [.02, .74, 'relax', 0, 'front', undefined, .5], R: [.02, .74, 'relax', 0, 'front', undefined, .5] }, HINTEN = [.84, -6.43];
  const du = (k, o = {}) => { const { schein = .4, ort = AUF, ...r } = { wert: 1000, zahl: 'R', emo: 'deadpan', arms: KNIE, blick: -84, ...o }, g = H.zustand(r.wert, k.t, false);
    if (schein && g.aG > 0) H.licht(k, ort[0], ort[1], .95, 2, schein * g.aG, '255,240,196');
    const e = H.kleid(k, 'du13h', { welt: ort, ruhig: true, legs: 'sit', seat: H.sitz(CAST.du13h.h, 'teen', KISTE), tiefe: -.2, ...r }), oh = e.overHead; e.overHead = c => { c.save(); c.globalAlpha *= .25; oh(c); c.restore(); };
    const f = H.mitLicht(k, Math.max(.6, g.aG * .9), () => k.actor('du13h', e)); f.name = 'du13h'; f.welt = [...ort, 0]; return f; };
  const duHinten = (k, o = {}) => du(k, { ort: HINTEN, schein: 0, zu: [-2.4, -13], blick: undefined, weich: 1.5, arms: 'lap', ...o }); // Schulterblick in a4/b4: die Kiste liegt unter dem Bildrand
  // Jule sitzt mittendrin auf der Kuehlbox, Becker steht am Strich
  const JW = [9.5, -1.72], BW = [9.24, -.87], ZIEL = [1.0, -6.5, .86];
  const TASSE = (y, x = -.1, v = .6) => ({ L: [x, y, 'grip', 0, 'front', undefined, v], R: [x, y, 'grip', 0, 'front', undefined, v] });
  const jule = (k, o = {}) => { k.prop('tsd_box', { welt: [JW[0] + .06, JW[1] + .1], s: 1 }); return H.sitzt(k, 'julew5', JW, undefined, .42, { zu: [7.4, -4.4], arms: TASSE(.47), emo: 'tired', ...o }); };
  // Zehn Meter Grillgabel vom Bildpunkt h (Hand) zum Weltpunkt b, die Dicke folgt der Entfernung
  const gabel = (k, a, b, o = {}) => { const n = 26, pt = []; for (let i = 0; i <= n; i++) { const u = i / n, p = k.p3(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u) - Math.sin(u * Math.PI) * .12); if (p.z > .35) pt.push([p, u]); } if (pt.length < 2) return;
    k.draw(c => { c.lineCap = 'round'; for (const [zu, f] of [[1, INK], [0, '#cfd6e4']]) for (let i = 1; i < pt.length; i++) { const [p, u] = pt[i - 1], [q] = pt[i], griff = u < .05; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.lineWidth = (griff ? .05 : .026) * q.ppm * (o.dick || 1) + (zu ? 5 : 0); c.strokeStyle = col(zu ? f : griff ? '#8a5a3a' : f); c.stroke(); } }); };
  const braten = (k, o = {}) => k.prop('e5_rollbraten', { welt: [ZIEL[0] - .12, ZIEL[1] + .02], hoch: ZIEL[2] - .1, s: .95, art: 'braun', halb: 1, dampf: 1, schatten: .5, ...o });

  // ---------- Papa mit dem Glas ----------
  const S0 = [-4.88, -15.02], G = [-1.8, -8.6], weg = u => [mix(S0[0], G[0], u), mix(S0[1], G[1], u)];
  const GLAS = (pegel, dampf = 1) => ({ R: { p: 'e5_glas', s: 1.7, y: -16, pegel, dampf, under: true } });
  const TRAGEN = H.HALTEN('R', .56);
  const ringe = (k, n) => H.aufBoden(k, c => { for (let i = 0; i < n; i++) { const x = (i % 4 - 1.5) * 150 + (rnd(i + 2) - .5) * 60, y = (Math.floor(i / 4) - 1) * 150 + (rnd(i + 7) - .5) * 60; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fillStyle = 'rgba(58,38,78,.42)'; c.fill(); c.lineWidth = 13; c.strokeStyle = 'rgba(222,244,255,.85)'; c.stroke(); } }, [-1.53, -9.85, .05]);
  const ABENDAMB = [.86, .74, .9];

  // =====================================================================================================================
  // 1 Die Stadt friert
  // =====================================================================================================================
  const FX = -2.3, FENY = -2.82, GROSS = [FX, .95, 1.5, 1.3], DU_H = [-.62, -5.35], JU_H = [.62, -4.95];
  const mamaF = (c, t) => { const z = Math.sin(t * 34) * 2; hinterGlas(c, 'mamaw', -118 + z, 216, { emo: 'worried', look: [.5, -.2], gr: .74 }, t); decke(c, -118 + z, -62, 96, '#6a5bd0', '#c9c2f4'); c.save(); c.translate(116, -318); P.draw(c, 'tsd_lampe', {}); c.restore(); const u = t % 1.5 / 1.1; if (u < 1) { const x = -62 + u * 50, y = -58 - u * 18, q = 14 + u * 26, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(255,255,255,${.7 * Math.sin(u * Math.PI)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, 2 * q, 2 * q); } };
  const haus = (k, o = {}) => { scheibe(k, GROSS, FENY, mamaF); };
  const thermoHand = (w, rad) => ({ R: { p: 'e5_thermo', s: .4, y: -14, wert: w, rad } });
  H.S(1, 'haus.t1', k => { k.sfx('wind', 0, .5); k.sfx('shiver', .7, .35); haus(k);
    const j = H.A(k, 'julew5', JU_H, undefined, { zu: DU_H, arms: 'crossed', look: [0, .5] }); H.atem(k, j); const d = H.A(k, 'du13h', DU_H, undefined, { zu: JU_H, wert: 37, arms: H.HALTEN('R', .3), hold: thermoHand(37), look: [0, .7] }); H.atem(k, d, { takt: 2 });
  }, { weg: [0, .8, 'lin'], mood: 'neugierig' });
  H.S([1, 'In'], 'haus.t1', k => { haus(k); k.sfx('shiver', .3, .5); }, { weg: .5, cam: nah('t1', [FX + .08, FENY, 1.62], 2.5) });
  // 2 Jule fragt. Sie schaut aufs Raedchen
  H.S(2, 'haus.t2', k => { const j = H.A(k, 'julew5', [-.82, -5.5], undefined, { zu: [-2.0, -4.7], arms: 'crossed', emo: 'neutral', look: [[0, 0, .1], [.7, 0, .1], [.95, 0, .8]], pitch: [[.7, 0], [1, .4]] }); H.atem(k, j, { takt: 1.7 });
    const d0 = H.A(k, 'du13h', [-1.96, -4.47], undefined, { zu: [-.82, -5.5], wert: 37, arms: H.HALTEN('R', .2), hold: thermoHand(37), look: [0, .6], weich: 2.5 }); H.atem(k, d0, { takt: 2.1 }); }, { weg: .5, scharf: [5, 5], cam: [960, 520, 1.03] });
  H.S(3, 'haus.t2', k => { const z = k.w('Tausend') + .06, a = Math.max(.05, z - .62); for (let i = 0; i < 8; i++) k.sfx('tick', a + i * .075, .5); k.sfx('bass_drop', z, .5); k.shake(z, .25, 6); k.flash(z, .3, '#fff6df', .8);
    H.handruecken(k, { wer: 'du', wert: [[0, 37], [z, 1000, .3]], zahl: false, dreh: -1, seite: 'L', x: 850, y: 930, hoch: 900, beug: [.35, .8, .8, .8, .8], nackt: 260, aermel: '#1f9d8f' });
    H.gross(k, 'e5_thermo', { x: 990, y: 500, s: 2.15, rot: 4, wert: Math.round(k.kf([[0, 37], [a, 37], [z, 1000, 'in']])), rad: [[a, 0], [z, 900, 'in']], wackel: [[z, 0], [z + .06, 5, 'lin'], [z + .13, -4, 'lin'], [z + .22, 2, 'lin'], [z + .32, 0, 'lin']] });
  }, { weg: .5, scharf: [.5, 14], off: -.42, cam: [[0, 960, 540, 1], [2, 975, 530, 1.06, 'lin']] });

  // =====================================================================================================================
  // 4 Juli
  // =====================================================================================================================
  const RUND = [[-24, 0]], alle = (k, o = {}) => kranz(k, -148, 212, 84, { aus: [[241.5, 4]], steh: [59], ...o });
  H.S(4, 'markt.a1', k => { k.sfx('laugh', .2, .2); k.sfx('chirp', .5, .4); alle(k); du(k); }, { weg: [0, .5, 'lin'], mood: 'gross', trans: ['white', .45] });
  H.S([4, 'und'], 'markt.a2', k => { kranz(k, 60, 122, 15); du(k, { noblink: true, look: [[0, 0, 0], [.75, 0, 0], [.95, .5, 0]] }); }, { weg: [0, .6, 'lin'], scharf: [4.5, 5] });
  H.S([4, 'Um'], 'markt.a4', k => { k.sfx('laugh', .3, .2); kranz(k, 212, 276, 18, {}); duHinten(k); }, { weg: .5, scharf: [14, 3] });
  H.S([4, 'Liegestühle'], 'markt.a5', k => { k.sfx('laugh', .1, .2); k.sfx('squeak', k.w('Sonnencreme'), .15); kranz(k, 150, 252, 24, { ab: 4, aus: [[232.5, 8]] });
    const u = Math.sin(k.t * 7) * .08; H.A(k, 's6', [-6.24, -14.06], 62, { emo: 'calm', look: [0, 0], arms: 'hips' }); H.A(k, 's3', [-6.53, -14.68], undefined, { zu: [-6.24, -14.06], emo: 'happy', look: [.1, .3], arms: { L: [.3, .3 + u, 'open', 0, 'front', undefined, .95], R: [.2, -.12, 'grip', 0, 'front', undefined, .8] }, hold: { R: { p: 'tsd_creme', s: 1.7, y: -14 } } }); }, { weg: [.3, .9, 'lin'], cam: [700, 560, 1.35] });
  H.S([4, 'vierhundert'], 'markt.a1', k => { k.sfx('laugh', .3, .25); alle(k); du(k); }, { weg: [.5, 1, 'lin'], cam: nah('a1', [-3.6, 2.6, 2.0], 2.7, 0, -70) });
  // 5, 6 Der Eisverkaeufer
  const ANGEBOT = u => ({ L: [.2, .8, 'relax', 0, 'front'], R: [.52, mix(.55, -.2, u), 'grip', 0, 'front', undefined, .55] }), WAFFEL = halm => ({ R: { p: 'e5_waffel', s: 1.35, y: -34, halm } });
  const wagen = (k, o = {}) => { kranz(k, -14, 44, 13, { ab: 5, aus: [[21, 5], [41, 7]] }); H.A(k, 'verkaeufer', 'eiswagen', undefined, { zu: [5.0, .6], emo: 'joy', arms: ANGEBOT(1), hold: WAFFEL(0), ...o.v }); };
  const trinkt = (k, n, p, zu, o = {}) => H.A(k, n, p, undefined, { zu, emo: 'happy', arms: { L: [.18, .93, 'relax'], R: [-.2, -.02, 'grip', 0, 'front', undefined, .55] }, hold: { R: { p: 'e5_waffel', s: 1 } }, ...o });
  const TRINKT = (x, y, v, p, s) => ({ arms: { L: [.18, .93, 'relax'], R: [x, y, 'grip', 0, 'front', undefined, v] }, hold: { R: { p, s, y: -34 * s / 1.35 } } }); // Halm bis an den Mund
  const schlange = k => { trinkt(k, 's8', [4.75, 3.35], [5.9, 2.2], TRINKT(-.5, .28, .58, 'tsd_waffel', 1.35)); trinkt(k, 's7', [8.95, 1.3], [5.0, 1.0], TRINKT(.03, .38, .72, 'tsd_waffel', 1.25)); trinkt(k, 's2', [7.75, .4], [5.0, 1.2], TRINKT(-.17, .31, .72, 'tsd_waffel', 1.25)); };
  H.S(5, 'markt.a3', k => { k.sfx('kasse', k.w('verkauft'), .5); k.sfx('sip', .9, .4); wagen(k); schlange(k); }, { weg: [0, .8, 'lin'] });
  H.S(6, 'markt.a3', k => { const a = .2, b = k.w('Strohhalm') + .05; k.sfx('pop', b, .4); k.sfx('sip', 1.95, .5); wagen(k, { v: { arms: ANGEBOT(k.p01(a, a + .3, 'out')), hold: WAFFEL(k.t > b ? 1 : 0), noblink: k.t > 1.9 } }); }, { weg: .5, cam: nah('a3', [7.6, 3.0, 1.5], 2.1), scharf: [9, 3] });
  // 7, 8 Mittendrin Jule
  const TEE = { hold: { R: { p: 'e5_tasse', s: .95, x: -30, y: 14, dampf: 1 } } }, baden = k => { gast(k, 7, 33, 11.75, { legs: 'stand', arms: 'hips' }); gast(k, 2, 20.5, 11.75, { legs: 'stand', arms: 'crossed' }); gast(k, 4, 31, 10.5, { legs: 'sitfloor', arms: 'lap', hold: undefined }); };
  H.S(7, 'markt.a6', k => { k.sfx('laugh', .2, .15); baden(k); jule(k, TEE); }, { weg: .5 });
  H.S([7, 'mit', 2], 'markt.a6', k => { const s = k.l(8) - .75; k.sfx('sip', s, .45); baden(k); const T1 = TASSE(.47), T2 = TASSE(-.2, -.1, .55); jule(k, { ...TEE, arms: [[0, T1], [s - .3, T2], [s + .35, T1]], noblink: k.t > k.l(8) }); }, { weg: .5, cam: nah('a6', [JW[0], JW[1], 1.05], 1.42), scharf: [3, 5] });
  // 9, 10 Frau Becker grillt
  const becker = (k, o = {}) => H.A(k, 'becker', BW, undefined, { zu: M, emo: 'neutral', arms: { L: [.12, .42, 'grip', 0, 'front', undefined, .75], R: [.12, .55, 'grip', 0, 'front', undefined, .5] }, ...o });
  const HAND = [BW[0] - .5, BW[1] - .29, .98];
  H.S(9, 'markt.a1', k => { alle(k, { aus: [[241.5, 4], [31, 4]] }); becker(k); du(k); gabel(k, [BW[0] - .2, BW[1] - .12, .9], ZIEL, { dick: 1.7 }); braten(k); }, { weg: [.2, .5, 'lin'], cam: nah('a1', [4.6, -3.6, .6], 1.5) });
  H.S([9, 'Rollbraten'], 'markt.a2', k => { k.sfx('hiss', .1, .25); kranz(k, 60, 122, 15); du(k, { look: [[0, 0, 0], [.35, 0, 0], [.55, .7, .4]], noblink: true }); gabel(k, HAND, ZIEL); braten(k); }, { weg: .5, scharf: [4.5, 5], cam: [1010, 580, 1.13] });
  H.S(10, 'markt.a6', k => { gast(k, 2, 20.5, 11.75, { legs: 'stand', arms: 'crossed' }); let L, R; becker(k, { tilt: 4, front: (c, i) => { L = i.aL.h; R = i.aR.h; } }); // Stiel in Figurenmass: vor der Jacke, unter beiden Faeusten
    const stiel = c => { const [a, b] = L[0] < R[0] ? [L, R] : [R, L], m = (b[1] - a[1]) / (b[0] - a[0]), y = x => a[1] + 10 + m * (x - a[0]), x0 = a[0] - 900, x1 = b[0] + 62; shape(c, poly([[x1, y(x1) - 13], [x0, y(x0) - 20], [x0, y(x0) + 20], [x1, y(x1) + 13]]), '#8a5a3a', { lw: 8, shW: 12 }); };
    becker(k, { tilt: 4, schatten: 0, mid: stiel }); }, { weg: .5, cam: nah('a6', [BW[0], BW[1], 1.2], 1.2, 60), scharf: [3.6, 5] });
  H.S([10, 'Der'], 'markt.a2', k => { const a = .35; k.sfx('creak', a, .6); k.sfx('creak', a + .5, .35); kranz(k, 60, 122, 15); du(k, { blick: [[0, -84], [a, -84], [a + .85, -148, 'io']], look: [0, 0], noblink: true }); gabel(k, HAND, ZIEL); braten(k); }, { weg: [.4, 1, 'lin'], scharf: [4.5, 5] });
  // 11 Alle sind da. Keiner ist nah
  H.S(11, 'markt.a5', k => { k.sfx('laugh', 0, .3); kranz(k, 150, 252, 26, { ab: 8, steh: [2, 15], vor: { 2: [0, 10.12], 3: [0, 10.15], 15: [1.3, 10.12] } }); }, { weg: [.5, 0, 'lin'], cam: [1240, 520, 1.4] });
  H.S([11, 'wegen'], 'markt.a2', k => { k.sfx('laugh', 0, .15); kranz(k, 60, 122, 15); du(k, { emo: [[0, 'deadpan'], [.45, 'smile']], look: [[0, -.5, 0], [.5, .3, 0]] }); }, { weg: .5, scharf: [4.5, 6], cam: nah('a2', [0, -6.1, 1.12], 1.36) });
  H.S([11, 'Der'], 'markt.a1', k => { k.sfx('wind', .1, .12); alle(k); du(k, { noblink: true }); }, { weg: 1 });
  H.S([11, 'hinter'], 'markt.a5', k => { kranz(k, 150, 236, 22, { ab: 4 }); H.A(k, 's7', polar(241, 10.45), undefined, { zu: M, emo: 'happy', arms: { L: [.6, -.72 + Math.sin(k.t * 9) * .06, 'open', 0, 'front'], R: [.2, .92, 'relax'] } }); }, { weg: [.6, 1, 'lin'], cam: [600, 560, 1.3] });
  // 12-14 Einer geht doch
  H.S(12, 'markt.a4', k => { const z = k.w('Strich'); k.sfx('thud', z, .1); kranz(k, 218, 276, 14, { aus: [[244.5, 5]] }); const a = weg(-.03), b = weg(.13), t1 = z + .3;
    H.A(k, 'papaski', [[0, ...a], [.35, ...a], [t1, ...b, 'lin']], undefined, { zu: M, legs: [[0, 'stand'], [.35, 'walk'], [t1, 'stand']], arms: TRAGEN, hold: GLAS(1, 0), look: [0, .5] }); duHinten(k, { arms: [[0, { R: [.2, .8, 'relax'], L: [.6, -.7, 'open', 0, 'front'] }], [.9, 'lap']] }); }, { weg: .5, cam: nah('a4', [-4.6, -14.6, .7], 1.55, -60, 40), scharf: [14, 3] });
  const PG = [[0, 1], [.2, .92], [1.8, .6, 'lin']];
  H.S([12, 'Papa'], 'markt.a5', k => { k.sfx('bubbles', .3, .4); k.sfx('thud', .5, .08); k.sfx('thud', 1.1, .08); kranz(k, 150, 236, 22, { ab: 4 }); H.A(k, 'papaski', [[0, ...weg(.2)], [k.d, ...weg(.68), 'lin']], Math.atan2(6.42, 3.08) / D, { legs: 'walk', arms: TRAGEN, hold: GLAS(PG), look: [0, .8] }); }, { weg: [.2, .9, 'lin'], cam: nah('a5', [-3.5, -12.2, .95], 1.5) });
  H.S([12, 'Drei'], 'markt.a4', k => { const l = k.w('leer'), e = k.l(13); k.sfx('bubbles', .1, .5); k.sfx('hiss', l - .05, .5); kranz(k, 218, 276, 14, { aus: [[243, 6]] });
    const f = H.A(k, 'papaski', [[0, ...weg(.72)], [.9, ...weg(1), 'lin']], undefined, { zu: M, legs: [[0, 'walk'], [.9, 'stand']], arms: TRAGEN, hold: GLAS([[0, .62], [l - .1, .5, 'lin'], [l, 0, 'lin']], 0), emo: 'neutral', look: [[0, 0, .5], [l + .1, .1, .9], [e - .1, .1, .9], [e + .05, 0, 0]], noblink: true }); if (k.t > l) H.zisch(k, l, { x: f.handR[0], y: f.handR[1] - 20, ppm: f.ppm }, { gross: .8, ton: false }); duHinten(k); }, { weg: .5, cam: nah('a4', [G[0], G[1], 1.12], 1.6, 0, 30), scharf: [6, 4] });
  H.S(14, 'markt.a5', k => { const n = Math.min(11, 1 + Math.floor(k.t / .095)); for (let i = 0; i < 11; i++) k.sfx('tick', i * .095, .3); k.sfx('slide_up', .1, .2); kranz(k, 150, 236, 22, { ab: 4 }); ringe(k, n); const L = [.95, .36, .7, .5, .98, .3, .62, .4, .9, .33, .8, 1], i = Math.min(11, Math.floor(k.t / .095)), hin = i % 2 === 0; H.A(k, 'papaski', weg(L[i]), hin ? 64 : -116, { legs: i === 11 ? 'stand' : 'walk', freq: 2.4, arms: TRAGEN, hold: GLAS(hin ? .3 : 0, hin ? 1 : 0), look: [0, .4] }); }, { weg: .5, cam: [1230, 590, 1.28] });
  H.S([14, 'Er'], 'markt.a4', k => { kranz(k, 218, 276, 14, { aus: [[243, 6]] }); ringe(k, 11); H.A(k, 'papaski', G, undefined, { zu: M, arms: TRAGEN, hold: GLAS(0, 0), look: [0, 0], noblink: true, emo: 'neutral' }); duHinten(k); }, { weg: .5, cam: nah('a4', [G[0], G[1], 1.45], 2.3), scharf: [6, 5] });

  // =====================================================================================================================
  // 15-17 Abend
  // =====================================================================================================================
  const heim = (k, L) => L.forEach(([n, a, b, o]) => H.gang(k, n, a, b, 0, k.d + .5, { emo: 'calm', ...o }));
  const STUHL = polar(241.5, 10.7), lesen = (k, o = {}) => { const [x, y] = STUHL; k.prop('e5_leselampe', { welt: [x - .62, y + .1], s: .72, breit: .15 }); k.prop('e5_klappstuhl', { welt: [x, y], s: .95 }); H.licht(k, x - .7, y + .1, 1.0, .9, .5); };
  H.S(15, 'markt.b1', k => { k.sfx('snow', .2, .4); k.sfx('snow', 1.1, .3); lesen(k); heim(k, [['em1', [6.2, 1.9], [4.4, 3.2]], ['es2', [-7.0, 1.4], [-5.2, 2.9]], ['em3', [2.6, 4.2], [.9, 4.6]], ['em2', [-3.4, 3.7], [-1.6, 4.3]], ['es1', [9.6, -2.4], [8.8, -.4]], ['es3', [-9.8, -4.0], [-9.4, -1.9]], ['m5', [5.0, 3.0], [3.2, 3.9]], ['m2', [-8.0, .4], [-6.4, 2.0]], ['m9', [9.9, -7.5], [10.0, -5.6]]]); ringe(k, 11); du(k, { hell: .9 }); }, { weg: [0, .7, 'lin'], amb: ABENDAMB, mood: 'ruhig' });
  H.S([15, 'und'], 'markt.b2', k => { k.sfx('snow', .2, .35); heim(k, [['em1', [2.6, 4.3], [1.4, 4.3]], ['es2', [-3.6, 4.2], [-2.5, 4.4]], ['em2', [1.9, 3.4], [.9, 3.8]]]); H.A(k, 'mamaw', [-.75, 3.6], undefined, { zu: M, arms: 'down', emo: 'smile' }); k.prop('e5_schlitten', { welt: [-1.45, 3.5], s: .9 }); du(k, { blick: -60, look: [[0, 0, 0], [.4, -.6, 0]] }); }, { weg: [0, .4, 'lin'], amb: ABENDAMB, scharf: [14, 3] });
  const papaLiest = k => { lesen(k); return H.mitLicht(k, .8, () => H.sitzt(k, 'papaski', STUHL, 118, .46, { arms: H.BEIDE(.34, .7), hold: { L: { p: 'e5_anleitung', s: 1.25, offen: 1, x: 6, y: -8, under: false, blatt: [[.9, 0], [1.4, 1]] } }, look: [0, .6], pitch: .3 })); };
  H.S([15, 'Papa'], 'markt.b4', k => { k.sfx('paper', .9, .4); papaLiest(k); ringe(k, 11); duHinten(k); }, { weg: .5, amb: ABENDAMB, cam: nah('a4', [STUHL[0], STUHL[1], .9], 2.3), scharf: [15, 3] });
  const RUF = { L: [.3, -.08, 'palm', 0, 'front', undefined, .45], R: [.3, -.08, 'palm', 0, 'front', undefined, .45] };
  H.S(16, 'markt.b4', k => { lesen(k); const [x, y] = STUHL; H.mitLicht(k, .7, () => H.A(k, 'papaski', [x + .5, y + .55], undefined, { zu: M, arms: RUF, emo: 'neutral' })); ringe(k, 11); duHinten(k); }, { weg: .5, amb: ABENDAMB, cam: [930, 590, 1.25] });
  H.S([16, 'Vor'], 'markt.b2', k => { du(k, { blick: -70, emo: [[0, 'neutral'], [.7, 'smile']], look: [[0, .5, 0], [.8, .3, 0]] }); }, { weg: .5, amb: ABENDAMB, cam: nah('a2', [0, -6.1, 1.12], 1.36), scharf: [4.5, 6] });
  H.S(17, 'markt.b2', k => { const r = H.ritsch(k, k.w('Ritsch'), { von: 1000 }), a = k.w('Ritsch') + .3; k.sfx('wind', a, .2); k.draw(c => { const u = k.p01(a - .15, a + .2); if (u <= 0) return; c.globalCompositeOperation = 'multiply'; c.globalAlpha = u; c.fillStyle = '#7f78bd'; c.fillRect(0, 0, 1920, 1080); }); du(k, { wert: r.wert, noblink: true, look: [[0, 0, 0], [a + .3, 0, 0], [a + .5, 0, -.6]], }); if (k.t > a) H.schnee({ screen: fn => k.screen((c, t) => { c.globalAlpha = cl((k.t - a) / .3); fn(c, t); }) }, { n: 120, staerke: 2.4 }); }, { weg: .5, amb: ABENDAMB });
};
