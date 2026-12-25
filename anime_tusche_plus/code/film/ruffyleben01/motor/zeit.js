// zeit.js – Zeit, Easing, Zufall mit Seed und die Satz-/Wortzeiten des Films.
// Alles deterministisch: nur aus t (Sekunden Filmzeit) bzw. einem Seed. Nie Date.now()/Math.random().
// Zeiten: daten/zeiten.json { dauer, saetze:[{ nr, abschnitt, text, start, ende, woerter:[{ w, s, e }] }] } (Filmzeit in s).
// Fehlt die Datei, wird aus daten/skript.json ein Ersatz gebaut (2,4 s je Satz, Wörter gleichmäßig verteilt).

export const FPS = 30;

// ---------- Rechnen ----------
export const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mische = (a, b, k) => a + (b - a) * k;
/** Anteil 0…1 von t zwischen t0 und t1 (geklemmt, linear). */
export const anteil = (t, t0, t1) => (t1 === t0 ? (t >= t1 ? 1 : 0) : klemme((t - t0) / (t1 - t0)));
/** Weich anfahren und abbremsen (0…1 → 0…1). */
export const ease = (k) => { k = klemme(k); return k * k * (3 - 2 * k); };
export const easeEin = (k) => { k = klemme(k); return k * k * k; };                 // langsam los, schnell an
export const easeAus = (k) => { k = klemme(k); return 1 - (1 - k) ** 3; };          // schnell los, weich an
/** Über das Ziel hinaus und zurück (Ruck), 0…1 → 0…~1,1…1. */
export const easeRuck = (k, s = 1.7) => { k = klemme(k) - 1; return 1 + k * k * ((s + 1) * k + s); };
/** Weicher Anteil: ease(anteil(t, t0, t1)). */
export const weich = (t, t0, t1) => ease(anteil(t, t0, t1));
/** Hügel 0→1→0 zwischen t0 und t1 mit Rampen der Länge r. */
export const huegel = (t, t0, t1, r = 0.2) => Math.min(weich(t, t0, t0 + r), 1 - weich(t, t1 - r, t1));

/** Zufallszahl 0…1 aus einem Seed (gleicher Seed = gleiche Zahl). Mehrere Zahlen: zufall(seed, 1), zufall(seed, 2) … */
export function zufall(seed, i = 0) {
  let h = (Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((i | 0) + 0x632be5ab, 0xc2b2ae35)) | 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Weiches Rauschen −1…1 über x (z. B. x = t * tempo). */
export function rauschen(x, seed = 0) {
  const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f);
  return (zufall(seed, i) * (1 - w) + zufall(seed, i + 1) * w) * 2 - 1;
}
export const bildZuZeit = (n) => n / FPS;

// ---------- Satz- und Wortzeiten ----------
let Z = { dauer: 0, saetze: [] };
const nachNr = new Map();
export let zeitenEcht = false;          // true = echte zeiten.json geladen, false = Ersatz

const nurWort = (w) => String(w).toLowerCase().replace(/[^a-z0-9äöüß]/g, '');

function ersatz(skript, jeSatz = 2.4) {
  const saetze = skript.saetze.map((s, i) => {
    const start = i * jeSatz, ende = start + jeSatz;
    const ws = s.text.split(/\s+/).filter((w) => nurWort(w));
    const d = (jeSatz - 0.15) / ws.length;                                           // kleine Lücke am Satzende
    return { nr: s.nr, abschnitt: s.abschnitt, text: s.text, start, ende, woerter: ws.map((w, k) => ({ w, s: start + k * d, e: start + (k + 0.92) * d })) };
  });
  return { dauer: saetze.length * jeSatz, saetze, ersatz: true };
}

/** Beim Start einmal aufrufen (szene.js macht das). basis = Ordner mit zeiten.json/skript.json. */
export async function ladeZeiten(basis = './daten/') {
  let daten = null;
  try { const r = await fetch(basis + 'zeiten.json', { cache: 'no-store' }); if (r.ok) daten = await r.json(); } catch { /* fehlt noch */ }
  zeitenEcht = !!daten;
  if (!daten) daten = ersatz(await (await fetch(basis + 'skript.json', { cache: 'no-store' })).json());
  setzeZeiten(daten);
  return Z;
}

export function setzeZeiten(daten) {
  Z = daten;
  nachNr.clear();
  for (const s of Z.saetze) {
    // Wortzeiten relativ zum Satz? (alle Wörter passen in die Satzlänge und der Satz beginnt später) → in Filmzeit umrechnen
    const ws = s.woerter ?? [];
    if (ws.length && s.start > 0.5 && Math.max(...ws.map((w) => w.e)) <= s.ende - s.start + 0.05) for (const w of ws) { w.s += s.start; w.e += s.start; }
    s.woerter = ws;
    nachNr.set(s.nr, s);
  }
  if (!Z.dauer) Z.dauer = Z.saetze.length ? Z.saetze[Z.saetze.length - 1].ende : 0;
}

export const saetze = () => Z.saetze;
export const dauer = () => Z.dauer;
export const anzahlBilder = () => Math.ceil(Z.dauer * FPS);

/** Satz Nr. id → { nr, abschnitt, text, start, ende, woerter:[{ w, s, e }] }. Nach dem letzten Satz: start = ende = Filmende. */
export function satz(id) {
  const s = nachNr.get(Number(id));
  if (s) return s;
  if (Number(id) > Z.saetze.length) return { nr: Number(id), text: '', start: Z.dauer, ende: Z.dauer, woerter: [] };
  throw new Error('zeit.js: Satz ' + id + ' gibt es nicht');
}

/** Wort im Satz finden → { w, s, e } (Groß/Klein und Satzzeichen egal, Wortanfang genügt; n = wievieltes Vorkommen). */
export function wortInfo(id, text, n = 1) {
  const ziel = nurWort(text), s = satz(id);
  let k = 0;
  for (const w of s.woerter) if (nurWort(w.w).startsWith(ziel) && ++k === n) return w;
  for (const w of s.woerter) if (nurWort(w.w).includes(ziel)) return w;
  console.warn(`zeit.js: Wort „${text}“ nicht in Satz ${id} („${s.text}“) – nehme Satzanfang`);
  return { w: text, s: s.start, e: s.start + 0.3 };
}
/** Zeit (s Filmzeit), in der das Wort gesprochen wird (Wortanfang). */
export const wort = (id, text, n = 1) => wortInfo(id, text, n).s;
export const wortEnde = (id, text, n = 1) => wortInfo(id, text, n).e;

/** Satz, der zur Zeit t läuft (letzter Satz mit start ≤ t), sonst null. */
export function satzBei(t) {
  let a = 0, b = Z.saetze.length - 1, r = null;
  while (a <= b) { const m = (a + b) >> 1; if (Z.saetze[m].start <= t) { r = Z.saetze[m]; a = m + 1; } else b = m - 1; }
  return r;
}
/** Alle Wörter der Sätze von…bis als eine Liste (für sprechen()). */
export function woerterVon(von, bis = von) {
  const l = [];
  for (let i = von; i <= bis; i++) l.push(...satz(i).woerter);
  return l;
}

/** Wörtliche Rede einer Figur im Satz id (Fassung 2: Figuren sprechen selbst).
 *  → { sprecher: 'zoro'|'kindzoro'|'kuina'|'ruffy'|'mihawk'|'sanji', von, bis, woerter:[{w,s,e}] } oder null (nur Erzähler).
 *  Lippen: sprechen(fig, t, zitat(n).woerter) – nur diese Figur bewegt in dieser Zeit den Mund. */
export function zitat(id) {
  const s = satz(id);
  if (!s.sprecher || s.sprecher === 'erzaehler') return null;
  const w = s.woerter.slice(s.zitat_von_wort ?? 0);
  if (!w.length) return null;
  return { sprecher: s.sprecher, von: w[0].s, bis: w[w.length - 1].e, woerter: w };
}
