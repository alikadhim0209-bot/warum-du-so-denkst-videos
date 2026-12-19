"""Hausstil Version 4: EIN Stil fuer alle Figuren, dazu individuelle Proportionen je Figur.

Grundlage sind Messungen an den sechs Originalvideos (charakterdesign_v4/01_analyse/analyse.md):
- Kopf 25 bis 37 % der Koerperhoehe, Beine 25 bis 44 % - je nach Video und Figur sehr verschieden.
- Kopf 1,1- bis 1,35-mal so breit wie der Rumpf.
- Kopfkontur 2,6 bis 5,0 % der Kopfbreite (Median je Kopf), Linie schwankt stark.
Alle Linien- und Gliedstaerken sind hier als Anteil des Kopfradius festgelegt; damit bleibt der Stil gleich,
egal wie gross eine Figur ist.
"""

HAUSSTIL = {
    "tusche": "#141018",
    "kontur": 0.085,         # Kopf- und Rumpfkontur (Anteil Kopfradius) = etwa 4 % der Kopfbreite
    "linie": 0.068,          # Gesichtslinien
    "glied": 0.058,          # Radius von Arm und Bein -> Durchmesser etwa 5,5 % der Kopfbreite
    "hand": 0.10,            # Handgroesse
    "wackel": 0.5,           # Unruhe der Linien (fest je Figur, flackert nicht)
    "haut": "#FBF8F2",
    "kopfschatten": "#DFE5EF",       # untere Kopfkante, leicht blaeulich (R1, R2, R6), dezent
    "schatten": 0.14,                # Schattenseite von Kleidung und Haaren: 14 % dunkler, leicht kuehl
    "licht": (0.45, 0.60, 0.66),     # Richtung des gezeichneten Lichts im Bild (von rechts oben vorn)
    "gesicht": 1.12,                 # Groesse der Gesichtszeichnung relativ zum Kopfradius
}

# Standardmasse einer Figur (Meter). Jede Figur ueberschreibt, was sie anders hat.
STANDARD = {
    "R": 0.24, "kopf_sx": 1.06, "kopf_sz": 0.97, "kopf_eckig": 2.0, "kopf_unten_flach": 0.0,
    "z0": 0.52, "z1": 1.00, "rb": 0.180, "rt": 0.150, "power": 2.5, "typ": "bohne",
    "hueft_z": 0.58, "hueft_x": 0.068, "arm": 0.44,
    "glied_faktor": 1.0, "hand_faktor": 1.0,
}
ANKLE_Z = 0.04
KOPF_VOR = 0.10

TOENUNG = {"tag_mittag": (1.0, 1.0, 1.0), "goldene_stunde": (1.0, 0.93, 0.82), "nacht_blau": (0.72, 0.79, 1.0),
           "innen_warm": (1.0, 0.96, 0.88), "innen_buero": (0.97, 0.99, 1.0), "alarm_rot": (1.0, 0.80, 0.80),
           "weltraum": (0.92, 0.94, 1.0)}


def stil(spec):
    """Alle Masse einer Figur: Hausstil + Standard + individuelle Werte aus spec['koerper']."""
    S = dict(STANDARD)
    S.update(spec.get("koerper") or {})
    R = S["R"]
    S.update({"tusche": HAUSSTIL["tusche"], "haut": spec.get("haut", HAUSSTIL["haut"]), "wackel": HAUSSTIL["wackel"],
              "kontur": HAUSSTIL["kontur"] * R, "linie": HAUSSTIL["linie"] * R,
              "arm_r": HAUSSTIL["glied"] * R * S["glied_faktor"], "bein_r": HAUSSTIL["glied"] * R * S["glied_faktor"] * 1.08,
              "hand_r": HAUSSTIL["hand"] * R * S["hand_faktor"], "tiefe": 1.0, "gesicht": HAUSSTIL["gesicht"],
              "schatten": "band", "schattenfarbe": HAUSSTIL["kopfschatten"]})
    return S


def masse(S):
    cz = S["z1"] - 0.045 + S["R"] * S["kopf_sz"]
    sz = S["z1"] - 0.11
    L = S["arm"]
    sx = 0.80 * S["rt"]
    return {"C": (0.0, 0.0, cz), "R": S["R"], "hoehe": cz + S["R"] * S["kopf_sz"], "W": 2 * S["R"] * S["kopf_sx"],
            "schulter": (sx, 0.0, sz), "ellbogen": (sx + 0.30 * L, 0.035, sz - 0.42 * L),
            "handgelenk": (sx + 0.42 * L, -0.02, sz - 0.86 * L),
            "huefte": (S["hueft_x"], 0.0, S["hueft_z"]),
            "knie": (S["hueft_x"] + 0.005, -0.03, (S["hueft_z"] + ANKLE_Z) / 2),
            "knoechel": (S["hueft_x"] + 0.005, 0.0, ANKLE_Z)}


def anteile(S):
    """Proportionen wie in der Analyse gemessen: Anteile an der Gesamthoehe und Kopf/Rumpf-Breite."""
    M = masse(S)
    h = M["hoehe"]
    kopf = 2 * S["R"] * S["kopf_sz"]
    rumpf_unten = S["z0"] - (0.20 if S.get("typ") == "kittel" else 0.0)
    return {"hoehe_m": round(h, 3), "kopf": round(kopf / h, 3), "rumpf": round((S["z1"] - rumpf_unten) / h, 3),
            "beine": round(rumpf_unten / h, 3), "kopf_zu_rumpfbreite": round(2 * S["R"] * S["kopf_sx"] / (2 * S["rb"]), 2)}
