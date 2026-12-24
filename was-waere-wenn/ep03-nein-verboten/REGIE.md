# Regie Folge 3 – Arbeitsweise fuer Kapitel (shots3d)

Lesen: `HUMOR.md`, `FORMAT-BIBEL.md` Abschnitt 6, `ENGINE.md` (Shot-Sprache, Version 2), `cast.js`, `shots3d/_ob.js` (Requisiten `ob_*`, Bausteine `O.*`). Vorbild: `shots3d/01_hook.js`.
Vom Originalkanal nur die Machart, nie Figuren, Saetze, Gags, Logo.

**Machart**
- Einstellungen im Mittel (Median) rund 1,8 s, gemischt 0,8–4 s: neuer Shot bei fast jedem Satz, bei Dialog jeder Satz. Hoechstens ein Viertel frontal; sonst Halbprofil, Schulterblick, Totale, tief, von oben.
- Trockenes Spiel: halb geschlossene Lider (`neutral`, `deadpan`, `tired`), kleine Gesten, Posen >= 1 s, nach der Pointe .5–1 s stehen lassen (Pausen stehen im Skript), dort `noblink: true`. Kein `cheer`/`shocked` als Dauerzustand.
- Bild zeigt genau das Wort (`k.w('Wort')`). Bild hell; Fuesse auf dem Boden; Gesichter frei, nicht abgeschnitten.
- Etwa zwei Fuenftel der Shots mit stehender Kamera `k.weg(.5)` (spart viel Rechenzeit), sonst `'lin'` durch den Schnitt. Hoechstens 5–6 verschiedene Fahrten je Kapitel.
- Je Shot 0–3 `k.sfx`, je Kapitel 1–3 `k.mood`. Keine gesprochenen Saetze als Text einblenden.

**Aufstellen – immer relativ zur Kamera:** `O.vor(k, abstand, rechts, u)` gibt den Bodenpunkt `abstand` Meter vor der Kamera und `rechts` Meter seitlich (u = Weganteil, zu dem es gilt). Person 1,7 m: 2,0–2,3 = nah (Kopf fuellt halbe Bildhoehe), 2,8–3,2 = halbnah (zwei Personen: rechts ±.65), 4–5 = ganz, 6+ = Totale. Der Kopf ist fast halb so hoch wie der Koerper. Fuer Lotte (1,16 m) tiefe Kameras (z .9–1.0). Schulterblick: vordere Figur 1,7 / -.95, hintere 2,4 / .4.
Drehung: `dreh` 0 = zur Kamera, 90 = nach rechts; oder `zu: <Bodenpunkt>` des Gegenuebers.

`arms: 'palm'` verdeckt im Profil das eigene Gesicht -> `O.BITTE` nehmen.

**Pruefen**
- `V2=1 node engine/cli.js info ep03-nein-verboten <kapitel>` Zeilen mit Wortzeiten; `… check …` Fehlertest
- `bash <scratch>/gitter.sh <kapitel> <scratch>/x.jpg 5` = ein Bild je Shot als Gitter aus groben Stuetzbildern (1–2 s) -> mit Read ansehen. Mit `--shots 3-6` einzelne.
- Fahrt-Entwurf: `python3 sets/<set>.py --view a --fahrt n1,n2` (4–10 s je Fahrt, 1 Bild ansehen: build/fahrten/<set>_<id>/k0.png). `--final` macht die zentrale Warteschlange.
