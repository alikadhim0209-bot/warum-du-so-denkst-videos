"""Drehbuch "Ebene drei" (buecher/kurz-c-ebenedrei.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat. Fremde Zeile 0 klingt dumpf durch die Scheibe."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Du sitzt in deinem Auto. Nur ist es nicht dein Auto.
  ('du', 0, 0.45),   # Bin schon im Parkhaus. Bis gleich, Schatz.
  ('kai', 0, 0.45),   # Wieder Ebene drei? Da hast du doch kein Netz.
  ('du', 1, 0.45),   # Wie immer.
  ('kai', 1, 0.45),   # Hast du den Ersatzschlüssel gefunden?
  ('du', 2, 0.45),   # Nee. Der ist einfach weg.
  ('erz', 1, 0.45),   # Du drückst auf den Schlüssel. Es piept. Nur irgendwie von de
  ('erz', 2, 0.45),   # Aber da steht es ja. Dein Kennzeichen. Deine Delle. Du steig
  ('erz', 3, 0.45),   # Dein Kleeblatt am Spiegel. Dein Kaffeefleck auf dem Sitz. Du
  ('erz', 4, 0.45),   # Hinter der Sonnenblende steckt ein Foto von dir. Dein Mantel
  ('erz', 5, 0.45),   # Du willst raus. Und hast den Türgriff in der Hand. Er war nu
  ('erz', 6, 0.45),   # Gegenüber steht noch eins. Dieselbe Delle, dasselbe Kennzeic
  ('erz', 7, 0.45),   # Die Hupe bleibt stumm.
  ('du', 3, 0.45),   # Lass mich raus!
  ('fremde', 0, 0.45),   # Wieso raus? Du fährst doch gerade nach Hause.
  ('erz', 8, 0.45),   # Auf jeder Kamera fährt jetzt dein Auto raus. Mit deinem Mant
  ('erz', 9, 0.45),   # Und das hier wird morgen früh verschrottet.
  ('erz', 10, 0.45),   # Dann ruft dein Mann an. Bei ihr.
  ('kai', 2, 0.45),   # Und? Hat der Ersatzschlüssel gepasst?
  ('fremde', 1, 0.45),   # Perfekt. Sie sitzt drin. Bis gleich, Schatz.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kai": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "fremde": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'ebenedrei-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
