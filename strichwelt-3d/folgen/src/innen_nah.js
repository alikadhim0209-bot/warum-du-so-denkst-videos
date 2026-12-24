// Grossaufnahme eines Papiers oder Gegenstands vor unscharfem Grund; Fotowand
import * as THREE from 'three';
import { mat, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';
import * as T from './innen_teile.js';
import * as Zg from './innen_zeichnungen.js';
const { PI, G, rund, kiste, stoff, lege } = T;
const LOOK = { sat: 1.16, con: 1.08, lift: [0.004, 0, 0.022], expo: 1, vig: 0.3, ink: 0x0c0a12, bloom: 0.42, line: 0.7, thick: 1.2, far: 130 };
// Papierblatt b x h mit leichter Woelbung; tuch = neu bezeichenbare Textur
export function blatt(U, fn, { b = 0.3, h = 0.42, px = 900, woelb = 0.02, dick = 0.0015, rueck = 0xf4efe2, matt = 0.8, eselsohr = 0.03, wellen = 0 } = {}) {
  const t = T.maltuch(px, Math.round((px * h) / b), fn), n = 20, Q = (v) => Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const x = (j / n - 0.5) * b, y = (i / n - 0.5) * h, e = Math.max(0, x / b + y / h - 0.72); return [x, y, v + woelb * ((x / (b / 2)) ** 2 * 0.6 + Math.sin((y / h) * PI + 0.4) * 0.35) + eselsohr * e * e * 9 + wellen * Math.sin(y * 40 + x * 9)]; }));
  const id = newId(), g = G(mesh(T.gitter(Q(dick)), stoff(0xffffff, U, { map: t, roughness: matt, envMapIntensity: 0.4 }), { oid: id }), mesh(T.gitter(Q(0).map((r) => r.reverse())), stoff(rueck, U), { oid: id })); g.userData = { tuch: t, male: (k) => t.male(k) }; t.male(1); return g;
}
// Tuschehand: schwarzer Arm mit Daumenkugel, wie die Haende der Strichfiguren
export function tuschhand(P, { r = 0.017, farbe = 0x24100f, daumen = 1.55 } = {}) { const m = mat(farbe, { roughness: 0.5 }), e = P[P.length - 1], id = newId(); return G(mesh(T.rohr(P, r, { k: 12 }), m, { oid: id }), mesh(new THREE.SphereGeometry(r * daumen, 24, 18), m, { p: e, oid: id }), mesh(new THREE.SphereGeometry(r * 0.42, 14, 10), mat(0xb08a7e), { p: [e[0] - r * 0.35, e[1] + r * 0.5, e[2] + r * 1.18], kind: 'noink', cast: false })); }
// Unscharfer Grund: male(c,w,h) malt das Motiv, wird weichgezeichnet; lichter = helle Kreise (Nacht)
export function unschaerfe(male, { w = 6, h = 8, weich = 15, hell = 1, lichter = 0, seed = 2 } = {}) {
  const t = canvasTex(540, 720, (c, W, H) => { const k = document.createElement('canvas'); k.width = W; k.height = H; male(k.getContext('2d'), W, H); c.filter = `blur(${weich}px)`; c.drawImage(k, -30, -30, W + 60, H + 60); c.filter = 'none'; const R = rng(seed); for (let i = 0; i < lichter; i++) { const x = R() * W, y = H * (0.15 + R() * 0.5), r = 14 + R() * 26; c.globalCompositeOperation = 'lighter'; const f = ['255,190,90', '255,120,110', '140,190,255'][i % 3]; const g = c.createRadialGradient(x, y, r * 0.7, x, y, r); g.addColorStop(0, `rgba(${f},.32)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(hell, hell, hell), fog: false }), { kind: 'noink', cast: false, recv: false });
}
const MASS = { strafzettel: [0.24, 0.456], foto: [0.44, 0.33], quittung: [0.2, 0.42], notiz: [0.3, 0.42], karte: [0.36, 0.22], eigen: [0.3, 0.42] };
const BELEUCHTUNG = { tag: { k: 3.4, f: 0xfff0d6, hemi: 1.5, s: [-0.7, 1.1, 1.3] }, abend: { k: 3, f: 0xffb070, hemi: 1.1, hc: 0xb39cff, s: [-1.3, 0.6, 1.1] }, nacht: { k: 2.2, f: 0xffc98a, hemi: 0.6, hc: 0x7c8cff, s: [0.9, 1.0, 1.1] }, regen: { k: 1.5, f: 0xd4e6f2, hemi: 1.5, hc: 0xb5cde0, s: [-0.4, 1.2, 1.2] } };
export function nahaufnahme(R, o = {}) {
  const was = o.was || 'strafzettel', st = BELEUCHTUNG[o.stimmung || 'tag'], scene = new THREE.Scene(), U = T.regler({ hell: 0.8, y0: -1, y1: 0, tief: 1, rand: 0x0a0a18 }), [b0, h0] = MASS[was] || MASS.eigen, b = o.b || b0, h = o.h || h0, liegt = o.haltung === 'tisch';
  T.raumlicht(scene, R, { sonne: st.s, farbe: st.f, k: st.k, himmel: st.hc || 0xd9e4ff, boden: 0x8a7a70, hemi: st.hemi, umwelt: 0.5, ziel: [0, 0, 0], weite: 0.9, karte: 2048 });
  const zeichne = o.zeichne || { strafzettel: Zg.strafzettel(o.inhalt), foto: Zg.foto(o.inhalt), quittung: Zg.quittung(o.inhalt), notiz: Zg.rechnung(o.inhalt), karte: Zg.stempelkarte(o.inhalt) }[was] || ((c, w, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); });
  let spitze = null; const p = new THREE.Group(), B = blatt(U, (c, w, hh, k) => { const q = zeichne(c, w, hh, k); spitze = Array.isArray(q) ? [q[0] / w, q[1] / hh] : null; }, { b, h, px: o.px || 900, woelb: liegt ? 0.004 : 0.022, eselsohr: was === 'foto' || was === 'karte' ? 0 : 0.05, matt: was === 'foto' ? 0.35 : 0.85, ...(o.blatt || {}) }); p.add(B); scene.add(p);
  if (was === 'notiz') { p.add(mesh(rund(b + 0.008, h + 0.006, 0.012, 0.004), stoff(0xf1e58e, U), { p: [0, 0, -0.009] }), mesh(rund(b + 0.014, 0.03, 0.018, 0.005), stoff(0xa03a2a, U), { p: [0, h / 2 + 0.004, -0.004] })); }
  if (was === 'strafzettel' && o.block) p.add(mesh(kiste(b, h, 0.02), stoff(0xe9d58a, U), { p: [0, 0, -0.012] }));
  let stift = null; if (o.stift) { stift = T.stift(U, { art: 'blei', L: 0.2 }); stift.children.forEach((q) => { q.position.x += 0.1235; }); scene.add(stift); }
  if (liegt) { const g = o.unterlage || { farbe: 0xc9763f, holz: true }; scene.add(mesh(kiste(3, 3, 0.02), stoff(g.farbe, U, { map: g.holz ? T.holzTex({ seed: 2, quer: true, rep: [1.6, 2.2] }) : T.narbTex({ rep: [9, 9] }), roughness: 0.55 }), { p: [0, 0, -0.03] })); for (const x of o.dazu || []) scene.add(x); }
  else {
    const mg = o.grund || { nacht: 'nacht', abend: 'abend' }[o.stimmung] || 'strasse', bg = typeof mg === 'function' ? unschaerfe(mg, o.grundO) : unschaerfe((c, w, hh) => { T.malOrt(c, w, hh, mg); if (o.grundAuto !== false && ['strasse', 'rasen', 'abend', 'stadt'].includes(mg)) T.malAuto(c, w * 0.72, hh * 0.76, w * 0.9, { farbe: o.grundFarbe || '#d8101f' }); }, { hell: { nacht: 0.7, regen: 0.62 }[o.stimmung] || 1, lichter: o.stimmung === 'nacht' ? 16 : 0, ...(o.grundO || {}) }); bg.position.set(0, 0.1, -2.4); scene.add(bg); scene.userData.grund = bg;
    if (o.haende !== false) { const y = -h * 0.36; p.add(tuschhand([[b * 0.95, -h * 1.6, 0.1], [b * 0.8, -h * 0.95, 0.09], [b * 0.44, y, 0.03]], { r: 0.014 })); if (o.haende !== 1) p.add(tuschhand([[-b * 0.95, -h * 1.6, 0.1], [-b * 0.8, -h * 0.95, 0.09], [-b * 0.44, y, 0.03]], { r: 0.014 })); }
  }
  const D = Math.max(h * 1.62, b * 2.95), ff = 38;
  return {
    scene, gruppe: p, look: { ...LOOK, ...(o.stimmung === 'regen' ? { lift: [0, 0.008, 0.03] } : {}) }, U, teile: { blatt: B, stift, tuch: B.userData.tuch },
    punkte: { mitte: [0, 0, 0], ecke: [b / 2, h / 2, 0], stiftspitze: [0, 0, 0.004] },
    kameras: { gerade: [[0, 0, D], [0, 0, 0], ff], schraeg: [[D * 0.35, -D * 0.25, D * 0.86], [0, 0.0, 0], ff], nah: [[0.02, h * 0.12, D * 0.48], [0, h * 0.14, 0], ff], oben: [[-0.04, h * 0.42, D * 0.42], [0, h * 0.4, 0], ff], weit: [[0, 0.02, D * 1.5], [0, 0, 0], ff] },
    // z = {inhalt (Schluessel/Fortschritt fuer die Zeichenfunktion), rein 0..1 (kommt ins Bild), wackel, dreh, stift: [x,y] in Blattanteilen 0..1 | null = weg | weglassen = folgt der Handschrift}
    zeige(t = 0, cam, z = {}) {
      if (z.inhalt !== undefined) B.userData.male(z.inhalt); const r = z.rein ?? 1, q = 1 - (1 - r) ** 3, w = z.wackel ?? (liegt ? 0 : 1); p.position.set(Math.sin(t * 1.3) * 0.003 * w, (1 - q) * -h * 1.5 + Math.sin(t * 1.9) * 0.003 * w, 0); p.rotation.set(Math.sin(t * 1.1) * 0.02 * w, Math.sin(t * 0.8 + 1) * 0.035 * w, (z.dreh ?? (liegt ? 0.03 : -0.025)) + (1 - q) * 0.4 + Math.sin(t * 1.5) * 0.008 * w);
      if (stift) { const s = z.stift === undefined ? spitze || [0.82, 0.86] : z.stift; stift.visible = !!s; if (s) { stift.position.set((s[0] - 0.5) * b, (0.5 - s[1]) * h, 0.004); stift.rotation.set(0, -0.62, 0.72 + Math.sin(t * 19) * (z.schreibt ? 0.05 : 0)); } }
    },
  };
}
// Wand voller Rahmen; bild(i) liefert die Zeichenfunktion des i-ten Bildes. zeige: {bilder: n (auch gebrochen, letztes schwingt ein), durchbiegen 0..1}
export function fotowand(R, { spalten = 8, reihen = 5, bild = T.omaBild, b = 0.27, h = 0.38, wand = 0xb8674f, holz = true, tafel = (i) => '#' + (i + 1), leisten = true } = {}) {
  const scene = new THREE.Scene(), U = T.regler({ hell: 0.85, y0: -1, y1: 1, tief: 0.7, rand: 0x120e24 }), ax = b + 0.045, ay = h + 0.05, W = spalten * ax + 1.6, H = reihen * ay + 1.2; T.raumlicht(scene, R, { sonne: [0.9, 1.1, 1.3], k: 4.4, farbe: 0xffe6c4, himmel: 0xc9ccff, boden: 0x7a4438, hemi: 1.1, ziel: [0, 0, 0], weite: Math.max(W, H) * 0.6 });
  const n = Math.round(W / 0.56), wg = new THREE.Group(); scene.add(wg); const Q = []; for (let i = 0; i < n; i++) { const m = mesh(kiste(W / n - 0.004, H, 0.05, 1, 12, 1), stoff(wand, U, { map: holz ? T.holzTex({ seed: 1 + ((i * 3) % 3), rep: [0.5, H / 2.4] }) : T.narbTex({ rep: [1, 4], tiefe: 0.1 }), roughness: 0.55 }), { p: [(i + 0.5 - n / 2) * (W / n), 0, -0.026] }); wg.add(m); Q.push(m); }
  if (leisten) wg.add(mesh(kiste(W, 0.07, 0.05), stoff(0x6e2f1a, U), { p: [0, H / 2 - 0.1, 0.01] }));
  const L = []; for (let i = 0; i < spalten * reihen; i++) { const r = T.rahmen(U, bild(i), { b, h, passe: 0.028, tafel: tafel?.(i), leucht: 0.3 }), x = ((i % spalten) - (spalten - 1) / 2) * ax, y = ((reihen - 1) / 2 - ((i / spalten) | 0)) * ay; r.userData.ort = [x, y]; wg.add(r); L.push(r); }
  const w2 = (spalten * ax) / 2;
  return { scene, gruppe: wg, look: LOOK, U, teile: { rahmen: L }, punkte: { ort: (i) => [...L[i].userData.ort, 0.03], letztes: [...L[L.length - 1].userData.ort, 0.03] }, kameras: { weit: [[0.3, 0, reihen * ay * 1.62], [0, 0, 0], 46], gleiten: [[-w2 * 0.6, 0.15, 1.5], [-w2 * 0.45, 0.05, 0], 44], letztes: [[L.at(-1).userData.ort[0] - 0.25, L.at(-1).userData.ort[1] + 0.2, 1.5], [L.at(-1).userData.ort[0] - 0.1, L.at(-1).userData.ort[1] + 0.12, 0], 44] },
    zeige(t = 0, cam, z = {}) { const N = z.bilder ?? L.length, k = z.durchbiegen ?? 0; L.forEach((r, i) => { const u = clamp(N - i), [x, y] = r.userData.ort, f = 1 - (1 - u) ** 3, mx = x / w2; r.visible = u > 0; r.position.set(x, y + (1 - f) * 0.08 - k * 0.12 * (1 - mx * mx), (1 - f) * 0.45 - k * 0.1 * (1 - mx * mx)); r.rotation.z = (1 - f) * 0.3 + Math.sin(u * 16) * 0.06 * (1 - u) * (u > 0 ? 1 : 0) + k * 0.06 * Math.sin(i * 2.4); }); Q.forEach((m, i) => { const mx = m.position.x / w2; m.position.z = -0.026 - k * 0.1 * Math.max(0, 1 - mx * mx); m.position.y = -k * 0.05 * Math.max(0, 1 - mx * mx); m.rotation.y = k * 0.1 * mx; }); } };
}
