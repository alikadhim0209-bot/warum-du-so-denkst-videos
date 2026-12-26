"""Drehbuch "Er hat meine Schuhe" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.12),
  ('erz', 1, 0.35),
  ('DREH', None, 0.05),
  ('fluestern', 0, 0.05),
  ('erz', 2, 0.35),
  ('WIPP', None, 0.05),
  ('erz', 3, 0.12),
  ('fluestern', 1, 0.95),
  ('erz', 4, 0.35),
  ('GRIFF', None, 0.1),
  ('fluestern', 2, 0.08),
  ('erz', 5, 0.4),
  ('fluestern', 3, 0.40),
  ('erz', 6, 0.25),
  ('TUT', None, 0.1),
  ('erz', 7, 0.0),
  ('WEND', None, 0.1),
  ('erz', 8, 0.0),
  ('AUG', None, 0.1),
  ('fluestern', 4, 0.08),
  ('erz', 9, 0.4),
  ('KNIE', None, 0.35),
  ('jonas', 0, 0.05),
  ('WILL', None, 0.1),
  ('fluestern', 5, 0.08),
  ('STILL', None, 0.15),
  ('erz', 10, 0.0),
  ('erz', 11, 0.55),
  ('MUND', None, 0.25),
]
EXTRA = dict(DREH=1.15, WIPP=1.9, GRIFF=0.85, TUT=1.0, WEND=0.7, AUG=1.15, KNIE=1.9, WILL=1.0, STILL=1.9, MUND=2.6)   # stumme Bildstellen in Sekunden
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "fluestern": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "jonas": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'unterbett-'
TEMPO = 1.0
LAUT = {}
