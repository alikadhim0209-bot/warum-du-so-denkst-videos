// Drei Kernbilder der Folge "dach": A Bild 0, B Zerren an der Stossstange, C "Glueckwunsch vom Dekan!"; dazu Figurenaufstellung und Totale (Platzhalter fuer noch nicht gebaute Einstellungen).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { Koerper, LOOKS3, haltung, steht3, v3, UP, dachort, uni, stadt, Auto, Fluegel, muetze, Taube, Leiter, feuerwehrauto, Papiere, turmzimmer, pultlampe, Stapel, mond, fotoapparat, striche, scheine, Bau, schriftfeld, zustand, zeiten, setzeDinge, bildflaeche, PULT, BODEN, GRUND, FENSTER } from './dach_hilfe.js';
const V = THREE.Vector3, w3 = (a) => new V(...a);

// Dekan lehnt aus dem Turmfenster: Huefte hinter dem Sims, Oberkoerper draussen
export const dekanfenster = (s, raus, { z = 0, vorn = v3(1, 0, 0), hand, blick, lehn = 0.62, hoch = 0.7, pol, ...o } = {}) => haltung(s, { h: v3(FENSTER.dekan.x - 0.35 + raus, FENSTER.dekan.y0 + hoch, z), ax: v3(Math.sin(lehn), Math.cos(lehn), 0), vorn, hand, blick, pol, fuss: { l: v3(-3.7, BODEN + 0.1, z - 0.15), r: v3(-3.7, BODEN + 0.1, z + 0.15) }, ...o });

// A: Bild 0. Kamera schwebt rechts vor dem Auto; der Dekan schiesst mit hochgerissenen Armen aus dem Turmfenster
export function bildA(R, plan, S) {
  const o = dachort(R, { sonne: [9, 11, 8], fokus: [-1.4, 0, 0], schatten: 8 }), cam = new Kamera(60), sc = o.scene; uni(o); stadt(o, { vorn: false }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), m = muetze(o), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }), P = new Papiere(o, 20, { gr: 1.15 }), P2 = new Papiere(o, 4, { gr: 1.0, seed: 21 }); sc.add(d.g);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), s = d.s; a.zeige(Z); F.zeige(1); setzeDinge(Z, { auto: a, m }); const f = weich(0, 1.6, t); cam.stelle([[0, [4.18 + 0.2 * f, 4.2 + 0.2 * f, 3.55 + 0.3 * f], [-0.5, 1.12, -0.35], 53]], t, { wackeln: 0.01, rollen: 0.03 });
    const u = klemm(0.75 + t * 0.9), z = zitter(t, 2, 2.2) * 0.05, H = dekanfenster(s, 0.45 + 0.6 * u, { z: 0.1, lehn: 0.45, hoch: 0.98, blick: cam.position.clone().add(v3(-1.5, -1.1, -0.6)), hand: { l: v3(-0.85, 3.45 + z, -0.8), r: v3(-1.3, 3.02 - z, 0.72) }, pol: { al: v3(0.6, 0.2, -1), ar: v3(0.6, 0.2, 1) }, kopfvor: 0.06 });
    d.zeige({ ...H, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.95, froh: 0 }, kopfopt: { wind: 0.5 }, finger: { l: v3(-0.1, 1, -0.25), r: v3(-0.1, 1, 0.25) }, handnormale: { l: v3(1, 0.1, 0.5), r: v3(1, 0.1, 0.5) }, ohnefleck: true }, cam, t);
    P.zeige([-2.4, 1.5, -0.2], 0.55 + t, [[cam.position, H.kopf, 0.5], [cam.position, m.position.clone().add(v3(0, 0.12, 0)), 0.34], [cam.position, v3(-0.85, 3.45, -0.8), 0.34], [cam.position, v3(-1.3, 3.02, 0.72), 0.3]]); P2.zeige([-0.9, -0.55, 1.5], 0.6 + t); o.zeige(t, cam);
  } };
}

// B: Kamera hoch hinter dem Auto, Blick ueber die Haube in die Tiefe. Feuerwehrmann zerrt an der Stossstange, Taube auf der Hupe, Muetze hebt ab
export function bildB(R, plan, S) {
  const o = dachort(R, { sonne: [-9, 12, 3], fokus: [0.3, 0, 0.8], schatten: 8, dunst: [20, 130] }), cam = new Kamera(62), sc = o.scene; uni(o, { fluegel: true }); stadt(o, { hinten: false, leute: 60, auflauf: 260, wagen: false }); const a = new Auto(o), F = new Fluegel(o, 'student'), m = muetze(o), tb = new Taube(o, 1.5), L = new Leiter(o, 23), fw = new Koerper(LOOKS3.feuerwehrmann, { licht: 'dach', sonne: [-0.6, 0.7, -0.1] }), s1 = new Koerper(LOOKS3.student, { licht: 'dach', sonne: [-0.7, 0.6, 0.1] }), s2 = new Koerper(LOOKS3.mitbewohner, { licht: 'dach', sonne: [-0.7, 0.6, 0.1] }); feuerwehrauto(o); sc.add(fw.g, s1.g, s2.g);
  const wind = striche([[[0, 0, 0], [0.75, -0.12, -0.3], 0.018], [[0.1, 0.2, 0.05], [0.8, 0.12, -0.25], 0.013], [[0.05, -0.17, 0.02], [0.6, -0.3, -0.2], 0.012]], { k: 0.85 }), hup = striche([[[0, 0.02, 0.1], [0.05, 0.1, 0.36], 0.02], [[-0.08, 0, 0.1], [-0.2, 0.05, 0.32], 0.016], [[0.1, 0, 0.1], [0.28, 0.02, 0.28], 0.016]], { farbe: 0xffe25a, k: 0.95 }); o.dazu(wind, hup);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); a.zeige(Z); F.zeige(1); setzeDinge(Z, { auto: a, m, taube: tb, dreh: Math.PI + 0.9 }); const f = weich(S.ab, S.bis, t); cam.stelle([[0, [-2.35 - 0.1 * f, 5.3 + 0.25 * f, -3.5], [1.6, 1.5, 1.8], 61.5]], t, { wackeln: 0.01, schlag: Z.auto.druck * 0.25, rollen: -0.03 });
    L.zeige(v3(0.05, GRUND + 2.4, 9.4), v3(0.05, 0.3, 2.95)); const s = fw.s, zug = 0.5 + 0.5 * Math.sin(t * 5.2), hl = a.punkt([0.25, 0.98, 1.38]), hr = a.punkt([-0.72, 0.84, 1.45]), h = v3(0.05, 0.05 - 0.05 * zug, 3.2 + 0.14 * zug), ax = v3(0, 0.94, 0.2 + 0.12 * zug).normalize();
    fw.zeige({ ...haltung(s, { h, ax, vorn: v3(0, 0.05, -1), blick: cam.position.clone().add(v3(1.3, -0.8, 0.6)), hand: { l: hr, r: hl }, fuss: { l: L.sprosse(64).add(v3(-0.13, 0, 0.02)), r: L.sprosse(65).add(v3(0.13, 0, 0.02)) }, pol: { al: v3(-1, 0.2, 0.2), ar: v3(1, 0.2, 0.2) }, kopfvor: 0.12 }), gesicht: { augen: 'weit', brauen: 'keine', maul: 0.55, froh: 0, roetung: 0.7 }, kopfopt: { schweiss: 1 }, finger: { l: v3(0.15, -0.25, -1), r: v3(0, -0.2, -1) }, handnormale: { l: v3(-0.9, 0.5, 0), r: UP.clone() }, ohnefleck: true }, cam, t);
    // Studenten am Fenster: riesige Augen, Blick folgt der Muetze
    const mp = m.position.clone(), F0 = FENSTER.student, st = (k, z, x, b, hd, G, y) => k.zeige({ ...haltung(k.s, { h: v3(x, y, z), ax: v3(-0.3, 1, 0).normalize(), vorn: v3(-1, 0, -0.25), blick: b, hand: hd, pol: { al: v3(-0.2, -1, 0.6), ar: v3(-0.2, -1, -0.6) }, fuss: { l: v3(4.5, BODEN, z - 0.1), r: v3(4.5, BODEN, z + 0.1) } }), gesicht: G, ohnefleck: true, finger: { l: v3(-1, 0.1, 0.1), r: v3(-1, 0.3, -0.1) }, handnormale: { l: v3(0, 1, 0), r: UP.clone() } }, cam, t);
    st(s1, 0.55, 3.72, mp.clone().lerp(cam.position, 0.45), { l: v3(3.5, 0.5, 0.9), r: v3(2.85, 1.0, 0.15) }, { augen: 'weit', brauen: 'keine', maul: 0.5, froh: 0 }, 0.42); st(s2, 1.42, 3.76, mp.clone().lerp(cam.position, 0.3), { l: v3(3.5, 0.5, 1.72), r: v3(3.5, 0.5, 1.15) }, { augen: 'weit', brauen: 'keine', mund: 'o' }, 0.35);
    wind.visible = Z.muetze.wo === 'luft'; wind.position.copy(mp).add(v3(0.3, 0.05, -0.1)); hup.visible = Z.auto.druck > 0.3; hup.position.copy(a.punkt([-0.94, 1.33, 0.95])); o.zeige(t, cam);
  } };
}

// C: Nachts im Turmzimmer. Gleiche Lage wie "Er ahnt etwas!", jetzt sinkt der Aermel
export function bildC(R, plan, S) {
  const o = dachort(R, { stimmung: 'nacht', fokus: [-1.5, 0, 0], schatten: 8, dunst: [14, 90] }), cam = new Kamera(56), sc = o.scene; uni(o, { zimmer: false, fassade: false, fluegel: false }); stadt(o, { vorn: true, hinten: false, leute: 0, wagen: false }); const p = turmzimmer(o), a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), y = p.userData.y, d = new Koerper(LOOKS3.dekan, { licht: 'lampe', sonne: [-0.75, 0.25, 0.6] }), li = pultlampe(o, [PULT.x + 0.12, y, -0.03], { k: 4 }), st = new Stapel(o, [PULT.x - 0.05, y, -0.88], 10, { b: 0.24, t: 0.22 }); sc.add(d.g); o.licht([-6.3, 2.4, -0.4], { farbe: 0xffc890, k: 9, weite: 8 }); mond(o, [60, 17, 12], 5);
  return { scene: sc, look: { ...o.look, vig: 0.42, bloom: 0.62, expo: 1.06 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), s = d.s; a.zeige(Z); F.zeige(1); const f = weich(T.glueck, T.draussen, t), sink = weich(T.glueck + 0.05, T.glueck + 0.55, t), lach = weich(T.glueck + 0.25, T.glueck + 0.6, t), beben = lach * Math.sin(t * 27) * 0.012; cam.stelle([[0, [-7.05 + 0.22 * f, 1.2 + 0.03 * f, -0.53], [-3.3, 0.95 - 0.02 * f, -0.47], 57]], t, { wackeln: 0.005, schlag: lach * 0.08 * Math.abs(Math.sin(t * 9)) });
    const pz = -0.78, H = steht3(s, v3(-4.3, 0, pz), v3(-1, 0, 0.06).normalize(), { y: BODEN + 0.08, lehn: 0.06 - 0.05 * lach, hand: { l: v3(-4.7, y + 0.05, pz + 0.16), r: v3(-4.72 + 0.02 * sink, misch(1.4, 1.0, sink), pz + misch(-0.04, 0.42, sink)) }, blick: cam.position.clone().add(v3(0, 0.1 + 0.12 * lach, 0)), pol: { al: v3(-0.2, -0.6, -1), ar: v3(-0.2, -0.6, 1) }, kippt: -0.05 * lach });
    H.h.y += beben; H.kopf.y += beben * 1.6; d.zeige({ ...H, boden: BODEN + 0.08, gesicht: lach > 0.02 ? { augen: 'strahlend', brauen: 'hoch', maul: 0.25 + 0.75 * lach + 0.08 * Math.sin(t * 27), froh: 1, roetung: 0.35, traene: lach } : { augen: 'gekniffen', brauen: 'hoch', mund: 'wellig', roetung: 0.5 }, finger: { l: v3(-0.9, -0.05, 0.1), r: v3(-0.35, 0.15, 0.9) }, handnormale: { l: UP.clone(), r: v3(-0.9, 0.3, 0) }, ohnefleck: true }, cam, t);
    st.zeige(0.05 * lach + 0.13 * lach * Math.abs(Math.sin((t - T.glueck) * 9))); o.zeige(t, cam);
  } };
}

// Alle Figuren nebeneinander: vorn die Hauptfiguren, oben die Leute
export function figuren(R, plan, S) {
  const o = dachort(R, { sonne: [5, 10, 12], schatten: 7, dunst: [30, 200] }), cam = new Kamera(38), sc = o.scene, B = new Bau(o.W), Y = [0, 3.05]; B.kasten('putz', [9, 9, 0.2], [0, 3, -4], { c: 0xf2dfb8 }); B.kasten('beton', [9, 0.3, 3], [0, -0.15, 0], { c: 0xf0dcb4 }); B.kasten('beton', [9, 0.26, 1.5], [0, Y[1] - 0.13, -0.6], { c: 0xe6d2ae });  o.dazu(B.fertig()); const m = muetze(o), m2 = muetze(o), tb = new Taube(o, 1.5), tb2 = new Taube(o, 1.5), fo = fotoapparat(o, 1.1);
  const M = [['mitbewohner', -1.75, 0], ['student', -0.92, 0], ['dekan', 0.02, 0], ['feuerwehrmann', 1.3, 0], ['reporterin', -1.8, 1], ['polizist', -1.0, 1], ['dame', -0.08, 1], ['herr', 0.82, 1], ['oma', 1.72, 1]].map(([n, x, r]) => { const f = new Koerper(LOOKS3[n], { licht: 'dach', sonne: [0.45, 0.65, 0.6] }); sc.add(f.g); return [f, x, Y[r], n, r ? -0.35 : 0.3]; });
  return { scene: sc, look: { ...o.look, vig: 0.26 }, cam, zeige(t) { cam.stelle([[0, [0, 2.95, 11.6], [0, 2.8, 0], 40]], t, { wackeln: 0 });
    for (const [f, x, y, n, z] of M) { const s = f.s, p = v3(x, 0, z), d = v3(-x * 0.06, 0, 1).normalize(), l = v3(d.z, 0, -d.x), q = (a, h, c) => p.clone().addScaledVector(l, a * s).addScaledVector(d, c * s).setY(h * s + y), dk = n === 'dekan', e = { mitbewohner: { augen: 'muede', mund: 'klein' }, dekan: { augen: 'offen', brauen: 'streng', mund: 'schief' }, student: { augen: 'gross', mund: 'laecheln' } }[n] || {};
      f.zeige({ ...steht3(s, p, d, { y, hand: { l: dk ? q(0.44, 0.62, 0.16) : q(0.36, 0.72, 0.1), r: dk ? q(-0.44, 0.62, 0.16) : n === 'reporterin' ? q(-0.06, 0.98, 0.3) : q(-0.36, 0.72, 0.1) }, blick: v3(x * 0.4, 2.4, 11), kippt: n === 'mitbewohner' ? 0.2 : 0 }), boden: y, gesicht: e, ...(dk ? { finger: { l: v3(0.45, -0.9, 0.2), r: v3(-0.45, -0.9, 0.2) }, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) } } : {}) }, cam, t); }
    m.position.set(-1.5, 0.02, 1.1); m.rotation.y = 0.4; m2.visible = false; fo.position.set(-1.78, Y[1] + 0.97, 0.05); fo.rotation.y = 0.15; tb.zeige({ p: [0.66, 0, 1.0], dreh: 0.5, kopf: [0.2, 0] }); tb2.zeige({ p: [0.35, 5.6, -0.2], dreh: 0.4, flug: 1, schlag: 0.35 }); o.zeige(t, cam); } };
}

// Totale: ganze Dachlandschaft mit Zustand der Folge. Platzhalter, bis die Einstellungen gebaut sind
export function totale(R, plan, S) {
  const T = zeiten(plan), nacht = S.ab >= T.nacht && S.ab < T.draussen, o = dachort(R, { stimmung: nacht ? 'nacht' : S.ab >= T.fliegen && S.ab < T.nacht ? 'afternoon' : 'tag', schatten: 14 }), cam = new Kamera(56); uni(o); stadt(o, { leute: 60 }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), m = muetze(o), tb = new Taube(o, 1.2);
  return { scene: o.scene, look: o.look, cam, zeige(t) { const Z = zustand(t, plan); a.zeige(Z); F.zeige(Z.fenster.dekan); G.zeige(Z.fenster.student); setzeDinge(Z, { auto: a, m, taube: tb }); const w = 0.55 + 0.05 * (t - S.ab), r = 13; cam.stelle([[0, [Math.sin(w) * r, 6.5, Math.cos(w) * r], [0, -0.6, 0], 56]], t); o.zeige(t, cam); } };
}
