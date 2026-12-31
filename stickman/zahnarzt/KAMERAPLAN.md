# Kameraplan „Zahnarzt" (1080 x 1920, 30 Bilder/s, 69,7 s, @die.psyche_22)

25 Einstellungen. Jede hat genau eine weiche Bewegung, bei jedem Schnitt wechselt die Bildgröße, alle Grenzen hängen an Wörtern (`plan.an` / `plan.ende`), nie an festen Sekunden. Die Tabelle in `src/zahnarzt.js` hat dieselben Namen und dieselben Grenzen. **Fertig gebaut:** ring, strasse, pinsel. Alle anderen stehen als Rohbau mit richtiger Kulisse.

Größen: G = ganz groß (Kopf oder Gegenstand), N = nah (Brust), H = halb, T = total, W = Welt.

| Nr | Name | beginnt mit | ca. s | Größe | die eine Bewegung | was man sieht | Zeichen |
|---|---|---|---|---|---|---|---|
| 1 | ring | 0 | 0,0–4,4 | N | durch den leuchtenden Lampenring sinken | **Weltmoment 1.** Ole krallt sich in den kippenden Stuhl, der linke Turnschuh fliegt an der Linse vorbei. Schild „Welcher haut ab?" bis 1,9 s | groß auf dem gelben Lätzchen |
| 2 | puppenhaus | `an('Nebenan')` | 4,4–7,2 | W | seitlich durch die Wand und zurück | **Weltmoment 2.** Schnitt durchs Haus: links Mint mit Ole, rechts Apricot mit Mia, die Mauer als Kante in der Mitte | Lätzchen Ole |
| 3 | zahn | `an('Derselbe')` | 7,2–10,2 | G | langsam heran | Ein weicher Finger tippt an denselben Zahn, erst Ole, dann (Wand wischt durch) Mia; der Becher wandert vom Surren | – |
| 4 | zack | `an('Ole', 2)` | 10,2–13,4 | T | mitschwenken | Ole schießt aus Tür 1, Papa dreht sich mit, Daumen hoch | Emailleschild zwischen den Türen |
| 5 | uhr | `an('Und Mia')` | 13,4–15,3 | G → T | von der Uhr herunterfahren | **Weltmoment 3.** Zeiger rasen, Fensterlicht wandert über den Boden, Papa wippt im Zeitraffer | Emailleschild |
| 6 | spalt | `ende('Sitzt')` + 0,1 | 15,3–17,1 | H, lange Brennweite | Kriechen zum Türspalt | Nur strampelnde orange Schuhe und ein fliederner Rücken. Kein Ton außer Surren | – |
| 7 | auge | `spalt` + 1,75 | 17,1–18,5 | G | kleines Heranrücken | Gegenschuss: Papas Auge im Spalt, wird groß | – |
| 8 | niewieder | `an('Die will')` | 18,5–20,9 | N | Zurückweichen vor ihm her | Papa sicher: „Die will nie wieder hin!" Hinten flitzt Ole vorbei | Stofftasche |
| 9 | strasse | `an('Ein halbes Jahr')` | 20,9–25,3 | W | flach über die nassen Steine heran | **Weltmoment 4.** Regenlicht, Wind, Pfützen: zwei gleiche gelbe Mäntel, einer rast in die Praxistür, einer klammert an der Laterne, Papa dazwischen | Praxisschild am Ausleger |
| 10 | komm | `an('Komm')` | 25,3–26,1 | N | kurzer Blick am Mast vorbei | Zwischen Mast und gelbem Ärmel Papas Gesicht, die Kapuze schüttelt den Kopf | – |
| 11 | plumps | `ende('Komm Mia')` + 0,15 | 26,1–28,8 | T, tief | mit dem Ruck nach unten | Papa zieht am roten Rucksack, der Riemen gibt nach, er plumpst in die Pfütze, der Rucksack landet auf seinem Bauch | auf dem Rucksack |
| 12 | zahnbuerste | `plumps` + 2,6 | 28,8–31,5 | W | Kran hoch | Papa tanzt mit der riesigen Pappzahnbürste, die Praxistür geht auf, drinnen surrt es, das Kind springt ihm ans Bein | Praxisschild |
| 13 | stapf | `plumps` + 5,25 | 31,5–34,1 | H, kniehoch | parallel mitgehen | Papa stapft mit dem Kind am Bein durch den Flur, ein junger Mann schaut über die Zeitschrift, Hand am Türgriff | Emailleschild (kurz frei) |
| 14 | winkt | `an('Drinnen')` | 34,1–36,9 | N | hinein in das Zimmer | Tür auf: Im Stuhl sitzt Mia und winkt | Lätzchen |
| 15 | klebt | `an('Am Bein')` | 36,9–40,0 | H | **Einfrieren, halber Kreis** | **Weltmoment 5.** Kapuze rutscht, Haar springt hoch: Ole! Siehe unten | – |
| 16 | warum | `an('Warum')` | 40,0–42,8 | N → T | Zurückweichen | Papa schaut Ole an, dann in die Linse, dann auf den Praxisschrank | – |
| 17 | haeuschen | `an('Forscher')` | 42,8–47,5 | Kleinwelt | Gleiten am Schrankbrett entlang | **Weltmoment 6.** Zwei Spielzeughäuser, Holzfiguren gehen hinein; ans gelbe Haus schiebt eine Hand einen Anbau mit warmem Licht | – |
| 18 | heimweg | `an('Und die Leute')` | 47,5–51,5 | Kleinwelt, tiefer | Gegenrichtung mit den Figuren | Die Figuren aus dem Haus mit Anbau gehen beschwingt, das gemeine Spielzeug schrumpft in der Denkblase | – |
| 19 | zurueck | `an('Ein paar mehr')` | 51,5–54,4 | Kleinwelt von oben | Absinken | Einige Figuren drehen um: vor dem Anbau eine Figur mehr als vor dem anderen Haus. Keine Schrift, keine Zahl | – |
| 20 | wielange | `an('Wie lange')` | 54,4–58,1 | H | Fallbewegung mit der Uhr | Die Wanduhr rutscht vom Nagel, Papa fängt sie und zuckt mit den Schultern | Emailleschild |
| 21 | leer | `an('Er merkt')` | 58,1–62,6 | W → H | Puppenhaus, vom leeren zum vollen Zimmer | Links Oles Stuhl leer und noch wippend, rechts der fliederne Rücken vor Mia | – |
| 22 | spalt2 | `an('Mias')` | 62,6–63,7 | H | dieselbe Fahrt wie 6, geht weiter hinein | Derselbe Türspalt, dieselben Schuhe | – |
| 23 | pinsel | `an('Ein Kitzelpinsel')` | 63,7–65,2 | N | sanft heran | **Stärkster Moment.** Die Zahnärztin tritt zur Seite: großer weicher Pinsel, Mia prustet, Zöpfe fliegen, orange Schuhe strampeln, warmes Licht | – |
| 24 | klettert | `ende('Ein Kitzelpinsel')` + 0,55 | 65,2–67,3 | T | Bogen um den Stuhl | Ole klettert von selbst in den Stuhl und kichert; hinten bindet Papa sich ein Lätzchen um | – |
| 25 | papa | `an('Und wo')` | 67,3–69,7 | N | dieselbe Fahrt wie 1 | Papa klemmt im kleinen Stuhl, der braune Halbschuh fliegt. Letztes Bild = Ausschnitt, Ring und Stuhlwinkel von Bild 0: die Schleife schließt | Lätzchen |

## Einfrieren und Herumfahren („klebt Ole", Nr. 15)

- Bis zum Anfang von „Ole" läuft alles: Kapuze rutscht, Haar springt hoch.
- `an('Ole', 3)` bis + 0,75 s: Figuren, Regentropfen am Mantel und Papas hochgerissene Arme stehen still (Szenenzeit angehalten). Nur die Kamera fährt einen halben Kreis auf Kniehöhe, von Papas Rückseite zu Oles Gesicht.
- Danach löst sich alles mit einem Ruck. Oles Gesicht ist spätestens 0,3 s nach dem Wort frei und groß.
- „Kitzelpinsel" bleibt in Bewegung, dort trägt das Strampeln.

## Auflösung und Ende

Die Auflösung liegt auf „Ein Kitzelpinsel!" (Ende 64,6 s). Danach bleiben rund 5 s, also unter der Grenze von 6 s. Das Bild steht nie: Bis zur letzten Bildnummer kippt der Stuhl und fliegt der Schuh. Die Schleife braucht in Nr. 25 dieselben Zeiten wie in Nr. 1, nur dass am Ende die Kippstellung und Schuhlage von Bild 0 erreicht wird.

## Regeln für jede Einstellung

- Untertitel stehen bei y 1310 bis 1395. In diesem Streifen kein Gesicht, kein Zeichen, kein heller Gegenstand mit viel Kante.
- Zeichen nie angeschnitten, verdeckt oder gespiegelt, mindestens 260 px breit. Ist es nicht ganz frei, wird es weggelassen (Mias Lätzchen in Zimmer 2 hat deshalb keines).
- Alle Köpfe weiß, auch Nebenfiguren. Unterschied über Haar, Kleidung, Größe. Hände immer dunkel.
- Auf der Straße darf man die beiden Mäntel nicht auseinanderhalten: gleicher Schnitt, gleiche Stiefel, Gesicht abgewandt. Einziger Unterschied ist der rote Rucksack, den Papa falsch deutet.
- Kein Schmerz: Ole ist komisch erschrocken. Nichts Spitzes in Mundnähe, in keinem Zimmer.
- Keine Zahl und keine Schrift im Versuch (17 bis 19). Der Unterschied bleibt klein: eine Figur mehr.
- Gummistiefel beim zweiten Termin, Turnschuhe beim ersten.
- Alles folgt nur aus t.

## Nachtrag vom Büro (31.12.) – geht vor
- Look passt, ganzer Film. Text neu: „Ole krallt sich am Zahnarztstuhl fest. Neun Uhr fünfzehn. Nebenan: …“ (Wortzeiten sind schon neu).
- Hook-Schild: „Welcher Zwilling streikt?“, höchstens 2 s, nicht über Gesicht oder Haar.
- Nr. 1: Hände frei vom Ring, Finger erkennbar, Untertitel nicht am Ring.
- Nr. 23 (stärkster Moment): näher an Mia, ihr Gesicht und der Pinsel sind die Hauptsache; Zopf nicht im Haar der Zahnärztin; Hand am Griff ganz im Bild und klar als Hand erkennbar; keine große leere türkise Fläche; Hand auf dem Lätzchen als Hand erkennbar oder weg. Zeichen @die.psyche_22 mit 22 groß auf einem Wandbild, ganz frei.
- Nr. 17 bis 19: Der Anbau mit warmem Licht kommt ans GRÜNE Haus, das gelbe bleibt wie es ist. Mia schubst auf „anderen“ den Spielzeug-Zahn vom Schrank (es ging dort nicht um Zähne). Rückkehrer: grün sechs, gelb fünf. Zeichen auf der Vorderseite des Praxisschranks.
- Zeichen zusätzlich in Nr. 13 oder 20 ganz frei auf dem Emailleschild.
