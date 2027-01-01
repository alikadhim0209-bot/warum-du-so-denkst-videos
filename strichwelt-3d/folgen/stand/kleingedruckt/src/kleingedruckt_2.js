// Folge "kleingedruckt", Teil 2: Briefkasten, Poststelle, Karte, zwei Jahre, Rauswurf, Rechnungen (Einstellungen 10 bis 17)
import * as H from './kleingedruckt_hilfe.js';
import { THREE, V, PI, klemm, weich, stoss, misch, Kamera, schnitte, effekt, punkt, PB, PH, TH, SH, KX, KZ, KB } from './kleingedruckt_hilfe.js';

// ---------- 10: Anton schickt es zurueck ----------
const post = (plan) => ({ id: 'post', ab: plan.an('Dann', 1) - 0.08, bau(R, plan, S) {
  const o = H.strasse(R), cam = new Kamera(44), an = H.anton(), um = H.umschlag(), tZ = plan.an('zurück'); o.scene.add(an.g, um); o.tuer(0);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [0.3, 1.7, 6.2], [1.0, 1.45, 0.4], 44], [S.bis, [1.0, 1.55, 4.5], [1.45, 1.2, 0.5], 44]]]], t);
    const geh = weich(S.ab - 0.4, S.ab + 0.55, t), x = misch(KX - 1.7, KX - 0.66, geh), u = weich(tZ - 0.25, tZ + 0.3, t), rein = weich(tZ + 0.15, tZ + 0.5, t); an.g.position.set(x, 0, KZ + 0.5);
    um.position.set(misch(x + 0.48, KX, u), misch(1.02, 1.23, u) + 0.03 * Math.sin(t * 6) * (1 - u), misch(KZ + 0.58, KZ + 0.3, u) - 0.36 * rein); um.rotation.set(-1.35 * u, 0, -0.1 * (1 - u)); um.visible = rein < 0.98; um.updateMatrixWorld(true); const los = weich(tZ + 0.4, tZ + 0.65, t), h = punkt(um, -0.12, -0.05, 0.0); h.z = Math.max(h.z, KZ + 0.22); h.lerp(new V(x + 0.42, 0.72, KZ + 0.5), los);
    an.zeige({ haltung: geh < 0.98 ? 'geht' : 'steht', laufphase: x / 0.96, richtung: geh < 0.9 ? 0.6 : 0.2, hand: { r: { ziel: h, form: los > 0.5 ? 'daumen' : 'faust', vor: true, ellbogen: -1 }, l: [-0.44, 0.8 + 0.04 * Math.sin(t * 5)] }, schaut: t > tZ + 0.2 || t < S.ab + 0.7 ? cam : um, gesicht: { augen: t > tZ + 0.3 ? 'strahlend' : 'offen', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
  } };
} });

// ---------- 11, 12: die Poststelle, Zack Zack Zack ----------
const zack = (plan) => ({ id: 'zack', ab: plan.an('In der Bank') - 0.1, bau(R, plan, S) {
  const o = H.poststelle(R), cam = new Kamera(44), st = H.stempler(), sp = H.stempel(o.W, 1.05); const Z = [1, 2, 3].map((n) => plan.an('Zack', n) + 0.12), tS = plan.an('stempelt') + 0.15, tE = plan.an('einer') + 0.15, tO = plan.an('Ohne') - 0.06, tH = plan.an('hinzusehen') + 0.3, ZE = [S.ab + 0.25, tS, tE, ...Z, tH];
  const B = ['ANTRAG', 'BRIEF', 'WICHTIG!', 'ANTRAG', 'ACHTUNG!', null, 'BITTE LESEN!'].map((s, i) => { const g = new THREE.Group(), m = s ? H.rechnung(s, ['#2f6fc0', '#d8241c', '#12835a', '#7a4fc0'][i % 4], PB, PH) : H.vertrag({ art: 'neu' }), a = H.abdruck(); a.position.set(0.1, H.ZEILE.stempel, 0.003); g.add(m, a); g.userData.a = a; o.scene.add(g); return g; });
  const re = effekt.scheine({ ort: [0, 1.8, -1.6], breite: 4.5, hoehe: 3, tiefe: 0.9, n: 46, fall: 0.8, sorte: 'brief' }), stb = Z.map((z) => effekt.staub({ ort: [0.1, SH + 0.06, 0.25], t0: z, n: 7, groesse: 0.2 })); o.scene.add(st.g, sp, re.g, ...stb.map((e) => e.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const zs = Z.reduce((a, z) => a + stoss(t, z, 0.3, 10), 0), i = schnitte(cam, [[S.ab, [[S.ab, [1.5, 2.75, 4.5], [0.1, 1.35, -0.6], 48], [Z[0] - 0.14, [0.45, 2.05, 3.5], [0, 1.42, -0.6], 48]]],
      [Z[0] - 0.14, [[Z[0] - 0.14, [-0.35, 1.45, 1.6], [0.03, 1.02, 0.0], 42], [tO, [-0.22, 1.42, 1.45], [0.03, 1.03, 0.0], 42], [tO + 0.7, [0.1, 1.42, 1.0], [0.0, 1.27, -0.6], 42], [S.bis, [0.12, 1.42, 0.9], [0.0, 1.29, -0.6], 42]], { schlag: 0.45 * zs }]], t);
    let k = 0; while (k < ZE.length - 1 && t > (ZE[k] + Math.min(ZE[k] + 0.55, (ZE[k] + ZE[k + 1]) / 2 + 0.1)) / 2 + 0.05) k++;
    const grund = (m, x) => { m.rotation.set(-1.12, 0, 0.05 + x * 0.25); m.position.set(x, SH + 0.17 + 0.02 * Math.abs(x), 0.05); m.updateMatrixWorld(true); };
    B.forEach((m, j) => { const t0 = j ? ZE[j - 1] + 0.16 : -9, t1 = ZE[j] + 0.16, rein = weich(t0, t0 + 0.2, t), raus = j === B.length - 1 ? 0 : weich(t1, t1 + 0.2, t); m.visible = rein > 0 && raus < 1; grund(m, -0.75 * (1 - rein) + 0.8 * raus); m.userData.a.visible = t >= ZE[j]; });
    const ref = new THREE.Object3D(); grund(ref, 0); const u = H.takt(t, ZE, 0.2), a = ref.localToWorld(new V(0.1, H.ZEILE.stempel, 0)), n = new V(0, 0, 1).transformDirection(ref.matrixWorld); sp.position.copy(a).addScaledVector(n, 0.2 * u + 0.004); sp.quaternion.setFromUnitVectors(new V(0, 1, 0), n); sp.updateMatrixWorld(true);
    const at = Math.sin((t - tO) * 2.4); st.g.position.set(0, 0, -0.66); st.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, hand: { r: { ziel: sp.localToWorld(new V(0, 0.19, 0.03)), form: 'faust', vor: true }, l: { ziel: new V(-0.42, SH + 0.05, -0.38 + 0.02 * Math.sin(t * 6)), form: 'offen', vor: true } }, gesicht: { augen: 'zu', brauen: 'normal', mund: at > 0 ? 'o' : 'klein' }, kopfneig: -0.14 + 0.06 * Math.sin(t * 2), nick: 0.08 + 0.05 * at }, cam, t);
    re.g.visible = i === 0; re.zeige(t, cam); for (const e of stb) e.zeige(t, cam);
  } };
} });

// ---------- 13, 14: die Karte, zwei Jahre ----------
const jahre = (plan) => ({ id: 'jahre', ab: plan.an('Und Anton') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R, { bild: false }), W = o.W, cam = new Kamera(44), an = H.anton(), ka = H.karte(), ta = H.tasse(W), j1 = H.jahr(1), j2 = H.jahr(2), B = o.B(); H.griffel(ka, KB, 0.0, [-1, 1], 0.9);
  const tK = plan.an('Karte', 1), tZ = plan.an('Zwei Jahre') - 0.08, tJ = plan.an('geht') + 0.05, Zr = -1.94, CX = 0.58, CY = 1.78; for (const [x, z, b, h, c] of [[0.62, -0.1, 0.34, 0.24, 0xc98a4a], [0.66, -0.12, 0.26, 0.18, 0xe2574a], [-0.72, -0.1, 0.3, 0.3, 0x3f7fc4]]) { const y = TH + (c === 0xe2574a ? 0.24 : 0) + h / 2; B.kasten('farbe', [b, h, 0.24], [x, y, z], { c }); B.kasten('farbe', [0.05, h + 0.004, 0.244], [x, y, z], { c: 0xfff4df }); B.kasten('farbe', [b + 0.004, 0.05, 0.244], [x, y, z], { c: 0xfff4df }); } const pk = B.fertig(); B.kasten('farbe', [0.78, 0.9, 0.03], [CX, CY, Zr - 0.02], { c: 0x8a4a2a }); o.scene.add(an.g, ka, ta, j1, j2, pk, B.fertig()); ta.position.set(0.24, TH, 0.1);
  const gl = effekt.glanz({ ort: [0.13, 1.22, 0.1], t0: tK, dauer: 0.7, groesse: 0.14 }); o.scene.add(gl.g); j2.position.set(CX, CY, Zr + 0.005);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [0.06, 1.42, 1.55], [0, 1.16, -0.3], 42], [tZ, [0.0, 1.38, 1.25], [0, 1.16, -0.3], 42]]],
      [tZ, [[tZ, [-0.35, 1.7, 2.5], [0.14, 1.28, -0.8], 46], [S.bis, [0.02, 1.62, 2.2], [0.16, 1.28, -0.8], 46]]]], t);
    pk.visible = ta.visible = i === 1; const P = { haltung: 'sitzt', sitzhoehe: 0.66 };
    if (i === 0) { const u = weich(S.ab - 0.1, S.ab + 0.5, t); an.g.position.set(0, 0, -0.62); ka.scale.setScalar(1); ka.position.set(0, misch(0.8, 1.13, u) + 0.008 * Math.sin(t * 4), misch(-0.35, 0.02, u)); ka.rotation.set(-0.08, 0.06 * Math.sin(t * 3), 0.05 * Math.sin(t * 2.6)); ka.updateMatrixWorld(true); an.zeige({ ...P, hand: { l: { ziel: punkt(ka, -KB / 2, 0, 0), form: 'faust', vor: true }, r: { ziel: punkt(ka, KB / 2, 0, 0), form: 'faust', vor: true } }, schaut: cam, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 2.8) }, cam, t); }
    else { an.g.position.set(-0.24, 0, -0.62); ka.scale.setScalar(0.6); ka.position.set(-0.28, TH + 0.075, 0.2); ka.rotation.set(-0.25, 0.1, 0); const zu = t > plan.an('gut') - 0.1; an.zeige({ ...P, hand: { r: { ziel: [0.5, 0.98 + 0.02 * Math.sin(t * 4)], form: 'daumen' }, l: { ziel: [-0.42, 0.92], form: 'faust' } }, schaut: zu ? cam : undefined, gesicht: { augen: zu ? 'offen' : 'strahlend', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.09 * Math.sin(t * 5), stoss: 0.07 * Math.sin(t * 10) }, cam, t); }
    ka.children.slice(1).forEach((q) => { q.visible = i === 0; }); const s = Math.max(0, t - tJ); j1.visible = s < 1.2; j1.position.set(CX - 1.5 * s * s - 0.3 * s, CY + 0.5 * s - 0.7 * s * s, Zr + 0.02 + 1.1 * s); j1.rotation.set(-1.1 * s, 0.9 * s, 2.0 * s); gl.zeige(t, cam);
  } };
} });

// ---------- 15 bis 17: Rauswurf und Rechnungen ----------
const raus = (plan) => ({ id: 'raus', ab: plan.an('Dann wirft') - 0.08, bau(R, plan, S) {
  const o = H.strasse(R), cam = new Kamera(44), an = H.anton(), di = H.direktor(), tW = plan.an('wirft') + 0.05, tL = tW + 0.72, tU = plan.an('Und sie') - 0.08, tR = ['Zinsen', 'Gebühren', 'Strafe'].map((w, k) => plan.an(w, k < 2 ? 2 : 1) - 0.02), tF = plan.an('Fünfundvierzigtausend') - 0.1, tB = plan.an('Rubel') ;
  const re = ['ZINSEN', 'GEBÜHREN', 'STRAFE'].map((s, k) => { const m = H.rechnung(s, '#d8241c', 0.66, 0.44); H.griffel(m, 0.66, -0.04, [-1, 1], 1.3); return m; }), gr = H.rechnung(['45.000', 'RUBEL'], '#d8241c', 0.86, 0.62, 1900); H.griffel(gr, 0.86, -0.1, [-1, 1], 1.4); const st = effekt.staub({ ort: [0.42, 0.06, 2.1], t0: tL, n: 16, groesse: 0.7 }); o.scene.add(an.g, di.g, ...re, gr, st.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const sb = tR.reduce((a, z) => a + stoss(t, z + 0.1, 0.35, 8), 0);
    const i = schnitte(cam, [[S.ab, [[S.ab, [-0.75, 0.55, 6.1], [0.1, 1.25, 0], 46], [tU, [-0.3, 0.5, 6.0], [0.16, 1.0, 0], 46]], { schlag: 0.7 * stoss(t, tL, 0.5, 8) }],
      [tU, [[tU, [-0.2, 1.45, 5.7], [0.16, 0.98, 1.5], 42], [tF, [0.12, 1.4, 5.0], [0.16, 0.98, 1.5], 42]], { schlag: 0.4 * sb }],
      [tF, [[tF, [0.12, 1.5, 4.55], [0.06, 0.93, 1.6], 42], [S.bis, [0.0, 1.46, 4.3], [0.05, 0.92, 1.6], 42]]]], t, { wackeln: 0.004, boden: 0.08 });
    o.tuer(weich(tW - 0.12, tW + 0.12, t)); st.zeige(t, cam);
    if (i === 0) {
      const u = klemm((t - tW) / (tL - tW)), da = t >= tL; an.g.position.set(misch(0.32, 0.42, u) + 0.3 * u * (1 - u), da ? 0 : misch(0.3, 0.0, u) + 1.9 * u * (1 - u), misch(-0.25, 2.1, u)); an.zeige({ haltung: da ? 'sitztboden' : 'fliegt', arme: da ? 'kratztkopf' : 'haendehoch', dreh: da ? 0 : misch(-1.25, -0.6, u), schaut: cam, gesicht: da ? { augen: 'tot', brauen: 'hoch', mund: 'wellig' } : 'panik', stoss: da ? -0.5 * Math.exp(-(t - tL) * 6) : 0.2, kopfneig: da ? 0.15 * Math.sin((t - tL) * 9) * Math.exp(-(t - tL) * 2) : 0 }, cam, t);
      di.g.position.set(-0.4, 0.06, -0.3); const w = weich(tL - 0.05, tL + 0.3, t), kl = w > 0.95 ? 0.05 * Math.sin(t * 16) : 0, st2 = weich(tW - 0.02, tW + 0.14, t); di.zeige({ haltung: 'steht', hand: { l: { ziel: [misch(misch(0.1, 0.5, st2), -0.1, w) + kl, misch(misch(0.9, 1.0, st2), 0.86, w)], form: 'offen', vor: true }, r: { ziel: [misch(misch(0.3, 0.64, st2), 0.1, w) - kl, misch(misch(0.95, 1.08, st2), 0.84, w)], form: 'offen', vor: true } }, schaut: an.g, gesicht: { augen: 'halb', brauen: 'streng', mund: w > 0.9 ? 'grinsen' : 'zaehne' } }, cam, t); for (const m of [...re, gr]) m.visible = false; return;
    }
    gr.visible = i === 2; re.forEach((m, k) => { const u = weich(tR[k] - 0.16, tR[k] + 0.08, t); m.visible = i === 1 && u > 0; m.position.set(-0.2 + 0.02 * k, misch(0.35, 0.9 - 0.012 * k, u), 1.62 + 0.02 * k + 0.25 * Math.sin(PI * u)); m.rotation.set(-0.05, 0, [0.04, -0.04, 0.03][k] + 0.05 * stoss(t, tR[k] + 0.08, 0.5, 5)); m.updateMatrixWorld(true); });
    if (i === 1) { const k = tR.filter((z) => t > z - 0.02).length, m = re[Math.max(0, k - 1)], hat = k > 0; di.g.position.set(-0.2, 0, 1.5); di.zeige({ haltung: 'steht', arme: hat ? undefined : { r: 'haeltauf', l: 'inhueften' }, hand: hat ? { l: { ziel: punkt(m, -0.33, -0.04, 0), form: 'faust', vor: true }, r: { ziel: punkt(m, 0.33, -0.04, 0), form: 'faust', vor: true } } : undefined, schaut: an.g, gesicht: { augen: hat ? 'wuetend' : 'halb', brauen: hat ? 'wuetend' : 'frech', mund: hat ? 'offen' : 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 3) + 0.06 * sb }, cam, t);
      an.g.position.set(0.58, 0, 1.8); an.zeige({ haltung: 'sitztboden', hand: { l: { ziel: [-0.42, 0.06], form: 'offen' }, r: { ziel: [0.42, 0.06], form: 'offen' } }, schaut: m.visible ? m : di.g, gesicht: { augen: k ? 'weit' : 'gross', brauen: 'traurig', mund: k > 1 ? 'staunen' : 'klein' }, stoss: -0.14 * k + 0.25 * sb, schweiss: k / 3, traenen: 0 }, cam, t); return; }
    const u = weich(tF - 0.05, tF + 0.3, t); gr.position.set(0, misch(0.5, 0.9, u) + 0.006 * Math.sin(t * 5), misch(1.55, 1.85, u)); gr.rotation.set(-0.05, 0, 0.02 * Math.sin(t * 2.3)); gr.updateMatrixWorld(true); di.g.position.set(-0.05, 0, 1.5); di.zeige({ haltung: 'steht', hand: { l: { ziel: punkt(gr, -0.43, -0.1, 0), form: 'faust', vor: true }, r: { ziel: punkt(gr, 0.43, -0.1, 0), form: 'faust', vor: true } }, schaut: cam, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.6) }, cam, t);
    const g = weich(tB - 0.25, tB + 0.1, t); an.g.position.set(misch(1.3, 0.56, g), -0.2, 1.3); an.zeige({ haltung: 'steht', schaut: gr, gesicht: 'schreck', kopfneig: -0.12, sichtbar: g > 0 }, cam, t);
  } };
} });
export const teil2 = (plan) => [post(plan), zack(plan), jahre(plan), raus(plan)];
