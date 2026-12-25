"""Drehbuch "Wenn der Regen über dir verstummt" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat. Telefonfilter (highpass=f=300,lowpass=f=3400) nur auf der Seite, die man gerade nicht sieht."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Draußen gießt es. Nur auf deiner Dachluke ist es still.
  ('erz', 1, 0.45),   # Vier Stunden vorher. Du parkst dein Wohnmobil auf einem leer
  ('erz', 2, 0.45),   # Dann trommelt es, genau über deinem Bett. Tock. Tock, tock. 
  ('erz', 3, 0.45),   # Kurz nach drei macht es Klack. Du bist wach.
  ('erz', 4, 0.45),   # Vorn auf der Motorhaube prasselt es. Über dir: nichts.
  ('erz', 5, 0.45),   # Du leuchtest hoch. Wo sonst der Himmel ist, sind Falten. Wei
  ('erz', 6, 0.45),   # Dann blitzt es. Es sind Finger. Dutzende, an einem einzigen 
  ('erz', 7, 0.45),   # Und mittendrin ein Ohr, groß wie ein Teller. Es horcht.
  ('erz', 8, 0.45),   # Zwei Riegel sind schon offen.
  ('erz', 9, 0.45),   # Drei Schritte bis zum Fahrersitz. Du traust dich nicht mal a
  ('krueger', 0, 0.45),   # Ja? Krüger.
  ('du', 0, 0.45),   # Auf meinem Dach liegt was.
  ('krueger', 1, 0.45),   # Bei dem Wetter? Das ist ein Ast.
  ('du', 1, 0.45),   # Der Ast hat Finger.
  ('krueger', 2, 0.45),   # Licht aus. Seit wann liegt es da?
  ('du', 2, 0.45),   # Keine Ahnung. Beim Einschlafen hab ich nur den Regen gehört.
  ('krueger', 3, 0.45),   # Welchen Regen? Es regnet erst seit zehn Minuten.
  ('erz', 10, 0.45),   # Da trommelt es wieder, genau über deinem Bett. Es war nie Re
  ('erz', 11, 0.45),   # Das Ding trommelt dich in den Schlaf. Dann macht es die Luke
  ('erz', 12, 0.45),   # Und das Schlimmste: Du wirst müde.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "krueger": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'dachluke-'
TEMPO = 1.0
LAUT = {}
