// Einstellungen 11-13: Nebelabend an der letzten Tuer, "Ninety.", das Notizbuch und die Medaille
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { nebel as nebelbank, scheine as effektScheine } from './aussen_wetter.js';
import { buero } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { fliege } from './fahrten.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import * as BW from './schwelle_b.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, limo, licht, stoss } from './schwelle_hilfe.js';

const TX = 49.55, TZ = 18.85;
// grosse Schraube am Briefkasten: Sechskant mit Scheibe
const schraube = () => { const g = new THREE.Group(), m = H.mat(0xc9ced8, { roughness: 0.3, metalness: 0.6, envMapIntensity: 1.6 }), d = H.mat(0x8f96a4, { roughness: 0.4, metalness: 0.5 }); g.add(H.mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.014, 24).rotateX(Math.PI / 2), d), H.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 6).rotateX(Math.PI / 2), m, { p: [0, 0, 0.03] }), H.mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), H.mat(0x2a2632), { p: [0, 0, 0.054], r: [0, 0, 0.5] })); return g; };

// ---------- 11 und 12: EINE Fahrt: ueber der Nebelstrasse herunter zur letzten Tuer, Angebot, Frage, "Ninety." ----------
const klingel = (plan) => ({ id: 'klingel', ab: plan.an('Then one foggy') - 0.05, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false, schatten: 30 }), P = o.punkte, H8 = P.haeuser[8], cam = new Kamera(48), li = licht(o, st), tK = plan.an('rings') + 0.04, tL = plan.an('last') + 0.12, tA = plan.ende('doorbell') - 0.3, tI = plan.an('The quiet guy inside'), tW = [plan.an('inside') - 0.06, plan.an('want') - 0.1, plan.an('mailbox', 3)], tF = plan.an('He just') - 0.05, tZ = plan.an('that car') - 0.02, tN = plan.an('Ninety') - 0.08;
  P.tonnen.forEach((k) => k.zeige(false)); const kasten = P.briefkaesten[8]; kasten.zeige(false); kasten.pfosten.visible = false; o.wald[0].aus.push([53, 61, 3, 8]);
  fernwelt(o, { ort: 'vorstadt' }); leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, nacht: true, sperre: [[TX - 12, TX + 14, 3, 18], [-130, 130, -4, 4]] });
  const heil = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 26 }), sr = schraube(); heil.gruppe.position.set(TX - 1.7, 0.05, 8.6); heil.gruppe.rotation.y = Math.PI / 2 + 0.5; heil.gruppe.scale.setScalar(1.15); sr.scale.setScalar(1.35); sr.position.set(0, 0.8, 0.055); heil.gruppe.add(sr); o.scene.add(heil.gruppe);
  const kombi = new Fahrzeug('kombi', { schild: 'E=MC2' }); o.scene.add(kombi.g); kombi.g.position.set(TX - 8.8, 0.03, 12.4); kombi.g.rotation.y = Math.PI / 2; const L = limo(o, null, li, { zwerg: true }); L.g.position.set(TX - 4.6, 0.05, 11.6); L.g.rotation.y = -0.5; BW.einfahrten(o, [[6, 'stufe', 0x3f7fc0], [5, 'gelaende', 0xe8e6e2], [4, 'kombi', 0x4f9a5a], [3, 'stufe', 0xd9a23a], [7, 'stufe', 0x8a4fa0]]);
  const dale = new Figur(BRILLE, { licht: { ...li, ton: '#f4e2e4' } }), er = new Figur(RUHIGER, { licht: { ...li, ton: '#ffe9d2' } }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }); o.scene.add(dale.g, er.g, koffer); koffer.scale.setScalar(1.15);
  const ware = [requisite('briefkasten', { farbe: 0xd8323c, pfosten: false, nummer: 1 }), requisite('gartenzwerg'), H.mesh(new THREE.BoxGeometry(0.12, 0.8, 0.03), H.mat(0xfbf6ec, { emissive: 0xfbf6ec, emissiveIntensity: 0.35 }))]; { const s = new THREE.Shape(); s.moveTo(-0.055, 0); s.lineTo(0.055, 0); s.lineTo(0, 0.1); ware[2].add(H.mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(0, 0.4, -0.015), H.mat(0xfbf6ec, { emissive: 0xfbf6ec, emissiveIntensity: 0.35 }))); } ware.forEach((w) => o.scene.add(w));
  // Muster auf dem Rasen vor dem Koffer
  const muster = [[requisite('gartenzwerg'), 2.55, 14.75, 0.9], [requisite('briefkasten', { farbe: 0x3f7fc0, pfosten: false, nummer: 7 }), 3.0, 13.15, 1.2], [requisite('briefkasten', { farbe: 0xf2c43a, pfosten: false, nummer: 5 }), 3.0, 13.95, 1.2], [requisite('gartenzwerg', { gesicht: 'schreck' }), 2.3, 12.85, 0.95]].map(([m, x, z, g]) => { m.position.set(TX + x, 0.05, z); m.rotation.y = 1.25 + 0.4 * (z - 13.7); m.scale.setScalar(g); o.scene.add(m); return m; });
  const tuerlicht = o.licht([TX + 0.2, 2.1, 17.9], { k: 9, weite: 9, farbe: 0xffc27a }), lampe = o.licht([TX + 0.5, 2.3, 21], { k: 3.2, weite: 6, farbe: 0xffcf94 }), wagen = o.licht([TX - 1.5, 0.9, 11.6], { k: 5, weite: 6, farbe: 0xffe2b8 });
  const grau = new THREE.Color(0x6f8a9c), Z = H.rng(6), nebelF = new THREE.Fog(0x4c6476, 8, 90); o.scene.fog = nebelF;
  const BA = Array.from({ length: 16 }, (_, i) => [TX + 6 - i * 7.5, 0.7 + 0.5 * Z(), (i % 2 ? -1 : 1) * (2 + 8 * Z()), 16, 1.8 + 1.2 * Z(), 0.42, Math.PI / 2 + (Z() - 0.5) * 0.5]), bank = nebelbank(BA, grau); bank.children.forEach((m, i) => { m.userData.z = m.position.z; m.userData.v = (i % 2 ? -1 : 1) * (0.3 + 0.4 * Z()); m.renderOrder = 9; }); o.scene.add(bank);
  const hof = effektScheine([[TX - 2.95, 0.72, 13.45, 1.0], [TX - 2.3, 0.72, 12.3, 1.0]], { farbe: 0xfff2d8, k: 0.5 }); o.scene.add(hof);
  const FAHRT = [[S.ab, [TX + 27, 13.5, -3.2], [TX - 14, 1.0, 4.5], 52], [S.ab + 0.75, [TX + 16.5, 7.0, 3.4], [TX - 3.4, 1.2, 11.2], 51], [tK, [TX + 4.6, 2.3, 10.6], [TX - 0.3, 1.6, 17.8], 46], [tA + 0.12, [TX + 4.3, 1.95, 11.2], [TX - 0.2, 1.5, 17.8], 44], [tW[0] + 0.45, [TX + 7.6, 1.7, 12.9], [TX - 0.6, 1.12, 14.75], 45], [tW[2] + 0.3, [TX + 7.7, 1.62, 13.5], [TX - 0.8, 1.12, 14.5], 45], [tF + 0.6, [TX + 7.6, 1.6, 13.7], [TX - 0.9, 1.12, 14.4], 45], [tZ + 0.35, [TX + 7.3, 1.55, 13.9], [TX - 1.2, 1.1, 14.15], 45], [tN + 0.05, [TX + 5.9, 1.6, 14.0], [TX - 1.2, 1.25, 13.65], 43], [S.bis, [TX + 5.3, 1.55, 13.9], [TX - 1.0, 1.3, 13.75], 42]];
  return { scene: o.scene, look: { ...o.look, sat: (o.look.sat ?? 1.2) * 1.02 }, cam, zeige(t) {
    const auf = weich(tA - 0.02, tA + 0.32, t), hoehe = 1 - weich(S.ab + 0.4, tK + 0.2, t); fliege(cam, FAHRT, t, { wackeln: 0.004 });
    H8.tuer(auf); tuerlicht.intensity = 3 + 9 * auf; bank.children.forEach((m) => { m.position.z = m.userData.z + m.userData.v * (t - S.ab - 3); }); hof.visible = true;
    // Dale: Weg hinauf, klingelt zweimal, weicht mit dem Musterkoffer auf den Rasen zurueck
    const run = klemm((t - S.ab + 0.2) / (tK - 0.16 - S.ab + 0.2)), zurueck = weich(tA + 0.3, tW[0] + 0.3, t), zHin = 13.6 + 4.75 * run, zD = zHin + (14.15 - zHin) * zurueck, xD = TX - 0.1 - 0.2 * zurueck, geht = run < 0.999 || (zurueck > 0.02 && zurueck < 0.98), yD = zD > 17.2 ? 0.34 : 0.05 + 0.29 * weich(16.3, 17.2, zD);
    const kl = Math.max(weich(tK - 0.14, tK, t) * (1 - weich(tK + 0.16, tK + 0.26, t)), weich(tL + 0.02, tL + 0.12, t) * (1 - weich(tL + 0.3, tL + 0.42, t))), i = t < tW[0] ? -1 : t < tW[1] ? 0 : t < tW[2] ? 1 : 2, hub = i >= 0 ? feder(an(tW[i] - 0.1, tW[i] + 0.24, t)) : 0, weg = weich(tF - 0.05, tF + 0.2, t), stolz = weich(tN, tN + 0.16, t), WH = i >= 0 ? hub * (1 - weg) : 0, nein = weich(tW[2] + 0.16, tW[2] + 0.26, t) * (1 - weich(tW[2] + 0.72, tW[2] + 0.84, t));
    dale.g.position.set(xD, yD, zD);
    dale.zeige({ haltung: geht ? 'geht' : stolz > 0.4 ? 'inhueften' : 'steht', laufphase: (zHin + zurueck * 3) / 0.96, nach: t > tF + 0.5 ? new V(TX + 3.4, 0, t > tZ && t < tN ? 11 : 16) : new V(TX, 0, 19.6), versatz: [0, geht ? 0.03 * Math.abs(Math.sin(((zHin + zurueck * 3) / 0.96) * 6.28)) : 0], brille: t > tN + 0.04 ? 'auf' : 'hoch', stoss: 0.5 * stolz * Math.exp(-(t - tN) * 2), neigung: 0.08 * stolz,
      hand: t < tW[0] - 0.3 && kl <= 0.05 ? { l: [-0.42, 0.62] } : kl > 0.05 ? { l: [-0.42, 0.62], r: { ziel: new V(TX - 0.72, 1.46, 19.35), form: 'finger' } } : stolz > 0.4 ? undefined : { r: t > tZ - 0.05 ? new V(TX - 0.9, 1.15, 13.2) : [0.34, 0.72], l: new V(TX + 0.05, 0.75 + 0.42 * WH, zD + 0.3 + 0.32 * WH) },
      gesicht: stolz > 0.1 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : t > tW[2] + 0.55 && t < tF + 0.4 ? { augen: 'offen', brauen: 'traurig', mund: 'o' } : ['frech', 'unschuld', 'frech', 'freude'][i + 1], sprechen: H.redet(plan, t, tN, tN + 0.6) }, cam, t);
    const hl = dale.hand('l'), hr = hl, ab = weich(tW[0] - 0.35, tW[0] - 0.05, t); if (ab < 0.02) { koffer.position.set(hl.x, hl.y - 0.56, hl.z); koffer.rotation.set(0.06 * Math.sin(zD * 6.5), Math.PI / 2 + 0.2, 0); koffer.stelle({ offen: 0 }); } else { koffer.position.set(hl.x + (TX + 0.5 - hl.x) * ab, (hl.y - 0.56) * (1 - ab) + 0.1 * ab, hl.z + (13.25 - hl.z) * ab); koffer.rotation.set(0, Math.PI / 2 + 0.3 * ab, 0); koffer.stelle({ offen: 0 }); }
    ware.forEach((w, j) => { const an1 = [2, 1, 0][i] === j && weg < 0.9 && hub > 0.05, q = j === 2 ? 0.1 : 0.02; w.visible = an1; w.position.set(hr.x + 0.05, hr.y + q - 0.3 * (1 - hub) - 0.6 * weg, hr.z + 0.1); w.rotation.set(0, j === 2 ? Math.PI / 2 : Math.PI / 2 - 0.2, j === 2 ? 0.12 : 0); w.scale.setScalar(j === 1 ? 1.15 : 1.25); });
    // der Ruhige: steht in der offenen Tuer, tritt mit der Tasse an die Stufe
    const raus = weich(tA + 0.45, tW[1] + 0.25, t), gehtR = raus > 0.02 && raus < 0.98, zR = 19.75 - 4.3 * raus, zeigt = weich(tF + 0.28, tF + 0.5, t) * (1 - weich(tN + 0.05, tN + 0.25, t)), notiz = weich(tN + 0.1, tN + 0.32, t); er.g.position.set(TX + 0.02, 0.05 + 0.29 * weich(16.2, 17.1, zR), zR);
    er.zeige({ sichtbar: auf > 0.1, haltung: gehtR ? 'geht' : 'steht', laufphase: zR / 0.9, nach: new V(xD, 0, zD), gier: nein > 0.02 ? 0.75 * nein * Math.sin((t - tW[2]) * 19) : undefined, gesicht: 'gleichgueltig', haelt: notiz > 0.4 ? { l: 'notizblock', r: 'stift' } : { l: 'tasse' }, hand: { l: [-0.14, 1.02], ...(zeigt > 0.05 ? { r: { ziel: new V(TX + 0.2, 0.75 + 0.5 * zeigt, zR - 0.75 * zeigt - 0.1), form: 'finger' } } : notiz > 0.05 ? { r: [0.02 + 0.03 * Math.sin(t * 34), 1.06] } : {}) }, blick: notiz > 0.4 ? [0, 0.8] : zeigt > 0.5 ? [0.45, 0.2] : [0, 0.1], sprechen: t > tF ? H.redet(plan, t, tF, tZ + 0.7) * 0.6 : 0 }, cam, t);
    L.a.zeige({ licht: 1.2 }, t); kombi.zeige({ licht: 0 }, t);
    const f = cam.getWorldDirection(new V()); o.fokus = new V(cam.position.x + f.x * 9, 0, cam.position.z + f.z * 9); o.zeige(t, cam); nebelF.near = 7 + 16 * hoehe; nebelF.far = 62 + 90 * hoehe;
  } };
} });

// ---------- 13: 90, der Nobelpreis als Untersetzer ----------
const notizbuch = (plan) => ({ id: 'notizbuch', ab: plan.an('The guy writes') - 0.08, rein: { art: 'schnitt' }, bau(R, plan, S) {
  // Medaille gross beschriftet; die Kaffeeringe kommen vom Untersetzer-Dasein
  const praegung = (q) => { q.fillStyle = '#e0b030'; q.beginPath(); q.arc(256, 256, 118, 0, 7); q.fill(); q.fillStyle = '#5a2c08'; q.textAlign = 'center'; q.textBaseline = 'middle'; const T = 'NOBEL PRIZE'; q.save(); q.translate(256, 256); for (let i = 0; i < T.length; i++) { q.save(); q.rotate((i - (T.length - 1) / 2) * 0.27); q.translate(0, -170); q.font = `900 66px ${H.SCHRIFT}`; q.fillText(T[i], 0, 0); q.restore(); } q.restore(); H.schreibe(q, 'PHYSICS', 256, 262, 92, { f: '#5a2c08', max: 262 }); q.strokeStyle = '#5a2c08'; q.lineWidth = 7; for (const w of [0, 1.05, -1.05]) { q.beginPath(); q.ellipse(256, 392, 52, 19, w, 0, 7); q.stroke(); } };
  const o = buero(R, { art: 'arbeitszimmer', medaille: praegung }), cam = new Kamera(), K = o.kameras, tS = plan.an('writes') - 0.05, tSe = plan.ende('down') + 0.12, tM = plan.an('He can', 2) - 0.02, tN = plan.an('Nobel') - 0.05, H0 = o.punkte.medaille[1], er = new Figur(RUHIGER, { licht: { ton: '#ffe6c4', seite: 1, rand: '#ffc27a', stufe: { sat: o.look?.sat ?? 1.2, con: o.look?.con ?? 1.06, lift: o.look?.lift ?? [0, 0, 0.02] } }, schatten: false, bodenschatten: false }); o.scene.add(er.g); er.g.position.set(0, 0, 0);
  const mz = K.medaille[1], glanz = effekt.glanz({ ort: [mz[0] + 0.065, mz[1] + 0.012, mz[2] + 0.045], t0: plan.an('Nobel') + 0.02, dauer: 0.6, groesse: 0.06 }), ich = new H.IchHaende({ licht: { ton: '#ffe6c4', seite: 1 }, dick: 0.032 }); o.scene.add(ich.g); o.scene.add(glanz.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const ts = plan.ende('physics') - 0.35;
    fliege(cam, [[S.ab, [0.12, 1.42, 1.68], [0.0, 0.76, 0.93], 44], [tSe - 0.35, [0.08, 1.46, 1.84], [0.0, 0.82, 0.82], 44], [tM + 0.4, [-0.2, 1.62, 3.0], [-0.08, 1.36, 0], 46], [tN - 0.42, [-0.1, 1.6, 2.95], [-0.02, 1.34, 0], 46], [tN + 0.2, [0.56, 1.24, 1.7], [0.45, H0 + 0.05, 0.92], 38], [S.bis, [0.6, 1.13, 1.48], [0.46, H0 + 0.05, 0.93], 37]], t, { wackeln: 0.002, ruheAn: 0.1 });
    const nipp = weich(tM + 0.2, tM + 0.5, t) * (1 - weich(tM + 0.95, tM + 1.15, t)), TO = [0.12 - 0.05 * nipp, 1.08 + 0.1 * nipp, 0.42], hoch = 1 - weich(tN + 0.52, tN + 0.86, t), us = an(tS, tSe, t), vh = hoch * hoch * (3 - 2 * hoch), los = weich(tN + 0.95, tN + 1.2, t), tz = t > tN + 0.12 && los < 0.98;
    const griff = new V(0.46 + (TO[0] - 0.46) * vh + 0.05 + 0.05 * los, H0 + 0.09 + (TO[1] - H0 - 0.01) * vh + 0.1 * los, 0.94 + (TO[2] - 0.94) * vh - 0.02 - 0.4 * los), stift = new V(-0.075 + 0.13 * us + 0.012 * Math.sin(us * 40) - 0.1 * weich(tSe - 0.05, tSe + 0.2, t), H0 + 0.045, 0.95 + 0.012 * Math.cos(us * 40) - 0.45 * weich(tSe - 0.05, tSe + 0.2, t)), schr = t < tSe + 0.2;
    // Oberarm malt die Figur, den Unterarm ueber dem Tisch die Handebene: beide treffen sich am Ellbogen
    er.zeige({ haltung: 'schreibt', kippt: 0, haelt: null, hand: { r: tz ? [0.36, 0.86] : hoch > 0.6 ? new V(TO[0] + 0.062, TO[1] - 0.004, TO[2]) : [0.3, 0.8], l: schr ? [-0.3, 0.9] : [-0.34, 0.8] }, sitzhoehe: 0.5, richtung: t > tM ? 0 : 0.1, gesicht: t > tM ? 'zufrieden' : 'gleichgueltig', blick: [0, t < tM ? 0.9 : 0.2] }, cam, t);
    const elle = (s) => { const q = er.hand(s).clone().project(cam); return [q.x, q.y]; };
    ich.zeige(schr ? { l: { ziel: stift, haelt: { was: 'stift', gross: 1.5 }, von: elle('l') } } : tz ? { r: { ziel: griff, form: 'faust', von: elle('r') } } : {}, cam, t);
    o.zeige(t, cam, { lampe: 1, notiz: an(tS, tSe, t), tasseHoch: hoch, tasseOrt: TO }); glanz.zeige(t, cam);
  } };
} });

export const teil4 = (plan) => [klingel(plan), notizbuch(plan)];
