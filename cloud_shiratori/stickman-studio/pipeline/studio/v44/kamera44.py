"""Kamera-Planer Version 4.4. Braucht bpy.

Aus den Takten der Geschichte (Ort, Dialogsatz, Bewegung, Reaktion, Schluss) waehlt der Planer selbst die Art jeder
Einstellung und sucht dann die beste Kamera:

Regeln fuer die Art
- Szenenanfang ohne Bewegung hinein: Totale (der Ort wird gezeigt).
- Eine Hauptfigur rennt oder geht laenger als 1,2 s, waehrend niemand spricht: mitfahrende Kamera (Halbtotale).
- Dialogsatz: Nahaufnahme nur bei starkem Gefuehl (Ausdruck >= 0,65) und nur, wenn im Satz keine wichtige
  Handbewegung liegt; Satz an alle: Gruppe; sonst Zweier mit dem Gespraechspartner.
- "Ankunft": Sprecher vorn, die ankommende Figur hinten (Tiefe statt Gleichgewicht).
- Schluss: Gruppe. Einstellungen unter 1,2 s werden mit der Nachbarin zusammengelegt.

Bewertung jeder Kamera (alles gemessen, Bild fuer Bild an Stichproben)
- Bildrahmen nach den echten Posen (Kopf mit Haaren, Fuesse oder Schnittlinie), fuer 9:16 berechnet.
- Verdeckte Gesichter: durch Figuren (Kugeln fuer Kopf und Koerper, wie 4.3) UND durch die Umgebung (Sichtstrahlen
  von der Kamera zu drei Punkten jedes Gesichts - trifft der Strahl etwas anderes, ist das Gesicht verdeckt).
- Vordergrund: Figuren, die gross vor der Kamera stehen (4.3-Regel), und Gegenstaende, die nah vor der Kamera durchs
  Bild ragen (Sichtstrahlen durch ein Raster im Bild).
- Angeschnittene Figuren: eine Figur, die nicht zur Einstellung gehoert, darf nicht halb am Bildrand haengen.
- Schilder: ganz im Bild oder ganz draussen (4.2-Regel).
- Gestaltung: Zweier ausgewogen (Kopfgroessen, Abstand im Bild), Gesichter zur Kamera, Groesse der Figuren.
- Anschluss: keine Achsenspruenge (Reihenfolge zweier Figuren im Bild bleibt), kein Sprung auf fast dieselbe
  Einstellung (mindestens 15 Grad oder 25 % Groessenunterschied), Kamera nicht in Hauswand, Boden, Hindernis oder Figur.
"""
import math

import bpy
from mathutils import Vector

from .. import camera
from ..v3.motion3 import wrap
from ..v42 import kamera42, strasse42
from ..v43 import kamera43

SENSOR = 36.0
ASP = 9.0 / 16.0
GZ = strasse42.GEHWEG_Z
Y_FASSADE = 2.60
MIN_DAUER = 36

ARTEN = {
    "totale": {"lens": 30, "hoehen": (8, 12, 16), "az": (-20, -10, 0, 10, 20), "punkte": "ganz",
               "rand": {"unten": 0.08, "oben": 0.28, "seite": 0.08}, "weite": 1.12},
    "halbtotale": {"lens": 38, "hoehen": (6, 10, 14), "az": (-45, -30, -15, 0, 15, 30, 45), "punkte": "ganz",
                   "rand": {"unten": 0.05, "oben": 0.10, "seite": 0.12}, "weite": 1.0},
    "zweier": {"lens": 42, "hoehen": (4, 8, 12), "az": (-40, -30, -20, -10, 0, 10, 20, 30, 40), "punkte": "huefte",
               "rand": {"unten": 0.0, "oben": 0.08, "seite": 0.08}, "weite": 1.0},
    "gruppe": {"lens": 36, "hoehen": (8, 12, 16), "az": (-30, -20, -10, 0, 10, 20, 30), "punkte": "ganz",
               "rand": {"unten": 0.05, "oben": 0.08, "seite": 0.06}, "weite": 1.0},
    "nah": {"lens": 50, "hoehen": (2, 6, 10), "az": (-40, -25, -10, 0, 10, 25, 40), "punkte": "brust",
            "rand": {"unten": 0.0, "oben": 0.12, "seite": 0.10}, "weite": 1.0},
    "ankunft": {"lens": 40, "hoehen": (6, 10, 14), "az": (-50, -40, -30, -20, 20, 30, 40, 50), "punkte": "ganz",
                "rand": {"unten": 0.05, "oben": 0.10, "seite": 0.08}, "weite": 1.0},
    "mitfahrt": {"lens": 40, "hoehen": (4, 8, 14), "az": (30, 45, 60), "punkte": "ganz",
                 "rand": {"unten": 0.06, "oben": 0.10, "seite": 0.20}, "weite": 1.0},
}


# --------------------------------------------------------------------------- Einstellung
class Einstellung:
    def __init__(self, art, von, bis, subjekte, szene, quelle="", haende=False, sprecher=None):
        self.art, self.von, self.bis = art, von, bis
        self.subjekte = list(subjekte)
        self.szene, self.quelle, self.haende, self.sprecher = szene, quelle, haende, sprecher
        self.nr = 0
        self.wahl = None
        self.verboten = []
        self.kandidaten = []
        self.notiz = []

    @property
    def name(self):
        return f"{self.nr} {self.art} ({'/'.join(self.subjekte)})"

    def dauer(self):
        return self.bis - self.von + 1


def regeln(takte, szenen_figuren, ende):
    """Takte -> Einstellungen. takte: Liste von dicts (von, bis, art, szene, sprecher, partner, ausdruck, an, haende,
    bewegt, kommt). Gibt die Liste der Einstellungen (mit Begruendung in 'quelle')."""
    out = []
    for t in sorted(takte, key=lambda t: t["von"]):
        sz = t["szene"]
        alle = szenen_figuren[sz]
        if t["art"] == "ort":
            e = Einstellung("totale", t["von"], t["bis"], alle, sz, "Szenenanfang: Ort zeigen")
        elif t["art"] == "bewegung":
            e = Einstellung("mitfahrt", t["von"], t["bis"], [t["bewegt"]], sz, f"{t['bewegt']} bewegt sich, niemand spricht")
        elif t["art"] == "ankunft":
            e = Einstellung("ankunft", t["von"], t["bis"], [t["sprecher"], t["kommt"]], sz,
                            f"{t['kommt']} kommt an, {t['sprecher']} spricht", sprecher=t["sprecher"])
        elif t["art"] == "schluss":
            e = Einstellung("gruppe", t["von"], t["bis"], alle, sz, "Schluss: alle")
        elif t["art"] == "gruppe":
            e = Einstellung("gruppe", t["von"], t["bis"], alle, sz, t.get("grund", "Gruppe"))
        else:
            sp = t["sprecher"]
            if t.get("ausdruck", 0.0) >= 0.70 and not t.get("haende"):
                e = Einstellung("nah", t["von"], t["bis"], [sp], sz, f"Satz {t.get('nr')}: sehr starkes Gefuehl ({t['ausdruck']:.2f})", sprecher=sp)
            elif t.get("an") == "alle" and len(alle) >= 3:
                e = Einstellung("gruppe", t["von"], t["bis"], alle, sz, f"Satz {t.get('nr')} an alle", sprecher=sp)
            elif t.get("ausdruck", 0.0) >= 0.65 and not t.get("haende"):
                e = Einstellung("nah", t["von"], t["bis"], [sp], sz, f"Satz {t.get('nr')}: starkes Gefuehl ({t['ausdruck']:.2f})", sprecher=sp)
            else:
                p = t.get("partner") or [c for c in alle if c != sp][:1]
                e = Einstellung("zweier", t["von"], t["bis"], [sp] + list(p[:1]), sz, f"Satz {t.get('nr')}: Gespraech", t.get("haende", False), sp)
        e.haende = e.haende or t.get("haende", False)
        out.append(e)
    # Luecken schliessen (jede Einstellung reicht bis zur naechsten)
    for a, b in zip(out, out[1:]):
        a.bis = b.von - 1
    out[-1].bis = ende
    # gleiche Art und gleiche Figuren hintereinander: zusammenlegen
    zus = [out[0]]
    for e in out[1:]:
        v = zus[-1]
        if e.art == v.art and set(e.subjekte) == set(v.subjekte) and e.szene == v.szene and e.art != "mitfahrt" and v.dauer() < 150:
            v.bis = e.bis
            v.quelle += " + " + e.quelle
            v.haende = v.haende or e.haende
        else:
            zus.append(e)
    # zu kurze Einstellungen mit der Nachbarin derselben Szene zusammenlegen
    geaendert = True
    while geaendert:
        geaendert = False
        for i, e in enumerate(zus):
            if e.dauer() >= MIN_DAUER or len(zus) == 1:
                continue
            nb = [j for j in (i - 1, i + 1) if 0 <= j < len(zus) and zus[j].szene == e.szene and zus[j].art != "mitfahrt"]
            if not nb:
                continue
            j = max(nb, key=lambda j: zus[j].dauer())
            n = zus[j]
            n.von, n.bis = min(n.von, e.von), max(n.bis, e.bis)
            n.subjekte = list(dict.fromkeys(n.subjekte + [c for c in e.subjekte if c not in n.subjekte]))
            if len(n.subjekte) > 2 and n.art in ("zweier", "nah"):
                n.art = "gruppe"
            elif len(n.subjekte) == 2 and n.art == "nah":
                n.art = "zweier"
            n.quelle += f" + (zu kurz: {e.quelle})"
            n.haende = n.haende or e.haende
            del zus[i]
            geaendert = True
            break
    for k, e in enumerate(zus, 1):
        e.nr = k
    return zus


# --------------------------------------------------------------------------- Messen
def _kopf_daten(d, deps):
    re = d.rig.evaluated_get(deps)
    mw = re.matrix_world
    c = d.kopf_welt(deps)
    g = mw @ re.pose.bones["gesicht"].head
    tb = re.pose.bones["torso"]
    fuesse = []
    for s in "LR":
        for teil in ("head", "tail"):
            p = mw @ getattr(re.pose.bones[f"foot.{s}"], teil)
            fuesse.append(Vector((p.x, p.y, max(d.z0, p.z - 0.045))))
    return {"kopf": c.copy(), "gesicht": (g - c).normalized() if (g - c).length > 1e-6 else Vector((0, -1, 0)),
            "koerper": (mw @ ((tb.head + tb.tail) * 0.5)).copy(), "becken": (mw @ re.pose.bones["hips"].head).copy(),
            "fuesse": fuesse, "R": d.S["R"], "sx": d.S.get("kopf_sx", 1.0), "z0": d.z0, "hz": d.S["hueft_z"]}


def proj(p, loc, quat, lens):
    return kamera42.projektion(p, loc, quat, lens)


def punkte_fuer(art, k):
    """Rahmenpunkte (art, p, rx, rz) einer Figur fuer eine Einstellungsart."""
    R = k["R"]
    kopf = ("kopf", k["kopf"], R * k["sx"] * 1.15, R * 1.62)
    if art == "ganz":
        return [kopf] + [("fuss", p, 0.035, 0.0) for p in k["fuesse"]]
    if art == "huefte":
        b = k["becken"]
        return [kopf, ("fuss", Vector((b.x, b.y, k["z0"] + 0.40 * k["hz"])), R * 1.05, 0.0)]
    c = k["kopf"]
    return [kopf, ("fuss", Vector((c.x, c.y, c.z - 2.05 * R)), R * 1.15, 0.0)]


def _grenzen(punkte, loc, quat, lens):
    xs, ys = [], []
    k = lens / SENSOR
    for art, p, rx, rz in punkte:
        pr = proj(p, loc, quat, lens)
        if pr is None:
            return None
        dx, dz = rx / pr[2] * k / ASP, rz / pr[2] * k
        xs += [pr[0] - dx, pr[0] + dx]
        ys += [pr[1] - (0.0 if art == "fuss" else dz), pr[1] + dz]
    return min(xs), max(xs), min(ys), max(ys)


def rahmen44(punkte, az, el, lens, unten, oben, seite, anker="unten", mitte_x=0.5):
    """Wie kamera42.rahmen_genau; anker='oben' haelt die Koepfe am oberen Rand (Platz, den die Breite erzwingt, geht dann
    nach unten statt in den Himmel) - fuer Zweier und Nahaufnahmen."""
    alle = [p for _, p, _, _ in punkte]
    ziel = sum(alle, Vector((0, 0, 0))) / len(alle)
    zmin, zmax = min(p.z for p in alle), max(p.z for p in alle)
    H = max(0.6, (zmax - zmin) * 1.8)
    ziel.z = (zmin + zmax) / 2
    for _ in range(70):
        loc, quat = camera.solve(ziel, H, az, el, 0.0, lens)
        g = _grenzen(punkte, loc, quat, lens)
        if g is None:
            H *= 1.5
            continue
        x0, x1, y0, y1 = g
        s = max((x1 - x0) / (1 - 2 * seite), (y1 - y0) / (1 - unten - oben))
        rechts, hoch = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0))
        ziel += rechts * (((x0 + x1) / 2 - mitte_x) * H * ASP)
        if anker == "oben":
            ziel += hoch * ((y1 - (1 - oben)) * H)
        else:
            ziel += hoch * ((y0 - unten) * H)
        H *= 0.35 + 0.65 * s
        if abs(s - 1) < 0.002 and abs((x0 + x1) / 2 - mitte_x) < 0.002:
            break
    return ziel, H


# --------------------------------------------------------------------------- Planer
class Planer:
    def __init__(self, scene, cam, darsteller, welt, schriften, haupt, az_grenze=72.0, log=None):
        self.scene, self.cam, self.welt = scene, cam, welt
        self.D = {d.cid: d for d in darsteller}
        self.schriften = schriften
        self.haupt = set(haupt)
        self.az_grenze = az_grenze
        self.einstellungen = []
        self.log = log if log is not None else []
        self._cache = {}

    # ------------------------------------------------------------------ Stichproben
    def _bilder(self, e, n=8):
        if e.dauer() <= 8:
            return [e.von, e.bis]
        schritt = max(4, e.dauer() // n)
        fr = list(range(e.von + 2, e.bis - 1, schritt)) + [e.bis - 1]
        return sorted(set(fr))

    def _messen(self, frames):
        out = {}
        for f in frames:
            if f in self._cache:
                out[f] = self._cache[f]
                continue
            self.scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            out[f] = self._cache[f] = {cid: _kopf_daten(d, deps) for cid, d in self.D.items() if self._im_spiel(d, f)}
        return out

    def _im_spiel(self, d, f):
        x, y = d.pos_bei(f)
        return abs(x) < 30 and -6 < y < 6

    # ------------------------------------------------------------------ Kandidaten
    def _kandidaten(self, e, vorher):
        A = ARTEN[e.art]
        frames = self._bilder(e)
        M = self._messen(frames)
        subj = [c for c in e.subjekte if all(c in M[f] for f in frames)]
        if not subj:
            subj = e.subjekte[:1]
        azs = list(A["az"])
        if e.art in ("nah", "halbtotale"):
            d = self.D[subj[0]]
            h = d.dreh.bei((e.von + e.bis) // 2)[0]
            azs = [wrap(h + a) for a in A["az"]]
        if e.art == "mitfahrt":
            d = self.D[subj[0]]
            a0, a1 = d.pos_bei(e.von), d.pos_bei(e.bis)
            hm = math.degrees(math.atan2(a1[0] - a0[0], -(a1[1] - a0[1])))
            azs = [wrap(hm + s * a) for a in (30, 45, 60) for s in (-1, 1)]
        if e.art == "ankunft":
            azs = [-30, -20, -10, 0, 10, 20, 30]
        azs = [a for a in azs if abs(wrap(a)) <= self.az_grenze]
        if not azs:
            azs = [max(-self.az_grenze, min(self.az_grenze, wrap(a))) for a in A["az"][:3]]
        kands = []
        for az in sorted(set(round(a, 1) for a in azs)):
            for el in A["hoehen"]:
                if e.art == "mitfahrt":
                    kands.append(self._mitfahrt_kand(e, subj, az, el, A))
                    continue
                pk = []
                for f, c in self._rahmen_bilder(e, frames, subj):
                    pk += punkte_fuer(A["punkte"], M[f][c])
                anker = "oben" if A["punkte"] in ("huefte", "brust") else "unten"
                ziel, H = rahmen44(pk, az, el, A["lens"], anker=anker, **A["rand"])
                H *= A["weite"]
                if e.art == "totale":
                    H = max(H, 4.0)
                kands.append({"az": az, "el": el, "lens": A["lens"], "ziel": ziel, "H": H, "anker": anker})
        kands = [k for k in kands if k is not None and not any(self._gleich(k, v) for v in e.verboten)]
        return kands, frames, M, subj

    def _bewegt(self, c, f):
        d = self.D[c]
        return any(ph["fs"] - 2 <= f <= ph["fe"] + 4 for ph in d.gehen_phasen + d.lauf_phasen)

    def _rahmen_bilder(self, e, frames, subj):
        """(Bild, Figur)-Paare fuer den Bildrahmen: Figuren, die waehrend der Einstellung erst ankommen, zaehlen nur in den
        Bildern, in denen sie stehen (sie duerfen ins Bild hereinkommen); bei der Ankunft zaehlt die ankommende Figur nur
        im letzten Drittel."""
        out = []
        for c in subj:
            if e.art == "ankunft" and c == subj[-1]:
                fr = [f for f in frames if f >= e.von + 0.66 * e.dauer()] or frames[-1:]
            elif e.art in ("gruppe", "zweier", "totale", "halbtotale", "nah"):
                fr = [f for f in frames if not self._bewegt(c, f)] or frames[-1:]
            else:
                fr = frames
            out += [(f, c) for f in fr]
        return out

    @staticmethod
    def _gleich(a, b):
        return abs(wrap(a["az"] - b["az"])) < 1 and abs(a["el"] - b["el"]) < 1

    def _mitfahrt_kand(self, e, subj, az, el, A):
        d = self.D[subj[0]]
        frames = list(range(e.von, e.bis + 1))
        M = self._messen(self._bilder(e, 6))
        hoehe = max(M[f][subj[0]]["kopf"].z + 1.35 * M[f][subj[0]]["R"] for f in M) - d.z0
        H = max(1.85, hoehe * 1.62)
        bahn = {}
        for f in frames:
            xs = [d.pos_bei(g) for g in range(f - 5, f + 6)]
            x = sum(p[0] for p in xs) / len(xs)
            y = sum(p[1] for p in xs) / len(xs)
            a, b = d.pos_bei(f - 3), d.pos_bei(f + 3)
            v = Vector((b[0] - a[0], b[1] - a[1], 0.0))
            lead = v.normalized() * min(0.16 * H, v.length * 4.0) if v.length > 1e-4 else Vector((0, 0, 0))
            bahn[f] = Vector((x, y, d.z0 + 0.50 * hoehe)) + lead
        return {"az": az, "el": el, "lens": A["lens"], "H": H, "bahn": bahn, "ziel": bahn[frames[len(frames) // 2]], "anker": "fahrt"}

    def _kam(self, k, f):
        if k.get("echt"):                                  # die tatsaechlich gesetzte Kamera (Pruefung)
            self.scene.frame_set(f)
            mw = self.cam.matrix_world
            return mw.translation.copy(), mw.to_quaternion()
        ziel = k["bahn"][min(k["bahn"], key=lambda g: abs(g - f))] if "bahn" in k else k["ziel"]
        return camera.solve(ziel, k["H"], k["az"], k["el"], 0.0, k["lens"])

    # ------------------------------------------------------------------ Bewertung
    def bewerte(self, e, k, frames, M, subj, vorher=None, strahlen=False):
        """Gibt (punkte, details). Kleiner ist besser. Harte Fehler kosten 1000 und mehr."""
        det = {"verdeckt_figur": 0, "verdeckt_umgebung": 0, "vordergrund": 0, "vordergrund_objekt": 0, "angeschnitten": [],
               "gesicht_weg": 0, "kamera_ungueltig": 0, "schrift_ok": True}
        groessen, bal, trennung = [], [], []
        for f in frames:
            loc, quat = self._kam(k, f)
            kug = [(cid, art, p, r) for cid, m in M[f].items()
                   for art, p, r in (("kopf", m["kopf"], m["R"]), ("koerper", m["koerper"], m["R"] * 0.95))]
            schutz = self.haupt & set(M[f])
            if kamera43._verdeckt(kug, subj, loc, quat, k["lens"], schuetzen=schutz):
                det["verdeckt_figur"] += 1
            # Kamera gueltig?
            if loc.y > Y_FASSADE - 0.15 or loc.z < GZ + 0.25:
                det["kamera_ungueltig"] += 1
            elif loc.z < GZ + 1.6 and self.welt.abstand(loc.x, loc.y) < 0.12 and self.welt.y0 < loc.y < self.welt.y1:
                det["kamera_ungueltig"] += 1
            for cid, m in M[f].items():
                if (m["koerper"] - loc).length < 0.45 + m["R"]:
                    det["kamera_ungueltig"] += 1
            # Angeschnitten (nicht zur Einstellung gehoerende Figuren)
            for cid, m in M[f].items():
                if cid in subj:
                    continue
                kp = proj(m["kopf"], loc, quat, k["lens"])
                if kp is None:
                    continue
                rx = m["R"] * 1.1 / kp[2] * k["lens"] / SENSOR / ASP
                ry = m["R"] * 1.3 / kp[2] * k["lens"] / SENSOR
                waag = (kp[0] - rx < 0.0 < kp[0] + rx) or (kp[0] - rx < 1.0 < kp[0] + rx)
                senk = (kp[1] - ry < 1.0 < kp[1] + ry)
                im_bild = -rx < kp[0] < 1 + rx and kp[1] - ry < 1.0 and kp[1] + ry > 0.0
                if im_bild and (waag or senk):
                    det["angeschnitten"].append((cid, f))
            # Gestaltung
            gs = []
            for c in subj:
                m = M[f][c]
                pr = proj(m["kopf"], loc, quat, k["lens"])
                if pr is None:
                    det["verdeckt_figur"] += 1
                    continue
                gs.append((m["R"] / pr[2] * k["lens"] / SENSOR, pr[0]))
                w = math.degrees(m["gesicht"].angle(loc - m["kopf"]))
                if w > (60 if e.art == "nah" else 90):
                    det["gesicht_weg"] += 1
            if gs:
                groessen.append(max(g[0] for g in gs))
            if e.art == "zweier" and len(gs) == 2:
                bal.append(min(gs[0][0], gs[1][0]) / max(gs[0][0], gs[1][0]))
                trennung.append(abs(gs[0][1] - gs[1][1]))
        n = len(frames)
        if self.schriften is not None and "bahn" not in k:
            det["schrift_ok"] = kamera42.schrift_ok(self.schriften, k["ziel"], k["H"], k["az"], k["el"], k["lens"]) and \
                kamera42.schrift_ok(self.schriften, k["ziel"], k["H"] * 0.96, k["az"], k["el"], k["lens"])
        elif self.schriften is not None:
            ab = sum(not kamera42.schrift_ok(self.schriften, k["bahn"][f], k["H"], k["az"], k["el"], k["lens"]) for f in frames)
            det["schrift_angeschnitten_anteil"] = round(ab / n, 2)
        if strahlen:
            self._strahlen(e, k, frames, M, subj, det)
        p = 0.0
        p += 10000 * (det["kamera_ungueltig"] > 0)
        p += 1000 * (det["verdeckt_figur"] / n > 0.10) + 300 * det["verdeckt_figur"] / n
        p += 1000 * (det["verdeckt_umgebung"] / max(1, n * len(subj)) > 0.15) + 400 * det["verdeckt_umgebung"] / max(1, n * len(subj))
        p += 1000 * (det["vordergrund_objekt"] / n > 0.25) + 120 * det["vordergrund_objekt"] / n
        haupt_ang = [(c, f) for c, f in det["angeschnitten"] if c in self.haupt]
        neben_ang = [(c, f) for c, f in det["angeschnitten"] if c not in self.haupt]
        p += 200 * len({c for c, _ in haupt_ang}) + 300 * len(haupt_ang) / n + 30 * len(neben_ang) / n
        p += 0 if det["schrift_ok"] else 25
        p += 40 * det.get("schrift_angeschnitten_anteil", 0.0)
        p += 120 * det["gesicht_weg"] / max(1, n * len(subj))
        if groessen and e.art not in ("totale",):
            p -= 60 * min(groessen)
        if bal:
            b = min(bal)
            p += 60 * max(0.0, 0.8 - b)
            t = min(trennung)
            p += 40 * max(0.0, 0.22 - t) + 40 * max(0.0, max(trennung) - 0.72)
            det["gleichgewicht"] = round(b, 2)
            det["trennung"] = [round(min(trennung), 2), round(max(trennung), 2)]
        if vorher is not None and vorher.wahl is not None:
            v = vorher.wahl
            gleich = len(set(vorher.subjekte) & set(e.subjekte)) >= min(2, len(e.subjekte), len(vorher.subjekte))
            daz = abs(wrap(k["az"] - v["az"]))
            gr = max(k["H"], v["H"]) / max(1e-6, min(k["H"], v["H"]))
            if gleich and daz < 15 and gr < 1.25:
                p += 80
                det["sprung"] = True
            p += 8 * daz / 90.0
            p += 300 * self._achse_verletzt(e, k, vorher)
        det["groesse"] = round(min(groessen), 3) if groessen else None
        return p, det

    def _achse_verletzt(self, e, k, vorher):
        """Zwei Figuren, die in beiden Einstellungen zu sehen sind, duerfen im Bild nicht die Seite tauschen."""
        gem = [c for c in e.subjekte if c in vorher.subjekte]
        if len(gem) < 2:
            return 0
        a, b = gem[0], gem[1]
        f1, f2 = vorher.bis, e.von
        M = self._messen([f1, f2])
        if a not in M[f1] or b not in M[f1] or a not in M[f2] or b not in M[f2]:
            return 0
        l1, q1 = self._kam(vorher.wahl, f1)
        l2, q2 = self._kam(k, f2)
        pa1, pb1 = proj(M[f1][a]["kopf"], l1, q1, vorher.wahl["lens"]), proj(M[f1][b]["kopf"], l1, q1, vorher.wahl["lens"])
        pa2, pb2 = proj(M[f2][a]["kopf"], l2, q2, k["lens"]), proj(M[f2][b]["kopf"], l2, q2, k["lens"])
        if None in (pa1, pb1, pa2, pb2):
            return 0
        if abs(pa1[0] - pb1[0]) < 0.05 or abs(pa2[0] - pb2[0]) < 0.05:
            return 0
        return int((pa1[0] < pb1[0]) != (pa2[0] < pb2[0]))

    def _strahlen(self, e, k, frames, M, subj, det):
        """Sichtstrahlen: Gesichter (Mitte, links, rechts) und ein Raster im Bild fuer Gegenstaende im Vordergrund."""
        scene = self.scene
        for f in frames:
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            loc, quat = self._kam(k, f)
            rechts, hoch, vor = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0)), quat @ Vector((0, 0, -1))
            d_subj = []
            for c in subj:
                m = M[f][c]
                d_subj.append((m["kopf"] - loc).length)
                for off in (Vector((0, 0, 0)), rechts * m["R"] * 0.45, -rechts * m["R"] * 0.45):
                    ziel = m["kopf"] + off - m["gesicht"] * 0.0
                    v = ziel - loc
                    hit, pos, nrm, idx, ob, mat = scene.ray_cast(deps, loc, v.normalized(), distance=max(0.01, v.length - m["R"] * 0.6))
                    if hit and not self._gehoert(ob, c):
                        det["verdeckt_umgebung"] += 1
                        det.setdefault("verdecker", {}).setdefault(ob.name, 0)
                        det["verdecker"][ob.name] += 1
            if not d_subj:
                continue
            dmin = min(d_subj)
            tv = 18.0 / k["lens"]
            th = tv * ASP
            treffer = 0
            for u in (0.15, 0.5, 0.85):
                for v_ in (0.12, 0.32, 0.52, 0.72, 0.9):
                    r = (vor + rechts * (2 * u - 1) * th + hoch * (2 * v_ - 1) * tv).normalized()
                    hit, pos, nrm, idx, ob, mat = scene.ray_cast(deps, loc, r, distance=dmin * 0.55)
                    if hit and not ob.get("studio_figur") and pos.z > GZ + 0.05 and not ob.get("studio_boden"):
                        treffer += 1
                        det.setdefault("vordergrund_namen", {}).setdefault(ob.name, 0)
                        det["vordergrund_namen"][ob.name] += 1
            if treffer >= 2:
                det["vordergrund_objekt"] += 1

    @staticmethod
    def _gehoert(ob, cid):
        o = ob
        while o is not None:
            if o.get("studio_figur") == cid:
                return True
            if o.type == "ARMATURE" and o.get("studio_figur") is None and cid in o.name:
                return True
            o = o.parent
        return False

    # ------------------------------------------------------------------ Suche
    def waehle(self, e, vorher=None, behalte=8):
        kands, frames, M, subj = self._kandidaten(e, vorher)
        if not kands:
            e.notiz.append("keine Kandidaten")
            return None
        grob = sorted(((self.bewerte(e, k, frames, M, subj, vorher)[0], i) for i, k in enumerate(kands)))[:behalte]
        fein = []
        for _, i in grob:
            p, det = self.bewerte(e, kands[i], frames, M, subj, vorher, strahlen=True)
            fein.append((p, i, det))
        fein.sort(key=lambda t: t[0])
        p, i, det = fein[0]
        e.wahl = dict(kands[i], punkte=round(p, 1), det=det)
        e.kandidaten = [(round(pp, 1), kands[ii]["az"], kands[ii]["el"]) for pp, ii, _ in fein]
        return e.wahl

    def anpassen(self, e, szenen_figuren, vorher=None):
        """Regeln, die die Aufstellung kennen muessen:
        - Zweier, dessen Partner weit auseinander stehen (andere dazwischen): Nahaufnahme des Sprechers (Schuss-Gegenschuss)
          statt einer weiten Einstellung.
        - Satz an alle direkt nach einer Gruppeneinstellung: Halbtotale des Sprechers (keine zweite weite Einstellung).
        - Ankunft: Figuren, die neben dem Sprecher stehen, gehoeren mit ins Bild (sonst angeschnitten)."""
        f = (e.von + e.bis) // 2
        if e.art == "zweier" and len(e.subjekte) == 2:
            a, b = (self.D[c].pos_bei(f) for c in e.subjekte)
            ab = math.hypot(a[0] - b[0], a[1] - b[1])
            if ab > 1.3 and len(szenen_figuren.get(e.szene, [])) >= 3:
                e.art, e.subjekte = "gruppe", list(szenen_figuren[e.szene])
                e.quelle += f" (Partner {ab:.2f} m auseinander, andere dazwischen -> Gruppe)"
            else:
                nachbar = None
                for c in szenen_figuren.get(e.szene, []):
                    if c in e.subjekte:
                        continue
                    q = self.D[c].pos_bei(f)
                    if min(math.hypot(q[0] - p[0], q[1] - p[1]) for p in (a, b)) < 0.8:
                        nachbar = c
                if nachbar and e.sprecher:
                    e.art, e.subjekte = "nah", [e.sprecher]
                    e.quelle += f" ({nachbar} steht direkt daneben - freier Zweier nicht moeglich -> Nahaufnahme des Sprechers)"
        if e.art == "ankunft" and e.subjekte:
            sp = self.D[e.subjekte[0]]
            a = sp.pos_bei(e.bis)
            for c in szenen_figuren.get(e.szene, []):
                if c in e.subjekte:
                    continue
                b = self.D[c].pos_bei(e.bis)
                if math.hypot(a[0] - b[0], a[1] - b[1]) < 0.9:
                    e.subjekte.insert(1, c)
                    e.quelle += f" (+ {c} steht daneben)"

    def plane(self, einstellungen, szenen_figuren=None):
        self.einstellungen = einstellungen
        vorher = None
        for e in einstellungen:
            if szenen_figuren:
                self.anpassen(e, szenen_figuren, vorher)
            self.waehle(e, vorher)
            w = e.wahl
            self.log.append({"einstellung": e.name, "von": e.von, "bis": e.bis, "grund": e.quelle,
                             "az": w["az"] if w else None, "el": w["el"] if w else None, "H": round(w["H"], 2) if w else None,
                             "punkte": w["punkte"] if w else None, "kandidaten": e.kandidaten[:5],
                             "messung": {k: v for k, v in (w["det"].items() if w else []) if k != "angeschnitten"}})
            vorher = e
        return einstellungen

    # ------------------------------------------------------------------ Anwenden
    def anwenden(self):
        cam = self.cam
        for idb in (cam, cam.data):
            if idb.animation_data and idb.animation_data.action:
                idb.animation_data.action = None
        for m in [m for m in self.scene.timeline_markers if m.name.startswith("SCHNITT_")]:
            self.scene.timeline_markers.remove(m)
        for e in self.einstellungen:
            k = e.wahl
            if k is None:
                continue
            fstop = 5.6 if e.art in ("zweier", "nah") else None
            if "bahn" in k:
                fr = list(range(e.von, e.bis + 1, 2)) + [e.bis]
                for f in fr:
                    loc, quat = self._kam(k, f)
                    camera.set_shot(cam, k["bahn"][f], k["H"], k["az"], k["el"], 0.0, k["lens"], frame=f, fstop=fstop)
            else:
                zoom = 0.95 if e.dauer() > 60 else 0.97
                camera.set_shot(cam, k["ziel"], k["H"], k["az"], k["el"], 0.0, k["lens"], frame=e.von, fstop=fstop)
                camera.set_shot(cam, k["ziel"], k["H"] * zoom, k["az"], k["el"], 0.0, k["lens"], frame=e.bis, fstop=fstop)
        camera.smooth(cam)
        schnitte = [e.von for e in self.einstellungen[1:]]
        for c in schnitte:
            camera.hard_cut(cam, c)
        return schnitte
