// Zweite Haelfte, Regenmontag (40.4-50.5) und Abrechnung auf dem Rasen (59.3-63.2): eine Welt, drei lange Fahrten.
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, Figur, LOOKS, Fahrzeug, FARBEN, ROT, kombi, tafelDyn, schrift, box, zyl, bahn, faxtextur, blechpunkt, lippen } from './tacho_hilfe.js';
import { Kamera, stoss } from './folge.js';
import { fliege } from './fahrten.js';
import { autohof } from './orte_aussen.js';
import { effekt, requisite } from './effekte.js';
import { imWagen } from './helfer.js';
import { Ding, mische } from './figur.js';
import { flugzeug, fensterlicht } from './tacho_b_hilfe.js';

export function regen(R, plan) {
  const w = (s, n) => plan.an(s, n), v = 2 / 30, o = autohof(R, { stimmung: 'regen', schild: false, wimpel: true, schatten: 24 }), P = o.punkte, cam = new Kamera(50);
  const t0 = w('On a wet') - v, tHalt = w('pulls up') + 0.5, tAus = w('and a quiet') + 0.1, tKu = w('kisses'), tNie = w('The man') - v, tCop = w('He copies'), tFx = w('and feeds') - v, tEin = w('fax'), tKof = w('trunk'), t16 = w('Out comes') - v;
  const t18 = w('Apparently') - v, tDr = w('drove', 2), tMeil = w('mostly') - 0.6, tMo = w('mostly'), tFl = w('airport'), t19 = w("And that's") - v;
  P.briefkaesten[4].zeige(false); if (P.briefkaesten[4].pfosten) P.briefkaesten[4].pfosten.visible = false;
  P.tonnen[4].zeige(false);
  const warm = fensterlicht(o);
  // --- Wagen
  const XE = -2.2, ZE = 2.9, L = 27, wg = kombi({ lichtkegel: true, nass: true }), man1 = imWagen(wg, LOOKS.regenmann, 'fahrer', { licht: 'regen' }); o.scene.add(wg.g);
  wg.g.traverse((m) => { if (!m.isMesh || m.material.metalness !== 0.88) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; if (b.min.x > 2.3 && b.min.z > -0.55 && b.max.z < 0.55) m.layers.set(1); }); // Chrom des Kuehlergrills nicht in der Pfuetze spiegeln: dort flackerte er als weisses Streifenquadrat
  const wx = (t) => XE + L * (1 - an(t, t0 - 0.25, tHalt)) ** 2, wz = (x) => mi(ZE, -2, sm(x, 2.5, 17));
  const F = [ROT, FARBEN[0], FARBEN[1], FARBEN[2], FARBEN[4]], C = F.map((f, i) => { const a = new Fahrzeug('taxi', { farbe2: f, schild: 'GRANNY ' + (i + 1), grob: i > 0, glasFront: 0.35, glasSeite: 0.35 }); a.g.position.copy(P.plaetze[i].p); if (!i) a.g.position.z = 9.3; a.g.rotation.y = P.plaetze[i].r; o.scene.add(a.g); return a; });
  const fig = (l, q = {}) => { const f = new Figur(l, { licht: 'regen', ...q }); o.scene.add(f.g); return f; };
  const dale = fig(LOOKS.daleHoch), oma = fig(LOOKS.mietoma), mann = fig(LOOKS.regenmann), hund = fig(LOOKS.passant4), nb = fig(LOOKS.passant7);
  const pf = [-0.6, 0.6].map((q) => effekt.pfuetze({ art: 'rad', ort: (t) => { const x = wx(t); return [x - 1.4, 0.03, wz(x) + q]; }, t0: t0 - 0.2, t1: tHalt - 0.45, fahrt: [-1, 0, 0], seiten: [1, -1] })); o.scene.add(...pf.map((e) => e.g));
  // Fahrgestellnummer: Messingschild vor der Windschutzscheibe
  const vin = tafelDyn(0.95, 0.23, 900, (c, a, b) => { c.fillStyle = '#e8edf5'; c.fillRect(0, 0, a, b); c.strokeStyle = '#4b5264'; c.lineWidth = 14; c.strokeRect(8, 8, a - 16, b - 16); schrift(c, 'NO. 4TAXI312000', a / 2, b * 0.54, 108, '#1a1a24', a - 60); }, { leucht: 0.45, beide: true }); vin.male(1);
  { const q = blechpunkt(C[0], 1.02, -0.1), n = 0; o.scene.add(vin); vin.position.copy(q).y += 0.17; vin.position.z += 0.2; vin.rotation.order = 'YXZ'; vin.rotation.set(-0.45, -2.2, 0); }
  // --- Fax im Kofferraum
  const FX = XE + 2.05, fx = requisite('faxgeraet', { text: 'TAXI' }); fx.scale.setScalar(1.5); fx.position.set(FX, 0.72, ZE); fx.rotation.y = PI / 2; o.scene.add(fx);
  const blatt = tafelDyn(0.4, 0.5, 400, (c, a, b) => { c.fillStyle = '#fdfbf2'; c.fillRect(0, 0, a, b); schrift(c, 'SERIAL NO.', a / 2, 90, 62, '#2b2838', a - 50); schrift(c, '4TAXI', a / 2, 230, 130, '#1a1522', a - 40); schrift(c, '312000', a / 2, 380, 120, '#1a1522', a - 40); }, { leucht: 0.3, beide: true }); blatt.male(1); o.scene.add(blatt);
  const DX = 3.1, DZ = 5.35, tx = faxtextur(), bn = bahn([[FX + 0.35, 0.8, ZE], [FX + 0.62, 0.62, ZE + 0.02], [FX + 0.95, 0.08, ZE + 0.1], [1.7, 0.06, 2.75], [2.5, 0.07, 2.9], [DX - 0.05, 0.1, 3.5], [DX, 0.17, 4.15], [DX, 0.14, DZ - 0.75], [DX, 0.22, DZ - 0.55], [DX, 0.4, DZ - 0.46]], 0.44, tx, { n: 240 }); o.scene.add(bn);
  const rolle2 = tafelDyn(0.5, 0.7, 520, (c, a, b) => { c.fillStyle = '#fdfbf2'; c.fillRect(0, 0, a, b); c.fillStyle = 'rgba(126,190,150,.25)'; for (let i = 0; i < 8; i += 2) c.fillRect(0, i * b / 8, a, b / 8); [['AIRPORT', '148,904'], ['AIRPORT', '243,219'], 0, 0, ['TOTAL', '312,000'], ['AIRPORT', '26,733'], ['PICKUP', '14,931']].forEach((q, i) => { if (!q) return; schrift(c, q[0], 26, 62 + i * 98, 60, '#2b2838', 236, 'left'); schrift(c, q[1], a - 24, 62 + i * 98, 60, i === 4 ? '#c4152a' : '#2b2838', 206, 'right'); }); c.strokeStyle = '#d8162a'; c.lineWidth = 17; c.beginPath(); c.ellipse(a / 2, 308, 226, 92, -0.05, 0.2, 6.6); c.stroke(); schrift(c, 'TAXI', a / 2, 314, 170, '#d8162a', 380); }, { leucht: 0.22, beide: true }); rolle2.male(1); rolle2.rotation.y = PI; o.scene.add(rolle2);
  const kof = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: 0x2f6fd8 }); o.scene.add(kof);
  const jet = flugzeug(); o.scene.add(jet);
  // Lippenabdruck auf der Haube
  const kuss = tafelDyn(0.36, 0.26, 256, (c, a, b) => { c.fillStyle = '#d4002c'; c.lineWidth = 9; c.strokeStyle = '#ffd3df'; c.beginPath(); c.moveTo(12, b * 0.48); c.quadraticCurveTo(a * 0.3, -14, a * 0.5, b * 0.2); c.quadraticCurveTo(a * 0.7, -14, a - 12, b * 0.48); c.quadraticCurveTo(a * 0.5, b * 1.25, 12, b * 0.48); c.fill(); c.stroke(); }, { klar: true, leucht: 0.4 }); kuss.male(1); const kq = lippen(kuss, C[0].punkt('haube'), C[0], 1.75, 0.3, [-5.4, 1.7, 5.6], 1.45, 3.2);
  const TXT = (c) => { c.lineCap = c.lineJoin = 'round'; for (const [b, f] of [[7, '#15101a'], [4, '#b87f3c']]) { c.lineWidth = b; c.strokeStyle = f; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -16); c.stroke(); } c.fillStyle = '#ffe14a'; c.lineWidth = 3; c.strokeStyle = '#15101a'; c.beginPath(); c.roundRect(-42, -84, 84, 70, 4); c.fill(); c.stroke(); schrift(c, 'ONLY', 0, -71, 17, '#1a1522', 74); schrift(c, '9,000', 0, -49, 29, '#c4152a', 78); schrift(c, 'MILES', 0, -26, 17, '#1a1522', 76); }; TXT.raum = 100;
  // Schirm des Stillen als eigenes Stueck: wandert zum Schreiben weich aus der Hand auf die Schulter. Zweite Papierbahn: laeuft aus dem Fax bis vor die Kamera
  const schirm = new Ding({ was: 'regenschirm' }, { schatten: false }); o.scene.add(schirm.g);
  const raus2 = bahn([[FX + 0.32, 0.86, ZE], [FX + 0.7, 1.02, ZE], [FX + 1.3, 0.86, ZE + 0.02], [FX + 2.4, 0.72, ZE + 0.04], [FX + 3.7, 1.0, ZE + 0.03], [4.9, 1.6, ZE + 0.02], [5.75, 2.05, ZE + 0.02]], 0.44, faxtextur(), { n: 240, quer: [0, 0, 1] }); o.scene.add(raus2); raus2.material.side = THREE.FrontSide; { const m = faxtextur(); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(1, -1); const u = new THREE.Mesh(raus2.geometry, new THREE.MeshStandardMaterial({ map: m, side: THREE.BackSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: 0.42 })); u.frustumCulled = false; raus2.add(u); } // Unterseite eigens bedruckt, sonst stuende die Schrift vor der Kamera auf dem Kopf
  // Weg des Stillen: Fahrertuer -> an Dale vorbei -> Kotfluegel des roten Wagens
  const W0 = [[-2.15, 4.35], [-1.2, 5.3], [0.1, 6.15], [0.95, 6.28]], WL = [0]; for (let i = 1; i < W0.length; i++) WL.push(WL[i - 1] + Math.hypot(W0[i][0] - W0[i - 1][0], W0[i][1] - W0[i - 1][1]));
  const LG = WL[WL.length - 1], gang = (s) => { let i = 1; while (i < W0.length - 1 && s > WL[i]) i++; const u = (s - WL[i - 1]) / (WL[i] - WL[i - 1]); return [mi(W0[i - 1][0], W0[i][0], u), mi(W0[i - 1][1], W0[i][1], u)]; };
  let modus = 0; o.dach = (x, z, y) => Math.hypot(x - cam.position.x, z - cam.position.z) < 2.0 || (modus < 1 && Math.hypot(x - mann.g.position.x, z - mann.g.position.z) < 0.78 && y < 2.1) || (Math.abs(z - ZE) < 0.95 && x > XE - 2.3 && x < XE + 2.9 && y < 1.5);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const S1 = t < tFx, S2 = t >= tFx && t < t18 - 3, S3 = !S1 && !S2; modus = S1 ? 0 : 1;
    const hell = S3 ? mi(0.25, 0.85, sm(t, t18, t19)) : 0.0; o.mische('morgen', hell); o.staerke = S3 ? 0.5 * (1 - sm(t, t18 + 0.2, t18 + 1.6)) : 0.75; warm.zeige(S3 ? 1 - 0.7 * hell : 1);
    P.haus.tor(1); o.fokus = S1 ? new V(0, 0, 6) : S2 ? new V(-2, 0, 4) : new V(3, 0, 5);
    // --- Kamera
    if (S1) fliege(cam, [[t0, [-14.5, 2.5, 5.9], [6, 1.5, 0.2], 50], [mi(t0, tHalt, 0.55), [-11.2, 2.2, 6.3], [4, 1.4, 2.2], 50], [tHalt + 0.55, [-7.3, 1.85, 6.7], [0.4, 1.25, 4.35], 50], [tKu + 0.1, [-6.5, 1.7, 6.2], [1.5, 1.25, 6.4], 49], [tNie + 0.9, [-4.4, 1.65, 4.9], [1.3, 1.25, 7.45], 49], [tFx, [-2.7, 1.7, 4.5], [1.2, 1.15, 7.25], 47]], t);
    else if (S2) fliege(cam, [[tFx, [6.6, 2.2, 3.6], [-1.0, 1.15, 2.95], 49], [tKof - 0.1, [6.0, 1.95, 3.1], [-1.0, 1.15, 2.92], 49], [t16 + 0.1, [5.8, 1.8, 2.92], [-0.8, 1.12, 2.92], 49]], t);
    else fliege(cam, [[t18, [3.4, 1.6, -0.6], [2.3, 0.95, 4.6], 50], [tDr, [1.7, 1.7, -0.9], [2.9, 1.4, 5.4], 50], [tMo - 0.2, [0.2, 1.95, -1.1], [3.3, 1.55, 5.8], 51], [t19 + 0.1, [-0.7, 2.2, -1.4], [3.6, 1.95, 6.0], 53]], t, { schlag: 0.25 * stoss(t, tFl + 0.12, 0.3, 8) });
    // --- Kombi
    const x = S1 ? wx(t) : XE, z = wz(x), d = 0.05, dz = wz(x + d) - wz(x - d), br = S1 ? sm(t, t0 + 0.6, t0 + 1.0) * (1 - sm(t, tHalt, tHalt + 0.3)) : 0, tuer = S1 ? sm(t, tAus - 0.35, tAus - 0.05) * (1 - sm(t, tAus + 0.5, tAus + 0.75)) : 0;
    wg.g.position.set(x, 0, z); wg.g.rotation.y = PI - Math.atan2(dz, 2 * d) * (S1 ? 1 : 0); wg.zeige({ strecke: -x, licht: S1 ? 1 : 0.5, nick: -0.022 * br + 0.02 * stoss(t, tHalt, 0.6, 2.4), bremslicht: br > 0.3 ? 1 : 0, wischer: S1 && t < tHalt + 0.3 ? true : 0, kofferraum: S1 ? 0 : 1, tuerFL: tuer, blinker: S1 && t > tHalt - 1.2 && t < tHalt + 0.2 ? 'L' : S3 ? 0 : 0 }, t);
    man1.zeige({ sichtbar: S1 && t < tAus - 0.05, gesicht: 'neutral' }, cam, t); for (const e of pf) { e.zeige(t, cam); e.g.visible = S1; }
    const ab = S3 ? 1 : 0.12 + 0.75 * an(t, t0, t16) ** 0.8; C.forEach((a, i) => a.zeige({ neulack: 1, geist: 0.3, abwaschen: Math.min(1, ab * (i ? 1 + 0.12 * i : 0.55)) * (S3 && !i ? 2 : 1) > 1 ? 1 : Math.min(1, ab * (i ? 1 + 0.12 * i : 0.55)), dachschild: S3 ? 1 : 0, tuerFL: i === 0 && !S3 ? sm(t, tNie - 0.3, tNie) * (1 - (S2 ? 1 : 0)) : 0, federn: i === 0 ? 0.03 * stoss(t, tKu + 0.1, 0.4, 4) : 0 }, t));
    kuss.visible = t > tKu + 0.42; vin.visible = !S3;
    // --- Der Stille
    let M = { sichtbar: false }, mp = [0, 0.06, 0], SM = null; const tGeh = tAus + 0.35, tDa = tCop - 0.25;
    if (S1 && t >= tAus - 0.05) {
      const s = LG * an(t, tGeh, tDa), q = gang(s), geh = t > tGeh && t < tDa, sch = t >= tDa, auf = feder(t, tAus + 0.12, tAus + 0.5), ex = sm(t, tAus - 0.06, tAus + 0.24), sw = sm(t, tDa - 0.04, tDa + 0.2); mp = [q[0], 0.06 - 0.44 * (1 - ex), q[1] - 0.78 * (1 - ex)];
      const SCHR = { haltung: 'steht', richtung: 0.45, neigung: 0.16, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'zu' }, blick: [0.7, 0.75], hand: { l: { ziel: [-0.12, 1.0], form: 'faust', vor: true }, r: { ziel: [0.12 + 0.03 * Math.sin(t * 27), 1.05 + 0.02 * Math.cos(t * 19)], form: 'faust', vor: true } }, haelt: { l: { was: 'notizbuch', gross: 1.35 }, r: { was: 'stift', gross: 1.4 } } };
      const GEHT = { haltung: geh || sch ? 'geht' : 'steht', richtung: geh || sch ? 0.55 : 0.25, laufphase: s / 0.96, gesicht: 'neutral', blick: [0.6, 0], hand: { r: { ziel: [0.3, 1.1], form: 'faust', vor: false }, l: [-0.28, 0.95] }, haelt: { l: { was: 'notizbuch', gross: mi(0.4, 1, ex) } } };
      M = sw > 0 ? mische(GEHT, SCHR, sw) : GEHT; SM = [mi(0.3, -0.3, sw), mi(1.1, 1.02, sw), -0.62 * sw, (1 - 0.2 * sm(t, tNie - 0.5, tNie + 0.3)) * mi(0.12, 1, auf) * mi(1, 0.95, sw)];
    } else if (S2) { const e = sm(t, tEin - 0.4, tEin - 0.05), g0 = sm(t, tKof - 0.38, tKof - 0.18), MM = (g) => ({ haltung: 'steht', richtung: 0.55, gesicht: g ? 'zufrieden' : 'neutral', blick: [0.6, 0.6], hand: { r: { ziel: g ? [0.34, 1.3] : [mi(0.42, 0.78, e), mi(1.3, 1.16, e)], form: 'faust', vor: true }, l: g ? { ziel: [0.12, 1.02], form: 'faust', vor: true } : [-0.34, 0.85] }, haelt: g ? { r: { was: 'thermos', gross: 1.4 * mi(0.2, 1, sm(g0, 0.5, 1)), winkel: -2.1 }, l: { was: 'tasse', gross: 1.4 * mi(0.2, 1, sm(g0, 0.5, 1)) } } : null }); mp = [1.0, 0.06, 3.92]; M = g0 <= 0 ? MM(false) : g0 >= 1 ? MM(true) : mische(MM(false), MM(true), g0); }
    else if (S3) { mp = [1.75, 0.06, 5.0]; M = { haltung: 'steht', richtung: -0.5, gesicht: 'zufrieden', hand: { r: { ziel: [0.24, 1.18 + 0.06 * Math.sin(t * 3)], form: 'faust', vor: true }, l: [-0.32, 0.85] }, haelt: { r: { was: 'tasse', gross: 1.3 } } }; }
    mann.g.position.set(...mp); mann.zeige(M, cam, t);
    if (SM) { const hint = mann.g.position.clone().sub(cam.position).setY(0).normalize(); schirm.g.position.copy(mann.punkt(SM[0], SM[1])).addScaledVector(hint, 0.06); } schirm.zeige({ sichtbar: !!SM, dreh: SM ? SM[2] : 0, gross: SM ? SM[3] : 1 }, cam, t);
    raus2.visible = S2 && t > tEin + 0.5; raus2.zeige(0.2 * sm(t, tEin + 0.5, tEin + 0.9) + 0.8 * an(t, tEin + 0.75, t16 - 0.07) ** 1.6);
    // --- Dale
    let D = { sichtbar: false }, dp = [0, 0.06, 0]; const DP = [0.6, 7.95], wg2 = sm(t, tCop - 0.2, tCop + 0.35);
    if (S1) { const tL = tHalt - 0.55, u = an(t, tL, tL + 1.35), x0 = -3.2, z0 = 15.2, len = Math.hypot(DP[0] - x0, DP[1] - z0); dp = [mi(x0, DP[0], u) - 0.75 * wg2, 0.06, mi(z0, DP[1], u) + 1.3 * wg2];
      D = u <= 0 ? { haltung: 'haendereiben', richtung: -0.3, gesicht: { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } } : u < 1 ? { haltung: 'rennt', richtung: -0.2, laufphase: (u * len) / 1.9, gesicht: 'freude', nass: 0.5 }
        : t < tNie - 0.35 ? { haltung: 'dirigiert', richtung: 0.5, gesicht: 'freude', nass: 1, versatz: [0, 0.03 * huepf(t, 2.5)], hand: { r: { ziel: [0.62, 1.2 + 0.08 * Math.sin(t * 13)], form: 'finger', zeig: 0 }, l: [-0.35, 0.85] } }
        : (() => { const k = sm(t, w('looks at'), w('looks at') + 0.4); return { haltung: 'steht', richtung: -0.2, nass: 1, gesicht: k > 0.5 ? { augen: 'flach', brauen: 'hoch', mund: 'grinsen' } : 'freude', schweiss: k, versatz: [0, 0.05 * (1 - k) * huepf(t, 3.2)], hand: { l: { ziel: [-0.42, mi(1.62, 1.56, k) + 0.04 * (1 - k) * Math.sin(t * 18)], form: 'faust', vor: true }, r: { ziel: k > 0.5 ? [0.32, 0.8] : [0.6, 1.0 + 0.04 * Math.sin(t * 18)], form: k > 0.5 ? 'offen' : 'finger', zeig: 0 } }, haelt: { l: TXT } }; })(); }
    else if (S2) { const u = raus(t, tEin - 0.1, tEin + 0.35); dp = [1.15, 0, mi(0.2, 1.93, u)]; D = { haltung: 'steht', richtung: -0.45, neigung: -0.1, gier: -0.35, blick: [-0.9, 0.5], gesicht: t > tKof ? 'nervoes' : 'staunt', nass: 0.5, schweiss: 1, hand: { l: { ziel: [-0.36, 0.95 + 0.02 * Math.sin(t * 30)], form: 'offen' }, r: [0.3, 0.85] } }; }
    else { dp = [DX, 0.06, DZ]; const auf = sm(t, tDr - 0.1, w('three') + 0.1), fuss = t > tFl + 0.1; D = { haltung: 'steht', gesicht: fuss ? 'schmerz' : t > tMeil - 0.2 ? 'ertappt' : t > w('three') ? 'schreck' : 'misstrauisch', nass: 0.8, schweiss: 1, roetung: fuss ? 0.6 : 0, versatz: fuss ? [0, 0.1 * huepf(t - tFl, 5)] : [0, 0], hand: { l: { ziel: [-0.28, mi(0.6, 1.0, auf) + (t > tMeil ? 0.012 * Math.sin(t * 50) : 0)], form: 'faust', vor: true }, r: { ziel: [0.28, mi(0.6, 1.0, auf) + (t > tMeil ? 0.012 * Math.cos(t * 47) : 0)], form: 'faust', vor: true } } }; }
    dale.g.position.set(...dp); dale.zeige(D, cam, t);
    // --- Oma
    let O = { sichtbar: false }, op = [0, 0.06, 0]; const taxm = '$' + Math.round(mi(3, 936000, an(t, t18, tMo))).toLocaleString('en-US');
    if (S1) { const tO = tKu - 0.95, u = sm(t, tO, tO + 0.75), ku = sm(t, tKu - 0.16, tKu) * (1 - sm(t, tKu + 0.55, tKu + 0.8)), da = t > tKu + 0.75; op = [mi(4.1, 3.78, u), 0.06, mi(12.4, 7.7, u)];
      O = u < 1 ? { haltung: 'rennt', richtung: -0.3, laufphase: u * 2.6, gesicht: 'freude', haelt: { r: 'handtasche' } } : { haltung: 'steht', richtung: -0.3, bodenschatten: false, neigung: -0.42 * ku, gesicht: ku > 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : da ? 'weint' : 'freude', traenen: da ? 0.8 : 0, kopfneig: -0.12 * ku, hand: da ? { l: { ziel: [-0.12, 1.36 + 0.03 * Math.sin(t * 14)], form: 'faust', vor: true }, r: [0.34, 0.85] } : { l: { ziel: [-0.5, 1.12 + 0.3 * ku], form: 'offen', vor: true }, r: { ziel: [0.45, 1.12 + 0.2 * ku], form: 'offen', vor: true } }, haelt: da ? { l: 'taschentuch' } : null, nass: 0.6 }; }
    else if (S2) { const u = raus(t, tEin + 0.25, tEin + 0.65); op = [0.55, 0, mi(-0.8, 0.95, u)]; O = { haltung: 'steht', richtung: -0.5, gesicht: 'staunt', blick: [-0.9, 0.4], nass: 0.4, sichtbar: u > 0 }; }
    else { const zg = sm(t, tMeil - 0.3, tMeil), ac = t < w('drove', 2); op = [DX + 1.05, 0.06, DZ + 0.15]; O = { haltung: 'steht', richtung: ac ? 0 : -0.5, gesicht: ac ? 'unschuld' : 'streng', hand: { l: { ziel: ac ? [-0.5, 1.12] : [mi(-0.36, -0.48, zg), mi(0.8, 1.05, zg)], form: ac ? 'offen' : 'faust', vor: true }, r: ac ? { ziel: [0.5, 1.12], form: 'offen' } : { ziel: [0.34, 0.8], form: 'faust' } }, haelt: ac ? null : { l: { was: 'handtasche', text: taxm, gross: 1.35 } } }; }
    oma.g.position.set(...op); oma.zeige(O, cam, t);
    if (S1) { const ku = sm(t, tKu - 0.2, tKu) * (1 - sm(t, tKu + 0.5, tKu + 0.78)); if (ku > 0) { const zi = kq.clone().add(new V(0, 0.15 + 0.012 * Math.sin(an(t, tKu, tKu + 0.5) * 26), 0)); oma.g.position.add(zi.sub(oma.kopfpunkt()).multiplyScalar(ku)); oma.zeige(O, cam, t); } }
    // --- Nachbarn mit Schirm auf dem Gehweg gegenueber und weiter hinten
    hund.g.position.set(mi(16, 9, an(t, t0, t0 + 8)) - (S3 ? 2 : 0), 0.06, -7); hund.zeige({ sichtbar: !S2, haltung: 'geht', richtung: -0.7, laufphase: t * 0.95, gesicht: 'neutral', haelt: { r: 'regenschirm' }, hand: { r: [0.28, 1.12] } }, cam, t);
    nb.g.position.set(-27 + 0.9 * (t - tFx), 0.06, 7.0); nb.zeige({ sichtbar: S2, haltung: 'geht', laufphase: t * 0.95, richtung: 0.3, haelt: { r: 'regenschirm' }, hand: { r: [0.28, 1.12] } }, cam, t);
    // --- Fax und Papier
    fx.visible = !S1; fx.stelle({ papier: 0, einzug: S2 ? sm(t, tEin - 0.02, tEin + 0.6) : 1 }); fx.position.y = 0.72 + (S2 && t > tEin ? 0.004 * Math.sin(t * 70) : 0);
    blatt.visible = S2 && t < tEin + 0.3; const hd = S2 ? mann.hand('r') : new V(), eb = sm(t, tEin - 0.05, tEin + 0.3); blatt.position.set(mi(hd.x + 0.1, FX + 0.12, eb), mi(hd.y + 0.12, 1.05 - 0.1 * eb, eb), mi(hd.z, ZE, eb)); blatt.rotation.set(0, PI / 2 - 0.1, 0.1 * Math.sin(t * 6)); blatt.scale.y = 1 - 0.85 * eb;
    const hz = sm(t, tDr - 0.1, w('three') + 0.05), yw = Math.atan2(cam.position.x - DX, cam.position.z - DZ); rolle2.visible = S3 && t > tDr - 0.2; rolle2.position.set(DX + 0.44 * Math.sin(yw) + (t > tMeil ? 0.006 * Math.sin(t * 50) : 0), mi(0.3, 0.7, hz) + (t > tFl + 0.1 ? 0.1 * huepf(t - tFl, 5) : 0), DZ + 0.44 * Math.cos(yw)); rolle2.rotation.y = yw; rolle2.scale.y = mi(0.3, 1, hz); bn.visible = S3; bn.zeige(raus(t, t18 - 0.5, tDr)); if (S3) tx.offset.y = 0.34;
    const kk = sm(t, tFl - 0.35, tFl + 0.1); kof.visible = S3 && t > tFl - 0.4; kof.position.set(mi(5.6, DX - 0.42, kk), 0.05 + 0.9 * Math.sin(kk * PI), mi(7.4, DZ - 0.35, kk)); kof.rotation.set(0, PI + 0.3, 0.35 * Math.sin(kk * PI));
    { const u = an(t, w('thousand') - 0.1, t19 + 0.4); jet.visible = S3; jet.position.set(mi(40, 5, u), mi(14, 18.5, u), 44); jet.rotation.set(0, PI, 0); jet.rotateZ(0.17); }
    o.zeige(t, cam);
  } };
}
