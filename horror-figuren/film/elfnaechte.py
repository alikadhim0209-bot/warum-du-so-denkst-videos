"""Drehbuch "Er liegt seit elf Nächten neben dir" (buecher/kurz-d-elfnaechte.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Neben dir liegt jemand. Seit elf Nächten. Du bist nur nie au
  ('erz', 1, 0.45),   # Er glaubt, dass du schläfst. Lass ihn das glauben.
  ('erz', 2, 0.45),   # Regel eins: Augen zu. Er beugt sich über dich. So nah, dass 
  ('erz', 3, 0.45),   # Er wohnt über deiner Zimmerdecke. Licht aus, er klettert run
  ('erz', 4, 0.45),   # Regel zwei: Atme laut. Du schnarchst. Das hat dir nie jemand
  ('erz', 5, 0.45),   # Er legt sich wieder hin. Und summt. Es ist das Lied, das du 
  ('erz', 6, 0.45),   # Dein Handy liegt unter der Decke. Im Ohr steckt noch der Kop
  ('leitstelle', 0, 0.45),   # Notruf. Wenn Sie nicht sprechen können, tippen Sie einmal.
  ('leitstelle', 1, 0.45),   # Ist jemand bei Ihnen im Zimmer? Einmal für ja.
  ('leitstelle', 2, 0.45),   # Hilfe ist unterwegs. Elf Minuten. Legen Sie nicht auf.
  ('fremder', 0, 0.45),   # Ich weiß, dass du wach bist.
  ('erz', 7, 0.45),   # Regel drei: Antworte nicht. Das sagt er jede Nacht. Nur für 
  ('erz', 8, 0.45),   # Er legt sich hin. Das Summen geht weiter. Aber sein Mund ist
  ('leitstelle', 3, 0.45),   # Liegt er noch neben Ihnen?
  ('leitstelle', 4, 0.45),   # Gut. Dann rutsch mal ein Stück.
  ('erz', 9, 0.45),   # Du hast nie die Polizei erreicht. Du hast oben angerufen.
  ('erz', 10, 0.45),   # Seit elf Nächten liegt einer neben dir. Heute sind es zwei.
  ('leitstelle', 5, 0.45),   # Schlaf weiter. Wir wechseln uns ab.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "leitstelle": "highpass=f=300,lowpass=f=3400", "fremder": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'elfnaechte-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
