// Kapitel 22, zweite Haelfte: Zeile 21 bis 38. Wer hat angefangen, der Kinderwagen, "Woanders.", "Du nicht.", "Dann darf ich wieder.", die Ente.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H, T), { F } = H, { P, clamp } = T, { createCanvas } = require('@napi-rs/canvas');
  const { EMO } = require('../../engine/rig.js');
  const cast = require('../cast.js'), lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  // Zeiger auf Schulhaus und Kirchturm: heute kurz nach drei, hinter der Stange mitten in der Stunde
  const UHRZEIT = { b: [15, 5], stange: [14, 36], wiese: [14, 36], standnah: [14, 0] };
  const Z = (at, f, fn, o) => H.Z(at, f, k => { if (/^FW/.test(f)) D.turmuhr(k, at[0] === 34 || at === 34 ? [14, 2] : UHRZEIT[f.slice(3)] || UHRZEIT.b); fn(k); }, o);
  const RUHE = [.18, .93, 'relax'], ENGER = [960, 540, 1.15];
  const HINTERSTANGE = 'wiebkeschuerze';   // dieselbe Fassung wie H.wiebke in 18 bis 20

  // ---------- Das Foto aus 02, in Bewegung ----------
  // Maedchen (und Mamas Arm) laufen ueber das Foto: gleiche Farben, gleicher Boden wie e9_foto. kx, ky = Fuesse in Fotopunkten (1240 x 860), g = Groesse
  // etwas laengere Beine, kuerzere Arme als die Kleinkind-Vorlage: sonst haengen die Haende unter den Schuhen
  const KIND = { leg: 104, arm: [42, 38] }, ARMKIND = [.2, .86, 'relax'];
  P.reg('d22_kind', (c, o, t) => { const u = createCanvas(1240, 860), x = u.getContext('2d'); x.save(); x.globalAlpha = .25; x.fillStyle = 'rgb(90,60,30)'; x.beginPath(); x.ellipse(o.kx, o.ky, 86 * o.g, 13 * o.g, 0, 0, 7); x.fill(); x.restore();
    x.save(); x.translate(o.kx, o.ky); H.figur(x, 'wiebke5', { dreh: o.dreh, emo: o.emo || 'neutral', legs: o.geht ? 'walk' : 'stand', crouch: 1.7 * (o.tief || 0), lean: -14 * (o.tief || 0), freq: 1.9, pitch: o.pitch || 0, look: o.look || [0, 0], sp: { dims: o.sitzt ? { ...KIND, leg: 150 } : KIND }, arms: o.arms || { L: ARMKIND, R: o.uhr ? F(-.02, .34, .66) : ARMKIND }, ...(o.sitzt ? { legs: 'sitfloor' } : {}), ...(o.uhr ? { held: { R: { draw: c2 => { c2.save(); c2.translate(0, -26); const z = 1.9 * 1.12 * 400 / 400 / o.g; c2.scale(z, z); P.draw(c2, 'e9_eieruhr', { rest: o.rest, klingelt: o.klingelt }, t); c2.restore(); } } } } : {}) }, o.g, t); x.restore();
    if (o.arm !== undefined && o.arm < 1) { const hx = lerp(o.kx + 70 * o.g, 1500, o.arm), hy = o.ky - 138 * o.g; x.save(); x.translate(hx, hy); H.zug(x, q => { q.moveTo(6, 0); q.quadraticCurveTo(200, -10, 640, -110); }, 74, cast.mama.top || '#e08a5a', 11); T.shape(x, T.smooth([[-68, -30], [-20, -48], [30, -34], [30, 34], [-22, 42], [-62, 24]]), cast.mama.skin, { lw: 11, shW: 20 }); for (let i = 0; i < 3; i++) T.line(x, [[-60, -14 + i * 16], [-26, -12 + i * 15]], 5); x.restore(); }
    const f = createCanvas(1240, 860), y = f.getContext('2d'); y.drawImage(u, 0, 0); y.globalCompositeOperation = 'color'; y.globalAlpha = .62; y.fillStyle = '#c98f5a'; y.fillRect(0, 0, 1240, 860); y.globalAlpha = 1; y.globalCompositeOperation = 'multiply'; y.fillStyle = '#f7e2b8'; y.fillRect(0, 0, 1240, 860); y.globalCompositeOperation = 'destination-in'; y.drawImage(u, 0, 0); c.drawImage(f, -620, -430); });
  // Der winzige Schatten aus dem Wagen (22, 40, 122 wie ueberall), a = Deckkraft
  P.reg('d22_babyschatten', (c, o, t) => { if (o.a < .01) return; const v = createCanvas(520, 420), g = v.getContext('2d'), w = Math.sin(t * 8) * 12; g.fillStyle = g.strokeStyle = 'rgb(22,40,122)'; g.lineCap = 'round'; g.translate(260, 400);
    const st = (b, ...q) => { g.beginPath(); q.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.lineWidth = b; g.lineJoin = 'round'; g.stroke(); }, e = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    e(0, -100, 58, 66); st(38, [-26, -60], [-46, -14]); st(38, [26, -60], [46, -14]); st(30, [-40, -128], [-96, -150 - w], [-128, -214 - w]); st(30, [40, -128], [96, -150 + w], [128, -214 + w]); e(0, -236, 88, 82); e(-88, -230, 18, 24); e(88, -230, 18, 24);
    // liegt flach auf dem Boden, Fuesse unter dem Wagen, Kopf von der Sonne weg (nach links vorn)
    c.save(); c.globalAlpha *= .68 * o.a; c.translate(405 - 620, 788 - 430); c.transform(.2, .4, .98, -.06, 0, 0); c.drawImage(v, -260, -400); c.restore(); });
  const kind = (k, o = {}) => H.voll(k, 'd22_kind', { x: 960, y: 540, s: 1.16, rot: -1, kx: 985, ky: 760, g: 1.3, dreh: -62, ...o });
  const foto = (k, o = {}) => H.voll(k, 'e9_foto', { x: 960, y: 540, s: 1.16, rot: -1, ...o });

  // ---------- Die beiden auf der Kante ----------
  // DU sieht Wiebke ins Gesicht, Wiebke ins Gras. In b_du und b_wiebke ist die vordere Person nur Anschnitt
  // Wiebkes Kopf -9: der Zopf ist so in b_zwei immer zu sehen (cast.js laesst ihn weg, wenn sie zu gerade in die Kamera schaut)
  const ZWEI = { du: { blick: 72, kopf: -42, look: [-.4, -.35], pitch: -.12 }, wiebke: { blick: 90, kopf: -9, look: [.1, .5], pitch: .12, emo: 'deadpan' } };
  const NDU = { du: { blick: 65, kopf: -45, look: [-.4, -.4], pitch: -.2 }, wiebke: { weich: 3, x: .82, talk: false, look: [.1, .4], emo: 'deadpan' } }, NW = { du: { weich: 3, x: -.8, blick: 62, kopf: -45, look: [-.4, -.3] }, wiebke: { emo: 'deadpan', kopf: 12, look: [.05, .35], pitch: -.12 } };
  const mit = basis => (k, o = {}) => D.paar22(k, { ...o, du: { ...basis.du, ...(o.du || {}) }, wiebke: { ...basis.wiebke, ...(o.wiebke || {}) } });
  const zwei = mit(ZWEI), nahdu = mit(NDU), nahw = mit(NW), CD = [1130, 560, 1.15], CW = [850, 560, 1.1];
  // Eigene kleine Regungen (Augen, Brauen, Mund), nur in diesem Kapitel benutzt
  Object.assign(EMO, { d22_horcht: { eyes: 'open', brow: [7, 9], mouth: 'flat' }, d22_klein: { eyes: 'open', brow: [6, 18], mouth: 'small' }, d22_merkt: { eyes: 'open', brow: [16, 8], mouth: 'small' }, d22_trocken: { eyes: 'half', brow: [-2, 0], mouth: 'eigen', lid: .15 }, d22_froh: { eyes: 'half', brow: [7, 0], mouth: 'eigen' }, d22_wuerde: { eyes: 'half', brow: [5, 0], mouth: 'flat' } });
  // Ein Mundwinkel (im Bild rechts) geht um u Einheiten hoch, sonst bleibt der Mund gerade
  const winkel = u => ({ emo: 'd22_trocken', extra: { mundteil: (g, typ, talk) => { if (talk > .06) return; T.line(g, [[-19, 4], [6, 4], [15, 4 - u * .5], [21, 4 - u]], 9); } } });
  const UHRHAND = q => ({ uhr: 0, wiebke: { arms: { L: F(-.1, .2, .72), R: F(-.2, .2, .72) }, hold: { R: H.halt('wiebke', 'e9_eieruhr', { rest: 0, s: 1.9, y: -46 }) }, ...q, extra: { streifen: 0, ...(q.extra || {}) } } });   // Wiebke hat die Uhr in der Hand (der Aermelfleck laege sonst auf den Fingern)

  // ---------- 21 / 22 Im Kreis ----------
  // armR(i.aR, i) setzt Ellenbogen (k) und Hand (h) der im Bild rechten Hand selbst; laeuft vor dem Malen der Figur, die Jacke bleibt darueber
  const mitArm = (n, armR, fn) => { const alt = cast[n].koerperteil; cast[n].koerperteil = (c, wo, i) => { if (wo === 'hinten') { armR(i.aR, i); i.aR.ang = Math.atan2(i.aR.h[1] - i.aR.k[1], i.aR.h[0] - i.aR.k[0]); i.aR.eb = 'vorn'; } if (alt) alt(c, wo, i); }; try { fn(); } finally { cast[n].koerperteil = alt; } };
  // DUs Finger malt einen Kreis in die Luft: u in Umdrehungen. Der Unterarm bleibt aufrecht, der Kreis liegt rechts neben dem Kopf frei vor der Wiese
  const kreis = (k, u, o) => mitArm('du', a => { const w = u * 2 * Math.PI, x = 50 * Math.sin(w), y = -50 * Math.cos(w); a.h = [a.s[0] + 212 + x, a.s[1] - 48 + y]; a.k = [a.s[0] + 188 + x * .35, a.s[1] + 50 + y * .3]; }, () => zwei(k, o));
  const ZEIGT = { L: F(-.02, .74, .5, 'relax'), R: [.76, -.3, 'pointup', 0, 'front', undefined, .1] };
  Z(21, 'FW.b_zwei', k => { const e = D.at(k, 21, 'kamst') + .25; kreis(k, k.kf([[0, 0], [.25, 0], [e, 1, 'io']]), { du: { arms: ZEIGT, emo: 'think' } }); }, { weg: [0, .45, 'lin'], mood: 'gemuetlich' });
  Z([21, 'kamst', 2], 'FW.b_zwei', k => { const e = D.at(k, 21, 'war', 2); kreis(k, k.kf([[0, 1], [.05, 1], [e, 0, 'io']]), { du: { arms: ZEIGT, emo: [[0, 'think'], [e, 'confused']], noblink: k.t > e }, wiebke: { look: [[0, .1, .5], [e, .1, .5], [e + .2, -.5, .1]] } }); }, { weg: .45, cam: [900, 520, 1.12] });
  Z([21, 'Wer'], 'FW.b_ente', k => { zwei(k, { ente: { kopf: [[0, 0], [.35, 0], [1.5, 78, 'io']] } }); }, { weg: .5, cam: [960, 580, 1.15] });
  Z(22, 'FW.b_wiebke', k => { nahw(k, { wiebke: { noblink: true } }); }, { weg: .4, cam: CW });

  // ---------- 23 / 24 Kinderwagen ----------
  // Der winzige blaue Schatten neben dem Wagen flackert und ist weg
  H.bild([23], k => { const t = k.w('weg'); k.sfx('spark', t, .07); foto(k, { schatten: 0 }); H.voll(k, 'd22_babyschatten', { x: 960, y: 540, s: 1.16, rot: -1, a: H.wackel(t) }); }, { grund: 'creme', cam: [[0, 760, 640, 1.22], [4, 730, 660, 1.36, 'lin']] });
  // Wiebke, fuenf, sieht auf die leere Stelle
  H.bild([23, 'fünf'], k => { foto(k, { schatten: 0 }); kind(k, { pitch: .4, look: [-.4, .8], emo: 'think' }); }, { grund: 'creme', cam: [[0, 960, 560, 1.05], [3, 940, 565, 1.09, 'lin']] });
  Z([23, 'suchen'], 'FW.b_wiebke', k => { const z = { L: F(-.02, .74, .5, 'relax'), R: F(-.02, .74, .5, 'relax') }; nahw(k, { wiebke: { arms: [[0, z], [.15, { ...z, L: [.62, .12, 'palm', 0, 'front', undefined, .35] }], [.75, z]], tilt: [[0, 0], [.15, 0], [.4, -5], [.75, -5], [1.05, 0]] } }); }, { weg: .4, cam: CW });
  // Eine Stunde sitzen
  H.bild(24, k => { const e = D.at(k, 24, 'geklingelt'); for (let i = 0; i * .5 < k.d - .1; i++) k.sfx('tick', i * .5, .08); foto(k, { schatten: 0 }); kind(k, { sitzt: 1, uhr: 1, dreh: -66, g: 1.5, kx: 1012, ky: 772, rest: [[0, 60], [.5, 60], [e, 0, 'lin']], emo: 'neutral', look: [[0, -.2, .5], [e * .6, -.2, .5], [e * .6 + .2, -.5, -.1]], arms: { L: F(0, .5, .5), R: F(0, .5, .5) } }); }, { grund: 'creme', cam: [[0, 960, 560, 1.05], [3.4, 1000, 580, 1.12, 'lin']] });
  H.bild([24, 'geklingelt'], k => { H.eieruhr(k, .05, 'ding', { vol: .14 }); foto(k, { schatten: 0 }); const u = k.kf([[0, 0], [.12, 0], [.5, 1, 'out']]); kind(k, { uhr: 1, rest: 0, klingelt: k.t < .8, ky: 760, tief: 1 - u, emo: 'curious', look: k.t < .7 ? [0, .5] : [.2, -.1] }); }, { grund: 'creme', cam: ENGER });
  // Mamas Arm schiebt sie vor den Wagen
  H.bild([24, 'Stell'], k => { const a = .55, b = Math.max(a + .5, D.at(k, 24, 'Sonne') - .3), u = gl((k.t - a) / (b - a)); foto(k, { schatten: 0 });
    kind(k, { uhr: 1, rest: 0, kx: lerp(985, 650, u), ky: lerp(760, 846, u), g: lerp(1.3, 1.46, u), dreh: k.kf([[0, -62], [a, -62], [a + .3, -88], [b - .1, -100], [b + .2, -180]]), geht: k.t > a && k.t < b, arm: 1 - gl((k.t - .05) / .45) });
  }, { grund: 'creme', cam: [960, 550, 1.05] });
  // Klick: das Foto aus 02
  H.bild([24, 'Sonne'], k => { k.sfx('shutter', 0, .4); k.flash(0); foto(k, { wiebke: 'vorn', knapp: 1 }); /* genau das Foto aus Kapitel 02 (Fassung Teil A), so gewollt */ }, { grund: 'creme', cam: [[0, 960, 550, 1.02], [2, 960, 556, 1.06, 'lin']] });


  // ---------- 25 bis 28 ----------
  Z(25, 'FW.b_wiebke', k => { nahw(k, { wiebke: { look: [[0, .15, .35], [.9, .15, .35], [1.1, .3, .1]] } }); }, { weg: [.2, .6, 'lin'], cam: CW });
  Z([25, 'weggehen'], 'FW.b_du', k => { nahdu(k, { wiebke: { x: .92 }, du: { emo: 'd22_horcht', noblink: true } }); }, { weg: [.1, .3, 'lin'], cam: [1070, 555, 1.08] });
  Z(26, 'FW.b_du', k => { const m = k.w('Am'); nahdu(k, { du: { emo: 'd22_klein', look: [[0, -.4, -.4], [m - .15, -.4, -.4], [m + .1, -.1, .5]], pitch: [[0, -.2], [m - .15, -.2], [m + .15, .1]] } }); }, { weg: .4, mood: 'keine', cam: [1120, 530, 1.2] });
  // DU zupft am Jackenaermel
  Z(27, 'FW.b_zwei', k => { const w = Math.max(0, Math.sin(k.t * 7)) * .07; zwei(k, { du: { emo: 'd22_horcht', look: [[0, -.1, .6], [.9, -.1, .6], [1.15, -.4, -.4]], pitch: [[0, .15], [.9, .15], [1.2, -.2]], arms: { L: F(-.2, .52 - w, .6, 'grip'), R: F(-.05, .6, .55, 'relax') } } }); }, { weg: [.1, .3, 'lin'] });   // Groessensprung nach der Nahaufnahme von 26: beide ganz im Bild
  Z(28, 'FW.b_wiebke', k => { nahw(k, { wiebke: { noblink: true } }); }, { weg: .5, cam: [850, 540, 1.18] });

  // ---------- 29 bis 31 Hinter der Fahnenstange ----------
  Z(29, 'FW.b_zwei', k => { const z = F(-.02, .74, .5, 'relax'); zwei(k, { wiebke: { look: [.1, .1], arms: [[0, { L: z, R: z }], [.2, { L: [.52, -.2, 'thumb', 25, 'front', undefined, .05], R: z }]] } }); }, { weg: [.45, .7, 'lin'], cam: [880, 520, 1.15] });
  const STAND = [12.19, 5.37];
  Z([29, 'Fahnenstange'], 'FW.stange', k => { k.sfx('flap', .1, .15);
    H.wiebke(k, STAND, 212, { n: HINTERSTANGE, talk: false, noblink: true, emo: 'deadpan', arms: H.TASCHEN, look: [[0, 0, 0], [.3, 0, 0], [.5, -.5, 0], [.85, -.5, 0], [1.05, .5, 0]] });
  }, { weg: .5, cam: [[0, 960, 540, 1], [2, 960, 552, 1.05, 'lin']] });
  Z(30, 'FW.wiese', k => { const u = k.kf([[0, 0], [.1, 0], [.5, 1]]);
    H.wiebke(k, H.PL.FW.WIEBKE, 200, { n: HINTERSTANGE, talk: false, emo: 'deadpan', arms: H.TASCHEN, weich: lerp(4, 0, u) });
    k.prop('e9_teigschuessel', { welt: [-5.5, 6.42, 1.2], schatten: 0, weich: lerp(0, 3, u) });   // steht seit 13:58 dort (C.schuessel)
    H.jule(k, [-7.0, 3.75], -128, { talk: false, noblink: true, weich: lerp(0, 7, u) }); H.du(k, [-7.0, 2.15], 130, { weich: lerp(0, 7, u), talk: false });   // Plaetze wie in Kapitel 18 (getauscht)
  }, { weg: [.2, .5, 'lin'], cam: [1005, 450, 1.2] });

  Z(31, 'FW.b_wiebke', k => { nahw(k, { wiebke: { noblink: true, look: [[0, .3, .1], [.1, .3, .1], [.3, .15, .35]] } }); }, { weg: .5, cam: [850, 540, 1.18] });

  // ---------- 32 Freitag am Tisch ----------
  Z(32, 'KU.e2k3', k => { const S0 = [-.95, .12, -.72];
    H.schatten(k, [.72, .44, 0], { sonne: S0, dreh: 0, kraft: .78, legs: 'stand', arms: { L: [.5, .6, 'open'], R: [.5, .6, 'open'] }, weit: 5 });
    H.sitz(k, 'du', H.PL.KU.DU, { emo: 'happy' });
    H.sitz(k, 'wiebke', { welt: [1.98, 1.45], blick: -100, z: .46 }, { n: 'wiebkeweste', emo: 'deadpan', talk: false, look: [-.7, .8], kopf: -14 });
    k.prop('e9_teller', { welt: [2.22, 1.02], hoch: .77, was: 'toast', schatten: 0 });
  }, { weg: .5, mood: 'ruhig' });
  // Sie dreht am leeren Ring: eine Hand haelt die Uhr von unten, die andere liegt oben auf und dreht zweimal. Der Ring laeuft jedes Mal auf null zurueck
  Z([32, 'Schatten'], 'FW.b_wiebke', k => { const h = k.kf([[0, 0], [.2, 0], [.5, 1, 'io'], [.62, 1], [.8, 0, 'in'], [.95, 0], [1.25, 1, 'io']]); k.sfx('creak', .2, .1); k.sfx('creak', .95, .08);
    const u = UHRHAND({ look: [.05, .8], pitch: .2 }); u.wiebke.hold = { L: { ...H.halt('wiebke', 'e9_eieruhr', { rest: 15 * h, s: 2.3, y: -52, rot: -5 + 10 * h }), under: true } };
    const alt = cast.wiebke.koerperteil; cast.wiebke.koerperteil = (c, wo, i) => { if (wo === 'hinten') { const a = i.aR, b = i.aL; b.h = [b.h[0] - 12, b.h[1] + 24]; a.h = [b.h[0] - 12 + 26 * h, b.h[1] - 106]; a.k = [b.h[0] + 146, b.h[1] - 38]; a.ang = Math.atan2(a.h[1] - a.k[1], a.h[0] - a.k[0]); a.type = 'fist'; a.eb = 'vorn'; } if (alt) alt(c, wo, i); };
    try { nahw(k, u); } finally { cast.wiebke.koerperteil = alt; } }, { weg: [.3, .6, 'lin'], cam: CW });
  Z([32, 'gewackelt'], 'FW.b_du', k => { const w = k.t < .3 ? Math.max(0, Math.sin(k.t * 9)) * .06 : 0; nahdu(k, { uhr: 0, du: { emo: [[0, 'd22_horcht'], [.3, 'd22_merkt']], noblink: true, arms: { L: F(-.2, .52 - w, .6, 'grip'), R: F(-.05, .6, .55, 'relax') } } }); }, { weg: .5, cam: CD });

  // Holzloeffel (Ursprung am Griff, Laffe nach rechts, 400 = 1 m)
  P.reg('d22_kochloeffel', c => { T.line(c, [[-34, 0], [84, 0]], 24); T.line(c, [[-34, 0], [84, 0]], 13, '#c98f52'); T.shape(c, T.ell(104, 0, 30, 20), '#c98f52', { lw: 6, shW: 7 }); T.shape(c, T.smooth([[84, 2], [92, -16], [118, -18], [138, -2], [130, 18], [98, 20]]), '#f4dfae', { lw: 5, sh: false }); });
  // ---------- 33 Samstag, zwei Uhr ----------
  // Loeffel in der Luft, sie sieht ueber alle Koepfe. Der Loeffel faellt in den Teig
  Z(33, 'FW.standnah', k => { const t = .5, SCH = [-5.62, 6.12, 1.18]; k.sfx('plopp', t + .3, .35);
    const w = H.wiebke(k, [-5.2, 6.95], -135, { n: 'wiebkeschuerze', emo: 'd22_merkt', talk: false, noblink: true, look: [.2, -.35], arms: { L: RUHE, R: F(.45, .02, .7, k.t > t ? 'open' : 'grip') }, hold: k.t > t ? {} : { R: H.halt('wiebke', 'd22_kochloeffel', { rot: -50, s: 1.3 }) } });
    const u = clamp((k.t - t) / .3), z = k.p3(...SCH), h = w.handR, g = z.ppm / 400;
    k.prop('e9_teigschuessel', { welt: SCH, loeffel: u < 1 ? 0 : 1, schatten: 0 });
    // faellt vor der Rueckwand in den Teig: alles unter der Teigflaeche ist verdeckt. Endlage = Stiel wie bei loeffel: 1
    if (k.t > t && u < 1) k.draw(c => { c.save(); c.beginPath(); c.rect(-200, -200, 2400, z.y - 82 * g + 200); c.clip(); c.translate(lerp(h[0], z.x + 68 * g, u), lerp(h[1], z.y - 143 * g, u * u)); c.rotate((-50 + 182 * u) * Math.PI / 180); const q = lerp(w.ppm / 400, g, u) * 1.3; c.scale(q, q); P.draw(c, 'd22_kochloeffel', {}); c.restore(); });
    if (u >= 1 && k.t < t + .72) k.draw(c => { const q = k.t - t - .3; for (const [a, v] of [[-.75, 1.9], [-.2, 2.3], [.3, 2.05], [.8, 1.7]]) { const x = z.x + Math.sin(a) * q * 1.2 * z.ppm, vy = v * Math.cos(a) - 9.8 * q, y = z.y - (.23 + v * Math.cos(a) * q - 4.9 * q * q) * z.ppm; if (y > z.y - 60 * g) continue; c.save(); c.translate(x, y); c.rotate(Math.atan2(-vy, Math.sin(a) * 1.2) + Math.PI / 2); T.shape(c, T.smooth([[0, -.042 * z.ppm], [.024 * z.ppm, .012 * z.ppm], [0, .036 * z.ppm], [-.024 * z.ppm, .012 * z.ppm]]), '#f4dfae', { lw: 4, sh: false }); c.restore(); } });
  }, { weg: .5, off: -.35 });
  // Ein Mundwinkel, zwei Millimeter
  Z([33, 'endlich'], 'FW.b_wiebke', k => { nahw(k, UHRHAND({ look: [.2, .1], pitch: 0, noblink: true, ...winkel(k.kf([[0, 0], [k.le(33) + .12, 0], [k.le(33) + .4, 9, 'io']])) })); }, { weg: .5, cam: [850, 540, 1.18] });

  // ---------- 34 Noch eine Stunde ----------
  // Links haelt die Uhr von unten, rechts dreht oben zweimal (u = Drehung, zurueckgreifen ohne Uhr)
  Z(34, 'FW.stange', k => { k.sfx('creak', .15, .12); k.sfx('creak', .6, .1); const a = k.w('Stunde') - .1, d1 = k.kf([[0, 0], [.15, 0], [.4, 1]]), d2 = k.kf([[0, 0], [.6, 0], [.85, 1]]), zur = k.kf([[0, 0], [.42, 0], [.58, 1]]), h = d1 - zur + d2;
    H.wiebke(k, STAND, 212, { n: HINTERSTANGE, talk: false, noblink: true, emo: 'd22_wuerde', look: [[0, -.5, .8], [1, -.5, .8], [1.2, 0, 0]], crouch: [[0, .45], [a, .45], [a + .16, 0, 'out'], [a + .36, 0], [a + .5, .45, 'in']], dy: [[0, 0], [a, 0], [a + .16, -12, 'out'], [a + .36, -12], [a + .5, 0, 'in']],
      arms: { L: F(.42, .52, .42), R: F(-1.02 + .32 * h, .0 + .05 * h, .5, 'fist') }, extra: { streifen: 0 }, hold: { L: { ...H.halt('wiebke', 'e9_eieruhr', { rest: 14 * d1 + 14 * d2, s: 3.5, y: -52, rot: -15 + 30 * h }), under: true } } });
  }, { weg: .5, mood: 'keine', cam: [[0, 920, 762, 1.7], [2.5, 925, 758, 1.66, 'lin']] });
  // Sie stockt. Es ist Vorfreude
  Z([34, 'Dann'], 'FW.b_wiebke', k => { const e = k.w('ich') - .1; const u = k.kf([[0, 0], [e, 0], [e + .3, 1]]); nahw(k, UHRHAND({ ...winkel(7 * u), emo: [[0, 'd22_trocken'], [e, 'd22_froh']], noblink: true, look: [[0, .05, .3], [e - .1, .05, .3], [e + .1, -.7, 1.3]], pitch: [[0, -.12], [e - .1, -.12], [e + .25, .12]] })); }, { weg: .5, cam: [850, 540, 1.18] });

  // ---------- 35 bis 38 Eine Ente ----------
  // Die Ente schuettelt sich und trifft beide. Danach stellt Wiebke die Eieruhr neben sie ins Gras
  Z(35, 'FW.b_zwei', k => { const a = .12, b = .85; k.sfx('flap', a, .3); const g = k.w('Wasser'), lg = k.kf([[0, 1], [g - .45, 1], [g, 1.52], [g + .1, 1.52], [g + .5, 1]]), v = k.kf([[0, 0], [g - .45, 0], [g, 1], [g + .1, 1], [g + .5, 0]]), uh = { L: F(-.02 / lg, .74 / lg, .5 / lg, 'relax'), R: F(lerp(.14, .05, v), lerp(.7, 1, v), lerp(.55, .3, v)) }; zwei(k, { uhr: k.t < g ? 0 : 1, ente: { mode: k.t > a && k.t < b ? 'schuettel' : 'steht' }, du: { emo: [[0, 'neutral'], [.25, 'annoyed'], [1.3, 'neutral']], tilt: [[0, 0], [.2, 0], [.4, 7], [.9, 7], [1.2, 0]] }, wiebke: { arms: uh, extra: { dims: { ...cast.wiebke.dims, arm: [118 * lg, 110 * lg] } }, ...(k.t < g ? { hold: { R: H.halt('wiebke', 'e9_eieruhr', { rest: 0, s: lerp(1.8, 1.3, v), y: -38 }) } } : {}), look: [[0, .1, .5], [1.1, .1, .5], [1.3, .05, .9]] } });
    k.draw(c => { const t = k.t - a, p = k.p3(0, -.05, .22); if (t < 0 || t > 1.4) return; for (let i = 0; i < 46; i++) { const s = t - T.rnd(i) * .65; if (s < 0) continue; const w = (T.rnd(i + 40) * 2 - 1) * 1.5, v = .9 + T.rnd(i + 80) * 1.1, x = p.x + Math.sin(w) * v * s * p.ppm * .75, y = p.y - (Math.cos(w * .8) * 4.6 * s - 4.9 * s * s) * p.ppm * v * .5; if (y > p.y + .25 * p.ppm) continue; c.fillStyle = 'rgba(214,240,252,.95)'; c.strokeStyle = 'rgba(70,110,160,.55)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, 8 + T.rnd(i + 9) * 7, 11 + T.rnd(i + 9) * 9, w, 0, 7); c.fill(); c.stroke(); } });
  }, { weg: [.6, .9, 'lin'], off: -.5 });
  Z(36, 'FW.b_du', k => { nahdu(k, { du: { noblink: true, look: [-.1, .3], pitch: 0, emo: 'neutral' } }); }, { weg: .5, cam: CD });
  Z(37, 'FW.b_ente', k => { const n = Math.sin(k.t * 13) * 7, U = [.32, -.2, 0]; zwei(k, { uhr: 0, ente: { blick: 178, kopf: 172 + n, schnabel: .2 + .2 * Math.sin(k.t * 26) } });
    const p = k.p3(U[0], U[1], .06), g = p.ppm / 400 * 1.45; k.prop('e9_eieruhr', { welt: U, hoch: .06, s: 1.45, rest: 0, breit: .08, dick: .06 });
    k.draw(c => { c.save(); c.translate(p.x, p.y); c.scale(g * .1, g * .1); c.beginPath(); c.moveTo(-138, 4); c.bezierCurveTo(-138, -104, -74, -203, 0, -203); c.bezierCurveTo(74, -203, 138, -104, 138, 4); c.quadraticCurveTo(0, 56, -138, 4); c.closePath(); c.clip(); c.fillStyle = 'rgba(120,175,110,.45)'; c.fillRect(-150, -60, 300, 140); c.translate(10, 16); c.scale(-1.35, 1.2); P.draw(c, 'e9_ente', { dreh: 90, kopf: 172 + n }, k.t); c.restore(); });
  }, { weg: .5, cam: [890, 770, 1.6] });
  // DU rutscht heran, Wiebkes Ellenbogen landet von selbst auf DUs Kopf, die Hand haengt drueben herunter. Wiebke wird ein zweites Mal ueber DU gezeichnet, damit ihr Arm vorn liegt
  Z(38, 'FW.b_zwei', k => { const a = .35, x = k.kf([[0, -.5], [a, -.5], [a + .55, -.36, 'io']]), u = k.kf([[0, 0], [a, 0], [a + .55, 1]]), v = k.kf([[0, 0], [a, 0], [a + .7, 1, 'io']]);
    const w = { kopf: 0, noblink: true, tilt: 3 * v }, bogen = (p, m, q) => [0, 1].map(j => (1 - v) * (1 - v) * p[j] + 2 * v * (1 - v) * m[j] + v * v * q[j]);
    const arm = q => { if (v <= 0) return; const s = q.s; q.k = bogen(q.k, [s[0] + 110, s[1] - 70], [s[0] + 218, s[1] - 232]); q.h = bogen(q.h, [s[0] + 120, s[1] - 340], [s[0] + 384, s[1] - 146]); q.type = 'relax'; };
    const beide = () => { zwei(k, { jackehoch: -.07 * u, du: { x, noblink: true, blick: 76, kopf: [[0, -42], [a + .1, -42], [a + .65, 6, 'io']], pitch: 0, look: [[0, -.2, 0], [a, -.2, 0], [a + .3, .1, 0]], emo: 'd22_wuerde', dy: 92 * u }, wiebke: w });
      if (v > 0) D.paar22(k, { du: 0, ente: 0, uhr: 0, wiebke: { ...ZWEI.wiebke, ...w, tiefe: -.6 } }); };
    if (v > 0) mitArm('wiebke', arm, beide); else beide(); }, { weg: .9 });
};
