// Kapitel 17 farben (Teil C). Sonntag, 17:30 bis 17:40, Leuchtturm im Sturm (s). DU sitzt noch auf der Schwelle, der Hut sitzt hochgeschoben auf dem Kopf (ab Z5 in beiden Haenden).
// Reim: In Z1 stehen drei Tueren allein da, so wie DU sie gesehen hat. In Z4 dieselben drei Bilder (gleiche Kamera, gleicher Aufbau), aber jetzt kommt jede Tuer auf zwei Beinen in Hausschuhen herein. Mehr wird nicht erklaert.
module.exports = (S, T) => {
  const H = require('./_h')(T), W = require('./_teil_c_sturm')(T, H), C = require('./_teil_c')(T, H), X = require('./_teil_c_16b').hilfe(T, H, W), { A, mix, gl } = H, { INK, clamp, rnd } = T, { tuer, sitz, karton, wetter, NAH } = X;
  const KEILE = [[.24, -1.12], [.45, -1.15], [.66, -1.18]], HK = 1.04, HM = 1.9;   // Lage der Keile auf dem Stein; Krempe auf dem Kopf (Hoehe), Massstab des Huts in den Haenden
  const L = 'e11_leuchtturm_s', OBEN = { hutTief: X.OB };
  const sturm = (k, v = .45) => { k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, v, { was: 'r_sturm', dumpf: .35 }); };

  // ---- Die drei Orte. P = Stelle der Tuer, ri = Laufrichtung in x (im Bild immer nach rechts), boden = Hoehe unter Nils' Fuessen ----
  const ORT = { rot: { set: 'e11_wueste_t', p: [5, -.9, -.01], blick: -90, ri: 1, boden: -.01, raum: 'r_wueste', schritt: 'schritte_sand' }, gruen: { set: 'e11_strand_t', p: [1.2, -14, -.8], blick: 90, ri: -1, boden: -.53, raum: 'r_meer', schritt: 'waten' }, gelb: { set: 'e11_eis_t', p: [5.6, -5.2, 0], blick: -90, ri: 1, boden: 0, raum: 'r_eis', schritt: 'schritte_schnee' } };
  const opt = f => ({ fahrt: ORT[f].set + '_c_trag', ...H.rueck });
  const luft = (k, f, vorn) => { const [x, y] = ORT[f].p; if (f === 'rot') H.wehen(k, vorn ? [x - 3, x + 3] : [x - 7, x + 7], vorn ? [y - 2.2, y - .6] : [y + .5, y + 7], 0, vorn ? 26 : 60, { tempo: 1.8 }); else if (f === 'gelb') k.fx('schneetreiben', { wind: 2.2, dichte: vorn ? .25 : .4, boeen: .5, tiefe: vorn ? 'vorn' : 'hinten' }); else if (!vorn) k.draw(c => { for (let i = 0; i < 70; i++) { const a = Math.max(0, Math.sin(k.T * 1.6 + rnd(i) * 9)), q = k.p3(x + (rnd(i + 4) - .5) * 16, y - 1 - rnd(i + 9) * 16, -.33); if (q.z < 1) continue; c.globalAlpha = a * .8; c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(q.x, q.y, q.ppm * .07, q.ppm * .012, 0, 0, 7); c.fill(); } }); };
  // Hausschuh-Spuren im Boden, von links bis kurz hinter den Fuessen
  const spuren = (k, f, bis) => { const o = ORT[f], [x0, y0] = o.p; k.draw(c => { for (let i = 0; i < 12; i++) { const x = x0 - 3.2 + i * .31, y = y0 - .03 + (i % 2 ? .1 : -.1); if (x > bis - .16) break; const q = (a, b) => k.p3(x + a, y + b, o.boden + .005), form = (l, br, dx) => { c.beginPath(); for (let j = 0; j <= 20; j++) { const w = j / 20 * 2 * Math.PI, u = Math.cos(w), p = q(dx + u * l, Math.sin(w) * br * (1 + .18 * u)); j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.closePath(); }; c.fillStyle = f === 'gelb' ? 'rgba(86,132,190,.72)' : 'rgba(122,64,30,.55)'; form(.1, .078, .06); c.fill(); form(.052, .064, -.09); c.fill(); const p1 = q(-.13, .09), p2 = q(.15, .095); c.strokeStyle = f === 'gelb' ? 'rgba(255,255,255,.95)' : 'rgba(255,226,170,.7)'; c.lineWidth = Math.max(1.5, p1.ppm * .006); c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke(); } }); };
  const station = (k, f) => f === 'gelb' && k.tuer({ welt: [0, 0, .4], freistehend: false, farbe: 'station', ring: 1, klinke: 1 }).davor();   // verbrauchte Tuer der Station im Hintergrund
  const steht = (k, f) => { const o = ORT[f]; k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .8, { was: o.raum }); station(k, f); luft(k, f); const t = k.tuer({ welt: o.p, blick: o.blick, farbe: f, nass: 1, ...(f === 'gelb' ? { fluegel: 2 } : {}), ...(f === 'gruen' ? { wasser: .45 } : {}) }); t.davor(); luft(k, f, 1); };
  // Wasser ueber den Beinen: Bild vor und nach der Figur vergleichen, unter z -.35 nur noch schwach und wellig zeigen, dazu ihr Spiegelbild
  const { createCanvas } = require('@napi-rs/canvas'); let vor = null;
  const merken = k => k.draw(c => { const b = c.canvas; vor = createCanvas(b.width, b.height); vor.getContext('2d').drawImage(b, 0, 0); });
  const wasser = (k, x, y) => k.draw(c => { const b = c.canvas, m = b.width / 1920, M = c.getTransform(), q = k.p3(x, y, -.35), ort = (a, d) => [a * M.a + M.e, d * M.d + M.f], [mx, my] = ort(q.x, q.y), pp = q.ppm * M.a, X0 = Math.max(0, Math.round(mx - .85 * pp)), Bx = Math.min(b.width - X0, Math.round(1.7 * pp)), Y0 = 0, By = b.height, wl = Math.round(my); if (wl < 20 || wl > By - 4) return;
    const A2 = vor.getContext('2d').getImageData(X0, Y0, Bx, By), N = c.getImageData(X0, Y0, Bx, By), fig = createCanvas(Bx, By), fx = fig.getContext('2d'), F = fx.createImageData(Bx, By); for (let i = 0; i < N.data.length; i += 4) { const d = Math.abs(N.data[i] - A2.data[i]) + Math.abs(N.data[i + 1] - A2.data[i + 1]) + Math.abs(N.data[i + 2] - A2.data[i + 2]); if (d > 14) { F.data[i] = N.data[i]; F.data[i + 1] = N.data[i + 1]; F.data[i + 2] = N.data[i + 2]; F.data[i + 3] = 255; } } fx.putImageData(F, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.beginPath(); c.moveTo(X0, By); for (let i = 0; i <= 40; i++) c.lineTo(X0 + Bx * i / 40, wl + 3 * m * Math.sin(i * .9 + k.T * 3) + 2 * m * Math.sin(i * 2.1 - k.T * 2)); c.lineTo(X0 + Bx, By); c.closePath(); c.clip(); c.drawImage(vor, X0, wl - 8, Bx, By - wl + 8, X0, wl - 8, Bx, By - wl + 8);
    const st = Math.max(2, Math.round(4 * m)); for (let d = 0; wl + d < By; d += st) { const we = (2 + d * .035) * m * Math.sin(d / m * .16 + k.T * 5) + (1 + d * .02) * m * Math.sin(d / m * .07 - k.T * 3.2); c.globalAlpha = .72; if (d < .4 * pp) c.drawImage(fig, 0, wl + d, Bx, st, X0 + we * .6, wl + d, Bx, st); const o = wl - d - st; if (o > 0) { c.globalAlpha = .34 * clamp(1.25 - d / (1.5 * pp)); c.drawImage(fig, 0, o, Bx, st, X0 + we, wl + d, Bx, st); } } c.restore(); });
  // Gruen etwas dunkler als die Farbe der Tuer: k.tuer steht dort im Gegenlicht, beide Bilder sollen gleich aussehen
  // Nils traegt: schwer, schief, jeder Schritt kostet. v = Tempo m/s
  const geht = (k, f, o = {}) => { const q = ORT[f], v = o.v || .62, x = q.p[0] + q.ri * (-.42 + v * k.t), st = [.12, .62, 1.12, 1.62].filter(z => z < k.d - .05); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .8, { was: q.raum }); k.sfx(q.schritt, .05, .8, { dist: 3, dauer: k.d }); k.sfx('atem', .3, .5, { dist: 3 }); station(k, f); luft(k, f); if (f !== 'gruen') spuren(k, f, x);
    const neig = 5 + 2.5 * Math.sin(k.t * 3.1); if (f === 'gruen') merken(k); H.traegt(k, f === 'gruen' ? '#34824d' : f, [[0, q.p[0] - q.ri * .42, q.p[1], q.boden], [9, q.p[0] + q.ri * (-.42 + v * 9), q.p[1], q.boden, 'lin']], { blick: q.ri > 0 ? 0 : 180, legs: 'walk', lean: neig * 1.1, emo: 'strain', sp: { hair: 'nilsflach', haende: { rot: 1, gruen: 2, gelb: 3 }[f] }, neig, ...(f === 'gelb' ? { breit: 1.7 } : {}) });
    if (f === 'gruen') { wasser(k, x, q.p[1]); k.fx('spritzwasser', { welt: [x, q.p[1] + .1, -.35], L: st, ri: 1 }); k.draw(c => { for (let i = 0; i < 4; i++) { const u = (k.t * .8 + i / 4) % 1, p = k.p3(x, q.p[1] + .12, -.34); c.globalAlpha = (1 - u) * .7; c.strokeStyle = '#ffffff'; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * (.22 + .75 * u), p.ppm * (.05 + .15 * u), 0, 0, 7); c.stroke(); } }); } luft(k, f, 1); };

  // ================================================== Zeile 1: Spur 1, der Aermel ==================================================
  // 1 Aermel bildfuellend: der Zeigefinger der linken Hand setzt auf Rot auf und faehrt langsam ueber Gruen zu Gelb, der Arm atmet mit · dahinter unscharf Stein und See · Fingerkuppe auf Stoff, Wind gedaempft
  S(1, L, NAH, k => {
    k.weg([.55, .68, 'lin']); k.hand(3, .8); k.schaerfe(.1, 14); sturm(k); k.sfx('stoff', .4, .5, { dist: 1.2 }); X.meer(k); tuer(k); X.aermelnah(k, [[0, 0], [.55, 0], [k.d - .1, 1]], [[0, 0], [.42, 1, 'out']]); wetter(k, .2);
  });
  // 2 bis 4 RUECKBLENDEN: Rot in der Wueste, Gruen im Meer, Gelb auf dem Eis, frisch gestrichen und allein, jedes Mal dieselbe Kamera · Ortsklang
  S([1, 'Rot'], ORT.rot.set, { ...opt('rot'), off: -.1 }, k => { k.weg([.2, .5, 'lin']); k.hand(3, .8); steht(k, 'rot'); });
  S([1, 'Grün'], ORT.gruen.set, { ...opt('gruen'), off: -.1 }, k => { k.weg([.2, .5, 'lin']); k.hand(3, .8); steht(k, 'gruen'); });
  S([1, 'Gelb'], ORT.gelb.set, { ...opt('gelb'), off: .2 }, k => { k.weg([.2, .55, 'lin']); k.hand(3, .8); steht(k, 'gelb'); });

  // ================================================== Zeile 2: Spur 2, die Keile ==================================================
  // 5 DU sieht vom Aermel auf, die rechte Hand geht in die Jackentasche, findet etwas, haelt inne · Kopf senkt sich · Stoff, Holz klackt in der Tasche
  S(2, L, { fahrt: 'e11_leuchtturm_s_sitz' }, k => {
    k.weg([.7, .95, 'lin']); k.cam([[0, 930, 560, 1.12], [k.d, 930, 560, 1.17]]); k.hand(3, .8); sturm(k); k.sfx('stoff', .3, .6, { dist: 2 }); k.sfx('holz', .95, .35, { dist: 2 }); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: [[0, X.RUHE], [.2, { L: [.2, .66, 'relax', 0, 'front', undefined, .2], R: X.RUHE.R }]], greif: { L: X.knie(k, -1, { k: [[.15, 1], [.5, 0]] }), R: X.knie(k, 1) }, emo: [[0, 'c_falten'], [.95, 'c_auge']], look: [[0, 0, .3], [.3, -.4, .8], [1.0, 0, .1]], pitch: [[0, .15], [.5, .3], [1.1, .1]], lean: [[0, 0], [.6, 4]] }); karton(k); wetter(k);
  });
  // 6 Stein von oben: die bunte Hand legt drei Keile nacheinander hin, der dritte liegt verkehrt, zwei Finger drehen ihn, bis alle drei Dreiecke in dieselbe Richtung zeigen · danach bleibt es liegen, nur Regen · Holz auf Stein
  S([2, 'Drei'], L, { fahrt: 'e11_leuchtturm_s_keile', off: -.1 }, k => {
    k.cam([[0, 960, 540, 1], [3.6, 960, 545, 1.06], [k.d, 925, 550, 1.18]]);
    k.weg([.1, 1, 'lin']); k.hand(2.5, .7); sturm(k); X.meer(k); karton(k);
    const Z = KEILE, t0 = [.12, .95, 1.85], DIR = X.KEILDIR, dreh = 3.0; const E = [];
    let hand = [.0, -.84, .232]; Z.forEach(([x, y], i) => { const u = (k.t - t0[i]) / .62; if (u < 0) return; const w = gl(clamp(u)), z = .012 + .2 * (1 - w) ** 1.0 * (1 - w) + .1 * Math.sin(Math.PI * w), px = mix(0, x, w), py = mix(-.84, y, w), wi = i === 2 ? DIR + 118 * (1 - gl((k.t - dreh) / .62)) : DIR; E.push([[px, py, u >= 1 ? 0 : z], wi]); const weg = i < 2 ? gl((u - 1.1) / .23) : gl((k.t - dreh - .85) / .5), sw = i === 2 ? Math.sin(clamp((k.t - dreh) / .62) * Math.PI) * .03 : 0; hand = [mix(px + sw, .0, weg), mix(py, -.84, weg), z + .02 + .2 * weg]; k.sfx('ablegen', t0[i] + .62, .5, { dist: 1.5 }); k.sfx('holz', t0[i] + .63, .4, { dist: 1.5 }); });
    k.sfx('holz', dreh + .1, .3, { dist: 1.5 });
    E.forEach(([p, r]) => H.keil(k, p, r, { g: 1.6, schatten: p[2] > .004 ? 0 : 1 })); const los = dreh + 1.3;
    sitz(k, { x: .29, y: -.86, blick: -50, beinblick: 4, sp: OBEN, arms: { L: [.5, .5, 'pinz', 0, 'front'], R: X.RUHE.R }, greif: { L: { welt: hand, k: [[los, 1], [los + .45, 0]] }, R: X.knie(k, 1, { x: .29, y: -.86, blick: 4 }) }, look: [0, .8], pitch: .3 }); wetter(k, .25);
  });
  // 7 UEBERBLENDUNG: der Keil unter der Kinderzimmertuer von frueher, Dreieck, Lichtstreifen · 1 s nichts als Staub im Licht · Nacht, ganz still
  S([2, 'oben'], 'e11_klein_zimmerk', { fahrt: 'e11_klein_zimmerk_c_keil' }, k => {
    k.trans('dissolve', .55); k.weg([.2, 1, 'lin']); k.cam([[0, 1010, 575, 1.1], [k.d, 1040, 590, 1.2]]); k.hand(2, .6); k.draw(c => { const p = k.p3(.575, -.28, .02), r = p.ppm * .34, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(255,206,130,.95)'); g.addColorStop(.35, 'rgba(255,190,110,.6)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.globalCompositeOperation = 'color-dodge'; c.globalAlpha = .42; c.fillStyle = g; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .4, { was: 'r_nacht' }); k.sfx('m_klang', .1, .3, { dauer: 1.7 }); H.staub(k, [.2, 1.0], [-.9, -.1], [.03, .5], 34, { farbe: '#ffe2a0', wind: .02 });
  });

  // ================================================== Zeile 3 und 4: jetzt versteht DU ==================================================
  // 8 DU nah unter der Krempe, Haende im Schoss · Blick unten auf den Keilen, nach „gewartet" langsam hoch ins Leere, Brauen innen hoch · Wind, Atem
  S(3, L, NAH, k => {
    const g = k.w('gewartet'); k.weg([.6, .76, 'lin']); k.hand(2.5, .7); sturm(k); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: 'lap', emo: [[0, 'neutral'], [g, 'c_falten']], look: [[0, .4, .8], [g, .4, .8], [g + .15, .1, .1]], pitch: [[0, .22], [g + .05, .22], [g + .4, 0]] }); karton(k); wetter(k);
  });
  // 8b RUECKBLENDE Flur: Nils' Tuer mit Schild ANKLOPFEN, Licht darunter, DU steht davor, Haende unten, klopft nicht · Kamera langsam heran · nur die Uhr
  S([3, 'dass'], 'e11_flur_ak', { fahrt: 'e11_flur_ak_c_klein', ...H.rueck }, k => {
    k.weg([.35, .05, 'lin']); k.cam([[0, 960, 560, 1.16], [k.d, 960, 555, 1.2]]); k.hand(2, .6); k.sfx('hall', 0, 1, { was: 'flur' }); k.sfx('raum', 0, .7, { was: 'r_flur' }); k.sfx('r_uhr', 0, .6, { dist: 4, dauer: 1 }); const t = C.nilstuer(k); t.davor();
    H.du(k, 13, [.95, -.62], { blick: 165, arms: 'down', emo: 'neutral', look: [0, -.1], lean: [[0, 0], [.9, 2]] });
  });
  // 8c zurueck: derselbe Blick, jetzt weiss DU, wessen Tuer · Augen gehen zur Seite, Lider werden schwer · Atem
  S([3, 'klopft'], L, { ...NAH, off: .5 }, k => {
    k.weg([.79, .86, 'lin']); k.hand(2.5, .7); sturm(k); k.sfx('atem', .1, .5, { dist: 1.2 }); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: 'lap', emo: 'c_feucht', traenen: .1, look: [[0, .1, .1], [.15, .1, .1], [.3, -.35, .2]], tilt: [[0, 0], [.6, 4]], noblink: 1 }); karton(k); wetter(k);
  });
  // 9 bis 11 DREIMAL DASSELBE BILD: die Tuer kommt auf zwei Beinen von links herein, schwer und schief · Sand, Wasser mit Spritzern, Schnee mit Hausschuhspuren · Musik geht auf, Schritte und Schnaufen
  S(4, ORT.rot.set, opt('rot'), k => { k.mood('m_warm2'); k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'rot'); });
  S([4, 'ganze'], ORT.gruen.set, opt('gruen'), k => { k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'gruen'); });
  S([4, 'gebracht'], ORT.gelb.set, { ...opt('gelb'), off: .5 }, k => { k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'gelb'); });
  // 12 Nur DUs Gesicht, 1 s: die Augen werden feucht, sonst nichts · Atem stockt
  S([4, 'Dreimal'], L, { ...NAH, off: 1.02 }, k => {
    k.weg([.88, 1, 'lin']); k.hand(2, .6); sturm(k, .35); k.sfx('atem', .35, .55, { dist: 1 }); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: 'lap', emo: 'c_falten', traenen: [[0, .08], [1.05, .45, 'lin']], look: [[0, 0, 0], [.6, 0, 0], [.72, .08, .12]], noblink: 1, squash: [[.3, 0], [.55, -.02], [.9, 0]] }); karton(k); wetter(k);
  });

  // ================================================== Zeile 5 und 6 ==================================================
  // 13 DU nimmt den Hut mit beiden Haenden ab, haelt ihn vor sich an der Krempe, sieht ihn an, die Finger druecken · Haar weht frei · Stoff
  S(5, L, NAH, k => {
    const f = k.w('fest'); k.weg([0, .2, 'sanft']); k.hand(2.5, .7); sturm(k); k.sfx('stoff', .1, .6, { dist: 1.5 }); k.sfx('stoff', f, .4, { dist: 1.5 }); X.meer(k); tuer(k); karton(k);
    const ab = .36, z = k.kf([[0, HK], [ab, HK], [ab + .24, HK + .17, 'io'], [ab + .85, .2, 'io']]), m = k.kf([[ab + .2, 2.42], [ab + .8, HM, 'io']]), y = k.kf([[ab, -.55], [ab + .5, -.86]]);
    if (k.t < ab) sitz(k, { sp: { hutTief: k.kf([[.08, X.OB], [.32, .2]]) }, traenen: .35, emo: 'c_falten', arms: X.FAUST, greif: { L: { welt: [-.3, -.55, HK], k: [[0, .35], [.22, 1]] }, R: { welt: [.3, -.55, HK], k: [[0, .35], [.22, 1]] } }, look: [0, 0], noblink: 1 });
    else sitz(k, { wer: 'du', traenen: .3, emo: [[0, 'c_falten'], [ab + .8, 'c_feucht']], arms: X.FAUST, greif: X.greifHut([0, y, z], m), front: X.hutHand(m, k.kf([[ab, 60], [ab + .5, 0]])), look: [[0, 0, -.2], [ab + .5, 0, .7], [k.d, 0, .7]], pitch: [[ab + .3, 0], [ab + .9, .2]], lean: [[f - .1, 0], [f + .3, 4]], noblink: k.t < 1.4 ? 1 : 0 });
    KEILE.forEach(([x, q]) => H.keil(k, [x, q, 0], X.KEILDIR, { g: 1.6 })); wetter(k);
  });
  // 14 Armbanduhr am linken Handgelenk, zwanzig vor sechs · daneben sammelt die rechte Hand die drei Keile ein, man hoert sie in die Tasche fallen · Handgelenk zittert, Tropfen · Ticken
  S(6, L, { fahrt: 'e11_leuchtturm_s_sitz' }, k => { k.weg([.1, .3, 'lin']); k.hand(6, 1.3); k.schaerfe(.3, 14); sturm(k); k.sfx('r_uhr', 0, .7, { dist: 1.2, dauer: .9 }); k.sfx('stoff', 0, .4, { dist: 1.5 }); for (const q of [.3, .48, .7]) k.sfx('holz', q, .4, { dist: 1.8 }); k.sfx('stoff', .74, .4, { dist: 1.8 }); X.meer(k); tuer(k); X.uhrbild(k, 17, 40); wetter(k); });
  // 15 DU steht auf, Hut fest in beiden Haenden: Oberkoerper vor, Knie druecken, steht, Kopf dreht sich zur Tuer hinter ihm · Stoff, Schritt auf Stein · Anschluss an Kapitel 18
  S([6, 'sechs'], L, { fahrt: 'e11_leuchtturm_s_sitz', off: .12 }, k => {
    k.weg([.55, .75, 'lin']); k.hand(3.5, 1); sturm(k, .55); k.sfx('stoff', .05, .6, { dist: 2 }); k.sfx('schritte_stein', .45, .5, { dist: 2, dauer: .3 }); X.meer(k); tuer(k); karton(k);
    const hz = [k.kf([[.55, 0], [1.1, .1]]), -.86, k.kf([[0, .2], [.12, .19], [.5, .5, 'io']])];
    if (k.t < .1) sitz(k, { wer: 'du', lean: k.kf([[0, 4], [.1, 9]]), arms: X.FAUST, greif: X.greifHut(hz, HM), front: X.hutHand(HM), traenen: .2, noblink: 1, emo: 'c_falten', look: [0, .3] });
    else A(k, 'du', [[.1, 0, -.55], [.5, .02, -.68, 'sanft']], { blick: [[0, -90], [.6, -90], [1.2, -50]], sp: { aermel: 3, ...X.wehen(k, .8) }, legs: [[0, 'crouch'], [.36, 'stand']], lean: [[0, 4], [.15, 14], [.6, 0]], arms: X.FAUST, greif: X.greifHut(hz, HM), front: X.mehr(X.hutHand(HM), X.uhram), traenen: .2, noblink: 1, emo: [[0, 'c_falten'], [.45, 'determined']], look: [[0, 0, .3], [.4, 0, 0], [.6, .7, 0]] }); wetter(k);
  });
};
