"""Folge 12, Kapitel 11 deckel: Training im Kinderzimmer. DU sitzt auf der Bettkante (-2.0, 1.3), Jule steht rechts daneben (-.95, 1.12) oder auf dem Bett, Mama kommt durch die Tuer.
b11_tot, b11_jule = Montag; b11_ue1 = Vormittag, b11_ue2 = bedeckter Mittag, b11_ue3 = Abendsonne; b11_tuer, b11_ende = Samstag, ohne Tuerblatt (malt engine/tuer.js)."""
if ANSICHT == 'a' and any(_w.startswith('b11') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FB11 = '--final' in sys.argv
    _S11 = bpy.context.scene
    _sonne = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN'][0]
    _s0 = (_sonne.data.energy, tuple(_sonne.data.color), tuple(_sonne.rotation_euler))

    def V11(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FB11 else 0, 'samples': 5 if _FB11 else 3, **k})

    def _in11(o, x0, x1, y0, y1, z0, z1):
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            return False
        P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
        return all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P)

    def _neu11(f):
        a = set(o.name for o in bpy.data.objects); f(); return [o for o in bpy.data.objects if o.name not in a]

    def _fort11(L):
        for o in L:
            bpy.data.objects.remove(o)

    def _tag11(kraft=1.0, farbe=None, dreh=None, him=None):
        _sonne.data.energy = _s0[0] * kraft
        _sonne.data.color = rgb(farbe)[:3] if farbe else _s0[1]
        _sonne.rotation_euler = tuple(math.radians(v) for v in dreh) if dreh else _s0[2]
    bpy.context.view_layer.update()
    _fort11([o for o in bpy.data.objects if _in11(o, -2.75, -1.9, B - .12, B + .02, 1.5, 2.5)])         # Raketenbild weg wie in Kapitel 09
    _zug11 = [o for o in bpy.data.objects if _in11(o, -2.6, -1.1, -.25, .6, -.02, .32)]        # der Zug faehrt im Lauf der Woche weiter
    _ball11 = [o for o in bpy.data.objects if _in11(o, 1.38, 1.72, .58, .92, -.03, .3)]

    def _schieb11(L, dx, dy):
        for o in L:
            o.location.x += dx; o.location.y += dy

    def _turm11(n):                                                                          # Bauklotzturm waechst jeden Tag
        for i in range(n):
            box(-.3 + .012 * (i % 3), 2.12, .15 * i, .15, .15, .15, mat(('#e8553c', '#ffd23e', '#59b8e6', '#5db04a')[i % 4]), .016, 7 * (i % 3) - 5)
    # Montag
    _t = _neu11(lambda: _turm11(1))
    V11('b11_tot', ((.3, -2.0, 1.45), (-1.3, 1.5, 1.5), 27), ((-.15, -1.95, 1.42), (-1.35, 1.5, 1.52), 27))
    V11('b11_jule', ((-1.4, -.95, 1.08), (-1.02, 1.2, .97), 32), ((-1.23, -.7, 1.06), (-1.02, 1.2, .97), 32))
    _fort11(_t)
    # Uebung 1: Vormittag, Sonne
    _t = _neu11(lambda: _turm11(2))
    V11('b11_ue1', ((-1.0, -1.7, 1.5), (-1.5, 1.5, 1.86), 27), ((-1.2, -1.5, 1.5), (-1.5, 1.5, 1.88), 27))
    _fort11(_t)
    # Uebung 2: Mittag, bedeckt, von links gesehen
    _t = _neu11(lambda: _turm11(3)); _schieb11(_zug11, .5, -.35); _schieb11(_ball11, -1.0, .35); _tag11(.45, '#dfeaff')
    V11('b11_ue2', ((-2.5, -1.55, 1.35), (-1.45, 1.5, 1.97), 26), ((-2.3, -1.6, 1.35), (-1.47, 1.5, 1.97), 26))
    _fort11(_t)
    # Uebung 3: Abendsonne, von rechts
    _t = _neu11(lambda: _turm11(5)); _schieb11(_zug11, .9, .2); _schieb11(_ball11, -.5, -.6); _tag11(1.05, '#ff9a4a', (62, 0, -52))
    V11('b11_ue3', ((-.2, -1.65, 1.15), (-1.52, 1.45, 1.82), 26), ((-.45, -1.6, 1.15), (-1.52, 1.45, 1.84), 26))
    _fort11(_t)
    # Samstag: Tuer
    _tag11()
    _fort11([o for o in bpy.data.objects if _in11(o, -.01, .93, 2.2, 2.56, -.02, 2.1)])
    _t = _neu11(lambda: (_turm11(1), area(.4, B + .8, 2.6, .9, 22, '#ffe0b0')))
    V11('b11_tuer', ((-.05, -2.2, 1.35), (-.72, 1.8, 1.5), 24), ((-.2, -2.05, 1.35), (-.72, 1.8, 1.5), 24))
    V11('b11_mama', ((-.35, -.1, 1.32), (.3, 2.0, 1.34), 32), ((-.22, .12, 1.32), (.32, 2.0, 1.36), 32))
    V11('b11_ende', ((-.55, -1.95, 1.5), (-.8, 1.8, 1.62), 25), ((-.45, -1.7, 1.5), (-.8, 1.8, 1.64), 25))
