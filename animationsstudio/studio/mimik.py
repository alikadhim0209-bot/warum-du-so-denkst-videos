"""Mimik der Monster (Auftrag 10): Gesichtsausdruecke ueber Formschluessel.

Die Monster hatten bisher nur Blick, Kopfneigen und Zunge. Hier bekommen Brauen, Maul, Schnabelfedern und Mund feste
Ausdruecke. Technik: Jedes betroffene Gesichtsteil erhaelt je Ausdruck einen Formschluessel. Die Grundform (Basis)
bleibt unveraendert – deshalb bleibt auch der Fingerabdruck des Monsters gleich (er misst die Grundform und die Farben).

    mimik(rig, "zorn", bild, dauer=4)     Ausdruck ab Bild `bild`, weich eingeblendet ueber `dauer` Bilder
    mimik(rig, "neutral", bild)           zurueck zur Grundform
    AUSDRUECKE[art]                       welche Ausdruecke es je Monster gibt

Stilregel: Die Augen bleiben bei jedem Ausdruck weit offen, die Pupillen klein – kein Ausdruck veraendert Augapfel,
Iris, Pupille oder Augenringe. Gegenstand der Mimik sind nur Brauen, Maul, Zaehne, Bart, Nasenloecher, Mund und Federn.

Operationen je Teil (Koordinaten wie beim Bau: x quer, z hoch, Meter):
    ("innen_senken", d)          Braue um ihr aeusseres Ende drehen, bis das innere Ende d Meter tiefer liegt (d < 0: hoeher)
    ("schieben", dx, dz)         Teil verschieben
    ("skalieren", sx, sz, anker) Teil strecken; anker "oben", "unten", "mitte" oder "einzeln" (jede Teilform um ihre eigene Mitte)
"""
import math

import bpy

AUSDRUECKE = {
    "Krampus": {
        "zorn": {"Braue_L": [("innen_senken", 0.030), ("schieben", 0.0, -0.012)], "Braue_R": [("innen_senken", 0.030), ("schieben", 0.0, -0.012)],
                 "Nasenloecher": [("skalieren", 1.35, 1.30, "einzeln")]},
        "bruellen": {"Maul": [("skalieren", 1.10, 1.60, "oben")], "Zaehne_Unten": [("schieben", 0.0, -0.075)], "Bart": [("schieben", 0.0, -0.065)],
                     "Braue_L": [("innen_senken", 0.020)], "Braue_R": [("innen_senken", 0.020)]},
        "lauern": {"Braue_L": [("schieben", 0.0, 0.026)], "Braue_R": [("innen_senken", 0.022), ("schieben", 0.0, -0.010)]},
        "schnauben": {"Nasenloecher": [("skalieren", 1.55, 1.45, "einzeln")], "Braue_L": [("schieben", 0.0, -0.008)], "Braue_R": [("schieben", 0.0, -0.008)]},
    },
    "Nachtkrapp": {
        "zorn": {"Braue_L": [("innen_senken", 0.034)], "Braue_R": [("innen_senken", 0.034)]},
        "lauern": {"Braue_L": [("schieben", 0.0, 0.030)], "Braue_R": [("innen_senken", 0.026)]},
        "straeuben": {"Schopf": [("skalieren", 1.18, 1.45, "unten")], "Halskrause": [("skalieren", 1.14, 1.16, "mitte")],
                      "Braue_L": [("innen_senken", 0.018)], "Braue_R": [("innen_senken", 0.018)]},
    },
    "Mittagsfrau": {
        "grinsen": {"Mund": [("skalieren", 1.32, 1.25, "mitte"), ("schieben", 0.0, 0.004)]},
        "fauchen": {"Mund": [("skalieren", 1.08, 2.30, "oben")]},
        "starren": {"Mund": [("skalieren", 0.82, 0.70, "mitte")]},
    },
}


def art(rig):
    return rig.get("studio_vorlage", rig["studio_figur"])


def _teile(rig):
    """Gesichtsteile des Monsters nach Teilname (CH_<Name>.<Teil>)."""
    out = {}
    for o in rig.children:
        if o.type == "MESH":
            out[o.name.split(".", 1)[-1]] = o
    return out


def _formen(o):
    """Zusammenhaengende Teilformen eines Mesh-Teils als Listen von Punktindizes (ein Teil kann mehrere Umrisse haben)."""
    nachbarn = {i: set() for i in range(len(o.data.vertices))}
    for e in o.data.edges:
        a, b = e.vertices
        nachbarn[a].add(b)
        nachbarn[b].add(a)
    gesehen, formen = set(), []
    for s in nachbarn:
        if s in gesehen:
            continue
        stapel, form = [s], []
        gesehen.add(s)
        while stapel:
            v = stapel.pop()
            form.append(v)
            for n in nachbarn[v]:
                if n not in gesehen:
                    gesehen.add(n)
                    stapel.append(n)
        formen.append(form)
    return formen


def _anwenden(o, punkte, ops):
    """Wendet die Operationen auf eine Kopie der Grundform an (Koordinaten x, z des Teils)."""
    xs = [p[0] for p in punkte]
    zs = [p[2] for p in punkte]
    for op in ops:
        if op[0] == "schieben":
            punkte = [(p[0] + op[1], p[1], p[2] + op[2]) for p in punkte]
        elif op[0] == "innen_senken":
            innen = min(range(len(punkte)), key=lambda i: abs(punkte[i][0]))
            aussen = max(range(len(punkte)), key=lambda i: abs(punkte[i][0]))
            ax, az = punkte[aussen][0], punkte[aussen][2]
            lang = math.hypot(punkte[innen][0] - ax, punkte[innen][2] - az)
            w = math.asin(max(-0.9, min(0.9, op[1] / max(lang, 1e-6))))
            w = w if ax > 0 else -w                      # rechte Braue (x > 0): gegen den Uhrzeigersinn senkt das innere Ende
            c, s = math.cos(w), math.sin(w)
            punkte = [(ax + (p[0] - ax) * c - (p[2] - az) * s, p[1], az + (p[0] - ax) * s + (p[2] - az) * c) for p in punkte]
        elif op[0] == "skalieren":
            sx, sz, anker = op[1], op[2], op[3]
            if anker == "einzeln":
                neu = list(punkte)
                for form in _formen(o):
                    mx = sum(punkte[i][0] for i in form) / len(form)
                    mz = sum(punkte[i][2] for i in form) / len(form)
                    for i in form:
                        neu[i] = (mx + (punkte[i][0] - mx) * sx, punkte[i][1], mz + (punkte[i][2] - mz) * sz)
                punkte = neu
            else:
                mx = (min(xs) + max(xs)) / 2
                mz = {"oben": max(zs), "unten": min(zs), "mitte": (min(zs) + max(zs)) / 2}[anker]
                punkte = [(mx + (p[0] - mx) * sx, p[1], mz + (p[2] - mz) * sz) for p in punkte]
    return punkte


def einrichten(rig):
    """Legt die Formschluessel aller Ausdruecke an (einmal je Monster; die Grundform bleibt unveraendert)."""
    if rig.get("mimik_bereit"):
        return
    teile = _teile(rig)
    for ausdruck, plan in AUSDRUECKE.get(art(rig), {}).items():
        for teil, ops in plan.items():
            o = teile.get(teil)
            if o is None:
                continue
            if o.data.shape_keys is None:
                o.shape_key_add(name="Basis")
            kb = o.shape_key_add(name=f"Mimik_{ausdruck}")
            grund = [tuple(v.co) for v in o.data.vertices]
            for i, p in enumerate(_anwenden(o, grund, ops)):
                kb.data[i].co = p
            kb.value = 0.0
    rig["mimik_bereit"] = True


def mimik(rig, ausdruck, bild, dauer=4):
    """Setzt einen Ausdruck: alle Mimik-Formschluessel des Monsters werden auf 0 bzw. 1 gefuehrt, weich ueber `dauer` Bilder."""
    if ausdruck != "neutral" and ausdruck not in AUSDRUECKE.get(art(rig), {}):
        raise ValueError(f"{art(rig)} kennt den Ausdruck '{ausdruck}' nicht – vorhanden: {sorted(AUSDRUECKE.get(art(rig), {}))}")
    einrichten(rig)
    for o in _teile(rig).values():
        sk = o.data.shape_keys
        if sk is None:
            continue
        for kb in sk.key_blocks:
            if not kb.name.startswith("Mimik_"):
                continue
            if dauer > 0:
                kb.keyframe_insert("value", frame=bild - dauer)          # haelt den bisherigen Wert bis zum Beginn des Wechsels
            kb.value = 1.0 if kb.name == f"Mimik_{ausdruck}" else 0.0
            kb.keyframe_insert("value", frame=bild)
    rig["mimik"] = ausdruck


def formschluessel(rig):
    """Zur Pruefung: {Teil: [Ausdruecke]} – welche Teile welche Mimik tragen."""
    out = {}
    for teil, o in _teile(rig).items():
        if o.data.shape_keys:
            out[teil] = [kb.name[6:] for kb in o.data.shape_keys.key_blocks if kb.name.startswith("Mimik_")]
    return out
