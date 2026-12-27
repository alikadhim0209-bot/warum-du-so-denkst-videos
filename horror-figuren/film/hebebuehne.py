"""Drehbuch "Er wollte nicht aussteigen" (buecher/kurz-a-hebebuehne.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('mann', 0, 0.45),   # Hilfe. Ich liege im Kofferraum.
  ('erz', 0, 0.45),   # Du stehst unter dem Auto. Und der Fahrer sitzt noch drin.
  ('erz', 1, 0.45),   # Zehn Minuten vorher. Mitternacht. Nur bei dir brennt noch Li
  ('fahrer', 0, 0.45),   # Der Auspuff schleift. Kann ich sitzen bleiben?
  ('du', 0, 0.45),   # Klar. Haben Sie Radio gehört? Die suchen einen. Der fährt pe
  ('fahrer', 1, 0.45),   # Ja. Hab ich gehört.
  ('erz', 2, 0.45),   # Er füllt den Auftragszettel aus. Seine Hand zittert.
  ('fahrer', 2, 0.45),   # Lesen Sie das. Bitte. Jetzt gleich.
  ('du', 1, 0.45),   # Papierkram mach ich hinterher.
  ('erz', 3, 0.45),   # Du hängst den Zettel ans Brett und fährst den Wagen hoch. Da
  ('mann', 1, 0.45),   # Er bringt mich um. Machen Sie auf. Leise.
  ('fahrer', 3, 0.45),   # Mit wem reden Sie da unten?
  ('du', 2, 0.45),   # Mit dem Auspuff.
  ('erz', 4, 0.45),   # Du lässt den Wagen runter und gehst zum Kofferraum. Er steig
  ('fahrer', 4, 0.45),   # Nein! Zulassen! Der Zettel!
  ('mann', 2, 0.45),   # Danke. Sie sind ein guter Mensch.
  ('erz', 5, 0.45),   # Er weint nicht. Er sieht nur nach, ob das Tor zu ist. Dann n
  ('mann', 3, 0.45),   # Kofferraum zulassen. Polizei rufen. Er hört jedes Wort.
  ('mann', 4, 0.45),   # Das stimmt.
  ('erz', 6, 0.45),   # Das ist der Anhalter aus dem Radio. Der Fahrer hat ihn einge
  ('mann', 5, 0.45),   # Kommen Sie. Da drin ist mehr Platz, als man denkt.
]
EXTRA = {}
FILTER = {"mann": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "fahrer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'hebebuehne-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
