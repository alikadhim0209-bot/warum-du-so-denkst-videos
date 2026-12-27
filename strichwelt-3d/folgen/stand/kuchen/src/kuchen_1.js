// Folge "kuchen", Fahrten 1-3: Kuchenwurf ueber den Zaun, Rasenmaehen, Geschenkeparade
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { effekt, requisite } from './effekte.js';
import { fliege, kran } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, SCHRITT, redet } from './figur.js';
import * as H from './kuchen_hilfe.js';
import { V, an, weich, klemm, stoss, licht } from './kuchen_hilfe.js';
const welt = (o, sperre, q = {}) => { fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); return leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.8, sperre, ...q }); };

// ---------- 1: der Kuchen fliegt, die Kamera fliegt mit, dann schwenkt sie herum zum Zaun ----------
const wurf = (plan) => ({ id: 'wurf', ab: 0, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-20, 12, 6, 16]]);
  const t0 = 0.24, tS = plan.an('fängt') + 0.12, tG = plan.an('Geschenkt'), xN = -10.2, zN = 11, xH = 5.6, zH = 11, xZ = -7.0;
  const held = new Figur(LOOKS.dale, { licht: li }), n = new Figur(LOOKS.nachbar4, { licht: li }), k = H.gugel(0.27), k2 = H.gugel(0.25); o.scene.add(held.g, n.g, k, k2, H.gartenzaun(o.W, xZ, 8.1, 15.6));
  n.g.position.set(xN, 0.05, zN);
  const kruemel = effekt.splitter({ ort: [xN + 0.25, 1.5, zN - 0.1], t0: tS, n: 70, v: [0.6, 2.6, -0.6], streu: 3.4, groesse: 0.07, farben: ['#b4682a', '#fff3f0', '#d08a44', '#ff4f8a'] }); o.scene.add(kruemel.g);
  const dauer = tS - t0, hG = 0.5 * 9.81 * dauer; // Wurfbahn: landet genau im Gesicht
  const bahn = (t) => { const s = klemm(t - t0, 0, dauer), u = s / dauer; return new V(xH - 0.55 + (xN + 0.32 - xH + 0.55) * u, 1.75 + (1.38 - 1.75) * u + hG * s - 4.905 * s * s, zH - 0.1 + 0.0 * u); };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const b = bahn(t), lauf = weich(tS + 0.1, tG + 0.35, t), hx = xH + (xZ + 0.95 - xH) * lauf;
    held.g.position.set(hx, 0.05, zH - 0.6 * lauf);
    const m = tS - 0.1; // Kamera: Schulter -> mit dem Kuchen hoch ueber die Vorgaerten -> runter zum Nachbarn -> herum, Blick zurueck die Strasse entlang
    const zu = (q, k = [0, 0, 0]) => { const p = bahn(t0 + dauer * q); return [p.x + k[0], p.y + k[1], p.z + k[2]]; };
    fliege(cam, [[0, [10.4, 1.85, 9.3], [2.0, 2.0, 11.2], 48], [t0 + dauer * 0.12, [9.6, 2.3, 9.0], zu(0.12, [-2.5, 0.2, 0.2]), 50], [t0 + dauer * 0.4, [5.6, 5.2, 8.4], zu(0.42, [-2.5, -1.3, 0.2]), 54], [t0 + dauer * 0.72, [-0.6, 5.2, 7.8], zu(0.76, [-2, -1.6, 0.2]), 54], [m, [-5.8, 2.4, 7.0], [-10.6, 1.6, 11.3], 48], [tS + 0.7, [-10.8, 1.75, 6.3], [-10.0, 1.55, 11.4], 48], [tG + 0.45, [-15.4, 1.85, 9.6], [-6.3, 1.55, 11.0], 48], [S.bis, [-16.4, 2.2, 10.2], [-2.0, 1.65, 11.4], 48]], t, { schlag: 0.4 * stoss(t, tS, 0.3), wackeln: 0.006 });
    const wirft = weich(t0 - 0.24, t0, t), aus = weich(tG - 0.1, tG + 0.2, t), zwei = beideHoch(held, cam);
    held.zeige(lauf < 0.02 ? { haltung: 'steht', nach: n.g, hand: { l: [-0.3 - 0.25 * wirft, 1.55 + 0.25 * wirft], r: [0.32 - 0.15 * wirft, 1.5 + 0.1 * wirft] }, neigung: -0.15 * wirft, gesicht: 'dreist', stoss: 0.3 * stoss(t, t0, 0.3, 4) }
      : lauf < 0.985 ? { haltung: 'rennt', nach: Math.PI, laufphase: (xH - hx) / 1.9, gesicht: 'freude' }
      : { haltung: 'steht', nach: cam, arme: 'jubelt', hand: { l: [-0.72, 1.35 + 0.25 * aus], r: [0.72, 1.35 + 0.25 * aus] }, gesicht: 'freude', sprechen: redet(plan, t, tG, plan.ende('Geschenkt')), brauen: 'hoch', stoss: 0.35 * stoss(t, tG, 0.35, 4) }, cam, t);
    k.visible = t < tS; const h = held.hand('l'); if (t < t0) k.position.set(b.x, b.y, b.z); else k.position.copy(b); k.rotation.set(0.9 * Math.sin(t * 6) + 0.25, t * 5, 4.8 * (t - t0) * (t > t0)); k2.visible = false;
    const s = t - tS, zur = weich(plan.an('sofort') - 0.1, plan.an('sofort') + 0.3, t);
    n.zeige({ haltung: 'steht', nach: t < tS ? held.g : cam, gesicht: s < 0 ? (t > tS - 0.7 ? 'panik' : 'neutral') : 'neutral', schaut: s < 0 ? k : undefined, ...(s > 0 ? { vorne: H.brei(0.6 + 0.4 * H.feder(klemm(s / 0.3))) } : {}), hand: s < 0 && t > tS - 0.7 ? { l: [-0.6, 1.5], r: [0.6, 1.5] } : s > 0 && s < 0.9 ? { l: [-0.75, 1.0], r: [0.75, 1.0] } : { l: [-0.3 - 0.15 * zur, 0.75 + 0.45 * zur], r: [0.3 + 0.15 * zur, 0.75 + 0.45 * zur] }, versatz: s > 0 ? [0.12 * Math.exp(-s * 5) * Math.sin(s * 22), 0] : [0, 0] }, cam, t);
    kruemel.zeige(t, cam); o.fokus = new V(cam.position.x * 0.4 + b.x * 0.6, 0, 10); o.zeige(t, cam);
  } };
} });
const beideHoch = () => null;

// ---------- 2: eine Stunde spaeter. Der Nachbar maeht, der Held liegt im Stuhl; die Kamera steigt ueber die Strasse ----------
const rasen = (plan) => ({ id: 'rasen', ab: plan.an('Eine Stunde') - 0.12, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-16, 12, 4, 16]]);
  const held = new Figur(LOOKS.daleBrille, { licht: li }), n = new Figur(LOOKS.nachbar4, { licht: li }), m = H.maeher(o.W), k = H.gugel(0.24), stuhl = requisite('klappstuhl', { farbe: 0x2fb5ff }), tisch = new H.Bau(o.W); tisch.rohr('farbe', 0.34, 0.34, 0.05, [0, 0.6, 0], { c: 0xfbfaf6, n: 28 }); tisch.rohr('farbe', 0.04, 0.05, 0.58, [0, 0.3, 0], { c: 0xfbfaf6 }); const T = tisch.fertig();
  stuhl.scale.setScalar(1.1); stuhl.position.set(5.2, 0.05, 8.9); stuhl.rotation.y = Math.PI / 2 - 0.1; T.position.set(5.5, 0.05, 9.85); k.position.set(5.5, 0.68, 9.85); held.g.position.set(5.28, 0.05, 8.9); o.scene.add(held.g, n.g, m, k, stuhl, T);
  const v = 1.7, weg = (t) => v * (t - S.ab + 0.4), gras = effekt.scheine({ sorte: 'laub', ort: (t) => { const L = lage(weg(t)); return [L.x - 0.3, 0.7, L.z]; }, breite: 1.6, hoehe: 1.2, tiefe: 1.2, n: 46, fall: 0.9, wind: [0.3, 0, -0.2] }); o.scene.add(gras.g);
  const X0 = 0.9, X1 = 4.4, lage = (s) => { const L = X1 - X0, q = s % (2 * L), hin = q < L; return { x: hin ? X1 - q : X0 + (q - L), z: 11.5, w: hin ? Math.PI : 0 }; };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = weg(t), L = lage(s);
    fliege(cam, [[S.ab, [9.6, 1.65, 7.7], [2.4, 1.45, 10.3], 48], [plan.an('Nachbar', 2), [10.2, 1.9, 7.9], [2.2, 1.5, 10.4], 49], [plan.an('Rasen') + 0.2, [12.4, 4.2, 8.8], [-1.0, 1.2, 10.2], 52], [S.bis, [15.6, 8.4, 9.6], [-14, -0.4, 9.9], 56]], t, { wackeln: 0.006 });
    const P = H.schiebt(n, m, L.x, L.z, L.w, 0.05, s); n.zeige({ ...P, vorne: H.brei(0.92), gesicht: 'muede', schweiss: 0.7 }, cam, t);
    held.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: cam, brille: 'auf', haelt: { r: 'cocktail' }, arme: { l: 'hintermkopf' }, gesicht: 'zufrieden' }, cam, t);
    gras.zeige(t, cam); o.fokus = new V(4, 0, 9); o.zeige(t, cam);
  } };
} });

// ---------- 3: Kuchenwagen auf der Strasse, hinter ihm waechst der Zug der Geschenke ----------
const parade = (plan) => ({ id: 'parade', ab: plan.an('Also') - 0.08, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50), P = o.punkte; const L = welt(o, [[-60, 60, -5.6, 5.6]]);
  const v = 1.9, x = (t) => -24 + v * (t - S.ab), held = new Figur(LOOKS.dale, { licht: li }); o.scene.add(held.g);
  const wagen = new H.Bau(o.W); wagen.kasten('farbe', [1.5, 0.08, 0.95], [0, 0.62, 0], { c: 0xff7fb0 }); wagen.kasten('farbe', [1.5, 0.34, 0.06], [0, 0.44, -0.46], { c: 0xffffff }); wagen.kasten('farbe', [1.5, 0.34, 0.06], [0, 0.44, 0.46], { c: 0xffffff }); wagen.kasten('farbe', [0.06, 0.34, 0.95], [0.74, 0.44, 0], { c: 0xffffff }); for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) wagen.rohr('farbe', 0.24, 0.24, 0.07, [a, 0.24, b], { c: 0x2a2130, r: [Math.PI / 2, 0, 0], n: 22 }); for (const b of [-0.35, 0.35]) wagen.stange('farbe', 0.025, [-0.74, 0.62, b], [-1.12, 1.0, b], { c: 0x2a2130 }); wagen.stange('farbe', 0.03, [-1.12, 1.0, -0.38], [-1.12, 1.0, 0.38], { c: 0x2a2130 });
  const W = wagen.fertig(); o.scene.add(W); const schild = H.tafel(0.9, 0.3, [['GESCHENKT', 1, '#fff']], { grund: '#e2559a', rand: '#fff', leucht: 0.3 }); schild.position.set(0.79, 0.44, 0); schild.rotation.y = Math.PI / 2; W.add(schild);
  const auf = [[-0.38, 0.7, -0.24], [-0.38, 0.7, 0.24], [0.1, 0.7, -0.24], [0.1, 0.7, 0.24], [0.52, 0.7, 0], [-0.14, 0.95, 0.0], [0.28, 0.95, 0]].map((p) => { const k = H.gugel(0.22); k.position.set(...p); W.add(k); return k; });
  const WEG = [5, 0, 1]; // von oben und hinten weg, damit nichts in der Luft haengt
  // drei Nachbarn: [Wort, Seite, Look, Ding]
  const tv = requisite('fernseher', { art: 'flach', w: 1.25, bild: 'test' }), kl = requisite('klavierfluegel', { deckel: 0 }), auto = new Fahrzeug('sport', { farbe: 0x2fd07a, schild: 'DANKE', schleife: true });
  const G = ['ersten', 'zweiten', 'dritten'].map((w, i) => { const t0 = plan.an(w) - 0.1, f = new Figur(LOOKS[['nachbar2', 'nachbar5', 'nachbar8'][i]], { licht: li }), k = H.gugel(0.22), g = new H.THREE.Group(); o.scene.add(f.g, k, g); if (i < 2) { g.add(H.rollbrett(o.W, i ? 1.9 : 1.4, i ? 1.7 : 0.8)); const d = i ? kl : tv; d.position.y = 0.24; d.rotation.y = i ? Math.PI / 2 : Math.PI / 2; if (i) d.scale.setScalar(0.95); g.add(d); } else g.add(auto.g); return { t0, f, k, g, s: [1, -1, 1][i], ab: [3.0, 5.7, 10.0][i], lang: [0.75, 1.1, 2.6][i], i }; });
  const nein = requisite('schild', { text: ['BITTE', 'KEINEN', 'KUCHEN!'], form: 'rechteck', w: 1.15, h: 0.95, farbe: '#ffffff', schrift: '#d3141f', hoehe: 1.55 }), tK = plan.an('Dabei'), xE = x(S.bis); nein.position.set(xE - 4.6, 0.02, 4.2); nein.rotation.y = Math.PI / 2 + 0.3; o.scene.add(nein);
  const grimm = new Figur(LOOKS.nachbar3, { licht: li }); grimm.g.position.set(xE - 4.0, 0, 3.2); o.scene.add(grimm.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const hx = x(t); held.g.position.set(hx - 1.55, 0, 0); W.position.set(hx, 0, 0);
    // Kamera faehrt vor dem Wagen her und steigt, damit der Zug dahinter lesbar wird; zum Schluss bleibt sie am Schild haengen
    const q = (a, p, z, f) => [a, [x(a) + p[0], p[1], p[2]], [x(a) + z[0], z[1], z[2]], f], t1 = plan.an('ersten'), t2 = plan.an('zweiten'), t3 = plan.an('dritten');
    fliege(cam, [q(S.ab, [5.6, 1.7, -1.5], [-6, 1.9, 1.0], 52), q(t1, [5.6, 2.1, -1.9], [-6, 1.5, 0.9], 52), q(t2, [5.2, 3.1, -2.4], [-7, 0.9, 1.6], 52), q(t3, [5.8, 4.4, -2.6], [-8, 0.2, 1.4], 54), q(plan.ende('Schleife'), [6.2, 5.2, -2.4], [-9, -0.2, 1.2], 55), q(tK + 0.5, [7.2, 3.2, 0.4], [-6, 0.9, 1.4], 52), q(S.bis, [8.6, 2.5, 1.4], [-6, 1.25, 2.4], 53)], t, { wackeln: 0.006 });
    let wurfarm = null; G.forEach(({ t0, f, k, g, s, ab, lang, i }) => { // steht am Strassenrand, faengt den Kuchen, schiebt sein Ding in den Zug
      const xs = x(t0) + 0.4, fang = weich(t0, t0 + 0.55, t), rein = weich(t0 + 0.45, t0 + 1.5, t), ziel = hx - 1.55 - ab, gx = rein > 0 ? xs - 0.4 + 0 * 1 : xs, z = s * (3.4 - 3.4 * rein) * 1; const px = Math.min(xs + 0.0, 1e9), X = rein <= 0 ? xs - 1.0 : (xs - 1.0) * (1 - rein) + ziel * rein; g.visible = f.g.visible = true;
      g.position.set(X, 0, z); g.rotation.y = 0; f.g.position.set(X - lang - 0.45, 0, z + (i === 2 ? 0 : 0)); if (i === 2) auto.zeige({ strecke: X, licht: 1 }, t);
      const st0 = fang < 0.01 && rein <= 0; const griff = new V(X - lang, i === 2 ? 1.0 : 0.95, z);
      const pose = rein > 0.02 ? { haltung: 'geht', nach: 0, laufphase: (X - xs + s * 0) / 0.96, neigung: 0.12, hand: { l: griff.clone().add(new V(0, 0, -0.28)), r: griff.clone().add(new V(0, 0, 0.28)) } } : { haltung: 'winkt', nach: held.g };
      f.zeige({ ...pose, gesicht: rein > 0.02 ? 'freude' : fang > 0.4 ? 'staunt' : 'neutral' }, cam, t);
      const los = new V(x(t0) - 1.0, 1.5, 0.42 * s), nach = new V(X - (i === 2 ? 0.3 : 0), i === 2 ? 1.28 : i ? 1.28 : 1.12, z), w = klemm((t - t0) / 0.55), p = los.clone().lerp(nach, w); p.y += 4.905 * 0.55 * 0.55 * w * (1 - w); // Wurf: gleichmaessig zur Seite, Bogen mit 9,81
      const greif = klemm((t - t0 + 0.32) / 0.32); if (t < t0) p.copy(auf[WEG[i]].position).add(W.position).lerp(new V(hx - 1.0, 1.5, 0.42 * s), weich(0, 1, greif));
      if (t > t0 - 0.55 && t < t0 + 0.35) { const an = weich(t0 - 0.55, t0 - 0.32, t) * (1 - weich(t0 + 0.12, t0 + 0.35, t)); wurfarm = { s, an, p: t < t0 - 0.32 ? auf[WEG[i]].position.clone().add(W.position) : t < t0 ? p.clone() : new V(hx - 0.95, 1.6, 0.62 * s) }; }
      k.visible = t >= t0 - 0.32 && w < 1; k.position.copy(p); k.rotation.y = 5 * Math.max(0, t - t0); auf[WEG[i]].visible = t < t0 - 0.32; });
    const h = (z) => new V(W.position.x - 1.12, 1.0, z), griffz = (z) => (wurfarm && z * wurfarm.s > 0 ? { ziel: h(z).lerp(wurfarm.p.clone().add(new V(-0.2, -0.02, 0)), wurfarm.an), vor: true, form: 'schale' } : h(z));
    held.zeige({ haltung: 'geht', nach: 0, laufphase: hx / 0.96, gesicht: t > tK ? 'unschuld' : 'gierig', hand: { l: griffz(-0.26), r: griffz(0.26) }, ...(wurfarm ? { neigung: 0.22 * wurfarm.an } : {}), schaut: t > tK ? nein : undefined, sprechen: 0 }, cam, t);
    grimm.zeige({ haltung: 'verschraenkt', nach: held.g, gesicht: 'streng' }, cam, t);
    o.fokus = new V(hx - 2, 0, 0); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [wurf(plan), rasen(plan), parade(plan)];
