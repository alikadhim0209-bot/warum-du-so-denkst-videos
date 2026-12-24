"""Drehbuch "Der Schluesseldienst": Nachts um drei laesst sich ein Mann ohne Ausweis eine Wohnung oeffnen. Er kennt jede Einzelheit."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('mann', 0, .70), ('schlosser', 0, .25), ('mann', 1, .30), ('schlosser', 1, .35), ('mann', 2, .25), ('schlosser', 2, .60), ('mann', 3, .40), ('schlosser', 3, .30), ('mann', 4, .30), ('schlosser', 4, .35), ('mann', 5, .40),
  ('schlosser', 5, .45), ('mann', 6, .40), ('schlosser', 6, .35), ('mann', 7, .30), ('schlosser', 7, .30), ('mann', 8, .30), ('schlosser', 8, .30), ('WERK', 0, .15), ('schlosser', 9, .05), ('mann', 9, .40), ('schlosser', 10, .40), ('mann', 10, .55),
  ('KLICK', 0, .15), ('schlosser', 11, .10), ('AUF', 0, .10), ('mann', 11, .15), ('WEG', 0, .15), ('schlosser', 12, .20), ('KNARZ', 0, .10), ('schlosser', 13, .15), ('LICHT', 0, .10), ('anna', 0, .30), ('schlosser', 14, .25), ('anna', 1, .35), ('schlosser', 15, .40), ('anna', 2, .45), ('schlosser', 16, .55),
  ('POCH', 0, .15), ('anna', 3, .15), ('LUKE', 0, .10), ('mann', 12, .20), ('mann', 13, .55)]
EXTRA = {'WERK': 2.6, 'KLICK': 1.3, 'AUF': 1.5, 'WEG': 3.6, 'KNARZ': 2.05, 'LICHT': 1.5, 'POCH': 1.5, 'LUKE': 1.7}
FILTER = {'mann': 'highpass=f=70,equalizer=f=3000:t=q:w=1:g=3', 'schlosser': 'highpass=f=70,equalizer=f=2900:t=q:w=1:g=2', 'anna': 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2'}
NACH = 5.0
PRAE = 'schluessel-'
TEMPO = 1.02
LAUT = {'M0': .95, 'S12': .85, 'S13': .85, 'S16': .85, 'A3': .85, 'A0': 1.2, 'S14': 1.1, 'S15': 1.1, 'M12': .95, 'M13': .95}
