"""Folge 7: vor der Baeckerei, sieben Uhr frueh, tiefe goldene Sonne von links. Umbau von sets/baeckerei.py Ansicht b (bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt). Nur Ansicht a.
Welt: Fassade y 2.2, Gehweg y -1.4..2.2 (z .02), Bordstein y -1.63..-1.41 (Oberkante z .04), Fahrbahn y -8.8..-1.6 (z -.1), gegenueber Gehweg y -10.6..-8.8.
Frei: x -3..3, y -1.4..1.0 (bis auf Aufsteller (1.75, 1.3) und Kuebel an der Wand). Broetchen (Sitz) (-.55, -1.1) und (.65, -1.1), Jules Rad (2.0, -.55) oder am Laden (-2.4, 1.3). Fuesse der Sitzenden auf der Fahrbahn: z -.1, y -1.85."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, sonnen_weg, fahrten
_ERS = [
    ("VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None", "VIEW = 'b'"),
    ("        x = -9 + (j % 2) * .3\n        while x < 9:", "        x = -14 + (j % 2) * .3\n        while x < 14:"),
    ("box(0, .4, -.1, 19, 4.4, .09, '#a18a6c', 0)", "box(0, .5, -.1, 60, 4.2, .09, '#a18a6c', 0)"),
    ("    for i in range(20):\n        box(-9.2 + i * .95, -1.52", "    for i in range(32):\n        box(-14.7 + i * .95, -1.52"),
    ("box(0, -5.2, -.2, 40, 7.2, .1,", "box(0, -5.2, -.2, 120, 7.2, .1,"),
    ("    placed(rad, -2.55, 1.25, 6, z=.02, s=1.1)\n", ""),
    ("('MOHN-', .56, .12, '#fff6e6')", "('WARME', .56, .12, '#fff6e6')"),
    ("placed(aufsteller, 1.45, 1.0, 10, z=.02, s=1.08)", "placed(aufsteller, 1.75, 1.3, 10, z=.02, s=1.0)"),
    ("    lamp_post(-3.5, 1.75, 3.3, c='#2f6e68')\n", "    lamp_post(-3.75, 1.75, 3.3, c='#2f6e68')\n"),
    ("    for x, y, z, s in ((-9, 26, 13, 1.3), (9, 26, 14, 1.4)):\n        cloud(x, y, z, s)\n", ""),
]
exec(compile(quelle('baeckerei', _ERS, bis="    light_day(sun=(48, 0, 28), power=3.3"), 'baeckerei.py', 'exec'), globals())
from bl import *
import bl
# ---------- weiter weg: Nachbarhaeuser, Baeume, Huegel, Gegenseite ----------
for x, w, r_, sh, c in ((-13.0, '#ffe09a', '#cf5638', '#3f7fd1', 3), (13.4, '#bfe0a0', '#c65a3a', '#fff1d6', 3), (-20, '#f7b0a0', '#a9483a', '#fff1d6', 3), (20.4, '#a8d4ea', '#b8503a', '#fff1d6', 3), (-27, '#a9d8c8', '#c65a3a', '#fff1d6', 3), (27.4, '#ffd9a0', '#a9483a', '#3f8f88', 3)):
    house(x, 4.9, 6.2, 5, 5.3, wall=w, roof=r_, cols=c, shutters=sh)
for x in range(-36, 38, 9):
    tree(x + 1.5, 12, 7.5, '#458f33', s=2)
for x in (-9.65, 10.05, -16.5, 16.9):
    tree(x, 6.5, 5.2, '#4f9e35', s=1.1)
box(0, -9.7, -.08, 120, 1.8, .1, mat('#dcb681', .9, noise=.12, noise_scale=3), .02); box(0, -8.78, -.16, 120, .2, .2, '#c9c0b6', .02)
box(0, -30, -.12, 160, 40, .08, mat('#6fb944', .95, noise=.2), 0); hedge(-9, -11, 9, -11, 1.0, .7, '#4d9a3a')
box(0, 42, -.14, 200, 80, .08, mat('#6fb944', .95, noise=.2), 0)
for i in range(-14, 15):                                                     # Mittellinie
    box(i * 1.9, -5.2, -.1, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
random.seed(7)
for _ in range(500):                                                         # Splitt, Laub in der Rinne
    box(random.uniform(-5, 5), random.uniform(-4.4, -1.8), -.1, .025, .018, .004, random.choice(['#8d93aa', '#5d637a', '#99a0b4']), 0, random.uniform(0, 90))
for _ in range(38):
    x, y = random.uniform(-5, 5), random.choice([random.uniform(-2.1, -1.72), random.uniform(-1.3, 1.6)])
    o = ball(x, y, .03 if y > -1.6 else -.09, .045, random.choice(['#e8a03a', '#ffc24a', '#8eb84b', '#d8743a']), scale=(1, .55, .15), sub=2); o.rotation_euler = (0, 0, random.random() * 6)
for i in range(6):                                                           # Gully
    box(-2.6 + i * .08, -1.83, -.1, .03, .2, .012, '#4d5268', 0)
sonnen_weg()
himmel([(0, '#ffd690'), (.07, '#ffdfa6'), (.24, '#d9e2f0'), (.55, '#8fc4f0'), (.9, '#6fb0ea')], .7)
bl._sun((66, 0, -64), 4.0, '#ffb964', 2)                                     # golden, tief von links vorn
camera((-1.9, -4.5, 1.05), (.1, -1.2, .68), 30)
render('e7_baeckerei', 'a', {'du': (-.55, -1.1, .02), 'jule': (.65, -1.1, .02), 'rad': (2.0, -.55, .02), 'ladentuer': (2.42, 1.3, .02), 'strasse': (0, -2.4, -.1)}, exposure=-.05)
