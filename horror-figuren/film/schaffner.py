"""Drehbuch "Der letzte Schaffner": Im Nachtzug bittet ein Fremder eine junge Frau, so zu tun, als kenne sie ihn."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('fremder', 0, .75), ('nele', 0, .35), ('fremder', 1, .22), ('nele', 1, .30), ('fremder', 2, .28), ('nele', 2, .25), ('fremder', 3, .40), ('nele', 3, .40),
  ('KNIPS', 0, .45), ('fremder', 4, .20), ('AUF', 0, .35), ('schaffner', 0, .15), ('nele', 4, .30), ('schaffner', 1, .35), ('fremder', 5, .22), ('schaffner', 2, .50), ('nele', 5, .55), ('schaffner', 3, .40), ('nele', 6, .50), ('schaffner', 4, .75),
  ('schaffner', 5, .50), ('fremder', 6, .20), ('schaffner', 6, .30), ('nele', 7, .25), ('ZERREN', 0, .05), ('fremder', 7, .10), ('schaffner', 7, .45), ('ZU', 0, .15),
  ('nele', 8, .55), ('ANRUF', 0, .30), ('papa', 0, .10), ('nele', 9, .25), ('papa', 1, .45), ('nele', 10, .30), ('papa', 2, .55), ('nele', 11, .45), ('ZETTEL', 0, .30), ('nele', 12, .15), ('papa', 3, .35), ('TOT', 0, .05), ('KNIPS2', 0, .45), ('AUF2', 0, .45), ('schaffner', 8, .75)]
EXTRA = {'KNIPS': .85, 'AUF': 1.0, 'ZERREN': .7, 'ZU': .9, 'ANRUF': 2.1, 'ZETTEL': 1.5, 'TOT': 1.2, 'KNIPS2': 1.0, 'AUF2': 1.5}
FILTER = {'nele': 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2', 'fremder': 'highpass=f=65,equalizer=f=160:t=q:w=1:g=2,equalizer=f=2900:t=q:w=1:g=3', 'schaffner': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'papa': 'highpass=f=90,equalizer=f=2600:t=q:w=1:g=2'}
NACH = 4.4
PRAE = 'zug-'
TEMPO = 1.02
LAUT = {'F0': .95, 'F1': .85, 'F2': .85, 'F4': .85, 'N1': .8, 'F6': 1.25, 'F7': 1.55, 'N7': 1.35, 'N12': .85, 'P3': 1.2, 'S6': 1.1}   # Schreie lauter, Gefluester leiser
