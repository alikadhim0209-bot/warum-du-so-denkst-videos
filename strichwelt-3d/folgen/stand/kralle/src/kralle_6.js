// Einstellungen 13 bis 15 (KAMERAPLAN): Vollgas und nichts passiert; Radwechsel, Zeitraffer Nacht -> Sonne rund um den Wagen, leerer Kofferraum, Kassentisch;
// Schluss: Kran von der Kralle hinauf ueber die ganze Strasse, an jedem Falschparker leuchtet eine Kralle.
import { THREE, V, Kamera, stoss, stadt, Ding, LOOKS, LICHT, imWagen, effekt, requisite, weich, misch, klemm, an, rasch, limo, Kralle, Rad, Buehne, gang, farbschirm, canvasTex, buehnentuer, wort, amWagen, papierbahn, papierrolle, rahmenlampe, pelzmantel, raeume, kofferinnen, mat } from './kralle_hilfe.js';
import { fliege } from './fahrten.js';
import { Verkehr } from './aussen_verkehr.js';
import { WP, WR, amW, RADP, laufweg, welt, regenleute, krallenmeer, falschparker } from './kralle_b.js';
import { PASSANTEN } from './figur.js';

export const szenen = (plan) => [
  { id: 'vollgas', ab: wort(plan, 'So', 51) - 0.06, bau: (R, p, S) => vollgas(R, p, S, 0) },
  { id: 'radwechsel', ab: wort(plan, 'He', 54) - 0.2, bau: (R, p, S) => vollgas(R, p, S, 1), rein: { art: 'blende', dauer: 0.3 } },
  { id: 'ende', ab: wort(plan, 'And', 62) - 0.2, bau: schluss, rein: { art: 'blende', dauer: 0.42 } },
];
const zettelBild = () => canvasTex(260, 360, (c, W, H) => { c.fillStyle = '#fff6d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c62f3a'; c.fillRect(0, 0, W, 92); c.fillStyle = '#fff'; c.font = '900 62px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TICKET', W / 2, 48); c.strokeStyle = '#6a5a70'; c.lineWidth = 8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(26, 136 + i * 50); c.lineTo(W - 26 - (i % 2) * 50, 136 + i * 50); c.stroke(); } c.strokeStyle = '#1a1420'; c.lineWidth = 12; c.strokeRect(3, 3, W - 6, H - 6); });
// Gehweg vor der Buehnentuer frei raeumen
const frei = (o) => { for (const [x, d] of [[0, 0.6], [3.7, 0.45], [-2.5, 0.45], [-8.7, 0.45], [9.9, 0.45]]) raeume(o, [x - d, x + d, 0.1, 2.2, 5.3, 6.6]); o.punkte.verbotsschild.position.set(-9.2, 0.14, 6.6); };

function vollgas(R, plan, S, teil) {
  const w = (s, t0 = 51.5) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo({ kofferLeer: true, lichtkegel: true })), D = B.fig('dale'), G = B.fig('geiger'), C = B.fig('polizist'), tuer = buehnentuer(o), kr = new Kralle({ r: a.T.r }), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  welt(o, 'stadt', [[-9, 13.5, 4.5, 9.6]]); frei(o); a.punkt('vorderradL').add(kr.g); for (const l of o.pool.G) l.color.set(0xd6dcff); o.pool.k = 13; const boden = o.spiegelboden(34, 4.1, { p: [2, 0.1475, 7.45], grund: 0.42, pfuetzen: 0.72, w: 400, ton: 0xd6e6ff, seed: 3 });
  const vk = new Verkehr(o, [{ z: -1.6, v: -9, n: 6, art: 'limo' }, { z: -1.6, v: -9, n: 4, art: 'kombi' }, { z: 1.6, v: 9, n: 5, art: 'gelaende' }, { z: 1.6, v: 9, n: 4, art: 'limo' }], { weit: 110, seed: 21 }); o.scene.add(vk.g);
  const rad = B.neu(new Rad({ r: 0.36 })), zettel = B.neu(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), new THREE.MeshBasicMaterial({ map: zettelBild(), side: THREE.DoubleSide }))), leute = regenleute(o, B, [[24, 8.2], [22.5, 8.6], [15, -7.4, 0.14, 1.0], [9, -7.1, 0.14, 0.8], [-13.6, 8.4], [-17.2, 8.2], [-14.6, 7.6]]);
  const tJ = w('jumps'), tGas = w('gas'), tNix = w('nowhere'), K2 = w('He', 54) - 0.08, tKling = w('tries') + 0.3, tEisen = w('wheel') - 0.02, tBiss = w('but') + 0.14, tRoll = w('bolts') - 0.3, tStopp = w('bolts') + 0.12, tNo = w('Nobody') - 0.06, tHeck = w('so', 58), tMiss = w('missing'), tCar = w('The', 59), tUhr = w('stays') + 0.1, tPelz = w('there') + 0.02, tZahl = w('pays'), ende = w('And', 62) + 0.3;
  const hR = amW(-1.38, 0.07, -0.86), hR2 = amW(-1.38, 0.07, 0.8), rauch = B.neu(effekt.reifenqualm({ quelle: [[hR.x, 0.2, hR.z], [hR2.x, 0.2, hR2.z], [hR.x - 0.4, 0.25, hR.z]], t0: tGas - 0.02, t1: tNix + 0.5, art: 'dick', richtung: [-1, 0, -0.45], groesse: 1.45 })), haube = B.neu(effekt.rauch({ ort: amW(1.9, 0.9, 0).toArray(), t0: tNix + 0.05, art: 'weiss', groesse: 0.7, dichte: 0.6 }));
  const Zr = amW(1.45, 0.37, -1.0), f1 = B.neu(effekt.funken({ ort: Zr.toArray(), t0: tKling, n: 50, richtung: [0.6, 0.7, -0.8], tempo: 3.5 })), f2 = B.neu(effekt.funken({ ort: Zr.toArray(), t0: tNix, n: 60, richtung: [-0.7, 0.5, -0.9], tempo: 4 })), werk = o.licht([7.2, 1.9, 4.6], { farbe: 0xffe2b8, k: 0, weite: 4.5 });
  // Kofferraum, Kassentisch, Zettelbahn von der Rolle ueber den Tisch bis ans Rad
  const klavier = B.neu(requisite('klavierfluegel', { mass: 0.34 })), ki = kofferinnen(a), klicht = o.licht([0, 1.6, 0], { farbe: 0xfff0d8, k: 0, weite: 4 });
  const TX = -1.35, TZ = 6.75, TH = 0.9, RX = -1.7, BZ = TZ - 0.42, kasse = B.neu(requisite('kasse', { anzeige: '$ 9,999' })), uhr = B.neu(requisite('golduhr', {})), rolle = B.neu(papierrolle({ r: 0.2, b: 0.56 })), pelz = B.neu(new Ding({ was: pelzmantel }, { licht: 'tag' })), bahn = B.neu(papierbahn([[RX + 0.2, 1.3], [RX + 0.27, 1.14], [-1.2, 1.09], [-0.75, 1.09], [-0.64, 1.02], [-0.56, 0.6], [-0.4, 0.2], [0, 0.17], [0.7, 0.25], [1.2, 0.165]], { b: 0.5, z: BZ }));
  const tisch = B.neu(new THREE.Group()); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.045, 1.5), mat(0x9a6a3c, { roughness: 0.7 })); b.position.y = TH; b.castShadow = true; tisch.add(b); for (const [x, r] of [[-0.45, 0.28], [-0.45, -0.28], [0.45, 0.28], [0.45, -0.28]]) for (const z of [-0.66, 0.66]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.92, 0.035), mat(0x3a3a44, { roughness: 0.5 })); q.position.set(x, 0.45, z); q.rotation.z = r; tisch.add(q); } }
  const wegE = laufweg([[S.ab - 0.1, 2.55, 5.65], [tJ - 0.05, 3.95, 5.75]], { rennt: true }), wegH = laufweg([[tNo + 0.02, 4.75, 5.95], [tNo + 0.4, 3.0, 4.9], [tHeck - 0.1, 1.62, 5.3]], { rennt: true }), wegT = laufweg([[tMiss + 0.34, 1.62, 5.3], [tUhr - 0.25, -1.15, 5.68]]), wegC = laufweg([[tNo + 0.02, 2.1, 5.45], [tHeck, 1.0, 7.3]]), wegCT = laufweg([[tMiss + 0.3, 1.0, 7.3], [tUhr - 0.3, -0.3, 7.05]]);
  // Zeitraffer: Verkehrsphase rast zwischen 'Nobody' und 'pays'
  const phase = (T) => T + 34 * ((u) => u * u * (3 - 2 * u))(klemm((T - tNo) / (tZahl - tNo)));
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; const hell = weich(tNo + 0.05, tHeck + 0.35, T), tag = hell > 0.5, licht = tag ? 'tag' : 'nacht'; ki.an(0); klicht.intensity = 0; werk.intensity = 0;
    // --- Kamera ---
    const kl = stoss(T, tNix, 0.45, 6);
    if (!teil) fliege(cam, [[S.ab, [-2.9, 2.3, 3.5], [5.0, 1.15, 6.7], 51], [tJ + 0.25, [-2.3, 1.7, 3.5], [5.0, 1.0, 6.75], 50], [tGas + 0.25, [-1.7, 1.15, 3.6], [5.0, 0.98, 6.6], 50], [tNix, [-1.5, 1.05, 3.6], [5.0, 0.98, 6.55], 50], [K2 + 0.2, [-1.9, 1.2, 3.5], [5.0, 1.1, 6.5], 51]], T, { schlag: 0.9 * kl });
    else fliege(cam, [
      [K2 - 0.15, [10.5, 1.4, 3.9], [4.3, 0.66, 6.95], 47], [tEisen, [10.2, 1.35, 3.95], [4.3, 0.66, 6.92], 46], [tBiss + 0.35, [10.0, 1.35, 3.95], [4.3, 0.66, 6.9], 46], [tStopp + 0.15, [9.8, 1.5, 3.4], [3.6, 0.72, 6.2], 47], [tNo - 0.12, [8.3, 2.6, 1.4], [3.1, 0.95, 6.3], 50],
      [tNo + 0.42, [3.6, 5.0, -3.2], [2.9, 2.4, 8], 57], [tHeck + 0.2, [-2.9, 3.1, 2.4], [2.2, 0.95, 6.45], 51], [tMiss + 0.1, [-3.4, 2.4, 4.5], [2.1, 0.85, 6.4], 48],
      [tUhr - 0.2, [-6.6, 2.35, 4.9], [0.4, 1.15, 6.35], 50], [tZahl, [-6.3, 2.1, 5.0], [0.4, 1.1, 6.4], 48], [ende, [-7.6, 2.9, 4.7], [0.6, 1.25, 6.1], 50],
    ], T, { schlag: 0.5 * stoss(T, tKling, 0.3, 8) + 0.4 * stoss(T, tStopp, 0.25, 9) });
    // --- Wagen ---
    const ruck = klemm((T - tGas) / 0.5), zieh = 0.1 * Math.min(1, ruck * 1.6) * (T < tNix ? 1 + 0.12 * Math.sin(T * 47) : 1 - weich(tNix, tNix + 0.18, T)), kof = weich(tHeck - 0.12, tHeck + 0.1, T), drin = T > tJ + 0.08 && !teil, biss = teil && T > tBiss && T < tRoll + 0.1;
    a.g.position.set(WP[0] + zieh * Math.cos(WR), 0.14, WP[2] - zieh * Math.sin(WR)); a.g.rotation.set(0, WR, 0);
    a.zeige({ nass: true, licht: T > w('hits') - 0.12 && !teil ? 1 : 0, bremslicht: 0, nick: teil ? 0 : (T < tNix ? -0.035 * ruck : 0) + 0.05 * stoss(T, tNix, 0.8, 3.2), roll: teil ? 0.015 * stoss(T, tKling, 0.3, 8) + (biss ? 0.008 * Math.sin(T * 30) : 0) : T < tNix ? 0.012 * ruck * Math.sin(T * 41) : 0.02 * kl, federn: 0.02 * stoss(T, tJ + 0.1, 0.5, 5), strecke: 0, tuerFL: weich(S.ab, S.ab + 0.14, T) * (1 - weich(tJ + 0.2, tJ + 0.34, T)), kofferraum: Math.min(1, 1.1 * kof) }, T);
    fahrer.zeige({ sichtbar: drin, gesicht: T < tNix + 0.1 ? 'dreist' : { art: 'ertappt' }, lenk: T < tNix ? 0.6 * ruck * Math.sin(T * 13) : 0, stoss: 0.2 * kl }, cam, T); kr.g.visible = true; kr.zeige(1, { zittern: (T > tGas && T < tNix) || biss ? 1 : 0 }, T); tuer.auf(0.42 * (1 - weich(S.ab, w('hits'), T)));
    // --- Teil A: rein, Gas, nichts ---
    if (!teil) { if (!drin) { const q = wegE(T), sp = weich(tJ - 0.05, tJ + 0.1, T), H = amW(0.05, 0, -0.45); B.stell(D, [misch(q.p[0], H.x, sp), 0.14 + 0.35 * Math.sin(sp * 2.6), misch(q.p[2], H.z, sp)], { haltung: q.geht ? 'rennt' : 'hockt', nach: q.geht ? q.nach : undefined, laufphase: q.laufphase, gesicht: { art: 'wut', mund: 'zaehne' }, nass: 0.7 }); }
      B.stell(G, [7.15, 0.14, 5.72], { haltung: 'steht', gesicht: T > tNix + 0.1 ? { art: 'gleichgueltig', mund: 'laecheln' } : 'gleichgueltig', nass: 0.8, haelt: { l: 'geigenkasten' }, blinzeln: false, richtung: Math.PI / 2 + 0.2, schaut: cam, licht: { ...LICHT.nacht, rand: '#ffc67c' } }); B.an(rauch, haube, f2); }
    // --- Teil B: Radwechsel ---
    else if (T < tNo + 0.02) { werk.intensity = 5; const stich = T < tKling ? Math.max(0, 1 - (tKling - T) / 0.22) : 0, ab = weich(tKling, tKling + 0.08, T) * (1 - weich(tKling + 0.3, tKling + 0.5, T)), hebel = klemm((T - tEisen) / 0.15), z = Math.sin(T * 26), p = (x, y, q) => Zr.clone().add(new V(x, y, q)); let pose, ort = [4.72, 0.145, 6.0];
      if (T < tEisen) pose = { haltung: 'kniet', gesicht: T < tKling ? { art: 'wut', mund: 'zaehne' } : { art: 'schmerz' }, richtung: -0.35, haelt: { r: { was: 'kreuzschluessel', winkel: -0.4 + 1.6 * ab, gross: 1.15 } }, hand: { r: { ziel: p(-0.1 * (1 - stich) + 0.05, 0.12 * (1 - stich) + 0.42 * ab, -0.1), vor: true }, l: [0.3, 0.6] }, stoss: 0.2 * stoss(T, tKling, 0.4, 8) };
      else if (T < tBiss) pose = { haltung: 'kniet', gesicht: { art: 'schmerz', mund: 'zaehne' }, richtung: -0.35, haelt: { r: { was: 'brecheisen', winkel: 0.5 - 0.5 * hebel + 0.08 * Math.sin(T * 33), gross: 1.2 } }, hand: { r: { ziel: p(-0.05, 0.16 - 0.1 * hebel, -0.1), vor: true }, l: { ziel: p(-0.28, 0.24 - 0.1 * hebel, -0.12), vor: true } }, schweiss: 1, roetung: hebel, neigung: -0.1 - 0.05 * Math.sin(T * 30) };
      else if (T < tRoll + 0.05) { ort = [4.98 + 0.02 * z, 0.145, 6.05]; pose = { haltung: 'hockt', gesicht: { art: 'wut', mund: 'zaehne', augen: 'gekniffen' }, gier: -0.5, kopfneig: -0.5 - 0.08 * z, neigung: -0.5 - 0.05 * z, hand: { r: { ziel: p(0.2, 0.24, -0.06), vor: true }, l: { ziel: p(-0.26, -0.12, -0.06), vor: true } }, schweiss: 1, roetung: 1 }; }
      else pose = { haltung: 'kniet', gesicht: { art: 'schreck', augen: 'weit', mund: 'o' }, richtung: Math.PI - 0.5, schaut: rad.g, roetung: 1 - weich(tRoll, tStopp, T), schweiss: 1 };
      B.stell(D, ort, { nass: 0.7, ...pose }); if (T < tEisen + 0.2) B.an(f1); }
    // Ersatzrad: lehnt erst am Wagen, rollt weg, der Polizist stoppt es und klebt einen Zettel drauf
    if (teil && T < tHeck) { const u = klemm((T - tRoll) / (tStopp - tRoll)), x = misch(3.35, 2.42, u ** 0.9), tZ = tStopp + 0.34, kl2 = weich(tStopp + 0.12, tZ, T); B.an(rad); rad.g.position.set(x, 0.14, misch(5.74, 5.24, u)); rad.g.rotation.set(0, -0.5, 0); rad.zeige({ strecke: x - 3.35, kippen: 0.16 * (1 - weich(tRoll - 0.1, tRoll + 0.1, T)) + 0.03 * stoss(T, tStopp, 0.5, 4), eiern: u > 0 && u < 1 ? 0.4 : 0 }, T);
      if (T < tNo + 0.02) B.stell(C, [2.1, 0.14, 5.45], { haltung: 'steht', gesicht: 'streng', richtung: 0.3, nass: 0.4, fuss: T > tRoll ? { l: new V(2.2, 0.56, 5.15) } : undefined, haelt: { l: kl2 < 0.98 ? 'strafzettel' : null }, hand: { l: { ziel: new V(2.55, misch(1.25, 0.72, kl2), 5.05), vor: true }, r: [-0.4, 0.95] } }); if (kl2 > 0.98) { zettel.visible = true; zettel.position.set(x + 0.09, 0.56, 5.24 - 0.15); zettel.rotation.set(0, Math.PI - 0.5, 0.18); } }
    // --- Teil C: Zeitraffer, Kofferraum ---
    if (T >= tNo + 0.02) { const li = { licht }, amTisch = T > tMiss + 0.34, q = amTisch ? wegT(T) : wegH(T), qc = amTisch ? wegCT(T) : wegC(T), da = T > tHeck - 0.1;
      if (T > tHeck - 0.3 && T < tUhr + 0.4) { ki.an(misch(0.6, 1.4, hell)); klicht.intensity = 3 * hell; const L = amW(-3.0, 1.5, 0); klicht.position.copy(L); B.an(klavier); const k = amW(-1.95, a.kofferMass.y0 + 0.13, 0); klavier.position.copy(k); klavier.rotation.y = WR - Math.PI / 2; }
      const tisch0 = T > tMiss + 0.12, gu = weich(tUhr - 0.2, tUhr, T), gp = weich(tPelz - 0.2, tPelz + 0.02, T), taste = Math.abs(Math.sin(T * (7 + 5 * klemm((T - tCar) / 2.5))));
      if (q.geht) B.stell(D, q.p, { ...li, haltung: amTisch ? 'geht' : 'rennt', nach: q.nach, laufphase: q.laufphase, gesicht: amTisch ? { art: 'betroffen', mund: 'traurig' } : 'dreist', haelt: amTisch ? { l: null } : undefined });
      else if (!amTisch) B.stell(D, q.p, { ...li, haltung: 'steht', gesicht: T > tMiss ? { art: 'ertappt' } : 'dreist', schaut: C.g, richtung: Math.PI - 0.4, hand: { r: { ziel: [0.62, 1.3], form: 'offen' }, l: { ziel: [-0.62, 1.5], form: 'offen' } }, stoss: 0.12 * stoss(T, tHeck + 0.1, 0.5, 5) });
      else B.stell(D, q.p, { ...li, haltung: 'steht', gesicht: { art: 'betroffen', mund: 'traurig' }, traenen: 0.8, richtung: Math.PI - 0.5, schaut: tisch, hand: { l: { ziel: T < tPelz - 0.3 ? new V(-1.3, misch(1.0, 1.25, gu), misch(5.75, 6.05, gu)) : new V(-1.35, misch(1.0, 1.35, gp), misch(5.7, 5.95, gp)), vor: true }, r: [0.36, 0.9] } });
      if (qc.geht) B.stell(C, qc.p, { ...li, haltung: 'geht', nach: qc.nach, laufphase: qc.laufphase, gesicht: 'streng' });
      else if (!amTisch) B.stell(C, qc.p, { ...li, haltung: 'steht', gesicht: { art: 'streng', augen: 'halb' }, haelt: { l: 'notizblock' }, richtung: Math.PI + 0.5, blick: [0.5, 0.6] });
      else B.stell(C, qc.p, { ...li, haltung: 'steht', gesicht: 'streng', richtung: Math.PI, hand: { l: { ziel: new V(TX + 0.45, 0.14 + TH + 0.3 + 0.08 * taste, 7.15), vor: true }, r: { ziel: new V(TX + 0.55, 0.14 + TH + 0.12, 6.45), vor: true } }, nick: 0.12, stoss: 0.04 * taste });
      if (tisch0) { const zug = Math.max(0, T - tMiss) * 1.5 + 0.6 * Math.max(0, T - tZahl) ** 2; B.an(tisch, kasse, rolle, bahn); tisch.position.set(TX, 0.14, TZ - 0.1); bahn.userData.setze(zug); kasse.position.set(TX + 0.1, 0.14 + TH + 0.03, TZ + 0.45); kasse.rotation.y = -1.75; kasse.stelle({ lade: taste > 0.7 ? 1 : 0.3 }); rolle.position.set(RX, 1.27, BZ); rolle.rotation.z = -zug / 0.2;
        uhr.visible = T > tUhr - 0.4; uhr.position.set(-1.45, misch(1.25, 1.1, gu), misch(5.75, 6.2, gu)); uhr.rotation.set(-0.9, -1.5, 0); uhr.scale.setScalar(1.6); pelz.g.position.set(-1.5, misch(0.75, 0.95, gp), misch(5.6, 6.0, gp)); pelz.zeige({ sichtbar: T > tPelz - 0.35, gross: 0.95, dreh: 0.06 * Math.sin(T * 9) }, cam, T); } }
    boden.visible !== undefined && (boden.visible = hell < 0.98);
    if (!tag) leute(T, cam); vk.zeige(phase(T), 0); o.mische('tag', hell); B.figuren(cam, T); for (const e of [rauch, haube, f1, f2]) if (e.g.visible) e.zeige(T, cam);
    o.zeige(T, cam);
  } };
}

// 15: Kran hinauf, an jedem falsch geparkten Wagen leuchtet eine Kralle
function schluss(R, plan, S) {
  const w = (s, t0 = 62) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert' }), cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo()), D = B.fig('dale'), G = B.fig('geiger'), C = B.fig('polizist'), kr = new Kralle({ r: a.T.r }), ende = plan.dauer ?? 64.64, tK = w('And');
  welt(o, 'stadt', [[-3, 13.5, 4.5, 9.6]], { regen: 0 }); frei(o); a.punkt('vorderradL').add(kr.g); const vk = new Verkehr(o, [{ z: 1.6, v: 7, n: 5, art: 'gelaende' }, { z: 1.6, v: 7, n: 4, art: 'limo' }], { weit: 110, seed: 5 }); o.scene.add(vk.g);
  const L = [[-5.5, 7.4, 0.15, 'kombi', 0.14, 0x2f7fe0], [-14.5, 6.9, -0.3, 'limo', 0.14, 0xffc21c], [-22, 7.6, 0.2, 'gelaende', 0.14, 0x35b070], [-31, 6.7, 0, 'pritsche', 0.14, 0xf08020], [-40, 7.2, 0.2, 'limo', 0.14, 0xf4f0e8], [11.5, 7.6, -0.12, 'limo', 0.14, 0x8f4fd0], [-9, 4.0, 0.05, 'limo', 0, 0xf4f0e8], [-19, 4.1, 0, 'kombi', 0, 0xe0503a], [-27, 4.0, 0, 'limo', 0, 0x35a0d0], [-8, -7.2, Math.PI, 'kombi', 0.14, 0xe04a8a], [-18, -7.0, Math.PI + 0.2, 'limo', 0.14, 0x30b0a0], [-29, -7.3, Math.PI, 'gelaende', 0.14, 0xf0b020], [1.5, -7.0, Math.PI - 0.15, 'limo', 0.14, 0x4f6fe0], [11, -2.8, Math.PI, 'kombi', 0, 0xffd23a], [2.5, -2.7, Math.PI + 0.06, 'limo', 0, 0x35c0e0], [-6, -2.8, Math.PI, 'gelaende', 0, 0xf4f0e8], [-15.5, -2.8, Math.PI, 'limo', 0, 0xe0503a], [-25, -2.7, Math.PI, 'kombi', 0, 0x8f4fd0], [-36, -2.8, Math.PI, 'limo', 0, 0xffc21c]].map(([x, z, r, art, y, c]) => ({ x, z, r, art, y, c }));
  const fp = falschparker(o, L), O = fp.raeder.map(([x, y, z], i) => { const g = L[i].z > 0; return [x + (g ? 0.95 : 0.4), y + 0.45, z + (g ? -0.4 : 0.45), Math.PI / 2 + (g ? 0.5 : -0.35)]; }), rang = L.map((q, i) => [Math.hypot(q.x - 5, q.z - 6), i]).sort((p, q) => p[0] - q[0]).map((q) => q[1]), T0 = L.map((_, i) => w('how') + 0.02 + 0.075 * rang.indexOf(i)), meer = krallenmeer(o.scene, O, { r: 0.7 });
  const besitz = [[-3.4, 5.9, 'haareraufen', 'schreck'], [-12.2, 5.8, 'inhueften', 'wut'], [-6.6, 5.6, 'haareraufen', 'schreck'], [4.2, -0.9, 'haareraufen', 'schreck'], [-4.0, -0.9, 'jubelt', 'wut'], [-13.6, -0.8, 'haareraufen', 'schreck'], [-19.6, 5.7, 'inhueften', 'wut'], [9.6, -0.8, 'inhueften', 'wut']].map(([x, z, arme, ges], i) => ({ f: B.fig(PASSANTEN[(i * 3 + 2) % PASSANTEN.length], { guete: 1.1 }), x, z, arme, ges }));
  const wegG = laufweg([[S.ab - 0.4, 3.4, 5.0], [ende + 0.3, -1.6, 5.0]]);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; a.g.position.set(...WP); a.g.rotation.set(0, WR, 0); a.zeige({ nass: true, licht: 0 }, T); kr.g.visible = true; kr.zeige(1, {}, T);
    fliege(cam, [[S.ab - 0.05, [8.3, 0.95, 4.3], [4.7, 0.62, 6.95], 46], [tK + 0.12, [9.1, 1.25, 3.7], [4.2, 0.8, 6.75], 47], [w('parking'), [15.5, 6.2, 0.9], [-2.5, 1.0, 5.0], 51], [ende, [25.5, 13.2, -2.8], [-10, 0.8, 4.3], 54]], T, { ruheAn: true });
    B.stell(D, [4.35, 0.14, 5.8], { haltung: 'sitztboden', gesicht: { art: 'betroffen', mund: 'traurig' }, traenen: 1, richtung: 0.3, arme: 'haareraufen' });
    const g = wegG(T); B.stell(G, g.p, { haltung: 'geht', nach: g.nach, laufphase: g.laufphase, haelt: { l: 'geigenkasten' }, gesicht: { art: 'gleichgueltig', mund: 'laecheln' } });
    B.stell(C, [0.3, 0.14, 7.3], { haltung: 'haelt', haelt: { l: 'notizblock' }, gesicht: 'streng', richtung: 0.4 });
    besitz.forEach((q, i) => B.stell(q.f, [q.x, q.z > 5.4 ? 0.14 : 0, q.z], { haltung: 'steht', arme: q.arme, gesicht: { art: q.ges, mund: 'schrei' }, richtung: 0.5 * Math.sin(i * 2), stoss: 0.06 * Math.sin(T * 9 + i * 2) }));
    meer.zeige((i) => (T - T0[i]) / 0.5); vk.zeige(T, 0); o.mische('tag', 1); B.figuren(cam, T); o.zeige(T, cam);
  } };
}
