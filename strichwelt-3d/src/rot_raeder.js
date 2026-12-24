// Raeder des roten Autos als eigene, saubere Zeichnung: Laufflaeche mit Profil, Flanke, Felgenbett, Speichen, blaue Sichel, dunkler Radkasten.
// Ein Radmodell fuer alle Ansichten in Radmass: u nach vorn, v nach oben, w nach aussen, 1 = Reifenradius; gemessen sind je Ansicht nur Lage, Farben und Speichenstellung.
import { clamp } from './engine.js';

// Ringe des Radmodells [Radius, Tiefe]: Felgenhorn, vordere und hintere Kante des Lochs, Aussenrand der Sichel; Breite der Laufflaeche
const HORN = [0.733, -0.018],
  LOCH_V = [0.632, -0.035],
  LOCH_H = [0.623, -0.112],
  SICHEL = [0.722, -0.04],
  BREITE = 0.6,
  SPEICHE = -0.12;
// Sichel der Naheinstellung B2: aussen und innen von oben nach unten, u v in Tausendstel in der Tiefe -0.06
const SICHEL_B2 = [
  '-606 -171 -634 -212 -653 -251 -664 -288 -669 -324 -667 -358 -659 -390 -645 -420 -626 -449 -603 -477 -575 -503 -544 -529 -510 -553 -474 -577 -435 -599 -395 -622 -354 -643 -312 -665 -268 -684 -217 -701 -156 -711 -80 -713 11 -699 104 -666 175 -617',
  '-606 -171 -591 -198 -578 -226 -563 -252 -547 -279 -530 -304 -511 -329 -491 -354 -469 -378 -447 -401 -423 -425 -397 -447 -371 -470 -343 -492 -314 -513 -284 -535 -253 -556 -221 -577 -186 -597 -147 -615 -102 -629 -50 -639 11 -644 84 -639 175 -617',
];
const TAU = Math.PI * 2;
const zahlen = (s) => s.trim().split(/\s+/).map(Number);
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const farben = (s) => s.split(' ').map(rgb);
const misch = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (f, a = 1) => `rgba(${f.map((v) => Math.round(v)).join(',')},${a})`;
// Farbe nach Winkel aus gleichmaessig verteilten Messwerten
const nachWinkel = (L, w) => {
  const x = ((((w / TAU) % 1) + 1) % 1) * L.length,
    i = Math.floor(x);
  return misch(L[i % L.length], L[(i + 1) % L.length], x - i);
};

// Punkt des Rads (u, v, w) in Autokoordinaten; lage = [x, y, z, Radius, Sturz, Spur]
export function radpunkt([x, y, z, R, sturz, spur], u, v, w) {
  const cu = Math.cos(spur),
    su = Math.sin(spur),
    ct = Math.cos(sturz),
    st = Math.sin(sturz);
  return [x + R * (u * cu - v * su * st - w * su * ct), y + R * (v * ct - w * st), z + R * (u * su + v * cu * st + w * cu * ct)];
}

// Glatte Kurve durch Punkte
export function kurve(c, P, weiter = false) {
  if (!weiter) c.moveTo(P[0][0], P[0][1]);
  else c.lineTo(P[0][0], P[0][1]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      d = P[i + 1],
      e = P[Math.min(P.length - 1, i + 2)];
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
}
const paare = (s) => {
  const z = zahlen(s);
  return Array.from({ length: z.length / 2 }, (_, i) => [z[2 * i], z[2 * i + 1]]);
};
const kantenPunkte = (D) => paare(D.kante);
const ring = ([r, w], p, n = 72) => Array.from({ length: n + 1 }, (_, i) => p(r * Math.cos((i / n) * TAU), r * Math.sin((i / n) * TAU), w));
const vieleck = (c, P) => {
  c.beginPath();
  P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

// links folgt die Oeffnung ein Stueck der Reifenkante, danach liegt dort Strasse
function linkeKante(D, p) {
  const y0 = kantenPunkte(D)[0][1],
    P = [];
  for (let w = 100; w <= 260; w += 2) {
    const q = p(0.985 * Math.cos((w * Math.PI) / 180), 0.985 * Math.sin((w * Math.PI) / 180), 0);
    if (q[1] > y0 + 1 && q[1] < D.folgt) P.push(q);
  }
  return P;
}

// Oeffnung der Karosserie: alles, was hier liegt, gehoert zu Rad, Radkasten oder Strasse. p = Radpunkt -> Bild
export function oeffnung(c, D, p, unten) {
  const K = kantenPunkte(D),
    [x0, y0] = K[0];
  c.beginPath();
  kurve(c, K);
  const xe = K[K.length - 1][0];
  c.lineTo(xe, unten);
  const links = linkeKante(D, p);
  const ende = links.length ? links[links.length - 1] : [x0, y0];
  c.lineTo(ende[0] - 14, unten);
  c.lineTo(ende[0] - 14, ende[1]);
  for (const q of links.reverse()) c.lineTo(q[0], q[1]);
  c.closePath();
}

// Kasten im Bild, der Rad und Radkasten umschliesst
export function radkasten(D, p, rand) {
  const P = [...ring([1.03, 0], p), ...ring([1.02, -BREITE], p), ...kantenPunkte(D).filter((q) => q[1] < D.fuss)],
    x = P.map((q) => q[0]),
    y = P.map((q) => q[1]);
  return [Math.min(...x) - rand - 2, Math.min(...y) - rand - 2, Math.max(...x) + rand + 2, Math.max(...y) + rand + 2];
}

// Rand der Karosserie um den Radlauf, unter dem Rad und Radkasten noch ein Stueck weiterlaufen, damit beim Bewegen keine Luecke aufgeht.
// karosserie(m) legt den Umriss der gemalten Ansicht als Weg auf die Leinwand m
function saum(c, D, p, rand, karosserie) {
  const k = document.createElement('canvas');
  k.width = c.canvas.width;
  k.height = c.canvas.height;
  const m = k.getContext('2d');
  m.save();
  karosserie(m);
  m.fill('evenodd');
  m.globalCompositeOperation = 'destination-out';
  m.lineWidth = 5;
  m.stroke();
  m.restore();
  m.setTransform(c.getTransform());
  m.globalCompositeOperation = 'destination-in';
  m.beginPath();
  kurve(m, [...linkeKante(D, p).reverse(), ...kantenPunkte(D)]);
  m.lineWidth = rand * 2;
  m.lineJoin = 'round';
  m.stroke();
  return k;
}

// Dunkler Radkasten; bewegt sich mit der Karosserie. c ist auf das Raster der Ansicht skaliert
export function maleKasten(c, D, p, rand, karosserie) {
  const unter = saum(c, D, p, rand, karosserie);
  c.save();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(unter, 0, 0);
  c.restore();
  oeffnung(c, D, p, D.fuss + 60);
  c.fill();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = '#' + D.kasten;
  c.fillRect(-999, -999, 3999, 3999);
  if (D.strebe) {
    // Innenkotfluegel: roter Widerschein an der linken Kante und eine matte Strebe
    c.filter = 'blur(5px)';
    c.beginPath();
    kurve(c, kantenPunkte(D).slice(0, 8));
    c.strokeStyle = 'rgba(92,8,18,0.55)';
    c.lineWidth = 7;
    c.stroke();
    const S = paare(D.strebe),
      g = c.createLinearGradient(0, S[0][1], 0, S[Math.floor(S.length / 2)][1]);
    g.addColorStop(0, '#454245');
    g.addColorStop(0.35, '#2a2026');
    g.addColorStop(1, '#170a10');
    c.filter = 'blur(3px)';
    vieleck(c, S);
    c.fillStyle = g;
    c.fill();
    c.filter = 'none';
  }
  c.globalCompositeOperation = 'destination-out';
  const links = linkeKante(D, p);
  c.fillRect(-999, Math.min(D.fuss, links.at(-1)?.[1] ?? D.fuss) - 0.7, 3999, 3999);
  c.restore();
}

// Rad malen; c ist bereits auf das Raster der Ansicht skaliert
export function maleRad(c, D, roh, rand, karosserie) {
  // in der Nahansicht steht der Reifen unten etwas weiter aus der Felge als oben
  const p = (u, v, z) => {
    const r = Math.hypot(u, v),
      s = D.nah && r > 0.77 ? 1 + 0.045 * ((r - 0.77) / 0.23) * clamp(-v - 0.3, 0, 0.7) ** 2 * 2.04 : 1;
    return roh(u * s, v * s, z);
  };
  const flanke = farben(D.aussen),
    innen = farben(D.innen),
    bett = farben(D.bett),
    lauf = D.lauf.split('/').map(farben),
    [lochO, lochU] = farben(D.loch),
    oben = p(0, 1, 0),
    unten = p(0, -1, 0),
    R = (unten[1] - oben[1]) / 2; // Reifenradius im Bild
  c.lineJoin = c.lineCap = 'round';
  const tief = Math.max(unten[1], D.fuss) + 60;
  // Laufflaeche: Streifen nach Winkel, quer in vier Stufen
  const N = 96,
    // [Radius, Tiefe, Anteil Flankenfarbe, Anteil hintere Farbe]
    quer = [
      [0.985, 0, 1, 0],
      [0.995, -0.03, 0.8, 0],
      [1.0, -0.06, 0.45, 0],
      [1.003, -0.1, 0.18, 0],
      [1.004, -0.16, 0, 0.15],
      [1.004, -0.26, 0, 0.5],
      [1.0, -0.38, 0, 0.85],
      [0.996, -0.5, 0, 1],
      [0.985, -BREITE, 0, 1],
    ];
  const viereck = (a, b, d, e, f) => {
    vieleck(c, [a, b, d, e]);
    c.fillStyle = c.strokeStyle = f;
    c.lineWidth = 0.6;
    c.fill();
    c.stroke();
  };
  for (let j = quer.length - 2; j >= 0; j--)
    for (let i = 0; i < N; i++) {
      const w0 = (i / N) * TAU,
        w1 = ((i + 1) / N) * TAU,
        wm = (w0 + w1) / 2,
        [r0, z0, s0, k0] = quer[j],
        [r1, z1, s1, k1] = quer[j + 1],
        // oben setzt sich die Flanke mit klarer Kante ab, unten im Schatten laeuft sie weich aus
        f = misch(
          misch(nachWinkel(lauf[0], wm), nachWinkel(lauf[1], wm), (k0 + k1) / 2),
          nachWinkel(flanke, wm),
          ((s0 + s1) / 2) * clamp(0.5 - Math.sin(wm) * 1.6),
        );
      viereck(
        p(r0 * Math.cos(w0), r0 * Math.sin(w0), z0),
        p(r0 * Math.cos(w1), r0 * Math.sin(w1), z0),
        p(r1 * Math.cos(w1), r1 * Math.sin(w1), z1),
        p(r1 * Math.cos(w0), r1 * Math.sin(w0), z1),
        css(f),
      );
    }
  if (D.profil) profil(c, p, D.profil);
  // Flanke: aussen dunkler auslaufend zur Schulter
  const stufen = [1, 0.96, 0.925, 0.905, 0.885, 0.865, 0.845, 0.825, 0.805, 0.77, HORN[0]].map((r) => [r, clamp((0.93 - r) / 0.13)]);
  for (let j = 0; j < stufen.length - 1; j++)
    for (let i = 0; i < N; i++) {
      const w0 = (i / N) * TAU,
        w1 = ((i + 1) / N) * TAU,
        wm = (w0 + w1) / 2,
        [r0, k0] = stufen[j],
        [r1, k1] = stufen[j + 1];
      viereck(
        p(r0 * Math.cos(w0), r0 * Math.sin(w0), 0),
        p(r0 * Math.cos(w1), r0 * Math.sin(w1), 0),
        p(r1 * Math.cos(w1), r1 * Math.sin(w1), 0),
        p(r1 * Math.cos(w0), r1 * Math.sin(w0), 0),
        css(misch(nachWinkel(flanke, wm), nachWinkel(innen, wm), (k0 + k1) / 2)),
      );
    }
  const bogen = (r, w, a0, a1, farbe, breite, deck = 1) => {
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180,
        q = p(r * Math.cos(a), r * Math.sin(a), w);
      if (i) c.lineTo(q[0], q[1]);
      else c.moveTo(q[0], q[1]);
    }
    c.strokeStyle = css(rgb(farbe), deck);
    c.lineWidth = breite * R;
    c.stroke();
  };
  // Felgenbett
  for (let i = 0; i < N; i++) {
    const w0 = (i / N) * TAU,
      w1 = ((i + 1.2) / N) * TAU;
    vieleck(c, [
      p(0, 0, HORN[1]),
      p(HORN[0] * Math.cos(w0), HORN[0] * Math.sin(w0), HORN[1]),
      p(HORN[0] * Math.cos(w1), HORN[0] * Math.sin(w1), HORN[1]),
    ]);
    c.fillStyle = css(nachWinkel(bett, w0));
    c.fill();
  }
  for (const [r, w, a0, a1, f, b, k] of D.boegen || []) bogen(r, w, a0, a1, f, b, k);
  // Loch: Schnitt aus vorderer und hinterer Kante
  c.save();
  vieleck(c, ring(LOCH_V, p));
  c.clip();
  vieleck(c, ring(LOCH_H, p));
  c.clip();
  const g = c.createLinearGradient(0, p(0, 0.6, 0)[1], 0, p(0, -0.6, 0)[1]);
  g.addColorStop(0.15, css(lochO));
  g.addColorStop(0.8, css(lochU));
  c.fillStyle = g;
  c.fillRect(oben[0] - 3 * R, oben[1], 6 * R, 2 * R);
  for (const z of D.striche.split('\n')) {
    const [kopf, weg] = z.split(':'),
      [farbe, breite] = kopf.split(' '),
      q = zahlen(weg),
      P = [];
    for (let i = 0; i < q.length; i += 2) P.push(p(q[i] / 1000, q[i + 1] / 1000, SPEICHE));
    if (+breite) {
      c.beginPath();
      kurve(c, P);
      c.strokeStyle = '#' + farbe;
      c.lineWidth = Math.max(0.7, (+breite / 1000) * R);
      c.lineCap = 'butt';
      c.stroke();
    } else {
      vieleck(c, P);
      c.fillStyle = '#' + farbe;
      c.fill();
    }
  }
  c.restore();
  // Sichel: heller Streif des Felgenbetts links unten, laeuft an beiden Enden spitz aus
  const sichel = farben(D.sichel);
  let [A, B] = D.nah ? SICHEL_B2.map((s) => paare(s).map(([u, v]) => p(u / 1000, v / 1000, -0.06))) : [[], []];
  for (let i = 0; i <= 40 && !D.nah; i++) {
    const k = i / 40,
      w = ((190 + 119 * k) * Math.PI) / 180, // Winkel von oben links nach unten rechts
      dick = Math.min(1, Math.sin(Math.PI * Math.pow(k, 0.85)) * 1.15),
      a = p(SICHEL[0] * Math.cos(w), SICHEL[0] * Math.sin(w), SICHEL[1]),
      b = p(0.632 * Math.cos(w), 0.632 * Math.sin(w), -0.112);
    A.push(a);
    B.push([a[0] + (b[0] - a[0]) * dick, a[1] + (b[1] - a[1]) * dick]);
  }
  const M = A.length - 1;
  for (let i = 0; i < M; i++) {
    const f = (i / M) * (sichel.length - 1),
      j = Math.floor(f);
    viereck(A[i], A[i + 1], B[i + 1], B[i], css(misch(sichel[j], sichel[Math.min(j + 1, sichel.length - 1)], f - j)));
  }
  // heller Saum: aussen durchgehend, innen erst zum unteren Ende hin
  const hell = misch(sichel[2], [255, 255, 255], 0.45);
  c.lineWidth = 0.018 * R;
  for (const [L, a, e] of [
    [A, 0, 0.65],
    [B, 0.55, 0.6],
  ])
    for (let i = 0; i < M; i++) {
      const k = clamp((i / M - a) / 0.3) * e;
      if (!k) continue;
      c.strokeStyle = css(hell, k);
      c.beginPath();
      c.moveTo(L[i][0], L[i][1]);
      c.lineTo(L[i + 1][0], L[i + 1][1]);
      c.lineCap = 'butt';
      c.stroke();
    }
  c.restore();
  // alles ausserhalb der Oeffnung entfernen; unter der Karosserie bleibt ein Rand stehen, damit beim Bewegen keine Luecke aufgeht
  const s = document.createElement('canvas');
  s.width = c.canvas.width;
  s.height = c.canvas.height;
  const m = s.getContext('2d');
  m.drawImage(saum(c, D, p, rand, karosserie), 0, 0);
  m.setTransform(c.getTransform());
  oeffnung(m, D, p, tief);
  m.fill();
  c.save();
  c.globalCompositeOperation = 'destination-in';
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(m.canvas, 0, 0);
  c.restore();
}

// Profil: oben dunkle Rillen, unten feine helle Kerben. dichte 0..1
function profil(c, p, dichte) {
  const strich = (w, z0, z1, versatz, farbe, breite) => {
    const a = p(1.004 * Math.cos(w), 1.004 * Math.sin(w), z0),
      m = p(1.004 * Math.cos(w + versatz * 0.6), 1.004 * Math.sin(w + versatz * 0.6), (z0 + z1) / 2),
      b = p(1.004 * Math.cos(w + versatz), 1.004 * Math.sin(w + versatz), z1);
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(m[0], m[1]);
    c.lineTo(b[0], b[1]);
    c.strokeStyle = farbe;
    c.lineWidth = breite;
    c.stroke();
  };
  // Rillen quer ueber die Laufflaeche: ungleiche Abstaende, Laengen und Neigungen
  const zufall = (i, q) => (((Math.sin(i * 12.9898 + q * 78.233) * 43758.5453) % 1) + 1) % 1;
  for (let i = 0; i < 10; i++) {
    const w = 0.1 + i * 0.17 + (zufall(i, 1) - 0.5) * 0.06,
      z0 = -0.015 - zufall(i, 2) * 0.05,
      z1 = z0 - 0.07 - zufall(i, 3) * 0.07;
    strich(w, z0, z1, 0.02 + zufall(i, 4) * 0.05, `rgba(14,14,20,${(0.5 + 0.4 * zufall(i, 5)) * dichte})`, 0.8 + zufall(i, 6) * 0.7);
    if (zufall(i, 7) > 0.35) strich(w + 0.06, z1 - 0.08, z1 - 0.13, 0.015 + zufall(i, 9) * 0.03, `rgba(14,14,20,${0.45 * dichte})`, 0.9);
  }
  // unten im Schatten nur noch einzelne matte Lichter
  for (let i = 0; i < 26; i++) {
    const w = -0.5 - i * 0.045 - zufall(i, 11) * 0.03,
      z = -0.12 - zufall(i, 12) * 0.4;
    strich(w, z, z - 0.02 - zufall(i, 13) * 0.04, 0.02 * (zufall(i, 14) - 0.3), `rgba(104,106,104,${(0.12 + zufall(i, 15) * 0.35) * dichte})`, 0.8);
  }
}

// Messwerte je Ansicht: lage Radpose im Auto, kante Radlaufkante der Karosserie im Bild (720er Raster), fuss Ende des dunklen Kastens links,
// folgt = bis zu dieser Zeile reicht links die Karosserie an den Reifen, Farben nach Winkel (16 Schritte ab vorn), striche der Felge in Tausendstel (Farbe Breite: u v ...; Breite 0 = Flaeche)
export const RAEDER = {
  v46: [
    {
      lage: [-1.3794, 0.3092, 0.9103, 0.3275, -0.0076, 0.0124],
      kante:
        '127 621.5 128.6 616 130.5 610 131.7 604 132.3 599 133.6 596 136.2 594.6 138.2 596.6 140 601.7 141.3 610.7 142 622 142.6 635 144 644.7 147 651.6 153 656.8 160 662.4 167 668.6',
      fuss: 621.5,
      folgt: 0,
      kasten: '040204',
      aussen: '5b6064 46585a 405456 4b5156 4c4950 3f3a44 322e3a 3c3a44 5c5d66 737682 797c8c 6e7283 5c5f6e 585b66 60656e 65686e',
      innen: '5a5f62 384849 2e4446 3b4f58 3e4e57 373e46 30343d 3d404a 5d6168 727780 757b8e 767c94 747a90 707784 6e757c 6c7176',
      bett: '55595d 3e464c 333f47 34424c 394653 3b4756 3f4b59 4a5562 58626d 626a75 697179 6f777d 747c80 757d80 73797c 6a6e70',
      lauf: '6e6e6f 646065 514c54 413c44 3e3942 423d46 443f48 433e46 444249 484a4e 4a4e51 4a4f52 4a4f52 545a5c 666f6d 6f7674/818d86 818c86 818c87 7f8884 787e7d 707576 6d7274 6d7274 6d7174 6d7274 6f7777 737b7c 777d80 7b8182 7f8784 818c86',
      loch: '0c121f 6f6d72',
      schub: '46 0 1.8 50 0 2.7 52 0 3.3',
      sichel: '99949b cfd5eb d3dbf0 aeb6cb b2b9cb 676f77 677077',
      striche: `0a1220 0:-616 484 17 542 114 223 -606 101
dfe6f4 26:-207 476 -203 335 -517 139
d8dfea 36:-61 225 -61 195`,
    },
    {
      lage: [1.3187, 0.4203, 0.9039, 0.3328, -0.0069, -0.0072],
      kante:
        '196.3 704 196 697 196.5 675 197.5 660 198.7 652 201 643 204.5 637.5 208 637.8 215 643.6 219 649.5 221.5 659 223 670 223.8 682 224.7 695 226 709 229 722 233 729.3 240 731.5',
      fuss: 704,
      folgt: 0,
      kasten: '13241f',
      aussen: '111d22 172728 182e2e 183332 183634 183332 1a2d2c 1d2926 1f2e2c 26363c 333a48 3a394c 2f2e41 181b2a 09101c 09141c',
      innen: '222c36 343644 424052 454457 3f4051 313744 243137 202e2c 202c28 25302f 323842 3e3e52 3f3e54 393a4c 2f3341 222b36',
      bett: '232d38 313643 414052 494760 444760 384155 303d4e 323f4f 354252 364352 333f4d 2b3643 232d38 1f2832 1d2731 1d2933',
      lauf: '313540 535768 696f84 747a92 757b94 71768f 686c84 5c6077 464a5e 282a3c 1a1c2c 1b1e2d 171a29 0e101d 060810 11131b/080302 090402 090403 080304 060105 050207 05040a 05060b 05060b 05050b 04040b 05050b 07080a 080807 080504 080302',
      loch: '000d2e 000a13',
      schub: '46 0 .6 48 0 .8 50 0 2.2 52 0 4.4',
      sichel: 'a8bada a4b7dd b6c7e1 95b5dc bec5d8 d0dcec c8d4e4',
      striche: `33405c 16:-495 606 -428 397 -501 225
c4d4f6 20:-217 679 -256 492 -371 211
d2e2fd 34:73 405 7 304 -160 160
e8eef6 27:-565 26 -539 -16
d6dee6 23:-182 -45 273 -25
6e7a80 18:213 -73 293 -123
58646a 14:-486 -96 -464 -207`,
    },
  ],
  v54: [
    {
      lage: [-1.3745, 0.3749, 0.8719, 0.3225, -0.0, -0.0296],
      kante:
        '245.6 658.5 246.2 655 247.3 647 249 638 250.3 630.4 252.9 626 256 624.6 259.3 626.6 262.5 631 264.8 638 266 648 266.5 660 267.4 671.5 269.4 680 273.2 684.6 281.9 690 292 695.6',
      fuss: 658.5,
      folgt: 0,
      kasten: '050203',
      aussen: '4e4c4e 3d383d 38363c 393e44 394248 384249 3b444c 484d55 5a5d65 6a6f7d 767b8e 787c8e 727781 6c7176 686c6e 606262',
      innen: '525052 3e3840 393a43 424f54 445459 414850 454951 52555c 5c5f67 636873 6b717f 737986 747a85 6e727a 696c6f 636464',
      bett: '525053 434047 3c3d46 3b454f 3e4e57 46555e 535d66 646a71 72757b 787b80 777a7e 727477 6c6e6f 686a6a 666768 606061',
      lauf: '6f7070 606162 505053 444448 3e3f43 3e4044 434449 4a4b51 56585e 65696e 6c7075 6d7076 6c6f74 696e72 6b6f71 717474/878285 888386 888386 888386 848082 77767a 6c6f72 686d70 686d70 686d70 676d70 686d70 6c7074 75777a 807d80 868184',
      loch: '282637 646869',
      schub: '48 0 -.3 50 0 .4 54 0 1.2 58 0 .8',
      sichel: 'd4dce9 dae3f4 c1c6de b6b7c9 afb3bf 6b7079 666d72',
      striche: `0b1424 0:-304 633 14 620 97 286 -177 168 -417 182
dbe6f8 36:-128 619 -118 432 -258 242
e4e8f0 36:-482 178 -481 121
b9c0d0 31:-177 116 -3 151`,
    },
    {
      lage: [1.3427, 0.3136, 0.8941, 0.3492, 0.0102, 0.007],
      kante:
        '340.5 727 341.4 722 342.4 709 343.2 697 344.7 684 347.3 672.8 350 667 353.6 665.2 362 670.7 369.3 678 372.4 689.5 374.5 702 375.6 713.5 377 728 379.7 741.8 382.5 750.5 391 757',
      fuss: 727,
      folgt: 0,
      kasten: '16241f',
      aussen: '17161d 1a151d 1e1921 282329 302b2f 343031 353031 322d2f 303135 323a44 38404e 393d4e 2e3042 1a1f2c 10161e 12161c',
      innen: '3a404c 3c3e49 444244 423f40 31353b 233033 1e2e2c 1c2a27 1d2825 232c2d 333846 42455d 474a63 464b5c 444c52 40484d',
      bett: '323841 363e48 3c474e 3e4b50 3c484d 354249 2f3f48 2e414a 33444d 36464e 36464d 354348 333f42 333d3f 333b3f 32383e',
      lauf: '07070f 080710 080810 080810 080810 090a14 0b0c19 0c0e1c 0c0e1c 0c0e1c 0c0d1c 0c0d1b 0c0c1b 0a0a17 070710 06060e/42535b 485a62 485961 43535c 3c4a54 34414b 242e39 101620 060b15 060b15 060a14 060b14 060d16 0e1820 222e36 35444c',
      loch: '00041e 000a0a',
      schub: '48 0 -2.2 50 0 -1.7 52 0 -.4 54 0 .4 56 0 .5 58 1.2 1.7',
      sichel: 'b8c6e2 b4ccee a4bee8 86a4e0 7a98d8 a8b8d8 d0d8ea',
      striche: `4058b4 0:31 213 284 207 378 179 62 133
dce6fa 33:-11 593 -26 409 -143 189
a8bcec 21:128 442 -78 199
d5def0 21:-495 284 -352 85
ccd6ea 19:-602 57 -378 2
d8e0f0 28:441 211 11 120
dfe6f0 28:428 122 23 46
dfe4e6 23:250 -249 406 -329
46504e 23:-295 -248 -232 -455
4a5450 14:-100 -161 59 -289`,
    },
  ],
  v61: [
    {
      lage: [-1.374, 0.3955, 0.8807, 0.3326, 0.0538, 0.0135],
      kante:
        '316.8 676.5 319 670.5 320.3 661.8 321.4 653 322.4 643.4 325.5 636.3 330.4 633.5 335.3 635 341 641.7 345.2 650 347.6 660 348.3 672 348.6 684 350.3 699 355.7 709.8 366 716.6 377 722.5',
      fuss: 676.5,
      folgt: 0,
      kasten: '070609',
      aussen: '64676b 5c626a 535a64 4a5058 464a50 484a52 4c4e56 5c5c64 75747f 828092 838194 7c7d8a 72767c 6d7274 6c7072 6a6b6e',
      innen: '666a70 5b636d 4c5461 36404a 222e34 262f36 45464e 64626a 787883 828295 84869c 828698 7b828c 72797e 6c7174 6a6d71',
      bett: '656970 59606a 4d5463 464d5b 434c57 4a525c 5b6069 70727b 7f7e89 84828f 82818c 7c7b84 75747b 717075 706f74 6d6e74',
      lauf: '57555c 383742 2a2a36 282934 252a33 242a33 242a34 323740 565a61 797c82 84888c 86898e 82858a 7a7d81 76767a 706e72/76767c 6c6e74 565a62 434952 3a404a 363d47 39414a 434a52 565c63 6c7176 767a7f 777a80 797c80 797a80 78787e 76767c',
      loch: '222d3d 717278',
      schub: '56 0 1.3 58 0 .2 60 0 .6 62 -.7 1 64 -1.5 2.5 66 -1 4.5',
      sichel: 'c8c4dd d4d8f1 c0c6de b4b7ca bdc0d1 787f89 707378',
      striche: `dfe6f6 33:142 578 94 389 -133 190
b0b8cc 20:-349 446 -371 141
c6cce0 23:334 106 26 60
dfe2ea 20:312 46 18 5
9a9c9c 13:-20 -113 -102 -186
9c9e9e 13:84 -375 34 -429`,
    },
    {
      lage: [1.3599, 0.2781, 0.8793, 0.3497, 0.0071, 0.0144],
      kante:
        '472.9 779 472.4 761 474 747 477 727 480.3 710.5 484 700 489 694 495.5 691.5 503 695 514.6 702.8 523.5 708.5 530.5 717 534.6 728 538 742 540 761.4 542 780.5 545 799.5 549 814.5 562 825.5',
      fuss: 779,
      folgt: 0,
      kasten: '1c2a24',
      aussen: '1c2c31 2f3136 3a3639 3c383a 3c383b 363638 2f3231 2e3030 343235 36353c 34343e 2b2a36 1c1e26 151a21 142025 14272b',
      innen: '2e3c43 364147 373e43 303034 222324 14211e 112420 192928 273438 333f4a 3a4555 404658 434557 3d414f 323c41 2b393d',
      bett: '36444c 34434c 313d48 2b3740 273438 263234 273335 283438 28353b 29353c 2b363e 2f3942 343b45 363c46 363d47 36404a',
      lauf: '060712 060712 060713 050713 080a15 0c101b 0f1523 0f1626 101626 101726 111827 121828 111526 0c0d1e 080814 070710/323e44 38444b 38444b 344148 303d45 2c3843 263340 1b2836 0c1827 051120 051121 051121 051120 06111f 0f1a24 222d35',
      loch: '00060c 020414',
      schub: '56 0 .6 60 .4 1 64 1 .5',
      sichel: 'c8d4ee b4cdf0 a3cdf3 8bb8ee 6aa2ea 8eb8f0 d0e0f6',
      striche: `37343e 0:-179 136 -27 165 36 51 142 -2 517 -38 535 -248 390 -425 179 -530 94 -561 -74 -249 -225 -118 -237 27
0b0a12 0:182 -285 517 -48 539 -248 348 -399 265 -378
3f5bd0 0:123 192 312 201 386 142 194 81
dbe5fa 35:75 578 39 401 -92 195
bcd0f4 31:197 490 111 345 -36 185
b9c6ea 23:-463 445 -353 310 -333 113
a8c8ee 23:-582 257 -350 160
eaf0f8 39:498 119 353 78 74 34
e2eaf0 23:541 -20 352 13 31 -7
e4e8ea 21:290 -375 373 -478
4a4a54 45:-345 -182 -360 -340
26383c 33:-140 -338 -186 -530`,
    },
  ],
  v67: [
    {
      lage: [-1.3731, 0.3708, 0.8916, 0.3417, 0.012, 0.0313],
      kante:
        '375.7 693.6 376.5 683.4 377.8 674 379.9 659 383.6 649 388.2 643.4 395.6 641.3 403 645 410.5 653.6 416 664.7 418.9 676 420 692 420.3 710 422.5 725.5 427 732.6 438.4 738.5 452 745.4',
      fuss: 693.6,
      folgt: 0,
      kasten: '0c0b0f',
      aussen: '6a6b79 666875 5f626c 5b6068 5a5e65 5c5b5e 5f5a5f 646169 707179 7c8089 80848d 7e8086 7a7d81 767a7e 72767c 6e6e7a',
      innen: '737781 6e717e 686b76 60646c 585c62 56575c 5b5b62 686872 727580 7a7e8e 808495 848a95 878c95 888c94 84888e 7b7e85',
      bett: '757883 707580 6c727b 696d76 666972 666973 6c6f7a 757784 7c7d8a 7e808c 7f808b 80818a 818288 818287 808086 7c7d85',
      lauf: '67646c 5c5b62 4e5258 474a52 44454f 42444e 41434d 474952 5a5b62 6b6d72 717378 707277 717277 727478 717276 6d6c72/656a70 4e525a 373a44 2e313b 2f323c 313440 323541 313440 3c3f49 5a5c63 74757a 7b7c81 7c7c82 7d7d84 7b7b82 72757c',
      loch: '505863 747377',
      schub: '62 0 -3.5 64 -.6 -1.7 66 0 -.2 68 -.7 1.8 70 -1.5 2.3 72 -1.2 4 74 -1.3 3.9',
      sichel: 'cdcbe3 c9c9eb bcc2e4 a3b4db 9fb2d8 c2cce7 afb3bf',
      striche: `8080ae 0:102 200 379 233 469 171 238 134
dde4f6 31:44 621 60 450 -73 187
c8d2ea 18:149 430 7 226
bcc2d6 18:-492 418 -347 244 -342 42
b6b8d6 22:458 163 102 46
eef0f6 26:465 62 90 12
c8ccd0 22:322 -312 411 -405
a2a296 11:-63 -183 18 -116`,
    },
    {
      lage: [1.341, 0.3015, 0.9075, 0.3316, -0.038, 0.0302],
      kante:
        '602.8 828 603.2 810 604.8 787 609.3 764 617 741 625.5 726 634 720 641.7 718.8 652.5 722.5 668 730 682 738 690.6 748.6 699 764.5 705 785 708.3 805 710.8 827 713.6 852 717.4 873 724 883',
      fuss: 828,
      folgt: 0,
      kasten: '1b2823',
      aussen: '1c2020 202522 262a26 2a2e2a 2c302c 2c2f2c 2e2c2b 312e2d 363633 383a38 353638 2b2c34 20222c 191c23 171b20 191c20',
      innen: '32343a 383641 3a3642 303135 1d2723 101e1b 101d1e 182427 233033 323c41 40444f 454757 434556 3c404c 333940 2e3439',
      bett: '363b46 363a49 343a4a 2f3847 28343f 223037 223035 283439 2f393d 323b40 343b42 353c44 363d46 363d47 363d46 363c45',
      lauf: '050003 050004 050004 050004 050004 050106 04040d 040612 030613 030613 030613 030614 030715 030612 04020a 040004/030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916 030916',
      loch: '00000c 040814',
      schub: '64 6 3 65 4.5 2.5 66 1 1.5 67 .5 .8 70 2 0',
      sichel: 'c8d6f0 b9cff0 b9d4ff 9cc2f0 6aa2f0 4a90e6 8ec2fe',
      striche: `39434f 0:-164 150 -21 189 84 105 118 -48 214 -112 109 -178 -46 -243 -178 -195 -240 -73 -234 59
2a2f35 0:-222 -283 64 -215 315 -290 396 -393 269 -572 23 -639 -125 -568
3f62d8 0:57 210 196 229 285 182 109 118
d0dcf8 40:-50 600 -48 445 -92 191
c4d6f8 34:80 539 38 386 -54 197
c6d4f4 26:-525 378 -390 241 -315 98
9cc6f0 26:-634 168 -452 159 -329 106
dfe8f8 40:470 199 293 135 93 60
e8eef6 34:519 52 418 67 114 26
e8eaec 22:296 -327 413 -428
5a6a6a 12:-403 -317 -470 -386
3a4a50 20:-108 488 -209 385`,
    },
  ],
  v76: [
    {
      lage: [-1.3711, 0.3423, 0.8998, 0.345, 0.007, 0.0265],
      kante:
        '422.2 711 423.6 702 425.5 691 428.5 678.4 431.7 665.4 437.3 654.3 444.7 647.8 450.3 646.7 457.7 649.4 465 658 471.6 669 476.3 682 478.4 700 479.2 721.7 480.6 739 483.7 749.4 491.5 758.8 503 764',
      fuss: 711,
      folgt: 0,
      kasten: '34342f',
      aussen: '6c6b74 6c6c76 6c6c76 6a6a72 68676d 68666a 6b686e 727179 7d7e84 808185 797b80 707278 69696f 666469 686469 6a696f',
      innen: '70717b 6c6d77 676871 626268 5c5c5f 5d5d60 68676d 777680 82818a 84848c 7e828c 7a7e88 7a7b82 7a7a80 79787f 75757e',
      bett: '747580 6d6e79 656770 62646a 63646a 67696f 6f7279 7b7d85 84868e 878990 86878e 828289 7e7e84 7c7b82 7a7a81 787881',
      lauf: '605f61 5e5d60 5e5c65 615e6a 62616c 61626b 60626a 60616a 61626a 63636b 65646b 65646b 65646c 65646b 656468 636264/636468 5f6268 5b5f69 5a5e69 5a5e69 5c5f69 5c5f69 5c5f69 5e5f6a 62606c 65626e 66636f 666470 666571 666670 65656b',
      loch: '42445a 696a6d',
      schub: '69 -.7 -.7 74 -.7 -.9 78 -.8 -.8 80 -1.1 -.1 84 -2 -.6',
      sichel: 'c3c3db c9d4f0 b8c6ea 9dbee1 81a2c3 b9c5d4 837f85',
      striche: `dde4f4 20:-255 571 -161 410 -219 202
dfe6f6 20:-43 602 -58 419 -167 207
b4c0dc 22:-177 375 -213 218
dfe4ec 22:345 406 193 249
c2c8e2 30:439 295 222 208 50 134
ccd0e4 22:-90 211 73 247 183 235
eceef0 20:74 -79 252 -112 480 -152
d8dada 17:299 -203 423 -305
e0e2e4 20:-595 111 -395 59
c0c2c4 17:-602 -106 -483 -60
9a9ca8 44:307 99 314 3`,
    },
  ],
  v83: [
    {
      lage: [-1.3841, 0.3384, 0.9223, 0.3383, -0.016, 0.0313],
      kante:
        '423.3 722 424.5 709 428.7 693 434.3 679.6 442.3 671.6 452.6 669 464 672.6 473 683.5 479.9 700 483 722.8 484.6 741 487.8 761.5 495.8 776.4 510.6 782',
      fuss: 745,
      folgt: 752,
      kasten: '4c514f',
      aussen: '74747d 76777e 787882 787781 76747c 757378 7b7a7c 89888a 939296 949398 928f94 87848a 76747c 706e76 727178 73737b',
      innen: '7f808a 7a7984 72727c 6a6c74 64666b 68686d 7a797c 89898c 919298 93959e 92949d 8e939b 8c9098 8a8b92 88878e 84848c',
      bett: '82828a 7b7a83 72727a 6d6e74 6e7075 76787d 818288 8a8a92 8f8f97 909198 909198 8f9095 8d8e92 8c8d90 8b8c90 88888e',
      lauf: '656165 615d63 5c5c64 5b5e66 5c5f69 5c5f6a 5b5f69 5b5f69 5e626c 686874 706f78 72717a 72717a 727178 6f6e72 6a676a/777275 757073 706b70 6b676d 67656c 64646d 646670 676974 6b6c79 727181 7a788b 7d7b8f 7d7a8e 7b7888 78757d 767376',
      loch: '585c6a 86898c',
      schub: '78 .3 -.6 80 -.4 .2 82 -.3 1.5 84 -.4 1.8 86 -.9 1.2 88 -2.4 .4',
      sichel: 'cbd2e5 c2d2ed c1d0f0 acc6e9 94b2cf b8c0d3 939298',
      striche: `dde4f4 21:-300 582 -188 442 -230 205
e2e8f6 21:-68 604 -89 451 -175 211
b8c4de 23:-198 406 -219 229
e0e4ec 21:345 420 183 262
c8cce6 28:424 302 236 222 12 132
ced2e6 21:-130 199 33 241 156 227
f0f0f0 21:52 -61 266 -98 486 -160
dcdcdc 18:267 -184 440 -279
eaeaea 21:-607 118 -391 62
ccc8c4 18:-606 -105 -486 -50
a2a6b2 37:290 126 301 25`,
    },
  ],
  v90: [
    {
      lage: [-1.3968, 0.3305, 0.9504, 0.3409, -0.0055, 0.0556],
      kante:
        '470.6 742 471.6 727 476 711 482.8 698.3 491.9 690.3 501 687.7 512.4 692.5 523.8 706 534 724.2 540 745 542.3 768 546.7 790.6 555.9 811.5 575 816',
      fuss: 803,
      folgt: 803,
      kasten: '5c625e',
      aussen: '6b6c70 6e6f74 6f7176 707277 737377 767377 7a757a 817e80 898888 8d8d8e 88888d 7d7e84 727279 69686e 646469 67676c',
      innen: '74767b 75767c 71747c 6c6e76 68686c 68686a 717072 7d7b7e 868386 8c898e 8b8b94 848892 7d818a 797a81 76777c 74757a',
      bett: '7b7a7f 7b7980 78777f 74747b 717378 727477 75787a 7a7d7f 7f8183 818285 818185 7f7f83 7d7c80 7b7a7e 7b7a7e 7b7a7f',
      lauf: '615d5c 65605f 666160 666160 666160 666160 656160 615e60 5c5b5f 5a595f 5a595f 5b5a5f 5b5a60 5a595e 57575a 5a5859/59595c 59595c 59595c 59595c 5a5a5d 5b5a5f 5c5b61 5c5b61 5c5b61 5d5c61 5d5c61 5d5c62 5c5c60 5a5b5e 595a5c 595a5c',
      loch: '565c66 636366',
      schub: '86 1.5 -.8 88 .6 0 90 0 .5 93 0 0',
      sichel: 'c4c8d4 c7d6eb becdee aabef1 87b0e8 8ea9d8 8691a2',
      striche: `8f8ed6 0:71 212 221 226 322 182 126 124
e2e8f4 19:7 600 13 408 -31 313
b4c4e4 47:-11 384 -85 224
ccd8ee 21:123 506 64 350 -57 198
dcdee6 17:-523 359 -372 209 -325 73
c0bed4 17:-578 112 -374 121
dcdeec 26:487 231 289 146 88 76
eceef0 19:566 98 78 29
eceade 19:278 -275 437 -385
4c4a50 11:-248 550 -285 405`,
    },
  ],
  v97: [
    {
      lage: [-1.3909, 0.3342, 0.9367, 0.3445, -0.0426, 0.0617],
      kante:
        '645.7 840 646.8 813 651.5 783.6 659.4 764 669 746.5 681 736.7 700.4 732.4 713 734 728 743 747 763 766 790 777 820 781 853 788 886 805 917 843 927',
      fuss: 852,
      folgt: 880,
      kasten: '666b67',
      aussen: '69686f 707174 727376 737477 717275 6d6e72 6a6c6f 6a6d6c 6a6c6b 68686b 63626a 5f5d67 5d5b66 5d5b66 5d5b66 605f68',
      innen: '63666d 5a5e62 575b5e 575b5e 575b5e 595c60 606263 686867 6c6b6e 6c6c74 6b6d78 6c6e7a 6e6f7b 6f707b 6f6f7b 6c6d78',
      bett: '62646b 61646b 61646b 61646b 61646a 626469 666769 6c6c6c 717070 727273 727273 727272 727172 6f6f72 6a6b70 64676d',
      lauf: '69686f 707174 727376 737477 717275 6d6e72 6a6c6f 6a6d6c 6a6c6b 68686b 63626a 5f5d67 5d5b66 5d5b66 5d5b66 605f68/615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d 615f5d',
      loch: '38425c 525157',
      schub: '92 -4 -4.6 94 -3.3 -3.8 96 0 -.5 98 1.4 .6',
      sichel: 'c8cce0 b5c9e2 c1d3f4 b2c7fd 85a5ed 71a8e6 7ab4ee',
      striche: `5b5966 0:-226 640 52 678 74 240 -202 156
5f6c6a 0:-223 132 -113 190 74 240 100 -285 -93 -223 -230 -49
a6b2ee 0:-129 177 73 263 79 143 2 106
e8e8e8 18:-267 565 -238 369 -240 149
b0b8e2 26:-217 472 -202 165
d2d6ea 22:-460 468 -348 353 -285 138
a4b2dc 22:-682 -47 -529 -35 -409 -36
d8d8d8 12:-220 3 -402 -41
48443c 12:-350 -155 -207 -133
3e3a38 20:-637 -270 -571 -220`,
    },
  ],
  b2a: [
    {
      lage: [-1.3845, 0.3388, 0.9321, 0.3449, -0.0493, -0.0012],
      kante:
        '232 724 234 714 239.6 687.5 241.9 669 245.3 648.8 248.7 630.6 254.4 614.6 259 604.6 265.8 600.8 274.9 600.8 284 606.5 293 618.8 302.4 638.5 310.2 663.6 316 683 319.5 705.7 320.6 730 322.2 787.4 326.4 826 331 846.5 340 866.5 356 881 401 924',
      fuss: 800,
      folgt: 800,
      kasten: '030205',
      aussen: '222833 343844 454755 494b5a 474656 41424f 393f47 373f44 3c4148 404248 404046 3e3d44 34343c 22232e 171b27 181e2a',
      innen: '31323a 34363f 373c48 363c4b 313442 2b2c39 2c2c37 32333e 393c46 3f4049 43434a 45464e 444850 414650 3a3e4a 333540',
      bett: '30313b 333540 373b46 393e4a 363e48 313b45 303b43 343e45 394249 3c444b 3c444b 3a4149 363b44 32343d 2f313a 2e303a',
      lauf: '12161b 1c1e26 242630 2e3038 3c3c42 47484d 4a4c52 4a4a50 45474c 34383d 0f1214 0b0e0f 0b0e10 0a0d0e 0f1517 0d1215/12141c 1d1c29 272636 2b2a3c 2c2a3d 2a293b 252434 222231 1c1c2a 0e101a 040409 04060a 080a0e 080b0f 0e121a 0d1018',
      loch: '00051e 02081e',
      schub: '100 0 1.2 104 0 1 107 0 0 110 0 -.5',
      sichel: 'd0def2 a9c6f0 88aeec 78a4e6 5f9be4 4590dc 6ab4f0',
      nah: 1,
      strebe: '278 603 281 608 277 618 273 632 270 650 262 667 256 667 262 640 265 625 270 612 272 606',
      profil: 1,
      boegen: [
        [0.735, -0.018, 78, 96, '98a4ba', 0.007, 0.8],
        [0.735, -0.018, 67, 79, '3a4c8a', 0.008, 0.6],
        [0.752, -0.01, 244, 262, '10141a', 0.02, 0.8],
      ],
      striche: `05060c 0:-646 11 -200 97 -135 -205 -312 -400 -591 -267
343a42 0:-200 78 168 150 294 100 294 -160 28 -202 -135 -205 -222 -65
4a7ae2 0:157 154 252 175 294 128 210 65 178 101
070718 0:-80 -241 263 -179 252 -405 71 -381
262c32 0:-411 -310 -256 -293 -136 -426 70 -601 -136 -552 -340 -454
30363c 14:97 -462 70 -601
8fb2ee 11:-247 560 -264 400 -331 262
eaf2ff 11:-209 585 -220 439 -276 288 -387 133
a8c2f0 14:-436 445 -320 358 -331 243
dfe8fa 8:-413 443 -303 361 -353 210 -398 122
a4bfec 0:72 315 173 349 168 292 18 202 -134 115 -183 163
e8f2ff 11:136 333 -156 118
f0f4fa 19:-47 -58 294 -36
e8ecee 12:220 -107 316 -106
9aa6a8 11:-556 -85 -255 -24
4e5456 14:-455 -95 -389 -193 -445 -317
7088a8 8:-26 34 -4 -21
c0d0e8 9:167 50 189 17`,
    },
  ],
  b2b: [
    {
      lage: [-1.3882, 0.3528, 0.9206, 0.3351, -0.0491, -0.0041],
      kante:
        '361.6 847 367 817.5 370.5 790 375 765 382 735.5 389.9 708 395.6 700.3 404.7 697.8 416 701.2 427.4 710.3 441 728.5 454.7 753.6 466 780.8 474.2 810.6 478.8 838 479.5 862 479.2 932 481 960 484 984 488.3 1004 496 1023 508.6 1039.8 527.4 1060.6 561 1094',
      fuss: 925,
      folgt: 925,
      kasten: '020104',
      aussen: '232630 33343d 40414b 474754 474654 3f3f4c 343741 2e333c 2f323c 33343c 37363d 36353c 2f2e39 242432 181b29 171b28',
      innen: '2e343f 313640 333842 343843 2f323e 272835 232430 252632 2b2d38 32353f 3a3b44 40404a 434652 454a57 3e4351 323845',
      bett: '323541 31343e 32363f 323840 2e383f 242e34 212c32 232e33 273035 293237 313c43 38414a 3e454f 404651 3d414e 363a47',
      lauf: '111017 1a1a22 22242e 2a2c36 35363e 40424a 44464e 43454d 3e4048 2c2e35 0b0c0f 06070a 07080a 06060a 08080f 090810/06060d 0b0b13 1b1a23 2a2a34 302f3a 2f2f3a 2e2e3b 2d2e3b 292a37 1d1f2a 090a0f 08090d 07090d 06080c 0a0a13 07070f',
      loch: '02050e 00000a',
      schub: '107 .3 2.6 110 .2 .3 114 -.3 -.6 118 -.2 -1.1 122 0 -1',
      sichel: 'd0def2 a9c6f0 88aeec 78a4e6 5f9be4 4590dc 6ab4f0',
      nah: 1,
      strebe: '414 701 419 704 414 716 407 732 402 750 397 783 388 783 392 755 397 733 401 722 407 711',
      profil: 1,
      boegen: [
        [0.735, -0.018, 78, 96, '98a4ba', 0.007, 0.8],
        [0.735, -0.018, 67, 79, '3a4c8a', 0.008, 0.6],
        [0.752, -0.01, 244, 262, '10141a', 0.02, 0.8],
      ],
      striche: `0a0e44 0:-517 235 -326 270 -276 151 -227 152 -242 56 -426 9 -406 111
080a24 0:-109 319 -3 462 179 405 264 293 -109 184
2e393f 0:-168 159 -3 214 236 276 311 205 358 52 350 -66 -51 -176 -134 -144 -197 -59 -237 47
080c2c 0:27 -152 350 -66 355 -228 266 -222
2f373d 0:-70 -175 8 -161 355 -234 304 -395 181 -329 -80 -265
2c66ea 0:-3 226 207 289 221 263 113 202 26 201
3a4147 15:-356 -258 -267 -333 -252 -415 -297 -522 -327 -611
343b41 24:-227 -360 -148 -437 -94 -533 -74 -659
4a5258 7:-197 -352 -119 -429 -65 -525 -50 -631
5f93e0 25:-193 581 -144 454 -178 319 -281 150
dcebff 10:-178 584 -119 460 -153 325 -247 159
7da6e8 7:-222 563 -183 445 -217 310 -311 143
88b4ee 20:-32 442 -95 323 -227 158
f0f6ff 10:-27 450 -80 326 -202 164
d2d6f2 13:-557 202 -471 167 -411 106
6a6f8c 8:-573 190 -482 126 -446 83
79aeee 0:231 255 -61 51 -85 38 -80 97 93 181
eef6ff 10:231 252 -75 41
dff0ff 15:297 179 132 114 -60 29
e8f2fc 8:297 169 -51 28
74b0f6 0:203 42 321 74 326 47 208 15
e4f0ff 7:203 40 326 73
e0e8f2 12:109 -194 350 -239
8ea4c4 8:-148 157 -109 117
10141a 8:-31 27 -22 -55 -51 -131
8aa0b8 8:89 -73 113 -104
3b3f46 0:-594 -35 -517 -1 -421 19 -406 -44 -477 -83 -579 -98 -614 -74
101a5c 0:-411 3 -237 52 -237 -48 -406 -97
6068b0 13:-421 2 -232 55
3a4aa8 15:-411 -100 -242 -53`,
    },
  ],
  b2c: [
    {
      lage: [-1.3986, 0.3674, 0.9297, 0.3273, -0.0356, -0.0149],
      kante:
        '365.6 1019 372 983 377.5 965 385.7 945 394.5 932.5 403 926 416.8 922.8 436 922.6 451.4 926 462 938 479 961.8 496.5 996.7 510 1037 517.2 1079.6 521 1130 522.8 1168.7 525.5 1197.4 528.8 1223.9 534 1252.6 538.5 1268 544.5 1284 554 1296.5 563 1304.5 577 1311 593 1323 620 1348 660 1385',
      fuss: 1195,
      folgt: 1245,
      kasten: '0d0f15',
      aussen: '232630 33343d 40414b 474754 474654 3f3f4c 343741 2e333c 2f323c 33343c 37363d 36353c 2f2e39 242432 181b29 171b28',
      innen: '2e343f 313640 333842 343843 2f323e 272835 232430 252632 2b2d38 32353f 3a3b44 40404a 434652 454a57 3e4351 323845',
      bett: '323541 31343e 32363f 323840 2e383f 242e34 212c32 232e33 273035 293237 313c43 38414a 3e454f 404651 3d414e 363a47',
      lauf: '111017 1a1a22 22242e 2a2c36 35363e 40424a 44464e 43454d 3e4048 2c2e35 0b0c0f 06070a 07080a 06060a 08080f 090810/06060d 0b0b13 1b1a23 2a2a34 302f3a 2f2f3a 2e2e3b 2d2e3b 292a37 1d1f2a 090a0f 08090d 07090d 06080c 0a0a13 07070f',
      loch: '02050e 00000a',
      schub: '119 -1.4 1 124 -.8 1.1 128 -.4 1.3 130 -.5 .4 133 -1 -1.5',
      sichel: 'd0def2 a9c6f0 88aeec 78a4e6 5f9be4 4590dc 6ab4f0',
      nah: 1,
      strebe: '437 925 442 929 437 943 431 955 427 967 422 975 407 975 413 955 419 943 429 930',
      profil: 1,
      boegen: [
        [0.735, -0.018, 78, 96, '98a4ba', 0.007, 0.8],
        [0.735, -0.018, 67, 79, '3a4c8a', 0.008, 0.6],
        [0.752, -0.01, 244, 262, '10141a', 0.02, 0.8],
      ],
      striche: `0a0e44 0:-517 235 -326 270 -276 151 -227 152 -242 56 -426 9 -406 111
080a24 0:-109 319 -3 462 179 405 264 293 -109 184
2e393f 0:-168 159 -3 214 236 276 311 205 358 52 350 -66 -51 -176 -134 -144 -197 -59 -237 47
080c2c 0:27 -152 350 -66 355 -228 266 -222
2f373d 0:-70 -175 8 -161 355 -234 304 -395 181 -329 -80 -265
2c66ea 0:-3 226 207 289 221 263 113 202 26 201
3a4147 15:-356 -258 -267 -333 -252 -415 -297 -522 -327 -611
343b41 24:-227 -360 -148 -437 -94 -533 -74 -659
4a5258 7:-197 -352 -119 -429 -65 -525 -50 -631
5f93e0 25:-193 581 -144 454 -178 319 -281 150
dcebff 10:-178 584 -119 460 -153 325 -247 159
7da6e8 7:-222 563 -183 445 -217 310 -311 143
88b4ee 20:-32 442 -95 323 -227 158
f0f6ff 10:-27 450 -80 326 -202 164
d2d6f2 13:-557 202 -471 167 -411 106
6a6f8c 8:-573 190 -482 126 -446 83
79aeee 0:231 255 -61 51 -85 38 -80 97 93 181
eef6ff 10:231 252 -75 41
dff0ff 15:297 179 132 114 -60 29
e8f2fc 8:297 169 -51 28
74b0f6 0:203 42 321 74 326 47 208 15
e4f0ff 7:203 40 326 73
e0e8f2 12:109 -194 350 -239
8ea4c4 8:-148 157 -109 117
10141a 8:-31 27 -22 -55 -51 -131
8aa0b8 8:89 -73 113 -104
3b3f46 0:-594 -35 -517 -1 -421 19 -406 -44 -477 -83 -579 -98 -614 -74
101a5c 0:-411 3 -237 52 -237 -48 -406 -97
6068b0 13:-421 2 -232 55
3a4aa8 15:-411 -100 -242 -53`,
    },
  ],
  b2d: [
    {
      lage: [-1.3921, 0.3524, 0.9308, 0.3365, -0.0566, -0.0033],
      kante:
        '384.8 1193.6 387 1175.5 396 1148 405.2 1121 416.6 1086.8 423.4 1059.5 432.5 1040 442 1033.5 453 1031.6 468.9 1033 484.8 1043.2 503 1061.6 518.9 1088.6 534.8 1120.6 548.4 1156.6 562 1197.6 569 1230 571.3 1257 574 1300 580 1360 592 1420 630 1480',
      fuss: 1330,
      folgt: 1330,
      kasten: '050408',
      aussen: '232630 33343d 40414b 474754 474654 3f3f4c 343741 2e333c 2f323c 33343c 37363d 36353c 2f2e39 242432 181b29 171b28',
      innen: '2e343f 313640 333842 343843 2f323e 272835 232430 252632 2b2d38 32353f 3a3b44 40404a 434652 454a57 3e4351 323845',
      bett: '323541 31343e 32363f 323840 2e383f 242e34 212c32 232e33 273035 293237 313c43 38414a 3e454f 404651 3d414e 363a47',
      lauf: '111017 1a1a22 22242e 2a2c36 35363e 40424a 44464e 43454d 3e4048 2c2e35 0b0c0f 06070a 07080a 06060a 08080f 090810/06060d 0b0b13 1b1a23 2a2a34 302f3a 2f2f3a 2e2e3b 2d2e3b 292a37 1d1f2a 090a0f 08090d 07090d 06080c 0a0a13 07070f',
      loch: '02050e 00000a',
      schub: '130 -.9 -.4 134 -.9 -.2 136 -.6 1.3 138 -.4 2.3 146 -.4 2.3 148 0 1.2',
      sichel: 'd0def2 a9c6f0 88aeec 78a4e6 5f9be4 4590dc 6ab4f0',
      nah: 1,
      strebe: '470 1035 475 1038 470 1052 464 1064 460 1076 455 1084 440 1084 446 1064 452 1052 462 1040',
      profil: 1,
      boegen: [
        [0.735, -0.018, 78, 96, '98a4ba', 0.007, 0.8],
        [0.735, -0.018, 67, 79, '3a4c8a', 0.008, 0.6],
        [0.752, -0.01, 244, 262, '10141a', 0.02, 0.8],
      ],
      striche: `0a0e44 0:-517 235 -326 270 -276 151 -227 152 -242 56 -426 9 -406 111
080a24 0:-109 319 -3 462 179 405 264 293 -109 184
2e393f 0:-168 159 -3 214 236 276 311 205 358 52 350 -66 -51 -176 -134 -144 -197 -59 -237 47
080c2c 0:27 -152 350 -66 355 -228 266 -222
2f373d 0:-70 -175 8 -161 355 -234 304 -395 181 -329 -80 -265
2c66ea 0:-3 226 207 289 221 263 113 202 26 201
3a4147 15:-356 -258 -267 -333 -252 -415 -297 -522 -327 -611
343b41 24:-227 -360 -148 -437 -94 -533 -74 -659
4a5258 7:-197 -352 -119 -429 -65 -525 -50 -631
5f93e0 25:-193 581 -144 454 -178 319 -281 150
dcebff 10:-178 584 -119 460 -153 325 -247 159
7da6e8 7:-222 563 -183 445 -217 310 -311 143
88b4ee 20:-32 442 -95 323 -227 158
f0f6ff 10:-27 450 -80 326 -202 164
d2d6f2 13:-557 202 -471 167 -411 106
6a6f8c 8:-573 190 -482 126 -446 83
79aeee 0:231 255 -61 51 -85 38 -80 97 93 181
eef6ff 10:231 252 -75 41
dff0ff 15:297 179 132 114 -60 29
e8f2fc 8:297 169 -51 28
74b0f6 0:203 42 321 74 326 47 208 15
e4f0ff 7:203 40 326 73
e0e8f2 12:109 -194 350 -239
8ea4c4 8:-148 157 -109 117
10141a 8:-31 27 -22 -55 -51 -131
8aa0b8 8:89 -73 113 -104
3b3f46 0:-594 -35 -517 -1 -421 19 -406 -44 -477 -83 -579 -98 -614 -74
101a5c 0:-411 3 -237 52 -237 -48 -406 -97
6068b0 13:-421 2 -232 55
3a4aa8 15:-411 -100 -242 -53`,
    },
  ],
};
