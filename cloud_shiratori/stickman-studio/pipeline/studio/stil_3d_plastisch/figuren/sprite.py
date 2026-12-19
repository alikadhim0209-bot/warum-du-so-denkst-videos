# -*- coding: utf-8 -*-
"""tiere01 (Kopie von arm01, 12.12.: + baer, biene, schwarm, bienenstock, hahn/hahn2/huhn*, Requisiten aus requisiten_tiere) - Figuren-Sprites (pycairo, transparente PNGs) fuer die Three.js-Welt. Kopie von keiner01/figuren/sprite.py, umgebaut:
Besetzung arm01 (Vater, Sohn, Bauernfamilie, Butler), neue Aktionen (Auto, Villa, Bauernhof), Mundformen, Kinnlade, Golduhr,
Hofhunde + Pudel (hund.py), Riesen-Karotte (requisiten.zeichne_karotte).

    from sprite import zeichne_sprite, zeichne_viele, mund_form_voll, woerter_der_figur, blinzelt
    meta = zeichne_sprite("vater", dict(aktion="auto_fahrer", finger=1, t=1.2, licht="gold"), "out/00001.png")
    meta = zeichne_sprite("hund2", dict(aktion="rennen", u=0.8, t=1.2), "out/h.png")          # -> hund.py
    meta = zeichne_sprite("karotte", dict(u=0.6, t=1.2), "out/k.png")                         # -> requisiten.zeichne_karotte

Sprite-Flaeche fest: 1620 x 1500 px, Fusspunkt (Bodenpunkt zwischen den Fuessen) immer bei (810, 1370), 575,6 px je Meter.
Positionen in den Aktionen in METERN (x rechts im Bild, y = Hoehe ueber dem Boden), "links/rechts" = im BILD.
Rueckgabe = Meta-Dict (Sprite-Pixel, y unten). Schnittstelle: README.md.
"""
import json
import math
import os
import sys
import time
from multiprocessing import Pool
from pathlib import Path

import cairo
import numpy as np

D = Path(__file__).resolve().parent
if str(D) not in sys.path:
    sys.path.insert(0, str(D))

import besetzung as BS          # noqa: E402
import requisiten as R          # noqa: E402
from kit import figur as F, figur_m as FM, licht as LI   # noqa: E402

# ------------------------------------------------------------------ feste Sprite-Geometrie
B, H = 1620, 1500
SKAL = float(os.environ.get('SPRITE_SKAL', '1') or 1)   # Meta im 1x-Raum; film_motor._job zeichnet mit STIL_SKAL (Standard 2)
FUSS = (810.0, 1370.0)
PX_JE_M = 0.85 * 1185.0 / 1.75            # 575.6 px je Meter
SITZ_M = 0.46                             # Stuhl
SITZ = {"sitzen": 0.46, "stuhl": 0.46, "sofa": 0.42, "sessel": 0.44, "gaming": 0.48, "bett": 0.50, "boden": 0.10}
TISCH_M = 0.76
HAND_TISCH_M = 0.795

LICHT_FIGUR = {
    "abend_innen": LI.LAGEN["mittag"].mit(name="abend_innen", azimut=14, hoehe=48, sonne=(1.0, 0.95, 0.85), schatten=(0.86, 0.77, 0.80),
                                          rand=(1.0, 0.86, 0.60), rand_staerke=0.45, glanz=0.45, boden=(1.0, 0.90, 0.80)),
    "nacht_innen": LI.LAGEN["nacht"].mit(name="nacht_innen", azimut=-30, hoehe=30, sonne=(0.80, 0.86, 1.0), schatten=(0.56, 0.59, 0.80),
                                         rand=(0.76, 0.86, 1.0), rand_staerke=0.55, glanz=0.25, boden=(0.82, 0.86, 1.0), band=0.5),
    "morgen_innen": LI.LAGEN["tag_hell"].mit(name="morgen_innen", azimut=-40, hoehe=30, sonne=(1.0, 0.97, 0.90), schatten=(0.86, 0.84, 0.95),
                                             rand=(1.0, 0.94, 0.80), rand_staerke=0.7),
    "bildschirm": LI.LAGEN["nacht"].mit(name="bildschirm", azimut=8, hoehe=6, sonne=(0.78, 0.88, 1.0), schatten=(0.42, 0.46, 0.72),
                                        rand=(0.60, 0.80, 1.0), rand_staerke=0.5, glanz=0.3, boden=(0.70, 0.80, 1.0), band=0.2),
    "bar": LI.LAGEN["mittag"].mit(name="bar", azimut=30, hoehe=40, sonne=(1.0, 0.86, 0.72), schatten=(0.66, 0.52, 0.62),
                                  rand=(1.0, 0.55, 0.65), rand_staerke=0.7, glanz=0.3, boden=(0.95, 0.75, 0.70)),
    "tag": LI.LAGEN["tag_hell"],
    "tuer_sonne": LI.LAGEN["gegenlicht"].mit(name="tuer_sonne", azimut=150, hoehe=20),
}
SEED = {"bettler": 11, "harter": 17, "ehrlicher": 23, "nachbarin": 31, "tom": 37, "lena": 41}
ECKE = {"laecheln": -8, "ruhig": -5, "warm": -8, "geruehrt": -6, "gespielt": -9, "traurig": 10, "traurig_sinkend": 10, "verzweifelt": 12,
        "schluchzend": 12, "flehend": 9, "kalt": 2, "leer": 3, "trotzig": 6}


# ================================================================== kleine Helfer
def _klemm(u, a=0.0, b=1.0):
    return max(a, min(b, u))


def weich(u):
    u = _klemm(u)
    return u * u * (3 - 2 * u)


def u01(x, a, b):
    return _klemm((x - a) / float(b - a)) if b != a else float(x >= b)


def _misch_wert(a, b, w):
    if isinstance(a, (tuple, list)) and isinstance(b, (tuple, list)):
        return tuple(x + (y - x) * w for x, y in zip(a, b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        return a + (b - a) * w
    return b if w >= 0.5 else a


_DEF = {"hueft": (0.0, 0.0), "neig": 0.0, "kopf_neig": 0.0, "vor": 0.0, "schulter": 0.0, "kopf_runter": 0.0, "kopf_dreh": 0.0,
        "schwung": 0.0, "sitz": 0.0, "ell_gew_l": 0.0, "ell_gew_r": 0.0, "rot": 0.0}


def misch(a, b, w):
    """Zwei Posen mischen (Zahlen/Tupel linear, Woerter springen bei der Mitte)."""
    o = {}
    for k in set(a) | set(b):
        va, vb = a.get(k, _DEF.get(k)), b.get(k, _DEF.get(k))
        if va is None:
            o[k] = vb
        elif vb is None:
            o[k] = va
        else:
            o[k] = _misch_wert(va, vb, w)
    return o


def kf(u, bilder):
    """Schluesselbilder [(u0, pose0), (u1, pose1), ...] weich interpolieren."""
    if u <= bilder[0][0]:
        return dict(bilder[0][1])
    for (ua, pa), (ub, pb) in zip(bilder, bilder[1:]):
        if u <= ub:
            return misch(pa, pb, weich((u - ua) / (ub - ua)))
    return dict(bilder[-1][1])


# ================================================================== Blinzeln, Lippen
def _rausch(k, seed):
    x = math.sin(k * 12.9898 + seed * 78.233) * 43758.5453
    return x - math.floor(x)


def blinzelt(figur, t, dauer=0.13):
    """True, wenn die Figur zur Filmzeit t blinzelt (deterministisch je Figur, ein Lidschlag je 3,1-s-Fach, manchmal doppelt)."""
    seed = SEED.get(figur, 5 + sum(map(ord, figur)) % 40)
    fach = 3.1
    k0 = int(math.floor(t / fach))
    for k in (k0 - 1, k0):
        tb = k * fach + 0.25 + _rausch(k, seed) * 2.5
        if tb <= t < tb + dauer:
            return True
        if _rausch(k + 0.5, seed) > 0.78 and tb + 0.32 <= t < tb + 0.32 + dauer:
            return True
    return False


_VOK = "aeiouyäöü"


def _vokale(wort):
    w = wort.lower()
    out, i = [], 0
    while i < len(w):
        if w[i] in _VOK:
            j = i
            while j < len(w) and w[j] in _VOK:
                j += 1
            out.append(w[i:j])
            i = j
        else:
            i += 1
    return out or ["e"]


def mund_form(woerter, t):
    """(auf 0..1, rund 0..1) zur Zeit t aus Wortzeiten [{w, s, e}]: jede Silbe oeffnet und schliesst, a weit, o/u rund, e/i schmal.
    Woerter > 0,75 s sprechen nur am Ende (0,3 s). Luecke < 0,12 s: Mund bleibt leicht offen. Ausserhalb: (0, 0) = zu."""
    for i, wd in enumerate(woerter):
        s, e = float(wd["s"]), float(wd["e"])
        txt = "".join(c for c in wd["w"] if c.isalpha()) or "e"
        if e - s > 0.75:
            s = e - 0.3
        if s - 0.04 <= t < e + 0.06:
            vok = _vokale(txt)
            n = len(vok)
            ph = _klemm((t - s) / max(e - s, 0.05)) * n
            k = min(int(ph), n - 1)
            q = ph - k
            v = vok[k]
            weit = 1.0 if v[0] in "aä" else 0.72 if v[0] in "oöuü" else 0.55
            if v in ("au", "ei", "ai"):
                weit = 0.9
            rund = 0.8 if v[0] in "oöuü" else 0.0
            auf = weit * math.sin(math.pi * _klemm(q)) ** 0.7
            auf *= _klemm((t - (s - 0.04)) / 0.06) * _klemm((e + 0.06 - t) / 0.08)
            if i + 1 < len(woerter) and float(woerter[i + 1]["s"]) - e < 0.12:
                auf = max(auf, 0.12)
            return (0.08 + 0.92 * auf if auf > 0.02 else auf), rund
    return 0.0, 0.0


def woerter_der_figur(zeiten_json, figur):
    """Alle Woerter einer Figur aus zeiten.json (saetze[].sprecher == figur, z. B. 'lena')."""
    d = json.load(open(zeiten_json, encoding="utf-8"))
    out = []
    for s in d["saetze"]:
        if s.get("sprecher") == figur:
            out += s["woerter"]
    return out


# ================================================================== Mund, Traene
def _mund_param(cr, auf, rund, ecke):
    cx, cy = 388.0, 520.0
    w = 42.0 - 14.0 * rund
    if auf < 0.04:
        F.strich(cr, f"M {cx - w} {cy + ecke} C {cx - w * 0.4} {cy - ecke * 0.6}, {cx + w * 0.4} {cy - ecke * 0.6}, {cx + w} {cy + ecke}", 11)
        return
    h = 5.0 + 40.0 * auf
    top = cy - 2 - h * 0.18
    d = (f"M {cx - w} {cy + ecke} C {cx - w * 0.55} {top - ecke * 0.4}, {cx + w * 0.55} {top - ecke * 0.4}, {cx + w} {cy + ecke} "
         f"C {cx + w * 0.75} {cy + h}, {cx - w * 0.75} {cy + h}, {cx - w} {cy + ecke} Z")
    F.flaeche(cr, d, "#4a2634", 8)
    cr.save(); F.pfad(cr, d); cr.clip()
    if auf > 0.45:
        cr.rectangle(cx - w, top - 4, 2 * w, 6 + 7 * auf); F.farbe(cr, "#fbf8f2"); cr.fill()
    if auf > 0.25:
        cr.save(); cr.translate(cx, cy + h * 0.78); cr.scale(w * 0.62, h * 0.32); cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, "#d8707c"); cr.fill()
    cr.restore()
    F.pfad(cr, d); F.farbe(cr, F.TINTE); cr.set_line_width(8); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()


def _traene(cr, u):
    """Eine Traene unter dem rechten Auge: sammelt sich (u 0..0,3), laeuft die Wange hinunter (bis u = 1)."""
    ax, ay = F.ER
    x0, y0 = ax + 16, ay + 30
    F.strich(cr, f"M {ax - 24} {ay + 20} C {ax - 8} {ay + 26}, {ax + 8} {ay + 26}, {ax + 26} {ay + 18}", 6, (0.55, 0.80, 0.98), 0.9)
    lauf = u01(u, 0.3, 1.0)
    y = y0 + 125 * lauf
    x = x0 + 10 * math.sin(lauf * 2.4)
    if lauf > 0.02:
        F.strich(cr, f"M {x0} {y0} C {x0 + 6} {y0 + (y - y0) * 0.4}, {x - 4} {y0 + (y - y0) * 0.7}, {x} {y - 14}", 7, (0.55, 0.80, 0.98), 0.55)
    g = 0.38 + 0.22 * min(1.0, u / 0.3)
    cr.save(); cr.translate(x, y); cr.scale(g, g)
    F.flaeche(cr, "M 0 -34 C 22 -4, 24 22, 0 26 C -24 22, -22 -4, 0 -34 Z", "#8fcff7", 6, "#2c5f9c")
    F.glanz(cr, "M -8 -6 C -6 -14, -2 -18, 2 -20", 5, 0.9)
    cr.restore()


# ================================================================== Haende mit Fingern (A4: nie Kugeln)
def _finger(cr, x, y, ang, laengen, kruemm, w):
    cr.move_to(x, y)
    for L, k in zip(laengen, kruemm):
        ang += k
        x += math.cos(ang) * L; y += math.sin(ang) * L
        cr.line_to(x, y)
    F.farbe(cr, F.TINTE); cr.set_line_width(w); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()


def hand_zeichnen(cr, e, h, art="locker", mitte_x=389.0):
    """Hand am Ende des Unterarms (e = Ellbogen, h = Handmitte, F-Einheiten). art: locker (Finger leicht gekruemmt), offen
    (gestreckt), faust, zeige (Zeigefinger gestreckt), griff (nur Handflaeche; die Finger um den Griff malt das Requisit), keine.
    Je Finger 3 Glieder, Daumen 2; der Daumen zeigt zur Koerpermitte."""
    if art == "keine":
        return
    dx, dy = h[0] - e[0], h[1] - e[1]
    l = math.hypot(dx, dy) or 1.0
    ux, uy = dx / l, dy / l
    nx, ny = -uy, ux
    a0 = math.atan2(uy, ux)
    q = nx * (mitte_x - h[0])
    sd = 1.0 if (q >= 0 or abs(q) < 4) else -1.0
    cx, cy = h[0] + ux * 3, h[1] + uy * 3
    cr.save(); cr.translate(cx, cy); cr.rotate(a0); cr.scale(21, 19); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    F.farbe(cr, F.TINTE); cr.fill()
    if art == "griff":
        return
    for o in (-12.0, -4.0, 4.0, 12.0):
        bx, by = cx + ux * 13 + nx * o, cy + uy * 13 + ny * o
        zeige = art == "zeige" and 2 < o * sd < 10
        if art == "offen" or zeige:
            _finger(cr, bx, by, a0 + o * 0.018, (15, 13, 10) if zeige else (13, 11, 9), (0, 0.05 * sd, 0.05 * sd), 9.5)
        elif art == "locker":
            _finger(cr, bx, by, a0, (12, 10, 8) if abs(o) < 10 else (10, 8, 7), (0.15 * sd, 0.35 * sd, 0.35 * sd), 9.5)
        else:          # faust / zeige: eingerollte Finger = Knoechel
            _finger(cr, bx, by, a0, (7, 6, 5), (0.9 * sd, 1.0 * sd, 1.0 * sd), 9.5)
    tx, ty = cx + nx * sd * 13 - ux * 4, cy + ny * sd * 13 - uy * 4
    if art == "offen":
        _finger(cr, tx, ty, a0 + sd * 0.95, (11, 9), (0, -0.15 * sd), 10)
    elif art == "locker":
        _finger(cr, tx, ty, a0 + sd * 0.70, (10, 8), (-0.25 * sd, -0.3 * sd), 10)
    else:
        _finger(cr, tx, ty, a0 + sd * 0.4, (9, 8), (-0.9 * sd, -0.6 * sd), 10)


# ================================================================== Figur5
class Figur5(BS.FigurK):
    """FigurK + Pose-Schluessel (relativ zum Bodenpunkt, F-Einheiten): sitz 0..1, vor, schulter, kopf_runter, ell_l_p/ell_r_p +
    ell_gew_l/_r, mund_auf/mund_rund/mund_ecke, traene 0..1, traenen (beide Augen), hand_art_l/_r, rot (Liegen), schweiss."""

    def _bein(self, cr, hu, k, f, fussdx):
        if getattr(self, "_sitz_vorn", 0) == 1:
            return
        super()._bein(cr, hu, k, f, fussdx)

    def _arm(self, cr, s, e, h, hand=True):
        if getattr(self, "_arme_unterdrueckt", False):
            return
        cx, cy = 2 * e[0] - (s[0] + h[0]) / 2, 2 * e[1] - (s[1] + h[1]) / 2
        cr.move_to(*s)
        cr.curve_to(s[0] + 2 / 3 * (cx - s[0]), s[1] + 2 / 3 * (cy - s[1]), h[0] + 2 / 3 * (cx - h[0]), h[1] + 2 / 3 * (cy - h[1]), h[0], h[1])
        F.farbe(cr, F.TINTE); cr.set_line_width(21); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
        ae = self.a.get("aermel")
        if ae:
            f, d = ae
            dx, dy = e[0] - s[0], e[1] - s[1]
            ll = math.hypot(dx, dy) or 1.0
            qx, qy = -dy / ll, dx / ll
            P = lambda u, w: (s[0] + dx * u + qx * w, s[1] + dy * u + qy * w)
            w0 = math.atan2(qy, qx)
            cr.move_to(*P(0, 34)); cr.line_to(*P(0.5, 26)); cr.line_to(*P(0.5, -26)); cr.line_to(*P(0, -34))
            cr.arc_negative(s[0], s[1], 34, w0 + math.pi, w0); cr.close_path()
            g = cairo.LinearGradient(*P(0, -34), *P(0, 34))
            g.add_color_stop_rgb(0, *F._hex(d)); g.add_color_stop_rgb(0.5, *F._hex(f)); g.add_color_stop_rgb(1, *F._hex(d))
            cr.set_source(g); cr.fill()
            for sg in (1, -1):
                F.strich(cr, f"M {P(0.08, 33*sg)[0]} {P(0.08, 33*sg)[1]} L {P(0.5, 26*sg)[0]} {P(0.5, 26*sg)[1]}", 9)
            F.strich(cr, f"M {P(0.5, 27)[0]} {P(0.5, 27)[1]} L {P(0.5, -27)[0]} {P(0.5, -27)[1]}", 9)
        if hand:
            r = getattr(self, "_r", None); p = getattr(self, "_p", None) or {}
            seite = "l" if (r is not None and abs(s[0] - r["sch_l"][0]) < 1e-6 and abs(s[1] - r["sch_l"][1]) < 1e-6) else "r"
            mx = F.OX + p.get("hueft", (0, 0))[0]
            hand_zeichnen(cr, e, h, p.get("hand_art_" + seite, "locker"), mx)

    def zeichne(self, cr, p, licht=None):
        """Wie Figur2.zeichne; beim Sitzen (sitz > 0,5) werden die Beine NACH der Kleidung gezeichnet (Knie vor dem Bauch)."""
        self._p = p
        if p.get("sitz", 0.0) <= 0.5 or p.get("ansicht") == "hinten":
            return super().zeichne(cr, p, licht)
        self._sitz_vorn = 1
        cr.push_group()
        super().zeichne(cr, p, None)
        self._sitz_vorn = 0
        r = self._teile(p)
        cr.save(); cr.transform(r["m"])
        fd = p.get("fuss") or (-30, 30)
        fdl, fdr = (fd, fd) if isinstance(fd, (int, float)) else fd
        for hu, k, f, fdx in ((r["hue_l"], r["knie_l"], r["fuss_l"], fdl), (r["hue_r"], r["knie_r"], r["fuss_r"], fdr)):
            super()._bein(cr, k, k, f, fdx)
            hu2 = (hu[0] + (k[0] - hu[0]) * 0.15, hu[1] - 30)
            cr.move_to(*hu2); cr.line_to(*k)
            cr.set_line_cap(cairo.LINE_CAP_ROUND); F.farbe(cr, F.TINTE); cr.set_line_width(48); cr.stroke()
            cr.move_to(*hu2); cr.line_to(*k)
            F.farbe(cr, self.a.get("beinfarbe", F.BEIN)); cr.set_line_width(36); cr.stroke()
        vorn = p.get("vorn", "")
        for seite in "lr":
            if seite in vorn:
                self._arm(cr, r["sch_" + seite], r["ell_" + seite], r["hand_" + seite])
        cr.restore()
        cr.pop_group_to_source(); cr.paint()
        return self.punkte(p)

    def _teile(self, p):
        art = self.a.get("kleid", ("sport", {}))[0]
        xl, xr = self._ARM_RUHE.get(art, (200, 590))
        L = F.BEINLAENGE * self.bein
        hx, hy = p.get("hueft", (0, 0))
        hy = hy + (F.BEINLAENGE - L)
        neig = p.get("neig", 0)
        vor = p.get("vor", 0.0)
        sy = 1.0 - 0.28 * vor
        mt = cairo.Matrix(); mt.translate(hx, hy)
        mt.translate(*F.PZ); mt.rotate(math.radians(neig))
        if sy != 1.0:
            mt.scale(1.0, sy)
        mt.translate(-F.PZ[0], -F.PZ[1])
        nx, ny = mt.transform_point(*F.NACKEN)
        dk = 52.0 * p.get("kopf_runter", 0.0) + 10.0 * max(p.get("schulter", 0.0), 0.0)
        mh = cairo.Matrix(); mh.translate(nx, ny + dk); mh.rotate(math.radians(neig + p.get("kopf_neig", 0)))
        mh.translate(-F.NACKEN[0], -F.NACKEN[1])
        m = self.matrix(p); inv = self.matrix(p); inv.invert()

        def ziel(key, std):
            if p.get(key + "_w") is not None:
                return inv.transform_point(*p[key + "_w"])
            if p.get(key) is not None:
                return (F.OX + p[key][0], F.OY + p[key][1])
            return std
        r = {"m": m, "mt": mt, "mh": mh}
        lift = -34.0 * p.get("schulter", 0.0)
        sl, sr = mt.transform_point(*F.SCH_L), mt.transform_point(*F.SCH_R)
        sl = (sl[0], sl[1] + lift); sr = (sr[0], sr[1] + lift)
        sw = p.get("schwung", 0)
        hl = ziel("hand_l", mt.transform_point(xl + sw * 26, 950))
        hr = ziel("hand_r", mt.transform_point(xr + sw * 26, 962))
        wahl = lambda k, s_: {"aussen": "links" if s_ == "l" else "rechts", "innen": "rechts" if s_ == "l" else "links"}.get(k, k)
        el, hl2 = F._ik(sl, hl, F.ARM_O, F.ARM_U, wahl(p.get("ell_l", "aussen"), "l"))
        er, hr2 = F._ik(sr, hr, F.ARM_O, F.ARM_U, wahl(p.get("ell_r", "aussen"), "r"))
        for seite, e_ik, h_ik, h_ziel in (("l", el, hl2, hl), ("r", er, hr2, hr)):
            gw = p.get("ell_gew_" + seite, 0.0)
            ep = p.get("ell_" + seite + "_p")
            if ep is not None and gw > 0:
                ez = (F.OX + ep[0], F.OY + ep[1])
                e = (e_ik[0] + (ez[0] - e_ik[0]) * gw, e_ik[1] + (ez[1] - e_ik[1]) * gw)
                h = (h_ik[0] + (h_ziel[0] - h_ik[0]) * gw, h_ik[1] + (h_ziel[1] - h_ik[1]) * gw)
            else:
                e, h = e_ik, h_ik
            r["ell_" + seite] = e; r["hand_" + seite] = h
        r.update(sch_l=sl, sch_r=sr)
        bl = (F.HUE_L[0] + hx, F.HUE_L[1] + hy); br = (F.HUE_R[0] + hx, F.HUE_R[1] + hy)
        fl = ziel("fuss_l", (340, F.OY)); fr = ziel("fuss_r", (437, F.OY))
        kl, fl = F._ik(bl, fl, L / 2, L / 2, wahl(p.get("knie_l", "aussen"), "l"))
        kr, fr = F._ik(br, fr, L / 2, L / 2, wahl(p.get("knie_r", "aussen"), "r"))
        si = p.get("sitz", 0.0)
        if si > 0:
            ks_l = (bl[0] - 30, bl[1] + 58); ks_r = (br[0] + 30, br[1] + 58)
            fs_l = (bl[0] - 38, F.OY); fs_r = (br[0] + 38, F.OY)
            mi = lambda a, b: (a[0] + (b[0] - a[0]) * si, a[1] + (b[1] - a[1]) * si)
            kl, fl, kr, fr = mi(kl, ks_l), mi(fl, fs_l), mi(kr, ks_r), mi(fr, fs_r)
        r.update(knie_l=kl, knie_r=kr, hue_l=bl, hue_r=br, fuss_l=fl, fuss_r=fr)
        self._r = r
        return r

    def _kopf(self, cr, p):
        auf = p.get("mund_auf")
        hinten = p.get("ansicht") == "hinten"
        if auf is None or hinten:
            super()._kopf(cr, p)
        else:
            q = dict(p); q["mund"] = None
            super()._kopf(cr, q)
            cr.save(); cr.translate(p.get("kopf_dreh", 0.0) * 34, 0)
            _mund_param(cr, auf, p.get("mund_rund", 0.0), p.get("mund_ecke", 0.0))
            cr.restore()
        if p.get("traene", 0) > 0.01 and not hinten:
            cr.save(); cr.translate(p.get("kopf_dreh", 0.0) * 34, 0); _traene(cr, p["traene"]); cr.restore()
        if p.get("schweiss") and not hinten:
            for x, y, g in ((566, 300, 0.8), (600, 352, 0.6)):
                cr.save(); cr.translate(x, y); cr.scale(g, g)
                F.flaeche(cr, "M 0 -34 C 22 -4, 24 22, 0 26 C -24 22, -22 -4, 0 -34 Z", "#6fb6f2", 6, "#2c5f9c"); cr.restore()


def _figur(name, quelle, **extra):
    a = {k: v for k, v in quelle.a.items()}
    a.update(extra)
    return Figur5(name, **a)


FIGUREN = {}          # arm01: wird im Abschnitt arm01 gefuellt (Figur6)
HOEHE = {}
HAUPT = ()


def k_von(figur):
    return 1185.0 / HOEHE[figur]


def s_von(figur):
    return PX_JE_M / k_von(figur)


# ================================================================== Posen-Bausteine
class _M:
    """Meter-Helfer fuer eine Figur (arm01: Kinder sind kleiner -> Koerper-Ziele skalieren mit der Figur).
    P(x, y) = KOERPER-Meter: Punkt am Koerper einer 1,78-m-Normfigur (Schulter 1,15, Kinn 1,20, Mund 1,36, Augen 1,51) -> passt fuer
    jede Groesse (Kind 1,38 m: dieselbe Stelle am Koerper). S(x, y) = P(x, y) beim Sitzen um die Huefte abgesenkt.
    W(x, y) = WELT-Meter ab dem Fusspunkt (Tischhoehe, Lenkrad, Klinke, Korb, Hundekopf ...)."""
    NORM = 1185.0 / 1.78

    def __init__(self, figur):
        self.k = k_von(figur)
        self.kn = self.NORM
        self.dh = 0.0

    def P(self, x, y):
        return (x * self.kn, -y * self.kn)

    def S(self, x, y):
        return (x * self.kn, -y * self.kn + self.dh * self.k)

    def W(self, x, y):
        return (x * self.k, -y * self.k)

    def hueft_sitz(self, sitz_m=SITZ_M):
        return 470.0 - (sitz_m + 0.03) * self.k


def stand(z, t):
    return dict(F.stehen(t))


def sitz_pose(z, t, M, haende=True, sitz_m=None):
    """Sitzt (Sitzhoehe sitz_m), atmet; haende=True: Haende liegen flach auf dem Tisch (0,76 m)."""
    sm = SITZ_M if sitz_m is None else sitz_m
    hy = M.hueft_sitz(sm)
    M.dh = hy / M.k
    p = {"hueft": (math.sin(t * 1.7) * 1.5, hy + math.sin(t * 2.3) * 2.5), "sitz": 1.0, "neig": math.sin(t * 1.3) * 0.8,
         "kopf_neig": math.sin(t * 1.9 + 1) * 1.3, "fuss": (-24, 24)}
    if haende:
        a = math.sin(t * 2.3) * 0.002
        p.update(hand_l=M.W(-0.10, HAND_TISCH_M + a), hand_r=M.W(0.10, HAND_TISCH_M + a), ell_l_p=M.W(-0.25, HAND_TISCH_M + 0.005),
                 ell_r_p=M.W(0.25, HAND_TISCH_M + 0.005), ell_gew_l=1.0, ell_gew_r=1.0, vorn="lr", hand_art_l="offen", hand_art_r="offen")
    return p


def _basis(z, t, M, std="stehen"):
    """Grundhaltung nach z['basis']: stehen | sitzen/stuhl | sofa | sessel | gaming | bett | boden (Sitzhoehe SITZ; z['sitz_m']
    ueberschreibt). Setzt M.dh. Haende setzt die Aktion."""
    b = z.get("basis", std)
    if b == "stehen":
        M.dh = 0.0
        return stand(z, t)
    sm = float(z.get("sitz_m", SITZ.get(b, SITZ_M)))
    p = sitz_pose(z, t, M, haende=False, sitz_m=sm)
    if b == "sofa":
        p["vor"] = -0.06
    return p


def _schoss(M, p):
    """Sitzen ohne Tisch: Haende ruhen auf den Oberschenkeln. Stehen: nichts (Arme haengen locker)."""
    if p.get("sitz", 0) > 0.5:
        p.update(hand_l=M.S(-0.11, 0.80), hand_r=M.S(0.11, 0.80), ell_l="aussen", ell_r="aussen", vorn="lr",
                 hand_art_l="locker", hand_art_r="locker")
    return p


def _richt(z, std="rechts"):
    return -1.0 if z.get("richtung", std) == "links" else 1.0


# ================================================================== Aktionen
# f(z, t) -> (pose, dinge). z enthaelt '_M' (Meter-Helfer) und 'figur'. dinge = Requisiten-Auftraege (nach der Figur gemalt).
# Alle Punkte in dinge sind F-Punkte relativ zum Bodenpunkt (M.P / M.S).

def a_stehen(z, t):
    """Steht und atmet (nie still). Mit handy=True haelt er das Handy (wie Aktion handy)."""
    if z.get("handy"):
        return a_handy(z, t)
    return stand(z, t), []


def a_sitzen(z, t):
    """Sitzt am Tisch (Stuhl 0,46 m), Haende flach auf dem Tisch (0,76 m)."""
    M = z["_M"]
    return sitz_pose(z, t, M, sitz_m=float(z.get("sitz_m", SITZ_M))), []


def a_sitzen_sofa(z, t):
    """Sitzt auf Sofa/Sessel/Bett (basis Std. 'sofa'), Haende auf den Oberschenkeln, lehnt leicht zurueck."""
    M = z["_M"]
    zz = dict(z); zz.setdefault("basis", "sofa")
    return _schoss(M, _basis(zz, t, M, "sofa")), []


def _handy_dinge(z, t, M, p, mitte_s=(0.01, 0.97), winkel=-8.0, tippen=0.0, halt="l"):
    """Handy in der Hand 'halt' (l/r im Bild) vor der Brust (Handflaeche hinter dem Handy, Daumen an der Kante, Fingerkuppen an der
    anderen Kante, Display frei); tippen: Zeigefinger der anderen Hand tippt aufs Display."""
    cx, cy = mitte_s
    sgn = -1 if halt == "l" else 1
    andere = "r" if halt == "l" else "l"
    p["hand_" + halt] = M.S(cx + sgn * 0.040, cy - 0.050)
    p["ell_" + halt] = "aussen"; p["hand_art_" + halt] = "griff"; p["ell_gew_" + halt] = 0.0
    p["vorn"] = "lr"
    dinge = [dict(art="handy2d", mitte=M.S(cx, cy), winkel=winkel, halt=halt, leuchten=float(z.get("leuchten", 1.0)))]
    if z.get("ruecken"):                # v4 krank01: Display zeigt zur Figur, Zuschauer sieht die Rueckseite (Tippen dann nicht sichtbar)
        dinge[0]["ruecken"] = True; tippen = 0.0
    if tippen > 0:
        lift = max(0.0, math.sin(t * 7.0)) * 0.018 * tippen
        fx = cx + 0.012 * math.sin(t * 3.1) * tippen
        fy = cy - 0.025 + 0.02 * math.sin(t * 2.3) * tippen
        p["hand_" + andere] = M.S(fx - sgn * 0.065, fy - 0.075 - lift)
        p["ell_" + andere] = "aussen"; p["hand_art_" + andere] = "keine"; p["ell_gew_" + andere] = 0.0
        dinge.append(dict(art="zeige", hand="hand_" + andere, ziel_abs=M.S(fx, fy - lift)))
    return dinge


def a_handy(z, t):
    """Haelt das Handy (Std. linke Bild-Hand, halt='r' rechts) vor der Brust und schaut drauf. basis: stehen | sitzen | sofa |
    sessel | bett. tippen 0..1 = Zeigefinger der anderen Hand tippt. blick_hoch 0..1 = schaut hoch. leuchten 0..1 = Display.
    Meta 'handy' {mitte, winkel, ecken, display_mitte}. Mimik Std. 'leer' (blick_hoch: 'neutral')."""
    M = z["_M"]
    p = _basis(z, t, M)
    _schoss(M, p)
    tip = float(z.get("tippen", 0.0))
    bh = weich(float(z.get("blick_hoch", 0.0)))
    halt = z.get("halt", "l")
    dinge = _handy_dinge(z, t, M, p, tippen=tip, halt=halt)
    if p.get("sitz", 0) <= 0.5 and tip <= 0:
        p.pop("hand_" + ("r" if halt == "l" else "l"), None)
    p["kopf_runter"] = 0.30 * (1 - bh)
    p["blick"] = (0.0, 0.9 * (1 - bh))
    p.setdefault("mimik", "leer" if bh < 0.5 else "neutral")
    return p, dinge



def a_verschraenkt(z, t):
    """Arme vor der Brust verschraenkt (basis stehen/sitzen/sofa/boden). Haende liegen sichtbar auf den Oberarmen."""
    M = z["_M"]
    p = _basis(z, t, M)
    v = BS.verschraenkt(t)
    hy = p["hueft"][1] if p.get("sitz", 0) > 0.5 else 0.0
    p.update(hand_l=(v["hand_l"][0], v["hand_l"][1] + hy), hand_r=(v["hand_r"][0], v["hand_r"][1] + hy), ell_l="unten", ell_r="unten",
             vorn="lr", hand_art_l="locker", hand_art_r="locker")
    p.setdefault("mimik", "kalt")
    return p, []


def a_wegdrehen(z, t):
    """u 0..1: verschraenkt die Arme (0..0,4) und dreht Kopf und Oberkoerper weg (0,4..1, richtung Std. 'links' im Bild).
    voll=True: dreht sich ganz um (ab u=0,75 Rueckenansicht)."""
    M = z["_M"]
    u = float(z.get("u", 1.0))
    sg = _richt(z, "links")
    a = _schoss(M, _basis(z, t, M))
    b, _ = a_verschraenkt(z, t)
    c = dict(b); c.update(kopf_dreh=0.5 * sg, neig=b.get("neig", 0) + 3 * sg, kopf_neig=b.get("kopf_neig", 0) - 4 * sg)
    p = kf(u, [(0.0, a), (0.4, b), (1.0, c)])
    p["blick"] = (0.9 * sg * weich(u01(u, 0.4, 1.0)), 0.0)
    if z.get("voll") and u >= 0.75:
        p["ansicht"] = "hinten"; p["kopf_dreh"] = -0.2 * sg
    p["mimik"] = z.get("mimik") or "kalt"
    return p, []



def a_lachen(z, t):
    """Lacht laut (basis stehen/sitzen/gaming): Kopf zurueck, Schultern huepfen, rechte Hand auf dem Bauch, linke klopft
    (Tisch/Schenkel). blick zum Bildschirm moeglich. Mimik 'lachen_laut'."""
    M = z["_M"]
    p = _basis(z, t, M)
    h = abs(math.sin(t * 13.0))
    p.update(kopf_neig=p.get("kopf_neig", 0) - 4 - 3 * h, schulter=0.15 + 0.18 * h, vor=-0.10,
             hueft=(p["hueft"][0], p["hueft"][1] - 6 * h),
             hand_r=M.S(0.05, 0.86), ell_r="aussen", hand_art_r="offen",
             hand_l=M.S(-0.30, 0.80 + 0.05 * abs(math.sin(t * 6.5))), ell_l="aussen", hand_art_l="offen", vorn="lr")
    p.setdefault("mimik", "lachen_laut")
    return p, []













def a_hund_streicheln(z, t):
    """Beugt sich (Knie gebeugt, Oberkoerper vor) und streichelt den Hund: rechte Hand liegt flach auf dem Hundekopf bei
    ziel=(dx, h) m (Std. (0,45, 0,62); Hund-Meta 'kopf_oben'), streicht hin und her. Mimik Std. 'warm'."""
    M = z["_M"]
    zx, zy = z.get("ziel", (0.45, 0.62))
    p = stand(z, t); M.dh = 0.0
    st = 0.035 * math.sin(t * 4.0)
    p.update(hueft=(0.04 * M.k, 42.0), vor=0.30, neig=10.0, knie_l="aussen", knie_r="aussen",
             hand_r=M.W(zx + st, zy + 0.02), ell_r="aussen", hand_art_r="offen", vorn="r", kopf_runter=0.15,
             kopf_dreh=0.25, blick=(0.6, 0.7))
    p.setdefault("mimik", "warm")
    return p, []


def a_hund_begruessen(z, t):
    """Der Hund springt an ihm hoch (Hund-Aktion 'hochspringen'): steht, lehnt sich lachend leicht zurueck, beide Haende am
    Hundekopf/Hals bei ziel=(dx, h) m (Std. (0,30, 0,95)). Mimik Std. 'lachen_laut'."""
    M = z["_M"]
    zx, zy = z.get("ziel", (0.30, 0.95))
    p = stand(z, t); M.dh = 0.0
    w = 0.02 * math.sin(t * 6.0)
    p.update(hand_r=M.W(zx + 0.06, zy + 0.03 + w), hand_l=M.W(zx - 0.10, zy - 0.02 - w), ell_r="aussen", ell_l="unten", vorn="lr",
             hand_art_r="offen", hand_art_l="offen", neig=-4.0, kopf_dreh=0.3, blick=(0.7, 0.5), kopf_neig=-3)
    p.setdefault("mimik", "lachen_laut")
    return p, []


def a_hand_schulter(z, t):
    """u 0..1 (0..0,4 hin): legt die Hand flach auf die Schulter der Person bei ziel=(dx, h) m (Std. (-0,42, 1,18) bei richtung
    'links'), neigt sich leicht hin, Kopf zur Person. Mimik Std. 'geruehrt'. (Lena)"""
    M = z["_M"]
    u = float(z.get("u", 1.0))
    sg = _richt(z, "links")
    zx, zy = z.get("ziel", (0.42 * sg, 1.12))
    klopf = 0.03 * max(0.0, math.sin(t * 8.0)) if z.get("klopfen") else 0.0      # arm01: Schulterklopfen
    a = stand(z, t); M.dh = 0.0
    seite = "l" if sg < 0 else "r"
    b = dict(a)
    b.update({"hand_" + seite: M.W(zx, zy + klopf), "ell_" + seite: "unten", "neig": 5.0 * sg, "kopf_dreh": 0.4 * sg, "kopf_neig": 3.0 * sg})
    p = kf(u, [(0.0, a), (0.4, b), (1.0, b)])
    p["hand_art_" + seite] = "offen"
    if u > 0.05:
        p["vorn"] = seite
    p["blick"] = (0.8 * sg, 0.1)
    p.setdefault("mimik", "geruehrt")
    return p, []


def a_greifen(z, t):
    """Allgemein: eine Hand (hand 'r'/'l', Std. 'r') greift zu ziel=(dx, h) m (Vorhang, Wecker, Lichtschalter ...): u 0..0,5 hin,
    danach haelt sie; zug=(dx, dy) m verschiebt die Hand ab u 0,5 bis 1 (Vorhang aufziehen). basis moeglich. Meta griff_punkt."""
    M = z["_M"]
    u = float(z.get("u", 1.0))
    s = z.get("hand", "r")
    zx, zy = z.get("ziel", (0.45, 1.30))
    zg = z.get("zug", (0.0, 0.0))
    p = _basis(z, t, M)
    _schoss(M, p)
    a = dict(p)
    if "hand_" + s not in a:
        a["hand_" + s] = M.S(0.25 if s == "r" else -0.25, 0.70)
    b = dict(a); b.update({"hand_" + s: M.W(zx, zy), "ell_" + s: "unten", "neig": a.get("neig", 0) + (4 if zx > 0 else -4)})
    c = dict(b); c["hand_" + s] = M.W(zx + zg[0], zy + zg[1])
    q = kf(u, [(0.0, a), (0.5, b), (1.0, c)])
    q["hand_art_" + s] = "griff" if u > 0.45 else "offen"
    q["vorn"] = q.get("vorn", "") + s
    q["kopf_dreh"] = 0.25 if zx > 0 else -0.25
    q["blick"] = (0.6 if zx > 0 else -0.6, -0.2)
    d = [dict(art="griff", hand="hand_" + s, winkel=90.0)] if u > 0.45 else []
    return q, d + [dict(art="meta_hand", key="griff_punkt", hand="hand_" + s)]


def a_tuer_oeffnen(z, t):
    """u 0..1: rechte (Bild-)Hand zur Klinke bei ziel=(dx, h) m (Std. (0,40, 1,05)) (0..0,3), drueckt sie runter (0,3..0,55),
    zieht die Tuer auf (0,45..1: Hand wandert mit der Tuerkante nach rechts, Koerper lehnt sich zurueck).
    Meta klinke (px), klinke_runter 0..1, tuer_auf 0..1 (Three.js dreht die Tuer). Mimik Std. 'ruhig'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zx, zy = z.get("ziel", (0.40, 1.05))
    p = stand(z, t); M.dh = 0.0
    hin = weich(u01(u, 0.0, 0.3))
    dr = math.sin(math.pi * 0.5 * u01(u, 0.3, 0.42)) if u < 0.55 else 1.0 - weich(u01(u, 0.55, 0.7))
    auf = weich(u01(u, 0.45, 1.0))
    kl = (zx + 0.12 * auf, zy - 0.035 * dr)
    hx, hy = misch({"h": (0.25, 0.70)}, {"h": kl}, hin)["h"]
    p.update(hand_r=M.W(hx, hy), ell_r="aussen", vorn="r", hand_art_r="griff" if u > 0.25 else "offen", neig=p.get("neig", 0) - 3 * auf,
             kopf_dreh=0.2, blick=(0.4, 0.0))
    p.setdefault("mimik", "ruhig")
    d = [dict(art="meta", klinke_runter=round(dr, 3), tuer_auf=round(auf, 3)), dict(art="meta_f", key="klinke", punkt=M.W(*kl), ab="_x")]
    if u > 0.25:
        d.append(dict(art="griff", hand="hand_r", winkel=15.0))
    return p, d


def a_gehen(z, t):
    """u = Weg in METERN. richtung: 'seite' (nach Bild-rechts; spiegel=True nach links), 'zu', 'weg'. Fuesse rutschen nicht.
    leine_ziel=(dx, h) m: rechte Hand haelt die Leine, sie haengt bis zu diesem Punkt (Halsband, aus Hund-Meta 'halsband'
    umgerechnet). kuchen=True: traegt den Kuchen."""
    M = z["_M"]
    r = z.get("richtung", "seite")
    p = F.schritt(float(z.get("u", 0.0)) * M.k, schrittlaenge=210.0, hub=55.0, tiefe=(r != "seite"))
    if r == "weg":
        p["ansicht"] = "hinten"
    dinge = []
    if z.get("leine_ziel") is not None:
        sw = p.get("schwung", 0)
        p.update(hand_r=M.P(0.27 + 0.02 * sw, 0.78), ell_r="aussen", hand_art_r="griff", vorn="r")
        dinge += [dict(art="leine", hand="hand_r", ziel=z["leine_ziel"]), dict(art="griff", hand="hand_r", winkel=95.0)]
    return p, dinge


def a_umdrehen(z, t):
    """u 0..1: dreht sich um (Kopf zuerst, Tritt auf der Stelle). von='vorn' (endet hinten) oder 'hinten' (endet vorn)."""
    u = float(z.get("u", 0.0))
    von = z.get("von", "vorn")
    p = stand(z, t)
    q = u if von == "vorn" else 1.0 - u
    hinten = q >= 0.5
    dreh = math.sin(math.pi * q) * 0.5
    p["kopf_dreh"] = dreh if not hinten else -dreh
    p["neig"] = p.get("neig", 0) + 2.5 * math.sin(math.pi * q)
    hub1 = math.sin(math.pi * u01(u, 0.15, 0.45)) * 30
    hub2 = math.sin(math.pi * u01(u, 0.5, 0.8)) * 30
    p["fuss_l"] = (-49 + 10 * math.sin(math.pi * u01(u, 0.15, 0.45)), -hub1)
    p["fuss_r"] = (48 - 10 * math.sin(math.pi * u01(u, 0.5, 0.8)), -hub2)
    p["hueft"] = (p["hueft"][0], p["hueft"][1] + 6 * math.sin(math.pi * u))
    if hinten:
        p["ansicht"] = "hinten"
    return p, []


def a_aufstehen(z, t):
    """u 0..1 (~0,6 s): vom Stuhl zum Stehen (Haende druecken auf den Tisch). hinsetzen = rueckwaerts."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    a = sitz_pose(z, t, M)
    mitte = dict(a); mitte.update(hueft=(0.0, a["hueft"][1] * 0.55), vor=0.45, hand_l=M.W(-0.15, 0.80), hand_r=M.W(0.15, 0.80),
                                  ell_l_p=M.W(-0.26, 0.86), ell_r_p=M.W(0.26, 0.86), sitz=0.6, kopf_runter=0.1)
    ende = dict(stand(z, t)); ende.update(sitz=0.0, ell_gew_l=0.0, ell_gew_r=0.0, hand_l=M.P(-0.27, 0.70), hand_r=M.P(0.29, 0.70),
                                          vorn="", hand_art_l="locker", hand_art_r="locker")
    hoch = dict(ende); hoch["hueft"] = (0.0, -8.0)
    p = kf(u, [(0.0, a), (0.4, mitte), (0.8, hoch), (1.0, ende)])
    if u >= 0.9:
        p.pop("hand_l", None); p.pop("hand_r", None)
    return p, []


def a_hinsetzen(z, t):
    zz = dict(z); zz["u"] = 1.0 - float(z.get("u", 0.0))
    return a_aufstehen(zz, t)


def a_atmen(z, t):
    """u 0..1 = ein tiefer Atemzug (ein 0..0,45, halten, aus 0,6..1). Std. sitzt am Tisch (Haende auf dem Tisch); ohne_tisch=True
    oder andere basis: Haende im Schoss. augen_zu=True schliesst die Augen. Mimik Std. 'ruhig'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    b = weich(u01(u, 0.0, 0.45)) * (1 - weich(u01(u, 0.6, 1.0)))
    if z.get("basis", "sitzen") == "sitzen" and not z.get("ohne_tisch"):
        p = sitz_pose(z, t, M)
    else:
        p = _schoss(M, _basis(z, t, M))
    p.update(schulter=0.45 * b - 0.1, hueft=(p["hueft"][0], p["hueft"][1] - 9 * b), vor=-0.12 * b, kopf_neig=p.get("kopf_neig", 0) - 3 * b,
             kopf_runter=0.08 * (1 - b))
    p.setdefault("mimik", "augen_zu" if z.get("augen_zu") else "ruhig")
    return p, []


def a_zuhoeren(z, t):
    """Sitzt am Tisch, hoert zu und nickt in Bloecken (~2,5 s). Mimik Std. 'ruhig'."""
    M = z["_M"]
    p = sitz_pose(z, t, M) if z.get("basis", "sitzen") == "sitzen" else _schoss(M, _basis(z, t, M))
    blk = (t % 2.5) / 2.5
    nick = math.sin(2 * math.pi * 2.4 * t) * math.sin(math.pi * u01(blk, 0.1, 0.6))
    p["kopf_runter"] = 0.06 + 0.10 * max(nick, -0.3)
    p.setdefault("mimik", "ruhig")
    return p, []


def a_sprechen(z, t):
    """Spricht (Lippen aus mund/mund_rund): linke Hand offen gestikulierend (Rhythmus aus t), rechte locker. basis beliebig.
    Mit 'blick' zur Person. Mimik Std. 'neutral'."""
    M = z["_M"]
    p = _basis(z, t, M)
    _schoss(M, p)
    g = math.sin(t * 3.1) * 0.5 + math.sin(t * 5.3 + 1) * 0.5
    p.update(hand_l=M.S(-0.22 - 0.03 * g, 0.92 + 0.04 * g), ell_l="aussen", hand_art_l="offen", vorn=p.get("vorn", "") + "l",
             kopf_neig=p.get("kopf_neig", 0) + 3 * math.sin(t * 2.6), kopf_runter=0.03 + 0.03 * math.sin(t * 4.1))
    p.setdefault("mimik", "neutral")
    return p, []




# ------------------------------------------------------------------ Liegen
LIEGE_KIPP = 7.0     # Grad: grosser Kopf und Rumpf liegen beide auf


def a_liegen(z, t):
    """Liegt (Bett oder Boden). lage: 'ruecken' (Std.), 'seite' (Ruecken zur Kamera, Knie angezogen), 'boden' (am Boden, Arme
    abgespreizt). kopf 'links' (Std.) / 'rechts'. decke=True (Bettdecke bis unter die Schultern; decke_farbe, decke_bis), handy:
    'brust' (Handy auf der Brust, beide Haende darauf, ueber der Decke) / 'neben' (liegt neben der Hand). Atmet. mimik (Std. 'schlafen';
    'boden': 'leer'); starren=True: wach, Blick zur Zimmerdecke. traenen=True. Fusspunkt = Mitte der Auflagelinie; einsinken_m
    (Std. 0,03, Boden 0) drueckt in die Matratze."""
    lage = z.get("lage", "ruecken")
    kl = z.get("kopf", "links") == "links"
    atem = math.sin(t * 1.4)
    p = {"hueft": (0.0, 2 * atem), "kopf_neig": 0.8 * math.sin(t * 0.9), "neig": 0.0,
         "rot": (-(90 - LIEGE_KIPP) if kl else (90 - LIEGE_KIPP)), "_liegen": True, "schulter": 0.06 * atem}
    unten = 1 if not kl else -1          # F-x-Seite, die unten aufliegt
    if lage == "seite":
        unten = -unten          # Knie zur Zimmerdecke hin anziehen (nie unter die Matratze)
        p.update(fuss_l=(130 * unten, -300), fuss_r=(170 * unten, -270), knie_l="rechts" if unten > 0 else "links",
                 knie_r="rechts" if unten > 0 else "links", ansicht="hinten",
                 hand_l=(150 * unten, -640), hand_r=(190 * unten, -610), ell_l="unten", ell_r="unten", vorn="")
        p.setdefault("mimik", "geschlossen")
    elif lage == "boden":
        p.update(hand_l=(-250, -880), ell_l="links", hand_r=(190, -560), ell_r="rechts", fuss_l=(-60, -6), fuss_r=(80, 0),
                 hand_art_l="locker", hand_art_r="offen")
        if unten < 0:
            p.update(hand_l=(-190, -560), ell_l="links", hand_r=(250, -880), ell_r="rechts", hand_art_l="offen", hand_art_r="locker")
        p.setdefault("mimik", "leer")
    else:
        p.update(fuss_l=(-40 if unten > 0 else -70, 0), fuss_r=(70 if unten > 0 else 40, 0))
        p.setdefault("mimik", "schlafen")
    dinge = []
    if z.get("handy") == "brust":
        p.update(hand_l=(-40, -700 + 3 * atem), hand_r=(46, -690 + 3 * atem), ell_l="links", ell_r="rechts", vorn="lr",
                 hand_art_l="griff", hand_art_r="griff")
        dinge.append(dict(art="handy_f", punkt=(4, -742 + 3 * atem), winkel=0.0, leuchten=float(z.get("leuchten", 1.0)), finger=True))
    elif z.get("handy") == "neben":
        dinge.append(dict(art="handy_f", punkt=(150 * unten, -470), winkel=-20.0 * unten, leuchten=float(z.get("leuchten", 1.0)),
                          finger=False))
    if z.get("starren"):
        p["mimik"] = "starren"
        p["blick"] = (-0.9 * unten, 0.0)
    if z.get("traenen"):
        p["traenen"] = True
    if z.get("decke"):
        dinge.insert(0, dict(art="decke", farbe=z.get("decke_farbe", ("#6f86b8", "#4a5f8e")), bis=float(z.get("decke_bis", 700.0)),
                             arme_drueber=z.get("handy") == "brust", form=bool(z.get("decke_form"))))
    return p, dinge


AKTIONEN = {
    "stehen": a_stehen, "sitzen": a_sitzen, "sitzen_sofa": a_sitzen_sofa, "handy": a_handy, "verschraenkt": a_verschraenkt,
    "wegdrehen": a_wegdrehen, "lachen": a_lachen, "hund_streicheln": a_hund_streicheln, "hund_begruessen": a_hund_begruessen,
    "hand_schulter": a_hand_schulter, "greifen": a_greifen, "tuer_oeffnen": a_tuer_oeffnen, "gehen": a_gehen, "umdrehen": a_umdrehen,
    "aufstehen": a_aufstehen, "hinsetzen": a_hinsetzen, "atmen": a_atmen, "zuhoeren": a_zuhoeren, "sprechen": a_sprechen,
    "liegen": a_liegen,
}
F.MIMIK.setdefault("starren", ("leer", "offen", "flach", "gerade"))
F.MIMIK.setdefault("augen_zu", ("leer", "zu", "normal", "gerade"))
F.MIMIK.setdefault("handy", ("leer", "halb", "normal", "gerade"))
F.MIMIK.setdefault("angespannt", ("leer", "schlitz", "boese", "gerade"))
MIMIKEN = sorted(F.MIMIK)


# ================================================================== arm01 (12.12.): Figur6, Haende, Mund, neue Aktionen
# Neu nur hier. Alles oben ist aus keiner01 kopiert (gekuerzt um Aktionen, die arm01 nicht braucht).
_BREIT = [0.0]


def _mund_param(cr, auf, rund, ecke):
    """Wie keiner01, plus Breite (e/i: breiter, flacher Mund) aus _BREIT[0]."""
    breit = _BREIT[0]
    cx, cy = 388.0, 520.0
    w = 42.0 - 14.0 * rund + 18.0 * breit
    if auf < 0.04:
        F.strich(cr, f"M {cx - w} {cy + ecke} C {cx - w * 0.4} {cy - ecke * 0.6}, {cx + w * 0.4} {cy - ecke * 0.6}, {cx + w} {cy + ecke}", 11)
        return
    h = (5.0 + 40.0 * auf) * (1.0 - 0.35 * breit)
    top = cy - 2 - h * 0.18
    d = (f"M {cx - w} {cy + ecke} C {cx - w * 0.55} {top - ecke * 0.4}, {cx + w * 0.55} {top - ecke * 0.4}, {cx + w} {cy + ecke} "
         f"C {cx + w * 0.75} {cy + h}, {cx - w * 0.75} {cy + h}, {cx - w} {cy + ecke} Z")
    F.flaeche(cr, d, "#4a2634", 8)
    cr.save(); F.pfad(cr, d); cr.clip()
    if auf > 0.45 or breit > 0.5:
        cr.rectangle(cx - w, top - 4, 2 * w, 6 + 7 * auf); F.farbe(cr, "#fbf8f2"); cr.fill()
    if auf > 0.25:
        cr.save(); cr.translate(cx, cy + h * 0.78); cr.scale(w * 0.62, h * 0.32); cr.arc(0, 0, 1, 0, 7); cr.restore()
        F.farbe(cr, "#d8707c"); cr.fill()
    cr.restore()
    F.pfad(cr, d); F.farbe(cr, F.TINTE); cr.set_line_width(8); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()


def _mund_press(cr):
    """m/b/p: Lippen aufeinandergepresst (etwas breiter, wulstig)."""
    F.strich(cr, "M 350 522 C 370 516, 408 516, 426 522", 15)
    F.strich(cr, "M 356 528 C 374 532, 402 532, 420 528", 5, "#c96a7a", 0.9)


# Mundformen fuer Lippensynchronitaet (zustand mundform=...): zu, halb, offen, ou (o/u rund), ei (e/i breit), mbp (gepresst)
MUNDFORMEN = {"zu": dict(mund=0.0), "halb": dict(mund=0.45), "offen": dict(mund=1.0), "ou": dict(mund=0.7, mund_rund=0.85),
              "ei": dict(mund=0.40, mund_breit=0.85), "mbp": dict(mund=0.0, mund_press=1.0)}


def mund_form_voll(woerter, t):
    """Wie mund_form, aber als Zustands-Dict mit allen Formen: {mund, mund_rund, mund_breit, mund_press}.
    e/i -> breit, o/u -> rund, Silbe beginnt mit m/b/p -> erst 0,06 s gepresst. Ausserhalb der Woerter: Mund zu."""
    auf, rund = mund_form(woerter, t)
    o = dict(mund=auf, mund_rund=rund, mund_breit=0.0, mund_press=0.0)
    for wd in woerter:
        s, e = float(wd["s"]), float(wd["e"])
        if s - 0.04 <= t < e + 0.06:
            txt = "".join(c for c in wd["w"].lower() if c.isalpha()) or "e"
            if e - s > 0.75:
                s = e - 0.3
            vok = _vokale(txt) or ["e"]
            ph = _klemm((t - s) / max(e - s, 0.05)) * len(vok)
            v = vok[min(int(ph), len(vok) - 1)]
            if v in ("e", "i", "ie", "ä", "ae"):
                o["mund_breit"] = 0.8 * min(1.0, auf * 2.5)
            if txt[0] in "mbp" and t - s < 0.06:
                o.update(mund=0.0, mund_press=1.0)
            break
    return o


# ------------------------------------------------------------------ Haende: neue Handform "klein" (Daumen + Zeigefinger fast zu)
_hand_alt = hand_zeichnen


def hand_zeichnen(cr, e, h, art="locker", mitte_x=389.0):
    if art != "klein":
        return _hand_alt(cr, e, h, art, mitte_x)
    dx, dy = h[0] - e[0], h[1] - e[1]
    l = math.hypot(dx, dy) or 1.0
    ux, uy = dx / l, dy / l
    nx, ny = -uy, ux
    a0 = math.atan2(uy, ux)
    q = nx * (mitte_x - h[0])
    sd = 1.0 if (q >= 0 or abs(q) < 4) else -1.0
    cx, cy = h[0] + ux * 3, h[1] + uy * 3
    cr.save(); cr.translate(cx, cy); cr.rotate(a0); cr.scale(21, 19); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    F.farbe(cr, F.TINTE); cr.fill()
    for o in (-12.0, -4.0):                                       # Mittel-, Ring-, kleiner Finger eingerollt
        bx, by = cx + ux * 13 - nx * o * sd, cy + uy * 13 - ny * o * sd
        _finger(cr, bx, by, a0, (7, 6, 5), (-0.9 * sd, -1.0 * sd, -1.0 * sd), 9.5)
    bx, by = cx + ux * 13 + nx * 4 * sd, cy + uy * 13 + ny * 4 * sd   # Zeigefinger, zum Daumen gebogen
    _finger(cr, bx, by, a0 - 0.15 * sd, (15, 12, 9), (0, 0.35 * sd, 0.5 * sd), 9.5)
    tx, ty = cx + nx * sd * 15 - ux * 2, cy + ny * sd * 15 - uy * 2     # Daumen
    _finger(cr, tx, ty, a0 + 0.35 * sd, (18, 16), (0, -0.55 * sd), 10)


# ------------------------------------------------------------------ Figur6: Uhr, Kinnlade, gepresster Mund, breiter Mund
class Figur6(Figur5):
    """Figur5 + arm01: Golduhr am Handgelenk (a['uhr'] = 'l'/'r'), Kinnlade faellt (pose kinnlade 0..1, Uebertreibung bis auf die
    Brust), mund_press (m/b/p), mund_breit (e/i)."""

    def _teile(self, p):
        r = super()._teile(p)
        self._r = r
        return r

    def _arm(self, cr, s, e, h, hand=True):
        super()._arm(cr, s, e, h, hand)
        uhr = self.a.get("uhr")
        if not uhr or not hand or getattr(self, "_arme_unterdrueckt", False):
            return
        r = getattr(self, "_r", None)
        if r is None:
            return
        seite = "l" if (abs(s[0] - r["sch_l"][0]) < 1e-6 and abs(s[1] - r["sch_l"][1]) < 1e-6) else "r"
        if seite != uhr:
            return
        dx, dy = h[0] - e[0], h[1] - e[1]
        l = math.hypot(dx, dy) or 1.0
        ux, uy = dx / l, dy / l
        nx, ny = -uy, ux
        px, py = h[0] - ux * 34, h[1] - uy * 34
        F.strich(cr, f"M {px - nx * 19} {py - ny * 19} L {px + nx * 19} {py + ny * 19}", 22, F.TINTE)
        F.strich(cr, f"M {px - nx * 17} {py - ny * 17} L {px + nx * 17} {py + ny * 17}", 14, "#e2b33c")
        cr.arc(px, py, 14, 0, 7); F.farbe(cr, "#e2b33c"); cr.fill_preserve(); F.farbe(cr, F.TINTE); cr.set_line_width(5); cr.stroke()
        cr.arc(px, py, 9, 0, 7); F.farbe(cr, "#f6f1e2"); cr.fill()
        F.strich(cr, f"M {px} {py} L {px} {py - 6} M {px} {py} L {px + 5} {py}", 2.5, F.TINTE)

    def _kopf(self, cr, p):
        hinten = p.get("ansicht") == "hinten"
        dreh = p.get("kopf_dreh", 0.0) * 34
        if p.get("mund_press") and not hinten:
            q = dict(p); q.pop("mund_auf", None)
            Figur5._kopf(self, cr, q)
            cr.save(); cr.translate(dreh, 0); _mund_press(cr); cr.restore()
        else:
            _BREIT[0] = float(p.get("mund_breit", 0.0))
            try:
                Figur5._kopf(self, cr, p)
            finally:
                _BREIT[0] = 0.0
        k = float(p.get("kinnlade", 0.0))
        if k > 0.01 and not hinten:
            J = 330.0 * k
            cr.save(); cr.translate(dreh, 0)
            haut = "#f6ece9"
            kiefer = (f"M 312 520 C 296 {590 + J * 0.55}, 326 {642 + J}, 388 {648 + J} C 450 {642 + J}, 480 {590 + J * 0.55}, 464 520 Z")
            F.flaeche(cr, kiefer, haut, 12)
            if self.a.get("vollbart"):         # Bart nur als Rand um das herabgefallene Kinn (Gesicht bleibt hell)
                F.strich(cr, f"M 318 {560 + J * 0.55} C 322 {620 + J}, 350 {646 + J}, 388 {650 + J} C 426 {646 + J}, 454 {620 + J}, "
                             f"458 {560 + J * 0.55}", 26, self.a.get("bartfarbe", "#3a2f34"))
            mund = (f"M 350 508 C 356 494, 420 494, 426 508 C 436 {560 + J * 0.8}, 414 {590 + J}, 388 {594 + J} "
                    f"C 362 {590 + J}, 340 {560 + J * 0.8}, 350 508 Z")
            F.flaeche(cr, mund, "#4a2634", 9)
            cr.save(); F.pfad(cr, mund); cr.clip()
            F.flaeche(cr, "M 336 498 L 440 498 L 440 528 C 410 536, 366 536, 336 528 Z", "#fbf8f2", 0)
            cr.save(); cr.translate(388, 590 + J * 0.95); cr.scale(36, 20 + 6 * k); cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, "#d8707c"); cr.fill()
            cr.restore()
            cr.restore()


def _figur6(name, quelle):
    return Figur6(name, **dict(quelle.a))


FIGUREN.update({"vater": _figur6("vater", BS.VATER_R), "sohn": _figur6("sohn", BS.SOHN_R), "bauer": _figur6("bauer", BS.BAUER),
                "baeuerin": _figur6("baeuerin", BS.BAEUERIN), "maedchen": _figur6("maedchen", BS.MAEDCHEN),
                "bauernjunge": _figur6("bauernjunge", BS.BAUERNJUNGE), "butler": _figur6("butler", BS.BUTLER)})
HOEHE.update({"vater": 1.84, "sohn": 1.38, "bauer": 1.80, "baeuerin": 1.66, "maedchen": 1.28, "bauernjunge": 1.40, "butler": 1.80})
HAUPT = ("vater", "sohn")
HUNDE = ("hund1", "hund2", "hund3", "hund4", "pudel")
SEED.update({"vater": 13, "sohn": 29, "bauer": 7, "baeuerin": 19, "maedchen": 3, "bauernjunge": 37, "butler": 43})
ECKE.update({"gluecklich": -8, "selbstsicher": -4, "weise": -5, "schmollend": 6, "genervt": 3, "traeumen": -5, "lachen_laut": -8})
SITZ["auto"] = 0.34
LENKRAD_M, LENKRAD_R = 0.60, 0.17        # Lenkradmitte (Welt-m ueber dem Wagenboden = Fusspunkt) und Kranzradius
LICHT_FIGUR.update({
    "gold": LI.LAGEN["tief_links"].mit(name="gold", sonne=(0.99, 0.85, 0.69), schatten=(0.80, 0.64, 0.72), rand=(1.0, 0.84, 0.55),
                                        rand_staerke=0.85, boden=(1.0, 0.88, 0.74)),
    "daemmerung": LI.LAGEN["daemmerung"].mit(sonne=(0.96, 0.80, 0.82), schatten=(0.58, 0.54, 0.78)),
    "nacht_mond": LI.LAGEN["nacht"].mit(name="nacht_mond", azimut=-40, hoehe=35, sonne=(0.74, 0.80, 1.0), schatten=(0.42, 0.47, 0.74),
                                        rand=(0.80, 0.88, 1.0), rand_staerke=0.6, glanz=0.25, band=0.6),
    "laterne": LI.LAGEN["nacht"].mit(name="laterne", azimut=60, hoehe=20, sonne=(1.0, 0.86, 0.66), schatten=(0.46, 0.46, 0.72),
                                     rand=(1.0, 0.78, 0.45), rand_staerke=0.9, glanz=0.35, boden=(0.92, 0.82, 0.80), band=0.3),
    "villa": LI.LAGEN["mittag"].mit(name="villa", azimut=20, hoehe=50, sonne=(1.0, 0.97, 0.90), schatten=(0.88, 0.82, 0.88),
                                    rand=(1.0, 0.92, 0.75), rand_staerke=0.5, glanz=0.5),
    "auto_nacht": LI.LAGEN["nacht"].mit(name="auto_nacht", azimut=-30, hoehe=25, sonne=(0.76, 0.80, 1.0), schatten=(0.44, 0.47, 0.76),
                                        rand=(1.0, 0.80, 0.55), rand_staerke=0.7, glanz=0.2, boden=(1.0, 0.86, 0.72), band=0.4),
})
F.MIMIK.setdefault("traeumen", ("leer", "funkeln", "normal", "sanft"))


def _griff(hand, w=90.0):
    return dict(art="griff", hand=hand, winkel=w)


# ------------------------------------------------------------------ Auto
def a_auto_fahrer(z, t):
    """Faehrt das Cabrio (Sitz 0,34 m ueber dem Wagenboden = Fusspunkt). Beide Haende am Lenkrad (10 und 2 Uhr, Finger um den Kranz);
    Lenkrad wird mitgezeichnet (lenkrad=False: nicht; Meta 'lenkrad' {mitte, radius} px). lenken = Lenkwinkel Grad (Haende drehen mit).
    finger 0..1: rechte (Bild-)Hand vom Lenkrad hoch, Zeigefinger gestreckt (lehrerhaft), die linke bleibt am Lenkrad.
    krawatte 0..1: rechte Hand richtet die Krawatte (Raeuspern). zurueck 0..1: lehnt sich zufrieden zurueck, rechte Hand unten am Kranz.
    lenkrad_m / lenkrad_r / lenkrad_x (Welt-m). kinnlade 0..1 (mit mimik 'schockiert'). Mimik Std. 'neutral'."""
    M = z["_M"]
    zz = dict(z); zz.setdefault("basis", "auto")
    p = _basis(zz, t, M, "auto")
    lm = float(z.get("lenkrad_m", LENKRAD_M)); rr = float(z.get("lenkrad_r", LENKRAD_R)); lx = float(z.get("lenkrad_x", 0.0))
    dreh = float(z.get("lenken", 0.0))

    def kranz(wg):
        a = math.radians(wg - dreh)
        return (lx + rr * math.cos(a), lm + rr * math.sin(a) * 0.94)
    gl, gr = kranz(150), kranz(30)
    p.update(hand_l=M.W(*gl), hand_r=M.W(*gr), ell_l="aussen", ell_r="aussen", vorn="lr", hand_art_l="griff", hand_art_r="griff")
    rechts_am_kranz = True
    zr = weich(float(z.get("zurueck", 0.0)))
    if zr > 0:
        p["hand_r"] = misch({"h": p["hand_r"]}, {"h": M.W(*kranz(-55))}, zr)["h"]
        p.update(vor=p.get("vor", 0.0) - 0.10 * zr, kopf_neig=p.get("kopf_neig", 0) - 3 * zr)
    fi = weich(float(z.get("finger", 0.0)))
    if fi > 0:
        p["hand_r"] = misch({"h": p["hand_r"]}, {"h": M.S(0.24, 1.30 + 0.01 * math.sin(t * 5))}, fi)["h"]
        p["ell_r"] = "unten"
        if fi > 0.5:
            p["hand_art_r"] = "zeige"; rechts_am_kranz = False
    kw = weich(float(z.get("krawatte", 0.0)))
    if kw > 0:
        p["hand_r"] = misch({"h": p["hand_r"]}, {"h": M.S(0.035, 1.12 + 0.008 * math.sin(t * 11))}, kw)["h"]
        p["ell_r"] = "unten"
        p["kopf_neig"] = p.get("kopf_neig", 0) - 4 * kw
        if kw > 0.5:
            rechts_am_kranz = False
    dinge = []
    if z.get("lenkrad", True):
        dinge.append(dict(art="lenkrad", mitte=(lx, lm), r_m=rr, dreh=dreh))
    dinge.append(_griff("hand_l", 150 - dreh - 90))
    if rechts_am_kranz:
        dinge.append(_griff("hand_r", (30 if zr < 0.5 else -55) - dreh - 90))
    elif kw > 0.5:
        dinge.append(_griff("hand_r", 90.0))
    p.setdefault("mimik", "neutral")
    return p, dinge


def a_auto_beifahrer(z, t):
    """Sitzt im Cabrio (Beifahrer). Std.: Haende auf den Oberschenkeln. handy=True (+ tippen, halt, balken=0..4: Empfang), verschraenkt=True,
    finger_kinn=True (Zeigefinger am Kinn, nachdenklich; mit blick nach oben: mimik 'traeumen'), nicken=True, strahlen=True (Mimik
    'gluecklich'). Kopf zum Vater: blick=-1 (links im Bild). Mimik Std. 'neutral' (handy: 'genervt', verschraenkt: 'schmollend')."""
    M = z["_M"]
    zz = dict(z); zz.setdefault("basis", "auto")
    p = _basis(zz, t, M, "auto")
    _schoss(M, p)
    dinge = []
    if z.get("handy"):
        dinge = _handy_dinge(z, t, M, p, tippen=float(z.get("tippen", 0.0)), halt=z.get("halt", "l"))
        dinge[0]["balken"] = z.get("balken")
        p["kopf_runter"] = 0.28; p["blick"] = (0.0, 0.9)
        p.setdefault("mimik", "genervt")
    elif z.get("verschraenkt"):
        v = BS.verschraenkt(t)
        hy = p["hueft"][1]
        p.update(hand_l=(v["hand_l"][0], v["hand_l"][1] + hy), hand_r=(v["hand_r"][0], v["hand_r"][1] + hy), ell_l="unten", ell_r="unten",
                 vorn="lr", hand_art_l="locker", hand_art_r="locker")
        p.setdefault("mimik", "schmollend")
    if z.get("finger_kinn"):
        p.update(hand_r=M.S(0.04, 1.17 + 0.006 * math.sin(t * 4)), ell_r="unten", hand_art_r="zeige", vorn="lr",
                 hand_l=M.S(0.10, 0.90), ell_l="unten", hand_art_l="offen")
        p.setdefault("mimik", "traeumen")
    if z.get("nicken"):
        p["kopf_runter"] = p.get("kopf_runter", 0.0) + 0.14 * max(0.0, math.sin(t * 7.0))
    if z.get("strahlen"):
        p.setdefault("mimik", "gluecklich")
    p.setdefault("mimik", "neutral")
    return p, dinge


def a_aussteigen(z, t):
    """u 0..1: steigt aus dem Cabrio (vom Beifahrersitz): rechte (Bild-)Hand greift die Tuer-Oberkante bei ziel=(dx, h) Welt-m
    (Std. (0,40, 0,85)) (0..0,25), stemmt sich hoch und tritt heraus (0,25..0,65), steht (0,85), laesst los (1)."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zx, zy = z.get("ziel", (0.40, 0.85))
    zz = dict(z); zz.setdefault("basis", "auto"); zz["handy"] = False; zz["verschraenkt"] = False; zz["finger_kinn"] = False
    a, _ = a_auto_beifahrer(zz, t)
    a = dict(a); a.pop("mimik", None)
    dh_sitz = M.dh
    a2 = dict(a); a2.update(hand_r=M.W(zx, zy), ell_r="aussen", hand_art_r="griff")
    M.dh = 0.0
    c = stand(z, t); c.update(hand_r=M.W(zx, zy), ell_r="aussen", hand_art_r="griff", vorn="r")
    d = stand(z, t)
    q = weich(u01(u, 0.25, 0.85))
    if u < 0.25:
        p = misch(a, a2, weich(u01(u, 0.0, 0.25)))
        M.dh = dh_sitz
    elif u < 0.85:
        p = misch(a2, c, q)
        p["sitz"] = 1.0 - q
        M.dh = dh_sitz * (1 - q)
    else:
        p = misch(c, d, weich(u01(u, 0.85, 1.0)))
    if u >= 0.95:
        p.pop("sitz", None)
    p.setdefault("mimik", "neutral")
    return p, ([_griff("hand_r", 0.0)] if 0.2 < u < 0.92 else [])


# ------------------------------------------------------------------ Rennen (Arme gegengleich)
def a_rennen(z, t):
    """u = Weg in METERN (nach Bild-rechts; spiegel=True nach links). Laufzyklus (Flugphase), Arme angewinkelt und gegengleich zu den
    Beinen, Oberkoerper vorgeneigt. Mimik Std. 'gluecklich'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    p = F.schritt(u * M.k, schrittlaenge=260.0, hub=75.0, lauf=True)
    sw = p.get("schwung", 0.0) / 2.2
    p.update(hand_l=M.P(-0.08 + 0.17 * sw, 0.92 + 0.08 * abs(sw)), hand_r=M.P(0.10 - 0.17 * sw, 0.92 + 0.08 * abs(sw)),
             ell_l="aussen", ell_r="aussen", hand_art_l="faust", hand_art_r="faust", vorn="lr")
    p.setdefault("mimik", "gluecklich")
    return p, []


# ------------------------------------------------------------------ Villa: verwoehnter Sohn
def a_motzen(z, t):
    """Steht und motzt stumm (Mund bleibt zu, der Erzaehler spricht): Arme verschraenkt, alle 'takt' s (Std. 2,6) wirft er die Arme
    auseinander (Handflaechen offen, Schultern hoch), schuettelt den Kopf und stampft. geste 0..1 setzt die Geste von Hand.
    Mimik Std. 'schmollend' (bei der Geste 'genervt')."""
    M = z["_M"]
    p = stand(z, t)
    takt = float(z.get("takt", 2.6))
    ph = (t % takt) / takt
    g = float(z["geste"]) if z.get("geste") is not None else weich(u01(ph, 0.45, 0.6)) * (1 - weich(u01(ph, 0.85, 1.0)))
    v = BS.verschraenkt(t)
    w = math.sin(t * 12)
    aus_l, aus_r = M.P(-0.40, 1.00 + 0.03 * w), M.P(0.42, 1.02 - 0.03 * w)
    p.update(hand_l=misch({"h": v["hand_l"]}, {"h": aus_l}, g)["h"], hand_r=misch({"h": v["hand_r"]}, {"h": aus_r}, g)["h"],
             ell_l="unten", ell_r="unten", vorn="lr", hand_art_l="offen" if g > 0.5 else "locker", hand_art_r="offen" if g > 0.5 else "locker",
             schulter=0.25 * g, kopf_neig=p.get("kopf_neig", 0) + 5 * math.sin(t * 7) * g)
    st = math.sin(math.pi * u01(ph, 0.6, 0.72)) if z.get("geste") is None else 0.0
    p["fuss_r"] = (48.0, -40.0 * st)
    p.setdefault("mimik", "genervt" if g > 0.5 else "schmollend")
    return p, []


def a_teller_wegschieben(z, t):
    """u 0..1: sitzt am Tisch (Stuhl 0,46, Tisch 0,76 m), schiebt den Goldteller mit Hummer mit der rechten (Bild-)Hand weg
    (0,2..0,75: von x 0,12 nach 0,50 m) und dreht den Kopf angewidert weg. Teller wird hier gezeichnet (Meta 'teller' px).
    Mimik Std. 'schmollend'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    p = sitz_pose(z, t, M, sitz_m=float(z.get("sitz_m", SITZ_M)))
    tx = 0.12 + 0.20 * weich(u01(u, 0.2, 0.75)) * M.kn / M.k * 1.0
    p.update(hand_r=M.W(tx, HAND_TISCH_M + 0.01), ell_r_p=M.W(0.12 + tx * 0.45, HAND_TISCH_M + 0.07), ell_gew_r=1.0, hand_art_r="offen",
             kopf_dreh=-0.35 * weich(u01(u, 0.1, 0.4)), blick=(-0.6, 0.0), neig=p.get("neig", 0) - 3 * weich(u01(u, 0.2, 0.75)))
    p.setdefault("mimik", "schmollend")
    return p, [dict(art="hummer", mitte=M.W(tx + 0.21, HAND_TISCH_M - 0.005))]


def a_haende_kopf(z, t):
    """u 0..1: schlaegt die Haende an den Kopf (0..0,35 hoch, 0,35..0,45 klatsch an die Kopfseiten, danach halten + Kopfschuetteln).
    Die Haende liegen seitlich am Kopf (nie vor dem Gesicht). basis stehen/sitzen. Mimik Std. 'verzweifelt'."""
    M = z["_M"]
    u = float(z.get("u", 1.0))
    p = _basis(z, t, M)
    k1 = weich(u01(u, 0.0, 0.35)); k2 = weich(u01(u, 0.35, 0.45))
    for s_, sg in (("l", -1), ("r", 1)):
        ruhe = M.S(0.25 * sg, 0.75); aus = M.S(0.46 * sg, 1.55); kopf = M.S(0.315 * sg, 1.47)
        h = misch({"h": ruhe}, {"h": aus}, k1)["h"]
        h = misch({"h": h}, {"h": kopf}, k2)["h"]
        p["hand_" + s_] = h; p["ell_" + s_] = "aussen"; p["hand_art_" + s_] = "offen"
    p.update(vorn="lr", schulter=0.25 * k1, kopf_neig=p.get("kopf_neig", 0) + 4 * math.sin(t * 8) * k2)
    p.setdefault("mimik", "verzweifelt")
    return p, []


def a_so_klein(z, t):
    """Zeigt mit Daumen und Zeigefinger 'so klein' (rechte Bild-Hand neben dem Kopf, nie davor), linke Hand in der Huefte.
    Mimik Std. 'genervt'."""
    M = z["_M"]
    p = stand(z, t)
    p.update(hand_r=M.S(0.37, 1.42 + 0.01 * math.sin(t * 3)), ell_r="unten", hand_art_r="klein",
             hand_l=M.S(-0.21, 0.78), ell_l_p=M.S(-0.32, 0.97), ell_gew_l=1.0, hand_art_l="faust", vorn="lr",
             kopf_neig=p.get("kopf_neig", 0) + 4, blick=(0.5, -0.2))
    p.setdefault("mimik", "genervt")
    return p, []


def a_geschenk_wegwerfen(z, t):
    """u 0..1: haelt einen Geschenkkarton mit beiden Haenden (0..0,35), hebt ihn rechts ueber die Schulter (0,35..0,5) und wirft ihn
    achtlos weg nach ziel=(dx, h) Welt-m (Std. (1,0, 0,0)): Flug 0,5..0,8 (dreht sich), danach liegt er (Meta geschenk_lage px,
    geschenk_ab=1). farbe=(f, dunkel), groesse_m. Mimik Std. 'genervt'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    p = stand(z, t)
    zx, zy = z.get("ziel", (1.0, 0.0))
    g = float(z.get("groesse_m", 0.30))
    farbe = z.get("farbe", ("#3f72cf", "#2a4f99"))
    hoch = weich(u01(u, 0.35, 0.5))
    nach = weich(u01(u, 0.5, 0.65)) * (1 - weich(u01(u, 0.7, 1.0)))
    hr = misch({"h": M.S(0.17, 0.97)}, {"h": M.S(0.40, 1.30)}, hoch)["h"]
    if u >= 0.5:
        hr = misch({"h": hr}, {"h": M.S(0.44, 1.22)}, nach)["h"]
    if u > 0.7:
        hr = misch({"h": hr}, {"h": (201.0, -468.0)}, weich(u01(u, 0.7, 1.0)))["h"]
    hl = misch({"h": M.S(-0.17, 0.97)}, {"h": (-189.0, -480.0)}, hoch)["h"]
    p.update(hand_r=hr, hand_l=hl, ell_r="aussen", ell_l="aussen", vorn="lr", hand_art_r="griff" if u < 0.5 else "offen",
             hand_art_l="griff" if hoch < 0.3 else "locker", kopf_dreh=-0.15, blick=(-0.3, 0.0))
    p.setdefault("mimik", "genervt")
    dinge = []
    gk = g * M.k / M.kn                     # Kantenlaenge in Koerper-Metern
    if u < 0.5:
        if hoch < 0.3:
            c = M.S(0.0, 0.97)
        else:
            c = (hr[0] + 0.10 * M.kn, hr[1] - 0.12 * M.kn)      # Karton seitlich neben dem Kopf, nie vor dem Gesicht
        dinge.append(dict(art="geschenk", mitte=c, g=g, winkel=-25 * hoch, farbe=farbe))
        dinge.append(_griff("hand_r", 90.0))
        if hoch < 0.3:
            dinge.append(_griff("hand_l", 90.0))
    elif u < 0.8:
        q = u01(u, 0.5, 0.8)
        sx, sy = M.S(0.50, 1.42)
        ex, ey = M.W(zx, zy + g / 2)
        dinge.append(dict(art="geschenk", mitte=(sx + (ex - sx) * q, sy + (ey - sy) * q - math.sin(math.pi * q) * 0.35 * M.k), g=g,
                          winkel=-25 - 300 * q, farbe=farbe))
    else:
        dinge += [dict(art="geschenk", mitte=M.W(zx, zy + g / 2), g=g, winkel=-8, farbe=farbe),
                  dict(art="meta_f", key="geschenk_lage", punkt=M.W(zx, zy + g / 2), ab="geschenk_ab")]
    _ = gk
    return p, dinge


def a_gaehnen(z, t):
    """u 0..1 (~2 s): streckt beide Arme seitlich hoch (Faeuste), gaehnt mit weit offenem Mund und geschlossenen Augen (u 0,2..0,8).
    basis stehen/sitzen/sofa. Mimik automatisch ('gaehnen', davor/danach 'genervt')."""
    M = z["_M"]
    u = float(z.get("u", 0.5))
    p = _basis(z, t, M)
    _schoss(M, p)
    k = math.sin(math.pi * u01(u, 0.1, 0.9))
    for s_, sg in (("l", -1), ("r", 1)):
        ruhe = p.get("hand_" + s_, M.S(0.27 * sg, 0.72))
        p["hand_" + s_] = misch({"h": ruhe}, {"h": M.S(0.37 * sg, 1.52)}, k)["h"]
        p["ell_" + s_] = "aussen"; p["hand_art_" + s_] = "faust" if k > 0.4 else "locker"
    p.update(vorn="lr", schulter=0.30 * k, kopf_neig=p.get("kopf_neig", 0) - 4 * k)
    if not z.get("mimik"):
        p["mimik"] = "gaehnen" if 0.2 < u < 0.8 else "genervt"
    return p, []


# ------------------------------------------------------------------ Villa: Vater
def a_zeitung(z, t):
    """Haelt die aufgeschlagene Zeitung mit beiden Haenden vor sich; senken 0..1: 0 = Oberkante knapp unter den Augen (Vater schaut
    darueber), 1 = gesenkt (ganzes Gesicht frei). basis stehen/sitzen/sessel. Mimik Std. 'misstrauisch'. Meta 'zeitung' px."""
    M = z["_M"]
    p = _basis(z, t, M)
    cy = 1.22 - 0.30 * weich(float(z.get("senken", 0.0)))
    p.update(hand_l=M.S(-0.25, cy), hand_r=M.S(0.25, cy), ell_l="aussen", ell_r="aussen", vorn="lr", hand_art_l="griff", hand_art_r="griff")
    p.setdefault("mimik", "misstrauisch")
    return p, [dict(art="zeitung_v", mitte=M.S(0.0, cy - 0.02)), _griff("hand_l", 90.0), _griff("hand_r", 90.0)]


def a_spaehen(z, t):
    """Schaut hinter einem Tuerrahmen hervor: lehnt sich zur Seite (richtung Std. 'links' im Bild), Hand am Rahmen bei ziel=(dx, h)
    Welt-m (Std. (0,32 in Blickrichtung, 1,25)), Kopf und Augen schauen hin. Mimik Std. 'misstrauisch'."""
    M = z["_M"]
    sg = _richt(z, "links")
    zx, zy = z.get("ziel", (0.32 * sg, 1.25))
    p = stand(z, t)
    s_ = "l" if sg < 0 else "r"
    p.update({"hand_" + s_: M.W(zx, zy), "ell_" + s_: "unten", "hand_art_" + s_: "griff", "vorn": s_, "neig": 9.0 * sg,
              "hueft": (-18.0 * sg, p["hueft"][1]), "kopf_dreh": 0.3 * sg, "blick": (0.8 * sg, 0.0), "kopf_neig": 4.0 * sg})
    p.setdefault("mimik", "misstrauisch")
    return p, [_griff("hand_" + s_, 90.0)]


def a_kinn_reiben(z, t):
    """Denkt nach: rechte Hand reibt das Kinn (kleine Kreise), linke stuetzt den rechten Ellbogen. gluehbirne 0..1: Gluehbirne ueber dem
    Kopf geht an (Idee, Meta 'gluehbirne' px). basis moeglich. Mimik Std. 'schlau'."""
    M = z["_M"]
    p = _basis(z, t, M)
    p.update(hand_r=M.S(0.07 + 0.012 * math.sin(t * 6), 1.135 + 0.008 * math.cos(t * 6)), ell_r="unten", hand_art_r="locker",
             hand_l=M.S(0.12, 0.92), ell_l="unten", hand_art_l="offen", vorn="lr", kopf_neig=p.get("kopf_neig", 0) - 2)
    p.setdefault("mimik", "schlau")
    gb = z.get("gluehbirne")
    return p, ([dict(art="gluehbirne", an=float(gb))] if gb is not None else [])


# ------------------------------------------------------------------ Bauernhof
def a_winken(z, t):
    """Winkt mit der rechten (Bild-)Hand neben dem Kopf (beide=True: mit beiden). basis moeglich. Mimik Std. 'gluecklich'."""
    M = z["_M"]
    p = _basis(z, t, M)
    _schoss(M, p)
    w = math.sin(t * 9.0)
    p.update(hand_r=M.S(0.36 + 0.05 * w, 1.43), ell_r="unten", hand_art_r="offen", vorn="lr")
    if z.get("beide"):
        p.update(hand_l=M.S(-0.36 + 0.05 * w, 1.43), ell_l="unten", hand_art_l="offen")
    p.setdefault("mimik", "gluecklich")
    return p, []


def a_koffer_ziehen(z, t):
    """Zieht den riesigen Rollkoffer (Uebertreibung, Std. 0,85 m hoch) hinter sich her: geht nach Bild-rechts (u = Weg m wie gehen),
    linke Hand am Teleskopgriff, der Koffer rollt schraeg hinter ihm. stehen=True: steht daneben. koffer_m = Kofferhoehe.
    Meta 'koffer' {rad, oben}. Mimik Std. 'genervt'."""
    M = z["_M"]
    if z.get("stehen"):
        p = stand(z, t)
    else:
        p, _ = a_gehen(dict(z), t)
    p.update(hand_l=M.P(-0.30, 0.78), ell_l="aussen", hand_art_l="griff", vorn="lr")
    p.setdefault("mimik", "genervt")
    return p, [dict(art="koffer", hand="hand_l", hoehe_m=float(z.get("koffer_m", 0.85))), _griff("hand_l", 60.0)]


def a_korb_halten(z, t):
    """Haelt einen Weidenkorb an beiden Seitengriffen vor sich (Oeffnung bei korb_h Welt-m, Std. 0,90), hin = Welt-m zur Seite
    (zum Sohn strecken). handy_drin=True: das Handy liegt im Korb. Mimik Std. 'warm'. Meta 'korb' (Oeffnung px)."""
    M = z["_M"]
    p = stand(z, t)
    hin = float(z.get("hin", 0.0))
    cx = 0.0 + hin; ky = float(z.get("korb_h", 0.90))
    p.update(hand_l=M.W(cx - 0.24, ky - 0.05), hand_r=M.W(cx + 0.24, ky - 0.05), ell_l="aussen", ell_r="aussen", vorn="lr",
             hand_art_l="griff", hand_art_r="griff", kopf_runter=0.08, neig=p.get("neig", 0) + 30 * hin)
    p.setdefault("mimik", "warm")
    return p, [dict(art="korb", mitte=M.W(cx, ky), handy=bool(z.get("handy_drin"))), _griff("hand_l", 90.0), _griff("hand_r", 90.0)]


def a_handy_ablegen(z, t):
    """u 0..1: schaut traurig aufs Handy in der rechten (Bild-)Hand (0..0,3; Display: 0 Balken), fuehrt es zum Korb bei ziel=(dx, h)
    Welt-m (Std. (0,45, 0,95) = Korboeffnung) (0,3..0,65), laesst es bei 0,7 los (faellt bis 0,8 hinein), danach Meta handy_ab=1.
    balken (Std. 0). Mimik Std. 'schmollend'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zx, zy = z.get("ziel", (0.45, 0.95))
    p = stand(z, t)
    vorn_ = M.S(0.12, 1.00)
    ziel = M.W(zx - 0.02, zy + 0.12)
    hr = misch({"h": vorn_}, {"h": ziel}, weich(u01(u, 0.3, 0.65)))["h"]
    if u > 0.75:
        hr = misch({"h": hr}, {"h": (201.0, -468.0)}, weich(u01(u, 0.75, 1.0)))["h"]
    p.update(hand_r=hr, ell_r="aussen", hand_art_r="griff" if u < 0.7 else "offen", vorn="r",
             kopf_runter=0.20 * (1 - weich(u01(u, 0.3, 0.6))) + 0.08, blick=(0.3 * weich(u01(u, 0.3, 0.6)), 0.7))
    p.setdefault("mimik", "schmollend")
    dinge = []
    bal = z.get("balken", 0)
    if u < 0.7:
        dinge.append(dict(art="handy2d", mitte=(hr[0], hr[1] - 0.05 * M.kn), winkel=-8.0, halt="r_einhand", balken=bal))
    elif u < 0.8:
        q = u01(u, 0.7, 0.8)
        a_ = (ziel[0], ziel[1] - 0.05 * M.kn); e_ = M.W(zx, zy - 0.02)
        dinge.append(dict(art="handy2d", mitte=(a_[0] + (e_[0] - a_[0]) * q, a_[1] + (e_[1] - a_[1]) * q * q), winkel=-8 - 40 * q, halt=None,
                          balken=bal))
    else:
        dinge.append(dict(art="meta_f", key="handy_lage", punkt=M.W(zx, zy), ab="handy_ab"))
    return p, dinge


def a_eimer_tragen(z, t):
    """Traegt zwei volle Wassereimer (Haende am Buegel, Arme nach unten, Schultern runtergezogen, Knie leicht gebeugt).
    gehen=True + u (m): geht dabei. schweiss 0..1 (Std. 1): Schweisstropfen spritzen (Uebertreibung). Mimik Std. 'angestrengt'."""
    M = z["_M"]
    if z.get("gehen"):
        p, _ = a_gehen(dict(z), t)
    else:
        p = stand(z, t)
    bob = 0.01 * math.sin(t * 6.0)
    p.update(hand_l=M.P(-0.32, 0.68 + bob), hand_r=M.P(0.34, 0.68 - bob), ell_l="aussen", ell_r="aussen", vorn="lr", hand_art_l="griff",
             hand_art_r="griff", schulter=-0.18, neig=p.get("neig", 0) + 2.5 * math.sin(t * 3.0))
    p.setdefault("mimik", "angestrengt")
    sp = float(z.get("schweiss", 1.0))
    d = [dict(art="eimer", hand="hand_l", schwapp=math.sin(t * 4.0 + 0.5), spritzer=0.6),
         dict(art="eimer", hand="hand_r", schwapp=math.sin(t * 4.0 + 2.0), spritzer=0.6),
         _griff("hand_l", 0.0), _griff("hand_r", 0.0)]
    if sp > 0:
        d.append(dict(art="schweiss", staerke=sp))
    return p, d


def a_essen(z, t):
    """Sitzt am Tisch und isst mit der Gabel: je 'takt' s (Std. 2,6) Gabel vom Teller (rechts vorn auf dem Tisch) zum Mund, kaut
    (Mund bewegt sich), linke Hand flach auf dem Tisch. Mimik Std. 'gluecklich'."""
    M = z["_M"]
    takt = float(z.get("takt", 2.6))
    p = sitz_pose(z, t, M, sitz_m=float(z.get("sitz_m", SITZ_M)))
    q = (t % takt) / takt
    teller = M.W(0.16, HAND_TISCH_M + 0.04)
    mund = M.S(0.10, 1.25)
    h = kf(q, [(0.0, {"h": teller}), (0.12, {"h": teller}), (0.42, {"h": mund}), (0.55, {"h": mund}), (0.85, {"h": teller}),
               (1.0, {"h": teller})])["h"]
    lift = _klemm((teller[1] - h[1]) / max(1.0, teller[1] - mund[1]))
    p.update(hand_r=h, ell_gew_r=1.0 - weich(min(1.0, lift * 3)), ell_r="aussen", hand_art_r="griff", kopf_runter=0.05)
    kau = 0.0 if q < 0.55 else 0.22 * abs(math.sin(t * 9.0)) * (1 - u01(q, 0.85, 1.0))
    if z.get("mund") is None:
        p["_mund"] = max(kau, math.sin(math.pi * u01(q, 0.38, 0.52)) * 0.6)
    p.setdefault("mimik", "gluecklich")
    return p, [dict(art="gabel", hand="hand_r", winkel=-60.0 - 40 * lift, essen=q < 0.48), _griff("hand_r", 30.0)]


def a_springen(z, t):
    """u 0..1: springt (vom Steg ins Wasser): Absprung, Flugbogen hoehe Welt-m (Std. 0,45) - die Figur hebt im Sprite ab -, Landung.
    arschbombe=True: Knie angezogen, Arme um die Knie. Die Vorwaertsbewegung macht der Film. Meta 'luft_m'. Mimik Std. 'lachen_laut'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    hoehe = float(z.get("hoehe", 0.45))
    bombe = bool(z.get("arschbombe"))
    p = stand(z, t)
    sp = F.sprung(u, hoehe=hoehe * M.k, hocke=1.0 if bombe else 0.5)
    p.update(sp)
    if bombe and 0.15 < u < 0.9:
        p.update(hand_l=M.P(-0.13, 0.66), hand_r=M.P(0.13, 0.66), ell_l="aussen", ell_r="aussen", vorn="lr", kopf_runter=0.15,
                 hand_art_l="griff", hand_art_r="griff")
    p.setdefault("mimik", "lachen_laut")
    return p, [dict(art="meta", luft_m=round(-p.get("dy", 0.0) / M.k, 3))]


def a_schwimmen(z, t):
    """Steht/strampelt im Wasser (Wasserlinie wasser_m Welt-m ueber dem Fusspunkt, Std. Brusthoehe der Figur): alles darunter wird
    abgeschnitten, Arme paddeln an der Oberflaeche, Ringwellen + Spritzer. Fusspunkt = Grund. Meta 'wasser_linie' (y px).
    Mimik Std. 'lachen_laut'."""
    M = z["_M"]
    w = float(z.get("wasser_m", 1.00 * M.kn / M.k))
    p = stand(z, t)
    a = t * 5.0
    wk = w * M.k / M.kn                    # Wasserlinie in Koerper-Metern
    p.update(hueft=(p["hueft"][0], p["hueft"][1] + 6 * math.sin(t * 3)), hand_l=M.P(-0.40 + 0.05 * math.sin(a), wk + 0.03 * math.cos(a)),
             hand_r=M.P(0.40 - 0.05 * math.sin(a + 1), wk + 0.03 * math.cos(a + 1)), ell_l="aussen", ell_r="aussen", vorn="lr",
             hand_art_l="offen", hand_art_r="offen")
    p["_wasser_w"] = w
    p.setdefault("mimik", "lachen_laut")
    return p, [dict(art="wasser", punkt=M.W(0.0, w), spritzer=float(z.get("spritzer", 0.6)))]


def a_karotte_ziehen(z, t):
    """Zieht an der Riesen-Karotte (allein oder in der Kette): beide Haende greifen das Kraut bzw. den Vordermann bei ziel=(dx, h)
    Welt-m (Std. (0,38, 0,78); Meta 'griff_ok' prueft die Reichweite), Knie gebeugt, Oberkoerper lehnt weg und ruckt (u 0..0,75);
    ab 0,8 ist sie draussen: kippt nach hinten, jubelt. Mimik Std. 'angestrengt' -> 'lachen_laut'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zx, zy = z.get("ziel", (0.38, 0.78))
    sg = 1.0 if zx >= 0 else -1.0
    p = stand(z, t)
    ruck = 0.025 * max(0.0, math.sin(t * 9.0)) * (1 - weich(u01(u, 0.7, 0.8)))
    los = weich(u01(u, 0.78, 0.92))
    p.update(hueft=(-12.0 * sg - 30 * sg * los, 60.0 + 60 * los), neig=-12.0 * sg - 10 * sg * los,
             hand_r=M.W(zx - sg * ruck, zy + 0.03), hand_l=M.W(zx - sg * (0.05 + ruck), zy - 0.02), ell_l="unten", ell_r="unten",
             vorn="lr", hand_art_l="griff", hand_art_r="griff")
    p.setdefault("mimik", "angestrengt" if u < 0.8 else "lachen_laut")
    return p, [_griff("hand_l", 90.0), _griff("hand_r", 90.0), dict(art="griff_pruefen", ziel=M.W(zx, zy))]


def a_schulterklopfen(z, t):
    """Wie hand_schulter (ziel = Schulter des anderen, Welt-m) mit Klopfen; Mimik Std. 'lachen_laut'."""
    zz = dict(z); zz["klopfen"] = True; zz.setdefault("u", 1.0)
    p, d = a_hand_schulter(zz, t)
    if not z.get("mimik"):
        p["mimik"] = "lachen_laut"
    return p, d


def a_glotzen(z, t):
    """Sitzt auf dem Sofa und starrt aufs Handy (dazu licht='bildschirm'). Mimik Std. 'leer'."""
    zz = dict(z); zz.setdefault("basis", "sofa")
    p, d = a_handy(zz, t)
    if not z.get("mimik"):
        p["mimik"] = "leer"
    return p, d


# ------------------------------------------------------------------ Butler
def a_tablett(z, t):
    """Butler: traegt ein Silbertablett auf der linken (Bild-)Hand in Schulterhoehe, rechte Hand hinter dem Ruecken. inhalt 'glas' / None.
    zucken 0..1: zuckt erschrocken (Schultern hoch, Tablett kippt, Mimik 'erschrocken'). Mimik Std. 'ruhig'."""
    M = z["_M"]
    zk = float(z.get("zucken", 0.0))
    p = stand(z, t)
    p.update(hand_l=M.P(-0.32, 1.18 + 0.04 * zk), ell_l="unten", hand_art_l="offen", hand_r=M.P(0.08, 0.80), ell_r="aussen",
             hand_art_r="faust", vorn="l", schulter=0.35 * zk)
    if zk > 0.3:
        p.setdefault("mimik", "erschrocken")
    p.setdefault("mimik", "ruhig")
    return p, [dict(art="tablett", hand="hand_l", neig=-12 * zk + 2 * math.sin(t * 20) * zk, inhalt=z.get("inhalt", "glas"))]


def a_tueten_abstellen(z, t):
    """u 0..1: traegt zwei Einkaufstueten an den Henkeln (0..0,15), geht in die Knie und stellt sie ab (0,15..0,6), laesst los (0,65),
    richtet sich auf (bis 1). Danach stehen sie bei x = +-0,34 Welt-m am Boden (Meta tueten_lage [l, r] px). Mimik Std. 'ruhig'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    p = stand(z, t)
    k = weich(u01(u, 0.15, 0.6)) * (1 - weich(u01(u, 0.7, 1.0)))
    hy = 0.66 - 0.17 * weich(u01(u, 0.15, 0.6))
    p.update(hueft=(p["hueft"][0], p["hueft"][1] + 110 * k), kopf_runter=0.15 * k)
    dinge = []
    if u < 0.65:
        p.update(hand_l=M.W(-0.34, hy), hand_r=M.W(0.34, hy), ell_l="aussen", ell_r="aussen", vorn="lr", hand_art_l="griff", hand_art_r="griff")
        dinge += [dict(art="tuete", hand="hand_l"), dict(art="tuete", hand="hand_r"), _griff("hand_l", 0.0), _griff("hand_r", 0.0)]
    else:
        dinge += [dict(art="tuete", punkt=M.W(-0.34, 0.0), steht=True), dict(art="tuete", punkt=M.W(0.34, 0.0), steht=True),
                  dict(art="meta", tueten_ab=1)]
    p.setdefault("mimik", "ruhig")
    return p, dinge


def a_liegen_arm(z, t):
    """liegen (wie keiner01) + arme='kopf': liegt auf dem Ruecken (Wiese), Haende hinter dem Kopf verschraenkt, Ellbogen seitlich
    hoch, Blick nach oben (mimik z. B. 'traeumen'). Mit lage='boden' oder 'ruecken'."""
    p, d = a_liegen(z, t)
    if z.get("arme") == "kopf":
        p.update(hand_l=(-120.0, -905.0), hand_r=(120.0, -905.0), ell_l_p=(-300.0, -1010.0), ell_r_p=(300.0, -1010.0), ell_gew_l=1.0,
                 ell_gew_r=1.0, vorn="", hand_art_l="faust", hand_art_r="faust", fuss_l=(-70.0, 0.0), fuss_r=(90.0, 0.0))
        p.setdefault("blick", (0.0, -0.6))
        if not z.get("mimik"):
            p["mimik"] = "traeumen"
    return p, d


AKTIONEN.update({
    "liegen": a_liegen_arm,
    "auto_fahrer": a_auto_fahrer, "auto_beifahrer": a_auto_beifahrer, "aussteigen": a_aussteigen, "rennen": a_rennen,
    "motzen": a_motzen, "teller_wegschieben": a_teller_wegschieben, "haende_kopf": a_haende_kopf, "so_klein": a_so_klein,
    "geschenk_wegwerfen": a_geschenk_wegwerfen, "gaehnen": a_gaehnen, "zeitung": a_zeitung, "spaehen": a_spaehen,
    "kinn_reiben": a_kinn_reiben, "winken": a_winken, "koffer_ziehen": a_koffer_ziehen, "korb_halten": a_korb_halten,
    "handy_ablegen": a_handy_ablegen, "eimer_tragen": a_eimer_tragen, "essen": a_essen, "springen": a_springen,
    "schwimmen": a_schwimmen, "karotte_ziehen": a_karotte_ziehen, "schulterklopfen": a_schulterklopfen, "glotzen": a_glotzen,
    "tablett": a_tablett, "tueten_abstellen": a_tueten_abstellen,
})


# ------------------------------------------------------------------ Requisiten-Auftraege arm01 (von _dinge_malen aufgerufen)
def _d_lenkrad(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(z["_M"].W(*d["mitte"]))
    r = R.lenkrad(cr, c, m, licht, d.get("r_m", LENKRAD_R), d.get("dreh", 0.0) * sg)
    meta["lenkrad"] = {"mitte": _rund(c), "radius": round(r["radius"], 1)}


def _d_hummer(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(d["mitte"]); R.hummer_teller(cr, c, m, licht); meta["teller"] = _rund(c)


def _d_geschenk(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(d["mitte"])
    R.geschenk(cr, c, m, licht, d.get("g", 0.30), d.get("winkel", 0.0) * sg, farbe=d.get("farbe", ("#3f72cf", "#2a4f99")))
    meta["geschenk"] = _rund(c)


def _d_gluehbirne(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = (pk["kopf_oben"][0], pk["kopf_oben"][1] - 0.20 * m)
    R.gluehbirne(cr, c, m, an=d.get("an", 1.0), t=t); meta["gluehbirne"] = _rund(c)


def _d_koffer(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    r = R.rollkoffer(cr, hand, FUSS[1], m, licht, richtung=-1 * sg, hoehe_m=d.get("hoehe_m", 0.85), abstand_m=0.55)
    meta["koffer"] = {"rad": _rund(r["rad"]), "oben": _rund(r["oben"])}


def _d_korb(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    r = R.korb(cr, RA.w(d["mitte"]), m, licht, handy=d.get("handy", False)); meta["korb"] = _rund(r["oeffnung"])


def _d_eimer(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    R.eimer(cr, hand, m, licht, t, schwapp=d.get("schwapp", 0.0) * sg, spritzer=d.get("spritzer", 0.0))


def _d_schweiss(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    R.schweiss_spritzer(cr, pk["kopf"], pk["kopf_r"], t, d.get("staerke", 1.0), s=RA.s)


def _d_tablett(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = (hand[0], hand[1] - 0.025 * m); R.tablett(cr, c, m, licht, neig=d.get("neig", 0.0) * sg, inhalt=d.get("inhalt", "glas"))
    meta["tablett"] = _rund(c)


def _d_tuete(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    if d.get("steht"):
        c = RA.w(d["punkt"]); R.tuete(cr, c, m, licht, steht=True); meta.setdefault("tueten_lage", []).append(_rund(c))
    else:
        R.tuete(cr, hand, m, licht)


def _d_funkeln(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    if d["ort"] == "uhr":
        seite = "r" if (FIGUREN[z["figur"]].a.get("uhr", "r") == "r") != RA.sp else "l"
        e, h = pk["ell_" + seite], pk["hand_" + seite]
        l = math.hypot(h[0] - e[0], h[1] - e[1]) or 1.0
        c = (h[0] - (h[0] - e[0]) / l * 34 * RA.s, h[1] - (h[1] - e[1]) / l * 34 * RA.s)
    else:
        c = (pk["brust"][0], pk["brust"][1] - 0.05 * m)
    R.funkeln(cr, c, 0.07 * m, d.get("a", 1.0), t)
    meta["funkeln_" + d["ort"]] = _rund(c)


def _d_wasser(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(d["punkt"])
    R.wasser_linie(cr, c[0] - 0.45 * m, c[0] + 0.45 * m, c[1], m, t, d.get("spritzer", 0.6))
    meta["wasser_linie"] = round(c[1], 1)


def _d_gabel(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    w = d.get("winkel", -60.0)
    w = (180.0 - w) if RA.sp else w
    R.gabel(cr, hand, w, m, licht)


def _d_zeitung_v(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(d["mitte"])
    r = R.zeitung(cr, c, m, licht)
    meta["zeitung"] = _rund(c)
    return r


def _d_griff_pruefen(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    c = RA.w(d["ziel"])
    meta["griff_ok"] = bool(all(math.hypot(pk[k][0] - c[0], pk[k][1] - c[1]) < 0.10 * m for k in ("hand_l", "hand_r")))


_DINGE_ARM = {"lenkrad": _d_lenkrad, "hummer": _d_hummer, "geschenk": _d_geschenk, "gluehbirne": _d_gluehbirne, "koffer": _d_koffer,
              "korb": _d_korb, "eimer": _d_eimer, "schweiss": _d_schweiss, "tablett": _d_tablett, "tuete": _d_tuete, "funkeln": _d_funkeln,
              "wasser": _d_wasser, "gabel": _d_gabel, "zeitung_v": _d_zeitung_v, "griff_pruefen": _d_griff_pruefen}


# ================================================================== tiere02 (13.12.): MANN + FREUNDIN (Menschen-Teil, nur hier)
# Figuren BS.MANN / BS.FREUNDIN (besetzung.py, FigurT = Tolle/lange Haare/Dreitagebart). Neue Aktionen fuer beide, Mimiken,
# Meta handy_display (Kasten fuer die Kommentar-Karte) und sitz (Knickpunkte fuer threejs/sitzen/sitztafel.js).
MENSCHEN_T = ("mann", "freundin")


class FigurM(Figur6, BS.FigurT):
    """Figur6 (Haende, Mund, Kinnlade) + FigurT (Frisuren tiere02) + Kissen unter dem Kopf beim Liegen (pose '_kissen')."""

    def zeichne(self, cr, p, licht=None):
        if p.get("_kissen"):
            r = self._teile(p)
            cr.save(); cr.transform(r["m"])
            k = p["_kissen"]          # F-x-Seite, die unten aufliegt (+1/-1)
            cx = 386 + 40 * k
            d = (f"M {cx - 200} 300 C {cx - 214} 230, {cx - 150} 186, {cx - 60} 190 L {cx + 60} 190 C {cx + 150} 186, {cx + 214} 230, "
                 f"{cx + 200} 300 L {cx + 206} 600 C {cx + 214} 680, {cx + 150} 712, {cx + 60} 706 L {cx - 60} 706 "
                 f"C {cx - 150} 712, {cx - 214} 680, {cx - 206} 600 Z")
            F.pfad(cr, d)
            g = cairo.LinearGradient(cx - 210, 0, cx + 210, 0)
            for o, c in ((0, "#d9d3de"), (0.3, "#f6f3f0"), (0.7, "#f6f3f0"), (1, "#cfc8d6")):
                g.add_color_stop_rgb(o, *F._hex(c))
            cr.set_source(g); cr.fill_preserve(); F.farbe(cr, F.TINTE); cr.set_line_width(12); cr.set_line_join(cairo.LINE_JOIN_ROUND)
            cr.stroke()
            for q in (f"M {cx - 150} 250 C {cx - 120} 280, {cx - 120} 330, {cx - 150} 360", f"M {cx + 150} 600 C {cx + 120} 630, {cx + 126} 660, {cx + 156} 680"):
                F.strich(cr, q, 6, F.TINTE, 0.35)
            cr.restore()
        return super().zeichne(cr, p, licht)


FIGUREN.update({"mann": FigurM("mann", **dict(BS.MANN.a)), "freundin": FigurM("freundin", **dict(BS.FREUNDIN.a))})
HOEHE.update({"mann": 1.80, "freundin": 1.68})
SEED.update({"mann": 47, "freundin": 53})
F.MIMIK.update({
    "gekraenkt": ("leer", "unten", "traurig", "schmoll"),      # verletzt: Blick runter, Brauen innen hoch, Unterlippe vor
    "gruebelnd": ("leer", "halb", "misstrau", "schief"),       # nachdenklich: eine Braue tiefer, Mund schief zu
    "erleichtert": ("leer", "froh", "hoch", "laecheln"),       # erleichtert laechelnd (Brauen hoch, Augen froh)
    "innehalten": ("leer", "offen", "hoch", "gerade"),         # holt Luft / haelt inne, Augen offen (folgen 'blick')
})
ECKE.update({"gekraenkt": 8, "gruebelnd": 2, "erleichtert": -8, "innehalten": 0, "wuetend": 6})


def _tipp_daumen(cr, r, s, t, tempo=9.0):
    """Zwei-Daumen-Tippen (wuetend): Fingerkuppen umschliessen beide Laengskanten unten, die Daumen tippen abwechselnd schnell
    aufs untere Display-Drittel (Tastatur); die obere Haelfte (Kommentar) bleibt frei. r = Rueckgabe von R.handy."""
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = r["ecken"]
    L = lambda a, b, u: (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
    cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); F.farbe(cr, F.TINTE)
    for kante, sg in ((((x0, y0), (x3, y3)), -1), (((x1, y1), (x2, y2)), 1)):
        for u in (0.70, 0.82, 0.93):                                        # Fingerkuppen aussen an der Kante
            p = L(kante[0], kante[1], u)
            cr.move_to(p[0] + sg * 9 * s, p[1]); cr.line_to(p[0] - sg * 3 * s, p[1] + 1 * s); cr.set_line_width(11 * s); cr.stroke()
    for k, sg in ((0, -1), (1, 1)):
        ph = t * tempo + k * math.pi
        hub = max(0.0, math.sin(ph))                                         # 1 = gehoben, 0 = tippt
        basis = L((x3, y3) if sg < 0 else (x2, y2), (x0, y0) if sg < 0 else (x1, y1), 0.12)
        wx = (x0 + x1) / 2 + sg * r["breite"] * (0.10 + 0.12 * ((int(ph / (2 * math.pi)) * 7 + k * 3) % 3) / 2)
        wy = L((x0, y0), (x3, y3), 0.74 + 0.08 * ((int(ph / (2 * math.pi)) * 5 + k) % 3) / 2)[1]
        tip = (wx + sg * 10 * s * hub, wy + 10 * s * hub)
        bx, by = basis[0] + sg * 14 * s, basis[1] + 6 * s
        cr.move_to(bx, by); cr.curve_to(bx - sg * 6 * s, by - 14 * s, tip[0] + sg * 10 * s, tip[1] + 8 * s, tip[0], tip[1])
        cr.set_line_width(14 * s); cr.stroke()
        if hub < 0.25:                                                      # Tipp-Ring auf dem Display
            cr.arc(tip[0], tip[1] - 2 * s, 11 * s, 0, 7); cr.set_source_rgba(1, 1, 1, 0.5); cr.set_line_width(2.5 * s); cr.stroke()
            F.farbe(cr, F.TINTE)


_DISPLAY_BILDER = {}


def _display_bild(cr, c, w, dw, dh, name):
    """PNG daten/<name>.png formatfuellend in das gedrehte Display (abgerundete Ecken) zeichnen."""
    if name not in _DISPLAY_BILDER:
        _DISPLAY_BILDER[name] = cairo.ImageSurface.create_from_png(str(D.parent / "daten" / (name + ".png")))
    img = _DISPLAY_BILDER[name]
    iw, ih = img.get_width(), img.get_height()
    cr.save(); cr.translate(*c); cr.rotate(math.radians(w))
    rr = min(dw, dh) * 0.12
    cr.new_sub_path()
    cr.arc(dw / 2 - rr, -dh / 2 + rr, rr, -math.pi / 2, 0); cr.arc(dw / 2 - rr, dh / 2 - rr, rr, 0, math.pi / 2)
    cr.arc(-dw / 2 + rr, dh / 2 - rr, rr, math.pi / 2, math.pi); cr.arc(-dw / 2 + rr, -dh / 2 + rr, rr, math.pi, 1.5 * math.pi)
    cr.close_path(); cr.clip()
    sc = max(dw / iw, dh / ih); cr.scale(sc, sc); cr.set_source_surface(img, -iw / 2, -ih / 2); cr.paint()
    cr.restore()


def _d_handy_m(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    """Handy wie 'handy2d' + Meta 'handy_display' (Display-Ecken im Uhrzeigersinn ab oben links, Kasten [x0,y0,x1,y1], frei_bis =
    Anteil des Displays von oben, der sicher frei ist). flach 0..1: Handy kippt auf die Ablage (liegt). tippen_daumen: Zwei-Daumen-Tippen."""
    c = d.get("mitte_px") or RA.w(d["mitte"])
    w = d.get("winkel", 0.0) * sg
    fl = float(d.get("flach", 0.0))
    cr.save()
    if fl > 0.001:
        cr.translate(*c); cr.scale(1.0, 1.0 - 0.72 * fl); cr.translate(-c[0], -c[1])
    r = R.handy(cr, c, w, m, licht, leuchten=d.get("leuchten", 1.0), balken=d.get("balken"))
    cr.restore()
    if z.get("display_bild") and fl < 0.05:                    # v2 tiere02: Bild genau im Display, unter den Fingern
        _display_bild(cr, c, w, r["breite"] * 0.86, r["hoehe"] * 0.88, z["display_bild"])
    halt = d.get("halt")
    if fl < 0.05:
        if halt in ("l", "r"):
            R.handy_halt_finger(cr, r, halt if not RA.sp else {"l": "r", "r": "l"}[halt], RA.s)
        elif halt == "zwei":
            _tipp_daumen(cr, r, RA.s, t, float(d.get("tempo", 9.0)))
    if halt == "einhand" and hand is not None:
        R.griffhand(cr, hand, 90.0 + w, RA.s)
    if fl < 0.5:
        a = math.radians(w); ca, sa = math.cos(a), math.sin(a)
        dw, dh = r["breite"] * 0.86, r["hoehe"] * 0.88
        P = lambda x, y: (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)
        ek = [P(-dw / 2, -dh / 2), P(dw / 2, -dh / 2), P(dw / 2, dh / 2), P(-dw / 2, dh / 2)]
        xs, ys = [e[0] for e in ek], [e[1] for e in ek]
        meta["handy_display"] = {"ecken": [_rund(e) for e in ek], "kasten": [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1),
                                 round(max(ys), 1)], "mitte": _rund(c), "winkel": round(w, 1),
                                 "frei_bis": 0.6 if halt == "zwei" else 1.0}
    meta["handy"] = {"mitte": _rund(c), "winkel": round(w, 1), "ecken": [_rund(e) for e in r["ecken"]],
                     "display_mitte": _rund(r["display_mitte"]), "liegt": fl >= 0.99}


def _d_meta_sitz(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    """Sitz-Meta fuer die geknickte Sitztafel (sitztafel.js / sitz_knick.py): Pixel + Hoehen in m ueber dem Fusspunkt."""
    fy = FUSS[1]
    kn = ((pk["knie_l"][0] + pk["knie_r"][0]) / 2, (pk["knie_l"][1] + pk["knie_r"][1]) / 2)
    hu = pk["huefte"]
    sm = d["sitz_m"]
    meta["sitz"] = {"sitz_m": round(sm, 3), "sitz_kante": _rund((FUSS[0], fy - sm * m)), "knie": _rund(kn), "hueft": _rund(hu),
                    "hi_m": round((fy - hu[1]) / m, 3), "ki_m": round((fy - kn[1]) / m, 3),
                    "fuesse": [_rund(pk["fuss_l"]), _rund(pk["fuss_r"])]}


def _d_meta_ruecken(cr, d, hand, RA, licht, t, z, meta, pk, sg, m):
    """Rueckenkontakt (Rueckennaht der Schulter auf der Partnerseite) + Blickrichtung, damit zwei Sprites Ruecken an Ruecken stehen."""
    partner_rechts = d["partner_rechts"] != RA.sp
    a, b = pk["sch_l"], pk["sch_r"]
    s_ = max(a, b) if partner_rechts else min(a, b)
    meta["ruecken_kontakt"] = _rund((s_[0] + (1 if partner_rechts else -1) * 0.05 * m, s_[1] + 0.05 * m))
    meta["partner_seite"] = "rechts" if partner_rechts else "links"


_DINGE_ARM.update({"handy_m": _d_handy_m, "meta_sitz": _d_meta_sitz, "meta_ruecken": _d_meta_ruecken})


def _handy_m(dinge):
    for d in dinge:
        if d.get("art") == "handy2d":
            d["art"] = "handy_m"
    return dinge


def a_sofa_handy(z, t):
    """Sitzt auf dem Sofa (basis Std. 'sofa') mit dem Handy in der linken Bild-Hand vor der Brust (halt='r' rechts), Display zur Kamera.
    Griff A4: Daumen aussen an der Laengskante, Fingerkuppen an der anderen, Display frei. blick_hoch 0..1. Meta handy, handy_display."""
    zz = dict(z); zz.setdefault("basis", "sofa")
    p, dinge = a_handy(zz, t)
    if zz.get("mimik") is None and p.get("mimik") == "leer":
        p["mimik"] = "neutral"
    return p, _handy_m(dinge)


def a_tippen_wuetend(z, t):
    """Tippt wuetend (basis Std. 'sofa'): Handy mit beiden Haenden unten gehalten, die Daumen tippen abwechselnd schnell (tempo, Std.
    9/s) auf die Tastatur (untere 40 % des Displays), Schultern hochgezogen, vorgebeugt, Kopf runter, Mimik Std. 'wuetend'."""
    M = z["_M"]
    zz = dict(z); zz.setdefault("basis", "sofa")
    p = _basis(zz, t, M)
    _schoss(M, p)
    cx, cy = 0.0, 0.99
    zit = 0.004 * math.sin(t * 23.0)
    p.update(hand_l=M.S(cx - 0.055, cy - 0.065 + zit), hand_r=M.S(cx + 0.055, cy - 0.065 - zit), ell_l="aussen", ell_r="aussen",
             hand_art_l="griff", hand_art_r="griff", ell_gew_l=0.0, ell_gew_r=0.0, vorn="lr",
             schulter=0.30 + 0.04 * abs(math.sin(t * 9.0)), vor=0.14, kopf_runter=0.32, blick=(0.0, 0.9),
             kopf_neig=p.get("kopf_neig", 0) + 1.5 * math.sin(t * 11.0))
    p.setdefault("mimik", "wuetend")
    d = dict(art="handy_m", mitte=M.S(cx, cy + zit), winkel=0.0, halt="zwei", tempo=float(z.get("tempo", 9.0)),
             leuchten=float(z.get("leuchten", 1.0)))
    return p, [d]


def a_liegen_wach(z, t):
    """Liegt wach im Bett: Rueckenlage, Kopf auf dem Kissen (kopf 'links' Std. / 'rechts'), Decke ueber dem Koerper bis zur Brust
    (decke_bis F-y Std. 715, decke_farbe), Gesicht + Hals frei, Augen offen, starrt zur Zimmerdecke, blinzelt (automatisch), atmet.
    mimik ueberschreibbar (z. B. 'gruebelnd'). Fusspunkt = Mitte der Auflagelinie (Matratze)."""
    zz = dict(z); zz.update(lage="ruecken", decke=True, decke_form=True, starren=z.get("mimik") is None)
    zz.setdefault("decke_bis", 715.0)
    p, dinge = a_liegen(zz, t)
    kl = zz.get("kopf", "links") == "links"
    p["_kissen"] = -1 if kl else 1
    a = math.sin(t * 1.4)                       # Haende liegen auf dem Bauch UNTER der Decke (nichts sticht seitlich heraus)
    p.update(hand_l=(-110, -540 + 3 * a), hand_r=(120, -540 + 3 * a), ell_l="innen", ell_r="innen", hand_art_l="locker",
             hand_art_r="locker", vorn="")
    if z.get("mimik") is not None:
        p["mimik"] = z["mimik"]
        p["blick"] = ((0.9 if kl else -0.9), 0.0)
    return p, dinge


def a_tisch(z, t):
    """Sitzt am Tisch (Stuhl 0,46 m, Tisch 0,76 m), Unterarme/Haende liegen auf dem Tisch. Meta sitz."""
    return a_sitzen(z, t)


def a_ruecken_an_ruecken(z, t):
    """Ruecken an Ruecken: Arme vor der Brust verschraenkt (Haende auf den Oberarmen), Kopf und Blick weg vom Partner (richtung =
    Blickseite im Bild, Std. 'links'; der Partner steht auf der anderen Seite), lehnt sich leicht zum Partner zurueck.
    basis stehen (Std.) | sofa | sitzen. ansicht='hinten': Rueckenansicht (Arme vor dem Koerper, verdeckt). Mimik Std. 'gekraenkt'.
    Meta ruecken_kontakt (px, an diesen Punkt den Partner-Punkt legen), partner_seite."""
    M = z["_M"]
    sg = _richt(z, "links")
    p, _ = a_verschraenkt(z, t)
    p.update(kopf_dreh=0.48 * sg, neig=p.get("neig", 0) - 3.5 * sg, kopf_neig=p.get("kopf_neig", 0) - 3 * sg,
             blick=(0.9 * sg, 0.1), schulter=0.12)
    if z.get("ansicht") == "hinten":
        p["vorn"] = ""; p["kopf_dreh"] = -0.3 * sg
    p["mimik"] = z.get("mimik") or "gekraenkt"
    return p, [dict(art="meta_ruecken", partner_rechts=sg < 0)]


def a_muede(z, t):
    """Muede: Schultern haengen, Kopf sinkt, leicht vorgebeugt, langsamer schwerer Atem, Arme haengen (sitzend: Haende im Schoss).
    basis stehen (Std.) | sofa | sitzen | bett. Mimik Std. 'muede'."""
    M = z["_M"]
    p = _schoss(M, _basis(z, t, M))
    atem = math.sin(t * 0.9)
    p.update(schulter=-0.30 + 0.05 * atem, kopf_runter=0.22 + 0.03 * atem, vor=0.10, neig=p.get("neig", 0) + 1.2 * math.sin(t * 0.5),
             kopf_neig=p.get("kopf_neig", 0) + 4.0)
    if p.get("sitz", 0) <= 0.5:
        p.update(hueft=(p["hueft"][0], p["hueft"][1] + 6), hand_l=M.P(-0.25, 0.66), hand_r=M.P(0.27, 0.66), hand_art_l="locker",
                 hand_art_r="locker")
    p.setdefault("mimik", "muede")
    return p, []


def a_luft_holen(z, t):
    """u 0..1: holt tief Luft und haelt inne: einatmen 0..0,4 (Brust hebt sich, Schultern hoch, Mund kurz offen 0,1..0,45),
    halten 0,4..0,65 (Mund zu, Blick nach oben), ausatmen 0,65..1. basis Std. 'sofa' (stehen/sitzen moeglich). Mimik Std. 'innehalten'."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zz = dict(z); zz.setdefault("basis", "sofa")
    p = _schoss(M, _basis(zz, t, M))
    b = weich(u01(u, 0.0, 0.4)) * (1 - weich(u01(u, 0.65, 1.0)))
    hoch = weich(u01(u, 0.25, 0.55)) * (1 - weich(u01(u, 0.8, 1.0)))
    mund = 0.38 * math.sin(math.pi * u01(u, 0.10, 0.45)) if u < 0.45 else 0.0
    p.update(schulter=0.42 * b, hueft=(p["hueft"][0], p["hueft"][1] - 10 * b), vor=p.get("vor", 0) - 0.10 * b,
             kopf_neig=p.get("kopf_neig", 0) - 5 * b, kopf_runter=0.0, blick=(0.15 * hoch, -1.0 * hoch), _mund=mund)
    p.setdefault("mimik", "innehalten")
    return p, []


def a_handy_weglegen(z, t):
    """u 0..1: sitzt (basis Std. 'sofa') mit dem Handy in der rechten Bild-Hand (0..0,3, schaut drauf), fuehrt es zur Ablage bei
    ziel=(dx, h) Welt-m (Std. (0,34, Sitzhoehe+0,02) = Sofa neben sich; Tisch: z. B. (0,40, 0,77)) (0,3..0,62), kippt es flach (0,5..0,66),
    laesst bei 0,68 los, Hand zurueck in den Schoss (0,7..0,9); ab 0,6 hebt sich der Kopf, ab 0,72 laechelt er erleichtert.
    Meta handy (liegt), handy_lage (px) ab 0,68, handy_display solange es aufrecht ist."""
    M = z["_M"]
    u = float(z.get("u", 0.0))
    zz = dict(z); zz.setdefault("basis", "sofa")
    p = _schoss(M, _basis(zz, t, M))
    sm = float(zz.get("sitz_m", SITZ.get(zz["basis"], SITZ_M)))
    zx, zy = z.get("ziel", (0.34, sm + 0.02))
    halten = M.S(0.05, 0.92)                                   # Hand (S-Koerper) beim Halten
    ab = M.W(zx + 0.03, zy + 0.03)
    schoss = p["hand_r"]
    w1 = weich(u01(u, 0.3, 0.62))
    hr = misch({"h": halten}, {"h": ab}, w1)["h"]
    if u > 0.70:
        hr = misch({"h": ab}, {"h": schoss}, weich(u01(u, 0.70, 0.9)))["h"]
    hoch = weich(u01(u, 0.6, 0.85))
    p.update(hand_r=hr, ell_r="aussen", hand_art_r="griff" if u < 0.68 else ("offen" if u < 0.8 else "locker"), vorn="lr",
             ell_gew_r=0.0, kopf_runter=0.25 * (1 - hoch), blick=(0.35 * w1 * (1 - hoch), 0.8 * (1 - hoch)),
             neig=p.get("neig", 0) + 5 * w1 * (1 - weich(u01(u, 0.7, 0.9))),
             schulter=-0.12 * weich(u01(u, 0.72, 0.9)))
    if z.get("mimik") is None:
        p["mimik"] = "erleichtert" if u >= 0.72 else ("gruebelnd" if u >= 0.3 else "neutral")
    dinge = []
    fl = weich(u01(u, 0.50, 0.66))
    lage = (ab[0] - 0.03 * M.k, ab[1] + 0.03 * M.k - 0.004 * M.k)
    if u < 0.68:
        if u < 0.3:
            dinge.append(dict(art="handy_m", mitte=(hr[0] - 0.04 * M.kn, hr[1] - 0.05 * M.kn), winkel=-8.0, halt="r"))
        else:
            c0 = (hr[0] - 0.04 * M.kn, hr[1] - 0.05 * M.kn)
            c = misch({"c": c0}, {"c": lage}, fl)["c"]
            dinge.append(dict(art="handy_m", hand="hand_r", mitte=c, winkel=-8.0 + 98.0 * fl, flach=fl,
                              halt="r" if fl < 0.05 else "einhand"))
    else:
        dinge.append(dict(art="handy_m", mitte=lage, winkel=90.0, flach=1.0, halt=None, leuchten=float(z.get("leuchten_ab", 0.3))))
        dinge.append(dict(art="meta_f", key="handy_lage", punkt=lage, ab="handy_ab"))
    return p, dinge


def a_gehen_t(z, t):
    """Wie 'gehen' (Fuesse rutschen nicht: Standfuss bleibt am Boden, u = Weg in m), mit Armschwung gegengleich."""
    return a_gehen(z, t)


AKTIONEN.update({"sofa_handy": a_sofa_handy, "tippen_wuetend": a_tippen_wuetend, "liegen_wach": a_liegen_wach, "tisch": a_tisch,
                 "ruecken_an_ruecken": a_ruecken_an_ruecken, "muede": a_muede, "luft_holen": a_luft_holen,
                 "handy_weglegen": a_handy_weglegen})


def _menschen_t(fn):
    """Huelle um jede Aktion: Schluessel mund_auf (0..1, z. B. Freundin 'sagt etwas') und Meta 'sitz' fuer MANN/FREUNDIN."""
    def f(z, t):
        p, dinge = fn(z, t)
        if z.get("mund_auf") is not None and float(z["mund_auf"]) > 0:
            p["_mund"] = float(z["mund_auf"])
        if z.get("figur") in MENSCHEN_T and p.get("sitz", 0) > 0.5 and not p.get("_liegen"):
            M = z["_M"]
            sm = (470.0 - p["hueft"][1]) / M.k - 0.03
            dinge = list(dinge) + [dict(art="meta_sitz", sitz_m=round(sm, 3))]
        return p, dinge
    f.__doc__ = fn.__doc__
    f._menschen_t = True
    return f


for _k in list(AKTIONEN):
    if not getattr(AKTIONEN[_k], "_menschen_t", False):
        AKTIONEN[_k] = _menschen_t(AKTIONEN[_k])


# ================================================================== Zeichnen
def _rund(v):
    return [round(v[0], 1), round(v[1], 1)]


class _Raum:
    """F-Punkt relativ zum Bodenpunkt -> Sprite-Pixel. w(): stehende Figur (Spiegel + Massstab); f(): echte Figur-Matrix (gedreht)."""

    def __init__(self, s, sp, mat=None, fuss=FUSS):
        self.s, self.sp, self.mat, self.fuss = s, sp, mat, fuss

    def w(self, rel):
        return (self.fuss[0] + (-rel[0] if self.sp else rel[0]) * self.s, self.fuss[1] + rel[1] * self.s)

    def f(self, rel):
        return self.mat.transform_point(F.OX + rel[0], F.OY + rel[1])


def _dinge_malen(cr, dinge, pk, RA, licht, t, z, meta, fig=None, pose=None):
    m = PX_JE_M
    s = RA.s
    sg = -1.0 if RA.sp else 1.0
    for d in dinge:
        art = d["art"]
        hand = None
        if d.get("hand"):
            key = d["hand"]
            if RA.sp:
                key = {"hand_l": "hand_r", "hand_r": "hand_l"}[key]
            hand = pk[key]
        if art == "meta":
            meta.update({k: v for k, v in d.items() if k != "art"})
        elif art == "meta_hand":
            meta[d["key"]] = _rund(hand)
        elif art == "meta_f":
            if d.get("ab") and d["ab"] != "_x":
                meta[d["ab"]] = 1
            meta[d["key"]] = _rund(RA.w(d["punkt"]))
        elif art == "griff":
            w = d.get("winkel", 90.0)
            R.griffhand(cr, hand, (180.0 - w) if RA.sp else w, s)
        elif art == "zeige":
            r = R.zeigefinger(cr, hand, RA.w(d["ziel_abs"]), s)
            meta["zeigt"] = _rund(r["spitze"])
        elif art == "handy2d":
            c = RA.w(d["mitte"])
            w = d.get("winkel", 0.0) * sg
            r = R.handy(cr, c, w, m, licht, leuchten=d.get("leuchten", 1.0), balken=d.get("balken"), ruecken=bool(d.get("ruecken")))
            halt = d.get("halt")
            if halt in ("l", "r") and d.get("ruecken"):
                R.handy_halt_ruecken(cr, r, halt if not RA.sp else {"l": "r", "r": "l"}[halt], s)
            elif halt in ("l", "r"):
                R.handy_halt_finger(cr, r, halt if not RA.sp else {"l": "r", "r": "l"}[halt], s)
            elif halt == "r_einhand":
                R.griffhand(cr, pk["hand_r" if not RA.sp else "hand_l"], 90.0, s)
            meta["handy"] = {"mitte": _rund(c), "winkel": round(w, 1), "ecken": [_rund(e) for e in r["ecken"]],
                             "display_mitte": _rund(r["display_mitte"])}
        elif art == "handy_f":
            c = RA.f(d["punkt"])
            rot = pose.get("rot", 0.0) if pose else 0.0
            r = R.handy(cr, c, rot + d.get("winkel", 0.0), m, licht, leuchten=d.get("leuchten", 1.0))
            if d.get("finger"):
                for k in ("hand_l", "hand_r"):
                    R.griffhand(cr, pk[k], rot + 90.0, s)
            meta["handy"] = {"mitte": _rund(c), "winkel": round(rot, 1), "ecken": [_rund(e) for e in r["ecken"]],
                             "display_mitte": _rund(r["display_mitte"])}
        elif art == "decke":
            cr.save(); cr.rectangle(0, 0, B, FUSS[1] + 2); cr.clip()
            R.decke(cr, RA.mat, d["farbe"], d["bis"], form=d.get("form", False))
            cr.restore()
            if d.get("arme_drueber") and fig is not None:
                fig._p = pose
                fig.zeichne_arme(cr, pose)
        elif art == "pfanne":
            w = d["winkel"]
            r = R.pfanne(cr, hand, (180.0 - w) if RA.sp else w, m, licht, inhalt=d.get("inhalt", 1.0), t=t)
            meta["pfanne"] = _rund(r["mitte"])
        elif art == "wender":
            w = d["winkel"]
            R.pfannenwender(cr, hand, (180.0 - w) if RA.sp else w, m, licht)
        elif art == "buch":
            R.buch(cr, RA.w(d["mitte"]), m, licht, blatt=d.get("blatt", 0.0))
            meta["buch"] = _rund(RA.w(d["mitte"]))
        elif art == "kuchen":
            c = RA.w(d["mitte"])
            r = R.kuchen(cr, c, m, licht, t=t, kerze=d.get("kerze", True), flamme=d.get("flamme", 1.0), neig=d.get("neig", 0.0) * sg)
            meta["kuchen"] = _rund(c)
            if "flamme" in r:
                meta["flamme"] = _rund(r["flamme"])
        elif art == "stueck":
            R.kuchenstueck(cr, (hand[0] + sg * 0.02 * m, hand[1] - 0.03 * m), m, licht, winkel=d.get("winkel", 0.0) * sg, biss=d.get("biss", 0.0))
        elif art == "portemonnaie":
            R.portemonnaie(cr, (hand[0] + sg * d.get("dx", 0.0) * m, hand[1] - 0.01 * m), m, licht, offen=d.get("offen", 0.0))
            meta["portemonnaie"] = _rund(hand)
        elif art == "scheine":
            R.scheine(cr, (hand[0], hand[1] - 0.03 * m), m, licht, n=3, winkel=-10 * sg, flach=d.get("flach", 0.0))
        elif art == "scheine_abs":
            R.scheine(cr, RA.w(d["punkt"]), m, licht, n=3, winkel=-6 * sg, flach=1.0)
        elif art in _DINGE_ARM:
            _DINGE_ARM[art](cr, d, hand, RA, licht, t, z, meta, pk, sg, m)
        elif art == "leine":
            R.leine(cr, hand, RA.w(z["_M"].W(*d["ziel"])), m, durchhang=float(z.get("leine_durchhang", 0.10)))
            meta["leine_hand"] = _rund(hand)


def _kasten(pk, figur, pose):
    x, y = pk["kopf"]; r = pk["kopf_r"]
    gesicht = [x - r * 1.05, y - r * 1.1, x + r * 1.05, y + r * 1.0]
    mit = [x - r * 1.25, y - r * 1.3, x + r * 1.25, y + r * 1.0]
    return [round(v, 1) for v in gesicht], [round(v, 1) for v in mit]


_KEIN_BLINZELN = ("gaehnen", "schockiert", "lachen_laut", "lachen", "weinen", "schlafen", "geschlossen", "zufrieden", "augen_zu", "geruehrt", "schluchzend", "warm",
                  "lachen_laut")


def pose_fuer(figur, zustand):
    """Pose (Kit-Format, mit x/y/s im Sprite) + Requisiten-Auftraege fuer einen Zustand (ohne zu zeichnen)."""
    z = dict(zustand); z["figur"] = figur
    if z.get("mundform"):
        z.update(MUNDFORMEN[z["mundform"]])
    z["_M"] = _M(figur)
    t = float(z.get("t", 0.0))
    sp = bool(z.get("spiegel", False))
    fn = AKTIONEN[z.get("aktion", "stehen")]
    pose, dinge = fn(z, t)
    if z.get("mimik"):
        pose["mimik"] = z["mimik"]
    pose.setdefault("mimik", "neutral")
    kr = float(z.get("kopf_runter", 0.0)); br = float(z.get("blick_runter", 0.0))
    if kr or br:
        pose["kopf_runter"] = max(pose.get("kopf_runter", 0.0), kr, 0.2 * br)
    bl = z.get("blick")
    if bl is not None:
        b = -float(bl) if sp else float(bl)
        pose["kopf_dreh"] = _klemm(pose.get("kopf_dreh", 0.0) * 0.5 + 0.45 * b, -0.5, 0.5)
        pose["blick"] = (b * 0.9, pose.get("blick", (0, 0))[1] if isinstance(pose.get("blick"), tuple) else 0.0)
    elif isinstance(pose.get("blick"), tuple) and sp:
        pose["blick"] = (-pose["blick"][0], pose["blick"][1])
    if br > 0.3:
        pose["blick"] = (pose.get("blick", (0, 0))[0], max(pose.get("blick", (0, 0))[1], br))
    if pose["mimik"] not in _KEIN_BLINZELN and blinzelt(figur, t):
        pose["blinzeln"] = True
    mund = z.get("mund")
    if mund is None and pose.get("_mund") is not None:
        mund = pose["_mund"]
    if mund is not None and float(mund) > 0.0:
        pose["mund_auf"] = float(mund); pose["mund_rund"] = float(z.get("mund_rund", 0.0)); pose["mund_ecke"] = ECKE.get(pose["mimik"], 0)
        pose["mund_breit"] = float(z.get("mund_breit", 0.0))
    if z.get("mund_press"):
        pose["mund_press"] = 1.0
    if z.get("kinnlade") is not None:
        pose["kinnlade"] = float(z["kinnlade"])
    for k in ("glanz", "uhr_blitz"):
        if float(z.get(k, 0.0) or 0.0) > 0.01:
            dinge.append(dict(art="funkeln", ort="krawatte" if k == "glanz" else "uhr", a=float(z[k])))
    for k in ("ansicht",):
        if z.get(k):
            pose[k] = z[k]
    if z.get("traene") is not None:
        pose["traene"] = float(z["traene"])
    if z.get("traenen"):
        pose["traenen"] = True
    if z.get("schweiss"):
        pose["schweiss"] = True
    if z.get("pose_extra"):
        pose.update(z["pose_extra"])
    s = s_von(figur)
    pose.update(x=FUSS[0], y=FUSS[1], s=s, spiegel=sp)
    if pose.get("dy"):
        pose["y"] += pose["dy"] * s
    if pose.get("_liegen"):
        pose["x"] = FUSS[0] + (1 if pose["rot"] < 0 else -1) * 1185 * 0.5 * s
    return pose, dinge, z


def _figur_flaeche(fig, pose, L):
    pk = fig.punkte(pose)
    xs = [v[0] for v in pk.values() if isinstance(v, tuple)]
    ys = [v[1] for v in pk.values() if isinstance(v, tuple)]
    rk = pk["kopf_r"] * 1.6
    x0 = int(max(0, min(xs) - rk - 60)); x1 = int(min(B, max(xs) + rk + 60))
    y0 = int(max(0, min(ys) - rk * 1.1 - 60)); y1 = int(min(H, max(ys) + rk + 60))
    fs = cairo.ImageSurface(cairo.FORMAT_ARGB32, max(1, int((x1 - x0) * SKAL)), max(1, int((y1 - y0) * SKAL)))
    fc = cairo.Context(fs); fc.scale(SKAL, SKAL); fc.translate(-x0, -y0)
    LI.zeichne(fig, fc, pose, L)
    return fs, x0, y0


VOEGEL = ("hahn", "hahn2", "huhn", "huhn2", "huhn3", "huhn4")
REQ_TIERE = ("dornenbusch", "blume", "federn", "futtertrog", "sitzstange", "sprechblase", "gedankenblase",
             "saege", "kalenderblatt", "rauch", "fragezeichen", "handy_display")   # tiere02: + Saege, Kalenderblatt, Rauch, ?, Handy
ELEFANTEN = ("elefant", "elefant2", "elefant3", "elefant4", "elefant_jung")   # tiere02 (elefant.py)
TIERE = ("baer", "biene", "schwarm", "bienenstock") + VOEGEL


def zeichne_sprite(figur, zustand, ziel_png=None, surface=None):
    """Zeichnet ein Sprite (1620 x 1500, transparent), speichert es als PNG (ziel_png) und gibt das Meta-Dict zurueck.
    figur 'hund' -> hund.zeichne_hund, 'herz' -> herz.zeichne_herz (eigene Flaechen, siehe README)."""
    if figur == "hund" or figur in HUNDE:
        import hund
        zz = dict(zustand)
        if figur != "hund":
            zz.setdefault("rasse", figur)
        return hund.zeichne_hund(zz, ziel_png, surface)
    if figur == "karotte":
        return R.zeichne_karotte(zustand, ziel_png, surface)
    # tiere01 (12.12.): Tiere und Requisiten -> eigene Module (README.md)
    # tiere02 (13.12.): Schlange, Elefant, Muecke
    if figur == "schlange":
        import schlange
        return schlange.zeichne_schlange(zustand, ziel_png, surface)
    if figur in ELEFANTEN:
        import elefant
        return elefant.zeichne_elefant(figur, zustand, ziel_png, surface)
    if figur == "muecke":
        import muecke
        return muecke.zeichne_muecke(zustand, ziel_png, surface)
    if figur == "baer":
        import baer
        return baer.zeichne_baer(zustand, ziel_png, surface)
    if figur in ("biene", "schwarm", "bienenstock"):
        import bienen
        return {"biene": bienen.zeichne_biene, "schwarm": bienen.zeichne_schwarm,
                "bienenstock": bienen.zeichne_bienenstock}[figur](zustand, ziel_png, surface)
    if figur in VOEGEL:
        import gefluegel
        return gefluegel.zeichne_vogel(figur, zustand, ziel_png, surface)
    if figur in REQ_TIERE:
        import requisiten_tiere
        return requisiten_tiere.zeichne_requisit(figur, zustand, ziel_png, surface)
    fig = FIGUREN[figur]
    BS.ZUSTAND_K["headset"] = bool(zustand.get("headset", zustand.get("aktion") == "zocken"))
    pose, dinge, z = pose_fuer(figur, zustand)
    t = float(z.get("t", 0.0))
    sp = pose["spiegel"]
    licht = z.get("licht", "abend_innen")
    L = LICHT_FIGUR[licht]
    if z.get("licht_azimut") is not None:
        L = L.mit(azimut=float(z["licht_azimut"]))
    fs, x0, y0 = _figur_flaeche(fig, pose, L)
    if pose.get("_liegen"):            # auf die Auflagelinie legen (tiefster deckender Punkt = Fusspunkt-Linie)
        a = np.ndarray((fs.get_height(), fs.get_stride() // 4, 4), np.uint8, fs.get_data())[:, :fs.get_width(), 3]
        zeilen = np.where((a > 140).any(axis=1))[0]
        if len(zeilen):
            ein = float(z.get("einsinken_m", 0.0 if z.get("lage") == "boden" else 0.03))
            pose["y"] += FUSS[1] - (y0 + zeilen[-1] / SKAL) + ein * PX_JE_M
            fs, x0, y0 = _figur_flaeche(fig, pose, L)
    if pose.get("_wasser_w") is not None:     # arm01: im Wasser - alles unter der Wasserlinie weg
        yl = (FUSS[1] - float(pose["_wasser_w"]) * PX_JE_M - y0) * SKAL
        wc = cairo.Context(fs); wc.set_operator(cairo.OPERATOR_CLEAR); wc.rectangle(0, yl, fs.get_width(), fs.get_height()); wc.fill()
    pk = fig.punkte(pose)
    sf = surface or cairo.ImageSurface(cairo.FORMAT_ARGB32, int(B * SKAL), int(H * SKAL))
    cr = cairo.Context(sf)
    cr.set_source_surface(fs, x0 * SKAL, y0 * SKAL); cr.paint()
    cr.scale(SKAL, SKAL)
    meta = {}
    fig._p = pose
    r = fig._teile(pose)
    _dinge_malen(cr, dinge, pk, _Raum(pose["s"], sp, r["m"]), licht, t, z, meta, fig, pose)
    sf.flush()
    if ziel_png:
        Path(ziel_png).parent.mkdir(parents=True, exist_ok=True)
        sf.write_to_png(str(ziel_png))
    gk, hk = _kasten(pk, figur, pose)
    out = {"figur": figur, "aktion": z.get("aktion", "stehen"), "t": round(t, 3), "datei": str(ziel_png) if ziel_png else None,
           "groesse": [B, H], "fuss": list(FUSS), "px_je_m": round(PX_JE_M, 2), "spiegel": sp, "hoehe_m": HOEHE[figur],
           "kopf_kasten": gk, "kopf_kasten_hut": hk, "kopf_oben": _rund(pk["kopf_oben"]), "hand_l": _rund(pk["hand_l"]),
           "hand_r": _rund(pk["hand_r"]), "fuss_l": _rund(pk["fuss_l"]), "fuss_r": _rund(pk["fuss_r"]), "mund": _rund(pk["mund"]),
           "brust": _rund(pk["brust"]), "liegt": bool(pose.get("_liegen")), "mimik": pose["mimik"]}
    kx, ky = pk["kopf"]
    out["herz_anker"] = _rund((kx, ky - pk["kopf_r"] * (1.45 if not pose.get("_liegen") else 1.25)))
    out.update(meta)
    return out


# ================================================================== Stapel mit mehreren Prozessen
def _job(teil):
    return [(i, zeichne_sprite(figur, zustand, ziel)) for i, (figur, zustand, ziel) in teil]


def zeichne_viele(liste, prozesse=None, jsonl=None, paket=12):
    """liste = [(figur, zustand, ziel_png), ...] -> Meta-Dicts in derselben Reihenfolge. prozesse Std. = Kerne - 2.
    WICHTIG: das aufrufende Skript braucht  if __name__ == "__main__":  (Windows-multiprocessing)."""
    prozesse = prozesse or max(1, (os.cpu_count() or 4) - 2)
    nummeriert = list(enumerate(liste))
    teile = [nummeriert[k:k + paket] for k in range(0, len(nummeriert), paket)]
    erg = [None] * len(liste)
    if prozesse <= 1:
        for teil in teile:
            for i, m in _job(teil):
                erg[i] = m
    else:
        with Pool(prozesse) as pool:
            for res in pool.imap_unordered(_job, teile):
                for i, m in res:
                    erg[i] = m
    if jsonl:
        Path(jsonl).parent.mkdir(parents=True, exist_ok=True)
        with open(jsonl, "w", encoding="utf-8") as f:
            for m in erg:
                f.write(json.dumps(m, ensure_ascii=False) + "\n")
    return erg


if __name__ == "__main__":
    ziel = D / "pruefung" / "_zeit"
    ziel.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    for k in range(6):
        m = zeichne_sprite(HAUPT[k % 3], dict(aktion="stehen", t=1.0 + k * 0.033), ziel / f"s{k}.png")
    print(f"{(time.time() - t0) / 6 * 1000:.0f} ms je Sprite")
    print(json.dumps(m, ensure_ascii=False))


# ================================================================== krank01 (13.12.): Telefonieren, Tanzen, Bauch/Ruecken, neue Figuren
def a_telefon(z, t):
    """Telefoniert: rechte (Bild-)Hand haelt das Handy ans Ohr (Display aus, Finger um die Kante). stirn 0..1: linke Hand an die Stirn
    (seitlich oben, Gesicht frei). husten 0..1: hustet (Kopf ruckt vor, Schultern hoch, im Takt husten_t). weinen 0..1: Kopf gesenkt,
    linke Hand mit Taschentuch an der Wange (Mutter). basis stehen/sitzen/bett. Mimik Std. 'neutral'."""
    M = z["_M"]
    p = _basis(z, t, M)
    _schoss(M, p)
    st_ = weich(float(z.get("stirn", 0.0)))
    hu = float(z.get("husten", 0.0))
    we = float(z.get("weinen", 0.0))
    ruck = 0.0
    if hu > 0:
        ph = (t * 3.1) % 1.0
        ruck = hu * (math.exp(-((ph - 0.12) / 0.06) ** 2) + 0.7 * math.exp(-((ph - 0.36) / 0.06) ** 2))
    p["hand_r"] = M.S(0.24, 1.385 - 0.02 * ruck)
    p["ell_r"] = "unten"; p["hand_art_r"] = "griff"; p["ell_gew_r"] = 0.0
    p["vorn"] = p.get("vorn", "") + "r"
    dinge = [dict(art="handy2d", mitte=M.S(0.232, 1.47 - 0.02 * ruck), winkel=-10.0, halt=None, leuchten=0.0, ruecken=True),
             dict(art="griff", hand="hand_r", winkel=80.0)]
    if st_ > 0.01:
        ruhe = p.get("hand_l") or M.S(-0.22, 0.75)
        ziel = M.S(-0.10, 1.60)
        p["hand_l"] = (ruhe[0] + (ziel[0] - ruhe[0]) * st_, ruhe[1] + (ziel[1] - ruhe[1]) * st_)
        p["ell_l"] = "aussen"; p["hand_art_l"] = "offen"; p["vorn"] += "l"
    if "ruck" in z:
        # v2 (Ali 13.12.): sichtbares Husten - Faust vor den Mund, Kopf und Schultern rucken 2x nach vorn, Augen zu, Mund auf
        ruck = float(z["ruck"]); e = weich(hu)
        ruhe = p.get("hand_l") or M.S(-0.22, 0.75)
        ziel = M.S(-0.045, 1.27 - 0.03 * ruck)
        p["hand_l"] = (ruhe[0] + (ziel[0] - ruhe[0]) * e, ruhe[1] + (ziel[1] - ruhe[1]) * e)
        p["ell_l"] = "unten"; p["hand_art_l"] = "faust"; p["vorn"] += "l"
        p["hand_r"] = M.S(0.24, 1.385 - 0.035 * ruck)
        dinge[0]["mitte"] = M.S(0.232, 1.47 - 0.035 * ruck)
        p.update(kopf_runter=max(p.get("kopf_runter", 0.0), 0.05 * e + 0.22 * ruck), schulter=max(p.get("schulter", 0.0), 0.08 * e + 0.4 * ruck),
                 kopf_neig=p.get("kopf_neig", 0) + 4 + 5 * ruck)
        if e > 0.35:
            p["blinzeln"] = True
            p["_mund"] = min(1.0, 0.3 + 0.7 * ruck)
        p.setdefault("mimik", "neutral")
        return p, dinge
    if we > 0.01:
        p["hand_l"] = M.S(-0.17, 1.36 + 0.01 * math.sin(t * 5)); p["ell_l"] = "unten"; p["hand_art_l"] = "griff"; p["vorn"] += "l"
        dinge.append(dict(art="meta", taschentuch=1))
        p["kopf_runter"] = max(p.get("kopf_runter", 0.0), 0.12 * we); p["schulter"] = 0.12 * we * abs(math.sin(t * 6.5))
    p.update(kopf_runter=max(p.get("kopf_runter", 0.0), 0.10 * ruck), schulter=max(p.get("schulter", 0.0), 0.2 * ruck),
             kopf_neig=p.get("kopf_neig", 0) + 4 + 3 * ruck)
    if ruck > 0.3:
        p["_mund"] = 0.55 * min(1.0, ruck)
    p.setdefault("mimik", "neutral")
    return p, dinge


def a_tanzen(z, t):
    """Tanzt auf dem Festival: federt im Takt (128 bpm), Huefte schwingt, Arme abwechselnd hoch (beide hoch bei hoch=1), Kopf nickt.
    phase verschiebt den Takt (Menge tanzt nicht gleich). Mimik Std. 'lachen'."""
    M = z["_M"]
    p = stand(z, t)
    ph = float(z.get("phase", 0.0))
    b = t * 2 * math.pi * 128 / 60 / 2 + ph
    feder = abs(math.sin(b))
    hx, hy = p["hueft"]
    p["hueft"] = (hx + 14 * math.sin(b * 0.5), hy + 22 * feder)
    hoch = float(z.get("hoch", 0.0))
    for s_, sg, off in (("l", -1, 0.0), ("r", 1, math.pi)):
        a = 0.5 + 0.5 * math.sin(b * 0.5 + off)
        a = max(a, hoch)
        unten = M.P(0.27 * sg, 0.95); oben = M.P(0.30 * sg + 0.06 * sg * math.sin(b), 1.95)
        p["hand_" + s_] = (unten[0] + (oben[0] - unten[0]) * a, unten[1] + (oben[1] - unten[1]) * a)
        p["ell_" + s_] = "aussen"; p["hand_art_" + s_] = "offen" if a > 0.6 else "faust"
    p.update(vorn="lr", kopf_neig=p.get("kopf_neig", 0) + 5 * math.sin(b), neig=4 * math.sin(b * 0.5),
             kopf_runter=0.04 * feder, schulter=0.08 * feder)
    p.setdefault("mimik", "lachen")
    return p, []


def a_bauch(z, t):
    """Haelt sich mit beiden Haenden den Bauch, leicht gekruemmt (Magen-Darm, gespielt). Mimik Std. 'schwach'."""
    M = z["_M"]
    p = _basis(z, t, M)
    w = math.sin(t * 2.0)
    p.update(hand_l=M.S(-0.07, 0.93 + 0.01 * w), hand_r=M.S(0.08, 0.98 - 0.01 * w), ell_l="aussen", ell_r="aussen",
             hand_art_l="offen", hand_art_r="offen", vorn="lr", neig=p.get("neig", 0) + 3, kopf_runter=0.08)
    p.setdefault("mimik", "schwach")
    return p, []


def a_ruecken(z, t):
    """Haelt sich den unteren Ruecken (rechte Hand seitlich hinten an der Huefte), linke Hand stuetzt sich auf den Oberschenkel,
    Oberkoerper schief (Rueckenschmerzen, gespielt). Mimik Std. 'angestrengt'."""
    M = z["_M"]
    p = _basis(z, t, M)
    p.update(hand_r=M.S(0.235, 0.98), ell_r="aussen", hand_art_r="offen", hand_l=M.S(-0.2, 0.62), ell_l="aussen", hand_art_l="offen",
             vorn="l", neig=p.get("neig", 0) - 5 + 1.5 * math.sin(t * 1.5), kopf_neig=p.get("kopf_neig", 0) - 4)
    p.setdefault("mimik", "angestrengt")
    return p, []


AKTIONEN.update({k: _menschen_t(v) for k, v in {"telefon": a_telefon, "tanzen": a_tanzen, "bauch": a_bauch, "ruecken_halten": a_ruecken}.items()})

CHEF1 = BS.FigurT("chef1", haar="meliert", haarfarbe=BS.GRAUMELIERT, bart=True, bartfarbe="#6a625c", falten=1,
                  kleid=("anzug", dict(f="#2e3a56", dunkel="#1e2840", krawatte="#a83a3a")), aermel=("#2e3a56", "#1e2840"),
                  beinfarbe="#1e2840", schuhe="#2a1e18")
CHEF2 = BS.FigurT("chef2", haar="kurz", haarfarbe=BS.WEISSGRAU, brille=True, brillenfarbe="#2a2630", falten=1,
                  kleid=("pulli", dict(f="#3a4450", dunkel="#262e38", kragen="#e8e6e0", hose="#2a2e36")), aermel=("#3a4450", "#262e38"),
                  beinfarbe="#2a2e36", schuhe="#1d1b22")
MUTTER = BS.FigurT("mutter", haar="zopf_schulter", haarfarbe=("#8a7a6a", "#b8aa98"), falten=2, rouge=True,
                   kleid=("strickjacke", dict(f="#a8506a", d="#7a3650", bluse="#f4ece0", bluse_d="#d6cabb")),
                   aermel=("#a8506a", "#7a3650"), beinfarbe="#4a4458", schuhe="#5a3a2a")
HR = BS.FigurT("hr", haar="lang_wellig", haarfarbe=("#2e221e", "#6a4a3e"), haarlaenge=880, brille=True, brillenfarbe="#3a2a30", rouge=True,
               kleid=("strickjacke", dict(f="#4a6a8a", d="#324e6a", bluse="#f6f4ee", bluse_d="#d8d6cc")),
               aermel=("#4a6a8a", "#324e6a"), beinfarbe="#2a3042", schuhe="#1d1b22")
FIGUREN.update({"chef1": FigurM("chef1", **dict(CHEF1.a)), "chef2": FigurM("chef2", **dict(CHEF2.a)),
                "mutter": FigurM("mutter", **dict(MUTTER.a)), "hr": FigurM("hr", **dict(HR.a))})
HOEHE.update({"chef1": 1.78, "chef2": 1.82, "mutter": 1.64, "hr": 1.70})
SEED.update({"chef1": 59, "chef2": 61, "mutter": 67, "hr": 71})
for _i, _q in enumerate(BS.BARGAESTE + BS.PARTYGAESTE):
    _n = _q.name if hasattr(_q, "name") else ["bar1", "bar2", "bar3", "bar4", "party1", "party2", "party3"][_i]
    FIGUREN[_n] = FigurM(_n, **dict(_q.a)); HOEHE[_n] = BS.HOEHE_M[_n]; SEED[_n] = 73 + _i * 6
MENSCHEN_T = tuple(MENSCHEN_T) + ("chef1", "chef2", "mutter", "hr", "bar1", "bar2", "bar3", "bar4", "party1", "party2", "party3")


# ================================================================== akku01 (13.12.): zeigen, Achselzucken (Kopie popcorn01), neue Figuren
def a_zeigen(z, t):
    """Zeigt mit dem rechten (Bild-)Zeigefinger auf ziel=(dx, h) Welt-m (u 0..1: Arm hebt sich 0..0,4, dann halten). Linke Hand locker.
    basis stehen/sitzen. Mimik Std. 'ruhig'."""
    M = z["_M"]
    u = float(z.get("u", 1.0))
    zx, zy = z.get("ziel", (0.55, 1.05))
    p = _basis(z, t, M)
    _schoss(M, p)
    a = M.S(0.24, 0.72)
    zx_ = 0.18 + (zx - 0.18) * 0.62; zy_ = 1.28 + (zy - 1.28) * 0.62    # Hand auf ~62 % des Wegs (Arm bleibt am Koerper)
    e = M.W(zx_, zy_)
    q = weich(u01(u, 0.0, 0.4))
    p.update(hand_r=(a[0] + (e[0] - a[0]) * q, a[1] + (e[1] - a[1]) * q), ell_r="unten", hand_art_r="zeige" if q > 0.5 else "locker",
             vorn=p.get("vorn", "") + "r", kopf_dreh=0.22 if zx > 0 else -0.22, blick=(0.6 if zx > 0 else -0.6, -0.3 if zy < 1.3 else 0.0))
    p.setdefault("mimik", "ruhig")
    return p, []


def a_achsel(z, t):
    """Achselzucken: u 0..1 (0..0,35 hoch, halten, ab 0,75 runter): Schultern hoch, beide Haende offen seitlich nach oben, Kopf schief.
    basis stehen/sitzen. Mimik Std. 'gespielt'."""
    M = z["_M"]
    u = float(z.get("u", 0.5))
    q = weich(u01(u, 0.0, 0.35)) * (1 - weich(u01(u, 0.75, 1.0)))
    p = _basis(z, t, M)
    _schoss(M, p)
    ruhe_l = p.get("hand_l") or M.S(-0.25, 0.72); ruhe_r = p.get("hand_r") or M.S(0.27, 0.72)
    zl, zr = M.S(-0.36, 1.02), M.S(0.38, 1.02)
    p.update(hand_l=(ruhe_l[0] + (zl[0] - ruhe_l[0]) * q, ruhe_l[1] + (zl[1] - ruhe_l[1]) * q),
             hand_r=(ruhe_r[0] + (zr[0] - ruhe_r[0]) * q, ruhe_r[1] + (zr[1] - ruhe_r[1]) * q),
             ell_l="aussen", ell_r="aussen", hand_art_l="offen", hand_art_r="offen", vorn="lr", schulter=0.35 * q,
             kopf_neig=p.get("kopf_neig", 0) + 7 * q)
    p.setdefault("mimik", "gespielt")
    return p, []


AKTIONEN.update({k: _menschen_t(v) for k, v in {"zeigen": a_zeigen, "achsel": a_achsel}.items()})

HELD = BS.FigurT("held", haar="wuschel", haarfarbe=("#4a2e1e", "#7a5236"), stoppel=True,
                 kleid=("kapuzenpulli", dict(f="#c88a2a", dunkel="#9a6618", hose="#2c3446", hose_d="#1c2230")),
                 aermel=("#c88a2a", "#9a6618"), beinfarbe="#2c3446", schuhe="#f4f3ef")
LENA = BS.FigurT("lena", haar="lang_wellig", haarfarbe=("#c8a050", "#ecd08a"), haarlaenge=880, rouge=True,
                 kleid=("pulli", dict(f="#d86a8a", dunkel="#a84a66", kragen="#fff0f4", hose="#34405c")),
                 aermel=("#d86a8a", "#a84a66"), beinfarbe="#34405c", schuhe="#f4f0ea")
MITBEWOHNER = BS.FigurT("mitbewohner", haar="kappe", kappe=("#b82a2a", "#861c1c"), abzeichen="#f4f0e8", haarfarbe=("#1a1416", "#3a3036"),
                        bart=True, bartfarbe="#1a1416",
                        kleid=("shirt", dict(f="#5a6a7a", d="#3e4c5a", druck="streifen", druckfarbe="#e8e4dc", hose="#3a3a44", hose_d="#26262e")),
                        aermel=("#5a6a7a", "#3e4c5a"), beinfarbe="#3a3a44", schuhe="#2a2a2e")
RUHIGE = BS.FigurT("ruhige", haar="lang", haarfarbe=("#2a1a14", "#5a3a2a"), haarlaenge=860, rouge=True, brille=True, brillenfarbe="#3a2a2a",
                   kleid=("strickjacke", dict(f="#d8c4a0", d="#b09a78", bluse="#f6f2ea", bluse_d="#d8d2c6", hose="#2e3a4e", hose_d="#1e2636")),
                   aermel=("#d8c4a0", "#b09a78"), beinfarbe="#2e3a4e", schuhe="#5a3a2a")
_NEU_A = {"held": (HELD, 1.80, 151), "lena": (LENA, 1.68, 157), "mitbewohner": (MITBEWOHNER, 1.78, 163), "ruhige": (RUHIGE, 1.69, 167)}
for _n, (_q, _h, _s) in _NEU_A.items():
    FIGUREN[_n] = FigurM(_n, **dict(_q.a)); HOEHE[_n] = _h; SEED[_n] = _s
MENSCHEN_T = tuple(MENSCHEN_T) + tuple(_NEU_A)


# ================================================================== meer01 (14.12.): Mutter + Tochter (reich), Fischerfamilie, Nachbarn
def kleid_blazer(cr, hinten=False, f="#f1e6d0", d="#cdbb9c", bluse="#fbf8f2", bluse_d="#ddd6ca", hose="#e9dcc4", hose_d="#c4b496", gold="#e2b33c"):
    """MUTTER: offener cremefarbener Blazer mit Revers und Goldknoepfen ueber weisser Seidenbluse, Goldkette mit Anhaenger, helle Stoffhose."""
    um = F.RUMPF
    BS._koerper(cr, um, bluse, bluse_d)
    BS._hose(cr, um, hose, hose_d, 900)
    cr.save(); F.pfad(cr, um); cr.clip()
    if hinten:
        F.pfad(cr, "M 200 560 L 600 560 L 600 912 C 480 930, 320 930, 200 912 Z")
    else:
        F.pfad(cr, "M 200 560 L 350 596 C 352 700, 362 800, 370 912 C 300 916, 240 912, 200 906 Z")
        F.pfad(cr, "M 600 560 L 438 594 C 434 700, 424 800, 416 912 C 480 916, 540 912, 600 904 Z")
    cr.set_source(BS._verlauf(246, 546, f, d)); cr.fill()
    cr.restore()
    if not hinten:
        F.flaeche(cr, "M 330 596 L 300 690 L 352 760 L 366 650 Z", f, 6)          # Revers
        F.flaeche(cr, "M 458 594 L 490 688 L 436 760 L 422 650 Z", f, 6)
        F.strich(cr, "M 352 760 C 360 810, 366 860, 370 912 M 436 760 C 428 810, 422 860, 416 912", 5)
        for y in (800, 856):
            cr.arc(350 + (y - 800) * 0.1, y, 10, 0, 7); F.farbe(cr, gold); cr.fill_preserve(); F.farbe(cr, F.TINTE); cr.set_line_width(3); cr.stroke()
        F.strich(cr, "M 262 806 L 322 808 M 464 808 L 526 804", 4)                # Taschen
        F.strich(cr, "M 356 612 C 372 668, 414 668, 432 610", 5, gold)             # Goldkette
        cr.arc(394, 664, 11, 0, 7); F.farbe(cr, gold); cr.fill_preserve(); F.farbe(cr, F.TINTE); cr.set_line_width(3); cr.stroke()
        F.glanz(cr, "M 390 660 L 396 666", 3, 0.9)
    else:
        F.strich(cr, "M 334 606 C 364 626, 420 626, 454 602", 8)
    BS._rand(cr, um)


FM.KLEIDER["blazer"] = kleid_blazer


class FigurMe(FigurM):
    """FigurM + Sonnenbrille im Haar (a['sonnenbrille']) + Goldohrringe (a['ohrring'])."""

    def _kopf(self, cr, p):
        super()._kopf(cr, p)
        if p.get("ansicht") == "hinten":
            return
        a = self.a
        dx = p.get("kopf_dreh", 0.0) * 20
        if a.get("sonnenbrille"):
            for x in (318 + dx, 452 + dx):
                cr.save(); cr.translate(x, 214); cr.scale(1.0, 0.50); cr.arc(0, 0, 50, 0, 7); cr.restore()
                g = cairo.LinearGradient(0, 190, 0, 240); g.add_color_stop_rgb(0, 0.36, 0.26, 0.20); g.add_color_stop_rgb(1, 0.12, 0.09, 0.10)
                cr.set_source(g); cr.fill_preserve(); F.farbe(cr, a["sonnenbrille"]); cr.set_line_width(7); cr.stroke()
                F.glanz(cr, f"M {x - 28} 204 L {x - 8} 198", 5, 0.8)
            F.strich(cr, f"M {366 + dx} 212 C {378 + dx} 204, {392 + dx} 204, {404 + dx} 212", 7, a["sonnenbrille"])
        if a.get("ohrring"):
            for x in (204, 574):
                cr.arc(x + dx * 0.5, 556, 13, 0, 7); F.farbe(cr, a["ohrring"]); cr.fill_preserve(); F.farbe(cr, F.TINTE); cr.set_line_width(4); cr.stroke()



# ================================================================== Baustein 3D-PLASTISCH (14.12.): Besetzung je Produktion
# Die Figuren eines Videos stehen NICHT hier, sondern in <produktion>/figuren/besetzung_prod.py (Vorlage: vorlage/besetzung_prod.py):
#   NEU = {"name": (dict(<FigurMe-Argumente>), hoehe_m, seed), ...}     -> neue Figuren im Plastisch-Look
#   optional: def registriere(SP): ...                                  -> eigene Aktionen/Kleider (SP = dieses Modul)
# Pfad kommt aus der Umgebung STIL_BESETZUNG (setzt film_motor.start). Vorhandene Figuren (vater, sohn, held, lena, mann, freundin ...)
# sind ohne Eintrag nutzbar. Die meer01-Besetzung liegt in stickman-studio/figuren/meer01-besetzung (MEER-Block zum Kopieren).
def besetzung_laden(pfad=None):
    global MENSCHEN_T
    pfad = pfad or os.environ.get("STIL_BESETZUNG")
    if not pfad or not Path(pfad).exists():
        return []
    import importlib.util
    spec = importlib.util.spec_from_file_location("besetzung_prod", pfad)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    neu = getattr(mod, "NEU", {})
    for _n, (_a, _h, _s) in neu.items():
        FIGUREN[_n] = FigurMe(_n, **_a); HOEHE[_n] = _h; SEED[_n] = _s
    MENSCHEN_T = tuple(MENSCHEN_T) + tuple(n for n in neu if n not in MENSCHEN_T)
    if hasattr(mod, "registriere"):
        mod.registriere(sys.modules[__name__])
    return list(neu)


BESETZUNG = besetzung_laden()
