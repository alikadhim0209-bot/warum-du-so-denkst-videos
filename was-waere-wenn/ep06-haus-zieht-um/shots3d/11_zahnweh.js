// Kapitel 11 – Montag, 6:00 bis 8:20: Matti hat Zahnweh und schläft nicht, also kommt kein Rums. Das Fenster bleibt schwarz, bis er am Tisch einnickt.
// Feste Plätze: Matti hinten (stuhlh, auf einem Kissen), DU steht links neben ihm, Mama sitzt rechts (stuhlr). Nur um 7:30 stehen DU und Mama am Fenster.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, ell, rr, smooth, col, INK } = T, BACKE = H.C.mattiw.kopfteil;

  require('../../engine/rig').EMO.zahnweh_blende = { eyes: 'squint', brow: [-8, -14], mouth: 'crooked' }; // geblendet
  require('../../engine/rig').EMO.zahnweh_wach = { eyes: 'open', brow: [10, 10], mouth: 'flat' }; require('../../engine/rig').EMO.zahnweh_starr = { eyes: 'wide', brow: [10, 10], mouth: 'flat' }; // stocksteif wach; starr nur in der Nahen

  // ---------- Requisiten ----------
  // Tisch von oben: gelbe Decke, Kakaotasse, darin ein großer Zahn
  P.reg('zahnweh_tischoben', (c, o, t) => {
    c.fillStyle = col('#ffe9b8'); c.fillRect(-1100, -700, 2200, 1400);
    for (const [x, y, f] of [[-820, -380, '#f0604d'], [-560, 420, '#5fae8a'], [690, -430, '#5fae8a'], [830, 330, '#f0604d'], [-880, 90, '#fffaf0'], [560, 480, '#fffaf0'], [-420, -470, '#fffaf0']]) { c.beginPath(); ell(x, y, 26)(c); c.fillStyle = col(f); c.fill(); }
    c.beginPath(); c.ellipse(-46, 54, 455, 440, 0, 0, 7); c.fillStyle = col('rgba(90,40,60,.22)'); c.fill();
    c.save(); c.scale(2.15, 2.15); P.draw(c, 'e6_kakaooben', { zahn: 0, spin: t * 12 }, t); c.restore();
    const x = 6 + Math.sin(t * 1.1) * 8, y = 4 + Math.cos(t * .9) * 6;
    for (let i = 0; i < 2; i++) { const u = ((t * .45 + i * .5) % 1); c.beginPath(); c.ellipse(x, y, 150 + u * 150, 145 + u * 145, 0, 0, 7); c.lineWidth = 9; c.strokeStyle = col(`rgba(200,140,95,${.6 * (1 - u)})`); c.stroke(); }
    c.save(); c.translate(x, y); c.rotate((-14 + t * 11) * Math.PI / 180); c.scale(3.1, 3.1);
    shape(c, smooth([[-36, -26], [-19, -40], [0, -31], [19, -40], [36, -26], [33, 6], [25, 45], [12, 40], [8, 16], [0, 9], [-8, 16], [-12, 40], [-25, 45], [-33, 6]]), '#ffffff', { lw: 5, shW: 12 }); line(c, [[-22, -24], [-25, -4]], 6, '#e6f2ff'); c.restore();
  });
  P.reg('zahnweh_uhr', c => { shape(c, rr(-15, -21, 30, 42, 5), '#6b3b22', { lw: 5, sh: false }); shape(c, ell(0, 0, 21), '#fffaf0', { lw: 6, sh: false }); line(c, [[0, 0], [0, -12]], 5); line(c, [[0, 0], [8, 4]], 5); });

  // ---------- Figuren und Tisch ----------
  // Augenringe zur dicken Backe
  const RINGE = (c, vorn, i) => { BACKE(c, vorn, i); if (!vorn) return; const g = i.g(151); for (const d of [-1, 1]) { if (Math.cos((d * 21 + i.w) * Math.PI / 180) < .25) continue; for (const [r, b, f] of [[31, 8, 'rgba(110,70,150,.75)'], [25, 5, 'rgba(110,70,150,.45)']]) { const q = []; for (let n = 0; n <= 12; n++) { const a = (25 + n * 130 / 12) * Math.PI / 180; q.push([d * 54 + Math.cos(a) * r * 1.05, i.ey + (f.includes('.75') ? 6 : 15) + Math.sin(a) * r * 1.2]); } line(g, q, b, f); } } };
  const PL = { matti: [1.95, 1.42], du: [1, 1.5], mama: [2.8, .7] }, WACH = { L: [-.12, .5, 'relax', 0, 'front', undefined, .6], R: [-.12, .5, 'relax', 0, 'front', undefined, .6] };
  const FAUST = { L: [-.12, .5, 'relax', 0, 'front', undefined, .6], R: [.86, -.52, 'fist', 0, 'front', undefined, .2] };
  const matti = (k, o = {}) => H.sitzt(k, 'mattiw', PL.matti, -90, { z: .64, arms: WACH, noblink: true, emo: 'zahnweh_wach', sp: { kopfteil: RINGE }, ...o });
  const du = (k, o = {}) => A(k, 'du13p', PL.du, -70, { ...o });
  const mama = (k, o = {}) => H.sitzt(k, 'mamah', PL.mama, 175, { ...o });
  // Kakao, Mamas Tasse, DUs Schale vor dem leeren Stuhl: immer dieselben Plätze; ab: Kakao ist beiseite geschoben (0..1), t: Rums
  const K0 = [1.98, .84], K1 = [1.5, .88];
  const tisch = (k, { ab = 0, t } = {}) => { const h = t === undefined ? 0 : k.kf(H.huepf(t, .1)), h2 = t === undefined ? 0 : k.kf(H.huepf(t + .03, .08)), q = { schatten: .5, breit: .07 };
    k.prop('e6_kakao', { welt: [K0[0] + (K1[0] - K0[0]) * ab, K0[1] + (K1[1] - K0[1]) * ab, .745], hoch: h, s: .85, ...q });
    k.prop('e6_mamatasse', { welt: [2.38, .75, .745], hoch: h2, s: .85, flip: 1, ...q });
    k.prop('e6_schale', { welt: [1.55, .3, .745], hoch: h, s: .85, ...q }); };
  const wecker = (k, um, fall) => [[-.5, 2.03, 0], [-.22, 2.23, 2], [-.36, 2.13, 1]].forEach(([x, y, f], i) => {
    const an = um !== undefined && k.t > um, w = an ? Math.sin(k.t * 9 + i * 2) * .012 : 0, o = { f, h: 6, m: 0, s: .6, klingelt: an ? 1 : 0, breit: .08 };
    if (i === 1 && fall !== undefined && k.t > fall) { const u = k.t - fall; k.prop('e6_wecker', { ...o, welt: [k.kf([[fall, x], [fall + .5, -.4, 'lin']]), k.kf([[fall, y], [fall + .3, 1.86, 'lin'], [fall + .5, 1.8, 'lin']]), 0], hoch: k.kf([[fall, .5], [fall + .12, .56, 'out'], [fall + .5, .02, 'in'], [fall + .6, .08, 'out'], [fall + .7, .02, 'in']]), rot: Math.min(1, u / .5) * 98 }); }
    else k.prop('e6_wecker', { ...o, welt: [x + w, y, .5] }); });

  // ================= Kinderzimmer: 6:00 =================
  // 1 Das Bett ist leer
  Z(1, 'zimmer_ma_bett', k => { H.uhr(k, '6:00', .3); wecker(k); }, { mood: 'schleich' });
  // 2 Drei Wecker tanzen, einer fällt
  Z([1, 'Nebenan'], 'zimmer_ma_bett', k => { wecker(k, .1, 1.2); k.sfx('bell', .1, .6); k.sfx('thud', 1.7, .35); }, { weg: .5, cam: [1250, 560, 1.2] });

  // ================= Küche: warten auf den Rums =================
  // Beide stehen hinter dem leeren Tisch und greifen die Tischkante
  const fest = (a, b) => ({ L: [a, b, 'grip', 0, 'front', undefined, .35], R: [a, b, 'grip', 0, 'front', undefined, .35] });
  const klammern = (k, o = {}) => { A(k, 'mamah', [1.05, 1.34], -55, { arms: { ...fest(.48, .33), R: fest(.4, .72).R }, noblink: true, emo: 'determined', ...o.mama }); A(k, 'du13p', [1.92, 1.42], -62, { arms: fest(.4, .16), noblink: true, emo: 'worried', ...o.du }); };
  // 3 Festhalten
  Z([1, 'Dann'], 'kueche_sw_tischg', k => klammern(k, { du: { look: [.1, -.8] }, mama: { look: [-.1, -.7] } }), { weg: .5 });
  // 4 Es kommt keiner. Nur die Augen gehen
  Z([1, 'Kein'], 'kueche_sw_tischg', k => { klammern(k, { du: { emo: 'neutral', look: [[0, .1, -.8], [.35, .1, -.8], [.55, -.9, -.1]] }, mama: { emo: 'deadpan', look: [[0, -.1, -.7], [.15, -.1, -.7], [.35, .9, .1]] } }); k.sfx('tick', .3, .3); }, { weg: .5, cam: [1060, 440, 1.2] });

  // ================= Am Tisch =================
  // 5 Dicke Backe, Schal, Kakao
  Z(2, 'kueche_sw_tisch', k => { const w = k.w('dicken');
    matti(k, { look: [[0, 0, .7], [w, 0, .7], [w + .3, 0, 0]] });
    mama(k, { look: [.4, .1], emo: 'worried' }); du(k, { look: [[0, .7, .4], [1.6, .7, .4], [1.9, 1, 0]] }); tisch(k); });
  // 6 Matti nah: stocksteif wach
  Z([2, 'Er'], 'kueche_sw_tischg', k => { matti(k, { emo: 'zahnweh_starr', look: [0, 0] }); du(k, { look: [.7, .4] }); tisch(k); }, { weg: .5, cam: [1120, 480, 1.2] });
  // 7 Halb acht: DU klopft an die schwarze Scheibe
  const amFenster = (k, d = {}, m = {}) => { A(k, 'du13p', d.ort || [-.27, 1.62, d.z || 0], 80, { noblink: true, ...d }); A(k, 'mamah', m.ort || [1.05, 1.6], 172, { noblink: true, ...m }); };
  Z(3, 'kueche_sw_fen', k => { H.uhr(k, '7:30', .1); const a = 1.3, r = (x, y) => ({ R: [.2, .92, 'relax'], L: [x, y, 'fist', 0, 'back', undefined, .3] });
    amFenster(k, { arms: [[0, 'down'], [a - .5, r(.66, -.74)], [a, r(.74, -.86)], [a + .45, r(.64, -.76)], [a + .9, r(.74, -.86)]], z: .22 }, { emo: 'deadpan', look: [-.4, -.1] });
    for (const t of [a, a + .9]) k.sfx('knock', t, .4); });
  // 8 Mama wie an der Haltestelle
  Z(4, 'kueche_sw_tischg', k => { matti(k, { look: [0, .2] });
    amFenster(k, { ort: [-.47, 1.62], arms: { R: [.2, .92, 'relax'], L: [.74, -.86, 'fist', 0, 'back', undefined, .3] } }, { ort: [.88, 1.55], blick: -80, emo: 'deadpan', pitch: .35, look: [-.2, .8], arms: { R: [.18, .93, 'relax'], L: [-.28, .32, 'fist', 0, 'front', undefined, .6] }, hold: { L: { p: 'zahnweh_uhr', y: 4, s: 1.25, under: false } } });
    tisch(k); k.sfx('tick', .2, .4); }, { weg: .5, cam: [1060, 500, 1.15] });
  // 9 Zwanzig nach acht: die Augen fallen zu
  Z(5, 'kueche_sw_tisch', k => { k.text('8:20', { at: [960, 92], size: 110, t0: .1, t1: 1.6, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .1, .5); const n = k.w('nickt');
    mama(k, { look: [.3, .2] }); matti(k, { arms: FAUST, emo: [[0, 'tired'], [n + .2, 'sleep']], tilt: [[0, 0], [n, 0], [n + .7, 7]], pitch: [[0, 0], [n, 0], [n + .7, .5]], look: [0, .4], talk: .16 });
    du(k, { look: [.7, .4] }); tisch(k); }, { mood: 'ruhig' });
  // 10 DU zieht den Kakao gerade noch weg
  Z([5, 'Kakao'], 'kueche_sw_tischg', k => { const u = k.kf([[0, 0], [.2, 0], [.55, 1, 'out']]);
    du(k, { emo: 'surprised', noblink: true, look: [.4, .4], arms: { L: [.2, .9, 'relax'], R: [k.kf([[0, 1.1], [.2, 1.15], [.55, .66, 'out']]), .3, 'grip', 0, 'front', undefined, .5] } });
    matti(k, { arms: FAUST, emo: 'sleep', tilt: 7, pitch: k.kf([[0, .5], [.6, .8]]), talk: .16 }); tisch(k, { ab: u }); k.sfx('swish', .22, .3); }, { weg: .5 });
  // 11 Rums, sofort. Matti schläft weiter
  Z(6, 'kueche_sw_tisch', k => { const hoch = k.kf([[0, 0], [.02, 0], [.12, -34, 'out'], [.28, 0, 'in']]);
    mama(k, { emo: 'surprised', noblink: true, dy: hoch, arms: 'front' }); matti(k, { arms: FAUST, emo: 'sleep', tilt: 7, pitch: .5, dy: hoch * .5, talk: .16 }); du(k, { emo: 'surprised', noblink: true, dy: hoch }); tisch(k, { ab: 1, t: .02 }); H.rums(k, .02); }, { weg: .5, cam: [880, 462, 1.17] });

  // ================= Alles weiß =================
  // 12 Mama kneift die Augen zusammen
  Z(7, 'kueche_ei_fen', k => { A(k, 'mamah', [.85, 1.65], [[0, 190], [.1, 190], [.7, 232]], { emo: [[0, 'surprised'], [.3, 'zahnweh_blende']], noblink: true }); k.sfx('swish', 0, .3); });
  // 13 Im Kakao schwimmt ein Zahn
  Z([7, 'Und'], 'kueche_tg_tischg', k => { H.gross(k, 'zahnweh_tischoben', { s: 1, pop: 0 }); k.sfx('plopp', k.w('schwimmt'), .4); }, { weg: .5 });
};
