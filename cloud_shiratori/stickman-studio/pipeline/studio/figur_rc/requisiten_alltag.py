"""figur_rc.requisiten_alltag - Lupe, Stift, Klemmbrett, Stoppuhr, Armband, Koffer, Karton, Scheck, Rubbellos, Ballon (Teil 3 der Bibliothek)."""
import math

from mathutils import Matrix, Vector

from .requisiten import _reg, _griff, box, zyl, kegel, kugel, prisma, torus, rohr, drehkoerper


@_reg("lupe", "Lupe: Goldring r=0.17 m mit Glas, Holzgriff 0.26 m (wie zahlen02); Griff = Z, Linse in der XZ-Ebene, Blick durch die Linse = +Y (Fingerrichtung)")
def _lupe(B, s, farbe, o):
    gold, holz = farbe or "#D9A441", o.get("holz", "#6C3E24")
    R = 0.17 * s
    B.add(zyl((0, 0, -0.14 * s), (0, 0, 0.10 * s), 0.016 * s, 12), holz)
    B.add(kugel((0, 0, -0.145 * s), 0.024 * s, (1, 1, 0.8), 10), "#2A1C16")
    B.add(zyl((0, 0, 0.09 * s), (0, 0, 0.17 * s), 0.021 * s, 12), gold)
    B.add(torus((0, 0, 0.17 * s + R), (0, 1, 0), R, 0.017 * s, 44, 10), gold)
    B.add(zyl((0, -0.006 * s, 0.17 * s + R), (0, 0.006 * s, 0.17 * s + R), R, 44), "#CFEFFF")      # Glas
    B.glanz(torus((0, -0.012 * s, 0.17 * s + R), (0, 1, 0), R * 0.86, 0.004 * s, 40, 5), "#FFFFFF")
    B.glanz(prisma([(-R * 0.55, 0.17 * s + R * 1.30), (-R * 0.35, 0.17 * s + R * 1.40), (-R * 0.20, 0.17 * s + R * 1.32), (-R * 0.40, 0.17 * s + R * 1.22)], -0.009 * s, -0.007 * s), "#FFFFFF")
    return dict(griff=_griff(0.016 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.52 * s, umriss=0.009)


@_reg("stift", "Stift/Kugelschreiber 0.24 m, Klammer, Spitze; Daumen+Zeigefinger (Zange); Griff = Z, Spitze -Z")
def _stift(B, s, farbe, o):
    co = farbe or "#2F5FA8"
    B.add(zyl((0, 0, -0.04 * s), (0, 0, 0.19 * s), 0.011 * s, 12), co)
    B.add(kegel((0, 0, -0.04 * s), (0, 0, -0.09 * s), 0.011 * s, 0.0025 * s, 10), "#EAEDF8")
    B.add(kegel((0, 0, -0.09 * s), (0, 0, -0.105 * s), 0.0025 * s, 0.0008 * s, 8), "#1A1626")
    B.add(zyl((0, 0, 0.19 * s), (0, 0, 0.215 * s), 0.008 * s, 10), "#D8362B")
    B.add(box((0, -0.012 * s, 0.15 * s), (0.006 * s, 0.004 * s, 0.07 * s)), "#D8A93A")
    B.glanz(box((0.006 * s, -0.009 * s, 0.07 * s), (0.003 * s, 0.003 * s, 0.20 * s)), "#FFFFFF")
    return dict(griff=_griff(0.011 * s, (0, 0, 1), (0, 1, 0), "zange", mitte=(0, 0, 0.0)), spitze=(0, 0, -1), oben=(0, -1, 0), laenge=0.32 * s, umriss=0.006)


@_reg("klemmbrett", "Klemmbrett 0.30 x 0.42 m, Holzplatte, weisses Blatt mit Zeilen, Metallklemme; unten an der Schiene gehalten; Spitze +Z, Vorderseite -Y")
def _klemmbrett(B, s, farbe, o):
    ho = farbe or "#B07A44"
    B.add(box((0, 0.012 * s, 0.20 * s), (0.30 * s, 0.014 * s, 0.40 * s)), ho)
    B.add(box((0, -0.002 * s, 0.19 * s), (0.25 * s, 0.006 * s, 0.34 * s)), "#FFFFFF")
    B.add(box((0, -0.012 * s, 0.385 * s), (0.10 * s, 0.020 * s, 0.050 * s)), "#B3B7D2")
    B.add(zyl((-0.05 * s, -0.012 * s, 0.385 * s), (0.05 * s, -0.012 * s, 0.385 * s), 0.011 * s, 8), "#8A8F9E")
    B.add(zyl((-0.08 * s, 0.0, 0.0), (0.08 * s, 0.0, 0.0), 0.014 * s, 10), "#8A8F9E")            # Haltestab unten
    for k in range(9):
        B.glanz(box((0, -0.0065 * s, (0.05 + k * 0.032) * s), (0.19 * s if k % 3 else 0.14 * s, 0.002, 0.004 * s)), "#2F5FA8" if k else "#D8362B")
    B.glanz(box((-0.085 * s, -0.0065 * s, 0.33 * s), (0.04 * s, 0.002, 0.03 * s)), "#D8362B")
    return dict(griff=_griff(0.014 * s, (1, 0, 0), (0, 0, 1), "faust", sym_a=True), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.42 * s, umriss=0.008)


@_reg("stoppuhr", "Stoppuhr r=0.075 m auf der Flachhand: Silbergehaeuse, weisses Zifferblatt mit Strichen und rotem Zeiger, Krone; liegt, Zifferblatt = +Z")
def _stoppuhr(B, s, farbe, o):
    me = farbe or "#B3B7D2"
    r = 0.075 * s
    B.add(zyl((0, 0, 0.0), (0, 0, 0.030 * s), r, 28), me)
    B.add(torus((0, 0, 0.030 * s), (0, 0, 1), r * 0.92, 0.008 * s, 30, 6), "#8A8F9E")
    B.add(zyl((0, 0, 0.030 * s), (0, 0, 0.0325 * s), r * 0.86, 28), "#FFFFFF")
    B.add(zyl((0, r * 0.95, 0.015 * s), (0, r * 1.25, 0.015 * s), 0.014 * s, 10), "#8A8F9E")        # Krone vorn
    B.add(zyl((0, r * 1.20, 0.015 * s), (0, r * 1.30, 0.015 * s), 0.021 * s, 10), "#D8362B")
    for k in range(12):
        a = 2 * math.pi * k / 12
        B.glanz(box((r * 0.74 * math.cos(a), r * 0.74 * math.sin(a), 0.0335 * s), (0.006 * s, 0.020 * s, 0.001), Matrix.Rotation(a + math.pi / 2, 3, "Z")), "#1A1626", "toon")
    B.glanz(box((r * 0.17, r * 0.22, 0.0338 * s), (0.008 * s, r * 0.62, 0.001), Matrix.Rotation(-0.55, 3, "Z")), "#D8362B", "toon")
    B.glanz(zyl((0, 0, 0.0332 * s), (0, 0, 0.0342 * s), 0.011 * s, 10), "#1A1626", "toon")
    return dict(griff=_griff(0.0, (1, 0, 0), (0, 1, 0), "flachhand", sym_a=True), spitze=(0, 1, 0), oben=(0, 0, 1), laenge=0.15 * s, umriss=0.006)


@_reg("armband", "Armband (Smartwatch) mit Display am Handgelenk: dunkles Band, Display mit Leuchtflaeche; tragen='handgelenk' (halte(fig, req, hand) legt es an)")
def _armband(B, s, farbe, o):
    ba = farbe or "#2A2A3A"
    r = 0.024 * s
    B.add(drehkoerper([(r, -0.018 * s), (r * 1.06, -0.018 * s), (r * 1.06, 0.018 * s), (r, 0.018 * s)], 24, ach=(0, 1, 0)), ba)
    B.add(box((0, -0.0, -r * 1.12), (0.050 * s, 0.050 * s, 0.014 * s)), "#8A8F9E")                      # Gehaeuse auf dem Handruecken (-Z)
    B.glanz(box((0, 0.0, -r * 1.12 - 0.0075 * s), (0.042 * s, 0.040 * s, 0.001)), o.get("schirm", "#7FE8FF"), "glow", 2.2)
    B.glanz(box((0, 0.006 * s, -r * 1.12 - 0.0083 * s), (0.026 * s, 0.006 * s, 0.001)), "#FFFFFF", "glow", 2.5)
    B.glanz(box((0, -0.008 * s, -r * 1.12 - 0.0083 * s), (0.030 * s, 0.004 * s, 0.001)), "#FFFFFF", "glow", 2.5)
    return dict(griff=None, tragen="handgelenk", spitze=(0, 1, 0), oben=(0, 0, -1), laenge=0.06 * s, umriss=0.004)


@_reg("koffer", "Aktenkoffer/Koffer 0.42 x 0.13 x 0.30 m: Lederkoerper, Metallecken, Schloesser, Tragegriff oben; haengt unter der Hand; Griff = X (Buegel), Koerper in -Z")
def _koffer(B, s, farbe, o):
    le = farbe or "#8A4A26"
    B.add(box((0, 0, -0.20 * s), (0.42 * s, 0.13 * s, 0.30 * s)), le)
    B.add(box((0, 0, -0.055 * s), (0.44 * s, 0.14 * s, 0.020 * s)), "#6A381C")
    for sx in (-1, 1):
        B.add(box((sx * 0.21 * s, 0, -0.04 * s), (0.030 * s, 0.150 * s, 0.040 * s)), "#D8A93A")      # Beschlag oben
        B.add(box((sx * 0.21 * s, 0, -0.35 * s), (0.030 * s, 0.150 * s, 0.040 * s)), "#D8A93A")
    B.add(box((0, -0.067 * s, -0.12 * s), (0.30 * s, 0.006 * s, 0.020 * s)), "#D8A93A")
    for sx in (-1, 1):
        B.add(box((sx * 0.12 * s, -0.070 * s, -0.12 * s), (0.040 * s, 0.012 * s, 0.040 * s)), "#EAEDF8")  # Schloesser
    bog = [(-0.10 * s, 0, -0.045 * s), (-0.10 * s, 0, -0.015 * s), (-0.07 * s, 0, 0.0), (0.07 * s, 0, 0.0), (0.10 * s, 0, -0.015 * s), (0.10 * s, 0, -0.045 * s)]
    B.add(rohr(bog, 0.012 * s, 8), "#2A1C16")
    B.glanz(box((0.0, -0.0672 * s, -0.24 * s), (0.34 * s, 0.002, 0.012 * s)), "#C98A58")
    return dict(griff=_griff(0.012 * s, (1, 0, 0), (0, 0, -1), "faust", mitte=(0, 0, 0.0), sym_a=True), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.42 * s, umriss=0.009)


@_reg("karton", "Karton/Pappkiste 0.34 x 0.26 x 0.24 m mit Klebeband und Aufschrift-Feld, liegt auf der Flachhand; oben = +Z")
def _karton(B, s, farbe, o):
    pa = farbe or "#C79A5E"
    B.add(box((0, 0, 0.12 * s), (0.34 * s, 0.26 * s, 0.24 * s)), pa)
    B.add(box((0, 0, 0.243 * s), (0.08 * s, 0.26 * s, 0.003)), "#E8D6A8")                                # Klebeband oben
    B.glanz(box((0, -0.1305 * s, 0.12 * s), (0.10 * s, 0.002, 0.24 * s)), "#E8D6A8", "toon")           # Klebeband vorn... (Fingerseite -Y)
    B.glanz(box((0.07 * s, -0.1308 * s, 0.14 * s), (0.12 * s, 0.002, 0.07 * s)), "#FFFFFF", "toon")    # Etikett
    for k in range(3):
        B.glanz(box((0.07 * s, -0.1316 * s, (0.125 + k * 0.022) * s), (0.09 * s if k < 2 else 0.05 * s, 0.002, 0.005 * s)), "#2F5FA8", "toon")
    return dict(griff=_griff(0.0, (1, 0, 0), (0, 1, 0), "flachhand", sym_a=True), spitze=(0, 1, 0), oben=(0, 0, 1), laenge=0.34 * s, umriss=0.008)


@_reg("scheck", "Scheck 0.36 x 0.16 m, weisses Papier, Bankkopf, Zeilen, Betrag, Unterschrift, Goldsiegel; an der Oberkante mit Daumen+Zeigefinger gehalten (Zange), haengt in -Z")
def _scheck(B, s, farbe, o):
    pa = farbe or "#F6F8F0"
    B.add(box((0, 0, -0.08 * s), (0.36 * s, 0.004 * s, 0.16 * s)), pa)
    B.glanz(box((0, -0.0028 * s, -0.020 * s), (0.34 * s, 0.001, 0.030 * s)), o.get("kopf", "#2F7FA8"), "toon")
    for k, (w, z) in enumerate(((0.20, -0.07), (0.26, -0.095), (0.14, -0.125))):
        B.glanz(box((-0.04 * s, -0.0028 * s, z * s), (w * s, 0.001, 0.008 * s)), "#6A7280", "toon")
    B.glanz(box((0.11 * s, -0.0028 * s, -0.07 * s), (0.08 * s, 0.001, 0.025 * s)), "#FFFFFF", "toon")
    B.glanz(box((0.11 * s, -0.0034 * s, -0.07 * s), (0.06 * s, 0.001, 0.008 * s)), "#1A1626", "toon")      # Betrag
    B.glanz(zyl((0.13 * s, -0.0032 * s, -0.13 * s), (0.13 * s, -0.0042 * s, -0.13 * s), 0.016 * s, 14), "#E8B340", "toon")   # Siegel
    return dict(griff=_griff(0.003 * s, (1, 0, 0), (0, 0, -1), "zange", mitte=(0, 0, -0.004 * s), sym_a=True), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.36 * s, umriss=0.004)


@_reg("rubbellos", "Rubbellos 0.16 x 0.22 m: Goldfolie, silbernes Rubbelfeld mit Kreisen, Titelband; an der Oberkante gehalten (Zange), haengt in -Z")
def _rubbellos(B, s, farbe, o):
    go = farbe or "#E8B340"
    B.add(box((0, 0, -0.11 * s), (0.16 * s, 0.004 * s, 0.22 * s)), go)
    B.glanz(box((0, -0.0028 * s, -0.035 * s), (0.14 * s, 0.001, 0.040 * s)), "#7A2A2A", "toon")
    B.glanz(box((0, -0.0034 * s, -0.035 * s), (0.10 * s, 0.001, 0.014 * s)), "#FFF3C8", "toon")        # Titel
    B.glanz(box((0, -0.0028 * s, -0.140 * s), (0.13 * s, 0.001, 0.100 * s)), "#B3B7D2", "toon")        # Rubbelfeld
    for i in range(3):
        for j in range(3):
            B.glanz(zyl(((-0.040 + i * 0.040) * s, -0.0036 * s, (-0.105 - j * 0.033) * s), ((-0.040 + i * 0.040) * s, -0.0042 * s, (-0.105 - j * 0.033) * s), 0.011 * s, 10), "#EAEDF8", "toon")
    return dict(griff=_griff(0.003 * s, (1, 0, 0), (0, 0, -1), "zange", mitte=(0, 0, -0.004 * s), sym_a=True), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.22 * s, umriss=0.004)


@_reg("ballon", "Luftballon r=0.20 m (leicht eifoermig, Glanzpunkt, Knoten) an 0.9 m Schnur; Schnur = Griff (Z), Ballon oben; farbe = Ballonfarbe")
def _ballon(B, s, farbe, o):
    co = farbe or "#E0453A"
    B.add(kugel((0, 0, 1.00 * s), 0.20 * s, (1, 1, 1.12), 20), co)
    B.add(kegel((0, 0, 0.745 * s), (0, 0, 0.775 * s), 0.014 * s, 0.026 * s, 10), co)                    # Knoten
    B.add(rohr([(0, 0, 0.745 * s), (0.02 * s, 0, 0.55 * s), (-0.02 * s, 0, 0.30 * s), (0.01 * s, 0, 0.12 * s), (0, 0, -0.10 * s)], 0.0035 * s, 6), "#EAEDF8")
    B.glanz(kugel((-0.075 * s, -0.150 * s, 1.09 * s), 0.036 * s, (1, 0.5, 1.7), 10), "#FFFFFF")
    return dict(griff=_griff(0.004 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=1.25 * s, umriss=0.007)
