"""Fahrten Schulhof, Folge 9. f_ = frueh (Sonne 10 Grad), t_ = Vormittag (21 Grad); f_ und t_ nie im selben Aufruf. Boden z 0."""
_S = 'e9_schulhof'
_bank = [P(WIEBKE, 0, .5), P(DU, .75, .5)]
_treppe = [P((1.35 + .08 * (i * 7 % 4), ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i % 4]), -6.5 + .62 * i, 7.7, .15) for i in range(6)] + [P((1.4 + .07 * (i * 5 % 4), ('#7fb0e0', '#e0806a', '#c9a0d8', '#e8b050')[i % 4]), -6.2 + .62 * i, 8.3, .45) for i in range(5)]
_foto = _treppe + [P(DU, -4.6, 6.6, .33), P(JULE, -3.75, 6.7), P((1.5, '#7fb0e0'), -5.4, 6.8)]
_lernt = [P((1.35 + .08 * (i * 7 % 4), ('#c9a0d8', '#e8b050', '#7fb0e0')[i % 3]), -6.4 + .8 * i, (7.85, 8.2)[i % 2], (.15, .45)[i % 2], 'sitz') for i in range(5)]
if FRUEH:
    F9(_S, 'f_tot', (-5.2, -6.4, 2.3), (.8, 2.4, .8), 26, .9, 1, [P(DU, .7, .4), P(JULE, 1.65, .75)])
    F9(_S, 'f_boden', (-.6, -3.2, 2.2), (1.2, .4, .15), 30, puppen=[P(DU, .75, .5)])
    F9(_S, 'f_treppe', (-2.4, 2.4, 1.6), (-5.0, 8.0, .9), 27, -.7, 1, _lernt)
else:
    F9(_S, 't_tot', (-5.2, -6.4, 2.3), (.8, 2.4, .8), 26, .9, 1, _bank)
    F9(_S, 't_boden', (-.6, -3.2, 2.2), (1.2, .4, .15), 30, puppen=[P(DU, .75, .5)])
    F9(_S, 't_bank', (.35, -3.4, 1.35), (.45, .55, 1.0), 30, .25, 0, _bank + [P(BECKER, 5.0, 9.8, -.12)])
    F9(_S, 't_banknah', (.3, -2.2, 1.5), (.45, .5, 1.4), 33, puppen=_bank)
    F9(_S, 't_ruecken', (-2.3, -1.0, 1.5), (.1, .4, 1.25), 31, .3, 0, _bank)
    F9(_S, 't_foto', (-4.2, 2.3, 1.55), (-5.0, 8.0, 1.15), 27, .3, 0, _foto)
    F9(_S, 't_fotonah', (-4.0, 4.6, 1.5), (-5.0, 7.0, 1.3), 31, puppen=_foto)
    F9(_S, 't_seite', (-8.0, 4.6, 1.5), (-4.2, 6.6, 1.15), 29, .3, 0, _foto + [P(BRANDT, -4.6, 3.6)])
# ---------- Teil A: Blick fast laengs der Sonne, DUs Schatten steht dadurch aufrecht und lesbar im Bild. DU bei (-2.4, -1.9) ----------
for _v in ['f_' if FRUEH else 't_']:
    F9(_S, _v + 'aboden', (-5.4, -3.9, 3.0), (.3, -1.35, .1), 30, .35, 0, [P(DU, -2.4, -1.9)])
    F9(_S, _v + 'atot', (-6.6, -5.2, 2.9), (.6, -.7, .55), 25, .9, 1, [P(DU, -2.4, -1.9)])
# ---------- Teil A, Kapitel 06: Klasse links im Profil, Kamera und BRANDT (-4.6, 3.6) rechts im Bild ----------
if not FRUEH:
    F9(_S, 't_aseite', (-7.7, 2.9, 1.55), (-4.2, 5.5, 1.15), 26, .3, 0, _foto + [P(BRANDT, -4.6, 3.6)])
if not FRUEH:   # nur Pflaster: Kopf und Hand von DUs Schatten gross (Schatten von TA.hof)
    F9(_S, 't_aschatten', (-3.6, -3.2, 2.9), (.05, -2.0, 0), 40, .2, 0, [P(DU, -2.4, -1.9)])
if FRUEH:       # Teil A, Kapitel 05: DUs sitzender Schatten gross, DU links, JULE (-1.2, -3.85) rechts
    F9(_S, 'f_a5nah', (-4.7, -3.7, 2.75), (-.75, -2.15, .1), 28, .2, 0, [P(DU, -2.4, -1.9), P(JULE, -1.2, -3.85)])
if not FRUEH:   # Teil A, Kapitel 01
    from e9_g2hilfe import Q as _Q
    _dir, _g = (-.6, .8), lambda u: (-1.2 - 2.3 * u, 1.6 + 3.07 * u)                          # Weg von WIEBKE zur Schultuer, u 0..1 = 3,8 m
    def _gk(u, _g=_g, _dir=_dir):
        x, y = _g(u)
        return ((x - 2.05 * _dir[0], y - 2.05 * _dir[1], 1.5), (x + .5 * _dir[0], y + .5 * _dir[1], 1.28), 31)
    _Q(_S, 't_agang', _gk(0), _gk(.5), _gk(1), puppen=[P(WIEBKE, *_g(0))])                    # Kamera geht hinter WIEBKE her
    F9(_S, 't_alauf', (-.2, 1.25, 1.35), (3.3, 4.0, 1.0), 28, .3, 0, [P(DU, 3.0, 3.6)])       # DU rennt von hinten rechts heran
    F9(_S, 't_awiebke', (2.3, -2.7, 1.55), (.0, .5, 1.15), 28, .3, 0, [P(WIEBKE, 0, .5)])      # WIEBKE wartet, Gesicht dreiviertel
    F9(_S, 't_ageht', (.3, -4.9, 1.9), (.75, .1, .7), 28, .25, 0, [P(WIEBKE, -.3, -.6), P(DU, .6, -.6)])   # wie t_bank, weiter weg: Platz fuer DUs Schatten vor der Bank
if not FRUEH:   # Folge 14, Kapitel 01: DU (-1.9, .6) wirft das kleine Brot in die Tonne (-.9, .6)
    F9(_S, 't_b14tonne', (-.6, -2.5, 1.45), (-1.3, .7, .95), 29, .3, 0, [P(DU, -1.9, .6)])
    F9(_S, 't_b14hand', (-1.73, .12, 1.72), (-1.73, .72, 1.0), 36, .05, 0, [])
if not FRUEH:   # Folge 14, Kapitel 02 (Teil B): Bank schraeg von vorn, JULE links (1.1, .95), DU rechts (1.1, .15), beide sitzen und schauen nach -x
    F9('e9_schulhof', 't_b_bank', (-1.8, -1.55, 1.3), (1.05, .62, .93), 31, .5, 0, [P(JULE, 1.1, .95, .45, 'sitz'), P(DU, 1.1, .15, .45, 'sitz')])
    F9('e9_schulhof', 't_b_banknah', (-1.25, -.85, 1.2), (1.05, .62, 1.12), 30, .3, 0, [P(JULE, 1.1, .95, .45, 'sitz'), P(DU, 1.1, .15, .45, 'sitz')])
if not FRUEH:   # Folge 19: DU auf der Bank (Sitz (1.15, .5), Blick -x), schraeg von vorn, hinten Zaun und Strasse
    F9(_S, 't_e19bank', (-1.55, -1.3, 1.3), (1.0, .5, .83), 30, .35, 0, [P(DU, 1.0, .5, 0, 'sitz')])
    F9(_S, 't_e19hand', (-.35, -.35, 1.05), (.98, .48, .52), 40, .2, 0)      # nah: die Hand auf der Bank
if not FRUEH:   # Folge 19, Kapitel 08 (Teil B)
    F9(_S, 't_e19weit', (-4.3, -5.4, 2.0), (.55, 1.0, .75), 28, 1.5, 0, [P(DU, 1.0, .5, 0, 'sitz')])       # Hof voll, Bank rechts der Mitte, heran
    F9(_S, 't_e19leerbank', (-.85, -1.05, .8), (.9, .2, .62), 27, .15, 0)      # tief und nah: der leere Platz gross
    F9(_S, 't_e19gesicht', (-1.0, -.35, 1.12), (.95, .82, 1.12), 34, .25, 0)                              # DUs Gesicht auf der Bank
    F9(_S, 't_e19fleck', (-.72, -.62, .95), (.42, .72, .05), 36, .18, 0)                                    # Pflaster vor DUs Schuhen: der nasse Fleck
    F9(_S, 't_e19lauf', (1.9, -4.3, 1.75), (-.55, 3.4, .95), 25, -.8, 0, [P(DU, 1.0, .5, 0, 'sitz')])      # es klingelt: alle laufen zur Schultuer
for _v in ['f_' if FRUEH else 't_']:   # Folge 19, Kapitel 09 (Teil B): Kreide auf dem leeren Hof. Boden x -4,2..0,5, y -3..1,4, Schrift liest man von -y aus
    F9(_S, _v + 'e19kweit', (-4.6, -5.0, 2.5), (.1, .9, .35), 28, .8, 0)
    F9(_S, _v + 'e19kname', (-.1, -1.85, 2.1), (-.15, .8, .05), 37, .25, 0)
    F9(_S, _v + 'e19ktext', (-.32, -3.05, 2.1), (-.36, -.42, .05), 37, .25, 0)
    F9(_S, _v + 'e19kbild', (-.15, -4.65, 2.3), (-.2, -1.85, .05), 35, .25, 0)
    F9(_S, _v + 'e19kbild2', (-.3, -4.65, 2.3), (-.35, -2.4, .05), 31, .15, 0)
    F9(_S, _v + 'e19knein', (-.1, -6.3, 2.6), (-.15, -3.6, .05), 35, .3, 0)
    F9(_S, _v + 'e19kdu', (-.95, -1.3, .85), (-.78, .92, .3), 20, .12, 0)                        # DU kniet rechts neben der Schrift
    F9(_S, _v + 'e19kauch', (-1.15, -4.45, .85), (-1.05, -2.52, .3), 20, .12, 0)
    F9(_S, _v + 'e19kzwei', (-4.75, -3.44, .85), (-4.6, -1.27, .3), 20, .12, 0)                       # wie kdu, zweite Spalte (Pfeffer)
    F9(_S, _v + 'e19kgesicht', (-1.35, -3.75, .82), (.1, -2.75, .62), 34, .15, 0)
    F9(_S, _v + 'e19kspalte', (-4.1, -3.15, 2.3), (-4.2, -.7, .05), 35, .3, 0)
    F9(_S, _v + 'e19kpfeffer', (-4.05, -5.2, 2.3), (-4.15, -2.65, .05), 35, .25, 0)
    from e9_g1hilfe import Q as _Q19
    _Q19(_S, _v + 'e19kso', ((-4.85, -5.44, .85), (-4.75, -3.28, .3), 20), ((-4.5, -5.2, .85), (-4.4, -3.45, .1), 26), ((-3.85, -4.8, .8), (-3.75, -3.75, .03), 32), ((-3.55, -4.42, .5), (-3.5, -3.88, .0), 36))    # heran an die ganz kleine Schrift
    F9(_S, _v + 'e19kalles', (-2.4, -8.9, 4.5), (-2.3, -1.95, .1), 29, .7, 0)                      # alles auf einmal, DU klein auf der Bank
    F9(_S, _v + 'e19kschuh', (-.15, -.42, .62), (.3, .68, .1), 34, .15, 0)
    F9(_S, _v + 'e19bank', (-1.55, -1.3, 1.3), (1.0, .5, .83), 30, .35, 0)
if not FRUEH:   # Folge 19, Kapitel 07 (Teil B): Anton (4.5, 3.5), DU als Kreidelinie daneben (5.15, 3.4)
    F9(_S, 't_e19anton', (4.0, .55, 1.32), (4.55, 3.5, 1.02), 30, .5, 0)
    F9(_S, 't_e19anah', (4.25, 1.95, 1.25), (4.72, 3.5, 1.12), 30, .15, 0)      # nah auf Anton, DU dahinter
    F9(_S, 't_e19leer', (4.7, 1.55, 1.28), (4.98, 3.45, 1.12), 32, .3, 0)
