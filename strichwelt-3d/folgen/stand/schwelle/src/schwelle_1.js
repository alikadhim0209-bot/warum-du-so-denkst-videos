// Einstellungen 1-3: Tatfahrt, Haustuerverkauf, acht neue Briefkaesten und der Kuchen
import { Kamera } from './folge.js';
import { cockpit } from './orte_innen.js';
import { vorstadt, ampel as ampelBau } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, DALE, VERKAEUFER, Figur, V, an, weich, klemm, feder, limo, licht, bewegung } from './schwelle_hilfe.js';

// ---------- 1a: an der Ampel, Dale tritt durch ----------
const ampel = (plan) => ({ id: 'ampel', ab: 0, bau(R) {
  const w = vorstadt(R, { stimmung: 'tag' }), P = w.punkte, o = cockpit(R, { typ: 'limo', blick: 'seite', stimmung: 'day', welt: { scene: w.scene, k: w.K }, aussen: null, handy: { wo: 'sitz', uhr: '9:02' }, farben: H.BODEN }), cam = new Kamera(), X0 = -82, rot = ampelBau(w.W, { stehend: true, h: 2.75 }), tGas = plan.an('cuts');
  const d = new Figur(DALE, { licht: 'tag', schatten: false, bodenschatten: false, groesse: 0.93 }); w.scene.add(d.g, rot); rot.position.set(X0 + 1.18, 0.05, -4.7); rot.rotation.y = 0.1; rot.scale.setScalar(1.25);
  const pedal = new H.THREE.Group(), chrom = H.mat(0xd9dde6, { roughness: 0.3, metalness: 0.6, envMapIntensity: 1.6 }); pedal.add(H.mesh(new H.THREE.BoxGeometry(0.25, 0.025, 0.11).translate(0.0, 0.12 - 0.12, 0), H.mat(0x2a2732)), H.mesh(new H.THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).rotateZ(1.57).translate(0.2, -0.05, 0), chrom)); for (let i = 0; i < 5; i++) pedal.add(H.mesh(new H.THREE.BoxGeometry(0.02, 0.018, 0.1), chrom, { p: [-0.09 + i * 0.045, 0.018, 0] })); o.gruppe.add(pedal);
  return { scene: w.scene, look: o.look || w.look, cam, zeige(t) {
    const s = Math.max(0, t - tGas), x = X0 + 11 * s * s, ruck = klemm(s * 6);
    o.gruppe.position.set(x, 0, 2); o.gruppe.updateMatrixWorld(true);
    const K = o.kameras.seite, v = (p, dx = 0, dy = 0, dz = 0) => [p[0] + x + dx, p[1] + dy, p[2] + 2 + dz];
    cam.stelle([[0, v(K[0], 0.0, 0.0, -0.02), v(K[1], 0.0, 0.03), K[2] - 1], [tGas, v(K[0], 0.04, 0.02, 0), v(K[1], 0.06, 0.03), K[2] - 1], [0.6, v(K[0], 0.1, 0.03, 0.04), v(K[1], 0.0, 0.03), K[2] + 5], [1.0, v(K[0], 0.16, 0.03, 0.06), v(K[1], 0.1, 0.02), K[2] + 5]], t, { wackeln: 0.01 + 0.022 * ruck, rollen: -0.05 * ruck });
    o.zeige(t, cam, { tempo: 70 * weich(tGas, 0.95, t), drehzahl: 0.9 * weich(tGas - 0.05, tGas + 0.15, t), strecke: 0, lenk: -0.9 * weich(tGas + 0.2, 0.75, t), gas: weich(tGas - 0.05, tGas + 0.08, t), pendel: [-0.9 * ruck * Math.cos(s * 9), 0.2 * Math.sin(t * 9)], nick: 0.02 * ruck, hell: 0.62 });
    const h = o.punkte.huefte; d.g.position.set(h[0] + x - 0.02 - 0.12 * ruck * Math.exp(-s * 3), h[1] - 0.45, h[2] + 2); const tritt = weich(tGas - 0.07, tGas + 0.04, t), pp = [0.3, 0.42, -0.24]; pedal.position.set(...pp); pedal.rotation.z = -0.95 - 0.42 * tritt; const fussR = new V(pp[0] + x - 0.03 + 0.03 * tritt, 0.6 - 0.15 * tritt, pp[2] + 2.0), fussL = new V(pp[0] + x - 0.12, 0.42, pp[2] + 1.95);
    const ha = o.punkte.haende(-0.9 * weich(tGas + 0.2, 0.75, t)).map((q) => new V(q[0] + x, q[1], q[2] + 2));
    d.zeige({ haltung: 'sitztamsteuer', richtung: 0.6, sitzhoehe: 0.45, gurt: 'l', strich: 1.15, tiefe: 0.14, gesicht: t < tGas ? 'dreist' : { augen: 'halb', brauen: 'frech', mund: 'zaehne' }, hand: { l: ha[0], r: ha[1] }, fuss: { r: fussR, l: fussL }, neigung: -0.12 * ruck * Math.exp(-s * 2) }, cam, t);
    w.zeige(t, cam);
  } };
} });

// ---------- 1b-1d: die Fahrt, acht Briefkaesten, das Toupet ----------
const fahrt = (plan) => ({ id: 'fahrt', ab: plan.an('street') - 0.05, rein: { art: 'reiss', dauer: 0.24 }, bau(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag', zaun: false }), P = o.punkte, cam = new Kamera(50), li = 'tag', L = limo(o, DALE, li), tE = plan.an('every'), tM = plan.an('block') - 0.02, vR = 34;
  // acht Briefkaesten dichter setzen: abwechselnd links und rechts alle 3,6 m (Trommelwirbel), Wagen erreicht den ersten auf 'every'
  const X1 = -14, D = 3.6, KA = P.briefkaesten.slice(0, 8); KA.forEach((k, i) => { const x = X1 + i * D; k.gruppe.position.x = x; k.pfosten.parent.position.x = x; k.merke(); }); P.briefkaesten[8].zeige(false); P.briefkaesten[8].pfosten.visible = false;
  const tief = (t) => X1 + vR * (t - tE) - 4.5 * Math.exp(-(t - S.ab) * 3.2) * 1.0; // Wagenweg
  const x1 = (t) => (t < S.ab + 0.55 ? tief(t) : tief(t));
  const briefe = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [X1 + 14, 1.2, 0], t0: tE, n: 10 });
  // Toupetmann im Vorgarten der -z-Seite (dort scheint die Sonne auf die Haeuser gegenueber)
  const XT = 12.5, man = new Figur(LOOKS.toupetmann, { licht: li }), toupet = new H.Zeichnung({ hut: 'toupet', farbe: '#7a4722' }), leise = new Figur(H.RUHIGER, { licht: li });
  o.scene.add(man.g, toupet.g, leise.g); man.g.position.set(XT, 0.05, -8.6); leise.g.position.set(XT + 1.6 - 4.4, 0.05, 9.6);
  const strahl = effekt.wasserstrahl({ ort: () => man.hand('r').toArray(), richtung: [-0.8, 0.55, 0.1], tempo: 4.2, t0: tM - 2, dicke: 0.045 }); o.scene.add(strahl.g);
  const tV = plan.an('goes') + 0.16, letzter = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 22 }), kasten = letzter.kasten; letzter.gruppe.position.set(XT + 1.0, 0.05, -4.75); o.scene.add(letzter.gruppe);
  const flieg = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 22 }).kasten; o.scene.add(flieg);
  const post = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [XT + 1.0, 1.3, -4.8], t0: tV, n: 46, hoch: 4, weit: 3 }); o.scene.add(post.g, briefe.g);
  const linien = effekt.tempolinien({ art: 'bild', staerke: 0.4 }); o.scene.add(linien.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const teilD = t >= tM, b = bewegung(x1, t), xW = teilD ? XT + 1.0 + 34 * (t - tV) : b.x, z = teilD ? -1.7 : 1.2 * Math.sin((t - tE) * 2.2) * (t > tE ? 1 : 0) * 0.5 + 0.4;
    L.g.position.set(xW, 0, z); L.g.rotation.y = teilD ? 0 : -0.04 * Math.cos((t - tE) * 2.2); L.a.zeige({ strecke: xW, nick: 0.03, lenk: 0.05 * Math.sin(t * 9), federn: 0.012 * zitterS(t), licht: 0 }, t);
    man.g.visible = toupet.g.visible = leise.g.visible = strahl.g.visible = teilD; flieg.visible = teilD; letzter.gruppe.visible = teilD; linien.g.visible = !teilD;
    if (!teilD) {
      // Kamera faehrt voraus, wird ueberholt und haengt sich dahinter
      const u = weich(S.ab + 0.42, tE + 0.14, t), cx = xW + (1 - u) * 5.9 + u * -6.3, kz = -2.4 + 1.95 * u, a = weich(tE - 0.36, tE + 0.16, t);
      const ziel = [xW + 0.4 + a * 7, 1.15 + 1.2 * a, z - 0.2 * (1 - a)];
      cam.stelle([[0, [cx, 1.15 + 0.85 * a, z + kz - 1.7 * Math.sin(Math.PI * u)], ziel, 50 + 9 * a]], 0, { wackeln: 0.0, rollen: 0.05 * Math.sin(t * 7) });
      cam.position.y += 0.03 * Math.sin(t * 47); cam.updateMatrixWorld();
    } else cam.stelle([[tM, [XT - 0.1, 1.35, -14.0], [XT - 0.05, 1.5, -6], 42], [tV, [XT + 0.05, 1.3, -13.5], [XT - 0.0, 1.5, -6], 42], [S.bis, [XT + 0.25, 1.25, -12.9], [XT + 0.05, 1.5, -6], 42, 'raus']], t, { schlag: 0.5 * H.stoss(t, tV, 0.4, 9) });
    // Der Fahrtwind reisst die Kaesten vom Pfosten, sie wirbeln im Sog hinter dem Wagen hoch und auf die Kamera zu
    KA.forEach((k, i) => { const s = teilD ? -1 : t - tE - (k.x - X1) / vR, a = (i * 0.618) % 1; k.zeige(!teilD); k.pfosten.visible = !teilD; if (s <= 0) { k.gruppe.scale.setScalar(1); k.flug(0); return; }
      const u = 1 - (1 - klemm(s / 0.2)) ** 2, w = s + a * 0.2, ziel = new V(xW + 1.6 - 3.6 * s - 3.4 * s * s, 1.75 + 1.25 * a + 3.4 * s - 2.6 * s * s, z - 0.1 + k.seite * (1.5 - 0.8 * a) * Math.cos(s * 2.2)); k.gruppe.scale.setScalar(1.3);
      k.gruppe.position.set(k.x + (ziel.x - k.x) * u, k.p0.y + (ziel.y - k.p0.y) * u, k.z + (ziel.z - k.z) * u); k.gruppe.rotation.set(w * (5 + 6 * a), k.r0.y + w * (6 - 9 * a), w * (8 - 3 * a)); });
    L.f.zeige({ gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, lenk: 0.3 * Math.sin(t * 9), schaut: teilD ? undefined : null }, cam, t);
    briefe.zeige(t, cam); post.zeige(t, cam); linien.zeige(t, cam);
    if (teilD) {
      const s = t - tV, w = Math.max(0, s), weg = weich(tV, tV + 0.12, t);
      man.zeige({ haltung: 'haelt', richtung: 0.4, haelt: { r: { was: 'gartenschlauch', winkel: 0.1 } }, arme: { l: 'inhueften' }, hut: weg > 0.05 ? null : undefined, wind: 0.9 * weg * Math.exp(-w * 1.5), neigung: 0.1 * weg * Math.exp(-w * 4), gesicht: { augen: 'halb', brauen: s > 0.25 ? 'hoch' : 'normal', mund: 'zu' }, blick: s > 0.35 ? [-0.5, -0.8] : [0.4, 0.3] }, cam, t);
      const kp = man.kopfpunkt(); toupet.g.position.set(kp.x + w * 1.1, kp.y + 0.1 + 3.0 * w - 2.6 * w * w, kp.z - 0.2); toupet.zeige({ sichtbar: weg > 0.05, dreh: w * 5, licht: li }, cam, t);
      leise.zeige({ haltung: 'steht', haelt: { r: 'tasse' }, trink: 0.5 + 0.5 * Math.sin(t * 2) }, cam, t); strahl.zeige(t, cam);
      // Briefkasten: wird losgerissen, trudelt und fuellt am Ende das Bild
      const u = klemm(w / (S.bis - 0.05 - tV)), von = new V(XT + 1.0, 1.07, -4.71), bis = H.vorKamera(cam, 0.05, -0.05, 0.62), q = von.lerp(bis, u ** 1.35); q.y += 1.5 * Math.sin(Math.PI * u) * (1 - 0.3 * u); flieg.position.copy(q); flieg.rotation.set(9 * u - 0.2, 4 * u * u, 7 * u * (1 - u * 0.4)); kasten.visible = s <= 0; flieg.visible = s > 0;
    }
    o.fokus = teilD ? new V(XT, 0, -7) : null; o.zeige(t, cam);
  } };
} });
const zitterS = (t) => Math.sin(t * 61) * 0.6 + Math.sin(t * 37) * 0.4;

// ---------- 2: eine Stunde spaeter an der Haustuer ----------
const haustuer = (plan) => ({ id: 'haustuer', ab: plan.an('An') - 0.05, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, kreuzung: false }), P = o.punkte, H1 = P.haeuser[4], cam = new Kamera(44), li = licht(o, st), t2 = plan.an('because') - 0.06, tZ = plan.an('nobody') - 0.1, tW = plan.an('seventy', 2) + 0.12;
  const dale = new Figur(VERKAEUFER, { licht: li }), frau = new Figur(LOOKS.nachbarin, { licht: li }); o.scene.add(dale.g, frau.g);
  const ware = requisite('briefkasten', { farbe: 0xf6f6f2, pfosten: false, nummer: 22 }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }), stuhl = requisite('klappstuhl'); o.scene.add(ware, koffer, stuhl);
  koffer.scale.setScalar(1.5); koffer.position.set(2.75, 0.34, 17.0); koffer.rotation.y = Math.PI - 0.35; stuhl.visible = false;
  const klein = [0, 1, 2].map((i) => { const k = requisite('briefkasten', { farbe: [0x2c4a86, 0xd8323c, 0xf6f6f2][i], pfosten: false, nummer: 10 + i * 3 }); k.scale.setScalar(0.52); k.position.set((i - 1) * 0.18, 0.05, 0.1); k.rotation.y = 0.2 - i * 0.2; koffer.add(k); return k; });
  const L = limo(o, null, li, { kasten: true }); L.g.position.set(4.35, 0.05, 8.6); L.g.rotation.y = -Math.PI / 2 - 0.35; L.a.zeige({ lenk: -0.35 });
  const blatt = H.malflaeche(0.62, 0.78, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); H.schreibe(c, 'WANTED', w / 2, h * 0.12, h * 0.15, { max: w * 0.86 }); c.strokeStyle = '#181420'; c.lineWidth = 5; c.strokeRect(w * 0.07, h * 0.22, w * 0.86, h * 0.6); H.schreibe(c, 'HAVE YOU SEEN THIS CAR?', w / 2, h * 0.9, h * 0.058, { max: w * 0.86 });
    c.strokeStyle = '#e0202c'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.lineWidth = 9 - (i % 4); c.globalAlpha = 0.85; c.beginPath(); c.moveTo(w * (0.1 + 0.02 * (i % 3)), h * (0.5 + i * 0.011)); c.bezierCurveTo(w * 0.35, h * (0.46 + i * 0.012), w * 0.6, h * (0.53 + i * 0.01), w * (0.9 - 0.03 * (i % 4)), h * (0.47 + i * 0.012)); c.stroke(); } c.globalAlpha = 1; }, { doppel: true, leucht: 0.5 }); blatt.userData.male(1); o.scene.add(blatt);
  const LP = o.licht([1.7, 3.1, 14.2], { k: 26, weite: 11, farbe: 0xfff0d8 }), LP0 = LP.intensity; o.licht([2.3, 2.2, 21.4], { k: 3, weite: 6, farbe: 0xffe2b8 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const a = t < t2, u0 = weich(S.ab, S.ab + 0.62, t);
    if (a) cam.stelle([[S.ab, [1.75, 1.75, 13.6], [1.75, 1.62, 18], 44], [S.ab + 0.9, [1.8, 1.7, 13.9], [1.78, 1.55, 18], 44], [t2, [1.3, 1.65, 14.5], [1.72, 1.55, 18], 42]], t, { schlag: 0.4 * H.stoss(t, S.ab + 0.62, 0.3) });
    else cam.stelle([[t2, [1.95, 1.72, 21.7], [1.5, 1.52, 15], 47], [tZ, [1.85, 1.7, 21.5], [1.5, 1.5, 15], 46], [tZ + 0.35, [1.62, 1.68, 21.05], [1.5, 1.55, 15], 46], [tW, [1.6, 1.68, 20.95], [1.5, 1.55, 15], 46], [tW + 0.12, [1.6, 1.68, 20.9], [1.5, 1.55, 15], 46], [S.bis - 0.1, [1.5, 1.55, 20.0], [2.62, 1.3, 15], 43]], t);
    const tuer = weich(S.ab + 0.75, S.ab + 1.15, t); H1.tuer(tuer);
    dale.g.position.set(a ? 2.18 : 1.88, 0.34, a ? 17.55 : 17.0); const raus = weich(S.ab + 1.0, S.ab + 1.5, t); frau.g.position.set(a ? 1.5 - 0.42 * raus : 0.92, 0.34, a ? 19.5 - 0.75 * raus : 19.1);
    const wort = (w, n) => plan.an(w, n), kling = t < S.ab + 0.95 ? weich(S.ab + 0.55, S.ab + 0.68, t) * (1 - weich(S.ab + 0.85, S.ab + 0.95, t)) : 0;
    koffer.visible = a; blatt.visible = false;
    if (a) {
      const hoch = weich(wort('selling') - 0.1, wort('selling') + 0.15, t);
      dale.zeige({ haltung: 'steht', richtung: 0.45, gier: 0.1 + 0.45 * tuer * (1 - hoch * 0.4), gesicht: tuer > 0.3 ? 'freude' : 'dreist', arme: { l: 'inhueften' }, hand: { r: H.misch2([0.5, 0.86], [0.52, 1.02], hoch) }, wind: 0.3 * Math.sin(t * 5) * (1 - u0), kopfneig: 0.05 * Math.sin(t * 6), stoss: 0.4 * H.stoss(t, wort('tie'), 0.35, 5) }, cam, t);
      frau.zeige({ haltung: 'steht', sichtbar: tuer > 0.12, richtung: -0.6, gesicht: t < wort('mailboxes') + 0.1 ? 'muede' : 'staunt', haelt: { r: 'tasse' }, arme: { l: 'locker' } }, cam, t);
      const h = dale.hand('r'), z = H.vorKamera(cam, 0.0, 0.05, 0.5), q = z.lerp(new V(h.x, h.y + 0.02, h.z - 0.18), u0 ** 0.55); ware.visible = true; ware.position.copy(q); ware.rotation.set(0.35 * (1 - u0), Math.PI - 0.5 + 6.28 * (1 - u0) + 0.12 * Math.sin(t * 4), 0.6 * (1 - u0)); ware.scale.setScalar(1.0 + 0.3 * (1 - u0) + 0.12 * hoch * (1 + 0.5 * H.stoss(t, wort('selling'), 0.4, 5)));
      ware.stelle({ klappe: Math.abs(Math.sin((t - wort('mailboxes')) * 9)) * (t > wort('mailboxes') ? 1 : 0) * 0.8, flagge: 1 });
      koffer.stelle({ offen: feder(an(S.ab + 1.35, S.ab + 1.75, t)) }); klein.forEach((k, i) => { const v = feder(an(S.ab + 1.55 + i * 0.09, S.ab + 1.95 + i * 0.09, t)); k.visible = v > 0; k.position.y = -0.1 + 0.15 * v + 0.05; k.scale.setScalar(0.52 * Math.max(0.01, v)); });
    } else {
      koffer.visible = false; const nein = weich(tW - 0.1, tW + 0.1, t); ware.visible = koffer.visible = false;
      dale.zeige({ haltung: nein > 0.5 ? 'aufsherz' : 'verschraenkt', richtung: -0.35, gier: nein > 0 ? 0.35 * Math.sin((t - tW) * 17) * Math.exp(-(t - tW) * 1.2) - 0.1 : -0.3, blick: t < tW ? [-0.6, 0.3] : [0, 0], gesicht: nein > 0.3 ? { augen: 'offen', brauen: 'traurig', mund: 'traurig' } : 'unschuld', schweiss: 0.5 }, cam, t);
      const zeigt = weich(tZ, tZ + 0.22, t), ab = weich(tW - 0.02, tW + 0.22, t); frau.zeige({ haltung: 'steht', nach: [2.1, 0, 17], hand: { r: H.misch2(H.misch2([0.2, 0.9], [0.5, 1.32], zeigt), [0.3, 0.7], ab) }, gesicht: 'streng' }, cam, t);
      const p = H.misch3([1.45, 0.9, 19.0], [1.405, 1.4, 19.2], zeigt); blatt.visible = zeigt > 0.02; blatt.position.set(...p); blatt.position.y -= 0.75 * ab; blatt.position.x += -0.2 * ab; blatt.lookAt(cam.position); blatt.rotateZ(0.05 * Math.sin(t * 7) + 0.1 - 0.05 * zeigt); blatt.scale.setScalar(0.5 + 0.24 * zeigt - 0.2 * ab);
    }
    o.fokus = new V(1, 0, 14); o.zeige(t, cam); LP.intensity = LP0 * (0.08 + 0.92 * weich(S.ab + 0.1, S.ab + 0.55, t));
  } };
} });

// Riesenkuchen mit lesbarer Schrift; biss(1) laesst ein angebissenes Stueck fehlen
const heldenkuchen = (r) => { const g = new H.THREE.Group(), T3 = H.THREE, kr = H.mat(0xe0953a, { roughness: 0.7 }), hell = H.mat(0xf6bd62, { roughness: 0.7 }), B = [0.56, -0.86, 0.5];
  g.add(H.mesh(new T3.LatheGeometry([[0, 0], [0.8, 0], [1.02, 0.24], [1.12, 0.25], [1.12, 0.28], [0.98, 0.28], [0.78, 0.02], [0, 0.02]].map(([x, y]) => new T3.Vector2(x * r, y * r)), 48), H.mat(0xc3cbdb, { roughness: 0.35, metalness: 0.5, envMapIntensity: 1.4, side: T3.DoubleSide })));
  const kugeln = Array.from({ length: 26 }, (_, i) => { const w = (i / 26) * 6.2832, k = H.mesh(new T3.SphereGeometry(r * 0.135, 14, 10), i % 2 ? kr : hell, { p: [Math.cos(w) * r * 1.0, r * 0.3, Math.sin(w) * r * 1.0], r: [0, -w, 0] }); k.scale.set(1, 0.8, 1.1); k.userData.weg = Math.hypot(Math.cos(w) - B[0], Math.sin(w) - B[1]) < B[2]; g.add(k); return k; });
  const deckel = H.malflaeche(2 * r, 2 * r, (c, w, h, k) => { const R = w / 2, tinte = '#2a120c'; c.save(); c.beginPath(); c.arc(R, R, R * 0.98, 0, 7); c.clip(); c.fillStyle = '#c01f30'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0465a'; const z = H.rng(8); for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(z() * w, z() * h, w * 0.022, 0, 7); c.fill(); }
    for (const q of [0, 1]) for (let i = -3; i <= 3; i++) { const m = R + i * R * 0.29, b = R * 0.15; c.fillStyle = q ? '#f6bd62' : '#e8a044'; c.strokeStyle = tinte; c.lineWidth = w * 0.008; c.beginPath(); q ? c.rect(0, m - b / 2, w, b) : c.rect(m - b / 2, 0, b, h); c.fill(); c.stroke(); }
    c.lineJoin = 'round'; [['MY', 0.32, 0.27], ['HERO', 0.62, 0.27]].forEach(([s, y, g0]) => { c.font = `900 ${h * g0}px ${H.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = `${w * 0.012}px`; c.lineWidth = h * 0.105; c.strokeStyle = tinte; c.strokeText(s, R, h * y); c.lineWidth = h * 0.07; c.strokeStyle = '#ffd487'; c.strokeText(s, R, h * y); c.fillStyle = '#5a1c0c'; c.fillText(s, R, h * y); }); c.restore();
    if (k) { const bx = R + B[0] * R, by = R + B[1] * R, zahn = (f) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = 1.0 + i * 0.52; c.moveTo(bx + Math.cos(a) * B[2] * R * 0.82, by + Math.sin(a) * B[2] * R * 0.82); c.arc(bx + Math.cos(a) * B[2] * R * 0.82, by + Math.sin(a) * B[2] * R * 0.82, R * 0.17 * f, 0, 7); } c.moveTo(bx, by); c.arc(bx, by, B[2] * R * 0.86 * f, 0, 7); }; c.fillStyle = tinte; zahn(1.16); c.fill(); c.fillStyle = '#f7d08a'; zahn(1.1); c.fill(); c.globalCompositeOperation = 'destination-out'; zahn(0.95); c.fill(); } }, { px: 640, durch: true, leucht: 0.22 }); deckel.rotation.x = -Math.PI / 2; deckel.position.y = 0.3 * r; deckel.material.alphaTest = 0.4; g.add(deckel);
  return { g, biss(k) { deckel.userData.male(k ? 1 : 0); kugeln.forEach((q) => (q.visible = !(k && q.userData.weg))); } }; };

// ---------- 3: acht neue Briefkaesten, dann der Kuchen ----------
const verkauft = (plan) => ({ id: 'verkauft', ab: plan.an('They') - 0.05, rein: { art: 'reiss', dauer: 0.26 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false }), P = o.punkte, cam = new Kamera(44), li = licht(o, st), tK = plan.an('one lady') - 0.08, n = 8, D = 1.22, X0 = -4, takt = (i) => S.ab + 0.14 + i * 0.115, F = [0xf6f6f2, 0x2c4a86, 0xd8323c, 0xf6f6f2, 0x2f6a45, 0xf2c230, 0xf6f6f2, 0x2c4a86];
  P.briefkaesten.forEach((k) => { k.zeige(false); k.pfosten.visible = false; });
  const band = H.mat(0xb9c0c9, { roughness: 0.45, metalness: 0.3 }), KA = F.map((c, i) => { const k = H.briefkasten(o.W, { c, nummer: 10 + i * 2 }); k.gruppe.position.set(X0 + i * D, 0.05, -5.0); k.gruppe.rotation.y = Math.PI; o.scene.add(k.gruppe); for (const [y, r] of [[0.13, 0.1 + i * 0.2], [0.13, 1.7 - i * 0.15]]) { const b = new H.THREE.Mesh(new H.THREE.TorusGeometry(0.145, 0.022, 6, 24), band); b.scale.set(1, 1.12, 1.9); b.position.set(0, y, 0.12 - 0.3 * (r > 1)); b.rotation.set(0.12 * r, 0.1 - 0.1 * r, 0); k.kasten.add(b); }
    const s = H.malflaeche(0.42, 0.22, (x, w, h) => { x.strokeStyle = '#d3141f'; x.lineWidth = h * 0.09; x.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); H.schreibe(x, 'SOLD', w / 2, h * 0.54, h * 0.74, { f: '#d3141f', max: w * 0.8 }); }, { durch: true, leucht: 0.6 }); s.userData.male(1); s.rotation.set(0, 0, 0.18 - 0.09 * (i % 4)); s.scale.setScalar(1.5); k.gruppe.add(s); s.position.set(0, 1.62, 0.2); return { k, s }; });
  const dale = new Figur(VERKAEUFER, { licht: li }), oma = new Figur(LOOKS.kuchendame, { licht: li }), volk = [1, 3, 5, 7].map((i, j) => { const f = new Figur(LOOKS['nachbar' + (j * 2 + 1)], { licht: li }); f.g.position.set(X0 + i * D + 0.55, 0.05, -5.35); o.scene.add(f.g); return f; }); o.scene.add(dale.g, oma.g);
  const geld = effekt.scheine({ ort: [0, 2.0, -7], breite: 14, hoehe: 3.4, tiefe: 3, n: 90, fall: 1.1, groesse: 0.17 }); o.scene.add(geld.g);
  const XK = 12.4, pie = heldenkuchen(0.56); o.scene.add(pie.g); const dampf = effekt.dampf({ ort: () => [pie.g.position.x + 0.1, pie.g.position.y + 0.45, pie.g.position.z + 0.15], groesse: 0.75, dichte: 0.4 }); o.scene.add(dampf.g);
  const krumen = effekt.scheine({ art: 'x', ort: [XK - 0.1, 1.9, -9.2], breite: 1.7, hoehe: 2.2, tiefe: 0.6, n: 90, fall: 1.3, groesse: 0.17, t0: plan.an('fast') - 0.1 }); o.scene.add(krumen.g); const vio = H.vorhang(0x9a5fd0);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const a = t < tK, xD = X0 + (t - S.ab - 0.14) / 0.115 * D * 0.99;
    KA.forEach(({ k, s }, i) => { const u = an(takt(i) - 0.02, takt(i) + 0.3, t), f = feder(u); k.gruppe.visible = u > 0; k.gruppe.position.y = 0.05 - 1.3 * (1 - f); k.gruppe.scale.set(1 + 0.25 * (1 - f), 1, 1 + 0.25 * (1 - f)); const v = an(takt(i) + 0.05, takt(i) + 0.12, t); s.visible = v > 0; s.scale.setScalar(1.5 + 1.6 * (1 - v)); });
    dale.g.visible = true; oma.g.visible = pie.g.visible = !a; dampf.g.visible = krumen.g.visible = !a; if (a) volk.forEach((f, i) => f.g.position.set(X0 + (1 + i * 2) * D + 0.55, 0.05, -5.35)); geld.g.visible = a;
    if (a) {
      const x = X0 - 1 + (n * D + 0.5) * an(S.ab, tK, t); cam.stelle([[0, [x + 1.7, 1.55, -10.2], [x - 0.95, 1.12, -4.8], 48]], 0, { rollen: 0.02 }); cam.position.y += 0.03 * Math.sin(t * 13);
      dale.g.position.set(x + 0.0, 0.05, -6.5); const nr = ((t - S.ab - 0.14) / 0.115) % 1; dale.zeige({ haltung: 'rennt', richtung: -1, gesicht: 'gierig', haelt: { l: { was: 'grossstempel', text: 'SOLD', gross: 0.8 } }, arme: { l: 'haelthoch', r: 'haelthoch' }, laufphase: x / 1.9, wind: 0.8 }, cam, t);
      volk.forEach((f, j) => f.zeige({ haltung: 'reicht', nach: [f.g.position.x, 0, -20], haelt: { r: 'geldschein' }, gesicht: 'freude', versatz: [0, 0.05 * Math.abs(Math.sin(t * 9 + j))] }, cam, t)); geld.zeige(t, cam);
    } else {
      const tB = plan.an('for') - 0.06, biss = weich(tB, tB + 0.13, t) * (1 - weich(tB + 0.2, tB + 0.4, t)), her = weich(tK + 0.05, tK + 0.5, t), tF = plan.an('fast') - 0.08, ab = t > tB + 0.14, freude = weich(tF, tF + 0.14, t);
      cam.stelle([[tK, [XK + 0.42, 0.95, -14.9], [XK + 0.12, 1.5, -8.8], 43], [tB, [XK + 0.1, 0.98, -14.2], [XK, 1.42, -8.8], 42], [S.bis, [XK - 0.2, 0.96, -13.7], [XK - 0.2, 1.3, -8.8], 41]], t, { schlag: 0.35 * H.stoss(t, tB + 0.13, 0.25) });
      dale.g.position.set(XK - 0.86 + 0.16 * biss, 0.05, -9.15); oma.g.position.set(XK + 1.75 - 0.8 * her, 0.05, -8.75);
      pie.g.position.set(XK + 0.95 - 0.88 * her, 0.86 + 0.04 * Math.sin(t * 5) - 0.05 * biss, -9.3); pie.g.rotation.set(1.02, Math.PI, 0, 'YXZ'); pie.biss(ab ? 1 : 0);
      const kaut = t > tB + 0.36;
      dale.zeige({ haltung: 'haelt', richtung: -0.45, neigung: -0.04 - 0.42 * biss, hand: freude > 0.1 ? { l: H.misch2([-0.42, 0.74], [-0.62, 1.72], freude), r: H.misch2([0.3, 0.8], [0.52, 1.75], freude) } : { l: [-0.42, 0.74], r: [-0.05, 0.62] }, gesicht: biss > 0.4 ? { augen: 'zu', brauen: 'hoch', mund: 'schrei' } : freude > 0.5 ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : kaut ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } : { augen: 'gross', brauen: 'hoch', mund: 'staunen' }, sprechen: kaut && freude < 0.4 ? 0.3 + 0.3 * Math.sin(t * 26) : undefined, stoss: 0.35 * H.stoss(t, tK + 0.5, 0.3, 5) }, cam, t);
      oma.zeige({ haltung: 'reicht', richtung: 0.5, hand: { r: [0.42, 0.62], l: [-0.02, 0.6] }, gesicht: 'freude', kopfneig: -0.08 + 0.05 * Math.sin(t * 6), versatz: [0, 0.03 * Math.abs(Math.sin(t * 7))] }, cam, t);
      volk.forEach((f, j) => { f.g.position.set(XK + [2.6, -2.5, 0.95, -0.35][j], 0.05, -4.9 - 0.3 * (j % 2)); f.zeige({ haltung: ['jubelt', 'klatscht', 'winkt', 'jubelt'][j], nach: [XK, 0, -12], gesicht: 'freude', versatz: [0, 0.07 * Math.abs(Math.sin(t * 8 + j * 1.3))] }, cam, t); });
      dampf.zeige(t, cam); krumen.zeige(t, cam);
    }
    vio.zeige(0.9 * weich(S.bis - 0.28, S.bis + 0.1, t), cam);
    o.fokus = new V(a ? cam.position.x : XK, 0, -7); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [ampel(plan), fahrt(plan), haustuer(plan), verkauft(plan)];
