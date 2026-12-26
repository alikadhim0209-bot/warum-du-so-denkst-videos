// Kapitel 20 "sack" (Sa 14:57 bis 14:58, Festwiese): Jules Kartoffelsack, "Keine Beine.", und die Entscheidung ohne ein Wort: der Sack liegt im Gras. DU hat keinen Schatten. Teil C.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 20), { Z, F } = H, C = require('./_teil_c')(H), { P, shape, line, rr, ell, poly, smooth, shade, kf, clamp } = T, SK = '#c79a62';
  const RUHE = [.18, .93, 'relax'], KART = H.POSE.kartoffel;
  // Aufstellung wie in 16 und 18: DU steht zur Sonne hin (im Bild rechts; 20 cm neben dem Platz aus 16, damit Wiebke an der Stange frei bleibt), Jule dahinter. So faellt ihr Schatten von DU weg, bei DU ist nur Gras. In wiesenah (eine Person) steht DU am alten Platz, sonst waere Wiebke verdeckt
  const DU = [-6.8, 2.2], DUNAH = [-6.95, 3.75], DUGEGEN = [-7.4, 2.25], JULE = [-6.95, 3.95];
  const uhr = (k, v = 3, o) => H.uhr(k, v, o);

  // ---------- eigene Requisiten ----------
  // leerer Sack, haengt an zwei Handpunkten (Bildpunkte): nach der Figur aufrufen
  const sackhaengt = (k, r, o = {}) => k.draw((c, t) => { const g = r.ppm / 400, { l = 300, weht = 0 } = o, a = r.handL, b = r.handR, [A, B] = a[0] < b[0] ? [a, b] : [b, a], w = Math.sin(t * 9) * 16 * weht - 60 * weht; c.save(); c.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); c.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); c.scale(g, g); const h = Math.hypot(B[0] - A[0], B[1] - A[1]) / g / 2 + 14;
    shape(c, smooth([[-h, -8], [0, 14], [h, -8], [h + 20 + w * .5, l * .5], [h + 6 + w, l], [w, l + 14], [-h - 6 + w, l], [-h - 20 + w * .5, l * .5]]), SK, { lw: 10, shW: 34 }); for (let i = 0; i < 4; i++) { const x = -h * .7 + i * h * .47; line(c, [[x, 34], [x + w * .5, l * .55], [x + w * .9, l - 18]], 5, shade(SK, -.16)); }
    shape(c, smooth([[-30 + w * .5, l * .5], [6 + w * .5, l * .46], [34 + w * .5, l * .58], [14 + w * .6, l * .7], [-26 + w * .6, l * .68]]), '#a9773a', { lw: 6, sh: false }); line(c, [[-h + 6, 2], [0, 22], [h - 6, 2]], 9, shade(SK, .2)); c.restore(); });
  // Sack, in sich zusammengefallen: flacher Haufen mit offenem Rand und Flicken (WELT, Ursprung am Boden)
  P.reg('c20_sackhaufen', c => { // zusammengesackt: breite weiche Falten, unten zwei Bodenzipfel, oben links die schlaffe, gewellte Muendung
    shape(c, smooth([[-150, 8], [-214, 14], [-238, -4], [-196, -30], [-206, -78], [-160, -96], [-150, -150], [-96, -176], [-30, -160], [36, -172], [92, -140], [118, -92], [178, -78], [190, -36], [240, -12], [222, 12], [150, 8], [60, 16], [-50, 14]]), SK, { lw: 10, shW: 34 });
    for (const q of [[[-196, -30], [-120, -44], [-40, -26]], [[190, -36], [120, -50], [50, -34]], [[-160, -96], [-90, -78], [-10, -92]], [[118, -92], [60, -76], [6, -88]], [[-20, -8], [30, -16], [90, -6]]]) line(c, q, 7, shade(SK, -.24));
    shape(c, smooth([[-158, -140], [-130, -178], [-84, -196], [-40, -180], [0, -192], [48, -184], [98, -150], [84, -124], [40, -138], [0, -126], [-46, -136], [-96, -122], [-136, -118]]), shade(SK, .22), { lw: 9, shW: 8 });
    shape(c, smooth([[-126, -146], [-84, -172], [-40, -160], [2, -170], [50, -162], [70, -148], [36, -150], [0, -142], [-48, -150], [-92, -138]]), shade(SK, -.5), { lw: 6, sh: false });
    c.save(); c.translate(24, -52); c.rotate(-.12); shape(c, rr(-34, -26, 68, 48, 9), '#a9773a', { lw: 7, sh: false }); for (const x of [-24, 0, 24]) { line(c, [[x, -32], [x, -20]], 4, shade(SK, .3)); line(c, [[x, 16], [x, 28]], 4, shade(SK, .3)); } c.restore(); });
  // Waffelstand, wie 19 ihn verlassen hat: Schuessel mit umgekipptem Loeffel, schwarze Waffel (raucht nicht mehr), Schuerze und Teig im Gras
  P.reg('c20_schuessel', (c, o, t) => { P.draw(c, 'e9_teigschuessel', { loeffel: 0 }, t); c.save(); c.translate(4, -90); c.rotate(70 * Math.PI / 180); line(c, [[0, 4], [0, -150]], 25, '#2b1569'); line(c, [[0, 4], [0, -150]], 15, '#c98f52'); c.restore(); shape(c, smooth([[-30, -90], [4, -100], [38, -90], [22, -76], [-18, -76]]), '#f4dfae', { lw: 5, sh: false }); });
  P.reg('c20_teller', (c, o, t) => { shape(c, smooth([[-84, -6], [0, -15], [84, -6], [52, 6], [-52, 6]]), '#ffffff', { lw: 7, shW: 6 }); c.translate(0, -48); P.draw(c, 'e9_waffel', { rauch: 0 }, t); });
  P.reg('c20_teigfleck', c => { shape(c, smooth([[-104, -4], [-70, -20], [-20, -14], [26, -26], [84, -14], [108, -2], [40, 8], [-50, 8]]), '#f4dfae', { lw: 7, shW: 6 }); });
  const stand = k => { C.stangenwiebke(k); k.prop('c20_teigfleck', { welt: [-4.95, 5.85, .4], breit: .1 }); k.prop('e9_schuerze', { welt: [-5.8, 6.0, .4], breit: .3 }); k.prop('c20_schuessel', { welt: [-5.4, 5.98, 1.186], schatten: 0 }); k.prop('c20_teller', { welt: [-5.98, 5.86, 1.186], s: 1.12, schatten: 0 }); };
  // offener Sack, den Jule aufhaelt: weicher Stoff, Rand haengt zwischen den Haenden durch
  P.reg('c20_sackauf', (c, o, t) => { const w = Math.sin(t * 5) * 5;
    shape(c, smooth([[-104, -258], [-122 + w, -170], [-100, -96], [-128, -22], [-96, 4], [-20, -4], [60, 8], [124, -14], [106 - w, -92], [120, -168], [100, -262], [0, -246]]), SK, { lw: 10, shW: 38 });
    for (const q of [[[-72, -226], [-54 + w, -130], [-76, -30]], [[-14, -214], [-22, -120], [4, -24]], [[56, -222], [40 - w, -128], [66, -34]], [[-100, -96], [-56, -84]], [[104, -92], [70, -78]]]) line(c, q, 6, shade(SK, -.2));
    shape(c, smooth([[-108, -266], [-50, -292], [10, -284], [60, -294], [106, -268], [58, -238], [0, -228], [-58, -238]]), shade(SK, .2), { lw: 9, sh: false }); shape(c, smooth([[-78, -266], [-30, -278], [40, -278], [78, -266], [36, -250], [-36, -250]]), shade(SK, -.5), { lw: 6, sh: false });
    shape(c, smooth([[-34, -128], [8, -138], [36, -118], [24, -84], [-24, -86]]), '#a9773a', { lw: 6, sh: false }); });
  // Schluesselloch ganz nah (BILD): Tuerholz, Beschlag, dahinter ein Auge der Ente. auf 0..1 = Auge da, zu = Lid
  P.reg('c20_loch', (c, o) => {
    const holz = '#f0d58a'; c.fillStyle = T.col(holz); c.fillRect(-1100, -700, 2200, 1400); for (let i = 0; i < 9; i++) line(c, [[-1000 + i * 250, -700], [-985 + i * 250, -80], [-1006 + i * 250, 700]], 5, shade(holz, -.09));
    shape(c, poly([[-820, -700], [-700, -700], [-700, 700], [-820, 700]]), shade(holz, -.08), { lw: 12, sh: false }); shape(c, smooth([[-560, -330], [-500, -380], [-470, -250], [-520, -180], [-580, -230]]), '#fbf3d8', { lw: 5, sh: false, ink: shade(holz, -.25) });
    shape(c, rr(-230, -640, 460, 1220, 70), '#4a4d66', { lw: 16, shW: 60 }); for (const y of [-560, 500]) { shape(c, ell(0, y, 34), '#8a8fa8', { lw: 9, sh: false }); line(c, [[-18, y - 12], [18, y + 12]], 9, '#3b3f55'); }
    shape(c, rr(-90, -470, 700, 110, 54), '#6a6f8c', { lw: 15, shW: 26 }); shape(c, ell(0, -415, 92), '#6a6f8c', { lw: 14, shW: 26 });
    const loch = q => { q.moveTo(-62, 330); q.lineTo(-40, 90); q.bezierCurveTo(-190, 40, -160, -190, 0, -190); q.bezierCurveTo(160, -190, 190, 40, 40, 90); q.lineTo(62, 330); q.closePath(); };
    shape(c, loch, '#17142c', { lw: 26, sh: false }); c.save(); c.beginPath(); loch(c); c.clip(); const u = clamp(o.auf || 0), y = (1 - u) * 420;
    c.translate((1 - u) * 60, y); c.fillStyle = T.col('#fffaf0'); c.beginPath(); c.ellipse(-14, -10, 270, 330, 0, 0, 7); c.fill(); shape(c, smooth([[60, 120], [150, 90], [260, 150], [240, 230], [70, 220]]), '#ffb02e', { lw: 14, sh: false });
    const z = o.zu || 0; if (z < .6) { shape(c, ell(0, -50, 66, 74 * (1 - z)), '#2a1468', { lw: 8, sh: false }); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(20, -78, 19, 21 * (1 - z), 0, 0, 7); c.fill(); } else line(c, [[-64, -44], [0, -26], [64, -44]], 17); line(c, [[-78, -150], [70, -132]], 17); c.restore();
  });

  // ---------- Figuren ----------
  const du = (k, o = {}) => { const f = k.shot.opt.fahrt; return H.du(k, /nah$/.test(f) ? DUNAH : /gegen/.test(f) ? DUGEGEN : DU, /nah$/.test(f) ? 170 : /gegen/.test(f) ? 46 : 128, { talk: false, ...o }); };
  const jule = (k, o = {}) => { const { welt = JULE, blick = /gegen/.test(k.shot.opt.fahrt) ? -64 : -112, ...q } = o; return H.jule(k, welt, blick, { talk: false, noblink: true, ...q }); };
  const HOCH = { L: F(.18, -.18, .62), R: F(.18, -.18, .62) }, REICHT = { L: F(-.02, .5, .72), R: F(-.02, .5, .72) };

  // 1 Jule rennt mit dem Sack heran
  Z(1, 'FW.wiese', k => {
    const t1 = k.d * .78; k.sfx('tick', .3, .12); k.sfx('tick', 1.3, .12); stand(k); du(k, { emo: 'neutral', look: [-.3, .3], pitch: .1, arms: 'down' });
    const j = H.gang(k, 'jule', [-2.7, 5.5], JULE, 0, t1, { lauf: 'run', talk: false, noblink: true, emo: 'determined', arms: { L: F(.1, .3, .7), R: F(.3, .36, .5) } }); sackhaengt(k, j, { l: 160, weht: k.kf([[0, 1], [t1, 1], [t1 + .3, 0]]) }); uhr(k, 3, { ein: 1 });
  }, { mood: 'neugierig', weg: [0, .5, 'lin'] });
  // 2 ueber dem Schuldach ein erstes Woelkchen
  Z([1, 'Sack'], 'FW.dach', k => { k.sfx('wind', .1, .08); H.voll(k, 'e9_woelkchen', { x: [[0, 1010], [k.d, 1034, 'lin']], y: 215, s: .85 }); uhr(k); }, { weg: .5 });
  // 3 Jule haelt den Sack hoch wie ein Urteil
  Z(2, 'FW.wiesenah', k => { uhr(k, 3); stand(k);
    const j = jule(k, { welt: DUNAH, blick: 236, talk: true, emo: 'determined', look: [0, .1], arms: HOCH, lean: k.kf([[0, 3], [.35, 0], [.7, 3], [1.05, 0], [1.4, 2]]) }); sackhaengt(k, j, { l: 330 });
  }, { weg: [0, .5, 'lin'] });
  // 4 sie klopft darauf
  Z([2, 'Im'], 'FW.gegenwiese', k => { uhr(k, 3); C.zaunballons(k, { bis: 2 });
    const a = .35, kl = v => ({ R: F(.22, .3, .66), L: F(-.12, .42, v, 'open') }); k.sfx('flap', a + .18, .25); k.sfx('flap', a + .7, .2);
    du(k, { emo: 'neutral', look: [.3, .4], arms: 'down' });
    const j = jule(k, { talk: true, emo: 'confused', look: [-.3, .1], arms: [[0, kl(.5)], [a + .18, kl(.8)], [a + .44, kl(.5)], [a + .7, kl(.8)], [a + 1, kl(.55)]] }); sackeinhand(k, j);
  }, { weg: [0, .45, 'lin'] });
  function sackeinhand(k, r) { k.draw(c => { const g = r.ppm / 400, h = r.handR; c.save(); c.translate(h[0], h[1]); c.scale(g, g); shape(c, smooth([[-34, -14], [10, -20], [44, -8], [74, 120], [66, 268], [0, 282], [-70, 264], [-68, 120]]), SK, { lw: 10, shW: 30 }); for (const x of [-34, 2, 38]) line(c, [[x * .5, 8], [x, 130], [x * 1.05, 250]], 5, shade(SK, -.16)); shape(c, smooth([[-26, 130], [10, 120], [34, 150], [14, 188], [-24, 180]]), '#a9773a', { lw: 6, sh: false }); c.restore(); }); }
  // 5 DU guckt sie wirklich an und fragt ernst
  Z(3, 'FW.wiesenah', k => { uhr(k, 3); stand(k); du(k, { talk: true, blick: 176, emo: 'neutral', look: [-.35, .05], pitch: 0, arms: 'down' }); }, { weg: [.4, .8, 'lin'] });
  // 6 Jule, sofort und ehrlich
  Z(4, 'FW.gegenwiese', k => { uhr(k, 3); C.zaunballons(k, { bis: 2 }); du(k, { emo: 'neutral', look: [.3, .2], pitch: 0 }); const j = jule(k, { talk: true, emo: 'deadpan', look: [-.25, .05], arms: { R: F(.22, .3, .66), L: RUHE }, noblink: true }); sackeinhand(k, j); }, { weg: .5, cam: [975, 540, 1.1] });
  // 7 und haelt den Sack auf
  Z(5, 'FW.gegenwiese', k => { uhr(k, 3); C.zaunballons(k, { bis: 2 });
    du(k, { emo: 'neutral', look: [.4, .6] }); jule(k, { talk: true, emo: 'smile', look: [-.3, .3], lean: -14, arms: { R: F(.1, .62, .72), L: F(-.05, .62, .8) } }); k.prop('c20_sackauf', { welt: [-6.9, 3.42, .4], breit: .22 });
  }, { weg: [.4, .7, 'lin'] });
  // 8 DU steigt hinein und zieht hoch
  Z(6, 'FW.wiesenah', k => { uhr(k, 3); stand(k);
    const a = k.w('hoch') - .15, e = k.w('Bauch'); k.sfx('zip', a, .22); const g = (u, v) => ({ L: F(.16, u, v), R: F(.16, u, v) });
    du(k, { blick: 180, emo: 'determined', look: [0, .7], pitch: .3, lean: [[0, -12], [a, -12], [e, 0, 'io']], arms: [[0, g(.66, .42)], [a, g(.62, .42)], [Math.max(a + .42, e), H.SACK]], extra: { sack: k.kf([[0, .5], [a, .54], [e, 1, 'io']]) } });
  }, { weg: [.2, .6, 'lin'] });
  // 9 ein Huepfer: Einrasten. Der dritte Strich geht aus
  Z([6, 'hüpfst'], 'FW.wiese', k => {
    const h = (t, z) => [[0, ...JULE, .4], [t, ...JULE, .4], [t + .17, ...JULE, .4 + z, 'out'], [t + .36, ...JULE, .4, 'in']], t0 = .2; k.sfx('hop', .16, .3); stand(k);
    const d = du(k, { ...KART, emo: 'neutral', look: [-.1, .3], pitch: .1, dy: [[0, 0], [.15, 0], [.33, -74, 'out'], [.52, 0, 'in']], noblink: true }); H.einrasten(k, d, t0 + .06);
    jule(k, { welt: h(.24, .17), emo: 'happy', look: [.2, .3], arms: 'down', noblink: true }); uhr(k, k.t < .52 ? 3 : 2);
  }, { weg: .5, cam: [990, 590, 1.07] });
  // 10 DU guckt an sich runter
  Z(7, 'FW.wiesenah', k => { uhr(k, 2); stand(k); du(k, { ...KART, blick: 180, talk: true, emo: 'surprised', look: [[0, 0, .7], [.15, 0, .7], [.4, -.1, 1.6]], pitch: [[0, .15], [.15, .15], [.45, .5]], noblink: true }); }, { mood: 'keine', weg: [.5, .75, 'lin'] });
  // 11 Kartoffel. Halten
  Z(8, 'FW.gegenwiese', k => { uhr(k, 2); C.zaunballons(k, { bis: 2 }); du(k, { ...KART, emo: 'deadpan', look: [.3, .3], pitch: .1, noblink: true }); jule(k, { talk: true, emo: 'deadpan', look: [-.25, .15], arms: 'down', noblink: true }); }, { weg: .5, cam: [1000, 540, 1.1] });

  // ---------- Papa ----------
  const PAPA = [-1.0, -9.9];
  const papa = (k, o = {}) => H.papa(k, PAPA, 62, { talk: true, emo: 'proud', look: [.1, .0], ...o });
  // 12 Papa mit Megafon, eine Hand auf Monika
  Z(9, 'FW.monika', k => {
    k.sfx('metal', .1, .12); k.sfx('click', .02, .2); papa(k, { emo: [[0, 'proud'], [k.w('Dann'), 'happy']], arms: { L: [.78, .22, 'relax', 0, 'front', undefined, .45], R: F(-.28, -.2, .9) }, hold: { R: H.halt('papafw', 'c20_megafon', { an: 1, s: .8 }) } }); uhr(k, 2);
  }, { mood: 'gross', weg: [0, .55, 'lin'] });
  // 13 das Haeuschen, still und bunt
  Z([9, 'Es'], 'FW.haus', k => { stand(k); C.turm(k, 14, 58, .94, .35); uhr(k, 2); }, { weg: [.1, .5, 'lin'] });
  // 14 selber nachgeguckt
  Z([9, 'selber'], 'FW.monika', k => {
    const p = v => ({ L: F(.5, .08, .72), R: F(-.2, .36, v, 'open') }); k.sfx('knock', .8, .12); k.sfx('knock', 1.62, .12);
    papa(k, { emo: 'proud', look: [.2, -.1], arms: [[0, p(.8)], [.42, p(.2)], [.84, p(.8)], [1.26, p(.2)]], hold: { L: { ...H.halt('papafw', 'c20_block', { s: 1.4, y: -46 }) } } }); uhr(k, 2);
  }, { weg: .8, cam: [1130, 500, 1.18] });
  P.reg('c20_megafon', (c, o, t) => { c.scale(-1, 1); P.draw(c, 'e9_megafon', o, t); });
  P.reg('c20_block', (c, o, t) => { P.draw(c, 'e9_notizblock', {}, t); line(c, [[-20, 6], [-4, 24], [26, -22]], 13, '#2f9a4a'); });

  // ---------- die Entscheidung ----------
  // 15 beide drehen langsam den Kopf zum Haeuschen
  Z(10, 'FW.gegenwiese', k => { uhr(k, 2); C.zaunballons(k, { bis: 2 });
    const t = .05; du(k, { ...KART, emo: [[0, 'neutral'], [t + 1.1, 'worried']], look: [-.1, .1], pitch: 0, kopf: [[0, 0], [.2, 0], [t + 1, -52, 'io']], noblink: true });
    jule(k, { blick: -78, emo: [[0, 'neutral'], [t + 1.2, 'worried']], look: [0, .05], arms: 'down', kopf: [[0, 0], [.45, 0], [t + 1.2, 44, 'io']], noblink: true });
  }, { mood: 'keine', weg: .5 });
  // 16 die Tueren
  Z([10, 'saß'], 'FW.tuer', k => { C.stangenwiebke(k);}, { weg: [.2, 1, 'lin'], scharf: [5, 5], cam: [[0, 980, 510, 1.05], [.9, 990, 505, 1.2, 'lin']] });
  // 17 im Schluesselloch ein Auge. Halten
  H.bild([10, 'neben'], k => { const b = .75; k.sfx('quack', .45, .1); H.voll(k, 'c20_loch', { auf: [[0, 0], [.12, 0], [.42, 1, 'out']], zu: [[0, 0], [b, 0], [b + .07, 1], [b + .13, 1], [b + .22, 0]], s: [[0, 1], [1.6, 1.03, 'lin']] }); }, { grund: '#f0d58a' });
  // 18 DU ganz ruhig, guckt auf das leere Gras
  Z(11, 'FW.wiesenah', k => { uhr(k, 2); stand(k); du(k, { ...KART, blick: 193, emo: 'neutral', look: [.5, 1], pitch: .6, noblink: true }); }, { weg: [.2, .5, 'lin'] });
  // 19 bis 21 Erinnerung an die Schattenbilder von zwei Uhr: gleiche Wiese am Zaun wie in 15, etwas ausgeblichen und mit weichem hellem Rand
  const rand = k => k.screen(c => { const g = c.createRadialGradient(960, 560, 520, 960, 560, 1180); g.addColorStop(0, 'rgba(255,246,222,0)'); g.addColorStop(1, 'rgba(255,246,222,.85)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const erinnern = (at, was, o = {}, z = {}) => Z(at, 'FW.rasen', k => { C.zukunft(k, C.rasendu(k), was, typeof o === 'function' ? o(k) : o); rand(k); }, { weg: .5, ...z });
  Z([11, 'Rennen'], 'FW.rasen', k => { const b = k.w('Bücken'), d = C.rasendu(k); if (k.t < b) C.zukunft(k, d, 'rennt'); else C.zukunft(k, d, 'bueckt', { t0: b + .02, dauer: .35 }); rand(k); }, { weg: .5, cam: C.RASENCAM });
  erinnern([11, 'Umdrehen'], 'dreht', { t0: .15, dauer: .7 }, { cam: C.RASENNAH });
  erinnern([11, 'nichts'], 'weg', { t0: .15 }, { cam: C.RASENCAM });
  // 23 die Finger schliessen sich um den Sackrand
  Z(12, 'FW.wiesenah', k => { uhr(k, 2); stand(k);
    const t = .35, g = h => ({ L: [...KART.arms.L.slice(0, 2), h, ...KART.arms.L.slice(3)], R: [...KART.arms.R.slice(0, 2), h, ...KART.arms.R.slice(3)] });
    du(k, { ...KART, blick: 186, arms: [[0, g('relax')], [t, g('relax')], [t + .3, g('grip')]], emo: [[0, 'neutral'], [t + .5, 'determined']], look: [.35, .45], pitch: .1, noblink: true });
  }, { weg: [.6, .9, 'lin'] });
  // 24 Der Sack liegt im Gras. Jule steht noch da, DU nicht. Halten: Anschluss fuer 21
  Z(13, 'FW.wiese', k => { stand(k); k.prop('c20_sackhaufen', { welt: [DU[0] + .2, DU[1], .4], schlag: 0, breit: .62, kontakt: .75 }); jule(k, { emo: 'neutral', look: [.35, .5], arms: 'down', noblink: true }); uhr(k, 2); }, { weg: .5 });
};
