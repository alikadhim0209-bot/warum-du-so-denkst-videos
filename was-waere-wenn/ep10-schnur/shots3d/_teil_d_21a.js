// Kapitel 21 schlitz, Haelfte a: Zeilen 1 bis 12. Schlitz, DU links, Mama rechts; Rueckblicke nur Kinn und Finger.
// DU liegt waagerecht: im Gesicht ist look [0, -1] = zur Tuer (Bild rechts), [0, 1] = weg von ihr, [1, 0] = nach unten.
// Schnurwege von DU kommen aus H.klinke. Ausnahme Shot 1 und 13: eigene Wege. 0 = ueberall pures H.klinke
const EIGENE_WEGE = 1;
module.exports = (H, D, T, S) => {
  const { Z } = H, { clamp, shape, rr, line, ell, poly } = T, lerp = (a, b, u) => a + (b - a) * u, cast = require('../cast.js');
  const ZUR = [0, -.7], RUHT = { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] };
  // leise sprechen: Mund geht nur ein Stueck auf
  const leise = (k, n, f = .55) => { const l = k.E.active, t = k.shot.t0 + k.t; return l && l.sp === cast[n].voice ? (l.env[Math.floor((t - l.t0) * k.E.tl.fps_env)] || 0) * f : 0; };
  // herangezogen: Arme angewinkelt, Haende bleiben an der Klinke, der Koerper rueckt um px Bildpunkte zur Tuer
  const KLINKE = [-.08, -.36, 1.05];
  const heran = (k, px) => { const { B, U } = H.mass('du12s'), q = k.p3(...KLINKE), je = (k.p3(KLINKE[0] + .1, KLINKE[1], KLINKE[2]).x - q.x) / .1, kurz = px / ((B.hr * 2.35 + B.aw * 1.3) / U / 400 * q.ppm), arm = [-.015, -.98 + kurz, 'fist', 0, 'mid', undefined, .04]; return { welt: [KLINKE[0] + px / je, KLINKE[1], KLINKE[2]], arms: { L: arm, R: arm } }; };
  // DU an der Klinke. hoch = Neigung in Grad, damit das Gesicht in der Nahaufnahme ganz im Bild ist
  const du = (k, o = {}) => { const { hoch = 0, ran = 0, ...q } = o; return H.klinke(k, { noblink: true, look: ZUR, neigung: hoch, schatten: .3, talk: leise(k, 'du12s'), ...(ran ? heran(k, ran) : {}), schnuere: { pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } }, ...q }); };
  const knoten = (k, d) => { const g = d.gel.L, w = Math.min(H.SN.breite(2, d.ppm), g.aw * .85); H.schicht(k, [{ x: g.x, y: g.y, r: g.aw * 2.6, z: d.z - .3 }], c => { c.translate(g.x, g.y); c.rotate(g.ang - Math.PI / 2); H.kringel(c, 'knoten', 'gruen', 2, w, g.aw, { fein: clamp(d.ppm / 330, .45, 1) }); }); };
  // Die Gruene von Hand: Knoten am rechten Gelenk, der Strang kommt erst unter der Faust hervor (sonst bleibt am Gelenk ein Stummel stehen). Dafuer du(..., { schnuere: { faden: false } })
  const gruen = (k, d, m, o = {}) => { const { hand = 'R', ab = [0, 0], tiefer = .04, nach = [.5, .02, .7], ...q } = o, g = d.gel.L, h = d.gel[hand]; H.schnur(k, H.SN.zurueck(k.q3.kam, h.hx + ab[0] * g.aw, h.hy + ab[1] * g.aw, d.z + tiefer), m ? [m, 'links'] : nach, { farbe: 'gruen', dick: 2, zug: .85, ueber: m ? [] : H.WEG.schlitz, enden: ['leer', m ? 'schlaufe' : 'leer'], schatten: 0, ...q }); knoten(k, d); };
  // Mama hat beide Aermel hoch (wie in 22). Sie kniet bis Zeile 7 am Schlitz, danach sitzt sie auf dem Hocker. Die Gruene geht durch den Schlitz
  const HOCH = { sp: { short: 1 }, extra: { aermel: 0 } };
  const paar = (k, o = {}) => { const d = du(k, o.du); if (!o.kniet) k.prop('e10_hocker', { welt: D.HOCKER }); const q = { noblink: true, arms: RUHT, talk: leise(k, 'mama10s', .6), ...HOCH, ...(o.mama || {}) }, m = o.kniet ? H.mama(k, [.62, .05, 0], 180, { legs: 'kneel', ...q }) : H.sitz(k, 'mama10s', H.PL.TU.MAMA, q); H.faden(k, d, m, { schatten: 0 }); return { d, m }; };
  const farbe = (k, f = 'rgba(255,233,201,.18)') => k.screen(c => { c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); }); // Rueckblick: warm und blass

  // ---------- 1, 2: durch den Schlitz ----------
  // DU hebt den Kopf und zieht sich heran, bis das Auge am Messingrahmen ist
  Z('1', 'TU.a_aussen', k => { const u = T.EASE.io(clamp((k.t - .2) / .9)), h = heran(k, 26 + 24 * u), hoch = a => ({ L: [a.L[0] + .25, a.L[1], 'fist', 0, 'back', undefined, .04], R: [a.R[0] - .19, a.R[1], 'fist', 0, 'back', undefined, .04] });
    const d = H.klinke(k, { welt: [h.welt[0], h.welt[1], h.welt[2] - .13], ...(EIGENE_WEGE ? {} : { schnuere: { pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } } }), noblink: true, schatten: 0, tiefe: -.14, emo: 'curious', wackel: 1 - .6 * u, look: [.5, .1], arms: hoch(h.arms), tilt: -78, kopf: 24 });
    if (EIGENE_WEGE) { const P = d.ppm, hinten = i => H.SN.zurueck(k.q3.kam, d.hip[0] - .42 * P, d.hip[1] + (.1 + i * .06) * P, d.z + .16), weg = i => ({ nach: ['links', 800 + i * 75], ueber: [hinten(i)], randz: 1.5, rund: .3, schatten: 0 }); // hinter DU entlang, dann die Treppe hinunter
    H.duSchnuere(k, d, { faden: false, pferd: weg(0), leine: weg(1), jule: weg(2) }); const e0 = k.p3(-.015, -.03, .955), g = d.gel.L; gruen(k, d, null, { hand: 'L', tiefer: -.24, rund: .04, nach: [-.015, -.03, .955], ueber: [H.SN.zurueck(k.q3.kam, e0.x + (g.x - e0.x) * .35, e0.y + (g.y - e0.y) * .3, d.z - .25)] });
    { const e = k.p3(-.015, -.03, .955), q = e.ppm; H.schicht(k, [{ x: e.x, y: e.y, r: .08 * q, z: e.z - .25 }], c => { for (let i = 0; i < 11; i++) for (const v of [-1, 1]) line(c, [[e.x - .045 * q + i * .009 * q, e.y + v * .05 * q], [e.x - .045 * q + i * .009 * q + (T.rnd(i + v) - .5) * 5, e.y + v * .004 * q]], .0085 * q, i % 3 ? '#2c2838' : '#4a4558'); }); } /* die Buerste schliesst sich um die Schnur */ } else knoten(k, d);
    H.schweif(k, d); k.sfx('streng', .25, .2); }, { mood: 'pause', weg: [0, .9, 'lin'] });
  // Blick durch den Schlitz. arm = x des Handgelenks (rechts draussen > 1200). Am Gelenk der blasse Abdruck vom Nadelkissenband, dahinter die Schlaufe; der hochgekrempelte Aermel sitzt rechts ausserhalb des Bilds
  const HAUT = cast.mama10s.skin, KIRSCH = '#c2334d', PASPEL = '#8f1f38';
  const borsten = (c, d) => { for (let i = 0; i < 218; i++) { const x = -980 + i * 9 + 4; line(c, [[x, d * 272], [x + (T.rnd(i + (d > 0 ? 0 : 400)) - .5) * 16, d * (272 - 76 * (.8 + T.rnd(i * 3 + (d > 0 ? 7 : 90)) * .3))]], 7, i % 3 ? '#2c2838' : '#4a4558'); } };
  const schlitz = (k, o = {}) => { const { arm, ...q } = o; H.voll(k, 'e10_schlitz', { blick: 'innen', gelenk: 0, schnur: { farbe: 'gruen', dick: 2 }, ...q }); if (arm === undefined) return; const X = H.SN.wertAn(k, arm); if (X > 1500) return;
    k.draw(c => { c.save(); c.translate(960, 540); c.beginPath(); c.rect(-1100, -270, 2200, 540); c.clip(); const S = 1.3;
      c.save(); c.translate(X, 6); c.scale(-S, S); c.rotate(Math.PI / 2); // im Arm: Hand nach -y, Ellbogen nach +y
      shape(c, poly([[-93, -20], [93, -20], [108, 900], [-108, 900]]), HAUT, { lw: 10, shW: 26 }); H.handOben(c, HAUT, { t: k.t, wackel: .4 }); T.shape(c, poly([[-87, -30], [87, -30], [91, 60], [-91, 60]]), HAUT, { lw: .01, sh: false });
      c.save(); c.beginPath(); poly([[-88, -40], [88, -40], [104, 700], [-104, 700]])(c); c.clip(); c.fillStyle = '#f8d9c4'; c.fillRect(-110, 14, 220, 66); c.strokeStyle = '#d9a08a'; c.lineWidth = 4; for (const y of [14, 80]) { c.beginPath(); c.moveTo(-110, y); c.quadraticCurveTo(0, y + 7, 110, y); c.stroke(); } c.restore();
      shape(c, poly([[-132, 780], [132, 780], [190, 1540], [-190, 1540]]), KIRSCH, { lw: 11, shW: 50 }); shape(c, rr(-140, 752, 280, 62, 24), T.shade(KIRSCH, .1), { lw: 11, shW: 14 }); shape(c, rr(-146, 802, 292, 62, 24), PASPEL, { lw: 11, shW: 14 });
      c.restore();
      // die Schlaufe eng ums Gelenk, ihr Strang geht nach unten zu uns heraus
      const w = 50, L = X + 176 * S; H.strang(c, [[L + 4, 40], [L - 6, 120], [L - 40, 200], [L - 100, 330]], { farbe: 'gruen', dick: 2, w }); c.save(); c.beginPath(); c.rect(L - 200, 6 - 134, 400, 268); c.clip(); H.strang(c, Array.from({ length: 13 }, (_, i) => { const a = -1 + i / 6; return [L + (1 - a * a) * 24, 6 + a * 170]; }), { farbe: 'gruen', dick: 2, w }); c.restore(); c.save(); c.translate(L + 8, 48); H.strang(c, Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2 - 1.2; return [Math.cos(a) * 44 - 34, Math.sin(a) * 36]; }), { farbe: 'gruen', dick: 2, w: 36 }); c.restore();
      borsten(c, 1); borsten(c, -1); c.restore(); }, true); };
  H.bild('1.Mama', k => schlitz(k, { dreh: 0 }), { cam: [[0, 930, 540, 1.02], [1.6, 990, 540, 1.05]] });
  H.bild('1.=Da', k => schlitz(k, { dreh: [[.1, 0], [1.3, 1]], arm: [[.3, 1500], ['1.Nadelkissen', 825, 'out'], ['1.sitzt', 812, 'lin']] }), { cam: [[0, 990, 540, 1.05], [2, 990, 540, 1.05]] });
  H.bild('1.sitzt', k => schlitz(k, { dreh: 1, arm: [[0, 330], [.42, 0, 'out'], [2, -6, 'lin']] }), { cam: [[0, 975, 540, 1.09], [1.5, 965, 540, 1.13]] });
  H.bild('2', k => schlitz(k, { dreh: 1, arm: 0, glanz: [[0, .1], [.5, .42]] }), { cam: [[0, 1010, 545, 1.2], [1.6, 1020, 545, 1.23]] });

  // ---------- 3 bis 7: DU links, Mama rechts ----------
  Z('3', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: [[0, 'neutral'], ['3.deine', 'worried']] } }); }, { weg: [.1, .5, 'lin'] });
  Z('4', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: 'neutral', look: [-.4, 0], kopf: [[.05, 0], [.25, 16], [.5, -12], [.75, 0]] } }); }, { weg: .4 });
  Z('4.deine', 'TU.s_schlitz', k => { paar(k, { kniet: 1, mama: { emo: 'neutral', look: [-.4, 0] }, du: { emo: 'neutral', ran: 60 } }); }, { weg: [0, .5, 'lin'] });
  Z('4.andere', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: [[0, 'neutral'], [.5, 'smile']], look: [[.3, -.4, 0], [.6, -.3, .8], [1.15, -.3, .8], [1.3, -.5, 0]], arms: [[0, RUHT], [.45, { L: RUHT.L, R: [.05, .2, 'open', 0, 'front', undefined, .8] }]] } }); }, { weg: [.6, .9, 'lin'] });
  Z('5', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: [[0, 'worried'], ['5.denken', 'sad']], look: [[0, 0, -.7], ['5.seit', 0, -.7], ['5.denken', .4, .3]] } }); }, { weg: [.5, 1, 'lin'], cam: [[0, 930, 560, 1.02], [3, 900, 575, 1.08]] });
  Z('6', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: [[0, 'neutral'], ['7.Seit', 'deadpan']], look: [[0, -.5, 0], ['7.heute', -.5, 0], ['7.früh', -.2, .3]], talk: undefined } }); }, { weg: [.4, .6, 'lin'], cam: [900, 520, 1.06] }); // 6 und 7 in einem Stueck: Nein. Seit heute frueh.
  Z('7$', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: 'neutral', wackel: .3, look: [[.15, 0, -.7], [.3, .7, .5], [.55, .7, .5], [.7, -.7, .4], [.9, -.7, .4], [1.02, 0, -.8]] } }); }, { weg: .9, cam: [890, 580, 1.1] });

  // ---------- 8, 9: der Hocker, das Kinn ----------
  // Blick von rechts: die vordere orange Schnur haengt vor dem Haar bis unter seinen Umriss und geht erst dort nach hinten
  const vorHaar = (k, d) => { const e = k._du.find(q => q.fig === d), g = d.gel.R, pm = d.ppm, P = (x, y, z) => H.SN.zurueck(k.q3.kam, g.x + x * pm, g.y + y * pm, d.z + z); if (e && e.o.jule && e.o.jule.ueber) e.o.jule = { ...e.o.jule, ueber: [P(-.055, .13, -.12), P(-.045, .28, -.12), P(-.07, .345, .16), P(-.2, .33, .4), ...e.o.jule.ueber.slice(2)] }; return d; };
  Z('8', 'TU.s_hocker', k => { const e = k.d - .15, x = [[.1, 1.08], [e, .74, 'io']], hx = T.kf(x, k.t); const d = vorHaar(k, du(k, { schatten: 0, ...(EIGENE_WEGE ? { schnuere: { faden: false, pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } } } : {}) })); const m = H.mama(k, [hx + .5, .12, 0], 180, { ...HOCH, noblink: true, legs: 'crouch', crouch: .3, lean: 14, look: [0, .7], arms: { L: [-.1, .75, 'open', 0, 'front', undefined, .7], R: [-.1, .75, 'open', 0, 'front', undefined, .7] } }); k.prop('e10_hocker', { welt: [hx, .15, 0] }); if (EIGENE_WEGE) gruen(k, d, m, { ueber: H.WEG.schlitz }); else H.faden(k, d, m, { schatten: 0 }); k.sfx('skid', .15, .12); }, { mood: 'ruhig', weg: .5 });
  Z('8.Schlitz', 'TU.s_tot', k => { const s = k.at('8.setzt'); k.prop('e10_hocker', { welt: D.HOCKER }); const d = du(k); const m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, { ...HOCH, noblink: true, arms: RUHT, legs: [[0, 'stand'], [s - .15, 'sit']], crouch: [[0, .35], [s - .1, .8]], lean: [[0, 10], [s, 12], [s + .4, 0]], look: [0, .3] }); H.faden(k, d, m, { schatten: 0 }); H.schweif(k, d); }, { weg: [0, .6, 'lin'] });
  Z('8.Dann', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'neutral', pitch: [[.1, .4], [1.2, -.9]], tilt: [[.1, -4], [1.2, 9]], look: [[.1, -.3, .5], [1.2, -.4, -.1]] } }); }, { weg: [.3, .6, 'lin'] });
  H.bild('9', k => H.knopf(k, { ort: 'tuer', finger: 'keine', zu: 0, loch2: 0 }), { cam: [[0, 960, 540, 1.001], [2.6, 960, 530, 1.04]] });

  // ---------- 10 bis 12: was die Finger immer schon taten ----------
  // Brandts rote Schnur zieht straff hinten vorbei, vor dem hellen Himmel
  const rote = k => k.draw(c => { const z = Math.sin(k.t * 88) * 1.5; H.strang(c, [[1990, 372 + z], [1700, 238 + z * 2], [1400, 100 - z], [1130, -30]], { farbe: 'rot', dick: 2, w: 44 }); }, true);
  H.bild('10', k => { H.knopf(k, { ort: 'markt', finger: 'du', loch2: 0, fern: [[0, .35], [.5, 0]], zu: [[.5, 0], [1.7, .4]], kinn: .4 }); rote(k); farbe(k); k.sfx('tick', .1, .15); });
  Z('10.Links', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: 'curious', look: [[.1, 0, -.4], [.3, 0, 1.25], ['10.rechts', 0, 1.25], ['10.rechts+.22', 0, -1.35]], pitch: [[.1, 0], [.4, .25], ['10.rechts', .25], ['10.rechts+.35', -.3]] } }); }, { weg: [.2, .6, 'lin'] });
  H.bild('10.=Und', k => { H.knopf(k, { ort: 'markt', finger: 'du', loch2: 0, kinn: [[0, .4], ['10.eine#2', .4], ['10.raus', .62], ['10.Kinn', 1]], fern: [[0, 0], [.35, .05], [.7, .01], [1.05, .06], ['10.raus', 0]], daneben: [[0, 0], [.35, .25], [.7, -.1], [1.05, .2], ['10.raus', 0]], zu: [[0, .3], ['10.raus', .22], ['10.hebt', .22], ['10$', 1]] }); rote(k); farbe(k); });
  // drei Morgen: dreimal dasselbe Bild, dreimal anderes Licht
  H.bild('11', k => { const l = k.d / 3, n = Math.min(2, Math.floor(k.t / l)), u = (k.t - n * l) / l; H.knopf(k, { ort: ['#f3c6bb', '#f6dc9c', '#c6d9ee'][n], loch2: 0, finger: 'klein', fern: .3 * clamp(1 - u * 4), zu: clamp((u - .1) * 1.9) }); farbe(k); for (let i = 0; i < 3; i++) k.sfx('plopp', (i + .5) * l, .14); }, { off: -.3 });
  H.bild('11.=Und', k => { H.knopf(k, { ort: 'steg', leer: true }); // derselbe Ausschnitt ohne Kragen: Steg und Wasser im Nebel
    k.screen(c => { c.save(); const w = c.createLinearGradient(0, 430, 0, 1080); w.addColorStop(0, 'rgba(120,160,185,0)'); w.addColorStop(.22, 'rgba(120,160,185,.32)'); w.addColorStop(1, 'rgba(120,160,185,.1)'); c.fillStyle = w; c.fillRect(0, 430, 1920, 650); c.filter = 'blur(5px)'; c.globalAlpha = .4; c.fillStyle = '#a98d78'; c.beginPath(); c.moveTo(905, 500); c.lineTo(1015, 500); c.lineTo(1500, 1100); c.lineTo(420, 1100); c.fill(); c.strokeStyle = '#7d6658'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const v = Math.pow((i + 1) / 9, 1.9), y = 500 + v * 600; c.beginPath(); c.moveTo(905 - 485 * v, y); c.lineTo(1015 + 485 * v, y); c.stroke(); } c.fillStyle = '#7d6658'; for (const [x, y, b] of [[890, 500, 12], [1030, 500, 12], [760, 680, 26], [1160, 680, 26]]) c.fillRect(x - b / 2, y - b * 5, b, b * 6); c.restore(); for (let i = 0; i < 4; i++) { const x = ((i * 700 + k.t * 45) % 2800) - 400, y = 470 + (i % 2) * 260, g = c.createRadialGradient(x, y, 30, x, y, 480); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 480, y - 480, 960, 960); } }); farbe(k, 'rgba(255,233,201,.12)'); });
  // die andere Hand haelt das Handy: Petrol-Aermel von unten, Finger rechts um die Kante, Daumen vorn auf dem Rand
  const handy = k => k.draw(c => { const w = H.WER.du; c.save(); c.translate(400, 690 + Math.sin(k.t * 1.5) * 3); c.rotate(-.12);
    H.aermel(c, 10, 330, 96, 700, 190, w); shape(c, ell(6, 262, 112, 104), w.haut, { lw: 10, shW: 24 }); c.save(); c.scale(.72, .72); H.handy(c, { bild: 'leer' }, k.t); c.restore();
    for (let i = 0; i < 3; i++) H.finger(c, 96 - i * 3, 80 + i * 62, 14 + i * 8, 86, 58, w.haut); H.finger(c, -92, 78, 80, 210, 62, w.haut, { nagel: 1 }); c.restore(); }, true);
  H.bild('12', k => { H.knopf(k, { ort: 'treppe', finger: 'du', loch2: 0, fern: [[0, .3], [.4, 0]], zu: [[.4, 0], ['12.machen', 1]] }); handy(k); farbe(k); });
  Z('12.allein', 'TU.s_links', k => { /* endet mit derselben Miene, mit der Z13 anfaengt */ const e = k.d; paar(k, { du: { hoch: 8, emo: [[0, 'neutral'], [e - .5, 'worried']], look: [[.05, .3, .1], [.35, -.3, -1.1], [e - .4, -.3, -1.1], [e - .15, -.3, -1]] } }); }, { weg: [.4, .7, 'lin'], cam: [[0, 1130, 660, 1.4], [1.6, 1150, 665, 1.46]] });
};
