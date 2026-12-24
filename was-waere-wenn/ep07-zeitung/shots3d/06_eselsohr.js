// Kapitel 06 "eselsohr": Klasse, Freitag 10 Uhr. DU traegt den Pulli falsch herum (du14f), niemand sagt etwas.
// Zettel liegt fuer DU und Jule lesbar auf dem Pult (oben = zur Kamera hin). Ecke: geknickt (bis 3.legt) -> Brandt biegt gerade -> Jule knickt um (4.Dreh) -> geknickt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 6), { Z, A } = H, { P, line, clamp, col, INK, Look } = T, { createCanvas } = require('@napi-rs/canvas');
  const D = Math.PI / 180, DU = [-.42, .62], FENSTER = [-3.75, 1.2];

  // ---------- Requisiten ----------
  // Schulzettel mit Knickspur, wenn die Ecke glatt gebogen ist (spur 0..1); breit -1..1 = dreht sich um die Hochachse (ab < 0 sieht man die Rueckseite)
  P.reg('e7b_06_zettel', (c, o, t) => {
    const b = o.breit === undefined ? 1 : o.breit; c.scale(Math.max(.03, Math.abs(b)), 1); if (o.schraeg) c.transform(1, o.schraeg, 0, 1, 0, 0);
    P.draw(c, 'e7_schulzettel', { seite: b < 0 ? 'h' : 'v', ecke: o.ecke }, t);
    const s = (o.spur || 0) * (1 - clamp((o.ecke || 0) * 5)); if (s > 0) { c.save(); c.globalAlpha *= s; line(c, [[332, 308], [458, 182]], 7, 'rgba(110,80,120,.45)'); line(c, [[340, 308], [458, 190]], 5, 'rgba(255,255,255,.95)'); c.restore(); }
  });
  // Zettel perspektivisch auf der Pultplatte: Mitte (x, y), rot Grad, br = Breite in m
  const W0 = 1040, H0 = 740, blatt = createCanvas(W0, H0), ebene = createCanvas(1920, 1080);
  const liegt = (k, o) => { const { x, y, rot = 0, br = .3, z = .712, ...q } = o, b = blatt.getContext('2d'), e = ebene.getContext('2d'), m = br / 920, w = rot * D, N = Math.round(Math.max(8, Math.min(180, k.p3(x, y, z).ppm * m * H0 / 4))), h = H0 / N, f = Math.max(.12, Math.min(1, k.p3(x, y, z).ppm * m * 1.6)); // f: weit weg klein zeichnen, sonst flimmert die Schrift
    for (const i in q) if (Array.isArray(q[i])) q[i] = k.kf(q[i]); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W0, H0); b.scale(f, f); b.translate(W0 / 2, H0 / 2); P.draw(b, 'e7b_06_zettel', q, k.t);
    const p = (X, Y) => { const a = (X - W0 / 2) * m, d = (Y - H0 / 2) * m; return k.p3(x - (a * Math.cos(w) - d * Math.sin(w)), y + (a * Math.sin(w) + d * Math.cos(w)), z); }; // lesbar von +y aus
    k.draw(c => { e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, 1920, 1080); for (let i = 0; i < N; i++) { const a = p(0, i * h), r = p(W0, i * h), u = p(0, (i + 1) * h); e.setTransform((r.x - a.x) / W0, (r.y - a.y) / W0, (u.x - a.x) / h, (u.y - a.y) / h, a.x, a.y); e.drawImage(blatt, 0, i * h * f, W0 * f, (h + 1.5) * f, 0, 0, W0, h + 1.5); }
      c.save(); c.shadowColor = 'rgba(60,25,60,.4)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.drawImage(ebene, 0, 0); c.restore(); }, true);
    return p; };
  const gummi = (k, x, y, o = {}) => k.prop('e7_radiergummi', { welt: [x, y, .712], s: .62, schatten: .6, ...o });
  const hand = (k, x, y, o) => k.draw((c, t) => { const w = v => Array.isArray(v) ? k.kf(v) : v; c.save(); c.translate(w(x), w(y)); c.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); P.draw(c, 'e7_hand', { ...o, flip: undefined, s: undefined }, t); c.restore(); }, true);

  // Arm, der ueber die Tischplatte greift (die Pultplatte verdeckt sonst die Haende der Figur): r = Rueckgabe von jule(), d = -1 linke, 1 rechte Bildseite, h = Weltpunkt der Hand; den echten Arm mit WEG verstecken
  const WEG = [.02, .74, 'fist', 0, 'back', 1];
  const arm = (k, r, d, h, o = {}) => k.draw((c, t) => { const q = k.p3(...h), u = r.s, F = H.F, S = [r.neck[0] + d * r.r * .52, r.neck[1] + r.r * .34], Q = [q.x, q.y], dx = Q[0] - S[0], dy = Q[1] - S[1], L = Math.hypot(dx, dy) || 1, b = o.bug === undefined ? .16 : o.bug, E = [S[0] + dx * .52 + d * Math.abs(dy) / L * r.r * b, S[1] + dy * .52 + Math.abs(dx) / L * r.r * b * .6], w = Math.atan2(Q[1] - E[1], Q[0] - E[0]), lw = Math.min(6 * u, 4.5) * 2, B = 50 * u, M = [Q[0] - Math.cos(w) * 26 * u, Q[1] - Math.sin(w) * 26 * u];
    const bogen = (br, f) => { c.beginPath(); c.moveTo(...S); c.quadraticCurveTo(E[0], E[1], M[0], M[1]); c.lineWidth = br; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col(f); c.stroke(); };
    c.save();
    c.save(); c.translate(...Q); c.rotate(w); c.scale(u, u); const l2 = lw / u, ka = (x0, y0, x1, y1, br) => { line(c, [[x0, y0], [x1, y1]], br + l2); }, ki = (x0, y0, x1, y1, br) => line(c, [[x0, y0], [x1, y1]], br, F.HAUTJULE), fi = [[-15, 34], [0, 40], [15, 34]];
    ka(-14, 0, 6, 0, 40); for (const [y, x] of fi) { ka(6, y, x, y * 1.15, 14); ki(6, y, x, y * 1.15, 14); } ki(-14, 0, 6, 0, 40); if (d < 0) line(c, [[16, 0], [27, 0]], 15, F.PFLASTER); c.restore();
    bogen(B + lw, INK); bogen(B, F.TUERKIS);
    const n = [-(M[1] - S[1]) / L, (M[0] - S[0]) / L], q0 = n[1] < 0 ? -1 : 1, streif = (v, br, f) => { const g = (p, u) => [p[0] + n[0] * q0 * v * B + (Q[0] - S[0]) / L * u, p[1] + n[1] * q0 * v * B + (Q[1] - S[1]) / L * u], a = g(S, 0), e = g(E, 0), m = g(M, -B * .1); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...e, ...m); c.lineWidth = br * B; c.strokeStyle = f; c.stroke(); };
    streif(.27, .4, '#62a9b8'); streif(-.2, .16, '#8fdcd2'); c.restore(); }, true); // Schatten und Licht wie bei den Figurenaermeln

  // ---------- Klasse: feste Plaetze, alle gucken auf DU (ab gu) und wieder weg (ab wg) ----------
  const KL = [ // Name, x, y, Sitzhoehe, Blick, wohin sonst
    ['mit1', -2.9, .95, 0, -30, [-1.8, 1.1]], ['mit4', -3.3, 2.1, 0, -50, [-2.2, 1.2]], ['mit8', -2.45, .05, 0, -10, [-1.5, .2]], ['mit7', -1.05, 3.02, .39, -90, [-1.6, .5]],
    ['mit3', -.1, 2.85, 0, -90, [.6, .5]], ['mit6', 1.95, 2.8, 0, -100, [1.7, .8]],
    ['mit2', -1.55, 1.98, .46, -90, [-1.6, 1.3]], ['mit5', 1.55, 1.98, .46, -90, [1.5, 1.3]]];
  const wk = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
  const klasse = (k, o = {}) => { const { gu = [], ziel = FENSTER, emo = 'neutral', nur, je } = o;
    KL.forEach(([n, x, y, z, b, sonst], i) => { if (nur && !nur.includes(n)) return; const q = gu[i % Math.max(1, gu.length)], rel = p => { let d = wk([x, y], p) - b; d = (d + 540) % 360 - 180; return Math.max(-80, Math.min(80, d)); };
      const kopf = q ? [[0, q[0] <= 0 ? rel(DU) : rel(sonst)], ...(q[0] > 0 ? [[q[0], rel(sonst)], [q[0] + .22, rel(DU)]] : []), [q[1], rel(DU)], [q[1] + .28, rel(o.weg ? ziel : sonst)]] : rel(sonst);
      A(k, n, [x, y, 0], b, { kopf, look: [0, .15], emo, ...(z ? { seat: H.sitzhoehe(n, z), legs: 'sit', arms: { L: [-.1, .72, 'relax', 0, 'front', undefined, .45], R: [-.1, .72, 'relax', 0, 'front', undefined, .45] } } : { arms: i % 2 ? 'behind' : 'down' }), ...(je ? je(n) || {} : {}) }); }); };

  // ---------- DU und Jule am Pult ----------
  const PDU = { ...H.PL.KL.DU, welt: [-.5, .62, 0] }, PJU = { ...H.PL.KL.JULE, welt: [.5, .62, 0] }, WEIT = { L: [.2, .72, 'relax', 0, 'mid', undefined, .3], R: [.2, .72, 'relax', 0, 'mid', undefined, .3] }, NOTIZ = { x: -.225, y: -.03, rot: -3, br: .345 };
  const RUHT = { L: [-.05, .52, 'relax', 0, 'front', undefined, .62], R: [-.05, .52, 'relax', 0, 'front', undefined, .62] };
  const du = (k, o = {}) => H.sitz(k, 'du14f', PDU, { arms: WEIT, look: [.1, .7], ...o });
  const jule = (k, o = {}) => H.sitz(k, 'jule14z', PJU, { arms: RUHT, emo: 'tired', look: [0, .9], pitch: .3, ...o, extra: { schwaerze: 1, stift: 'L', ...(o.extra || {}) } });
  const ETIKETT = (c, q) => { q.shape(c, q.rr(-17, -72, 34, 30, 3), '#ffffff', { lw: 5, sh: false }); q.line(c, [[-9, -62], [9, -62]], 4, '#e2453a'); q.line(c, [[-9, -53], [5, -53]], 4, '#8a90a6'); };  // Kapuze ist oben, nur das Etikett bleibt
  const NAH = { blick: -62, kopf: 34 };   // Jule von rechts: Ohr mit Druckerschwaerze und Bleistift zur Kamera

  const uhrKL = k => H.uhr(k, [-2.1, 3.38, 2.32], 10, 5, .25, { art: 'wand', tiefe: -.3 });   // deckt die gemalte Wanduhr ab

  // 0  Jule nah, rechnet im Halbschlaf
  Z(1, 'KL.e2k6', k => { klasse(k, { nur: ['mit1', 'mit4', 'mit7', 'mit2'] }); du(k, { blick: -92, kopf: 40, look: [0, .9], pitch: .25 });
    jule(k, { ...NAH, noblink: true, emo: [[0, 'tired'], [1.5, 'sleep'], [2.35, 'tired']], pitch: [[0, .3], [1.3, .3], [2.2, .5], [2.45, .28]], tilt: [[0, 0], [1.3, 0], [2.2, 5], [2.45, 0]] });
  }, { mood: 'gemuetlich', weg: .5, cam: [960, 540, 1], scharf: [2.2, 5] });
  // 1  naeher: der Bleistift hinterm Ohr, die Hand sucht ihn im Stiftebecher
  Z([1, 'Hinter', 2], 'KL.e2k6', k => { klasse(k, { nur: ['mit1', 'mit4', 'mit7', 'mit2'] });
    du(k, { blick: -92, kopf: 5, look: [0, .9], pitch: .25 });
    const z = k.kf([[0, 0], [.2, 0], [.6, 1], [1.45, 1], [1.8, 0]]), w = Math.max(0, Math.min(1, (k.t - .5) * 5, (1.5 - k.t) * 5)); // Hand geht in den Stiftebecher und wuehlt
    jule(k, { ...NAH, noblink: true, arms: { L: [.14, .9, 'relax', 0, 'mid', undefined, .1], R: [-.1 - .36 * z + Math.sin(k.t * 13) * .035 * w, .5 - .21 * z + Math.abs(Math.sin(k.t * 10)) * .05 * w, 'relax', 0, 'front', undefined, .5] }, look: [[0, 0, .9], [.2, 0, .9], [.4, -.5, .9], [1.5, -.5, .9], [1.7, .2, .8]] });
  }, { weg: .5, cam: [1152, 597, 1.25], scharf: [2.2, 6] });
  // 2  ihr Zettel wandert zu DU
  Z(2, 'KL.e2k1', k => { klasse(k, { gu: [[.5, 1.1], [.3, .8], [0, .6]] }); const u = k.kf([[.2, 0], [1.4, 1]]);
    const x = .3 - .54 * u; liegt(k, { ...NOTIZ, x, rot: 5 - 8 * u, ecke: 1 });
    du(k, { look: [.3, .8], kopf: 10 }); const r = jule(k, { noblink: true, look: [-.5, .8], lean: -6 * u, arms: { L: WEG, R: RUHT.R } }); const z = k.kf([[1.4, 0], [1.66, 1]]); arm(k, r, -1, [x + .15 + z * .1, .02 + z * .08, .725]); k.sfx('paper', .2, .35);
  }, { weg: [0, .32, 'lin'], scharf: [3.4, 4] });
  // 3  Zettel von oben, Radiergummi liegt schon da
  Z([2, 'Vorne'], 'KL.e2k4', k => { liegt(k, { ...NOTIZ, ecke: 1 }); gummi(k, -.1, .17, { rot: -12 });
  }, { weg: .5, cam: [[0, 940, 590, 1.12], [2.7, 900, 610, 1.2, 'lin']] });
  // 4  Ecke unten rechts
  H.bild([2, 'Eselsohr'], k => { H.voll(k, 'e7b_06_zettel', { ecke: 1, x: 420, y: 250, s: [[0, 2.05], [1, 2.2, 'lin']], rot: -3 }); }, { grund: 'holz' });
  // 5  Brandt beugt sich ueber den Tisch und liest
  Z(3, 'KL.e2k3', k => { uhrKL(k); klasse(k, { nur: ['mit2'] }); A(k, 'brandt', [-1.5, .2, 0], -5, { lean: [[0, 0], [.2, 0], [.8, 1]], crouch: [[0, .1], [.2, .1], [.8, .5]], pitch: [[0, .2], [.2, .2], [.8, .5]], look: [.4, 1], arms: 'behind' });
    liegt(k, { ...NOTIZ, ecke: 1 }); gummi(k, -.1, .17, { rot: -12 });
    du(k, { kopf: 0, look: [0, .9] }); jule(k, { noblink: true, look: [-.2, .9] });
  }, { weg: .5, cam: [960, 540, 1], scharf: [3.4, 4] });
  // 6  seine Hand: zweiter Radiergummi, dann Ecke gerade
  Z([3, 'legt'], 'KL.e2k4', k => { liegt(k, { ...NOTIZ, ecke: [[0, 1], [1.05, 1], [1.4, 0]], spur: 1 }); gummi(k, -.1, .17, { rot: -12 });
    const p = k.p3(-.24, .19, .712), e = k.p3(-.38, .055, .712), v = [p.x + 800, p.y - 60]; gummi(k, -.24, .19, { rot: 9, dx: [[0, v[0] - p.x], [.4, 0]], dy: [[0, v[1] - p.y], [.4, 0]], schatten: 0, tiefe: -.4 });
    hand(k, [[0, v[0]], [.4, p.x], [.5, p.x], [.95, e.x + 20], [1.1, e.x + 20], [1.4, e.x + 60]], [[0, v[1]], [.4, p.y], [.5, p.y], [.95, e.y], [1.1, e.y], [1.4, e.y + 40]], { wer: 'brandt', art: 'zeig', rot: -25, s: 1.06 }); k.sfx('plopp', .42, .3);
  }, { weg: .5, cam: [900, 610, 1.2] });
  // 7  Brandt geht ab, beide warten
  Z(4, 'KL.e2k1', k => { klasse(k, { gu: [[.7, 1.2]], nur: undefined }); liegt(k, { ...NOTIZ, ecke: 0, spur: 1 }); gummi(k, -.1, .17, { rot: -12 }); gummi(k, -.24, .19, { rot: 9 });
    du(k, { look: [-.3, .5], noblink: true }); jule(k, { noblink: true, look: [-.5, .4], pitch: .1 }); H.gang(k, 'brandt', [-1.12, .95], [-2.95, 1.1], .15, 1.9);
  }, { mood: 'ruhig', weg: [.22, .5, 'lin'], scharf: [3.4, 4] });
  // 8  Erinnerung: zweite Klasse, dieselbe Ecke
  H.bild([4, 'zweiten'], k => { H.voll(k, 'e7_kinderheft', { ecke: [[0, 0], [k.w('erfunden'), 0], [k.w('erfunden') + .3, 1]], s: [[0, 1.02], [2.4, 1.09, 'lin']], y: [[0, 535], [2.4, 495, 'lin']] }); k.sfx('chirp', .3, .15); });
  // 9  Jules Finger knickt die Ecke wieder um
  Z([4, 'Dreh'], 'KL.e2k4', k => { liegt(k, { ...NOTIZ, ecke: [[0, 0], [.55, 0], [.9, 1]], spur: 1 }); gummi(k, -.1, .17, { rot: -12 }); gummi(k, -.24, .19, { rot: 9 });
    const e = k.p3(-.38, .055, .712); hand(k, [[0, e.x - 420], [.12, e.x - 420], [.5, e.x], [.6, e.x], [.9, e.x - 60], [1.25, e.x - 60], [1.75, e.x - 560]], [[0, e.y + 680], [.12, e.y + 680], [.5, e.y], [.6, e.y], [.9, e.y - 60], [1.25, e.y - 60], [1.75, e.y + 760]], { wer: 'jule', art: 'zeig', flip: 1, pflaster: 1, s: .85 }); k.sfx('swish', .55, .25);
  }, { weg: .5, cam: [[0, 900, 610, 1.2], [2.4, 935, 585, 1.32, 'lin']] });
  // 10 DU nimmt den Zettel und dreht ihn um; mit5 guckt hinten kurz hin
  Z(5, 'KL.e2k2', k => { klasse(k, { gu: [[.2, .75]] }); const b = k.kf([[0, -.18], [.45, -.18], [.95, .96]]);
    du(k, { look: [.7, 1], kopf: 8, pitch: .4, noblink: true, arms: { L: WEIT.L, R: [.3, .28, 'grip', 0, 'front', undefined, .8] }, hold: { R: H.halt('du14f', 'e7b_06_zettel', { s: .15, under: true, x: 26, y: -44, breit: b, ecke: 1 }) } }); k.sfx('swish', .5, .25);
  }, { weg: .5, cam: [960, 540, 1], scharf: [1.9, 5] });
  // 11 die Rueckseite: Strichmaennchen mit Kapuze vorn
  H.bild([5, 'Pulli'], k => { const b = k.kf([[0, .5], [.34, -1]]); H.voll(k, 'e7b_06_zettel', { ecke: 1, breit: b, s: [[0, 1.36], [1.8, 1.43, 'lin']], rot: 2, x: 920, y: 520 }); hand(k, 920 + Math.abs(b) * 640, 640, { wer: 'du', art: 'halt', s: 1.1 }); k.sfx('swish', 0, .2); k.sfx('plopp', .34, .25); }, { grund: 'holz' });
  // 12 DU guckt an sich herunter
  Z(6, 'KL.e2k2', k => { klasse(k, { gu: [[-1, .35]] }); du(k, { noblink: true, emo: [[0, 'neutral'], [.42, 'tired']], look: [[0, .1, .4], [.2, .1, .4], [.5, 0, 1]], pitch: [[0, .1], [.2, .1], [.6, .5]] }); }, { weg: .5, cam: [960, 565, 1.05], scharf: [1.9, 5] });
  // 13 Totale: alle grinsen hoeflich und gucken gleichzeitig aus dem Fenster
  Z([6, 'Vierhundert'], 'KL.e2k5', k => { uhrKL(k); klasse(k, { gu: [[-1, .95]], weg: 1, emo: [[0, 'smile'], [1.1, 'neutral']], je: () => ({ noblink: true }) }); liegt(k, { ...NOTIZ, ecke: 1 }); gummi(k, -.1, .17, { rot: -12 }); gummi(k, -.24, .19, { rot: 9 });
    du(k, { noblink: true, look: [0, .8], pitch: .3 }); jule(k, {}); }, { weg: .5, cam: [960, 560, 1.06] });
  // 14 Jule rechnet weiter
  Z([6, 'Gesagt'], 'KL.e2k6', k => { klasse(k, { nur: ['mit1', 'mit4', 'mit7', 'mit2'] }); du(k, { blick: -92, kopf: 40, look: [0, .9], pitch: .25 }); jule(k, { ...NAH, noblink: true, arms: { L: RUHT.L, R: [-.2 + Math.sin(k.t * 9) * .02, .42 + Math.cos(k.t * 9) * .012, 'grip', 0, 'front', undefined, .5] }, hold: { R: H.halt('jule14z', 'e7_bleistift', { s: 1, rot: -112 }) }, extra: { stift: 0 } }); }, { weg: .5, cam: [960, 510, 1.08], scharf: [2.2, 5] });
  // 15 DU zieht die Kapuze uebers Gesicht
  Z([6, 'eine'], 'KL.e2k1', k => { klasse(k, {}); liegt(k, { ...NOTIZ, ecke: 1 }); gummi(k, -.1, .17, { rot: -12 }); gummi(k, -.24, .19, { rot: 9 }); const u = k.kf([[.22, 0], [.6, 1]]);
    jule(k, { noblink: true, extra: { stift: 0 } }); du(k, { noblink: true, look: [0, .8], extra: { kapuze: u }, sp: u > .25 ? { badge: ETIKETT } : {}, arms: [[0, { L: [-.12, .2, 'grip', 0, 'front', undefined, .4], R: [-.12, .2, 'grip', 0, 'front', undefined, .4] }], [.2, { L: [.36, -.92, 'grip', 0, 'front', undefined, .3], R: [.36, -.92, 'grip', 0, 'front', undefined, .3] }]] });
  }, { weg: .85, cam: [960, 472, 1.15], scharf: [3.4, 4] });
};
