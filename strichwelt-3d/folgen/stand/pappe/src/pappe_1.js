// Saetze 1 und 2: Haken mit Kameratrick, Zeitraffer am Fahrradstaender
import * as H from './pappe_hilfe.js';
import { THREE, V, PI, klemm, weich, misch, stoss } from './pappe_hilfe.js';
import { bahnhof, SX, SZ, FARBEN } from './pappe_bahnhof.js';
import { Rad, Radler, Schneider } from './pappe_rad.js';
let AB = null;
// gemeinsame Abendbuehne fuer Haken, Ecke, Sturz
export function abend(R) {
  if (AB) return AB; const o = bahnhof(R, { stimmung: 'pappabend', sonne: [-14, 6.2, 3.2], raeder: 7 }), cam = new H.Kamera(46); o.fokus = new V(1, 0, -0.5);
  const s = (AB = { o, cam, scene: o.scene, look: o.look, ede: new H.Figur(H.EDE, { licht: o.li }), pm: new H.Pappmann(H.POLIZIST, { licht: o.li }), sch: new Schneider(o.W) }); s.pm.g.rotation.y = PI / 2; o.scene.add(s.ede.g, s.pm.g, s.sch.g);
  s.ruhe = () => { s.sch.g.visible = false; s.pm.g.visible = true; s.pm.g.position.set(0, 0, 0); s.pm.g.rotation.set(0, PI / 2, 0); }; return s;
}
// Bolzenschneider faellt und bleibt liegen: s Sekunden seit dem Loslassen
export function fallen(g, von, s, v = [0.3, 0.4, 0.3], dreh = 5) { const y0 = von[1], b = 0.06, T = (v[1] + Math.sqrt(v[1] ** 2 + 19.62 * (y0 - b))) / 9.81, t = Math.min(s, T), n = Math.max(0, s - T), h = n < 0.24 ? 1.15 * n - 4.9 * n * n : 0, r = t + 0.25 * (1 - Math.exp(-n * 7)); g.position.set(von[0] + v[0] * r, Math.max(b, s < T ? y0 + v[1] * t - 4.905 * t * t : b + h), von[2] + v[2] * r); const u = klemm(s / T); g.rotation.set(PI / 2 * u, 0, 0.7 + (s < T ? dreh * u * 0.2 : dreh * 0.2), 'YXZ'); return T; }
export function teil(plan) {
  const a = (w, n) => plan.an(w, n), e = (w, n) => plan.ende(w, n), dabei = a('Dabei'), s1 = a('Am Bahnhof');
  const E0 = [1.16, 0, -0.8];
  return [{ id: 'haken', ab: 0, bau(R, p) {
    const s = abend(R), { o, cam, ede, pm } = s; return { scene: s.scene, look: s.look, cam, zeige(t) {
      s.ruhe(); const c1 = a('Er gesteht'), c2 = dabei - 0.06, pappe = a('Pappe');
      const um = (w, r, h) => [Math.cos(w * PI / 180) * r, h, Math.sin(w * PI / 180) * r];
      const sh = H.schnitte(cam, [
        [0, [[0, um(47, 3.95, 1.5), [0.6, 1.2, -0.38], 50], [0.45, um(51, 3.9, 1.48), [0.6, 1.2, -0.37], 50], [1.7, um(90, 3.5, 1.42), [0.6, 1.2, -0.3], 46], [c1, um(95, 3.35, 1.42), [0.6, 1.2, -0.3], 46]]],
        [c1, [[c1, [0.62, 1.5, 0.75], [1.2, 1.5, -0.86], 50], [c2, [0.72, 1.48, 0.5], [1.2, 1.5, -0.86], 48]]],
        [c2, [[c2, [1.5, 1.52, 0.35], [-0.02, 1.42, 0], 52], [pappe - 0.35, [1.05, 1.5, 1.15], [0, 1.4, 0], 50], [pappe + 0.25, [-0.02, 1.46, 1.55], [0, 1.4, 0], 47], [s1, [-0.08, 1.46, 1.5], [0, 1.4, 0], 46]]],
      ], t); void sh;
      ede.g.position.set(...E0); const los = 0.28, hoch = weich(0.02, 0.3, t), zt = 0.012 * Math.sin(t * 47), red = H.redet(p, t, c1, c2);
      ede.zeige({ haltung: 'steht', nach: pm.g, hand: { l: [-0.52 + zt, misch(0.95, 1.62, hoch)], r: [0.52 - zt, misch(0.95, 1.62, hoch)] }, handform: 'offen', gesicht: t < c1 ? { augen: 'weit', brauen: 'hoch', mund: 'schrei' } : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, sprechen: red, schweiss: 0.9, blinzeln: false, versatz: [zt * 0.5, 0], kopfneig: 0.03 * Math.sin(t * 31), koerper: t < c1 ? -0.55 : -0.3, gier: t < c1 ? -0.75 : -0.4 }, cam, t);
      s.sch.g.visible = true; fallen(s.sch.g, [1.5, 0.78, -0.5], Math.max(0, t - 0.03), [0.2, 0.6, 0.35]);
      const w = 0.012 * Math.sin(t * 2.2); pm.zeige({ bieg: 0.03 + w + 0.1 * stoss(t, pappe + 0.05, 0.9, 3), flatter: [0.02, t * 5] }); o.uhr.stelle(1122, t); o.zeige(t, cam);
    } }; }, ueber(x, t, B, H0) { if (t > 1.95) return; schrift(x, B, H0, ['ER MERKT', 'ES NICHT'], 0.125, klemm(t / 0.12) * 0.07 + 0.93, t > 1.8 ? klemm((1.95 - t) / 0.15) : 1); } },
  // ---------- Zeitraffer: die Staender leeren sich ----------
  { id: 'klau', ab: s1, bau(R, p) {
    const s = tag(R), { o, cam, ede, rl } = s, m = a('Meistens'), z = a('Zack'), ende = a('Ein echter'); return { scene: s.scene, look: s.look, cam, zeige(t) {
      s.ruhe(); const n = 4, D = (m - s1 - 0.15) / n, i = Math.floor((t - s1) / D); let x = 0, r, v, pose = { gesicht: 'dreist' }, k;
      if (t < m) { k = Math.min(n - 1, i); const q = t - s1 - k * D; for (let j = 0; j < 7; j++) o.raeder[j].g.visible = j > k || (j === k && q < 0.06); r = s.fahr[k]; const x0 = SX[k] + 0.2; x = x0 + 2.4 * q + 1.5 * q * q; r.g.position.set(x, 0, -0.75 + 0.5 * q); r.g.visible = ede.g.visible = rl.g.visible = q >= 0.03; r.zeige({ strecke: x }); o.uhr.stelle(480 + (t - s1) * 190, t * 60); o.mische('afternoon', 0.5 - 0.5 * Math.cos((t - s1) * 3.6)); pose.schaut = undefined; }
      else if (t < z) { for (let j = 0; j < 7; j++) o.raeder[j].g.visible = j > 3; r = s.fahr[5]; x = -6.5 + 3.6 * (t - m); r.g.position.set(x, 0, 1.0); r.zeige({ strecke: x, lenk: 0.05 * Math.sin(t * 5), lehn: 0.03 * Math.sin(t * 5) }); o.uhr.stelle(960, t * 10); pose = { gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, schaut: t > m + 0.35 ? cam : undefined, wind: -0.5 }; }
      else { for (let j = 0; j < 7; j++) o.raeder[j].g.visible = false; r = s.kind; x = -7.6 + 1.9 * (t - z) + 0.12 * Math.sin(t * 9); r.g.position.set(x, 0, 0.2); r.zeige({ strecke: x, lenk: 0.18 * Math.sin(t * 7), lehn: 0.07 * Math.sin(t * 7 + 1) }); o.uhr.stelle(1020, t * 10); pose = { gesicht: { augen: 'halb', brauen: 'frech', mund: 'schief' }, kopfneig: 0.05 * Math.sin(t * 7) }; }
      r.g.visible = r === s.fahr[k] ? r.g.visible : true; const mx = -7.93 + 1.9 * (t - z); H.schnitte(cam, [
        [s1, [[s1, [-6.6, 1.35, 3.6], [-4.6, 1.5, -2.2], 50], [m, [-3.9, 1.8, 4.4], [-3.9, 1.6, -2.2], 50]]],
        [m, [[m, [-4.4, 1.35, 2.9], [-6.1, 1.2, 1.0], 44], [z, [1.7, 1.5, 3.1], [-0.4, 1.22, 1.0], 44]]],
        [z, [[z, [mx + 0.9, 0.62, 3.2], [mx + 0.22, 1.0, 0.0], 48], [ende, [mx + 0.35, 0.72, 3.0], [mx + 0.16, 1.04, 0.0], 46]]]], t);
      rl.r = r; if (rl.g.visible = ede.g.visible = r.g.visible) rl.zeige(pose, cam, t); o.zeige(t, cam);
    } }; } },
  // ---------- echter Polizist, Tag und Nacht ----------
  { id: 'muede', ab: a('Ein echter'), bau(R, p) {
    const s = tag(R), { o, cam, koll } = s, t0 = a('Ein echter'), t1 = a('Viel'); return { scene: s.scene, look: s.look, cam, zeige(t) {
      s.ruhe(); const u = klemm((t - t0) / (t1 - t0)), n = weich(0.3, 0.8, u); o.mische('nacht', n); koll.g.visible = true; koll.g.position.set(-1.9, 0, 0.3); o.uhr.stelle(600 + 840 * u, t * 90);
      H.schnitte(cam, [[t0, [[t0, [-1.1, 1.5, 3.6], [-1.72, 1.55, 0], 46], [t1, [-1.5, 1.62, 2.7], [-1.72, 1.66, 0], 46]]]], t);
      const nick = 0.55 * weich(0.55, 0.8, u) - 0.5 * weich(0.86, 0.9, u), gae = weich(0.3, 0.38, u) * (1 - weich(0.5, 0.56, u)); koll.zeige({ haltung: 'steht', arme: { l: 'haengt' }, hand: { r: [0.36, 0.98] }, haelt: { r: { was: 'becher' } }, nick, neigung: nick * 0.25, blinzeln: false, kopfneig: nick * 0.3, licht: H.licht(o, { ton: H.mhex('#ffffff', '#b4bcf0', n) }), gesicht: u > 0.86 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : gae > 0.3 ? { augen: 'zu', brauen: 'hoch', mund: 'schrei' } : u > 0.62 ? { augen: 'zu', brauen: 'traurig', mund: 'o' } : 'muede' }, cam, t); o.zeige(t, cam);
    } }; } }];
}
let TAG = null;
function tag(R) {
  if (TAG) return TAG; const o = bahnhof(R, { stimmung: 'tag' }), cam = new H.Kamera(46), s = (TAG = { o, cam, scene: o.scene, look: o.look, ede: new H.Figur(H.EDE, { licht: o.li }), koll: new H.Figur(H.KOLLEGE, { licht: o.li }) });
  s.fahr = [0, 1, 2, 3, 5].reduce((A, i) => { const [farbe, art, korb] = FARBEN[i]; A[i] = new Rad(o.W, { farbe, art, korb: !!korb }); return A; }, {}); s.kind = new Rad(o.W, { farbe: 0xff4f9e, art: 'kind', mass: 0.56 }); s.rl = new Radler(s.ede, s.fahr[0]); s.raed = [...Object.values(s.fahr), s.kind]; o.scene.add(s.ede.g, s.koll.g, s.rl.g, ...s.raed.map((r) => r.g));
  s.ruhe = () => { for (const r of s.raed) r.g.visible = false; for (const r of o.raeder) r.g.visible = true; s.ede.g.visible = s.koll.g.visible = s.rl.g.visible = false; o.mische('tag', 0); }; return s;
}
export function schrift(x, B, H0, zeilen, oben, gr = 1, al = 1) { x.save(); x.globalAlpha = al; x.textAlign = 'center'; x.textBaseline = 'middle'; zeilen.forEach((z, i) => { const g = B * 0.118 * gr; x.font = `900 ${g}px "Libre Franklin"`; const y = H0 * oben + i * g * 1.12; x.lineJoin = 'round'; x.lineWidth = g * 0.26; x.strokeStyle = '#15101a'; x.strokeText(z, B / 2, y); x.fillStyle = i ? '#ffffff' : '#ffe23a'; x.fillText(z, B / 2, y); }); x.restore(); }
