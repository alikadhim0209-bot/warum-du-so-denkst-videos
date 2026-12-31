// Strichfiguren: parametrischer Baukasten fuer alle Figuren der Folgen.
//   const f = new Figur(LOOKS.dale, { groesse: 1, licht: 'tag' });  szene.add(f.g);  f.g.position.set(x, 0, z);
//   je Bild: f.zeige({ haltung: 'geht', gier: 0.4, gesicht: { mund: 'grinsen' } }, cam, t);
import * as THREE from 'three';
import { TUSCHE, HELL, TAU, GR, kl, mi, we, zuf, farbe, kreisverlauf, setzeLicht, flaeche, linie, kreis, pinsel, kurve, gelenk, gliedweg, schlauch, heller, dunkler, mhex } from './figur_mal.js';
import { malKopf, malKopfHinten, FRISUREN, hut as malHut, kugel } from './figur_kopf.js';
import { malRumpf, malSchmuck, malHinten, breite, saumlang, flausch } from './figur_rumpf.js';
import { malRequisite, requisitenraum, REQUISITEN } from './figur_requisiten.js';
import { stellung, festigen, mischen, gesamtdrehung, ARM, BEIN, HOCH, HALTUNGEN, ARME, BEINE } from './figur_posen.js';
import { LOOKS, PASSANTEN, variante } from './figur_looks.js';
export { LOOKS, PASSANTEN, variante, HALTUNGEN, ARME, BEINE, FRISUREN, REQUISITEN };

// Weg je Umlauf von laufphase (Meter bei Groesse 1): laufphase = weg / (SCHRITT.geht * groesse), dann rutschen die Fuesse nicht
export const SCHRITT = { geht: 0.96, rennt: 1.9, hinkt: 0.48, schleicht: 0.96 };
export const RADIUS = 0.3; // Kopfradius in Metern bei Groesse 1 (Gesamthoehe 1,74 m)
const V3 = THREE.Vector3;

// Lichtstimmungen: ton = Faerbung der Endfarben, rand = Lichtkante, seite = woher das Licht kommt (-1 links, 1 rechts)
const STUFE = { tag: { sat: 1.14, con: 1.07, lift: [0, 0.004, 0.03] }, abend: { sat: 1.3, con: 1.12, lift: [0.01, 0, 0.05] }, regen: { sat: 1.12, con: 1.12, lift: [0, 0.008, 0.03] }, vorgabe: { sat: 1.16, con: 1.08, lift: [0, 0, 0.02] } };
export const LICHT = {
  tag: { ton: '#ffffff', stufe: STUFE.tag, seite: -1 },
  abend: { ton: '#f0dcf2', stufe: STUFE.abend, seite: -1, rand: '#ffc08a' },
  nacht: { ton: '#d3d5f0', stufe: STUFE.vorgabe, seite: 1, rand: '#ff9d3c' },
  regen: { ton: '#f9fafd', stufe: STUFE.regen, seite: -1 },
  regeninnen: { ton: '#e2e6ec', stufe: STUFE.regen, seite: -1 },
  innen: { ton: '#ffffff', stufe: STUFE.tag, seite: 1 },
};

// ---------- Hilfen fuer Regie ----------
// mische(a, b, u): Uebergang zwischen zwei Posen, u = 0..1
export const mische = (a, b, u) => ({ ...(u < 0.5 ? a : b), misch: { a, b, u: kl(u) } });
// posenspur([[t, pose, dauer?], ...], t): haelt jede Pose und geht in 'dauer' Sekunden (Vorgabe 0.22) weich in sie ueber
export function posenspur(K, t) {
  let i = 0;
  while (i < K.length - 1 && K[i + 1][0] <= t) i++;
  const [t0, p, d = 0.22] = K[i];
  if (i === 0 || t >= t0 + d) return p;
  const u = (t - t0) / d, w = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; // schwingt leicht ueber
  return { ...p, misch: { a: K[i - 1][1], b: p, u: kl(w, 0, 1.12) } };
}
// Mundoeffnung 0..1 aus dem Zeitplan; von/bis begrenzen die Rede (Sekunden)
export function redet(plan, t, von = -1e9, bis = 1e9) {
  if (!plan || t < von || t > bis) return 0;
  const w = (plan.w || plan).find((k) => t >= k.t && t < k.e);
  if (!w) return 0;
  const n = Math.max(1, (w.w.toLowerCase().match(/[aeiouy]+/g) || [1]).length), u = (t - w.t) / Math.max(0.05, w.e - w.t);
  return kl(0.12 + 0.88 * Math.pow(Math.abs(Math.sin(Math.PI * n * u)), 0.7) * (0.55 + 0.45 * zuf(Math.floor(w.t * 97), Math.floor(u * n))));
}
// Mundbewegung ohne Zeitplan
export const plappert = (t, k = 0) => kl(0.5 + 0.5 * Math.sin(t * 21 + k) * Math.cos(t * 7.3 + k * 2));

const wickel = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
// echte Blickrichtung (0 = zur Kamera, + = nach rechts) -> gezeichnete Drehung: Gesicht bleibt laenger sichtbar als in Wirklichkeit
const zeichendrehung = (f) => { const s = Math.sign(f) || 1, g = Math.abs(f) / GR, K = [[0, 0], [40, 36], [90, 58], [118, 68], [142, 128], [180, 180]]; let i = 0; while (i < 4 && K[i + 1][0] < g) i++; return s * mi(K[i][1], K[i + 1][1], (g - K[i][0]) / (K[i + 1][0] - K[i][0])) * GR; };

// ---------- Zeichnen ----------
const HAND = 0.147, GLIED = 0.127;
function malHand(c, S, k, L, look, z) {
  const [x, y] = [S['h' + k][0], -S['h' + k][1]], form = z.form, w = -(S['fw' + k] ?? 0), ld = L.licht;
  const finger = (a, len, d = GLIED * 0.92) => linie(c, [[x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len]], d, TUSCHE);
  if (form === 'finger') finger(w, 0.38);
  else if (form === 'daumen') finger(w, 0.32, GLIED * 1.1);
  else if (form === 'offen') for (const d of [-0.75, -0.25, 0.25, 0.75]) finger(w + d, 0.29, GLIED * 0.72);
  else if (form === 'schale') for (const d of [-0.5, -0.12, 0.26]) finger(w + d, 0.32, GLIED * 0.72);
  else if (form === 'klein') { const a = w; for (const s of [-1, 1]) { const m = [x + Math.cos(a + s * 0.75) * 0.24, y + Math.sin(a + s * 0.75) * 0.24]; linie(c, [[x, y], m, [m[0] + Math.cos(a - s * 0.1) * 0.13, m[1] + Math.sin(a - s * 0.1) * 0.13]], GLIED * 0.72, TUSCHE); } }
  else if (form === 'drei') for (const d of [-0.42, 0, 0.42]) finger(w + d, 0.34, GLIED * 0.78);
  else if (form === 'zwei') for (const d of [-0.28, 0.28]) finger(w + d, 0.36, GLIED * 0.8);
  kreis(c, x, y, HAND, TUSCHE, HAND * 0.98);
  // Glanzpunkt der Faust
  const gx = x + HAND * 0.05 * (ld.seite || -1), gy = y - HAND * 0.04;
  if (L.gross > 150) {
    // nah: weicher Glanz auf der Kugel statt Lichtpunkt
    const s = ld.seite || -1;
    c.fillStyle = kreisverlauf(c, x + s * HAND * 0.3, y - HAND * 0.35, 0, HAND * 0.8, [[0, '#8d7480', 0.75], [0.5, '#5a434c', 0.45], [1, TUSCHE, 0]]);
    c.beginPath(); c.arc(x, y, HAND * 0.93, 0, TAU); c.fill();
    pinsel(c, [[x + s * HAND * 0.66, y - HAND * 0.12], [x + s * HAND * 0.52, y - HAND * 0.5], [x + s * HAND * 0.14, y - HAND * 0.68]], HAND * 0.13, '#efe4e8', { a: 0.85, spitz: [0.3, 0.3] });
    if (ld.rand) { c.beginPath(); c.arc(x, y, HAND * 0.82, ld.seite > 0 ? 2.4 : -0.7, ld.seite > 0 ? 3.9 : 0.8); c.lineWidth = 0.022; c.strokeStyle = farbe(ld.rand, 0.6); c.stroke(); }
    return;
  }
  c.save();
  c.translate(gx, gy);
  c.rotate(-0.4);
  c.beginPath();
  c.ellipse(0, 0, HAND * 0.33, HAND * 0.31, 0, 0, TAU);
  c.fillStyle = farbe('#efe4e8', 0.96);
  c.fill();
  c.beginPath();
  c.ellipse(HAND * 0.05, HAND * 0.07, HAND * 0.17, HAND * 0.13, 0, 0, TAU);
  c.fillStyle = farbe(TUSCHE);
  c.fill();
  c.restore();
  if (ld.rand) { c.beginPath(); c.arc(x, y, HAND * 0.82, ld.seite > 0 ? 2.4 : -0.7, ld.seite > 0 ? 3.9 : 0.8); c.lineWidth = 0.022; c.strokeStyle = farbe(ld.rand, 0.8); c.stroke(); }
}
function malUhr(c, Q, look, L) {
  // Armband quer zum Unterarm, kurz vor der Faust
  const i = Q.length - 2, a = Q[i - 1], b = Q[Q.length - 1], w = Math.atan2(b[1] - a[1], b[0] - a[0]), f = look.uhrfarbe || '#f0bf2e', d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = b[0] - ((b[0] - a[0]) / d) * 0.27, y = b[1] - ((b[1] - a[1]) / d) * 0.27, g = look.uhrgross || 1;
  c.save();
  c.translate(x, y);
  c.rotate(w);
  c.scale(g, g);
  flaeche(c, [[-0.07, -0.1], [0.07, -0.1], [0.07, 0.1], [-0.07, 0.1]], f, 0.024, { ecke: 0.4 });
  kreis(c, 0, 0, 0.1, heller(f, 0.2), 0.1, 0.024);
  kreis(c, 0, 0, 0.066, '#fffdf6', 0.066);
  linie(c, [[0, 0], [0.03, -0.035]], 0.014);
  linie(c, [[0, 0], [-0.035, 0]], 0.014);
  c.restore();
}
// S: gefestigte Stellung (Kopfradien, y nach oben), L: {px, lw, licht, t, ...}
export function malFigur(c, S, L, look, z) {
  const { px, licht, t } = L, P = (p) => [p[0], -p[1]], lwK = L.lwK, rand = licht.rand, lichtS = licht.seite || -1;
  const gd = { seite: -lichtS * -1, rand, glanzstaerke: mi(0.16, 0.5, kl((L.gross - 50) / 130)) };
  const bein = (k) => {
    const h = P(S['b' + k]), f = [...S['f' + k]], heb = S['heb' + k] || 0, zeh = (S.zeh[k === 'r' ? 0 : 1]) * mi(0.75, 1, S.zehq ?? 1);
    const knoe = P([f[0], f[1] + 0.075]), ges = S.gesdreh || 0;
    const K = gelenk([h[0], -h[1]], [knoe[0], -knoe[1]], Math.max(BEIN * (z.bein || 1), 0.1), S['k' + k]), Q = gliedweg(h, P(K), knoe, 0.34);
    schlauch(c, Q, GLIED, gd);
    // Schuh: kurzer Strich mit runder Kappe
    const a = -heb * Math.sign(zeh || 1) + ges, s = look.schuhe === 'haus' ? 1.35 : 1, l = 0.34 * zeh * (0.95 + 0.1 * s), e = [knoe[0] + Math.cos(a) * l, knoe[1] + Math.sin(a) * l];
    const m = [mi(knoe[0], e[0], 0.55), mi(knoe[1], e[1], 0.55) - 0.012];
    linie(c, [knoe, e], GLIED * 1.02, TUSCHE);
    c.save();
    c.translate(mi(knoe[0], e[0], 0.72), mi(knoe[1], e[1], 0.72));
    c.rotate(a);
    kreis(c, 0, -0.008, 0.125 * s, look.schuhe === 'haus' ? '#b8764a' : look.schuhfarbe || TUSCHE, 0.074 * s, look.schuhe === 'haus' || look.schuhfarbe ? 0.032 : 0);
    if (look.schuhe === 'haus') kreis(c, 0.05 * Math.sign(l), -0.06, 0.045, '#f3e4cf', 0.035, 0.012);
    else if (L.gross > 90) pinsel(c, [[-0.06, -0.045], [0, -0.06], [0.06, -0.045]], 0.018, '#7a6068', { a: 0.6 });
    c.restore();
  };
  const arm = (k) => {
    const s = P(S['s' + k]), h = P(S['h' + k]), K = gelenk(S['s' + k], S['h' + k], ARM * (z.arm || 1) * (S['al' + k] || 1), S['e' + k]), Q = gliedweg(s, P(K), h, 0.42), wt = z.haelt[k], d = GLIED * (z.armdick?.[k] || 1);
    if (look.aermel) {
      // weiter Aermel bis kurz vor die Faust
      const n = Math.floor(Q.length * (look.kleidung === 'robe' ? 0.8 : 0.86)), E = Q.slice(0, n), weit = look.kleidung === 'robe' ? 0.42 : 0.3, A = [], B = [];
      E.forEach((p, i) => { const a = E[Math.max(0, i - 1)], b = E[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = mi(0.13, weit / 2, i / (n - 1)); A.push([p[0] - ((b[1] - a[1]) / l) * hw, p[1] + ((b[0] - a[0]) / l) * hw]); B.push([p[0] + ((b[1] - a[1]) / l) * hw, p[1] - ((b[0] - a[0]) / l) * hw]); });
      schlauch(c, Q, d, gd);
      const pelz = look.kleidung === 'pelzmantel', H = [...A, ...B.reverse()];
      flaeche(c, pelz ? flausch(H, -0.05, 0.12) : H, look.aermel, L.lw * 1.0, { ecke: pelz ? 0.3 : 0.7 });
      pinsel(c, E.slice(1, -1).map((p) => [p[0] - lichtS * -0.05, p[1] + 0.04]), 0.07, dunkler(look.aermel, 0.5), { a: 0.4 });
      if (!pelz) linie(c, [A[n - 1], [mi(A[n - 1][0], H[n][0], 0.5), mi(A[n - 1][1], H[n][1], 0.5)], H[n]], 0.05, look.besatz || heller(look.aermel, 0.35));
    } else schlauch(c, Q, d, gd);
    const uhr = z.uhr === undefined ? look.uhr : z.uhr;
    if (uhr === k) malUhr(c, Q, look, L);
    if (wt) {
      const o = typeof wt === 'object' ? wt : {}, name = typeof wt === 'string' ? wt : o.was;
      c.save();
      c.translate(h[0], h[1]);
      c.rotate((S['w' + k] || 0) + (o.winkel || 0));
      const sp = (o.spiegel ?? (SEITLICH.has(name) && z.dir < 0)) ? -1 : 1, g = (o.gross || 1) / 30;
      c.scale(g * sp, g);
      malRequisite(c, wt, { w: (L.lw * 30) / (o.gross || 1) * 1.05, t, o, nass: z.nass, licht, TUSCHE, farbe, flaeche, linie, kreis, pinsel });
      c.restore();
    }
    malHand(c, S, k, L, look, { form: (typeof z.handform === 'string' ? z.handform : z.handform?.[k]) ?? (wt ? null : S['form' + k]) });
  };
  c.lineJoin = 'round';
  const kopfum = (fn) => { c.save(); const p = P(S.kopf); c.translate(p[0], p[1]); c.rotate(S.kopfneig + z.kopfneig); c.scale(1 - 0.22 * z.stauch, 1 + 0.3 * z.stauch); fn(); c.restore(); };
  const rumpfum = (fn) => { c.save(); const p = P(S.h); c.translate(p[0], p[1]); c.rotate(S.neig); c.scale(1 - 0.35 * z.stauch, 1 + 0.5 * z.stauch); fn(); c.restore(); };
  const K = { gier: z.gier, nick: z.nick, gesicht: z.gesicht, t, wind: z.wind, nass: z.nass, schweiss: z.schweiss, traenen: z.traenen, brille: z.brille, hut: z.hut, hutversatz: z.hutversatz, hutopt: z.hutopt, px, lw: lwK, licht };
  // Mantelsaum folgt den Beinen
  let mantel = null;
  const lang = z.lang;
  if (lang && !S.liegt) {
const a = [S.fr[0] - S.h[0], S.fr[1] - S.h[1]], b = [S.fl[0] - S.h[0], S.fl[1] - S.h[1]], ly = S.sitz ? Math.min(lang, 0.32) : lang * kl((S.h[1] - Math.min(S.fr[1], S.fl[1])) / HOCH, 0.35, 1.1), u = kl(ly / 2.1);
    const x0 = Math.min(a[0], b[0]) * u, x1 = Math.max(a[0], b[0]) * u, weit = { kleid: 0.98, robe: 0.95, pelzmantel: 0.92, bademantel: 0.8, regenmantel: 0.86, kittel: 0.76 }[look.kleidung] || 0.85;
    mantel = { lang: ly, breit: Math.max(weit, (x1 - x0) / 2 + 0.3) * (look.statur?.breit || 1), x: (x0 + x1) / 2 - Math.sin(S.neig) * ly * 0.8 + z.wind * 0.3 * ly + 0.02 * Math.sin(t * 3) };
  }
  const R = { dreh: z.koerper, lw: L.lw, px, licht, t, wind: z.wind, nass: z.nass, mantel };
  const fern = (k) => S['fern' + k] > 0.5, vorn = (k) => { if (S['vor' + k] > 0.5) return true; if (S['vor' + k] < -0.3) return false; const d = Math.hypot(S['h' + k][0] - S.kopf[0], S['h' + k][1] - S.kopf[1]); return d < 1.08 + (z.haelt[k] ? Math.min(0.9, (requisitenraum(z.haelt[k]) / 30) * 0.6) : 0); };
  const hint = Math.abs(z.koerper) > 1.9;
  if (z.nurArme) { for (const k of z.nurArme) arm(k); return; } // Arme vor dem Tisch (Pose-Feld nurArme: 'lr')
  kopfum(() => malKopfHinten(c, K, look));
  if (z.nurKopf) { kopfum(() => malKopf(c, K, look)); return; }
  rumpfum(() => malHinten(c, R, look));
  for (const k of ['l', 'r']) if (fern(k) && !vorn(k)) arm(k);
  const nah = z.koerper > 0 ? 'l' : 'r', andere = nah === 'l' ? 'r' : 'l';
  if (S.sitz) { bein(andere); if (hint) bein(nah); } else { bein(andere); bein(nah); }
  rumpfum(() => malRumpf(c, R, look));
  if (S.sitz && !hint) { if (Math.abs(z.koerper) < 0.35) bein(andere); bein(nah); }
  if (z.gurt) rumpfum(() => malGurt(c, R, look, z.gurt));
  rumpfum(() => malSchmuck(c, R, look, { goldkette: z.goldkette, medaille: z.medaille, halskrause: z.halskrause }));
  for (const k of ['l', 'r']) if (!fern(k) && !vorn(k)) arm(k);
  kopfum(() => malKopf(c, K, look));
  for (const k of ['l', 'r']) if (vorn(k)) arm(k);
  if (z.vorne) z.vorne(c, S, L);
}
function malGurt(c, R, look, g) {
  const s = g === 'l' ? -1 : 1, B = (y) => breite(look, y);
  c.save();
  const P = [[s * B(-1.9) * 0.8, -1.98], [s * 0.18, -1.25], [-s * B(-0.45) * 0.86, -0.46]];
  linie(c, P, 0.24); linie(c, P, 0.18, '#3b3d4c'); c.setLineDash([0.07, 0.06]); linie(c, P.map(([x, y]) => [x + 0.05, y]), 0.014, '#c9ccd8', 0.8); c.setLineDash([]);
  linie(c, [[-B(-0.45) * 0.9, -0.5], [B(-0.45) * 0.9, -0.5]], 0.22); linie(c, [[-B(-0.45) * 0.9, -0.5], [B(-0.45) * 0.9, -0.5]], 0.16, '#3b3d4c');
  flaeche(c, [[-s * 0.42 - 0.11, -0.6], [-s * 0.42 + 0.11, -0.6], [-s * 0.42 + 0.11, -0.4], [-s * 0.42 - 0.11, -0.4]], '#d9dde8', 0.026, { ecke: 0.3 }); kreis(c, -s * 0.42, -0.5, 0.05, '#4a4c5a');
  c.restore();
}
const SEITLICH = new Set(['axt', 'schlauchduese', 'gartenschlauch', 'giesskanne', 'lampe', 'geige', 'bogen', 'schlosserhammer', 'tasse', 'regenschirmzu', 'brecheisen', 'geigenkasten', 'cocktail', 'saft', 'latte']);

// ---------- Strichstaerke ----------
// im Original gemessen: Kontur (Bildpunkte bei 1280 Hoehe) = 0.42 * Kopfradius^0.58
export const strichstaerke = (px1280) => kl((0.47 * Math.pow(Math.max(3, px1280), 0.58)) / Math.max(3, px1280), 0.036, 0.15);

// gemeinsamer weicher Fleck fuer den Bodenschatten
let fleckTex = null;
const holeFleck = () => {
  if (fleckTex) return fleckTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [u, a] of [[0, 1], [0.35, 0.72], [0.7, 0.22], [1, 0]]) g.addColorStop(u, `rgba(255,255,255,${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  fleckTex = new THREE.CanvasTexture(cv);
  return fleckTex;
};
const bildhoehe = () => { if (Figur.bildhoehe) return Figur.bildhoehe; try { if (globalThis.BILDFORMAT > 1) return Math.round(+(new URLSearchParams(location.search).get('w') || 1920) / globalThis.BILDFORMAT); return Math.round(+(new URLSearchParams(location.search).get('w') || 1080) * (16 / 9)); } catch { return 1920; } };
const geoE = new THREE.PlaneGeometry(1, 1);

export class Figur {
  constructor(look, { groesse = 1, licht = 'tag', schatten = true, bodenschatten = true, guete = 1.45, nebel = true, ordnung = 2, saat } = {}) {
    this.look = saat === undefined ? look : { ...look, saat };
    this.groesse = groesse * (look.groesse || 1);
    this.licht = licht;
    this.schatten = schatten;
    this.bodenschatten = bodenschatten;
    this.guete = guete;
    this.r = RADIUS * this.groesse;
    this.stand = festigen(stellung({ sitz: 0.45 / this.r }, 0, 0), 0); // ruhig stehend, damit kopfpunkt() und hand() schon vor dem ersten zeige() etwas liefern
    this.cv = document.createElement('canvas');
    this.cv.width = this.cv.height = 16;
    this.ctx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: nebel, side: THREE.DoubleSide });
    this.mat.color.setScalar(HELL);
    this.netz = new THREE.Mesh(geoE, this.mat);
    this.netz.userData.kind = 'figure';
    // zweiter Durchgang schreibt nur Tiefe, damit spaeter gezeichnete Scheiben, Rauch und Regen richtig davor/dahinter liegen
    this.tiefe = new THREE.Mesh(geoE, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.5, colorWrite: false, side: THREE.DoubleSide }));
    // Karte und alphaTest stehen am Material selbst: three uebertraegt beides auf das Tiefenmaterial des Schattens
    this.wurf = new THREE.Mesh(geoE, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.45, transparent: true, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.wurf.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.45, side: THREE.DoubleSide });
    this.wurf.castShadow = true;
    this.wurf.userData.kind = this.tiefe.userData.kind = 'noink';
    this.fleck = new THREE.Mesh(geoE, new THREE.MeshBasicMaterial({ map: holeFleck(), color: 0x120f1c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    this.fleck.rotation.x = -Math.PI / 2;
    this.fleck.userData.kind = 'noink';
    this.g = new THREE.Group();
    this.halter = new THREE.Group();
    this.wurfhalter = new THREE.Group();
    this.bodenhalter = new THREE.Group();
    this.halter.add(this.netz, this.tiefe);
    this.wurfhalter.add(this.wurf);
    this.bodenhalter.add(this.fleck);
    this.g.add(this.halter, this.wurfhalter, this.bodenhalter);
    for (const m of [this.netz, this.tiefe, this.wurf, this.fleck]) { m.frustumCulled = false; m.renderOrder = ordnung; m.receiveShadow = false; }
    this.fleck.renderOrder = ordnung - 1;
    this.g.userData.figur = this;
  }
  entsorgen() { this.tex.dispose(); this.mat.dispose(); this.g.removeFromParent(); }
  // Weltpunkt eines Punktes der Figur (Meter, x nach rechts im Bild, y nach oben, Ursprung am Boden), nach zeige()
  punkt(x, y, z = 0) { return this.halter.localToWorld(new V3(x, y, z)); }
  hand(k = 'r') { return this.punkt(this.stand['h' + k][0] * this.r, this.stand['h' + k][1] * this.r); }
  kopfpunkt() { return this.punkt(this.stand.kopf[0] * this.r, this.stand.kopf[1] * this.r); }

  zeige(pose = {}, cam, t = 0) {
    const look = this.look, r = this.r, g = this.g;
    if (pose.sichtbar === false) { g.visible = false; return this; }
    g.visible = true;
    // ---------- Lage zur Kamera ----------
    cam.updateMatrixWorld();
    g.updateWorldMatrix(true, false);
    const ort = new V3().setFromMatrixPosition(g.matrixWorld), wq = g.getWorldQuaternion(new THREE.Quaternion()), ws = g.getWorldScale(new V3()).x;
    const cr = new V3(), cu = new V3(), cz = new V3();
    cam.matrixWorld.extractBasis(cr, cu, cz);
    // aufrecht stehende Ebene quer zur Blickrichtung; ab 25 Grad Kameraneigung kippt sie mit, bei Rollen dreht sie nicht mit
    const waag = new V3(cz.x, 0, cz.z);
    if (waag.lengthSq() < 1e-4) waag.set(-cu.x, 0, -cu.z).multiplyScalar(Math.sign(cz.y) || 1);
    waag.normalize();
    const nickK = Math.asin(kl(cz.y, -1, 1)), kipp = pose.kippt ?? this.kippt, rest = kipp === undefined ? Math.sign(nickK) * Math.max(0, Math.abs(nickK) - 0.44) : kipp * nickK;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-rest, Math.atan2(waag.x, waag.z), 0, 'YXZ'));
    this.halter.quaternion.copy(wq).invert().multiply(q);
    const vorz = pose.tiefe || 0;
    this.halter.position.copy(new V3(waag.x, 0, waag.z).multiplyScalar(vorz / ws).applyQuaternion(wq.clone().invert()));
    this.halter.updateMatrixWorld();
    const rechts = new V3(1, 0, 0).applyQuaternion(q);
    // ---------- Richtung ----------
    const winkelVon = (n) => {
      let d;
      if (n?.isObject3D) d = n.getWorldPosition(new V3()).sub(ort);
      else if (n?.isVector3) d = n.clone().sub(ort);
      else if (Array.isArray(n)) d = new V3(...n).sub(ort);
      else d = new V3(Math.cos(n), 0, -Math.sin(n));
      return Math.atan2(d.dot(rechts), d.dot(waag));
    };
    const vor = HALTUNGEN[pose.haltung || 'steht']?.[2] || {};
    let phi = 0, s, gier, koerper;
    if (pose.nach !== undefined) {
      phi = winkelVon(pose.nach); s = Math.sin(phi); koerper = zeichendrehung(phi) * 0.92; gier = zeichendrehung(phi);
    } else {
      s = pose.richtung ?? vor.sig ?? 0; koerper = s * 0.62; gier = s * 0.62;
      if (pose.hinten) { koerper = Math.PI - koerper; gier = Math.PI - gier; }
    }
    if (pose.koerper !== undefined) koerper = pose.hinten ? Math.PI - pose.koerper * 1.05 : pose.koerper * 1.05;
    if (pose.schaut !== undefined) gier = zeichendrehung(winkelVon(pose.schaut));
    if (pose.gier !== undefined) gier = pose.hinten && pose.kopfvorn !== true ? Math.PI - pose.gier * 1.05 : pose.gier * 1.05;
    const dir = s < 0 ? -1 : 1;
    // ---------- Stellung ----------
    const d1 = wickel(koerper), sitz = (pose.sitzhoehe ?? 0.45) / r / ws;
    const rechne = (p) => { const sg = p === pose ? s : p.richtung ?? (p.nach !== undefined || pose.nach !== undefined ? s : HALTUNGEN[p.haltung || 'steht']?.[2]?.sig ?? 0); return gesund(festigen(stellung({ ...p, sitz: (p.sitzhoehe ?? pose.sitzhoehe ?? 0.45) / r / ws }, t + (look.saat || 0) * 1.7, sg), d1), p); };
    const bl = (look.bein || 1) * (pose.beinlang || 1), dHoch = HOCH * (bl - 1);
    const gesund = (F, p) => {
      // Beinlaenge der Figur: Huefte und alles darueber anheben (nicht beim Sitzen/Liegen)
      const anteil = F.sitz || F.liegt ? 0 : dHoch;
      if (anteil) for (const k of ['h', 'kopf', 'sr', 'sl', 'hr', 'hl', 'br', 'bl']) F[k] = [F[k][0], F[k][1] + anteil];
      const zu = (v) => { if (v?.isObject3D) v = v.getWorldPosition(new V3()); if (v?.isVector3) { return this.#ebene(v, cam, q, r); } return [v[0] / r, v[1] / r]; };
      for (const k of ['r', 'l']) {
        const hz = p.hand?.[k]; if (hz) { F['h' + k] = zu(hz.ziel || hz); if (hz.ellbogen) F['e' + k] = hz.ellbogen; if (hz.form) F['form' + k] = hz.form; if (hz.vor !== undefined) F['vor' + k] = hz.vor ? 1 : -1; if (hz.winkel !== undefined) F['w' + k] = hz.winkel; if (hz.zeig !== undefined) F['fw' + k] = hz.zeig; }
        const fz = p.fuss?.[k]; if (fz) F['f' + k] = zu(fz);
      }
      if (p.neigung) { const m = F.h, a = p.neigung, D = (q0) => { const x = q0[0] - m[0], y = q0[1] - m[1]; return [m[0] + x * Math.cos(a) + y * Math.sin(a), m[1] + y * Math.cos(a) - x * Math.sin(a)]; }; for (const k of ['kopf', 'sr', 'sl', ...(p.hand?.r ? [] : ['hr']), ...(p.hand?.l ? [] : ['hl'])]) F[k] = D(F[k]); F.neig += a; F.kopfneig += a * 0.5; }
      return gesamtdrehung(F, (F.dreh || 0) + (p.dreh || 0));
    };
    let S = pose.misch ? mischen(rechne(pose.misch.a), rechne(pose.misch.b), pose.misch.u) : rechne(pose);
    const stauch = (pose.stoss || 0) + (S.stauch || 0);
    if (pose.versatz) { const [dx, dy] = [pose.versatz[0] / r, pose.versatz[1] / r]; for (const k of ['h', 'kopf', 'sr', 'sl', 'hr', 'hl', 'br', 'bl', 'fr', 'fl']) S[k] = [S[k][0] + dx, S[k][1] + dy]; }
    if (stauch) { const y0 = S.h[1]; S.kopf = [S.kopf[0], y0 + (S.kopf[1] - y0) * (1 + 0.42 * stauch)]; for (const k of ['sr', 'sl']) S[k] = [S[k][0], y0 + (S[k][1] - y0) * (1 + 0.5 * stauch)]; if (stauch < 0 && !S.sitz) { const ab = -stauch * 0.6; for (const k of ['h', 'kopf', 'sr', 'sl', 'br', 'bl']) S[k] = [S[k][0], S[k][1] - ab]; } }
    if (pose.kopfversatz) S.kopf = [S.kopf[0] + pose.kopfversatz[0] / r, S.kopf[1] + pose.kopfversatz[1] / r];
    this.stand = S;
    // ---------- Gesicht ----------
    const gG = { augen: 'offen', brauen: undefined, mund: 'zu', ...(look.gesicht || {}), ...(vor.augen ? { augen: vor.augen, brauen: undefined } : {}), ...(vor.mund ? { mund: vor.mund } : {}), ...(vor.brauen ? { brauen: vor.brauen } : {}) };
    const eigen = pose.misch ? (pose.misch.u < 0.5 ? pose.misch.a.gesicht : pose.misch.b.gesicht) || pose.gesicht : pose.gesicht;
    if (eigen?.augen && !eigen.brauen) gG.brauen = undefined;
    Object.assign(gG, typeof eigen === 'string' ? GESICHTER[eigen] : eigen || {});
    if (typeof gG.art === 'string') Object.assign(gG, GESICHTER[gG.art]);
    gG.brauen ??= { halb: 'normal', muede: 'traurig', wuetend: 'wuetend', weit: 'keine', flach: 'keine', gekniffen: 'traurig', strahlend: 'hoch', zu: 'normal', gross: 'traurig', tot: 'keine', dollar: 'hoch' }[gG.augen] || 'normal';
    gG.blick = pose.blick || [0, 0];
    gG.sprechen = kl(pose.sprechen || 0);
    gG.roetung = pose.roetung || gG.roetung || 0;
    gG.bart = pose.bart; gG.bartrutsch = pose.bartrutsch || 0;
    // Blinzeln: alle paar Sekunden, je Figur versetzt
    if (pose.blinzeln !== false && ['offen', 'halb', 'muede', 'gross'].includes(gG.augen)) { const T = 3.3 + (look.saat || 0) * 0.6, u = (t + (look.saat || 0) * 3.1) % T; if (u > T - 0.13) gG.augen = 'zu'; }
    // ---------- Requisiten ----------
    let haelt = pose.haelt === undefined ? vor.haelt : pose.haelt;
    const haupt = pose.seite ? (pose.seite < 0 ? 'l' : 'r') : dir < 0 ? 'l' : 'r';
    haelt = !haelt ? {} : typeof haelt === 'string' || typeof haelt === 'function' || haelt.was ? { [haupt]: haelt } : haelt;
    // ---------- Groesse im Bild, Ausschnitt, Aufloesung ----------
    const licht = { ...(typeof (pose.licht || this.licht) === 'string' ? LICHT[pose.licht || this.licht] || LICHT.tag : { ...LICHT.tag, ...(pose.licht || this.licht) }) };
    const mitte = this.halter.localToWorld(new V3(S.kopf[0] * r, S.kopf[1] * r * 0.7, 0)), vz = -mitte.clone().applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert()).z;
    const H = bildhoehe();
    if (vz < 0.02) { g.visible = false; return this; }
    const jeMeter = cam.isOrthographicCamera ? (H * cam.zoom) / (cam.top - cam.bottom) : H / (2 * Math.tan((cam.fov * Math.PI) / 360) * vz), px = jeMeter * r * ws;
    if (px < 0.8) { g.visible = false; return this; }
    const hutart = pose.hut === undefined ? (typeof look.hut === 'object' ? look.hut?.art : look.hut) : pose.hut === null ? null : typeof pose.hut === 'object' ? pose.hut.art : pose.hut, hutbreit = hutart ? 1.75 : 1.2, hutv = pose.hutversatz || [0, 0, 0], hoeh = hutart ? { zipfel: 2.45, zylinder: 2.1 }[hutart] || 2.0 : 1.35;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const dazu = (x, y, a, b = a) => { x0 = Math.min(x0, x - a); x1 = Math.max(x1, x + a); y0 = Math.min(y0, y - b); y1 = Math.max(y1, y + b); };
    const kn = S.kopfneig + (pose.kopfneig || 0), oben = [S.kopf[0] + Math.sin(kn) * hoeh, S.kopf[1] + Math.cos(kn) * hoeh];
    dazu(S.kopf[0], S.kopf[1], 1.32 + 0.6 * Math.abs(pose.wind || 0)); if (hutart || FRISUREN[look.haar]?.lang || ['dutt', 'pferdeschwanz'].includes(look.haar)) { dazu(S.kopf[0], S.kopf[1], hutbreit); dazu(...oben, 0.5); dazu(S.kopf[0] + hutv[0], S.kopf[1] - hutv[1], hutbreit + 0.1, 2.1); }
    if (look.nachKopf) dazu(S.kopf[0], S.kopf[1], 1.6, 1.95); // Platz fuer Ohren und hochstehende Tolle
    if (pose.nass) dazu(...oben, 0.7);
    if (look.bart === 'voll') dazu(S.kopf[0], S.kopf[1] - 0.6, 1.2);
    dazu(S.h[0], S.h[1] + 0.8, 1.2, 1.15);
    for (const k of ['r', 'l']) { dazu(S['h' + k][0], S['h' + k][1], 0.5); dazu(S['f' + k][0], S['f' + k][1] + 0.1, 0.52, 0.5); dazu(S['b' + k][0], S['b' + k][1], 0.5); const e = gelenk(S['s' + k], S['h' + k], ARM * (S['al' + k] || 1), S['e' + k]); dazu(e[0], e[1], 0.35); const m = gelenk(S['b' + k], S['f' + k], BEIN * bl, S['k' + k]); dazu(m[0], m[1], 0.3); if (haelt[k]) dazu(S['h' + k][0], S['h' + k][1], requisitenraum(haelt[k]) / 30 + 0.2); }
    const lang = look.kleidung in { kleid: 1, robe: 1, bademantel: 1, regenmantel: 1, pelzmantel: 1, kittel: 1 } ? saumlang(look.kleidung) * bl : 0;
    if (lang) dazu(S.h[0], S.h[1] - lang * 0.5, 1.5, lang * 0.5 + 0.2);
    if (pose.raum) dazu(S.h[0], S.h[1] + 1, pose.raum / r);
    // nur bei Uebergroesse auf das Bildfeld zuschneiden
    const grenze = 2300, gute = this.guete * (px < 26 ? 1.35 : px > 240 ? 0.9 : 1);
    let dichte = px * gute;
    if ((x1 - x0) * dichte > grenze || (y1 - y0) * dichte > grenze) {
      const E = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.#ebeneStrahl(new V3(a * 1.04, b * 1.04, 0.5), cam, q, r)).filter(Boolean);
      if (E.length === 4) { x0 = Math.max(x0, Math.min(...E.map((e) => e[0]))); x1 = Math.min(x1, Math.max(...E.map((e) => e[0]))); y0 = Math.max(y0, Math.min(...E.map((e) => e[1]))); y1 = Math.min(y1, Math.max(...E.map((e) => e[1]))); }
      if (x1 <= x0 || y1 <= y0) { g.visible = false; return this; }
      dichte = Math.min(dichte, grenze / (x1 - x0), 2600 / (y1 - y0));
    }
    const B = Math.max(16, Math.ceil(((x1 - x0) * dichte) / 32) * 32), Hh = Math.max(16, Math.ceil(((y1 - y0) * dichte) / 32) * 32);
    if (this.cv.width !== B || this.cv.height !== Hh) { this.cv.width = B; this.cv.height = Hh; this.tex.dispose(); }
    x1 = x0 + B / dichte; y1 = y0 + Hh / dichte;
    // ---------- Malen ----------
    setzeLicht(licht);
    const c = this.ctx, p1280 = (px * 1280) / H, lwK = strichstaerke(p1280) * (pose.strich || 1);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, B, Hh);
    c.setTransform(dichte, 0, 0, dichte, -x0 * dichte, y1 * dichte);
    c.save();
    const brillensitz = pose.brille === undefined ? look.brillensitz : pose.brille;
    malFigur(c, S, { px: px * gute, gross: p1280, lwK, lw: lwK * 1.02, licht, t }, look, {
      gier, koerper, nick: (pose.nick || 0) * 0.7, kopfneig: pose.kopfneig || 0, gesicht: gG, wind: pose.wind || 0, nass: pose.nass || 0, schweiss: pose.schweiss || 0, traenen: pose.traenen || 0, stauch,
      brille: brillensitz === 'weg' || !brillensitz ? null : brillensitz, hut: hutart || null, hutopt: typeof pose.hut === 'object' ? pose.hut : {}, hutversatz: hutv, haelt, handform: pose.handform, uhr: pose.uhr, dir,
      goldkette: pose.goldkette ?? look.goldkette, medaille: pose.medaille ?? look.medaille, halskrause: pose.halskrause ?? look.halskrause, lang, bein: bl, arm: look.arm, armdick: pose.armdick, gurt: pose.gurt, vorne: pose.vorne, nurKopf: pose.nurKopf, nurArme: pose.nurArme,
    });
    c.restore();
    this.tex.needsUpdate = true;
    // ---------- Netze ----------
    const w = (x1 - x0) * r, h = (y1 - y0) * r;
    for (const m of [this.netz, this.tiefe, this.wurf]) { m.scale.set(w, h, 1); m.position.set(((x0 + x1) / 2) * r, ((y0 + y1) / 2) * r, 0); }
    this.mat.opacity = pose.deckung ?? 1;
    this.tiefe.visible = this.mat.opacity > 0.7;
    // Schattenwerfer quer zur Sonne
    const wirft = this.schatten && pose.schatten !== false;
    this.wurf.visible = wirft;
    if (wirft) {
      const sonne = this.#sonne();
      let a = Math.atan2(waag.x, waag.z);
      if (sonne) {
        const d = sonne.getWorldPosition(new V3()).sub(sonne.target.getWorldPosition(new V3()));
        a = Math.atan2(d.x, d.z);
        const rx = new V3(Math.cos(a), 0, -Math.sin(a));
        if (rx.dot(rechts) < 0) a += Math.PI;
      }
      this.wurfhalter.quaternion.copy(wq).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)));
      this.wurfhalter.position.copy(this.halter.position);
    }
    // weicher Kontaktschatten unter den Fuessen
    const unten = Math.min(S.fr[1], S.fl[1], S.h[1]), da = this.bodenschatten && pose.bodenschatten !== false && !(S.sitz && pose.bodenschatten === undefined && S.h[1] > 0.4 && pose.haltung === 'sitztamsteuer');
    this.fleck.visible = da && unten < 6;
    if (this.fleck.visible) {
      const xa = Math.min(S.fr[0], S.fl[0], S.h[0] - 0.45), xb = Math.max(S.fr[0], S.fl[0], S.h[0] + 0.45), hoch = Math.max(0, unten), b = (xb - xa + 0.9) * r * (1 + hoch * 0.12);
      this.bodenhalter.quaternion.copy(wq).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(waag.x, waag.z), 0)));
      this.bodenhalter.position.copy(this.halter.position);
      this.fleck.position.set(((xa + xb) / 2) * r, 0.012 / ws, 0);
      this.fleck.scale.set(b, Math.min(b * 0.5, 1.5 * r) + 0.25 * r, 1);
      this.fleck.material.opacity = 0.5 / (1 + hoch * 0.9) * (pose.deckung ?? 1);
    }
    return this;
  }
  #sonne() {
    if (this.sonne !== undefined) return this.sonne;
    let o = this.g;
    while (o.parent) o = o.parent;
    let s = null;
    o.traverse((l) => { if (l.isDirectionalLight && l.castShadow && !s) s = l; });
    if (o.isScene) this.sonne = s;
    return s;
  }
  // Weltpunkt entlang des Sehstrahls auf die Figurenebene bringen (Bildlage bleibt erhalten); Ergebnis in Kopfradien
  #ebene(v, cam, q, r) {
    const n = new V3(0, 0, 1).applyQuaternion(q), o = this.halter.getWorldPosition(new V3()), c0 = new V3().setFromMatrixPosition(cam.matrixWorld);
    let p = v;
    if (cam.isOrthographicCamera) { const d = cam.getWorldDirection(new V3()); p = v.clone().addScaledVector(d, o.clone().sub(v).dot(n) / d.dot(n)); }
    else { const d = v.clone().sub(c0), k = o.clone().sub(c0).dot(n) / (d.dot(n) || 1e-6); if (k > 0) p = c0.clone().addScaledVector(d, k); }
    const l = this.halter.worldToLocal(p.clone());
    return [l.x / r, l.y / r];
  }
  #ebeneStrahl(ndc, cam, q, r) {
    const c0 = new V3().setFromMatrixPosition(cam.matrixWorld), d = ndc.unproject(cam).sub(c0).normalize(), n = new V3(0, 0, 1).applyQuaternion(q), o = this.halter.getWorldPosition(new V3()), k = o.sub(c0).dot(n) / d.dot(n);
    if (!(k > 0)) return null;
    const l = this.halter.worldToLocal(c0.clone().addScaledVector(d, k));
    return [l.x / r, l.y / r];
  }
}

// fertige Mienen: gesicht: 'panik' oder gesicht: { art: 'panik', ... }
export const GESICHTER = {
  neutral: { augen: 'offen', brauen: 'normal', mund: 'zu' }, frech: { augen: 'halb', brauen: 'frech', mund: 'schief' }, dreist: { augen: 'halb', brauen: 'normal', mund: 'grinsen' }, freude: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' },
  gierig: { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' }, unschuld: { augen: 'gross', brauen: 'traurig', mund: 'klein' }, betroffen: { augen: 'halb', brauen: 'traurig', mund: 'traurig' }, schmerz: { augen: 'gekniffen', brauen: 'hoch', mund: 'schrei' },
  schreck: { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, panik: { augen: 'weit', brauen: 'keine', mund: 'schrei' }, ertappt: { augen: 'flach', brauen: 'keine', mund: 'traurig' }, nervoes: { augen: 'weit', brauen: 'traurig', mund: 'wellig' },
  wut: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, zorn: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei', roetung: 0.8 }, streng: { augen: 'halb', brauen: 'wuetend', mund: 'klein' }, gleichgueltig: { augen: 'halb', brauen: 'normal', mund: 'zu' }, muede: { augen: 'muede', brauen: 'traurig', mund: 'zu' },
  schlaeft: { augen: 'zu', brauen: 'normal', mund: 'o' }, zufrieden: { augen: 'zu', brauen: 'normal', mund: 'laecheln' }, misstrauisch: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, weint: { augen: 'gekniffen', brauen: 'traurig', mund: 'schrei' }, tot: { augen: 'tot', brauen: 'keine', mund: 'wellig' }, staunt: { augen: 'offen', brauen: 'hoch', mund: 'staunen' },
};

// ---------- Einzelnes Ding als Ebene: fliegender Hut, liegender Zettel, Foto ... ----------
// const d = new Ding({ hut: 'polizei' });  oder  new Ding({ was: 'strafzettel' });  d.g.position.set(..) = Mittelpunkt;  d.zeige({ dreh, gross, was?, licht?, deckung? }, cam, t)
export class Ding {
  constructor(art, { licht = 'tag', ordnung = 3, schatten = true } = {}) {
    Object.assign(this, { art, licht });
    this.cv = document.createElement('canvas');
    this.tex = new THREE.CanvasTexture(this.cv);
    Object.assign(this.tex, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter });
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide });
    this.mat.color.setScalar(HELL);
    this.netz = new THREE.Mesh(geoE, this.mat);
    this.netz.userData.kind = 'figure';
    this.netz.castShadow = schatten;
    this.netz.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.45, side: THREE.DoubleSide });
    this.netz.renderOrder = ordnung;
    this.g = new THREE.Group();
    this.g.add(this.netz);
  }
  zeige(p = {}, cam, t = 0) {
    const art = { ...this.art, ...p }; if (art.hut && typeof art.hut === 'object') Object.assign(art, art.hut, { hut: art.hut.art });
    const g = this.g, gross = art.gross || 1, raum = art.hut ? 0.72 : (requisitenraum(art.was) / 100) * 1.1, licht = LICHT[art.licht || this.licht] || { ...LICHT.tag, ...(art.licht || this.licht) };
    g.visible = p.sichtbar !== false;
    if (!g.visible) return this;
    cam.updateMatrixWorld();
    g.updateWorldMatrix(true, false);
    const wq = g.getWorldQuaternion(new THREE.Quaternion()), vz = -new V3().setFromMatrixPosition(g.matrixWorld).applyMatrix4(cam.matrixWorld.clone().invert()).z, H = bildhoehe();
    if (vz < 0.02) { g.visible = false; return this; }
    // flach: liegt auf dem Boden, sonst zur Kamera gedreht
    const q = art.flach ? new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)) : cam.getWorldQuaternion(new THREE.Quaternion());
    this.netz.quaternion.copy(wq).invert().multiply(q);
    this.netz.scale.setScalar(2 * raum * gross);
    const ws = g.getWorldScale(new V3()).x, px = (H / (2 * Math.tan((cam.fov * Math.PI) / 360) * vz)) * gross * ws, dichte = Math.min(px * 1.4, 1800 / (2 * raum)), n = Math.max(32, Math.ceil((2 * raum * dichte) / 32) * 32), c = this.cv.getContext('2d');
    if (this.cv.width !== n) { this.cv.width = this.cv.height = n; this.tex.dispose(); }
    setzeLicht(licht);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, n, n);
    const e = n / (2 * raum), pr = px * RADIUS, lw = strichstaerke((pr * 1280) / H);
    c.setTransform(e, 0, 0, e, n / 2, n / 2);
    c.rotate(art.dreh || 0);
    if (art.spiegel) c.scale(-1, 1);
    if (art.hut) { c.scale(RADIUS, RADIUS); c.translate(0, 1.2); malHut(c, { k: kugel(art.gier || 0, 0), gier: art.gier || 0, lw, px: pr * 1.4, licht, rand: licht.rand, t, wind: 0, nass: 0, saat: 0 }, art.hut, art); }
    else { c.scale(0.01, 0.01); malRequisite(c, art.was, { w: lw * 30, t, o: typeof art.was === 'object' ? art.was : art, nass: 0, licht }); }
    this.mat.opacity = art.deckung ?? 1;
    this.tex.needsUpdate = true;
    return this;
  }
}

// ---------- Auto ----------
// Setzt eine Figur auf einen Platz eines Autos aus car.js; Groesse passt sich dem Dach an. platz: 'fahrer' | 'beifahrer' | 'hintenlinks' | 'hintenrechts'
export function insAuto(auto, look, platz = 'fahrer', o = {}) {
  const sitz = auto.userData.seat, dach = o.dach ?? dachhoehe(auto), links = platz === 'fahrer' || platz === 'hintenlinks', x = sitz.x - (platz.startsWith('hinten') ? 0.95 : 0), y = sitz.y + 0.08, hoehe = dach - 0.07 - y;
  const f = new Figur(look, { schatten: false, bodenschatten: false, ...o, groesse: (o.groesse || 1) * Math.min(1, hoehe / (3.78 * RADIUS * (look.groesse || 1))) });
  f.sitzhoehe = 0.3;
  f.g.position.set(x, y - 0.3, links ? sitz.z : -sitz.z);
  auto.add(f.g);
  const alt = f.zeige.bind(f);
  // im Auto schaut die Figur von selbst nach vorn und haelt das Lenkrad
  let rad = null;
  if (platz === 'fahrer') auto.traverse((n) => { if (!rad && n.isMesh && n.geometry?.type === 'TorusGeometry' && Math.abs(n.geometry.parameters.radius - 0.18) < 0.02 && Math.abs(n.position.z - sitz.z) < 0.1) rad = n; });
  f.zeige = (p = {}, cam, t) => {
    if (rad && !p.haltung && !p.arme && !p.misch) {
      // Haende greifen das echte Lenkrad (p.lenk = Lenkeinschlag in rad)
      cam.updateMatrixWorld();
      auto.updateWorldMatrix(true, false);
      rad.updateWorldMatrix(true, false);
      const a = p.lenk || 0, R = rad.geometry.parameters.radius, rx = new V3().setFromMatrixColumn(cam.matrixWorld, 0), P = [2.7, 0.45].map((b) => rad.localToWorld(new V3(Math.cos(b + a) * R, Math.sin(b + a) * R, 0)));
      P.sort((u, v) => u.dot(rx) - v.dot(rx));
      p = { ...p, hand: { l: p.haelt?.l || p.hand?.l ? undefined : P[0], r: p.haelt?.r || p.hand?.r ? undefined : P[1], ...(p.hand || {}) } };
    }
    const w = new THREE.Euler().setFromQuaternion(auto.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
    return alt({ haltung: platz === 'fahrer' ? 'sitztamsteuer' : 'sitzt', nach: w, sitzhoehe: 0.3, ...p }, cam, t);
  };
  return f;
}
const dachhoehe = (auto) => {
  if (auto.userData.dachhoehe) return auto.userData.dachhoehe;
  const T = auto.userData.T || {};
  const top = auto.userData.top?.geometry ? new THREE.Box3().setFromBufferAttribute(auto.userData.top.geometry.attributes.position).max.y + (auto.userData.top.position?.y || 0) : 0;
  const b = new THREE.Box3();
  auto.updateWorldMatrix(true, true);
  const inv = auto.matrixWorld.clone().invert(), m = new THREE.Matrix4();
  auto.traverse((n) => { if (n.isMesh && !n.userData.figur && n.geometry) { n.geometry.computeBoundingBox(); b.union(n.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv, n.matrixWorld))); } });
  return (auto.userData.dachhoehe = top > 0.8 && top < b.max.y ? top : b.max.y);
};

// ---------- Nebenfiguren ----------
// orte: [[x, z, pose?], ...] oder [{ x, y, z, pose, look, groesse, nach }]. Rueckgabe { g, figuren, zeige(cam, t, uebersteuern?) }
export function menge(looks, orte, o = {}) {
  const g = new THREE.Group(), figuren = orte.map((a, i) => {
    const q = Array.isArray(a) ? { x: a[0], z: a[1], pose: a[2] } : a, look = q.look || looks[i % looks.length], f = new Figur(look, { guete: 1.3, ...o, groesse: (o.groesse || 1) * (q.groesse || 1), saat: ((look.saat || 0) + i * 0.713) % 3 });
    f.g.position.set(q.x || 0, q.y || 0, q.z || 0);
    f.ort = q;
    g.add(f.g);
    return f;
  });
  const ruhe = ['steht', 'verschraenkt', 'wartet', 'inhueften', 'steht', 'locker'];
  return {
    g, figuren,
    zeige(cam, t, fn) {
      figuren.forEach((f, i) => {
        const q = f.ort, p = q.pose, basis = { haltung: ruhe[i % 5], gier: 0.5 * Math.sin(t * 0.5 + i * 2.1), blick: [Math.sin(t * 0.8 + i), 0], ...(q.nach !== undefined ? { nach: q.nach, gier: undefined } : {}) };
        let P = { ...basis, ...(typeof p === 'function' ? p(t, i) : typeof p === 'string' ? { haltung: p } : p || {}) };
        if (fn) P = { ...P, ...(fn(i, t, f) || {}) };
        if (P.gier === undefined) delete P.gier;
        f.zeige(P, cam, t + i * 0.37);
      });
    },
  };
}

// ---------- Ich-Perspektive ----------
// Strichhaende, die vom unteren Bildrand hereinreichen. zeige({ r: {ziel, von, form, haelt, zeig, dick}, l: {...} }, cam, t)
// ziel: Bildlage [x, y] mit -1..1 (Mitte 0,0, y nach oben) oder THREE.Vector3 in der Welt; von: Bildlage des Armansatzes; dick: Armbreite als Anteil der Bildbreite
export class IchHaende {
  constructor({ licht = 'innen', abstand = 0.32, dick = 0.075, ordnung = 7 } = {}) {
    Object.assign(this, { licht, abstand, dick });
    this.cv = document.createElement('canvas');
    this.tex = new THREE.CanvasTexture(this.cv);
    Object.assign(this.tex, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter });
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: false, depthTest: true });
    this.mat.color.setScalar(HELL);
    this.g = new THREE.Mesh(geoE, this.mat);
    Object.assign(this.g, { frustumCulled: false, renderOrder: ordnung });
    this.g.userData.kind = 'figure';
  }
  zeige(H, cam, t) {
    const hoch = bildhoehe(), br = Math.round((hoch * 9) / 16), c = this.cv.getContext('2d');
    if (this.cv.width !== br || this.cv.height !== hoch) { this.cv.width = br; this.cv.height = hoch; this.tex.dispose(); }
    cam.updateMatrixWorld();
    const a = H.abstand || this.abstand, h = 2 * a * Math.tan((cam.fov * Math.PI) / 360), welt = new THREE.Matrix4().multiplyMatrices(cam.matrixWorld, new THREE.Matrix4().compose(new V3(0, 0, -a), new THREE.Quaternion(), new V3((h * 9) / 16, h, 1)));
    if (this.g.parent) { this.g.parent.updateWorldMatrix(true, false); welt.premultiply(this.g.parent.matrixWorld.clone().invert()); }
    this.g.matrixAutoUpdate = false;
    this.g.matrix.copy(welt);
    this.g.matrixWorldNeedsUpdate = true;
    const licht = typeof this.licht === 'string' ? LICHT[this.licht] : { ...LICHT.tag, ...this.licht };
    setzeLicht(licht);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, br, hoch);
    // Einheit wie bei der Figur: GLIED = Armbreite
    for (const k of ['l', 'r']) {
      const o = H[k];
      if (!o) continue;
      const E = (br * (o.dick || this.dick)) / 0.24, bild = (p) => { if (p?.isObject3D) p = p.getWorldPosition(new V3()); if (p?.isVector3) { const q = p.clone().project(cam); return [q.x, q.y]; } return p; }, xy = (p) => [((p[0] + 1) * br) / 2 / E, ((1 - p[1]) * hoch) / 2 / E];
      const z = xy(bild(o.ziel)), v = xy(bild(o.von) || [k === 'r' ? 0.75 : -0.75, -1.25]);
      c.setTransform(E, 0, 0, E, 0, 0);
      const m = [(z[0] + v[0]) / 2 + (o.bogen ?? (k === 'r' ? 0.35 : -0.35)) * 1.2, (z[1] + v[1]) / 2 + 0.25], Q = gliedweg(v, m, z, 0.95);
      schlauch(c, Q, 0.24, { seite: -(licht.seite || -1), glanzstaerke: 0.6, rand: licht.rand });
      const S = { hr: [z[0], -z[1]], fwr: o.zeig ?? Math.PI / 2 };
      if (o.haelt) { const wt = o.haelt, ob = typeof wt === 'object' ? wt : {}, g = ((ob.gross || 1) * 2.1) / 30; c.save(); c.translate(z[0], z[1]); c.rotate(ob.winkel || 0); c.scale(g, g); malRequisite(c, wt, { w: 1.5, t, o: ob, licht }); c.restore(); }
      c.save(); c.translate(z[0], z[1]); c.scale(2.1, 2.1); c.translate(-z[0], -z[1]);
      malHand(c, S, 'r', { licht, gross: 999 }, {}, { form: o.form });
      c.restore();
    }
    this.tex.needsUpdate = true;
  }
}
