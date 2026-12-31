// Folge "jucken", Nr. 1 bis 4: Baer an der Stange, seliger Seufzer, Dame kaempft, Fahrt an den Fenstern entlang.
// Nr. 26 laeuft auf Nr. 1 zurueck: stange(R, plan, S, optionen), STANGENFAHRT(f), benstange(f, Z, optionen) sind dafuer ausgelagert.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { canvasTex } from './engine.js';
import { Koerper, LOOKSJ, steht3, sitzt3, kratze, mische3, v3, UP, TAU, busort, bus, stadt, Fahrgaeste, Haengelupe, rucksack, pulloverschild, Bau, KRATZPLAN, PLAETZE, STANGE, BUS, zustand, zeiten, frageschild } from './jucken_hilfe.js';
const V = THREE.Vector3;

// ---------- gemeinsame Werkzeuge der Teile 1 bis 3 ----------
export const welt = (o, plan, x = {}, st = {}) => {
  const T = zeiten(plan), b = bus(o, x), s = stadt(o, { orte: { halt: T.haltAb % 64, rot: T.rotAb % 64, haltAb: T.haltAb, rotAb: T.rotAb }, ...st });
  return { b, s, zeige(Z) { b.userData.zeige(Z); s.userData.zeige(Z); } };
};
// 0..1 ueber die Einstellung: weich an und aus, aber nie ganz stehend
export const anteil = (S, t) => { const f = klemm((t - S.ab) / (S.bis - S.ab)); return 0.3 * f + 0.7 * f * f * (3 - 2 * f); };
export const flug = (cam, A, B, f, t, o = {}) => cam.stelle([[0, misch(A[0], B[0], f), misch(A[1], B[1], f), misch(A[2], B[2], f)]], t, { wackeln: 0.004, ...o });
export const sw = (t, hz, p = 0) => Math.sin(t * hz * TAU + p);
export const puls = (t, a, b, r = 0.12) => weich(a, a + r, t) * (1 - weich(b - r, b, t));
// Kopf und Oberkoerper gehen beim Kratzen mit: E[name] = { quer, kippt } je im eigenen Takt
export const mitgehen = (Z, namen, k = 1) => { const E = {}; for (const n of namen) { const P = KRATZPLAN[n], K = Z.kratzt[n]; if (!K) { E[n] = {}; continue; } const a = sw(Z.t, P.takt, (P.phase || 0) * TAU) * K.kraft * k, v = P.hand === 'l' ? -1 : 1; E[n] = { quer: 0.05 * a * v, kippt: v * (0.12 * K.kraft + 0.08 * a) }; } return E; };

// ---------- Ben an der Stange ----------
export const REIB = 101; // ganze Zuege im Film: letztes Bild = erstes Bild
const DB = v3(-0.93, 0, 0.36).normalize(), DL = v3(DB.z, 0, -DB.x); // Bauch zeigt zum Fahrgast hinter dem Plakat, linke Seite zur Kamera
export const reibzug = (Z) => Math.sin((Z.t / Z.T.ende) * TAU * REIB + 0.4);
// reib 0..1 Staerke, tief = tiefer in den Knien (m), greif 0..1 linke Hand sucht am Kragen, bein 0..1 rechtes Bein zittert, blick = Weltpunkt
export function benstange(f, Z, { reib = 1, tief = 0, greif = 1, bein = 0, blick, gesicht, kippt = 0, pull = 1 } = {}) {
  const s = f.s, t = Z.t, u = reibzug(Z) * reib, u2 = Math.sin((t / Z.T.ende) * TAU * REIB - 0.5) * reib, ab = 0.15 + 0.085 * u + tief, lehn = -0.13;
  const p = v3(STANGE[0], 0, STANGE[1]).addScaledVector(DB, 0.285 * s), hy = (0.7 - ab) * s, hp = p.clone().addScaledVector(DB, 0.021 * s).setY(hy), ax = UP.clone().multiplyScalar(Math.cos(lehn)).addScaledVector(DB, Math.sin(lehn)), vo = DB.clone().addScaledVector(ax, -DB.dot(ax)).normalize();
  const loc = (l, h, v) => hp.clone().addScaledVector(DL, l * s).addScaledVector(ax, h * s).addScaledVector(vo, v * s), pulli = (0.055 * u2 + 0.02) * reib * pull * s, such = 0.5 + 0.5 * Math.sin((t / Z.T.ende) * TAU * 142), kopf = loc(0, 0.81, 0.13);
  const H = steht3(s, p, DB, { ab, lehn, breit: 0.17, kopfvor: 0.13, kippt: 0.1 * u + 0.08 + kippt, blick: blick || kopf.clone().addScaledVector(DB, 1).add(v3(0.35, 0.3 + 0.12 * u, 1.5)),
    hand: { l: loc(0.3, 0.5 - 0.05 * such, -0.3 - 0.015 * such).lerp(loc(0.42, 0.14, 0.1), 1 - greif), r: loc(-0.13, -0.1, 0.3) }, pol: { al: DL.clone().multiplyScalar(0.5 * greif + 0.45 * (1 - greif)).add(v3(0, 1, 0)).addScaledVector(DB, 0.75 - 0.95 * greif), ar: DL.clone().negate().add(v3(0, -0.4, 0)), bl: DB.clone().addScaledVector(DL, 0.35), br: DB.clone().addScaledVector(DL, -0.35) } });
  if (bein) { const z = 0.035 * sw(t, 8.5); H.fuss.l = H.fuss.l.clone().addScaledVector(DB, 0.36 * bein * s).add(v3(0, bein * (0.26 + z) * s, 0)); H.zehe.l = DB.clone().add(v3(0, bein * (0.5 + 5 * z), 0)); }
  return { ...H, armlang: { l: 1 + 0.12 * greif }, aermel: { l: 0.86 - 0.12 * greif }, pulli, pullizug: 0.04 * u2 * pull, loc, u, gesicht: gesicht || { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne', roetung: 0.5 }, finger: { l: ax.clone().multiplyScalar(-1).addScaledVector(DL, -0.1).addScaledVector(DB, 0.35 - 0.3 * such), r: DB.clone().add(v3(0, -0.6, 0)) }, handnormale: { l: DB.clone().multiplyScalar(-0.5).addScaledVector(DL, 1), r: v3(0, 1, 0).addScaledVector(DB, 0.5) } };
}
// Reibestriche rechts und links der Stange, wandern mit dem Zug
export function reibstriche(o) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x1c1226 }), L = [0, 1, 2].map((i) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.11 - 0.025 * i, 3, 6), m); a.userData.kind = 'noink'; g.add(a); return a; }); o.scene.add(g);
  g.userData.zeige = (H, Z, k = 1) => { const v = Math.cos((Z.t / Z.T.ende) * TAU * REIB + 0.4); g.visible = k > 0.1; L.forEach((a, i) => { a.position.copy(v3(STANGE[0] + 0.1 + 0.055 * i, H.h.y + (0.5 - 0.05 * i) - 0.05 * v, STANGE[1] + 0.03)); a.rotation.z = -0.12 - 0.1 * i; a.scale.setScalar(k); a.visible = Math.abs(v) > 0.2 * i; }); }; return g;
}
// Apfel rollt mit dem Schwanken ueber den Boden (Ort haengt nur an ganzen Wellen: Ende = Anfang)
export function apfel(o, p = [0.26, 2.2]) { const g = new THREE.Group(), B = new Bau(o.W); B.geo('glanz', new THREE.SphereGeometry(0.062, 20, 14), { c: 0xe0302a, s: [1, 0.92, 1] }); B.stange('farbe', 0.007, [0, 0.05, 0], [0.012, 0.09, 0], { c: 0x6a4020 }); B.geo('farbe', new THREE.SphereGeometry(0.03, 10, 8), { p: [0.035, 0.08, 0], s: [1, 0.25, 0.5], r: [0, 0, 0.4], c: 0x5cae40 }); const m = B.fertig(); g.add(m); o.dazu(g); g.userData.zeige = (Z) => { const x = 0.17 * Math.sin((Z.t / Z.T.ende) * TAU * 33 + 2.6), z = 0.12 * Math.sin((Z.t / Z.T.ende) * TAU * 21 + 1); g.position.set(p[0] + x * (Z.v > 0.02 ? 1 : 1), 0.06, p[1] + z); m.rotation.set(z / 0.062, 0, -x / 0.062); }; return g; }
// Schild im Kragen: lugt nur kurz heraus. auf 0..1
export function kragenschild(o) { const g = pulloverschild(o); o.dazu(g); g.userData.zeige = (H, s, auf, t) => { g.visible = auf > 0.02; if (!g.visible) return; g.position.copy(H.loc(0.24, 0.52 + 0.12 * auf + H.pulli / s, -0.29)); g.rotation.set(-0.15, 0.1, -0.45 + 0.14 * sw(t, 5)); g.scale.setScalar(0.88); }; return g; }
// kleiner Lichtblitz (vier Zacken), immer zur Kamera
export function funkeln(o, r = 0.12, farbe = 0xffffff) { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.16 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(1.7), depthWrite: false, transparent: true, side: THREE.DoubleSide })); m.userData.kind = 'noink'; m.renderOrder = 9; o.scene.add(m); m.userData.zeige = (p, k, cam, dreh = 0) => { m.visible = k > 0.02; if (!m.visible) return; m.position.copy(p); m.quaternion.copy(cam.quaternion); m.rotateZ(dreh); m.scale.setScalar(k); }; return m; }

// ---------- Nr. 1 (und Schluss von Nr. 26) ----------
export const STANGENFAHRT = (f) => [[-0.2, 1.0, 4.66 - 0.24 * f], [-0.18, 1.03, 0.9], 60]; // f = 0: Bild 0
export const DAME1 = { gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'wellig', blick: [-0.85, -0.05] }, blick: v3(-0.1, 1.15, 1.7), kippt: 0.1, quer: 0.02, hand: { l: v3(0.99, 0.66, 0.56), r: v3(0.6, 0.66, 0.56) } };
// optionen: fahrt(t) -> f der Kamerafahrt, ben(t, Z) -> Optionen fuer benstange oder { haltung }, gaeste(t, Z, cam) -> E fuer Fahrgaeste, schild(t) 0..1, lupe(t, Z, G, L, cam) uebernimmt die Lupe, kamera(cam, t) ersetzt die Fahrt
export function stange(R, plan, S, { fahrt, kamera, ben: spiel, gaeste, schild, lupe, danach, busopt = {}, look, boden = true } = {}) {
  const o = busort(R, { fokus: [0, 0.4, 0.3], schatten: 7 }), cam = new Kamera(58), w = welt(o, plan, { front: false, kabine: false, ...busopt }), ap = apfel(o), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), L = new Haengelupe(o), ru = rucksack(o), st = reibstriche(o), ks = kragenschild(o), fu = funkeln(o); o.scene.add(ben.g); o.dazu(ru); ru.position.set(-0.72, 0, 2.2); ru.rotation.y = 0.45; ru.visible = ap.visible = boden;
  return { scene: o.scene, look: { ...o.look, ...look }, cam, G, ben, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); ap.userData.zeige(Z); const f = fahrt ? fahrt(t) : weich(S.ab - 0.4, S.bis + 0.3, t), K = STANGENFAHRT(f); if (kamera) kamera(cam, t, f); else cam.stelle([[0, ...K]], t, { wackeln: 0.004 });
    const E = gaeste ? gaeste(t, Z, cam, G) : { dame: { ...DAME1, kippt: 0.06 + 0.05 * weich(0.2, 0.7, t) }, gast1: { gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o', blick: [0.8, 0] }, blick: v3(0.2, 1.2, 1.9), kippt: -0.06 }, gast2: { blick: v3(-0.3, 1.2, 1.6) } }, H = G.zeige(Z, cam, E);
    if (lupe) lupe(t, Z, G, L, cam); else L.zeige(G.f.dame, H.dame, Z.schwank.quer);
    const q = spiel ? spiel(t, Z) : {}, B = q.haltung || benstange(ben, Z, q); ben.zeige(B, cam, t); st.userData.zeige(B, Z, q.haltung || !boden ? 0 : q.reib ?? 1);
    const zeit = S.ab + 1.35, auf = schild ? schild(t) : puls(t, zeit, zeit + 0.75, 0.16); if (B.loc) { ks.userData.zeige(B, ben.s, auf, t); fu.userData.zeige(ks.position.clone().add(v3(0.05, 0.05, 0.05)), auf * Math.max(0, Math.sin(klemm((t - zeit - 0.12) / 0.5) * Math.PI)), cam, t * 2); } else { ks.visible = fu.visible = false; }
    danach?.(t, Z, B); o.zeige(t, cam);
  } };
}
// ---------- Nr. 2: er trifft die Stelle, sinkt in die Knie, ein Bein zittert wie beim Hund ----------
export function seufzer(R, plan, S) {
  const baer = plan.an('Bär!'), se = plan.ende('Bär!') + 0.05;
  const X = stange(R, plan, S, { boden: false, busopt: { schild: false }, schild: () => 0, look: { vig: 0.34 },
    kamera: (cam, t) => { const f = anteil(S, t), r = weich(baer - 0.1, baer + 0.6, t); cam.stelle([[0, [-0.86 + 0.1 * f, 1.0 - 0.2 * r, 3.0 - 0.22 * f], [-0.24, 1.09 - 0.17 * r, 1.0], 47]], t, { wackeln: 0.004 }); },
    ben: (t) => { const r = weich(baer - 0.05, baer + 0.45, t), nach = stoss(t, baer + 0.45, 0.8, 2.2), aus = weich(se, se + 0.25, t) * (1 - weich(S.bis - 0.25, S.bis, t)); return { pull: 0.35, reib: 1.15 - 0.95 * r, tief: 0.13 * r + 0.02 * nach, greif: 1 - weich(baer + 0.1, baer + 0.5, t), bein: weich(baer + 0.2, baer + 0.45, t), kippt: 0.16 * r + 0.03 * sw(t, 1.3), blick: v3(-1.1, 1.35 + 0.5 * r, 2.4), gesicht: t < S.ab + 0.28 ? { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne', roetung: 0.5 } : aus > 0.1 ? { augen: 'zu', brauen: 'hoch', maul: 0.12 + 0.5 * aus, froh: 1, roetung: 0.8 } : { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.7 } }; },
    gaeste: () => ({ dame: { ...DAME1, blick: v3(-0.2, 1.05, 1.5) }, gast1: { gesicht: { augen: 'weit', brauen: 'hoch', mund: 'o', blick: [0.7, 0] }, blick: v3(0.1, 1.05, 1.7), kippt: -0.1 }, gast2: { blick: v3(-0.3, 1.2, 1.6) } }) });
  return X;
}

// ---------- Nr. 3: die Dame kaempft gegen das Jucken und verliert ----------
export function damekaempft(R, plan, S) {
  const los = zeiten(plan).dame + 0.75;
  return stange(R, plan, S, { boden: false, busopt: { schild: false }, schild: () => 0,
    kamera: (cam, t) => { const f = anteil(S, t); cam.stelle([[0, misch([0.42, 1.16, 2.8], [0.68, 1.02, 2.3], f), misch([0.6, 0.88, 0.5], [0.77, 0.8, 0.35], f), misch(47, 43, f)]], t, { wackeln: 0.004 }); },
    gaeste: (t, Z, cam, G) => {
      const kampf = weich(S.ab + 0.15, S.ab + 0.4, t) * (1 - weich(los, los + 0.2, t)), kr = weich(los - 0.1, los + 0.3, t), wohl = weich(los + 0.55, los + 0.9, t), sch = sw(t, 7) * kampf, um = weich(los + 0.15, los + 0.3, t) * (1 - weich(los + 0.45, los + 0.6, t)), s = G.f.dame.s, tipp = 0.03 * Math.abs(sw(t, 4.5)) * kampf;
      // rechte Hand krabbelt erst auf dem Knie, schleicht dann zum Aermel
      const weg = v3(0.6, 0.67 + tipp, 0.56 + 0.03 * sw(t, 2.2) * kampf), d = { blick: v3(0.1, 1.15, 1.7).lerp(v3(0.95, 1.3, 2.6), kr), kippt: 0.08 + 0.02 * sch - 0.2 * wohl + 0.05 * sw(t, 2.6) * wohl, quer: 0.012 * sch + 0.04 * sw(t, 2.6) * wohl, lehn: -0.03 * kampf, hand: { l: v3(0.95, 0.74, 0.58), r: weg }, pol: { al: v3(1, -0.5, -0.1) }, kratzt: false };
      let H = G.sitz('dame', Z, d); if (kr > 0) H = kratze(G.f.dame, H, { hand: 'r', ort: { teil: 'arm', k: 'l', u: 0.52, zu: [-0.35, 0.75, 0.55] }, art: 'schrubbt', takt: 2.6, weite: 0.075, f: [0.9, 0.25, 0.1], kraft: kr }, t); if (kr > 0 && kr < 1) H.hand.r = weg.clone().lerp(H.hand.r, kr);
      const g = um > 0.4 ? { augen: 'gross', brauen: 'hoch', mund: 'klein', blick: [sw(t, 3) > 0 ? 0.8 : -0.8, 0] } : wohl > 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln', roetung: 0.7 } : kampf > 0.3 ? { augen: 'weit', brauen: 'traurig', mund: 'wellig', blick: [0.1 * sch, 0.3], roetung: 0.5 } : { ...DAME1.gesicht };
      void s; return { dame: { haltung: H, kratzt: false, gesicht: g }, gast2: { blick: v3(0.3, 1.2, 1.6) } };
    },
    ben: () => ({ gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.5 } }),
    danach: undefined });
}

// ---------- Nr. 4: aussen an den Fenstern entlang, hinter jeder Scheibe kratzt der Naechste ----------
// Haeuser und Himmel spiegeln sich im Glas und ziehen mit der Strecke vorbei
export function spiegelung(o, { z0 = -5.7, z1 = 1.3, a = 0.1, x = -1.56 } = {}) { const L = z1 - z0, t = canvasTex(1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); let X = 0; [[120, 0.7, '#ffd9b0'], [70, 0.35, '#ffffff'], [150, 0.8, '#bfe4ff'], [90, 0.5, '#ffe9a8'], [60, 0.2, '#ffffff'], [160, 0.75, '#ffc9b8'], [110, 0.45, '#d8f0ff'], [130, 0.65, '#ffe4c0'], [134, 0.3, '#ffffff']].forEach(([b, v, f]) => { c.globalAlpha = 0.9; c.fillStyle = f; c.fillRect(X, h * (1 - v), b - 14, h * v); c.clearRect(X + b * 0.2, h * (1 - v) + 26, b * 0.16, 40); c.clearRect(X + b * 0.52, h * (1 - v) + 26, b * 0.16, 40); X += b; }); }), m = new THREE.Mesh(new THREE.PlaneGeometry(L, BUS.f1 - BUS.f0), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: a, depthWrite: false })); t.wrapS = THREE.RepeatWrapping; t.repeat.set(L / 9, 1); m.rotation.y = -Math.PI / 2; m.position.set(x, (BUS.f0 + BUS.f1) / 2, (z0 + z1) / 2); m.userData.kind = 'noink'; m.renderOrder = 7; o.dazu(m); m.userData.zeige = (Z) => { t.offset.x = (Z.strecke / 9) % 1; }; return m; }
export const FENSTERSEITE = { schueler: { kratzt: { hand: 'r', ort: { teil: 'kopf', dir: [-0.9, 0.5, 0.15] }, f: [0.1, 1, 0], weite: 0.09 } }, gast1: { kratzt: { hand: 'r', ort: { teil: 'kopf', dir: [-0.85, -0.1, 0.5] }, f: [0.2, 1, 0] } } };
export function fensterentlang(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { sonne: [-6, 8, 4], schatten: 8, fokus: [-1, 0, -1] }), cam = new Kamera(56), w = welt(o, plan, { schild: false, kabine: false, front: false }, { baumlinks: false }), sp = spiegelung(o), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben); o.scene.add(ben.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); sp.userData.zeige(Z); const f = 0.3 * klemm((t - S.ab) / (S.bis - S.ab)) + 0.7 * weich(plan.an('Schüler', 1) + 0.2, plan.an('Das Ehepaar') + 0.45, t), z = misch(-0.5, -2.35, f); cam.stelle([[0, [-3.3, 1.5, z + 0.75], [-1.0, 1.27, z - 0.12], 54]], t, { wackeln: 0.006 });
    Z.kratzt.schueler = { seit: 1, kraft: weich(S.ab - 0.3, S.ab + 0.25, t) }; const E = mitgehen(Z, ['schueler', 'frau', 'mann'], 1.4), M = Z.kratzt.mann ? 1 : 0;
    Object.assign(E.schueler, FENSTERSEITE.schueler, { kippt: 0.3 + 0.12 * sw(t, 6.5), quer: 0.08 + 0.03 * sw(t, 6.5), blick: v3(-1.6, 1.1, 1.4) }); Object.assign(E.mann, { hand: { l: v3(-1.05, 0.68, -1.95), r: v3(-1.2, 0.68, -1.95) }, blick: v3(-2.0, 1.2, -0.7), gesicht: M ? { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.5 } : { augen: 'gross', brauen: 'hoch', mund: 'o', blick: [0.6, 0] } }); Object.assign(E.frau, { blick: v3(-1.6, 1.3, -0.4), gesicht: M ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln', roetung: 0.5 } : { augen: 'offen', mund: 'klein' } });
    E.gast1 = { kratzt: false, blick: v3(-1.4, 1.2, 2), gesicht: { augen: 'gross', brauen: 'hoch', mund: 'schief', blick: [0.8, 0] } }; G.zeige(Z, cam, E); ben.zeige(benstange(ben, Z), cam, t); void T; o.zeige(t, cam);
  } };
}
export const TEIL1 = [
  { id: '01_baer_an_der_stange', ab: () => 0, bau: stange, ueber: (c, t) => frageschild(c, t) },
  { id: '02_seliger_seufzer', ab: (plan) => zeiten(plan).baer, bau: seufzer },
  { id: '03_dame_kaempft', ab: (plan) => zeiten(plan).dame, bau: damekaempft },
  { id: '04_fenster_entlang', ab: (plan) => zeiten(plan).schueler, bau: fensterentlang },
];
