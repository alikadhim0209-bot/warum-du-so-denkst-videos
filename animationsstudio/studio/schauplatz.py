"""Schauplaetze: fertige Buehnenbilder aus dem Umgebungsbaukasten – samt Lichtstimmung und Eigenbewegung.

Jede Funktion baut in die aktuelle Szene und gibt ein Woerterbuch mit Bezugspunkten zurueck (wo Figuren stehen,
welche Lampen es gibt). Mit lebendig=True bewegt sich die Kulisse von allein (studio/leben.py).

    dorfstrasse_nacht()    Strasse mit zwei Haeusern, Zaun, Laterne, Bodennebel
    kornfeld_mittag()      Getreidefeld in vier Ebenen, Mittagssonne, Staub
    winterhof_nacht()      verschneiter Hof, Haus mit Feuerschein, fallender Schnee
    gasse_nacht()          dunkle Gasse mit grossem Mond, Haus, Nebel
    kinderzimmer_nacht()   Zimmer von innen: Bett, hohes Fenster in den Garten, Mondlicht
"""
import math
from . import konfig, stil, kulisse, licht, leben, material, formen, naming, szene as _szene

T = konfig.TIEFE


def dorfstrasse_nacht(lebendig=True):
    N = stil.lade()["farben"]["nacht"]
    kulisse.himmel(N["himmel_unten"], N["himmel_oben"], name="Nacht")
    kulisse.sterne(); kulisse.mond(-16.0, 44.0, 3.4)
    kulisse.boden(N["boden"], "Nacht")
    kulisse.silhouette("Berge", "#0b1420", T["fern"], 11.0, art="berge", seed=5)
    kulisse.silhouette("Wald", N["silhouette"], T["hintergrund"], 3.6, art="baumreihe", seed=3)
    kulisse.haus("Links", -3.3, T["mittelgrund"], fenster_leuchten=1.0)
    kulisse.haus("Rechts", 4.0, T["mittelgrund"], fenster_leuchten=1.0)
    kulisse.baum("Dorf", 0.7, T["mittelgrund"] + 0.6, 5.4, stamm="#1b222c", krone="#16242b", seed=6)
    kulisse.zaun("Strasse", -6.5, -0.9, T["hinter_spiel"], farbe="#39414d")
    laterne = kulisse.laterne("Strasse", 1.25, T["hinter_spiel"])
    nebel = licht.nebelband("Boden", "#93a4c8", 1.5, 80.0, T["mittelgrund"] - 0.4, 0.38)
    graeser = [kulisse.grasbueschel(f"V{i}", x, T["vordergrund"] - 0.6 * (i % 2), 0.32, "#1c2a2a", seed=i) for i, x in enumerate((-2.4, -1.5, -0.2, 1.0, 2.2, 3.0))]
    licht.stimmung("nacht")
    if lebendig:
        leben.pendle(nebel, dx=1.6, periode=420)
        for i, g in enumerate(graeser):
            leben.welle(g, 0.035, 1.3, 64 + 7 * i, 0.0, 0.32, phase=i)
        for kind in laterne.children:                                 # die alte Laterne brennt unruhig
            if kind.type == "LIGHT":
                leben.flackere(kind, 0.12, 1.6, seed=1.0)
    return {"figur_x": -0.6, "laterne_x": 1.25}


def kornfeld_mittag(lebendig=True):
    kulisse.himmel("#f1e2b4", "#86b0c8", "#bcd3d0", name="Mittag", verlauf_hoehe=48.0)
    kulisse.mond(-14.0, 52.0, 3.0, "#fffbe6", "#ffe9a8", 0.55, name="Sonne")
    kulisse.boden("#b08a3a", "Feld")
    kulisse.silhouette("Wald", "#718c58", T["fern"], 4.6, art="huegel", seed=3)
    felder = [kulisse.kornfeld("Fern", T["hintergrund"], 1.7, "#cfa845", "#b28c33", abstand=0.07, seed=4),
              kulisse.kornfeld("Mitte", 2.4, 1.15, "#dab44c", "#bb9436", seed=5),
              kulisse.kornfeld("Nah", 0.9, 0.78, "#e3bf58", "#c49c3a", seed=8),
              kulisse.kornfeld("Vorn", -2.2, 0.50, "#b9933a", "#8f6f26", seed=2)]
    staub = kulisse.flocken("Staub", 60, 0.75, 6.0, 3.6, 0.008, "#fff3c4", seed=5)          # hinter den Figuren, damit kein Staubkorn im Gesicht sitzt
    licht.stimmung("tag")
    material.setze_szenenlicht(umgebung=(1.0, 0.975, 0.90), dunstfarbe="#f1e2b4", dunst_staerke=0.5, dunst_start=13.0, dunst_ende=45.0)
    if lebendig:
        for i, (sockel, hoehe) in enumerate(zip(felder, (1.7, 1.15, 0.78, 0.50))):
            for kind in sockel.children:                    # Halme und Aehren wogen, der Sockel steht
                leben.welle(kind, 0.045 * hoehe, 2.6 + 0.5 * i, 78 - 6 * i, hoehe * 0.38, hoehe * 0.7, phase=1.3 * i)
        leben.treibe(staub, meter_pro_s=0.10, hoehe=3.6, schwanken=0.10, schwank_periode=150)
    return {"figur_x": -0.62, "monster_x": 0.30}


def winterhof_nacht(lebendig=True):
    kulisse.himmel("#16263a", "#060b18", name="Winternacht")
    kulisse.sterne(360, seed=3)
    kulisse.boden("#b9c4d8", "Schnee")
    kulisse.silhouette("Gipfel", "#2a3a58", T["fern"], 13.0, art="berge", seed=9)
    kulisse.silhouette("Tannen", "#0c1522", T["hintergrund"], 4.8, art="baumreihe", seed=6)
    kulisse.haus("Hof", -3.2, T["mittelgrund"], wand="#7d6a58", dach="#d8dfea", fenster_leuchten=1.0)
    hinten = kulisse.flocken("Schnee_Hinten", 150, 1.5, 9.0, 6.5, 0.02, "#dfe6f2", seed=1)
    vorn = kulisse.flocken("Schnee_Vorn", 60, -1.5, 6.0, 5.5, 0.020, "#eef2f9", seed=2)
    nebel = licht.nebelband("Schnee", "#8fa0c2", 1.2, 80.0, T["mittelgrund"] - 0.5, 0.30)
    licht.stimmung("nacht")
    feuer, _ = licht.lampe("Feuerschein", -1.25, 1.55, tiefe=-1.3, hexfarbe="#ffa450", helligkeit=1.0, reichweite=1.9)
    licht.lampe("Mondkante", 1.9, 3.0, tiefe=-0.8, hexfarbe="#8fb0ff", helligkeit=0.7, reichweite=1.8)
    if lebendig:
        leben.treibe(hinten, meter_pro_s=-0.55, hoehe=6.5, schwanken=0.12, schwank_periode=130)
        leben.treibe(vorn, meter_pro_s=-0.85, hoehe=5.5, schwanken=0.16, schwank_periode=100)
        leben.pendle(nebel, dx=1.2, periode=380)
        leben.flackere(feuer, 0.22, 1.0, seed=3.0)
    return {"figur_x": -0.84, "monster_x": 0.30}


def gasse_nacht(lebendig=True):
    kulisse.himmel("#141f33", "#05080f", name="Rabennacht")
    kulisse.sterne(300, seed=11)
    kulisse.mond(5.4, 12.6, 4.6, "#e8ecf2", "#8fa3c8", 0.45)
    kulisse.boden("#1c2430", "Gasse")
    kulisse.silhouette("Huegel", "#0a111c", T["fern"], 3.4, art="huegel", seed=2)
    kulisse.silhouette("Daecher", "#070c14", T["hintergrund"], 3.0, art="baumreihe", seed=12)
    kulisse.haus("Gasse", -3.3, T["mittelgrund"], wand="#6c665f", dach="#3a2a26", fenster_leuchten=1.0)
    nebel = licht.nebelband("Gasse", "#7f8fb0", 1.3, 80.0, T["mittelgrund"] - 0.5, 0.34)
    licht.stimmung("nacht")
    mondlicht, _ = licht.lampe("Mondlicht", 1.6, 2.9, tiefe=-1.4, hexfarbe="#a9bcf0", helligkeit=1.0, reichweite=2.0)
    licht.lampe("Gegenlicht", -1.1, 1.3, tiefe=-1.0, hexfarbe="#6f86c8", helligkeit=0.5, reichweite=1.6)
    if lebendig:
        leben.pendle(nebel, dx=1.8, periode=400)
        leben.flackere(mondlicht, 0.10, 0.4, seed=5.0)                # Wolken ziehen vor dem Mond vorbei
    return {"figur_x": -0.70, "monster_x": 0.32}


def kinderzimmer_nacht(lebendig=True, fenster_x=0.35):
    """Kinderzimmer von innen. Das Fenster sitzt hoch (Unterkante 1,45 m) – so schaut ein 2,5 m grosses Wesen im Garten genau hinein.

    Ebenen von hinten nach vorn: Himmel und Mond · Gartenbaeume · [Platz fuer das Monster bei Y = 1,6] · Wand mit Fensteroeffnung (Y = 1,0)
    · Rahmen, Vorhaenge, Regal · Bett mit Kopfteil und Kissen · [Figur bei Y = 0] · Bettdecke und Fussteil.
    """
    K = _szene.sammlung("COL_Kulisse")
    I = stil.lade()["farben"]["innen_nacht"]
    P = lambda name, hexfarbe, **kw: material.papier(f"Zimmer_{name}", hexfarbe, **kw)
    traeger = {}                                                     # Wand und Bett tragen ihre Teile: was daran haengt oder darauf liegt, schwebt nicht
    def teil(key, pts, mat, x, y, z=0.0, an=None):
        o = formen.flaeche(naming.name("EN", "Zimmer", teil=key), pts, mat, (x, y, z), K)
        if an:
            licht._haenge_an(o, traeger[an])
        return o
    def teile(key, umrisse, mat, y, an):
        o = formen.flaechen(naming.name("EN", "Zimmer", teil=key), umrisse, mat, (0.0, y, 0.0), K)
        licht._haenge_an(o, traeger[an])
        return o
    R = formen.rechteck
    # ---- draussen
    kulisse.himmel("#1a2740", "#070b16", name="Fensternacht")
    kulisse.sterne(260, seed=5)
    mond = formen.flaeche("EN_Fenstermond", formen.kreis(0.66, 56), material.leucht("Fenstermond", "#eef1f6", 1.0), (fenster_x - 0.55, 12.0, 3.05), K)
    mond["schwebt_erlaubt"] = True
    licht.schein("Fenstermond", fenster_x - 0.55, 3.05, 2.6, "#8fa3c8", 0.5, tiefe=11.5, haerte=2.2)
    garten = kulisse.silhouette("Garten", "#0a121d", 9.5, 2.5, art="baumreihe", seed=4, bildbreiten=6.0)
    kulisse.boden(I["boden"], "Dielen")
    # ---- Wand mit Fensteroeffnung
    fx0, fx1, fz0, fz1, wy = fenster_x - 0.65, fenster_x + 0.65, 1.45, 2.75, T["hinter_spiel"]
    wand = P("Wand", I["wand"], dunst=0.0)
    traeger["wand"] = teil("Wand_Links", R(8.0, 6.0, fx0 - 4.0, 3.0), wand, 0, wy)
    teil("Wand_Rechts", R(8.0, 6.0, fx1 + 4.0, 3.0), wand, 0, wy, an="wand")
    teil("Wand_Unten", R(fx1 - fx0, fz0, fenster_x, fz0 / 2), wand, 0, wy, an="wand")
    teil("Wand_Oben", R(fx1 - fx0, 6.0 - fz1, fenster_x, (6.0 + fz1) / 2), wand, 0, wy, an="wand")
    teil("Wandschatten", R(9.0, 2.2, 0.0, 4.9), material.verlauf("Zimmer_Deckenschatten", I["wand"], "#101018", "hoch", 1.0, dunst=0.0), 0, wy - 0.004, an="wand")
    teil("Sockelleiste", R(9.0, 0.16, 0.0, 0.08), P("Leiste", I["wand_dunkel"], dunst=0.0), 0, wy - 0.008, an="wand")
    streifen = [R(0.035, 5.6, x, 2.9) for x in [fx0 - 0.5 - 0.5 * i for i in range(7)] + [fx1 + 0.5 + 0.5 * i for i in range(4)]]
    teile("Tapete", streifen, P("Tapete", "#35344a", dunst=0.0), wy - 0.006, "wand")
    # ---- Fenster: Rahmen, Kreuz, Fensterbrett
    holz = P("Rahmen", "#6d7089", dunst=0.0)
    rahmen = [R(0.09, fz1 - fz0 + 0.18, fx0 - 0.045, (fz0 + fz1) / 2), R(0.09, fz1 - fz0 + 0.18, fx1 + 0.045, (fz0 + fz1) / 2),
              R(fx1 - fx0 + 0.18, 0.09, fenster_x, fz1 + 0.045), R(fx1 - fx0 + 0.18, 0.09, fenster_x, fz0 - 0.045),
              R(0.05, fz1 - fz0, fenster_x, (fz0 + fz1) / 2), R(fx1 - fx0, 0.05, fenster_x, fz0 + (fz1 - fz0) * 0.56)]
    teile("Fensterrahmen", rahmen, holz, wy - 0.02, "wand")
    teil("Fensterbrett", R(fx1 - fx0 + 0.36, 0.07, fenster_x, fz0 - 0.125), P("Brett", "#8a8ca3", dunst=0.0), 0, wy - 0.03, an="wand")
    teil("Fensterglanz", [(fx0 + 0.10, fz0 + 0.12), (fx0 + 0.42, fz0 + 0.12), (fx0 + 0.95, fz1 - 0.12), (fx0 + 0.63, fz1 - 0.12)], material.fleck("Zimmer_Glas", "#b9c6e6", 0.10, 0.6), 0, wy - 0.012, an="wand")
    # ---- Vorhaenge
    vorhaenge = []
    for seite, sx in (("L", -1), ("R", 1)):
        kante = fx0 - 0.05 if sx < 0 else fx1 + 0.05
        aussen = kante + sx * 0.46
        pts = [(kante, fz1 + 0.22), (aussen, fz1 + 0.22), (aussen + sx * 0.05, 0.60)] + [(aussen - sx * 0.10 * i, 0.52 + 0.06 * (i % 2)) for i in range(1, 5)] + [(kante + sx * 0.02, 0.60), (kante + sx * 0.07, 1.7)]
        v = teil(f"Vorhang_{seite}", pts if sx > 0 else pts[::-1], material.verlauf(f"Zimmer_Vorhang", "#3b3856", "#252338", "quer", 1.0, dunst=0.0), 0, wy - 0.05, an="wand")
        falten = teile(f"Vorhangfalten_{seite}", [formen.band([(kante + sx * (0.10 + 0.11 * i), fz1 + 0.18), (kante + sx * (0.12 + 0.11 * i), 1.6), (kante + sx * (0.10 + 0.105 * i), 0.66)], 0.012, 0.006) for i in range(4)],
                       P("Vorhangfalte", "#1d1b2c", dunst=0.0), wy - 0.055, "wand")
        vorhaenge += [v, falten]
    teil("Vorhangstange", R(fx1 - fx0 + 1.5, 0.045, fenster_x, fz1 + 0.24), P("Stange", "#15141d", dunst=0.0), 0, wy - 0.06, an="wand")
    # ---- Wandregal mit Buechern und Teddy (links), Bild (links unten)
    rx = fenster_x - 1.62
    teil("Regal", R(0.86, 0.05, rx, 2.34), P("Regal", "#4a3a34", dunst=0.0), 0, wy - 0.07, an="wand")
    buecher = [R(0.07, h, rx - 0.36 + 0.085 * i, 2.365 + h / 2) for i, h in enumerate((0.30, 0.25, 0.33, 0.27, 0.21))]
    for i, (b, farbe) in enumerate(zip(buecher, ("#6a3340", "#33506a", "#5c5a34", "#40365f", "#6a4a2e"))):
        teil(f"Buch_{i}", b, P(f"Buch_{i}", farbe, dunst=0.0), 0, wy - 0.075, an="wand")
    tx, tz = rx + 0.25, 2.365
    teddy = [formen.ellipse(0.105, 0.12, 24, tx, tz + 0.12), formen.kreis(0.085, 24, tx, tz + 0.30), formen.kreis(0.034, 14, tx - 0.07, tz + 0.375), formen.kreis(0.034, 14, tx + 0.07, tz + 0.375),
             formen.ellipse(0.04, 0.055, 14, tx - 0.11, tz + 0.10), formen.ellipse(0.04, 0.055, 14, tx + 0.11, tz + 0.10), formen.ellipse(0.045, 0.035, 14, tx - 0.06, tz + 0.02), formen.ellipse(0.045, 0.035, 14, tx + 0.06, tz + 0.02)]
    teile("Teddy", teddy, P("Teddy", "#5a4636", dunst=0.0), wy - 0.08, "wand")
    teile("Teddy_Gesicht", [formen.kreis(0.011, 10, tx - 0.03, tz + 0.315), formen.kreis(0.011, 10, tx + 0.03, tz + 0.315), formen.ellipse(0.02, 0.014, 12, tx, tz + 0.275)], P("Teddy_Dunkel", "#17120f", dunst=0.0), wy - 0.085, "wand")
    teil("Bild_Rahmen", R(0.52, 0.42, rx - 0.02, 1.62), P("Bilderrahmen", "#55473c", dunst=0.0), 0, wy - 0.07, an="wand")
    teil("Bild", R(0.42, 0.32, rx - 0.02, 1.62), P("Bild", "#3d4a63", dunst=0.0), 0, wy - 0.075, an="wand")
    teile("Bild_Motiv", [[(rx - 0.21, 1.47), (rx - 0.08, 1.63), (rx + 0.02, 1.54), (rx + 0.11, 1.66), (rx + 0.19, 1.47)], formen.kreis(0.035, 16, rx + 0.10, 1.71)], P("Bild_Motiv", "#6d7a94", dunst=0.0), wy - 0.08, "wand")
    # ---- Bett: Kopfteil und Kissen hinter der Figur, Decke und Fussteil davor
    bx0, bx1 = fenster_x - 1.82, fenster_x + 0.60
    traeger["bett"] = teil("Bett_Kopfteil", formen.rundrechteck(1.20, 1.15, 0.12, 6, bx0 + 0.62, 0.575), P("Bettholz", "#3d2f2a", dunst=0.0), 0, 0.42)
    teil("Bett_Matratze", R(bx1 - bx0, 0.18, (bx0 + bx1) / 2, 0.45), P("Laken", "#56597a", dunst=0.0), 0, 0.34, an="bett")
    teil("Kissen", formen.rundrechteck(0.86, 0.44, 0.16, 6, bx0 + 0.66, 0.74), material.verlauf("Zimmer_Kissen", "#8f93b5", "#5f6388", "hoch", 0.9, dunst=0.0), 0, 0.28, an="bett")
    decke = formen.glatt([(bx0 + 0.10, 0.30), (bx0 + 0.12, 0.72), (bx0 + 0.55, 0.80), (bx0 + 1.10, 0.76), (bx0 + 1.60, 0.69), (bx1 - 0.25, 0.63), (bx1 + 0.02, 0.52), (bx1 + 0.03, 0.30)], 6)
    teil("Decke", decke, material.verlauf("Zimmer_Decke", "#3e4a78", "#27305a", "hoch", 0.9, dunst=0.0), 0, -0.14, an="bett")
    teile("Decke_Falten", [formen.band([(bx0 + 0.45 + 0.36 * i, 0.74 - 0.03 * i), (bx0 + 0.52 + 0.36 * i, 0.56), (bx0 + 0.47 + 0.36 * i, 0.38)], 0.010, 0.004) for i in range(5)], P("Deckenfalte", "#1c2446", dunst=0.0), -0.145, "bett")
    teil("Decke_Umschlag", formen.band([(bx0 + 0.12, 0.70), (bx0 + 0.55, 0.78), (bx0 + 1.10, 0.74), (bx0 + 1.60, 0.67), (bx1 - 0.25, 0.61)], 0.085), P("Umschlag", "#6f7aa8", dunst=0.0), 0, -0.15, an="bett")
    teil("Bett_Rahmen", R(bx1 - bx0 + 0.10, 0.34, (bx0 + bx1) / 2, 0.17), P("Bettholz", "#3d2f2a", dunst=0.0), 0, -0.16, an="bett")
    teil("Bett_Fussteil", formen.rundrechteck(0.16, 0.78, 0.06, 5, bx1 + 0.05, 0.39), P("Bettholz", "#3d2f2a", dunst=0.0), 0, -0.17, an="bett")
    teil("Teppich", [(bx1 + 0.35, 0.0), (bx1 + 1.9, 0.0), (bx1 + 1.75, 0.05), (bx1 + 0.5, 0.05)], P("Teppich", "#4b3344", dunst=0.0), 0, -0.6)
    # ---- Licht: Mondlicht faellt durchs Fenster auf Bett und Boden
    licht.stimmung("innen_dunkel")
    mondlicht, _ = licht.lampe("Mondfenster", fenster_x - 0.25, 2.0, tiefe=-1.0, hexfarbe="#9fb4f0", helligkeit=0.85, reichweite=2.2)
    # Lichtbahn vom Fensterbrett schraeg hinunter auf den Boden (liegt knapp vor der Wand, hinter dem Bett)
    bahn = formen.gitter(naming.name("FX", "Kegel", "Mondfenster"), lambda u, v: (fx0 + (fx1 - fx0) * u - 1.25 * v - (fx0 + fx1) / 2, -fz0 * v),
                         8, 16, material.schein("Kegel_Mondfenster", "#9fb4f0", 0.20, "kegel", 0.8), ((fx0 + fx1) / 2, wy - 0.09, fz0 - 0.16), _szene.sammlung("COL_Effekte"))
    bahn.visible_shadow = False
    bahn["schwebt_erlaubt"] = True
    licht.lichtinsel("Mondfenster", fenster_x - 1.35, 0.15, 2.0, 1.0, "#9fb4f0", 0.20)
    if lebendig:
        for i, v in enumerate(vorhaenge):
            leben.welle(v, 0.022, 0.9, 96 + 10 * i, 0.6, 2.4, phase=2.0 * i)
        leben.welle(garten, 0.05, 3.0, 110, 0.6, 2.2)
        leben.flackere(mondlicht, 0.08, 0.4, seed=9.0)                # Wolken vor dem Mond
    return {"figur_x": bx0 + 0.66, "figur_z": 0.20, "fenster": (fenster_x, (fz0 + fz1) / 2), "scheibe_rechts": fenster_x + 0.335, "monster_tiefe": 1.6, "mondlicht": mondlicht, "lichtbahn": bahn, "mond": mond}
