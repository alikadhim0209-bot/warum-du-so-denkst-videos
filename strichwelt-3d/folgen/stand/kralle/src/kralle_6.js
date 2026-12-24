// Einstellungen 15 bis 19: Vollgas und nichts, Radwechsel, leerer Kofferraum, Papierbahn, Schluss
import { THREE, V, Kamera, stoss, zitter, stadt, cockpit, Ding, LOOKS, LICHT, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, Kralle, Rad, Buehne, einstellung, gang, farbschirm, posenspur, mische, redet, canvasTex, buehnentuer, KX, KZ, RAD, wort, ausGruppe, amWagen, IchHaende, papierbahn, papierrolle, rahmenlampe, pelzbuendel, mat, linsenzettel } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'vollgas', ab: wort(plan, 'So', 51) - 0.06, bau: vollgas },
  { id: 'morgen', ab: wort(plan, 'Nobody', 57) - 0.06, bau: morgen, rein: { art: 'reiss', dauer: 0.24 } },
];

const wagenauf = (B, a, T, q = {}, x = KX, y = 0.14, z = KZ) => { a.g.visible = true; a.g.position.set(x, y, z); a.g.rotation.set(0, 0, 0); a.zeige({ nass: true, ...q }, T); };

// 15 und 16, Regennacht
function vollgas(R, plan, S) {
  const w = (s, t0 = 51.5) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo()), D = B.fig('dale'), G = B.fig('geiger'), C = B.fig('polizist'), tuer = buehnentuer(o), kr = new Kralle({ r: a.T.r }), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  a.punkt('vorderradL').add(kr.g); const co = cockpit(R, { typ: 'limo', blick: 'rueckbank', stimmung: 'rain', welt: { scene: o.scene, k: o.K }, schattenEng: false, anhaenger: 'dollar', handy: null }), huelle = new THREE.Group(); huelle.position.set(KX, 0.14, KZ); o.scene.add(huelle); huelle.add(co.gruppe);
  const DI = B.fig('dale', { licht: 'regeninnen' }), rad = B.neu(new Rad({ r: 0.36 })), rauch = B.neu(effekt.reifenqualm({ quelle: [[KX - 1.5, 0.2, KZ - 0.95], [KX + 1.3, 0.2, KZ - 0.95]], t0: w('gas') + 0.02, t1: w('nowhere') + 0.15, art: 'dick', richtung: [-1, 0, -0.35], groesse: 1.0 })), haube = B.neu(effekt.rauch({ ort: [KX + 1.9, 1.0, KZ], t0: w('nowhere') + 0.05, art: 'weiss', groesse: 0.7, dichte: 0.6 })), nebel = farbschirm(o.scene, 0xc9c6d6), fuell = o.licht([6.6, 2.6, 4.8], { farbe: 0xffd0a0, k: 7, weite: 7 });
  const f1 = B.neu(effekt.funken({ ort: [RAD[0], RAD[1], RAD[2] - 0.35], t0: w('tries') + 0.3, n: 50, richtung: [0, 0.6, -1], tempo: 3.5 })), f2 = B.neu(effekt.funken({ ort: [RAD[0], RAD[1], RAD[2] - 0.35], t0: w('nowhere') + 0.02, n: 60, richtung: [0, 0.4, -1], tempo: 4 }));
  const tGas = w('gas'), tNix = w('nowhere'), K2 = tGas + 0.2, K3 = w('He', 54) - 0.06, tKling = w('tries') + 0.3, tEisen = w('wheel') - 0.02, tBiss = w('but') + 0.14, K4 = w('bolts') - 0.12, ende = w('Nobody') - 0.06;
  const innen = (t, T) => {
    huelle.visible = true; a.g.visible = false; const KB = ausGruppe(huelle, co.kameras.rueckbank), rein = weich(S.ab - 0.05, w('jumps') + 0.12, T), voll = weich(tGas - 0.03, tGas + 0.12, T), rue = zitter(T, 26, 7) * voll; const zu = weich(w('hits') + 0.05, tGas + 0.05, T);
    cam.stelle([[0, [KB[0][0] - 0.12, KB[0][1] + 0.05, KB[0][2] + 0.02], [KB[1][0], KB[1][1] + 0.12, KB[1][2] - 0.06], 74], [w('hits') - S.ab, [KB[0][0], KB[0][1] + 0.04, KB[0][2]], [KB[1][0], KB[1][1] + 0.1, KB[1][2] - 0.06], 70], [K2 - S.ab, [KB[0][0] + 0.32, KB[0][1] + 0.02, KB[0][2] + 0.02], [KB[1][0], KB[1][1] + 0.05, KB[1][2] - 0.18], 62]], t, { schlag: 0.9 * voll * Math.sin(T * 61) });
    co.zeige(T, cam, { tempo: 0, drehzahl: misch(0.9, 7.6, voll) + 0.2 * rue, hell: 0.6, regen: 1, wischer: 1, lenk: 0.45 * Math.sin(T * 11) * voll, gas: voll, nick: 0.01 * rue }); co.gruppe.updateWorldMatrix(true, true); const H = new V(...co.punkte.huefte).applyMatrix4(co.gruppe.matrixWorld), L = co.punkte.haende(0.45 * Math.sin(T * 11) * voll).map((p) => new V(...p).applyMatrix4(co.gruppe.matrixWorld));
    B.stell(DI, [H.x + 0.02, H.y - 0.45, H.z - 0.9 * (1 - rein)], { haltung: 'sitzt', sitzhoehe: 0.45, hinten: true, richtung: 0.55, gier: 0.75, gesicht: voll > 0.4 ? { art: 'dreist' } : { art: 'wut' }, hand: rein > 0.7 ? { l: L[0], r: L[1] } : undefined, kopfneig: -0.3 * (1 - rein), stoss: 0.05 * rue });
    B.stell(G, [KX + 4.3, 0.14, KZ - 0.05], { haltung: 'steht', gesicht: 'gleichgueltig', nass: 0.8, haelt: { r: 'geigenkasten' }, licht: { ...LICHT.nacht, rand: '#ffc67c' }, blinzeln: false });
  };
  const aussen = (t, T) => {
    const ruck = klemm((T - tGas) / 0.5), kl = stoss(T, tNix, 0.8, 3.2), zieh = 0.14 * Math.min(1, ruck * 1.6) * (T < tNix ? 1 + 0.12 * Math.sin(T * 47) : 1 - weich(tNix, tNix + 0.18, T)); wagenauf(B, a, T, { licht: T < tNix + 0.3 ? 1 : Math.max(0, 0.7 - (T - tNix - 0.3) * 2 + 0.3 * Math.sin(T * 40)), nick: (T < tNix ? -0.035 * ruck : 0) + 0.05 * kl, federn: 0.05 * kl, roll: T < tNix ? 0.012 * Math.sin(T * 41) : 0.02 * kl, zittern: T < tNix ? 1 : 0, strecke: 0 }, KX + zieh);
    fahrer.zeige({ gesicht: T < tNix + 0.1 ? { art: 'dreist' } : { art: 'ertappt' }, lenk: T < tNix ? 0.6 * Math.sin(T * 13) : 0, stoss: 0.2 * kl, schaut: T > tNix + 0.1 ? cam : undefined }, cam, T); kr.g.visible = true; kr.zeige(1, { zittern: T < tNix ? 1 : 0 }, T);
    cam.stelle([[0, [7.95, 1.25, 2.8], [6.0, 1.0, 7.3], 47], [tNix - K2, [7.75, 1.2, 3.05], [5.95, 0.98, 7.3], 46], [K3 - K2 - 0.08, [7.35, 1.12, 3.5], [5.85, 0.9, 7.3], 45]], t, { schlag: 2.0 * kl });
    B.stell(G, [7.35, 0.14, 7.7], { haltung: 'steht', gesicht: 'gleichgueltig', nass: 0.8, haelt: { l: 'geigenkasten' }, blinzeln: false, richtung: -0.4, licht: { ...LICHT.nacht, rand: '#ffc67c' } });
    B.an(rauch, haube, f2); tuer.auf(0);
  };
  const s16a = (t, T) => {
    const [rx, ry, rz] = RAD, kl = stoss(T, tKling, 0.4, 8), hebel = klemm((T - tEisen) / 0.15), biss = T > tBiss; wagenauf(B, a, T, { roll: biss ? 0.008 * Math.sin(T * 30) : 0.01 * kl }); fahrer.zeige({ sichtbar: false }, cam, T); kr.g.visible = true; kr.zeige(1, { zittern: biss ? 0.5 : 0 }, T);
    cam.stelle([[0, [rx + 0.15, 0.98, rz - 2.75], [rx + 0.22, 0.72, rz], 44], [tEisen - K3 - 0.02, [rx + 0.15, 0.92, rz - 2.35], [rx + 0.22, 0.7, rz], 43], [tBiss - K3 - 0.03, [rx + 0.1, 0.86, rz - 2.3], [rx + 0.2, 0.68, rz], 43], [tBiss - K3 + 0.16, [rx + 0.05, 0.72, rz - 1.85], [rx + 0.12, 0.62, rz], 42, 'sanft'], [K4 - K3, [rx + 0.04, 0.7, rz - 1.7], [rx + 0.1, 0.6, rz], 41]], t, { schlag: 1.0 * kl });
    const Z = new V(rx + 0.02, ry, rz - 0.34), stich = T < tKling ? Math.max(0, 1 - ((tKling - T) / 0.22)) : 0, ab = weich(tKling, tKling + 0.08, T) * (1 - weich(tKling + 0.3, tKling + 0.5, T));
    let pose, ort = [rx + 0.62, 0.145, rz - 0.42];
    if (T < tEisen) pose = { haltung: 'kniet', gesicht: T < tKling ? { art: 'wut', mund: 'zaehne' } : { art: 'schmerz' }, richtung: 0.4, haelt: { r: { was: 'kreuzschluessel', winkel: -0.4 + 1.6 * ab, gross: 1.1 } }, hand: { r: { ziel: Z.clone().add(new V(0.1 * (1 - stich) - 0.1 * ab, 0.12 * (1 - stich) + 0.42 * ab, 0)), vor: true }, l: [-0.3, 0.6] }, stoss: 0.2 * kl };
    else if (!biss) pose = { haltung: 'kniet', gesicht: { art: 'schmerz', mund: 'zaehne' }, richtung: 0.4, haelt: { r: { was: 'brecheisen', winkel: 0.5 - 0.5 * hebel + 0.08 * Math.sin(T * 33), gross: 1.15 } }, hand: { r: { ziel: Z.clone().add(new V(-0.02, 0.16 - 0.1 * hebel, 0)), vor: true }, l: { ziel: Z.clone().add(new V(0.18, 0.22 - 0.1 * hebel, 0)), vor: true } }, schweiss: 1, roetung: hebel, neigung: 0.1 + 0.05 * Math.sin(T * 30) };
    else { const z = Math.sin(T * 26); ort = [rx + 0.55 + 0.02 * z, 0.145, rz - 0.42]; pose = { haltung: 'hockt', gesicht: { art: 'wut', mund: 'zaehne', augen: 'gekniffen' }, gier: 0.7, kopfneig: 0.62 + 0.09 * z, neigung: 0.62 + 0.05 * z, hand: { r: { ziel: new V(rx - 0.2, ry + 0.22, rz - 0.34), vor: true }, l: { ziel: new V(rx + 0.25, ry - 0.2, rz - 0.34), vor: true } }, schweiss: 1, roetung: 1 }; }
    B.stell(D, ort, { nass: 0.7, ...pose }); B.an(f1); tuer.auf(0);
  };
  // 16b das Ersatzrad rollt davon, der Polizist stoppt es
  const s16b = (t, T) => {
    wagenauf(B, a, T); fahrer.zeige({ sichtbar: false }, cam, T); kr.g.visible = true; kr.zeige(1, {}, T); const tS = K4 + 0.3, u = klemm((T - K4 + 0.12) / (tS - K4 + 0.12)), x = misch(5.6, 8.05, u), tZ = tS + 0.2;
    B.an(rad); rad.g.position.set(x, 0.14, 6.0); rad.g.rotation.set(0, 0, 0); rad.zeige({ strecke: x, kippen: 0.03 * stoss(T, tS, 0.5, 4), eiern: u < 1 ? 0.4 : 0 }, T);
    cam.stelle([[0, [6.9, 0.95, 3.6], [6.6, 0.75, 6.2], 48], [tS - K4, [7.95, 1.15, 3.2], [8.25, 0.95, 6.2], 48, 'raus'], [ende - K4, [8.1, 1.12, 3.4], [8.3, 0.98, 6.2], 46]], t, { schlag: 0.8 * stoss(T, tS, 0.3, 8) + 0.6 * stoss(T, tZ, 0.2, 10) });
    const kleb = weich(tS + 0.06, tZ, T); B.stell(C, [8.62, 0.14, 6.25], { haltung: 'steht', gesicht: 'streng', richtung: 0.25, nass: 0.5, fuss: { r: new V(misch(8.35, 8.36, u), 0.5, 5.95) }, haelt: { r: kleb < 0.98 ? 'strafzettel' : null }, hand: { r: { ziel: [0.0, 0.0], ...(kleb > 0.02 ? { ziel: new V(misch(8.3, 8.12, kleb), misch(1.15, 0.72, kleb), 5.85) } : { ziel: [0.3, 1.1] }), vor: true }, l: [-0.4, 0.95] } });
    if (kleb >= 0.98) { zettel.visible = true; zettel.position.set(8.05, 0.52, 5.86); zettel.rotation.set(0, Math.PI, 0.18); }
  };
  const zettel = B.neu(new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.36), new THREE.MeshBasicMaterial({ map: linsenzettelBild(), side: THREE.DoubleSide })));
  const L = [[S.ab, innen], [K2, aussen], [K3, s16a], [K4, s16b]];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); huelle.visible = false; kr.g.visible = false; tuer.auf(0); P.buehne.klapp(1); a.g.visible = false; einstellung(L, T); B.figuren(cam, T); for (const e of [rauch, haube, f1, f2]) if (e.g.visible) e.zeige(T, cam);
    nebel.zeige(cam, { deckung: 0.96 * weich(K3 - 0.14, K3 - 0.01, T) * (1 - weich(K3 + 0.02, K3 + 0.2, T)), b: 1.1, h: 1.1 }); fuell.position.copy(cam.position).add(new V(0.4, 1.2, 0)); fuell.intensity = T < K2 ? 0 : 7; o.zeige(T, cam);
  } };
}
const linsenzettelBild = () => canvasTex(260, 360, (c, W, H) => { c.fillStyle = '#fff6d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c62f3a'; c.fillRect(0, 0, W, 92); c.fillStyle = '#fff'; c.font = '900 62px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TICKET', W / 2, 48); c.strokeStyle = '#6a5a70'; c.lineWidth = 8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(26, 136 + i * 50); c.lineTo(W - 26 - (i % 2) * 50, 136 + i * 50); c.stroke(); } c.strokeStyle = '#1a1420'; c.lineWidth = 12; c.strokeRect(3, 3, W - 6, H - 6); });

// 17 bis 19, Morgen
function morgen(R, plan, S) {
  const w = (s, t0 = 57) => wort(plan, s, t0), o = stadt(R, { stimmung: 'morgen', seite: 'konzert' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo({ kofferLeer: true })), D = B.fig('dale'), G = B.fig('geiger'), C = B.fig('polizist'), tuer = buehnentuer(o), kr = new Kralle({ r: a.T.r }), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }); a.punkt('vorderradL').add(kr.g);
  const klavier = B.neu(requisite('klavierfluegel', { mass: 0.17 })), kasse = B.neu(requisite('kasse', { anzeige: '$ 9,999' })), uhr = B.neu(requisite('golduhr', {})), rolle = B.neu(papierrolle({ r: 0.8, b: 0.58 })), rahmen = B.neu(rahmenlampe()), pelz = B.neu(new Ding({ was: pelzbuendel }, { licht: 'tag' })), zettel = B.neu(new Ding({ was: 'strafzettel' }, { licht: 'tag' })), finger = B.neu(new IchHaende({ licht: 'tag', dick: 0.05 }));
  // Tisch bei x TX, Bahn von der Rolle ueber den Tisch auf den Boden bis zum Rad
  const TX = 2.35, TZ = 6.35, TH = 0.9, RX = 0.15, bahn = B.neu(papierbahn([[RX + 0.55, 0.14 + 0.8 + 0.58], [1.15, 1.18], [1.75, TH + 0.13], [2.0, TH + 0.025], [2.95, TH + 0.025], [3.08, TH - 0.06], [3.14, 0.55], [3.3, 0.2], [3.7, 0.17], [4.2, 0.24], [4.7, 0.165], [5.15, 0.22], [5.7, 0.165], [6.2, 0.18]], { b: 0.5, z: TZ - 0.1 }));
  const tisch = B.neu(new THREE.Group()); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.045, 0.85), mat(0x9a6a3c, { roughness: 0.7 })); b.position.y = TH; b.castShadow = true; tisch.add(b); for (const [x, r] of [[-0.45, 0.28], [-0.45, -0.28], [0.45, 0.28], [0.45, -0.28]]) for (const z of [-0.36, 0.36]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.92, 0.035), mat(0x3a3a44, { roughness: 0.5 })); q.position.set(x, 0.45, z); q.rotation.z = r; tisch.add(q); } }
  const K1 = w('so') - 0.04, tMiss = w('missing'), K2 = w('The', 59) - 0.06, tUhr = w('stays') + 0.1, tPelz = w('there') + 0.02, tFahrt = w('pays') - 0.08, K3 = w('And', 62) - 0.1, tGreif = w('parking') + 0.15, tSieh = w('was', 63) + 0.02, ende = plan.dauer ?? 64.64;
  const morgenW = (T, q) => { wagenauf(B, a, T, q); fahrer.zeige({ sichtbar: false }, cam, T); kr.g.visible = true; kr.zeige(1, {}, T); };
  const auf = (T, t0) => Math.min(1, 1.12 * weich(t0, t0 + 0.2, T)) - 0.06 * Math.max(0, stoss(T, t0 + 0.2, 0.6, 3));
  const HX = KX - 2.4; // Heck
  const s17a = (t, T) => {
    const t0 = S.ab + 0.22; morgenW(T, { kofferraum: auf(T, t0), federn: 0.02 * stoss(T, t0 + 0.1, 0.5, 4) }); B.an(klavier); klavier.position.set(KX - 1.92, 0.14 + 0.5, KZ); klavier.rotation.y = -Math.PI / 2;
    cam.stelle([[0, [HX - 4.6, 1.6, KZ - 0.55], [HX + 1.0, 1.42, KZ - 0.05], 46], [K1 - S.ab, [HX - 4.0, 1.62, KZ - 0.4], [HX + 1.0, 1.42, KZ], 45]], t);
    B.stell(D, [HX - 0.55, 0.14, KZ - 0.72], { haltung: 'steht', gesicht: 'dreist', schaut: C.g, arme: { l: 'jubelt', r: 'jubelt' }, hand: T < t0 + 0.16 ? { r: new V(HX - 0.1, 1.15, KZ - 0.3) } : { r: { ziel: [0.62, 1.3], form: 'offen' }, l: { ziel: [-0.5, 1.75], form: 'offen' } }, stoss: 0.12 * stoss(T, t0 + 0.12, 0.5, 5) }); B.stell(C, [HX - 0.45, 0.14, KZ + 0.72], { haltung: 'haelt', gesicht: 'streng', haelt: { l: 'notizblock' }, schaut: D.g });
  };
  const s17b = (t, T) => {
    morgenW(T, { kofferraum: 1 }); B.an(klavier); klavier.position.set(KX - 1.92, 0.14 + 0.5, KZ + 0.02); klavier.rotation.y = -Math.PI / 2; const dr = weich(tMiss - 0.16, tMiss, T), los = weich(tMiss + 0.14, tMiss + 0.3, T);
    cam.stelle([[0, [HX - 1.5, 1.55, KZ - 0.05], [HX + 0.6, 0.98, KZ], 46], [0.42, [HX - 0.62, 1.42, KZ], [HX + 0.48, 0.72, KZ], 42, 'sanft'], [K2 - K1, [HX - 0.5, 1.36, KZ], [HX + 0.48, 0.71, KZ], 40]], t, { schlag: 0.25 * stoss(T, tMiss, 0.2, 9) });
    B.an(finger); const Z = klavier.localToWorld(new V(0.05, 0.75, 0.62)); finger.zeige({ r: { ziel: [Z.x, Z.y, Z.z].length ? Z.clone().add(new V(0, 0.16 * (1 - dr) + 0.1 * los, 0)) : Z, form: 'finger', zeig: 2.6, von: [1.1, 0.7] } }, cam, T);
  };
  const s18 = (t, T) => {
    morgenW(T); const zug = Math.max(0, T - K2) * 1.5 + 0.5 * Math.max(0, T - tFahrt) ** 2; B.an(tisch, kasse, rolle, rahmen, bahn); tisch.position.set(TX, 0.14, TZ - 0.1); bahn.userData.setze(zug); const taste = Math.abs(Math.sin(T * (7 + 5 * klemm((T - K2) / 2.5))));
    kasse.position.set(TX + 0.42, 0.14 + TH + 0.03, TZ + 0.12); kasse.rotation.y = Math.PI + 0.35; kasse.scale.setScalar(0.85); kasse.stelle({ lade: taste > 0.7 ? 1 : 0.3 }); rolle.position.set(RX, 0.14 + 0.8, TZ - 0.1); rolle.rotation.z = -zug / 0.8; rahmen.position.set(0.98, 1.22, TZ - 0.42); rahmen.rotation.set(0, Math.PI, 0.12 * Math.sin(T * 5) + 0.12);
    cam.stelle([[0, [1.55, 1.75, 2.35], [1.35, 1.2, TZ], 50], [tFahrt - K2, [1.85, 1.7, 2.9], [1.75, 1.22, TZ], 49], [tFahrt - K2 + 0.45, [3.7, 1.35, 3.6], [3.5, 0.62, TZ], 48, 'linear'], [w('wallpaper') - K2 + 0.05, [5.35, 0.9, 4.7], [5.6, 0.5, 7.3], 44, 'raus'], [K3 - K2, [5.35, 0.86, 5.1], [5.62, 0.52, 7.3], 42]], t);
    B.stell(C, [TX - 0.12, 0.14, TZ + 0.55], { haltung: 'steht', gesicht: 'streng', hand: { l: { ziel: new V(TX + 0.4, 0.14 + TH + 0.3 + 0.08 * taste, TZ), vor: true }, r: { ziel: new V(TX - 0.3, 0.14 + TH + 0.08, TZ - 0.1), vor: true } }, nick: 0.12, stoss: 0.04 * taste });
    const gu = weich(tUhr - 0.2, tUhr, T), gp = weich(tPelz - 0.2, tPelz + 0.02, T); B.stell(D, [1.12, 0.14, TZ + 0.55], { haltung: 'steht', gesicht: { art: 'betroffen', mund: 'traurig' }, traenen: 0.8, hand: { l: T < tPelz + 0.1 && T > tPelz - 0.5 ? { ziel: new V(misch(1.3, TX - 0.42, gp), misch(1.45, 1.22, gp), TZ - 0.1), vor: true } : { ziel: new V(misch(1.2, TX - 0.35, gu), 1.25, TZ - 0.1), vor: true }, r: [0.36, 0.9] }, schaut: tisch, nass: 0 });
    uhr.visible = T > tUhr - 0.4; uhr.position.set(misch(1.2, TX - 0.3, gu), misch(1.3, 0.14 + TH + 0.06, gu), TZ - 0.42); uhr.rotation.set(-1.2, Math.PI, 0); uhr.scale.setScalar(1.5); pelz.g.position.set(misch(1.25, TX - 0.3, gp), misch(1.45, 0.14 + TH + 0.17, gp), TZ - 0.25); pelz.zeige({ sichtbar: T > tPelz - 0.35, gross: 1.1 }, cam, T);
  };
  const s19 = (t, T) => {
    morgenW(T); const [rx, ry, rz] = RAD, tk = weich(K3 + 0.55, K3 + 0.95, T); tuer.auf(misch(0.37, 0, weich(K3 + 0.85, K3 + 1.05, T)));
    cam.stelle([[0, [5.35, 0.86, 5.1], [5.62, 0.52, 7.3], 42], [0.5, [5.2, 1.25, 3.55], [5.25, 1.22, 7.3], 49, 'sanft'], [tSieh - K3, [5.05, 1.2, 3.7], [5.1, 1.14, 7.3], 48], [ende - K3, [5.3, 0.78, 5.55], [5.58, 0.55, 7.3], 44, 'sanft']], t);
    const gx = misch(6.75, 6.05, weich(K3, K3 + 0.8, T)); if (T < K3 + 1.0) B.stell(G, [gx, 0.3, 9.35], { haltung: 'steht', gesicht: { art: 'gleichgueltig', mund: tk > 0.5 ? 'laecheln' : 'zu' }, richtung: -0.3, haelt: { l: 'geigenkasten', r: 'schluessel' }, hand: { r: { ziel: [0.42, 1.5 + 0.03 * Math.sin(T * 14)], form: 'klein' }, l: [-0.4, 0.8] } });
    const steck = weich(K3 + 0.3, K3 + 0.6, T), WI = amWagen(a, 1.1, 1.06, -0.42), weg = weich(K3 + 0.85, K3 + 1.2, T); B.stell(C, [misch(4.55, 3.0, weg), 0.14, 6.85], weg > 0.05 ? { haltung: 'geht', nach: Math.PI, laufphase: gang(1.5 * weg), gesicht: 'streng' } : { haltung: 'steht', gesicht: 'streng', richtung: -0.5, haelt: { l: steck < 0.98 ? 'strafzettel' : null }, hand: { l: { ziel: new V(4.4, 1.2, 6.7).lerp(WI, steck), vor: true }, r: [0.38, 0.75] } });
    const gr = weich(tGreif - 0.15, tGreif + 0.05, T), mu = weich(tGreif + 0.1, tGreif + 0.32, T), ein = weich(tSieh + 0.18, tSieh + 0.4, T); if (T > K3 + 0.85) B.stell(D, [misch(3.4, 4.55, weich(K3 + 0.85, tGreif - 0.1, T)), 0.14, 6.75], { haltung: 'steht', gesicht: T < tSieh ? 'dreist' : ein > 0.6 ? { art: 'ertappt', mund: 'schief' } : 'ertappt', haelt: { l: gr >= 0.98 && ein < 0.95 ? { was: 'strafzettel', gross: 0.9 } : null }, hand: { l: gr < 0.98 ? { ziel: new V(4.4, 1.1, 6.6).lerp(WI, gr), vor: true } : mu < 1 || ein <= 0 ? { ziel: [misch(-0.42, -0.06, mu), misch(1.15, 1.2, mu)], vor: true } : { ziel: [misch(-0.06, -0.2, ein), misch(1.2, 0.66, ein)], vor: true } }, blick: T > tSieh ? [-0.7, 0.9] : [0, 0], kopfneig: T > tSieh ? -0.08 : 0.05, schweiss: T > tSieh ? 1 : 0 });
    zettel.g.position.copy(WI); zettel.zeige({ sichtbar: steck >= 0.98 && gr < 0.98, gross: 0.9, dreh: 0.3 }, cam, T);
  };
  const L = [[S.ab, s17a], [K1, s17b], [K2, s18], [K3, s19]];
  return { scene: o.scene, look: o.look, cam, zeige(T) { B.leer(); kr.g.visible = false; tuer.auf(0); P.buehne.klapp(1); einstellung(L, T); o.mische('regen', T < K2 ? 0.75 - 0.3 * an(S.ab, K2, T) : 0); B.figuren(cam, T); o.zeige(T, cam); } };
}
