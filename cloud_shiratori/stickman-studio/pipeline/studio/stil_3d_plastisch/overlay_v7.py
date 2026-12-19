# -*- coding: utf-8 -*-
"""Baustein 3D-PLASTISCH – Untertitel v7 als Alpha-Spur (aus meer01 v2, 14.12.2026): Wort fuer Wort, weiss, Schluesselwoerter #C8102E
(daten/rot_woerter.txt), nie auf Gesichtern (Gesichter aus film.json + sprites/meta.json, Hoehe je Gruppe gewaehlt).
    python -X utf8 overlay_v7.py <produktion>            -> <produktion>/ausgabe/ut_v7.mov   (UT_AUS=… fuer anderen Namen)
    python -X utf8 overlay_v7.py <produktion> --probe    -> ausgabe/probe/ov_<n>.png (Bilder aus daten/film_probe.json)
Starke Woerter (etwas groesser): daten/stark_woerter.txt (optional). Wortzeiten: ton/eleven/zeiten.json."""
import json
import os
import math
import subprocess
import sys
from pathlib import Path

import cairo

P = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else Path.cwd()
sys.path.insert(0, str(P / "code"))
import film_bauen as F  # noqa: E402

PROBE = "--probe" in sys.argv
FPS, B, H = 30, 1080, 1920
_FL = json.loads((P / ("daten/film_probe.json" if PROBE else "daten/film.json")).read_text(encoding="utf-8"))["bilder"]
FILM = {b["n"]: b for b in _FL}
META = json.loads((P / "sprites/meta.json").read_text(encoding="utf-8"))
N = F.N
DAUER = N / FPS
ZEITEN = json.loads((P / "ton/eleven/zeiten.json").read_text(encoding="utf-8")) if (P / "ton/eleven/zeiten.json").exists() else {"saetze": []}
WEISS, ROT, GELB = (1, 1, 1), (0.93, 0.11, 0.11), (1.0, 0.84, 0.1)
UT_X, UT_MAXB, UT_GR = 540, 760, 78
KANDIDATEN = [1350, 1250, 1150, 1050, 960, 1430, 860, 430, 320, 260]
UT_V7 = True
ROT7 = (0xC8 / 255, 0x10 / 255, 0x2E / 255)
def _liste(n):
    d = P / "daten" / n
    return {z.strip() for z in d.read_text(encoding="utf-8").splitlines() if z.strip() and not z.startswith("#")} if d.exists() else set()
ROT_WOERTER = {w.lower() for w in _liste("rot_woerter.txt")}
UT_DATEI = os.environ.get("UT_AUS", "ausgabe/ut_v7.mov")
STARK = {w.upper() for w in _liste("stark_woerter.txt")}


def W(sid, i):
    return F.W(sid, i)


def kl(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def weich(u):
    u = kl(u); return u * u * (3 - 2 * u)


def ueber(u, s=2.2):
    u = kl(u) - 1; return max(0.02, 1 + u * u * ((s + 1) * u + s))


def puls(t, a, b, c, d):
    return weich((t - a) / (b - a)) * (1 - weich((t - c) / (d - c)))


def font(cr, gr, fett=False):
    cr.select_font_face("Impact", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); cr.set_font_size(gr)


def text_mitte(cr, txt, x, y, gr, farbe, rand=0.22, maxb=780, drehen=0.0, skal=1.0):
    font(cr, gr); e = cr.text_extents(txt); k = min(1.0, maxb / max(1, e.x_advance)) * skal
    cr.save(); cr.translate(x, y); cr.rotate(drehen); cr.scale(k, k)
    kappe = cr.text_extents("H").height
    cr.new_path(); cr.move_to(-e.x_advance / 2, kappe / 2); cr.text_path(txt)
    cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_line_width(gr * rand); cr.set_source_rgb(0, 0, 0); cr.stroke_preserve()
    cr.set_source_rgb(*farbe); cr.fill(); cr.restore()
    return e.x_advance * k, kappe * k




# ------------------------------------------------------------------ Projektion je Feld
def projiziere(k, p, rect):
    if rect[3] - rect[1] < 0.02 or rect[2] - rect[0] < 0.02:
        return None
    asp = (rect[2] - rect[0]) * B / ((rect[3] - rect[1]) * H)
    q = F.projiziere(k, p, asp)
    if q is None:
        return None
    return (rect[0] + q[0] * (rect[2] - rect[0])) * B, (rect[1] + (1 - q[1]) * (rect[3] - rect[1])) * H


def skala(k, p, rect):
    o = k["o"]; zc = math.dist(o, p)
    return (rect[3] - rect[1]) * H / (2 * zc * math.tan(math.radians(k["f"]) / 2))


OHNE = ("sprechblase", "gedankenblase", "kalenderblatt", "rauch", "fragezeichen", "saege", "handy_display")


def welt_punkt(e, m, k):
    """Sprite-Punkt m (Meter, ungespiegelt) des Film-Eintrags e -> Welt (wie szene.js: Ebene zur Kamera, Sitztafel)."""
    f = dict(e); f["hd"] = (-1, 0) if e.get("sp") else None
    if e.get("sp"):
        m = (-m[0], m[1])
    f["hd"] = None
    return F.anker_welt(f, m, k)


def gesichter(n):
    z = FILM.get(n)
    if not z:
        return []
    out = []
    for pf in z["p"]:
        rect = pf["r"]
        for sh in pf["sh"][:1] if not pf.get("ue") else pf["sh"]:
            for f in sh["f"]:
                m = META.get(f["s"])
                if not m or "kopf_kasten" not in m or f["f"] in OHNE:
                    continue
                x0, y0, x1, y1 = m["kopf_kasten"]
                c = welt_punkt(f, F.px_m(((x0 + x1) / 2, (y0 + y1) / 2)), sh["k"])
                q = projiziere(sh["k"], c, rect)
                if not q:
                    continue
                s = skala(sh["k"], c, rect)
                sk = f.get("sk", 1.0)
                rw, rh = 1.0 * (x1 - x0) / 2 / m["pxm"] * sk * s, 1.0 * (y1 - y0) / 2 / m["pxm"] * sk * s   # v2: Kopf mit Haar/Tuch
                px, py = q
                if px + rw < 0 or px - rw > B or py + rh < 0 or py - rh > H:
                    continue
                out.append((px - rw, py - rh, px + rw, py + rh * 1.1))
    return out


def anker(n, name):
    z = FILM.get(n)
    if not z or name not in z.get("a", {}):
        return None
    a = z["a"][name]
    return a[0] * B, a[1] * H


# ------------------------------------------------------------------ Handy mit Chat (eigene Sicht bzw. ihr Handy) mit Hand
# Allgemeine Chat-Oberflaeche ohne echtes App-Logo: Statuszeile, Kopf mit Profilkreis + Name, Sprechblasen (grau = eingehend, gruen =
# ausgehend) mit Uhrzeit und zwei Haken (grau, blau = gelesen), Eingabefeld unten. Ganzes Display im Bild, jede Zeile lesbar.
HAUT, HAUT_D, TINTE = (0.97, 0.93, 0.92), (0.86, 0.76, 0.74), (0.29, 0.20, 0.25)
DW, DH = 420, 880                        # Display
PH_CY, PH_SK = 905, 1.0                  # Mitte und Massstab des Handys im Bild (Display 448 x 908 px, y 451..1359)
GRAU_H, BLAU_H = (0.62, 0.66, 0.70), (0.13, 0.62, 0.95)



SPERR = []          # [((von_s, bis_s), (x0, y0, x1, y1)), ...] Flaechen, die der Untertitel meiden soll
GRAFIK = []         # [((von_s, bis_s), fn(cr, n, t)), ...] eigene Einblendungen


def gruppen():
    roh = []
    for z in ZEITEN["saetze"]:
        ws = [dict(w=w["w"], start=w["s"], ende=w["e"]) for w in z["woerter"] if w["w"].strip() not in ("–", "-", "—")]
        i = 0
        while i < len(ws):
            a = ws[i]["w"]; k = 1
            if i + 1 < len(ws) and not a.rstrip().endswith((".", ":", "?", "!", ",", "–", "“", "…")) and len(a) + len(ws[i + 1]["w"]) <= 15:
                k = 2
                if i + 2 == len(ws) - 1 and len(ws[i + 2]["w"]) <= 4 and len(a) + len(ws[i + 1]["w"]) + len(ws[i + 2]["w"]) <= 16 \
                        and not ws[i + 1]["w"].endswith((",", ":", ".")):
                    k = 3
            roh.append((z, ws[i:i + k])); i += k
    start = []
    for _, g in roh:
        start.append(max(g[0]["start"], start[-1] + .25) if start else max(0.0, g[0]["start"]))
    if start:
        start[0] = 0.0
    out, nr = [], 0
    for i, (z, g) in enumerate(roh):
        ende = max(g[-1]["ende"] + .10, start[i] + .28)
        if i + 1 < len(roh):
            if start[i + 1] - g[-1]["ende"] <= .45:
                ende = start[i + 1]
            ende = min(start[i + 1], ende)
        else:
            ende = min(ende, DAUER - 0.05)
        ws = [w["w"].upper().strip("„“\"").rstrip(",.:…") for w in g]
        out.append(dict(von=start[i], bis=ende, nr=nr, woerter=ws, starts=[max(w["start"], start[i]) for w in g]))
        nr += len(g)
    return out


def hoehe_waehlen(g):
    n0, n1 = int(g["von"] * FPS), min(N - 1, int(g["bis"] * FPS) + 1)
    kaesten = [k for n in range(n0, n1 + 1, 2) for k in gesichter(n)]
    for (a, b_), box in SPERR:
        if a < g["bis"] and b_ > g["von"]:
            kaesten += [box] * 6
    best, best_s = KANDIDATEN[0], 1e18
    for rang, y in enumerate(KANDIDATEN):
        tx0, tx1, ty0, ty1 = 540 - 400, 540 + 400, y - 72, y + 62
        s = 0.0
        for (a, b_, c, d) in kaesten:
            ox = max(0, min(tx1, c) - max(tx0, a)); oy = max(0, min(ty1, d) - max(ty0, b_))
            s += ox * oy
        s += rang * 40.0
        if s < best_s:
            best, best_s = y, s
    g["y"] = best
    g["treffer"] = round(best_s - KANDIDATEN.index(best) * 40.0)
    return g


def untertitel(cr, g, t):
    woerter, starts = g["woerter"], g["starts"]
    font(cr, UT_GR); lage = [cr.text_extents(w) for w in woerter]; leer = UT_GR * .30
    stark = [w.strip("!?") in STARK for w in woerter]
    hoch = [weich((t - s) / .08) * (1 - weich((t - (starts[i + 1] if i + 1 < len(starts) else 1e9)) / .08)) for i, s in enumerate(starts)]
    fakt = [1 + (0.32 if stark[i] else 0.14) * hoch[i] for i in range(len(woerter))]
    breiten = [e.x_advance * f for e, f in zip(lage, fakt)]
    summe = sum(breiten) + leer * (len(woerter) - 1)
    k = min(1.0, UT_MAXB / (summe + UT_GR * .3))
    cr.save(); cr.translate(UT_X, g["y"]); cr.scale(k, k)
    kappe = cr.text_extents("H").height
    x, xs = -summe / 2, []
    for br in breiten:
        xs.append(x + br / 2); x += br + leer
    for i in sorted(range(len(woerter)), key=lambda j: hoch[j]):
        if t < starts[i] - 0.03:
            continue
        e = lage[i]; dt = t - starts[i] + 0.03
        pop = 0.6 + 0.4 * ueber(dt / .16)
        ruck = (math.sin(dt * 70) * 7 * max(0.0, 1 - dt / 0.18)) if stark[i] else 0.0
        rot7 = UT_V7 and woerter[i].strip(".,!?:;\"'„“…").lower() in ROT_WOERTER
        if UT_V7:
            pop, ruck = 0.92 + 0.08 * weich(dt / .11), 0.0
            cr.push_group()
        cr.save(); cr.translate(xs[i] + ruck, -hoch[i] * UT_GR * .05); cr.scale(fakt[i] * pop, fakt[i] * pop)
        cr.new_path(); cr.move_to(-e.x_advance / 2, kappe / 2); cr.text_path(woerter[i])
        cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_line_width(UT_GR * .24)
        cr.set_source_rgb(0, 0, 0); cr.stroke_preserve()
        cr.set_source_rgb(*((ROT7 if rot7 else WEISS) if UT_V7 else (WEISS if (g["nr"] + i) % 2 == 0 else ROT))); cr.fill()
        cr.restore()
        if UT_V7:
            cr.pop_group_to_source(); cr.paint_with_alpha(weich(dt / .07))
    cr.restore()


GS = [hoehe_waehlen(g) for g in gruppen()]


def bild(cr, n):
    t = n / FPS
    for (a, b_), fn in GRAFIK:
        if a <= t < b_:
            fn(cr, n, t)
    for g in GS:
        if g["von"] <= t < g["bis"]:
            untertitel(cr, g, t); break


def main():
    (P / "ausgabe/probe").mkdir(parents=True, exist_ok=True)
    bilder = sorted(FILM) if PROBE else None
    if "--bild" in sys.argv:
        bilder = [int(a) for a in sys.argv[sys.argv.index("--bild") + 1:]]
    if not PROBE:
        (P / "daten/untertitel_v7.json").write_text(json.dumps(GS, ensure_ascii=False, indent=0), encoding="utf-8")
    schlecht = [(round(g["von"], 2), " ".join(g["woerter"]), g["y"], g["treffer"]) for g in GS if g["treffer"] > 0]
    print("Gruppen", len(GS), "mit Ueberlappung (Gesicht/Grafik):", len(schlecht), schlecht[:30])
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H)
    ff = None if bilder else subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{B}x{H}",
                                               "-r", str(FPS), "-i", "-", "-c:v", "qtrle", str(P / UT_DATEI)], stdin=subprocess.PIPE)
    for n in (bilder or range(N)):
        cr = cairo.Context(sf); cr.set_operator(cairo.OPERATOR_CLEAR); cr.paint(); cr.set_operator(cairo.OPERATOR_OVER)
        bild(cr, n); sf.flush()
        if ff:
            ff.stdin.write(bytes(sf.get_data()))
        else:
            sf.write_to_png(str(P / f"ausgabe/probe/ov_{n}.png"))
    if ff:
        ff.stdin.close(); ff.wait(); print(UT_DATEI, "fertig", N, "Bilder")


if __name__ == "__main__":
    main()
