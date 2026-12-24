"""Drehbuch "Klassentreffen": Reihenfolge der Zeilen und Ereignisse. Text und Regie stehen in klassentreffen.md."""
import json, os
k, v, s, a, d, f, m = 'kai', 'vera', 'steffi', 'marco', 'dennis', 'felix', 'miriam'
_z = {}
def L(n, p): i = _z.get(n, 0); _z[n] = i + 1; return (n, i, p)
def T(*q): return [L(x[0], x[1] + .13) if x[0] in (k, v, s, a, d, f, m) else (x[0], 0, x[1]) for x in q]   # .13 s mehr Luft vor jeder Zeile
FOLGE = T(('GUSS', 0), (k, .2), ('TITEL', .3), (v, .1), (k, .4), (s, .3), ('DAUMEN', .1), (a, .15), (d, .3), (f, .45), ('TUERAUF', .15), (m, .1), ('KREIS', .3), (s, .1), (f, .45), (k, .4), ('EINGIESSEN', .1), (f, .0), (k, .75), ('ANSTOSSEN', .1), (m, .3), (a, .45), ('ZUFALL', .5),
  ('RUETTELN', .2), (d, .1), (k, .3), (a, .3), ('NETZ', .15), (v, .0), (s, .35), ('HALL', .1), (f, .1), ('GLAS', .4), (m, .1), ('FOTO', .2), (k, .0), (m, .45), ('UHR', .5), (s, .1), (f, .45), ('REICHEN', .15), (v, .0), (d, .35), (m, .5), ('KLINGEL', .8), (a, .3), (f, .5), ('SEITE', .3), (d, .0),
  ('FLUR', .2), (m, .0), (k, .5), ('LACHEN', .15), (f, .3), (v, .5), ('HAKEN', .3), (s, .1), ('TUERSTOSS', .15), (f, .0), (m, .5), ('TAFEL1', .3), (k, .1), (f, .35), (v, .5), ('SCHRANK', .3), ('BUCH', .1), (v, .1), (m, .35), (v, .4), (m, .5), ('DUNKEL', .3),
  ('TAFEL2', .0), (d, .2), ('STAUB', .1), (a, .1), (k, .25), (a, .3), (d, .25), ('PACKEN', .05), ('KLIRR', .0), (s, .5), (a, .35), (f, .5), (d, .5), (m, .5), ('SCHAUT', .4), (m, .2), ('FENSTER', .35),
  ('BAENKE', .1), (m, .1), (k, .6), (a, .45), (s, .45), (k, .3), (v, .2), (a, .2), (d, .3), ('NACKEN', .1), (m, .3), (v, .5), (m, .5), ('WEG', .5), (f, .2), (s, .6), ('TOCK', .9), (k, .2), (d, .3), ('BUECKEN', .3), (m, .1),
  ('ABSTIEG', .3), (a, .0), ('UNTEN', .4), (f, .1), ('ENDE', .4), (d, .1), (m, .35), (v, .4), (m, .45), ('SENKT', .2), (k, .0), ('SCHIEBEN', .05), ('SCHLOSS', .2), ('KEGEL', .1), (k, .0), (s, .4), (v, .35), ('LAECHELN', .15),
  ('STRICHE', .2), (v, .0), (m, .3), (a, .5), (s, .6), (m, .5), ('HANDY', .7), (k, .1), ('WEICHT', .3), (d, .1), (m, .4), (d, .45), (v, .5), ('AUS', .2), (d, .1), ('TUERZU', .15), (a, .2), ('HAEMMERN', .15), (s, .3), ('FUESSE', .4),
  ('KRATZT', .1), (v, .1), ('FALSCH', .3), (v, .3), (k, .4), (s, .4), (a, .45), (d, .45), (m, .5), ('NICHTS', .1), (f, .0), ('LICHT', .7), ('RUECKBLICK', .1), (f, .3), (m, .6), (f, .6), (k, .6), ('GEHT', .4), (f, .1), ('ZIEHTZU', .1), (s, .1), (f, .6), ('SCHRITTE', .3), ('MORGEN', .3))
EXTRA = dict(GUSS=1.9, TITEL=3.4, DAUMEN=1.6, TUERAUF=2.0, KREIS=5.4, EINGIESSEN=4.4, ANSTOSSEN=2.8, ZUFALL=3.2, RUETTELN=3.4, NETZ=1.7, HALL=2.4, GLAS=2.6, FOTO=3.2, UHR=2.4, REICHEN=1.9, KLINGEL=3.0, SEITE=2.8, FLUR=6.2, LACHEN=1.6, HAKEN=5.2, TUERSTOSS=1.6, TAFEL1=2.0, SCHRANK=6.4, BUCH=5.8, DUNKEL=4.0, TAFEL2=2.0, STAUB=1.5, PACKEN=2.0, KLIRR=2.6, SCHAUT=2.4, FENSTER=5.0, BAENKE=3.8, NACKEN=1.8, WEG=4.2, TOCK=5.4, BUECKEN=2.6, ABSTIEG=6.2, UNTEN=1.8, ENDE=2.6, SENKT=1.6, SCHIEBEN=4.4, SCHLOSS=7.4, KEGEL=6.6, LAECHELN=3.0, STRICHE=2.4, HANDY=4.0, WEICHT=2.0, AUS=1.4, TUERZU=3.2, HAEMMERN=9.4, FUESSE=9.0, KRATZT=3.2, FALSCH=4.0, NICHTS=4.2, LICHT=5.6, RUECKBLICK=12.6, GEHT=5.8, ZIEHTZU=3.6, SCHRITTE=7.0, MORGEN=9.4)
_f = 'highpass=f={},equalizer=f=3000:t=q:w=1:g=2'
FILTER = {k: _f.format(70), v: _f.format(110), s: _f.format(120), a: _f.format(80), d: _f.format(75), f: _f.format(80), m: _f.format(110)}
NACH, PRAE, TEMPO = 5.0, 'klassentreffen-', 1.0
KUERZEL = {k: 'K', v: 'V', s: 'S', a: 'A', d: 'D', f: 'F', m: 'M'}   # A = Marco, M = Miriam
LAUT = {}
if __name__ == '__main__': print(_z)
