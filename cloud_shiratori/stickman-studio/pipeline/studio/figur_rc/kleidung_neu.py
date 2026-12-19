"""figur_rc.kleidung_neu - zusaetzliche Kleidungsbausteine im Stil der Originale (02.12.2026): blazer, kittel, overall, schuerze, mantel,
rollkragen, falten. Registriert sich beim Import in kleidung.TEILE (aendert nichts Altes). Braucht bpy.

Jedes Teil bekommt `farbe` (Stoff, meist = rumpf_farbe) und Zierfarben; Schatten/Verlauf kommen vom RC-Haut-Shader, hier kommen
flache Zeichnungen dazu: Revers/Kragen heller bzw. dunkler getoent, Falten als verjuengte dunkle Striche, dunkle Umrisslinien.
Hoehen v in Metern ab Rumpfmitte (oben = +rumpf_h/2), u = x.
"""
import math
import random
import zlib

from . import kleidung as kl
from .kleidung import _bau, _bot, _top


def _rgb(h):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def tonen(hexcol, k):
    """k < 1 dunkler, k > 1 heller (zu Weiss gemischt)."""
    c = _rgb(hexcol)
    if k <= 1:
        c = [v * k for v in c]
    else:
        c = [v + (255 - v) * (k - 1) for v in c]
    return "#%02X%02X%02X" % tuple(int(max(0, min(255, v))) for v in c)


def _hw(fig):
    return fig.rb * 0.86


def falten(fig, farbe="#8B5A33", anzahl=6, seed=1, staerke=0.55, region="alles"):
    """Faltenstriche: kurze, verjuengte, dunkler getoente Boegen an Taille, Brust, Rumpfrand."""
    rnd = random.Random(zlib.crc32(f"{fig.id}{seed}".encode()))
    fl = fig.rumpf_flaeche()
    dk = tonen(farbe, 0.62)
    hw = _hw(fig)
    h = fig.rumpf_h
    for i in range(anzahl):
        s = rnd.choice((-1, 1))
        u0 = s * rnd.uniform(0.05, hw * 0.9)
        v0 = rnd.uniform(-h * 0.40, h * 0.18)
        L = rnd.uniform(0.04, 0.09)
        a = rnd.uniform(-0.5, 0.5) + (0.5 * s if abs(u0) > hw * 0.5 else 0.0)
        pts = [(u0, v0), (u0 + L * 0.5 * math.cos(a) , v0 - L * 0.35 * math.sin(abs(a)) - 0.004), (u0 + L * math.cos(a) * 1.0, v0 - L * 0.30 + L * 0.5 * math.sin(a))]
        fl.linie(pts, 0.0065 * staerke * 2, dk, 3, verjuengen=(0.2, 1.0), enden=False)
    _bau(fig, fl, "falten")


def blazer(fig, farbe="#EBA524", hemd="#F4F1EA", revers=None, knopf="#3A2216", krawatte=None, taschen=True, seed=2):
    """Sakko: Hemd-V, zwei Revers-Flaechen (heller), Mittelnaht, Knopf, Taschenklappen, Falten."""
    revers = revers or tonen(farbe, 1.22)
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, 0.0)
    h = fig.rumpf_h
    # Hemd-V
    fl.poly([(-0.052, t), (0.052, t), (0.0, t - 0.20)], hemd, 1, ringe=8)
    if krawatte:
        fl.poly([(-0.016, t - 0.03), (0.016, t - 0.03), (0.022, t - 0.17), (0.0, t - 0.215), (-0.022, t - 0.17)], krawatte, 2, ringe=8)
    # Revers
    for s in (-1, 1):
        L = [(s * 0.012, t - 0.004), (s * 0.095, t), (s * 0.125, t - 0.075), (s * 0.052, t - 0.235), (s * 0.006, t - 0.205)]
        fl.poly(L, revers, 3, ringe=8)
        fl.linie(L + [L[0]], 0.0075, "tusche", 4, geschlossen=False)
    # Mittelnaht + Knopf
    fl.linie([(0.0, t - 0.205), (0.0, b + 0.025)], 0.006, "tusche", 3)
    fl.scheibe(0.012, t - 0.30 * h / 0.5, 0.017, 0.017, "tusche", 4, n=14)
    fl.scheibe(0.012, t - 0.30 * h / 0.5, 0.012, 0.012, knopf, 5, n=14)
    if taschen:
        for s in (-1, 1):
            fl.linie([(s * 0.075, b + 0.16), (s * 0.165, b + 0.175)], 0.0075, "tusche", 3)
    _bau(fig, fl, "blazer")
    falten(fig, farbe, 5, seed)


def kittel(fig, farbe="#F4F4F8", stifte=("#2A4AA0", "#D8362B", "#2A4AA0"), knopf="#B8C0D0", hemd="#9CC4E8"):
    """Laborkittel: Kragen, Knopfleiste, Brusttasche mit Stiften, Seitentaschen, Saumlinie."""
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, 0.0)
    dk = tonen(farbe, 0.80)
    fl.poly([(-0.050, t), (0.050, t), (0.0, t - 0.15)], hemd, 1, ringe=8)
    for s in (-1, 1):
        C = [(s * 0.008, t - 0.004), (s * 0.090, t), (s * 0.075, t - 0.080), (s * 0.010, t - 0.150)]
        fl.poly(C, tonen(farbe, 1.05), 3, ringe=8)
        fl.linie(C + [C[0]], 0.0075, "tusche", 4)
    fl.linie([(0.0, t - 0.15), (0.0, b + 0.03)], 0.006, dk if farbe != "#FFFFFF" else "tusche", 3)
    for i in range(3):
        v = t - 0.20 - 0.07 * i
        fl.scheibe(0.011, v, 0.014, 0.014, "tusche", 4, n=12)
        fl.scheibe(0.011, v, 0.010, 0.010, knopf, 5, n=12)
    # Brusttasche (links vom Traeger) mit Stiften
    ux, vt = -0.095, t - 0.12
    fl.linie([(ux - 0.05, vt), (ux + 0.05, vt), (ux + 0.045, vt - 0.08), (ux - 0.045, vt - 0.08), (ux - 0.05, vt)], 0.0065, "tusche", 3)
    for i, f in enumerate(stifte):
        fl.linie([(ux - 0.025 + 0.025 * i, vt + 0.045), (ux - 0.025 + 0.025 * i, vt - 0.008)], 0.011, "tusche", 4, enden=False)
        fl.linie([(ux - 0.025 + 0.025 * i, vt + 0.042), (ux - 0.025 + 0.025 * i, vt - 0.004)], 0.0065, f, 5, enden=False)
    for s in (-1, 1):
        fl.linie([(s * 0.07, b + 0.12), (s * 0.16, b + 0.13)], 0.0065, "tusche", 3)
    _bau(fig, fl, "kittel")
    falten(fig, farbe, 6, 4, 0.6)


def overall(fig, farbe="#F08A2A", gurt="#2A4AA0", niete="#E8E8F0", hemd=None, taschen=True):
    """Overall/Latzhose: Latz, zwei Traeger, Nieten, Brusttasche, Seitennaehte."""
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, 0.0)
    if hemd:
        fl.poly([(-0.10, t), (0.10, t), (0.10, t - 0.06), (-0.10, t - 0.06)], hemd, 1, ringe=6)
    lat = [(-0.085, t - 0.075), (0.085, t - 0.075), (0.100, b + 0.09), (-0.100, b + 0.09)]
    fl.poly(lat, tonen(farbe, 0.92), 2, ringe=10)
    fl.linie(lat, 0.0075, "tusche", 4, geschlossen=True)
    for s in (-1, 1):
        fl.linie([(s * 0.070, t - 0.07), (s * 0.095, t + 0.0)], 0.028, "tusche", 3, enden=False)
        fl.linie([(s * 0.070, t - 0.07), (s * 0.095, t + 0.0)], 0.019, gurt, 4, enden=False)
        fl.scheibe(s * 0.075, t - 0.095, 0.014, 0.014, "tusche", 5, n=12)
        fl.scheibe(s * 0.075, t - 0.095, 0.010, 0.010, niete, 6, n=12)
    if taschen:
        pk = [(-0.045, t - 0.15), (0.045, t - 0.15), (0.040, t - 0.23), (-0.040, t - 0.23)]
        fl.linie(pk + [pk[0]], 0.0065, "tusche", 4)
    fl.linie([(-0.178, t - 0.05), (-0.185, b + 0.03)], 0.006, tonen(farbe, 0.65), 3, verjuengen=(0.4, 1.0))
    fl.linie([(0.178, t - 0.05), (0.185, b + 0.03)], 0.006, tonen(farbe, 0.65), 3, verjuengen=(0.4, 1.0))
    _bau(fig, fl, "overall")
    falten(fig, farbe, 5, 6)


def schuerze(fig, farbe="#C98A2E", band="#5A3A1E", tasche=True, naht="#7A4E1E"):
    """Schuerze: Latz mit Halsband, Bund, Tasche (Schmied/Koch)."""
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, 0.0)
    P = [(-0.075, t - 0.045), (0.075, t - 0.045), (0.150, b + 0.06), (-0.150, b + 0.06)]
    fl.poly(P, farbe, 2, ringe=10)
    fl.linie(P, 0.0085, "tusche", 4, geschlossen=True)
    fl.linie([(-0.075, t - 0.045), (0.0, t + 0.01), (0.075, t - 0.045)], 0.022, "tusche", 5, enden=False)
    fl.linie([(-0.075, t - 0.045), (0.0, t + 0.01), (0.075, t - 0.045)], 0.014, band, 6, enden=False)
    fl.linie([(-0.178, b + 0.205), (0.178, b + 0.205)], 0.026, "tusche", 4, enden=False)
    fl.linie([(-0.178, b + 0.205), (0.178, b + 0.205)], 0.017, band, 5, enden=False)
    if tasche:
        pk = [(-0.07, b + 0.15), (0.07, b + 0.15), (0.075, b + 0.065), (-0.075, b + 0.065)]
        fl.linie(pk + [pk[0]], 0.0065, naht, 4)
    _bau(fig, fl, "schuerze")
    falten(fig, farbe, 4, 8)


def mantel(fig, farbe="#8E2B3A", innen="#F1E2C4", knopf="#D9A441", laenge=0.42, weite=0.26, guertel="#2A1A12"):
    """Langer Mantel: Glockenkoerper (wie rock, enger) + Revers, Knopfreihe, Guertel."""
    kl.rock(fig, farbe, laenge, weite, saum=tonen(farbe, 0.7))
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, 0.0)
    fl.poly([(-0.045, t), (0.045, t), (0.0, t - 0.16)], innen, 1, ringe=8)
    for s in (-1, 1):
        L = [(s * 0.010, t - 0.004), (s * 0.105, t), (s * 0.140, t - 0.085), (s * 0.055, t - 0.255), (s * 0.006, t - 0.22)]
        fl.poly(L, tonen(farbe, 1.18), 3, ringe=8)
        fl.linie(L + [L[0]], 0.0075, "tusche", 4)
    for i in range(3):
        v = t - 0.30 - 0.085 * i
        fl.scheibe(-0.04, v, 0.017, 0.017, "tusche", 4, n=12)
        fl.scheibe(-0.04, v, 0.012, 0.012, knopf, 5, n=12)
    fl.linie([(-0.178, b + 0.12), (0.178, b + 0.12)], 0.030, "tusche", 4, enden=False)
    fl.linie([(-0.178, b + 0.12), (0.178, b + 0.12)], 0.020, guertel, 5, enden=False)
    fl.scheibe(0.0, b + 0.12, 0.020, 0.016, knopf, 6, n=12)
    _bau(fig, fl, "mantel")
    falten(fig, farbe, 5, 9)


def rollkragen(fig, farbe="#6B3FB4", kragen=None):
    """Rollkragen: dicker Ring am Halsansatz + Rippenlinien."""
    fl = fig.rumpf_flaeche()
    t = _top(fig, 0.0)
    kragen = kragen or tonen(farbe, 1.12)
    fl.poly([(-0.100, t + 0.004), (0.100, t + 0.004), (0.090, t - 0.050), (-0.090, t - 0.050)], kragen, 3, ringe=8)
    fl.linie([(-0.090, t - 0.050), (0.0, t - 0.062), (0.090, t - 0.050)], 0.0075, "tusche", 4)
    for k in (-0.03, 0.03):
        fl.linie([(-0.095, t - 0.02 + k * 0.2), (0.0, t - 0.03 + k * 0.2), (0.095, t - 0.02 + k * 0.2)], 0.004, tonen(kragen, 0.8), 4)
    _bau(fig, fl, "rollkragen")


NEU = dict(blazer=blazer, kittel=kittel, overall=overall, schuerze=schuerze, mantel=mantel, rollkragen=rollkragen, falten=falten)
kl.TEILE.update(NEU)
