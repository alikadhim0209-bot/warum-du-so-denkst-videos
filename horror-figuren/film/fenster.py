"""Drehbuch "Er zählt die Fenster" (DREHBUECHER-2.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Was machst du, wenn ein Mörder dich gesehen hat?
  ('erz', 1, 0.45),   # Drei Uhr nachts. Du und deine Mutter, ihr könnt nicht schlaf
  ('erz', 2, 0.45),   # Gegenüber brennt ein einziges Licht. Ein Mann. Eine Frau. Er
  ('erz', 3, 0.45),   # Und er sieht zu euch herüber.
  ('mutter', 0, 0.45),   # Licht aus! Weg vom Fenster!
  ('erz', 4, 0.45),   # Zu spät. Sein Finger wandert an eurem Haus hinauf. Er zählt 
  ('mutter', 1, 0.45),   # Zwölf. Er hat bei zwölf aufgehört.
  ('erz', 5, 0.45),   # Dann geht drüben das Licht aus. Über den Hof braucht man ein
  ('mutter', 2, 0.45),   # Ruf die Polizei. Leise.
  ('erz', 6, 0.45),   # Acht Minuten, sagt der Notruf. Unten fällt die Haustür ins S
  ('taeter', 0, 0.45),   # Guten Abend. Ich glaube, Sie haben da eben etwas gesehen.
  ('erz', 7, 0.45),   # Er klingt wie ein Nachbar, der Zucker braucht. Dann splitter
  ('mutter', 3, 0.45),   # Die Kette hält nicht. Wir müssen raus. Durchs Fenster!
  ('erz', 8, 0.45),   # Unter dem Fenster läuft ein Sims um das Haus. Dreißig Zentim
  ('mutter', 4, 0.45),   # Sieh nicht nach unten. Gib mir deine Hand.
  ('erz', 9, 0.45),   # Der Wind zerrt an euch. Und dann hörst du Schritte. Auf dem 
  ('nachbar', 0, 0.45),   # Was zum … Wie kommen Sie hier rein?
  ('mutter', 5, 0.45),   # Über den Sims. Bitte, machen Sie das Fenster zu!
  ('nachbar', 1, 0.45),   # Welcher Sims? Das ist der zwölfte Stock!
  ('mutter', 6, 0.45),   # Da draußen ist ein Mann. Er hat eine Frau getötet!
  ('nachbar', 2, 0.45),   # Jetzt mal ganz langsam. Wo soll da draußen ein Mann sein?
  ('mutter', 7, 0.45),   # Lauf!
  ('erz', 10, 0.45),   # Der Aufzug ist zu langsam. Ihr nehmt die Treppe. Er nimmt de
  ('erz', 11, 0.45),   # Zwölf Stockwerke. Elf. Zehn. Neben euch summt es in der Wand
  ('erz', 12, 0.45),   # Bei sieben hält er an. Jemand will mitfahren. Du hörst einen
  ('mutter', 8, 0.45),   # Nicht stehen bleiben!
  ('erz', 13, 0.45),   # Erdgeschoss. Die Haustür klemmt. Und hinter euch geht der Au
  ('erz', 14, 0.45),   # Er ist leer.
  ('mutter', 9, 0.45),   # Wo ist er?
  ('erz', 15, 0.45),   # Dann hörst du ihn. Über euch, auf der Treppe. Er ist bei sie
  ('erz', 16, 0.45),   # Die Tür springt auf. Er bekommt ihren Mantel zu fassen.
  ('erz', 17, 0.45),   # Deine Mutter arbeitet nachts im Pflegeheim. Ohne Haarspray g
  ('mutter', 10, 0.45),   # Da vorn! Die Polizei!
  ('polizist', 0, 0.45),   # Stehen bleiben! Messer fallen lassen! Auf den Boden!
  ('erz', 18, 0.45),   # Ein Knall. Er fällt in den Schnee und bewegt sich nicht mehr
  ('polizist', 1, 0.45),   # Es ist vorbei. Er tut Ihnen nichts mehr.
  ('erz', 19, 0.45),   # Kurz nach fünf. Krankenhaus, vierter Stock. Deine Mutter sch
  ('polizist', 2, 0.45),   # Zentrale? Der Krankenwagen mit dem Mann ist angekommen. Er i
  ('erz', 20, 0.45),   # Du gehst ans Fenster. Gegenüber brennt ein einziges Licht.
  ('erz', 21, 0.45),   # Ein Mann hebt den Finger. Und fängt an zu zählen.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mutter": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "taeter": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "nachbar": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'fenster-'
TEMPO = 1.0
LAUT = {}
