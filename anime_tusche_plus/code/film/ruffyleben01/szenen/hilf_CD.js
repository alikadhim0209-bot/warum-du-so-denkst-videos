// hilf_CD.js – kleine Helfer für die Abschnitte C und D (ruffyleben01): Orte ein-/ausblenden, Wurf-/Rollbahn, Kind-hängt-an-Faust, Zigarette, Rollen.
import { klemme, anteil, weich, mische } from '../motor/zeit.js';
import { masse, punktWelt, zuWelt, beinZu, armZu, kopfPunkt } from '../motor/bewegung_plus.js';

/** Alle Schichten eines Orts ein-/ausblenden (mehrere Orte in einer Szene = harter Schnitt zwischen Orten). */
export function zeigeOrt(ort, an) { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; }

/** Wurfbahn: ab t0 von (x0,y0) mit (vx,vy) bis zur Bodenhöhe yB; danach liegt es dort. { x, y, da, boden, u } */
export function wurf(t, t0, { x0, y0, vx, vy = 0, yB, g = 2200 }) {
  if (t < t0) return { x: x0, y: y0, da: false, boden: false, u: 0 };
  const u = t - t0, tF = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, y0 - yB))) / g;
  if (u < tF) return { x: x0 + vx * u, y: y0 + vy * u - 0.5 * g * u * u, da: true, boden: false, u, tF };
  return { x: x0 + vx * tF, y: yB, da: true, boden: true, u, tF };
}

/** Figur um einen Weltpunkt drehen (Drehpunkt im Körper) – Kullern/Rollen. Nach ruhe()/Pose, vor fertig(). */
export function dreheUm(fig, mitte, winkel) {
  const w = fig.wurzel, px = w.position.x, py = w.position.y, dx = px - mitte[0], dy = py - mitte[1], c = Math.cos(winkel), s = Math.sin(winkel);
  w.position.x = mitte[0] + dx * c - dy * s; w.position.y = mitte[1] + dx * s + dy * c; w.rotation.z += winkel;
}

/** Kind hängt am Kragen in der Faust von `punkt` ([x,y] Welt): Hals des Kindes sitzt in der Faust, Beine strampeln, Arme rudern. Nach ruhe(kind), vor fertig(kind). */
export function haengen(kind, t, punkt, { staerke = 1, seed = 0, blend = 1 } = {}) {
  const M = masse(kind), K = kind.knochen, w = kind.wurzel;
  const hp = punktWelt(kind, 'hals', [0, 0]);
  w.position.x += blend * (punkt[0] - hp[0]); w.position.y += blend * (punkt[1] - hp[1] - 6);
  // Beine strampeln (Hüfte bleibt am Körper, Füße schwingen unter dem Körper)
  const f = M.f, a = t * 9 + seed;
  for (const [X, ph] of [['L', 0], ['R', Math.PI]]) {
    const s = Math.sin(a + ph), c = Math.cos(a + ph), sg = X === 'L' ? 1 : -1;
    beinZu(kind, X, [sg * 46 * f + 70 * f * s * staerke, M.knoechel + 90 * f * (0.5 + 0.5 * c) * staerke - 40 * f], 0.3 * s * staerke);
  }
  // Arme: rudern um die Schulter
  for (const [X, ph] of [['L', 1.2], ['R', 3.9]]) {
    const sg = X === 'L' ? 1 : -1, sch = kind.punkte()['oberarm_' + X].p, s = Math.sin(a * 0.8 + ph), c = Math.cos(a * 0.8 + ph);
    armZu(kind, X, [sch[0] + sg * (170 + 90 * s * staerke) * f, sch[1] - 60 * f + 150 * c * staerke * f], null, 1);
    kind.zustand.hand[X] = 'faust';
  }
}

/** Zigarette: kleiner Stummel, der ab t0 aus Punkt p fällt, auf dem Boden aufkommt und glimmt. g = Gruppe, st = Stummel (form). */
export function zigarette(form, stil, g, ellipse) {
  const st = form(stil, ellipse(0, 0, 16, 4.5, 0, 10), 0xf1e8d4, { kontur: 0.5 }); g.add(st);
  const gl = form(stil, ellipse(0, 0, 4.5, 4.5, 0, 8), 0xe0522a, { kontur: 0 }); g.add(gl);
  return { zeichne(t, t0, p, yB) {
    const b = wurf(t, t0, { x0: p[0], y0: p[1], vx: 26, vy: 40, yB });
    st.visible = gl.visible = b.da;
    if (!b.da) return;
    st.position.set(b.x, b.y, 0); st.rotation.z = b.boden ? 0.12 : -3 * b.u;
    gl.position.set(b.x + 14 * Math.cos(st.rotation.z), b.y + 14 * Math.sin(st.rotation.z), 0); gl.visible = true;
  } };
}
export { klemme, anteil, weich, mische, zuWelt, kopfPunkt };

// ---------------------------------------------------------------------------------------------------------------------------------
//  Zusätze für C02–D04
// ---------------------------------------------------------------------------------------------------------------------------------
import { form as _form } from '../motor/effekte2d.js';
import { ellipse as _ell } from '../flach2d/form2d.js';

/** Figuren ein-/ausblenden: nur die genannten sind sichtbar. */
export function nur(alle, ...sicht) { for (const f of alle) f.wurzel.visible = sicht.includes(f); }

/** Beine strampeln (hängendes Kind), nach ruhe(), vor fertig(). */
export function strampeln(kind, t, { staerke = 1, seed = 0 } = {}) {
  const M = masse(kind), f = M.f, a = t * 9 + seed;
  for (const [X, ph] of [['L', 0], ['R', Math.PI]]) {
    const s = Math.sin(a + ph), c = Math.cos(a + ph), sg = X === 'L' ? 1 : -1;
    beinZu(kind, X, [sg * 46 * f + 70 * f * s * staerke, M.knoechel + 90 * f * (0.5 + 0.5 * c) * staerke - 40 * f], 0.3 * s * staerke);
  }
}

/** Erlegter Büffel (liegt auf der Seite, Kopf links, kein Blut) in Gruppe g: Fell, Buckel, Kopf mit Maul, zwei gebogene Hörner, vier Beine mit Hufen, Schwanz.
 *  Rückgabe: { sitzY, fussY, x } und zeichne(t) (Fliegen). */
export function buffel(g, stil, x, y) {
  const F = (p, c, o = 0, k = 3) => { const f = _form(stil, p.map(([a, b]) => [x + a, y + b]), c, { kontur: k, ordnung: o }); g.add(f); return f; };
  const E = (cx, cy, rx, ry, r, c, o, k = 3, n = 26) => F(_ell(cx, cy, rx, ry, r, n), c, o, k);
  const FELL = 0x5a3f2c, DUNKEL = 0x3e2a1e, HELL = 0x7a5a40, HORN = 0xe8dcc0, HUF = 0x1e1612;
  E(40, 14, 470, 26, 0, 0x3a4a2a, -1, 0);                                                          // Schatten im Gras
  F([[330, 190], [372, 150], [420, 60], [436, 62], [392, 160], [346, 210]], DUNKEL, 0, 2.4); E(430, 46, 28, 18, 0.4, HUF, 0.5, 2);   // Schwanz mit Quaste
  F([[215, 300], [268, 318], [330, 300], [322, 260], [240, 252]], DUNKEL, 0.6, 2.4);                // Hinterbacke hinten
  for (const [a, e, o] of [[[-240, 92], [-340, 20], 1], [[-150, 76], [-212, 8], 3], [[150, 76], [88, 8], 3], [[250, 96], [200, 12], 1]]) {   // Beine, zur Kamera gestreckt
    const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), n = [-dy / l * 26, dx / l * 26];
    F([[a[0] + n[0], a[1] + n[1]], [a[0] - n[0], a[1] - n[1]], [e[0] - n[0] * 0.7, e[1] - n[1] * 0.7], [e[0] + n[0] * 0.7, e[1] + n[1] * 0.7]], o === 1 ? DUNKEL : FELL, o, 3);
    E(e[0], e[1], 30, 17, Math.atan2(dy, dx), HUF, o + 0.4, 2.4, 14);
  }
  E(0, 170, 335, 150, 0, FELL, 2);                                                                  // Rumpf
  E(40, 96, 215, 54, 0.04, HELL, 2.6, 0);                                                           // heller Bauch
  E(-165, 262, 172, 96, 0.08, DUNKEL, 2.4);                                                         // Buckel
  for (let i = 0; i < 7; i++) F([[-300 + i * 44, 300 + 18 * Math.sin(i)], [-282 + i * 44, 352 + 14 * Math.sin(i * 2)], [-262 + i * 44, 304 + 18 * Math.sin(i + 1)]], DUNKEL, 2.5, 2);   // Fellzotteln
  F([[-330, 196], [-318, 276], [-262, 330], [-222, 322], [-272, 290], [-290, 246], [-296, 192]], HORN, 3, 2.6);   // fernes Horn
  E(-392, 122, 122, 100, 0.35, FELL, 4);                                                            // Kopf
  E(-330, 168, 40, 20, -0.5, DUNKEL, 4.6, 2.4, 14);                                                 // Ohr
  E(-476, 74, 74, 56, 0.25, HELL, 5, 2.6);                                                          // Maul
  E(-512, 86, 9, 6, 0.3, HUF, 5.6, 0, 8); E(-486, 96, 9, 6, 0.3, HUF, 5.6, 0, 8);                   // Nüstern
  F([[-500, 50], [-524, 14], [-498, 2], [-474, 40]], 0xe88a90, 4.8, 2.2);                           // Zunge hängt heraus
  F([[-432, 150], [-396, 140], [-394, 132], [-432, 142]], HUF, 5.6, 0); F([[-424, 160], [-404, 126], [-398, 130], [-418, 164]], HUF, 5.6, 0);   // Auge: Kreuz
  F([[-404, 196], [-452, 262], [-524, 296], [-566, 272], [-508, 262], [-458, 226], [-424, 180]], HORN, 6, 2.6);   // nahes Horn
  for (let i = 0; i < 4; i++) F([[-120 + i * 90, 150 - 10 * i], [-96 + i * 90, 190 - 10 * i], [-74 + i * 90, 150 - 10 * i]], DUNKEL, 2.8, 0);     // Fellstriche
  const fl = []; for (let i = 0; i < 4; i++) { const m = _form(stil, _ell(0, 0, 5, 3.5, 0, 8), 0x15121a, { kontur: 0, ordnung: 9 }); g.add(m); fl.push(m); }
  return { x, sitzY: y + 300, fussY: y + 95, zeichne(t) { fl.forEach((m, i) => m.position.set(x + 20 + 140 * Math.sin(t * (3.1 + i * 0.7) + i * 1.9) + 40 * Math.sin(t * 9 + i), y + 370 + 70 * Math.sin(t * (2.3 + i * 0.5) + i * 2.4) + 20 * Math.sin(t * 11 + i), 0)); } };
}

/** Sake-Schale (flach, rot lackiert, goldener Rand, kleiner Fuß). Gruppen-Ursprung = Fuß der Schale, Mitte. userData.fuell = Sake. */
export function schaleForm(THREE, g, stil) {
  const h = new THREE.Group(); g.add(h); h.renderOrder = g.renderOrder;
  h.add(_form(stil, [[-13, 0], [13, 0], [15, 7], [-15, 7]], 0x7a1418, { kontur: 1.6, ordnung: 1 }));                                   // Fuß
  h.add(_form(stil, [[-44, 26], [-36, 14], [-22, 7], [22, 7], [36, 14], [44, 26]], 0xc8262a, { kontur: 2, ordnung: 2 }));              // Schale
  h.add(_form(stil, [[-30, 20], [-22, 12], [-8, 10], [-12, 16]], 0xf08078, { kontur: 0, ordnung: 3 }));                                // Glanz
  h.add(_form(stil, _ell(0, 26, 44, 7, 0, 22), 0xe8c050, { kontur: 1.6, ordnung: 3 }));                                                // goldener Rand
  h.add(_form(stil, _ell(0, 26, 39, 5, 0, 20), 0x8a1c20, { kontur: 0, ordnung: 4 }));                                                  // innen
  const fuell = _form(stil, _ell(0, 26, 34, 4, 0, 18), 0xf4eedc, { kontur: 0, ordnung: 5 }); h.add(fuell);
  h.userData.fuell = fuell; fuell.visible = false;
  return h;
}

/** Flamme (kleiner Feuerzipfel) – Gruppe an Ort, flackert. */
export function flammeForm(THREE, g, stil, n = 6) {
  const fs = [];
  for (let i = 0; i < n; i++) {
    const h = new THREE.Group(); g.add(h); h.renderOrder = g.renderOrder;
    h.add(_form(stil, [[-30, 0], [-34, 50], [-10, 110], [8, 150], [24, 100], [34, 50], [30, 0]], 0xe8501c, { kontur: 0, ordnung: 4 }));
    h.add(_form(stil, [[-18, 0], [-18, 40], [0, 90], [18, 40], [18, 0]], 0xf89a22, { kontur: 0, ordnung: 5 }));
    h.add(_form(stil, [[-9, 0], [0, 50], [9, 0]], 0xffe060, { kontur: 0, ordnung: 6 }));
    fs.push(h);
  }
  return { fs, zeichne(t, k, mitte, breite = 300, hoch = 1) {
    fs.forEach((h, i) => { h.visible = k > 0.02; const ph = t * (9 + i) + i * 2.1; h.position.set(mitte[0] + (i / (n - 1) - 0.5) * breite, mitte[1] + 6 * Math.sin(ph), 0); h.scale.set(0.9 + 0.2 * Math.sin(ph * 1.3), k * hoch * (0.8 + 0.35 * Math.sin(ph)), 1); });
  } };
}

import { setzeEbene as _setzeEbene } from './hilf_plus.js';
/** Schiff/Ding aus schiffe_plus/dinge_plus auf die Bühne (eigene Kopie von hilf_GH.stelle). */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); _setzeEbene(s, ebene);
  Object.assign(s.zustand, zustand); s.aktualisiere();
  return s;
}

// ---------------------------------------------------------------------------------------------------------------------------------
//  Runde 3: Kamera bleibt in der Welt, Zappeln, Katana, Schwert im Boden, Strudel und Boot von oben, Grasbuckel
// ---------------------------------------------------------------------------------------------------------------------------------
import { kamera as _kamera } from './hilf_plus.js';
import { strich as _strich, chaikin as _chaikin } from '../flach2d/form2d.js';

/** kamera() aus hilf_plus, danach wird der Bildausschnitt in den Ort geschoben (nie Papier am Rand): ort.bereich = [x0, y0, x1, y1]. */
export function kamOrt(b, t, liste, ort, rand = 24) {
  const i = _kamera(b, t, liste.slice().sort((a, c) => a.t - c.t)), k = b.kamera, B = ort?.bereich;
  if (!B || !k) return i;
  const [x0, y0, x1, y1] = B;
  k.zoom = Math.max(k.zoom, 1080 / (x1 - x0 - 2 * rand), 1920 / (y1 - y0 - 2 * rand));
  const hw = 540 / k.zoom, hh = 960 / k.zoom;
  k.x = klemme(k.x, x0 + hw + rand, x1 - hw - rand); k.y = klemme(k.y, y0 + hh + rand, y1 - hh - rand);
  return i;
}

/** Arme und Beine zappeln (Kind fliegt durch die Luft). Nach ruhe(), vor fertig(). */
export function zappeln(kind, t, { staerke = 1, seed = 0 } = {}) {
  const M = masse(kind), f = M.f, a = t * 11 + seed;
  strampeln(kind, t, { staerke, seed });
  for (const [X, ph] of [['L', 1.2], ['R', 3.9]]) {
    const sg = X === 'L' ? 1 : -1, sch = kind.punkte()['oberarm_' + X].p, s = Math.sin(a * 0.8 + ph), c = Math.cos(a * 0.8 + ph);
    armZu(kind, X, [sch[0] + sg * (170 + 80 * s * staerke) * f, sch[1] + 90 * f + 130 * c * staerke * f], null, 1);
    kind.zustand.hand[X] = 'offen'; kind.zustand.arm[X] = 'vor';
  }
}

/** Katana in der Scheide (Griff mit Wicklung, Stichblatt, leicht gebogene Scheide, Endkappe). Ursprung = Stichblatt, Scheide zeigt nach +y. laenge in px. */
export function katanaForm(THREE, g, stil, { scheide = 0x24242b, griff = 0x24242b, laenge = 380 } = {}) {
  const h = new THREE.Group(); g.add(h); h.renderOrder = g.renderOrder;
  const bog = (y) => 16 * (y / laenge) ** 2, L = [], R = [];
  for (let i = 0; i <= 8; i++) { const y = (i / 8) * laenge, w = 8.5 - 2 * (i / 8); L.push([bog(y) - w, y]); R.push([bog(y) + w, y]); }
  h.add(_form(stil, [...L, ...R.reverse()], scheide, { kontur: 2, ordnung: 1 }));
  h.add(_form(stil, [[bog(laenge) - 7, laenge - 26], [bog(laenge) + 7, laenge - 26], [bog(laenge) + 6, laenge + 4], [bog(laenge) - 5, laenge + 4]], 0xc8a050, { kontur: 1.4, ordnung: 2 }));   // Endkappe
  h.add(_form(stil, [[-5, 70], [4, 70], [5, 96], [-4, 96]], 0xc8a050, { kontur: 0, ordnung: 2 }));                                       // Band an der Scheide
  h.add(_form(stil, [[-8, -118], [8, -118], [9, -6], [-9, -6]], griff, { kontur: 2, ordnung: 1 }));                                      // Griff
  for (let i = 0; i < 5; i++) h.add(_form(stil, [[0, -104 + i * 21], [7, -94 + i * 21], [0, -84 + i * 21], [-7, -94 + i * 21]], 0xe8dcc0, { kontur: 0, ordnung: 2 }));   // Rauten der Wicklung
  h.add(_form(stil, [[-9, -124], [9, -124], [8, -116], [-8, -116]], 0xc8a050, { kontur: 1.2, ordnung: 2 }));                             // Knauf
  h.add(_form(stil, _ell(0, -2, 19, 7, 0, 16), 0xc8a050, { kontur: 1.8, ordnung: 3 }));                                                  // Stichblatt
  return h;
}

/** Blankes Katana, das im Boden steckt: Ursprung = Stelle im Boden; Klinge nach oben, darüber Stichblatt und Griff; Risse und Staub am Boden. zeichne(k) k = 0…1 eingeschlagen. */
export function schwertBoden(THREE, g, stil) {
  const h = new THREE.Group(), kl = new THREE.Group(); g.add(h); h.add(kl); h.renderOrder = kl.renderOrder = g.renderOrder;
  kl.add(_form(stil, [[-9, -40], [9, -40], [11, 250], [-7, 250]], 0xe4ebf2, { kontur: 2, ordnung: 2 }));
  kl.add(_form(stil, [[-4, -30], [0, -30], [2, 246], [-2, 246]], 0xffffff, { kontur: 0, ordnung: 3 }));
  kl.add(_form(stil, _ell(2, 254, 22, 8, 0, 16), 0xc8a050, { kontur: 1.8, ordnung: 4 }));
  kl.add(_form(stil, [[-7, 260], [11, 260], [12, 372], [-6, 372]], 0xf2f0e8, { kontur: 2, ordnung: 3 }));
  for (let i = 0; i < 5; i++) kl.add(_form(stil, [[3, 272 + i * 20], [10, 282 + i * 20], [3, 292 + i * 20], [-4, 282 + i * 20]], 0x24242b, { kontur: 0, ordnung: 4 }));
  kl.add(_form(stil, [[-7, 372], [12, 372], [11, 382], [-6, 382]], 0xc8a050, { kontur: 1.2, ordnung: 4 }));
  const risse = [[-90, -6, -0.2], [70, -10, 0.25], [-40, -22, -0.9], [36, -24, 0.8], [0, -30, 0]].map(([dx, dy]) => { const r = _form(stil, _strich([[0, 0], [dx * 0.45, dy * 0.6 + 4], [dx, dy]], 5), 0x2a2018, { kontur: 0, ordnung: 1 }); h.add(r); return r; });
  const staub = [-1, 1, -0.4, 0.5].map((s) => { const m = _form(stil, _ell(0, 0, 34, 24, 0, 14), 0xd8c8a8, { kontur: 1.2, ordnung: 5, alpha: 0.9 }); h.add(m); m.userData.s = s; return m; });
  return { gruppe: h, zeichne(t, t0) {
    const u = klemme((t - t0) / 0.14), n = t - t0 - 0.14; h.visible = t >= t0;
    kl.position.y = 380 * (1 - u) * (1 - u); kl.rotation.z = 0.12 + (n > 0 ? 0.05 * Math.sin(n * 40) * Math.exp(-n * 7) : 0);
    risse.forEach((r) => { r.visible = n > 0; });
    staub.forEach((m) => { const v = klemme(n / 0.7); m.visible = n > 0 && v < 1; m.position.set(m.userData.s * (30 + 120 * v), 14 + 60 * v * (1 - v) * 2, 0); m.scale.setScalar(0.5 + 1.2 * v); });
  } };
}

/** Strudel von oben: dunkler Schlund, Schaum-Spiralen drehen sich. Gruppe im Ursprung = Mitte. zeichne(t). */
export function strudelOben(THREE, g, stil, R = 560) {
  const h = new THREE.Group(); g.add(h); h.renderOrder = g.renderOrder;
  [[R, 0x3c82b8], [R * 0.78, 0x2f6ea6], [R * 0.56, 0x245a90], [R * 0.34, 0x1a4474], [R * 0.16, 0x0f2c52]].forEach(([r, c], i) => h.add(_form(stil, _ell(0, 0, r, r, 0, 44), c, { kontur: 0, ordnung: i })));
  const arme = new THREE.Group(); h.add(arme);
  for (let a = 0; a < 5; a++) {
    const pl = []; for (let i = 0; i <= 22; i++) { const u = i / 22, r = R * (0.1 + 0.88 * u), w = a * 1.2566 + 3.6 * u; pl.push([r * Math.cos(w), r * Math.sin(w)]); }
    arme.add(_form(stil, _strich(pl, a % 2 ? 12 : 20), a % 2 ? 0xcfe8f6 : 0xffffff, { kontur: 0, ordnung: 6, alpha: 0.92 }));
  }
  h.add(_form(stil, _ell(0, 0, R * 0.07, R * 0.07, 0, 20), 0x081a36, { kontur: 0, ordnung: 8 }));
  return { gruppe: h, zeichne(t) { arme.rotation.z = -t * 2.6; } };
}

/** Ruderboot von oben mit Ruffy (Strohhut, rote Weste, Arme an den Bordwänden). Ursprung = Bootsmitte, Bug zeigt nach +x. */
export function bootOben(THREE, g, stil) {
  const h = new THREE.Group(); g.add(h); h.renderOrder = g.renderOrder;
  const rumpf = _chaikin([[-150, 0], [-130, 52], [-40, 70], [70, 60], [150, 22], [176, 0], [150, -22], [70, -60], [-40, -70], [-130, -52]], 2);
  h.add(_form(stil, rumpf, 0x9a6a38, { kontur: 3, ordnung: 1 }));
  h.add(_form(stil, rumpf.map(([x, y]) => [x * 0.84, y * 0.76]), 0x6a4826, { kontur: 1.6, ordnung: 2 }));
  for (const x of [-84, 70]) h.add(_form(stil, [[x - 12, -50], [x + 12, -50], [x + 12, 50], [x - 12, 50]], 0xb88a50, { kontur: 1.6, ordnung: 3 }));   // Ruderbänke
  for (const s of [-1, 1]) {                                                                                                               // Arme klammern sich an die Bordwand
    h.add(_form(stil, _strich([[-6, s * 26], [4, s * 46], [10, s * 62]], 17), 0xf3c69c, { kontur: 2, ordnung: 4 }));
    h.add(_form(stil, _ell(10, s * 64, 12, 10, 0, 12), 0xf3c69c, { kontur: 2, ordnung: 5 }));
  }
  h.add(_form(stil, _ell(-6, 0, 30, 34, 0, 18), 0xd62b2b, { kontur: 2.4, ordnung: 5 }));                                                   // Weste (Schultern)
  h.add(_form(stil, _ell(-4, 0, 44, 44, 0, 26), 0xf2cd5e, { kontur: 2.6, ordnung: 6 }));                                                   // Strohhut
  h.add(_form(stil, _ell(-4, 0, 25, 25, 0, 20), 0xc9222b, { kontur: 0, ordnung: 7 })); h.add(_form(stil, _ell(-4, 0, 20, 20, 0, 20), 0xf7dc7c, { kontur: 1.4, ordnung: 8 }));
  return h;
}

/** Grasbuckel als Sitz (statt Kiste): Oberkante bei y = hoehe. Ursprung = Mitte am Boden. */
export function grasBuckel(g, stil, breite = 280, hoehe = 120) {
  const w = breite / 2;
  g.add(_form(stil, _chaikin([[-w, 0], [-w * 0.86, hoehe * 0.62], [-w * 0.5, hoehe], [w * 0.5, hoehe], [w * 0.86, hoehe * 0.62], [w, 0]], 2), 0x6a5148, { kontur: 3, ordnung: 0 }));
  g.add(_form(stil, _chaikin([[-w * 0.9, hoehe * 0.6], [-w * 0.5, hoehe + 4], [w * 0.5, hoehe + 4], [w * 0.9, hoehe * 0.6], [w * 0.5, hoehe * 0.74], [-w * 0.5, hoehe * 0.74]], 2), 0x6f8a4a, { kontur: 0, ordnung: 1 }));
  for (let i = 0; i < 7; i++) g.add(_form(stil, [[-w * 0.6 + i * w * 0.2 - 6, hoehe - 2], [-w * 0.6 + i * w * 0.2, hoehe + 26 + 8 * Math.sin(i * 2.1)], [-w * 0.6 + i * w * 0.2 + 6, hoehe - 2]], i % 2 ? 0x5c7a3e : 0x86a25a, { kontur: 0, ordnung: 2 }));
}

// ---------------------------------------------------------------------------------------------------------------------------------
//  Endfix (25.12.): Kinder ohne Blessuren
// ---------------------------------------------------------------------------------------------------------------------------------
/** Kind-Figur ohne Kratzer, Schrammen, Flecken auf der Haut und ohne rote Brauen-Narbe (Ace): die Figur zeichnet diese Striche einfach nicht mehr.
 *  Ruffys verheilte Narbe unter dem Auge, die Pflaster und der Dreck auf dem Hemd bleiben. Greift nur an dieser einen Figur (ihr eigener Zeichner). */
export function ohneBlessuren(fig) {
  const T = fig?.zeichner, F = fig?.farben ?? {};
  if (!T || T.__sauber) return fig;
  T.__sauber = true;
  const weg = new Set([F.schramme, 0xa8504a].filter((c) => c != null)), dreck = F.dreck, hemdFarbe = F.tank;
  const linie = T.linie, clip = T.clip, form = T.form, beginne = T.beginne;
  let hemd = -1;
  T.beginne = function () { hemd = -1; return beginne.call(this); };
  T.form = function (polys, f, o) { const r = form.call(this, polys, f, o); if (hemdFarbe != null && f?.h === hemdFarbe) hemd = r; else if (r === hemd) hemd = -1; return r; };
  T.linie = function (pts, w, farbe, o) { if (weg.has(farbe)) return null; return linie.call(this, pts, w, farbe, o); };
  T.clip = function (ref, pts, farbe, o) { if (dreck != null && farbe === dreck && ref !== hemd) return null; return clip.call(this, ref, pts, farbe, o); };
  fig.aktualisiere();
  return fig;
}
