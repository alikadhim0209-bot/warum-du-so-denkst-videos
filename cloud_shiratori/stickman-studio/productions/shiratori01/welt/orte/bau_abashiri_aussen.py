import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 0-5, 204-217, 270-282: Abashiri von oben – sternförmiger Zellenbau um einen Turm, Schnee, Tannen, Scheinwerfer, Außenmauer + Tor."""


def bau():
    boden('schnee', 260, 260, SCHNEE, rough=1.0)
    ziegel, dach = M(ZIEGEL, .95), M('#b8c4dc', .8)
    # Turm in der Mitte
    cyl('turm', (0, 0, 7), 2.6, 14, ziegel, r2=2.2, verts=12)
    cyl('turm_kranz', (0, 0, 14.2), 3.3, .5, M('#6e3c30'), verts=12)
    cyl('turm_glas', (0, 0, 15.6), 2.7, 2.2, M('#ffe9b0', emit=1.1, name='turm_glas'), verts=12)
    cyl('turm_dach', (0, 0, 17.8), 3.3, 1.6, M('#3a3f4e'), r2=.2, verts=12)
    lampe('turm_licht', (0, 0, 15.6), '#fff1c8', 120, .3, flackern=False)
    # Scheinwerferkegel (dreht sich)
    kegel = cyl('kegel', (0, 0, 0), .25, 40, M('#fff4d0', emit=.35, alpha=.28, name='kegel'), r2=3.2, verts=14, rot=(90, 0, 0))
    kegel.location = (0, -20, 15.6)
    h = grp('scheinwerfer', (0, 0, 15.6)); kegel.parent = h; kegel.location = (0, -20, 0); anim(h, 'rotate', achse='z', grad_pro_s=24)
    # 5 Zellenflügel (Block 1-5), Stern
    for i in range(5):
        a = i * 72 + 18; g = grp(f'fluegel{i}', (0, 0, 0), a)
        box(f'f{i}_koerper', (0, -22, 3.2), (6.4, 34, 6.4), M('#8f6a58', .95), parent=g)
        r = giebel(f'f{i}_dach', (0, 0, 0), 7.4, 34, 2.4, dach, ueber=.3); r.parent = g; r.location = (0, -22, 6.4)
        s = giebel(f'f{i}_schnee', (0, 0, 0), 7.3, 33.5, 2.3, M(SCHNEE, 1), ueber=.35); s.parent = g; s.location = (0, -22, 6.55)
        for k in range(11):
            for sx in (-3.25, 3.25):
                box(f'f{i}_fe{k}_{sx}', (sx, -8 - k * 2.9, 4.0), (.04, 1.0, 1.2), M('#ffc66a', emit=1.1, name='fe'), parent=g)
        box(f'f{i}_lichtband', (0, -22, 7.6), (.6, 33, .3), M('#e9d9a0', emit=.7, name='oberlicht'), parent=g)
    # Außenmauer + Tor + Wachtürmchen
    e = 62
    for (a, b) in (((-e, -e), (e, -e)), ((e, -e), (e, e)), ((e, e), (-e, e)), ((-e, e), (-e, -e))):
        mauer('mauer', a, b, 5.0)
    box('tor', (0, -e, 2.2), (9, 1.1, 4.4), M('#2a1d18', .8)); box('tor_bogen', (0, -e - .2, 4.7), (10.5, 1.4, 1.2), M('#6e3c30'))
    for sx in (-e, e):
        for sy in (-e, e):
            box(f'wachhaus{sx}{sy}', (sx, sy, 7), (3.4, 3.4, 4), M('#5a4636'), bevel=.1); giebel(f'wh_dach{sx}{sy}', (sx, sy, 9), 4.4, 4.4, 1.6, M('#3a3f4e'), ueber=.3)
            lampe(f'wh_l{sx}{sy}', (sx, sy, 7.4), '#ffd08a', 25, .2)
    # Tannen außerhalb
    wald((0, 0), 120, 90, 6, 12, 7, frei=lambda x, y: max(abs(x), abs(y)) < 76)
    # Schneehügel
    for i in range(14): schneehaufen(f'hug{i}', (random.Random(i).uniform(-110, 110), random.Random(i + 40).uniform(-110, 110), 0), random.Random(i).uniform(5, 10), 2.2)
    for i in range(4): npc('waerter', (-e + 4 + i * 28, -e + 3, 5.4), 'walk', weg=[(-e + 4 + i * 28, -e + 3, 5.4), (-e + 20 + i * 28, -e + 3, 5.4)], tempo=.7, notiz='Wachgang oben auf der Mauer')
    wolken_schnee_hinweis(1400)
    sun_probe('#9fb3ff', 3.5, (55, 20, 30)); himmel('#273257', nebel=('#273257', 90, 260))
    META['notiz'] = 'Mauerkrone z=5.1; Tor an -Y (Three.js +Z). Scheinwerfer-Kegel: Knoten anim_scheinwerfer dreht um Z.'


bauen('01_abashiri_aussen', ((0, -105, 78), (0, 0, 2), 30), '#273257', bau, cam2=((-30, -75, 4), (0, -20, 8), 32))
