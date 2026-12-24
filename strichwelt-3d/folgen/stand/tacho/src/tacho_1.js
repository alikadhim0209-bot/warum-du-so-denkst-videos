// Kamerafahrten 1 bis 4 der ersten Haelfte. Fahrt A (0-4.9): die Welt laeuft rueckwaerts, Verkauf, Motor faellt an der Ecke heraus. Fahrt B (4.9-14.3): die Kaeuferin stapft zurueck, Zaehler, Koffer, Rechnung.
import { V, PI, an, sm, raus, rein, feder, mi, THREE, taxi, LACK, motor, vogel, Figur, LOOKS, tafelDyn, schrift, motorbild, box } from './tacho_hilfe.js';
import { grosszaehler, weltzeit, leben } from './tacho_a.js';
import { Kamera, stoss } from './folge.js';
import { fliege } from './fahrten.js';
import { vorstadt } from './orte_aussen.js';
import { Ding, mische } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { imWagen, bewegung } from './helfer.js';

// ---------------------------------------------------------------- A: Dale kurbelt, alles laeuft rueckwaerts; verkauft; Motor faellt heraus
export function s1(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag', stopp: true }), cam = new Kamera(52), Z = -2.2, X0 = -49.5, XH = -57;
  const a = taxi({ schild: 'GRANNY 1' }), frau = imWagen(a, LOOKS.kaeuferin, 'fahrer', { licht: 'tag' }), m = motor(), gz = grosszaehler(); o.scene.add(a.g, m); a.g.rotation.y = PI; a.g.add(gz); gz.position.set(1.5, 0.9, 0); gz.rotation.y = PI / 2;
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }); o.scene.add(dale.g); { const st = o.punkte.stoppschild; st.position.set(-55.2, 0.05, -4.75); st.rotation.y = -PI / 2 + 0.25; } // die erste Ecke: Stoppschild links am Bordstein
  const tS = plan.an('sells'), tGo = tS + 0.24, tK = plan.an('falls') + 0.1, tH = tK - 0.12, tW = tS - 0.42, w = weltzeit(2.6, tW, 0.4);
  const x = (t) => X0 + (XH - X0) * (t < tGo ? 0 : t < tH ? (() => { const u = (t - tGo) / (tH - tGo); return u * u * (1.9 - 0.9 * u) ; })() : 1) - 0.55 * raus(t, tH, tH + 0.35);
  // Schild auf dem Dach: FOR SALE -> SOLD
  const T = tafelDyn(1.5, 0.5, 900, (c, W, H, sold) => { c.fillStyle = sold ? '#e2142a' : '#ffe14a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#15101a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16); schrift(c, sold ? 'SOLD!' : 'FOR SALE', W / 2, H * 0.54, 205, sold ? '#fff' : '#15101a', W - 80); }, { leucht: 0.4, beide: true }), TG = new THREE.Group(); TG.add(T, box(1.54, 0.54, 0.04, 0x15151d, [0, 0, -0.03])); a.g.add(TG); TG.rotation.y = PI / 2;
  const lv = leben(o, { leute: [['passant3', -40, -7.0, -1.5], ['passant5', -47, 7.0, 1.3], ['passant8', -34, 7.1, -1.4], ['oma', -30, -6.9, 1.2], ['junge', -43.5, 6.8, -2.0, { haltung: 'rennt' }], ['passant1', -47.5, 0.55, 1.45]], spuren: [{ z: 2.6, v: 9, n: 9 }], weit: 110 });
  const vo = [0, 1].map(() => { const v = vogel(); o.scene.add(v); return v; });
  const laub = effekt.laub({ ort: [-50, 3, -1], breite: 9, n: 60 }), rauch = effekt.rauch({ ort: [X0 - 1.3, 1.0, Z], art: 'schwarz', groesse: 0.5, hoehe: 3.2, dichte: 0.6 });
  // Motor
  const mx = (t) => XH - 2.0 - 1.35 * raus(t, tK, tK + 0.55), fk = effekt.funken({ ort: [XH - 2, 0.05, Z], t0: tK, dauer: 0.5, n: 120, richtung: [-0.8, 0.6, 0.1], tempo: 6 }), st = effekt.staub({ ort: [XH - 2.1, 0, Z], t0: tK, groesse: 1.3, n: 20 }), sp = effekt.splitter({ ort: [XH - 2.1, 0.4, Z], t0: tK, n: 34, v: [-2.5, 2.6, 0.6], farben: ['#3a3d48', '#c9a13a', '#8d94a4'], groesse: 0.06 });
  const ra = effekt.rauch({ ort: (t) => [mx(t), 0.8, Z - 0.3], t0: tK + 0.15, art: 'grau', groesse: 0.26, hoehe: 1.2, dichte: 0.3 }), hu = [0.62, 0.84, 1.08].map((d) => effekt.rauch({ ort: [XH - 3.35, 0.9, Z], t0: tK + d, t1: tK + d + 0.08, art: 'schwarz', groesse: 0.36, stoss: true, dichte: 0.6 })), loch = effekt.rauch({ ort: (t) => [x(t) - 1.8, 0.8, Z], t0: tK, art: 'weiss', groesse: 0.4, hoehe: 1.4, dichte: 0.35 });
  const qu = effekt.reifenqualm({ quelle: [(t) => [x(t) + 1.4, 0, Z - 0.9], (t) => [x(t) + 1.4, 0, Z + 0.9]], t0: tGo, t1: tH, art: 'dick', groesse: 0.7, richtung: [1, 0, 0] });
  const FX = [fk, st, sp, ra, loch, qu, ...hu]; o.scene.add(laub.g, rauch.g, ...FX.map((e) => e.g));
  const kmU = (t) => { const u = an(t, 0.08, tS - 0.34), r = 0.22; return (u < r ? (u * u) / (2 * r) : u - r / 2) / (1 - r / 2); }, km = (t) => 312000 - 303000 * kmU(t);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const W = w(t), rast = 1 - sm(t, tW, tW + 0.3), b = bewegung(x, t), neu = sm(t, 0.85, 1.75), weg = sm(t, tS - 0.16, tS + 0.06), s = t - tK;
    o.fokus = new V(mi(-51, -60, sm(t, tGo, tK)), 0, -1.5);
    const hoch = t > tK ? 0.13 * (1 - Math.exp(-s * 9)) + 0.07 * stoss(t, tK, 0.7, 2.6) : 0;
    a.g.position.set(b.x, 0, Z); a.zeige({ neulack: neu, dachschild: 1 - sm(t, 1.2, 1.5), geist: 0.35, schmutz: 1 - sm(t, 0.35, 1.3), platt: { vorderradL: 1 - sm(t, 0.5, 0.95) }, bruchF: 0.45 * (1 - sm(t, 0.3, 0.9) > 0.5 ? 1 : 0), strecke: -b.x, zittern: 0.4 * rast, nick: t < tGo ? 0 : t < tK ? -b.nick * 1.2 : 0.055 * (1 - Math.exp(-s * 8)), federn: hoch * 0.55 + 0.012 * rast * Math.sin(t * 34), bremslicht: 0, licht: t > tGo ? 1 : 0, fensterFL: 1, motorhaube: t > tK ? 0.18 * Math.abs(stoss(t, tK, 0.6, 4)) : 0 }, t);
    TG.visible = t > 1.4; TG.position.set(-0.25, 1.5 + (0.36 + 0.42 * (1 - weg)) * feder(t, 1.42, 1.95), 0); TG.scale.setScalar(Math.max(0.01, feder(t, 1.42, 1.95)) * (1 + 0.12 * stoss(t, tS, 0.4, 5))); T.male(t > tS ? 2 : 1, t > tS);
    const kd = -km(t) / 303000 * PI * 2 * 9; gz.userData.zeige({ u: (1 + 0.05 * Math.abs(Math.sin(t * 12)) * rast) * (1 - weg), km: km(t), rate: t > 0.1 && t < tS - 0.36 ? 170000 * Math.min(1, (t - 0.1) * 4) : 0, dreh: kd, ruck: 0.025 * Math.sin(t * 21) * rast });
    fliege(cam, [[0, [-56.3, 1.85, -0.95], [-50.2, 1.6, -1.8], 51], [1.1, [-56.9, 2.0, -0.75], [-50.2, 1.7, -1.85], 51], [tS, [-57.1, 2.0, -0.6], [-50.2, 1.7, -1.85], 51], [tGo + 0.42, [-60.4, 1.9, -0.75], [-53, 1.5, -1.75], 50], [tK + 0.25, [-64.4, 1.8, -1.0], [-57.6, 1.15, -2.25], 50], [S.bis, [-64.4, 1.85, -0.5], [-57.6, 1.1, -2.45], 50]], t, { schlag: 0.9 * stoss(t, tK, 0.28, 9), wackeln: 0.01 });
    // Kaeuferin wartet am Steuer, zahlt, faehrt los
    const faehrt = t > tGo - 0.05;
    frau.zeige({ gesicht: t > tK ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : 'freude', schaut: t < tGo ? undefined : cam, lenk: 0, stoss: 0.4 * stoss(t, tK, 0.5, 5), ...(t > tS - 0.3 && !faehrt ? { hand: { r: { ziel: new V(X0 - 0.75, 1.15, Z + 1.35), form: 'faust' } }, haelt: t < tS + 0.03 ? { r: 'geldbuendel' } : null } : {}), ...(faehrt && t < tH ? { arme: { r: 'winkt' } } : {}) }, cam, t);
    // Dale kurbelt wie verrueckt, kassiert, winkt dem Wagen nach
    const kurbelt = t < tS - 0.2, gr = new V(); if (kurbelt) { a.g.updateMatrixWorld(true); gz.userData.griff.getWorldPosition(gr); }
    dale.g.position.set(X0 - 1.7, 0, Z + 1.68);
    dale.zeige(kurbelt ? { haltung: 'breit', richtung: -0.55, neigung: -0.06 + 0.07 * Math.sin(kd), gesicht: { augen: t < 0.9 ? 'gekniffen' : 'strahlend', brauen: 'frech', mund: t < 0.9 ? 'zaehne' : 'grinsen' }, schweiss: 1, wind: 0.9, versatz: [0, 0.04 * Math.abs(Math.sin(kd / 2))], hand: { l: { ziel: gr, form: 'faust', vor: true }, r: [0.42, 0.8 + 0.12 * Math.sin(kd)] } }
      : t < tGo + 0.1 ? { haltung: 'steht', richtung: -0.4, gesicht: { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' }, hand: { l: { ziel: [-0.5, 1.2 + 0.1 * sm(t, tS, tS + 0.1)], form: 'faust' }, r: [0.35, 0.85] }, haelt: t > tS + 0.03 ? { l: 'geldbuendel' } : null }
      : { haltung: 'winkt', richtung: -0.3, gesicht: 'frech', haelt: { l: 'geldfaecher' } }, cam, t);
    // Motor
    const takt = s > 0.55 && s < 1.15 ? 1 : 0, hust = takt * Math.max(0, Math.sin((s - 0.55) * 26)) * 0.07, kipp = raus(t, tK + 1.05, tK + 1.3), nach = s > 0 ? 0.32 * Math.abs(Math.sin(Math.min(s, 0.5) * PI * 4)) * Math.exp(-s * 7) : 0;
    m.visible = s > 0; m.position.set(mx(t), nach * sm(s, 0.06, 0.2) + hust - 0.24 * (1 - sm(s, 0.02, 0.16)) + kipp * 0.26, Z + 0.4 * kipp); m.rotation.order = 'YXZ'; m.rotation.set(0, -mi(PI / 2, PI / 2 + 0.45, raus(t, tK, tK + 0.6)), kipp * 1.3 + 0.1 * stoss(t, tK, 0.5, 4) + hust * 0.8); m.userData.zeige(s < 0.55 ? 0 : Math.min(s, 1.15) * 3, takt ? t : 0);
    lv.zeige(W + 6, cam, t, -30); vo.forEach((v, i) => { const q = W * 5 + 6 + i * 3; v.position.set(-47 + i * 3, 4.6 + i * 0.8 + 0.2 * Math.sin(W * 4 + i), -6 + q); v.userData.zeige(W * 2 + i * 0.4, cam); });
    laub.zeige(40 + W * 1.3, cam); laub.g.visible = t < tGo + 0.3; rauch.zeige(12 + W * 1.4, cam); rauch.g.visible = t < 1.5; for (const e of FX) e.zeige(t, cam);
    o.zeige(t, cam); if (o.K.wolken) o.K.wolken.rotation.y = 0.045 * W;
  } };
}

// ---------------------------------------------------------------- B: die lange Strasse zurueck, Zaehler auf 9000, Koffer, Rechnung mit Geldfontaene
export function s34(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }), P = o.punkte, cam = new Kamera(50), Z = 2.5, XE = -5.0;
  const a = taxi({ schild: 'GRANNY 1' }), gz = grosszaehler(), k = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: 0x2f6fd8 }); o.scene.add(a.g, k); a.g.add(gz); gz.position.set(1.5, 0.9, 0); gz.rotation.y = PI / 2;
  const neu = (l) => { const f = new Figur(l, { licht: 'tag' }); o.scene.add(f.g); return f; }, lrad = new Ding({ was: 'lenkrad', gross: 1.5 }), dale = neu(LOOKS.dale), frau = neu(LOOKS.kaeuferin), p1 = neu(LOOKS.passant2), p2 = neu(LOOKS.passant9);
  const lv = leben(o, { leute: [['passant4', -30, 7.0, 1.2], ['passant7', -14, -7.0, -1.2], ['oma', -44, -6.9, 1.0], ['junge', 6, 7.2, -1.1]], spuren: [{ z: -2, v: -8, n: 5 }] });
  const w = (s, n) => plan.an(s, n), tB = w('storms'), tHalt = tB + 0.8, tT = w('taps'), t9 = w('it says'), tKof = w('tell you') - 0.1, tP = w('She pays') - 0.06, tT3 = [w('for the car', 1), w('the tow'), w('a fine')], tFoto = w('for leaving'), tGeld = w('road') - 0.12;
  const x = (t) => XE - 8.5 * (1 - an(t, S.ab - 0.6, tHalt)) ** 1.7;
  // Stand springt aus dem Boden, Vorderseite zur Kamera
  const th = 0.66, f = [Math.cos(th), Math.sin(th)], D0 = new V(-2.5, 0.05, 5.1), G = new THREE.Group(), stand = new THREE.Group(); G.position.set(D0.x + 0.66 * f[0], 0.05, D0.z + 0.66 * f[1]); G.rotation.y = PI / 2 - th; o.scene.add(G); G.add(stand); G.updateMatrixWorld(true); const L = (x, y, z) => G.localToWorld(new V(x, y, z)); // Stand: +z zur Kamera, +x rechts im Bild
  stand.add(box(1.6, 0.05, 0.62, 0xfdf6e6, [0, 0.8, 0]), box(1.5, 0.76, 0.05, 0xe2323a, [0, 0.4, 0.27])); for (let i = -2; i <= 2; i++) stand.add(box(0.15, 0.76, 0.054, 0xfdf6e6, [i * 0.3, 0.4, 0.272]));
  const kasse = requisite('kasse', { anzeige: '$ 630.00' }); kasse.position.set(-0.46, 0.825, 0); stand.add(kasse);
  const Z3 = [['CAR', '$450'], ['TOW', '$120'], ['FINE', '$60']], tafel = new THREE.Group(), T = tafelDyn(1.9, 1.4, 1000, (c, W, h, n, u) => { c.fillStyle = '#7a4a26'; c.fillRect(0, 0, W, h); c.fillStyle = '#20372f'; c.fillRect(26, 26, W - 52, h - 52); schrift(c, 'YOU OWE ME', W / 2, 108, 104, '#ffe14a', W - 120); for (let i = 0; i < n; i++) { const g = i === n - 1 ? 1 + 0.35 * (1 - u) : 1, y = 262 + i * 162; schrift(c, Z3[i][0], 80, y, 134 * g, '#fff', 440, 'left'); schrift(c, Z3[i][1], W - 80, y, 134 * g, '#ff8f86', 420, 'right'); } }, { leucht: 0.3 });
  tafel.add(T, box(1.98, 1.48, 0.06, 0x7a4a26, [0, 0, -0.04])); G.add(tafel); const pf = [-1, 1].map((s) => { const m = box(0.08, 3.4, 0.08, 0x7a4a26, [s * 0.9, 1.7, -1.32]); G.add(m); return m; });
  const qK = L(-0.46, 0.95, 0), f1 = effekt.geldexplosion({ ort: qK.toArray(), t0: tGeld, dauer: 0.7, n: 900, hoch: 6.5, weit: 3.2, radius: 0.16, boden: 0.05 }), poff = [-0.7, 0.1, 0.8].map((q) => effekt.splitter({ ort: L(q, 0.1, 0.45).toArray(), t0: tP, n: 26, dauer: 0.7, v: [0.6, 2.4, 0.6], farben: ['#4f9a2e', '#7cc244', '#6b4a2a'], groesse: 0.05 })), pg = effekt.staub({ ort: [XE + 1.5, 1.0, Z], t0: tT + 0.05, groesse: 0.5, n: 8 });
  const blink = [0, 1].map((i) => effekt.glanz({ ort: [XE + 1.75, 1.5, Z + [0.12, -0.38][i]], t0: w(['nine', 'thousand'][i]), dauer: 0.45, groesse: 0.35 })), FX = [f1, ...poff, pg, ...blink]; o.scene.add(...FX.map((e) => e.g));
  const HUT = [{ art: 'stroh', farbe: '#f0cf7a' }, { art: 'kappe', farbe: '#ffb81c', text: 'TOW' }, 'polizei'];
  P.briefkaesten[4].zeige(false); P.briefkaesten[4].pfosten && (P.briefkaesten[4].pfosten.visible = false);
  o.scene.add(lrad.g); const tLos = tP - 0.12, tz = tP + 0.02, Z0 = L(1.28, 0, 0.05), zuL = sm(tLos, tKof - 0.25, tP + 0.12), LOS = new V(mi(XE + 2.95, Z0.x, zuL), 1.0, mi(1.4, Z0.z, zuL)); // hier laesst sie das Lenkrad fallen
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const da = t > tHalt - 0.05, xx = x(t), tap = (q) => Math.max(0, 1 - Math.abs(t - q) / 0.08), pop = feder(t, tT + 0.06, tT + 0.55), auf = feder(t, tKof, tKof + 0.35), st = t > tP; o.fokus = new V(mi(-8, -2, sm(t, S.ab, tHalt)), 0, 4.5);
    a.g.position.set(xx, 0, Z); a.zeige({ ...LACK, geist: 0.6, strecke: xx, kofferraum: t > tKof ? 0.85 * auf : 0, fensterFL: 1, fensterFR: 1, federn: 0.05 + 0.03 * stoss(t, tKof, 0.6, 4) - 0.03 * (tap(tT) + tap(tT + 0.3)), nick: 0.03 + 0.012 * stoss(t, tHalt, 0.6, 3) }, t);
    gz.userData.zeige({ u: pop * (1 - 0.0), km: 9000, dreh: 0.6, ruck: 0.05 * stoss(t, tT + 0.3, 0.4, 6) });
    fliege(cam, [[S.ab, [-0.6, 1.7, 1.1], [-7, 1.42, 2.0], 50], [tHalt, [3.7, 1.9, 2.1], [-3, 1.55, 2.4], 50], [t9, [3.6, 1.95, 2.9], [-3, 1.6, 2.3], 52], [tKof - 0.2, [3.3, 2.0, 4.7], [-3.1, 1.55, 2.6], 53], [tP, [2.7, 2.0, 7.3], [-2.55, 1.75, 4.65], 49], [tFoto, [3.5, 2.3, 8.3], [-2.6, 1.85, 4.55], 50], [S.bis, [5.2, 3.6, 9.6], [-2.9, 2.1, 4.0], 52]], t, { schlag: 0.4 * stoss(t, tP, 0.25, 8) + 0.5 * stoss(t, tGeld, 0.28, 9), wackeln: 0.01 });
    // Kaeuferin: stapft mit dem Lenkrad vor dem Wagen her, schimpft, stutzt, geht zum Stand
    const zum = sm(t, tKof - 0.25, tP + 0.12), ziel = L(1.28, 0, 0.05), fx = xx + 2.95, n = tT3.filter((q) => t >= q - 0.03).length, letzt = tT3[n - 1] ?? 0, greif = Math.max(...tT3.map((q) => Math.max(0, 1 - Math.abs(t - q - 0.24) / 0.2))), nimmt = tT3.some((q) => t > q + 0.2 && t < q + 0.55), leer = t > tT3[2] + 0.5, sieht = t > w('nine') - 0.06, foto = t > tFoto - 0.05 && t < tGeld, uF = sm(t, tFoto, tFoto + 0.25);
    frau.g.position.set(mi(fx, ziel.x, zum), 0.02 + 0.03 * zum, mi(1.4, ziel.z, zum));
    const rad = { l: { was: 'lenkrad', gross: 1.5, winkel: da ? 0.3 * Math.sin(t * 20) : 0 } }, lp = fx / 1.24;
    const laufend = { haltung: zum > 0.02 ? 'geht' : 'steht', richtung: zum > 0.02 ? -0.8 : -0.5, laufphase: zum * 3.6, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'wellig' }, schweiss: 1, haelt: t < tLos ? { l: { was: 'lenkrad', gross: 1.5 } } : null, hand: { l: t < tLos ? [-0.45, 0.8] : { ziel: [-0.45, 0.8], form: 'offen' } } };
    frau.zeige(!da ? { haltung: 'geht', richtung: 0.35, laufphase: lp, gesicht: 'wut', roetung: 0.7, versatz: [0, 0.06 * Math.abs(Math.sin(lp * PI * 2))], haelt: rad, hand: { l: [-0.55, 1.2 + 0.06 * Math.sin(lp * PI * 4)] }, wind: 0.7 }
      : !sieht ? { haltung: 'steht', richtung: -0.5, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, roetung: 0.85, haelt: rad, hand: { l: [-0.5, 1.3 - 0.4 * sm(t, tT - 0.2, tT + 0.1) + 0.08 * Math.sin(t * 20)], r: [0.36, 0.8] }, sprechen: 0.6 + 0.4 * Math.sin(t * 23) }
      : t < tz ? laufend
      : mische(laufend, { haltung: 'steht', richtung: -0.5, neigung: -0.05 * n, gesicht: t > tGeld ? 'fassungslos' : leer ? 'weint' : n < 2 ? 'staunt' : n === 2 ? 'betroffen' : 'schreck', traenen: leer ? 1 : 0, hand: { l: leer ? { ziel: [-0.24, 0.75], form: 'offen' } : { ziel: [-0.3 - 0.22 * greif, 1.0 + 0.1 * greif], form: 'faust' }, r: leer ? { ziel: [0.3, 0.72], form: 'offen' } : [0.3, 0.8] }, haelt: !leer && !nimmt ? { l: { was: 'geldbuendel', gross: mi(0.3, 1, sm(t, tz, tz + 0.18)) } } : null, stoss: -0.25 * Math.max(0, stoss(t, letzt + 0.2, 0.35, 4)) }, sm(t, tz, tz + 0.18)), cam, t);
    { const s = t - tLos, rr = new V().setFromMatrixColumn(cam.matrixWorld, 0), zz = new V().setFromMatrixColumn(cam.matrixWorld, 2).setY(0).normalize(), f = 0.32, dx = -0.45 + 0.7 * Math.max(0, s) + 2.6 * Math.max(0, s - f), d = (dx + 0.45) / 0.23, y = s < f ? 1.0 - 0.7 * (Math.max(0, s) / f) ** 2 : 0.3 + 0.2 * Math.abs(Math.sin((s - f) * 9)) * Math.exp(-(s - f) * 5);
      lrad.g.position.copy(LOS).setY(y - 0.195 * Math.cos(d)).addScaledVector(rr, dx - 0.195 * Math.sin(d)).addScaledVector(zz, 0.22); lrad.zeige({ sichtbar: s >= 0 && s < 1.6, dreh: d }, cam, t); }
    // Zwei Passanten schieben
    for (const [q, dz, l] of [[p1, -0.62, 0], [p2, 0.62, 0.4]]) { q.g.position.set(xx - 2.95, 0, Z + dz); q.zeige(da ? { haltung: 'steht', richtung: 0.2, arme: 'inhueften', gesicht: 'muede', schweiss: 1, stoss: 0.12 * Math.sin(t * 9 + l) } : { haltung: 'schiebt', richtung: 0.5, laufphase: xx / 0.96 + l, gesicht: 'schmerz', schweiss: 1 }, cam, t); }
    // Dale: tippt auf die Haube, der Zaehler springt heraus; Schultern hoch; Koffer; Kasse
    const kommt = sm(t, S.ab + 0.5, tHalt - 0.05), dk = [mi(1.4, -2.6, kommt), mi(6.6, 3.75, kommt)], ran = sm(t, tKof + 0.05, tKof + 0.45), gzO = new V(XE + 1.5, mi(1.0, 1.82, Math.min(1, pop)), Z + 0.62);
    dale.g.position.set(mi(dk[0], D0.x, ran), 0.05 * sm(dk[1], 4, 4.4), mi(dk[1], D0.z, ran));
    let ab = 0, h = 0; for (const [i, q] of [[1, tT3[1]], [2, tT3[2]]]) { ab = Math.max(ab, t < q - 0.16 ? sm(t, q - 0.3, q - 0.18) : 1 - raus(t, q - 0.14, q + 0.04)); if (t > q - 0.17) h = i; }
    const schub = sm(t, tKof + 0.66, tKof + 0.98), klopf = Math.max(tap(tT), tap(tT + 0.3)), zuck = sm(t, w('and a car'), w('and a car') + 0.15);
    dale.zeige(t < tHalt - 0.05 ? { haltung: 'geht', richtung: -0.8, laufphase: kommt * 4.9 / 0.96, gesicht: 'unschuld' }
      : t < tT - 0.18 ? { haltung: 'aufsherz', richtung: 0.5, gesicht: 'schreck', schaut: frau.g }
      : t < tKof ? { haltung: 'steht', richtung: 0.35, gesicht: zuck > 0 ? 'unschuld' : 'frech', schaut: zuck > 0 ? cam : undefined, ...(zuck > 0 ? { arme: 'schultert', versatz: [0, 0.03 * zuck] } : { hand: { r: { ziel: gzO.clone().add(new V(0, 0.08 * (1 - klopf), 0)), form: 'finger', zeig: -1.3, vor: true }, l: [-0.36, 0.8] } }) }
      : t < tP + 0.02 ? { haltung: 'steht', richtung: -0.4, gesicht: schub > 0.4 ? 'unschuld' : 'schreck', schweiss: 1, fuss: { r: [0.12 + 0.42 * Math.sin(schub * PI), 0.12 * Math.sin(schub * PI)] }, hand: { l: [-0.5, 1.05], r: [0.45, 1.0] }, neigung: -0.12 * Math.sin(schub * PI) }
      : { haltung: 'steht', richtung: foto || t > tGeld ? 0 : 0.45, hut: HUT[h], gesicht: t > tGeld ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : foto || h === 2 ? 'streng' : h === 1 ? 'unschuld' : 'frech', versatz: [0, -1.35 * ab + 0.05 * stoss(t, letzt, 0.3, 5)],
        hand: foto ? { r: { ziel: [mi(0.3, 0.52, uF), mi(0.9, 1.3, uF)], form: 'faust', vor: true }, l: { ziel: [0.12, 1.02], form: 'finger', zeig: 0.5 } } : t >= tGeld ? { l: [-0.6, 1.75], r: [0.6, 1.75] } : { r: { ziel: [0.42 + 0.3 * greif, 1.05 + 0.08 * greif], form: greif > 0.3 ? 'offen' : 'faust' }, l: [-0.34, 0.95] }, haelt: foto ? { r: { was: 'foto', gross: 1.7, breit: 38, hoch: 34, bild: motorbild, winkel: 0.05 } } : nimmt ? { r: 'geldbuendel' } : null }, cam, t);
    // Koffer: fliegt im Bogen aus dem Kofferraum vor Dales Fuesse, er schiebt ihn unter den Wagen
    const ku = an(t, tKof + 0.02, tKof + 0.42), aK = [XE - 2.0, 0.8, Z + 0.3], bK = [D0.x + 0.85, 0.05, D0.z - 0.1]; k.visible = t > tKof + 0.02 && schub < 0.99; k.position.set(mi(mi(aK[0], bK[0], ku), -3.6, schub), mi(aK[1], bK[1], ku) + 1.5 * 4 * ku * (1 - ku) * 0.8, mi(mi(aK[2], bK[2], ku), 2.9, schub)); k.rotation.set(0, 0.8, (1 - ku) * 5 - 1.4 * schub);
    // Stand
    const su = feder(t, tP, tP + 0.5), tu = feder(t, tP + 0.1, tP + 0.65); stand.visible = tafel.visible = st; stand.scale.set(1, Math.max(0.02, su), 1); tafel.position.set(0, mi(-0.8, 2.72, tu), -1.28); pf.forEach((m) => { m.visible = st; m.position.y = mi(-1.8, 1.7, tu); }); const uz = an(t, letzt, letzt + 0.14); T.male(n + '|' + uz.toFixed(2), n, uz);
    kasse.stelle({ lade: Math.max(...tT3.map((q) => sm(t, q + 0.3, q + 0.38) * (1 - sm(t, q + 0.5, q + 0.58))), sm(t, tGeld - 0.05, tGeld)) }); kasse.position.y = 0.825 + 0.05 * Math.max(0, stoss(t, tGeld, 0.6, 7));
    lv.zeige(t, cam, t, -10); for (const e of FX) e.zeige(t, cam); o.zeige(t, cam);
  } };
}
