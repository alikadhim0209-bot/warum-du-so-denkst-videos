// Kapitel 11 "stadt": Wahl, der Satz mit der ganzen Stadt, Schlange im Flur, einmal ums Haus, einstimmig gewaehlt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 11), { Z, A } = H, { P, rnd, clamp } = T, cast = require('../cast.js'), G = u => { u = clamp(u); return u * u * (3 - 2 * u); };

  // ---------- eigene Requisiten ----------
  // e7b_11_arme (WELT, Boden Mitte): gemaltes Band aus Leuten mit erhobenem Arm. b Breite in m, reihen, saat, je Meter dicht
  const MELD = (s, w = 0) => ({ [s]: [.5 + w, -.86, 'palm', 0, 'front'], [s === 'R' ? 'L' : 'R']: [.18, .93, 'relax'] });
  const BAND = ['m1', 'mit2', 'm12', 'm23', 'mit8', 'm5', 'm19', 'mit4', 'm14', 'm7', 'mit1', 'm20', 'm17', 'mit6', 'm4', 'm22', 'mit5', 'm15', 'm10', 'mit3', 'm24', 'mit7']; // keiner davon steht vorn (VOLL)
  P.reg('e7b_11_arme', (c, o, t) => { const b = o.b || 5, R = o.reihen || 2, sa = o.saat || 1, n = Math.round(b * 1.7); for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) { const j = (sa * 5 + r * n + i) % BAND.length, sp = cast[BAND[j]], q = H.E7.bild('E7B11|' + j + '|' + (i % 2), 420, 620, x => { x.scale(.5, .5); x.translate(420, 1220); const z = (sp.h || 1.7) * 400 / T.unitsTall(Object.assign({}, T.BUILDS[sp.build || 'teen'], sp.dims)); x.scale(z, z); T.drawChar(x, sp, { v2: 1, ruhig: true, dreh: i % 2 ? 14 : -14, kopf: 0, emo: ['smile', 'neutral', 'happy'][j % 3], arms: MELD(j % 2 ? 'L' : 'R', .05), legs: 'stand', noidle: true, noblink: true }, 0); });
    c.drawImage(q, (i - (n - 1) / 2) * b * 400 / n + (rnd(i * 3 + r * 7 + sa) - .5) * 60 + (r % 2) * 90 - 420, -1220 - (R - 1 - r) * 60 + Math.sin(t * 3 + i * 1.7 + r) * 5, 840, 1240); } });
  // e7b_11_stuhl (WELT, Boden Mitte): winziger Schulstuhl von der Seite, Blick nach links, Sitz auf .34 m, Lehne rechts
  P.reg('e7b_11_stuhl', (c, o) => { const f = o.f || '#e8553c', bein = L => { T.line(c, L, 22); T.line(c, L, 11, '#8a93a8'); }; for (const L of [[[-80, -124], [-98, 0]], [[60, -124], [40, 0]], [[-50, -124], [-62, 0]], [[112, -124], [138, 0]], [[112, -124], [152, -290]]]) bein(L); c.save(); c.translate(150, -270); c.rotate(.11); T.shape(c, T.rr(-17, -62, 34, 120, 14), f, { lw: 8, shW: 8 }); c.restore(); T.shape(c, T.rr(-112, -148, 246, 28, 12), f, { lw: 8, shW: 8 }); });

  const uhrKL = (k, h, m) => H.uhr(k, [-2.1, 3.38, 2.32], h, m, .25, { art: 'wand', tiefe: -.25 });

  // ---------- Z1: Wahl ----------
  const plakate = k => { [[-2.85, 1.75], [-.55, 1.75], [.1, 1.75], [.75, 1.75], [1.4, 1.75]].forEach(([x, z], i) => k.prop('e7_plakat', { welt: [x, 3.4, z], schatten: 0, tiefe: -.35, wand: [.03, .02, .35], bart: i === 2 ? [[0, 0], [.9, 0], [1.7, 1, 'lin']] : 0 })); };
  Z(1, 'KL.e2k5', k => { uhrKL(k, 8, 20); plakate(k); A(k, 'mit4', [.05, 2.75], 90, { arms: [[0, 'down'], [.45, { R: [.18, .93, 'relax'], L: [.42, -.72, 'grip', .04, 'front'] }]] });
    A(k, 'mit2', [1.55, 1.95], -90, { seat: 150, legs: 'sit' }); H.sitz(k, 'du14', H.PL.KL.DU, { emo: 'smug' }); }, { mood: 'schleich', weg: .5, cam: [[0, 930, 520, 1.04], [2, 900, 480, 1.12, 'lin']] });
  Z([1, 'Diesmal'], 'KL.e2k4', k => { const u = k.kf([[0, 0], [.75, 0], [1.5, 1]]); k.sfx('paper', .75, .35); k.screen(c => { for (const i of [0, 1]) { c.save(); c.translate(700 + i * 300 - u * 560, 640 + i * 40 + u * 60); c.rotate((i ? .1 : -.08) - u * .12); c.scale(4, 3.4); P.draw(c, 'e7_stimmzettel', { n: 1 }); c.restore(); } c.save(); c.translate(H.lerp(1500, 1060, G(k.t / .7)) - u * 560, H.lerp(1000, 700, G(k.t / .7)) + u * 60); P.draw(c, 'e7_hand', { art: 'flach', wer: 'du', flip: 1 }); c.restore(); }); }, { weg: .5 });
  // ---------- Z2 bis Z4: Zettel, Klapp, Au ----------
  Z(2, 'KL.e2k4', k => { H.satz(k, 2, 'Die', 'mir', { s: 1 + .015 * k.t }); }, { weg: .5 });
  H.bild(3, k => { const t0 = .1; H.voll(k, 'e7_kastennah', { nacht: 1, finger: 'jule', fp: 3, zeitung: 1, platt: [[0, 0], [t0 + .08, 0], [t0 + .1, 1, 'lin']], ...H.schnapp(t0, 60) }); H.welle(k, t0, { dauer: .45 }); }, { off: .78 }); // Zettel steht nach „mir“ gut 1 s frei; „Klapp.“ gesprochen noch darueber, der Kasten schnappt direkt danach
  Z(4, 'TO.d_nah', k => { k.prop('e7_klappe', { welt: [.55, 4.57, 1.21], winkel: 14, schatten: 0 }); H.jule(k, [-.04, 4.2], 15, { kopf: -70, look: [-.7, .1], emo: 'deadpan', noblink: true, extra: { tasche: 1 }, arms: { R: [.18, .93, 'relax'], L: [0, -.24, 'point', 0, 'front', undefined, .92] } }); }, { weg: .5, cam: [960, 540, 1.02], off: .46 });

  // ---------- Schlange im Flur (Kopf der Fahrten-Datei; Papa, Kranz und Hund etwas auseinander, damit jeder einzeln ins Bild kommt) ----------
  const DU = [-1.85, .1], MAMA = [-.95, .15], PAPA = [.22, .1], KRANZ = [1.12, .1];
  // Kaemmen: Hand R (zur Kamera hin), langsam von vorn nach hinten; g = Zeit im Kapitel, damit es ueber die Schnitte weiterlaeuft
  const kamm = g => { const u = (g % 1.5) / 1.5, a = u < .7 ? G(u / .7) : 1 - G((u - .7) / .3), hoch = u < .7 ? 0 : Math.sin((u - .7) / .3 * Math.PI) * .08; return { L: [.18, .93, 'relax'], R: [.62 - a * .1, -.92 - hoch + a * .12, 'grip', 0, 'front', undefined, -.12 - a * .2] }; };
  const duKaemmt = (k, g, o = {}) => H.du(k, DU, 180, { emo: 'smug', arms: kamm(g), hold: { R: H.halt('du14', 'e7_kamm', { rot: -20, y: -4, s: 1.7 }) }, ...o });
  // eine einzige Fahrt ueber vier Shots: Kapitelzeit -> Weg und Ausschnitt
  const WEG = [[11.4, 0], [12.75, .03], [13.75, .27], [14.5, .3], [15.5, .58], [16.3, .63], [17.35, 1], [19, 1]], AUS = [[11.4, 800], [12.75, 800], [13.75, 860], [15.5, 960], [16.3, 960], [17.35, 1120], [19, 1120]];
  const lauf = (L, g) => { for (let i = 1; i < L.length; i++) if (g < L[i][0]) { const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * G((g - a[0]) / (b[0] - a[0])); } return L[L.length - 1][1]; };
  const reihe = (at, o, fn) => Z(at, 'FL.reihe', k => {
    const t0 = k.shot.t0 - k.shot.ch.t0, n = Math.ceil(k.d * 30) + 1, fg = Array.from({ length: n + 1 }, (_, i) => i / 30);
    k.weg(fg.map(t => [t, lauf(WEG, t0 + t), 'lin'])); k.cam(fg.map(t => { const x = lauf(AUS, t0 + t), z = 1.2 - Math.max(0, x - 960) / 160 * .18; return [t, x > 960 ? 960 + (x - 960) * .1 : x, x > 960 ? 470 + (x - 960) * .43 : 470, z, 'lin']; }));
    const g = t0 + k.t, ph = t0;
    H.kranz(k, KRANZ, 180, { phase: ph, kopf: 0, abstand: 1.8, noblink: true, hundO: { mode: 'stand' } });
    A(k, 'papa', PAPA, 180, { phase: ph + .7, noblink: g > 13.4 && g < 14.6 });
    A(k, 'mama', MAMA, 180, { phase: ph + 1.9, noblink: g < 12.6 });
    duKaemmt(k, g, { phase: ph }); fn && fn(k, g);
  }, o);

  // ---------- Z5: Spiegel ----------
  const rahmen = k => H.voll(k, 'e7_spiegelrahmen', { s: 1.02 });
  Z(5, 'FL.spiegel', k => { H.gang(k, 'mama', [-.35, -1.95], MAMA, 1.2, 2.7); duKaemmt(k, 8.5 + k.t, { zu: [-3.08, -.75], look: [0, 0] }); rahmen(k); }, { mood: 'kapelle', weg: [0, .8, 'lin'] });
  reihe([5, 'Hinter'], {}, k => k.sfx('plopp', k.w('Mama') - .05, .3));
  reihe([5, 'Papa'], {}, k => k.sfx('plopp', .02, .3));
  reihe([5, 'Herr'], {}, k => k.sfx('plopp', .15, .3));
  reihe(6, {}, k => {});

  // ---------- Z7: umdrehen ----------
  Z(7, 'FL.zurueck', k => { const r = (n, w, t, o = {}) => ({ welt: [[t, w[0], w[1] + .12], [t + .9, w[0] + 1.9, w[1] + .1, 'in']], o: { dreh: undefined, legs: [[0, 'stand'], [t, 'run']], arms: [[0, 'down'], [t, 'run']], emo: [[0, 'neutral'], [t - .25, 'surprised']], ...o } }); k.sfx('whoosh', .3, .3);
    const tu = .28; H.du(k, [DU[0], -.42], [[tu, 180], [tu + .62, 370]], { emo: 'smug', arms: [[0, kamm(0)], [.3, 'down']], hold: { R: H.halt('du14', 'e7_kamm', { rot: -20, y: -4, s: 1.7 }) } });
    for (const [n, w, t] of [['mama', MAMA, .72], ['papa', PAPA, .8], ['kranz', KRANZ, .88]]) { const q = r(n, w, t); A(k, n, q.welt, [[t - .1, 180], [t + .3, 360]], q.o); }
  }, { weg: .3 });
  // ---------- Z7: der Strom einmal ums Haus ----------
  // Weg: hinter der Garage hervor, ueber die Fahrbahn, durchs Gartentor, rechts am Haus vorbei nach hinten
  const BAHN = [[-6.0, 8], [-5.7, 5.4], [-4.8, 3.6], [-2.8, 2.4], [-.4, 2.2], [1.0, 3.2], [1.4, 5.0], [2.2, 6.2], [4.0, 6.6], [4.9, 8.4]];
  const LEN = BAHN.slice(1).reduce((L, p, i) => [...L, L[i] + Math.hypot(p[0] - BAHN[i][0], p[1] - BAHN[i][1])], [0]);
  const roh = s => { let i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; const u = (s - LEN[i - 1]) / (LEN[i] - LEN[i - 1]); return [BAHN[i - 1][0] + (BAHN[i][0] - BAHN[i - 1][0]) * u, BAHN[i - 1][1] + (BAHN[i][1] - BAHN[i - 1][1]) * u]; };
  const bahn = (s, quer = 0) => { const a = roh(s - .8), b = roh(s), c = roh(s + .8), x = (a[0] + 2 * b[0] + c[0]) / 4, y = (a[1] + 2 * b[1] + c[1]) / 4, w = Math.atan2(c[1] - a[1], c[0] - a[0]), X = x - Math.sin(w) * quer, Y = y + Math.cos(w) * quer; return [X, Y, .14 * G((Y - 2.8) / .35), w * 180 / Math.PI]; };
  const ENDE = LEN[LEN.length - 1], V = 4.6, GESTALT = Array.from({ length: 24 }, (_, i) => 'm' + (i + 1)), FARBE = ['#e8553c', '#3f8fd0', '#ffb52e', '#5db04a', '#c9a0d8', '#ff9ec2', '#6fd0c4'], HAAR = ['#54290f', '#e0b04a', '#2f2350', '#c9702b', '#a9adba', '#7a3b1e'];
  const KAHL = { hair: 'short' }; // m18 im Strom mit Haaren: der Haarkranz der Glatze sieht von hinten wie eine Augenbinde aus
  // Weglaenge des Letzten (Kranz) zur Kapitelzeit g; die anderen laufen davor
  const strom = (k, g, n, extra = () => []) => { const s0 = V * (g - 20.3), L = []; for (let i = 0; i < n; i++) { const s = s0 + 1.7 + i * .45; if (s < 1.2 || s > ENDE - 1.2) continue; const [x, y, z, w] = bahn(s, (rnd(i * 3.7) - .5) * 1.5); L.push({ i, x, y, z, w }); }
    for (const q of L) { q.d = k.p3(q.x, q.y, q.z).z; q.mal = () => { const v = q.i >= 24; A(k, GESTALT[(1 + q.i * 7) % 24], [q.x, q.y, q.z], q.w, { legs: 'run', arms: 'run', freq: 2.7, phase: rnd(q.i) * 2, noblink: true, sp: v ? { top: FARBE[q.i % 7], hairC: HAAR[(q.i * 5) % 6], hat: undefined, ...(GESTALT[(1 + q.i * 7) % 24] === 'm18' ? { hair: 'short' } : {}) } : GESTALT[(1 + q.i * 7) % 24] === 'm18' ? KAHL : {} }); }; }
    L.push(...extra(s0)); L.sort((a, b) => b.d - a.d).forEach(q => q.mal()); };
  const letzte = k => s0 => { const r = [], stell = (s, mal) => { if (s < 0 || s > ENDE) return; const [x, y, z, w] = bahn(s); r.push({ d: k.p3(x, y, z).z, mal: () => mal([x, y, z], w) }); };
    stell(s0, (p, w) => A(k, 'kranz', p, w, { legs: 'run', arms: 'run', freq: 2.5, noblink: true })); stell(s0 - 2, (p, w) => H.hund(k, p, w, { mode: 'lauf', tempo: 1.6 })); return r; };
  const gz = k => k.shot.t0 - k.shot.ch.t0 + k.t;
  Z([7, 'Dreitausend'], 'ST.t_haus', k => { strom(k, gz(k), 70); k.sfx('rumble', 0, .4); k.sfx('whoosh2', .1, .25); H.einblend(k, '3000', .15, 1); }, { weg: [0, .43, 'lin'] });
  Z([7, 'rennen'], 'ST.t_haus', k => { strom(k, gz(k), 40, letzte(k)); k.sfx('hop', .7, .3); k.sfx('hop', 1.05, .25); }, { weg: [.43, 1, 'lin'], cam: [820, 610, 1.2] });

  const DAZU = [['m9', 2.4, -.45], ['m1', 1.35, -.85], ['m16', 2.3, -1.45], ['m11', 2.9, -.9], ['m5', .3, -.98], ['m18', 3.7, .1], ['m3', 4.6, .3], ['m7', 5.4, 0]];
  Z(8, 'FL.spiegel', k => { const at = f => Math.sin(k.t * 9 + f), aus = f => ({ lean: 9 + 2 * at(f), arms: { L: [.02, .72, 'fist', 0, 'front', undefined, .45], R: [.02, .72, 'fist', 0, 'front', undefined, .45] }, emo: 'strain', noblink: true });
    DAZU.slice().sort((a, b) => b[1] - a[1]).forEach(([n, x, y], i) => A(k, n, [x, y], 180, { ...aus(i * 1.3), phase: i * .4 }));
    H.kranz(k, [.62, -.95], 180, { ...aus(2), abstand: 1.8 }); A(k, 'papa', [.1, -.3], 180, aus(1)); A(k, 'mama', [-.8, -.1], 180, aus(0));
    duKaemmt(k, 0, { zu: [-3.08, -.75], noblink: true, arms: 'down', hold: undefined }); rahmen(k); }, { weg: .5 });

  // ---------- Z9, Z10: einstimmig gewaehlt ----------
  const duSitzt = (k, o = {}) => H.sitz(k, 'du14', H.PL.KL.DU, { emo: 'proud', ...o });
  const oben = (n, i, o = {}) => ({ arms: MELD(i % 2 ? 'L' : 'R'), phase: i * .43, emo: i % 3 ? 'smile' : 'neutral', ...o });
  const VOLL = [['m13', -2.2, 2.6], ['m18', -1.25, 2.6], ['m6', -.35, 2.3], ['m11', .55, 2.35], ['m16', 1.45, 2.3], ['m2', 1.15, 1.35], ['m9', 1.98, 1.72], ['kind1', .15, 1.5]];
  // Erwachsene auf winzigen Stuehlen links hinter DU, wo der Boden frei ist (im Halbprofil, damit man Lehne, Sitz und Stuhlbeine sieht)
  const KLEIN = [['baecker', -3.25, -.1, '#5db04a', 'L'], ['polizist', -2.57, .36, '#ffb52e', 'L'], ['mama', -2.02, 1.05, '#e8553c', 'L']];
  const winzig = k => KLEIN.map((q, i) => [...q, i]).sort((a, b) => k.p3(b[1], b[2], 0).z - k.p3(a[1], a[2], 0).z).forEach(([n, x, y, f, arm, i]) => { k.prop('e7b_11_stuhl', { welt: [x, y, 0], f }); H.sitz(k, n, { welt: [x, y, 0], blick: -98, z: .34 }, oben(n, i, { emo: 'neutral', kopf: 16, arms: MELD(arm), noblink: true })); });
  Z(9, 'KL.e2k5', k => { uhrKL(k, 9, 0); k.sfx('applause', .5, .45); plakate(k); k.prop('e7b_11_arme', { welt: [-.2, 3.05, 0], b: 6, reihen: 2, saat: 3, schatten: 0, weit: 4 }); VOLL.map((q, i) => [...q, i]).sort((a, b) => k.p3(b[1], b[2], 0).z - k.p3(a[1], a[2], 0).z).forEach(([n, x, y, i]) => A(k, n, [x, y], -90 + (i % 3 - 1) * 12, oben(n, i))); winzig(k); duSitzt(k); }, { weg: .5, cam: [[0, 960, 540, 1], [2.3, 950, 535, 1.05, 'lin']] });
  Z([9, 'Auch'], 'KL.e2k5', k => { uhrKL(k, 9, 0); k.prop('e7b_11_arme', { welt: [-.2, 3.05, 0], b: 6, reihen: 2, saat: 3, schatten: 0, weit: 4 }); winzig(k); duSitzt(k); }, { weg: .5, cam: [610, 510, 1.6] });
  // Erwachsene mit langen Beinen, damit das Kinn ueber dem Bildrand liegt: nur Baeuche und Jacken (Fuesse stehen auf dem Boden)
  const lang = (n, kinn) => { const { sp, B } = H.mass(n), h = sp.h || B.h, m = h / T.unitsTall(B), d = kinn - (B.leg + B.th) * m; return { dims: { ...(sp.dims || {}), leg: B.leg + d / m }, h: h + d }; };
  const ruempfe = (k, L) => L.forEach(([n, x, y, kinn], i) => A(k, n, [x, y], -90, { phase: i * 1.3, sp: lang(n, kinn) }));
  Z(10, 'KL.e2k2', k => { ruempfe(k, [['m14', .2, 2.3, 2.35], ['m20', 1.05, 2.2, 2.45], ['m22', 1.9, 2.1, 2.4], ['m4', -1.5, 1.5, 2.02], ['mama', .98, 1.45, 2], ['polizist', .42, 1.5, 2.05], ['m12', -.95, 1.2, 1.95], ['baecker', -.15, 1.2, 1.95]]); duSitzt(k, { emo: 'happy', noblink: true }); }, { weg: .5, mood: 'pause', cam: [960, 540, 1.02] });
  Z([10, 'kein'], 'KL.e2k6', k => { ruempfe(k, [['m16', -.05, 2.5, 2.42], ['m8', .75, 2.5, 2.42], ['m21', 1.5, 2.4, 2.4]]); H.jule(k, [.34, 1.7], -90, { emo: 'tired', noblink: true, extra: { tasche: 1 } }); ruempfe(k, [['papa', -.35, 1.35, 1.95], ['m10', 1.38, 1.35, 1.95]]); duSitzt(k); }, { weg: .5, cam: [980, 550, 1.03] });
};
