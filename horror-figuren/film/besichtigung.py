"""Drehbuch "Die Besichtigung" (DREHBUECHER.md, besichtigung). Wortlaut unveraendert, Zeilen an Satzgrenzen geschnitten ("pause]" in stimme/besichtigung-*.json). EXTRA = Bildstellen ohne Stimme."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('TUER', 0, 0),             # Treppenhaus, die Tuer geht auf
  ('vermieterin', 0, .10),    # Kommen Sie rein!
  ('vermieterin', 1, .30),    # Die Schuhe koennen Sie anlassen.
  ('GANG', 0, .05),           # beide gehen durch den Flur ins Zimmer, Schritte im Staub
  ('daniel', 0, .10),         # Drei Zimmer fuer vierhundert Euro.
  ('daniel', 1, .30),         # Wo ist der Haken?
  ('vermieterin', 2, .40),    # Kein Haken.
  ('vermieterin', 3, .35),    # Ich suche nur jemanden, der bleibt.
  ('MANN', 0, .10),           # der stille Mann am Fenster
  ('daniel', 2, .10),         # Auch zur Besichtigung?
  ('SCHUETTELT', 0, .10),     # er schuettelt langsam den Kopf
  ('daniel', 3, .10),         # Aha. Gespraechig.
  ('vermieterin', 4, .45),    # Das Bad ist neu. Und die Waende sind dick.
  ('vermieterin', 5, .35),    # Hier hoert Sie niemand.
  ('SCHEIBE', 0, .10),        # Fensterscheibe: Daniel und Vermieterin spiegeln sich, der Mann nicht
  ('daniel', 4, .10),         # Klingt gut. Ich nehme sie.
  ('HEFTIG', 0, .10),         # er schuettelt heftig den Kopf
  ('daniel', 5, .10),         # Was hat er denn?
  ('daniel', 6, .30),         # Stimmt was nicht mit der Wohnung?
  ('vermieterin', 6, .60),    # Mit wem reden Sie, junger Mann?
  ('daniel', 7, .50),         # Mit dem anderen Bewerber. Da am Fenster.
  ('STAUB', 0, .15),          # um seine Fuesse keine einzige Spur
  ('vermieterin', 7, .20),    # Grauer Pullover?
  ('vermieterin', 8, .35),    # Brille?
  ('daniel', 8, .50),         # Ja. Kennen Sie ihn?
  ('vermieterin', 9, .55),    # Der wollte die Wohnung auch.
  ('vermieterin', 10, .35),   # Letztes Jahr.
  ('NAH', 0, .10),            # der Mann steht ploetzlich naeher
  ('daniel', 9, .15),         # Und warum hat er sie nicht bekommen?
  ('vermieterin', 11, .55),   # Doch, doch.
  ('vermieterin', 12, .45),   # Er ist nie ausgezogen.
  ('WAND', 0, .15),           # frisch tapezierte Wand mit seinem Umriss
  ('SCHLOSS', 0, .10),        # der Schluessel dreht sich zweimal
  ('daniel', 10, .25),        # Warum schliessen Sie ab?
  ('vermieterin', 13, .60),   # Ich sagte doch, ich suche jemanden, der bleibt.
  ('NISCHE', 0, .15),         # daneben ist schon der naechste Platz offen
  ('ENDE', 0, 0),             # der Mann dicht hinter Daniel, reisst den verklebten Mund auf
]
EXTRA = dict(TUER=2.2, GANG=4.2, MANN=2.4, SCHUETTELT=2.4, SCHEIBE=3.4, HEFTIG=2.6, STAUB=3.0, NAH=2.4, WAND=5.2, SCHLOSS=4.4, NISCHE=4.4, ENDE=3.4)
FILTER = {'daniel': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'vermieterin': 'highpass=f=90,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 2.8
PRAE = 'besichtigung-'
TEMPO = 1.0
LAUT = {}
