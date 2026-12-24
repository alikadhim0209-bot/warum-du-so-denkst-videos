"""Drehbuch "Das Logbuch" (siehe leuchtturm.md). (Sprecher, Zeile, Pause davor); GROSS = stumme Handlung mit Dauer aus EXTRA.
jette1 = Jette Teil 1-5 (J..), spaet = Jette Teil 6-10 (S..), xtom = Toms Ruf um 2 Uhr (X0), T0 = derselbe Ruf am Schluss."""
def _(s): return [(a[0], int(a[1]) if a[0].islower() else 0, float(a[-1])) for a in (x.split() for x in s.strip().replace('\n', ',').split(',') if x.strip())]
E, J, S, T, F, X = 'enno', 'jette1', 'spaet', 'tom', 'funk', 'xtom'
FOLGE = _('''KLOPF1 0, enno 0 .1, jette1 0 .55, enno 1 .3, jette1 1 .3, WELLE1 .1, RINGEN 0, RIEGEL1 0, REIN1 0, STERN1 0, enno 2 .3, jette1 2 .35, UHR4 .1, SCHLAG11 0, enno 3 .1, jette1 3 .35
GRIFF1 .1, enno 4 0, jette1 4 .25, SCHLAG12 .2, jette1 5 0, enno 5 .5, jette1 6 .4, enno 6 .6, LOS1 .2, SCHLAG13 0, SCHREIB1 0, ZU1 0, enno 7 .1, jette1 7 .5, enno 8 .5, GEHT1 .2, SCHLAG14 0, RUETTEL 0, jette1 8 0, GIBTNACH .2, STEGLEER 0, jette1 9 0
RUHE .7, UHRSTELL 0, BILD 0, jette1 10 0, AUFSCHLAG .3, jette1 11 0, LIES1 .1, jette1 12 0, SCHRIFT .3, jette1 13 0, FINGER .3, jette1 14 0, SPRUNG1 .3, DUNKEL 0
TREPPE1 0, OBEN1 0, SICHERUNG 0, LINSE 0, AMFUNK 0, jette1 15 0, funk 0 .6, jette1 16 .3, funk 1 .3, jette1 17 .3, funk 2 .7, STILLE1 .1, funk 3 0, jette1 18 .8, funk 4 .7, RAUSCH 0, RIEGEL2 0
STUBE4 0, jette1 19 0, BLICKBUCH .1, jette1 20 0, TASSE .2, WARTEN 0, ATMET 0, PFIFF 0, KLIRR 0, SCHERBEN 0, jette1 21 0, KNARR .2, jette1 22 0
SPUREN .5, jette1 23 0, HOCH5 .2, ENDE5 0, JACKE 0, FOTO 0, jette1 24 0, ZURUECK .2, jette1 25 0, RUNTER .3, SCHRITTE 0, RENNT 0
RAUS6 0, STEG6 0, spaet 0 0, DREI6 .3, xtom 0 .2, WEICHT .1, spaet 1 0, WELLE6 .2, REIN6 0, LEER6 0
ZU7 0, RENN7 0, WIE5 0, GALERIE 0, WURF 0, spaet 2 0, DREHT7 .1, spaet 3 0, STIEFEL .3, ROT 0, OFEN 0, spaet 4 0, BRENNT .1, SCHLAG3 0
FOTO8 0, spaet 5 0, DREHFOTO .1, LISTE 0, spaet 6 0, BEGREIFT .1, spaet 7 0, NIMMT .3, spaet 8 0, WARNT .3, TROPFEN 0, ERSTARRT 0, ECHO 0, spaet 9 0, spaet 10 .4, VIER .1, DREI8 0
RUECKEN 0, spaet 11 0, tom 1 .55, spaet 12 .3, tom 2 .3, WELLE9 .1, spaet 13 0, STILL9 .1, SIEHT9 0, RIEGEL9 0, REIN9 0, tom 3 0, SCHLAG91 .2, GRIFF9 0, spaet 14 0, tom 4 .25, SCHLAG92 .1, spaet 15 0, tom 5 .3, spaet 16 .7, tom 6 .4, LANGE .2, LOS9 0, SCHLAG93 0, SCHREIB9 0, NIMMTBILD 0, spaet 17 .1, tom 7 .4, spaet 18 .5, GEHT9 .2, SCHLAG94 0
STEG10 0, DREI10 0, tom 0 .2, ERKENNT .1, GEHT10 0, LICHT10 0, spaet 19 0, TOMALLEIN .4, TOMBUCH 0, tom 8 0, SEITE10 .2, AUS 0''')
EXTRA = dict(KLOPF1=3.6, WELLE1=2.6, RINGEN=2.8, RIEGEL1=1.8, REIN1=3.0, STERN1=1.5, UHR4=1.5, SCHLAG11=2.0, GRIFF1=.9, SCHLAG12=1.8, LOS1=2.0, SCHLAG13=1.6, SCHREIB1=5.6, ZU1=1.8, GEHT1=2.8, SCHLAG14=1.6, RUETTEL=2.0, GIBTNACH=2.2, STEGLEER=4.0,
  RUHE=3.2, UHRSTELL=3.0, BILD=4.0, AUFSCHLAG=3.2, LIES1=.8, SCHRIFT=6.0, FINGER=2.4, SPRUNG1=1.6, DUNKEL=1.8, TREPPE1=6.0, OBEN1=2.6, SICHERUNG=2.4, LINSE=5.5, AMFUNK=2.2, STILLE1=2.2, RAUSCH=2.2, RIEGEL2=2.0,
  STUBE4=1.8, BLICKBUCH=1.0, TASSE=2.4, WARTEN=6.0, ATMET=1.4, PFIFF=1.4, KLIRR=1.2, SCHERBEN=2.4, KNARR=2.2, SPUREN=4.4, HOCH5=4.4, ENDE5=2.8, JACKE=2.6, FOTO=3.4, ZURUECK=2.2, RUNTER=3.6, SCHRITTE=3.0, RENNT=1.8,
  RAUS6=3.2, STEG6=3.4, DREI6=2.4, WEICHT=2.6, WELLE6=2.6, REIN6=2.6, LEER6=2.8, ZU7=4.2, RENN7=4.2, WIE5=2.4, GALERIE=2.2, WURF=2.6, DREHT7=1.4, STIEFEL=3.0, ROT=3.6, OFEN=2.8, BRENNT=4.8, SCHLAG3=3.4,
  FOTO8=2.4, DREHFOTO=2.4, LISTE=5.0, BEGREIFT=1.6, NIMMT=4.2, WARNT=3.6, TROPFEN=3.0, ERSTARRT=2.0, ECHO=5.6, VIER=2.2, DREI8=2.4, RUECKEN=.6, WELLE9=2.4, STILL9=2.6, SIEHT9=2.2, RIEGEL9=1.6, REIN9=3.4, SCHLAG91=1.8, GRIFF9=.8, SCHLAG92=1.6, LANGE=4.4, LOS9=2.0, SCHLAG93=1.5, SCHREIB9=5.0, NIMMTBILD=3.0, GEHT9=2.6, SCHLAG94=2.2,
  STEG10=3.0, DREI10=2.2, ERKENNT=3.2, GEHT10=4.4, LICHT10=3.2, TOMALLEIN=3.2, TOMBUCH=2.2, SEITE10=4.6, AUS=1.8)
EXTRA = {k: round(v*1.1, 2) for k, v in EXTRA.items()}
_f = 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'
FILTER = {E: _f, J: 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2', S: 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2', T: _f, X: _f, F: 'highpass=f=300,lowpass=f=3400'}
NACH = 5.6; PRAE = 'turm-'; TEMPO = 1.0
LAUT = {}
