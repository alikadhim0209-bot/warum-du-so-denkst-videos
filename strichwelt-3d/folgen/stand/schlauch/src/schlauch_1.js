// Teil 1: Regentag. Tom pumpt, die Nachbarn filmen, Kalle lacht
import { Kamera } from './folge.js';
import { Figur, LOOKS, PASSANTEN, redet } from './figur.js';
import { Fahrzeug } from './fahrzeuge.js';
import * as H from './schlauch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, effekt, schnitte, licht, RASEN, LANG } from './schlauch_hilfe.js';
export const PX = 3.2, PZ = 10.9, STAND = [11, 0.062, -7.3], AUTO = { farbe: 0xffc21c, schild: 'KALLE 1', glasFront: 0.5, glasSeite: 0.5 };
// Tom am Hebel: Haende liegen auf dem Griff
export function pumpt(tom, P, t, pose, cam, { takt = 1.15, t0 = 0, rechts = 1, tausch = 0, ab = 0 } = {}) { const u = ab + (1 - ab) * H.hub(t, takt, t0), [A, B] = (tausch ? P.zeige(u).reverse() : P.zeige(u)).map((q) => q.clone().add(new V(0, 0, 0))); P.faust(tausch ? [rechts && !pose.hand?.r, !pose.hand?.l] : [!pose.hand?.l, rechts && !pose.hand?.r]); tom.g.position.set(1.95, RASEN, 11.45); tom.zeige({ haltung: 'steht', beine: 'breit', schaut: cam, neigung: -0.05 - 0.1 * u, versatz: [0, -0.05 * u], hand: { l: { ziel: A, vor: true, form: 'faust' }, ...(rechts ? { r: { ziel: B, vor: true, form: 'faust' } } : {}), ...(pose.hand || {}) }, ...Object.fromEntries(Object.entries(pose).filter(([k]) => k !== 'hand')) }, cam, t); return u; }
const haken = (ctx, t) => { const a = weich(0, 0.14, t) * (1 - weich(1.85, 2.0, t)); if (a <= 0) return; const k = 1 + 0.25 * (1 - weich(0, 0.18, t)); ctx.globalAlpha = a; ctx.translate(540, 262); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; [['WASSER', -62, '#ffffff'], ['GEGEN WASSER?', 62, '#ffd23c']].forEach(([s, y, f]) => { ctx.font = '900 104px "Libre Franklin"'; ctx.lineWidth = 26; ctx.strokeStyle = '#15161c'; ctx.strokeText(s, 0, y); ctx.fillStyle = f; ctx.fillText(s, 0, y); }); };

const tag = (plan) => ({ id: 'tag', ab: 0, ueber: haken, bau(R, plan, S) {
  const o = H.strasse(R, 'regen', { mitte: [-12, 2] }), li = licht(o, 'regen'), cam = new Kamera(48), F = o.flut, P = new H.Pumpe(o), tom = new Figur(H.TOM, { licht: li }), kal = new Figur(H.KALLE, { licht: li }), St = H.stand(o), a = new Fahrzeug('kombi', AUTO); P.g.position.set(PX, RASEN, PZ); St.position.set(...STAND); a.g.position.set(17.2, 0, -2.9); o.scene.add(tom.g, kal.g, a.g); o.staerke = 0.7; const TO = [0, 2].map((k) => H.rolltonne(o, H.TONNFARB[k])); o.scene.add(...TO);
  const t2 = plan.an('Er pumpt') - 0.08, t3 = plan.an('einmal') - 0.08, tH = plan.an('Haus'), t4 = plan.an('Die halbe') - 0.08, t5 = plan.an('Kalle') - 0.08, t6 = plan.an('Der verkauft') - 0.06, tZ = plan.an('zwanzig') - 0.1, t7 = plan.an('Wasser gegen') - 0.1, tF = plan.an('Feuer', 2), t8 = plan.an('Tom') - 0.06, tE = plan.an('einfach');
  const N = PASSANTEN.filter((l) => l).slice(0, 6), leute = N.map((l, i) => { const f = new Figur(l, { licht: li }); f.g.position.set([0.3, -1.3, -2.5, -4.1, -5.3, -6.9][i], 0.07, [6.9, 7.1, 6.7, 7.1, 6.8, 7.0][i]); o.scene.add(f.g); return f; }), fern = PASSANTEN.slice(6, 10).map((l, i) => { const f = new Figur(l, { licht: li }); f.g.position.set([7.4, 8.1, 14.2, 15.0][i], 0.07, [-5.2, -6.6, -6.2, -5.1][i]); o.scene.add(f.g); return f; });
  const gl = effekt.glanz({ ort: [0, 0, 0], t0: tF - 0.05, dauer: 0.7, groesse: 0.13 }); o.scene.add(gl.g);
  const sp = H.spritzer(o, { ort: [PX - 0.1, 0.45, 9.75], t0: 0.3, n: 26, farbe: 0xcfe6f2, v: [-0.5, 2.2, 0.6], streu: 0.8, r: 0.018, boden: 0.05 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, [6.5, 2.1, 13.1], [2.36, 1.1, 11.2], 50], [t2, [5.85, 1.85, 12.9], [2.36, 1.08, 11.2], 50]]],
      [t2, [[t2, [-3.6, 1.35, 7.5], [2.2, 0.75, 10.2], 52], [t3, [-5.2, 1.6, 7.3], [1.6, 0.6, 9.9], 52]]],
      [t3, [[t3, [16, 9, -6], [-4, 1, 15], 52], [t4, [21, 15.5, -11], [-5, 1, 15], 52]]],
      [t4, [[t4, [0.2, 1.75, 10.9], [-0.9, 1.15, 6.9], 50], [t5, [-3.6, 1.6, 10.7], [-4.6, 1.15, 6.9], 50]]],
      [t5, [[t5, [9.0, 1.0, -2.6], [9.75, 1.15, -6.2], 46], [t6, [9.2, 1.15, -3.3], [9.75, 1.22, -6.2], 46]]],
      [t6, [[t6, [11.6, 2.1, -0.4], [10.6, 1.35, -7.0], 50], [tZ, [11.2, 1.8, -1.5], [10.5, 1.3, -7.0], 50]]],
      [tZ, [[tZ, [11.3, 1.5, -3.6], [10.78, 1.26, -7.0], 42], [t7, [11.1, 1.45, -4.1], [10.78, 1.28, -7.0], 42]]],
      [t7, [[t7, [10.3, 1.35, -3.9], [9.75, 1.28, -6.0], 42], [t8, [10.05, 1.42, -4.35], [9.75, 1.33, -6.0], 42]]],
      [t8, [[t8, [0.6, 1.85, 7.6], [2.3, 0.86, 11.2], 46], [S.bis, [1.0, 1.8, 8.1], [2.3, 0.9, 11.2], 46]]]], t, { wackeln: 0.006, boden: 0.3 });
    const fr = t < t2 ? 1.2 + 1.15 * t : t < t3 ? misch(3.5, 12.6, ((t - t2) / (t3 - t2)) ** 1.25) : t < t4 ? misch(24, LANG + 3, klemm((t - t3) / (tH - t3))) : LANG + 9;
    o.ring.zeige({ fuell: t < t4 ? (s) => klemm((fr - s) / (i === 0 ? 1.7 : 2.6)) : 1, atmen: 1 }, t); F.zeige(0.26, t, { h: 1.5, schaum: 2.6, front: [i ? -11 : -9 + 5.5 * Math.min(1, t / 3.8) + 0.3 * Math.sin(t), 1], sichtbar: i === 0 || i === 2 }); F.U.spg.value = i === 0 ? 0.45 : 1; TO.forEach((q, k) => { q.visible = i === 0 || i === 2; H.treibe(q, F, (i ? -14 : -10) - 2.4 * k + 1.5 * Math.min(t, 4), [3.4, 0.5][k], t, { tief: 0.3, dreh: k + 0.5 * t, kipp: [0.2, 0.15] }); });
    // Tom
    const wi = 0, tp = { takt: 0.95, t0: 0.15, tausch: i === 0, ab: i === 8 ? 0.5 : i === 0 ? 0.55 : 0.35 };
    pumpt(tom, P, t, i === 0 ? { gesicht: t < 1.2 ? { augen: 'weit', brauen: 'wuetend', mund: 'zaehne' } : { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, nass: 0.5 } : { gesicht: wi > 0.3 ? { augen: 'zu', brauen: 'normal', mund: 'laecheln' } : { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, nass: 0.7, ...(wi > 0.02 ? { hand: { r: { ziel: new V().lerpVectors(H.W3(P.b), tom.g.position.clone().add(new V(-0.12 + 0.3 * Math.sin((t - tE) * 7) * 0.6, 1.66, -0.3)), wi), vor: true, form: 'offen' } } } : {}) }, cam, tp); sp(t);
    // Zuschauer
    leute.forEach((f, k) => f.zeige({ sichtbar: i === 2 || i === 3, haltung: 'steht', nach: [2, 1, 11], schaut: k % 3 === 1 && t > t4 + 0.9 ? cam : [2, 1, 11], haelt: { [k % 2 ? 'l' : 'r']: 'telefonrueck' }, arme: { [k % 2 ? 'l' : 'r']: 'haeltvor', [k % 2 ? 'r' : 'l']: k % 3 ? 'zeigt' : 'aufbauch' }, gesicht: k % 2 ? { augen: 'strahlend', brauen: 'hoch', mund: 'offen' } : { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, sprechen: k % 2 ? 0.4 + 0.5 * Math.abs(Math.sin(t * 11 + k)) : 0, kopfneig: 0.07 * Math.sin(t * 5 + k * 2), stoss: 0.12 * Math.sin(t * 10 + k), nass: 0.3 }, cam, t));
    fern.forEach((f, k) => f.zeige({ sichtbar: i >= 3, haltung: 'steht', nach: [2, 1, 11], haelt: { r: 'telefonrueck' }, arme: { r: 'haeltvor', l: 'haengt' }, gesicht: 'freude', kopfneig: 0.06 * Math.sin(t * 4 + k), stoss: 0.1 * Math.sin(t * 9 + k) }, cam, t));
    // Kalle
    const lach = 0.5 + 0.5 * Math.sin(t * 21), red = redet(plan, t, t7, plan.ende('Feuer', 2)); kal.g.position.set(9.75, 0.07, -6.1);
    const sgn = H.W3(St.userData.schild); St.userData.schild.rotation.z = 0.05 * stoss(t, tZ + 0.12, 0.6, 5);
    const pose = i <= 4 ? { arme: { r: 'zeigt', l: 'aufbauch' }, richtung: 0, schaut: cam, neigung: -0.1 - 0.05 * lach, gesicht: { augen: t > t5 + 0.8 ? 'zu' : 'strahlend', brauen: 'hoch', mund: 'offen' }, sprechen: 0.45 + 0.55 * lach, stoss: 0.28 * Math.sin(t * 21), kopfneig: 0.1 * Math.sin(t * 10.5), traenen: t > t5 + 0.7 ? 0.7 : 0 }
      : i === 5 ? { arme: { l: 'inhueften', r: 'haeltauf' }, schaut: cam, gesicht: 'frech', kopfneig: 0.06 * Math.sin(t * 4), stoss: 0.1 * Math.sin(t * 6) }
      : i === 6 ? { arme: { l: 'inhueften' }, hand: { r: { ziel: sgn.clone().add(new V(-0.36, 0.06 + 0.2 * (1 - weich(tZ, tZ + 0.14, t)), 0.05)), vor: true, form: 'offen' } }, schaut: cam, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.07 * Math.sin(t * 3.4) }
      : { arme: t < plan.an('Löschst') ? { l: 'inhueften', r: 'haeltauf' } : { l: 'haeltauf', r: 'zeigthoch' }, schaut: cam, sprechen: red, gesicht: t > tF + 0.25 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: t < plan.an('Löschst') ? 'gross' : 'halb', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.1 * Math.sin(t * 4.2), neigung: 0.05 * Math.sin(t * 2.1), stoss: 0.15 * Math.sin(t * 8),
        vorne: (c, Sk) => { const [x, y0] = Sk.kopf, y = y0 > 0 ? -y0 : y0; if (t < tF + 0.1) return; c.save(); c.translate(x + 0.1, y + 0.44); c.beginPath(); c.roundRect(-0.045, -0.055, 0.09, 0.1, 0.02); c.fillStyle = '#ffc21c'; c.fill(); c.lineWidth = 0.02; c.strokeStyle = '#15161c'; c.stroke(); c.restore(); } };
    if (i === 6) kal.g.position.set(10.35, 0.07, -6.75); kal.zeige({ sichtbar: i >= 2, haltung: 'steht', beine: 'breit', nass: 0.15, ...pose }, cam, t);
    if (i === 7) { const k = kal.kopfpunkt(); gl.g.position.set(k.x + 0.03, k.y - 0.12, k.z + 0.12); gl.g.updateMatrixWorld(); gl.zeige(t, cam); gl.g.visible = t > tF - 0.05 && t < tF + 0.7; } else gl.g.visible = false;
    a.zeige({ licht: 0 }, t); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [tag(plan)];
