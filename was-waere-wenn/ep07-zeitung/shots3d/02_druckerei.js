// Kapitel 2 - Druckerei: Alle Regeln werden gesagt, die Maschine frisst die entscheidenden.
// Welt (Ansicht a und b gleich): Theke y .55, BLEI dahinter auf dem Tritt (z .3), DU links, JULE rechts davon.
// In b schaut die Kamera nach vorn: dort steht JULE links und DU rechts im Bild.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 2), { Z } = H, { P, line, INK, rnd, clamp } = T, D = Math.PI / 180;
  const BLEI = [-.5, 1.25, .3], BN = [-.5, 1.5, .3], DU = [-.98, -.35], JU = [.2, -.35], NAH = [-.75, -.4], ENDE = 114.4;

  // ---------- Eigene Requisiten ----------
  // Schallstriche neben dem brüllenden Kopf (WELT-Einheiten, Ursprung Kopfmitte), u = Stärke
  P.reg('e7a_bruell', (c, o, t) => { const u = o.u === undefined ? 1 : o.u; if (u <= .03) return; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = (-24 + i * 24) * D, p = .5 + .5 * Math.sin(t * 21 + i * 1.7 + d), r0 = 218 + p * 16, r1 = r0 + (46 + 30 * p) * u, q = r => [d * Math.cos(a) * r, Math.sin(a) * r]; line(c, [q(r0), q(r1)], 17); line(c, [q(r0), q(r1)], 7, '#fff3cf'); } });
  // Zettel liegt schräg auf der Theke (BILD). art 'du' = krakelig fertig, 'jule' = Schwung wächst mit u 0..8
  P.reg('e7a_liegt', (c, o) => { c.save(); c.transform(1, 0, -.1, .62, 0, 0); c.scale(.46, .46); P.draw(c, 'e7_zettel', { woerter: [] }); for (let i = 0; i < 8; i++) { const v = clamp((o.u === undefined ? 8 : o.u) - i); if (v <= .02) continue; const x = -590 + 50 + (i % 4) * 274, y = -325 + 84 + (i > 3 ? 256 : 0), b = 160 + rnd(i + 3) * 40; c.save(); c.beginPath(); c.rect(x, y, 30 + 226 * v, 232); c.clip();
    if (o.art === 'jule') { H.kritzel(c, x + 34, y + 132, b, 34, H.F.BLEI, 5); line(c, [[x + 30, y + 172], [x + 120, y + 160], [x + 218, y + 168]], 6, H.F.BLEI); } else line(c, Array.from({ length: 9 }, (_, j) => [x + 34 + j * b / 9, y + 116 + (j % 2 ? 34 : -28) * (.6 + rnd(i * 9 + j) * .6)]), 13, H.F.TINTE); c.restore(); } c.restore(); });

  // Blick auf Block und Finger: Pupillen ganz unten. Der Kopf folgt look mit .3, deshalb gleicht pitch das aus (sonst rutscht der Mund aufs Kinn)
  const RUNTER = { look: [-.1, 5], pitch: -.75 };

  // ---------- Dauerlauf der Maschine: leises Zittern, Ton im festen Raster über alle Schnitte ----------
  const lauf = (k, v = .13, amp = 1.6) => { k.shake(0, 90, amp); const g0 = k.shot.t0, n0 = Math.ceil(g0 / 2.6); for (let n = n0; n * 2.6 < g0 + k.d; n++) if (n * 2.6 < ENDE - 2) k.sfx('engine', n * 2.6 - g0, v); };
  const bahn = (k, v = 1) => k.draw((c, t) => { const [PM, WY, WZ, WR] = [1.9, 2.22, 1.2, .5], q = (x, f) => { const p = k.p3(x, WY - WR * Math.cos(f), WZ + WR * Math.sin(f)); return [p.x, p.y]; };
    for (const [a, b] of [[PM - .92, PM - .05], [PM + .05, PM + .92]]) for (let i = 0; i < 13; i++) { const u = (i / 13 + t * v * .42) % 1, f = 1.02 - u * 1.75; if (f < -.62) continue; const gelb = i === 5, x0 = Math.max(a, f < .28 ? 1.62 : a) + .05, x1 = b - .05 - (i % 4 === 3 ? .3 : 0); if (x1 - x0 < .15) continue; c.save(); c.globalAlpha *= gelb ? .85 : .5; line(c, [q(x0, f), q(x1, f)], gelb ? 20 : 7, gelb ? '#ffd84a' : '#4a4658'); c.restore(); } });
  const blei = (k, o = {}) => { const { bruell, welt = BLEI, blick = -72, ...q } = o, z = bruell ? Math.sin(k.t * 27) * .7 : 0, r = H.A(k, 'blei', welt, blick, { emo: 'neutral', tilt: z, ...q }); if (bruell) { const an = bruell === true ? [[0, 1]] : bruell; k.draw((c, t) => { c.save(); c.translate(...r.head); c.scale(r.ppm / 400, r.ppm / 400); P.draw(c, 'e7a_bruell', { u: k.kf(an) }, t); c.restore(); }); } return r; };
  const jule = (k, w, b, o = {}) => H.jule(k, w, b, { ...(/paar/.test(k.shot.opt.fahrt) ? { schatten: 0 } : {}), ...o, extra: { tasche: 1, ...(o.extra || {}) } });
  const zaehlt = (k, n, o = {}) => H.voll(k, 'e7_zaehlhand', { n, daumen: 0, x: 960, y: 972, s: .42, ...o });
  const wind = (k, von, bis, a = 1) => k.draw((c, t) => { for (let i = 0; i < 6; i++) { const u = (t * 1.7 + rnd(i + 2)) % 1, y = von[1] + (rnd(i * 7) - .5) * 190, x = von[0] + (bis[0] - von[0]) * u, l = 90 * Math.sin(u * Math.PI), d = Math.sign(bis[0] - von[0]), yy = y + (bis[1] - von[1]) * u; c.save(); c.globalAlpha *= .75 * a * Math.sin(u * Math.PI); line(c, [[x, yy], [x + d * l, yy + (bis[1] - von[1]) * .06]], 7, '#fff3cf'); c.restore(); } });

  // 1 Hereinkommen
  Z(1, 'DR.tot', k => { lauf(k); k.sfx('bell', .15, .16);
    blei(k, { blick: -100, look: [0, .3] });
    jule(k, [[0, .75, -.95], [1.9, 1.3, -.2, 'aus']], [[0, 62], [1.7, 62], [2.3, 118]], { legs: [[0, 'walk'], [1.9, 'stand']], arms: [[0, 'walk'], [1.9, 'down']] });
    H.du(k, [[0, -.75, -1.15], [2.1, -.25, -.45, 'aus']], [[0, 66], [2.1, 72]], { legs: [[0, 'walk'], [2.1, 'stand']], arms: [[0, 'walk'], [2.1, 'down']], look: [[0, .5, -.3], [2, -.3, 0]] });
  }, { weg: [0, 1, 'lin'], mood: 'gemuetlich' });
  // Jule nickt wie einem Kollegen
  Z([1, 'Jule', 2], 'DR.paar', k => { lauf(k);
    H.du(k, DU, 72, { look: [[0, .4, -.5], [.7, -.4, -.5]], emo: 'smile' });
    jule(k, JU, 118, { emo: 'tired', pitch: [[0, 0], [.35, 0], [.6, .55], [.95, 0]], look: [.4, 0] });
  }, { weg: [0, .3, 'lin'] });
  // Der Hocker ist ihr Platz
  Z([1, 'trägt'], 'DR.hocker', k => { lauf(k); k.sfx('paper', .7, .25); bahn(k);
    jule(k, [[0, 1.42, .1], [1.0, 1.74, .62, 'aus']], [[0, 60], [.8, 60], [1.2, 14]], { emo: 'tired', look: [.2, .7], legs: [[0, 'walk'], [1.0, 'stand']], crouch: [[0, 0], [.7, 0], [1.05, .35]], arms: [[0, 'walk'], [.8, { R: [.2, .93, 'relax'], L: [.72, .52, 'palm', 0, 'front', undefined, .2] }], [1.2, { R: [.2, .93, 'relax'], L: [.7, .68, 'palm', 0, 'front', undefined, .2] }], [1.6, { R: [.2, .93, 'relax'], L: [.72, .52, 'palm', 0, 'front', undefined, .2] }]] });
  }, { weg: [0, .7, 'lin'] });
  H.bild([1, 'Straße'], k => { lauf(k); H.voll(k, 'e7_stapel', { art: 'stapel', n: 40, schild: 40, x: 900, y: 850, s: [[0, 4.1], [1.6, 4.35, 'lin']] }); }, { grund: 'holz' });

  // 2 Laut
  Z(2, 'DR.blei', k => { lauf(k, .22, 2.4); blei(k, { welt: BN, bruell: true, talk: 1, emo: 'happy', blick: -62, noblink: true, arms: [[0, 'down'], [.3, { L: [.5, .3, 'open', 0, 'front', undefined, .5], R: [.5, .3, 'open', 0, 'front', undefined, .5] }]] }); }, { weg: [0, .6, 'lin'] });
  Z([2, 'Herr', 2], 'DR.zwischen', k => { lauf(k, .2, 2.4);
    const r = blei(k, { bruell: true, talk: 1, emo: 'happy', arms: 'shrug' }), u = [[0, 0], [.25, 0], [.8, 1]];
    H.du(k, [[0, -1.12, -.35], [.25, -1.12, -.35], [.8, -1.17, -.42]], 48, { lean: k.kf([[.25, 0], [.8, -9]]), noblink: true });
    jule(k, [[0, .22, -.35], [.25, .22, -.35], [.8, .24, -.42]], 132, { lean: k.kf([[.25, 0], [.8, 6]]), noblink: true });
    wind(k, [r.head[0] - 110, r.head[1] + 40], [560, 560], k.kf(u)); wind(k, [r.head[0] + 110, r.head[1] + 40], [1330, 560], k.kf(u));
  }, { weg: .2 });
  const KX = [801, 908, 1019, 1130, 777, 896, 1019, 1142], KY = i => i < 4 ? 512 : 598;
  Z([2, 'Theke'], 'DR.block', k => { lauf(k); const t = k.w('acht'); k.sfx('click', t, .3);
    H.voll(k, 'e7_hand', { wer: 'blei', art: 'zeig', rot: -88, s: .95, x: [[0, 1500], [.45, 1500], [t, 960, 'aus'], [k.d, 975, 'lin']], y: [[0, -120], [.45, -120], [t, 480, 'aus'], [k.d, 490]] });
  }, { weg: .5, cam: [[0, 960, 540, 1.02], [2.6, 960, 545, 1.14]] });

  // 3 Acht Woerter
  Z(3, 'DR.blei', k => { lauf(k, .18); blei(k, { welt: BN, bruell: true, emo: 'happy', blick: -78, arms: [[0, 'down'], [.15, { L: [.92, .12, 'open'], R: [.92, .12, 'open'] }]] }); }, { weg: [.6, .85, 'lin'] });
  Z([3, 'Acht'], 'DR.block', k => { lauf(k, .18); const t0 = .1, s = .105, x = [[0, 700]], y = [[0, 440]]; for (let i = 0; i < 8; i++) { const a = t0 + i * s; x.push([a, KX[i], 'out'], [a + .05, KX[i]]); y.push([a, KY(i)], [a + .05, KY(i) - 34]); } for (const i of [0, 2, 4, 6]) k.sfx('click', t0 + i * s, .28); H.voll(k, 'e7_hand', { wer: 'blei', art: 'zeig', rot: -88, s: .95, x, y }); }, { weg: .5, cam: [960, 545, 1.16] });
  Z([3, 'Und'], 'DR.ueberblei', k => { lauf(k, .18);
    H.du(k, DU, 78, { emo: [[0, 'neutral'], [.35, 'happy']], look: [.35, -.1] }); jule(k, JU, 104, { emo: 'tired', look: [.5, 0] });
    H.A(k, 'blei', [-1.05, 1.25, .3], -86, { weich: 3, arms: [[0, 'down'], [.2, { L: [.55, .62, 'open'], R: [.9, .3, 'open'] }]] });
  }, { weg: [0, .5, 'lin'] });
  // 4 / 5
  Z(4, 'DR.nah', k => { lauf(k); H.du(k, NAH, 66, { emo: 'curious', look: [.4, -.1], tilt: [[0, 0], [.4, 6]] }); }, { weg: .5 });
  Z(5, 'DR.zwischen', k => { lauf(k, .18); const t = k.w('Zeitung'); k.sfx('paper', t, .35); k.sfx('paper', t + .3, .25);
    const klopf = [.12, .2, 'point', 0, 'front', undefined, .6], hoch = [.34, .0, 'point', 0, 'front', undefined, .5], L = [.3, .1, 'grip', 0, 'front', undefined, .6];
    blei(k, { bruell: [[0, 1], [k.le(5), 1], [k.le(5) + .15, 0]], blick: -84, noblink: true, arms: [[0, { L, R: [.38, .1, 'palm', 0, 'front', undefined, .6] }], [t - .3, { L, R: hoch }], [t - .05, { L, R: klopf }]], hold: { L: H.halt('blei', 'e7_zeitung', { gefaltet: 1, y: 26, x: 74, s: 1.25 }) } });
    H.du(k, [-1.12, -.35], 66); jule(k, [.22, -.35], 114);
  }, { weg: .85, cam: [935, 470, 1.18] });

  // 6 Die einzige Kleinanzeige
  Z(6, 'DR.fenster', k => { lauf(k); }, { weg: [0, .7, 'lin'], mood: 'neugierig', cam: [[0, 800, 520, 1.16], [2.5, 780, 520, 1.2]] });
  H.bild([6, 'sechs'], k => { lauf(k); H.voll(k, 'e7_aushang', { x: 960, y: 560, rot: -2, s: [[0, .9], [2.4, 1.02, 'lin']] }); }, { grund: '#c08a55' });
  // Nah auf das Fahndungsbild: so sieht der Hund aus, der gleich hinterherlaeuft
  H.bild([6, 'gestern'], k => { lauf(k); const u = k.kf([[0, 0], [2, 1, 'lin']]); H.voll(k, 'e7_aushang', { x: 960 - 30 * u, y: 700 + 40 * u, rot: -2, s: 2.05 + .12 * u }); }, { grund: '#c08a55' });
  // 7 Herr Kranz geht vorbei. Die Kamera bleibt fast stehen, bis auch der Hund da ist.
  Z(7, 'DR.fenster', k => { lauf(k, .1, 1); const e = k.w('Zwei') + .75, X = [[0, -1.86, 5.4, .68], [e, -.04, 5.4, .68, 'lin']];
    H.kranz(k, X, 0, { legs: [[0, 'walk'], [e, 'stand']], hold: { R: H.halt('kranz', 'e7_leine', { schwung: 30 }) }, look: [.7, .1], kopf: [[0, 0], [.7, 0], [1.2, -28, 'io'], [1.9, -28], [2.4, 0, 'io'], [e + .1, 0], [e + .6, 30, 'io']], arms: { L: [.2, .93, 'relax'], R: [.1, .7, 'grip', 0, 'front', undefined, .3] }, noblink: k.t > e, abstand: 1.8, hundO: { breit: .16 } });
  }, { weg: .4, cam: [[0, 960, 540, 1], [3.8, 1010, 545, 1.17, 'io'], [9, 1010, 545, 1.17]] });

  // 8 Einwurf bis acht, und dann das Wichtigste
  Z(8, 'DR.blei', k => { lauf(k, .18); blei(k, { welt: BN, bruell: true, blick: -52, look: [.5, .1], arms: [[0, 'down'], [.2, { L: [.2, .93, 'relax'], R: [.96, .06, 'point', 0, 'front'] }]] }); }, { weg: [0, .4, 'lin'] });
  Z([8, 'Satz'], 'DR.ueberblei', k => { lauf(k, .18);
    H.du(k, DU, 84, { ...RUNTER }); jule(k, JU, 106, { look: [.5, -.1], tilt: 5, noblink: true });
    H.A(k, 'blei', [-1.05, 1.25, .3], -84, { weich: 3, arms: [[0, 'down'], [.2, 'pointup']] });
  }, { weg: [.5, 1, 'lin'] });
  Z([8, 'gilt'], 'DR.blei', k => { lauf(k, .22, 2.4); blei(k, { bruell: true, welt: [[0, -.5, 1.5, .3], [.9, -.42, 1.2, .3]], blick: -64, emo: 'surprised', arms: { L: [.12, .5, 'open', 0, 'front', undefined, .6], R: [.42, -.3, 'pointup', 0, 'front', undefined, .4] }, noblink: true }); }, { weg: [.3, .7, 'lin'] });
  // 9 Ratter
  Z(9, 'DR.hocker', k => { lauf(k, .5, 9); k.sfx('rumble', 0, .4); for (const n of [1, 2, 3]) k.sfx('tick', k.w('ratter', n), .4); bahn(k, 2.4); }, { weg: .5, cam: [[0, 1010, 470, 1.08], [1.9, 1010, 470, 1.18]] });
  Z(10, 'DR.blei', k => { lauf(k, .16); blei(k, { welt: BN, bruell: [[0, 1], [.5, 1], [.6, 0]], blick: -76, noblink: true, emo: [[0, 'neutral'], [.45, 'smile']], arms: { L: [.5, .3, 'open', 0, 'front', undefined, .5], R: [.5, .3, 'open', 0, 'front', undefined, .5] } }); }, { weg: 1 });
  Z(11, 'DR.nah', k => { lauf(k); H.du(k, NAH, 112, { emo: 'curious', look: [.3, 0], tilt: [[0, 0], [.35, -6]], arms: { L: [.66, -.55, 'palm', 0, 'front', undefined, 0], R: [.2, .93, 'relax'] } }); }, { weg: .5, off: .1 });
  Z(12, 'DR.zwischen', k => { lauf(k); blei(k, { bruell: [[0, 1], [.5, 1], [.6, 0]], blick: -84, emo: 'happy', pitch: [[0, 0], [.2, .5], [.5, 0], [.7, .4], [.95, 0]], arms: [[0, 'down'], [.2, { L: [.2, .93, 'relax'], R: [.36, -.12, 'pointup', 0, 'front', undefined, .4] }]], noblink: true }); H.du(k, [-1.12, -.35], 62); jule(k, [.22, -.35], 116); }, { weg: 1 });

  // 13 Jule laesst es sich ins Ohr bruellen
  Z(13, 'DR.tot', k => { lauf(k, .2, 2.4); k.sfx('wind', .2, .22);
    const r = blei(k, { welt: [-.1, 1.15, .3], blick: -58, bruell: true, talk: 1, emo: 'happy', pitch: .3, noblink: true, arms: { L: [.2, .6, 'fist', 0, 'front', undefined, .4], R: [.05, .02, 'palm', 0, 'front', undefined, .6] } });
    const j = jule(k, [.95, .0], -100, { emo: 'tired', lean: [[0, 0], [.5, -9]], tilt: -6 + Math.sin(k.t * 23) * 1.8, noblink: true });
    wind(k, [r.head[0] + 90, r.head[1] + 40], [j.head[0] - 95, j.head[1] - 10]);
  }, { weg: 1, cam: [960, 500, 1.2] });
  Z([13, 'Bei'], 'DR.nah', k => { lauf(k); H.du(k, NAH, 70, { ...RUNTER, arms: 'down' }); zaehlt(k, [[0, 1], [1.5, 5, 'lin']]); }, { weg: .5 });
  // 14 Die Fetzen
  Z(14, 'DR.hocker', k => { lauf(k, .3, 4); bahn(k, 1.4); const w = Math.sin(k.t * 15) * .05; blei(k, { welt: [1.82, 1.2, 0], blick: -112, bruell: true, arms: { L: [.1, .3, 'grip', 0, 'front', undefined, .65], R: [.02 + w, .3 - w * .6, 'grip', 0, 'front', undefined, .75] }, hold: { L: H.halt('blei', 'e7_zettelklein', { s: 2, x: 52 }), R: H.halt('blei', 'e7_stift', { rot: -50, s: 1.5 }) } }); }, { weg: .5, cam: [980, 500, 1.12] });
  Z([14, 'erst'], 'DR.zwischen', k => { lauf(k, .2); const t = k.w('Tag') - .1; k.sfx('flap', t, .4);
    const r = blei(k, { bruell: true, blick: -84, arms: { L: [.3, -.02, 'grip', 0, 'front', undefined, .6], R: [.12, .3, 'point', 0, 'front', undefined, .7] } });
    H.an(k, r, 'L', 'e7_kalender', { s: 1.5, dx: 30, dy: -8, tag: 'Mo', naechster: 'Di', blatt: [[0, 0], [t, 0], [t + .4, 1]] });
    H.du(k, [-1.12, -.35], 128, { kopf: 20 }); jule(k, [.22, -.35], 114, { pitch: [[0, 0], [.75, 0], [.95, .5], [1.25, 0]] });
  }, { weg: .5, cam: [935, 480, 1.18] });
  // 15 bis 17 "Viel. Pass auf."
  Z(15, 'DR.nah', k => { lauf(k); H.du(k, NAH, 70, { ...RUNTER, emo: 'neutral' }); zaehlt(k, [[0, 5], [.9, 6.6, 'lin']]); }, { weg: .5 });
  Z(16, 'DR.paar', k => { lauf(k); const t = k.w('Pass'); H.du(k, DU, 82, { ...RUNTER });
    jule(k, JU, [[0, 116], [.2, 116], [.8, 142]], { look: [.5, 0], emo: 'neutral', arms: [[0, 'down'], [t - .25, { L: [.2, .93, 'relax'], R: [.3, -.1, 'pointup', 0, 'front', undefined, .3] }]] });
  }, { weg: [0, .4, 'lin'] });
  Z(17, 'DR.nah', k => { lauf(k); jule(k, [.2, -1.15], 118, { weich: 5, look: [.5, 0], emo: 'tired', arms: [[0, { L: [.2, .93, 'relax'], R: [.3, -.1, 'pointup', 0, 'front', undefined, .5] }], [.55, 'down']] });
    H.du(k, NAH, 70, { ...RUNTER, noblink: true }); zaehlt(k, [[0, 6.6], [.5, 8, 'lin']]); }, { weg: .5 });

  // 18 Schoenschrift braucht Zeit
  Z(18, 'DR.block', k => { lauf(k); k.sfx('zip', .3, .14); k.sfx('zip', 1.5, .12); const u = k.kf([[0, .4], [2.9, 6.4, 'lin']]), i = Math.floor(u), f = u - i, X = 1290 + ((i % 4) - 1.5) * 126 + (f - .35) * 88, Y = 685 + (i > 3 ? 40 : -32) + Math.sin(k.t * 26) * 6;
    k.screen(c => { c.save(); c.translate(...[k.kf([[0, 470], [1.75, 470], [2.3, 380, 'in']]), k.kf([[0, 690], [1.75, 690], [2.3, -260, 'in']])]); c.rotate(-.1); P.draw(c, 'e7a_liegt', { art: 'du' }); c.restore(); c.save(); c.translate(1290, 685); P.draw(c, 'e7a_liegt', { art: 'jule', u }); c.restore(); });
    H.voll(k, 'e7_hand', { wer: 'blei', art: 'halt', rot: -150, s: .75, x: [[0, 480], [1.35, 480], [1.7, 480], [1.75, 480], [2.3, 390, 'in']], y: [[0, -200], [1.35, -200], [1.7, 610], [1.75, 610], [2.3, -350, 'in']] });
    H.voll(k, 'e7_hand', { wer: 'jule', art: 'stift', pflaster: 1, s: .78, x: X, y: Y });
  }, { weg: .5 });
  Z([18, 'Als'], 'DR.paar', k => { lauf(k); H.du(k, DU, [[0, 70], [.2, 70], [.8, 40]], { emo: 'smile', noblink: true }); jule(k, JU, 114, { emo: [[0, 'neutral'], [.55, 'neutral']], pitch: [[0, .5], [.3, .5], [.6, 0]], look: [[0, 0, .9], [.35, 0, .9], [.55, .4, 0]], arms: { L: [.2, .8, 'relax', 0, 'front', undefined, .4], R: [-.1, .62, 'grip', 0, 'front', undefined, .7] }, extra: { stift: 0 }, noblink: true }); }, { weg: [.4, .55, 'lin'] });
  Z([18, 'steckt'], 'DR.hocker', k => { lauf(k); bahn(k); const los = .45, t = .72; k.sfx('plopp', t, .4); k.sfx('metal', t + .05, .22); const p = k.p3(.95, .5, 1.36);
    const r = blei(k, { welt: [1.6, 1.25, 0], blick: -112, look: [-.6, 1.2], pitch: .1, emo: 'smile', noblink: true, arms: [[0, { L: [.85, -1.0, 'grip', 0, 'front', undefined, .15], R: [.2, .93, 'relax'] }], [los - .05, { L: [.95, -.85, 'open', 0, 'front', undefined, .15], R: [.2, .93, 'relax'] }]] });
    k.draw(c => { const u = clamp((k.t - los) / (t - los)); if (u >= 1) return; const h = r.handL, m = p.ppm / 400 * 1.3; c.save(); c.translate(h[0] + (p.x - h[0]) * u, h[1] + 6 + (p.y - h[1] - 6) * u - 90 * Math.sin(u * Math.PI)); c.rotate(-.12 * (1 - u)); c.scale(m, m * (u > .6 ? (1 - u) * 2.5 : 1)); P.draw(c, 'e7_zettelklein', { voll: 1 }); c.restore(); });
  }, { weg: .5, cam: [800, 470, 1.2] });
  // 19 bis 21
  Z(19, 'DR.nah', k => { lauf(k); jule(k, [-.7, -.4], 104, { emo: 'neutral', look: [[0, .1, .9], [.35, .1, .9], [.5, .4, -.05]], arms: { L: [-.02, -.02, 'grip', 0, 'front', undefined, .75], R: [-.02, -.02, 'grip', 0, 'front', undefined, .75] }, hold: { L: H.halt('jule14z', 'e7_zettelklein', { voll: 1, x: 30, s: 1.5 }) }, noblink: true }); }, { weg: .5 });
  Z(20, 'DR.blei', k => { lauf(k, .2); blei(k, { welt: BN, bruell: [[0, 1], [k.le(20), 1], [k.le(20) + .1, 0]], blick: -78, emo: 'happy', arms: [[0, 'down'], [.15, 'pointup']], noblink: true }); }, { weg: [.4, .7, 'lin'] });
  Z(21, 'DR.hocker', k => { lauf(k); bahn(k); k.sfx('paper', .5, .3); k.sfx('paper', 1.05, .22); const t = k.w('steckt'), h = (y, a = -.05) => ({ L: [a, y, 'grip', 0, 'front', undefined, .75], R: [a, y, 'grip', 0, 'front', undefined, .75] }), st = k.t < .5 ? 0 : k.t < 1.05 ? 1 : 2;
    const j = jule(k, [1.74, .78], -84, { extra: { tief: -16 }, emo: 'neutral', look: [0, 1.7], pitch: .5, arms: [[0, h(.36)], [.5, h(.36, -.2)], [t - .1, { L: [.2, .93, 'relax'], R: [.28, .36, 'grip', 0, 'front', undefined, .35] }]] });
    // Ab t gleitet der Zettel hinter die Oberkante der Tasche (Kante haengt an der Huefte), statt vor der Klappe zu verschwinden
    const ein = clamp((k.t - t - .2) / .28), z = j.ppm / 400, kante = j.hip[1] - 50 * z; if (ein < 1) k.draw((c, tt) => { c.save(); if (k.t > t) { c.beginPath(); c.rect(0, -400, 1920, kante + 400); c.clip(); } const q = [1.5, 2, 1.45][st] * z; c.translate(...j.handR); c.scale(q, q); c.translate([30, 14, 8][st] * -1, ein * 45); P.draw(c, 'e7_zettelklein', { gefaltet: st > 0, voll: 1 }, tt); c.restore(); });
  }, { weg: [.2, .7, 'lin'] });
  Z([21, 'Zeitungstasche'], 'DR.ueberblei', k => { lauf(k, .1); k.sfx('door', .25, .35);
    H.du(k, [-1.45, -2.5], -96, {});
    jule(k, [.2, -.35], 78, { emo: 'tired', look: [-.7, .1], kopf: [[0, 24], [1.0, 24], [1.5, -10]], noblink: true });
  }, { weg: 0 });
};
