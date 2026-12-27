// Kapitel 10 retoure. Kulisse e11_schule s (Schulflur laengs y). Tuer der Besenkammer rechts (1.85, 2.4), sie fuehrt heute in die Antarktis.
// Roter Faden: 27 Mitschueler und DU (= 28) kommen heraus, der Pinguin watschelt ab der zweiten Einstellung halb verdeckt mit. Brandt zaehlt, der Finger merkt es zuerst.
// Plaetze ab Z2: wk27, DU, Pinguin in einer Reihe (Z..: beim Zaehlen mit Luecken fuer Brandt, F.. ab Z3, danach zusammengerueckt), Brandt erst dazwischen, dann rechts daneben, der Rest der Klasse weiter hinten im Flur, der Paketbote rechts vorn.
module.exports = (S, T) => {
  const H = require('./_h')(T), B = require('./_teil_b')(T, H), { A } = H, { P, shape, line, ell, poly, rr, smooth, rnd, clamp } = T, fs = require('fs'), path = require('path');
  const G = 'e11_schule_s', F = n => ({ fahrt: 'e11_schule_s_' + n }), D = Math.PI / 180, SCH = m => m / .14, du = (k, w, o) => H.du(k, 10, w, { wer: 'duw', streifen: 3, ...schnee(k, 40), ...o }); // direkt aus der Antarktis: Muetze, Jacke zu, Rucksack
  // Antarktis hinter der Tuer; solange die Fahrt fehlt, ein vorhandenes Bild
  const da = n => fs.existsSync(path.join(__dirname, '../../build/fahrten', n, 'fahrt.json')), EIS = ['e11_eis_t_gegen', 'e11_eis_t_pruefer', 'e11_schule_s_schlange'].find(da);
  const kap = k => k.t - k.l(1) + .24; // Sekunden seit Kapitelanfang: Der Schnee schmilzt ueber alle Schnitte weiter

  // ---------- Requisiten ----------
  P.reg('r_besen', (c, o) => { const L = o.laenge || 520, f = o.farbe || '#d9624a'; line(c, [[0, -56], [0, -L]], 19); line(c, [[0, -56], [0, -L + 4]], 10, '#d99a52'); line(c, [[-2, -80], [-2, -L + 20]], 2.5, 'rgba(255,240,200,.6)'); shape(c, poly([[-58, -44], [58, -44], [70, 0], [-70, 0]]), '#f0dba6', { lw: 6, shW: 8 }); for (let i = -4; i <= 4; i++) line(c, [[i * 12, -38], [i * 14.5, -4]], 2.4, '#b98f4c'); shape(c, rr(-62, -66, 124, 26, 8), f, { lw: 6, shW: 6 }); });
  // Transportkarton mit Luftloechern, 58 x 95 x 50 cm. In der Hand Ursprung = Mitte, sonst Mitte der Unterkante
  const KM = [232, 380, 200];
  P.reg('r_karton', (c, o) => { const w = o.dreh === undefined ? -28 : o.dreh, M = KM; if (!o.trag) c.translate(0, -M[1] / 2);
    const loecher = (c, b, h, y0, n, m) => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = b * (i + 1) / (n + 1), y = y0 + j * 38; shape(c, ell(x, y, 12, 12), '#3b2616', { lw: 4.5, sh: false }); c.beginPath(); c.arc(x, y + 2, 9, .35, Math.PI - .35); c.lineWidth = 2.4; c.strokeStyle = 'rgba(240,200,140,.55)'; c.stroke(); } }, kante = (c, b, h) => { for (const y of [h * .52, h * .9]) line(c, [[b * .08, y], [b * .3, y + 2]], 2, 'rgba(110,65,25,.4)'); };
    const vorn = (c, b, h) => { loecher(c, b, h, 62, 4, 3); shape(c, rr(b * .16, h * .56, b * .68, h * .27, 5), '#fff8ea', { lw: 5, sh: false }); c.fillStyle = '#c2382c'; c.font = '800 38px "Baloo 2", "Fredoka", sans-serif'; c.textAlign = 'center'; c.fillText('LEBEND', b / 2, h * .68); for (const x of [-34, 34]) { line(c, [[b / 2 + x, h * .8], [b / 2 + x, h * .71]], 6, '#c2382c'); line(c, [[b / 2 + x - 9, h * .74], [b / 2 + x, h * .705], [b / 2 + x + 9, h * .74]], 5, '#c2382c'); } kante(c, b, h); }, seite = (c, b, h) => { loecher(c, b, h, 62, 3, 3); shape(c, rr(b / 2 - 30, h * .47, 60, 20, 10), '#3b2616', { lw: 4.5, sh: false }); kante(c, b, h); };
    P.quader(c, w, M, o.farbe || '#c8935a', { vorn, hinten: vorn, links: seite, rechts: seite, oben: (c, b, h) => { c.fillStyle = '#e9d3a4'; c.fillRect(b / 2 - 15, 0, 30, h); line(c, [[b / 2, 0], [b / 2, h]], 2.6, 'rgba(90,50,20,.6)'); } });
    if (o.finger) for (const d of [-1, 1]) { const x = d * (M[0] / 2 * Math.cos(w * D) + M[2] / 2 * Math.abs(Math.sin(w * D))); for (let j = 0; j < 4; j++) shape(c, rr(d < 0 ? x - 14 : x - 26 + Math.abs(j - 1.5) * 4, 34 + j * 17 - d * 14, 40 - Math.abs(j - 1.5) * 4, 17, 8), '#c98f66', { lw: 5, sh: false }); } }); // finger: die Haende greifen seitlich herum

  // ---------- Besen: lehnt an der Wand (t0 = -9: schon wieder hingestellt), wird angestossen, kippt um den Borstenkopf, echte Fallzeit fuer 1,3 m Stiel, schlaegt auf und kippelt aus ----------
  const BL = 1.3, FALL = (() => { const L = []; let w = .1, v = .35; for (let t = 0; w < Math.PI / 2; t += 1 / 240) { L.push(w); v += 1.5 * 9.81 / BL * Math.sin(w) / 240; w += v / 240; } return L; })(), TF = FALL.length / 240;
  const LEHN = -.13, winkel = t => { if (t <= -.3) return LEHN; if (t <= 0) return H.mix(LEHN, FALL[0], Math.pow((t + .3) / .3, 1.7)); if (t < TF) return FALL[Math.floor(t * 240)]; let u = t - TF; for (const [d, a] of [[.2, 7], [.13, 2.8], [.08, .9]]) { if (u < d) return Math.PI / 2 - a * D * 4 * (u / d) * (1 - u / d); u -= d; } return Math.PI / 2; };
  const BESEN = [[1.60, 1.60, -.98, -.2, 1.28, '#d9624a'], [1.50, 1.66, -1, .02, 1.52, '#5f8fb0'], [1.64, 1.72, -.995, .06, 1.86, '#5f9f7a']];
  const besen = (k, t0) => BESEN.forEach(([x, y, a, b, ab, farbe], i) => { const w = winkel(k.t + t0 - ab), p = k.p3(x, y, 0), q = k.p3(x + a * Math.sin(w) * BL, y + b * Math.sin(w) * BL, .025 + Math.cos(w) * BL), X = q.x - p.x, Y = q.y - p.y; k.prop('r_besen', { welt: [x, y], rot: Math.atan2(X, -Y) / D, laenge: Math.hypot(X, Y) / p.ppm * 400, farbe, schatten: .7 }); if (!t0) { k.sfx('stoff', ab - .25, .3); k.sfx('holz', ab + TF, .75 - i * .12, { halbton: i * 2 }); k.sfx('holz', ab + TF + .2, .25, { halbton: 3 + i }); } });

  // ---------- Klasse ----------
  // Schneereste auf Muetze und Schultern, werden ueber das Kapitel kleiner
  const schnee = (k, i) => { const m = Math.pow(clamp(1 - kap(k) / (13 + 9 * rnd(i * 3))), .7); if (m < .06) return {}; const hauf = (c, x, y, b, h) => { shape(c, z => { z.moveTo(x - b, y); z.bezierCurveTo(x - b * 1.05, y - h * .8, x - b * .4, y - h * 1.1, x - b * .1, y - h * .85); z.bezierCurveTo(x + b * .3, y - h * 1.25, x + b * 1.05, y - h * .7, x + b, y); z.quadraticCurveTo(x + b * .4, y + h * .4, x, y + h * .16); z.quadraticCurveTo(x - b * .5, y + h * .42, x - b, y); z.closePath(); }, '#f7fbff', { lw: 5, shW: 6 }); };
    return { overHead: c => hauf(c, (rnd(i) - .5) * 90, -132, 62 * m, 40 * m), front: (c, q) => { for (const d of [-1, 1]) if (rnd(i + d * 7) > .3) hauf(c, q.neck[0] + d * q.B.tw * .37, q.neck[1] + 30, 27 * m, 19 * m); } }; };
  const HALT = ['down', 'hug', 'hips', 'crossed', 'behind', { L: [.22, .32, 'relax', 0, 'front'], R: [.2, .9, 'relax'] }, 'down'], GES = ['happy', 'smile', 'curious', 'joy', 'neutral', 'surprised', 'laugh'];
  const kind = (k, i, welt, o = {}) => { const { fig, sp, ...r } = o, n = 'wk' + i, q = { welt, ruhig: true, talk: false, emo: [[0, GES[(i * 3) % 7]], [.9 + rnd(i) * 1.2, GES[(i * 3 + 2) % 7]]], tilt: (rnd(i + 2) - .5) * 9, ...schnee(k, i), ...r, sp: { streif: 1, ...(sp || {}) } }; return fig ? fig(n, q) : k.actor(n, q); };
  // Der Rest der Klasse hinten im Flur: 26 Kinder in lockeren Reihen, hinten kleiner, jedes mit eigener Haltung und eigenem Takt
  const REST = Array.from({ length: 26 }, (_, j) => { const r = Math.floor(j / 4), s = j % 4; return { i: j + 1, x: [-1.24, -.62, .28, .84][s] + (rnd(j) - .5) * .26 + (r % 2 ? .12 : 0), y: 5.35 + r * .78 + (rnd(j + 50) - .5) * .3 }; }).sort((a, b) => b.y - a.y);
  const rest = (k, o = {}) => { for (const { i, x, y } of REST) { if (o.ohne && o.ohne(x, y)) continue; const a = HALT[(i * 5 + 1) % 7], b = HALT[(i * 5 + 4) % 7], t = .5 + rnd(i + 11) * 1.8, w = (rnd(i + 5) - .5) * 60; kind(k, i, [x, y], { blick: -90 + (rnd(i + 21) - .5) * 70, kopf: [[0, w * .5], [t, w * .5], [t + .5, -w * .6]], arms: [[0, a], [t + .3, b]], crouch: Math.max(0, Math.sin(k.t * (4 + rnd(i) * 3) + i)) * (i % 5 === 0 ? .06 : 0), schatten: y > 7.5 ? .5 : 1 }); } };
  // Schmelzwasser am Boden, waechst; vor den Figuren zeichnen
  const pfuetze = (k, L, ab = -9) => { H.staub(k, [-1.7, .4], [.8, 7], [.4, 2.3], 34, { wind: .04 }); const m = clamp(.25 + kap(k) / 20) * clamp((k.t - ab) / 1.4); if (m <= 0) return; k.draw(c => { for (const [x, y, r, s] of L) { const Q = Array.from({ length: 18 }, (_, i) => { const w = i / 9 * Math.PI, e = r * m * (1 + .22 * Math.sin(w * 3 + s) + .1 * Math.sin(w * 5 + s * 2)); return k.p3(x + Math.cos(w) * e * 1.25, y + Math.sin(w) * e, .004); }); if (Q.some(q => q.z < .3)) continue; const pf = () => { c.beginPath(); Q.forEach((q, i) => { const n = Q[(i + 1) % 18]; i ? c.quadraticCurveTo(q.x, q.y, (q.x + n.x) / 2, (q.y + n.y) / 2) : c.moveTo((q.x + n.x) / 2, (q.y + n.y) / 2); }); c.closePath(); }; pf(); c.fillStyle = 'rgba(196,226,240,.62)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(80,110,150,.45)'; c.stroke(); const a = k.p3(x - r * m * .5, y + r * m * .35, .004), b = k.p3(x + r * m * .25, y + r * m * .5, .004); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); } }); };
  const tropf = (k, x, y, z, t0, n = 2, takt = 1.1) => { k.fx('tropfen', { welt: [x, y, z], hoch: z, t0, n, takt }); for (let i = 0; i < n; i++) { const t = t0 + i * takt + .4 + Math.sqrt(2 * z / 9.81); if (t < k.d) k.sfx('tropfen', t, .22, { halbton: i * 2 }); } };

  const Z27 = [-1.07, 3.6], ZDU = [.27, 3.45], ZPI = [.59, 3.72], FDU = [-.27, 3.45], FPI = [.34, 3.45], PIN = [.42, 3.5], DUW = [-.2, 3.5], W27 = [-.82, 3.6], KG = { L: [.24, .86, 'grip', 0, 'front'], R: [.24, .95, 'relax'] };
  const pinguin = (k, o) => k.prop('pinguin', { welt: PIN, blick: -90, streif: 1, ...o });
  const tuer = (k, o) => B.innen(k, () => k.tuer({ welt: [1.85, 2.4, 0], blick: 180, freistehend: false, farbe: '#c9a86a', anschlag: 'links', klinke: 1, hinter: EIS, ...o }));
  const brandt = (k, welt, o) => A(k, 'brandtw', welt, { talk: o.stumm ? false : undefined, ...o, sp: { streif: 1, pfeife: 'brust', eis: 0, ...(o.sp || {}) } });

  // 1  Koerper: drei Kinder stecken zugleich im Rahmen, ruckeln, ploppen heraus, der Rest draengt nach · Haende: am Rahmen, dann rudern sie · Gesicht: Anstrengung, dann Lachen · Neu: drei Besen kippen nacheinander um, schlagen auf, kippeln aus · Tuer, Gedraenge, Holz, Schritte · Eis hinter der Tuer, Schnee weht herein, Schmelzwasser
  // 2  Koerper: die Klasse schlurft auf uns zu, schwer bepackt · Haende: eine haelt den Aermel hoch, eine wischt daran · Blick: auf die Streifen, dann nach vorn · Neu: zwischen den Vorderen watschelt halb verdeckt der Pinguin, ebenfalls mit Streifen · Schritte, Stoff, Tropfen · Rueckwaertsfahrt
  // 3  Koerper: DU ist der Letzte, die Tuer faellt zu, DU zieht die Klinke ab · Hand: rechte Hand an der Klinke, danach steckt sie in der Faust · Brandt links zaehlt mit wippendem Finger, Lippen schmal · Neu: schwarzer Ring · Tuer, Klinke
  // 4  Koerper: Brandt geht hinter der Reihe entlang · Hand: rechter Zeigefinger tippt auf Muetze 27, dann auf DU · Gesicht: amtlich; wer getippt wird, duckt sich kurz und schielt hoch · Neu: hinter DU schaut ein halber Pinguin hervor · Tippen auf Stoff
  // 5  Koerper: Brandt einen Schritt weiter, der Finger geht nach unten und bleibt stehen · Gesicht: erst unveraendert, dann nur die Augen · DU sieht hin, sieht weg · Neu: Schwenk am Arm hinunter bis zum Schnabel, der geht auf · Tropfen, Pinguin
  // 6  Koerper: der Paketbote kommt federnd von rechts, bleibt stehen · Haende: tragen den grossen Karton mit Luftloechern · Blick: freundlich in die Runde; alle drehen sich zu ihm · Neu: Karton · Schritte, Karton
  // 7  Koerper: der Bote beugt sich etwas vor, sieht den Pinguin an wie jede andere Sendung · Haende am Karton · Pinguin sieht zu ihm hoch
  // 8  Koerper: der Bote stellt den Karton ab, der Pinguin sieht den Karton an, dann DU · Haende: seitlich herum, bis er mit Gewicht aufsitzt, erst dann obenauf · DU zuckt die Schultern, offene Hand vor dem Bauch; Brandt seufzt · Karton, Pinguin

  S(1, G, F('b_heraus'), k => {
    k.weg([0, .75, 'sanft']); k.hand(4, 1.1); k.mood('m_verspielt2'); k.sfx('raum', 0, 1, { was: 'r_flur' }); k.sfx('hall', 0, 1, { was: 'flur' }); k.sfx('klasse_murmelt', .5, .55, { dauer: 4 });
    pfuetze(k, [[1.0, 2.3, .26, 1], [.35, 2.9, .22, 4], [1.3, 2.05, .16, 2]], 1.5); besen(k, 0);
    const t = tuer(k, { lauf: T.folge(T.oeffnen(0, .5, { von: .16, bis: .88, klinke: false })), mitbringsel: { art: 'schnee', t: .2, dauer: 3 } }), fig = (n, o) => t.figur(n, o), z = (.35 < k.t && k.t < 1.35 ? Math.sin(k.t * 21) * .025 : 0), kl = 1.35;
    const weg = (t0, y0) => [[t0, 3.6, y0], [t0 + .95, 1.95, y0 + (2.4 - y0) * .3, 'lin'], [t0 + 1.6, 1.0, 2.35 + (y0 - 2.4) * .5, 'lin'], [t0 + 2.6, -.1, 2.7 + (y0 - 2.4), 'lin'], [t0 + 3.6, -.9, 3.6, 'lin']], bl = t0 => [[t0 + 1.2, 180], [t0 + 1.8, 163], [t0 + 2.9, 135]];
    [[21, 2.75, 2.2], [17, 2.4, 2.6], [23, 2.05, 2.2], [10, 1.72, 2.6], [8, 1.35, 2.2], [15, 1.02, 2.55]].forEach(([i, t0, y0]) => { if (k.t > t0 - .1) kind(k, i, weg(t0, y0), { fig, blick: bl(t0), legs: 'walk', arms: i % 2 ? 'walk' : [[0, 'walk'], [t0 + 1.3, 'cheer'], [t0 + 2, 'walk']] }); });
    kind(k, 12, [[0, 3.1, 2.42], [.7, 2.2, 2.42], [kl + .25, 2.12, 2.42], [kl + .75, 1.3, 2.36, 'lin'], [kl + 1.25, .65, 2.45, 'lin'], [kl + 2.7, -.75, 3.1, 'lin']], { fig, blick: [[0, 180], [kl + 1, 180], [kl + 1.6, 160]], legs: [[0, 'walk'], [.7, 'stand'], [kl + .25, 'walk']], arms: [[0, 'front'], [kl + .5, 'walk']], emo: [[0, 'strain'], [kl + .5, 'joy']] });
    kind(k, 5, [[0, 2.15, 2.55], [.35, 1.93, 2.6], [kl, 1.88, 2.6 + z], [kl + .3, 1.3, 2.45, 'out'], [kl + .8, .75, 2.55, 'lin'], [kl + 2.4, -.7, 3.7, 'lin']], { fig, blick: [[0, 180], [kl + .4, 180], [kl + 1, 142]], lean: [[0, 4], [.6, 12], [kl, 14], [kl + .3, 22], [kl + .8, 0]], legs: [[0, 'walk'], [.35, 'wide'], [kl + .1, 'walk']], arms: [[0, 'walk'], [.4, 'reach2'], [kl + .1, 'balance'], [kl + .9, 'walk']], emo: [[0, 'strain'], [kl + .1, 'surprised'], [kl + .8, 'laugh']] });
    kind(k, 9, [[0, 2.1, 2.18], [.4, 1.9, 2.2], [kl + .18, 1.85, 2.2 - z], [kl + .5, 1.2, 2.1, 'out'], [kl + 1.05, .6, 2.0, 'lin'], [kl + 2.6, -.95, 2.35, 'lin']], { fig, blick: [[0, 180], [kl + .6, 180], [kl + 1.2, 167]], lean: [[0, 4], [.6, 12], [kl + .2, 14], [kl + .5, 20], [kl + 1, 0]], legs: [[0, 'walk'], [.4, 'wide'], [kl + .25, 'walk']], arms: [[0, 'walk'], [.45, 'reach2'], [kl + .3, { L: [.3, .12, 'open', 0, 'front'], R: [.12, .3, 'open', 0, 'front'] }], [kl + 1.1, 'walk']], emo: [[0, 'strain'], [kl + .3, 'shocked'], [kl + .9, 'joy']] });
    t.davor(); k.sfx('stoff', .65, .6); k.sfx('stoff', 1.0, .6); k.sfx('plopp', kl, .7); k.sfx('plopp', kl + .2, .5, { halbton: 3 }); B.schritte(k, 'schritte_flur', kl + .3, k.d, .19, .4);
  });

  S([1, 'wieder'], G, F('b_reihe'), k => {
    k.weg([0, 1, 'lin']); k.schaerfe(3.4, 5); k.hand(4, 1.1); const v = .56, L = (x, y) => [[0, x, y, 'lin'], [6, x, y + v * 6, 'lin']];
    pfuetze(k, [[-.1, 4.2, .2, 3], [.5, 3.6, .24, 1], [-.5, 3.0, .2, 5]]); const t = tuer(k, { auf: .88 });
    kind(k, 14, [[0, 1.9, 2.4, 'lin'], [1.4, 1.0, 2.35, 'lin'], [3, .4, 2.9, 'lin']], { fig: (n, o) => t.figur(n, o), blick: [[0, 180], [1.8, 130]], legs: 'walk', arms: 'walk' }); t.davor();
    kind(k, 7, L(.95, 1.35), { blick: 95, legs: 'walk', arms: 'walk' }); kind(k, 24, L(-1.0, 1.6), { blick: 86, legs: 'walk', arms: 'hug' }); kind(k, 3, L(.2, 1.35), { blick: 90, legs: 'walk', arms: 'walk' });
    kind(k, 19, L(.72, 2.25), { blick: 92, legs: 'walk', arms: 'walk' }); kind(k, 16, L(-1.22, 2.45), { blick: 88, legs: 'walk', arms: [[0, 'walk'], [1.2, 'wave']] });
    const yp = 2.72; k.prop('pinguin', { welt: [[0, -.3, yp, 'lin'], [6, -.3, yp + 6 * .46, 'lin']], blick: 90, streif: 1, gang: [[0, .3], [6, .3 + SCH(6 * .46), 'lin']], fluegel: .3, kopf: [[0, 0], [.8, 0], [1.2, 35], [1.9, -20]] });
    kind(k, 2, L(-.62, 3.2), { blick: 88, legs: 'walk', kopf: [[0, -18], [1.4, -18], [1.8, 6]], pitch: [[0, .5], [1.4, .5], [1.8, 0]], arms: [[0, 'walk'], [.25, { L: [.5, .12, 'fist', 0, 'front'], R: [.2, .85, 'relax'] }]], emo: [[0, 'curious'], [1.5, 'joy']] });
    kind(k, 11, L(.62, 3.32), { blick: 93, legs: 'walk', arms: 'walk', kopf: [[0, 0], [1.0, 0], [1.5, 30]], emo: [[0, 'smile'], [1.4, 'laugh']] });
    B.schritte(k, 'schritte_flur', .05, k.d, .24, .45); k.sfx('stoff', .4, .5); tropf(k, -.68, 3.6, .8, .2, 2, 1.0); k.sfx('klasse_murmelt', 0, .4, { dauer: k.d });
  });

  S([1, 'Ärmel'], G, F('b_tuer'), k => {
    const zu = 1.0, ab = 1.7; k.weg([0, 1, 'sanft']); k.schaerfe(4, 4); k.hand(4, 1.1); k.shake(zu, .14, 4); pfuetze(k, [[1.0, 2.45, .28, 1], [.35, 3.0, .24, 4], [-.3, 3.5, .2, 2]]);
    const t = tuer(k, { klinke: k.t < ab ? 1 : 0, lauf: T.folge(T.zufallen(.35, zu - .35, { von: .88 }), T.verbrauchen(zu + .12)) }); rest(k, { ohne: (x, y) => y < 6 || x > .5 });
    kind(k, 26, [[0, -.05, 3.9, 'lin'], [3, -.9, 5.6, 'lin']], { blick: 118, legs: 'walk', arms: 'walk' }); kind(k, 27, [[0, .35, 3.1], [1.6, -1.15, 3.6, 'lin'], [2, ...Z27]], { blick: [[0, 155], [1.4, 155], [2, 230]], legs: [[0, 'walk'], [1.65, 'stand']], arms: [[0, 'walk'], [1.65, 'down']] });
    const TK = [.1, .5, .9, 1.3, 1.7], hin = { L: [.62, .14, 'point', 0, 'front'], R: [.2, .95, 'relax'] }, her = { L: [.58, -.3, 'point', 0, 'front'], R: [.2, .95, 'relax'] }; // je Kind einmal wippen, Lippen zaehlen stumm mit
    brandt(k, [.72, 4.1], { blick: [[0, -128], [1.6, -138]], talk: true, laute: TK.flatMap((t, i) => [[t - .08, 'zu'], [t, ['a', 'e', 'i', 'o', 'e'][i], .55], [t + .16, 'pause']]), arms: [[0, her], ...TK.flatMap(t => [[t - .02, hin], [t + .18, her]])], look: TK.flatMap((t, i) => [[t - .1, i % 2 ? -.75 : -.35, .5], [t, i % 2 ? -.35 : -.75, .55]]), emo: [[0, 'think'], [.9, 'neutral'], [1.4, 'think']], pitch: [[0, .3], ...TK.flatMap(t => [[t, .5], [t + .2, .3]])], kopf: -12 });
    k.prop('pinguin', { welt: [[0, .62, 2.75, 'lin'], [4, .52, 4.4, 'lin']], blick: 95, streif: 1, gang: [[0, 0], [4, SCH(1.653), 'lin']], fluegel: .25 });
    t.figur('duw', { ...schnee(k, 40), welt: [[0, 1.5, 2.32, 'lin'], [.45, .9, 2.36, 'out'], [zu - .05, .9, 2.4], [zu + .32, 1.32, 2.52]], blick: [[0, 180], [.3, 180], [.85, -8]], ruhig: true, sp: { aermel: 3 }, legs: [[0, 'walk'], [.45, 'stand'], [zu - .05, 'walk'], [zu + .32, 'stand']], arms: [[0, 'walk'], [.6, 'front'], [ab + .1, KG]], greif: { L: { welt: [1.74, 2.05, .92], k: [[zu, 0], [zu + .38, 1], [ab, 1], [ab + .3, 0]] } }, hold: [[0, null], [ab, { L: 'klinke' }]], emo: [[0, 'smile'], [zu, 'neutral'], [ab, 'happy']] }); t.davor(); besen(k, -9);
    k.sfx('klinke_einstecken', ab, .7); B.schritte(k, 'schritte_flur', .1, 1.6, .3, .4);
  });

  const ZEIG = (a, u, v = 0) => ({ L: [a, u, 'point', 0, 'front', 'oben', v], R: [.08, .95, 'relax'] }); // Ellbogen oben, Finger nach links unten
  S(2, G, F('b_zaehl'), k => {
    const a = k.w('Siebenundzwanzig') + .16, b = k.w('Achtundzwanzig') + .16, X1 = -.31, X2 = 1.34; k.weg([0, 1, 'sanft']); k.schaerfe(4, 5); k.hand(3, 1); pfuetze(k, [[-1.2, 3.3, .2, 1], [.3, 3.2, .22, 4], [.85, 3.2, .26, 2]]); rest(k);
    const tipp = t => [[0, 0], [t, 0], [t + .08, .06, 'out'], [t + .4, 0]], hoch = t => [[0, 0, 0], [t, 0, 0], [t + .15, .3, -.9], [t + .6, .3, -.7], [t + .9, 0, 0]];
    pinguin(k, { welt: ZPI, kopf: [[0, 0], [a, 0], [a + .3, -45], [b - .5, -45], [b - .1, -10]], blick: -88, blinz: [[b + .3, 0], [b + .38, 1], [b + .5, 0]] });
    kind(k, 27, Z27, { blick: [[0, -78], [a + .8, -78], [b, -45]], arms: 'down', crouch: tipp(a), tilt: [[0, 0], [a, 0], [a + .1, -5, 'out'], [a + .5, 0]], look: hoch(a), emo: [[0, 'smile'], [a, 'surprised'], [a + .7, 'happy']] });
    brandt(k, [[0, X1, 3.42], [a + .22, X1, 3.42], [a + .5, .1, 3.95, 'in'], [b - .5, .95, 3.8, 'lin'], [b - .2, X2, 3.38, 'out']], { blick: [[0, -92], [a + .15, -92], [a + .4, -40], [b - .45, -40], [b - .15, -92]], legs: [[0, 'stand'], [a + .22, 'walk'], [b - .22, 'stand']], arms: [[0, ZEIG(.55, -.8)], [a - .14, ZEIG(.6, -.6)], [a + .24, 'walk'], [b - .48, ZEIG(.55, -.85)], [b - .14, ZEIG(.62, -.62)], [b + .24, ZEIG(.5, -.9)]], pitch: .3, kopf: [[0, -16], [a + .2, -16], [a + .5, 0], [b - .3, 0], [b - .1, -16]], emo: [[0, 'deadpan'], [b + .5, 'proud']] });
    du(k, ZDU, { blick: -90, arms: KG, hold: { L: 'klinke' }, crouch: tipp(b), tilt: [[0, 0], [b, 0], [b + .1, -6, 'out'], [b + .5, 0]], look: hoch(b), kopf: [[0, -25], [a + .6, -25], [b - .3, 25], [b + .5, 10]], emo: [[0, 'curious'], [b, 'surprised'], [b + .7, 'worried']] });
    k.sfx('stoff', a, .6); k.sfx('stoff', b, .6); B.schritte(k, 'schritte_flur', a + .3, b - .2, .24, .6);
  });

  const ZU = { L: [.62, .28, 'point', 0, 'front', undefined, .1], R: [.08, .95, 'relax'] }; // Ellbogen seitlich heraus, Finger schraeg nach unten, Gesicht frei
  S(3, G, F('b_finger'), k => {
    const n = k.w('Neunundzwanzig'), s = k.w('Schnabel'), f = n + .75; k.weg([[0, 0], [k.l(4) + .3, .07, 'lin'], [s - .15, .84, 'io'], [k.d, .88, 'lin']]); k.schaerfe(3, 5); k.hand(3, 1); pfuetze(k, [[.7, 3.2, .28, 2], [-.1, 3.2, .24, 4]]); tuer(k, { klinke: 0, ring: 1 }); rest(k, { ohne: (x, y) => y > 7.3 });
    du(k, [[0, .16, 3.45], [.2, .16, 3.45], [.7, ...FDU]], { legs: [[0, 'stand'], [.15, 'walk'], [.65, 'stand']], blick: [[0, -88], [f + .6, -88], [f + 1.1, -62]], arms: KG, hold: { L: 'klinke' }, kopf: [[0, 10], [f + .5, 10], [f + .9, 40], [f + 2.2, 40], [f + 2.7, -20], [s - .3, -20], [s + .2, 35]], pitch: [[f + .5, 0], [f + .9, .5], [f + 2.3, .5], [f + 2.7, 0], [s, 0], [s + .3, .4]], emo: [[0, 'smile'], [f + .6, 'surprised'], [f + 2.4, 'sad'], [s + .15, 'surprised']] });
    pinguin(k, { welt: [[0, ZPI[0], ZPI[1]], [.15, ZPI[0], ZPI[1]], [.75, ...FPI, 'lin']], gang: [[.15, 0], [.75, 3, 'lin']], blick: -92, kopf: [[0, -30], [f + .1, -30], [f + .5, 0], [s - 1.2, 0], [s - .8, 28], [s - .2, 4]], schnabel: [[s, 0], [s + .12, 1], [s + .42, .9], [s + .55, 0]], blinz: [[f + .02, 0], [f + .1, 1], [f + .22, 0]], fluegel: [[s - .1, 0], [s + .15, .5], [s + .7, 0]], neig: [[s - .1, 0], [s + .15, 3], [s + .7, 0]] });
    brandt(k, [1.3, 3.38], { blick: -95, arms: [[0, ZEIG(.5, -.9)], [n + .3, ZEIG(.5, -.9)], [f, ZU]], noblink: k.t > f && k.t < f + .9, kopf: [[0, 0], [f + .75, 0], [f + 1.2, -26], [s - .6, -26], [s + .3, -18]], pitch: [[0, .1], [f + .75, .1], [f + 1.2, .8]], look: [[0, 0, .1], [f + .2, 0, 0], [f + .3, -.7, 1], [f + .9, -.7, 1]], emo: [[0, 'deadpan'], [f + .95, 'confused'], [s - .8, 'surprised']] });
    k.sfx('stoff', f - .3, .4); k.sfx('pinguin', s + .02, .8);
  });

  // Der Bote traegt den Karton: ferne Hand unter der Vorderkante (nur die Finger schauen hervor), nahe Hand im Griffloch der Seite. Schild bleibt frei
  const BOT = [1.4, 2.96], mitKarton = (k, o) => { const base = { ruhig: true, ...o, arms: { L: [.05, .5, 'relax', 0, 'back', undefined, .5], R: [.2, .5, 'kraft', 0, 'front', undefined, .3] } }, f0 = k.actor('bote', { ...base, talk: false, alpha: 0, schatten: 0 }), sk = f0.s, w = f0.dreh * D, S0 = Math.sin(w), C0 = Math.cos(w), V0 = 158, nah = S0 < 0 ? 1 : -1, mx = S0 * V0, my = -52, hint = C0 < -.35;
    const gl = [mx + nah * (KM[0] / 2 + 3) * C0 + S0 * KM[2] * .02, my + KM[1] * -.03], px = [f0.hip[0] + gl[0] * sk, f0.hip[1] + gl[1] * sk], seite = nah > 0 ? 'R' : 'L', fern = nah > 0 ? 'L' : 'R';
    const kiste = (c, i) => { c.save(); c.translate(i.hip[0] + mx, i.hip[1] + my); P.draw(c, 'r_karton', { dreh: f0.dreh, trag: 1 }, k.wt); if (!hint) { const l = -nah * 34, v = KM[2] / 2, fx = l * C0 + v * S0, yy = KM[1] / 2 + (v * C0 - l * S0) * .12, d = C0 >= 0 ? 1 : -1; for (let j = 0; j < 4; j++) shape(c, rr(fx + (j - 2) * 17 * Math.max(.45, Math.abs(C0)), yy - 30 + Math.abs(j - 1.5) * 4, 17 * Math.max(.6, Math.abs(C0)), 42, 8), '#c98f66', { lw: 5, sh: false }); } c.restore(); };
    return k.actor('bote', { ...base, arms: { [seite]: base.arms.R, [fern]: base.arms.L }, greif: { [seite]: { px } }, [hint ? 'behind' : 'mid']: kiste }); };
  S(5, G, F('b_bote'), k => {
    const an = 1.55; k.weg([0, .8, 'lin']); k.schaerfe(4, 5); k.hand(4, 1.1); pfuetze(k, [[.62, 3.25, .3, 2], [0, 3.2, .26, 4], [-.7, 3.3, .2, 1]]); rest(k); tuer(k, { klinke: 0, ring: 1 });
    brandt(k, [[0, 1.2, 3.42], [.3, 1.2, 3.42], [1.15, .88, 4.15]], { stumm: 1, blick: [[0, -95], [.7, -92], [1.3, -76]], legs: [[0, 'stand'], [.3, 'walk'], [1.1, 'stand']], arms: [[0, ZU], [.12, 'down']], emo: [[0, 'surprised'], [.7, 'confused'], [1.5, 'annoyed'], [2.1, 'think']], look: [[0, -.6, .8], [.5, .3, 0], [1.3, .6, 0], [2.0, .6, .5]], pitch: [[0, .6], [.7, 0], [1.9, 0], [2.2, .25]] });
    kind(k, 27, W27, { blick: [[0, -70], [.5, -70], [1, -35]], arms: [[0, 'down'], [1.4, 'hips']] });
    du(k, DUW, { blick: [[0, -78], [.6, -78], [1.1, -28]], arms: KG, hold: { L: 'klinke' }, emo: [[0, 'worried'], [.9, 'surprised'], [1.7, 'sad']], pitch: [[1.6, 0], [2.1, .3]] });
    pinguin(k, { blick: [[0, -92], [1.0, -92], [1.8, -45]], gang: [[1.0, 0], [1.8, 2, 'lin']], kopf: [[0, 0], [.6, 30], [1.8, 20]] });
    mitKarton(k, { welt: [[0, .95, .75, 'lin'], [an, ...BOT, 'lin']], blick: [[0, 78], [an + .02, 78], [an + .6, 154]], legs: [[0, 'walk'], [an - .1, 'stand']], emo: [[0, 'happy'], [an + .4, 'smile']], kopf: [[0, 10], [an, 10], [an + .5, 0]] });
    B.schritte(k, 'schritte_flur', .1, an, .34, .75); k.sfx('karton', an + .1, .5);
  });

  S(6, G, F('b_retoure'), k => {
    k.weg([0, 1, 'lin']); k.schaerfe(3.6, 5); k.hand(3, 1.1); pfuetze(k, []); rest(k); tuer(k, { klinke: 0, ring: 1 }); const w = k.w('Retoure');
    brandt(k, [.88, 4.2], { stumm: 1, blick: -76, arms: 'down', emo: [[0, 'think'], [.55, 'annoyed']], look: [[0, .6, .5], [.5, .6, .5], [.62, -.3, .7]], pitch: [[0, .2], [.6, .35]] });
    du(k, DUW, { blick: -28, arms: KG, hold: { L: 'klinke' }, emo: 'sad', pitch: [[0, .3], [.5, .45]], look: [[0, .3, .5], [.6, .8, .3]], kopf: [[0, 0], [.5, 12]] }); pinguin(k, { blick: -45, kopf: [[0, 20], [.35, 30]], neig: [[0, 0], [.5, -3]], blinz: [[.7, 0], [.78, 1], [.88, 0]] });
    kind(k, 27, [-.62, 3.68], { blick: -22, arms: 'hips', emo: [[0, 'joy'], [.7, 'curious']] });
    mitKarton(k, { welt: BOT, blick: 154, emo: [[0, 'smile'], [w + .5, 'happy']], pitch: [[0, .15], [w, .5]], lean: [[0, 0], [w + .1, 5]], look: [0, .7] });
  });

  S(7, G, F('b_karton'), k => {
    const ab = .5, KX = 1.1, KY = 3.08, h = k.kf([[0, .16], [.08, .16], [ab, 0, 'in']]), auf = H.gl((k.t - ab - .12) / .4), db = k.w('Karton') + .35; k.weg([0, .5, 'sanft']); k.schaerfe(3.4, 5); k.hand(3, 1.1); pfuetze(k, [[.55, 3.2, .3, 2], [-.1, 3.2, .26, 4]]); rest(k); tuer(k, { klinke: 0, ring: 1 });
    brandt(k, [.6, 4.25], { stumm: 1, blick: -80, arms: 'down', emo: [[0, 'think'], [.6, 'confused'], [db - .1, 'calm'], [db + .55, 'tired']], look: [[0, .5, .6], [db, .5, .6], [db + .7, -.6, .4]], crouch: [[0, 0], [db - .3, 0], [db + .05, -.03], [db + .6, .05]], pitch: [[0, .2], [db - .3, .2], [db, -.25], [db + .55, .45]], kopf: [[0, 0], [db + .3, 0], [db + .8, -10]] }); k.sfx('atem', db, .55);
    kind(k, 27, [-.9, 3.75], { blick: -60, kopf: [[0, 25], [db + .3, 25], [db + .8, 5]], arms: [[0, 'hips'], [db, 'down']], emo: [[0, 'curious'], [db + .3, 'happy']] });
    du(k, DUW, { blick: -55, arms: [[0, KG], [db + .35, { L: [.46, .3, 'grip', 0, 'front', undefined, .3], R: [.3, .22, 'open', 0, 'front', undefined, .45] }]], hold: { L: 'klinke' }, kopf: [[0, 20], [db + .1, 20], [db + .5, 32]], pitch: [[0, 0], [db, 0], [db + .4, .45]], emo: [[0, 'sad'], [db + .2, 'worried']], crouch: [[db, 0], [db + .15, .04], [db + .4, -.03]] });
    pinguin(k, { welt: [.46, 3.5], blick: -70, kopf: [[0, 20], [ab, 20], [ab + .3, 62], [db, 62], [db + .4, -58]], blinz: [[db + .75, 0], [db + .82, 1], [db + .94, 0]], neig: [[ab, 0], [ab + .3, 4], [db, 4], [db + .4, -3]] });
    const kp = k.p3(KX, KY, h), s = kp.ppm / 400; A(k, 'bote', [1.31, 3.24], { blick: -128, lean: [[0, 1], [ab, 2], [ab + .5, 0]], crouch: [[0, .14], [ab, .3], [ab + .55, .06]], arms: 'front', greif: { L: { px: [H.mix(kp.x - 134 * s, kp.x - 60 * s, auf), H.mix(kp.y - 190 * s, kp.y - 398 * s, auf) - Math.sin(Math.PI * auf) * 40 * s] }, R: { px: [H.mix(kp.x + 150 * s, kp.x + 104 * s, auf), H.mix(kp.y - 215 * s, kp.y - 398 * s, auf) - Math.sin(Math.PI * auf) * 40 * s] } }, emo: [[0, 'smile'], [1.0, 'happy']], kopf: -14 });
    k.prop('r_karton', { welt: [KX, KY], hoch: h, dreh: -22, finger: k.t < ab + .14 }); k.sfx('ablegen', ab, .7); k.sfx('karton', ab + .04, .6); k.sfx('pinguin', db + .55, .45, { halbton: 2 });
  });
};
