"""Drehbuch "Ankunft in 47 Minuten" (DREHBUECHER-2.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Du wachst im Flugzeug auf. Und alle anderen tragen eine Schl
  ('erz', 1, 0.45),   # Alle. Auch das Mädchen neben dir. Deine sitzt oben auf der S
  ('erz', 2, 0.45),   # Der Platz neben ihr ist leer. Der Gurt ist trotzdem zu.
  ('erz', 3, 0.45),   # Auf dem Bildschirm steht: Ankunft in siebenundvierzig Minute
  ('erz', 4, 0.45),   # In der Sitztasche steckt eine Karte. Keine Notausgänge. Nur 
  ('erz', 5, 0.45),   # Vorn geht eine Taschenlampe an. Eine Stewardess. Sie hebt je
  ('erz', 6, 0.45),   # In Reihe neun bleibt sie stehen. Die Lampe geht aus. Als sie
  ('erz', 7, 0.45),   # Maske runter. Sofort.
  ('erz', 8, 0.45),   # Drei Reihen. Zwei. Dann riechst du ihr Parfüm.
  ('erz', 9, 0.45),   # Hinter deinen Lidern wird alles rot. Nicht atmen. Nicht blin
  ('stew', 0, 0.45),   # Guten Morgen! Sie können die Augen jetzt öffnen. Wir landen.
  ('erz', 10, 0.45),   # Es ist hell. Du hörst Gurte klicken. Endlich.
  ('kind', 0, 0.45),   # Nicht.
  ('kind', 1, 0.45),   # Wenn man landet, gehen einem die Ohren zu.
  ('erz', 11, 0.45),   # Sie hat recht. Du spürst nichts. Ihr sinkt gar nicht.
  ('kind', 2, 0.45),   # Papa hat die Augen aufgemacht.
  ('stew', 1, 0.45),   # Ich sehe doch, dass Sie wach sind.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "stew": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kind": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'nachtflug-'
TEMPO = 1.0
LAUT = {}
