"""Drehbuch "Menge: null" (buecher/kurz-a-menge.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('START', 0, 0),        # Gang neun, die Ratte laeuft hinaus, die Anzeige springt um
  ('stimme', 0, 0.12),    # Gang neun. Menge: null.
  ('GESTE', 0, 0.05),     # er sieht sich um, tippt sich auf die Brust
  ('erz', 0, 0.0),        # Du stehst in Gang neun ...
  ('erz', 1, 0.45),       # Deine erste Nachtschicht ...
  ('stimme', 1, 0.55),    # Gang acht. Menge: null.
  ('stimme', 2, 1.0),     # Gang sieben. Menge: eins.
  ('BLINKT', 0, 0.0),
  ('du', 0, 0.25),        # Marek? In Gang sieben ist jemand.
  ('marek', 0, 0.40),     # Dann guck nach.
  ('erz', 2, 0.55),       # Ganz hinten raschelt es. Du hebst die Lampe.
  ('FUND', 0, 0.0),
  ('du', 1, 0.0),         # Eine Ratte. Nur eine Ratte.
  ('marek', 1, 0.30),     # Siehst du. Das Ding zaehlt jede Maus.
  ('erz', 3, 0.45),       # Aber die Ratte laeuft nicht weg.
  ('HANDGELENK', 0, 0.35),
  ('du', 2, 0.0),         # Marek? Warum zaehlt es mich nicht mit?
  ('marek', 2, 0.35),     # Deine Weste ...
  ('ATEM', 0, 0.05),      # er atmet aus, lacht ueber sich
  ('erz', 4, 0.0),        # Ach so. Du gehst zurueck zu deinem Wagen.
  ('stimme', 3, 0.75),    # Gang neun. Menge: null.
  ('GRIFF', 0, 0.10),
  ('du', 3, 0.0),         # Auf meinem Wagen steht Timo.
  ('marek', 3, 0.35),     # Der hatte die Schicht vor dir ...
  ('STILL', 0, 0.10),     # zwei Sekunden ohne jeden Ton
  ('erz', 5, 0.0),        # Da verstehst du es. Null heisst nicht, dass hier keiner ist.
  ('erz', 6, 0.35),       # Null heisst: Wer hier ist, traegt eine Weste.
  ('erz', 7, 0.55),       # Etwas hat Timo geholt. Und jetzt traegt es seine.
  ('FALTEN', 0, 0.15),    # Deckel, Rumpf, Gesicht
  ('DUNKEL', 0, 0.0),
  ('marek', 4, 0.0),      # Hallo? Ist da noch jemand?
]
EXTRA = {'START': 1.0, 'GESTE': 1.3, 'BLINKT': .55, 'FUND': 1.158, 'HANDGELENK': 1.0, 'ATEM': 1.1, 'GRIFF': .5, 'STILL': 2.0, 'FALTEN': 8.4, 'DUNKEL': 1.1}
FILTER = {"stimme": "highpass=f=300,lowpass=f=3400", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "marek": "highpass=f=300,lowpass=f=3400"}
NACH = 3.4
PRAE = 'menge-'
TEMPO = 1.0
LAUT = {}
