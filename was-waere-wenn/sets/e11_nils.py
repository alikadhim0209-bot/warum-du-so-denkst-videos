"""Folge 11: Nils' Zimmer, halb Tischlerwerkstatt (Kap. 02, 13, 18, 19-21). Gebaut in e11_haus.py, dieselbe Welt wie e11_flur: Nullpunkt = Schwelle seiner Tuer.
Raum x -4.9..-.1, y -1.4..3.1, H 2.6. Ansichten: a Abend, alles voll Arbeit, hinter der Tuer der Flur; t dieselbe volle Werkstatt am Tag, Sonne durchs Fenster, Lampen aus (Kap. 01, 06, 09, Rueckblenden 20); l letzter Tag (Sonntag, Viertel vor sechs): Holzregal leer, Werkzeug eingepackt, Bett abgezogen,
tiefe Sonne mit Lichtbahn durchs Fenster, hinter der Tuer der Flur mit Kartons (Ende 19, Kap. 20, 21); m dasselbe, aber hinter der Tuer die Plattform des Leuchtturms (Kap. 18, 19 bis zum Umstecken). Fahrten und Standorte: sets/fahrten/e11_nils.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *

ANK = {'tuer': (-.05, 0, 0), 'du': (-1.15, -.05, 0), 'nils': (-2.05, .1, 0), 'vortuer': (-.7, 0, 0), 'hobelbank': (-3.75, .85, 0), 'zange': (-4.0, 1.5, .76), 'bett': (-2.2, -.6, .5), 'buendel': (-.62, -1.02, .5), 'stab': (-.3, -1.1, 0), 'mitte': (-2.0, .9, 0), 'farben': (-1.2, 2.45, 0)}
for v in ('a', 't', 'l', 'm'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear()
    reset(10); fein()
    bpy.context.scene.cycles.max_bounces = 6
    if v != 'm':
        flur('t' if v == 't' else 'a', v == 'l', nischen=False, treppe=False)
        weg = {q.name for w in 'lv' for q in G[w]}                    # vom Flur nur das Stueck gegenueber der Tuer behalten
        for o in list(bpy.data.objects):
            if o.type != 'LIGHT' and (o.name in weg or all((o.matrix_basis @ Vector(c)).y < -5.2 for c in (o.bound_box[0], o.bound_box[6]))):
                bpy.data.objects.remove(o)
        G.clear()
        LOCH.clear()
    OFFEN.discard('nils') if v != 'm' and 'nils' not in os.environ.get('E11_OFFEN', '') else OFFEN.add('nils')   # m: Tuer steht offen, Abendlicht vom Meer faellt herein
    nils('a', himmel='t', aus=True) if v == 't' else nils('a' if v == 'a' else 'l')
    if v == 'm':
        with grp('meer'):
            abendmeer()
    nilslicht(v if v in 'at' else 'l', v == 'm')
    if v == 't':
        flaechenlicht(1.05, -.2, 2.5, 1.2, 3.0, 30, '#fff3e2', (1.05, -.2, 0)); point(1.05, .9, 1.9, 9, '#fff0d8', .25)
    elif v != 'm':
        point(1.05, -.2, 2.18, 26, '#ffd9a6', .13)
    camera((-.55, 2.75, 1.5), (-3.0, .3, 1.0), 24) if v in 'at' else camera((-4.0, 2.3, 1.5), (-.6, -.3, 1.0), 25)
    render('e11_nils', v, ANK, exposure=.08)
