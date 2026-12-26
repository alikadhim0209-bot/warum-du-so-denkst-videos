"""Drehbuch "Der Schacht hinter deinem Haus" (DREHBUECHER-3.md). Wortlaut fest, hier nur Pausen und stumme Bildstellen (EXTRA)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.35),     # Gestern lag dein Chef da unten. Jetzt ist er weg.
  ('ATEM', None, 0.05),
  ('erz', 1, 0.05),     # Er hatte gemerkt ... Ein Stoss. Und kein Aufprall.
  ('LAUSCH', None, 0.05),
  ('erz', 2, 0.05),     # Du willst es genau wissen ... alles weg.
  ('LAUB', None, 0.05),
  ('erz', 3, 0.10),     # Im Saegewerk bleibt sein Stuhl leer ...
  ('BUERO', None, 0.05),
  ('erz', 4, 0.15),     # Am Abend steht Jonas mit Kuchen in deinem Garten.
  ('jonas', 0, 0.35),   # Du hast doch morgen Geburtstag. Weiss ja sonst keiner.
  ('erz', 5, 0.45),     # Dann sieht er etwas im Gras. Die Brille vom Chef.
  ('HEBT', None, 0.05),
  ('jonas', 1, 0.10),   # Wieso liegt die hier?
  ('KERZE', None, 0.10),
  ('erz', 6, 0.05),     # Kurz darauf liegt nur noch der Kuchen da.
  ('RAUCH', None, 0.05),
  ('erz', 7, 0.10),     # Am Morgen schaust du hinunter. Jonas ist noch da.
  ('STUMM', None, 0.05),
  ('erz', 8, 0.05),     # Den ganzen Tag ruft dich keiner an ...
  ('rufer', 0, 0.35),   # Jonas! Jonas!
  ('SEIL', None, 0.10),
  ('erz', 9, 0.05),     # Er muss da weg ... Und weich.
  ('AUGEN', None, 0.10),
  ('jonas', 2, 0.10),   # Mein Opa war hier Bergmann ...
  ('SCHMATZ', None, 0.10),
  ('erz', 10, 0.10),    # Da bewegen sich die Steine. Es waren nie Steine. Es sind Zaehne.
  ('MAUL', None, 0.10),
  ('RUF2', None, 0.05),
  ('jonas', 3, 0.10),   # Hoerst du? Mich suchen sie.
  ('LICHT', None, 0.10),
  ('jonas', 4, 0.05),   # Dich vermisst keiner.
  ('STILLE', None, 0.05),
  ('jonas', 5, 0.10),   # Alles Gute zum Geburtstag.
  ('SCHLUCK', None, 0.25),
]
EXTRA = dict(ATEM=.5, LAUSCH=1.5, LAUB=.9, BUERO=.5, HEBT=1.3, KERZE=2.5, RAUCH=1.1, STUMM=1.2, SEIL=1.1, AUGEN=1.7, SCHMATZ=2.6, MAUL=3.4, RUF2=4.2, LICHT=1.5, STILLE=3.0, SCHLUCK=4.6)   # Sekunden
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jonas": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "rufer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 5.4
PRAE = 'schacht-'
TEMPO = 1.0
LAUT = {}
