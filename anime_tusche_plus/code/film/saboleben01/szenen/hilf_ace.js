// hilf_ace.js – gemeinsame Hilfsdatei des Films „Aces Leben der Reihe nach“ (aceleben01). Für ALLE Szenen-Dateien sz_<ID>.js.
// Anleitung mit Muster zum Abschreiben: anime-aceleben01/SZENEN_REZEPT.md. Probe-Szene: szenen/_hilf_ace.js (o=test:hilf_ace).
// Diese Datei nur lesen und nutzen, nicht ändern (14 Szenen hängen daran). Fehlt etwas: in der eigenen Szenen-Datei lösen.
// Nichts hier nutzt Zufall oder die Uhr: alles hängt nur an t und an festen Seeds.
//
// EINSTELLUNGEN (Schnitte in der Szene)
//   einstellungen(id, liste, tEnde)   Liste [Startzeit, Name, Kamera-Einstellung] → E. Schreibt die Liste mit Abständen in die Konsole,
//                                     warnt über 3,0 s (Totale mit weit: true über 1,5 s). E.bei(t), E.ist(t, 'name'), E.seit(t), E.bilder()
//   kam(b, t, E, { ort })             setzt die Kamera (harter Schnitt je Einstellung), mit ort bleibt der Bildausschnitt im Ort. → laufende Einstellung
//   zoomFuer(fig, anteil)             Zoom, bei dem die Figur diesen Anteil der Bildhöhe hat (Regel: Hauptfigur 0,45 bis 0,65). figurHoehe(fig) = Sohle bis Scheitel
//   nahPunkt(fig, dx, tiefer)         fester Punkt für einen Punch-in auf EINE Figur, wenn dicht daneben eine zweite steht
// EIN UND AUS
//   zeigeOrt(ort, an)                 Ort ein- oder ausschalten (zwei Orte in einer Szene)
//   zeig(figs, an) · aus(fig, an)     Figur(en) mit Bodenschatten ein- oder ausschalten (an = true heißt sichtbar)
//   nur(alle, ...sichtbar)            von allen Figuren nur diese zeigen
//   fange(b, () => bau())             merkt alle Gruppen, die bau() anlegt → { r, zeige(an) } (z. B. ein Faden mit eigener Welt)
// FIGUREN UND DINGE
//   stelle(b, erstelle, opt)          Ding, Tier, Boot (kein Mensch) auf eine Ebene stellen
//   platz(gruppe, x, y, dreh, mass)   Gruppe an einen Weltpunkt setzen
//   pose(fig, k, 'name')              eigene Pose der Figur k-weit einmischen (statt fig.pose() allein)
//   knieSitz(fig, k, opt)             Knien von vorn, gut lesbar (beide Knie am Boden)
//   ohneBlessuren(fig)                Kind ohne Kratzer, Schrammen, Narbe in der Braue (Regel: kein verletztes Kind)
//   schattenriss(fig, k, ton)         Figur k-weit dunkel färben, je Bild NACH fertig(fig); k = 0 stellt zurück
// SPRECHEN UND BLICK
//   rede(fig, t, n, opt)              Figur spricht Satz n (Mund nur in der Zeit des Zitats) → true, solange sie spricht
//   spricht(n, t)                     true, solange Satz n als Zitat gesprochen wird
//   hoertZu(figs, sprecher, k)        alle anderen schauen den Sprecher an
// WASSER
//   wasserBand(b, ebene, opt)         deckendes Wasser VOR den Figuren → .zeichne(t, y, an)
//   platsch(b, ebene, opt)            Spritzer mit Ring → .zeichne(t, t0, [x, y], k, dauer, breit)
//
// Schon da, hier NICHT doppelt: hilf_plus.js (legeOrt, figur, kamera, autoUt, vignette, sitzKiste, hintergrundLeute, traenenTropfen, stufe, setzeEbene),
// hilf_ace_faeden.js (startbildAce, klippeAce, alsSchattenriss, handAufsichtAce, erinnerungsBild), hilf_faeden.js (ding, wangenZug, hutHand, unterwasserBlick).
import { Color } from 'three';
import { zitat, klemme, zufall, FPS } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { masse, mitGewicht, setzeBein, sprechen, schauZu, kopfPunkt } from '../motor/bewegung_plus.js';
import { gruppe, kamera, setzeEbene } from './hilf_plus.js';

const BILD_B = 1080, BILD_H = 1920;
const farbMix = (a, c, k) => new Color(a).lerp(new Color(c), k).getHex();
const feld = (x) => (Array.isArray(x) ? x : [x]);

// =====================================================================================================================
//  EINSTELLUNGEN: harte Schnitte in der Szene, jeder an einem Wort
// =====================================================================================================================
/** Höhe der Figur in Welt-Pixeln, von der Sohle bis zum Scheitel (ohne Hut und ohne Haarspitzen), so wie sie gerade steht. */
export function figurHoehe(fig) {
  const m = Math.abs(fig.wurzel.scale.y), k = kopfPunkt(fig);
  return Math.max(1, k[1] + masse(fig).kopfH * 0.52 * m - fig.wurzel.position.y);
}
/** Zoom, bei dem die Figur (Sohle bis Scheitel) den Anteil der Bildhöhe füllt. Regel: Hauptfigur 0,45 bis 0,65. Beim Bau rufen (Figur steht). */
export function zoomFuer(fig, anteilHoehe = 0.55) { return (anteilHoehe * BILD_H) / figurHoehe(fig); }
/**
 * Fester Punkt für einen Punch-in auf EINE Figur, wenn dicht daneben eine zweite steht:  { punch: nahPunkt(ace, 70), zoom: 1.9 }
 * dx schiebt die Bildmitte von der Nachbarfigur weg (+ = nach rechts), so bleibt deren Kopf ganz draußen. Ohne dx zieht der Kopf-Schutz
 * den Nachbarkopf wieder ganz ins Bild und aus der Nahaufnahme wird ein Zweier. tiefer wie bei kamera() (0,5 = Kopf im oberen Drittel).
 * Beim Bau rufen. Gilt nur, solange die Figur an ihrem Platz bleibt. Läuft sie: { punch: fig } nehmen.
 */
export function nahPunkt(fig, dx = 0, tiefer = 0.5) {
  const k = kopfPunkt(fig);
  return [k[0] + dx, k[1] - tiefer * masse(fig).kopfH * 1.1 * Math.abs(fig.wurzel.scale.y)];
}

/**
 * Die Einstellungen einer Szene als EINE Liste. Jede Zeile = ein harter Schnitt: [Startzeit, Name, Kamera-Einstellung].
 *   const E = einstellungen('C01', [
 *     [satz(29).start,       'beide', { auf: [ace, sabo], anteil: 0.5, weit: true }],   // Totale: höchstens 1,5 s
 *     [wort(29, 'Sake'),     'ace',   { punch: ace, zoom: 2.0 }],                       // Punch-in
 *     [wort(30, 'Wer'),      'rede',  { auf: [ace, sabo], anteil: 0.55, bisHuefte: true }],
 *     [wort(30, 'Brüdern'),  'sabo',  { punch: sabo, zoom: 2.0 }],                      // Gegenschuss: der Zuhörer
 *   ], satz(32).start);                                                                // tEnde = Start des Satzes nach der Szene
 * Startzeit: IMMER satz(n).start, wort(n, '…', k) oder wortEnde(…). Nie eine feste Sekunde.
 * Kamera-Einstellung: alles, was kamera() aus hilf_plus.js kennt (auf, punch, x/y/zoom, fahrt, dreh, ruhig, bisHuefte, oben, unten, tiefer). Dazu:
 *   anteil: 0.55   mit auf: Zoom so fest, dass die ERSTE Figur der Liste diesen Anteil der Bildhöhe hat (wird beim Bau gerechnet, Figur steht)
 *   weit: true     Totale. Dann gilt die Grenze 1,5 s statt 3,0 s.
 * Schreibt beim Bau die Liste mit Abständen in die Konsole. Warnt, wenn ein Bild länger als 3,0 s steht (weit: 1,5 s),
 * wenn eine Zeit nicht nach der vorigen liegt (falscher Wort-Haken) oder wenn eine Einstellung kürzer als 0,3 s ist.
 * opt: max (3.0), maxWeit (1.5), still: true = nichts schreiben.
 * Rückgabe E: { id, liste, kamListe, tEnde, bei(t), ist(t, ...namen), seit(t), bilder(), melde() }
 *   E.bei(t)  → { i, name, t0, t1, u (0…1 in der Einstellung), neu (true im ersten Bild nach dem Schnitt) }
 *   E.ist(t, 'ace', 'sabo') → true, wenn gerade eine dieser Einstellungen läuft.   E.seit(t) → Sekunden seit dem letzten Schnitt
 *   E.bilder() → je Einstellung die Bildnummer aus ihrer Mitte (zum Rendern der Prüfbilder)
 * Vor dem Anfang der Szene gilt die erste Einstellung, nach dem Ende die letzte (für die Übergänge).
 */
export function einstellungen(id, liste, tEnde, { max = 3.0, maxWeit = 1.5, still = false } = {}) {
  const roh = liste.map(([t, name, k = {}], nr) => ({ t, name: name ?? 'e' + (nr + 1), k: { ...k }, nr }));
  const probleme = [];
  for (let i = 1; i < roh.length; i++) if (!(roh[i].t > roh[i - 1].t)) probleme.push(`„${roh[i].name}“ (${roh[i].t.toFixed(2)} s) liegt nicht nach „${roh[i - 1].name}“ (${roh[i - 1].t.toFixed(2)} s): Wort-Haken prüfen`);
  const L = roh.slice().sort((a, c) => a.t - c.t || a.nr - c.nr);
  for (const e of L) {
    if (!Number.isFinite(e.t)) probleme.push(`„${e.name}“ hat keine Zeit`);
    if (e.k.auf && e.k.anteil && e.k.zoom == null) e.k.zoom = zoomFuer(e.k.auf[0], e.k.anteil);
  }
  const ende = tEnde ?? (L.length ? L[L.length - 1].t + 2 : 0);
  const kamListe = L.map((e) => ({ ...e.k, t: e.t }));
  const laenge = (i) => (L[i + 1]?.t ?? ende) - L[i].t;
  const E = {
    id, liste: L, kamListe, tEnde: ende,
    bei(t) {
      let i = 0; while (i < L.length - 1 && t >= L[i + 1].t) i++;
      const t0 = L[i].t, t1 = L[i + 1]?.t ?? ende;
      return { i, name: L[i].name, t0, t1, u: klemme((t - t0) / Math.max(1e-6, t1 - t0)), neu: t >= t0 && t < t0 + 1 / FPS - 1e-9 };
    },
    ist(t, ...namen) { return namen.includes(E.bei(t).name); },
    seit(t) { return t - E.bei(t).t0; },
    bilder() { return L.map((e, i) => Math.round((e.t + laenge(i) / 2) * FPS)); },
    melde() {
      const zeilen = L.map((e, i) => `${i + 1} ${e.name} ${e.t.toFixed(2)} s, ${laenge(i).toFixed(2)} s lang, Bild ${Math.round((e.t + laenge(i) / 2) * FPS)}`);
      console.log(`hilf_ace: Einstellungen ${id}: ` + zeilen.join(' | '));
      L.forEach((e, i) => {
        const d = laenge(i), grenze = e.k.weit ? maxWeit : max;
        if (d > grenze + 1e-6) console.warn(`hilf_ace: ${id} „${e.name}“ steht ${d.toFixed(2)} s (erlaubt ${grenze.toFixed(1)} s${e.k.weit ? ', Totale' : ''}): einen Schnitt an einem Wort dazwischen setzen`);
        if (d < 0.3 && d >= 0) console.warn(`hilf_ace: ${id} „${e.name}“ ist nur ${d.toFixed(2)} s lang: Wort-Haken prüfen`);
      });
      for (const p of probleme) console.warn(`hilf_ace: ${id}: ` + p);
      return E;
    },
  };
  if (!still) E.melde();
  return E;
}

/**
 * Kamera aus den Einstellungen setzen. Je Bild NACH allen Posen aufrufen (wie kamera()):   const e = kam(b, t, E, { ort });
 * Mit ort bleibt der Bildausschnitt im Ort (nie Papier am Rand, ort.bereich). Ohne ort gilt die Kamera, wie sie ist.
 * Rückgabe: die laufende Einstellung { i, name, t0, t1, u, neu } (wie E.bei(t)).
 */
export function kam(b, t, E, { ort = null, rand = 24 } = {}) {
  kamera(b, t, E.kamListe);
  const k = b.kamera, B = ort?.bereich;
  if (B && k) {
    const [x0, y0, x1, y1] = B;
    k.zoom = Math.max(k.zoom, BILD_B / (x1 - x0 - 2 * rand), BILD_H / (y1 - y0 - 2 * rand));
    const hw = BILD_B / 2 / k.zoom, hh = BILD_H / 2 / k.zoom;
    k.x = klemme(k.x, x0 + hw + rand, x1 - hw - rand); k.y = klemme(k.y, y0 + hh + rand, y1 - hh - rand);
  }
  return E.bei(t);
}

// =====================================================================================================================
//  EIN UND AUS
// =====================================================================================================================
/** Ort ein- oder ausschalten. Zwei Orte in einer Szene: beide mit legeOrt laden, je Bild einen zeigen und nur den sichtbaren zeichnen. */
export function zeigeOrt(ort, an) { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; return !!an; }
/** Figur oder Liste von Figuren ein- oder ausschalten, mit Bodenschatten. an = true heißt sichtbar. Je Bild aufrufen (hart, an einem Wort). */
export function zeig(figs, an) { for (const f of feld(figs)) { if (!f) continue; f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; } return !!an; }
/** Dasselbe für eine Figur (Name aus code_pruefung.md, Abschnitt 7). Achtung: aus(fig, true) heißt SICHTBAR. Klarer ist zeig(). */
export const aus = (f, an) => zeig(f, an);
/** Von allen Figuren nur die genannten zeigen:  nur([ace, sabo, ruffy], ace)  → nur Ace ist zu sehen. */
export function nur(alle, ...sichtbar) { for (const f of alle) zeig(f, sichtbar.includes(f)); }
/**
 * Alle Gruppen merken, die eine Bau-Funktion anlegt, um sie zusammen ein- und auszuschalten (z. B. ein Faden mit eigener Welt):
 *   const kl = fange(b, () => klippeAce(b, { besetzung: 'ace' }));   je Bild: kl.zeige(t >= tKlippe); if (t >= tKlippe) kl.r.zeichne(…);
 */
export function fange(b, fn) {
  const halter = () => [...b.halter.values(), b.hud];
  const kinder = () => { const s = new Set(); for (const h of halter()) for (const c of h.children) s.add(c); return s; };
  const vor = kinder(), r = fn(), neu = [...kinder()].filter((c) => !vor.has(c));
  return { r, gruppen: neu, zeige(an) { for (const g of neu) g.visible = !!an; return !!an; } };
}

// =====================================================================================================================
//  FIGUREN UND DINGE
// =====================================================================================================================
/**
 * Ding, Tier oder Boot (aus /flach2d/dinge_plus.js, wesen_plus.js, schiffe_plus.js) auf eine Ebene stellen. Kein Mensch: dafür figur().
 *   const boot = stelle(b, erstelleSaboBoot, { x: 300, y: 380, massstab: 0.45, ebene: 44, zustand: { segel: 1 } });
 * Je Bild: boot.wurzel.position.set(x, y, 0); boot.zustand.… = …; boot.aktualisiere();
 * Ein Ding, das eine Figur in der Faust hält: ding(b, erstelle, …) aus hilf_faeden.js und halten(fig, 'R', d.halter).
 */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene);
  if (s.zustand) Object.assign(s.zustand, zustand);
  s.aktualisiere?.();
  return s;
}
/** Gruppe an einen Weltpunkt setzen (mit Drehung und Größe). */
export function platz(g, x, y, dreh = 0, mass = 1) { g.position.set(x, y, 0); g.rotation.z = dreh; g.scale.setScalar(mass); return g; }

/**
 * Eigene Pose der Figur k-weit einmischen:  pose(ace, weich(t, a, a + 0.4), 'rohr_schulter');
 * Nach der Grundhaltung (ruhe/gehen) aufrufen. Nie fig.pose('…') allein: das setzt Füße und Standort zurück.
 * Für Posen im Knien oder Liegen: opt { fuesse: false }.
 */
export function pose(fig, k, name, opt) { return k > 0 ? mitGewicht(fig, k, () => fig.pose(name), opt) : fig; }

/**
 * Knien von vorn, klar lesbar: beide Knie vorn am Boden, Oberschenkel senkrecht, Unterschenkel liegen verkürzt nach hinten-außen flach am Boden.
 * hoch = sichtbarer Anteil der Oberschenkel (1 aufrecht, 0,75 Gesäß Richtung Fersen). k = 0…1. Nach ruhe(), vor fertig().
 * Für ein Knie am Boden (ein Fuß steht vorn): knien(fig, k, { bein: 'L' }) aus bewegung_plus.js.
 */
export function knieSitz(fig, k = 1, { hoch = 0.85, weit = 84, fuss = [56, 50], knieY = -30 } = {}) {
  return mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, f = M.f, ky = knieY * f;
    K.becken.position.x = M.becken[0]; K.becken.position.y = ky + 0.86 * hoch * M.OS + (M.becken[1] - M.hueft.L[1]); K.becken.rotation.z = 0;
    for (const [X, q] of [['L', 1], ['R', -1]]) { const knie = [q * weit * f, ky]; setzeBein(fig, X, knie, [knie[0] + q * fuss[0] * f, ky + fuss[1] * f], q * 0.8); }
    if (fig.zustand && 'knien' in fig.zustand) fig.zustand.knien = 0;
  }, { fuesse: false });
}

/**
 * Knien von vorn für Figuren mit langem Mantel, die Z.knien zeichnen können (Sabo): die Knie sinken gerade nach unten bis auf den Boden, die Beine gehen nie
 * zur Seite auseinander, die Unterschenkel verschwinden hinter den Knien. hoch wie bei knieSitz. k = 0…1. Nach ruhe(), vor fertig().
 */
export function knieMantel(fig, k = 1, { hoch = 0.85, weit = 92 } = {}) {
  if (k <= 0) return fig;
  mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, f = M.f, ky = 52 * f;
    K.becken.position.x = M.becken[0]; K.becken.position.y = ky + 0.86 * hoch * M.OS + (M.becken[1] - M.hueft.L[1]); K.becken.rotation.z = 0;
    for (const [X, q] of [['L', 1], ['R', -1]]) setzeBein(fig, X, [q * weit * f, ky], [q * weit * f, ky - 12], 0);
  }, { fuesse: false });
  if (fig.zustand && 'knien' in fig.zustand) fig.zustand.knien = k > 0.6 ? 1 : 0;
  return fig;
}

/**
 * Kind ohne Kratzer, Schrammen, Flecken auf der Haut und ohne rote Narbe in der Braue (Ace als Kind). Regel: kein verletztes Kind zeigen.
 * Einmal beim Bau:  const ace = ohneBlessuren(figur(b, erstelleAceKind, { … }));   Für Ace Kind und Ruffy am Berg nehmen.
 * Ruffys verheilte Narbe unter dem Auge, die Pflaster und der Dreck auf dem Hemd bleiben. Wirkt nur an dieser einen Figur.
 */
export function ohneBlessuren(fig) {
  const T = fig?.zeichner, F = fig?.farben ?? {};
  if (!T || T.__sauber) return fig;
  T.__sauber = true;
  const weg = new Set([F.schramme, 0xa8504a].filter((c) => c != null)), dreck = F.dreck, hemdFarbe = F.tank;
  const linie = T.linie, clip = T.clip, formAlt = T.form, beginne = T.beginne;
  let hemd = -1;
  T.beginne = function () { hemd = -1; return beginne.call(this); };
  T.form = function (polys, f, o) { const r = formAlt.call(this, polys, f, o); if (hemdFarbe != null && f?.h === hemdFarbe) hemd = r; else if (r === hemd) hemd = -1; return r; };
  T.linie = function (pts, w, farbe, o) { if (weg.has(farbe)) return null; return linie.call(this, pts, w, farbe, o); };
  T.clip = function (ref, pts, farbe, o) { if (dreck != null && farbe === dreck && ref !== hemd) return null; return clip.call(this, ref, pts, farbe, o); };
  fig.aktualisiere();
  return fig;
}

/**
 * Schattenriss zum Umschalten: alle Farben der Figur k-weit zum dunklen Ton. Je Bild NACH fertig(fig). k = 0 stellt die Farben zurück.
 * Es gibt nur die Vorderansicht: Wer von hinten zu sehen ist, ist ein Schattenriss.
 * Soll die Figur die ganze Szene dunkel bleiben: alsSchattenriss(fig) aus hilf_ace_faeden.js (einmal beim Bau, nicht umschaltbar).
 */
export function schattenriss(fig, k = 1, ton = 0x1a1016) {
  const mat = fig.zeichner?.mat; if (!mat) return false;
  const tc = new Color(ton);
  for (const [, m] of mat) { const u = m.uniforms?.farbe; if (!u) continue; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(m.userData.c0).lerp(tc, klemme(k)); }
  return true;
}

// =====================================================================================================================
//  SPRECHEN UND BLICK
// =====================================================================================================================
/** true, solange Satz n als Zitat gesprochen wird (mit kleinem Rand). Bei einem Erzähler-Satz immer false. */
export function spricht(n, t, rand = 0.05) { const z = zitat(n); return !!z && t >= z.von - rand && t <= z.bis + rand; }
/**
 * Die Figur spricht Satz n:  rede(ace, t, 30, { geste: 'L', seed: 3 });   Nach der Grundhaltung, vor fertig().
 * Bewegt den Mund nur in der Zeit des Zitats. Ist Satz n ein Erzähler-Satz, passiert nichts (Mund bleibt zu) und die Konsole warnt einmal.
 * geste: 'L' | 'R' | 'beide' | false. Die Hand nehmen, die vom Gegenüber WEG zeigt (bleibt auf ihrer Körperseite). L = im Bild rechts.
 * Rückgabe: true, solange gesprochen wird (z. B. für gefuehl oder einen Blick).
 */
const gewarnt = new Set();
export function rede(fig, t, n, opt = {}) {
  const z = zitat(n);
  if (!z) { if (!gewarnt.has(n)) { gewarnt.add(n); console.warn(`hilf_ace: Satz ${n} hat keinen Sprecher (Erzähler). rede() bewegt keinen Mund.`); } return false; }
  sprechen(fig, t, z.woerter, { geste: false, ...opt });
  return t >= z.von - 0.05 && t <= z.bis + 0.05;
}
/** Alle Zuhörer schauen den Sprecher an:  hoertZu([sabo, ruffy], ace, 0.8);   Nach der Grundhaltung, vor fertig(). */
export function hoertZu(figs, sprecher, k = 1) { const p = kopfPunkt(sprecher); for (const f of feld(figs)) if (f && f !== sprecher) schauZu(f, p, k); }

// =====================================================================================================================
//  WASSER
// =====================================================================================================================
/**
 * DECKENDES Wasser VOR den Figuren (gewellte Oberkante mit Kontur, Glanzstreifen): Figuren dahinter stecken wirklich im Wasser.
 *   const w = wasserBand(b, 72, { x0: -400, x1: 1500, farbe: 0x5aa2cc });   je Bild: w.zeichne(t, yWasserlinie, an);
 * Ebene höher als die Figur. Kein durchsichtiges Wasser bauen (liegt sonst über allem, siehe Fehlerliste im Rezept).
 */
export function wasserBand(b, ebene = 72, { x0 = -4000, x1 = 6000, farbe = 0x5aa2cc, tief = 2600, n = 22, sx0 = null, sx1 = null } = {}) {
  const g = gruppe(b, ebene), oben = [], N = Math.ceil((x1 - x0) / 45);
  for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; oben.push([x, 9 * Math.sin(x * 0.035) + 5 * Math.sin(x * 0.011 + 1)]); }
  g.add(form(b.stil, [...oben, [x1, -70], [x0, -70]], farbe, { kontur: 0.55, ordnung: 0 }));
  g.add(flaeche(b.stil, [[x0, -34], [x1, -34], [x1, -tief], [x0, -tief]], farbe, { ordnung: 1 }));
  const str = [], a = sx0 ?? x0, c = sx1 ?? x1;
  for (let i = 0; i < n; i++) { const w = 40 + 90 * zufall(71, i), o = flaeche(b.stil, ellipse(0, 0, w, 4.5, 0, 10), i % 3 ? farbMix(farbe, 0xffffff, 0.45) : farbMix(farbe, 0x103a60, 0.3), { ordnung: 2 }); g.add(o); str.push({ o, x: a + (c - a) * zufall(72, i), y: -30 - 620 * zufall(73, i) ** 1.4, ph: zufall(74, i) * 6 }); }
  return { gruppe: g, zeichne(t, y, an = true) { g.visible = !!an; if (!an) return; g.position.set(0, y + 5 * Math.sin(t * 1.6), 0); for (const s of str) s.o.position.set(s.x + 26 * Math.sin(t * 0.9 + s.ph), s.y + 3 * Math.sin(t * 1.3 + s.ph), 0); } };
}
/**
 * Platscher: Tropfen fliegen ab t0 aus dem Punkt p nach oben auseinander, dazu ein Ring auf dem Wasser.
 *   const pl = platsch(b, 73);   je Bild: pl.zeichne(t, wort(34, 'Wasser'), [x, yWasserlinie], 1, 0.9, 1);
 * k = Größe, dauer in s, breit = Streuung. Vor t0 und nach t0 + dauer unsichtbar.
 */
export function platsch(b, ebene = 73, { n = 14, farbe = 0xffffff, rand = 0x3c82b8, ring: mitRing = true } = {}) {
  const g = gruppe(b, ebene), ts = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 9, 14, 0, 10), farbe, { kontur: 0.35, konturFarbe: rand, ordnung: i }); g.add(o); ts.push(o); }
  const ring = form(b.stil, ellipse(0, 0, 100, 15, 0, 20), farbe, { kontur: 0.35, konturFarbe: rand, ordnung: -1 }); g.add(ring);
  return { gruppe: g, zeichne(t, t0, p, k = 1, dauer = 0.9, breit = 1) {
    const u = t - t0, an = u > 0 && u < dauer; g.visible = an; if (!an) return;
    ts.forEach((o, i) => { const a = (zufall(81, i) - 0.5) * 1.7 * breit, v = (520 + 440 * zufall(82, i)) * k, y = p[1] + Math.cos(a) * v * u - 1500 * u * u; o.visible = y > p[1] - 12; o.position.set(p[0] + Math.sin(a) * v * u * 0.6, y, 0); o.rotation.z = -a; o.scale.setScalar((0.8 + 0.8 * zufall(83, i)) * k); });
    const r = u / dauer; ring.visible = mitRing && r < 0.6; ring.position.set(p[0], p[1] + 4, 0); ring.scale.set((0.5 + 1.4 * r) * Math.min(k, 1.5), (1 - 0.8 * r) * Math.min(k, 1.5), 1);
  } };
}
