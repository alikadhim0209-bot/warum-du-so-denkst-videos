"""Kamera-Planer Version 4.5. Braucht bpy.

Der Planer aus 4.4 (Regeln, Suche, Bewertung mit Sichtstrahlen, Korrektur) bleibt; Planer45 erbt davon und aendert:
- Gruppen naeher: engere Raender, mehr Richtungen (bis 40 Grad) - zusammen mit der gestaffelten Aufstellung (sitzend
  vorn, stehend dahinter) werden vier Figuren im Hochformat deutlich groesser.
- Kein unnoetig leerer Bildteil: Abzug, wenn ueber dem hoechsten Kopf mehr als 22 % des Bildes leer bleiben
  (ausser in der Totale).
- Gesten im Bild: Hat eine Einstellung eine wichtige Handbewegung, gehoeren erhobene Haende der gezeigten Figuren mit in
  den Bildrahmen (keine halben Haende am Rand - eine Nahaufnahme ist ein bewusster Ausschnitt).
- Schilder: bei mitfahrender Kamera zaehlt ein angeschnittenes Schild viel staerker; dazu steilere Kamerahoehen, die
  Schilder ganz aus dem Bild lassen.
- Weichere Fahrten: die Bahn der mitfahrenden Kamera wird ueber 19 Bilder gemittelt und laeuft weich an und aus.
- Strassenende: Bildraender duerfen nicht ueber die bebaute Strasse hinaussehen.
- Passanten: ein Passant, der ganz im Bild und neben/hinter den Hauptfiguren zu sehen ist, ist ein Pluspunkt; ein halber
  Passantenkopf am Rand ein Minuspunkt.
"""
import copy
import math

from mathutils import Vector

from .. import camera
from ..v42 import kamera42, strasse42
from ..v44 import kamera44
from ..v44.kamera44 import ASP, SENSOR, Einstellung, proj, regeln  # noqa: F401

GZ = strasse42.GEHWEG_Z
STRASSE_X = (-13.1, 14.0)

ARTEN45 = copy.deepcopy(kamera44.ARTEN)
ARTEN45["gruppe"].update(az=(-40, -30, -20, -10, 0, 10, 20, 30, 40), hoehen=(8, 14, 20, 26), rand={"unten": 0.05, "oben": 0.05, "seite": 0.06})
ARTEN45["mitfahrt"].update(hoehen=(8, 14, 20))
ARTEN45["totale"].update(rand={"unten": 0.08, "oben": 0.20, "seite": 0.08}, weite=1.05)
ARTEN45["zweier"].update(rand={"unten": 0.0, "oben": 0.07, "seite": 0.05})
ARTEN45["nah"].update(hoehen=(2, 6, 10, 18, 26), rand={"unten": 0.0, "oben": 0.10, "seite": 0.10})


class Planer45(kamera44.Planer):
    def __init__(self, *a, **kw):
        super().__init__(*a, **kw)
        self._aktuell = None

    # ------------------------------------------------------------------ Messen: dazu die Haende
    def _messen(self, frames):
        import bpy
        out = {}
        for f in frames:
            if f in self._cache:
                out[f] = self._cache[f]
                continue
            self.scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            bild = {}
            for cid, d in self.D.items():
                if not self._im_spiel(d, f):
                    continue
                m = kamera44._kopf_daten(d, deps)
                re = d.rig.evaluated_get(deps)
                m["haende"] = [(re.matrix_world @ re.pose.bones[f"hand.{s}"].tail).copy() for s in "LR"]
                bild[cid] = m
            out[f] = self._cache[f] = bild
        return out

    _original_punkte = staticmethod(kamera44.punkte_fuer)

    def _punkte(self, art, k):
        pts = Planer45._original_punkte(art, k)
        e = self._aktuell
        if e is not None and getattr(e, "haende", False) and art != "ganz":
            grenze = k["becken"].z + 0.18
            pts += [("kopf", p, 0.09, 0.09) for p in k.get("haende", []) if p.z > grenze]
        return pts

    def _kandidaten(self, e, vorher):
        alt_arten, alt_punkte = kamera44.ARTEN, kamera44.punkte_fuer
        self._aktuell = e
        kamera44.ARTEN = ARTEN45
        kamera44.punkte_fuer = self._punkte
        try:
            kands, frames, M, subj = super()._kandidaten(e, vorher)
        finally:
            kamera44.ARTEN, kamera44.punkte_fuer = alt_arten, alt_punkte
        if e.art == "totale":
            for k in kands:
                k["H"] = max(k["H"], 3.4)
        if e.art == "zweier" and kands:
            # Zwei Figuren fuellen das Hochformat nicht in der Hoehe (die Breite bestimmt den Abstand). Der freie Platz wird
            # verteilt statt ganz nach unten gelegt (in 4.4 standen die Figuren in der oberen Bildhaelfte ueber leerem Pflaster).
            oben = max(M[f][c]["kopf"].z + 1.3 * M[f][c]["R"] for f in M for c in subj if c in M[f])
            boden = min(M[f][c]["z0"] for f in M for c in subj if c in M[f])
            for k in kands:
                if "bahn" not in k and k["H"] > (oben - boden) * 1.18:
                    z = k["ziel"]
                    k["ziel"] = Vector((z.x, z.y, (oben + boden) / 2 + 0.05 * k["H"]))
        if e.art == "gruppe" and kands:
            # Gruppe: die Breite bestimmt die Bildgroesse, darueber bliebe viel leer. Ein Teil davon geht nach unten: die Gruppe
            # rueckt im Bild hoeher (weniger leere Fassade, Fuesse sicher im Bild - gemessen: Gerdas Fuss war angeschnitten).
            for k in kands:
                if "bahn" not in k:
                    z = k["ziel"]
                    k["ziel"] = Vector((z.x, z.y, z.z - 0.07 * k["H"]))
        if e.art == "nah" and kands and subj:
            # Nahaufnahme einer Figur, vor der andere sitzen oder stehen: Bild hoeher legen, damit deren Koepfe und Haare
            # nicht unten ins Bild ragen (gesehen: Gerdas Haar vor Brandts Bauch).
            fm = frames[len(frames) // 2]
            s_ = M[fm].get(subj[0])
            if s_ is not None:
                for k in kands:
                    loc, quat = self._kam(k, fm)
                    vor = quat @ Vector((0, 0, -1))
                    rechts = quat @ Vector((1, 0, 0))
                    davor = False
                    for c, m in M[fm].items():
                        if c in subj:
                            continue
                        v = m["kopf"] - s_["kopf"]
                        if v.dot(vor) < -0.35 and abs(v.dot(rechts)) < 0.62 and v.length < 1.4:
                            davor = True
                    if davor:
                        z = k["ziel"]
                        k["ziel"] = Vector((z.x, z.y, z.z + 0.12 * k["H"]))
        return kands, frames, M, subj

    # ------------------------------------------------------------------ weichere Mitfahrt
    def _mitfahrt_kand(self, e, subj, az, el, A):
        d = self.D[subj[0]]
        frames = list(range(e.von, e.bis + 1))
        M = self._messen(self._bilder(e, 6))
        hoehe = max(M[f][subj[0]]["kopf"].z + 1.35 * M[f][subj[0]]["R"] for f in M) - d.z0
        H = max(2.3, hoehe * 2.05)                          # weiter als in 4.4: die Strasse und ihre Leute ziehen sichtbar vorbei
        roh = {}
        for f in range(e.von - 12, e.bis + 13):
            xs = [d.pos_bei(g) for g in range(f - 9, f + 10)]
            x = sum(p[0] for p in xs) / len(xs)
            y = sum(p[1] for p in xs) / len(xs)
            a, b = d.pos_bei(f - 5), d.pos_bei(f + 5)
            v = Vector((b[0] - a[0], b[1] - a[1], 0.0))
            lead = v.normalized() * min(0.14 * H, v.length * 2.2) if v.length > 1e-4 else Vector((0, 0, 0))
            roh[f] = Vector((x, y, d.z0 + 0.50 * hoehe)) + lead
        bahn = {}
        for f in frames:                                   # zweite Glaettung (auch der Vorhalt laeuft weich an und aus)
            ws = [(roh[g], 0.5 + 0.5 * math.cos(math.pi * (g - f) / 7.0)) for g in range(f - 6, f + 7)]
            s = sum(w for _, w in ws)
            bahn[f] = sum((p * w for p, w in ws), Vector((0, 0, 0))) / s
        return {"az": az, "el": el, "lens": A["lens"], "H": H, "bahn": bahn, "ziel": bahn[frames[len(frames) // 2]], "anker": "fahrt"}

    # ------------------------------------------------------------------ Bewertung: Zusatzregeln 4.5
    def bewerte(self, e, k, frames, M, subj, vorher=None, strahlen=False):
        p, det = super().bewerte(e, k, frames, M, subj, vorher, strahlen)
        n = max(1, len(frames))
        if "schrift_angeschnitten_anteil" in det:
            p += 130 * det["schrift_angeschnitten_anteil"]
        leer, ende, pass_gut, pass_schlecht, hoehen = [], 0, 0, 0, []
        tv = 18.0 / k["lens"]
        for f in frames:
            loc, quat = self._kam(k, f)
            rechts, hoch, vor = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0)), quat @ Vector((0, 0, -1))
            for u in (0.02, 0.98):                           # Bildraender an der Fassade
                r = (vor + rechts * (2 * u - 1) * tv * ASP).normalized()
                if r.y > 1e-3:
                    x = loc.x + r.x * (2.6 - loc.y) / r.y
                    if not (STRASSE_X[0] <= x <= STRASSE_X[1]):
                        ende += 1
            oben, unten = 0.0, 1.0
            for c in subj:
                m = M[f][c]
                a = proj(m["kopf"] + Vector((0, 0, m["R"] * 1.3)), loc, quat, k["lens"])
                b = proj(Vector((m["becken"].x, m["becken"].y, m["z0"])), loc, quat, k["lens"])
                if a is not None and b is not None:
                    oben, unten = max(oben, a[1]), min(unten, b[1])
            if oben > 0:
                leer.append(1.0 - oben)
                hoehen.append(oben - max(0.0, unten))
            hk = [proj(M[f][c]["kopf"], loc, quat, k["lens"]) for c in subj]
            for cid, m in M[f].items():
                if cid in self.haupt:
                    continue
                kp = proj(m["kopf"], loc, quat, k["lens"])
                if kp is None:
                    continue
                rx = m["R"] * 1.1 / kp[2] * k["lens"] / SENSOR / ASP
                hinter_kopf = any(h is not None and math.hypot((kp[0] - h[0]) * ASP, kp[1] - h[1]) < 2.3 * rx * ASP * h[2] / kp[2] + rx * ASP
                                  for h in hk)
                if rx < kp[0] < 1 - rx and 0.05 < kp[1] < 0.95 and not hinter_kopf:
                    pass_gut += 1
                elif (-rx < kp[0] < 1 + rx and 0 < kp[1] < 1) or hinter_kopf:
                    pass_schlecht += 1
        if ende:
            p += 400 * ende / (2 * n)
            det["strassenende"] = ende
        # Wer spricht, soll sein Gesicht zeigen: Abzug je Sprecher der Einstellung, wenn die Kamera mehr als 50 Grad seitlich
        # oder hinter ihm steht (bei zwei Sprechern gewinnt die Richtung, aus der BEIDE Gesichter zu sehen sind)
        sp = getattr(e, "sprecher", None)
        sprecher = [c for c in (getattr(e, "sprecher_alle", None) or ([sp] if sp else [])) if c in self.D]
        if e.art in ("zweier", "nah", "gruppe") and sprecher and frames:
            fm = frames[len(frames) // 2]
            loc, quat = self._kam(k, fm)
            winkel_alle = []
            for c in sprecher:
                if c not in M[fm]:
                    continue
                h = math.radians(self.D[c].dreh.bei(fm)[0])
                zur = loc - M[fm][c]["kopf"]
                zur.z = 0.0
                if zur.length > 1e-6:
                    cosw = max(-1.0, min(1.0, Vector((math.sin(h), -math.cos(h), 0.0)).dot(zur.normalized())))
                    winkel = math.degrees(math.acos(cosw))
                    winkel_alle.append(round(winkel, 1))
                    p += 0.6 * max(0.0, winkel - 50.0)
            if winkel_alle:
                det["sprecher_winkel"] = winkel_alle
        # Nahaufnahme: ein fremdes Gesicht, das halb am Bildrand haengt (Mitte im Bild, Kopf angeschnitten), stoert mehr als
        # eine Schulter oder Haare - es sei denn, es steckt hinter dem Kopf der gezeigten Figur
        if e.art == "nah":
            halb = 0
            for f in frames:
                loc, quat = self._kam(k, f)
                hk = [(proj(M[f][c]["kopf"], loc, quat, k["lens"]), M[f][c]["R"]) for c in subj if c in M[f]]
                for cid, m in M[f].items():
                    if cid in subj:
                        continue
                    kp = proj(m["kopf"], loc, quat, k["lens"])
                    if kp is None or not (0.0 < kp[0] < 1.0 and 0.0 < kp[1] < 1.0):
                        continue
                    ry = m["R"] * 1.1 / kp[2] * k["lens"] / SENSOR
                    rx = ry / ASP
                    if not (kp[0] < rx or kp[0] > 1 - rx or kp[1] < ry or kp[1] > 1 - ry):
                        continue
                    versteckt = any(h_ is not None and math.hypot((kp[0] - h_[0]) * ASP, kp[1] - h_[1]) < 0.8 * r_ * 1.1 / h_[2] * k["lens"] / SENSOR
                                    and kp[2] > h_[2] for h_, r_ in hk)
                    halb += 0 if versteckt else 1
            if halb:
                p += 260.0 * halb / n
                det["halbes_gesicht_am_rand"] = halb
            # ... und ein fremder Kopf VOR der gezeigten Figur gehoert in eine Bildecke, nicht in die Bildmitte
            mitte = 0
            for f in frames:
                loc, quat = self._kam(k, f)
                sk = [M[f][c]["kopf"] for c in subj if c in M[f]]
                if not sk:
                    continue
                ds = (sk[0] - loc).length
                for cid, m in M[f].items():
                    if cid in subj:
                        continue
                    kp = proj(m["kopf"], loc, quat, k["lens"])
                    if kp is None:
                        continue
                    ry = m["R"] * 1.25 / kp[2] * k["lens"] / SENSOR
                    if (m["kopf"] - loc).length < ds - 0.3 and abs(kp[0] - 0.5) < 0.27 and -ry < kp[1] < 1.0:
                        mitte += 1
            if mitte:
                p += 220.0 * mitte / n
                det["kopf_vorn_in_der_mitte"] = mitte
        if leer and e.art not in ("totale", "mitfahrt"):
            ueber = max(0.0, sum(leer) / len(leer) - 0.22)
            p += 90 * ueber
            det["leer_oben"] = round(sum(leer) / len(leer), 3)
        if hoehen:
            det["figuren_hoehe"] = round(sum(hoehen) / len(hoehen), 3)
            if e.art == "gruppe":
                p -= 40 * det["figuren_hoehe"]
            elif e.art == "zweier":                           # zwei Figuren moeglichst gross (schraeg gesehen ruecken sie zusammen)
                p -= 60 * det["figuren_hoehe"]
        p -= 22 * min(1.0, pass_gut / n)
        p += 30 * pass_schlecht / n
        det["passanten_im_bild"] = round(pass_gut / n, 2)
        return p, det

    def anwenden(self):
        alt = kamera44.ARTEN
        kamera44.ARTEN = ARTEN45
        try:
            return super().anwenden()
        finally:
            kamera44.ARTEN = alt


def messe_komposition(planer, schritt=4):
    """Je Einstellung mit der fertigen Kamera: Hoehe der gezeigten Figuren im Bild (Anteil), leerer Bildteil ueber den
    Koepfen, Lage der Gesichter (Mittel der Kopfpositionen waagrecht)."""
    out = []
    lens = planer.cam.data.lens
    for e in planer.einstellungen:
        frames = list(range(e.von, e.bis + 1, schritt))
        M = planer._messen(frames)
        hs, leer, xs = [], [], []
        for f in frames:
            planer.scene.frame_set(f)
            mw = planer.cam.matrix_world
            loc, quat, lens = mw.translation.copy(), mw.to_quaternion(), planer.cam.data.lens
            oben, unten = 0.0, 1.0
            for c in e.subjekte:
                if c not in M[f]:
                    continue
                m = M[f][c]
                a = proj(m["kopf"] + Vector((0, 0, m["R"] * 1.3)), loc, quat, lens)
                b = proj(Vector((m["becken"].x, m["becken"].y, m["z0"])), loc, quat, lens)
                kp = proj(m["kopf"], loc, quat, lens)
                if a is None or b is None or kp is None:
                    continue
                oben, unten = max(oben, a[1]), min(unten, b[1])
                xs.append(kp[0])
            if oben > 0:
                hs.append(min(1.0, oben) - max(0.0, unten))
                leer.append(max(0.0, 1.0 - oben))
        if hs:
            out.append({"einstellung": e.name, "art": e.art, "figuren_hoehe": round(sum(hs) / len(hs), 3),
                        "leer_oben": round(sum(leer) / len(leer), 3), "gesichter_x": round(sum(xs) / len(xs), 3) if xs else None})
    return out
