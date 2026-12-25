// Kapitel 09 monika (Teil B): Papa, die Loeschkanone und das Gartenklo. Alle warten auf den Strahl, es kommt der Ellenbogen.
// Zusaetzliche Fahrt: GA.e9b_boden (Rueckblick 15 Uhr im Garten, plan.md geht vor REGIE).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 9), { Z, PL, POSE, F, lerp, gl } = H, { P, shape, line, ell, poly, smooth, rr, INK, rnd, clamp, col } = T, G = PL.GA;
  const HAENGT = [.18, .93, 'relax'], KLO = [3.0, 1.6, .05], NAH = [-3.35, .15], ROHR = [-3.3, 1.95];
  // ---------- Requisiten ----------
  P.reg('e9b_tuch', (c, o) => { shape(c, smooth([[-34, -14], [-8, -24], [26, -18], [38, 6], [26, 30], [2, 22], [-24, 32], [-40, 8]]), '#ffe07a', { lw: 7, shW: 10 }); line(c, [[-16, -4], [6, 6], [20, -2]], 4, 'rgba(120,80,20,.4)'); });
  P.reg('e9b_hand', (c, o) => { if (o.tuch) { c.save(); c.translate(0, 16); c.scale(1.9, 1.7); P.draw(c, 'e9b_tuch', {}, 0); c.restore(); } shape(c, smooth([[-30, -2], [-24, -30], [4, -38], [30, -26], [34, 2], [18, 20], [-16, 20]]), '#dba27c', { lw: 8, shW: 12 }); for (const x of [-10, 6, 20]) line(c, [[x, 16], [x + 1, -2]], 5); });
  P.reg('e9b_erde', (c, o) => { const u = o.u || 0; if (u <= 0 || u >= 1) return; for (let i = 0; i < 26; i++) { const a = (rnd(i) - .5) * 2, x = a * 330 * (.55 + u), y = -Math.sin(Math.min(1, u * 1.15) * Math.PI) * (90 + 220 * rnd(i + 9)) + 10, g = 9 + 15 * rnd(i + 4); c.save(); c.globalAlpha *= clamp((1 - u) * 4); c.translate(x, y); c.rotate(i + u * 6); shape(c, ell(0, 0, g, g * (i % 3 ? .8 : .45)), i % 3 ? '#8a5c38' : ['#ff5f7f', '#ffb347', '#c98cf0'][i % 9 / 3 | 0], { lw: 5, sh: false }); c.restore(); } });
  P.reg('e9b_schleife', (c, o) => { const s = 1 + (o.zupf || 0) * .12; c.scale(s, 1); for (const d of [-1, 1]) { shape(c, poly([[0, 0], [d * 26, 42], [d * 10, 46]]), '#c93f66', { lw: 6, sh: false }); shape(c, smooth([[0, 0], [d * 38, -24], [d * 46, 0], [d * 36, 20]]), '#ff7fa5', { lw: 7, shW: 9 }); } shape(c, ell(0, 0, 10), '#e2557a', { lw: 6, sh: false }); });
  // Nasser, tropfender Fleck, wo das Klo stand
  P.reg('e9b_tropf', (c, o, t) => { for (let i = 0; i < 16; i++) { const u = (rnd(i) + t * (.8 + rnd(i + 3))) % 1, x = (rnd(i + 8) - .5) * 420, y = -20 - rnd(i + 5) * 60 - Math.sin(u * Math.PI) * 90; c.save(); c.globalAlpha *= Math.sin(u * Math.PI); c.beginPath(); ell(x, y, 7, 10)(c); c.fillStyle = '#d9f4ff'; c.fill(); c.restore(); } });
  // ---------- Figuren ----------
  // DUs Schatten eine Stunde spaeter (gegen fuenf): kein Helm mehr, isst in Ruhe ein Eis. Flach ins Gras gezeichnet, im Profil. grad = Richtung am Boden, L = Laenge in m
  const LINKS = [.29, 1.25], ENTEL = [1.05, .62], WEIT = [-.45, .75], ENTEW = [-1.3, .5];   // Totalen: DU so weit links, dass der Schatten ganz auf dem Rasen liegt   // GA.du mit Klo: DU links im Bild, der Schatten liegt frei zwischen DU und Klo
  const eisschatten = (k, P, grad, L, weich = .7) => { P = P.welt || P; const a = grad * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], q = [u[1], -u[0]], w = 1.7, e = (x, y) => [P[0] + u[0] * y + q[0] * x, P[1] + u[1] * y + q[1] * x, .012], v = Math.max(0, Math.sin(k.t * 2.6 + 1)) * .05;
    H.inwelt(k, [e(-w / 2, L), e(w / 2, L), e(-w / 2, -.06)], w, L + .06, c => { c.translate(w / 2, L); c.scale(1, L / 1.62); c.fillStyle = c.strokeStyle = 'rgb(18,38,152)'; c.lineCap = c.lineJoin = 'round'; const E = (x, y, g, h = g) => { c.beginPath(); c.ellipse(x, y, g, h, 0, 0, 7); c.fill(); }, Li = (p, d) => { c.lineWidth = d; c.beginPath(); p.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); };
      Li([[-.07, -.46], [-.09, -.05]], .13); Li([[.08, -.46], [.10, -.05]], .13); E(-.04, -.035, .12, .045); E(.16, -.035, .12, .045);
      c.beginPath(); smooth([[-.15, -.44], [-.17, -.66], [-.12, -.88], [.08, -.88], [.15, -.66], [.14, -.44]])(c); c.fill(); Li([[-.02, -.84], [0, -.98]], .12);
      E(0, -1.16, .235, .225); E(.245, -1.12, .05, .038); for (const [x, y, g] of [[-.2, -1.24, .09], [-.14, -1.36, .1], [0, -1.42, .1], [.13, -1.36, .09], [-.23, -1.1, .07]]) E(x, y, g);
      Li([[-.1, -.80], [-.26, -.62], [-.22, -.46]], .085); Li([[.05, -.80], [.26, -.70], [.40, -.84 - v]], .085); c.beginPath(); poly([[.30, -1.06 - v], [.56, -1.06 - v], [.43, -.70 - v]])(c); c.fill(); E(.43, -1.13 - v, .145, .13); E(.43, -1.25 - v, .10, .09); }, { alpha: .68, weich, spiel: .22 }); };
  const du = (k, o = {}) => { const nah = /_du$/.test(k.shot.opt.fahrt), { ort = G.DU, blick = 200, grad = ort === LINKS ? 32 : nah ? -4 : /_strahl$/.test(k.shot.opt.fahrt) ? -22 : 14, lang = ort === LINKS ? 3.0 : nah ? 2.7 : 2.7, ...q } = o; eisschatten(k, ort, grad, lang); return H.du(k, ort, ort === LINKS ? blick + 18 : blick, q); }, ente = (k, { ort = G.ENTE.welt, ...o } = {}) => H.ente(k, ort, 200, o), klo = (k, o = {}) => k.prop('e9_gartenklo', { welt: KLO, breit: .5, ...o });
  const deutet = (s, u, v, h = 'point') => ({ L: HAENGT, R: HAENGT, [s]: [.02, u, h, 0, 'front', undefined, v] });
  // Wasser: Muendung -> Klo (oder weiter), t0 = Start
  const strahl = (k, an, bis = 3.0, z = 1.2) => H.strahl(k, G.MUENDUNG, [bis, 1.42, z], { breite: .24, an });

  // 1 Garten, Sonntag, Helm
  Z(1, 'GA.du', k => {
    klo(k); ente(k, { ort: ENTEL, kopf: [[0, 0], [1.1, 0], [1.4, -45, 'io'], [2.3, -45], [2.6, 0, 'io']] });
    du(k, { ort: LINKS, look: [[0, 0, .5], [1.5, 0, .5], [1.6, .7, .5]], pitch: .2, emo: 'neutral' });
  }, { mood: 'gemuetlich', weg: [0, .55, 'lin'] });
  // 2 Der Helm rutscht, DU schiebt ihn hoch
  Z([1, 'trägst'], 'GA.du', k => {
    const r = k.w('Feuerwehrhelm') - .3, h = r + .55; klo(k); ente(k, { ort: ENTEL });
    const ru = k.kf([[0, 0], [r, 0], [r + .16, 1, 'in'], [h, 1], [h + .4, 0, 'io']]), da = k.kf([[0, 0], [r + .2, 0], [h, 1, 'io'], [h + .5, 1], [h + .85, 0, 'io']]);   // Hand greift die Krempe und geht mit ihr hoch
    du(k, { ort: LINKS, extra: { rutsch: ru, dims: { ...(H.mass('dup').sp.dims || {}), arm: H.mass('dup').B.arm.map(v => v * lerp(1, 1.2, da)) } }, arms: { L: HAENGT, R: [lerp(.18, .78, da), lerp(.93, lerp(-1.0, -.84, ru), da), 'grip', 0, 'front', undefined, lerp(0, .15, da)] }, pitch: .15, look: [0, .4] }); k.sfx('knock', r + .14, .25);
  }, { cam: [815, 480, 1.18], weg: .7 });
  // 3 Rueckblick drei Uhr: DU ohne Helm, der Schatten mit
  // Umriss flach ins Gras gezeichnet (Meter, y nach unten = zu den Fuessen); ein 0..1: Kopf zieht sich zwischen die Schultern
  const helmschatten = (k, ein) => { const P0 = [-.97, .13], a = 24 * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], q = [u[1], -u[0]], w = 1.7, L = 3.05, e = (x, y) => [P0[0] + u[0] * y + q[0] * x, P0[1] + u[1] * y + q[1] * x, .012];
    H.inwelt(k, [e(-w / 2, L), e(w / 2, L), e(-w / 2, 0)], w, L, c => { c.translate(w / 2, L); c.scale(1.05, L / 1.86); c.fillStyle = c.strokeStyle = 'rgb(18,38,152)'; c.lineCap = c.lineJoin = 'round'; const E = (x, y, g, h = g) => { c.beginPath(); c.ellipse(x, y, g, h, 0, 0, 7); c.fill(); }, Li = (p, d) => { c.lineWidth = d; c.beginPath(); p.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); }, sch = lerp(-.86, -.93, ein), ky = lerp(-1.29, -1.04, ein);
      for (const d of [-1, 1]) { Li([[d * .10, -.46], [d * lerp(.10, .15, ein), -.24], [d * .10, -.05]], .125); E(d * .13, -.035, .1, .045); }
      c.beginPath(); smooth([[-.15, -.42], [-.17, -.66], [-.21, sch], [0, sch - lerp(.03, .0, ein)], [.21, sch], [.17, -.66], [.15, -.42], [0, -.38]])(c); c.fill(); Li([[0, -.8], [0, ky]], .11);
      for (const d of [-1, 1]) Li([[d * .2, sch + .05], [d * lerp(.33, .30, ein), lerp(-.66, -.74, ein)], [d * lerp(.33, .19, ein), lerp(-.45, -.60, ein)]], .095);
      E(0, ky, .215, .2); c.beginPath(); c.moveTo(-.25, ky - .08); c.bezierCurveTo(-.27, ky - .46, .27, ky - .46, .25, ky - .08); c.closePath(); c.fill(); E(0, ky - .09, .40, .055); E(0, ky - .37, .045, .04); }, { alpha: .7, weich: .7, spiel: .12 }); };
  const drei = (k, ein, uhr) => { klo(k); if (uhr) H.schatten(k, [-1.0, .1], { an: 0, uhr, uhrab: .2, uhrbei: [1.75, .85, 0] }); helmschatten(k, ein); H.du(k, [-1.0, .1], 205, { n: 'du', look: [.5, .7], pitch: .35 }); };
  Z(2, 'GA.e9b_boden', k => drei(k, 0, '16:00'), { weg: .5, cam: [[0, 960, 540, 1], [3.4, 960, 540, 1.05, 'lin']] });
  Z([2, 'Kopf'], 'GA.e9b_boden', k => { const e = Math.max(.2, k.w('eingezogen') - .1); drei(k, k.kf([[0, 0], [e, 0], [e + .3, 1, 'back']])); k.sfx('slide_down', e, .15); }, { weg: .5, cam: [900, 500, 1.18] });
  // 5 Papa poliert Monika
  const vorne = (k, o = {}) => { const { hand, ...q } = o; return H.papa(k, ROHR, -78, { tiefe: 0, ...q }); };
  const faust = (k, f, s, o = {}) => { const [x, y] = s === 'L' ? f.handL : f.handR, z = f.r / 150 * .98; k.draw(c => { c.save(); c.translate(x, y); c.scale(z, z); P.draw(c, 'e9b_hand', o, k.t); c.restore(); }); };   // liegt vor dem Rohr, deckt die echte Hand
  const schleife = (k, z = 0) => k.prop('e9b_schleife', { welt: [-2.82, 1.3, 1.17], schatten: 0, zupf: z });
  Z(3, 'GA.monika', k => {
    const a = Math.max(1.5, k.d - 1.0), w = Math.sin(k.t * 11) * .09, f = vorne(k, { noblink: true, emo: 'smile', pitch: .3, look: [-.2, .7], arms: { L: [.34 + w, .02, 'fist'], R: [.3, .02, 'fist'] } });
    schleife(k); faust(k, f, 'L', { tuch: 1 }); faust(k, f, 'R');
    for (let i = 0; i < 3; i++) k.sfx('squeak', .3 + i * .5, .12);
  }, { weg: [0, .5, 'lin'] });
  // 6 Dreitausend Liter: Tank und Papa in der Totalen
  Z([3, 'Dreitausend'], 'GA.tot', k => {
    klo(k); schleife(k); H.ente(k, ENTEW, 200); du(k, { ort: WEIT, blick: 195 }); const z = k.w('zwei') - .1;
    H.papa(k, [-2.35, .75], 215, { arms: [[0, { L: [.8, .1, 'open'], R: HAENGT }], [z, { L: HAENGT, R: [.8, -.5, 'peace'] }]], emo: 'smile' }); k.sfx('metal', .15, .15);
  }, { weg: [0, .4, 'lin'], cam: [850, 560, 1.15] });
  // 7 Wie stellt man die ab?
  Z(4, 'GA.du', k => {
    const r = k.w('wieder'); klo(k); ente(k, { ort: ENTEL });
    du(k, { ort: LINKS, blick: 190, arms: [[0, 'down'], [.15, { L: HAENGT, R: [.98, -.55, 'pointup'] }]], extra: { rutsch: [[0, 0], [r, 0], [r + .2, .75, 'in']] }, look: [-.4, .1], pitch: .05 });
  }, { cam: [840, 490, 1.14], weg: [.3, .8, 'lin'] });
  // 8 Papa, leicht gekraenkt
  Z(5, 'GA.monika', k => {
    const m = k.w('Monika') - .15, u = gl(clamp((k.t - m) / .4)), kl = k.t - m - .5, tap = kl > 0 && kl < 1 ? .09 * Math.abs(Math.sin(kl * 6.3)) : 0;
    const f = vorne(k, { emo: [[0, 'annoyed'], [m, 'sad']], look: [[0, .8, 0], [m, .8, 0], [m + .15, .1, .8]], pitch: [[0, 0], [m, 0], [m + .3, .25]], arms: { L: [lerp(.18, .34, u), lerp(.93, -.02 - tap, u), 'fist'], R: HAENGT } }); schleife(k); if (u > .75) faust(k, f, 'L');
  }, { cam: [1010, 470, 1.2], weg: .6 });
  // 9 Er schiebt: sieben gerechnete Zustaende (Fahrten e9b_schub0 bis 6), Monika rollt je Schub 11 cm, die Raeder drehen mit
  const SCHUB = [0, .045, .09, .11, .155, .2, .22], schubbild = i => { if (!schubbild[i]) { const N = require('@napi-rs/canvas'), f = require('path').join(__dirname, `../../build/fahrten/e9_garten_e9b_schub${i}/k0.png`), roh = require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=1920:1080:flags=lanczos', '-pix_fmt', 'rgba', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 25 }), b = N.createCanvas(1920, 1080); b.getContext('2d').putImageData(new N.ImageData(new Uint8ClampedArray(roh), 1920, 1080), 0, 0); schubbild[i] = b; } return schubbild[i]; };
  Z(6, 'GA.e9b_schub0', k => {
    const st = k.kf([[0, 0], [.35, 0], [.55, 3, 'lin'], [1.05, 3], [1.25, 6, 'lin']]), n = Math.round(st), d = SCHUB[n], x = -2.4; k.draw(c => c.drawImage(schubbild(n), 0, 0, 1920, 1080));
    klo(k); k.prop('e9b_schleife', { welt: [-2.82 - d, 1.3, 1.17], schatten: 0 }); H.ente(k, ENTEW, 200); du(k, { ort: WEIT, blick: 195 });
    H.papa(k, [[0, x, 1.3, 0], [.35, x, 1.3, 0], [.55, x - .11, 1.3, 0], [1.05, x - .11, 1.3, 0], [1.25, x - .22, 1.3, 0]], 178, { legs: 'lunge', lean: [[0, 10], [.35, 22], [.7, 12], [1.05, 22], [1.4, 6]], arms: { L: F(.05, -.3, .9, 'open'), R: F(.05, -.3, .9, 'open') }, emo: [[0, 'strain'], [1.35, 'neutral']], pitch: [[0, .1], [1.25, .1], [1.55, -.5]] });
    for (const t of [.35, 1.05]) k.fx('dust', { ...(q => ({ x: q.x, y: q.y }))(k.p3(-4.0, .8, .05)), t0: t }); k.sfx('creak', .35, .2); k.sfx('creak', 1.05, .16);
  }, { weg: .5 });
  // 10 Sonne genau dahinter
  Z([6, 'genau'], 'GA.sonne', k => {
    schleife(k); H.papa(k, [-4.0, .1], 0, { emo: 'smug', noblink: true, arms: 'hips', look: [0, -.2] });
  }, { weg: .5, cam: [[0, 960, 540, 1], [2, 900, 540, 1.06, 'lin']] });
  // 11 Papa erklaert: Sonne, Wasser
  const nah = (k, blick, o) => H.papa(k, NAH, blick, o);
  Z(7, 'GA.monika', k => {
    const w = k.w('Wasser') - .2; schleife(k); nah(k, [[0, -80], [w, -80], [w + .35, -50]], { arms: [[0, { L: [.55, -.6, 'point'], R: HAENGT }], [w, { L: HAENGT, R: [.98, .1, 'point'] }]], emo: [[0, 'smug'], [w, 'smile']], look: [[0, -.5, -.6], [w, -.5, -.6], [w + .2, .8, 0]] });
  }, { weg: [.2, .7, 'lin'] });
  Z([7, 'Nur'], 'GA.sonne', k => { schleife(k); H.papa(k, [-3.4, .4], 5, { arms: { L: [.8, -.6, 'pointup'], R: HAENGT }, emo: 'smug' }); }, { weg: .5, cam: [890, 545, 1.05] });
  // 13 DU malt den Bogen
  Z([7, 'Regenbogen'], 'GA.du', k => {
    klo(k); ente(k, { ort: ENTEL }); const b = u => { const a = lerp(200, 340, u) * Math.PI / 180; return { L: HAENGT, R: [.85 + Math.cos(a) * .36, -.1 + Math.sin(a) * .75, 'pointup'] }; }, u = gl(clamp((k.t - .1) / .6));
    du(k, { ort: LINKS, arms: b(u), look: [.6, -.1], pitch: [[0, 0], [.7, 0], [.8, .25], [.92, 0]] });
  }, { cam: [880, 500, 1.08], weg: .6 });
  // 14 Aus Respekt
  Z(8, 'GA.monika', k => {
    const a = Math.max(.45, k.w('Augen') - .1); schleife(k); nah(k, -62, { arms: [[0, 'down'], [.2, H.HERZ]], emo: [[0, 'neutral'], [a, 'calm']], pitch: [[0, 0], [a, 0], [a + .45, -.45]], noblink: true }); k.mood('keine');
  }, { weg: .8, cam: [[0, 1000, 420, 1.12], [2, 1000, 410, 1.2, 'lin']] });
  // 15 Sein Fuss findet den Hebel
  Z(9, 'GA.monika', k => {
    const t = k.we('Respekt') + .4; schleife(k); H.papa(k, [-5.0, .62], -20, { arms: H.HERZ, emo: 'calm', pitch: -.45, noblink: true, legs: [[0, 'stand'], [t - .3, 'oneleg'], [t, 'stand']], dy: [[0, 0], [t, 0], [t + .06, 4], [t + .2, 0]] }); k.sfx('click', t, .5);
  }, { weg: 0 });
  // 16 Strahl!
  Z(10, 'GA.strahl', k => {
    klo(k, { rot: k.t > .42 ? Math.sin(k.t * 40) * 2.2 : 0, hoch: [[0, 0], [k.d * .55, 0], [k.d, .4, 'in']] }); strahl(k, [[0, 0], [.38, 1, 'lin']], 2.85); H.regenbogen(k, [1.2, 2.6, .5], 2.4, { an: [[.3, 0], [.6, 1]] });
    du(k, { ort: [.9, .2] }); H.ente(k, [1.5, .0], 200); H.papa(k, G.PAPA, -20, { kopf: -40, arms: H.HERZ, emo: 'calm', pitch: -.4, extra: { krawuschel: [[0, 0], [.2, 1]] } }); k.mood('gross'); k.sfx('hiss', 0, .4); k.sfx('splash', .4, .35);
  }, { weg: [.1, .5, 'lin'] });
  // 17 Dreissig Zentimeter am Helm vorbei
  Z([10, 'steht'], 'GA.du', k => {
    const VON = G.MUENDUNG, BIS = [9, 1.44, 2.35], zb = x => lerp(VON[2], BIS[2], (x - VON[0]) / (BIS[0] - VON[0])); H.strahl(k, VON, BIS, { breite: .34, an: 1, stau: 0, bogen: .03 });
    k.draw(c => { const rand = (h, f, a) => Array.from({ length: 40 }, (_, i) => { const x = lerp(-2.2, 7, i / 39), q = k.p3(x, 1.44, zb(x) + h + Math.sin(i * f - k.t * 34 + a) * .014); return [q.x, q.y]; }), band = (o, u, f, farbe, alpha) => { const P1 = [...rand(o, f, 0), ...rand(u, f * .8, 2).reverse()]; c.save(); c.globalAlpha *= alpha; c.beginPath(); P1.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = farbe; c.fill(); if (farbe === '#8fd3f0') { c.lineWidth = 4; c.strokeStyle = '#3f8fbe'; c.stroke(); } c.restore(); };
      band(.15, -.15, 1.3, '#8fd3f0', .92); band(.09, -.02, 1.7, '#d8f3fd', .95); band(-.07, -.1, 2.1, '#f4fcff', .9); });
    k.draw(c => { for (let i = 0; i < 64; i++) { const u = (rnd(i) + k.t * (1.1 + rnd(i + 7))) % 1, x = -1.6 + rnd(i + 3) * 6.2 + u * .9, z = zb(x) - .1 - (rnd(i + 5) * .2 * u + 1.25 * u * u), q = k.p3(x, 1.44, Math.max(.05, z)), g = q.ppm * (.012 + .016 * rnd(i + 9)); c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 3); c.beginPath(); ell(q.x, q.y, g, g * 1.5)(c); c.fillStyle = '#e4f8ff'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(70,140,190,.75)'; c.stroke(); c.restore(); } }); ente(k, { ort: ENTEL, kopf: [[0, -30], [.55, 120, 'io']] }); du(k, { ort: LINKS, blick: 200, kopf: [[0, -20], [.6, 45, 'io']], look: [[0, -.8, -.1], [.4, .9, -.1]], pitch: 0 }); k.sfx('hiss', 0, .3);
  }, { weg: .6 });
  // 18 Das Klo landet bei Frau Becker. Sie kommt dahinter hervor
  const becker = (k, { welt = [5.86, 1.62], blick = -45, ...o }) => H.A(k, 'becker', welt, blick, { hold: { R: H.halt('becker', 'e9_harke', { y: -135, rot: 180 }) }, ...o });
  Z([10, 'Gartenklo'], 'GA.beet', k => {
    const l = Math.min(1.05, k.d * .45), g = Math.min(l + .75, k.d - .6); if (k.t > g - .3) becker(k, { welt: [[g - .3, 6.75, 2.75, .0], [k.d + .1, 5.95, 2.45, .0, 'lin']], blick: 200, legs: 'walk', arms: { R: [.3, .6, 'grip'], L: HAENGT }, noblink: true }); k.prop('e9_gartenklo', { mitte: 1, welt: [[0, 3.6, 1.7, 0], [l, 6.8, 1.9, .06, 'lin'], [k.d + 1, 6.8, 1.9, .06]], hoch: [[0, 1.55], [l * .45, 1.8, 'out'], [l, 1.1, 'in'], [l + .1, 1.16], [l + .2, 1.1]], rot: [[0, -178], [l, 0, 'io'], [l + .1, 4], [l + .25, 0]], tuer: [[0, 1], [l + .35, 1], [l + .7, 0, 'in']], breit: .5, unten: 1.6, gross: 3 });
    k.prop('e9b_erde', { welt: [6.8, 1.7, .06], u: [[0, 0], [l, 0], [l + .7, 1, 'out']], schatten: 0, tiefe: -.3 }); k.shake(l, .25, 8); k.sfx('whistle', 0, .15); k.sfx('bigthud', l, .5); k.sfx('knock', l + .68, .3);
  }, { weg: [0, .5, 'lin'] });
  // 19 Frau Becker klopft
  Z(11, 'GA.beet', k => {
    const t = Math.max(.3, k.w('klopft') - .1), zu = F(.0, .02, .95, 'fist'), vor = F(.0, .02, .72, 'fist'); k.prop('e9_gartenklo', { welt: [6.8, 1.9, .06], breit: .5 }); const u = k.t - t, s = u > 0 && u < .75 ? Math.abs(Math.sin(u / .25 * Math.PI)) : 0;
    const v = gl((k.t - t + .3) / .3) * (1 - .5 * gl((k.t - t - 1) / .3)); becker(k, { arms: { R: [.3, .6, 'grip'], L: F(.02, lerp(.93, .02, v), lerp(.1, .74 + .2 * s, v), 'fist') }, look: [.3, .1], noblink: true, welt: [[-.25, 5.9, 2.2, 0], [.32, 5.86, 1.62, 0, 'out']], blick: [[0, -80], [.15, -80], [.45, -45]], legs: [[0, 'walk'], [.28, 'stand']] }); for (let i = 0; i < 3; i++) k.sfx('knock', t + .12 + i * .25, .3);
  }, { weg: .5, cam: [870, 585, 1.2] });
  // 20 Papa sieht, was fehlt
  Z(12, 'GA.strahl', k => {
    k.prop('e9b_tropf', { welt: [3.0, 1.4, .05], schatten: 0 }); du(k, { ort: [.9, .2] }); H.ente(k, [1.5, .0], 200);
    H.papa(k, G.PAPA, -20, { kopf: -30, arms: [[0, H.HERZ], [.45, { L: [.7, .1, 'palm'], R: [.7, .1, 'palm'] }]], emo: [[0, 'calm'], [.25, 'happy']], pitch: [[0, -.4], [.25, 0]], extra: { krawuschel: 1 } }); k.mood('gemuetlich'); k.sfx('drip', .2, .3); k.sfx('drip', .9, .25);
  }, { weg: [.5, .8, 'lin'] });
  // 21 Er zaehlt auf
  Z([12, 'Samstag'], 'GA.monika', k => {
    const p = k.w('Punkt') - .1, f = k.w('Feuerwehrtag') - .1; nah(k, -58, { noblink: true, emo: [[0, 'smile'], [f, 'happy']], arms: [[0, { L: F(.12, .5, .6, 'palm'), R: F(-.05, .3, .6, 'point') }], [p, { L: F(.12, .5, .6, 'palm'), R: F(-.2, .4, .6, 'point') }], [f, { L: [.6, -.5, 'open'], R: [.6, -.5, 'open'] }]], extra: { krawuschel: 1 } });
  }, { weg: [.4, .9, 'lin'] });
  // 22 Ein Haeuschen in die Luft
  Z([12, 'spritzt'], 'GA.tot', k => {
    const h = k.w('Häuschen') - .25; k.prop('e9b_tropf', { welt: [3.0, 1.4, .05], schatten: 0 }); H.ente(k, ENTEW, 200); du(k, { ort: WEIT, blick: 195 });
    const L = [[.35, -1.1], [.35, -1.1], [.8, -.7], [.8, .1], [.1, .3]], u = clamp((k.t - .1) / Math.max(.8, k.d - .4)) * 4, i = Math.min(3, Math.floor(u)), v = gl(u - i), x = lerp(L[i][0], L[i + 1][0], v), y = lerp(L[i][1], L[i + 1][1], v);
    H.papa(k, [-4.2, -1.5], -108, { arms: { L: [x, y, 'point'], R: [x, y, 'point'] }, emo: 'happy', extra: { krawuschel: 1 } });
  }, { weg: [.4, .8, 'lin'], cam: [860, 560, 1.15] });
  // 23 Aus alten Tueren
  Z([12, 'Aus'], 'GA.monika', k => {
    const q = Math.min(.45, k.d * .4); k.prop('e9_altetuer', { welt: [-3.0, .75, 0], hoch: [[0, 0], [.1, 0], [q, .14, 'out']], rot: [[0, 0], [q, 5, 'out']], breit: .3 }); H.papa(k, [-3.8, .7], -62, { noblink: true, emo: 'smug', arms: { L: HAENGT, R: [.62, .15, 'grip', 0, 'front'] }, extra: { krawuschel: 1 } }); k.sfx('creak', .1, .2);
  }, { weg: .5 });
  const redet = k => {H.papa(k, [.75, 4.0], -110, { arms: Math.floor(k.t / .6) % 2 ? { L: [.6, -.3, 'open'], R: HAENGT } : { L: [.6, .2, 'open'], R: [.6, -.3, 'open'] }, emo: 'happy', talk: .5 + .5 * Math.sin(k.t * 17), weich: 6, extra: { krawuschel: 1 } }); };   // Papa hinten, unscharf, bis zum Schluss am selben Platz
  // 24 DU bindet der Ente eine Schleife
  Z(13, 'GA.du', k => {
    const b = Math.max(.6, k.w('halb')); k.prop('e9b_tropf', { welt: [3.0, 1.4, .05], schatten: 0 });
    redet(k);
    // Band liegt um den Hals, beide Haende ziehen; bei "halb" sitzt die Schleife
    const zu = k.t >= b, z = zu ? 0 : Math.sin(k.t * 15), lo = zu ? gl(clamp((k.t - b) / .35)) : 0; H.ente(k, G.ENTE.welt, 200, { schleife: zu ? 1 : 0, kopf: zu ? [[0, 0], [b + .2, 0], [b + .5, 35, 'io']] : 0 });
    eisschatten(k, [.72, .98], -4, 2.9); const d = H.du(k, [.72, .98], -62, { legs: 'kneel', arms: { L: F(.12 + .05 * z, lerp(.52, .66, lo), lerp(.80, .55, lo), 'grip'), R: F(-.02 - .05 * z, lerp(.5, .66, lo), lerp(.98, .6, lo), 'grip') }, look: [.4, .8], pitch: .4, noblink: true });
    if (!zu) { const n = k.p3(1.35, .7, .19), g = n.ppm / 400; k.draw(c => { for (const h of [d.handL, d.handR]) { const m = [(h[0] + n.x) / 2, Math.max(h[1], n.y) + 12 + z * 4]; line(c, [[n.x, n.y], m, h], 15 * g + 5); line(c, [[n.x, n.y], m, h], 15 * g, '#e2557a'); } shape(c, ell(n.x, n.y, 12 * g, 10 * g), '#e2557a', { lw: 4, sh: false }); }); }
    k.sfx('paper', .1, .1); k.sfx('pop', b, .15);
  }, { weg: .8, cam: [1040, 600, 1.15] });
  // 25 Vier Uhr
  Z([13, 'Punkt'], 'GA.du', k => {
    eisschatten(k, [.72, .98], -4, 2.9, 13);
    k.screen(c => { const y = lerp(40, 0, gl(k.t / .2)); c.save(); c.translate(960, 560 + y); c.rotate(-.1); const u = '#1f9d8f'; shape(c, poly([[-1100, -190], [-330, -170], [-330, 170], [-1100, 230]]), u, { lw: 14, shW: 60 }); shape(c, rr(-420, -192, 110, 380, 40), '#17857a', { lw: 14, shW: 30 }); shape(c, smooth([[-320, -140], [0, -118], [420, -130], [620, -190], [800, -150], [900, 0], [820, 150], [620, 190], [420, 130], [0, 118], [-320, 140]]), '#e9b48c', { lw: 14, shW: 50 }); shape(c, smooth([[560, 120], [700, 130], [790, 190], [770, 236], [690, 226], [580, 180]]), '#e9b48c', { lw: 14, shW: 20 }); for (let i = 0; i < 3; i++) line(c, [[700 + i * 14, -70 + i * 62], [830 + i * 8, -78 + i * 66]], 12); c.scale(.82, .82); c.save(); c.beginPath(); c.rect(-300, -148, 600, 296); c.clip(); P.draw(c, 'e9_uhr', { h: 16, m: 0, gross: 1 }, k.t); c.restore(); c.beginPath(); c.arc(0, 0, 288, 0, 7); c.rect(270, -60, 60, 120); c.clip(); P.draw(c, 'e9_uhr', { h: 16, m: 0, gross: 1 }, k.t); const s = k.kf([[0, -12], [.1, -12], [.16, -6, 'out'], [.6, -6], [.66, 0, 'out']]) * Math.PI / 180; line(c, [[-Math.sin(s) * 40, Math.cos(s) * 40], [Math.sin(s) * 175, -Math.cos(s) * 175]], 8, '#e2483d'); c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fillStyle = '#e2483d'; c.fill(); c.restore(); }); k.mood('schleich'); k.sfx('tick', .1, .3); k.sfx('tick', .6, .3);
  }, { weg: .9, scharf: [.5, 14] });
  // 26 Kopf ein. Aus dem Rohr faellt ein Tropfen
  Z([13, 'ziehst'], 'GA.sonne', k => {
    const e = Math.max(.15, k.w('Kopf') - .15), tr = Math.min(k.d - .45, e + .7), m = k.p3(...G.MUENDUNG), u = k.t - tr; H.du(k, G.DUSONNE, 215, { arms: POSE.helm.arms, legs: [[0, 'stand'], [e, 'crouch']], pitch: [[0, 0], [e, 0], [e + .35, .4]], look: [-.3, .2], noblink: true });
    k.draw(c => { const y = u < 0 ? Math.min(1, (k.t / tr)) * 8 : 8 + u * u * 1500; if (u > .5) return; c.beginPath(); ell(m.x, m.y + 18 + y, 12, 18)(c); c.fillStyle = '#d9f4ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#5a9cc8'; c.stroke(); }); k.sfx('drip', tr + .3, .35);
  }, { weg: .5 });
  // 27 Der Ellenbogen
  // Wiebke steht neben DU; eigener Arm: Ellenbogen liegt auf dem Scheitel, Unterarm rechts darueber. u: 0 haengt, 1 hoch erhoben, 2 aufgelegt
  const PLATZ = [.50, 1.17], TIEFER = 55, helmoben = (k, d) => (k.p3(...G.DU.welt, 0).y - d.head[1] + 1.66 * d.r) / d.ppm, WM = H.mass('wiebke');
  const lehnt = (k, d, u, o = {}) => { const { B, sp } = WM, E = sp.h / T.unitsTall(B), sh = B.leg + B.th - B.aw * .62, hor = .50 / .83 / E, auf = helmoben(k, d) / E - sh + 14, a0 = Math.hypot(auf, hor), a1 = B.arm[1] * 1.05, v = gl(clamp(u)), n = clamp(u - 1), arm = [lerp(B.arm[0], a0, v), lerp(B.arm[1], a1, v)], LEN = arm[0] + arm[1];
    const zy = -(auf - a1 * .22) / LEN, zx = (hor + a1 * .95) / LEN, y = u < 1 ? lerp(.93, -.8, v) : lerp(-.8, zy, n * n), x = u < 1 ? 0 : lerp(.5, zx, n), th = lerp(84, -58, v) * Math.PI / 180, ra = .94 - .5 * Math.sin(v * Math.PI);
    const { welt = PLATZ, ...rest } = o; return H.wiebke(k, welt, -72, { look: [.5, .5], noblink: true, tiefe: -.5, arms: { L: HAENGT, R: u < 1 ? [0, Math.sin(th) * ra, 'relax', 0, 'front', undefined, Math.cos(th) * ra] : [0, y, 'relax', 0, 'front', 'oben', x] }, ...rest, extra: { dims: { ...sp.dims, arm } } }); };
  Z(14, 'GA.du', k => {
    redet(k); const t = Math.min(k.w('Ellenbogen') - .02, k.d - .95), d = du(k, { legs: 'crouch', arms: POSE.helm.arms, pitch: .4, look: [0, .4], dy: [[0, TIEFER], [t, TIEFER], [t + .2, TIEFER + 10, 'out']], noblink: true }); ente(k, { schleife: 1 }); H.einrasten(k, d, t);
    const S0 = [-.78, 1.98], da = t - .2, m = u => [lerp(S0[0], PLATZ[0], u), lerp(S0[1], PLATZ[1], u)];   // kommt von links, Arm erst im letzten Schritt
    lehnt(k, d, k.kf([[0, 0], [t - .68, 0], [t - .36, 1, 'io'], [t - .16, 1], [t, 2, 'lin']]), { welt: [[-.12, ...S0], [da - .22, ...m(.76), 'lin'], [da, ...PLATZ, 'out']], legs: [[0, 'walk'], [da - .06, 'stand']], emo: 'neutral' }); k.sfx('knock', t, .4);
  }, { weg: .4 });
  // 28 Endlich mal stabil
  Z(15, 'GA.du', k => {
    redet(k); const q = k.we('stabil') + .15, A = TIEFER + 10, d = du(k, { legs: 'crouch', arms: [[0, POSE.helm.arms], [.5, 'down']], pitch: .3, look: [0, .6], dy: [[0, A], [q, A], [q + .1, A + 8], [q + .25, A], [q + .35, A + 8], [q + .5, A]], noblink: true });
    ente(k, { schleife: 1 }); lehnt(k, d, 2, { emo: [[0, 'neutral'], [q, 'smug']] }); k.sfx('knock', q + .08, .2); k.sfx('knock', q + .33, .16);
  }, { weg: .8, cam: [900, 530, 1.07] });
};
