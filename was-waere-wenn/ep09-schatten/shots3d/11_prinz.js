// Kapitel 11 prinz: Schattentheater. Hinter dem Laken hebt DU das Schwert, auf dem Laken hebt der Prinz eine Frikadelle.
// AU.v_ = Vorstellung (dunkel), AU.b_ = Buffet. Auf dem Laken: links der Prinz, rechts der Drache; von hinten (v_hinten) dieselben Umrisse seitenverkehrt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 11), { Z, F } = H, { P, shape, line, ell, smooth, rnd, clamp } = T;
  const lerp = (a, b, u) => a + (b - a) * u, RUHE = [.18, .93, 'relax'], io = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const DU = [-.55, 2.12], JULE = [1.05, 2.45], HINTEN = [[-1.9, 1.41, 2.45], [1.9, 1.41, 2.45], [-1.9, 1.41, .45]];
  const PX = -.88, DX = .9;
  // Lange Gabel mit aufgespiesster Frikadelle, Ursprung = Griff. Zinken schauen oben heraus, damit der Umriss sofort lesbar ist; biss 1 = auf der Mundseite (links) abgebissen
  P.reg('e9b_gabel', (c, o) => { const M = '#c9ccd6', st = (a, b, w) => { line(c, [a, b], w + 9); line(c, [a, b], w, M); }; st([0, 34], [0, -86], 11); shape(c, smooth([[-34, -122], [-30, -98], [0, -82], [30, -98], [34, -122], [0, -112]]), M, { lw: 5, sh: false }); for (const x of [-30, -10, 10, 30]) st([x, -110], [x, -236], 6);
    const y = -168, q = o.biss ? [[-40, y - 38], [-10, y - 44], [26, y - 45], [60, y - 34], [78, y - 6], [68, y + 26], [30, y + 38], [-20, y + 39], [-50, y + 34], [-44, y + 20], [-34, y + 6], [-48, y - 2], [-36, y - 12], [-34, y - 26]] : [[-76, y - 2], [-62, y - 32], [-24, y - 42], [22, y - 45], [58, y - 34], [76, y - 6], [66, y + 26], [30, y + 38], [-28, y + 40], [-64, y + 28]]; shape(c, smooth(q), '#9a5a34', { lw: 8, shW: 20 }); for (let i = 0; i < 9; i++) { const x = (o.biss ? -22 : -50) + i * (o.biss ? 9 : 12); c.beginPath(); ell(x, y - 18 + (i * 17) % 38, 5, 3.6)(c); c.fillStyle = T.col(i % 3 ? '#74401f' : '#5f9a4a'); c.fill(); } });

  // Papierfeuer als Umriss: Ursprung = Maul, zeigt nach links leicht aufwaerts bis an die Krone. l = Laenge in m. (Name mit e9_laken, weil H.laken so sucht)
  P.reg('e9_lakenfeuer9b', (c, o, t) => { const l = 400 * (o.l || 0), w = Math.sin(t * 16) * 9; if (l < 12) return; c.translate(0, -(o.h || .98) * 400); c.rotate((o.w || 17) * Math.PI / 180); const p = [[4, -20], [-l * .22, -50 + w], [-l * .2, -26], [-l * .52, -74 - w], [-l * .47, -30], [-l * .8, -62 + w], [-l * .74, -20], [-l, -14 - w], [-l * .72, 14], [-l * .84, 52 + w], [-l * .46, 28], [-l * .5, 66 - w], [-l * .2, 30], [4, 18]]; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = T.INK; c.fill(); });
  // ---------- Umrisse auf dem Laken ----------
  // Prinz: heb 0..1 (Gabel hoch, weit vor dem Koerper), mund 0..1 (Frikadelle am Mund), kau: kaut, biss: abgebissen
  const GABEL = { p: 'e9b_gabel', y: 4 };
  const prinz = (t, o = {}) => { const { heb = 0, mund = 0, tief = 0, biss = 0, kau = 0, x = PX, ...q } = o, a = [0, lerp(.92, -.12, heb), lerp(.2, 1.0, heb)], b = [0, .52, .84], tf = [0, .98, .8], u = [0, 1, 2].map(i => lerp(lerp(a[i], b[i], mund), tf[i], tief)), nick = kau * Math.sin(t * 12);
    return { wer: 'prinz', x, arms: { L: [.34, .72, 'fist', 0, 'back', undefined, -.45], R: [u[0], u[1], 'grip', 0, 'front', undefined, u[2]] }, pitch: lerp(-.12, 0, mund) + kau * .1 + .32 * nick, tilt: 5.5 * nick, squash: .02 * nick, lean: lerp(-3 * heb, 3, mund), ...(heb > .02 ? { frikadelle: { ...GABEL, s: 1.15, rot: lerp(lerp(lerp(165, 16, heb), -4, mund), 34, tief), biss } } : {}), ...q }; };
  const drache = (t, o = {}) => { const { auf = 0, spuckt = 0, x = DX, ...q } = o, w = o.still ? 0 : Math.sin(t * 5) * .05; return { wer: 'drache', x, s: 1 + .03 * auf, lean: -7 * auf, arms: { L: [.12, lerp(lerp(.35, -.55 + w, auf), .62, spuckt), 'open', 0, 'front', undefined, .85], R: [.12, lerp(lerp(.45, -.25 - w, auf), .8, spuckt), 'open', 0, 'front', undefined, lerp(.92, .7, spuckt)] }, ...q }; };
  const uhr = (k, txt, P, t0) => k.screen(c => { const u = k.t - t0; if (u < 0 || u > 1.4) return; const q = k.p3(...P); c.globalAlpha = Math.min(clamp(u / .17), clamp((1.4 - u) / .17)); c.translate(q.x, q.y); c.font = '68px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 22; c.strokeStyle = '#ffffff'; c.strokeText(txt, 0, 0); c.fillStyle = '#2b46c8'; c.fillText(txt, 0, 0); });

  // ---------- Publikum ----------
  const GAST = ['m3', 'mit2', 'm9', 'frau', 'mit5', 'm14', 'mama', 'm17', 'mit7', 'm20', 'm6', 'mit4', 'm11'], DUNKEL = { ton: 'rgb(122,92,104)', noblink: true };
  const reihe = k => { for (const [i, x] of [-2.4, -1.2, 0, 1.2, 2.4].entries()) H.A(k, GAST[i], [x, -.42, x ? -.42 : -.62], 90, { ...DUNKEL, legs: 'sit', seat: 150, tilt: 3 * Math.sin(k.t * .9 + i * 2), schatten: 0 }); };
  const saal = k => { let n = 0; for (const [j, y] of [-.42, -1.42, -2.42].entries()) for (let i = 0; i < 5; i++) { const x = -3 + i * 1.2 + (j % 2) * .6; n++; if (y < -1 && x > -1.5 || x > .2) continue; H.sitz(k, GAST[(n * 4) % GAST.length], { welt: [x, y], blick: 82, z: .46 }, { ...DUNKEL, tilt: 3 * Math.sin(k.t + n) }); } };
  const hinterlicht = { licht: [.03, .02, '#ffe2a0', .5] };

  // 1 Dunkler Saal, leuchtendes Laken
  Z(1, 'AU.v_saal', k => { saal(k); }, { weg: [0, .8, 'lin'], mood: 'gross' });
  // 2 Brandt haelt die Hand vor die Lampe
  Z([1, 'Lampe'], 'AU.v_hinten', k => {
    H.laken(k, [{ wer: 'hund', x: -.25, s: .85 }], { quad: HINTEN });
    H.A(k, 'brandt', [.25, 2.3], 98, { kopf: [[0, 0], [.7, 0], [1.15, 42]], arms: { L: RUHE, R: F(0, .02 + .02 * Math.sin(k.t * 9), 1, 'peace') }, emo: 'proud', look: [.1, 0], ...hinterlicht }); k.sfx('click', .12, .3);
  }, { weg: [0, .6, 'lin'] });
  // 3 Hund, dann die ganze Kappe
  Z([1, 'Schattentheater'], 'AU.v_laken', k => {
    const a = k.d * .52, u = io((k.t - a) / .3); H.laken(k, [{ wer: 'hund', x: lerp(-.1, -.5, u) }, ...(u > 0 ? [{ wer: 'kappe', x: lerp(2.6, .55, u) }] : [])]); reihe(k);
  }, { weg: .5 });

  // 4 Das ist eine ganz schlechte Idee
  Z(2, 'AU.v_hinten', k => {
    H.laken(k, [prinz(k.t, { x: -.42, s: .78 })], { quad: HINTEN });
    H.du(k, DU, -92, { emo: 'worried', kopf: [[0, 0], [k.d * .55, 0], [k.d * .55 + .35, -26]], look: [.5, .1], pitch: 0, arms: { L: RUHE, R: [.25, .55, 'grip', 0, 'front', undefined, .5] }, schwert: { s: 1.35, rot: 28 }, ...hinterlicht });
  }, { weg: .5 });
  // 5 Jule ist der Drache
  Z(3, 'AU.v_hinten', k => {
    H.laken(k, [drache(k.t, { x: -.32, s: .82, auf: .5 })], { quad: HINTEN });
    H.jule(k, [.15, 2.35], 176, { noblink: true, emo: [[0, 'determined'], [.8, 'strain']], arms: { L: [.55, -.3 + .05 * Math.sin(k.t * 6), 'open', 0, 'front', undefined, .5], R: [.55, -.3 - .05 * Math.sin(k.t * 6), 'open', 0, 'front', undefined, .5] }, squash: [[0, 0], [.35, -.03], [.6, .03], [.8, 0]], ...hinterlicht });
    k.fx('dust', { x: k.p3(-.2, 2.3, 1.05).x, y: k.p3(-.2, 2.3, 1.05).y, t0: .6 });
  }, { weg: .5, cam: [900, 500, 1.15] });
  // 6 DU hebt das Schwert
  Z([3, 'Prinz'], 'AU.v_hinten', k => {
    const t0 = Math.max(.15, k.w('hebst')), u = io((k.t - t0) / .4); H.laken(k, [prinz(k.t, { x: -.74, s: .78 }), drache(k.t, { x: .5, s: .78 })], { quad: HINTEN });
    H.jule(k, JULE, 180, { emo: 'determined', arms: { L: [.55, -.3, 'open', 0, 'front', undefined, .5], R: [.55, -.3, 'open', 0, 'front', undefined, .5] }, ...hinterlicht });
    H.du(k, DU, -112, { emo: 'determined', look: [.4, -.2], pitch: -.15 * u, arms: { R: [.05, .72, 'fist', 0, 'back', undefined, -.4], L: [.12, lerp(.6, -.35, u), 'grip', 0, 'front', undefined, lerp(.6, .95, u)] }, hold: { L: H.halt('duprinz', 'e9_schwert', { s: 1.45, rot: lerp(50, 14, u) }) }, ...hinterlicht }); k.sfx('swish', t0, .3);
  }, { weg: [0, .5, 'lin'] });

  // 7 Auf dem Laken hebt der Prinz eine Frikadelle
  Z(4, 'AU.v_laken', k => {
    const t0 = Math.max(.2, k.w('hebt') - .1), u = io((k.t - t0) / .4); H.laken(k, [prinz(k.t, { heb: Math.max(.03, u) }), drache(k.t)]); reihe(k);
    uhr(k, '19:20', [-1.5, 1.38, 2.17], t0 + .3); k.sfx('plopp', t0 + .35, .3);
  }, { weg: .5, mood: 'froehlich', cam: [900, 500, 1.06] });
  // 8 Der Drache bruellt
  Z(5, 'AU.v_laken', k => { const u = io((k.t - .15) / .45); H.laken(k, [prinz(k.t, { heb: 1 }), drache(k.t, { auf: u })]); reihe(k); k.shake(.4, .5, 4); k.sfx('rumble', .25, .3); }, { weg: .5, cam: [1080, 500, 1.18] });
  // 9 Der Prinz beisst ab
  Z([5, 'Prinz'], 'AU.v_laken', k => {
    const b = Math.max(.35, k.w('beißt') + .1), u = io((k.t - b + .3) / .3), v = io((k.t - b - .22) / .3); H.laken(k, [prinz(k.t, { heb: 1, mund: u, tief: v, biss: k.t > b + .1 ? 1 : 0, kau: v }), drache(k.t, { auf: .85, still: 1 })]); reihe(k); k.sfx('munch', b + .08, .35);
  }, { weg: .5, cam: [820, 480, 1.18] });
  // 10 Feuer aus Papier
  Z([5, 'Drache', 2], 'AU.v_saal', k => {
    const f = Math.max(.3, k.w('Feuer') - .1), u = io((k.t - f) / .22); H.laken(k, [prinz(k.t, { heb: 1, mund: 1, tief: 1, biss: 1, kau: 1 }), drache(k.t, { auf: .8, spuckt: io((k.t - .1) / .3), pitch: -.1 }), { wer: 'feuer9b', x: .47, l: 1.02 * u, w: 18 }]); saal(k); k.sfx('whoosh2', f, .35);
  }, { weg: [.5, 1, 'lin'], cam: [960, 470, 1.12] });
  // 11 Der Prinz kaut
  Z([5, 'Prinz', 2], 'AU.v_laken', k => { H.laken(k, [prinz(k.t, { heb: 1, mund: 1, tief: 1, biss: 1, kau: 1 }), drache(k.t, { auf: .8, still: 1 })]); reihe(k); k.sfx('munch', .2, .3); k.sfx('munch', .8, .25); }, { weg: .5, cam: [900, 500, 1.1] });
  // 12 Lass dir Zeit, Prinz
  Z(6, 'AU.v_hinten', k => {
    H.laken(k, [drache(k.t, { x: .6, s: .78, arms: { L: RUHE, R: RUHE } }), prinz(k.t, { x: -.42, s: .82, heb: 1, mund: 1, tief: 1, biss: 1, kau: 1 })], { quad: HINTEN });
    H.jule(k, [.15, 2.35], 172, { noblink: true, emo: 'tired', kopf: [[0, 0], [.4, 0], [.8, 12]], arms: { L: RUHE, R: [.6, lerp(.1, .5, io((k.t - .2) / .9)), 'relax', 0, 'front', undefined, .3] }, ...hinterlicht });
  }, { weg: .5, cam: [900, 500, 1.15] });

  // ---------- Buffet ----------
  const HAUT = '#e9b48a';
  const GX = -155, GY = 54, GS = 1.014; // Gast so verschoben, dass beide Haende im Wechselmoment aufeinander liegen, Gabel gleich gross
  const TISCH = [1.0, -.05], zeit = k => H.zeiger(k, [3.69, .5, 1.95], 7, 20, .19, { breit2: .8 });
  // 13 Eine Stunde spaeter, am Buffet
  Z(7, 'AU.b_tisch', k => { zeit(k); H.du(k, TISCH, [[0, 60], [.5, 60], [1.3, -95]], { arms: 'down' }); }, { weg: [0, .5, 'lin'], mood: 'gemuetlich' });
  // 14 Jemand drueckt DU eine Frikadelle in die Hand
  Z([7, 'drückt'], 'AU.b_tisch', k => {
    zeit(k); const g = Math.max(.45, k.w('Frikadelle')), u = io((k.t - .1) / (g - .1)), v = io((k.t - g - .15) / .4), an = k.t >= g;
    H.A(k, 'm17', [1.86, -.76], 141, { extra: { outfit: 'shirt' }, noblink: true, emo: 'smile', arms: { L: RUHE, R: [0, lerp(.62, .8, v), 'grip', 0, 'front', undefined, lerp(.95, .4, v)] }, dx: lerp(820, GX, u) + 900 * io((k.t - g - .3) / .6), ...(an ? {} : { frikadelle: { ...GABEL, s: .95 * GS, rot: 16 } }), kontakt: 0, dy: GY });
    H.du(k, TISCH, -42, { look: [[0, .5, .5], [g, .5, .3]], arms: { L: RUHE, R: [0, lerp(.62, .25, u), 'grip', 0, 'front', undefined, lerp(.3, 1, u)] }, ...(an ? { frikadelle: { ...GABEL, s: .95, rot: 20 + 6 * v } } : {}) });
  }, { weg: .5, cam: [1010, 520, 1.1] });
  // 15 DU hebt sie hoch, genau wie das Schwert
  Z([7, '=Du'], 'AU.b_tisch', k => {
    zeit(k); const t0 = Math.max(.06, k.w('hebst') - .04), u = io((k.t - t0) / .22), du = H.du(k, TISCH, -42, { emo: 'determined', look: [.4, 0], pitch: -.12 * u, arms: { L: [.2 - .15 * u, .93 - .2 * u, 'fist', 0, 'back', undefined, -.4 * u], R: [0, lerp(.25, -.12, u), 'grip', 0, 'front', undefined, 1] }, frikadelle: { ...GABEL, s: .95, rot: lerp(26, 14, u) } }); H.einrasten(k, du, Math.max(.2, Math.min(t0 + .22, k.d - .86)));
  }, { weg: .5, cam: [960, 500, 1.1] });
  // 16 beisst ab, merkt es
  Z([7, 'beißt'], 'AU.b_tisch', k => {
    zeit(k); const b = k.d * .24, u = io(k.t / b), m = k.t > b, s = k.d * .5, auf = k.t < b ? io((k.t - b * .45) / (b * .4)) : 1 - io((k.t - b - .03) / .09), kaut = m ? 1 - io((k.t - s + .06) / .08) : 0;
    const kopf = c => { if (auf > .03) { c.save(); c.beginPath(); c.arc(0, 0, 146, 0, 7); c.clip(); c.beginPath(); ell(98, 80, 42, 15)(c); c.fillStyle = HAUT; c.fill(); c.beginPath(); ell(132, 78, 34 * (.5 + .5 * auf), 27 * auf)(c); c.fillStyle = '#6b1230'; c.fill(); c.lineWidth = 7; c.strokeStyle = T.INK; c.stroke(); c.restore(); } if (m && auf < .5) { const q = 1 + .07 * Math.sin(k.t * 24) * kaut; c.save(); c.translate(84, 84); c.scale(q, 2 - q); c.beginPath(); ell(0, 0, 50, 42)(c); c.fillStyle = HAUT; c.fill(); c.beginPath(); c.arc(-4, 2, 44, .25, 2.4); c.lineWidth = 6; c.strokeStyle = T.INK; c.stroke(); c.beginPath(); ell(8, -10, 20, 12)(c); c.fillStyle = 'rgba(240,120,100,.35)'; c.fill(); c.restore(); } };
    H.du(k, TISCH, -42, { overHead: kopf, emo: [[0, 'neutral'], [s, 'awkward']], look: [[0, .3, 0], [s, .3, 0], [s + .12, -.4, .1]], kopf: [[0, 0], [s + .05, 0], [s + .35, -20]], pitch: .14 * Math.sin(k.t * 24) * kaut, arms: { L: RUHE, R: [0, lerp(-.12, .5, u) + (m ? .22 * io((k.t - b - .05) / .25) : 0), 'grip', 0, 'front', undefined, lerp(1, .84, u)] }, frikadelle: { ...GABEL, s: .95, rot: lerp(14, -4, u) + (m ? 20 * io((k.t - b - .05) / .25) : 0), biss: m ? 1 : 0 }, noblink: true }); k.sfx('munch', b, .4);
  }, { weg: .5, cam: [980, 440, 1.2] });

  // 17 bis 19 Der ganze Saal
  const HINTERDU = (x, y) => { const K = [2.55, 1.63], a = Math.atan2(y - K[1], x - K[0]), b = Math.atan2(-.2 - K[1], .72 - K[0]); return Math.abs(a - b) < .13; }; // Blick frei: niemand direkt hinter DUs Kopf
  const PL = []; for (const [j, y] of [-.42, -1.42, -2.42].entries()) for (let i = 0; i < 5; i++) { const x = -3 + i * 1.2 + (j % 2) * .6; if (j === 0 && x > -.7 || HINTERDU(x, y)) continue; PL.push([x, y, GAST[PL.length % GAST.length]]); }
  // alle stehen, holen kurz Luft (ein Stueck hoch) und sinken gemeinsam auf die Stuehle
  const alle = (k, t0, o = {}) => { for (const [i, [x, y, n]] of PL.entries()) H.A(k, n, [[0, x, y + .3], [t0, x, y + .3], [t0 + .4, x, y, 'io']], undefined, { zu: [.7, -.2], look: [0, 0], emo: ['neutral', 'curious', 'neutral', 'surprised'][i % 4], noblink: true, legs: t0 < 0 ? 'sit' : [[0, 'stand'], [t0 + .08, 'sit']], seat: H.sitzhoehe(n, .36), dy: t0 < 0 ? 0 : [[0, 0], [t0 - .02, 0], [t0 + .1, -26, 'out'], [t0 + .42, 14, 'in'], [t0 + .6, 0, 'out']], squash: t0 < 0 ? 0 : [[0, 0], [t0 + .4, 0], [t0 + .48, .05, 'out'], [t0 + .7, 0]], arms: { L: F(-.06, .56, .6, 'grip'), R: F(-.06, .56, .6, 'grip') }, hold: { R: H.halt(n, 'e9_teller', { was: i % 3 ? 'frikadellen' : '', x: -10, y: -14, s: .9 }) }, ...(o.je ? o.je(i) : {}) }); };
  const DUS = [.72, -.2], duS = (k, o = {}) => H.du(k, DUS, 62, { emo: 'awkward', noblink: true, look: [0, .2], pitch: .05, arms: { L: RUHE, R: [.95, .12, 'grip', 0, 'front', undefined, .3] }, frikadelle: { ...GABEL, s: .95, biss: 1, rot: 24 }, ...o });
  Z(8, 'AU.b_saal', k => { alle(k, 1e3); duS(k, { look: [[0, 0, .2], [.7, 0, .2], [.85, .7, 0]] }); }, { weg: .5, mood: 'keine' });
  Z([8, 'Und'], 'AU.b_saal', k => { const t0 = Math.max(.15, k.w('setzt')); alle(k, t0); duS(k, { look: [.7, 0] }); k.sfx('creak', t0, .2); k.sfx('thud', t0 + .22, .2); }, { weg: .5 });
  Z(9, 'AU.b_saal', k => { alle(k, -9, { je: i => ({ emo: ['smile', 'happy', 'neutral'][i % 3] }) }); const s = k.le(9) + .35; H.A(k, 'brandt', [[0, -1.75, .8], [.42, -.75, .15, 'out']], [[0, -30], [.3, -30], [.6, 28]], { emo: 'joy', legs: [[0, 'run'], [.42, 'stand']], arms: [[0, 'run'], [.4, 'up']] }); duS(k, { emo: [[0, 'awkward'], [s, 'neutral']], squash: [[0, 0], [s, 0], [s + .12, .03], [s + .3, 0]], look: [[0, .7, 0], [s - .1, .7, 0], [s, 0, .3]] }); k.sfx('applause', .35, .25); }, { weg: [.5, .9, 'lin'] });
};
