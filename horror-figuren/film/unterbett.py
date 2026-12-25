"""Drehbuch "Er hat meine Schuhe" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Du liegst unter deinem Bett. Und oben setzt sich jemand hin.
  ('erz', 1, 0.45),   # Dein Mann hält dir den Mund zu. Er hat dich gerade noch zu s
  ('fluestern', 0, 0.45),   # Ganz still. Behalt seine Schuhe im Auge.
  ('erz', 2, 0.45),   # Zeigen die Spitzen zur Tür, geht er wieder. Zeigen sie zu di
  ('erz', 3, 0.45),   # Er ist nicht eingebrochen. Er hat aufgeschlossen. Ganz leise
  ('fluestern', 1, 0.45),   # Er hat meinen Schlüssel.
  ('erz', 4, 0.45),   # Dann siehst du den roten Schnürsenkel. Den hast du selbst ei
  ('fluestern', 2, 0.45),   # Meine Schuhe hat er auch.
  ('erz', 5, 0.45),   # Du ziehst dein Handy zu dir. Eins, eins …
  ('fluestern', 3, 0.45),   # Mach das aus! Er sieht das Licht.
  ('erz', 6, 0.45),   # Du drückst es in den Teppich. Dafür wird es oben hell. Er ru
  ('erz', 7, 0.45),   # Und in deiner Hand fängt es an zu vibrieren.
  ('erz', 8, 0.45),   # Auf dem Display steht: Jonas. Dein Mann.
  ('fluestern', 4, 0.45),   # Mein Handy hat er auch.
  ('erz', 9, 0.45),   # Er steht auf. Die Schuhspitzen drehen sich zu dir.
  ('jonas', 0, 0.45),   # Nele? Mit wem flüsterst du da?
  ('fluestern', 5, 0.45),   # Und meine Stimme.
  ('erz', 10, 0.45),   # Dein echter Mann kniet vor dem Bett. Das hier unten hat drei
  ('erz', 11, 0.45),   # Eine liegt auf deinem Mund. Eine hält deinen Arm. Und die dr
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "fluestern": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jonas": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'unterbett-'
TEMPO = 1.0
LAUT = {}
