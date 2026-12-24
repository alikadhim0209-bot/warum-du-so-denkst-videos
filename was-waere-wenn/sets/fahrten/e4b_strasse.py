"""Fahrten se* (Folge 4, Teil B) auf der Strasse der Leitung, bei Tag. Fahrbahn, Gegenseite, Laternen-Pullis und Schneckenlinie kommen aus fahrten/strasse.py.
Dazu gebaut (nur in dieser Kulisse):
  REIHENHAUS links am Strassenende: Tueren bei x = -31, -29 (Kalle, orange Tonne), -27, -25 (Frau Marquardt, Blumenkuebel + Brezel), -23. Hausfront y 5.6,
    obere Stufe y 5.0..5.6 Hoehe .36 (Nachbar steht bei (x, 5.25, .36)), untere Stufe y 4.72..5.0 Hoehe .25, Gehweg y 3..4.7 Hoehe .14. Laterne mit Pulli (-21.2, 3.35).
  FRAU ZOELLNER: lachsfarbenes Haus x -7.6 (Haustuer x -7.6, y 8.2), Gartentor x -8.35..-6.85 bei y 4.8 (offen, sie steht bei (-7.6, 4.7, .14)), gruener Lattenzaun y 4.8:
    links x -12.4..-8.5, rechts x -6.7..-6.1; freier Platz fuer den Plan: (-9.6, 4.74), Mitte Hoehe .85. Fahrt dafuer: sep."""
if ANSICHT == 'a':
    _q = open(os.path.join(ROOT, 'sets', 'fahrten', 'strasse.py'), encoding='utf-8').read().split("    _C = dict(")[0]
    for _a, _b in (("_S4 = any(", "_S4 = True or any("), ("    _A = sys.argv[sys.argv.index('--fahrt') + 1][:2]", "    _A = 'sd'"), ("fahrt('strasse', id", "_nix('strasse', id"), ("('alle', 'pau3'", "('pau3'")):
        assert _a in _q, _a
        _q = _q.replace(_a, _b)
    _nix = lambda *a, **k: None
    exec(compile(_q, 'fahrten/strasse.py', 'exec'))

    # ---------- Reihenhaus ----------
    _XT, _YF = (-31, -29, -27, -25, -23), 5.6
    _dun = mat('#7a5644', .95); _bod = mat('#a8703f', .8, wood=True); _weiss = mat('#fff6e4', .7)
    for _i, (_x, _w, _t) in enumerate(zip(_XT, ('#f4b98f', '#a9d6c4', '#ffdb8e', '#cdb8e4', '#f7aa9c'), ('#3f6f9a', '#e8761a', '#3f8f4a', '#c4574f', '#7a5fa8'))):
        _wm = mat(_w, .9, noise=.05, noise_scale=2.2)
        for _s in (-1, 1):
            box(_x + _s * .7375, _YF + .15, 0, .525, .3, 5.2, _wm, 0)
        box(_x, _YF + .15, 2.5, .95, .3, 2.7, _wm, 0); box(_x, _YF + .15, 0, .95, .3, .36, _wm, 0)
        # Flur dahinter: Rueckwand, Seiten, Boden, Bild
        box(_x, _YF + 1.6, 0, 1.9, .1, 2.9, _dun, 0); box(_x, _YF + .9, 2.55, 1.9, 1.4, .1, _dun, 0); box(_x, _YF + .9, .3, 1.9, 1.4, .06, _bod, 0)
        for _s in (-1, 1):
            box(_x + _s * .95, _YF + .95, 0, .1, 1.3, 2.9, _dun, 0)
        picture(_x - .1, _YF + 1.54, 1.55, .42, .5, ('#e8a95a', '#7fbf9a', '#8fd0ee', '#f4a6bc', '#b98cd0')[_i], '#ffe28a')
        point(_x, _YF + .8, 2.3, 7, '#ffd9a0')
        # Rahmen, offenes Tuerblatt nach innen, Vordach, Hausnummer
        for _s in (-1, 1):
            box(_x + _s * .5, _YF - .02, .36, .1, .12, 2.2, _weiss, .015)
        box(_x, _YF - .03, 2.5, 1.12, .14, .12, _weiss, .015)
        box(_x + .43, _YF + .62, .37, .05, .84, 2.1, mat(_t, .55), .012); ball(_x + .38, _YF + .95, 1.35, .04, mat('#ffd23e', .3, .6))
        _o = box(_x, _YF - .28, 2.72, 1.35, .66, .07, mat(_t, .7), .02); _o.rotation_euler = (math.radians(12), 0, 0)
        box(_x - .74, _YF - .02, 1.75, .24, .04, .22, _weiss, .015); text(str(_i * 2 + 14), _x - .74, _YF - .05, 1.86, .17, '#2a2f4a')
        # Stufen
        box(_x, 5.3, 0, 1.35, .62, .36, mat('#d9b48c', .9, noise=.06), .025); box(_x, 4.86, 0, 1.35, .3, .25, mat('#e4c39c', .9, noise=.06), .025)
        # Fenster oben mit Blumenkasten
        window(_x, _YF - .02, 3.25, 1.05, 1.2, glass='#7fbbe0')
        box(_x, _YF - .2, 2.98, 1.1, .2, .17, mat('#b5653a', wood=True), .02); geranien(_x - .5, _x + .5, _YF - .21, 3.17, 8, ('#ff7fa0', '#ffffff', '#ffd23e'))
        if _i:
            box(_x - 1, _YF - .01, 0, .07, .06, 5.2, _weiss, .01)
    box(-27, 6.9, 0, 10.0, .1, 5.2, mat('#f4b98f'), 0)
    for _s in (-1, 1):
        box(-27 + _s * 5.07, 6.62, 0, .1, 2.0, 5.2, mat('#f4b98f' if _s < 0 else '#f7aa9c', .9), 0)
    prism([(-1.55, 0), (1.55, 0), (0, 1.5)], 10.5, mat('#c65a3a', .85, noise=.2, noise_scale=7), (-27, 6.75, 5.2), (0, 0, 90))
    lawn(-32.2, 4.76, -21.8, 5.55, 90, h=.05)
    # Strassenende links: Nachbarhaus, Hecke, Baeume, Gehweg bis -47
    box(-41, 3.86, .05, 12, 1.7, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02); box(-41, 2.93, -.05, 10, .16, .19, '#fff6e4', .02)
    nachbar(-37.6, 6.4, '#ffd9a0', '#b5533a', '#3f9f98')
    _L = made(hedge, -41.5, 5.2, -33.4, 5.2, .95, .6, '#4a9a3c') + made(tree, -44.5, 7.5, 6.2, '#4f9e35', s=1.6) + made(tree, -33.4, 8.6, 5.4, '#5aa83c', s=1.3) + made(hedge, -46, -7.5, -30, -7.5, 1.0, .6, '#4a9a3c')
    leafify(_L, .15, 1.6)
    tonne(-28.05, 5.15, '#ff8a1f', 4)                                         # Kalle
    for _s in (-1, 1):                                                        # Marquardt
        cyl(-25 + _s * .86, 5.2, 0, .16, .42, mat('#d9693a', .8, noise=.08), r2=.21, bevel=.02); geranien(-25 + _s * .86 - .16, -25 + _s * .86 + .16, 5.2, .5, 9, ('#ffd23e', '#ff6f91', '#ffffff'))
    _bz = [(-.0, .02), (.13, .1), (.2, -.02), (.12, -.13), (-.02, -.1), (-.12, .04), (-.2, -.04), (-.13, -.14), (.02, -.1), (.1, .06)]
    tube([(-24.26 + _a * .9, _YF - .06, 2.02 + _b) for _a, _b in _bz], .03, '#c9803a')
    lamp_post(-21.2, 3.35, 4.2); schaum(-21.2, 3.35)

    # ---------- Frau Zoellner: Zaun und offenes Gartentor ----------
    _zc = '#7fb8a0'
    for _a, _b in ((-12.4, -8.5), (-6.7, -6.1)):
        picket(_a, _b, 4.8, .1, .85, _zc)
    for _x in (-8.35, -6.85):
        box(_x, 4.8, 0, .16, .16, 1.15, mat('#5f9a82', .8), .02); ball(_x, 4.8, 1.21, .1, '#fff0d8')
    _o = box(-8.62, 5.35, .16, .05, 1.1, .8, mat('#5f9a82', .8), .01)          # Tor steht offen nach innen
    for _i in range(5):
        box(-7.6, 5.1 + _i * .62, 0, 1.0, .54, .045, mat(tint('#e0c7a2', random.choice([.93, 1])), .9), .03)

    def E(id, *S, **k):
        fahrt('e4b_strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _FIN else 0, **k})
    E('sea', ((-33.3, .9, 1.8), (-27.6, 4.5, 1.1), 27), ((-32.8, 1.0, 1.75), (-27.3, 4.5, 1.1), 27))                 # Totale die Tuerreihe entlang
    E('seb', ((-31.0, 2.75, 1.45), (-29.1, 5.2, 1.62), 28), ((-30.8, 2.9, 1.45), (-29.1, 5.2, 1.64), 28))            # Kalle schraeg
    E('sec', ((-29.15, 1.95, 1.3), (-29.4, 5.0, 1.36), 29), ((-29.05, 2.2, 1.3), (-29.35, 5.0, 1.38), 29))           # DU links, Kalle rechts auf der Stufe
    E('sed', ((-28.1, 3.1, .98), (-30.2, 4.05, .9), 32), ((-28.25, 3.17, .96), (-30.2, 4.05, .9), 32))               # DU nah am Gehweg
    E('see', ((-24.75, 1.95, 1.3), (-24.55, 5.0, 1.3), 29), ((-24.85, 2.2, 1.3), (-24.6, 5.0, 1.32), 29))            # Marquardt links, DU rechts
    E('sef', ((-21.75, 2.2, 1.05), (-24.25, 4.35, 1.12), 28), ((-21.5, 2.25, 1.05), (-24.0, 4.35, 1.12), 28))               # DU geht auf die Kamera zu, Tuerreihe dahinter
    E('seg', *[((_x, .7, 1.4), (_x + .2, 5, 1.25), 27) for _x in (-30.1, -28.6, -27.1, -25.6)])                       # Tuerreihe entlang, 4,5 m
    E('seh', ((-28.0, -1.3, 1.55), (-27.3, 5.2, 1.36), 25), ((-27.9, -1.05, 1.52), (-27.3, 5.2, 1.38), 25))            # fuenf Tueren
    E('sei', ((-6.2, 2.0, 1.35), (-7.55, 4.9, 1.22), 30), ((-6.4, 2.2, 1.33), (-7.55, 4.9, 1.24), 30))               # Frau Zoellner am Gartentor
    E('sep', ((-8.5, 2.2, 1.35), (-9.5, 4.75, .92), 30), ((-8.7, 2.45, 1.3), (-9.52, 4.75, .92), 30))                # Zoellners Zaun, Platz fuer den Plan (putzplan)
