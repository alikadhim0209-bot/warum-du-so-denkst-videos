// Folge "kippt", Nr. 5 bis 9: nach vorn, Luftzug, Ziegel, durchs Schloss, Klavier.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { kram, haltung, steht3, kniet3, mische3, v3, UP, aulaort, aula, aulatuer, plakat, kulisse, Buehne, Koenig, setzeKoenig, kostuemkiste, zustand, zeiten, lichtstaub, striche, BEINE, BUEHNE, zeichenschild, rund, Bau, vielfach } from './kippt_hilfe.js';
import { V, TAU, w3, glatt, glattV, puls, figur, wanduhr, saal, holzkarren, ziegelstapel, notenblaetter, staubwolke, schnipsel, hutding } from './kippt_teile.js';
const reden = (t, k = 0.35) => k + k * Math.sin(t * 19);

// ---------- Nr. 5: Koenig rollt nach vorn auf Papa zu, Nase an Nase ----------
export function vorn(R, plan, S) {
  const o = aulaort(R, { sonne: [5, 8, 6], kraft: 2.2, hemi: 1.5, fokus: [0, 0, 0.6] }), cam = new Kamera(52), sc = o.scene; aula(o, { matten: false }); aulatuer(o); kulisse(o); kostuemkiste(o); const b = new Buehne(o), k = new Koenig(o), p = figur(o, 'papa', { sonne: [0.5, 0.7, 0.4] }), l = figur(o, 'lehrerin', { sonne: [0.5, 0.7, 0.4] }); o.dazu(k.g); const T = zeiten(plan), kon = T.vor + 1.32, st = lichtstaub(60, [-2, 2, 0.4, 2.8, -2, 1.8], { gross: 0.012, k: 0.6 }); sc.add(st);
  const zug = striche([[[-0.24, 0.1, -0.1], [-0.24, 0.1, -0.9], 0.012], [[0.24, 0.1, -0.1], [0.24, 0.1, -0.95], 0.012]], { k: 0.7 }); o.dazu(zug);
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), f = weich(S.ab, kon + 0.1, t), h = stoss(t, kon, 0.6, 5); b.zeige(Z); cam.stelle([[0, glatt([[S.ab, [3.7, 1.3, 1.5]], [kon, [3.25, 1.3, 1.62]], [S.bis, [3.2, 1.3, 1.64]]], t), misch([0.0, 1.0, 0.6], [0.05, 1.12, 0.98], f), misch(62, 50, f)]], t, { wackeln: 0.006, schlag: h * 0.4 });
    setzeKoenig(k, Z, { wind: [0, -0.2, -0.9 * (1 - weich(kon, kon + 0.5, t))], kippt: [0.05 * Math.sin(t * 20) * (1 - f) + 0.09 * h, 0], auge: [0.0, t < kon ? 0.2 : -0.2], krone: [0, 0.01 + 0.06 * Math.abs(h), 0.08 * h] }); zug.visible = Z.koenig.v > 0.25; zug.position.copy(k.g.position); zug.quaternion.copy(Z.q);
    // Papa stemmt sich dagegen, weicht mit dem Kopf zurueck und schielt auf die Pappnase
    const nah = weich(kon - 0.45, kon, t), pp = v3(0.05, 0, 1.53), d = v3(0, 0, -1), bw = Z.auf(0.05, Z.koenig.z + 0.1, 0.5), H = steht3(p.s, pp, d, { lehn: misch(0.12, -0.03, nah) + 0.05 * h, hand: { l: pp.clone().add(v3(-0.46, 0.98, -0.3)).lerp(bw.clone().add(v3(-0.32, 0, 0.02)), nah), r: pp.clone().add(v3(0.46, 0.98, -0.3)).lerp(bw.clone().add(v3(0.32, 0, 0.02)), nah) }, blick: v3(misch(0.2, 0.4, nah), 1.3, misch(0, 0.9, nah)), breite: 1.2 });
    p.zeige(H, cam, t, { gesicht: t < kon - 0.3 ? { augen: 'weit', brauen: 'hoch', maul: 0.7 } : t < kon + 0.12 ? { augen: 'gekniffen', mund: 'zaehne' } : { augen: 'weit', brauen: 'hoch', mund: 'wellig', blick: [-0.8, 0.1], schielen: 1 }, finger: { l: v3(0, 0.8, -0.5), r: v3(0, 0.8, -0.5) }, handnormale: { l: v3(0, 0.4, 0.9), r: v3(0, 0.4, 0.9) }, kopfopt: { stauch: 0.1 * h, schweiss: 0.5 } });
    // hinten: Lehrerin erschrickt
    const lp = v3(-1.55, 0, -1.1), ld = v3(0.85, 0, 0.6).normalize(), au = weich(S.ab, S.ab + 0.4, t); l.zeige(steht3(l.s, lp, ld, { lehn: 0.12 * au, hand: { l: lp.clone().add(v3(0.28, 1.05, 0.34)), r: lp.clone().add(v3(0.42, 1.25 + 0.05 * Math.sin(t * 9), -0.12)) }, blick: v3(0.05, 1.1, 1.0) }), cam, t, { gesicht: { augen: 'weit', brauen: 'hoch', maul: 0.45 } });
    st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 6: Luftzug, Tuer knallt, alle zucken; Hausmeister sucht unter den Stuehlen ----------
export function luftzug(R, plan, S) {
  const o = aulaort(R, { sonne: [-4, 9, 6], kraft: 2.0, hemi: 1.55, fokus: [0.5, 0, 0.6], schatten: 8 }), cam = new Kamera(56), sc = o.scene; aula(o, { plakat: false, matten: false, reihen: 8, saal: true }); const tu = aulatuer(o); kulisse(o); kostuemkiste(o); kram(o, [['rolle', -0.2, 2.3, 1.75, 0x9a5fd8], ['buch', -0.12, 1.86, 1.1, 0x3fb46a], ['eimer', -0.42, 2.72]]); holzkarren(o, { p: [2.25, 0, 0.62], ry: -Math.PI / 2 + 0.35 });
  const b = new Buehne(o), k = new Koenig(o), P = saal(o, { bis: 4, halb: 5, frei: (x, r) => r === 0 && x > -1.2 && x < 0.2 }), h = figur(o, 'hausmeister'), p = figur(o, 'papa'), l = figur(o, 'lehrerin'), hut = hutding(o, 0.28), nb = notenblaetter(o, 11); o.dazu(k.g); const T = zeiten(plan), zu = T.zug, r1 = S.ab + 0.32, r2 = zu + 0.42, st = lichtstaub(60, [-2, 3, 0.4, 3, -1, 3], { gross: 0.012, k: 0.6 }); sc.add(st);
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), w = weich(r1, r1 + 0.24, t), z = weich(r2, r2 + 0.34, t), ruck = stoss(t, zu, 0.6, 5); b.zeige(Z); P.zeige(Z.saal); tu.userData.auf(Z.tuer);
    // Reissschwenk zur Tuer, nach dem Knall zurueck auf den Hausmeister an der ersten Reihe
    const m = w * (1 - z), nahe = weich(r2 + 0.3, S.bis, t), gw = misch(-1.12 - 0.08 * weich(r2 + 0.75, r2 + 1.2, t), 2.0, m), cp = misch([1.95 - 0.2 * nahe, 1.25, 1.3 + 0.05 * nahe], [0.6, 1.38, 1.55], m);
    cam.stelle([[0, cp, [cp[0] + 3 * Math.sin(gw), cp[1] - misch(0.62, 0.52, m), cp[2] + 3 * Math.cos(gw)], misch(50, 60, m)]], t, { wackeln: 0.006, schlag: ruck * 0.8, rollen: 0.03 * ruck });
    setzeKoenig(k, Z, { wind: [-0.5, -0.1, 0.1] });
    // Notenblaetter segeln im Luftzug von der Tuer weg und sinken zu Boden
    nb.forEach((m, i) => { const a = i / 11, u = Math.max(0, t - S.ab - 0.12 - a * 0.35), s = 1.9 + 0.7 * Math.sin(i * 5.1), y = Math.max(0.02 + i * 0.002, 0.95 + 0.9 * Math.abs(Math.sin(i * 2.3)) + 0.45 * Math.sin(u * 3 + i) * Math.exp(-u * 0.3) - 0.42 * u * u * (0.5 + 0.3 * Math.sin(i * 3.7))), am = y < 0.05; m.position.set(4.5 - s * (1 - Math.exp(-u * 0.75)) * 1.1 - a * 0.5, y, -1.9 + a * 2.9 + 0.35 * Math.sin(u * 2 + i * 2)); m.rotation.set(am ? -1.57 : -0.5 + 1.1 * Math.sin(u * 3.1 + i), am ? 0 : -1.2 + 0.9 * Math.sin(u * 2.3 + i * 1.7), am ? i : 0.8 * Math.sin(u * 2.7 + i * 0.6)); });
    // Papa und Lehrerin zwischen Kamera und Tuer: beide zucken, der Zylinder huepft hoch
    const e = weich(zu, zu + 0.07, t) * (1 - 0.55 * weich(zu + 0.35, zu + 0.9, t)), hop = 0.16 * Math.sin(Math.PI * klemm((t - zu) / 0.26)); const pp = v3(3.2, 0, 0.86), pd = v3(-0.7, 0, -0.55).normalize(), lp = v3(3.15, 0, -0.02), ld = v3(-0.7, 0, 0.5).normalize(), th = v3(4.9, 1.2, -1.2);
    p.zeige(steht3(p.s, pp.clone().setY(hop), pd, { lehn: 0.04 - 0.12 * e, hand: { l: pp.clone().add(v3(-0.12, 0.72 + 0.62 * e, 0.5)), r: pp.clone().add(v3(0.06, 0.72 + 0.62 * e, -0.46)) }, blick: t < zu ? v3(3.6, 1.4, -2.2) : v3(0.8, 1.3, 1.2) }), cam, t, { gesicht: { ohnehut: 1, ...(t < zu ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : t < zu + 0.12 ? { augen: 'gekniffen', maul: 0.6 } : { augen: 'weit', brauen: 'hoch', maul: 0.7 }) }, kopfopt: { wind: -0.4 * (1 - weich(zu, zu + 0.3, t)) } });
    { const hy = t < zu ? 0 : t < zu + 0.52 ? 2.6 * (t - zu) - 5 * (t - zu) ** 2 : 0.03 * Math.abs(Math.sin((t - zu) * 16)) * Math.exp(-(t - zu - 0.52) * 7), Kp = p.k.K?.kopf || p.k.H?.kopf || pp.clone().setY(1.25); const kr = 0.28; hut.position.copy(Kp).add(v3(0, kr * 0.66 + Math.max(0, hy) + hut.userData.h, 0)); hut.rotation.set(Math.PI, 0, 0.35 * hy); }
    l.zeige(steht3(l.s, lp.clone().setY(hop * 0.8), ld, { lehn: 0.03 - 0.12 * e, hand: { l: lp.clone().add(v3(-0.2, 0.75 + 0.65 * e, 0.42)), r: lp.clone().add(v3(-0.4, 0.8 + 0.72 * e, -0.3)) }, blick: t < zu ? v3(4.4, 1.3, -1.9) : v3(0.8, 1.3, 1.2) }), cam, t, { gesicht: t < zu ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : t < zu + 0.12 ? { augen: 'gekniffen', maul: 0.7 } : { augen: 'weit', brauen: 'hoch', maul: 0.75 }, kopfopt: { wind: -0.7 * (1 - weich(zu, zu + 0.3, t)) } });
    // Hausmeister: kniet, schaut unter den Stuhl (hebt ihn nicht), richtet sich auf, schuettelt den Kopf, pfeift
    const hp = v3(-0.55, 0, 2.25), au = weich(r2 + 0.75, r2 + 1.2, t), hd = v3(0.15, 0, 1).normalize(), hd2 = v3(1, 0, -0.35).normalize(), su = r2 + 0.2, nein = Math.sin((t - r2 - 1.2) * 9) * puls(t, r2 + 1.15, r2 + 2.0, 0.1), pf = weich(r2 + 2.0, r2 + 2.15, t);
    const G1 = kniet3(h.s, hp, hd, { lehn: 1.0, hand: { l: hp.clone().add(v3(0.32, 0.03, 0.5)), r: hp.clone().add(v3(-0.2, 0.5, 0.62)) }, blick: hp.clone().add(v3(0.35 + 0.3 * Math.sin((t - su) * 5), 0.08, 1.1)) }), G2 = kniet3(h.s, hp, hd2, { lehn: 0.02 + 0.015 * Math.sin(t * 4), hand: { l: hp.clone().add(v3(0.0, 0.5, -0.52)), r: hp.clone().add(v3(0.28, 0.5, 0.48)) }, blick: v3(1.8, 1.25 + 0.35 * pf, 1.3 + 1.5 * nein) });
    h.zeige(mische3(G1, G2, au), cam, t, { gesicht: t < r2 + 1.1 ? { augen: 'offen', brauen: 'normal', mund: 'zu' } : t < r2 + 2.0 ? { augen: 'halb', brauen: 'traurig', mund: 'schief' } : { augen: 'halb', brauen: 'hoch', mund: 'klein', blick: [0.6 * Math.sin(t * 2.2), -0.6] } });
    st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 7: Ziegel unter das linke vordere Bein; jetzt ist die Buehne vorn viel zu hoch ----------
export function ziegel(R, plan, S) {
  const o = aulaort(R, { sonne: [-5, 8, 7], kraft: 2.2, hemi: 1.5, fokus: [-0.2, 0, 0.8] }), cam = new Kamera(54), sc = o.scene; aula(o); aulatuer(o); kulisse(o); const b = new Buehne(o), k = new Koenig(o), p = figur(o, 'papa', { sonne: [-0.5, 0.7, 0.55] }), l = figur(o, 'lehrerin', { sonne: [-0.5, 0.7, 0.55] }); o.dazu(k.g); holzkarren(o, { p: [-0.32, 0, 2.3], ry: 0.04 }); const wolke = staubwolke(o, 6), T = zeiten(plan), zu = T.ziegel, st = lichtstaub(50, [-2, 2, 0.2, 2.6, -1.5, 2], { gross: 0.012, k: 0.6 }); sc.add(st);
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), ruck = stoss(t, zu, 0.55, 6), f = weich(S.ab, S.bis, t), hoch = weich(zu, zu + 0.5, t); b.zeige(Z); cam.stelle([[0, misch([-0.6, 1.3, 5.15], [-0.64, 1.32, 4.95], f), misch([-0.6, 1.22, 0.6], [-0.68, 1.27, 0.6], f), 56]], t, { wackeln: 0.006, schlag: ruck * 0.55 });
    if (t < zu) { b.ziegel.visible = true; b.ziegel.position.x -= 0.22 * (1 - weich(S.ab, zu - 0.3, t)); }
    setzeKoenig(k, Z, { wind: [0, -0.2, -0.2], kippt: [-0.06 * ruck - 0.02 * hoch, 0.03 * ruck], auge: [0.2, t > zu ? -0.7 : 0.4], krone: [0, 0.01 + 0.05 * Math.abs(ruck), 0.05] });
    // Papa kniet seitlich und schiebt mit beiden Haenden; nach dem Ruck reisst er die Arme hoch
    const pl = v3(-1.36, 0, 1.2), d = v3(0.86, 0, -0.5).normalize(), bu = v3(BEINE.lv[0] - 0.5 * (1 - Z.ziegel) - 0.13 - (t < zu ? 0.22 * (1 - weich(S.ab, zu - 0.3, t)) : 0), 0.14, BEINE.lv[1]), los = weich(zu + 0.06, zu + 0.32, t), G = kniet3(p.s, pl, d, { lehn: misch(0.6, 0.0, los), hand: { l: bu.clone().add(v3(0, 0, -0.09)).lerp(pl.clone().add(v3(-0.4, 1.02 + 0.03 * Math.sin(t * 11), 0.12)), los), r: bu.clone().add(v3(0, 0, 0.1)).lerp(pl.clone().add(v3(0.42, 1.0 + 0.03 * Math.sin(t * 11 + 1), 0.3)), los) }, blick: v3(-0.9, 0.3, 0.75).lerp(v3(-0.6, 1.6, 2.4), los) });
    p.zeige(G, cam, t, { finger: los < 0.5 ? { l: v3(1, 0.1, 0), r: v3(1, 0.1, 0) } : {}, gesicht: t < zu ? { augen: 'gekniffen', mund: 'zaehne' } : t < zu + 0.7 ? { augen: 'weit', brauen: 'hoch', maul: 0.7 } : { augen: 'gross', brauen: 'traurig', mund: 'wellig', blick: [0.7, -0.5] }, kopfopt: { schweiss: 1, stauch: 0.1 * ruck } });
    // Lehrerin steht hinten neben der Buehne und gibt mit dem Bleistift den Takt vor: hau ... ruck
    const lp = Z.auf(-0.56, -0.25, 0), tk = t < zu ? Math.sin((t - S.ab) * 8.5) : ruck, H = steht3(l.s, lp, v3(0.15, 0, 0.98).normalize(), { lehn: 0.05 + 0.03 * tk - 0.1 * ruck, breite: 1.2, hand: { l: lp.clone().add(v3(0.36, 0.78 + 0.3 * hoch, 0.22)), r: lp.clone().add(v3(-0.44, 1.12 + 0.16 * tk, 0.25)) }, blick: t < zu ? v3(-1.1, 0.4, 2.2) : v3(-0.4, 1.4, 3.5) });
    l.zeige(H, cam, t, { sa: v3(-0.3 - 0.35 * tk, 1, 0.2), gesicht: t < zu ? { augen: 'offen', brauen: 'wuetend', mund: 'offen', sprechen: reden(t) } : { augen: 'weit', brauen: 'hoch', maul: 0.5 } });
    wolke(v3(-0.95, 0.05, 0.75), (t - zu) / 0.7, 0.5); st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 8: Koenig rollt rueckwaerts durch das gemalte Schloss ----------
export function schloss(R, plan, S) {
  const o = aulaort(R, { sonne: [-4, 8, 8], kraft: 2.2, hemi: 1.5, fokus: [0, 0, -0.4], schatten: 7 }), cam = new Kamera(52), sc = o.scene; aula(o); aulatuer(o); const ganz = kulisse(o), loch = kulisse(o, { loch: true }), b = new Buehne(o), k = new Koenig(o), p = figur(o, 'papa', { sonne: [-0.4, 0.75, 0.55] }), l = figur(o, 'lehrerin', { sonne: [-0.4, 0.75, 0.55] }), uhr = wanduhr(o); o.dazu(k.g); kostuemkiste(o); kram(o, [['lampe', 0.42, 1.7, -0.3], ['schwert', 0.05, 2.2, 0.35], ['eimer', -0.32, 1.95, 0.4, 0x2f8ee0], ['rolle', -0.62, 2.45, -0.2, 0x9a5fd8], ['buch', 0.45, 2.45, 0.5, 0x4fb85e]]);
  const T = zeiten(plan), tl = T.loch, ra = T.raus, sch = schnipsel(o, 26, [0xcfa8d8, 0xb890c8, 0x8a3a28, 0xf4e4c0]), wolke = staubwolke(o, 7), st = lichtstaub(60, [-2, 2, 0.3, 2.8, -2, 2], { gross: 0.012, k: 0.6 }); sc.add(st); const gk = ganz.g || ganz, lk = loch.g || loch;
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), nach = t >= tl, f = weich(tl + 0.1, tl + 0.6, t) * (1 - weich(ra - 0.15, ra + 0.25, t)), g = weich(ra - 0.1, ra + 0.3, t), kr = stoss(t, tl, 0.5, 6), pl = stoss(t, ra + 0.12, 0.6, 5); b.zeige(Z); gk.visible = !nach; lk.visible = nach;
    const p0 = misch([-0.05, 1.5, 4.9], [0.0, 1.42, 4.45], weich(S.ab, tl, t)), z0 = [-0.02, 1.02, -0.4]; cam.stelle([[0, misch(misch(p0, [0.2, 1.38, 0.35], f), [-0.1 - 0.12 * klemm((t - ra) / 1.6), 1.05, 4.4 - 0.32 * klemm((t - ra) / 1.6)], g), misch(misch(z0, [0.05, 1.05, -3.4], f), [-0.35, 0.92, 0], g), misch(56, 58, g)]], t, { wackeln: 0.006, schlag: kr * 0.7 + pl * 0.6 });
    const sw = nach ? Math.exp(-(t - tl) * 1.1) * Math.sin((t - tl) * 8.5) : 0; setzeKoenig(k, Z, { wind: [0, -0.15, nach ? 0.35 * Math.exp(-(t - tl) * 3) : 0.75 * klemm(Z.koenig.v / 2)], kippt: [0.05 * Math.sin(t * 20) * (nach ? 0 : 1) + 0.16 * sw, 0.13 * sw], auge: [nach ? 0.6 * sw : 0.2 * Math.sin(t * 9), nach ? 0.2 : -0.7], krone: [0, 0.02 + 0.1 * Math.abs(kr), 0.1 + 0.4 * sw] });
    sch([0.05, 1.25, -2.62], nach ? t - tl : 0); wolke(v3(0.05, 0.1, -3.0), nach ? (t - tl) / 0.9 : 0, 0.9);
    // Lehrerin rennt links hinterher und greift ins Leere; schlaegt dann die Haende an die Wangen
    const la = weich(S.ab, tl - 0.1, t), lp = Z.auf(misch(0.86, 0.99, la), misch(0.4, -0.55, la), 0), geht = la > 0.01 && la < 0.99, sl = weich(tl + 0.05, tl + 0.35, t), kh = lp.clone().add(v3(0, 1.28, 0)), ld = v3(-0.35, 0, -0.94).normalize(), hd = v3(misch(-0.75, -0.3, g), 0, misch(-0.65, 0.9, g)).normalize(), sr = geht || sl < 0.01 ? v3(-ld.z, 0, ld.x) : v3(-hd.z, 0, hd.x); const H = steht3(l.s, lp, geht || sl < 0.01 ? ld : hd, { gang: la * 2.0, schritt: geht ? 0.6 : 0, lehn: geht ? 0.22 : 0.03, hand: { l: v3(lp.x - 0.4, lp.y + 1.1, lp.z - 0.45).lerp(kh.clone().addScaledVector(sr, -0.33).add(v3(0, -0.12, 0)), sl), r: v3(lp.x + 0.3, lp.y + 0.95, lp.z + 0.1).lerp(kh.clone().addScaledVector(sr, 0.35).add(v3(0, -0.12, 0)), sl) }, blick: v3(0.1, 1.1, misch(-2.4, 2.6, g)) });
    l.zeige(H, cam, t, { sa: v3(0.1, 1, 0.3), gesicht: { augen: 'weit', brauen: 'hoch', maul: t < tl ? 0.65 : 0.9 }, kopfopt: { wind: geht ? 0.4 : 0 } });
    // Papa weicht rueckwaerts aus und stoesst mit der Hacke an die Stuetzen: Buecher und Ziegel rutschen heraus
    const sto = () => weich(tl + 0.02, tl + 0.3, t), a = weich(tl + 0.22, ra, t), pp = v3(misch(-0.52, -0.76, a), 0, misch(1.6, 1.26, a)), pd = v3(misch(0.45, 0.25, sto(ra)), 0, misch(-0.9, 0.97, sto(ra))).normalize(), ps = v3(-pd.z, 0, pd.x), sq = sto(ra), re = stoss(t, ra, 0.7, 3); p.zeige(steht3(p.s, pp, pd, { gang: -a * 1.4, schritt: a > 0.01 && a < 0.99 ? 0.4 : 0, lehn: -0.08 - 0.1 * re, hand: { l: pp.clone().addScaledVector(ps, -0.5).add(v3(0, 0.8 + 0.3 * sq + 0.15 * re, 0)), r: pp.clone().addScaledVector(ps, 0.5).add(v3(0, 0.85 + 0.3 * sq + 0.15 * re, 0)) }, blick: v3(0, 1.3, -3).lerp(v3(-0.2, 1.1, 4), sq) }), cam, t, { gesicht: t < ra ? { augen: 'weit', brauen: 'hoch', maul: 0.6 } : { augen: 'weit', brauen: 'traurig', mund: 'wellig', blick: [-0.6, 0.6] }, kopfopt: { stauch: 0.08 * re, schweiss: 1 } });
    uhr.stelle(Z.uhr); st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 9: Was sucht der Hausmeister im Klavier? ----------
// Offenes Klavier, vorn die Tasten (+z), oben offen, innen Saiten und Filzhaemmer
function klavierkasten(o) {
  const W = o.W, g = new THREE.Group(), B = new Bau(W), c = 0x8a4424, d = 0x6a3018, br = 1.5, ti = 0.5, h = 1.2; for (const x of [-br / 2, br / 2]) B.kasten('kistenholz', [0.06, h, ti], [x, h / 2, 0], { c }); B.kasten('kistenholz', [br, h, 0.05], [0, h / 2, -ti / 2], { c }); B.kasten('kistenholz', [br, 0.46, 0.05], [0, h - 0.23, ti / 2], { c }); B.kasten('kistenholz', [br, 0.62, 0.05], [0, 0.31, ti / 2], { c }); B.kasten('farbe', [br, 0.04, ti], [0, 0.06, 0], { c: d }); B.kasten('kistenholz', [br + 0.06, 0.05, 0.3], [0, 0.68, ti / 2 + 0.13], { c }); for (const x of [-br / 2 + 0.02, br / 2 - 0.02]) B.kasten('kistenholz', [0.07, 0.66, 0.07], [x, 0.33, ti / 2 + 0.22], { c: d }); B.kasten('kistenholz', [0.07, 0.12, 0.3], [-br / 2, 0.74, ti / 2 + 0.13], { c }); B.kasten('kistenholz', [0.07, 0.12, 0.3], [br / 2, 0.74, ti / 2 + 0.13], { c });
  B.kasten('metall', [br - 0.12, 0.95, 0.02], [0, 0.6, -ti / 2 + 0.04], { c: 0xd8a83a }); for (let i = 0; i < 26; i++) B.kasten('metall', [0.006, 0.92, 0.008], [-0.66 + i * 0.053, 0.62, -ti / 2 + 0.062], { c: 0xf4f0e4 }); for (let i = 0; i < 20; i++) { B.kasten('farbe', [0.03, 0.07, 0.06], [-0.63 + i * 0.066, 0.88, -ti / 2 + 0.12], { c: 0xf8f4ea }); B.kasten('farbe', [0.012, 0.012, 0.16], [-0.63 + i * 0.066, 0.86, -ti / 2 + 0.2], { c: 0xc88a4a }); } g.add(B.fertig());
  const ta = []; for (let i = 0; i < 20; i++) { const q = new Bau(W); q.kasten('farbe', [0.064, 0.03, 0.24], [0, 0, 0.12], { c: 0xfffdf4 }); if (![2, 6].includes(i % 7)) q.kasten('farbe', [0.036, 0.034, 0.14], [0.035, 0.026, 0.07], { c: 0x2a2028 }); const m = q.fertig(); m.position.set(-0.655 + i * 0.069, 0.725, ti / 2 + 0.01); g.add(m); ta.push(m); } o.dazu(g); return { g, ta, h };
}
export function klavier(R, plan, S) {
  const o = aulaort(R, { sonne: [5, 7, 4], kraft: 2.2, hemi: 1.6, fokus: [-3.1, 0.6, -2.4], schatten: 5 }), cam = new Kamera(60), sc = o.scene; aula(o, { klavier: false, reihen: 8, saal: true }); aulatuer(o); kulisse(o); const b = new Buehne(o), K = klavierkasten(o), h = figur(o, 'hausmeister', { sonne: [0.5, 0.7, 0.45] }), st = lichtstaub(50, [-4.6, -1.5, 0.2, 2.6, -4.6, -1], { gross: 0.012, k: 0.7 }); sc.add(st); K.g.position.set(-3.5, 0, -2.6); K.g.rotation.y = 0.62; K.g.updateMatrixWorld(true);
  const W = (x, y, z) => K.g.localToWorld(v3(x, y, z)), ri = (x, y, z) => v3(x, y, z).applyQuaternion(K.g.quaternion), B = new Bau(o.W); B.rohr('glanz', 0.062, 0.066, 0.25, [0, 0.125, 0], { c: 0xffd21a, n: 20 }); B.rohr('glanz', 0.07, 0.07, 0.03, [0, 0.25, 0], { c: 0xf0b010, n: 20 }); B.rohr('farbe', 0.055, 0.055, 0.005, [0, 0.266, 0], { c: 0x4a3410, n: 20 }); B.geo('glanz', rund(0.13, 0.1, 0.24, 0.045), { p: [0, 0.035, 0.07], c: 0xffd21a }); B.kasten('farbe', [0.135, 0.025, 0.26], [0, -0.012, 0.07], { c: 0xd89a10 }); const sti = B.fertig(); o.dazu(sti);
  const A = S.ab, raus = A + 0.95, wurf = plan.an('Klavier') + 0.55, ell = plan.ende('Klavier') + 0.68, HP = [0.0, 0, 0.86];
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), q = weich(A + 0.5, raus + 0.5, t), er = t - ell; b.zeige(Z); const au = weich(raus - 0.2, raus + 0.45, t), kr = stoss(t, ell, 0.6, 4);
    // Kamera: aus dem Klavierinneren nach oben, steigt mit ihm heraus und setzt zurueck
    const kp = glatt([[A, [-0.05, 0.36, 0.0]], [A + 0.45, [0.0, 0.56, 0.0]], [raus, [0.75, 1.62, -0.35]], [raus + 0.6, [1.85, 1.52, -0.5]], [wurf, [2.05, 1.5, 0.0]], [ell, [2.2, 1.42, 0.62]], [S.bis, [2.16, 1.4, 0.66]]], t), kz = glatt([[A, [-0.02, 1.4, 0.2]], [A + 0.45, [0, 1.4, 0.22]], [raus, [0.0, 1.3, 0.75]], [raus + 0.6, [0.02, 1.08, 0.55]], [ell, [0.05, 1.06, 0.7]], [S.bis, [0.05, 1.06, 0.72]]], t); cam.stelle([[0, W(...kp).toArray(), W(...kz).toArray(), glatt([[A, 82], [A + 0.45, 78], [raus + 0.6, 57], [S.bis, 56]], t)]], t, { wackeln: 0.005, schlag: kr * 0.5 });
    // Hausmeister steht vor den Tasten, Kopf und Arme ueber dem Klavier; zieht einen gelben Stiefel heraus
    const f = W(...HP), dre = weich(raus - 0.1, raus + 0.5, t), dreh = weich(ell, ell + 0.18, t), dv = ri(0.75 * dre + 0.6 * dreh, 0, -1 + 1.0 * dreh).normalize(), wu = weich(0, 1, (t - A) * 1.6) * Math.sin(t * 6), zeig = weich(raus + 0.3, raus + 0.6, t), weg = weich(wurf - 0.15, wurf + 0.02, t), auf = weich(ell - 0.28, ell, t), schr = weich(ell + 0.02, ell + 0.1, t);
    const hR = W(0.4 + 0.08 * wu, 1.0 - 0.1 * Math.cos(t * 6), 0.0).lerp(W(0.55, 1.44 + 0.03 * Math.sin(t * 5), 0.14), au).lerp(W(0.66, 1.35, 0.6), weg).lerp(W(0.36, 0.78, 0.4), auf).lerp(W(0.4, 1.22 + 0.02 * Math.sin(t * 23), 1.42), schr), hL = W(-0.36, 1.23, 0.24).lerp(W(-0.5, 0.86, 0.5), au).lerp(W(0.4, 1.3 + 0.02 * Math.sin(t * 23 + 1), 0.34), schr), stS = ri(0.75, 0, 0.55);
    const H = steht3(h.s, f, dv, { lehn: misch(0.62, 0.05, au) + 0.08 * auf - 0.18 * schr, y: 0.1 * Math.sin(Math.PI * klemm(er / 0.24)), hand: { l: hL, r: hR }, blick: W(0.1 * wu, 0.3, 0.05).lerp(W(0.9, 1.3, 0.1), au).lerp(cam.position.clone(), weich(wurf + 0.1, wurf + 0.35, t)) });
    h.zeige(H, cam, t, { gesicht: t < raus ? { augen: 'offen', brauen: 'skeptisch', mund: 'schief', blick: [0.6 * Math.sin(t * 5), 0.5] } : t < wurf - 0.1 ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief', blick: [0.5, -0.2] } : t < ell ? { augen: 'halb', brauen: 'traurig', mund: 'traurig' } : t < ell + 0.5 ? { augen: 'weit', brauen: 'hoch', maul: 0.85 } : { augen: 'gross', brauen: 'hoch', mund: 'zaehne', blick: [0.5 * Math.sin(t * 7), 0] }, kopfopt: { stauch: 0.1 * kr } });
    // Stiefel: in der Hand, dann im Bogen ueber die Schulter
    if (t < wurf) { sti.position.copy(hR).add(v3(0, -0.24, 0)); sti.quaternion.setFromUnitVectors(v3(0, 0, 1), stS.clone().normalize()); sti.rotateX(0.15 * Math.sin(t * 5)); } else { const u = t - wurf, p0 = W(0.66, 1.35, 0.6).add(v3(0, -0.24, 0)), v = ri(0.5, 2.4, 1.7); sti.position.copy(p0).addScaledVector(v, Math.min(u, 0.9)); sti.position.y = Math.max(0.03, p0.y + v.y * u - 4.9 * u * u); sti.rotation.set(0, 1, sti.position.y > 0.04 ? -u * 9 : -1.57); } sti.visible = t > A + 0.6;
    K.ta.forEach((m, i) => { const x = -0.655 + i * 0.069, n = t > ell - 0.03 && Math.abs(x - 0.36) < 0.16 ? Math.exp(-Math.max(0, er) * 3) : 0; m.rotation.x = 0.13 * n; }); st.userData.zeig(t); o.zeige(t, cam);
  } };
}
const an = (w, n) => (plan) => plan.an(w, n) - 0.06;
export const TEIL2 = [
  { id: 'n05', ab: an('Jetzt rollt er nach vorn'), bau: vorn },
  { id: 'n06', ab: (plan) => plan.ende('nach vorn') + 0.3, bau: luftzug },
  { id: 'n07', ab: an('Also Ziegel'), bau: ziegel },
  { id: 'n08', ab: an('Jetzt rollt er nach hinten'), bau: schloss },
  { id: 'n09', ab: an('Und was sucht'), bau: klavier },
];
