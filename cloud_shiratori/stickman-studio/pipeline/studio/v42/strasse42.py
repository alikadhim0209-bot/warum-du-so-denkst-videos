"""Strasse Version 4.2. Braucht bpy.

Gleiche Lage wie die Strasse aus V3/V4/4.1 (Cafe, Baeckerei und Nachbarhaeuser an denselben Orten, Fassaden bei
y = 2,6, Gehweg 12 cm hoch), damit alle Positionen und Wege gueltig bleiben. Die V3-Datei wird nur importiert.

Gefunden in 4.1 (gerendert und angesehen): Blumenkaesten hingen ueber den Ladenschildern und verdeckten den Akzent
des "É" und die Punkte des "Ä"; alle Haeuser hatten dieselben Fenster, Kaesten, Gesimse, Tueren und Daecher (wirkte
wie kopiert); wenige Details.

In 4.2:
- Schilder frei: die Fenster ueber den Laeden sitzen hoeher, Blumenkaesten haben Abstand zu jedem Schild; Cafe- und
  Baeckerei-Schild sind nach aussen gerueckt, damit zwischen ihnen gut 3 m ohne Schrift liegen (dort spielt die Gruppe,
  so wird in Gruppenbildern keine Schrift am Bildrand angeschnitten); jede Schrift
  wird nach dem Bau gemessen und notfalls verkleinert, bis sie mit Rand in ihr Schild passt (Daten fuer pruefung42).
- Jedes Haus eigen: Fensterform (Kreuz, Sprossen, Rundbogen, hohe Fenster mit Gitter), Fensterlaeden in eigener
  Farbe, Balkon, Erker, Giebel zur Strasse, Flachdach mit Bruestung, Gauben, verschiedene Daecher, Kamine, Eckquader.
- Natuerliche Details: Fallrohre und Dachrinnen, Hausnummern, Wandlampen, Gardinen, Pflanzen, Fahrrad, Briefkasten,
  Blumenladen mit Eimern, Kundenstopper mit gezeichneter Brezel, zweite Laterne, zweiter Baum, Gullydeckel, Poller.
"""
import math

import bpy
from mathutils import Vector

from ..bl_utils import tube_data
from ..materials import surface
from ..v2.raum import Bau
from ..v3 import strasse as s3
from ..v3.strasse import GEHWEG_Z, Y_F, _markise, _schrift, _streifen, _textur

SCHILDER = []          # (Schrift-Objekt, Schildrechteck x0, x1, z0, z1) - fuer die Pruefung


# --------------------------------------------------------------------------- Materialien
def _materialien42():
    M = s3._materialien()
    for key, (c, r) in {"laden_gruen": ("#3E7A4E", 0.6), "laden_blau": ("#3B6A9E", 0.6), "laden_rot": ("#A8423A", 0.6),
                        "laden_grau": ("#6F7C84", 0.6), "gardine": ("#FBF8F0", 0.9), "gardine_rot": ("#D9574A", 0.9),
                        "gardine_gelb": ("#F2D27A", 0.9), "metall": ("#8D969B", 0.45), "emaille": ("#2F55A4", 0.35),
                        "topf": ("#C0643E", 0.85), "blume_lila": ("#9A6AD6", 0.7), "blume_orange": ("#F08A3A", 0.7),
                        "blume_weiss": ("#FFFDF5", 0.7), "fahrrad": ("#2E8FA8", 0.45), "reifen": ("#2A2A2E", 0.8),
                        "briefkasten": ("#F4C430", 0.45), "tafel": ("#2F3B36", 0.9), "kreide": ("#F3F1EA", 0.9),
                        "quader_hell": ("#F4ECDC", 0.85), "holz_hell": ("#C99A62", 0.6), "markise_orange": ("#E8833A", 0.7),
                        "schild_blau": ("#264B78", 0.6), "schild_rot": ("#7A2420", 0.6), "gulli": ("#4A4E58", 0.6),
                        "laub_hell": ("#7CC25A", 0.9), "erker": ("#F2E9D8", 0.8)}.items():
        M[key] = surface(f"MAT_str42_{key}", c, r)
    M["putz_salbei"] = _textur("MAT_str42_putz_salbei", "#B9CFA6", "#AEC69A", "putz", (1.2, 1.2))
    M["putz_hellblau"] = _textur("MAT_str42_putz_hellblau", "#B4D3EE", "#A8CAE8", "putz", (1.2, 1.2))
    M["putz_altrosa"] = _textur("MAT_str42_putz_altrosa", "#EDB9B5", "#E5AEA9", "putz", (1.2, 1.2))
    M["dach_braun"] = _textur("MAT_str42_dach_braun", "#7A4A36", "#6B3F2D", "dach", (3.0, 5.0), fuge="#3E2418",
                              fugenbreite=0.03, breite=0.6, hoehe=0.35)
    return M


# --------------------------------------------------------------------------- Fenster
def fenster42(B, M, cx, z0, w=0.66, h=0.98, art="kreuz", rahmen="rahmen", laden=None, kasten=None, gitter=False,
              gardine=None, bogen=False, grenzen=None, glanz=0):
    """Ein Fenster in der Fassade. art: 'kreuz', 'senkrecht', 'sechs', 'keine'. gardine: None, 'seiten', 'cafe'
    (halbhohe Scheibengardine), 'zu' (halb zugezogen). kasten: Bluetenfarbe oder None. bogen: Rundbogen oben."""
    y = Y_F
    R = M[rahmen]
    B.quader((w + 0.22, 0.18, 0.06), (cx, y - 0.08, z0 - 0.03), R)                 # Fensterbank
    for s in (-1, 1):
        B.quader((0.07, 0.09, h), (cx + s * (w / 2 + 0.035), y - 0.035, z0 + h / 2), R)
    B.quader((w, 0.03, h), (cx, y - 0.012, z0 + h / 2), M["glas"])
    if bogen:
        r, n, zc = w / 2, 14, z0 + h
        pts = [(cx + r * math.cos(math.pi * k / n), y - 0.012, zc + r * math.sin(math.pi * k / n)) for k in range(n + 1)]
        B._add([(cx, y - 0.012, zc)] + pts, [(0, k + 1, k + 2) for k in range(n)], M["glas"])
        bahn = [(cx + (r + 0.035) * math.cos(math.pi * k / n), y - 0.04, zc + (r + 0.035) * math.sin(math.pi * k / n)) for k in range(n + 1)]
        v, f, _ = tube_data(bahn, 0.042, sides=6)
        B._add(v, f, R)
        B.quader((w, 0.06, 0.04), (cx, y - 0.03, zc), R)                            # Kaempfer
        B.quader((0.12, 0.08, 0.14), (cx, y - 0.05, zc + r + 0.06), M["quader_hell"])   # Schlussstein
    else:
        B.quader((w + 0.14, 0.09, 0.07), (cx, y - 0.035, z0 + h + 0.035), R)
    if art in ("kreuz", "senkrecht", "sechs"):
        B.quader((0.045, 0.06, h), (cx, y - 0.03, z0 + h / 2), R)
    if art == "kreuz":
        B.quader((w, 0.06, 0.045), (cx, y - 0.03, z0 + h * 0.64), R)
    elif art == "sechs":
        for q in (0.36, 0.68):
            B.quader((w, 0.06, 0.04), (cx, y - 0.03, z0 + h * q), R)
    if gardine:
        g = M["gardine_rot" if gardine == "cafe" else "gardine"]
        if gardine == "cafe":
            B.quader((w - 0.02, 0.008, h * 0.42), (cx, y - 0.034, z0 + h * 0.21), g)
            B.quader((w - 0.02, 0.010, 0.03), (cx, y - 0.036, z0 + h * 0.42), M["holz_dunkel"])
        else:
            breit = w * (0.22 if gardine == "seiten" else 0.36)
            for s in (-1, 1):
                B.quader((breit, 0.008, h * 0.96), (cx + s * (w / 2 - breit / 2 - 0.01), y - 0.034, z0 + h * 0.5), g)
    yg = y - 0.031
    for i, (a, ln, br) in enumerate(((-0.22, 0.42, 0.07), (-0.02, 0.22, 0.04))):      # Spiegelung, je Fenster etwas anders
        a += 0.06 * ((glanz + i) % 3 - 1)
        xa, za = cx + a * w, z0 + 0.12 * h
        _streifen(B, (xa, yg, za), (xa + br, yg, za), (xa + br + ln * 0.6, yg, za + ln), (xa + ln * 0.6, yg, za + ln), M["glanz"])
    if laden:
        for s in (-1, 1):
            lx = cx + s * (w / 2 + 0.07 + w * 0.23)
            if grenzen and not (grenzen[0] + 0.03 <= lx - w * 0.23 and lx + w * 0.23 <= grenzen[1] - 0.03):
                continue
            B.quader((w * 0.46, 0.05, h + 0.06), (lx, y - 0.03, z0 + h / 2), M[laden])
            for k in range(5):
                B.quader((w * 0.40, 0.055, 0.018), (lx, y - 0.032, z0 + h * (0.15 + 0.17 * k)), M["holz_dunkel"])
    if gitter:
        for zz in (z0 + 0.06, z0 + 0.46):
            v, f, _ = tube_data([(cx - w / 2 - 0.04, y - 0.12, zz), (cx + w / 2 + 0.04, y - 0.12, zz)], 0.014, sides=6)
            B._add(v, f, M["eisen"])
        for i in range(9):
            xx = cx - w / 2 + w * i / 8
            v, f, _ = tube_data([(xx, y - 0.12, z0 + 0.0), (xx, y - 0.12, z0 + 0.46)], 0.009, sides=5)
            B._add(v, f, M["eisen"])
    if kasten:
        B.quader((w + 0.10, 0.16, 0.13), (cx, y - 0.14, z0 - 0.12), M["kasten"])
        for i in range(7):
            x = cx - w / 2 + 0.02 + i * (w - 0.04) / 6
            B.kugel(0.045 + 0.01 * (i % 2), (x, y - 0.15, z0 - 0.02 + 0.02 * (i % 3)), M[(kasten, "laub", kasten)[i % 3]])


# --------------------------------------------------------------------------- Bauteile
def tuer42(B, M, tx, farbe="tuer_blau", rahmen="rahmen", oberlicht=False, stufen=1, breite=0.78):
    B.quader((breite, 0.10, 2.20), (tx, Y_F - 0.04, GEHWEG_Z + 1.10), M[rahmen])
    B.quader((breite - 0.14, 0.10, 2.10), (tx, Y_F - 0.06, GEHWEG_Z + 1.05), M[farbe])
    B.quader((breite * 0.25, 0.11, 0.75), (tx - breite * 0.16, Y_F - 0.065, GEHWEG_Z + 1.45), M["glas"])
    B.quader((breite * 0.25, 0.11, 0.75), (tx + breite * 0.16, Y_F - 0.065, GEHWEG_Z + 1.45), M["glas"])
    for zz in (0.35, 0.75):
        B.quader((breite * 0.62, 0.11, 0.03), (tx, Y_F - 0.066, GEHWEG_Z + zz), M["holz_dunkel"])
    B.kugel(0.035, (tx + breite * 0.28, Y_F - 0.13, GEHWEG_Z + 1.02), M["gold"])
    if oberlicht:
        r, n, zc = breite / 2 - 0.02, 12, GEHWEG_Z + 2.22
        pts = [(tx + r * math.cos(math.pi * k / n), Y_F - 0.05, zc + r * math.sin(math.pi * k / n)) for k in range(n + 1)]
        B._add([(tx, Y_F - 0.05, zc)] + pts, [(0, k + 1, k + 2) for k in range(n)], M["glas"])
        bahn = [(tx + (r + 0.04) * math.cos(math.pi * k / n), Y_F - 0.07, zc + (r + 0.04) * math.sin(math.pi * k / n)) for k in range(n + 1)]
        v, f, _ = tube_data(bahn, 0.045, sides=6)
        B._add(v, f, M[rahmen])
        for k in (3, 6, 9):
            a = math.pi * k / 12
            v, f, _ = tube_data([(tx, Y_F - 0.06, zc), (tx + r * math.cos(a), Y_F - 0.06, zc + r * math.sin(a))], 0.012, sides=5)
            B._add(v, f, M[rahmen])
    for i in range(stufen):
        B.quader((breite + 0.20 - 0.08 * i, 0.30 + 0.16 * (stufen - 1 - i), 0.09), (tx, Y_F - 0.13 - 0.08 * (stufen - 1 - i),
                                                                                  GEHWEG_Z + 0.045 + 0.09 * i), M["stein"])


def hausnummer(env, M, x, z, nummer, name):  # z = Mitte des Schilds
    """Emailleschild mit Hausnummer (Schrift wird geprueft wie die Ladenschilder)."""
    B = Bau()
    breite = 0.13 + 0.05 * len(nummer)
    B.quader((breite, 0.02, 0.15), (x, Y_F - 0.012, z), M["emaille"])
    B.quader((breite - 0.02, 0.022, 0.13), (x, Y_F - 0.013, z), M["emaille"])
    B.fertig(f"ENV_nummer_{name}", env, kontur=0.003)
    sch = _schrift(f"ENV_schrift_nummer_{name}", nummer, "arialbd.ttf", 0.10, (x, Y_F - 0.030, z), M["schrift"], env, tiefe=0.004)
    einpassen(sch, x - breite / 2, x + breite / 2, z - 0.075, z + 0.075, rand=(0.025, 0.022))


def wandlampe(B, M, x, z):
    v, f, _ = tube_data([(x, Y_F, z + 0.10), (x, Y_F - 0.22, z + 0.10), (x, Y_F - 0.22, z + 0.02)], 0.014, sides=6)
    B._add(v, f, M["eisen"])
    B.dreh([(0, z - 0.20), (0.07, z - 0.20), (0.09, z - 0.04), (0.10, z - 0.02), (0.03, z + 0.03), (0, z + 0.04)], (x, Y_F - 0.22), M["eisen"], 12)
    B.dreh([(0, z - 0.17), (0.065, z - 0.17), (0.075, z - 0.05), (0, z - 0.05)], (x, Y_F - 0.22), M["lampe"], 12)


def fallrohr(B, M, x, hoehe, rinne=None):
    v, f, _ = tube_data([(x, Y_F - 0.09, hoehe - 0.02), (x, Y_F - 0.09, GEHWEG_Z + 0.25), (x, Y_F - 0.20, GEHWEG_Z + 0.08)], 0.040, sides=10)
    B._add(v, f, M["metall"])
    for zz in [GEHWEG_Z + 0.9 + 1.4 * i for i in range(int((hoehe - 1.2) / 1.4) + 1)]:
        B.quader((0.12, 0.08, 0.035), (x, Y_F - 0.05, zz), M["metall"])
    if rinne:
        v, f, _ = tube_data([(rinne[0], Y_F - 0.20, hoehe + 0.04), (rinne[1], Y_F - 0.20, hoehe + 0.04)], 0.045, sides=10)
        B._add(v, f, M["metall"])


def topfpflanze(B, M, x, y, groesse=1.0, bluete=None, z0=GEHWEG_Z):
    g = groesse
    B.dreh([(0, z0), (0.13 * g, z0), (0.17 * g, z0 + 0.32 * g), (0.18 * g, z0 + 0.34 * g), (0, z0 + 0.34 * g)],
           (x, y), M["topf"], 16)
    for i, (dx, dy, dz, r) in enumerate(((0, 0, 0.55, 0.20), (-0.10, 0.04, 0.45, 0.14), (0.11, -0.03, 0.47, 0.15), (0.02, 0.06, 0.70, 0.13))):
        B.kugel(r * g, (x + dx * g, y + dy * g, z0 + dz * g), M["laub_dunkel" if i % 2 else "laub"], scale=(1, 1, 0.9))
    if bluete:
        for i in range(6):
            a = 2 * math.pi * i / 6
            B.kugel(0.035 * g, (x + 0.15 * g * math.cos(a), y - 0.1 * g + 0.05 * math.sin(a), z0 + (0.56 + 0.12 * (i % 2)) * g), M[bluete])


def einpassen(ob, x0, x1, z0, z1, rand=(0.08, 0.05)):
    """Schrift so verkleinern (nie vergroessern), dass sie mit Rand im Schild liegt; mittig ausrichten.
    Merkt sich das Schildrechteck fuer pruefung42."""
    bpy.context.view_layer.update()
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    bx0, bx1 = min(p.x for p in bb), max(p.x for p in bb)
    bz0, bz1 = min(p.z for p in bb), max(p.z for p in bb)
    w, h = bx1 - bx0, bz1 - bz0
    s = min(1.0, (x1 - x0 - 2 * rand[0]) / max(w, 1e-6), (z1 - z0 - 2 * rand[1]) / max(h, 1e-6))
    if s < 1.0:
        ob.scale = (ob.scale[0] * s, ob.scale[1] * s, ob.scale[2] * s)
        bpy.context.view_layer.update()
        bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        bx0, bx1 = min(p.x for p in bb), max(p.x for p in bb)
        bz0, bz1 = min(p.z for p in bb), max(p.z for p in bb)
    ob.location.x += (x0 + x1) / 2 - (bx0 + bx1) / 2
    ob.location.z += (z0 + z1) / 2 - (bz0 + bz1) / 2
    ob["v42_schild"] = [x0, x1, z0, z1]
    ob["v42_skaliert"] = round(s, 3)
    SCHILDER.append(ob.name)
    return s


# --------------------------------------------------------------------------- Haus
def haus42(env, M, name, x0, breite, hoehe, putz, stil):
    """Ein Haus mit eigenem Stil (siehe strasse42.STILE). Gibt die x-Mitte der Tuer zurueck (oder None)."""
    B = Bau()
    cx = x0 + breite / 2
    eg = stil.get("eg", 2.92)
    B.quader((breite, 0.40, hoehe), (cx, Y_F + 0.20, hoehe / 2), M[putz])
    B.quader((breite + 0.01, 0.44, 0.50), (cx, Y_F + 0.18, 0.25), M[stil.get("sockel", "sockel")])
    B.quader((breite + 0.03, 0.50, 0.10), (cx, Y_F + 0.17, eg), M["gesims"])
    if stil.get("quader"):
        for i, zz in enumerate([0.75 + 0.34 * k for k in range(int((hoehe - 1.0) / 0.34))]):
            for xe, s in ((x0, 1), (x0 + breite, -1)):
                bw = 0.30 if i % 2 == 0 else 0.20
                B.quader((bw, 0.03, 0.30), (xe + s * bw / 2, Y_F - 0.012, zz), M["quader_hell"])
    dach = stil.get("dach", "sattel")
    dmat = M[stil.get("dach_mat", "dach")]
    if dach == "flach":
        B.quader((breite + 0.06, 0.46, 0.55), (cx, Y_F + 0.16, hoehe + 0.27), M[putz])
        B.quader((breite + 0.14, 0.54, 0.12), (cx, Y_F + 0.14, hoehe + 0.58), M["gesims"])
        B.quader((breite + 0.10, 0.52, 0.16), (cx, Y_F + 0.14, hoehe - 0.02), M["gesims"])
        B.quader((breite - 0.3, 3.2, 0.2), (cx, Y_F + 1.9, hoehe + 0.2), dmat)
    elif dach == "giebel":
        gh = breite * 0.42
        top = (cx, hoehe + gh)
        vorne = [(x0 - 0.02, Y_F - 0.0, hoehe), (x0 + breite + 0.02, Y_F - 0.0, hoehe), (cx, Y_F - 0.0, hoehe + gh)]
        hinten = [(p[0], Y_F + 0.40, p[2]) for p in vorne]
        B._add(vorne + hinten, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], M[putz])
        for s in (-1, 1):                                          # Dachflaechen nach hinten
            xa = x0 - 0.12 if s < 0 else x0 + breite + 0.12
            a, b = (xa, Y_F - 0.16, hoehe - 0.06), (top[0], Y_F - 0.16, top[1] + 0.10)
            c, d = (top[0], Y_F + 3.6, top[1] + 0.10), (xa, Y_F + 3.6, hoehe - 0.06)
            B._add([a, b, c, d], [(0, 1, 2, 3) if s < 0 else (0, 3, 2, 1)], dmat)
            v, f, _ = tube_data([(xa, Y_F - 0.17, hoehe - 0.06), (top[0], Y_F - 0.17, top[1] + 0.10)], 0.05, sides=6)
            B._add(v, f, M["gesims"])
        B.quader((breite + 0.10, 0.50, 0.14), (cx, Y_F + 0.14, hoehe), M["gesims"])
        # rundes Fenster im Giebel
        zr, r = hoehe + gh * 0.40, 0.24
        n = 18
        ring = [(cx + r * math.cos(2 * math.pi * k / n), Y_F - 0.012, zr + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
        B._add([(cx, Y_F - 0.012, zr)] + ring, [(0, k + 1, (k + 1) % n + 1) for k in range(n)], M["glas"])
        v, f, _ = tube_data([(cx + (r + 0.03) * math.cos(2 * math.pi * k / n), Y_F - 0.03, zr + (r + 0.03) * math.sin(2 * math.pi * k / n))
                             for k in range(n + 1)], 0.04, sides=6)
        B._add(v, f, M["rahmen"])
        B.quader((0.03, 0.04, 2 * r), (cx, Y_F - 0.025, zr), M["rahmen"])
        B.quader((2 * r, 0.04, 0.03), (cx, Y_F - 0.025, zr), M["rahmen"])
    else:
        B.quader((breite + 0.14, 0.58, 0.22), (cx, Y_F + 0.13, hoehe), M["gesims"])
        if stil.get("zahn"):
            for i in range(int(breite / 0.18)):
                B.quader((0.08, 0.06, 0.08), (x0 + 0.09 + i * 0.18, Y_F - 0.04, hoehe - 0.15), M["gesims"])
        hd = stil.get("dachhoehe", 1.50)
        a, b = (x0 - 0.10, Y_F - 0.14, hoehe + 0.10), (x0 + breite + 0.10, Y_F - 0.14, hoehe + 0.10)
        c, d = (x0 + breite + 0.10, Y_F + 1.75, hoehe + hd), (x0 - 0.10, Y_F + 1.75, hoehe + hd)
        e, f_ = (x0 - 0.10, Y_F + 3.6, hoehe + 0.10), (x0 + breite + 0.10, Y_F + 3.6, hoehe + 0.10)
        B._add([a, b, c, d, e, f_], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2), (0, 4, 5, 1)], dmat)
        for gx in stil.get("gauben", ()):                         # Gauben auf der Dachflaeche
            gxx = x0 + breite * gx
            yv = Y_F + 0.45
            zr = hoehe + 0.10 + (hd - 0.10) * (yv - (Y_F - 0.14)) / 1.89
            B.quader((0.78, 0.95, 0.78), (gxx, yv + 0.47, zr + 0.22), M[putz])
            B.quader((0.92, 1.05, 0.08), (gxx, yv + 0.45, zr + 0.64), dmat)
            B.quader((0.44, 0.03, 0.46), (gxx, yv - 0.012, zr + 0.24), M["glas"])
            B.quader((0.56, 0.05, 0.06), (gxx, yv - 0.02, zr + 0.49), M["rahmen"])
            B.quader((0.56, 0.08, 0.06), (gxx, yv - 0.03, zr - 0.01), M["rahmen"])
            for s in (-1, 1):
                B.quader((0.06, 0.05, 0.50), (gxx + s * 0.25, yv - 0.02, zr + 0.24), M["rahmen"])
            B.quader((0.03, 0.05, 0.46), (gxx, yv - 0.02, zr + 0.24), M["rahmen"])
    for kx in stil.get("kamine", (0.72,)):
        k = x0 + breite * kx
        top_z = hoehe + (0.55 if dach == "flach" else stil.get("dachhoehe", 1.5) * 0.75 + 0.45)
        B.quader((0.34, 0.34, 1.2), (k, Y_F + 1.2, top_z - 0.45), M["kamin"])
        B.quader((0.42, 0.42, 0.08), (k, Y_F + 1.2, top_z + 0.17), M["gesims"])
    # Fensterreihen
    for ri, reihe in enumerate(stil.get("reihen", ())):
        xs = reihe.get("xs") or [breite * (i + 0.5) / reihe.get("n", max(2, int(breite / 1.05))) for i in range(reihe.get("n", max(2, int(breite / 1.05))))]
        for i, xr in enumerate(xs):
            if i in reihe.get("aus", ()):
                continue
            gard = reihe.get("gardinen", (None,))[i % len(reihe.get("gardinen", (None,)))]
            fenster42(B, M, x0 + xr, reihe["z"], reihe.get("w", 0.66), reihe.get("h", 0.98), reihe.get("art", "kreuz"),
                      reihe.get("rahmen", "rahmen"), reihe.get("laden"), reihe.get("kaesten", {}).get(i), reihe.get("gitter", False),
                      gard, reihe.get("bogen", False), (x0, x0 + breite), glanz=i + ri)
        if reihe.get("balkon"):
            bx0, bx1 = (x0 + breite * reihe["balkon"][0], x0 + breite * reihe["balkon"][1])
            zb = reihe["z"] - 0.10
            B.quader((bx1 - bx0, 0.62, 0.10), ((bx0 + bx1) / 2, Y_F - 0.31, zb), M["stein"])
            for zz in (zb + 0.12, zb + 0.95):
                v, f, _ = tube_data([(bx0 + 0.04, Y_F - 0.58, zz), (bx1 - 0.04, Y_F - 0.58, zz)], 0.018, sides=6)
                B._add(v, f, M["eisen"])
            for s in (0, 1):
                xx = (bx0 + 0.04, bx1 - 0.04)[s]
                v, f, _ = tube_data([(xx, Y_F - 0.58, zb + 0.95), (xx, Y_F, zb + 0.95)], 0.018, sides=6)
                B._add(v, f, M["eisen"])
            nst = int((bx1 - bx0) / 0.11)
            for i in range(nst + 1):
                xx = bx0 + 0.04 + (bx1 - bx0 - 0.08) * i / nst
                v, f, _ = tube_data([(xx, Y_F - 0.58, zb + 0.05), (xx, Y_F - 0.58, zb + 0.95)], 0.009, sides=5)
                B._add(v, f, M["eisen"])
            for j, xx in enumerate((bx0 + 0.25, bx1 - 0.25)):             # Blumentoepfe auf dem Balkon
                topfpflanze(B, M, xx, Y_F - 0.30, 0.75, bluete=("blume_rot", "blume_lila")[j], z0=zb + 0.05)
        if reihe.get("erker"):
            ex0, ex1 = (x0 + breite * reihe["erker"][0], x0 + breite * reihe["erker"][1])
            zt, hh = reihe["z"] - 0.35, reihe.get("h", 0.98) + 0.75
            B.quader((ex1 - ex0, 0.45, hh), ((ex0 + ex1) / 2, Y_F - 0.22, zt + hh / 2), M["erker"])
            B.quader((ex1 - ex0 + 0.12, 0.55, 0.12), ((ex0 + ex1) / 2, Y_F - 0.25, zt + hh + 0.06), M["gesims"])
            B.quader((ex1 - ex0 + 0.06, 0.52, 0.10), ((ex0 + ex1) / 2, Y_F - 0.24, zt - 0.05), M["gesims"])
            nf = 3
            for i in range(nf):
                fx = ex0 + (ex1 - ex0) * (i + 0.5) / nf
                B.quader((0.40, 0.03, 0.80), (fx, Y_F - 0.452, zt + 0.25 + 0.40), M["glas"])
                B.quader((0.48, 0.05, 0.05), (fx, Y_F - 0.46, zt + 0.25 + 0.82), M["rahmen"])
                B.quader((0.48, 0.07, 0.05), (fx, Y_F - 0.47, zt + 0.23), M["rahmen"])
                for s in (-1, 1):
                    B.quader((0.05, 0.05, 0.84), (fx + s * 0.22, Y_F - 0.46, zt + 0.25 + 0.40), M["rahmen"])
                B.quader((0.40, 0.008, 0.34), (fx, Y_F - 0.472, zt + 0.42), M["gardine"])
    tx = None
    if stil.get("erdgeschoss", "tuer_fenster") == "tuer_fenster":
        tx = x0 + breite * stil.get("tuer_x", 0.74)
        tuer42(B, M, tx, stil.get("tuer", "tuer_blau"), oberlicht=stil.get("oberlicht", False), stufen=stil.get("stufen", 1))
        for fx in stil.get("eg_fenster", (0.30,)):
            fenster42(B, M, x0 + breite * fx, 1.05, w=stil.get("eg_w", 1.10), h=1.20, art=stil.get("eg_art", "kreuz"),
                      gardine=stil.get("eg_gardine"), laden=stil.get("eg_laden"), grenzen=(x0, x0 + breite), glanz=3)
    if stil.get("lampe") and tx is not None:
        wandlampe(B, M, tx + stil["lampe"], GEHWEG_Z + 2.05)
    if stil.get("fallrohr") is not None:
        fx = x0 + breite * stil["fallrohr"]
        fallrohr(B, M, fx, hoehe if dach != "flach" else hoehe - 0.05, rinne=(x0, x0 + breite) if dach == "sattel" else None)
    ob = B.fertig(f"ENV_haus_{name}", env, kontur=0.006)
    if stil.get("nummer") and tx is not None:
        hausnummer(env, M, tx + stil.get("nummer_x", -0.62), GEHWEG_Z + stil.get("nummer_z", 2.0), stil["nummer"], name)
    return tx, ob


# Stil je Haus: niemals zwei Haeuser mit gleicher Fensterform, Dachform und Farbe nebeneinander
STILE = {
    "weit_links": dict(dach="giebel", dach_mat="dach_grau", quader=True, tuer="tuer_rot", oberlicht=True, stufen=2, nummer="3",
                       fallrohr=0.02, eg_fenster=(0.30,), eg_art="sechs",
                       reihen=[dict(z=3.30, art="sechs", bogen=True, w=0.62, h=1.05, n=3, gardinen=(None, "seiten", None)),
                               dict(z=4.95, art="senkrecht", w=0.56, h=0.80, n=3)]),
    "gelb": dict(dach="sattel", dach_mat="dach_grau", dachhoehe=1.3, kamine=(0.30,), tuer="tuer_rot", lampe=-0.45, nummer="5", nummer_x=0.62,
                 fallrohr=0.985, eg_fenster=(0.30,), eg_laden="laden_gruen", eg_w=0.80,
                 reihen=[dict(z=3.20, art="kreuz", w=0.58, h=0.92, n=3, laden="laden_gruen", gardinen=("zu", None, "seiten")),
                         dict(z=4.70, art="kreuz", w=0.58, h=0.85, n=3, laden="laden_gruen", kaesten={1: "blume_gelb"})]),
    "lachs": dict(dach="sattel", dach_mat="dach", gauben=(0.30, 0.70), kamine=(0.85,), zahn=True, tuer="tuer_blau", oberlicht=True,
                  nummer="7", lampe=0.55, eg_fenster=(0.30,),
                  reihen=[dict(z=3.30, art="senkrecht", w=0.62, h=1.30, n=3, balkon=(0.22, 0.78), gardinen=("seiten",)),
                          dict(z=5.20, art="kreuz", w=0.62, h=0.95, n=3, laden="holz", kaesten={0: "blume_rosa", 2: "blume_rot"})]),
    "cafe": dict(dach="sattel", dach_mat="dach_grau", kamine=(0.18,), erdgeschoss=None, fallrohr=0.99,
                 reihen=[dict(z=3.55, art="kreuz", w=0.70, h=0.95, n=3, gardinen=("cafe",), kaesten={0: "blume_rot", 2: "blume_rosa"})]),
    "baeckerei": dict(dach="sattel", dach_mat="dach", kamine=(0.88,), erdgeschoss=None, gauben=(0.50,),
                      reihen=[dict(z=3.62, art="sechs", w=0.62, h=0.98, n=3, laden="gruen_dunkel", kaesten={0: "blume_rot", 2: "blume_gelb"},
                                   gardinen=(None, "seiten", None)),
                              dict(z=5.18, art="sechs", w=0.62, h=0.90, n=3, laden="gruen_dunkel")]),
    "blau": dict(dach="flach", dach_mat="dach_grau", kamine=(0.25,), erdgeschoss=None, fallrohr=0.99,
                 reihen=[dict(z=3.55, art="senkrecht", w=0.56, h=1.30, n=3, gitter=True, rahmen="weiss", gardinen=("seiten", None, "zu")),
                         dict(z=5.40, art="senkrecht", w=0.56, h=1.15, n=3, gitter=True, rahmen="weiss")]),
    "beige": dict(dach="sattel", dach_mat="dach_braun", dachhoehe=1.6, kamine=(0.80,), tuer="tuer_gruen", stufen=2, lampe=-0.55, nummer="13", nummer_x=0.62,
                  eg_fenster=(0.28,), eg_art="sechs", eg_gardine="seiten",
                  reihen=[dict(z=3.30, art="kreuz", w=0.50, h=0.95, xs=(0.45, 3.05), laden="laden_rot", erker=(0.30, 0.70))]),
    "ziegel": dict(dach="sattel", dach_mat="dach_grau", gauben=(0.5,), kamine=(0.20, 0.82), tuer="tuer_rot", oberlicht=True, nummer="15",
                   fallrohr=0.01, sockel="sockel", eg_fenster=(0.30,), eg_art="sechs",
                   reihen=[dict(z=3.25, art="kreuz", bogen=True, w=0.60, h=0.95, n=3, rahmen="weiss", gardinen=(None, "zu", None)),
                           dict(z=4.95, art="kreuz", bogen=True, w=0.60, h=0.85, n=3, rahmen="weiss", kaesten={1: "blume_rot"})]),
}


# --------------------------------------------------------------------------- Laeden
def _schaufenster_rahmen(B, M, cx, w, z0, z1, mat):
    for s in (-1, 1):
        B.quader((0.10, 0.12, z1 - z0 + 0.20), (cx + s * (w / 2 + 0.05), Y_F - 0.05, (z0 + z1) / 2), M[mat])
    B.quader((w + 0.30, 0.22, 0.10), (cx, Y_F - 0.10, z0 - 0.05), M[mat])
    B.quader((w + 0.30, 0.12, 0.10), (cx, Y_F - 0.05, z1 + 0.05), M[mat])


def baeckerei42(env, obj, M, x0=0.9, breite=3.2, hoehe=6.7):
    haus42(env, M, "baeckerei", x0, breite, hoehe, "putz_creme", STILE["baeckerei"])
    B = Bau()
    sx0, sx1, z0, z1 = x0 + 0.30, x0 + 2.12, 0.62, 2.06
    cx, w = (sx0 + sx1) / 2, sx1 - sx0
    B.quader((w, 0.03, z1 - z0), (cx, Y_F - 0.012, (z0 + z1) / 2), M["innen"])
    for zb in (1.02, 1.50):
        B.quader((w - 0.04, 0.20, 0.035), (cx, Y_F - 0.10, zb), M["holz"])
    for i in range(6):
        x = sx0 + 0.18 + i * (w - 0.36) / 5
        B.kugel(0.085, (x, Y_F - 0.11, 1.09), M[("brot", "brot_dunkel", "brot_hell")[i % 3]], scale=(1.35, 0.85, 0.72))
    for i in range(4):
        x = sx0 + 0.28 + i * (w - 0.56) / 3
        B.kugel(0.075, (x, Y_F - 0.11, 1.57), M[("brot_hell", "brot")[i % 2]], scale=(1.0, 0.9, 0.8))
    _schaufenster_rahmen(B, M, cx, w, z0, z1, "gruen_dunkel")
    B.quader((0.20, 0.03, 0.10), (cx, Y_F - 0.032, (z0 + z1) / 2), M["glanz"])
    tx = x0 + 2.62
    B.quader((0.82, 0.10, 2.26), (tx, Y_F - 0.04, GEHWEG_Z + 1.13), M["gruen_dunkel"])
    B.quader((0.66, 0.11, 2.12), (tx, Y_F - 0.06, GEHWEG_Z + 1.06), M["tuer_gruen"])
    B.quader((0.44, 0.12, 0.80), (tx, Y_F - 0.065, GEHWEG_Z + 1.48), M["innen"])
    B.kugel(0.038, (tx - 0.23, Y_F - 0.14, GEHWEG_Z + 1.02), M["gold"])
    B.quader((1.00, 0.34, 0.10), (tx, Y_F - 0.15, GEHWEG_Z + 0.05), M["stein"])
    _markise(B, M, sx0 - 0.12, sx1 + 0.12, 2.42, 0.85, 0.42, ("rot", "weiss"), 10)
    sz, sh, sw, sx = 2.97, 0.62, 2.30, x0 + 2.00          # 4.1: Mitte x0+1,55, 2,98 breit - jetzt nach rechts gerueckt
    B.quader((sw, 0.08, sh), (sx, Y_F - 0.065, sz), M["schild_braun"])
    for dz in (-0.29, 0.29):
        B.quader((sw, 0.09, 0.03), (sx, Y_F - 0.075, sz + dz), M["gold"])
    topfpflanze(B, M, tx + 0.62, Y_F - 0.30, 0.85, bluete="blume_gelb")
    B.fertig("ENV_baeckerei_laden", env, kontur=0.006)
    sch = _schrift("ENV_schrift_baeckerei", "BÄCKEREI", "COOPBL.TTF", 0.42, (sx, Y_F - 0.112, sz), M["schrift"], env)
    einpassen(sch, sx - sw / 2 + 0.03, sx + sw / 2 - 0.03, sz - sh / 2 + 0.035, sz + sh / 2 - 0.035, rand=(0.10, 0.04))
    # Brezel am Ausleger
    A = Bau()
    bx = x0 + 3.05
    zb = 4.30                                              # 4.1: 3,62 - Brezel haengt jetzt klar ueber dem Schild
    v, f, _ = tube_data([(bx, Y_F, zb), (bx, Y_F - 0.40, zb), (bx, Y_F - 0.78, zb)], 0.022, sides=8)
    A._add(v, f, M["eisen"])
    v, f, _ = tube_data([(bx, Y_F - 0.02, zb - 0.32), (bx, Y_F - 0.40, zb - 0.02)], 0.016, sides=8)
    A._add(v, f, M["eisen"])
    for yk in (Y_F - 0.62, Y_F - 0.74):
        v, f, _ = tube_data([(bx, yk, zb), (bx, yk, zb - 0.15)], 0.008, sides=6)
        A._add(v, f, M["eisen"])
    aussen, arme = s3._brezel_pfad(0.24, (bx, Y_F - 0.68, zb - 0.40), math.radians(-30))
    v, f, _ = tube_data(aussen, 0.050, sides=10)
    A._add(v, f, M["gold"])
    for arm in arme:
        v, f, _ = tube_data(arm, 0.046, sides=10)
        A._add(v, f, M["gold"])
    brezel = A.fertig("PR_brezel_schild", obj, kontur=0.006, glatt=True)
    brezel["studio_schwebt"] = True
    # Kundenstopper mit gezeichneter Brezel (ohne Schrift)
    K = Bau()
    kx, ky = x0 + 0.45, Y_F - 0.50
    for s in (-1, 1):
        a = (kx - 0.22, ky + s * 0.02, GEHWEG_Z + 0.78)
        b = (kx + 0.22, ky + s * 0.02, GEHWEG_Z + 0.78)
        c = (kx + 0.24, ky + s * 0.20, GEHWEG_Z)
        d = (kx - 0.24, ky + s * 0.20, GEHWEG_Z)
        K._add([a, b, c, d], [(0, 1, 2, 3) if s > 0 else (0, 3, 2, 1)], M["holz_hell"])
    K._add([(kx - 0.19, ky - 0.035, GEHWEG_Z + 0.72), (kx + 0.19, ky - 0.035, GEHWEG_Z + 0.72), (kx + 0.205, ky - 0.185, GEHWEG_Z + 0.10),
            (kx - 0.205, ky - 0.185, GEHWEG_Z + 0.10)], [(0, 3, 2, 1)], M["tafel"])
    aussen, arme = s3._brezel_pfad(0.085, (kx, ky - 0.125, GEHWEG_Z + 0.43), 0.0)
    kipp = math.atan2(0.15, 0.62)
    lehn = lambda p: (p[0], ky - 0.11 - (p[2] - (GEHWEG_Z + 0.43)) * math.tan(kipp) - 0.012, p[2])
    v, f, _ = tube_data([lehn(p) for p in aussen], 0.012, sides=6)
    K._add(v, f, M["kreide"])
    for arm in arme:
        v, f, _ = tube_data([lehn(p) for p in arm], 0.011, sides=6)
        K._add(v, f, M["kreide"])
    K.fertig("PR_kundenstopper", obj, kontur=0.004)
    return {"schild": (sx, Y_F - 0.1, sz), "tuer": (tx, Y_F - 0.3), "brezel": (bx, Y_F - 0.68, zb - 0.40),
            "kundenstopper": (kx, ky)}


def cafe42(env, obj, M, x0=-2.9, breite=3.8, hoehe=5.9):
    haus42(env, M, "cafe", x0, breite, hoehe, "putz_mint", STILE["cafe"])
    B = Bau()
    sx0, sx1, z0, z1 = x0 + 0.25, x0 + 2.55, 0.55, 2.10
    cx, w = (sx0 + sx1) / 2, sx1 - sx0
    B.quader((w, 0.03, z1 - z0), (cx, Y_F - 0.012, (z0 + z1) / 2), M["innen_cafe"])
    for i in range(3):
        x = sx0 + 0.4 + i * (w - 0.8) / 2
        B.kugel(0.09, (x, Y_F - 0.03, 1.82), M["lampe"], scale=(1, 0.3, 0.7))
        B.quader((0.40, 0.03, 0.04), (x, Y_F - 0.03, 1.02), M["holz_dunkel"])
        B.kugel(0.05, (x - 0.08, Y_F - 0.03, 1.10), M["tasse"], scale=(1, 0.3, 0.9))
    B.quader((w, 0.025, z1 - z0), (cx, Y_F - 0.045, (z0 + z1) / 2), M["glas"])
    for (a, ln, br) in ((-0.35, 0.95, 0.10), (-0.18, 0.55, 0.05), (0.20, 0.70, 0.08)):
        xa, za = cx + a * w, z0 + 0.15
        _streifen(B, (xa, Y_F - 0.06, za), (xa + br, Y_F - 0.06, za), (xa + br + ln * 0.55, Y_F - 0.06, za + ln),
                  (xa + ln * 0.55, Y_F - 0.06, za + ln), M["glanz"])
    for s in (-1, 1):
        B.quader((0.09, 0.12, z1 - z0 + 0.18), (cx + s * (w / 2 + 0.045), Y_F - 0.06, (z0 + z1) / 2), M["weiss"])
    B.quader((w + 0.27, 0.12, 0.08), (cx, Y_F - 0.06, z1 + 0.05), M["weiss"])
    B.quader((w + 0.27, 0.22, 0.08), (cx, Y_F - 0.10, z0 - 0.04), M["weiss"])
    B.quader((0.05, 0.07, z1 - z0), (cx, Y_F - 0.07, (z0 + z1) / 2), M["weiss"])
    tx = x0 + 3.15
    B.quader((0.80, 0.10, 2.24), (tx, Y_F - 0.04, GEHWEG_Z + 1.12), M["weiss"])
    B.quader((0.64, 0.11, 2.12), (tx, Y_F - 0.06, GEHWEG_Z + 1.06), M["tuer_rot"])
    B.quader((0.42, 0.12, 0.85), (tx, Y_F - 0.065, GEHWEG_Z + 1.45), M["glas"])
    B.kugel(0.036, (tx - 0.22, Y_F - 0.14, GEHWEG_Z + 1.02), M["gold"])
    _markise(B, M, sx0 - 0.10, sx1 + 0.10, 2.45, 0.80, 0.38, ("markise_gruen", "weiss"), 12)
    sz, sh, sw, scx = 2.95, 0.50, 1.60, x0 + 0.90          # 4.1: ueber der Mitte des Schaufensters (x0+1,4), 1,90 breit
    B.quader((sw, 0.08, sh), (scx, Y_F - 0.065, sz), M["schild_gruen"])
    for dz in (-0.235, 0.235):
        B.quader((sw, 0.09, 0.025), (scx, Y_F - 0.075, sz + dz), M["gold"])
    wandlampe(B, M, tx + 0.55, GEHWEG_Z + 2.15)
    B.fertig("ENV_cafe_laden", env, kontur=0.006)
    sch = _schrift("ENV_schrift_cafe", "CAFÉ", "BRLNSDB.TTF", 0.40, (scx, Y_F - 0.112, sz), M["schrift"], env)
    einpassen(sch, scx - sw / 2 + 0.03, scx + sw / 2 - 0.03, sz - sh / 2 + 0.03, sz + sh / 2 - 0.03, rand=(0.12, 0.035))
    # Tisch und Stuhl draussen, dazu ein Kuebel mit Olivenbaeumchen links
    T = Bau()
    tx2, ty = x0 + 0.95, 1.85
    T.dreh([(0, GEHWEG_Z), (0.20, GEHWEG_Z), (0.18, GEHWEG_Z + 0.03), (0.03, GEHWEG_Z + 0.05), (0.03, GEHWEG_Z + 0.72), (0, GEHWEG_Z + 0.72)],
           (tx2, ty), M["eisen"], 18)
    T.dreh([(0, GEHWEG_Z + 0.72), (0.34, GEHWEG_Z + 0.72), (0.35, GEHWEG_Z + 0.75), (0, GEHWEG_Z + 0.75)], (tx2, ty), M["weiss"], 28)
    T.dreh([(0, GEHWEG_Z + 0.75), (0.035, GEHWEG_Z + 0.75), (0.042, GEHWEG_Z + 0.84), (0, GEHWEG_Z + 0.84)], (tx2 + 0.1, ty - 0.05), M["tasse"], 14)
    T.dreh([(0, GEHWEG_Z + 0.75), (0.07, GEHWEG_Z + 0.75), (0.075, GEHWEG_Z + 0.765), (0, GEHWEG_Z + 0.765)], (tx2 - 0.12, ty + 0.06), M["weiss"], 16)
    sx, sy = tx2 - 0.58, ty + 0.05
    T.quader((0.42, 0.42, 0.04), (sx, sy, GEHWEG_Z + 0.46), M["holz"])
    T.quader((0.42, 0.04, 0.42), (sx, sy + 0.20, GEHWEG_Z + 0.70), M["holz"])
    for dx in (-0.18, 0.18):
        for dy in (-0.18, 0.18):
            T.quader((0.035, 0.035, 0.46), (sx + dx, sy + dy, GEHWEG_Z + 0.23), M["eisen"])
    T.fertig("PR_cafe_tisch", obj, kontur=0.005)
    P = Bau()
    topfpflanze(P, M, x0 - 0.28, Y_F - 0.32, 1.15)
    P.fertig("PR_kuebel_cafe", obj, kontur=0.005, glatt=True)
    return {"tisch": (tx2, ty), "cafe_tuer": (tx, Y_F - 0.3), "klinke": (tx - 0.22, Y_F - 0.14, GEHWEG_Z + 1.02)}


def blumenladen42(env, obj, M, x0=4.1, breite=3.1, hoehe=7.5):
    haus42(env, M, "blau", x0, breite, hoehe, "putz_hellblau", STILE["blau"])
    B = Bau()
    sx0, sx1, z0, z1 = x0 + 0.25, x0 + 1.95, 0.60, 2.08
    cx, w = (sx0 + sx1) / 2, sx1 - sx0
    B.quader((w, 0.03, z1 - z0), (cx, Y_F - 0.012, (z0 + z1) / 2), M["innen"])
    for i in range(9):                                   # Blumen im Schaufenster
        x = sx0 + 0.12 + i * (w - 0.24) / 8
        zz = 0.85 + 0.18 * (i % 3)
        B.kugel(0.07, (x, Y_F - 0.02, zz), M[("blume_rot", "blume_gelb", "blume_lila", "blume_rosa", "blume_weiss")[i % 5]])
        B.kugel(0.06, (x + 0.05, Y_F - 0.02, zz - 0.12), M["laub"])
    B.quader((w, 0.025, z1 - z0), (cx, Y_F - 0.045, (z0 + z1) / 2), M["glas"])
    _streifen(B, (cx - 0.5, Y_F - 0.06, z0 + 0.2), (cx - 0.4, Y_F - 0.06, z0 + 0.2), (cx - 0.05, Y_F - 0.06, z0 + 0.9),
              (cx - 0.15, Y_F - 0.06, z0 + 0.9), M["glanz"])
    _schaufenster_rahmen(B, M, cx, w, z0, z1, "weiss")
    tx = x0 + 2.50
    B.quader((0.80, 0.10, 2.24), (tx, Y_F - 0.04, GEHWEG_Z + 1.12), M["weiss"])
    B.quader((0.64, 0.11, 2.12), (tx, Y_F - 0.06, GEHWEG_Z + 1.06), M["laden_blau"])
    B.quader((0.42, 0.12, 0.85), (tx, Y_F - 0.065, GEHWEG_Z + 1.45), M["glas"])
    B.kugel(0.036, (tx - 0.22, Y_F - 0.14, GEHWEG_Z + 1.02), M["gold"])
    _markise(B, M, sx0 - 0.10, sx1 + 0.10, 2.40, 0.70, 0.34, ("markise_orange", "weiss"), 9)
    sz, sh, sw = 2.95, 0.48, 1.95
    B.quader((sw, 0.08, sh), (cx, Y_F - 0.065, sz), M["schild_blau"])
    for i in range(5):                                   # Eimer mit Blumen vor dem Laden, ein Holzpodest
        ex = sx0 + 0.15 + i * 0.36
        B.dreh([(0, GEHWEG_Z), (0.11, GEHWEG_Z), (0.13, GEHWEG_Z + 0.30), (0.135, GEHWEG_Z + 0.32), (0, GEHWEG_Z + 0.32)],
               (ex, Y_F - 0.42), M["metall"], 14)
        for j in range(5):
            a = 2 * math.pi * j / 5 + i
            B.kugel(0.055, (ex + 0.07 * math.cos(a), Y_F - 0.42 + 0.06 * math.sin(a), GEHWEG_Z + 0.42 + 0.06 * (j % 2)),
                    M[("blume_rot", "blume_gelb", "blume_lila", "blume_orange", "blume_rosa")[(i + j) % 5]])
        B.kugel(0.10, (ex, Y_F - 0.42, GEHWEG_Z + 0.34), M["laub"], scale=(1, 1, 0.6))
    B.fertig("ENV_blumenladen", env, kontur=0.006)
    sch = _schrift("ENV_schrift_blumen", "BLUMEN", "COOPBL.TTF", 0.34, (cx, Y_F - 0.112, sz), M["schrift"], env)
    einpassen(sch, cx - sw / 2 + 0.03, cx + sw / 2 - 0.03, sz - sh / 2 + 0.03, sz + sh / 2 - 0.03, rand=(0.12, 0.035))
    hausnummer(env, M, tx, GEHWEG_Z + 2.40, "11", "blau")             # ueber der Tuer (rechts liegt das Fallrohr)
    return {"blumen_tuer": (tx, Y_F - 0.3)}


# --------------------------------------------------------------------------- Kleinzeug
def fahrrad(obj, M, x, y, name="PR_fahrrad"):
    B = Bau()
    r = 0.30
    rz = GEHWEG_Z + r + 0.023                          # Mitte so hoch, dass der Reifen auf dem Gehweg steht
    for wx in (x - 0.52, x + 0.52):
        ring = [(wx + r * math.cos(2 * math.pi * k / 24), y, rz + r * math.sin(2 * math.pi * k / 24)) for k in range(25)]
        v, f, _ = tube_data(ring, 0.022, sides=8)
        B._add(v, f, M["reifen"])
        for k in range(6):
            a = math.pi * k / 6
            v, f, _ = tube_data([(wx - r * math.cos(a) * 0.95, y, rz - r * math.sin(a) * 0.95),
                                 (wx + r * math.cos(a) * 0.95, y, rz + r * math.sin(a) * 0.95)], 0.004, sides=4)
            B._add(v, f, M["metall"])
    z0 = rz
    p = {"hinten": (x - 0.52, y, z0), "vorne": (x + 0.52, y, z0), "tretlager": (x - 0.08, y, z0 - 0.02),
         "sattel": (x - 0.20, y, z0 + 0.42), "lenker": (x + 0.38, y, z0 + 0.48)}
    for a, b in (("hinten", "tretlager"), ("tretlager", "sattel"), ("hinten", "sattel"), ("tretlager", "lenker"),
                 ("sattel", "lenker"), ("lenker", "vorne")):
        v, f, _ = tube_data([p[a], p[b]], 0.020, sides=8)
        B._add(v, f, M["fahrrad"])
    v, f, _ = tube_data([(x + 0.38, y - 0.22, z0 + 0.52), (x + 0.38, y + 0.22, z0 + 0.52)], 0.016, sides=6)
    B._add(v, f, M["eisen"])
    B.kugel(0.07, (x - 0.20, y, z0 + 0.46), M["reifen"], scale=(1.7, 0.8, 0.45))
    B.quader((0.30, 0.20, 0.03), (x - 0.48, y, z0 + 0.22), M["eisen"])      # Gepaecktraeger
    B.dreh([(0, z0 + 0.25), (0.10, z0 + 0.25), (0.12, z0 + 0.45), (0, z0 + 0.45)], (x + 0.58, y), M["holz_hell"], 12)   # Korb
    ob = B.fertig(name, obj, kontur=0.004)
    return ob


def baum(obj, M, x, y, name, form=0):
    Bm = Bau()
    Bm.dreh([(0.42, GEHWEG_Z), (0.50, GEHWEG_Z), (0.50, GEHWEG_Z + 0.16), (0.42, GEHWEG_Z + 0.16)], (x, y), M["stein"], 28)
    Bm.dreh([(0, GEHWEG_Z), (0.43, GEHWEG_Z), (0.43, GEHWEG_Z + 0.10), (0, GEHWEG_Z + 0.10)], (x, y), M["stamm"], 28)
    if form == 0:
        v, f, _ = tube_data([(x, y, GEHWEG_Z), (x + 0.04, y, 1.6), (x - 0.02, y, 2.6)], 0.09, sides=10)
        kronen = ((0, 0, 3.05, 0.78), (-0.55, 0.1, 2.75, 0.55), (0.58, -0.05, 2.80, 0.58), (0.15, -0.35, 3.45, 0.55),
                  (-0.25, 0.25, 3.55, 0.50), (0.35, 0.35, 2.55, 0.45))
        mats = ("laub", "laub_dunkel")
    else:
        v, f, _ = tube_data([(x, y, GEHWEG_Z), (x - 0.05, y, 1.4), (x + 0.03, y, 2.2)], 0.075, sides=10)
        kronen = ((0, 0, 2.70, 0.62), (-0.40, 0.05, 2.45, 0.42), (0.42, 0.0, 2.50, 0.45), (0.05, -0.25, 3.15, 0.40),
                  (0.0, 0.2, 3.10, 0.42))
        mats = ("laub_hell", "laub")
    Bm._add(v, f, M["stamm"])
    for i, (dx, dy, dz, r) in enumerate(kronen):
        Bm.kugel(r, (x + dx, y + dy, dz), M[mats[i % 2]], scale=(1.0, 1.0, 0.88))
    return Bm.fertig(name, obj, kontur=0.007, glatt=True)


def laterne(obj, M, lx, ly, name):
    L = Bau()
    L.dreh([(0, GEHWEG_Z), (0.13, GEHWEG_Z), (0.12, GEHWEG_Z + 0.08), (0.07, GEHWEG_Z + 0.20), (0.05, GEHWEG_Z + 0.45), (0, GEHWEG_Z + 0.45)],
           (lx, ly), M["eisen"], 16)
    v, f, _ = tube_data([(lx, ly, GEHWEG_Z + 0.4), (lx, ly, 3.55)], 0.042, sides=10)
    L._add(v, f, M["eisen"])
    L.dreh([(0, 3.50), (0.09, 3.50), (0.17, 3.62), (0.14, 3.92), (0.20, 3.96), (0.03, 4.10), (0, 4.12)], (lx, ly), M["eisen"], 16)
    L.dreh([(0, 3.60), (0.12, 3.62), (0.11, 3.90), (0, 3.90)], (lx, ly), M["lampe"], 16)
    return L.fertig(name, obj, kontur=0.006, glatt=True)


# --------------------------------------------------------------------------- Ganze Strasse
def strasse42(scene):
    """Baut die Strasse 4.2. Gibt wichtige Punkte zurueck (Cafetuer, Klinke, Tisch, Baeckereitur ...)."""
    SCHILDER.clear()
    env, obj = bpy.data.collections["COL_umgebung"], bpy.data.collections["COL_objekte"]
    M = _materialien42()
    boden = bpy.data.objects["ENV_boden"]
    boden.data.materials[0] = M["asphalt"]
    g = Bau()
    g.quader((30.0, Y_F + 0.96, GEHWEG_Z), (0.0, (Y_F - 0.96) / 2, GEHWEG_Z / 2), M["pflaster"])
    gehweg = g.fertig("ENV_gehweg", env)
    gehweg["studio_boden"] = True
    k = Bau()
    k.quader((30.0, 0.18, GEHWEG_Z + 0.012), (0.0, -1.05, (GEHWEG_Z + 0.012) / 2), M["bordstein"])
    for i in range(-5, 6):
        k.quader((1.6, 0.13, 0.006), (i * 3.0, -3.4, 0.003), M["markierung"])
    k.quader((30.0, 0.10, 0.006), (0.0, -1.45, 0.003), M["markierung"])
    for gx, gy in ((-3.4, -2.35), (6.3, -2.6), (-10.5, -2.5)):              # Gullydeckel
        k.dreh([(0, 0.004), (0.32, 0.004), (0.32, 0.012), (0, 0.012)], (gx, gy), M["gulli"], 24)
        for j in range(-2, 3):
            k.quader((0.42 - 0.06 * abs(j), 0.035, 0.004), (gx, gy + j * 0.10, 0.014), M["eisen"])
    k.fertig("ENV_bordstein", env, kontur=0.004)
    ziele = {}
    ziele.update(baeckerei42(env, obj, M))
    ziele.update(cafe42(env, obj, M))
    ziele.update(blumenladen42(env, obj, M))
    for name, x0, br, ho, putz in (("lachs", -6.5, 3.6, 7.2, "putz_lachs"), ("gelb", -9.8, 3.3, 6.2, "putz_gelb"),
                                   ("beige", 7.2, 3.5, 6.0, "putz_beige"), ("ziegel", 10.7, 3.4, 6.8, "ziegel"),
                                   ("weit_links", -13.2, 3.4, 6.6, "putz_salbei")):
        haus42(env, M, name, x0, br, ho, putz, STILE[name])
    laterne(obj, M, -3.15, -0.62, "PR_laterne")                     # 4.1: -1,85 (Mast stand vor dem Cafe-Schild)
    laterne(obj, M, 10.95, -0.62, "PR_laterne_rechts")
    Bk = Bau()
    bx, by = -4.6, 2.12
    Bk.quader((1.50, 0.44, 0.05), (bx, by - 0.05, GEHWEG_Z + 0.44), M["holz"])
    for z in (0.62, 0.78):
        Bk.quader((1.50, 0.05, 0.11), (bx, by + 0.19, GEHWEG_Z + z), M["holz"])
    for dx in (-0.62, 0.62):
        Bk.quader((0.06, 0.40, 0.42), (bx + dx, by - 0.05, GEHWEG_Z + 0.21), M["eisen"])
        Bk.quader((0.06, 0.06, 0.48), (bx + dx, by + 0.19, GEHWEG_Z + 0.66), M["eisen"])
    Bk.fertig("PR_bank", obj, kontur=0.005)
    baum(obj, M, 8.0, -0.45, "PR_baum", 0)                          # 4.1: 5,7 (Krone vor dem Blumenladen-Schild)
    baum(obj, M, -13.6, -0.45, "PR_baum_links", 1)
    H = Bau()
    hx, hy = -5.6, -0.70
    H.dreh([(0, GEHWEG_Z), (0.11, GEHWEG_Z), (0.11, GEHWEG_Z + 0.05), (0.08, GEHWEG_Z + 0.07), (0.08, GEHWEG_Z + 0.55),
            (0.10, GEHWEG_Z + 0.57), (0.09, GEHWEG_Z + 0.63), (0.04, GEHWEG_Z + 0.72), (0, GEHWEG_Z + 0.73)], (hx, hy), M["hydrant"], 18)
    v, f, _ = tube_data([(hx - 0.15, hy, GEHWEG_Z + 0.42), (hx + 0.15, hy, GEHWEG_Z + 0.42)], 0.035, sides=8)
    H._add(v, f, M["hydrant"])
    H.fertig("PR_hydrant", obj, kontur=0.005, glatt=True)
    Mu = Bau()
    mx, my = 4.55, -0.62
    g2 = GEHWEG_Z + 0.002
    Mu.dreh([(0, g2), (0.20, g2), (0.22, g2 + 0.85), (0.24, g2 + 0.88), (0.0, g2 + 0.88)], (mx, my), M["muell"], 20)
    Mu.fertig("PR_muelleimer", obj, kontur=0.005)
    fahrrad(obj, M, -6.05, Y_F - 0.32)
    Bf = Bau()                                                         # Briefkasten am Pfosten (gelbes Haus)
    bfx, bfy = -7.6, -0.62
    v, f, _ = tube_data([(bfx, bfy, GEHWEG_Z), (bfx, bfy, GEHWEG_Z + 0.95)], 0.035, sides=8)
    Bf._add(v, f, M["eisen"])
    Bf.quader((0.34, 0.26, 0.42), (bfx, bfy, GEHWEG_Z + 1.12), M["briefkasten"])
    Bf.quader((0.38, 0.30, 0.05), (bfx, bfy, GEHWEG_Z + 1.35), M["briefkasten"])
    Bf.quader((0.20, 0.02, 0.03), (bfx, bfy - 0.135, GEHWEG_Z + 1.22), M["eisen"])
    Bf.fertig("PR_briefkasten", obj, kontur=0.005)
    Pl = Bau()                                                         # Poller weit links (nicht im Spielbereich)
    for px in (-9.4, -8.8):
        Pl.dreh([(0, GEHWEG_Z), (0.07, GEHWEG_Z), (0.07, GEHWEG_Z + 0.62), (0.05, GEHWEG_Z + 0.68), (0, GEHWEG_Z + 0.69)],
                (px, -0.75), M["eisen"], 14)
    Pl.fertig("PR_poller", obj, kontur=0.004)
    Tp = Bau()
    topfpflanze(Tp, M, -3.42, Y_F - 0.30, 0.9, bluete="blume_rosa")
    topfpflanze(Tp, M, 8.45, Y_F - 0.40, 0.8, bluete="blume_rot")
    Tp.fertig("PR_toepfe", obj, kontur=0.005, glatt=True)
    W = Bau()
    for i, (x, z, s) in enumerate(((-18, 13, 2.2), (-6, 16, 1.6), (7, 14, 2.5), (19, 15.5, 1.9), (-27, 15, 1.7), (28, 12.5, 2.0))):
        for j, (dx, dz, r) in enumerate(((0, 0, 1.0), (1.1, 0.25, 0.8), (-1.0, 0.15, 0.75), (0.45, 0.65, 0.7), (-0.5, 0.55, 0.6))):
            W.kugel(r * s, (x + dx * s, 38.0 + i * 1.5, z + dz * s), M["wolke"], scale=(1.0, 0.45, 0.62))
    wolken = W.fertig("ENV_wolken", env, glatt=True)
    wolken.visible_shadow = False
    wolken["studio_kein_schatten"] = True
    ziele["schilder"] = list(SCHILDER)
    return ziele
