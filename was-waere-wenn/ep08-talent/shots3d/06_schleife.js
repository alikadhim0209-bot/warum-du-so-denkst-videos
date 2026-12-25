// Kapitel 6 "schleife": Weitsprung wird Geschenkpapier, Liegestuetze ohne Stuetze, Edda misst zwei Meter vierzig.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 6), { Z, A, RE, LI, PL } = H, { P, line, col, kf, clamp } = T, D = Math.PI / 180;
  const RUHT = [.18, .93, 'relax'], BP = PL.SP.BRANDT.welt, EP = PL.SP.EDDA.welt, LILA = '#a66be0';
  P.reg('e8a_pflock', c => { line(c, [[0, 0], [0, -400]], 30); line(c, [[0, 0], [0, -400]], 18, '#f28a2a'); });
  const brandt = (k, o = {}, b = -60) => A(k, 'brandt', BP, b, { grau: 1, talk: undefined, ...o });
  const du = (k, w, b, o = {}) => A(k, 'du14', w, b, { leucht: 'brandt', ...o });
  // auch die linke Hand glimmt nicht: nur die rechte hat das Talent bekommen
  P.reg('e8a_heftauf', (c, o) => { const { shape, poly } = T; shape(c, poly([[-104, -46], [0, -36], [104, -46], [112, 46], [0, 58], [-112, 46]]), '#3c5a9a', { lw: 6, shW: 8 }); shape(c, poly([[-96, -46], [0, -36], [0, 48], [-102, 38]]), '#fffdf4', { lw: 4, sh: false }); shape(c, poly([[0, -36], [96, -46], [102, 38], [0, 48]]), '#fffdf4', { lw: 4, sh: false });
    for (let i = 0; i < 4; i++) line(c, [[-14, -24 + i * 17], [-84, -31 + i * 17]], 3, '#8fa9d8'); const u = clamp(o.u === undefined ? 1 : o.u); if (u > 0) { c.save(); c.beginPath(); c.rect(4, -60, 98 * u, 120); c.clip(); H.tx(c, '2,40', 45, 4, 38, '#2a2140', { rot: -4 }); c.restore(); } });
  // Edda schreibt 2,40: Heft offen, rechte Hand mit Stift darauf, linke haelt den Rand; u 0..1 schreibt, weg 0..1 Hand rutscht zur Seite
  P.reg('e8a_schreibt', (c, o) => { P.draw(c, 'e8a_heftauf', { u: o.u || 0 }, 0); const u = clamp(o.u || 0), w = clamp(o.weg || 0), x = H.lerp(12 + 84 * u, -52, w), y = H.lerp(8 + (u > 0 && u < 1 ? Math.sin(u * 40) * 9 : 0), 22, w), hx = x - 14, hy = y + 24, A0 = [-50, 150];
    line(c, [A0, [hx - 22, hy + 6]], 44); line(c, [A0, [hx - 22, hy + 6]], 32, '#8b90a0'); line(c, [[x, y], [x - 10, y - 44]], 14); line(c, [[x - 2, y - 8], [x - 10, y - 44]], 7, '#ffd23e'); T.hand(c, 'grip', hx, hy, -.1, 1, .8, '#7a4a2e'); T.hand(c, 'grip', 126, 20, Math.PI, -1, .8, '#7a4a2e'); });
  P.reg('e8a_stift', c => { line(c, [[0, 16], [0, -46]], 15); line(c, [[0, 16], [0, -46]], 8, '#ffd23e'); line(c, [[0, 16], [0, 24]], 6, '#2a2140'); });
  const beide = r => [(r.rechts[0] + r.links[0]) / 2, (r.rechts[1] + r.links[1]) / 2];
  const KLEBT = { L: [.0, .5, 'grip', 0, 'front', undefined, .72], R: [.0, .5, 'grip', 0, 'front', undefined, .72] };
  const paket = (k, r, art = 'knitter', o = {}) => { H.an(k, r, beide(r), 'e8_paket', { art, dy: 40, ...o }); if (art !== 'knitter') return;
    // zwei helle Klebestreifen halten Finger und Papier zusammen
    const s = r.ppm / 400, m = beide(r); k.draw(c => { for (const h of [r.rechts, r.links]) { const d = h[0] < m[0] ? 1 : -1; c.save(); c.translate(h[0] + d * 14 * s, h[1] - 4 * s); c.rotate(-d * .3); c.scale(s, s); T.shape(c, T.rr(-34, -9, 68, 18, 2), '#fff6c8', { lw: 4, sh: false }); c.restore(); } }); };
  // Ben huepft ab Zeile 6 hinten durchs Bild; ab = Weltzeit-Versatz
  const ben = (k, x0, v = .75) => k.prop('e8_eingepackt', { welt: [[0, x0, 7.6, 0], [k.d, x0 + v * k.d, 7.6, 0, 'lin']], dreh: 50, weit: 2 });

  // ---------- liegen und stuetzen ----------
  const mass = n => { const { sp, B } = H.mass(n), h = (sp.h || B.h) / T.unitsTall(B); return { bein: B.leg * h, sch: (B.leg + B.th * .9) * h, arm: (B.arm[0] + B.arm[1]) * h }; };
  const fleck = (k, x, y, l) => { const p = k.p3(x, y, .01); k.draw(c => { c.fillStyle = 'rgba(40,40,10,.34)'; c.beginPath(); c.ellipse(p.x, p.y, l * p.ppm, .13 * p.ppm, 0, 0, 7); c.fill(); }); };
  // u 0 steht .. 1 liegt; art 'stuetz' (Kopf rechts, pumpt mit takt) oder 'ruecken'; roll 0..1 vom Stuetz auf den Ruecken
  const lage = (k, n, [x, y], o = {}) => { const { u = 1, roll = 0, pump = 0, arms, ...q } = o, m = mass(n), a = (16 + 14 * pump) * (1 - roll), hoch = m.sch * Math.sin(a * D) + .1, rot = u * (90 - a), hz = H.lerp(m.bein, m.bein * Math.sin(a * D) + .13 + .05 * roll, u);
    if (u > .5) fleck(k, x + .1, y, .75); const v = clamp(hoch / m.arm, .3, .96), st = [.05, .12 + .5 * (1 - pump), 'palm', 0, 'front', undefined, v];
    return A(k, n, [x, y, hz - m.bein], undefined, { dreh: 90 - 180 * roll, rot, talk: false, schatten: u < .5 ? 1 : 0, dick: 1, unten: 1.6, arms: arms || (u > .5 ? { L: st, R: st } : 'down'), emo: 'strain', ...q }); };
  const KOPF = { L: [.1, -.55, 'relax', 0, 'back', undefined, -.2], R: [.1, -.55, 'relax', 0, 'back', undefined, -.2] };
  const FERN = [['mit1s', -5.0, 4.6], ['mit3s', -3.4, 3.5], ['mit4s', -3.7, 5.0], ['mit6s', 3.4, 6.4], ['mit7s', 4.8, 4.0], ['mit8s', 5.7, 5.1], ['mit9s', 4.4, 6.1]], NAH = [['mit2s', -2.0, 4.1], ['mit5s', -.6, 5.4], ['kind1s', -1.35, 3.35]];
  const fern = (k, t = -9) => FERN.map((e, i) => ({ y: e[2], fn: () => lage(k, e[0], [e[1], e[2]], { u: T.EASE.in(clamp((k.t - t - i * .03) / .3)), pump: k.t < t + .5 ? 1 : .5 + .5 * Math.cos(k.t * 4.4) }) }));
  const steher = (k, L, o = {}) => L.map((e, i) => ({ y: e[2], fn: () => A(k, e[0], [e[1], e[2]], -80 + (i * 37 % 40), { talk: false, emo: ['smile', 'neutral', 'curious'][i % 3], arms: ['down', 'back', 'hips'][i % 3], phase: i, ...o }) }));
  const liegt = (k, e, o = {}) => ({ y: e[2], fn: () => lage(k, e[0], [e[1], e[2]], { roll: 1, emo: 'doest', arms: KOPF, ...o }) });
  const male = L => L.sort((a, b) => b.y - a.y).forEach(e => e.fn());
  const eigen = (y, fn) => ({ y, fn });

  // ---------- Z1, Z2: Haendedruck ----------
  Z(1, 'SP.tot', k => { male([...steher(k, [...FERN.slice(0, 4), ...NAH].map(([n], i) => [n, -4.6 + (i % 4) * 1.15 + (i > 3 ? .5 : 0), i > 3 ? 5.4 : 4.3])), eigen(BP[1], () => A(k, 'brandt', BP, -140, { emo: 'proud', arms: 'hips', talk: false })), eigen(3.0, () => A(k, 'du14', [1.35, 3.0], 175)), eigen(4.35, () => A(k, 'edda', [3.0, 4.2], -120, { arms: H.TASCHEN }))]); k.sfx('whistle', .1, .3); H.einblend(k, 'DIENSTAG'); }, { mood: 'froehlich' });
  Z([1, 'Herr'], 'SP.brandt', k => { const t = Math.max(.9, k.w('Weitsprung') - .5), h = x => x > t && x < t + .4 ? Math.sin((x - t) / .4 * Math.PI) * .1 : 0; k.sfx('hop', t, .4);
    male(steher(k, [['mit3s', -2.6, 5.6]])); A(k, 'brandt', BP, [[0, -70], [t - .4, -70], [t - .1, -45]], { dy: -h(k.t) * 420, emo: [[0, 'proud'], [t - .3, 'determined'], [t + .5, 'proud']], arms: [[0, 'hips'], [t - .35, 'balance'], [t + .5, 'hips']], squash: [[t - .3, 0], [t - .05, .1], [t + .05, -.03], [t + .4, .08], [t + .6, 0]], talk: false, look: [[0, -.3, -.2], [t + .6, .3, -.1]] }); }, { cam: [920, 540, 1.08] });
  Z([1, 'Du'], 'SP.brandt', k => { male(steher(k, [['mit3s', -2.6, 5.6]])); H.paar(k, ['brandt', [0, 3.2], 0, { emo: 'proud', talk: false }], ['du14', [1.15, 3.15], 180, { emo: [[0, 'smile'], [1.1, 'happy']] }], { talent: 'brandt', t: .3, los: 99 }); }, { weg: .4 });
  Z(2, 'SP.brandt', k => { male(steher(k, [['mit3s', -2.6, 5.6]])); A(k, 'brandt', [.05, 3.3], -80, { grau: 1, emo: [[0, 'smile'], [.8, 'curious']], look: [[0, .5, 0], [.8, -.1, .7]], arms: 'down', talk: false }); du(k, [1.05, 3.1], -100, { emo: [[0, 'neutral'], [.4, 'doest']], squash: [[.2, 0], [.8, .035]], look: [[0, -.3, .3], [.7, .1, 0]], arms: 'down' }); }, { mood: 'ruhig', weg: [.4, .8, 'lin'], cam: [1060, 560, 1.12] });

  // ---------- Z3: Anlauf ----------
  const BAND = [[-1.3, 2.85, .82], [1.0, 2.85, .82]];
  const pfloecke = k => BAND.forEach(p => k.prop('e8a_pflock', { welt: [p[0], p[1], 0] }));
  Z(3, 'SP.lauf', k => { du(k, [[0, -5.5, 2.1, .015], [k.d, -2.55, 2.1, .015, 'lin']], undefined, { dreh: 76, legs: 'run', arms: 'run', emo: 'determined', look: [.3, 0], lean: 6 }); k.sfx('drum', 0, .3); }, { mood: 'froehlich', weg: [0, .5, 'lin'], cam: [930, 520, 1.05] });
  Z([3, 'Deine'], 'SP.lauf', k => { const t = Math.max(.35, k.w('nehmen') - .25), e = t + .75; pfloecke(k); let r;
    const GREIF = { [RE]: [.05, .12, 'grip', 0, 'back', undefined, -.92], [LI]: [.05, .2, 'grip', 0, 'back', undefined, -.92] };
    const lauf = q => du(k, [[0, -1.7, 2.35, .015], [t, .05, 2.35, .015, 'lin'], [t + .4, .45, 2.35, .015, 'out']], undefined, { dreh: [[0, 76], [e, 76], [e + .4, 20]], legs: [[0, 'run'], [t + .55, 'stand']], freq: 2.6, arms: [[0, 'run'], [t - .12, GREIF], [e + .2, H.BEIDE(.42, .8)]], lean: [[0, 6], [t, 4], [t + .3, -20], [e + .2, 0]], emo: [[0, 'determined'], [t + .1, 'surprised'], [e + .35, 'curious']], look: [[t, .3, 0], [t + .2, -.6, .2], [e + .3, 0, .8]], ...q }); r = lauf({ schatten: k.t < e + .06 ? 0 : 1 });
    k.sfx('brake', t, .3); k.sfx('zip', e, .4);
    const h = beide(r), a = k.p3(...BAND[0]), b = k.p3(...BAND[1]), u = clamp((k.t - t) / .12), v = clamp((k.t - e) / .25), m = [H.lerp((a.x + b.x) / 2, h[0], u), H.lerp((a.y + b.y) / 2 + 12, h[1], u)];
    k.draw((c, x) => { const zug = (p, q) => { const n = 24, L = []; for (let i = 0; i <= n; i++) { const s = i / n; L.push([H.lerp(p[0], q[0], s), H.lerp(p[1], q[1], s) + Math.sin(s * Math.PI) * (v > 0 ? 60 * v : 6) + Math.sin(i + x * 6) * 3]); } const w = .07 * a.ppm; line(c, L, w + 6, '#2a1468'); line(c, L, w, '#ffffff'); c.save(); c.setLineDash([.12 * a.ppm, .12 * a.ppm]); c.lineCap = 'butt'; c.beginPath(); L.forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); c.lineWidth = w; c.strokeStyle = col(H.ROT); c.stroke(); c.restore(); };
      const g = clamp((v - .05) / .95); zug([H.lerp(a.x, m[0] - 90, g), H.lerp(a.y, m[1] + 150, g)], m); zug(m, [H.lerp(b.x, m[0] + 100, g), H.lerp(b.y, m[1] + 170, g)]); }); if (k.t < e + .06) lauf({}); /* Band liegt hinter DU, bis es vorn in den Haenden haengt */ }, { weg: [.84, .9, 'lin'], cam: [930, 520, 1.05] });

  // ---------- Z4, Z5: alles mit Schleife ----------
  Z(4, 'SP.brandt', k => { const v = .35, W = { L: [-.12, .66, 'grip', 0, 'back', undefined, -.5], R: [-.12, .66, 'grip', 0, 'back', undefined, -.5] }; let r;
    male(steher(k, [['mit3s', -2.6, 5.6]])); if (k.t >= v + .2) { const q = k.p3(BP[0] + .34, BP[1] + .05, .82); k.draw(c => { c.save(); c.translate(q.x, q.y); c.scale(q.ppm / 400, q.ppm / 400); P.draw(c, 'e8_paket', { art: 'glatt' }, 0); c.restore(); }); }
    r = brandt(k, { emo: [[0, 'curious'], [.2, 'shocked'], [.85, 'awkward']], arms: [[0, KLEBT], [v, W]], look: [[0, 0, .7], [.2, .6, 0], [.85, -.6, -.2]], talk: false }, -80); if (k.t < v + .2) paket(k, r, 'glatt'); k.sfx('gasp', .15, .25); }, { cam: [900, 520, 1.12] });
  H.bild([4, 'Geschenke'], k => { H.voll(k, 'e8_basteln', { art: 'schleife', u: [[0, .05], [Math.max(.9, k.d - .5), 1, 'lin']] }); k.sfx('paper', .1, .4); k.sfx('tada', Math.max(.9, k.d - .5), .25); });
  Z(5, 'SP.band', k => { const um = .24; if (k.t < um) k.prop('e8_ball', { welt: [1.45, 3.55, 0], hoch: .2, s: 1.8, weit: 2 }); else k.prop('e8_paket', { art: 'glatt', f: '#f4f6ff', welt: [1.45, 3.55, 0], s: [[um, 1.3], [um + .12, 1.85], [um + .22, 1.7]], weit: 2 }); k.sfx('zip', um - .05, .4); k.cam([[0, 960, 480, 1.08], [k.d, 960, 480, 1.18, 'lin']]); });
  const torSchleife = (k, t = -1) => { H.band(k, [-5.5, 6.95, .1], [-2.5, 6.95, 1.45], { durch: 0, breit: .16 }); H.band(k, [-5.5, 6.95, 1.45], [-2.5, 6.95, .1], { durch: 0, breit: .16 }); k.prop('e8_schleife', { welt: [-4, 6.9, 0], hoch: 1.0, gr: 4, s: t < 0 ? 4.2 : [[t, 0], [t + .16, 4.6], [t + .28, 4.2]], schatten: 0, weit: 6, gross: 6, unten: 2 }); };
  Z([5, 'Das'], 'SP.tot', k => { torSchleife(k, .05); k.sfx('zip', .05, .4); k.cam([[0, 640, 520, 1.12], [k.d, 600, 520, 1.2, 'lin']]); }, { weg: .5 });
  Z([5, 'Ben'], 'SP.klasse', k => { const s = Math.max(.6, k.w('Alles')); torSchleife(k); const DW = [-.15, 3.05, 0]; k.sfx('zip', .05, .4); k.sfx('squeak', .5, .3); k.sfx('pop', s + .25, .4);
    A(k, 'ben', [-1.25, 3.0], -85, { sp: { schleife: [[0, 0]] && H.back(clamp((k.t - s - .25) / .2)) * (k.t > s + .25 ? 1 : 0) }, emo: [[0, 'surprised'], [.7, 'awkward'], [s + .4, 'deadpan']], look: [[0, -.6, 0], [.5, .7, 0], [s + .2, 0, -.8], [s + .8, .6, 0]], talk: false });
    du(k, DW, 170, { arms: [[0, H.BEIDE(.3, .8)], [s - .1, { [RE]: [-.1, -.5, 'open', 0, 'front', undefined, .75], [LI]: [-.1, -.42, 'open', 0, 'front', undefined, .75] }], [s + .55, 'hips']], emo: [[0, 'determined'], [s + .5, 'proud']], tilt: [[s + .55, 0], [s + .9, -8]], look: [[0, 0, 0], [s, 0, -.4], [s + .6, 0, -.1]] }); }, { weg: [.5, .75, 'lin'], cam: [980, 580, 1.2] });

  // ---------- Z6 bis Z8: Liegestuetze ----------
  Z(6, 'SP.brandt', k => { const t = k.w('Liegestütze'); torSchleife(k); ben(k, -1.4); male(steher(k, [...FERN, ['mit2s', -2.65, 4.3], NAH[2]])); const r = brandt(k, { arms: KLEBT, emo: [[0, 'worried'], [t - .1, 'angry'], [t + .5, 'furious']], look: [[0, -.8, 0], [.5, .8, 0], [t - .1, 0, -.1]], lean: [[t - .15, 0], [t, 5]], pitch: [[t - .1, .05], [t, -.12]] }); paket(k, r); k.sfx('whistle', Math.max(.05, t - .2), .3); if (k.t > t) k.shake(t, .25, 5); }, { mood: 'pause', cam: [900, 520, 1.1] });
  Z([6, 'Alle'], 'SP.tot', k => { const t = .3; torSchleife(k); ben(k, 1.6); male([...fern(k, t), ...steher(k, NAH, { emo: 'doest', arms: 'down' }), eigen(BP[1], () => { const r = brandt(k, { arms: KLEBT, emo: 'furious' }); paket(k, r); }), eigen(3.0, () => du(k, [1.3, 3.0], 175, { arms: 'back', emo: 'awkward' }))]); k.sfx('thud', t + .28, .4); k.sfx('thud', t + .42, .3); k.sfx('hop', .9, .3); }, { cam: [960, 580, 1.12] });
  Z(7, 'SP.klasse', k => { torSchleife(k); ben(k, -2.6); male([...fern(k), ...steher(k, NAH, { emo: 'doest', arms: 'down' }), eigen(BP[1], () => { const r = brandt(k, { arms: KLEBT, emo: 'angry', look: [-.3, 0], talk: false }, -120); paket(k, r); })]); k.sfx('drum', .2, .25); }, { mood: 'schleich', weg: [0, .25, 'lin'], cam: [900, 550, 1.04] });
  Z([7, 'Wer', 2], 'SP.klasse', k => { const l = k.w('legt') - .2, a = Math.max(l + .7, k.w('Auf')), v = i => T.EASE.io(clamp((k.t - l - i) / .5)), w = i => T.EASE.io(clamp((k.t - a - i) / .45)); torSchleife(k); ben(k, -1.1);
    const e = (i, d) => ({ y: NAH[i][2], fn: () => { const u = v(d), r = w(d * .6); return lage(k, NAH[i][0], NAH[i].slice(1), { u, roll: r, pump: Math.max(0, 1 - 1.4 * clamp((k.t - l - d - .45) / .5)), emo: r > .5 || u < .4 ? 'doest' : 'neutral', ...(r > .5 ? { arms: KOPF } : {}) }); } });
    male([...fern(k), e(0, .45), e(1, .7), e(2, 0), eigen(BP[1], () => { const r = brandt(k, { arms: KLEBT, emo: [[0, 'angry'], [a, 'confused']], look: [[0, -.3, 0], [a, -.6, .7]], talk: false }, -120); paket(k, r); })]); k.sfx('aww', a + .5, .2); }, { weg: [.3, .85, 'lin'], cam: [900, 600, 1.1] });
  Z(8, 'SP.brandt', k => { torSchleife(k); ben(k, -.6); male([...fern(k), ...NAH.map(e => liegt(k, e[0] === 'mit5s' ? ['mit5s', 0, 5.25] : e))]); const r = brandt(k, { arms: KLEBT, emo: [[0, 'furious'], [1, 'angry']], look: [-.5, .8], pitch: .3, lean: [[0, 4], [.5, 8], [1, 5]] }, -100); paket(k, r); }, { weg: .7, cam: [860, 500, 1.2] });
  Z([8, 'Wo'], 'SP.klasse', k => { torSchleife(k); ben(k, .6); const ZEIG = { L: KOPF.L, R: [0, .3, 'point', 0, 'front', undefined, .97] };
    male([...fern(k).slice(0, 3), liegt(k, NAH[0]), liegt(k, NAH[1], { emo: 'sleep' }), liegt(k, NAH[2], { arms: [[0, KOPF], [.35, ZEIG]], emo: 'smile' }), eigen(BP[1], () => { const r = brandt(k, { arms: KLEBT, emo: [[0, 'angry'], [.9, 'confused']], look: [[0, -.5, .8], [.95, -.4, -.8]], pitch: [[0, .25], [.9, .25], [1.15, -.2]] }, -130); paket(k, r); })]); }, { weg: .75, cam: [860, 660, 1.2] });

  // ---------- Z9, Z10: zwei Meter vierzig ----------
  const messen = (k, u = 1, hand) => H.massband(k, hand ? [EP[0] - .3, 3.0, .63] : [EP[0] - .12, 3.05, .02], [BP[0] + .08, 3.05, .02], { u, breit: .06 });
  Z(9, 'SP.band', k => { { const r = brandt(k, { arms: KLEBT, talk: false }); paket(k, r); } H.massband(k, [3.1, 3.05, .02], [BP[0] + .08, 3.05, .02], { breit: .06 }); k.sfx('zip', .1, .2); k.cam([[0, 800, 500, 1.2], [k.d, 960, 500, 1.2, 'lin']]); }, { mood: 'neugierig' });
  const edda = (k, o = {}) => A(k, 'edda', EP, -118, { sp: { ohneband: 1 }, ...o });
  Z([9, 'Am'], 'SP.edda', k => { torSchleife(k); ben(k, 1.2); male(fern(k)); edda(k, { arms: { [RE]: [.1, .5, 'grip', 0, 'front', undefined, .7], [LI]: [-.14, .56, 'grip', 0, 'front', undefined, .6] }, look: [[0, -.2, .9], [.8, -.7, .4]], pitch: [[0, .3], [.8, .05]] }); messen(k, 1, 1); }, { cam: [940, 600, 1.1] });
  Z(10, 'SP.edda', k => { const z = k.w('vierzig') + .1, MISST = { [RE]: [.1, .5, 'grip', 0, 'front', undefined, .7], [LI]: [-.14, .56, 'grip', 0, 'front', undefined, .6] }, VOR = { L: [-.12, .4, 'grip', 0, 'front', undefined, .5], R: [-.12, .4, 'grip', 0, 'front', undefined, .5] }; torSchleife(k); ben(k, 2.0); male(fern(k));  k.sfx('zip', z - .3, .4); k.sfx('click', z - .05, .3);
    const r = edda(k, { noblink: true, arms: [[0, MISST], [z + .05, VOR]], look: [[0, -.5, .1], [z - .25, -.5, .1], [z, 0, .9], [z + .7, 0, .9], [z + .85, -.8, 0]], pitch: [[z - .2, 0], [z, .3], [z + .7, .3], [z + .9, 0]] }); { const ab = T.EASE.io(clamp((k.t - z - .05) / .2)); if (ab < 1) H.massband(k, [EP[0] - .3, 3.0, .63 - .6 * ab], [BP[0] + .08, 3.05, .02], { u: [[0, 1], [z - .3, 1], [z - .05, .02, 'in']], breit: .06 }); }
    if (k.t > z + .05) H.an(k, r, r.hip ? [r.neck[0] - .1 * r.ppm, r.neck[1] + .2 * r.ppm] : 'rechts', 'e8a_schreibt', { s: 1.25, dy: [[z + .05, 260], [z + .24, 0, 'out']], u: [[z + .25, 0], [z + .6, 1, 'lin']], weg: [[z + .62, 0], [z + .76, 1]] }); }, { weg: [.4, .7, 'lin'], cam: [940, 588, 1.1] });
};
