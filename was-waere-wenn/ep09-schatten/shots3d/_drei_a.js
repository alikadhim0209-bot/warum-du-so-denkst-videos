// Kapitel 21 "drei", erste Haelfte: Zeile 1 (Sirene) bis Zeile 14 (Eins!). Papa zaehlt gluecklich, DU holt die Ente und kommt nicht mehr weg.
// Achse: Sonne, Monika (0, -9.4), DU (0, -.3, 0), Wand y 0. DU hat hier nirgends einen Schatten.
module.exports = (S, T) => { const H = require('./_h')(S, T, 21), { PL, F } = H, D = require('./_teil_d')(H, T), Z = D.Z21, { P, shape, line, rr, ell, clamp, INK } = T, G = Math.PI / 180;
  const FW = PL.FW, FREI = [.18, .93, 'relax'], herz = L => ({ L: L || FREI, R: H.HERZ.R });
  const LAUF = { legs: 'run', arms: 'run', freq: 2.6 }, AN = [0, -.3, 0];
  const NAH = (i, n, p) => p[0] < 0 && p[1] < -3.2 ? { alpha: 0, schatten: 0 } : {};   // direkt vor der Linse von FW.haus
  const uhr = (k, o) => D.uhr(k, o);

  // ---------- Papa an der Kanone: Augen zu, Hand auf dem Herzen, Kinn hoch. L ist die freie (hintere) Hand ----------
  const papa = (k, o = {}) => H.papa(k, FW.PAPA, 100, { emo: 'calm', pitch: -.3, look: [0, -.2], arms: herz(), noblink: true, ...o });
  const jule = (k, o = {}, w = [-1.95, -9.7], b = 20) => H.jule(k, w, b, { emo: 'worried', look: [-.4, -.3], noblink: true, ...o });

  // ---------- Die mittlere Tuer als bewegliches Blatt ueber der offenen Kulisse: w = Grad nach innen (0 zu .. 74 wie in der Kulisse) ----------
  const blatt = c => { const w = .63, h = 2.28, e = '#f7df86', d = '#d9b95f', hell = '#fbeaa4'; c.fillStyle = e; c.fillRect(0, 0, w, h); for (const [z, q] of [[.14, .62], [.86, .5], [1.46, .7]]) { const y = h - z - q; c.fillStyle = d; c.fillRect(.1, y, w - .2, q); c.fillStyle = e; c.fillRect(.112, y + .012, w - .216, q - .02); c.fillStyle = d; c.fillRect(.135, y + .035, w - .27, q - .07); c.fillStyle = hell; c.fillRect(.142, y + .045, w - .282, q - .085); }
    c.fillStyle = '#5a5f78'; c.fillRect(w - .103, h - 1.17, .055, .24); c.fillRect(w - .19, h - 1.108, .12, .024); for (const z of [.35, 1.88]) c.fillRect(.0, h - z - .035, .12, .035); c.strokeStyle = 'rgba(90,60,30,.55)'; c.lineWidth = .008; c.strokeRect(.004, .004, w - .008, h - .008); };
  const tuerblatt = (k, w) => { const v = Array.isArray(w) ? k.kf(w) : w; if (v > 73) return; const c = Math.cos(v * G), s = Math.sin(v * G), L = .63, x = -.315, q = [[x, 0], [.315, 0], [.315, 2.28], [x, 2.28]].map(([a, z]) => k.p3(a, 0, z)), o = [x, .0, 2.28], r = [x + L * c, L * s, 2.28];
    k.draw(g => { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.clip(); H.inwelt(k, [o, r, [x, 0, 0]], L, 2.28, g => { blatt(g); g.fillStyle = `rgba(40,25,60,${(.34 * s).toFixed(3)})`; g.fillRect(0, 0, L, 2.28); }, { hinter: 0 }); }); };

  // Einrasten leise; die Linie endet an der Grasnarbe (Boeschungskante), die Beine dahinter sieht man ja auch nicht
  const rast = (k, d, t0) => { k.sfx('click', t0, .2); k.sfx('tock', t0 + .02, .14); const a = k.p3(-4, -.62, .4), b = k.p3(4, -.62, .4); k.draw(g => { g.beginPath(); g.moveTo(-500, -500); g.lineTo(2500, -500); g.lineTo(b.x, b.y); g.lineTo(a.x, a.y); g.closePath(); g.clip(); H.einrasten(k, d, t0, { ton: 0 }); }); };
  // Ente fest im Arm, Kinn darauf (nur von vorn): gleiche Zeichnung wie { ente: 1 }, aber hoeher und nah am Gesicht
  const druecken = (c, i) => { const { U } = H.mass('du'); c.save(); c.translate(i.neck[0] + 6, i.neck[1] + (i.hip[1] - i.neck[1]) * .56); c.scale(U * 1.1, U * 1.1); P.draw(c, 'e9_ente', { mode: 'arm', dreh: 14 }, 0); c.restore(); };
  const NAHE = [-1.76, -9.56], ZIEHT = { L: F(-.02, .1, .9), R: F(0, .16, .85) };   // Jule haengt am Aermel
  const HAND = (h, y = -.55) => herz([.75, y, h]), FERN = [-2.35, -8.9];   // FERN: Jule in den Bildern vom Haeuschen aus, damit sie neben Papa steht

  // ---------- 1 Sirene ----------
  Z(1, 'FW.haus', k => { D.volk(k, { emo: 'curious', je: NAH }); uhr(k); k.sfx('slide_up', .1, .16); k.sfx('slide_down', .9, .16);
    H.du(k, [[0, -2.85, -7.2], [2.6, -.1, -3.2, 'lin'], [3.2, .2, -2.3, 'lin']], 56, { ...LAUF, look: [.2, .1], pitch: 0 });
  }, { weg: [0, .5, 'lin'], mood: 'gross' });
  Z([1, 'Du'], 'FW.lauf', k => { D.volk(k, { seite: 1 }); uhr(k); for (const i of [.1, .5, .9]) k.sfx('hop', i, .25);
    H.du(k, [[0, .2, -5.2], [1.6, .2, -1.9, 'lin']], 90, { ...LAUF, kopf: 30, look: [.2, .1], pitch: 0 });
  }, { weg: [[0, 0], [1.6, .5, 'lin']], cam: [1080, 460, 1.18] });
  Z([1, 'Jule'], 'FW.monika', k => { uhr(k); papa(k);
    jule(k, { legs: [[0, 'run'], [1.15, 'stand']], arms: [[0, 'run'], [1.05, { L: F(.1, .2, .8, 'open'), R: FREI }]], freq: 2.6 }, [[0, -3.6, -10.6], [1.15, -1.95, -9.7, 'aus']], [[0, 20], [1.3, 20]]);
  }, { weg: [.3, .5, 'lin'] });
  // ---------- 2 Halt! ----------
  Z(2, 'FW.lauf', k => { D.volk(k, { seite: 1 }); uhr(k);
    H.du(k, [[0, .2, -3.4], [1.7, .2, -1.1, 'lin']], [[0, 90], [2, 90]], { ...LAUF, arms: { L: [.72, -.72, 'open'], R: [.72, -.72, 'open'] }, kopf: 92, emo: 'worried', look: [-.2, -.1], pitch: 0 });
  }, { weg: [[0, .25], [1.7, .72, 'lin']], cam: [1080, 460, 1.18] });
  // ---------- 3, 4 Papa hoert nur Begeisterung ----------
  Z(3, 'FW.monika', k => { uhr(k); papa(k); jule(k, { noblink: false, look: [[0, -.4, -.3], [.7, -.4, -.3], [.85, .2, .1], [1.2, -.4, -.3]] }); }, { weg: [.5, .65, 'lin'] });
  Z([3, 'Jule'], 'FW.monika', k => { uhr(k); const w = Math.sin(k.t * 9) * clamp(k.t * 3);
    papa(k, { lean: w * 3, dy: -Math.abs(w) * 6 }); jule(k, { arms: ZIEHT, lean: 8 + w * 6, emo: 'determined' }, NAHE);
  }, { weg: .6, cam: [1060, 540, 1.15] });
  Z(4, 'FW.monika', k => { uhr(k); const q = Math.sin(k.t * 8) * .06; papa(k, { emo: 'joy', arms: [[0, herz()], [.35, herz(F(-.8, .42 + q, .8, 'open'))]] }); jule(k, { emo: 'annoyed', arms: ZIEHT, lean: 9 }, [-1.82, -9.6]); }, { weg: [.6, .8, 'lin'] });
  // ---------- 5 Dreihundert Leute ----------
  Z(5, 'FW.volk', k => { uhr(k); k.sfx('applause', .1, .2); D.volk(k, { seite: -1, emo: 'worried', noblink: true, je: i => ({ talk: 1, lean: Math.sin(k.t * 7 + i * 1.9) * 2.5, dy: -Math.abs(Math.sin(k.t * 6 + i * 2.3)) * 9, arms: { L: F(.16, -.3, .42, 'palm'), R: F(.16, -.3, .42, 'palm') } }) }); }, { weg: [0, .6, 'lin'] });
  // ---------- 6 ----------
  Z(6, 'FW.monika', k => { uhr(k); const w = Math.sin(k.t * 5); papa(k, { lean: w * 1.5, arms: [[0, herz()], [.35, herz([.62 + w * .16, -.5 - Math.abs(w) * .1, 'pointup'])]] }); jule(k); }, { weg: [.6, .8, 'lin'] });
  Z([6, 'Zehn'], 'FW.haus', k => { D.volk(k); uhr(k); k.sfx('thud', .55, .2);
    H.du(k, [[0, .0, -1.6], [.3, .02, -.9, 'lin'], [.55, .05, -.32, 'lin']], 90, { legs: [[0, 'run'], [.3, 'jump'], [.55, 'stand']], arms: [[0, 'run'], [.45, { L: F(.1, .3, .8), R: [.4, .3, 'grip', 0, 'front', undefined, .5] }]] });
  }, { weg: [.7, 1, 'lin'], cam: [860, 480, 1.2] });
  // ---------- 7 Tuer auf ----------
  const LICHT = [.2, .5, .03];
  Z(7, 'FW.tuerauf', k => { uhr(k); const a = k.w('reißt'); k.sfx('door', a, .45); H.ente(k, LICHT, -110, { mode: 'sitzt' }); tuerblatt(k, [[0, 0], [a, 0], [a + .45, 74, 'aus']]);
    H.du(k, [.42, -.3, 0], 115, { arms: [[0, { L: F(.1, .3, .8), R: FREI }], [a + .2, { L: F(.5, .2, .8, 'open'), R: FREI }]] });
  }, { weg: [0, .4, 'lin'] });
  Z([7, 'Ente'], 'FW.tuerauf', k => { uhr(k); k.sfx('quack', .5, .2); H.ente(k, LICHT, [[0, -140], [.3, -140], [.6, -75]], { mode: 'sitzt', schnabel: k.kf([[0, 0], [.5, 0], [.6, 1], [.8, 0]]) });
    H.du(k, [.55, -.35, 0], 160, { emo: [[0, 'smile'], [.75, 'annoyed']], look: [-.1, .7], pitch: .25, noblink: true });
  }, { weg: .5, cam: [900, 620, 1.2] });
  // ---------- 8 ----------
  Z(8, 'FW.monika', k => { uhr(k); const w = k.w('Fünf'); papa(k, { emo: [[0, 'joy'], [w, 'laugh']], dy: [[0, 0], [w, 0], [w + .12, -16, 'out'], [w + .3, 0, 'in']], arms: HAND('open') }); jule(k); }, { weg: [.6, .8, 'lin'] });
  // ---------- 9 Buecken, Ente, Tuer ----------
  Z(9, 'FW.tuerauf', k => { uhr(k); H.ente(k, [-.26, -.5, .24], [[0, 10], [.6, 10]], { mode: 'steht' });
    rast(k, H.du(k, [.5, -.56, .28], 150, { ...H.POSE.bueck, lean: -H.POSE.bueck.lean, noblink: true }), .1);
  }, { weg: .5, cam: [900, 620, 1.2] });
  Z([9, 'Ente'], 'FW.tuerauf', k => { uhr(k); k.sfx('flap', .1, .25); H.du(k, [.4, -.56, .28], 150, { ente: { mode: 'arm' }, lean: [[0, -22], [.4, 0]], noblink: true }); }, { weg: .5, cam: [900, 480, 1.14] });
  Z([9, 'Hinter'], 'FW.tuerauf', k => { uhr(k); const a = k.w('fällt'), b = k.w('zu') + .1; k.sfx('door', a, .2); k.sfx('click', b, .3); tuerblatt(k, [[0, 74], [a, 74], [b, 0, 'in']]); H.du(k, [.42, -.3, 0], -60, { ente: 1, kopf: [[0, 0], [b, 0], [b + .3, -40]] }); }, { weg: [.4, .8, 'lin'] });
  // ---------- 10 ----------
  Z(10, 'FW.monika', k => { uhr(k); papa(k, { emo: 'laugh', arms: HAND('drei'), lean: 3 }); jule(k, { emo: 'determined', arms: ZIEHT, lean: [[0, 8], [.65, 24]] }, NAHE); }, { weg: .7, cam: [1060, 500, 1.15] });
  // ---------- 11 Stehen bleiben ----------
  Z(11, 'FW.tuer', k => { uhr(k); H.du(k, AN, [[0, 60], [.15, 60], [.7, -80]], { ente: 1 }); }, { weg: [.4, .7, 'lin'], mood: 'spannung' });
  Z([11, 'Vor'], 'FW.gegen', k => { uhr(k); const s = k.w('Sonne'); D.volk(k, { je: (i, n, p) => p[1] > -3.6 ? { alpha: 0, schatten: 0 } : { emo: 'worried', lean: Math.sin(k.t * 3.2 + i * 1.9) * 2.5, dy: -Math.abs(Math.sin(k.t * 3 + i * 2.3)) * 4 } }); papa(k); jule(k, {}, FERN, 0); H.du(k, AN, -90, { dy: 75, ente: 1, look: [0, 0], pitch: [[0, .3], [.3, .3], [.9, -.15]], kopf: [[0, 0], [s + .05, 0], [s + .25, -35], [s + .5, 25]] }); }, { weg: .5, cam: [[0, 960, 540, 1], [3.4, 980, 502, 1.12, 'lin']] });
  // DU von vorn: links, rechts, dann die Entscheidung
  Z([11, 'Zum'], 'FW.wand', k => { uhr(k); const f = k.d; H.du(k, AN, -105, { ente: { dreh: 20 }, noblink: true, kopf: [[0, 0], [.12, 0], [.3, -28], [.5, -28], [.75, 28], [.95, 28], [1.2, 0]], look: [[0, 0, 0], [.12, 0, 0], [.25, -.8, 0], [.5, -.8, 0], [.7, .8, 0], [.95, .8, 0], [1.15, 0, .55]], pitch: [[0, 0], [1, 0], [1.2, .25]], crouch: [[0, 0], [1.15, 0], [1.55, .14]] }); }, { weg: [.3, .6, 'lin'], cam: [960, 540, 1.2] });
  // ---------- 12 ----------
  Z(12, 'FW.monika', k => { uhr(k); papa(k, { emo: 'laugh', arms: HAND('peace'), legs: [[0, 'stand'], [.12, 'high'], [.5, 'stand']] }); jule(k); }, { weg: 1, cam: [1000, 560, 1.06] });
  // ---------- 13 Umdrehen ----------
  Z(13, 'FW.tuer', k => { uhr(k); const h = { L: F(-.1, .68, .52), R: F(-.1, .64, .58) }, d = H.du(k, AN, [[0, -80], [.1, -80], [.65, 90]], { ...H.POSE.dreh, arms: [[0, h], [.3, H.POSE.dreh.arms], [1.55, h]], ente: 1 }); rast(k, d, .72); }, { weg: [.4, .7, 'lin'] });
  Z([13, 'Ente'], 'FW.vorn', k => { uhr(k); D.volk(k); jule(k, {}, [-2.0, -8.9], 60); papa(k); H.du(k, [0, -.52, .3], 70, { nah: druecken, arms: { L: F(-.12, .68, .5, 'open'), R: F(-.12, .6, .52, 'open') }, pitch: [[0, 0], [.15, 0], [.5, .3]], look: [0, .55], noblink: true }); }, { weg: 0 });
  Z([13, 'Sonne'], 'FW.wand', k => { uhr(k); H.du(k, AN, 90, { ente: 1, kopf: [[0, 0], [.4, 0], [.9, 28], [1.7, 28], [2.2, 0]] }); }, { weg: [0, .8, 'lin'] });
  Z([13, 'gar'], 'FW.wandnah', k => { uhr(k); H.du(k, AN, 90, { ente: 1, dy: 170, tilt: [[0, 0], [.3, 0], [.9, 5]] }); }, { weg: .5 });
  // ---------- 14 ----------
  Z(14, 'FW.monika', k => { uhr(k); const e = k.le(14); papa(k, { emo: [[0, 'laugh'], [e + .1, 'joy']], arms: [[0, HAND('pointup')], [e, HAND('fist')]] }); jule(k); }, { weg: [.6, .8, 'lin'], mood: 'keine' });
};
