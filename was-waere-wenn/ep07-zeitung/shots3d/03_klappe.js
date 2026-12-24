// Folge 7, Kapitel 03 klappe (Teil A): Heimweg im Abendrot, Jules Bitte, das Butterbrot im Vanilleeis-Zettel.
// Montag, 20 Uhr. DU guckt auf den gelben Block, bis das Butterbrot kommt. Jule: 1 Pflaster, Augenringe .2 (macht H.jule).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 3), { Z, F } = H, { P, shape, line, rr, ell, poly, clamp, rnd, kf } = T;
  const JW = [-.2, 4.2], DW = [1.3, 4.15], RAD = [-1.45, 4.55], KL = [.55, 4.575, 1.215]; // Standorte aus sets/fahrten/e7_tor.py
  const fern = (k, a) => k.sfx('wind', 0, a || .12);

  // ---------- eigene Requisiten ----------
  P.reg('e7a_werbung', c => { // Schildchen "Keine Werbung", unten herzhaft abgebissen. 30 x 20 Einheiten x 4
    shape(c, q => { q.moveTo(-60, -30); q.lineTo(60, -30); q.lineTo(60, 14); q.quadraticCurveTo(50, 4, 42, 16); q.quadraticCurveTo(34, 2, 26, 14); q.quadraticCurveTo(17, 0, 9, 14); q.quadraticCurveTo(2, 4, -4, 22); q.lineTo(-60, 30); q.closePath(); }, '#fffdf4', { lw: 5, shW: 6 });
    H.tx(c, 'KEINE', -4, -20, 18); H.tx(c, 'WERBUNG', -4, -5, 18, F.TINTE, { max: 96 }); for (const [x, y] of [[-46, 18], [-34, 17]]) H.fl(c, ell(x, y, 3), 'rgba(42,33,64,.55)'); });
  P.reg('e7a_prospekt', c => { shape(c, rr(-130, -300, 260, 300, 6), '#fffdf4', { lw: 12, shW: 30 }); H.fl(c, rr(-124, -110, 248, 104, 4), F.ROT); H.tx(c, 'ANGEBOT', 0, -58, 50, '#ffffff'); H.fl(c, rr(-124, -294, 248, 70, 4), F.KLAPPE); H.zeilen(c, -100, -196, 200, 4, 22, 7); });
  P.reg('e7a_streifen', (c, o) => { const f = [F.ROT, '#fffdf4', F.KLAPPE][o.i % 3]; shape(c, poly([[-14, -120], [14, -116], [17, 110], [2, 122], [-14, 108]]), f, { lw: 9, sh: false }); line(c, [[-4, -80], [5, 70]], 5, o.i % 3 === 1 ? F.ROT : '#fffdf4'); });

  // ---------- Kuerzel ----------
  const klappe = (k, o = {}) => k.prop('e7_klappe', { welt: KL, schatten: 0, blick: -90, breit: 128, ...o });
  const schild = k => k.prop('e7a_werbung', { welt: [.56, 4.52, .8], schatten: 0, s: .8, rot: -4 });
  const rad = (k, w = RAD, o = {}) => k.prop('e7_rad', { welt: [w[0], w[1], .14], blick: 0, staender: 1, ...o });
  const jule = (k, w, b, o = {}) => H.jule(k, w, b, { emo: 'tired', noblink: k.d < 1.9 || k.t < .4, ...o, extra: { tasche: 1, ...(o.extra || {}) } });
  // DU haelt den Block vor den Bauch und schreibt; guckt drauf
  const BLOCK = { L: [-.1, .56, 'grip', 0, 'front', undefined, .62], R: [-.2, .46, 'grip', 0, 'front', undefined, .72] };
  const block = (o = {}) => ({ arms: BLOCK, hold: { L: H.halt('du14', 'e7_block', { oben: 1, s: 1.25, y: -14, voll: o.voll }), R: H.halt('du14', 'e7_bleistift', { rot: -60, s: .9 }) }, look: [0, 1], pitch: .45, emo: 'neutral' });
  const du = (k, w, b, o = {}) => H.du(k, w, b, { ...block(), noblink: k.d < 1.9 || k.d > 2.6, ...o });

  // ===== Z1 Heimweg: die Runde =====
  Z(1, 'ST.a_lang', k => { k.mood('gemuetlich'); fern(k, .2); const u = k.t * .62, x = 1.5 - u;
    H.uhr(k, [62.22, -1.5, 14.18], 20, 0, 1.43, { art: 'zeiger' });
    jule(k, [[0, x + u, 4.35], [k.d, 1.5 - k.d * .62, 4.35, 'lin']], 180, { legs: 'walk', arms: { L: [.12, .9, 'relax'], R: [-.05, .52, 'grip', 0, 'front', undefined, .7] }, kopf: 14, look: [.5, 0], emo: 'smile' });
    rad(k, [x - .12, 3.86], { blick: 180, wheel: -u * 3.3, staender: 0 });
    du(k, [[0, 1.6, 3.2], [k.d, 1.6 - k.d * .62, 3.2, 'lin']], 180, { legs: 'walk' });
  }, { weg: [0, .35, 'lin'] });
  S([1, 'Zwanzig'], 'e7_strasse_c', { fahrt: 'e7_strasse_e7a_runde' }, k => { k.weg([0, .7, 'lin']); const t1 = k.w('zwanzig', 2), te = k.d; // Punktspur: eine Seite hoch, andere wieder runter
    k.sfx('click', .15, .2); k.sfx('click', t1, .2);
    const G = q => q < .5 ? [9 + q * 2 * 42.6, 3.5, .16] : [51.6 - (q - .5) * 2 * 50, -3.6, .16], n = 74, u = kf([[0, 0], [.12, 0], [t1 - .1, .5, 'io'], [te - .35, 1, 'io']], k.t);
    k.draw(c => { for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q > u) break; const p = k.p3(...G(q)), r = Math.max(2.4, p.ppm * .2); c.beginPath(); c.ellipse(p.x, p.y, r, r * .5, 0, 0, 7); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = Math.max(1, r * .2); c.strokeStyle = '#2a2140'; c.stroke(); } });
    jule(k, [7.9, 4.3], -35, { emo: 'neutral', arms: [[0, { L: [.24, .95, 'relax'], R: [.75, -.1, 'point', 0, 'front'] }], [t1, { L: [.24, .95, 'relax'], R: [.6, .3, 'point', 0, 'front', undefined, .5] }]] });
    du(k, [7.4, 3.2], 160);
  });
  Z([1, 'Nummer'], 'ST.a_drueb', k => {
    H.A(k, 'julemama', [.25, -4.35], 82, { emo: 'smile', arms: [[0, 'down'], [.2, { L: [.24, .95, 'relax'], R: [.5, -.5, 'open', .12, 'front'] }]] });
    jule(k, [-.35, .5, 0], -84, { emo: 'neutral', arms: [[0, 'down'], [.45, { L: [.24, .95, 'relax'], R: [.6, -.35, 'open'] }]] });
  }, { weg: .5 });
  Z([1, 'Gegenüber'], 'TO.a_nah', k => { k.cam([[0, 1000, 555, 1.06], [k.d, 960, 540, 1, 'io']]); k.sfx('boing', .5, .16);
    klappe(k, { zitter: [[0, 0], [.48, 0], [.5, 1], [1.2, 0, 'lin']] }); schild(k);
    const t0 = k.w('Das', 2);
    du(k, [[0, 2.7, 4.2], [t0 - .5, 2.7, 4.2], [t0 + .5, 1.2, 4.2, 'out']], 180, { noblink: true, legs: [[0, 'stand'], [t0 - .5, 'walk'], [t0 + .5, 'stand']] });
  }, { weg: .5 });

  // ===== Z2 bis 4: die Bitte =====
  const szeneP = (k, j = {}, d = {}, o = {}) => { rad(k, [-1.05, 4.55]); if (!o.kl0) { klappe(k, o.kl); schild(k); } const jj = jule(k, JW, j.blick === undefined ? -12 : j.blick, j), dd = du(k, DW, d.blick === undefined ? 178 : d.blick, d); return [jj, dd]; };
  Z(2, 'TO.a_prof', k => szeneP(k, { emo: 'smile', arms: [[0, 'down'], [.4, H.BITTE], [1.9, 'down']], kopf: 10 }), { weg: [0, .5, 'lin'] });
  Z(3, 'TO.a_gegen', k => { jule(k, JW, 45, { emo: 'smile', noblink: true });
    du(k, DW, 120, { look: [[0, 0, 1], [.15, 0, 1], [.38, .5, 0]], pitch: [[0, .45], [.15, .45], [.4, 0]], emo: [[0, 'neutral'], [.2, 'annoyed']], noblink: true }); }, { weg: .5, cam: [900, 520, 1.15] });
  // zwei nahe Fahrten, eine auf Jule, eine auf DU (sonst siebenmal dieselbe Zweier-Einstellung)
  const nahS = (at, wer, fn, weg = [0, 1, 'lin']) => S(at, 'e7_tor_c', { fahrt: 'e7_tor_e7a_' + wer }, k => { k.weg(weg); k.schaerfe(2.6, 4); klappe(k); schild(k); fn(k); });
  Z(4, 'TO.a_prof', k => { szeneP(k, { emo: 'neutral', arms: { L: [.24, .95, 'relax'], R: [.5, .3, 'point', 0, 'front', undefined, .6] } }, { look: [.6, .1], pitch: 0, emo: 'annoyed' }); }, { weg: [.5, .8, 'lin'] });
  nahS([4, 'Eure'], 'jule', k => jule(k, JW, -28, { emo: 'neutral', noblink: true, look: [.5, 0], arms: [[0, 'down'], [.12, { L: [.62, -.5, 'pointup', 0, 'front'], R: [.24, .95, 'relax'] }]] }));

  // ===== Z5 Feder gegen Werbung =====
  Z(5, 'TO.a_nah', k => { k.sfx('tick', .55, .25); klappe(k, { zitter: [[0, 0], [.53, 0], [.55, .8], [1.1, 0, 'lin']] }); schild(k); }, { weg: .5, cam: [[0, 1010, 570, 1.08], [1.9, 1060, 600, 1.35, 'io']] });
  H.bild([5, 'Gegen'], k => { const z = .3; k.sfx('flap', z, .45); k.sfx('munch', z + .12, .35); const K = H.schnapp(z, 62);
    H.voll(k, 'e7_kastennah', { ...K });
    k.draw(c => { const t = k.t; if (t < z + .05) { const y = kf([[0, 640], [z, 330, 'out']], t); c.save(); c.beginPath(); c.rect(0, 420, 1920, 700); c.clip(); c.translate(980, y + 380); c.rotate(-.03); c.scale(1.35, 1.35); P.draw(c, 'e7a_prospekt', {}); c.restore(); }
      else for (let i = 0; i < 9; i++) { const s = t - z - .1 - (i % 3) * .05; if (s < 0) continue; c.save(); c.translate(760 + i * 52 + (rnd(i) - .5) * 160 * s, 690 + 300 * s + 900 * s * s); c.rotate((rnd(i + 5) - .5) * (.5 + 4 * s)); P.draw(c, 'e7a_streifen', { i }); c.restore(); } }, true);
    k.draw(c => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ffc9b4'; c.fillRect(-400, -300, 2720, 1680); c.restore(); }, true); // Abendrot wie draussen
  });
  Z([5, 'An'], 'TO.a_nah', k => { klappe(k); H.voll(k, 'e7_zaehlhand', { wer: 'jule', nur: 'links', n: 1, pflaster: 1, daumen: 0, s: 1.25, x: 780, rot: [[0, 4], [1.8, 1]], y: [[0, 1150], [.28, 660, 'out'], [1.8, 645, 'lin']] }); }, { weg: .5, scharf: [.4, 7] });

  // ===== Z6 bis 8 =====
    Z(6, 'TO.a_prof', k => { k.mood('ruhig'); const t0 = k.w('eine'); // von der Seite: Zeitung und Klappe sind frei zu sehen
    szeneP(k, { blick: -16, emo: 'neutral', lean: [[0, 0], [t0 - .2, 0], [t0 + .4, 9]], pitch: [[0, 0], [t0 - .2, .1], [t0 + .4, .2]], look: [.4, .2], arms: { L: [-.12, .6, 'grip', 0, 'front', undefined, .5], R: [-.12, .5, 'grip', 0, 'front', undefined, .98] }, hold: { R: H.halt('jule14z', 'e7_zeitung', { gefaltet: 1, x: -42, y: -22, rot: 0 }) } }); }, { weg: [.2, .6, 'lin'], cam: [860, 540, 1.14] });
  Z([6, 'Mir'], 'TO.a_gegen', k => { du(k, DW, 125); jule(k, JW, 50, { emo: 'neutral', look: [[0, -1, .6], [.4, -1, .6], [.6, 1, .6]], pitch: .2, noblink: true, arms: { L: [.6, -.6, 'open', 0, 'front'], R: [.66, -.42, 'open', 0, 'front'] } }); }, { weg: 1, cam: [1130, 500, 1.18] });
  nahS(7, 'du', k => { const tip = (x, y) => ({ L: BLOCK.L, R: [x, y, 'grip', 0, 'front', undefined, .72] }); // zaehlt mit dem Stift die Kaestchen ab
    du(k, DW, 205, { arms: [[0, tip(-.2, .3)], [.4, tip(-.2, .46)], [.8, tip(-.08, .3)]], look: [0, 1], pitch: .5 }); }, [0, .8, 'lin']);
  Z(8, 'TO.a_nah', k => { klappe(k); schild(k); du(k, [1.13, 4.2], 178); jule(k, [-.08, 4.2], -40, { emo: 'smile', look: [.8, -.1], kopf: 20, noblink: true, arms: 'behind' }); }, { weg: .5, cam: [960, 530, 1.02] });

  // ===== Z9, 10: die Regel =====
  H.bild(9, k => { k.sfx('paper', .1, .25); H.voll(k, 'e7_stapelnah', { n: 13, raus: [[0, 0], [.3, 0], [1.1, .22, 'io']], sack: 0, hand: 'jule', x: 860, y: 520, s: 1.05 }); }, { grund: 'holz' });
  nahS([9, 'im'], 'jule', k => jule(k, JW, -24, { emo: 'neutral', noblink: true, look: [.5, 0], arms: [[0, 'down'], [.2, { L: [.42, .3, 'open', 0, 'front', undefined, .6], R: [.24, .95, 'relax'] }]] }), [.3, 1, 'lin']);
  // Jule stellt es sich vor: die Zeiger laufen von 20 Uhr weiter bis Punkt sechs, dann erst die Glocke (die wichtigste Regel der Folge)
  S(10, 'e7_strasse_c', { fahrt: 'e7_strasse_e7a_turm' }, k => { k.weg(.5); const u = k.kf([[0, 0], [.2, 0], [.8, 1, 'io']]), mi = 120 * u; k.sfx('bell', .88, .3); k.cam([[0, 960, 540, 1], [2, 960, 540, 1.07, 'lin']]); H.uhr(k, [62.22, -1.5, 14.18], 8 + 10 * u - mi / 60, mi, 1.43, { art: 'zeiger' }); });
  Z([10, 'Altpapier'], 'TO.a_prof', k => { k.sfx('paper', .1, .35); szeneP(k, { arms: { L: [.24, .95, 'relax'], R: [[-.05, .4, 'grip', 0, 'front', undefined, .75]][0] }, hold: { R: H.halt('jule14z', 'e7_butterbrot', { s: 1.25, x: 45, y: -14 }) }, look: [.2, .7] }); }, { weg: .8, cam: [820, 540, 1.15] });

  // ===== Z11 Butterbrot im Vanilleeis-Zettel =====
  const BROT = { arms: { L: [.05, .5, 'grip', 0, 'front', undefined, .7], R: [.05, .42, 'grip', 0, 'front', undefined, .8] }, hold: { R: H.halt('jule14z', 'e7_butterbrot', { s: 1.3, x: 60, y: -14 }) } };
  const brotNah = (k, d) => { klappe(k); schild(k); du(k, [1.18, 4.2], 178, d); jule(k, [-.1, 4.2], -30, { arms: { L: [-.02, .5, 'grip', 0, 'front', undefined, .6], R: [.1, .4, 'grip', 0, 'front', undefined, .35] }, hold: { R: H.halt('jule14z', 'e7_butterbrot', { s: 1.2, x: 0, y: -34 }) }, kopf: 10, look: [.3, .7], pitch: .25 }); }; // vor dem Zaun, damit man das Brot sieht
  Z(11, 'TO.a_nah', k => brotNah(k, { look: [[0, 0, 1], [.7, 0, 1], [1, .6, .5]], pitch: [[0, .6], [.7, .6], [1.1, .15]] }), { weg: .5, cam: [[0, 960, 540, 1.02], [1.85, 930, 570, 1.1, 'io']] });
  Z([11, 'Vorne'], 'TO.a_nah', k => { brotNah(k, { look: [.6, .5], pitch: .15 }); H.satz(k, 11, { hand: 'BLEI', fett: 1, alt: 1 }); }, { weg: .5, cam: [930, 570, 1.1] }); // bleibt nach "Vanilleeis" 1,2 s frei stehen

  // ===== Z12 Herr Blei und sein Loeffel =====
  const BISS = { ...BROT, hold: { R: H.halt('jule14z', 'e7_butterbrot', { s: 1.3, x: 60, y: -14, biss: 1 }) } };
  S(12, 'e7_tor_c', { fahrt: 'e7_tor_e7a_jule', off: .22 }, k => { k.weg([.1, .7, 'lin']); k.schaerfe(2.6, 4); klappe(k); schild(k); k.sfx('munch', .15, .35); jule(k, JW, -30, { ...BISS, emo: 'neutral', look: [.5, .1] }); });
  Z([12, 'Kam'], 'TO.a_gegen', k => { jule(k, JW, 45, { ...BISS, look: [-.4, 0] }); du(k, DW, 120, { look: [.6, .1], pitch: 0, emo: [[0, 'neutral'], [.5, 'smug']] }); }, { weg: [.4, .8, 'lin'], cam: [900, 520, 1.12] });
  const rand = k => k.screen(c => { const g = c.createRadialGradient(960, 540, 560, 960, 540, 1080); g.addColorStop(0, 'rgba(255,246,223,0)'); g.addColorStop(.62, 'rgba(255,246,223,.75)'); g.addColorStop(1, '#fff6df'); c.save(); c.scale(1, 1); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.restore(); });
  Z([12, 'stand'], 'ST.t_tot', k => { H.A(k, 'bleip', [1.0, -.7, 0], -52, { look: [0, -1], pitch: -.8, emo: 'curious', noblink: true }); rand(k); }, { weg: .5, cam: [[0, 960, 570, 1.13], [1.2, 960, 570, 1.2, 'lin']] }); // Tagesansicht: es war morgens
  Z([12, 'Mit'], 'ST.t_tot', k => { k.sfx('wind', 0, .3); H.A(k, 'bleip', [4.2, -3.2, .14], -62, { look: [0, -1], pitch: -.8, emo: 'curious', noblink: true, arms: [[0, { L: [.3, .8, 'relax'], R: [.5, .1, 'grip', 0, 'front'] }], [.15, { L: [.85, -.25, 'grip', 0, 'front'], R: [.5, .1, 'grip', 0, 'front'] }]], hold: { L: H.halt('bleip', 'e7_schuessel', { leer: 1, s: 1.7 }), R: H.halt('bleip', 'e7_loeffel', { rot: 90, s: 2, x: 0, y: -110 }) } }); rand(k); }, { weg: .5, cam: [900, 630, 1.2] });

  // ===== Z13, 14 =====
  Z(13, 'TO.a_gegen', k => { jule(k, JW, 45, { emo: 'neutral', look: [-.4, 0] }); du(k, DW, 130, { arms: [[0, BLOCK], [.6, { L: [.1, .82, 'grip', 0, 'front', undefined, .3], R: [-.05, .78, 'grip', 0, 'front', undefined, .4] }]], look: [[0, 0, 1], [.9, .5, 0]], pitch: [[0, .4], [1, 0]] }); }, { weg: .8, cam: [880, 520, 1.15] });
  nahS(14, 'jule', k => jule(k, JW, -26, { emo: 'smile', look: [.5, 0], pitch: [[0, 0], [.2, 0], [.4, .4], [.65, 0]] }), [.6, 1, 'lin']);
  Z([14, 'Man'], 'TO.a_gegen', k => { k.sfx('snore', 1.2, .08); const t = [[0, -1.75, 2.6, 0], [k.d, -2.1, .2, 0, 'lin']], y = kf([[0, 2.6], [k.d, .2, 'lin']], k.t);
    rad(k, [0, 0], { welt: [-.95 - .35 * k.t / k.d, y - .1, 0], blick: -98, wheel: -y * 3.3, staender: 0 }); jule(k, t, -95, { legs: 'walk', weich: 2, arms: { L: [.12, .9, 'relax'], R: [.12, .55, 'grip', 0, 'front', undefined, .6] } });
    du(k, DW, 215, { arms: 'down', hold: undefined, look: [.3, 0], pitch: 0, noblink: true }); }, { weg: [.2, .6, 'lin'] });
};
