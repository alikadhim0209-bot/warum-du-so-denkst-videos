// kuchen_insel.js – Whole Cake Island (Süßigkeiten-Insel), zwei Teile:
//   teil: 'insel' (Standard): Landschaft aus Biskuit und Sahne: Keks-Weg vorn (breite Standfläche), Zuckerstangen-Zaun, große Lutscher-,
//     Zuckerwatte- und Zuckerstangen-Bäume, Gummidrops und Bonbons, Schokoladenfluss mit treibenden Marshmallows, Biskuit-Hügel mit
//     Sahnerand, in der Ferne das Kuchenschloss (dreistöckige Torte mit Kerzen-Türmen, Sahnehäubchen, Erdbeere), Eisberge, Meer.
//     wetter: 'sonne' (Standard, bunt und heiter) | 'regen' (dieselbe Landschaft unter schweren grauvioletten Wolken, kühler, starker
//     Regen in drei Tiefen, Pfützen mit Ringen, Spritzer, nasser Glanz, Schloss im Dunst).
//   teil: 'hochzeit': Dachterrasse des Kuchenschlosses: riesige sechsstöckige Hochzeitstorte hinten in der Mitte (höher als das Bild,
//     oben Brautpaar-Podest mit Herzbogen), davor Stufenpodest (Altar) mit Blumenbogen, Fliesenboden mit Teppich, Zuckerstangen-Geländer,
//     Luftballons, Wimpelketten an Zuckerstangen-Masten, gedeckte runde Tische mit Stühlen (hinten Ebene 36, vorn eigene Schicht Ebene 72),
//     Konfetti, Blick über die Süßigkeiten-Insel mit rosa Wolken.
//   teil: 'feld' (N02/N03, Regen-Grau): weite graue Wiese mit Kuchenkrümeln, ein knorriger Apfelbaum, Pfütze mit Spiegelung (anker pfuetze), Apfel am Boden (anker apfel), Zaun, ferne Kuchen-Hügel.
//     Regen fällt (opt.regen:0 = trocken). Tag/Nacht: opt.zeit 'tag' | 'nacht' fest, oder opt.zyklus=[t0, dauer]: ab t0 wechseln Tag→Nacht→Tag→Nacht je „dauer“ s (weich, 2× Wechsel), Mond/Sterne bei Nacht.
//     Anker feld: mitte [540,420], links, rechts, pfuetze [900,330] (Standpunkt davor [900,420]), apfel [260,420], baum [-60,420].
//   teil: 'spiegelwelt' (N04, Grau-Violett): grauer Raum ohne Decke-Ende, Schachbrettboden in Perspektive, schwebende Spiegel in 3 Tiefen, die sich drehen (Scheinen), Dunstlicht von oben.
//     Anker: mitte [540,420], links, rechts, spiegel1 [260,900], spiegel2 [820,1050], spiegel3 [540,1500].
//   insel mit opt.kutsche = [t0, t1] (Filmzeit, Standard fehlend = nicht da): Kuchen-Kutsche rollt von links ein und hält bei t1 an Anker kutscheHalt; Fensterrahmen vorn
//     (Ebene 66), Sanji steht im Fenster bei Anker kutscheFenster (Figurenfüße hinter der Wand), Armreife-Detail am Fensterbrett; opt.wachen = 1: Schachfiguren-Soldaten marschieren
//     in zwei Reihen neben der Kutsche (Anker wache). Kutsche läuft nur mit Zeit (Räder drehen, Wagen federt).
// Figuren-Maßstab: 0,5 (Figur 800 px). Insel: Zaun 300 px, große Bäume 620–900 px. Hochzeit: Tische vorn 430 px (näher an der Kamera),
//   Tische hinten 290 px, Geländer 215 px (weit hinten), Bogen 1500 px.
// Anker insel: mitte, links, rechts, sanji, ruffy (Standplätze auf dem Keks-Weg), schloss (ferne Schicht), fluss, zaun.
// Anker hochzeit: altar (oberste Stufe des Podests vor der Torte), torte (Fuß der Torte), tisch_links, tisch_rechts (Standplatz hinter
//   den vorderen Tischen), tisch_hinten_links, tisch_hinten_rechts (Standplatz neben den hinteren Tischen), mitte, braut, braeutigam,
//   gaeste_links, gaeste_rechts, gelaender_links, gelaender_rechts.
// Bewegung insel: Wolken ziehen, Vögel (nur Sonne), Meer und Schokofluss wogen, Marshmallows treiben, Bäume wiegen, Kerzenflammen
//   flackern, Zuckerstreusel treiben (Sonne); Regen fällt, Pfützenringe laufen, Spritzer springen (Regen).
// Bewegung hochzeit: Wolken, Vögel, Ballons schwingen an Schnüren und steigen frei auf, Wimpel flattern, Herzen im Bogen pendeln,
//   Kerzenflammen flackern, Konfetti fällt (vor und hinter den Figuren), Meer wogt.
import { Ort, himmel, wolkenZug, voegel, wellen, huegel, klumpen, regen, treiben, schattenEllipse, wind, dunkler, heller, mische, zufall, drehe, schiebe, R } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blendMat, schleier, bildSchleier, flocken, lichtStrahlen, sm, k01 } from './o4_bau.js';

const mod = (a, n) => ((a % n) + n) % n;
const gauss = (u) => Math.exp(-u * u);
const ROT = 0xe8243c, ROSA = 0xff8fb8, PINK = 0xff5fa0, SCHOKO = 0x8a5030, CREME = 0xfff4e2, WEISS = 0xfffaf2, BISKUIT = 0xf6cc80, TUERKIS = 0x38c6d8, GELB = 0xffe060, LILA = 0xb48cff, GOLD = 0xf0b83c;

function herz(cx, cy, r, rot = 0, n = 30, sy = 1) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; p.push([Math.sin(a) ** 3 * r, ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16) * r * sy]); }
  return schiebe(drehe(p, rot), cx, cy);
}

// ---------- Süßigkeiten-Bausteine ----------
function lolli(m, x, y, h, f1, f2, o = {}) {
  const kw = o.kontur ?? m.kontur, r = h * 0.24, cy = y + h - r, alt = m.wFn, sw = Math.max(5, h * 0.032);
  if (o.boden) schattenEllipse(m, x + h * 0.08, y, h * 0.17, h * 0.022, o.boden);
  m.wiege(wind(y, h, o.amp ?? h * 0.016, { phase: x * 0.012, freq: 1.2, pot: 1.6 }));
  m.rechteck(x - sw / 2, y, sw, h - r, WEISS, { kontur: kw, schatten: sw * 0.3, gleich: true, schraffur: false });
  for (const s of [-1, 1]) m.teil([[x, cy - r - 2], [x + s * r * 0.34, cy - r + r * 0.1], [x + s * r * 0.34, cy - r - r * 0.24]], f2, { kontur: kw * 0.8 });
  m.kreis(x, cy, r, f1, { kontur: kw, n: 36, schatten: r * 0.1, schraffur: r * 0.24 });
  const sp = []; for (let i = 0; i <= 70; i++) { const a = (i / 70) * 6.2832 * 2.6, rr = r * 0.9 * (i / 70); sp.push([x + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  m.linie(sp, [r * 0.05, r * 0.2], f2);
  m.flach(ellipse(x - r * 0.45, cy + r * 0.52, r * 0.22, r * 0.1, 0.7, 12), 0xffffff, { alpha: 0.8 });
  m.wiege(alt);
}
function watte(m, x, y, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur, r = h * 0.27, cy = y + h * 0.66, alt = m.wFn;
  if (o.boden) schattenEllipse(m, x + h * 0.08, y, h * 0.17, h * 0.022, o.boden);
  m.wiege(wind(y, h, o.amp ?? h * 0.014, { phase: x * 0.012, freq: 1.0, pot: 1.6 }));
  m.teil([[x - h * 0.018, y], [x + h * 0.018, y], [x + h * 0.075, cy - r * 0.4], [x - h * 0.075, cy - r * 0.4]], 0xfff0d0, { kontur: kw, schatten: h * 0.012, schraffur: false });
  for (let i = 1; i < 5; i++) { const u = i / 5; m.linie([[x - h * (0.018 + 0.057 * u), y + (cy - r * 0.4 - y) * u], [x + h * (0.018 + 0.057 * u), y + (cy - r * 0.4 - y) * (u + 0.1)]], kw * 0.8, ROSA); }
  klumpen(m, [[x, cy, r, r * 0.85], [x - r * 0.62, cy - r * 0.2, r * 0.6, r * 0.55], [x + r * 0.64, cy - r * 0.15, r * 0.58, r * 0.52], [x - r * 0.32, cy + r * 0.56, r * 0.6, r * 0.5], [x + r * 0.36, cy + r * 0.5, r * 0.56, r * 0.5], [x, cy + r * 0.86, r * 0.42, r * 0.36]], f, { kontur: kw, schatten: r * 0.08 });
  for (const [dx, dy, g] of [[-0.3, 0.3, 0.3], [0.25, 0.1, 0.36], [-0.1, -0.3, 0.3], [0.2, 0.7, 0.22]]) { const sp = []; for (let i = 0; i <= 12; i++) { const a = 0.6 + (i / 12) * 3.6; sp.push([x + dx * r + Math.cos(a) * r * g, cy + dy * r + Math.sin(a) * r * g * 0.7]); } m.linie(sp, kw * 0.9, heller(f, 0.5)); }
  m.wiege(alt);
}
function zstange(m, x, y, h, o = {}) {
  const kw = o.kontur ?? m.kontur, w = o.w ?? h * 0.085, r = h * 0.15, d = o.seite ?? 1, f = o.farbe ?? ROT, P = [], alt = m.wFn, hs = h - r;
  if (o.boden) schattenEllipse(m, x + w, y, w * 1.6, w * 0.3, o.boden);
  for (let i = 0; i <= 10; i++) P.push([x, y + (hs * i) / 10]);
  for (let i = 1; i <= 10; i++) { const a = ((Math.PI * i) / 10) * 0.92; P.push([x + d * r * (1 - Math.cos(a)), y + hs + r * Math.sin(a)]); }
  if (o.amp) m.wiege(wind(y, h, o.amp, { phase: x * 0.01 }));
  const e = P[P.length - 1], v = P[P.length - 2], l = Math.hypot(e[0] - v[0], e[1] - v[1]) || 1;
  m.linie([[x, y - kw], ...P.slice(1), [e[0] + ((e[0] - v[0]) / l) * kw, e[1] + ((e[1] - v[1]) / l) * kw]], w + kw * 2, m.kf); m.linie(P, w, 0xffffff);
  for (let i = 0; i < P.length - 1; i += 2) m.linie([P[i], P[i + 1]], w, f);
  m.linie(P.map(([a, c]) => [a - w * 0.28, c]).slice(0, 11), w * 0.12, 0xffffff, { alpha: 0.7 });
  m.wiege(alt);
}
function pfosten(m, x, y, w, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur, st = o.st ?? w * 1.3;
  m.rechteck(x - w / 2, y, w, h, WEISS, { kontur: kw });
  for (let yy = 0; yy + st * 0.5 <= h; yy += st) m.flach([[x - w / 2, y + yy], [x + w / 2, y + Math.min(h, yy + st * 0.5)], [x + w / 2, y + Math.min(h, yy + st)], [x - w / 2, y + Math.min(h, yy + st * 0.5)]], f);
  m.flach(R(x + w * 0.22, y, x + w / 2, y + h), 0x3a2a4a, { alpha: 0.16 });
}
function gummi(m, x, y, r, f, o = {}) {
  const p = []; for (let i = 0; i <= 14; i++) { const a = (Math.PI * i) / 14; p.push([x - r * Math.cos(a), y + r * 1.15 * Math.sin(a) ** 0.8]); }
  m.teil(p, f, { kontur: o.kontur ?? m.kontur, schatten: r * 0.13, schraffur: false });
  m.flach(ellipse(x - r * 0.36, y + r * 0.72, r * 0.2, r * 0.1, 0.6, 10), 0xffffff, { alpha: 0.85 });
  for (let i = 0; i < 5; i++) m.flach(ellipse(x - r * 0.5 + i * r * 0.27, y + r * (0.25 + 0.2 * (i % 2)), r * 0.035, r * 0.035, 0, 6), 0xffffff, { alpha: 0.8 });
}
function bonbon(m, x, y, r, f, rot = 0, o = {}) {
  const t = (pts) => schiebe(drehe(pts, rot), x, y), kw = o.kontur ?? m.kontur;
  for (const s of [-1, 1]) m.teil(t([[s * r * 0.85, 0], [s * r * 1.75, r * 0.6], [s * r * 1.55, 0], [s * r * 1.75, -r * 0.6]]), heller(f, 0.4), { kontur: kw });
  m.teil(t(ellipse(0, 0, r, r * 0.68, 0, 22)), f, { kontur: kw, schatten: r * 0.1, schraffur: false });
  for (const u of [-0.35, 0.3]) m.linie(t([[u * r - r * 0.12, -r * 0.6], [u * r + r * 0.1, 0], [u * r - r * 0.12, r * 0.6]]), r * 0.17, 0xffffff);
  m.flach(t(ellipse(-r * 0.4, r * 0.34, r * 0.2, r * 0.09, 0.4, 8)), 0xffffff, { alpha: 0.8 });
}
function sahne(m, x, y, r, o = {}) {
  const kw = o.kontur ?? m.kontur;
  m.teil([[x - r * 0.2, y + r * 1.4], [x + r * 0.24, y + r * 1.4], [x + r * 0.14, y + r * 1.9]], WEISS, { kontur: kw });
  klumpen(m, [[x, y + r * 0.36, r, r * 0.44], [x, y + r * 0.86, r * 0.72, r * 0.37], [x, y + r * 1.28, r * 0.44, r * 0.3]], WEISS, { kontur: kw, schatten: r * 0.1, schattenFarbe: 0xe8c2d4, schraffur: false, n: 18 });
}
function erdbeere(m, x, y, r, o = {}) {
  const kw = o.kontur ?? m.kontur;
  m.teil([[x - r, y + r * 1.2], [x - r * 0.85, y + r * 0.5], [x, y - r * 0.1], [x + r * 0.85, y + r * 0.5], [x + r, y + r * 1.2], [x + r * 0.5, y + r * 1.62], [x - r * 0.5, y + r * 1.62]], ROT, { glatt: 2, kontur: kw, schatten: r * 0.12, schraffur: r * 0.3 });
  for (const [dx, dy] of [[-0.4, 1.0], [0.1, 1.15], [0.45, 0.85], [-0.2, 0.6], [0.25, 0.5], [-0.55, 0.7], [0, 0.25]]) m.flach(ellipse(x + dx * r, y + dy * r, r * 0.05, r * 0.08, 0, 6), 0xffe27a);
  m.teil([[x - r * 0.75, y + r * 1.72], [x - r * 0.22, y + r * 1.5], [x, y + r * 1.9], [x + r * 0.22, y + r * 1.5], [x + r * 0.75, y + r * 1.72], [x, y + r * 1.34]], 0x3fae4a, { kontur: kw * 0.8 });
  m.flach(ellipse(x - r * 0.42, y + r * 1.2, r * 0.16, r * 0.09, 0.5, 8), 0xffffff, { alpha: 0.7 });
}
function kirsche(m, x, y, r, o = {}) {
  const kw = o.kontur ?? m.kontur;
  m.linie([[x, y + r * 1.6], [x + r * 0.5, y + r * 2.8], [x + r * 1.1, y + r * 3.1]], kw * 1.2, 0x3a7a34);
  m.kreis(x, y + r, r, 0xd81838, { kontur: kw, n: 16, schatten: r * 0.14, schraffur: false });
  m.flach(ellipse(x - r * 0.35, y + r * 1.35, r * 0.2, r * 0.12, 0.5, 8), 0xffffff, { alpha: 0.8 });
}
function kerze(m, x, y, w, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur;
  pfosten(m, x, y, w, h, f, { kontur: kw, st: o.st ?? w * 1.1 });
  m.kreis(x, y + h, w / 2, heller(f, 0.6), { ry: w * 0.15, n: 14, kontur: kw * 0.7 });
  m.linie([[x, y + h], [x, y + h + w * 0.32]], Math.max(2.5, w * 0.07), 0x2a2030);
  return [x, y + h + w * 0.3];
}
function flamme(ort, s, eltern, x, y, g, i, mo = {}) {
  const k = s.knoten(eltern); k.position.set(x, y, 0);
  const m = s.maler({ kontur: 2.5, eltern: k, ohneTon: true, ...mo });
  m.flach(ellipse(0, g * 0.7, g * 1.7, g * 1.7, 0, 20), 0xffe27a, { alpha: 0.2 });
  m.teil([[0, g * 1.75], [g * 0.5, g * 0.7], [g * 0.42, g * 0.15], [0, 0], [-g * 0.42, g * 0.15], [-g * 0.5, g * 0.7]], 0xff9a2a, { glatt: 1 });
  m.flach([[0, g * 1.1], [g * 0.24, g * 0.5], [0, g * 0.1], [-g * 0.24, g * 0.5]], 0xfff06a);
  ort.jeBild((t) => { k.scale.set(1 + 0.08 * Math.sin(t * 9 + i * 2), 1 + 0.16 * Math.sin(t * 11 + i * 1.3) * Math.sin(t * 4.3 + i), 1); k.rotation.z = Math.sin(t * 5 + i) * 0.1; });
}
/** Glasur mit Tropfnasen entlang einer waagrechten Oberkante y (von x0 bis x1), d = Dicke. */
function glasur(m, x0, x1, y, d, f, seed, o = {}) {
  const r = zufall(seed), n = Math.max(4, Math.round((x1 - x0) / (o.teil ?? d * 0.95))), w = (x1 - x0) / n, p = [[x0 - 5, y + d * 0.3], [x0 - 5, y - d * 0.3]];
  for (let i = 0; i < n; i++) { const l = d * (i % 2 ? 0.35 + 0.2 * r() : 0.8 + 0.55 * r()), xa = x0 + i * w; p.push([xa + w * 0.12, y - l], [xa + w * 0.5, y - l - w * 0.2], [xa + w * 0.88, y - l]); }
  p.push([x1 + 5, y - d * 0.3], [x1 + 5, y + d * 0.3]);
  m.teil(p, f, { glatt: 2, kontur: o.kontur ?? m.kontur, schatten: o.schatten ?? d * 0.1, schraffur: false, schattenFarbe: o.schattenFarbe });
  m.linie([[x0 + w * 0.3, y + d * 0.12], [x1 - w * 0.3, y + d * 0.12]], d * 0.07, heller(f, 0.6));
}
const bogenForm = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h * 0.6], [x + w * 0.36, y + h * 0.9], [x, y + h], [x - w * 0.36, y + h * 0.9], [x - w / 2, y + h * 0.6]];

/** Kuchenschloss (dreistöckige Torte, 950 px breit bei Maßstab 1) in den Knoten k, Ursprung = Mitte der Bodenkante. */
function kuchenschloss(ort, s, k, mo) {
  const m = s.maler({ kontur: 4, eltern: k, ...mo }), LI = 0xfff2a0, fl = [];
  const fenster = (x, y, w, h) => { m.teil(bogenForm(x, y, w + 12, h + 10), 0x6a3a22, { kontur: 3 }); m.teil(bogenForm(x, y + 5, w, h - 2), LI, { kontur: 0 }); m.linie([[x, y + 5], [x, y + h]], 3, 0x6a3a22); };
  for (const sx of [-1, 1]) { fl.push([...kerze(m, sx * 478, 0, 86, 440, sx < 0 ? TUERKIS : PINK, {}), 24]); for (const yy of [130, 270]) fenster(sx * 478, yy, 30, 56); }
  const stufe = (x0, x1, y0, h, f, gl, seed) => {
    m.rechteck(x0, y0, x1 - x0, h, f, { schatten: 12, gleich: true, schraffur: 30 });
    m.linie([[x0, y0 + h * 0.3], [x1, y0 + h * 0.3]], h * 0.07, mische(f, 0xffffff, 0.75)); m.linie([[x0, y0 + h * 0.42], [x1, y0 + h * 0.42]], h * 0.045, 0xd8345a);
    for (let x = x0 + 22; x < x1 - 10; x += 44) m.kreis(x, y0 + 13, 13, WEISS, { kontur: 2.5, n: 10 });
    glasur(m, x0, x1, y0 + h, h * 0.3, gl, seed);
  };
  stufe(-400, 400, 0, 215, BISKUIT, ROSA, 3);
  m.teil(bogenForm(0, 0, 130, 160), CREME, { kontur: 4 }); m.teil(bogenForm(0, 0, 100, 140), 0x6a3a22, { kontur: 3 }); m.linie([[0, 2], [0, 136]], 3, 0x3a1e12); for (const sx of [-1, 1]) m.kreis(sx * 14, 66, 6, GOLD, { kontur: 2, n: 8 });
  for (const x of [-300, -180, 180, 300]) fenster(x, 86, 44, 70);
  stufe(-292, 292, 215, 185, SCHOKO, CREME, 5);
  for (const x of [-200, -100, 0, 100, 200]) fenster(x, 290, 40, 64);
  stufe(-186, 186, 400, 150, 0xffb0cc, WEISS, 8);
  for (const x of [-110, 110]) fenster(x, 462, 36, 54); m.teil(herz(0, 478, 32, 0, 26), ROT, { kontur: 3 });
  for (const sx of [-1, 1]) { fl.push([...kerze(m, sx * 366, 215, 36, 150, sx < 0 ? PINK : TUERKIS, {}), 13]); sahne(m, sx * 318, 215, 32, {}); sahne(m, sx * 232, 400, 30, {}); fl.push([...kerze(m, sx * 136, 550, 28, 110, GELB, {}), 11]); }
  sahne(m, 0, 550, 84, {}); erdbeere(m, 0, 550 + 96, 64, {});
  fl.forEach(([x, y, g], i) => flamme(ort, s, k, x, y, g, i, mo));
}

// =====================================================================================================
// Teil „insel“
// =====================================================================================================
function insel(b, opt) {
  const nass = opt.wetter === 'regen';
  const ort = new Ort(b, { breite: 2800, hoehe: 2900, boden: 420, ton: nass ? [0x4c5484, 0.36] : null });
  const X0 = ort.x0 - 700, X1 = ort.x1 + 700, HY = 1000, rz = zufall(31), DU = nass ? [0x7e7ca4, 0.5] : [0xffe6dc, 0.1], DU2 = nass ? [0x7e7ca4, 0.25] : [0xffe6dc, 0.04];
  const BUNT = [ROT, TUERKIS, GELB, LILA, PINK, 0x58d07a, 0xff8a2a];

  // ---- Himmel ----
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, HY - 250, 2850, nass ? [0xa4a0c0, 0x8f8bae, 0x7a769e, 0x67638c, 0x56527a] : [0xffeccc, 0xffd2dc, 0xc6e6f8, 0x90d2f4, 0x62b8ec]);
  if (nass) { m0.flach(ellipse(540, 1080, 1100, 300, 0, 40), 0xc0bcd6, { alpha: 0.3 }); m0.flach(ellipse(540, 1040, 700, 170, 0, 40), 0xd4d0e4, { alpha: 0.3 }); }
  else { m0.flach(ellipse(200, 1560, 230, 230, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(200, 1560, 160, 160, 0, 40), 0xffffff, { alpha: 0.22 }); m0.flach(ellipse(200, 1560, 96, 96, 0, 40), 0xfffbe0); }
  const sw = ort.schicht(3, 0.12);
  if (nass) {
    wolkenZug(ort, sw, [{ x: -900, y: 2250, b: 1100, h: 250, v: 26, seed: 2 }, { x: 200, y: 2330, b: 1200, h: 270, v: 30, seed: 3 }, { x: 1400, y: 2220, b: 1000, h: 240, v: 24, seed: 4 }, { x: -500, y: 1960, b: 950, h: 230, v: 34, seed: 5 }, { x: 600, y: 2030, b: 1050, h: 250, v: 28, seed: 6 }, { x: 1700, y: 1940, b: 900, h: 220, v: 36, seed: 7 }], { kontur: 3.5, farbe: 0x8a86ac, schattenFarbe: 0x5c587e });
    wolkenZug(ort, ort.schicht(4, 0.16), [{ x: -700, y: 1640, b: 900, h: 230, v: 40, seed: 8 }, { x: 340, y: 1700, b: 980, h: 250, v: 46, seed: 9 }, { x: 1300, y: 1620, b: 860, h: 220, v: 38, seed: 10 }, { x: 2100, y: 1720, b: 900, h: 230, v: 44, seed: 11 }, { x: 0, y: 1400, b: 560, h: 120, v: 52, seed: 12 }, { x: 1100, y: 1360, b: 500, h: 110, v: 58, seed: 13 }], { kontur: 3.5, farbe: 0xa8a4c6, schattenFarbe: 0x6c6890 });
  } else {
    wolkenZug(ort, sw, [{ x: -700, y: 1900, b: 520, h: 130, v: 13, seed: 2 }, { x: 420, y: 1720, b: 560, h: 140, v: 17, seed: 5, farbe: 0xffe0ea }, { x: 1500, y: 1840, b: 460, h: 110, v: 11, seed: 7 }, { x: 900, y: 2080, b: 620, h: 150, v: 15, seed: 9 }, { x: -200, y: 1330, b: 300, h: 66, v: 20, seed: 4, farbe: 0xffe0ea }, { x: 1150, y: 1420, b: 340, h: 76, v: 16, seed: 6 }, { x: 2000, y: 1560, b: 400, h: 96, v: 19, seed: 8, farbe: 0xffe0ea }], { kontur: 3, schattenFarbe: 0xf0a8c4 });
    voegel(ort, ort.schicht(6, 0.2), { n: 4, y0: 1300, y1: 1700, groesse: 24, v: 70, kontur: 2, seed: 15 });
  }

  // ---- Meer und Eisberge ----
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: DU });
  m1.rechteck(X0, 300, X1 - X0, HY - 300, 0x5cc8e2, { kontur: 2.5 });
  m1.wiege((x) => [14, 0, x * 0.03, 1.7]);
  for (let i = 0; i < 70; i++) { const y = HY - 14 - rz() * rz() * 200, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x3aa8cc); }
  m1.wiege(null);
  for (const [x, r, f1, f2, f3] of [[-620, 250, 0xffb6d0, 0xfff0c0, 0xa8e6c8], [1760, 290, 0xa8e6c8, 0xffb6d0, 0xfff0c0], [1210, 150, 0xfff0c0, 0xc8b4f4, 0xffb6d0], [2380, 220, 0xc8b4f4, 0xfff0c0, 0xa8e6c8], [60, 120, 0xa8e6c8, 0xffb6d0, 0xfff0c0]]) {
    klumpen(m1, [[x - r * 0.7, HY + r * 0.1, r * 0.75, r * 0.55]], f2, { kontur: 2.5, schatten: r * 0.05 }); klumpen(m1, [[x + r * 0.7, HY + r * 0.05, r * 0.7, r * 0.5]], f3, { kontur: 2.5, schatten: r * 0.05 });
    klumpen(m1, [[x, HY + r * 0.35, r * 0.8, r * 0.75]], f1, { kontur: 2.5, schatten: r * 0.05 }); glasur(m1, x - r * 0.5, x + r * 0.5, HY + r * 1.02, r * 0.22, SCHOKO, x, { kontur: 2.5 }); kirsche(m1, x, HY + r * 1.06, r * 0.1, { kontur: 2 });
  }

  // ---- Sahnehügel mit Kuchenschloss ----
  const s14 = ort.schicht(14, 0.4), m14 = s14.maler({ kontur: 3, dunst: DU }), SX = 560;
  const f14 = (x) => 940 + 130 * gauss((x - SX) / 620) + 20 * Math.sin(x * 0.004) + 70 * gauss((x - 2200) / 400);
  for (let x = X0; x < X1; x += 52) m14.kreis(x, f14(x) + 2, 34, WEISS, { kontur: 3, n: 14 });
  huegel(m14, f14, X0, X1, 300, 0xfff2e8, { kontur: 0 });
  for (let i = 0; i < 44; i++) { const x = X0 + rz() * (X1 - X0), y = f14(x) - 40 - rz() * 190, w = 60 + rz() * 110; m14.linie([[x, y], [x + w * 0.5, y + 8], [x + w, y]], 5, 0xf8cadc); }
  for (let i = 0; i < 24; i++) { const x = X0 + 100 + i * 150 + rz() * 60; if (Math.abs(x - SX) < 540) continue; if (i % 3 === 0) zstange(m14, x, f14(x) - 20, 150 + rz() * 50, { kontur: 2.5, seite: i % 2 ? 1 : -1 }); else if (i % 3 === 1) lolli(m14, x, f14(x) - 20, 150 + rz() * 70, BUNT[i % 7], WEISS, { kontur: 2.5, amp: 2 }); else watte(m14, x, f14(x) - 20, 170 + rz() * 60, i % 2 ? 0xffb6d0 : 0xa8dcf4, { kontur: 2.5, amp: 2 }); }
  const ks = s14.knoten(); ks.position.set(SX, f14(SX) - 14, 0); ks.scale.set(0.8, 0.8, 1);
  kuchenschloss(ort, s14, ks, { dunst: DU });
  if (nass) { const md = s14.maler({ kontur: 0, ohneTon: true }); for (const [y, h, a] of [[1000, 150, 0.3], [1120, 120, 0.2], [1380, 90, 0.14]]) md.flach(ellipse(SX, y, 1500, h, 0, 40), 0xb4b0cc, { alpha: a }); }

  // ---- ferne Biskuit-Hügel ----
  const s20 = ort.schicht(20, 0.55), m20 = s20.maler({ kontur: 3.5, dunst: DU2 });
  const f20 = (x) => 850 + 60 * Math.sin(x * 0.0036 + 0.5) + 34 * Math.sin(x * 0.009 + 2);
  for (let x = X0; x < X1; x += 46) m20.kreis(x, f20(x) + 4, 30, WEISS, { kontur: 3.5, n: 14 });
  huegel(m20, f20, X0, X1, 300, 0xf2bc68, { kontur: 0 });
  for (let i = 0; i < 60; i++) { const x = X0 + rz() * (X1 - X0), y = f20(x) - 50 - rz() * 120; m20.flach(ellipse(x, y, 10 + rz() * 12, 5 + rz() * 4, 0, 8), 0xdc9c48); }
  for (let i = 0; i < 22; i++) {
    const x = X0 + 110 + i * 150 + rz() * 70, y = f20(x) - 24, h = 230 + rz() * 110;
    if (i % 4 === 0) zstange(m20, x, y, h * 0.9, { kontur: 3, seite: i % 8 ? 1 : -1, amp: 2 }); else if (i % 4 === 2) watte(m20, x, y, h, [0xffb6d0, 0xa8dcf4, 0xd4bcff][i % 3], { kontur: 3, amp: 3 }); else if (i % 4 === 1) lolli(m20, x, y, h, BUNT[(i * 3) % 7], WEISS, { kontur: 3, amp: 3 });
    else { gummi(m20, x - 40, y, 44, BUNT[i % 7], { kontur: 3 }); gummi(m20, x + 36, y - 4, 34, BUNT[(i + 3) % 7], { kontur: 3 }); }
  }

  // ---- Schokoladenfluss ----
  const s30 = ort.schicht(30, 0.8);
  wellen(s30.maler({ kontur: 3.5 }), X0, X1, 770, 0x7a4426, { amp: 12, len: 190, yU: 400, schaum: 0xc89466, freq: 1.3, seed: 2 });
  const fm = [];
  for (let i = 0; i < 6; i++) { const m = s30.maler({ kontur: 3 }); if (i % 3 === 2) { m.kreis(0, 10, 40, i % 2 ? PINK : 0xf2bc68, { ry: 22, n: 20, schatten: 4, schraffur: false }); m.kreis(0, 14, 15, 0x7a4426, { ry: 7, n: 12, kontur: 2.5 }); } else m.teil([[-36, -6], [36, -6], [40, 30], [-40, 30]], i % 2 ? WEISS : 0xffc8dc, { glatt: 2, schatten: 5, schraffur: false }); fm.push(m.mesh); }
  ort.jeBild((t) => fm.forEach((q, i) => { q.position.set(X0 + mod(i * 610 + 200 + t * (24 + (i % 3) * 6), X1 - X0), 716 + (i % 2) * 22 + Math.sin(t * 1.4 + i * 2) * 6, 0); q.rotation.z = Math.sin(t * 1.1 + i) * 0.1; }));
  wellen(s30.maler({ kontur: 4 }), X0, X1, 690, 0x8f5230, { amp: 16, len: 250, yU: 400, versatz: 90, schaum: 0xd8a878, freq: 1.1, phase: 2, seed: 4 });

  // ---- nahes Ufer: große Süßigkeiten-Bäume ----
  const s36 = ort.schicht(36, 0.9), m36 = s36.maler({ kontur: 4.5 }), UFER = 0xffa4c2;
  const f36 = (x) => 640 + 24 * Math.sin(x * 0.005 + 1) + 12 * Math.sin(x * 0.014);
  for (let x = X0; x < X1; x += 44) m36.kreis(x, f36(x) + 2, 28, WEISS, { kontur: 4, n: 14 });
  huegel(m36, f36, X0, X1, 200, UFER, { kontur: 0 });
  for (let i = 0; i < 150; i++) { const x = X0 + rz() * (X1 - X0), y = f36(x) - 34 - rz() * 110, a = rz() * 3.14; m36.linie([[x, y], [x + Math.cos(a) * 16, y + Math.sin(a) * 8]], 5, BUNT[i % 7]); }
  [-1560, -1240, -960, -690, -420, -150, 80, 1000, 1240, 1500, 1790, 2060, 2340, 2620].forEach((x, i) => {
    const y = f36(x) - 26, h = 640 + ((i * 97) % 260), bo = 0xe07a9e;
    if (i % 3 === 0) lolli(m36, x, y, h, BUNT[(i * 2) % 7], WEISS, { kontur: 4.5, boden: bo }); else if (i % 3 === 1) watte(m36, x, y, h * 0.94, [0xffb6d0, 0xa8dcf4, 0xd4bcff][i % 3], { kontur: 4.5, boden: bo }); else zstange(m36, x, y, h * 0.86, { kontur: 4.5, seite: i % 2 ? 1 : -1, boden: bo, w: 50 });
  });
  [[250, 60, 0], [345, 44, 3], [470, 70, 1], [640, 52, 2], [760, 76, 4], [880, 46, 5], [-300, 70, 2], [1380, 64, 6], [1650, 56, 1], [-830, 66, 4], [2200, 60, 3]].forEach(([x, r, f]) => gummi(m36, x, f36(x) - 30, r, BUNT[f], { kontur: 4 }));
  [[400, 230, 2], [570, 290, 0], [700, 220, 5]].forEach(([x, h, f]) => lolli(m36, x, f36(x) - 34, h, BUNT[f], WEISS, { kontur: 3.5, boden: 0xe07a9e }));

  // ---- vorderer Boden: Biskuit mit Glasur, Zuckerstangen-Zaun, Keks-Weg ----
  const s46 = ort.schicht(46, 1), m46 = s46.maler({ kontur: 4.5 }), WU = 286, WO = 486, BO = 562;
  m46.rechteck(X0, -1100, X1 - X0, BO + 1100, BISKUIT, { kontur: 4.5 });
  for (let i = 0; i < 160; i++) { const x = X0 + rz() * (X1 - X0), y = -280 + rz() * 800; if (y > WU - 20 && y < WO + 14) continue; m46.flach(ellipse(x, y, 9 + rz() * 14, 5 + rz() * 5, 0, 8), 0xe0a850); }
  glasur(m46, X0, X1, BO, 54, WEISS, 12, { schattenFarbe: 0xe8c2d4, teil: 70 });
  // Zaun
  for (const yy of [120, 215]) { const sl = []; for (let x = X0; x <= X1; x += 34) sl.push([x, 500 + yy - 12 * Math.sin(((x - X0) / 170) * Math.PI) ** 2]); m46.linie(sl, 20, m46.kf); m46.linie(sl, 12, PINK); m46.linie(sl.map(([a, c]) => [a, c + 3]), 3, 0xffc2da); }
  for (let x = X0 + 20, i = 0; x < X1; x += 170, i++) { zstange(m46, x, 496, 300, { seite: i % 2 ? 1 : -1, w: 28, kontur: 4, boden: 0xdca04e }); }
  // Keks-Weg
  m46.rechteck(X0, WU, X1 - X0, WO - WU, 0xc08040, { kontur: 4.5 });
  for (let r = 0; r < 3; r++) for (let x = X0 + r * 84; x < X1 + 100; x += 168) {
    const cx = x + (rz() - 0.5) * 12, cy = WU + 34 + r * 66 + (rz() - 0.5) * 6;
    m46.teil(ellipse(cx, cy - 7, 78, 30, 0, 22), 0xb47434, { kontur: 3 }); m46.teil(ellipse(cx, cy, 78, 30, 0, 22), 0xeab870, { kontur: 3 });
    m46.flach(ellipse(cx - 20, cy + 8, 40, 12, 0, 12), 0xf4cc8c);
    for (let j = 0; j < 4; j++) m46.flach(ellipse(cx - 50 + j * 32 + rz() * 10, cy - 12 + rz() * 22, 8 + rz() * 4, 4.5 + rz() * 2, 0, 8), 0x6a3a22);
  }
  // Süßes am Wegrand und vorn
  for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0), y = WO + 22 + rz() * 12; if (i % 2) bonbon(m46, x, y + 14, 22, BUNT[i % 7], (rz() - 0.5) * 0.8, { kontur: 3 }); else gummi(m46, x, y, 22 + rz() * 10, BUNT[(i + 2) % 7], { kontur: 3 }); }
  for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0), y = 80 + rz() * 160; if (i % 3 === 0) bonbon(m46, x, y + 20, 30, BUNT[i % 7], (rz() - 0.5) * 0.9, { kontur: 3.5 }); else if (i % 3 === 1) gummi(m46, x, y, 30 + rz() * 14, BUNT[(i + 4) % 7], { kontur: 3.5 }); else sahne(m46, x, y, 34, { kontur: 3.5 }); }

  // ---- Regen: Pfützen, Glanz, Spritzer ----
  if (nass) {
    const mp = s46.maler({ kontur: 3, ohneTon: true }), PF = [[230, 392, 150, 30], [720, 340, 190, 34], [1010, 446, 120, 22], [-320, 372, 170, 30], [1500, 402, 180, 32], [1930, 344, 140, 26], [-820, 436, 150, 24], [-1240, 350, 170, 30], [2380, 420, 160, 28], [470, 180, 170, 30], [1250, 140, 150, 26]];
    for (let i = 0; i < 110; i++) { const x = X0 + rz() * (X1 - X0), y = -200 + rz() * 740, w = 40 + rz() * 110; mp.linie([[x, y], [x + w, y]], 3.5, 0xffffff, { alpha: 0.32 }); }
    for (let x = X0 + 20; x < X1; x += 170) mp.flach([[x - 12, WO], [x + 12, WO], [x + 7, WO - 80], [x - 7, WO - 80]], 0xffffff, { alpha: 0.12 });
    for (const [x, y, rx, ry] of PF) { mp.teil(ellipse(x, y, rx, ry, 0, 30), 0x6f7eaa, { kontur: 3 }); mp.flach(ellipse(x + rx * 0.1, y - ry * 0.12, rx * 0.8, ry * 0.7, 0, 26), 0x8696c0); mp.linie(ellipse(x, y, rx - 5, ry - 3, 0, 30).slice(8, 15), 4, 0xe4ecf8); mp.linie([[x - rx * 0.4, y - ry * 0.3], [x + rx * 0.1, y - ry * 0.3]], 3, 0xc4d0e8); }
    const s47 = ort.schicht(47, 1), ringe = [];
    PF.forEach(([x, y, rx, ry], i) => { for (let j = 0; j < 2; j++) { const k = s47.knoten(); k.position.set(x + (j ? rx * 0.3 : -rx * 0.25), y + (j ? -ry * 0.15 : ry * 0.1), 0); const m = s47.maler({ kontur: 0, ohneTon: true, eltern: k }), e = ellipse(0, 0, rx * 0.6, ry * 0.6, 0, 26); m.linie([...e, e[0], e[1]], 3.5, 0xe4ecf8); ringe.push([k, i * 0.37 + j * 0.5]); } });
    const spr = [];
    for (let i = 0; i < 22; i++) { const m = s47.maler({ kontur: 0, ohneTon: true }); for (const a of [-0.7, -0.25, 0.25, 0.7]) m.linie([[Math.sin(a) * 8, 2], [Math.sin(a) * 30, 6 + Math.cos(a) * 30]], 4, 0xe4ecf8); m.mesh.position.set(X0 + 200 + rz() * (X1 - X0 - 400), 250 + rz() * 300, 0); spr.push([m.mesh, rz() * 6.28, 5 + rz() * 3]); }
    ort.jeBild((t) => {
      for (const [k, ph] of ringe) { const u = mod(t * 0.9 + ph, 1), g = 0.06 + 0.94 * u; k.scale.set(g, g, 1); }
      for (const [q, ph, fq] of spr) { const g = Math.max(0.001, Math.sin(t * fq + ph)) ** 2; q.scale.set(0.5 + g * 0.5, g, 1); }
    });
    regen(ort, ort.schicht(28, 0.8), { dichte: 1.8, v: 1100, laenge: 42, alpha: 0.4, seed: 3 });
    regen(ort, ort.schicht(49, 1), { dichte: 1.8, v: 1500, laenge: 70, alpha: 0.55, seed: 5 });
  }

  // ---- Vordergrund ----
  const s84 = ort.schicht(84, 1.12), m84 = s84.maler({ kontur: 5.5 });
  for (let x = X0 - 100, i = 0; x < X1 + 300; x += 250, i++) {
    const xx = x + rz() * 110, y = -90 + rz() * 70;
    if (i % 4 === 0) gummi(m84, xx, y, 120 + rz() * 40, BUNT[i % 7], { kontur: 5.5 }); else if (i % 4 === 1) { sahne(m84, xx, y, 110, { kontur: 5.5 }); kirsche(m84, xx + 6, y + 190, 22, { kontur: 4 }); } else if (i % 4 === 2) bonbon(m84, xx, y + 90, 96, BUNT[(i + 3) % 7], (rz() - 0.5) * 0.7, { kontur: 5.5 }); else lolli(m84, xx, y - 40, 330 + rz() * 60, BUNT[(i * 5) % 7], WEISS, { kontur: 5.5, amp: 6 });
  }
  if (nass) regen(ort, ort.schicht(88, 1.1), { dichte: 2.2, v: 1750, laenge: 95, alpha: 0.7, seed: 7 });
  else treiben(ort, ort.schicht(86, 1.15), { n: 10, farben: [ROT, TUERKIS, GELB, PINK, 0xffffff], bereich: [X0, 0, X1 + 300, 1900], v: 60, fall: 30, groesse: 22, seed: 12, kontur: 2.5 });

  // ---- Kutsche und Schachfiguren-Wachen (optional) ----
  const kutA = Array.isArray(opt.kutsche) ? opt.kutsche : null, HALT = 760;
  if (kutA) {
    const sK = ort.schicht(50, 1), sKv = ort.schicht(66, 1), kn = sK.knoten(), knv = sKv.knoten();
    const mk = sK.maler({ kontur: 5, eltern: kn }), mv = sKv.maler({ kontur: 5, eltern: knv });
    // Wagenkasten (Torte): Biskuit-Unterbau, Sahne, Rosa-Glasur; Fenster = dunkle Öffnung
    mk.teil([[-520, 120], [520, 120], [540, 360], [500, 440], [-500, 440], [-540, 360]], 0xf6cc80, { kontur: 5, glatt: 0, schatten: 16, schraffur: false });
    mk.teil([[-520, 440], [520, 440], [500, 620], [380, 700], [-380, 700], [-500, 620]], ROSA, { kontur: 5, glatt: 0, schatten: 14, schraffur: false });
    mk.teil([[-420, 700], [420, 700], [340, 790], [-340, 790]], WEISS, { kontur: 5, glatt: 0 });
    for (let i = 0; i < 8; i++) { const x = -400 + i * 115; sahne(mk, x, 700, 40, { kontur: 4 }); }
    mk.kreis(0, 800, 40, ROT, { kontur: 4, n: 12 });
    mk.rechteck(-230, 330, 460, 250, 0x3a2a40, { kontur: 5 }); mk.teil(ellipse(0, 580, 230, 70, 0, 20).filter(([, y]) => y >= 580), 0x3a2a40, { kontur: 0 });
    mk.rechteck(-230, 330, 460, 10, 0x2a1c30, { kontur: 0 });
    for (const sx of [-1, 1]) { mk.linie([[sx * 300, 460], [sx * 300, 640]], 8, WEISS); mk.kreis(sx * 300, 650, 22, GELB, { kontur: 3.5, n: 10 }); }
    // Vorderwand unter dem Fenster + Fensterrahmen + Armreife auf dem Brett (liegen vor der Figur)
    mv.teil([[-520, 120], [520, 120], [540, 360], [230, 360], [-230, 360], [-540, 360]], 0xf6cc80, { kontur: 5, glatt: 0, schatten: 10, schraffur: false });
    mv.rechteck(-520, 250, 1040, 30, ROSA, { kontur: 4 }); for (let i = 0; i < 11; i++) { sahne(mv, -480 + i * 96, 360, 34, { kontur: 3.5 }); mv.kreis(-480 + i * 96, 200, 16, i % 2 ? ROT : GOLD, { kontur: 3, n: 10 }); }
    mv.rechteck(-250, 340, 500, 36, ROSA, { kontur: 5 }); mv.rechteck(-264, 330, 528, 14, WEISS, { kontur: 4 });
    for (let i = 0; i < 3; i++) { mv.kreis(-120 + i * 44, 396, 18, GOLD, { kontur: 3, n: 14 }); mv.kreis(-120 + i * 44, 396, 10, 0x3a2a40, { kontur: 0, n: 10 }); }
    // Räder aus Keksen/Lollis (drehen), Deichsel
    const raeder = [];
    for (const rx of [-340, 340]) { const rk = sKv.knoten(knv); rk.position.set(rx, 150, 0); const m = sKv.maler({ kontur: 5, eltern: rk }); m.kreis(0, 0, 150, BISKUIT, { kontur: 5, n: 28 }); m.kreis(0, 0, 100, SCHOKO, { kontur: 4, n: 24 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.linie([[0, 0], [Math.cos(a) * 140, Math.sin(a) * 140]], 12, CREME); } m.kreis(0, 0, 24, GOLD, { kontur: 3.5, n: 10 }); raeder.push(rk); }
    mk.linie([[540, 260], [760, 200]], 18, SCHOKO);
    ort.jeBild((t) => {
      const u = sm(kutA[0], kutA[1], t), x = -1300 + (HALT + 1300) * (1 - (1 - u) * (1 - u)), fahrt = (1 - u) * (u > 0 ? 1 : 0) + (t < kutA[0] ? 0 : 0.0), v = (t >= kutA[0] && t < kutA[1]) ? 1 : 0, fed = Math.sin(t * 7) * 5 * v;
      kn.position.set(x, 420 + fed, 0); knv.position.set(x, 420 + fed, 0); void fahrt;
      for (const r of raeder) r.rotation.z = -(x / 150);
    });
    // Pferd aus Kuchenteig? Stattdessen Zuckerstangen-Deichsel und Bonbon-Laternen
    // Wachen: Schachfiguren-Soldaten in zwei Reihen (Bauern), Speer, marschieren mit der Kutsche
    if (opt.wachen) {
      for (let reihe = 0; reihe < 2; reihe++) for (let i = 0; i < 5; i++) {
        const sW = ort.schicht(52 + reihe, 1), k2 = sW.knoten(), m = sW.maler({ kontur: 4, eltern: k2 }), c = reihe ? 0x2a2a38 : 0xf4efe6, c2 = reihe ? 0x4a4a5c : 0xd8d0c0, H = 520;
        m.teil([[-90, 0], [90, 0], [84, 40], [-84, 40]], c, { kontur: 4 }); m.teil([[-60, 40], [60, 40], [42, 250], [-42, 250]], c, { kontur: 4, glatt: 1, schatten: 8, schraffur: false });
        m.rechteck(-70, 250, 140, 28, c2, { kontur: 4 }); m.kreis(0, 340, 62, c, { kontur: 4, n: 20 }); m.teil([[-50, 380], [-30, 450], [0, 410], [30, 450], [50, 380]], ROT, { kontur: 3.5 });
        m.kreis(-18, 350, 7, 0x14141c, { kontur: 0, n: 8 }); m.kreis(24, 350, 7, 0x14141c, { kontur: 0, n: 8 });
        m.linie([[70, 130], [70, 560]], 12, 0x6a4a2a); m.teil([[58, 560], [82, 560], [70, 620]], 0xc8ccd4, { kontur: 3.5 });
        const bx = -1600 - i * 200 - reihe * 90, ph = i * 0.7 + reihe * 0.4;
        ort.jeBild((t) => { const u = sm(kutA[0], kutA[1], t), vor = (t >= kutA[0] && t < kutA[1] + 1.2) ? 1 : 0, go = sm(kutA[0], kutA[1] + 1.2, t); void vor; k2.position.set(bx + (HALT + 1700 + 300 * reihe - 160 * i + (reihe ? -80 : 0)) * go + (HALT * 0) , 420 - reihe * 70 + Math.abs(Math.sin(t * 5 + ph)) * 16 * (go < 1 ? 1 : 0), 0); k2.rotation.z = Math.sin(t * 5 + ph) * 0.06 * (go < 1 ? 1 : 0); void u; });
      }
    }
  }
  return ort.fertig({ mitte: [540, 420], links: [220, 420], rechts: [860, 420], sanji: [360, 420], ruffy: [720, 420], schloss: [SX, f14(SX)], fluss: [540, 720], zaun: [540, 496], kutscheHalt: [HALT, 420], kutscheFenster: [HALT, 560], wache: [HALT + 700, 420] });
}

// =====================================================================================================
// Teil „hochzeit“ (Dachterrasse)
// =====================================================================================================
const BALLON = [0xff3c6c, ROSA, 0x7ad8f0, GELB, LILA, 0xffffff, 0xff8a2a];
function ballonForm(m, x, y, g, f) {
  m.teil([[x, y - g * 1.02], [x - g * 0.16, y - g * 1.2], [x + g * 0.16, y - g * 1.2]], f, { kontur: 2.5 });
  m.teil(ellipse(x, y, g * 0.82, g, 0, 26), f, { schatten: g * 0.1, schraffur: g * 0.24 });
  m.flach(ellipse(x - g * 0.34, y + g * 0.42, g * 0.16, g * 0.26, 0.4, 10), 0xffffff, { alpha: 0.75 });
}
/** Ballon-Traube an einem Punkt festgebunden; jede Schnur schwingt für sich. */
function ballons(ort, s, x, y, n, seed, o = {}) {
  const r = zufall(seed);
  for (let i = 0; i < n; i++) {
    const k = s.knoten(); k.position.set(x, y, 0);
    const m = s.maler({ kontur: o.kontur ?? 3.5, eltern: k }), len = (o.len ?? 300) * (0.75 + 0.5 * r()), g = (o.g ?? 58) * (0.9 + 0.25 * r()), w0 = ((i + 0.5) / n - 0.5) * (o.spreiz ?? 0.9), ph = r() * 6.28;
    m.linie([[0, 0], [len * 0.1, len * 0.5], [0, len - g]], 2.5, 0x4a3a4a);
    ballonForm(m, 0, len, g, BALLON[(i + seed) % 7]);
    ort.jeBild((t) => { k.rotation.z = -w0 + Math.sin(t * 0.9 + ph) * 0.07 + Math.sin(t * 0.37 + ph * 2) * 0.04; });
  }
}
/** Wimpelkette von a nach b mit Durchhang; Wimpel flattern. */
function wimpel(m, a, b, sag, o = {}) {
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (o.teil ?? 84))), P = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(Math.PI * u)], L = o.lang ?? 78, pts = [];
  for (let i = 0; i <= n * 3; i++) pts.push(P(i / (n * 3)));
  for (let i = 0; i < n; i++) {
    const p0 = P((i + 0.06) / n), p1 = P((i + 0.94) / n), ym = (p0[1] + p1[1]) / 2;
    m.wiege((x, y) => { const k = (ym - y) / L; return k > 0.3 ? [10 * k, 3 * k, i * 1.3 + a[0] * 0.01, 3.4] : null; });
    m.teil([p0, p1, [(p0[0] + p1[0]) / 2, ym - L]], BALLON[i % 5], { kontur: 3 });
  }
  m.wiege(null); m.linie(pts, 8, m.kf); m.linie(pts, 4, CREME);
}
/** Runder gedeckter Tisch. (x, y) Mitte am Boden, s Maßstab (1 = 360 px hoch, 430 px breit). */
function tisch(ort, sch, m, x, y, s, i, o = {}) {
  const H = 360 * s, rx = 215 * s, ry = 44 * s, hem = y + H * 0.4, w = (2 * rx) / 8, kw = m.kontur;
  const hy = (xx) => hem - ry * 0.8 * Math.sqrt(Math.max(0, 1 - ((xx - x) / rx) ** 2));
  schattenEllipse(m, x + 30 * s, y - 2, rx * 0.8, 20 * s, o.boden ?? 0xe4b4c0);
  m.teil(ellipse(x, y + 6 * s, 96 * s, 20 * s, 0, 20), GOLD, { schatten: 4 * s, schraffur: false }); m.rechteck(x - 17 * s, y + 8 * s, 34 * s, H * 0.5, GOLD, { schatten: 5 * s, gleich: true, schraffur: false });
  const p = [[x - rx, y + H]];
  for (let j = 0; j < 8; j++) { const xa = x - rx + j * w; p.push([xa, hy(xa)], [xa + w / 2, hy(xa + w / 2) - 30 * s]); }
  p.push([x + rx, hy(x + rx)], [x + rx, y + H]);
  m.teil(p, WEISS, { schatten: 12 * s, schraffur: 30 * s, schattenFarbe: 0xe8c2d4 });
  for (let j = 1; j < 8; j++) { const xa = x - rx + j * w; m.linie([[xa, y + H - ry * Math.sqrt(Math.max(0, 1 - ((xa - x) / rx) ** 2)) - 8 * s], [xa, hy(xa) + 6 * s]], 2.5, 0xe8c2d4); m.teil(herz(xa - w / 2, hy(xa - w / 2) + 34 * s, 15 * s, 0, 16), j % 2 ? PINK : ROT, { kontur: 2.5 }); }
  m.teil(ellipse(x, y + H, rx, ry, 0, 40), WEISS, {}); m.teil(ellipse(x, y + H, rx * 0.74, ry * 0.7, 0, 30), 0xffc2d6, { kontur: 2.5 });
  // Gedeck: Teller mit Tortenstück, Gläser, Törtchen in der Mitte, Kerze
  for (const sx of [-1, 1]) {
    const px = x + sx * rx * 0.58, py = y + H - 4 * s;
    m.teil(ellipse(px, py, 56 * s, 14 * s, 0, 20), 0xffffff, { kontur: 2.5 }); m.teil(ellipse(px, py, 38 * s, 9 * s, 0, 16), 0xf4e8ee, { kontur: 2 });
    m.teil([[px - 24 * s, py], [px + 26 * s, py], [px + 26 * s, py + 34 * s], [px - 24 * s, py + 34 * s]], sx < 0 ? 0xffb3cc : BISKUIT, { kontur: 2.5 }); m.linie([[px - 24 * s, py + 17 * s], [px + 26 * s, py + 17 * s]], 4 * s, WEISS); m.teil(ellipse(px, py + 36 * s, 27 * s, 7 * s, 0, 12), sx < 0 ? WEISS : SCHOKO, { kontur: 2.5 }); kirsche(m, px, py + 38 * s, 7 * s, { kontur: 2 });
    const gx = x + sx * rx * 0.26, gy = y + H + 8 * s;
    m.linie([[gx, gy], [gx, gy + 36 * s]], 4 * s, 0xb8d8e8); m.teil(ellipse(gx, gy, 15 * s, 4 * s, 0, 10), 0xd8f2fa, { kontur: 2 }); m.teil([[gx - 14 * s, gy + 36 * s], [gx + 14 * s, gy + 36 * s], [gx + 19 * s, gy + 78 * s], [gx - 19 * s, gy + 78 * s]], 0xd8f2fa, { kontur: 2.5 }); m.flach([[gx - 14 * s, gy + 38 * s], [gx + 14 * s, gy + 38 * s], [gx + 17 * s, gy + 62 * s], [gx - 17 * s, gy + 62 * s]], sx < 0 ? 0xff7aa8 : 0xffc04a);
  }
  m.teil(ellipse(x, y + H + 4 * s, 60 * s, 12 * s, 0, 18), GOLD, { kontur: 2.5 }); m.rechteck(x - 44 * s, y + H + 8 * s, 88 * s, 46 * s, i % 2 ? 0xffb3cc : SCHOKO, { kontur: 3, schatten: 5 * s, gleich: true, schraffur: false }); glasur(m, x - 44 * s, x + 44 * s, y + H + 54 * s, 18 * s, WEISS, i + 3, { kontur: 2.5 });
  const [fx, fy] = kerze(m, x, y + H + 56 * s, 16 * s, 66 * s, PINK, { kontur: 2.5 });
  flamme(ort, sch, null, fx, fy, 15 * s, i + 20);
  void kw;
}
/** Stuhl mit Herzlehne von vorn. (x, y) Mitte am Boden. */
function stuhl(m, x, y, s) {
  for (const sx of [-1, 1]) m.rechteck(x + sx * 52 * s - 7 * s, y, 14 * s, 430 * s, GOLD, { schatten: 3 * s, gleich: true, schraffur: false });
  m.teil(herz(x, y + 400 * s, 78 * s, 0, 30), GOLD, { schatten: 5 * s, schraffur: false }); m.teil(herz(x, y + 398 * s, 58 * s, 0, 30), ROSA, { kontur: 3 }); m.flach(ellipse(x - 26 * s, y + 420 * s, 12 * s, 7 * s, 0.5, 8), 0xffd0e0);
  m.rechteck(x - 66 * s, y + 196 * s, 132 * s, 34 * s, ROSA, { glatt: 1, schatten: 5 * s, schraffur: false }); m.rechteck(x - 70 * s, y + 186 * s, 140 * s, 14 * s, GOLD, {});
}
function konfetti(ort, s, o) {
  const r = zufall(o.seed), P = 2100, m = s.maler({ kontur: 0 }), kop = Math.ceil(ort.hoehe / P) + 2;
  for (let i = 0; i < o.n; i++) {
    const x = ort.x0 - 300 + r() * (ort.breite + 600), y = r() * P, g = o.g * (0.7 + 0.6 * r()), w = r() * 3.1, ph = r() * 6.28, f = BALLON[i % 7];
    m.wiege(() => [30, 10, ph, 1.4 + (i % 4) * 0.4]);
    for (let k = 0; k < kop; k++) m.flach(schiebe(drehe(R(-g, -g * 0.42, g, g * 0.42), w), x, ort.y0 + y + k * P), f);
  }
  m.wiege(null);
  ort.jeBild((t) => { m.mesh.position.y = -mod(t * o.v, P); });
}

function hochzeit(b) {
  const ort = new Ort(b, { breite: 2600, hoehe: 3300, boden: 420 });
  const X0 = ort.x0 - 700, X1 = ort.x1 + 700, rz = zufall(53), FB = 640, HY = 980, DU = [0xffe2e0, 0.14], fl = [];
  const BUNT = [ROT, TUERKIS, GELB, LILA, PINK, 0x58d07a, 0xff8a2a];

  // ---- Himmel mit rosa Wolken ----
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, HY - 250, 3250, [0xffe4d2, 0xffc8da, 0xe0c6f0, 0xaecdf6, 0x80baf2, 0x60a6ea]);
  m0.flach(ellipse(210, 1580, 230, 230, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(210, 1580, 160, 160, 0, 40), 0xffffff, { alpha: 0.22 }); m0.flach(ellipse(210, 1580, 96, 96, 0, 40), 0xfffbe0);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -700, y: 1900, b: 560, h: 140, v: 13, seed: 2, farbe: 0xffd2e2 }, { x: 420, y: 1740, b: 520, h: 130, v: 17, seed: 5 }, { x: 1500, y: 1860, b: 480, h: 120, v: 11, seed: 7, farbe: 0xffd2e2 }, { x: 900, y: 2160, b: 640, h: 160, v: 15, seed: 9, farbe: 0xffd2e2 }, { x: -200, y: 1380, b: 320, h: 70, v: 20, seed: 4, farbe: 0xffd2e2 }, { x: 1150, y: 1440, b: 340, h: 76, v: 16, seed: 6 }, { x: 100, y: 2460, b: 600, h: 150, v: 14, seed: 8 }, { x: 1700, y: 2600, b: 560, h: 140, v: 18, seed: 3, farbe: 0xffd2e2 }, { x: 700, y: 2820, b: 620, h: 150, v: 12, seed: 12 }], { kontur: 3, schattenFarbe: 0xf0a0c0 });
  voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1350, y1: 2100, groesse: 24, v: 70, kontur: 2, seed: 15 });

  // ---- Blick über die Süßigkeiten-Insel ----
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5, dunst: DU });
  m1.rechteck(X0, 200, X1 - X0, HY - 200, 0x5cc8e2, { kontur: 2.5 });
  m1.wiege((x) => [14, 0, x * 0.03, 1.7]);
  for (let i = 0; i < 60; i++) { const y = HY - 14 - rz() * rz() * 160, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x3aa8cc); }
  m1.wiege(null);
  for (const [x, r, f1, f2, f3] of [[-520, 240, 0xffb6d0, 0xfff0c0, 0xa8e6c8], [1620, 280, 0xa8e6c8, 0xffb6d0, 0xfff0c0], [1080, 150, 0xfff0c0, 0xc8b4f4, 0xffb6d0], [60, 170, 0xc8b4f4, 0xfff0c0, 0xa8e6c8], [2250, 200, 0xffb6d0, 0xa8e6c8, 0xfff0c0]]) {
    klumpen(m1, [[x - r * 0.7, HY + r * 0.1, r * 0.75, r * 0.55]], f2, { kontur: 2.5, schatten: r * 0.05 }); klumpen(m1, [[x + r * 0.7, HY + r * 0.05, r * 0.7, r * 0.5]], f3, { kontur: 2.5, schatten: r * 0.05 });
    klumpen(m1, [[x, HY + r * 0.35, r * 0.8, r * 0.75]], f1, { kontur: 2.5, schatten: r * 0.05 }); glasur(m1, x - r * 0.5, x + r * 0.5, HY + r * 1.02, r * 0.22, SCHOKO, x, { kontur: 2.5 }); kirsche(m1, x, HY + r * 1.06, r * 0.1, { kontur: 2 });
  }
  const s12 = ort.schicht(12, 0.4), m12 = s12.maler({ kontur: 3, dunst: [0xffe2e0, 0.06] });
  const f12 = (x) => 930 + 50 * Math.sin(x * 0.0034 + 1) + 26 * Math.sin(x * 0.009), f13 = (x) => 840 + 40 * Math.sin(x * 0.0042 + 3) + 20 * Math.sin(x * 0.011);
  for (let x = X0; x < X1; x += 44) m12.kreis(x, f12(x) + 2, 26, WEISS, { kontur: 3, n: 12 });
  huegel(m12, f12, X0, X1, 200, 0xffa4c2, { kontur: 0 });
  for (let i = 0; i < 26; i++) { const x = X0 + 80 + i * 124 + rz() * 60, y = f12(x) - 16, h = 130 + rz() * 70; if (i % 3 === 0) lolli(m12, x, y, h, BUNT[i % 7], WEISS, { kontur: 2.5, amp: 2 }); else if (i % 3 === 1) watte(m12, x, y, h, i % 2 ? 0xffd0e0 : 0xa8dcf4, { kontur: 2.5, amp: 2 }); else zstange(m12, x, y, h * 0.9, { kontur: 2.5, seite: i % 2 ? 1 : -1 }); }
  for (let x = X0; x < X1; x += 44) m12.kreis(x, f13(x) + 2, 26, WEISS, { kontur: 3, n: 12 });
  huegel(m12, f13, X0, X1, 200, 0xf2bc68, { kontur: 0 });
  for (let i = 0; i < 60; i++) { const x = X0 + rz() * (X1 - X0); m12.flach(ellipse(x, f13(x) - 40 - rz() * 100, 12, 6, 0, 8), 0xdc9c48); }
  for (let i = 0; i < 20; i++) { const x = X0 + 60 + i * 162 + rz() * 70, y = f13(x) - 18; if (i % 2) gummi(m12, x, y, 40 + rz() * 20, BUNT[(i * 3) % 7], { kontur: 3 }); else lolli(m12, x, y, 170 + rz() * 60, BUNT[(i * 5) % 7], WEISS, { kontur: 3, amp: 3 }); }
  // Kerzentürme des Schlosses links und rechts
  const s16 = ort.schicht(16, 0.6), m16 = s16.maler({ kontur: 4.5, dunst: [0xffe2e0, 0.05] });
  for (const [x, f, h] of [[-470, TUERKIS, 1780], [1550, PINK, 1900], [-1300, GELB, 1500], [2300, LILA, 1600]]) {
    const [fx, fy] = kerze(m16, x, 100, 230, h - 100, f, { st: 190 });
    for (const yy of [900, 1200, 1500]) if (yy < h - 150) { m16.teil(bogenForm(x, yy, 74, 120), 0x6a3a22, { kontur: 3.5 }); m16.teil(bogenForm(x, yy + 8, 56, 104), 0xfff2a0, { kontur: 0 }); m16.linie([[x, yy + 8], [x, yy + 110]], 3.5, 0x6a3a22); }
    glasur(m16, x - 130, x + 130, h + 4, 70, WEISS, x, { schattenFarbe: 0xe8c2d4 });
    fl.push([s16, fx, fy + 10, 54]);
  }
  // frei aufsteigende Ballons
  const s18 = ort.schicht(18, 0.7);
  for (let i = 0; i < 9; i++) {
    const m = s18.maler({ kontur: 3 }), g = 44 + (i % 3) * 8, x = X0 + 250 + ((i * 397) % (X1 - X0 - 500)), y0 = (i * 733) % 2900, v = 50 + (i % 4) * 14;
    m.wiege((xx, yy) => (yy < -g ? [10 * Math.min(1, (-g - yy) / 120), 0, yy * 0.03, 2.4] : null));
    const sl = []; for (let j = 0; j <= 8; j++) sl.push([0, -g - j * 22]); m.linie(sl, 2.5, 0x4a3a4a); m.wiege(null);
    ballonForm(m, 0, 0, g, BALLON[(i * 3) % 7]);
    ort.jeBild((t) => { m.mesh.position.set(x + Math.sin(t * 0.5 + i * 1.9) * 46, 480 + mod(y0 + v * t, 2900), 0); m.mesh.rotation.z = Math.sin(t * 0.7 + i) * 0.1; });
  }

  // ---- Geländer aus Zuckerstangen ----
  const s26 = ort.schicht(26, 1), mg = s26.maler({ kontur: 4 });
  mg.linie([[X0, FB + 96], [X1, FB + 96]], 22, mg.kf); mg.linie([[X0, FB + 96], [X1, FB + 96]], 14, WEISS);
  for (let x = X0 + 30, i = 0; x < X1; x += 170, i++) {
    for (const dx of [57, 113]) pfosten(mg, x + dx, FB - 10, 14, 200, i % 2 ? TUERKIS : ROSA, { kontur: 3, st: 26 });
    mg.teil(herz(x + 85, FB + 150, 24, 0, 20), ROT, { kontur: 3 });
  }
  mg.linie([[X0, FB + 200], [X1, FB + 200]], 40, mg.kf); mg.linie([[X0, FB + 200], [X1, FB + 200]], 32, PINK); mg.linie([[X0, FB + 209], [X1, FB + 209]], 6, 0xffb6d0);
  for (let x = X0 + 30, i = 0; x < X1; x += 170, i++) { pfosten(mg, x, FB - 10, 34, 236, ROT, { kontur: 4, st: 44 }); gummi(mg, x, FB + 226, 30, BUNT[i % 7], { kontur: 3.5 }); }
  const s27 = ort.schicht(27, 1);
  [[-1160, 3], [-650, 4], [-140, 3], [80, 4], [1000, 4], [1220, 3], [1730, 4], [2240, 3]].forEach(([x, n], i) => ballons(ort, s27, x, FB + 230, n, i * 3 + 1, { len: 330 + (i % 3) * 70 }));

  // ---- Boden: Fliesen, Teppich ----
  const s30 = ort.schicht(30, 1), mb = s30.maler({ kontur: 3 }), ys = [FB, 596, 544, 482, 408, 320, 214, 88, -64, -250, -480, -760, -1100];
  mb.rechteck(X0, -1100, X1 - X0, FB + 1100, 0xfff2e0, { kontur: 4 });
  for (let r = 0; r < ys.length - 1; r++) { const h = ys[r] - ys[r + 1], w = h * 2.6; for (let x = X0 - (r % 2) * w * 0.5, i = 0; x < X1; x += w, i++) if (i % 2) mb.flach(R(x, ys[r + 1], x + w, ys[r]), 0xffc8da); mb.linie([[X0, ys[r + 1]], [X1, ys[r + 1]]], 2.5, 0xeaa4bc); }
  mb.rechteck(X0, FB - 16, X1 - X0, 16, PINK, { kontur: 3 });
  mb.teil([[440, 470], [640, 470], [740, -1100], [340, -1100]], 0xe8346c, { kontur: 4 }); mb.linie([[452, 470], [362, -1100]], 9, GOLD); mb.linie([[628, 470], [718, -1100]], 9, GOLD);
  for (const y of [300, 60]) mb.teil(herz(540, y, 46 + (300 - y) * 0.05, 0, 26, 0.5), 0xff7aa0, { kontur: 0 });
  schattenEllipse(mb, 600, FB - 46, 520, 30, 0xe8b8c6);

  // ---- Hochzeitstorte ----
  const s32 = ort.schicht(32, 1), mt = s32.maler({ kontur: 5 }), TX = 540, TY = FB - 24;
  const TW = [720, 600, 490, 390, 300, 220], TH = [340, 320, 300, 280, 250, 220], TF = [CREME, 0xffb3cc, CREME, SCHOKO, 0xffb3cc, CREME], TG = [ROSA, WEISS, SCHOKO, WEISS, WEISS, ROSA], tops = [];
  mt.rechteck(TX - 400, TY - 22, 800, 26, GOLD, { schatten: 6, gleich: true, schraffur: false });
  for (let i = 0, y = TY; i < 6; i++) {
    const x0 = TX - TW[i] / 2, x1 = TX + TW[i] / 2, h = TH[i], hell = TF[i] !== SCHOKO;
    mt.rechteck(x0, y, TW[i], h, TF[i], { schatten: 14, gleich: true, schraffur: 40 });
    if (i === 0) for (let x = x0 + 20; x < x1 - 8; x += 40) mt.kreis(x, y + 14, 14, WEISS, { kontur: 2.5, n: 10 });
    if (i % 3 === 0) {                                                                  // Girlanden mit Herzen
      const n = Math.round(TW[i] / 130), w = TW[i] / n;
      for (let j = 0; j < n; j++) { const sl = []; for (let q = 0; q <= 10; q++) sl.push([x0 + (j + q / 10) * w, y + h * 0.66 - 52 * Math.sin((Math.PI * q) / 10)]); mt.linie(sl, 13, mt.kf); mt.linie(sl, 7, PINK); }
      for (let j = 1; j < n; j++) mt.teil(herz(x0 + j * w, y + h * 0.66, 22, 0, 20), ROT, { kontur: 3 });
      for (let j = 0; j < n; j++) mt.kreis(x0 + (j + 0.5) * w, y + h * 0.3, 15, ROSA, { kontur: 3, n: 12 });
    } else if (i % 3 === 1) {                                                           // Herzen-Reihe
      const n = Math.round(TW[i] / 110), w = TW[i] / n;
      for (let j = 0; j < n; j++) { mt.teil(herz(x0 + (j + 0.5) * w, y + h * 0.5, 34, 0, 26), WEISS, { kontur: 3 }); mt.teil(herz(x0 + (j + 0.5) * w, y + h * 0.5, 18, 0, 20), ROT, { kontur: 0 }); }
      mt.linie([[x0, y + h * 0.2], [x1, y + h * 0.2]], 10, WEISS); mt.linie([[x0, y + h * 0.2 - 7], [x1, y + h * 0.2 - 7]], 2.5, 0xe884a8);
    } else {                                                                            // Rosetten und Punkte
      const n = Math.round(TW[i] / 96), w = TW[i] / n, f = hell ? PINK : WEISS;
      for (let j = 0; j < n; j++) { const cx = x0 + (j + 0.5) * w, cy = y + h * (j % 2 ? 0.58 : 0.4); for (let q = 0; q < 6; q++) mt.kreis(cx + Math.cos(q * 1.047) * 16, cy + Math.sin(q * 1.047) * 16, 10, f, { kontur: 2.5, n: 10 }); mt.kreis(cx, cy, 9, GELB, { kontur: 2.5, n: 10 }); }
    }
    glasur(mt, x0, x1, y + h, 74, TG[i], 10 + i, {});
    y += h; tops.push(y);
  }
  for (let i = 0; i < 6; i++) {                                                         // Sahne, Früchte, Kerzen auf den Absätzen
    const y = tops[i] + 4, a = TW[i] / 2 - 44, n = Math.max(2, Math.round((2 * a) / 100));
    if (i < 5 && i % 2 === 0) for (const sx of [-1, 1]) { const [fx, fy] = kerze(mt, TX + sx * (TW[i] / 2 - 22), y, 26, 150, i % 4 ? TUERKIS : PINK, { kontur: 3.5 }); fl.push([s32, fx, fy, 15]); }
    for (let j = 0; j <= n; j++) { const x = TX - a + (2 * a * j) / n; if (i === 5 && Math.abs(x - TX) < 80) continue; if (j % 2 === 0) sahne(mt, x, y, 32, { kontur: 3.5 }); else if ((i + j) % 4 === 1) erdbeere(mt, x, y + 2, 25, { kontur: 3 }); else if ((i + j) % 4 === 3) { kirsche(mt, x - 14, y, 15, { kontur: 3 }); kirsche(mt, x + 16, y, 13, { kontur: 3 }); } else { mt.teil(ellipse(x, y + 20, 30, 22, 0, 16), 0xffa030, { kontur: 3 }); mt.flach(ellipse(x, y + 20, 22, 15, 0, 14), 0xffc860); for (let q = 0; q < 3; q++) mt.linie([[x - Math.cos(q * 1.05) * 20, y + 20 - Math.sin(q * 1.05) * 14], [x + Math.cos(q * 1.05) * 20, y + 20 + Math.sin(q * 1.05) * 14]], 2, 0xffa030); } }
  }
  // Brautpaar-Podest ganz oben
  const PY = tops[5];
  mt.rechteck(TX - 86, PY, 172, 34, ROSA, { schatten: 5, gleich: true, schraffur: false }); mt.rechteck(TX - 96, PY + 30, 192, 12, GOLD, { kontur: 3 });
  const hb = herz(TX, PY + 42 + 170, 150, 0, 40); mt.linie([...hb, hb[0], hb[1]], 30, mt.kf); mt.linie([...hb, hb[0], hb[1]], 20, WEISS);
  hb.forEach(([x, y], j) => { if (j % 2 === 0) mt.kreis(x, y, 17, j % 4 ? ROT : PINK, { kontur: 3, n: 12 }); });
  mt.teil([[TX - 62, PY + 42], [TX - 18, PY + 42], [TX - 22, PY + 132], [TX - 58, PY + 132]], 0x2a2a3a, { glatt: 1 }); mt.flach([[TX - 46, PY + 132], [TX - 34, PY + 132], [TX - 40, PY + 96]], 0xffffff); mt.kreis(TX - 40, PY + 152, 21, 0xf2c4a0, { n: 16 }); mt.teil(ellipse(TX - 40, PY + 166, 22, 12, 0, 12), 0xf0d060, { kontur: 3 });
  mt.teil([[TX + 4, PY + 42], [TX + 80, PY + 42], [TX + 56, PY + 110], [TX + 58, PY + 132], [TX + 26, PY + 132], [TX + 28, PY + 110]], 0xffffff, { glatt: 1, schatten: 4, schraffur: false, schattenFarbe: 0xe8c2d4 });
  mt.teil([[TX + 20, PY + 170], [TX + 10, PY + 96], [TX + 26, PY + 100], [TX + 30, PY + 160]], 0xff8a3c, { glatt: 1, kontur: 3 }); mt.kreis(TX + 42, PY + 152, 21, 0xf2c4a0, { n: 16 }); mt.teil(ellipse(TX + 40, PY + 167, 24, 12, 0, 12), 0xff8a3c, { kontur: 3 }); mt.teil(herz(TX + 44, PY + 186, 9, 0, 12), ROT, { kontur: 2 });

  // ---- Altar-Podest und Blumenbogen ----
  const s34 = ort.schicht(34, 1), ma = s34.maler({ kontur: 4.5 });
  schattenEllipse(ma, 580, 468, 370, 16, 0xe8b8c6);
  ma.rechteck(200, 470, 680, 42, 0xf4a4c0, { schatten: 6, gleich: true, schraffur: false }); ma.teil([[200, 512], [880, 512], [846, 560], [234, 560]], 0xfff6f8, {});
  ma.rechteck(270, 544, 540, 46, 0xf4a4c0, { schatten: 6, gleich: true, schraffur: false }); ma.teil([[270, 590], [810, 590], [780, 634], [300, 634]], 0xfff6f8, {});
  for (const [ya, yb, e] of [[470, 512, 0], [512, 560, 6], [544, 590, 0], [590, 634, 5]]) ma.flach([[444, ya], [636, ya], [636 - e, yb], [444 + e, yb]], e ? 0xf0507e : 0xd82c62);
  for (const x of [222, 858]) { for (let j = 0; j < 3; j++) ma.kreis(x + (j - 1) * 20, 528 + (j % 2) * 10, 14, j % 2 ? WEISS : ROSA, { kontur: 2.5, n: 10 }); }
  const BX0 = 250, BX1 = 830, BY = 556, BH = 760;
  for (const x of [BX0, BX1]) { ma.rechteck(x - 36, BY, 72, 26, GOLD, { schatten: 4, gleich: true, schraffur: false }); pfosten(ma, x, BY + 26, 46, BH, x < 540 ? PINK : TUERKIS, { kontur: 4.5, st: 60 }); ma.rechteck(x - 34, BY + BH + 20, 68, 22, GOLD, {}); }
  const bg = []; for (let i = 0; i <= 30; i++) { const a = Math.PI - (Math.PI * i) / 30; bg.push([540 + Math.cos(a) * 290, BY + BH + 40 + Math.sin(a) * 250]); }
  ma.linie(bg, 52, ma.kf); ma.linie(bg, 42, WEISS);
  bg.forEach(([x, y], i) => { if (i % 2) { for (const d of [-1, 1]) ma.teil(schiebe(drehe([[0, 0], [34, 12], [58, 0], [34, -12]], d * 0.9 + (i - 15) * 0.1), x, y), 0x3fae4a, { kontur: 2.5 }); } });
  bg.forEach(([x, y], i) => { const f = [ROT, WEISS, ROSA, 0xff5a8a][i % 4]; ma.kreis(x, y, 30, f, { kontur: 3, n: 14 }); ma.kreis(x - 4, y + 4, 15, heller(f, 0.4), { kontur: 0, n: 10 }); ma.kreis(x - 2, y + 2, 6, f === WEISS ? GELB : dunkler(f, 0.25), { kontur: 0, n: 8 }); });
  ma.teil(herz(540, BY + BH + 320, 84, 0, 34), GOLD, { schatten: 6, schraffur: false }); ma.teil(herz(540, BY + BH + 318, 64, 0, 34), ROT, { kontur: 3, schatten: 6, schraffur: 16 }); ma.flach(ellipse(512, BY + BH + 342, 14, 8, 0.5, 8), 0xff9aa8);
  // pendelnde Herzen im Bogen
  [[400, 150, PINK], [540, 110, ROT], [680, 150, PINK]].forEach(([x, len, f], i) => { const yy = BY + BH + 40 + 250 * Math.sqrt(1 - ((x - 540) / 290) ** 2) - 24, k = s34.knoten(); k.position.set(x, yy, 0); const m = s34.maler({ kontur: 3, eltern: k }); m.linie([[0, 0], [0, -len]], 3, 0x4a3a4a); m.teil(herz(0, -len - 22, 30, 0, 22), f, { schatten: 4, schraffur: false }); ort.jeBild((t) => { k.rotation.z = Math.sin(t * 1.3 + i * 1.4) * 0.16; }); });
  ballons(ort, s34, BX0 - 6, BY + BH + 30, 3, 31, { len: 250, spreiz: 0.7, g: 50 }); ballons(ort, s34, BX1 + 6, BY + BH + 30, 3, 37, { len: 250, spreiz: 0.7, g: 50 });

  // ---- hintere Tische mit Stühlen ----
  const s36 = ort.schicht(36, 1), mh = s36.maler({ kontur: 4 });
  [-300, 1380, -880, 1960].forEach((x, i) => { stuhl(mh, x - 230, 584, 0.8); stuhl(mh, x + 230, 584, 0.8); tisch(ort, s36, mh, x, 566, 0.8, i); });

  // ---- Masten mit Wimpelketten ----
  const s40 = ort.schicht(40, 1), mw = s40.maler({ kontur: 4 });
  const MA = [[-10, 1780], [1090, 1780], [-720, 1700], [1800, 1700], [-1380, 1700], [2460, 1700]];
  wimpel(mw, [MA[2][0], 1690], [MA[0][0], 1770], 150); wimpel(mw, [MA[1][0], 1770], [MA[3][0], 1690], 150); wimpel(mw, [MA[4][0], 1690], [MA[2][0], 1690], 150); wimpel(mw, [MA[3][0], 1690], [MA[5][0], 1690], 150);
  wimpel(mw, [MA[0][0], 1770], [300, 1570], 60); wimpel(mw, [780, 1570], [MA[1][0], 1770], 60);
  wimpel(mw, [MA[2][0], 1330], [MA[0][0], 1400], 110, { lang: 64 }); wimpel(mw, [MA[1][0], 1400], [MA[3][0], 1330], 110, { lang: 64 });
  for (const [x, h] of MA) { schattenEllipse(mw, x + 20, 596, 60, 10, 0xe8b8c6); mw.rechteck(x - 40, 590, 80, 30, GOLD, { schatten: 5, gleich: true, schraffur: false }); pfosten(mw, x, 620, 30, h - 620, x % 3 ? ROT : TUERKIS, { kontur: 4, st: 50 }); mw.kreis(x, h + 20, 26, GOLD, { n: 16, schatten: 4, schraffur: false }); mw.flach(ellipse(x - 8, h + 28, 7, 5, 0, 8), 0xfff2c0); }
  konfetti(ort, ort.schicht(42, 1), { n: 70, g: 11, v: 150, seed: 5 });

  // ---- vordere Tische (vor den Figuren) ----
  const s72 = ort.schicht(72, 1), mv = s72.maler({ kontur: 5.5 });
  [[-110, 0], [1190, 1], [-900, 2], [1980, 3]].forEach(([x, i]) => { stuhl(mv, x + (i % 2 ? 330 : -330), 96, 1.2); if (i > 1) stuhl(mv, x + (i % 2 ? -330 : 330), 96, 1.2); tisch(ort, s72, mv, x, 70, 1.2, i + 4, { boden: 0xe8b8c6 }); });

  fl.forEach(([s, x, y, g], i) => flamme(ort, s, null, x, y, g, i));
  konfetti(ort, ort.schicht(86, 1.12), { n: 46, g: 17, v: 210, seed: 9 });

  return ort.fertig({
    altar: [540, 612], torte: [TX, TY], tisch_links: [-110, 420], tisch_rechts: [1190, 420], tisch_hinten_links: [-60, 560], tisch_hinten_rechts: [1140, 560],
    mitte: [540, 420], braut: [620, 420], braeutigam: [460, 420], gaeste_links: [200, 420], gaeste_rechts: [880, 420], gelaender_links: [-500, 600], gelaender_rechts: [1580, 600],
  });
}

export function baue(b, opt = {}) {
  if (opt.teil === 'hochzeit') return hochzeit(b, opt);
  if (opt.teil === 'feld') return feld(b, opt);
  if (opt.teil === 'spiegelwelt') return spiegelwelt(b, opt);
  return insel(b, opt);
}

// =====================================================================================================
// Teil „feld“ (N02/N03): graue Wiese im Regen, Tag/Nacht, Pfütze mit Spiegelung, Apfel
// =====================================================================================================
function feld(b, opt) {
  const ort = new Ort(b, { breite: 3200, hoehe: 2800, boden: 420 }), rz = zufall(77);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const zyk = Array.isArray(opt.zyklus) ? opt.zyklus : null;
  const nacht = (t) => (zyk ? sm(zyk[0], zyk[0] + 1.2, t) * (1 - sm(zyk[0] + zyk[1], zyk[0] + zyk[1] + 1.2, t)) + sm(zyk[0] + 2 * zyk[1], zyk[0] + 2 * zyk[1] + 1.2, t) * (1 - sm(zyk[0] + 3 * zyk[1], zyk[0] + 3 * zyk[1] + 1.2, t)) : opt.zeit === 'nacht' ? 1 : 0);
  const nass = opt.regen === undefined ? 1 : Number(opt.regen);
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 700, 2800, [0xc8c4d4, 0xb4b0c6, 0x9c98b4, 0x8480a0, 0x6c688c]);
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: -900, y: 2000, b: 1100, h: 250, v: 20, seed: 2 }, { x: 300, y: 2200, b: 1200, h: 270, v: 24, seed: 3 }, { x: 1500, y: 2050, b: 1000, h: 240, v: 18, seed: 4 }, { x: -300, y: 1600, b: 900, h: 220, v: 28, seed: 5 }, { x: 900, y: 1500, b: 1000, h: 230, v: 22, seed: 6 }], { kontur: 3.5, farbe: 0x9a96b6, schattenFarbe: 0x6c6890 });
  // Nacht: dunkelblaue Decke über Himmel; Mond, Sterne
  bildSchleier(ort, 0x141a40, (t) => nacht(t) * 0.62, { alpha: 1, ebene: 87 });
  { const sM = ort.schicht(89, 0.08), bm = blendMat(ort, (t) => nacht(t)), mm = sM.maler({ kontur: 0, ohneTon: true }); bm.maler(mm);
    mm.flach(ellipse(1500, 1900, 150, 150, 0, 36), 0xe8ecf8, { alpha: 0.2 }); mm.flach(ellipse(1500, 1900, 96, 96, 0, 32), 0xf0f2fa); mm.flach(ellipse(1530, 1925, 78, 78, 0, 28), 0xdadcea, { alpha: 0.0 });
    for (let i = 0; i < 70; i++) mm.flach(ellipse(X0 + rz() * (X1 - X0), 1750 + rz() * 950, 5 + rz() * 4, 5 + rz() * 4, 0, 6), 0xffffff, { alpha: 0.9 }); }
  // ferne Kuchenhügel
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3, dunst: [0x9c98b4, 0.5] });
  huegel(m1, (x) => 560 + 90 * Math.sin(x * 0.0033) + 40 * Math.sin(x * 0.01), X0, X1, 360, 0x8a8aa0, { kontur: 3 });
  for (let i = 0; i < 6; i++) { const x = X0 + 150 + i * 560 + rz() * 90, y = 600 + 80 * Math.sin(x * 0.0033); m1.teil([[x - 220, y - 20], [x - 150, y + 150], [x + 150, y + 150], [x + 220, y - 20], [x + 100, y + 10], [x, y - 40], [x - 100, y + 10]], 0xa89aa0, { kontur: 3, glatt: 1, schatten: 6, schraffur: false }); }
  const s2 = ort.schicht(20, 0.55), m2 = s2.maler({ kontur: 3.5, dunst: [0x9c98b4, 0.25] });
  huegel(m2, (x) => 470 + 40 * Math.sin(x * 0.006 + 2) + 20 * Math.sin(x * 0.017), X0, X1, 300, 0x7a8a8e, { kontur: 3.5 });
  for (let i = 0; i < 12; i++) { const x = X0 + 100 + i * 290 + rz() * 80; lolli(m2, x, 450, 300 + rz() * 160, [ROT, TUERKIS, LILA][i % 3], WEISS, { kontur: 3.5, amp: 5 }); }
  // Boden: graue Wiese mit Krümeln
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0x7a8470, { kontur: 3.5, schatten: 16 });
  for (let i = 0; i < 80; i++) { const x = X0 + rz() * (X1 - X0), y = -140 + rz() * 540; m4.linie([[x, y], [x + 8, y + 26]], 3, i % 2 ? 0x5a6a54 : 0x8a9a80); }
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = -100 + rz() * 480; m4.kreis(x, y, 10 + rz() * 14, [BISKUIT, 0xe8b868, SCHOKO][i % 3], { kontur: 2.5, n: 8, ry: 7 }); }
  // Zaun (Zuckerstangen) hinten
  { const sz = ort.schicht(26, 0.8), mz = sz.maler({ kontur: 3.5 }); for (let x = X0; x < X1; x += 190) zstange(mz, x, 440, 330, { kontur: 3.5 }); mz.linie([[X0, 600], [X1, 600]], 12, WEISS); mz.linie([[X0, 520], [X1, 520]], 12, WEISS); }
  // Apfelbaum (knorrig, links)
  const sB = ort.schicht(34, 1), mB = sB.maler({ kontur: 5 }), BX = -60;
  mB.teil([[BX - 110, BO - 14], [BX - 60, BO + 300], [BX - 90, BO + 700], [BX - 30, BO + 980], [BX + 50, BO + 980], [BX + 100, BO + 700], [BX + 70, BO + 300], [BX + 120, BO - 14]], 0x5a4234, { kontur: 5, glatt: 1, schatten: 20 });
  for (let j = 0; j < 8; j++) mB.linie([[BX - 50 + j * 14, BO + 20 + j * 10], [BX - 40 + j * 12, BO + 900]], 2.5, 0x3a2a22);
  mB.linie([[BX + 60, BO + 640], [BX + 280, BO + 860], [BX + 380, BO + 1000]], 36, 0x5a4234); mB.linie([[BX - 50, BO + 760], [BX - 300, BO + 940]], 30, 0x5a4234);
  klumpen(mB, [[BX, BO + 1160, 380, 220], [BX - 320, BO + 1040, 260, 150], [BX + 340, BO + 1100, 280, 170], [BX + 40, BO + 1360, 260, 140]], 0x4e6a50, { kontur: 5, schatten: 30, schattenFarbe: 0x384c3a, schraffur: false });
  const apf = []; for (const [dx, dy] of [[-200, 1160], [160, 1260], [320, 1040], [-380, 1020], [20, 1380]]) { const a = sB.knoten(), m = sB.maler({ kontur: 3, eltern: a }); m.kreis(0, 0, 40, 0xc03a3a, { kontur: 3, n: 14 }); m.flach(ellipse(-12, 14, 10, 10, 0, 8), 0xe86a6a); m.linie([[0, 34], [6, 54]], 4, 0x4a3426); a.position.set(BX + dx, BO + dy, 0); apf.push([a, dx]); }
  ort.jeBild((t) => { for (const [a, dx] of apf) a.rotation.z = Math.sin(t * 1.3 + dx) * 0.08; });
  // Apfel am Boden (anker apfel)
  const sA = ort.schicht(40, 1), mA = sA.maler({ kontur: 4 });
  mA.kreis(260, BO + 38, 44, 0xc03a3a, { kontur: 4, n: 18 }); mA.flach(ellipse(246, BO + 52, 12, 12, 0, 8), 0xe86a6a); mA.linie([[260, BO + 78], [268, BO + 104]], 5, 0x4a3426); mA.teil([[270, BO + 96], [310, BO + 116], [284, BO + 90]], 0x3e7a3e, { kontur: 3 });
  // Pfütze mit Spiegelung (gefühlte Spiegelung: umgekehrte Wolken, Baum-Hint, Mond)
  const PX = 900, PY = 300, sP = ort.schicht(32, 1), mp = sP.maler({ kontur: 3.5 });
  mp.flach(ellipse(PX, PY, 360, 70, 0, 36), 0x6c78a0); mp.teil(ellipse(PX, PY, 360, 70, 0, 36), 0x6c78a0, { kontur: 3.5, schatten: 0 });
  mp.flach(ellipse(PX - 80, PY + 6, 220, 36, 0, 30), 0x8c98c0, { alpha: 0.9 }); mp.flach(ellipse(PX + 120, PY - 10, 110, 18, 0, 24), 0xaab4d6, { alpha: 0.9 });
  { const bm = blendMat(ort, (t) => nacht(t)), mn = sP.maler({ kontur: 0, ohneTon: true }); bm.maler(mn); mn.flach(ellipse(PX + 170, PY, 40, 14, 0, 16), 0xf0f2fa); mn.flach(ellipse(PX - 100, PY + 10, 240, 40, 0, 24), 0x1c2048, { alpha: 0.5 }); }
  { const bm = blendMat(ort, (t) => nass), mr = sP.maler({ kontur: 0, ohneTon: true }), ringe = []; bm.maler(mr);
    for (let i = 0; i < 3; i++) { const k = sP.knoten(), m = sP.maler({ kontur: 0, eltern: k, ohneTon: true }); k.position.set(PX - 140 + i * 130, PY + (i % 2) * 14 - 4, 0); m.linie(ellipse(0, 0, 80, 16, 0, 24).concat([ellipse(0, 0, 80, 16, 0, 24)[0]]), 4, 0xe8eefa, { alpha: 0.9 }); ringe.push([k, i / 3]); }
    ort.jeBild((t) => { for (const [k, ph] of ringe) { const u = mod(t * 0.9 + ph, 1), g = 0.1 + 0.9 * u; k.scale.set(g, g, 1); } }); }
  // Regen in 3 Tiefen (aus Teil-Regen-Prinzip), nur wenn nass
  if (nass > 0) { regen(ort, ort.schicht(28, 0.8), { dichte: 1.8, v: 1100, laenge: 42, alpha: 0.4, seed: 3 }); regen(ort, ort.schicht(49, 1), { dichte: 1.8, v: 1500, laenge: 70, alpha: 0.55, seed: 5 }); regen(ort, ort.schicht(88, 1.1), { dichte: 2.2, v: 1750, laenge: 95, alpha: 0.7, seed: 7 }); }
  voegel(ort, ort.schicht(4, 0.12), { n: 3, y0: 1100, y1: 1500, groesse: 26, v: 50, kontur: 2, seed: 9 });
  const s84 = ort.schicht(84, 1.12), m84 = s84.maler({ kontur: 5 });
  for (let x = X0, i = 0; x < X1; x += 360, i++) { const xx = x + rz() * 120; if (i % 3 === 0) gummi(m84, xx, -120, 130, BUNTX[i % 4], { kontur: 5 }); else bueschelX(m84, xx, -100, 150); }
  return ort.fertig({ mitte: [540, BO], links: [220, BO], rechts: [860, BO], pfuetze: [PX, PY], apfel: [260, BO], baum: [BX, BO], vorPfuetze: [PX, BO] });
}
const BUNTX = [0x8a7a9a, 0x7a8a9a, 0x9a8a7a, 0x8a9a8a];
function bueschelX(m, x, y, h) { for (let i = -3; i <= 3; i++) m.teil([[x + i * 18 - 7, y], [x + i * 22, y + h * (1 - Math.abs(i) * 0.12)], [x + i * 18 + 7, y]], 0x5a6a54, { kontur: 4 }); }

// =====================================================================================================
// Teil „spiegelwelt“ (N04): graue Räume, Schachbrettboden, schwebende drehende Spiegel
// =====================================================================================================
function spiegelwelt(b, opt) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3000, boden: 420 }), rz = zufall(88);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 400, X1 + 400, 300, 3000, [0x8a84a0, 0x7c7694, 0x6e6888, 0x605a7c, 0x524c6e]);
  const sd = ort.schicht(2, 0.08), md = sd.maler({ kontur: 0, ohneTon: true }); md.flach(ellipse(540, 2200, 1100, 700, 0, 40), 0xc0b8d8, { alpha: 0.18 }); md.flach(ellipse(540, 2200, 700, 420, 0, 40), 0xd4ccea, { alpha: 0.16 });
  // Raumwände fern: Säulenreihe aus grauem Stein
  const s1 = ort.schicht(12, 0.4), m1 = s1.maler({ kontur: 3, dunst: [0x6e6888, 0.4] });
  for (let x = X0; x < X1; x += 360) { m1.teil([[x - 60, BO], [x + 60, BO], [x + 52, 1900], [x - 52, 1900]], 0x78728e, { kontur: 3, schatten: 12, schraffur: false }); m1.rechteck(x - 78, 1900, 156, 40, 0x6a6482, { kontur: 3 }); m1.rechteck(x - 78, BO - 6, 156, 40, 0x6a6482, { kontur: 3 }); }
  m1.rechteck(X0, 1940, X1 - X0, 60, 0x6a6482, { kontur: 3 });
  // schwebende Spiegel in 3 Tiefen (drehen = Breite pulsiert, Glanzband wandert)
  const spiegel = (ebene, par, x, y, w, h, ph, sp) => {
    const s = ort.schicht(ebene, par), k = s.knoten(), m = s.maler({ kontur: ebene > 30 ? 5 : 3.5, eltern: k, dunst: ebene < 30 ? [0x6e6888, 0.3] : null });
    m.teil(ellipse(0, 0, w / 2 + 26, h / 2 + 26, 0, 28), 0x4a4660, { kontur: 5, schatten: 8 }); m.teil(ellipse(0, 0, w / 2 + 10, h / 2 + 10, 0, 28), 0xb8a060, { kontur: 3 });
    m.teil(ellipse(0, 0, w / 2, h / 2, 0, 28), 0xb4b8d4, { kontur: 3 }); m.flach(ellipse(0, -h * 0.12, w * 0.38, h * 0.32, 0, 24), 0xcfd2e8, { alpha: 0.7 });
    m.flach(ellipse(0, h * 0.2, w * 0.2, h * 0.1, 0, 14), 0x8a8eb4, { alpha: 0.5 });
    const gl = s.knoten(k), mg = s.maler({ kontur: 0, eltern: gl, ohneTon: true }); mg.flach([[-w * 0.06, -h * 0.4], [w * 0.1, -h * 0.4], [w * 0.0, h * 0.4], [-w * 0.16, h * 0.4]], 0xffffff, { alpha: 0.5 });
    ort.jeBild((t) => { const a = t * sp + ph; k.position.set(x + Math.sin(t * 0.5 + ph) * 18, y + Math.sin(t * 0.7 + ph * 2) * 26, 0); k.scale.set(Math.max(0.12, Math.abs(Math.cos(a))) , 1, 1); gl.position.x = Math.sin(t * 1.3 + ph) * w * 0.3; });
  };
  spiegel(14, 0.45, -500, 1500, 460, 640, 0, 0.5); spiegel(14, 0.45, 1500, 1700, 420, 600, 2, 0.6); spiegel(14, 0.45, 2100, 1400, 380, 560, 4, 0.45);
  spiegel(24, 0.75, 120, 1000, 540, 760, 1, 0.6); spiegel(24, 0.75, 1040, 1250, 500, 700, 3, 0.7); spiegel(24, 0.75, -900, 1100, 480, 680, 5, 0.5);
  spiegel(38, 1, 260, 900, 600, 840, 0.5, 0.45); spiegel(38, 1, 820, 1050, 560, 780, 2.5, 0.55); spiegel(38, 1, 540, 1500, 520, 720, 4.5, 0.4);
  // Schachbrettboden mit Perspektive: Reihen werden nach vorn größer
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3 });
  m4.rechteck(X0, -1200, X1 - X0, 1620, 0x5a5472, { kontur: 3 });
  const reihen = [[BO, 60], [BO - 70, 80], [BO - 160, 100], [BO - 270, 130], [BO - 410, 170], [BO - 590, 220], [BO - 820, 300]].map(([y, w]) => [y, w]);
  for (let r = 0; r < reihen.length - 1; r++) { const [ya, wa] = reihen[r], [yb, wb] = reihen[r + 1];
    for (let c = -Math.ceil(2400 / wa); c <= Math.ceil(2400 / wa); c++) { const x = 540 + c * wa, xb = 540 + c * wb; m4.teil([[x, ya], [x + wa, ya], [xb + wb, yb], [xb, yb]], (c + r) % 2 ? 0x8c86a8 : 0x403a58, { kontur: 2.4, glatt: 0 }); } }
  // Dunstlicht von oben, treibender Staub, Splitter
  lichtStrahlen(ort, ort.schicht(46, 1), { n: 3, yOben: 2800, yUnten: BO, farbe: 0xe8e0ff, alpha: 0.08, breite: 220, neig: 0.12, seed: 7 });
  flocken(ort, ort.schicht(47, 1), { n: 60, bereich: [X0, BO, X1, 2800], v: 14, fall: -5, groesse: 3.5, farbe: 0xe8e4ff, seed: 3, schwank: 14 });
  flocken(ort, ort.schicht(85, 1.1), { n: 10, bereich: [X0, 0, X1, 2400], v: 24, fall: 14, groesse: 10, farbe: 0xd0c8ec, seed: 4, schwank: 24 });
  // Kleine Spiegelsplitter am Boden
  const s5 = ort.schicht(34, 1), m5 = s5.maler({ kontur: 2.5 }); for (let i = 0; i < 14; i++) { const x = X0 + rz() * (X1 - X0), y = -80 + rz() * 460; m5.teil([[x, y], [x + 26 + rz() * 20, y + 8], [x + 14, y + 40 + rz() * 20]], 0xcfd2e8, { kontur: 2.5, glatt: 0 }); }
  return ort.fertig({ mitte: [540, BO], links: [220, BO], rechts: [860, BO], spiegel1: [260, 900], spiegel2: [820, 1050], spiegel3: [540, 1500] });
}
