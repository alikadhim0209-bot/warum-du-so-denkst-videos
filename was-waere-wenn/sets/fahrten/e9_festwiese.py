"""Fahrten Festwiese, Folge 9. a = Sonne 33 Grad, b = Wolke (keine Schlagschatten), c = Abendsonne 19 Grad. Rasen z .4, Mulde vor und unter dem Haeuschen z 0.
Alles auf Achse x 0: Sonne aus -y, Licht nach (+.12, +.99). Muendung Monika (0, -7.9, 1.55); Kante y -.62 (z .4), Fuss y -.45 (z 0), Bretterwand y 0.
GEPRUEFTE STANDORTE (mit Testpuppen; x, y, z):
  zaun, zaunnah, rasen, kabine: DU (-14.4, 6.6, .4), JULE (-13.2, 6.2, .4), BRANDT an der Umkleidetuer (-15.3, 10.4, .4), WIEBKE am Stand (-5.2, 6.9, .4)
  wiese, wiesenah, gegenwiese: DU (-7.0, 3.7, .4), JULE (-7.0, 2.35, .4); in wiesenah passt eine Person ganz ins Bild. Stange, WIEBKE dahinter (12.25, 5.25, .4)
  stand, standnah: DU (-6.4, 5.0, .4), BECKER hinter dem Tisch (-5.2, 6.95, .4), Tischplatte z 1.18
  haus, volk: Publikum x -/+3.6 .. 5.4, y -8 .. -1.8. Gasse frei. lauf: DU laeuft auf x .2 von y -5.2 bis -.75
  tuer: DU (.1, -.75, .4). tuerauf: Tuer 74 Grad nach innen offen, ENTE (.1, .92, .03) im Lichtpunkt (Anker lichtpunkt)
  monika: PAPA (-1.25, -9.3, .4), JULE (-2.0, -8.9, .4) steht vorn im Bild
  wand, wandnah, prof, profnah, vorn, fuss: DU (0, -.3, 0), WIEBKE (0, -.68, .4). gegen: DU (0, -.3, 0), ueber ihm Monika, ueber ihr die Sonne
  b_zwei, b_du, b_wiebke, b_seite, b_ente, c_zwei: DU sitzt (-.5, -.55), WIEBKE sitzt (.5, -.55), Sitz z .4, Fuesse z 0; ENTE (0, -.05, 0)
  c_schatten, c_paar, c_gegen (Kapitel 23): DU (-4.6, -1.6, .4), WIEBKE (-3.65, -1.6, .4), beide blick 0. c_kratz, c_kratznah sind ueberholt (DU stuende in Wiebkes Schatten)
Zifferblatt Kirche: Mitte (14.70, 28.70, 10.35 + Boden, genau in ANKER uhr_kirche), Halbmesser 1.28, zeigt nach (-1, -1), Neigung 0. In b_seite, c_an, c_kratz liegen die Tueren LINKS (Blick nach +x)."""
_hell = lambda: zustand('zu', wirft=False)   # wiese, wiesenah, gegenwiese, stand, standnah: Haeuschen ohne Schlagschatten im Gras
_D, _J, _W, _P, _B, _BR = DU, JULE, WIEBKE, PAPA, BECKER, BRANDT
_zu, _auf, _ohne, _liegt = (lambda: zustand('zu')), (lambda: zustand('auf')), (lambda: zustand('zu', False)), (lambda: zustand('zu', False, True))
_wiese = [P(_D, -7.0, 3.7, .4), P(_J, -7.0, 2.35, .4), P(_W, 12.25, 5.25, .4)]
_zaun = [P(_D, -14.4, 6.6, .4), P(_J, -13.2, 6.2, .4), P(_W, -5.2, 6.9, .4)]
_moni = [P(_P, -1.25, -9.3, .4), P(_J, -2.0, -8.9, .4)]
_volk = [P((1.3 + (i * 37 % 6) * .1, ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i % 4]), s * (3.75 + .8 * (i % 3)), -7.8 + i * .55, .4) for i in range(11) for s in (-1, 1)]
_final = [P(_D, 0, -.3, 0), P(_W, 0, -.68, .4)]
_sitz = [P(_D, -.5, -.55, 0, 'sitz'), P(_W, .5, -.55, 0, 'sitz'), ente_puppe(0, -.05)]
_kratz = [P(_W, -2.2, -1.3, .4), P(_D, -2.2, -.45, .4)]


def F(id, a, b, linse, weg=None, art=0, puppen=(), vorher=None, **k):
    """weg: Meter heran (art 0) oder nach rechts (art 1); None = steht"""
    S = [(a, b, linse)]
    if weg:
        S.append(((ran if art == 0 else quer)(a, b, weg), b, linse))
    Q('e9_festwiese', id, *S, puppen=puppen, vorher=vorher, **k)


if ANSICHT == 'a':
    F('zaun', (-17.2, 4.9, 1.95), (-12.6, 7.5, 1.25), 28, .6, 0, _zaun, _zu)
    F('zaunnah', (-12.0, 4.4, 1.8), (-14.4, 6.8, 1.35), 31, .3, 0, _zaun, _zu)
    F('rasen', (-16.4, 5.4, 2.15), (-14.0, 7.3, .5), 31, None, 0, _zaun[:1], _zu)
    F('kabine', (-17.8, 6.2, 1.85), (-15.6, 11, 1.6), 29, .5, 1, [P(_BR, -15.3, 10.4, .4)], _zu)
    F('kirche', (-10, 4, 2.0), (16, 30, 10.5), 45, None, 0, (), _zu)
    F('wiese', (-10.4, 2.3, 2.0), (-6.6, 3.2, 1.5), 28, .5, 0, _wiese, _hell)
    F('wiesenah', (-9.0, 2.6, 1.8), (-6.9, 3.5, 1.55), 32, .25, 0, _wiese, _hell)
    F('gegenwiese', (-4.0, 1.9, 1.85), (-7.0, 3.4, 1.5), 30, -.4, 1, _wiese, _hell)
    F('stange', (7.6, 1.2, 1.5), (12, 5.2, 2.6), 27, None, 0, [P(_W, 12.25, 5.25, .4)], _zu)
    F('stand', (-9.6, 4.2, 1.95), (-5.6, 6.0, 1.5), 28, .6, 0, [P(_D, -6.4, 5.0, .4), P(_B, -5.2, 6.95, .4), P(_W, 12.25, 5.25, .4)], _hell)
    F('standnah', (-7.9, 4.4, 1.75), (-5.8, 6.0, 1.5), 31, .25, 0, [P(_D, -6.4, 5.0, .4), P(_B, -5.2, 6.95, .4)], _hell)
    F('haus', (-2.7, -8.3, 2.25), (.5, .4, 1.1), 26, .8, 0, _volk, _zu)
    F('tuer', (-2.1, -3.2, 1.75), (.1, -.1, .95), 30, .3, 0, [P(_D, .1, -.75, .4)], _zu)
    F('tuerauf', (-2.1, -3.2, 1.75), (.1, -.1, .95), 30, .3, 0, [ente_puppe(.1, .92, .03)], _auf)
    F('monika', (-2.5, -5.9, 1.8), (.1, -9.6, 1.4), 29, .4, 1, _moni, _zu)
    F('volk', (.9, -7.4, 1.95), (-5.0, -4.4, 1.5), 26, .5, 1, _volk, _zu)
    Q('e9_festwiese', 'lauf', ((-2.6, -8.2, 1.7), (.2, -5.7, 1.2), 28), ((-2.4, -4.6, 1.6), (.2, -2.1, 1.1), 28), ((-2.3, -2.9, 1.5), (.2, -.4, 1.0), 28), puppen=[P(_D, .2, -5.2, .4), P(_D, .2, -1.7, .4)], vorher=_zu,
      reserve=[{'pos': (-2.52, -6.6, 1.65), 'ziel': (.2, -4.1, 1.15), 'linse': 28}, {'pos': (-2.45, -5.5, 1.62), 'ziel': (.2, -3.0, 1.12), 'linse': 28}], flicken=9)   # Reservebilder schliessen das Loch unten links bei u .1 bis .4
    F('gegen', (.35, 1.75, 1.78), (0, -9, 3.97), 20, None, 0, _final[:1] + _moni, _ohne)
    F('wand', (-1.7, -3.1, 1.7), (.1, 0, 1.05), 31, .25, 0, _final[:1], _zu)
    F('wandnah', (-.75, -1.75, 1.75), (.05, 0, 1.68), 33, None, 0, _final[:1], _zu)
    F('prof', (3.5, -1.1, 1.35), (0, -.5, 1.1), 30, .4, 0, _final, _zu)
    F('profnah', (2.0, -1.0, 1.75), (0, -.5, 1.6), 33, None, 0, _final, _zu)
    F('vorn', (.9, 1.55, 1.45), (-.05, -.6, 1.4), 30, .2, 0, _final + _moni[:1], _ohne)
    F('fuss', (1.5, -1.7, .95), (0, -.55, .3), 33, None, 0, _final, _zu)
    F('dach', (-6.5, 2.6, 2.0), (18, -26, 7.5), 38, None, 0, (), _zu)
if ANSICHT == 'b':
    F('b_haus', (-2.7, -8.3, 2.25), (.5, .4, 1.1), 26, .8, 0, _final, _zu)
    F('b_wand', (-1.7, -3.1, 1.7), (.1, 0, 1.05), 31, .25, 0, (), _zu)
    F('b_fall', (-3.2, -5.2, 1.9), (.2, .6, 1.2), 28, None, 0, _final, _ohne)
    F('b_papa', (-2.5, -5.9, 1.8), (.1, -9.6, 1.4), 29, .4, 1, _moni[:1], _liegt)
    F('b_zwei', (-1.4, 2.3, 1.35), (0, -.55, .95), 30, .4, 1, _sitz, _liegt)
    F('b_du', (1.45, .95, 1.4), (-.5, -.55, 1.1), 32, .2, 0, _sitz, _liegt)
    F('b_wiebke', (-1.55, .85, 1.15), (.5, -.55, 1.3), 32, .2, 0, _sitz, _liegt)
    F('b_seite', (-4.6, -1.5, 1.7), (.4, -.3, .7), 27, .7, 0, _sitz, _liegt)
    F('b_ente', (.35, 1.6, .85), (0, -.2, .3), 33, None, 0, _sitz, _liegt)
if ANSICHT == 'c':
    F('c_an', (-9, -1.0, 2.6), (2, 1.5, .4), 25, .9, 0, _sitz, _liegt)
    F('c_zwei', (-1.4, 2.3, 1.35), (0, -.55, .95), 30, .4, 1, _sitz, _liegt)
    F('c_kratz', (-7.4, 1.0, 2.1), (-2.2, .7, .7), 27, .5, 0, _kratz, _liegt)
    F('c_kratznah', (-4.6, -.2, 1.7), (-2.2, -.8, 1.45), 31, .2, 0, _kratz, _liegt)
    # Kapitel 23: DU und WIEBKE nebeneinander quer zur Sonne (sonst stuende DU in Wiebkes Schatten und haette keinen)
    _quer = [P(_D, -4.6, -1.6, .4), P(_W, -3.75, -1.6, .4)]
    F('c_schatten', (-8.0, -6.0, 3.4), (-4.7, -.4, .8), 30, .4, 0, _quer, _liegt)
    F('c_paar', (-4.9, -4.7, 1.9), (-4.15, -1.6, 1.6), 31, .25, 1, _quer, _liegt)
    F('c_gegen', (-3.0, 1.5, 1.75), (-4.15, -1.6, 1.6), 31, .2, 0, _quer, _liegt)
    F('c_ente', (.35, 1.6, .85), (0, -.2, .3), 33, None, 0, _sitz, _liegt)
