// Notizbuch, "ninety", Flug ueber die Siedlung, Landung im eigenen Stand, Schwelle hinter Schwelle: EINE Fahrt von 9,5 s
import { Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { vorstadt, verkaufsstand } from './orte_aussen.js';
import { zeichne, teile } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { huegel } from './schwelle_5.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import * as BW from './schwelle_b.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, limo, licht, stoss } from './schwelle_hilfe.js';

export const XF = -30, XS = 60, ZS = 4.7, SONNE = { az: 17, el: 8, vorn: 0.55 };
const FARBEN = [0xf6f6f2, 0x3f7fc0, 0xf2c43a, 0xf6f6f2, 0x3f9a5a, 0xe0483a, 0xf6f6f2, 0x3f7fc0];

const flug = (plan) => ({ id: 'flug', ab: plan.ende('drop') + 0.1, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const st = 'morgen', az = (SONNE.az * Math.PI) / 180, o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: true, schatten: 40, sonne: [Math.cos(az) * 10, 3.6, Math.sin(az) * 10] }), P = o.punkte, cam = new Kamera(50), li = licht(o, st, { ton: '#fff0e2', rand: '#ffd08a' }), sonne = BW.sonnenscheibe(o, SONNE); BW.fuell(o, [-1, 0.9, -0.5]);
  const T5 = plan.an('fifty', 2) - 0.03, tL = plan.an('leave') - 0.06, tH = plan.an('And here'), tN = plan.an('ninety', 2), tI = plan.an('This time') - 0.2, tB = plan.an('flying', 2) + 0.14, tHm = tB + 0.3, tP = tHm + 0.18, tE = plan.an("And that's"), tV = plan.an('speed bump') + 0.12, tW = plan.an('bump') + 0.06;
  fernwelt(o, { ort: 'vorstadt' }); const L0 = leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, sperre: [[XF - 3, XF + 38, 3, 9], [XF - 2, XF + 6, -8, 0], [XS - 5, XS + 8, 2, 9], [-130, 130, -4, 4]] }); L0.reaktion?.(tB, [XS, 0, ZS]);
  // Baeume, die der Kamera oder dem Wagen im Weg stehen
  o.wald[0].aus.push([54, 61, 3, 8], [-21, -10, 3, 8], [6, 12, 3, 8], [-31, -23, -8, -3]);
  P.tonnen.forEach((k) => k.zeige(false)); P.zwerge.forEach((k) => k.zeige(false)); P.schwellen.forEach((q) => q.hoch(0));
  const HG = huegel(o), H2 = huegel(o), L = limo(o, BRILLE, li, { zwerg: true, orgel: true }); HG.g.position.set(XF, 0, 0); H2.g.position.set(XS + 7, 0, 0);
  // Bahn des Wagens
  const DT = tB - tI, weg = (t) => { const q = klemm((t - tI) / DT); return q * (0.74 + 0.26 * q); }, HOCH = 11.4;
  const ort = (t) => { if (t < tI) return new V(XF - 1.2 - 33 * (tI - t), 0.02, 1.5); const u = weg(t), v = klemm((t - tI) / DT) ** 1.42; return new V(XF - 1.2 + (XS - XF + 0.6) * u, 0.05 + 4 * HOCH * v * (1 - v) + 0.7 * v, 1.5 + (ZS - 1.9) * weich(0, 0.45, u)); };
  // Briefkaesten in Reih und Glied, dahinter die Nachbarn mit der Tasse
  const MB = [6.5, 10, 13.5, 17, 20.5, 23.7, 30, 33.5], KA = Array.from({ length: 8 }, (_, i) => { const b = H.briefkasten(o.W, { c: FARBEN[i], nummer: 10 + i * 2 }); b.gruppe.position.set(XF + MB[i], 0.05, 4.65); b.gruppe.rotation.y = Math.PI; b.gruppe.scale.setScalar(1.3); o.scene.add(b.gruppe); return b; });
  const volk = ['kuchendame', 'nachbar1', 'nachbarin', 'nachbar4', 'nachbar6', 'nachbar3', 'toupetmann'].map((n, i) => { const f = new Figur(LOOKS[n], { licht: li }); f.g.position.set(XF + MB[i + (i > 5 ? 1 : 0)] + 1.2, 0.05, 6.2 + 0.5 * (i % 2)); o.scene.add(f.g); return f; });
  // Der Ruhige haelt das Notizbuch hoch
  const er = new Figur(RUHIGER, { licht: li }), blatt = H.malflaeche(1.04, 0.74, BW.notizseite(zeichne, teile), { px: 640, leucht: 0.32, doppel: true }); blatt.material.alphaTest = 0.5; o.scene.add(er.g, blatt); const QX = XF + 1.5, QZ = -3.75;
  // Stand, Truemmer
  const stand = verkaufsstand(o.W); stand.position.set(XS + 1.2, 0.05, ZS); stand.rotation.y = -Math.PI / 2; o.scene.add(stand);
  const RZ = H.rng(12), haufen = new THREE.Group(); for (let i = 0; i < 34; i++) { const k = H.briefkasten(o.W, { c: [0xf4f4f0, 0x3f7fc0, 0xe0483a, 0xf2c43a, 0x3f7a4a][i % 5], nummer: 2 + i }).kasten, a = RZ() * 6.28, r = 0.35 + 1.45 * Math.sqrt(RZ()); k.position.set(Math.cos(a) * r, 0.08 + Math.max(0, 0.95 - r * 0.58) * RZ() + 0.12 * RZ(), Math.sin(a) * r * 1.1); k.rotation.set(RZ() * 3, RZ() * 6, RZ() * 3); k.scale.setScalar(1.15); haufen.add(k); }
  for (let i = 0; i < 11; i++) haufen.add(H.mesh(new THREE.BoxGeometry(1.5, 0.05, 0.12), H.mat([0xb9773e, 0xe03a2e, 0xffffff][i % 3]), { p: [(RZ() - 0.5) * 2.6, 0.15 + RZ() * 0.55, (RZ() - 0.5) * 2.6], r: [RZ() * 1.2, RZ() * 6, (RZ() - 0.5) * 1.4] }));
  const tafel = H.tafel(2.7, 0.5, [["DALE'S MAILBOXES", 1]], { grund: '#fff6d8', farbe: '#c22a1e', rand: '#c22a1e', radius: 0.03 }); tafel.position.set(1.25, 1.35, 0.1); tafel.rotation.set(-0.12, -Math.PI / 2, 0.2, 'YXZ'); haufen.add(tafel); haufen.position.set(XS + 0.6, 0.05, ZS); o.scene.add(haufen);
  const krach = effekt.splitter({ ort: [XS + 1.2, 1.2, ZS], t0: tB - 0.06, n: 90, farben: ['#b9773e', '#d8101f', '#f4f4f0', '#3f7fc0'] }), wolke1 = effekt.staub({ ort: () => [XS + 0.2, 0.5, ZS - 0.9], t0: tB - 0.17, groesse: 3.4, dauer: 0.42 }), wolke2 = effekt.staub({ ort: () => [XS + 1.4, 1.0, ZS + 0.2], t0: tB - 0.13, groesse: 3.6, dauer: 0.9 }), post = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [XS + 1, 1.2, ZS], t0: tB - 0.05, n: 70, hoch: 5, weit: 4.5 });
  const qualm = effekt.reifenqualm({ quelle: [(t) => [ort(t).x - 1.6, 0, 2.3], (t) => [ort(t).x - 1.6, 0, 0.7]], t0: tH - 0.6, t1: tI - 0.03, art: 'dick', richtung: [-1, 0.2, 0], groesse: 1.5 }), stub = effekt.staub({ ort: () => [XF - 0.6, 0.1, 1.5], t0: tI, groesse: 1.9, dauer: 0.8 });
  const E = [krach, wolke1, wolke2, post, qualm, stub]; E.forEach((e) => o.scene.add(e.g));
  const fl = [0, 2, 4].map((i) => { const e = effekt.flamme({ ort: () => L.orgel.muendung(i).toArray(), richtung: [-1, 0.4, (i - 2) * 0.1], t0: tH - 1, t1: tB, laenge: 1.3, dicke: 0.18 }); o.scene.add(e.g); return e; });
  // was aus dem Wagen fliegt
  const kuchen = requisite('kuchen', { art: 'pie', text: ['MY', 'HERO'] }), zw = requisite('gartenzwerg', { gesicht: 'schreck' }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }), geld = Array.from({ length: 12 }, (_, i) => new H.Zeichnung({ was: i % 6 ? 'geldschein' : 'strafzettel' }, { licht: li })); o.scene.add(kuchen, zw, koffer); geld.forEach((q) => o.scene.add(q.g)); zw.scale.setScalar(1.3); kuchen.scale.setScalar(1.3);
  const raus = new Figur(BRILLE, { licht: li, schatten: false, bodenschatten: false }), dale = new Figur(VERKAEUFER, { licht: li }); o.scene.add(raus.g, dale.g);
  // Der Kombi rollt gegen die Sonne heran
  const kombi = new Fahrzeug('kombi', { schild: 'E=MC2', glasFront: 0.3, glasSeite: 0.25 }), fahrer = imWagen(kombi, RUHIGER, 'fahrer', { licht: li }), brief = new H.Zeichnung({ was: 'zettel', text: 'TO DALE', breit: 26, hoch: 16 }, { licht: li }); o.scene.add(kombi.g, brief.g); kombi.g.rotation.y = Math.PI; const XD = XS - 0.4, ZD = ZS - 0.75, xk = (t) => XD + 1.0 - 8.9 * (t - tV);
  // Schwellen ploppen bis zum Horizont
  const XP = (j) => XS + 14 + j * 8.5, TP = (j) => tW + j * 0.085, HS = Array.from({ length: 13 }, (_, j) => { const h = huegel(o); h.g.position.set(XP(j), 0, 0); return h; }), pl = HS.slice(0, 6).map((_, j) => { const e = effekt.staub({ ort: () => [XP(j), 0.1, 0], t0: TP(j), groesse: 1.6 }); o.scene.add(e.g); return e; });
  const q3 = (dx, y, z) => [XF + dx, y, z], beim = (dt, c, z, f) => { const p = ort(tI + dt); return [tI + dt, [p.x + c[0], p.y + c[1], c[2]], [p.x + z[0], p.y + z[1], p.z + z[2]], f]; };
  const FAHRT = [
    [S.ab, q3(10.2, 3.2, -0.7), q3(0.8, 1.05, -3.3), 47], [T5 + 1.0, q3(7.0, 1.75, -2.1), q3(1.0, 1.06, -3.45), 47], [tH - 0.1, q3(6.5, 1.6, -2.45), q3(0.6, 1.1, -3.0), 47],
    [tN, q3(7.7, 1.7, -3.0), q3(-5, 1.55, -0.2), 51], [tI, q3(9.8, 1.8, -3.7), q3(0, 1.9, 2.0), 55], beim(0.42, [5.4, -1.0, -4.8], [0.0, -0.4, 0.3], 59), beim(0.82, [1.9, -4.6, -5.8], [0.2, -2.3, 0.3], 60), beim(1.2, [-2.6, -5.0, -6.4], [0.3, -3.0, 0.2], 61),
    beim(1.62, [-6.8, 0.4, -5.4], [0.8, -0.6, -0.1], 60), beim(2.0, [-10.0, 2.7, -3.1], [1.3, -0.3, -0.7], 59), beim(2.38, [-10.4, 3.2, -1.3], [1.3, -0.5, -0.9], 57), beim(2.7, [-9.4, 2.6, -0.8], [0.8, -0.2, -0.4], 54), [tB + 0.28, q3(82.8, 2.4, -0.9), q3(90.2, 1.15, 3.7), 51],
    [tE + 0.02, q3(83.0, 2.5, -1.0), q3(91, 1.2, 3.2), 50], [tV + 0.05, q3(79.6, 4.3, -0.9), q3(91, 1.5, 2.6), 51], [tV + 0.65, q3(75.6, 8.6, 0.1), q3(98, 2.6, 2.2), 54], [S.bis, q3(70.5, 13.6, 0.6), q3(99, 5.0, 1.9), 56]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const p = ort(t), nach = t >= tB, luft = t >= tI && !nach, d = ort(t + 0.01).sub(ort(t - 0.01)), steig = Math.atan2(d.y, Math.hypot(d.x, d.z)), gier = -Math.atan2(d.z, d.x);
    fliege(cam, FAHRT, t, { wackeln: 0.004, schlag: 0.35 * stoss(t, tI, 0.3, 9) + 0.7 * stoss(t, tB, 0.4, 8) });
    sonne.zeige(t); HG.stelle(1, 1); H2.stelle(1, 1); HS.forEach((h, j) => { const w = feder(an(TP(j), TP(j) + 0.3, t)); h.stelle(w > 0.02 ? 1 : 0, w > 0.02 ? 1 : 0, Math.max(0.02, w)); });
    // roter Wagen
    L.g.visible = t > tH - 0.7; L.g.position.copy(nach ? new V(XS + 3.8, 0.1, ZS + 1.4) : p); L.g.rotation.set(luft ? 0.1 * Math.sin((t - tI) * 2.2) : 0, nach ? -0.5 : gier, nach ? -0.12 : luft ? steig * 0.75 + 0.05 : 0, 'YXZ');
    L.a.zeige({ strecke: p.x, licht: nach ? 0 : 2, dellen: nach ? 0.9 : 0, federn: luft ? 0.04 : 0, motorhaube: nach ? 0.6 : 0, zittern: luft || nach ? 0 : 1, nick: t < tI ? 0.02 : 0 }, t); L.orgel.stelle(1, t < tI ? 0.4 + 0.4 * Math.sin(t * 60) : 0); fl.forEach((e) => { e.g.visible = L.g.visible && !nach; if (e.g.visible) e.zeige(t, cam); });
    L.f.zeige({ gesicht: { augen: 'halb', brauen: 'frech', mund: 'zaehne' }, brille: 'auf', lenk: 0.02, sichtbar: t < tI + 0.05 }, cam, t);
    { L.g.updateMatrixWorld(true); const M = L.a.k.matrixWorld, w = new V(0.02, 0.98, -0.98).applyMatrix4(M), q = 14 * (t - tI), pr = (X) => new V(X, 0.98, -0.98).applyMatrix4(M).project(cam), A = pr(-0.5), B = pr(0.5), sl = Math.atan2(B.y - A.y, (B.x - A.x) * cam.aspect);
      raus.g.position.set(w.x, w.y - 0.98, w.z); raus.zeige({ sichtbar: luft && t > tI + 0.05, haltung: 'steht', arme: 'haendehoch', richtung: 0.1, neigung: 0.12 + 0.05 * Math.sin(q * 0.5), brille: 'hoch', gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, sprechen: 0.8 + 0.2 * Math.sin(q), wind: -1, versatz: [0, 0.03 * Math.sin(q * 0.4)], vorne: (c) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.translate(0, -2.72); c.rotate(-(Math.abs(sl) > Math.PI / 2 ? sl - Math.PI : sl)); c.fillRect(-9, 0, 18, 9); c.restore(); } }, cam, t);
      // Ladung schwebt neben dem Wagen her
      const f = t - tI, frei = (m, a, x, y, z, r) => { m.visible = luft && f > a; const s = Math.max(0, f - a); m.position.copy(p).add(new V(x[0] - x[1] * s, y[0] + y[1] * s - 0.9 * s * s, z[0] + z[1] * s)); m.rotation.set(r[0] * s, r[1] * s, r[2] * s); };
      frei(kuchen, 0.25, [0.4, 1.6], [1.5, 1.7], [-0.9, -0.5], [2.2, 1, 1.4]); frei(zw, 0.4, [-0.4, 1.5], [1.4, 2.0], [0.4, 0.3], [2, 3, 2.4]); frei(koffer, 0.55, [-1.9, 1.9], [1.0, 1.5], [0, -0.3], [1.5, 1.2, 2.5]);
      geld.forEach((m, i) => { const a = 0.2 + i * 0.07, s = Math.max(0, f - a); m.g.position.copy(p).add(new V(-0.2 - (2.4 + (i % 5) * 0.5) * s, 1.1 + (1.7 + (i % 3) * 0.6) * s - 0.8 * s * s + 0.15 * Math.sin(s * 7 + i), -0.5 + ((i * 0.618) % 1 - 0.1) * 2.6 * s)); m.zeige({ sichtbar: luft && s > 0, dreh: i + s * (i % 2 ? 3 : -2.4), gross: 1.7 }, cam, t); }); }
    // Der Ruhige mit dem Notizbuch; bei "here comes" schaut er sich kurz um
    { const da = t < tI + 1.2, um = weich(tH + 0.02, tH + 0.2, t) * (1 - weich(tN + 0.15, tN + 0.35, t)), ab = weich(tN - 0.1, tN + 0.3, t), kl = new V(QX, 0, QZ), r = new V(cam.position.x - QX, 0, cam.position.z - QZ).normalize(), rx = new V(-r.z, 0, r.x), BY = 0.8 - 0.2 * ab;
      er.g.position.set(QX, 0, QZ); blatt.visible = da; blatt.position.copy(kl).addScaledVector(r, 0.3); blatt.position.y = BY; blatt.lookAt(cam.position.x, BY + 0.55 * (cam.position.y - BY), cam.position.z); blatt.rotateZ(0.025 * Math.sin(t * 1.3)); blatt.rotateX(-0.6 * ab);
      const fahrt = t < tL ? 0.47 * an(T5 + 0.25, tL, t) : 0.47 + 0.53 * (1 - (1 - an(tL, tH + 0.1, t)) ** 1.5), g = (s) => kl.clone().addScaledVector(rx, -s * 0.53).addScaledVector(r, 0.34).setY(BY - 0.05);
      if (da) blatt.userData.male([Math.round(fahrt * 200) / 200, Math.round(an(T5 - 0.1, T5 + 0.28, t) * 20) / 20, Math.round(weich(tH - 0.35, tH + 0.1, t) * 20) / 20]);
      const links = g(-1), rechts = g(1); if (links.clone().project(cam).x > rechts.clone().project(cam).x) links.copy(g(1)), rechts.copy(g(-1));
      er.zeige({ sichtbar: da, haltung: 'steht', gesicht: 'gleichgueltig', gier: -0.95 * um, blick: um > 0.3 ? [-0.7, 0] : [0, t > T5 && t < tH ? 0.5 : 0], hand: { l: { ziel: links, vor: true }, r: { ziel: rechts, vor: true } }, kopfneig: -0.04 * um }, cam, t); }
    KA.forEach((b, i) => { b.gruppe.rotation.z = 0.05 * stoss(t, tI + 0.1 + i * 0.04, 0.25, 7); });
    volk.forEach((f, i) => { const da = t > tH - 0.4 && t < tI + 1.7; f.zeige({ sichtbar: da, haltung: 'steht', nach: new V(p.x, 0, 1), nick: luft ? -0.28 : 0, haelt: { r: 'tasse' }, hand: { r: [0.1, 1.08], ...(i % 3 === 1 && luft ? { l: [-0.5, 1.6] } : {}) }, gesicht: i % 2 ? 'gleichgueltig' : 'staunen', blick: [0.2, luft ? -0.9 : 0] }, cam, t); });
    // Landung
    stand.visible = !nach; haufen.visible = nach; const hu = an(tB + 0.05, tHm, t), hk = t < tHm ? 1 - hu * hu : 0, post1 = weich(tV + 0.02, tV + 0.1, t);
    dale.g.position.set(XD, 0.55, ZD); dale.zeige({ haltung: 'sitztboden', sitzhoehe: 0.1, richtung: -0.25, brille: 'weg', gesicht: t < tHm ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, blick: t > tE ? [0.6, 0] : [0, 0], sichtbar: nach, stoss: 0.5 * stoss(t, tHm, 0.2) + 0.3 * stoss(t, tV + 0.05, 0.2), hut: nach ? { art: 'briefkasten', farbe: '#d8323c', text: '1', fahne: feder(an(tP, tP + 0.3, t)) } : null, hutversatz: [0.02, -4.2 * hk, 0.1 + 0.8 * hk + 0.06 * stoss(t, tV + 0.05, 0.2)] }, cam, t);
    { const xw = xk(t), g = (dd) => Math.exp(-(((xw - (XS + 7 + dd)) / 0.8) ** 2)), da = t > tB - 0.3; kombi.g.visible = da; kombi.g.position.set(xw, 0.06 * (g(1.39) + g(-1.37)), 2.0); kombi.zeige({ strecke: -xw, nick: 0.05 * (g(1.39) - g(-1.37)), licht: 1, fensterFL: 1 }, t);
      const kp = nach ? dale.kopfpunkt() : new V(), schlitz = new V(kp.x + 0.25, kp.y + 0.2, kp.z - 0.35), streck = weich(tV - 0.35, tV, t) * (1 - weich(tV + 0.1, tV + 0.3, t)), fen = new V(xw + 0.1, 1.2, 2.9), hand = fen.clone().lerp(schlitz, streck); fahrer.zeige({ sichtbar: da, gesicht: 'zufrieden', arme: { l: 'amsteuer' }, hand: streck > 0.02 ? { r: hand } : {}, haelt: streck > 0.02 ? undefined : { r: 'tasse' } }, cam, t);
      brief.g.position.copy(hand).add(new V(0, 0.05, 0)); brief.zeige({ sichtbar: da && streck > 0.05 && post1 < 0.6 && t < tV + 0.06, dreh: 0.1, gross: 1.4 }, cam, t); }
    for (const e of E) e.zeige(t, cam); pl.forEach((e) => e.zeige(t, cam)); P.ampel.stelle(t < tN ? 'rot' : 'gruen');
    const f = cam.getWorldDirection(new V()); o.fokus = new V(cam.position.x + f.x * 20, 0, cam.position.z + f.z * 12); o.zeige(t, cam);
  } };
} });

export const teil6 = (plan) => [flug(plan)];
