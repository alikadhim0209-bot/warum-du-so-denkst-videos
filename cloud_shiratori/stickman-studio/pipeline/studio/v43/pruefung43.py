"""Pruefungen Version 4.3 (zusaetzlich zu allen Pruefungen aus 4.1 und 4.2, die unveraendert weiterlaufen). Braucht bpy.

Ein gemeinsamer Durchlauf (sammeln) liest die fertig ausgewertete Szene Bild fuer Bild: Kopf, Becken und beide
Griffpunkte jeder Figur (Welt und Bildschirm), Kopfdrehung, Handform, Kamera. Daraus:
- Stile: Unterscheiden sich die Figuren messbar? Gehtakt, Fussweg je Schritt, Gehtempo, Handtempo bei Gesten,
  Kopf-Unruhe im Stand.
- Zyklen: Laufen Schritte mechanisch gleich ab (gleiche Dauer, gleiche Laenge, gleiche Hueftkurve Schritt fuer Schritt)?
- Rucke: Springt ein Koerperteil in einem einzelnen Bild, obwohl es davor und danach ruhig ist? (Welt und Bildschirm,
  Schnittbilder ausgenommen.) Dazu harte Beschleunigungen mit Angabe, ob sie zu einem gewollt schnellen Ereignis
  (Erschrecken, Stolpern) gehoeren.
- Kamerafahrt: je Einstellung Art der Bewegung (fest, Fahrt, Schwenk, Brennweite), Hoechsttempo, Spruenge.
- Haende: Groesse der Handzeichnung im Bild (Pixel) bei Gesten - erkennbar auch in weiten Einstellungen?
- Sitzen: Liegt das Gesaess im Sitzen auf der Sitzflaeche (Hoehe und Lage)?
- Greifen / Uebergeben / Abstellen: Ist die Hand im Moment des Wechsels wirklich am Gegenstand bzw. an der anderen Hand?
Alles ist GEMESSEN. Ob eine Bewegung natuerlich wirkt, zeigt erst das Ansehen in normaler Geschwindigkeit.
"""
import math
import statistics

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from ..v41 import hand41
from . import hand43

TEILE = ("kopf", "becken", "hand.L", "hand.R", "fuss.L", "fuss.R")
FPS = 30
GESTEN = ("winken", "daumen", "zeigefinger", "zeigen", "greifen", "flach", "offen")


def _bereiche(frames):
    frames = sorted(set(frames))
    if not frames:
        return ""
    out, a, b = [], frames[0], frames[0]
    for f in frames[1:]:
        if f == b + 1:
            b = f
        else:
            out.append(f"{a}" if a == b else f"{a}-{b}")
            a = b = f
    out.append(f"{a}" if a == b else f"{a}-{b}")
    return ", ".join(out[:12]) + (" ..." if len(out) > 12 else "")


def _median(xs, sonst=0.0):
    return statistics.median(xs) if xs else sonst


def _p90(xs):
    if not xs:
        return 0.0
    s = sorted(xs)
    return s[min(len(s) - 1, int(0.9 * len(s)))]


# --------------------------------------------------------------------------- Sammeln (ein Durchlauf)
def sammeln(scene, cam, darsteller, f0, f1):
    r = scene.render
    seite = r.resolution_x / r.resolution_y
    D = {"f0": f0, "f1": f1, "seite": seite, "hoehe_px": r.resolution_y, "kamera": [], "fig": {}}
    for d in darsteller:
        D["fig"][d.cid] = {"welt": {t: [] for t in TEILE}, "bild": {t: [] for t in TEILE}, "wurzel": [], "kopf_q": [],
                           "form": {"L": [], "R": []}, "kamtiefe": {"L": [], "R": []}}
    for f in range(f0, f1 + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        ce = cam.evaluated_get(deps)
        mw = ce.matrix_world.copy()
        blick = (mw.to_3x3() @ Vector((0, 0, -1))).normalized()
        D["kamera"].append((mw.translation.copy(), blick, ce.data.lens))
        for d in darsteller:
            F = D["fig"][d.cid]
            re = d.rig.evaluated_get(deps)
            m = re.matrix_world
            pts = {"kopf": m @ re.pose.bones["kopf_form"].head, "becken": m @ re.pose.bones["hips"].head,
                   "fuss.L": m @ re.pose.bones["foot.L"].head, "fuss.R": m @ re.pose.bones["foot.R"].head}
            for side in "LR":
                pts[f"hand.{side}"] = hand41.griffpunkt(re, side)[0]
                F["form"][side].append(hand43.HANDFORMEN43[int(round(re.pose.bones[f"hand.{side}"].get("form", 0)))])
                F["kamtiefe"][side].append((pts[f"hand.{side}"] - mw.translation).dot(blick))
            for t in TEILE:
                p = pts[t].copy()
                F["welt"][t].append(p)
                v = world_to_camera_view(scene, cam, p)
                F["bild"][t].append((v.x * seite, v.y, v.z))
            F["wurzel"].append(m.translation.copy())
            F["kopf_q"].append((m @ re.pose.bones["head"].matrix).to_quaternion())
            tb = re.pose.bones["torso"]
            F.setdefault("rumpf_l", []).append((m @ tb.tail - m @ tb.head).length)
            F.setdefault("rumpf41_l", []).append((m @ re.pose.bones["head"].head - m @ re.pose.bones["hips"].head).length)
            achse = (m.to_3x3() @ (tb.tail - tb.head)).normalized()
            vorn = m.to_3x3() @ Vector((0.0, -1.0, 0.0))
            F.setdefault("rumpf_neig", []).append(math.degrees(math.asin(max(-1.0, min(1.0, achse.dot(vorn))))))
    return D


def _bewegt(d, f, vor=5, nach=10):
    return any(ph["fs"] - vor <= f <= ph["fe"] + nach for ph in d.gehen_phasen + d.lauf_phasen)


# --------------------------------------------------------------------------- Stile
def pruefe_stile(rep, D, darsteller, mindest=0.15):
    f0 = D["f0"]
    erg = {}
    for d in darsteller:
        F = D["fig"][d.cid]
        n = len(F["wurzel"])
        takte, wege, tempi = [], [], []
        for ph in d.gehen_phasen:
            if not ph.get("v43"):
                continue
            zuege = sorted((z for s in "LR" for z in d.zuege[s] if ph["fs"] <= z["f0"] < ph["fe"]), key=lambda z: z["f0"])
            innen = zuege[1:-1] if len(zuege) > 3 else zuege
            takte += [z["f1"] - z["f0"] for z in innen]
            wege += [math.dist(z["von"][:2], z["nach"][:2]) for z in innen]
            a, b = ph["fs"] - f0, min(n - 1, ph["fe"] - f0)
            if 0 <= a < b:
                tempi.append((F["wurzel"][b] - F["wurzel"][a]).xy.length / (b - a) * FPS)
        hand_v = []
        for side in "LR":
            P, W = F["welt"][f"hand.{side}"], F["wurzel"]
            for i in range(1, n):
                if _bewegt(d, f0 + i):
                    continue
                v = ((P[i] - W[i]) - (P[i - 1] - W[i - 1])).length * FPS
                if v > 0.15:
                    hand_v.append(v)
        kopf_w = []
        for i in range(1, n):
            if _bewegt(d, f0 + i) or _bewegt(d, f0 + i - 1):
                continue
            kopf_w.append(math.degrees(F["kopf_q"][i - 1].rotation_difference(F["kopf_q"][i]).angle) * FPS)
        neig = [F["rumpf_neig"][i] for i in range(n) if not _bewegt(d, f0 + i)]
        mitte = _median(neig)
        erg[d.cid] = {"gehtakt_bilder": round(_median(takte), 1), "fussweg_m": round(_median(wege), 3),
                      "gehtempo_m_s": round(_median(tempi), 2), "handtempo_m_s": round(_p90(hand_v), 2),
                      "kopf_unruhe_grad_s": round(statistics.mean(kopf_w), 1) if kopf_w else 0.0,
                      "reaktion_grad": round(_p90([abs(v - mitte) for v in neig]) * 1.0, 1),
                      "haltung_grad": round(mitte, 1), "gehschritte": len(takte)}
    werte = ("gehtakt_bilder", "fussweg_m", "gehtempo_m_s", "handtempo_m_s", "kopf_unruhe_grad_s", "reaktion_grad")
    paare, schwach = [], []
    ids = list(erg)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            unter = []
            for k in werte:
                x, y = erg[a][k], erg[b][k]
                if x > 0 and y > 0 and abs(x - y) / max(x, y) >= mindest:
                    unter.append(k)
            if abs(erg[a]["haltung_grad"] - erg[b]["haltung_grad"]) >= 3.0:
                unter.append("haltung_grad")
            paare.append({"paar": f"{a}/{b}", "unterschiede": unter})
            if len(unter) < 2:
                schwach.append(f"{a}/{b} ({', '.join(unter) or 'keiner'})")
    zeile = "; ".join(f"{c}: Takt {v['gehtakt_bilder']:g} B, Weg {v['fussweg_m']:.2f} m, {v['gehtempo_m_s']:.2f} m/s, "
                      f"Hand {v['handtempo_m_s']:.2f} m/s, Kopf {v['kopf_unruhe_grad_s']:.0f} Grad/s, Reaktion {v['reaktion_grad']:.0f} Grad, "
                      f"Haltung {v['haltung_grad']:+.0f} Grad" for c, v in erg.items())
    if schwach:
        rep.add("Stile 4.3", "WARNUNG", f"Zu aehnlich (weniger als 2 Messwerte mit >= {mindest:.0%} Unterschied): {', '.join(schwach)}. {zeile}")
    else:
        rep.ok("Stile 4.3", f"Jedes Figurenpaar unterscheidet sich in mindestens 2 Messwerten um >= {mindest:.0%}. {zeile}")
    return {"werte": erg, "paare": paare}


# --------------------------------------------------------------------------- Zyklen
def pruefe_zyklen(rep, D, darsteller):
    f0, erg = D["f0"], []
    for d in darsteller:
        F = D["fig"][d.cid]
        n = len(F["wurzel"])
        phasen = [("gehen", ph) for ph in d.gehen_phasen] + [("rennen", ph) for ph in d.lauf_phasen]
        for art, ph in phasen:
            zuege = sorted((z for s in "LR" for z in d.zuege[s] if ph["fs"] - 2 <= z["f0"] < ph["fe"]), key=lambda z: z["f0"])
            if len(zuege) < 4:
                continue
            kurven = []
            for z in zuege:
                a, b = z["f0"] - f0, z["f1"] - f0
                if a < 0 or b >= n or b <= a:
                    continue
                hz = [F["welt"]["becken"][a + round((b - a) * k / 7)].z for k in range(8)]
                mz = sum(hz) / 8
                kurven.append([v - mz for v in hz])
            dauer = [z["f1"] - z["f0"] for z in zuege]
            laenge = [math.dist(z["von"][:2], z["nach"][:2]) for z in zuege]
            innen = list(range(1, len(zuege) - 1))
            gleich = 0
            for i in innen[1:]:
                kd = max(abs(p - q) for p, q in zip(kurven[i], kurven[i - 1])) if i < len(kurven) else 1.0
                if dauer[i] == dauer[i - 1] and abs(laenge[i] - laenge[i - 1]) < 0.005 * max(laenge[i], 1e-6) and kd < 0.002:
                    gleich += 1
            kmax = max((max(abs(p - q) for p, q in zip(kurven[i], kurven[i - 1])) for i in range(1, len(kurven))), default=0.0)
            e = {"figur": d.cid, "art": art, "von": ph["fs"], "bis": ph["fe"], "schritte": len(zuege),
                 "dauer_bilder": [min(dauer), max(dauer)], "laenge_m": [round(min(laenge), 3), round(max(laenge), 3)],
                 "hueftkurve_unterschied_mm": round(kmax * 1000, 1), "identische_folgeschritte": gleich, "innere_paare": max(0, len(innen) - 1)}
            erg.append(e)
            if e["innere_paare"] >= 2 and gleich == e["innere_paare"]:
                status = "INFO" if art == "rennen" else "WARNUNG"
                rep.add("Zyklen 4.3", status, f"{d.cid} {art} {ph['fs']}-{ph['fe']}: alle inneren Schritte gleich (Dauer {dauer[1]} B, "
                                              f"Laenge {laenge[1]:.3f} m) - mechanischer Zyklus", d.cid, ph["fs"])
    mech = [e for e in erg if e["innere_paare"] >= 2 and e["identische_folgeschritte"] == e["innere_paare"]]
    if not mech:
        rep.ok("Zyklen 4.3", f"{len(erg)} Geh-/Laufphasen: in keiner sind alle Schritte gleich (Schrittdauer, -laenge und "
                             f"Hueftkurve wechseln von Schritt zu Schritt)")
    return erg


# --------------------------------------------------------------------------- Rucke
def _schnitt_dazwischen(f, schnitte):
    return any(f - 1 < c <= f + 1 for c in schnitte)


def pruefe_rucke(rep, D, darsteller, schnitte, ereignisse_schnell=("erschrecken", "stolpern")):
    """Einzelbild-Spruenge: Geschwindigkeit in Bild f mehr als 3x so gross wie davor UND danach und ueber einer Mindestgrenze."""
    f0 = D["f0"]
    grenzen_welt = {"kopf": 0.025, "becken": 0.025, "hand.L": 0.045, "hand.R": 0.045, "fuss.L": 0.06, "fuss.R": 0.06}   # m je Bild
    grenzen_bild = {"kopf": 0.018, "becken": 0.018, "hand.L": 0.030, "hand.R": 0.030, "fuss.L": 0.04, "fuss.R": 0.04}   # Bildhoehen
    erg, funde = {}, []
    for d in darsteller:
        F = D["fig"][d.cid]
        n = len(F["wurzel"])
        schnell = [f for f, a in d.ereignisse if a in ereignisse_schnell]
        e = {}
        for t in TEILE:
            W, B = F["welt"][t], F["bild"][t]
            vw = [0.0] + [(W[i] - W[i - 1]).length for i in range(1, n)]
            vb = [0.0] + [math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1]) for i in range(1, n)]
            spr = []
            for i in range(2, n - 1):
                f = f0 + i
                if _schnitt_dazwischen(f, schnitte) or _schnitt_dazwischen(f - 1, schnitte):
                    continue
                w = vw[i] > grenzen_welt[t] and vw[i] > 3.0 * max(vw[i - 1], vw[i + 1], 1e-4)
                im_bild = all(B[j][2] > 0 and -0.05 <= B[j][1] <= 1.05 and -0.05 <= B[j][0] <= D["seite"] + 0.05 for j in (i - 1, i, i + 1))
                b = im_bild and vb[i] > grenzen_bild[t] and vb[i] > 3.0 * max(vb[i - 1], vb[i + 1], 1e-4)
                if w or b:
                    spr.append(f)
            e[t] = spr
            for f in spr:
                gewollt = any(abs(f - s) <= 4 for s in schnell)
                funde.append((d.cid, t, f, gewollt))
        erg[d.cid] = {t: v for t, v in e.items()}
    echte = [x for x in funde if not x[3]]
    for cid in sorted({x[0] for x in echte}):
        lst = [x for x in echte if x[0] == cid]
        rep.add("Rucke 4.3", "WARNUNG", f"{cid}: Einzelbild-Sprung bei " + ", ".join(f"{t} Bild {f}" for _, t, f, _ in lst[:8]),
                cid, lst[0][2])
    for cid, t, f, _ in [x for x in funde if x[3]]:
        rep.add("Rucke 4.3", "INFO", f"{cid}: schneller Ruck {t} Bild {f} - gehoert zu einem gewollt schnellen Ereignis "
                                     f"(Erschrecken/Stolpern)", cid, f)
    if not echte:
        rep.ok("Rucke 4.3", f"Keine Einzelbild-Spruenge an Kopf, Becken und Haenden ({len(darsteller)} Figuren, alle Bilder ausser "
                            f"an Schnitten; Grenze Welt 2,5/4,5 cm je Bild, Bild 1,8/3 % der Bildhoehe)")
    return {"spruenge": erg, "gewollt_schnell": [x[:3] for x in funde if x[3]]}


# --------------------------------------------------------------------------- Kamerafahrt
def pruefe_kamerafahrt(rep, D, schnitte, namen=None):
    f0, f1 = D["f0"], D["f1"]
    K = D["kamera"]
    grenzen = [f0] + sorted(schnitte) + [f1 + 1]
    erg = []
    for k in range(len(grenzen) - 1):
        a, b = grenzen[k], grenzen[k + 1] - 1
        idx = list(range(a - f0, b - f0 + 1))
        P = [K[i][0] for i in idx]
        R = [K[i][1] for i in idx]
        L = [K[i][2] for i in idx]
        weg = sum((P[i] - P[i - 1]).length for i in range(1, len(P)))
        dreh = sum(math.degrees(R[i - 1].angle(R[i], 0.0)) for i in range(1, len(R)))
        v = [(P[i] - P[i - 1]).length * FPS for i in range(1, len(P))] or [0.0]
        w = [math.degrees(R[i - 1].angle(R[i], 0.0)) * FPS for i in range(1, len(R))] or [0.0]
        spr = []
        for i in range(1, len(P) - 1):
            vp = [(P[j] - P[j - 1]).length for j in (i - 1, i, i + 1) if j >= 1]
            wp = [R[j - 1].angle(R[j], 0.0) for j in (i - 1, i, i + 1) if j >= 1]
            if len(vp) == 3 and vp[1] > 0.004 and vp[1] > 3.0 * max(vp[0], vp[2], 1e-5):
                spr.append(a + i)
            elif len(wp) == 3 and wp[1] > math.radians(0.25) and wp[1] > 3.0 * max(wp[0], wp[2], 1e-6):
                spr.append(a + i)
        beschl = [abs(v[i] - v[i - 1]) * FPS for i in range(1, len(v))] or [0.0]
        if weg < 0.03 and dreh < 1.0 and max(L) - min(L) < 0.5:
            art = "fest"
        else:
            teile = []
            if weg >= 0.03:
                ax = (P[-1] - P[0])
                vor = abs(ax.normalized().dot(R[0])) if ax.length > 1e-6 else 0.0
                teile.append("Ranfahrt/Rueckfahrt" if vor > 0.7 else "Fahrt")
            if dreh >= 1.0:
                teile.append("Schwenk")
            if max(L) - min(L) >= 0.5:
                teile.append("Brennweite")
            art = " + ".join(teile)
        e = {"einstellung": (namen[k] if namen and k < len(namen) else str(k + 1)), "von": a, "bis": b, "art": art,
             "weg_m": round(weg, 2), "dreh_grad": round(dreh, 1), "tempo_max_m_s": round(max(v), 2),
             "dreh_max_grad_s": round(max(w), 1), "beschl_max_m_s2": round(max(beschl), 2), "spruenge": spr}
        erg.append(e)
        if spr:
            rep.add("Kamerafahrt 4.3", "WARNUNG", f"Einstellung {e['einstellung']} ({a}-{b}): Kamera springt in Bild {_bereiche(spr)}", bild=spr[0])
    if not any(e["spruenge"] for e in erg):
        rep.ok("Kamerafahrt 4.3", f"{len(erg)} Einstellungen, keine Kamera-Spruenge innerhalb einer Einstellung; Arten: "
                                  + ", ".join(f"{e['einstellung'].split(' ')[0]} {e['art']}" for e in erg))
    return erg


# --------------------------------------------------------------------------- Haende im Bild
def pruefe_handgroesse(rep, D, darsteller, schnitte, mindest_px=14.0):
    """Groesse der Handflaeche (Durchmesser der Zeichnung) im fertigen Bild, in Bildern, in denen die Hand eine Geste
    zeigt und im Bild ist."""
    f0 = D["f0"]
    erg = {}
    for d in darsteller:
        F = D["fig"][d.cid]
        h = d.rig.get("v41_hand_groesse", 0.03)
        werte, klein = [], []
        for side in "LR":
            B = F["bild"][f"hand.{side}"]
            for i, form in enumerate(F["form"][side]):
                if form not in GESTEN:
                    continue
                x, y, z = B[i]
                if not (z > 0 and 0.0 <= y <= 1.0 and 0.0 <= x <= D["seite"]):
                    continue
                tiefe = max(0.05, F["kamtiefe"][side][i])
                lens = D["kamera"][i][2]
                abstand = (F["welt"][f"hand.{side}"][i] - D["kamera"][i][0]).length
                faktor = min(1.38, max(1.0, 0.80 + 0.11 * abstand))
                sicht = tiefe * 36.0 / lens
                px = 1.7 * h * faktor / sicht * D["hoehe_px"]
                werte.append(px)
                if px < mindest_px:
                    klein.append(f0 + i)
        erg[d.cid] = {"bilder_mit_geste": len(werte), "min_px": round(min(werte), 1) if werte else None,
                      "median_px": round(_median(werte), 1) if werte else None, "zu_klein": len(klein)}
        if klein:
            rep.add("Haende 4.3", "WARNUNG", f"{d.cid}: Hand bei einer Geste kleiner als {mindest_px:.0f} px in {len(klein)} Bild(ern) "
                                             f"({_bereiche(klein)})", d.cid, klein[0])
        elif werte:
            rep.ok("Haende 4.3", f"{d.cid}: Handflaeche bei Gesten {erg[d.cid]['min_px']:.0f}-{max(werte):.0f} px "
                                 f"(Mittel {erg[d.cid]['median_px']:.0f} px) - auch in weiten Einstellungen ueber {mindest_px:.0f} px")
    return erg


# --------------------------------------------------------------------------- Sitzen
def _sitz_flaeche(ob):
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    return (min(p.x for p in bb), max(p.x for p in bb), min(p.y for p in bb), max(p.y for p in bb))


def pruefe_sitzen(rep, D, darsteller, sitze, rand=0.04):
    f0 = D["f0"]
    flaechen = [(ob, _sitz_flaeche(ob), ob["v43_sitzhoehe"]) for ob in sitze if ob is not None]
    erg = {}
    for d in darsteller:
        F = D["fig"][d.cid]
        abst, falsch, ohne, n = [], [], [], 0
        for i in range(len(F["wurzel"])):
            if d.sitz.bei(f0 + i)[0] < 0.98:
                continue
            n += 1
            hp = F["welt"]["becken"][i]
            gesaess = hp.z - (d.S["hueft_z"] - d.S["z0"])
            unter = [(ob, z) for ob, (x0, x1, y0, y1), z in flaechen if x0 - rand <= hp.x <= x1 + rand and y0 - rand <= hp.y <= y1 + rand]
            if not unter:
                ohne.append(f0 + i)
                continue
            ob, z = min(unter, key=lambda u: abs(gesaess - u[1]))
            g = gesaess - z
            abst.append(g)
            if abs(g) > 0.03:
                falsch.append(f0 + i)
        if n == 0:
            continue
        erg[d.cid] = {"sitzbilder": n, "abstand_cm": [round(min(abst) * 100, 1), round(max(abst) * 100, 1)] if abst else None,
                      "ohne_sitz": len(ohne), "abweichung": len(falsch)}
        if ohne:
            rep.add("Sitzen 4.3", "FEHLER", f"{d.cid}: sitzt in {len(ohne)} Bild(ern) nicht ueber einer Sitzflaeche ({_bereiche(ohne)})", d.cid, ohne[0])
        elif falsch:
            rep.add("Sitzen 4.3", "WARNUNG", f"{d.cid}: Gesaess mehr als 3 cm von der Sitzflaeche in {len(falsch)} Bild(ern) "
                                             f"({_bereiche(falsch)}); Abstand {erg[d.cid]['abstand_cm']} cm", d.cid, falsch[0])
        else:
            rep.ok("Sitzen 4.3", f"{d.cid}: sitzt in allen {n} Sitzbildern auf der Sitzflaeche (Abstand {erg[d.cid]['abstand_cm'][0]:+.1f} bis "
                                 f"{erg[d.cid]['abstand_cm'][1]:+.1f} cm)")
    return erg


# --------------------------------------------------------------------------- Greifen, Uebergeben, Abstellen
def pruefe_greifen(rep, scene, momente):
    """momente: Liste von dicts {art: 'aufnehmen'|'uebergabe'|'abstellen', name, bild, von: (darsteller, seite) oder None,
    zu: (darsteller, seite) oder None, ort: Weltpunkt oder None}."""
    erg = []
    for m in momente:
        scene.frame_set(m["bild"])
        deps = bpy.context.evaluated_depsgraph_get()
        griff = lambda ds: hand41.griffpunkt(ds[0].rig.evaluated_get(deps), ds[1])[0]
        if m["art"] == "aufnehmen":
            a, b, grenze = griff(m["zu"]), Vector(m["ort"]), 0.05
        elif m["art"] == "uebergabe":
            a, b, grenze = griff(m["von"]), griff(m["zu"]), 0.12          # zwei Haende unter einem 33-cm-Teller
        else:
            a, b, grenze = griff(m["von"]), Vector(m["ort"]), 0.05
        dist = (a - b).length
        status = "OK" if dist <= grenze else ("WARNUNG" if dist <= 0.12 else "FEHLER")
        e = {"art": m["art"], "name": m["name"], "bild": m["bild"], "abstand_cm": round(dist * 100, 1), "status": status}
        erg.append(e)
        text = f"{m['name']}: {m['art']} in Bild {m['bild']} - Hand {dist * 100:.1f} cm vom Ziel (Grenze {grenze * 100:.0f} cm)"
        if status == "OK":
            rep.ok("Greifen 4.3", text)
        else:
            rep.add("Greifen 4.3", status, text, m["name"], m["bild"])
    return erg


# --------------------------------------------------------------------------- Abstand (Figuren untereinander, Tisch)
def pruefe_abstand(rep, D, darsteller, tisch, tisch_r, tisch_z, toleranz=0.9):
    """Koerper zweier Figuren ueberschneiden sich (Abstand der Becken kleiner als 0,9 x Summe der Radien)? Steht ein Bein
    einer stehenden Figur unter der Tischplatte, oder steckt ein Koerper in der Tischplatte?"""
    f0, n = D["f0"], len(D["kamera"])
    erg = {"paare": {}, "tisch": {}}
    for i, a in enumerate(darsteller):
        for b in darsteller[i + 1:]:
            Pa, Pb = D["fig"][a.cid]["welt"]["becken"], D["fig"][b.cid]["welt"]["becken"]
            grenze = toleranz * (a.S["R"] + b.S["R"])
            abst = [(Pa[j].xy - Pb[j].xy).length for j in range(n)]
            schlecht = [f0 + j for j in range(n) if abst[j] < grenze]
            erg["paare"][f"{a.cid}/{b.cid}"] = {"min_m": round(min(abst), 3), "grenze_m": round(grenze, 3), "bilder": len(schlecht)}
            if schlecht:
                rep.add("Abstand 4.3", "WARNUNG", f"{a.cid} und {b.cid}: Koerper ueberschneiden sich in {len(schlecht)} Bild(ern) "
                                                  f"({_bereiche(schlecht)}), kleinster Abstand {min(abst):.2f} m", bild=schlecht[0])
    mitte = Vector((tisch[0], tisch[1]))
    for d in darsteller:
        F = D["fig"][d.cid]
        beine, koerper = [], []
        for j in range(n):
            if d.sitz.bei(f0 + j)[0] < 0.5 and any((F["welt"][f"fuss.{s}"][j].xy - mitte).length < tisch_r + 0.01 for s in "LR"):
                beine.append(f0 + j)
            hp = F["welt"]["becken"][j]
            if hp.z - (d.S["hueft_z"] - d.S["z0"]) < tisch_z and (hp.xy - mitte).length < tisch_r + 0.9 * d.S["R"]:
                koerper.append(f0 + j)
        erg["tisch"][d.cid] = {"bein_unter_platte": len(beine), "koerper_in_platte": len(koerper)}
        if beine:
            rep.add("Abstand 4.3", "WARNUNG", f"{d.cid}: Bein im Stehen unter der Tischplatte in {len(beine)} Bild(ern) ({_bereiche(beine)})",
                    d.cid, beine[0])
        if koerper:
            rep.add("Abstand 4.3", "WARNUNG", f"{d.cid}: Koerper ragt in die Tischplatte in {len(koerper)} Bild(ern) ({_bereiche(koerper)})",
                    d.cid, koerper[0])
    if not any(it["pruefung"] == "Abstand 4.3" and it["status"] != "OK" for it in rep.items):
        rep.ok("Abstand 4.3", f"Keine Figuren ueberschneiden sich, kein Bein unter der Tischplatte, kein Koerper in der Platte "
                              f"({len(darsteller)} Figuren, alle Bilder)")
    return erg


# --------------------------------------------------------------------------- Verdeckte Gesichter im fertigen Film
def pruefe_verdeckung(rep, scene, cam, subjekte, alle, schnitte, f0, f1, namen):
    """Je Einstellung: ist das Gesicht einer Hauptfigur der Einstellung von einer anderen Figur (Kopf oder Koerper)
    verdeckt? Mit der fertigen Kamera, jedes 2. Bild."""
    from . import kamera43
    erg = kamera43.verdeckt_im_film(scene, cam, subjekte, alle, schnitte, f0, f1, schritt=2)
    for i, e in enumerate(erg):
        e["einstellung"] = namen[i]
        if e["verdeckt"]:
            geprueft = len(range(e["von"], e["bis"] + 1, 2))
            rep.add("Verdeckung 4.3", "WARNUNG" if len(e["verdeckt"]) / geprueft > 0.10 else "INFO",
                    f"{namen[i]}: Gesicht ({', '.join(e['subjekte'])}) in {len(e['verdeckt'])} von {geprueft} geprueften Bildern "
                    f"verdeckt ({_bereiche(e['verdeckt'])})", bild=e["verdeckt"][0])
    if not any(e["verdeckt"] for e in erg):
        rep.ok("Verdeckung 4.3", "In keiner Einstellung ist ein Gesicht der Hauptfiguren von einer anderen Figur verdeckt "
                                 "(jedes 2. Bild, Koepfe und Koerper aller Figuren)")
    return erg


# --------------------------------------------------------------------------- Proportion
def pruefe_proportion43(rep, D, darsteller):
    """Laenge des Rumpfknochens (Becken bis Hals) in jedem Bild - muss konstant bleiben. Zum Vergleich das Mass der
    4.1-Pruefung (Abstand Kopfknochen-Becken): Es aendert sich bei starkem Vorbeugen, weil sich der Rumpf um einen Punkt
    4 cm ueber dem Beckenpunkt dreht - die Figur selbst wird dabei nicht laenger oder kuerzer."""
    erg = {}
    for d in darsteller:
        F = D["fig"][d.cid]
        l, l41 = F["rumpf_l"], F["rumpf41_l"]
        abw = max(abs(v / l[0] - 1) for v in l)
        abw41 = max(abs(v / l41[0] - 1) for v in l41)
        erg[d.cid] = {"rumpfknochen_abweichung_prozent": round(abw * 100, 3), "mass41_abweichung_prozent": round(abw41 * 100, 2),
                      "groesste_vorneigung_grad": round(max(abs(v) for v in F["rumpf_neig"]), 1)}
        if abw > 0.005:
            rep.add("Proportion 4.3", "WARNUNG", f"{d.cid}: Rumpfknochen aendert seine Laenge um bis zu {abw * 100:.2f} %", d.cid)
        else:
            rep.ok("Proportion 4.3", f"{d.cid}: Rumpfknochen konstant ({abw * 100:.3f} %); 4.1-Mass schwankt bis {abw41 * 100:.1f} % "
                                     f"bei bis zu {erg[d.cid]['groesste_vorneigung_grad']:.0f} Grad Vorneigung (Drehpunkt-Effekt, keine Proportionsaenderung)")
    return erg
