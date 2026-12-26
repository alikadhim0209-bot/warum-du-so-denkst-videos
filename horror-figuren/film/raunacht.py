"""Drehbuch "Mach kein Licht an" (buecher/kurz-e-raunacht.md). Grosse Namen sind stumme Bildstellen, ihre Laenge steht in EXTRA."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.30),   # Hörst du in den Raunächten Glocken vor dem Haus, dann mach a
  ('erz', 1, 0.35),   # Sie suchen jemanden, der noch wach ist.
  ('erz', 2, 0.45),   # Es ist die letzte Raunacht. Du schläfst bei Oma auf dem Hof.
  ('erz', 3, 0.45),   # Masken. Felle. Hörner. Ein alter Brauch, denkst du. Dann sie
  ('erz', 4, 0.45),   # Es sind fünfzehn Grad unter null. Dein Atem malt Wolken an d
  ('STILL', None, 0.25),   # die Glocken reissen mitten im Schlag ab, nur der Schnee faellt
  ('erz', 5, 0.05),   # Dann ist es still. Und alle elf schauen zu dir hoch.
  ('erz', 6, 0.75),   # Elf. Oma hat immer gesagt, es sind zwölf.
  ('LAUF', None, 0.25),   # Lauf die Treppe hinunter
  ('erz', 7, 0.10),   # Oma sitzt in der Stube. Im Mantel. An ihren Stiefeln klebt f
  ('du', 0, 0.45),   # Oma! Da draußen stehen welche!
  ('oma', 0, 0.45),   # Ich weiß, Kind. Komm. Setz dich zu mir.
  ('erz', 8, 0.45),   # Vor deinem Mund steht Dampf. Vor ihrem nicht.
  ('HEBT', None, 0.10),   # Oma hebt die zwoelfte Maske auf den Tisch
  ('oma', 1, 0.05),   # Setz sie auf. Dann gehen sie an dir vorbei.
  ('KRATZ', None, 0.25),   # Kratzen an der Kammertuer, Finger unter dem Spalt
  ('kammer', 0, 0.05),   # Resi! Das da bin nicht ich! Mach das Licht an!
  ('erz', 9, 0.45),   # Zweimal Omas Stimme. Eine lügt.
  ('TUER', None, 0.20),   # die Haustuer geht von selbst auf, Schnee weht herein, Glocken ganz nah
  ('erz', 10, 0.10),   # A. Du setzt die Maske auf. B. Du machst Licht. Schreib es, s
  ('erz', 11, 0.50),   # Du willst schreien. Aber vor deinem Mund ist kein Dampf mehr
  ('SCHLUSS', None, 0.05),   # Maserung waechst weiter, Oma hinter der Schulter, ein Glockenschlag
  ('TAFEL', None, 0.0),
]
EXTRA = dict(STILL=1.7, LAUF=2.7, HEBT=1.3, KRATZ=.9, TUER=1.7, SCHLUSS=2.7, TAFEL=2.7)
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "oma": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kammer": "highpass=f=130,lowpass=f=1900:p=2,equalizer=f=1300:t=q:w=1.2:g=4,equalizer=f=300:t=q:w=1:g=-2,aecho=0.9:0.5:23|41:0.16|0.10"}
NACH = 0.0
PRAE = 'raunacht-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
