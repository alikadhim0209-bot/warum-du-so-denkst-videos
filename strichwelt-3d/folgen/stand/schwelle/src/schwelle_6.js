// Notizbuch, "ninety", Flug ueber die Siedlung, Landung im eigenen Stand, Schwelle hinter Schwelle: EINE Fahrt von 9,5 s
import { Kamera } from './folge.js';
import { fliege, schwung } from './fahrten.js';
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
  const T5 = plan.an('fifty', 2) - 0.03, tL = plan.an('leave') - 0.06, tH = plan.an('And here'), tN = plan.an('ninety', 2), tI = plan.an('This time') - 0.2, tB = plan.an('flying', 2) + 0.14, tHm = tB + 0.44, tP = tHm + 0.18, tE = plan.an("And that's"), tV = plan.an('speed bump') + 0.12, tW = plan.an('bump') + 0.06;
  fernwelt(o, { ort: 'vorstadt' }); const L0 = leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, sperre: [[XF - 22, XF + 67, 3, 15], [XF - 2, XF + 6, -8, 0], [XS - 5, XS + 8, 2, 9], [-130, 130, -4, 4]] }); L0.reaktion?.(tB, [XS, 0, ZS]);
  // Baeume, die der Kamera oder dem Wagen im Weg stehen
  o.wald[0].aus.push([53, 77, 3, 8], [-21, -10, 3, 8], [6, 12, 3, 8], [-31, 66, -8, -3]);
  P.tonnen.forEach((k) => k.zeige(false)); P.zwerge.forEach((k) => k.zeige(false)); P.schwellen.forEach((q) => q.hoch(0)); P.schildKlein.zeige(false);
  const HG = huegel(o), H2 = huegel(o), L = limo(o, BRILLE, li, { zwerg: true, orgel: true }); HG.g.position.set(XF, 0, 0); H2.g.position.set(XS + 7, 0, 0);
  // Bahn des Wagens
  const DT = tB - tI, weg = (t) => { const q = klemm((t - tI) / DT); return q * (0.74 + 0.26 * q); }, HOCH = 6.6;
  const ort = (t) => { if (t < tI) return new V(XF - 1.2 - 33 * (tI - t), 0.02, 1.5); const u = weg(t), v = klemm((t - tI) / DT) ** 1.42; return new V(XF - 1.2 + (XS - XF + 0.6) * u, 0.05 + 4 * HOCH * v * (1 - v) + 0.7 * v, 1.5 + (ZS - 1.9) * weich(0, 0.45, u)); };
  // Briefkaesten in Reih und Glied, dahinter die Nachbarn mit der Tasse
  const MB = [6.5, 10, 13.5, 17, 20.5, 23.7, 30, 33.5, 37.5, 41, 44.5, 48, 53.5, 57, 60.5, 64], KA = Array.from({ length: 16 }, (_, i) => { const b = H.briefkasten(o.W, { c: FARBEN[i % 8], nummer: 10 + i * 2 }); b.gruppe.position.set(XF + MB[i], 0.05, 4.65); b.gruppe.rotation.y = Math.PI; b.gruppe.scale.setScalar(1.3); o.scene.add(b.gruppe); return b; });
  const volk = ['kuchendame', 'nachbar1', 'nachbarin', 'nachbar4', 'nachbar6', 'nachbar3', 'toupetmann', 'nachbar8', 'nachbar5', 'nachbar10', 'nachbar2'].map((n, i) => { const f = new Figur(LOOKS[n], { licht: li }); f.g.position.set(XF + MB[i > 6 ? 2 * i - 6 : i + (i > 5 ? 1 : 0)] + 1.2, 0.05, 6.2 + 0.5 * (i % 2)); o.scene.add(f.g); return f; });
  // Der Ruhige haelt das Notizbuch hoch
  const er = new Figur(RUHIGER, { licht: li }), blatt = H.malflaeche(1.5, 1.08, BW.notizseite(zeichne, teile), { px: 640, leucht: 0.32, doppel: true }); blatt.material.alphaTest = 0.5; o.scene.add(er.g, blatt); const QX = XF + 1.5, QZ = -4.95;
  // Stand, Truemmer
  const stand = verkaufsstand(o.W); stand.position.set(XS + 1.2, 0.05, ZS); stand.rotation.y = -Math.PI / 2; o.scene.add(stand);
  const RZ = H.rng(12), haufen = new THREE.Group(); for (let i = 0; i < 34; i++) { const k = H.briefkasten(o.W, { c: [0xf4f4f0, 0x3f7fc0, 0xe0483a, 0xf2c43a, 0x3f7a4a][i % 5], nummer: 2 + i }).kasten, a = RZ() * 6.28, r = 0.35 + 1.45 * Math.sqrt(RZ()); k.position.set(Math.cos(a) * r, 0.08 + Math.max(0, 0.95 - r * 0.58) * RZ() + 0.12 * RZ(), Math.sin(a) * r * 1.1); k.rotation.set(RZ() * 3, RZ() * 6, RZ() * 3); k.scale.setScalar(1.15); haufen.add(k); }
  for (let i = 0; i < 11; i++) haufen.add(H.mesh(new THREE.BoxGeometry(1.5, 0.05, 0.12), H.mat([0xb9773e, 0xe03a2e, 0xffffff][i % 3]), { p: [(RZ() - 0.5) * 2.6, 0.15 + RZ() * 0.55, (RZ() - 0.5) * 2.6], r: [RZ() * 1.2, RZ() * 6, (RZ() - 0.5) * 1.4] }));
  const tafel = H.tafel(2.5, 0.5, [["DALE'S MAILBOXES", 1]], { grund: '#fff6d8', farbe: '#c22a1e', rand: '#c22a1e', radius: 0.03 }); tafel.position.set(1.66, 2.05, -0.55); tafel.rotation.set(-0.12, -Math.PI / 2, 0.13, 'YXZ'); for (const z of [-1.35, 0.3]) haufen.add(H.mesh(new THREE.BoxGeometry(0.09, 2.2, 0.09), H.mat(0xb9773e), { p: [1.92, 0.95, z], r: [0.1, 0, 0.08] })); haufen.add(tafel); haufen.position.set(XS + 0.6, 0.05, ZS); o.scene.add(haufen);
  const krach = effekt.splitter({ ort: [XS + 1.2, 1.2, ZS], t0: tB - 0.06, n: 90, farben: ['#b9773e', '#d8101f', '#f4f4f0', '#3f7fc0'] }), wolke1 = effekt.staub({ ort: () => [XS + 0.1, 0.4, ZS - 0.7], t0: tB - 0.1, groesse: 3.6, dauer: 0.6, n: 40 }), wolke2 = effekt.staub({ ort: () => [XS + 1.4, 0.9, ZS + 0.2], t0: tB - 0.06, groesse: 4.2, dauer: 0.85, n: 40 }), post = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [XS + 4.2, 1.2, ZS + 0.6], t0: tB - 0.05, n: 80, hoch: 5.4, weit: 3.6 });
  const qualm = effekt.reifenqualm({ quelle: [(t) => [ort(t).x - 1.6, 0, 2.3], (t) => [ort(t).x - 1.6, 0, 0.7]], t0: tH - 0.6, t1: tI - 0.03, art: 'dick', richtung: [-1, 0.2, 0], groesse: 1.5 }), stub = effekt.staub({ ort: () => [XF - 0.6, 0.1, 1.5], t0: tI, groesse: 1.9, dauer: 0.8 });
  const pB = () => { const q = ort(tB - 0.001); return new V(q.x - 0.1, q.y + 0.72, q.z); };
  const E = [krach, wolke1, wolke2, post, qualm, stub]; E.forEach((e) => o.scene.add(e.g));
  const fl = [0, 2, 4].map((i) => { const e = effekt.flamme({ ort: () => L.orgel.muendung(i).toArray(), richtung: [-1, 0.4, (i - 2) * 0.1], t0: tH - 1, t1: tB, laenge: 1.3, dicke: 0.18 }); o.scene.add(e.g); return e; });
  // grosse rote Fahne am Briefkasten auf Dales Kopf, mit hellem Rand vor dem roten Wrack
  const fahnen = (k) => (c, S) => { const teil = (rand, stiel, tuch) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = stiel; c.lineWidth = 0.13 + rand; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.05); c.stroke(); c.beginPath(); c.moveTo(0.02, -1.12); c.lineTo(0.78, -1.02); c.lineTo(0.78, -0.56); c.lineTo(0.02, -0.52); c.closePath(); c.lineWidth = 0.09 + rand; c.stroke(); c.fillStyle = tuch; c.fill(); }; c.save(); c.translate(S.kopf[0], -S.kopf[1]); c.rotate(S.kopfneig || 0); c.translate(1.02, -0.62); c.rotate(1.5 * (1 - k)); teil(0.11, '#fff8e6', '#fff8e6'); teil(0, '#4a2018', '#ea2338'); c.restore(); };
  // Briefschlitz vorn im Kasten auf Dales Kopf (Einheit Kopfradius, y nach unten); hk, dreh = Fallhoehe und Drehung des Kastens
  const SY = 0.36, schlitz = (hk, dreh) => (c, S) => { c.save(); c.translate(S.kopf[0] + 0.02, -S.kopf[1] - 4.2 * hk); c.rotate(dreh); c.lineJoin = 'round'; c.fillStyle = '#b9b4a6'; c.strokeStyle = '#2a2028'; c.lineWidth = 0.035; c.beginPath(); c.roundRect(-0.89, -SY - 0.09, 1.78, 0.2, 0.05); c.fill(); c.stroke(); c.fillStyle = '#1b141c'; c.beginPath(); c.roundRect(-0.83, -SY - 0.03, 1.66, 0.09, 0.03); c.fill(); c.restore(); };
  // Schiebedach: reisst beim Abheben auf und fliegt nach hinten davon
  const klappe = H.mesh(new THREE.BoxGeometry(0.62, 0.025, 1.2), H.mat(0x2b5f9a, { roughness: 0.15, metalness: 0.2, envMapIntensity: 1.6 })); klappe.geometry.translate(-0.31, 0, 0); L.a.k.add(klappe);
  // was aus dem Wagen fliegt
  const kuchen = requisite('kuchen', { art: 'pie', text: ['MY', 'HERO'] }), zw = requisite('gartenzwerg', { gesicht: 'schreck' }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }), geld = Array.from({ length: 12 }, (_, i) => new H.Zeichnung({ was: i % 6 ? 'geldschein' : 'strafzettel' }, { licht: li })); o.scene.add(kuchen, zw, koffer); geld.forEach((q) => o.scene.add(q.g)); zw.scale.setScalar(1.3); kuchen.scale.setScalar(1.3);
  const raus = new Figur(BRILLE, { licht: li, schatten: false, bodenschatten: false }), dale = new Figur(VERKAEUFER, { licht: li }); o.scene.add(raus.g, dale.g);
  // Der Kombi rollt gegen die Sonne heran
  const kombi = new Fahrzeug('kombi', { schild: 'E=MC2', glasFront: 0.3, glasSeite: 0.25 }), fahrer = imWagen(kombi, RUHIGER, 'fahrer', { licht: li }), BB = 1.62 * dale.r, BH = 1.0 * dale.r; // Umschlag so breit wie der Schlitz im Kasten auf Dales Kopf; Ursprung = Mitte der Unterkante
  const brief = H.malflaeche(BB, BH, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2452f'; c.fillRect(0, 0, w, h * 0.17); c.strokeStyle = '#181420'; c.lineWidth = h * 0.045; c.strokeRect(0, 0, w, h); H.schreibe(c, 'TO DALE', w / 2, h * 0.6, h * 0.4, { max: w * 0.86 }); }, { px: 900, leucht: 0.55, doppel: true }); brief.userData.male(1); brief.geometry.translate(0, BH / 2, 0); o.scene.add(kombi.g, brief); kombi.g.rotation.y = Math.PI; const XD = XS - 0.4, ZD = ZS - 0.75, xk = (t) => XD + 0.9 - 6.2 * (t - tV);
  // Schwellen ploppen bis zum Horizont
  const XP = (j) => XS + 14 + j * 8.5, TP = (j) => tW + j * 0.085, HS = Array.from({ length: 13 }, (_, j) => { const h = huegel(o); h.g.position.set(XP(j), 0, 0); return h; }), pl = HS.slice(0, 6).map((_, j) => { const e = effekt.staub({ ort: () => [XP(j), 0.1, 0], t0: TP(j), groesse: 1.6 }); o.scene.add(e.g); return e; });
  // Kegel, Farbe und Kaffee im Vordergrund der Messstelle
  for (const [m, x, z, r] of [[H.leitkegel(1.0), 0.6, -3.35, 0.2], [H.leitkegel(1.0), -1.6, -3.0, 0.6], [H.farbeimer(), 1.9, -3.55, 2.9]]) { m.position.set(XF + x, Math.abs(z) > 4.2 ? 0.08 : 0, z); m.rotation.y = r; o.scene.add(m); }
  // Absperrung an der Fahrbahn: der Fahrtwind wirft die Huetchen um
  const huete = [[5.4, -1.6], [7.8, -1.35], [10.4, -1.6], [13.2, -1.35], [16.2, -1.6]].map(([x, z], i) => { const m = H.leitkegel(1.0); m.position.set(XF + x, 0, z); o.scene.add(m); return { m, um: tI + 0.02 + 0.07 * i, dr: i % 2 ? 0.5 : -0.4 }; });
  // Kamera: q3 = Punkte an der Schwelle; im Flug [Zeit ab tI, Blickrichtung in Grad, Abstand zum Wagen, Hoehe, Neigung in Grad, Brennweite, Vorhalt in Grad] in dichten Schritten, damit der Schwenk gleichmaessig bleibt
  const q3 = (dx, y, z) => [XF + dx, y, z], G = Math.PI / 180, xs = (x, y, z) => [XS + x, y, z];
  const FL = [[0, [144, 9.4, 1.5, 0, 54, 0]], [0.4, [126.5, 8.4, 1.6, 0, 57, 0]], [0.8, [109, 8.5, 2.6, 0.5, 59, 1]], [1.2, [93, 8.5, 4.2, 0, 60, 2]], [1.6, [77.5, 8.6, 6.0, -3, 60, 3]], [2.0, [62.5, 8.6, 7.2, -8, 59, 5]], [2.4, [48, 8.4, 6.5, -12.5, 57, 7]], [2.72, [38, 8.0, 4.2, -13, 55, 8]]];
  const FAHRT = [[S.ab, q3(7.5, 2.15, -5.3), q3(0.4, 1.15, -4.55), 48], [T5 + 0.9, q3(6.2, 1.72, -5.35), q3(0.4, 1.16, -4.65), 48], [tH - 0.1, q3(6.05, 1.68, -5.35), q3(0.4, 1.17, -4.65), 48], [tN - 0.05, q3(6.1, 1.5, -4.5), q3(-6, 1.45, 1.4), 51],
    ...Array.from({ length: 18 }, (_, i) => { const d = 0.16 * i, [h, D, y, n, f, vor] = schwung(FL, d), p = ort(tI + d), c = Math.cos(h * G), s = Math.sin(h * G); return [tI + d, [p.x - D * c, y, p.z - D * s], [p.x - D * c + 8 * Math.cos((h - vor) * G), y + 8 * Math.tan(n * G), p.z - D * s + 8 * Math.sin((h - vor) * G)], f]; }),
    [tB + 0.32, xs(-5.7, 2.15, 1.3), xs(1.2, 1.35, 3.95), 52], [tE + 0.1, xs(-5.5, 2.1, 1.7), xs(1.6, 1.3, 3.75), 52], [tV + 0.1, xs(-5.7, 2.5, 2.3), xs(4, 1.0, 3.75), 53], [tV + 0.75, xs(-6.2, 3.3, 2.8), xs(6, 0.45, 3.55), 54], [S.bis, xs(-6.7, 4.0, 3.0), xs(6, 0.45, 3.65), 55]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    for (const h of huete) { const f = an(h.um, h.um + 0.34, t); h.m.rotation.set(-1.42 * f * f, h.dr * f, 0); h.m.position.y = 0.17 * f * f + 0.25 * Math.sin(Math.PI * f); }
    const p = ort(t), nach = t >= tB, luft = t >= tI && !nach, d = ort(t + 0.01).sub(ort(t - 0.01)), steig = Math.atan2(d.y, Math.hypot(d.x, d.z)), gier = -Math.atan2(d.z, d.x);
    fliege(cam, FAHRT, t, { wackeln: 0.004, schlag: 0.35 * stoss(t, tI, 0.3, 9) + 0.7 * stoss(t, tB, 0.4, 8) });
    sonne.zeige(t); HG.stelle(1, 1); H2.stelle(1, 1); HS.forEach((h, j) => { const w = feder(an(TP(j), TP(j) + 0.3, t)); h.stelle(w > 0.02 ? 1 : 0, w > 0.02 ? 1 : 0, Math.max(0.02, w)); });
    // roter Wagen
    const ru = klemm((t - tB) / 0.5), rs = 1 - (1 - ru) ** 2, p1 = ort(tB - 0.001), pV = ort(tB - 0.02), nB = Math.atan2(p1.y - pV.y, Math.hypot(p1.x - pV.x, p1.z - pV.z)) * 0.75 + 0.05, kipp = weich(0, 0.12, t - tB); // nB: Nickwinkel im letzten Flugbild, von dort weich in den Ueberschlag
    L.g.visible = t > tH - 0.7; L.g.position.copy(nach ? p1.clone().lerp(new V(XS + 3.8, 0.1, ZS + 1.4), rs).add(new V(0, 1.5 * Math.sin(Math.PI * rs), 0)) : p); L.g.rotation.set(luft ? 0.1 * Math.sin((t - tI) * 2.2) : nach ? 6.283 * rs : 0, nach ? -0.5 * rs : gier, nach ? nB + (-0.55 * (1 - rs) - 0.12 * rs - nB) * kipp : luft ? steig * 0.75 + 0.05 : 0, 'YXZ');
    L.a.zeige({ strecke: p.x, licht: nach ? 0 : 2, dellen: nach ? 0.9 : 0, federn: luft ? 0.04 : 0, motorhaube: nach ? 0.6 : 0, zittern: luft || nach ? 0 : 1, nick: t < tI ? 0.02 : 0 }, t); L.orgel.stelle(1, t < tI ? 0.4 + 0.4 * Math.sin(t * 60) : 0); fl.forEach((e) => { e.g.visible = L.g.visible && !nach; if (e.g.visible) e.zeige(t, cam); });
    // Dale faehrt durchs Schiebedach hoch: im selben Bild, in dem der Fahrer verschwindet, steht die Figur an seiner Stelle; Dach und Tuer verdecken sie von selbst
    const steigt = weich(tI, tI + 0.3, t), GW = L.f.groesseWagen || 0.8; { const s = t - tI; klappe.visible = s >= 0 && s < 0.7; klappe.position.set(-0.5 - 7 * s, 1.46 + 4.5 * s - 3 * s * s, -0.5 * s); klappe.rotation.set(2 * s, 0, -0.35 - 11 * s); if (L.a.glasM?.dach) L.a.glasM.dach.visible = s < 0; } L.f.zeige({ gesicht: { augen: 'halb', brauen: 'frech', mund: 'zaehne' }, brille: 'auf', lenk: 0.02, sichtbar: t < tI }, cam, t);
    { L.g.updateMatrixWorld(true); const M = L.a.k.matrixWorld, si = L.a.k.worldToLocal(L.f.g.getWorldPosition(new V())), w = new V(si.x + (-0.12 - si.x) * steigt, 0, si.z * (1 - weich(0, 0.35, steigt))).setY(H.misch2([si.y - 0.32 * GW], [0.72], steigt)[0]).applyMatrix4(M), q = 14 * (t - tI);
      raus.g.position.copy(w); raus.g.scale.setScalar(nach ? 1 : GW + (1 - GW) * steigt); const wu = klemm((t - tB) / (tHm - tB - 0.06)), wirft = nach && t < tHm - 0.06, setzt = weich(0.55, 1, wu); if (wirft) { const a = pB(); raus.g.position.set(a.x + (XD - a.x) * wu, a.y + (0.55 - a.y) * wu + 5.2 * wu * (1 - wu), a.z + (ZD - a.z) * wu); }
      // ein ganzer Ueberschlag um die Koerpermitte, dabei geht er in die Sitzpose ueber, in der ihn 'dale' im naechsten Bild uebernimmt
      const dreh = 6.283 * weich(0.06, 0.94, wu), pf = { haltung: 'fliegt', richtung: -0.25 * wu, dreh }, ps = { haltung: 'sitztboden', sitzhoehe: 0.1, richtung: -0.25, dreh }; raus.zeige(wirft ? { ...(setzt < 0.5 ? pf : ps), misch: { a: pf, b: ps, u: setzt }, brille: 'weg', gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, sprechen: 1, wind: -1 } : { sichtbar: luft, haltung: 'steht', ...(steigt > 0.35 ? { arme: 'haendehoch' } : {}), ...(steigt < 0.75 ? { vorne: (c, S) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-9, -S.h[1] + 0.12, 18, 12); c.restore(); } } : {}), richtung: 0.1, neigung: 0.12 * steigt + 0.05 * Math.sin(q * 0.5), brille: steigt > 0.3 ? 'hoch' : 'auf', gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, sprechen: 0.8 + 0.2 * Math.sin(q), wind: -1, versatz: [0, 0.03 * Math.sin(q * 0.4)] }, cam, t);
      // Ladung schwebt neben dem Wagen her
      const f = t - tI, frei = (m, a, x, y, z, r) => { m.visible = luft && f > a; const s = Math.max(0, f - a); m.position.copy(p).add(new V(x[0] - x[1] * s, y[0] + y[1] * s - 0.9 * s * s, z[0] + z[1] * s)); m.rotation.set(r[0] * s, r[1] * s, r[2] * s); };
      frei(kuchen, 0.25, [-1.1, 1.7], [1.5, 2.0], [-0.7, -0.5], [2.2, 1, 1.4]); frei(zw, 0.4, [-0.4, 1.5], [1.4, 2.0], [0.4, 0.3], [2, 3, 2.4]); frei(koffer, 0.55, [-1.9, 1.9], [1.0, 1.5], [0, -0.3], [1.5, 1.2, 2.5]);
      geld.forEach((m, i) => { const a = 0.2 + i * 0.07, s = Math.max(0, f - a); m.g.position.copy(p).add(new V(-0.9 - (2.4 + (i % 5) * 0.5) * s, 1.1 + (1.7 + (i % 3) * 0.6) * s - 0.8 * s * s + 0.15 * Math.sin(s * 7 + i), -0.5 + ((i * 0.618) % 1 - 0.1) * 2.6 * s)); m.zeige({ sichtbar: luft && s > 0, dreh: i + s * (i % 2 ? 3 : -2.4), gross: 1.7 }, cam, t); }); }
    // Der Ruhige mit dem Notizbuch; bei "here comes" schaut er sich kurz um
    { const da = t < tI + 1.2, um = weich(tH - 0.08, tH + 0.06, t), ab = weich(tH + 0.02, tH + 0.24, t), geht = Math.max(0, t - tH - 0.06), wegQ = 1.2 * geht + 9 * geht * geht, kl = new V(QX + 0.15 * wegQ, 0.05, QZ - Math.min(wegQ, 9)), r = new V(cam.position.x - QX, 0, cam.position.z - QZ).normalize(), rx = new V(-r.z, 0, r.x), BY = 2.42 - 1.3 * ab;
      // haelt das Blatt ueber dem Kopf; bei "Er kommt" nimmt er es herunter und macht nach rechts Platz
      er.g.position.copy(kl); blatt.visible = da; blatt.position.copy(kl).addScaledVector(r, 0.1 + 0.3 * ab); blatt.position.y = BY; blatt.lookAt(cam.position.x, BY + 0.2 * (cam.position.y - BY), cam.position.z); blatt.rotateZ(0.025 * Math.sin(t * 1.3));
      const fahrt = t < tL ? 0.47 * an(T5 + 0.25, tL, t) : 0.47 + 0.53 * (1 - (1 - an(tL, tH + 0.1, t)) ** 1.5), g = (s) => kl.clone().addScaledVector(rx, -s * (0.56 + 0.2 * ab)).addScaledVector(r, 0.12 + 0.3 * ab).setY(BY - 0.53 + 0.5 * ab);
      if (da) blatt.userData.male([Math.round(fahrt * 200) / 200, Math.round(an(T5 - 0.1, T5 + 0.28, t) * 20) / 20, Math.round(weich(tH - 0.42, tH - 0.02, t) * 20) / 20, Math.round(an(tL - 0.05, tL + 0.2, t) * 10) / 10]);
      const links = g(-1), rechts = g(1); if (links.clone().project(cam).x > rechts.clone().project(cam).x) links.copy(g(1)), rechts.copy(g(-1));
      er.zeige({ sichtbar: da, haltung: geht > 0 ? 'geht' : 'steht', laufphase: wegQ / 0.96, gesicht: 'gleichgueltig', gier: -0.95 * um, blick: um > 0.3 ? [-0.7, 0] : [0, t > T5 && t < tH ? -0.5 : 0], hand: { l: { ziel: links, vor: true }, r: { ziel: rechts, vor: true } }, kopfneig: -0.04 * um }, cam, t); }
    KA.forEach((b, i) => { b.gruppe.rotation.z = 0.05 * stoss(t, tI + 0.1 + i * 0.04, 0.25, 7); });
    volk.forEach((f, i) => { const da = t > tH - 0.4 && t < tI + 2.4; f.zeige({ sichtbar: da, haltung: 'steht', nach: new V(p.x, 0, 1), nick: luft ? -0.28 : 0, haelt: { r: 'tasse' }, hand: { r: [0.1, 1.08], ...(i % 3 === 1 && luft ? { l: [-0.5, 1.6] } : {}) }, gesicht: i % 2 ? 'gleichgueltig' : 'staunen', blick: [0.2, luft ? -0.9 : 0] }, cam, t); });
    // Landung
    const bricht = weich(tB - 0.02, tB + 0.14, t), hoch = feder(an(tB + 0.04, tB + 0.3, t)); stand.visible = bricht < 0.98; stand.scale.set(1 + 0.5 * bricht, Math.max(0.05, 1 - 0.95 * bricht), 1 + 0.3 * bricht); haufen.visible = nach; haufen.scale.set(0.5 + 0.5 * hoch, Math.max(0.05, hoch), 0.5 + 0.5 * hoch); const hu = an(tB + 0.16, tHm + 0.1, t), hk = t < tHm + 0.1 ? 1 - hu * hu : 0, post1 = an(tV, tV + 0.16, t), dH = 0.1 + 0.8 * hk + 0.06 * stoss(t, tV + 0.05, 0.2);
    const fahn = feder(an(tV + 0.13, tV + 0.45, t)); dale.g.position.set(XD, 0.55, ZD); dale.zeige({ haltung: 'sitztboden', sitzhoehe: 0.1, richtung: -0.25, brille: 'weg', gesicht: t < tHm ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, blick: t > tE ? [0.6, 0] : [0, 0], sichtbar: nach && t >= tHm - 0.06, stoss: 0.5 * stoss(t, tHm, 0.2) + 0.3 * stoss(t, tV + 0.05, 0.2), hut: nach ? { art: 'briefkasten', farbe: '#f2f2ec', text: '1', fahne: fahn } : null, vorne: nach ? (c, S) => { schlitz(hk, dH)(c, S); if (hk < 0.01) fahnen(fahn)(c, S); } : undefined, hutversatz: [0.02, -4.2 * hk, dH] }, cam, t);
    { const xw = xk(t), g = (dd) => Math.exp(-(((xw - (XS + 7 + dd)) / 0.8) ** 2)), da = t > tB - 0.3; kombi.g.visible = da; const kz = 1.6 - 1.3 * weich(tV + 0.12, tV + 0.75, t); kombi.g.position.set(xw, 0.06 * (g(1.39) + g(-1.37)), kz); kombi.zeige({ strecke: -xw, nick: 0.05 * (g(1.39) - g(-1.37)), licht: 1, fensterFL: 1 }, t);
      // der Brief bleibt immer gleich gross: aus dem Fenster heraus, vor den Kasten (rueckt frueh vor Dale, damit er nie dahinter verschwindet), dann von oben in den Schlitz; das Netz endet dabei an der Schlitzkante
      const heraus = weich(tV - 0.85, tV - 0.6, t), rein = weich(tV - 0.28, tV - 0.02, t), streck = heraus * (1 - weich(tV + 0.18, tV + 0.38, t)), fen = new V(xw + 0.1 - 0.35 * heraus, 1.15 + 0.12 * heraus - BH / 2, kz + 0.9 + 0.75 * heraus), nah = (v) => cam.worldToLocal(v.clone());
      const K = dale.stand.kopf, a = nah(fen), b = nah(nach && t >= tHm - 0.06 ? dale.punkt((K[0] + 0.02 + SY * Math.sin(dH)) * dale.r, (K[1] + SY * Math.cos(dH)) * dale.r, 0.07) : fen), tief = -a.z + (a.z - b.z) * weich(0, 0.4, rein);
      brief.visible = da && heraus > 0.05 && post1 < 1; brief.position.copy(cam.localToWorld(new V(((a.x / -a.z) * (1 - rein) + (b.x / -b.z) * rein) * tief, ((a.y / -a.z) * (1 - rein) + (b.y / -b.z) * rein) * tief + 0.16 * Math.sin(Math.PI * rein), -tief))); brief.quaternion.copy(cam.quaternion); brief.rotateZ(-dH * rein - 0.05 * (1 - rein) * Math.sin(t * 5)); brief.scale.y = Math.max(0.01, 1 - post1); { const T = brief.material.map; T.repeat.y = 1 - post1; T.offset.y = post1; }
      // Hand am linken Rand des Briefs, auf die Ebene des Fahrers zurueckgerechnet, damit sie im Bild genau dort sitzt
      brief.updateMatrixWorld(true); const g1 = nah(brief.localToWorld(new V(-BB * 0.5 + 0.02, BH * 0.45, 0))), tF1 = -nah(fahrer.g.getWorldPosition(new V())).z, hand = cam.localToWorld(g1.multiplyScalar(tF1 / -g1.z)), zu = weich(tV + 0.18, tV + 0.38, t); if (zu > 0) hand.lerp(new V(xw + 0.1, 1.0, kz + 0.7), zu);
      fahrer.zeige({ sichtbar: da, gesicht: 'zufrieden', arme: { l: 'amsteuer' }, hand: streck > 0.02 ? { r: hand } : {}, haelt: streck > 0.02 ? undefined : { r: 'tasse' } }, cam, t); }
    for (const e of E) e.zeige(t, cam); pl.forEach((e) => e.zeige(t, cam)); P.ampel.stelle(t < tN ? 'rot' : 'gruen');
    const f = cam.getWorldDirection(new V()); o.fokus = new V(cam.position.x + f.x * 20, 0, cam.position.z + f.z * 12); o.zeige(t, cam);
  } };
} });

export const teil6 = (plan) => [flug(plan)];
