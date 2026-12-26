"""Drehbuch "Der Schatten am Zelt" (buecher/kurz-c-zeltlampe.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat. Telefonfilter (highpass=f=300,lowpass=f=3400) nur auf der Stimme, die man gerade nicht sieht."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Vor deinem Zelt steht jemand. Und er wird größer.
  ('erz', 1, 0.45),   # Ihr zeltet auf einer Wiese. Kein Haus, kein Weg, kein Baum. 
  ('du', 0, 0.45),   # Henrik? Vor dem Zelt steht einer.
  ('henrik', 0, 0.45),   # Ach was. Ich stehe direkt vor dem Zelt. Hier ist keiner.
  ('du', 1, 0.45),   # Ich sehe doch seinen Schatten.
  ('henrik', 1, 0.45),   # Ja. Den sehe ich auch.
  ('henrik', 2, 0.45),   # Wo hängt die Lampe?
  ('du', 2, 0.45),   # Hier drin. Über mir.
  ('henrik', 3, 0.45),   # Dann ist er auch da drin.
  ('erz', 2, 0.45),   # Eine Lampe im Zelt zeigt nur, was im Zelt ist. Vor dir ist n
  ('erz', 3, 0.45),   # Also schaust du nach oben.
  ('erz', 4, 0.45),   # An der Lampe klebt etwas. Nackt, nass, kaum größer als deine
  ('du', 3, 0.45),   # Henrik, das ist ganz klein. Das sperrt den Mund auf wie ein 
  ('henrik', 4, 0.45),   # Das will nur die Wärme. Mach die Lampe aus.
  ('erz', 5, 0.45),   # Klick. Jetzt scheint nur noch der Mond auf das Zelt. Von dra
  ('erz', 6, 0.45),   # Und da ist wieder ein Schatten.
  ('du', 4, 0.45),   # Henrik. Woran lehnst du da?
  ('henrik', 5, 0.45),   # Na, an einem Baum.
  ('erz', 7, 0.45),   # Das Kleine piepst. Und hoch über Henrik antwortet seine Mutt
  ('du', 5, 0.45),   # Hier gibt es keine Bäume. Das ist ihr Bein.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "henrik": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'zeltlampe-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
