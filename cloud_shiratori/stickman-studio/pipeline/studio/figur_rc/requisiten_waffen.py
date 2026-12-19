"""figur_rc.requisiten_waffen - Waffen, Schild, Krone, Hut, Halfter (Teil 2 der Bibliothek, registriert sich in requisiten.BAUER)."""
import math

from mathutils import Matrix, Vector

from .requisiten import (_reg, _griff, box, zyl, kegel, kugel, prisma, torus, rohr, drehkoerper)


@_reg("gewehr", "Gewehr 1.3 m mit Schaft, Lauf, Magazin, Zielfernrohr; Hauptgriff = Pistolengriff (Z), zweiter Griff 'vorn' (halte(..., griff='vorn')) am Vorderschaft")
def _gewehr(B, s, farbe, o):
    me, holz, dk = farbe or "#4A5A8E", o.get("holz", "#8A5A34"), "#2C345C"
    B.add(zyl((0, 0.05 * s, 0.09 * s), (0, 0.95 * s, 0.09 * s), 0.030 * s, 14), me)
    B.add(zyl((0, 0.90 * s, 0.09 * s), (0, 0.96 * s, 0.09 * s), 0.042 * s, 14), dk)
    B.add(box((0, 0.20 * s, 0.085 * s), (0.070 * s, 0.34 * s, 0.100 * s)), dk)
    B.add(box((0, 0.50 * s, 0.075 * s), (0.060 * s, 0.34 * s, 0.070 * s)), holz)
    B.add(box((0, -0.10 * s, 0.075 * s), (0.060 * s, 0.46 * s, 0.100 * s), Matrix.Rotation(0.05, 3, "X")), holz)
    B.add(box((0, -0.34 * s, 0.045 * s), (0.064 * s, 0.05 * s, 0.150 * s)), "#2A1C16")
    B.add(box((0, 0.17 * s, -0.020 * s), (0.036 * s, 0.07 * s, 0.140 * s), Matrix.Rotation(0.18, 3, "X")), dk)
    B.add(box((0, 0.93 * s, 0.140 * s), (0.016 * s, 0.020 * s, 0.040 * s)), "#B3B7D2")
    B.add(zyl((0, 0.10 * s, 0.170 * s), (0, 0.38 * s, 0.170 * s), 0.024 * s, 12), "#1A1626")
    B.add(zyl((0, 0.36 * s, 0.170 * s), (0, 0.40 * s, 0.170 * s), 0.032 * s, 12), dk)
    B.add(box((0, 0.20 * s, 0.140 * s), (0.016 * s, 0.020 * s, 0.040 * s)), dk)
    gr = 0.030 * s
    B.add(zyl((0, 0, -0.130 * s), (0, 0, 0.040 * s), gr, 14), "#2A1C16")
    B.add(box((0, 0.060 * s, 0.020 * s), (0.016 * s, 0.014 * s, 0.050 * s), Matrix.Rotation(-0.35, 3, "X")), "#D8A93A")
    B.add(zyl((0, 0.50 * s, -0.04 * s), (0, 0.50 * s, 0.07 * s), 0.034 * s, 12), holz)
    B.glanz(box((0, 0.50 * s, 0.09 * s + 0.032 * s), (0.012 * s, 0.84 * s, 0.006 * s)), "#EAEDF8")
    B.glanz(box((0, 0.50 * s, 0.11 * s), (0.010 * s, 0.30 * s, 0.006 * s)), "#F3C98C")
    g = _griff(gr, (0, 0, 1), (0, 1, 0), "pistolengriff")
    vorn = _griff(0.034 * s, (0, 0, 1), (0, 1, 0), "faust", mitte=(0, 0.50 * s, 0.0))
    return dict(griff=g, griffe=dict(haupt=g, vorn=vorn), spitze=(0, 1, 0), oben=(0, 0, 1), laenge=1.30 * s, umriss=0.010, muendung=(0, 0.96 * s, 0.09 * s))


def _klinge(B, z0, z1, breite, dicke, farbe, spitze=0.12):
    poly = [(-breite / 2, z0), (breite / 2, z0), (breite / 2, z1 - spitze), (0, z1), (-breite / 2, z1 - spitze)]
    B.add(prisma(poly, -dicke / 2, dicke / 2), farbe)
    B.glanz(prisma([(-breite * 0.12, z0 + 0.02), (breite * 0.12, z0 + 0.02), (breite * 0.12, z1 - spitze - 0.02), (0, z1 - spitze + 0.04), (-breite * 0.12, z1 - spitze - 0.02)],
                   -dicke / 2 - 0.0015, dicke / 2 + 0.0015), "#FFFFFF")
    B.glanz(prisma([(breite * 0.30, z0 + 0.03), (breite * 0.42, z0 + 0.03), (breite * 0.42, z1 - spitze - 0.03), (breite * 0.30, z1 - spitze - 0.03)],
                   -dicke / 2 - 0.0012, dicke / 2 + 0.0012), "#9FB0C4")


@_reg("schwert", "Ritterschwert 1.05 m (Klinge 0.82 m, Stahl mit Glanz, Goldparierstange, Knauf, rotes Juwel); Griff = Z, Spitze +Z")
def _schwert(B, s, farbe, o):
    st, gold, leder = farbe or "#B8C6D8", o.get("gold", "#E8B340"), o.get("leder", "#6B2F2A")
    B.add(zyl((0, 0, -0.095 * s), (0, 0, 0.100 * s), 0.021 * s, 12), leder)
    for k in range(4):
        B.add(zyl((0, 0, (-0.075 + k * 0.045) * s), (0, 0, (-0.066 + k * 0.045) * s), 0.0235 * s, 12), "#2A1C16")
    B.add(kugel((0, 0, -0.115 * s), 0.034 * s, (1, 1, 0.9), 12), gold)
    B.add(box((0, 0, 0.115 * s), (0.27 * s, 0.040 * s, 0.032 * s)), gold)
    B.add(kugel((0.135 * s, 0, 0.115 * s), 0.024 * s, n=10), gold)
    B.add(kugel((-0.135 * s, 0, 0.115 * s), 0.024 * s, n=10), gold)
    B.add(kugel((0, -0.022 * s, 0.118 * s), 0.016 * s, n=8), "#D8362B")
    _klinge(B, 0.13 * s, 0.94 * s, 0.085 * s, 0.016 * s, st, 0.14 * s)
    return dict(griff=_griff(0.021 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=1.05 * s, umriss=0.009)


@_reg("messer", "Grosses Messer 0.38 m (Klinge 0.24, Holzgriff mit Nieten); Griff = Z, Spitze +Z")
def _messer(B, s, farbe, o):
    st = farbe or "#C4D0E0"
    B.add(zyl((0, 0, -0.075 * s), (0, 0, 0.055 * s), 0.019 * s, 12), o.get("griff", "#6B3E22"))
    B.add(kugel((0, 0, -0.078 * s), 0.024 * s, (1, 1, 0.8), 10), "#2A1C16")
    B.add(box((0, 0, 0.062 * s), (0.060 * s, 0.026 * s, 0.020 * s)), "#8A8F9E")
    for z in (-0.04, 0.02):
        B.add(kugel((0, -0.019 * s, z * s), 0.006 * s, n=6), "#E8B340")
    poly = [(-0.040 * s, 0.07 * s), (0.036 * s, 0.07 * s), (0.044 * s, 0.17 * s), (0.030 * s, 0.26 * s), (0, 0.30 * s), (-0.040 * s, 0.24 * s)]
    B.add(prisma(poly, -0.008 * s, 0.008 * s), st)
    B.glanz(prisma([(-0.026 * s, 0.09 * s), (-0.012 * s, 0.09 * s), (-0.012 * s, 0.23 * s), (-0.026 * s, 0.21 * s)], -0.0095 * s, 0.0095 * s), "#FFFFFF")
    return dict(griff=_griff(0.019 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.38 * s, umriss=0.007)


@_reg("speer", "Speer 2.3 m, Holzschaft mit Blattspitze aus Stahl, rotes Band, Quaste; Griff = Z (Mitte), Spitze +Z; wie speer02")
def _speer(B, s, farbe, o):
    holz, st, band = o.get("holz", "#B07A44"), farbe or "#C8D2E0", o.get("band", "#D8362B")
    B.add(zyl((0, 0, -0.80 * s), (0, 0, 1.20 * s), 0.015 * s, 10), holz)
    B.add(kegel((0, 0, -0.80 * s), (0, 0, -0.84 * s), 0.018 * s, 0.006 * s, 8), "#8A8F9E")
    B.add(zyl((0, 0, 1.18 * s), (0, 0, 1.25 * s), 0.021 * s, 10), "#8A8F9E")
    poly = [(0, 1.24 * s), (0.044 * s, 1.30 * s), (0.050 * s, 1.37 * s), (0, 1.52 * s), (-0.050 * s, 1.37 * s), (-0.044 * s, 1.30 * s)][::-1]
    B.add(prisma(poly, -0.011 * s, 0.011 * s), st)
    B.glanz(prisma([(-0.010 * s, 1.30 * s), (0.010 * s, 1.30 * s), (0.010 * s, 1.40 * s), (0, 1.47 * s), (-0.010 * s, 1.40 * s)], -0.0125 * s, 0.0125 * s), "#FFFFFF")
    B.add(zyl((0, 0, 1.08 * s), (0, 0, 1.16 * s), 0.019 * s, 10), band)
    B.add(rohr([(0.01 * s, 0, 1.08 * s), (0.05 * s, 0, 1.00 * s), (0.04 * s, 0, 0.90 * s)], 0.008 * s, 6), band)
    return dict(griff=_griff(0.015 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=2.35 * s, umriss=0.008)


@_reg("hammer", "Schmiedehammer 0.62 m, Eisenkopf 0.30 x 0.10 (lang in Fingerrichtung), Holzstiel; Griff = Z unten, Spitze +Z")
def _hammer(B, s, farbe, o):
    eis, holz = farbe or "#6E7388", o.get("holz", "#9A6A3C")
    B.add(zyl((0, 0, -0.10 * s), (0, 0, 0.42 * s), 0.021 * s, 10), holz)
    B.add(kugel((0, 0, -0.105 * s), 0.028 * s, (1, 1, 0.7), 10), "#2A1C16")
    B.add(box((0, 0, 0.46 * s), (0.10 * s, 0.30 * s, 0.10 * s)), eis)
    B.add(box((0, 0.17 * s, 0.46 * s), (0.116 * s, 0.03 * s, 0.116 * s)), "#4C5066")
    B.add(box((0, -0.17 * s, 0.46 * s), (0.116 * s, 0.03 * s, 0.116 * s)), "#4C5066")
    B.glanz(box((0, 0.0, 0.46 * s + 0.052 * s), (0.014 * s, 0.26 * s, 0.006 * s)), "#EAEDF8")
    return dict(griff=_griff(0.021 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.62 * s, umriss=0.009)


@_reg("peitsche", "Peitsche: Lederriemen-Griff 0.28 m, geschwungene Schnur 1.1 m, rote Spitze; Griff = Z, Spitze +Z")
def _peitsche(B, s, farbe, o):
    le = farbe or "#5A3A24"
    B.add(zyl((0, 0, -0.14 * s), (0, 0, 0.12 * s), 0.016 * s, 10), le)
    for k in range(5):
        B.add(zyl((0, 0, (-0.12 + k * 0.05) * s), (0, 0, (-0.108 + k * 0.05) * s), 0.0185 * s, 10), "#2A1C16")
    B.add(kugel((0, 0, -0.145 * s), 0.024 * s, n=8), "#D8A93A")
    pts = []
    for i in range(25):
        t = i / 24
        pts.append((0.0, 0.50 * s * math.sin(t * 2.4) * (1 - 0.15 * t), (0.12 + 0.95 * t) * s + 0.10 * s * math.sin(t * 6.0)))
    B.add(rohr(pts, 0.007 * s, 6), le)
    B.add(kugel(pts[-1], 0.012 * s, n=6), "#D8362B")
    return dict(griff=_griff(0.016 * s, (0, 0, 1), (0, 1, 0), "faust"), spitze=(0, 0, 1), oben=(0, -1, 0), laenge=1.3 * s, umriss=0.006)


@_reg("schild", "Rundschild r=0.32 m: Stahl, blauer Ring, Goldrand, Buckel, Wappen (rot/blau geviertelt, Goldkreuz), Nieten; Griffstab hinten; Front = -Y; wie speer02")
def _schild(B, s, farbe, o):
    st, gold, blau = farbe or "#A9B7C9", o.get("gold", "#E8B340"), o.get("ring", "#2F7FA8")
    R = 0.32 * s
    y0 = -0.05 * s
    B.add(zyl((0, y0 - 0.012 * s, 0), (0, y0 + 0.020 * s, 0), R, 36), st)
    B.add(torus((0, y0 - 0.012 * s, 0), (0, 1, 0), R, 0.022 * s, 40, 8), gold)
    B.add(torus((0, y0 - 0.020 * s, 0), (0, 1, 0), R * 0.78, 0.016 * s, 36, 8), blau)
    B.add(kugel((0, y0 - 0.016 * s, 0), 0.085 * s, (1, 0.55, 1), 16), gold)
    B.add(kugel((0, y0 - 0.040 * s, 0), 0.040 * s, (1, 0.6, 1), 12), "#EAEDF8")
    q = 0.20 * s
    for (cx, cz, c) in ((-1, 1, "#D8362B"), (1, 1, "#2F5FA8"), (-1, -1, "#2F5FA8"), (1, -1, "#D8362B")):
        pol = [(cx * 0.012 * s, cz * 0.012 * s), (cx * q, cz * 0.012 * s), (cx * q, cz * q), (cx * 0.012 * s, cz * q)]
        if cx * cz < 0:
            pol = pol[::-1]
        B.glanz((prisma(pol, y0 - 0.028 * s, y0 - 0.022 * s)), c, "toon")
    B.glanz(box((0, y0 - 0.030 * s, 0), (0.030 * s, 0.004 * s, 0.44 * s)), gold, "toon")
    B.glanz(box((0, y0 - 0.030 * s, 0), (0.44 * s, 0.004 * s, 0.030 * s)), gold, "toon")
    B.glanz(torus((0, y0 - 0.036 * s, 0), (0, 1, 0), R * 0.62, 0.005 * s, 30, 6), "#FFFFFF")
    for k in range(8):
        a = 2 * math.pi * k / 8
        B.add(kugel((R * 0.93 * math.cos(a), y0 - 0.026 * s, R * 0.93 * math.sin(a)), 0.016 * s, n=8), "#EAEDF8")
    B.add(zyl((-0.075 * s, 0.045 * s, 0), (0.075 * s, 0.045 * s, 0), 0.015 * s, 10), "#6B3E22")
    B.add(box((0.0, 0.020 * s, 0.0), (0.020 * s, 0.040 * s, 0.050 * s)), "#6B3E22")
    g = _griff(0.015 * s, (1, 0, 0), (0, 0, 1), "faust", mitte=(0, 0.045 * s, 0), sym_a=True)
    return dict(griff=g, spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.64 * s, umriss=0.010)


@_reg("halfter", "Gurt-Halfter an der Huefte mit Revolver (Perlmutt-Griff schaut raus); haengt am Rumpf (Figur noetig); seite='R'|'L'")
def _halfter(B, s, farbe, o):
    return dict(griff=None, spitze=(0, 0, 1), laenge=0.2, sonder="halfter")


@_reg("krone", "Goldkrone mit 5 Zacken, Perlen und Juwelen (wie speer02), sitzt auf dem Kopf (Figur noetig); farbe = Goldton")
def _krone(B, s, farbe, o):
    go = farbe or "#F2C14E"
    R = o.get("kopf_r", 0.26)
    r0, h = R * 0.62 * s, R * 0.34 * s
    B.add(drehkoerper([(r0, 0), (r0 * 1.04, 0), (r0 * 1.04, h * 0.55), (r0, h * 0.55)], 28), go)
    n = 5
    for k in range(n):
        a = 2 * math.pi * k / n + math.pi / 2
        cx, cy = r0 * 0.98 * math.cos(a), r0 * 0.98 * math.sin(a)
        tang = Vector((-math.sin(a), math.cos(a), 0))
        rad = Vector((math.cos(a), math.sin(a), 0))
        w = r0 * 0.46
        pts = [Vector((cx, cy, h * 0.40)) - tang * w, Vector((cx, cy, h * 0.40)) + tang * w, Vector((cx, cy, h * 1.55)) + tang * w * 0.15, Vector((cx, cy, h * 1.55)) - tang * w * 0.15]
        v = [tuple(p + rad * 0.012 * s) for p in pts] + [tuple(p - rad * 0.012 * s) for p in pts]
        f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        B.add((v, f), go)
        B.add(kugel((cx, cy, h * 1.62), 0.022 * s * R / 0.26, n=8), "#EAEDF8")
    for k, c in enumerate(("#D8362B", "#2F7FA8", "#3FAE63", "#D8362B", "#2F7FA8")):
        a = 2 * math.pi * k / n + math.pi / 2 + math.pi / n
        B.add(kugel((r0 * 1.06 * math.cos(a), r0 * 1.06 * math.sin(a), h * 0.28), 0.030 * s * R / 0.26, n=8), c)
    return dict(griff=None, tragen="kopf", kopf_versatz=(0, 0, R * 0.80), umriss=0.008, spitze=(0, 0, 1), laenge=0.3)


@_reg("hut", "Hut: typ='cowboy'|'melone'|'breit_flach' (Figur noetig, sitzt am Kopf), farbe/band; nutzt requisit.hut")
def _hut(B, s, farbe, o):
    return dict(griff=None, spitze=(0, 0, 1), laenge=0.3, sonder="hut")
