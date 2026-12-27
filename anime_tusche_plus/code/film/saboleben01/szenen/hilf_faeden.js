// hilf_faeden.js – Wiedererkennungsbilder der offenen Fäden (BAUPLAN Abschnitt 0 und 6) als gemeinsame Bausteine. NUR LESEN/NUTZEN.
// Jeder Baustein wird in baue(b) angelegt und je Bild in zeichne() aufgerufen. Alles hängt nur von den übergebenen Zahlen ab
// (gleiche Zahlen = bildgleiches Ergebnis; so sitzt z. B. das Startbild A01 = P04 genau).
//   startbild(b)                        Bug der Red Force, Junge breitbeinig, Messer erhoben (A01 = P04)
//   wangenZug(b, fig, fassung)          Gummi-Wange wird lang gezogen (B03, F08, O09)
//   handAufsicht(b, opt)                offene rechte Hand von oben mit Vivre Card: heil → glimmt → fällt → Asche (F05, H04, J07, J09)
//   klippe(b, opt)                      Abendhimmel, Ace-Kind links am Klippenrand (Rücken zur Kamera), Ruffy-Kind sitzt rechts und weint (C07, J08)
//   hutHand(b, geber, nehmer, opt)      eine Hand setzt den Strohhut von oben auf den Kopf (B07, E10 gespiegelt, P01/P02)
//   unterwasserBlick(b, fig, fassung)   Blick unter Wasser schräg nach oben, Figur sinkt als dunkle Gestalt (B03, O05; P02 = Gegenbild)
//   zeitungsBild(b, opt)                Zeitung / Steckbrief als Bildfläche (J01, K01, O11)
//   ding(b, erstelle, opt)              Gegenstand aus dinge_plus.js mit Griff im Ursprung (für halten())
// Beispiele und Prüfbilder: szenen/_faeden.js (o=test:faeden), Anleitung: motor/LIESMICH_PLUS.md Abschnitt „Fäden“.
import * as THREE from 'three';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleStrohhut, erstelleMesser, erstelleVivreCard, erstelleZeitung } from '/flach2d/dinge_plus.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { baue as baueRedforce } from '../orte/redforce_deck.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { klemme, mische, ease, zufall } from '../motor/zeit.js';
import { ruhe, armZu, beinZu, greifen, halten, sitzen, sitzHoehe, weinen, gefuehl, masse, zuWelt, zuFigur, punktWelt, kopfPunkt, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, sitzKiste } from './hilf_plus.js';

const TAU = Math.PI * 2, B = 1080, H = 1920;
const RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const kreis = (x, y, r, n = 24) => ellipse(x, y, r, r, 0, n);
const an = (o, x, y, rot = 0) => { o.position.set(x, y, 0); o.rotation.z = rot; return o; };
const seiteVon = (fig, X) => (fig.punkte()['oberarm_' + X].p[0] >= fig.punkte().becken.p[0] ? 1 : -1);   // +1 = Arm X ist im Bild rechts
const haut = (fig) => fig?.farben?.haut ?? 0xf0c090;

/**
 * Gegenstand aus dinge_plus.js so einhängen, dass sein Griff im Ursprung liegt (dann passt halten(fig, X, d.halter)):
 *   const messer = ding(b, erstelleMesser, { massstab: 0.3, ebene: 59 });   halten(junge, 'R', messer.halter, { winkel: 1.57 });
 * opt: punkt (Name aus punkte(), Standard 'griff'), ebene (null = nicht einhängen), dazu die Optionen des Dings (variante …). d.neu() nach Änderung von d.zustand.
 */
export function ding(b, erstelle, { massstab = 0.3, ebene = 59, punkt = 'griff', ...mehr } = {}) {
  const d = erstelle(b.stil, { x: 0, y: 0, massstab, ...mehr }), halter = new THREE.Group();
  halter.add(d.wurzel);
  const neu = () => { d.aktualisiere(); const p = d.punkte()[punkt]?.p ?? [0, 0]; d.wurzel.position.set(-p[0] * massstab, -p[1] * massstab, 0); return d; };
  neu();
  if (ebene != null) { b.ebene(halter, ebene); halter.traverse((o) => { if (o.isGroup) o.renderOrder = ebene; }); }   // innere Gruppen brauchen dieselbe Ebene
  return { halter, d, zustand: d.zustand, neu, massstab };
}

// =====================================================================================================================
//  STARTBILD  (A01 = P04)
// =====================================================================================================================
/**
 * Das gemeinsame erste und letzte Bild: Bug der Red Force (später Vormittag), der Siebenjährige steht breitbeinig vorn auf der Bugplanke,
 * Messer in der rechten Hand erhoben, Klinge blinkt, Shirt und Haare im Wind.
 *   const sb = startbild(b);                       // in baue(b); legt Ort, Junge, Messer an
 *   sb.zeichne(u, { arm });                        // je Bild. u = Sekunden seit dem Startbild (A01: t − Szenenstart; P04: t − Szenenende, also ≤ 0)
 * arm: 1 = Messer erhoben (Startbild), 0 = Arm unten. A01 lässt arm von 1 fallen; P04 endet bei u = 0 mit arm = 1 → letztes Bild = erstes Bild.
 * Die Kamera setzt zeichne() selbst (sb.kam = { x, y, zoom }); eigene Kamera danach mit b.schaue(...) möglich, aber NICHT im Startbild selbst.
 * Rückgabe: { ort, junge, messer, kam, zeichne }. opt.kamera: false = Kamera nicht setzen.
 */
export function startbild(b, { kamera = true, narbe = false } = {}) {
  const ort = legeOrt(b, baueRedforce, { teil: 'bug', zeit: 'tag' }), A = ort.anker?.bugplanke ?? [540, ort.boden];
  const junge = figur(b, erstelleRuffyKind, { x: A[0], y: A[1], massstab: 0.62, ebene: 60, name: 'junge', hut: false, narbe });
  const messer = ding(b, erstelleMesser, { massstab: 0.62 * 0.8, ebene: 59 });
  const blink = gruppe(b, 61), stern = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 9 : 46; stern.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const st = form(b.stil, stern, 0xffffff, { kontur: 0.35, konturFarbe: 0x9fc4e6 }); blink.add(st);
  const M = masse(junge), sR = seiteVon(junge, 'R'), kam = { x: A[0] + 10, y: A[1] + 600 * 0.62, zoom: 1.22 };
  function zeichne(u = 0, { arm = 1 } = {}) {
    ort.zeichne?.(u + 400);                                                     // +400: auch bei u < 0 (P04) läuft die Welt mit positiver Zeit
    ruhe(junge, u + 400, { seed: 3, x: A[0], y: A[1] });
    gefuehl(junge, arm > 0.5 ? 'trotzig' : 'ernst');
    const W = junge.punkte(), f = M.f;
    for (const X of ['L', 'R']) { const s = seiteVon(junge, X), h = W['oberschenkel_' + X].p; beinZu(junge, X, [h[0] + s * 118 * f, M.knoechel], 0); }   // breitbeinig
    const sch = W.oberarm_R.p, k = ease(klemme(arm));
    armZu(junge, 'R', [sch[0] + sR * mische(40, 70, k) * f, sch[1] + (M.OA + M.UA) * mische(-0.93, 0.9, k)], null, 1);
    const sL = -sR, hL = W.oberarm_L.p; armZu(junge, 'L', [hL[0] + sL * 70 * f, hL[1] - (M.OA + M.UA) * 0.62], null, 1); junge.zustand.hand.L = 'faust';   // linke Faust an der Hüfte
    if (k > 0.3) junge.zustand.arm.R = 'vor';
    junge.zustand.wind = 0.55 + 0.25 * Math.sin(u * 2.1); junge.zustand.windY = 0.12 * Math.sin(u * 1.3 + 1);
    junge.zustand.dreh = -sR * 0.12; junge.zustand.blick = [sR * 0.3, 0.35 * k];
    halten(junge, 'R', messer.halter, { winkel: -Math.PI / 2 });
    fertig(junge);
    // Blinken an der Klingenspitze (nur bei erhobenem Messer): ruhiger Puls, bei u = 0 genau auf dem Höhepunkt
    const sp = messer.d.punkte().spitze.p, g = messer.d.punkte().griff.p, q = [(sp[0] - g[0]) * messer.massstab, (sp[1] - g[1]) * messer.massstab], a = messer.halter.rotation.z;
    const puls = 0.5 + 0.5 * Math.cos(u * 4.2);
    blink.visible = k > 0.55;
    st.position.set(messer.halter.position.x + q[0] * Math.cos(a) - q[1] * Math.sin(a), messer.halter.position.y + q[0] * Math.sin(a) + q[1] * Math.cos(a), 0);
    st.scale.setScalar((0.5 + 0.7 * puls) * k); st.rotation.z = 0.4 * Math.sin(u * 2.1);
    if (kamera) b.schaue(kam.x, kam.y, kam.zoom, 0);
  }
  return { ort, junge, messer, kam, zeichne };
}

// =====================================================================================================================
//  WANGEN-ZUG  (B03, F08, O09)
// =====================================================================================================================
const WANGE = { B03: { seite: 'L', zug: 1.7 }, F08: { seite: 'L', zug: 2.3 }, O09: { seite: 'R', zug: 1.3 } };
/**
 * Die Gummi-Wange wird lang gezogen. fassung: 'B03' | 'F08' | 'O09' oder { seite: 'L' | 'R', zug (in Kopfbreiten), von: { fig, X } }.
 *   const wz = wangenZug(b, ruffy, 'B03');           // in baue(b)
 *   wz.zeichne(k);  fertig(ruffy);                   // je Bild, VOR fertig(ruffy).  k = 0…1 (0 = Hand an der Wange, 1 = ganz lang). k > 1 = Zurückschnalzen erlaubt (bis 1.15)
 * Ohne `von` zieht die Figur selbst (Hand der Seite). Mit von: { fig: shanks, X: 'R' } zieht die Hand einer anderen Figur (deren fertig() danach aufrufen).
 * Die gezogene Haut liegt eine Ebene über der Figur (opt.ebene), Farbe = Hautfarbe der Figur, mit Kontur und Spannfalten.
 */
export function wangenZug(b, fig, fassung = 'B03', { ebene = null } = {}) {
  const F = typeof fassung === 'string' ? WANGE[fassung] ?? WANGE.B03 : { seite: 'L', zug: 1.7, ...fassung };
  const g = gruppe(b, ebene ?? (fig.ebene ?? 60) + 1), M = masse(fig), s = seiteVon(fig, F.seite);
  let k = 0, teile = [];
  const raeume = () => { for (const o of teile) { g.remove(o); o.traverse((m) => m.geometry?.dispose()); } teile = []; };
  const wange = () => punktWelt(fig, 'kopf', [s * M.kopfB * 0.27, M.kopfH * 0.3]);
  const ziel = (kk) => { const w = wange(), m = Math.abs(fig.wurzel.scale.y); return [w[0] + s * (M.kopfB * 0.3 + F.zug * M.kopfB * kk) * m, w[1] + (0.05 + 0.1 * kk) * M.kopfH * m]; };
  (fig.__nach ??= []).push(() => {
    raeume(); g.visible = k > 0.03; if (!g.visible) return;
    const w = wange(), z = ziel(k), m = Math.abs(fig.wurzel.scale.y), d = [z[0] - w[0], z[1] - w[1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L];
    const br0 = M.kopfH * 0.2 * m, br1 = M.kopfH * (0.085 - 0.02 * klemme(k)) * m, P = (u, q) => [w[0] + d[0] * u + n[0] * q, w[1] + d[1] * u + n[1] * q];
    const ob = [0, 0.25, 0.6, 1].map((u) => P(u, mische(br0, br1, Math.sqrt(u)))), un = [1, 0.6, 0.25, 0].map((u) => P(u, -mische(br0, br1, Math.sqrt(u))));
    teile.push(form(b.stil, chaikin([P(-0.04, br0 * 0.9), ...ob, P(1.03, 0), ...un, P(-0.04, -br0 * 0.9)], 2), haut(fig), { ordnung: 0, kontur: 0.9 }));
    for (const q of [0.45, -0.4]) teile.push(flaeche(b.stil, [P(0.2, q * br0), P(0.85, q * br1 + 2), P(0.85, q * br1 - 2), P(0.2, q * br0 - 3)], 0x8a4a34, { ordnung: 2, alpha: 0.55 }));   // Spannfalten
    for (const o of teile) g.add(o);
  });
  return { gruppe: g, zeichne(kk = 1) {
    k = klemme(kk, 0, 1.15);
    const z = ziel(k), v = F.von;
    if (v) greifen(v.fig, v.X, z, 1, { hand: 'faust' }); else { greifen(fig, F.seite, z, 1, { hand: 'faust' }); fig.zustand.arm[F.seite] = 'vor'; }
    return z;
  } };
}

// =====================================================================================================================
//  HAND-AUFSICHT mit Vivre Card  (F05 heil, H04 glimmt, J07 fällt, J09 Asche)
// =====================================================================================================================
const ZETTEL = { heil: 0, glimmt: 0.32, faellt: 0.62, asche: 1 };
/**
 * Kamera senkrecht von oben auf Ruffys offene rechte Handfläche, Papier mittig, Daumen links. Eigenes Bild ohne Ort (füllt das Hochformat).
 *   const ha = handAufsicht(b, { boden: 'deck' });        // in baue(b). boden: 'deck' (Planken) | 'stein' | 'gras' | 'sand' | Farbzahl
 *   ha.zeichne(t, 'heil');                                // je Bild. Zustand: 'heil' | 'glimmt' | 'faellt' | 'asche' oder Zahl 0…1 (Brand; so lässt sich weich überblenden)
 * opt: haut (Farbe), kamera: false. Bei Brand > 0 glimmt der Rand, Funken steigen; ab 0.55 lösen sich Ascheflocken, bei 1 liegt nur noch Asche in der Hand.
 * Die Hand lebt (Finger zucken leicht, Atem), das Papier dreht sich immer leicht in seine Richtung (Vivre Card zeigt zu Ace).
 */
export function handAufsicht(b, { boden = 'deck', haut: hf = 0xf2c79a, kamera = true } = {}) {
  const st = b.stil, hg = gruppe(b, 20), hand = gruppe(b, 50), fl = gruppe(b, 64), cx = 540, cy = 900;
  const BF = { deck: 0xb98a56, stein: 0x8d8b88, gras: 0x5f9a4e, sand: 0xe2cf9a }[boden] ?? boden, bc = new THREE.Color(BF), dunkel = bc.clone().multiplyScalar(0.72).getHex(), hell = bc.clone().lerp(new THREE.Color(0xffffff), 0.14).getHex();
  hg.add(flaeche(st, RE(-800, -900, 1900, 2900), BF));
  if (boden === 'deck') for (let i = 0; i < 9; i++) { const x = -260 + i * 200; hg.add(flaeche(st, RE(x - 4, -900, x + 4, 2900), dunkel, { ordnung: 1 })); for (let j = 0; j < 5; j++) { const y = -300 + j * 620 + (i % 2) * 310; hg.add(flaeche(st, RE(x + 4, y - 3, x + 196, y + 3), dunkel, { ordnung: 1 })); hg.add(flaeche(st, kreis(x + 22, y + 22, 7, 10), dunkel, { ordnung: 1 })); hg.add(flaeche(st, RE(x + 60, y + 150, x + 140, y + 156), hell, { ordnung: 1 })); } }
  else for (let i = 0; i < 46; i++) hg.add(flaeche(st, ellipse(-200 + 1500 * zufall(5, i), -200 + 2300 * zufall(6, i), 30 + 70 * zufall(7, i), 14 + 30 * zufall(8, i), zufall(9, i) * 3, 12), i % 2 ? dunkel : hell, { ordnung: 1 }));
  // Schatten der Hand auf dem Boden
  const sch = flaeche(st, ellipse(cx + 40, cy - 90, 400, 520, 0, 30), 0x000000, { alpha: 0.2, ordnung: 5 }); hg.add(sch);
  // Hand: Unterarm von unten, Handfläche, 4 Finger (je 3 Glieder) nach oben, Daumen links (2 Glieder)
  const hs = new THREE.Color(hf).multiplyScalar(0.8).getHex(), hh = new THREE.Color(hf).lerp(new THREE.Color(0xffffff), 0.25).getHex();
  const wurzel = new THREE.Object3D(); hand.add(wurzel); wurzel.position.set(cx, cy, 0);
  wurzel.add(form(st, chaikin([[-176, -1300], [176, -1300], [170, -760], [168, -520], [172, -400], [178, -300], [-178, -300], [-172, -400], [-168, -520], [-170, -760]], 2), hf, { ordnung: 0 }));                                   // Unterarm
  wurzel.add(form(st, chaikin([[-250, -330], [-282, -40], [-262, 210], [-150, 300], [60, 318], [236, 270], [282, 60], [262, -250], [170, -420], [-170, -420]], 3), hf, { ordnung: 2 }));   // Handfläche
  wurzel.add(flaeche(st, chaikin([[-200, -300], [-120, -190], [-150, -40], [-236, 20], [-262, -120]], 2), hh, { ordnung: 3, alpha: 0.5 }));          // Daumenballen
  for (const q of [[[-200, 120], [-40, 60], [150, 110]], [[-190, -40], [-20, -110], [210, -60]], [[-110, -330], [-60, -160], [-150, 20]]]) wurzel.add(flaeche(st, chaikin([...q, ...q.slice().reverse().map(([x, y]) => [x, y - 7])], 2), hs, { ordnung: 4 }));   // Handlinien
  const finger = [];
  const baueFinger = (x, y, br, la, rot, glieder) => {
    const f = new THREE.Object3D(); f.position.set(x, y, 0); f.rotation.z = rot; let eltern = f, yy = 0;
    for (let i = 0; i < glieder; i++) {
      const l = la[i], w = br * (1 - i * 0.07), gl = new THREE.Object3D(); gl.userData.glied = 1; gl.position.set(0, yy, 0); eltern.add(gl);
      gl.add(form(st, chaikin([[-w, -w * 0.5], [w, -w * 0.5], [w * 0.96, l], [w * 0.5, l + w * 0.6], [-w * 0.5, l + w * 0.6], [-w * 0.96, l]], 2), hf, { ordnung: 6 + i * 2 }));
      gl.add(flaeche(st, RE(-w * 0.7, l - 4, w * 0.7, l + 3), hs, { ordnung: 7 + i * 2 }));                                                           // Gelenkfalte
      eltern = gl; yy = l;
    }
    wurzel.add(f); finger.push(f); return f;
  };
  baueFinger(-196, 250, 50, [150, 104, 84], 0.13, 3); baueFinger(-66, 300, 54, [176, 122, 92], 0.03, 3); baueFinger(70, 296, 54, [164, 114, 88], -0.06, 3); baueFinger(196, 236, 46, [124, 84, 70], -0.17, 3);
  const daumen = baueFinger(-250, -150, 60, [170, 130], 1.02, 2);
  // Vivre Card + Glut + Asche
  const karte = ding(b, erstelleVivreCard, { massstab: 1.25, ebene: 56, punkt: 'mitte' });
  const glut = [], asche = [], haufen = [];
  for (let i = 0; i < 14; i++) { const o = form(st, [[0, 9], [6, 0], [0, -9], [-6, 0]], i % 2 ? 0xffb030 : 0xff7a20, { kontur: 0.3, ordnung: i }); fl.add(o); glut.push(o); }
  for (let i = 0; i < 26; i++) { const o = form(st, ellipse(0, 0, 9 + 12 * zufall(31, i), 5 + 6 * zufall(32, i), zufall(33, i) * 3, 8), i % 3 ? 0x4a4440 : 0x7a7068, { kontur: 0.3, ordnung: 20 + i }); fl.add(o); asche.push(o); }
  for (let i = 0; i < 12; i++) { const o = form(st, ellipse((zufall(41, i) - 0.5) * 150, (zufall(42, i) - 0.5) * 90, 22 + 26 * zufall(43, i), 10 + 12 * zufall(44, i), zufall(45, i) * 3, 10), i % 2 ? 0x3a3532 : 0x5e5650, { kontur: 0.4, ordnung: i }); o.position.set(cx + 10, cy + 20, 0); hand.add(o); haufen.push(o); }
  function zeichne(t = 0, zustand = 'heil') {
    const br = klemme(typeof zustand === 'number' ? zustand : ZETTEL[zustand] ?? 0), atem = Math.sin(t * 1.3);
    wurzel.position.set(cx + 5 * Math.sin(t * 0.7), cy + 7 * atem, 0); wurzel.rotation.z = 0.012 * Math.sin(t * 0.9);
    sch.position.set(6 * Math.sin(t * 0.7), 5 * atem, 0);
    finger.forEach((f, i) => { const z = 0.05 * Math.sin(t * 1.7 + i * 1.3) + 0.1 * br * Math.sin(t * 9 + i); let gl = f.children[0]; for (let j = 0; gl; j++) { gl.rotation.z = (f === daumen ? -1 : 1) * z * (0.4 + j * 0.3) * (i < 2 ? 1 : -1); gl = gl.children.find((c) => c.userData.glied); } });
    // Papier: zeigt in seine Richtung, kriecht ein wenig; verbrennt mit br
    const flack = br > 0.02 && br < 0.98 ? 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37) : 0;
    karte.zustand.brand = klemme(br + flack * (0.4 + br)); karte.zustand.rot = 0.22 + 0.05 * Math.sin(t * 1.1) + 0.02 * Math.sin(t * 5.3); karte.neu();
    karte.halter.visible = br < 0.985;
    karte.halter.position.set(wurzel.position.x + 14 + 8 * Math.sin(t * 0.8), wurzel.position.y + 30 + 5 * Math.sin(t * 1.1), 0);
    const kx = karte.halter.position.x, ky = karte.halter.position.y, R = 150 * (1 - br * 0.6);
    glut.forEach((o, i) => { const u = (t * (0.5 + 0.3 * zufall(21, i)) + zufall(22, i)) % 1, a = zufall(23, i) * TAU; o.visible = br > 0.05 && br < 0.97 && i < 4 + br * 12; o.position.set(kx + Math.cos(a) * R + 40 * u * Math.sin(a * 3 + t), ky + Math.sin(a) * R + 190 * u, 0); o.scale.setScalar((1 - u) * (0.7 + br)); });
    asche.forEach((o, i) => { const u = (t * (0.22 + 0.16 * zufall(34, i)) + zufall(35, i)) % 1, a = zufall(36, i) * TAU, an0 = klemme((br - 0.5) / 0.3); o.visible = an0 > 0 && i < an0 * 26; o.position.set(kx + Math.cos(a) * R * 0.7 + 360 * u + 40 * Math.sin(u * 7 + i), ky + Math.sin(a) * R * 0.7 + 420 * u * (0.4 + zufall(37, i)), 0); o.rotation.z = u * 5 + i; o.scale.setScalar(1 - 0.6 * u); });
    haufen.forEach((o, i) => { const an0 = klemme((br - 0.72) / 0.28); o.visible = an0 > i / 14; o.position.set(wurzel.position.x + 10, wurzel.position.y + 20, 0); o.scale.setScalar(0.5 + 0.5 * an0); });
    if (kamera) b.schaue(cx, cy + 60, 1, 0);
  }
  return { zeichne, karte, hand: wurzel, mitte: [cx, cy] };
}

// =====================================================================================================================
//  KLIPPE  (C07, J08)
// =====================================================================================================================
/**
 * Abendhimmel orange, Meer, Klippe. Ace-Kind steht links am Klippenrand mit dem Rücken zur Kamera, Faust geballt; Ruffy-Kind sitzt rechts
 * auf einem Stein, Hut tief, weint.
 *   const kl = klippe(b);                 // in baue(b): legt Welt und beide Figuren an (kl.ace, kl.ruffy)
 *   kl.zeichne(t, { blick, weint, faust });   // je Bild (ruft fertig() für beide selbst)
 * blick 0…1: 0 = Ace schaut aufs Meer (Hinterkopf), 1 = Kopf über die Schulter zu Ruffy (Gesicht im Halbprofil sichtbar).
 * weint 0…1 (Standard 1), faust 0…1 (Standard 1: Faust gehoben). opt: kamera: false; figuren: false = nur die Welt (eigene Figuren stellen:
 * kl.platzAce, kl.platzRuffy, kl.sitzY). Die Figuren sind von vorn gezeichnet: der „Rücken“ entsteht durch den Hinterkopf (Haar deckt das Gesicht).
 */
export function klippe(b, { kamera = true, figuren = true } = {}) {
  const st = b.stil, BO = 520, hi = gruppe(b, 5), meer = gruppe(b, 12), fe = gruppe(b, 30), vg = gruppe(b, 80);
  [[0xf6c86a, 2700], [0xf3a04e, 1900], [0xe9793f, 1500], [0xd95a3a, 1240], [0xb8463e, 1060]].forEach(([c, y], i) => hi.add(flaeche(st, RE(-900, y - (i ? 0 : 0), 2000, 2800), c, { ordnung: 5 - i })));
  hi.add(flaeche(st, RE(-900, 900, 2000, 1070), 0xf6c86a, { ordnung: 0 }));
  const sonne = form(st, kreis(0, 0, 150, 40), 0xfff0b0, { kontur: 0, ordnung: 6 }); an(sonne, 700, 1010); hi.add(sonne);
  const wolken = []; for (let i = 0; i < 6; i++) { const w = flaeche(st, chaikin([[-260, 0], [-150, 34], [0, 46], [170, 30], [280, 0], [150, -18], [-120, -20]], 2), i % 2 ? 0xc65a48 : 0xf7b678, { ordnung: 7, alpha: 0.85 }); an(w, -300 + i * 330, 1250 + 150 * zufall(3, i) + (i % 2) * 260); w.scale.setScalar(0.7 + 0.8 * zufall(4, i)); hi.add(w); wolken.push(w); }
  meer.add(flaeche(st, RE(-900, 300, 2000, 960), 0x7a4a5e));
  const glanz = []; for (let i = 0; i < 26; i++) { const g = flaeche(st, ellipse(0, 0, 30 + 60 * zufall(11, i), 5, 0, 10), i % 3 ? 0xf6c86a : 0xffe9b0, { ordnung: 1, alpha: 0.8 }); meer.add(g); glanz.push(g); }
  const voegel = []; for (let i = 0; i < 5; i++) { const v = flaeche(st, [[-22, 6], [-8, 0], [0, 6], [8, 0], [22, 6], [8, 3], [0, 9], [-8, 3]], 0x3a2a34, { ordnung: 8 }); hi.add(v); voegel.push(v); }
  // Klippe: Felsnase von links bis über die Bildmitte, Rand rechts fällt steil ab; Gras oben
  const rand = chaikin([[-900, BO], [240, BO + 6], [760, BO], [930, BO - 14], [1010, BO - 60], [980, BO - 240], [1040, BO - 520], [960, BO - 900], [-900, BO - 900]], 2);
  fe.add(form(st, rand, 0x6a5148, { ordnung: 0 }));
  fe.add(flaeche(st, chaikin([[-900, BO], [240, BO + 6], [760, BO], [930, BO - 14], [1010, BO - 60], [900, BO - 66], [700, BO - 44], [200, BO - 40], [-900, BO - 46]], 2), 0x6f8a4a, { ordnung: 1 }));
  for (let i = 0; i < 9; i++) fe.add(flaeche(st, chaikin([[900 - i * 30, BO - 120 - i * 80], [990 - i * 4, BO - 150 - i * 84], [980, BO - 200 - i * 84], [880 - i * 30, BO - 170 - i * 80]], 1), i % 2 ? 0x543e38 : 0x7a6056, { ordnung: 2 }));
  const gras = []; for (let i = 0; i < 40; i++) { const x = -200 + i * 30 + 14 * zufall(15, i), g = flaeche(st, [[-7, 0], [0, 34 + 26 * zufall(16, i)], [7, 0]], i % 2 ? 0x5c7a3e : 0x86a25a, { ordnung: 3 }); an(g, x, BO - 4); fe.add(g); gras.push(g); }
  for (let i = 0; i < 12; i++) { const g = flaeche(st, [[-16, 0], [0, 130 + 90 * zufall(17, i)], [16, 0]], 0x2c3a26, { ordnung: i }); an(g, -40 + i * 100 + 30 * zufall(18, i), 60); vg.add(g); gras.push(g); }   // Gras ganz vorn (dunkel, unscharf gedacht)
  const platzAce = [330, BO - 30], platzRuffy = [720, BO - 34];
  let ace = null, ruffy = null, sitz = null, kappe = null, kappeF = null;
  if (figuren) {
    ace = figur(b, erstelleAceKind, { x: platzAce[0], y: platzAce[1], massstab: 0.56, ebene: 60, name: 'ace' });
    ruffy = figur(b, erstelleRuffyKind, { x: platzRuffy[0], y: platzRuffy[1], massstab: 0.52, ebene: 62, name: 'ruffy', hut: true });
    sitz = sitzKiste(b, { x: platzRuffy[0], boden: BO - 14, breite: 250, hoehe: sitzHoehe(ruffy) - 6, farbe: 0x8a7a70, ebene: 55 });
    // Hinterkopf: Haarfläche über dem Gesicht (liegt eine Ebene über Ace, folgt dem Kopf)
    kappe = gruppe(b, 61); const Ma = masse(ace);
    kappeF = form(st, chaikin([[-0.5, 0.22], [-0.47, 0.6], [-0.3, 0.9], [0, 1.0], [0.3, 0.9], [0.47, 0.6], [0.5, 0.22], [0.36, -0.02], [0.2, 0.06], [0, -0.06], [-0.2, 0.06], [-0.36, -0.02]].map(([x, y]) => [x * Ma.kopfB * 1.04, y * Ma.kopfH * 1.02]), 2), ace.farben?.haar ?? 0x17161d, { kontur: 0.8 });
    for (const x of [-0.2, 0.05, 0.26]) kappeF.add(flaeche(st, chaikin([[x * Ma.kopfB, 0.2 * Ma.kopfH], [(x + 0.05) * Ma.kopfB, 0.55 * Ma.kopfH], [x * Ma.kopfB, 0.85 * Ma.kopfH], [(x + 0.03) * Ma.kopfB, 0.55 * Ma.kopfH]], 1), 0x34323c, { ordnung: 2 }));
    kappe.add(kappeF);
  }
  function zeichne(t = 0, { blick = 0, weint = 1, faust = 1 } = {}) {
    wolken.forEach((w, i) => { w.position.x = ((-300 + i * 330 + t * (6 + i * 2) + 900) % 2700) - 900; });
    glanz.forEach((g, i) => { const u = (t * 0.25 + zufall(12, i)) % 1; g.position.set(700 + (zufall(13, i) - 0.5) * (300 + 900 * (1 - zufall(14, i))), 940 - 600 * zufall(14, i) ** 1.5, 0); g.scale.set(0.4 + Math.sin(u * Math.PI), 1, 1); g.visible = u < 0.85; });
    voegel.forEach((v, i) => { v.position.set(((200 + i * 190 + t * 34) % 1500) - 200, 1330 + 60 * Math.sin(t * 0.6 + i * 2) + i * 40, 0); v.scale.set(1, 0.6 + 0.6 * Math.sin(t * 7 + i), 1); });
    gras.forEach((g, i) => { g.rotation.z = 0.16 * Math.sin(t * 1.9 + i * 0.7) - 0.12; });
    sonne.position.y = 1010 - 6 * Math.sin(t * 0.2);
    if (figuren) {
      const k = ease(klemme(blick)), sA = seiteVon(ace, 'R');
      ruhe(ace, t, { seed: 6, x: platzAce[0], y: platzAce[1] }); gefuehl(ace, 'ernst');
      ace.zustand.dreh = 0.5 * k; ace.zustand.blick = [0.6 * k, -0.1];
      if (faust > 0) { const W = ace.punkte(), M = masse(ace), s = W.oberarm_R.p; armZu(ace, 'R', [s[0] + sA * 96 * M.f, s[1] - (M.OA + M.UA) * mische(0.9, 0.42, ease(faust))], null, 1); ace.zustand.hand.R = 'faust'; ace.zustand.hand.L = 'faust'; }
      fertig(ace);
      const kp = punktWelt(ace, 'kopf', [0, 0]); kappe.visible = k < 0.5; kappeF.position.set(kp[0], kp[1], 0); kappeF.scale.setScalar(Math.abs(ace.wurzel.scale.y)); kappeF.rotation.z = ace.punkte().kopf.a + ace.wurzel.rotation.z;
      ruhe(ruffy, t, { seed: 9, x: platzRuffy[0], y: sitz.fussY }); sitzen(ruffy, sitz.sitzY, 1);
      if (weint > 0) weinen(ruffy, t, weint);
      if ('hutHoch' in ruffy.zustand) { ruffy.zustand.hutHoch = -0.5 * weint; ruffy.zustand.hutWinkel = 0.02; }
      ruffy.knochen.kopf.rotation.z += 0.12 * weint * (seiteVon(ruffy, 'R') > 0 ? 1 : -1) * 0; ruffy.knochen.hals.rotation.z += 0;
      fertig(ruffy);
    }
    if (kamera) b.schaue(540, BO + 520, 1.02, 0);
  }
  return { zeichne, ace, ruffy, sitz, boden: BO, platzAce, platzRuffy, sitzY: sitz?.sitzY };
}

// =====================================================================================================================
//  HUT-HAND  (B07, E10 gespiegelt, P01/P02)
// =====================================================================================================================
/**
 * Eine Hand setzt den Strohhut von oben auf den Kopf (halbnah, rotes Band mittig).
 *   const hh = hutHand(b, shanks, kind, { seite: 'R', variante: 'normal' });    // in baue(b); der Nehmer muss ohne Hut gebaut sein (hut: false)
 *   hh.zeichne(k);  fertig(shanks); fertig(kind);                               // je Bild VOR fertig() beider. k = 0…1
 * k = 0: Geber hält den Hut vor der Brust · 0.55: Hut über dem Kopf des Nehmers · 1: Hut sitzt, Hand liegt noch darauf (danach Hand lösen: k bleibt 1,
 * der Arm des Gebers wird von der Szene weggeführt; hh.sitzt() setzt den Hut dauerhaft). opt: seite (Arm des Gebers), variante 'normal' | 'messer' |
 * 'genaeht' (ab E03 mit Naht), hutMass (Größe des Huts relativ zum Kopf des Nehmers, Standard 1), ebene, spiegel: true (E10: Hut kommt von der anderen Seite).
 * geber = null: nur die Hand fehlt, der Hut senkt sich allein (z. B. eigene Hand: hh.punkt(k) liefert den Ort für greifen()).
 * hh.kam(k) → { x, y, zoom } für die halbnahe Einstellung (Kopf des Nehmers im oberen Drittel, Gesicht ≤ 1/3 Bildbreite).
 */
export function hutHand(b, geber, nehmer, { seite = 'R', variante = 'normal', hutMass = 1, ebene = null, spiegel = false } = {}) {
  const Mn = masse(nehmer), mn = () => Math.abs(nehmer.wurzel.scale.y), ms = (Mn.kopfB * hutMass) / 420;
  const hut = ding(b, erstelleStrohhut, { massstab: ms * Math.abs(nehmer.wurzel.scale.y), ebene: ebene ?? (nehmer.ebene ?? 60) + 1, punkt: 'kopf', variante });
  const kopfOben = () => punktWelt(nehmer, 'kopf', [0, Mn.kopfH * 0.88]);
  const punkt = (k) => {
    const z = kopfOben(), m = mn(), s = (geber ? Math.sign(geber.wurzel.position.x - nehmer.wurzel.position.x) || 1 : 1) * (spiegel ? -1 : 1);
    const a = geber ? [geber.wurzel.position.x - s * 150 * Math.abs(geber.wurzel.scale.y), z[1] + Mn.kopfH * 0.5 * m] : [z[0] + s * 260 * m, z[1] + Mn.kopfH * 0.9 * m];
    const ho = [z[0] + s * 16 * m, z[1] + Mn.kopfH * 0.62 * m], u = klemme(k);
    if (u < 0.55) { const q = ease(u / 0.55); return [mische(a[0], ho[0], q), mische(a[1], ho[1], q) + 70 * m * Math.sin(Math.PI * q)]; }
    const q = ease((u - 0.55) / 0.45); return [mische(ho[0], z[0], q), mische(ho[1], z[1], q)];
  };
  let fest = false;
  return { hut, punkt, sitzt() { fest = true; }, kam(k = 1) { const z = kopfOben(), m = mn(); return { x: z[0], y: z[1] - Mn.kopfH * 0.9 * m + 40 * m * (1 - k), zoom: Math.min(1.9, 330 / (Mn.kopfB * m)) }; },
    zeichne(k = 1) {
      const p = fest ? kopfOben() : punkt(k), m = mn(), u = klemme(k);
      hut.halter.position.set(p[0], p[1], 0); hut.halter.rotation.z = (fest ? 0 : (1 - ease(u)) * -0.28 * Math.sign((geber?.wurzel.position.x ?? 1e9) - nehmer.wurzel.position.x)) + nehmer.punkte().kopf.a * (u > 0.9 || fest ? 1 : 0);
      if (geber && !fest) { greifen(geber, seite, [p[0], p[1] + 250 * ms * m * 0.93], 1, { handWinkel: Math.PI, hand: 'locker' }); geber.zustand.arm[seite] = 'vor'; }
      if (u > 0.8 || fest) { nehmer.knochen.kopf.rotation.z += 0; nehmer.wurzel.position.y -= 6 * m * Math.sin(Math.PI * klemme((u - 0.8) / 0.2)) * (fest ? 0 : 1); }   // Kopf gibt kurz nach
      return p;
    } };
}

// =====================================================================================================================
//  UNTERWASSER-BLICK  (B03, O05; P02 = Gegenbild)
// =====================================================================================================================
const UW = { B03: { tief: 0.5, dunkel: 0.5 }, O05: { tief: 0.75, dunkel: 0.62 }, P02: { gegen: true, dunkel: 0.18 } };
/**
 * Kamera unter Wasser, Blick schräg nach oben zur hellen Oberfläche: Die Figur sinkt als dunkle Gestalt, ein Arm nach oben gestreckt, Blasen steigen,
 * Lichtbalken schwenken. Eigenes Bild ohne Ort.
 *   const uw = unterwasserBlick(b, kind, 'B03');        // in baue(b); fig = schon mit figur() angelegte Figur (Ebene 60)
 *   uw.zeichne(t, { sink, arm });  fertig(kind);        // je Bild VOR fertig(fig). sink 0…1 (0 = dicht unter der Oberfläche, 1 = tief), arm 0…1 (Arm nach oben)
 * fassung: 'B03' | 'O05' | 'P02' oder { tief, dunkel, gegen }. 'P02' = Gegenbild: gleiche Kamera, aber die Figur sitzt oben am Rand, nur die Beine
 * hängen ins Wasser und baumeln (helles Wasser, kein Sinken). Die dunkle Gestalt entsteht durch eine blaue Wasserschicht VOR der Figur.
 */
export function unterwasserBlick(b, fig, fassung = 'B03', { kamera = true } = {}) {
  const F = typeof fassung === 'string' ? UW[fassung] ?? UW.B03 : { tief: 0.5, dunkel: 0.5, ...fassung }, st = b.stil;
  const hi = gruppe(b, 5), li = gruppe(b, 40), vor = gruppe(b, 70), bl = gruppe(b, 75), TOP = 1820;
  [[0x0c2c4e, -200], [0x134a74, 500], [0x1c6a98, 1000], [0x3a94c0, 1380], [0x7cc8e2, 1640], [0xc8f0f6, 1780]].forEach(([c, y], i) => hi.add(flaeche(st, RE(-600, y, 1700, 2400), c, { ordnung: i })));
  const wellen = []; for (let i = 0; i < 14; i++) { const w = flaeche(st, chaikin([[-170, 0], [-60, 22], [60, 20], [170, 0], [60, -12], [-60, -10]], 2), i % 2 ? 0xf4fdff : 0x9adcf0, { ordnung: 7 + i * 0.01, alpha: 0.9 }); hi.add(w); wellen.push(w); }
  const balken = []; for (let i = 0; i < 6; i++) { const w0 = 50 + 60 * zufall(51, i), s = flaeche(st, [[-w0, 0], [w0, 0], [w0 * 3.2, -1900], [-w0 * 1.2, -1900]], 0xd8f6ff, { ordnung: i, alpha: 0.13 + 0.06 * zufall(52, i) }); an(s, 120 + i * 190, TOP); li.add(s); balken.push(s); }
  const wasser = flaeche(st, RE(-600, -400, 1700, 2400), 0x0f3c66, { alpha: F.dunkel }); vor.add(wasser);
  const blasen = []; for (let i = 0; i < 26; i++) { const r = 7 + 20 * zufall(53, i) ** 2, o = new THREE.Object3D(); o.add(flaeche(st, kreis(0, 0, r, 16), 0xe8fbff, { alpha: 0.3 })); o.add(flaeche(st, kreis(-r * 0.3, r * 0.3, r * 0.3, 8), 0xffffff, { alpha: 0.85, ordnung: 1 })); const ring = []; for (let j = 0; j <= 20; j++) { const a = (j / 20) * TAU; ring.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let j = 20; j >= 0; j--) { const a = (j / 20) * TAU; ring.push([Math.cos(a) * (r - 2.5), Math.sin(a) * (r - 2.5)]); } o.add(flaeche(st, ring, 0xd0f4ff, { alpha: 0.9, ordnung: 2 })); bl.add(o); blasen.push(o); }
  const teilchen = []; for (let i = 0; i < 30; i++) { const o = flaeche(st, kreis(0, 0, 2 + 3 * zufall(54, i), 6), 0xbfe6f5, { alpha: 0.5 }); bl.add(o); teilchen.push(o); }
  const M = masse(fig), m = Math.abs(fig.wurzel.scale.y), hoch = (M.kopfH + 1000) * 0;
  function zeichne(t = 0, { sink = F.tief ?? 0.5, arm = 1, x = 540 } = {}) {
    wellen.forEach((w, i) => { w.position.set(((i * 150 + t * (14 + i % 3 * 8)) % 1500) - 200, TOP - 14 + 22 * zufall(55, i) + 6 * Math.sin(t * 2 + i), 0); w.scale.set(0.7 + 0.5 * Math.sin(t * 1.3 + i), 1, 1); });
    balken.forEach((s, i) => { s.rotation.z = -0.16 + 0.07 * Math.sin(t * 0.5 + i * 1.7); s.scale.x = 0.8 + 0.3 * Math.sin(t * 0.8 + i); });
    teilchen.forEach((o, i) => { o.position.set(((zufall(56, i) * 1300 + t * 12 * (0.5 + zufall(57, i))) % 1300) - 100, 200 + 1500 * zufall(58, i) + 20 * Math.sin(t + i), 0); });
    const s = seiteVon(fig, 'R');
    let fy;
    if (F.gegen) {                                  // Gegenbild: sitzt oben, nur die Beine im Wasser, Füße baumeln
      fy = TOP - (M.OS + M.US) * 0.62 * m;
      ruhe(fig, t, { seed: 4, x, y: fy });
      const W = fig.punkte();
      for (const X of ['L', 'R']) { const h = W['oberschenkel_' + X].p, ph = X === 'L' ? 0 : 2.4; beinZu(fig, X, [h[0] + seiteVon(fig, X) * 22 * M.f + 46 * M.f * Math.sin(t * 2.3 + ph), h[1] - (M.OS + M.US) * 0.97], 0.5 * Math.sin(t * 2.3 + ph)); }
    } else {
      fy = mische(TOP - 1150 * m, 420, klemme(sink)) + 14 * Math.sin(t * 0.9);
      ruhe(fig, t, { seed: 4, x: x + 18 * Math.sin(t * 0.6), y: fy, blick: false });
      fig.wurzel.rotation.z = s * (-0.3 - 0.05 * Math.sin(t * 0.7));                                  // Körper kippt nach hinten weg
      const W = fig.punkte(), sch = W.oberarm_R.p, sl = W.oberarm_L.p, k = ease(klemme(arm));
      armZu(fig, 'R', [sch[0] + s * 40 * M.f, sch[1] + (M.OA + M.UA) * mische(-0.6, 0.97, k)], 0, 1); fig.zustand.hand.R = 'locker';
      armZu(fig, 'L', [sl[0] - s * (M.OA + M.UA) * 0.8, sl[1] + 60 * M.f * Math.sin(t * 1.1)], null, 1);
      for (const X of ['L', 'R']) { const h = W['oberschenkel_' + X].p, q = seiteVon(fig, X); beinZu(fig, X, [h[0] + q * (40 + 30 * Math.sin(t * 1.2 + (X === 'L' ? 0 : 2))) * M.f, h[1] - (M.OS + M.US) * 0.93], 0.5); }
      if (fig.zustand.lid != null) fig.zustand.lid = 0.25; gefuehl(fig, 'ernst');
    }
    const kp = kopfPunkt(fig);
    blasen.forEach((o, i) => { const u = (t * (0.28 + 0.2 * zufall(59, i)) + zufall(60, i)) % 1, q = F.gegen ? 0.3 : 1; o.position.set(kp[0] + (zufall(61, i) - 0.5) * 240 * q + 30 * Math.sin(u * 9 + i), (F.gegen ? fy - 300 * m : kp[1]) + u * (TOP - kp[1] + 60), 0); o.scale.setScalar(0.5 + u); o.visible = i < (F.gegen ? 8 : 26) && o.position.y < TOP; });
    if (kamera) b.schaue(540, 960, 1, 0.035 * Math.sin(t * 0.4));
  }
  void hoch;
  return { zeichne, wasser, oben: TOP };
}

// =====================================================================================================================
//  ZEITUNG / STECKBRIEF als Bildfläche  (J01, K01, O11)
// =====================================================================================================================
/**
 * Bildfüllende Zeitung mit Steckbrief (dinge_plus erstelleZeitung) auf Papier-/Holzgrund; das Papier flattert leicht, zwei weitere Blätter liegen darunter.
 *   const zb = zeitungsBild(b, { grund: 'holz' });      // in baue(b)
 *   zb.zeichne(t, { nah, wind });                        // je Bild. nah 0…1: 0 = ganze Zeitung, 1 = Steckbrief mit Foto bildfüllend (für harten Punch-in: nah springt 0 → 1)
 * wind 0…1 = Stärke des Flatterns (Standard 0.5). opt: grund 'holz' | 'papier' | Farbzahl, kamera: false. zb.zeitung = das Ding (zustand.rot).
 * Als Übergang dazu passt ein: { art: 'vordergrund', sorte: 'zeitung' }.
 */
export function zeitungsBild(b, { grund = 'holz', kamera = true } = {}) {
  const st = b.stil, hg = gruppe(b, 10), bl = gruppe(b, 40), GF = { holz: 0x8a5e3a, papier: 0xcbbf9f }[grund] ?? grund, gd = new THREE.Color(GF).multiplyScalar(0.8).getHex();
  hg.add(flaeche(st, RE(-800, -800, 1900, 2800), GF));
  for (let i = 0; i < 8; i++) hg.add(flaeche(st, RE(-800, -300 + i * 330, 1900, -292 + i * 330), gd, { ordnung: 1 }));
  for (let i = 0; i < 30; i++) hg.add(flaeche(st, ellipse(-100 + 1300 * zufall(71, i), -100 + 2100 * zufall(72, i), 40 + 80 * zufall(73, i), 3, 0, 8), gd, { ordnung: 1, alpha: 0.6 }));
  const unter = [];
  for (let i = 0; i < 2; i++) { const o = form(st, RE(-470, -620, 470, 620), i ? 0xd6ccb0 : 0xc9bf9f, { ordnung: i * 3 }); for (let y = -520; y < 560; y += 40) o.add(flaeche(st, RE(-400, y, 400 - ((y * 7) % 130), y + 9), 0x9a917c, { ordnung: i * 3 + 1 })); an(o, 540 + (i ? 70 : -80), 930 + (i ? -60 : 50), i ? 0.13 : -0.1); bl.add(o); unter.push(o); }
  const zeitung = ding(b, erstelleZeitung, { massstab: 1.82, ebene: 50, punkt: 'mitte' });
  const schatten = flaeche(st, RE(-490, -640, 490, 640), 0x000000, { alpha: 0.22, ordnung: 9 }); bl.add(schatten);
  function zeichne(t = 0, { nah = 0, wind = 0.5 } = {}) {
    const fl = wind * (0.018 * Math.sin(t * 2.3) + 0.01 * Math.sin(t * 5.1));
    zeitung.zustand.rot = 0.03 + fl; zeitung.neu();
    zeitung.halter.position.set(540 + 8 * wind * Math.sin(t * 1.1), 960 + 6 * wind * Math.sin(t * 1.7), 0);
    an(schatten, zeitung.halter.position.x + 18, zeitung.halter.position.y - 22, 0.03 + fl * 0.5);
    unter.forEach((o, i) => { o.rotation.z = (i ? 0.13 : -0.1) + wind * 0.012 * Math.sin(t * 1.9 + i * 2); });
    if (kamera) b.schaue(mische(540, 540, nah), mische(960, 960 + 36 * 1.82, nah), mische(1, 1.55, nah) + 0.012 * Math.sin(t * 0.5), 0.004 * Math.sin(t * 0.7));
  }
  return { zeichne, zeitung };
}
