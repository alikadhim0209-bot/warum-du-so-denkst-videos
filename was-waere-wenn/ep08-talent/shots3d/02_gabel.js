// Kapitel 2 "gabel": Geburtstag, Frau Beckers Kuchengabel, die Regel, "Da leuchtet nichts", Mama hoert neben Frau Becker auf zu rennen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 2), { Z, A, RE, LI, PL, lerp, gl } = H, { kf, clamp, rnd, P, shape, line, rr, ell, smooth, col, INK } = T, D = Math.PI / 180, KAST = require('../cast.js');
  const RUHT = [.18, .93, 'relax'], TI = [1.98, .62, .748], BE = PL.KU.BECKER.welt, MA = [1.9, 1.5, 0];
  // ---------- eigene Requisiten ----------
  P.reg('e8a_02_kerzen', c => { for (let i = 0; i < 14; i++) { const x = -39 + i * 6, h = 34 + rnd(i) * 7; line(c, [[x, -12], [x, -h]], 7); line(c, [[x, -12], [x, -h]], 4, ['#4db4ff', '#ff8ac0', '#ffd23e', '#7ee08a'][i % 4]); } shape(c, rr(-48, -24, 96, 24, 4), '#ffb23e', { lw: 5, shW: 8 }); });
  P.reg('e8a_02_tasche', c => { c.beginPath(); c.arc(0, 22, 30, Math.PI, 0); c.lineWidth = 13; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = col('#7a4fae'); c.stroke(); shape(c, rr(-52, 20, 104, 70, 16), '#7a4fae', { lw: 6, shW: 18 }); shape(c, ell(0, 36, 9, 9), '#ffd23e', { lw: 4, sh: false }); });
  // ---------- Figuren ----------
  const hut = (o = {}) => c => { c.save(); c.translate(o.x || 0, -138 + (o.y || 0)); c.rotate((o.r || -6) * D); c.scale(1.35, 1.35); P.draw(c, 'e8_papierhut', {}); c.restore(); };
  const du = (k, o = {}) => { const { h, ...q } = o; return H.sitz(k, 'du14', PL.KU.DU, { leucht: 'becker', emo: 'smile', overHead: hut(h), ...q }); };
  const papa = (k, o = {}) => H.sitz(k, 'papa', PL.KU.PAPA, { emo: 'smile', ...o });
  const opa = (k, o = {}) => H.sitz(k, 'opa', PL.KU.OPA, { emo: 'smile', ...o });
  const SCHLAF = k => ({ emo: 'sleep', pitch: .45 + .05 * Math.sin(k.wt * 1.5), tilt: -8, noblink: true });
  const becker = (k, o = {}, w = BE, b = -55) => A(k, 'becker', w, b, { grau: 1, emo: 'neutral', ...o });
  const mama = (k, o = {}, w = MA, b = -100) => A(k, 'mama', w, b, { emo: 'smile', ...o });
  const HANDHOCH = { [RE]: [.3, .02, 'open', 0, 'front', undefined, .55], [LI]: RUHT };
  // zwei = ab Z5 steht der Teller da, den Mama hinstellt
  const ZWEI = [1.72, .84, .748], tisch = (k, zwei) => { k.prop('e8_teller', { welt: [2.0, .75, .748], kekse: 0 }); if (zwei) k.prop('e8_teller', { welt: ZWEI, kekse: 0, s: .72 }); k.prop('e8a_02_kerzen', { welt: [2.22, .5, .748] }); };
  // Rauch aus dem Ofen: Schwaden steigen von einem Weltpunkt auf
  const rauch = (k, w, o = {}) => { const { n = 14, hoch = 1.5, weit = .7, a = .5, gr = .2, zug = .3 } = o; k.draw((c, t) => { for (let i = 0; i < n; i++) { const u = ((t * .28 + i / n + rnd(i)) % 1), q = k.p3(w[0] + (rnd(i * 3) - .5) * weit * u + zug * u, w[1], w[2] + u * hoch), r = (gr + u * gr * 1.6) * q.ppm; const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r), al = a * Math.sin(Math.min(1, u * 1.15) * Math.PI); g.addColorStop(0, `rgba(96,88,104,${al})`); g.addColorStop(.6, `rgba(110,102,118,${al * .55})`); g.addColorStop(1, 'rgba(110,102,118,0)'); c.fillStyle = g; c.fillRect(q.x - r, q.y - r, r * 2, r * 2); } }); };

  // ---------- Z1 ----------
  Z(1, 'KU.t_tisch', k => { mama(k, { emo: [[0, 'smile'], [1.1, 'joy']], arms: [[0, 'cheer'], [1.2, 'down']] }); papa(k, { emo: [[0, 'smile'], [.8, 'happy']] }); tisch(k); du(k, { leucht: undefined, emo: [[0, 'smile'], [.9, 'happy']], look: [.3, 0] }); H.einblend(k, '6 TAGE VORHER', { at: [960, 930] }); k.sfx('tada', .1, .25); }, { mood: 'gemuetlich' });
  Z([1, 'Frau'], 'KU.t_becker', k => { H.gang(k, 'becker', [-1.9, 1.25], [-.45, 1.35], 0, Math.min(.95, k.d - .2), { emo: 'happy' }); k.sfx('door', 0, .35); });
  // Haendedruck im Kleinen: Haende treffen sich zwischen beiden, ab t geschlossener Griff (Finger beider Haende umeinander), zwei Schuettler
  const griff = (k, [x, y], q, fa, fb, w) => k.draw(c => { const F = (p, b, f) => { line(c, p, b + 9, INK); line(c, p, b, f); }; c.save(); c.translate(x, y); c.rotate(w); c.scale(q, q); shape(c, rr(-50, -26, 72, 54, 21), fa, { lw: 9, shW: 12 }); shape(c, rr(-6, -28, 56, 58, 22), fb, { lw: 9, shW: 8 }); for (const [v, l] of [[-14, 28], [0, 32], [14, 29], [26, 20]]) F([[12, v], [12 - l, v]], 10, fb); line(c, [[15, -14], [20, 24]], 15, fb); F([[-24, -28], [6, -33]], 13, fa); c.restore(); });
  Z([1, 'gratuliert'], 'KU.t_becker', k => { const t = .55, u = gl(clamp((k.t - .1) / (t - .1))), zu = k.t >= t - .04, y = .06 * Math.sin(clamp((k.t - t - .05) / .5) * Math.PI * 4), arm = (yh, vor) => ({ [LI]: RUHT, [RE]: [lerp(.18, -.1, u), lerp(.93, yh, u) + y, zu ? 'fist' : u > .15 ? 'open' : 'relax', 0, 'front', undefined, lerp(.1, vor, u)] });
    const a = becker(k, { grau: undefined, emo: 'happy', arms: arm(.5, .84), noblink: true }, [-.56, 1.35, 0], 5), b = A(k, 'du14', [.42, 1.35, 0], 178, { overHead: hut(), emo: [[0, 'smile'], [.8, 'happy']], arms: arm(.26, .84), noblink: true });
    if (zu) griff(k, [(a.rechts[0] + b.rechts[0]) / 2, (a.rechts[1] + b.rechts[1]) / 2], (a.ppm + b.ppm) / 800 * .95, KAST.becker.skin, KAST.du14.skin, Math.atan2(b.rechts[1] - a.rechts[1], Math.max(60, b.rechts[0] - a.rechts[0])) * .4); if (process.env.MESS) console.log(k.t.toFixed(2), a.rechts, b.rechts, a.ppm); k.sfx('pop', t, .3); }, { weg: [.3, .9, 'lin'], cam: [1000, 515, 1.16] });

  // ---------- Z2: der Punkt ----------
  const HD = { links: 'becker', rechts: 'du', geber: 'links', talent: 'becker', grund: 'kueche' };
  H.bild(2, k => { H.druck(k, { ...HD, t: Math.max(.3, k.w('springt') - .35), zu: 1, grau: 0 }); k.cam([[0, 960, 540, 1.02], [k.d, 990, 540, 1.12, 'lin']]); });
  H.bild([2, 'Ihre', 2], k => { H.druck(k, { ...HD, t: -5, ton: 0, punkt: undefined, leucht: 1, zu: [[0, 1], [.6, .35]], grau: [[.15, 0], [.75, 1]] }); k.cam([[0, 920, 540, 1.1], [.7, 860, 540, 1.18]]); });

  // ---------- Z3: Schloesser ----------
  Z(3, 'KUALT.e2k8', k => { const g = k.p3(1.84, .55, .75), t1 = Math.max(.7, k.w('Kuchengabel') - .15);
    tisch(k);
    k.draw((c, t) => { const da = gl(clamp((t - .1) / (t1 - .1))), weg = gl(clamp((t - t1 - .12) / .5)); c.save(); c.translate(g.x - 40 - weg * 150, g.y - 60 - weg * 150); c.rotate((.75 - weg * .55)); c.scale(-.62, .62);
      P.draw(c, 'e8_gabel', { gr: 6.6 }); c.translate(-4 + (1 - da) * 700, 150 + (1 - da) * 520); H.schein(c, 0, 0, 420, H.FARBE.becker, .7); H.greif(c, 'du', { s: 1.05, rot: -6 }); c.save(); c.rotate(.645); c.fillStyle = col(INK); c.fillRect(1060, -136, 1000, 254); c.fillStyle = col('#1f9d8f'); c.fillRect(1060, -124, 1000, 230); c.restore(); H.schein(c, 0, 0, 230, H.FARBE.becker, .45); c.restore(); });
    k.sfx('click', t1, .3); });
  const schloss = (at, art, ton, off = 0) => H.bild(at, k => { const a = Math.max(.35, k.w('auf') - .02); H.voll(k, 'e8_schloss', { art, u: [[0, .12], [a, .45, 'in'], [Math.min(k.d, a + .75), 1, 'lin']] }); k.sfx('click', a, .4); ton(k, a); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.07, 'lin']]); });
  schloss([3, 'Fahrradschloss'], 'fahrrad', () => {}); schloss([3, 'Sparschwein'], 'schwein', (k, a) => k.sfx('kasse', a + .2, .25)); schloss([3, 'Geschenkeschrank'], 'schrank', (k, a) => k.sfx('crash', a + .25, .2));

  // ---------- Z4 bis 6 ----------
  const tasche = (k, r) => H.an(k, r, 'links', 'e8a_02_tasche', { s: 1.1 }), TRAGT = { ...HANDHOCH, [LI]: [.2, .62, 'grip', 0, 'front', undefined, .35] };
  Z(4, 'KU.t_becker', k => { const r = becker(k, { arms: TRAGT, look: [[0, -.4, .7], [1.1, -.4, .7], [1.4, .6, .7]], pitch: .25, emo: [[0, 'curious'], [1.3, 'confused']] }); tasche(k, r); }, { mood: 'schleich' });
  Z(5, 'KU.t_tisch', k => { const t = .6, hin = { L: [-.05, .3, 'grip', 0, 'front', undefined, .85], R: [-.05, .3, 'grip', 0, 'front', undefined, .85] }, ab = { L: [-.05, .52, 'grip', 0, 'front', undefined, .9], R: [-.05, .52, 'grip', 0, 'front', undefined, .9] }; papa(k, { look: [-.3, 0] });
    const r = mama(k, { emo: 'neutral', pitch: .3, look: [0, .6], arms: [[0, hin], [.15, ab]] }, [1.78, 1.38, 0]); k.prop('e8_teller', { welt: [2.0, .75, .748], kekse: 0 }); const z = k.p3(...ZWEI), u = gl(clamp((k.t - .35) / (t - .35))), m = [(r.links[0] + r.rechts[0]) / 2, (r.links[1] + r.rechts[1]) / 2 - 4];
    if (k.t < t) H.an(k, { ppm: lerp(r.ppm, z.ppm, u) }, [lerp(m[0], z.x, u), lerp(m[1], z.y, u)], 'e8_teller', { kekse: 0, s: .72 }); else k.prop('e8_teller', { welt: ZWEI, kekse: 0, s: .72 }); k.prop('e8a_02_kerzen', { welt: [2.22, .5, .748] }); du(k, { look: [.4, .1] }); k.sfx('knock', t, .25); }, { weg: .5, cam: [1050, 520, 1.15] });
  Z(6, 'KU.t_becker', k => { const r = becker(k, { arms: TRAGT, emo: [[0, 'neutral'], [.7, 'confused']], tilt: [[.6, 0], [1.2, 8]], look: [.3, 0], noblink: true }); tasche(k, r); }, { weg: .7, cam: [960, 500, 1.18] });

  // ---------- Z7 und 8: die Regel ----------
  const regel = (at, phase, u, mehr, o) => H.bild(at, k => { H.voll(k, 'e8_regel', { phase, u: u(k) }); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05, 'lin']]); mehr && mehr(k); }, o);
  regel(7, 'geben', k => [[0, 0], [Math.min(k.d - .15, 1.7), 1, 'lin']], k => { k.sfx('pop', .3, .3); k.sfx('magic', .55, .28); }, { mood: 'neugierig', grund: 'petrol' });
  regel([7, 'kannst'], 'gabel', k => [[0, 0], [k.d, 1, 'lin']]);
  regel([7, 'Und', 2], 'links', k => [[0, 0], [Math.min(1.5, k.d - .2), 1, 'lin']], k => k.sfx('plopp', Math.min(1.5, k.d - .2) * .95, .25));
  regel(8, 'eine', k => [[0, .05], [k.d - .05, 1, 'lin']], k => { k.sfx('boing', k.d * .45, .2); });
  regel([8, 'Ist'], 'zurueck', k => [[0, 0], [Math.max(.9, k.w('springt')), .45, 'lin'], [k.d - .25, 1, 'lin']], k => { const s = Math.max(.9, k.w('springt')); k.sfx('whistle', s, .12); k.sfx('plopp', s + (k.d - .25 - s) * .82, .25); });
  regel([8, 'Danach'], 'nacht', k => [[0, 0], [k.d - .4, 1, 'lin']], k => k.sfx('wind', .2, .15));

  // ---------- Z9 ----------
  const runde = (k, o = {}) => { becker(k, { look: [-.5, 0], ...o.becker }); papa(k, { blick: 175, look: [-.2, 0], ...o.papa }); mama(k, { look: [-.3, 0], ...o.mama }, [1.75, 1.45, 0], 195); tisch(k, 1); du(k, { blick: 190, ...o.du }); };
  Z(9, 'KU.t_ganz', k => { runde(k); opa(k, { emo: 'smile', arms: [[0, H.SCHOSS], [.25, { ...H.SCHOSS, L: [.42, -.12, 'pointup', 0, 'front', undefined, .45] }]] }); });
  Z([9, 'Liegt'], 'KU.t_tisch', k => { mama(k, { emo: 'curious', look: [-.4, 0] }, [1.95, 1.5, 0], -115); papa(k, { emo: 'smug', noblink: true, pitch: [[.2, 0], [.42, .7], [.68, -.1], [.92, .7], [1.2, 0]], look: [-.5, 0] }); tisch(k, 1); du(k, { blick: -20, emo: [[0, 'neutral'], [.6, 'curious']], look: [-.5, 0] }); }, { weg: .4, cam: [1000, 540, 1.1] });
  Z([9, 'Bei'], 'KU.t_ganz', k => { runde(k); const t = k.we('angekommen'); opa(k, { emo: [[0, 'awkward'], [t, 'sleep']], noblink: true, pitch: [[0, .15], [t, .15], [t + .5, .5]], tilt: [[t, 0], [t + .5, -8]], look: [0, .5], arms: { L: [-.02, .8 + .05 * Math.sin(k.t * 7) * (k.t < t ? 1 : 0), 'open', 0, 'front', undefined, .62], R: H.SCHOSS.R } }); k.sfx('creak', .5, .2); }, { weg: [.6, .9, 'lin'], cam: [620, 560, 1.2] });

  // ---------- Z10 und 11: Dann hat Frau Becker dein Talent ----------
  Z(10, 'KU.t_ganz', k => { const t = Math.max(.5, k.w('Dann')); papa(k, { emo: 'curious', look: [-.4, 0], blick: 172 }); mama(k, { emo: [[0, 'curious'], [t, 'surprised'], [t + .8, 'happy']], legs: [[0, 'walk'], [t - .1, 'stand']], arms: [[0, H.HALTEN(LI)], [t, { [LI]: [.02, .45, 'grip', 0, 'front', undefined, .6], [RE]: [.62, .02, 'point', 0, 'front', undefined, .3] }]], hold: { [LI]: H.halt('mama', 'e8_teller', { kekse: 0, s: .72 }) }, look: [[0, 0, 0], [t, -.7, 0]] }, [[0, .42, 1.75], [t - .1, .24, 1.65, 'aus']], [[0, 190], [t - .1, 190], [t + .35, 222]]); becker(k, { look: [.6, 0], emo: [[0, 'neutral'], [t + .9, 'surprised']] }, [-.62, 1.35, 0], -40); tisch(k, 1); du(k, { emo: [[0, 'neutral'], [t + .8, 'surprised']], blick: 176, look: [0, 0] }); k.sfx('ding', t, .35); }, { weg: [.1, .6, 'lin'], cam: [1115, 545, 1.2] });
  Z(11, 'KU.t_becker', k => { const u = q => [[0, ...q[0]], [.8, ...q[1], 'aus']]; k.sfx('suspense_hit', .1, .25);
    A(k, 'papa', u([[-1.8, 1.7], [-1.5, 1.65]]), -35, { emo: 'curious', look: [.4, .5], pitch: .15 }); A(k, 'mama', u([[.36, 1.85], [.27, 1.78]]), 205, { emo: [[0, 'surprised'], [.9, 'curious']], look: [-.4, .5], pitch: .15 });
    becker(k, { arms: HANDHOCH, look: [-.2, .7], pitch: .3, emo: 'curious' }); A(k, 'du14', u([[1.05, 1.3], [.8, 1.32]]), 175, { leucht: 'becker', overHead: hut(), emo: 'curious', look: [.2, .5], pitch: .2 }); });
  H.bild([11, 'Da'], k => { H.voll(k, 'e8_hand', { wer: 'becker', grau: 1, grund: 'kueche', kruemel: [[.35, 0], [.95, 1, 'in']] }); k.sfx('tick', .9, .25); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.1, 'lin']]); }, { mood: 'pause' });

  // ---------- Z12: singt, jongliert, Lappen ----------
  Z(12, 'KU.t_becker', k => { A(k, 'papa', [.45, 1.7], 200, { emo: 'awkward', arms: { L: RUHT, R: [.02, -.52, 'open', 0, 'front', undefined, -.2] } }); becker(k, { emo: 'joy', talk: .7 + .3 * Math.sin(k.t * 18), arms: { [RE]: [.7, -.45, 'open', 0, 'front', undefined, .3], [LI]: [-.1, .3, 'open', 0, 'front', undefined, .6] }, pitch: -.25 }, BE, -70); k.sfx('squeak', .05, .35); }, { weg: .3 });
  Z([12, 'Sie', 2], 'KU.t_tisch', k => { const E = 1.9; mama(k, { emo: 'worried', look: [.5, -.4] }, [.02, 1.6, 0], -30); const r = becker(k, { emo: [[0, 'proud'], [.7, 'joy']], pitch: -.3, look: [0, -.7], arms: { L: [.3, .3 + .08 * Math.sin(k.t * 8), 'palm', 0, 'front', undefined, .6], R: [.3, .3 - .08 * Math.sin(k.t * 8), 'palm', 0, 'front', undefined, .6] } }, [1.95, 1.4, 0], -95); for (let i = 0; i < 3; i++) { const t0 = .1 + i * .22, u = clamp((k.t - t0) / 1.5), v = Math.min(1, u * 1.35), a = i % 2 ? r.links : r.rechts, b = i % 2 ? r.rechts : r.links; H.an(k, { ppm: r.ppm }, [lerp(a[0], b[0], v), a[1] - 26 - Math.sin(v * Math.PI) * r.ppm * (1.2 - i * .1)], 'e8_ei', { s: 1.5, rot: k.t * 260 + i * 80 }); } tisch(k, 1); du(k, { blick: 60, emo: 'curious', look: [0, -.5] }); k.sfx('whoosh', .1, .3); }, { weg: .5, cam: [880, 500, 1.12] });
  const EIER = [[-.75, .9], [-.35, .75], [-.05, .95]];
  const fleck = (k, i, u = 1) => k.prop('e8a_02_fleck', { welt: [...EIER[i], .01], u, schatten: 0 });
  P.reg('e8a_02_fleck', (c, o) => { const u = clamp(o.u); c.scale(u, u); shape(c, ell(0, 0, 66, 19), '#ffffff', { lw: 5, sh: false }); shape(c, ell(6, -5, 24, 11), '#ffc72e', { lw: 4, sh: false }); });
  Z([12, 'Mama'], 'KU.t_ganz', k => { const T3 = [.02, .16, .72]; const r = becker(k, { emo: 'awkward', arms: { L: [.4, .5, 'palm', 0, 'front', undefined, .5], R: [.4, .5, 'palm', 0, 'front', undefined, .5] }, look: [0, .7], pitch: .25 }); mama(k, { emo: 'deadpan', noblink: true, look: [-.4, .4], arms: [[0, 'down'], [.12, { [RE]: [.1, .1, 'grip', 0, 'front', undefined, .6], [LI]: RUHT }]], hold: k.t > .35 ? { [RE]: H.halt('mama', 'e8_lappen', { s: 1.9 }) } : undefined }, [.5, 1.5, 0], -110); tisch(k, 1); du(k, { blick: 170, emo: 'awkward' }); opa(k, SCHLAF(k)); T3.forEach((t, i) => { k.sfx('splat', t, .3); if (k.t >= t) fleck(k, i, .5 + clamp((k.t - t) / .1) * .5); else if (i === 2) k.prop('e8_ei', { welt: [...EIER[i], 0], hoch: 1.7 * (1 - (k.t / t) ** 2), rot: k.t * 300 }); }); }, { weg: .8, cam: [860, 560, 1.15] });

  // ---------- Z13 und 14 ----------
  Z(13, 'KU.t_becker', k => { const t = k.w('Gar'); const r = becker(k, { emo: [[0, 'deadpan'], [t, 'neutral'], [k.we('nichts', 2), 'deadpan']], arms: { [RE]: RUHT, [LI]: [.06, .42, 'open', 0, 'front', undefined, .55] }, tilt: [[t, 0], [t + .4, 5]], noblink: true }, BE, -72); k.draw(c => { const s = r.ppm / 400, x = r.links[0] + 40 * s, y = r.links[1] - 56 * s; c.save(); c.translate(x - 14 * s, y + 30 * s); c.rotate(-.55); c.scale(s, s); shape(c, smooth([[-34, 0], [-26, -13], [-8, -10], [6, -16], [24, -9], [33, 3], [20, 12], [8, 9], [2, 24], [-6, 11], [-24, 13]]), '#fff6dc', { lw: 3.5, sh: false }); H.fl(c, smooth([[-20, 1], [-12, -6], [4, -8], [17, -3], [18, 5], [4, 7], [-10, 7]]), '#ffc72e'); H.fl(c, ell(-6, -3, 5, 2), 'rgba(255,255,255,.75)'); c.restore(); }); }, { weg: [.1, .4, 'lin'], cam: [960, 500, 1.12] });
  const nah = (k, o) => { tisch(k, 1); du(k, { blick: -45, ...o }); };
  const RUTSCH = [[0, -6], [.5, -6], [.9, 14]];
  Z(14, 'KU.t_e8a_du', k => { nah(k, { h: { r: kf(RUTSCH, k.t), x: kf([[.5, 0], [.9, 26]], k.t), y: kf([[.5, 0], [.9, 10]], k.t) }, blick: -45, emo: [[0, 'neutral'], [.7, 'deadpan']], look: [[0, 0, 0], [.9, -.3, .1]] }); }, { weg: 0 });
  Z([14, 'Du'], 'KU.t_e8a_du', k => { const t = k.w('Talent'); nah(k, { h: { r: 14, x: 26, y: 10 }, blick: -45, emo: [[0, 'deadpan'], [t, 'awkward']], look: [-.3, .1], pitch: [[t, 0], [t + .35, .35], [t + .8, 0]], noblink: true }); }, { weg: .5, cam: [960, 522, 1.03] });

  // ---------- Z15 und 16: der Kuchen ----------
  const OFEN = [-1.6, 2.05, .8], BE2 = [-.75, 1.35, 0], HOCH = { L: [.3, -.95, 'open'], R: [.3, -.95, 'open'] };
  Z(15, 'KU.t_ganz', k => { const t = Math.max(.7, k.w('Mama')); papa(k, { emo: 'worried', blick: 170, look: [-.4, 0] }); rauch(k, OFEN, { n: 26, a: .85, gr: .22, weit: .9 }); becker(k, { emo: 'neutral' }, BE2, -40); tisch(k, 1); du(k, { blick: 175, emo: 'surprised', arms: H.SCHOSS }); opa(k, SCHLAF(k)); A(k, 'mama', [[t, 1.7, -.05], [k.d + .1, 1.0, -.05, 'an']], 170, { emo: [[0, 'neutral'], [.3, 'shocked']], legs: [[0, 'stand'], [t, 'run']], arms: [[0, 'down'], [.3, HOCH]] }); k.sfx('hiss', 0, .35); }, { mood: 'froehlich' });
  Z([15, 'Neben'], 'KU.t_e8a_weich', k => { const t1 = Math.max(.45, k.w('hört') - .35), t2 = Math.max(t1 + .9, Math.min(t1 + 1.35, k.d - .3)); H.hell(k, [-.1, 2.0], 0, { dauer: 1, staerke: 1.5 * clamp((k.t - t1) / 1.4) }); rauch(k, OFEN, { n: 22, a: .7 }); becker(k, { emo: 'smile', look: [.5, 0] }, BE2, -40); tisch(k, 1); du(k, { blick: 175, emo: [[0, 'surprised'], [t2, 'curious']], arms: H.SCHOSS });
    A(k, 'mama', [[0, 1.0, -.05], [t1, .68, .15, 'lin'], [t2, .27, .95, 'aus']], [[0, 175], [t1, 180], [t2, 188], [t2 + .4, 212]], { legs: [[0, 'run'], [t1, 'walk'], [t2, 'stand']], arms: [[0, HOCH], [t1, HOCH], [t1 + .55, 'down']], emo: [[0, 'shocked'], [t1 + .3, 'neutral'], [t1 + .95, 'doest']] }); k.sfx('skid', t1, .15); }, { weg: [0, .8, 'lin'] });
  Z(16, 'KU.t_becker', k => { const t = k.we('dunkel'); H.hell(k, [-.1, 2.0], 0, { dauer: 1 }); rauch(k, OFEN, { n: 10, a: .35 }); becker(k, { emo: [[0, 'smile'], [t, 'doest']], look: [-.4, .3] }, [-.18, 1.35, 0], -140); /* Mama kommt mit dem Kuchen vom Ofen */ const r = mama(k, { legs: [[0, 'walk'], [.6, 'stand']], emo: [[0, 'doest'], [t, 'smile']], tilt: [[.6, 0], [1.2, 9]], look: [[0, .1, .7], [t, .1, .5]], arms: H.BEIDE(.55, .8), noblink: true }, [[0, -1.75, 1.5], [.6, -1.18, 1.25, 'aus']], [[0, -20], [.6, -30]]); H.an(k, r, [(r.links[0] + r.rechts[0]) / 2, (r.links[1] + r.rechts[1]) / 2 + 10], 'e8_kuchen', { art: 'verbrannt', s: 1.1, dampf: [-92, -48, .7] }); }, { weg: .5, cam: [860, 540, 1.12] });
};
