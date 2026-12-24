// Gemalte Ansichten des roten Autos auf einem Relief.
// Jede Ansicht besteht aus abgemessenen Umrissen mit Farbverlaeufen (rot_spuren.js) und liegt auf einem Tiefengitter in
// Autokoordinaten. Sie dreht und verschiebt sich damit wie das Modell darunter; das Modell selbst bleibt fuer andere Blickwinkel erhalten.
import * as THREE from 'three';
import { mesh, canvasTex, clamp } from './engine.js';
import { SPUREN } from './rot_spuren.js';
import { RAEDER, radpunkt, oeffnung, radkasten, maleKasten, maleRad } from './rot_raeder.js';
const V3 = THREE.Vector3;
const zahlen = (s) => (s.match(/-?\d+/g) || []).map(Number);

// Kamera eines Zeitpunkts in Autokoordinaten: Ort und drei Achsen. lage = [x, y, z, Gier, Bildwinkel, Nicken], bezug = [Neigung, Rollen, Bildwinkel] der Szenenkamera.
export function augen([x, y, z, gier, fov], [pO, roll, fovO]) {
  const rad = Math.PI / 180,
    fO = 1 / Math.tan((fovO * rad) / 2),
    fN = 1 / Math.tan((fov * rad) / 2),
    q = fN / fO,
    pN = Math.atan(Math.tan(pO) / q);
  const f = new V3(Math.cos(pN) * Math.cos(gier), Math.sin(pN), Math.cos(pN) * Math.sin(gier)),
    r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(),
    o = new V3().crossVectors(r, f),
    c = Math.cos(-roll),
    n = Math.sin(-roll);
  return {
    ort: new V3(x, y, z),
    f,
    r: r.clone().multiplyScalar(c).addScaledVector(o, n),
    o: o.clone().multiplyScalar(c).addScaledVector(r, -n),
    fN,
    q,
    tiefe: Math.cos(pN) / (Math.cos(pO) * q),
  };
}

// Abgetastete Linie glaetten: gleichmaessig neu teilen und mitteln, echte Ecken (Knick ueber eine laengere Strecke) bleiben stehen
function glaette(P, zu, sigma) {
  const Q = [],
    n = P.length,
    schritt = 2;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.max(1, Math.round(l / schritt));
    for (let j = 0; j < k; j++) Q.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!zu) Q.push(P[n - 1]);
  const N = Q.length;
  if (N < (zu ? 24 : 8)) return P;
  const h = (i) => Q[zu ? ((i % N) + N) % N : clamp(i, 0, N - 1)],
    w = Math.ceil((sigma * 2.2) / schritt),
    G = Array.from({ length: w + 1 }, (_, i) => Math.exp(-((i * schritt) ** 2) / (2 * sigma * sigma)));
  // Eckigkeit: Winkel zwischen den Sehnen ueber je 9 Schritte
  const weit = 9,
    ecke = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const [x, y] = h(i),
      [ax, ay] = h(i - weit),
      [bx, by] = h(i + weit),
      la = Math.hypot(x - ax, y - ay),
      lb = Math.hypot(bx - x, by - y);
    ecke[i] = la && lb ? clamp((0.86 - ((x - ax) * (bx - x) + (y - ay) * (by - y)) / (la * lb)) / 0.36, 0, 1) : zu ? 0 : 1;
  }
  return Q.map(([x, y], i) => {
    // nur die schaerfste Stelle einer Ecke festhalten, nicht ihre ganze Umgebung
    const e = ecke[i];
    let fest = 0;
    if (e > 0) {
      fest = e;
      for (let j = 1; j <= 5; j++) {
        const m = Math.max(ecke[zu ? (i + j) % N : Math.min(i + j, N - 1)], ecke[zu ? (i - j + N) % N : Math.max(i - j, 0)]);
        if (m > e + 0.02) fest = Math.min(fest, e * 0.35);
      }
    }
    if (!zu && (i === 0 || i === N - 1)) fest = 1;
    if (fest > 0.99) return [x, y];
    let sx = x * G[0],
      sy = y * G[0],
      s = G[0];
    for (let j = 1; j <= w; j++) {
      const a = h(i - j),
        b = h(i + j);
      sx += (a[0] + b[0]) * G[j];
      sy += (a[1] + b[1]) * G[j];
      s += 2 * G[j];
    }
    return [x * fest + (sx / s) * (1 - fest), y * fest + (sy / s) * (1 - fest)];
  });
}

// Ein Weg: Startpunkt, dann Schritte
function zug(c, text, zu, sigma = 0) {
  const p = zahlen(text);
  let x = p[0],
    y = p[1],
    P = [[x, y]];
  for (let i = 2; i < p.length; i += 2) P.push([(x += p[i]), (y += p[i + 1])]);
  if (sigma) P = glaette(P, zu, sigma);
  P.forEach(([u, v], i) => (i ? c.lineTo(u + 0.5, v + 0.5) : c.moveTo(u + 0.5, v + 0.5)));
}

// Umrisse als Pfad; mehrere Teile durch / getrennt
function umriss(c, text, sigma) {
  c.beginPath();
  for (const s of text.split('/')) {
    zug(c, s, true, sigma);
    c.closePath();
  }
}

// Ansicht deckend auf die Leinwand malen: Grund, dann Felder (grosse zuerst)
function male(c, w, h, A) {
  c.lineJoin = 'round';
  c.fillStyle = '#c80c24';
  c.fillRect(0, 0, w, h);
  const felder = A.felder.split('\n').map((z) => {
    const [kopf, weg] = z.split(':'),
      [farben, lage] = kopf.split(' ', 1).concat(kopf.slice(kopf.indexOf(' ') + 1)),
      f = farben.split('-').map((v) => '#' + v);
    let stil = f[0];
    if (f.length > 1) {
      const l = zahlen(lage);
      stil = c.createLinearGradient(...l);
      f.forEach((v, i) => stil.addColorStop(i / (f.length - 1), v));
    }
    return [stil, weg];
  });
  // erst breit unterlegen, damit zwischen den Feldern keine Fugen bleiben
  for (const breit of [6, 0])
    for (const [stil, weg] of felder) {
      umriss(c, weg, A.glatt?.[1] ?? 3);
      c.fillStyle = c.strokeStyle = stil;
      c.fill('evenodd');
      if (breit) {
        c.lineWidth = breit;
        c.stroke();
      }
    }
}

// Von Hand gezeichnete Beschriftung im 720er Raster der Messung
const ZUSATZ = {
  heck(c) {
    // Schriftzug unter der Leuchtleiste
    c.fillStyle = 'rgba(38,2,8,0.85)';
    c.fillRect(433, 441.6, 43, 6.6);
    c.fillStyle = 'rgba(150,58,76,0.5)';
    c.font = '700 5.4px Arial, sans-serif';
    [...'LAUREN'].forEach((b, i) => c.fillText(b, 437 + i * 7, 447.6 - i * 0.12));
    // Kennzeichen
    const schild = () => {
      c.beginPath();
      c.moveTo(440.8, 468);
      c.lineTo(484, 468);
      c.lineTo(482.2, 485.6);
      c.lineTo(439.8, 487);
      c.closePath();
    };
    let g = c.createLinearGradient(440, 0, 484, 0);
    [0, '#b3a9d8', 0.06, '#8fa9de', 0.45, '#9cc0de', 0.8, '#9bb9e2', 0.94, '#dfe2f6', 1, '#cfc6e4'].forEach(
      (v, i, L) => i % 2 || g.addColorStop(v, L[i + 1]),
    );
    c.fillStyle = g;
    schild();
    c.fill();
    c.save();
    c.clip();
    g = c.createLinearGradient(440, 0, 484, 0);
    [0, '#dd9c6c', 0.16, '#b98f5c', 0.35, '#77786c', 0.62, '#7c7a6a', 0.85, '#b98c5a', 1, '#e2a8a0'].forEach(
      (v, i, L) => i % 2 || g.addColorStop(v, L[i + 1]),
    );
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(439, 467);
    c.lineTo(485, 467);
    c.lineTo(485, 471.6);
    c.quadraticCurveTo(462, 468, 439, 472.4);
    c.fill();
    c.restore();
    c.save();
    c.translate(443.6, 483.8);
    c.transform(1, -0.022, -0.16, 1, 0, 0);
    c.fillStyle = '#07133a';
    c.font = '700 11.6px "Arial Narrow", Arial, sans-serif';
    c.scale(36.6 / c.measureText('WHPLSH').width, 1);
    c.strokeStyle = '#07133a';
    c.lineWidth = 0.75;
    c.strokeText('WHPLSH', 0, 0);
    c.fillText('WHPLSH', 0, 0);
    c.restore();
    c.beginPath();
    c.arc(477.6, 473.4, 0.9, 0, 7);
    c.arc(481, 473.2, 0.9, 0, 7);
    c.fillStyle = '#1a1e3a';
    c.fill();
  },
};

// Zerbrochenes Ruecklicht, sobald es brennt (720er Raster der Ansicht b2b); deckt die dunkle Leuchte darunter ab
ZUSATZ.leuchte = (c) => {
  const flaeche = (farbe, ...p) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1] + 2) : c.moveTo(p[i], p[i + 1] + 2);
      c.closePath();
      c.fillStyle = farbe;
      c.fill();
    },
    strich = (farbe, breite, ...p) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1] + 2) : c.moveTo(p[i], p[i + 1] + 2);
      c.strokeStyle = farbe;
      c.lineWidth = breite;
      c.stroke();
    };
  c.lineJoin = c.lineCap = 'round';
  c.filter = 'blur(0.8px)';
  // prettier-ignore
  {
    flaeche('#c4283e', 331, 484, 345, 494, 350, 503, 352, 504, 358, 512, 364, 526, 366, 535, 366, 545, 363, 566, 357, 582, 350, 592, 347, 596, 340, 586, 333, 576, 327, 572, 324.5, 566, 326, 560, 327.5, 555, 328, 540, 329, 520, 330, 500);
    flaeche('#8a2434', 331, 484, 341, 491, 347, 499, 349, 507, 346, 511, 338, 505, 333, 497, 331, 494);
    flaeche('#5e3230', 341, 493, 346, 499, 345, 503, 341, 499);
    flaeche('#ffe6d0', 330.5, 496, 334, 500, 338.5, 507, 337.5, 513, 334, 511, 331, 507);
    flaeche('#e2646c', 338.5, 507, 345, 511, 344, 520, 337.5, 513);
    flaeche('#c2263a', 331, 508, 338, 514, 343, 521, 342, 527, 338, 523, 333, 517, 330.5, 512);
    flaeche('#fbd0b0', 330.5, 512, 333, 517, 338, 522.5, 343, 528, 343.5, 540, 341, 548, 340, 554, 335, 548, 329, 541, 328.5, 535, 330, 520);
    flaeche('#ffd8c8', 345.5, 511, 347.2, 516, 346.7, 524, 344.5, 524, 344.5, 515);
    flaeche('#8c2440', 351, 504, 364, 524, 365, 534, 358, 529, 350.5, 519);
    flaeche('#fff0e0', 348.5, 521, 353, 526, 360, 534, 366, 538, 366, 544, 361, 543, 352, 537, 347.5, 531);
    flaeche('#f8dcd8', 343.5, 542, 348, 537, 352, 545, 357, 550, 361.5, 550, 359, 562, 355, 574, 350, 582, 346, 581, 341, 572, 339.5, 562, 341.5, 551);
    flaeche('#e8c0cc', 344, 530, 347.5, 532, 352, 538, 351, 543, 346, 537);
    flaeche('#f2dfca', 341, 567, 357, 567, 354, 575, 350, 582, 346, 581);
    flaeche('#d2508a', 351, 539, 355, 541, 360, 545, 358, 552, 352.5, 547);
    flaeche('#b42e38', 328.5, 542, 334, 549, 339, 553, 338.5, 558, 333, 553, 328, 546);
    flaeche('#ffe8cc', 327.5, 548, 331, 551.5, 331, 558, 327.5, 557);
    flaeche('#ffd0b0', 333, 551.5, 336.5, 557, 333.5, 557);
    flaeche('#ee6058', 331, 557.5, 338, 560, 340, 570, 334, 563);
    flaeche('#a81e34', 325.5, 561, 331, 562, 339, 571, 343, 580, 346.5, 592, 340, 586, 330, 574, 326, 568);
    strich('#ff8478', 1.1, 330.2, 516, 329, 538);
    strich('#b88c7c', 1.1, 332.6, 519, 332.4, 536);
    strich('#b88c7c', 1.0, 343.6, 536, 342.6, 542);
    strich('#c88c84', 0.9, 342.4, 548, 340.6, 556);
    strich('#d4686a', 2.6, 364, 543, 358.5, 562, 352, 578);
    strich('#ffe2da', 1.7, 364, 565, 358.5, 577, 350, 591);
    strich('#5a1224', 1.3, 361, 571, 353.5, 582, 347, 584);
    strich('#7a1a34', 1.2, 341, 586, 347, 597);
    strich('#ffdce4', 0.9, 352.5, 518, 357.5, 516.5);
    strich('#d8a0b8', 0.8, 353, 505, 357, 515);
    strich('#f6c0cc', 0.8, 353, 523, 356, 520, 359, 524, 363, 530);
    strich('#401020', 1.0, 331.5, 486, 333, 492, 336, 490, 338, 495, 335, 497);
    strich('#c8a8a8', 0.7, 331, 490, 333.5, 495, 336.5, 498);
  }
  c.filter = 'none';
};
// Ansichten mit brennendem Ruecklicht: ab [Bild], umriss der Kante, um die der rote Schein liegt, dazu die Zeichnung der Leuchte
const LEUCHTEN = {
  b2b: { ab: 117.5, umriss: [331, 493, 329.5, 520, 328, 545, 326.5, 562, 334, 575, 345, 588, 350, 530], bild: 'leuchte' },
  b2c: { ab: 0, umriss: [326, 703, 325, 740, 324.5, 790, 325, 806, 338, 818, 350, 760] },
  b2d: { ab: 0, umriss: [332, 748, 331, 790, 329.5, 825, 330, 842, 345, 856, 352, 790] },
};
// Roter Schein: schmaler kraeftiger Saum und ein weiter, schwacher Hof; liegt unter der Karosserie
function schein([x, y, w, h], { umriss: U }) {
  return canvasTex(w, h, (c) => {
    for (const [breit, unscharf, deck] of [
      [9, 9, 0.25],
      [2.5, 2.2, 0.62],
    ]) {
      c.filter = `blur(${unscharf}px)`;
      c.globalAlpha = deck;
      c.beginPath();
      for (let i = 0; i < U.length; i += 2) i ? c.lineTo(U[i] - x, U[i + 1] - y) : c.moveTo(U[i] - x, U[i + 1] - y);
      c.closePath();
      c.fillStyle = c.strokeStyle = '#dc1c48';
      c.lineWidth = breit;
      c.lineJoin = 'round';
      c.fill();
      c.stroke();
    }
  });
}

// Glaetten: schwache Stufen zwischen benachbarten Feldern verlaufen lassen, deutliche Kanten scharf halten; zuletzt die Aussenkante ausschneiden
export function weich(w, h, A, raeder) {
  return canvasTex(w, h, (c) => {
    const blatt = () => {
        const k = document.createElement('canvas');
        k.width = w;
        k.height = h;
        return k.getContext('2d', { willReadFrequently: true });
      },
      roh = blatt(),
      breit = blatt(),
      fein = blatt();
    male(roh, w, h, A);
    fein.filter = `blur(${A.weich ?? 0.7}px)`;
    fein.drawImage(roh.canvas, 0, 0);
    const S = fein.getImageData(0, 0, w, h);
    for (const [r, a, b] of [
      [9, 5, 13],
      [4, 7, 18],
    ]) {
      breit.filter = `blur(${r}px)`;
      breit.drawImage(r === 9 ? fein.canvas : roh.canvas, 0, 0);
      const W = breit.getImageData(0, 0, w, h).data,
        D = S.data;
      for (let i = 0; i < D.length; i += 4) {
        const d = Math.max(Math.abs(D[i] - W[i]), Math.abs(D[i + 1] - W[i + 1]), Math.abs(D[i + 2] - W[i + 2])),
          k = d <= a ? 1 : d >= b ? 0 : 1 - (d - a) / (b - a);
        if (k) for (let q = 0; q < 3; q++) D[i + q] += (W[i + q] - D[i + q]) * k;
      }
      roh.putImageData(S, 0, 0);
    }
    const maske = blatt();
    maske.filter = `blur(${A.weich ?? 0.7}px)`;
    maske.fillStyle = '#fff';
    c.putImageData(S, 0, 0);
    // feine Linien: Fugen, Risse, Profil, Glanzkanten
    c.lineJoin = c.lineCap = 'round';
    c.filter = 'blur(0.4px)';
    for (const z of (A.linien || '').split('\n')) {
      if (!z) continue;
      const [kopf, wege] = z.split(':'),
        [farbe, breite] = kopf.split(' ');
      c.beginPath();
      for (const w of wege.split('/')) zug(c, w, false, A.glatt?.[2] ?? 4);
      c.strokeStyle = '#' + farbe;
      c.lineWidth = +breite;
      c.stroke();
    }
    c.filter = 'none';
    if (A.zusatz) {
      c.save();
      c.scale(2, 2);
      c.translate(-A.box[0], -A.box[1]);
      ZUSATZ[A.zusatz](c);
      c.restore();
    }
    const m2 = blatt();
    m2.fillStyle = '#fff';
    umriss(m2, A.rand, A.glatt?.[0] ?? 6);
    m2.fill('evenodd');
    // die Raeder sind eigene Zeichnungen: ihre Oeffnungen freilassen
    if (raeder.length) {
      m2.globalCompositeOperation = 'destination-out';
      m2.setTransform(2, 0, 0, 2, -2 * A.box[0], -2 * A.box[1]);
      for (const D of raeder) {
        oeffnung(m2, D, radbild(A, D), A.box[1] + A.box[3] + 20);
        m2.fill();
      }
    }
    maske.drawImage(m2.canvas, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(maske.canvas, 0, 0);
    c.globalCompositeOperation = 'source-over';
  });
}

// Punkt des Rads im 720er Bild der Ansicht
function radbild(A, D) {
  const a = augen(A.lage, A.bezug),
    m = 640 * a.fN,
    q = new V3();
  return (u, v, w) => {
    q.fromArray(radpunkt(D.lage, u, v, w)).sub(a.ort);
    const t = m / q.dot(a.f);
    return [360 + q.dot(a.r) * t, 640 - q.dot(a.o) * t];
  };
}

// Rad als Bild auf einem Gitter in der Radebene (fein genug, dass die Perspektive stimmt): liefert Punkte in Autokoordinaten und die Zeichnung
export function radtafel(A, D) {
  const p = radbild(A, D),
    // so weit reicht der Radkasten unter die Karosserie
    rand = Math.max(9, 0.09 * (p(0, -1, 0)[1] - p(0, 0, 0)[1])),
    [x0, y0, x1, y1] = radkasten(D, p, rand),
    s = 3,
    w = Math.ceil((x1 - x0) * s),
    h = Math.ceil((y1 - y0) * s),
    a = augen(A.lage, A.bezug),
    m = 1 / (640 * a.fN),
    [O, X, Y] = [
      [0, 0],
      [1, 0],
      [0, 1],
    ].map(([u, v]) => new V3().fromArray(radpunkt(D.lage, u, v, 0))),
    n = new V3().crossVectors(X.sub(O), Y.sub(O)),
    weg = O.clone().sub(a.ort).dot(n),
    n1 = 14,
    punkte = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= n1; j++)
    for (let i = 0; i <= n1; i++) {
      const d = a.f
        .clone()
        .addScaledVector(a.r, (x0 + ((i / n1) * w) / s - 360) * m)
        .addScaledVector(a.o, -(y0 + ((j / n1) * h) / s - 640) * m);
      d.multiplyScalar(weg / d.dot(n))
        .add(a.ort)
        .toArray(punkte, punkte.length);
      uv.push(i / n1, 1 - j / n1);
      const k = j * (n1 + 1) + i;
      if (i < n1 && j < n1) ix.push(k, k + n1 + 1, k + 1, k + 1, k + n1 + 1, k + n1 + 2);
    }
  const bild = canvasTex(w, h, (c) => {
    c.setTransform(s, 0, 0, s, -s * x0, -s * y0);
    maleRad(c, D, p, rand, (k) => {
      k.setTransform(s / 2, 0, 0, s / 2, s * (A.box[0] - x0), s * (A.box[1] - y0));
      umriss(k, A.rand, A.glatt?.[0] ?? 6);
    });
    // Strich so weich wie der Rest der Ansicht
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    k.getContext('2d').drawImage(c.canvas, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.filter = `blur(${((A.weich ?? 0.7) * s) / 2}px)`;
    c.drawImage(k, 0, 0);
    c.filter = 'none';
  });
  return { bild, punkte: new Float32Array(punkte), uv: new Float32Array(uv), ix, kasten: [x0, y0, w / s, h / s] };
}

// Leinwandfarbe = Bildfarbe: Stufung und Randabdunklung der Ausgabe werden vorab herausgerechnet
function material(map, farbe, o) {
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, deck: { value: 1 }, bild: { value: new THREE.Vector2(1080, 1920) } },
    vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float deck; uniform vec2 bild; ${farbe.glsl}
      void main(){ vec4 c=texture2D(map,u); if(c.a<.03) discard; vec3 d=mix(12.92*c.rgb,1.055*pow(max(c.rgb,0.),vec3(1./2.4))-.055,step(.0031308,c.rgb));
        vec2 q=gl_FragCoord.xy/bild-.5; d/=1.-${farbe.vig.toFixed(3)}*smoothstep(.35,.85,length(q*vec2(.9,1.))); gl_FragColor=vec4(ton(d),c.a*deck); }`,
    transparent: true,
    ...o,
  });
  m.map = map; // Kennungsdurchgang der Ausgabe liest die Deckung aus map
  return m;
}

export function ansichten(G, farbe) {
  const L = {};
  const baue = (name) => {
    const A = SPUREN[name],
      [x0, y0, w, h] = A.box,
      st = A.st,
      nx = w / st + 1,
      ny = h / st + 1,
      n = nx * ny,
      d = zahlen(A.tiefe),
      K = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      ix = [];
    const a = augen(A.lage, A.bezug),
      m = 1 / (640 * a.fN);
    // Karosserie nickt (1), Raeder nicht (0). Sind die Raeder nicht eigens gezeichnet, geht die Bewegung rund um den Radumriss weich ineinander ueber.
    const eigene = RAEDER[name] || [],
      naben = eigene.map((D) => radbild(A, D)(0, 0, 0)),
      rad = (A.raeder || [])
        .map((r) => r.map(([x, y]) => new THREE.Vector2(x, y)))
        .filter((r) => {
          // eigene Raeder liegen nicht mehr in der Karosserie
          const m = r.reduce((s, q) => s.add(q), new THREE.Vector2()).divideScalar(r.length);
          return naben.every(([x, y]) => Math.hypot(m.x - x, m.y - y) > 120);
        }),
      abstand = (x, y) => {
        let k = 1e9;
        for (const r of rad) {
          let innen = false;
          for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
            const a = r[i],
              b = r[j];
            if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) innen = !innen;
            const e = clamp(((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / a.distanceToSquared(b), 0, 1);
            k = Math.min(k, Math.hypot(a.x + (b.x - a.x) * e - x, a.y + (b.y - a.y) * e - y));
          }
          if (innen) return 0;
        }
        return k;
      };
    const art = Float32Array.from(d, (_, i) => Math.min(1, abstand(x0 + (i % nx) * st, y0 + Math.floor(i / nx) * st) / 45));
    for (let i = 0; i < n; i++) {
      const u = i % nx,
        v = (i - u) / nx,
        z = d[i] / 1000,
        p = a.f
          .clone()
          .addScaledVector(a.r, (x0 + u * st - 360) * m)
          .addScaledVector(a.o, -(y0 + v * st - 640) * m)
          .multiplyScalar(z)
          .add(a.ort);
      p.toArray(K, i * 3);
      uv[i * 2] = u / (nx - 1);
      uv[i * 2 + 1] = 1 - v / (ny - 1);
      if (u < nx - 1 && v < ny - 1) ix.push(i, i + nx, i + 1, i + 1, i + nx, i + nx + 1);
    }
    // ab Bild 70 steht der SUV hinter dem Wagen: seine Scheiben duerfen nicht darueber liegen
    const verdeckt = A.szene !== 'B' ? !A.blatt : A.auf[0] > 70;
    // B und B2: nichts steht vor dem Wagen; die Ansichten decken einander allein nach der Reihenfolge
    const vorn = A.szene === 'B' || A.szene === 'B2',
      stueck = (bild, K, uv, ix, art) => {
        const g = new THREE.BufferGeometry(),
          mat = material(bild, farbe, {
            transparent: true,
            depthWrite: verdeckt,
            depthTest: verdeckt || A.szene !== 'B',
            depthFunc: vorn ? THREE.AlwaysDepth : THREE.LessEqualDepth,
            side: THREE.DoubleSide,
          });
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K.length), 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setIndex(ix);
        const M = mesh(g, mat, { kind: 'figure', cast: false, recv: false });
        M.frustumCulled = false;
        M.onBeforeRender = (r) => r.getDrawingBufferSize(mat.uniforms.bild.value);
        M.matrixAutoUpdate = false;
        G.add(M);
        return { M, K, art };
      };
    // erst die Raeder, darueber die Karosserie mit ihren Radlaeufen
    const teile = eigene.map((D) => {
      const { bild, punkte, uv, ix } = radtafel(A, D);
      const s = stueck(bild, punkte, uv, ix, new Float32Array(punkte.length / 3));
      s.schub = tafelwerte(D.schub);
      s.achse = D.lage[0] > 0;
      return s;
    });
    if (eigene.length) {
      const kasten = canvasTex(w * 2, h * 2, (c) => {
        c.setTransform(2, 0, 0, 2, -2 * x0, -2 * y0);
        for (const D of eigene) {
          c.lineJoin = 'round';
          maleKasten(c, D, radbild(A, D), 40, (k) => umriss(k, A.rand, A.glatt?.[0] ?? 6));
        }
      });
      const s = stueck(kasten, K, uv, ix, art);
      s.unten = 1;
      teile.unshift(s);
    }
    const L = LEUCHTEN[name],
      koerper = stueck(weich(w * 2, h * 2, A, eigene), K, uv, ix, art);
    if (L) {
      const s = stueck(schein(A.box, L), K, uv, ix, art);
      s.M.userData.kind = 'noink';
      s.M.material.depthWrite = false;
      s.ab = L.ab;
      teile.unshift(s);
      // dieselbe Zeichnung mit brennender Leuchte
      if (L.bild)
        koerper.wechsel = {
          ab: L.ab,
          aus: koerper.M.material.map,
          an: canvasTex(w * 2, h * 2, (c) => {
            c.drawImage(koerper.M.material.map.image, 0, 0);
            c.scale(2, 2);
            c.translate(-A.box[0], -A.box[1]);
            ZUSATZ[L.bild](c);
          }),
        };
    }
    teile.push(koerper);
    return { A, teile };
  };
  // Tabelle 'Bild dx dy Bild dx dy ...' lesen und dazwischen linear nehmen
  const tafelwerte = (s) => {
      const z = s.split(' ').map(Number);
      return Array.from({ length: z.length / 3 }, (_, i) => z.slice(i * 3, i * 3 + 3));
    },
    beiBild = (T, i) => {
      let j = 0;
      while (j < T.length - 2 && T[j + 1][0] <= i) j++;
      const a = T[j],
        b = T[Math.min(j + 1, T.length - 1)],
        k = b[0] > a[0] ? clamp((i - a[0]) / (b[0] - a[0]), 0, 1) : 0;
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    };
  // Wert je Bild, dazwischen linear
  const zwischen = (L, i) => {
    const k = clamp(i, 0, L.length - 1),
      j = Math.floor(k),
      a = L[j],
      b = L[Math.min(j + 1, L.length - 1)];
    return a.map((v, q) => v + (b[q] - v) * (k - j));
  };
  const mA = new THREE.Matrix4(),
    mB = new THREE.Matrix4(),
    mC = new THREE.Matrix4(),
    mI = new THREE.Matrix4(),
    mS = new THREE.Matrix4();
  // Ansichten der Szene zum Zeitpunkt t zeigen; liefert Deckung (0..1), Name und Lage der obersten Ansicht
  return (szene, t, cam, bezug, G_) => {
    const bild = t * 30;
    const aus = { voll: 0, name: '', lage: null };
    const deckung = (A) => {
      if (A.szene !== szene || bild < A.auf[0] || bild > A.zu) return 0;
      const k = A.auf[1] > A.auf[0] ? clamp((bild - A.auf[0]) / (A.auf[1] - A.auf[0]), 0, 1) : 1;
      return k * k * (3 - 2 * k);
    };
    // Raeder werden nicht ueberblendet: je Achse gelten die der juengsten Ansicht, die mindestens halb da ist
    const radansicht = {};
    for (const name in RAEDER)
      if (deckung(SPUREN[name]) >= 0.5)
        for (const D of RAEDER[name]) {
          const achse = D.lage[0] > 0;
          if (!(SPUREN[radansicht[achse]]?.auf[0] > SPUREN[name].auf[0])) radansicht[achse] = name;
        }
    for (const name in SPUREN) {
      const A = SPUREN[name],
        k = deckung(A);
      if (k > 0 && !L[name]) L[name] = baue(name);
      const R = L[name];
      if (!R) continue;
      for (const { M } of R.teile) M.visible = k > 0;
      if (!k) continue;
      if (!A.beiwerk) aus.voll = Math.max(aus.voll, k);
      const q = zwischen(A.lagen, bild - A.von),
        a = augen(q, bezug),
        s = (cam.position.y / q[1]) * a.tiefe;
      mA.makeBasis(a.r, a.o, a.f.clone().negate()).setPosition(a.ort).invert();
      mB.makeScale(s * a.q, s * a.q, s);
      mC.copy(cam.matrixWorld).multiply(mB).multiply(mA);
      const lage = mI.copy(G_.matrix).invert().multiply(mC),
        px = 1 / (640 * a.fN);
      if (k > 0.5 && !A.beiwerk) {
        aus.name = name;
        aus.blatt = A.blatt;
        aus.lage = R.teile.at(-1).M.matrix;
      }
      const cn = Math.cos(q[5] - A.lage[5]) - 1,
        sn = Math.sin(q[5] - A.lage[5]),
        [rx, ry] = A.rad ? zwischen(A.rad, bild - A.von) : [0, 0];
      R.teile.forEach(({ M, K, art, ab, wechsel, schub, unten, achse }, nr) => {
        if (ab > bild || (schub && name !== radansicht[achse])) M.visible = false;
        // Radkaesten: auch der der alten Ansicht bleibt, solange ihre Karosserie noch deckt
        if (unten && k < 0.5) M.visible = false;
        if (wechsel) M.material.uniforms.map.value = bild < wechsel.ab ? wechsel.aus : wechsel.an;
        const P = M.geometry.attributes.position;
        for (let i = 0; i < art.length; i++) {
          const x = K[i * 3],
            y = K[i * 3 + 1],
            g = art[i];
          P.setXYZ(i, x + (x * cn - y * sn) * g + rx * (1 - g), y + (x * sn + y * cn) * g + ry * (1 - g), K[i * 3 + 2]);
        }
        P.needsUpdate = true;
        M.matrix.copy(lage);
        // kleine Verschiebung in der Bildebene
        if (schub) {
          const [dx, dy] = beiBild(schub, bild);
          mS.set(1, 0, -dx * px, 0, 0, 1, dy * px, 0, 0, 0, 1, 0, 0, 0, 0, 1);
          M.matrix.copy(G_.matrix).invert().multiply(cam.matrixWorld).multiply(mB).multiply(mS).multiply(mA);
        }
        M.matrixWorldNeedsUpdate = true;
        M.material.uniforms.deck.value = schub || unten ? 1 : k;
        // Raeder und Lichtschein unter allen Karosserien, juengere Ansichten ueber aelteren
        M.renderOrder = (A.ordnung ?? 5.5) + A.auf[0] * 0.0001 + nr * 0.00001 - (unten ? 0.06 : schub || ab !== undefined ? 0.05 : 0);
        // Ueberblendung: die neue Ansicht liegt knapp vor der alten
        M.material.polygonOffset = true;
        M.material.polygonOffsetFactor = M.material.polygonOffsetUnits = -4;
      });
    }
    return aus;
  };
}
