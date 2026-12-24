"""Kamerafahrten Strassenfest (Folge 4, Kapitel 16). Bank (0, .5), Halbkreis westlich davon, Tafel x -11.9..-5.35, Petersen (-11.45, -.73)."""
_FIN = '--final' in sys.argv


def P(id, *S, **k):
    fahrt('e4d_fest', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 7 if _FIN else 0, **k})


# Fahrten dicht an Kleinkram: Stuetzen eng setzen (1,1 bzw. .7 m), sonst reisst die Tafel auf
P('e4d_f1', *[((-12.6 + 1.1 * i, -5.2, 1.75), (-10.9 + 1.05 * i, .4, 1.55), 25) for i in range(4)])
P('e4d_f2', *[((-8.9 + .7 * i, -1.75, 1.62), (-8.5 + .7 * i, .3, .84), 28) for i in range(3)])
P('e4d_f3', ((-3.3, -.75, 1.05), (0, .5, 1.5), 28), ((-2.75, -.5, 1.05), (0, .5, 1.52), 28))
P('e4d_f4', ((3.7, 2.3, 2.95), (-5.0, .0, 1.05), 30), ((3.2, 2.15, 2.85), (-5.0, .0, 1.05), 30))
P('e4d_f5', ((-.3, 1.3, 1.42), (-2.3, -.4, 1.22), 28), ((-.5, 1.1, 1.42), (-2.3, -.4, 1.22), 28))
P('e4d_f6', ((-1.0, .3, 1.42), (-3.15, 3.0, 1.35), 28), ((-1.2, .55, 1.42), (-3.15, 3.0, 1.35), 28))
P('e4d_f7', ((-5.1, -2.4, 4.6), (-.7, .55, 1.0), 28), ((-4.6, -2.05, 4.3), (-.6, .55, 1.05), 28))
P('e4d_f8', ((-1.3, -2.8, 1.9), (-11.3, -.75, .95), 46), ((-2.0, -2.65, 1.88), (-11.3, -.75, .95), 46))
P('e4d_f9', ((-3.4, -4.3, 1.9), (-.6, .6, 1.2), 26), ((-4.0, -5.7, 2.7), (-1.6, .6, 1.1), 26), ((-4.5, -7.0, 3.4), (-2.6, .6, .9), 26))
# Einzelbilder und Nahes
P('e4d_f10', ((-2.5, 1.0, 1.35), (-4.35, 3.2, 1.6), 30))                                                    # Laterne mit Schaumstoff-Pulli (steht)
mat('#ffffff', .8, emit=.12).node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value = .5     # nah: die Linie leuchtet deutlicher
P('e4d_f11', ((-1.9, 1.3, 1.25), (-2.42, 2.95, .2), 42))                                                   # weisse Linie auf dem Bordstein (steht)
P('e4d_f12', ((-9.2, -2.55, 1.45), (-11.3, -.9, .98), 32), ((-9.45, -2.4, 1.45), (-11.3, -.9, .98), 32))    # Petersen und sein Stuhl, halbnah
P('e4d_f13', ((-2.0, -.78, 1.62), (0, .5, 1.76), 31), ((-1.75, -.64, 1.64), (0, .5, 1.78), 31))             # DU nah
P('e4d_f14', ((-9.75, -2.1, 1.5), (-11.42, -1.28, 1.38), 31), ((-10.0, -1.98, 1.48), (-11.42, -1.28, 1.4), 31))    # Petersen nah
P('e4d_f15', ((-1.8, 1.75, 1.5), (-3.3, 4.1, 1.28), 29))                                                     # Papa und die Hecke (steht)
