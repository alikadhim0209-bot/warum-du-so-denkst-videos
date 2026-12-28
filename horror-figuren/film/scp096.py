"""Drehbuch "SCP-096, der Scheue" (buecher/kurz-f-scp096.md). Vorlage SCP-096 von Dr Dan, CC BY-SA 3.0."""
R, F = 'ronja', 'flo'
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  (R, 0, .35), (F, 0, .30), (R, 1, .30), (F, 1, .25),
  (R, 2, .30), (R, 3, .55), (F, 2, .20),
  ('bild', 0, .0), (R, 4, .10),        # bild: Stille, Klack, scharf, SCHRECK 1
  ('schrei', 0, .10), (F, 3, .0), (R, 5, .30),   # schrei: ab hier schreit es im Telefon
  ('fenster', 0, .10), (R, 6, .0),     # Fenster auf, Tal, Stille, genau 12 s nach "schrei" kommt der Schrei an: SCHRECK 2
  (F, 4, .30), (R, 7, .30), (F, 5, .40), (R, 8, .55), (F, 6, .30), (R, 9, .75),
  (F, 7, .55), (R, 10, .35), (F, 8, .30), ('lauf', 0, .10), (R, 11, .0), (F, 9, .15),
  ('riegel', 0, .10), (R, 12, .10), ('kratz', 0, .15), (R, 13, .10), ('blick', 0, .10), (R, 14, .0),
  ('bruch', 0, .0),                    # SCHRECK 3, dann leere Huette
  (F, 10, .0), ('sitzt', 0, .20), (F, 11, .0), ('gesehen', 0, .10), (F, 12, .0), ('schluss', 0, .15)]
EXTRA = dict(bild=2.5, schrei=.9, fenster=6.9, lauf=2.0, riegel=2.2, kratz=3.4, blick=2.6, bruch=10.2, sitzt=1.8, gesehen=1.7, schluss=6.6)
FILTER = {R: 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', F: 'highpass=f=80'}
TELEFON = {f'F{i}' for i in range(13)}   # Flo ist nur im Handy zu hoeren
NACH = 0.0
PRAE = 'scp096-'
TEMPO = 1.0
FPS = 30
LAUT = {}
