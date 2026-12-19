"""Stilvarianten v3. Masse in Metern. Die Kontur ist an Standbildern gemessen (references/analysis/_figuren3/kontur_messung.json:
8 Koepfe aus R1, R3, R5, Median je Kopf 2,6 bis 5,0 % der Kopfbreite, innerhalb eines Kopfes etwa 0,5 bis 9,5 %;
in R2, R4, R6 fand die automatische Messung keinen frei stehenden Kopf).
Umgesetzt: Variante 1 = 4,1 %, Variante 2 = 3,5 %, Variante 3 = 4,9 % der Kopfbreite.
Gesichtslinien und Gliedmassen sind an Ausschnitten abgeschaetzt (etwa 3 bis 3,5 % und 4,5 bis 8 %)."""

VARIANTEN = {
    # 1: wie R1 und R6 - runder cremeweisser Kopf, mittlere Bohne, weiche graue Sichel als einziger Schatten
    "1": dict(name="Rundkopf", herkunft="R1, R6",
              R=0.262, kopf_sx=1.06, kopf_sz=0.97, z0=0.50, z1=1.02, rb=0.185, rt=0.155, power=2.5, tiefe=0.92,
              hueft_z=0.56, hueft_x=0.070, arm=0.44, arm_r=0.0125, bein_r=0.0140, hand_r=0.023,
              kontur=0.0225, linie=0.0180, wackel=0.50, tusche="#141018", haut="#FBF8F2",
              schatten="sichel", schattenfarbe="#DCE2EC", auge="lid", gesicht=1.12),
    # 2: wie R2 und R3 - kleinerer breiter Kopf, hoher schmaler Rumpf, lange Beine, dunkelblaue Linie, blaeuliche Sichel
    "2": dict(name="Langbein", herkunft="R2, R3",
              R=0.232, kopf_sx=1.10, kopf_sz=0.93, z0=0.70, z1=1.24, rb=0.150, rt=0.135, power=3.0, tiefe=0.92,
              hueft_z=0.76, hueft_x=0.060, arm=0.50, arm_r=0.0105, bein_r=0.0120, hand_r=0.020,
              kontur=0.0180, linie=0.0165, wackel=0.35, tusche="#1D1A38", haut="#FFFFFF",
              schatten="sichel", schattenfarbe="#CBD7F0", auge="lid", gesicht=1.16),
    # 3: wie R5 und R4 - grosser Kopf, kurzer Rumpf, sehr dicke schwarze Linie, reinweiss ohne Schatten
    "3": dict(name="Dicklinie", herkunft="R5, R4",
              R=0.285, kopf_sx=1.04, kopf_sz=0.99, z0=0.44, z1=0.98, rb=0.200, rt=0.165, power=2.2, tiefe=0.92,
              hueft_z=0.50, hueft_x=0.085, arm=0.40, arm_r=0.0190, bein_r=0.0200, hand_r=0.030,
              kontur=0.0290, linie=0.0215, wackel=0.65, tusche="#0B0A0E", haut="#FFFFFF",
              schatten="kein", schattenfarbe="#FFFFFF", auge="punkt", gesicht=1.15),
}
ANKLE_Z = 0.04
KOPF_VOR = 0.10      # so weit liegt die Kopfscheibe vor der Kopfmitte (zur Kamera hin), damit sie vor dem Rumpf liegt

# Faerbung der ganzen Figur je Lichtstimmung (flaechig, ohne Schattenverlauf)
TOENUNG = {"tag_mittag": (1.0, 1.0, 1.0), "goldene_stunde": (1.0, 0.93, 0.82), "nacht_blau": (0.72, 0.79, 1.0),
           "innen_warm": (1.0, 0.96, 0.88), "innen_buero": (0.97, 0.99, 1.0), "alarm_rot": (1.0, 0.80, 0.80),
           "weltraum": (0.92, 0.94, 1.0)}


def masse(S):
    cz = S["z1"] - 0.045 + S["R"] * S["kopf_sz"]      # Kopf ueberlappt den Rumpf leicht
    sz = S["z1"] - 0.11
    L = S["arm"]
    sx = 0.80 * S["rt"]
    return {"C": (0.0, 0.0, cz), "R": S["R"], "hoehe": cz + S["R"] * S["kopf_sz"], "W": 2 * S["R"] * S["kopf_sx"],
            "schulter": (sx, 0.0, sz), "ellbogen": (sx + 0.30 * L, 0.035, sz - 0.42 * L),
            "handgelenk": (sx + 0.42 * L, -0.02, sz - 0.86 * L),
            "huefte": (S["hueft_x"], 0.0, S["hueft_z"]),
            "knie": (S["hueft_x"] + 0.005, -0.03, (S["hueft_z"] + ANKLE_Z) / 2),
            "knoechel": (S["hueft_x"] + 0.005, 0.0, ANKLE_Z)}
