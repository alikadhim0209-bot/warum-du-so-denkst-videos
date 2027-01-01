# Baukasten: neue Doku bauen (Ordner /home/user/doku/<film>/)

Alle Befehle laufen in `/home/user/doku`. Gemeinsame Dateien (lib.js, bau.js, figur.js, szenen.js, main.js, plan.py, render.mjs, sprint.js, pose.js, mensch/backen.mjs) NICHT ändern, andere Filme hängen daran. Nur im eigenen Ordner `<film>/` schreiben, dazu `mensch/figuren_<film>.mjs` und `karte_<kürzel>.py`.

## Dateien eines Films
- `DOSSIER.md` Faktenlage. Nichts ins Skript, was dort nicht belegt ist.
- `skript.txt` Text und Szenen. Vorbilder: `flannan/skript.txt`, `hauser/skript.txt`, `zodiac/skript.txt` (ganz lesen!).
- `orte.js` die 3D-Orte. Vorbilder: `flannan/orte.js`, `cooper/orte.js` (Flugzeug, Kabine, Cockpit), `hauser/orte.js`, `hk/orte.js`.
- `fotos.json` echte Fotos je Beat-Nummer, `bilder/<name>.jpg`, `bilder/quellen.json` {"name":"Foto: X, CC BY 4.0"}.
- `plan.json` entsteht mit `python3 plan.py <film> probe` (geschätzte Sprechzeiten, solange es keine Stimme gibt).

## skript.txt
`## id | Kapiteltitel oder - | musik a-d`, dann `@szene {json}`, darunter der gesprochene Text. `^wort` = Zeitmarke (füllt p.z der Reihe nach; bei Listen/Waage/Zeit genau eine Marke je Punkt). `===` trennt Stimmteile, jeder Teil höchstens 4500 Zeichen. Zahlen im Sprechtext als Wörter schreiben (Untertitel machen Ziffern daraus). `{"d":5}` = Szene ohne Text.
Vor jeden Satz eine passende Regie-Angabe für ElevenLabs v3: [quietly] [tense] [ominous] [sad] [warm] [whispers] [shocked] [curious] [firm] [mysterious] …, wichtige Wörter GROSS, Pausen mit „…“. Lebendig, nie leiernd, bei Opfern ruhig.
Szenen (Felder siehe szenen.js): 3d, foto, akte, sicht, words, title, hinweis, karte, zahl, zeit, gegen, liste, summary, frage, punkt, waage, zitat, end. `bg:["ort","modus",{}]` legt eine 3D-Szene abgedunkelt dahinter. Kapitelkarten („card“) entstehen von selbst.
`amb`: wind nacht raum see jet sturm motor. `snd`: [["door",0.6,0.3]] = Geräusch, Sekunde, Lautstärke (boom heart riser tick whoosh thud door car ping type shutter wind swipe fire schritte_kies schritte_schnee schritte_holz tuer_knarrt papier telefon_alt kirchenglocke).

## orte.js
```js
import*as T from'three';import{W,H,cl,mix,ss,eio,noise,rnd,cv}from'/lib.js';import{K,WALK}from'/figur.js';
import{S,PI,D3,mat,glow,add,box,zyl,tex,flat,himmel,sonne,folge,spot,pkt,ort,bild,flocken,falle,see,welle,...}from'/bau.js';
export const FIG=['f1','f2'];                       // Figuren dieses Films, 4 bis 8 Stück
export const KARTEN={k_meer:[west,sued,ost,nord]};  // Grenzen der Kartenbilder in bilder/
export function strand(t,d,m,p={}){const o=ort('strand',()=>{ /* einmal bauen, Objekte zurückgeben */ return{...}});
  /* alles nur aus t berechnen, kein Zufall ohne rnd(i), kein Zustand zwischen Bildern */
  K.put('f1',x,z,drehung,'walk',t); K.look(kx,ky,kz, zx,zy,zz, brennweite, t, wackeln); return bild(belichtung)}
```
- `t` = Sekunde in der Szene, `d` = Dauer, `m` = Modus. Ein Ort hat mehrere Modi (Kameras/Handlungen), das spart Bauzeit.
- `import{S}` ist lebendig: gilt nur während `ort(...)`. Schatten, Nebel (`S.fog`), Himmel, Lichter dort anlegen.
- Gehen: `walk` mit Weg = WALK (1,32 m/s) × t, sonst rutschen die Füße. Rennen nur mit `sprint(a,t)` aus sprint.js (TEMPO m/s). Freie Arm-/Liegehaltung: pose.js.
- Animationen je Figur sind nur die beim Backen gewählten. Liste: `node -e` über die GLB oder die Tabelle in mensch/backen.mjs (dort steht auch jede vorhandene Figur).
- Neue Figuren: `mensch/figuren_<film>.mjs` mit `export default ({S,M,F})=>({x1:[{...M,age:.6,skin:'middleage_caucasian_male',hair:'short02',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#2b3340')}},['idle','walk','sit_idle','look_around']]})`, dann `FILM=<film> node mensch/backen.mjs x1,x2` (nur die eigenen Namen angeben!). Zutaten: catalog.json in mensch/daten und die Beispiele in backen.mjs. Je Figur etwa 12 MB; höchstens 6 neue.

## Prüfen
- 3D direkt: `node probe.mjs <film> /tmp/claude-0/s/319560874565/scratchpad/<film>_x.jpg '[["strand",2,10,"leer",{}],["strand",6,10,"leer",{}]]' 3 640`, danach das Bild mit Read ansehen.
- Beats: `node neu.mjs <film> aus.jpg '[[0,0.2],[0,0.8],[3,0.5]]' 4 480`.
- Neue Datei `probe.mjs`-Ausgaben nur in den Scratchpad. Rechner hat 4 Kerne: höchstens EIN Browser-Lauf gleichzeitig, jeder Lauf unter 1 Minute (6 bis 9 Bilder).
- Ziel: höchstens 900 ms je Bild bei 1920×1080, sonst Schatten/Geometrie sparen (InstancedMesh, weniger Lichter mit Schatten).

## Qualität (Ali: „Animier die super“)
- Große, lebendige Menschen, filmische Kamera: verfolgen, seitlich mitlaufen, Froschperspektive, Umkreisen, Luftaufnahme. In jeder Szene bewegt sich etwas: Kamera UND Figur UND Umgebung (Nebel, Regen, Gras, Rauch, Wellen, Licht, Vögel).
- Klares Licht: ein Hauptlicht, ein Gegenlicht für die Kante, sichtbare Lichtquelle. Vorder-, Mittel- und Hintergrund. Gesichter erkennbar beleuchtet, nichts versinkt im Schwarz.
- Kamera fährt durch nichts hindurch, Köpfe nicht angeschnitten, Füße auf dem Boden, Hände nicht im Tisch. Bei jeder Szene Anfang, Mitte und Ende ansehen.
- Gesichter allgemein, nie echte Personen nachbauen. Gewalt nur andeuten, keine Leichen, kein Blut. „NACHGESTELLTE SZENE“ blendet die Szene selbst ein.
- Etwa 45 bis 60 % der Zeit 3D, dazwischen Karten, echte Fotos/Dokumente, Zitate, Waagen, Zeitstrahl. Kein Bild steht länger als etwa 20 s ohne Wechsel.

**Achtung Transkription:** ElevenLabs „scribe“ zeigt 0 Credits an, zieht aber rund 200 pro Tonminute ab. Nicht benutzen. Wortzeiten: `zeiten.py` oder `words` aus dem Sprach-Status.

## Keine Standbilder (ab 26.12.2026, über die Videozentrale von Ali weitergegeben; nur für neue Videos)
- In jeder Einstellung bewegt sich durchgehend etwas sichtbar. Fotos und Dokumente: langsame Fahrt oder Tiefe, weich rein und raus.
- Mindestens 30 Bilder pro Sekunde, jedes Bild wirklich rechnen, nie doppeln.
- Vor dem Abgeben: `ffmpeg -i VIDEO -vf freezedetect=n=-60dB:d=0.4 -an -f null -`, jede gemeldete Stelle beheben.
- Fertige und schon geplante Videos bleiben, wie sie sind.

## Einplanen (ab 26.12.2026, über die Videozentrale von Ali weitergegeben)
- Höchstens 3 Videos am Tag (10, 16, 22 Uhr). Nur eine ganze Doku darf als 4. Video dazukommen. Entwürfe zählen nicht.
- Vorher den Tag in Metricool ansehen, auch was schon online ist. Tag voll: nächster freier Tag.
- 6 Stunden Abstand zwischen Shorts, das letzte spätestens um 22 Uhr.
- **Nur Entwürfe:** Neue Videos in Metricool nur mit draft: true ablegen. Echter Termin erst, wenn Ali es für das Video klar erlaubt. Schon Geplantes nicht anfassen.
- Lange Dokus nicht in Clips schneiden, nur eigene Shorts.
- Fertig heißt: geprüft UND als Entwurf in Metricool (dann steht es bei Ali unter „Ungeplant“). Erst danach Ali „fertig“ melden. Neue Fassung eines geplanten Videos: ebenfalls Entwurf, mit Hinweis auf den alten Termin.

## Natürlich, logisch, guter Ton (nur neue Videos)
**Vor jedem Bau `REGELN_NATUERLICH.md` ganz lesen** (Logik, Körper, Hände, Gesicht, Tempo, Welt, Sounds).
- **Ton nur von ElevenLabs:** keine neuen Videos mehr mit Soundza-Musik oder selbst berechneten Tönen. Musik = ruhige Klangteppiche von ElevenLabs (bis 30 s, nahtlos). Zu schwach: lieber nur Raumklang.
- Erst nachsehen: `geraeusche/LISTE.md` (nur Einträge von ElevenLabs) und Repo Claude-AI, Branch claude/bold-cerf-z1u105, zentrale/sounds/index.json. Neues speichern und eintragen.
- Herzklopfen laut bei Angst. Regen, Wind, Autos, Züge leise im Hintergrund.
- Vor dem Rendern prüfen: maryceleste, dahlie (schon gebaut), dann borden, flight19, oetzi, isdal.
Technik dazu: `lars/mensch/a1.glb` hat Kiefer-, Augen- und Fingerknochen und 34 Gesichtsformen (Blinzeln, Brauen, Lächeln, 14 Laute `viseme_*`). `lars/halle.js` Zeile 39 löscht diese Formen beim Laden (`morphAttributes={}`). Für neue Filme behalten und ansteuern, vorher Speicher mit allen Figuren testen. Für die übrigen Figuren noch prüfen.

## Schluss (ab 26.12.2026, über die Videozentrale von Ali weitergegeben; neue Videos)
Kein schwarzes oder stehendes Schlussbild. Das Video endet direkt nach dem letzten starken Moment. Frage an die Zuschauer und „Ganze Doku auf YouTube – auf meinem Kanal“ über der laufenden letzten Szene, nie allein auf einer Karte.

## Neuer Schnitt (ab 27.12.2026, von Ali bestätigt: „erst besser machen“)
- **Regeln:** Sekunde 0–3 stärkster Moment mit Bewegung und Geräusch, große Frage bis Sekunde 10, Titel höchstens 2,4 s und direkt über einer Szene. Lebensläufe kurz und später. Karten und Tafeln höchstens ca. 10 s. Neue offene Frage bei ca. 0:30, 1:00, 2:30 und vor jedem Kapitelende. Uhrzeiten klein über der Szene. Theorien als Szenen, die stärkste zuletzt. Schluss über laufender Szene, keine schwarze Karte. 30 Bilder pro Sekunde (`F=30`). Fakten und Quellen bleiben unverändert.
- **Ablauf für einen Film:**
  1. `<film>/schnitt_spec.py` schreiben: `V(beat,[bilder],von=,bis=)` alte Stimme, `N(id,[bilder])` neuer Satz, `X(sek,szene,p)` ohne Stimme, `KAP(name,m,id)`, `O(typ,text,u=,ab=,d=)` Einblendung. Alte Fassung vorher als `plan_v1.json` und `stimme/vo_v1.npz` sichern.
  2. Neue Sätze holen: `stimme_neu.py <film> <session>` (Session aus dem ElevenLabs-Flow).
  3. `python3 schnitt.py <film>` → `plan.json`, `kapitel_neu.txt`.
  4. Ansehen: `sh blatt.sh <film> <ziel>` (ohne Render nebenher) oder `sh blatt1.sh <film> <ziel>` (neben einem Render, nur EINER gleichzeitig, sonst reicht der Speicher nicht).
  5. `python3 ton.py <film>`, dann `sh lauf.sh <film> 2` (Teile von 300 Bildern, nach 2 Stunden einfach neu starten), dann `sh fertig.sh <film> <ziel.mp4> <kbit>`.
  6. Kapitelzeiten aus `kapitel_neu.txt` in `BESCHREIBUNG.txt` und Metricool übernehmen.
- `pc`-Szene (dafür/dagegen) liegt in `neu_szenen.js`, eigene Überschriften mit `h=['…','…']`.
- Vor dem Rendern alte Teile löschen, weil sich Bildrate und Länge geändert haben.

## 3D-Welten und Vorschaubilder (27.12.2026, über die Videozentrale von Ali weitergegeben; nur neue Videos)
- Vor dem Bauen je Szene festlegen, welche Techniken aus `REGELN_WELT3D.md` sie braucht. Fast immer: Material, feine Rillen, Hände und Füße richtig auf ihrem Platz. Höchstens 3 Blitze pro Sekunde.
- Vorschaubild: eine Idee aus `REGELN_VORSCHAUBILDER.md`, bei Mordakte nur 2 (eine Figur in Farbe, Rest grau), 4 (Blick von oben mit Uhrzeit) oder 6 (Zeitung). Alis direkte Vorgaben in CLAUDE.md gehen vor: nur echte Fotos, sein eigener Stil, helles Gelb.
- `sh kurz_anfang.sh <short>`: nur den Anfang eines fertigen Shorts austauschen (erst `plan.json` ändern), Rest bleibt gleich.

## Was INCOGNITO CRIME besser macht (Analyse 27.12.2026, Auftrag von Ali: „verbessere diese Sachen in deinen Videos“)
Zahlen: 16 lange Videos, 4 davon tragen rund 90 % der Aufrufe (28.700, 14.200, 13.400, 5.300), 12 blieben unter etwa 1.100. Shorts spielen dort keine Rolle.
Gemeinsam haben die vier Treffer:
1. **Fall:** ein Opfer aus unserer Zeit, Mensch wie du und ich, am besten mit aktueller Neuigkeit (Rebecca: neue Zeugin, 3 Tage später Video).
2. **Anfang:** echte Aufnahme ab Sekunde 0 bis 7 (Notruf, Überwachungskamera, Verhör), nicht erst Musik oder Logo. Echte Aufnahmen auch später immer wieder.
3. **Vorschaubild:** EIN großes Motiv (Gesicht halbe Bildbreite), dazu höchstens EIN zweites Element, 2 bis 4 Wörter. Auf Handygröße (168 px breit) prüfen.
4. **Titel:** kurzes Rätsel, dann `| Der Fall NAME`, weil Leute nach dem Namen suchen.
5. **Erzählen:** „Merkt euch diese Uhrzeit“, eine Zahl als roter Faden, jedes Kapitel endet mit einer Frage, die das nächste beantwortet.
6. **Länge:** 20 bis 31 Minuten. Nur wenn der Stoff das trägt, nie strecken.
7. **Tempo:** etwa 2 lange Videos pro Woche statt mehrere am Tag. Treffer kamen oft erst nach 1 bis 6 Tagen.
8. **Kommentare:** konkrete Frage zum Fall als erster Kommentar, fast jede Antwort beantwortet.
9. **Schlagwörter:** rund 20 bis 25, immer mit „True Crime Deutsch“, „True Crime Doku“, Name des Falls in mehreren Schreibweisen.
Nicht nachmachen: KI-Gesichter echter Menschen im Vorschaubild, Verdächtige mit intimen Details, geschützte Musik.
**Neue Fälle deshalb so auswählen:** modern, eine klare Hauptperson, freie echte Aufnahmen vorhanden (z. B. Notrufe und Bodycam von US-Behörden, Lizenz je Datei prüfen). Alte Rätsel nur noch dazwischen.
Neue Titel und Schlagwörter: `TITEL_NEU.md`. `thumb/bau.mjs` kann jetzt `halb` (Foto als halbe Bildfläche mit weichem Rand) und `unten` (dunkler Verlauf unten).

## Hinweise aus den Zuschauerkurven (28.12.2026, von der Videozentrale weitergegeben, nicht direkt von Ali)
- Djatlow lang: 91 % bei 0:09, 54 % bei 0:26, 36 % bei 0:52, danach fast gerade. Der Verlust liegt am Anfang: langes Zelt-Standbild, 20 s Schrift auf Grau, Titelkarte. Wenige Zuschauer, Gründe nur wahrscheinlich.
- Neue lange Filme: in den ersten 60 s keine Schrift auf leerem Grund, Titel nur kurz über einer Szene, nach dem Anfang nicht dasselbe noch einmal erzählen.
- Cooper kurz: Verlust bei Sekunde 4 bis 11 (Erklärung nach dem Haken) und in den letzten 5 Sekunden (Schlusskarte, 60 auf 36 %).
- Neue Fälle: mit einem wenig bekannten, belegten Detail anfangen; Beweis = echtes Dokument mit Quelle. Ruhig bleiben.
- Schlusskarte und Werbesatz bei Shorts weglassen (Ali direkt, 28.12.). Alte Shorts: `python3 kurz_ohne.py <short>`. Neue Texte ohne den Satz „Die ganze Doku findest du auf meinem Kanal“ schreiben.

## Hinweise für NEUE Videos (28.12.2026, von der Videozentrale weitergegeben, nicht direkt von Ali)
- Vor dem letzten Rendern schaut ein unabhängiger Prüfer einmal drüber: höchstens 6 Fehler mit Sekunde und Tipp (Physik, Hände, Logik, Schrift, Ton). Fehler im Baustein beheben.
- Vorbilder: nur das Muster nehmen, nie Text, Bild oder Titel.
- Figuren abwechslungsreicher und gepflegter, nie bei echten Personen.
- Licht: Fensterrahmen, Simse, Rohre; nachts nur manche Fenster an, warm und kalt; Nebel mit Lichtkegeln; Regen als Streifen, Ringe in Pfützen. Anleitung: Claude-AI, zentrale/welt3d.md Nr. 13 bis 16.
- Termine neuer Videos: 10:09, 16:09, 21:51, damit nicht zwei Kanäle in derselben Minute hochladen.
- Haut (28.12., weitergegeben): warm und lebendig, nicht grau, orange oder plastikhaft; Gesicht, Hals und Hände gleicher Ton; Wangen, Nase, Ohren, Finger leicht rötlicher; Blaulicht und Farblook dürfen sie nicht entfärben. Vor dem Rendern Probebild mit Gesicht und Hand bei Tag und Nacht. Verschiedene natürliche Hauttöne.
- Meldungen an Ali: immer den Film mit Titel nennen, dann kurz worum es geht, dann Frage und Rat.

## Wasserzeichen (über die Videozentrale weitergegeben, 28.12., nur NEUE Videos)
- @mord.akteee und darunter 22 auf neutralen eigenen Dingen in der Szene (Aktenmappe, Kalender, Tasse). Nie auf echten Fotos, nachgebauten Beweisen, Opfern oder Tätern.
- Bilder: Repo Claude-AI, Branch claude/bold-cerf-z1u105, zentrale/wasserzeichen/ (mordakte-…). Beim nächsten neuen Film ansehen und Ali im Probebild zeigen.
- Nach jedem Schnitt die letzten 10 Sekunden prüfen: Der letzte Satz muss ganz zu hören sein (weitergegeben über die Videozentrale, 28.12.).
- Tipps der Videozentrale (29.12., für neue Videos, vor dem Schnitt lesen): Repo Claude-AI, Branch claude/bold-cerf-z1u105: zentrale/schnitt.md, zentrale/vorschaubilder.md (zehn Gesetze, unten), zentrale/viral.md (ab „Titel, die funktionieren“). Kurz: Antwort erst am Ende, zweiter Haken in der Mitte, danach sofort Schluss; Töne bei Mordakte leise; Titel unter 60 Zeichen; Vorschaubild höchstens 4 Wörter, nicht wie der Titel; Zahlen belegt.

## Bildsprünge beim Rendern (behoben 29.12.)
- Jeder Moment muss bei gleicher Zeit immer gleich aussehen, egal was vorher gezeichnet wurde. Sonst springt es an den Schnittstellen der Render-Abschnitte.
- `figur.js` macht die Pose vor jedem Bild frisch, `bau.js` hat `spaet(f)`: alles, was von der Kamera abhängt (Schnee, Regen, Wolken), läuft erst direkt vor dem Bild.
- Prüfen: `node pruef_alle.mjs <ziel.jpg> <film>` (Werte unter 10 = gut), Unterschiede ansehen: `node pruef_diff.mjs <film> <ziel.jpg> '[["ort","moment"]]'`.

## Nur den Anfang eines fertigen Films austauschen (31.12.2026)
- `anfang/bau.py` schreibt `<film>_a/plan.json` mit neuen Schnitten bis zu einem alten Schnitt (dort sitzt ein Schlüsselbild), `render.mjs <film>_a` rechnet nur diese Sekunden, `anfang/kleb.sh <film> <ende> <bilder>` klebt sie verlustfrei vor den alten Film und mischt Schlag und leises Wischen dazu. Stimme, Länge und Kapitelzeiten bleiben gleich.
- Haken-Schrift: Einblendung `typ:'haken'` (Zeilen `z`, ab Bild 0 sichtbar, nie über ein Gesicht legen).
- Näher heran ohne neue Szene: `zo:[zoom,mitteX,mitteY,tempo]` bei einer 3D-Szene.

## Notiz 1.1.2027 (über die Videozentrale ausgerichtet, nicht direkt von Ali)
- Lange Videos nicht mehr in kleine Teile oder Shorts schneiden, auf allen Kanälen. Eigene Kurzfilme zu einem Fall bleiben erlaubt. Die 38 alten Ausschnitte bleiben Entwürfe.
- Ein zweiter Mordakte-Chat (Konto 1) arbeitet mit. Vor jedem neuen Fall in `zentrale/tausch/produktion-k1.md` (Repo Claude-AI) nachsehen. Hier bleiben: Rebecca, Lizzie Borden, Flight 19, Mary Celeste, Schwarze Dahlie, Isdal-Frau, Ötzi, Rafah, Geiseln.
- Nur Geschichten, keine Erklärvideos (echte Fälle zählen als Geschichten). Ich-Perspektive gilt nicht für Mordakte.
- Vor jedem neuen Film die Fünf-Punkte-Prüfung in `zentrale/viral.md`, Titel höchstens 55 Zeichen. Uhrzeiten legt die Zentrale fest.
- Videos, die Ali selbst schickt: 1zu1 mit deutschem Skript und seinem Stil, Fakten echt und belegt.
- Konto 1 baut: Anna Anderson, Rudolf Diesel, Crippen.
