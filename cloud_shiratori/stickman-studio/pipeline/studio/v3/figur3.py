"""Figuren-Generator v3: gezeichnet aussehende Figur, die technisch in der 3D-Szene steht. Braucht bpy.

Was anders ist als in v1 und v2:
- Kopf ist keine Kugel mehr, sondern eine gezeichnete Scheibe mit unregelmaessigem Umriss und echter Tuschelinie.
  Sie dreht sich immer zur Kamera (wie die Figuren in den Referenzvideos) und wirft ihren Schatten ueber eine
  unsichtbare Kugel.
- Gesicht ist eine flache Zeichnung, die auf dem Kopf verrutscht, wenn er sich dreht, und am Kopfrand abgeschnitten wird.
- Alle Farben sind rein flaechig (kein Verlauf, kein Glanz, kein Kugelschatten).
- Rumpf ist leicht unregelmaessig geformt; Kleidung mit Kragenformen, Jacke, Hose, Schuerze, Latz, Schal und mehr.
- Mehr Frisuren (kurz, locken, pony, bob, kranz, pferdeschwanz, zoepfe) zusaetzlich zu denen aus v2.
Skelett, Haarkappen und Huete kommen aus dem v2-Entwurf (pipeline/studio/v2), der unveraendert bleibt.
"""
import hashlib

import bmesh
import json
import math

import bpy
from mathutils import Vector, noise

from ..bl_utils import ensure_collection, lathe_data, mesh_object, parent_to_bone, set_active, sphere_data, tube_data
from ..v2 import character2 as c2
from ..v2.face2 import _fein, arc, ell
from . import gesicht3, mat3
from .stil3 import ANKLE_Z, KOPF_VOR, VARIANTEN, masse

GESICHT_VOR = 0.84      # so weit vor der Kopfmitte sitzt der Ankerpunkt des Gesichts (Anteil des Kopfradius)


def fingerprint(spec):
    return hashlib.sha256(json.dumps(spec, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


def _hx(farbe):
    return farbe.lstrip("#").lower()


def beule(x, y, z, seed, staerke):
    """Leichte, feste Unregelmaessigkeit des Rumpfs (Faktor fuer den Abstand zur Mittelachse)."""
    return 1.0 + staerke * noise.noise(Vector((x * 3.4 + seed, y * 3.4 - seed * 0.7, z * 2.8 + seed * 1.3)))


class RumpfBlatt(gesicht3.Stift, c2.RumpfFlaeche):
    """Gezeichnete Kleidungsdetails auf der Vorderseite des Rumpfs. u = seitlich (m), v = Hoehe (m)."""
    form = (0.0, 0.0)

    def _p(self, u, v, layer):
        r = max(c2.radius_bei(self.prof, v), 1e-4)
        x = max(-0.955 * r, min(0.955 * r, u))
        y = -self.tiefe * math.sqrt(r * r - x * x)
        f = beule(x, y, v, *self.form)
        return (x * f, y * f - 0.0045 - 0.0012 * layer, v)

    def fl(self, pts, mat, layer=0):
        self.poly(_fein(pts, True, 0.02), mat, layer, rings=6)


# --------------------------------------------------------------------------- Kleidung
def kleidung(cid, coll, rig, S, prof, r, mats, ink, hull, seed, staerke):
    z0, z1, rt, rb = prof[0][1], S["z1"], S["rt"], S["rb"]
    hals = z1 - 0.088
    d = RumpfBlatt(prof, S["tiefe"], seed, 0.0005 + 0.0014 * S["wackel"])
    d.form = (seed, staerke)
    lw = S["linie"] * 0.62
    m = {"tusche": ink}

    def f(key, hexfarbe):
        m[key] = mats(hexfarbe)
        return key

    def umrandet(form, key, layer, breite=0.7):
        d.fl(form, key, layer)
        d.strich(form, lw * breite, "tusche", layer + 1, closed=True, wellig=0.5)

    mitte_frei = True
    if r.get("jacke"):                       # offene Jacke: Hemd in der Mitte, Revers, Kanten
        f("hemd", r["jacke"])
        wt, wb, zb = 0.40 * rt, 0.24 * rb, z0 + 0.075
        d.fl([(-wt, hals + 0.012), (wt, hals + 0.012), (wb, zb), (-wb, zb)], "hemd", 0)
        for s in (-1, 1):
            d.strich([(s * wt, hals + 0.012), (s * wb, zb)], lw, "tusche", 1, spitz=0.8)
            umrandet([(s * wt * 0.95, hals + 0.016), (s * (wt + 0.075), hals - 0.030), (s * (wt * 0.55), hals - 0.170)],
                     f("stoff", r["farbe"]), 2)
    elif r.get("hemd"):                      # geschlossene Jacke mit V-Ausschnitt
        f("hemd", r["hemd"])
        w, tief = 0.50 * rt, 0.24
        d.fl([(-w, hals + 0.010), (w, hals + 0.010), (0, hals - tief)], "hemd", 0)
        for s in (-1, 1):
            d.strich([(s * w, hals + 0.010), (0, hals - tief)], lw, "tusche", 1, spitz=0.8)
        d.strich([(0, hals - tief), (0, z0 + 0.10)], lw * 0.8, "tusche", 1)
        mitte_frei = False
    if r.get("latz"):                        # Latzhose: Latz und Traeger
        f("latz", r["latz"])
        zg = z0 + 0.36 * (z1 - z0)
        umrandet([(-0.085, hals - 0.090), (0.085, hals - 0.090), (0.105, zg), (-0.105, zg)], "latz", 0)
        for s in (-1, 1):
            umrandet([(s * 0.060, hals - 0.092), (s * 0.085, hals - 0.092), (s * 0.110, hals + 0.020), (s * 0.085, hals + 0.020)],
                     "latz", 2, 0.6)
            d.disc(s * 0.072, hals - 0.105, 0.012, 0.012, f("gold", "#F2C230"), 4, n=10, rings=1)
        d.strich([(-0.040, hals - 0.170), (0.040, hals - 0.170), (0.036, hals - 0.215), (-0.036, hals - 0.215)], lw * 0.55, "tusche", 2,
                 closed=True)
        mitte_frei = False
    if r.get("hosentraeger"):
        f("traeger", r["hosentraeger"])
        zg = z0 + 0.34 * (z1 - z0)
        for s in (-1, 1):
            umrandet([(s * 0.050, zg), (s * 0.074, zg), (s * 0.092, hals + 0.018), (s * 0.068, hals + 0.018)], "traeger", 0, 0.55)
    if r.get("schuerze"):
        f("schuerze", r["schuerze"])
        zt, zb = z0 + 0.52 * (z1 - z0), z0 + 0.05
        umrandet([(-0.60 * rb, zt), (0.60 * rb, zt), (0.78 * rb, zb), (-0.78 * rb, zb)], "schuerze", 0)
        d.strich([(-0.30 * rb, zt - 0.075), (0.30 * rb, zt - 0.075), (0.27 * rb, zt - 0.135), (-0.27 * rb, zt - 0.135)], lw * 0.55,
                 "tusche", 2, closed=True)
        mitte_frei = False
    if r.get("schaerpe"):
        f("schaerpe", r["schaerpe"])
        umrandet([(-0.70 * rt, hals - 0.010), (-0.40 * rt, hals + 0.010), (0.92 * rb, z0 + 0.20), (0.80 * rb, z0 + 0.12)], "schaerpe", 0)
    kr = r.get("kragen")
    if kr:
        kr = {"typ": "spitz", "farbe": kr} if isinstance(kr, str) else kr
        f("kragen", kr["farbe"])
        typ = kr.get("typ", "spitz")
        if typ == "spitz":
            for s in (-1, 1):
                umrandet([(s * 0.004, hals + 0.016), (s * 0.084, hals + 0.026), (s * 0.044, hals - 0.050)], "kragen", 5)
            if r.get("knoepfe") and not (r.get("krawatte") or r.get("hemd") or r.get("jacke")):
                d.strich([(0.0, hals + 0.012), (0.0, hals - 0.120)], lw * 0.6, "tusche", 4, spitz=1.0)
        elif typ == "rund":
            for s in (-1, 1):
                umrandet([(s * 0.004, hals + 0.018)] + [(s * (0.004 + 0.084 * math.cos(math.radians(t))), hals + 0.018 - 0.058 * math.sin(math.radians(t)))
                                                      for t in range(0, 91, 10)], "kragen", 5)
        elif typ == "steh":
            umrandet([(-0.078, hals + 0.002), (0.078, hals + 0.002), (0.070, hals + 0.040), (-0.070, hals + 0.040)], "kragen", 5)
            d.strich([(0, hals + 0.004), (0, hals + 0.038)], lw * 0.55, "tusche", 7, spitz=1.0)
        elif typ == "roll":
            umrandet([(-0.092, hals - 0.012), (0.092, hals - 0.012), (0.080, hals + 0.042), (-0.080, hals + 0.042)], "kragen", 5)
            for x in (-0.046, 0.0, 0.046):
                d.strich([(x, hals - 0.006), (x * 0.9, hals + 0.036)], lw * 0.45, "tusche", 7, spitz=1.0)
        elif typ == "v":
            for s in (-1, 1):
                d.strich([(s * 0.075, hals + 0.016), (0, hals - 0.085)], lw * 0.9, "tusche", 5, spitz=0.8)
        elif typ == "matrose":
            umrandet([(-0.105, hals + 0.016), (0.105, hals + 0.016), (0, hals - 0.120)], "kragen", 5)
    if r.get("krawatte"):
        f("krawatte", r["krawatte"])
        y = hals - 0.006
        knoten = [(-0.021, y), (0.021, y), (0.014, y - 0.036), (-0.014, y - 0.036)]
        blatt = [(-0.013, y - 0.036), (0.013, y - 0.036), (0.028, y - 0.180), (0, y - 0.222), (-0.028, y - 0.180)]
        for form in (blatt, knoten):
            umrandet(form, "krawatte", 3)
        mitte_frei = False
    if r.get("fliege"):
        f("fliege", r["fliege"])
        y = hals - 0.014
        for s in (-1, 1):
            umrandet([(0, y), (s * 0.058, y + 0.030), (s * 0.058, y - 0.030)], "fliege", 6)
        d.disc(0, y, 0.013, 0.015, "tusche", 8, n=10, rings=1)
    if r.get("halstuch"):
        f("halstuch", r["halstuch"])
        umrandet([(-0.090, hals + 0.010), (0.090, hals + 0.010), (0.014, hals - 0.110)], "halstuch", 5)
    if r.get("schal"):
        f("schal", r["schal"])
        umrandet([(-0.100, hals - 0.016), (0.100, hals - 0.016), (0.088, hals + 0.036), (-0.088, hals + 0.036)], "schal", 6)
        umrandet([(0.030, hals - 0.012), (0.082, hals - 0.012), (0.092, hals - 0.200), (0.036, hals - 0.200)], "schal", 4)
        for x in (0.050, 0.064, 0.078):
            d.strich([(x, hals - 0.170), (x, hals - 0.196)], lw * 0.4, "tusche", 6, spitz=1.0)
    if r.get("kette"):
        f("kette", r["kette"])
        d.strich(arc(0, hals + 0.010, 0.078, 0.120, 200, 340, 14), lw * 0.75, "kette", 6, spitz=1.0, druck=0.1)
        umrandet(ell(0, hals - 0.118, 0.020, 0.022, 12), "kette", 7, 0.5)
    n_knopf = int(r.get("knoepfe") or 0)
    if n_knopf:
        oben = hals - (0.060 if mitte_frei and not (kr or r.get("halstuch") or r.get("schal")) else 0.105)
        if r.get("jacke"):
            oben = hals - 0.075
        if r.get("hemd") or r.get("krawatte"):
            oben = hals - 0.285
        spalten = (-0.036, 0.036) if r.get("doppelreihe") else (0.0,)
        for i in range(n_knopf):
            for x in spalten:
                d.disc(x, oben - i * 0.062, 0.0115, 0.0120, "tusche", 3, n=12, rings=1)
    if r.get("zip"):
        d.strich([(0, hals - 0.010), (0, z0 + 0.09)], lw * 0.7, "tusche", 2, spitz=1.0)
        umrandet([(-0.010, hals - 0.060), (0.010, hals - 0.060), (0.008, hals - 0.095), (-0.008, hals - 0.095)], f("gold", "#C9CED8"), 3, 0.4)
    if r.get("schild"):
        f("schild", "#FFFFFF")
        x, y = 0.060, hals - 0.135
        umrandet([(x - 0.040, y + 0.020), (x + 0.040, y + 0.024), (x + 0.042, y - 0.018), (x - 0.038, y - 0.022)], "schild", 3, 0.6)
        d.strich([(x - 0.026, y + 0.006), (x + 0.028, y + 0.009)], lw * 0.42, "tusche", 5, spitz=1.0)
        d.strich([(x - 0.026, y - 0.008), (x + 0.012, y - 0.006)], lw * 0.42, "tusche", 5, spitz=1.0)
    if r.get("abzeichen"):
        f("abzeichen", r["abzeichen"])
        umrandet(ell(-0.062, hals - 0.125, 0.023, 0.023, 16), "abzeichen", 3, 0.6)
    if r.get("stern"):
        f("stern", r["stern"])
        x, y = -0.064, hals - 0.130
        form = [(x + (0.034 if i % 2 == 0 else 0.015) * math.sin(i * math.pi / 5), y + (0.034 if i % 2 == 0 else 0.015) * math.cos(i * math.pi / 5))
                for i in range(10)]
        umrandet(form, "stern", 3, 0.5)
    if r.get("tasche"):
        x, y = 0.062, hals - 0.205
        d.strich([(x - 0.036, y), (x + 0.036, y), (x + 0.032, y - 0.050), (x - 0.032, y - 0.050)], lw * 0.6, "tusche", 3, closed=True)
        if isinstance(r["tasche"], str):       # Einstecktuch
            f("tuch", r["tasche"])
            umrandet([(x - 0.022, y - 0.002), (x - 0.006, y + 0.026), (x + 0.006, y + 0.008), (x + 0.020, y + 0.024), (x + 0.024, y - 0.002)],
                     "tuch", 4, 0.45)
    if r.get("taschen"):
        zt = z0 + 0.30 * (z1 - z0)
        for s in (-1, 1):
            d.strich([(s * 0.050, zt), (s * 0.118, zt + 0.006)], lw * 0.65, "tusche", 3, spitz=0.8)
    if r.get("saum"):
        d.strich([(-0.9 * rb, z0 + 0.10), (0, z0 + 0.085), (0.9 * rb, z0 + 0.10)], lw * 0.6, "tusche", 3, spitz=0.9)
    teile = []
    if d.verts:
        ob = d.build(f"GEO_{cid}_kleidung", coll, m)
        parent_to_bone(ob, rig, "torso")
        teile.append(ob)
    if r.get("guertel"):
        z = z0 + 0.30 * (z1 - z0)
        rr = c2.radius_bei(prof, z) * (1.0 + staerke * 0.6) + 0.004
        v, fc = lathe_data([(0.0, z - 0.024), (rr, z - 0.024), (rr + 0.004, z), (rr, z + 0.024), (0.0, z + 0.024)], 36,
                           scale_y=S["tiefe"])
        g = mesh_object(f"GEO_{cid}_guertel", v, fc, coll, mats=[mats(r["guertel"])])
        c2.kontur(g, hull, S["kontur"] * 0.45, S["wackel"], seed=8.0)
        parent_to_bone(g, rig, "torso")
        v, fc = sphere_data(1.0, (0, -rr * S["tiefe"] - 0.006, z), 12, 8, scale=(0.030, 0.008, 0.024))
        sch = mesh_object(f"GEO_{cid}_schnalle", v, fc, coll, mats=[mats("#F2C230")])
        c2.kontur(sch, hull, S["kontur"] * 0.35, 0.0)
        parent_to_bone(sch, rig, "torso")
        teile += [g, sch]
    return teile


# --------------------------------------------------------------------------- Haare
def _dunkler(farbe, f=0.70):
    h = farbe.lstrip("#")
    return "#" + "".join(format(int(int(h[i:i + 2], 16) * f), "02X") for i in (0, 2, 4))


# Frisur -> (Schnittrichtung der Kappe, Hoehe, Wellentiefe, Anzahl Wellen); Masse als Anteil des Kopfradius.
# Die Haarlinie liegt hoeher als in v2, damit Brauen und Augen frei bleiben.
# Haarlinie je Frisur, in Grad vom Scheitelpunkt gemessen: vorn (Stirn), seitlich (Ohr), hinten (Nacken).
# welle/zacken/spitz: Strähnen an der Stirn; breite: wie weit die Strähnen um den Kopf reichen; scheitel: eine Seite
# hoeher; schraeg: Pony zur Seite gekaemmt; puff: Volumen (Anteil, Mitte theta, Mitte phi, Breite) in Grad.
HAARLINIE = {
    "wellig": dict(f=52, s=84, b=110, welle=12, zacken=5, spitz=False, breite=70, puff=(0.05, 20, 0, 40)),
    "scheitel": dict(f=50, s=86, b=110, welle=6, zacken=3, spitz=False, breite=75, scheitel=-6, schraeg=14, puff=(0.04, 25, -20, 35)),
    "kurz": dict(f=44, s=78, b=104, welle=7, zacken=7, spitz=True, breite=65, puff=(0.03, 15, 0, 40)),
    "pony": dict(f=57, s=88, b=112, welle=5, zacken=9, spitz=True, breite=75),
    "bob": dict(f=57, s=96, b=118, welle=5, zacken=9, spitz=True, breite=75, puff=(0.06, 95, 180, 60)),
    "dutt": dict(f=48, s=86, b=108, welle=4, zacken=2, spitz=False, breite=60),
    "lang": dict(f=48, s=90, b=114, welle=8, zacken=4, spitz=False, breite=60),
    "locken": dict(f=48, s=84, b=106),
    "pferdeschwanz": dict(f=48, s=86, b=106, welle=6, zacken=3, spitz=False, breite=60),
    "zoepfe": dict(f=52, s=88, b=108, welle=8, zacken=4, spitz=False, breite=60),
    "tolle": dict(f=42, s=80, b=104, welle=10, zacken=2, spitz=False, breite=55, schraeg=10, puff=(0.16, 22, -12, 26)),
}
HUT_LINIE = {"cowboyhut": 0.5, "schirmmuetze": 0.6, "schiebermuetze": 0.6, "zylinder": 0.75, "melone": 0.75,
             "helm": 0.8, "kochmuetze": 0.85}


def kappe3(name, coll, C, r, L, mat, seed, wackel, dicke=0.012, nphi=96, nth=16):
    """Haarkappe als duenne geschlossene Schale. Die Haarlinie ist eine Kurve um den Kopf (Stirn hoch, Nacken tief,
    Straehnen an der Stirn) statt eines geraden Schnitts. Die Schale haelt die Konturhuelle sauber und zieht an der
    Haarlinie eine gezeichnete Linie."""
    rad = math.radians
    tf, ts, tb = rad(L["f"]), rad(L["s"]), rad(L["b"])
    tm = ((tf + tb) / 2 + ts) / 2
    a1, a2 = (tf - tb) / 2, ((tf + tb) / 2 - ts) / 2
    br = rad(L.get("breite", 60))

    def tmax(phi):
        t = tm + a1 * math.cos(phi) + a2 * math.cos(2 * phi) + rad(L.get("scheitel", 0)) * math.sin(phi)
        if abs(phi) < br:
            w = math.cos(phi / br * math.pi / 2) ** 2
            if L.get("welle"):
                x = (phi + br) / (2 * br) * L.get("zacken", 3)
                fr = x - math.floor(x)
                tri = 1 - abs(2 * fr - 1) if L.get("spitz") else 0.5 - 0.5 * math.cos(2 * math.pi * fr)
                t += rad(L["welle"]) * w * tri
            t += rad(L.get("schraeg", 0)) * w * (phi / br)
        return min(t, rad(125))

    pf = L.get("puff")
    cv = Vector(C)

    def punkt(th, ph, rr):
        d = Vector((math.sin(th) * math.sin(ph), -math.sin(th) * math.cos(ph), math.cos(th)))
        k = 1.0 + 0.035 * wackel * noise.noise(d * 2.6 + Vector((seed, seed * 0.3, 1.0)))
        if pf:
            dph = (ph - rad(pf[2]) + math.pi) % (2 * math.pi) - math.pi
            k += pf[0] * math.exp(-((th - rad(pf[1])) ** 2 + dph ** 2) / rad(pf[3]) ** 2)
        return cv + d * rr * k

    phis = [2 * math.pi * i / nphi - math.pi for i in range(nphi)]
    verts, faces = [], []
    lagen = []
    for rr in (r, r - dicke):
        pol = len(verts)
        verts.append(tuple(punkt(0.0, 0.0, rr)))
        ringe = []
        for j in range(1, nth + 1):
            ring = []
            for ph in phis:
                ring.append(len(verts))
                verts.append(tuple(punkt(tmax(ph) * j / nth, ph, rr)))
            ringe.append(ring)
        lagen.append((pol, ringe))
    for li, (pol, ringe) in enumerate(lagen):
        innen = li == 1
        for i in range(nphi):
            k = (i + 1) % nphi
            f = (pol, ringe[0][i], ringe[0][k])
            faces.append(f[::-1] if innen else f)
            for j in range(nth - 1):
                q = (ringe[j][i], ringe[j + 1][i], ringe[j + 1][k], ringe[j][k])
                faces.append(q[::-1] if innen else q)
    aus, ein = lagen[0][1][-1], lagen[1][1][-1]
    for i in range(nphi):
        k = (i + 1) % nphi
        faces.append((aus[i], ein[i], ein[k], aus[k]))
    ob = mesh_object(name, verts, faces, coll, mats=[mat])
    ob["v3_innen_ab"] = 1 + nth * nphi          # ab hier liegen die Punkte der Innenschale
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def haare(cid, coll, rig, S, M, spec, hull, mats):
    """Frisuren: Haarkappe mit welliger Haarlinie, dazu je nach Typ Knoten, Locken, Zopf. Leicht unregelmaessig."""
    typ = spec["typ"]
    C, R = M["C"], S["R"]
    r = R + 0.017
    mat = mats(spec["farbe"])
    c = Vector(C)
    teile = []

    def kugel(name, mitte, radius, scale=(1, 1, 1)):
        v, f = sphere_data(radius, (C[0] + mitte[0] * R, C[1] + mitte[1] * R, C[2] + mitte[2] * R), 20, 12, scale=scale)
        teile.append(mesh_object(f"HR_{cid}_{name}", v, f, coll, mats=[mat]))

    if typ == "kranz":                         # Haarkranz: nur hinten und an den Seiten (gerader Schnitt wie in v2)
        teile.append(c2._kappe(f"HR_{cid}_haare", coll, C, r, (0, 1.0, 0.10), 0.34 * R, 0.0, mat, 2))
    else:
        teile.append(kappe3(f"HR_{cid}_haare", coll, C, r, HAARLINIE[typ], mat, 3.0 + len(cid), S["wackel"]))
    if typ == "bob":
        kugel("haare_bob", (0, 0.40, -0.30), 1.0, scale=(1.02 * R, 0.58 * R, 0.66 * R))
    elif typ == "lang":
        kugel("haare_lang", (0, 0.46, -0.42), 1.0, scale=(0.96 * R, 0.50 * R, 1.05 * R))
    elif typ == "dutt":
        kugel("dutt", (0, 0.30, 1.04), 0.40 * R)
    elif typ == "locken":
        for i, (x, y, zz, q) in enumerate(((-0.62, -0.30, 0.70, 0.30), (-0.22, -0.46, 0.88, 0.31), (0.24, -0.46, 0.86, 0.30),
                                           (0.64, -0.28, 0.68, 0.29), (-0.86, 0.10, 0.42, 0.28), (0.88, 0.12, 0.40, 0.28),
                                           (-0.40, 0.10, 1.00, 0.32), (0.38, 0.12, 1.00, 0.31), (0.0, 0.50, 0.84, 0.34),
                                           (-0.62, 0.62, 0.38, 0.30), (0.62, 0.62, 0.38, 0.30), (0.0, 0.92, 0.22, 0.32))):
            kugel(f"locke_{i + 1:02d}", (x, y, zz), q * R)
    elif typ == "kranz":
        for s in (-1, 1):
            kugel(f"schlaefe_{s + 2}", (s * 0.95, 0.08, 0.02), 0.24 * R, scale=(0.8, 1.0, 1.3))
    elif typ == "pferdeschwanz":
        kugel("zopf", (0, 1.08, 0.12), 1.0, scale=(0.26 * R, 0.30 * R, 0.62 * R))
    elif typ == "zoepfe":
        for s in (-1, 1):
            kugel(f"zopf_{s + 2}", (s * 1.04, 0.12, -0.48), 1.0, scale=(0.20 * R, 0.20 * R, 0.52 * R))
    for i, ob in enumerate(teile):
        c2.kontur(ob, hull, S["kontur"], S["wackel"], seed=3.1 + i)
        if ob.get("v3_innen_ab"):              # Linie an der Haarlinie so stark wie eine Zeichenlinie, nicht wie ein Band
            vg = ob.vertex_groups["kontur"]
            for v in ob.data.vertices[ob["v3_innen_ab"]:]:
                vg.add([v.index], 0.42, "REPLACE")
        parent_to_bone(ob, rig, "kopf_form")
    dunkel = mats(_dunkler(spec["farbe"]))
    for i, (p0, p1) in enumerate(()):
        v, f = c2._straehne(C, r * 1.045, p0, p1, 0.004)
        ln = mesh_object(f"HR_{cid}_straehne_{i + 1}", v, f, coll, mats=[dunkel])
        ln.visible_shadow = False
        ln["studio_kein_schatten"] = True
        parent_to_bone(ln, rig, "kopf_form")
        teile.append(ln)
    return teile


# --------------------------------------------------------------------------- Figur
def build(spec, parent_collection=None):
    var = spec["variante"]
    S = VARIANTEN[var]
    M = masse(S)
    cid, R = spec["id"], S["R"]
    seed = (int(fingerprint({"id": cid}), 16) % 1000) / 37.0
    coll = ensure_collection(f"CH_{cid}", parent_collection)

    def mats(farbe):
        name = f"MAT_f3_{_hx(farbe)}"
        return bpy.data.materials.get(name) or mat3.flach(name, farbe)

    tname = _hx(S["tusche"])
    ink = bpy.data.materials.get(f"MAT_tusche3_{tname}") or mat3.flach(f"MAT_tusche3_{tname}", S["tusche"])
    hull = bpy.data.materials.get(f"MAT_huelle3_{tname}") or mat3.huelle(f"MAT_huelle3_{tname}", S["tusche"])
    r = spec["rumpf"]
    typ = r.get("typ", "bohne")
    staerke = 0.085 * S["wackel"]

    # ---- Skelett (aus v2), dazu der Ankerknochen fuer das Gesicht
    rig = c2._rig(cid, coll, S, M)
    set_active(rig)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = rig.data.edit_bones
    b = eb.new("gesicht")
    C = M["C"]
    b.head, b.tail, b.use_deform = (C[0], C[1] - GESICHT_VOR * R, C[2]), (C[0], C[1] - GESICHT_VOR * R, C[2] + 0.06), False
    b.parent = eb["face"]
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.pose.bones["gesicht"].rotation_mode = "XYZ"
    teile = []

    # ---- Rumpf: leicht unregelmaessige Bohne, Hose und Streifen als Farbringe
    prof = c2.rumpf_profil(S, typ)
    v, f = lathe_data(prof, 44, scale_y=S["tiefe"])
    v = [(p[0] * beule(p[0], p[1], p[2], seed, staerke), p[1] * beule(p[0], p[1], p[2], seed, staerke), p[2]) for p in v]
    tm = [mats(r["farbe"])]
    z0, z1 = prof[0][1], prof[-1][1]
    zg = z0 + 0.34 * (z1 - z0)
    zg = max([b[1] for a, b in zip(prof[:-1], prof[1:]) if (a[1] + b[1]) / 2 < zg] or [zg])     # naechste Ringgrenze
    if r.get("hose"):
        tm.append(mats(r["hose"]))
    if r.get("streifen"):
        tm.append(mats(r["streifen"]))
    torso = mesh_object(f"GEO_{cid}_rumpf", v, f, coll, mats=tm)
    for p in torso.data.polygons:
        z = p.center.z
        if r.get("hose") and z < zg - 0.001:
            p.material_index = 1
        elif r.get("streifen") and int((z1 - z) / 0.058) % 2 == 1:
            p.material_index = len(tm) - 1
    c2.kontur(torso, hull, S["kontur"], S["wackel"], seed)
    parent_to_bone(torso, rig, "torso")
    teile.append(torso)
    if r.get("hose") and not r.get("guertel"):
        rr = c2.radius_bei(prof, zg) * (1.0 + staerke * 0.6) + 0.0035
        v, f = lathe_data([(0.0, zg - 0.007), (rr, zg - 0.007), (rr, zg + 0.007), (0.0, zg + 0.007)], 36, scale_y=S["tiefe"])
        bund = mesh_object(f"GEO_{cid}_bund", v, f, coll, mats=[ink])
        parent_to_bone(bund, rig, "torso")
        teile.append(bund)
    teile += kleidung(cid, coll, rig, S, prof, r, mats, ink, hull, seed, staerke)

    # ---- Kopf: gezeichnete Scheibe, dreht sich zur Kamera
    haut = spec.get("haut", S["haut"])
    kname = f"MAT_kopf3_{_hx(haut)}_{var}"
    kmat = bpy.data.materials.get(kname) or mat3.kopf(kname, haut, S["schatten"], S["schattenfarbe"], R)
    karte = gesicht3.kopf_blatt(R, S, seed, KOPF_VOR).build(f"GEO_{cid}_kopf", coll, {"haut": kmat, "tusche": ink})
    karte["v3_karte"] = True
    c = karte.constraints.new("COPY_TRANSFORMS")
    c.target, c.subtarget = rig, "kopf_form"
    c = karte.constraints.new("LOCKED_TRACK")
    c.name, c.track_axis, c.lock_axis = "K3_kamera_dreh", "TRACK_Z", "LOCK_Y"
    c = karte.constraints.new("DAMPED_TRACK")
    c.name, c.track_axis = "K3_kamera_neig", "TRACK_Z"
    teile.append(karte)
    v, f = sphere_data(R, C, 24, 14)
    sch = mesh_object(f"GEO_{cid}_kopf_schatten", v, f, coll, mats=[ink])
    sch.visible_camera = False
    sch["v3_nur_schatten"] = True
    parent_to_bone(sch, rig, "kopf_form")
    teile.append(sch)

    # ---- Arme, Beine, Haende, Fuesse
    schuh = r.get("schuhe") or spec.get("schuhe")
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr, hp, kn, an = [(s * M[k][0], M[k][1], M[k][2]) for k in
                                  ("schulter", "ellbogen", "handgelenk", "huefte", "knie", "knoechel")]
        teile.append(c2._limb(f"GEO_{cid}_arm.{side}", (sh, el, wr), S["arm_r"], rig, f"arm_upper.{side}", f"arm_lower.{side}", coll, ink))
        if typ != "gewand":
            teile.append(c2._limb(f"GEO_{cid}_bein.{side}", (hp, kn, an), S["bein_r"], rig, f"leg_upper.{side}", f"leg_lower.{side}", coll, ink))
        v, f = sphere_data(S["hand_r"], wr, 14, 9)
        hand = mesh_object(f"GEO_{cid}_hand.{side}", v, f, coll, mats=[ink])
        parent_to_bone(hand, rig, f"hand.{side}")
        fy = -0.032 if typ != "gewand" else -(S["rb"] * 1.18 * S["tiefe"] - 0.02)
        fr = S["bein_r"] * 2.5
        v, f = sphere_data(1.0, (an[0], an[1] + fy, 0.026), 16, 10, scale=(fr, fr * 1.9, 0.026))
        foot = mesh_object(f"GEO_{cid}_fuss.{side}", v, f, coll, mats=[mats(schuh) if schuh else ink])
        if schuh:
            c2.kontur(foot, hull, S["kontur"] * 0.55, 0.2, seed=2.0)
        parent_to_bone(foot, rig, f"foot.{side}")
        teile += [hand, foot]

    if spec.get("haare"):
        teile += haare(cid, coll, rig, S, M, spec["haare"], hull, mats)
    if spec.get("hut"):
        hutteile = c2.hut(cid, coll, rig, S, M, spec["hut"], hull, lambda art, farbe: mats(farbe))
        for ob in hutteile:
            mod = ob.modifiers.get("MOD_kontur")
            if mod:
                mod.thickness *= HUT_LINIE.get(spec["hut"]["typ"], 0.8)
        teile += hutteile

    # ---- Gesicht
    g = spec.get("gesicht") or {}
    haarfarbe = g.get("bartfarbe") or (spec.get("haare") or {}).get("farbe", "#3A2A22")
    gm = {key: mat3.maske(f"MAT_{cid}_g_{key}", farbe, karte, 0.955 * R, KOPF_VOR) for key, farbe in
          (("tusche", S["tusche"]), ("weiss", "#FFFFFF"), ("mund_innen", "#5A1420"), ("zunge", "#C0505F"),
           ("tropfen", "#9AD4F5"), ("wange", "#F6B8C2"), ("haar", haarfarbe))}
    # Gesicht liegt vor den Haaren: Haare verdecken es nie (wie in den Referenzen), die Maske haelt es im Kopfumriss.
    teile += gesicht3.build_face(cid, rig, coll, S, gm, karte, g, seed, KOPF_VOR, tiefe=1.07 * (R + 0.017) + 0.012)
    rig["v3_ruheauge"] = spec.get("ruheauge", S["auge"])
    setze_gesicht(rig, stimmung=spec.get("start_gesicht", "neutral"))

    # ---- Requisiten
    wr = M["handgelenk"]
    if spec.get("requisit") == "stock":
        v, f, _ = tube_data([(-wr[0] - 0.01, wr[1] - 0.03, wr[2] + 0.06), (-wr[0] - 0.03, wr[1] - 0.10, 0.01)], 0.011, sides=10)
        st = mesh_object(f"ACC_{cid}_stock", v, f, coll, mats=[mats("#8A5A2B")])
        c2.kontur(st, hull, S["kontur"] * 0.40, 0.2)
        parent_to_bone(st, rig, "hand.R")
        teile.append(st)
    elif spec.get("requisit") == "becher":
        z = wr[2] - 0.01
        v, f = lathe_data([(0, z - 0.05), (0.030, z - 0.05), (0.038, z + 0.05), (0, z + 0.05)], 20, center=(wr[0] + 0.01, wr[1] - 0.045))
        be = mesh_object(f"ACC_{cid}_becher", v, f, coll, mats=[mats("#FFFFFF")])
        c2.kontur(be, hull, S["kontur"] * 0.40, 0.2)
        parent_to_bone(be, rig, "hand.L")
        teile.append(be)
    elif spec.get("requisit") == "koffer":
        x, y, z = -wr[0] - 0.005, wr[1] - 0.01, wr[2] - 0.115
        w, h, t = 0.105, 0.075, 0.030
        v = [(x + a * t, y + b * w, z + c * h) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        ko = mesh_object(f"ACC_{cid}_koffer", v, f, coll, smooth=False, mats=[mats("#7A4A26")])
        c2.kontur(ko, hull, S["kontur"] * 0.45, 0.0)
        parent_to_bone(ko, rig, "hand.R")
        teile.append(ko)

    xs = [p[0] for p in prof]
    soll = {"hoehe": M["hoehe"], "kopf_durchmesser": 2 * R, "rumpf_hoehe": prof[-1][1] - prof[0][1],
            "rumpf_breite": 2 * max(xs), "kopf_anteil": 2 * R * S["kopf_sz"] / M["hoehe"]}
    rig["studio_figur"], rig["studio_spec"] = cid, json.dumps(spec, sort_keys=True, ensure_ascii=False)
    rig["studio_pruefwert"], rig["studio_soll"] = fingerprint(spec), json.dumps(soll)
    rig["v3_variante"] = var
    rig["v2_masse"] = json.dumps({**M, "arm": S["arm"], "rb": S["rb"], "hueft_z": S["hueft_z"], "tiefe": S["tiefe"]})
    coll["studio_figur"] = cid
    for ob in teile:
        ob["studio_figur"] = cid
    return {"collection": coll, "rig": rig, "teile": teile, "spec": spec, "stil": S, "masse": M, "karte": karte}


def setze_gesicht(rig, frame=None, stimmung=None, **kw):
    """Wie gesicht3.set_face, setzt aber fuer das Ruheauge die Augenform der Stilvariante ein (Halblid oder Punkt)."""
    if stimmung and "augen" not in kw:
        a = gesicht3.STIMMUNG[stimmung][0]
        if a == "lid" and rig.get("v3_ruheauge", "lid") != "lid":
            kw["augen"] = rig["v3_ruheauge"]
    gesicht3.set_face(rig, frame=frame, stimmung=stimmung, **kw)


def zur_kamera(cam):
    """Alle gezeichneten Koepfe der Datei auf diese Kamera ausrichten. Nach dem Aufstellen der Figuren aufrufen."""
    n = 0
    for ob in bpy.data.objects:
        for c in ob.constraints:
            if c.name.startswith("K3_kamera"):
                c.target = cam
                n += 1
        if ob.get("v3_blickpruefung") and ob.animation_data:
            for fc in ob.animation_data.drivers:
                for var in fc.driver.variables:
                    if var.type == "LOC_DIFF":
                        var.targets[0].id = cam
    return n
