# Szenen auf Engine v2 (Zwischenstand, gilt bis die neue ANLEITUNG.md kommt)

**Vorgabe des Nutzers:** realistischer Stil mit KLEINEN, natürlichen Augen (hat er aus drei Stilen ausgewählt). Figuren, Welt, Gestik und Mimik so hochwertig wie möglich. Kein Puppen- oder Zeichentricklook, `stil` nicht verändern.

## Start
1. `git pull`, dann `cd fakten3d/engine && npm install` (neu: postprocessing, n8ao).
2. Lesen: `V2_ANDOCKEN.md` (Figuren), `KATALOG_WELT.md` (27 Orte, etwa 105 Requisiten, Licht, Kamera), `KATALOG_SCHAUSPIEL.md` (82 Ausdrücke, 99 Gesten), `KATALOG_KLEIDUNG.md` (Outfits).
3. Szenenvertrag, `render.mjs`, `ton.json` und Untertitel bleiben wie in ANLEITUNG.md. Alles bleibt zustandslos (nur von t abhängig).

## Regeln
- Nur `videos/<eigene id>/` ändern. **`engine/` nicht ändern**, dort wird zentral weitergearbeitet (Gesichter, Haare, Kleidung, Hände). Engine-Fehler bitte sammeln und melden.
- Aufbau: Einleitung 0–6 s (mitten in der Situation, im ersten Bild passiert etwas), Hauptteil (Ursache und Wirkung Schritt für Schritt, Steigerung, mindestens ein Schnittbild oder Blick ins Innere), Schluss (Auflösung mit Dreh, kein Abo-Aufruf). Einstellungen meist 1,5 bis 4 s, Wechsel Totale / Nah / Schnittbild, immer Bewegung.
- Orte aus `welt.js` statt eigener Kulissen, wo es passt. Personen mit `gesicht` (0–59) fest wählen: jede Person eigenes Gesicht, Outfit passt zu Beruf, Ort, Wetter und Zeit. Frauen meist langes Haar.
- Finger berühren den Gegenstand, Arme gehen nicht durch den Körper, nichts schwebt, Kopfdrehung höchstens 70 Grad, niemand läuft durch Wände oder Möbel, keine rutschenden Füße.
- Maße, Handpunkte und innere Netze der Figuren haben sich gegenüber v1 geändert: jede Szene, die `m.teile`, `m.k` oder Handpositionen direkt benutzt, neu prüfen.
- Bekannte Baustellen, die zentral behoben werden (nicht drumherum bauen): breite Ärmel an Kittel/Anzug, Kragenkanten, dünnes schwarzes Langhaar, Bartkanten.

## Ablauf
Szenen bauen und mit Einzelbildern (`--bilder`) und kurzen dichten Folgen prüfen, committen, pushen. **Ganze Filme erst rendern, wenn die Meldung "Engine final" kommt.** Ein Bild kostet etwa 2 s, höchstens ein Browser je zwei Kerne.
