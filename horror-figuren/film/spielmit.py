"""Drehbuch "Spiel mit" (DREHBUECHER-2.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) nach Schnitt."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('frau', 0, 0.75),   # Da bist du ja endlich, Schatz!
  ('EINHAKEN', 0, 0),
  ('du', 0, 0.1),   # Äh. Kennen wir uns?
  ('frau', 1, 0.4),   # Bitte, spiel mit. Der Mann an der Laterne läuft mir seit der
  ('LATERNE', 0, 0),
  ('frau', 2, 0.1),   # Nicht hinsehen! Lach. Als hätte ich was Lustiges gesagt.
  ('du', 1, 0.4),   # Ja. Sehr witzig. Ist er weg?
  ('GEHEN', 0, 0),
  ('SPIEGEL', 0, 0),
  ('frau', 3, 0.1),   # Nein. Er ist jetzt auf unserer Seite.
  ('du', 2, 0.35),   # Ich rufe die Polizei.
  ('RUNTER', 0, 0),
  ('frau', 4, 0.05),   # Nicht hier, das sieht er. Ich wohne gleich da hinten. Komm.
  ('GASSE', 0, 0),
  ('du', 3, 0.05),   # Durch die Gasse? Da ist ja gar kein Licht.
  ('frau', 5, 0.35),   # Dir passiert nichts. Versprochen.
  ('SCHRITTE', 0, 0),
  ('frau', 6, 0.05),   # Lauf!
  ('RENNEN', 0, 0),
  ('TUER', 0, 0),
  ('TASTEN', 0, 0),
  ('du', 4, 0.05),   # Wo ist hier das Schloss? Da ist keine Klinke dran.
  ('GITTER', 0, 0),
  ('du', 5, 0.2),   # Und warum bleibt er da draußen stehen?
  ('WAEHLEN', 0, 0),
  ('FREI', 0, 0),
  ('polizei', 0, 0.1),   # Polizeinotruf. Wo sind Sie?
  ('du', 6, 0.3),   # Moment. Wie heißt die Straße hier?
  ('RUHIG', 0, 0),
  ('frau', 7, 0.1),   # Leg auf, Schatz.
  ('du', 7, 0.35),   # Was?
  ('frau', 8, 0.5),   # Er bleibt draußen, damit du drinnen bleibst.
  ('SCHATTEN', 0, 0),
  ('SCHWARZ', 0, 0),
  ('KARTE', 0, 0),
  ('LIDER', 0, 0),
  ('mann', 0, 0.1),   # Zwölf Minuten. Neuer Rekord.
  ('kumpel', 0, 0.4),   # Der hat ihr sogar den Arm hingehalten.
  ('frau', 9, 0.4),   # Nett sind sie alle. Darum klappt es ja.
  ('mann', 1, 0.7),   # Ist er wach?
  ('frau', 10, 0.4),   # Ich seh mal nach.
  ('KOMMT', 0, 0),
  ('frau', 11, 0.3),   # Ich weiß, dass du wach bist. Nicht bewegen.
  ('du', 8, 0.4),   # Warum machst du das?
  ('AERMEL', 0, 0),
  ('frau', 12, 0.1),   # Weil ich letztes Jahr auch jemandem geholfen habe.
  ('KNACK', 0, 0),
  ('SCHLUESSEL', 0, 0),
  ('mann', 2, 0.15),   # Und? Schläft er noch?
  ('frau', 13, 0.5),   # Wie ein Baby. Kommt mal beide ganz nah ran.
  ('KOMMEN', 0, 0),
  ('frau', 14, 0.2),   # Spiel mit.
]
EXTRA = {'EINHAKEN': 1.1, 'LATERNE': 1.5, 'GEHEN': 1.7, 'SPIEGEL': 1.9, 'RUNTER': 0.8, 'GASSE': 1.7, 'SCHRITTE': 2.5, 'RENNEN': 2.6, 'TUER': 1.5, 'TASTEN': 2.3, 'GITTER': 2.4, 'WAEHLEN': 2.7, 'FREI': 2.1, 'RUHIG': 1.7, 'SCHATTEN': 1.5, 'SCHWARZ': 1.0, 'KARTE': 2.0, 'LIDER': 3.0, 'KOMMT': 2.6, 'AERMEL': 1.9, 'KNACK': 1.9, 'SCHLUESSEL': 2.0, 'KOMMEN': 2.2}   # stille Bildstellen, Laenge in Sekunden
FILTER = {"frau": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizei": "highpass=f=300,lowpass=f=3400", "mann": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kumpel": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'spielmit-'
TEMPO = 1.0
LAUT = {}
