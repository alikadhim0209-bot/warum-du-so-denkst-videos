"""Drehbuch "Mach kein Licht an" (buecher/kurz-e-raunacht.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Hörst du in den Raunächten Glocken vor dem Haus, dann mach a
  ('erz', 1, 0.45),   # Sie suchen jemanden, der noch wach ist.
  ('erz', 2, 0.45),   # Es ist die letzte Raunacht. Du schläfst bei Oma auf dem Hof.
  ('erz', 3, 0.45),   # Masken. Felle. Hörner. Ein alter Brauch, denkst du. Dann sie
  ('erz', 4, 0.45),   # Es sind fünfzehn Grad unter null. Dein Atem malt Wolken an d
  ('erz', 5, 0.45),   # Dann ist es still. Und alle elf schauen zu dir hoch.
  ('erz', 6, 0.45),   # Elf. Oma hat immer gesagt, es sind zwölf.
  ('erz', 7, 0.45),   # Oma sitzt in der Stube. Im Mantel. An ihren Stiefeln klebt f
  ('du', 0, 0.45),   # Oma! Da draußen stehen welche!
  ('oma', 0, 0.45),   # Ich weiß, Kind. Komm. Setz dich zu mir.
  ('erz', 8, 0.45),   # Vor deinem Mund steht Dampf. Vor ihrem nicht.
  ('oma', 1, 0.45),   # Setz sie auf. Dann gehen sie an dir vorbei.
  ('kammer', 0, 0.45),   # Resi! Das da bin nicht ich! Mach das Licht an!
  ('erz', 9, 0.45),   # Zweimal Omas Stimme. Eine lügt.
  ('erz', 10, 0.45),   # A. Du setzt die Maske auf. B. Du machst Licht. Schreib es, s
  ('erz', 11, 0.45),   # Du willst schreien. Aber vor deinem Mund ist kein Dampf mehr
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "oma": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kammer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'raunacht-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
