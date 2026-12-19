# -*- coding: utf-8 -*-
"""tiere02 - die Schlange (pycairo-Sprite, gleiche Flaeche wie alle Figuren: 1620 x 1500, Fusspunkt (810, 1370), 575,6 px/m).

Skelett: Wirbel-Kette. Die Mittellinie ist eine Punktliste (Kopf -> Schwanzspitze), wird auf gleiche Abstaende (≈ 6 mm,
"Wirbel") neu verteilt; jeder Wirbel hat einen Radius (Hals schmal, Rumpf 4,8 cm, Schwanz spitz). Kopf sitzt am ersten Wirbel
und zeigt in Laufrichtung (Seitenansicht mit Auge, Schlitzpupille, Nasenloch, Unterkiefer am Kiefergelenk, gespaltene Zunge)
oder von oben (kopf_ansicht="oben": zwei Augen seitlich).
Jeder Wirbel traegt eine Tiefe (tiefe < 0 = hinter der Saegeklinge). Damit entsteht das Wickel-Sandwich:
    ebene="hinten" -> nur Koerperteile hinter der Klinge, ebene="vorn" -> Teile davor + Kopf, ebene="alle" (Std.).
    Reihenfolge im Bild: schlange(hinten)  ->  saege (requisiten_tiere, gleiche Parameter in z["saege"])  ->  schlange(vorn).

    from schlange import zeichne_schlange, wickel_pfad
    zeichne_schlange(dict(aktion="wickeln", u=1, saege=dict(y=0.45), ebene="vorn", t=0.3), "s_vorn.png")

Aktionen (aktion):
  gleiten     u (m Weg; Wellen bleiben im Raum stehen -> kein Rutschen), welle (Amplitude m, 0,10), wellenlaenge (0,55),
              y (Hoehe der Mittellinie, Std. Radius = liegt auf), kopf_x (0,65)
  aufrichten  u 0..1 (von gleiten zur S-Form), x (Versatz)
  zischen     S-Form, Kopf zurueckgezogen, Maul auf, Zunge draussen, zittert
  beissen     u 0..1 (0 Drohen, 0,45 Biss am ziel, danach haengt fest), ziel (m, Std. (0,62, 0,52))
  wickeln     u 0..1 (Windungen entstehen), saege (dict wie das Requisit), windungen (3,5), x_start, eng 0..1
  zudruecken  wie wickeln, eng=1 + Pulsieren, Schnitte an jeder Windung (schnitte Std. 1)
  erschlafft  Windungen locker und haengend, Kopf haengt vor der Klinge, Mimik leblos
  pfad        eigene Mittellinie: pfad=[(x, y) ...] oder [(x, y, tiefe) ...] (Kopf zuerst, Meter)
Mimik (mimik): ruhig | misstrauisch | wuetend (rote gluehende Augen) | schmerz | leblos (Augen halb, grau) (+ Blinzeln)
Weitere:  t, spiegel, groesse, licht, ebene, laenge_m (1,6), maul 0..1, zunge 0..1 (sonst zuengelt sie automatisch),
          kopf_ansicht seite|oben, kratzer 0..1 + kratzer_s (0..1 Stelle, Std. 0,42; Strich + Tropfen fallen mit t),
          maul_blut 0..1, schnitte 0..1, grau 0..1 (Farbe -> grau), leuchten 0..1 (Umriss rot leuchtend), zittern 0..1,
          schatten (Std. nur bei gleiten/aufrichten/zischen auf dem Boden).
Meta: kopf_kasten, kopf, maul, auge, zunge, schwanz, kratzer, mittellinie (jeder 10. Wirbel, px), schnitte (px), laenge_m.
"""
import math

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm, lerp

TB.TON.setdefault("garten", (1.0, 0.97, 0.88))      # sonniger Garten am Waldrand, Mittag
LAENGE = 1.6
R_MAX = 0.048
SCHRITT = 0.006
GRAU = "#8a8c88"
# Ali 13.12.: smaragdgruen, gelber Bauch, schwarze Querbaender/Flecken, grosse Augen mit gelber Iris (NICHT wie die Vorlage)
FARBEN = dict(grund="#1f9a5c", dunkel="#126b3e", raute="#1b1a1d", raute_rand="#3fc47e", bauch="#f4cf3a",
              glanz="#6fdc9c", streif="#1b1a1d", auge="#f5c518", zunge="#d0304e", innen="#5a1f2a", zahn="#fbf6ec")
BLUT = "#b3122c"
BLUT_D = "#7d0b1d"

MIMIK = {
    "ruhig": dict(lid=0.12, braue=0.0, auge="normal"),
    "misstrauisch": dict(lid=0.48, braue=-0.004, auge="normal", schlitz=0.6),
    "wuetend": dict(lid=0.2, braue=-0.012, auge="rot"),
    "schmerz": dict(lid=1.0, braue=0.008, auge="zu"),
    "leblos": dict(lid=0.5, braue=0.0, auge="tot"),
}


# ------------------------------------------------------------------ Mittellinie
def _laenge(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def neu_verteilen(pts, n):
    """Punktliste (x, y[, tiefe, ...]) auf n gleich weit entfernte Wirbel verteilen (Bogenlaenge nur aus x, y)."""
    pts = [tuple(p) + ((0.0,) if len(p) == 2 else ()) for p in pts]
    acc = [0.0]
    for i in range(len(pts) - 1):
        acc.append(acc[-1] + math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]))
    L = acc[-1] or 1e-6
    out, j = [], 0
    for k in range(n):
        s = L * k / (n - 1)
        while j < len(pts) - 2 and acc[j + 1] < s:
            j += 1
        d = acc[j + 1] - acc[j] or 1e-9
        w = klemm((s - acc[j]) / d)
        out.append(tuple(a + (b - a) * w for a, b in zip(pts[j], pts[j + 1])))
    return out


def _auf_laenge(pts_schwanz_zuerst, L):
    """Kurve (Schwanz zuerst, Kopf zuletzt) auf Laenge L bringen: am Schwanz kuerzen oder geradeaus verlaengern."""
    pts = list(pts_schwanz_zuerst)
    l = _laenge(pts)
    if l > L:
        weg = l - L
        while len(pts) > 2:
            d = math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
            if d >= weg:
                w = weg / d
                pts[0] = tuple(a + (b - a) * w for a, b in zip(pts[0], pts[1]))
                break
            weg -= d
            pts.pop(0)
    elif l < L:
        a, b = pts[0], pts[1]
        d = math.hypot(a[0] - b[0], a[1] - b[1]) or 1e-6
        e = (L - l) / d
        pts.insert(0, (a[0] + (a[0] - b[0]) * e, a[1] + (a[1] - b[1]) * e) + tuple(a[2:]))
    return pts


def radius(s, L=LAENGE):
    """Wirbel-Radius an der Stelle s (0 Kopf .. 1 Schwanzspitze)."""
    if s < 0.04:
        return R_MAX * (0.70 + 0.05 * s / 0.04)
    if s < 0.22:
        return R_MAX * (0.75 + 0.25 * weich((s - 0.04) / 0.18))
    if s < 0.62:
        return R_MAX
    return R_MAX * max(0.06, (1 - (s - 0.62) / 0.38) ** 1.15)


def _catmull_offen(pts, n=10):
    return TB.catmull(pts, n, zu=False)


def pfad_gleiten(u=0.0, welle=0.10, wl=0.55, y=None, kopf_x=0.65, L=LAENGE):
    y0 = R_MAX if y is None else y
    pts = []
    x = kopf_x
    acc = 0.0
    prev = None
    while acc < L + 0.05:
        q = (x, y0 + welle * math.sin(2 * math.pi * (x + u) / wl))
        if prev:
            acc += math.hypot(q[0] - prev[0], q[1] - prev[1])
        pts.append(q); prev = q
        x -= 0.004
    return pts  # Kopf zuerst


def pfad_aufrecht(x=0.0, zischen=0.0, t=0.0, L=LAENGE):
    """S-Form: Schwanz liegt am Boden (Bogen nach links), Vorderteil steht im S, Kopf schaut nach rechts."""
    r = R_MAX
    zr = 0.05 * zischen
    zt = 0.006 * zischen * math.sin(t * 47)
    ctl = [(x - 0.75, r), (x - 0.45, r + 0.005), (x - 0.18, r), (x + 0.04, r + 0.02), (x + 0.16, 0.16),
           (x + 0.05 - zr, 0.33), (x + 0.02 - zr, 0.47), (x + 0.12 - zr * 1.4 + zt, 0.585), (x + 0.26 - zr * 1.6 + zt, 0.61)]
    k = _catmull_offen(ctl, 14)
    k = _auf_laenge(k, L)
    return list(reversed(k))


def pfad_biss(u, ziel=(0.62, 0.52), x=0.0, t=0.0, L=LAENGE):
    """u 0..0.45: S zieht sich zurueck und schnellt zum Ziel; danach haengt das Maul am Ziel (zuckt)."""
    r = R_MAX
    a = pfad_aufrecht(x, zischen=1.0, t=t, L=L)
    if u <= 0.0:
        return a
    w = weich(klemm(u / 0.45))
    zuck = 0.012 * math.sin(t * 38) * klemm((u - 0.45) / 0.1) if u > 0.45 else 0.0
    zx, zy = ziel[0] - 0.2, ziel[1] + zuck    # Kopf-Hinterpunkt (Kopf 0,16 m x kopf_gr 1,3)
    ctl = [(x - 0.75, r), (x - 0.45, r + 0.005), (x - 0.18, r), (x + 0.04, r + 0.02),
           (lerp(x + 0.16, x + 0.22, w), lerp(0.16, 0.20, w)),
           (lerp(x + 0.03, (x + 0.22 + zx) / 2 + 0.02, w), lerp(0.33, (0.2 + zy) / 2 + 0.06, w)),
           (lerp(x + 0.0, zx - 0.12, w), lerp(0.47, zy + 0.03, w)),
           (lerp(x + 0.10, zx - 0.05, w), lerp(0.585, zy + 0.01, w)),
           (lerp(x + 0.22, zx, w), lerp(0.61, zy, w))]
    k = _auf_laenge(_catmull_offen(ctl, 14), L)
    return list(reversed(k))


def wickel_pfad(saege=None, u=1.0, windungen=3.5, x_start=None, eng=0.0, schlaff=0.0, L=LAENGE, t=0.0):
    """Mittellinie (x, y, tiefe, art) Kopf zuerst fuer die Windungen um die Klinge.
    Schraube: phi von pi (unten) an; sin(phi) < 0 = hinter der Klinge. Endet oben (n = k + 0,5), dann Hals nach oben.
    Gibt (punkte, laenge) zurueck - reicht 1,6 m nicht, wird die Schlange (nur in der Projektion) so lang wie noetig."""
    import requisiten_tiere as RQ
    sz = dict(saege or {})
    d, xg, xe = RQ.saege_masse(sz)
    xs = x_start if x_start is not None else xg + (0.22 if not schlaff else 0.12)
    n = max(0.5, windungen * klemm(u))
    pitch = 0.205
    r = R_MAX
    spule = []
    steps = int(90 * n) + 2
    for i in range(steps + 1):
        phi = math.pi + 2 * math.pi * n * i / steps
        x = xs + pitch * (phi - math.pi) / (2 * math.pi)
        yu, yo = RQ.klinge_kanten(x, sz)
        yc, hh = (yu + yo) / 2, (yo - yu) / 2
        R = hh + r * (1.0 - 0.6 * eng)
        c = math.cos(phi)
        y = yc + R * c
        if schlaff:
            y -= schlaff * 0.05 * (1 - c) * 0.5 + schlaff * 0.02    # unten haengt durch
        spule.append((x, y, math.sin(phi), 1.0))
    # Hals + Kopf (vom Ende der Spule)
    e = spule[-1]
    yu, yo = RQ.klinge_kanten(e[0], sz)
    if schlaff:
        hals = [(e[0] + 0.05, yo + 0.07), (e[0] + 0.15, yo + 0.04), (e[0] + 0.21, yo - 0.06), (e[0] + 0.22, yo - 0.2)]
    else:
        top = max(e[1], yo)
        ax = 0.012 * math.sin(t * 2.1)
        hals = [(e[0] + 0.05, top + 0.10), (e[0] + 0.05 + ax, top + 0.22), (e[0] + 0.12 + ax, top + 0.30),
                (e[0] + 0.24 + ax, top + 0.32)]
    tz = e[2]
    hals_pts = []
    for q in _catmull_offen([e[:2]] + hals, 10)[1:]:
        tiefe = 0.5 if (q[1] > yo + r * 0.9 or tz >= 0 or schlaff) else tz
        hals_pts.append((q[0], q[1], tiefe, 0.0))
    # Schwanz (vom Anfang der Spule nach links unten)
    a = spule[0]
    schwanz_ctl = [(a[0] - 0.42, a[1] - 0.62), (a[0] - 0.30, a[1] - 0.48), (a[0] - 0.12, a[1] - 0.38), (a[0] - 0.12, a[1] - 0.2),
                   (a[0] - 0.05, a[1] - 0.05), a[:2]]
    schwanz = [(q[0], q[1], 0.5, 0.0) for q in _catmull_offen(schwanz_ctl, 12)[:-1]]
    l_spule = _laenge([q[:2] for q in spule]) + _laenge([e[:2]] + [q[:2] for q in hals_pts])
    rest = max(0.28, L - l_spule)
    ges = list(schwanz) + spule + hals_pts
    k = _auf_laenge(ges, l_spule + rest)
    return list(reversed(k)), l_spule + rest


# ------------------------------------------------------------------ Zeichnen
def _farben(z):
    g = klemm(float(z.get("grau", 0.0)))
    return {k: TB.misch(v, GRAU, g * (0.85 if k != "zunge" else 0.9)) for k, v in FARBEN.items()}, g


def _normalen(pts):
    n = len(pts)
    out = []
    for i in range(n):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]          # Richtung Kopf -> Schwanz
        l = math.hypot(dx, dy) or 1e-6
        out.append((-dy / l, dx / l))              # links davon = Bauchseite (Kopf rechts -> Bauch unten)
    return out


def _segmente(pts, rad, ebene):
    """Laeufe aufeinanderfolgender Segmente gleicher Seite (hinten/vorn). Rueckgabe [(seite, [i...])] hinten zuerst."""
    laeufe = []
    for i in range(len(pts) - 1):
        tz = (pts[i][2] + pts[i + 1][2]) / 2
        s = "hinten" if tz < 0 else "vorn"
        if laeufe and laeufe[-1][0] == s:
            laeufe[-1][1].append(i)
        else:
            laeufe.append((s, [i]))
    h = [l for l in laeufe if l[0] == "hinten"]
    v = [l for l in laeufe if l[0] == "vorn"]
    if ebene == "hinten":
        return h
    if ebene == "vorn":
        return v
    return h + v


def _strich_seg(M, a, b, w, farbe, roh=True):
    cr = M.cr
    cr.move_to(a[0], a[1]); cr.line_to(b[0], b[1])
    M.farbe(farbe, 1.0, roh=False)
    cr.set_line_width(w); cr.stroke()


def _lauf_zeichnen(M, pts, rad, nor, idx, F, z, t, meta):
    cr = M.cr
    cr.set_line_cap(cairo.LINE_CAP_ROUND)
    rand = M.px(7)
    for i in idx:                                           # Kontur
        r = (rad[i] + rad[i + 1]) / 2
        _strich_seg(M, pts[i], pts[i + 1], 2 * r + 2 * rand, TB.TINTE)
    for i in idx:                                           # Grundfarbe
        r = (rad[i] + rad[i + 1]) / 2
        _strich_seg(M, pts[i], pts[i + 1], 2 * r, F["grund"])
    sch = TB.misch(F["grund"], F["dunkel"], 0.7)
    for i in idx:                                           # Rundung: Schatten zur Bauchseite
        r = (rad[i] + rad[i + 1]) / 2
        a = add(pts[i][:2], (nor[i][0] * r * 0.5, nor[i][1] * r * 0.5))
        b = add(pts[i + 1][:2], (nor[i + 1][0] * r * 0.5, nor[i + 1][1] * r * 0.5))
        _strich_seg(M, a, b, r * 0.75, sch)
    for i in idx:                                           # heller Bauch (schmaler Streifen am Rand)
        r = (rad[i] + rad[i + 1]) / 2
        if r < 0.01:
            continue
        a = add(pts[i][:2], (nor[i][0] * r * 0.68, nor[i][1] * r * 0.68))
        b = add(pts[i + 1][:2], (nor[i + 1][0] * r * 0.68, nor[i + 1][1] * r * 0.68))
        _strich_seg(M, a, b, r * 0.5, F["bauch"])
    for i in idx[::5]:                                      # Bauchschuppen-Querstriche
        r = rad[i]
        if r < 0.015:
            continue
        a = add(pts[i][:2], (nor[i][0] * r * 0.45, nor[i][1] * r * 0.45))
        b = add(pts[i][:2], (nor[i][0] * r * 0.92, nor[i][1] * r * 0.92))
        M.linie([a, b], 2.5, F["dunkel"], 0.55, roh=False)
    gl = TB.misch(F["grund"], "#fff6dc", 0.45)
    for i in idx:                                           # Glanzlicht auf dem Ruecken
        r = (rad[i] + rad[i + 1]) / 2
        if r < 0.012:
            continue
        a = add(pts[i][:2], (-nor[i][0] * r * 0.55, -nor[i][1] * r * 0.55))
        b = add(pts[i + 1][:2], (-nor[i + 1][0] * r * 0.55, -nor[i + 1][1] * r * 0.55))
        _strich_seg(M, a, b, r * 0.16, gl)
    # Muster: schwarze Querbaender ueber den Ruecken (alle ~11 cm) + versetzte Flecken dazwischen
    ab = int(0.11 / SCHRITT)
    for i in idx:
        if i < 14 or i >= len(pts) - 6:
            continue
        r = rad[i]
        if r < 0.010:
            continue
        n = nor[i]
        tg = (n[1], -n[0])
        if i % ab == 5:                                    # Band: leicht gebogenes Viereck quer, Bauch bleibt gelb
            bw = 0.016 * (0.5 + 0.5 * r / R_MAX)
            q = pts[i][:2]
            ob, un = -r * 0.98, r * 0.42                    # von Rueckenkante bis kurz vor den Bauchstreifen
            band = [add(q, (n[0] * ob + tg[0] * bw * 0.7, n[1] * ob + tg[1] * bw * 0.7)),
                    add(q, (n[0] * 0.0 + tg[0] * bw * 1.15, n[1] * 0.0 + tg[1] * bw * 1.15)),
                    add(q, (n[0] * un + tg[0] * bw * 0.8, n[1] * un + tg[1] * bw * 0.8)),
                    add(q, (n[0] * un - tg[0] * bw * 0.8, n[1] * un - tg[1] * bw * 0.8)),
                    add(q, (n[0] * 0.0 - tg[0] * bw * 1.15, n[1] * 0.0 - tg[1] * bw * 1.15)),
                    add(q, (n[0] * ob - tg[0] * bw * 0.7, n[1] * ob - tg[1] * bw * 0.7))]
            M.pfad(band); M.farbe(F["raute"]); cr.fill()
            M.linie([band[1], band[2]], 2.5, F["raute_rand"], 0.5, roh=False)
        elif i % ab == 5 + ab // 2:                          # Fleck zwischen den Baendern (Ruecken)
            c = add(pts[i][:2], (-n[0] * r * 0.35, -n[1] * r * 0.35))
            M.ell(c[0], c[1], r * 0.26, r * 0.20, math.atan2(tg[1], tg[0])); M.farbe(F["raute"]); cr.fill()
            c2 = add(pts[i][:2], (n[0] * r * 0.18, n[1] * r * 0.18))
            M.ell(c2[0], c2[1], r * 0.10, r * 0.08); M.farbe(F["raute"], 0.85); cr.fill()


def _kopf(M, pts, z, t, F, mm, meta, grau):
    """Kopf am ersten Wirbel, zeigt von Wirbel 3 nach Wirbel 0."""
    cr = M.cr
    p0, p1 = pts[0][:2], pts[3][:2]
    w = math.atan2(p0[1] - p1[1], p0[0] - p1[0])
    flip = math.cos(w) < -0.05 and z.get("kopf_ansicht", "seite") == "seite"
    akt = z.get("aktion", "gleiten")
    maul = float(z["maul"]) if z.get("maul") is not None else mm["_maul"]
    zunge = float(z["zunge"]) if z.get("zunge") is not None else mm["_zunge"]
    KS = float(z.get("kopf_gr", 1.3))
    cr.save(); cr.translate(*p0); cr.rotate(w)
    if flip:
        cr.scale(1, -1)
    cr.scale(KS, KS)
    ansicht = z.get("kopf_ansicht", "seite")
    if ansicht == "oben":
        lokal = _kopf_oben(M, z, t, F, mm, zunge, grau)
    else:
        lokal = _kopf_seite(M, z, t, F, mm, maul, zunge, grau)
    cr.restore()

    def welt(q):
        q = (q[0] * KS, q[1] * KS * (-1 if flip else 1))
        return add(p0, rot(q, w))
    meta["kopf"] = M.P(welt((0.08, 0.0)))
    meta["maul"] = M.P(welt(lokal["maul"]))
    meta["auge"] = M.P(welt(lokal["auge"]))
    meta["zunge"] = M.P(welt(lokal["zunge"]))
    meta["kopf_kasten"] = TB.kasten_px(M, [welt(q) for q in ((-0.03, 0.07), (0.2, 0.07), (0.2, -0.07), (-0.03, -0.07))])
    return welt


def _auge_seite(M, ex, ey, F, mm, blinz, gr=1.0):
    cr = M.cr
    ra = 0.031 * gr
    art = mm["auge"]
    lid = mm["lid"]
    if art == "rot":                                         # Gluehen
        g = cairo.RadialGradient(ex, ey, 0.0, ex, ey, ra * 2.6)
        g.add_color_stop_rgba(0, 1.0, 0.3, 0.15, 0.75); g.add_color_stop_rgba(1, 1.0, 0.2, 0.1, 0.0)
        cr.set_source(g); M.ell(ex, ey, ra * 2.6, ra * 2.6); cr.fill()
    if blinz or art == "zu":
        if art == "zu":                                     # zusammengekniffen > <
            M.linie([(ex - ra, ey + ra * 0.6), (ex + ra * 0.2, ey), (ex - ra, ey - ra * 0.6)], 6)
            M.linie([(ex + ra * 1.0, ey + ra * 0.5), (ex + ra * 0.35, ey + ra * 0.05)], 5)
        else:
            M.linie([(ex - ra, ey), (ex, ey - ra * 0.35), (ex + ra, ey)], 6, glatt=True)
        return
    iris = {"normal": F["auge"], "rot": "#ff3a22", "tot": "#9c9b94"}[art]
    M.ell(ex, ey, ra, ra); M.fuell(iris, 5)
    if art != "tot":
        M.ell(ex, ey, ra * 0.78, ra * 0.78); M.farbe(TB.misch(iris, "#fff4b0", 0.35), 0.6); cr.fill()
        sw = 0.0045 * (mm.get("schlitz", 1.0))
        M.ell(ex + 0.002, ey, sw, ra * 0.8); M.farbe("#1b1416", roh=True); cr.fill()
        M.ell(ex - ra * 0.35, ey + ra * 0.4, ra * 0.22, ra * 0.22); cr.set_source_rgba(1, 1, 1, 0.9); cr.fill()
    else:
        M.ell(ex, ey, ra * 0.35, ra * 0.35); M.farbe("#6d6c66", roh=True); cr.fill()
    if lid > 0.02:                                          # Lid von oben (Koerperfarbe)
        cr.save(); M.ell(ex, ey, ra, ra); cr.clip()
        yl = ey + ra - 2 * ra * lid
        cr.rectangle(ex - ra * 1.2, yl, ra * 2.4, ra * 2.4); M.farbe(F["grund"]); cr.fill(); cr.restore()
        M.linie([(ex - ra * 0.95, yl), (ex + ra * 0.95, yl)], 5)


def _kopf_seite(M, z, t, F, mm, maul, zunge, grau):
    cr = M.cr
    ma = math.radians(48) * klemm(maul)
    hinge = (0.012, -0.004)
    # Zunge (hinter dem Kiefer zuerst? Nein - kommt aus der Kerbe vorn heraus, ueber dem Unterkiefer gezeichnet)
    # Unterkiefer
    cr.save(); cr.translate(*hinge); cr.rotate(-ma); cr.translate(-hinge[0], -hinge[1])
    unter = TB.catmull([(-0.02, -0.006), (0.06, -0.004), (0.14, -0.004), (0.152, -0.010), (0.13, -0.024), (0.07, -0.036),
                        (0.01, -0.034), (-0.025, -0.022)], 6)
    M.pfad(unter); M.fuell(F["bauch"], 6)
    if maul > 0.12:
        M.pfad([(0.0, -0.006), (0.14, -0.006), (0.13, -0.013), (0.0, -0.016)]); M.farbe(F["innen"]); cr.fill()
    cr.restore()
    lower_tip = add(hinge, rot((0.14 - hinge[0], -0.006 - hinge[1]), -ma))
    if maul > 0.12:                                         # Rachen zwischen den Kiefern
        M.pfad([hinge, (0.14, -0.004), lower_tip]); M.fuell(F["innen"], 0)
    # Zunge
    if zunge > 0.02:
        base = lerp((0.15, -0.006), (lower_tip[0] - 0.01, (lower_tip[1] - 0.006) / 2), 0.5 if maul > 0.2 else 0.0)
        lz = 0.085 * zunge
        wig = 0.18 * math.sin(t * 31)
        a = base
        b = add(a, rot((lz * 0.6, 0), wig * 0.5))
        c = add(b, rot((lz * 0.4, 0), wig))
        M.linie([a, b, c], 5.5, F["zunge"], roh=False)
        for sg in (1, -1):
            M.linie([c, add(c, rot((0.022 * zunge, 0.0), wig + sg * 0.45))], 4.5, F["zunge"], roh=False)
    # Oberkopf
    cr.save(); cr.translate(*hinge); cr.rotate(ma * 0.25); cr.translate(-hinge[0], -hinge[1])
    oben = TB.catmull([(-0.03, 0.012), (-0.01, 0.040), (0.05, 0.056), (0.11, 0.046), (0.152, 0.024), (0.165, 0.006),
                       (0.158, -0.006), (0.10, -0.006), (0.03, -0.008), (-0.025, -0.006)], 6)
    M.pfad(oben)
    M.fuell_verlauf(M.verlauf(0, 0.05, 0, -0.01, (0, TB.misch(F["grund"], "#fff2cf", 0.2)), (1, F["dunkel"])), 7)
    # Kopfmuster: dunkler Streifen hinter dem Auge, Schuppenplatten
    M.pfad(TB.catmull([(0.02, 0.030), (-0.005, 0.040), (-0.024, 0.026), (-0.02, 0.010), (0.005, 0.014)], 5))
    M.farbe(F["streif"], 0.9); cr.fill()                  # schwarzer Nackenfleck
    M.pfad(TB.catmull([(0.15, -0.002), (0.10, -0.001), (0.03, -0.002), (-0.02, -0.001), (-0.02, -0.006), (0.15, -0.006)], 4))
    M.farbe(F["bauch"]); cr.fill()                        # gelbe Lippenschuppen
    M.linie([(0.02, 0.038), (0.06, 0.044)], 3, F["dunkel"], 0.6, roh=False)
    M.linie([(0.09, 0.040), (0.13, 0.030)], 3, F["dunkel"], 0.6, roh=False)
    M.ell(0.148, 0.012, 0.005, 0.0035, 0.4); M.farbe("#2a2024", roh=True); cr.fill()      # Nasenloch
    if maul > 0.25:                                        # Giftzaehne
        for x in (0.128, 0.112):
            M.pfad([(x - 0.004, -0.005), (x + 0.004, -0.005), (x + 0.001, -0.005 - 0.022 * maul)]); M.fuell(F["zahn"], 2.5)
    else:
        M.linie([(0.0, -0.006), (0.155, -0.004)], 4)        # Maullinie
    _auge_seite(M, 0.086, 0.027, F, mm, mm["_blinz"])
    b = mm["braue"]                                         # Ueberaugenschild (Braue)
    M.linie([(0.056, 0.062 - b * 0.5), (0.084, 0.067 + b * 0.2), (0.116, 0.060 + b * 1.4)], 7, glatt=True)   # Braue (Tinte) ueber dem grossen Auge
    cr.restore()
    # Blut am Maul
    mb = float(z.get("maul_blut", 0.0))
    if mb > 0.02:
        mund = add(hinge, rot((0.13 - hinge[0], -0.008 - hinge[1]), ma * 0.25))
        M.ell(mund[0], mund[1] - 0.004, 0.022 * mb, 0.009 * mb); M.farbe(BLUT, 0.9, roh=True); cr.fill()
        M.linie([(0.09, -0.004), (0.13, -0.006)], 5 * mb, BLUT, 0.9)
        for k in range(3):                                  # Tropfen fallen
            ph = (t * 0.9 + k * 0.33) % 1.0
            x = 0.105 + k * 0.016
            yy = -0.012 - ph * 0.10
            M.ell(x, yy, 0.0045, 0.0065); M.farbe(BLUT, mb * (1 - ph * 0.6), roh=True); cr.fill()
    return dict(maul=(0.15, -0.006), auge=(0.088, 0.02), zunge=(0.15 + 0.085 * zunge, -0.006))


def _kopf_oben(M, z, t, F, mm, zunge, grau):
    cr = M.cr
    if zunge > 0.02:
        lz = 0.085 * zunge
        wig = 0.2 * math.sin(t * 31)
        a = (0.15, 0.0); b = add(a, rot((lz * 0.6, 0), wig * 0.5)); c = add(b, rot((lz * 0.4, 0), wig))
        M.linie([a, b, c], 5.5, F["zunge"], roh=False)
        for sg in (1, -1):
            M.linie([c, add(c, rot((0.022 * zunge, 0.0), wig + sg * 0.45))], 4.5, F["zunge"], roh=False)
    form = TB.catmull([(-0.03, 0.0), (-0.01, 0.034), (0.05, 0.05), (0.12, 0.034), (0.158, 0.012), (0.158, -0.012),
                       (0.12, -0.034), (0.05, -0.05), (-0.01, -0.034)], 6)
    M.pfad(form)
    M.fuell_verlauf(M.verlauf(0, 0.05, 0, -0.05, (0, F["grund"]), (0.5, TB.misch(F["grund"], "#fff2cf", 0.25)), (1, F["grund"])), 7)
    M.pfad(TB.catmull([(0.10, 0.0), (0.05, 0.022), (-0.01, 0.018), (-0.01, -0.018), (0.05, -0.022)], 5))
    M.farbe(F["raute"], 0.8); cr.fill()
    for sg in (1, -1):
        _auge_seite(M, 0.082, sg * 0.036, F, mm, mm["_blinz"], gr=0.75)
        M.ell(0.145, sg * 0.008, 0.004, 0.003); M.farbe("#2a2024", roh=True); cr.fill()
    return dict(maul=(0.158, 0.0), auge=(0.085, 0.036), zunge=(0.15 + 0.085 * zunge, 0.0))


def _wunden(M, pts, rad, nor, z, t, sichtbar, meta, schnitt_idx):
    cr = M.cr
    n = len(pts)
    kr = float(z.get("kratzer", 0.0))
    if kr > 0.02:
        i = int(klemm(float(z.get("kratzer_s", 0.42))) * (n - 1))
        if sichtbar(i):
            q, nn, r = pts[i][:2], nor[i], rad[i]
            tg = (nn[1], -nn[0])
            a = add(q, (-nn[0] * r * 0.6 + tg[0] * 0.012, -nn[1] * r * 0.6 + tg[1] * 0.012))
            b = add(q, (nn[0] * r * 0.4 - tg[0] * 0.012, nn[1] * r * 0.4 - tg[1] * 0.012))
            M.linie([a, b], 15 * kr, BLUT_D, 0.95)
            M.linie([a, b], 7 * kr, "#e0344e", 0.95)
            unten = add(q, (nn[0] * r, nn[1] * r)) if nn[1] < 0 else add(q, (-nn[0] * r, -nn[1] * r))
            unten = (q[0], min(q[1] - r * 0.9, unten[1]))
            for k in range(2):                               # Tropfen: haengt, loest sich, faellt
                ph = (t * 0.7 + k * 0.5) % 1.0
                gr = 0.006 + 0.004 * klemm(ph * 3)
                yy = unten[1] - (0 if ph < 0.35 else (ph - 0.35) ** 2 * 0.9)
                M.cr.move_to(unten[0] + k * 0.006, yy + gr * 1.8)
                M.cr.curve_to(unten[0] + k * 0.006 + gr, yy, unten[0] + k * 0.006 + gr, yy - gr, unten[0] + k * 0.006, yy - gr)
                M.cr.curve_to(unten[0] + k * 0.006 - gr, yy - gr, unten[0] + k * 0.006 - gr, yy, unten[0] + k * 0.006, yy + gr * 1.8)
                M.cr.close_path(); M.fuell(BLUT, 2.5, a=kr * (1 - max(0, ph - 0.7) * 3), roh=True)
            meta["kratzer"] = M.P(q)
    sn = float(z.get("schnitte", 0.0))
    out = []
    if sn > 0.02:
        for i, kante_y in schnitt_idx:
            if not sichtbar(i):
                continue
            q, r = pts[i][:2], rad[i]
            nn = nor[i]
            a = add(q, (-nn[0] * r * 0.95, -nn[1] * r * 0.95)); b = add(q, (nn[0] * r * 0.95, nn[1] * r * 0.95))
            M.linie([a, b], 16 * sn, BLUT_D, 0.95)                       # klaffender Schnitt quer ueber den Koerper, genau an der Zahnkante
            M.linie([a, b], 7 * sn, "#e3405a", 0.95)
            for k, dx in enumerate((-0.4, 0.15, 0.55)):                 # Blut laeuft vom Schnitt herab
                x = q[0] + dx * r
                ln = (0.025 + 0.02 * k) * sn
                M.linie([(x, kante_y - 0.006), (x, kante_y - 0.006 - ln)], 5 * sn, BLUT, 0.85)
                ph = (t * 0.55 + k * 0.37 + i * 0.13) % 1.0
                M.ell(x, kante_y - 0.012 - ln - ph * 0.06 * sn, 0.0055, 0.007); M.farbe(BLUT, 0.85 * sn * (1 - ph), roh=True); cr.fill()
            out.append(M.P(q))
    meta["schnitte"] = out


def _schnitt_stellen(pts, z):
    """Wo eine vordere Windung die Klingenkanten kreuzt (fuer Schnittlinien)."""
    import requisiten_tiere as RQ
    sz = z.get("saege") or {}
    out = []
    for i in range(1, len(pts)):
        if len(pts[i]) < 4 or pts[i][3] < 0.5 or pts[i][2] <= 0.15:
            continue
        for k in ((1,) if sz.get("zaehne_oben") else (0, 1)):   # nur die Zahnkante schneidet
            ya = RQ.klinge_kanten(pts[i - 1][0], sz)[k]
            yb = RQ.klinge_kanten(pts[i][0], sz)[k]
            if (pts[i - 1][1] - ya) * (pts[i][1] - yb) <= 0:
                out.append((i, yb))
    return out


def zeichne_schlange(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    akt = z.get("aktion", "gleiten")
    L = float(z.get("laenge_m", LAENGE))
    u = float(z.get("u", 0.0 if akt in ("gleiten",) else 1.0))
    mimik = z.get("mimik") or {"gleiten": "ruhig", "aufrichten": "misstrauisch", "zischen": "wuetend", "beissen": "wuetend",
                               "wickeln": "wuetend", "zudruecken": "wuetend", "erschlafft": "leblos"}.get(akt, "ruhig")
    mm = dict(MIMIK[mimik])
    mm["_blinz"] = mimik not in ("schmerz", "leblos", "wuetend") and TB.blinzelt(t, 11, abstand=3.8, dauer=0.12)
    mm["_maul"] = {"zischen": 0.75, "beissen": 0.0, "zudruecken": 0.25, "erschlafft": 0.15}.get(akt, 0.0)
    zuengeln = max(0.0, math.sin(t * 7.0)) ** 0.5 if mimik not in ("leblos", "schmerz") else 0.0
    mm["_zunge"] = {"zischen": 0.9 + 0.1 * math.sin(t * 20), "erschlafft": 0.35, "beissen": 0.0}.get(akt, zuengeln)
    if mimik == "schmerz":
        mm["_maul"] = max(mm["_maul"], 0.3)
    eng = float(z.get("eng", 0.0))
    schnitt_std = 0.0
    if akt == "gleiten":
        pts = pfad_gleiten(u, float(z.get("welle", 0.10)), float(z.get("wellenlaenge", 0.55)), z.get("y"),
                           float(z.get("kopf_x", 0.65)), L)
    elif akt == "aufrichten":
        a = neu_verteilen(pfad_gleiten(0.0, 0.05, 0.55, None, 0.55, L), 200)
        b = neu_verteilen(pfad_aufrecht(float(z.get("x", 0.0)), 0.0, t, L), 200)
        w = weich(u)
        pts = [lerp(p, q, w) for p, q in zip(a, b)]
    elif akt == "zischen":
        pts = pfad_aufrecht(float(z.get("x", 0.0)), 1.0, t, L)
    elif akt == "beissen":
        pts = pfad_biss(u, tuple(z.get("ziel", (0.62, 0.52))), float(z.get("x", 0.0)), t, L)
        mm["_maul"] = (weich(klemm(u / 0.3)) if u < 0.42 else 1.0 - 0.6 * weich(klemm((u - 0.42) / 0.12))) if z.get("maul") is None else mm["_maul"]
    elif akt in ("wickeln", "zudruecken", "erschlafft"):
        if akt == "zudruecken":
            eng = max(eng, 0.85 + 0.15 * math.sin(t * 5.5))
            schnitt_std = 1.0
        if akt == "erschlafft":
            schnitt_std = 1.0
        pts, L = wickel_pfad(z.get("saege"), u, float(z.get("windungen", 3.5)), z.get("x_start"), eng,
                             schlaff=1.0 if akt == "erschlafft" else 0.0, L=L, t=t)
    elif akt == "pfad":
        pts = list(z["pfad"])
    else:
        raise ValueError("Schlange: unbekannte aktion " + str(akt))
    z.setdefault("schnitte", schnitt_std)
    n = max(30, int(_laenge([p[:2] for p in pts]) / SCHRITT))
    pts = neu_verteilen(pts, n)
    pts = [p if len(p) >= 4 else (p[0], p[1], p[2] if len(p) > 2 else 0.0, 0.0) for p in pts]
    zit = float(z.get("zittern", 0.0)) + (0.6 if mimik == "schmerz" else 0.0)
    if zit:
        pts = [(p[0] + 0.0025 * zit * math.sin(t * 61 + i * 0.7), p[1] + 0.0025 * zit * math.cos(t * 53 + i * 0.5)) + tuple(p[2:])
               for i, p in enumerate(pts)]
    Lg = _laenge([p[:2] for p in pts])
    rad = [radius(i / (n - 1), Lg) for i in range(n)]
    nor = _normalen(pts)
    F, grau = _farben(z)

    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    sp = bool(z.get("spiegel", False))
    M = TB.Mal(cr, float(z.get("groesse", 1.0)), z.get("licht", "tag"), sp)
    ebene = z.get("ebene", "alle")
    if z.get("schatten", akt in ("gleiten", "aufrichten", "zischen", "beissen")) and ebene != "hinten":
        xs = [p[0] for p in pts if p[1] < 0.09]
        if xs:
            TB.boden_schatten(M, (min(xs) + max(xs)) / 2, (max(xs) - min(xs)) / 2 + 0.06, a=0.2)
    le = float(z.get("leuchten", 0.0))
    laeufe = _segmente(pts, rad, ebene)
    if le > 0.02:
        for _, idx in laeufe:
            for k, (wd, a) in enumerate(((0.16, 0.18), (0.10, 0.3), (0.06, 0.5))):
                cr.move_to(*pts[idx[0]][:2])
                for i in idx:
                    cr.line_to(*pts[i + 1][:2])
                cr.set_source_rgba(1.0, 0.22, 0.12, a * le); cr.set_line_width(wd + 2 * R_MAX * 0.6); cr.stroke()
    for _, idx in laeufe:
        _lauf_zeichnen(M, pts, rad, nor, idx, F, z, t, {})
    if le > 0.02:                                     # rote Kontur obenauf
        for _, idx in laeufe:
            for i in idx:
                r = (rad[i] + rad[i + 1]) / 2
                for sg in (1, -1):
                    a = add(pts[i][:2], (nor[i][0] * r * sg, nor[i][1] * r * sg))
                    b = add(pts[i + 1][:2], (nor[i + 1][0] * r * sg, nor[i + 1][1] * r * sg))
                    cr.move_to(*a); cr.line_to(*b); cr.set_source_rgba(1.0, 0.25, 0.15, 0.9 * le); cr.set_line_width(M.px(7)); cr.stroke()
    gezeigt = set()
    for _, idx in laeufe:
        gezeigt.update(idx)
    meta = {}

    def sichtbar(i):
        return i in gezeigt or (i - 1) in gezeigt
    _wunden(M, pts, rad, nor, z, t, sichtbar, meta, _schnitt_stellen(pts, z) if (akt in ("wickeln", "zudruecken", "erschlafft") or (akt == "pfad" and z.get("saege"))) else [])
    if ebene != "hinten" and pts[0][2] >= 0:
        _kopf(M, pts, z, t, F, mm, meta, grau)
    else:
        meta["kopf_kasten"] = TB.kasten_px(M, [add(pts[0][:2], (-0.05, 0.06)), add(pts[0][:2], (0.2, -0.07))])
    meta["schwanz"] = M.P(pts[-1][:2])
    meta["mittellinie"] = [M.P(p[:2]) for p in pts[::10]]
    M.fertig()
    TB.koernung(tmp, 0.04)
    sf = TB.neue_flaeche(surface)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur="schlange", aktion=akt, mimik=mimik, ebene=ebene, t=round(t, 3), datei=str(ziel_png) if ziel_png else None,
                groesse=[TB.B, TB.H], fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M * float(z.get("groesse", 1.0)), 2),
                spiegel=sp, laenge_m=round(Lg, 3))
    return meta
