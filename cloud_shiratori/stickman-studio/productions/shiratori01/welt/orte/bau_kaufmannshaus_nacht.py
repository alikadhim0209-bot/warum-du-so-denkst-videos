import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 39-45: Kaufmannshaus bei Nacht 1933 – Mond, Schnee, zweistöckiges Haus mit Balkon + Laden, Nachbarhäuser, Bonsai-Kiefern, rote Laterne, Hoftor."""
def bau():
    boden('schnee', 80, 70, '#cfd9ea', rough=1.0, loc=(0, 5)); boden('weg', 5, 50, '#bfc9d9', z=.02, dicke=.06, loc=(0, 0))
    haus_jp('hauptHaus', (0, 8, 0), 12, 8, 3.3, wand='#c8bda4', stockwerke=2, balkon=True, fenster_glow=True)
    box('ladentuer', (0, 3.92, 1.1), (1.4, .1, 2.2), M('#fff0b0', emit=.9, name='ladenlicht'))
    for sx in (-5, 5): haus_jp(f'nachbar{sx}', (sx * 2.1, 9, 0), 8, 7, 3.0, wand='#8a8f9a', stockwerke=1, fenster_glow=False, schnee=True, rotz=0)
    for i, x in enumerate((-16, 16)): haus_jp(f'fern{i}', (x * 1.5, 16, 0), 9, 7, 3.2, wand='#7f8594', stockwerke=2, fenster_glow=False)
    # Mauer vor dem Haus mit Tor
    mauer('hofmauer_l', (-14, 1), (-1.6, 1), 1.9, '#8a7c66', .4); mauer('hofmauer_r', (1.6, 1), (14, 1), 1.9, '#8a7c66', .4)
    box('tor_pf1', (-1.6, 1, 1.4), (.3, .35, 2.8), M(HOLZ_D)); box('tor_pf2', (1.6, 1, 1.4), (.3, .35, 2.8), M(HOLZ_D)); box('tor_balken', (0, 1, 2.9), (3.8, .4, .25), M(HOLZ_D))
    box('tor_l', (-.8, .95, 1.1), (1.5, .08, 2.2), M('#4a3322'), rot=(0, 0, 0)); box('tor_r', (.8, .95, 1.1), (1.5, .08, 2.2), M('#4a3322'))
    # Bonsai-Kiefern mit Schnee
    for i, x in enumerate((-4.5, 4.5)):
        cyl(f'kiefer_s{i}', (x, 3.0, .6), .09, 1.2, M('#3a2a1e'), verts=6, rot=(0, 8 * (1 if x > 0 else -1), 0))
        for k in range(3): sph(f'kiefer{i}{k}', (x + (k - 1) * .5, 3.0, 1.35 + k * .15), .45, M('#2a5a42', .9), scale=(1.4, 1, .5), seg=7); sph(f'ksn{i}{k}', (x + (k - 1) * .5, 3.0, 1.55 + k * .15), .38, M(SCHNEE, 1.0), scale=(1.3, .9, .3), seg=6)
    laterne_papier('lat_tor', (-1.9, .7, 2.5), .22, '#c0302a'); laterne_papier('lat_haus', (4.5, 3.6, 2.5), .2, '#d8782a')
    mond = sph('mond', (-25, 60, 35), 3.2, M('#f4f1e0', emit=2.2, name='mond'), seg=14); META['mond_pos_t3'] = t3((-25, 60, 35))
    lampe('mondlicht', (-25, 50, 35), '#a8bce8', 400, .1, flackern=False)
    rnd = random.Random(8)
    for i in range(70): sph(f'stern{i}', (rnd.uniform(-60, 60), 70, rnd.uniform(10, 50)), .12, M('#ffffff', emit=2), seg=4)
    npc('kaufmannssohn', (4.3, 2.2, 0), 'idle', dreh=180, notiz='steht am Tor mit Laterne, entdeckt die Einbrecher'); npc('komplize', (-1.2, -6, 0), 'walk', weg=[(-1.2, -6, 0), (-.8, -.5, 0)], tempo=.45, notiz='Einbrecher 1'); npc('komplize', (-3.2, -6.5, 0), 'walk', weg=[(-3.2, -6.5, 0), (-1.8, -.2, 0)], tempo=.45, notiz='Einbrecher 2 (Shiratori als Einbrecher: Figur shiratori statt komplize + dunkles Tuch)')
    wolken_schnee_hinweis(900, 'sanft')
    sun_probe('#8fa8e8', 2.2, (50, 20, 20)); himmel('#18223e', nebel=('#18223e', 40, 120))
    META['notiz'] = 'Jahr 1933; Einblender "1933" in Three.js; Haus-Vorderseite = -Y.'
bauen('12_kaufmannshaus_nacht', ((0, -14, 3.0), (0, 8, 3.2), 28), '#18223e', bau, cam2=((-6, -3.5, 1.6), (3.5, 6, 1.8), 30))
