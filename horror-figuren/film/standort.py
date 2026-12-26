"""Drehbuch "Dein Mann teilt seinen Standort" (buecher/kurz-b-standort.md). Pausen und stille Bildstellen (EXTRA) nach dem Bild gesetzt."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.75),            # zwei Pulse im Schwarz, dann das Handy
  ('erz', 1, 0.30),
  ('kommissarin', 0, 0.45),
  ('du', 0, 0.45),
  ('erz', 2, 0.75),            # Spiegelbild im Fenster bleibt einen Moment stehen
  ('erz', 3, 0.45),
  ('du', 1, 0.45),
  ('STEG', None, 0.25),        # sie geht auf den Steg
  ('erz', 4, 0.0),
  ('erz', 5, 0.40),
  ('LICHT', None, 0.10),       # Lichtkegel von hinten, ihr Schatten auf dem Wasser
  ('kommissarin', 1, 0.0),
  ('SCHRITTE', None, 0.10),    # drei Schritte naeher
  ('kommissarin', 2, 0.0),
  ('du', 2, 0.35),
  ('KOPF', None, 0.05),        # langsames Kopfschuetteln
  ('kommissarin', 3, 0.0),
  ('du', 3, 0.03),             # faellt ihr ins Wort
  ('STILL', None, 0.0),        # zwei Sekunden nichts
  ('BAND', None, 0.0),         # Licht: Handgelenk, Boot, Wasser
  ('erz', 6, 0.0),
  ('VIBR', None, 0.25),
  ('erz', 7, 0.0),
  ('LAMPE', None, 0.15),       # Licht rutscht an ihrem Gesicht vorbei nach oben
  ('kommissarin', 4, 0.0),
  ('HOLGER', None, 0.35),      # er steht da, Mund geht auf, Wasser laeuft ab
  ('holger', 0, 0.0),
  ('STARR', None, 0.10),
  ('erz', 8, 0.0),
  ('BAUCH', None, 0.05),       # in das Licht in seinem Bauch hinein
  ('SEIL', None, 0.0),         # ihr Blick faellt auf ihr eigenes Handgelenk: dieselbe Leine, ihr Knoten, das andere Ende in seiner Hand
]
EXTRA = {'STEG': 1.9, 'LICHT': 1.25, 'SCHRITTE': 1.9, 'KOPF': .75, 'STILL': 2.25, 'BAND': 2.3, 'VIBR': .95, 'LAMPE': .95, 'HOLGER': 3.2, 'STARR': 1.1, 'BAUCH': 1.0, 'SEIL': 5.0}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kommissarin": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "holger": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'standort-'
TEMPO = 1.0
LAUT = {}
