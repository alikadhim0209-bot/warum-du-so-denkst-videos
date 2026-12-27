"""Drehbuch "Mein Mann ruft an. Er liegt neben mir." (buecher/kurz-d-nachtbus.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Sieben nach drei. Dein Mann ruft an.
  ('jan', 0, 0.45),   # Schatz, der letzte Bus hat Verspätung. Schlaf ruhig weiter.
  ('erz', 1, 0.45),   # Du willst lächeln. Aber dein Mann liegt neben dir.
  ('erz', 2, 0.45),   # Mit dem Rücken zu dir. Die Haare sind nass. Er atmet ein. Er
  ('du', 0, 0.45),   # Jan? Wo bist du gerade?
  ('jan', 1, 0.45),   # Haltestelle Talbrücke. Hier ist alles dunkel. Warum flüsters
  ('du', 1, 0.45),   # Weil du neben mir liegst.
  ('jan', 2, 0.45),   # Nina. Steh auf. Ganz langsam. Und mach kein Licht.
  ('erz', 3, 0.45),   # Neben dir hört das Atmen auf.
  ('erz', 4, 0.45),   # Du schließt dich im Bad ein. Unter der Tür siehst du Füße. D
  ('neben', 0, 0.45),   # Schatz? Warum schließt du denn ab?
  ('jan', 3, 0.45),   # Nicht antworten. Das bin ich nicht.
  ('neben', 1, 0.45),   # Mit wem redest du da?
  ('du', 2, 0.45),   # Woher weiß ich, dass du der Echte bist?
  ('jan', 4, 0.45),   # Weißt du nicht. Geh trotzdem. Durchs Fenster. Jetzt.
  ('polizist', 0, 0.45),   # Frau Albers? Es geht um Ihren Mann. Der Nachtbus ist von der
  ('du', 3, 0.45),   # Nein. Er ist doch gerade am Telefon.
  ('polizist', 1, 0.45),   # Es tut mir leid. Das hier haben wir bei ihm gefunden.
  ('jan', 5, 0.45),   # Ich hab's nicht nach Hause geschafft. Aber du.
  ('polizist', 2, 0.45),   # Ist noch jemand in der Wohnung?
  ('erz', 5, 0.45),   # Dann klingelt dein Handy noch mal. Festnetz. Zu Hause.
  ('neben', 2, 0.45),   # Komm wieder ins Bett. Es ist kalt ohne dich.
  ('erz', 6, 0.45),   # Der Tote hat dich gerettet. Der andere hat noch deinen Schlü
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jan": "highpass=f=300,lowpass=f=3400", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "neben": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'nachtbus-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['N2']   # diese Zeilen klingen durch Telefon, Radio oder Lautsprecher
