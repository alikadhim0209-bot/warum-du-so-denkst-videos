// Kapitel 8 "statue": Nichtstun ist genau das, wofuer man klatscht. Marktplatz, Samstag 11:00 bis 12:15.
// DU steht im ganzen Kapitel bei DU, die Ente auf dem Brunnenrand direkt daneben (auf dem Pflaster waere sie in MB.nah nicht im Bild).
// Der blaue Schatten faellt von Hand etwas flacher und quer zur Kamera (Richtung 26 Grad), mit laengeren Beinen und schmalerem Rumpf wie bei tiefer Sonne: nur so liest man Verbeugung und Eis sofort.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 8), { Z, PL, F } = H, { P, clamp, ell, rr, shape, line } = T, D = Math.PI / 180;
  const DU = [.95, -4.5], ENTE = [.28, -3.74, .55], JULE = [2.25, -4.85], BECKER = [2.45, -3.92], WIEBKE = [.95, -7.35], UHR = [0, 7.8, 9.15];
  const REL = [.18, .93, 'relax'], io = u => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;

  // ---------- der blaue Schatten ----------
  const B = H.mass('du').B, LANG = q => ({ dims: { ...B, leg: B.leg * q, th: B.th * 1.12, tw: B.tw * .78, hr: B.hr * .84, aw: B.aw * .85, lw: B.lw * .85, arm: B.arm.map(v => v * 1.25) } });
  const SONNE = [Math.cos(26 * D), Math.sin(26 * D), -.4], FLACH = { sonne: [Math.cos(6 * D), Math.sin(6 * D), -.5], um: -1 };   // FLACH: Bilder mit Frau Becker in MB.nah, DUs Schatten laeuft dort vor ihren Fuessen vorbei und haengt sichtbar an DU
  const blau = (k, d, o = {}) => H.schatten(k, d, { sonne: SONNE, dreh: 82, legs: 'stand', arms: 'down', extra: LANG(1.5), ...o });
  const KNICKS = { L: F(-.2, .25, .25, 'relax'), R: [.1, -.12, 'open', 0, 'back', undefined, -.95] };
  // u 0..1 je Verbeugung, tief = Grad; Reihe [[Beginn, Ende, Tiefe], ...]
  const bogen = (t, R) => { let v = 0; for (const [a, b, g] of R) { const m = Math.min(.32, (b - a) * .34); v = Math.max(v, g * Math.min(io((t - a) / m), 1 - io((t - b + m) / m))); } return v; };
  const eisArm = (t, w = 0) => { const l = .5 + .5 * Math.sin(t * 4.4 + w); return { L: REL, R: F(.02, lerp(-.16, -.3, l), lerp(1, .8, l)) }; };
  // Eis im Schatten: hohe Waffel, zwei runde Kugeln mit Kerbe; erst klar vom Kopf getrennt, geleckt wird mit einem Nicken nach vorn
  P.reg('e9b_eis', c => { shape(c, T.poly([[-30, -20], [30, -20], [0, 96]]), '#e8b060', { lw: 5, sh: false }); shape(c, ell(0, -50, 40, 36), '#fff3d0', { lw: 5, sh: false }); shape(c, ell(0, -116, 33, 33), '#ffc9da', { lw: 5, sh: false }); });
  const EISB = { dims: { ...LANG(1.35).dims, hr: B.hr * .74, arm: B.arm.map(v => v * 1.62) } };
  const blauEis = (k, d, o = {}) => { const u = (k.t + (o.ab === undefined ? 0 : o.ab)) % 1.5, l = io((u - .75) / .22) * (1 - io((u - 1.15) / .22)), { ab, um = 1, ...q } = o; return blau(k, d, { extra: EISB, hold: { R: H.halt('du', 'e9b_eis', { s: 1.5, y: -50 }) }, arms: { L: REL, R: F(.02, -.02, lerp(1, .84, l)) }, dreh: 82 * um, lean: 15 * l * um, tilt: 24 * l * um, ...q }); };

  // ---------- Leute, Ente, Taube ----------
  const VERGESSEN = { L: [.62, -.62, 'open', 0, 'front', undefined, .12], R: REL };           // ein Arm vergessen in der Luft
  P.reg('e9b_ente', (c, o) => { for (const [x, m] of [[-400, 'fluegel'], [-4, 'steht']]) { c.save(); c.beginPath(); c.rect(x, -400, m === 'steht' ? 404 : 396, 420); c.clip(); P.draw(c, 'e9_ente', { ...o, mode: m }, Math.PI / 44); c.restore(); } }); // haelt still, ein Fluegel vergessen in der Luft
  const ente = (k, o = {}) => k.prop(o.mode === 'steht' ? 'e9_ente' : 'e9b_ente', { welt: ENTE, blick: -108, breit: .13, dick: .1, ...o });
  const statue = (k, o = {}) => H.du(k, DU, -98, { emo: 'deadpan', arms: VERGESSEN, noblink: true, noidle: true, talk: false, look: [.1, .45], pitch: .12, ...o });
  const HAUT = [1, 3, 5].map(i => parseInt(H.mass('du').sp.skin.slice(i, i + 2), 16));
  const U = H.mass('du').U, taube = (o = {}) => c => { c.save(); c.translate(o.x || 0, -B.hr * 1.18 - 40 * U); c.scale(U * 1.35, U * 1.35); for (const x of [-6, 10]) line(c, [[x, 2], [x, 40]], 7, '#ff8a5a'); P.draw(c, 'pigeon', { ...o }, o.t || 0); c.restore(); };
  const klatsch = (t, ph) => { const q = Math.pow(Math.abs(Math.sin((t * 2.1 + ph) * Math.PI)), .8) * .34; return { L: F(-.3 + q, .3, .62, 'open'), R: F(-.3 + q, .24, .62, 'open') }; };
  const NAMEN = Array.from({ length: 24 }, (_, i) => 'm' + (1 + i * 5 % 24)).filter(n => { const q = H.mass(n).sp; return !((q.stache || q.beard) && /pony|pig|long|bun|bob/.test(q.hair || '')); });
  const volk = (k, mit = true) => { // 22 Leute im Halbkreis; vor Wiebke bleibt eine Gasse, dort stehen die Kleinen
    const K = [1.9, -2.6], frei = (x, y) => { const u = (y - K[1]) / (WIEBKE[1] - K[1]), gx = K[0] + (WIEBKE[0] - K[0]) * u; return Math.hypot(x - WIEBKE[0], y - WIEBKE[1]) < 1.05 || y > WIEBKE[1] - .3 && Math.abs(x - gx) < .82 || y > -6.0 - .0 * x; };
    H.leute(k, 8, 24, { art: NAMEN, x: [-3.4, 5.4], y: [-9.3, -6.5], blick: 88, streu: 14, abstand: .98, frei, talk: false, je: (i, n) => ({ s: .87, ...(n === 'm3' ? { extra: { hair: 'bun', hairC: '#c9702b' } } : {}), emo: ['smile', 'happy', 'joy', 'smile', 'touched'][i % 5], arms: mit ? klatsch(k.t, i * .37) : 'down' }) }); };

  // 1 Der Schatten verbeugt sich, dreimal, jedes Mal tiefer
  Z(1, 'MB.boden', k => {
    const d3 = k.w('Dreimal'), e = k.d, g = d3 - .12, R = [[.18, .18 + (g - .18) * .5, 60], [.18 + (g - .18) * .52, g + .1, 74], [g + .1, e + 1, 88]];
    const v = bogen(k.t, R); ente(k, { mode: 'steht' });
    const d = H.du(k, DU, [[0, -100], [.5, -100], [1.1, -58, 'io']], { emo: 'neutral', look: [.35, .8], pitch: .3 });
    blau(k, d, { uhr: '12:00', uhrab: .3, uhrbei: [3.75, -3.35, 0], lean: v, tilt: v * .5, arms: v > 20 ? KNICKS : 'down', extra: LANG(1.6) });
    k.sfx('swish', R[0][0], .2); k.sfx('swish', R[2][0], .24);
  }, { mood: 'neugierig', weg: .5, cam: [1010, 560, 1.06] });
  // 2 Vor wem denn? Jule sucht: hinter DU, ueber DU
  Z([1, 'Vor'], 'MB.nah', k => {
    const m = Math.min(.62, k.d * .45); ente(k, { mode: 'steht' });
    H.jule(k, [[0, 2.25, -4.85], [m, 2.05, -4.72, 'io'], [m + .4, 2.0, -4.7, 'io']], 165, { emo: [[0, 'curious'], [m + .15, 'confused']], lean: [[0, 0], [m * .7, -16, 'io'], [m, -16], [m + .35, -4, 'io']], dy: [[0, 0], [m, 0], [m + .3, -34, 'io']], look: [[0, -1, .1], [m, -1, .1], [m + .2, -.9, -.7]], pitch: [[0, 0], [m, 0], [m + .3, -.2, 'io']], arms: 'hips' });
    blau(k, H.du(k, DU, -52, { emo: 'neutral', look: [.6, .1], pitch: .05 }));
  }, { weg: [0, .25, 'lin'] });
  // 3 Vor keinem.
  Z(2, 'MB.nah', k => {
    ente(k, { mode: 'steht' }); H.jule(k, [2.25, -4.85], 165, { emo: 'deadpan', look: [-.9, 0], arms: 'hips', talk: false });
    blau(k, H.du(k, DU, -52, { emo: [[0, 'neutral'], [k.w('Ich'), 'calm']], look: [[0, .7, 0], [k.w('Ich'), .2, .5]], arms: [[0, 'shrug'], [Math.max(.75, k.w('Ich') - .1), 'down']] }));
  }, { weg: .4, cam: [900, 520, 1.15] });
  // 4 ... gar nichts: alles haengt
  Z([2, 'gar'], 'MB.nah', k => {
    ente(k, { mode: 'steht' }); H.jule(k, [2.25, -4.85], 165, { emo: [[0, 'deadpan'], [.55, 'confused']], look: [-.9, 0], arms: 'hips', talk: false });
    blau(k, H.du(k, DU, -52, { emo: 'deadpan', look: [.1, .5], pitch: [[0, .1], [.15, .1], [.6, .3, 'io']], lean: [[0, 0], [.15, 0], [.6, 5, 'io']], dy: [[0, 0], [.15, 0], [.6, 12, 'io']], arms: { L: [.2, .98, 'relax'], R: [.2, .98, 'relax'] }, noblink: true }));
  }, { weg: .4 });
  // 5 Turmuhr elf
  Z(3, 'MB.turm', k => { const e = k.w('elf'), m = k.kf([[0, 59], [e - .1, 59], [e + .05, 60, 'out']]); H.zeiger(k, UHR, 10, m, .75); k.sfx('bell', e + .05, .3); }, { weg: .5, cam: [[0, 960, 540, 1.02], [3.4, 940, 470, 1.14, 'lin']] });
  // 6 DU am Brunnen, steif
  Z([3, 'stellst'], 'MB.brunnen', k => {
    const w = k.w('bewegst') - .1; ente(k);
    blau(k, H.du(k, DU, -98, { emo: 'deadpan', noblink: true, look: [.1, .5], pitch: .12, arms: [[0, 'down'], [.2, VERGESSEN]], lean: [[0, 0], [w, 0], [w + .12, -2, 'out'], [w + .3, 0]] }));
  }, { mood: 'gemuetlich', weg: [0, .3, 'lin'], cam: [1080, 590, 1.12] });
  // 7 Zeitraffer: Schatten wandern, Leute huschen, DU steht
  Z([3, 'Eine'], 'MB.brunnen', k => {
    const u = k.t / k.d; const N = [['m3', -3.4, -.5, 1, .0, .55], ['m9', 5.6, .3, -1, .1, .7], ['m14', -3.8, 1.2, 1, .3, .92], ['m18', 5.8, -.4, -1, .42, 1.02], ['m6', -3.4, .5, 1, .55, 1.15]];
    ente(k); blau(k, statue(k));
    for (const [n, x, y, r, a, b] of N) { const v = (u - a) / (b - a); if (v < 0 || v > 1) continue; H.A(k, n, [x + r * 8.5 * v, y], r > 0 ? 0 : 180, { legs: 'run', arms: 'run', freq: 4.5, alpha: .8 * Math.min(1, v * 6, (1 - v) * 6), talk: false }); }
    k.draw(c => { c.save(); c.globalCompositeOperation = 'multiply'; c.filter = 'blur(10px)'; c.fillStyle = 'rgba(112,104,168,.55)'; const x = lerp(-150, 760, u), q = lerp(1.0, .35, u); c.beginPath(); c.moveTo(-200, 640); c.lineTo(x + 120, 640); c.lineTo(x + 240, 700); c.lineTo(x + 360 * q, 760); c.lineTo(x + 60, 900); c.lineTo(-200, 1010); c.closePath(); c.fill(); c.filter = 'none'; c.restore(); });
    k.sfx('whoosh', .05, .16);
  }, { weg: .4, cam: [1080, 590, 1.12] });
  // 8 Die Ente auch nicht
  Z([3, 'Ente'], 'MB.nah', k => { ente(k, { noidle: true }); blau(k, statue(k)); }, { weg: .5, cam: [760, 600, 1.2], off: -.05 });
  // 9 Der Schatten isst ein Eis
  Z(4, 'MB.boden', k => { ente(k); blauEis(k, statue(k), { uhr: '12:15', uhrab: .3, uhrbei: [4.75, -3.95, 0] }); k.sfx('swish', .5, .1); }, { weg: .5, cam: [1010, 560, 1.06] });
  // 10 Frau Becker bleibt stehen, kneift die Augen zusammen
  const netz = { L: H.halt('becker', 'e9_einkaufsnetz', { s: .9 }) }, haengt = (k, f) => H.an(k, f, 'L', 'e9_stock', { dx: -34, dy: 14, rot: 6 }), BB = H.mass('becker').B, LARM = q => ({ dims: { ...BB, arm: BB.arm.map(v => v * q) } });   // Stock haengt am Unterarm neben dem Netz
  Z([4, 'Als'], 'MB.nah', k => {
    const e = Math.min(k.w('stehen'), k.d - .5); ente(k); blauEis(k, statue(k), FLACH);
    haengt(k, H.gang(k, 'becker', [4.1, -4.3], BECKER, 0, e, { emo: [[0, 'neutral'], [e + .1, 'annoyed']], hold: netz, arms: [[0, { L: [.2, .9, 'grip'], R: REL }]], look: [-.8, 0], lean: [[0, 0], [e, 0], [e + .4, -10, 'io']], talk: false }));
  }, { weg: [.2, .6, 'lin'] });
  // 11 Sie tastet an der Nasenwurzel nach der Brille, auf und ab
  Z([4, 'Ihre'], 'MB.nah', k => {
    ente(k); blauEis(k, statue(k), { ...FLACH, ab: .4 }); const a = io((k.t - .05) / .35), q = k.t < .4 ? 0 : Math.sin((k.t - .4) * 6.5);
    haengt(k, H.A(k, 'becker', BECKER, 170, { emo: 'confused', hold: netz, arms: { L: [.2, .9, 'grip'], R: F(-.12, lerp(.8, -.46, a) + .09 * q, lerp(.35, .74, a), 'relax') }, look: [-.3, .2], pitch: .05, talk: false }));
  }, { weg: .6, cam: [1100, 620, 1.12] });
  // 12 Schoene Figur! Klopft wie an Stein
  Z(5, 'MB.nah', k => {
    const t0 = .18 * k.d, p = .22 * k.d, i = Math.floor((k.t - t0) / p), v = (k.t - t0) / p - i, kl = i >= 0 && i < 3 ? Math.sin(v * Math.PI) : 0; ente(k); blauEis(k, statue(k, { dx: -3 * kl }), { ...FLACH, ab: .2 });
    haengt(k, H.A(k, 'becker', [2.08, -4.3], 176, { lean: -5, tilt: 7, tiefe: -.6, extra: LARM(1.7), emo: 'proud', hold: netz, arms: { L: [.2, .72, 'grip'], R: F(-.05, .36 - .02 * kl, .78 + .22 * kl, 'fist') }, look: [-.8, .1] }));
    for (const j of [0, 1, 2]) k.sfx('knock', t0 + (j + .5) * p, .2);
  }, { weg: .6, cam: [1000, 620, 1.06] });
  // 13 Aber der Schatten geht vor: der Stock tippt auf den Eisschatten (eine Geste; ihr eigener normaler Schatten liegt zum Vergleich rechts neben ihr)
  Z([5, 'Schatten'], 'MB.boden', k => {
    const w = Math.max(k.w('Den') - .1, .9); ente(k); blauEis(k, statue(k), { sonne: [Math.cos(34 * D), Math.sin(34 * D), -.43] });
    const tipp = k.t > .5 && k.t < 1.3 || k.t > w + .5 && k.t < w + 1.1 ? Math.abs(Math.sin(k.t * 9)) : 0;
    const f = H.A(k, 'becker', [2.8, -5.3], 158, { umriss: { rgb: [40, 24, 58], kraft: .5, kante: 3.2, sonne: [Math.cos(12 * D), Math.sin(12 * D), -.86], karte: false, weit: 4 }, emo: [[0, 'annoyed'], [w, 'deadpan']], hold: netz, arms: { L: [.2, .9, 'grip'], R: F(.1, .45 - .05 * tipp, .8, 'grip') }, look: [[0, -.5, .8], [w, -.5, .8], [w + .15, -.9, 0]], pitch: [[0, .2], [w, .2], [w + .3, .02, 'io']] });
    const z = k.p3(3.0, -4.12, 0), h = f.handR;   // Spitze knapp unter dem Eis, der Stock laeuft nicht darueber
    k.draw(c => { const g = f.ppm / 400, dx = z.x - h[0], dy = z.y + 16 * tipp - h[1], L = Math.hypot(dx, dy) || 1; c.save(); c.translate(h[0], h[1]); c.rotate(Math.atan2(-dx, dy)); c.scale(g, clamp(L / 270, g * .8, g * 1.5)); P.draw(c, 'e9_stock', {}, 0); c.restore(); });
  }, { weg: .5 });
  // 14 Den muss mal einer zurueckstellen: dreht an DUs Ohr
  Z([5, 'zurückstellen'], 'MB.nah', k => {
    const c1 = .2 * k.d, c2 = .45 * k.d, t1 = .62 * k.d, weg = io((k.t - t1) / .3), a = io((k.t - c1) / .12) * .5 + io((k.t - c2) / .12) * .5; ente(k);
    const d = statue(k, { tilt: -5 * a * (1 - weg) }); blauEis(k, d, FLACH);
    haengt(k, H.A(k, 'becker', [2.2, -4.33], 176, { lean: [[0, -5], [t1, -5], [t1 + .3, 0, 'io']], tilt: 7, tiefe: -.6, extra: LARM(1.55), emo: [[0, 'curious'], [t1, 'proud']], hold: netz, arms: { L: [.2, .72, 'grip'], R: F(lerp(-.05, .15, weg), lerp(-.13 - .06 * a, .66, weg), lerp(.86, .2, weg), 'grip') }, pitch: [[0, 0], [t1, 0], [t1 + .15, .22, 'io'], [t1 + .35, 0, 'io']], look: [-.8, 0] }));
    k.sfx('click', c1, .3); k.sfx('click', c2, .3);
  }, { weg: .6, cam: [1000, 520, 1.12] });
  // 15 Turmuhr zwoelf
  Z(6, 'MB.turm', k => { const m = k.kf([[0, 59], [.18, 59], [.3, 60, 'out']]); H.zeiger(k, UHR, 11, m, .75); for (const i of [0, .42, .84]) k.sfx('bell', .3 + i, .3); }, { weg: .5, cam: [[0, 930, 420, 1.13], [2.3, 930, 415, 1.2, 'lin']] });
  // 16 Vierzig Leute klatschen, hinten Wiebke, einmal
  Z([6, 'und'], 'MB.volk', k => {
    const a = .42 * k.d, q = io((k.t - a) / .14); H.menge(k, [.9, -9.7], 9, { reihen: 2, saat: 4 });
    H.wiebke(k, WIEBKE, 82, { emo: 'deadpan', arms: { L: F(.42 - .74 * q, .32, .6, 'open'), R: F(.42 - .74 * q, .28, .6, 'open') }, talk: false, noblink: true }); volk(k);
    k.sfx('applause', .02, .45);
  }, { mood: 'kapelle', weg: [0, .4, 'lin'] });
  // 17 Taube auf dem Kopf
  Z([6, 'klatschen'], 'MB.nah', k => { ente(k); blau(k, statue(k, { overHead: taube({ t: k.t }) })); }, { weg: .5, cam: [800, 540, 1.1], off: .15 });
  // 18 Rot, von unten nach oben; dann nur die Augen
  Z(7, 'MB.nah', k => {
    const v = io((k.t - .02 * k.d) / (.48 * k.d)), a = .55 * k.d, b = .78 * k.d; ente(k);
    const w = io((v - .72) / .28), ton = '#' + HAUT.map((x, i) => Math.round(lerp(x, [234, 132, 104][i], w)).toString(16).padStart(2, '0')).join('');
    const rot = c => { if (v <= 0) return; const y = lerp(150, -120, v); c.save(); c.globalAlpha *= 1 - w; c.beginPath(); c.rect(-200, y, 400, 400); c.clip(); c.beginPath(); c.ellipse(4, 8, 143, 136, 0, 0, 7); c.clip(); c.globalCompositeOperation = 'multiply';  c.beginPath(); c.rect(-200, -200, 400, 400); for (const x of [-12, 88]) { c.moveTo(x + 36, 12); c.ellipse(x, 12, 36, 21, 0, 0, Math.PI * 2, true); } const g = c.createLinearGradient(0, y, 0, y + 60); g.addColorStop(0, 'rgba(255,189,194,0)'); g.addColorStop(1, '#ffbdc2'); c.fillStyle = g; c.fill('evenodd'); c.restore(); };
    blau(k, statue(k, { extra: { skin: ton }, look: [[0, .1, .45], [a, .1, .45], [a + .06 * k.d, -1, .15, 'out'], [b, -1, .15], [b + .06 * k.d, 1, .15, 'out']], overHead: c => { rot(c); taube({ t: k.t })(c); } }));
  }, { weg: .5, cam: [800, 500, 1.2] });
  // 19 Erste Verbeugung, die Taube kippt mit
  const V = H.POSE.verbeugt, HOCH = { L: REL, R: REL };
  const bueckt = (k, R, o = {}) => { const v = bogen(k.t, R); return H.du(k, DU, -34, { emo: 'awkward', legs: 'stand', lean: v, tilt: v * .28, arms: v > 14 ? V.arms : HOCH, look: [0, .6], pitch: .2, noblink: true, talk: false, extra: { skin: '#ea8468' }, ...o }); };
  Z([7, 'Und'], 'MB.brunnen', k => { ente(k, { mode: 'steht' }); blau(k, bueckt(k, [[.04, k.d * .52, 50], [k.d * .54, k.d + .04, 58]], { overHead: taube({ t: k.t }) })); }, { weg: .5, cam: [1140, 620, 1.2] });
  // 20 Die dritte, Einrasten; die Taube flattert los
  Z([7, 'Dreimal'], 'MB.brunnen', k => {
    const t0 = Math.max(.26, Math.min(.34, k.d - .87)), v = io(k.t / t0) * 66, u = k.t - t0; ente(k, { mode: 'steht' });
    const d = bueckt(k, [], { lean: v, tilt: v * .28, arms: V.arms, ...(u < 0 ? { overHead: taube({ t: k.t }) } : {}) }); blau(k, d);
    if (u >= 0) k.draw(c => { const g = d.ppm / 400 * 1.35; c.save(); c.translate(d.head[0] + 60 + u * 300, d.head[1] - d.ppm * .4 - u * 420); c.scale(g, g); c.rotate(-.35); P.draw(c, 'pigeon', { fly: 1 }, k.t); c.restore(); });
    H.einrasten(k, d, t0); k.sfx('flap', t0, .35);
  }, { weg: .5, cam: [1140, 620, 1.2], off: -.15 });
  // 21 Elf Euro vierzig
  Z(8, 'MB.nah', k => {
    const n = Math.floor(k.t / .32); ente(k, { mode: 'steht' }); blau(k, H.du(k, DU, -40, { emo: 'happy', eis: { rest: 1 }, arms: eisArm(k.t, 1), look: [.3, .4], pitch: .1, talk: false }));
    H.jule(k, [2.3, -4.85], 170, { emo: [[0, 'curious'], [k.w('Fürs'), 'deadpan']], look: [[0, -.2, .95], [k.w('Fürs') - .1, -.2, .95], [k.w('Fürs'), -.9, 0]], pitch: [[0, .25], [k.w('Fürs'), .25], [k.w('Fürs') + .3, .02, 'io']], arms: { L: F(-.1, .5, .7, 'open'), R: F(.12, .2 - .05 * Math.abs(Math.sin(k.t * 9)), .72, 'grip') }, hold: { L: H.halt('jule', 'e9_hut', { n: Math.min(12, 5 + n), x: -88, y: 4 }) } });
    k.sfx('kasse', .15, .18);
  }, { mood: 'froehlich', weg: [.3, .6, 'lin'] });
  // 22 Leerer Platz, nur Wiebke
  Z(9, 'MB.volk', k => {
    const arm = [-.02, .65, 'fist', 0, 'front', undefined, .2], f = H.wiebke(k, WIEBKE, 82, { emo: 'deadpan', arms: { L: arm, R: arm }, look: [0, .1], noblink: true, tilt: [[0, 0], [k.le(9) + .05, 0], [k.le(9) + .4, 3, 'io']] }), g = f.ppm / 400;
    // Jackenstoff liegt ueber den Haenden: gleiche Farbe, kein dicker Rand, nur die schraege Eingriffskante und eine feine Naht
    k.draw(c => { for (const [h, m] of [[f.handL, -1], [f.handR, 1]]) { c.save(); c.translate(h[0], h[1]); c.scale(g * m, g); c.beginPath(); c.moveTo(-55, -30); c.lineTo(15, -6); c.lineTo(15, 47); c.lineTo(-55, 47); c.closePath(); c.fillStyle = T.col('#8fd6b4'); c.fill(); line(c, [[15, -6], [15, 50]], 6.5, T.INK); line(c, [[-40, -26], [15, -6]], 5.5, T.INK); line(c, [[-40, -17], [9, 1]], 3.5, '#5fa888'); c.restore(); } });
  }, { weg: .5, cam: [900, 560, 1.15] });
};
