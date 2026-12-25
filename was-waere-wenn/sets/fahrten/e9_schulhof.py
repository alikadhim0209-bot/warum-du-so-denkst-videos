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
