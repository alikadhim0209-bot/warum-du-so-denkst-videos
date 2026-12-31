// Folge "kippt", Einstellungen 24 bis 26: 24 tuerkeil (staerkstes Bild), 25 gerade (Keil unter der Tuer, Koenig steht still), 26 nochmal (deckungsgleich zu Bild 0).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { newId } from './engine.js';
import { Koerper, LOOKS3, steht3, kniet3, seite, v3, UP, aulaort, aula, aulatuer, plakat, kulisse, Buehne, Turm, tuerkeil, Koenig, setzeKoenig, kostuemkiste, zustand, zeiten, lichtstaub, striche, kegel, scheine, rund, Bau } from './kippt_hilfe.js';
import { liegt, besen, HEBEL } from './kippt_5.js';
import { kante } from './kippt_1.js';
const V = THREE.Vector3, Qa = (x, w) => new THREE.Quaternion().setFromAxisAngle(x, w), Qe = (a, b, c) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c));
const satz = (plan, w, t, n = 1) => { const a = plan.an(w, n), e = plan.ende(w, n); return t > a && t < e ? klemm(0.35 + 0.35 * Math.sin((t - a) * 26) + 0.2 * Math.sin((t - a) * 41)) : 0; };

// Ziegelstapel, der in Nr. 24 auseinanderrutscht, sobald die Buehne faellt
function fallziegel(o) { const Q = []; for (let i = 0; i < 6; i++) { const B = new Bau(o.W), g = new THREE.Group(); B.geo('farbe', rund(0.27, 0.07, 0.15, 0.012, 0.006), { p: [0, 0, 0], c: i % 2 ? 0xd06238 : 0xbd5230 }); g.add(B.fertig()); o.dazu(g); Q.push(g); } const Z = [[0.62, 0.036, 1.14, 0.1], [0.68, 0.108, 1.12, 0.35], [0.34, 0.036, 1.3, 0.9], [0.5, 0.036, 1.52, -0.4], [0.14, 0.036, 1.12, 0.3], [0.3, 0.036, 1.72, 1.3]]; return (u) => Q.forEach((g, i) => { const w = klemm(u * (1.1 - i * 0.02)), [x, y, z, ry] = Z[i], y0 = 0.036 + i * 0.0725; g.position.set(misch(HEBEL.x, x, w), misch(y0, y, w * w) + (i > 1 ? 0.12 * Math.sin(w * Math.PI) : 0), misch(HEBEL.zd, z, w)); g.rotation.set(0, misch(0.16 * Math.sin(i * 2.2), ry, w), i > 1 ? Math.sin(w * Math.PI) * 0.9 : 0); }); }

// 24: Kamera dicht ueber dem Boden, so dass die vordere Buehnenkante nach dem Fall genau auf der Holzleiste liegt
export function keil(R, plan, S) {
  const o = aulaort(R, { sonne: [-3, 7, 9], kraft: 2.3, hemi: 1.5, fokus: [0.2, 0, 0.6], schatten: 5 }), cam = new Kamera(66), sc = o.scene; aula(o, { matten: true, plakat: false, klavier: false }); const b = new Buehne(o), T = new Turm(o, b), hm = new Koerper(LOOKS3.hausmeister, { sonne: [-0.35, 0.7, 0.65] }), l = new Koerper(LOOKS3.lehrerin, { sonne: [-0.35, 0.7, 0.65] }), ke = tuerkeil(o), be = besen(o), zi = fallziegel(o); sc.add(hm.g, l.g); o.dazu(ke);
  const zug = striche([[[0.98, 0.5, 0.9], [0.98, 0.86, 0.9], 0.012], [[0.35, 0.5, 0.9], [0.35, 0.8, 0.9], 0.011], [[0.1, 0.48, 0.9], [0.1, 0.72, 0.9], 0.01], [[-0.2, 0.47, 0.9], [-0.2, 0.62, 0.9], 0.008]], { k: 0.85 }); o.dazu(zug); const wolken = [0.1, 0.5, 1.0].map(() => scheine([[0, 0, 0, 0.5]], { farbe: 0xffe9c8, k: 0.55 })); o.dazu(...wolken); const staub = lichtstaub(70, [-2, 2.4, 0.2, 2.8, -1.5, 2.2], { gross: 0.01, k: 0.6 }), blitz = scheine([[0, 0, 0, 0.36]], { farbe: 0xffc070, k: 0.45 }); sc.add(staub); o.dazu(blitz);
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), Tz = zeiten(plan), s = hm.s, f = weich(S.ab - 0.4, S.bis + 0.4, t); b.zeige(Z); liegt(o, T, Z, plan, [0, 4]); const zc = misch(3.62, 3.42, f), hc = (3.3465 - 0.84 * zc) / 5.85 + 0.046; cam.stelle([[0, [0.55 + 0.05 * f, hc, zc], [0.56 + 0.04 * f, hc + 0.3 * zc, 0], 66]], t, { wackeln: 0.0015, schlag: Z.stoss * 0.5 });
    zug.visible = t > Tz.faellt + 0.02 && t < Tz.faellt + 0.34; zug.position.y = Z.hoehe.r * 0.6; wolken.forEach((q, i) => { const w = klemm((t - Tz.faellt - 0.27 - i * 0.03) / 0.7); q.visible = w > 0 && w < 1; q.position.set([0.0, 0.5, 1.15][i] + (i - 1) * 0.3 * w, 0.1 + 0.1 * w, 0.95); q.scale.setScalar(0.4 + 1.1 * w); });
    // Besen klappt weg, sobald er losgelassen wird
    const los = klemm((t - S.ab + 0.1) / 0.24), na = 0.04 * Math.abs(stoss(t, S.ab + 0.14, 0.3, 6)); be.userData.lege(v3(-0.78, 0.035 + 0.3 * (1 - los * los) + na, 1.98), v3(1, 0.05 * (1 - los), 0.12), 0); zi((t - Tz.faellt - 0.16) / 0.36);
    const p = v3(0.88, 0, 1.52), d = cam.position.clone().sub(p).setY(0).normalize(), li = seite(d), h = weich(S.ab - 0.12, S.ab + 0.2, t), hu = 0.02 * Math.abs(Math.sin((t - S.ab) * 6)), q = (a, y, c) => p.clone().addScaledVector(li, a).addScaledVector(d, c).setY(y), hr = q(misch(-0.4, -0.5, h), misch(0.5, 1.2, h) + hu, misch(0.0, 0.2, h)), hl = q(0.3, 0.5 + 0.02 * Math.sin(t * 5), 0.2), sp = satz(plan, 'Mein Türkeil', t);
    const H = kniet3(s, p, d, { tief: 0.35 + 0.012 * Math.sin(t * 8), lehn: 0.06, hand: { l: hl, r: hr }, blick: cam.position.clone().add(v3(0, -0.2, 0)), kippt: 0.09 + 0.03 * Math.sin(t * 5), pol: { ar: li.clone().multiplyScalar(-1).add(v3(0, -1, 0)), al: li.clone().add(v3(0, -0.8, 0)) } });
    hm.zeige({ ...H, gesicht: { augen: 'strahlend', brauen: 'hoch', maul: 0.45 + 0.3 * sp, froh: 1, roetung: 0.4 }, griff: { r: v3(0.2, 1, 0) }, stange: 0.07, finger: { l: li.clone().negate().add(v3(0, 0.3, 0)) }, handnormale: { l: d.clone() } }, cam, t); ke.position.copy(H.hand.r).add(v3(0.03, 0.0, 0.0)); ke.quaternion.copy(Qe(0.1, -0.1 + 0.1 * Math.sin(t * 5), 1.3)); blitz.position.copy(ke.position).add(v3(0, 0.12, -0.12));
    // Lehrerin hinter der Buehne: Arme noch erhoben, erstarrt mit dem Knall
    const s2 = l.s, er = weich(Tz.faellt + 0.05, Tz.faellt + 0.18, t), lp = v3(-0.36, 0, -1.3), dl = v3(0.3, 0, 1).normalize(), y1 = misch(0.95, 1.18, er), H2 = steht3(s2, lp, dl, { hand: { l: lp.clone().add(v3(misch(0.3, 0.36, er), y1, 0.32)), r: lp.clone().add(v3(misch(-0.26, -0.36, er), y1 - 0.03, 0.34)) }, blick: v3(misch(0.4, 0.5, er), 1.05, 2.4), lehn: -0.1 * er, y: 0.05 * Math.abs(Z.stoss), pol: { al: v3(0.8, -1, -0.3), ar: v3(-0.8, -1, -0.3) } });
    l.zeige({ ...H2, gesicht: er > 0.4 ? { augen: 'weit', brauen: 'keine', maul: 0.95, froh: 0 } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, finger: { l: v3(0.35, 0.9, 0.2), r: v3(-0.35, 0.9, 0.2) }, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) } }, cam, er > 0.9 ? Tz.faellt : t); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

// 25: erst dicht am Keil unter der Tuerkante, hoch zum gluecklichen Hausmeister, dann mit den Notenblaettern nach links zum stillen Koenig auf der geraden Buehne
export function gerade(R, plan, S) {
  const o = aulaort(R, { sonne: [-4, 8, 8], kraft: 2.3, hemi: 1.5, schatten: 6, fokus: [1.8, 0, -0.6] }), cam = new Kamera(56), sc = o.scene; aula(o, { matten: true, plakat: false, klavier: false }); const tu = aulatuer(o), b = new Buehne(o), T = new Turm(o, b), k = new Koenig(o), hm = new Koerper(LOOKS3.hausmeister, { sonne: [-0.4, 0.7, 0.6] }), l = new Koerper(LOOKS3.lehrerin, { sonne: [-0.4, 0.7, 0.6] }), ke = tuerkeil(o); sc.add(hm.g, l.g); o.dazu(k.g, ke); kulisse(o, { loch: true, p: [-1.6, 0, -4.55] });
  const blatt = tu.children[1]; blatt.position.y = 0.055; const pl = plakat(o, [0, 0, 0], 0, 0.78, 1.04); blatt.add(pl); pl.position.set(0.87, 1.36, -0.045); pl.rotation.y = Math.PI; o.dazu(kegel([4.9, 1.6, -1.55], [1.6, 0.4, -0.7], 1.0, { farbe: 0xcfe4ff, k: 0.16, r0: 0.6 }));
  // Notenblaetter
  const N = 15, bl = []; for (let i = 0; i < N; i++) { const B = new Bau(o.W), g = new THREE.Group(); B.kasten('farbe', [0.21, 0.29, 0.006], [0, 0, 0], { c: 0xfffdf4 }); for (const z of [-1, 1]) for (let j = 0; j < 4; j++) { B.kasten('farbe', [0.16, 0.008, 0.003], [0, 0.09 - j * 0.06, z * 0.004], { c: 0x3a3040, id: 1 }); B.kasten('farbe', [0.022, 0.02, 0.003], [-0.05 + 0.034 * ((i + j * 2) % 4), 0.1 - j * 0.06, z * 0.004], { c: 0x3a3040, id: 1 }); } g.add(B.fertig()); o.dazu(g); bl.push(g); }
  const staub = lichtstaub(90, [-1.6, 4.4, 0.2, 2.6, -2.4, 2.4], { gross: 0.011, k: 0.7 }); sc.add(staub); const ta = S.ab + 0.95, tb = S.ab + 2.3, zug = striche([[[2.4, 1.75, 0.5], [1.3, 1.78, 0.6], 0.008], [[1.9, 0.9, 0.95], [1.0, 0.92, 1.0], 0.009], [[1.6, 1.35, -0.7], [0.8, 1.38, -0.7], 0.008]], { k: 0.7 }); o.dazu(zug);
  return { scene: sc, look: { ...o.look, vig: 0.34 }, cam, zeige(t) {
    const Z = zustand(t, plan), Tz = zeiten(plan); b.zeige(Z); liegt(o, T, Z, plan, [0, 1, 2, 4]); tu.userData.auf(1 + 0.015 * Math.sin(t * 5)); const u1 = weich(S.ab + 0.45, ta + 0.35, t), u2 = weich(ta + 0.45, tb, t), M = (a, m, z) => a.map((x, i) => misch(misch(x, m[i], u1), z[i], u2));
    const fahrt = M([2.95, 0.3, -0.35], [2.2, 1.15, 1.0], [0.62, 0.98, 3.35 - 0.12 * weich(tb - 0.4, S.bis + 0.4, t)]); fahrt[1] += 0.55 * Math.sin(u2 * Math.PI); cam.stelle([[0, fahrt, M([3.72, 0.13, -2.0], [3.98, 1.2, -1.8], [0.06, 0.9, 0]), misch(misch(36, 60, u1), 56, u2)]], t, { wackeln: 0.004 });
    // Keil: der Fuss schiebt ihn unter die Tuerkante, dann sitzt er
    const sch = weich(S.ab - 0.15, S.ab + 0.22, t); ke.rotation.y = Math.PI / 2; ke.position.set(3.66, 0, misch(-1.68, -1.87, sch));
    const s = hm.s, frei = weich(S.ab + 0.5, S.ab + 0.95, t), p = v3(4.2, 0, -1.38), d = v3(misch(0.75, -0.42, weich(S.ab + 0.45, S.ab + 0.9, t)), 0, 1.0).normalize(), dk = weich(S.ab + 0.42, S.ab + 0.85, t), dd = v3(-0.8, 0, -0.45).lerp(v3(-0.55, 0, 0.8), dk).normalize(); void d; const li = seite(dd), wo = (a, y, c) => p.clone().addScaledVector(li, a).addScaledVector(dd, c).setY(y), wieg = Math.sin(t * 2.6) * 0.05;
    const H = steht3(s, p, dd, { hand: { l: wo(misch(0.4, 0.62, frei), misch(0.95, 2.05, frei) + wieg, misch(0.15, 0.1, frei)), r: wo(-misch(0.4, 0.62, frei), misch(0.95, 2.05, frei) - wieg, misch(0.15, 0.1, frei)) }, lehn: -0.05 * frei, blick: frei > 0.4 ? cam.position.clone().add(v3(0, 0.25, 0)) : v3(3.66, 0.2, -1.8), kippt: 0.1 * Math.sin(t * 2.6) * frei, pol: { al: li.clone().add(v3(0, -0.6, 0)), ar: li.clone().negate().add(v3(0, -0.6, 0)) } });
    if (dk < 0.98) { const fz = v3(3.7, 0.075, ke.position.z + 0.16); H.fuss.r = H.fuss.r.clone(); H.fuss.l = H.fuss.l.clone().lerp(fz, 1 - weich(S.ab + 0.14, S.ab + 0.36, t)); }
    hm.zeige({ ...H, gesicht: { augen: frei > 0.5 ? 'strahlend' : 'offen', brauen: 'hoch', maul: 0.4, froh: 1, roetung: 0.4 }, kopfopt: { wind: 0.5 }, finger: { l: li.clone().add(v3(0, 1.6, 0)), r: li.clone().negate().add(v3(0, 1.6, 0)) }, handnormale: { l: dd.clone(), r: dd.clone() } }, cam, t);
    bl.forEach((g, i) => { const v = t - (ta + 0.0 + i * 0.105), w = v / 1.5; g.visible = w > 0 && w < 1.25; const hoch = i % 2 ? misch(2.6, 1.98, klemm(w)) + 0.1 * (i % 5) : 0.3 + 0.05 * (i % 4), e = i * 2.4; g.position.set(misch(4.7, -2.0, w), hoch + 0.16 * Math.sin(w * 7 + e), misch(-1.3, i % 2 ? 0.5 + 0.4 * Math.sin(e) : 1.45 + 0.15 * Math.sin(e), klemm(w * (i % 2 ? 1.4 : 2.4))) + 0.1 * Math.sin(w * 9 + e)); g.rotation.set(0.6 * Math.sin(t * 5 + e), 0.8 * Math.sin(t * 4 + e * 2), t * 1.6 + e); });
    zug.visible = t > tb - 0.7; zug.position.x = -((t * 2.6) % 1.4);
    // Koenig: steht ganz still, bis der Wind kommt; dann blaeht sich der Umhang
    const wi = weich(Tz.wind, Tz.wind + 0.28, t); k.g.visible = Z.koenig.ort === 'buehne'; setzeKoenig(k, Z, { wind: [misch(0.02, 0.95, wi), misch(-0.1, -0.35 + 0.05 * Math.sin(t * 13), wi), -0.14], breite: 0.95, lang: 0.68, auge: [misch(0, 0.7, wi), misch(-0.6, 0.4, wi)], kippt: [0, 0.03 * wi * Math.sin(t * 19)] });
    const s2 = l.s, lp = v3(-0.72, 0, -1.25), hue = 0.1 * Math.abs(Math.sin(t * 7)) * (1 - wi), dl = v3(0.25, 0, 1).normalize(), H2 = steht3(s2, lp, dl, { y: hue, hand: { l: v3(lp.x + 0.42, misch(1.92, 1.2, wi) + hue, -1.05), r: v3(lp.x - 0.4, misch(1.92, 1.2, wi) + hue, -1.05) }, blick: v3(misch(0.4, 0.5, wi), 1.2, 2.5), pol: { al: v3(1, -0.5, 0), ar: v3(-1, -0.5, 0) } }); l.zeige({ ...H2, boden: 0, gesicht: wi > 0.5 ? { augen: 'weit', brauen: 'keine', mund: 'o', blick: [0.6, -0.1] } : { augen: 'strahlend', brauen: 'hoch', maul: 0.55, froh: 1 }, finger: { l: v3(0.2, 1, 0), r: v3(-0.2, 1, 0) }, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) } }, cam, t); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}
// 26: dieselbe Einstellung wie Nr. 1, laeuft auf Bild 0 zu
// Nur am Anfang schaut die Kamera etwas weiter nach rechts, damit der Koenig ganz im Bild anrollt; ab 0,35 s vor Schluss ist sie genau die von Nr. 1
export function nochmal(R, plan, S) {
  const e = kante(R, plan, S, { zeit: (t) => t - plan.dauer }), c = e.cam, alt = c.stelle.bind(c); c.stelle = (K, t, o) => { const k = 1 - weich(-1.5, -0.35, t - plan.dauer); return alt(K.map(([a, p, z, fov, ...rest]) => [a, p, [z[0] + 0.1 * k, z[1], z[2]], fov + 5 * k, ...rest]), t, o); }; return e;
}
void newId; void UP; void Qa; void V; void kostuemkiste;

const an = (w, n) => (plan) => plan.an(w, n) - 0.06;
export const einstellungen6 = [{ id: 'keil', ab: an('Mein Türkeil'), bau: keil }, { id: 'gerade', ab: an('Keil weg'), bau: gerade }, { id: 'nochmal', ab: an('Der König', 2), bau: nochmal }];
export const TEIL6 = einstellungen6;
