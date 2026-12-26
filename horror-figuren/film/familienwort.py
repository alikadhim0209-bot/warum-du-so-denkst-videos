"""Drehbuch "An beiden Türen" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Deine Frau steht zweimal vor dem Haus.
  ('erz', 1, 0.45),   # Eine vorn, eine hinten. Und eine von beiden kommt aus dem Mo
  ('erz', 2, 0.45),   # Zum Glück habt ihr für solche Nächte ein geheimes Wort.
  ('du', 0, 0.45),   # Das Wort?
  ('vorn', 0, 0.45),   # Holunder. Mach auf, Schatz, ich bin klatschnass.
  ('erz', 3, 0.45),   # Richtig. Da rüttelt es hinten an der Küchentür.
  ('du', 1, 0.45),   # Erst das Wort!
  ('hinten', 0, 0.45),   # Welches Wort? Wir hatten nie eins!
  ('vorn', 1, 0.45),   # Hör nicht hin. Genau davor hab ich dich gewarnt.
  ('du', 2, 0.45),   # Wo haben wir geheiratet?
  ('vorn', 2, 0.45),   # Auf Amrum. Im Regen.
  ('hinten', 1, 0.45),   # Auf Amrum! Dir ist der Ring ins Watt gefallen!
  ('vorn', 3, 0.45),   # Das sieht sie auf dem Foto im Flur, Schatz.
  ('erz', 4, 0.45),   # Bei Tageslicht zerfällt das falsche Gesicht, hat deine Frau 
  ('erz', 5, 0.45),   # Sieben Uhr. Es wird hell. Und beide stehen noch da.
  ('erz', 6, 0.45),   # Die hinten hat Schlamm unter den Nägeln. Die vorn kennt das 
  ('erz', 7, 0.45),   # Da hört hinten das Weinen auf.
  ('hinten', 2, 0.45),   # Seit wann habt ihr dieses Wort?
  ('du', 3, 0.45),   # Seit drei Wochen. Seit du aus dem Moor zurück bist.
  ('hinten', 3, 0.45),   # Ich bin erst heute zurück.
  ('erz', 8, 0.45),   # Drei Wochen lang hast du mit der Falschen gelebt.
  ('vorn', 4, 0.45),   # Das Wort war meine Idee, Schatz. Damit du sie draußen lässt.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "vorn": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "hinten": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'familienwort-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
