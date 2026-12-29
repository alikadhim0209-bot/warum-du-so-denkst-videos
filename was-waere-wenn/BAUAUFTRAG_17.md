# Bauauftrag Folge 17 (Teile F und G)

Titel für Meldungen: „Was wäre, wenn deine LAUNE das WETTER macht?“ (Ali.clips, lang). Ordner `ep17-wetter`, Übergabe `uebergabe/ep17`. Teil F: Kapitel 01 bis 06, Teil G: 07 bis 12.

**Es gilt `BAUAUFTRAG_16.md` ganz** (Ablauf, Checkliste, Regeln, Melden), mit `<ep>` = `ep17-wetter` und `<NN>` = 17. Abweichend und zusätzlich gilt das hier.

## Zwei Runden
**Runde 1, jetzt: Entwurf.** Die Stimmen in `timeline.json` sind Platzhalter. Darum gilt der Abschnitt „Entwurfsrunde“ aus `BAUAUFTRAG.md`: kein `--final`, Kapitelvideo mit `--crf 28`, alles an Zeile und Wort gehängt, 25 Prozent Reserve in jeder Fahrt, **Dehnprobe** je Kapitel (12 Prozent länger, 8 Prozent kürzer), Fahrtenbefehle in `uebergabe/ep17/final_<teil>.txt`. **Entwürfe nicht ins Repository**, nur Code und je Kapitel ein kleiner Bogen (JPG unter 400 KB): Das Repository ist fast voll.
**Fertig bis 2. Januar abends.** Wird es knapp, früh melden statt schludern. Danach Turn beenden, die Leitung meldet sich mit den echten Stimmen.
**Entwurf mit 30 Bildern immer mit `LEBEN=1`:** `V2=1 LEBEN=1 BILDRATE=30 node engine/render.js <folge> --ch <kapitel> --crf 28 --audio /ohne-ton.wav --out <datei>`. Ohne `LEBEN=1` lässt der Motor bei 30 Bildern Tränen, Finger, Griffe und den Mund je Laut weg; Standbilder und der Endlauf mit 60 zeigen sie.
**Runde 2:** echte Zeiten einsetzen, nachsetzen, Endrechnung mit 60 Bildern je Sekunde.

## Reihenfolge
1. **F:** `cast.js` (Pommes zuerst), `shots3d/_h.js` (`laune`, `wolke`, `pommes`, Schirm, Postkarte). **G:** Kulisse `e17_garten`, dann `e17_stadt`, dann Feuer. Früh pushen, sich gegenseitig direkt melden. Danach sind Figuren, Helfer und Maße fest.
2. F baut Küche und Freibad, G Festwiese.
3. Erstes Kapitel ganz als Entwurf, Bogen an die Leitung, dann der Rest.

**Vorhandenes umbauen:** Haus `e14_haus`, `e9_garten` · Küche `e7_kueche`, `e14_kueche` · Festwiese `e9_festwiese` · Ortsschild `ortsschild.py` · Becken `e5_hallenbad` (nach draußen versetzen) · Klasse `e14_klasse` · Zimmer `e6_zimmer` · Zahnarzt `e11_zahnarzt` · Fußball `e8_sportplatz` · Stadt `e15_stadt`. **DU** ist `du10.83` aus Folge 16. Regen, Blitz, Sturm: `ep11-tuerklinke/shots3d/_teil_c_sturm.js` (`W.regen`, `W.blitz`). Hund zum Umbauen: `e7_hund` in `ep07-zeitung/shots3d/_e7.js` (Pommes muss deutlich anders und liebenswerter aussehen).

## Machart ab dieser Folge
- **Jede Einstellung hat genau eine klare Kamerafahrt:** heran, mit, von oben herab oder herum. Weich anfangen, weich aufhören, nie gleichmäßig wie eine Maschine.
- **Die Größe wechselt jedes Mal:** weit, nah, von oben, tief am Boden. Tief am Boden bei allem Schweren, ganz nah auf das kleine Ding, an dem alles hängt (Socke, Schuh, Tropfen).
- **Figuren sitzen in der Welt:** Schatten auf Boden und Dingen, mal hinter und mal vor Gegenständen, feiner heller Rand gegen den Hintergrund, hinten leicht unscharf.
- **Körper holt aus, übertreibt, schwingt nach.** Schweres wiegt. Teilchen bei jedem Kontakt.
- **Alle 3 bis 4 Sekunden ein deutliches Geräusch genau auf dem Bild.** Schwere Dinge in drei Schichten: tiefer Schlag, Material, kleine Teile danach.
- **Einschlag** (07, Blitz): Kamera wackelt kurz und klingt aus, danach 4 s stehen lassen, nicht wegschneiden.
- Nicht zu schnell schneiden. Man muss jedes Bild verstehen. Kapitel 10 hat die längsten Einstellungen.
- Die Hauptfigur bleibt von Schnitt zu Schnitt möglichst an derselben Stelle im Bild.

## Häufige Fehler aus Folge 16, gleich vermeiden
- Doppelte Arme und abgeschnittene Haare wurden erst im fertigen Kapitel gesehen: **jede Einstellung vor dem Rechnen einmal groß ansehen.**
- Figuren an einer Überblendung flackern: Figuren nie daran koppeln, Schnitte Bild für Bild ansehen.
- Arm liegt über dem Gesicht: `armhinten`. Lange Rechnungen mit `setsid` lösen.
- `S([z, 'Sie'])` trifft auch kleines „sie“.
- **Raumklang** immer als `k.sfx('raum', 0, vol, { was: 'r_garten', dauer: k.d })`, nie als einzelnes Geräusch `r_garten`. Muster: `ep16-stufen/shots3d/`, Kapitel von Teil G.
- Schilder, Kalender und Zahlen zuerst gegen das Skript prüfen.

## Klänge
Vorhanden in `klang.json`: `donner` `r_sturm` `r_sturmwind` `r_regen` `r_garten` `r_menge` `r_klasse` `r_wohnung` `r_nacht` `r_stadt` `zisch` `tropfen` `platsch` `briefschlitz` `kreide` `klingel` `pfeife` `bus_tuer` `klatsch` `lachen` `schublade` `schlucken` `schnueffeln` `stoehnen` `schritte_gras` `papier` `stift` `flap` `wusch` `herz` `hall_schlag` `sirene_kurz` `wasserstrahl` und die Musik `m_…`.
**Die Leitung ergänzt**, bitte schon mit diesen Namen einsetzen: `riser` `einschlag` `feuer_klein` `feuer_gross` `frosch` `ente` `hund_seufzt` `hund_rute` `wolke_knurrt` `schirm_auf` `schirm_zu` `tonne_hohl` `tropfen_schirm` `regen_schirm` `kapelle` `zwiebel`.

## Nicht verhandelbar
- Pommes sieht man nie tot, nie ein offenes Grab. Das Feuer berührt nur Gras, Stroh und Zaun.
- Vor Kapitel 10 verrät kein Bild, dass DU es weiß. **Beim zweiten Ansehen** sieht man es: ein Blick zum Fenster, ein Schlucken, ein Lachen, das einen Moment zu spät kommt.
- Keine Denkblasen, keine sichtbaren Gedanken.
