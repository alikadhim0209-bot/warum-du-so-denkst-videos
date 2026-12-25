// bewegung2d.js – Bewegung für alle flachen Figuren mit dem Zoro-Skelett (Knochen drehen um z, Figur von vorn gezeichnet).
// Alles deterministisch aus t. REIHENFOLGE JE BILD (wichtig, sonst summieren sich Zusätze auf):
//   1. Grundpose setzen:   haltung(fig, name, k)  |  setzePose(fig, pose)  |  mischePosen(fig, A, B, k)  |  posenFolge(fig, t, […])
//   2. Zusätze (addieren): atmen, gehenVorn / gehenSeite, sprechen, blinzeln
//   3. fig.aktualisiere()  (machen mischePosen/haltung/posenFolge schon; nach Zusätzen noch einmal aufrufen)
// Pose = Tabelle Knochenname → Winkel (rad); nicht genannte Knochen bleiben in Ruhe. Sonderschlüssel: versatz [dx, dy] (Körper gegenüber dem Fußpunkt, in Figur-Pixeln),
//   mund (0…1), lider (0…1), '<knochen>.sy' (Stauchung, z. B. Bein zeigt zur Kamera).
// Beine: von vorn gezeichnet → ein Bein, das nach vorn schwingt oder gebeugt ist, wird kürzer (Stauchung) statt seitlich zu knicken.
import { ease, klemme, mische, zufall, anteil } from './zeit.js';

const SEITEN = ['L', 'R'];

// ---------- Ruhe merken ----------
/** Ruhewerte der Figur (einmal, beim ersten Gebrauch): Pose, Knochen-Positionen, Bein-Maße. Nach dem Bauen + Grundpose aufrufen. */
export function merkeRuhe(fig, neu = false) {
  if (globalThis.__messSicht && !fig._messReg) { fig._messReg = true; (globalThis.__messSicht.__figs ??= []).push(fig); }   // nur Messmodus (szene.js o=mess:…)
  if (fig._m2d && !neu) return fig._m2d;
  const K = fig.knochen, pos = {};
  for (const [n, k] of Object.entries(K)) pos[n] = [k.position.x, k.position.y];
  const m = fig._m2d = { pos, bein: {}, ruhe: null };
  for (const X of SEITEN) {
    const h = K['oberschenkel_' + X], f = K['fuss_' + X];
    if (!h || !f) continue;
    const hr = h.userData.rest, fr = f.userData.rest, br = K.becken.userData.rest;
    m.bein[X] = { hueft: [hr[0] - br[0], hr[1] - br[1]], r: [fr[0] - hr[0], fr[1] - hr[1]], fuss: [fr[0], fr[1]] };
  }
  m.ruhe = lesePose(fig);
  return m;
}

/** Aktuelle Pose der Figur als Tabelle lesen (z. B. nach poseStehenGriff oder fig.greife). */
export function lesePose(fig) {
  const K = fig.knochen, m = fig._m2d, p = {};
  for (const [n, k] of Object.entries(K)) {
    if (!k.isBone) continue;
    p[n] = k.rotation.z;
    if (k.scale.y !== 1 && /schenkel/.test(n)) p[n + '.sy'] = k.scale.y;
  }
  if (m) p.versatz = [K.becken.position.x - m.pos.becken[0], K.becken.position.y - m.pos.becken[1]];
  if (K.mund_offen) p.mund = K.mund_offen.scale.y < 0.01 ? 0 : K.mund_offen.scale.y;
  for (const X of SEITEN) { const l = K['lid_' + X]; if (l && !l.userData.zu && l.userData.hub) { p.lider = 1 - (l.userData.offenY - l.position.y) / l.userData.hub; break; } }
  return p;
}

// Winkel aus der Tabelle; fehlt der Knochen, gilt die Ruhe der Figur (eine Pose muss nur nennen, was sich ändert)
const winkel = (p, n, ruhe) => (typeof p[n] === 'number' ? p[n] : ruhe?.[n] ?? 0);

/** Pose hart setzen (alle Knochen; was in der Tabelle fehlt, bleibt in Ruhe). */
export function setzePose(fig, pose) { return mischePosen(fig, pose, pose, 0); }

/** Zwei Posen weich mischen (k 0…1, wird geglättet) und die Figur aktualisieren. Ersetzt die ganze Pose. */
export function mischePosen(fig, A, B, k, glatt = true) {
  const m = merkeRuhe(fig), K = fig.knochen, e = glatt ? ease(k) : klemme(k);
  for (const [n, kn] of Object.entries(K)) {
    if (!kn.isBone || /^(lid_|mund_offen)/.test(n)) continue;
    kn.rotation.z = mische(winkel(A, n, m.ruhe), winkel(B, n, m.ruhe), e);
    if (/schenkel/.test(n)) kn.scale.y = mische(A[n + '.sy'] ?? 1, B[n + '.sy'] ?? 1, e);
  }
  // Zusätze der letzten Bilder zurücknehmen: Positionen auf Ruhe
  for (const n of ['oberarm_L', 'oberarm_R', 'kopf', 'hals', 'brust']) if (K[n] && m.pos[n]) K[n].position.set(m.pos[n][0], m.pos[n][1], 0);
  if (K.brust) K.brust.scale.set(1, 1, 1);
  const va = A.versatz ?? A.wurzel ?? [0, 0], vb = B.versatz ?? B.wurzel ?? [0, 0];
  K.becken.position.set(m.pos.becken[0] + mische(va[0], vb[0], e), m.pos.becken[1] + mische(va[1], vb[1], e), 0);
  const ma = A.mund ?? 0, mb = B.mund ?? 0;
  if (fig.mund) fig.mund(mische(ma, mb, e));
  const la = A.lider ?? m.ruhe?.lider, lb = B.lider ?? m.ruhe?.lider;
  if (fig.lider && la != null && lb != null) fig.lider(mische(la, lb, e));
  fig.aktualisiere();
  return fig;
}

// ---------- benannte Posen ----------
const POSEN = {};
/** Pose unter einem Namen ablegen (für haltung()). */
export function merkePose(name, tabelle) { POSEN[name] = tabelle; return tabelle; }

/**
 * Haltung name mit Stärke 0…1 über die Ruhepose blenden (weich, nie Sprung).
 * Kennt die Figur die Pose selbst (fig.pose(name, staerke)), wird das benutzt; sonst die mit merkePose abgelegte Tabelle.
 * name 'ruhe' = Ruhepose der Figur.
 */
export function haltung(fig, name, staerke = 1) {
  const m = merkeRuhe(fig);
  if (name === 'ruhe' || !name) return mischePosen(fig, m.ruhe, m.ruhe, 0);
  if (POSEN[name]) return mischePosen(fig, m.ruhe, POSEN[name], staerke);
  if (typeof fig.pose === 'function') { mischePosen(fig, m.ruhe, m.ruhe, 0); fig.pose(name, ease(staerke)); fig.aktualisiere(); return fig; }
  console.warn('bewegung2d: Pose „' + name + '“ unbekannt');
  return mischePosen(fig, m.ruhe, m.ruhe, 0);
}

/**
 * Posen nach Zeit: folge = [{ t, pose }, …] (aufsteigend; pose = Tabelle oder Name aus merkePose oder 'ruhe').
 * Zwischen zwei Einträgen wird weich überblendet; opt halte: { t, pose, halte: 0.3 } bleibt 0,3 s stehen.
 */
export function posenFolge(fig, t, folge) {
  const m = merkeRuhe(fig), P = (p) => (p === 'ruhe' ? m.ruhe : typeof p === 'string' ? POSEN[p] ?? m.ruhe : p);
  if (t <= folge[0].t) return mischePosen(fig, P(folge[0].pose), P(folge[0].pose), 0);
  for (let i = 0; i < folge.length - 1; i++) {
    const a = folge[i], b = folge[i + 1];
    if (t < b.t) return mischePosen(fig, P(a.pose), P(b.pose), anteil(t, a.t + (a.halte ?? 0), b.t));
  }
  const z = folge[folge.length - 1];
  return mischePosen(fig, P(z.pose), P(z.pose), 0);
}

// ---------- Beine: Fuß auf einen Punkt stellen ----------
/**
 * Knöchel von Bein X auf ziel [x, y] (Figur-Pixel relativ zum Fußpunkt, vor dem Maßstab) stellen.
 * Das Bein dreht sich aus der Hüfte und wird gestaucht, wenn der Punkt näher ist als die Beinlänge (Knie zeigt zur Kamera).
 */
export function stelleFuss(fig, X, ziel) {
  const m = merkeRuhe(fig), K = fig.knochen, bein = m.bein[X];
  if (!bein) return fig;
  const bw = K.becken.rotation.z, c = Math.cos(bw), s = Math.sin(bw);
  const hx = K.becken.position.x + c * bein.hueft[0] - s * bein.hueft[1], hy = K.becken.position.y + s * bein.hueft[0] + c * bein.hueft[1];
  const vx = ziel[0] - hx, vy = ziel[1] - hy, [rx, ry] = bein.r;
  const sy = klemme(Math.sqrt(Math.max(1, vx * vx + vy * vy - rx * rx)) / Math.abs(ry), 0.35, 1.03);
  const th = Math.atan2(vy, vx) - Math.atan2(ry * sy, rx);
  const os = K['oberschenkel_' + X];
  os.rotation.z = th - bw; os.scale.y = sy;
  K['unterschenkel_' + X].rotation.z = 0; K['unterschenkel_' + X].scale.y = 1;
  K['fuss_' + X].rotation.z = -th;                                             // Fuß bleibt flach am Boden
  return fig;
}
/** Höchste Körperlage (dy ≤ 0), bei der beide Füße ihre Punkte noch mit gestrecktem Bein erreichen. */
function beckenTiefe(fig, ziele) {
  const m = merkeRuhe(fig), K = fig.knochen;
  let dy = 0;
  for (const X of SEITEN) {
    const bein = m.bein[X]; if (!bein || !ziele[X]) continue;
    const L = Math.hypot(bein.r[0], bein.r[1]), dx = ziele[X][0] - (K.becken.position.x + bein.hueft[0]);
    const hoch = Math.sqrt(Math.max(1, L * L - dx * dx));                    // so hoch darf die Hüfte über dem Knöchel sein
    dy = Math.min(dy, ziele[X][1] + hoch - (m.pos.becken[1] + bein.hueft[1]));
  }
  return dy;
}

// ---------- Zusätze ----------
/** Atmen: Brust hebt sich leicht, Schultern gehen mit. tempo = Atemzüge je Sekunde. */
export function atmen(fig, t, { tempo = 0.3, staerke = 1, phase = 0 } = {}) {
  const m = merkeRuhe(fig), K = fig.knochen, a = Math.sin((t * tempo + phase) * Math.PI * 2), ein = (a + 1) / 2;
  if (K.brust) K.brust.scale.set(1 + 0.008 * ein * staerke, 1 + 0.012 * ein * staerke, 1);
  for (const X of SEITEN) { const o = K['oberarm_' + X]; if (o) o.position.y = m.pos['oberarm_' + X][1] + 2.5 * ein * staerke; }
  if (K.kopf) K.kopf.position.y = m.pos.kopf[1] + 1.5 * ein * staerke;
  return fig;
}

/** Blinzeln: schnelles Schließen und Öffnen in unregelmäßigen Abständen (aus seed). offen = Grundöffnung (Standard: Ruhe der Figur). */
export function blinzeln(fig, t, seed = 1, { offen = null, abstand = 3.2 } = {}) {
  const m = merkeRuhe(fig), basis = offen ?? m.ruhe?.lider ?? 0.74;
  let zu = 0;
  for (const fach of [Math.floor(t / abstand), Math.floor(t / abstand) - 1]) {
    if (fach < 0) continue;
    const t0 = fach * abstand + 0.3 + zufall(seed, fach) * (abstand - 0.9), doppelt = zufall(seed, fach + 9999) < 0.22;
    for (const start of doppelt ? [t0, t0 + 0.26] : [t0]) {
      const u = (t - start) / 0.17;
      if (u > 0 && u < 1) zu = Math.max(zu, u < 0.38 ? ease(u / 0.38) : 1 - ease((u - 0.38) / 0.62));
    }
  }
  fig.lider(basis * (1 - zu));
  return zu;
}

const silben = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouyäöü]+/g) ?? []).length);
/**
 * Sprechen: Mund auf/zu nach den Wortzeiten (je Silbe einmal auf), zwischen den Wörtern und in Pausen zu. Kopf nickt leicht.
 * woerter = satz(n).woerter oder woerterVon(a, b). Nur für die Figur aufrufen, die gerade spricht.
 */
export function sprechen(fig, t, woerter, { staerke = 1, nicken = 1 } = {}) {
  let auf = 0, betont = 0;
  for (const w of woerter) {
    if (t < w.s - 0.02 || t > w.e + 0.04) continue;
    const d = Math.max(0.06, w.e - w.s), u = klemme((t - w.s) / d), n = silben(w.w);
    const huelle = Math.min(1, u * d / 0.05, (1 - u) * d / 0.06);              // weich auf und zu an den Worträndern
    auf = Math.max(auf, klemme(huelle) * (0.3 + 0.7 * Math.abs(Math.sin(Math.PI * u * n)) ** 0.8) * (0.75 + 0.25 * zufall(Math.round(w.s * 1000), 3)));
    betont = Math.max(betont, Math.sin(Math.PI * u));
  }
  fig.mund(auf * 0.85 * staerke);
  const K = fig.knochen;
  if (K.kopf && nicken) K.kopf.rotation.z += (0.012 * Math.sin(t * 5.1) + 0.016 * betont * Math.sin(t * 2.3)) * nicken;
  if (K.hals && nicken) K.hals.rotation.z += 0.006 * Math.sin(t * 3.7) * nicken;
  return auf;
}

function armSchwung(fig, wert, arme) {
  const K = fig.knochen;
  if (arme === 'beide' || arme === 'L') { K.oberarm_L.rotation.z += wert; K.unterarm_L.rotation.z += wert * 0.5; }
  if (arme === 'beide' || arme === 'R') { K.oberarm_R.rotation.z += wert; K.unterarm_R.rotation.z += wert * 0.5; }
}

/**
 * Gehen von vorn (auf der Stelle bzw. zur Kamera): Füße heben abwechselnd ab und setzen am selben Punkt auf,
 * Körper wippt und verlagert das Gewicht aufs Standbein, Schultern und Arme gegengleich.
 * tempo = Schritte je Sekunde, staerke 0…1 (weich ein-/ausblenden für Anlauf und Auslauf), arme: 'beide' | 'L' | 'R' | false.
 */
export function gehenVorn(fig, t, { tempo = 1.9, staerke = 1, hub = 46, arme = 'R', phase = 0 } = {}) {
  const m = merkeRuhe(fig), K = fig.knochen, ph = (t * tempo) / 2 + phase;            // 1 Umlauf = 2 Schritte
  const w = ph * Math.PI * 2, st = klemme(staerke);
  const hebe = (x) => Math.max(0, Math.sin(x)) ** 1.4;                                // Fuß nur in seiner halben Zeit in der Luft
  const hL = hebe(w) * hub * st, hR = hebe(w + Math.PI) * hub * st;
  const seit = -Math.sin(w) * 12 * st;                                                // Gewicht aufs Standbein (L hebt → Körper nach R = −x)
  const wipp = -(1 - Math.abs(Math.sin(w))) * 9 * st;                                 // tiefster Punkt beim Aufsetzen
  K.becken.position.x += seit; K.becken.position.y += wipp;
  K.becken.rotation.z += Math.sin(w) * 0.018 * st;                                    // Hüfte kippt zur Schwungbein-Seite
  if (K.brust) K.brust.rotation.z += -Math.sin(w) * 0.03 * st;                        // Schultern gegengleich
  if (K.kopf) K.kopf.rotation.z += Math.sin(w) * 0.012 * st;
  stelleFuss(fig, 'L', [m.bein.L.fuss[0], m.bein.L.fuss[1] + hL]);
  stelleFuss(fig, 'R', [m.bein.R.fuss[0], m.bein.R.fuss[1] + hR]);
  if (arme) armSchwung(fig, Math.sin(w) * 0.07 * st, arme);
  return fig;
}

/**
 * Gehen zur Seite: Figur wandert von x0 nach x1 (Weltpixel) zwischen t0 und t1, mit Anlauf und Auslauf.
 * Die Füße setzen abwechselnd auf; der stehende Fuß bleibt genau an seinem Weltpunkt (kein Rutschen):
 * Schrittlänge = Weg je Schritt. Am Ende stehen beide Füße wieder unter dem Körper.
 * opt: schritt (Weltpixel je Schritt, Standard 85 × Maßstab = Seitschritte, Füße kreuzen nicht; ab ca. 150 × Maßstab kreuzen die Beine),
 *      hub, arme, y (Fußpunkt-Höhe setzen), neigung.
 * Vor t0 steht die Figur bei x0, nach t1 bei x1.
 */
export function gehenSeite(fig, t, { x0 = 0, x1 = 400, t0 = 0, t1 = 2, schritt = null, hub = 34, arme = 'R', y = null, neigung = 1 } = {}) {
  const m = merkeRuhe(fig), K = fig.knochen, ms = fig.wurzel.scale.x || 1;
  const D = Math.abs(x1 - x0), ri = Math.sign(x1 - x0) || 1;
  const u = anteil(t, t0, t1);
  // Weg: weich anlaufen und auslaufen, dazwischen gleichmäßig
  const r = 0.22, weg = (u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - ((1 - u) ** 2) / (2 * r) : u - r / 2) / (1 - r);
  const s = klemme(weg) * D;                                                        // zurückgelegter Weg in Weltpixeln
  const M = Math.max(2, Math.ceil(D / (schritt ?? 85 * ms) - 1e-6)), h = D / M;          // M Schritte der Länge h
  fig.wurzel.position.x = x0 + ri * s;
  if (y !== null) fig.wurzel.position.y = y;
  const k = Math.min(M - 1, Math.floor(s / h + 1e-9)), f = D > 0 ? klemme(s / h - k) : 0;   // Schritt k läuft, Anteil f
  const vorn = ri > 0 ? 'L' : 'R', hinten = ri > 0 ? 'R' : 'L';                     // L ist die +x-Seite der Figur
  const ruheX = { L: m.bein.L.fuss[0] * ms, R: m.bein.R.fuss[0] * ms };
  // Aufsetzpunkt (Welt-x relativ zu x0) von Fuß X nach seinem j-ten Schritt; Schritt i macht Fuß (i gerade ? vorn : hinten)
  const landung = (i) => { const X = i % 2 === 0 ? vorn : hinten; return (i >= M - 2 ? ri * D : ri * ((i + 1) * h + h / 2)) + ruheX[X]; };
  const platz = (X) => {                                                            // Welt-x (rel. x0) und Hub von Fuß X jetzt
    const meiner = (i) => (i % 2 === 0 ? vorn : hinten) === X;
    let letzter = ruheX[X];
    for (let i = 0; i < k; i++) if (meiner(i)) letzter = landung(i);
    if (D > 0 && meiner(k) && s >= D) return [landung(k), 0];                      // Lauf fertig: der Fuß des letzten Schritts steht am Ziel (vorher sprang er zurück → Bein abgetrennt, Ali 13.12.)
    if (D > 0 && meiner(k) && s < D) { const e = ease(f); return [mische(letzter, landung(k), e), Math.sin(Math.PI * f) ** 1.2 * hub]; }
    return [letzter, 0];
  };
  const ziele = {};
  for (const X of SEITEN) { const [px, hb] = platz(X); ziele[X] = [(px - ri * s) / ms, m.bein[X].fuss[1] + hb]; }
  const fahrt = D > 0 ? Math.min(1, u / r, (1 - u) / r) : 0;                         // 0 im Stand, 1 in voller Fahrt
  K.becken.position.y += beckenTiefe(fig, ziele) - 4 * fahrt;
  K.becken.rotation.z += ri * 0.012 * Math.sin(Math.PI * f) * fahrt;
  if (K.brust) K.brust.rotation.z += -ri * 0.035 * fahrt * neigung;                  // Körper lehnt leicht in die Laufrichtung
  if (K.kopf) K.kopf.rotation.z += -ri * 0.03 * fahrt * neigung;
  stelleFuss(fig, 'L', ziele.L); stelleFuss(fig, 'R', ziele.R);
  if (arme) armSchwung(fig, (k % 2 ? -1 : 1) * Math.sin(Math.PI * f) * 0.08 * fahrt, arme);
  return { x: fig.wurzel.position.x, fertig: u >= 1, schritt: k, ziele };
}
