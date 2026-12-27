// Kapitel 17 farben (Teil C). Sonntag, 17:30 bis 17:40, Leuchtturm im Sturm (s). DU sitzt noch auf der Schwelle, der Hut sitzt hochgeschoben auf dem Kopf (ab Z5 in beiden Haenden).
// Reim: In Z1 stehen drei Tueren allein da, so wie DU sie gesehen hat. In Z4 dieselben drei Bilder (gleiche Kamera, gleicher Aufbau), aber jetzt kommt jede Tuer auf zwei Beinen in Hausschuhen herein. Mehr wird nicht erklaert.
module.exports = (S, T) => {
  const H = require('./_h')(T), W = require('./_teil_c_sturm')(T, H), X = require('./_teil_c_16b').hilfe(T, H, W), { A, mix, gl } = H, { INK, clamp, rnd } = T, { tuer, sitz, karton, wetter, NAH } = X;
  const D = Math.PI / 180, L = 'e11_leuchtturm_s', OBEN = { hutTief: X.OB };
  const sturm = (k, v = .45) => { k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, v, { was: 'r_sturm', dumpf: .35 }); };

  // ---- Die drei Orte. P = Stelle der Tuer, ri = Laufrichtung in x (im Bild immer nach rechts), boden = Hoehe unter Nils' Fuessen ----
  const ORT = { rot: { set: 'e11_wueste_t', p: [5, -.9, -.01], blick: -90, ri: 1, boden: -.01, raum: 'r_wueste', schritt: 'schritte_sand' }, gruen: { set: 'e11_strand_t', p: [1.2, -14, -.8], blick: 90, ri: -1, boden: -.5, raum: 'r_meer', schritt: 'waten' }, gelb: { set: 'e11_eis_t', p: [5.6, -5.2, 0], blick: -90, ri: 1, boden: 0, raum: 'r_eis', schritt: 'schritte_schnee' } };
  const opt = f => ({ fahrt: ORT[f].set + '_c_trag', ...H.rueck });
  const luft = (k, f, vorn) => { const [x, y] = ORT[f].p; if (f === 'rot') H.wehen(k, vorn ? [x - 3, x + 3] : [x - 7, x + 7], vorn ? [y - 2.2, y - .6] : [y + .5, y + 7], 0, vorn ? 26 : 60, { tempo: 1.8 }); else if (f === 'gelb') k.fx('schneetreiben', { wind: 2.2, dichte: vorn ? .25 : .4, boeen: .5, tiefe: vorn ? 'vorn' : 'hinten' }); else if (!vorn) k.draw(c => { for (let i = 0; i < 70; i++) { const a = Math.max(0, Math.sin(k.T * 1.6 + rnd(i) * 9)), q = k.p3(x + (rnd(i + 4) - .5) * 16, y - 1 - rnd(i + 9) * 16, -.33); if (q.z < 1) continue; c.globalAlpha = a * .8; c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(q.x, q.y, q.ppm * .07, q.ppm * .012, 0, 0, 7); c.fill(); } }); };
  // Hausschuh-Spuren im Boden, von links bis kurz hinter den Fuessen
  const spuren = (k, f, bis) => { const o = ORT[f], [x0, y0] = o.p; k.draw(c => { for (let i = 0; i < 12; i++) { const x = x0 - 3.2 + i * .31, y = y0 - .03 + (i % 2 ? .1 : -.1); if (x > bis - .16) break; const q = (a, b) => k.p3(x + a, y + b, o.boden + .005), form = (l, br, dx) => { c.beginPath(); for (let j = 0; j <= 20; j++) { const w = j / 20 * 2 * Math.PI, u = Math.cos(w), p = q(dx + u * l, Math.sin(w) * br * (1 + .18 * u)); j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.closePath(); }; c.fillStyle = f === 'gelb' ? 'rgba(86,132,190,.72)' : 'rgba(122,64,30,.55)'; form(.1, .078, .06); c.fill(); form(.052, .064, -.09); c.fill(); const p1 = q(-.13, .09), p2 = q(.15, .095); c.strokeStyle = f === 'gelb' ? 'rgba(255,255,255,.95)' : 'rgba(255,226,170,.7)'; c.lineWidth = Math.max(1.5, p1.ppm * .006); c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke(); } }); };
  const station = (k, f) => f === 'gelb' && k.tuer({ welt: [0, 0, .4], freistehend: false, farbe: 'station', ring: 1, klinke: 1 }).davor();   // verbrauchte Tuer der Station im Hintergrund
  const steht = (k, f) => { const o = ORT[f]; k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .8, { was: o.raum }); station(k, f); luft(k, f); const t = k.tuer({ welt: o.p, blick: o.blick, farbe: f, nass: 1, ...(f === 'gelb' ? { fluegel: 2 } : {}), ...(f === 'gruen' ? { wasser: .45 } : {}) }); t.davor(); luft(k, f, 1); };
  // Nils traegt: schwer, schief, jeder Schritt kostet. v = Tempo m/s
  const geht = (k, f, o = {}) => { const q = ORT[f], v = o.v || .62, x = q.p[0] + q.ri * (-.42 + v * k.t), st = [.12, .62, 1.12, 1.62].filter(z => z < k.d - .05); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .8, { was: q.raum }); k.sfx(q.schritt, .05, .8, { dist: 3, dauer: k.d }); k.sfx('atem', .3, .5, { dist: 3 }); station(k, f); luft(k, f); if (f !== 'gruen') spuren(k, f, x);
    const neig = 5 + 2.5 * Math.sin(k.t * 3.1), F = H.traegt(k, f, [[0, q.p[0] - q.ri * .42, q.p[1], q.boden], [9, q.p[0] + q.ri * (-.42 + v * 9), q.p[1], q.boden, 'lin']], { blick: q.ri > 0 ? 0 : 180, legs: 'walk', lean: neig * 1.1, emo: 'strain', sp: { hair: 'nilsflach' }, neig, ...(f === 'gelb' ? { breit: 1.7 } : {}) });
    if (f === 'gelb') k.draw(c => { const s = (F.ppm || F.s * 400) / 400, bob = Math.abs(Math.sin(k.t * 5.6)) * 7, li = (x, w, col) => { c.beginPath(); c.moveTo(x, -786); c.lineTo(x, -6); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; c.translate(F.x === undefined ? F.hip[0] : F.x, (F.y || 0) - (118 + bob) * s); c.rotate((neig + Math.sin(k.t * 5.6) * 1.3) * D); c.scale(s, s); li(0, 9, INK); li(7, 4, 'rgba(255,255,255,.4)'); });   // zwei Fluegel: Fuge in der Mitte, liegt genau auf H.traegt
    if (f === 'gruen') { k.fx('spritzwasser', { welt: [x, q.p[1] + .1, -.35], L: st, ri: 1 }); k.draw(c => { for (let i = 0; i < 4; i++) { const u = (k.t * .8 + i / 4) % 1, p = k.p3(x, q.p[1] + .12, -.34); c.globalAlpha = (1 - u) * .7; c.strokeStyle = '#ffffff'; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * (.22 + .75 * u), p.ppm * (.05 + .15 * u), 0, 0, 7); c.stroke(); } }); } luft(k, f, 1); };

  // ---- Holzkeil auf dem Stein: Keil aus Dreiecksprisma, in der Welt gerechnet, Bleistift-Dreieck auf der Schraege (wie der Keil in e11_klein zimmerk). dir = Richtung des duennen Endes in Grad ----
  const KS = 1.6, keil = (k, [x, y, z], dir, o = {}) => k.draw(c => { const a = dir * D, l = .075 * KS, b = .027 * KS, h = .042 * KS, Q = (u, v, w) => k.p3(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, z + w), fl = (p, f) => { let A2 = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; A2 += q.x * r.y - r.x * q.y; }); return { p, f, vorn: A2 }; }, bahn = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); };
    const m = Q(0, 0, 0), lw = m.ppm * .0062; if (z < .05) { const s = [Q(l + .01, -b - .012, -z), Q(l + .05, b + .02, -z), Q(-l + .05, b + .035, -z), Q(-l - .015, -b - .01, -z)]; bahn(s); c.fillStyle = `rgba(48,18,30,${.42 * (1 - z / .05)})`; c.fill(); }
    const T1 = [Q(l, -b, 0), Q(l, b, 0)], T2 = [Q(-l, -b, 0), Q(-l, b, 0)], T3 = [Q(-l, -b, h), Q(-l, b, h)], F = [fl([T1[0], T1[1], T3[1], T3[0]], '#ecc68e'), fl([T2[1], T2[0], T3[0], T3[1]], '#b98549'), fl([T1[0], T3[0], T2[0]], '#cf9c5c'), fl([T1[1], T2[1], T3[1]], '#cf9c5c')].filter(q => q.vorn < 0);
    c.lineJoin = 'round'; for (const q of F) { bahn(q.p); c.strokeStyle = INK; c.lineWidth = lw * 2.3; c.stroke(); } for (const q of F) { bahn(q.p); c.fillStyle = q.f; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * .8; c.stroke(); }
    const O = (u, v) => Q(u, v, h * (l - u) / (2 * l) + .001), ln = (p, w, f) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
    for (const v of [-.7, -.35, .1, .45, .8]) ln([O(-l * .9, v * b), O(-l * .2, (v + .08) * b), O(l * .85, v * b)], lw * .35, 'rgba(150,96,44,.45)');
    const g = [[.034 * KS, 0], [-.036 * KS, -.0195 * KS], [-.036 * KS, .0195 * KS]].map(q => O(...q)); ln([g[0], g[1], g[2], g[0]], lw * 1.0, '#4a4650'); ln([O(.031 * KS, .001), O(-.034 * KS, -.0165 * KS)], lw * .5, 'rgba(74,70,80,.6)'); });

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
    sitz(k, { sp: OBEN, arms: [[0, 'lap'], [.2, { L: [.2, .66, 'relax', 0, 'front', undefined, .2], R: [-.2, .8, 'relax', 0, 'front', undefined, .4] }]], emo: [[0, 'c_falten'], [.95, 'c_auge']], look: [[0, 0, .3], [.3, -.4, .8], [1.0, 0, .1]], pitch: [[0, .15], [.5, .3], [1.1, .1]], lean: [[0, 0], [.6, 4]] }); karton(k); wetter(k);
  });
  // 6 Stein von oben: die bunte Hand legt drei Keile nacheinander hin, der dritte liegt verkehrt, zwei Finger drehen ihn, bis alle drei Dreiecke in dieselbe Richtung zeigen · danach bleibt es liegen, nur Regen · Holz auf Stein
  S([2, 'Drei'], L, { fahrt: 'e11_leuchtturm_s_keile', off: -.1 }, k => {
    k.cam([[0, 960, 540, 1], [3.6, 960, 545, 1.06], [k.d, 925, 550, 1.18]]);
    k.weg([.1, 1, 'lin']); k.hand(2.5, .7); sturm(k); X.meer(k); karton(k);
    const Z = [[.24, -1.12], [.45, -1.15], [.66, -1.18]], t0 = [.12, .95, 1.85], DIR = X.KEILDIR, dreh = 3.0; const E = [];
    let hand = [.0, -.82, .3], art = 'pinz'; Z.forEach(([x, y], i) => { const u = (k.t - t0[i]) / .62; if (u < 0) return; const w = gl(clamp(u)), z = .012 + .2 * (1 - w) ** 1.0 * (1 - w) + .1 * Math.sin(Math.PI * w), px = mix(0, x, w), py = mix(-.84, y, w), wi = i === 2 ? DIR + 118 * (1 - gl((k.t - dreh) / .62)) : DIR; E.push([[px, py, u >= 1 ? 0 : z], wi]); const weg = gl((u - 1.12) / .4); if (i < 2 || k.t < dreh - .5) hand = [mix(px, .0, weg), mix(py, -.82, weg), z + .02 + .25 * weg]; k.sfx('ablegen', t0[i] + .62, .5, { dist: 1.5 }); k.sfx('holz', t0[i] + .63, .4, { dist: 1.5 }); });
    if (k.t >= dreh - .5) { const an = gl((k.t - dreh + .45) / .4), ab = gl((k.t - dreh - .85) / .5), q = an * (1 - ab), sw = Math.sin(clamp((k.t - dreh) / .62) * Math.PI) * .03; hand = [mix(.0, Z[2][0] + sw, q), mix(-.82, Z[2][1], q), mix(.3, .04, q)]; } k.sfx('holz', dreh + .1, .3, { dist: 1.5 });
    E.forEach(e => keil(k, ...e)); const lang = k.t > dreh + 1.35;
    A(k, 'duhut', [.29, -.86], { blick: -50, legs: 'sitfloor', sp: { ...OBEN, aermel: 3 }, arms: { L: [.5, .5, 'pinz', 0, 'front'], R: [-.2, .8, 'relax', 0, 'front'] }, greif: { L: { welt: hand, k: lang ? 0 : 1 }, R: { welt: [.46, -.93, .16], k: 1 } }, look: [0, .8], pitch: .3 }); wetter(k, .25);
  });
  // 7 UEBERBLENDUNG: der Keil unter der Kinderzimmertuer von frueher, Dreieck, Lichtstreifen · 1 s nichts als Staub im Licht · Nacht, ganz still
  S([2, 'oben'], 'e11_klein_zimmerk', { fahrt: 'e11_klein_zimmerk_c_keil' }, k => {
    k.trans('dissolve', .55); k.weg([.2, 1, 'lin']); k.cam([[0, 1010, 575, 1.1], [k.d, 1040, 590, 1.2]]); k.hand(2, .6); k.draw(c => { const p = k.p3(.575, -.28, .02), r = p.ppm * .34, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(255,206,130,.95)'); g.addColorStop(.35, 'rgba(255,190,110,.6)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.globalCompositeOperation = 'color-dodge'; c.globalAlpha = .42; c.fillStyle = g; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .4, { was: 'r_nacht' }); k.sfx('m_klang', .1, .3, { dauer: 1.7 }); H.staub(k, [.2, 1.0], [-.9, -.1], [.03, .5], 34, { farbe: '#ffe2a0', wind: .02 });
  });

  // ================================================== Zeile 3 und 4: jetzt versteht DU ==================================================
  // 8 DU nah unter der Krempe, Haende im Schoss · Blick unten auf den Keilen, nach „gewartet" langsam hoch ins Leere, Brauen innen hoch · Wind, Atem
  S(3, L, NAH, k => {
    const g = k.w('gewartet'), b = k.w('klopft'); k.weg([.6, .86, 'lin']); k.hand(2.5, .7); sturm(k); k.sfx('atem', b + .45, .5, { dist: 1.2 }); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: 'lap', emo: [[0, 'neutral'], [g, 'c_falten'], [b + .2, 'sad']], look: [[0, .4, .8], [g, .4, .8], [g + .15, .1, .1], [b, .1, .1], [b + .15, -.35, .15]], pitch: [[0, .22], [g + .1, .22], [g + .6, 0]], tilt: [[0, 0], [b, 0], [b + .7, 4]] }); karton(k); wetter(k);
  });
  // 9 bis 11 DREIMAL DASSELBE BILD: die Tuer kommt auf zwei Beinen von links herein, schwer und schief · Sand, Wasser mit Spritzern, Schnee mit Hausschuhspuren · Musik geht auf, Schritte und Schnaufen
  S(4, ORT.rot.set, opt('rot'), k => { k.mood('m_warm2'); k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'rot'); });
  S([4, 'ganze'], ORT.gruen.set, opt('gruen'), k => { k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'gruen'); });
  S([4, 'gebracht'], ORT.gelb.set, { ...opt('gelb'), off: .5 }, k => { k.weg([.2, .55, 'lin']); k.hand(4, 1); geht(k, 'gelb'); });
  // 12 Nur DUs Gesicht, 1 s: die Augen werden feucht, sonst nichts · Atem stockt
  S([4, 'Dreimal'], L, { ...NAH, off: 1.02 }, k => {
    k.weg([.88, 1, 'lin']); k.hand(2, .6); sturm(k, .35); k.sfx('atem', .35, .55, { dist: 1 }); X.meer(k); tuer(k);
    sitz(k, { sp: OBEN, arms: 'lap', emo: [[0, 'c_falten'], [.55, 'c_feucht']], traenen: [[0, .12], [1.0, .42]], look: [[0, 0, 0], [.5, 0, 0], [.65, .1, .25]], noblink: 1, squash: [[.3, 0], [.55, -.02], [.9, 0]] }); karton(k); wetter(k);
  });

  // ================================================== Zeile 5 und 6 ==================================================
  // 13 DU nimmt den Hut mit beiden Haenden ab, haelt ihn vor sich an der Krempe, sieht ihn an, die Finger druecken · Haar weht frei · Stoff
  S(5, L, NAH, k => {
    const f = k.w('fest'); k.weg([0, .32, 'sanft']); k.hand(2.5, .7); sturm(k); k.sfx('stoff', .1, .6, { dist: 1.5 }); k.sfx('stoff', f, .4, { dist: 1.5 }); X.meer(k); tuer(k); karton(k);
    sitz(k, { wer: 'du', arms: [[0, 'hut_aufsetzen'], [.12, 'hut_halten']], hold: { B: 'hut' }, traenen: .3, emo: [[0, 'sad'], [f + .1, 'worried']], look: [[0, 0, -.3], [.3, 0, .8], [k.d, 0, .8]], pitch: [[0, 0], [.6, .28]], lean: [[f - .1, 0], [f + .3, 4]] }); wetter(k);
  });
  // 14 Armbanduhr wie in Kapitel 16, jetzt zwanzig vor sechs · Handgelenk zittert, Tropfen · Ticken
  S(6, L, { fahrt: 'e11_leuchtturm_s_sitz' }, k => { k.weg([.1, .3, 'lin']); k.hand(6, 1.3); k.schaerfe(.3, 14); sturm(k); k.sfx('r_uhr', 0, .7, { dist: 1.2, dauer: .9 }); k.sfx('stoff', 0, .4, { dist: 1.5 }); X.meer(k); tuer(k); X.uhrbild(k, 17, 40); wetter(k); });
  // 15 DU steht auf, Hut fest in beiden Haenden: Oberkoerper vor, Knie druecken, steht, Kopf dreht sich zur Tuer hinter ihm · Stoff, Schritt auf Stein · Anschluss an Kapitel 18
  S([6, 'sechs'], L, { fahrt: 'e11_leuchtturm_s_sitz', off: .12 }, k => {
    k.weg([.55, .75, 'lin']); k.hand(3.5, 1); sturm(k, .55); k.sfx('stoff', .05, .6, { dist: 2 }); k.sfx('schritte_stein', .45, .5, { dist: 2, dauer: .3 }); X.meer(k); tuer(k); karton(k);
    A(k, 'du', [[0, 0, -.5], [.5, .02, -.68, 'sanft']], { blick: [[0, -90], [.6, -90], [1.2, -50]], sp: { aermel: 3, ...X.wehen(k, .8) }, legs: [[0, 'sitfloor'], [.08, 'crouch'], [.38, 'stand']], lean: [[0, 4], [.15, 14], [.6, 0]], arms: 'hut_halten', hold: { B: 'hut' }, emo: [[0, 'c_falten'], [.45, 'determined']], look: [[0, 0, .3], [.4, 0, 0], [.6, .7, 0]] }); wetter(k);
  });
};
