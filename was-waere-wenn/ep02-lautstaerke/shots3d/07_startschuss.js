// Kapitel 7 startschuss: Truemmer. Wie es zum Keks kam (Handwagen, Socken, Irmi). Der Schrank antwortet spaeter. Los! In acht Richtungen.
// Fahrten: klasse e2b_sta_* (zerstoerte Klasse, eigene Datei), e2b_schultor sta_h1 h2 h3 st7 st8, e2b_sportplatz s2 sta_s1 sta_p1 sta_p2.
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, rnd, col } = L, { fig, knall, keksmund, ringe, txt } = require('./_ep2.js')(L), B = require('./_b');
  const Kl = id => ['klasse_' + (id[0] === 'a' ? 'a' : 'b'), { fahrt: 'klasse_e2b_sta_' + id }], Weg = id => ['e2b_schultor_weg', { fahrt: 'e2b_schultor_e2b_' + id }], Tor = id => ['e2b_schultor_tag', { fahrt: 'e2b_schultor_e2b_' + id }], Sp = id => ['e2b_sportplatz_tag', { fahrt: 'e2b_sportplatz_e2b_' + id }];
  const PULT = { L: [.5, .55, 'relax', 0, 'front', 0, .3], R: [.5, .55, 'relax', 0, 'front', 0, .3] };
  const SOCKE = { shoes: '#ffcf4a' };                                                                            // oberstes von vier Paar Socken, den ganzen Tag

  // ---------- Kapiteleigene Requisiten ----------
  // Schrank, kippt um seine rechte untere Ecke (Ursprung); o.kipp Grad
  P.reg('startschuss_schrank', (c, o) => { c.save(); const g = o.kipp || 0; if (g < 0) { c.translate(-430, 0); c.rotate(g * Math.PI / 180); c.translate(215, 0); } else { c.rotate(g * Math.PI / 180); c.translate(-215, 0); }
    for (const x of [-170, 170]) shape(c, rr(x - 24, -34, 48, 34, 6), '#7a4522', { lw: 8, sh: false });
    shape(c, rr(-215, -740, 430, 716, 14), '#b8763a', { shW: 44 }); shape(c, rr(-232, -764, 464, 42, 12), '#8f5a2c', { lw: 9, shW: 12 });
    for (const d of [-1, 1]) { const x = d > 0 ? 8 : -194; shape(c, rr(x, -704, 186, 650, 9), '#cf8f4a', { lw: 9, shW: 22 }); shape(c, rr(x + 26, -672, 134, 270, 8), '#dba35e', { lw: 6, shW: 12 }); shape(c, rr(x + 26, -366, 134, 270, 8), '#dba35e', { lw: 6, shW: 12 }); shape(c, ell(d * 28, -386, 11), '#ffd23e', { lw: 6, sh: false }); }
    shape(c, rr(-150, -640, 98, 62, 5), '#fff6e0', { lw: 6, sh: false }); txt(c, 'ATLAS', -101, -608, 30, '#7a2440'); c.restore(); });
  // Beine von der Seite, Fersen auf der Wagenkante, vier Paar Socken uebereinander (vier Baende); o.zupf 0..1 zieht das oberste Band zurecht. Ursprung = Ferse
  P.reg('startschuss_socken', (c, o) => { const F = ['#e8453c', '#f4efe2', '#4db4ff', '#ffcf4a'];
    for (const nah of [0, 1]) { c.save(); c.translate(nah ? 0 : 62, nah ? 0 : -20); const z = nah ? (o.zupf || 0) : 0;
      shape(c, smooth([[-150, -98], [-150, -8], [-215, 50], [-250, 125], [-350, 125], [-325, 40], [-245, -62]]), '#3b3f63', { lw: 8, shW: 16 });
      for (let i = 0; i < 4; i++) { const x = -196 + i * 44 - (i === 3 ? z * 20 : 0), b = 40 + i * 6; shape(c, rr(x, -52 - b, 130 - (i === 3 ? 20 : 0), b * 2, 22), F[i], { lw: 8, shW: 18 }); shape(c, rr(x - 6, -58 - b, 27, b * 2 + 12, 11), F[i], { lw: 7, sh: false }); for (let n = -3; n < 4; n++) line(c, [[x - 1, -52 + n * b * .27], [x + 14, -52 + n * b * .27]], 3, 'rgba(42,20,104,.35)'); }
      shape(c, smooth([[-34, -112], [6, -128], [22, -186], [52, -222], [86, -214], [100, -170], [98, -70], [84, -8], [44, 18], [-10, 12], [-36, 2]]), F[3], { lw: 9, shW: 30 }); shape(c, smooth([[34, -214], [60, -222], [88, -206], [97, -172], [66, -176], [34, -190]]), '#ff9a3c', { lw: 6, sh: false }); shape(c, smooth([[30, 17], [60, 10], [86, -14], [92, -44], [62, -32], [38, -8]]), '#ff9a3c', { lw: 6, sh: false }); c.restore(); } });
  P.reg('startschuss_blatt', c => { shape(c, poly([[-42, -56], [42, -60], [44, 54], [-40, 58]]), '#fffaf0', { lw: 7, shW: 10 }); for (let i = 0; i < 4; i++) line(c, [[-28, -30 + i * 20], [28 - i % 2 * 14, -31 + i * 20]], 4, '#2b4a9a'); });

  // Keks im Mund wie keksmund der Leitung, wandert aber mit der Kopfdrehung (kopf = dieselbe Zahl wie bei der Figur)
  const keksKopf = (kopf = 0, voll = 1) => { const m = { w: 0 }; return { behind: (c, i) => { m.w = ((i.dreh + kopf + 180) % 360 + 360) % 360 - 180; }, overHead: c => { if (voll <= 0) return; if (Math.abs(m.w) < 12) return keksmund()(c); const R = Math.PI / 180, w = m.w, s = Math.sign(w);
    for (const d of [-s, s]) { const a = (w * .82 + d * 40) * R, z = Math.cos(a); if (z < .12) continue; const x = 148 * Math.sin(a), q = .45 + .55 * z; const V = .55 + .45 * voll; shape(c, ell(x, 66, 40 * q * V, 38 * V), '#e9b48c', { lw: 0, shW: 10 }); c.beginPath(); c.ellipse(x, 66, 39 * q * V, 38 * V, 0, x > 148 * Math.sin(w * .8 * R) ? -.9 : Math.PI - 1.2, x > 148 * Math.sin(w * .8 * R) ? 1.2 : Math.PI + .9); c.lineWidth = 7 * V * L.Look.strich; c.strokeStyle = col(L.INK); c.lineCap = 'round'; c.stroke(); }
    if (voll < 1) return; const e = Math.max(-78, Math.min(78, w)) * .74 * R; c.save(); c.translate(144 * Math.sin(e) + 4 * Math.cos(e), 84); c.beginPath(); c.rect(-90, -14, 180, 120); c.clip(); c.scale(.92 * Math.max(.5, Math.cos(e * .8)), .82); P.draw(c, 'e2_keks', {}); c.restore(); } }; };

  // Keks in der Hand, schiebt sich in den Mund: o.rein 0..1; links von o.lippe (Handmasse) ist er schon drin
  P.reg('startschuss_handkeks', (c, o) => { const u = o.rein || 0, q = 1 - .24 * u; c.save(); if (u > 0) { c.beginPath(); c.rect(o.lippe, -62 + 74 * u, 400, 400); c.clip(); } c.translate(-46 * u, 26 * u); c.scale(q, q); P.draw(c, 'e2_keks', {}); c.restore(); });
  // ---------- Klasse ----------
  const du = (k, o = {}) => fig(k, 'du13', -.42, .66, -90, { h: .47, arms: PULT, sp: SOCKE, ...o }), pelin = (k, o = {}) => fig(k, 'pelin', .42, .66, -90, { h: .47, arms: PULT, ...o });
  const ENG = { L: [.3, .5, 'relax', 0, 'front', 0, .45], R: [.3, .5, 'relax', 0, 'front', 0, .45] }, duA = (k, o = {}) => fig(k, 'du13', .42, -.11, 90, { h: .47, arms: ENG, sp: SOCKE, ...o }), pelinA = (k, o = {}) => fig(k, 'pelin', -.42, -.11, 90, { h: .47, arms: 'crossed', ...o });
  const FERN = { welt: [2.32, 1.7], blick: -130 };                                                               // rechts neben DU, frei neben den Koepfen (1, 14, 15, 17)
  const witt = (k, o = {}) => fig(k, 'wittkamp', 1.2, 1.8, -110, { arms: 'crossed', noblink: true, ...o });
  // Beim Kippen rutscht er nach vorn und liegt am Ende sichtbar auf der Tafel (mit Auflageschatten)
  const schrank = (k, kipp = 0, tiefe = 0) => { const u = Math.max(0, Math.min(1, kipp / 90)), y = 3.05 - .45 * u; if (u > .9) k.draw(c => { const poly3 = (a, b, v, h) => { c.beginPath(); poly([[a, v], [b, v], [b, h], [a, h]].map(q => { const p = k.p3(q[0], q[1], .08); return [p.x, p.y]; }))(c); c.fill(); }, m = k.p3(-1.2, y, 0).ppm; c.save(); c.fillStyle = 'rgba(24,10,44,.42)'; c.filter = `blur(${(.045 * m).toFixed(1)}px)`; poly3(-2.28, -.2, y - .3, y + .1); c.fillStyle = 'rgba(24,10,44,.6)'; c.filter = `blur(${(.015 * m).toFixed(1)}px)`; poly3(-2.2, -.29, y - .07, y + .05); c.filter = 'none'; c.restore(); });
    k.prop('startschuss_schrank', { tiefe, welt: [-2.2, y, .07 * u], kipp, weit: 3.2, gross: 3, breit: .5 }); };
  // Staubwolke ohne Kontur: viele verschieden grosse, ueberlappende Ballen; u 0..1
  P.reg('startschuss_staub', (c, o) => { const u = o.u, a = Math.min(1, u * 9) * Math.pow(1 - u, 1.1); for (const [f, dy, g] of [['#e3cfa8', 0, 1], ['#f6e8cc', -16, .8], ['#fff8e8', -30, .5]]) for (let i = 0; i < 24; i++) { const x = (i / 23 - .5) * 760, w = 1 - Math.pow(1 - u, 2.4), r = (34 + rnd(i * 5 + 1) * 62) * (.45 + .75 * w) * g; c.globalAlpha = a * .62; c.beginPath(); c.arc(x * (.95 + .5 * w) + (rnd(i + 4) - .5) * 60, -10 - (15 + rnd(i + 8) * 95) * w + dy * w, r, 0, 7); c.fillStyle = f; c.fill(); } c.globalAlpha = 1; });
  const wind = (k, n = 9) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const p = k.p3(-2.8 + ((rnd(i) * 5.6 + t * (.12 + .1 * rnd(i + 3))) % 5.6), 1 + rnd(i + 7) * 2, .4 + ((rnd(i + 11) * 2.2 - t * .16 + 4.4) % 2.2)); c.beginPath(); c.arc(p.x, p.y, (.008 + .01 * rnd(i + 20)) * p.ppm, 0, 7); c.fillStyle = 'rgba(255,248,226,.75)'; c.fill(); } });

  // 1 Totale, hart rein: alles sitzt noch da wie eben
  S(1, ...Kl('a1'), k => { k.mood('pause'); k.weg([0, .3, 'lin']); schrank(k); witt(k, { ...FERN, emo: 'deadpan' }); pelinA(k, { noblink: true }); duA(k, { noblink: true }); wind(k); k.sfx('wind', .1, .5); k.sfx('tick', 1.2, .4); });
  // 2 Ein Kruemel faellt
  S([1, 'Hundertvierzig'], ...Kl('b1'), k => { k.weg([0, .4, 'lin']); const w = k.w('Hundertvierzig') + .35, u = Math.min(1, Math.max(0, (k.t - w) / .3)); 
    knall(k, .03, .2, .712, 140, [w + .3], { weit: .75, r: .1, dauer: .6, flach: .3, m: 2 }); pelin(k, { emo: 'deadpan' }); du(k, { emo: 'neutral', blick: -76, kopf: 0, noblink: true, ...keksKopf(0), look: [[0, 0, 0], [w + .1, .3, .8]] });
    k.draw(c => { if (k.t < w) return; const v = Math.min(1, Math.max(0, (k.t - w - .3) / .16)), p = k.p3(-.37 + u * .4 + v * .06, .48 - u * .28 - v * .02, .985 - .26 * u * u + .04 * Math.sin(v * Math.PI)); c.beginPath(); c.arc(p.x, p.y, .021 * p.ppm, 0, 7); c.fillStyle = '#b87430'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#2a1468'; c.stroke(); });
    k.sfx('tick', w + .3, .7); k.sfx('bass_drop', w + .3, .7); k.shake(w + .3, .4, 9); });
  // 3 Nur die Augen: Kruemel, dann Fenster
  S([1, 'der'], ...Kl('b3'), k => { k.weg(0); du(k, { emo: 'neutral', kopf: 0, noblink: true, ...keksKopf(0), look: [[0, 0, .9], [.3, 0, .9], [.42, .9, -.1]] }); });
  // Fensterfluegel in der Ebene der Fensterwand: haengt an der oberen Ecke y = SY, z = SZ; a Grad, f = gefallen (m). Hinter der Fensterbank ist er weg
  const SY = 2.6, SZ = 2.52, fluegel = (c, k, a, f) => { const A = a * Math.PI / 180, q = (l, h) => { const p = k.p3(-3.76, SY - l * Math.cos(A) + h * Math.sin(A), SZ - f - l * Math.sin(A) - h * Math.cos(A)); return [p.x, p.y]; }, B = .62, H = .92;
    c.save(); c.beginPath(); poly([[-3.76, 1.2, 3.2], [-3.76, SY + .075, 3.2], [-3.76, SY + .075, 1.262], [-3.76, 1.2, 1.262]].map(w => { const p = k.p3(...w); return [p.x, p.y]; }))(c); c.clip();
    shape(c, poly([q(0, 0), q(B, 0), q(B, H), q(0, H)]), '#fff6e4', { lw: 9, shW: 14 }); for (const l of [.05, .33]) for (const h of [.05, .48]) { shape(c, poly([q(l, h), q(l + .24, h), q(l + .24, h + .39), q(l, h + .39)]), 'rgba(190,232,255,.8)', { lw: 6, sh: false }); line(c, [q(l + .02, h + .3), q(l + .11, h + .17), q(l + .2, h + .24)], 4, '#ffffff'); line(c, [q(l + .11, h + .17), q(l + .07, h + .04)], 4, '#ffffff'); }
    c.restore(); { const p = k.p3(-3.76, SY, SZ), m = p.ppm; shape(c, rr(p.x - .03 * m, p.y - .06 * m, .075 * m, .12 * m, 5), '#8f98ab', { lw: 6, sh: false }); } };
  // 4 Der letzte Fluegel haengt noch
  S([1, 'die'], ...Kl('a3'), k => { k.weg(0); const w = k.w('Fenster') + .12, f = Math.max(0, k.t - w); k.draw(c => fluegel(c, k, k.kf([[0, 13], [w, 21, 'io'], [w + .4, 58, 'in']]), 5.2 * f * f)); k.sfx('creak', 0, .6); k.sfx('glass', w + .45, .8); });

  // ---------- Der Handwagen ----------
  const ZIEH = { L: [.1, .6, 'grip', 0, 'front', undefined, -.55], R: [.24, .95, 'relax'] };
  const wagen = (k, welt, o = {}) => B.handwagen(k, { figur: 'du13', welt, blick: 0, ...o, st: { arms: { L: [.62, .2, 'open'], R: [.62, .2, 'open'] }, noblink: true, emo: 'neutral', sp: SOCKE, ...(o.st || {}) } });
  S(2, ...Weg('sta_h1'), k => { k.mood('schleich'); k.weg([0, 1, 'lin']); const a = -2.52, b = .42, D = k.d;
    fig(k, 'kind2', 0, 0, 0, { welt: [[0, a - 2.15, .5], [D, b - 1.85, .5, 'lin']], legs: 'walk', arms: 'walk', emo: 'neutral', look: [.6, .2], noblink: true });
    const p = fig(k, 'pelin', 0, 0, 0, { welt: [[0, a + .95, 0], [D, b + .95, 0, 'lin']], legs: 'walk', arms: ZIEH, emo: 'deadpan', noblink: true }); wagen(k, [[0, a - .5, 0], [D, b - .5, 0, 'lin']], { hand: p.handL }); for (let i = 0; i < 4; i++) k.sfx('squeak', .15 + i * .58, .3); });
  // 6 Ein Stein: Luft anhalten
  S([2, 'Auf'], ...Weg('st7'), k => { k.weg(0); const h = .32, z = k.kf([[0, 0], [h, 0], [h + .1, .045, 'out'], [h + .24, 0, 'in']]); const pz = fig(k, 'pelin', 0, 0, -8, { welt: [[0, 1.06, .72], [k.d, 1.4, .68, 'lin']], legs: 'walk', arms: ZIEH, emo: 'deadpan', noblink: true }); wagen(k, [[0, -.62, .85, z], [k.d, -.3, .85, z, 'lin']], { hand: pz.handL, blick: -14, st: { arms: { L: [.6, .1, 'open'], R: [.6, .1, 'open'] }, emo: [[0, 'neutral'], [h, 'strain'], [h + .5, 'neutral']] } }); k.sfx('thud', h, .35); });
  // 7 Vier Paar
  S([2, 'in'], ...Weg('st7'), k => { k.weg(.12); const w = k.w('Socken'), u = k.kf([[0, 0], [w - .15, 0], [w + .1, 1.25, 'out'], [w + .35, .9]]); k.schaerfe(2.6, 5); const zp = Math.max(0, u);
    wagen(k, [-.5, .9], { blick: -14, prop: { deichsel: -9 }, st: { emo: 'neutral', look: [[0, .5, .4], [w + .1, .5, .4], [w + .3, 0, 0]] }, zwischen: () => k.prop('startschuss_socken', { welt: [.07, .76, .65], zupf: zp, s: .72, schatten: 0, tiefe: .22 }) });
    fig(k, 'pelin', .84, .6, 170, { legs: 'crouch', lean: 10, emo: 'deadpan', noblink: true, look: [0, .7], arms: { L: [.5 + zp * -.06, -.25, 'grip', 0, 'front', 0, .85], R: [.5 + zp * -.06, -.25, 'grip', 0, 'front', 0, .85] } }); k.sfx('swish', .3, .5); k.sfx('swish', w - .1, .7); });
  // 8 Irmi kommt dazu
  const DEI = { prop: { deichsel: -9 } }, TOR = [-.4, 1.0], IR = { L: [.5, .75, 'relax'], R: [.5, .3, 'pinch', 0, 'front', 0, .4] };
  S([2, 'Vorm'], ...Tor('h2'), k => { k.mood('gemuetlich'); k.weg([0, .5, 'lin']); const w = k.w('Irmi') + .1; fig(k, 'pelin', -1.65, 1.2, -20, { emo: 'deadpan', kopf: 10 });
    fig(k, 'irmi', 0, 0, 180, { welt: [[0, 2.8, 1.25], [w, 1.42, 1.25, 'lin']], legs: [[0, 'walk'], [w, 'stand']], arms: IR, emo: 'happy', hold: { R: { p: 'e2_keks', s: 1, x: 0, y: -34 }, L: { p: 'e2_kanne', s: .7, y: 20 } } }); wagen(k, TOR, { ...DEI, st: { kopf: [[0, -30], [.7, -30], [1.3, -8, 'io']] } }); k.sfx('bell', .1, .25); });
  // 9 Der Keks
  S([2, 'schnell'], ...Tor('h3'), k => { k.weg([.2, 1, 'aus']); const u = k.w('Mund'), g = k.w('gesteckt') + .25, rein = k.kf([[u - .03, 0], [u + .14, 1, 'lin']]), drin = rein >= 1;
    wagen(k, TOR, { ...DEI, st: { kopf: 0, emo: [[0, 'neutral'], [u - .5, 'surprised'], [u, 'neutral']], look: [[0, .3, -.3], [u + .3, .8, -.2], [g + .3, 0, 0]], ...(rein > 0 ? keksKopf(0, rein) : {}) } });
    const KAN = { p: 'e2_kanne', s: .7, y: 20 }, RU = { L: [.4, .8, 'grip'], R: [.6, .2, 'pinch', 0, 'front', 0, .6] };
    fig(k, 'irmi', 0, 0, 180, { welt: [[0, .74, .72], [u - .5, .74, .72], [u - .05, .27, .72, 'io'], [g, .27, .72], [g + .45, .74, .72, 'io']], emo: [[0, 'happy'], [g, 'calm']], lean: [[0, 4], [u - .5, 4], [u - .05, 12, 'io'], [g, 12], [g + .45, 4, 'io']], look: [.4, .4], arms: [[0, RU], [u - .5, { L: RU.L, R: [1.3, -.12, 'pinch', 0, 'front', 0, 1.3] }], [g, { L: RU.L, R: [.6, .5, 'relax', 0, 'front', 0, .4] }]], hold: drin ? { L: KAN } : { L: KAN, R: { p: 'startschuss_handkeks', rein, lippe: -46, x: -30, y: -34 } } }); k.sfx('plopp', u, .6); });
  // 10a Kleine Hoffnung: der Papierkorb
  S([2, 'Ausspucken'], ...Tor('st8'), k => { k.weg(1); wagen(k, [-.12, 1.0], { ...DEI, blick: -40, st: { kopf: [[0, 0], [.16, 0], [.42, -42, 'io']], look: [[0, 0, 0], [.1, -1, .25]], emo: 'neutral', ...keksKopf(k.kf([[0, 0], [.16, 0], [.42, -42, 'io']])) } }); });
  // 10b Pelin schuettelt den Kopf
  S([2, 'auch'], ...Tor('st8'), k => { k.weg(.12); fig(k, 'irmi', 0, 0, 72, { welt: [[0, .72, 2.5], [k.d, 1.0, 3.35, 'lin']], legs: 'walk', arms: 'walk', emo: 'happy', hold: { L: { p: 'e2_kanne', s: .7, y: 20 } } }); fig(k, 'pelin', -1.75, 1.2, -45, { emo: 'deadpan', noblink: true, kopf: [[0, 0], [.2, 30, 'io'], [.5, -30, 'io'], [.8, 30, 'io'], [1.05, 0, 'io']] }); wagen(k, [-.3, 1.0], { ...DEI, blick: -30, st: { kopf: [[0, -88], [.75, -88], [1.15, -10, 'io']], look: [[0, -.6, 0], [.75, 0, 0]], ...keksKopf(k.kf([[0, -88], [.75, -88], [1.15, -10, 'io']])) } }); k.sfx('chirp', .5, .4); });

  // ---------- Die Ausrede ----------
  const wittB = (k, o = {}) => fig(k, 'wittkamp', -.95, -1.35, 78, { arms: 'crossed', weich: 3, ...o });
  const schreib = k => .03 * Math.sin(k.t * 17) + .05 * ((k.t * .9) % 1);
  const zeugeF = (k, o = {}) => fig(k, 'zwilling1', 1.6, 1.74, -90, { h: .47, emo: 'neutral', pitch: .7, look: [0, 1], arms: { L: [.5, .28, 'relax', 0, 'front', 0, .4], R: [.62 - schreib(k) * 2, .24, 'fist', 0, 'front', 0, .5] }, hold: { R: { p: 'e2_stift', s: 1.1, rot: 28, y: -14 } }, noblink: true, ...o });
  // sitzt hinter dem Tisch; Haende und Stift liegen auf der hinteren Tischhaelfte (zweiter Durchgang, oberhalb der Tischmitte)
  const zeuge = (k, o = {}) => { zeugeF(k, o); const a = k.p3(.6, 1.46, .71), b = k.p3(2.6, 1.46, .71), c = k.ctx; c.save(); c.beginPath(); poly([[a.x, a.y], [b.x, b.y], [b.x, -200], [a.x, -200]])(c); c.clip(); zeugeF(k, { ...o, tiefe: -.35, schatten: 0 }); c.restore(); };
  // Blatt liegt auf dem Tisch (u < 0), dann fliegt es weg
  const blatt = (k, u) => u < 0 ? k.draw(c => { const q = (x, y) => { const p = k.p3(1.62 + x, 1.42 + y, .712); return [p.x, p.y]; }; shape(c, poly([q(-.16, -.2), q(.16, -.2), q(.16, .2), q(-.16, .2)]), '#fffaf0', { lw: 5, shW: 6 }); for (let i = 0; i < 4; i++) line(c, [q(-.11, .13 - i * .08), q(.1 - i % 2 * .05, .13 - i * .08)], 3, '#2b4a9a'); }) : k.prop('startschuss_blatt', { welt: [1.66 + u * 2.0, 1.42 + u * .3, .74], hoch: .05 + .75 * u - .2 * u * u, rot: 4 + u * 210, s: .9, schatten: 0 });
  S(3, ...Kl('b2'), k => { k.mood('spannung'); k.weg([0, .12, 'lin']); du(k, { emo: 'worried', kopf: -8, arms: [[0, PULT], [.35, { L: PULT.L, R: [.75, .15, 'open', 0, 'front', 0, .45] }]], db: 140, ring: { zeiten: [k.w('Ich'), k.w('doch'), k.w('Sportfest')] } }); blatt(k, -1); zeuge(k); pelin(k, { emo: 'deadpan', arms: 'ohren' }); wittB(k); k.shake(0, k.d, 5); k.sfx('rumble', 0, .4); });
  // 12 Der Zeuge schreibt weiter
  S([3, 'den'], ...Kl('b2'), k => { k.weg(1); const w = k.w('Startschuss') + .15; const fl = Math.max(-1, (k.t - w) * 1.3); du(k, { emo: 'annoyed', arms: { L: [.75, .15, 'open', 0, 'front', 0, .45], R: PULT.R }, db: 140, ring: { zeiten: [k.w('Startschuss'), k.w('machen')] } }); pelin(k, { emo: 'deadpan', arms: 'ohren' }); if (fl < 0) blatt(k, -1);
    zeuge(k, { look: [[0, 0, 1], [w + .6, 0, 1], [w + .75, .8, -.4]], pitch: [[0, .7], [w + .6, .7], [w + .8, -.1, 'io']] }); if (fl >= 0 && k.t < w + 1.6) blatt(k, fl); k.shake(w - .15, .9, 5); k.sfx('paper', w, .6); });
  // Putz rieselt von der Schrankoberkante
  const riesel = (k, t0, n) => k.draw(c => { const t = k.t - t0; if (t < 0 || t > 1.4) return; for (let i = 0; i < n; i++) { const v = t - rnd(i + 31) * .4; if (v < 0 || v > 1) continue; const p = k.p3(-3.05 + rnd(i * 3 + 2) * .85, 2.95, 1.93 - rnd(i + 17) * .3 - (.1 + rnd(i + 9) * .5) * v - 2.2 * v * v); c.beginPath(); c.arc(p.x, p.y, (.008 + .014 * rnd(i + 5)) * p.ppm, 0, 7); c.globalAlpha = Math.min(1, v * 12) * (1 - v); c.fillStyle = '#fff8ea'; c.fill(); } });
  // Schallring als Tafel hinter den Stuehlen: Stuhl, Pult und Figuren davor verdecken ihn; der Tiefenpuffer bleibt, wie er war
  P.reg('startschuss_ring', (c, o) => { c.scale(1 / o.px, 1 / o.px); ringe({ ctx: c }, o.ox, o.oy, o.r0, 140, o.alter); });
  const ringHinten = (k, [x, y, z], yT, zeiten) => { const K = k.p3(x, y, z), f = k.p3(x, yT, 0), alt = k.zb && k.zb.slice(); k.prop('startschuss_ring', { welt: [x, yT], ox: K.x - f.x, oy: K.y - f.y, px: f.ppm / 400, r0: .34 * K.ppm, alter: zeiten.map(q => k.t - q), schatten: 0, weit: 12, gross: 12, dick: 0 }); if (alt) k.zb.set(alt); };
  // 13 Der Schrank antwortet
  S([3, 'Von'], ...Kl('a4'), k => { k.weg([0, 1, 'lin']); const Z = [k.w('Mathe'), k.w('keiner'), k.w('gesagt')], A = [4, 7.5, 13]; let g = 0; Z.forEach((z, i) => { const t = k.t - z - .22; if (t > 0) g += A[i] * Math.exp(-t * 2.1) * Math.sin(t * 9); k.sfx('creak', z + .22, .35 + .2 * i); });
    schrank(k, g); ringHinten(k, [.42, -.11, 1.2], .2, Z); witt(k, { ...FERN, welt: [1.8, 1.7] }); duA(k, { blick: [[0, 150], [.4, 168, 'io']], kopf: [[0, 0], [.4, 14, 'io']], noblink: true, emo: [[0, 'annoyed'], [Z[2] + .3, 'neutral']], arms: [[0, ENG], [.3, { L: [.5, .1, 'open', 0, 'front', 0, .3], R: ENG.R }]] }); pelinA(k, { noblink: true }); Z.forEach((z, i) => riesel(k, z + .3, 5 + i * 5)); k.shake(0, k.d, 4); });
  // 14 Er steht. Er steht wirklich.
  S(4, ...Kl('a1'), k => { k.weg(.45); k.mood('pause'); const a = k.w('Schrank'), u = k.w('um') + .08, seh = [[0, 0], [.25, 0], [.6, 38, 'io']], kp = k.t < a ? 4.5 * Math.exp(-k.t * 5) * Math.sin(k.t * 9 + 1) : k.kf([[a, 0], [u, 90, 'in'], [u + .1, 87.5, 'out'], [u + .2, 90, 'in']]);
    schrank(k, kp); const su = (k.t - u) / 1.1; if (su > 0 && su < 1) k.prop('startschuss_staub', { welt: [-1.25, 2.3, .1], u: su, weit: 5, schatten: 0, dick: 0 }); witt(k, { ...FERN, emo: 'deadpan', kopf: [[0, 0], [.25, 0], [.6, -40, 'io']] }); pelinA(k, { noblink: true, kopf: seh.map(q => [q[0], q[1] * .8, 'io']) }); duA(k, { noblink: true, kopf: seh.map(q => [q[0], q[1], 'io']) }); k.sfx('creak', a - .05, .6); k.sfx('bigthud', u, 1); k.shake(u, .3, 10); });
  // 15 Wittkamp, zeigt nach hinten, ohne hinzusehen
  const DAUM = { L: [.95, -.62, 'point', 0, 'back', 0, -.3], R: [.3, .42, 'relax', 0, 'front', 0, .35] };
  S(5, ...Kl('a2'), k => { k.weg([0, .7, 'lin']); const w = k.w('Tafel') - .25; schrank(k, 90, -.95); witt(k, { emo: 'deadpan', blick: -98, arms: [[0, 'crossed'], [w, DAUM]] }); k.sfx('tock', 1.3, .35); });
  // 16 Als wir noch eine hatten
  S([5, 'Als'], ...Kl('a1'), k => { k.weg([.75, 1, 'lin']); const w = k.w('noch'), e = k.w('hatten') + .5; schrank(k, 90); witt(k, { ...FERN, welt: [2.5, 1.7], emo: 'deadpan', arms: { ...DAUM, L: [.93, -.74, 'point', 0, 'back', 0, -.2] }, kopf: [[0, 0], [.1, 0], [w + .1, -70, 'io'], [e, -70], [e + .35, 0, 'io']] }); pelinA(k, { noblink: true }); duA(k, { noblink: true }); });

  // ---------- Los ----------
  const LAUF = [['kind1', '#ff5a4a'], ['kind2', '#ffcf3f'], ['zwilling1', '#2f8fe0'], ['torwart', '#4fb848'], ['kind3', '#c58bff'], ['freund2', '#ff8a3a'], ['freund3', '#ff8fae'], ['freund1', '#5fc7b8']];
  const nummer = n => (c, i) => { c.save(); if (i && i.hip) { const y = v => Array.isArray(v) ? v : [0, v], a = y(i.hip), b = y(i.neck); c.translate(a[0] * .4 + b[0] * .6, a[1] * .4 + b[1] * .6 + 62); c.scale(1.25, 1.25); if (n === 6 && Math.abs(i.dreh || 0) > 100) c.translate(0, 52); } shape(c, rr(-34, -92, 68, 56, 6), '#ffffff', { lw: 6, sh: false }); txt(c, String(n), 0, -62, 46, '#2a1468'); c.restore(); };
  const laeufer = (k, i, o = {}) => fig(k, LAUF[i][0], -.6, .55 + 1.1 * i, 0, { sp: { outfit: 'tshirt', pattern: undefined, top: LAUF[i][1], pants: '#ffffff', shorts: 1 }, nah: nummer(i + 1), legs: 'kneel', lean: 14, emo: 'determined', arms: { L: [.25, 1, 'fist', 0, 'front', 0, .5], R: [.25, 1, 'fist', 0, 'front', 0, .5] }, noblink: true, ...o });
  const reihe = (k, o = {}) => { for (let i = 7; i >= 0; i--) laeufer(k, i, typeof o === 'function' ? o(i) : o); };
  const chef = (k, o = {}) => fig(k, 'du13', -1.75, 4.4, 0, { z: .75, sp: SOCKE, noblink: true, ...o });
  const HOCH = { L: [.35, .85, 'relax'], R: [.25, -.12, 'point', 0, 'front', undefined, 1] };
  S(6, ...Sp('sta_p2'), k => { k.mood('spannung'); k.weg([0, .7, 'lin']); chef(k, { emo: 'smug' }); reihe(k, i => ({ welt: [-.6, .55 + 1.1 * i + (i === 3 ? -.12 : i === 4 ? .24 : 0)] })); k.sfx('wind', .1, .3); k.sfx('bell', .3, .2); });
  S([6, 'Acht'], ...Sp('sta_s1'), k => { k.weg([0, .9, 'lin']); chef(k, { emo: 'smug' }); reihe(k); k.sfx('heart', .2, .6); k.sfx('heart', .95, .6); });
  // 19 Einatmen. Los!
  S([6, 'der'], ...Sp('s2'), k => { const w = k.l(7); k.weg([0, .5, 'aus']); chef(k, { emo: [[0, 'smug'], [w - .05, 'determined']], pitch: [[0, 0], [w - .1, -.25, 'io'], [w + .05, .1, 'out']], arms: [[0, 'down'], [.2, HOCH]], dy: k.kf([[0, 0], [w - .1, -14, 'io'], [w + .1, 0, 'out']]), db: 140, ring: { zeiten: [w + .02, w + .24, w + .46] } }); reihe(k); k.sfx('bass_drop', w, .9); k.shake(w, .7, 11); });
  // 20 Der Ring rollt durch, keiner ruehrt sich
  S([7, 'Los'], Sp('sta_s1')[0], { ...Sp('sta_s1')[1], off: .55 }, k => { k.weg(1); const w = k.l(7); knall(k, -1.5, 4.4, 1.9, 140, [w + .02, w + .24, w + .46], { weit: 7, dauer: 1.0, r: .3, m: 4 }); chef(k, { emo: 'determined', arms: HOCH }); reihe(k, i => ({ emo: 'surprised', lean: 22 })); k.shake(0, .35, 8); k.sfx('rumble', 0, .5); });
  // 21 Der Blick kuendigt an
  S(8, ...Sp('s2'), k => { k.weg([.5, .8, 'lin']); k.mood('froehlich'); const w = k.w('laufen'); chef(k, { emo: [[0, 'smug'], [w + .35, 'neutral']], arms: HOCH, look: [[0, .7, 0], [w, .7, 0], [w + .12, 0, .1], [w + .45, 0, .1], [w + .57, -.9, 0]], kopf: [[0, 0], [w + .5, 0], [w + .85, -40, 'io']] });
    if (k.t < .5) laeufer(k, 5, { welt: [[0, -1.35, 6.3], [.5, .75, 6.5, 'lin']], blick: 0, legs: 'run', arms: 'run', lean: 6, nah: undefined });
    laeufer(k, 4, { welt: [[0, 1.0, 6.3], [k.d, -7.6, 6.5, 'lin']], blick: 180, legs: 'run', arms: 'run', emo: 'determined', lean: 6, nah: undefined }); k.hopSfx(.05, k.d, 5); });
  // 22 In acht Richtungen: hohe, stille Totale
  const ZIEL = [-135, -90, -45, 0, 180, 45, 90, 135];
  S([8, 'In'], ...Sp('sta_p1'), k => { k.weg([0, .35, 'lin']); k.mood('pause'); const F = []; for (let i = 0; i < 8; i++) { const a = ZIEL[i] * Math.PI / 180, r = (i === 7 ? 3.9 : i === 4 ? 3.3 : 2.5) + 2.1 * k.t; F.push([4.4 + Math.sin(a) * r + (i === 4 ? 1.15 : 0), i, .2 + Math.cos(a) * r - (i === 7 ? .9 : 0)]); } F.push([4.4, -1]); F.sort((p, q) => q[0] - p[0]);
    for (const [y, i, x] of F) i < 0 ? chef(k, { emo: 'neutral', arms: HOCH }) : laeufer(k, i, { welt: [x, y], blick: ZIEL[i], legs: 'run', arms: 'run', freq: 2.5, phase: i * .13, lean: 6, nah: Math.abs(ZIEL[i]) > 100 || ZIEL[i] === 90 ? undefined : nummer(i + 1) }); k.sfx('wind', .1, .35); });
};
