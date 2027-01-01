// "Geräusche, die JEDER kennt": acht harte Schnitte in einem Wohnzimmer. Alle Zeiten stehen in geraeusche.takt.json (schreibt ton/geraeusche_ton.py aus Stimme und Drehbuch).
//   geraeusche_raum.js Zimmer | geraeusche_hilfe.js Figur, Gesicht, Haende | geraeusche_1.js Schauspiel | geraeusche_faust.js Bild 7 | geraeusche_titel.js Titel und Balken
import * as THREE from 'three';
import { folge, Kamera, weich, klemm } from './folge.js';
import { fliege } from './fahrten.js';
import { Raum, federn } from './geraeusche_raum.js';
import { Held, R as KR } from './geraeusche_hilfe.js';
import { BILDER } from './geraeusche_1.js';
import { schlagbild } from './geraeusche_faust.js';
import { titel } from './geraeusche_titel.js';
const LOOKS = { tag: { bloom: 0.5, sat: 1.18, con: 1.07, vig: 0.26, expo: 1, lift: [0, 0, 0.02] }, kalt: { bloom: 0.45, sat: 0.86, con: 1.16, vig: 0.62, expo: 1.06, lift: [0.0, 0.01, 0.05] } };
const KALT = { ton: '#b4c6f2', seite: -1, rand: '#6fb4ff' };
function sketch(R, plan, T) {
  const raum = new Raum(R), held = new Held(raum.scene), cam = new Kamera(42), S = [...T.schnitte, T.dauer], E = T.ereignis, D = T.dauer, cut1 = S[1], lage = { von: [0, 0], schulter: [0, 0], r: 80 }; let look = LOOKS.tag;
  const nr = (t) => { let i = 0; while (i < 7 && t >= S[i + 1] - 1e-4) i++; return i; };
  // Kamera je Bild: [Sekunde, Ort, Ziel, Brennweitenwinkel]; eine weiche Fahrt, jede in anderer Groesse. Bild 8 endet genau dort, wo Bild 1 anfaengt.
  const A = [[0.12, 2.35, 3.15], [0.12, 1.02, -1.1], 42], l = S.map((s, i) => S[i + 1] - s), zu = (x) => E[x] - S[x];
  const FAHRT = [
    [[0, ...A], [cut1 * 0.55, [0.25, 2.2, 2.75], [0.22, 1.08, -1.1], 41], [cut1, [0.42, 1.98, 2.0], [0.34, 1.14, -1.1], 40]],
    [[0, [-0.34, 2.2, 2.75], [-0.02, 1.27, -1.05], 44], [l[1], [-0.1, 2.0, 2.0], [0, 1.24, -1.05], 44]],
    [[0, [-0.5, 2.4, 3.15], [-0.4, 1.22, -1.2], 47], [l[2], [-0.5, 2.25, 2.8], [-0.38, 1.24, -1.2], 47]],
    [[0, [0.12, 1.7, 1.15], [0.0, 1.34, -1.0], 38], [l[3], [0.0, 1.58, 0.74], [0, 1.35, -1.0], 38]],
    [[0, [0.55, 2.35, 3.15], [0.0, 1.5, -1.1], 46], [l[4], [0.2, 2.2, 3.5], [-0.02, 1.72, -1.1], 46]],
    [[0, [0.5, 2.25, 2.85], [0.2, 1.1, -1.1], 42], [l[5], [-0.05, 2.1, 2.5], [0.2, 1.16, -1.1], 42]],
    [[0, [-0.25, 1.95, 2.3], [0.05, 1.2, -1.0], 42], [l[6], [0.0, 1.7, 1.45], [0.0, 1.16, -1.0], 44]],
    [[0, [-0.2, 2.0, 1.95], [0, 1.25, -1.0], 44], [l[7] * 0.5, [-0.08, 2.13, 2.3], [0.02, 1.2, -1.03], 43.5], [l[7], ...A]],
  ];
  const stand = (t) => { // alles eines Bildes als reine Funktion der Zeit
    const i = nr(t), u = t - S[i], e = zu(i); return { i, u, e, P: BILDER[i](u, e, i === 7 ? l[7] : cut1, t) };
  };
  return {
    scene: raum.scene, cam, get look() { return look; },
    zeige(t) {
      const { i, u, e, P } = stand(t), q = u - e; look = i === 3 ? LOOKS.kalt : LOOKS.tag;
      const schlag = i === 2 ? 1.5 * federn(t, E[2], 1, 9, 5) : i === 6 ? 2.6 * federn(t, E[6], 1, 11, 7) : i === 4 ? -0.5 * federn(t, E[4] + 0.24 + 0.642, 1, 7, 7) : i === 7 ? -0.55 * federn(t, D - 0.27, 1, 7, 9) * weich(D, D - 0.06, t) : i === 1 ? 0.35 * federn(t, E[1], 1, 12, 8) : 0;
      fliege(cam, FAHRT[i], u, { wackeln: 0.008 * (i === 0 ? weich(0, 0.6, u) : i === 7 ? weich(l[7], l[7] - 0.6, u) : 1), schlag, rollen: i === 2 ? 0.02 * federn(t, E[2], 1, 6, 4) : i === 6 ? 0.045 * federn(t, E[6], 1, 9, 6) : 0, ruheAn: i === 0, ruheAus: i === 7 });
      const o = { dauer: D, wumms: i === 2 ? E[2] : undefined, kalt: i === 3 ? 1 : 0, kopfkissen: { p: [0.86, 0.72, -1.38], r: [-0.34, -0.3, -0.12] } };
      const seg = (x) => [x, x]; // Polster geben unter dem Gewicht nach
      if (i === 0) o.druck = [0.1, 0.24 + 0.03 * Math.sin(u * 2)]; else if (i === 7) { const a = weich(D - 0.3, D - 0.24, t); o.druck = [0.1 * a, a * (0.24 + 0.3 * federn(t, D - 0.27, 1, 3.5, 11))]; }
      else if (i === 4) o.druck = seg(0.13 * (1 - weich(e + 0.1, e + 0.22, u)) - 0.08 * federn(u, e + 0.2, 1, 3, 5)); else if (i === 6) o.druck = [0, 0]; else if (i === 2) o.druck = seg(0.13 + 0.12 * federn(u, e, 1, 4, 5)); else o.druck = seg(0.13);
      const sitzt = [1, 2, 3, 5].includes(i) || (i === 4 && u < e + 0.1); o.fleck = i === 0 || (i === 7 && t > D - 0.5) ? [0.2, 1.75, 0.75 * (i === 7 ? weich(D - 0.5, D - 0.27, t) : 1), 0.492, -1.17, 0.62] : sitzt ? [0, 0.85, 0.75 / (1 + (P.hop || 0) * 1.6), 0.5, -1.17, 0.6] : null;
      if (i === 4) { // Kissen fliegt: Wurf mit Drehung, landet wieder auf dem Sofa
        const s = klemm(u - e - 0.22, 0, 0.94), v = 4.55; if (s > 0) o.kopfkissen = { p: [0.86 - 0.42 * s * 0.7, 0.72 + v * s - 4.905 * s * s, -1.38 + 0.5 * s], r: [-0.34 + 1.4 * s, -0.3 + 2.2 * s, -0.12 + 6.6 * s] }; }
      if (i === 5) o.laptop = { p: [0.64, 0.5, -1.13], r: [0, -0.42, 0], fehler: q < 0 ? 0 : q < 0.3 ? 1 : q < 0.45 ? 2 : 3, licht: 1.0 + 1.5 * Math.exp(-Math.max(0, q) * 5) };
      if (i === 5) o.kopfkissen = { p: [1.02, 0.74, -1.5], r: [-0.2, -0.5, 0.05] };
      if (i === 7 && q > 0) o.konfetti = q; else if (i === 0) o.konfetti = D - E[7] + t;
      if (i === 4) o.handy = { p: new THREE.Vector3(-0.5, 1.1 + (P.fl || 0) * KR, -0.8), k: q > 0 ? 1.3 + 2 * Math.exp(-q * 5) : 0.25, f: q > 0 ? 0x66ffa0 : 0xbfe3ff }; if (i === 0 && u > 0.35) o.handy = { p: new THREE.Vector3(0.2, 1.25, -0.8), k: 0.35 * weich(0.35, 0.9, u) + (q > 0 ? 1.1 * Math.exp(-q * 3) : 0), f: 0xbfe3ff };
      raum.zeige(t, cam, o); held.zeige(P, [0, 0, -1.0], cam, t, i === 3 ? KALT : undefined);
      if (i === 6) { const f = held.f, pr = (v) => { const w = v.project(cam); return [(w.x + 1) * 540, (1 - w.y) * 960]; }, k = f.kopfpunkt(), a = pr(k.clone()), b = pr(f.punkt(f.stand.kopf[0] * KR + KR, f.stand.kopf[1] * KR)); lage.von = pr(f.punkt(P.von[0] * KR, P.von[1] * KR)); lage.schulter = pr(f.punkt(f.stand.sr[0] * KR, f.stand.sr[1] * KR)); lage.r = Math.hypot(b[0] - a[0], b[1] - a[1]); }
    },
    ueber(x, t) { const i = nr(t), u = t - S[i], e = zu(i), q = u - e; if (i === 6) schlagbild(x, u, e, lage.von, lage.schulter, lage.r); if (!/ohnetitel/.test(globalThis.location?.search || '')) titel(x, t, { u: u / l[i], datei: T.dateien[i], nr: i, ruck: q >= 0 ? Math.exp(-q * 9) : 0, seit: i ? u : 9 }); },
  };
}
export async function build(R, plan, q) {
  const T = await (await fetch('./geraeusche.takt.json')).json(); plan.dauer = T.dauer; let s; const hole = () => (s ??= sketch(R, plan, T));
  return folge(R, plan, [{ id: 'sketch', ab: 0, bau: hole, ueber: (x, t) => hole().ueber(x, t) }]);
}
