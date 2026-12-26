"""Drehbuch "Wenn der Regen über dir verstummt" (DREHBUECHER-3.md). Telefonfilter (highpass=f=300,lowpass=f=3400) nur auf der Seite, die man gerade nicht sieht."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.35),   # Draußen gießt es. Nur auf deiner Dachluke ist es still.
  ('erz', 1, 0.45),   # Vier Stunden vorher. Du parkst dein Wohnmobil auf einem leer
  ('WETTER', None, 0.25),
  ('SCHWARZ', None, 0.0),
  ('erz', 2, 0.05),   # Dann trommelt es, genau über deinem Bett. Tock. Tock, tock. 
  ('EIN', None, 0.05),
  ('KLACK', None, 0.0),
  ('erz', 3, 0.05),   # Kurz nach drei macht es Klack. Du bist wach.
  ('erz', 4, 0.35),   # Vorn auf der Motorhaube prasselt es. Über dir: nichts.
  ('LAMPE', None, 0.1),
  ('erz', 5, 0.05),   # Du leuchtest hoch. Wo sonst der Himmel ist, sind Falten. Wei
  ('erz', 6, 0.4),   # Dann blitzt es. Es sind Finger. Dutzende, an einem einzigen 
  ('erz', 7, 0.35),   # Und mittendrin ein Ohr, groß wie ein Teller. Es horcht.
  ('OHR', None, 0.05),
  ('erz', 8, 0.05),   # Zwei Riegel sind schon offen.
  ('erz', 9, 0.45),   # Drei Schritte bis zum Fahrersitz. Du traust dich nicht mal a
  ('ANRUF', None, 0.0),
  ('krueger', 0, 0.15),   # Ja? Krüger.
  ('du', 0, 0.45),   # Auf meinem Dach liegt was.
  ('krueger', 1, 0.35),   # Bei dem Wetter? Das ist ein Ast.
  ('du', 1, 0.45),   # Der Ast hat Finger.
  ('krueger', 2, 0.45),   # Licht aus. Seit wann liegt es da?
  ('KLICK', None, 0.0),
  ('du', 2, 0.05),   # Keine Ahnung. Beim Einschlafen hab ich nur den Regen gehört.
  ('krueger', 3, 0.4),   # Welchen Regen? Es regnet erst seit zehn Minuten.
  ('STILL', None, 0.0),
  ('TOCK', None, 0.0),
  ('erz', 10, 0.05),   # Da trommelt es wieder, genau über deinem Bett. Es war nie Re
  ('erz', 11, 0.4),   # Das Ding trommelt dich in den Schlaf. Dann macht es die Luke
  ('RIEGEL', None, 0.0),
  ('erz', 12, 0.05),   # Und das Schlimmste: Du wirst müde.
  ('MUEDE', None, 0.0),
  ('SPALT', None, 0.0),   # die Luke geht einen Spalt auf, das Ohr, der Finger auf dem Kissen
]
EXTRA = dict(WETTER=1.75, SCHWARZ=1.5, EIN=1.7, KLACK=1.3, LAMPE=.7, OHR=.9, ANRUF=1.5, KLICK=.8, STILL=2.0, TOCK=2.0, RIEGEL=1.1, MUEDE=1.8, SPALT=5.42)   # stumme Bildstellen in Sekunden
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "krueger": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 2.8
PRAE = 'dachluke-'
TEMPO = 1.0
LAUT = {}
