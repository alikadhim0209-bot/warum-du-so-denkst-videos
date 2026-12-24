"""Drehbuch "Sechs Minuten" (DREHBUECHER-2.md). """
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.55),   # Jemand rempelt dich an. Ein Stich im Arm. Du siehst nur noch
  ('frau', 0, 0.30),   # Au! Hey!
  ('erz', 1, 0.60),   # Du willst rennen. Tu es nicht. Je schneller dein Herz schläg
  ('WAEHL', 0, 0.25),
  ('notruf', 0, 0.35),   # Notruf. Was ist passiert?
  ('frau', 1, 0.45),   # Mich hat jemand gestochen. Mit einer Nadel. Mir wird ganz sc
  ('notruf', 1, 0.45),   # Bleiben Sie dran. Gehen Sie langsam dorthin, wo Licht ist. D
  ('erz', 2, 0.60),   # Sechs Minuten. Deine Finger spürst du schon jetzt nicht mehr
  ('erz', 3, 0.45),   # Und hinter dir sind Schritte. Er rennt nicht. Er wartet, bis
  ('FALL', 0, 0.25),
  ('notruf', 2, 0.20),   # Hallo? Sind Sie noch da? Reden Sie mit mir!
  ('frau', 2, 0.45),   # Da vorn ist ein Kiosk. Da ist Licht.
  ('erz', 4, 0.60),   # Zwanzig Meter. Zehn. Dann rasselt das Gitter herunter. Mitte
  ('GITTER', 0, 0.10),
  ('frau', 3, 0.15),   # Hallo! Bitte!
  ('erz', 5, 0.45),   # Er trägt Kopfhörer. Und die Schritte hinter dir bleiben steh
  ('DUNKEL', 0, 0.10),
  ('erz', 6, 0.50),   # Dann, endlich, Blaulicht.
  ('sanitaeter', 0, 0.90),   # Ganz ruhig. Wir haben Sie. Kommen Sie, steigen Sie ein.
  ('frau', 4, 0.45),   # Er ist da. Der Rettungswagen ist da.
  ('notruf', 3, 0.45),   # Das kann nicht sein. Unser Wagen braucht noch vier Minuten.
  ('notruf', 4, 0.45),   # Hören Sie mich? Steigen Sie da nicht ein!
  ('erz', 7, 0.70),   # Vor dir die offene Tür. Hinter dir der Mann. Und beide trage
]
EXTRA = {'WAEHL': 1.9, 'FALL': 1.5, 'GITTER': 0.7, 'DUNKEL': 1.0}   # stille Bildstellen in Sekunden
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "frau": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "notruf": "highpass=f=300,lowpass=f=3400", "sanitaeter": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'nadel-'
TEMPO = 1.0
LAUT = {}
