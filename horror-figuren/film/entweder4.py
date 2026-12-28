"""Drehbuch "Entweder, oder", Fassung 3 (buecher/entweder-neu.md, pruefung/entweder-ali.md). Fuer plan-entweder4.py.
FOLGE: ('KEY', Pause davor) = Satz, ('NAME', Dauer, {Satz: Versatz}) = Bildstelle mit Saetzen darin."""
# Schnitte aus den neuen Aufnahmen: Schluessel -> (Rolle, Datei, von, bis, Text). Die alten Zeilen kommen aus film/stimme/entweder3-*.
NEU = {
  # Alis Aenderung vom 28.12.: geht/bleibt, Tuer, Licht, Mama in einem Atemzug (10,8 s), „Ich toete ihn“ fuenfmal in 5,9 s. Beide Aufnahmen bleiben im Takt (GENAU)
  'H2': ('hana', 'hana_schnell', .06, 4.10, 'Entweder sie geht. Oder sie bleibt. Geht. Bleibt. Geht. Bleibt.'),
  'KA': ('hana', 'hana_schnell', 4.17, 4.76, 'Tür auf.'), 'KB': ('hana', 'hana_schnell', 4.76, 5.30, 'Tür zu.'), 'KC': ('hana', 'hana_schnell', 5.38, 5.98, 'Licht aus.'), 'KD': ('hana', 'hana_schnell', 6.02, 6.58, 'Tür auf.'), 'KE': ('hana', 'hana_schnell', 6.58, 7.12, 'Tür zu.'), 'KF': ('hana', 'hana_schnell', 7.21, 7.80, 'Licht an.'),
  'KG': ('hana', 'hana_schnell', 8.01, 8.50, 'Mama,'), 'KH': ('hana', 'hana_schnell', 8.50, 9.20, 'oder ich?'), 'KI': ('hana', 'hana_schnell', 9.30, 9.905, 'Mama,'), 'KJ': ('hana', 'hana_schnell', 9.905, 10.72, 'oder ich!'), 'EIS': ('hana', 'hanaA', 14.95, 16.48, 'Deine Hand ist eiskalt.'), 'VORBEI': ('hana', 'hanaA', 18.53, 19.9, 'Jetzt ist es vorbei.'),
  'T1': ('hana', 'hana_toete', .06, 1.34, 'Ich töte ihn.'), 'T2': ('hana', 'hana_toete', 1.63, 2.48, 'Ich töte ihn.'), 'T3': ('hana', 'hana_toete', 2.61, 3.38, 'Ich töte ihn.'), 'T4': ('hana', 'hana_toete', 3.41, 4.445, 'Ich töte ihn!'), 'T5': ('hana', 'hana_toete', 4.46, 5.70, 'ICH TÖTE IHN!'),
  'SEHE': ('mila', 'milaA', .08, 2.16, 'Ich sehe alles, was dir wehtut.'), 'TRAG': ('mila', 'milaA', 3.57, 6.56, 'Trag sie immer. Dann bin ich immer bei dir.'), 'DENKT': ('mila', 'milaA', 7.83, 11.36, 'Deine Mama denkt, du bist krank. Ich glaube dir.'), 'NURMICH': ('mila', 'milaA', 12.16, 13.92, 'Du brauchst nur noch mich.'),
  'BESSER': ('mila', 'milaA', 14.86, 15.96, 'Mir ging es nie besser.'), 'KOMME': ('mila', 'milaA', 16.93, 18.36, 'Gut. Ich komme mit.'), 'STILL': ('mila', 'milaA', 19.28, 21.75, 'Wenn es still wird, bin ich bei dir.'),
  'RUFT': ('mila', 'milaB', .32, 1.20, 'Hana …'), 'GESAGT': ('mila', 'milaB', 2.00, 3.86, 'Ich hab doch gesagt, ich bin bei dir.'), 'WEHGETAN': ('mila', 'milaB', 4.88, 6.64, 'Er hat mir wehgetan, Hana.'), 'SCHLAEFT': ('mila', 'milaB', 7.73, 9.92, 'Er schläft. Drei Häuser weiter.'), 'STERBEN': ('mila', 'milaB', 10.91, 12.04, 'Er muss sterben.'),
  'NEIN': ('mila', 'milaB', 13.04, 15.61, 'Nein … nein …'), 'LEBEN': ('mila', 'milaB', 15.76, 17.32, 'Lass Mama am Leben.'), 'ZUSCHAUT': ('mila', 'mila_abo', .04, 3.04, 'Töte den, der nicht abonniert hat.'),
  'KNEIN': ('ken', 'ken', .96, 1.88, 'Nein, nein!'), 'GELACHT': ('ken', 'ken', 3.28, 5.68, 'Sie wollte das! Sie hat dabei gelacht!'), 'GUT': ('erika', 'erika', .32, 2.80, 'Mila? Geht es Ihnen nicht gut?'), 'LUEGT': ('links', 'links', .32, 1.48, 'Sie lügt.'), 'RAUS': ('rechts', 'rechts', .24, 2.00, 'Raus mit ihr! Raus!'), 'TML': ('links', 'tl1', .085, 1.44, 'Töte Mama.'), 'TMR': ('rechts', 'tr1', .245, 1.52, 'Töte Mama.'),
}
GENAU = ('hana_schnell', 'hana_toete', 'mila_abo')   # Schnitte genau an den Pausen, Abstaende wie gesprochen
STICHE = (7.7, 9.25, 10.35, 11.35, 12.6)   # Treffer im Block LACHT, der letzte geht an den Kopf
HALB = {'H6': 2}   # nur der erste Satz (Woerter 0..2)
FOLGE = [
  # 1 Anfang: Kens Wohnzimmer
  ('WACHT', 1.1), ('K4', 0), ('H0', .25), ('WURF', 2.55), ('H1', .20), ('K0', .55), ('FERNSEHER', 2.9),
  # 2 Tag 1
  ('KLINGEL', 8.0), ('E0', .1), ('M0', .25), ('TREPPE', 1.0), ('L0', .1), ('R0', .1), ('H2', .15),
  ('TUER', 8.0, '@hana_schnell', -3.21),
  ('KOMMT', 1.8), ('NIMMT', 4.0), ('M1', .1), ('M5', .2), ('SCHEIBE', 2.9), ('H4', .1), ('SEHE', .35), ('HEREIN', 2.6), ('E3', 0),
  # 3 Tag 3
  ('ESSEN', 3.2), ('E2', 0), ('H5', .45), ('LAECHELT', 1.5), ('BETT', 5.0), ('TRAG', 0), ('BAD', 1.0), ('LUEGT', 0), ('RAUS', .1), ('H10', .1),
  # 4 Tag 5
  ('NACHT', 4.2), ('DENKT', 0), ('FASST', 2.3), ('EIS', 0), ('NURMICH', .3), ('MORGENS', 2.4), ('GUT', 0), ('BESSER', .7), ('STARR', 1.0),
  # 5 Tag 7
  ('HANDY', 2.2), ('TUERKEN', 1.6), ('K5', 0), ('K1', .25), ('KOMME', .5), ('BEUGT', 1.9), ('STILL', 0), ('GEHEN', 7.4),
  # 6 Sie spuert es
  ('SPUELT', 7.0), ('RUFT', 0), ('STOCKT', 5.6), ('H6', 0), ('AUGEN', 2.4),
  # 7 Geist
  ('GEISTS', 4.0), ('GESAGT', 0), ('GEISTF', 6.0), ('WEHGETAN', 0), ('GEISTB', 5.2), ('SCHLAEFT', 0), ('GEISTH', 4.6), ('STERBEN', 0),
  ('SECHS', 9.2, '@hana_toete', 1.1),
  # Messer aus dem Block, barfuss zur Haustuer hinaus (Tuer bleibt offen)
  ('MESSER', 3.6), ('HINAUS', 3.8),
  # 8 Kens Haus
  ('WEG', 6.0), ('KENTUER', 4.6), ('BINDET', 15.0), ('SEITEN', 2.3), ('K3', 0), ('H7', .35), ('ZERRT', 3.4), ('GELACHT', 0), ('K6', .45), ('LACHT', 16.4), ('KREISELT', 3.4),
  # 9 Schluss
  ('HEIM', 4.0), ('DANACH', 5.6), ('VORBEI', 0), ('PAUSE', 3.6), ('REIF', 1.8), ('VIER', 6.0), ('LICHT', 1.3), ('E1', 0), ('BEUGEN', 1.5), ('TML', 0), ('ERSCHEINT', 4.0), ('NEIN', 0), ('LEBEN', .55), ('STARRT', 4.6), ('ZUSCHAUT', 0), ('HAELT', 1.5), ('SCHWARZ', .8),
]
MIT = {'TMR': ('TML', .02)}   # gleichzeitig mit einem anderen Satz
FILTER = 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'
FPS, NACH = 30, 0
# Pegel gegen die normale Sprechlautheit (1 = -18.8 dB). Die fuenf: jede mindestens 3 dB lauter als die davor
LAUT = {'T1': .30, 'T2': .44, 'T3': .68, 'T4': 1.05, 'T5': 2.15, 'H2': .55, 'RUFT': .55, 'SCHLAEFT': .85, 'E1': .5, 'NEIN': .85, 'KA': .62, 'KB': .66, 'KC': .7, 'KD': .78, 'KE': .84, 'KF': .92, 'KG': .95, 'KH': 1.0, 'KI': 1.15, 'KJ': 1.35, 'STILL': .8, 'EIS': .9, 'VORBEI': .8}
# Ein Lachen am Stueck, endet in einer Atemluecke: (Datei, von, bis, Versatz im Block LACHT, Pegel Anfang, Pegel Ende)
LACHPAUSE = (6.24, .74)   # Luftholen vor dem ersten Stich: in der Luecke zwischen zwei Lachern (s im Lachen, Laenge)
LACHER = [('lach1', 0, 13.72, .7, 1.0, 2.6)]
