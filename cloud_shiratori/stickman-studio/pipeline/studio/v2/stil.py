"""Stilvarianten des Charakterdesigns v2. Alle Masse in Metern. Eine Variante = ein Satz Zahlen;
der Figuren-Generator (character2) baut daraus Skelett und Koerper."""

VARIANTEN = {
    "A": dict(name="Klassik", herkunft="R1, R5, R6",
              R=0.262, kopf_sx=1.06, kopf_sz=0.96, z0=0.50, z1=1.07, rb=0.182, rt=0.150, tiefe=0.80, power=2.5,
              hueft_z=0.56, hueft_x=0.075, arm=0.43, arm_r=0.0115, bein_r=0.0135, hand_r=0.031,
              kontur=0.019, wackel=0.45, gesicht=1.00, linie=0.0175, verlauf=0.55, tusche="#17131F"),
    "B": dict(name="Schlaksig", herkunft="R2, R3",
              R=0.228, kopf_sx=1.10, kopf_sz=0.93, z0=0.68, z1=1.22, rb=0.150, rt=0.135, tiefe=0.78, power=3.0,
              hueft_z=0.74, hueft_x=0.060, arm=0.50, arm_r=0.0100, bein_r=0.0120, hand_r=0.027,
              kontur=0.014, wackel=0.30, gesicht=0.95, linie=0.0145, verlauf=0.95, tusche="#1F1B33"),
    "C": dict(name="Bilderbuch", herkunft="R4, R5",
              R=0.295, kopf_sx=1.03, kopf_sz=0.98, z0=0.40, z1=0.96, rb=0.215, rt=0.150, tiefe=0.84, power=2.1,
              hueft_z=0.46, hueft_x=0.090, arm=0.38, arm_r=0.0140, bein_r=0.0160, hand_r=0.036,
              kontur=0.024, wackel=0.70, gesicht=1.08, linie=0.0200, verlauf=0.30, tusche="#1C1418"),
}
ANKLE_Z = 0.04


def masse(S):
    """Abgeleitete Punkte einer Variante (Kopfmitte, Gelenke)."""
    cz = S["z1"] - 0.06 + S["R"]
    sz = S["z1"] - 0.11
    L = S["arm"]
    sx = 0.80 * S["rt"]
    return {"C": (0.0, 0.0, cz), "R": S["R"], "hoehe": cz + S["R"],
            "schulter": (sx, 0.0, sz), "ellbogen": (sx + 0.30 * L, 0.035, sz - 0.42 * L),
            "handgelenk": (sx + 0.42 * L, -0.02, sz - 0.86 * L),
            "huefte": (S["hueft_x"], 0.0, S["hueft_z"]),
            "knie": (S["hueft_x"] + 0.005, -0.03, (S["hueft_z"] + ANKLE_Z) / 2),
            "knoechel": (S["hueft_x"] + 0.005, 0.0, ANKLE_Z)}
