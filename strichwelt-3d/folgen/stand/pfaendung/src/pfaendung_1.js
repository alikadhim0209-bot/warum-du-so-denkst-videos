// Teil 1: Zettel an der Tuer, bar bezahlt, Warteschleife (Einstellung 1 bis 8)
import * as H from './pfaendung_hilfe.js';
const { V, klemm, weich, stoss, misch, Kamera, schnitte, EY, ZT } = H, si = Math.sin, NP = new V(1.55, EY + 1.3, ZT);
function tuer(R, plan, S) {
  const o = H.haus(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), w = H.walter(li), d = H.direktor(li), z = H.zettel1(), a = (q, n) => plan.an(q, n); sc.add(w.g, d.g, z); z.position.copy(NP); z.rotation.y = Math.PI;
  const tB = a('Dabei') - 0.06, tC = a('Stell dir vor') - 0.12, tD = a('Und dann klebt') - 0.1, tBar = a('bar') - 0.15, tKo = a('Komplett') - 0.1, tZ = a('Zwangsversteigerung') - 0.05, E = S.bis, tCent = a('keinen Cent');
  const B = new H.Bau(o.W); for (let i = 0; i < 5; i++) B.kasten('farbe', [0.86, 0.17, 0.64], [-0.9 + i * 0.89, 0.085, 10.4], { c: i % 2 ? 0xd9d2c6 : 0xcac3b8 }); sc.add(B.fertig());
  const sg = new H.THREE.Group(), SB = new H.Bau(o.W); SB.stange('farbe', 0.035, [0, 0, 0], [0, 1.35, 0], { c: 0xfbf6ea }); sg.add(SB.fertig()); const st = H.schild(1.0, 0.5, 'VERKAUFT', '#d8241c', '#ffffff', { rand: '#ffffff', k: 0.6 }); st.position.set(0, 1.25, 0.05); sg.add(st); sg.position.set(2.2, 0, 11.9); sg.rotation.y = Math.PI + 0.12; sc.add(sg);
  const tasse = new H.Ding({ was: 'tasse' }, { licht: li }); sc.add(tasse.g);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [1.55, 1.66, 13.1], [1.55, 1.52, 18.9], 46], [tB, [1.55, 1.64, 13.6], [1.55, 1.54, 18.9], 46]]],
      [tB, [[tB, [2.05, 1.72, 16.0], [2.2, 1.56, 18.3], 46], [tC, [2.2, 1.72, 16.25], [2.2, 1.58, 18.3], 46]]],
      [tC, [[tC, [0.2, 1.0, 5.2], [1.5, 2.0, 14], 58], [tD, [0.9, 1.05, 6.3], [1.5, 1.75, 14], 58]]],
      [tD, [[tD, [1.2, 1.75, 15.0], [1.78, 1.62, 18.9], 44], [E, [1.6, 1.72, 16.15], [1.8, 1.64, 18.9], 42]]],
    ], t);
    d.g.visible = i === 0; z.visible = i !== 2; sg.visible = i === 2; tasse.g.visible = false; const A = 1e-9;
    if (i === 0) { // er klopft den Zettel fest, Walter steht mit der Tasse daneben
      w.g.position.set(2.32, EY, 18.35); d.g.position.set(0.8, EY, 18.35); const kl = Math.abs(si(t * 8.5)) * (1 - weich(1.2, 1.5, t)), h = new V(1.3, NP.y + 0.1 - 0.16 * kl, ZT - 0.05), h2 = new V(1.34, NP.y - 0.17, ZT - 0.05);
      d.zeige({ koerper: -0.35, schaut: t < 1.15 ? [1.5, 1.6, 14.6] : cam, gesicht: { augen: t < 1.15 ? 'halb' : 'zu', brauen: 'hoch', mund: 'grinsen' }, hand: { l: { ziel: h, form: 'offen', vor: true }, r: { ziel: [0.3, 0.72 + 0.02 * si(t * 4)], form: 'faust' } }, stoss: 0.04 * kl, kopfneig: 0.03 * si(t * 6) }, cam, t);
      w.zeige({ koerper: 0.2, schaut: [1.3, 1.6, 15.6], gesicht: { augen: 'weit', brauen: 'hoch', mund: t < 0.9 ? 'o' : 'offen' }, haelt: { l: 'tasse' }, hand: { l: { ziel: [-0.2, 0.86 + 0.012 * si(t * 9)], form: 'faust', vor: true }, r: { ziel: [misch(0.34, 0.42, weich(0.2, 0.7, t)), misch(0.7, 1.0, weich(0.2, 0.7, t))], form: 'offen' } }, stoss: 0.06 * Math.exp(-t * 4) * si(t * 20) }, cam, t);
    } else if (i === 1) { // Blick zu uns: keinen Cent
      w.g.position.set(2.2, EY, 18.3); const u = weich(tB + 0.25, tB + 0.6, t), c = weich(tCent - 0.1, tCent + 0.15, t);
      w.zeige({ koerper: 0.05, schaut: cam, kopfneig: 0.08 * si((t - tB) * 2.6), gesicht: { augen: c > 0.5 ? 'weit' : 'halb', brauen: 'skeptisch', mund: 'schief' }, haelt: { l: 'tasse' }, hand: { l: { ziel: [-0.3, 0.84 + 0.01 * si(t * 5)], form: 'faust', vor: true }, r: { ziel: [misch(0.34, 0.44, u), misch(0.75, 1.02, u) + 0.03 * c * si(t * 11)], form: 'offen', vor: true } }, versatz: [0, 0.02 * c * Math.abs(si(t * 9))] }, cam, t);
    } else if (i === 2) { // Du: Haus bar bezahlt, Geld und Schluessel zu uns
      w.g.position.set(1.0, 0.17, 10.4); const b = weich(tBar - 0.3, tBar, t), k = weich(tKo, tKo + 0.2, t), hu = 0.07 * k * Math.abs(si((t - tKo) * 8));
      w.zeige({ koerper: 0, schaut: cam, versatz: [0, hu], gesicht: { augen: k > 0.5 ? 'strahlend' : 'offen', brauen: 'hoch', mund: 'grinsen' }, haelt: { l: 'geldfaecher', r: 'schluessel' }, hand: { l: { ziel: [misch(-0.34, -0.42, b), misch(0.78, 1.18, b) + 0.02 * si(t * 6)], form: 'faust', vor: true }, r: { ziel: [misch(0.34, 0.5, k), misch(0.74, 1.42, k) + 0.03 * si(t * 12) * k], form: 'faust', vor: true } } }, cam, t);
    } else { // der Zettel, Walter beugt sich hin, die Tasse faellt
      const s = t - tZ, u = weich(tD, tD + 0.9, t); w.g.position.set(2.32, EY, 18.5); const f = s > 0;
      w.zeige({ koerper: 0.25, schaut: f && s > 0.9 ? cam : [1.0, 1.6, 16.4], neigung: 0.1 * u - 0.1 * weich(0, 0.15, s), stoss: f ? 0.14 * Math.exp(-s * 5) * Math.cos(s * 18) : 0, gesicht: f ? { augen: 'weit', brauen: 'hoch', mund: 'schrei' } : { augen: 'halb', brauen: 'skeptisch', mund: 'schief' }, haelt: f ? null : { l: 'tasse' }, hand: { l: { ziel: [-0.28, 0.9], form: f ? 'offen' : 'faust', vor: true }, r: { ziel: [misch(0.34, 0.36, u), misch(0.74, 0.88, u)], form: f ? 'offen' : 'faust', vor: true } } }, cam, t);
      if (f) { tasse.g.position.set(2.6, EY + 0.9 - 4.2 * s * s + 0.3 * s, 18.2); tasse.zeige({ dreh: -s * 5, sichtbar: s < 0.5 }, cam, t); }
    }
    o.zeige(t, cam);
  } };
}
function stube(art, von, bis) { return (R, plan, S) => {
  const o = H.stube(R, art === 1 ? 'tag' : art === 2 ? 'abend' : 'nacht'), cam = new Kamera(46), li = H.licht(o, art === 1 ? {} : art === 2 ? { ton: '#ffeeda' } : { ton: '#dfe2ff' }), w = H.walter(li), n = new H.Noten(o.scene, 7, art === 3 ? 0.28 : 0.2), a = (q, k) => plan.an(q, k), A = S.ab, E = S.bis; o.scene.add(w.g); w.g.position.set(-0.6, 0.02, H.SOFAKANTE);
  const tIch = a('Ich habe'), tBw = a('Bitte warten', 2), tDi = a('Diese Musik'), OHR = { ziel: [0.37, 1.16], form: 'faust', vor: true, ellbogen: 1 };
  const F = art === 1 ? [[A, [0.25, 1.35, 2.2], [-0.5, 1.12, -1.1], 44], [E, [0.0, 1.35, 1.75], [-0.55, 1.12, -1.1], 44]] : art === 2 ? [[A, [-1.2, 1.45, 1.35], [-0.56, 1.16, -1.1], 48], [E, [-1.0, 1.43, 1.1], [-0.58, 1.16, -1.1], 48]] : [[A, [0.7, 1.6, 3.2], [-0.4, 1.2, -1.6], 47], [E, [0.3, 1.5, 2.5], [-0.5, 1.2, -1.6], 47]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[A, F]], t); o.kalender(t); const s = t - A;
    if (art === 1) { const sp = H.redet(plan, t, tIch, plan.ende('Kredit', 1)); w.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: 0.1, schaut: cam, gesicht: { augen: 'offen', brauen: t > tIch ? 'wuetend' : 'hoch', mund: 'offen' }, sprechen: sp, haelt: { r: 'telefon' }, arme: { r: 'telefoniert', l: 'schoss' }, hand: { l: { ziel: [-0.48, 0.84 + (t > tIch ? 0.08 * si((t - tIch) * 9) : 0)], form: t > tIch ? 'finger' : 'offen', vor: true } }, kopfneig: 0.03 * si(t * 5) }, cam, t); n.zeige(t, cam, null); }
    else if (art === 2) { const g = weich(tBw, tBw + 0.25, t); w.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: -0.05, schaut: g > 0.5 ? cam : [-0.2, 1.3, 0.5], gesicht: g > 0.5 ? { augen: 'muede', brauen: 'traurig', mund: 'wellig' } : { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, haelt: { r: 'telefon' }, arme: { r: 'telefoniert', l: 'schoss' }, hand: { l: { ziel: [misch(-0.3, -0.36, g), misch(0.95, 0.62, g) + 0.03 * si(t * 8) * (1 - g)], form: 'offen', vor: true } }, kopfneig: 0.12 * g + 0.02 * si(t * 3), stoss: -0.14 * g }, cam, t); n.zeige(t, cam, w.g.position.clone().add(new V(0.36, 1.32, 0.2)), { t0: tBw + 0.35, hoch: 0.5, weit: 0.25, takt: 0.3 }); }
    else { const q = (t - tDi) * 4.6; w.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: 0.12 * si(q / 2), gier: 0.3 * si(q / 2), gesicht: { augen: 'zu', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.16 * si(q / 2), haelt: { r: 'telefon' }, arme: { r: 'telefoniert', l: 'schoss' }, hand: { l: { ziel: [-0.5 + 0.12 * si(q / 2), 1.12 + 0.12 * si(q)], form: 'finger', vor: true } }, stoss: 0.03 * si(q) }, cam, t); n.zeige(t, cam, w.g.position.clone().add(new V(0.38, 1.3, 0.25)), { takt: 0.46, hoch: 1.0, weit: 0.55 }); }
    o.zeige(t, cam);
  } };
}; }
function warten(R, plan, S) { // Filialleiter am Schreibtisch drueckt die Warteschleife
  const o = H.halle(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), d = H.direktor(li), tt = H.tischtelefon(o.W), n = new H.Noten(sc, 8), A = S.ab, E = S.bis, tW = plan.an('warten', 1) + 0.15, tM = plan.an('Musik', 1); sc.add(d.g, tt); tt.position.set(0.12, 0.77, 0.4); d.g.position.set(0.6, 0.02, -0.36);
  return { scene: sc, look: o.look, cam, zeige(t) {
    schnitte(cam, [[A, [[A, [0.15, 1.5, 3.1], [0.55, 1.28, -0.3], 44], [E, [0.3, 1.45, 2.55], [0.52, 1.28, -0.3], 44]]]], t); const u = weich(tW - 0.25, tW, t) * (1 - weich(tW + 0.25, tW + 0.5, t)), l = weich(tM - 0.15, tM + 0.2, t);
    d.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: -0.1, schaut: l > 0.5 ? cam : undefined, gier: l > 0.5 ? undefined : -0.3, gesicht: { augen: l > 0.5 ? 'zu' : 'halb', brauen: 'hoch', mund: 'grinsen' }, sprechen: H.redet(plan, t, plan.an('Bitte warten', 1), plan.ende('warten', 1)), haelt: { r: l > 0.3 ? 'tasse' : 'hoerer' }, arme: { r: 'telefoniert', l: 'schoss' }, hand: { ...(l > 0.3 ? { r: { ziel: [0.4, 1.0 + 0.03 * si(t * 3)], form: 'faust', vor: true } } : {}), l: { ziel: new V(misch(0.3, 0.2, u), misch(0.84, 0.87, u) - 0.02 * u, 0.42), form: 'finger', vor: true } }, kopfneig: 0.08 * l * si(t * 4.6) }, cam, t);
    n.zeige(t, cam, tt.position.clone().add(new V(-0.04, 0.16, 0.1)), { t0: tW + 0.1, takt: 0.2, hoch: 0.85, weit: -0.3 }); o.zeige(t, cam);
  } };
}
export const teil1 = (plan) => { const a = (q, n) => plan.an(q, n); return [
  { id: 'tuer', ab: 0, bau: tuer }, { id: 'anruf1', ab: a('Walter ruft an') - 0.12, bau: stube(1) }, { id: 'warten', ab: a('Bitte warten', 1) - 0.12, bau: warten }, { id: 'anruf2', ab: a('Er ruft wieder') - 0.1, bau: stube(2) }, { id: 'anruf3', ab: a('Diese Musik') - 0.1, bau: stube(3) }]; };
