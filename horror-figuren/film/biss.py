"""Drehbuch "Biss oder Schnitt?" (Kanal Was waehlst du?, Folge 1, neue Fassung). Text und Fortsetzungen: biss-oder-schnitt-texte.md"""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('START', 0, 0),
  ('harms', 0, 0.0),      # Kurz vorm Abi, und keiner weiss es?
  ('levin', 0, -0.10),    # Ich auch nicht.
  ('TUER', 0, -0.32),     # hintere Tuer fliegt auf, Hausmeister rennt herein, prallt an den Tisch, packt Enno
  ('enno', 0, 0.0),       # Biss. Ah! Der hat mich gebissen!
  ('WEG', 0, -0.25),      # er will wieder zubeissen, Levin schlaegt ihn mit dem Stuhl nieder
  ('harms', 1, 0.0),      # Raus hier! Alle raus!
  ('RAUS', 0, 0.0),
  ('romy', 0, 0.0),       # Enno? Was ist mit deinem Arm?
  ('enno', 1, 0.30),      # Mir ist so kalt.
  ('WANDEL', 0, 0.0),
  ('ZIEH', 0, 0.0),       # der Hausmeister richtet sich auf, Levin reisst Romy weg, beide rennen
  ('TUERZU', 0, 0.0),     # Harms zieht die Tuer zu und wird gebissen
  ('FLUCHT', 0, 0.0),
  ('levin', 1, 0.0),      # Der hat ihn gebissen! ...
  ('romy', 1, 0.30),      # Und er wollte das nicht ...
  ('harms', 2, 0.25),     # Ganz ruhig. Eins, zwei ...
  ('TROPF', 0, -0.25),
  ('romy', 2, 0.0),       # Herr Harms? Ihr Arm.
  ('harms', 3, 0.30),     # Das ist nichts. Nur ein Kratzer.
  ('HARMS', 0, 0.0),
  ('levin', 2, 0.0),      # Lauf!
  ('FLUCHT2', 0, 0.0),
  ('levin', 3, 0.0),      # Er war gebissen! Und er hat nichts gesagt!
  ('TUER13', 0, 0.0),
  ('levin', 4, 0.0),      # Da sind noch welche! Hallo?
  ('romy', 3, 0.35),      # Leise. Guck auf ihre Arme.
  ('KLASSE', 0, 0.0),
  ('levin', 5, 0.0),      # Ich bin neunzehn ...
  ('KOEPFE', 0, 0.0),
  ('levin', 6, 0.0),      # Geh rein! Ich halte sie auf!
  ('SCHEIBE', 0, 0.0),    # stemmt sich dagegen, dann bricht die Scheibe
  ('levin', 7, 0.0),      # Ah!
  ('SPLITTER', 0, 0.0),
  ('romy', 4, 0.0),       # Levin! Komm jetzt!
  ('KOMMT', 0, 0.0),
  ('levin', 8, 0.0),      # Romy? Warum guckst du so?
  ('BLUT', 0, 0.0),
  ('romy', 5, 0.0),       # Du blutest. Haben sie dich gebissen?
  ('levin', 9, 0.20),     # Nein. Nein, das war die Scheibe! ...
  ('levin', 10, 0.25),    # Bitte. Mach die Tuer nicht zu.
  ('NAEHER', 0, 0.0),
  ('romy', 6, 0.0),       # Was soll ich tun? A ... B ...
  ('romy', 7, 0.30),      # Schreib A oder B! Schnell!
  ('WAHL', 0, 0.0),
]
EXTRA = {'START': .03, 'TUER': 2.35, 'WEG': 3.15, 'RAUS': 2.3, 'WANDEL': 4.4, 'ZIEH': 3.3, 'TUERZU': 4.2, 'FLUCHT': 2.7, 'TROPF': 1.7, 'HARMS': 3.8, 'FLUCHT2': 1.9, 'TUER13': 1.3, 'KLASSE': 3.4, 'KOEPFE': 2.6, 'SCHEIBE': 1.2, 'SPLITTER': 1.7, 'KOMMT': 2.4, 'BLUT': 2.4, 'NAEHER': 2.4, 'WAHL': 6.5}
FILTER = {n: "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2" for n in ('harms', 'romy', 'levin', 'enno')}
NACH = .06   # kein Schwarz am Ende
PRAE = 'biss-'
TEMPO = 1.0
LAUT = {'E0': 1.05, 'L0': .72, 'L7': .95}
