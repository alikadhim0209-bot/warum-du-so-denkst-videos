// Kapitel 4, Version 2 – Stopptanz im Kindergarten: DU hebt ein Bein, die Welt bleibt stehen.
// Echte Kamera (sets/fahrten/kindergarten.py sto1-sto12), Figuren in der Welt, ruhiges Spiel.
// Raum: Regal mit Rekorder hinten rechts (Erzieherin davor), Uhr im Regenbogen steht auf zehn nach zehn, Bank der Ausgeschiedenen an der vierten Wand.
// Gefuehrte Dinge: Ball (auf dem Kopf von kiga1, spaeter in der Luft), Stuhl unter kiga2, Muetze + Rucksack von kiga4 (ausgeschieden), Zettel.
module.exports = (S, { P, EASE, shape, line, rr, ell, poly, smooth, col, INK, Look }) => {
  // ---------- Requisiten ----------
  P.reg('sto_stuhl', c => { // Kinderstuhl schraeg von vorn, Ursprung = Boden Mitte, Sitz 136 hoch
    for (const [x, y] of [[-52, -26], [66, -26], [-66, 0], [52, 0]]) { line(c, [[x, y], [x, -130]], 26); line(c, [[x, y], [x, -130]], 13, '#e0a45e'); }
    for (const x of [-48, 62]) { line(c, [[x, -140], [x, -262]], 26); line(c, [[x, -140], [x, -262]], 13, '#e0a45e'); }
    shape(c, rr(-72, -276, 158, 72, 20), '#37a86b', { shW: 18 }); shape(c, poly([[-80, -132], [62, -132], [84, -164], [-60, -164]]), '#4cc07e', { sh: false }); shape(c, rr(-82, -136, 146, 22, 8), '#37a86b', { sh: false }); });
  P.reg('sto_uhr', (c, o) => { // Stoppuhr, Ursprung = Mitte
    shape(c, rr(-20, -186, 40, 50, 8), '#c9d0de', { lw: 9, shW: 12 }); shape(c, rr(-38, -212, 76, 36, 14), '#ff4b5c', { lw: 9, shW: 12 });
    shape(c, ell(0, 0, 150), '#ffd23e', { shW: 40 }); shape(c, ell(0, 0, 118), '#ffffff', { lw: 9, shW: 22 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(c, [[Math.sin(a) * 96, -Math.cos(a) * 96], [Math.sin(a) * 106, -Math.cos(a) * 106]], 7); }
    const a = (o.sek || 0) / 10 * 6.283; line(c, [[-Math.sin(a) * 22, Math.cos(a) * 22], [Math.sin(a) * 84, -Math.cos(a) * 84]], 14, '#ff4b5c'); shape(c, ell(0, 0, 14), INK, { lw: 0, sh: false }); });
  P.reg('sto_zettel', (c, o) => { // Zettel mit Wachsmalkreide, Ursprung = Mitte; o.d = Drehung 0 (Rueckseite) .. 1 (Vorderseite), o.art 'du' | 'zwei'
    const d = o.d === undefined ? 1 : o.d, k = Math.max(.06, Math.abs(Math.cos(d * Math.PI))); c.save(); c.scale(k, 1); shape(c, poly([[-150, -104], [146, -110], [152, 102], [-146, 108]]), '#fffaf0', { shW: 18 });
    if (d > .5) { const K = (p, w, f) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); };
      if (o.art === 'zwei') { K([[-34, -44], [-8, -66], [26, -56], [32, -26], [-2, 14], [-38, 52], [40, 48]], 17, '#e2263c'); }
      else { c.beginPath(); smooth([[-128, -72], [-50, -90], [60, -88], [128, -66], [130, 10], [96, 44], [-20, 46], [-52, 80], [-56, 44], [-116, 32]])(c); c.lineWidth = 8; c.strokeStyle = col('#2f8fdc'); c.stroke();
        K([[-92, -52], [-56, -56], [-70, -26], [-54, -4], [-92, 10]], 13, '#e2263c'); K([[-28, -54], [10, -56], [-14, 12]], 13, '#e2263c'); K([[-24, -20], [6, -22]], 10, '#e2263c');
        c.beginPath(); c.arc(74, -44, 14, 0, 7); c.lineWidth = 8; c.strokeStyle = col('#37a86b'); c.stroke(); K([[74, -30], [74, 4], [72, 32]], 8, '#37a86b'); K([[74, 4], [100, 12], [92, 26]], 8, '#37a86b'); K([[46, -16], [102, -18]], 8, '#37a86b'); } }
    c.restore(); });

  // ---------- Stellung ----------
  const D = [0, -.1], K1 = [-1.12, .35], K2 = [1.0, .45], K3 = [-.5, 1.3], K4 = [.2, 1.6], ER = [2.9, 2.0], FERTIG = { hat: 'beanie', hatC: '#e8453c', backpack: '#2f8fdc' };
  const K2R = [1.5, -.05], K2H = [.5, 1.3], K3H = [-.12, 1.55], K2S = [1.25, .35]; // kiga2/kiga3 je Blickrichtung etwas versetzt, damit niemand verdeckt ist
  const wo = { kiga1: K1, kiga2: K2, kiga3: K3, kiga4: K4 }, PH = { kiga1: .9, kiga3: 2.5, kiga4: 4.2 }, BL = { kiga1: -48, kiga2: -118, kiga3: -78, kiga4: -100 };
  const hoch = (k, w, m) => -m * k.p3(w).ppm; // Hoehe ueber dem Boden als dy
  // Tanz: T = Sekunden seit dem Stopp; T = 0 ist genau die Haltung, in der die Welt stehen bleibt (kiga2 dann oben in der Luft)
  const kind = (k, n, T = 0, o = {}) => {
    const w = o.welt || wo[n]; let z;
    if (n === 'kiga2') { const h = .36 * Math.abs(Math.cos(T * 3.6)); z = { dy: hoch(k, w, h), legs: h > .07 ? 'jump' : 'stand', lean: 5, tilt: 6 * Math.cos(T * 3.6), arms: { L: [.62, -.5 - h * .8, 'open'], R: [.7, -.4 - h * .8, 'open'] }, emo: 'joy' }; }
    else { const a = T * 7.2 + PH[n], s = Math.sin(a), c = Math.cos(a), leis = n === 'kiga4' ? .5 : 1; z = { dy: hoch(k, w, .055 * leis * Math.abs(s)), lean: c * 9 * leis, tilt: -c * 7 * leis, arms: { L: [.66, -.3 + .42 * s * leis, 'open'], R: [.66, -.3 - .42 * s * leis, 'open'] }, legs: n === 'kiga3' ? 'wide' : 'stand', emo: { kiga1: 'happy', kiga3: 'joy', kiga4: 'neutral' }[n] }; }
    return k.actor(n, { sp: n === 'kiga2' ? { dims: { leg: 92 } } : undefined, welt: w, blick: BL[n], ruhig: true, noblink: true, ...z, ...o }); };
  const RUHE = { legs: 'stand', arms: 'down', lean: 0, tilt: 0, dy: 0, emo: 'neutral' };
  const erz = (k, o = {}) => k.actor('erzieherin', { welt: ER, blick: 152, kopf: 62, ruhig: true, emo: 'deadpan', arms: { R: [.02, .06, 'point', 0, 'front', undefined, .86], L: [.02, .5, 'grip', 0, 'front', undefined, .55] }, hold: { L: 'cup' }, ...o });
  const BEIN = { dims: { leg: 98 } }; // etwas laengere Beine: man muss sehen, welcher Fuss steht
  const du = (k, o) => k.actor('du5', { welt: D, sp: BEIN, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const duTanz = t => { const a = t * 7.2 + 1.2, s = Math.sin(a), c = Math.cos(a); return { lean: c * 7, tilt: -c * 6, arms: { L: [.62, -.2 + .35 * s, 'open'], R: [.62, -.2 - .35 * s, 'open'] } }; };
  const WAAGE = { L: [.86, .12, 'open'], R: [.86, .02, 'open'] }, wackel = (t, m = 1) => (Math.sin(t * 2.6) * 2.2 + Math.sin(t * 6.1) * .9) * m; // steht auf einem Bein: kleines, langsames Ausgleichen
  const BANK = [-1.05, -3.92], raus = (k, o = {}) => k.actor('kiga4', { welt: BANK, blick: 88, ruhig: true, legs: 'sit', seat: 136, dangle: true, emo: 'deadpan', arms: 'lap', sp: FERTIG, schlag: 0, tiefe: -.24, ...o });
  const ball = (k, w, h, o = {}) => k.prop('ball', { welt: w, hoch: h, s: .62, breit: .13, ...o });
  const fuss = (k, w) => { const p = k.p3(w); return { from: [p.x, p.y] }; };
  const stuhl = (k, o = {}) => k.prop('sto_stuhl', { welt: [K2[0] + .02, K2[1] + .06], breit: .24, ...o });

  // 1 Lange Fahrt am Klotzturm vorbei: alle tanzen
  S(1, 'kindergarten_a', { fahrt: 'kindergarten_sto1' }, k => {
    k.trans('dissolve', .3); k.mood('froehlich'); k.weg([0, .72, 'lin']); k.hopSfx(.2, k.d, 2.29, .3); const T = k.t - 2.64;
    erz(k); kind(k, 'kiga4', T); kind(k, 'kiga3', T); kind(k, 'kiga1', T); kind(k, 'kiga2', T, { welt: K2R });
    du(k, { blick: -112, ...duTanz(k.t), dy: hoch(k, D, .05 * Math.abs(Math.sin(k.t * 7.2 + 1.2))), emo: 'smile' });
  });
  // 2 "Die Musik geht aus." Sie drueckt, ohne hinzusehen
  S([1, 'Die'], 'kindergarten_a', { fahrt: 'kindergarten_sto2' }, k => {
    const a = k.w('aus') + .06, d = k.kf([[0, 0], [a - .12, 0], [a, 1, 'in']]); k.weg([.1, .5, 'lin']); k.schaerfe(2.6, 5); k.sfx('click', a, 1);
    if (k.t < a) { const p = k.p3(2.45, 2.4, 1.1); k.fx('notes', { x: p.x, y: p.y - 40, n: 4 }); }
    erz(k, { arms: { R: [.02, .02 + .07 * d, 'point', 0, 'front', undefined, .9], L: [.02, .5, 'grip', 0, 'front', undefined, .55] }, noblink: true });
  });
  // 3 "... und wer sich bewegt": Ihn juckt die Nase
  S([1, 'wer'], 'kindergarten_a', { fahrt: 'kindergarten_sto6', off: -.1 }, k => {
    const b = k.w('bewegt') - .06; k.weg([.35, .6, 'lin']); k.schaerfe(2.2, 7);
    kind(k, 'kiga3', 0, { welt: [.35, 1.5] });
    k.actor('kiga4', { welt: [-.8, .35], blick: -78, ruhig: true, noblink: true, legs: 'oneleg', emo: [[0, 'awkward'], [b + .16, 'calm']], look: [[0, .15, .8]], lean: 0, arms: [[0, { L: [.8, -.2, 'open'], R: [.8, .1, 'open'] }], [b, 'mouth']] });
  });
  // 4 "... fliegt raus." Umschnitt: Er sitzt schon. Mit Muetze und Rucksack.
  S([1, 'fliegt'], 'kindergarten_a', { fahrt: 'kindergarten_sto3' }, k => { k.weg(.3); k.cam([1010, 540, 1.18]); k.sfx('thud', .02, .5); raus(k, { noblink: true }); });
  // 5 DU hebt ein Bein, mitten im Tanz bleibt die Welt stehen
  S(2, 'kindergarten_a', { fahrt: 'kindergarten_sto4' }, k => {
    const b = k.w('einem') - .08, h = k.w('Bein') + .28; k.freeze([[h, 99]], fuss(k, D)); k.weg([.35, .6, 'lin']); k.schaerfe(3, 3); k.sfx('slide_up', b, .4); const T = k.wt - h, q = duTanz(k.t), m = k.kf([[b - .1, 1], [b + .2, 0]]);
    kind(k, 'kiga3', T, { welt: K3H }); kind(k, 'kiga2', T, { welt: K2H }); kind(k, 'kiga1', T);
    du(k, { zu: [-.35, -1.9], legs: [[0, 'stand'], [b, 'high']], lean: q.lean * m + wackel(k.t) * (1 - m), tilt: q.tilt * m, dy: hoch(k, D, .05 * m * Math.abs(Math.sin(k.t * 7.2 + 1.2))), arms: k.t < b ? q.arms : [[0, q.arms], [b, WAAGE]], emo: [[0, 'smile'], [b, 'neutral']], look: [0, .1] });
  });
  // 6 Fahrt rueckwaerts durch die stehenden Kinder: nur DU schaut sich um
  S(3, 'kindergarten_a', { fahrt: 'kindergarten_sto12' }, k => {
    k.freeze(true); k.weg([.08, .66, 'lin']); raus(k); kind(k, 'kiga1');
    du(k, { blick: 72, legs: 'high', arms: WAAGE, lean: wackel(k.t), kopf: [[0, 40], [.45, 40], [1.05, -46, 'io']], look: [[0, .3, 0], [.45, .3, 0], [.6, -.5, 0]], emo: 'neutral' }); kind(k, 'kiga2', 0, { welt: K2S }); kind(k, 'kiga3');
  });
  // 7 "Richtig gut." Von unten: Luft unter den Fuessen
  S([3, 'Richtig'], 'kindergarten_a', { fahrt: 'kindergarten_sto5', off: -.05 }, k => {
    k.freeze(true); k.weg([.1, .8, 'lin']); const b = .78;
    kind(k, 'kiga2', 0, { blick: -140 });
    du(k, { welt: [.15, .42], zu: [1.0, .42], legs: 'high', arms: WAAGE, lean: k.kf([[0, 2], [.12, 2], [.5, 13], [b, 13], [b + .4, 1]]) + wackel(k.t, .5), look: [[0, .5, .9], [b, .5, .9], [b + .1, 0, 0]], pitch: [[0, .6], [b, .6], [b + .3, 0]], kopf: [[0, 0], [b, 0], [b + .4, -46, 'io']], emo: 'neutral', noblink: true });
  });
  // 8 "Keiner wackelt." Eine Hand vor der Brille, dann ein Finger
  S([3, 'Keiner'], 'kindergarten_a', { fahrt: 'kindergarten_sto6' }, k => {
    k.freeze(true); const p = k.w('wackelt') + .12; k.weg([.1, .38, 'lin']); k.schaerfe(2.2, 6); k.sfx('boing', p + .12, .3);
    kind(k, 'kiga1', 0, { blick: -14 });
    du(k, { welt: [-.38, .2], zu: K1, legs: 'oneleg', lean: k.kf([[0, -2], [p, -2], [p + .2, -8]]) + wackel(k.t, .5), noblink: true, emo: 'neutral', arms: k.t < p ? { L: [.82, -.42 + Math.sin(k.t * 9) * .16, 'open', 0, 'front'], R: [.24, .9, 'relax'] } : [[0, { L: [.82, -.42, 'open', 0, 'front'], R: [.24, .9, 'relax'] }], [p, { R: [.24, .9, 'relax'], L: [1, -.42, 'point', 0, 'front'] }]] });
  });
  // 9 "Keiner blinzelt." Nase an Nase. Einer blinzelt.
  S([3, 'Keiner', 2], 'kindergarten_a', { fahrt: 'kindergarten_sto6' }, k => {
    k.freeze(true); const z = k.w('blinzelt') + .22; k.weg(1); k.schaerfe(1.7, 9);
    kind(k, 'kiga1', 0, { welt: [-1.13, .3], blick: -8, lean: 0, tilt: 3 });
    du(k, { welt: [-.44, .22], zu: [-1.13, .3], legs: 'oneleg', lean: -2 + wackel(k.t, .3), noblink: true, emo: [[0, 'curious'], [z, 'sleep'], [z + .2, 'annoyed']], arms: 'down' });
  });
  // 10 Vierzig Minuten in vier Schnitten, die Uhr steht. Erst schauen, dann helfen, dann spielen, dann schlafen.
  S(4, 'kindergarten_a', { fahrt: 'kindergarten_sto7' }, k => {
    k.freeze(true); const c0 = [.44, .88, 1.32], i = c0.filter(t => k.t >= t).length; k.weg(.2); for (const t of [0, ...c0]) k.sfx('tick', t + .02, .7);
    kind(k, 'kiga3'); if (i) stuhl(k); kind(k, 'kiga2'); kind(k, 'kiga1'); if (i > 1) ball(k, [K1[0] + .01, K1[1] - .02], .97, { free: true, schatten: 0 });
    const w = wackel(k.t + i, .6), p = [{ welt: [-.1, .05], zu: K2, emo: 'think', arms: 'thinkN', look: [.3, -.5] }, { welt: [.26, .48], zu: K2, emo: 'neutral', arms: { L: [.3, .7, 'palm', 0, 'front', undefined, .8], R: [.3, .7, 'palm', 0, 'front', undefined, .8] }, look: [.4, .5] }, { welt: [-.5, .12], zu: K1, emo: 'smug', arms: 'crossed', look: [0, -.5] }, { welt: [-.5, .2], blick: -70, emo: 'sleep', arms: 'down', lean: -13, tilt: -12, talk: .25 }][i];
    du(k, { legs: 'oneleg', noblink: true, ...p, lean: (p.lean || 0) + w });
  });
  // 11 Ueber die Schulter: Die Uhr steht immer noch auf zehn nach zehn
  S([4, 'dass'], 'kindergarten_a', { fahrt: 'kindergarten_sto11' }, k => {
    k.freeze(true); const b = k.w('lange') + .1; k.weg([0, .8, 'lin']); stuhl(k); kind(k, 'kiga2');
    du(k, { welt: [-.66, .15], blick: [[0, 74], [b, 74], [b + .6, -62, 'io']], legs: 'oneleg', lean: wackel(k.t), look: [[0, 0, -.6], [b, 0, -.6], [b + .2, 0, 0]], emo: 'deadpan', noblink: k.t > b, arms: 'down' });
  });
  // 12 Fuss ab
  S(5, 'kindergarten_a', { fahrt: 'kindergarten_sto9' }, k => {
    const r = k.w('ab') + .06; k.freeze([[-9, r]]); k.weg([.2, .4, 'lin']); k.schaerfe(1.3, 7); k.sfx('thud', r, .8);
    kind(k, 'kiga1'); du(k, { blick: -28, legs: [[0, 'high'], [r - .33, 'stand']], arms: WAAGE, lean: k.t < r ? wackel(k.t, .7) : 0 }); k.fx('dust', { ...fuss2(k, [.06, -.1]), t0: r, s: .7 });
  });
  function fuss2(k, w) { const p = k.p3(w); return { x: p.x, y: p.y }; }
  // 13 Alles faellt an seinen Platz: Ball vom Kopf, Maedchen auf den Stuhl
  S([5, 'ab'], 'kindergarten_a', { fahrt: 'kindergarten_sto7', off: .24 }, k => {
    k.weg(.2); const f = .2; k.sfx('thud', f, .7); k.sfx('boing', .42, .35);
    kind(k, 'kiga3'); stuhl(k); kind(k, 'kiga2', 0, { welt: [K2[0], K2[1]], dy: hoch(k, K2, k.kf([[0, .4], [f, .335, 'in']])), legs: [[0, 'jump'], [f - .05, 'stand']], look: [[0, 0, 0], [f + .1, 0, 1]], pitch: [[f + .05, 0], [f + .3, .8]], emo: [[0, 'joy'], [f + .1, 'neutral']], arms: [[0, { L: [.62, -.78, 'open'], R: [.7, -.69, 'open'] }], [f, 'down']] });
    kind(k, 'kiga1', 0, { look: [[0, 0, 0], [.3, 0, -.9]], emo: [[0, 'happy'], [.25, 'neutral']] }); ball(k, [K1[0] + k.kf([[0, .01], [.42, .3, 'lin'], [.84, .52, 'lin']]), K1[1] - .1], k.kf([[0, .97], [.08, .97], [.42, .1, 'in'], [.62, .34, 'out'], [.84, .1, 'in']]), { rot: k.t * 160 });
    du(k, { welt: [-.16, -.05], zu: [.9, -1.7], emo: 'deadpan', noblink: true });
  });
  // 14 "Die Musik geht wieder an."
  S([5, 'Die'], 'kindergarten_a', { fahrt: 'kindergarten_sto2' }, k => {
    const a = k.w('an') + .04, d = k.kf([[0, 0], [a - .12, 0], [a, 1, 'in']]); k.weg([.9, .6, 'lin']); k.schaerfe(2.4, 5); k.sfx('click', a, 1);
    if (k.t > a) { const p = k.p3(2.45, 2.4, 1.1); k.fx('notes', { x: p.x, y: p.y - 40, n: 4 }); }
    erz(k, { noblink: true, look: [[0, 0, 0], [a + .1, -.7, .4]], arms: { R: [.02, .02 + .07 * d, 'point', 0, 'front', undefined, .86], L: [.02, .5, 'grip', 0, 'front', undefined, .55] } });
  });
  // 15 "Du bist raus, Schatz." Von unten, ueber DUs Schulter
  S(6, 'kindergarten_a', { fahrt: 'kindergarten_sto11' }, k => {
    const r = k.w('raus') - .1; k.weg([.4, .75, 'lin']); k.schaerfe(3.4, 4); kind(k, 'kiga2', k.t, { welt: [1.75, 1.35] });
    erz(k, { welt: [.5, .5], zu: [-.6, -.3], kopf: 0, lean: [[0, -8], [.5, -14]], look: [-.2, .5], emo: [[0, 'smile'], [1.35, 'neutral']], arms: [[0, { L: [.02, .5, 'grip', 0, 'front', undefined, .55], R: [.24, .95, 'relax'] }], [r, { L: [.02, .5, 'grip', 0, 'front', undefined, .55], R: [.7, .2, 'palm', 0, 'front', undefined, .5] }]] });
    du(k, { welt: [-.6, -.1], zu: [.5, .5], look: [0, -.7], pitch: -.5 });
  });
  // 16 "Du hast gewackelt." DU schaut zu ihr hoch, dann zu uns. Hinten tanzt eine auf dem Stuhl.
  S([6, 'Du', 2], 'kindergarten_a', { fahrt: 'kindergarten_sto4' }, k => {
    const g = k.we('gewackelt') - .1; k.weg([.4, .75, 'lin']); k.schaerfe(2.2, 6); kind(k, 'kiga1', k.t + 2);
    erz(k, { welt: [.27, .66], zu: [.14, -.62], kopf: 0, look: [0, .8], arms: 'crossed', hold: null });
    du(k, { welt: [.14, -.62], blick: -62, kopf: [[0, 46], [g, 46], [g + .5, 0, 'io']], look: [[0, .5, -.8], [g, .5, -.8], [g + .12, 0, 0]], pitch: [[0, -.5], [g, -.5], [g + .5, 0]], emo: 'deadpan', noblink: true });
      });
  // 17 "Da kapierst du es." Die Bank der Ausgeschiedenen
  S(7, 'kindergarten_a', { fahrt: 'kindergarten_sto3' }, k => {
    const e = k.w('es'); k.weg([.25, .75, 'lin']); raus(k);
    du(k, { welt: [-.2, -3.92], blick: 92, legs: 'sit', seat: 122, dangle: true, tiefe: -.24, schlag: 0, arms: 'lap', look: [[0, 0, .7], [e, 0, .7], [e + .1, .2, -.4]], pitch: [[0, .5], [e, .5], [e + .3, -.15]], emo: [[0, 'neutral'], [e + .15, 'smug']], noblink: k.t > e });
  });
  // 18 "Bein hoch."
  S([7, 'Bein'], 'kindergarten_a', { fahrt: 'kindergarten_sto8' }, k => {
    const h = k.w('hoch') + .22, W = [-.52, -1.15]; k.freeze([[h, 99]], fuss(k, W)); k.weg(.2); k.sfx('slide_up', h - .3, .6); const T = k.wt - h;
    erz(k); kind(k, 'kiga3', T); kind(k, 'kiga2', T); kind(k, 'kiga1', T); du(k, { welt: W, blick: 150, legs: [[0, 'stand'], [h - .3, 'high']], arms: [[0, 'down'], [h - .3, WAAGE]], emo: 'neutral', look: [.2, 0] });
  });
  // 19 "Die Welt macht Pause." Die Kamera faehrt durch die stehende Welt
  S([7, 'Die'], 'kindergarten_a', { fahrt: 'kindergarten_sto1', off: .12 }, k => {
    k.freeze(true); k.weg([.92, .5, 'lin']); erz(k); kind(k, 'kiga3'); kind(k, 'kiga1'); kind(k, 'kiga2', 0, { welt: K2R }); ball(k, [-.55, .75], 1.15);
    du(k, { welt: [-.52, -1.15], blick: 150, kopf: [[0, 0], [.35, 0], [.95, 60, 'io']], legs: 'high', arms: WAAGE, lean: wackel(k.t), emo: 'smug' });
  });
  // 20 "Bein runter. Es geht weiter."
  S([7, 'Bein', 2], 'kindergarten_a', { fahrt: 'kindergarten_sto4' }, k => {
    const r = k.w('runter') + .2; k.freeze([[-9, r]]); k.weg(.85); k.schaerfe(3, 3); k.sfx('thud', r, .6); k.hopSfx(r + .1, k.d, 2.29, .35);
    kind(k, 'kiga3', k.wt, { welt: K3H }); kind(k, 'kiga2', k.wt, { welt: K2H }); kind(k, 'kiga1', k.wt); ball(k, [-.55 + k.wt * .5, .75], Math.max(.1, 1.15 - 1.5 * k.wt * k.wt));
    du(k, { zu: [-.35, -1.9], legs: [[0, 'high'], [r - .33, 'stand']], arms: [[0, WAAGE], [r - .1, 'down']], lean: k.t < r ? wackel(k.t) : 0, emo: 'smug', look: [[0, 0, .2], [r + .25, 0, .2], [r + .4, .9, -.1]], noblink: k.t > r });
  });
  // 21 "Es muss genau ein Fuss am Boden sein." Drei Fuesse in der Luft, einer steht
  S(8, 'kindergarten_a', { fahrt: 'kindergarten_sto9' }, k => {
    k.freeze(true); k.weg([.2, .75, 'lin']); k.schaerfe(1.35, 6); kind(k, 'kiga2', 0, { welt: [-.42, .62], blick: -60 });
    du(k, { blick: -28, legs: 'high', lean: wackel(k.t), arms: WAAGE });
  });
  const buehne = (k, T, o = {}) => { k.weg(.6); erz(k); kind(k, 'kiga3', T); kind(k, 'kiga2', T); kind(k, 'kiga1', T); };
  // 22 "Huepfen geht."
  S([8, 'Hüpfen'], 'kindergarten_a', { fahrt: 'kindergarten_sto8' }, k => {
    k.freeze(true); buehne(k, 0); k.hopSfx(0, k.d, 2.5, .8);
    du(k, { welt: [[0, -1.45, -.95, 'lin'], [k.d, .3, -1.1, 'lin']], blick: -12, legs: 'hop', freq: 2.5, arms: WAAGE, emo: 'neutral' });
  });
  // 23 "Hinsetzen nicht."
  S([8, 'Hinsetzen'], 'kindergarten_a', { fahrt: 'kindergarten_sto8' }, k => {
    const z = k.w('nicht') - .04; k.freeze([[-9, z]]); buehne(k, k.wt); k.sfx('thud', z, .9); k.hopSfx(z + .1, k.d, 2.29, .3);
    du(k, { welt: [-.5, -1.15], blick: -60, legs: [[0, 'oneleg'], [z - .32, 'sitfloor']], arms: [[0, WAAGE], [z - .3, 'lap']], lean: k.t < z - .3 ? wackel(k.t) : 0, emo: 'neutral', look: [[0, 0, 0], [z + .2, 0, 0], [z + .32, -.9, -.2]], noblink: k.t > z });
  });
  // 24 "Normales Gehen zaehlt nicht"
  S([8, 'Normales'], 'kindergarten_a', { fahrt: 'kindergarten_sto8' }, k => {
    const z = k.w('nicht') - .2; buehne(k, k.t + 1.4); k.hopSfx(0, k.d, 2.29, .3);
    du(k, { welt: [[0, -1.7, -1.05, 'lin'], [z, -.45, -1.15, 'lin']], blick: -12, legs: [[0, 'walk'], [z, 'stand']], arms: [[0, 'walk'], [z, 'down']], emo: 'neutral', look: [[0, 0, 0], [z, 0, 0], [z + .12, -.9, 0]], kopf: [[0, 0], [z, 0], [z + .4, -38]], noblink: k.t > z });
  });
  // 25 Neben den Fuessen her, dicht am Klotzturm vorbei: der andere ist immer schon unterwegs
  S([8, 'da'], 'kindergarten_a', { fahrt: 'kindergarten_sto10' }, k => {
    k.weg([.2, .8, 'lin']); k.cam([960, 518, 1.06]); k.schaerfe(1.2, 7); for (let i = 0; i < 6; i++) k.sfx('thud', .1 + i * .45, .25); const T = k.t + 1.4;
    kind(k, 'kiga1', T, { welt: [-.75, .45] }); kind(k, 'kiga3', T, { welt: [.05, .55] }); kind(k, 'kiga2', T, { welt: [.95, .4] });
    du(k, { welt: [[0, -.56, -.6, 'lin'], [k.d, .84, -.6, 'lin']], blick: -6, legs: 'walk', arms: 'crossed', emo: 'neutral', look: [.1, 1], pitch: .9 });
  });
  const BALL = [.58, -.12]; // haengt neben DUs Kopf
  // 26 "Und getauscht wird auch nicht." Das Standbein kann nicht mehr; neben dem Kopf haengt ein Ball in der Luft
  S([8, 'Und'], 'kindergarten_a', { fahrt: 'kindergarten_sto4' }, k => {
    k.freeze(true); k.weg([.35, .7, 'lin']); k.schaerfe(3, 3); kind(k, 'kiga3', 0, { welt: K3H }); kind(k, 'kiga2', 0, { welt: K2H }); kind(k, 'kiga1'); const z = k.w('wird');
    du(k, { zu: [.3, -1.9], legs: 'oneleg', arms: WAAGE, lean: wackel(k.t, 1.2) + Math.sin(k.t * 31) * .5, emo: 'neutral', look: [[0, 0, 0], [.15, .9, -.1], [z, .9, -.1], [z + .1, .1, 1]], pitch: [[z, 0], [z + .3, .7]], noblink: true }); ball(k, BALL, 1.02);
  });
  // 27 "Sobald der andere Fuss den Boden beruehrt"
  S([8, 'Sobald'], 'kindergarten_a', { fahrt: 'kindergarten_sto9' }, k => {
    const b = k.w('berührt') + .06; k.freeze([[-9, b]]); k.weg([.72, .36, 'lin']); k.schaerfe(1.35, 6); k.sfx('suspense_hit', .05, .4); k.sfx('thud', b, .9); kind(k, 'kiga2', k.wt, { welt: [-.42, .62], blick: -60 });
    du(k, { blick: -28, legs: [[0, 'high'], [.55, 'oneleg'], [b - .33, 'stand']], arms: WAAGE, lean: k.t < b ? wackel(k.t, 1.1) + Math.sin(k.t * 31) * .4 : 0 }); k.fx('dust', { ...fuss2(k, [.06, -.1]), t0: b, s: .7 });
  });
  // 28 "... laeuft alles los." Der Ball auch.
  S([8, 'läuft'], 'kindergarten_a', { fahrt: 'kindergarten_sto4' }, k => {
    const t = .16; k.weg(.7); k.schaerfe(3, 3); k.sfx('boing', t, .8); kind(k, 'kiga3', k.t, { welt: K3H }); kind(k, 'kiga2', k.t, { welt: K2H }); kind(k, 'kiga1', k.t);
    du(k, { zu: [.3, -1.9], emo: [[0, 'neutral'], [t, 'deadpan']], tilt: [[0, 0], [t, 0], [t + .08, -13, 'out'], [t + .5, 0]], lean: [[t, 0], [t + .08, -5, 'out'], [t + .5, 0]], noblink: true });
    ball(k, [[0, ...BALL, 'lin'], [t, .4, -.12, 'lin'], [t + .75, 1.25, -.35, 'lin']], k.kf([[0, 1.02], [t, .9, 'in'], [t + .22, 1.06, 'out'], [t + .7, .1, 'in']]), { rot: k.t * -260 });
  });
  // 29 "Heisst: Du hast immer genau so viel Zeit ..." Rueckzug durch die Kinder, sie bleiben stehen
  S(9, 'kindergarten_a', { fahrt: 'kindergarten_sto12' }, k => {
    const s0 = .35; k.freeze([[s0, 99]], fuss(k, D)); k.weg([.72, .26, 'lin']); const T = k.wt - s0; k.sfx('slide_up', s0 - .2, .5); raus(k); kind(k, 'kiga1', T);
    du(k, { blick: 36, legs: [[0, 'stand'], [s0 - .3, 'high']], arms: [[0, 'down'], [s0 - .3, WAAGE]], lean: wackel(k.t), emo: 'neutral' }); kind(k, 'kiga2', T, { welt: K2S }); kind(k, 'kiga3', T);
  });
  // 30 "... wie du auf einem Bein stehen kannst."
  S([9, 'wie'], 'kindergarten_a', { fahrt: 'kindergarten_sto5' }, k => {
    const e = k.w('kannst') + .12, u = Math.min(1, k.t / e); k.freeze([[-9, e]]); k.weg([.1, 1, 'lin']); k.schaerfe(3, 3); k.sfx('thud', e, .8); for (let i = 0; i < 3; i++) k.sfx('tick', .1 + i * .4, .4); kind(k, 'kiga2', k.wt, { welt: [1.35, .75] });
    du(k, { welt: [.55, .3], blick: -136, legs: [[0, 'high'], [e - .33, 'stand']], arms: [[0, WAAGE], [e, 'down']], lean: k.t < e ? wackel(k.t * 1.4, 1 + u * 1.6) + Math.sin(k.t * 33) * u : 0, emo: [[0, 'neutral'], [.35, 'strain'], [e, 'tired']], noblink: true });
  });
  // 31 "Wie lange schaffst du das?"
  S(10, 'kindergarten_a', { fahrt: 'kindergarten_sto7' }, k => {
    const d = k.w('du') - .1; k.mood('neugierig'); k.weg([.2, .55, 'lin']); k.schaerfe(1.8, 6); kind(k, 'kiga3', k.t + .5); kind(k, 'kiga2', k.t + .5);
    du(k, { welt: [-.72, -.72], zu: [[0, [.6, -1.3]], [.25, [.6, -1.3]], [.8, [-.95, -2.2]]], emo: [[0, 'neutral'], [d, 'smug']], tilt: [[0, 0], [d, 0], [d + .4, 7]], look: [[0, .2, 0], [.25, .2, 0], [.35, 0, 0]], noblink: k.t > d });
  });
  // 32 "Los, steh auf." Alle schauen uns an und warten
  S([10, 'Los'], 'kindergarten_a', { fahrt: 'kindergarten_sto1' }, k => {
    const Z = [-1.8, -3.05], w = { ...RUHE, blick: undefined, zu: Z }; k.weg(1); k.mood('keine');
    erz(k, { welt: [0, 1.7], blick: undefined, zu: Z, kopf: 0, arms: { L: [.02, .5, 'grip', 0, 'front', undefined, .55], R: [.24, .95, 'relax'] } }); kind(k, 'kiga3', 0, { ...w, welt: [-.72, 1.05] }); kind(k, 'kiga2', 0, { ...w, welt: [.75, 0] }); kind(k, 'kiga1', 0, { ...w, welt: [-1.45, .3] });
    k.actor('kiga4', { welt: [1.55, .15], zu: Z, ruhig: true, noblink: true, emo: 'deadpan', sp: FERTIG }); du(k, { welt: [-.4, -.3], zu: Z, emo: 'deadpan', noblink: k.t < 1.05 });
  });
  // 33 "Ich warte." Stoppuhr; ein Blick auf die Wanduhr hilft nicht
  S([10, 'Ich'], 'kindergarten_a', { fahrt: 'kindergarten_sto7' }, k => {
    const h = .5, st = k.le(10), W = [-.86, -.1]; k.freeze([[h, 99]], fuss(k, W)); k.weg([0, 1, 'lin']); k.schaerfe(2.6, 2); k.sfx('click', st, .9); for (let i = 1; i < 6; i++) k.sfx(i % 2 ? 'tick' : 'tock', st + i * .5, .5); const T = k.wt - h;
    kind(k, 'kiga3', T, { welt: [.35, 1.35] }); kind(k, 'kiga2', T); const a = st + .55, b = st + 1.45;
    du(k, { welt: W, blick: -104, legs: [[0, 'stand'], [h - .3, 'high']], kopf: [[0, 0], [a, 0], [a + .4, 160, 'io'], [b, 160], [b + .45, 0, 'io']], look: [[0, 0, 0], [a, 0, 0], [a + .1, .4, -.7], [b, .4, -.7], [b + .1, 0, 0]], lean: wackel(k.t), emo: 'deadpan', noblink: k.t > b, arms: { L: [.8, .12, 'open'], R: [.94, -.04, 'grip', 0, 'front', undefined, .2] }, hold: { R: { p: 'sto_uhr', s: .42, y: -62, x: 22, under: false, sek: Math.max(0, k.t - st) } } });
  });
  const zettel = (d, art) => (c, i) => { const x = (i.aL.h[0] + i.aR.h[0]) / 2, y = (i.aL.h[1] + i.aR.h[1]) / 2; c.save(); c.translate(x, y - 2); c.scale(.56, .56); P.draw(c, 'sto_zettel', { d, art }); c.restore(); }, HAELT = { L: [.12, .52, 'grip', 0, 'front', undefined, .7], R: [.12, .52, 'grip', 0, 'front', undefined, .7] };
  // 34 "Schreib deine Sekunden in die Kommentare." Wachsmalkreide
  S(11, 'kindergarten_a', { fahrt: 'kindergarten_sto6' }, k => {
    const s = k.w('Sekunden') - .1; k.mood('froehlich'); k.weg([.1, .45, 'lin']); k.schaerfe(2, 7); k.sfx('paper', s, .6); kind(k, 'kiga3', k.t, { welt: [-.2, 1.5] });
    du(k, { welt: [-.8, .8], zu: [-1.25, -1.2], arms: HAELT, front: zettel(k.kf([[s, 0], [s + .36, 1, 'io']])), look: [[0, 0, .9], [s, 0, .9], [s + .2, 0, 0]], pitch: [[0, .7], [s, .7], [s + .35, 0]], emo: [[0, 'neutral'], [s + .9, 'smug']], noblink: k.t > s });
  });
  // 35 "Wer umfaellt, schreibt auch."
  S([11, 'Wer'], 'kindergarten_a', { fahrt: 'kindergarten_sto8' }, k => {
    const f = k.w('umfällt') + .42, g = k.w('auch') - .1, E = [-.35, -.35]; k.weg(.4); k.sfx('bigthud', f, 1); k.shake(f, .3, 10); k.sfx('pop', g, .4); kind(k, 'kiga3', 0, { ...RUHE, look: [0, 0] });
    const th = k.t < f - .42 ? Math.sin(k.t * 9) * 4 : k.kf([[f - .42, 3], [f, 88, 'in'], [f + .08, 83, 'out'], [f + .17, 88, 'in']]), r = th * Math.PI / 180, m = k.p3(E).ppm, H = 1.78 * 214 / 688 * m;
    k.actor('erzieherin', { welt: E, blick: -108, ruhig: true, noblink: true, rot: th, dx: Math.sin(r) * H, dy: H * (1 - Math.cos(r)) - Math.abs(Math.sin(r)) * .1 * m, legs: [[0, 'high'], [f, 'stand']], emo: 'deadpan', arms: [[0, WAAGE], [f, { L: [.24, .95, 'relax'], R: [.24, .95, 'relax'] }], [g, { L: [1, -.05, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }]], hold: k.t > g ? { L: { p: 'sto_zettel', art: 'zwei', rot: -88, s: .55, x: -70 } } : null });
    kind(k, 'kiga1', 0, { ...RUHE, welt: [.95, .9], zu: [.7, -.4], blick: undefined, look: [[0, 0, 0], [f, 0, 0], [f + .1, 0, .9]], pitch: [[f, 0], [f + .3, .7]] }); du(k, { welt: [-1.36, -1.45], zu: [-1.6, -3.4], arms: HAELT, front: zettel(1), emo: 'deadpan', noblink: true, look: [[0, 0, 0], [f + .25, 0, 0], [f + .33, .9, .1]] }); k.fx('dust', { ...fuss2(k, [.7, -.35]), t0: f, s: 1.6 });
  });
};
