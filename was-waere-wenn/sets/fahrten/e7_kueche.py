"""Kamerafahrten Kueche bei Nacht (Folge 7), Kapitel 18. Alle Fahrten als Entwurf gerechnet und mit Testpuppe und siebzehn Testzeitungen angesehen.

SHOT:  S(1, 'e7_kueche_a', { fahrt: 'e7_kueche_tot' }, k => { k.weg([0, 1, 'lin']); ... })      tisch steht: k.weg(.5)
BAUEN: python3 sets/e7_kueche.py --view a --fahrt du,tisch,tot,ueber      (ohne --final = Entwurf)

  tot     Lichtinsel in der dunklen Kueche, 35 cm heran
  du      DU nah von rechts vorn, im Hintergrund dunkles Fenster
  tisch   STEHT. Platte von oben mit Platz fuer siebzehn Zeitungen
  ueber   ueber DUs Schulter auf den Tisch

DU sitzt [1.05, .6], legs 'sit', seat 96 (wie beim selben Stuhl in Folge 1), blick 0 bis -30 | Papa auf dem zweiten Stuhl [2.85, .7]
Tisch: Mitte [1.98, .62], Platte z .748, Halbmesser .62 (etwas groesser als in 'kueche'). Raster der Zeitungen siehe RASTER: vier Reihen 3 + 5 + 5 + 4, je .19 x .25 m.
Die Zeitungen liegen NICHT im Set (nur in der Probe), sie kommen als Requisit. Schatten der Figuren blaeulich.
"""
_D = '#1f9d8f'
_S = 'e7_kueche'
# Raster fuer siebzehn Zeitungen (Format .19 x .25 m, Platte z .748): vier Reihen von hinten nach vorn
RASTER = [(1.98 + (i - (n - 1) / 2) * .212, .62 + y) for y, n in ((.4, 3), (.133, 5), (-.133, 5), (-.4, 4)) for i in range(n)]
if ANSICHT == 'a':
    _z = []
    if os.environ.get('E7_PROBE') and not os.environ.get('E7_LEER'):
        for _i, (_x, _y) in enumerate(RASTER):
            g1.bau(lambda: g1.zeitung(.19, .25, True, _i), _x, _y, .748, (_i * 37 % 7) - 3)
    _p = [(1.05, .6, 0, 1.7, _D, 'sitz')]
    Q(_S, 'tot', ((-.6, -2.6, 1.6), (1.8, .7, .95), 28), ((-.33, -2.37, 1.55), (1.8, .7, .96), 28), puppen=_p)
    Q(_S, 'du', ((2.05, -.85, 1.2), (1.15, .62, 1.08), 29), ((1.98, -.75, 1.2), (1.13, .62, 1.09), 29), puppen=_p)
    Q(_S, 'tisch', ((1.9, -.8, 1.65), (1.95, .6, .76), 30))
    Q(_S, 'ueber', ((.35, -.35, 1.5), (2.1, .72, .8), 30), ((.45, -.42, 1.52), (2.1, .7, .8), 30), puppen=_p)
    # Folge 10, Teil C, Kapitel 15: wie 'ueber', aber mit Mamas ganzem Kopf; und die Kuechenzeile mit dem Wasserkocher (Requisite) nah
    Q(_S, 'e10c_ueber', ((.12, -.62, 1.46), (2.1, .72, .98), 29), ((.22, -.6, 1.46), (2.1, .72, .98), 29), puppen=_p)
    Q(_S, 'e10c_kocher', ((-.05, .5, 1.42), (.86, 2.15, 1.08), 34), ((.03, .62, 1.41), (.86, 2.15, 1.08), 34))
