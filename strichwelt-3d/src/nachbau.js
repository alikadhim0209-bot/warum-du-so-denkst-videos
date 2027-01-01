// 1:1-Nachbau der ersten 10,4 s: Innenraum -> Vollbremsung -> Aufprall -> Cockpit-Blick -> Unfallstelle
import * as THREE from 'three';
import { mat, glow, mesh, canvasTex, rng, lerp, clamp, ss } from './engine.js';
import { rollWheels } from './car.js';
import { makeSuv, makeBlau, makeFern, stelle, amWagen, bahn, lageAusKasten, setGrad } from './auto_suv.js';
import {
  SUV_B,
  SUV_B2,
  SUV_D,
  BLAU_D,
  KOMBI_B2,
  PRITSCHE_B2,
  HELLER_B2,
  FERN_B,
  FERN_D,
  STAUBORT_B,
  STAUBFELD_B,
  SUVDUNST_B,
  WOLKE_B,
  HELL_B,
  STAUB_B2,
  SUVDUNST_B2,
  DAMPF_D,
  STAUB_C,
  HECKDUNST_C,
  BAUMDUNST_C,
} from './auto_suv_bahn.js';
import { Schwaden, bodenstaub, dampfsaeule } from './schwaden.js';
import { makeRot, stelle as stelleRot } from './auto_rot.js';
import { Folie, punkttiefe, setzeStufe } from './puppe.js';
import * as PO from './posen.js';
import * as W from './world.js';
import { Blick, farbkorrektur, materialfarbe } from './himmel.js';
import { landstrasse, autobahn, TC } from './kulissen.js';
import { glasriss } from './strasse.js';
import { RISS_SCHEIBE } from './umrisse.js';
import * as IN from './innen.js';
import * as CO from './cockpit.js';
const V3 = THREE.Vector3;
// Kamerafahrt: Schluesselbilder [t, px,py,pz, lx,ly,lz, fov], weich verbunden
export function track(K, t) {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    p = K[Math.max(0, i - 1)],
    n = K[Math.min(K.length - 1, i + 2)];
  const h = b[0] - a[0],
    u = clamp((t - a[0]) / h),
    u2 = u * u,
    u3 = u2 * u;
  return a.map((_, k) => {
    const ma = i ? ((b[k] - p[k]) / (b[0] - p[0])) * h : b[k] - a[k],
      mb = i < K.length - 2 ? ((n[k] - a[k]) / (n[0] - a[0])) * h : b[k] - a[k];
    return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * mb;
  });
}
function camYP(cam, k, ox, oz) {
  cam.position.set(k[1] + ox, k[2], k[3] + oz);
  const c = Math.cos(k[5]);
  cam.up.set(0, 1, 0);
  cam.lookAt(k[1] + ox + c * Math.cos(k[4]) * 10, k[2] + Math.sin(k[5]) * 10, k[3] + oz + c * Math.sin(k[4]) * 10);
  cam.rotateZ(-(k[7] || 0));
  cam.fov = k[6];
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
export async function build(R) {
  // ---------- Aussenwelt ----------
  const S = new THREE.Scene();
  // Licht und Umgebungsspiegelung kommen aus world.js, das sichtbare Bild dahinter aus den gemalten Kulissen
  const K = W.sky(S, 'day', R, { seed: 4, clouds: 0 });
  K.dome.visible = false;
  farbkorrektur(K.M.look, R);
  const LAND = landstrasse(),
    BAHN = autobahn();
  S.add(LAND.fern.g, LAND.nah.g, BAHN.k.g);
  // Wagen und Figuren bringen gemalte Bodenschatten mit; die Schattenebene ist nur fuer Wagen ohne eigenen Schatten da
  const boden = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 12).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: materialfarbe(0x1e3a74), opacity: 0.96, fog: false }),
  );
  boden.receiveShadow = true;
  boden.userData.kind = 'noink';
  boden.renderOrder = -20;
  boden.visible = false;
  S.add(boden);
  const lw = 3.7,
    LZ = -lw; // Unfallspur = linke Spur
  const red = makeRot({ plate: 'WHPLSH' }),
    suv = makeSuv(),
    blue = makeBlau();
  setGrad(K.M.look);
  red.userData.damage();
  S.add(red, suv, blue);
  // Kleine Wagen links hinter der Leitwand in B: Bild, dann Kasten x0, x1, y0, y1 im 720x1280-Raster
  const FERN_LINKS = [
      [
        [53, 53, 71, 584.5, 595],
        [55, 49, 66, 583.5, 594.5],
        [58, 40, 61, 582.4, 594],
        [61, 31, 50, 581.8, 593],
        [64, 21, 41, 581, 592.5],
        [67, 10, 30, 579.8, 591.5],
        [70, -2, 18, 579, 590],
        [73, -14, 6, 577.6, 589],
        [75, -22, -2, 577, 588],
      ],
      [
        [49, 25, 40, 580.4, 588.5],
        [52, 18, 39, 585.7, 594.5],
        [55, 15, 35, 585.7, 594],
        [58, 9, 27, 585, 593.5],
        [61, 4, 22, 584, 593],
        [64, -3, 14, 582.6, 591.5],
        [67, -13, 5, 581.5, 590.5],
      ],
      [
        [49, 0, 14, 580, 588],
        [52, -2, 12, 586, 594],
        [55, -9, 7, 586, 594],
        [58, -16, 0, 585, 593],
      ],
      [
        [72, 93, 110, 581, 592.5],
        [73, 89, 107, 580.4, 592.5],
        [76, 76, 97, 578.7, 592],
        [79, 65.5, 87.5, 577.6, 592],
        [82, 57, 78, 577, 591.5],
        [85, 48, 70, 576, 590.5],
        [88, 36, 59, 574.7, 589],
        [91, 30.5, 54.5, 574.7, 588.5],
        [94, 26, 50, 574.7, 588.5],
        [97, 23, 46.5, 575, 588.5],
        [99.5, 21, 45, 575.3, 588.5],
      ],
    ],
    DUNST_LINKS = [
      [
        [49, 0.3],
        [55, 0.35],
        [60, 0.5],
        [64, 0.6],
        [70, 0.78],
        [75, 0.86],
      ],
      [
        [72, 0.9],
        [76, 0.82],
        [82, 0.78],
        [88, 0.6],
        [91, 0.45],
        [94, 0.28],
        [99, 0.2],
      ],
    ];
  // die beiden nahen Wagen der Gegenfahrbahn in B2
  const kombi = makeFern('kombi', 0x7690b3, { ppm: 0.9, lampeEinseitig: true, hell: '#94b6e4', heck: '#1c3464', schattenK: 0.5 }),
    pritsche = makeFern('pritsche', 0x657082, { ppm: 0.9, hell: '#8298c2', glasH: '#0c1e4c' }),
    // ferne Wagen mit gemessenem Kasten im Bild: [Wagen, Bahn, Gier, Dunst]
    // (Dunst als Zahl oder als Verlauf [Bild, Staerke]; dazu die Farbe des Dunstes)
    bilder = (B) => B.map(([f, ...q]) => [f / 30, ...q]),
    fernB = [
      [makeFern('kombi', 0x33446a, { heck: '#2a3760' }), FERN_B[0], 1.95, 0.12],
      [makeFern('kombi', 0x5d6480, { heck: '#4b5170' }), bilder(FERN_LINKS[0]), 1.95, bilder(DUNST_LINKS[0]), '#f0e9e6'],
      [makeFern('limousine', 0x8a94a8, { heck: '#6c7690' }), bilder(FERN_LINKS[1]), 1.95, bilder(DUNST_LINKS[0]), '#f0e9e6'],
      [makeFern('limousine', 0x4e5a70, { heck: '#4b5570' }), bilder(FERN_LINKS[2]), 1.95, bilder(DUNST_LINKS[0]), '#f0e9e6'],
      [makeFern('limousine', 0x8488a4, { heck: '#5c5f7c' }), bilder(FERN_LINKS[3]), 1.95, bilder(DUNST_LINKS[1]), '#f0e9e6'],
    ],
    fernD = [
      [makeFern('kombi', 0xdfe3ea, { heck: '#c3c9d8' }), FERN_D[0], 1.84, 0.1],
      [makeFern('kombi', 0x4d5d78, { heck: '#3d4a68' }), FERN_D[1], 1.88, 0.2],
      [makeFern('limousine', 0x61728c, { heck: '#4e5c78' }), FERN_D[2], 1.86, 0.25],
      [makeFern('kombi', 0xe6e8ee, { heck: '#c6cbd9' }), FERN_D[3], 1.79, 0],
      [makeFern('limousine', 0x6f8098, { heck: '#5b6a86' }), FERN_D[4], 1.88, 0.35],
      [makeFern('limousine', 0x8a98ac, { heck: '#6b7890' }), FERN_D[5], 1.88, 0.45],
      [makeFern('kombi', 0x8a98ac, { heck: '#6b7890' }), FERN_D[6], 1.88, 0.5],
    ],
    nahverkehr = [
      [kombi, KOMBI_B2],
      [pritsche, PRITSCHE_B2],
      [fernD[3][0], HELLER_B2],
    ];
  S.add(kombi, pritsche, ...[...fernB, ...fernD].map((f) => f[0]));
  const fernZug = (F, cam, t, lage, weite) =>
    F.forEach(([k, b, gier, d, ton = '#d3def0']) => {
      k.visible = t >= b[0][0] && t <= b[b.length - 1][0];
      if (!k.visible) return;
      stelle(k, cam, lageAusKasten(cam, bahn(b, t), gier, lage[1]), weite);
      k.userData.dunst(ton, d.length ? track(d, t)[1] : d, 0.3, 1, 1);
    });
  const door = red.userData.tuer;
  // zerrissene Schwaden in Bildkoordinaten: hinter dem roten Wagen und vor allem
  const qualm = new Schwaden(6),
    schleier = new Schwaden(9),
    gischt = new Schwaden(9.5);
  const dampfD = dampfsaeule({ farbe: 0xdcebf9, ordnung: 6 });
  S.add(qualm.m, schleier.m, gischt.m, dampfD);
  const bremsstaub = bodenstaub(LAND.nah, { ...STAUBORT_B, ordnung: -33.5 });
  // Weisse Striche leuchten auch im Wagenschatten hellblau durch: dieselben Flaechen noch einmal auf die Strasse gelegt,
  // aufhellend gemischt, damit sie in der Sonne unveraendert bleiben. Punkte [x,z] der Kulisse
  const imSchatten = (P, farbe) => {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: materialfarbe(farbe),
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
        transparent: true,
        blending: THREE.CustomBlending,
        blendEquation: THREE.MaxEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
      }),
    );
    m.userData.kind = 'noink';
    m.renderOrder = 0.25;
    m.frustumCulled = false;
    const v = new V3(),
      o = new V3();
    m.userData.lege = (cam, von) => {
      von.updateWorldMatrix(true, false);
      o.setFromMatrixPosition(cam.matrixWorld);
      P.forEach(([x, z], i) => {
        v.set(x, 0, z).applyMatrix4(von.matrixWorld).sub(o);
        v.multiplyScalar((o.y - 0.03) / -v.y).add(o);
        g.attributes.position.setXYZ(i, v.x, v.y, v.z);
      });
      g.attributes.position.needsUpdate = true;
    };
    S.add(m);
    return m;
  };
  const strichD = [
    imSchatten(
      [
        [11.6, -1.995],
        [14.5, -1.995],
        [14.5, -1.85],
        [11.6, -1.85],
      ],
      0x578fe4,
    ),
    imSchatten(
      [
        [12.38, -3.56],
        [12.38, -4.7],
        [12.58, -4.7],
        [12.6, -3.62],
      ],
      0x97a6c4,
    ),
  ];
  const schwade = (K, t, o, f = 1) => {
    const [ax, ay, ra, bx, by, rb, k] = bahn(K, t);
    return { a: [ax, ay, ra], b: [bx, by, rb], k: k * f, ...o };
  };
  // ---------- Innenraum Dale: gemalte Ebenen in Kamerakoordinaten ----------
  const I = new THREE.Scene();
  const AF = 60;
  // Der Innenraum ist gemalt und liegt als Flaechen im Raum (innen.js, mal.js)
  const DA = IN.dalesAuto(K.M.look);
  I.add(DA.g);
  // Figuren: gezeichnete Puppen auf Folien parallel zum Bild (Posen in posen.js, Zeichnung in puppe.js)
  setzeStufe(W.MOODS.day.look);
  const fahrer = {
    dale: { car: red, malen: PO.daleHinterGlas },
    kind: { car: suv, malen: PO.kindHinterGlas },
    wut: { car: blue, malen: PO.wuetendHinterGlas },
  };
  for (const f of Object.values(fahrer)) {
    f.folie = new Folie(400, f === fahrer.dale ? 560 : 400, { res: 2, ordnung: 7, stufen: true }); // vor den Scheiben (5): der Glaston ist schon gemalt
    S.add(f.folie.g);
  }
  // Kopf hinter der Scheibe: Bildort aus der Spur, Tiefe vom Sitz des Wagens
  const sitz = new V3();
  function zeigeFahrer(name, t) {
    const { car, malen, folie } = fahrer[name],
      k = PO.fahrerkopf[name](t);
    car.updateMatrixWorld();
    // seat = Sitzflaeche oder schon Kopfmitte; der Kopf liegt 0.12 m vor der Lehne
    const hoch = clamp(1.25 - car.userData.seat.y, 0, 0.6),
      tiefe = punkttiefe(cam, sitz.copy(car.userData.seat).applyMatrix4(car.matrixWorld)) - 0.12;
    // passt die Spur nicht zum Wagen (andere Fahrt), sitzt der Kopf am Sitz statt am gemessenen Ort
    const m = 640 / Math.tan((cam.fov * Math.PI) / 360) / tiefe,
      s = sitz.project(cam),
      sx = (s.x + 1) * 360,
      sy = (1 - s.y) * 640 - hoch * m,
      u = clamp((Math.hypot(k.x - sx, k.y - sy) / m - 0.6) / 0.4);
    k.x = lerp(k.x, sx, u);
    k.y = lerp(k.y, sy, u);
    k.r = lerp(k.r, 0.27 * m, u);
    folie.zeige(cam, k.x - 1.5 * k.r, k.y - 1.3 * k.r, tiefe, (c, res) => malen(c, t, res, k), 3 * k.r);
  }
  const folieA = new Folie(594, 890, { res: 1.9, ordnung: 17, tiefentest: false }), // haengt in der Innenraum-Szene I
    folieC = new Folie(160, 240, { res: 4, ordnung: 2, tiefentest: false }),
    folieD = new Folie(640, 540, { res: 2.2, ordnung: 8, tiefentest: false });
  S.add(folieC.g, folieD.g);
  // auto_rot.js richtet beim Setzen auch einen Fahrer aus; den zeichnet hier schon die Puppe, deshalb ein Platzhalter
  const attrappe = { g: new THREE.Group(), plane: new THREE.Mesh(new THREE.PlaneGeometry(1, 1)), mat: new THREE.MeshBasicMaterial() };
  // alle Figuren eines Bildes; laeuft nach shot(), wenn Kamera und Wagen stehen
  function figuren(name, t) {
    for (const f of [folieC, folieD, ...Object.values(fahrer).map((f) => f.folie)]) f.g.visible = false;
    if (name === 'A') folieA.zeige(cam, -14, 160, 1.55, (c, res) => (t > 1.25 ? PO.daleHinterScheibe : PO.daleFaehrt)(c, t, res));
    if (name === 'B' && t < 2.45) zeigeFahrer('dale', t);
    // in B liegt das rote Auto (Reihenfolge 5.5) immer vor dem weissen samt Fahrer
    fahrer.kind.folie.netz.renderOrder = name === 'B' ? 5.2 : 7;
    if ((name === 'B' && t > 1.48) || name === 'B2') zeigeFahrer('kind', t);
    if (name === 'C' && t > 4.95) {
      const o = PO.ortC(t);
      folieC.zeige(cam, o.x - 80, o.y - 60, 1.5, (c, res) => PO.daleSteigtAus(c, t, res));
    }
    if (name === 'D') {
      if (t > 9.32) zeigeFahrer('wut', t);
      folieD.zeige(cam, 50, 465, 1.5, (c, res) => PO.unfall(c, t, res));
    }
  }
  I.add(folieA.g);

  // ---------- Cockpit des SUV (Kinder-Perspektive), in Kamerakoordinaten ----------
  const P = new THREE.Group();
  const FOV = 62.5;
  const U = (px, py, d) => {
    const h = Math.tan((FOV * Math.PI) / 360) * d;
    return [((px - 360) / 640) * h, ((640 - py) / 640) * h, -d];
  };
  {
    const at = (m, px, py, d) => {
      m.position.set(...U(px, py, d));
      P.add(m);
      return m;
    };
    P.userData.L = CO.cockpit(K.M.look);
    P.add(...P.userData.L);
    // Riss in der Scheibe (Umrisse abgemessen, siehe umrisse.js)
    const cr = canvasTex(1000, 700, (c) => {
      c.translate(500, 350);
      c.scale(6, 6);
      glasriss(c, RISS_SCHEIBE);
    });
    const cm = mesh(new THREE.PlaneGeometry(1000 / 6, 700 / 6), new THREE.MeshBasicMaterial({ map: cr, transparent: true, depthWrite: false }), {
      kind: 'noink',
    });
    cm.renderOrder = 7;
    cm.material.depthTest = false;
    cm.material.fog = false;
    cm.material.color.setScalar(1.55);
    P.userData.riss = cm;
    at(cm, 523, 331, 1.1);
  }
  S.add(P);
  P.visible = false;

  // ---------- Ablauf ----------
  const cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.03, 2000);
  S.add(cam);
  // Schnitte liegen zwischen zwei Bildern (30 Bilder/s); B2 -> C blendet ueber (Deckkraft im Original gemessen)
  const SH = { A: 1.28, B: 3.32, B2: 4.72, C: 6.98 };
  const BLENDE = [
    [4.7, 0],
    [4.733, 0.015],
    [4.767, 0.08],
    [4.8, 0.2],
    [4.833, 0.41],
    [4.867, 0.64],
    [4.9, 0.86],
    [4.933, 0.97],
    [4.967, 1],
    [5.0, 1],
  ];
  const xr = (t) => 17.9 * (1 - Math.pow(1 - clamp((t - 1.27) / 2.0), 3));
  // aus dem Original zurueckgerechnet: t, x,y,z (rel. rotes Auto), Gier, Neigung, Bildwinkel, Rollen
  const KB = [
    // Reissschwenk: Drehung nach dem Mast im Original (4,5 Grad je Bild)
    [1.2667, 3.84, 1.53, 1.73, -2.179, -0.236, 74.5, -0.034],
    [1.3, 3.84, 1.53, 1.73, -2.267, -0.233, 74.2, -0.034],
    [1.3333, 3.84, 1.53, 1.73, -2.347, -0.23, 73.9, -0.034],
    [1.3667, 3.84, 1.53, 1.73, -2.426, -0.227, 73.7, -0.034],
    [1.4, 3.84, 1.53, 1.73, -2.499, -0.224, 73.4, -0.034],
    [1.8, 12.5, 1.25, 5.05, -2.791, -0.03, 51.2, -0.007],
    [2.6, 4.75, 1.25, 3.5, -2.817, -0.037, 57.5, 0.01],
    [3.0, 3.7, 1.5, 3.75, -2.767, -0.08, 61.4, 0.02],
    [3.33, 3.2, 1.55, 3.8, -2.76, -0.085, 61.5, 0.02],
  ];
  const KB2 = [
    [3.33, 5.75, 2.1, 2.66, -2.862, -0.205, 26.6, 0.045],
    [3.45, 5.4, 2.1, 2.61, -2.86, -0.209, 26.3, 0.045],
    [3.9, 3.9, 2.18, 2.56, -2.83, -0.218, 25.4, 0.04],
    [4.6, 2.44, 2.28, 2.53, -2.788, -0.229, 24.5, 0.035],
    [4.8, 2.3, 2.29, 2.53, -2.785, -0.229, 24.5, 0.035],
  ];
  const KD = [
    [7.0, 1.78, 0.86, 2.97, -2.764, -0.024, 41.2, 0.015],
    [7.6, 1.69, 0.87, 2.95, -2.772, -0.029, 41.4, 0.015],
    [8.4, 2.9, 1.5, 3.22, -2.808, -0.072, 42.6, 0.04],
    [9.1, 2.0, 1.72, 2.92, -2.84, -0.13, 52, 0.02],
    [9.9, 1.13, 1.86, 2.61, -2.869, -0.195, 61.9, 0],
    [10.6, 1.08, 1.9, 2.6, -2.872, -0.2, 62.4, 0],
  ];
  // Hintergrundkameras, aus dem Original zurueckgerechnet: t, x,y,z, Gier, Neigung, Rollen, Brennweite (Bildpunkte bei 720 Breite)
  const P0 = [15.8246, 1.4532, -1.7803];
  const HB = [
    [38, -2.17, -0.233, 0.027, 575],
    [39, -2.2757, -0.2178, 0.0248, 614.2],
    [40, -2.3742, -0.1999, 0.0199, 651.5],
    [41, -2.4581, -0.1795, 0.0156, 696.6],
    [42, -2.5335, -0.1591, 0.0118, 745.7],
    [43, -2.5987, -0.1397, 0.0079, 794.8],
    [44, -2.6515, -0.121, 0.0049, 843.6],
    [45, -2.6915, -0.103, 0.0051, 890.2],
    [46, -2.7201, -0.0874, 0.0036, 931.9],
    [47, -2.7396, -0.0741, 0.0025, 968.2],
    [48, -2.7521, -0.0638, 0.0019, 998.5],
    [49, -2.7599, -0.0566, 0.0008, 1019.8],
    [50, -2.7642, -0.0526, 0.0005, 1032.2],
    [55, -2.7668, -0.0508, 0, 1052.5],
    [60, -2.7669, -0.0505, 0, 1077.2],
    [65, -2.7669, -0.0505, 0, 1113.9],
    [70, -2.7669, -0.0505, 0, 1161.1],
    [75, -2.7669, -0.0505, 0, 1207.3],
    [80, -2.7669, -0.0505, 0, 1245],
    [85, -2.7669, -0.0505, 0, 1272.1],
    [90, -2.7669, -0.0505, 0, 1302.6],
    [99, -2.7669, -0.0505, 0, 1301],
  ].map(([f, ...k]) => [f / 30, ...P0, ...k]);
  // In Szene B liegt die eigene Fahrbahn auf einer naeheren Ebene mit eigener Fahrt: Bild, x, y, z
  const HBnah = [
    [38, -21, 1.06, -2.6],
    [40, -16.5, 1.06, -2.35],
    [42, -12.6, 1.06, -2.05],
    [43, -10.6, 1.07, -1.85],
    [44, -8.6, 1.07, -1.65],
    [45, -6.7, 1.07, -1.35],
    [46, -4.96, 1.06, -1.15],
    [47, -3.2, 1.17, -0.72],
    [48, -1.8, 1.24, -0.375],
    [49, -0.955, 1.24, -0.17],
    [50, -0.5, 1.235, -0.05],
    [51, -0.23, 1.221, 0.04],
    [54, -0.03, 1.266, 0.126],
    [58, 0, 1.284, 0.1446],
    [99, 0, 1.284, 0.1446],
  ].map(([f, ...k]) => [f / 30, ...k]);
  const HB2 = [
    [100, 61.76, 2.083, 0.08, -2.8595, -0.1661, 0, 3832],
    [116, 61.66, 2.09, 0.104, -2.8591, -0.1665, 0, 3824],
    [120, 61.749, 2.0884, 0.0941, -2.8595, -0.1661, 0, 3835],
    [122, 61.826, 2.09, 0.105, -2.8597, -0.1653, 0, 3865],
    [124, 61.796, 2.0905, 0.1065, -2.8598, -0.1639, 0, 3923],
    [126, 61.586, 2.0758, 0.0429, -2.8602, -0.1615, 0, 4014],
    [128, 61.18, 2.0515, -0.067, -2.8606, -0.159, 0, 4121],
    [130, 60.69, 2.0242, -0.1836, -2.8607, -0.1565, 0, 4225],
    [132, 60.384, 2.0048, -0.272, -2.861, -0.1546, 0, 4314],
    [133, 60.343, 2.001, -0.2863, -2.8611, -0.1539, 0, 4347],
    [143, 60.0, 1.98, -0.34, -2.8614, -0.15, 0, 4450],
  ].map(([f, ...k]) => [f / 30, ...k]);
  const HC = [
    [139, 0.044, -0.47, 562],
    [146, 0.0457, -0.4614, 575.1],
    [150, 0.0467, -0.4551, 584.4],
    [155, 0.0488, -0.4443, 601.8],
    [160, 0.05, -0.4346, 620],
    [165, 0.0519, -0.4258, 639],
    [170, 0.0534, -0.4183, 657.9],
    [175, 0.0551, -0.4118, 677.5],
    [180, 0.0567, -0.4065, 697.2],
    [185, 0.0578, -0.4029, 713.3],
    [190, 0.0586, -0.401, 723],
    [195, 0.0588, -0.4006, 725.6],
    [211, 0.0588, -0.4006, 725.6],
  ].map(([f, g, n, b]) => [f / 30, 0, 1.3723, -3.9583, g, n, 0, b]);
  const HD = [
    [7.0, 19.64, 0.79, -0.088, -2.588, -0.039],
    [7.3, 19.64, 0.79, -0.088, -2.588, -0.039],
    [7.43, 19.684, 0.804, -0.097, -2.596, -0.04],
    [7.57, 19.794, 0.836, -0.123, -2.618, -0.042],
    [7.7, 19.957, 0.885, -0.168, -2.649, -0.045],
    [7.83, 20.127, 0.936, -0.226, -2.683, -0.049],
    [7.97, 20.3, 0.987, -0.292, -2.716, -0.052],
    [8.1, 20.473, 1.037, -0.368, -2.75, -0.055],
    [8.23, 20.649, 1.087, -0.451, -2.783, -0.059],
    [8.37, 20.8, 1.132, -0.532, -2.812, -0.062],
    [8.5, 20.887, 1.157, -0.579, -2.829, -0.063],
    [8.7, 20.907, 1.164, -0.592, -2.833, -0.064],
    [9.03, 20.914, 1.171, -0.592, -2.834, -0.065],
    [9.17, 20.966, 1.226, -0.587, -2.842, -0.074],
    [9.3, 21.094, 1.362, -0.576, -2.863, -0.096],
    [9.43, 21.232, 1.51, -0.564, -2.884, -0.12],
    [9.57, 21.372, 1.657, -0.553, -2.906, -0.144],
    [9.7, 21.485, 1.777, -0.546, -2.924, -0.163],
    [9.83, 21.515, 1.808, -0.544, -2.929, -0.168],
    [10.6, 21.515, 1.808, -0.544, -2.929, -0.168],
  ].map((k) => [...k, 0, 1386]);
  const blick = (T, t, p) => {
    const [, x, y, z, gier, neigung, roll, f] = track(T, clamp(t, T[0][0], T[T.length - 1][0]));
    return new Blick({ p: p ?? [x, y, z], gier, neigung, roll, f });
  };
  // Hoehe der Mittelwand in Szene B (Anteil der vollen Hoehe)
  const WANDHOEHE = [
    [38, 0.87],
    [41, 0.866],
    [43, 0.885],
    [44, 0.884],
    [46, 0.868],
    [47, 0.975],
    [48, 1.056],
    [51, 1.045],
    [56, 1.08],
  ].map(([f, h]) => [f / 30, h]);
  // Asphaltkorn in D: Zeit, Bildzeile, ab der es sichtbar wird, und Staerke
  const KORN_D = [
    [7.0, 940, 1.3],
    [7.27, 940, 1.2],
    [7.5, 950, 1.12],
    [7.77, 957, 1.16],
    [8.0, 968, 1.18],
    [8.4, 985, 1.18],
    [8.75, 985, 1.22],
    [9.3, 988, 1.14],
    [10.1, 973, 1.14],
  ];
  const MASTLAUF = [
    [43, 1.6],
    [45, 0.84],
    [46, 0.6],
    [48, 0.21],
    [50, 0],
    [99, 0],
  ].map(([f, x]) => [f / 30, x]);
  // Feinlage der gemalten Hintergrundtafeln: Bild, Versatz x, y (Tafelpunkte), Dehnung x, y (Prozent), Bezugspunkt
  const TAFELN = Object.fromEntries(
    Object.entries({
      w1: [
        [40, 17.9, 35.6, -3.9, -6.3, -240, 10],
        [42, 30.4, 39.3, -4.62, -9.37, -240, 10],
        [43, 23.7, 37.1, -4.18, -9.05, -240, 10],
        [44, 19.2, 32.1, -3.6, -7.38, -240, 10],
        [45, 14.4, 26.7, -2.87, -6.16, -240, 10],
        [46, 10.3, 20.6, -2.34, -4.55, -240, 10],
        [47, 4.9, 15.3, -1.58, -3.21, -240, 10],
        [48, 0.9, 12, -1.06, -2.29, -240, 10],
        [49, -1.7, 8.9, -0.73, -1.47, -240, 10],
        [50, -5.7, 8.2, -0.25, -1, -240, 10],
        [56, -7.4, 7, -0.15, -0.85, -240, 10],
        [84, -8.2, 7.4, -0.19, -1.05, -240, 10],
        [90, -7.9, 7.8, -0.21, -1.05, -240, 10],
        [99, -4.4, 10, -0.55, -1.48, -240, 10],
        [210, -27.6, 2.4, 1.55, 0.69, -240, 10],
        [218, -24.2, 1.9, 1.43, 0.86, -240, 10],
        [226, -18.9, 1.5, 1.18, 1.05, -240, 10],
        [234, -12.8, 0.1, 0.93, 1.5, -240, 10],
        [242, -9.8, -0.8, 0.87, 1.4, -240, 10],
        [250, -5.8, -0.2, 0.67, 0.69, -240, 10],
        [258, -3.6, -0.3, 0.52, 0.48, -240, 10],
        [270, -2.9, -1, 0.49, 0.55, -240, 10],
        [285, -3.1, -4.7, 0.53, 0.44, -240, 10],
        [292, -4.5, -6.3, 0.66, 0.14, -240, 10],
        [300, -5.8, -6.5, 0.61, 0.19, -240, 10],
      ],
      hain: [
        [42, -6, 4, 0, 0, 0, 350],
        [43, -4, 3, 0, 0, 0, 350],
        [44, -2, 1.5, 0, 0, 0, 350],
        [47, -0.5, 0, 0, 0, 0, 350],
        [51, 0, 0, 0, 0, 0, 350],
        [99, 0, 0, 0, 0, 0, 350],
      ],
      w2: [
        [38, -17.4, -4.6, 1.52, -1.36, 1791, 340],
        [39, 2.6, 5.4, 1.42, -1.16, 1618, 340],
        [40, -0.4, 5, 1.75, -1.75, 1485, 340],
        [41, -2.1, 2, 0.16, -1.08, 1379, 340],
        [42, 0, 0, 0, 0, 1289, 340],
        [43, 3.6, -3.3, 0.97, 1.75, 1214, 340],
        [44, 8.5, -7, 0.89, 2.88, 1153, 340],
      ],
      vorfeld: [
        [38, -11.5, -8, 0.52, -1.36, 1797, 590],
        [39, 3.3, 1.4, 1.28, -1.91, 1623, 590],
        [40, 1.7, 1.2, 0.99, -1.08, 1489, 590],
        [41, 1.2, 0, 0.19, -0.55, 1383, 590],
        [42, 0, 0, 0, 0, 1294, 590],
        [43, -0.6, -0.2, -0.47, 0.63, 1218, 590],
        [44, 0.1, -0.6, -1.59, 1.19, 1157, 590],
      ],
      weit: [
        [38, -11.5, -8, 0.52, -1.36, 1797, 590],
        [39, 3.3, 1.4, 1.28, -1.91, 1623, 590],
        [40, 1.7, 1.2, 0.99, -1.08, 1489, 590],
        [41, 1.2, 0, 0.19, -0.55, 1383, 590],
        [42, 0, 0, 0, 0, 1294, 590],
        [43, -0.6, -0.2, -0.47, 0.63, 1218, 590],
        [44, 0.1, -0.6, -1.59, 1.19, 1157, 590],
      ],
      holzmast: [
        [38, 63, 0, 0, 0, 1745, 250],
        [39, 43, 0, 0, 0, 1745, 250],
        [40, 0, 0, 0, 0, 1745, 250],
        [41, -48, 0, 0, 0, 1745, 250],
        [42, -100, 0, 0, 0, 1745, 250],
      ],
    }).map(([k, z]) => [k, z.map(([f, ...q]) => [f / 30, ...q])]),
  );
  function hintergrund(name, t) {
    const land = name !== 'C';
    LAND.fern.g.visible = LAND.nah.g.visible = land;
    BAHN.k.g.visible = !land;
    boden.position.set(cam.position.x - 8, 0, LZ + 3);
    if (!land) {
      const b = blick(HC, t);
      BAHN.k.stelle(cam, b);
      // der Riss klebt am Bild dahinter und waechst mit ihm
      const [x, y] = b.bild(TC.strahl(1267, 292)),
        d = 1.1,
        k = (Math.tan((cam.fov * Math.PI) / 360) * d) / 640;
      P.userData.riss.position.set((x - 360) * k, (640 - y) * k, -d);
      P.userData.riss.scale.setScalar((k * b.f) / 725.6);
      return;
    }
    const b = blick({ B: HB, B2: HB2, D: HD }[name], t);
    LAND.fern.stelle(cam, b);
    LAND.nah.stelle(cam, name === 'B' ? blick(HB, t, track(HBnah, t).slice(1)) : b);
    // die Mastreihe steht naeher als der Wald: im Ausrollen des Schwenks laeuft sie ihm noch etwas nach
    LAND.masten.position.set(0.41, 0, -0.91).multiplyScalar(name === 'B' ? track(MASTLAUF, t)[1] : 0);
    LAND.wand.scale.y = name === 'B' ? track(WANDHOEHE, t)[1] : 1;
    LAND.wand.userData.tiefe.value = name === 'B' ? 150 : 0;
    for (const k in TAFELN) {
      const [, dx, dy, sx, sy, ...mitte] = track(TAFELN[k], t);
      LAND.tafeln[k].userData.lage(dx, dy, 1 + sx / 100, 1 + sy / 100, mitte);
    }
    LAND.eigen.userData.strich(
      0,
      name === 'B' ? { periode: 12.2, start: -7.45, lang: 3.1 } : { periode: 10.98, start: 11.6, lang: name === 'D' ? 2.9 : 0 },
    );
    LAND.gegen.userData.strich(1, name === 'B2' ? { start: 26.41, lang: 3.04 } : { start: -11.1, lang: 2.6 });
    LAND.gegen.userData.strich(2, name === 'B2' ? { start: 15.15, lang: 2.9 } : { start: -10.8, lang: 2.4 });
    LAND.eigen.userData.kornAb.value =
      name === 'B2'
        ? lerp(1006, 1026, ss(4.05, 4.4, t))
        : name === 'D'
          ? track(KORN_D, t)[1]
          : lerp(935, 1004, ss(1.42, 1.62, t)) + 24 * ss(2.2, 2.9, t);
    LAND.wiese.userData.weit.set(...(name === 'B2' ? [300, 600] : [38, 100]));
    LAND.wiese.userData.rand.set(...(name === 'B2' ? [800, 900] : [60, 74]));
    LAND.gras.forEach((g) => {
      g.visible = name !== 'B2';
    });
    LAND.pfosten.visible = name === 'D' || (name === 'B' && t > 1.57);
    LAND.tafeln.vorfeld.visible = name === 'B' && t < 1.57;
    LAND.masten.visible = LAND.tafeln.holzmast.visible = name !== 'B2';
    LAND.pfosten.position.x = name === 'D' ? 7.1 : 0;
    LAND.rain.visible = name === 'B2';
    LAND.eigen.userData.kornKraft.value = 0.8 * { B: lerp(1.2, 1.15, ss(1.9, 2.5, t)), B2: 0.72, D: track(KORN_D, t)[2] }[name];
    LAND.eigen.userData.unten.value = { B: -7 * ss(2.2, 2.8, t), B2: lerp(23, 21, ss(4.05, 4.4, t)), D: lerp(-4, 1, ss(7.8, 8.7, t)) }[name];
    if (name === 'B2')
      LAND.eigen.userData.kornAnlauf.set(
        lerp(0.62, 0.36, ss(3.75, 4.3, t)) + 0.26 * ss(4.38, 4.58, t),
        lerp(120, 240, ss(3.75, 4.3, t)) - 90 * ss(4.38, 4.58, t),
      );
    else if (name === 'D') LAND.eigen.userData.kornAnlauf.set(lerp(0.9, 0.55, ss(7.5, 8, t)), 100);
    else LAND.eigen.userData.kornAnlauf.set(lerp(1, 0.7, ss(1.5, 1.75, t)), lerp(100, 140, ss(1.9, 2.5, t)));
    LAND.eigen.userData.kornForm.set(...(name === 'B2' ? [1.5, 1.24] : name === 'D' ? [1.4, 0.92] : [1.5, 1.08]));
    LAND.eigen.userData.schiefe.value = { B: 46, B2: 30, D: 40 }[name];
    LAND.eigen.userData.flecken(LAND.belag[name], name === 'B2' ? 1 - 0.65 * ss(3.7, 4.3, t) : 1);
    LAND.eigen.userData.aufhellung.set(
      ...(name === 'B2'
        ? [1, 1, 0.9].map((v) => v * lerp(6, 7, ss(4.05, 4.4, t)))
        : [1, 1, 1].map((v) => v * (7 * ss(2.2, 2.8, t) - 5 * ss(2.7, 3.0, t)))),
    );
    if (name === 'D') LAND.eigen.userData.aufhellung.setScalar(3 + 4.5 * ss(7.8, 8.7, t));
    LAND.eigen.userData.schraeg.set(...(name === 'B' ? [0.0155, -6, 0.035] : [0, 0, 0]));
    // der Staub der Bremsspur kommt aus schwaden.js (Dichte gemessen), die gleichmaessige Decke bleibt aus
    LAND.decke.visible = false;
    bremsstaub.visible = name === 'B' && t >= STAUBFELD_B[0][0];
    if (bremsstaub.visible) bremsstaub.userData.zeige(STAUBFELD_B, t, lerp(1, 0.55, ss(2.2, 2.9, t)), lerp(0.1, 0.9, ss(2.3, 3.3, t)));
    LAND.quer.visible = name === 'D' && t > 9.4;
    LAND.schall.userData.nah.value = { B: 0, B2: 1, D: 0.35 }[name];
    LAND.wiese.userData.farben(...(name === 'B2' ? [0xbfdea0, 0xb4d697, 0.2] : [0xc4e892, 0xb3dc80]));
    // Randlinie: nur dicht vor der Kamera gelb, sonst ausgeblichen
    LAND.eigen.userData.tonung(1, 0xf8f4d4, 0xf6f25e, name === 'D' ? 0.75 * ss(9.5, 9.85, t) : 1 - ss(1.86, 2.05, t));
    LAND.staub.userData.staerke.value =
      name === 'B'
        ? track(
            [
              [1.7, 0],
              [1.87, 0.55],
              [2.0, 0.85],
              [2.4, 0.82],
              [2.8, 0.7],
              [3.0, 0.55],
              [3.2, 0.4],
              [3.32, 0.36],
            ],
            t,
          )[1]
        : 0;
    LAND.staub.visible = name === 'B';
    LAND.staub.userData.zeit.value = t;
    LAND.splitter.userData.zeige(name === 'B' || name === 'B2' ? t : -1, name === 'B' ? 1.5 : 5);
    LAND.schall.position.set(name === 'B2' ? 100.8 : 0, name === 'B2' ? -0.22 : 0, 0);
    for (const n in LAND.spuren)
      LAND.spuren[n].forEach((m) => {
        m.visible = n === name;
      });
  }
  // Dampfstrahl ueber dem Kuehler und Reste des Reifenstaubs nach dem Aufprall
  function staubB2(t) {
    const p = amWagen(suv, 2.58, 1.07, 0.035),
      q = amWagen(suv, 2.62, 0.88, 0.0),
      r = amWagen(suv, 2.5, 1.35, 0.06),
      ort = (o) => {
        const k = sitz.set(o[0], o[1], o[2]).project(cam);
        return [360 + 360 * k.x, 640 - 640 * k.y];
      },
      a = ort(p),
      b = ort(q),
      c = ort(r),
      d = ss(3.45, 4.0, t),
      w = ss(4.05, 4.4, t);
    const links = ort(amWagen(suv, 2.6, 0.88, lerp(0.45, 0.05, ss(4.03, 4.17, t)))),
      rechts = ort(amWagen(suv, 2.6, 0.88, -0.55));
    qualm.zeige(cam, punkttiefe(cam, sitz.set(p[0], p[1], p[2])) - 0.35, t, [
      {
        // Faecher: am Zeichen schmal, an der Haubenkante breit und ganz weich
        a: [a[0] - 14 * w - 4, a[1] + 2, lerp(48, 78, w)],
        b: [b[0] - 8 * w, b[1] - lerp(8, 16, w), lerp(28, 30, w)],
        k: lerp(0.27, 0.42, w) * d,
        riss: 0.2,
        mass: 34,
        zug: -30,
        lang: 0.5,
        kern: -0.1,
        straehnen: 0.3,
        farbe: '#a9a8b8',
      },
      {
        a: [a[0], a[1], 30],
        b: [c[0], c[1], 64],
        k: 0.2 * d,
        riss: 0.5,
        mass: 40,
        zug: 40,
        lang: 0.4,
        kern: -0.2,
        straehnen: 0.5,
        farbe: '#f0eff4',
      },
      // feiner Dunst vor Grill und Schuerze, solange der Staub noch steht
      {
        a: [...links, 60],
        b: [...rechts, 56],
        k: 0.105 * ss(3.4, 3.6, t) * (1 - 0.35 * ss(3.8, 4.0, t)) * (1 - ss(4.17, 4.37, t)),
        riss: 0.3,
        kern: 0,
        straehnen: 0.3,
        farbe: '#8c92d2',
      },
      {
        a: ort(amWagen(suv, 2.6, 0.45, 0.35)).concat(60),
        b: ort(amWagen(suv, 2.6, 0.45, -0.6)).concat(72),
        k: 0.075 * ss(3.5, 3.7, t) * (1 - ss(4.17, 4.36, t)),
        riss: 0.3,
        kern: 0,
        straehnen: 0.3,
        farbe: '#a4a3a8',
      },
    ]);
    // Staub liegt hinter dem Hinterrad des roten Wagens, davor schwebt nur ein Hauch
    schleier.zeige(cam, punkttiefe(cam, sitz.set(-1.6, 0.4, 0.9).applyMatrix4(red.matrixWorld)) + 0.35, t, [
      schwade(STAUB_B2[0], t, { farbe: '#c6c5ca', mass: 90, zug: -30, lang: 0.4, riss: 0.5, kern: 0.2, straehnen: 0.4 }),
      schwade(STAUB_B2[2], t, { farbe: '#d6d5da', mass: 80, zug: -20, lang: 0.5, riss: 0.5, kern: 0.1, straehnen: 0.4 }),
      schwade(STAUB_B2[3], t, { farbe: '#a3a1a6', mass: 60, zug: -20, lang: 0.5, riss: 0.3, kern: -0.3, straehnen: 0.3 }),
    ]);
    gischt.zeige(cam, 1.2, t, [schwade(STAUB_B2[1], t, { farbe: '#c9c7cc', mass: 70, zug: -40, lang: 0.4, riss: 0.6, kern: 0.2, straehnen: 0.5 })]);
  }
  // Lage des roten Wagens schon jetzt: Staubtiefen richten sich danach, sonst gaelte die des vorigen Bildes
  function rotVorab(name, t) {
    cam.updateMatrixWorld();
    stelleRot(red, name, t, cam, attrappe);
    red.updateMatrixWorld(true);
  }
  function hideAll(name) {
    P.visible = door.visible = false;
    qualm.weg();
    schleier.weg();
    gischt.weg();
    dampfD.visible = false;
    strichD.forEach((m) => (m.visible = false));
    suv.visible = red.visible = true;
    blue.visible = kombi.visible = pritsche.visible = false;
    [...fernB, ...fernD].forEach((f) => {
      f[0].visible = false;
    });
    if (red.userData.flap) red.userData.flap.visible = true;
  }
  function shot(name, t) {
    if (name === 'A') {
      const br = ss(0.26, 0.44, t),
        rel = ss(0.62, 0.85, t),
        j = br * (1 - ss(0.45, 1.0, t));
      cam.position.set(Math.sin(t * 70) * 0.01 * j - 0.012 * br + 0.004 * t, Math.sin(t * 91) * 0.01 * j, 0.02 - 0.05 * br + 0.03 * rel);
      cam.rotation.set(0, 0, 0);
      cam.rotation.z = 0.03 * j;
      cam.fov = AF;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      DA.zeit(t);
      return [I, cam];
    }
    hideAll(name);
    const X = xr(t);
    red.position.set(X, 0, LZ);
    red.rotation.z = 0;
    red.rotation.y = 0;
    rollWheels(red, X * 0.5);
    if (name === 'B') {
      const k = track(KB, t);
      camYP(cam, k, X, LZ);
      cam.position.y += Math.sin(t * 60) * 0.006;
      const hit = ss(3.05, 3.12, t);
      red.rotation.z = -0.03 * (1 - hit) + 0.02 * hit * (1 - ss(3.12, 3.32, t));
      suv.userData.zustand(t < 3.05 ? 'B' : 'Bk');
      // Reihenfolge in die Tiefe: Leitwand, weisser Wagen, Qualm, rotes Auto
      rotVorab(name, t);
      const heck = Math.max(...[-0.9, 0.9].map((z) => punkttiefe(cam, sitz.set(-2.5, 0.5, z).applyMatrix4(red.matrixWorld)))) + 0.2;
      stelle(suv, cam, bahn(SUV_B, t), heck + 7);
      const [grau, dicht, unten, rechts, bis, bleich, fein, schatten, glasdunst, blech] = bahn(SUVDUNST_B, t);
      suv.userData.dunst(`rgb(${[grau, grau - 1, grau].map(Math.round)})`, dicht, bis - 0.46, bis, 0.06, rechts, unten, blech);
      suv.userData.hell(1.06, bleich, fein);
      suv.userData.schatten.material.uniforms.k.value = schatten;
      suv.userData.lage('staub', glasdunst);
      suv.userData.lage('vornhell', clamp(glasdunst * 2.2));
      fernZug(fernB, cam, t, bahn(SUV_B, t), 170);
      if (red.userData.flap) red.userData.flap.visible = t > 3.06;
      K.focus(X - 6, 0, LZ);
      // Staub an den Raedern und heller Schleier vor dem weissen Wagen, beides verweht bis zum Aufprall
      const da = ss(1.47, 1.8, t);
      schleier.zeige(cam, heck + 3.4, t, [
        schwade(HELL_B, t, { farbe: '#f3f2f3', mass: 60, zug: -30, lang: 0.6, riss: 0.5, kern: -0.2, straehnen: 0.35 }),
        schwade(WOLKE_B, t, { farbe: '#e4e3e1', mass: 22, zug: -40, riss: 0.8, kern: 0.3, straehnen: 0.5 }, da),
      ]);
      hintergrund('B', t);
      return [S, cam];
    }
    if (name === 'B2') {
      const X2 = X + 0.55 * ss(3.32, 3.9, t);
      red.position.x = X2;
      const k = track(KB2, t);
      camYP(cam, k, X2, LZ);
      const sh = Math.exp(-(t - 3.32) * 6) * 0.05;
      cam.position.y += Math.sin(t * 80) * sh;
      cam.position.z += Math.sin(t * 63) * sh;
      K.focus(X - 4, 0, LZ);
      red.rotation.z = 0.03 * Math.exp(-(t - 3.32) * 4) * Math.cos((t - 3.32) * 16);
      suv.userData.zustand('B2');
      stelle(suv, cam, bahn(SUV_B2, t));
      suv.userData.lage('staub', 0.17 * (1 - ss(3.45, 3.95, t)));
      suv.userData.dunst('#98979b', bahn(SUVDUNST_B2, t)[0], 0.35, 1.0, 0, 0.2);
      suv.userData.hell(1);
      suv.userData.schatten.material.uniforms.k.value = bahn(SUVDUNST_B2, t)[1];
      nahverkehr.forEach(([k, b]) => {
        k.visible = t >= b[0][0];
        if (k.visible) stelle(k, cam, bahn(b, t), k === pritsche ? 30 : 42);
      });
      rotVorab(name, t);
      staubB2(t);
      hintergrund('B2', t);
      return [S, cam];
    }
    const XE = xr(99) + 0.55;
    red.position.x = XE;
    if (name === 'C') {
      suv.visible = false;
      P.visible = true;
      door.visible = true;
      door.rotation.y = -0.95;
      const u = (t - 4.62) / 2.38;
      camYP(cam, [0, -9.93 + 0.1 * u, 1.37, -0.44, -0.036, -0.252 - 0.01 * u, FOV, 0], XE, LZ);
      P.position.copy(cam.position);
      P.quaternion.copy(cam.quaternion);
      CO.cockMove(P.userData.L, t);
      // Staub zieht rechts neben dem roten Wagen vorbei, anfangs liegt er auch noch vor dessen Heck
      schleier.zeige(cam, 3.6, t, [
        schwade(STAUB_C, t, { farbe: '#d4d3db', mass: 90, zug: -14, lang: 0.4, riss: 0.2, kern: 0.2, straehnen: 0.2 }),
        schwade(BAUMDUNST_C, t, { farbe: '#f0ecf9', mass: 90, zug: -14, lang: 0.4, riss: 0.2, kern: -0.05, straehnen: 0.2 }),
        schwade(HECKDUNST_C, t, { farbe: '#e5dbf4', mass: 70, zug: -20, lang: 0.4, riss: 0.2, kern: 0, straehnen: 0.2 }),
      ]);
      K.focus(XE, 0, LZ);
      BAHN.verkehr.zeige(t);
      hintergrund('C', t);
      return [S, cam];
    }
    // D
    const k = track(KD, t);
    camYP(cam, k, XE, LZ);
    K.focus(XE - 4, 0, LZ + 1);
    suv.userData.zustand('D');
    stelle(suv, cam, bahn(SUV_D, t));
    suv.userData.dunst('#ffffff', 0);
    suv.userData.hell(1);
    suv.userData.schatten.material.uniforms.k.value = 1;
    blue.visible = t > 9.09;
    if (blue.visible) stelle(blue, cam, bahn(BLAU_D, t));
    blue.userData.zustand(t < 9.517 ? 'D1' : 'D');
    // von vorn schauen die Raeder kaum unter der Schuerze hervor
    for (const w of blue.userData.wheels) w.position.y = blue.userData.D.radV[1] + (t < 9.517 ? 0 : 0.085);
    // Schatten kippt mit dem Bildwechsel um 9,5 s; kurz davor zieht er sich schon zusammen
    blue.userData.schatten.material.uniforms.wahl.value = t < 9.55 ? 0 : 1;
    blue.userData.schatten.scale.x = t < 9.55 ? lerp(1, 0.9, ss(9.47, 9.533, t)) : 1;
    // Durchsicht der Scheibe wandert mit dem Blick: drei Zeichnungen, weich ueberblendet
    suv.userData.lage('mitte', ss(7.7, 8.05, t));
    suv.userData.lage('dampf', 0.75 * ss(8.0, 8.8, t));
    suv.userData.lage('spaet', ss(9.36, 9.58, t));
    fernZug(fernD, cam, t, bahn(SUV_D, t), 19);
    // Dampf ueber dem weissen Wagen: aufrechte, weiche Saeule
    dampfD.userData.zeige(cam, 24, t, bahn(DAMPF_D, t));
    hintergrund('D', t);
    strichD.forEach((m) => {
      m.visible = t > 9.09;
      if (m.visible) m.userData.lege(cam, LAND.quer);
    });
    return [S, cam];
  }
  return {
    duration: 10.1667,
    look: K.M.look,
    // liefert [ [szene,kamera,deckkraft], ... ] ; Ueberblendung B2 -> C
    frames(t) {
      if (t < SH.A) return [['A', 1]];
      if (t < SH.B) return [['B', 1]];
      if (t < SH.B2) return [['B2', 1]];
      if (t < 4.98)
        return [
          ['B2', 1],
          ['C', clamp(track(BLENDE, t)[1])],
        ];
      if (t < SH.C) return [['C', 1]];
      return [['D', 1]];
    },
    // Reihenfolge ist wichtig: Kamera + Wagen, dann das rote Auto an seiner gemessenen Lage, dann die Figuren davor
    shot(name, t) {
      const r = shot(name, t);
      stelleRot(red, name, t, cam, attrappe);
      figuren(name, t);
      return r;
    },
  };
}
