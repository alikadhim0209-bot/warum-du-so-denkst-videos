// Folge "freund", Teil 1: zwei Busse, die Frage, der Umzug, Tomaten, die schlaflose Nacht, die Studie
import { Kamera } from './folge.js';
import { effekt } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './freund_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE, SIE, SITZT } from './freund_hilfe.js';
const MILD = { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, TRAURIG = { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, RUHE = { wackeln: 0.006 };
// ---------- die hundert Freunde kommen ----------
const kommen = (plan) => ({ id: 'kommen', ab: 0, bau(R, plan, S) {
  const st = 'tag', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(34);
  const bus = [new Fahrzeug('bus', { linie: 'FREUNDE', schild: 'KUMPEL 1' }), new Fahrzeug('bus', { linie: 'FREUNDE', schild: 'KUMPEL 2' })], h = new Figur(LOOKS.dale, { licht: li }), F = H.leute(o, li, 38), A = [0, 1, 2, 3, 4].map(() => H.anstecker(o)); bus.forEach((b) => o.scene.add(b.g)); o.scene.add(h.g);
  const t2 = plan.an('in zwei') - 0.4, tN = plan.an('Auf jedem');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    bus.forEach((b, i) => { const x = 3.4 - i * 13 - 9.5 * (1 - klemm(t / 1.7)) ** 2; b.g.position.set(x, 0, 2.3); b.zeige({ strecke: x, tuerFR: 0, bremslicht: t > 1.4 ? 1 : 0, blinker: 'warn' }, t); });
    fliege(cam, [[0, [13.0, 2.4, 9.3], [0, 1.6, 6.8], 38], [t2, [12.6, 2.1, 9.4], [1, 1.4, 8.0], 36], [tN, [9.9, 1.65, 9.7], [3, 1.25, 9.0], 33], [S.bis, [8.3, 1.45, 9.6], [2.5, 1.15, 9.2], 31]], t, RUHE);
    h.g.position.set(5.6, 0.05, 10.9); h.zeige({ haltung: t < t2 ? 'winkt' : 'jubelt', nach: t < tN ? [6, 1, 3] : cam, gesicht: 'freude' }, cam, t);
    F.forEach((f, i) => { const r = Math.floor(i / 5), s = i % 5, u = klemm((t - 1.5 - r * 0.16 - s * 0.05) / 3.2), zx = 4.3 - r * 1.35 - (s % 2) * 0.4, zz = 7.4 + s * 0.98, x = zx - 1.5 * (1 - u), z = 3.8 + (zz - 3.8) * u; const da = t > 1.5 + r * 0.12; f.g.position.set(x, da ? (z > 5 ? 0.05 : 0) : -9, z); f.zeige(u < 1 ? { haltung: 'geht', nach: [zx + 2, 1, zz + 1], laufphase: z / 0.9, gesicht: 'freude' } : { haltung: ['winkt', 'jubelt', 'klatscht', 'steht', 'daumen'][(i * 3) % 5], nach: cam, gesicht: 'freude' }, cam, t); if (r === 0) A[s].zeige(f, cam, weich(tN - 0.3, tN + 0.2, t)); });
    o.fokus = new V(3, 0, 8); o.zeige(t, cam);
  } };
} });
// ---------- um neun fahren sie wieder ----------
const gehen = (plan) => ({ id: 'gehen', ab: plan.an('Um neun') - 0.06, rein: { art: 'blende', dauer: 0.5 }, bau(R, plan, S) {
  const st = 'sonnenuntergang', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(36), bus = [0, 1].map((i) => new Fahrzeug('bus', { linie: 'FEIERABEND', schild: 'KUMPEL ' + i })), h = new Figur(LOOKS.dale, { licht: li }), be = H.becher(o.W, 50); bus.forEach((b) => o.scene.add(b.g)); o.scene.add(h.g, be); h.g.position.set(5.2, 0.05, 8.6);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = t - S.ab; bus.forEach((b, i) => { const x = 4 - i * 13 - 1.6 * s * s - 1.5 * s; b.g.position.set(x, 0, -2.2); b.g.rotation.y = Math.PI; b.zeige({ strecke: -x, licht: 1 }, t); });
    fliege(cam, [[S.ab, [11.5, 2.0, 9.6], [2, 1.5, 6.2], 37], [S.bis, [10.2, 1.8, 9.9], [1, 1.35, 6.8], 34]], t, RUHE);
    h.zeige({ haltung: t < plan.an('Die Stunde') ? 'winkt' : 'steht', nach: t < plan.an('Die Stunde') ? [-6, 1.2, 2] : cam, gesicht: t < plan.an('Die Stunde') ? 'freude' : TRAURIG }, cam, t); o.fokus = new V(3, 0, 7); o.zeige(t, cam);
  } };
} });
// ---------- die Zaehltafel ----------
const frage = (plan) => ({ id: 'frage', ab: plan.an('Wie wird') - 0.06, rein: { art: 'blende', dauer: 0.4 }, bau(R, plan, S) {
  const st = 'tag', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(36), a = new Figur(LOOKS.dale, { licht: li }), b = new Figur(LOOKS.nachbar4, { licht: li }), z = H.zaehler(o, 1.0, 14.2, 5.4); o.scene.add(a.g, b.g); const tJ = plan.an('Jemand'), tZ = plan.an('Und die Zahl');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = klemm((t - S.ab) / (tJ - S.ab)), ax = 5.6 - 3.6 * u, bx = -3.6 + 3.6 * u; a.g.position.set(ax, 0.05, 7.0); b.g.position.set(bx, 0.05, 7.0);
    fliege(cam, [[S.ab, [1.0, 1.7, -1.4], [1.0, 1.3, 7], 34], [tJ - 0.2, [1.0, 1.7, 0.2], [1.0, 1.4, 7], 33], [tJ + 1.3, [1.0, 3.4, -2.6], [1.0, 4.4, 14], 40], [S.bis, [1.0, 4.6, 1.0], [1.0, 5.9, 14], 36]], t, RUHE);
    const k = t > tZ ? 1 : Math.floor(3 + 40 * klemm(t - tJ) + 97 * Math.max(0, t - tJ - 0.6) * 2) % 400 + 2; z.setze(t < tJ ? 2 : k); z.g.position.y = -9 * (1 - H.feder((t - tJ + 0.1) / 0.9)); z.g.visible = t > tJ - 0.1;
    for (const [f, x, g] of [[a, bx, b], [b, ax, a]]) f.zeige(u < 1 ? { haltung: 'geht', nach: f === a ? Math.PI : 0, laufphase: ax / 0.9, gesicht: MILD, schaut: u > 0.5 ? g.g : undefined } : { haltung: 'steht', nach: t > tJ + 0.4 ? z.g : g.g, gesicht: t > tJ + 0.4 ? 'staunt' : 'nervoes' }, cam, t); o.fokus = new V(1, 0, 9); o.zeige(t, cam);
  } };
} });
// ---------- Umzug ----------
const umzug = (plan) => ({ id: 'umzug', ab: plan.an('Drei Wochen') - 0.06, rein: { art: 'blende', dauer: 0.5 }, bau(R, plan, S) {
  const st = 'morgen', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(34), h = new Figur(LOOKS.dale, { licht: li }), lw = new Fahrzeug('lieferwagen', { farbe: 0xffc21e, schild: 'UMZUG 1' }), K = Array.from({ length: 6 }, () => H.karton(o.W)), L = [[4.4, 0, 11], [4.4, 0.45, 11], [5.1, 0, 11.4], [3.7, 0, 11.6]].map((p) => { const k = H.karton(o.W); k.position.set(p[0], 0.05 + p[1], p[2]); o.scene.add(k); return k; }); o.scene.add(h.g, lw.g, ...K); lw.g.position.set(-3.4, 0.03, 9.6); lw.g.rotation.y = 1.5708;
  const tH = plan.an('Neues Haus'), tB = plan.an('neuer Briefkasten'), tN = plan.an('Nur klingeln');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    lw.zeige({ kofferraum: 1 }, t); const tC = tN - 0.45, u = klemm((t - S.ab) / (tN - 0.2 - S.ab)), x = -1.8 + 4.5 * Math.min(u, (tC - S.ab) / (tN - 0.2 - S.ab)), faellt = t > tC, xC = -1.8 + 4.5 * (tC - S.ab) / (tN - 0.2 - S.ab);
    fliege(cam, [[S.ab, [-2.6, 2.4, -0.6], [-1.6, 1.5, 10], 38], [tH, [0.2, 1.9, 1.2], [-0.2, 1.35, 10], 36], [tB, [2.2, 1.8, 2.4], [1.6, 1.25, 10], 34], [tN + 0.2, [2.8, 1.7, 4.0], [2.9, 1.1, 10.2], 32], [S.bis, [3.0, 1.6, 5.4], [2.9, 1.0, 10.2], 30]], t, RUHE);
    const tS = tN + 0.3, sitzt = t > tS, gz = weich(tC + 0.35, tS, t); h.g.position.set(x + (2.7 - x) * gz, 0.05, 10.0 + 0.4 * weich(tS, tS + 0.25, t)); h.zeige(faellt && !sitzt ? { haltung: 'steht', nach: [xC + 1, 1.2, 8.6], arme: 'fassungslos', gesicht: 'schreck' } : sitzt ? { ...SITZT, sitzhoehe: 0.46 + 0.3 * (1 - weich(tS, tS + 0.3, t)), nach: t > tN + 0.9 ? cam : [1.55, 1.4, 18], arme: { l: 'schoss', r: 'schoss' }, gesicht: t > tN + 0.9 ? TRAURIG : MILD } : { haltung: 'geht', nach: 0, laufphase: x / 0.9, hand: { l: [-0.2, 0.85], r: [0.24, 0.85] }, gesicht: 'freude', neigung: -0.05 }, cam, t);
    K.forEach((k, i) => { if (faellt) { const Z = [[2.7, 10.55, 0], [1.75, 11.2, 0.5], [3.5, 10.9, -0.4], [2.0, 12.1, 0.9], [4.3, 12.2, 1.3], [1.0, 11.9, -0.8]][i], y0 = 0.9 + i * 0.37, a0 = t - tC - 0.03 * i, T = Math.sqrt(2 * (y0 - 0.05) / 9.81), q = klemm(a0 / T), a1 = a0 - T, T1 = 0.17, y1 = a1 > 0 && a1 < T1 ? 4.905 * a1 * (T1 - a1) : 0, s = Math.max(0, a0), r = q < 1 ? q : 1; k.position.set(xC + 0.3 + (Z[0] - xC - 0.3) * r, a0 < T ? y0 - 4.905 * s * s : 0.05 + y1, 9.85 + (Z[1] - 9.85) * r); k.rotation.set(0, 0.1 * Math.sin(i * 3) * (1 - r) + Z[2] * r, i ? Math.sin(Math.PI * r) * 0.5 * (i % 2 ? 1 : -1) : 0); k.scale.setScalar(0.82 + 0.18 * r); } else { k.position.set(x + 0.3 + 0.05 * i * Math.sin(t * 5), 0.9 + i * 0.37, 9.85); k.scale.setScalar(0.82); k.rotation.y = 0.1 * Math.sin(i * 3); } }); o.fokus = new V(1, 0, 10); o.zeige(t, cam);
  } };
} });
// ---------- Tomaten ----------
const tomaten = (plan) => ({ id: 'tomaten', ab: plan.an('Am ersten Abend') - 0.06, rein: { art: 'blende', dauer: 0.5 }, bau(R, plan, S) {
  const st = 'nachmittag', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(33), h = new Figur(LOOKS.dale, { licht: li }), s = new Figur(SIE, { licht: li }), b = H.tomaten(o.W, 5), b2 = H.tomaten(o.W, 5); b.position.set(-8.9, 0.05, 9.6); b2.position.set(-10.0, 0.05, 9.4); o.scene.add(h.g, s.g, b, b2); const tT = plan.an('Über Tomaten'), tD = plan.an('Dann kann');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = weich(S.ab, S.ab + 1.7, t), x = -4.2 - 1.5 * u; h.g.position.set(x, 0.05, 9.4); s.g.position.set(-7.5, 0.05, 9.4);
    fliege(cam, [[S.ab, [-4.2, 2.1, 0.8], [-6.6, 1.3, 9.8], 38], [tT - 0.4, [-5.4, 1.9, 3.4], [-6.9, 1.12, 9.6], 33], [S.bis, [-5.6, 1.75, 4.8], [-6.9, 1.12, 9.6], 31]], t, RUHE);
    const red = (k) => t > S.ab + 1.6 && t < tD - 0.2 && Math.floor((t - S.ab) / 1.1) % 2 === k ? 0.5 + 0.5 * Math.sin(t * 19) : 0;
    h.zeige({ ...(u < 1 ? { haltung: 'geht', laufphase: x / 0.9 } : { haltung: 'steht' }), nach: s.g, arme: u < 1 ? undefined : t > tT ? { l: 'inhueften', r: 'haeltauf' } : 'haengt', gesicht: t > tT ? 'freude' : 'nervoes', schweiss: 0.4, sprechen: red(0) }, cam, t); s.zeige({ haltung: 'steht', nach: h.g, arme: { l: 'inhueften', r: t > tT - 0.6 ? 'haeltauf' : 'haengt' }, haelt: { r: t > tT - 0.6 ? tomate : null }, gesicht: 'freude', sprechen: red(1) }, cam, t); o.fokus = new V(-6.5, 0, 9.5); o.zeige(t, cam);
  } };
} });
const tomate = (c) => { c.lineWidth = 2; c.strokeStyle = '#1c1320'; c.fillStyle = '#e5301f'; c.beginPath(); c.arc(0, -6, 7, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#2f8a34'; c.lineWidth = 2.6; for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(0, -12); c.lineTo(x, -15.5); c.stroke(); } };
// ---------- beide sitzen wach auf ihren Stufen ----------
const wach = (plan) => ({ id: 'wach', ab: plan.an('Dann kann') - 0.06, rein: { art: 'blende', dauer: 0.5 }, bau(R, plan, S) {
  const st = 'nacht', o = H.ort(R, st, { d: 0.2 }), li = licht(o, st), cam = new Kamera(33), B = (l, f) => variante(l, { kleidung: 'bademantel', farbe: f, muster: null, aermel: f }), h = new Figur(B(LOOKS.dale, '#5f86e0'), { licht: li }), s = new Figur(B(SIE, '#f09ab8'), { licht: li }); o.scene.add(h.g, s.g); h.g.position.set(2.7, 0.05, 13.4); s.g.position.set(-9.3, 0.05, 13.4); for (const x of [2.7, -9.3]) { H.stuhl(o, x, 13.48); o.licht([x + 0.4, 3.0, 11.6], { farbe: 0xffe0b0, k: 15, weite: 8 }); }
  const t1 = plan.an('Warum habe'), tO = plan.an('mein Onkel'), tV = plan.an('Sie hält'), tD = plan.an('Drüben sitzt'), t2 = plan.an('Warum habe', 2), tL = plan.an('Er hält');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [3.6, 2.4, 5.6], [2.6, 1.35, 13.4], 36], [t1, [3.0, 1.6, 8.2], [2.7, 1.1, 13.4], 32], [tV + 0.6, [2.7, 1.45, 9.2], [2.7, 1.12, 13.4], 30], [tD - 0.25, [2.5, 1.5, 9.0], [2.5, 1.15, 13.4], 31], [tD + 1.0, [-6.4, 2.0, 6.6], [-7.6, 1.3, 13.4], 36], [t2, [-9.0, 1.6, 8.2], [-9.3, 1.1, 13.4], 32], [S.bis, [-9.3, 1.45, 9.2], [-9.3, 1.12, 13.4], 30]], t, RUHE);
    h.zeige({ ...SITZT, nach: cam, arme: t > tV ? 'haareraufen' : t > t1 ? { l: 'schoss', r: 'haeltauf' } : { l: 'schoss', r: 'schoss' }, gesicht: t > tV ? 'panik' : t > t1 ? TRAURIG : { augen: 'weit', brauen: 'traurig', mund: 'klein' }, sprechen: redet(plan, t, t1, plan.ende('für verrückt')) }, cam, t); s.zeige({ ...SITZT, nach: cam, arme: t > tL ? 'haareraufen' : t > t2 ? { l: 'schoss', r: 'haeltauf' } : { l: 'schoss', r: 'schoss' }, gesicht: t > tL ? 'panik' : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, sprechen: redet(plan, t, t2, plan.ende('für langweilig')) }, cam, t); o.fokus = new V(t < tD + 0.4 ? 2.7 : -9.3, 0, 13); o.zeige(t, cam);
  } };
} });
// ---------- Studie: was er denkt, was stimmt ----------
const studie = (plan) => ({ id: 'studie', ab: plan.an('Das passiert') - 0.06, rein: { art: 'blende', dauer: 0.45 }, bau(R, plan, S) {
  const st = 'tag', o = H.ort(R, st), li = licht(o, st), cam = new Kamera(34), P = [[4.6, LOOKS.nachbar2], [2.2, LOOKS.passant3]].map(([x, l]) => { const f = new Figur(l, { licht: li }); f.g.position.set(x, 0.05, 9.0); o.scene.add(f.g); H.stuhl(o, x, 9.08, 0, 0xffc21e); return f; }), d = new Figur(LOOKS.doktor, { licht: li }); d.g.position.set(3.4, 0.05, 10.4); o.scene.add(d.g);
  const S1 = [6.1, 0.7].map((x) => { const a = H.balken(o.W, 0xe5432f), b = H.balken(o.W, 0x2fa35a); a.position.set(x + 0.36, 0.05, 9.6); b.position.set(x - 0.36, 0.05, 9.6); o.scene.add(a, b); const pa = H.plakat(0.66, 0.3, [['DENKT', 0.52, 0.62, '#fff']], { grund: '#e5432f' }), pb = H.plakat(0.66, 0.3, [['STIMMT', 0.52, 0.62, '#fff']], { grund: '#2fa35a' }); o.scene.add(pa, pb); return { a, b, pa, pb, x }; });
  const tF = plan.an('Forscher ließen'), tB = plan.an('und fragten'), tN = plan.an('Im Schnitt'), tM = plan.an('Der andere mochte');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [3.4, 3.2, -2.4], [3.4, 1.5, 9.6], 38], [tF, [3.4, 1.9, 1.0], [3.4, 1.15, 9.4], 33], [tN, [3.6, 1.8, 0.8], [3.4, 1.3, 9.4], 36], [tM, [3.2, 1.9, 0.6], [3.4, 1.45, 9.4], 37], [S.bis, [3.0, 1.9, 1.4], [3.4, 1.45, 9.4], 36]], t, RUHE);
    const u = 0.75 * H.feder((t - tN - 0.6) / 0.8), v = 1.95 * H.feder((t - tM - 0.3) / 0.9); for (const q of S1) { q.a.scale.y = Math.max(0.01, u); q.b.scale.y = Math.max(0.01, v); q.a.visible = u > 0.02; q.b.visible = v > 0.02; for (const [p, dx, y, on] of [[q.pa, 0.36, u, u > 0.02], [q.pb, -0.36, v, v > 0.02]]) { p.visible = on; p.position.set(q.x + dx, y + 0.24, 9.55); p.quaternion.copy(cam.quaternion); } }
    const red = (k) => t > tF && t < tB && Math.floor((t - tF) / 0.8) % 2 === k ? 0.5 + 0.5 * Math.sin(t * 20) : 0;
    P.forEach((f, i) => f.zeige({ ...SITZT, nach: t < tB ? P[1 - i].g : t > tM + 0.4 ? P[1 - i].g : cam, arme: { l: 'schoss', r: red(i) ? 'haeltauf' : 'schoss' }, gesicht: t > tM + 0.4 ? 'freude' : t > tB ? 'nervoes' : MILD, sprechen: red(i) }, cam, t)); d.zeige({ haltung: 'steht', nach: t > tB && t < tN ? P[Math.floor(t * 0.9) % 2].g : cam, haelt: { l: 'klemmbrett' }, arme: { l: 'haelt', r: 'schreibt' }, gesicht: MILD }, cam, t); o.fokus = new V(3.4, 0, 9); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [kommen(plan), gehen(plan), frage(plan), umzug(plan), tomaten(plan), wach(plan), studie(plan)];
