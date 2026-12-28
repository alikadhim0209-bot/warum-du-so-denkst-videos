"""Drehbuch "Das erste Essen bei ihrer Familie" (buecher/kurz-f-gast.md). Grosse Namen sind stumme Bildstellen, Laenge in EXTRA."""
FOLGE = [
  ('DAMM', None, 0.0),      # ganz weit: Strasse im Meer, kleines Auto
  ('lena', 0, 0.0),         # Wenn das Wasser kommt, ist die Strasse weg. Bis morgen frueh.
  ('du', 0, 0.40),          # Und wenn ich deine Familie nicht mag?
  ('HUEGEL', None, 0.25),   # Auto faehrt den Huegel hinauf, das Meer schliesst sich
  ('DIELE', None, 0.0),     # Mutter stellt die roten Hausschuhe hin
  ('mutter', 0, 0.0),       # Schuhe aus. Die hier passen allen.
  ('REGAL', None, 0.20),    # das Regal voller leerer Maennerschuhe
  ('STUBE', None, 0.0),     # ganze Stube, weit
  ('lena', 1, 0.0),         # Mein Vater. Meine Mutter. Und Onkel Enno.
  ('du', 1, 0.55),          # Essen Sie nichts?
  ('enno', 0, 0.85),        # Spaeter. Ich hebe mir Platz auf.
  ('GABEL', None, 0.15),    # Vaters Gabel bleibt stehen, Welle an der Hauswand
  ('STILL1', None, 0.0),
  ('SCHRECK1', None, 0.0),  # Fensterladen, Lampe schwingt, der Schatten
  ('mutter', 1, 0.0),       # Enno. Nicht beim Essen.
  ('enno', 1, 0.45),        # Er sitzt an ihrem Tisch. Er darf es wissen.
  ('FLUT', None, 0.20),     # Sturmflut, das Haus als Insel
  ('enno', 2, 0.0),         # Das Meer hatte sie schon. ...
  ('du', 2, 0.60),          # Was denn?
  ('FOTOS', None, 0.25),    # Fotowand, Bild fuer Bild
  ('enno', 3, 0.0),         # Jemanden, den sie liebt.
  ('LEER', None, 0.10),     # der leere Haken neben dem letzten Bild, dann deine Fuesse
  ('SPRINGT', None, 0.0),   # Lena springt auf
  ('lena', 2, 0.0),         # Ich liebe ihn nicht! ...
  ('du', 3, 0.40),          # Lena?
  ('lena', 3, 0.55),        # Lauf.
  ('enno', 4, 0.75),        # Sie luegt jedes Jahr schlechter.
  ('AUS', None, 0.10),      # Licht aus, fast still
  ('SCHRECK2', None, 0.0),  # Blitz: Stuhl leer. Blitz: ueber dem ganzen Tisch
  ('RENNT', None, 0.0),     # durch die Diele
  ('HANG', None, 0.0),      # Sturm, den Huegel hinunter
  ('EINSTEIGEN', None, 0.0),
  ('LICHT', None, 0.0),     # Scheinwerfer: Strasse weg, sieben Maenner im Meer
  ('KOEPFE', None, 0.0),    # sie drehen die Koepfe
  ('lena', 4, 0.10),        # Nicht ins Wasser!
  ('STILL3', None, 0.20),   # Blick in den Rueckspiegel
  ('SCHRECK3', None, 0.0),  # er richtet sich auf der Rueckbank auf
  ('enno', 5, 0.12),        # Jetzt habe ich Hunger.
  ('WAHL', None, 0.15),     # Was tust du? 1 oder 2
]
EXTRA = dict(DAMM=2.9, HUEGEL=3.6, DIELE=2.6, REGAL=2.7, STUBE=3.2, GABEL=1.9, STILL1=1.0, SCHRECK1=2.7, FLUT=3.8, FOTOS=4.9, LEER=1.8, SPRINGT=1.0, AUS=1.7, SCHRECK2=3.8, RENNT=3.2, HANG=5.4, EINSTEIGEN=3.4, LICHT=3.6, KOEPFE=2.2, STILL3=2.0, SCHRECK3=2.656, WAHL=6.4)
_k = "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"
FILTER = dict(du=_k, lena=_k, mutter=_k, enno="highpass=f=55,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1:g=2")
NACH = 0.0; PRAE = 'gast-'; TEMPO = 1.0; FPS = 30; LAUT = {}
