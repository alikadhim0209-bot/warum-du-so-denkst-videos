// Folge "hydrant": die Abendstrasse (Haken, Brand, Einsatz, Schluss) als eine gemeinsame Buehne
import * as H from './hydrant_hilfe.js';
import { THREE, V, CZ, HZ, GH, klemm, weich, misch, stoss, newId } from './hydrant_hilfe.js';
export const TR = { x: 7.2, z: -1.55 }; // Standplatz Loeschwagen, Nase nach -x
// Strasse mit Wagen, Hydrant, Schild. st = Stimmung
export function strasse(R, st) {
  const o = H.stadt(R, { stimmung: st, verkehr: 0, geparkt: true }); H.fernwelt(o, { ort: 'stadt' }); const hy = H.hydrantGross(o.W); hy.position.set(0, GH, HZ); const s = H.schildHydrant(o.W); s.position.set(-0.95, GH, 5.8); o.scene.add(hy, s); const cam = new H.Kamera(46), a = H.wagenNeu(); o.scene.add(a.g); const baum = H.duftbaum(); o.scene.add(baum);
  return { o, cam, a, hy, baum, scene: o.scene, look: o.look, li: H.licht(o, st), baumAn(t, k = 1) { const p = a.punkt('innenspiegel').getWorldPosition(new V()); baum.position.copy(p); baum.position.y -= 0.03; baum.rotation.set(0.1 * k * Math.sin(t * 3.1), Math.PI / 2 + 0.25 * Math.sin(t * 1.3), 0.12 * k * Math.sin(t * 2.3)); baum.userData.faden.visible = true; } };
}
let N = null;
export function abend(R) {
  if (N) return N; const s = (N = strasse(R, 'sonnenuntergang')), { o, a } = s; s.li = H.licht(o, 'sonnenuntergang', { rand: '#ff9a4c' });
  s.jule = new H.Figur(H.JULE, { licht: s.li }); s.marko = new H.Figur(H.MARKO, { licht: s.li }); s.koll = new H.Figur(H.KOLLEGE, { licht: s.li }); s.lkw = new H.Fahrzeug('feuerwehr', { text: H.MARKE, umlicht: 16, schild: 'FW 22', land: 'FEUERWEHR' }); s.balkon = new H.Balkon(o);
  s.BL = new H.Bruch(a, 'FL', { treffer: [0.56, 0.5], nach: 1, kraft: 2.5, zurueck: 0.42, seed: 5 }); s.BR = new H.Bruch(a, 'FR', { treffer: [0.56, 0.5], nach: -1, kraft: 2.3, zurueck: 0.5, seed: 11 });
  const [x0, x1, y0, y1] = s.BL.kasten; s.fx = s.BL.ort.x; s.fy = (y0 + y1) / 2; s.fu = y0; s.zL = s.BL.zf(s.fx, s.fy); s.zR = s.BR.zf(s.fx, s.fy);
  s.H = new H.Leitung({}); s.ku = H.kupplung(); s.ku2 = H.kupplung(0.092); s.sp = new H.Spritz({}); s.see = new H.Spiegel(1.35, 1.2); s.strahl = new H.Wasser({ r0: 0.05, r1: 0.26, n: 420 }); s.leck = new H.Spritz({ n: 160, seed: 4, tempo: 2.2, gross: 0.8 });
  o.scene.add(s.jule.g, s.marko.g, s.koll.g, s.lkw.g, s.BL.gr, s.BR.gr, s.H.g, s.ku, s.ku2, s.sp.g, s.see.g, s.strahl.g, s.leck.g);
  // Schlauchweg: Hydrant -> rechtes Fenster -> linkes Fenster -> Strasse -> Loeschwagen. u = wie straff (0 schlaff, 1 prall)
  s.weg = (u = 1) => { const x = s.fx, ab = new V(0, GH, HZ).add(s.hy.userData.abgang), auf = misch(s.fu + 0.075, s.fu + 0.125, u), dz = 0.0; return [[ab.x, ab.y, ab.z + 0.02], [misch(ab.x, x, 0.15), ab.y + 0.03, ab.z - 0.1], [misch(ab.x, x, 0.7), misch(auf - 0.1, auf - 0.03, u), s.zR + 0.2], [x, auf + 0.01, s.zR], [x, misch(auf - 0.07, auf + 0.035, u), CZ + 0.3], [x, misch(auf - 0.1, auf + 0.045, u), CZ], [x, misch(auf - 0.07, auf + 0.035, u), CZ - 0.3], [x, auf + 0.01, s.zL], [x + 0.03, misch(auf - 0.16, auf - 0.05, u), s.zL - 0.24], [x + 0.14, misch(0.25, 0.46, u), s.zL - 0.62], [x + 0.42, 0.1, s.zL - 1.1], [x + 1.3, 0.085, s.zL - 1.75], [x + 2.9, 0.085, s.zL - 2.0], [TR.x - 1.9, 0.12, s.zL - 2.35], [TR.x - 1.5, 0.5, TR.z + 1.45], [TR.x - 1.5, 0.95, TR.z + 1.18]]; };
  // Grundzustand, jede Szene aendert nur, was sie braucht
  s.ruhe = (t, x = {}) => { const q = { feuer: 1, dampf: 0, blau: true, lkw: true, L: -1, R: -1, nass: 0, see: 0, schlauch: 0, voll: 0, straff: 0, zittern: 0, wagen: {}, ...x }; s.lkw.g.visible = q.lkw !== false; s.baum.visible = true; if (q.lkw === true) { s.lkw.g.position.set(TR.x, 0, TR.z); s.lkw.g.rotation.y = Math.PI; } s.lkw.zeige({ licht: 1, blaulicht: q.blau, ...(q.lkwz || {}) }, t); a.zeige({ bruchFL: q.L >= 0 ? 1 : 0, bruchFR: q.R >= 0 ? 1 : 0, ...q.wagen }, t); s.BL.zeige(q.L); s.BR.zeige(q.R); a.lederNass(q.nass); s.baumAn(t, q.baum ?? 0.5);
    s.H.zeige(s.weg(q.straff), { bis: q.schlauch, voll: q.voll, zittern: q.zittern }, t); const an = q.schlauch > 0.5; s.ku.visible = an; s.ku2.visible = q.schlauch > 0.02; if (s.H.kurve) { const L = s.H.kurve; let b = 0, m = 9; for (let i = 0; i <= 60; i++) { const u = 0.02 + i * 0.006, d = Math.abs(L.getPointAt(u).z - CZ); if (d < m) { m = d; b = u; } } s.kuU = b; s.ku.userData.an(L, b); s.ku2.userData.an(L, 0.006); }
    s.see.g.position.set(-0.02, 0, CZ); s.see.zeige(q.see, t); s.see.g.visible = q.see > 0; s.sp.g.visible = s.strahl.g.visible = s.leck.g.visible = false; for (const f of [s.jule, s.marko, s.koll]) f.g.visible = false; s.q = q; return q; };
  s.figur = (f, x, y, z, p, t) => { f.g.visible = true; f.g.position.set(x, y, z); f.zeige(p, s.cam, t); return f; };
  s.ende = (t) => { s.balkon.zeige(t, s.cam, s.q); o.zeige(t, s.cam); };
  return s;
}
