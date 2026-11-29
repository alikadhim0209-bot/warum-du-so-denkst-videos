"""Buehnenmodell (Auftrag 14): was auf jedem Schauplatz WO steht – Grundlage der Stellprobe. Reines Python.

Die Lage der Dinge ist aus studio/schauplatz.py abgelesen (dort stehen die Kulissen fest; qa/kern2_selbsttest.py vergleicht beide).
x = Meter nach rechts, tiefe = Meter hinter der Spielebene (0 = dort stehen die Figuren; ein Haus steht bei 3,0).

    spiel        x-Bereich, in dem Figuren stehen und gehen koennen (Boden und Hintergrund reichen weiter; ausserhalb davon ist eine
                 Figur "abgegangen")
    kamera       x-Bereich, in dem die Bildmitte liegen darf
    figur_x      Grundplatz der Hauptfigur
    dinge        Art -> Liste von Dingen mit Lage. "verdeckt": eine Figur dahinter (groessere Tiefe) ist nicht zu sehen – von dort kann
                 sie HERVORTRETEN. "kante": x-Werte der seitlichen Kanten.
    koerper      halbe Breite und Hoehe der Figuren (Meter) – aus der Vermessung der Bibliothek (qa/szene_vermessen.py), fuer Abstaende
"""
KOERPER = {"kind": {"halb": 0.28, "hoehe": 1.30, "liegend_halb": 0.75}, "Krampus": {"halb": 0.85, "hoehe": 2.45}, "Mittagsfrau": {"halb": 0.70, "hoehe": 2.48},
           "Nachtkrapp": {"halb": 0.90, "hoehe": 2.50}, "unbekannt": {"halb": 0.85, "hoehe": 2.45}}
LUFT = 0.35                      # Meter Luft zwischen zwei Figuren (Rand zu Rand), damit sie sich nicht beruehren

BUEHNEN = {
    "dorfstrasse_nacht": {"spiel": (-5.2, 5.2), "kamera": (-4.2, 4.2), "figur_x": -0.6, "licht": "nacht", "innen": False,
                          "dinge": {"haus": [{"name": "rechts", "x": 4.0, "breite": 5.0, "tiefe": 3.0, "hoehe": 4.5, "verdeckt": True},
                                             {"name": "links", "x": -3.3, "breite": 5.0, "tiefe": 3.0, "hoehe": 4.5, "verdeckt": True}],
                                    "tuer": [{"x": 4.0, "tiefe": 3.0, "hoehe": 2.2}, {"x": -3.3, "tiefe": 3.0, "hoehe": 2.2}],
                                    "laterne": [{"x": 1.25, "tiefe": 1.0, "hoehe": 3.4}], "baum": [{"x": 0.7, "tiefe": 3.6, "hoehe": 5.4}],
                                    "zaun": [{"x": -3.7, "breite": 5.6, "tiefe": 1.0, "hoehe": 0.95}], "wald": [{"x": 0.0, "tiefe": 8.0, "hoehe": 3.6}]},
                          "vorhanden": ["nebelband", "laterne_flackern", "baum_im_wind", "fledermaeuse", "wolken"]},
    "winterhof_nacht": {"spiel": (-5.0, 5.2), "kamera": (-4.0, 4.2), "figur_x": -0.84, "licht": "nacht", "innen": False,
                        "dinge": {"haus": [{"name": "hof", "x": -3.2, "breite": 5.0, "tiefe": 3.0, "hoehe": 4.5, "verdeckt": True}],
                                  "tuer": [{"x": -3.2, "tiefe": 3.0, "hoehe": 2.2}], "wald": [{"x": 0.0, "tiefe": 8.0, "hoehe": 4.8}]},
                        "vorhanden": ["schnee", "nebelband", "feuerschein"]},
    "gasse_nacht": {"spiel": (-5.0, 5.2), "kamera": (-4.0, 4.2), "figur_x": -0.7, "licht": "nacht", "innen": False,
                    "dinge": {"haus": [{"name": "gasse", "x": -3.3, "breite": 5.0, "tiefe": 3.0, "hoehe": 4.5, "verdeckt": True}],
                              "tuer": [{"x": -3.3, "tiefe": 3.0, "hoehe": 2.2}], "mond": [{"x": 5.4, "tiefe": 90.0, "hoehe": 12.6}]},
                    "vorhanden": ["nebelband", "mondlicht"]},
    "kornfeld_mittag": {"spiel": (-5.0, 5.0), "kamera": (-4.0, 4.0), "figur_x": -0.62, "licht": "tag", "innen": False,
                        "dinge": {"korn": [{"x": 0.0, "breite": 20.0, "tiefe": 1.0, "hoehe": 1.0}]}, "vorhanden": ["korn_im_wind", "staub", "kraehen"]},
    "kinderzimmer_nacht": {"spiel": (-2.4, 2.6), "kamera": (-1.2, 1.4), "figur_x": -0.81, "figur_z": 0.2, "licht": "innen_dunkel", "innen": True,
                           "dinge": {"bett": [{"x": -0.81, "tiefe": 0.0, "hoehe": 0.9, "breite": 1.9}],
                                     "fenster": [{"x": 0.35, "tiefe": 1.0, "hoehe": 2.75, "unten": 1.45, "breite": 1.3}],
                                     "haus": [{"name": "wand", "x": 0.35, "breite": 9.0, "tiefe": 1.0, "hoehe": 6.0, "verdeckt": False}]},
                           "draussen_tiefe": 1.6, "totale": {"x0": -1.62, "x1": 1.08, "z0": 0.0, "z1": 3.1}, "vorhanden": ["mondlicht", "vorhang"]},
}
ERSATZMONSTER = {"kornfeld_mittag": "Mittagsfrau", "kinderzimmer_nacht": "Nachtkrapp"}          # unbekanntes Wesen: wer passt zum Ort (sonst Krampus)


def buehne(ort):
    return BUEHNEN[ort]


def halb(figur):
    """Halbe Koerperbreite einer Rolle laut Modell (figur = Eintrag aus modell["figuren"])."""
    return KOERPER[figur.get("monster") or ("kind" if figur.get("art") == "hauptfigur" else "unbekannt")]["halb"]


def hoehe(figur):
    return KOERPER[figur.get("monster") or ("kind" if figur.get("art") == "hauptfigur" else "unbekannt")]["hoehe"]


def mindestabstand(f1, f2):
    """Abstand Mitte zu Mitte, bei dem sich zwei Figuren nicht beruehren."""
    return round(halb(f1) + halb(f2) + LUFT, 2)


def ding(ort, art, nahe_x=None, seite=None):
    """Das Ding dieser Art auf der Buehne – gibt es mehrere, das auf der gewuenschten Seite bzw. das naechste. None, wenn es keines gibt."""
    liste = BUEHNEN[ort]["dinge"].get(art, [])
    if not liste:
        return None
    if seite in ("links", "rechts"):
        passend = [d for d in liste if (d["x"] > 0) == (seite == "rechts")]
        liste = passend or liste
    if nahe_x is not None:
        return min(liste, key=lambda d: abs(d["x"] - nahe_x))
    return liste[0]


def kante(d, zur_seite):
    """x der Kante eines breiten Dings (Haus), die zur Buehnenmitte bzw. zur genannten Seite zeigt."""
    b = d.get("breite", 0.0) / 2
    return d["x"] - b if zur_seite == "links" else d["x"] + b


OHNE_KOERPER = ("wald", "korn", "mond", "bett", "fenster", "tuer")       # Dinge, die keinen Weg versperren (fern, flach am Boden oder Teil einer Wand)


def hindernisse(ort, tiefe_a, tiefe_b):
    """Dinge, deren Ebene ZWISCHEN zwei Tiefen liegt: [(x_links, x_rechts, art)]. Eine flache Figur, die von der einen Tiefe in die andere
    wechselt, waehrend sie seitlich mit so einem Ding ueberlappt, ginge durch es hindurch (Hauswand, Zaun, Laternenmast)."""
    lo, hi = sorted((tiefe_a, tiefe_b))
    out = []
    for art, liste in BUEHNEN[ort]["dinge"].items():
        if art in OHNE_KOERPER:
            continue
        for d in liste:
            if lo + 0.02 < d.get("tiefe", 0.0) < hi - 0.02:
                b = d.get("breite", 0.12) / 2
                out.append((round(d["x"] - b, 3), round(d["x"] + b, 3), art))
    return out


def durchlass(ort, halb, tiefe_a, tiefe_b, x_wunsch, luft=0.05):
    """Der x-Wert, an dem eine Figur der halben Breite `halb` von tiefe_a nach tiefe_b wechseln kann, ohne durch ein Ding zu gehen –
    der dem Wunsch naechste. None, wenn es auf dieser Buehne keinen Durchlass gibt."""
    h = hindernisse(ort, tiefe_a, tiefe_b)
    lo, hi = BUEHNEN[ort]["spiel"]
    best, x = None, lo
    while x <= hi + 1e-9:
        if all(x + halb + luft <= a or x - halb - luft >= b for a, b, _ in h):
            if best is None or abs(x - x_wunsch) < abs(best - x_wunsch):
                best = x
        x += 0.05
    return None if best is None else round(best, 2)


def scheinbar_x(x, tiefe, kamera_x, abstand=12.0):
    """Wo ein Punkt in der Tiefe auf der Spielebene ERSCHEINT (Perspektive), von einer Kamera bei kamera_x gesehen."""
    return kamera_x + (x - kamera_x) * abstand / (abstand + tiefe)


def massstab(tiefe, abstand=12.0):
    return abstand / (abstand + tiefe)
