"""figur_rc.koerper - Baukasten-Figur im Look der sechs Original-Videos. Braucht bpy.

    from studio.figur_rc import koerper
    fig = koerper.bauen(spec)            # spec: dict (siehe FIGUR_STANDARD und figuren.py)
    fig.setze(ort=(0, 0), blick=0)       # auf die Buehne stellen (Weltposition, Blickrichtung in Grad)
    fig.mimik("grinsen", frame=1)        # Gesichtsausdruck (harter Wechsel)
    fig.blick(yaw=20, pitch=0)           # Gesicht dreht sich ueber den Kopf
    fig.hand("L", "faust")               # Handform
    fig.halte("R", revolver_dict)        # Gegenstand wirklich greifen

Proportionen wie im Original: sehr grosser runder Kopf, kleiner Rumpfblock, duenne sehr lange schwarze Beine, Strichaermchen.
Alle Masse in Metern, Figur blickt nach -y, steht auf z = 0.
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import (add_outline, ensure_collection, lathe_data, mesh_object, parent_to_bone, set_interpolation,
                        sphere_data, tube_data)
from . import hand as handlib
from . import material as mt
from . import mimik as mimiklib
from .flaeche import Flaeche, ellipsoid, rumpf_radius, superellipsoid

FIGUR_STANDARD = dict(
    id="figur", name="Figur",
    kopf_r=0.26, kopf_x=1.00, kopf_z=1.03, kopf_tiefe=0.95,       # Kopf: Radius und Streckung
    haut="#FFFAF0",
    rumpf_h=0.46, rumpf_rb=0.185, rumpf_rt=0.165, rumpf_tiefe=0.85, rumpf_farbe="#D8362B",
    bein=1.00, bein_r=0.012, bein_farbe="tusche", fuss_laenge=0.11,
    arm_laenge=0.50, arm_r=0.0095, schulter_x=0.175, hueft_x=0.085,
    hand=dict(stil="haut", farbe=None, groesse=0.78),
    face=dict(augen_x=0.34, augen_y=0.10, augen_r=0.185, brauen_y=0.40, mund_y=-0.46),
    fest=[],                      # dauerhafte Gesichtsmerkmale (Schnurrbart, Stoppeln, Narbe ...)
    haare=None,                   # None | dict(typ="kappe", farbe=...)
    hut=None,                     # None | dict(typ="cowboy", farbe=..., band=..., kippen=(0, 0))
    kleidung=[],                  # Liste von Einzelteilen, siehe KLEIDUNG unten
    mimik=list(mimiklib.MIMIK.keys()),
    start_mimik="ruhe",
)


class Figur:
    pass


# ======================================================================== Skelett
def _rig(F, coll):
    cid = F["id"]
    H = F["bein"]
    z1 = H - 0.03 + F["rumpf_h"]
    arm = bpy.data.armatures.new(f"RIG_{cid}")
    rig = bpy.data.objects.new(f"RIG_{cid}", arm)
    coll.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones

    def bone(name, head, tail, parent=None, connect=False, roll_vec=None):
        b = eb.new(name)
        b.head, b.tail = Vector(head), Vector(tail)
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        if roll_vec:
            b.align_roll(roll_vec)
        return b

    hc = (0, 0, z1 + F["kopf_r"] * 0.80)
    bone("root", (0, 0, 0), (0, 0, 0.2))
    bone("hips", (0, 0, H), (0, 0, H + 0.1), "root")
    bone("torso", (0, 0, H - 0.03), (0, 0, z1), "hips")
    bone("head", (0, 0, z1 - 0.05), (0, 0, z1 + 0.25), "torso")
    bone("face", hc, (hc[0], hc[1], hc[2] + 0.12), "head")
    sx, hx = F["schulter_x"], F["hueft_x"]
    zs = z1 - 0.10
    L = F["arm_laenge"]
    for s, side in ((1, "L"), (-1, "R")):
        sh = (s * sx, 0.0, zs)
        el = (s * (sx + 0.035), 0.030, zs - L * 0.50)
        wr = (s * (sx + 0.050), -0.010, zs - L)
        hp = (s * hx, 0, H - 0.01)
        kn = (s * hx, -0.012, 0.5 * H)
        an = (s * hx, 0, 0.03)
        bone(f"arm_upper.{side}", sh, el, "torso")
        bone(f"arm_lower.{side}", el, wr, f"arm_upper.{side}", True)
        bone(f"hand.{side}", wr, (wr[0], wr[1], wr[2] - 0.05), f"arm_lower.{side}", True, (0, -1, 0))
        bone(f"leg_upper.{side}", hp, kn, "hips")
        bone(f"leg_lower.{side}", kn, an, f"leg_upper.{side}", True)
        bone(f"ik_hand.{side}", wr, (wr[0], wr[1], wr[2] - 0.08), "torso", False, (0, -1, 0))
        bone(f"ik_foot.{side}", an, (an[0], an[1], an[2] + 0.08), "root")
        bone(f"foot.{side}", an, (an[0], an[1] - 0.05, an[2]), f"ik_foot.{side}")
        bone(f"pol_knie.{side}", (s * hx, -1.2, 0.5 * H), (s * hx, -1.3, 0.5 * H), "root")
        bone(f"pol_ellbogen.{side}", (s * 0.9, 0.9, zs - L * 0.5), (s * 0.9, 1.0, zs - L * 0.5), "torso")
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
    for side in ("L", "R"):
        for lower, tgt, pol in ((f"arm_lower.{side}", f"ik_hand.{side}", f"pol_ellbogen.{side}"),
                                (f"leg_lower.{side}", f"ik_foot.{side}", f"pol_knie.{side}")):
            c = rig.pose.bones[lower].constraints.new("IK")
            c.name = "IK"
            c.target, c.subtarget, c.chain_count = rig, tgt, 2
            c.pole_target, c.pole_subtarget = rig, pol
        cr = rig.pose.bones[f"hand.{side}"].constraints.new("COPY_ROTATION")
        cr.name = "CR_hand"
        cr.target, cr.subtarget = rig, f"ik_hand.{side}"
    rig.show_in_front = True
    return rig


def _pol_kalibrieren(rig, F):
    """Kniee nach vorn, Ellbogen nach hinten-aussen: besten Polwinkel suchen."""
    bpy.context.view_layer.update()
    H = F["bein"]
    for side in ("L", "R"):
        for lower, soll in ((f"leg_lower.{side}", None), (f"arm_lower.{side}", None)):
            pb = rig.pose.bones[lower]
            con = pb.constraints["IK"]
            rest = rig.data.bones[lower].head_local.copy()
            best = None
            for ang in (0, 90, 180, -90):
                con.pole_angle = math.radians(ang)
                bpy.context.view_layer.update()
                d = (pb.head - rest).length
                if best is None or d < best[0]:
                    best = (d, ang)
            con.pole_angle = math.radians(best[1])
    bpy.context.view_layer.update()


# ======================================================================== Geometrie
def _stab(coll, rig, name, p0, p1, r, mat, bone, kugel_ende=True, kugel_start=False):
    v, f, _ = tube_data([p0, p1], r, sides=8)
    v, f = list(v), list(f)
    for flag, p in ((kugel_ende, p1), (kugel_start, p0)):
        if flag:
            sv, sf = sphere_data(r, p, 10, 6)
            o = len(v)
            v += list(sv)
            f += [tuple(i + o for i in fc) for fc in sf]
    ob = mesh_object(name, v, f, coll, mats=[mat])
    parent_to_bone(ob, rig, bone)
    return ob


def bauen(spec, sammlung=None):
    F = dict(FIGUR_STANDARD)
    for k, v in spec.items():
        if isinstance(v, dict) and isinstance(F.get(k), dict):
            F[k] = {**F[k], **v}
        else:
            F[k] = v
    cid = F["id"]
    coll = sammlung or ensure_collection(f"RC_{cid}")
    ink = mt.tusche()
    skin = mt.farbe(F["haut"], "toon", haut=True)
    fig = Figur()
    fig.F, fig.id, fig.coll, fig.teile = F, cid, coll, []
    R = fig.kopf_r = F["kopf_r"]
    H = fig.bein = F["bein"]
    fig.z0 = H - 0.03
    fig.rumpf_h = F["rumpf_h"]
    fig.z1 = fig.z0 + fig.rumpf_h
    fig.rb, fig.rt = F["rumpf_rb"], F["rumpf_rt"]
    fig.rumpf_mitte_z = (fig.z0 + fig.z1) / 2
    fig.kopf_z, fig.kopf_x = F["kopf_z"], F["kopf_x"]
    fig.kopf_mitte = (0.0, 0.0, fig.z1 + R * 0.80)
    fig.mund_y = F["face"]["mund_y"]
    fig.rig = rig = _rig(F, coll)
    rig["figur_id"] = cid
    kx, kz, ky = F["kopf_x"], F["kopf_z"], F["kopf_tiefe"]
    hc = fig.kopf_mitte

    # --- Kopf
    v, f = sphere_data(R, hc, 48, 24, scale=(kx, ky, kz))
    kopf = mesh_object(f"GEO_{cid}_kopf", v, f, coll, mats=[skin])
    add_outline(kopf, ink, 0.0125)
    from . import haut as hautlib
    form_s = None
    _org = hautlib.an(F.get("kopf_organisch"), "kopfform")          # RC-Haut: leicht unregelmaessiger Kopf (Zahl = Staerke)
    if _org:
        form_s = hautlib.kopf_verformen(fig, kopf, v, 1.0 if _org is True else float(_org))
    parent_to_bone(kopf, rig, "head")
    fig.teile.append(kopf)

    # --- Rumpf (Superellipsoid, Tiefe zusammengedrueckt)
    n = 22
    prof = [(0.0, fig.z0)] + [(rumpf_radius(fig.z0 + (fig.z1 - fig.z0) * i / n, fig.z0, fig.z1, fig.rb, fig.rt), fig.z0 + (fig.z1 - fig.z0) * i / n)
                              for i in range(1, n)] + [(0.0, fig.z1)]
    v, f = lathe_data(prof, segments=40, scale_y=F["rumpf_tiefe"])
    rumpf = mesh_object(f"GEO_{cid}_rumpf", v, f, coll, mats=[mt.farbe(F["rumpf_farbe"])])
    add_outline(rumpf, ink, 0.0135)
    parent_to_bone(rumpf, rig, "torso")
    fig.teile.append(rumpf)
    fig.rumpf = rumpf

    # --- Beine, Fuesse, Arme
    legmat = mt.farbe(F["bein_farbe"]) if F["bein_farbe"] != "tusche" else ink
    sx, hx = F["schulter_x"], F["hueft_x"]
    z_sh = fig.z1 - 0.10
    L = F["arm_laenge"]
    for s, side in ((1, "L"), (-1, "R")):
        hp, kn, an = (s * hx, 0, H - 0.01), (s * hx, -0.012, 0.5 * H), (s * hx, 0, 0.03)
        fig.teile.append(_stab(coll, rig, f"GEO_{cid}_oberschenkel.{side}", hp, kn, F["bein_r"], legmat, f"leg_upper.{side}", True, False))
        fig.teile.append(_stab(coll, rig, f"GEO_{cid}_unterschenkel.{side}", kn, an, F["bein_r"], legmat, f"leg_lower.{side}", True, False))
        fl = F["fuss_laenge"]
        fig.teile.append(_stab(coll, rig, f"GEO_{cid}_fuss.{side}", (an[0], 0.0, 0.03), (an[0], -fl, 0.03), F["bein_r"] * 1.05, legmat, f"foot.{side}", True, False))
        sh = (s * sx, 0.0, z_sh)
        el = (s * (sx + 0.035), 0.030, z_sh - L * 0.50)
        wr = (s * (sx + 0.050), -0.010, z_sh - L)
        fig.teile.append(_stab(coll, rig, f"GEO_{cid}_oberarm.{side}", sh, el, F["arm_r"], ink, f"arm_upper.{side}", True, True))
        fig.teile.append(_stab(coll, rig, f"GEO_{cid}_unterarm.{side}", el, wr, F["arm_r"], ink, f"arm_lower.{side}", True, False))
        hd = F["hand"]
        fig.teile += handlib.bauen(fig, side, wr, hd["groesse"], hd["stil"], hd["farbe"] or F["haut"])
    _pol_kalibrieren(rig, F)

    # --- Gesicht
    _ell = ellipsoid(hc[0], hc[1], hc[2], R * kx, R * ky, R * kz)
    if form_s is not None:
        _fs = form_s
        _ell0 = _ell
        _ell = lambda u, v_: hautlib.verformen(_ell0(u, v_), hc, R, kx, kz, _fs)   # Gesicht folgt der organischen Kopfform
    kopf_flaeche = lambda: Flaeche(_ell)
    fig.kopf_flaeche = kopf_flaeche
    fp = F["face"]
    ob_fest = None
    fl = kopf_flaeche()
    mimiklib.fest(fl, F["fest"], R, fp, F.get("bart_farbe", "#2A2018"))
    if fl.verts:
        ob_fest = fl.bauen(f"FC_{cid}_fest", coll)
        parent_to_bone(ob_fest, rig, "face")
        fig.teile.append(ob_fest)
    pb = rig.pose.bones["face"]
    namen = list(F["mimik"])
    pb["mimik"] = namen.index(F["start_mimik"])
    fig.mimik_namen = namen
    fig.mimik_obj = {}
    for idx, name in enumerate(namen):
        fl = kopf_flaeche()
        mimiklib.zeichnen(fl, name, R, fp)
        ob = fl.bauen(f"FC_{cid}_{name}", coll)
        parent_to_bone(ob, rig, "face")
        for prop in ("hide_render", "hide_viewport"):
            fc = ob.driver_add(prop)
            d = fc.driver
            d.type = "SCRIPTED"
            var = d.variables.new()
            var.name, var.type = "v", "SINGLE_PROP"
            var.targets[0].id = rig
            var.targets[0].data_path = 'pose.bones["face"]["mimik"]'
            d.expression = f"v != {idx}"
        fig.mimik_obj[name] = ob
        fig.teile.append(ob)

    # --- Haare / Hut / Kleidung
    _methoden(fig)
    from . import kleidung as kl
    kl.anwenden(fig, F["kleidung"])
    if F.get("haare"):
        kl.haare(fig, F["haare"])
    for z in F.get("zubehoer", []):
        from . import requisit as rq
        getattr(rq, z if isinstance(z, str) else z[0])(fig, *([] if isinstance(z, str) else z[1:]))
    h = F.get("hut")
    if h:
        from . import requisit, kopf
        if h.get("typ") in kopf.TYPEN:
            kopf.hut(fig, h["typ"], h.get("farbe", "#C8362B"), h.get("band", "#F4F1EA"), h.get("kippen", (0, 0)))
        else:
            requisit.hut(fig, h.get("typ", "cowboy"), h.get("farbe", "#F2E7C8"), h.get("band", "#6B4A2A"), h.get("kippen", (0, 0)),
                         h.get("hoehe", 0.72))
    for ob in fig.teile:
        ob["studio_figur"] = cid
    from . import licht as _l
    _l.haut_anpassen()
    if hautlib.an(F.get("rc_haut"), "shading"):
        hautlib.auf_figur(fig)                                   # RC-Haut: Verlauf, Kugelschatten, Wangen, Korn
        hautlib.preset_setzen()
    return fig


# ======================================================================== Bedienung
def _methoden(fig):
    rig = fig.rig
    cid = fig.id

    def rumpf_flaeche():
        return Flaeche(superellipsoid(0.0, 0.0, fig.z0, fig.z1, fig.rb, fig.rt, fig.F["rumpf_tiefe"]), eps=fig.F.get("kleid_eps", 0.0030))
    fig.rumpf_flaeche = rumpf_flaeche

    def setze(ort=(0.0, 0.0), blick=0.0, z=0.0, frame=None):
        """Figur platzieren. blick: 0 = schaut zur Kamera (-Y), 90 = nach rechts (+X). Die Figur blickt nach -y."""
        rig.location = (ort[0], ort[1], z)
        rig.rotation_euler = (0, 0, math.radians(blick))
        if frame is not None:
            rig.keyframe_insert("location", frame=frame)
            rig.keyframe_insert("rotation_euler", frame=frame)
    fig.setze = setze

    def mimik(name, frame=None):
        pb = rig.pose.bones["face"]
        pb["mimik"] = fig.mimik_namen.index(name)
        if frame is not None:
            pb.keyframe_insert('["mimik"]', frame=frame)
            set_interpolation(rig, "CONSTANT", path_contains='["mimik"]')
        hautlib_.ausdruck_setzen(fig, name, frame)          # Kopfform minimal je Ausdruck
    from . import haut as hautlib_
    fig.mimik = mimik

    def blick(yaw=0.0, pitch=0.0, frame=None):
        """Gesicht dreht sich ueber den Kopf: yaw Grad nach rechts (+), pitch nach oben (+)."""
        pb = rig.pose.bones["face"]
        pb.rotation_euler = (math.radians(pitch), 0.0, math.radians(-yaw))
        if frame is not None:
            pb.keyframe_insert("rotation_euler", frame=frame)
    fig.blick = blick

    def hand(seite, form, frame=None):
        handlib.pose(fig, seite, form, frame)
    fig.hand = hand

    def hand_farbe(seite, hexcol=None):
        """Handschuh anziehen (hexcol) oder ausziehen (None = Hautfarbe)."""
        handlib.farbe_setzen(fig, seite, hexcol or fig.F["haut"], haut=hexcol is None)
    fig.hand_farbe = hand_farbe

    def halte(seite, gegenstand, frame=None):
        """Gegenstand in die Hand legen, Finger schliessen. Gibt Messwert 'abstand_max' (m) zurueck."""
        g = gegenstand["griff"]
        hs = fig.F["hand"]["groesse"]
        sol = handlib.greifen(fig, seite, g["radius"], frame, hs)
        cy, cz = sol["mitte"]
        A, B = Vector(g["achse"]).normalized(), Vector(g["lauf"]).normalized()
        C3 = A.cross(B)
        Q = Matrix(((A.x, B.x, C3.x), (A.y, B.y, C3.y), (A.z, B.z, C3.z)))   # Spalten = Achsen A, B, A x B im Gegenstandsraum
        Rm = Q.transposed()                                              # Gegenstand -> (X, Y, Z) des Handraums
        if seite == "R":                                                 # Spiegel: Daumen innen
            Rm = Matrix.Diagonal((-1, 1, 1)).to_3x3() @ Rm
        M = Matrix.Translation((0, cy, cz)) @ Rm.to_4x4() @ Matrix.Translation(-Vector(g["mitte"]))
        handlib.an_knochen(gegenstand["wurzel"], rig, f"hand.{seite}", M)
        for o in gegenstand["objekte"]:
            if o is not gegenstand["wurzel"]:
                o.parent = gegenstand["wurzel"]
        gegenstand["seite"] = seite
        return sol["abstand_max"]
    fig.halte = halte

    def hand_ziel(seite, weltpos, finger=None, handflaeche=None, frame=None):
        """Handziel (IK) auf Weltposition; finger = Richtung der Finger (Welt), handflaeche = Normale der Handflaeche (Welt)."""
        _bone_welt(rig, f"ik_hand.{seite}", weltpos, frame, finger, handflaeche)
    fig.hand_ziel = hand_ziel
    fig.fuss_ziel = lambda seite, weltpos, frame=None: _bone_welt(rig, f"ik_foot.{seite}", weltpos, frame)
    fig.leg_laenge = fig.bein - 0.03


def _bone_welt(rig, bone, weltpos, frame=None, finger=None, handflaeche=None):
    pb = rig.pose.bones[bone]
    inv = rig.matrix_world.inverted()
    M = pb.matrix.copy()
    if finger is not None:
        Y = (inv.to_3x3() @ Vector(finger)).normalized()
        Z0 = (inv.to_3x3() @ Vector(handflaeche or (0, -1, 0)))
        Z = (Z0 - Y * Z0.dot(Y)).normalized()
        X = Y.cross(Z)
        M = Matrix(((X.x, Y.x, Z.x, 0), (X.y, Y.y, Z.y, 0), (X.z, Y.z, Z.z, 0), (0, 0, 0, 1)))
    M.translation = inv @ Vector(weltpos)
    pb.matrix = M
    bpy.context.view_layer.update()
    if frame is not None:
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_euler", frame=frame)
