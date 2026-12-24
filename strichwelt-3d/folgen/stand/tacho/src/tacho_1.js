// Einstellungen 1 bis 4: Zaehler rueckwaerts, Motor faellt heraus, Tippen auf den Tacho, TAXI scheint durch
import { V, PI, an, sm, raus, rein, feder, mi, THREE, taxi, LACK, motor, vogel, Figur, LOOKS, variante, Fahrzeug, rohr, spiegelnetze, wort, klebt } from './tacho_hilfe.js';
import { Kamera, zitter, stoss } from './folge.js';
import { vorstadt, autohof } from './orte_aussen.js';
import { cockpit, ort } from './orte_innen.js';
import { Ding } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { imWagen, bewegung } from './helfer.js';

// ---------------------------------------------------------------- 1: Cockpit, 312.000 rueckwaerts
// Bewegungsstriche um den kreisenden Finger (Pfeil gegen den Uhrzeigersinn), Einheit Kopfradius
const wirbelpfeil = (t) => (c, S) => { const x = S.hr[0] + 0.1, y = -S.hr[1] - 0.3, r = 0.46, a0 = -t * 17, e = a0 - 4.2; c.lineCap = 'round'; c.lineJoin = 'round'; const p = [x + r * Math.cos(e), y + r * 0.62 * Math.sin(e)], w = Math.atan2(-Math.cos(e) * 0.62, Math.sin(e)), q = (d) => [p[0] - 0.2 * Math.cos(w + d), p[1] - 0.2 * Math.sin(w + d)]; for (const [b, f] of [[0.13, '#15101a'], [0.06, '#ffe14a']]) { c.lineWidth = b; c.strokeStyle = f; c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, a0, e, true); c.stroke(); c.beginPath(); c.moveTo(...q(0.6)); c.lineTo(...p); c.lineTo(...q(-0.6)); c.stroke(); } };
export function s1(R, plan) {
  const o = vorstadt(R, { stimmung: 'tag' }), cam = new Kamera(50);
  const c = cockpit(R, { typ: 'taxi', blick: 'seite', welt: { scene: o.scene, k: o.K }, schattenEng: false, handy: null, regen: false });
  c.gruppe.position.set(-3.4, 0.03, 10.2); c.gruppe.rotation.y = -PI / 2; c.gruppe.updateMatrixWorld(true);
  const W = (x, y, z) => c.gruppe.localToWorld(new V(...ort(x, y, z))), w = (...p) => W(...p).toArray();
  o.fokus = new V(-3, 0, 10);
  const dale = new Figur(LOOKS.dale, { groesse: 0.86, licht: 'innen', schatten: false, bodenschatten: false }), h = c.punkte.huefte;
  dale.g.position.set(h[0], h[1] - 0.45, h[2]); c.gruppe.add(dale.g);
  const frau = new Figur(LOOKS.kaeuferin, { licht: 'tag' }), fp = W(-3.05, 0, -0.45); fp.y = 0.05; frau.g.position.copy(fp); o.scene.add(frau.g);
  const key = new Ding({ was: 'schluessel' }, { schatten: false }); o.scene.add(key.g);
  const vo = vogel(); o.scene.add(vo);
  const rauch = effekt.rauch({ ort: w(-0.3, 1.02, -0.62), art: 'weiss', groesse: 0.2, hoehe: 0.55, dichte: 0.9, wind: [0, 0, 0] }); o.scene.add(rauch.g);
  const nahD = new Figur(LOOKS.dale, { groesse: 0.3, licht: 'innen', schatten: false, bodenschatten: false }); o.scene.add(nahD.g); // Auftakt: Dale beugt sich riesig ueber den Zaehler
  const tS = plan.an('sells'), tF = tS + 0.02, tFang = tS + 0.36;
  // Zaehlerstand: rast von 312000 auf 9000, kommt kurz vor dem Verkauf mit einem Ruck zum Stehen
  const km = (t) => { const u = an(t, 0.05, tS - 0.25), r = 0.3; return 312000 - 303000 * (u < r ? (u * u) / (2 * r) : u - r / 2) / (1 - r / 2); }; // zieht an, rast dann gleichmaessig
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const rast = 1 - sm(t, tS - 0.4, tS - 0.2);
    c.gruppe.position.set(-3.4, 0.03 + 0.004 * rast * Math.sin(t * 90), 10.2); c.gruppe.updateMatrixWorld(true);
    cam.stelle([
      [0, w(-0.29, 1.07, -0.1), w(-0.292, 0.985, -0.56), 60], [0.6, w(-0.275, 1.09, -0.03), w(-0.292, 0.995, -0.56), 62],
      [0.92, w(1.1, 1.21, -0.22), w(-0.12, 1.1, -0.17), 75, 'raus'], [tS - 0.08, w(1.0, 1.21, -0.2), w(-0.14, 1.11, -0.15), 72, 'linear'],
      [tF + 0.2, w(-0.3, 1.26, -0.36), w(-2.2, 1.3, -0.42), 62, 'rein'], [tFang + 0.03, w(-1.22, 1.4, -0.45), w(-3.05, 1.42, -0.45), 56, 'raus'], [3.1, w(-1.4, 1.42, -0.45), w(-3.05, 1.44, -0.45), 54]],
      t, { wackeln: 0.012 + 0.012 * rast * (t < 0.7 ? 1 : 0.5), schlag: 0.25 * rast * Math.sin(t * 95) });
    c.zeige(t, cam, { tempo: 0, km, kalender: 309 - t * 60, fare: 940 * (1 - an(t, 0, tS)), pendel: [Math.sin(t * 19) * 0.2 * rast, Math.sin(t * 15) * 0.25 * rast], nick: 0.004 * rast * Math.sin(t * 80), hub: 0.03 });
    const nah = t < 0.7; c.teile.traeger.rotation.y = nah ? 0 : 0.55; c.teile.lenkung.visible = !nah; c.teile.fahrersitz.visible = !nah;
    c.gruppe.position.set(-3.4, 0.03 + 0.004 * rast * Math.sin(t * 90), 10.2);
    const wirft = t > tS - 0.04;
    { const K = (x, y, z) => new V(x, y, z).applyMatrix4(cam.matrixWorld), wk = t * 17, fi = K(0.058 + 0.009 * Math.cos(wk), 0.002 + 0.007 * Math.sin(wk), -0.34); nahD.g.position.copy(K(-0.235, -0.235 + 0.004 * Math.sin(t * 11), -0.34));
      nahD.zeige({ sichtbar: nah, haltung: 'steht', richtung: 0.4, neigung: 0.92, kopfneig: -0.62 + 0.05 * Math.sin(t * 9), gesicht: { augen: 'halb', brauen: 'hoch', mund: 'o' }, blick: [0.45, 0.95], stoss: 0.08 * Math.sin(t * 18), hand: { r: { ziel: fi, form: 'finger', zeig: 1.35, vor: false, ellbogen: 1 } }, vorne: wirbelpfeil(t) }, cam, t); }
    dale.zeige({ sichtbar: !nah, haltung: 'sitztamsteuer', richtung: 0.45, gesicht: wirft ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'hoch', mund: 'o' },
      gier: wirft ? -0.7 : 0.35, kopfneig: 0.07 * Math.sin(t * 7), blick: [0.7, 0.35],
      arme: { l: 'amsteuer', r: 'amsteuer' }, hand: wirft ? { l: { ziel: W(-0.75, 1.3 + 0.1 * an(t, tS, tS + 0.1), -0.25), form: 'offen' }, r: W(-0.25, 0.98, -0.28) } : { l: W(-0.52, 0.98, -0.28), r: { ziel: W(-0.12 + 0.05 * Math.cos(t * 15), 1.16 + 0.05 * Math.sin(t * 15), -0.2), form: 'finger', zeig: 1.4 } } }, cam, t);
    // Schluessel fliegt durchs Fenster
    const u = an(t, tF, tFang), a = W(-0.8, 1.35, -0.28), z = W(-2.95, 1.62, -0.05);
    key.g.position.set(mi(a.x, z.x, u), mi(a.y, z.y, u) + 0.45 * 4 * u * (1 - u) * 0.5, mi(a.z, z.z, u)); key.zeige({ sichtbar: t > tF - 0.02 && t < tFang, dreh: u * 14, gross: 1.5 }, cam, t);
    frau.zeige(t < tFang ? { haltung: 'steht', gesicht: { augen: 'gross', brauen: 'hoch', mund: 'offen' }, hand: { l: { ziel: z, form: 'offen' }, r: [0.35, 1.0] }, stoss: 0.15 * Math.sin(t * 9) }
      : { haltung: 'jubelt', gesicht: 'freude', hand: { l: { ziel: z.clone().add(new V(0, 0.1 + 0.08 * Math.sin(t * 16), 0)), form: 'faust' }, r: [0.36, 1.05] }, haelt: { l: { was: 'schluessel', gross: 1.5 } }, versatz: [0, 0.08 * Math.abs(Math.sin((t - tFang) * 9))] }, cam, t);
    // Vogel fliegt rueckwaerts (Schwanz voran) am Fahrerfenster vorbei
    const v = an(t, 0.85, 2.1), vp = W(-2.3, 1.52 + 0.05 * Math.sin(t * 6), mi(-1.3, 0.9, v)); vo.position.copy(vp); vo.visible = t > 0.8 && t < 2.2; vo.userData.zeige(-t * 5, cam); vo.scale.setScalar(1.0);
    rauch.zeige(t + 1.5, cam); o.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 2: Motor faellt an der Ecke heraus
export function s2(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag', stopp: true }), cam = new Kamera(46), XK = -68;
  const a = taxi({ schild: 'GRANNY 1' }), f = imWagen(a, LOOKS.kaeuferin, 'fahrer', { licht: 'tag' }), m = motor(); o.scene.add(a.g, m);
  const tK = plan.an('falls') + 0.1, tH = tK - 0.14, xH = XK - 7.2; // Knall, Halt, Haltepunkt
  const x = (t) => { const tb = tH - 0.62, v = 8.5; if (t < tb) return xH - v * 0.31 - v * (tb - t) + 0; if (t < tH) { const u = (t - tb) / (tH - tb); return xH - v * 0.31 + v * 0.62 * (u - u * u / 2); } return xH + 0.75 * raus(t, tK + 0.25, tK + 1.25); };
  const q = effekt.reifenqualm({ quelle: [(t) => [x(t) + 1.4, 0, 1.1], (t) => [x(t) + 1.4, 0, 2.9]], t0: tH - 0.5, t1: tH + 0.05, art: 'dick', groesse: 0.7 });
  const fk = effekt.funken({ ort: [xH + 1.6, 0.05, 2], t0: tK, dauer: 0.5, n: 120, richtung: [0.8, 0.6, -0.1], tempo: 6 }), st = effekt.staub({ ort: [xH + 1.7, 0, 2], t0: tK, groesse: 1.4, n: 22 }), sp = effekt.splitter({ ort: [xH + 1.7, 0.4, 2], t0: tK, n: 34, v: [2.5, 2.6, -0.6], farben: ['#3a3d48', '#c9a13a', '#8d94a4'], groesse: 0.06 });
  // Motorort: faellt, schlaegt auf, rutscht der Kamera entgegen, kippt am Ende um
  const mx = (t) => xH + 1.5 + 1.95 * raus(t, tK, tK + 0.5), ra = effekt.rauch({ ort: (t) => [mx(t), 0.8, 2.42], t0: tK + 0.15, art: 'grau', groesse: 0.26, hoehe: 1.1, dichte: 0.2 }), hu = [0.62, 0.84, 1.08].map((d) => effekt.rauch({ ort: [xH + 3.45, 0.9, 2.3], t0: tK + d, t1: tK + d + 0.08, art: 'schwarz', groesse: 0.36, stoss: true, dichte: 0.6 }));
  o.scene.add(q.g, fk.g, st.g, sp.g, ra.g, ...hu.map((e) => e.g));
  const loch = effekt.rauch({ ort: (t) => [x(t) + 1.7, 0.35, 2.7], t0: tK, art: 'weiss', groesse: 0.34, hoehe: 0.7, dichte: 0.22 }); o.scene.add(loch.g);
  o.punkte.stoppschild.position.set(xH + 0.7, 0.05, 4.4);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const b = bewegung(x, t), hoch = t > tK ? 0.13 * (1 - Math.exp(-(t - tK) * 9)) + 0.09 * stoss(t, tK, 0.7, 2.6) : 0;
    a.g.position.set(b.x, 0, 2); a.zeige({ ...LACK, strecke: b.x, nick: t < tK ? b.nick * 1.3 : 0.055 * (1 - Math.exp(-(t - tK) * 8)) + 0.03 * stoss(t, tK, 0.8, 2.4), federn: hoch * 0.55, bremslicht: b.brems, licht: 1, fensterFL: 1, motorhaube: t > tK ? 0.16 * Math.abs(stoss(t, tK, 0.6, 4)) : 0 }, t);
    cam.stelle([[S.ab - 0.2, [XK - 0.1, 1.55, 0.2], [xH - 0.6, 1.25, 2.5], 52], [tH, [xH + 6.0, 1.45, 1.2], [xH + 1.6, 0.85, 1.95], 52], [tK + 0.5, [xH + 5.75, 1.35, 1.72], [xH + 3.3, 0.68, 1.9], 52], [S.bis + 0.1, [xH + 5.45, 1.3, 1.86], [xH + 3.3, 0.7, 1.92], 50]], t, { schlag: 2.2 * stoss(t, tK, 0.55, 9), rollen: 0.02 * stoss(t, tK, 0.6, 7) });
    const winkt = t < tH - 0.5;
    f.zeige({ gesicht: winkt ? 'freude' : t < tK ? 'schreck' : { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, schaut: cam, lenk: 0, ...(winkt ? { arme: { r: 'winkt' } } : {}), hutversatz: [0, 0, 0], stoss: 0.4 * stoss(t, tK, 0.5, 5) }, cam, t);
    // Motor
    const s = t - tK, fall = an(t, tK - 0.13, tK) ** 2; m.visible = t > tK - 0.05;
    const takt = s > 0.55 && s < 1.15 ? 1 : 0, hust = takt * Math.max(0, Math.sin((s - 0.55) * 26)) * 0.07, kipp = raus(t, tK + 1.05, tK + 1.3), nach = s > 0 ? 0.32 * Math.abs(Math.sin(Math.min(s, 0.5) * PI * 4)) * Math.exp(-s * 7) : 0;
    m.position.set(s < 0 ? x(t) + 1.5 : mx(t), s < 0 ? mi(0.1, 0.0, fall) : nach + hust, 2 - 0.5 * kipp);
    m.userData.zeige(s < 0.55 ? 0 : Math.min(s, 1.15) * 3, takt ? t : 0); m.rotation.set(0, mi(PI / 2, PI / 2 + 0.5, raus(t, tK, tK + 0.6)), 0); m.rotation.order = 'YXZ'; m.rotation.z = kipp * 1.3 + 0.1 * stoss(t, tK, 0.5, 4) + hust * 0.8; m.position.y += kipp * 0.26;
    for (const e of [q, fk, st, sp, ra, loch, ...hu]) e.zeige(t, cam);
    o.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 3 und 4: Die Kaeuferin kommt zurueck, Tippen auf den Tacho, TAXI scheint durch
export function s34(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }), cam = new Kamera(46), zA = 10.0;
  const a = taxi(), sp = spiegelnetze(a), k = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: 0x2f6fd8 }); o.scene.add(a.g, k); a.g.rotation.y = -PI / 2; a.g.rotation.order = 'YXZ';
  const c = cockpit(R, { typ: 'taxi', blick: 'zaehler', farbe: 0xd4142a, welt: { scene: o.scene, k: o.K }, schattenEng: false, handy: null, regen: false });
  c.gruppe.rotation.y = -PI / 2; c.gruppe.position.set(-3.4, 0.03, zA); c.gruppe.updateMatrixWorld(true);
  const w = (x, y, z) => c.gruppe.localToWorld(new V(...ort(x, y, z))).toArray();
  const neu = (l) => { const f = new Figur(l, { licht: 'tag' }); o.scene.add(f.g); return f; };
  const dale = neu(LOOKS.dale), frau = neu(LOOKS.kaeuferin), p1 = neu(LOOKS.passant2), p2 = neu(LOOKS.passant9);
  const nah = [LOOKS.dale, LOOKS.kaeuferin].map((l) => { const f = new Figur(l, { groesse: 0.225, licht: 'tag', schatten: false, bodenschatten: false }); o.scene.add(f.g); return f; }); // zwei Koepfe Wange an Wange ueber dem Zaehler
  const tB = plan.an('storms'), tHalt = tB + 0.75, tT = plan.an('taps'), t9 = plan.an('it says'), t4 = plan.an('and a car') - 2 / 30, tKof = t4 + 0.62;
  const x = (t) => zA - 6.5 * (1 - raus(t, S.ab - 0.9, tHalt)); // geschobener Wagen
  const innen = (t) => t > tT - 0.07 && t < t4 + 0.12;
  const wT = wort(a, 'TAXI', 4), wX = wort(a, 'TAXI', 3), folie = a.folien[1].m;
  const blink = [0, 1].map((i) => effekt.glanz({ ort: w([-0.385, -0.2][i], [0.985, 0.955][i], -0.47), t0: plan.an(['nine', 'thousand'][i]), dauer: 0.42, groesse: 0.055 })); o.scene.add(...blink.map((e) => e.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const drinnen = innen(t), tap = (q) => Math.max(0, 1 - Math.abs(t - q) / 0.07);
    // Wagen (aussen) bzw. Cockpit (innen)
    const xx = x(t), auf = feder(t, tKof, tKof + 0.35); a.g.visible = !drinnen; c.gruppe.visible = drinnen; folie.map = t > tKof + 0.2 ? wX : wT;
    a.g.position.set(-3.4, 0.03, xx); a.zeige({ ...LACK, geist: 0.6, strecke: xx, kofferraum: t > tKof ? 0.75 * auf : 0, fensterFL: 1, federn: 0.05 + 0.03 * stoss(t, tKof, 0.6, 4), nick: 0.03 + 0.01 * stoss(t, tHalt, 0.6, 3), zittern: 0 }, t);
    for (const m of sp) m.visible = true;
    // Kamera: Schwenk mit der Kaeuferin, durchs Fenster zum Zaehler, zurueck an die Tuer, am Wagen entlang
    const fz = mi(4.6, 9.15, raus(t, S.ab - 0.35, tHalt));
    if (!drinnen && t < t4) cam.stelle([[S.ab, [1.5, 1.35, 8.0], [-1.6, 1.12, fz + 0.12], 48], [tHalt - 0.2, [1.7, 1.42, 9.9], [-1.6, 1.16, fz + 0.12], 48], [tHalt + 0.1, [1.75, 1.42, 10.1], [-1.8, 1.16, 9.85], 50, 'sanft'], [tT, [1.45, 1.42, 10.2], [-1.8, 1.18, 9.9], 48]], t, { schlag: 0.5 * stoss(t, tHalt, 0.4, 6) + 0.12 * Math.sin(t * 26) * (t < tHalt ? 1 : 0) });
    else if (drinnen) cam.stelle([[tT - 0.07, w(-0.285, 1.08, 0.0), w(-0.292, 0.985, -0.56), 60], [t9 + 0.1, w(-0.288, 1.072, -0.06), w(-0.292, 0.987, -0.56), 60], [t4 - 0.02, w(-0.29, 1.066, -0.12), w(-0.292, 0.99, -0.56), 60], [t4 + 0.12, w(-0.35, 1.1, 0.1), w(-0.6, 1.05, -0.3), 66, 'rein']], t, { schlag: 0.7 * tap(tT + 0.08) + 0.7 * tap(tT + 0.38) + 0.4 * stoss(t, plan.an('nine'), 0.3, 8) });
    else cam.stelle([[t4 + 0.12, [-0.6, 1.25, 10.2], [-3.4, 0.98, 10.2], 58], [t4 + 0.4, [1.35, 1.25, 9.9], [-3.0, 1.0, 9.8], 49, 'raus'], [tKof, [1.4, 1.25, 9.6], [-2.8, 1.0, 9.45], 49], [tKof + 0.45, [1.6, 1.2, 8.8], [-2.8, 0.95, 8.7], 50], [S.bis + 0.1, [1.5, 1.2, 8.6], [-2.8, 0.95, 8.5], 49]], t, { schlag: 0.4 * stoss(t, tKof, 0.4, 7) });
    // Kaeuferin stampft herein, Lenkrad in der Hand
    const da = t > tHalt; frau.g.position.set(-1.5, 0.05, fz); const st = Math.abs(Math.sin((fz - 4.6) / 0.62 * PI));
    frau.zeige(!da ? { haltung: 'geht', richtung: -0.8, laufphase: (fz - 4.6) / 1.24, gesicht: 'wut', roetung: 0.7, versatz: [0, 0.06 * st], neigung: -0.12, haelt: { l: { was: 'lenkrad', gross: 1.5 } }, hand: { l: [-0.6, 1.25 + 0.08 * st] }, wind: 0.7 }
      : { haltung: 'steht', richtung: -0.7, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, roetung: 0.85, haelt: { l: { was: 'lenkrad', gross: 1.5, winkel: 0.3 * Math.sin(t * 20) } }, hand: { l: [-0.55, 1.35 + 0.09 * Math.sin(t * 20)], r: [0.34, 0.75] }, sprechen: 0.6 + 0.4 * Math.sin(t * 23), sichtbar: t < t4 }, cam, t);
    frau.g.visible = t < tT;
    // Zwei Passanten schieben
    for (const [f, dx, l] of [[p1, -0.55, 0], [p2, 0.6, 0.4]]) { f.g.position.set(-3.4 - dx * 1.0 + 0.0, 0.03, xx - 2.85); f.zeige(da ? { haltung: 'beugtvor', richtung: -0.6, gesicht: 'muede', schweiss: 1, stoss: 0.12 * Math.sin(t * 9 + l) } : { haltung: 'schiebt', richtung: -0.8, laufphase: xx / 0.96 + l, gesicht: 'schmerz', schweiss: 1 }, cam, t); f.g.visible = t < tT; }
    // Dale: Hand aufs Herz, lehnt sich ins Fenster, Spiegel faellt ab
    const tippt = t > tT - 0.12, d4 = t > t4 - 0.1, G = dale.g.position;
    if (!d4) {
      const u = raus(t, tHalt - 0.3, tHalt + 0.05); G.set(-1.7, 0.05, mi(13.0, 10.72, u));
      dale.zeige({ haltung: 'aufsherz', richtung: 0.55, neigung: 0.1 * (1 - u), gesicht: 'schreck', brauen: 'hoch', schaut: frau.g, stoss: 0.3 * stoss(t, tHalt, 0.5, 5), hand: { l: { ziel: [-0.52, 1.18 + 0.03 * Math.sin(t * 17)], form: 'offen' } } }, cam, t);
    } else {
      // 4: lehnt laessig, Hand klebt am I, Koffer rutscht heraus, er schiebt ihn mit dem Fuss drunter
      const u = sm(t, tKof + 0.14, tKof + 0.42), i = new V(-2.4, 0.62, 10.12), schub = sm(t, tKof + 0.5, tKof + 0.72), ab = t > tKof + 0.2; G.set(-1.9, 0.05, mi(9.55, 8.55, u));
      dale.zeige(!ab ? { haltung: 'lehnt', richtung: -0.35, dreh: -0.1, gesicht: t > tKof ? 'ertappt' : 'frech', ...(t > tKof ? { gier: 0.75, blick: [1, 0.3] } : { schaut: cam }), hand: { l: { ziel: i, form: 'offen' }, r: [0.3, 0.72] }, brille: null }
        : { haltung: 'steht', richtung: 0.3, gesicht: schub > 0.3 ? 'unschuld' : 'schreck', schweiss: 1, hand: { l: { ziel: [-0.62, 1.15 + 0.05 * Math.sin(t * 26)], form: 'offen' }, r: [0.45, 0.95] }, haelt: { l: klebt }, fuss: { r: [mi(0.25, 0.05, 0) + 0.32 * Math.sin(schub * PI), 0.1 * Math.sin(schub * PI)] }, neigung: -0.15 * Math.sin(schub * PI) }, cam, t);
    }
    dale.g.visible = !drinnen;
    // Innen: beide Gesichter dicht ueber dem Zaehler, Dale tippt zweimal, die Kaeuferin schimpft und stutzt
    { const K = (x, y, z) => new V(x, y, z).applyMatrix4(cam.matrixWorld), q = Math.max(tap(tT + 0.08), tap(tT + 0.38)), t0 = plan.an('nine'), st = t > t0 - 0.06, rk = raus(t, t0 - 0.06, t0 + 0.12), zw = t > t0 + 0.42, zi = K(-0.014, 0.03 - 0.013 * q, -0.335), weg = sm(t, t9 + 0.05, t9 + 0.3);
      if (drinnen) { nah[0].g.position.copy(K(-0.228 + 0.004 * Math.sin(t * 5), -0.158 + 0.003 * Math.sin(t * 9), -0.34)); nah[1].g.position.copy(K(0.224 + 0.006 * rk + 0.004 * (st ? 0 : Math.sin(t * 31)), -0.146 + 0.006 * rk, -0.345)); }
      nah[0].zeige({ sichtbar: drinnen, haltung: 'steht', richtung: 0.42, neigung: 0.92, kopfneig: -0.72, gesicht: zw ? { augen: 'zwinkern', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, blick: [0.8, zw ? 0.2 : 0.8], stoss: 0.25 * q, hand: { r: { ziel: weg > 0 ? K(mi(-0.014, -0.075, weg), 0.03 + 0.008 * weg, -0.335) : zi, form: weg > 0.5 ? 'daumen' : 'finger', zeig: weg > 0.5 ? 1.57 : -1.5, vor: true } } }, cam, t);
      nah[1].zeige({ sichtbar: drinnen, haltung: 'steht', richtung: -0.42, neigung: -0.92, kopfneig: 0.72, gesicht: st ? { augen: 'weit', brauen: 'hoch', mund: zw ? 'wellig' : 'staunen' } : { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, sprechen: st ? 0 : 0.6 + 0.4 * Math.sin(t * 23), roetung: st ? 0.4 : 0.85, schweiss: zw ? 1 : 0, blick: st ? [-0.35, 0.95] : [-0.9, 0.1], hand: { r: [0.3, 0.8], l: [-0.3, 0.8] } }, cam, t); }
    // Koffer: springt aus dem Kofferraum, rutscht auf die Einfahrt, verschwindet unter dem Wagen
    const kz = raus(t, tKof + 0.05, tKof + 0.36), sch = sm(t, tKof + 0.55, tKof + 0.75); k.visible = t > tKof + 0.03; k.position.set(mi(-3.0, -1.75, kz) - 0.95 * sch, mi(0.62, 0.05, kz) + 0.5 * Math.sin(kz * PI) * (1 - kz) + 0.12 * sch, mi(7.75, 8.02, kz) + 0.3 * sch); k.rotation.set(0, PI / 2, 0.2 * (1 - kz) - 1.45 * sm(t, tKof + 0.5, tKof + 0.66));
    c.zeige(t, cam, { tempo: 0, km: 9000, pendel: [0, 0], hub: 0.03 }); c.gruppe.position.x = -3.4; for (const e of blink) e.zeige(t, cam);
    o.zeige(t, cam);
  } };
}
