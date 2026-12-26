"""Drehbuch "Er tanzt in deinem Vorgarten" (buecher/kurz-d-kopfueber.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('notruf', 0, 0.45),   # Notruf. Wo brauchen Sie Hilfe?
  ('mann', 0, 0.45),   # In meinem Vorgarten tanzt jemand. Barfuß. Im Schnee.
  ('notruf', 1, 0.45),   # Ist die Person verletzt?
  ('mann', 1, 0.45),   # Weiß ich nicht. Er dreht sich im Kreis. Ganz langsam. Als wü
  ('notruf', 2, 0.45),   # Streife vierzehn ist unterwegs. Aber es schneit. Dreiundzwan
  ('mann', 2, 0.45),   # Vorne ja. Hinten weiß ich nicht.
  ('mann', 3, 0.45),   # Moment. Er hat aufgehört. Er steht jetzt auf den Händen.
  ('notruf', 3, 0.45),   # Wie bitte?
  ('mann', 4, 0.45),   # Mit dem Gesicht zu mir. Und er grinst.
  ('notruf', 4, 0.45),   # Behalten Sie ihn im Blick. Gehen Sie rückwärts zur Hintertür
  ('mann', 5, 0.45),   # Ich seh ihn. Ich seh ihn. Ich seh ihn.
  ('mann', 6, 0.45),   # Die Hintertür ist offen.
  ('mann', 7, 0.45),   # Er ist an der Scheibe! Er klebt an der Scheibe!
  ('notruf', 5, 0.45),   # Gehen Sie ins Schlafzimmer. Schließen Sie sich ein.
  ('mann', 8, 0.45),   # Er schüttelt den Kopf.
  ('notruf', 6, 0.45),   # Er kann uns hören? Sie sind doch allein im Haus?
  ('mann', 9, 0.45),   # Ja. Ganz allein.
  ('mann', 10, 0.45),   # Er schüttelt wieder den Kopf.
  ('mann', 11, 0.45),   # Er hat nicht allein getanzt.
  ('notruf', 7, 0.45),   # Hallo? Sind Sie noch dran?
  ('mann', 12, 0.45),   # Alles gut. Sie müssen niemanden schicken.
  ('notruf', 8, 0.45),   # Streife vierzehn? Bitte kommen.
  ('polizist', 0, 0.45),   # Zentrale, wir sind da. Im Vorgarten tanzen drei.
  ('notruf', 9, 0.45),   # Drei?
  ('polizist', 1, 0.45),   # Einer hat einen Schlafanzug an. Zentrale. Jetzt sehen sie un
]
EXTRA = {}
FILTER = {"notruf": "highpass=f=300,lowpass=f=3400", "mann": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=300,lowpass=f=3400"}
NACH = 3.0
PRAE = 'kopfueber-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
