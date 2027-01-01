# Ton zu „Dieser Zahn gehört nicht Ihnen.“

Noch nichts erzeugt. Zeiten gelten für den stummen Film (1:09,4). Kommen echte Aufnahmen dazu, verschiebt `k1_zahnarzt_plan.py` alles selbst (`k1-zahnarzt-zeiten.json`).

## Stimmen (Vorschlag)

- **ZAHNÄRZTIN**: um 39, ruhig, klar, freundlich wie an einem normalen Abend. Man hört nur an den Pausen, dass sie etwas merkt. Nie dramatisch. ElevenLabs, deutsch, nah.
- **HERR BERGER**: Mann um 44, weiche, tiefe Stimme. Er lallt, weil eine Gesichtshälfte betäubt ist: Mitlaute fehlen, die Luft geht seitlich raus. Traurig, nicht komisch. ElevenLabs, deutsch.

## Sprechertext mit Regie

| Nr. | ab Sek. | Rolle | Text | Regie · Pause danach |
|---|---|---|---|---|
| arzt0 | 0,1 | ZAHNÄRZTIN | Dieser Zahn gehört nicht Ihnen. | ruhig, sie versteht es selbst noch nicht · 0,8 |
| mann0 | 3,3 | HERR BERGER | Wa… wa’ hei’n da’? | lallt, erschrickt über sich selbst · 0,8 |
| arzt1 | 5,6 | ZAHNÄRZTIN | Das sind Sie. Letztes Jahr. | sachlich · 0,6 |
| arzt2 | 8,3 | ZAHNÄRZTIN | Und das ist von heute. | leiser · 0,6 |
| arzt3 | 10,7 | ZAHNÄRZTIN | Gleicher Name. Anderer Kiefer. | stellt es fest, kein Vorwurf · 0,7 |
| arzt4 | 13,7 | ZAHNÄRZTIN | Blinzeln Sie. Einmal heißt ja, zweimal heißt nein. | freundlich, langsam · 0,6 |
| arzt5 | 18,0 | ZAHNÄRZTIN | Sind Sie Martin Berger? | normal · 2,1 |
| arzt6 | 22,0 | ZAHNÄRZTIN | Wissen Sie, wo Sie vor drei Wochen waren? | vorsichtig · 3,1 |
| arzt7 | 28,2 | ZAHNÄRZTIN | Haben Sie seitdem etwas gegessen? | sie ahnt etwas · 4,0 |
| arzt8 | 34,7 | ZAHNÄRZTIN | Machen Sie mal ganz weit auf. | betont normal · 4,0 |
| arzt9 | 40,9 | ZAHNÄRZTIN | Alles in Ordnung. Ich notiere nur kurz was. | eine Spur zu freundlich · 14,5 |
| arzt10 | 58,6 | ZAHNÄRZTIN | Ganz ruhig bleiben, Herr Berger. | fast geflüstert, sie ist schon weiter weg · 1,1 |
| mann1 | 62,1 | HERR BERGER | I… ich ha’ A… | er will „Ich habe Angst“ sagen, das „A“ bricht ab · Ende |

Die Nachrichten auf dem Handy spricht **niemand**. Der Zuschauer liest sie mit ihm zusammen.

## Klänge

Stärke: 1 kaum hörbar bis 10 voll. H = Horror-Sammlung, S = allgemeine Sammlung (`zentrale/sounds/`), **fehlt** = gibt es noch nicht. Reel-Töne sind drei Stück, kein Witz-Ton dabei. Kein Bohrer, das wäre Ekel statt Grusel.

| Sek. | Klang | Woher | Stärke |
|---|---|---|---|
| 0,0 | `effekt-ring_klang`, ein heller Ton auf den Zahn in der Zange | S | 6 |
| 0,0–40,3 | `neonroehre` (Lampe summt) | H | 2 |
| 3,1 | `alltag-stuhl_knarrt`, Leder | S | 3 |
| 5,4 | `alltag-klick_trocken` (linkes Bild) | S | 5 |
| 8,2 | `alltag-klick_trocken` und `schlag_tief` (rechtes Bild) | S, H | 6 |
| 11,9 | Zange legt sich auf das Metalltablett | **fehlt** (Ersatz `alltag-ablegen_leicht`, S) | 5 |
| 15,2 · 16,3 | `schlag_tief` sehr leise, auf „ja“ und „nein“ | H | 2 |
| **20,2** | ein tiefer Ton auf das Blinzeln: **JA** | H (`schlag_tief`) | 6 |
| 21,9–26,4 | `alltag-uhr_tickt` | S | 3 |
| **26,6 · 27,1** | zwei tiefe Töne: **NEIN** | H (`schlag_tief`) | 6 · 7 |
| 28,3–30,2 | Ring rutscht, am Ende `effekt-ring_klang` ganz kurz | S | 4 |
| 31,6–37,0 | `herz_schneller_1` setzt ein | H | 2 auf 4 |
| **32,8 · 33,4** | zwei tiefe Töne: **NEIN** | H (`schlag_tief`) | 7 · 8 |
| 34,5–37,6 | `reel-metall_anstieg` | S | 2 auf 6 |
| 37,6 | **alles weg, 0,6 Sek. Stille** | – | 0 |
| **38,2** | **1. Schreck (zweite Zahnreihe wird hell): `schreck_schlag_1`, `geigen_reissen_1`** | H | **8** |
| 39,1 | dritte Zahnreihe: `schlag_tief`, `jeder-knochen_knack` | H, S | 7 |
| 40,3 | alles weg, nur ihre Stimme | – | 0 |
| 42,0–43,1 | `alltag-rad_quietscht_1` leise (Arm vom Bildschirm) | S | 3 |
| 44,8–47,1 | `alltag-tippen_handy` sehr leise, `mensch-herzschlag_laut` | S | 2 · 4 |
| 47,1 | `reel-klang_uebergang_am` (Blick in die Lampe) | S | 5 |
| 47,5–50,2 | je Wort ein `alltag-taste_klick`, darunter `spannung_teppich_1` | S, H | 3 · 2 auf 5 |
| 51,4–53,1 | `herz_schneller_2`, dann **0,4 Sek. nichts** | H | 5, dann 0 |
| 53,3–54,1 | je Wort ein `alltag-taste_klick` | S | 3 |
| **54,4** | **2. Schreck auf „Gesicht“: `reel-bass_einschlag`, `schreck_schlag_2`, `erschrecken_1` übereinander** | S, H | **8** |
| 55,2–58,0 | wieder nur die Tasten, letzte Zeile ganz trocken | S | 3 |
| 58,2–61,5 | `alltag-stuhl_rollt` sehr leise (sie rollt weg), `alltag-uhr_tickt` | S | 2 |
| 61,7–63,3 | `geigen_steigen_1` von ganz unten | H | 2 auf 5 |
| 63,3 | `alltag-atem` bricht ab, Musik weg | S | 2, dann 0 |
| 64,0 | **1,5 Sek. wirklich gar nichts** | – | 0 |
| 65,5 | `knochen_brechen_1`, ganz trocken und nah, sofort danach der Schlag | H | 9 |
| **65,6** | **3. Schreck, der stärkste: `schreck_schlag_1`, `schrei_verzerrt_2`, `geigen_reissen_2` übereinander** | H | **10** |
| 66,0 | `jeder-knochen_knack` auf den zweiten Ruck | S | 9 |
| 66,5–69,4 | `schrei_verzerrt_1` zieht hoch, `jeder-knochen_knack` mehrfach, am letzten Bild hart abgeschnitten | H, S | 9 auf 10 |

**Fehlt noch:** Metall legt sich auf ein Metalltablett. Ein Ersatz steht dabei.

Mischen und prüfen mit `film/schreckton.py` (Schreckzeiten 38,2 · 54,4 · 65,6).
