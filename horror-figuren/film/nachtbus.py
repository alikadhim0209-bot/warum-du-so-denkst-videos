"""Drehbuch "Um 3 Uhr ruft mein Mann an. Er liegt neben mir." (buecher/kurz-d-nachtbus.md). Pausen und stumme Bildstellen gesetzt; Einstellungsliste: pruefung/nachtbus-plan.md"""
# (Sprecher oder Bildstelle, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.25),   # Sieben nach drei. Dein Mann ruft an.
  ('jan', 0, 0.55),   # Schatz, der letzte Bus hat Verspätung. Schlaf ruhig weiter.
  ('erz', 1, 0.35),   # Du willst lächeln. Aber dein Mann liegt neben dir.
  ('erz', 2, 0.35),   # Mit dem Rücken zu dir. Die Haare sind nass. Er atmet ein ...
  ('spur', 0, 0.10),  # nasse Spur mit Schilf von der Haustür bis zum Bett, sein Schlüssel steckt noch
  ('du', 0, 0.20),    # Jan? Wo bist du gerade?
  ('jan', 1, 0.40),   # Haltestelle Talbrücke. Hier ist alles dunkel. Warum flüsterst du?
  ('du', 1, 0.45),    # Weil du neben mir liegst.
  ('stille', 0, 0.0), # drei Sekunden nur Uhr und Atmen
  ('jan', 2, 0.0),    # Nina. Steh auf. Ganz langsam. Und mach kein Licht.
  ('erz', 3, 0.45),   # Neben dir hört das Atmen auf.
  ('sitzt', 0, 0.35), # sie schleicht zur Tür, dreht sich um: er sitzt aufrecht (1. Schreck)
  ('erz', 4, 0.10),   # Du schließt dich im Bad ein. Unter der Tür siehst du Füße. Die Fersen zeigen zu dir.
  ('neben', 0, 0.55), # Schatz? Warum schließt du denn ab?
  ('jan', 3, 0.30),   # Nicht antworten. Das bin ich nicht.
  ('neben', 1, 0.55), # Mit wem redest du da?
  ('du', 2, 0.55),    # Woher weiß ich, dass du der Echte bist?
  ('jan', 4, 0.40),   # Weißt du nicht. Geh trotzdem. Durchs Fenster. Jetzt.
  ('holz', 0, 0.10),  # das Türblatt wölbt sich, ein Gesicht drückt sich hindurch (2. Schreck)
  ('fenster', 0, 0.0),# aus dem Badfenster ins nasse Gras
  ('lauf', 0, 0.0),   # Sprint, der Streifenwagen kommt
  ('polizist', 0, 0.15), # Frau Albers? Es geht um Ihren Mann ...
  ('du', 3, 0.40),    # Nein. Er ist doch gerade am Telefon.
  ('polizist', 1, 0.40), # Es tut mir leid. Das hier haben wir bei ihm gefunden.
  ('jan', 5, 0.55),   # Ich hab's nicht nach Hause geschafft. Aber du.
  ('klick', 0, 0.0),  # Klick, Anzeige dunkel, eine Träne
  ('licht', 0, 0.0),  # im Schlafzimmer geht das Licht an
  ('polizist', 2, 0.0), # Ist noch jemand in der Wohnung?
  ('erz', 5, 0.35),   # Dann klingelt dein Handy noch mal. Festnetz. Zu Hause.
  ('neben', 2, 0.40), # Komm wieder ins Bett. Es ist kalt ohne dich.
  ('dreht', 0, 0.0),  # Stille, dann dreht sich der Kopf ganz herum, er winkt (3. Schreck)
  ('erz', 6, 0.20),   # Der Tote hat dich gerettet. Der andere hat noch deinen Schlüssel.
  ('schluss', 0, 0.10), # Schlüsselbund am nassen Finger, Licht aus, Tür auf, der stärkste Schreck
]
EXTRA = {'spur': 2.6, 'stille': 2.9, 'sitzt': 3.1, 'holz': 2.5, 'fenster': 2.5, 'lauf': 2.9, 'klick': 1.5, 'licht': 1.0, 'dreht': 3.0, 'schluss': 5.4}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jan": "highpass=f=300,lowpass=f=3400", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "neben": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 0.25
PRAE = 'nachtbus-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['N2']   # diese Zeilen klingen durch Telefon, Radio oder Lautsprecher
