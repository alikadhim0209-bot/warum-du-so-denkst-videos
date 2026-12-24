"""Drehbuch "Er zählt die Fenster" (DREHBUECHER-2.md). EXTRA = stumme Bildstellen, Sekunden."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Was machst du, wenn ein Mörder dich gesehen hat?
  ('erz', 1, 0.45),   # Drei Uhr nachts. Du und deine Mutter, ihr könnt nicht schlaf
  ('erz', 2, 0.45),   # Gegenüber brennt ein einziges Licht. Ein Mann. Eine Frau. Er
  ('erz', 3, 0.45),   # Und er sieht zu euch herüber.
  ('TASSE', 0, 0.1),
  ('mutter', 0, 0.15),   # Licht aus! Weg vom Fenster!
  ('erz', 4, 0.45),   # Zu spät. Sein Finger wandert an eurem Haus hinauf. Er zählt 
  ('ZAEHLT', 0, 0.1),
  ('mutter', 1, 0.45),   # Zwölf. Er hat bei zwölf aufgehört.
  ('erz', 5, 0.45),   # Dann geht drüben das Licht aus. Über den Hof braucht man ein
  ('mutter', 2, 0.45),   # Ruf die Polizei. Leise.
  ('NOTRUF', 0, 0.1),
  ('erz', 6, 0.45),   # Acht Minuten, sagt der Notruf. Unten fällt die Haustür ins S
  ('WARTEN', 0, 0.1),
  ('KLOPF', 0, 0.1),
  ('taeter', 0, 0.35),   # Guten Abend. Ich glaube, Sie haben da eben etwas gesehen.
  ('erz', 7, 0.45),   # Er klingt wie ein Nachbar, der Zucker braucht. Dann splitter
  ('SPLITTER', 0, 0.1),
  ('mutter', 3, 0.45),   # Die Kette hält nicht. Wir müssen raus. Durchs Fenster!
  ('RAUS', 0, 0.1),
  ('erz', 8, 0.45),   # Unter dem Fenster läuft ein Sims um das Haus. Dreißig Zentim
  ('mutter', 4, 0.3),   # Sieh nicht nach unten. Gib mir deine Hand.
  ('SIMS', 0, 0.1),
  ('erz', 9, 0.45),   # Der Wind zerrt an euch. Und dann hörst du Schritte. Auf dem 
  ('ECKE', 0, 0.1),
  ('nachbar', 0, 0.15),   # Was zum … Wie kommen Sie hier rein?
  ('mutter', 5, 0.2),   # Über den Sims. Bitte, machen Sie das Fenster zu!
  ('nachbar', 1, 0.15),   # Welcher Sims? Das ist der zwölfte Stock!
  ('mutter', 6, 0.2),   # Da draußen ist ein Mann. Er hat eine Frau getötet!
  ('nachbar', 2, 0.3),   # Jetzt mal ganz langsam. Wo soll da draußen ein Mann sein?
  ('UMRISS', 0, 0.1),
  ('mutter', 7, 0.05),   # Lauf!
  ('RENNEN', 0, 0.1),
  ('erz', 10, 0.45),   # Der Aufzug ist zu langsam. Ihr nehmt die Treppe. Er nimmt de
  ('erz', 11, 0.45),   # Zwölf Stockwerke. Elf. Zehn. Neben euch summt es in der Wand
  ('erz', 12, 0.45),   # Bei sieben hält er an. Jemand will mitfahren. Du hörst einen
  ('mutter', 8, 0.2),   # Nicht stehen bleiben!
  ('TREPPE', 0, 0.1),
  ('erz', 13, 0.45),   # Erdgeschoss. Die Haustür klemmt. Und hinter euch geht der Au
  ('AUFGEHT', 0, 0.1),
  ('erz', 14, 0.2),   # Er ist leer.
  ('mutter', 9, 0.6),   # Wo ist er?
  ('HORCH', 0, 0.1),
  ('erz', 15, 0.45),   # Dann hörst du ihn. Über euch, auf der Treppe. Er ist bei sie
  ('HAND', 0, 0.1),
  ('erz', 16, 0.45),   # Die Tür springt auf. Er bekommt ihren Mantel zu fassen.
  ('erz', 17, 0.45),   # Deine Mutter arbeitet nachts im Pflegeheim. Ohne Haarspray g
  ('mutter', 10, 0.2),   # Da vorn! Die Polizei!
  ('polizist', 0, 0.15),   # Stehen bleiben! Messer fallen lassen! Auf den Boden!
  ('TASER', 0, 0.1),
  ('erz', 18, 0.05),   # Ein Knall. Er fällt in den Schnee und bewegt sich nicht mehr
  ('polizist', 1, 0.45),   # Es ist vorbei. Er tut Ihnen nichts mehr.
  ('BLAU', 0, 0.1),
  ('erz', 19, 0.45),   # Kurz nach fünf. Krankenhaus, vierter Stock. Deine Mutter sch
  ('polizist', 2, 0.7),   # Zentrale? Der Krankenwagen mit dem Mann ist angekommen. Er i
  ('LEER', 0, 0.1),
  ('erz', 20, 0.45),   # Du gehst ans Fenster. Gegenüber brennt ein einziges Licht.
  ('erz', 21, 0.5),   # Ein Mann hebt den Finger. Und fängt an zu zählen.
  ('ZAHL', 0, 0.1),
]
EXTRA = dict(TASSE=1.5, ZAEHLT=2.8, NOTRUF=2.8, WARTEN=2.4, KLOPF=2.6, SPLITTER=1.4, RAUS=2.4, SIMS=2.2, ECKE=2.6, UMRISS=2.8, RENNEN=1.3, TREPPE=1.6, AUFGEHT=1.7, HORCH=1.8, HAND=1.3, TASER=1.3, BLAU=1.2, LEER=1.0, ZAHL=4.6)   # stumme Bildstellen
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mutter": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "taeter": "highpass=f=90,lowpass=f=5200,equalizer=f=3000:t=q:w=1:g=2", "nachbar": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.1
PRAE = 'fenster-'
TEMPO = 1.0
LAUT = {'M0': .85, 'M1': .8, 'M2': .8, 'M9': .8, 'T0': 1.0, 'M3': 1.1, 'M7': 1.4, 'M8': 1.2, 'M10': 1.25, 'P0': 1.35, 'P2': .9}
