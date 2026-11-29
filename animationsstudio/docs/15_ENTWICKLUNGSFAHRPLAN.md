# Entwicklungsfahrplan – Master-Auftrag 13

Stand: 29.11.2026 · gehört zu `15_MASTERPLAN_ANIMATIONSSTUDIO.md` und `15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md`.

Zehn zusammenhängende Arbeitspakete. Jedes hat ein Ziel, einen Inhalt, Abhängigkeiten, messbare Abnahmekriterien und eine
Aufwandsschätzung. **Die Reihenfolge folgt den Abhängigkeiten, nicht der Bequemlichkeit:** Zuerst kommt, wovon am meisten abhängt.

**Einheit des Aufwands:** ein *Durchgang* = ein Arbeitsauftrag in der Größe der Aufträge 11 bis 13 (mehrere Stunden Rechen- und
Arbeitszeit, danach deine Prüfung). Alle Zahlen sind **Schätzungen**; was sie unsicher macht, steht jeweils dabei.

---

## 1. Übersicht und Abhängigkeiten

```
 AP 1  Fundament  ✔ (dieser Auftrag)
   │
   ▼
 AP 2  Geschichtenverständnis ───────────────────────────────┐
   │                                                          │
   ├──────────────► AP 3  Raum und Stellprobe ──┐             │
   │                                             ├──► AP 5  Regie und Kamera ──┐
   └──────────────► AP 4  Bewegungsbaukasten ────┘                             │
                        │                                                      ├──► AP 8  Pipeline vollständig ──► AP 10  Produktionsreife
                        └──► AP 9  Figurenbibliothek (läuft nebenher)          │
   AP 2 ───────────────────► AP 6  Umgebung und Licht ────────────────────────┤
   AP 2, AP 4 ─────────────► AP 7  Ton ────────────────────────────────────────┘

 Menschliche Sicht- und Hörprüfung: ab AP 3 an jedem Probeclip, als eigener Schritt mit Protokoll
```

| AP | Name | Phase | hängt ab von | Aufwand (Durchgänge) | braucht deine Freigabe für |
|---|---|---|---|---|---|
| 1 | Fundament | 1 | – | **erledigt** | – |
| 2 | Geschichtenverständnis | 2 | 1 | 2–3 | V22 (Verfahren) |
| 3 | Raum und Stellprobe | 3 | 1, 2 | 2 | V24 (Regie-Option), V21 |
| 4 | Bewegungsbaukasten | 3 | 1; für Interaktionen 3 | 3–4 | V1, V2, V11; V25 bei neuen Posen |
| 5 | Regie und Kamera | 2, 4 | 2, 3, 4 | 2–3 | V15, V14 |
| 6 | Umgebung und Licht | 4 | 2 | 2 | V4, V19 |
| 7 | Ton | 5 | 2, 4 | 2–3 | Hörprüfung durch dich |
| 8 | Pipeline vollständig | 6 | 3–7 | 2 | V6, V23; erster ganzer Film V10 |
| 9 | Figurenbibliothek | 3 | 4 | 2–4 | V25, V5 |
| 10 | Produktionsreife | 7 | 8, 9 | 2–3 und deine Abnahmen | Endabnahme |
| | **Summe ab AP 2** | | | **19–26 Durchgänge** | |

---

## 2. Die Arbeitspakete

### AP 1 – Fundament (erledigt in diesem Auftrag)

Datenmodell `film/2`, Entscheidungsregister, einheitliche Befunde mit Regelverzeichnis, Protokoll mit festen Zuständen, Steuerung
der Schritte 1–12 und 20 mit Toren, verlustfreier Adapter zu den alten Formaten, Lückenprüfung des Textverständnisses, Planprüfung,
Soll-Ist-Prüfung, Qualitätsmatrix. Ergebnis und Tests: `15_UMSETZUNGSBERICHT.md`.
**Nicht enthalten:** die Schritte 13–19 (Ton mischen, Rendern, Videoanalyse, Endabnahme, Export) – sie kommen in AP 8.

### AP 2 – Geschichtenverständnis (als Nächstes)

**Ziel:** Aus dem Text entsteht ein Ereignismodell, das stimmt – und das sagt, was es nicht verstanden hat.

| | |
|---|---|
| **Inhalt** | Satzbau erkennen (wer tut was mit wem). Bezüge auflösen (er, sie, ihn, „das Kind“, „das Wesen“). Ereignisse mit Ort, Richtung, Ziel, Art und Weise. Raumbezüge zwischen Figuren (vor, hinter, neben, auf). Zeitfolge und Ursache (bevor, nachdem, weil). Verneinung und Absicht. Wahrnehmung und Reaktion („bemerkte“, „erschrak“). Wetter und Umgebung als Ereignisse. Wörtliche Rede. Mehrere Menschen. Szenen aus Ort- und Zeitwechsel statt aus Absätzen |
| **Im Modell** | `verstaendnis.wesen`, `.orte`, `.ereignisse` mit Belegen (welche Textstelle); Entscheidungen mit Herkunft `text` statt `annahme` |
| **Vorarbeit** | Verfahren wählen (V22). Ich werde drei Wege an denselben Sätzen vergleichen und dir das Ergebnis mit Kosten und Wiederholbarkeit vorlegen, bevor ich einen festschreibe |
| **Abnahme** | (1) Zwölf Geschichten mit von Hand geschriebener Ereignisliste, je zwei Umformulierungen; Übereinstimmung mindestens 90 % (vorläufig), auf zurückgehaltenen Geschichten gemessen. (2) Die Beispielsätze aus dem Master-Auftrag: Auftritt hinter dem Haus, Wahrnehmung danach, Angst, Flucht nach links – jede Angabe mit Herkunft `text`. (3) Keine Verneinung und keine Absicht wird als Tatsache gezeigt. (4) Die Lückenprüfung meldet für diese Geschichten keinen Fehler mehr – oder benennt, was bewusst offen bleibt |
| **Unsicherheit** | groß. Sie hängt am Verfahren. Ohne fertiges Werkzeug für Satzbau wächst der Aufwand; mit einem großen Sprachmodell sinkt er, aber Läufe sind nicht mehr Wort für Wort wiederholbar |

### AP 3 – Raum und Stellprobe

**Ziel:** Jede Figur hat zu jedem Zeitpunkt einen Platz, der zur Geschichte passt und frei ist.

| | |
|---|---|
| **Inhalt** | Bühnenmodell je Schauplatz: Plätze, Auftrittsorte (hinter dem Haus, aus dem Schatten, durchs Fenster), Hindernisse, Tiefenebenen. Körperbreite und ausladende Teile jeder Figur aus der Vermessung. Stellprobe: Position, Blickrichtung und Tiefe je Figur über die Zeit, aus den Raumbezügen des Textes. Bewegungsraum **vor** dem Bau prüfen. Bühne, die mit einer rennenden Figur mitläuft (Kamerafahrt, sich wiederholende Kulisse). Die Regie liest Positionen aus dem Modell (neue Option, Standard unverändert) und meldet, was nicht geht |
| **Im Modell** | `szenen[].stellprobe`; Schritt 6 wechselt von „fehlt“ auf „vorhanden“ |
| **Abnahme** | (1) Geschichte C: zwei Monster an getrennten Plätzen, der Krampus vor, der Nachtkrapp hinter der Figur; kein Befund `raum.plaetze`, `raum.ineinander`, `raum.beruehrung`. (2) Geschichte A: die Figur rennt mindestens 80 % des natürlichen Wegs; kein Befund `bewegung.weg`. (3) Keine Richtung wird im Bau geändert: kein Befund `bewegung.richtung`. (4) Die Gegenprobe aus Auftrag 12 (zwei Monster, keine Bewegung) ergibt getrennte Plätze. (5) Probeclips zur Sichtprüfung durch dich |
| **Unsicherheit** | mittel. Die mitlaufende Bühne ist neu; wie gut sie im Hochformat aussieht, zeigt erst das Bild |

### AP 4 – Bewegungsbaukasten

**Ziel:** Jede Bewegung hat Anfang, Hauptteil und Abschluss und schließt an die nächste an.

| | |
|---|---|
| **Inhalt** | Rennen mit Anlauf und Schlussschritt. Schnelles Gehen, Schleichen. Zurückweichen und Ausweichen als Fortbewegung. Drehen (Seitenwechsel als Bewegung, nicht als Sprung). Auftritt und Abgang für Mensch und jedes Monster. Springen, Fallen, Aufstehen – soweit das Rig es hergibt. Angreifen. Übergangsgraph: welche Bewegung aus welcher Haltung beginnt und in welcher endet. Zwei abgestimmte Bewegungen (Verfolgen/Fliehen) |
| **Im Modell** | `bewegungen[]` mit `anfang`, `abschluss`, `uebergang_von`, `uebergang_zu` |
| **Abnahme** | Je Bewegung die Grenzen des Gangs (Rutschen ≤ 0,3 cm, kein Eintauchen, kein Schweben außer im Sprung, kein Ruck über der Schwelle), gemessen an der Vermessung jedes Bildes. Kein Befund `animation.auftritt_fehlt`. Alte Gänge Bild für Bild unverändert. Probeclips zur Sichtprüfung |
| **Unsicherheit** | mittel bis groß. Fallen, Aufstehen und Drehen stoßen an die Grenzen der Seitenansicht (Risiko R4); dann wird aus einer Bewegung ein Vorschlag zur Erweiterung der Bibliothek |

### AP 5 – Regie und Kamera

**Ziel:** Die Kamera zeigt, was im Satz wichtig ist.

| | |
|---|---|
| **Inhalt** | Einstellungen aus Ereignissen statt aus Sätzen. Ziel kann Figur, Gruppe, Umgebung, Gegenstand oder Detail sein. Kamerabewegung aus der Bedeutung (Annäherung, Enthüllung, Verfolgung, Zurückweichen), der Stil gibt den Rahmen. Pull-out, Verfolgung, Schock aus den vorhandenen Presets. Schuss und Gegenschuss. Kontinuität (Seitenregel, Blickrichtung). Komposition. Abgleich Plan – Bau – gerendertes Video als Tor |
| **Abnahme** | Kein Befund `kamera.umgebungssatz`, `kamera.ziel_handelt_nicht`, `kamera.handlung_unsichtbar` in den Testgeschichten. Geschichte B: die Umgebungssätze zeigen die Umgebung. Stilkennzahlen im Referenzbereich. Sichtprüfung |
| **Unsicherheit** | mittel. „Filmisch“ ist nur zum Teil messbar; hier entscheidet deine Sichtprüfung |

### AP 6 – Umgebung und Licht

| | |
|---|---|
| **Inhalt** | Umgebungsereignisse aus dem Text mit Zeitpunkt: Nebel, Rauch, Wind, Regen, Schnee, Gewitter nah und fern, Wetterwechsel. Lichtplan je Szene: Tageszeit, Quellen (Fenster, Laterne, Feuer, Scheinwerfer), Veränderung. Weitere Schauplätze, innen und außen. Entscheidung über die Stufen `deutlich` und `probe12` |
| **Abnahme** | Geschichte B: Nebel ist da und bewegt sich sichtbar (mindestens 0,5 % in 2 s, alle vier Fenster), das Gewitter ist fern. Kein Befund zu Umgebungswörtern. Bestehende Schauplätze in den bestehenden Stufen unverändert (Fingerabdrücke). Sichtprüfung |
| **Unsicherheit** | mittel. Was „glaubwürdig“ ist, entscheidet das Auge |

### AP 7 – Ton

| | |
|---|---|
| **Inhalt** | Tonereignisse aus dem Ereignismodell statt aus Wortlisten. Geräusche für die neuen Bewegungen und Wetter. Dialog und Rollenstimmen. Musik mit Verlauf, Pausen als Gestaltung. Prüfungen mit eingebauten Fehlern für Lautheit, Spitzenpegel, Überlagerung, Stille. **Hörprüfung als Schritt mit Protokoll** |
| **Abnahme** | Jedes hörbare Ereignis der Geschichte hat einen Ton am gemessenen Zeitpunkt. Lautheit und Pegel im Zielbereich, mit Negativtests. Eine dokumentierte Hörprüfung durch dich an mindestens drei Clips |
| **Unsicherheit** | groß. Ich kann nicht hören. Ob berechnete Geräusche und die eine Stimme genügen, weiß erst nach der Hörprüfung jemand |

### AP 8 – Pipeline vollständig

| | |
|---|---|
| **Inhalt** | Schritte 13–19 in die Steuerung. Korrektur nach Ursache in dem System, das sie gesetzt hat. Rendern in Abschnitten mit Prüfsummen, Wiederaufsetzen, nur Geändertes neu. Selbsttest für die Bildfolgeprüfung. Ablösung der alten Kette (V23) |
| **Abnahme** | Eine 15-s-Sequenz durchläuft alle 20 Schritte in der neuen Steuerung; das Ergebnis ist dem der alten Kette gleichwertig oder begründet besser. Ein eingebauter Fehler je System wird gefunden, behoben oder als unlösbar gemeldet. Abbruch beim Rendern: Fortsetzung ohne Neuanfang |
| **Unsicherheit** | gering bis mittel. Die Teile gibt es; neu ist das Zusammenspiel |

### AP 9 – Figurenbibliothek (nebenher ab AP 4)

| | |
|---|---|
| **Inhalt** | Weitere Menschen (Erwachsene, zweites Kind), weitere Monster, Outfits, Augenbewegung, Varianten; Katalog und Fingerabdrücke |
| **Abnahme** | Jede neue Figur besteht die Prüfungen der vorhandenen; die alten Fingerabdrücke bleiben gleich |
| **Unsicherheit** | groß im Umfang – er hängt davon ab, wie viele Figuren du willst. Jede Figur braucht deine Sichtabnahme |

### AP 10 – Produktionsreife

| | |
|---|---|
| **Inhalt** | Zwölf und mehr Geschichten, komplexe Szenen, mehrere Figuren, Film in Ziellänge. Regression. Referenzbereiche neu ableiten (V14). Schwellen an deinen Urteilen kalibrieren. Endabnahme |
| **Abnahme** | Die fünf Punkte aus dem Masterplan, Abschnitt 10 |
| **Unsicherheit** | groß. Ein Film von 175 s braucht 6,5–13 Stunden Rechenzeit je Rendering; jede Korrektur nach einer Sichtprüfung kostet einen weiteren Teil davon |

---

## 3. Warum diese Reihenfolge

- **AP 2 zuerst**, weil Raum, Kamera, Umgebung und Ton alle davon abhängen, was im Text verstanden wurde. Jede Verbesserung
  weiter hinten bliebe sonst eine Verbesserung der Annahmen.
- **AP 3 vor AP 5**, weil die Kamera erst gut planen kann, wenn sie weiß, wo die Figuren stehen.
- **AP 3 und AP 4 beheben zusammen** die drei großen Fehler aus Auftrag 12: Rennen auf der Stelle, zwei Monster auf einem Platz,
  umgedrehte Richtung. Ihre Ursachen liegen in Raum und Bewegung; ein früheres Flicken in der Regie wäre Arbeit am Symptom.
- **AP 8 spät**, weil Rendern teuer ist. Bis dahin findet die Steuerung die meisten Fehler in einer Minute an der gebauten Szene,
  ohne ein Bild zu rendern. Wenn du früher ein vollständiges Video unter der neuen Steuerung sehen willst, lässt sich der erste
  Teil von AP 8 (Schritte 13–19 anbinden) vorziehen – er hängt technisch nur von AP 1 ab.
- **Die Sicht- und Hörprüfung beginnt früh** (ab AP 3), an kurzen Clips. Sonst baut das Studio noch zwanzig Durchgänge lang auf
  Messwerten, die niemand mit einem Bild verglichen hat.

---

## 4. Aufwand und Unsicherheiten

| | Schätzung |
|---|---|
| Entwicklung AP 2–10 | 19–26 Durchgänge |
| davon bis zu den ersten überzeugenden Probeclips (AP 2, 3, 4) | 7–9 Durchgänge |
| Rechenzeit Rendern, ein Film von 175 s | 6,5–13 Stunden je Rendering (gemessen an 30-s-Filmen, hochgerechnet) |
| deine Zeit | je Durchgang eine Prüfung; ab AP 3 dazu Sicht- und Hörprüfungen kurzer Clips |

**Was die Schätzung am stärksten verschieben kann:**

1. **Das Verfahren für das Textverständnis (V22).** Spannweite für AP 2 allein: 2 bis 5 Durchgänge.
2. **Die Sichtprüfung.** Bisher hat niemand ein Bild beurteilt. Wenn Bewegungen oder Bildaufbau im Clip nicht überzeugen, obwohl
   alle Messwerte stimmen, kommen Schleifen dazu, die keine Schätzung kennt.
3. **Die Hörprüfung.** Fällt sie schlecht aus, braucht AP 7 andere Klangquellen.
4. **Die Grenzen der Papierpuppe** (nur Seitenansicht). Fallen, Aufstehen, Drehen können eine Erweiterung der Figuren verlangen.
5. **Der Umfang der Bibliothek** (AP 9) – eine Frage deiner Wünsche.
6. **Die Rechenzeit** ohne Grafikkarte: Sie begrenzt, wie oft ein langer Film neu gerendert werden kann.

Ich halte 19–26 Durchgänge für die wahrscheinlichste Spanne, wenn die Sichtprüfungen keine grundsätzlichen Einwände bringen.
Mit grundsätzlichen Einwänden können es deutlich mehr werden; das lässt sich heute nicht beziffern.

---

## 5. Meilensteine

| Meilenstein | nach | Woran du ihn erkennst |
|---|---|---|
| M1 Das Studio versteht | AP 2 | Die Beispielsätze aus dem Master-Auftrag sind vollständig und richtig im Modell; zwölf Geschichten ≥ 90 % |
| M2 Figuren stehen und bewegen sich richtig | AP 3, 4 | Geschichten A und C bestehen alle Tore; Probeclips halten deiner Sichtprüfung stand |
| M3 Es sieht aus und klingt wie ein Film | AP 5, 6, 7 | 15-s-Sequenzen mit Ton bestehen deine Sicht- und Hörprüfung |
| M4 Ein Weg von der Geschichte zum Video | AP 8 | Alle 20 Schritte in einer Steuerung; die alte Kette ist abgelöst; erster ganzer Film (mit deiner Freigabe) |
| M5 Produktionsreife | AP 10 | Die fünf Punkte aus dem Masterplan |

---

## 6. Das nächste zusammenhängende Arbeitspaket

**AP 2 – Geschichtenverständnis.** Erster Schritt darin, ohne etwas festzuschreiben: drei Verfahren an denselben zwölf Geschichten
vergleichen (eigene Regeln, Satzbau-Modell, großes Sprachmodell) und dir Trefferquote, Kosten und Wiederholbarkeit vorlegen.
Danach deine Entscheidung V22, dann der Bau.

Ich beginne damit nicht, bevor du diesen Auftrag geprüft hast.
