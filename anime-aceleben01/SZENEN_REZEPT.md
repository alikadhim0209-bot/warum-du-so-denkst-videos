# Szenen-Rezept für aceleben01

Für alle, die eine Szene bauen. Kurz und zum Abschreiben. Stand 25.12.2026, am Code geprüft und gerendert.

- Deine Datei: `film/aceleben01/szenen/sz_<ID>.js` (z. B. `sz_B04.js`). Sie hat genau ein `export const szene = { … }`.
- Die Sammeldatei `abschnitt_<X>.js` lädt sie von allein. Nicht ändern.
- Gemeinsame Helfer: `szenen/hilf_ace.js` (neu), `szenen/hilf_plus.js`, `szenen/hilf_ace_faeden.js`, `szenen/hilf_faeden.js`, `motor/bewegung_plus.js`. Nur nutzen, nie ändern.
- Laufendes Muster: `szenen/_hilf_ace.js`. Ansehen mit `o=test:hilf_ace`. Bilder dazu: `code/ausgabe/aceleben01/sz_hilf_ace/`.
- Eigene Helfer, die nur deine Szene braucht: in deine Datei schreiben.

## 1. Muster einer Szenen-Datei

```js
// sz_C01.js – Szene C01 (Sätze 29–31): Lichtung, Sake. BAUPLAN Abschnitt 5.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';          // Figuren liegen in code/flach2d (mit / am Anfang)
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { satz, wort, wortEnde, weich, huegel } from '../motor/zeit.js';
import { ruhe, greifen, schauZu, gefuehl, jubeln, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, kam, nahPunkt, rede, hoertZu, ohneBlessuren } from './hilf_ace.js';

export const szene = {
  id: 'C01', von: 29, bis: 31, ut: 'auto', stark: ['Sake', 'Brüdern', 'drei'], ein: { art: 'schub', richtung: 'links' },
  baue(b) {                                                                 // darf auch async sein
    // 1. Ort und Figuren, einmal
    const ort = legeOrt(b, baueBerg, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, SX = ort.anker.stumpf[0];
    const AX = SX + 185, ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: BO - 14, massstab: 0.55, ebene: 62, name: 'ace' }));
    const sabo = figur(b, erstelleSaboKind, { x: SX - 185, y: BO - 14, massstab: 0.55, ebene: 62, name: 'sabo' });
    // 2. Zeiten, nur über satz() und wort()
    const tSake = wort(29, 'Sake'), tWer = wort(30, 'Wer'), tBr = wort(30, 'Brüdern'), tJetzt = wort(31, 'jetzt'), tDrei = wort(31, 'drei');
    // 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const E = einstellungen('C01', [
      [satz(29).start, 'beide',   { auf: [ace, sabo], anteil: 0.47, weit: true }],       // Totale, höchstens 1,5 s
      [tSake,          'ace',     { punch: nahPunkt(ace, 70), zoom: 1.9 }],              // Punch-in
      [tWer,           'rede',    { auf: [ace, sabo], anteil: 0.52, bisHuefte: true }],  // beide, Ace spricht
      [tBr,            'sabo',    { punch: nahPunkt(sabo, -70), zoom: 1.9 }],            // Gegenschuss: Zuhörer
      [tJetzt,         'schluss', { auf: [ace, sabo], anteil: 0.47 }],
    ], satz(32).start);                                                     // Ende = Start des Satzes nach „bis“
    return { zeichne(t) {
      ort.zeichne(t);                                                       // Hintergrund lebt
      ruhe(ace, t, { seed: 6 }); ruhe(sabo, t, { seed: 9 });                // 4. Grundhaltung zuerst
      const k = weich(t, tWer - 0.3, tWer + 0.15);                          // 5. Posen und Arme
      if (k > 0) { greifen(ace, 'R', [AX - 150, BO + 330], k, { hand: 'locker' }); ace.zustand.arm.R = 'vor'; }
      if (t >= tWer) { ace.zustand.halt.R = 'schale'; ace.zustand.fuell = 0.85; }
      const spricht = rede(ace, t, 30, { geste: false, seed: 3 });          // 6. Zusätze: Mund, Gefühl, Blick
      gefuehl(ace, spricht || t >= tBr ? 'grinsen' : 'ernst');
      schauZu(ace, t < tWer ? [SX, 560] : kopfPunkt(sabo), 0.8);
      hoertZu([sabo], ace, 0.9); gefuehl(sabo, t >= tBr ? 'lachen' : 'neutral');
      jubeln(sabo, t, weich(t, tDrei - 0.25, tDrei + 0.1));
      kam(b, t, E, { ort });                                                // 7. Kamera
      autoUt(b, [ace, sabo]);                                               // 8. Untertitel-Lage
      fertig(ace); fertig(sabo);                                            // 9. zeichnen
    } };
  },
};
```

## 2. Reihenfolge je Bild (immer so)

1. `ort.zeichne(t)`. Bei zwei Orten nur den sichtbaren.
2. **Grundhaltung** je Figur, genau eine: `ruhe`, `gehen`, `rennen`, `gehenVorn` oder `grund`. Sie setzt die Figur ganz zurück.
3. **Posen**: `pose`, `sitzen`, `knien`, `knieSitz`, `liegen`, `hinfallen`, `aufstehen`, `jubeln`, `weinen`, `erschrecken`, `mitGewicht`.
4. **Zusätze**: `fig.zustand.…`, `gefuehl`, `rede`, `schauZu`, `hoertZu`, `greifen`, `zeigen`, `halten`, `winken`.
5. `kam(b, t, E, { ort })` oder `kamera(b, t, liste)`.
6. `autoUt(b, [Figuren im Bild])`.
7. `fertig(fig)` für jede Figur. Danach: `schattenriss(fig, k)`, `traenenTropfen`.

Alles rechnet nur aus `t`. Kein `Math.random`, kein `Date.now`, kein Zähler. Zufall: `zufall(seed, i)` und `rauschen(x, seed)` aus `zeit.js`.
Die Szene muss auch 0,5 s vor ihrem Anfang und nach ihrem Ende stimmen. Darum Zeiten mit `weich(t, a, b)` und `klemme` bauen, nie durch eine Zeitspanne teilen, die 0 sein kann.

## 3. hilf_ace.js – jede Funktion

| Funktion | Was sie tut | Beispiel |
|---|---|---|
| `einstellungen(id, liste, tEnde)` | Liste `[Startzeit, Name, Kamera]`. Schreibt beim Bau alle Abstände und Prüf-Bildnummern in die Konsole. Warnt über 3,0 s, bei `weit: true` über 1,5 s, bei falscher Reihenfolge und unter 0,3 s. | siehe Muster |
| `E.bei(t)` | laufende Einstellung `{ i, name, t0, t1, u, neu }` | `if (E.bei(t).name === 'ace') …` |
| `E.ist(t, 'a', 'b')` | läuft gerade eine dieser Einstellungen? | `zeig(garp, E.ist(t, 'huette'))` |
| `E.seit(t)` · `E.bilder()` | Sekunden seit dem Schnitt · Bildnummer aus der Mitte jeder Einstellung | `weich(E.seit(t), 0, 0.3)` |
| `kam(b, t, E, { ort })` | setzt die Kamera. Mit `ort` bleibt das Bild im Ort (kein Papier am Rand). Gibt `E.bei(t)` zurück. | `const e = kam(b, t, E, { ort });` |
| `zoomFuer(fig, 0.55)` | Zoom, bei dem die Figur (Sohle bis Scheitel) 55 % der Bildhöhe hat | `{ x: 500, y: 700, zoom: zoomFuer(ace, 0.5) }` |
| `figurHoehe(fig)` | Höhe in Welt-Pixeln, Sohle bis Scheitel | – |
| `nahPunkt(fig, dx, tiefer)` | fester Punkt für einen Punch-in auf EINE Figur. `dx` schiebt vom Nachbarn weg. | `{ punch: nahPunkt(ace, 70), zoom: 1.9 }` |
| `zeigeOrt(ort, an)` | Ort ein oder aus | Abschnitt 7 |
| `zeig(figs, an)` | Figur oder Liste ein oder aus, mit Schatten. `an = true` = sichtbar. | `zeig([garp, dadan], t >= tHuette)` |
| `aus(fig, an)` | dasselbe für eine Figur (Name aus code_pruefung). `aus(f, true)` = sichtbar! | – |
| `nur(alle, ...sichtbar)` | von allen nur diese zeigen | `nur([ace, sabo, ruffy], ace)` |
| `fange(b, fn)` | merkt alle Gruppen, die `fn` anlegt → `{ r, zeige(an) }` | `const kl = fange(b, () => klippeAce(b)); kl.zeige(t >= tK);` |
| `stelle(b, erstelle, opt)` | Ding, Tier, Boot auf eine Ebene (kein Mensch) | `stelle(b, erstelleSaboBoot, { x: 300, y: 380, massstab: 0.45, ebene: 44 })` |
| `platz(g, x, y, dreh, mass)` | Gruppe an einen Punkt setzen | `platz(brief, 540, 620, 0.2)` |
| `pose(fig, k, 'name')` | eigene Pose der Figur k-weit einmischen | `pose(ace, weich(t, a, a + 0.4), 'rohr_schulter')` |
| `knieSitz(fig, k, opt)` | Knien von vorn, beide Knie am Boden | `knieSitz(ace, weich(t, a, a + 0.5), { hoch: 0.8 })` |
| `ohneBlessuren(fig)` | Kind ohne Kratzer und ohne Narbe in der Braue. Für Ace Kind und Ruffy am Berg. | `ohneBlessuren(figur(b, erstelleAceKind, {…}))` |
| `schattenriss(fig, k, ton)` | Figur k-weit dunkel, umschaltbar. Je Bild NACH `fertig`. | `fertig(ace); schattenriss(ace, t < tLicht ? 1 : 0);` |
| `rede(fig, t, n, opt)` | Figur spricht Satz n. Mund nur in der Zeit des Zitats. Gibt true, solange gesprochen wird. | `rede(garp, t, 16, { geste: 'L' })` |
| `spricht(n, t)` | wird Satz n gerade gesprochen? | `gefuehl(ace, spricht(2, t) ? 'wut' : 'ernst')` |
| `hoertZu(figs, sprecher, k)` | alle anderen schauen den Sprecher an | `hoertZu([sabo, ruffy], ace)` |
| `wasserBand(b, ebene, opt)` | deckendes Wasser VOR den Figuren | `w.zeichne(t, yLinie, an)` |
| `platsch(b, ebene, opt)` | Spritzer mit Ring ab `t0` | `pl.zeichne(t, wort(34, 'Wasser'), [x, y], 1)` |

Kamera-Zeile in `einstellungen`: alles, was `kamera()` kennt, dazu `anteil` und `weit`.
- `{ auf: [a, b], anteil: 0.5 }` beide im Bild, fester Zoom. Die ERSTE Figur der Liste bekommt den Anteil. `bisHuefte: true` rückt höher.
- `{ punch: fig, zoom: 1.9 }` Punch-in auf Kopf und Brust. Bei Kindern bremst der Kopf-Schutz bei etwa 65 % Bildhöhe. Das passt zur Regel.
- `{ x, y, zoom, fahrt: [dx, dy] }` freie Einstellung mit Fahrt. Der Zoom bleibt in einer Einstellung immer fest.

## 4. hilf_plus.js – das Wichtigste

- `legeOrt(b, baue, opt)` → `ort.boden`, `ort.anker.<name>`, `ort.bereich`, je Bild `ort.zeichne(t)`.
- `figur(b, erstelle, { x, y, massstab, ebene, name, schatten, …Optionen })`. Weiter vorn = kleineres y und höhere Ebene.
- `setzeEbene(fig, nr)` zum Umsortieren. Nie `b.setzeEbene(fig.wurzel)`.
- `gruppe(b, ebene)` für eigene Dinge: `g.add(form(b.stil, punkte, farbe, { ordnung }))` (`form` aus `motor/effekte2d.js`).
- `kamera(b, t, liste)` nimmt `kam()` schon für dich. `autoUt(b, figs, { reihe })` siehe Abschnitt 8.
- `sitzKiste(b, { x, boden, breite, hoehe: sitzHoehe(fig), farbe, ebene })` → `sitzY`, `fussY`. Dann `ruhe(fig, t, { x, y: k.fussY }); sitzen(fig, k.sitzY, k01)`.
- `vignette(b)` → `.zeichne(k)`. `traenenTropfen(b, fig)` → `.zeichne(t, k)` nach `fertig`. `hintergrundLeute(b, [...])` → `.zeichne(t)`.
- `stufe(t, [[t0, a], [t1, b]])` schaltet einen Wert hart um (Ebene, Hut, Gesicht).

## 5. Fäden (hilf_ace_faeden.js, hilf_faeden.js)

- `startbildAce(b, { baueOrt: await ladeGasse() })` → `sb.zeichne(loopU(t, 'anfang'), …)`. A01 und I07. Muster: `_ace_faeden.js`.
- `klippeAce(b, { besetzung: 'ace' | 'ace_garp' | 'ace_ruffy' })` → `kl.zeichne(t, { … })`. A02, B02, C05. Setzt die Kamera selbst (`kamera: false` schaltet das ab).
- `alsSchattenriss(fig)` einmal beim Bau: Figur bleibt dunkel. Zum Umschalten: `schattenriss` aus hilf_ace.js.
- `handAufsichtAce(b, { boden })`, `erinnerungsBild(b, { radius })` für Teil 2 und 3.
- `ding(b, erstelle, { massstab, ebene })` → `halten(fig, 'R', d.halter, { winkel })`. Das Ding sitzt fest in der Faust.
- Beispiele und Optionen: Kopf von `hilf_ace_faeden.js` und `BAUTEILE.md`, Abschnitt „faeden“.

## 6. bewegung_plus.js – das Wichtigste

- `ruhe(fig, t, { seed, x, y })` steht, atmet, blinzelt. Jede Figur einen eigenen `seed`.
- `gehen(fig, t, { x0, x1, t0, t1, seed })`, `rennen(…)`. Tempo echt: gehen 700–1200, rennen 2000–3000 Pixel je Sekunde mal Maßstab. Wege bis etwa 3 s.
- `sitzen(fig, sitzY, k)`, `knien(fig, k, { bein: 'L' })`, `liegen(fig, k, { richtung: ±1 })`, `hinfallen(fig, t, t0)`, `aufstehen(fig, t, t0)`.
- `mitGewicht(fig, k, () => { … }, { fuesse: false })` mischt eine Zielhaltung über die Gelenkwinkel ein.
- `gefuehl(fig, 'ernst')`. `schauZu(fig, [x, y], k)`. `zeigen(fig, 'L', [x, y], k)`. `winken(fig, t, 'L', k)`.
- `greifen(fig, 'R', [x, y], k, { hand, knick, handWinkel })` Hand an einen Weltpunkt. Danach `fig.zustand.arm.R = 'vor'`, wenn der Arm vor dem Rumpf liegen soll.
- `halten(fig, 'R', ding.halter, { winkel })`, `tragen(traeger, getragener, { art })`, `erschrecken(fig, t, t0, { von })`, `jubeln(fig, t, k)`, `weinen(fig, t, k)`.
- Punkte: `kopfPunkt(fig)`, `handPunkt(fig, 'L')`, `punktWelt(fig, 'oberarm_L', [dx, dy])`.
- `L` ist die linke Hand der Figur und liegt im Bild RECHTS. Die Figur schaut uns an.
- Mehr: `motor/LIESMICH_PLUS.md`, Abschnitt 4.

## 7. Figuren ein und aus, zwei Orte in einer Szene

```js
const a = legeOrt(b, baueBerg, { teil: 'huette' }), c = legeOrt(b, baueBerg, { teil: 'wald' });   // in baue(b)
const tW = wort(22, 'Wald');
// in zeichne(t):
const imWald = t >= tW;                       // hart, an einem Wort
zeigeOrt(a, !imWald); zeigeOrt(c, imWald);
(imWald ? c : a).zeichne(t);                  // nur den sichtbaren Ort zeichnen
zeig([garp], !imWald); zeig([ace, ruffy], true);
// Figuren trotzdem jedes Bild mit Grundhaltung und fertig() versorgen. Der Platz je Ort: ruhe(ace, t, { x, y }).
kam(b, t, E, { ort: imWald ? c : a });
```
- Der Wechsel des Orts steht als Zeile in `einstellungen` am selben Wort. So ist er ein harter Schnitt.
- Tag und Nacht: denselben Ort zweimal laden (`zeit: 'abend'`, `zeit: 'nacht'`) und umschalten.
- Ein Faden mit eigener Welt (z. B. `klippeAce`): mit `fange(b, …)` bauen und mit `.zeige(an)` schalten.
- Figuren tauchen nie aus dem Nichts auf. Ein- und Ausschalten nur mit einem Schnitt oder außerhalb des Bildes.

## 8. Untertitel-Lage

- In der Szene `ut: 'auto'`. Je Bild NACH der Kamera: `autoUt(b, [alle Figuren im Bild])`.
- Wunsch-Reihenfolge ändern: `autoUt(b, figs, { reihe: ['oben', 'unten', 'mitte'] })`. Standard: unten, oben, mitte.
- Je Satz fest: `ut: { 30: 'oben', std: 'auto' }`. Ohne Schrift: `'aus'`. Bänder von oben: 255–505, 775–1025, 1175–1425.
- Kein Gesicht im Band. Mit Untertiteln rendern (ohne `ohneut:1`) und ansehen.
- `stark: ['Wort', …]` färbt Wörter rot.

## 9. Wer ist wer (Teil 1)

Alle Dateien liegen in `/flach2d/`. Alle haben `stehen`. Gleicher Maßstab = echte Größen. Höhe = Scheitel bei Maßstab 1.

| Figur | Datei · Funktion | Optionen | Posen · Gesichter · Zustand | Höhe | üblicher Maßstab |
|---|---|---|---|---|---|
| Ace Kind | `figur_acekind_plus.js` · `erstelleAceKind` | `rohr` (aus) | Posen `rohr_schulter`, `einschenken`, `schale_heben`. Gesichter standard, neutral, ernst, wut, traurig, schreck, lachen, finster, grinsen. `zustand.halt.L/R = 'rohr' \| 'flasche' \| 'schale'`, `haltW`, `fuell`, `giesst`, `stumpf` | 1127 | 0,55 (Startbild 0,5) |
| Ace erwachsen ohne Hut | `figur_ace_plus.js` · `erstelleAce` | `hut: false` (oder `hut: true` und `zustand.hutAn = 0`), `ketten` | Posen `hut_tippen`, `zettel_geben`, `knien_ketten`, `dazwischen`, `sinken`. Gesichter standard (grinst!), ernst, traurig, lachen, laecheln_traenen. `zustand.flammen`, `flammenT`, `halt.L/R = 'zettel'` | 1570 | 0,45 |
| Sabo Kind | `figur_sabokind_plus.js` · `erstelleSaboKind` | `rohr` (aus), `hut` (an) | Posen `winken`, `im_boot`. Gesichter standard, neutral, ernst, wut, traurig, schreck, lachen. `zustand.halt.L/R = 'rohr'`, `boot` | 1127 | 0,55 |
| Ruffy Kind (Berg) | `figur_ruffykindberg_plus.js` · `erstelleRuffyKindBerg` | `narbe` (an), `hut` (an), `gefesselt`, `verband` | Posen `tapfer`, `gefesselt`, `trotzig`, `jubeln`, `huthalten`. Gesichter grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck, weinen, trotzig. `fig.zeige('hut', an)` | 980 | 0,55 (Klippe 0,48) |
| Garp | `figur_garp_plus.js` · `erstelleGarp` | – | Posen `packen`, `werfen`, `lachen`. Gesichter laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn | 2440 | 0,62 × Maßstab der anderen (bei 0,45: 0,28). Klippe 0,39 |
| Dadan | `figur_dadan_plus.js` · `erstelleDadan` | – | Posen `arme_verschraenkt`, `schimpfen`. Gesichter wie Garp | 1880 | 0,45 |
| Bergräuber | `figur_bandit_plus.js` · `erstelleBandit` | `nr` 0–5 (0 = Higuma) | Posen `bier_schuetten`, `drohen`, `rudern`, `kind_halten`, `stossen`. Gesichter wie Garp | bis 1615 | 0,45 (wie Dadan) |
| Hafenpiraten | `figur_hafenpirat_plus.js` · `erstelleHafenpirat` | `nr` 0–5 (0 = Anführer) | Posen `drohen`, `ausholen`. `zustand.knueppel`. Nie gegen ein Kind richten, der Schlag wird nie gezeigt | 1460–1655 | 0,45 (Startbild 0,46) |
| Rouge | `figur_rouge_plus.js` · `erstelleRouge` | `bauch`, `gesicht`, `licht: 'gegen' \| 'weich'` | Posen `fenster`, `bett`, `brust`, `wiege`. Zustand `bauch`, `gesicht`, `bluete`, `handSinkt`, `blickMeer`. Im Bett: `b.ebene(rouge.vorn, 74)` | 1409 | 0,45 |

Mehr zu Rouge und den Orten N1 bis N3: `BAUTEILE.md` (mit `grep -n "^## "` die Abschnitte holen). Vor dem Bau den Kopf der Figuren-Datei lesen.

## 10. Rendern und messen

```bash
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
P=ausgabe/aceleben01/sz_C01
# Einzelbild, schnell. Bild n = Sekunde mal 30. Die Konsole nennt je Einstellung eine Bildnummer aus der Mitte.
node render/render.mjs film/aceleben01 --bild 2943 --param "o=nur:C;sz:C01;q:PREVIEW" --aus $P/b2943.png
# ohne Untertitel: ;ohneut:1 anhängen. Volle Güte: q:PREVIEW weglassen.
# Mehrere Bilder zugleich: for n in 2820 2878 2943; do node render/render.mjs … --bild $n … & done; wait
# Kanten prüfen (0,5 s davor und danach): Nachbarn mitladen, z. B. "o=nur:C;sz:C01,C02;q:PREVIEW"
# Messmodus: Rahmen je Figur, hier jedes 10. Bild
node render/render.mjs film/aceleben01 --bild 2800 --param "o=nur:C;sz:C01;q:PREVIEW;mess:2800-3090-10" --bericht $P/mess.json --aus $P/mess.png
python3 -c "
import json
for r in json.load(open('$P/mess.json')): print(r['n'], 'punch' if r['punch'] else '', r['zoom'], *[f\"{f['name']} {round((f['ganz'][3]-f['ganz'][1])/19.2)}%\" for f in r['figs']])"
```
- Die Zahl im Bericht misst die ganze Figur mit Haaren und Hut. Sabo mit Zylinder zählt darum etwa 8 Punkte mehr als Ace. `kopf` ist im Bericht leer.
- Lädst du nur eine Szene, ist außerhalb ihrer Zeit nur Papier. Das ist normal. Die Probe zeigt den Weg mit Nachbarn: `o=test:hilf_ace;rand:1`.
- Zeilen mit `redirector.gvt1.com` oder `www.google.com` sind harmlos. Jede andere Warnung zählt, auch `hilf_ace:` und `zeit.js:`.
- Jedes Bild mit dem Read-Werkzeug ansehen. Arme und Liegen in voller Größe.

## 11. Typische Fehler

- **`wort()` findet falsch.** Der Text muss ein Wortanfang sein. `wort(7, 'D.')` und `wort(12, 'D.')` treffen „Dein“ und „Du“: an „Roger“ oder „Ace“ hängen. Ist `k` größer als die Zahl der Treffer, kommt still das erste Wort. Eine Warnung kommt nur, wenn gar nichts passt. Die Liste von `einstellungen` in der Konsole gegenlesen.
- **Feste Sekunde im Code.** Nie. Auch keine feste Bildnummer.
- **Bild steht zu lang.** Die Warnung von `einstellungen` ernst nehmen. Dann einen Punch-in oder ein Reaktionsbild an ein Wort desselben Satzes hängen.
- **Grundhaltung vergessen.** Dann friert die Figur ein oder verrutscht. `zustand` und `gefuehl` immer NACH der Grundhaltung setzen.
- **`fig.pose('…')` allein.** Setzt Füße und Standort zurück. `pose(fig, k, name)` nehmen.
- **Arm vor dem Gesicht.** `schale_heben` mit vollem Gewicht legt den Ellbogen vor Aces Mund (in der Probe gesehen). Besser `greifen` auf einen Punkt unter der Schulter, wie im Muster.
- **`greifen` und `greife`: Ziel über der Schulter.** Dann dreht sich die Bedeutung von `knick` um. Am Bild prüfen. Der Ellbogen zeigt nach außen oder unten.
- **Hand auf der falschen Seite.** Die Hand nehmen, die zum Ziel zeigt. Kein Arm quer über die Brust. `L` ist im Bild rechts.
- **Punch-in mit Nachbar.** `{ punch: fig }` neben einer zweiten Figur wird ein Zweier, weil der Kopf-Schutz den Nachbarkopf ins Bild zieht. `nahPunkt(fig, ±70)` nehmen.
- **Durchsichtige Teile.** `stile.js` setzt bei `alpha < 1` „transparent“. In einer Figur oder einem Ding liegt so ein Teil dann über allem. Deckend bauen.
- **Aces Standard-Gesicht grinst.** In ernsten Szenen `gefuehl(ace, 'ernst')` setzen. Beim Erzähler bleiben alle Münder zu: `rede` nur für den Sprecher des Satzes (Teil 1: 2 ace, 4 mann, 16 garp, 27 ruffy, 30 ace, 41 ace).
- **Kein `ein`.** Dann kommt der Übergang `iris`. Jede Szene bekommt das `ein` aus dem Bauplan. `vordergrund` dauert 0,75 s (nicht 0,9 s). Nie zweimal derselbe hintereinander.
- **Klippe.** Nicht `klippe(b)` aus `hilf_faeden.js` (feste Besetzung). `klippeAce(b, …)` nehmen.
- **`erstelleSake`** bringt einen eigenen Stumpf mit. Für C01 Aces `zustand.halt` nehmen (`'flasche'`, `'schale'`).
- **Ebene.** Figuren nur mit `setzeEbene(fig, nr)` umsortieren. Wer vorn steht: höhere Ebene und kleineres y.
- **Schale, Rohr, Brief tauchen aus dem Nichts auf.** Dinge mit einem Schnitt ins Bild bringen oder sichtbar holen.
- **Totale zu lang.** `weit: true` setzen, dann prüft `einstellungen` auf 1,5 s.
- **Kinder.** Kein verletztes Kind. `ohneBlessuren` nehmen. Kein Schmerzgesicht, kein Schlag im Bild. B05 nur über Schatten und Reaktion.
- **Liegen.** `liegen(fig, k, { richtung })` liegt flach. Danach nichts am Becken drehen. Einzelbild groß prüfen.
- Orte mit Eigenheiten (Zelle, Grab, Wüste, Mantel-Übergang): `code_pruefung.md`, Abschnitt 0.

## 12. Vor der Abgabe

- [ ] Konsole sauber. Keine `hilf_ace:`-Warnung, keine Gelenk-Warnung, kein `zeit.js: Wort … nicht in Satz`.
- [ ] Kein Bild über 3,0 s, keine Totale über 1,5 s (Liste aus der Konsole in den Bericht kopieren).
- [ ] Hauptfigur 45 bis 65 % (Messmodus). Untertitel auf keinem Gesicht.
- [ ] Drei bewegte Dinge im Hintergrund je Einstellung. Sonst `hintergrundLeute` oder ein eigenes Ding.
- [ ] Je Einstellung ein Bild angesehen, dazu Arme und Liegen in voller Größe.
- [ ] Nur die eigene Datei `sz_<ID>.js` angelegt. Was gefehlt hat, steht im Bericht.
