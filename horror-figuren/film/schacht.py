"""Drehbuch "Der Schacht hinter deinem Haus" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Gestern lag dein Chef da unten. Jetzt ist er weg.
  ('erz', 1, 0.45),   # Er hatte gemerkt, dass du in die Kasse greifst. Hinter deine
  ('erz', 2, 0.45),   # Du willst es genau wissen. Du wirfst eine alte Matratze hine
  ('erz', 3, 0.45),   # Im Sägewerk bleibt sein Stuhl leer. Keiner fragt nach ihm. N
  ('erz', 4, 0.45),   # Am Abend steht Jonas mit Kuchen in deinem Garten.
  ('jonas', 0, 0.45),   # Du hast doch morgen Geburtstag. Weiß ja sonst keiner.
  ('erz', 5, 0.45),   # Dann sieht er etwas im Gras. Die Brille vom Chef.
  ('jonas', 1, 0.45),   # Wieso liegt die hier?
  ('erz', 6, 0.45),   # Kurz darauf liegt nur noch der Kuchen da.
  ('erz', 7, 0.45),   # Am Morgen schaust du hinunter. Jonas ist noch da.
  ('erz', 8, 0.45),   # Den ganzen Tag ruft dich keiner an. Dann gehen im Wald Lampe
  ('rufer', 0, 0.45),   # Jonas! Jonas!
  ('erz', 9, 0.45),   # Er muss da weg, bevor sie hier sind. Du kletterst am Seil hi
  ('jonas', 2, 0.45),   # Mein Opa war hier Bergmann. Der hat immer gesagt: Der Schach
  ('erz', 10, 0.45),   # Da bewegen sich die Steine. Es waren nie Steine. Es sind Zäh
  ('jonas', 3, 0.45),   # Hörst du? Mich suchen sie.
  ('jonas', 4, 0.45),   # Dich vermisst keiner.
  ('jonas', 5, 0.45),   # Alles Gute zum Geburtstag.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jonas": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "rufer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'schacht-'
TEMPO = 1.0
LAUT = {}
