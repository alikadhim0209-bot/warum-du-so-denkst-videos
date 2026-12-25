// Folge 8, Teil A (Kapitel 01 bis 06): eigene kleine Helfer. const TA = require('./_teil_a')(H, T);
module.exports = (H, T) => {
  const { A, RE, LI, PL } = H, { rnd, clamp, kf } = T, D = Math.PI / 180;
  const norm = w => ((w + 180) % 360 + 360) % 360 - 180;
  // Stadion: Sitzplatz (Reihe 10 bis 14, Platz 0 bis 15) -> Weltpunkt (Sitzmitte); Platz 6 = DU, 8 = PAPA in Reihe 12
  const platz = (reihe, i) => [-.9 + i * .575, 5 + .8 * (reihe - 1) + .4, 1.2 + .44 * (reihe - 1)];
  const FANS = ['m1', 'm3', 'm6', 'm8', 'm9', 'm11', 'm12', 'm13', 'm14', 'm16', 'm17', 'm18', 'm19', 'm20', 'm21', 'm22', 'm23', 'm24', 'm2', 'm5', 'm10'];
  // Zuschauer in den leeren Sitzen; o.reihen, o.von, o.bis, o.frei(reihe, i), o.je(name, p, s) -> Zusatzwerte; bleiben in jeder Einstellung auf demselben Platz
  const fans = (k, o = {}) => { const L = []; for (const r of o.reihen || [10, 11, 12, 13, 14]) for (let i = o.von === undefined ? 0 : o.von; i <= (o.bis === undefined ? 15 : o.bis); i++) { const s = r * 31 + i * 7;
      if (r === 12 && i >= 5 && i <= 8 || r === 11 && i === 7) continue; /* 11/7 bleibt leer: Blick auf Ball und Pommes neben DU */ if (rnd(s) < .1 || o.frei && o.frei(r, i)) continue; const n = FANS[(i * 5 + r * 8) % FANS.length], p = platz(r, i); L.push({ n, welt: p, blick: -90 + (rnd(s + 1) - .5) * 44, sitz: .45, saat: s, schatten: .5, ...(H.pose(k, false, s, n, 1).arms === 'wave' ? { arms: { L: [.34, .34, 'palm', 0, 'front', undefined, .55], R: [.34, .34, 'palm', 0, 'front', undefined, .55] } } : {}), /* 'wave' legt im Sitzen die Finger aufs Auge */ ...(r === 11 && i >= 3 && i <= 10 ? { welt: [p[0], p[1], p[2] - (i === 6 ? .44 : i === 5 ? .3 : .16)] } : {}), /* Reihe vor DU etwas tiefer, sonst verdeckt sie DU und Papa */ ...(o.je ? o.je(n, p, s) : {}) }); }
    return H.ruhe(k, L, H.MITTE.TORWART, { vorn: o.vorn || [] }); };
  // Kopf (Grad relativ zum Koerper), damit die Figur von p mit Blick b zum Punkt z schaut
  const zuKopf = (p, b, z) => clamp(norm(Math.atan2(z[1] - p[1], z[0] - p[0]) / D - b), -95, 95);
  // dieselben Sitze aus der Ferne: Tupfen wie das gemalte Publikum (Figuren mit Kontur wirken dort wie ein dunkler Klumpen). VOR den Figuren aufrufen
  const TUPF = ['#d9453a', '#2f6fc0', '#e8b83a', '#f2e8d6', '#3f9a5a', '#7a55b0', '#e8763a', '#2f3f7a'], HAAR = ['#f2e8d6', '#c9382f', '#5a3a26', '#2f5fb0', '#d9a83a', '#f2e8d6'];
  const tupfen = k => k.draw(c => { for (const r of [14, 13, 12, 11, 10]) for (let i = 0; i <= 15; i++) { const s = r * 31 + i * 7, p = platz(r, i), q = k.p3(p[0] + (rnd(s) - .5) * .1, p[1], p[2] + .45), m = q.ppm, f = TUPF[Math.floor(rnd(s + 2) * 8)], h = HAAR[Math.floor(rnd(s + 4) * 6)];
    const e = (x, y, a, b, w) => { c.beginPath(); c.ellipse(q.x + x * m, q.y - y * m, a * m, b * m, 0, 0, 7); c.fillStyle = T.col(w); c.fill(); }; e(0, .24, .23, .34, f); e(.09, .2, .12, .26, 'rgba(60,20,70,.14)'); e(0, .7, .155, .165, '#f0dcc4'); e(0, .77, .155, .1, h); } });
  return { tupfen, platz, fans, zuKopf, norm, FANS };
};
