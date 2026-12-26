// Folge "hund", Fahrten 1-4: leere Torte, Ermittlung, Fotos, Polizei und Nachbarin im Garten
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './hund_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE, OPT, welt } from './hund_hilfe.js';
export const OMA = variante(LOOKS.oma, { hut: null, farbe: '#3f7fc4', haarfarbe: '#d9d6df' }); OMA.glanz = OMA.haarfarbe;
export const VORN = Math.PI / 2; // Hund schaut zur Strasse (-z)
const lupe = (c, z) => { c.lineCap = 'round'; c.strokeStyle = '#1c1320'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -4); c.stroke(); c.strokeStyle = '#8a4a2a'; c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(180,230,255,.55)'; c.strokeStyle = '#1c1320'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -14, 10, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -14, 6.4, 3.4, 4.6); c.stroke(); };

// ---------- 1: leerer Teller, schuldiger Hund, bruellender Mann ----------
const torte = (plan) => ({ id: 'torte', ab: 0, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(48); welt(o);
  const m = new Figur(LOOKS.dale, { licht: li }), d = H.dackel(o.W), ti = H.tisch(o.W); o.scene.add(m.g, d.g, ti); ti.position.set(4.35, 0.05, 10.4); d.g.position.set(3.25, 0.05, 9.7); m.g.position.set(2.2, 0.05, 10.3);
  const tH = plan.an('Und der Hund'), tB = plan.an('Du warst'), tK = plan.an('Der Hund', 1), tG = plan.an('Für den');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[0, [4.7, 1.55, 7.9], [4.0, 0.85, 10.4], 48], [tH, [3.7, 1.4, 5.8], [3.1, 0.95, 10], 48], [tB - 0.1, [3.2, 1.35, 5.4], [2.8, 0.95, 10], 48], [tK, [2.9, 1.35, 5.6], [2.75, 0.95, 10], 48], [tG, [2.7, 1.4, 6.3], [2.7, 1.1, 10], 47], [S.bis, [2.3, 1.55, 6.4], [2.55, 1.2, 10], 47]], t, { wackeln: 0.006 });
    const sch = 0.55 * weich(tH, tH + 0.4, t) + 0.45 * weich(tB, tB + 0.3, t), br = t > tB && t < plan.ende('das') ? 1 : 0;
    d.g.rotation.y = VORN + 0.1; d.zeige({ schuld: sch, blick: [t < tH ? -0.6 : t > tB ? 0.9 : 0.4 * Math.sin(t * 3), 0.6], kopf: t < tH ? 0.5 : 0, nick: -0.04 * stoss(t, tB, 0.4, 5) }, t);
    m.zeige({ haltung: 'steht', nach: t < tH ? ti : t > tG ? cam : d.g, neigung: 0.1 * br, arme: t < tH ? 'haareraufen' : t > tG ? 'verschraenkt' : { l: 'inhueften', r: 'inhueften' }, ...(t > tH && t < tG ? { hand: { l: { ziel: new V(2.82, 1.0, 9.55), form: 'finger', vor: true } } } : {}), gesicht: t < tH ? 'schreck' : t < tB ? 'misstrauisch' : t < tG ? 'zorn' : 'dreist', roetung: 0.8 * br, stoss: 0.25 * br * Math.sin(t * 30), sprechen: redet(plan, t, tB, plan.ende('das')) }, cam, t);
    o.fokus = new V(3, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 2: Lupe im Gras, dann hebt die Kamera ab: Absperrband um das ganze Haus ----------
const ermittelt = (plan) => ({ id: 'ermittelt', ab: plan.an('Also ermittelt') - 0.06, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o);
  const m = new Figur(LOOKS.dale, { licht: li }), d = H.dackel(o.W); o.scene.add(m.g, d.g); const tL = plan.an('Lupe'), tA = plan.an('Dann mit'), tU = plan.an('um das ganze');
  // Baender: vorne am Gehweg, seitlich, und dreimal quer ueber das Haus
  const B = [[[7.4, 0.95, 8.3], Math.PI, 14.8, tA - 0.1, 0.8], [[7.4, 0.95, 15.6], Math.PI / 2, 7.3, tA, 0.7], [[-7.4, 0.95, 8.3], -Math.PI / 2, 7.3, tA + 0.5, 0.7], [[6.6, 2.0, 15.35], Math.PI, 13.2, tU, 0.5], [[6.6, 3.5, 15.2], Math.PI, 13.2, tU + 0.3, 0.5], [[6.6, 5.0, 15.1], Math.PI, 13.2, tU + 0.6, 0.5]].map(([p, r, b, t0, dau], i) => { const g = H.band(b); g.position.set(...p); g.rotation.set(0, r, 0); if (i > 2) g.rotation.z = [0.05, -0.06, 0.04][i - 3]; o.scene.add(g); return { g, t0, dau }; });
  const P = new H.Bau(o.W); for (const [x, z] of [[7.4, 8.3], [-7.4, 8.3], [7.4, 15.6], [-7.4, 15.6]]) P.rohr('farbe', 0.05, 0.05, 1.2, [x, 0.6, z], { c: 0xff5a2a }); const pf = P.fertig(); o.scene.add(pf);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [4.6, 1.0, 6.6], [3.4, 0.75, 9.6], 48], [tL + 0.4, [4.0, 1.05, 6.3], [2.9, 0.75, 9.6], 47], [tU, [2.6, 4.2, -1.5], [0.6, 2.0, 12], 52], [S.bis, [0.8, 7.2, -7.6], [0.2, 2.5, 13], 54]], t, { wackeln: 0.006 });
    B.forEach(({ g, t0, dau }) => g.userData.auf(weich(t0, t0 + dau, t))); pf.visible = t > tA - 0.3;
    const lauf = t > tA - 0.2, x = lauf ? 6.0 - 5.2 * (t - tA + 0.2) : 3.6 - 0.45 * (t - S.ab), zurueck = x < -7;
    m.g.position.set(zurueck ? -7 + 0 : x, 0.05, lauf ? 8.75 : 9.8); m.zeige(lauf ? { haltung: zurueck ? 'jubelt' : 'rennt', nach: zurueck ? cam : Math.PI, laufphase: x / 1.5, gesicht: 'gierig' } : { haltung: 'schleicht', richtung: 1, nach: [x - 1.2, 0.8, 7.6], laufphase: x / 0.9, neigung: 0.25, haelt: { r: lupe }, arme: { l: 'inhueften' }, hand: { r: [0.36, 0.86] }, gesicht: { augen: 'weit', brauen: 'skeptisch', mund: 'schief' } }, cam, t);
    d.g.position.set(2.1, 0.05, 9.5); d.g.rotation.y = VORN; d.zeige({ schuld: 0.7, blick: [-0.8, 0.5] }, t); o.fokus = new V(1, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 3: Beweisfotos ----------
const BILD = [(c, w, h) => { c.fillStyle = '#bfe6ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c99a62'; c.fillRect(0, h * 0.76, w, h * 0.24); c.strokeStyle = '#1c1320'; c.lineWidth = 9; c.lineJoin = 'round'; c.save(); c.translate(w * 0.47, h * 0.86); c.rotate(-0.12); c.fillStyle = '#3f7fe0'; c.beginPath(); c.moveTo(-w * 0.09, 0); c.bezierCurveTo(-w * 0.27, -h * 0.2, -w * 0.2, -h * 0.42, -w * 0.09, -h * 0.5); c.lineTo(-w * 0.04, -h * 0.4); c.lineTo(w * 0.02, -h * 0.52); c.lineTo(w * 0.05, -h * 0.36); c.lineTo(w * 0.13, -h * 0.4); c.bezierCurveTo(w * 0.22, -h * 0.3, w * 0.22, -h * 0.14, w * 0.09, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.beginPath(); c.moveTo(-w * 0.18, -h * 0.2); c.lineTo(w * 0.16, -h * 0.2); c.stroke(); c.strokeStyle = '#1c1320'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.02, -h * 0.5); c.lineTo(-w * 0.03, -h * 0.3); c.lineTo(w * 0.04, -h * 0.2); c.lineTo(0, -h * 0.08); c.stroke(); c.restore(); c.lineWidth = 8; for (const [x, y, a, f] of [[0.76, 0.86, 0.3, '#3f7fe0'], [0.17, 0.88, 1.4, '#3f7fe0'], [0.88, 0.8, 2.2, '#3f7fe0']]) { c.save(); c.translate(x * w, y * h); c.rotate(a); c.fillStyle = f; c.beginPath(); c.moveTo(-w * 0.05, h * 0.03); c.lineTo(0, -h * 0.07); c.lineTo(w * 0.06, h * 0.04); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.strokeStyle = '#2f9a42'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.6, h * 0.9); c.lineTo(w * 0.8, h * 0.62); c.stroke(); c.fillStyle = '#ff5f8a'; c.strokeStyle = '#1c1320'; c.lineWidth = 6; c.beginPath(); c.arc(w * 0.82, h * 0.58, h * 0.08, 0, 7); c.fill(); c.stroke(); },
  (c, w, h) => { c.fillStyle = '#d8dce6'; c.fillRect(0, 0, w, h); c.fillStyle = '#6e7486'; c.fillRect(0, h * 0.76, w, h * 0.24); c.strokeStyle = '#1c1320'; c.lineWidth = 9; c.fillStyle = '#e5432f'; c.fillRect(-10, h * 0.1, w * 1.1, h * 0.3); c.strokeRect(-10, h * 0.1, w * 1.1, h * 0.3); c.fillStyle = '#26242e'; c.beginPath(); c.ellipse(w / 2, h * 0.6, w * 0.27, h * 0.25, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(w / 2, h * 0.8, w * 0.36, h * 0.08, 0, 0, 7); c.fill(); c.fillStyle = '#c8ced8'; c.beginPath(); c.arc(w / 2, h * 0.58, h * 0.13, 0, 7); c.fill(); c.stroke(); },
  (c, w, h) => { c.fillStyle = '#1d2f66'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) c.fillRect(((i * 37) % 100) / 100 * w, ((i * 23) % 40) / 100 * h, 5, 5); c.strokeStyle = '#1c1320'; c.lineWidth = 8; c.fillStyle = '#eef8ff'; c.beginPath(); c.moveTo(w * 0.02, h * 0.72); c.lineTo(w * 0.14, h * 0.36); c.lineTo(w * 0.28, h * 0.72); c.fill(); c.stroke(); c.save(); c.translate(w * 0.6, h * 0.62); c.rotate(-0.55); c.fillStyle = '#26242e'; c.beginPath(); c.moveTo(-w * 0.36, -h * 0.04); c.lineTo(w * 0.34, -h * 0.04); c.lineTo(w * 0.28, h * 0.14); c.lineTo(-w * 0.32, h * 0.14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-w * 0.24, -h * 0.13, w * 0.46, h * 0.09); c.strokeRect(-w * 0.24, -h * 0.13, w * 0.46, h * 0.09); c.fillStyle = '#ff9a2a'; for (let i = 0; i < 4; i++) { c.fillRect(-w * 0.19 + i * w * 0.1, -h * 0.33, w * 0.055, h * 0.2); c.strokeRect(-w * 0.19 + i * w * 0.1, -h * 0.33, w * 0.055, h * 0.2); } c.restore(); c.fillStyle = '#2f6fd0'; c.fillRect(0, h * 0.72, w, h * 0.3); c.beginPath(); c.moveTo(0, h * 0.72); c.lineTo(w, h * 0.72); c.stroke(); }];
const fotos = (plan) => ({ id: 'fotos', ab: plan.an('Er zeigt') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(48); welt(o);
  const m = new Figur(LOOKS.dale, { licht: li }), d = H.dackel(o.W); o.scene.add(m.g, d.g); m.g.position.set(4.35, 0.05, 10.0); d.g.position.set(2.85, 0.05, 9.5); d.g.rotation.y = VORN - 0.15;
  const F = BILD.map((f) => { const b = H.malflaeche(1.05, 0.8, (c, w, h) => { f(c, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 44; c.strokeRect(0, 0, w, h); c.strokeStyle = '#1c1320'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); }, { leucht: 0.35 }); b.userData.male(1); o.scene.add(b); return b; }), T = [plan.an('Er zeigt') + 0.5, plan.an('Der platte') - 0.05, plan.an('Der Untergang') - 0.05], G = [plan.an('schuldiger'), plan.an('schuldiger', 2), plan.an('sehr schuldiger')];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [4.3, 1.6, 4.4], [3.65, 1.15, 10], 48], [T[1], [3.9, 1.5, 4.5], [3.6, 1.1, 10], 47], [T[2], [3.5, 1.4, 4.7], [3.5, 1.05, 10], 47], [G[2], [3.2, 1.2, 4.9], [3.4, 1.0, 10], 46], [S.bis, [2.9, 1.1, 5.2], [3.3, 0.95, 10], 45]], t, { wackeln: 0.006 });
    const i = t < T[1] ? 0 : t < T[2] ? 1 : 2, u = H.feder((t - T[i]) / 0.5); const re = new V().setFromMatrixColumn(cam.matrixWorld, 0), mitte = new V(3.75, 1.5, 9.3); F.forEach((b, k) => { b.visible = k === i && t > T[i]; b.position.copy(mitte); b.quaternion.copy(cam.quaternion); b.rotateZ(0.05 * Math.sin(t * 2 + k)); b.scale.setScalar(0.85 * Math.max(0.05, u)); });
    const sch = 0.3 + 0.25 * weich(G[0], G[0] + 0.25, t) + 0.2 * weich(G[1], G[1] + 0.25, t) + 0.35 * weich(G[2], G[2] + 0.3, t); d.zeige({ schuld: sch, liegt: weich(G[2], G[2] + 0.4, t), blick: [-0.5 + 0.7 * weich(G[i], G[i] + 0.2, t), 0.6], kopf: 0.1 }, t);
    const gr = mitte.clone().addScaledVector(re, -0.42); m.zeige({ haltung: 'steht', nach: d.g, arme: { l: 'inhueften' }, hand: { r: { ziel: gr.setY(1.35), vor: true } }, gesicht: t > G[i] ? 'dreist' : 'misstrauisch' }, cam, t); o.fokus = new V(3.4, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 4: Polizei, dann die Nachbarin, dann das Hundegesicht, dann hinauf zur Kamera ueber der Tuer ----------
const garten = (plan) => ({ id: 'garten', ab: plan.an('Bald steht') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o);
  const m = new Figur(LOOKS.dale, { licht: li }), c = new Figur(LOOKS.polizist, { licht: li }), a = new Figur(OMA, { licht: li }), d = H.dackel(o.W), pw = new Fahrzeug('polizei', { schild: 'WUFF 1' }), tk = H.tuerkamera(o.W); o.scene.add(m.g, c.g, a.g, d.g, pw.g, tk); tk.position.set(1.55, 2.6, 18.5); tk.scale.setScalar(1.5); pw.g.position.set(-1.6, 0.05, 12.0); pw.g.rotation.y = 2.5; m.g.position.set(2.2, 0.05, 10.3); d.g.position.set(3.35, 0.05, 9.5); d.g.rotation.y = VORN;
  const t1 = plan.an('Hat er'), t2 = plan.an('Er hat'), tO = plan.an('Da kommt'), tL = plan.an('lächelt'), tW = plan.an('Und sofort'), t3 = plan.an('Jetzt schimpfen'), t4 = plan.an('Er schimpft'), t5 = plan.an('Und der Hund', 2), tD = plan.an('Denn dieser'), t6 = plan.an('Und wer'), tZ = plan.an('Sie zeigt');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    pw.zeige({ blaulicht: true, licht: 1 }, t); tk.userData.led.visible = (t * 2) % 1 < 0.6;
    fliege(cam, [[S.ab, [1.0, 2.1, 4.4], [2.2, 1.2, 10.6], 52], [t1, [2.8, 1.7, 3.9], [3.35, 1.15, 10], 49], [t2 + 0.6, [3.2, 1.65, 4.0], [3.35, 1.1, 10], 48], [tO + 0.8, [3.7, 1.55, 4.4], [3.8, 1.05, 10], 48], [tW, [3.8, 1.35, 4.9], [3.75, 0.95, 10], 47], [t3 + 0.5, [3.5, 1.45, 4.0], [3.45, 1.05, 10], 48], [t5, [3.2, 1.3, 5.0], [3.1, 0.95, 10], 47], [tD + 0.5, [3.35, 0.95, 7.0], [3.33, 0.62, 9.6], 45], [t6 - 0.5, [3.3, 0.9, 7.2], [3.33, 0.62, 9.6], 44], [t6 + 0.5, [3.2, 1.6, 4.3], [3.4, 1.15, 10], 48], [tZ + 0.2, [3.2, 2.0, 5.0], [2.9, 1.6, 12], 48], [tZ + 1.0, [3.1, 2.75, 9.6], [2.0, 2.4, 18.5], 48], [S.bis - 0.4, [2.2, 2.05, 14.7], [1.6, 2.5, 18.5], 45], [S.bis, [2.0, 2.0, 15.4], [1.56, 2.56, 18.5], 42]], t, { wackeln: 0.006 });
    const da = t > tO - 0.3, ax = 8.4 - 3.75 * weich(tO - 0.3, tL - 0.1, t), am = t > tL - 0.1; a.g.visible = da; a.g.position.set(ax, 0.05, 9.7);
    const w = weich(tW - 0.1, tW + 0.2, t) * (1 - weich(t4 - 0.05, t4 + 0.2, t)) + weich(t6 - 0.1, t6 + 0.3, t), sch = klemm(1 - w) * (t < tO ? 0.9 : 0.9 - 0.35 * weich(tL, tL + 0.6, t) * (1 - weich(t4, t4 + 0.2, t)));
    d.zeige({ schuld: sch, wedel: w, blick: [t > tL && t < t4 ? -0.8 : t > t4 && t < tD ? 0.8 : 0.35 * Math.sin(t * 2), 0.5], kopf: t > tL && t < t4 ? 0.4 : 0 }, t);
    a.zeige({ ...(am ? { haltung: t > tZ ? 'steht' : 'steht', neigung: t < t3 ? 0.12 : 0 } : { haltung: 'geht', laufphase: ax / 0.9 }), nach: am ? (t > tZ ? [1.5, 2.9, 18] : t < t3 ? d.g : m.g) : [0, 1, 9.7], ...(t > tZ - 0.05 ? { hand: { r: { ziel: new V(4.0, 2.0, 11.2), form: 'finger' } }, arme: { l: 'inhueften' } } : { arme: { l: 'aufbauch', r: 'aufbauch' } }), gesicht: t > tL ? 'freude' : { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, sprechen: redet(plan, t, t3, plan.ende('mal')) }, cam, t);
    const co = t > tO + 0.2 ? 5.6 : 4.55; c.g.position.set(4.55 + 1.0 * weich(tO - 0.6, tO + 0.2, t), 0.05, 10.2 + 1.3 * weich(tO - 0.6, tO + 0.2, t)); c.zeige({ haltung: 'steht', nach: t < t2 - 0.2 && t > t1 - 0.2 ? m.g : t < tO ? d.g : cam, haelt: { l: 'notizblock' }, arme: { l: 'haelt', r: 'haengt' }, gesicht: t < tW ? 'streng' : 'staunt', sprechen: redet(plan, t, t1, plan.ende('Anwalt')) }, cam, t);
    const sf = t > t4 - 0.05 && t < tD - 0.1; m.zeige({ haltung: 'steht', nach: sf || (t > t2 + 0.6 && t < tO) ? d.g : t > tZ + 0.2 ? [1.5, 2.9, 18] : t > tO ? (t > t6 - 0.2 ? a.g : a.g) : c.g, arme: sf ? { l: 'inhueften', r: 'drehtfinger' } : t > t2 && t < tO ? { l: 'inhueften', r: 'zeigt' } : t > t6 - 0.2 ? 'schultert' : 'verschraenkt', stoss: sf ? 0.2 * Math.sin(t * 26) : 0, roetung: sf ? 0.8 : 0, gesicht: sf ? 'zorn' : t > tW && t < t4 ? 'staunt' : t > t6 - 0.2 ? 'staunt' : 'dreist', sprechen: Math.max(redet(plan, t, t2, plan.ende('gestanden')), redet(plan, t, t6, plan.ende('meine Torte')), sf && t < t5 ? 0.5 + 0.5 * Math.sin(t * 22) : 0) }, cam, t);
    o.fokus = t > tZ + 0.8 ? new V(2, 0, 16) : new V(3, 0, 10); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [torte(plan), ermittelt(plan), fotos(plan), garten(plan)];
