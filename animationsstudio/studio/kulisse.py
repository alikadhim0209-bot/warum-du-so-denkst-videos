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
