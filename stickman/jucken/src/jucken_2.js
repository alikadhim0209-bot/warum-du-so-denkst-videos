// Folge "jucken", Nr. 5 bis 9: Ehepaar, Fahrer an der roten Ampel, "Der hat Floehe!", alle nach hinten, neuer Fahrgast.
import * as THREE from 'three';
import { canvasTex } from './engine.js';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKSJ, steht3, sitzt3, kratze, mische3, v3, UP, TAU, busort, Fahrgaeste, Haengelupe, KRATZPLAN, REIHEN, STRASSE, lenkpunkt, zustand, zeiten } from './jucken_hilfe.js';
import { welt, anteil, flug, sw, puls, mitgehen, benstange } from './jucken_1.js';

// ---------- Nr. 5: Ruecken an Ruecken-Kratzen, genau im Gegentakt ----------
export function ehepaar(R, plan, S) {
  const o = busort(R, { fokus: [-0.4, 0.4, -1.5], sonne: [-6, 9, -3] }), cam = new Kamera(52), w = welt(o, plan, { schild: false, heck: false, reihen: REIHEN.slice(0, 3) }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben); o.scene.add(ben.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t); flug(cam, [[-0.55, 1.5, -4.45], [-0.88, 1.0, -2.2], 57], [[-0.76, 1.46, -4.45], [-0.85, 1.0, -2.2], 58], f, t);
    const E = mitgehen(Z, ['schueler', 'frau', 'mann'], 1.3), a = sw(t, 2.2), an = weich(S.ab + 0.75, S.ab + 1.05, t);
    Object.assign(E.frau, { dx: 0.12, quer: 0.12 + 0.06 * a, kippt: 0.1 + 0.08 * a, blick: v3(0.35 - 0.1 * an, 1.32 + 0.05 * a, -3.6), gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.6 } });
    Object.assign(E.mann, { dx: 0.02, quer: -0.05 + 0.06 * a, kippt: -0.1 + 0.08 * a, blick: v3(-2.05 + 0.1 * an, 1.32 - 0.05 * a, -3.6), hand: { l: v3(-1.05, 0.68, -1.95), r: v3(-1.2, 0.68, -1.95) }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.6 } });
    // der Vordermann dreht sich um, staunt, kratzt weiter
    Object.assign(E.schueler, { blick: v3(-0.9, 1.15, 0).lerp(v3(-0.7, 1.3, -2.6), weich(S.ab + 0.5, S.ab + 0.85, t)), gesicht: t > S.ab + 0.7 ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : {} });
    G.zeige(Z, cam, E); ben.zeige(benstange(ben, Z), cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 6: der Fahrer kratzt an der roten Ampel mit beiden Haenden, bei Gruen hupt es ----------
export const LENKW = 1.15; // Griff am Lenkrad links und rechts (rad)
export function fahrer(f, t, { kr = 1, dreh = 0, schreck = 0, ruck = 0 } = {}) {
  const s = f.s, p = v3(0.92, 0, 3.62), a = sw(t, 3.4), hl = lenkpunkt(LENKW + dreh), hr = lenkpunkt(-LENKW + dreh), H0 = sitzt3(s, p, v3(0, 0, 1), { hoch: 0.52, lehn: -0.05 * kr + 0.06 * schreck + 0.12 * ruck, quer: 0.03 * a * kr, kippt: 0.1 * a * kr, blick: v3(0.75 - 0.3 * kr, 1.35 + 0.35 * kr - 0.1 * schreck, 7), hand: { l: hl, r: hr }, pol: { al: v3(0.8, -0.8, -0.3), ar: v3(-0.8, -0.8, -0.3) } }), lenk = { ...H0, griff: { l: v3(-0.4, 0.8, -0.5), r: v3(0.4, 0.8, -0.5) }, stange: 0.022 };
  if (kr <= 0.02) return lenk;
  let H = kratze(f, H0, { hand: 'l', ort: { teil: 'kopf', dir: [0.86, 0.5, -0.12] }, art: 'schrubbt', takt: 3.4, weite: 0.075, f: [-0.5, 1, 0], pol: [1, 0.25, 0.3] }, t); H = kratze(f, H, { hand: 'r', ort: { teil: 'kopf', dir: [-0.86, 0.5, -0.12] }, art: 'schrubbt', takt: 3.4, phase: 0.5, weite: 0.075, f: [0.5, 1, 0], pol: [-1, 0.25, 0.3] }, t);
  if (kr >= 0.98) return H; const m = mische3(lenk, H, kr); for (const k of ['l', 'r']) m.hand[k].z += 0.16 * Math.sin(kr * Math.PI); return { ...m, griff: undefined, kralle: undefined };
}
// Ampel spiegelt sich in der Frontscheibe
const ampelbild = () => { const L = {}; for (const n of ['rot', 'gelb', 'gruen']) L[n] = canvasTex(128, 320, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(24,28,44,.92)'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 36); c.fill(); ['rot', 'gelb', 'gruen'].forEach((q, i) => { c.beginPath(); c.arc(w / 2, 62 + i * 98, 38, 0, 7); c.fillStyle = q === n ? ['#ff3a2a', '#ffd23a', '#38ff7a'][i] : ['#5a2626', '#5a4a22', '#1f4a30'][i]; c.fill(); if (q === n) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(w / 2 - 12, 48 + i * 98, 13, 8, -0.5, 0, 7); c.fill(); } }); }); return L; };
export function roteampel(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { sonne: [-3, 9, 8], fokus: [0.3, 0.5, 3], schatten: 7 }), cam = new Kamera(50), w = welt(o, plan, { schild: false }), G = new Fahrgaeste(o), fa = new Koerper(LOOKSJ.fahrer), ben = new Koerper(LOOKSJ.ben), bild = ampelbild(), sp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.75), new THREE.MeshBasicMaterial({ map: bild.rot, transparent: true, opacity: 0.85, depthWrite: false })), hof = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, map: canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }) }));
  sp.position.set(0.3, 1.66, 5.12); hof.position.set(0.24, 1.66, 5.1); for (const m of [hof, sp]) { m.userData.kind = 'noink'; m.renderOrder = 7 + (m === sp); o.dazu(m); } o.scene.add(fa.g, ben.g);
  const gr = T.rot[1] - 0.1, hu = gr + 0.32; // Gruen, dann die Hupe von hinten
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t); flug(cam, [[-0.1, 1.75, 9.3], [0.38, 1.2, 3.9], 47], [[0.5, 1.72, 8.0], [0.68, 1.36, 3.9], 38], f, t, { schlag: undefined });
    sp.material.map = bild[Z.ampel]; hof.material.color.set({ rot: 0xff4030, gelb: 0xffc840, gruen: 0x40ff80 }[Z.ampel]); const pl = puls(t, gr, gr + 0.5, 0.1), sk = 1 + 0.35 * pl; sp.scale.setScalar(sk); hof.scale.setScalar(sk * (1 + 0.04 * sw(t, 1.5)));
    const kr = 1 - weich(hu + 0.08, hu + 0.24, t), sch = weich(hu, hu + 0.1, t), ruck = stoss(t, hu + 0.24, 0.7, 3), dreh = 0.05 * sw(t, 1.1) * (1 - kr) + 0.12 * ruck; if (w.b.teil.lenkrad) w.b.teil.lenkrad.rotation.z = -dreh;
    const gem = weich(hu + 0.75, hu + 0.95, t); fa.zeige({ ...fahrer(fa, t, { kr, dreh, schreck: sch, ruck }), gesicht: t < hu ? { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.6 } : gem < 0.5 ? { augen: 'weit', brauen: 'hoch', maul: 0.5 } : { augen: 'offen', brauen: 'traurig', mund: 'zaehne', blick: [0.6 * sw(t, 1.2), 0], roetung: 0.5 } }, cam, t);
    G.zeige(Z, cam, mitgehen(Z, Object.keys(Z.kratzt).filter((n) => KRATZPLAN[n] && n !== 'fahrer'), 1.2)); ben.zeige(benstange(ben, Z), cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 7: "Der hat Floehe!" ----------
export function floehe(R, plan, S) {
  const T = zeiten(plan), ruf = S.ab, o = busort(R, { fokus: [0, 0.6, 0.8], schatten: 6 }), cam = new Kamera(46), w = welt(o, plan, { schild: false, front: false, kabine: false }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), L = new Haengelupe(o); o.scene.add(ben.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t), sw7 = weich(ruf + 0.8, ruf + 1.45, t), nah = 0.12 * f;
    cam.stelle([[0, misch([0.72, 0.78, 3.05], [-0.02, 0.82, 3.45 - nah], sw7), misch([0.66, 1.1, 0.7], [-0.2 - 0.14 * (1 - weich(ruf + 1.35, ruf + 1.8, t)), 1.09, 1.15], sw7), misch(50 - 2 * f, 48 - 2 * f, sw7)]], t, { wackeln: 0.004, schlag: undefined });
    const d = G.f.dame, s = d.s, auf = weich(ruf - 0.12, ruf + 0.2, t), nach = stoss(t, ruf + 0.2, 0.6, 3), pf = v3(0.66, 0, 0.72), dd = v3(-0.62, 0, 0.75).normalize(), schulter = v3(0.52, 0.98 * s, 0.84), zu = v3(-0.12, 1.16, 1.3).sub(schulter).normalize(), stich = 0.42 + 0.05 * nach + 0.012 * sw(t, 6) * (1 - sw7);
    const steh = steht3(s, pf, dd, { ab: 0.02 - 0.03 * nach, lehn: 0.12 + 0.03 * nach, blick: v3(-0.2, 1.2, 1.9), kippt: 0.06 * sw(t, 2) * (1 - sw7), hand: { r: schulter.clone().addScaledVector(zu, stich), l: v3(0.78, 0.86, 1.0) }, pol: { al: v3(1, -0.2, -0.4), ar: v3(-0.2, -1, 0) } }), sitz = G.sitz('dame', Z, {}), D = mische3(sitz, { ...steh, h: steh.h.clone() }, auf);
    const redet = t < T.floehe + 0.93, m = Math.abs(sw(t, 3.4)); const E = {}; for (const [n, b] of [['gast1', [0.4, 1.2, 1.6]], ['schueler', [0.2, 1.2, 1.4]], ['gast2', [-0.2, 1.2, 1.4]], ['gast3', [0, 1.2, 1.5]], ['frau', [0, 1.2, 1.5]], ['mann', [0, 1.2, 1.5]]]) E[n] = { blick: v3(...b), gesicht: { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, lehn: -0.05 - 0.04 * stoss(t, ruf + 0.1, 0.6, 3) };
    E.dame = { haltung: { ...D, zeig: { r: zu } }, kratzt: false, gesicht: redet ? { augen: 'wuetend', brauen: 'wuetend', maul: 0.35 + 0.6 * m, roetung: 0.5 } : { augen: 'halb', brauen: 'wuetend', mund: 'klein' } };
    const H = G.zeige(Z, cam, E); L.zeige(d, H.dame, 0.25 * stoss(t, ruf + 0.15, 1.6, 1.4));
    // Ben: reibt noch, erstarrt mitten im Zug, dreht sich um und zeigt verdutzt auf sich
    const starr = ruf + 0.45, um = weich(ruf + 1.35, ruf + 1.75, t), zw = weich(ruf + 1.65, ruf + 1.95, t), Zs = t > starr ? { ...zustand(starr, plan), schwank: Z.schwank } : Z, A = benstange(ben, Zs, { greif: 1, nah: 1 - sw7 }), q = ben.s, bp = v3(-0.3, 0, 1.14), bd = v3(-0.1, 0, 1).normalize(), tip = 0.035 * Math.max(0, sw(t, 2.6)) * zw, zwi = t > ruf + 2.08 && t < ruf + 2.17;
    const B = steht3(q, bp, bd, { ab: 0.03, lehn: -0.03, blick: v3(0.25, 1.15, 3.2), kippt: -0.12 * zw + 0.05 * sw(t, 1.3) * zw + 0.22 * weich(ruf + 2.1, ruf + 2.4, t), hand: { r: v3(-0.41, 0.83 * q, 1.41 + tip), l: v3(0.02, 0.62 * q, 1.32) }, pol: { ar: v3(-1, -0.35, 0.1), al: v3(1, -0.5, 0) } }), M = mische3(A, B, um);
    ben.zeige({ ...M, pulli: A.pulli * (1 - um), pullizug: 0, finger: um > 0.5 ? {} : A.finger, handnormale: um > 0.5 ? {} : A.handnormale, zeig: um > 0.5 ? { r: v3(0.42, 0.12, -0.9).normalize() } : undefined, gesicht: t < starr ? A.gesicht : um < 0.4 ? { augen: 'weit', brauen: 'hoch', mund: 'klein', blick: [0.7 * weich(starr, starr + 0.3, t), 0] } : zwi ? { augen: 'zu', brauen: 'hoch', mund: 'klein' } : { augen: 'gross', brauen: 'hoch', mund: zw > 0.6 && t < ruf + 2.3 ? 'o' : 'klein', blick: [0.5 * (1 - weich(ruf + 2.1, ruf + 2.3, t)), 0] } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 8: alles draengt nach hinten ----------
// Reihenfolge im Knaeuel von vorn nach hinten, nur im Gang: x, z
export const KNAEUEL = { dame: [-0.2, -1.05], frau: [0.2, -1.34], schueler: [-0.2, -1.7], mann: [0.2, -2.02], gast2: [-0.2, -2.38], gast1: [0.2, -2.7], gast3: [-0.18, -3.08] };
const ANGST = { dame: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, gast1: { augen: 'gross', brauen: 'hoch', mund: 'staunen' }, schueler: { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, gast2: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, mann: { augen: 'gross', brauen: 'hoch', mund: 'o' }, frau: { augen: 'weit', brauen: 'traurig', mund: 'offen' }, gast3: { augen: 'weit', brauen: 'hoch', mund: 'wellig' } };
// vor = wie weit vorn sie noch stehen (m), lauf = Schrittphase oder undefined, druck = Zusammendruecken nach hinten
export function knaeuel(G, Z, { vor = 0, lauf, druck = 0, blick = v3(0.1, 1.25, 1.2), hoch = 1 } = {}) {
  const E = {}, t = Z.t; let i = 0; for (const n in KNAEUEL) { const [x, z] = KNAEUEL[n], f = G.f[n], s = f.s, k = i++, zz = z + vor - druck * (0.2 - 0.02 * k), y = 0.012 * sw(t, 2.3 + 0.2 * k, k), hh = (0.78 + 0.05 * (k % 3)) * s;
    const H = steht3(s, v3(x, 0, zz), v3(0, 0, 1), { gang: lauf === undefined ? undefined : lauf + k * 0.37, schritt: -0.34, breit: 0.1, ab: 0.05 + y, lehn: lauf === undefined ? -0.06 + Z.schwank.laengs - 0.1 * druck : 0.1, quer: 0, blick, kippt: 0.05 * sw(t, 1.7, k * 1.3), hand: { l: v3(x + 0.15 * s, hh * hoch, zz + 0.33 * s), r: v3(x - 0.15 * s, (hh + 0.06) * hoch, zz + 0.33 * s) }, pol: { al: v3(0.35, -1, 0), ar: v3(-0.35, -1, 0) } });
    E[n] = { haltung: { ...H, finger: { l: UP, r: UP }, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) } }, kratzt: false, gesicht: ANGST[n] }; } return E;
}
export function nachhinten(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { fokus: [0, 0.4, -0.8], schatten: 8 }), cam = new Kamera(54), w = welt(o, plan, { schild: false, front: false, kabine: false }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), L = new Haengelupe(o); o.scene.add(ben.g); const schritt = S.ab + 0.72, da = S.ab + 0.62;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t); flug(cam, [[-0.3, 1.85, 3.5], [0.16, 0.95, 0.2], 60], [[-0.36, 2.2, 4.1], [0.08, 0.84, 0.0], 53], f, t);
    const u = klemm((t - S.ab + 0.15) / (da - S.ab + 0.15)), e = 1 - (1 - u) ** 1.7, vor = 1.45 * (1 - e), dr = weich(schritt + 0.12, schritt + 0.32, t) + 0.25 * stoss(t, da, 0.5, 3), hops = Math.sin(klemm((t - schritt - 0.1) / 0.25) * Math.PI);
    const E = knaeuel(G, Z, { vor, lauf: u < 1 ? -vor * 2.3 : undefined, druck: dr, blick: v3(0.25, 1.2, 1.2) }); for (const n in KNAEUEL) { const H = E[n].haltung; if (hops > 0.01) for (const q of [H.h, H.kopf, H.hand.l, H.hand.r, H.fuss.l, H.fuss.r]) q.y += 0.07 * hops; }
    const HH = G.zeige(Z, cam, E); L.zeige(G.f.dame, HH.dame, 0.3 * stoss(t, da, 1, 1.6));
    // Ben allein: schaut ihnen nach, macht einen Schritt, dreht das Gesicht zur Kamera
    const s = ben.s, v = weich(schritt, schritt + 0.3, t), um = weich(S.ab + 0.1, S.ab + 0.5, t), zk = weich(schritt + 0.4, schritt + 0.62, t), wk = misch(0.3, 2.2, um) - 0.5 * zk, bd = v3(-Math.sin(wk), 0, Math.cos(wk)), p = v3(0.48, 0, 1.2 - 0.28 * v), a = Z.schwank.laengs, ach = weich(schritt + 0.45, schritt + 0.65, t);
    const l = v3(bd.z, 0, -bd.x), B = steht3(s, p, bd, { ab: 0.02 + 0.05 * Math.sin(v * Math.PI), gang: v > 0 && v < 1 ? 0.15 + 0.5 * v : undefined, schritt: 0.3, lehn: 0.05 * Math.sin(v * Math.PI) + a, kippt: 0.12 * zk, blick: v3(0, 1.2, -1.5).lerp(v3(-1.5, 1.2, 1.6), klemm(um < 1 ? 1 - um : 0)).lerp(v3(-0.9, 1.3, 3.4), zk), hand: { l: p.clone().addScaledVector(l, 0.36).addScaledVector(bd, 0.2).setY((0.93 + 0.05 * ach) * s), r: p.clone().addScaledVector(l, -0.36).addScaledVector(bd, 0.2).setY((0.93 + 0.05 * ach) * s) } });
    ben.zeige({ ...B, finger: ach > 0.3 ? { l: l.clone().add(v3(0, 0.5, 0)), r: l.clone().negate().add(v3(0, 0.5, 0)) } : {}, handnormale: ach > 0.3 ? { l: UP, r: UP } : {}, gesicht: zk > 0.4 ? { augen: 'offen', brauen: 'traurig', mund: 'schief' } : { augen: 'gross', brauen: 'hoch', mund: 'o' } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 9: der neue Fahrgast steigt ein und im selben Tempo rueckwaerts wieder aus ----------
export function neuerfahrgast(R, plan, S) {
  const o = busort(R, { sonne: [-7, 9, 6], fokus: [-2, 0, 2], schatten: 8 }), cam = new Kamera(50), w = welt(o, plan, { schild: false, kabine: false }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), neu = new Koerper(LOOKSJ.neu, { sonne: [-0.7, 0.6, 0.4] }); o.scene.add(ben.g, neu.g);
  const ein = S.ab - 0.1, dauer = 1.15, da = ein + dauer, zur = S.ab + 2.15, WEG = [[-2.88, 2.32], [-2.55, 2.24], [-2.02, 2.12]], KU = new THREE.CatmullRomCurve3(WEG.map(([x, z]) => v3(x, 0, z)));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); Z.tuer = weich(S.ab + 0.05, S.ab + 0.55, t) * (1 - weich(zur + 0.65, zur + 1.1, t)); w.zeige(Z); const fk = weich(ein - 0.5, da + 0.1, t), nk = weich(zur + 0.05, zur + 1.3, t); cam.stelle([[0, misch(misch([-3.0, 1.0, 6.1], [-2.75, 1.05, 4.95 - 0.3 * weich(da - 0.1, zur + 0.1, t)], fk), [-2.75, 1.05, 5.5], nk), misch(misch([-2.72, 0.62, 2.2], [-1.98, 0.66, 2.1], fk), [-2.62, 0.62, 2.1], nk), misch(50, 47, fk)]], t, { wackeln: 0.004 });
    const hin = klemm((t - ein) / dauer), her = klemm((t - zur) / dauer), e = (x) => { const a = 0.86; return x < a ? x / (a + (1 - a) / 2) : (a + (x - a) - (x - a) ** 2 / (2 * (1 - a))) / (a + (1 - a) / 2); }, u = t < zur ? e(hin) : e(1 - her), p = KU.getPointAt(u), ta = KU.getTangentAt(Math.min(0.999, u)).setY(0).normalize(), lang = KU.getLength();
    const stufe = weich(-2.45, -2.02, p.x), y = misch(STRASSE + 0.12, -0.17, stufe), geht = (t < da - 0.02 && t >= ein) || (t > zur + 0.02 && her < 1), frost = weich(da - 0.08, da + 0.06, t), s = neu.s, g = (u * lang) / 0.62, fr = t < zur ? frost : 1, zi = 0.012 * sw(t, 7.5) * (frost && t < zur ? 1 : 0), schau = weich(zur + dauer - 0.1, zur + dauer + 0.15, t), schw = sw(g, 1);
    const l = v3(ta.z, 0, -ta.x), H = steht3(s, p.clone().add(v3(zi, 0, 0)), ta, { y, gang: geht ? g : g, schritt: 0.42, ab: 0.02 + 0.02 * frost * stoss(t, da, 0.5, 3), lehn: fr ? -0.05 - 0.05 * stoss(t, da, 0.6, 2.4) : 0.05, kippt: fr ? 0.06 * sw(t, 0.8) + 0.12 * schau : 0.06 * sw(g, 1), blick: fr ? v3(-1.2, 1.15, 3.6).lerp(v3(-2.7, 1.1, 5.5), schau) : p.clone().addScaledVector(ta, 1.0).add(v3(0, y + 1.5, 1.0)), hand: { l: p.clone().addScaledVector(l, 0.3 * s).addScaledVector(ta, (fr ? 0.12 : 0.2 * schw) * s).setY(y + (fr ? 0.72 : 0.72 + 0.06 * Math.abs(schw)) * s), r: p.clone().addScaledVector(l, -0.3 * s).addScaledVector(ta, (fr ? 0.12 : -0.2 * schw) * s).setY(y + (fr ? 0.72 : 0.72 + 0.06 * Math.abs(schw)) * s) } });
    // letzter Schritt: ein Fuss steht schon im Bus, der andere noch auf dem Bordstein
    const FL = v3(-1.52, 0.06 * s, 2.16), FR = v3(-2.42, STRASSE + 0.12 + 0.06 * s, 2.06), heb = 0.12 * Math.sin(stufe * Math.PI); H.fuss = { l: H.fuss.l.clone().lerp(FL, stufe).add(v3(0, heb, 0)), r: H.fuss.r.clone().lerp(FR, stufe) };
    neu.zeige({ ...H, gesicht: !fr ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen', froh: 0.6 } : t < zur ? { augen: t > da + 0.32 && t < da + 0.42 ? 'zu' : 'weit', brauen: 'hoch', mund: 'grinsen' } : { augen: t > zur + dauer + 0.24 && t < zur + dauer + 0.34 ? 'zu' : schau > 0.5 ? 'offen' : 'weit', brauen: 'traurig', mund: schau > 0.5 ? 'wellig' : 'zaehne' } }, cam, t);
    for (const n in KNAEUEL) Z.kratzt[n] = { seit: 1, kraft: 1 }; const E = knaeuel(G, Z, { vor: 1.0, blick: v3(-1.1, 1.3, 2.1) }); for (const n in E) { E[n].kratzt = n === 'frau' || n === 'mann' ? false : undefined; E[n].haltung.finger = {}; E[n].haltung.handnormale = {}; if (t > da - 0.1) E[n].gesicht = { augen: 'gross', brauen: 'hoch', mund: 'zaehne' }; } for (const n in E) if (E[n].kratzt === undefined) { E[n].haltung = kratze(G.f[n], E[n].haltung, { ...KRATZPLAN[n] }, t); }
    G.zeige(Z, cam, E); ben.zeige(benstange(ben, Z), cam, t); o.zeige(t, cam);
  } };
}
export const TEIL2 = [
  { id: '05_ehepaar', ab: (plan) => plan.ende('Das Ehepaar'), bau: ehepaar },
  { id: '06_fahrer_rote_ampel', ab: (plan) => zeiten(plan).fahrer, bau: roteampel },
  { id: '07_der_hat_floehe', ab: (plan) => zeiten(plan).floehe, bau: floehe },
  { id: '08_alle_nach_hinten', ab: (plan) => zeiten(plan).draengt, bau: nachhinten },
  { id: '09_neuer_fahrgast', ab: (plan) => zeiten(plan).hinten + 0.15, bau: neuerfahrgast },
];
