// Kapitel 9, Version 2 – Klassenfahrt: 22 Kinder (20 + Jule + DU) und genau 13 Erwachsene an der Bushaltestelle.
// Kamera und Umbau: sets/fahrten/e4c_bushalt.py (du, kind, erw, tot, kal, nein, zoe, zoen, post).
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look }) => {
  const { BUILDS } = require('../../engine/rig'), D = Math.PI / 180;

  // ---------- Requisiten ----------
  // Zeitung, Ursprung = Mitte, 400 x 290 (Figureneinheiten). Alle dreizehn lesen dieselbe Ausgabe.
  P.reg('klassenfahrt_zeitung', (c, o) => {
    const W = 200, H = 145, T = (s, x, y, px, f = INK, m) => { c.font = px + 'px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col(f); c.fillText(s, x, y, m); };
    shape(c, poly([[-W, -H + 5], [-W * .5, -H - 3], [0, -H + 6], [W * .5, -H - 3], [W, -H + 5], [W, H - 2], [W * .5, H + 5], [0, H - 3], [-W * .5, H + 5], [-W, H - 2]]), '#fffdf2', { shW: 16 });
    c.fillStyle = col('#d8352f'); c.fillRect(-W + 9, -H + 13, W * 2 - 18, 50); T('MORGENBLATT', 0, -H + 40, 41, '#ffffff');
    T('ALLES NORMAL', 0, -H + 96, 58, INK, 326);
    // Foto: Kuh auf der Wiese (ein Blick genuegt, um oben und unten zu unterscheiden)
    c.save(); c.translate(-88, 58); c.beginPath(); c.rect(-96, -68, 192, 140); c.clip(); c.fillStyle = col('#8fd2ff'); c.fillRect(-96, -68, 192, 140); c.fillStyle = col('#5cb048'); c.fillRect(-96, 30, 192, 60);
    for (const x of [-44, -26, 22, 40]) line(c, [[x, 14], [x, 56]], 13, '#ffffff'); for (const x of [-44, -26, 22, 40]) line(c, [[x, 50], [x, 57]], 14, INK);
    shape(c, rr(-60, -34, 116, 56, 24), '#ffffff', { lw: 6, sh: false }); c.fillStyle = col(INK); for (const [x, y, a, b] of [[-30, -16, 17, 13], [14, 0, 19, 14], [38, -22, 10, 8]]) { c.beginPath(); c.ellipse(x, y, a, b, .3, 0, 7); c.fill(); }
    shape(c, ell(-68, -38, 25, 21), '#ffffff', { lw: 6, sh: false }); shape(c, ell(-80, -30, 15, 11), '#ffb0b8', { lw: 5, sh: false }); c.fillStyle = col(INK); c.beginPath(); c.arc(-64, -44, 4, 0, 7); c.fill(); for (const x of [-80, -56]) line(c, [[x, -56], [x - 2, -66]], 7, INK); c.restore();
    c.strokeStyle = col(INK); c.lineWidth = 5; c.strokeRect(-184, -10, 192, 140);
    for (let i = 0; i < 6; i++) line(c, [[26, 2 + i * 23], [i === 5 ? 110 : 182, 2 + i * 23]], 8, '#a9a3bd');
    c.fillStyle = 'rgba(60,40,120,.09)'; c.fillRect(0, -H + 6, W * .5, H * 2 - 10); line(c, [[0, -H + 8], [0, H - 5]], 3, 'rgba(60,40,120,.35)');
  });
  const finger = (c, x, y, d, skin) => { for (let i = 0; i < 4; i++) { const q = rr(d > 0 ? x : x - 50 + (i % 3) * 5, y - 38 + i * 20, 50 - (i % 3) * 5, 19, 9); shape(c, q, skin, { lw: 7, sh: false }); } };
  // Zeitung zwischen den Haenden: Mitte und Neigung aus den gezeichneten Handpunkten, dadurch dreht sie mit der Figur
  const blatt = (rot, skin, heb = 22) => (c, i) => {
    const a = i.aL.h, b = i.aR.h, [l, r] = a[0] < b[0] ? [a, b] : [b, a], dx = r[0] - l[0], k = Math.cos(i.dreh * D) < 0 ? -1 : 1, w = Math.max(26, Math.abs(dx) + 36) / 400, mx = (l[0] + r[0]) / 2, my = (l[1] + r[1]) / 2 - heb;
    c.save(); c.transform(w, dx > 30 ? (r[1] - l[1]) / 400 : 0, 0, 1, mx, my); if (rot) c.rotate(rot * D); P.draw(c, 'klassenfahrt_zeitung', { k }); c.restore();
    if (dx > 120) { const y = q => my + heb + (q - mx) * (r[1] - l[1]) / 400; finger(c, l[0] - 20, y(l[0]), 1, skin); finger(c, r[0] + 20, y(r[0]), -1, skin); }
  };
  // h = Mitte der Zeitung unter der Kopfmitte (Einheiten): 5 = vor dem Gesicht, 200 = Brille schaut drueber, 285 = vor der Brust
  const halt = (sp, h, vor = .42, breit = 178) => { const B = { ...BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }, L = B.arm[0] + B.arm[1], y = (h + 22 - B.hr * .9 - B.aw * .62) / L, x = (breit - B.tw * .5 + B.aw * .22) / L, z = Math.min(vor, Math.sqrt(Math.max(.02, .96 - x * x - y * y))); return { L: [x, y, 'grip', 0, 'front', undefined, z], R: [x, y, 'grip', 0, 'front', undefined, z] }; };
  // Schlafsackrolle quer hinter dem Nacken
  const rolle = f => (c, i) => { const s = Math.sin(i.dreh * D), w = 210 * Math.max(.34, Math.abs(Math.cos(i.dreh * D))), x = i.neck[0] - s * 80, y = i.neck[1] + 12; shape(c, rr(x - w, y - 46, w * 2, 92, 42), f, { shW: 20 }); for (const d of [-1, 1]) { shape(c, ell(x + d * (w - 22), y, 20, 44), shade(f, .22), { lw: 7, sh: false }); line(c, [[x + d * w * .62, y - 44], [x + d * w * .62, y + 44]], 13, INK); } };
  // Riesenrucksack fuer DU, hinter dem Koerper; dreht mit
  const riese = (k, wippt, kipp = 0) => (c, i) => { const s = Math.sin(i.dreh * D), z = Math.abs(Math.cos(i.dreh * D)), b = wippt ? Math.sin(k.t * 11) * 5 : 0, x = i.neck[0] - s * 138, y = i.hip[1] + 6 + b, w = 172 * (.62 + .38 * z); c.save(); c.translate(x, y); c.rotate(-s * .06 + kipp * s * D * 1.3 + (wippt ? Math.sin(k.t * 5.5) * .03 : 0));
    line(c, [[w * .7, -330], [w * .7 + 26, -150]], 12, '#c9ccd6'); shape(c, ell(w * .7 + 30, -140, 44, 46), '#c9ccd6', { lw: 9, shW: 14 }); // Pfanne
    shape(c, rr(-w, -410, w * 2, 420, 62), '#e2502f', { shW: 46 }); shape(c, rr(-w * .74, -150, w * 1.48, 120, 28), '#f2703a', { shW: 18 }); shape(c, rr(-w * 1.02, -436, w * 2.04, 104, 44), '#b93a26', { shW: 18 });
    shape(c, rr(-w * 1.16, -520, w * 2.32, 96, 46), '#3f8fd8', { shW: 22 }); for (const d of [-1, 1]) { line(c, [[d * w * .55, -522], [d * w * .55, -340]], 20, INK); line(c, [[d * w * .55, -518], [d * w * .55, -344]], 9, '#ffd23e'); shape(c, ell(d * (w * 1.16 - 20), -472, 17, 45), '#8cc4f2', { lw: 7, sh: false }); } c.restore(); };
  const gurt = f => (c, i) => { if (Math.abs(i.dreh) > 100) return; const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D); for (const d of [-1, 1]) { const x = i.neck[0] + d * 46 * z + s * 26; if (d * s > .6) continue; line(c, [[x - s * 14, i.neck[1] + 6], [x + d * 8, i.neck[1] + 60], [x + d * 14 - s * 20, i.neck[1] + 112]], 30); line(c, [[x - s * 14, i.neck[1] + 6], [x + d * 8, i.neck[1] + 60], [x + d * 14 - s * 20, i.neck[1] + 112]], 17, f); } };
  const gurte = gurt('#b93a26'), ranzen = f => (c, i) => { const s = Math.sin(i.dreh * D), z = Math.abs(Math.cos(i.dreh * D)), w = 96 * (.6 + .4 * z), x = i.neck[0] - s * 84, y = i.neck[1]; shape(c, rr(x - w, y - 34, w * 2, i.B.th * .92 + 34, 44), f, { shW: 24 }); line(c, [[x - 20, y - 34], [x - 16, y - 50], [x + 16, y - 50], [x + 20, y - 34]], 11, shade(f, -.2)); };

  // ---------- Die dreizehn ----------
  // Reihe hinten (7, stehen) und vorn (6, sitzen auf ihren Schlafsaecken).
  const HINTEN = ['s_kalle', 's_mama', 's_petersen', 's_n4t', 's_marquardt', 's_timo', 's_n6t'], VORN = ['s_n1t', 's_n5t', 's_n7t', 's_papa', 's_n2t', 's_n3t'];
  const RC = ['#3f8f5a', '#e8553c', '#4a6fc0', '#e0a030', '#8a5fd0', '#2f9f98', '#d0486a'];
  const PAPA = 10; // Platz von Papa (7 hinten + 3)
  const ERW = [...HINTEN.map((e, i) => ({ e, i, welt: [.95 + 1.12 * i, .55], steht: 1 })), ...VORN.map((e, i) => ({ e, i: i + 7, welt: [1.51 + 1.12 * i, -1.2, -.12] }))];
  const einer = (k, n, o = {}) => { // o.h: Hoehe der Zeitung; o.rot: Zeitung gedreht
    const p = ERW[n], sp0 = k.E.cast[p.e], { h = 285, rot = 0, vor, heb, ...r } = o;
    return k.actor(p.e, { welt: p.welt, ruhig: true, blick: -90, emo: 'deadpan', noblink: true, free: false, talk: false, legs: p.steht ? 'stand' : 'sit', seat: p.steht ? undefined : 78, phase: n * 1.7, arms: halt(sp0, h, vor), behind: p.steht ? rolle(RC[n % 7]) : undefined, front: blatt(rot, sp0.skin || '#f3c6a0', heb), schlag: .3, ...r });
  };
  // alle (oder ohne einige); h(n) = Hoehe der Zeitung. Hinten zuerst.
  const alle = (k, h = 285, o = {}) => { const aus = o.aus || []; for (const p of ERW) if (!aus.includes(p.i)) einer(k, p.i, { h: typeof h === 'function' ? h(p.i) : h, ...(o.je ? o.je(p.i) : {}) }); };

  // ---------- Die Klasse (20, dazu Jule und DU) ----------
  const HK = ['short', 'pigtails', 'bowl', 'ponytail', 'curly', 'messy', 'bob', 'side', 'long', 'buzz'], HF = ['#5a3320', '#2f2350', '#c9702b', '#e0b04a', '#8a4a26', '#3a2a20'], TF = ['#ff8a5a', '#4db4ff', '#7ee08a', '#ffd23e', '#c58bff', '#ff9ec2', '#6fd0c4', '#f2f2f2', '#e8553c'], SK = ['#f3cdb0', '#b87a50', '#e9b48a', '#7d4c30', '#f6d2b8', '#dca37a', '#9a6440'], BF = ['#e8453c', '#2f8fdc', '#3fae6a', '#f2a03a', '#8a5fd0', '#d0486a'];
  // 1-6 = k1..k6 aus cast.js, die uebrigen 14 sind dieselben Kinder in anderer Frisur, Haut und Kleidung
  const ECHT = [0, 8, 15, 10, 5, 19].filter((v, i, a) => a.findIndex(q => q % 6 === v % 6) === i);
  const HR = [1.27, 1.31, 1.25, 1.3], KIND = Array.from({ length: 20 }, (_, i) => { const reihe = i > 12 ? -.09 : i > 6 ? -.03 : 0, g = { h: HR[i % 4] + reihe, seed: 80 + i }, w = [1, 3, 6, 8].includes(i * 7 % 10) ? 1 : 0, von = 'k' + (i % 6 + 1); return [von, ECHT.includes(i) ? g : { ...g, hair: HK[i * 7 % 10], hairC: HF[i * 5 % 6], skin: SK[i * 4 % 7], lash: w, freckles: i % 4 === 1 ? 1 : 0, outfit: ['tshirt', 'hoodie', 'tshirt', 'overall', 'shirt'][i % 5], pattern: ['stripes', undefined, 'dots', 'stripes', undefined, 'band'][i % 6], top: TF[i * 4 % 9], top2: '#ffffff', over: BF[i % 6], tieC: '#ffd23e', glasses: i % 7 === 3 ? 'round' : undefined, glassC: '#3f7fd1', nose: ['knopf', 'rund', 'breit'][i % 3] }]; });
  const PLATZ = [...Array.from({ length: 7 }, (_, i) => [-8.7 + .92 * i, 1.55, .42]), ...Array.from({ length: 6 }, (_, i) => [-8.24 + .92 * i, .32, 0]), ...Array.from({ length: 7 }, (_, i) => [-8.7 + .92 * i, -1.2, -.12])];
  const EK = ['smile', 'happy', 'neutral', 'curious', 'smile', 'deadpan', 'happy'];
  const klasse = (k, o = {}) => PLATZ.forEach((w, i) => { const vorn = i > 12; if (w[0] < (o.ab || -99) || o.nurHinten && vorn) return; k.actor(KIND[i][0], { sp: KIND[i][1], behind: ranzen(BF[i * 5 % 6]), mid: gurt(BF[i * 5 % 6]), welt: w, ruhig: true, free: false, blick: o.blick !== undefined ? o.blick : -90 + (i * 5 % 7 - 3) * 9, look: [(i * 3 % 5 - 2) * .3, 0], emo: EK[i * 3 % 7], arms: vorn ? 'lap' : ['down', 'hips', 'down', 'front', 'down'][i % 5], legs: vorn ? 'sit' : 'stand', seat: vorn ? 44 : undefined, phase: i * 1.3, schlag: .3, ...(o.je ? o.je(i) : {}) }); });

  const JULE = [-2.15, -.35], DUP = [-1.2, -.4], ZP = [-.1, -.6];
  const du = (k, o = {}) => k.actor('du10', { welt: DUP, ruhig: true, blick: -80, emo: 'neutral', arms: 'down', behind: riese(k, o.wippt, o.lean && !o.wippt ? o.lean : 0), mid: gurte, breit: .4, ...o });
  const jule = (k, o = {}) => k.actor('jule', { welt: JULE, ruhig: true, blick: -80, emo: 'deadpan', arms: 'down', behind: ranzen('#ffd23e'), mid: gurt('#ffd23e'), ...o });
  const zoe = (k, o = {}) => k.actor('zoellner', { welt: ZP, ruhig: true, blick: -90, emo: 'deadpan', arms: 'down', ...o });

  // ================= Shots =================
  // 1 DU marschiert ins Bild, der Rucksack ist groesser als DU
  S(1, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_du' }, k => {
    k.trans('fade', .25); k.mood('froehlich'); k.weg([0, .3, 'lin']); k.schaerfe(6, 4);
    jule(k, { welt: [-1.35, .1], blick: [[0, -150], [1.3, -150], [1.7, -110]], emo: 'smile', arms: [[0, 'down'], [.5, 'waveN'], [1.4, 'down']] });
    du(k, { welt: [[0, -4.5, -.45], [k.d, -2.1, -.45, 'lin']], blick: 0, emo: 'happy', legs: 'walk', arms: 'walk', lean: 7, wippt: 1 });
    for (let i = 0; i < 4; i++) k.sfx('hop', .2 + i * .42, .25);
  });
  // 2 DU stolz, Jule schaut kurz nach rechts zu den Erwachsenen
  S([1, 'ersten'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_du' }, k => {
    k.weg([.82, 1, 'lin']); k.schaerfe(3.6, 5); klasse(k, { ab: -4.1, nurHinten: 1 });
    jule(k, { blick: -72, look: [[0, 0, 0], [.35, 0, 0], [.5, 1, 0], [.95, 1, 0], [1.1, -.7, -.5]], emo: [[0, 'smile'], [.55, 'deadpan']], noblink: true });
    du(k, { blick: -112, emo: [[0, 'smile'], [.3, 'proud']], arms: 'hips', noblink: true });
  });
  // 3 Der Rucksack zieht DU nach hinten. Jule schiebt mit einem Finger wieder gerade, ohne hinzusehen.
  S([1, 'ganze'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_du' }, k => {
    k.weg(.45); k.schaerfe(4.6, 4); klasse(k, { ab: -4.9, nurHinten: 1 }); const le = k.kf([[0, 0], [.12, 0], [.6, -20, 'in'], [.86, -20], [1.14, 2, 'out'], [1.35, 0]]);
    jule(k, { welt: [-2.3, -.3], blick: 0, look: [0, -.1], emo: 'deadpan', noblink: true, arms: [[0, 'down'], [.52, { L: [.24, .95, 'relax'], R: [.1, .1, 'point', 0, 'front', undefined, .92] }]] });
    du(k, { welt: [-1.05, -.4], blick: 0, emo: [[0, 'happy'], [.35, 'surprised'], [1.05, 'smile']], lean: le, arms: [[0, 'down'], [.3, 'balance'], [.98, 'down']] }); k.sfx('creak', .15, .6); k.sfx('pop', .88, .5);
  });
  // 3 Zweiundzwanzig Kinder
  S(2, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_kind' }, k => { k.weg([0, .9, 'lin']); klasse(k); jule(k, { emo: 'neutral' }); du(k, { emo: 'happy' }); k.sfx('laugh', .3, .25); });
  // 4 Und dreizehn Erwachsene: vorbei an den Sonnenbrillen
  S([2, 'Und'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_erw' }, k => { k.mood('schleich'); k.weg([0, .92, 'lin']); alle(k, 285); });
  // 5 Totale: alle dreizehn
  S([2, 'Schlafsack'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_tot' }, k => { const t = k.w('Zeitung') + .1; k.weg(0); alle(k, kf([[t, 285], [t + .35, 200, 'out']], k.t)); k.sfx('paper', t, .8); });
  // 6 Ueber DUs Schulter
  S(3, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_kal' }, k => { k.weg(0); alle(k, 5, { aus: [5, 6, 11, 12, 10] }); du(k, { welt: [-.12, -.85], zu: [.95, .55], wippt: 0 }); });
  // 7 Die Zeitung steht zwischen ihnen
  S(4, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_nein', off: -.1 }, k => { k.weg(.5); k.schaerfe(3.4, 4); du(k, { welt: [-.3, .5], blick: 0, look: [.6, -.5], emo: 'neutral', noblink: true }); einer(k, 0, { h: 150, heb: 150, vor: .93, blick: 168, talk: true }); for (const n of [1, 2]) einer(k, n, { h: 5 }); });
  // 8 Frau Zoellner
  S(5, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_zoen' }, k => { k.mood('neugierig'); k.weg([0, .5, 'lin']); k.schaerfe(3.4, 4); einer(k, 1, { h: 200, welt: [1.12, .9] }); zoe(k, { blick: [[0, -90], [1.3, -90], [2, -135]], noblink: true, arms: 'behind' }); });
  // 9 Sie zaehlt mit dem Finger
  S([5, 'Sie'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_zoe' }, k => { k.weg([0, 1, 'lin']); klasse(k, { ab: -4.2, blick: -10 }); jule(k, { welt: [-2.2, -.35], zu: ZP }); du(k, { welt: [-1.33, -.4], zu: ZP }); alle(k, 200, { aus: [0] }); const n = Math.min(3, Math.floor(k.t / .4)), u = k.t / .4 - n; zoe(k, { sp: { handS: 1.4 }, blick: 171 - 6 * n - 8 * EASE.io(clamp((u - .65) / .35)), emo: 'determined', noblink: true, arms: { L: [.24, .95, 'relax'], R: [.98, -.08 + .2 * Math.sin(clamp(u / .6) * Math.PI), 'point'] } }); for (let i = 0; i < 4; i++) k.sfx('tick', .12 + i * .4, .4); });
  // 10 Sehr streng geradeaus. Hinter ihr schiebt sich eine Zeitung vorbei.
  S([5, 'sehr'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_zoen' }, k => { k.weg([.3, .8, 'lin']); k.schaerfe(3.6, 3); einer(k, 5, { h: 5, welt: [[0, 1.5, .35], [k.d, -1.1, .35, 'lin']], blick: -110, legs: 'walk' }); zoe(k, { emo: 'determined', noblink: true, arms: 'behind' }); k.sfx('squeak', .5, .3); k.sfx('squeak', 1.2, .3); });
  // 11 Kegelverein. Dahinter winkt Kalle, sie drueckt die Hand runter, ohne hinzusehen
  const kalleW = (k, u, o = {}) => einer(k, 0, { welt: [1.14, .1], blick: -95, front: undefined, emo: 'smile', noblink: false, hold: { R: { p: 'klassenfahrt_zeitung', s: .6, rot: 80, y: 40 } }, arms: { L: [.42, -.2 + .74 * u, 'open', 0, 'front', undefined, .35], R: [.24, .95, 'grip'] }, ...o });
  S(6, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_zoen' }, k => {
    const t = k.w('Kegelverein') + .75, g = clamp((k.t - t + .3) / .3), u = EASE.io(clamp((k.t - t) / .35)); k.weg(1); k.schaerfe(4.4, 3);
    einer(k, 2, { h: 200 }); kalleW(k, u, { emo: [[0, 'smile'], [t + .3, 'awkward']], ...(u ? {} : { arms: { L: [.42 + .1 * Math.sin(k.t * 10) * (1 - g), -.2, 'open', 0, 'front', undefined, .35], R: [.24, .95, 'grip'] } }) });
    zoe(k, { noblink: true, arms: { L: [.24, .95, 'relax'], R: g ? [.24 + .64 * g, .95 - 1.5 * g + .85 * u, 'open', 0, 'front', undefined, .1] : [.24, .95, 'relax'] } }); k.sfx('swish', t, .4);
  });
  // 14 DU
  S(7, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_du', off: -.1 }, k => { k.weg(1); k.schaerfe(3.6, 5); klasse(k, { ab: -4.1, nurHinten: 1 }); jule(k, { blick: -95, look: [0, -1], emo: 'awkward' }); du(k, { blick: -60, emo: 'curious' }); });
  // 15 Schweigen
  S([7, 'Kugeln'], 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_zoen', off: .52 }, k => { k.weg(1); k.schaerfe(4.4, 3); einer(k, 2, { h: 200 }); einer(k, 0, { welt: [1.02, .1], blick: -95, h: k.kf([[.1, 285], [.5, 5, 'out']]) }); zoe(k, { noblink: true }); });
  // 16 Totale: dreizehn Zeitungen gehen hoch
  S(8, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_tot' }, k => { const t = k.w('gucken'), h = kf([[t, 200], [t + .3, 5, 'out']], k.t); k.weg([[0, 0], [t + .5, 0], [k.w('rum') + .1, 1, 'io']]); alle(k, h, { je: n => n === PAPA ? { rot: kf([[t, 0], [t + .32, 180, 'out']], k.t) } : {} }); k.sfx('paper', t, 1); });
  // 17 Papa
  S(9, 'e4c_bushalt_a', { fahrt: 'e4c_bushalt_post', off: -.35 }, k => { k.weg([0, 1, 'lin']); k.schaerfe(3.2, 4); alle(k, 5, { aus: [0, 1, 6, 7, PAPA] }); einer(k, PAPA, { h: kf([[.15, 5], [.65, 262, 'io']], k.t), rot: 180, talk: true }); k.sfx('paper', .2, .5); });
};
