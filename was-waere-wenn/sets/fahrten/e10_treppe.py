"""Kamerafahrten Treppenhaus (Folge 10). Die Angaben hier gelten vor den Tabellen in ep10-schnur/REGIE.md.

SHOT    S(n, 'e10_treppe_a', { fahrt: 'e10_treppe_t_ober' }, k => ...); "steht" = eine Stuetze, im Shot k.weg(.5)
BAUEN   einmal  python3 sets/e10_treppe.py --view a , dann  python3 sets/e10_treppe.py --view a --fahrt t_tot,t_ober,t_oberr,t_knopf,t_haus,t_boden,t_flug,t_hausoffen,t_hauszu

t_tot   Haustuer, Treppe, Podest, 40 cm heran            t_ober   Podest, zwei Personen vor der Wohnungstuer
t_oberr Gegenseite, Treppe hinter DU (steht)             t_knopf  Mama nah, Tuer dahinter (steht)
t_haus  Haustuer und Fliesen, Tuer handbreit offen       t_boden  Fliesen und Hand (steht)
t_flug  mit DU die Treppe hinunter, neun Stuetzen (Shot rechnet wie bei dreien: u 0 oben, .5 Mitte, 1 unten)
t_hausoffen, t_hauszu   dieselbe Kamera wie t_haus, Tuer ganz auf / zu. "Klappt, geht wieder auf" = harter Wechsel t_haus -> t_hauszu -> t_haus.

STANDORTE (mit Testfiguren geprueft)  DU (2.75, .5, 1.8) blick 0    MAMA (3.65, .5, 1.8) blick 180    ROHRBACH kniet (-2.9, .1) blick 150
        Schnuere die Treppe hinunter: (2.1, .3, 2.3), (-.7, .3, .6), (-4.0, .3, .8)
        Wohnungstuer: Mitte des Schlitzes (4.4, .6, 2.75), Klinke (4.32, .24, 2.85), Fussmatte davor    Haustuer: x -4.1, y -.17..+.77, Angel hinten"""
_S = 'e10_treppe'
_DU, _MA, _RO = '#2f8f8f', '#c2334d', '#6b7a94'
_O = [(2.75, .5, TOP, 1.5, _DU, 'steh'), (3.65, .5, TOP, 1.68, _MA, 'steh')]
_R = (-2.9, .1, .35, 1.75, _RO, 'sitz')
Q(_S, 't_tot', ((-1.2, -5.4, 1.9), (.5, .6, 1.5), 25), ((-.9, -5.15, 1.88), (.55, .6, 1.5), 25), puppen=_O + [_R])
Q(_S, 't_ober', ((1.2, -2.9, 3.0), (3.3, .5, 2.85), 29), ((1.38, -2.6, 3.0), (3.3, .5, 2.85), 29), puppen=_O)
Q(_S, 't_oberr', ((4.1, -1.5, 3.25), (2.75, .55, 2.95), 30), puppen=_O)
Q(_S, 't_knopf', ((1.9, -1.3, 3.2), (3.55, .5, 3.1), 32), puppen=_O)
Q(_S, 't_haus', ((-.4, -2.9, 1.35), (-3.2, .5, .95), 28), ((-.6, -2.67, 1.32), (-3.2, .5, .95), 28), puppen=[_R])
Q(_S, 't_boden', ((-1.4, -1.5, .95), (-2.7, .1, .1), 30))
# lange Seitfahrt: neun Stuetzen auf dem Weg der drei geplanten, sonst fehlt unterwegs ein Drittel des Bildes
_f = (((3.0, -3.2, 3.0), (2.4, .5, 2.6)), ((.4, -3.2, 2.2), (-.3, .45, 1.85)), ((-2.2, -3.2, 1.4), (-3.0, .4, 1.1)))
_f = [(*[tuple(round(a + (b - a) * (i % 4 / 4), 3) for a, b in zip(_f[i // 4][n], _f[min(i // 4 + 1, 2)][n])) for n in (0, 1)], 26) for i in range(9)]
Q(_S, 't_flug', *_f, puppen=[(3.6, .1, 2.9, 1.5, _DU, 'haengt'), (0, .1, 2.0, 1.5, _DU, 'haengt')], flicken=4)
_HA = ((-.4, -2.9, 1.35), (-3.2, .5, .95), 28), ((-.6, -2.67, 1.32), (-3.2, .5, .95), 28)
_w = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
for _id, _wi in (('t_hausoffen', 95), ('t_hauszu', 0)):          # gleiche Kamera wie t_haus, Tuerblatt anders; am Ende steht es wieder handbreit offen
    if _id in _w or _w == ['alle']:
        haustuer(_wi)
        Q(_S, _id, *_HA, puppen=[_R])
        haustuer(14)
