// o1_teile.js – gemeinsame Bauteile der Orte von Agent o1 (ruffyleben01): Hintergrund-Leute mit Rolle und Ziel, Giebelhaus,
// Windmühle (Flügel drehen), Segelboot, Planken, Steg-Pfähle. Alles im Maler-Muster von bau_ort.js (Kontur, Comic-Schatten).
import { mische, dunkler, heller, R, zufall, klemme } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const mod = (a, n) => ((a % n) + n) % n;
const sm = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
const rot = (pts, w, cx = 0, cy = 0) => { const c = Math.cos(w), s = Math.sin(w); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export { mod, sm, rot };

/**
 * Hintergrund-Mensch mit Rolle und Ziel (einfache kleine Figur aus Gliedern, nur aus t gerechnet).
 * (x, y) = Fußpunkt, h = Körperhöhe. o: tun, haut, hemd, hose, haar, hut, phase, tempo, weg (Gehstrecke), last, ziel
 *   tun: 'stehen' | 'gehen' | 'tragen' (geht mit Last auf der Schulter) | 'waesche' (hängt Wäsche auf) | 'angeln' | 'hammer' | 'fegen' |
 *        'winken' | 'zechen' (hebt den Krug, trinkt) | 'spaehen' (Hand über den Augen) | 'ducken' (hockt sich hin und steht wieder auf)
 *   last: 'kiste' | 'fass' | 'sack' | 'netz' | 'eimer' (nur bei tragen/gehen)
 */
export function mann(ort, s, x, y, h, o = {}) {
  const kw = o.kontur ?? 2, haut = o.haut ?? 0xe8b48a, hemd = o.hemd ?? 0xf2efe6, hose = o.hose ?? 0x3d4660, ph = o.phase ?? 0, tun = o.tun ?? 'stehen';
  const k = s.knoten(), rumpf = s.knoten(k), mo = { kontur: kw, dunst: o.dunst };
  const glied = (eltern, px, py, len, w, hex, zusatz) => {
    const g = s.knoten(eltern); g.position.set(px, py, 0);
    const m = s.maler({ ...mo, eltern: g });
    m.teil([[-w / 2, 0], [w / 2, 0], [w * 0.4, -len], [-w * 0.4, -len]], hex, { glatt: 1 });
    if (zusatz) zusatz(m, len);
    return g;
  };
  const bl = h * 0.46, al = h * 0.36;
  const fuss = (m, l) => m.rechteck(-h * 0.06, -l - h * 0.02, h * 0.14, h * 0.045, 0x3a2e28, { kontur: kw * 0.7 });
  const beinL = glied(k, -h * 0.06, bl, bl, h * 0.11, hose, fuss);
  const beinR = glied(k, h * 0.06, bl, bl, h * 0.11, hose, fuss);
  rumpf.position.set(0, bl, 0);
  const armH = glied(rumpf, h * 0.09, h * 0.33, al, h * 0.085, dunkler(hemd, 0.12), (m, l) => m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 }));
  const mr = s.maler({ ...mo, eltern: rumpf });
  mr.teil([[-h * 0.13, -h * 0.02], [h * 0.13, -h * 0.02], [h * 0.15, h * 0.36], [-h * 0.15, h * 0.36]], hemd, { glatt: 1, schatten: h * 0.02, schraffur: false });
  if (o.weste) mr.teil([[-h * 0.13, -h * 0.02], [-h * 0.02, -h * 0.02], [-h * 0.02, h * 0.34], [-h * 0.14, h * 0.34]], o.weste, { kontur: kw * 0.6 });
  if (o.frau) {                                                                                       // lange Haare (offen, über die Schultern) + Rock
    mr.teil([[-h * 0.11, h * 0.5], [h * 0.11, h * 0.5], [h * 0.14, h * 0.3], [h * 0.1, h * 0.2], [-h * 0.1, h * 0.2], [-h * 0.14, h * 0.3]], o.haar ?? 0x4a2a1a, { kontur: kw, glatt: 1 });
    mr.teil([[-h * 0.15, h * 0.02], [h * 0.15, h * 0.02], [h * 0.22, -bl * 0.78], [-h * 0.22, -bl * 0.78]], o.rock ?? 0x8a4a5a, { kontur: kw, schatten: h * 0.02, schraffur: false });
  }
  mr.kreis(0, h * 0.47, h * 0.095, haut, { n: 14 });
  if (o.frau) mr.teil([[-h * 0.1, h * 0.5], [-h * 0.09, h * 0.56], [0, h * 0.58], [h * 0.09, h * 0.56], [h * 0.1, h * 0.5], [h * 0.05, h * 0.53], [-h * 0.05, h * 0.53]], o.haar ?? 0x4a2a1a, { kontur: kw * 0.7 });
  mr.flach(ellipse(h * 0.03, h * 0.475, h * 0.012, h * 0.012, 0, 6), 0x15121a);
  if (o.hut) mr.teil([[-h * 0.22, h * 0.5], [-h * 0.06, h * 0.6], [0, h * 0.64], [h * 0.06, h * 0.6], [h * 0.22, h * 0.5]], o.hut, {});
  else if (!o.frau) mr.teil(ellipse(0, h * 0.52, h * 0.105, h * 0.07, 0, 12), o.haar ?? 0x2a2420, { kontur: kw * 0.7 });
  // Last (hängt am Rumpf-Knoten, über der Schulter) bzw. Gerät in der Hand
  const lastK = s.knoten(rumpf); lastK.visible = false;
  if (o.last) {
    const ml = s.maler({ ...mo, eltern: lastK });
    if (o.last === 'kiste') { ml.rechteck(-h * 0.14, 0, h * 0.28, h * 0.2, 0xb48a5a, { kontur: kw, schatten: 2, schraffur: false }); ml.linie([[-h * 0.14, h * 0.1], [h * 0.14, h * 0.1]], kw, 0x7a5a38); }
    else if (o.last === 'fass') { ml.teil([[-h * 0.1, 0], [h * 0.1, 0], [h * 0.12, h * 0.11], [h * 0.1, h * 0.22], [-h * 0.1, h * 0.22], [-h * 0.12, h * 0.11]], 0x9a6f48, { kontur: kw }); ml.linie([[-h * 0.11, h * 0.05], [h * 0.11, h * 0.05]], kw, 0x5b5f68); ml.linie([[-h * 0.11, h * 0.17], [h * 0.11, h * 0.17]], kw, 0x5b5f68); }
    else if (o.last === 'sack') ml.teil(ellipse(0, h * 0.1, h * 0.14, h * 0.11, 0, 14), 0xd8c898, { kontur: kw, schatten: 2, schraffur: false });
    else if (o.last === 'netz') { ml.teil(ellipse(0, h * 0.09, h * 0.18, h * 0.1, 0, 14), 0x8a7a58, { kontur: kw }); for (let i = -2; i <= 2; i++) ml.linie([[i * h * 0.06, 0], [i * h * 0.06, h * 0.18]], kw * 0.5, 0x4a3e28); }
    else if (o.last === 'eimer') { ml.teil([[-h * 0.06, 0], [h * 0.06, 0], [h * 0.08, h * 0.12], [-h * 0.08, h * 0.12]], 0x8a8e96, { kontur: kw }); }
  }
  let geraet = null;
  const armV = glied(rumpf, -h * 0.09, h * 0.33, al, h * 0.085, hemd, (m, l) => {
    m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 });
    if (tun === 'angeln') { m.linie([[0, -l], [-h * 0.55, -l + h * 0.45]], h * 0.02, 0x6a4a30); }
    if (tun === 'hammer') { m.linie([[0, -l], [0, -l + h * 0.28]], h * 0.03, 0x6a4a30); m.rechteck(-h * 0.07, -l + h * 0.26, h * 0.14, h * 0.07, 0x6a6e78, { kontur: kw * 0.7 }); }
    if (tun === 'fegen') { m.linie([[0, -l + h * 0.1], [0, -l - h * 0.55]], h * 0.03, 0x6a4a30); m.teil([[-h * 0.08, -l - h * 0.55], [h * 0.08, -l - h * 0.55], [h * 0.11, -l - h * 0.7], [-h * 0.11, -l - h * 0.7]], 0xc8a85a, { kontur: kw * 0.7 }); }
    if (tun === 'zechen') { m.teil([[-h * 0.035, -l], [h * 0.035, -l], [h * 0.03, -l + h * 0.09], [-h * 0.03, -l + h * 0.09]], 0xe0c27a, { kontur: kw * 0.6 }); }
    if (tun === 'waesche') { m.rechteck(-h * 0.06, -l - h * 0.02, h * 0.12, h * 0.16, 0xffffff, { kontur: kw * 0.6 }); }
  });
  ort.jeBild((t) => {
    const a = t * (o.tempo ?? 1) + ph;
    let px = x, py = y, rz = 0;
    lastK.visible = false;
    if (tun === 'hammer') {
      const u = Math.max(0, Math.sin(a * 2.4));
      rumpf.rotation.z = 0.12 + 0.1 * (1 - u); armV.rotation.z = -0.6 - 1.7 * u; armH.rotation.z = -0.2 - 0.5 * u; beinL.rotation.z = -0.12; beinR.rotation.z = 0.14;
    } else if (tun === 'gehen' || tun === 'tragen') {
      const weg = o.weg ?? 200, per = (weg * 2) / (h * 0.75), q = mod(a / per, 1), hin = q < 0.5, u = hin ? q * 2 : 2 - q * 2;
      px = x + (u - 0.5) * weg; k.scale.x = hin ? 1 : -1;
      const sw = Math.sin(u * weg / (h * 0.26) * Math.PI);
      beinL.rotation.z = sw * 0.5; beinR.rotation.z = -sw * 0.5;
      py = y + Math.abs(Math.cos(u * weg / (h * 0.26) * Math.PI)) * h * 0.02; rumpf.rotation.z = -0.04;
      if (tun === 'tragen' || o.last) { armV.rotation.z = 2.55; armH.rotation.z = 2.4 + sw * 0.05; lastK.visible = !!o.last; lastK.position.set(h * 0.02, h * 0.34, 0); lastK.scale.x = 1; }
      else { armV.rotation.z = -sw * 0.45; armH.rotation.z = sw * 0.45; }
    } else if (tun === 'fegen') {
      const u = Math.sin(a * 2.6);
      rumpf.rotation.z = 0.18; armV.rotation.z = -0.35 + u * 0.4; armH.rotation.z = -0.15 + u * 0.3; beinL.rotation.z = -0.1; beinR.rotation.z = 0.1;
    } else if (tun === 'waesche') {
      const u = Math.sin(a * 1.6);
      armV.rotation.z = 2.6 + 0.25 * u; armH.rotation.z = 2.5 - 0.25 * u; rumpf.rotation.z = 0.05 * u; beinL.rotation.z = -0.05; beinR.rotation.z = 0.05;
    } else if (tun === 'angeln') {
      const u = Math.sin(a * 0.7);
      armV.rotation.z = -1.2 + 0.1 * u; armH.rotation.z = -0.9; rumpf.rotation.z = -0.08 + 0.03 * u; beinL.rotation.z = -0.1; beinR.rotation.z = 0.12;
    } else if (tun === 'winken') {
      armV.rotation.z = 2.7 + 0.45 * Math.sin(a * 6); armH.rotation.z = 0.05; rumpf.rotation.z = Math.sin(a * 1.4) * 0.03; beinL.rotation.z = -0.05; beinR.rotation.z = 0.05;
    } else if (tun === 'zechen') {
      const q = mod(a / 5, 1), u = sm(Math.min(1, q / 0.1)) * (1 - sm((q - 0.55) / 0.1)) * (q < 0.65 ? 1 : 0);
      armV.rotation.z = -0.2 + 2.5 * u; armH.rotation.z = 0.05; rumpf.rotation.z = -0.05 * u; beinL.rotation.z = -0.05; beinR.rotation.z = 0.05;
    } else if (tun === 'spaehen') {
      const u = 0.5 + 0.5 * Math.sin(a * 0.5);
      armV.rotation.z = 2.3; armH.rotation.z = 0.1; rumpf.rotation.z = -0.04 + 0.03 * u; beinL.rotation.z = -0.08; beinR.rotation.z = 0.1;
    } else if (tun === 'ducken') {
      const u = sm(Math.sin(a * 1.1) * 1.4 + 0.2); py = y - u * h * 0.2; rumpf.rotation.z = 0.35 * u; beinL.rotation.z = -0.6 * u; beinR.rotation.z = 0.6 * u; armV.rotation.z = 0.9 * u; armH.rotation.z = -0.6 * u;
    } else { rumpf.rotation.z = Math.sin(a * 0.8) * 0.03; armV.rotation.z = Math.sin(a * 0.8) * 0.08; armH.rotation.z = -Math.sin(a * 0.8) * 0.08; beinL.rotation.z = 0; beinR.rotation.z = 0; }
    if (o.spiegel && tun !== 'gehen' && tun !== 'tragen') k.scale.x = -1;
    k.position.set(px, py, 0);
  });
  return k;
}

/**
 * Giebelhaus von vorn (Fuschia, Dorfplatz …): Steinsockel, Putzwand, Tür mit Klinke, Fenster mit Rahmen/Läden, Giebeldach mit Ziegelreihen und Kamin.
 * (x, y) = Mitte der Bodenkante. o: wand, holz, dach, tuer (−1…1 | null), fenster ([Lagen]), licht (Fensterfarbe), laden (Farbe), blumen (Farbe), kontur, dachH, kamin (true)
 * Rückgabe { tuer: [x, y], dach: [x, y], fenster: [[x,y]…] }
 */
export function giebelhaus(m, x, y, b, h, o = {}) {
  const wand = o.wand ?? 0xefe2c4, holz = o.holz ?? 0x7a5a42, dach = o.dach ?? 0xb4553f, kw = o.kontur ?? m.kontur, fen = o.licht ?? 0xaedaf0;
  const p = Math.max(5, b * 0.03), dh = o.dachH ?? Math.max(120, b * 0.42), erg = { fenster: [] };
  m.rechteck(x - b / 2 - p, y, b + 2 * p, h * 0.09, 0x9a968c, { kontur: kw });                                   // Sockel
  for (let i = 0; i < Math.round(b / 70); i++) m.linie([[x - b / 2 + 40 + i * 70, y + 4], [x - b / 2 + 40 + i * 70, y + h * 0.09 - 3]], kw * 0.35, 0x6e6a62);
  const y0 = y + h * 0.09;
  m.rechteck(x - b / 2, y0, b, h * 0.91, wand, { kontur: kw, schatten: b * 0.03, schraffur: b * 0.07 });
  m.flach(R(x - b / 2, y + h * 0.82, x + b / 2, y + h), dunkler(wand, 0.28));
  m.flach(R(x - b / 2, y + h * 0.7, x + b / 2, y + h * 0.82), dunkler(wand, 0.4), { art: 2 });
  if (o.fachwerk) for (const u of [-0.34, 0.0, 0.34]) m.rechteck(x + u * b - p * 0.6, y0, p * 1.2, h * 0.91, holz, { kontur: kw * 0.5 });
  const tw = Math.min(b * 0.24, h * 0.34), th = h * 0.62;
  if (o.tuer !== null) {
    const tx = x + (o.tuer ?? 0) * (b / 2 - tw / 2 - p * 3);
    m.rechteck(tx - tw / 2 - p * 0.7, y0, tw + p * 1.4, th + p * 0.8, dunkler(holz, 0.1), { kontur: kw });
    m.rechteck(tx - tw / 2, y0, tw, th, holz, { kontur: kw * 0.6, schatten: 3, schraffur: false });
    for (let i = 1; i < 4; i++) m.linie([[tx - tw / 2 + (tw * i) / 4, y0 + 3], [tx - tw / 2 + (tw * i) / 4, y0 + th - 3]], kw * 0.4, dunkler(holz, 0.5));
    m.linie([[tx - tw / 2, y0 + th * 0.12], [tx + tw / 2, y0 + th * 0.12]], kw * 0.8, 0x4a4e58); m.linie([[tx - tw / 2, y0 + th * 0.82], [tx + tw / 2, y0 + th * 0.82]], kw * 0.8, 0x4a4e58);
    m.kreis(tx + tw * 0.32, y0 + th * 0.48, Math.max(4, tw * 0.05), 0xe8c45a, { kontur: kw * 0.5, n: 10 });
    m.rechteck(tx + tw * 0.3, y0 + th * 0.4, tw * 0.03 + 3, th * 0.09, 0xe8c45a, { kontur: kw * 0.4 });           // Klinke
    m.rechteck(tx - tw * 0.7, y, tw * 1.4, h * 0.05, 0x8a867c, { kontur: kw * 0.7 });                                // Stufe
    erg.tuer = [tx, y0];
  }
  for (const f of o.fenster ?? [0.6]) {
    const fw = b * 0.17, fh = h * 0.27, fx = x + f * (b / 2 - fw / 2 - p * 3), fy = y + h * 0.4;
    if (o.laden) for (const s of [-1, 1]) m.rechteck(fx + s * (fw / 2 + fw * 0.2) - fw * 0.2, fy, fw * 0.4, fh, o.laden, { kontur: kw * 0.7, schatten: 2, schraffur: false });
    m.rechteck(fx - fw / 2 - p * 0.5, fy - p * 0.5, fw + p, fh + p, holz, { kontur: kw });
    m.rechteck(fx - fw / 2, fy, fw, fh, fen, { kontur: kw * 0.5 });
    m.flach([[fx - fw / 2, fy + fh * 0.62], [fx - fw * 0.1, fy + fh], [fx - fw / 2, fy + fh]], 0xffffff, { alpha: 0.35 });
    m.linie([[fx, fy], [fx, fy + fh]], kw * 0.8, holz); m.linie([[fx - fw / 2, fy + fh / 2], [fx + fw / 2, fy + fh / 2]], kw * 0.8, holz);
    m.rechteck(fx - fw / 2 - p, fy - p * 1.6, fw + 2 * p, p * 1.1, 0x9a968c, { kontur: kw * 0.6 });                // Fensterbank
    if (o.blumen) { m.rechteck(fx - fw / 2 - p, fy - p * 3.4, fw + 2 * p, p * 1.8, 0x7a5a42, { kontur: kw * 0.6 }); for (let i = 0; i < 4; i++) m.kreis(fx - fw * 0.4 + i * fw * 0.27, fy - p * 4.4, p * 1.3, i % 2 ? o.blumen : 0xf2e8a0, { kontur: kw * 0.4, n: 8 }); }
    erg.fenster.push([fx, fy + fh / 2]);
  }
  // Giebeldach (von der Seite als Trapez, Ziegelreihen), Kamin
  const ue = b * 0.07, ya = y + h, yb = y + h + dh;
  if (o.kamin !== false) { const kx = x + b * 0.26; m.rechteck(kx - b * 0.035, ya + dh * 0.3, b * 0.07, dh * 0.85, 0xa8806a, { kontur: kw, schatten: 3, schraffur: false }); m.rechteck(kx - b * 0.045, ya + dh * 1.1, b * 0.09, dh * 0.08, 0x8a867c, { kontur: kw }); erg.kamin = [kx, ya + dh * 1.2]; }
  m.teil([[x - b / 2 - ue, ya - p * 0.5], [x + b / 2 + ue, ya - p * 0.5], [x + b * 0.14, yb], [x - b * 0.14, yb]], dach, { kontur: kw, schatten: b * 0.03, schraffur: b * 0.08 });
  const reihen = Math.max(4, Math.round(dh / 26));
  for (let i = 1; i < reihen; i++) {
    const u = i / reihen, yy = ya - p * 0.5 + (yb - ya + p * 0.5) * u, hw = (b / 2 + ue) - ((b / 2 + ue) - b * 0.14) * u;
    m.linie([[x - hw, yy], [x + hw, yy]], kw * 0.4, dunkler(dach, 0.45));
    const nn = Math.max(4, Math.round(hw / 28));
    for (let j = 0; j < nn; j++) { const xx = x - hw + ((j + (i % 2) * 0.5) / nn) * 2 * hw; if (xx > x - hw + 4 && xx < x + hw - 4) m.linie([[xx, yy], [xx, yy - (yb - ya) / reihen]], kw * 0.3, dunkler(dach, 0.4)); }
  }
  m.rechteck(x - b * 0.15, yb - 4, b * 0.3, 12, dunkler(dach, 0.35), { kontur: kw });                              // First
  m.rechteck(x - b / 2 - ue - 4, ya - p * 0.7, b + 2 * ue + 8, p * 1.4, dunkler(dach, 0.3), { kontur: kw });        // Traufbalken
  erg.dach = [x, yb];
  return erg;
}

/**
 * Windmühle: Turm (Backstein-Putz) mit Tür/Fenstern, Kappe, vier Flügel mit Gitter-Segeln, die sich drehen (nur aus t).
 * (x, y) = Mitte der Bodenkante, h = Turmhöhe. o: kontur, wand, dach, tempo (rad/s, − = andere Richtung), phase, dunst
 */
export function muehle(ort, s, x, y, h, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 3, dunst: o.dunst }), kw = o.kontur ?? 3, wand = o.wand ?? 0xf0e6d0, dach = o.dach ?? 0xc0453a;
  const bU = h * 0.5, bO = h * 0.3;
  m.teil([[x - bU / 2, y], [x + bU / 2, y], [x + bO / 2, y + h], [x - bO / 2, y + h]], wand, { kontur: kw, schatten: h * 0.04, schraffur: h * 0.11 });
  for (let i = 1; i < 9; i++) { const yy = y + (h * i) / 9, w = bU / 2 - ((bU - bO) / 2) * (i / 9); m.linie([[x - w, yy], [x + w, yy]], kw * 0.3, dunkler(wand, 0.28)); }
  m.rechteck(x - bU / 2 - 4, y, bU + 8, h * 0.05, 0x8a867c, { kontur: kw });
  m.teil([[x - bU * 0.13, y + h * 0.05], [x + bU * 0.13, y + h * 0.05], [x + bU * 0.13, y + h * 0.27], [x, y + h * 0.31], [x - bU * 0.13, y + h * 0.27]], 0x7a5a42, { kontur: kw });
  m.kreis(x + bU * 0.07, y + h * 0.16, 3, 0xe8c45a, { kontur: 0, n: 6 });
  for (const q of [0.52, 0.76]) m.teil([[x - bU * 0.07, y + h * q], [x + bU * 0.07, y + h * q], [x + bU * 0.07, y + h * (q + 0.1)], [x - bU * 0.07, y + h * (q + 0.1)]], 0x6f8a9a, { kontur: kw * 0.7 });
  m.teil([[x - bO * 0.62, y + h - 2], [x + bO * 0.62, y + h - 2], [x + bO * 0.2, y + h + h * 0.2], [x, y + h + h * 0.26], [x - bO * 0.2, y + h + h * 0.2]], dach, { kontur: kw, schatten: h * 0.03, schraffur: h * 0.08, glatt: 1 });
  const k = s.knoten(); k.position.set(x, y + h * 0.9, 0);
  const mf = s.maler({ kontur: kw, eltern: k, dunst: o.dunst }), L = h * 0.7, br = h * 0.12;
  for (let i = 0; i < 4; i++) {
    const w = (i * Math.PI) / 2;
    mf.linie(rot([[0, 0], [0, L]], w), kw * 2.6, 0x15121a); mf.linie(rot([[0, 0], [0, L]], w), kw * 1.5, 0x7a5a42);
    const seg = rot([[kw * 2, L * 0.16], [kw * 2 + br, L * 0.16], [kw * 2 + br, L * 0.97], [kw * 2, L * 0.97]], w);
    mf.teil(seg, 0xf6eedc, { kontur: kw * 0.9, alpha: 1 });
    for (let j = 1; j < 6; j++) { const yy = L * 0.16 + ((L * 0.81) * j) / 6; mf.linie(rot([[kw * 2, yy], [kw * 2 + br, yy]], w), kw * 0.4, 0x8a7a5a); }
    mf.linie(rot([[kw * 2 + br / 2, L * 0.16], [kw * 2 + br / 2, L * 0.97]], w), kw * 0.4, 0x8a7a5a);
  }
  mf.kreis(0, 0, h * 0.04, 0xe8c45a, { kontur: kw, n: 12 });
  const tempo = o.tempo ?? 0.35, phase = o.phase ?? 0;
  ort.jeBild((t) => { k.rotation.z = -(t * tempo + phase); });
  return { nabe: [x, y + h * 0.9], tuer: [x, y + h * 0.05] };
}

/** Kleines Segelboot (Fischerboot) als eigenes Mesh in Schicht s; Position/Neigung setzt der Aufrufer (jeBild). Rückgabe: Mesh. */
export function segelboot(s, o = {}) {
  const g = o.groesse ?? 1, m = s.maler({ kontur: o.kontur ?? 2, dunst: o.dunst });
  const rumpf = o.rumpf ?? 0x8a5f40, segel = o.segel ?? 0xfdfaf0;
  m.teil([[-46 * g, 0], [50 * g, 0], [38 * g, -20 * g], [-36 * g, -20 * g]], rumpf, { schatten: 3 * g, schraffur: false });
  m.linien([[[-10 * g, 0], [-10 * g, 86 * g]], [[22 * g, 0], [22 * g, 66 * g]]], 3 * g, 0x3a2e28);
  m.teil([[-44 * g, 12 * g], [-14 * g, 12 * g], [-14 * g, 80 * g], [-38 * g, 70 * g]], segel, { glatt: 1 });
  m.teil([[-6 * g, 10 * g], [18 * g, 10 * g], [18 * g, 60 * g], [-6 * g, 76 * g]], mische(segel, 0xd8d0c0, 0.3));
  m.teil([[26 * g, 8 * g], [48 * g, 8 * g], [26 * g, 60 * g]], mische(segel, 0xd8d0c0, 0.3));
  return m.mesh;
}

/** Holzplanken-Fläche (waagerechte Bretter mit Stößen). (x0,y0)-(x1,y1), bh = Brettbreite. */
export function planken(m, x0, y0, x1, y1, hex, o = {}) {
  const kw = o.kontur ?? 0, r = zufall(o.seed ?? 3), bh = o.bh ?? 40, dk = dunkler(hex, o.kontrast ?? 0.32);
  m.rechteck(x0, y0, x1 - x0, y1 - y0, hex, { kontur: kw });
  let i = 0;
  for (let y = y0 + bh; y < y1 - 2; y += bh, i++) {
    m.linie([[x0, y], [x1, y]], o.linie ?? 3, dk);
    if (o.stoesse !== false) for (let x = x0 + r() * 200; x < x1; x += 220 + r() * 260) m.linie([[x, y - bh], [x, y]], (o.linie ?? 3) * 0.8, dk);
    if (o.maserung !== false && i % 2 === 0) { const x = x0 + r() * (x1 - x0 - 120); m.linie([[x, y - bh * 0.5], [x + 60 + r() * 60, y - bh * 0.5 + 2]], (o.linie ?? 3) * 0.5, mische(hex, dk, 0.5)); }
  }
}

/** Seil (durchhängend) von a nach b, o: durchhang, w, farbe. Gibt die Punktliste zurück. */
export function seil(m, a, b, o = {}) {
  const n = 14, d = o.durchhang ?? 20, pl = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pl.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * d]); }
  m.linie(pl, (o.w ?? 5) + 3, 0x15121a); m.linie(pl, o.w ?? 5, o.farbe ?? 0xc8b078);
  for (let i = 1; i < n; i += 2) m.linie([[pl[i][0] - 1, pl[i][1] - (o.w ?? 5) * 0.4], [pl[i][0] + 2, pl[i][1] + (o.w ?? 5) * 0.4]], 1.2, 0x8a7448);
  return pl;
}

/** Poller (Anbindepfosten) mit aufgewickeltem Tau. */
export function poller(m, x, y, h = 70, o = {}) {
  m.teil([[x - h * 0.28, y], [x + h * 0.28, y], [x + h * 0.22, y + h * 0.8], [x - h * 0.22, y + h * 0.8]], 0x6a5040, { kontur: 3, schatten: 3, schraffur: false });
  m.teil(ellipse(x, y + h * 0.84, h * 0.34, h * 0.13, 0, 14), 0x4a3a30, { kontur: 3 });
  for (let i = 0; i < 3; i++) m.linie([[x - h * 0.27, y + h * (0.2 + i * 0.15)], [x + h * 0.27, y + h * (0.24 + i * 0.15)]], 6, 0xc8b078);
}

/** Lichtstrahlen-Dreiecke (sehr dezent) von einer Quelle nach unten. Rückgabe: Maler (Alpha fest). */
export function lichtkegel(m, x, y0, y1, b0, b1, hex, alpha = 0.16) {
  m.flach([[x - b0 / 2, y0], [x + b0 / 2, y0], [x + b1 / 2, y1], [x - b1 / 2, y1]], hex, { alpha });
}
export { mische, dunkler, heller, R, zufall, klemme, ellipse };
