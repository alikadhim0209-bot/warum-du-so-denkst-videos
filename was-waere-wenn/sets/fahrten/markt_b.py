"""Kamerafahrten auf dem Marktplatz (Version 2). Welt: Platz y -16..9, Bergstrasse y 10..34 (Steigung H(y)), Brunnen oben (2.5, 36.7).
Der Limolaster steht als echtes 3D-Auto unten an der Strasse: Kuehler LY, Mitte LX, Nase nach -y. DU steht davor bei (.2, 7.6), Opa oben bei (.75, 33.9).
Kapitel "opasteht": bo*, Kapitel "zuzweit": bz* (markt_zuzweit.py)."""
LX, LY = -.55, 10.0


def limolaster():
    """Wie die Requisite truckfront (Massstab 1,9): 2,56 m breit, 3,04 m hoch, weisse Schnauze, gruener Kasten."""
    gr, ws, dk = mat('#3fae6a', .55, noise=.05), mat('#fbfaf6', .4), mat('#2b2a4a', .7)
    gl, si, ge = mat('#8fc4e6', .12), mat('#dfe4ee', .35, .3), mat('#fff1b0', .3, emit=.35)
    with At() as g:
        box(0, 3.9, .62, 2.56, 4.3, 2.42, gr, .1)                      # Kasten
        box(0, .86, .5, 2.26, 1.72, 2.02, ws, .2, seg=5)               # Fahrerhaus
        box(0, 3.2, .42, 2.3, 5.6, .24, mat('#3b3f55', .6), .04)       # Rahmen
        box(0, .02, 1.45, 1.88, .1, .84, dk, .07); box(0, -.025, 1.49, 1.8, .06, .76, gl, .06)      # Scheibe
        for s in (-1, 1):
            box(s * 1.11, .95, 1.42, .08, .95, .8, dk, .05); box(s * 1.135, .95, 1.46, .06, .87, .72, gl, .05)
            cyl(s * .8, -.06, .93, .2, .1, dk, rot=(90, 0, 0)); cyl(s * .8, -.1, .93, .165, .09, ge, rot=(90, 0, 0), bevel=.02)
            tube([(s * 1.1, .12, 2.05), (s * 1.36, .02, 2.1)], .03, dk); box(s * 1.44, 0, 1.72, .19, .1, .46, dk, .04)
            box(s * 1.05, 6.06, .75, .24, .05, .2, mat('#ff5d5d', .4), .02)
            for y in (1.0, 4.4, 5.35):
                cyl(s * 1.17, y, .5, .5, .34, dk, rot=(0, 90, 0), bevel=.05); cyl(s * 1.2, y, .5, .24, .37, si, rot=(0, 90, 0), bevel=.03)
            box(s * 1.285, 3.9, 1.3, .02, 4.1, .34, ws, .004)
            text('LIMO', s * 1.31, 3.9, 2.32, .78, mat('#ffe14d', .5), rot=(90, 0, 90 * s), extrude=.03)
        box(0, -.03, .8, .95, .08, .28, dk, .05)
        for i in range(5):
            box(-.36 + i * .18, -.075, .84, .035, .03, .2, mat('#8b90a8', .4), .006)
        box(0, -.1, .42, 2.4, .2, .2, si, .06)
        text('LIMO', 0, 1.72, 2.77, .34, mat('#ffe14d', .5), extrude=.03)
        box(0, 6.07, .8, 2.2, .04, 2.05, mat('#36985c', .6), .02); box(0, 6.1, .85, .04, .04, 1.95, dk, .005)
        for s in (-1, 1):
            tube([(s * .17, 6.13, 1.0), (s * .17, 6.13, 2.6)], .025, si)
        box(0, 6.12, .42, 2.3, .1, .16, mat('#3b3f55'), .03)
    for o in g.obs:                                                   # Raeder: Mitte des Zylinders auf Achshoehe
        pass
    w = math.atan2(H(LY + 5.0) - H(LY + 1.0), 4.0)
    M = Matrix.Translation((LX, LY, H(LY + 1.0) - math.sin(w) * 1.0 + .02)) @ Matrix.Rotation(w, 4, 'X')
    for o in g.obs:
        o.matrix_basis = M @ o.matrix_basis
    return g.obs


_will = sys.argv[sys.argv.index('--fahrt') + 1].split(',')


def L(id, *P, **k):
    if 'alle' in _will or id in _will:
        fahrt('markt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 1 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 2, **k})


limolaster()
exec(compile(open(os.path.join(ROOT, 'sets', 'fahrten', 'markt_zuzweit.py')).read(), 'markt_zuzweit.py', 'exec'), globals())
# ---------- Kapitel "opasteht" (shots3d/14_opasteht.js) ----------
if ANSICHT == 'b':
    L('bo1', ((1.5, 4.3, 1.15), (-.35, 8.6, 1.35), 28), ((1.0, 4.8, 1.22), (-.35, 8.6, 1.32), 28))      # DU, dahinter der Laster
    L('bo2', ((6.6, 7.7, 1.5), (-.3, 8.6, 1.45), 28))                                                     # Profil, steht: zwei Meter Luft
    L('bo3', ((.35, 6.2, 1.47), (-.28, 7.9, 1.3), 38))         # Gesicht nah
    L('bo4', ((1.35, 4.6, 1.92), (-.35, 10.2, 1.5), 28))          # ueber die Schulter auf den Laster
    L('bo5', ((.35, 4.9, .95), (.3, 8.2, 1.62), 31))                                                     # tief: Taube
    L('bo6', ((.75, 5.3, 2.75), (-.25, 7.95, .9), 43))                                                   # von oben
    L('bo7', ((.3, 6.4, .36), (-.27, 7.9, .24), 50))                                                        # Fuesse
    L('bo8', ((3.1, 6.7, 1.5), (-.3, 6.75, 1.4), 32))                                                     # Nase an Nase
    L('bo9', ((.9, 5.0, 1.5), (-.2, 8.4, 1.45), 30), ((1.35, 5.4, 2.0), (.3, 14, 2.6), 34), ((1.6, 6.1, 2.9), (.3, 26, 4.9), 48), ((1.7, 6.6, 3.5), (.2, 34.5, 6.55), 78))      # Kran: DU -> Brunnen
    L('bo10', ((1.3, 30.6, 6.5), (1.3, 34.4, 6.5), 46), ((.65, 30.3, 6.5), (.15, 34.45, 6.68), 42), ((.0, 30.0, 6.45), (-.75, 34.5, 6.85), 38))     # Rollstuhl -> Opa
    L('bo11', ((-2.4, 30.9, 5.6), (-.4, 34.5, 7.05), 28))                                                 # tief, Opa als Denkmal
    L('bo12', ((-1.4, 32.0, 6.1), (-.9, 34.5, 6.2), 40), ((-1.35, 31.9, 6.8), (-.9, 34.5, 7.1), 40))      # Fuss -> Gesicht
    L('bo14', ((-.1, 32.7, 7.4), (-.9, 34.5, 7.22), 40))     # Opa nah
if ANSICHT == 'c':
    L('bo16', ((1.3, 9.3, 2.3), (-.9, 0, .95), 26), ((.5, 9.35, 2.25), (.2, 0, .95), 26))                 # ueber DU auf den Platz
    L('bo13', ((-2.3, 37.3, 7.95), (.2, 22, 4.2), 38), ((-1.95, 37.1, 7.9), (.3, 22, 4.2), 38))        # ueber Opas Schulter hinunter
    L('bo15', ((1.35, 12.9, 2.45), (1.9, 10.6, 1.4), 40))                                                 # DU schaut hoch
