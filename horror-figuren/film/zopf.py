"""Drehbuch "Frisch geflochten" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Du lebst allein, aber nachts flicht dir jemand die Haare.
  ('erz', 1, 0.45),   # Am Montag ist es ein krummer Zopf. Du hast wohl unruhig gesc
  ('erz', 2, 0.45),   # Am Dienstag sind es zwei, der Scheitel wie mit dem Lineal ge
  ('erz', 3, 0.45),   # Am Mittwoch hängt die Kette noch. Aber im Haargummi steckt e
  ('stimme', 0, 0.45),   # Bitte ein anderes Shampoo. Das brennt.
  ('stimme', 1, 0.45),   # Schlaf auf dem Bauch.
  ('stimme', 2, 0.45),   # Und dreh dich nicht immer so schnell um.
  ('erz', 4, 0.45),   # Unter dem Bett liegt nur Staub. In dieser Nacht läuft dein H
  ('erz', 5, 0.45),   # Drei Uhr zwölf. Du setzt dich auf, die Augen zu. Und deine e
  ('frau', 0, 0.45),   # Ich bin das selbst! Ich schlafwandle nur!
  ('mareike', 0, 0.45),   # Oh Mann. Und du summst sogar dabei.
  ('frau', 1, 0.45),   # Mein Mund ist doch zu.
  ('mareike', 1, 0.45),   # Dann mach das Video aus. Ich hör es immer noch.
  ('frau', 2, 0.45),   # Es ist aus.
  ('erz', 6, 0.45),   # Das Summen ist hinter dir. Du fährst herum. Niemand.
  ('stimme', 3, 0.45),   # Nicht so schnell. Mir wird schlecht.
  ('erz', 7, 0.45),   # Im Bad drehst du die Spiegeltüren, bis du dich von hinten si
  ('stimme', 4, 0.45),   # Nicht doch. Jetzt seh ich nichts.
  ('erz', 8, 0.45),   # Sie hat nie dich frisiert. Sie hält sich nur die Haare aus d
  ('erz', 9, 0.45),   # Am Freitag sitzen die Zöpfe wieder perfekt.
  ('erz', 10, 0.45),   # Nur diesmal vorn.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "stimme": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "frau": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mareike": "highpass=f=300,lowpass=f=3400"}
NACH = 3.0
PRAE = 'zopf-'
TEMPO = 1.0
LAUT = {}
