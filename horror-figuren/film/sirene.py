"""Drehbuch "Der Mast im Wald" (buecher/kurz-f-sirene.md). Grosse Namen sind stumme Bildstellen, Laenge in EXTRA.
ruf und funkw sind Kopien fertiger Zeilen: Der Nachrufer kann nur wiederholen, was er gehoert hat, immer dieselbe Aufnahme."""
FOLGE = [
  ('AUFTAKT', None, 0.0),   # Heulen reisst ab, Jette dreht sich um
  ('jette', 0, 0.0),        # Marten? Hier stehen drei Masten.
  ('marten', 0, 0.35),      # Auf der Karte ist nur einer.
  ('jette', 1, 0.45),       # Und welcher davon heult jede Nacht das Dorf wach?
  ('marten', 1, 0.40),      # Der alte, am Waldrand. ...
  ('jette', 2, 0.45),       # Und da schickst du mich allein hin?
  ('marten', 2, 0.55),      # Alles gut. Geh einfach weiter.
  ('GEHT', None, 0.10),     # sie geht in den Wald, weit
  ('jette', 3, 0.10),       # Hier haengt noch der Zettel ...
  ('MAST', None, 0.35),     # der alte Mast, Lampe klettert hoch
  ('jette', 4, 0.10),       # Das Kabel ist durchgeschnitten ...
  ('STILL1', None, 0.20),
  ('SCHRECK1', None, 0.0),  # Heulen tief im Wald, sie faehrt herum
  ('jette', 5, 0.0),        # Das kam nicht von hier!
  ('marten', 3, 0.50),      # Donnerstag, elf Uhr. Probealarm.
  ('jette', 6, 0.55),       # Heute ist Samstag, Marten.
  ('ZAEHLT', None, 0.20),   # der Lampenkegel wandert
  ('jette', 7, 0.0),        # Eben waren es drei. Jetzt sind es zwei.
  ('LOCH', None, 0.15),     # das Loch im Laub
  ('funkw', 0, 0.10),       # Alles gut. Geh einfach weiter. (dieselbe Aufnahme)
  ('OBEN', None, 0.15),     # von ganz oben durch die Aeste
  ('wanderer', 0, 0.05),    # Hallo? Ist da jemand?
  ('jette', 8, 0.45),       # Feuerwehr! Alles gut! Kommen Sie raus!
  ('wanderer', 1, 0.90),    # Ich bin hier oben.
  ('KLETTERT', None, 0.10), # Lampe klettert am Mast hoch, dann das Seil hinunter
  ('jette', 9, 0.15),       # Das Seil hat einen Fingernagel.
  ('STILL2', None, 0.15),
  ('SCHRECK2', None, 0.0),  # Finger krallt, Bein hebt sich, Tritt
  ('SIEHT', None, 0.0),     # sie sieht es, erstarrt, zuckt zusammen, zieht erschrocken die Luft ein
  ('jette', 12, 0.0),       # Oh mein Gott ... was ist das?!
  ('STARR', None, 0.0),     # Schrecksekunde, dreht sich um, rennt los
  ('RENNT', None, 0.0),
  ('jette', 10, 0.0),       # Marten, es laeuft! Wo bist du?
  ('marten', 4, 0.70),      # Ich bin hier oben.
  ('GERAET', None, 0.30),   # Blick auf das Funkgeraet
  ('jette', 11, 0.0),       # Das Funkgeraet ist aus. ...
  ('TROPFEN', None, 0.30),
  ('ruf', 0, 0.0),          # Feuerwehr! Alles gut! ... (ihre Stimme, von oben)
  ('STILL3', None, 0.15),
  ('SCHRECK3', None, 0.0),  # der Kopf klappt ueber ihr auf
  ('DORF', None, 0.0),      # Dorfstrasse, stilles Dorf, Sirene laeuft an
  ('ruf', 1, 0.0),          # dieselbe Aufnahme aus der Sirene
  ('TUEREN', None, 0.10),   # Haustueren gehen auf
  ('heim', 0, 0.0),         # Jette? Wer hat dich denn rausgeschickt?
  ('heim', 1, 0.60),        # Seit wann stehen da zwei Masten?
  ('ruf', 2, 0.55),         # Alles gut. Geh einfach weiter.
  ('STILL4', None, 0.05),
  ('SCHRECK4', None, 0.0),  # der zweite Mast beugt sich herunter und klappt auf
]
EXTRA = dict(AUFTAKT=.55, GEHT=2.6, MAST=2.2, STILL1=1.1, SCHRECK1=2.6, ZAEHLT=.7, LOCH=2.0, OBEN=2.2, KLETTERT=4.2, STILL2=1.3, SCHRECK2=4.6, SIEHT=1.05, STARR=1.75, RENNT=5.2, GERAET=1.0, TROPFEN=1.7, STILL3=1.5, SCHRECK3=2.6, DORF=2.6, TUEREN=2.8, STILL4=1.6, SCHRECK4=5.2)
_k = "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"; _f = "highpass=f=380,lowpass=f=3100,equalizer=f=1500:t=q:w=1:g=4"
FILTER = dict(jette=_k, marten=_f, funkw=_f, heim=_k, wanderer="highpass=f=140,lowpass=f=5200,aecho=0.9:0.6:170|330:0.22|0.12", ruf="highpass=f=260,lowpass=f=4200,equalizer=f=1200:t=q:w=1:g=4,aecho=0.9:0.7:210|430|690:0.32|0.20|0.12")
NACH = 0.0; PRAE = 'sirene-'; TEMPO = 1.0; FPS = 30; LAUT = {}
