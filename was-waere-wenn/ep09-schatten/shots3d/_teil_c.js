// Folge 9, Teil C (Kapitel 13 bis 20): gemeinsame Kleinigkeiten. In der Kapiteldatei: const C = require('./_teil_c')(H);
module.exports = H => {
  // Wiebke ganz hinten hinter der Fahnenstange (18, 19, 20): immer dieselbe Haltung, derselbe Ort, nie betont
  const stangenwiebke = (k, o = {}) => H.wiebke(k, H.PL.FW.WIEBKE, 200, { arms: H.TASCHEN, talk: false, noblink: true, emo: 'neutral', ...o });
  // ---------- DUs letzter Schatten (15) und die Erinnerung daran (20), Fahrt FW.rasen, steht ----------
  // const du = C.rasendu(k);  DU am rechten Bildrand (Beine und Pulli, Kopf ausserhalb), der Schatten liegt gross und ganz auf dem Gras davor
  // C.zukunft(k, du, 'huepft' | 'rennt' | 'bueckt' | 'ente' | 'steht' | 'dreht' | 'gedreht' | 'weg', { t0, dauer, uhr: '14:59' })
  //   rennt: laeuft auf der Stelle | bueckt: ab t0 (.15) runter, dauer .4 | ente: Ente unterm Arm, ab t0 geht der Schnabel auf | steht: bleibt stehen (mit Ente) | dreht: ab t0 in dauer (.8) um | gedreht: steht schon umgedreht | weg: flackert ab t0 und ist weg, davor umgedreht
  const RASENDU = [-14.08, 5.68], rasendu = (k, o = {}) => H.du(k, RASENDU, 62, { talk: false, ...o }), RASENSONNE = [.31, .77, -.56]; // Licht hier etwas zur Kamera gedreht: sonst liegt der Umriss so schraeg, dass man ihn nicht lesen kann
  // C.RASENCAM = Bildausschnitt dazu (weit), C.RASENNAH = etwas enger
  const RASENCAM = [1010, 630, 1.2], RASENNAH = [980, 650, 1.27];
  // lean: beim Blick nach links (dreh -80) ist vorgebeugt NEGATIV
  const zukunft = (k, du, was, o = {}) => { const { t0 = .15, dauer, uhr, extra, ...q } = o, F = H.F, V = -80, t = k.wt, d = was === 'dreht' ? dauer || .8 : dauer || .4;
    const LANG = { leg: 290, th: 205, arm: [128, 120], tw: 140 }, auf = was === 'ente' ? Math.max(0, Math.min(1, (t - t0) / .12, (t0 + .75 - t) / .12)) : 0; // lange Beine, kleiner Kopf: wie jeder lange Schatten
    const jetzt = v => k.kf(Array.isArray(v) ? v : [[0, v]]), um = v => Math.max(0, jetzt(v) / 80), ente = v => ({ legs: 'stand', dreh: v, arms: { L: F(-.1, .42, .62), R: F(-.1, .36, .7) }, hold: { R: H.halt('du', 'e9_ente', { s: 1.7 + .25 * um(v), mode: 'arm', schnabel: auf, dreh: jetzt(v) < 0 ? -90 : 90, rot: -35 * um(v) }) /* nach der Drehung staucht das flache Licht die Ente: groesser und gekippt bleibt sie lesbar */ } });
    const BILD = { huepft: () => ({ ...H.POSE.kartoffel, dreh: V, dy: Array.from({ length: 24 }, (_, i) => [[i * .5 + .02, 0, 'in'], [i * .5 + .24, -225, 'out'], [i * .5 + .46, 0, 'in']]).flat() }), rennt: () => ({ ...H.POSE.renn, freq: 2.1, phase: -.12, lean: -24, dreh: V, uhrbei: [-14.2, 7.4, .4] }),
      bueckt: () => ({ legs: 'stand', dreh: V - 5, sonne: [.12, .857, -.5], extra: { dims: { leg: 390, th: 235, arm: [138, 128], tw: 104, hr: 124 } }, lean: [[0, -8], [t0, -8], [t0 + d, -106, 'out']], arms: [[0, 'down'], [t0, { L: F(.05, .98, .05, 'open'), R: F(.05, .9, .3, 'open') }]] }), ente: () => ente(V), steht: () => ente(V), dreht: () => ente([[0, V], [t0, V], [t0 + d, -V]]), gedreht: () => ente(-V), weg: () => ({ ...ente(-V), an: H.wackel(t0) }) }[was];
    if (!BILD) throw new Error('zukunft unbekannt: ' + was); return H.schatten(k, du, { sonne: RASENSONNE, karte: true, uhr, uhrbei: [-13.8, 7.25, .4], extra: { dims: LANG, ...(extra || {}) }, ...BILD(), ...q }); };
  // Papas Luftballons am Zaun: haengen ab 13:58 (15 Z4) den ganzen Nachmittag dort. VOR den Figuren aufrufen
  const BALLONF = ['#e2483d', '#ffc52e', '#4fa8e0', '#e2557a', '#8fd06a', '#ff8f3a'], zaunballons = (k, o = {}) => { const { bis = 99, ...q } = o; [-18.18, -17.74, -14.45, -14.0, -13.55, -13.1, -12.65, -12.2, -11.75, -11.3].slice(0, bis).map((x, i) => ({ x, i, z: k.p3(x, 8.4, 1.3).z })).sort((a, b) => b.z - a.z).forEach(({ x, i }) => k.prop('e9_ballon', { welt: [x, 8.36, 1.27], f: BALLONF[(i * 5) % 6], faden: 70 + (i % 3) * 22, s: 1.25, kontakt: 0, ...q })); };
  // Die Teigschuessel steht seit 13:58 auf dem Waffeltisch (zaun, wiese, wiesenah, stand). Zeiger auf zwei Seiten des Kirchturms: b1, b2 = wie schmal die Blaetter gesehen werden, s: 1 rechte, -1 linke Seite dazu
  const schuessel = (k, o = {}) => k.prop('e9_teigschuessel', { welt: [-5.5, 6.42, 1.2], schatten: 0, ...o }), turm = (k, h, m, b1 = 1, b2, s = 1) => { H.zeiger(k, [14.6989, 28.6989, 10.7269], h, m, 1.28, { breit2: b1, tiefe: -.4 }); if (b2) H.zeiger(k, s > 0 ? [17.301, 28.6989, 10.7269] : [14.6989, 31.301, 10.7269], h, m, 1.28, { breit2: b2, tiefe: -.4 }); };
  // ---------- Publikum am Feuerwehrtag (15, 21, 22): feste Leute, fester Platz. Links und rechts der Gasse, jeder mit eigenem Schatten. o gilt fuer alle (emo, arms, je: (i, name, platz) => {}) ----------
  const PUBLIKUM = { links: { saat: 15, n: 15, x: [-7.9, -3.7], y: [-7.6, -1.2], blick: 0 }, rechts: { saat: 21, n: 15, x: [3.7, 7.9], y: [-7.6, -1.2], blick: 180 } };
  const publikum = (k, o = {}) => { const { seiten = ['links', 'rechts'], ...q } = o; return seiten.flatMap(s => { const { saat, n, ...f } = PUBLIKUM[s]; return H.leute(k, saat, n, { abstand: 1.4, streu: 22, talk: false, ...f, ...q }); }); };
  return { RASENDU, RASENCAM, RASENNAH, rasendu, zukunft, PUBLIKUM, publikum, zaunballons, schuessel, turm, BALLONF, stangenwiebke };
};
