// Kapitel 17 - umkleide (Samstag 14:12 bis 14:26). Die Ente ist ein Bewegungsmelder.
// Zwillinge d_/h_ (gleiche Kamera): DU und Ente kommen immer aus raum(), also stehen sie im Dunkeln und im Hellen auf den Zentimeter gleich.
// DU hat hier keinen Schatten (um 15:12 ist Wolke), an den Kacheln liegt nur der der Ente. Uhr: 48, ab Z10 34.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 17), C = require('./_teil_c')(H), { Z, A, PL, F } = H, { P, shape, line, ell, smooth, INK } = T;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); }, D = Math.PI / 180;
  const RAND = { licht: [.015, .018, '#c3d6ff', .8] }, RANDE = { licht: [.006, .008, '#c3d6ff', .8] };                    // schmaler heller Rand im Dunkeln
  const DU0 = [-.1, 1.05, 0], ENTE0 = [1.4, 1.1, .45], EB = -75, SITZ = H.sitzhoehe('du', .45);
  const KNIE = { L: F(-.02, .74, .5, 'relax'), R: F(-.02, .74, .5, 'relax') }, STEIF = { L: [.14, .9, 'fist', 0, 'front', undefined, .12], R: [.14, .9, 'fist', 0, 'front', undefined, .12] };

  const NAHENTE = [1115, 575, 1.2];                                      // d_ente und h_ente, immer gleich

  // ---------- Requisiten ----------
  // Sitzende Ente, deren Schwanz wackelt (die Grundfigur wackelt nur als Ganzes): Schwanz groesser darueber, dann der Rumpf noch einmal davor. wag -1..1; augenzu, weil `zu` in k.prop schon die Blickrichtung ist
  P.reg('e9c_wackelente', (c, o, t) => { const w = o.dreh * D, q = Math.abs(Math.sin(w)), m = Math.sin(w) < 0 ? -1 : 1, rx = 37 + 16 * q, by = -34; o = { ...o, zu: o.augenzu }; if (!o.wag) return P.draw(c, 'e9_ente', o, t);
    c.save(); c.beginPath(); c.rect(-300, -300, 600, 600); { const a = -m * rx * .5, b = -m * 130; c.rect(Math.min(a, b), by - 44, Math.abs(b - a), 56); } c.clip('evenodd'); P.draw(c, 'e9_ente', o, t); c.restore();   // ohne den festen Schwanz
    c.save(); c.translate(-m * rx * .7, by - 10); c.rotate(o.wag * .42); shape(c, smooth([[m * 16, 14], [-m * 12, 9], [-m * 31, -8], [-m * 41, -31], [-m * 25, -30], [-m * 4, -19], [m * 14, -14]]), '#fffaf0', { lw: 7, shW: 8 }); line(c, [[-m * 14, -8], [-m * 28, -21]], 4, '#d9cdbd'); c.restore();
    c.save(); c.beginPath(); smooth([[-rx * .7 - 3, by - 29], [0, by - 38], [rx * .7 + 3, by - 29], [rx + 4, by], [rx * .72 + 3, by + 33], [0, by + 39], [-rx * .72 - 3, by + 33], [-rx - 4, by]])(c); c.clip(); P.draw(c, 'e9_ente', o, t); c.restore(); });

  // ---------- Wiederkehrendes ----------
  const uhr = (k, v = 48) => H.uhr(k, v);
  const ente = (k, hell, o = {}) => { const { welt = ENTE0, blick = EB, wirft, ...q } = o, sitzt = welt === ENTE0, w = { mode: sitzt ? 'sitzt' : undefined, ...q };
    // Lampe tief und von rechts, damit der Umriss frei zwischen DU und Ente auf den Kacheln liegt und nicht hinter ihr verschwindet
    if (hell && (sitzt || wirft)) k.prop('e9_ente', { welt, blick, mode: sitzt ? 'sitzt' : 'steht', dreh: undefined, dick: .02, umriss: { rgb: [58, 22, 34], kraft: .5, kante: 2.6, lampe: [1.87, .0, .62], karte: false, nur: true } });
    return w.wag !== undefined ? k.prop('e9c_wackelente', { welt, blick, breit: .13, dick: .1, ...w, ...(hell ? {} : RANDE) }) : H.ente(k, welt, blick, { ...(w.mode ? w : { ...q }), ...(hell ? {} : RANDE) }); };
  const du = (k, hell, o = {}) => H.du(k, o.welt || DU0, o.blick === undefined ? -90 : o.blick, { seat: SITZ, legs: 'sit', arms: KNIE, talk: false, noblink: true, ...(o.legs === 'walk' || o.legs === 'stand' ? {} : { tiefe: -.3 }), ...o, welt: undefined, blick: undefined, ...(hell ? {} : RAND) });
  const raum = (k, hell, d = {}, e = {}) => { const a = ente(k, hell, e), b = du(k, hell, d); uhr(k); return { ente: a, du: b }; };
  // Melder: rotes Laempchen blitzt, drei Boegen laufen von ihm zu dem, was sich bewegt
  const melder = (k, t0, ziel, o = {}) => k.draw(c => { const u = (k.t - t0) / (o.dauer || .55); if (u < 0 || u > 1.3) return; const a = k.p3(.95, 1.5, 2.2), b = k.p3(...ziel), w = Math.atan2(b.y - a.y, b.x - a.x), L = Math.hypot(b.x - a.x, b.y - a.y); c.save();
    const g = c.createRadialGradient(a.x, a.y, 2, a.x, a.y, .32 * a.ppm); g.addColorStop(0, 'rgba(255,70,50,.9)'); g.addColorStop(1, 'rgba(255,70,50,0)'); c.fillStyle = g; c.globalAlpha *= cl(1.3 - u); c.beginPath(); c.arc(a.x, a.y, .32 * a.ppm, 0, 7); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const v = u * 1.15 - i * .16; if (v < 0 || v > 1) continue; const von = o.von || .1, r = L * (von + (.88 - von) * v), h = Math.min(.5, .16 * a.ppm / Math.max(r, 1) + .1); c.globalAlpha = Math.sin(Math.PI * cl(v * .9 + .1)) * .95; for (const [d, f] of [[15, '#5a1420'], [9, '#ff5a44']]) { c.beginPath(); c.arc(a.x, a.y, r, w - h, w + h); c.lineWidth = d * (a.ppm / 420); c.strokeStyle = f; c.stroke(); } } c.restore(); });
  // Zwei kleine Bewegungsstriche neben einem Bildpunkt
  const striche = (k, x, y, g, seite, t0, t1) => k.draw(c => { if (k.t < t0 || k.t > t1) return; const s = Math.floor(k.t * 8) % 2; for (let i = 0; i < 3; i++) { const a = (-38 + i * 34 + s * 8) * D, r = g * (1 + .1 * s); line(c, [[x + seite * Math.cos(a) * r, y + Math.sin(a) * r], [x + seite * Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5]], g * .09, '#fff6e6'); } });
  const feder = (k, u, o = {}) => k.prop('e9_feder', { welt: [1.1 - .1 * u + Math.sin(u * 5) * .09, .95, 0], hoch: 1.32 - .5 * u, rot: -20 + Math.sin(u * 5 + 1) * 28, s: 1.15, schatten: 0, ...o });
  // Kirchturm: Zeiger auf die Seite, die wir sehen, und auf die schmale daneben
  const turm = (k, h, m, b1, s, b2) => { H.zeiger(k, [14.6989, 28.6989, 10.7269], h, m, 1.28, { breit2: b1, tiefe: -.4 }); H.zeiger(k, s > 0 ? [17.301, 28.6989, 10.7269] : [14.6989, 31.301, 10.7269], h, m, 1.28, { breit2: b2, tiefe: -.4 }); };

  // Sonnenfinger durch die Schluesselloecher, nur in der Tueroeffnung zu sehen; HELL = Lichtpunkt, in den sich die Ente setzt. Vor den Figuren aufrufen
  const HELL = [.36, .72, .03], FINGER = [[[-1.1, .06, 1.0], [.5, 1.5, .05]], [[-.46, .06, 1.0], [.9, 1.75, .5]], [[-1.55, .82, 1.05], [.9, 1.6, .3]], [[1.1, .06, 1.0], [-.1, 1.75, .6]], [[1.55, .82, 1.0], [-.3, 1.3, .05]], [[1.55, 1.3, 1.05], [-.2, .9, .05]], [[.3, 1.82, 1.6], HELL]];
  const finger = k => k.draw((c, t) => { const p = (x, y, z) => k.p3(x, y, z), T4 = [p(-.31, 0, 0), p(.31, 0, 0), p(.31, 0, 2.03), p(-.31, 0, 2.03)]; c.save(); c.beginPath(); T4.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.clip(); c.globalCompositeOperation = 'screen';
    FINGER.forEach(([a, b], i) => { const A0 = p(...a), B0 = p(...b), w = Math.atan2(B0.y - A0.y, B0.x - A0.x) + Math.PI / 2, x = Math.cos(w), y = Math.sin(w), r0 = .012 * A0.ppm, r1 = .05 * B0.ppm, g = c.createLinearGradient(A0.x, A0.y, B0.x, B0.y); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,236,160,.3)'); c.globalAlpha = .8 + .2 * Math.sin(t * 1.3 + i); c.fillStyle = g; c.beginPath(); c.moveTo(A0.x + x * r0, A0.y + y * r0); c.lineTo(B0.x + x * r1, B0.y + y * r1); c.lineTo(B0.x - x * r1, B0.y - y * r1); c.lineTo(A0.x - x * r0, A0.y - y * r0); c.fill();
      for (let j = 0; j < 4; j++) { const u = (T.rnd(i * 9 + j) + t * .05) % 1; c.globalAlpha = .9; c.beginPath(); c.arc(A0.x + (B0.x - A0.x) * u + Math.sin(t + j) * 4, A0.y + (B0.y - A0.y) * u, 2.4, 0, 7); c.fillStyle = '#fff6cf'; c.fill(); } });
    const h = p(...HELL); c.globalAlpha = 1; const g = c.createRadialGradient(0, 0, 2, 0, 0, .2 * h.ppm); g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(.6, 'rgba(255,236,150,.8)'); g.addColorStop(1, 'rgba(255,236,150,0)'); c.translate(h.x, h.y); c.scale(1, .42); c.fillStyle = g; c.beginPath(); c.arc(0, 0, .2 * h.ppm, 0, 7); c.fill(); c.restore(); });

  // 1 DU rennt hinterm Zaun auf die Umkleide zu und ist beim Schnitt noch im Lauf; die Ente huepft hinterher, bei jedem Satz sieht man sie ueber den Latten. Kirchturm 14:12, dann uebernimmt die grosse Uhr
  Z(1, 'FW.kabine', k => { const d = k.d, e = d + .12, v = .3, W = 2.9 / 4.35; C.zaunballons(k);
    turm(k, 14, 12, .97, -1, .2); H.uhr(k, 48, { ein: 1, t0: d * .42 }); k.sfx('tick', .3, .15); k.sfx('tick', .8, .12);
    H.du(k, [[0, -13.3, 9.05, 'lin'], [e * W, -16.2, 9.05, 'lin'], [e, -15.7, 10.3, 'lin']], [[0, 178], [e * W - .2, 178], [e * W + .2, 80]], { legs: 'run', arms: 'run', emo: 'determined', look: [0, 0], pitch: 0, talk: false });
    const t = k.wt, P0 = .46, hin = t < P0 * Math.floor((v + e * W * .9) / P0), s = hin ? Math.abs(Math.sin(Math.PI * t / P0)) : 0; H.ente(k, [[0, -12.75, 9.0, 'lin'], [v + e * W, -16.2, 9.0, 'lin'], [v + e, -15.75, 10.2, 'lin']], [[0, 178], [v + e * W - .1, 178], [v + e * W + .2, 80]], { hoch: .95 * s, ...(s > .25 ? { mode: 'fluegel' } : {}) }); }, { weg: [[0, 0], [.7, 0, 'lin'], [2.8, .6, 'lin']], mood: 'schleich' });
  // 2 Dunkel. DU schluepft herein, setzt sich. Die Ente huepft daneben
  Z([1, 'freiwillig'], 'UM.d_tot', k => { const g = Math.min(1.35, k.d * .5), e = g + .15; k.sfx('door', .02, .35); k.sfx('door', .7, .2);
    k.draw(c => { const u = cl(1 - (k.t - .25) / .5); if (u <= 0) return; const p = [k.p3(-2.55, -.2, .01), k.p3(-.2, .5, .01), k.p3(-.2, 1.0, .01), k.p3(-2.55, .1, .01)]; c.save(); c.globalAlpha *= .5 * u; c.filter = 'blur(14px)'; c.fillStyle = '#ffe2a6'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.fill(); c.filter = 'none'; c.restore(); });
    ente(k, 0, { welt: [[0, -2.2, .05, 0, 'lin'], [.25, -2.0, .15, 0, 'lin'], [e, 1.15, .62, 0, 'lin'], [e + .16, 1.3, .85, .66, 'out'], [e + .34, ...ENTE0, 'in']], blick: [[0, 12], [e, 12], [e + .35, EB]], ...(k.t > e + .36 ? { mode: 'sitzt' } : {}) });
    du(k, 0, { welt: [[0, -1.35, .1, 0, 'lin'], [g, -.12, .62, 0, 'lin'], [g + .35, ...DU0]], blick: [[0, 20], [g - .3, 20], [g + .25, -90]], legs: [[0, 'walk'], [g, 'sit']], arms: [[0, 'walk'], [g, KNIE]], emo: [[0, 'neutral'], [g + .5, 'smug']], look: [0, 0], pitch: 0 }); uhr(k); }, { weg: .5 });
  // 3 DU lehnt sich zurueck: hier findet mich keiner
  Z([1, 'Lampe'], 'UM.d_du', k => { raum(k, 0, { emo: 'smug', look: [[0, 0, 0], [.4, .35, -.15]], pitch: [[0, 0], [.5, -.12]], lean: [[0, 0], [.55, -4]] }); }, { weg: .5 });
  // 4 Licht an: Brandt mit Schraubenzieher
  Z(2, 'UM.h_tuer', k => { k.sfx('click', 0, .5); uhr(k); A(k, 'brandt', [-1.75, -.55], [[0, -24], [k.d, -16]], { emo: 'happy', pitch: [[0, 0], [.3, -.06], [.6, .02]], arms: { L: [.18, .93, 'relax'], R: [.52, -.42, 'grip', 0, 'front', undefined, .35] }, hold: { R: H.halt('brandt', 'e9_schraubenzieher', { rot: -70, s: 1.5 }) } }); }, { weg: [0, .6, 'lin'], mood: 'keine' });
  // 5 Taghell. Hebt DU die Hand, blitzt der Melder. An den Kacheln nur die Ente
  Z(3, 'UM.h_tot', k => { const b = k.w('sobald'); raum(k, 1, { emo: [[0, 'surprised'], [.5, 'neutral'], [b + .6, 'awkward']], look: [[0, -.3, 0], [b - .15, .2, 0], [b + .35, .35, -.7]], pitch: 0, arms: [[0, KNIE], [b, { L: KNIE.L, R: [.62, -.5, 'open', 0, 'front', undefined, .3] }]] }); melder(k, b + .3, [.35, .95, 1.2], { dauer: .8 }); k.sfx('tick', b + .32, .25); }, { weg: .5, mood: 'schleich' });
  // 6 DU friert ein und haelt die Luft an
  Z([3, 'rührst'], 'UM.h_du', k => { k.sfx('gasp', .08, .12); raum(k, 1, { emo: [[0, 'awkward'], [.25, 'strain']], arms: [[0, KNIE], [.15, STEIF]], look: [[0, 0, 0], [.7, .5, 0]], pitch: 0, dy: [[0, 0], [.3, -6, 'out']] }); }, { weg: .5 });
  // 7 Dunkel. Zwei Augen, die laecheln
  Z([3, 'Dunkel'], 'UM.d_du', k => { k.sfx('click', 0, .45); raum(k, 0, { emo: [[0, 'neutral'], [.55, 'smug']], arms: [[0, STEIF], [.6, KNIE]], look: [[0, .5, 0], [.5, 0, .1]], pitch: 0, noblink: false }); }, { weg: .5 });
  // 8 Im Dunkeln wackelt ein Schwanz, der Melder sieht es
  Z(4, 'UM.d_ente', k => { const t0 = Math.min(k.w('wackelt'), k.d * .3), t1 = k.d + 1, w = k.t > t0 ? Math.sin((k.t - t0) * 26) * cl((k.t - t0) / .12) : 0; for (let i = 0; i < 5; i++) k.sfx('flap', t0 + i * .24, .07);
    const r = raum(k, 0, { emo: 'smug', look: [[0, 0, 0], [k.d * .72, .9, .1]], pitch: 0 }, { wag: w || .001 }); striche(k, r.ente.x - .13 * r.ente.ppm, r.ente.y - .2 * r.ente.ppm, .11 * r.ente.ppm, -1, t0 + .1, t1); melder(k, k.d - .62, [1.5, 1.1, .7], { dauer: .5, von: .72 }); k.sfx('tick', k.d - .5, .25); }, { weg: .5, cam: NAHENTE });
  // 9 Hell. Die Ente sitzt da wie immer
  Z([4, 'Hell'], 'UM.h_ente', k => { k.sfx('click', 0, .5); raum(k, 1, { emo: 'deadpan', look: [.9, .1], pitch: 0 }, {}); }, { weg: .5, cam: NAHENTE });
  // 10 Dunkel
  Z(5, 'UM.d_ente', k => { k.sfx('click', 0, .45); raum(k, 0, { emo: 'deadpan', look: [[0, .9, .1], [.9, 0, .1]], pitch: 0, noblink: false }, {}); }, { weg: .5, cam: NAHENTE, mood: 'keine' });
  // 11 Etwas holt Luft, DUs Augen gehen nach rechts, die Ente niest, der Melder sieht es
  Z(6, 'UM.d_du', k => { const n = k.d - .42; k.sfx('gasp', .12, .1); k.sfx('quack', n, .2); raum(k, 0, { emo: 'deadpan', look: [[.12, 0, .1], [.42, .95, .05]], pitch: 0 }, { rot: [[0, 0], [n - .06, -15, 'io'], [n + .05, 17, 'in'], [n + .3, 0, 'out']], schnabel: [[0, 0], [n - .1, .5], [n + .1, 1], [n + .3, 0]], augenzu: k.t > n - .2, wag: 0 });
    const u = k.t - n; if (u > 0) feder(k, 0, { hoch: .98 + .28 * es(u / .4), welt: [1.12 - .02 * es(u / .4), .95, 0], ...RAND }); melder(k, n + .02, [1.4, 1.1, .8], { dauer: .34 }); }, { weg: .5 });
  // 12 Hell. Eine Feder schwebt
  Z([6, 'Hell'], 'UM.h_ente', k => { k.sfx('click', 0, .5); k.sfx('whoosh', .1, .08); raum(k, 1, { emo: 'deadpan', look: [.95, .05], pitch: 0 }, {}); feder(k, .5 + k.t * .65); }, { weg: .5, cam: NAHENTE });
  // 13 Entscheidung gefallen
  Z(7, 'UM.h_du', k => { raum(k, 1, { emo: [[0, 'deadpan'], [.3, 'determined']], look: [[0, .95, .1], [.55, .1, 0]], kopf: [[0, 34], [.35, 34], [.75, 0]], pitch: [[0, 0], [.7, .12], [.95, 0]], noblink: false }, {}); }, { weg: .5, off: .3 }); // .3 s spaeter: die Feder im Hellen bekommt Zeit
  // 14 Ente vor die Tuer, DU setzt sich, die Ente sitzt wieder daneben
  Z([7, 'Ohne'], 'UM.h_tot', k => { const a = Math.min(.8, k.d * .22), b = a + .32, s = b + .85, e0 = Math.max(b + .55, k.w('Nur') - .1), e1 = Math.min(k.d - .75, e0 + 1.0); k.sfx('door', a, .35); k.sfx('door', b, .2); k.sfx('flap', e1, .15);
    if (k.t > e0) ente(k, 1, k.t > e1 + .36 ? {} : { wirft: k.t > e1 + .27, welt: [[e0, -1.75, .05, 0, 'lin'], [e1, 1.15, .62, 0, 'lin'], [e1 + .16, 1.3, .85, .66, 'out'], [e1 + .35, ...ENTE0, 'in']], blick: [[e0, 12], [e1, 12], [e1 + .35, EB]] });
    const hin = k.t < b - .1; du(k, 1, hin ? { welt: [[0, -.35, .35, 0, 'lin'], [b, -2.15, .0, 0, 'lin']], blick: 191, legs: 'walk', ente: 1, arms: undefined, emo: 'determined', look: [0, 0], pitch: 0 }
      : { welt: [[b - .1, -1.9, .05, 0, 'lin'], [s, -.12, .62, 0, 'lin'], [s + .35, ...DU0]], blick: [[0, 14], [s - .25, 14], [s + .3, -90]], legs: [[0, 'walk'], [s, 'sit']], arms: [[0, 'walk'], [s, KNIE]], emo: [[0, 'determined'], [s + .3, 'smug'], [e1 + .4, 'deadpan']], look: [[0, 0, 0], [e1 + .15, 0, 0], [e1 + .4, .9, .1]], pitch: 0 }); uhr(k); }, { weg: .5 });
  // 15 DU guckt auf die Tuer. Draussen geht ganz leise ein Ticken vorbei
  Z([7, 'Sie', 2], 'UM.h_tuer', k => { [.05, .09, .12, .09, .05].forEach((v, i) => k.sfx('tick', .1 + i * .26, v)); uhr(k); du(k, 1, { welt: [-1.35, .35, 0], blick: [[0, -128], [.55, -128], [1.15, -62]], legs: 'stand', ente: 1, arms: undefined, emo: [[0, 'neutral'], [.65, 'curious'], [1.1, 'smug']], look: [[0, 0, 0], [.7, .2, -.1]], pitch: 0, noblink: false }); }, { weg: [.2, .7, 'lin'] });
  // 16 Totale: ganz hinten das Haeuschen aus Tueren
  Z(8, 'FW.haus', k => { turm(k, 14, 24, .94, 1, .35); uhr(k); H.leute(k, 5, 3, { x: [-5.2, -3.9], y: [-4.4, .6], blick: -20, abstand: 1.3 }); H.leute(k, 8, 3, { x: [3.9, 5.6], y: [-4.6, -1.0], blick: 200, abstand: 1.3 });
    H.gang(k, 'du', [1.15, -4.3], [.55, -1.35], 0, k.d * .95, { emo: 'neutral', talk: false, look: [0, 0], pitch: 0 }); H.ente(k, [[0, 1.0, -5.35, 'lin'], [k.d, .75, -2.25, 'lin']], 95); }, { weg: [0, .7, 'lin'], mood: 'neugierig' });
  // 17 Tuer offen: Sonnenfinger aus allen Schluesselloechern
  Z([8, 'elf'], 'FW.tuerauf', k => { finger(k); uhr(k); H.ente(k, [[0, -1.0, -1.45, 'lin'], [k.d * .42, -.35, -.95, 'lin']], [[0, 40], [k.d * .42, 40], [k.d * .42 + .3, 60]]); }, { weg: [.3, .8, 'lin'], cam: [820, 610, 1.2] });
  // 18 DU haelt die Nase hinein: zu hell
  Z([8, 'Dir'], 'FW.tuerauf', k => { finger(k); uhr(k); H.ente(k, [-.35, -.95], 60); H.du(k, [.3, -.34, 0], [[0, 152], [.15, 152], [.45, 162]], { emo: [[0, 'curious'], [.4, 'strain']], lean: [[0, 4], [.35, 20], [k.d - .35, 20], [k.d, 6]], kopf: [[0, 0], [.55, 0], [.68, -16], [.82, 14], [.96, -12], [1.1, 0]], look: [0, 0], pitch: 0, talk: false, legs: 'stand' }); }, { weg: .55, cam: [1000, 520, 1.12] });
  // 19 Die Ente geht hinein, dreht sich, setzt sich in den Lichtpunkt
  Z([8, 'Für'], 'FW.tuerauf', k => { finger(k); const a = k.d * .5; uhr(k); k.sfx('flap', a, .15); H.ente(k, [[0, -.2, -.75, .4, 'lin'], [a * .3, -.05, -.5, .05, 'lin'], [a, ...HELL, 'lin']], [[0, 70], [a, 82], [a + .5, 440 - 90], [a + .55, 350]], { mode: k.t < a + .5 ? 'geht' : 'sitzt' });
    H.du(k, [.9, -.34, 0], 158, { emo: 'smug', look: [0, .3], pitch: .1, talk: false }); }, { weg: [.55, .9, 'lin'] });
  // Die bewegliche Tuer: a Grad nach innen offen (0 = zu), Band bei x -.315, gleiche Masse und Farben wie die gebaute (Kulisse tuerauf zeigt nur die ganz offene). Nach der Ente und VOR DU aufrufen
  const blatt = (k, a) => { const w = a * D, X = u => [-.315 + u * Math.cos(w), -.012 + u * Math.sin(w)], e = (u, z) => [...X(u), z], dunkel = 1 - .38 * Math.min(1, a / 60); H.inwelt(k, [e(0, 2.27), e(.63, 2.27), e(0, .015)], .63, 2.255, c => { const f = q => T.shade(q, dunkel - 1), y = z => 2.27 - z; c.fillStyle = f('#f3d57c'); c.fillRect(0, 0, .63, 2.255);
    for (const [z, q] of [[.14, .62], [.86, .5], [1.46, .7]]) { c.fillStyle = f('#d3b05c'); c.fillRect(.095, y(z + q), .44, q); c.fillStyle = f('#f7e08f'); c.fillRect(.112, y(z + q) + .017, .406, q - .034); c.fillStyle = f('#fae79f'); c.fillRect(.145, y(z + q) + .05, .34, q - .1); }
    c.fillStyle = f('#5a5f78'); for (const z of [.35, 1.88]) c.fillRect(0, y(z) - .035, .12, .035); c.fillRect(.527, y(1.17), .055, .24); c.lineCap = 'round'; c.lineWidth = .03; c.strokeStyle = f('#5a5f78'); c.beginPath(); c.moveTo(.555, y(1.1)); c.lineTo(.445, y(1.095)); c.stroke(); c.fillStyle = '#15132c'; c.beginPath(); c.arc(.555, y(.985), .013, 0, 7); c.fill(); c.fillRect(.549, y(.985), .012, .04); }, { spiel: .03 }); return [...X(.5), 1.1]; };
  // Rechte Hand (Bild) an einen Weltpunkt: Arm aus Schulterlage gerechnet
  const LANG = H.mass('du').B.arm.map(v => v * 1.38), greif = ([x, y, z], blick, P0) => { const { B, sp } = H.mass('du'), E = (sp.h || B.h) / T.unitsTall(B), L = (LANG[0] + LANG[1]) * E, w = blick * D, f = [Math.cos(w), Math.sin(w)], l = [-f[1], f[0]], sb = B.tw * E * .42, d = [P0[0] - x - l[0] * sb, P0[1] - y - l[1] * sb], zs = z + (B.leg + B.th - B.aw * .62) * E; let a = (d[0] * l[0] + d[1] * l[1]) / L, v = (d[0] * f[0] + d[1] * f[1]) / L, u = (zs - P0[2]) / L; const n = Math.hypot(a, u, v), m = n > .97 ? .97 / n : 1; return { L: [.18, .93, 'relax'], R: [a * m, u * m, 'grip', 0, 'front', undefined, v * m] }; };

  // 20 DU spricht in die offene Tuer, drinnen sitzt die Ente im Licht
  const VOR = [.68, -.32, 0];
  Z(9, 'FW.tuerauf', k => { finger(k); uhr(k); H.ente(k, HELL, -10, { mode: 'sitzt' }); H.du(k, VOR, 158, { emo: 'smile', lean: 20, arms: { L: [.18, .93, 'relax'], R: F(-.1, .1, .75, 'palm') }, look: [0, .3], pitch: .15 }); }, { weg: [.8, 1, 'lin'], cam: [1080, 490, 1.2] });
  // 21 Von weitem, die Tuer steht noch offen. Kirchturm 14:26, die grosse Uhr laeuft weiter
  Z(10, 'FW.haus', k => { C.turm(k, 14, 26, .94, .35); H.leute(k, 8, 3, { x: [3.9, 5.6], y: [-4.6, -1.0], blick: 200, abstand: 1.3 }); uhr(k, [[0, 48], [.1, 48], [Math.min(1.0, k.d * .8), 34]]);
    H.inwelt(k, [[-.315, -.08, 2.24], [.315, -.08, 2.24], [-.315, -.08, 0]], .63, 2.24, c => { c.fillStyle = '#5a5228'; c.fillRect(0, 0, .63, 2.24); c.fillStyle = '#7a4e24'; c.fillRect(0, 1.86, .63, .38); c.strokeStyle = 'rgba(255,238,170,.5)'; c.lineWidth = .025; for (const [a, b, d, e] of [[.63, 1.2, .1, 1.95], [0, 1.25, .5, 1.7], [.4, .3, .5, 1.1]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } }, { spiel: .06 });
    H.du(k, [.6, -.32, 0], 160, { emo: 'neutral', arms: { L: [.18, .93, 'relax'], R: F(.02, .3, .8) }, lean: [[0, 14], [k.d * .7, 8]], look: [0, .2], pitch: .1, talk: false }); }, { weg: [.6, .95, 'lin'], cam: [860, 480, 1.2] });
  // 22a DU zieht sie zu: Hand an der Klinke, auf "zu" faellt sie ins Schloss, dann wird geruettelt
  Z([10, 'machst'], 'FW.tuerauf', k => { const z = Math.min(k.w('zu') + .02, k.d - .5), u = cl((k.t - .08) / (z - .08)), rt = k.t - z - .06, r = rt > 0 ? Math.sin(rt * 30) : 0, a = 42 * (1 - u * u) + (rt > 0 ? .9 * (1 + r) : 0), P1 = [.66, -.34, 0]; k.sfx('door', z - .02, .4); k.sfx('click', z + .06, .4); for (const q of [.16, .27, .38]) k.sfx('knock', z + q, .12);
    finger(k); H.ente(k, HELL, -10, { mode: 'sitzt' }); const g = blatt(k, a); uhr(k, 34); H.du(k, P1, 158, { emo: [[0, 'neutral'], [.1, 'determined']], arms: greif(P1, 158, [g[0] - .1, g[1], 1.05]), extra: { dims: { ...(H.mass('du').sp.dims || {}), arm: LANG } }, lean: 16 * (1 - u) + 5 + r * 2.4, look: [0, .3], pitch: .12, noblink: true, talk: false }); }, { weg: 1, cam: [960, 520, 1.2] });
  // 22 Brandt schliesst die Umkleide ab
  const BR = [-14.7, 10.3], BRZU = [-14.67, 10.35];
  Z([10, 'Drüben'], 'FW.kabine', k => { C.zaunballons(k); const s = k.w('ab') - .35; uhr(k, 34); k.sfx('click', Math.max(.4, s), .5); A(k, 'brandt', BRZU, 176, { emo: 'happy', talk: false, look: [0, .3], pitch: .1, arms: { L: [.18, .93, 'relax'], R: F(.02, .1, .92) }, lean: [[0, 3], [s + .4, 3], [s + .52, -1], [s + .64, 3]], hold: { R: H.halt('brandt', 'e9_fahrradschluessel', { rot: [[0, 90], [s, 90], [s + .25, 180]], s: 2.4 }) } }); }, { weg: [.5, .9, 'lin'] });
  // 23 und die Schule gleich mit
  Z([10, 'Schule'], 'FW.kabine', k => { C.zaunballons(k); uhr(k, 34); k.sfx('metal', .15, .15); A(k, 'brandt', BR, [[0, 176], [.5, 222]], { emo: 'happy', talk: false, arms: [[0, { L: [.18, .93, 'relax'], R: F(.02, .42, .72) }], [.1, { L: [.18, .93, 'relax'], R: [.5, -.35, 'grip', 0, 'front', undefined, .4] }]], hold: { R: H.halt('brandt', 'e9_schluesselbund', { s: 1.7 }) } }); }, { weg: .5, cam: [1000, 500, 1.15] });
  // 24 Brandt, bester Laune, der Schluesselbund bleibt oben. Zwei, die gerade hineinwollten, kommen dazu und bleiben vor der Tuer stehen
  Z(11, 'FW.kabine', k => { C.zaunballons(k); uhr(k, 34); A(k, 'brandt', BR, 222, { emo: 'happy', noblink: true, arms: { L: [.18, .93, 'relax'], R: [.5, -.35 + .02 * Math.sin(k.t * 7), 'grip', 0, 'front', undefined, .4] }, hold: { R: H.halt('brandt', 'e9_schluesselbund', { s: 1.7 }) } });
    const kind = (n, x, y, t1, o) => A(k, n, [[0, x - 1.25, y, 'lin'], [t1, x, y, 'lin']], -38, { emo: [[0, 'neutral'], [t1 + .25, 'deadpan']], talk: false, noblink: true, legs: [[0, 'walk'], [t1, 'stand']], arms: [[0, 'walk'], [t1, 'down']], ...o }); kind('kind1', -16.95, 10.2, .95, {}); kind('mit3', -15.98, 10.05, .8, { look: [[0, .3, 0], [1.9, .3, 0], [2.2, .1, .3]] }); }, { weg: .62 });
};
