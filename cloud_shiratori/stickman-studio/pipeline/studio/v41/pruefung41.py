"""Pruefungen Version 4.1 (Bild fuer Bild, in der fertigen Szene). Braucht bpy.

Ergaenzt die Pruefungen aus V4 um das, was Ali fuer 4.1 verlangt:
- Figuren: Gesicht vollstaendig (Formen von 4.1), genau eine Handform je Hand sichtbar.
- Bewegung: Fuesse fest und am Boden (Flugphasen ausgenommen), keine Ueberstreckung, keine Rucke an Kopf, Becken und
  Haenden (Einzelbild-Spruenge), Kopfgroesse und Rumpflaenge konstant (Proportionen).
- Haende: Hand nicht hochkant zur Kamera (Umriss lesbar), gehaltene Gegenstaende liegen am Griffpunkt der Hand.
- Ueberdeckung: kein Kopf verdeckt das Gesicht einer anderen Figur; die sprechende Figur ist waehrend ihres Satzes
  im Bild und ihr Gesicht sichtbar.
"""
import json
import math

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from . import gesicht41, hand41


def _bereiche(frames):
    if not frames:
        return ""
    out, a0 = [], frames[0]
    for p, q in zip(frames, frames[1:] + [None]):
        if q != p + 1:
            out.append(f"{a0}-{p}" if p > a0 else str(a0))
            a0 = q
    return ", ".join(out[:6]) + (" ..." if len(out) > 6 else "")


def pruefe_figuren41(rep, rigs, specs_dir=None):
    deps = bpy.context.evaluated_depsgraph_get()
    for rig in rigs:
        cid = rig["studio_figur"]
        ok = True
        if specs_dir is not None:
            lib = specs_dir / f"{cid}.json"
            from ..v3.figur3 import fingerprint
            if lib.is_file() and fingerprint(json.loads(lib.read_text(encoding="utf-8"))) != rig["studio_pruefwert"]:
                rep.add("Figuren 4.1", "FEHLER", "weicht von der Figurenbibliothek ab", rig.name)
                ok = False
        teile = [o for o in bpy.data.objects if o.get("studio_figur") == cid]
        for merkmal, n, soll in (("augen", len(gesicht41.AUGEN), 1), ("pupillen", len(gesicht41.AUGEN), 1),
                                 ("brauen", 2 * len(gesicht41.BRAUEN), 2), ("mund", len(gesicht41.MUND), 1)):
            objs = [o for o in teile if o.get("v3_merkmal") == merkmal]
            sicht = [o for o in objs if not o.evaluated_get(deps).hide_render]
            if len(objs) != n or len(sicht) != soll:
                rep.add("Figuren 4.1", "FEHLER", f"Gesicht '{merkmal}': {len(objs)} Teile, {len(sicht)} sichtbar (soll {soll})", rig.name)
                ok = False
        for side in "LR":
            haende = [o for o in teile if o.get("v41_hand") == side]
            if len(haende) != len(hand41.HANDFORMEN) or len([o for o in haende if not o.evaluated_get(deps).hide_render]) != 1:
                rep.add("Figuren 4.1", "FEHLER", f"Hand {side}: nicht genau eine von {len(hand41.HANDFORMEN)} Formen sichtbar", rig.name)
                ok = False
        if ok:
            rep.ok("Figuren 4.1", f"{cid}: Gesicht vollstaendig (je Merkmal genau eine Form), je Hand genau eine Handform")


def _spruenge(pos, schwelle):
    d = [0.0] + [(pos[i] - pos[i - 1]).length for i in range(1, len(pos))]
    return [i for i in range(1, len(d) - 1) if d[i] > schwelle and d[i] > 3 * max(d[i - 1], d[i + 1], 0.001)]


def pruefe_bewegung41(rep, scene, darsteller):
    for d in darsteller:
        rig, pb = d.rig, d.rig.pose.bones
        bein = pb["leg_upper.L"].length + pb["leg_lower.L"].length
        arm = pb["arm_upper.L"].length + pb["arm_lower.L"].length
        karte = bpy.data.objects[f"GEO_{d.cid}_kopf"]
        rutsch, kontakt, schwebt, ueber_b, ueber_a, dreh, groesse, laenge = [], 0, [], [], [], [], [], []
        boden0, prev, skala0, rumpf0 = None, {}, None, None
        spur = {"Kopf": [], "Becken": [], "Hand links": [], "Hand rechts": []}
        for f in range(scene.frame_start, scene.frame_end + 1):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            re = rig.evaluated_get(deps)
            mw = re.matrix_world
            cur = {"kopf": (mw @ re.pose.bones["head"].matrix).to_quaternion()}
            spur["Kopf"].append(mw @ re.pose.bones["head"].tail)
            spur["Becken"].append(mw @ re.pose.bones["hips"].head)
            spur["Hand links"].append(mw @ re.pose.bones["hand.L"].head)
            spur["Hand rechts"].append(mw @ re.pose.bones["hand.R"].head)
            for side in "LR":
                cur[side] = mw @ re.pose.bones[f"foot.{side}"].head
                steht = d._zug_bei(side, f) is None and d._zug_bei(side, f - 1) is None
                if steht:
                    boden0 = boden0 if boden0 is not None else cur[side].z
                    if side in prev:
                        kontakt += 1
                        if (cur[side].xy - prev[side].xy).length > 0.004:
                            rutsch.append(f)
                    if abs(cur[side].z - boden0) > 0.012:
                        schwebt.append(f)
                if (mw @ re.pose.bones[f"ik_foot.{side}"].head - mw @ re.pose.bones[f"leg_upper.{side}"].head).length > bein * 1.03:
                    ueber_b.append(f)
                if (mw @ re.pose.bones[f"ik_hand.{side}"].head - mw @ re.pose.bones[f"arm_upper.{side}"].head).length > arm * 1.03:
                    ueber_a.append(f)
            if "kopf" in prev and math.degrees(prev["kopf"].rotation_difference(cur["kopf"]).angle) > 50:
                dreh.append(f)
            sk = karte.evaluated_get(deps).matrix_world.to_scale()
            skala0 = skala0 if skala0 is not None else sk.copy()
            if abs(sk.x / skala0.x - 1) > 0.01 or abs(sk.z / skala0.z - 1) > 0.01:
                groesse.append(f)
            rl = (mw @ re.pose.bones["head"].head - mw @ re.pose.bones["hips"].head).length
            rumpf0 = rumpf0 if rumpf0 is not None else rl
            if abs(rl / rumpf0 - 1) > 0.01:
                laenge.append(f)
            prev = cur
        probleme = []
        if len(rutsch) > 0.02 * max(1, kontakt):
            probleme.append((rutsch, f"Fuss rutscht ({len(rutsch)} von {kontakt} Standbildern)"))
        probleme += [(schwebt, "stehender Fuss nicht auf dem Boden"), (ueber_b, "Bein ueberstreckt (mehr als 3 %)"),
                     (ueber_a, "Arm ueberstreckt (mehr als 3 %)"), (dreh, "Kopf dreht mehr als 50 Grad in einem Bild"),
                     (groesse, "Kopfgroesse aendert sich"), (laenge, "Rumpflaenge aendert sich (Proportion)")]
        for teil, pos in spur.items():
            schwelle = 0.006 if teil in ("Kopf", "Becken") else 0.010
            probleme.append(([scene.frame_start + i for i in _spruenge(pos, schwelle)], f"{teil} springt in einem einzelnen Bild (Ruck)"))
        schlecht = [(lst, text) for lst, text in probleme if lst]
        for lst, text in schlecht:
            rep.add("Bewegung 4.1", "WARNUNG", f"{text}: {len(lst)} Bild(er) ({_bereiche(lst)})", rig.name, lst[0])
        if not schlecht:
            rep.ok("Bewegung 4.1", f"{d.cid}: {kontakt} Standbilder ohne Rutschen, keine Ueberstreckung, keine Rucke an Kopf, "
                                   f"Becken und Haenden, Kopfgroesse und Rumpflaenge konstant")


def pruefe_haende41(rep, scene, cam, darsteller, requisiten, uebergang=6):
    """Hand lesbar (nicht hochkant zur Kamera) und gehaltene Gegenstaende am Griffpunkt."""
    hochkant = {d.cid: [] for d in darsteller}
    lose = {r.ob.name: [] for r in requisiten}
    hand_obs = {d.cid: [o for o in bpy.data.objects if o.get("studio_figur") == d.cid and o.get("v41_hand")] for d in darsteller}
    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        cp = cam.evaluated_get(deps).matrix_world.translation
        for d in darsteller:
            for ob in hand_obs[d.cid]:
                oe = ob.evaluated_get(deps)
                if oe.hide_render:
                    continue
                n = (oe.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
                zu = (cp - oe.matrix_world.translation).normalized()
                if n.dot(zu) < math.cos(math.radians(70)):
                    hochkant[d.cid].append(f)
        for r in requisiten:
            eintrag = r.halter_bei(f)
            if not eintrag or eintrag[1] is None or f < eintrag[0] + eintrag[3] + 1:
                continue
            re = eintrag[1].rig.evaluated_get(deps)
            griff, _ = hand41.griffpunkt(re, eintrag[2])
            pos = r.ob.evaluated_get(deps).matrix_world.translation
            if (pos - griff).length > r.tiefe + 0.025:
                lose[r.ob.name].append(f)
    for cid, lst in hochkant.items():
        if lst:
            rep.add("Haende 4.1", "WARNUNG", f"{cid}: Hand hochkant zur Kamera in {len(lst)} Bild(ern) ({_bereiche(sorted(set(lst)))})", bild=lst[0])
        else:
            rep.ok("Haende 4.1", f"{cid}: Handumriss in jedem Bild zur Kamera gedreht")
    for name, lst in lose.items():
        if lst:
            rep.add("Haende 4.1", "FEHLER", f"{name}: nicht in der Hand in {len(lst)} Bild(ern) ({_bereiche(lst)})", bild=lst[0])
        else:
            rep.ok("Haende 4.1", f"{name}: liegt in jedem Bild am Griffpunkt der haltenden Hand")


def _kopf_im_bild(scene, cam, d, deps):
    re = d.rig.evaluated_get(deps)
    c = re.matrix_world @ re.pose.bones["kopf_form"].head
    q = cam.evaluated_get(deps).matrix_world.to_quaternion()
    R = d.S["R"] * d.S["kopf_sx"]
    p = world_to_camera_view(scene, cam, c)
    rand = world_to_camera_view(scene, cam, c + q @ Vector((R, 0, 0)))
    r_bild = abs(rand.x - p.x)
    return p, r_bild


def pruefe_ueberdeckung41(rep, scene, cam, darsteller, zeilen, bild_von_zeit, schnitte=()):
    """Kein Kopf verdeckt ein sichtbares Gesicht; die sprechende Figur ist im Bild und ihr Gesicht zu sehen."""
    verdeckt = []
    sprecher = {}
    nach_cid = {d.cid: d for d in darsteller}
    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        koepfe = {}
        for d in darsteller:
            p, r = _kopf_im_bild(scene, cam, d, deps)
            sicht = bpy.data.objects[f"FC_{d.cid}_anker"].evaluated_get(deps).matrix_world.to_scale().x > 0.5
            koepfe[d.cid] = (p, r, sicht)
        for a in darsteller:
            for b in darsteller:
                if a is b:
                    continue
                pa, ra, _ = koepfe[a.cid]
                pb, rb, sicht_b = koepfe[b.cid]
                if pa.z <= 0 or pb.z <= 0 or not sicht_b or pa.z >= pb.z:
                    continue                 # nur wenn a vor b steht und b sein Gesicht zeigt
                if not (0 <= pb.x <= 1 and 0 <= pb.y <= 1):
                    continue
                dx, dy = (pa.x - pb.x), (pa.y - pb.y) * scene.render.resolution_y / scene.render.resolution_x
                if math.hypot(dx, dy) < 0.70 * (ra + rb):
                    verdeckt.append((f, a.cid, b.cid))
        for z in zeilen:
            if bild_von_zeit(z["start"]) <= f <= bild_von_zeit(z["ende"]):
                d = nach_cid.get(z["sprecher"])
                if d is None:
                    continue
                p, r, sicht = koepfe[d.cid]
                drin = p.z > 0 and r <= p.x <= 1 - r and 0.0 <= p.y <= 1.0
                sprecher.setdefault(z["nr"], []).append(bool(drin and sicht))
    if verdeckt:
        paare = sorted({(a, b) for _, a, b in verdeckt})
        frames = sorted({f for f, _, _ in verdeckt})
        rep.add("Ueberdeckung", "WARNUNG", f"Kopf vor fremdem Gesicht in {len(frames)} Bild(ern) ({_bereiche(frames)}): "
                                           + ", ".join(f"{a} vor {b}" for a, b in paare), bild=frames[0])
    else:
        rep.ok("Ueberdeckung", "in keinem Bild verdeckt ein Kopf das Gesicht einer anderen Figur")
    for nr, werte in sorted(sprecher.items()):
        anteil = sum(werte) / max(1, len(werte))
        z = next(z for z in zeilen if z["nr"] == nr)
        if anteil < 0.8:
            rep.add("Sprecher sichtbar", "WARNUNG", f"Satz {nr} ({z['sprecher']}): Gesicht nur in {anteil * 100:.0f} % der Bilder zu sehen")
        else:
            rep.ok("Sprecher sichtbar", f"Satz {nr} ({z['sprecher']}): Gesicht in {anteil * 100:.0f} % der Bilder zu sehen")
