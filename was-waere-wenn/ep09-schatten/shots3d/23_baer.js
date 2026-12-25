// Kapitel 23 - Baer: Um vier ist die Wolke durch, DUs Schatten kaempft in der Zukunft mit einem Baeren. Der Baer ist Wiebkes Ruecken.
// Zeit: Z1 bis 7 = 16 Uhr (Schatten zeigt 17:00), ab Z8 = 17 Uhr (Schatten zeigt 18:00). DU links, WIEBKE rechts davon, quer zur Sonne.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 23), { Z } = H, { P, shape, rr, tube, clamp, ARMS, line, shade, EMO } = T, { A3 } = require('../../engine/rig2'), cast = require('../cast.js'), PL = H.PL.FW;
  const V = (a, u, v, h = 'open') => [a, u, h, 0, 'front', undefined, v], HAENGT = [.18, .93, 'relax'], B = H.mass('du').B, LANG = { dims: { ...(cast.du.dims || {}), arm: B.arm.map(v => v * 1.2) } };
  const WEIT = { dims: { ...LANG.dims, arm: B.arm.map(v => v * 1.5) }, handS: 1.7 };   // nur im Schatten: Arme und Haende groesser, sonst liest man im flachen Blick keinen Umriss
  // Eine Hand vor den Augen, zwei Finger gespreizt: dazwischen guckt ein Auge durch. Der andere Arm haengt, der Ellenbogen geht nach aussen: der Mund bleibt frei
  const LUG = (a = -.02, u = -.6) => ({ L: HAENGT, R: [a, u, 'peace', 0, 'front', 1, .5] });

  // ---------- Kratzen: ein Takt fuer DU und den Schatten, laeuft ueber alle Schnitte weiter ----------
  const takt = k => Math.sin((k.shot.t0 + k.wt - k.shot.ch.lines[7].t0) * 2 * Math.PI * 1.7);
  const krallen = (k, a = 1, weit = 0, tief = 0) => { const s = takt(k) * a * (weit ? 2.4 : 1); return { L: V(.06, (weit ? .24 : -.15 + tief) + .13 * s, .97), R: V(.02, (weit ? -.72 : -.36 + tief) - .12 * s, .86, 'grip') }; };   // weit = im Schatten weiter gespreizt, damit zwei Arme zu sehen sind; tief = Haende unter dem Zopfende (Gegenseite)
  const kr = d => ({ rot: 78 * d, x: d > 0 ? -96 : 56, y: 14 + (d > 0 ? 8 : 0), schild: 0, schleife: 0 });   // d 1 = nach rechts gehalten (von der Sonne aus gesehen), -1 = Gegenseite
  // Zehenspitzen: der Schuh kippt um den Knoechel nach vorn, die Figur steht entsprechend hoeher
  const ZEHEN = .07, zehenschuh = (c, { L, sp }) => { c.translate(0, -34); c.rotate(.62); c.translate(0, 34); shape(c, k => { k.moveTo(-30, -34); k.lineTo(24 * L, -34); k.quadraticCurveTo(38 * L, -18, 66 * L, -12); k.quadraticCurveTo(78 * L, -4, 74 * L, 8); k.lineTo(-32, 8); k.closePath(); }, sp.shoes || '#ffffff', { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 36 + 80 * L, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false }); };
  const DUK = [-4.6, -1.6], WIK = [-3.77, -1.6], WIEBKE16 = [-3.55, -1.6];

  // Aermel hochgekrempelt: der Arm selbst ist kurzaermelig (short: Unterarm in Haut mit normaler Kontur, Hand obendrauf), dazu Oberarm bis zum Ellbogen in Stoff und der Wulst.
  // Am Arm hinter dem Rumpf bleibt der Rumpf ausgespart. aermelhoch aus, sonst malt cast.js seinen Aermel noch einmal darueber
  const aermel = { short: 1, aermelhoch: 0, koerperteil: (c, wo, i) => { cast.duaermel.koerperteil(c, wo, i); if (wo === 'hinten') return; const w = i.B.aw, b = i.B.tw * .5, mix = (a, q, u) => [a[0] + (q[0] - a[0]) * u, a[1] + (q[1] - a[1]) * u];
    for (const a of [i.aL, i.aR]) { const hint = /^hinten/.test(a.eb); if (hint !== (wo === 'mitte')) continue; c.save();
      if (hint) { c.beginPath(); c.rect(-3000, -3000, 6000, 6000); [[-b, i.neck[1]], [b, i.neck[1]], [b, i.hip[1] + 20], [-b, i.hip[1] + 20]].map(([x, y]) => [x + (y < i.hip[1] ? i.neck[0] : i.hip[0]), y]).forEach((q, n) => n ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.clip('evenodd'); }
      tube(c, a.s, mix(a.s, a.k, .5), mix(a.s, a.k, .88), w * 1.03, i.sp.top); const m = mix(a.k, a.h, .06);
      c.translate(m[0], m[1]); c.rotate(Math.atan2(a.h[1] - a.k[1], a.h[0] - a.k[0])); shape(c, rr(-w * .3, -w * .6, w * .56, w * 1.2, w * .2), shade(i.sp.top, .1), { shW: 12 }); line(c, [[w * .02, -w * .42], [w * .05, 0], [w * .02, w * .42]], 6, shade(i.sp.top, -.25)); c.restore(); } } };
  const wiebke = (k, blick = 0, { welt = WIK, ...o } = {}) => H.wiebke(k, welt, blick, { flecken: 5, nass: 0, ...o, extra: { ...(welt === WIK ? { kopfteil: zopfnah } : {}), ...(o.extra || {}) } });
  const duKratzt = (k, o = {}) => { const { extra, ...q } = o, g = k.p3(...DUK, .4).ppm; return H.du(k, DUK, 0, { n: 'duaermel', kratzer: kr(1), arms: krallen(k), lean: 6, dy: -ZEHEN * g + takt(k) * .008 * g, look: [.5, -.4], pitch: -.1, ...q, extra: { schuh: zehenschuh, ...LANG, ...aermel, ...(extra || {}) } }); };
  // Schatten: vor 17 Uhr zeigt er das Kratzen von 17:00, danach das von 18:00 (dasselbe)
  const schatten = (k, d, o = {}) => H.schatten(k, d, { n: 'duaermel', legs: 'stand', kratzer: { ...kr(1), x: -30, schleife: 0, s: H.mass('du').U * 1.25 }, arms: krallen(k, 1, 1), lean: 4 + takt(k) * 4, dreh: 88, extra: WEIT, ...o });
  // Beim Kratzen haengt der Zopf gerade am Ruecken herunter, sonst deckt er DUs Auge zu
  const zopfnah = (c, vorn, i) => { cast.wiebke.kopfteil(c, vorn, { ...i, sp: { ...i.sp, zopf: 0 } }); const s = Math.sin(i.W * Math.PI / 180), d = s > 0 ? -1 : 1, x = -s * 142; c.save(); c.translate(x - d * 20, 26); c.rotate(d * .42 * Math.abs(s)); c.scale(.86, .86); c.translate(-x, -26); cast.wiebke.kopfteil(c, vorn, { ...i, sp: { zopf: i.sp.zopf, hairC: i.sp.hairC } }); c.restore(); };
  // Gluehende Ohren: Sonne scheint von hinten durch. Rot ueber das fertige Ohr, u 0..1
  const gluehen = u => ({ kopfteil: (c, vorn, i) => { zopfnah(c, vorn, i); if (!vorn || u < .01) return; const e = cast.wiebke.ears; for (const d of [-1, 1]) { const L = (d * 97 + i.w) * Math.PI / 180, x = Math.sin(L) * (150 + 4 * e), y = 14; if (Math.cos(L) < -.35) continue; c.save(); const a0 = c.globalAlpha * u;
    c.globalAlpha = a0; c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(x, y, 30 * e, x, y, 150); g.addColorStop(0, 'rgba(255,95,40,.5)'); g.addColorStop(.35, 'rgba(255,90,40,.2)'); g.addColorStop(1, 'rgba(255,90,40,0)'); c.fillStyle = g; c.beginPath(); c.rect(x - 160, y - 160, 320, 320); c.ellipse(x, y, 27 * e + 3, 37 * e + 3, 0, 0, 7); c.fill('evenodd');
    c.beginPath(); c.ellipse(x, y, 27 * e - 4, 37 * e - 4, 0, 0, 7); c.globalCompositeOperation = 'multiply'; g = c.createRadialGradient(x, y + 4, 4, x, y, 36 * e); g.addColorStop(0, 'rgba(214,66,60,.62)'); g.addColorStop(.6, 'rgba(255,104,72,.5)'); g.addColorStop(1, 'rgba(255,190,130,.35)'); c.fillStyle = g; c.fill();
    c.globalCompositeOperation = 'lighter'; c.lineWidth = 9; c.strokeStyle = 'rgba(255,150,70,.38)'; c.beginPath(); c.ellipse(x, y, 27 * e - 9, 37 * e - 9, 0, 0, 7); c.stroke(); c.restore(); } } });

  // Papas Jacke liegt seit dem Aufstehen flach im Gras, links hinter DU, neben dem blauen Schatten. In allen Einstellungen derselbe Platz; ZUERST aufrufen
  const ABEND = '#ffd9b0', JACKE = { m: [-5.55, .2], b: 1.35, h: 1.3, rot: -14 };
  const jacke = k => { const ti = k.shot.opt.tint, f = x => ti ? '#' + [1, 3, 5].map(i => Math.round(parseInt(x.slice(i, i + 2), 16) * parseInt(ti.slice(i, i + 2), 16) / 255).toString(16).padStart(2, '0')).join('') : x, { m, b, h, rot } = JACKE, a = rot * Math.PI / 180, e = (x, y) => [m[0] + Math.cos(a) * x - Math.sin(a) * y, m[1] + Math.sin(a) * x + Math.cos(a) * y, .43], B = f('#2c3a6b'), ST = f('#e9f0b8');
    H.inwelt(k, [e(-b / 2, h / 2), e(b / 2, h / 2), e(-b / 2, -h / 2)], b, h, c => { c.translate(b / 2, h / 2); c.scale(.0023, .0028); const fl = (d, p) => { c.save(); c.translate(...d); c.fillStyle = 'rgba(12,34,40,.38)'; c.beginPath(); T.smooth(p)(c); c.fill(); c.restore(); };
      const aerm = d => [[d * 84, -176], [d * 150, -150], [d * 262, 52], [d * 268, 96], [d * 196, 122], [d * 168, 84], [d * 96, -40]], rumpf = [[-112, -168], [-46, -196], [46, -196], [112, -168], [126, -20], [138, 176], [60, 194], [-60, 194], [-138, 176], [-126, -20]];
      for (const p of [aerm(-1), aerm(1), rumpf]) fl([10, 16], p);
      for (const d of [-1, 1]) { shape(c, T.smooth(aerm(d)), B, { lw: 13, shW: 24 }); line(c, [[d * 150, 28], [d * 226, -16]], 30, ST); }
      shape(c, T.smooth(rumpf), B, { lw: 13, shW: 34 }); for (const y of [34, 104]) line(c, [[-122, y], [0, y + 8], [124, y]], 30, ST); line(c, [[0, -150], [0, 188]], 6, f('#1b2447'));
      shape(c, T.smooth([[-58, -190], [0, -204], [58, -190], [44, -146], [0, -132], [-44, -146]]), f('#36467f'), { lw: 10, shW: 8 }); }, { spiel: .12 }); };

  // Zuschauer stehen weit hinten: m8, m11 und m14 kommen in keiner spaeteren Einstellung ins Bild, m3 steht in c_schatten bis 16 Uhr am selben Platz
  const M3 = [6, 5.6, -130], gast = (k, n, [x, y, b]) => H.A(k, n, [x, y], b, { talk: false, look: [.2, .3] });
  // 1 Die Wolke zieht ab: die Schatten gehen von links nach rechts an wie Lampen
  Z(1, 'FW.c_an', k => { const a = .25, b = k.d - .4;
    H.wolkenkante(k, [[0, .86], [a, .86], [b, .02, 'lin']], { richtung: -1, horizont: 400 });
    const wann = (x, y, z = .4) => { const p = k.p3(x, y, z), v = clamp((2420 - p.x - (p.y - 400) * .35) / 2600, .02, .86); return a + (b - a) * (.86 - v) / .84; }, an = (...q) => clamp((k.t - wann(...q)) / .06);
    const L = [['m3', ...M3], ['m8', 9, 3.0, -165], ['m14', 12, -4.1, 160], ['m11', 9, -1.9, 170]];
    for (const [n, x, y, bl] of L.sort((p, q) => q[1] - p[1])) { const w = wann(x, y); H.A(k, n, [x, y], bl, { schatten: an(x, y), emo: 'neutral', look: [[0, 0, 0], [w + .1, 0, 0], [w + .25, .2, .7]] }); }
    H.sitz(k, 'wiebke', PL.WIEBKE22, { lean: -24, schatten: an(.5, -.55), extra: { papajacke: 1 } }); H.sitz(k, 'du', PL.DU22, { extra: { papajacke: -1 }, lean: 8 });
    H.ente(k, PL.ENTE22.welt, 160, { schatten: an(0, -.05, 0) });
    for (const [x, y, v] of [[M3[0], M3[1], .3], [9, 3.0, .3], [0, -.05, .36], [12, -4.1, .3]]) k.sfx('tock', wann(x, y), v);
  }, { weg: [0, .5, 'lin'], mood: 'spannung', cam: [1130, 500, 1.18] });

  // DU traut sich nicht zu gucken (noch ohne Schatten)
  const paar = (k, o, w) => { H.zeiger(k, [17.76, -25.65, 8.1], 16, 0, .85); H.sitz(k, 'wiebke', PL.WIEBKE22, { flecken: 5, nass: 1, extra: { papajacke: 1 }, noblink: true, tiefe: -.22, ...w }); H.sitz(k, 'du', PL.DU22, { blick: 66, kopf: 24, extra: { papajacke: -1 }, tiefe: -.22, ...o }); H.ente(k, PL.ENTE22.welt, 70, { tiefe: -.1 }); };
  Z([1, 'hältst'], 'FW.c_zwei', k => { paar(k, { arms: [[0, 'lap'], [.15, 'face']], emo: [[0, 'worried'], [.3, 'sleep']], pitch: .1, look: [0, 0] }, { look: [[0, 0, 0], [.75, 0, 0], [1.0, .6, .1]] }); }, { weg: [.2, .5, 'lin'] });
  Z(2, 'FW.c_zwei', k => { paar(k, { arms: 'face', emo: 'sleep', pitch: .1, look: [0, 0], tilt: [[0, 0], [.4, -4]] }, { look: [.6, .1] }); }, { weg: [.5, .6, 'lin'], cam: [800, 540, 1.15] });

  // Eine Braue hoch: ein Auge offen, darueber die Braue kraeftig, das andere bleibt halb zu (Lid ueber dem Auge)
  EMO.baer_braue = { eyes: 'open', brow: [13, 0, -19], mouth: 'flat' };
  const braue = u => ({ browW: 1.2 + 11 * u, kopfteil: (c, vorn, i) => { if (vorn && u > .3) { const g = i.g(150), x = 54, y = i.ey; g.save(); g.beginPath(); g.rect(x - 60, y - 70, 120, 66); g.clip(); g.beginPath(); g.ellipse(x, y, 38, 39, 0, 0, 7); g.fillStyle = shade(cast.wiebke.skin, -.13); g.fill(); g.restore(); line(g, [[x - 36, y - 3], [x, y - 7], [x + 36, y - 3]], 9); } cast.wiebke.kopfteil(c, vorn, i); } });

  // 3 Als Letzter geht DUs Schatten an. DU dreht ihm den Ruecken zu, WIEBKE guckt an DU vorbei darauf
  const steht = (k, o = {}, w = {}) => { gast(k, 'm3', M3); jacke(k); const d = H.du(k, DUK, -92, { arms: 'face', emo: 'sleep', look: [0, 0], pitch: .1, ...o }); wiebke(k, 168, { welt: WIEBKE16, nass: 1, kopf: 25, noblink: true, ...w }); return d; };
  Z(3, 'FW.c_schatten', k => { const an = Math.min(.05, Math.max(0, k.l(3) - .4)); k.sfx('tock', an, .4);
    const d = steht(k, {}, { look: [[0, -.2, 0], [an + .15, -.2, 0], [an + .28, -.75, -.1]], emo: [[0, 'neutral'], [.95, 'think']] });
    H.schatten(k, d, { an: [[-9, 0], [an, 0, 'lin'], [an + .02, 1, 'lin'], [an + .07, 1, 'lin'], [an + .09, 0, 'lin'], [an + .13, 0, 'lin'], [an + .15, 1, 'lin']], legs: 'stand', arms: 'down', dreh: 88 });
  }, { off: -.38, weg: [0, .3, 'lin'], mood: 'gemuetlich' });
  Z(4, 'FW.c_schatten', k => { const t = k.w('hebt'), u = k.w('krallt'); k.sfx('swish', t, .3);
    const d = steht(k, {}, { look: [-.75, -.1], emo: 'think' });
    const g = k.p01(t + .05, t + .35);
    schatten(k, d, { uhr: '17:00', uhrab: .1, ...(k.t < t + .15 ? { kratzer: 0 } : {}), extra: { handS: 1 + .7 * g, dims: { ...LANG.dims, arm: B.arm.map(v => v * (1 + .5 * g)) } }, lean: [[0, 0], [t, 0], [t + .4, 4]], arms: [[0, 'down'], [t, krallen(k, k.p01(u - .2, u), 1)]] });
  }, { weg: [.3, .6, 'lin'], cam: [[0, 850, 484, 1.12], [1.2, 846, 474, 1.17]] });
  Z(5, 'FW.c_paar', k => { jacke(k); wiebke(k, 165, { welt: WIEBKE16, nass: 1, weich: 2, look: [-.5, .2] }); const d = H.du(k, DUK, -84, { kopf: 26, arms: [[0, 'face'], [.15, LUG(.25, -.64)]], emo: [[0, 'sleep'], [.3, 'surprised']], look: [[0, 0, 0], [.55, 0, 0], [.75, -.9, 0]], pitch: 0, noblink: true }); schatten(k, d); }, { weg: [0, .4, 'lin'], cam: [870, 568, 1.06] });
  Z(6, 'FW.c_gegen', k => { jacke(k); const d = H.du(k, DUK, -10, { arms: LUG(), emo: 'surprised', look: [0, .3], pitch: 0, noblink: true }); schatten(k, d); wiebke(k, 122, { welt: WIEBKE16, nass: 1, emo: [[0, 'deadpan'], [.22, 'baer_braue']], tilt: [[0, 0], [.2, 0], [.45, 5]], look: [.4, .3], noblink: true, extra: braue(k.p01(.24, .4)) }); }, { weg: .5, cam: [[0, 860, 500, 1.08], [1, 850, 495, 1.12]] });

  // 7 Eine Stunde fuer die Ente: Wiebkes Hand zieht auf und stellt ab
  const arm = (c, x, y, z, von, hd, ang, seite) => { c.save(); c.translate(x, y); c.scale(z, z); const w = cast.wiebke.dims.aw * 1.05, a = Math.atan2(von[1], von[0]), r = 30; tube(c, von, [von[0] * .5 + r * .6, von[1] * .5], [Math.cos(a) * r, Math.sin(a) * r], w, cast.wiebke.top); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a); shape(c, rr(-18, -w * .56, 22, w * 1.12, 7), cast.wiebke.cuff, { lw: 7, shW: 8 }); c.restore(); T.hand(c, hd, 0, 0, ang, seite, 1.05, cast.wiebke.skin); c.restore(); };
  Z(7, 'FW.c_ente', k => { const ab = k.d * .4, da = ab + .32, weg = da + .1; k.sfx('creak', .12, .14); k.sfx('tick', da, .16); k.sfx('tick', da + .4, .12);
    H.ente(k, [0, -.05], 0, { kopf: [[0, 0], [ab, 0], [da, 14]], zucken: 0 });
    const p = k.p3(.32, -.2, .062), u = k.kf([[0, 0], [ab, 0], [da, 1, 'io']]), e = (a, b) => a + (b - a) * u, x = e(590, p.x), y = e(560, p.y), gr = e(1.8, 1.3), z = p.ppm / 400 / H.mass('wiebke').U * e(.6, .5);
    const los = k.kf([[0, 0], [weg, 0], [weg + .38, 1, 'in']]), weg2 = k.kf([[0, 0], [ab, 0], [ab + .26, 1, 'in']]), dreh = k.kf([[0, 0], [.1, 0], [.34, 1], [.44, 1], [ab, 2]]), griff = k.kf([[0, 0], [.1, 0], [.34, 1], [.44, 0], [ab, 1]]);
    k.draw(c => { c.globalAlpha = .3 * u * u; c.fillStyle = '#0c2a1c'; c.beginPath(); c.ellipse(p.x + 6, p.y + p.ppm * .07, p.ppm * .06, p.ppm * .016, 0, 0, 7); c.fill(); });
    k.draw(c => { if (los < 1) arm(c, x - 36 * gr - 60 * los, y - 6 * gr - 760 * los, z, [-420, -1500], 'open', .35, 1); });
    k.prop('e9_eieruhr', { at: [x, y, p.ppm * gr], rest: 30 * dreh, rot: e(-5, 0) });
    k.draw(c => { if (weg2 < 1) arm(c, x + (30 - 14 * griff) * gr + weg2 * 60, y - 30 * gr - weg2 * 860, z, [330, -1500], 'grip', 2.2 - .5 * griff, -1); });
  }, { weg: .5, cam: [[0, 830, 610, 1.14], [1.7, 850, 640, 1.2, 'lin']] });

  // 8 Um fuenf: DU auf Zehenspitzen, Aermel hoch
  Z(8, 'FW.c_paar', k => { jacke(k); wiebke(k, 0, { noblink: true, tiefe: .1 }); const t = Math.min(k.w('kratzt') - .05, k.d - .95), d = duKratzt(k); schatten(k, d); H.einrasten(k, d, t); }, { weg: [.4, 1, 'lin'], tint: ABEND, cam: [930, 575, 1.08] });
  const gegen = (k, o = {}, w = {}) => { jacke(k); const d = duKratzt(k, { kratzer: kr(-1), tiefe: .1, kopf: 14, lean: 3, arms: krallen(k, 1, 0, .2), ...o }); schatten(k, d); return wiebke(k, 0, { emo: 'calm', ...w }); };
  Z(9, 'FW.c_gegen', k => { const da = k.l(10), l = k.w('Links'), u = k.kf([[0, 0], [da, 0], [da + .3, 1, 'io']]); k.sfx('swish', .12, .12); k.sfx('swish', l - .1, .12);
    gegen(k, {}, { arms: [[0, { L: V(.1, .1, .95, 'pointup'), R: HAENGT }], [.12, { L: V(.1, -.42, .98, 'pointup'), R: HAENGT }], [l - .1, { L: V(.1, .06, .99, 'point'), R: HAENGT }], [da, 'down']], crouch: .12 * u, extra: { dims: { ...cast.wiebke.dims, th: 224 - 24 * u } }, pitch: .3 * u }); }, { weg: [0, .5, 'lin'], tint: ABEND });
  const SITZT = { crouch: .12, pitch: .3 }, TIEF = { dims: { ...cast.wiebke.dims, th: 200 } };
  Z(11, 'FW.c_gegen', k => { k.sfx('rumble', k.w('brummt') - .05, .16); const u = k.kf([[0, 0], [.35, 1]]); gegen(k, {}, { ...SITZT, dx: Math.sin(k.t * 60) * 1.4 * k.p01(k.w('brummt') - .1, k.w('brummt') + .1), extra: { ...TIEF, ...gluehen(u) } }); }, { weg: [.5, 1, 'lin'], mood: 'froehlich', tint: ABEND, cam: [800, 470, 1.18] });

  // 12 Der Schatten kratzt mit, dann im selben Takt
  Z(12, 'FW.c_schatten', k => { jacke(k); wiebke(k, 0, { emo: 'calm', tiefe: .1, ...SITZT, extra: TIEF }); const d = duKratzt(k); schatten(k, d, { uhr: '18:00' }); }, { weg: [.2, .5, 'lin'], tint: ABEND });
  Z([12, 'Genau'], 'FW.c_schatten', k => { jacke(k); wiebke(k, 0, { emo: 'calm', tiefe: .1, ...SITZT, extra: TIEF }); const d = duKratzt(k, { noblink: true }); schatten(k, d); }, { weg: .5, tint: ABEND, cam: [820, 500, 1.18] });
  Z(13, 'FW.c_paar', k => { jacke(k); wiebke(k, 0, { emo: 'calm', tiefe: .1, ...SITZT, extra: TIEF }); const d = duKratzt(k, { emo: 'tired', kopf: -30, look: [.1, -.1] }); schatten(k, d); }, { weg: [0, .3, 'lin'], tint: ABEND, cam: [900, 575, 1.08] });
  Z(14, 'FW.c_gegen', k => { gegen(k, { noblink: true, emo: 'tired' }, { ...SITZT, noblink: true, extra: TIEF, arms: [[0, 'down'], [.15, { L: V(.1, .06, .99, 'point'), R: HAENGT }]] }); }, { weg: 1, tint: ABEND, cam: [860, 510, 1.1] });
};
