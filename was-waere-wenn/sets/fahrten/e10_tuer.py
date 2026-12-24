"""Kamerafahrten Wohnungstuer und Flur (Folge 10). Die Angaben hier gelten vor den Tabellen in ep10-schnur/REGIE.md.

SHOT    S(n, 'e10_tuer_b', { fahrt: 'e10_tuer_s_schlitz' }, k => ...); "steht" = eine Stuetze, im Shot k.weg(.5)
BAUEN   einmal je Ansicht  python3 sets/e10_tuer.py --view a   (b, c, d), dann
        python3 sets/e10_tuer.py --view a --fahrt a_aussen,a_innen,a_flur
        python3 sets/e10_tuer.py --view b --fahrt s_tot,s_schlitz,s_links,s_rechts,s_hocker
        python3 sets/e10_tuer.py --view c --fahrt n_tot,n_du,n_spalt        (Licht unter Mamas Tuer AN)
        python3 sets/e10_tuer.py --view c --fahrt n_tot0,n_du0,n_spalt0     (Licht AUS; nie mit den drei darueber in einen Aufruf mischen)
        python3 sets/e10_tuer.py --view d --fahrt o_tuer,o_schuh

a_aussen  Podest: DU waagerecht an der Klinke, Tuer ganz, 25 cm heran       a_innen  Flur: Tuer von innen, Schlitz
a_flur    Flur der Laenge nach, 50 cm nach rechts, drei Stuetzen            s_tot    Schnitt, Tuer genau in der Bildmitte, 30 cm heran
s_schlitz zwei Koepfe und der Schlitz                                       s_links  DU nah am Schlitz       s_rechts  Mama nah am Schlitz
s_hocker  Hocker, Haende auf den Knien (steht)                              n_tot    Flur nachts             n_du  DU nah (steht)
n_spalt   Boden vor Mamas Tuer (steht)                                      n_tot0 n_du0 n_spalt0  dieselben Kameras, Mamas Licht aus (16.5 "Licht")
o_tuer    Tuer offen, warmes Licht aufs Podest, 20 cm heran                 o_schuh  Schwelle und Schuhe (steht)

STANDORTE (mit Testfiguren DU 1,50 m, Mama 1,68 m geprueft), Boden beidseits z 0
        DU haengt: Haende (-.08, -.36, 1.05), Koerper waagerecht nach links bis x -1.6    DU am Schlitz: Schultern (-.5, 0, 1.0), Haende (.3, 0, 1.12)
        MAMA sitzt (.62, .05, Sitz .46) blick 180    Mama tritt heraus (.35 -> -.55, .05)    nachts DU sitzt (3.05, .85, Sitz .4) blick 90
        Uniform (Requisite): Haken bei x 1.3, y 1.36, z 1.72 ist frei    Schlitz: (0, -.17...17, .895..1.005)    Klinke (+-.09, -.36, 1.05)
SCHNITT (b) Schnittflaeche liegt bei y -.02, Buerste bei y -.03. Arme und Schnur verschwinden von selbst im Tuerblatt (Tiefenbild), aber nur mit kleiner Dicke:
        an Figur oder Requisite dick: .01 setzen (Vorgabe .14 zeichnet die Arme sonst vor die Schnittflaeche).
ANDERS ALS GEPLANT: s_links und s_rechts zielen weiter nach aussen (Linse 34), damit Kopf und Schlitz zusammen im Bild sind. Schirmstaender (-1.32, 1.15), niedriger
        Gelaenderpfosten (-1.83, -.75): der Platz unter dem waagerechten DU ist frei. Klingel mit leerem Schild an der Rueckwand (x -.42)."""
_S = 'e10_tuer'
_DU, _MA = '#2f8f8f', '#c2334d'
_H = (-.08, -.36, 1.05, 1.5, _DU, 'haengt')
_A = (-.5, 0, 1.0, 1.5, _DU, 'arme')
_M = (.62, .05, .46, 1.68, _MA, 'sitz')
if ANSICHT == 'a':
    Q(_S, 'a_aussen', ((-2.7, -2.4, 1.4), (-.8, .1, 1.0), 28), ((-2.52, -2.22, 1.36), (-.8, .1, 1.0), 28), puppen=[_H])
    Q(_S, 'a_innen', ((2.1, -1.9, 1.35), (.2, .1, 1.05), 29), ((1.95, -1.75, 1.33), (.2, .1, 1.05), 29), puppen=[_M])
    Q(_S, 'a_flur', ((.4, -2.8, 1.45), (1.9, 1.2, 1.1), 27), ((.65, -2.8, 1.45), (2.05, 1.2, 1.1), 27), ((.9, -2.8, 1.45), (2.2, 1.2, 1.1), 27), puppen=[(1.9, .3, 0, 1.5, _DU, 'steh')], flicken=5)
if ANSICHT == 'b':
    Q(_S, 's_tot', ((0, -4.3, 1.15), (0, .1, .95), 29), ((0, -4.0, 1.12), (0, .1, .95), 29), puppen=[_A, _M])
    Q(_S, 's_schlitz', ((0, -2.3, 1.05), (0, .1, .98), 31), ((0, -2.15, 1.04), (0, .1, .98), 31), puppen=[_A, _M])
    Q(_S, 's_links', ((.2, -1.95, 1.1), (-.8, .1, 1.02), 34), ((.12, -1.86, 1.09), (-.78, .1, 1.02), 34), puppen=[_A, _M])
    Q(_S, 's_rechts', ((-.2, -1.95, 1.1), (.95, .1, 1.05), 34), ((-.12, -1.86, 1.09), (.93, .1, 1.05), 34), puppen=[_A, _M])
    Q(_S, 's_hocker', ((1.7, -1.7, .95), (.6, .1, .62), 30), puppen=[_M])
if ANSICHT == 'c':
    _N = (3.05, .85, .4, 1.5, '#7f8fc0', 'sitz')
    Q(_S, 'n_tot', ((1.4, -3.0, 1.4), (3.2, .9, .8), 28), ((1.6, -2.8, 1.36), (3.2, .9, .8), 28), puppen=[_N])
    Q(_S, 'n_du', ((2.2, -.9, 1.15), (3.1, .85, .95), 31), puppen=[_N])
    Q(_S, 'n_spalt', ((2.7, -.4, .5), (3.5, 1.35, .08), 32))
    if any(w.endswith('0') or w == 'alle' for w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):      # ab hier ist Mamas Licht aus
        for o in LICHT[1]:
            o.hide_render = True
        Q(_S, 'n_tot0', ((1.4, -3.0, 1.4), (3.2, .9, .8), 28), ((1.6, -2.8, 1.36), (3.2, .9, .8), 28), puppen=[_N])
        Q(_S, 'n_du0', ((2.2, -.9, 1.15), (3.1, .85, .95), 31), puppen=[_N])
        Q(_S, 'n_spalt0', ((2.7, -.4, .5), (3.5, 1.35, .08), 32))
if ANSICHT == 'd':
    Q(_S, 'o_tuer', ((-2.5, -2.2, 1.45), (-.2, .1, 1.05), 29), ((-2.36, -2.06, 1.43), (-.2, .1, 1.05), 29), puppen=[(-.55, .05, 0, 1.68, _MA, 'steh')])
    Q(_S, 'o_schuh', ((-1.3, -1.2, .45), (-.1, .05, .15), 31))
