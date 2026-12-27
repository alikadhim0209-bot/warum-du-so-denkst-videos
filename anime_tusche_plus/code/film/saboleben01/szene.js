// szene.js – Zeitleiste des Films „Ruffys Leben der Reihe nach“ (ruffyleben01, flach 2D, nur Three.js, Figuren im Stil Tusche Plus).
// Lädt die Satzzeiten, dann die Szenenlisten aus szenen/abschnitt_A.js … abschnitt_P.js (jede nur, wenn sie existiert).
// Jede Szene: { id, von: satzNr, bis: satzNr, ut: 'unten', stark: […], ein: 'uebergang', baue(b) → { zeichne(t, tLokal), entferne() } }
// Eine Szene läuft von satz(von).start bis satz(bis + 1).start. Sie wird gebaut, wenn sie gebraucht wird (auch für den
// Übergang davor/danach), und danach weggeräumt. Alles hängt nur von t ab: Bild n allein (--bild n) ist dasselbe wie im Durchlauf.
// Parameter (ein --param):  o=q:PREVIEW;test:1;nur:C;ohneut:1;ue:klinge
//   q:PREVIEW  intern 1× statt 2× (schnell)      test:1   nur szenen/_test_plus.js (test:alt = altes Muster _test.js)
//   test:<name> nur szenen/_<name>.js (z. B. test:bewegung, test:uebergaenge, test:faeden, test:ort_<x>)
//   nur:C      nur Abschnitt C laden (auch nur:C,D); die Zeit bleibt Filmzeit      ohneut:1  ohne Untertitel
import { erstelleBuehne2D } from './motor/buehne2d.js';
import { ladeZeiten, satz, dauer, saetze, zeitenEcht, FPS } from './motor/zeit.js';
import { erstelleUntertitel, UT } from './motor/untertitel.js';
import { erstelleUebergaenge, normiere, fenster } from './motor/uebergang.js';

// Paket-Fassung: Ersatzschriften (index.html) fertig laden, bevor die erste Schrift gezeichnet wird. Fehlen sie, geht es ohne weiter.
try { await Promise.all(['900 90px "Archivo Black"', '700 40px Gelasio', 'italic 700 40px Gelasio'].map((f) => document.fonts.load(f, 'Aä22'))); } catch { /* ohne Ersatzschrift */ }

const b = erstelleBuehne2D();
b.eigenesZeichnen = true;
await ladeZeiten(new URL('./daten/', import.meta.url).href);

// ---------- Szenenlisten laden ----------
const namen = b.o.test ? [b.o.test === 'alt' ? '_test' : (b.o.test === '1' || b.o.test === 1 || b.o.test === true) ? '_test_plus' : '_' + b.o.test] : (b.o.nur ? b.o.nur.split(',') : 'ABCDEFGHIJKLMNOP'.split('')).map((x) => 'abschnitt_' + x.trim());
const liste = [];
for (const name of namen) {
  const url = new URL(`./szenen/${name}.js`, import.meta.url).href;
  let da = false;
  try { da = (await fetch(url, { method: 'HEAD', cache: 'no-store' })).ok; } catch { /* fehlt */ }
  if (!da) { console.log('szene.js: ' + name + '.js fehlt noch – übersprungen'); continue; }
  try { liste.push(...(await import(url)).szenen); } catch (e) { console.error('szene.js: Fehler in ' + name + '.js: ' + (e?.stack ?? e)); }
}
liste.sort((a, c) => a.von - c.von);

// ---------- Zeiten je Szene ----------
const S = liste.map((sz, i) => ({ sz, i, start: sz.von <= 1 ? 0 : satz(sz.von).start, ende: satz(sz.bis + 1).start, ue: null, inst: null, sicht: null }));
S.forEach((s, i) => {
  if (s.ende <= s.start) console.error(`szene.js: Szene ${s.sz.id} hat keine Länge (Sätze ${s.sz.von}–${s.sz.bis})`);
  const vor = S[i - 1];
  if (!vor || Math.abs(vor.ende - s.start) > 1e-6) { if (vor && vor.ende > s.start) console.error(`szene.js: Szenen ${vor.sz.id} und ${s.sz.id} überlappen`); return; }
  const d = normiere(b.o.ue && b.o.test ? { ...(typeof s.sz.ein === 'object' ? s.sz.ein : {}), art: b.o.ue, sorte: b.o.sorte } : s.sz.ein);
  d.dauer = Math.min(d.dauer, (vor.ende - vor.start) * 0.8, (s.ende - s.start) * 0.8);
  const [w0, w1] = fenster(d, s.start);
  s.ue = { d, w0, w1 };
});
const braucht = (s, t) => t >= (s.ue ? s.ue.w0 : s.start) - 1e-9 && t < (S[s.i + 1]?.ue ? S[s.i + 1].ue.w1 : s.ende) - 1e-9;

// ---------- Untertitel, Übergänge ----------
const ueber = b.neueSicht();
const satzSzene = new Map();
for (const s of S) for (let n = s.sz.von; n <= s.sz.bis; n++) satzSzene.set(n, s.sz);
// Lage der Untertitel: fest ('oben' | 'mitte' | 'unten' | 'aus'), je Satz ({ 12: 'oben', std: 'unten' }) oder 'auto' (auch je Satz):
// dann gilt, was autoUt() aus hilf_plus.js im letzten Bild gewählt hat (Schrift nie auf einem Kopf).
function utLage(sz, nr) {
  const l = typeof sz.ut === 'object' && sz.ut ? sz.ut[nr] ?? sz.ut.std ?? 'unten' : sz.ut ?? 'unten';
  return l === 'auto' ? UT.auto ?? 'unten' : l;
}
const ut = b.o.ohneut ? null : erstelleUntertitel(ueber, (nr, text) => {
  const sz = satzSzene.get(nr);
  if (!sz) return { lage: 'unten' };
  const lage = sz.utGruppe?.[text] ?? utLage(sz, nr);        // utGruppe: { 'Du stellst': 'unten' } – feste Lage einer Gruppe, wenn die Kamera mitten in ihr wechselt
  return { lage, stark: sz.stark, aus: lage === 'aus' };
});
const ue = erstelleUebergaenge(b);
const leer = b.neueSicht();                                  // Papier, falls zur Zeit t keine Szene geladen ist (nur:…)

async function sorgeFuer(t) {
  for (const s of S) {
    const noetig = braucht(s, t);
    if (noetig && !s.inst) {
      s.sicht = b.neueSicht();
      globalThis.__messSicht = s.sicht;                 // Figuren-Liste je Sicht (Messmodus, Punch-in-Bildausschnitt)
      s.inst = (await s.sz.baue(s.sicht)) ?? {};
      globalThis.__messSicht = null;
      s.inst.b = s.sicht;
    } else if (!noetig && s.inst) {
      try { s.inst.entferne?.(); } catch (e) { console.error(e); }
      s.sicht.raeume();
      s.inst = s.sicht = null;
    }
  }
}
// Untertitel-Band der aktuellen Zeit (y nach oben) an die Sicht geben: Punch-ins halten Köpfe aus dem Band (kamPunchT1)
const UT_Y = UT.lage;
const utBand = (t) => {
  if (b.o.ohneut && !b.o.mess) return null;
  for (const [nr, sz] of satzSzene) {
    const x = satz(nr); if (t < x.start - 0.05 || t > x.ende + 0.35) continue;
    const lage = utLage(sz, nr);
    if (lage === 'aus') return null; const y = 1920 - (UT_Y[lage] ?? 1300); return [y - 125, y + 125];
  }
  return null;
};
const male = (s, t) => { ue.gleich(s.sicht); s.sicht.__utBand = utBand(t); const lage = UT.auto; s.inst.zeichne?.(t, t - s.start);
  // ut: 'auto' hat die Schrift umgelegt: gleich noch einmal mit dem richtigen Band zeichnen, sonst zuckt die Kamera für ein Bild
  if (UT.auto !== lage) { s.sicht.__utBand = utBand(t); s.inst.zeichne?.(t, t - s.start); } };
const zahl = (v, alt, neu) => (typeof v === 'function' ? v(alt, neu) : v);

b.registriere(() => {});
window.zeichneBild = async (n) => {
  // Beginnt ein Renderstück mitten in einer Untertitel-Gruppe: erst das Bild zeichnen, in dem die Gruppe auftaucht. Dort wählt ut: 'auto'
  // die Lage; sonst springt die Schrift an der Nahtstelle zweier Stücke.
  const seit = ut?.offenSeit(n / FPS), n0 = seit == null ? n : Math.ceil(seit * FPS - 1e-4);
  if (n0 < n) await maleBild(n0);
  return maleBild(n);
};
const maleBild = async (n) => {
  const t = n / FPS;
  await sorgeFuer(t);
  const neu = S.find((s) => s.ue && t >= s.ue.w0 - 1e-9 && t < s.ue.w1 - 1e-9);
  if (neu) {                                                 // Übergang: alte und neue Szene zeichnen und zusammensetzen
    const alt = S[neu.i - 1], k = (t - neu.ue.w0) / (neu.ue.w1 - neu.ue.w0);
    male(alt, t); male(neu, t);
    const d = { ...neu.ue.d, punkt: zahl(neu.ue.d.punkt, alt.inst, neu.inst), rechteck: zahl(neu.ue.d.rechteck, alt.inst, neu.inst) };
    ue.richte(d, k, alt.sicht, neu.sicht);
    b.zeichneSicht(alt.sicht, { nach: 'A' });
    b.zeichneSicht(neu.sicht, { nach: 'B' });
    ue.mische();
  } else {
    const s = S.find((x) => t >= x.start - 1e-9 && t < x.ende - 1e-9) ?? (S.length && t >= S[S.length - 1].ende ? S[S.length - 1] : null);
    if (s?.inst) { male(s, t); b.zeichneSicht(s.sicht); } else b.zeichneSicht(leer);
  }
  if (ut) { ut.zeichne(t); b.zeichneSicht(ueber, { leeren: false }); }
  b.ausgeben();
  return true;
};

// Auskunft für Werkzeuge und Prüfungen (z. B. in der Browser-Konsole: film.szenen)
window.film = {
  dauer: dauer(), bilder: Math.ceil(dauer() * FPS), zeitenEcht, saetze: saetze().length,
  szenen: S.map((s) => ({ id: s.sz.id, von: s.sz.von, bis: s.sz.bis, start: s.start, ende: s.ende, vonBild: Math.round(s.start * FPS), bisBild: Math.round(s.ende * FPS) - 1,
    uebergang: s.ue ? { art: s.ue.d.art, vonBild: Math.ceil(s.ue.w0 * FPS - 1e-6), bisBild: Math.ceil(s.ue.w1 * FPS - 1e-6) - 1 } : null })),
};
// ---------- Messmodus (o=mess:von-bis-schritt): Kopf-/Figurenrahmen je Bild als Bericht (render.mjs --bild n --bericht datei) ----------
if (b.o.mess) window.vqBericht = async () => {
  const [a0, a1, st] = String(b.o.mess).split('-').map(Number), aus = [];
  const { kopfImBild } = await import('./szenen/hilf_plus.js');
  const sichtbar = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const gesichtVon = (sicht, f) => { try { return kopfImBild(sicht, f).map(Math.round); } catch (e) { console.warn('mess: kein Gesicht bei ' + f.name + ': ' + e.message); return null; } };
  const rahmen = (sicht, wurzel) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    wurzel.traverse((m) => {
      if (!m.isMesh || !m.geometry || !sichtbar(m)) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox; if (!isFinite(bb.min.x)) return;
      for (const [x, y] of [[bb.min.x, bb.min.y], [bb.max.x, bb.min.y], [bb.min.x, bb.max.y], [bb.max.x, bb.max.y]]) {
        const [u, v] = sicht.bildVon(m, x, y); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
      }
    });
    return x0 > x1 ? null : [x0, y0, x1, y1].map((z) => Math.round(z));
  };
  for (let n = a0; n <= a1; n += st || 5) {
    const t = n / FPS;
    if (S.some((s) => s.ue && t >= s.ue.w0 - 1e-9 && t < s.ue.w1 - 1e-9)) continue;
    await sorgeFuer(t);
    const s = S.find((x) => t >= x.start - 1e-9 && t < x.ende - 1e-9);
    if (!s?.inst) continue;
    let schrift = null;
    if (ut) {                                               // Untertitel wie im Film: Lage gilt ab dem ersten Bild der Gruppe
      const seit = ut.offenSeit(t), t0 = seit == null ? t : Math.ceil(seit * FPS - 1e-4) / FPS;
      if (t0 < t - 1e-6) {
        await sorgeFuer(t0);
        for (const x of S) if (x.inst && t0 >= (x.ue ? x.ue.w0 : x.start) - 1e-9 && braucht(x, t0)) male(x, t0);
        ut.zeichne(t0);
        await sorgeFuer(t);
      }
    }
    s.sicht.__punch = null; male(s, t);
    if (ut) { ut.zeichne(t); schrift = ut.kasten(t); }
    const figs = [];
    (s.sicht.__figs ?? []).forEach((f, i) => {
      if (!sichtbar(f.wurzel)) return;
      const g = rahmen(s.sicht, f.wurzel); if (!g || g[2] < 0 || g[0] > 1080 || g[3] < 0 || g[1] > 1920) return;
      figs.push({ name: f.name || 'f' + i, kopf: f.knochen.kopf ? rahmen(s.sicht, f.knochen.kopf) : null, gesicht: gesichtVon(s.sicht, f), ganz: g });
    });
    aus.push({ n, schrift, id: s.sz.id, punch: s.sicht.__punch === t ? 1 : 0, zoom: +s.sicht.kamera.zoom.toFixed(3), figs });
  }
  return aus;
};
console.log(`szene.js: ${S.length} Szenen, ${dauer().toFixed(1)} s, Zeiten ${zeitenEcht ? "aus daten/zeiten.json" : "ERSATZ (2,4 s je Satz)"}`);
window.bereit = true;
