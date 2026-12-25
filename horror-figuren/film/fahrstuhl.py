"""Drehbuch "Drei Personen" (DREHBUECHER.md, fahrstuhl). Wortlaut unveraendert; die Zeilen sind an Satzgrenzen feiner geschnitten, damit das Bild dazwischen Zeit hat.
Die Schnittmarken ("pause]") stehen in stimme/fahrstuhl-*.json."""
# (Sprecher, Zeile, Pause davor); Grossbuchstaben = Bildstelle ohne Text
FOLGE = [
  ('RUCK', 0, 0),         # Fahrt, Ruck, Licht flackert: fuer einen Moment stehen drei im Spiegel
  ('ben', 0, .25),        # Na toll. Stecken geblieben.
  ('wolff', 0, .35),      # Druecken Sie den Notruf. Na los.
  ('DRUCK', 0, .05),      # Finger auf der Notruftaste
  ('notruf', 0, .15),     # Aufzugnotruf, guten Abend. Wie viele Personen sind Sie?
  ('ben', 1, .30),        # Zwei.
  ('notruf', 1, .45),     # Meine Anzeige sagt drei.
  ('STUTZ', 0, 0),        # sie sehen sich an
  ('ben', 2, .05),        # Dann ist Ihre Anzeige kaputt.
  ('notruf', 2, .35),     # Die Waage misst zweihundertelf Kilo.
  ('wolff', 1, .45),      # Ich wiege sechzig. Und Sie?
  ('ben', 3, .30),        # Achtzig.
  ('wolff', 2, .45),      # Dann bleiben einundsiebzig uebrig.
  ('STILL', 0, 0),
  ('ben', 4, .10),        # Was haben Sie in der Tasche?
  ('wolff', 3, .40),      # Einen Regenschirm.
  ('SCHIRM', 0, 0),       # sie zieht ihn heraus
  ('wolff', 4, .10),      # Und Sie? Sie standen schon hier drin, als ich kam.
  ('ben', 5, .35),        # Nein. Sie waren vor mir da.
  ('STARR', 0, 0),        # beide weichen auseinander
  ('notruf', 3, .15),     # Bitte bleiben Sie ruhig.
  ('notruf', 4, .30),     # Gibt es in der Kabine einen Spiegel?
  ('ben', 6, .55),        # Ja. Hinter uns.
  ('notruf', 5, .55),     # Dann drehen Sie sich um.
  ('notruf', 6, .40),     # Ganz langsam.
  ('notruf', 7, .45),     # Und zaehlen Sie.
  ('DREH', 0, .1),        # beide drehen sich zum Spiegel
  ('ben', 7, .10),        # Ich sehe mich.
  ('ben', 8, .80),        # Und einen Mann.
  ('MANN', 0, 0),         # er steht hinter Ben
  ('ben', 9, .10),        # Aber Sie nicht.
  ('LEER', 0, 0),         # Ben sieht neben sich: sie steht da. Im Spiegel ist ihr Platz leer
  ('wolff', 5, .10),      # Ich sehe mich.
  ('wolff', 6, .75),      # Und den Mann.
  ('wolff', 7, .90),      # Aber Sie nicht.
  ('HAND', 0, 0),         # im Spiegel legt er ihr die Hand auf die Schulter
  ('DUNKEL', 0, 0),       # Licht aus, Stille, Ruck, der Aufzug faehrt
  ('notruf', 8, 0),       # Es geht weiter.
  ('notruf', 9, .65),     # Moment.
  ('notruf', 10, .55),    # Jetzt zeigt meine Anzeige nur noch eine Person.
  ('ENDE', 0, .3),        # Licht an: er steht allein in der Kabine, die beiden sind im Spiegel
]
EXTRA = dict(RUCK=3.4, DRUCK=1.7, STUTZ=1.0, STILL=.9, SCHIRM=.8, STARR=1.3, DREH=3.4, MANN=1.6, LEER=3.0, HAND=2.6, DUNKEL=3.4, ENDE=6.0)
FILTER = {'ben': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'wolff': 'highpass=f=90,equalizer=f=3000:t=q:w=1:g=2', 'notruf': 'highpass=f=320,lowpass=f=3500'}
NACH = 2.6
PRAE = 'fahrstuhl-'
TEMPO = 1.0
LAUT = {}
