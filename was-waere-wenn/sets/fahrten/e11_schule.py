"""Fahrten Schule (Folge 11): k Klassenzimmer, f Flur bei Regen, s Flur mit Sonne."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_schule', ANSICHT)
if ANSICHT == 'k':
    _p = [P(DU, 2.6, 2.5), P(BRANDT, -.2, 2.65)]
    # tot: ueber die Tische auf Tafel und Tuer, DU platzt mit dem Sand herein (01)
    _F('tot', *zug((-2.0, -2.9, 1.75), (.9, 3, 1.2), (-1.3, -2.1, 1.65), (1.2, 3, 1.2), 24, 2), puppen=_p)
    # tuer: nah auf die Tuer, Aermel
    _F('tuer', *zug((.75, .15, 1.4), (2.85, 3.3, 1.08), (1.2, .7, 1.36), (2.85, 3.3, 1.12), 30, 2), puppen=[P(DU, 2.7, 2.6)])
    # brandt: Gegenblick, Anklopfen! Bogen um Herrn Brandt
    _F('brandt', *kreis(-.2, 2.4, 2.5, -40, -125, 1.45, 1.35, 30, 6), puppen=[P(BRANDT, -.2, 2.65)])
    # klasse: von der Tuer in die Klasse
    _F('klasse', *zug((3.2, 3.0, 1.65), (-.8, -1.6, .9), (2.6, 2.6, 1.6), (-.9, -1.6, .92), 25, 2), puppen=[P(DU, 2.0, 1.9), P(BRANDT, .2, 1.7)])
else:
    _k = [P((1.36 + .05 * (i % 3), ('#2f8f8f', '#d9624a', '#f2b63c', '#5f8fb0', '#8a6f9a')[i % 5]), (-.35, .35)[i % 2], 10.6 - i // 2 * .85) for i in range(28)]
    # reihe: 28 Kinder in Zweierreihen vor der Turnhallentuer, Fahrt an der Reihe entlang
    _F('reihe', *zug((-1.15, -2.0, 1.75), (.3, 6, 1.0), (-1.2, 3.4, 1.6), (.25, 10.5, 1.05), 25, 5), puppen=_k)
    # turnhalle: DU steckt die Klinke an, langsam heran
    _F('turnhalle', *zug((1.15, 8.0, 1.45), (-.05, 12, 1.1), (.9, 9.1, 1.4), (-.05, 12, 1.12), 28, 2), puppen=[P(DU, -.05, 11.35), P(BRANDT, -1.1, 10.9)])
    # besen: aus der Besenkammer kommen alle heraus, Brandt zaehlt (10)
    _F('besen', *zug((-1.35, .1, 1.5), (1.5, 2.45, 1.1), (-1.0, .6, 1.45), (1.6, 2.42, 1.12), 27, 2), puppen=[P(DU, 1.05, 2.3), P(BRANDT, .35, 3.4)])
    # kreis: Brandt, DU und Paketbote im Flur (Retoure?)
    _F('kreis', *kreis(.0, 1.2, 2.5, -128, -52, 1.45, 1.2, 28, 10), puppen=[P(BRANDT, -.75, 1.35), P(DU, .05, 1.5), P(BOTE, .85, 1.25)])
    # schlange: von der Klassentuer aus an der wartenden Schlange entlang zurueck (11)
    _F('schlange', *zug((-1.1, 9.4, 1.55), (.6, 3.0, 1.05), (-1.15, 6.6, 1.5), (.5, 0, 1.1), 25, 3), puppen=[P(DU, 1.15, 6.4)] + [P((1.36 + .05 * (i % 3), ('#2f8f8f', '#d9624a', '#f2b63c', '#5f8fb0', '#8a6f9a')[i % 5]), .75 - .1 * (i % 2), 5.5 - i * .75) for i in range(9)])
    # klassetuer: DU und Ole an der Schultuer, Klopfen (11)
    _F('klassetuer', *zug((-1.2, 5.0, 1.4), (1.7, 6.45, 1.08), (-.75, 5.25, 1.36), (1.75, 6.42, 1.1), 29, 2), puppen=[P(DU, 1.05, 6.75), P((1.3, '#f2b63c'), 1.1, 6.1)])
# --- Teil B, Kapitel 09 erste Haelfte ---
if ANSICHT == 'f' and 'alle' not in __import__('sys').argv:
    _F('b_klasse', *zug((1.05, 11.0, 1.62), (-.35, 7.6, 1.12), (.75, 10.75, 1.58), (-.35, 7.4, 1.14), 27, 2), puppen=_k[4:] + [P(BRANDT, -.75, 9.6)])
    _F('b_du', *zug((1.25, 9.2, 1.45), (-.05, 6.9, 1.12), (.95, 9.0, 1.42), (-.1, 6.9, 1.16), 31, 2), puppen=[P(DU, -.35, 7.2)] + _k[10:])
if ANSICHT == 's': # ---------- Teil B, Kap. 10 retoure (nur Ansicht s) ----------
    # b_heraus: weiter weg als besen, Tuer und Boden davor ganz im Bild
    _F('b_heraus', *zug((-1.66, -.4, 1.5), (1.0, 2.35, .95), (-1.5, .0, 1.45), (.98, 2.4, .97), 26, 2), puppen=[P(DU, 1.05, 2.3), P(BRANDT, .35, 3.4)])
    # b_reihe: rueckwaerts vor den Kindern her, Aermel im Bild
    _F('b_reihe', *zug((-.2, 6.05, 1.3), (.05, 2.9, .82), (-.2, 7.2, 1.3), (.05, 4.05, .82), 27, 3), puppen=_k[:6])
    # b_tuer: Besenkammertuer rechts, Brandt zaehlt links
    _F('b_tuer', *zug((-1.4, .75, 1.5), (1.0, 3.1, 1.1), (-1.15, 1.05, 1.45), (1.05, 3.15, 1.1), 26, 2), puppen=[P(DU, 1.0, 2.5), P(BRANDT, .1, 3.9)])
    # b_zaehl: Brandt tippt auf die Muetzen, laengs in den Flur
    _F('b_zaehl', *zug((-.1, .38, 1.45), (-.05, 3.58, 1.13), (.14, .6, 1.42), (.2, 3.58, 1.13), 30, 2), puppen=[P(DU, .2, 2.85), P(BRANDT, 1.35, 3.4)])
    # b_finger: Gesicht, dann am Arm hinunter zum Schnabel
    _F('b_finger', *zug((.42, .8, 1.5), (.62, 3.5, 1.46), (.44, .66, 1.25), (.47, 3.45, 1.03), 31, 4, 30), puppen=[P(DU, .2, 2.85), P(BRANDT, 1.35, 3.4)])
    # b_bote: Bogen, der Paketbote kommt rechts herein
    _F('b_bote', *zug((-1.3, .95, 1.45), (.28, 3.5, 1.08), (-.75, .5, 1.45), (.3, 3.4, 1.06), 27, 3), puppen=[P(DU, -.1, 3.5), P(BRANDT, .92, 4.05), P(BOTE, 1.25, 3.0)])
    # b_retoure: halbnah Bote und Pinguin
    _F('b_retoure', *zug((-.8, 1.2, 1.38), (.75, 3.3, 1.08), (-.6, 1.4, 1.34), (.8, 3.3, 1.06), 29, 2), puppen=[P(DU, -.1, 3.5), P(BRANDT, .92, 4.05), P(BOTE, 1.25, 3.0)])
    # b_karton: auf Hoehe des Pinguins
    _F('b_karton', *zug((.62, .35, 1.12), (.68, 3.4, .92), (.6, .75, 1.08), (.64, 3.4, .9), 28, 2), puppen=[P(DU, -.1, 3.5), P(BOTE, 1.35, 3.3)])
# ---- Teil B, Kap. 11 (E11_ZU=turnhalle,besen) ----
if ANSICHT == 's':
    def _hof():
        """Ausgang offen (beide Fluegel nach draussen geschlagen), dahinter der Pausenhof mit Fahrradstaender. Die Schlange passt mittig durch (x -.8..+.8). Einmal gebaut bleibt es fuer alle b_-Fahrten dieses Laufs."""
        if G.get('hof'):
            return
        for o in G.pop('v'):
            bpy.data.objects.remove(o)
        with grp('hof'):
            random.seed(11); r = random.Random(11); wm = mat(WAND, .9, noise=.05, noise_scale=1.5); L = [(0, 1.86)]; w = mat('#fff6e6', .55)
            lochwand('x', -SX - .1, SX + .1, SY0, 1, SH, wm, L); sockelwand('x', -SX, SX, SY0, 1, L)
            for s in (-1, 1):
                box(s * .905, SY0 - .05, 0, .06, .13, 2.07, w, .008)
                bau(lambda: tuer('glas', '#5f8f96', '#7fa8ae', ohne_rahmen=True, seite=s, offen=106), s * .475, SY0 - .1, 0, 0)
            box(0, SY0 - .05, 2.02, 1.86, .13, .06, w, .008)
            box(0, SY0 + .03, 2.24, 1.3, .06, .3, mat('#5f9f7a', .5), .03); bau(lambda: text('AUSGANG', 0, 0, 0, .22, '#fff6e2', extrude=.006, font=FN), 0, SY0 + .066, 2.31, 180)
            bau(lambda: fotokinder(.5, .4, 0), -1.4, SY0, 1.5, 180); bau(lambda: bild(0, 0, 0, .46, .4, 2), 1.4, SY0, 1.5, 180)
            box(0, SY0 - .55, .001, 1.5, .7, .012, mat('#8a6a50', 1, noise=.35, noise_scale=60), .004)                       # Fussmatte
            for s in (1,):                                                                                                        # Schulfront von aussen (links wuerde sie vor den Flurfenstern stehen)
                box(s * 5.0, SY0 - .2, 0, 8.05, .14, 3.5, mat('#d9a458', .9, noise=.08), 0); box(s * 5.0, SY0 - .23, 0, 8.05, .14, .7, mat('#b86a44', .9, noise=.12), .01)
                box(s * 3.3, SY0 - .3, 1.0, 1.7, .06, 1.5, mat('#f0dcb4', .7), .01); box(s * 3.3, SY0 - .32, 1.08, 1.54, .06, 1.34, mat('#7fb0c9', .2, emit=.1), 0); box(s * 3.3, SY0 - .34, 1.08, .06, .07, 1.34, mat('#f0dcb4', .7), 0)
            # Hof: Platten, Rasenkante, Hecke, Baeume
            P_ = [[], [], []]
            for i in range(24):
                for j in range(22):
                    x, y = -6 + i * .5 + (j % 2) * .25, SY0 - .2 - j * .5
                    P_[r.randrange(3)].append([(x + .006, y - .494, .0), (x + .494, y - .494, .0), (x + .494, y - .006, .0), (x + .006, y - .006, .0)])
            box(0, SY0 - 5.8, -.1, 14, 11.4, .096, mat('#a89070', .95), 0)
            for f, c in zip(P_, ('#cbae82', '#c2a375', '#d2b88e')):
                flaeche(f, mat(c, .9, noise=.1, noise_scale=5))
            box(0, -14.8, -.125, 60, 23, .1, mat('#79c04a', .95, noise=.2, noise_scale=.6), 0); grass(-7, -16.5, 7, -14.0, 1500, '#6fbf45', .12)
            for i in range(26):
                ball(-6.4 + i * .5, -14.7 + r.uniform(-.12, .12), .42 + r.uniform(-.05, .08), r.uniform(.46, .58), mat(('#4f8a50', '#5a9a50', '#467f4c')[i % 3], .95, noise=.3), lumpy=.28, sub=3)
            for x, y, h, s in ((-4.6, -17, 5.2, 1.25), (3.9, -17.6, 5.8, 1.4), (.4, -19, 4.6, 1.1)):
                bl.tree(x, y, h, ('#6aa84a', '#8ab04a', '#5a9a4a')[int(abs(x)) % 3], s=s)
            # Fahrradstaender mit sechs Raedern, dahinter ein Schild
            me = mat('#8f9aa0', .4, .6)
            for z in (.06, .52):
                tube([(-3.3, -11.3, z), (3.3, -11.3, z)], .022, me)
            for i in range(9):
                for q in (-.05, .05):
                    x = -3.0 + i * .75 + q; tube([(x, -11.3, .06), (x, -10.9, .02), (x, -10.9, .5), (x, -11.3, .52)], .012, me)
            for i, (c, a) in enumerate((('#d9604a', 88), ('#3f7fb8', 93), ('#f2b63c', 86), ('#5f9f7a', 91), ('#8a6f9a', 95), ('#4f9aa8', 87))):
                bau(lambda: fahrrad(c), -3.0 + (0, 1, 2, 3, 5, 7)[i] * .75, -10.6, 0, a, .92)
            for x in (-3.55, 3.55):
                cyl(x, -11.3, 0, .035, 2.1, me)
            box(3.55, -11.26, 1.62, .62, .03, .42, mat('#3f7fb8', .5), .02); bau(lambda: bau(lambda: fahrrad('#ffffff', '#ffffff'), 0, 0, 0, 0, .3), 3.55, -11.23, 1.7, 180)
            for x, y in ((-2.6, -5.2), (2.5, -4.6)):                                                                              # Kuebel mit Buesche
                cyl(x, y, 0, .3, .42, mat('#c9764a', .8, noise=.1), r2=.36, bevel=.02); ball(x, y, .68, .38, mat('#5a9a50', .95, noise=.3), lumpy=.3, sub=3)
            T = Matrix.Rotation(math.pi, 4, 'Z')
            for o in aussicht(-22, 22, 21, -1.5, 13, 't'):
                o.matrix_basis = T @ o.matrix_basis
            for o in aussicht(-4, 23, 21, -1.5, 13, 't', 'y', 1):                                                                  # Himmel seitlich, sonst weisse Kante im Schwenk; steht voll in der Sonne, darum dunklere Farbe
                for q in o.material_slots:
                    q.material = m = q.material.copy(); b = m.node_tree.nodes.get('Principled BSDF')
                    if b and not b.inputs['Base Color'].is_linked:
                        c = b.inputs['Base Color'].default_value; b.inputs['Base Color'].default_value = (c[0] * .32, c[1] * .32, c[2] * .42, 1)
            for x, y, h, s in ((13.5, -16.2, 5.4, 1.5), (17.5, -12.5, 5.0, 1.4)):
                for o in neu(lambda: bl.tree(x, y, h, '#6aa84a', s=s)):
                    o.visible_shadow = False
    _s = [P((1.3 + .06 * (i % 3), ('#2f8f8f', '#d9624a', '#f2b63c', '#5f8fb0', '#8a6f9a')[i % 5]), .6 - .1 * (i % 2), 6.1 - i * .72) for i in range(22)]
    # b_schalter: DU rechts neben der Schultuer, davor die Schlange bis hinaus auf den Hof
    _F('b_schalter', *zug((-1.4, 8.85, 1.5), (.98, 5.75, 1.05), (-1.2, 8.45, 1.45), (.95, 5.75, 1.06), 26, 2), puppen=[P(DU, 1.32, 6.95)] + _s, vorher=_hof)
    # b_lang: an der ganzen Schlange entlang und zur offenen Tuer, draussen die Fahrraeder
    _F('b_lang', *zug((-1.15, 5.4, 1.55), (.5, 1.2, 1.05), (-.72, -1.5, 1.6), (-.35, -8.5, .8), 25, 6), puppen=_s, vorher=_hof)
    # b_vorn: DU links, die Vordersten der Schlange (Eiffelturm, Australien), Herr Brandt fragt
    _F('b_vorn', *zug((-1.42, 7.6, 1.42), (.95, 6.2, 1.04), (-1.32, 7.15, 1.38), (.9, 5.95, 1.05), 26, 2), puppen=[P(DU, 1.32, 6.95)] + _s, vorher=_hof)
    # b_hof: Ende der Schlange draussen, Schwenk zu Herrn Brandt vor den Fahrraedern
    _F('b_hof', *zug((-2.35, -4.4, 1.55), (.9, -7.6, 1.0), (-1.7, -6.0, 1.5), (.75, -10.2, 1.12), 27, 3), puppen=_s + [P((1.82, '#c9483a'), .35, -9.65)], vorher=_hof)
    # b_anlauf: laengs an der Wand auf die Schultuer, DU und Ole davor, nichts verdeckt das Loch
    _F('b_anlauf', *zug((-.4, 4.2, 1.42), (1.2, 6.72, 1.02), (-.2, 4.5, 1.38), (1.24, 6.72, 1.02), 27, 2), puppen=[P(DU, 1.3, 7.0), P((1.27, '#f2b63c'), .35, 6.95)])
    # b_aermel: nah auf Hand und Aermel
    _F('b_aermel', *zug((.5, 5.3, .86), (.92, 6.95, .55), (.56, 5.45, .83), (.94, 6.95, .56), 62, 2), puppen=[P(DU, 1.3, 7.0), P((1.27, '#f2b63c'), .35, 6.95)])
    # b_ole: Ole nah, DUs Aermel im Vordergrund
    _F('b_ole', *zug((1.2, 5.25, 1.12), (.42, 6.95, .94), (1.08, 5.5, 1.08), (.4, 6.95, .95), 32, 2), puppen=[P(DU, 1.3, 7.0), P((1.27, '#f2b63c'), .35, 6.95)])
    # b_durch: gerade auf die offene Schultuer, dahinter der andere Ort
    _F('b_durch', *zug((-1.3, 6.75, 1.42), (1.85, 6.42, 1.08), (-1.0, 6.7, 1.4), (1.85, 6.42, 1.1), 26, 2), puppen=[P(DU, 1.05, 7.35)])
# --- Folge 15 Teil E, Kapitel 11: Opa in der vierten Klasse, zweite Reihe links (Tisch -2.55, -1.0) ---
if ANSICHT == 'k':
    _o = [P((1.78, '#8a6a4a'), -2.55, -1.48, .1, 'sitz'), P(BRANDT, -.4, 2.7)]
    _F('e_opa', *zug((-1.7, .75, 1.2), (-1.78, -1.4, .95), (-1.8, .5, 1.17), (-1.82, -1.4, .95), 27, 2), puppen=_o)
    _F('e_tot', *zug((1.2, .9, 1.35), (-2.3, -1.15, .62), (.8, .75, 1.3), (-2.35, -1.15, .62), 28, 2), puppen=_o)
    _F('e_brandt', *zug((-1.15, -3.25, 1.4), (-1.75, 2.6, 1.05), (-1.1, -2.95, 1.38), (-1.6, 2.6, 1.1), 22, 2), puppen=_o)
    _F('e_seite', *zug((-.35, -1.15, 1.06), (-2.5, -1.25, .8), (-.55, -1.2, 1.03), (-2.5, -1.27, .8), 23, 2), puppen=_o)
if ANSICHT == 's':   # Folge 19, Kapitel 06 (Teil B): der Direktor (.35, 2.1) redet mit einer Topfpflanze (-.75, 2.0)
    _F('e19dir', *zug((-.35, -.55, 1.45), (-.12, 2.1, 1.22), (-.25, -.05, 1.42), (-.1, 2.1, 1.3), 31, 2))
    _F('e19dirnah', *zug((-.2, .45, 1.48), (.0, 2.1, 1.38), (-.15, .6, 1.48), (.0, 2.1, 1.4), 34, 2))
