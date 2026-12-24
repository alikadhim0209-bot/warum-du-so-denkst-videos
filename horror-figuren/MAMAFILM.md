# Auftrag: „Mama, warum siehst du so aus“ im neuen Stil

Wunsch des Nutzers (24.12.), wörtlich: „mach diese Story in diesem neuen Stil aber 1zu1 gleich“. Vorlage ist das eigene Video des Nutzers (9:17). **Text, Reihenfolge, Szenen, Tempo und Ich-Perspektive bleiben gleich, neu ist nur die Machart:** die gezeichneten 3D-Figuren mit Tuschelinien aus `horror-figuren` und die hochwertige Umgebung aus `FILMREGELN.md`.

**Pflichtlektüre:** `FILMREGELN.md` (alles gilt), `FILMAUFTRAG.md` und `LANGFILM.md` (Dateien, Prüfung, Rendern zu mehreren, Abgabe), `film/mama.py` (jeder Satz mit Startzeit und Bildnamen), `film/mama-plan.json` (fertiger Zeitplan mit Wortzeiten). Die Stimmen sind fertig (`film/stimme/mama-*.mp3`): nicht neu erzeugen.

## Machart
- 9:16, 1080 × 1920, 24 Bilder/s, rund 9:20. Oben links dauerhaft das kleine rote Schild „FULL STORY“ (Festbreitenschrift, dunkler halbdurchsichtiger Kasten). Untertitel 1 bis 3 Wörter, Versalien, weiß mit schwarzem Rand, etwa jedes zweite Mal ein rotes Schlüsselwort, auf 79 % der Höhe. Schluss: „THE END“ (THE weiß, END rot) auf Schwarz.
- **Ich-Perspektive den ganzen Film:** Die Kamera ist das Kind, Augenhöhe rund 1,35 m, sie atmet, geht, zittert und schaut sich um wie ein Kopf (weich, mit Gewicht, nie ruckelig). Vom Kind sind nur Hände und Unterarme in einem dunkelblauen Kapuzenpulli zu sehen, nie Gesicht oder Körper. Hände mit Nägeln, richtigem Griff und festem Kontakt (Geländer, Handy, Türklinke, Schranktür, Fenstergriff, Lenkrad).
- Das Kind wird nie verletzt gezeigt: Sturz = Kamera kippt, Aufprall, Gras vor dem Bild. Kein Knochen, keine Wunde. Die Waffe bekommt das Kind nicht in die Hand (Zeile „nimm sie“: Hand des Polizisten schiebt sie durchs Gitter, Schnitt aufs Dach).
- **Kein Blut, keine Wunden, keine Leichen.** Schüsse = Mündungsblitze, Funken, Rauch. „Etwas Schwarzes“ ist zäher, tintenschwarzer Schatten. Dass jemand geholt wird: Ruck aus dem Bild, leerer Sitz, Geräusch. Schwarzbilder von 2 bis 4 Bildern bei Schlägen erlaubt.
- Eigenes Design, nichts aus fremden Filmen nachbauen.

## Figuren
| Name | Aussehen |
|---|---|
| `mm-mama` | Mama, Ende 30, müde und warm: braune Haare, lose hochgesteckt, blauer Pflegekittel (Kasack und Hose), Ausweis am Band (Foto, „ST. MARY'S“, Name „MAMA“ nicht: „Pflege“), helle Turnschuhe. |
| `mm-falsch` | Die erste Falsche: gleiche Kleidung und Frisur, Gesicht zu lang, Haut blass, Augen etwas zu weit auseinander, Mund lässt sich als Mimik (`maul` 0..1) senkrecht bis zum Schlüsselbein aufreißen, dunkler Rachen; Hals (`hals` 0..1) streckt sich bis 60 cm; Arme und Finger zu lang. Bei `maul` 0 und `hals` 0 muss sie von hinten und im Halbdunkel wie Mama aussehen. |
| `mm-doppel` | Das verschmolzene Wesen: zwei Oberkörper im selben zerrissenen Kittel, zwei Gesichter (eines halb verrutscht), vier Arme, läuft auf allen vieren, Rücken höher als ein Auto. Eigene Bewegung (Vierfüßergang, Hocke, Sprung, Kriechen, Aufrichten). |
| `mm-cop1` … `mm-cop4` | Polizisten, klar verschieden: cop1 Fahrer, kräftig, Schnurrbart; cop2 Beifahrer, jung, schlank; cop3 Einsatzleiter, grauhaarig, Helm offen; cop4 jung, dunkle Haut. Dunkelblaue Uniform, Weste mit „POLICE“, Funkgerät an der Schulter. |

## Orte
1. **Haus innen:** Küche (Herd mit Gasflamme, Pfanne mit Pfannkuchen, Dunstabzug mit warmem Licht, Kühlschrank mit Kinderzeichnungen, Fenster in die Nacht), Flur und Treppe mit Geländer (Blick von oben durch das Geländer in die Küche), Kinderzimmer (Bett, Sternenaufkleber, Regal, Schreibtisch, Fenster zum Garten, Tür), Lamellenschrank von außen und innen (Mäntel, Lichtstreifen durch die Lamellen). Alles ein zusammenhängendes Haus, damit die Kamera durchlaufen kann.
2. **Garten und Straße:** Haus von außen (Fenster im Obergeschoss, Haustür, die auffliegt), Rasen, Zaun, Vorstadtstraße mit Laternen, Regen setzt ein.
3. **Streifenwagen** außen und innen (Rückbank mit Gitter, Heckfenster, Dach, Lenkrad, Funkgerät; Blaulicht rot und blau; Unterboden von unten gesehen). Grundlage: Autobau `web/taxi-bau.js` auf Zweig `claude/horrorfilm-taxi`.
4. **Waldstraße** im Regen (Bäume ziehen vorbei, Graben, Waldrand mit stehendem Wagen).
5. **Brücke** (Stahlfachwerk mit Trägern über dem Fluss, Straßensperre mit Streifenwagen, Feuer, Rauch) und Krankenhaus **St. Mary's** mit Lichtern am anderen Ufer.

## Wer macht was
Vier Chats, jeder pusht nur auf seinen Zweig und ändert nur seine Dateien. Gemeinsame Grundlage: `claude/affectionate-gates-2uiy6z` (dort liegen die verbesserten Figuren, Nägel, Gang, Mund; Aktualisierungen mit `git merge` holen).

| Chat | Zweig | Dateien |
|---|---|---|
| Haupt | `claude/langfilm-mama` | `web/film-mama.js`, `web/sicht-mama.js` (Ich-Kamera, eigene Hände), `web/handy-mama.js` (Anzeigen: Nachrichten, Foto, Notruf), Einblendungen, Zusammenbau, Abnahme |
| Haus | `claude/langfilm-mama-haus` | `web/welten-mama-haus.js` (Orte 1 und 2) |
| Straße | `claude/langfilm-mama-strasse` | `web/welten-mama-strasse.js`, `web/auto-mama.js` (Orte 3 bis 5) |
| Figuren und Ton | `claude/langfilm-mama-figuren` | `bau/mama.py`, `web/modelle/mm-*.glb`, `web/wesen-mama.js` (Bewegung der Wesen), danach `film/ton-mama.py` |

- **Schnittstelle Orte:** `export const WELTEN_MAMA_HAUS = { kueche(...), ... }`, 1 Einheit = 1 Meter, Boden y = 0; Bewegliches unter `w.teile.<name>` mit Drehpunkt an der richtigen Stelle; Standplätze und Kamerapunkte als `w.punkte.<name>`; Licht gehört zum Ort. Oben in der Datei eine Liste davon.
- **Schnittstelle Wesen:** `wesen(t, {art, weg, blick, hals, maul, zustand})`, reine Funktion der Zeit.
- Erst grobe Fassung mit fertiger Schnittstelle pushen (damit der Haupt-Chat sofort anfangen kann), danach verfeinern.
- Nach jedem fertigen Stück committen und pushen; das Claude-Kontingent ist knapp, bei einer Unterbrechung darf nichts verloren gehen. Keine Agenten.
- Rendern zu viert, sobald der Haupt-Chat „bereit zum Rendern“ meldet.
- Hochladen oder einplanen darf nur der zentrale Chat.

## Ton
Nur ElevenLabs-Klänge aus der Sammlung und die Dateien des Nutzers (siehe `FILMREGELN.md`), Vorlage `film/ton-klassentreffen.py`. Wichtig: Summen von Mama und das Zischen der Pfanne ab Sekunde 0, beide stoppen bei „Das Summen verstummt“ (nur das Summen) und „Dann Stille“; Handy-Vibrieren, Kratzen, Herzschlag im Schrank, Sirene, Schüsse gedämpft, Funkgeräusch, Motor, Regen leise. Stimmen am Telefon und Funk schmalbandig; das Doppelwesen mit zwei leicht versetzten Tonhöhen derselben Aufnahme.
