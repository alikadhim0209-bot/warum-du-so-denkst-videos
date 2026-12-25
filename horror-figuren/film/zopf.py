"""Drehbuch "Frisch geflochten" (DREHBUECHER-3.md). """
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.32),   # Du lebst allein, aber nachts flicht dir jemand die Haare.
  ('erz', 1, 0.45),   # Am Montag ist es ein krummer Zopf. Du hast wohl unruhig gesc
  ('erz', 2, 0.5),   # Am Dienstag sind es zwei, der Scheitel wie mit dem Lineal ge
  ('erz', 3, 0.5),   # Am Mittwoch hängt die Kette noch. Aber im Haargummi steckt e
  ('stimme', 0, 1.15),   # Bitte ein anderes Shampoo. Das brennt.
  ('stimme', 1, 1.0),   # Schlaf auf dem Bauch.
  ('stimme', 2, 1.3),   # Und dreh dich nicht immer so schnell um.
  ('erz', 4, 1.35),   # Unter dem Bett liegt nur Staub. In dieser Nacht läuft dein H
  ('erz', 5, 0.6),   # Drei Uhr zwölf. Du setzt dich auf, die Augen zu. Und deine e
  ('FLICHT', 0, 0.0),   # Nachtaufnahme: die Ellbogen arbeiten
  ('frau', 0, 0.45),   # Ich bin das selbst! Ich schlafwandle nur!
  ('mareike', 0, 0.4),   # Oh Mann. Und du summst sogar dabei.
  ('frau', 1, 0.95),   # Mein Mund ist doch zu.
  ('mareike', 1, 0.5),   # Dann mach das Video aus. Ich hör es immer noch.
  ('frau', 2, 0.95),   # Es ist aus.
  ('SUMMT', 0, 0.0),   # Display schwarz, das Summen geht weiter, naeher
  ('erz', 6, 0.25),   # Das Summen ist hinter dir. Du fährst herum. Niemand.
  ('LEER', 0, 0.0),   # leere Kueche, das Summen bricht ab
  ('stimme', 3, 0.35),   # Nicht so schnell. Mir wird schlecht.
  ('erz', 7, 0.6),   # Im Bad drehst du die Spiegeltüren, bis du dich von hinten si
  ('STILL', 0, 0.0),   # Stille, der Haarvorhang beult sich
  ('stimme', 4, 0.3),   # Nicht doch. Jetzt seh ich nichts.
  ('erz', 8, 0.35),   # Sie hat nie dich frisiert. Sie hält sich nur die Haare aus d
  ('SCHAU', 0, 0.0),   # Gesicht offen, Augen finden die Kamera
  ('SCHWARZ', 0, 0.0),
  ('erz', 9, 0.45),   # Am Freitag sitzen die Zöpfe wieder perfekt.
  ('STILL2', 0, 0.0),   # Kamera an den Zoepfen herunter
  ('erz', 10, 0.1),   # Nur diesmal vorn.
  ('GESICHT', 0, 0.15),   # Spiegel wird hell, die Kamera faehrt nah heran
  ('wesen', 0, 0.0),   # Ab heute bin ich das Gesicht.
  ('wesen', 1, 0.62),   # Und du bist der Hinterkopf.   (zurueck auf das zugeflochtene Gesicht)
  ('ZURUECK', 0, 0.0),   # Kamera zurueck auf das erste Bild
]
EXTRA = {'FLICHT': 1.1, 'SUMMT': 1.0, 'LEER': .5, 'STILL': 1.1, 'SCHAU': 2.0, 'SCHWARZ': .5, 'STILL2': 1.1, 'GESICHT': 1.75, 'ZURUECK': .9}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "stimme": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "frau": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mareike": "highpass=f=300,lowpass=f=3400", "wesen": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
DATEI = {'wesen': 'stimmeschluss'}
PRAE = 'zopf-'
TEMPO = 1.0
LAUT = {}
