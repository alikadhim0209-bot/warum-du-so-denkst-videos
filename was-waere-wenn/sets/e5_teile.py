"""Folge 5: gemeinsame Teile der Aussenkulissen (Schnee, Tannen, Papas Lieferwagen). Nur zum Einbinden, keine eigene Kulisse."""
from bl import *


def zustand(erlaubt, standard):
    """Anfangsbuchstabe der verlangten Fahrten (bzw. --zustand) = Zustand der Kulisse."""
    a = sys.argv
    if '--fahrt' not in a:
        return a[a.index('--zustand') + 1][0] if '--zustand' in a else standard
    z = {w[0] for w in a[a.index('--fahrt') + 1].split(',')}
    assert len(z) == 1 and z <= set(erlaubt), 'Nur Fahrten mit gleichem Anfangsbuchstaben (%s) in einem Aufruf' % ', '.join(erlaubt)
    return z.pop()


def schnee():
    return mat('#e9efff', .95, noise=.06, noise_scale=1.3, bump=.12)


def schneehaube(x, y, z, rx, ry, rz, lumpy=.12):
    return ball(x, y, z, 1, schnee(), scale=(rx, ry, rz), lumpy=lumpy, sub=4)


def tanne(x, y, h, c='#3b8a68', weiss=True, z0=0):
    cyl(x, y, z0, .13, h * .2, mat('#7a4f30'))
    for i in range(4):
        z, r = z0 + h * .1 + i * h * .2, h * .3 * (1 - i * .21)
        cyl(x, y, z, r, h * .32, mat(c, .9, noise=.2, noise_scale=5), r2=r * .22, bevel=.03, seg=20)
        if weiss:
            cyl(x, y, z + h * .12, r * .72, h * .225, schnee(), r2=r * .2, bevel=.04, seg=20)


def lieferwagen(x, y, verschneit=False, licht=False):
    """Papas rostroter Lieferwagen, Laenge 4.2 laengs x, Schnauze nach links, Fahrertuer auf der Seite nach -y (Flaeche y-.88)."""
    R, D, C, G = mat('#c0562f', .4), mat('#8f3d22', .45), mat('#fff0d6', .5), mat('#33415f', .12)
    prism([(-2.1, .36), (2.1, .36), (2.1, 1.92), (2.0, 2.05), (-.55, 2.05), (-.78, 1.96), (-1.32, 1.28), (-1.98, 1.1), (-2.1, .95)], 1.76, R, (x, y, 0), bevel=.06)
    f = y - .88
    box(x, y, .3, 4.26, 1.8, .16, mat('#474d63', .6), .05)
    box(x + .75, f - .004, .98, 2.55, .02, .12, C, .006); box(x - 1.0, f - .004, .98, .8, .02, .12, C, .006)
    prism([(-1.14, 1.26), (-.42, 1.26), (-.42, 1.84), (-.72, 1.84)], .03, G, (x, f, 0), bevel=.01)                    # Tuerfenster
    prism([(-1.24, 1.3), (-.82, 1.82), (-.82, 1.86), (-1.27, 1.3)], .03, C, (x, f, 0))
    for dx in (-1.32, -.33):                                                                                  # Tuerfugen, Griff
        box(x + dx, f - .003, .5, .018, .012, .74 if dx < -1 else 1.4, D, 0)
    box(x - .47, f - .02, 1.12, .15, .04, .04, mat('#d8dde6', .2, .8), .012)
    box(x + 1.0, f - .003, .5, .018, .012, 1.4, D, 0); box(x + .3, f - .015, 1.9, 1.2, .03, .03, D, .008)
    box(x + .85, f - .012, 1.32, 1.35, .02, .44, C, .06)                                                       # Schild mit Schraubenschluessel
    o = box(0, 0, 0, .62, .02, .085, mat('#c0562f', .5), .02); o.location = (x + .85, f - .028, 1.54); o.rotation_euler = (0, -.35, 0)
    for s in (-1, 1):
        px, pz = x + .85 + s * .31, 1.54 + s * .115
        cyl(px, f - .038, pz - .01, .1, .02, mat('#c0562f', .5), rot=(90, 0, 0)); cyl(px + s * .04, f - .05, pz - .01, .05, .02, C, rot=(90, 0, 0))
    for dx in (-1.32, 1.32):
        for q in (-1, 1):
            o = cyl(x + dx, y + q * .78, .36 - .13, .36, .26, mat('#2b3045', .8), rot=(90, 0, 0), bevel=.04); o = cyl(x + dx, y + q * .885, .36 - .06, .2, .12, C, rot=(90, 0, 0), bevel=.02)
            ball(x + dx, y + q * .95, .36, .06, mat('#d8dde6', .2, .8), (1, .5, 1), sub=3)
        prism([(math.cos(a / 16 * math.pi) * .43, math.sin(a / 16 * math.pi) * .43) for a in range(17)], .06, D, (x + dx, f + .012, .37))
    prism([(-1.36, 1.3), (-.83, 1.95), (-.8, 1.9), (-1.32, 1.25)], 1.5, G, (x - .015, y, .01))                            # Windschutzscheibe
    for q in (-1, 1):
        ball(x - 2.08, y + q * .62, .82, .13, mat('#fff4c8', .2, emit=2.5 if licht else .35), (.45, 1, 1), sub=3); box(x + 2.09, y + q * .74, .8, .05, .14, .3, mat('#e8352c', .3), .015)
    box(x - 2.1, y, .56, .06, .8, .14, mat('#474d63', .5), .02); box(x - 1.16, f - .1, 1.28, .08, .2, .2, D, .03)               # Grill, Spiegel
    for dx in (-.2, 1.7):                                                                                     # Dachtraeger mit Leiter
        box(x + dx, y, 2.05, .06, 1.5, .12, mat('#474d63', .5), .01)
    lm = mat('#e2a45c', .65, wood=True)
    for q in (-.18, .18):
        box(x + .75, y - .35 + q, 2.17, 3.0, .05, .08, lm, .012)
    for i in range(9):
        box(x - .6 + i * .34, y - .35, 2.19, .04, .36, .04, lm, .008)
    if verschneit:
        for i in range(8):
            ball(x - .4 + i * .33, y + .1, 2.1, .3, schnee(), (1.1, 2.5, .38), lumpy=.12, sub=3)
        for i in range(5):
            ball(x - 1.95 + i * .13, y, 1.12 + i * .03, .16, schnee(), (1, 4.6, .4), lumpy=.1, sub=3)
