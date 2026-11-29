"""Umgebungsbaukasten: Buehnenboden, Himmel, Hintergrundebenen und erste Kulissenteile.

Jedes Teil ist eine flache Papierform, die AUF dem Boden steht (Unterkante z = 0) und in einer
Tiefenebene (Y) platziert wird. Dadurch stimmen Groesse, Verdeckung und Parallaxe von selbst.
"""
import math
import random
import bpy
from . import konfig, formen, material, naming, licht, szene as _szene


def _heller(hexfarbe, faktor):
    h = hexfarbe.lstrip("#")
    return "#%02x%02x%02x" % tuple(min(255, int(int(h[i:i + 2], 16) * faktor)) for i in (0, 2, 4))


def _k():
    return _szene.sammlung("COL_Kulisse")


def boden(hexfarbe, name="Boden", licht_anteil=1.0):
    """Echter Buehnenboden (liegt flach). Lampen zeichnen darauf Lichtinseln, Figuren stehen darauf."""
    mat = material.papier(f"Boden_{name}", hexfarbe, licht=licht_anteil, dunst=0.0, boden=1.0)
    v = -konfig.KAMERA_ABSTAND + 0.2
    return formen.bodenflaeche(naming.name("EN", "Boden", name), [(-300, v), (300, v), (300, 400), (-300, 400)], mat, 0.0, _k())


def himmel(hex_unten, hex_oben, hex_mitte=None, name="Tag", verlauf_hoehe=55.0):
    """Himmelsflaeche weit hinten. Der Farbverlauf reicht vom Horizont bis `verlauf_hoehe` Meter (dort gemessen), darueber bleibt die obere Farbe."""
    mat = material.himmel(name, hex_unten, hex_oben, hex_mitte, 0.5)
    y = konfig.TIEFE["himmel"]
    obj = formen.flaeche(naming.name("EN", "Himmel", name), formen.rechteck(900, 300, 0.0, 140.0), mat, (0.0, y, 0.0), _k(), uv_grenzen=(-450, 0.0, 450, verlauf_hoehe))
    obj["schwebt_erlaubt"] = True
    return obj


def sterne(anzahl=420, seed=7, hexfarbe="#dfe6f5"):
    rnd = random.Random(seed)
    mat = material.leucht("Stern", hexfarbe, 1.0)
    y = konfig.TIEFE["himmel"] - 1.0
    mesh = bpy.data.meshes.new("EN_Sterne")
    verts, faces = [], []
    for _ in range(anzahl):
        x, z, r = rnd.uniform(-110, 110), rnd.uniform(8, 120), rnd.choice((0.10, 0.10, 0.14, 0.14, 0.22))
        i = len(verts)
        verts += [(x - r, 0, z), (x, 0, z - r), (x + r, 0, z), (x, 0, z + r)]
        faces.append((i, i + 1, i + 2, i + 3))
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new("EN_Sterne", mesh)
    obj.location = (0, y, 0)
    _k().objects.link(obj)
    obj["schwebt_erlaubt"] = True
    return obj


def mond(x=14.0, z=60.0, radius=4.0, hexfarbe="#e9edf2", scheinfarbe="#8fa3c8", schein_staerke=0.35, name="Mond"):
    """Mond oder Sonne am Himmel (leuchtende Scheibe mit Schein)."""
    y = konfig.TIEFE["himmel"] - 2.0
    obj = formen.flaeche(f"EN_{name}", formen.kreis(radius, 64), material.leucht(name, hexfarbe, 1.0), (x, y, z), _k())
    obj["schwebt_erlaubt"] = True
    licht.schein(name, x, z, radius * 4.5, scheinfarbe, schein_staerke, tiefe=y - 0.5, haerte=2.5)["schwebt_erlaubt"] = True
    return obj


def flocken(name="Schnee", anzahl=160, tiefe=-1.0, breite=7.0, hoehe=6.0, radius=0.022, hexfarbe="#e6ecf6", seed=1):
    """Schwebende Teilchen in einer Tiefenebene (Schnee, Staub, Glühwürmchen) als ein Objekt."""
    rnd = random.Random(seed)
    kreise = [formen.kreis(radius * rnd.uniform(0.5, 1.5), 16, rnd.uniform(-breite / 2, breite / 2), rnd.uniform(0.05, hoehe)) for _ in range(anzahl)]
    obj = formen.flaechen(naming.name("FX", "Teilchen", name), kreise, material.leucht(f"Teilchen_{name}", hexfarbe, 0.9), (0.0, tiefe, 0.0), _szene.sammlung("COL_Effekte"))
    obj["schwebt_erlaubt"] = True
    return obj


def silhouette(name, hexfarbe, tiefe, hoehe, art="huegel", seed=1, sockel=0.0, bildbreiten=14.0):
    """Hintergrundebene mit Umrisslinie: 'huegel' (weich), 'berge' (kantig), 'baumreihe' (bucklig). hoehe in Metern an Ort und Stelle."""
    rnd = random.Random(seed)
    k = (konfig.KAMERA_ABSTAND + tiefe) / konfig.KAMERA_ABSTAND
    bb = konfig.BILDHOEHE_STANDARD * konfig.BREITE / konfig.HOEHE * k        # eine Bildbreite in dieser Tiefe
    breite = bb * bildbreiten
    n = int(bildbreiten * 28)
    ph = [rnd.uniform(0, 6.283) for _ in range(6)]
    pts = [(-breite / 2, -0.5)]
    for i in range(n + 1):
        s = i / n * bildbreiten                                              # Position in Bildbreiten
        if art == "berge":
            h = 0.55 * abs(math.sin(s * 1.9 + ph[0])) + 0.30 * abs(math.sin(s * 4.3 + ph[1])) + 0.15 * abs(math.sin(s * 9.1 + ph[2]))
        elif art == "baumreihe":
            h = 0.62 + 0.24 * abs(math.sin(s * 17 + ph[0])) + 0.14 * abs(math.sin(s * 37 + ph[1])) * abs(math.sin(s * 5 + ph[2]))
        else:
            h = 0.55 + 0.28 * math.sin(s * 2.2 + ph[0]) + 0.13 * math.sin(s * 5.1 + ph[1]) + 0.04 * math.sin(s * 11 + ph[2])
        pts.append((-breite / 2 + breite * i / n, sockel + hoehe * max(0.05, h)))
    pts.append((breite / 2, -0.5))
    mat = material.papier(f"Sil_{name}", hexfarbe, licht=0.0)
    return formen.flaeche(naming.name("EN", "Silhouette", name), pts[::-1], mat, (0.0, tiefe, 0.0), _k())


def kornfeld(name, tiefe, hoehe=1.0, farbe="#d9b34c", farbe_dunkel="#b58e30", breite=None, abstand=0.055, seed=1):
    """Getreidefeld als Ebene: dichter Sockel, darueber einzelne Halme mit Aehren."""
    rnd = random.Random(seed)
    k = (konfig.KAMERA_ABSTAND + tiefe) / konfig.KAMERA_ABSTAND
    breite = breite or 9.5 * k
    nm = lambda t: naming.name("EN", "Korn", name, teil=t)
    sockel = formen.flaeche(nm("Sockel"), formen.rechteck(breite, hoehe * 0.70 + 0.5, 0.0, (hoehe * 0.70 - 0.5) / 2), material.papier(f"Korn_{name}_Sockel", farbe_dunkel), (0.0, tiefe, 0.0), _k())
    halme, aehren = [], []
    x = -breite / 2
    while x < breite / 2:
        neig, h = rnd.uniform(-0.09, 0.09) * hoehe, hoehe * rnd.uniform(0.80, 1.08)
        halme.append(formen.band([(x, hoehe * 0.40), (x + neig * 0.45, h * 0.78), (x + neig, h)], 0.016, 0.009))
        aehren.append(formen.blatt(0.17, 0.05, x + neig * 1.12, h + 0.055, 90 - neig / hoehe * 220))
        x += abstand * k * rnd.uniform(0.7, 1.3)
    licht._haenge_an(formen.flaechen(nm("Halme"), halme, material.papier(f"Korn_{name}_Halm", farbe_dunkel), (0.0, tiefe - 0.01, 0.0), _k()), sockel)
    licht._haenge_an(formen.flaechen(nm("Aehren"), aehren, material.papier(f"Korn_{name}_Aehre", farbe), (0.0, tiefe - 0.02, 0.0), _k()), sockel)
    return sockel


def _teil(name, pts, mat, x, tiefe, z=0.0, eltern=None, versatz_y=0.0):
    o = formen.flaeche(name, pts, mat, (x, tiefe + versatz_y, z), _k())
    if eltern is not None:
        licht._haenge_an(o, eltern)
    return o


def haus(name, x, tiefe=None, breite=5.0, wandhoehe=2.6, dachhoehe=1.9, wand="#e1c39d", dach="#7f442a", fenster_leuchten=0.0, fensterfarbe="#e8a85a"):
    """Einfaches Haus als Papierkulisse: Wand, Walmdach, Tuer, zwei Fenster mit Laeden."""
    tiefe = konfig.TIEFE["mittelgrund"] if tiefe is None else tiefe
    nm = lambda t: naming.name("EN", "Haus", name, teil=t)
    w = _teil(nm("Wand"), formen.rechteck(breite, wandhoehe, 0, wandhoehe / 2), material.papier("Haus_Wand", wand), x, tiefe)
    _teil(nm("Sockel"), formen.rechteck(breite, 0.28, 0, 0.14), material.papier("Haus_Sockel", "#8d8474"), x, tiefe, eltern=w, versatz_y=-0.01)
    _teil(nm("Dach"), formen.trapez(breite * 1.22, breite * 0.42, dachhoehe, 0, wandhoehe - 0.05), material.papier("Haus_Dach", dach), x, tiefe, eltern=w, versatz_y=-0.02)
    _teil(nm("Tuer"), formen.rechteck(0.9, 1.9, 0, 0.95 + 0.28), material.papier("Haus_Tuer", "#4b2f20"), x, tiefe, eltern=w, versatz_y=-0.02)
    fm = material.papier("Haus_Fenster", fensterfarbe if fenster_leuchten else "#2b3340", leuchten=fenster_leuchten, licht=0.3)
    for s in (-1, 1):
        fx = x + s * breite * 0.31
        _teil(nm(f"Fenster{'L' if s < 0 else 'R'}"), formen.rechteck(0.95, 1.05, 0, 1.55), fm, fx, tiefe, eltern=w, versatz_y=-0.02)
        _teil(nm(f"Rahmen{'L' if s < 0 else 'R'}"), formen.rechteck(1.09, 1.19, 0, 1.55), material.papier("Haus_Rahmen", "#f1eee6"), fx, tiefe, eltern=w, versatz_y=-0.015)
        for q, (sb, sh) in enumerate(((0.05, 1.05), (0.95, 0.05))):          # Fensterkreuz
            _teil(nm(f"Sprosse{'L' if s < 0 else 'R'}{q}"), formen.rechteck(sb, sh, 0, 1.55), material.papier("Haus_Rahmen", "#f1eee6"), fx, tiefe, eltern=w, versatz_y=-0.03)
        for ls in (-1, 1):
            _teil(nm(f"Laden{'L' if s < 0 else 'R'}{'a' if ls < 0 else 'b'}"), formen.rechteck(0.36, 1.19, 0, 1.55), material.papier("Haus_Laden", "#4c7a5c"), fx + ls * 0.74, tiefe, eltern=w, versatz_y=-0.02)
        if fenster_leuchten:
            g = licht.schein(f"Fenster_{name}{'L' if s < 0 else 'R'}", fx, 1.55, 1.05, fensterfarbe, 0.22, tiefe=tiefe - 0.05 - (0.01 if s > 0 else 0.0))
            licht._haenge_an(g, w)
    return w


def baum(name, x, tiefe=None, hoehe=5.0, stamm="#5a4636", krone="#3f6b3c", seed=3):
    tiefe = konfig.TIEFE["mittelgrund"] if tiefe is None else tiefe
    rnd = random.Random(seed)
    nm = lambda t: naming.name("EN", "Baum", name, teil=t)
    s = _teil(nm("Stamm"), formen.trapez(0.42, 0.26, hoehe * 0.55, 0, 0), material.papier("Baum_Stamm", stamm), x, tiefe)
    for i in range(5):
        r = hoehe * rnd.uniform(0.17, 0.26)
        _teil(nm(f"Krone{i}"), formen.kreis(r, 40), material.papier("Baum_Krone", krone) if i % 2 else material.papier("Baum_Krone_Hell", _heller(krone, 1.18)),
              x + rnd.uniform(-0.3, 0.3) * hoehe, tiefe, hoehe * rnd.uniform(0.55, 0.85), eltern=s, versatz_y=-0.01 - 0.004 * i)
    return s


def laterne(name, x, tiefe=None, hoehe=3.4, farbe="#3b4658", lichtfarbe="#dfe8ff", an=True):
    """Strassenlaterne mit Lichtkegel und Schein (Referenz: Bahnsteig-/Strassenlampen bei Nacht)."""
    tiefe = konfig.TIEFE["hinter_spiel"] if tiefe is None else tiefe
    nm = lambda t: naming.name("PR", "Laterne", name, teil=t)
    mat = material.papier("Laterne", farbe)
    m = _teil(nm("Mast"), formen.rechteck(0.09, hoehe, 0, hoehe / 2), mat, x, tiefe)
    _teil(nm("Arm"), formen.rechteck(0.75, 0.07, 0.34, hoehe - 0.04), mat, x, tiefe, eltern=m, versatz_y=-0.005)
    _teil(nm("Kopf"), formen.rundrechteck(0.46, 0.12, 0.05, 6, 0.62, hoehe - 0.10), mat, x, tiefe, eltern=m, versatz_y=-0.01)
    if an:
        _teil(nm("Glas"), formen.rechteck(0.36, 0.05, 0.62, hoehe - 0.18), material.leucht("Lampe_Kalt", "#f4f8ff", 1.4), x, tiefe, eltern=m, versatz_y=-0.02)
        k = licht.lichtkegel(name, x + 0.62, hoehe - 0.2, -90, hoehe - 0.2, 0.34, 2.5, lichtfarbe, 0.34, tiefe=tiefe - 0.3, haerte=0.55)
        licht._haenge_an(k, m)
        insel = licht.lichtinsel(name, x + 0.62, tiefe - 0.35, 2.7, 1.5, lichtfarbe, 0.22)
        licht._haenge_an(insel, m)
        l, g = licht.lampe(name, x + 0.62, hoehe - 0.5, tiefe=-1.2, hexfarbe=lichtfarbe, helligkeit=0.55, reichweite=2.6, schein_radius=0.9, schein_staerke=0.8)
        licht._haenge_an(l, m)
    return m


def zaun(name, x0, x1, tiefe=None, hoehe=0.95, farbe="#6b5a48", abstand=0.42):
    tiefe = konfig.TIEFE["hinter_spiel"] if tiefe is None else tiefe
    mat = material.papier("Zaun", farbe)
    nm = lambda t: naming.name("PR", "Zaun", name, teil=t)
    b = _teil(nm("Riegel"), formen.rechteck(x1 - x0, 0.07, (x0 + x1) / 2, hoehe * 0.62), mat, 0, tiefe)
    _teil(nm("Riegel2"), formen.rechteck(x1 - x0, 0.07, (x0 + x1) / 2, hoehe * 0.28), mat, 0, tiefe, eltern=b)
    n = int((x1 - x0) / abstand)
    for i in range(n + 1):
        px = x0 + i * (x1 - x0) / max(1, n)
        _teil(nm(f"Latte{i:02d}"), [(px - 0.045, 0), (px + 0.045, 0), (px + 0.045, hoehe - 0.06), (px, hoehe), (px - 0.045, hoehe - 0.06)], mat, 0, tiefe, eltern=b, versatz_y=-0.005)
    return b


def grasbueschel(name, x, tiefe=0.3, hoehe=0.28, farbe="#4b6a3a", seed=1):
    rnd = random.Random(seed)
    pts = [(-0.02, 0.0)]
    n = 5
    for i in range(n):
        u = (i + 0.5) / n
        pts += [((u - 0.5) * 0.34 + rnd.uniform(-0.03, 0.03), hoehe * rnd.uniform(0.55, 1.0)), ((u - 0.5 + 0.5 / n) * 0.34, hoehe * 0.12)]
    pts.append((0.19, 0.0))
    return formen.flaeche(naming.name("EN", "Gras", name), pts[::-1], material.papier("Gras", farbe), (x, tiefe, 0.0), _k())


# ====================================================================== Auftrag 10: lebendige Umgebung (Stufe "voll")
# Neue Kulissenteile – sie bewegen sich erst mit den Bausteinen aus studio/leben.py. Bestehende Funktionen oben bleiben unveraendert.

def _fx():
    return _szene.sammlung("COL_Effekte")


def _wolkenumriss(rnd, breite, hoehe, n=36):
    """Umriss einer Haufenwolke: unten flach, oben drei Buckel."""
    buckel = [(rnd.uniform(0, 6.283), rnd.uniform(0.10, 0.22)) for _ in range(3)]
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x, z = math.cos(t), math.sin(t)
        if z > 0:
            z *= 1.0 + sum(a * abs(math.sin(3 * t + ph)) for ph, a in buckel)
        else:
            z *= 0.35
        pts.append((breite / 2 * x * (1 + 0.08 * z), hoehe / 2 * z))
    return formen.glatt(pts, 2)


def wolken(name, anzahl=8, tiefe=None, z_bereich=(18.0, 34.0), breite_bereich=(9.0, 16.0), hexfarbe="#2a3550", deckkraft=0.7,
           x_bereich=(-110.0, 50.0), seed=1, haerte=0.7):
    """Weiche Wolken in EINEM Objekt (bewegt mit leben.ziehe). Gibt (objekt, eintraege) zurueck; eintraege = [{x, z, halb}]
    (Startlage, halbe Breite) fuer leben.verdecke. Leuchten in eigener Farbe wie der Himmel; nachts dunkler als der Mond."""
    tiefe = konfig.TIEFE["himmel"] - 3.0 if tiefe is None else tiefe
    rnd = random.Random(seed)
    umrisse, eintraege = [], []
    for i in range(anzahl):
        b = rnd.uniform(*breite_bereich)
        h = b * rnd.uniform(0.28, 0.42)
        x = x_bereich[0] + (x_bereich[1] - x_bereich[0]) * (i + rnd.uniform(0.2, 0.8)) / anzahl
        z = rnd.uniform(*z_bereich)
        umrisse.append(formen.verschoben(_wolkenumriss(rnd, b, h), x, z))
        eintraege.append({"x": round(x, 3), "z": round(z, 3), "halb": round(b / 2 * 0.8, 3), "dichte": 1.0})
    obj = formen.flaechen_je_uv(naming.name("FX", "Wolken", name), umrisse, material.wolke(name, hexfarbe, deckkraft, haerte), (0.0, tiefe, 0.0), _fx())
    obj["schwebt_erlaubt"] = True
    obj.visible_shadow = False
    return obj, eintraege


def nebelschwaden(name, hexfarbe="#93a4c8", hoehe=1.4, tiefe=2.5, deckkraft=0.42, massstab=0.32, kontrast=1.8, breite=90.0, haerte=1.4, unten_weich=0.35):
    """Nebelband MIT Schwaden (material.nebel_wolkig): zieht man es mit leben.ziehe, wandern die Schwaden sichtbar; leben.wabere
    laesst sie sich verformen. Das alte licht.nebelband ist waagerecht gleichmaessig – dort ist eine Seitwaertsbewegung unsichtbar."""
    mat = material.nebel_wolkig(name, hexfarbe, deckkraft, haerte, massstab, kontrast, unten_weich=unten_weich)
    obj = formen.flaeche(naming.name("FX", "Nebel", name), formen.rechteck(breite, hoehe, 0.0, hoehe / 2), mat, (0.0, tiefe, 0.0), _fx())
    obj.visible_shadow = False
    return obj


def regen(name, anzahl=220, tiefe=-1.0, breite=10.0, hoehe=9.0, laenge=0.32, dicke=0.010, hexfarbe="#a9b8d6", staerke=0.30, seed=1):
    """Regenstriche in einer Tiefenebene als EIN Objekt – additiv leuchtend, an beiden Enden weich auslaufend (je Strich eigene UV).
    Bewegung: leben.treibe_schraeg (faellt schraeg im Wind, nahtlos wiederholt)."""
    rnd = random.Random(seed)
    striche = [formen.rechteck(dicke, laenge * rnd.uniform(0.7, 1.3), rnd.uniform(-breite / 2, breite / 2), rnd.uniform(0.0, hoehe)) for _ in range(anzahl)]
    obj = formen.flaechen_je_uv(naming.name("FX", "Regen", name), striche, material.schein(f"Regen_{name}", hexfarbe, staerke, "kreis", 1.0), (0.0, tiefe, 0.0), _fx())
    obj["schwebt_erlaubt"] = True
    obj.visible_shadow = False
    return obj


def schornstein(wand, breite=5.0, wandhoehe=2.6, dachhoehe=1.9, seite=1, hexfarbe="#5b4a42"):
    """Schornstein auf dem Dach eines Hauses aus haus() (Standardmasse wie dort); haengt an der Wand, steht hinter dem Dach.
    Gibt die Weltposition der Oeffnung (x, z) zurueck – dort setzt rauchsaeule() an."""
    x = wand.location.x + seite * breite * 0.26
    dach_oben = wandhoehe - 0.05 + dachhoehe
    z_dach = dach_oben - (abs(x - wand.location.x) - breite * 0.21) / (breite * 0.40) * dachhoehe if abs(x - wand.location.x) > breite * 0.21 else dach_oben
    basis = wand.name.split(".")[0]
    h = (z_dach - 3.75) + 0.75
    _teil(f"{basis}.Schornstein", formen.rechteck(0.36, h, 0, 3.75 + h / 2), material.papier("Haus_Schornstein", hexfarbe), x, wand.location.y, eltern=wand, versatz_y=-0.010)
    _teil(f"{basis}.Schornstein_Kappe", formen.rechteck(0.46, 0.08, 0, 3.75 + h + 0.02), material.papier("Haus_Schornstein_Kappe", _heller(hexfarbe, 0.7)), x, wand.location.y, eltern=wand, versatz_y=-0.012)
    return x, 3.75 + h + 0.06


def rauchsaeule(name, x, z, tiefe, anzahl=9, radius=0.20, hexfarbe="#8d93a3", deckkraft=0.45):
    """Rauchwolken an einer Stelle (Schornstein, Feuer) – leben.steige laesst sie aufsteigen, wachsen und ausblenden."""
    mat = material.rauch(name, hexfarbe, deckkraft, 1.2)
    out = []
    for k in range(anzahl):
        o = formen.flaeche(naming.name("FX", "Rauch", name, teil=f"W{k}"), formen.kreis(radius, 32), mat, (x, tiefe - 0.03 - 0.002 * k, z), _fx())
        o.visible_shadow = False
        o["schwebt_erlaubt"] = True
        out.append(o)
    return out


def _fledermaus(g):
    rechts = [(0.0, 0.10), (0.05, 0.17), (0.075, 0.09), (0.28, 0.20), (0.60, 0.27), (1.0, 0.10), (0.80, 0.02), (0.64, 0.07), (0.50, -0.05), (0.33, 0.01), (0.16, -0.08), (0.0, -0.17)]
    links = [(-x, z) for x, z in reversed(rechts[1:-1])]
    return [(x * g, z * g) for x, z in rechts + links]


def _vogel(g):
    rechts = [(0.0, 0.03), (0.18, 0.12), (0.50, 0.16), (1.0, 0.04), (0.55, 0.07), (0.22, 0.00), (0.0, -0.07)]
    links = [(-x, z) for x, z in reversed(rechts[1:-1])]
    return [(x * g, z * g) for x, z in rechts + links]


def flieger(name, anzahl=3, art="fledermaus", tiefe=None, groesse=0.22, hexfarbe="#07090e", seed=1):
    """Kleine Silhouetten am Himmel: art 'fledermaus' (nachts) oder 'vogel' (Kraehen am Tag). Bewegung: leben.fliege."""
    tiefe = konfig.TIEFE["hintergrund"] if tiefe is None else tiefe
    rnd = random.Random(seed)
    form = _fledermaus if art == "fledermaus" else _vogel
    mat = material.papier(f"Flieger_{art}", hexfarbe, licht=0.0)
    out = []
    for i in range(anzahl):
        o = formen.flaeche(naming.name("FX", "Flieger", name, teil=f"F{i}"), form(groesse * rnd.uniform(0.8, 1.15)), mat, (0.0, tiefe - 0.01 * i, 4.0), _fx())
        o.visible_shadow = False
        o["schwebt_erlaubt"] = True
        out.append(o)
    return out


def blaetter(name, anzahl=4, tiefe=-1.0, laenge=0.10, farben=("#6b4a2a", "#8a5a2c", "#4f3b22"), seed=1):
    """Lose Blaetter, die der Wind durchs Bild weht (leben.fliege mit drehen)."""
    rnd = random.Random(seed)
    out = []
    for i in range(anzahl):
        f = farben[i % len(farben)]
        o = formen.flaeche(naming.name("FX", "Blatt", name, teil=f"B{i}"), formen.blatt(laenge * rnd.uniform(0.8, 1.2), laenge * 0.45), material.papier(f"Blatt_{name}_{i % len(farben)}", f, licht=0.6),
                           (0.0, tiefe - 0.004 * i, 1.0), _fx())
        o.visible_shadow = False
        o["schwebt_erlaubt"] = True
        out.append(o)
    return out


def sterne_funkelnd(anzahl=30, gruppen=3, seed=21, hexfarbe="#f2f5ff", x_bereich=(-45.0, 45.0), z_bereich=(10.0, 40.0), radius=0.30, staerke=0.55):
    """Einige hellere Sterne in Gruppen mit je eigenem Material – jede Gruppe funkelt fuer sich (leben.flackere_wert auf 'Staerke')."""
    rnd = random.Random(seed)
    y = konfig.TIEFE["himmel"] - 1.3
    out = []
    for g in range(gruppen):
        umrisse = []
        for _ in range(anzahl // gruppen):
            x, z, r = rnd.uniform(*x_bereich), rnd.uniform(*z_bereich), radius * rnd.uniform(0.7, 1.3)
            umrisse.append([(x + r, z), (x + 0.22 * r, z + 0.22 * r), (x, z + r), (x - 0.22 * r, z + 0.22 * r), (x - r, z), (x - 0.22 * r, z - 0.22 * r), (x, z - r), (x + 0.22 * r, z - 0.22 * r)])
        o = formen.flaechen(naming.name("EN", "Sterne", f"Funkel{g}"), umrisse, material.leucht(f"Stern_Funkel{g}", hexfarbe, staerke), (0.0, y - 0.05 * g, 0.0), _k())
        o["schwebt_erlaubt"] = True
        out.append(o)
    return out


def astschatten(name, x, z, tiefe, laenge=1.3, grad=200.0, deckkraft=0.30, seed=3):
    """Schatten eines Astes mit Zweigen und Blaettern (Mondlicht durchs Fenster) – weich, multiplizierend.
    Der Ursprung liegt am Astansatz: leben.wiege laesst den Schatten im Wind schwanken."""
    rnd = random.Random(seed)
    L = laenge
    teile = [formen.band([(0.0, 0.0), (0.35 * L, 0.05 * L), (0.7 * L, 0.04 * L), (L, 0.10 * L)], 0.055, 0.012)]
    for i in range(5):
        t = 0.28 + 0.14 * i
        bx, bz = t * L, 0.05 * L * math.sin(math.pi * t)
        s = 1 if i % 2 else -1
        w = math.radians(s * rnd.uniform(35, 55))
        lz = L * rnd.uniform(0.22, 0.34) * (1.1 - 0.5 * t)
        ex, ez = bx + lz * math.cos(w), bz + lz * math.sin(w)
        teile.append(formen.band([(bx, bz), ((bx + ex) / 2, (bz + ez) / 2 + 0.02 * s), (ex, ez)], 0.022, 0.006))
        for k in range(2):
            teile.append(formen.blatt(0.10, 0.045, ex + 0.03 * k * math.cos(w), ez + 0.03 * k * math.sin(w), math.degrees(w) + rnd.uniform(-30, 30)))
    teile = [formen.gedreht(t_, grad) for t_ in teile]
    obj = formen.flaechen(naming.name("FX", "Astschatten", name), teile, material.schatten(f"Ast_{name}", "#000000", deckkraft, 0.25), (x, tiefe, z), _fx())
    obj.visible_shadow = False
    obj["schwebt_erlaubt"] = True
    return obj


def fernlichter(name, anzahl=5, tiefe=None, x_bereich=(-4.0, 4.0), z_bereich=(0.4, 1.4), hexfarbe="#e9b766", groesse=0.10, staerke=0.9, seed=4):
    """Kleine Fensterlichter in einer Hintergrund-Silhouette, je mit eigenem Material (leben.schalte: einzeln an und aus)."""
    tiefe = konfig.TIEFE["hintergrund"] if tiefe is None else tiefe
    rnd = random.Random(seed)
    out = []
    for i in range(anzahl):
        mat = material.leucht(f"Fernlicht_{name}{i}", hexfarbe, staerke)
        o = formen.flaeche(naming.name("EN", "Fernlicht", name, teil=f"L{i}"), formen.rechteck(groesse * 0.8, groesse, rnd.uniform(*x_bereich), rnd.uniform(*z_bereich)), mat, (0.0, tiefe - 0.05, 0.0), _k())
        o["schwebt_erlaubt"] = True
        out.append((o, mat))
    return out


def wolkenschatten(name, ebenen, x0=-1.5, abstand=14.0, anzahl=2, breite=5.5, deckkraft=0.22, seed=2):
    """Schatten ziehender Wolken auf aufrechten Kulissenebenen. ebenen = [(tiefe, hoehe)]: je Ebene eine Reihe weicher,
    multiplizierender Flecken knapp vor ihr; alle Reihen an denselben x – mit gleicher leben.ziehe-Geschwindigkeit wandert
    ein Schatten gemeinsam ueber nahe und ferne Ebenen. Figuren in der Spielebene bleiben unberuehrt."""
    rnd = random.Random(seed)
    xs = [x0 + i * abstand + rnd.uniform(-2, 2) for i in range(-anzahl, anzahl + 1)]
    out = []
    for j, (tiefe, hoehe) in enumerate(ebenen):
        umrisse = [formen.ellipse(breite / 2, hoehe * 0.75, 40, x, hoehe * 0.42) for x in xs]
        o = formen.flaechen_je_uv(naming.name("FX", "Wolkenschatten", f"{name}{j}"), umrisse, material.schatten(f"Wolke_{name}", "#000000", deckkraft, 1.2), (0.0, tiefe - 0.03, 0.0), _fx())
        o.visible_shadow = False
        out.append(o)
    return out


def staubfeld(name, anzahl, tiefe, x, z0, breite, hoehe, radius, mat, seed=1):
    """Teilchenfeld mit beliebigem Material (z. B. material.lichtstaub: nur im Lichtkegel sichtbar). Unterkante z0."""
    rnd = random.Random(seed)
    kreise = [formen.kreis(radius * rnd.uniform(0.6, 1.4), 12, rnd.uniform(-breite / 2, breite / 2), rnd.uniform(0.0, hoehe)) for _ in range(anzahl)]
    obj = formen.flaechen(naming.name("FX", "Teilchen", name), kreise, mat, (x, tiefe, z0), _fx())
    obj["schwebt_erlaubt"] = True
    obj.visible_shadow = False
    return obj


def gluehwuermchen(name, anzahl=9, gruppen=3, tiefe=-0.4, x_bereich=(-2.6, -0.8), z_bereich=(0.15, 1.1), hexfarbe="#d6f07a", radius=0.016, seed=7):
    """Gluehwuermchen in Gruppen mit je eigenem Material – jede Gruppe glimmt fuer sich (leben.flackere_wert) und schwebt (leben.pendle)."""
    rnd = random.Random(seed)
    out = []
    for g in range(gruppen):
        kreise = [formen.kreis(radius * rnd.uniform(0.8, 1.2), 12, rnd.uniform(*x_bereich), rnd.uniform(*z_bereich)) for _ in range(anzahl // gruppen)]
        o = formen.flaechen(naming.name("FX", "Teilchen", f"{name}{g}"), kreise, material.leucht(f"Gluehwurm_{name}{g}", hexfarbe, 0.5), (0.0, tiefe - 0.02 * g, 0.0), _fx())
        o["schwebt_erlaubt"] = True
        o.visible_shadow = False
        out.append(o)
    return out


def wandlaterne(name, wand, x, z, hexfarbe="#ffb35a", metall="#1d1a1c"):
    """Kleine Laterne an einer Hauswand (Arm, Gehaeuse, leuchtendes Glas, Schein, Lichtinsel am Boden); haengt an `wand`.
    Bewusst OHNE echte Lampe: eine Lampe vor der Spielebene (Stilregel) stuende einer Figur unter der Laterne zu nah und wuerde
    sie ueberstrahlen. Gibt die Teile zurueck – flackern lassen mit leben.flackere_wert (Glas, Schein, Insel)."""
    y = wand.location.y
    basis = naming.name("PR", "Wandlaterne", name)
    m = material.papier("Wandlaterne", metall, licht=0.4)
    arm = _teil(f"{basis}.Arm", formen.rechteck(0.26, 0.035, 0.0, z + 0.15), m, x - 0.11, y, eltern=wand, versatz_y=-0.040)
    _teil(f"{basis}.Gehaeuse", formen.rundrechteck(0.17, 0.26, 0.03, 4, 0.0, z), m, x + 0.02, y, eltern=wand, versatz_y=-0.046)
    glas_mat = material.leucht(f"Wandlaterne_{name}", hexfarbe, 1.0)
    glas = _teil(f"{basis}.Glas", formen.rechteck(0.10, 0.16, 0.0, z), glas_mat, x + 0.02, y, eltern=wand, versatz_y=-0.052)
    schein = licht.schein(f"Wandlaterne_{name}", x + 0.02, z, 0.85, hexfarbe, 0.55, tiefe=y - 0.067)    # nicht in der Tiefe der Fensterscheine (y - 0.06)
    licht._haenge_an(schein, wand)
    insel = licht.lichtinsel(f"Wandlaterne_{name}", x + 0.02, y - 0.6, 1.7, 0.9, hexfarbe, 0.20)
    return {"arm": arm, "glas": glas, "glas_mat": glas_mat, "schein": schein, "insel": insel}
