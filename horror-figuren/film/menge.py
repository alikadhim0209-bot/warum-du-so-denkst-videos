"""Drehbuch "Menge: null" (buecher/kurz-a-menge.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('stimme', 0, 0.45),   # Gang neun. Menge: null.
  ('erz', 0, 0.45),   # Du stehst in Gang neun. Und die Stimme in deinem Ohr sagt, h
  ('erz', 1, 0.45),   # Deine erste Nachtschicht im Versandlager. Das System zählt a
  ('stimme', 1, 0.45),   # Gang acht. Menge: null.
  ('stimme', 2, 0.45),   # Gang sieben. Menge: eins.
  ('du', 0, 0.45),   # Marek? In Gang sieben ist jemand.
  ('marek', 0, 0.45),   # Dann guck nach. Dafür wirst du bezahlt.
  ('erz', 2, 0.45),   # Ganz hinten raschelt es. Du hebst die Lampe.
  ('du', 1, 0.45),   # Eine Ratte. Nur eine Ratte.
  ('marek', 1, 0.45),   # Siehst du. Das Ding zählt jede Maus.
  ('erz', 3, 0.45),   # Aber die Ratte läuft nicht weg. Sie zittert. Und sie sieht g
  ('du', 2, 0.45),   # Marek? Warum zählt es mich nicht mit?
  ('marek', 2, 0.45),   # Deine Weste. Da ist ein Chip drin. Wer eine trägt, den zählt
  ('erz', 4, 0.45),   # Ach so. Du gehst zurück zu deinem Wagen.
  ('stimme', 3, 0.45),   # Gang neun. Menge: null.
  ('du', 3, 0.45),   # Auf meinem Wagen steht Timo. Wer ist das?
  ('marek', 3, 0.45),   # Der hatte die Schicht vor dir. Kam einfach nicht wieder. Hat
  ('erz', 5, 0.45),   # Da verstehst du es. Null heißt nicht, dass hier keiner ist.
  ('erz', 6, 0.45),   # Null heißt: Wer hier ist, trägt eine Weste.
  ('erz', 7, 0.45),   # Etwas hat Timo geholt. Und jetzt trägt es seine.
  ('marek', 4, 0.45),   # Hallo? Ist da noch jemand?
]
EXTRA = {}
FILTER = {"stimme": "highpass=f=300,lowpass=f=3400", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "marek": "highpass=f=300,lowpass=f=3400"}
NACH = 3.0
PRAE = 'menge-'
TEMPO = 1.0
LAUT = {}
