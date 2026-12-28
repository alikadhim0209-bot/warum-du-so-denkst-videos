// 26 hochgucken, Abschnitt c (Z12 bis Z19): Schirm hoch, das grosse Bild, "Du guckst mich nie an.", "Wann?"
module.exports = (S, X, E) => {
  const { fa, H } = E, { mix, gl, wert } = H, { clamp, rnd, EMO } = X, { createCanvas } = require('@napi-rs/canvas'), MN = 'maisnacht_a', D = Math.PI / 180;
  // Mienen, die es im Baukasten nicht gibt: feuchte Augen ohne Laecheln
  Object.assign(EMO, { c_staunt: { eyes: 'shine', brow: [20, 14], mouth: 'c_spalt' }, c_kind: { eyes: 'open', brow: [16, 20], mouth: 'smile' }, c_offen: { eyes: 'shine', brow: [24, 14], mouth: 'o' }, c_begreift: { eyes: 'shine', brow: [10, 26], mouth: 'c_spalt' }, c_fragt: { eyes: 'shine', brow: [9, 10, 12], mouth: 'c_spalt' }, c_still: { eyes: 'shine', brow: [8, 18], mouth: 'c_ernst' }, c_wann: { eyes: 'shine', brow: [0, 8, 16], mouth: 'c_spalt' }, c_dreht: { eyes: 'shine', brow: [18, 20], mouth: 'o' } });
  Object.assign(require('../../engine/mund.js').MIENE, { c_spalt: { e: -.12, w: .92, o: .9, Rauf: 9, Rbr: 14, Rrund: .55, y: 5 }, c_ernst: { e: -.3, w: .95, o: .9, Rbr: 17, y: 5 } });   // Lippen einen Spalt offen | geschlossen, ernst
  { const HA = require('../../engine/haende.js').HAND, zwei = h => ({ ...h, Z: [[15, 19], [17, 39], [17, 57], 14], M: [[5, 22], [4, 43], [5, 62], 14.5] }); HA.c_zwei = { v: zwei(HA.peace.v), r: zwei(HA.peace.r) }; }   // Zeige- und Mittelfinger gestreckt nebeneinander
  const atem = (k, o = {}) => (o.h || 1) * Math.sin((k.T * (o.f || .32) + (o.p || 0)) * 2 * Math.PI);   // ruhiger Atem; f = Zuege je Sekunde
  const probe = k => { const kk = Object.create(k); kk.ctx = createCanvas(8, 8).getContext('2d'); kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; return kk; };   // rechnet eine Figur, ohne zu malen

  // blinz: 99 schiebt den Lidschlag bei Mienenwechsel weg: bei feuchten Augen malt der Baukasten dabei Glanzpunkte neben das Lid. Der natuerliche Lidschlag bleibt
  const HOCH = -.55;   // Schirm oben: so weit, dass beide Augen ganz frei sind
  // Papa kniet. Der Schirm dreht mit dem Kopf (mdreh) und geht beim Hochschauen mit. o.hand = 0..1 (Zahl oder Keyframes): Hand L fasst mit zwei Fingern den Schirm, o.zitter in Kopfeinheiten
  const papa = (k, o = {}) => { const { hand, zitter = 0, tief = E.ZU, kopf = 0, pitch = 0, ...r } = o, kk = probe(k), kp = wert(k, kopf), pi = wert(k, pitch), h = wert(k, hand, 0), zt = wert(k, zitter), t0 = wert(k, tief), z = zt * (Math.sin(k.T * 47) * .6 + Math.sin(k.T * 31 + 1) * .4);
    const t = t0 + (t0 < .9 ? Math.min(0, pi) * .34 : 0) + z * .004, g = { kopf: kp, pitch: pi, tief: t, ...r }, a = E.kniet(kk, g), md = a.dreh + kp, F = { ...g, mdreh: md }; if (h <= .001) return E.kniet(k, F);
    const sx = Math.sin(md * D), q = a.r / 150, ti = (wert(k, r.lean, 0) * .5 + wert(k, r.tilt, 0)) * D, bx = sx * 120 - (150 - Math.abs(sx) * 25) * .76, by = 62 * t - 38 + z, Z = [a.head[0] + (bx * Math.cos(ti) - by * Math.sin(ti)) * q, a.head[1] + (bx * Math.sin(ti) + by * Math.cos(ti)) * q]; let px = Z;
    for (let i = 0; i < 4; i++) { const b = E.kniet(kk, { ...F, greif: { L: { px, k: 1 } } }), s = b.spitzeL; px = [px[0] + (Z[0] - s[0]) * .9, px[1] + (Z[1] - s[1]) * .9]; }
    px = [px[0] - 4 * h * (1 - h) * 130 * q, px[1]]; return E.kniet(k, { ...F, greif: { L: { px, k: h } } }); };   // unterwegs im Bogen aussen am Gesicht vorbei
  // DU von hinten ueber die Schulter, unscharf am linken Rand
  const schulter = (k, o = {}) => E.du(k, { welt: [-1.06, -3.0, 0], zu: [.1, -1.0], weich: 4, lean: -4 + .8 * atem(k, { p: .3 }), emo: 'worried', ...o });
  // Licht des Bildes wandert ueber das Gesicht: x von -1 (links) bis 1
  const licht = (k, a, st, x = 0) => k.draw(c => { c.globalCompositeOperation = 'screen'; H.schein(c, a.head[0] + wert(k, x) * a.r, a.head[1] - a.r * .75, a.r * 1.8, '205,226,255', wert(k, st)); });

  // ===== Z12, Z13: zwei Finger an den Schirm. Hoch. Eine Einstellung, kein Schnitt =====
  S(12, MN, fa('papanah'), k => { const f = k.w('Schirm'), h = k.l(13) - .03, oben = h + .85; k.weg([[0, 0], [h, .16, 'lin'], [h + 1.2, .27], [k.d, .34, 'lin']]); k.hand(2); k.schaerfe(4.2, 4);
    k.sfx('stoff_1', .25, .22); k.sfx('stoff_3', h + .05, .3);
    E.hinten(k, 1); schulter(k);
    const p = papa(k, { hand: [[.12, 0], [f + .05, 1], [oben - .12, 1], [oben + .38, 0]], zitter: [[f, 0], [f + .25, 3.2], [h, 4], [h + .35, 0]], tief: [[0, E.ZU], [h, E.ZU], [h + .12, E.ZU + .05], [oben, HOCH - .1], [oben + .5, HOCH]],
      kopf: [[0, 4], [h, 2], [oben + .55, 0], [oben + .95, 6]], pitch: [[0, .22], [f, .1], [h, .16], [oben, -.02], [oben + .5, -.05], [oben + .95, -.6]], look: [[0, -.5, .8], [h, -.5, .7], [h + .5, -.35, .3], [oben + .1, -.55, .12], [oben + .42, -.5, .1], [oben + .62, .05, -1]],
      emo: [[0, 'c_still'], [h + .15, 'c_fragt'], [oben + .1, 'c_staunt'], [oben + .75, 'c_offen']], noblink: true, traenen: [[0, 0], [oben + .9, 0], [k.d, .3]], lean: k.kf([[0, 3], [f, 1], [h, 2.5], [oben, -1], [k.d, -3]]) + .9 * atem(k, { f: .5 }) * (k.t > f && k.t < h ? .3 : 1),
      dy: 122, arms: { L: [.10, .62, 'c_zwei', 0, 'front', undefined, .4, [1, .7, .1]], R: [.16, .80, 'relax'] } });
    licht(k, p, [[0, .05], [h, .05], [oben, .1], [k.d, .13]], [[h, -.7], [k.d, .25]]); E.vorn(k); });

  // ===== Z14: hinauf zum Bild =====
  const punkte = (k, t0, w = [-1.2, 20, 13.5], m = 17) => k.draw(c => { c.globalCompositeOperation = 'screen'; for (let i = 0; i < 60; i++) { const u = (k.t - t0 - 1.3 * rnd(i + 3)) / (1.2 + 1.3 * rnd(i + 5)); if (u >= 1) continue; const v = clamp(u), x = w[0] + (rnd(i) - .5) * m * .95 * (1 + .5 * v) + .5 * Math.sin(k.t * 1.4 + i), z = w[2] + rnd(i + 11) * m * 1.02 + v * (2 + 4 * rnd(i + 8)), p = k.p3(x, w[1], z); if (!E.frei(k, p)) continue; const r = p.ppm * (.10 + .20 * rnd(i + 21)) * (1 - .6 * v), a = (1 - v) * (.75 + .25 * Math.sin(k.t * 9 + i)); H.schein(c, p.x, p.y, r * 4, '225,238,255', .5 * a); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); c.globalAlpha = 1; } });
  S(14, MN, fa('himmel'), k => { k.weg([[0, .0], [.55, .06, 'lin'], [2.1, .93], [k.d, 1, 'lin']]); k.hand(2.5); k.sfx('leuchten', .5, .4);
    E.hinten(k, 1); E.himmelbild(k, { m: 14.6, welt: [-1.2, 20, 14.3], kind: { emo: 'c_kind' } }); punkte(k, .3, [-1.2, 20, 14.3], 14.6);
    E.du(k, { kopf: -26, lean: -5 + .8 * atem(k), look: [.8, -.1] }); papa(k, { tief: HOCH, kopf: 26, pitch: [[0, -.5], [1, -.8]], look: [-.2, -1], emo: 'c_staunt', lean: -4 + atem(k) }); E.vorn(k); });
  // Bild nah: x, y = Fuesse und q = Hoehe in Pixeln (vor k.cam). Es schwebt vor allem anderen, darum ohne Verdeckung
  const nah = (k, x, y, q, o = {}) => { const Q = Object.create(k); Q.q3 = Object.create(k.q3, { tiefe: { value: null } }); let w = [0, 20, 8]; for (let i = 0; i < 12; i++) { const p = k.p3(...w), a = k.p3(w[0] + .1, 20, w[2]), b = k.p3(w[0], 20, w[2] + .1), A = (a.x - p.x) * 10, B = (b.x - p.x) * 10, C = (a.y - p.y) * 10, G = (b.y - p.y) * 10, d = A * G - B * C, u = x - p.x, v = y - p.y; w = [w[0] + (u * G - v * B) / d, 20, w[2] + (A * v - C * u) / d]; } return E.himmelbild(Q, { ...o, welt: w, m: q / k.p3(...w).ppm }); };
  S([14, 'Mütze'], MN, fa('himmel'), k => { k.weg([.9, 1, 'lin']); k.hand(2.5); k.cam([960, 450, 1.2]); const u = k.w('Und') - .15, K = L => k.kf([[0, L[0]], [u, L[1], 'lin'], [u + .85, L[2]]]);
    E.hinten(k, 1); nah(k, K([800, 815, 1010]), K([1500, 1545, 860]), K([1420, 1475, 1010]), { kind: { emo: 'c_kind', look: [.6, -1] } }); });
  S([14, 'Kind'], MN, fa('himmel'), k => { k.weg([1, .92, 'lin']); k.hand(2.5); k.cam([960, 450, 1.2]); E.hinten(k, 1); const z = k.w('Zeichnung') - .1, u = k.t / k.d; k.sfx('papier_1', z, .22);
    nah(k, 1190 + 20 * u, 850 + 25 * u, 1180 + 90 * u, { kind: { emo: 'c_kind', look: [.6, -1], lean: [[z, 0], [z + .4, -4]], arms: [[0, { L: [-.35, .05, 'open', 0, 'front', undefined, .5], R: [.62, -.12, 'open', 0, 'front', undefined, .4] }], [z, { L: [-.3, -.3, 'open', 0, 'front', undefined, .5], R: [.62, -.42, 'open', 0, 'front', undefined, .4] }]] } }); });

  // ===== Z15: seine Schuhe =====
  S(15, MN, { ...fa('papanah'), off: -.75 }, k => { const s = k.w('Schuhe'), l = k.l(15); k.weg([.38, .62, 'lin']); k.hand(2); k.schaerfe(4.2, 4); E.hinten(k, 1);
    const p = papa(k, { tief: HOCH, pitch: [[0, -.75], [l, -.6], [s + .5, -.5]], kopf: [[0, 6], [l, 0], [k.d, 3]], dy: 150, look: [[0, .15, -1], [.4, -.25, -.9], [l + .2, -.1, -.95], [s, -.2, -.85]], emo: [[0, 'c_staunt'], [s + .15, 'c_begreift']], blinz: 99, traenen: [[0, .25], [k.d, .34]], lean: k.kf([[0, -3], [s, -1], [k.d, 1]]) + atem(k) }); licht(k, p, .12, [[0, .2], [k.d, -.2]]); E.vorn(k); });

  // ===== Z16: Du guckst mich nie an =====
  S(16, MN, { ...fa('dunah'), off: -.65 }, k => { const l = k.l(16); k.weg([.15, .5, 'lin']); k.hand(2); k.schaerfe(4.2, 4); E.hinten(k, 1);
    const d = E.du(k, { emo: [[0, 'worried'], [l - .15, 'c_still']], look: [[0, .5, -.05], [.35, .3, .5], [l - .1, .75, -.1]], pitch: [[0, 0], [.4, .25], [l, 0]], kopf: -14, lean: -4 + .8 * atem(k), blinz: 99, traenen: [[0, .15], [l + .8, .32]] }); licht(k, d, .12, -.1); E.vorn(k); });

  // ===== Z17: er sieht DU an =====
  S(17, MN, { ...fa('papa'), off: -.75 }, k => { const l = k.l(17); k.weg([.2, .5, 'lin']); k.hand(2); k.schaerfe(4.2, 4); E.hinten(k, 1); schulter(k);
    const p = papa(k, { tief: HOCH, pitch: [[0, -.6], [.6, .05]], kopf: [[0, 4], [.65, -4]], look: [[0, .1, -.9], [.25, -.55, .1]], emo: [[0, 'c_begreift'], [.45, 'c_fragt'], [l + .5, 'c_fragt']], blinz: 99, traenen: .3, dy: 108, tilt: [[l - .2, 0], [l + .5, 5]], lean: k.kf([[0, 0], [.8, 4]]) + atem(k) }); licht(k, p, .12, .1); E.vorn(k); });

  // ===== Z18: Wann? =====
  S(18, MN, { ...fa('dunah'), off: -.45 }, k => { const l = k.l(18); k.weg([.52, .72, 'lin']); k.hand(2); k.schaerfe(4.2, 4); E.hinten(k, 1);
    const d = E.du(k, { emo: [[0, 'c_still'], [l - .1, 'c_wann']], look: [.72, -.1], kopf: [[0, -14], [l + .2, -20]], tilt: [[0, 0], [l + .3, -4]], lean: k.kf([[0, -4], [l + .2, -1]]) + .6 * atem(k), blinz: 99, traenen: .32 }); licht(k, d, .12, 0); E.vorn(k); });

  // ===== Z19: An meinem Geburtstag. Da warst du vier. =====
  S(19, MN, fa('papanah'), k => { k.weg([.2, .5, 'lin']); k.hand(2); k.schaerfe(4.2, 4); E.hinten(k, 1); schulter(k);
    const p = papa(k, { tief: HOCH, pitch: .02, kopf: [[0, -3], [k.d, 2]], look: [[0, -.5, .05]], emo: 'c_begreift', blinz: 99, traenen: .33, dy: 118, lean: 2 + atem(k) }); licht(k, p, .12, 0); E.vorn(k); });
  S([19, 'Da'], MN, fa('du'), k => { const v = k.w('vier'); k.weg([[0, 0], [v - .1, .10, 'lin'], [k.d, .8, 'sanft']]); k.hand(2); E.hinten(k, 1);
    const d = E.du(k, { emo: [[0, 'c_wann'], [v + .15, 'c_dreht']], look: [[0, .75, -.1], [v + .3, .5, 0]], kopf: -14, lean: -3 + .6 * atem(k), blinz: 99, traenen: .34 }); papa(k, { welt: [.10, -1.80, 0], tief: HOCH, kopf: 14, pitch: .05, look: [-.5, .1], emo: 'c_begreift', blinz: 99, traenen: .3, lean: 2 + atem(k) }); licht(k, d, .12, 0); E.vorn(k); });
};
