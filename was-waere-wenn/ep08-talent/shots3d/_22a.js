// Folge 8, Kapitel 22 "zehn", erste Haelfte: Zeile 1 bis 16.
// Weg des hellen Punkts (DUs Talent, Farbe von Tageslicht): Platz unten (3, 4) -> Himmel ueber der Menge (6, 7, 11) -> Rand (9, 12) -> Eddas Weste -> DUs rechte Hand -> aus.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H), K22 = require('./_22h')(H, T), { Z, A, RE, LI, PL } = H, { P, clamp, rnd, kf, EMO, line, shape, ell } = T, { schein, punkt, gl, lerp, fl, mixc } = H.E8;
  EMO.calmauf22 = { eyes: 'open', brow: [6, 6], mouth: 'smile' }; EMO.zu22 = { eyes: 'closed', brow: [-4, -14], mouth: 'frown' }; EMO.zuruhig22 = { eyes: 'closed', brow: [2, 12], mouth: 'flat' }; EMO.ruf22 = { eyes: 'wide', brow: [22, 26], mouth: 'O' }; EMO.schrei22 = { eyes: 'wide', brow: [-6, -24], mouth: 'O' };
  const TAG = 'du', WARM = '#fff3cf', HELL = '#fffdf2', RUHT = [.18, .93, 'relax'];

  // ---------- der helle Punkt ----------
  // pos(t) -> [x, y] im Bild, gr = Zahl oder fn(t); Schweif aus frueheren Orten, feiner Strahlenkranz, damit er vor dem Abendhimmel nicht mit einer Lampe verwechselt wird
  const licht = (k, pos, o = {}) => k.draw((c, t) => { const { t0 = -9, t1 = 1e9, schweif = 1 } = o, al = typeof o.alpha === 'function' ? o.alpha(t) : 1, g = typeof o.gr === 'function' ? o.gr(t) : o.gr || .8; if (t < t0 || t > t1 || al <= 0 || g <= 0) return; const [x, y] = pos(t);
    schein(c, x, y, 330 * g, WARM, .42 * al); if (schweif) for (let i = 7; i > 0; i--) { const q = Math.max(t0, t - i * .055), [a, b] = pos(q); schein(c, a, b, 62 * g * (1 - i * .09), HELL, (.5 - i * .055) * al); }
    c.save(); c.translate(x, y); c.rotate(t * .25); c.globalAlpha *= al; for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, l = (i % 2 ? 92 : 132) * g * (1 + .08 * Math.sin(t * 5 + i)); c.save(); c.rotate(w); const v = c.createLinearGradient(30 * g, 0, l, 0); v.addColorStop(0, 'rgba(255,253,242,.85)'); v.addColorStop(1, 'rgba(255,243,207,0)'); c.fillStyle = v; c.beginPath(); c.moveTo(28 * g, -6 * g); c.lineTo(l, 0); c.lineTo(28 * g, 6 * g); c.closePath(); c.fill(); c.restore(); } c.restore();
    punkt(c, x, y, H.FARBE[TAG], { s: g, alpha: al }); });
  // warmes Tageslicht von einer Stelle im Bild aus, ueber Kulisse und Figuren (e 0..1)
  const waerme = (k, x, y, e, r = 1300) => k.screen((c, t) => { const v = typeof e === 'function' ? e(t) : e; if (v <= 0) return; c.globalCompositeOperation = 'soft-light'; schein(c, x, y, r, WARM, .95 * v); schein(c, x, y, r * .7, HELL, .7 * v); c.globalCompositeOperation = 'source-over'; schein(c, x, y, r * .8, WARM, .3 * v); });
  const welt = (k, p) => { const q = k.p3(...p); return [q.x, q.y]; };

  // ---------- Gondel ----------
  const PINK = { leucht: 'koschel' };
  // DU haelt die Stange noch, dreht sich aber zum Licht (nach vorn rechts): Stange liegt dann an der rechten Seite
  const RECHTSFEST = { [RE]: [.95, .22, 'grip', 0, 'front', undefined, 0], [LI]: RUHT };
  const RAND = { welt: PL.GO.RAND.welt, blick: -114 };

  // Huegelkante links in GO.s_tot (Fahrtanfang, Bildpunkte), wandert mit einem fernen Weltpunkt mit
  const HUEGEL = [[-600, 366], [-48, 366], [32, 366], [112, 370], [192, 380], [232, 386], [272, 396], [312, 408], [352, 416], [392, 418], [432, 404], [472, 388], [512, 376], [552, 368], [600, 361], [900, 350]], FERN0 = 366;
  // ---------- 1 ----------
  Z([1], 'GO.s_tot', k => { k.sfx('tick', k.w('Sechzehn'), .4);
    const weg = k.we('Sonne') + .1;
    // letzter Sonnenrand hinter den Huegeln links, sinkt weg; Gold kippt in Violett
    k.draw((c, t) => { u = gl(clamp(t / weg)), dx = k.p3(43, 900, 40).x - FERN0; c.save(); c.translate(dx, 0); c.beginPath(); c.moveTo(-600, -40); for (const q of HUEGEL) c.lineTo(...q); c.lineTo(900, -40); c.closePath(); c.clip(); schein(c, 372, 410, 430, '#ffd98a', .9 * (1 - u)); fl(c, ell(372, lerp(388, 492, u), 72, 72), '#fff3c0'); c.restore(); });
    D.stange(k, { edda: { emo: [[0, 'scared'], [k.w('Die'), 'worried']], look: [.1, .2] }, du: { ...PINK, emo: [[0, 'worried'], [k.w('Sonne'), 'surprised']], look: [[0, -.4, .2], [k.w('Sonne'), -.8, -.1]] } });
    k.screen((c, t) => { const u = gl(clamp((t - weg + .7) / 1.1)); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,205,110,${.62 * (1 - u)})`; c.fillRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'multiply'; c.fillStyle = mixc('#ffffff', '#f3ebf8', u); c.fillRect(0, 0, 1920, 1080); });
    H.einblend(k, '16:32', { t0: k.w('Sechzehn'), dauer: 1.4, at: [1340, 190] }); }, { mood: 'pause' });

  // ---------- 2 ----------
  Z([2], 'GO.s_du', k => { const t = .3, d = A(k, 'du14', PL.GO.STANGED.welt, PL.GO.STANGED.blick, { arms: H.STANGE, emo: [[0, 'worried'], [t + .1, 'surprised']], look: [[0, -.5, .5], [t + .1, -.6, .7], [t + .5, .3, .9]], pitch: .15, ...PINK, leuchtBis: t, noblink: true });
    H.lampe(k, 'rot'); const a = d.rechts, f = H.FARBE.koschel; k.sfx('whistle', t, .12);
    k.draw((c, x) => { const u = (x - t) / .62; if (u < 0) { schein(c, a[0], a[1], 150, f, .8 * clamp(1 + u * 3)); return; } if (u > 1.2) return; for (let i = 5; i >= 0; i--) { const v = Math.max(0, u - i * .05); punkt(c, a[0] + 250 * v, a[1] - 420 * v + 1150 * v * v, f, { s: 1.05 * (i ? .62 - i * .08 : .8), alpha: i ? .4 - i * .06 : 1 }); } }); }, { mood: 'ruhig', weg: .4 });

  Z([2, 'nach'], 'OB.d_tief', k => { const an = Math.max(.42, k.d - .28); k.sfx('plopp', an, .16); H.kreis(k, { rand: true, schuhe: 1 });
    const f = H.FARBE.koschel; k.draw((c, t) => { const u = clamp(t / an), ort = v => { const z = lerp(37.5, 2.2, Math.pow(v, .62)), q = k.p3(lerp(2.75, 2.7, v), lerp(3.35, 3.2, v), z); return [q.x, q.y, clamp(q.ppm / 330, .3, 1.1)]; }; for (let i = 5; i >= 0; i--) { const [x, y, s] = ort(Math.max(0, u - i * .045)); punkt(c, x, y, f, { s: s * (i ? .7 - i * .08 : 1), alpha: i ? .4 - i * .06 : 1 }); } if (t > an) { const [x, y] = ort(1), q = clamp((t - an) / .3); schein(c, x, y, 40 + 70 * q, f, .9 * (1 - q * .6)); } }); });

  Z([2, 'Sonst'], 'GO.s_du', k => { const h = k.w('hinterher'); A(k, 'du14', PL.GO.STANGED.welt, [[0, -120], [k.w('immer'), -112, 'io']], { arms: H.STANGE, emo: [[0, 'neutral'], [h, 'curious']], look: [[0, .1, .8], [k.w('du'), .35, 1], [h, .35, .5], [h + .45, .75, 0]], pitch: [[0, .1], [k.w('du'), .38], [h, .3], [h + .5, 0]], noblink: true }); H.lampe(k, 'rot'); }, { cam: [1010, 560, 1.08], weg: [.4, .9, 'lin'] });

  const hinaus = (k, o) => { const { edda, du } = o; K22.kopfFrei(k, () => A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, emo: 'worried', ...edda })); const r = A(k, 'du14', PL.GO.STANGED.welt, -60, { arms: RECHTSFEST, ...du }); H.lampe(k, 'rot'); return r; };
  Z([2, 'Heute'], 'GO.s_rand', k => { const w = k.w('siehst'), z = k.w('was'); k.sfx('magic', z, .1);
    hinaus(k, { du: { blick: [[0, -146], [Math.max(.1, w - .55), -146], [w + .25, -66, 'io']], emo: [[0, 'neutral'], [z, 'surprised']], look: [[0, -.4, .4], [w, .5, .4], [z, .7, .6]], noblink: true } });
    waerme(k, 1880, 1180, t => .95 * gl(clamp((t - w) / Math.max(.8, k.d - w)))); });

  Z([3], 'GO.s_rand', k => { hinaus(k, { edda: { emo: 'worried' }, du: { emo: [[0, 'surprised'], [k.w('hell'), 'touched']], look: [.6, .5], noblink: true } }); waerme(k, 1500, 1150, 1, 1500); }, { cam: [1010, 560, 1.2], weg: .6 });

  // ---------- 3, 4: von oben ----------
  const steigt = (k, z0, z1) => { const ort = t => { const u = clamp(t / k.d), z = lerp(z0, z1, u), q = k.p3(2.7 + .012 * (z - 1.5) * (z - 1.5) * .2, 3.2 + .06 * Math.sqrt(Math.max(0, z - 1.5)), z); return q; }; licht(k, t => { const q = ort(t); return [q.x, q.y]; }, { gr: t => clamp(ort(t).ppm / 105, .42, 1.6) }); };
  Z([3, 'Es', 2], 'OB.d_platz', k => { k.sfx('munch', .3, .15); H.ring(k, [2.7, 3.2, 1.5], { t0: k.w('normalen'), dauer: -Math.max(.8, k.w('normalen') - k.w('Farbe')), boden: 0 }); H.kreis(k, {}); steigt(k, 2, 16); }, { cam: [[0, 960, 540, 1.1], [3.4, 960, 540, 1.16, 'lin']] });

  // ---------- Rummel: niemand hat mehr Ruhe ----------
  const V = (k, L) => L.map(([n, d, s, bl, o]) => ({ n, welt: H.vor(k, d, s), blick: bl, ...o }));
  // ab Zeile 4 schon unten: alle kauen noch, hinter ihnen steigt das Helle hoch und verlaesst das Bild; dann fliegen die Tueten aus derselben Ruhe heraus
  Z([4], 'RU.d_stand', k => { const weg4 = k.w('oben'); licht(k, t => { const u = clamp(t / weg4), q = k.p3(3.55, 5.4, lerp(1.5, 4.8, u)); return [q.x, q.y]; }, { gr: 1.15, t1: weg4 + .5 }); const tf = k.w('fliegen'), oben = tf + .5, faellt = Math.max(oben + .7, k.w('Mandeln') + .2), HO = { L: [.5, -.5, 'open', 0, 'back'], R: [.5, -.5, 'open', 0, 'back'] };
    k.sfx('gasp', tf - .05, .45); k.sfx('whoosh', tf, .5); k.sfx('paper', faellt, .3);
    const halten = n => ({ [LI]: H.halt(n, 'e8_tuete', { y: -14, s: 1.9 }) }), iss = { [RE]: RUHT, [LI]: [-.1, .5, 'grip', 0, 'front', undefined, .6] };
    const L = [['m3', 5.2, -2.2, -80], ['m9', 5.1, -1.2, -110], ['becker', 4.9, .15, -100], ['m14', 5.0, 1.45, -120], ['m6', 5.2, 2.5, -130], ['m17', 3.9, -1.75, -75], ['mamam', 3.8, .75, -120], ['m11', 3.9, 1.95, -135], ['feuerwehrmann', 3.4, -.72, -95]];
    H.tiefSort(k, L, e => H.vor(k, e[1], e[2])).forEach(([n, d, s, bl], i) => A(k, n, H.vor(k, d, s), bl, { talk: k.wt < tf - .05 ? .14 + .14 * Math.sin(k.wt * 9 + i * 1.7) : false, phase: i * .4, emo: [[0, 'kaut'], [tf, i % 2 ? 'shocked' : 'ruf22']], look: [[0, 0, .1], [tf, .2, -.9]], pitch: [[0, 0], [tf + .3, -.25]], ...(k.wt < tf ? { hold: halten(n) } : {}), arms: [[0, iss], [tf - .02, n === 'feuerwehrmann' ? { L: [.2, -.98, 'open', 0, 'front'], R: [.2, -.98, 'open', 0, 'front'] } : HO]], squash: 0, noblink: true }));
    tueten(k, tf, oben, faellt); });

  // dreissig Tueten, alle im selben Augenblick: drei Reihen zu zehn, jede zaehlbar; dann regnet es Mandeln
  function tueten(k, tf, oben, faellt) { k.draw((c, t) => { if (t < tf) return; for (let j = 0; j < 30; j++) { const r = Math.floor(j / 10), i = j % 10, x = 104 + i * 183 + (r % 2 ? 66 : 0) + (rnd(j * 3) - .5) * 40, y = 96 + r * 104 + (rnd(j * 7) - .5) * 20, x0 = 960 + (x - 960) * .82, s = 1.75 + r * .12, u = clamp((t - tf) / (oben - tf)), a = 1 - Math.pow(1 - u, 2.4), v = Math.max(0, t - faellt - rnd(j) * .06), yy = lerp(860, y, a) - 16 * clamp((t - oben) / .8) + 1500 * v * v; if (yy > 1200) continue; c.save(); c.translate(lerp(x0, x, a), yy); c.rotate((rnd(j * 9) - .5) * 1.2 * a + (rnd(j * 5) - .5) * 5 * Math.max(0, t - oben) * .4); c.scale(s, s); P.draw(c, 'e8_tuete', {}, t); c.restore(); }
      mandelregen(c, t - oben + .1, 90, 260); }); }
  function mandelregen(c, u, n, y0) { for (let i = 0; i < n; i++) { const q = u - rnd(i * 11) * 1.3; if (q < 0) continue; const x = rnd(i * 3 + 1) * 1920, y = y0 - 190 + rnd(i * 5) * 220 - 240 * q + 900 * q * q; if (y > 1120) continue; mandel(c, x, y, 2.1 + rnd(i) * .9, rnd(i) * 6 + q * 7); } }
  function mandel(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); shape(c, z => { z.moveTo(0, -11); z.bezierCurveTo(10, -5, 9, 8, 0, 11); z.bezierCurveTo(-9, 8, -10, -5, 0, -11); z.closePath(); }, '#a4602e', { lw: 2.8, shW: 4 }); line(c, [[-1, -7], -2, 5], 1.6, 'rgba(255,225,180,.65)'); c.restore(); }

  Z([5], 'RU.d_stand', k => { H.ruhe(k, V(k, [['feuerwehrmann', 4.9, -1.75, -80], ['becker', 5.0, -.85, -95], ['m14', 4.9, 1.1, -115], ['m11', 4.5, 2.1, -120]]), null);
    const m = A(k, 'mamam', H.vor(k, 2.5, -.08), -95, { emo: 'ruf22', look: [[0, .1, -.9], [k.w('mein'), .15, -.7]], pitch: -.22, arms: [[0, { L: [.5, .1, 'open', 0, 'front', undefined, .5], R: [.62, -.5, 'point', 0, 'back'] }], [k.w('mein'), { L: [.1, .34, 'open', 0, 'front', undefined, .5], R: [.62, -.5, 'point', 0, 'back'] }]], noblink: true });
    k.draw((c, t) => { const z = m.r / 130; for (const [a, b, w] of [[-.72, -.62, .6], [-.3, -.98, 2], [.22, -.92, 1.1], [.66, -.7, 2.6], [.02, -1.12, .2]]) mandel(c, m.head[0] + a * m.r, m.head[1] + b * m.r, 2.5 * z, w); mandelregen(c, t + 1.1, 46, 120); }); }, { mood: 'gross', cam: [960, 540, 1.06] });

  // Menge auf dem Platz: vorn echte Figuren, hinten gemaltes Band
  const MENGE = [['m1', 6.2, -3.0], ['m8', 6.6, -1.7], ['m13', 7.0, -.4], ['m20', 6.6, 1.0], ['m5', 6.9, 2.3], ['m16', 6.3, 3.4], ['m10', 8.6, -3.6], ['m22', 8.8, -2.2], ['m4', 9.2, -.9], ['m19', 8.8, .5], ['m7', 9.2, 1.7], ['m24', 8.8, 3.0], ['m12', 8.9, 4.4]];
  const band = k => [[15, 0, 20, 3], [12, .4, 17, 7]].forEach(([d, s, b, saat]) => k.prop('e8_menge', { welt: H.vor(k, d, s), breite: b, reihen: 2, saat, unruhe: 1 }));
  const oben = (k, z0, z1) => { const ort = t => k.p3(...H.vor(k, 19, -3.2, lerp(z0, z1, clamp(t / k.d)))); licht(k, t => { const q = ort(t); return [q.x, q.y]; }, { gr: .5 }); };
  const RUFT = (k, i) => ({ talk: Math.max(0, .35 + .4 * Math.sin(k.wt * (11 + i % 4) + i * 2)), look: [i % 2 ? .3 : -.2, -.85], pitch: -.18 });
  // Brandts weisse Kappe allein, Mass = Kopfhalbmesser 1
  const kappe = (c, x, y, r, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 100, r / 100); shape(c, z => { z.moveTo(-104, 6); z.bezierCurveTo(-108, -96, 108, -96, 104, 6); z.quadraticCurveTo(0, 26, -104, 6); z.closePath(); }, '#ffffff', { lw: 6, shW: 26 }); for (const d of [-1, 0, 1]) line(c, [[d * 6, -72], [d * 46, -40], [d * 60, 8]], 3, 'rgba(60,50,110,.35)'); shape(c, z => { z.moveTo(-100, 4); z.quadraticCurveTo(0, 30, 100, 4); z.quadraticCurveTo(84, 44, 0, 48); z.quadraticCurveTo(-84, 44, -100, 4); z.closePath(); }, '#dfe4ee', { lw: 6, shW: 8 }); shape(c, ell(0, -72, 11, 8), '#dfe4ee', { lw: 6, sh: false }); c.restore(); };
  Z([6], 'RU.d_platz', k => { band(k); oben(k, 4.4, 5.2); H.ruhe(k, V(k, MENGE.map(([n, d, s], i) => [n, d, s, -60 - i * 9 % 50, RUFT(k, i)])), null);
    const w = k.w('Sofort'), z = k.w('hinsetzen', 2), t = k.wt, u = clamp((t - z) / .62), weg = t >= z && u < 1;
    const r = A(k, 'brandt', H.vor(k, 2.75, .1), -118, { emo: [[0, 'furious'], [w, 'schrei22'], [z, 'furious']], look: [-.2, -.9], pitch: -.12, lean: [[0, 0], [w, 3], [z, -3]], arms: [[0, { L: [.55, .1, 'fist', 0, 'front', undefined, .4], R: [.5, .5, 'fist', 0, 'front'] }], [w, { L: [.72, -.42, 'point', 0, 'back'], R: [.5, .5, 'fist', 0, 'front'] }]], noblink: true, sp: weg ? { hat: undefined } : {} });
    if (weg) k.draw(c => kappe(c, r.head[0] + 12 * Math.sin(u * 9), r.head[1] - r.r * (.52 + 1.5 * Math.sin(u * Math.PI)), r.r, .35 * Math.sin(u * Math.PI * 2))); k.sfx('whistle', .05, .35); k.sfx('pop', z, .15); }, { cam: [960, 600, 1.12] });

  // jeder zeigt eine andere Loesung vor: Leiter, Lasso, Kniebeuge
  const leiter = (c, x, y, p, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(p / 400, p / 400); const l = 560; for (const [w, f] of [[30, '#2a1468'], [16, '#c98d55']]) for (const d of [-1, 1]) line(c, [[d * 62, -l], [d * 62, l * .5]], w, f); for (let i = -7; i < 4; i++) { line(c, [[-62, i * 72], [62, i * 72]], 26, '#2a1468'); line(c, [[-62, i * 72], [62, i * 72]], 13, '#e0ab70'); } c.restore(); };
  Z([7], 'RU.d_platz', k => { band(k); oben(k, 5.4, 6.4); H.ruhe(k, V(k, MENGE.map(([n, d, s], i) => [n, d + 2.6, s * 1.3, -60 - i * 9 % 50, RUFT(k, i)])), null); k.sfx('horn', .15, .15); k.sfx('honk', k.w('schreien'), .25); k.sfx('swish', k.w('Leute'), .15);
    const t = k.wt, hb = .5 + .5 * Math.sin(t * 6.5), p1 = H.vor(k, 5.9, -2.15), r1 = { [RE]: [.55, -.2 - .12 * hb, 'grip', 0, 'front', undefined, .2], [LI]: RUHT };
    const g = A(k, 'm15', p1, -80, { emo: 'determined', arms: r1, ...RUFT(k, 1) }); k.draw(c => leiter(c, g.rechts[0] - .1 * g.ppm, g.rechts[1], g.ppm, -.1 + .04 * Math.sin(t * 6.5)));
    const kn = .5 - .5 * Math.cos(t * 5.2); A(k, 'm3', H.vor(k, 5.6, .05), -98, { emo: 'strain', legs: 'crouch', crouch: lerp(0, .62, kn), arms: { L: [-.2, .1, 'fist', 0, 'front', undefined, .9], R: [-.2, .1, 'fist', 0, 'front', undefined, .9] }, talk: .3 + .3 * kn, look: [0, -.4] });
    const r = A(k, 'm23', H.vor(k, 5.8, 2.25), -112, { emo: 'happy', arms: { [RE]: RUHT, [LI]: [.5, -.8 + .05 * Math.sin(t * 12), 'grip', 0, 'back'] }, ...RUFT(k, 2) });
    k.draw(c => { const [x, y] = r.links, s = r.ppm / 400, w = t * 9, X = x + 40 * s, Y = y - 230 * s, pts = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * Math.PI * 2 + w; return [X + Math.cos(a) * 250 * s, Y + Math.sin(a) * 66 * s + Math.cos(a) * 24 * s * Math.sin(t * 3)]; }); const S1 = [[x, y + 14 * s], [x + 6 * s, y - 60 * s], pts[0]]; for (const [b, f] of [[22, '#2a1468'], [11, '#e6c07a']]) { line(c, pts, b * s, f); line(c, S1, b * s, f); } }); }, { cam: [960, 580, 1.06] });

  Z([7, 'Opa'], 'RU.d_stand', k => { const e = k.w('Einschlafen'); A(k, 'm9', H.vor(k, 4.8, -1.3), -80, { ...H.pose(k, false, 11, 'm9') , talk: 0 }); A(k, 'm6', H.vor(k, 5.0, 2.0), -110, { ...H.pose(k, false, 16, 'm6'), talk: .3 });
    const o = A(k, 'opaj', H.vor(k, 2.45, .05), -95, { emo: [[0, 'smile'], [Math.max(.4, e - .25), 'sleep']], tilt: [[0, 0], [.35, 13]], pitch: .05, look: [0, 0], arms: { L: [.1, .5, 'relax'], R: [.1, .5, 'relax'] }, noblink: true, sp: { handS: .01, dims: { ...H.mass('opaj').B, arm: [10, 10] } } });
    // gefaltete Haende an der Wange: zwei flache Haende aufeinander, Handgelenke rechts unten
    k.draw(c => { const q = o.r / 100, f = k.E.cast.opaj.skin, pt = (x, y) => [o.neck[0] + x * q, o.neck[1] + y * q], hg = [o.head[0] + 60 * q, o.head[1] + 122 * q]; for (const [s, e] of [[pt(-44, 26), pt(-30, 108)], [pt(48, 26), pt(92, 96)]]) { const w = 35 * q; for (const [b, g] of [[w + 9 * q, '#2a1468'], [w, '#7a6a4a']]) line(c, [s, e], b, g), line(c, [e, hg], b, g); line(c, [s, e], w, '#7a6a4a'); line(c, [[e[0] + (hg[0] - e[0]) * .15, e[1] + (hg[1] - e[1]) * .15 - 6 * q], [hg[0] - 6 * q, hg[1] - 4 * q]], 5 * q, 'rgba(255,240,200,.22)'); } c.save(); c.translate(o.head[0] + 92 * q, o.head[1] + 62 * q); c.rotate(-1.05); c.scale(q, q); for (const y of [17, -7]) { shape(c, T.smooth([[-58, y - 10], [-20, y - 17], [30, y - 15], [66, y - 7], [70, y + 3], [62, y + 10], [24, y + 13], [-24, y + 14], [-58, y + 10]]), f, { lw: 3.6, shW: y > 0 ? 10 : 5 }); line(c, [[14, y - 3], [58, y]], 2, 'rgba(120,60,40,.45)'); } shape(c, T.smooth([[-34, -14], [-8, -34], [14, -36], [16, -26], [-2, -16], [-20, -6]]), f, { lw: 3.6, shW: 4 }); for (const [y, g] of [[17, '#64563a'], [-7, '#7a6a4a']]) shape(c, ell(-62, y, 13, 17), g, { lw: 3.6, shW: 5 }); c.restore(); }); k.sfx('snore', e, .25); }, { weg: [.2, .7, 'lin'] });

  // ---------- Gondel: Edda ----------
  const edda = (k, o) => { const r = A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, sp: K22.LID, ...o }); H.lampe(k, 'rot'); return r; };
  Z([7, 'Edda'], 'GO.s_edda', k => edda(k, { sp: K22.lid(0, k.wt >= k.w('kneift') + .1), emo: [[0, 'worried'], [k.w('kneift') + .1, 'zu22']], pitch: [[0, 0], [k.w('Augen'), .2]], noblink: true }));
  Z([8], 'GO.s_edda', k => edda(k, { emo: [[0, 'zu22'], [k.we('laut'), 'zuruhig22']], pitch: .1 }), { cam: [900, 540, 1.15], weg: .8 });

  // ---------- 9 bis 11: DU laesst los ----------
  Z([9], 'GO.s_paar', k => { const l = k.w('lässt'); A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, emo: 'zu22', sp: K22.LID });
    A(k, 'du14', PL.GO.STANGED.welt, [[0, -150], [l + .1, -150], [k.d, -100]], { emo: [[0, 'worried'], [l, 'determined']], look: [[0, -.6, .3], [l, -.3, .8]], pitch: .15, arms: [[0, H.STANGE], [l + .1, { L: [.25, .32, 'open', 6, 'front', undefined, .6], R: [.3, .4, 'open', 6, 'front', undefined, .6] }]] }); H.lampe(k, 'rot'); });
  const rand = (k, o) => { K22.kopfFrei(k, () => A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, emo: 'zu22', sp: K22.LID, talk: false })); const r = A(k, 'du14', RAND.welt, RAND.blick, { kopf: 26, ...o }); H.lampe(k, 'rot'); return r; };
  const FERN = u => [lerp(1790, 1740, u), lerp(1010, 900, u)];
  Z([9, 'Du', 2], 'GO.s_rand', k => { const h = k.w('hebst'); k.sfx('drum', h + .1, .25); licht(k, t => FERN(clamp(t / k.d) * .4), { gr: .5 });
    rand(k, { emo: [[0, 'worried'], [k.w('Rand'), 'determined']], look: [[0, .2, .3], [k.w('Rand'), .3, .9]], pitch: [[0, 0], [k.w('Rand'), .3], [h, .2]], arms: [[0, 'down'], [h, D.DIRIGENT]] }); waerme(k, 1790, 1100, .45); }, { weg: [.05, .5, 'lin'] });
  Z([10], 'GO.s_randnah', k => { const m = k.w('Mittwoch'); A(k, 'du14', RAND.welt, RAND.blick, { dick: 3, /* ganz vor dem Gelaender */ emo: [[0, 'determined'], [m, 'worried'], [k.we('mehr'), 'determined']], look: [[0, .3, .6], [m, -.75, -.35], [k.w('mehr'), .3, .6]], arms: D.DIRIGENT }); H.lampe(k, 'rot'); waerme(k, 1740, 1000, .45); }, { weg: [.1, .7, 'lin'] });
  Z([11], 'GO.s_rand', k => { rand(k, { emo: 'determined', look: [.3, .7], arms: [[0, D.DIRIGENT], [.12, D.FAEUSTE]], noblink: true }); waerme(k, 1740, 1000, .5); licht(k, t => FERN(.9 + .1 * clamp(t / k.d)), { gr: .6 }); }, { mood: 'pause', cam: [1080, 520, 1.2], weg: .6 });
  // Stille: alles steht, nur der Atem und das Licht hoch oben
  Z([11, 'zu'], 'RU.d_platz', k => { [[15, 0, 20, 3], [12, .4, 17, 7]].forEach(([d, s, b, saat]) => k.prop('e8_menge', { welt: H.vor(k, d, s), breite: b, reihen: 2, saat })); oben(k, 6.6, 6.7);
    H.tiefSort(k, MENGE.map((e, i) => ({ e, i })), q => H.vor(k, q.e[1], q.e[2])).forEach(({ e: [n, d, s], i }) => A(k, n, H.vor(k, d, s), -70 - i * 9 % 40, { emo: i % 3 ? 'neutral' : 'curious', arms: i % 4 === 1 ? { L: [.5, -.2, 'open', 0, 'back'], R: RUHT } : 'down', talk: 0, look: [i % 2 ? .2 : -.1, -.85], pitch: -.15, noblink: true }));
    A(k, 'polizist', H.vor(k, 3.0, .15), -100, { emo: 'determined', look: [0, -.7], arms: D.FAEUSTE, talk: false, noblink: true }); }, { off: .4, mood: 'pause', weg: .5, cam: [[0, 960, 590, 1.1], [1.6, 960, 588, 1.115, 'lin']] });

  // ---------- 12: es kommt zurueck ----------
  // [[t, x, y], ...] weich verbunden (Catmull-Rom)
  const bahn = L => t => { let i = 1; while (i < L.length - 1 && t > L[i][0]) i++; const a = L[i - 1], b = L[i], p = L[i - 2] || a, q = L[i + 1] || b, u = clamp((t - a[0]) / (b[0] - a[0])), h = j => { const m0 = (b[j] - p[j]) / Math.max(.01, b[0] - p[0]) * (b[0] - a[0]), m1 = (q[j] - a[j]) / Math.max(.01, q[0] - a[0]) * (b[0] - a[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1; }; return [h(1), h(2)]; };
  Z([12], 'GO.s_rand', k => { k.sfx('wind', 0, .1); const p = bahn([[0, 1700, 900], [k.d * .55, 1600, 620], [k.d, 1420, 440]]), [x, y] = p(k.wt); rand(k, { emo: 'surprised', look: [[0, .5, .6], [k.d * .8, .5, .1]], arms: D.FAEUSTE, noblink: true }); waerme(k, x, y, .75); licht(k, p, { gr: .95 }); }, { off: -.2, cam: [1040, 520, 1.12], weg: .55 });
  Z([12, 'streift'], 'GO.s_bank', k => { const b = k.w('Streifen'), an = Math.min(b - .3, k.w('Eddas') + .15); k.sfx('magic', b, .12); const e = A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, emo: 'zu22', sp: K22.LID, blitz: b, noblink: true, talk: false });
    K22.kopfFrei(k, () => A(k, 'du14', [.86, -.2, 0], [[0, -112], [an * .5, -146, 'io'], [b, -178]], { arms: [[0, D.FAEUSTE], [.3, { L: [.5, .25, 'fist', 0, 'front'], R: [.5, .25, 'fist', 0, 'front'] }], [.55, 'down']], emo: [[0, 'surprised'], [b, 'touched']], look: [[0, -.5, -.6], [an * .55, -.7, 0], [an, -.7, .4]], noblink: true })); H.lampe(k, 'rot');
    const [hx, hy] = e.hip, m = e.ppm, p = bahn([[0, 1090, 130], [an * .55, hx + .6 * m, hy - .42 * m], [an, hx + .2 * m, hy - .12 * m], [b, hx - .22 * m, hy - .2 * m], [Math.min(b + .45, k.d - .3), hx - .1 * m, hy + .08 * m], [k.d, hx + .42 * m, hy - .1 * m]]), [x, y] = p(k.wt); waerme(k, x, y, .55, 900); const gl2 = clamp((k.wt - b) / .12) * (1 - clamp((k.wt - b - .55) / .45)); if (gl2 > 0) k.screen(c => { c.globalCompositeOperation = 'lighter'; for (const v of [-.2, -.075]) { c.save(); c.translate(hx + .05 * m, hy + v * m); c.scale(1, .17); schein(c, 0, 0, .36 * m, '#fff3cf', .55 * gl2); schein(c, 0, 0, .24 * m, '#ffffff', .3 * gl2); c.restore(); } }); /* alle Streifen leuchten auf */ licht(k, p, { gr: .85 }); }, { weg: [0, .45, 'lin'] });
  const OFFEN = { [RE]: [.3, .06, 'open', 0, 'front', undefined, .55], [LI]: RUHT }, LEER = { L: [.62, -.04, 'open', 0, 'front', undefined, .4], R: [.62, -.04, 'open', 0, 'front', undefined, .4] }, BEIDU = [.6, -.1, 0];
  Z([12, 'Dann'], 'GO.s_paar', k => { const l = Math.min(k.w('deiner'), k.d - .4); const e = A(k, 'eddaf', PL.GO.STANGEE.welt, PL.GO.STANGEE.blick, { arms: H.STANGE, emo: 'zu22', sp: K22.LID, noblink: true }); const d = A(k, 'du14', BEIDU, -112, { arms: OFFEN, emo: [[0, 'touched'], [l, 'surprised']], kopf: [[0, -30], [l, -20]], look: [[0, -.8, .3], [l, -.6, .85]], pitch: [[0, 0], [l, .18]], noblink: true }); H.lampe(k, 'rot'); k.sfx('plopp', l, .15);
    const [hx, hy] = [d.rechts[0] + .09 * d.ppm, d.rechts[1] + .02 * d.ppm], p0 = bahn([[0, e.hip[0] + .42 * e.ppm, e.hip[1] - .1 * e.ppm], [l * .5, (e.hip[0] + hx) / 2 + 60, hy - .3 * e.ppm], [l, hx, hy], [l + .1, hx, hy]]), p = t => t < l ? p0(t) : [hx, hy - Math.abs(Math.sin(clamp((t - l) / .3) * Math.PI)) * 16]; const [x, y] = p(k.wt); waerme(k, x, y, .5, 800); licht(k, p, { gr: .72 }); }, { weg: [.3, .8, 'lin'] });
  const aus = k => Math.min(k.w('aus'), k.d - .7);
  Z([12, 'geht'], 'GO.s_du', k => { const a = aus(k), d = A(k, 'du14', PL.GO.STANGED.welt, -112, { arms: OFFEN, emo: [[0, 'surprised'], [a + .3, 'neutral']], kopf: -22, look: [-.5, .8], pitch: .26, noblink: true }); H.lampe(k, 'rot'); const [x, y] = [d.rechts[0] + .1 * d.ppm, d.rechts[1] + .01 * d.ppm], e = t => 1 - gl(clamp((t - a) / .4)); waerme(k, x, y, t => .6 * e(t), 900); licht(k, () => [x, y], { gr: t => .5 + .55 * e(t), alpha: e, schweif: 0 }); }, { weg: .5, cam: [900, 600, 1.1] });
  Z([13], 'GO.s_du', k => { A(k, 'du14', [.62, .05, 0], -112, { arms: [[0, OFFEN], [.12, LEER]], emo: [[0, 'neutral'], [k.we('Hände') + .15, 'calmauf22']], look: [[0, -.3, .7], [k.w('hab'), -.7, 0]], pitch: [[0, .2], [k.w('hab'), 0]] }); H.lampe(k, 'rot'); }, { weg: [.2, .8, 'lin'], cam: [1000, 610, 1.1] });
  Z([14], 'GO.s_edda', k => edda(k, { emo: 'zuruhig22', pitch: [[0, .05], [k.w('Gut'), .05], [k.w('Gut') + .25, .16], [k.w('Gut') + .6, .03]], noblink: true }), { weg: .3 });
  Z([15], 'GO.s_edda', k => edda(k, { emo: [[0, 'zuruhig22'], [k.w('alle'), 'zu22'], [k.we('zehn') + .1, 'zuruhig22']], pitch: .05, noblink: true }), { cam: [900, 540, 1.15], weg: [.3, .8, 'lin'] });
  Z([16], 'GO.s_stange', k => { K22.abend(k); H.finger(k, { wer: 'edda', kante: 'stange', grundlos: 1, licht: 'abend', n: 10, dazu: [[0, 0], [k.w('Finger'), 1]], vol: .18 }); });
};
