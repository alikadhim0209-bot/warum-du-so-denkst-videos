// Folge "kippt", Nr. 1 bis 4: Kante, Kostuemhaufen und Uhr, Schraege, Buecher.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { kram, haltung, steht3, kniet3, mische3, spur3, v3, UP, aulaort, aula, aulatuer, plakat, kulisse, Buehne, Koenig, setzeKoenig, kostuemkiste, zustand, zeiten, lichtstaub, striche, kegel, frageschild, BUEHNE, BEINE, KIPPWINKEL, KISTE } from './kippt_hilfe.js';
import { V, TAU, w3, achse, glatt, glattV, puls, figur, wanduhr, saal, pappmond, staubwolke } from './kippt_teile.js';

// ---------- Nr. 1 und Nr. 26: Blick an der Kante. u = Sekunden seit Bild 0 (Nr. 26: u = t - plan.dauer, laeuft auf 0 zu) ----------
// Kamera zieht gleichmaessig zurueck, auch durch u = 0 hindurch, damit die Schleife nicht ruckt
export const KANTENBLICK = (u) => { const f = klemm(u, -1.8, 2.4); return [[0, [-2.84 - 0.1 * f, 0.76 + 0.05 * f, 2.12 + 0.13 * f], [-0.97 - 0.09 * f + 0.27 * weich(0.1, 1.0, u), 1.315 - 0.03 * f, -0.2], 68]]; };
export const KANTENRUHE = { wackeln: 0.008, rollen: -0.03 };
// Lehrerin: Anlauf (u < -0.55), Absprung hinten rechts, Hechtsprung quer ueber die Buehne, Bauchlandung an der linken Kante (u = 0.75), rutscht noch ein Stueck
export function LEHRBAHN(u, Z, s) {
  const auf = (x, z, y) => Z.auf(x, z, y).toArray(), h = glattV([[-1.3, [2.75, 0.68, -1.75]], [-0.95, [2.2, 0.7, -1.55]], [-0.56, [1.6, 0.72, -1.25]], [0, [0.98, 1.5, -0.45]], [0.32, [0.66, 1.32, -0.25]], [0.74, auf(0.3, -0.12, 0.17)], [1.15, auf(0.13, -0.16, 0.165)], [2.4, auf(0.11, -0.16, 0.165)]], u);
  if (u < -0.56) { const d = v3(-0.86, 0, 0.5).normalize(), g = (u + 1.3) * 2.6; return { H: steht3(s, h.clone().setY(0), d, { gang: g, schritt: 0.62, lehn: 0.32, blick: h.clone().addScaledVector(d, 2).setY(1.2), hand: { l: h.clone().addScaledVector(d, 0.4).add(v3(0, 0.35, 0)), r: h.clone().add(v3(0.1, 0.6, 0.3)) } }), sa: v3(0.25, 1, 0.12) }; }
  const flug = weich(0.5, 0.78, u), ax = glattV([[-0.56, [-0.45, 0.88, 0.2]], [0, [-0.8, 0.5, 0.32]], [0.4, [-0.95, 0.2, -0.1]], [0.78, [-0.86, 0.16, -0.42]], [1.15, [-0.78, 0.5, -0.38]], [2.4, [-0.78, 0.52, -0.38]]], u), vorn = glattV([[-0.56, [-0.7, -0.2, 0.5]], [0, [-0.35, -0.55, 0.75]], [0.78, [-0.08, -1, 0.14]]], u), nach = stoss(u, 0.76, 0.5, 3);
  const hl = h.clone().add(glattV([[-0.56, [-0.5, 0.35, 0.3]], [-0.1, [-0.88, 0.06, -0.26]], [0.12, [-0.92, 0.0, -0.34]], [0.3, [-0.98, 0.0, -0.5]], [0.42, [-0.82, -0.34, -0.42]], [0.56, [-0.62, -0.5, 0.02]], [0.76, [-0.5, -0.1, 0.32]], [1.15, [-0.5, -0.14, 0.34]], [2.4, [-0.5, -0.14, 0.34]]], u)), hr = h.clone().add(glattV([[-0.56, [0.1, 0.7, 0.3]], [0, [-0.1, 0.78, 0.36]], [0.35, [-0.35, 0.72, 0.34]], [0.76, [0.05, 0.35, 0.5]], [1.15, [0.0, 0.62, 0.42]], [2.4, [0.02, 0.66, 0.42]]], u));
  const fl = h.clone().add(glattV([[-0.56, [0.25, -0.6, -0.2]], [0, [0.5, -0.12, -0.42]], [0.5, [0.6, 0.12, 0.1]], [0.8, [0.55, 0.34, 0.24]], [1.15, [0.58, -0.08, 0.2]], [2.4, [0.58, -0.09, 0.2]]], u)), fr = h.clone().add(glattV([[-0.56, [0.05, -0.65, 0.05]], [0, [0.28, -0.52, -0.1]], [0.5, [0.55, -0.05, 0.05]], [0.8, [0.5, 0.2, 0.42]], [1.15, [0.48, -0.09, 0.42]], [2.4, [0.48, -0.1, 0.42]]], u));
  const H = haltung(s, { h, ax, vorn, blick: v3(-1.9, 1.2, 0.95).lerp(v3(-2.0, 1.12, 1.35), flug), kopfvor: misch(0.08, 0.14, flug), kopfab: 0.05 * flug + 0.03 * nach, hand: { l: hl, r: hr }, fuss: { l: fl, r: fr }, zehe: { l: v3(0.1, -1, 0.3).lerp(v3(0.5, -0.8, 0), flug), r: v3(-0.2, -1, 0.3).lerp(v3(0.5, -0.8, 0), flug) }, pol: { al: v3(0, -1, 0.3), ar: v3(1, 0.2, 0.2), bl: v3(0, -1, 0.3), br: v3(-0.4, -1, 0.5) }, kippt: 0.05 });
  return { H, sa: glattV([[0, [0.25, 1, 0.12]], [0.78, [-0.5, 0.75, 0.3]]], u), x: { finger: { l: v3(-0.9, 0.05 - 0.35 * flug, 0.25) }, handnormale: { l: v3(0.25, 0.5, 0.85).lerp(v3(0, 1, 0.3), flug) }, ohnefleck: u < 0.6 } };
}
// Pappkoenig im Rollen und Fallen: Umhang, Augen, Krone. u wie oben; ab der Landung (K.tl) fliegt die Krone hoch
export function KOENIGSPIEL(u, Z) {
  const K = Z.koenig, tl = K.ort === 'boden' ? K.tl : 0, fall = K.ort === 'buehne' ? 0 : 1, ru = weich(0, 0.35, tl), kr = tl > 0 ? 5.2 * tl - 2.5 * tl * tl : 0;
  return { wind: [misch(0.95, 0.12, ru), misch(-0.5 - 0.75 * weich(0.02, 0.2, u) + 0.05 * Math.sin(u * 9), -0.9, ru), misch(-0.3, -0.35, ru)], breite: 0.95, lang: 0.68, kippt: [0.05 + 0.1 * Math.exp(-3 * tl) * Math.sin(tl * 11) * ru, 0.1 * (1 - fall) + 0.03 * Math.sin(u * 21) * (1 - ru) + 0.07 * Math.exp(-2.2 * tl) * Math.sin(tl * 9) * ru], auge: [-0.55 + 0.2 * Math.sin(u * 17) * (1 - ru), misch(0.75, -0.5, ru)], krone: [-0.02, 0.05 + 0.015 * Math.sin(u * 19) + Math.max(0, kr), 0.26 + tl * 5] };
}
export function kante(R, plan, S, { zeit = (t) => t } = {}) {
  const o = aulaort(R, { sonne: [-7, 8, 6], kraft: 2.3, hemi: 1.45, fokus: [-0.8, 0, 0] }), cam = new Kamera(68), sc = o.scene; aula(o, { links: false, klavier: false }); aulatuer(o); kulisse(o); const b = new Buehne(o), k = new Koenig(o), l = figur(o, 'lehrerin', { sonne: [-0.6, 0.65, 0.5] }); o.dazu(k.g); kostuemkiste(o, { schild: 'gross' }); const wolke = staubwolke(o, 7);
  o.dazu(kegel([2.6, 5.4, -3.2], [-0.4, 0.5, 0.1], 1.5, { farbe: 0xffe6b4, k: 0.2, r0: 0.12 })); const staub = lichtstaub(90, [-2.2, 2.4, 0.4, 3.2, -2.4, 1.2], { gross: 0.013, k: 0.7 }); sc.add(staub); const zug = striche([[[0.25, 0.09, -0.26], [1.25, 0.09, -0.3], 0.013], [[0.3, 0.05, 0.22], [1.45, 0.05, 0.22], 0.015], [[0.3, 0.45, 0.02], [1.1, 0.47, 0.0], 0.009]], { k: 0.8 }); o.dazu(zug);
  return { scene: sc, look: { ...o.look, vig: 0.4 }, cam, zeige(t) {
    const u = zeit(t), Z = zustand(t, plan), K = Z.koenig; b.zeige(Z); cam.stelle(KANTENBLICK(u), t, { ...KANTENRUHE, schlag: (stoss(u, 0.73, 0.45, 5) + 0.6 * stoss(u, 0.78, 0.45, 6)) * 0.35 });
    setzeKoenig(k, Z, KOENIGSPIEL(u, Z)); zug.visible = K.ort === 'buehne' && K.v > 0.5; zug.position.copy(k.g.position); zug.quaternion.copy(Z.q);
    const L = LEHRBAHN(u, Z, l.s), am = weich(0.95, 1.2, u); l.zeige(L.H, cam, t, { sa: L.sa, ...L.x, gesicht: u < 0.74 ? { augen: 'weit', brauen: 'keine', maul: 0.9, froh: 0 } : u < 0.98 ? { augen: 'gekniffen', brauen: 'hoch', mund: 'zaehne' } : { augen: 'weit', brauen: 'hoch', maul: 0.35 + 0.25 * am * Math.sin(t * 6) ** 2, froh: 0, blick: [0.5, 0] }, kopfopt: { wind: 0.7 * (1 - weich(0.7, 1.2, u)) } });
    wolke(Z.auf(-0.75, 0.2), u < 0.75 ? 0 : (u - 0.75) / 0.7, 0.6); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 2: Koenig steckt in der Kiste, Krone faellt zurueck, Schwenk zur Uhr ----------
export function haufen(R, plan, S) {
  const o = aulaort(R, { sonne: [-6, 8, 7], kraft: 2.3, hemi: 1.5, fokus: [-1.4, 0, 0] }), cam = new Kamera(50), sc = o.scene; aula(o, { matten: false }); kulisse(o); const b = new Buehne(o), k = new Koenig(o), uhr = wanduhr(o); o.dazu(k.g); kostuemkiste(o); const staub = lichtstaub(70, [-3, 0.5, 0.6, 3.2, -3, 1.4], { gross: 0.012, k: 0.7 }); sc.add(staub);
  const T = zeiten(plan), an = S.ab, kt = plan.an('Neunzehn') + 0.36, sw = plan.an('vor der') - 0.12;
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), f = weich(sw, sw + 0.8, t), g = (t - an) / 2.5; b.zeige(Z); cam.stelle([[0, glatt([[an, [-1.98, 1.32, 2.5]], [sw, [-2.0, 1.36, 2.36]], [sw + 0.8, [-2.02, 1.5, 2.2]], [S.bis, [-2.03, 1.52, 2.1]]], t), misch([-1.68, 1.3, 0.15], [-1.58, 1.02, -4.9], f), misch(50, 47, f)]], t, { wackeln: 0.006, schlag: stoss(t, kt, 0.35, 8) * 0.25 });
    // Krone: faellt von oben genau auf den Kopf, huepft einmal nach und kippt schief
    const a = t - kt, y = a < 0 ? 5 * a * a - 0.0 : 0.09 * Math.abs(Math.sin(a * 13)) * Math.exp(-a * 7), sq = Math.exp(-Math.max(0, a) * 6) * Math.sin(Math.max(0, a) * 17) * (a > 0 ? 1 : 0);
    setzeKoenig(k, Z, { wind: [0.3 + 0.05 * Math.sin(t * 3), -0.15, -0.35], lang: 0.68, kippt: [0.05 + 0.05 * sq, 0.02 * Math.sin(t * 2.3) + 0.05 * sq], auge: a < -0.25 ? [-0.1 + 0.3 * Math.sin(t * 5), 0.7] : a < 0.5 ? [0.1, a < 0 ? 0.9 : 0.9 * Math.cos(a * 12) * Math.exp(-a * 3) - 0.6 * (1 - Math.exp(-a * 5))] : [0.6 * Math.sin((t - kt) * 2.4), -0.45], krone: [0.0, 0.03 + y, a < 0 ? a * 4 + 0.2 : 0.2 + 0.12 * sq] });
    uhr.stelle(Z.uhr); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 3: "Die ist schief!" Kamera legt sich mit ihrem Kopf in die Schraege ----------
export function schief(R, plan, S) {
  const o = aulaort(R, { sonne: [-6, 9, 8], kraft: 2.2, hemi: 1.5, fokus: [-0.4, 0, 0] }), cam = new Kamera(54), sc = o.scene; aula(o); aulatuer(o); kulisse(o); kram(o, [['eimer', -0.78, 1.5, 0.4, 0x2f8ee0], ['schwert', -0.3, 1.75, 0.35], ['lampe', 0.12, 1.45, -0.3], ['rolle', -0.62, 1.98, 0.25, 0x9a5fd8]]); const b = new Buehne(o), k = new Koenig(o), l = figur(o, 'lehrerin', { sonne: [-0.4, 0.75, 0.6] }), m = pappmond(o), uhr = wanduhr(o); o.dazu(k.g); kostuemkiste(o); const staub = lichtstaub(70, [-2.5, 2.4, 0.4, 3.2, -2.4, 1.4], { gross: 0.013, k: 0.6 }); sc.add(staub);
  const A = plan.an('Die ist schief'), sch = plan.an('schief');
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), f = weich(A + 0.08, sch + 0.35, t); b.zeige(Z); cam.stelle([[0, [-0.4 + 0.05 * f, 1.0, 4.55 - 0.35 * weich(S.ab, S.bis, t)], [-0.4, 1.09, 0], 43]], t, { wackeln: 0.006, rollen: -KIPPWINKEL * 1.0 * f });
    setzeKoenig(k, Z, { wind: [0.28, -0.15, -0.35], lang: 0.68, kippt: [0.05, 0.02 * Math.sin(t * 2.3)], auge: [0.5 * weich(A, A + 0.5, t) + 0.2 * Math.sin(t * 6), -0.4], krone: [0, 0.03, 0.2 + 0.02 * Math.sin(t * 4)] });
    // Lehrerin: haengt noch am Rand, reisst den Kopf zur Kamera herum und legt ihn genau so schraeg wie die Buehne
    const L = LEHRBAHN(2.4, Z, l.s), H = { ...L.H }, r = weich(S.ab + 0.02, S.ab + 0.26, t), q0 = H.kq; { const s = l.s, ax = v3(-1, 0.32 * r + 0.06, 0.1), h = Z.auf(-0.12, -0.2, 0.18); const G = haltung(s, { h, ax, vorn: v3(-0.1, -1, 0.35), blick: v3(-2, 1.12, 1.35).lerp(cam.position.clone(), r), kopfvor: 0.16, kopfab: 0.09 + 0.008 * Math.sin(t * 5), kippt: -0.02 - 0.3 * f, hand: { l: Z.auf(-0.56, 0.7, 0.05), r: Z.auf(-0.2, 0.6, 0.05 + 0.2 * f + 0.02 * Math.sin(t * 7)) }, fuss: { l: Z.auf(0.48, -0.32, 0.08), r: Z.auf(0.48, -0.08, 0.07 + 0.1 * puls(t, sch, sch + 0.5)) }, zehe: { l: v3(0.5, -0.8, 0), r: v3(0.5, -0.8, 0) }, pol: { al: v3(0, 0.4, 1), ar: v3(0.6, 0.6, 0.7), bl: v3(0, -1, 0.3), br: v3(0, -1, 0.5) } }); l.zeige(G, cam, t, { sa: v3(1, Math.tan(KIPPWINKEL) * f + 0.5 * (1 - f), 0.1), finger: { l: v3(-0.6, -0.1, 0.8) }, handnormale: { l: v3(0, 1, 0) }, gesicht: t < sch ? { augen: 'offen', brauen: 'hoch', mund: 'offen', sprechen: 0.35 + 0.35 * Math.sin(t * 19), blick: [0, 0] } : t < sch + 0.4 ? { augen: 'weit', brauen: 'hoch', maul: 0.6 } : { augen: 'halb', brauen: 'skeptisch', mund: 'schief', blick: [-0.5, 0.2] } }); }
    // Pappmond rollt hinter ihr die schiefen Bretter hinunter und plumpst links hinunter
    const rr = m.userData.r, a = Math.max(0, t - S.ab + 0.35), x = 0.98 - 0.35 * a - 0.8 * a * a, z = -0.62; if (x > -1.12) { m.position.copy(Z.auf(x, z, rr)); } else { const w = (-1.12 - x), y0 = Z.auf(-1.12, z, rr).y, fall = Math.max(rr, y0 - 3.2 * w * w); m.position.set(x, fall + (fall <= rr ? 0.1 * Math.abs(Math.sin((w - 0.4) * 5)) * Math.exp(-(w - 0.4) * 2) : 0), z); } m.rotation.set(0, 0, (0.98 - x) / rr);
    uhr.stelle(Z.uhr); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 4: Buecher unter das linke hintere Bein ----------
export function buecher(R, plan, S) {
  const o = aulaort(R, { sonne: [-5, 9, -4], kraft: 1.9, hemi: 1.6, fokus: [-0.6, 0, 0.4], schatten: 7 }), cam = new Kamera(52), sc = o.scene; aula(o, { klavier: false, reihen: 8, saal: true, vorhang: false }); aulatuer(o); const b = new Buehne(o), k = new Koenig(o), l = figur(o, 'lehrerin', { sonne: [-0.5, 0.75, -0.35] }), p = figur(o, 'papa', { sonne: [-0.5, 0.75, -0.35] }), h = figur(o, 'hausmeister', { sonne: [-0.5, 0.75, -0.35] }), P = saal(o, { bis: 5, halb: 5, frei: (x, r) => r === 0 && Math.abs(x + 0.64) < 0.1 }); o.dazu(k.g); kostuemkiste(o); const wolke = staubwolke(o, 6); const staub = lichtstaub(60, [-2.6, 1.5, 0.2, 2.6, -2, 2], { gross: 0.012, k: 0.6 }); sc.add(staub);
  const T = zeiten(plan), s = l.s, zu = T.buch;
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), f = weich(zu + 0.1, S.bis - 0.35, t), ruck = stoss(t, zu, 0.5, 6); b.zeige(Z); P.zeige(Z.saal); if (t < zu) { b.buecher.visible = true; b.buecher.position.x -= 0.2 * (1 - weich(S.ab - 0.1, zu - 0.3, t)); }
    cam.stelle([[0, glatt([[S.ab, [-2.55, 1.35, -2.5]], [zu, [-2.8, 1.3, -2.2]], [S.bis - 0.2, [-3.2, 1.12, -1.2]], [S.bis, [-3.22, 1.12, -1.17]]], t), misch([-1.1, 0.72, -1.08], [-1.05, 0.8, -1.12], f), 56 + 8 * f]], t, { wackeln: 0.006, schlag: ruck * 0.5 });
    // Papa haelt vorn den Koenig fest, laesst nach dem Ruck los und strahlt
    const los = weich(zu + 0.15, zu + 0.5, t); setzeKoenig(k, Z, { kippt: [0.02 + 0.03 * ruck, -0.02 * ruck], auge: [0.3 * Math.sin(t * 2), -0.6], krone: [0, 0.01 + 0.03 * Math.abs(ruck), 0.05] });
    const pp = v3(0.24, 0, 1.32), dp = v3(-0.05, 0, -1).normalize(), kb = Z.auf(0.05, 0.12, 0.62); p.zeige(steht3(p.s, pp, dp, { lehn: 0.16 - 0.1 * los, hand: { l: kb.clone().add(v3(-0.17, 0.02 * Math.sin(t * 8), 0)).lerp(pp.clone().add(v3(-0.42, 0.62, 0.05)), los), r: kb.clone().add(v3(0.17, 0, 0)).lerp(pp.clone().add(v3(0.42, 0.62, 0.05)), los) }, blick: v3(-1.4, 1.1, -1.2) }), cam, t, { gesicht: los < 0.5 ? { augen: 'gekniffen', mund: 'zaehne' } : { augen: 'strahlend', maul: 0.5, froh: 1 }, finger: { l: v3(0, 0.7, -0.6), r: v3(0, 0.7, -0.6) }, handnormale: { l: v3(0, 0.5, 0.8), r: v3(0, 0.5, 0.8) } });
    // Lehrerin kniet, schiebt den Stapel, dreht sich dann stolz ueber die Schulter zur Kamera
    const pl = v3(-1.24, 0.07 * Math.sin(Math.PI * klemm((t - zu - 0.28) / 0.47)), -1.42), dw = misch(0.66, -0.72, weich(zu + 0.28, zu + 0.75, t)), d = v3(Math.sin(dw), 0, Math.cos(dw)), re = v3(-d.z, 0, d.x), bu = v3(BEINE.lh[0] - 0.5 * (1 - Z.buecher) - 0.1, 0.09, BEINE.lh[1] - 0.2), sch = 1 - weich(zu + 0.05, zu + 0.3, t), dr = weich(zu + 0.3, zu + 0.85, t), takt = Math.sin((t - zu) * 9) * dr;
    const G = kniet3(s, pl, d, { lehn: misch(0.12, 0.82, sch) + 0.02 * Math.sin(t * 4), hand: { l: bu.clone().add(v3(0, 0.02, 0.09)).lerp(pl.clone().add(v3(-0.05, 0.56, 0.5)), 1 - sch), r: bu.clone().add(v3(-0.02, 0.05, -0.09)).lerp(pl.clone().add(v3(0.12, 0.74, 0.5)).lerp(pl.clone().add(v3(-0.34, 0.6 + 0.05 * takt, -0.26)), weich(zu + 0.48, zu + 0.86, t)), 1 - sch) }, blick: v3(-0.95, 0.25, -0.65).lerp(cam.position.clone(), dr), kopfvor: 0.05, kippt: 0.06 * dr * Math.sin(t * 5) }); if (dr > 0) { const z = G.kopf.clone(); void z; }
    l.zeige(G, cam, t, { sa: v3(-0.1 + 0.25 * takt, 1, -0.1), finger: sch > 0.3 ? { l: v3(0.8, 0.2, 0.1) } : { l: v3(0.2, 0.8, 0.2) }, handnormale: { l: v3(-0.4, 0.6, -0.6) }, gesicht: t < zu - 0.05 ? { augen: 'offen', brauen: 'wuetend', mund: 'zaehne' } : t < zu + 0.3 ? { augen: 'gekniffen', brauen: 'hoch', mund: 'zaehne' } : { augen: t > zu + 0.95 ? 'strahlend' : 'offen', brauen: 'hoch', maul: 0.5, froh: 1 }, kopfopt: { wind: 0.12 * ruck } });
    // ganz hinten: der Hausmeister schaut unter einen Stuhl
    const hp = v3(-0.75, 0, 2.3), hd = v3(0.12, 0, 1).normalize(), bu2 = weich(S.ab + 0.2, S.ab + 0.9, t); h.zeige(kniet3(h.s, hp, hd, { lehn: 0.5 + 0.5 * bu2, hand: { l: hp.clone().add(v3(0.22, 0.42, 0.42)), r: hp.clone().add(v3(-0.25, 0.05, 0.45)) }, blick: hp.clone().add(v3(-0.05 + 0.3 * Math.sin(t * 2.6), 0.1, 1.1)) }), cam, t, { gesicht: 'neutral' });
    wolke(v3(-0.95, 0.05, -0.65), (t - zu) / 0.8, 0.45); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}
const an = (w, n) => (plan) => plan.an(w, n) - 0.06;
export const TEIL1 = [
  { id: 'n01', ab: () => 0, bau: kante, ueber: (c, t) => frageschild(c, t, undefined, { y: 150 }) },
  { id: 'n02', ab: (plan) => plan.an('Neunzehn Minuten'), bau: haufen },
  { id: 'n03', ab: an('Die ist schief'), bau: schief },
  { id: 'n04', ab: an('Also Bücher'), bau: buecher },
];
