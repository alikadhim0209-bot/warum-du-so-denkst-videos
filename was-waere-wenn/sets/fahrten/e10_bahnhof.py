"""Kamerafahrten Bahnhof (Folge 10). Die Angaben hier gelten vor den Tabellen in ep10-schnur/REGIE.md.

SHOT    S(n, 'e10_bahnhof_a', { fahrt: 'e10_bahnhof_t_tot' }, k => ...); "steht" = eine Stuetze, im Shot k.weg(.5)
BAUEN   einmal  python3 sets/e10_bahnhof.py --view a , dann  python3 sets/e10_bahnhof.py --view a --fahrt t_tot,t_paar,t_saeule,t_fern,t_zwei,t_laden,t_knoten,t_weg

t_tot   Bahnsteig, Tafel, Uhr, Gleis, 40 cm      t_paar   Zugfenster und Frau davor             t_saeule  Saeule, rechts Platz fuer die waagerechte Frau (steht)
t_fern  Gleis in die Tiefe nach rechts (steht)   t_zwei   DU und Jule, halbnah                  t_laden   Laden mit Tuer und Schlitz
t_knoten  DU nah, 15 cm heran                    t_weg    den Bahnsteig entlang nach rechts, 50 cm

STANDORTE (mit Testfiguren geprueft)  Frau (.5, .4) blick 90    Mann im Fenster (.5, 1.9, .55)    JULE (-4.1, -1.0)    DU (-3.1, -1.0)    in 18 DU (4.7, -2.2) blick -60
        Zug ist Requisite: Gleis y 2.18 und 3.62, z -.8, Kante y 1.2; faehrt nach rechts ab. Leere Klapptafel (-1.6, -.29, 2.7), 2,1 x .66 m; leere Uhr (-3.6, -.5, 2.8), r .34
        Fahrplansaeule (2.2, .2), r .27, 2,2 m; Ladentuer (5.95, -1.4), Schlitz z .95
ANDERS ALS GEPLANT: t_fern steht rechts vom Laden an der Kante, sonst verdeckt er das halbe Bild. t_weg steht unter dem Dach und blickt den Bahnsteig entlang (Saeule rechts der Mitte, freier Streifen fuer die Schnur links davon)."""
_S = 'e10_bahnhof'
_DU, _JU, _F = '#2f8f8f', '#e0a83a', '#7d6a8f'
_Z = [(-4.1, -1.0, 0, 1.56, _JU, 'steh'), (-3.1, -1.0, 0, 1.5, _DU, 'steh')]
_FR = (.5, .4, 0, 1.68, _F, 'steh')
Q(_S, 't_tot', ((-4.6, -5.8, 1.7), (.2, 1.4, 1.5), 26), ((-4.3, -5.55, 1.68), (.2, 1.4, 1.5), 26), puppen=_Z + [_FR])
Q(_S, 't_paar', ((-1.6, -2.4, 1.45), (.2, 1.3, 1.45), 29), ((-1.48, -2.18, 1.45), (.2, 1.3, 1.45), 29), puppen=[_FR, (.5, 1.9, .55, 1.75, '#5f7396', 'steh')])
Q(_S, 't_saeule', ((.6, -3.2, 1.35), (2.9, .3, 1.2), 28), puppen=[(1.5, .1, 0, 1.68, _F, 'steh')])
Q(_S, 't_fern', ((7.9, .35, 1.7), (34, 3.5, 1.4), 34))
Q(_S, 't_zwei', ((-2.4, -4.0, 1.35), (-3.6, -1.0, 1.1), 30), ((-2.5, -3.75, 1.34), (-3.6, -1.0, 1.1), 30), puppen=_Z)
Q(_S, 't_laden', ((3.6, -5.0, 1.45), (6.2, -1.4, 1.1), 28), ((3.8, -4.75, 1.43), (6.2, -1.4, 1.1), 28))
Q(_S, 't_knoten', ((3.7, -4.3, 1.25), (4.7, -2.2, 1.12), 32), ((3.765, -4.165, 1.25), (4.7, -2.2, 1.12), 32), puppen=[(4.7, -2.2, 0, 1.5, _DU, 'steh')])
Q(_S, 't_weg', ((-.9, -2.05, 1.5), (9, -2.2, .65), 26), ((-.65, -2.05, 1.49), (9, -2.2, .65), 26), ((-.4, -2.05, 1.48), (9, -2.2, .65), 26), flicken=4)
