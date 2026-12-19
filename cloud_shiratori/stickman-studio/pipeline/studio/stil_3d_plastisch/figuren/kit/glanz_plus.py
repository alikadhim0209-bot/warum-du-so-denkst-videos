"""GLANZ-SCHALTER (Probe 14.12.2026, Ali: "der starke Glanz am Profi #23 ist geil").
EINE Stelle fuer alle Figuren:  Umgebungsvariable GLANZ_PLUS = 0 (wie bisher) | 1 (mehr Glanz) | 2 (sehr viel Glanz)
oder im Code  glanz_plus.setze(1).  Bei 0 laeuft kein zusaetzlicher Code -> Bilder bleiben bitgleich.
Benutzt von kit/licht.py (Kopf, Rumpf, Haar, Beine/Schuhe, Requisiten) und kit/figur.py (glanz()-Striche)."""
import os
from types import SimpleNamespace as _N

WERTE = {
    1: _N(
        # ---- Kopf (licht.kopf_feld)
        blase=1.35,          # Faktor auf Licht.glanz der Stirn-Blase (gedeckelt bei 1)
        fenster=0.30,        # neues weiches "Glasfenster" oben auf dem Kopf (addiert, 0..1)
        rand=1.9,            # Faktor auf Licht.rand_staerke (heller Randlicht-Streifen)
        rand_min=0.75,       # Mindest-Randstaerke (auch bei schwachem Licht sichtbar)
        rand2=0.30,          # zweiter, breiter weicher Streifen neben dem Randlicht
        gegenrand=0.22,      # duenner Reflex auf der Schattenseite
        kinn=0.28,           # helle Reflexlinie unten am Kinn
        punkt=1.0,           # Glanzpunkt: Helligkeit (scharfe Kante statt weich)
        punkt_gr=1.25,       # Glanzpunkt: Groesse
        randschatten=0.30,   # weicher Schatten ringsum am Rand (Kontrast fuer helle Haut)
        rs_ton=(0.80, 0.66, 0.66),   # Schattenton rose-beige (kein Gelb)
        weiss=0.65,          # Glanzfarbe: Anteil Reinweiss (Rest Licht.rand) -> kein Gelbstich
        # ---- Haar / Muetze
        haar_ring=0.34,      # Glanzstraehne (Bogen) auf Haar/Muetze oben, nur auf Nicht-Haut
        strich_a=1.45,       # Faktor Deckkraft aller F.glanz()-Striche (Haar, Kleidung)
        strich_w=1.25,       # Faktor Breite
        # ---- Rumpf / Kleidung
        rumpf_rand=1.8, rumpf_rand_min=0.55,
        rumpf_streif=0.20,   # breiter weicher Glanzstreifen auf der Lichtseite
        rumpf_bogen=0.26,    # Glanzbogen an der Schulter
        # ---- Beine, Schuhe (Kantenglanz zur Lichtseite), Requisiten
        bein=0.42, schuh=0.75, req=1.5),
    2: _N(
        blase=1.7, fenster=0.52, rand=2.6, rand_min=1.0, rand2=0.50, gegenrand=0.38, kinn=0.45, punkt=1.0, punkt_gr=1.55,
        randschatten=0.46, rs_ton=(0.76, 0.60, 0.60), weiss=0.75,
        haar_ring=0.58, strich_a=1.9, strich_w=1.5,
        rumpf_rand=2.6, rumpf_rand_min=0.85, rumpf_streif=0.34, rumpf_bogen=0.42,
        bein=0.70, schuh=1.0, req=2.0),
}
STUFE = int(os.environ.get("GLANZ_PLUS", "7") or 0)          # Baustein 3D-PLASTISCH: Standard 7 (Glanz 5 PLASTISCH)
DAEMPF = float(os.environ.get("GLANZ_DAEMPF", "1") or 1)      # < 1 fuer dunkle Haut/Glatze (Profi #23: 0.5), damit nichts reinweiss wird

# ---- Runde 2 (14.12.): GANZKOERPER-Varianten (licht._ganzkoerper), Stufen 3..12
VARIANTEN = {3: "GLAS", 4: "LACK", 5: "RANDLICHT", 6: "NEON", 7: "PLASTISCH", 8: "COMIC", 9: "CHROM", 10: "SEIDE", 11: "NASS", 12: "GOLDLICHT"}   # Test 1..10 = Stufe 3..12
_GLAS_KOPF = dict(vars(WERTE[1]), fenster=0.13, haar_ring=0.0, bein=0.0, schuh=0.0, rand2=0.22)   # Kopf/Rumpf wie Stufe 1, ohne grauen Haarschleier
NACH_FARBE = None          # optional: Funktion(out) -> faerbt das fertige Figurenbild (float BGRA, vormultipliziert) vor dem Ganzkoerper-Glanz um


def setze(stufe, daempf=None):
    global STUFE, DAEMPF
    STUFE = int(stufe)
    if daempf is not None:
        DAEMPF = float(daempf)


def P():
    """Kopf-/Rumpf-Werte der aktiven Stufe oder None (= wie bisher)."""
    if STUFE in (3, 12):
        w = dict(_GLAS_KOPF)
    elif STUFE in WERTE:
        w = dict(vars(WERTE[STUFE]))
    else:
        return None
    if DAEMPF != 1:
        for k in ("fenster", "rand2", "kinn", "gegenrand"):
            w[k] *= DAEMPF
        w["punkt_gr"] *= 0.5 + 0.5 * DAEMPF; w["punkt"] *= 0.6 + 0.4 * DAEMPF
        w["blase"] = 1 + (w["blase"] - 1) * DAEMPF
        w["rand"] *= 0.6 + 0.4 * DAEMPF; w["rand_min"] *= 0.6 + 0.4 * DAEMPF
    return _N(**w)


def V():
    """Name der Ganzkoerper-Variante oder None."""
    return VARIANTEN.get(STUFE)
