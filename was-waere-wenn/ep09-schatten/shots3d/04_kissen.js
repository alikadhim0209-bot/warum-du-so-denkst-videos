// Folge 9, Kapitel 04: Dreizehn Kissen gegen den Sturz, das vierzehnte ist der Sturz.
// Eigene Fahrten: flur_e9a_wand und _wandnah (freie Stirnwand links = Schattenwand), flur_e9a_boden (von oben), e7_flur_e9a_vorn (die Reihe entlang), e7_flur_e9a_seite (quer zur Reihe), _spiegel (Blick zur Haustuer), _schraeg (Liegen und Schluss).
// Reihe: Kissen 1 liegt an der Haustuer, DU geht nach links (-x). Zwischen Nummer 13 und Nummer 14 ist ein Abstand; dort bleibt DU stehen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 4), { P, shape, line, rr, ell, smooth } = T, { Z, lerp } = H, gl = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const ZF = (at, f, fn, o = {}) => { const { weg, cam, mood, ...q } = o, set = /^e9a_(vorn|seite|spiegel|schraeg)$/.test(f) ? 'e7_flur' : 'flur'; S(at, set + '_a', { fahrt: set + '_' + f, ...q }, k => { k.weg(weg === undefined ? [0, Math.min(1, .25 * k.d), 'lin'] : weg); if (cam) k.cam(cam); if (mood) k.mood(mood); fn(k); }); };

  // ---------- Requisiten ----------
  P.reg('kissen_korb', (c, o) => { shape(c, smooth([[-96, -92], [-60, -142], [-6, -128], [10, -92]]), '#ffffff', { lw: 8, shW: 16 }); shape(c, smooth([[-6, -92], [16, -152], [74, -138], [100, -92]]), '#f0a8b8', { lw: 8, shW: 16 });
    shape(c, smooth([[-122, -92], [0, -84], [122, -92], [100, 0], [0, 8], [-100, 0]]), '#e0b070', { lw: 9, shW: 26 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const y = -66 + j * 24, x = -92 + i * 23 + (j % 2) * 10; if (Math.abs(x) < 100 - j * 6) line(c, [[x - 7, y], [x + 7, y]], 8, '#b98444'); } line(c, [[-122, -92], [0, -82], [122, -92]], 22, '#2a2140'); line(c, [[-120, -92], [0, -82], [120, -92]], 12, '#c9914c');
    shape(c, smooth([[26, -90], [84, -94], [80, -22], [56, -30], [34, -18]]), '#8fc3d8', { lw: 7, shW: 12 }); line(c, [[31, -44], [80, -46]], 6, '#ffffff'); });
  P.reg('kissen_uhr', (c, o) => { shape(c, ell(0, 0, 100), '#8a5a33', { lw: 9, shW: 14 }); shape(c, ell(0, 0, 82), '#fff8e6', { lw: 6, sh: false }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, [[Math.sin(a) * 72, -Math.cos(a) * 72], [Math.sin(a) * 60, -Math.cos(a) * 60]], i % 3 ? 4 : 8, '#2a2140'); } c.save(); c.scale(.8, .8); P.draw(c, 'e9_zeiger', { h: o.h, m: o.m }, 0); c.restore(); });
  // Kissen quer gesehen: schmal. q = Breite (1 = laengs)
  P.reg('kissen_eins', (c, o) => { c.save(); c.scale(o.q || 1, 1); if (o.rot14) c.rotate(o.rot14); if (o.i === 13) { shape(c, smooth([[-104, -6], [-112, -56], [-60, -64], [0, -68], [60, -64], [112, -56], [104, -6], [50, 1], [0, 3], [-50, 1]]), '#e2483d', { lw: 9, shW: 22 }); for (const x of [-60, -20, 20, 60]) line(c, [[x, -60], [x, -4]], 9, '#ffd9a0'); } else P.draw(c, 'e9_kissen', { i: o.i }, 0); c.restore(); });
  const px = i => i > 12 ? -1.72 : i < 3 ? 2.4 - i * .46 : 1.48 - (i - 2) * .268, STAND = -1.46;                       // Kissen i (0..13); STAND = hinter Nummer 13, vor Nummer 14
  const kissen = (k, x, y, i, o = {}) => k.prop('kissen_eins', { welt: [x, y], i, breit: .16, dick: .1, ...o });
  // n Stueck, ab = verschiebt die ganze Reihe (Kamera sieht sonst nicht hin), q = Breite, ohne = Nummern (ab 0), die fehlen
  const reihe = (k, n, { ab = 0, q = 1, y = .0, ohne = [], von = 0 } = {}) => { const L = []; for (let i = von; i < n; i++) if (!ohne.includes(i) && px(i) + ab < 2.62) L.push([px(i) + ab, y + (T.rnd(i) - .5) * .08, i]); L.map(e => [...e, k.p3(e[0], e[1], 0).z]).sort((a, b) => b[3] - a[3]).forEach(e => kissen(k, e[0], e[1], e[2], { q })); };

  // ---------- Schatten ----------
  const D1 = [-1.0, .5], WAND = [-1, -.12, -.11], HINTEN = [-.42, 1, -.22];
  const HOCH = { L: [.62, -.78, 'open', 0, 'mid'], R: [.62, -.78, 'open', 0, 'mid'] };
  const lang = z => { const { sp, B } = H.mass('du'); return { dims: { ...(sp.dims || {}), arm: B.arm.map(v => v * z) } }; };   // Umriss mit laengeren Armen: sonst verschwinden sie vor dem grossen Kopf
  // Beine im Umriss geschlossen: das flache Licht zieht sonst jeden Spalt zu hellen Laengslinien auf dem Boden
  const zu = (z = .44) => (c, i) => { const w = H.mass('du').B.tw * z; c.fillStyle = '#000000'; c.fillRect(i.hip[0] - w, i.hip[1] - 12, 2 * w, -i.hip[1] + 10); };
  const wand = (k, d, o) => H.schatten(k, d, { sonne: WAND, kraft: .78, weit: 6, extra: lang(1.35), front: zu(), ...o });
  const LIEST = { legs: 'stand', dreh: 80, ...H.POSE.liest };                                    // ruhiger Alltag: er liest
  const still = (k, d, so = HINTEN, o = {}) => H.schatten(k, d, { sonne: so, kraft: .72, weit: 6, ...LIEST, ...o });
  const label = (k, s, w, t0, t1) => { const q = k.p3(...w); k.text(s, { at: [q.x, q.y], size: 92, color: '#2b46c8', ink: '#ffffff', stroke: 20, t0, t1, style: 'pop', font: 'Lilita' }); };

  // 1 DU schaut zur Wand, dort steht sein Schatten. Er reisst die Arme hoch, DU hat die Haende in der Tasche
  ZF(1, 'e9a_wand', k => { const t = k.w('beide') - .15; label(k, '17:05', [-2.9, -.62, 1.62], .35, 1.75); const d = H.du(k, D1, -75, { arms: H.TASCHEN, look: [-.8, .15], pitch: .05, emo: [[0, 'neutral'], [t + .35, 'curious']] }); wand(k, d, { front: zu(k.t < t ? .82 : .44), legs: 'stand', dreh: 180, arms: [[0, 'down'], [t, HOCH]], dy: [[0, 0], [t, 0], [t + .15, -40, 'out'], [t + .32, 0, 'in']] }); k.sfx('swish', t, .35); }, { weg: [0, .8, 'lin'], mood: 'froehlich' });
  // 2 ... kippt um wie ein Brett und liegt auf der Nase
  const PLATT = { L: H.F(.1, -.2, 1.0, 'open'), R: H.F(.1, .05, 1.0, 'open') }, STRECK = { L: H.F(.1, -.9, .5, 'open'), R: H.F(.1, -.78, .66, 'open') };   // erst nach vorn, am Boden ueber den Kopf gestreckt
  ZF([1, 'fällt'], 'e9a_wandnah', k => { const t = .25, F0 = [-.95, .62], so = [-1, -.3, -.05];
    k.draw(c => { const a = gl((k.t - t - .24) / .14); if (a <= 0) return; const e = H.treffer(k, [F0[0], F0[1], .12], [-1, -.02, -.03]) || [-2.95, .56, 0], P0 = [[F0[0] + .1, F0[1] - .16, 0], [e[0], e[1] - .3, 0], [e[0], e[1] - .3, .2], [e[0], e[1] - .06, .2], [e[0], e[1] - .06, 0], [F0[0], F0[1] + .1, 0]].map(q => k.p3(...q)); c.save(); c.globalAlpha *= a * .78; c.beginPath(); P0.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fillStyle = 'rgb(30,46,124)'; c.fill(); c.restore(); });
    const d = H.du(k, F0, -80, { arms: H.TASCHEN, look: [-.8, .5], pitch: .2, emo: [[0, 'curious'], [t + .5, 'worried']] }); H.schatten(k, d, { sonne: so, kraft: .8, weit: 6, extra: lang(lerp(1.35, 2.3, gl((k.t - t - .1) / .3))), legs: 'stand', dreh: -90, arms: [[0, PLATT], [t + .16, { L: H.F(.1, -1, .1, 'open'), R: H.F(.1, -.97, .26, 'open') }]], dy: [[0, 0], [t, 0], [t + .42, -.1 * k.p3(-.95, .62, 0).ppm, 'in']], rot: [[0, 0], [t, 0], [t + .42, -82, 'in'], [t + .52, -76], [t + .62, -82]] }); k.sfx('thud', t + .42, .25); }, { weg: [.1, .5, 'lin'] });
  // 3 Nicht mit mir
  Z(2, 'FL.n2', k => { const d = H.du(k, [.5, .25], [[0, -80], [.35, -80], [.95, -48]], { arms: [[0, 'down'], [.2, 'crossed']], emo: 'determined', look: [0, .1], pitch: 0 }); still(k, d, [-1, .12, -.14]); }, { weg: [.1, .4, 'lin'] });
  // 4 Ein Turm Kissen auf zwei Beinen
  ZF(3, 'e9a_seite', k => { const e = k.d + .3, x = 2.0 - 1.9 * k.t / e, d = H.du(k, [[0, 2.0, .3], [e, .1, .3, 'lin']], 180, { legs: 'walk', arms: H.BEIDE(.62, .8), look: [0, 0], pitch: 0 }); k.prop('e9_kissenturm', { welt: [x - .32, .26], hoch: .52 + .02 * Math.abs(Math.sin(k.t * 9)), n: 8, s: 1.1, schatten: 0 }); H.ente(k, [[0, 2.75, .2], [e, .85, .2, 'lin']], 180); still(k, d, HINTEN, { ...H.POSE.sitzt, dreh: 80 }); }, { weg: [.78, .42, 'lin'] });
  // 5 Zeitraffer: Kissen fuer Kissen auf uns zu, die Ente wird mitgeschoben. Am Ende liegt die ganze Reihe
  ZF([3, 'polsterst'], 'e9a_vorn', k => { const e = Math.max(.5, k.w('Vierzehn') - .1), fertig = k.t >= e, n = Math.min(14, 1 + Math.floor(k.t / e * 13.99)), i = n - 1;
    const d = H.du(k, [fertig ? -.5 : Math.max(-.5, px(i) + .6), .78], 195, fertig ? { arms: 'hips', emo: 'proud', look: [0, .2], pitch: .05 } : { legs: 'crouch', arms: H.BEIDE(.8, .7), emo: 'determined', noblink: true, look: [0, .7] }); reihe(k, n, { ab: .5 }); H.ente(k, [px(i) + .5, .0, .15], 200, { mode: 'sitzt', schatten: 0 });
    still(k, d, [.3, -.95, -.5]); for (const j of [1, 5, 9, 13]) k.sfx('plopp', j / 14 * e, .2); k.sfx('tock', e + .02, .3); H.einblend(k, '14', e + .02, 1.1); }, { weg: [.2, .8, 'lin'] });
  // 6 DU guckt zum ersten Mal in die Kamera
  Z(4, 'FL.n2', k => { const t1 = Math.min(1.25, k.d - .25); const d = H.du(k, [[0, .2, .5], [.15, .2, .5], [t1, .75, -.5, 'io']], [[0, -100], [.15, -100], [.75, -56]], { legs: [[0, 'walk'], [t1, 'stand']], look: [[0, 0, .5], [.5, 0, 0]], pitch: 0, emo: [[0, 'neutral'], [.7, 'smile']] }); still(k, d, [-1, .12, -.14]); reihe(k, 14, { von: 11 }); }, { weg: .5, mood: 'ruhig' });
  // 7 Wink mal! DU winkt, der Schatten sitzt gemuetlich da und liest, Ruecken zu DU
  const NEBEN = [-1.0, .52], rest = k => reihe(k, 14, { von: 10 });
  ZF([4, 'Wink'], 'e9a_wand', k => { rest(k); const a = gl((k.t - .15) / .3), d = H.du(k, NEBEN, -28, { arms: k.t < .15 ? 'down' : { L: [.18, .93, 'relax'], R: [lerp(.18, .72 + .1 * Math.sin(k.t * 11), a), lerp(.93, -.62, a), 'open', 0, 'mid'], k: 1 }, look: [[0, 0, 0], [k.d * .45, 0, 0], [k.d * .55, -.9, .1], [k.d * .8, -.9, .1], [k.d * .9, 0, 0]], pitch: 0, emo: [[0, 'smile'], [k.d * .6, 'curious'], [k.d * .92, 'deadpan']] });
    wand(k, d, { sonne: [-1, -.2, -.04], extra: {}, legs: 'sit', seat: 150, dreh: -90, arms: H.BEIDE(.42, 1.0), pitch: [[0, .3], [k.d * .6, .3], [k.d * .7, .15], [k.d * .85, .3]], front: (c, i) => { const { U } = H.mass('du'), h = i.aL.h, b = Math.max(0, Math.sin((k.t - .7) * 4)); c.save(); c.translate(h[0] - 6 * U, h[1]); c.scale(U * 1.5, U * 1.5); const seite = (w, l) => { c.save(); c.rotate(w); shape(c, rr(-13, -l, 26, l + 6, 8), '#22287a', { lw: 6, sh: false }); c.restore(); }; seite(-1.0, 165); seite(.12, 165); if (b > .02) seite(lerp(.12, -1.0, b), 140); shape(c, ell(0, 0, 24), '#22287a', { lw: 6, sh: false }); c.restore(); } }); }, { weg: [0, .55, 'lin'] });
  // 8 DU zeigt nach unten in die Kommentare, der Schatten nach oben
  ZF(5, 'e9a_wand', k => { rest(k); const t = Math.min(k.w('unten') - .2, k.d - .8); const d = H.du(k, NEBEN, -28, { arms: [[0, 'down'], [Math.max(.2, t), { L: [.18, .93, 'relax'], R: [.42, .85, 'point', 0, 'front'] }]], look: [0, 0], pitch: 0, emo: 'smile' }); wand(k, d, { front: zu(.82), legs: 'stand', dreh: 180, arms: [[0, 'down'], [Math.max(.35, t + .1), { L: [.18, .93, 'relax'], R: [.68, -.73, 'pointup', 0, 'mid'] }]] }); k.sfx('click', Math.max(.2, t), .2); }, { weg: .55, cam: [860, 560, 1.18] });
  // 9 Die Ente und ihr ganz normaler Schatten nicken sich zu
  Z([5, 'stattdessen'], 'FL.reihe', k => { const n = Math.max(0, Math.sin(k.t * 7)); k.prop('e9_ente', { welt: [.36, 1.22], blick: 180, mode: 'steht', rot: -n * 13, s: 1.25, breit: .13, dick: .1, umriss: { sonne: [-.8, .8, -.06], karte: false, rgb: [58, 22, 34], kraft: .66, weit: 3, kante: 1.6 } }); reihe(k, 14, { q: .36 }); }, { weg: .42, cam: [960, 680, 1.2] });
  // 10 Fuenf nach fuenf: DU steht vor der Reihe, sie fuehrt genau auf uns zu
  ZF(6, 'e9a_spiegel', k => { k.prop('kissen_uhr', { welt: [3.02, -.66, 2.42], h: 17, m: 5, s: 1.3, schatten: 0 }); const t = Math.max(.3, k.w('steigst') - .1), d = H.du(k, [[0, 2.9, .1], [t, 2.9, .1], [k.d + .2, 2.66, .1, 'lin']], 180, { legs: [[0, 'stand'], [t, 'walk']], arms: [[0, H.TASCHEN], [t, 'walk']], look: [0, .4], emo: 'determined' }); reihe(k, 14); still(k, d, [-.35, -.9, -.5], { ...H.POSE.sitzt, dreh: 80 }); k.sfx('tick', .2, .15); k.sfx('tick', .7, .15); }, { weg: [.2, .6, 'lin'], mood: 'froehlich' });
  // Schritt ueber Kissen: von Luecke zu Luecke, Knie hoch. t0..t0+dt je Schritt
  const luecke = i => i < 0 ? 2.72 : i > 11 ? STAND : (px(i) + px(i + 1)) / 2, steigt = (k, i0, n, t0, dt, o = {}) => { const u = (k.t - t0) / dt, j = Math.min(n, Math.max(0, Math.floor(u))), v = j >= n || u < 0 ? 0 : u - j, x = j >= n ? luecke(i0 + n - 1) : lerp(luecke(i0 + j - 1), luecke(i0 + j), gl(v)), auf = v > 0 && v < .82; return H.du(k, [x, .16], 180, { legs: auf ? (j % 2 ? 'onelegL' : 'high') : 'stand', arms: { L: [.55, .35 + .12 * Math.sin(k.t * 9), 'open', 0, 'mid'], R: [.55, .35 - .12 * Math.sin(k.t * 9), 'open', 0, 'mid'], k: 1 }, emo: 'determined', dy: -Math.sin(Math.PI * v) * 62, look: [0, .8], pitch: .3, ...o }); };
  // 11 Grosser Schritt ueber Kissen eins
  ZF([6, 'erste'], 'e9a_seite', k => { const d = steigt(k, 0, 1, .15, Math.max(.45, Math.min(.85, k.d - .4))); reihe(k, 14, { q: .36 }); still(k, d); k.sfx('hop', .5, .2); }, { weg: [.98, .9, 'lin'], cam: [960, 560, 1.05] });
  // 12 Ueber zwei, drei, vier: immer schneller, die Kamera geht mit
  ZF([6, 'zweite'], 'e9a_seite', k => { const n = 6, d = steigt(k, 1, n, .08, (k.d - .05) / n); reihe(k, 14, { q: .36 }); still(k, d); k.sfx('hop', .25, .25); k.sfx('hop', .6, .25); }, { weg: [.88, .52, 'lin'] });
  // 13 Der dreizehnte: geschafft. Blick zu uns; Nummer vierzehn liegt da
  ZF([6, 'dreizehnten'], 'e9a_seite', k => { const t = .5, d = steigt(k, 12, 1, .08, .42, k.t > t ? { emo: 'smile', arms: [[0, 'down'], [t, 'down'], [t + .2, 'hips']], look: [.2, 0], pitch: 0, kopf: [[0, 0], [t, 0], [t + .4, 55]] } : {}); reihe(k, 14, { q: .36 }); still(k, d); k.sfx('hop', .4, .2); }, { weg: [.16, .08, 'lin'] });
  // 14 Beide Arme hoch, genau wie der Schatten. Vor DU liegt noch eins
  ZF([6, 'Arme'], 'e9a_vorn', k => { const t = .12, d = H.du(k, [-.8, .02], 200, { arms: [[0, 'down'], [t, HOCH]], look: [0, -.1], pitch: 0, emo: 'happy', noblink: true }); H.einrasten(k, d, t + .3); reihe(k, 13, { ab: .7 }); kissen(k, -1.22, .0, 13, { rot14: .1 }); still(k, d, [.6, .75, -.4]); k.sfx('tada', t + .3, .1); }, { weg: .6 });
  // 15 Es waren vierzehn: noch ein jubelnder Schritt nach vorn, der Schuh bleibt haengen, DU kippt wie der Schatten auf die Nase
  const TIEF = (k, x, y) => .17 * k.p3(x, y, 0).ppm;                                       // liegend: Sohlen und Gesicht auf den Boden
  const AB = .9, STEHT = STAND + AB + .06, FX = STAND + AB - .2, V14 = [px(13) + AB - .08, -.05];
  const vierzehn = (k, u = 1, q = .55) => kissen(k, V14[0] + .1 * (1 - u), V14[1], 13, { q, rot14: -.22 * u });   // liegt ab hier ueber alle Schnitte gleich
  const VORN = [.76, -.7, -.78];                                                            // auf die freien Dielen vorn
  // DUs Schatten ist schon weiter: er steht wieder und reibt sich die Nase
  const nase = (k, so = [-1.55, 1, -.27]) => H.schatten(k, [STEHT, .3], { sonne: so, kraft: .76, weit: 6, legs: 'stand', dreh: -80, pitch: .12, extra: lang(1.3), arms: { L: [.18, .93, 'relax'], R: H.F(-.04 + .07 * Math.sin(k.t * 13), -.34, .95, 'fist'), k: 1 } });
  ZF(7, 'e9a_seite', k => { const t = .3, x = lerp(STEHT, FX, gl(k.t / t)), u = gl((k.t - t) / .12), q = Math.min(1, Math.max(0, (k.t - t - .05) / .42));
    H.du(k, [x, .06], 180, { legs: k.t < t - .02 ? [[0, 'stand'], [.06, 'high']] : 'stand', arms: [[0, HOCH], [t + .08, STRECK]], look: [0, 0], pitch: 0, noblink: true, emo: [[0, 'happy'], [t + .05, 'surprised']], rot: -82 * q * q, dy: k.t < t ? -Math.sin(Math.PI * k.t / t) * 40 : TIEF(k, x, .06) * q * q });
    reihe(k, 13, { ab: AB, q: .42 }); vierzehn(k, u); nase(k); k.sfx('bigthud', t + .47, .5); }, { weg: .33, cam: [930, 560, 1.04], mood: 'keine' });
  // 16 DU liegt am Ende der Reihe, der Schatten steht schon wieder. Halten
  const liegt = (k, y = .06) => H.du(k, [FX, y], undefined, { legs: 'stand', arms: STRECK, dreh: -90, rot: -82, dy: TIEF(k, FX, y), look: [0, 0], pitch: 0, noblink: true, emo: 'ko' });
  const ENTE = px(11) + AB, sitzt = (k, z = .15) => H.ente(k, [ENTE, -.03, z], -60, { mode: 'sitzt', schatten: 0 });
  ZF(7, 'e9a_schraeg', k => { nase(k, VORN); liegt(k); reihe(k, 13, { ab: AB, q: .8 }); vierzehn(k, 1, .7); sitzt(k); }, { off: .92, weg: [.1, .4, 'lin'] });
  // 17 Mama steigt mit dem Waeschekorb ueber DUs Beine, ohne hinzugucken
  const korb = (k, m, s = 1) => k.draw(c => { c.save(); c.translate((m.handL[0] + m.handR[0]) / 2, (m.handL[1] + m.handR[1]) / 2 + 20 * m.ppm / 400); const z = m.ppm / 400 * s; c.scale(z, z); P.draw(c, 'kissen_korb', {}, 0); c.restore(); });
  ZF(8, 'e9a_seite', k => { const e = k.d + .1, u = k.t / e, h = gl((u - .15) / .2) * gl((.95 - u) / .2), mama = () => { const m = H.A(k, 'mama', [lerp(FX - .12, FX - .3, u), lerp(1.25, .24, u)], -100, { legs: u > .15 && u < .8 ? 'high' : 'stand', arms: H.BEIDE(.5, .7), look: [0, -.1], emo: 'neutral', dy: -h * 40 }); korb(k, m, 1.1); };
    nase(k); if (u < .5) mama(); liegt(k, .55); if (u >= .5) mama(); reihe(k, 13, { ab: AB, q: .42 }); vierzehn(k); sitzt(k); }, { weg: .36 });
  // 18 Mama nimmt ein Kissen, die Ente bleibt sitzen, wo sie war
  ZF([8, 'räumst'], 'e9a_schraeg', k => { const t = .5; nase(k, VORN); k.prop('kissen_korb', { welt: [ENTE - .3, .95], s: 1.1, breit: .3 }); liegt(k);
    const m = H.A(k, 'mama', [ENTE + .42, .42], [[0, 200], [t + .3, 200], [t + .8, 232]], { legs: [[0, 'crouch'], [t + .08, 'stand']], lean: [[0, -34], [t, -34], [t + .45, 0]], arms: [[0, { L: H.F(-.05, .92, .55), R: H.F(-.05, .92, .55) }], [t + .05, H.BEIDE(.5, .72)]], look: [[0, 0, .5], [t + .7, 0, .1], [t + .95, -.4, .9]] });
    reihe(k, 13, { ab: AB, q: .8, ohne: [11] }); vierzehn(k, 1, .7);
    k.draw(c => { const a = k.p3(ENTE, 0, 0), hx = (m.handL[0] + m.handR[0]) / 2, hy = (m.handL[1] + m.handR[1]) / 2, z = m.ppm / 400, e = gl((k.t - t) / .2); c.save(); c.translate(lerp(a.x, hx, e), lerp(a.y, hy + 34 * z, e)); c.scale(z, z); P.draw(c, 'kissen_eins', { i: 11, q: lerp(.8, 1, e) }, 0); c.restore(); });
    H.ente(k, [[0, ENTE, -.03, .15], [t + .42, ENTE, -.03, .15], [t + .54, ENTE, -.03, 0, 'in']], -60, { mode: 'sitzt', schatten: 0 }); k.sfx('plopp', t + .52, .2); }, { weg: [.4, .8, 'lin'] });
};
