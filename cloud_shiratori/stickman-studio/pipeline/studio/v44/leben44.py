"""Lebendige Welt Version 4.4 - mit Sichtbarkeitsplanung. Braucht bpy.

In 4.3 waren Voegel und Baeume nie im Bild (Voegel flogen hinter den Haeusern, Baeume standen ausserhalb aller
Einstellungen), Passant B war kaum zu sehen. In 4.4 wird das Hintergrundleben NACH der Kameraplanung gesetzt, und zwar
genau dorthin, wo die gewaehlten Einstellungen es zeigen:
- sichtbar(): Anteil der Bilder einer Einstellung, in denen ein Punkt im Bild liegt UND frei zu sehen ist
  (Sichtstrahl von der Kamera trifft zuerst das Element selbst - nicht ein Haus, eine Markise oder eine Figur).
- Passanten: Ereignisse im Hintergrund (Brief einwerfen, vorbeigehen, stehen bleiben und schauen). Fuer jede
  Einstellung wird eine freie Laufbahn HINTER den Hauptfiguren gesucht (im Bild, nicht vor einem Gesicht, auf dem
  Gehweg, frei von Hindernissen); die Zeit wird so gelegt, dass der Passant waehrend der Einstellung durchs Bild geht.
- Tauben: am Boden dort, wo die Einstellungen der Szene hinsehen, nicht im Weg der Figuren; fliegen auf, wenn jemand
  vorbeirennt (Hintergrund reagiert auf die Handlung).
- Voegel: kleine Schar fliegt durch den oberen Bildteil einer Totale - VOR der Fassade, nicht dahinter.
- Baeume: nur an Stellen, an denen sie in mindestens einer Einstellung zu sehen sind und in keiner ein Gesicht
  verdecken oder als Vordergrund ins Bild ragen.
Jedes Element wird nach dem Setzen gemessen; was nie zu sehen ist, wird verschoben oder entfernt (Protokoll).
"""
import math
import random

import bpy
from mathutils import Vector

from ..bl_utils import new_action, set_interpolation, tube_data
from ..v2.raum import Bau
from ..v42 import kamera42, strasse42
from ..v43 import leben43

GZ = strasse42.GEHWEG_Z


def _cam_bei(scene, cam, f):
    scene.frame_set(f)
    deps = bpy.context.evaluated_depsgraph_get()
    ce = cam.evaluated_get(deps)
    mw = ce.matrix_world
    return deps, mw.translation.copy(), mw.to_quaternion(), ce.data.lens


def _eigen(ob, namen):
    o = ob
    while o is not None:
        if o.name in namen:
            return True
        o = o.parent
    return False


def sichtbar(scene, cam, punkte_bei, frames, namen, rand=0.03):
    """punkte_bei(f) -> Liste von Weltpunkten des Elements. Ein Bild zaehlt, wenn mindestens ein Punkt im Bild liegt
    und der Sichtstrahl dorthin nicht vorher an etwas anderem endet."""
    n_ok = 0
    for f in frames:
        deps, loc, quat, lens = _cam_bei(scene, cam, f)
        ok = False
        for p in punkte_bei(f):
            pr = kamera42.projektion(p, loc, quat, lens)
            if pr is None or not (rand <= pr[0] <= 1 - rand and rand <= pr[1] <= 1 - rand):
                continue
            v = p - loc
            hit, pos, nrm, idx, ob, mat = scene.ray_cast(deps, loc, v.normalized(), distance=v.length + 0.05)
            if not hit or _eigen(ob, namen) or (pos - loc).length > v.length - 0.03:
                ok = True
                break
        n_ok += ok
    return n_ok / max(1, len(frames))


def _bilder(e, n=10):
    s = max(2, (e.bis - e.von) // n)
    return list(range(e.von + 1, e.bis, s))


def _projiziert_frei(p, loc, quat, lens, sperr):
    pr = kamera42.projektion(p, loc, quat, lens)
    if pr is None:
        return None
    for (x0, x1, y0, y1) in sperr:
        if x0 <= pr[0] <= x1 and y0 <= pr[1] <= y1:
            return None
    return pr


def _sperrflaechen(planer, e, f, loc, quat, lens, rand=0.06):
    """Bildbereiche der Hauptfiguren (Kopf bis Fuss, mit Rand): dort darf kein Hintergrundelement erscheinen."""
    M = planer._messen([f])[f]
    out = []
    for cid, m in M.items():
        if cid not in planer.haupt:
            continue
        top = proj = kamera42.projektion(m["kopf"] + Vector((0, 0, m["R"] * 1.3)), loc, quat, lens)
        fu = kamera42.projektion(m["becken"] - Vector((0, 0, m["hz"])), loc, quat, lens)
        if top is None or fu is None:
            continue
        r = m["R"] / top[2] * lens / 36.0 / (9 / 16) * 1.25
        out.append((min(top[0], fu[0]) - r - rand, max(top[0], fu[0]) + r + rand, fu[1] - rand, top[1] + rand))
        _ = proj
    return out


# --------------------------------------------------------------------------- Passanten
def laufbahn(planer, welt, e, laenge_min=1.6, abstand_hinten=1.4, kopf=1.25, y_bereich=(-0.65, 2.10)):
    """Freie Laufbahn hinter den Hauptfiguren einer Einstellung (gerade Linie entlang der Strasse). Gibt
    (punkt_a, punkt_b, info) oder None."""
    scene, cam = planer.scene, planer.cam
    frames = _bilder(e, 6)
    f_mid = frames[len(frames) // 2]
    deps, loc, quat, lens = _cam_bei(scene, cam, f_mid)
    M = planer._messen([f_mid])[f_mid]
    d_subj = max(((M[c]["kopf"] - loc).length for c in e.subjekte if c in M), default=3.0)
    sperr = _sperrflaechen(planer, e, f_mid, loc, quat, lens)
    gut = {}
    for j in range(int((y_bereich[1] - y_bereich[0]) / 0.2) + 1):
        y = y_bereich[0] + j * 0.2
        reihe = []
        for i in range(-70, 71):
            x = i * 0.2
            p = Vector((x, y, GZ))
            if (p - loc).length < d_subj + abstand_hinten or not welt.frei(x, y, 0.32):
                reihe.append(False)
                continue
            oben = _projiziert_frei(p + Vector((0, 0, kopf)), loc, quat, lens, sperr)
            unten = _projiziert_frei(p + Vector((0, 0, 0.3)), loc, quat, lens, sperr)
            ok = oben is not None and unten is not None and 0.06 <= oben[0] <= 0.94 and 0.04 <= oben[1] <= 0.96 and unten[1] >= 0.0
            if ok:
                v = (p + Vector((0, 0, 0.9))) - loc
                hit, pos, nrm, idx, ob, mat = scene.ray_cast(deps, loc, v.normalized(), distance=v.length)
                ok = not hit or ob.get("studio_figur") is not None
            reihe.append(ok)
        best = None
        i = 0
        while i < len(reihe):
            if reihe[i]:
                k = i
                while k < len(reihe) and reihe[k]:
                    k += 1
                if best is None or k - i > best[1] - best[0]:
                    best = (i, k - 1)
                i = k
            else:
                i += 1
        if best and (best[1] - best[0]) * 0.2 >= laenge_min:
            gut[round(y, 2)] = ((best[0] - 70) * 0.2, (best[1] - 70) * 0.2)
    if not gut:
        return None
    y = max(gut, key=lambda yy: (gut[yy][1] - gut[yy][0]) - 0.3 * abs(yy - 1.0))
    xa, xb = gut[y]
    return (xa, y), (xb, y), {"laenge": round(xb - xa, 2), "zeilen": len(gut)}


def passant_route(P, welt, a, b, f_mitte, tempo=0.70, gesamt=(1, None), von_rand=True):
    """Passant geht entlang der Linie a->b; Mitte der Bahn zum Bild f_mitte. Davor und danach geht er auf derselben
    Linie weiter (kommt von weiter weg, geht weiter weg). Gibt (start_bild, ende_bild, punkte)."""
    richt = 1 if b[0] > a[0] else -1
    m = ((a[0] + b[0]) / 2, a[1])
    f1 = gesamt[1]
    vor = (f_mitte - gesamt[0]) / 30.0 * tempo
    nach = ((f1 - f_mitte) / 30.0 * tempo) if f1 else 6.0
    x0 = m[0] - richt * vor
    x1 = m[0] + richt * nach
    x0 = max(welt.x0 + 0.5, min(welt.x1 - 0.5, x0))
    x1 = max(welt.x0 + 0.5, min(welt.x1 - 0.5, x1))
    return (x0, a[1]), (x1, a[1])


# --------------------------------------------------------------------------- Voegel und Tauben
def vogel(obj, M, name, groesse=0.32):
    B = Bau()
    for s in (-1, 1):
        v, f, _ = tube_data([(0, 0, 0), (s * 0.18, 0, 0.10), (s * 0.40, 0, 0.02)], 0.045, sides=6)
        B._add(v, f, M["eisen"])
    ob = B.fertig(name, obj)
    ob["studio_schwebt"] = True
    ob["studio_kein_schatten"] = True
    ob.visible_shadow = False
    ob["v44_groesse"] = groesse
    return ob


def schar_durchs_bild(scene, cam, obj, M, e, name, anzahl=3, v_hoehe=(0.82, 0.74, 0.88), ebene_y=(2.20, 1.6, 0.9), seed=5):
    """Kleine Schar fliegt waehrend der Einstellung e durch den oberen Bildteil - auf einer Ebene vor der Fassade.
    Probiert Hoehen im Bild und Ebenen, bis die Bahn frei zu sehen ist. Gibt (objekte, sichtbar_anteil, info)."""
    rnd = random.Random(seed)
    f0, f1 = e.von, e.bis
    deps, loc, quat, lens = _cam_bei(scene, cam, (f0 + f1) // 2)
    rechts, hoch, vor = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0)), quat @ Vector((0, 0, -1))
    tv = 18.0 / lens
    th = tv * 9 / 16
    for yb in ebene_y:
        for vh in v_hoehe:
            bahn = []
            for u in (-0.15, 0.5, 1.15):
                r = (vor + rechts * (2 * u - 1) * th + hoch * (2 * vh - 1) * tv).normalized()
                if abs(r.y) < 1e-4:
                    break
                t = (yb - loc.y) / r.y
                if t <= 0.5:
                    break
                bahn.append(loc + r * t)
            if len(bahn) < 3 or bahn[1].z < GZ + 2.0:
                continue
            obs = []
            for i in range(anzahl):
                ob = vogel(obj, M, f"{name}_{i}")
                new_action(ob, f"ACT_{name[3:]}_{i}")
                versatz = Vector((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.15, 0.15), rnd.uniform(-0.25, 0.25)))
                start = f0 + 4 + i * 5
                dauer = max(40, (f1 - f0) - 6)
                g = ob["v44_groesse"]
                for k in range(-2, dauer + 3, 2):
                    u = max(0.0, min(1.0, k / dauer))
                    p = bahn[0].lerp(bahn[2], u) + versatz + Vector((0, 0, 0.25 * math.sin(math.pi * u * 1.4)))
                    ob.location = p
                    flap = 1.0 + 0.6 * math.sin(2 * math.pi * k / 8.0 + i)
                    ob.scale = (g, g, g * flap)
                    ob.rotation_euler = (0.0, 0.0, math.atan2(bahn[2].y - bahn[0].y, bahn[2].x - bahn[0].x))
                    for pfad in ("location", "scale", "rotation_euler"):
                        ob.keyframe_insert(pfad, frame=start + k)
                ob.scale = (0.0, 0.0, 0.0)
                ob.keyframe_insert("scale", frame=start - 3)
                ob.keyframe_insert("scale", frame=start + dauer + 4)
                set_interpolation(ob, "LINEAR")
                obs.append(ob)
            namen = {o.name for o in obs}
            anteil = sichtbar(scene, cam, lambda f: [o.matrix_world.translation.copy() for o in obs if o.scale.x > 0.01],
                              list(range(f0 + 6, f1 - 2, 4)), namen)
            if anteil >= 0.35:
                return obs, anteil, {"ebene_y": yb, "bildhoehe": vh}
            for o in obs:
                bpy.data.objects.remove(o, do_unlink=True)
    return [], 0.0, {"grund": "keine freie Bahn im oberen Bildteil"}


# --------------------------------------------------------------------------- Baeume
def baum_kandidaten():
    return [(-12.6, -0.45), (-10.4, -0.45), (-8.4, -0.45), (6.3, -0.45), (9.4, -0.45), (12.4, -0.45), (-1.4, -0.50), (1.6, -0.50)]


def baum_pruefen(planer, stamm, krone, einstellungen, xy=None):
    """Ein Baum darf in keiner Einstellung ein Gesicht verdecken oder als Vordergrund ins Bild ragen; er soll in
    mindestens einer Einstellung zu sehen sein. Gibt (ok, sichtbar_in, grund)."""
    scene, cam = planer.scene, planer.cam
    namen = {stamm.name, krone.name}
    sichtbar_in = []
    for e in einstellungen:
        frames = _bilder(e, 4)
        for f in frames:
            deps, loc, quat, lens = _cam_bei(scene, cam, f)
            M = planer._messen([f])[f]
            for c in e.subjekte:
                if c not in M:
                    continue
                v = M[c]["kopf"] - loc
                hit, pos, nrm, idx, ob, mat = scene.ray_cast(deps, loc, v.normalized(), distance=v.length)
                if hit and _eigen(ob, namen):
                    return False, sichtbar_in, f"verdeckt {c} in {e.name}"
            stamm_p = Vector((xy[0], xy[1], GZ + 1.0)) if xy else krone.matrix_world.translation - Vector((0, 0, 1.3))
            for p in (krone.matrix_world.translation, stamm_p):
                if (Vector(p) - loc).length < 2.2:
                    pr = kamera42.projektion(Vector(p), loc, quat, lens)
                    if pr is not None and -0.2 <= pr[0] <= 1.2 and -0.2 <= pr[1] <= 1.2:
                        return False, sichtbar_in, f"Vordergrund in {e.name}"
        anteil = sichtbar(scene, cam, lambda f: [krone.matrix_world @ Vector((0, 0, 0.3)), krone.matrix_world @ Vector((0.5, 0, 0.0)),
                                                  krone.matrix_world @ Vector((-0.5, 0, 0.0))], frames, namen)
        if anteil >= 0.5:
            sichtbar_in.append((e.nr, round(anteil, 2)))
    return bool(sichtbar_in), sichtbar_in, "" if sichtbar_in else "in keiner Einstellung zu sehen"


def baeume_planen(planer, obj, M, einstellungen, hoechstens=3, log=None, kandidaten=None):
    gesetzt = []
    for i, (x, y) in enumerate(kandidaten if kandidaten is not None else baum_kandidaten()):
        if len(gesetzt) >= hoechstens:
            break
        if any(abs(x - gx) < 2.5 for gx, _ in [(g["x"], g["y"]) for g in gesetzt]):
            continue
        stamm, krone = leben43.baum(obj, M, x, y, f"PR_baum44_{i}", i % 2, seed=10 + i)
        bpy.context.view_layer.update()
        ok, wo, grund = baum_pruefen(planer, stamm, krone, einstellungen, (x, y))
        eintrag = {"x": x, "y": y, "ok": ok, "sichtbar_in": wo, "grund": grund, "name": stamm.name}
        if log is not None:
            log.append({"element": f"Baum bei x={x}", "ergebnis": "gesetzt" if ok else "verworfen", "grund": grund, "sichtbar_in": wo})
        if ok:
            gesetzt.append(eintrag)
        else:
            for o in (krone, stamm):
                bpy.data.objects.remove(o, do_unlink=True)
    return gesetzt


# --------------------------------------------------------------------------- Passanten und Baeume: Suche mit der Kameraspur
TUEREN = [(-10.68, "Haus 3"), (-7.36, "Haus 5"), (-3.84, "Haus 7"), (0.25, "Cafe"), (3.52, "Baeckerei"), (6.60, "Blumenladen"),
          (9.79, "Haus 13"), (13.22, "Haus 15")]


def kamera_spur(planer, f0, f1, schritt=6):
    """Je Stichprobenbild: Kamera, Koerperflaechen und Koepfe der Hauptfiguren im Bild, groesster Abstand einer
    Hauptfigur im Bild und ihre Bodenpositionen. Einmal berechnet, dann fuer alle Suchen benutzt."""
    scene, cam = planer.scene, planer.cam
    spur = {}
    for f in range(f0, f1 + 1, schritt):
        M = planer._messen([f])[f]
        deps, loc, quat, lens = _cam_bei(scene, cam, f)
        sperr, koepfe, dmax, pos = [], [], 0.0, []
        for cid, m in M.items():
            if cid not in planer.haupt:
                continue
            pos.append((m["becken"].x, m["becken"].y, m["R"]))
            top = kamera42.projektion(m["kopf"] + Vector((0, 0, m["R"] * 1.3)), loc, quat, lens)
            kp = kamera42.projektion(m["kopf"], loc, quat, lens)
            fu = kamera42.projektion(m["becken"] - Vector((0, 0, m["hz"])), loc, quat, lens)
            if top is None or fu is None or kp is None:
                continue
            r = m["R"] / top[2] * lens / 36.0 / (9 / 16)
            box = (min(top[0], fu[0]) - r * 1.25, max(top[0], fu[0]) + r * 1.25, fu[1] - 0.03, top[1] + 0.03)
            if box[1] > 0 and box[0] < 1 and box[3] > 0 and box[2] < 1:
                sperr.append(box)
                koepfe.append((kp[0], kp[1], r, kp[2], m["kopf"].copy()))
                dmax = max(dmax, (m["kopf"] - loc).length)
        dmin = min([(kw - loc).length for _, _, _, _, kw in koepfe], default=0.0)
        spur[f] = {"loc": loc, "quat": quat, "lens": lens, "sperr": sperr, "koepfe": koepfe, "dmax": dmax, "dmin": dmin, "pos": pos}
    return spur


def routen_tueren(welt, r, y_tuer=1.92, y_ende=1.55):
    """Wege von Haustuer zu Haustuer oder zum Strassenende (A-Stern um alle Hindernisse) - ein Passant kommt aus einem
    Haus und geht in ein anderes (kleines Ereignis im Hintergrund)."""
    ziele = []
    for x, n in TUEREN:                                  # naechster freier Punkt vor der Tuer (Bank, Baum o. ae. davor)
        p = welt.stellplatz((x, y_tuer), r, suche=0.6)
        if p is not None:
            ziele.append((p[0], p[1], n))
    ziele += [(-14.2, y_ende, "Strassenende West"), (14.2, y_ende, "Strassenende Ost"),
              (-14.2, 0.55, "Strassenende West (Mitte)"), (14.2, 0.55, "Strassenende Ost (Mitte)")]
    out = []
    for xa, ya, na in ziele:
        for xb, yb, nb in ziele:
            if na == nb or not (3.0 <= abs(xb - xa) <= 17.0):
                continue
            w = welt.weg((xa, ya), (xb, yb), r)
            if w is None:
                continue
            out.append((f"{na} -> {nb}", [(xa, ya)] + w))
    return out


def passant_suche(spur, welt, P, routen, andere=(), t_schritt=15, ende=1500, log=None):
    """Sucht fuer einen Passanten Weg und Startbild, so dass er moeglichst lange im HINTERGRUND der Einstellungen zu
    sehen ist: im Bild, hinter allen Hauptfiguren, nie davor, nie mit dem Kopf direkt hinter einem Kopf, nicht nah vor
    der Kamera, nie im Weg einer Hauptfigur oder eines anderen Passanten. Bilder, in denen er hinter einer Hauptfigur
    vorbeigeht, zaehlen nicht als sichtbar. Gibt das beste Ergebnis (dict) oder None."""
    from .motion44 import Pfad
    best, gruende = None, {}
    for name, pts in routen:
        pf = Pfad(pts)
        P.pos = type(P.pos)(pts[0])
        dauer = P.gehen44(0, pts[1:], nur_dauer=True)
        v = pf.L / max(1, dauer - 5)
        for t0 in range(1, ende - dauer // 3, t_schritt):
            n, grund = 0, ""
            for f, S in spur.items():
                s = (f - t0 - 5) * v
                if s < -0.01 or s > pf.L:
                    continue
                x, y = pf.bei(s)
                if any(math.hypot(x - qx, y - qy) < r + 0.22 for qx, qy, r in S["pos"]):
                    grund = "Hauptfigur im Weg"
                    break
                if any(abs(fa - f) <= 6 and math.hypot(x - ax, y - ay) < 0.65 for fa, ax, ay in andere):
                    grund = "anderer Passant"
                    break
                kopf = kamera42.projektion(Vector((x, y, GZ + 1.25)), S["loc"], S["quat"], S["lens"])
                fuss = kamera42.projektion(Vector((x, y, GZ + 0.05)), S["loc"], S["quat"], S["lens"])
                if kopf is None or fuss is None or not (-0.04 <= kopf[0] <= 1.04 and fuss[1] < 1.0 and kopf[1] > 0.0):
                    continue
                d = (Vector((x, y, GZ + 1.0)) - S["loc"]).length
                if d < 2.4 or (S["koepfe"] and d < S["dmin"] - 0.45):
                    grund = "Vordergrund"
                    break
                if any(math.hypot(kopf[0] - kx, (kopf[1] - ky) * 16 / 9) < 2.4 * kr for kx, ky, kr, kz, kw in S["koepfe"]):
                    grund = "Kopf hinter einem Kopf"
                    break
                if any(b[0] <= kopf[0] <= b[1] and b[2] <= (kopf[1] + fuss[1]) / 2 <= b[3] for b in S["sperr"]):
                    continue
                if 0.06 <= kopf[0] <= 0.94:
                    n += 1
            if grund:
                gruende[grund] = gruende.get(grund, 0) + 1
                continue
            if n and (best is None or n > best["n"]):
                best = {"route": name, "punkte": pts, "t0": t0, "n": n, "dauer": dauer, "v": v}
    if log is not None:
        log.append({"passant": P.cid, "suche": f"{len(routen)} Wege", "verworfen": gruende,
                    "bestes": {k: v for k, v in (best or {}).items() if k != "punkte"}})
    return best


def baum_suche(spur, welt, wege, n_max=3, ys=(-0.45, 0.05, 0.55), krone=(2.9, 0.95), log=None):
    """Baumplaetze am Bordstein: fuer jeden Platz wird mit der Kameraspur gerechnet, wie oft die Krone im Bild ist - und
    verworfen, wenn der Baum in irgendeinem Bild nah vor der Kamera steht, die Kamera durch die Krone fahren wuerde oder
    Krone/Stamm vor einem Kopf liegen. 'wege': Punkte aller Figurenwege (der Baum darf keinem im Weg stehen)."""
    kand, gruende = [], {}
    for x, y in [(i * 0.5, y_) for y_ in ys for i in range(-27, 28)]:
        if welt.naechstes(x, y, 0.85) is not None or any(math.hypot(x - wx, y - wy) < 0.95 for wx, wy in wege):
            gruende["Hindernis oder Weg"] = gruende.get("Hindernis oder Weg", 0) + 1
            continue
        C = Vector((x, y, GZ + krone[0]))
        n, grund = 0, ""
        for f, S in spur.items():
            pr = kamera42.projektion(C, S["loc"], S["quat"], S["lens"])
            d = (C - S["loc"]).length
            if d < krone[1] + 0.6:
                grund = "Kamera faehrt durch die Krone"
                break
            if pr is None:
                continue
            rr = krone[1] / pr[2] * S["lens"] / 36.0
            if -rr * 0.56 < pr[0] < 1 + rr * 0.56 and -rr < pr[1] < 1 + rr:
                if d < 3.2:
                    grund = "Vordergrund"
                    break
                for kx, ky, kr, kz, kw in S["koepfe"]:
                    if kz > pr[2] and math.hypot((pr[0] - kx) * 9 / 16, pr[1] - ky) < rr + kr * 0.6:
                        grund = "Krone vor einem Kopf"
                        break
                    st = kamera42.projektion(Vector((x, y, kw.z)), S["loc"], S["quat"], S["lens"])
                    if st is not None and st[2] < kz and abs(st[0] - kx) < kr * 1.1:
                        grund = "Stamm vor einem Kopf"
                        break
                if grund:
                    break
                if 0.0 < pr[0] < 1.0 and 0.0 < pr[1] < 1.0:
                    n += 1
        if grund:
            gruende[grund] = gruende.get(grund, 0) + 1
        elif n > 0:
            kand.append((n, x, y))
        else:
            gruende["nie im Bild"] = gruende.get("nie im Bild", 0) + 1
    kand.sort(reverse=True)
    gewaehlt = []
    for n, x, y in kand:
        if len(gewaehlt) >= n_max:
            break
        if all(math.hypot(x - gx, y - gy) >= 3.0 for _, gx, gy in gewaehlt):
            gewaehlt.append((n, x, y))
    if log is not None:
        log.append({"baum_suche": f"{len(kand)} moegliche Plaetze auf Gehweg und Bordstein", "verworfen": gruende,
                    "gewaehlt": [(x, y, n) for n, x, y in gewaehlt]})
    return [(x, y, n) for n, x, y in gewaehlt]
