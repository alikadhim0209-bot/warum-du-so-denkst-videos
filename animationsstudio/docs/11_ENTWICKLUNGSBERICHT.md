# 11 – Entwicklungsbericht Auftrag 10: Animationsstudio auf das nächste Niveau

Stand: 29.11.2026 · Branch `ccr-228fa3e2-1dl3xu` · Blender 5.2.5 LTS, ohne Grafikkarte (4 CPU-Kerne)

Dieser Bericht ist für die unabhängige Kontrolle geschrieben. Jede Zahl stammt aus einem Lauf, der hier genannt ist; die Rohdaten
liegen im Repository (`qa/berichte/…`). **(g)** = gemessen, **(s)** = an Bildern gesehen. Den Ton kann ich nicht anhören – Tonangaben
sind Messwerte. Es wurde **kein vollständiges Video produziert** (Arbeitsregel 6); Fassung v1 und v2 sind unverändert.

---

## 0. Kurzfassung

| Teil | Ergebnis | Belege |
|---|---|---|
| 1 Charaktere & Animation | 14 statt 7 Ausdrücke, Monster-Mimik (10 Ausdrücke), 17 neue Gesten, Kopfbewegung mit Ausholen/Überschwingen, natürlicher Gang **mit Abrollen über Ferse und Ballen** (Fuß taucht 0,06 cm statt 3,6 cm ein, gleitet 0,0 cm), Krampus-Augenringe sichtbar (Kontrast 4,2 → 11,4) – alle Fingerabdrücke unverändert | 26/26 Tests (`skripte/09`), Selbsttest Szenenprüfung 30/30 |
| 2 Umgebungen | neue Stufe `lebendig="voll"` und `wetter=` für alle 5 Schauplätze. **Jede Bewegung einzeln nachgewiesen:** in der Stufe voll sind je Schauplatz 6–8 Bewegungen im Bild sichtbar (Referenzen: 3–6). Alte Stufe dagegen: Gasse 0 von 2, Dorfstraße 1 von 3 sichtbar | `qa/berichte/umgebung_auftrag10.md`, `docs/bilder/10_umgebung_bewegungskarten.jpg` |
| 3 Automatisierung | Kette **Geschichte → Drehbuch-JSON → Prüfung → Plan → Szenen → Prüfung → Selbstkorrektur → Storyboard** läuft in rund 4 Minuten durch (Demo: 3 Szenen, 3 Monster, 12 Einstellungen). Fehler je Runde 3 → 1 → 3 → 1, ein Bildfehler (0,2 s) bleibt. Kein fertiges Video. | `projekte/demo_automatik/ausgabe/`, Selbsttest 27/27 |
| 4 Qualitätssicherung | kalibrierte Toleranzen (Korn war 17-fach zu großzügig), 7 neue Regeln (Eintauchen, Schweben, erstarrte Mimik, Füße angeschnitten, Gesicht verdeckt, Schritt-Ton gegen Fußaufsatz, Szenenübergänge), Grenzwerte für Gesichtsdetails, zwei Fehlalarme alter Regeln behoben. **Fassung v2 fällt mit den strengeren Prüfungen in drei Punkten durch** (siehe 4.6) | Selbsttest Prüfwerkzeuge 49/49 |
| 5 Stilbibliothek | drei unabhängige, maschinenlesbare Stilprofile aus den Messdaten, Stilwahl je Projekt, Endabnahme gegen einen Einzelstil; Untertitel-Akzentfarben erstmals gemessen | Selbsttest 18/18 |

**Die drei wichtigsten ehrlichen Befunde:** (1) Ein Teil der „Eigenbewegung“ aus Auftrag 06–09 war im Bild nie sichtbar (altes Nebelband,
Laternen- und Mondflackern: 0 geänderte Bildpunkte). (2) In v2 taucht die Fußspitze des Kindes beim Gehen bis 3,7 cm in den Boden, der
Krampus bis 3,1 cm – bisher von keiner Prüfung bemerkt. (3) Mit den kalibrierten Toleranzen fällt v2 in der Endabnahme durch (zu wenig Korn).

---

## 1. Charaktere und Animation

Teil 1 wurde in Commit `5c18c3a` abgeschlossen; das Abrollen im Gang kam heute dazu.

| Bereich | Umsetzung | Ergebnis (g) |
|---|---|---|
| Gesichtsausdrücke Hauptfigur | 7 → **14**: neu wuetend, traurig, misstrauisch, neugierig, entsetzt, schreien, erleichtert. Nur aus vorhandenen Teilen: Sichtbarkeit, Brauenwinkel und -höhe (gekeyt), Mundversatz, Formschlüssel „gross“ am offenen Mund | alle 14 setzbar, Bildtafel `docs/bilder/10_ausdruecke_und_mimik.png`; Fingerabdrücke der 5 Outfits unverändert |
| Monster-Mimik (`studio/mimik.py`, neu) | Formschlüssel je Ausdruck auf Brauen, Maul, Zähnen, Bart, Nüstern, Schopf, Halskrause, Mund: Krampus zorn/bruellen/lauern/schnauben, Nachtkrapp zorn/lauern/straeuben, Mittagsfrau grinsen/fauchen/starren. **Augen werden nie verändert** (Stilregel) | Fingerabdrücke unverändert (Mittagsfrau `c895b601190dc040`, Krampus `99de10a87e141bac`, Nachtkrapp `190a171200484e48`); Nachtkrapp-Mimik wirkt auf dem dunklen Kopf schwach (s) |
| Natürlicher Gang `AN_Gehen_Natur` | Arme schwingen 5 % verzögert, Oberkörper nickt, Gewichtsübernahme nach dem Aufsetzen, Kopf gleicht aus, Schal schleppt nach, Fuß hebt früh ab. **Neu heute: Abrollen** – die Hüfte folgt dem jeweils tiefsten Punkt beider Füße (`bewegung.bein_umriss`, `bein_tiefe`) | tiefster Fußpunkt **−0,06 cm** (alter Gang `AN_Gehen_Bodenkontakt`: −3,63 cm); Gleiten nach der offiziellen Kontaktpunkt-Methode **0,0 cm** (alt 0,19 cm); Kopfwippen 4,7 cm (alt 4,9 cm) |
| Gesten | Kind: Abwehr, Ducken, Zurückweichen, Winken, Nicken, Zittern (Schleife), Keuchen (Schleife). Monster: Mittagsfrau Sichelschwung, Zeigen, Lauern; Krampus Kette rasseln, Brüllen, Schnüffeln, Ducken; Nachtkrapp Flügelschlag, Kopf schief, Trippeln | alle gebaut und in einer Testszene durch die Szenenprüfung (Gelenkgrenzen, Augenregel, Schatten) |
| Kopfbewegungen | `kopf_bewegen` (Kind und Monster): Ausholen −12 % bei 20 %, Überschwingen 108 % bei 72 %, Ausschwingen; Augen führen 2 Bilder voraus | in der Testszene ohne Gelenkfehler |
| Krampus-Augenringe | Variante „deutlich“ (`#a8485e`, Deckkraft 1,0, Eigenleuchten 1,0) mit eigenem Fingerabdruck `6a076a7599f60f44` im Manifest | Ringkontrast im Bild **4,2 → 11,4** (Grenze 10); Standard bleibt „dunkel“, damit v1/v2 gleich bleiben → Vorschlag V5 |

Tests: `skripte/09_figuren_und_mimik_pruefen.py` **26 von 26** (heute nach der Gangänderung erneut ausgeführt), `skripte/05_pruefung_selbsttest.py`
**30 von 30** erkannt (erneut ausgeführt). Der alte Gang `AN_Gehen_Bodenkontakt` (v2) ist bewusst unverändert – er taucht weiter ein (Abschnitt 6).

## 2. Lebendige Umgebungen

### 2.1 Neue Bausteine (alle additiv; `lebendig=True` baut exakt wie bisher)

| Wunsch | Baustein | Datei |
|---|---|---|
| Bewegter Nebel | `nebelschwaden` mit Rauschmuster in Objektkoordinaten (`material.nebel_wolkig`), zieht (`leben.ziehe`) und verformt sich (`leben.wabere`), weicher Fuß am Boden | kulisse, material, leben |
| Wind und Pflanzen | `boe` (Neigung mit wandernder Böe, Versatz = x / 3 m/s), `boe_welle` (Böenwelle durchs Kornfeld), `wiege` (Baum, Ast um den Fußpunkt) | leben |
| Partikel und Staub | `staubfeld` + `material.lichtstaub` (**Staub nur im Lichtkegel sichtbar**, Maske aus der Weltposition), Glühwürmchen, Spreu, Blätter (`fliege` mit Taumeln) | kulisse, material, leben |
| Flackernde Lichtquellen | `flackere_wert` (Material-Werte im Takt einer Lampe; symmetrisch: auch dunkler), Fenster je Haus mit eigenem Material, Wandlaterne, Herdfeuer, ferne Fenster gehen an und aus (`schalte`), funkelnde Sterne | leben, schauplatz, kulisse |
| Bewegte Schatten | Wolkenschatten wandern über alle Feldebenen (`wolkenschatten`), Wolken vor Mond/Sonne dämpfen das Licht (`verdecke`, aus Startlage und Geschwindigkeit berechnet), Ast-Schatten im Mondlicht des Kinderzimmers | kulisse, leben |
| Regen und Schnee | `wetter=` für jeden Schauplatz: `regen`, `gewitter` (Regen + Doppelblitz `blitz`), `schnee`, `schneetreiben` (schräg mit Böen); innen nur hinter dem Fenster | schauplatz, kulisse, leben |
| Lebendige Hintergründe | ziehende Wolken, Schornstein mit Rauchsäule (`steige`, je Wolke Ein- und Ausblenden), Fledermäuse/Krähen (`fliege` mit Flügelschlag), Böen im Schneefall | kulisse, leben |

Jede Bewegung trägt sich mit ihren animierten Datenblöcken in eine Liste der Szene ein (`leben.liste()`).

### 2.2 Messverfahren (neu: `skripte/10_umgebung_pruefen.py`, `qa/umgebung_messen.py`)

Je Schauplatz und Stufe ein Probeclip ohne Figuren in fester Totale: 72 Bilder dicht (Helligkeitsleben wie `videometrik.py`) und Bilder bei 5/10/15 s.
**Einzeltest je Bewegung:** nur ihre Animationskurven laufen, alle anderen sind stummgeschaltet; sichtbar = mindestens 20 von 57 600 Bildpunkten
ändern sich um mehr als 3 Graustufen. Kontrolle `lebendig=False`: 0,000 Helligkeitsleben, 0 % bewegte Fläche (die Messung erzeugt kein Rauschen).
Ein erster Versuch mit überlappenden Bildbereichen war nicht eindeutig und wurde verworfen.

### 2.3 Ergebnisse (g)

| Schauplatz | alt (`lebendig=True`): sichtbar / eingetragen · bewegte Fläche · Helligkeitsleben | voll: sichtbar / eingetragen · bewegte Fläche · Helligkeitsleben |
|---|---|---|
| Dorfstraße | 1 / 3 · 0,6 % · 0,088 | **8 / 11** · 21,6 % · **0,203** |
| Gasse | **0 / 2** · 0,0 % · 0,002 | **8 / 10** · 36,5 % · **0,162** |
| Winterhof | 2 / 3 · 40,8 % · 0,130 | **6 / 7** · 44,2 % · **0,183** |
| Kinderzimmer | 2 / 3 · 4,8 % · 0,012 | **8 / 8** · 22,6 % · 0,015 |
| Kornfeld | 2 / 2 · 24,8 % · 0,003 | **7 / 7** · 51,2 % · 0,006 |

Referenz: 3–6 unabhängige Bewegungen je Szene, Helligkeitsleben 0,164–0,222 (fertiges Video mit Figuren und Kompression).
Nicht sichtbar in „voll“: das **alte** Nebelband (horizontal gleichmäßig – seitliches Pendeln unsichtbar), das alte Mondflackern der Gasse,
das Laternenflackern der Dorfstraße bei ±10 % (trägt nur zum Helligkeitsleben bei) und die funkelnden Sterne der Dorfstraße (15 Punkte, knapp
unter der Grenze; der Baum verdeckt sie).

Abstimmung (g, nachvollziehbar): Fenster, die nur heller flackerten, änderten 1–5 Graustufen (die Farbdarstellung drückt Lichter zusammen) →
symmetrisches Flackern. Fenster ±40 % + Laterne ±35 % ergaben Helligkeitsleben **0,49** (über der Referenz = Flackern) → ±28 % / ±10 % ergeben
0,203. Fledermäuse flogen zuerst hinter der Baumkrone (0 Punkte) → davor gesetzt (85 Punkte).

Wetter (`wetter=`; Bau + Szenenprüfung + Probebilder, g): Gasse mit Gewitter – Regen ändert 1 924 Bildpunkte zwischen zwei Bildern, der Blitz
hebt die mittlere Helligkeit von 67,5 auf 79,4 (+18 %) für einen Moment; Dorfstraße mit Schneetreiben 1 988 Punkte; Kinderzimmer mit Regen hinter
dem Fenster nur 281 Punkte – messbar, im kleinen Probebild mit dem Auge kaum zu sehen (s). Alle drei bestehen die Szenenprüfung ohne Fehler.

## 3. Produktionsautomatisierung: GESCHICHTE → STORYBOARD

| Priorität | Modul | was es tut |
|---|---|---|
| 1 Drehbuch als JSON | `studio/drehbuch.py` | Format `drehbuch/1` (Stil, Rollen, Szenen, Beats mit Text, Aktionen, Ausdrücken, Kamera, Ton, Begründung); `pruefe()` gegen den Katalog mit Pfadangabe je Fehler |
| – Katalog | `skripte/11_katalog_erzeugen.py` → `studio/katalog.json` | aus dem Code erzeugt: 5 Orte, Hauptfigur (5 Outfits, 14 Ausdrücke, 14 Aktionen), 3 Monster (Varianten, Mimik, Gesten), 16 Effekte, 4 Wetter – Drehbuch und Bibliothek können nicht auseinanderlaufen |
| 2 Szenenaufteilung | `studio/geschichte.py` | Absätze und eindeutige Ortsnamen trennen Szenen; Ort nach Punktzahl der Ortswörter |
| 3 Charakterauswahl | `studio/geschichte.py` | Hauptfigur = häufigster Name; Monster über ihre Wörter; Auftritt im Satz der ersten Erwähnung; Krampus mit sichtbaren Augenringen |
| – Aktionen/Ausdrücke/Töne | `studio/geschichte.py` | Verben → Gesten und Fortbewegung **in Satzreihenfolge** („erschrak und rannte davon“ = erst Erschrecken, dann Rennen); Gefühlswörter → Ausdruck/Mimik; Geräuschwörter → Effekte; Wetterwörter → `wetter`; jede Entscheidung mit Begründung im Beat |
| 5 Kamera- und Animationsplanung | `studio/planung.py` | eine Einstellung je Satz (lange Sätze geteilt), Größe nach Inhalt (Totale zu Beginn, Nah bei Auftritt und Gefühl, Halbtotale bei Bewegung), **Bewegung und Übergänge nach den Anteilen des gewählten Stils**, Kamerasprünge mit Stil-Sprungdauer, Gesten zeitlich nach Satzbeginn, Fortbewegung nach den Gesten davor |
| – Regie | `studio/regie.py` | baut Szenen aus dem Plan; Ausschnitt deckt die Zielfigur(en) über die ganze Einstellung ab und gleicht Push-in/Schwenk aus; Kopf nie tiefer als 68 % von oben (Untertitelband ab 75,5 %); Gänge enden beim Fersenaufsatz (beide Füße am Boden); **Schritt-Töne werden auf die gemessenen Fußaufsätze gelegt** |
| 4 Storyboard | `werkzeuge/storyboard_bogen.py` | ein Bild je Einstellung mit Zeit, Größe, Ziel, Bewegung, Satz und ggf. Korrekturvermerk |
| 6 Qualitätskontrolle | `skripte/12_geschichte_zu_storyboard.py` | Szenenprüfung, Bild-für-Bild-Vermessung, Videoanalyse mit Untertitelzeiten und Tonplan |
| 7 Fehlererkennung und Selbstkorrektur | dasselbe | Befunde am Bildausschnitt → Korrektur der betroffenen Einstellung (zur Zielfigur hin verschieben/weiten, angeschnittene Nebenfigur hinausschieben, Kopf aus dem Schriftband heben), neu bauen, neu messen; Obergrenze je Einstellung, dann „nicht automatisch lösbar“. **Bewegungs- und Tonfehler werden gemeldet, nicht verdeckt** |

### 3.1 Demo: `projekte/demo_automatik` (eigene Geschichte, 3 Absätze, 12 Sätze)

Lauf: `blender -b --factory-startup -P skripte/12_geschichte_zu_storyboard.py -- projekte/demo_automatik --stil STYLE_002 --runden 4`
(rund 4 Minuten auf 4 CPU-Kernen). Ergebnisse im Ordner `ausgabe/` (Plan, Vermessung, Tonplan, Videoanalyse je Runde, Bericht,
Storyboard `ausgabe/storyboard.png`).

| Schritt | Ergebnis (g) |
|---|---|
| Drehbuch | automatisch erzeugt (`drehbuch.json`): 3 Szenen – Kornfeld mit Mittagsfrau, Winterhof mit Krampus, Kinderzimmer mit Nachtkrapp –, Hauptfigur „Mia“, 12 Beats; Prüfung **ohne Meldung** |
| Plan | 12 Einstellungen, 48,4 s; Kamerabewegung statisch/Push-in/Schwenk **25/42/33 %** (Stil Pocong 24/41/35 %); beide Szenenwechsel Abblenden (Stil: 68 % Abblenden) |
| Szenenprüfung | alle 3 Szenen in allen Runden „bestanden mit Hinweisen“ |
| Schritt-Töne | 6 Krampus-Stampfer auf die gemessenen Fußaufsätze gelegt – Versatz **0 ms** |
| Selbstkorrektur | Fehler der Videoanalyse je Runde **3 → 1 → 3 → 1**, 24 Korrekturen; in Runde 4 keine neue mehr möglich |
| Endstand | **1 Fehler bleibt:** Kopf des Kindes 0,2 s angeschnitten (Szene 2, 29,1 s, direkt nach einem Kamerasprung); 3 Einstellungen erreichten die Korrekturgrenze und bleiben als Hinweis stehen (Randluft, Füße angeschnitten). Ergebnis der Kette daher „durchgefallen“ – ehrlich gemeldet, nicht verdeckt |

Was die Demo auf dem Weg aufgedeckt hat (jeweils behoben und erneut gemessen): Monster, die erst später auftreten, galten bei Bild 1
als „ohne Augen“; die Proportionsprüfung maß den Mantel im Rennen zu breit; die Vermessung erfasste die Beine spät auftretender Monster
nicht (Schritt-Töne galten als „ohne Fußaufsatz“) und vermerkte die Blickrichtung falsch (Wende galt als Rutschen); bei weiten Einstellungen
lag der Kopf einer kleinen Figur im Untertitelband; ein Gang, der mitten im Schritt endete, hielt einen Fuß 2,7 cm in der Luft; die
Selbstkorrektur pendelte zuerst (12 → 9 → 11 Fehler), weil Befunde zu Nebenfiguren die Kamera hin- und herzogen. Am Storyboard gesehen (s):
In zwei Nahaufnahmen sitzt die Mütze des Kindes am oberen Rand; der Satz „Etwas klopfte ans Fenster“ zeigt das Kind statt des Fensters
(die Planung kennt noch kein Ziel „Gegenstand/Ort“).

Selbsttest `qa/automatik_selbsttest.py`: **27 von 27** (Sätze, Hauptfigur, Szenen und Orte der Demo, Monster je Szene, Reihenfolge der
Aktionen, Wetter, Szenenwechsel mitten im Absatz, 7 kaputte Drehbücher mit genau benanntem Fehler, Planung für alle drei Stile:
lückenlose Bildfolge, Kamerabewegungen höchstens 0,10 neben dem Stil, Totale am Szenenbeginn).

## 4. Qualitätssicherung

### 4.1 Realistische Toleranzgrenzen (`qa/toleranzen_kalibrieren.py` → `qa/referenzbereiche_kalibriert.json`, neu)

Toleranz je Merkmal = größter Leave-one-out-Abstand der drei Referenzen (wie weit liegt eine Referenz außerhalb des Bereichs der beiden anderen),
mindestens die Messgenauigkeit. `referenzbereiche.json` bleibt unverändert; `stilvergleich.py --regeln kalibriert` nutzt die neuen Werte.

| Merkmal | Toleranz alt | kalibriert | Faktor alt/neu |
|---|---|---|---|
| Korn | 0,35 | 0,02 | **17,4** (alte Regel sagte fast nichts) |
| Lautheitsumfang LRA | 1,5 LU | 0,5 LU | 3,0 |
| Stereo-Korrelation | 0,057 | 0,017 | 3,3 |
| Pause nach Satz | 0,2 s | 0,06 s | 3,3 |
| Wörter je Minute | 6 | 3 | 2,0 |
| Helligkeitsleben | 0,08 | 0,041 | 2,0 |
| Anteil dunkler Bilder | 0,09 | 0,29 | 0,31 (alte Regel zu streng) |
| True Peak | 0,3 dB | 1,8 dB | 0,17 (zu streng) |
| Einstellungen / Sprünge | 5 / 3,3 | 10 / 7 | 0,5 (zu streng) |

Gegenprobe (jede Referenz gegen die beiden anderen): alte Regeln **8 FEHLER und 11 Hinweise** bei echten Referenzen, kalibriert 0 / 0 (per
Konstruktion). Bewertung der Filme: v1 alt „bestanden mit Hinweisen“ → kalibriert **durchgefallen**; v2 alt „bestanden“ → kalibriert
**durchgefallen** (1 Fehler: Korn 0,423 statt 0,486–0,518 ± 0,02; Hinweise: Lautheitsumfang 3,0 statt 3,7–4,2, Helligkeitsleben vorläufig).

### 4.2 Fußbewegungen (`qa/videoanalyse.py`)

Neu: **eintauchen** (tiefster Beinpunkt > 1,5 cm unter dem Bühnenboden, ≥ 2 Bilder, im Bild = FEHLER), **schweben** (beide Füße > 3 cm über dem
eigenen Boden der Figur, ≥ 8 Bilder = Hinweis; ein Kind im Bett hat das Bett als Boden), **kontakt_ton** (Schritt-Töne gegen gemessenen Fußaufsatz,
Grenzen nach ITU-R BT.1359: Hinweis ab 45 ms zu früh / 125 ms zu spät, FEHLER ab 90 / 185 ms). Die Vermessung (`qa/szene_vermessen.py`) ist jetzt
auch als Funktion nutzbar, erfasst Beine von Monstern, die erst später auftreten, und schreibt die Blickrichtung je Bild mit.
**Rutschen an einer Wende** wird jetzt getrennt gemessen: klappt die Papierpuppe um, tauschen die Füße in einem Bild den Platz – das ist
kein Rutschen (vorher Fehlalarm, gefunden in der Demo).

### 4.3 Gesichtsdetails (`qa/gesichtsdetails.py --grenzen`)

In Großaufnahmen (Gesicht ≥ 100 000 Bildpunkte ≈ 5 % der Bildfläche): Faltenkontrast ≥ 20, Augenringkontrast ≥ 10, sonst FEHLER; kleinere Gesichter
„nicht beurteilbar“. Herleitung aus Messungen (Mittagsfrau 65/27 und Nachtkrapp 41/14 deutlich, Krampus-Ringe 4–6 unsichtbar) – eine Schätzung aus
wenigen Fällen. Auf v2: Krampus-Großaufnahme 13,3 s und 13,8 s **FEHLER** (Ringe 4,2/4,1), Mittagsfrau und Nachtkrapp ok.

### 4.4 Monster-Mimik

**mimik_starr** (Hinweis): Monster in Großaufnahme (Gesicht ≥ 25 % der Bildhöhe) 3 s ohne jede Änderung von Mimik-Formschlüsseln und Kopfstellung.
Die Vermessung schreibt dafür je Bild die Mimikwerte. In v2 kein Befund (die alte Vermessung hat noch keine Mimikwerte – dort zählt nur die Kopfbewegung).

### 4.5 Audio-Bild-Synchronisation, Szenenübergänge, Bildkomposition

- **Schritt-Ton** siehe 4.2; auf v2: 3 Krampus-Stampfer liegen +33 / +67 / +33 ms nach dem Fußaufsatz – innerhalb der Wahrnehmungsgrenze (g).
- **Szenenübergänge** (`qa/uebergaenge.py`, neu): geplant (film.json + Szenengrenzen) gegen gemessen (videometrik), Art, Länge gegen den Stil,
  Resthelligkeit gegen alle 64 Referenz-Abblenden (0,19–0,52), Scheinschnitte (Schnitt ohne Szenengrenze und ohne Kamerasprung), Knack und Tonsprung
  am Übergang. v2: **bestanden** – 4 Übergänge richtig, Abblenden 8 Bilder / 0,25 Resthelligkeit, kein Knack, Tonsprung am harten Schnitt 6,1 dB
  (< 10 dB); der Schnitt bei 21,3 s wird als gewollter Kamerasprung erkannt.
- **Bildkomposition** (Hinweise): **fuesse_angeschnitten** (Körper endet knapp unter dem Bildrand, Kopf ganz im Bild), **gesicht_verdeckt**
  (Kopf ≥ 50 % hinter einer Figur weiter vorn); vorhandene Regeln Anschnitt, Kopffreiheit, Randluft, Silhouette, Schrift über Gesicht bleiben.
- **Fehlalarme alter Regeln behoben** (beide in der Demo gefunden): die Proportionsprüfung maß die Mantelbreite in der aktuellen Pose – im
  Rennen ist der Körper geneigt (0,321 statt 0,30 der Körperhöhe) → jetzt in der Ruhehaltung (`figur.masse`); die Monsterprüfung prüfte ein
  Monster, das erst später auftritt, schon bei Bild 1 („kein Auge gefunden“) → jetzt ab seinem Auftritt. Selbsttest der Szenenprüfung danach
  weiter **30 von 30**.

### 4.6 Was die strengeren Prüfungen über v2 sagen (ehrlich)

| Prüfung | v2 vorher | v2 jetzt | Befund |
|---|---|---|---|
| Videoanalyse | bestanden mit Hinweisen | **durchgefallen** (9 Fehler) | Fußspitze des Kindes taucht beim Gehen 3,5–3,7 cm in den Boden (Szene 1, 6 Stellen), Krampus 2,4–3,1 cm (Szene 3) |
| Endabnahme kalibriert | (bestanden, alte Regeln) | **durchgefallen** | Korn zu gering |
| Gesichtsdetails | ohne Grenzwert | **durchgefallen** | Krampus-Augenringe in der Großaufnahme unsichtbar |
| Übergänge | – | bestanden | – |

v2 wurde **nicht** verändert (keine Videoproduktion). Behoben ist die Ursache des Eintauchens im neuen Gang (Abschnitt 1); für v2 bräuchte es ein Neurendern (Vorschlag V1).
Berichte: `qa/berichte/drei_wesen_v2_videoanalyse_auftrag10.json`, `drei_wesen_v2_endabnahme_kalibriert.md`, `drei_wesen_v2_gesichtsdetails_sz03.json`,
`drei_wesen_v2_uebergaenge.json`, `drei_wesen_v2_endabnahme_STYLE_00X.md` (die Berichte aus Auftrag 09 bleiben unverändert).

### 4.7 Testfälle

`qa/selbsttest_pruefwerkzeuge.py`: **49 von 49** (24 aus Auftrag 09 + 25 neue für jede neue Regel: Eintauchen, Schweben, Bett ohne Fehlalarm,
Wende ist kein Rutschen / derselbe Fußsprung ohne Wende ist Rutschen,
erstarrte Mimik und Mimikwechsel, Füße angeschnitten, verdecktes Gesicht, Schritt-Ton passend / 133 ms spät / 233 ms spät / 67 ms früh,
Gesichtsgrenzen, Übergänge passend / Schnitt fehlt / Scheinschnitt / gewollter Kamerasprung / Knack, kalibrierte Toleranzen, Helligkeitsleben-Formel,
Einzeltest sichtbar/unsichtbar).

## 5. Style-Bibliothek

- **Drei unabhängige Profile** `studio/stile/STYLE_001_TekeTeke.json`, `STYLE_002_Pocong.json`, `STYLE_003_Hachishakusama.json`, erzeugt aus den
  Messdaten genau einer Referenz (`werkzeuge/stilprofile_erzeugen.py`; legt nur fehlende an, `--pruefen` vergleicht): alle 22 Endabnahme-Merkmale
  als Einzelwert, Schnitt (Szenen, Abblendenanteil 0,63/0,68/0,79), Kamera (statisch/Push-in/Schwenk, Tempo, Sprünge), Paletten je Szenentyp,
  Untertitel, Ton, Eigenbewegungen.
- **Untertitel-Akzentfarbe erstmals gemessen** (`qa/untertitel_akzentfarbe.py`: Schriftzeile, nur Glyphen mit Schlagschatten; Kontrolle an
  markierten Ausschnitten, die nur lokal liegen): Pocong **#ffd05a** (Gold), Hachishakusama **#ff6449** (Rotorange), Teke Teke **#ff797b**
  (Lachsrot), Schrift weiß. Ein erster Versuch zählte goldene Pinselstriche mit – erkannt an der Kontrolltafel, behoben.
- **Stilwahl je Projekt**: Feld `"stil"` im Drehbuch, `studio/stilprofil.py` (ohne Blender); ohne Feld gibt es einen Fehler statt eines stillen Standardstils.
- **Endabnahme gegen einen Einzelstil**: `stilvergleich.py --stil STYLE_00X` (Toleranz wie beim gemeinsamen Bereich).
- **Unabhängigkeit** (`qa/stile_selbsttest.py`, **18 von 18**): Pflichtfelder, Übereinstimmung mit den Messdaten, Ändern im Speicher ändert keine
  Datei (auch `folklore_horror.json` nicht), Änderung an STYLE_002 in einer Kopie wirkt nur auf STYLE_002, klare Fehler bei fehlendem/unbekanntem Stil.
  Trennschärfe: jede Referenz liegt gegen ihren eigenen Stil 22/22 im Bereich (Mechanik), gegen die fremden Stile mit **4–6 Fehlern**.
- v2 gegen die Einzelstile: STYLE_001 3 Fehler, STYLE_002 3, STYLE_003 5 – v2 wurde auf den gemeinsamen Bereich hin gebaut, nicht auf einen Stil.

## 6. Offene Probleme

1. **v2 hat die gefundenen Mängel weiter** (Eintauchen, Korn, Krampus-Ringe) – keine Videoproduktion in diesem Auftrag.
2. **Krampus-Stampfgang taucht weiter ein** (2,4–3,1 cm); das Abrollen gibt es bisher nur im Gang der Hauptfigur.
2a. **Übergang Gehen → Stehen:** Die Regie lässt einen Gang jetzt beim Fersenaufsatz enden (beide Füße am Boden, gemessen); danach bleibt die
   letzte Gangpose stehen, statt weich in die Stehpose überzugehen (Überblendung der Aktionen steht aus). Vorher: halber Zyklus → Füße sprangen
   7–12 cm; ganze Zyklen → ein Fuß hing 2,7 cm in der Luft (beides gemessen).
2b. **Demo-Storyboard:** ein Kopf 0,2 s angeschnitten, Mütze in zwei Nahaufnahmen am Rand, Satz über einen Gegenstand (Fenster) zeigt die Figur.
3. **Helligkeitsleben** in Kornfeld (0,006) und Kinderzimmer (0,015) bleibt niedrig: dort gibt es keine flackernden Lichtquellen; die Bewegungen sind
   weich (Wolken, Schatten, Staub) und tragen kaum zu diesem Maß bei. Ob das Maß dort überhaupt gelten soll, ist offen.
4. Das alte Nebelband und das alte Mond-/Laternenflackern bleiben in `lebendig=True` unsichtbar (bewusst unverändert für v1/v2).
5. Funkelnde Sterne der Dorfstraße knapp unter der Sichtbarkeitsgrenze; Regen hinter dem Kinderzimmerfenster schwach.
6. Blitz und Wolkenschatten setzen Schlüssel auf Szenenlicht bzw. Lampen: ein späteres `licht.stimmung()` ohne Bildangabe wirkt dann nicht mehr (dokumentiert).
7. Automatisierung: Textanalyse über Schlüsselwörter (keine Grammatik – Verneinung, Rückblende, wer „sie“ ist, werden nicht sicher erkannt);
   Satzdauer geschätzt statt aus der Stimme; Bewegungsfehler werden nicht automatisch korrigiert; Stimme, Tonmischung und Zusammenbau sind noch nicht
   an die Kette angeschlossen.
8. Kalibrierte Toleranzen und Gesichtsgrenzen beruhen auf drei Referenzen bzw. wenigen Gesichtern.
9. `bibliothek/bewegungen.blend` enthält noch die Fassung von `AN_Gehen_Natur` ohne Abrollen (zur Laufzeit wird immer die neue gebaut) – Neuaufbau der Bibliothek steht aus (Vorschlag V8).

## 7. Vorschläge zur Freigabe (größere Architekturentscheidungen – nicht umgesetzt)

| Nr. | Vorschlag | Folge |
|---|---|---|
| V1 | Abrollen für **alle** Gangarten (auch `AN_Gehen_Bodenkontakt`, Krampus-Stampfen) bzw. `AN_Gehen_Natur` als Standard von `laufe()` | v1/v2 sähen beim Neurendern anders aus; Eintauchen verschwindet |
| V2 | Fußgelenk als eigener Knochen | Beinteil müsste geteilt werden → **Fingerabdrücke ändern sich**; nur mit Ihrer Zustimmung |
| V3 | Kalibrierte Toleranzen als Standard der Endabnahme; dazu Filmkorn im Zusammenbau (Ziel 0,49–0,52) und Lautheitsumfang anheben | ältere Berichte bleiben, neue Filme werden strenger bewertet |
| V4 | `lebendig="voll"` als Standard für neue Projekte | mehr Bewegung, etwas längere Bauzeit |
| V5 | Krampus mit sichtbaren Augenringen als Standard | eigener Fingerabdruck, v1/v2 unverändert |
| V6 | JSON-Kette als Standardweg neuer Projekte; nächster Schritt: Stimme (Piper) mit Wortzeiten statt geschätzter Satzdauer, dann Tonmischung und Zusammenbau anschließen → GESCHICHTE → FERTIGES VIDEO | ersetzt handgeschriebene Bauskripte für Standardszenen |
| V7 | Zeitangaben in Sekunden statt Bildnummern in Bauskripten (60-fps-fähig) | Umbau bestehender Projekte |
| V8 | Bibliothek neu aufbauen (`skripte/01`), Byte-Änderungen anderer .blend-Dateien zurücknehmen | konsistente Bibliotheksdateien |
| V9 | Gesichtsdetail-Grenzen und Kontakt-Ton als feste Teile der Endabnahme | ein „bestanden“ deckt dann auch Gesichter und Ton ab |

## 8. Nächste Entwicklungsschritte (Vorschlag)

1. Freigaben V1, V3, V5 → v2 als Fassung v3 neu rendern und mit allen neuen Prüfungen abnehmen (erst nach Ihrer Freigabe – das wäre eine Videoproduktion).
2. Automatisierung bis zum fertigen Video: Stimme mit Wortzeiten → Satzdauern → Untertitel → Tonplan → Tonmischung → Zusammenbau → Endabnahme.
3. Abrollen für Monstergänge; Helligkeitsleben-Ziel je Szenentyp (Tag/Innen) neu bestimmen.
4. Textanalyse: Verneinung und Personenbezug (wer ist „sie“), mehr Ortswörter, Lernliste aus korrigierten Drehbüchern.
5. Bewegungsfehler in die Selbstkorrektur (z. B. Laufweg kürzen, wenn eine Figur rutscht).

## 9. Arbeitsregeln – wie eingehalten

| Regel | Umsetzung |
|---|---|
| Keine vollständige Videoproduktion | nur Probeclips (ohne Figuren, 25 % Auflösung) und Storyboardbilder; kein neues Video |
| Keine bestehenden Dateien ungefragt überschreiben | neue Dateien für neue Ergebnisse (`…_kalibriert`, `…_STYLE_00X`, `referenzbereiche_kalibriert.json`, `umgebung_auftrag10`); Code-Module nur erweitert; vier versehentlich neu geschriebene Endabnahme-Berichte wurden mit `git checkout` zurückgeholt; `qa/berichte/selbsttest.md` und `figuren_mimik_auftrag10.json` sind Testprotokolle und wurden durch die erneuten Läufe aktualisiert |
| Bestehende Funktionen erhalten | alle Standards unverändert (`lebendig=True`, `AN_Gehen` in `laufe()`, Krampus „dunkel“, alte Gangarten, Regeln „alt“); v1/v2 reproduzierbar |
| Jede Änderung testen | siehe Testtabelle Abschnitt 10 |
| Keine erfundenen Testergebnisse | alle Zahlen aus benannten Läufen; Fehlversuche sind genannt (Messung mit überlappenden Bereichen, Untertitelfarbe, zu starkes Flackern, Selbstkorrektur, die zuerst nicht konvergierte) |
| Architekturentscheidungen vorschlagen | Abschnitt 7 – nichts davon umgesetzt |

## 10. Testübersicht (alle in diesem Auftrag ausgeführt)

| Test | Ergebnis |
|---|---|
| `skripte/09_figuren_und_mimik_pruefen.py` | 26 / 26 (zuletzt nach der Proportionsänderung) |
| `skripte/05_pruefung_selbsttest.py` | 30 / 30 erkannt (nach jeder Änderung an der Prüfung erneut) |
| `qa/selbsttest_pruefwerkzeuge.py` | 49 / 49 |
| `qa/stile_selbsttest.py` | 18 / 18 |
| `qa/automatik_selbsttest.py` | 27 / 27 |
| `werkzeuge/stilprofile_erzeugen.py --pruefen` | 3 / 3 Profile stimmen mit den Messdaten |
| Umgebungen (`skripte/10` + `qa/umgebung_messen.py`) | 11 Clips, Einzeltest je Bewegung, Tabelle 2.3 |
| Wetter (3 Varianten) | Szenenprüfung ohne Fehler, Bewegung gemessen (2.3) |
| Gang (Kontaktpunkt-Methode) | Eintauchen −0,06 cm, Gleiten 0,0 cm |
| Demo Geschichte → Storyboard (`skripte/12`) | Drehbuch ohne Meldung, Szenenprüfung 3/3 bestanden, Schritt-Töne 0 ms, Videoanalyse am Ende 1 Fehler (Abschnitt 3.1) |
| Kontrolle `lebendig=False` | Helligkeitsleben 0,000, bewegte Fläche 0 % (die Messung erzeugt kein Scheinleben) |
