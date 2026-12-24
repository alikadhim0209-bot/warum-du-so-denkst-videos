"""Drehbuch "Spiel mit" (DREHBUECHER-2.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('frau', 0, 0.45),   # Da bist du ja endlich, Schatz!
  ('du', 0, 0.45),   # Äh. Kennen wir uns?
  ('frau', 1, 0.45),   # Bitte, spiel mit. Der Mann an der Laterne läuft mir seit der
  ('frau', 2, 0.45),   # Nicht hinsehen! Lach. Als hätte ich was Lustiges gesagt.
  ('du', 1, 0.45),   # Ja. Sehr witzig. Ist er weg?
  ('frau', 3, 0.45),   # Nein. Er ist jetzt auf unserer Seite.
  ('du', 2, 0.45),   # Ich rufe die Polizei.
  ('frau', 4, 0.45),   # Nicht hier, das sieht er. Ich wohne gleich da hinten. Komm.
  ('du', 3, 0.45),   # Durch die Gasse? Da ist ja gar kein Licht.
  ('frau', 5, 0.45),   # Dir passiert nichts. Versprochen.
  ('frau', 6, 0.45),   # Lauf!
  ('du', 4, 0.45),   # Wo ist hier das Schloss? Da ist keine Klinke dran.
  ('du', 5, 0.45),   # Und warum bleibt er da draußen stehen?
  ('polizei', 0, 0.45),   # Polizeinotruf. Wo sind Sie?
  ('du', 6, 0.45),   # Moment. Wie heißt die Straße hier?
  ('frau', 7, 0.45),   # Leg auf, Schatz.
  ('du', 7, 0.45),   # Was?
  ('frau', 8, 0.45),   # Er bleibt draußen, damit du drinnen bleibst.
  ('mann', 0, 0.45),   # Zwölf Minuten. Neuer Rekord.
  ('kumpel', 0, 0.45),   # Der hat ihr sogar den Arm hingehalten.
  ('frau', 9, 0.45),   # Nett sind sie alle. Darum klappt es ja.
  ('mann', 1, 0.45),   # Ist er wach?
  ('frau', 10, 0.45),   # Ich seh mal nach.
  ('frau', 11, 0.45),   # Ich weiß, dass du wach bist. Nicht bewegen.
  ('du', 8, 0.45),   # Warum machst du das?
  ('frau', 12, 0.45),   # Weil ich letztes Jahr auch jemandem geholfen habe.
  ('mann', 2, 0.45),   # Und? Schläft er noch?
  ('frau', 13, 0.45),   # Wie ein Baby. Kommt mal beide ganz nah ran.
  ('frau', 14, 0.45),   # Spiel mit.
]
EXTRA = {}
FILTER = {"frau": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizei": "highpass=f=300,lowpass=f=3400", "mann": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kumpel": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'spielmit-'
TEMPO = 1.0
LAUT = {}
