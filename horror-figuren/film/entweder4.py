"""Drehbuch "Entweder, oder", Fassung 3 (buecher/entweder-neu.md, pruefung/entweder-ali.md). Fuer plan-entweder4.py.
FOLGE: ('KEY', Pause davor) = Satz, ('NAME', Dauer, {Satz: Versatz}) = Bildstelle mit Saetzen darin."""
# Schnitte aus den neuen Aufnahmen: Schluessel -> (Rolle, Datei, von, bis, Text). Die alten Zeilen kommen aus film/stimme/entweder3-*.
NEU = {
  'KA': ('hana', 'hanaA', .56, 1.72, 'Tür auf.'), 'KB': ('hana', 'hanaA', 2.35, 3.12, 'Tür zu.'), 'KC': ('hana', 'hanaA', 3.52, 4.19, 'Licht aus.'), 'KD': ('hana', 'hanaA', 5.17, 5.92, 'Tür auf.'), 'KE': ('hana', 'hanaA', 6.32, 7.20, 'Tür zu.'), 'KF': ('hana', 'hanaA', 7.58, 8.40, 'Licht an.'),
  'KG': ('hana', 'hanaA', 8.96, 9.76, 'Mama.'), 'KH': ('hana', 'hanaA', 10.16, 11.04, 'Oder ich.'), 'KI': ('hana', 'hanaA', 11.44, 12.12, 'Mama.'), 'KJ': ('hana', 'hanaA', 12.38, 13.20, 'Oder ich!'), 'EIS': ('hana', 'hanaA', 14.95, 16.48, 'Deine Hand ist eiskalt.'), 'VORBEI': ('hana', 'hanaA', 18.53, 19.9, 'Jetzt ist es vorbei.'),
  'T1': ('hana', 'toete1', .08, 1.44, 'Ich töte ihn.'), 'T2': ('hana', 'toete1', 2.80, 3.88, 'Ich töte ihn.'), 'T3': ('hana', 'toete1', 4.96, 5.86, 'Ich töte ihn.'), 'T4': ('hana', 'toete1', 6.72, 7.72, 'Ich töte ihn!'), 'T5': ('hana', 'toete1', 8.64, 9.78, 'Ich töte ihn!'), 'T6': ('hana', 'toete1', 12.32, 13.85, 'ICH TÖTE IHN!'),
  'SEHE': ('mila', 'milaA', .08, 2.16, 'Ich sehe alles, was dir wehtut.'), 'TRAG': ('mila', 'milaA', 3.57, 6.56, 'Trag sie immer. Dann bin ich immer bei dir.'), 'DENKT': ('mila', 'milaA', 7.83, 11.36, 'Deine Mama denkt, du bist krank. Ich glaube dir.'), 'NURMICH': ('mila', 'milaA', 12.16, 13.92, 'Du brauchst nur noch mich.'),
  'BESSER': ('mila', 'milaA', 14.86, 15.96, 'Mir ging es nie besser.'), 'KOMME': ('mila', 'milaA', 16.93, 18.36, 'Gut. Ich komme mit.'), 'STILL': ('mila', 'milaA', 19.28, 21.75, 'Wenn es still wird, bin ich bei dir.'),
  'RUFT': ('mila', 'milaB', .32, 1.20, 'Hana …'), 'GESAGT': ('mila', 'milaB', 2.00, 3.86, 'Ich hab doch gesagt, ich bin bei dir.'), 'WEHGETAN': ('mila', 'milaB', 4.88, 6.64, 'Er hat mir wehgetan, Hana.'), 'SCHLAEFT': ('mila', 'milaB', 7.73, 9.92, 'Er schläft. Drei Häuser weiter.'), 'STERBEN': ('mila', 'milaB', 10.91, 12.04, 'Er muss sterben.'),
  'NEIN': ('mila', 'milaB', 13.04, 15.61, 'Nein … nein …'), 'LEBEN': ('mila', 'milaB', 15.76, 17.32, 'Lass Mama am Leben.'), 'ZUSCHAUT': ('mila', 'milaB', 18.47, 21.15, 'Töte den, der gerade zuschaut.'),
  'KNEIN': ('ken', 'ken', .96, 1.88, 'Nein, nein!'), 'GELACHT': ('ken', 'ken', 3.28, 5.68, 'Sie wollte das! Sie hat dabei gelacht!'), 'GUT': ('erika', 'erika', .32, 2.80, 'Mila? Geht es Ihnen nicht gut?'), 'LUEGT': ('links', 'links', .32, 1.48, 'Sie lügt.'), 'RAUS': ('rechts', 'rechts', .24, 2.00, 'Raus mit ihr! Raus!'), 'TML': ('links', 'tl1', .085, 1.44, 'Töte Mama.'), 'TMR': ('rechts', 'tr1', .245, 1.52, 'Töte Mama.'),
}
HALB = {'H6': 2}   # nur der erste Satz (Woerter 0..2)
FOLGE = [
  # 1 Anfang: Kens Wohnzimmer
  ('WACHT', 1.1), ('K4', 0), ('H0', .25), ('WURF', 2.55), ('H1', .20), ('K0', .55), ('FERNSEHER', 2.9),
  # 2 Tag 1
  ('KLINGEL', 8.0), ('E0', .1), ('M0', .25), ('TREPPE', 1.0), ('L0', .1), ('R0', .1), ('H2', .15),
  ('TUER', 17.4, {'KA': 2.75, 'KB': 4.35, 'KC': 6.55, 'KD': 8.65, 'KE': 9.85, 'KF': 11.75, 'KG': 13.0, 'KH': 13.95, 'KI': 14.95, 'KJ': 15.70}),
  ('KOMMT', 3.7), ('NIMMT', 4.0), ('M1', .1), ('M5', .2), ('SCHEIBE', 2.9), ('H4', .1), ('SEHE', .35), ('HEREIN', 2.6), ('E3', 0),
  # 3 Tag 3
  ('ESSEN', 3.2), ('E2', 0), ('H5', .45), ('LAECHELT', 1.5), ('BETT', 5.0), ('TRAG', 0), ('BAD', 1.0), ('LUEGT', 0), ('RAUS', .1), ('H10', .1),
  # 4 Tag 5
  ('NACHT', 4.2), ('DENKT', 0), ('FASST', 2.3), ('EIS', 0), ('NURMICH', .3), ('MORGENS', 2.4), ('GUT', 0), ('BESSER', .7), ('STARR', 1.0),
  # 5 Tag 7
  ('HANDY', 2.2), ('TUERKEN', 1.6), ('K5', 0), ('K1', .25), ('KOMME', .5), ('BEUGT', 1.9), ('STILL', 0), ('GEHEN', 9.2),
  # 6 Sie spuert es
  ('SPUELT', 7.0), ('RUFT', 0), ('STOCKT', 5.6), ('H6', 0), ('AUGEN', 2.4),
  # 7 Geist
  ('GEISTS', 4.0), ('GESAGT', 0), ('GEISTF', 6.0), ('WEHGETAN', 0), ('GEISTB', 5.2), ('SCHLAEFT', 0), ('GEISTH', 4.6), ('STERBEN', 0),
  ('SECHS', 26.6, {'T1': 1.3, 'T2': 5.1, 'T3': 9.0, 'T4': 12.9, 'T5': 16.6, 'T6': 21.2}),
  # Messer aus dem Block, barfuss zur Haustuer hinaus (Tuer bleibt offen)
  ('MESSER', 3.6), ('HINAUS', 3.8),
  # 8 Kens Haus
  ('WEG', 6.0), ('KENTUER', 4.6), ('BINDET', 15.0), ('SEITEN', 2.3), ('K3', 0), ('H7', .35), ('ZERRT', 3.4), ('GELACHT', 0), ('K6', .45), ('LACHT', 17.6), ('KREISELT', 3.4),
  # 9 Schluss
  ('HEIM', 4.0), ('DANACH', 5.6), ('VORBEI', 0), ('PAUSE', 3.6), ('REIF', 1.8), ('VIER', 6.0), ('LICHT', 1.3), ('E1', 0), ('BEUGEN', 1.5), ('TML', 0), ('ERSCHEINT', 4.0), ('NEIN', 0), ('LEBEN', .55), ('STARRT', 4.6), ('ZUSCHAUT', 0), ('HAELT', 1.5), ('SCHWARZ', .8),
]
MIT = {'TMR': ('TML', .02)}   # gleichzeitig mit einem anderen Satz
FILTER = 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'
FPS, NACH = 30, 0
# Pegel gegen die normale Sprechlautheit (1 = -18.8 dB). Die sechs: jede mindestens 3 dB lauter als die davor
LAUT = {'T1': .16, 'T2': .245, 'T3': .39, 'T4': .62, 'T5': 1.16, 'T6': 2.15, 'RUFT': .55, 'SCHLAEFT': .85, 'E1': .5, 'NEIN': .85, 'KA': .55, 'KB': .6, 'KC': .65, 'KD': .75, 'KE': .8, 'KF': .85, 'STILL': .8, 'EIS': .9, 'VORBEI': .8}
# Ein Lachen am Stueck, endet in einer Atemluecke: (Datei, von, bis, Versatz im Block LACHT, Pegel Anfang, Pegel Ende)
LACHPAUSE = (6.24, .74)   # Luftholen vor dem ersten Stich: in der Luecke zwischen zwei Lachern (s im Lachen, Laenge)
LACHER = [('lach1', 0, 13.72, .7, 1.0, 2.6)]
