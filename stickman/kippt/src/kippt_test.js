// Drei fertige Kernbilder der Folge "kippt" (Bild 0, Turm mit vollem Saal, Tuerkeil), dazu eine Totale zum Pruefen des Zustands und die Figurenaufstellung (--q test=figuren).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKS3, haltung, steht3, v3, UP, drehung, aulaort, aula, aulatuer, plakat, kulisse, Buehne, Turm, triangel, tuerkeil, Koenig, setzeKoenig, kostuemkiste, publikum, plaetze, zustand, zeiten, lichtstaub, striche, kegel, scheine, lichtflecken, rund, Bau, BUEHNE, BEINE, KEILHOEHE } from './kippt_hilfe.js';
const V = THREE.Vector3, w3 = (a) => new V(...a), achse = (x, w) => new THREE.Quaternion().setFromAxisAngle(x, w);
const stift = (o) => { const g = new THREE.Group(), B = new Bau(o.W); B.rohr('glanz', 0.016, 0.016, 0.24, [0, 0, 0], { c: 0xffd21a, n: 6 }); B.rohr('farbe', 0.016, 0.004, 0.045, [0, 0.142, 0], { c: 0xf4d8a8, n: 6 }); B.rohr('farbe', 0.017, 0.017, 0.03, [0, -0.13, 0], { c: 0xff7aa8, n: 8 }); g.add(B.fertig()); return g; };

// A: Bild 0. Kamera tief links vor der Buehne; der Koenig schiesst ueber die Kante, die Lehrerin hechtet hinterher
export function bild0(R, plan, S) {
  const o = aulaort(R, { sonne: [-7, 8, 6], kraft: 2.3, hemi: 1.45, fokus: [-0.8, 0, 0] }), cam = new Kamera(60), sc = o.scene; aula(o, { links: false, klavier: false }); aulatuer(o); kulisse(o); const b = new Buehne(o), k = new Koenig(o), l = new Koerper(LOOKS3.lehrerin, { sonne: [-0.6, 0.65, 0.5] }), s = l.s, st = stift(o); o.dazu(k.g, st); sc.add(l.g); kostuemkiste(o);
  o.dazu(kegel([2.6, 5.4, -3.2], [-0.4, 0.5, 0.1], 1.5, { farbe: 0xffe6b4, k: 0.2, r0: 0.12 })); const staub = lichtstaub(90, [-2.2, 2.4, 0.4, 3.2, -2.4, 1.2], { gross: 0.013, k: 0.7 }); sc.add(staub); const zug = striche([[[0.25, 0.09, -0.26], [1.25, 0.09, -0.3], 0.013], [[0.3, 0.05, 0.22], [1.45, 0.05, 0.22], 0.015], [[0.3, 0.45, 0.02], [1.1, 0.47, 0.0], 0.009]], { k: 0.8 }); o.dazu(zug);
  return { scene: sc, look: { ...o.look, vig: 0.4 }, cam, zeige(t) {
    const Z = zustand(t, plan), K = Z.koenig; b.zeige(Z); const f = weich(0, 1.5, t); cam.stelle([[0, [-2.8 - 0.1 * f, 0.72 + 0.1 * f, 2.05 + 0.1 * f], [-0.93 - 0.25 * f, 1.06 + 0.05 * f, -0.2], 68]], t, { wackeln: 0.012, schlag: stoss(t, 0.55, 0.4, 6) * 0.4, rollen: -0.03 });
    setzeKoenig(k, Z, { wind: [0.95, -0.6 + 0.05 * Math.sin(t * 9), -0.2], breite: 0.95, lang: 0.68, kippt: [0.05, 0.1 + 0.03 * Math.sin(t * 21)], auge: [-0.55 + 0.2 * Math.sin(t * 17), 0.75], krone: [-0.02, 0.05 + 0.015 * Math.sin(t * 19), 0.26] }); zug.position.copy(k.g.position); zug.quaternion.copy(Z.q);
    // Lehrerin: Hechtsprung quer ueber die Buehne, linke Hand zum Umhang, rechts der Bleistift wie ein Taktstock
    const x = misch(1.0, 0.5, klemm(t / 0.9)), y = 1.36 + 0.2 * Math.sin(klemm((t + 0.35) / 1.2) * Math.PI), h = Z.auf(x, -0.45).setY(y), ax = v3(-0.8, 0.5, 0.32).normalize(), vorn = v3(-0.35, -0.55, 0.75), hl = h.clone().add(v3(-0.86, -0.12, 0.12)), hr = h.clone().add(v3(-0.1, 0.78, 0.34)), sa = v3(0.25, 1, 0.12).normalize();
    const H = haltung(s, { h, ax, vorn, blick: k.g.position.clone().add(v3(-0.4, 0.75, 0.6)), kopfvor: 0.08, hand: { l: hl, r: hr }, fuss: { l: h.clone().add(v3(0.5, -0.12, -0.42)), r: h.clone().add(v3(0.28, -0.5, -0.1)) }, zehe: { l: v3(0.1, -1, 0.3), r: v3(-0.2, -1, 0.3) }, pol: { al: v3(0, -1, 0.3), ar: v3(1, 0.2, 0.2), bl: v3(0, -1, 0.3), br: v3(-0.4, -1, 0.5) }, kippt: 0.05 });
    l.zeige({ ...H, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.9, froh: 0 }, kopfopt: { wind: 0.7 }, finger: { l: v3(-0.9, 0.05, 0.25) }, handnormale: { l: v3(0.25, 0.5, 0.85) }, griff: { r: sa }, stange: 0.016, ohnefleck: true }, cam, t); st.position.copy(hr); st.quaternion.setFromUnitVectors(UP, sa); st.translateY(0.05);
    staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// B: hinter der Buehne. Ende des Einfrier-Schwenks: Turm im Gegenlicht, die Triangel haengt, der ganze Saal haelt die Luft an
export function turmbild(R, plan, S) {
  const o = aulaort(R, { sonne: [3.5, 8, 7], kraft: 1.5, hemi: 1.15, warm: 0.7, schatten: 7, fokus: [0.3, 0, 0] }), cam = new Kamera(60), sc = o.scene; aula(o, { klavier: false, matten: false, reihen: 8, wimpel: true, vorhang: false, saal: true }); const b = new Buehne(o), T = new Turm(o, b), k = new Koenig(o), l = new Koerper(LOOKS3.lehrerin, { licht: 'gegen', sonne: [0.35, 0.75, 0.05] }), s = l.s, tr = triangel(o); o.dazu(k.g, tr); sc.add(l.g);
  o.strahler([0.4, 4.6, -4.4], [0, 1.6, 6], { farbe: 0xffe0c0, k: 90, winkel: 0.62, weich: 0.9, weite: 20 }); const P = publikum(o, plaetze({ bis: 8, halb: 5 }), { stimmung: 'luft' });
  // Scheinwerfer hinten im Saal: echtes Gegenlicht plus sichtbare Kegel
  const LP = [[-2.3, 5.0, 9.4], [2.9, 5.1, 9.4]]; for (const p of LP) { o.strahler(p, [0.5, 1.2, 0], { farbe: 0xffe4ae, k: 62, winkel: 0.24, weich: 0.5, weite: 24, schatten: p[0] > 0 }); o.dazu(kegel(p, [0.5 - p[0] * 0.1, 0.6, -0.6], 1.55, { farbe: 0xffdca0, k: 0.2, r0: 0.16 })); } o.dazu(scheine(LP.map((p) => [...p, 1.5]), { farbe: 0xffe2a8, k: 1.1 })); const L = new Bau(o.W); for (const p of LP) { L.rohr('metall', 0.2, 0.17, 0.42, [p[0], p[1], p[2] + 0.18], { c: 0x2a2430, n: 18 }); L.geo('leucht', new THREE.SphereGeometry(0.16, 16, 12), { p, c: 0xfff4d8, l: 3.4, s: [1, 1, 0.4] }); } L.kasten('metall', [9.6, 0.09, 0.09], [0, 5.36, 9.6], { c: 0x3a3440 }); o.dazu(L.fertig());
  const staub = lichtstaub(260, [-1.8, 2.8, 0.2, 4.2, -2.4, 3], { gross: 0.017, k: 1.0 }), glanz = scheine([[0, 0, 0, 0.2]], { farbe: 0xffffff, k: 0.5 }); sc.add(staub); o.dazu(glanz);
  return { scene: sc, look: { ...o.look, vig: 0.42, bloom: 0.62 }, cam, zeige(t) {
    const Z = zustand(t, plan), t0 = zeiten(plan).triangel; b.zeige(Z); P.userData.stimmung('luft'); const f = weich(t0 - 1.4, t0 + 1.6, t); cam.stelle([[0, [0.85 - 0.45 * f, 1.6, -4.8 + 0.2 * f], [0.52, 1.5, 0.2], 65]], t, { wackeln: 0.004 });
    const u = Z.triangel, zi = 0.006 * Math.sin(t * 17), ende = v3(1.33, 1.5 + zi, -0.42); T.zeige(Z, { ende, wackel: 0.8 }); tr.position.copy(ende).add(v3(0, -0.05, 0)); tr.rotation.set(0, Math.PI, 0.25 * Math.sin(t * 6)); glanz.position.copy(tr.position).add(v3(0, -0.1, -0.03)); glanz.scale.setScalar(0.8 + 0.4 * stoss(t, t0 - 0.15, 0.5, 2));
    setzeKoenig(k, Z, { auge: [0.3, 0.2], wind: [0, 0, -0.1] });
    // Lehrerin rechts neben der Buehne auf dem Boden, auf Zehenspitzen, haelt die Luft an
    const p = v3(1.78, 0, -0.18), d = v3(-0.86, 0, -0.62).normalize(), H = steht3(s, p, d, { lehn: 0.1, y: 0, breit: 0.12, hand: { l: ende.clone().add(v3(0.03, 0.03, 0.0)), r: ende.clone().add(v3(0.13, -0.2 - 0.1 * u, -0.04)) }, blick: ende.clone().add(v3(-0.1, 0.0, -0.75)), pol: { al: v3(0.3, -0.6, -0.8), ar: v3(0.8, -0.8, -0.3) }, kopfvor: 0.02 });
    l.zeige({ ...H, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'o', blick: [-0.7, 0.1] }, daumen: {}, finger: { r: v3(-0.7, 0.55, 0) }, handnormale: { r: v3(0, 0.6, 1) } }, cam, t); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// C: Hausmeister strahlt mit dem Tuerkeil neben dem Gesicht; hinter ihm faellt die Buehne in die Waagerechte
export function keilbild(R, plan, S) {
  const o = aulaort(R, { sonne: [5, 8, 8], kraft: 2.2, hemi: 1.5, fokus: [0, 0, 0.4], schatten: 5 }), cam = new Kamera(46), sc = o.scene; aula(o, { matten: false, rechts: false }); kostuemkiste(o); const b = new Buehne(o), hm = new Koerper(LOOKS3.hausmeister, { sonne: [0.45, 0.7, 0.6] }), l = new Koerper(LOOKS3.lehrerin, { sonne: [0.45, 0.7, 0.6] }), keil = tuerkeil(o), st = stift(o); sc.add(hm.g, l.g); o.dazu(keil, st);
  const zug = striche([[[1.02, 0.62, 0.9], [1.02, 1.12, 0.9], 0.016], [[0.72, 0.6, 0.9], [0.72, 0.98, 0.9], 0.012], [[0.4, 0.58, 0.9], [0.4, 0.86, 0.9], 0.01]], { k: 0.85 }); o.dazu(zug); const wolke = scheine([[0, 0, 0, 0.5]], { farbe: 0xffe9c8, k: 0.5 }); o.dazu(wolke); const staub = lichtstaub(70, [-2, 2.4, 0.2, 2.8, -1.5, 2.2], { gross: 0.012, k: 0.6 }); sc.add(staub); const blitz = scheine([[0, 0, 0, 0.42]], { farbe: 0xffb060, k: 0.55 }); o.dazu(blitz);
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), s = hm.s; b.zeige(Z); b.schuerze.visible = false; const f = weich(T.keilweg, T.gerade, t); cam.stelle([[0, [0.31 - 0.05 * f, 1.62, 5.34 - 0.25 * f], [0.75, 1.3, 1.2], 46]], t, { wackeln: 0.006, schlag: Z.stoss * 0.7 });
    zug.visible = t > T.faellt + 0.04 && t < T.faellt + 0.36; zug.position.y = Z.hoehe.r - 0.1; const w = klemm((t - T.faellt - 0.28) / 0.8); wolke.visible = w > 0 && w < 1; wolke.position.set(0.95, 0.12, 0.3); wolke.scale.setScalar(0.6 + 1.6 * w);
    // Hausmeister: rechts vorn, haelt den Keil mit der rechten Hand neben das Gesicht, Bildmitte frei fuer die fallende Buehne
    const p = v3(1.06, 0, 2.0), d = cam.position.clone().sub(p).setY(0).normalize(), li = v3(d.z, 0, -d.x), kopf = 1.51 * s, huepf = 0.02 * Math.abs(Math.sin((t - T.keilweg) * 5)), q = (a, h, c) => p.clone().addScaledVector(li, a).addScaledVector(d, c).setY(h), hr = q(-0.52, kopf - 0.2 + huepf, 0.2), hl = q(0.16, 0.9, 0.17);
    const H = steht3(s, p, d, { hand: { l: hl, r: hr }, blick: cam.position.clone(), pol: { al: li.clone().multiplyScalar(0.5).addScaledVector(d, -1), ar: li.clone().multiplyScalar(-1).add(v3(0, -1, 0)) }, kippt: 0.08 }); hm.zeige({ ...H, gesicht: { augen: 'strahlend', brauen: 'hoch', maul: 0.55, froh: 1, roetung: 0.4 }, griff: { r: v3(0.25, 1, 0) }, stange: 0.07, finger: { l: li.clone().multiplyScalar(-1).add(v3(0, -0.4, 0)) }, handnormale: { l: d.clone() } }, cam, t);
    keil.position.copy(hr).add(v3(0.03, 0.05, 0.0)); keil.quaternion.setFromEuler(new THREE.Euler(0.1, -0.12, 1.25)); blitz.position.copy(hr).add(v3(0, 0.12, -0.12));
    // Lehrerin: links hinter der Buehne, erstarrt, Bleistift noch in der Hand
    const s2 = l.s, lp = v3(-0.04, 0, -1.25), dl = v3(0.25, 0, 1).normalize(), H2 = steht3(s2, lp, dl, { hand: { l: v3(0.26, 1.12, -0.86), r: v3(-0.34, 1.1, -0.84) }, blick: v3(0.6, 1.3, 2.4), lehn: -0.08, pol: { al: v3(0.8, -1, -0.3), ar: v3(-0.8, -1, -0.3) } }), sa = v3(-0.35, 0.9, 0.2).normalize();
    l.zeige({ ...H2, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.95, froh: 0 }, finger: { l: v3(0.35, 0.9, 0.2) }, handnormale: { l: v3(0, 0, 1) }, griff: { r: sa }, stange: 0.016 }, cam, t); st.position.copy(H2.hand.r); st.quaternion.setFromUnitVectors(UP, sa); st.translateY(0.05); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// Totale von vorn: zeigt den Zustand der ganzen Folge (Neigung, Unterlagen, Koenig, Turm). Platzhalter, bis die Einstellungen gebaut sind
export function totale(R, plan, S) {
  const o = aulaort(R), cam = new Kamera(56), sc = o.scene; aula(o); aulatuer(o); kulisse(o, { loch: S.ab > 18, p: S.ab > 45 ? [-1.6, 0, -4.55] : [0, 0, -2.7] }); kostuemkiste(o); const b = new Buehne(o), T = new Turm(o, b), k = new Koenig(o); o.dazu(k.g);
  return { scene: sc, look: o.look, cam, zeige(t) { const Z = zustand(t, plan); b.zeige(Z); T.zeige(Z); setzeKoenig(k, Z, { wind: Z.koenig.v ? [0.6, 0.1, -0.2] : [0, 0, -0.12] }); cam.stelle([[0, [0, 1.9, 6.4], [0, 1.15, 0], 56]], t); o.zeige(t, cam); } };
}

// Aufstellung aller Figuren: Mitte von vorn, oben von hinten, unten das Publikum
export function figuren(R, plan, S) {
  const o = aulaort(R, { sonne: [-4, 7, 12], schatten: 7, kraft: 1.9 }), cam = new Kamera(45), sc = o.scene, Y1 = 0.95, Y2 = 3.32; aula(o, { klavier: false, matten: false, links: false, rechts: false, wimpel: false, vorhang: false }); o.fokus.set(0, 0, 0);
  const M = [['hausmeister', -1.68, Y1, 1], ['lehrerin', -0.72, Y1, 1], ['papa', 0.82, Y1, 1], ['frau', 1.68, Y1, 1], ['hausmeister', -1.42, Y2, -1], ['lehrerin', -0.4, Y2, -1], ['papa', 0.6, Y2, -1]].map(([n, x, y, v]) => { const f = new Koerper(LOOKS3[n]); sc.add(f.g); return [f, x, y, v, n]; }), k = new Koenig(o), k2 = new Koenig(o), st = stift(o); o.dazu(k.g, k2.g, st);
  const B = new Bau(o.W); for (const y of [Y1, Y2]) B.kasten('kistenholz', [4.6, 0.1, 1.1], [0, y - 0.05, 0], { c: 0xb8763c }); o.dazu(B.fertig()); publikum(o, [-1.65, -0.99, -0.33, 0.33, 0.99, 1.65].map((x) => ({ p: [x, 0.42, 1.1], r: [0, 0, 0] })), { seed: 3 });
  return { scene: sc, look: o.look, cam, zeige(t) { cam.stelle([[0, [0, 2.75, 9.7], [0, 2.72, 0], 45]], t, { wackeln: 0 });
    for (const [f, x, y, v, n] of M) { const s = f.s, p = v3(x, 0, 0), d = v3(v > 0 ? -x * 0.08 : 0.18, 0, v).normalize(), li = v3(d.z, 0, -d.x), q = (a, h, c) => p.clone().addScaledVector(li, a * s).addScaledVector(d, c * s).setY(h * s + y), le = n === 'lehrerin' && v > 0, hm = n === 'hausmeister' && v > 0, hr = le ? q(-0.36, 1.18, 0.22) : hm ? q(-0.34, 0.74, 0.1) : q(-0.36, 0.72, 0.1), hl = hm ? q(0.3, 1.02, 0.25) : q(0.36, 0.72, 0.1), sa = v3(-0.25, 1, 0.1).normalize();
      f.zeige({ ...steht3(s, p, d, { y, hand: { l: hl, r: hr }, blick: v > 0 ? v3(x * 0.5, 2.4, 9) : p.clone().addScaledVector(d, 3).setY(1.5 * s + y) }), boden: y, gesicht: hm ? { augen: 'strahlend', maul: 0.45, froh: 1 } : n === 'papa' ? { augen: 'offen', maul: 0.4, froh: 1 } : {}, griff: le ? { r: sa } : {}, stange: 0.016, finger: hm ? { l: v3(0.1, 1, 0) } : {}, handnormale: { l: v3(0, 0, 1) } }, cam, t); if (le) { st.position.copy(hr); st.quaternion.setFromUnitVectors(UP, sa); st.translateY(0.05); } }
    k.g.position.set(0.02, Y1, 0.05); k.g.rotation.y = 0.32; k.zeige({ t, wind: [0.45, 0.08, -0.5], breite: 1.2 }); k2.g.position.set(1.52, Y2, 0.05); k2.g.rotation.y = 2.45; k2.zeige({ t, wind: [0.85, 0.15, 0.1], breite: 0.8 }); o.zeige(t, cam);
  } };
}
