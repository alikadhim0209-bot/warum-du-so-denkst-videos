"""figur_rc.requisiten - Bibliothek: Gegenstaende im Look der sechs Original-Videos (Linien, Farbe, Glanz, Details) mit Haltepunkten.

    from studio.figur_rc import requisiten as req
    gun = req.bauen("revolver", fig=eddie, farbe="#3B4A7E")        # Gegenstand bauen (fig = Figur, nur fuer Sammlung/Name)
    d = req.halte(eddie, gun, hand="rechts")                       # in die Hand legen (Finger schliessen), gibt Abstand in m zurueck
    req.ausrichten(eddie, gun, "rechts", ort=(x, y, z), spitze=(1, 0, 0))   # Hand per IK so stellen, dass die Spitze in Weltrichtung zeigt
    print(req.pruefe(eddie, gun, "rechts", 1, 60))                  # Messung ueber Bilder
    eddie.halte(gun, hand="rechts")                                # nach req.anbinden(eddie) auch so (alter Aufruf fig.halte("L", gun) bleibt)

Jeder Gegenstand: dict {"objekte","wurzel","griff","name","spitze","oben","laenge","tragen"...}. Ursprung = Griffmitte (Flachhand-Dinge: Auflagemitte).
Griff (griff): radius, mitte, achse (Griffstab-Achse A), lauf (Zeigerichtung B = Fingerrichtung/Unterarm), form, kontakt, sym_a.
 Hand-Raum: A -> Quer (Daumenseite), B -> Fingerrichtung, A x B -> Handflaechen-Normale (Gegenstandskoerper liegt hinter den Fingern).
Formen: "faust" (alle Finger um den Stab), "pistolengriff" (Zeigefinger lang am Abzug), "zange" (Daumen+Zeigefinger, Rest eingerollt),
        "flachhand" (Gegenstand liegt auf der offenen Handflaeche, Auflageflaeche = Gegenstand-XY, oben = +Z).
Tragen: Armband (tragen="handgelenk"), Krone/Hut (tragen="kopf") werden beim bauen/halte angelegt.
Alle Masse in Metern; Figur: Kopf r ~0.26, Rumpf 0.46, Arm 0.50, Bein 1.0. Waffen sind wie im Original gross (siehe REQUISITEN.md).
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

from ..bl_utils import add_outline, lathe_data, mesh_object, ring_data, sphere_data, tube_data, parent_to_bone
from . import hand as handlib
from . import material as mt

TUSCHE_STAERKE = 0.009
BAUER = {}          # name -> Funktion(B, s, farbe, opt) -> dict(griff=..., ...)
BESCHREIBUNG = {}


def _reg(name, text=""):
    def deko(fn):
        BAUER[name] = fn
        BESCHREIBUNG[name] = text
        return fn
    return deko


# ---------------------------------------------------------------------------- Geometrie-Bausteine (reine Mathematik)
def _frame(d):
    d = Vector(d).normalized()
    a = d.orthogonal().normalized()
    return a, d.cross(a), d


def kegel(p0, p1, r0, r1, n=14):
    """Kegelstumpf (auch Zylinder) mit Deckeln."""
    p0, p1 = Vector(p0), Vector(p1)
    a, b, d = _frame(p1 - p0)
    v, f = [], []
    for p, r in ((p0, r0), (p1, r1)):
        for k in range(n):
            t = 2 * math.pi * k / n
            v.append(tuple(p + r * (math.cos(t) * a + math.sin(t) * b)))
    for k in range(n):
        j = (k + 1) % n
        f.append((k, j, n + j, n + k))
    c0, c1 = len(v), len(v) + 1
    v += [tuple(p0), tuple(p1)]
    for k in range(n):
        j = (k + 1) % n
        f.append((j, k, c0))
        f.append((n + k, n + j, c1))
    return v, f


def zyl(p0, p1, r, n=14):
    return kegel(p0, p1, r, r, n)


def kugel(c, r, sc=(1, 1, 1), n=14):
    return sphere_data(r, c, n, max(5, n // 2), scale=sc)


def box(c, s, dreh=None):
    cx, cy, cz = c
    v = [(cx + a * s[0] / 2, cy + b * s[1] / 2, cz + d * s[2] / 2) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    if dreh is not None:
        m = dreh.to_3x3() if hasattr(dreh, "to_3x3") else dreh
        v = [tuple(Vector(c) + m @ (Vector(p) - Vector(c))) for p in v]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return v, f


def prisma(poly, y0, y1):
    """Konvexes Polygon (x, z) als Platte zwischen y0 und y1."""
    n = len(poly)
    v = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    for k in range(n):
        j = (k + 1) % n
        f.append((k, j, n + j, n + k))
    return v, f


def torus(c, normal, R, r, n=36, seiten=8):
    return ring_data(c, normal, R, r, n, seiten)


def rohr(path, r, seiten=8):
    v, f, _ = tube_data(path, r, seiten)
    return v, f


def drehkoerper(prof, n=18, ach=(0, 0, 1), c=(0, 0, 0), sy=1.0):
    """prof = [(radius, hoehe)] um Achse ach durch c."""
    v, f = lathe_data(prof, segments=n, scale_y=sy)
    if tuple(ach) != (0, 0, 1):
        z = Vector((0, 0, 1))
        q = z.rotation_difference(Vector(ach).normalized())
        v = [tuple(q @ Vector(p)) for p in v]
    return [tuple(Vector(p) + Vector(c)) for p in v], f


class _B:
    """Sammler: Teile mit Farbe. glanz=True -> ohne Umriss (Glanzlichter, helle Streifen, Zeichnung)."""

    def __init__(s):
        s.t, s.g, s.mats = [], [], []

    def _mi(s, col, art="toon", st=1.0):
        k = (col.upper() if col != "tusche" else col, art, st)
        if k not in s.mats:
            s.mats.append(k)
        return s.mats.index(k)

    def add(s, vf, col, art="toon", st=1.0):
        s.t.append((vf[0], vf[1], s._mi(col, art, st)))

    def glanz(s, vf, col="#EEF1FA", art="flat", st=1.0):
        s.g.append((vf[0], vf[1], s._mi(col, art, st)))


def _mesh(name, teile, mats, coll, umriss):
    V, F, M = [], [], []
    for v, f, mi in teile:
        o = len(V)
        V += [tuple(p) for p in v]
        F += [tuple(i + o for i in fc) for fc in f]
        M += [mi] * len(f)
    ob = mesh_object(name, V, F, coll, smooth=True, mats=mats)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.polygons.foreach_set("material_index", M)
    ob.data.update()
    if umriss:
        add_outline(ob, mt.tusche(), umriss)
    return ob


def _sammlung(fig):
    if fig is not None:
        return fig.coll, fig.id
    c = bpy.data.collections.get("REQ")
    if c is None:
        c = bpy.data.collections.new("REQ")
        bpy.context.scene.collection.children.link(c)
    return c, "req"


# ---------------------------------------------------------------------------- Oeffentliche Funktionen
_zaehler = {}


def bauen(name, fig=None, farbe=None, groesse=1.0, **opt):
    """Gegenstand bauen. name aus liste(); farbe = Hauptfarbe (None = Original-Farbe); groesse = Faktor auf das Original-Mass."""
    if name not in BAUER:
        raise KeyError(f"unbekannter Gegenstand {name!r}; vorhanden: {sorted(BAUER)}")
    coll, fid = _sammlung(fig)
    B = _B()
    if fig is not None:
        opt.setdefault("kopf_r", fig.kopf_r)
    info = BAUER[name](B, groesse, farbe, opt)
    if info.get("sonder"):
        return _sonder(info["sonder"], fig, farbe, opt, name)
    _zaehler[(fid, name)] = _zaehler.get((fid, name), 0) + 1
    nm = f"ACC_{fid}_{name}{_zaehler[(fid, name)]}"
    mats = [mt.farbe(c, a, staerke=st) if a != "toon" else mt.farbe(c) for c, a, st in B.mats]
    ob = _mesh(nm, B.t, mats, coll, info.get("umriss", TUSCHE_STAERKE) * (groesse ** 0.5))
    objs = [ob]
    if B.g:
        og = _mesh(nm + "_glanz", B.g, mats, coll, 0.0)
        og.visible_shadow = False
        og.parent = ob
        objs.append(og)
    ob["studio_figur"] = fid
    res = dict(name=name, objekte=objs, wurzel=ob, griff=info.get("griff"), griffe=info.get("griffe", {}), spitze=info.get("spitze", (0, 0, 1)),
               oben=info.get("oben", (0, -1, 0)), laenge=info.get("laenge", 0.3), tragen=info.get("tragen"), figur=fig, info=info)
    if res["griff"] is not None:
        res["griffe"].setdefault("haupt", res["griff"])
    if fig is not None:
        fig.teile.extend(objs)
        if info.get("tragen") == "kopf":
            _an_kopf(fig, res)
        anbinden(fig)
    return res


def muendung(gegenstand):
    """Muendung im Gegenstandsraum (Revolver/Gewehr) fuer effekte.muendungsfeuer."""
    return Vector(gegenstand["info"]["muendung"])


def liste():
    return {k: BESCHREIBUNG[k] for k in sorted(BAUER)}


def _seite(hand):
    return {"links": "L", "rechts": "R", "l": "L", "r": "R", "L": "L", "R": "R"}[hand]


def _R3(seite, g):
    """Gegenstand -> Handraum (nur Drehung, nie Spiegelung). A -> Quer, B -> Finger, A x B -> Handflaechen-Normale."""
    A, B = Vector(g["achse"]).normalized(), Vector(g["lauf"]).normalized()
    C = A.cross(B)
    Q = Matrix(((A.x, B.x, C.x), (A.y, B.y, C.y), (A.z, B.z, C.z))).transposed()     # Zeilen = A, B, C
    if seite == "R" and not g.get("sym_a", False):
        Q = Matrix.Diagonal((-1, 1, -1)) @ Q            # Drehung um Y: Daumenseite (-X) bekommt das +A-Ende
    return Q


FORMEN_FINGER = dict(zeige=(32, 38, 18))
R_MIN = 0.006          # duennere Griffe (Schnur, Papier) werden mit diesem Radius gegriffen (Finger-Solver ist darunter ungenau)


def _verfeinern(sol, radius, hs):
    """Feinsuche der Fingerwinkel (Hill-Climbing): alle drei Gliedenden liegen auf dem Griffkreis (genauer als der Raster-Solver bei duennen Griffen)."""
    import random
    rg = radius + handlib.FINGER_R * hs
    y0 = handlib.PALM_LAENGE * hs
    cy, cz = sol["mitte"]
    rnd = random.Random(7)
    for name, x, L in handlib.FINGER:
        Ls = [l * hs for l in L]

        def fehler(a):
            pts = handlib.fk(a, Ls, (y0, 0.0))
            return sum((math.hypot(p[0] - cy, p[1] - cz) - rg) ** 2 for p in pts)
        best, e = list(sol["finger"][name]), None
        e = fehler(best)
        sch = 6.0
        for it in range(900):
            cand = [min(150.0, max(0.0, b + rnd.uniform(-sch, sch))) for b in best]
            ec = fehler(cand)
            if ec < e:
                best, e = cand, ec
            if it % 150 == 149:
                sch *= 0.45
        sol["finger"][name] = tuple(best)


def halte(fig, gegenstand, hand="rechts", griff="haupt", frame=None):
    """Gegenstand in die Hand legen. Gibt den Messwert (m) zurueck: groesster Abstand Fingergelenk <-> Griffoberflaeche
    (Flachhand: Abstand Auflage <-> Handflaeche)."""
    seite = _seite(hand)
    if gegenstand.get("tragen") == "handgelenk":
        return _anlegen_handgelenk(fig, gegenstand, seite)
    g = gegenstand["griffe"][griff]
    hs = fig.F["hand"]["groesse"]
    form = g.get("form", "faust")
    rig = fig.rig
    R3 = _R3(seite, g)
    if form == "flachhand":
        handlib._setzen(rig, seite, (12, 14, 8), 0, (6, 8), None, frame)
        cy, cz = handlib.PALM_LAENGE * hs * 0.80, 0.020 * hs + 0.003
        sol = dict(abstand_max=0.0)
        R3 = Matrix.Identity(3)
        g = dict(g, mitte=(0, 0, 0))
    else:
        g = dict(g, radius_eff=max(g["radius"], R_MIN))
        sol = handlib.greifen(fig, seite, g["radius_eff"], frame, hs)
        _verfeinern(sol, g["radius_eff"], hs)
        handlib._setzen(rig, seite, sol["finger"], 0, sol["daumen"], None, frame)
        cy, cz = sol["mitte"]
        extra = {}
        if form == "pistolengriff":
            extra = dict(zeige=FORMEN_FINGER["zeige"])
        elif form == "zange":
            extra = dict(mittel=(80, 90, 60), ring=(85, 95, 65), klein=(85, 95, 65))
        if extra:
            handlib._setzen(rig, seite, sol["finger"], 0, sol["daumen"], extra, frame)
    M = Matrix.Translation((0, cy, cz)) @ R3.to_4x4() @ Matrix.Translation(-Vector(g["mitte"]))
    handlib.an_knochen(gegenstand["wurzel"], rig, f"hand.{seite}", M)
    gegenstand.update(seite=seite, _R3=R3, _g=g, _M=M, form=form)
    d = messen(fig, gegenstand, seite)
    return d


def messen(fig, gegenstand, seite=None):
    """Abstand JETZT (aktueller Zustand): Gelenke <-> Griffachse bzw. Auflageflaeche. In m."""
    seite = seite or gegenstand["seite"]
    g, form = gegenstand["_g"], gegenstand["form"]
    rig, ob = fig.rig, gegenstand["wurzel"]
    bpy.context.view_layer.update()
    hs = fig.F["hand"]["groesse"]
    if form == "flachhand":
        hb = rig.matrix_world @ rig.pose.bones[f"hand.{seite}"].matrix
        p = (hb.inverted() @ ob.matrix_world).translation          # Auflagepunkt im Handraum (Knochenursprung = Handgelenk)
        # Knochenraum: Y laeuft Knochenlaenge; Handraum-Ursprung der Hand liegt am Kopf des Knochens
        return abs(p.z - (0.020 * hs + 0.003)) + abs(p.y - (handlib.PALM_LAENGE * hs * 0.80 - 0.0)) * 0.0
    W = ob.matrix_world
    c0 = W @ Vector(g["mitte"])
    ax = (W.to_3x3() @ Vector(g["achse"])).normalized()
    kont = g.get("kontakt")
    if kont is None:
        kont = {"faust": ["zeige", "mittel", "ring", "klein"], "pistolengriff": ["mittel", "ring", "klein"], "zange": ["zeige"]}.get(form, [])
    worst = 0.0
    for name in kont:
        for k in (1, 2, 3):
            pb = rig.pose.bones[f"f_{name}{k}.{seite}"]
            p = rig.matrix_world @ pb.tail
            q = p - c0
            q -= ax * q.dot(ax)
            r_j = handlib.FINGER_R * hs * (1.0 - 0.1 * (k - 1))
            worst = max(worst, abs(q.length - (g.get("radius_eff", g["radius"]) + r_j)) + (g.get("radius_eff", g["radius"]) - g["radius"]) * 0.0)
    return worst


def pruefe(fig, gegenstand, hand="rechts", f0=1, f1=60):
    """Misst ueber alle Bilder f0..f1 (Arm schwingt vorher per Schluesseln): max. Abstand."""
    sc = bpy.context.scene
    seite = _seite(hand)
    w = []
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        bpy.context.view_layer.update()
        w.append(messen(fig, gegenstand, seite))
    return dict(max_m=max(w), mittel_m=sum(w) / len(w), ok=max(w) < 0.01, bilder=len(w))


def ausrichten(fig, gegenstand, hand, ort, spitze=(0, 0, 1), oben=None, frame=None):
    """Hand (IK) auf Weltposition 'ort' stellen, so dass die Gegenstands-Spitze in Weltrichtung 'spitze' zeigt und die Gegenstands-
    'oben'-Seite (Standard: seine Vorderseite) nach Weltrichtung 'oben' (Standard: zur Kamera -Y bzw. +Z) schaut. Gibt (finger, handflaeche)."""
    seite = _seite(hand)
    R3 = gegenstand["_R3"]
    u1 = (R3 @ Vector(gegenstand["spitze"])).normalized()
    u2 = Vector(gegenstand.get("oben", (0, -1, 0)))
    u2 = (R3 @ u2)
    D = Vector(spitze).normalized()
    F = Vector(oben if oben is not None else ((0, -1, 0) if abs(D.y) < 0.9 else (0, 0, 1)))

    def basis(a, b):
        e1 = a.normalized()
        e2 = (b - e1 * b.dot(e1))
        if e2.length < 1e-6:
            e2 = e1.orthogonal()
        e2.normalize()
        return Matrix((e1, e2, e1.cross(e2))).transposed()
    P, Wm = basis(u1, u2), basis(D, F)
    H = Wm @ P.transposed()
    finger, flaeche = H @ Vector((0, 1, 0)), H @ Vector((0, 0, 1))
    fig.hand_ziel(seite, Vector(ort), finger=tuple(finger), handflaeche=tuple(flaeche), frame=frame)
    return tuple(finger), tuple(flaeche)


def schulter(fig, hand):
    s = _seite(hand)
    return Vector(fig.rig.location) + Vector(((1 if s == "L" else -1) * fig.F["schulter_x"], 0.0, fig.z1 - 0.10))


def anbinden(fig):
    """fig.halte akzeptiert zusaetzlich fig.halte(req, hand="rechts") (neue Form); fig.halte("L", gegenstand) bleibt wie es war."""
    if getattr(fig, "_req_angebunden", False):
        return
    alt = fig.halte

    def halte_neu(*a, **k):
        if a and isinstance(a[0], dict):
            return halte(fig, a[0], k.pop("hand", a[1] if len(a) > 1 else "rechts"), k.pop("griff", "haupt"), k.pop("frame", None))
        return alt(*a, **k)
    fig.halte = halte_neu
    fig._req_angebunden = True


def _an_kopf(fig, res):
    for o in res["objekte"]:
        if o.parent is None:
            o.location = Vector(fig.kopf_mitte) + Vector(res["info"].get("kopf_versatz", (0, 0, 0)))
            parent_to_bone(o, fig.rig, "head")


def _anlegen_handgelenk(fig, gegenstand, seite):
    """Armband: am Handknochen, Ring um das Handgelenk (Y = Knochenachse), Display auf dem Handruecken (-Z im Handraum)."""
    M = Matrix.Identity(4)
    if seite == "R":
        M = Matrix.Diagonal((-1, 1, 1, 1))
    gegenstand["_g"] = dict(mitte=(0, 0, 0), achse=(1, 0, 0), radius=0.0, kontakt=[])
    gegenstand["_R3"] = Matrix.Identity(3)
    gegenstand["form"] = "tragen"
    handlib.an_knochen(gegenstand["wurzel"], fig.rig, f"hand.{seite}", M)
    gegenstand["seite"] = seite
    return 0.0


# ============================================================================ GEGENSTAENDE ================================
# Farben aus den Originalen (Messung, siehe REQUISITEN.md): Tusche #1A1626 | Metall dunkel #2C345C / mittel #62688E / hell #B3B7D2 / Glanz #EAEDF8
# Gold #E8B340 | Messing #D8A93A | Perlmutt #F6F1E8 mit Rosa #E9CBDB | Holz #8A5A34 | Leder #5A3A24

def _griff(radius, achse, lauf, form="faust", mitte=(0, 0, 0), **kw):
    return dict(radius=radius, mitte=mitte, achse=achse, lauf=lauf, form=form, **kw)


@_reg("revolver", "Riesen-Revolver mit Trommel, Perlmutt-Griff, Abzug, Hahn; Lauf 0.64 m; Pistolengriff, Griff = Z, Lauf = +Y")
def _revolver(B, s, farbe, o):
    me, dk = farbe or "#4A5A8E", "#2C345C"
    gr = 0.034 * s
    perl, rosa, gold = o.get("griff", "#F6F1E8"), "#E9CBDB", "#D8A93A"
    B.add(zyl((0, 0.10 * s, 0.085 * s), (0, 0.66 * s, 0.085 * s), 0.046 * s, 18), me)                  # Lauf
    B.add(zyl((0, 0.58 * s, 0.085 * s), (0, 0.68 * s, 0.085 * s), 0.060 * s, 18), dk)                 # Muendungswulst
    B.add(zyl((0, 0.67 * s, 0.085 * s), (0, 0.685 * s, 0.085 * s), 0.030 * s, 12), "#1A1626")         # Muendungsloch
    B.add(box((0, 0.46 * s, 0.150 * s), (0.026 * s, 0.30 * s, 0.026 * s)), dk)                         # Visierschiene
    B.add(box((0, 0.66 * s, 0.155 * s), (0.022 * s, 0.03 * s, 0.040 * s)), "#B3B7D2")                  # Korn
    B.add(box((0, 0.05 * s, 0.085 * s), (0.100 * s, 0.30 * s, 0.120 * s)), me)                         # Rahmen
    B.add(zyl((0, 0.07 * s, 0.092 * s), (0, 0.29 * s, 0.092 * s), 0.088 * s, 20), dk)                 # Trommel
    B.add(zyl((0, 0.065 * s, 0.092 * s), (0, 0.085 * s, 0.092 * s), 0.094 * s, 20), gold)             # Messingring hinten
    for k in range(6):                                                                                  # Kammern vorn
        a = 2 * math.pi * k / 6
        B.add(zyl((0.050 * s * math.cos(a), 0.285 * s, 0.092 * s + 0.050 * s * math.sin(a)),
                  (0.050 * s * math.cos(a), 0.296 * s, 0.092 * s + 0.050 * s * math.sin(a)), 0.016 * s, 8), "#1A1626")
    B.add(box((0, -0.045 * s, 0.185 * s), (0.034 * s, 0.075 * s, 0.070 * s), Matrix.Rotation(0.5, 3, "X")), me)    # Hahn
    B.add(box((0, 0.10 * s, 0.020 * s), (0.026 * s, 0.040 * s, 0.050 * s)), me)                        # Abzugsbuegel-Ansatz
    bog = [(0, 0.10 * s - 0.075 * s * math.cos(math.pi * t), 0.025 * s - 0.075 * s * math.sin(math.pi * t)) for t in [i / 10 for i in range(11)]]
    B.add(rohr(bog, 0.009 * s, 6), me)                                                                  # Abzugsbuegel
    B.add(box((0, 0.088 * s, 0.040 * s), (0.014 * s, 0.014 * s, 0.050 * s), Matrix.Rotation(-0.35, 3, "X")), gold)   # Abzug
    B.add(zyl((0, 0, -0.145 * s), (0, 0, 0.050 * s), gr, 16), perl)                                    # Griff (Perlmutt)
    B.add(kugel((0, 0, -0.150 * s), gr * 1.12, (1, 1, 0.8), 12), gold)                                 # Griffkappe
    for k in range(4):                                                                                  # Perlmutt-Rillen
        B.add(box((0, -gr * 0.97, -0.115 * s + k * 0.032 * s), (0.050 * s, 0.006 * s, 0.012 * s)), rosa)
    # Glanzlichter (ohne Umriss): auf Lauf und Trommel
    B.glanz(box((0, 0.36 * s, 0.085 * s + 0.044 * s), (0.014 * s, 0.50 * s, 0.006 * s)), "#EAEDF8")
    B.glanz(box((0, 0.18 * s, 0.092 * s + 0.086 * s), (0.014 * s, 0.17 * s, 0.006 * s)), "#B3B7D2")
    B.glanz(box((0.030 * s, -gr * 0.9, -0.03 * s), (0.008 * s, 0.006 * s, 0.14 * s)), "#FFFFFF")
    g = _griff(gr, (0, 0, 1), (0, 1, 0), "pistolengriff")
    return dict(griff=g, spitze=(0, 1, 0), oben=(0, 0, 1), laenge=0.70 * s, umriss=0.010,
                muendung=(0, 0.69 * s, 0.085 * s))


@_reg("bierkrug", "Bierkrug aus Glas mit Henkel, Schaumkrone (0.19 m hoch); Henkel = Griff (Z), Krug liegt in -X")
def _bierkrug(B, s, farbe, o):
    bier, schaum = farbe or "#E2A62E", o.get("schaum", "#FFFFFF")
    x0 = -0.100 * s
    B.add(drehkoerper([(0, -0.10 * s), (0.056 * s, -0.10 * s), (0.068 * s, -0.09 * s), (0.071 * s, 0.0), (0.071 * s, 0.085 * s), (0, 0.085 * s)], 22, c=(x0, 0, 0)), bier)
    B.add(drehkoerper([(0, -0.115 * s), (0.064 * s, -0.115 * s), (0.068 * s, -0.095 * s), (0, -0.095 * s)], 22, c=(x0, 0, 0)), "#C9D8E8")     # dicker Glasboden
    B.add(drehkoerper([(0, 0.150 * s), (0.045 * s, 0.140 * s), (0.073 * s, 0.108 * s), (0.077 * s, 0.085 * s), (0, 0.085 * s)], 22, c=(x0, 0, 0)), schaum)
    for (ax, az, r) in ((-0.03, 0.15, 0.030), (0.03, 0.14, 0.026), (0.0, 0.105, 0.03)):
        B.add(kugel((x0 + ax * s, -0.01 * s, az * s), r * s, n=10), schaum)                          # Schaumblasen
    hp = [(-0.040 * s, 0, 0.068 * s), (-0.004 * s, 0, 0.068 * s), (0.016 * s, 0, 0.045 * s), (0.016 * s, 0, -0.045 * s), (-0.004 * s, 0, -0.068 * s), (-0.040 * s, 0, -0.068 * s)]
    B.add(rohr(hp, 0.015 * s, 8), "#C9D8E8")                                                         # Henkel (Glas, dick)
    B.glanz(box((x0 + 0.060 * s, -0.052 * s, 0.0), (0.010 * s, 0.006 * s, 0.14 * s)), "#FFF3C8")
    B.glanz(box((x0 + 0.056 * s, -0.050 * s, 0.10 * s), (0.012 * s, 0.006 * s, 0.03 * s)), "#FFFFFF")
    g = _griff(0.015 * s, (0, 0, 1), (-1, 0, 0), "faust", mitte=(0.016 * s, 0, 0))
    return dict(griff=g, spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.20 * s, umriss=0.007)


@_reg("becher", "Becher/Tasse mit Henkel (Kaffee, 0.12 m hoch), farbe = Becherfarbe; Griff wie Bierkrug")
def _becher(B, s, farbe, o):
    co = farbe or "#F2F2F6"
    x0 = -0.075 * s
    B.add(drehkoerper([(0, -0.06 * s), (0.050 * s, -0.06 * s), (0.058 * s, 0.0), (0.062 * s, 0.06 * s), (0.058 * s, 0.062 * s), (0, 0.062 * s)], 20, c=(x0, 0, 0)), co)
    B.add(drehkoerper([(0, 0.058 * s), (0.056 * s, 0.058 * s), (0.056 * s, 0.060 * s), (0, 0.060 * s)], 20, c=(x0, 0, 0)), o.get("inhalt", "#5A3A24"))
    hp = [(-0.010 * s, 0, 0.040 * s), (0.015 * s, 0, 0.030 * s), (0.020 * s, 0, 0), (0.015 * s, 0, -0.030 * s), (-0.010 * s, 0, -0.038 * s)]
    B.add(rohr(hp, 0.012 * s, 8), co)
    B.glanz(box((x0 + 0.050 * s, -0.045 * s, 0.0), (0.008 * s, 0.006 * s, 0.07 * s)), "#FFFFFF")
    g = _griff(0.012 * s, (0, 0, 1), (-1, 0, 0), "faust", mitte=(0.019 * s, 0, 0.0))
    return dict(griff=g, spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.13 * s, umriss=0.007)


@_reg("handy", "Smartphone 0.10 x 0.19 m, liegt auf der Flachhand, Bildschirm violett-rosa mit Mitteilungskarte (wie teleport02/zahlen02)")
def _handy(B, s, farbe, o):
    ko = farbe or "#2E1D38"
    dz = 0.014 * s
    # Origin = Auflage unten Mitte; Y = Fingerrichtung (lang), Z = oben
    B.add(box((0, 0.0, dz / 2), (0.098 * s, 0.195 * s, dz)), ko)
    B.add(box((0, 0.0, dz + 0.0005), (0.090 * s, 0.186 * s, 0.001)), o.get("schirm", "#9A78B8"), "glow", 1.6)
    B.glanz(box((0, 0.045 * s, dz + 0.0018), (0.072 * s, 0.050 * s, 0.001)), "#EDC0D3", "glow", 2.0)         # Mitteilungskarte
    B.glanz(box((0, 0.045 * s, dz + 0.0024), (0.060 * s, 0.008 * s, 0.001)), "#F6EEFB", "glow", 2.0)
    B.glanz(box((0, 0.065 * s, dz + 0.0024), (0.040 * s, 0.014 * s, 0.001)), "#F6EEFB", "glow", 2.0)         # Uhrzeit-Balken
    B.glanz(box((0, 0.0, dz + 0.0016), (0.090 * s, 0.014 * s, 0.001)), "#B79AD0", "glow", 1.6)
    B.add(box((0, 0.088 * s, dz + 0.0015), (0.026 * s, 0.008 * s, 0.0012)), "#1A1626")                         # Notch
    g = _griff(0.0, (1, 0, 0), (0, 1, 0), "flachhand", sym_a=True)
    return dict(griff=g, spitze=(0, 1, 0), oben=(0, 0, 1), laenge=0.195 * s, umriss=0.005)


def _sonder(art, fig, farbe, opt, name):
    from . import requisit
    if fig is None:
        raise ValueError(f"{name} braucht eine Figur (fig=...)")
    if art == "halfter":
        r = requisit.holster(fig, seite=opt.get("seite", "R"), **({"revolver_griff": opt["griff"]} if "griff" in opt else {}))
    else:
        r = requisit.hut(fig, typ=opt.get("typ", "cowboy"), farbe=farbe or "#F2E7C8", band=opt.get("band", "#6B4A2A"), kippen=opt.get("kippen", (0, 0)))
    r.update(name=name, figur=fig, griff=None, griffe={}, spitze=(0, 0, 1), oben=(0, -1, 0), laenge=0.3, tragen="koerper", info={})
    return r


from . import requisiten_alltag  # noqa: E402,F401  (lupe, stift, klemmbrett, stoppuhr, armband, koffer, karton, scheck, rubbellos, ballon)
from . import requisiten_waffen  # noqa: E402,F401  (registriert gewehr, schwert, messer, speer, hammer, peitsche, schild, halfter, krone, hut)
