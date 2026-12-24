// Einstellungen 1 bis 4: Zaehler rueckwaerts, Motor faellt heraus, Tippen auf den Tacho, TAXI scheint durch
import { V, PI, an, sm, raus, rein, feder, mi, THREE, taxi, LACK, motor, vogel, Figur, LOOKS, variante, Fahrzeug, rohr, spiegelnetze, wort, klebt } from './tacho_hilfe.js';
import { Kamera, zitter, stoss } from './folge.js';
import { vorstadt, autohof } from './orte_aussen.js';
import { cockpit, ort } from './orte_innen.js';
import { Ding } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { imWagen, bewegung } from './helfer.js';

// ---------------------------------------------------------------- 1: Cockpit, 312.000 rueckwaerts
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
  const tS = plan.an('sells'), tF = tS + 0.02, tFang = tS + 0.36;
  // Zaehlerstand: rast von 312000 auf 9000, kommt kurz vor dem Verkauf mit einem Ruck zum Stehen
  const km = (t) => 9000 + 303000 * (1 - an(t, -0.15, tS - 0.25)) ** 1.15;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const rast = 1 - sm(t, tS - 0.4, tS - 0.2);
    c.gruppe.position.set(-3.4, 0.03 + 0.004 * rast * Math.sin(t * 90), 10.2); c.gruppe.updateMatrixWorld(true);
    cam.stelle([
      [0, w(-0.285, 1.075, -0.13), w(-0.292, 0.945, -0.56), 60], [0.64, w(-0.27, 1.09, -0.05), w(-0.292, 0.95, -0.56), 63],
      [0.92, w(1.1, 1.21, -0.22), w(-0.12, 1.1, -0.17), 75, 'raus'], [tS - 0.08, w(1.0, 1.21, -0.2), w(-0.14, 1.11, -0.15), 72, 'linear'],
      [tF + 0.2, w(-0.3, 1.26, -0.36), w(-2.2, 1.3, -0.42), 62, 'rein'], [tFang + 0.03, w(-1.22, 1.4, -0.45), w(-3.05, 1.42, -0.45), 56, 'raus'], [3.1, w(-1.4, 1.42, -0.45), w(-3.05, 1.44, -0.45), 54]],
      t, { wackeln: 0.012 + 0.012 * rast * (t < 0.7 ? 1 : 0.5), schlag: 0.25 * rast * Math.sin(t * 95) });
    c.zeige(t, cam, { tempo: 0, km, kalender: 309 - t * 60, fare: 940 * (1 - an(t, 0, tS)), pendel: [Math.sin(t * 19) * 0.2 * rast, Math.sin(t * 15) * 0.25 * rast], nick: 0.004 * rast * Math.sin(t * 80), hub: 0.03 });
    const nah = t < 0.7; c.teile.traeger.rotation.y = nah ? 0 : 0.55; c.teile.lenkung.visible = !nah; c.teile.fahrersitz.visible = !nah;
    c.gruppe.position.set(-3.4, 0.03 + 0.004 * rast * Math.sin(t * 90), 10.2);
    const wirft = t > tS - 0.04;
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
  const mx = (t) => xH + 1.5 + 2.5 * raus(t, tK, tK + 0.6), ra = effekt.rauch({ ort: (t) => [mx(t), 0.75, 2.4], t0: tK + 0.1, art: 'grau', groesse: 0.5, hoehe: 2.0, dichte: 0.55 }), hu = [0.62, 0.84, 1.08].map((d) => effekt.rauch({ ort: [xH + 4.0, 0.7, 2.5], t0: tK + d, t1: tK + d + 0.08, art: 'schwarz', groesse: 0.55, stoss: true, dichte: 0.6 }));
  o.scene.add(q.g, fk.g, st.g, sp.g, ra.g, ...hu.map((e) => e.g));
  const loch = effekt.rauch({ ort: (t) => [x(t) + 1.7, 0.35, 2], t0: tK, art: 'weiss', groesse: 0.6, hoehe: 1.4, dichte: 0.4 }); o.scene.add(loch.g);
  o.punkte.stoppschild.position.set(xH + 0.7, 0.05, 4.4);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const b = bewegung(x, t), hoch = t > tK ? 0.13 * (1 - Math.exp(-(t - tK) * 9)) + 0.09 * stoss(t, tK, 0.7, 2.6) : 0;
    a.g.position.set(b.x, 0, 2); a.zeige({ ...LACK, strecke: b.x, nick: t < tK ? b.nick * 1.3 : 0.055 * (1 - Math.exp(-(t - tK) * 8)) + 0.03 * stoss(t, tK, 0.8, 2.4), federn: hoch * 0.55, bremslicht: b.brems, licht: 1, fensterFL: 1, motorhaube: t > tK ? 0.16 * Math.abs(stoss(t, tK, 0.6, 4)) : 0 }, t);
    cam.stelle([[S.ab - 0.2, [XK - 0.1, 1.55, 0.2], [xH - 0.6, 1.25, 2.5], 52], [tH, [XK - 1.5, 1.35, -0.1], [xH + 0.6, 1.0, 2.35], 50], [tK + 0.55, [XK - 1.2, 0.95, 0.35], [xH + 1.9, 0.9, 2.15], 50], [S.bis + 0.1, [XK - 1.7, 0.85, 0.5], [xH + 2.0, 0.92, 2.1], 48]], t, { schlag: 2.2 * stoss(t, tK, 0.55, 9), rollen: 0.02 * stoss(t, tK, 0.6, 7) });
    const winkt = t < tH - 0.5;
    f.zeige({ gesicht: winkt ? 'freude' : t < tK ? 'schreck' : { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, schaut: cam, lenk: 0, ...(winkt ? { arme: { r: 'winkt' } } : {}), hutversatz: [0, 0, 0], stoss: 0.4 * stoss(t, tK, 0.5, 5) }, cam, t);
    // Motor
    const s = t - tK, fall = an(t, tK - 0.13, tK) ** 2; m.visible = t > tK - 0.13;
    const takt = s > 0.55 && s < 1.15 ? 1 : 0, hust = takt * Math.max(0, Math.sin((s - 0.55) * 26)) * 0.07, kipp = raus(t, tK + 1.05, tK + 1.3), nach = s > 0 ? 0.32 * Math.abs(Math.sin(Math.min(s, 0.5) * PI * 4)) * Math.exp(-s * 7) : 0;
    m.position.set(s < 0 ? x(t) + 1.5 : mx(t), s < 0 ? mi(0.42, 0.0, fall) : nach + hust, mi(2, 2.55, raus(t, tK, tK + 0.6)));
    m.userData.zeige(s < 0.55 ? 0 : Math.min(s, 1.15) * 3, takt ? t : 0); m.rotation.set(0, mi(PI / 2, PI / 2 + 0.5, raus(t, tK, tK + 0.6)), 0); m.rotation.order = 'YXZ'; m.rotation.z = kipp * 1.25 + 0.1 * stoss(t, tK, 0.5, 4) + hust * 0.8; m.position.y += kipp * 0.18;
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
  const dale = neu(LOOKS.dale), frau = neu(LOOKS.kaeuferin), p1 = neu(LOOKS.passant2), p2 = neu(LOOKS.passant9), drin = new Figur(LOOKS.dale, { groesse: 0.92, licht: 'tag', schatten: false, bodenschatten: false }); o.scene.add(drin.g);
  const mir = new Ding({ was: 'spiegel' }); o.scene.add(mir.g);
  const tB = plan.an('storms'), tHalt = tB + 0.75, tT = plan.an('taps'), t9 = plan.an('it says'), t4 = plan.an('and a car') - 2 / 30, tKof = t4 + 0.62;
  const x = (t) => zA - 6.5 * (1 - raus(t, S.ab - 0.9, tHalt)); // geschobener Wagen
  const innen = (t) => t > tT + 0.36 && t < t4 + 0.12;
  const wT = wort(a, 'TAXI', 4), wX = wort(a, 'TAXI', 3), folie = a.folien[1].m;
  const blink = [0, 1].map((i) => effekt.glanz({ ort: w([-0.385, -0.2][i], [0.985, 0.955][i], -0.47), t0: plan.an(['nine', 'thousand'][i]), dauer: 0.42, groesse: 0.055 })); o.scene.add(...blink.map((e) => e.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const drinnen = innen(t), tap = (q) => Math.max(0, 1 - Math.abs(t - q) / 0.07);
    // Wagen (aussen) bzw. Cockpit (innen)
    const xx = x(t), auf = feder(t, tKof, tKof + 0.35); a.g.visible = !drinnen; c.gruppe.visible = drinnen; folie.map = t > tKof + 0.2 ? wX : wT;
    a.g.position.set(-3.4, 0.03, xx); a.zeige({ ...LACK, geist: 0.6, strecke: xx, kofferraum: t > tKof ? 0.75 * auf : 0, fensterFL: 1, federn: 0.05 + 0.03 * stoss(t, tKof, 0.6, 4), nick: 0.03 + 0.01 * stoss(t, tHalt, 0.6, 3), zittern: 0 }, t);
    for (const m of sp) m.visible = t < tT - 0.02;
    // Kamera: Schwenk mit der Kaeuferin, durchs Fenster zum Zaehler, zurueck an die Tuer, am Wagen entlang
    if (!drinnen && t < t4) cam.stelle([[S.ab, [1.6, 1.35, 9.6], [-2.4, 1.1, 5.6], 50], [tB + 0.62, [1.7, 1.42, 10.0], [-2.2, 1.14, 9.3], 50], [tT - 0.08, [1.2, 1.42, 10.5], [-2.4, 1.16, 10.45], 48], [tT + 0.2, [0.7, 1.42, 10.5], [-2.6, 1.14, 10.5], 47], [tT + 0.36, [-1.4, 1.42, 10.0], [-3.4, 1.02, 10.7], 52, 'rein']], t, { schlag: 0.5 * stoss(t, tHalt, 0.4, 6) + 0.12 * Math.sin(t * 26) * (t < tHalt ? 1 : 0) });
    else if (drinnen) cam.stelle([[tT + 0.36, w(-0.36, 1.2, 0.42), w(-0.33, 1.0, -0.55), 62], [t9 + 0.1, w(-0.3, 1.13, 0.16), w(-0.292, 0.955, -0.55), 56], [t9 + 0.45, w(-0.29, 1.08, -0.02), w(-0.292, 0.945, -0.55), 56], [t4 - 0.05, w(-0.285, 1.07, -0.08), w(-0.292, 0.945, -0.55), 56, 'linear'], [t4 + 0.12, w(-0.4, 1.2, 0.2), w(-0.7, 1.1, -0.3), 66, 'rein']], t, { schlag: 0.5 * tap(tT + 0.55) + 0.5 * tap(tT + 0.85) });
    else cam.stelle([[t4 + 0.12, [-0.6, 1.25, 10.2], [-3.4, 0.98, 10.2], 58], [t4 + 0.4, [1.35, 1.25, 9.9], [-3.0, 1.0, 9.8], 49, 'raus'], [tKof, [1.4, 1.25, 9.6], [-2.8, 1.0, 9.45], 49], [tKof + 0.45, [1.6, 1.2, 8.8], [-2.8, 0.95, 8.7], 50], [S.bis + 0.1, [1.5, 1.2, 8.6], [-2.8, 0.95, 8.5], 49]], t, { schlag: 0.4 * stoss(t, tKof, 0.4, 7) });
    // Kaeuferin stampft herein, Lenkrad in der Hand
    const fz = mi(4.6, 9.05, raus(t, S.ab - 0.35, tHalt)), da = t > tHalt; frau.g.position.set(-1.5, 0.05, fz); const st = Math.abs(Math.sin((fz - 4.6) / 0.62 * PI));
    frau.zeige(!da ? { haltung: 'geht', richtung: -0.8, laufphase: (fz - 4.6) / 1.24, gesicht: 'wut', roetung: 0.7, versatz: [0, 0.06 * st], neigung: -0.12, haelt: { l: { was: 'lenkrad', gross: 1.5 } }, hand: { l: [-0.6, 1.25 + 0.08 * st] }, wind: 0.7 }
      : { haltung: 'steht', richtung: -0.7, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, roetung: 0.85, haelt: { l: { was: 'lenkrad', gross: 1.5, winkel: 0.3 * Math.sin(t * 20) } }, hand: { l: [-0.55, 1.35 + 0.09 * Math.sin(t * 20)], r: [0.34, 0.75] }, sprechen: 0.6 + 0.4 * Math.sin(t * 23), sichtbar: t < t4 }, cam, t);
    frau.g.visible = t < tT + 0.4;
    // Zwei Passanten schieben
    for (const [f, dx, l] of [[p1, -0.55, 0], [p2, 0.6, 0.4]]) { f.g.position.set(-3.4 - dx * 1.0 + 0.0, 0.03, xx - 2.85); f.zeige(da ? { haltung: 'beugtvor', richtung: -0.6, gesicht: 'muede', schweiss: 1, stoss: 0.12 * Math.sin(t * 9 + l) } : { haltung: 'schiebt', richtung: -0.8, laufphase: xx / 0.96 + l, gesicht: 'schmerz', schweiss: 1 }, cam, t); f.g.visible = t < tT + 0.4; }
    // Dale: Hand aufs Herz, lehnt sich ins Fenster, Spiegel faellt ab
    const tippt = t > tT - 0.12, d4 = t > t4 - 0.1, G = dale.g.position;
    if (!d4) {
      const u = sm(t, tHalt - 0.25, tHalt), v = sm(t, tT - 0.35, tT); G.set(mi(-1.75, -1.95, v), 0.05, mi(mi(13.0, 11.45, u), 11.25, v)); const hf = new V(-2.45, 1.2 - 0.03 * Math.max(tap(tT + 0.02), tap(tT + 0.26)), 10.62);
      const faengt = t > tT + 0.1;
      dale.zeige(!tippt ? { haltung: 'aufsherz', richtung: 0.5, gesicht: 'schreck', brauen: 'hoch', stoss: 0.3 * stoss(t, tHalt, 0.5, 5) } : { haltung: 'beugtvor', richtung: 0.55, neigung: 0.12, gesicht: 'unschuld', hand: { r: { ziel: hf, form: 'finger' }, l: faengt ? { ziel: [-0.32, 1.28 + 0.02 * Math.sin(t * 20)], form: 'faust' } : [-0.4, 0.8] }, haelt: faengt ? { l: { was: 'spiegel', gross: 1.1 } } : null }, cam, t);
      const s = an(t, tT - 0.02, tT + 0.1), sv = a.punkt('spiegelL').getWorldPosition(new V()); mir.g.position.set(mi(sv.x, -1.5, s), mi(sv.y, 0.95, s * s), mi(sv.z, 11.2, s)); mir.zeige({ sichtbar: t > tT - 0.02 && t <= tT + 0.1, dreh: s * 5 }, cam, t);
    } else {
      // 4: lehnt laessig, Hand klebt am I, Koffer rutscht heraus, er schiebt ihn mit dem Fuss drunter
      mir.zeige({ sichtbar: false }, cam, t); const u = sm(t, tKof + 0.14, tKof + 0.42), i = new V(-2.4, 0.62, 10.12), schub = sm(t, tKof + 0.5, tKof + 0.72), ab = t > tKof + 0.2; G.set(-1.9, 0.05, mi(9.55, 8.55, u));
      dale.zeige(!ab ? { haltung: 'lehnt', richtung: -0.35, dreh: -0.1, gesicht: t > tKof ? 'ertappt' : 'frech', ...(t > tKof ? { gier: 0.75, blick: [1, 0.3] } : { schaut: cam }), hand: { l: { ziel: i, form: 'offen' }, r: [0.3, 0.72] }, brille: null }
        : { haltung: 'steht', richtung: 0.3, gesicht: schub > 0.3 ? 'unschuld' : 'schreck', schweiss: 1, hand: { l: { ziel: [-0.62, 1.15 + 0.05 * Math.sin(t * 26)], form: 'offen' }, r: [0.45, 0.95] }, haelt: { l: klebt }, fuss: { r: [mi(0.25, 0.05, 0) + 0.32 * Math.sin(schub * PI), 0.1 * Math.sin(schub * PI)] }, neigung: -0.15 * Math.sin(schub * PI) }, cam, t);
    }
    dale.g.visible = !drinnen;
    // Dale im Fenster (Innenansicht), tippt zweimal
    if (drinnen) { const q = Math.max(tap(tT + 0.55), tap(tT + 0.85)), geht = sm(t, t9 - 0.02, t9 + 0.3), zi = new V(...w(-0.4 - 0.36 * geht, 1.005 + 0.08 * geht, -0.50 - 0.02 * q)).add(new V(0, 0.035 * (1 - q), 0)); drin.g.position.set(...w(-0.98 - 0.25 * geht, -0.12, -0.5)); drin.zeige({ haltung: 'steht', richtung: 0.7, neigung: 0.24, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, blick: [0.8, 0.6], schaut: t > tT + 0.95 ? cam : undefined, hand: { r: { ziel: zi, form: 'finger', zeig: -1.0, vor: true } } }, cam, t); }
    drin.g.visible = drinnen;
    // Koffer: springt aus dem Kofferraum, rutscht auf die Einfahrt, verschwindet unter dem Wagen
    const kz = raus(t, tKof + 0.05, tKof + 0.36), sch = sm(t, tKof + 0.55, tKof + 0.75); k.visible = t > tKof + 0.03; k.position.set(mi(-3.0, -1.75, kz) - 0.95 * sch, mi(0.62, 0.05, kz) + 0.5 * Math.sin(kz * PI) * (1 - kz) + 0.12 * sch, mi(7.75, 8.02, kz) + 0.3 * sch); k.rotation.set(0, PI / 2, 0.2 * (1 - kz) - 1.45 * sm(t, tKof + 0.5, tKof + 0.66));
    c.zeige(t, cam, { tempo: 0, km: 9000, pendel: [0, 0], hub: 0.03 }); c.gruppe.position.x = -3.4; for (const e of blink) e.zeige(t, cam);
    o.zeige(t, cam);
  } };
}
