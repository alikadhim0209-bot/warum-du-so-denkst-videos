"""Schauplaetze: fertige Buehnenbilder aus dem Umgebungsbaukasten – samt Lichtstimmung und Eigenbewegung.

Jede Funktion baut in die aktuelle Szene und gibt ein Woerterbuch mit Bezugspunkten zurueck (wo Figuren stehen,
welche Lampen es gibt). Mit lebendig=True bewegt sich die Kulisse von allein (studio/leben.py).

Auftrag 10 – zwei Erweiterungen, beide nur auf Wunsch (Standard unveraendert, damit fertige Projekte gleich bleiben):
    lebendig="voll"   zusaetzlich zu allem von lebendig=True: ziehende Nebelschwaden, Wind und Boeen, Rauch, flackernde
                      Fenster, Wolken und ihre Schatten, Fledermaeuse/Kraehen, Staub im Lichtkegel, funkelnde Sterne ...
                      (je Schauplatz 5 bis 7 zusaetzliche unabhaengige Bewegungen, Liste: leben.liste())
    wetter=None|"regen"|"gewitter"|"schnee"|"schneetreiben"   Wetter fuer jeden Schauplatz (innen: nur hinter dem Fenster)

Auftrag 11 – lebendig="deutlich": alles aus "voll", aber so stark, dass man es im fertigen Bild sieht (gemessen mit einem strengeren
Massstab: in 2 Sekunden aendern sich mindestens 0,5 % des Bildes um mehr als 10 Graustufen, skripte/10 + qa/umgebung_messen.py):
    Kornfeld       Boeen staerker und haeufiger, Wolkenschatten dunkler und schneller, drei Kraehen oefter und naeher, mehr Spreu
    Kinderzimmer   Scheinwerfer eines vorbeifahrenden Autos wandert ueber die Wand, Ast-Schatten dunkler, laenger, mit zweitem Ast,
                   Wolken dimmen das Mondlicht staerker, Vorhaenge im Luftzug; Regen hinter dem Fenster dichter und heller, dazu
                   Tropfen, die aussen an der Scheibe herunterlaufen
    Dorfstrasse, Winterhof, Gasse   Nebelschwaden dichter und schneller
"voll" und True bauen unveraendert wie vorher.

    dorfstrasse_nacht()    Strasse mit zwei Haeusern, Zaun, Laterne, Bodennebel
    kornfeld_mittag()      Getreidefeld in vier Ebenen, Mittagssonne, Staub
    winterhof_nacht()      verschneiter Hof, Haus mit Feuerschein, fallender Schnee
    gasse_nacht()          dunkle Gasse mit grossem Mond, Haus, Nebel
    kinderzimmer_nacht()   Zimmer von innen: Bett, hohes Fenster in den Garten, Mondlicht
"""
import math
import random
import bpy
from . import konfig, stil, kulisse, licht, leben, material, formen, naming, szene as _szene

T = konfig.TIEFE
VOLL = "voll"
DEUTLICH = "deutlich"                # Auftrag 11
STUFEN_VOLL = (VOLL, DEUTLICH)
PROBE12 = "probe12"             # Auftrag 12: NUR ZUR PROBE (kein Produktionsstandard, in der Kette nicht waehlbar). Wie "deutlich", aber mit
                                # ziehendem Nebel (_nebel_ziehend) und einem Scheinwerfer, der durchs Fenster faellt (_scheinwerfer_durchs_fenster)
WIND = 3.0                      # m/s: so schnell laeuft eine Boee ueber die Buehne (Versatz zwischen Gras, Baum, Busch)


# ------------------------------------------------------------------ Hilfen fuer die Stufe "voll" (Auftrag 10)
def _fenster_flackern(wand, tempo=0.5, staerke=0.40, seed=0.0, gleich=False, gruppe="Fenster"):
    """Jedes leuchtende Fenster eines Hauses aus kulisse.haus bekommt ein eigenes Material und flackert (Kerze, Herdfeuer);
    sein Schein flackert im selben Takt. gleich=True: beide Fenster im selben Takt (ein Feuer im Raum)."""
    basis = wand.name.split(".")[0]
    hausname = basis.split("_", 2)[-1]
    for i, seite in enumerate(("L", "R")):
        fenster = bpy.data.objects.get(f"{basis}.Fenster{seite}")
        if fenster is None or not fenster.material_slots:
            continue
        alt = fenster.material_slots[0].material
        neu = alt.copy()
        neu.name = f"{alt.name}_{hausname}{seite}"
        fenster.material_slots[0].material = neu
        s_ = seed if gleich else seed + 4.7 * i
        leben.flackere_wert(neu.node_tree, neu.node_tree.nodes["Papier"].inputs["Leuchten"], staerke, tempo, s_, gruppe=gruppe, objekte=[fenster], symmetrisch=True)
        schein = bpy.data.objects.get(f"FX_Schein_Fenster_{hausname}{seite}")
        if schein is not None and schein.material_slots:
            m = schein.material_slots[0].material
            leben.flackere_wert(m.node_tree, m.node_tree.nodes["Staerke"].inputs[1], staerke, tempo, s_, gruppe=gruppe, objekte=[schein], symmetrisch=True)


def _schein_flackern(namen, staerke, tempo, seed, gruppe):
    """Sichtbare Lichtformen (Kegel, Schein, Lichtinsel) flackern im Takt einer Lampe mit denselben staerke/tempo/seed."""
    for mname in namen:
        m = bpy.data.materials.get(mname)
        if m is None:
            continue
        objekte = [o for o in bpy.data.objects if o.type == "MESH" and any(sl.material == m for sl in o.material_slots)]
        knoten = m.node_tree.nodes["Staerke"]
        sock = knoten.outputs[0] if knoten.type == "VALUE" else knoten.inputs[1]     # leucht(): Wert-Knoten · schein(): Mal-Knoten
        leben.flackere_wert(m.node_tree, sock, staerke, tempo, seed, gruppe=gruppe, objekte=objekte, symmetrisch=True)


def _schwaden(name, ebenen, farbe, staerke=1.0):
    """Nebelschwaden in mehreren Ebenen: (tiefe, hoehe, deckkraft, m/s, massstab). Jede Ebene zieht und wabert fuer sich.
    staerke > 1 (Auftrag 11, Stufe "deutlich"): dichter (Deckkraft x staerke, hoechstens 0,7) und schneller (x (1 + 1,5 (staerke - 1)))."""
    out = []
    for j, (tiefe, hoehe, deckkraft, tempo, massstab) in enumerate(ebenen):
        if staerke != 1.0:
            deckkraft, tempo = min(0.7, deckkraft * staerke), tempo * (1.0 + 1.5 * (staerke - 1.0))
        sw = kulisse.nebelschwaden(f"{name}{j}", farbe, hoehe, tiefe, deckkraft, massstab=massstab)
        leben.ziehe(sw, tempo, gruppe="Nebelschwaden")
        leben.wabere(sw.material_slots[0].material, 0.02 + 0.01 * j, gruppe="Nebelschwaden", objekte=[sw])
        out.append(sw)
    return out


def _nebel_ziehend(name, farbe, ebenen):
    """Auftrag 12 (nur Probe): Nebel, dessen Bewegung innerhalb von zwei Sekunden klar zu sehen ist – kein Schleier.

    Was gegenueber _schwaden anders ist (dort war eine Schwade groesser als das Bild und zog 0,1 bis 0,35 m/s: im Bild aenderte sich
    in zwei Sekunden fast nichts):
      einzelne Schwaden   Muster etwa 0,7 m hoch und 1,6 m breit (vorher rund 3 m), hoher Kontrast: zwischen den Schwaden ist die Sicht frei
      Wind                alle Ebenen ziehen in dieselbe Richtung, die nahen schneller als die fernen (0,3 bis 0,6 m/s)
      Tiefe               mehrere Ebenen, eine davon VOR der Spielebene: der Nebel zieht auch vor den Figuren vorbei
      Verformen           die Schwaden veraendern beim Ziehen ihre Form (wabere, vier- bis fuenfmal so schnell wie bisher)
    ebenen = (tiefe, hoehe, deckkraft, m/s, massstab)."""
    out = []
    for j, (tiefe, hoehe, deckkraft, tempo, massstab) in enumerate(ebenen):
        sw = kulisse.nebelschwaden(f"{name}Zug{j}", farbe, hoehe, tiefe, deckkraft, massstab=massstab, kontrast=3.2, breite=140.0, haerte=1.1, unten_weich=0.25)
        sw.scale.x = 2.2                                              # Schwaden breiter als hoch (das Muster liegt in Objektkoordinaten)
        leben.ziehe(sw, tempo, gruppe="Nebel zieht")
        leben.wabere(sw.material_slots[0].material, 0.10 + 0.03 * j, gruppe="Nebel zieht", objekte=[sw])
        out.append(sw)
    return out


def _scheinwerfer_durchs_fenster(fx0, fx1, fz0, wy, dauer_s=2.6, pause_s=9.0, start_s=0.8, laenge_s=150.0, ausschlag=1.9):
    """Auftrag 12 (nur Probe): Scheinwerfer eines vorbeifahrenden Autos, physikalisch plausibler als in der Stufe "deutlich".

    Dort wanderte ein Lichtfleck ueber die Wand – auch ueber Scheibe und Mond, obwohl Licht von draussen die Innenseite der
    Fensterwand nicht treffen kann. Hier:
      Quelle draussen       nichts wird auf Wand, Scheibe oder Mond gemalt; oberhalb der Fensterbank gibt es kein Scheinwerferlicht
      durch die Oeffnung    eine Lichtbahn beginnt in der Breite der Fensteroeffnung an der Fensterbank und reicht bis zum Boden
      wandert               das Auto faehrt vorbei, der Einfallswinkel dreht sich: das untere Ende der Bahn und der helle Fleck am Boden
                            wandern in Gegenrichtung von rechts nach links; die Bahn schwenkt dabei vor der Wand unter dem Fenster
      beleuchtet            eine echte Lampe wandert mit dem Fleck und hellt Boden, Bett und Figur auf, solange das Auto vorbeifaehrt
    Alle dauer_s + pause_s Sekunden ein Durchgang, weich ein- und ausgeblendet."""
    fps = bpy.context.scene.render.fps
    farbe = "#ffe3b0"
    mitte = (fx0 + fx1) / 2
    hoehe = fz0 - 0.16                                                # Unterkante des Fensterbretts bis zum Boden

    def punkt(versatz):                                              # oben so breit wie die Oeffnung, nach unten aufgefaechert und seitlich versetzt
        return lambda u, v: ((fx0 - mitte) + (fx1 - fx0) * u + (versatz + (u - 0.5) * 0.9) * v, -hoehe * v)
    mat = material.schein("Kegel_Scheinwerfer", farbe, 0.0, "kegel", 0.8)
    fx = _szene.sammlung("COL_Effekte")
    bahn = formen.gitter(naming.name("FX", "Kegel", "Scheinwerfer"), punkt(ausschlag), 8, 16, mat, (mitte, wy - 0.092, hoehe), fx)
    ziel = formen.gitter("tmp_Scheinwerfer", punkt(-ausschlag), 8, 16, None, (0.0, 0.0, 0.0), fx)
    bahn.shape_key_add(name="Basis")
    schwenk = bahn.shape_key_add(name="Schwenk")
    for i, v in enumerate(ziel.data.vertices):
        schwenk.data[i].co = v.co
    netz = ziel.data
    bpy.data.objects.remove(ziel)
    bpy.data.meshes.remove(netz)
    bahn.visible_shadow = False
    bahn["schwebt_erlaubt"] = True
    insel = licht.lichtinsel("Scheinwerfer", mitte + ausschlag, -0.45, 1.7, 0.9, farbe, 0.0)
    lampe, _ = licht.lampe("Scheinwerfer", mitte + ausschlag, 0.75, tiefe=-0.9, hexfarbe=farbe, helligkeit=1.0, reichweite=1.5)
    watt = lampe.data.energy
    m_insel = insel.material_slots[0].material
    st_bahn, st_insel = mat.node_tree.nodes["Staerke"].inputs[1], m_insel.node_tree.nodes["Staerke"].inputs[1]
    blende = max(1, int(0.35 * fps))
    t = start_s
    while 1 + t * fps < laenge_s * fps:
        f0, f1 = int(1 + t * fps), int(1 + (t + dauer_s) * fps)
        for f, anteil in ((f0, 0.0), (f1, 1.0)):
            schwenk.value = anteil
            schwenk.keyframe_insert("value", frame=f)
            for o in (insel, lampe):
                o.location.x = mitte + ausschlag * (1.0 - 2.0 * anteil)
                o.keyframe_insert("location", index=0, frame=f)
        for f, an in ((f0, 0.0), (f0 + blende, 1.0), (f1 - blende, 1.0), (f1, 0.0)):
            st_bahn.default_value = 0.42 * an
            st_bahn.keyframe_insert("default_value", frame=f)
            st_insel.default_value = 0.50 * an
            st_insel.keyframe_insert("default_value", frame=f)
            lampe.data.energy = watt * an
            lampe.data.keyframe_insert("energy", frame=f)
        t += dauer_s + pause_s
    for block in (bahn.data.shape_keys, insel, lampe):               # gleichmaessig wandern; zwischen zwei Durchgaengen ist alles dunkel
        for fc in leben._kurven(block):
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
    schwenk.value = 0.0
    lampe.data.energy = 0.0
    leben.merke("Scheinwerfer", "wandere", [bahn, insel, lampe], f"Lichtbahn und Bodenfleck {ausschlag:+.1f} -> {-ausschlag:+.1f} m in {dauer_s} s, alle {dauer_s + pause_s:.1f} s",
                bloecke=[bahn.data.shape_keys, insel, lampe, lampe.data, mat, m_insel])
    return bahn, insel, lampe


def _sterne_funkeln(seed, **kw):
    for g, o in enumerate(kulisse.sterne_funkelnd(seed=seed, **kw)):
        m = o.material_slots[0].material
        leben.flackere_wert(m.node_tree, m.node_tree.nodes["Staerke"].outputs[0], 0.8, 0.45, seed + 1.7 * g, gruppe="Sterne funkeln", objekte=[o])


def _wolkenzug(name, geschwindigkeit, **kw):
    obj, eintraege = kulisse.wolken(name, **kw)
    leben.ziehe(obj, geschwindigkeit, gruppe="Wolken")
    for e in eintraege:
        e["v"] = geschwindigkeit
    return obj, eintraege


def _wetter(wetter, innen=False, himmel=None, blitze_s=(3.5, 14.0, 29.0, 47.0, 63.0), deutlich=False, fenster=None):
    """Regen, Gewitter, Schnee oder Schneetreiben fuer jeden Schauplatz. innen=True: nur draussen hinter dem Fenster.
    deutlich=True (Auftrag 11) mit innen: Regen dichter, heller und mit laengeren Strichen (vorher im Probebild kaum zu sehen: 281
    Bildpunkte); fenster = (x, unterkante, oberkante, wand_tiefe): Tropfen laufen aussen an der Scheibe herunter (hinter der Wand,
    also nur in der Fensteroeffnung sichtbar)."""
    if not wetter:
        return
    fps = bpy.context.scene.render.fps
    if wetter in ("regen", "gewitter"):
        ebenen = ((1.5, 120, 0.24, -7.0), (4.5, 160, 0.20, -6.5)) if innen else \
                 ((T["mittelgrund"] + 1.0, 230, 0.18, -6.5), (T["hinter_spiel"] - 0.4, 150, 0.24, -7.5), (T["vordergrund"] + 0.4, 60, 0.30, -9.0))
        dichte, hell, lang = (1.7, 1.9, 1.4) if (innen and deutlich) else (1.0, 1.0, 1.0)
        for j, (tiefe, n, staerke, tempo) in enumerate(ebenen):
            k = (konfig.KAMERA_ABSTAND + tiefe) / konfig.KAMERA_ABSTAND
            r = kulisse.regen(f"W{j}", int(n * dichte), tiefe, 9.0 * k, 10.0 * k, 0.30 * k * lang, 0.009 * k * (1.3 if deutlich and innen else 1.0),
                              staerke=min(0.6, staerke * hell), seed=11 + j)
            leben.treibe_schraeg(r, tempo, -10.0, hoehe=10.0 * k, gruppe="Regen")
        if innen and deutlich and fenster:
            fx, fz0, fz1, wy = fenster
            for j, (n, tempo, seed) in enumerate(((16, -0.22, 71), (10, -0.38, 72))):
                tr = kulisse.flocken(f"Scheibentropfen{j}", n, wy + 0.012 + 0.004 * j, 1.20, fz1 - fz0, 0.014 - 0.003 * j, "#cfe0ff", seed=seed)
                tr.location.x, tr.location.z = fx, fz0
                leben.treibe(tr, meter_pro_s=tempo, hoehe=fz1 - fz0, schwanken=0.015, schwank_periode=60, fps=fps, gruppe="Tropfen an der Scheibe")
        if wetter == "gewitter":
            leben.blitz([int(1 + t * fps) for t in blitze_s], 1.6, himmel, gruppe="Gewitter")
    elif wetter in ("schnee", "schneetreiben"):
        tiefen = ((1.6, 70, 5.0), (4.0, 110, 7.0)) if innen else ((1.5, 150, 6.5), (-1.5, 60, 5.5))
        for j, (tiefe, n, hoehe) in enumerate(tiefen):
            k = (konfig.KAMERA_ABSTAND + tiefe) / konfig.KAMERA_ABSTAND
            fl = kulisse.flocken(f"Wetter{j}", n, tiefe, 9.0 * k, hoehe * k, 0.02, "#e6ecf6", seed=31 + j)
            if wetter == "schnee":
                leben.treibe(fl, meter_pro_s=-0.6 - 0.25 * j, hoehe=hoehe * k, schwanken=0.14, schwank_periode=110, fps=fps, gruppe="Schnee")
            else:
                leben.treibe_schraeg(fl, -1.4 - 0.4 * j, -32.0, hoehe=hoehe * k, schwanken=0.10, schwank_periode=80, gruppe="Schneetreiben")
                leben.boeen_treiben(fl, 0.35, 2.5, seed=9.0, gruppe="Schneetreiben")
    else:
        raise ValueError(f"unbekanntes Wetter '{wetter}' (moeglich: regen, gewitter, schnee, schneetreiben)")


def dorfstrasse_nacht(lebendig=True, wetter=None):
    probe = lebendig == PROBE12                                    # Auftrag 12, nur Probe: sonst wie "deutlich"
    lebendig = DEUTLICH if probe else lebendig
    N = stil.lade()["farben"]["nacht"]
    himmel = kulisse.himmel(N["himmel_unten"], N["himmel_oben"], name="Nacht")
    kulisse.sterne(); kulisse.mond(-16.0, 44.0, 3.4)
    kulisse.boden(N["boden"], "Nacht")
    kulisse.silhouette("Berge", "#0b1420", T["fern"], 11.0, art="berge", seed=5)
    kulisse.silhouette("Wald", N["silhouette"], T["hintergrund"], 3.6, art="baumreihe", seed=3)
    haus_links = kulisse.haus("Links", -3.3, T["mittelgrund"], fenster_leuchten=1.0)
    haus_rechts = kulisse.haus("Rechts", 4.0, T["mittelgrund"], fenster_leuchten=1.0)
    baum = kulisse.baum("Dorf", 0.7, T["mittelgrund"] + 0.6, 5.4, stamm="#1b222c", krone="#16242b", seed=6)
    kulisse.zaun("Strasse", -6.5, -0.9, T["hinter_spiel"], farbe="#39414d")
    laterne = kulisse.laterne("Strasse", 1.25, T["hinter_spiel"])
    nebel = licht.nebelband("Boden", "#93a4c8", 1.5, 80.0, T["mittelgrund"] - 0.4, 0.38)
    graeser = [kulisse.grasbueschel(f"V{i}", x, T["vordergrund"] - 0.6 * (i % 2), 0.32, "#1c2a2a", seed=i) for i, x in enumerate((-2.4, -1.5, -0.2, 1.0, 2.2, 3.0))]
    licht.stimmung("nacht")
    if lebendig:
        leben.pendle(nebel, dx=1.6, periode=420, gruppe="Nebelband")
        for i, g in enumerate(graeser):
            leben.welle(g, 0.035, 1.3, 64 + 7 * i, 0.0, 0.32, phase=i, gruppe="Gras")
        for kind in laterne.children:                                 # die alte Laterne brennt unruhig
            if kind.type == "LIGHT":
                leben.flackere(kind, 0.12, 1.6, seed=1.0, gruppe="Laterne")
    if lebendig in STUFEN_VOLL:
        if probe:
            _nebel_ziehend("Dorf", "#a9b8da", ((T["mittelgrund"] - 0.6, 1.7, 0.55, 0.30, 1.3), (T["hinter_spiel"] - 0.35, 1.2, 0.46, 0.42, 1.5), (T["vordergrund"] + 0.8, 0.8, 0.30, 0.58, 1.7)))
        else:
            _schwaden("Dorf", ((T["mittelgrund"] - 0.6, 1.6, 0.34, 0.10, 0.28), (T["hinter_spiel"] - 0.35, 0.9, 0.22, 0.22, 0.40)), "#93a4c8", staerke=1.6 if lebendig == DEUTLICH else 1.0)
        leben.wiege(baum, grad=0.5, periode_s=4.5, boe_grad=0.9, boe_dauer_s=3.0, versatz_s=baum.location.x / WIND, seed=2.0, gruppe="Baum im Wind")
        for i, krone in enumerate(baum.children):
            leben.pendle(krone, dx=0.035, dz=0.012, periode=70 + 13 * i, phase=i, gruppe="Baum im Wind")
        for g in graeser:                                             # dieselbe Boee laeuft von links nach rechts ueber Gras und Baum
            leben.boe(g, 0.06, 0.0, 0.32, 1.0, 3.0, versatz_s=g.location.x / WIND, seed=2.0, gruppe="Boeen")
        _fenster_flackern(haus_links, 0.5, 0.28, 11.0)           # gemessen: Fenster 0,40 + Laterne 0,35 ergab Helligkeitsleben 0,49, 0,16 + 0,16 ergab 0,27
        _fenster_flackern(haus_rechts, 0.5, 0.28, 23.0)          # (Fenster bei 0,16 einzeln unsichtbar) – die Laterne traegt den Grossteil
        _schein_flackern(("MA_Schein_Kegel_Strasse", "MA_Schein_Strasse", "MA_Schein_Insel_Strasse"), 0.10, 1.6, 1.0, "Laterne")
        staub = kulisse.staubfeld("Laternenstaub", 70, T["hinter_spiel"] - 0.32, 1.87, 0.0, 2.6, 3.4, 0.0065,
                                  material.lichtstaub("Laterne", "#f2f5ff", 0.9, (1.87, 3.2), -90.0, 3.2, 0.34, 2.5), seed=3)
        leben.treibe(staub, meter_pro_s=0.05, hoehe=3.4, schwanken=0.10, schwank_periode=170, gruppe="Staub im Laternenlicht")
        _wolkenzug("Dorf", 0.55, anzahl=9, z_bereich=(10.0, 26.0), hexfarbe="#1e2a40", deckkraft=0.72, x_bereich=(-110.0, 30.0), seed=3)
        for i, fm in enumerate(kulisse.flieger("Dorf", 2, "fledermaus", T["mittelgrund"] - 0.8, 0.20)):      # vor dem Baum (dahinter verdeckt, gemessen)
            leben.fliege(fm, -9.0, 9.0, 3.7 + 0.35 * i, dauer_s=5.0, pause_s=9.0, bogen=0.35, start_s=-1.8 + 0.7 * i, schlag_s=0.22, gruppe="Fledermaeuse")
        _sterne_funkeln(41.0, anzahl=24, x_bereich=(-40.0, 40.0), z_bereich=(14.0, 40.0))
    _wetter(wetter, himmel=himmel.material_slots[0].material)
    return {"figur_x": -0.6, "laterne_x": 1.25}


def kornfeld_mittag(lebendig=True, wetter=None):
    lebendig = DEUTLICH if lebendig == PROBE12 else lebendig       # Auftrag 12: die Probe-Stufe aendert im Kornfeld nichts (kein Nebel, kein Fenster)
    himmel = kulisse.himmel("#f1e2b4", "#86b0c8", "#bcd3d0", name="Mittag", verlauf_hoehe=48.0)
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
                leben.welle(kind, 0.045 * hoehe, 2.6 + 0.5 * i, 78 - 6 * i, hoehe * 0.38, hoehe * 0.7, phase=1.3 * i, gruppe="Korn wogt")
        leben.treibe(staub, meter_pro_s=0.10, hoehe=3.6, schwanken=0.10, schwank_periode=150, gruppe="Staub")
    if lebendig in STUFEN_VOLL:
        d = lebendig == DEUTLICH                               # Auftrag 11: staerker, schneller, oefter
        for i, (sockel, hoehe) in enumerate(zip(felder, (1.7, 1.15, 0.78, 0.50))):
            for kind in sockel.children:                    # Boeen laufen als Neigungswelle uebers Feld
                leben.boe_welle(kind, (0.13 if d else 0.08) * hoehe, 7.0, 3.2, hoehe * 0.38, hoehe * 0.7, boe_dauer_s=3.0 if d else 4.0, seed=4.0, gruppe="Boeen")
        _wolkenzug("Mittag", 0.9 if d else 0.5, anzahl=8, z_bereich=(10.0, 18.0), hexfarbe="#f7f3e6", deckkraft=0.85, x_bereich=(-90.0, 40.0), seed=3)
        for o in kulisse.wolkenschatten("Feld", [(T["hintergrund"], 1.7), (2.4, 1.15), (0.9, 0.78), (-2.2, 0.50)], x0=-1.0, abstand=13.0, deckkraft=0.40 if d else 0.24):
            leben.ziehe(o, 0.85 if d else 0.45, gruppe="Wolkenschatten")
        for i, v in enumerate(kulisse.flieger("Feld", 3 if d else 2, "vogel", (T["mittelgrund"] + 0.6) if d else (T["hintergrund"] - 0.4), 0.30 if d else 0.26, "#1d1a18")):
            leben.fliege(v, -10.0, 10.0, 2.8 + 0.4 * i, dauer_s=9.0, pause_s=4.0 if d else 11.0, bogen=0.25, start_s=(-6.0 + 3.0 * i) if d else (-3.6 + 1.1 * i),
                         schlag_s=0.5, schlag_tiefe=0.45, gruppe="Kraehen")
        for i, b in enumerate(kulisse.blaetter("Spreu", 10 if d else 4, T["vordergrund"] + 0.5, 0.08 if d else 0.06, ("#e0c062", "#c9a24a", "#b08a3a"), seed=5)):
            leben.fliege(b, -4.0, 4.0, 0.9 + (0.12 if d else 0.3) * i, dauer_s=5.0, pause_s=(1.5 + 0.7 * i) if d else (6.0 + 1.5 * i), bogen=0.30,
                         start_s=(-4.5 + 1.1 * i) if d else (-1.8 + 2.7 * i), schlag_s=0.0, drehen=1.2, gruppe="Spreu im Wind")
    _wetter(wetter, himmel=himmel.material_slots[0].material)
    return {"figur_x": -0.62, "monster_x": 0.30}


def winterhof_nacht(lebendig=True, wetter=None):
    probe = lebendig == PROBE12                                    # Auftrag 12, nur Probe: sonst wie "deutlich"
    lebendig = DEUTLICH if probe else lebendig
    himmel = kulisse.himmel("#16263a", "#060b18", name="Winternacht")
    kulisse.sterne(360, seed=3)
    kulisse.boden("#b9c4d8", "Schnee")
    kulisse.silhouette("Gipfel", "#2a3a58", T["fern"], 13.0, art="berge", seed=9)
    kulisse.silhouette("Tannen", "#0c1522", T["hintergrund"], 4.8, art="baumreihe", seed=6)
    hof = kulisse.haus("Hof", -3.2, T["mittelgrund"], wand="#7d6a58", dach="#d8dfea", fenster_leuchten=1.0)
    hinten = kulisse.flocken("Schnee_Hinten", 150, 1.5, 9.0, 6.5, 0.02, "#dfe6f2", seed=1)
    vorn = kulisse.flocken("Schnee_Vorn", 60, -1.5, 6.0, 5.5, 0.020, "#eef2f9", seed=2)
    nebel = licht.nebelband("Schnee", "#8fa0c2", 1.2, 80.0, T["mittelgrund"] - 0.5, 0.30)
    licht.stimmung("nacht")
    feuer, _ = licht.lampe("Feuerschein", -1.25, 1.55, tiefe=-1.3, hexfarbe="#ffa450", helligkeit=1.0, reichweite=1.9)
    licht.lampe("Mondkante", 1.9, 3.0, tiefe=-0.8, hexfarbe="#8fb0ff", helligkeit=0.7, reichweite=1.8)
    if lebendig:
        leben.treibe(hinten, meter_pro_s=-0.55, hoehe=6.5, schwanken=0.12, schwank_periode=130, gruppe="Schnee")
        leben.treibe(vorn, meter_pro_s=-0.85, hoehe=5.5, schwanken=0.16, schwank_periode=100, gruppe="Schnee")
        leben.pendle(nebel, dx=1.2, periode=380, gruppe="Nebelband")
        leben.flackere(feuer, 0.22, 1.0, seed=3.0, gruppe="Feuerschein")
    if lebendig in STUFEN_VOLL:
        sx, sz = kulisse.schornstein(hof, seite=1, hexfarbe="#4a4048")
        leben.steige(kulisse.rauchsaeule("Hof", sx, sz, T["mittelgrund"], 9, 0.20, "#7d8598", 0.40), hoehe=2.4, drift=1.1, dauer_s=6.5, gruppe="Rauch")
        _fenster_flackern(hof, 1.0, 0.35, 3.0, gleich=True, gruppe="Feuerschein")          # das Herdfeuer im Haus: gleicher Takt wie der Feuerschein
        for seite, fx in (("L", -3.2 - 5.0 * 0.31), ("R", -3.2 + 5.0 * 0.31)):
            insel = licht.lichtinsel(f"Fensterlicht{seite}", fx, T["mittelgrund"] - 0.9, 1.3, 0.7, "#ffb064", 0.16)
            m = insel.material_slots[0].material
            leben.flackere_wert(m.node_tree, m.node_tree.nodes["Staerke"].inputs[1], 0.22, 1.0, 3.0, gruppe="Feuerschein", objekte=[insel])
        leben.boeen_treiben(hinten, 0.22, 3.5, seed=6.0, gruppe="Schneetreiben")
        leben.boeen_treiben(vorn, 0.30, 3.5, seed=6.0, gruppe="Schneetreiben")
        if probe:
            _nebel_ziehend("Hof", "#a6b4d2", ((T["mittelgrund"] - 0.7, 1.5, 0.52, 0.30, 1.3), (T["hinter_spiel"] - 0.35, 1.1, 0.44, 0.42, 1.5), (T["vordergrund"] + 0.8, 0.7, 0.28, 0.58, 1.7)))
        else:
            _schwaden("Hof", ((T["mittelgrund"] - 0.7, 1.2, 0.30, 0.12, 0.30),), "#8fa0c2", staerke=1.6 if lebendig == DEUTLICH else 1.0)
        _sterne_funkeln(51.0, anzahl=24, x_bereich=(-40.0, 40.0), z_bereich=(14.0, 40.0))
    _wetter(wetter, himmel=himmel.material_slots[0].material)
    return {"figur_x": -0.84, "monster_x": 0.30}


def gasse_nacht(lebendig=True, wetter=None):
    probe = lebendig == PROBE12                                    # Auftrag 12, nur Probe: sonst wie "deutlich"
    lebendig = DEUTLICH if probe else lebendig
    himmel = kulisse.himmel("#141f33", "#05080f", name="Rabennacht")
    kulisse.sterne(300, seed=11)
    kulisse.mond(5.4, 12.6, 4.6, "#e8ecf2", "#8fa3c8", 0.45)
    kulisse.boden("#1c2430", "Gasse")
    kulisse.silhouette("Huegel", "#0a111c", T["fern"], 3.4, art="huegel", seed=2)
    kulisse.silhouette("Daecher", "#070c14", T["hintergrund"], 3.0, art="baumreihe", seed=12)
    haus = kulisse.haus("Gasse", -3.3, T["mittelgrund"], wand="#6c665f", dach="#3a2a26", fenster_leuchten=1.0)
    nebel = licht.nebelband("Gasse", "#7f8fb0", 1.3, 80.0, T["mittelgrund"] - 0.5, 0.34)
    licht.stimmung("nacht")
    mondlicht, _ = licht.lampe("Mondlicht", 1.6, 2.9, tiefe=-1.4, hexfarbe="#a9bcf0", helligkeit=1.0, reichweite=2.0)
    licht.lampe("Gegenlicht", -1.1, 1.3, tiefe=-1.0, hexfarbe="#6f86c8", helligkeit=0.5, reichweite=1.6)
    if lebendig:
        leben.pendle(nebel, dx=1.8, periode=400, gruppe="Nebelband")
        leben.flackere(mondlicht, 0.10, 0.4, seed=5.0, gruppe="Mondlicht")      # Wolken ziehen vor dem Mond vorbei
    if lebendig in STUFEN_VOLL:
        if probe:
            _nebel_ziehend("Gasse", "#9aa9c8", ((T["mittelgrund"] - 0.7, 1.6, 0.55, 0.30, 1.3), (T["hinter_spiel"] - 0.4, 1.1, 0.46, 0.42, 1.5), (T["vordergrund"] + 0.8, 0.7, 0.30, 0.58, 1.7)))
        else:
            _schwaden("Gasse", ((T["mittelgrund"] - 0.7, 1.4, 0.32, 0.09, 0.28), (T["hinter_spiel"] - 0.4, 0.8, 0.20, 0.20, 0.42)), "#7f8fb0", staerke=1.6 if lebendig == DEUTLICH else 1.0)
        _, wolken = _wolkenzug("Gasse", 0.6, anzahl=7, z_bereich=(9.0, 17.0), breite_bereich=(7.0, 12.0), hexfarbe="#1b2438", deckkraft=0.78, x_bereich=(-70.0, 12.0), seed=5)
        ziele = [(mondlicht.data, mondlicht.data, "energy")]
        m = bpy.data.materials.get("MA_Schein_Mond")
        if m is not None:
            ziele.append((m.node_tree, m.node_tree.nodes["Staerke"].inputs[1], "default_value"))
        leben.verdecke(wolken, 5.4, 4.6, ziele, dauer_s=150.0, daempfung=0.5, gruppe="Wolkenschatten", objekte=[bpy.data.objects.get("EN_Mond")])
        _fenster_flackern(haus, 0.5, 0.40, 17.0)
        lat = kulisse.wandlaterne("Gasse", haus, haus.location.x + 2.62, 2.2)          # flackernde Laterne an der Hausecke
        _schein_flackern((lat["glas_mat"].name, "MA_Schein_Wandlaterne_Gasse", "MA_Schein_Insel_Wandlaterne_Gasse"), 0.40, 1.2, 12.0, "Wandlaterne")
        rnd = random.Random(8)
        for i, (o, m) in enumerate(kulisse.fernlichter("Gasse", 4, T["hintergrund"], (-0.8, 1.8), (0.5, 1.5), "#e9b766", 0.09, 0.85, seed=8)):
            zeiten = sorted(rnd.uniform(1.0, 60.0) for _ in range(rnd.randint(1, 3)))
            leben.schalte((m.node_tree, m.node_tree.nodes["Staerke"].outputs[0]), zeiten, 0.85, 0.0, start_an=(i % 2 == 0), gruppe="Ferne Lichter", objekte=[o])
        for i, fm in enumerate(kulisse.flieger("Gasse", 3, "fledermaus", T["hintergrund"] - 0.5, 0.22)):
            leben.fliege(fm, 9.0, -9.0, 2.8 + 0.3 * i, dauer_s=5.5, pause_s=10.0, bogen=0.30, start_s=-2.0 + 0.5 * i, schlag_s=0.2, gruppe="Fledermaeuse")
        for i, b in enumerate(kulisse.blaetter("Gasse", 3, T["vordergrund"] + 0.6, 0.09, seed=4)):
            leben.fliege(b, -4.0, 4.0, 0.5 + 0.35 * i, dauer_s=4.5, pause_s=7.0 + 2.0 * i, bogen=0.35, start_s=-1.6 + 3.3 * i, schlag_s=0.0, drehen=1.5, gruppe="Blaetter im Wind")
    _wetter(wetter, himmel=himmel.material_slots[0].material)
    return {"figur_x": -0.70, "monster_x": 0.32}


def kinderzimmer_nacht(lebendig=True, fenster_x=0.35, wetter=None):
    """Kinderzimmer von innen. Das Fenster sitzt hoch (Unterkante 1,45 m) – so schaut ein 2,5 m grosses Wesen im Garten genau hinein.

    Ebenen von hinten nach vorn: Himmel und Mond · Gartenbaeume · [Platz fuer das Monster bei Y = 1,6] · Wand mit Fensteroeffnung (Y = 1,0)
    · Rahmen, Vorhaenge, Regal · Bett mit Kopfteil und Kissen · [Figur bei Y = 0] · Bettdecke und Fussteil.
    """
    probe = lebendig == PROBE12                                    # Auftrag 12, nur Probe: sonst wie "deutlich"
    lebendig = DEUTLICH if probe else lebendig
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
    himmel = kulisse.himmel("#1a2740", "#070b16", name="Fensternacht")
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
    insel = licht.lichtinsel("Mondfenster", fenster_x - 1.35, 0.15, 2.0, 1.0, "#9fb4f0", 0.20)
    if lebendig:
        for i, v in enumerate(vorhaenge):
            leben.welle(v, 0.045 if lebendig == DEUTLICH else 0.022, 0.9, (70 if lebendig == DEUTLICH else 96) + 10 * i, 0.6, 2.4, phase=2.0 * i, gruppe="Vorhaenge")
        leben.welle(garten, 0.05, 3.0, 110, 0.6, 2.2, gruppe="Gartenbaeume")
        leben.flackere(mondlicht, 0.08, 0.4, seed=9.0, gruppe="Mondlicht")      # Wolken vor dem Mond
    if lebendig in STUFEN_VOLL:
        d = lebendig == DEUTLICH                               # Auftrag 11: staerker
        _, wolken = _wolkenzug("Fenster", 0.20 if d else 0.12, anzahl=6, tiefe=11.6, z_bereich=(2.6, 3.6), breite_bereich=(0.9, 1.5), hexfarbe="#1c2840", deckkraft=0.8,
                               x_bereich=(-14.0, 1.5), seed=6)
        ziele = [(mondlicht.data, mondlicht.data, "energy")]
        for mname in ("MA_Schein_Fenstermond", "MA_Schein_Kegel_Mondfenster", "MA_Schein_Insel_Mondfenster"):
            m = bpy.data.materials.get(mname)
            if m is not None:
                ziele.append((m.node_tree, m.node_tree.nodes["Staerke"].inputs[1], "default_value"))
        leben.verdecke(wolken, fenster_x - 0.55, 0.66, ziele, dauer_s=150.0, daempfung=0.80 if d else 0.55, gruppe="Wolkenschatten", objekte=[mond, bahn, insel])
        ast = kulisse.astschatten("Fenster", fx1 + 0.30, fz1 - 0.10, wy - 0.095, laenge=2.1 if d else 1.5, grad=205.0, deckkraft=0.50 if d else 0.30)
        leben.wiege(ast, grad=4.0 if d else 2.2, periode_s=4.0 if d else 5.0, boe_grad=7.0 if d else 3.0, boe_dauer_s=3.0, seed=2.0, gruppe="Ast-Schatten")
        if d:
            ast2 = kulisse.astschatten("Fenster2", fx0 - 0.20, fz1 + 0.35, wy - 0.094, laenge=1.6, grad=160.0, deckkraft=0.42, seed=9)
            leben.wiege(ast2, grad=3.5, periode_s=5.5, boe_grad=6.0, boe_dauer_s=3.5, versatz_s=0.7, seed=5.0, gruppe="Ast-Schatten 2")
            if probe:
                _scheinwerfer_durchs_fenster(fx0, fx1, fz0, wy)
            else:
                # Scheinwerfer eines vorbeifahrenden Autos: ein warmer Lichtfleck wandert ueber Wand und Tapete (alle 11,6 s, 2,6 s lang)
                sw = licht.schein("Scheinwerfer", fx0 - 2.6, 2.3, 0.75, "#ffe3b0", 0.0, tiefe=wy - 0.097, haerte=1.6)
                m_sw = sw.material_slots[0].material
                leben.wandere(sw, fx0 - 2.6, fx1 + 2.2, dauer_s=2.6, pause_s=9.0, start_s=0.8, wert=(m_sw.node_tree, m_sw.node_tree.nodes["Staerke"].inputs[1]),
                              an=0.55, gruppe="Scheinwerfer")
        staub = kulisse.staubfeld("Mondstaub", 60, wy - 0.10, fenster_x - 0.62, 0.0, 2.4, 1.6, 0.005,
                                  material.lichtstaub("Mondfenster", "#c9d6ff", 0.75, (fenster_x, fz0 - 0.16), -130.8, 1.91, 0.98, 0.98), seed=4)
        leben.treibe(staub, meter_pro_s=0.03, hoehe=1.6, schwanken=0.08, schwank_periode=190, gruppe="Staub im Mondlicht")
        _sterne_funkeln(61.0, anzahl=18, x_bereich=(-2.5, 8.0), z_bereich=(3.0, 11.0), radius=0.22)
    _wetter(wetter, innen=True, himmel=himmel.material_slots[0].material, deutlich=lebendig == DEUTLICH, fenster=(fenster_x, fz0, fz1, wy))
    return {"figur_x": bx0 + 0.66, "figur_z": 0.20, "fenster": (fenster_x, (fz0 + fz1) / 2), "scheibe_rechts": fenster_x + 0.335, "monster_tiefe": 1.6, "mondlicht": mondlicht, "lichtbahn": bahn, "mond": mond}
