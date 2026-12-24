"""Kamerafahrten Garderobe (Folge 10). Die Angaben hier gelten vor den Tabellen in ep10-schnur/REGIE.md.

SHOT    S(n, 'e10_garderobe_a', { fahrt: 'e10_garderobe_t_tot' }, k => ...); "steht" = eine Stuetze, im Shot k.weg(.5)
BAUEN   einmal je Ansicht  python3 sets/e10_garderobe.py --view a   (b), dann
        python3 sets/e10_garderobe.py --view a --fahrt t_tot,t_knopf,t_gegen,t_spule,t_haken,t_saal,t_erst
        python3 sets/e10_garderobe.py --view b --fahrt a_tot,a_gasse,a_mama,a_du,a_ueber

a = Tag:    t_tot Theke, Hakenreihen, Schlange    t_knopf Kunde und Mama vor der Theke    t_gegen Gegenseite, Tuer hinten (steht)    t_spule Spule halbnah (steht)
            t_haken Haken 17 mit Onkel (steht)    t_saal Brautpaar im Saal                t_erst Theke auf Kinderhoehe
b = dunkel: a_tot zwei kleine Figuren             a_gasse Mittelgang, Mama am Ende        a_mama Mama nah (steht)    a_du DU nah (steht)    a_ueber ueber DU auf Mama

STANDORTE (mit Testfiguren geprueft)  MAMA (.45, -.2) blick 180    Kunde (-.45, -.2) blick 0    Mama hinter der Theke (.4, 1.0)    kleiner DU (0, -.9)
        DU in der Tuer (-3.3, .3)    Brautpaar (3.2, 1.7), (4.0, 1.7)    altes Paar (2.7, 2.9)    abends DU (-.4, -.4), MAMA sitzt (0, 2.1, Sitz .4) blick -90
        Onkel am Haken 17: Fuesse (-2.7, 1.4, .62), Hakenspitze (-2.7, 1.46, 2.36)    Spule (Requisite) auf der Theke (1.35, .5, .95)
ANDERS ALS GEPLANT: Eingang in der linken Wand (x -4, y -.45..1.05). Saal hinter der Trennwand x 2.0, Rahmen bei y .7 (x 2.1..4.3), Tisch (3.6, 2.75).
        Lampe (-1.35, .55), sonst haengt sie vor Mamas Gesicht. In b ist die Theke immer offen (Durchgang x -.7...7), die Klappe liegt rechts umgelegt.
        a_tot, a_mama, a_du, a_ueber stehen etwas anders als geplant (Maentel und Thekenkante verdeckten Mama): Zahlen unten."""
_S = 'e10_garderobe'
_DU, _MA, _K = '#2f8f8f', '#c2334d', '#7d7f8f'
_P = [(-.45, -.2, 0, 1.75, _K, 'steh'), (.45, -.2, 0, 1.68, _MA, 'steh')]
if ANSICHT == 'a':
    Q(_S, 't_tot', ((-2.9, -2.7, 1.6), (.3, 1.4, 1.2), 26), ((-2.725, -2.625, 1.59), (.325, 1.4, 1.2), 26), ((-2.55, -2.55, 1.58), (.35, 1.4, 1.2), 26), puppen=_P + [(-1.4, -.3, 0, 1.6, _DU, 'steh')])
    Q(_S, 't_knopf', ((-1.7, -2.0, 1.45), (.1, -.2, 1.3), 31), ((-1.55, -1.85, 1.44), (.1, -.2, 1.3), 31), puppen=_P)
    Q(_S, 't_gegen', ((1.6, -1.7, 1.5), (-.2, -.1, 1.35), 31), puppen=_P + [(-3.3, .3, 0, 1.5, _DU, 'steh')])
    Q(_S, 't_spule', ((.4, -1.2, 1.4), (1.4, .7, 1.05), 31))
    Q(_S, 't_haken', ((-1.2, -1.5, 1.4), (-2.7, 1.5, 1.5), 28), puppen=[(-2.7, 1.4, .62, 1.75, _K, 'steh')])
    Q(_S, 't_saal', ((1.7, -1.6, 1.5), (3.5, 1.7, 1.15), 28), ((1.78, -1.475, 1.49), (3.5, 1.7, 1.15), 28), ((1.86, -1.35, 1.48), (3.5, 1.7, 1.15), 28), puppen=[(3.2, 1.7, 0, 1.75, _K, 'steh'), (4.0, 1.7, 0, 1.68, '#fffaf0', 'steh'), (2.7, 2.9, 0, 1.6, '#c79a4b', 'steh')], flicken=4)
    Q(_S, 't_erst', ((-1.9, -1.7, 1.05), (.1, -.1, 1.0), 29), ((-1.75, -1.55, 1.04), (.1, -.1, 1.0), 29), puppen=[(-.45, -.2, 0, 1.68, _MA, 'steh'), (0, -.9, 0, 1.0, _DU, 'steh')])
if ANSICHT == 'b':
    _D, _M = (-.4, -.4, 0, 1.5, _DU, 'steh'), (0, 2.1, .4, 1.68, _MA, 'sitz')
    Q(_S, 'a_tot', ((-2.05, -2.85, 1.7), (.3, 1.7, .95), 26), ((-1.93, -2.58, 1.68), (.3, 1.7, .95), 26), puppen=[_D, _M])
    Q(_S, 'a_gasse', ((.5, -.9, 1.4), (0, 2.2, .95), 29), ((.46, -.775, 1.385), (0, 2.2, .95), 29), ((.42, -.65, 1.37), (0, 2.2, .95), 29), puppen=[_M], flicken=4)
    Q(_S, 'a_mama', ((.55, .55, 1.15), (0, 2.1, 1.0), 31), puppen=[_M])
    Q(_S, 'a_du', ((.4, 2.0, 1.35), (-.86, 0, 1.15), 31), puppen=[_D])
    Q(_S, 'a_ueber', ((-1.32, -1.62, 1.65), (.2, 2.0, .95), 29), ((-1.28, -1.47, 1.64), (.2, 2.0, .95), 29), puppen=[_D, _M])
