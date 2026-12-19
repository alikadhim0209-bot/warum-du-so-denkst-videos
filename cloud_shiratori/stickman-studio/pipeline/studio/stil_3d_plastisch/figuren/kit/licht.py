"""Sonnen-Schattierung fuer die abgenommenen Figuren (Ali 02.12.2026: "Schattierung der Gesichter immer ein bisschen
anders, je nach Sonne"). Aendert NICHT Kopfform, Kopfstrich, Augen, Kleidung – nur das Licht darauf.

Benutzung:
    from kit import figur as F, licht as LI
    L = LI.LAGEN["tief_links"]                      # oder LI.Licht(azimut=-70, hoehe=18, ...) / LI.aus_sonne(vektor_kamera)
    LI.zeichne(figur, cr, pose, L)                  # statt figur.zeichne(cr, pose)
    LI.schatten_vektor(L)                           # passender Vektor fuer figur.schatten(cr, pose, vektor)

Licht-Angaben (immer aus Sicht der Kamera):
    azimut  0 = Sonne hinter der Kamera (Gesicht voll im Licht), +90 = von rechts, -90 = von links, 180 = Gegenlicht
    hoehe   Sonnenhoehe in Grad (65 = Mittag, 15 = tiefe Sonne, < 0 = Sonne weg: Daemmerung/Nacht)
    sonne   Farbe der Lichtseite, schatten = Farbe der Schattenseite (multipliziert), rand = Farbe des Randlichts
Was wandert: Lichtseite/Schattenseite (Kopf und Rumpf), Schattenband unter Haar/Muetze (Hoehe und Schraege),
Randlicht (Seite und Staerke), Glanzpunkt, Stirn-"Blase", Kopfschatten auf der Brust, Hautton, Rueckstrahlung vom Boden.
"""
import math
from dataclasses import dataclass, replace
import cairo
import numpy as np
from scipy import ndimage

from . import figur as F
from . import glanz_plus as GP          # GLANZ-SCHALTER (Probe 14.12.)

AUS = (150, 230)                 # Ausschnitt der Kopfbilder im Figurenraum
KW, KH = 480, 420
# HAUT_TON="r,g,b" (0..1) ueberschreibt die Hautfarbe (Ali 15.12.: natuerlicheres Weiss); ohne Variable unveraendert
HAUT = np.array([float(x) for x in __import__("os").environ.get("HAUT_TON", "0.990,0.972,0.972").split(",")])


@dataclass(frozen=True)
class Licht:
    name: str = "mittag"
    azimut: float = 28.0
    hoehe: float = 62.0
    sonne: tuple = (1.0, 0.995, 0.985)
    schatten: tuple = (0.845, 0.865, 0.975)
    rand: tuple = (1.0, 1.0, 1.0)
    rand_staerke: float = 0.55
    glanz: float = 0.55          # Stirn-Blase und Glanzpunkt
    boden: tuple = (0.955, 0.925, 0.972)     # Rueckstrahlung am Kinn
    band: float = 1.0            # Schattenband unter Haar/Muetze (0 = keins)
    kontrast: float = 1.0        # wie weit die Schattenseite greift

    def mit(self, **kw):
        return replace(self, **kw)

    # Richtung zum Licht im Bildraum: x rechts, y oben, z zur Kamera
    @property
    def vektor(self):
        a, h = math.radians(self.azimut), math.radians(max(self.hoehe, 2))
        return (math.sin(a) * math.cos(h), math.sin(h), math.cos(a) * math.cos(h))

    @property
    def gegen(self):             # 0 = von vorn, 1 = volles Gegenlicht
        return min(1.0, max(0.0, (-math.cos(math.radians(self.azimut)) + 0.15) / 0.75))


LAGEN = {
    "mittag": Licht(),
    "nachmittag": Licht("nachmittag", azimut=48, hoehe=42, sonne=(1.0, 0.975, 0.93), schatten=(0.80, 0.80, 0.96),
                        rand=(1.0, 0.98, 0.9), boden=(1.0, 0.94, 0.86)),
    "tief_links": Licht("tief_links", azimut=-72, hoehe=14, sonne=(1.0, 0.90, 0.70), schatten=(0.70, 0.60, 0.80),
                        rand=(1.0, 0.86, 0.50), rand_staerke=0.8, glanz=0.4, boden=(1.0, 0.86, 0.70), kontrast=1.15),
    "tief_rechts": Licht("tief_rechts", azimut=72, hoehe=14, sonne=(1.0, 0.90, 0.70), schatten=(0.70, 0.60, 0.80),
                         rand=(1.0, 0.86, 0.50), rand_staerke=0.8, glanz=0.4, boden=(1.0, 0.86, 0.70), kontrast=1.15),
    "gegenlicht": Licht("gegenlicht", azimut=160, hoehe=12, sonne=(1.0, 0.88, 0.62), schatten=(0.66, 0.58, 0.76),
                        rand=(1.0, 0.84, 0.45), rand_staerke=1.0, glanz=0.0, boden=(1.0, 0.84, 0.68), band=0.0),
    "daemmerung": Licht("daemmerung", azimut=-115, hoehe=4, sonne=(0.93, 0.74, 0.78), schatten=(0.50, 0.47, 0.72),
                        rand=(1.0, 0.66, 0.56), rand_staerke=0.75, glanz=0.15, boden=(0.86, 0.80, 1.0), band=0.35),
    "nacht": Licht("nacht", azimut=55, hoehe=38, sonne=(0.56, 0.66, 0.98), schatten=(0.27, 0.31, 0.60),
                   rand=(0.72, 0.84, 1.0), rand_staerke=0.6, glanz=0.2, boden=(0.80, 0.86, 1.0), band=0.8),
    "abend_hell": Licht("abend_hell", azimut=-65, hoehe=16, sonne=(1.0, 0.94, 0.80), schatten=(0.86, 0.76, 0.86),
                        rand=(1.0, 0.86, 0.52), rand_staerke=0.85, glanz=0.4, boden=(1.0, 0.90, 0.78)),
    "tag_hell": Licht("tag_hell", azimut=-55, hoehe=38, sonne=(1.0, 0.985, 0.95), schatten=(0.86, 0.86, 0.975),
                      rand=(1.0, 0.98, 0.9), rand_staerke=0.7, boden=(1.0, 0.95, 0.88)),
    "nacht_flucht": Licht("nacht_flucht", azimut=-138, hoehe=40, sonne=(0.80, 0.83, 0.98), schatten=(0.70, 0.74, 0.95),
                          rand=(1.0, 0.88, 0.55), rand_staerke=0.75, glanz=0.0, boden=(0.86, 0.90, 1.0), band=0.0),
    "nacht_scheinwerfer": Licht("nacht_scheinwerfer", azimut=-125, hoehe=30, sonne=(0.62, 0.68, 0.96), schatten=(0.26, 0.29, 0.58),
                                rand=(1.0, 0.95, 0.72), rand_staerke=1.0, glanz=0.0, boden=(0.78, 0.84, 1.0), band=0.3),
}


def aus_sonne(v_kamera, basis="mittag", **kw):
    """Licht aus der 3D-Sonnenrichtung im Kameraraum (x rechts, y oben, z zur Kamera; Vektor ZUR Sonne)."""
    x, y, z = v_kamera
    n = math.sqrt(x * x + y * y + z * z) or 1.0
    az = math.degrees(math.atan2(x, z)); ho = math.degrees(math.asin(max(-1, min(1, y / n))))
    return LAGEN[basis].mit(azimut=az, hoehe=ho, **kw)


def schatten_vektor(L, laenge=None):
    """Vektor fuer Figur.schatten(): wohin der Schlagschatten am Boden faellt (in Figurenhoehen, flach gesehen)."""
    a = math.radians(L.azimut); h = math.radians(max(L.hoehe, 8))
    lg = laenge if laenge is not None else min(2.6, 1.0 / math.tan(h))
    return (-math.sin(a) * lg, -0.32 * math.cos(a) * lg if abs(math.cos(a)) > 0.1 else -0.05)


# ------------------------------------------------------------------ Kopf: Lichtfeld (multipliziert) + Glanz (addiert)
def _stufe(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


_KOPF_GEOM = {}


def _kopf_geom():
    if not _KOPF_GEOM:
        al = np.zeros((KH, KW), np.float32)
        s = cairo.ImageSurface(cairo.FORMAT_A8, KW, KH); c = cairo.Context(s)
        c.translate(-AUS[0], -AUS[1]); F.kopfpfad(c); c.fill()
        buf = np.ndarray((KH, s.get_stride()), np.uint8, s.get_data())[:, :KW]
        al = buf.astype(np.float32) / 255
        yy, xx = np.mgrid[0:KH, 0:KW].astype(np.float32)
        cx, cy = F.KOPF_M[0] - AUS[0], F.KOPF_M[1] - AUS[1]
        u = (xx - cx) / 199.0; v = (yy - cy) / 193.0
        nz = np.sqrt(np.clip(1 - u * u - v * v, 0, 1))
        _KOPF_GEOM.update(al=al, d=ndimage.distance_transform_edt(al > 0.5).astype(np.float32), u=u, v=v, nz=nz, xx=xx, yy=yy, cx=cx, cy=cy)
    return _KOPF_GEOM


def kopf_feld(L):
    """Liefert (feld RGB 0..1 zum Multiplizieren, glanz RGB zum Addieren) im Kopfbild-Ausschnitt 480x420."""
    g = _kopf_geom(); u, v, nz, d = g["u"], g["v"], g["nz"], g["d"]
    lx, ly, lz = L.vektor
    # Formschatten: Kugel mit abgeflachtem Gesicht; senkrechter Anteil nur schwach (Stil: Kinn bleibt hell)
    n = np.stack([u * 0.9, -v * 0.9, nz + 0.30]); n /= np.linalg.norm(n, axis=0) + 1e-6
    hv = np.array([lx, ly * 0.22, lz]); hv /= np.linalg.norm(hv)
    lam = n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]
    kante = 0.10 + 0.16 * (L.kontrast - 1)
    form = _stufe(lam, kante - 0.07, kante + 0.07)                 # 1 = im Licht
    # Schattenband unter Haar/Muetze: tiefer bei hoher Sonne, schraeg weg von der Sonne
    vorn = max(0.0, min(1.0, (math.cos(math.radians(L.azimut)) + 0.35) / 0.9))
    hoch = max(0.0, min(1.0, (L.hoehe - 8) / 55.0))
    yb = 150 + 80 * hoch                                            # Unterkante (Mittag ~ 227 wie abgenommen)
    neig = -0.16 * math.sin(math.radians(L.azimut)) * (0.35 + 0.65 * hoch)
    kante_y = yb + neig * (g["xx"] - g["cx"]) + 5 * (u * u)
    # keiner01 (12.12.): Band weich verlaufend statt harter Kante (QA v1 A1 "Visier"), schwaecher
    band = (1 - _stufe(g["yy"], kante_y - 34, kante_y + 26)) * L.band * vorn * (0.45 + 0.55 * hoch) * 0.55
    S = 1 - form * (1 - band)
    # weicher Randschatten auf der sonnenabgewandten Seite
    hx = math.sin(math.radians(L.azimut)); hx = hx if abs(hx) > 0.25 else 0.45
    ab = np.clip(-(u * hx) * 1.3, 0, 1)
    S = np.maximum(S, 0.8 * np.exp(-np.maximum(d - 12, 0) / 20.0) * ab * (1 - 0.5 * L.gegen))
    so, sc = np.array(L.sonne), np.array(L.schatten)
    feld = so[None, None] * (1 - S[..., None]) + sc[None, None] * S[..., None]
    # Rueckstrahlung vom Boden am Kinn
    kinn = _stufe(v, 0.30, 0.95)[..., None]
    feld = feld * (1 - kinn * 0.85) + feld * np.array(L.boden)[None, None] * kinn * 0.85
    # Stirn-Blase (weiche Aufhellung), wandert zur Sonne
    bx = g["cx"] - 30 + 70 * math.sin(math.radians(L.azimut)) * (1 - L.gegen); by = 70
    bl = np.exp(-(((g["xx"] - bx) / 120.0) ** 2 + ((g["yy"] - by) / 46.0) ** 2))[..., None]
    feld = feld + (np.clip(so * 1.02, 0, 1)[None, None] - feld) * bl * L.glanz
    # Randlicht (innen am Strich) auf der Sonnenseite; im Gegenlicht ringsum, zur Sonne staerker
    ring = _stufe(d, 13, 19) * (1 - _stufe(d, 24 + 4 * L.gegen, 34 + 8 * L.gegen))
    rx, ry = hx, 0.35 + 0.4 * hoch
    q = math.hypot(rx, ry); rx, ry = rx / q, ry / q
    seite = np.clip(u * rx - v * ry * 0.6, 0, 1) ** 1.6
    seite = seite * (1 - L.gegen) + (0.35 + 0.65 * np.clip(u * math.copysign(1, hx) * 0.8 - v * 0.5 + 0.3, 0, 1)) * L.gegen
    mitte = _stufe(v, -0.85, -0.2) * (1 - _stufe(v, 0.45, 0.95))            # Glanzstrich laeuft oben und unten aus
    rim = ring * seite * (mitte * (1 - L.gegen) + L.gegen) * L.rand_staerke
    # Glanzpunkt
    px = g["cx"] + 118 * math.sin(math.radians(L.azimut)) * (1 - 0.4 * L.gegen); py = g["cy"] - 118 - 20 * hoch
    gp = np.exp(-(((g["xx"] - px) / 26.0) ** 2 + ((g["yy"] - py) / 12.0) ** 2)) * L.glanz * 0.9 * (1 - L.gegen)
    glanz = (rim + gp)[..., None] * np.array(L.rand)[None, None]
    P = GP.P()
    if P:                                                           # ---- GLANZ-SCHALTER: Kopf "glasig"
        tag = 1 - L.gegen
        # weicher Randschatten ringsum (Kugel), zur Schattenseite staerker -> Weiss bekommt Kontrast, Mitte bleibt hell
        rs = np.exp(-np.maximum(d - 9, 0) / 34.0) * (0.55 + 0.45 * np.clip(0.5 - u * hx * 0.9, 0, 1))
        feld = feld * (1 - (rs * P.randschatten)[..., None] * (1 - np.array(P.rs_ton))[None, None])
        innen = _stufe(d, 12, 20)                                   # nie auf dem Kopfstrich
        augen = 1 - _stufe(g["yy"], 92, 122)                        # nichts Grosses ueber Brauen/Augen/Mund
        # staerkere Stirn-Blase
        feld = feld + (1.0 - feld) * bl * min(1.0, L.glanz * (P.blase - 1)) * augen[..., None] * 0.6
        # Glasfenster oben: weiche Flaeche mit klarer Unterkante
        fx = g["cx"] - 18 + 62 * math.sin(math.radians(L.azimut)) * tag
        e = ((g["xx"] - fx) / 150.0) ** 2 + ((g["yy"] - 60 + 0.00045 * (g["xx"] - fx) ** 2) / 50.0) ** 2
        fen = (1 - _stufe(e, 0.50, 1.0)) * (0.55 + 0.45 * (1 - _stufe(g["yy"], 20, 100))) * innen * augen * P.fenster * tag
        # Randlicht: heller, plus breiter weicher zweiter Streifen, Reflex gegenueber, Kinnlinie
        rs_ = max(L.rand_staerke * P.rand, P.rand_min)
        rim2 = ring * seite * (mitte * tag + L.gegen) * rs_
        breit = _stufe(d, 20, 30) * (1 - _stufe(d, 40, 64)) * np.clip(u * rx - v * ry * 0.6, 0, 1) ** 1.2 * mitte * P.rand2 * tag
        gegen_ = _stufe(d, 13, 18) * (1 - _stufe(d, 21, 27)) * np.clip(-u * math.copysign(1, hx) - 0.55, 0, 1) * 2.2 \
            * _stufe(v, -0.1, 0.25) * (1 - _stufe(v, 0.55, 0.8)) * P.gegenrand
        kinn_ = _stufe(d, 12, 16) * (1 - _stufe(d, 19, 24)) * _stufe(v, 0.72, 0.9) * (1 - np.clip(np.abs(u + 0.12 * hx) / 0.42, 0, 1) ** 2) * P.kinn
        # Glanzpunkt: groesser, klare Kante
        e2 = ((g["xx"] - px) / (30.0 * P.punkt_gr)) ** 2 + ((g["yy"] - py) / (13.0 * P.punkt_gr)) ** 2
        gp2 = (1 - _stufe(e2, 0.55, 1.0)) * P.punkt * tag * (L.glanz > 0.05)
        farbe = np.array(L.rand) * (1 - P.weiss) + P.weiss
        glanz = np.maximum.reduce([rim2, gp2, fen + breit, gegen_, kinn_])[..., None] * farbe[None, None]
    return np.clip(feld, 0, 1.0), np.clip(glanz, 0, 1)


_HALTEN = []


def _np_zu_surface(rgb, alpha=None):
    h, w = rgb.shape[:2]
    a = np.ones((h, w), np.float32) if alpha is None else alpha
    buf = np.zeros((h, w, 4), np.uint8)
    buf[..., 2] = np.clip(rgb[..., 0] * a * 255, 0, 255); buf[..., 1] = np.clip(rgb[..., 1] * a * 255, 0, 255)
    buf[..., 0] = np.clip(rgb[..., 2] * a * 255, 0, 255); buf[..., 3] = np.clip(a * 255, 0, 255)
    s = cairo.ImageSurface.create_for_data(memoryview(buf), cairo.FORMAT_ARGB32, w, h, w * 4)
    _HALTEN.append(buf)
    return s


_FLACH = {}
_FELD = {}


def _flachkopf(name):
    """Kopfbild ohne eingebackenes Licht: einheitliche Haut + die ORIGINAL-Augen/Brauen (Pixel) bei 'neutral'."""
    if name not in _FLACH:
        orig = F._kopfbild_original(name)
        o = np.ndarray((KH, orig.get_stride() // 4, 4), np.uint8, orig.get_data())[:, :KW].astype(np.float32) / 255
        a = o[..., 3]
        rgb = np.zeros((KH, KW, 3), np.float32); rgb[:] = HAUT
        if name == "neutral":
            un = np.where(a[..., None] > 0.01, o[..., 2::-1] / np.maximum(a[..., None], 0.01), 1.0)
            dunkel = un.max(axis=2)
            reg = np.zeros((KH, KW), bool); reg[122:238, 106:334] = True
            t = np.clip((0.80 - dunkel) / 0.42, 0, 1) * reg
            t = t[..., None]
            rgb = rgb * (1 - t) + np.array(F.AUGE)[None, None] * t
        _FLACH[name] = _np_zu_surface(rgb, a)
    return _FLACH[name]


def _feld_surfaces(L):
    key = (L.azimut, L.hoehe, L.sonne, L.schatten, L.rand, L.rand_staerke, L.glanz, L.boden, L.band, L.kontrast, GP.STUFE)
    if key not in _FELD:
        if len(_FELD) > 64:
            _FELD.clear()
        f, g = kopf_feld(L)
        _FELD[key] = (_np_zu_surface(f), _np_zu_surface(g))
    return _FELD[key]


if not hasattr(F, "_kopfbild_original"):
    F._kopfbild_original = F._kopfbild


def _mitte_licht(L):
    so, sc = np.array(L.sonne), np.array(L.schatten)
    k = 0.62 * (1 - L.gegen) + 0.12 * L.gegen
    return so * k + sc * (1 - k)


def _lichtbild(fig, cr_l, cr_g, r, p, L, cr_h=None):
    """Zeichnet Lichtfeld (cr_l, multipliziert) und Glanz (cr_g, addiert) deckungsgleich zur Figur."""
    so, sc = np.array(L.sonne), np.array(L.schatten)
    mi = _mitte_licht(L)
    cr_l.set_source_rgb(*mi); cr_l.paint()
    az = math.radians(L.azimut); sx = math.sin(az)
    if p.get("spiegel"):
        sx = -sx
    hinten = p.get("ansicht") == "hinten"
    # ---- Rumpf
    for c in (cr_l, cr_g):
        c.save(); c.transform(r["m"]); c.transform(r["mt"])
    F.pfad(cr_l, F.RUMPF); cr_l.clip()
    x0, x1 = 246.0, 540.0
    gr = cairo.LinearGradient(x0, 0, x1, 0)
    geg = L.gegen
    tief = 0.30 + 0.22 * abs(sx) * L.kontrast
    lit = so * (1 - 0.75 * geg) + sc * 0.75 * geg
    if sx >= 0:      # Sonne rechts: links Schatten
        stops = ((0, sc), (tief * 0.55, sc), (tief + 0.12, lit), (1, lit))
    else:
        stops = ((0, lit), (1 - tief - 0.12, lit), (1 - tief * 0.55, sc), (1, sc))
    if abs(sx) < 0.2 and geg < 0.3:
        stops = ((0, so * 0.5 + sc * 0.5), (0.2, so), (0.8, so), (1, so * 0.5 + sc * 0.5))
    for o, c in stops:
        gr.add_color_stop_rgb(o, *c)
    cr_l.set_source(gr); cr_l.paint()
    # Kopfschatten auf Schultern/Brust (hohe Sonne von vorn)
    if not hinten and L.hoehe > 20 and geg < 0.5:
        hh = 34 + 1.3 * min(L.hoehe, 70)
        cr_l.save(); cr_l.translate(388 - sx * 46, 598); cr_l.scale(165, hh)
        cr_l.arc(0, 0, 1, 0, 2 * math.pi); cr_l.restore()
        cr_l.set_source_rgba(sc[0], sc[1], sc[2], 0.85 * L.band); cr_l.fill()
    # Randlicht am Rumpf
    F.pfad(cr_g, F.RUMPF); cr_g.clip()
    for seite, w in ((1, max(0, sx) * (1 - geg) + geg * (0.6 + 0.4 * (sx >= 0))), (-1, max(0, -sx) * (1 - geg) + geg * (0.6 + 0.4 * (sx < 0)))):
        if w > 0.05:
            xr = 516 if seite > 0 else 270
            cr_g.move_to(xr - seite * 14, 660); cr_g.curve_to(xr + seite * 6, 740, xr + seite * 8, 830, xr - seite * 2, 925)
            cr_g.set_line_width(9 + 3 * geg); cr_g.set_line_cap(cairo.LINE_CAP_ROUND)
            a = min(1.0, w * L.rand_staerke * 0.62)
            cr_g.set_source_rgb(L.rand[0] * a, L.rand[1] * a, L.rand[2] * a); cr_g.stroke()
    P = GP.P()
    if P and not hinten:                                            # ---- GLANZ-SCHALTER: Glanz auf der Kleidung
        seite = 1 if sx >= 0 else -1
        fb = [c * (1 - P.weiss) + P.weiss for c in L.rand]
        xr = 516 if seite > 0 else 270
        cr_g.set_operator(cairo.OPERATOR_LIGHTEN); cr_g.set_line_cap(cairo.LINE_CAP_ROUND)
        a = min(1.0, max(abs(sx) * (1 - geg) * L.rand_staerke * 0.62 * P.rumpf_rand, P.rumpf_rand_min))
        cr_g.move_to(xr - seite * 14, 656); cr_g.curve_to(xr + seite * 6, 740, xr + seite * 8, 830, xr - seite * 2, 928)
        cr_g.set_line_width(10); cr_g.set_source_rgb(fb[0] * a, fb[1] * a, fb[2] * a); cr_g.stroke()
        # breiter weicher Streifen daneben (laeuft oben und unten aus)
        xm = xr - seite * 52
        gv = cairo.LinearGradient(xm - 34, 0, xm + 34, 0)
        for o, k in ((0, 0), (0.5, 1), (1, 0)):
            gv.add_color_stop_rgba(o, fb[0], fb[1], fb[2], k * P.rumpf_streif)
        mk = cairo.LinearGradient(0, 640, 0, 940)
        for o, k in ((0, 0), (0.22, 1), (0.7, 1), (1, 0)):
            mk.add_color_stop_rgba(o, 0, 0, 0, k)
        cr_g.set_operator(cairo.OPERATOR_ADD)
        cr_g.push_group(); cr_g.set_source(gv); cr_g.rectangle(xm - 34, 640, 68, 300); cr_g.fill()
        cr_g.pop_group_to_source(); cr_g.mask(mk)
        # Glanzbogen an der Schulter (Gegenseite, wie am Trikot des Profis)
        xs = 392 - seite * 96
        cr_g.move_to(xs - seite * 4, 664); cr_g.curve_to(xs - seite * 30, 700, xs - seite * 44, 750, xs - seite * 46, 800)
        cr_g.set_line_width(11); cr_g.set_source_rgba(fb[0], fb[1], fb[2], P.rumpf_bogen); cr_g.stroke()
        cr_g.set_operator(cairo.OPERATOR_OVER)
    for c in (cr_l, cr_g):
        c.restore()
    # ---- Kopf (auch Haare/Muetze bekommen Licht- und Schattenseite)
    if hinten:
        Lk = L.mit(band=0.0, glanz=L.glanz * 0.4)
    else:
        Lk = L
    if p.get("spiegel"):
        Lk = Lk.mit(azimut=-Lk.azimut)
    fs, gs = _feld_surfaces(Lk)
    if P and cr_h is not None and not hinten:                       # ---- GLANZ-SCHALTER: Glanzstraehne (Maske; wirkt nur auf Haar/Muetze)
        cr_h.save(); cr_h.transform(r["m"]); cr_h.transform(r["mh"])
        sxk = math.sin(math.radians(Lk.azimut))
        w0 = -math.pi / 2 + 0.55 * (1 if sxk >= 0 else -1)
        cr_h.translate(F.KOPF_M[0], F.KOPF_M[1] + 6); cr_h.scale(1.0, 0.96)
        cr_h.set_line_cap(cairo.LINE_CAP_ROUND)
        for br, al_ in ((30, 0.35), (19, 0.7), (9, 1.0)):
            cr_h.arc(0, 0, 160, w0 - 0.62, w0 + 0.62); cr_h.set_line_width(br); cr_h.set_source_rgba(1, 1, 1, al_ * 0.6); cr_h.stroke()
        cr_h.restore()
    for c, s in ((cr_l, fs), (cr_g, gs)):
        c.save(); c.transform(r["m"]); c.transform(r["mh"])
        # etwas groesser als der Kopf, damit Haar/Muetze mit im Feld liegen
        c.translate(*F.KOPF_M); c.scale(1.22, 1.22); c.translate(-F.KOPF_M[0], -F.KOPF_M[1])
        F.kopfpfad(c); c.clip()
        c.translate(F.KOPF_M[0], F.KOPF_M[1]); c.scale(1 / 1.22, 1 / 1.22); c.translate(-F.KOPF_M[0], -F.KOPF_M[1])
        if c is cr_l:
            # ausserhalb des Kopfes (Haar, Muetze): einfache Licht-/Schattenseite
            gr = cairo.LinearGradient(160, 0, 610, 0)
            sxk = math.sin(math.radians(Lk.azimut))
            a, b = (sc, lit) if sxk >= 0 else (lit, sc)
            gr.add_color_stop_rgb(0, *a); gr.add_color_stop_rgb(0.5 - 0.3 * sxk, *(a * 0.5 + b * 0.5)); gr.add_color_stop_rgb(1, *b)
            c.set_source(gr); c.paint()
        c.reset_clip(); F.kopfpfad(c); c.clip()
        c.set_source_surface(s, AUS[0], AUS[1]); c.get_source().set_filter(cairo.FILTER_BILINEAR); c.paint()
        c.restore()


def _glanz_plus_nach(out, A, sf_h, P, L, pose, M, huefte, w, h):
    """GLANZ-SCHALTER, nach dem Mischen: Glanzstraehne auf Haar/Muetze, Kantenglanz an Beinen und Schuhen, Requisiten-Glanz."""
    al = A[..., 3] / 255.0
    un = A[..., :3] / np.maximum(A[..., 3:4], 1) * 255.0                         # BGR ohne Alpha
    # 1) Haar: Maske aus _lichtbild, nur wo NICHT Haut und nicht Tinte ist
    Hm = np.ndarray((h, sf_h.get_stride() // 4, 4), np.uint8, sf_h.get_data())[:, :w, 3].astype(np.float32) / 255
    if Hm.max() > 0:
        haut = HAUT[::-1] * 255
        nh = _stufe(np.abs(un - haut[None, None]).max(axis=2), 26, 60)
        add = Hm * nh * P.haar_ring * 255 * al
        out[..., :3] += add[..., None]
    # 2) Beine + Schuhe: heller Streifen innen an der Kante zur Lichtseite (nur aufrechte Figur, unterhalb der Huefte)
    if abs(pose.get("rot", 0.0)) < 0.3 and not pose.get("_liegen"):
        sk = pose.get("s", 1.0) * math.hypot(M.xx, M.yx)
        tinte = np.array(F.TINTE[::-1]) * 255
        m2 = (A[..., 3] > 200) & (np.abs(un - tinte[None, None]).max(axis=2) > 22)
        y_h = int(huefte[1] + 40 * sk)
        m2[:max(0, y_h)] = False
        if m2.any():
            ys = np.where(m2.any(axis=1))[0]
            ya, yb = max(0, ys[0] - 8), min(h, ys[-1] + 8)
            t = m2[ya:yb]
            dd = ndimage.distance_transform_edt(t).astype(np.float32)
            gl = ndimage.gaussian_filter(t.astype(np.float32), 2.2 * max(sk * 2, 0.6))
            gy, gx = np.gradient(gl)
            n = np.sqrt(gx * gx + gy * gy) + 1e-5
            sx = math.sin(math.radians(L.azimut)) * (-1 if pose.get("spiegel") else 1)
            lx, ly = (0.75 if sx >= 0 else -0.75), -0.66
            dot = np.clip(-(gx * lx + gy * ly) / n, 0, 1) ** 1.4
            e = 30 * sk                                                           # Beinbreite im Bild
            band = _stufe(dd, 0.10 * e, 0.20 * e) * (1 - _stufe(dd, 0.30 * e, 0.44 * e))
            schuh = (np.arange(ya, yb) > (ys[-1] - 46 * sk)).astype(np.float32)[:, None]      # unterste Zone = Schuhe
            add = band * dot * (P.bein * (1 - schuh) + P.schuh * schuh) * 255 * al[ya:yb]
            out[ya:yb, :, :3] += add[..., None]
    out[..., :3] = np.minimum(out[..., :3], A[..., 3:4])
    # 3) Requisiten (requisiten._glanz der jeweiligen Produktion): einmalig verstaerken
    import sys
    R = sys.modules.get("requisiten")
    if R is not None and hasattr(R, "_glanz") and not hasattr(R, "_glanz_original"):
        R._glanz_original = R._glanz

        def _glanz(cr, pts, w, a=0.75, f=(1.0, 0.99, 0.95)):
            q = GP.P()
            if q:
                w, a = w * (1 + (q.req - 1) * 0.5), min(1.0, a * q.req)
            return R._glanz_original(cr, pts, w, a, f)
        R._glanz = _glanz


def _ganzkoerper(out, A, V, L, pose, M, pk, x0, y0):
    """GANZKOERPER-GLANZ (Runde 2): eine Lichtrichtung fuer die ganze Figur. Aus der Silhouette wird eine Woelbung gerechnet
    (Kugel/Zylinder je nach oertlicher Dicke; Arme/Haende aus der Tinte-Flaeche), daraus Schattierung, Glanz und Lichtsaum.
    Die Aussenlinie (Alpha) bleibt; nur NEON legt einen Schein AUSSEN um die Figur. Gesichtsmitte wird geschont."""
    D = GP.DAEMPF
    sk = pose.get("s", 1.0) * math.hypot(M.xx, M.yx)
    H_, W_ = out.shape[:2]
    ys, xs = np.where(A[..., 3] > 4)
    if not len(ys):
        return
    pad = int(70 * sk) + 10
    ya, yb, xa, xb = max(0, ys.min() - pad), min(H_, ys.max() + pad), max(0, xs.min() - pad), min(W_, xs.max() + pad)
    o = out[ya:yb, xa:xb]; a = A[ya:yb, xa:xb]
    al = a[..., 3] / 255.0
    solid = al > 0.5
    un = a[..., :3] / np.maximum(a[..., 3:4], 1) * 255.0
    T = solid & (np.abs(un - (np.array(F.TINTE[::-1]) * 255)[None, None]).max(axis=2) < 20)
    edt = ndimage.distance_transform_edt
    d = edt(solid).astype(np.float32)
    Rmax = 74.0 * sk
    # meer01: Woelbung dicker Formen (Rumpf, Kopf, Haar) OHNE duenne Teile (Arme, Beine) rechnen -> springt nicht, wenn ein Arm den Rumpf beruehrt
    r_o = 26.0 * sk + 1
    dick = (d > r_o)
    if dick.any():
        dick = (edt(~dick) <= r_o + 0.5) & solid
        duenn = solid & ~dick
        d = np.where(dick, edt(dick).astype(np.float32), np.minimum(d, edt(duenn).astype(np.float32) + 5 * sk))                                         # Woelbungsradius: dicke Formen = runde Kante + flache Mitte, duenne = Zylinder

    def normale(dist, R):
        t = np.clip(dist / R, 0, 1)
        hf = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) * R
        hf = ndimage.gaussian_filter(hf, 0.9 + 2.2 * sk)
        gy, gx = np.gradient(hf)
        n = np.sqrt(gx * gx + gy * gy + 1)
        return -gx / n, -gy / n, 1 / n
    nx, ny, nz = normale(d, Rmax)
    # Arme/Haende: dicke Tinte-Striche (dicker als der Umriss)
    dT = edt(T).astype(np.float32)
    kernT = dT > 8.7 * sk
    arm = T & (edt(~kernT) < 11.5 * sk + 1) if kernT.any() else np.zeros_like(T)
    yy, xx = np.mgrid[ya:yb, xa:xb].astype(np.float32)
    kx, ky = M.transform_point(*pk["kopf"]); kx -= x0; ky -= y0
    kr = pk["kopf_r"] * math.hypot(M.xx, M.yx)
    arm &= np.hypot(xx - kx, yy - ky) > kr * 1.2             # der dicke Kopfstrich ist kein Arm -> Umriss bleibt unberuehrt
    if arm.any():
        RlA = np.clip(ndimage.maximum_filter(np.where(arm, dT, 0), size=int(30 * sk) | 1), 8 * sk, 30 * sk)
        ax, ay, az = normale(np.where(arm, dT, 0), RlA)
        nx, ny, nz = np.where(arm, ax, nx), np.where(arm, ay, ny), np.where(arm, az, nz)
    sg = 1.0 if math.sin(math.radians(L.azimut)) >= 0 else -1.0
    if pose.get("spiegel"):
        sg = -sg
    lv = np.array([0.52 * sg, -0.62, 0.60]); lv /= np.linalg.norm(lv)
    hv = lv + np.array([0, 0, 1.0]); hv /= np.linalg.norm(hv)
    lam = nx * lv[0] + ny * lv[1] + nz * lv[2]
    lam0 = lv[2]                                             # Wert auf flacher Flaeche
    sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1)
    schraeg = 1 - nz
    # Masken: fuellbare Flaechen (keine Umriss-Tinte), Gesicht geschont
    ge = ((xx - kx) / (0.86 * kr)) ** 2 + ((yy - ky - 0.05 * kr) / (0.72 * kr)) ** 2
    gesicht = 1 - _stufe(ge, 0.72, 1.0)
    kopf = 1 - _stufe(np.hypot(xx - kx, yy - ky) / kr, 1.15, 1.3)
    # Kopf = echte Kugel (statt nur gerundetem Rand): keine dunkle Ringzone im Gesicht
    ku, kv = (xx - kx) / (kr * 1.02), (yy - ky) / (kr * 1.0)
    kq = np.clip(1 - ku * ku - kv * kv, 0, 1)
    kw_ = _stufe(kq, 0.0, 0.10) * solid
    knz = np.sqrt(kq) * 0.92 + 0.08; kn = np.sqrt((ku * 0.85) ** 2 + (kv * 0.85) ** 2 + knz ** 2)
    nx = nx * (1 - kw_) + ku * 0.85 / kn * kw_; ny = ny * (1 - kw_) + kv * 0.85 / kn * kw_; nz = nz * (1 - kw_) + knz / kn * kw_
    lam = nx * lv[0] + ny * lv[1] + nz * lv[2]
    sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1)
    schraeg = 1 - nz
    haut = (1 - _stufe(np.abs(un - (HAUT[::-1] * 255)[None, None]).max(axis=2), 22, 55)) * solid
    fuell = (solid & (~T | arm)).astype(np.float32)
    fuell = ndimage.gaussian_filter(fuell, 0.6) * solid
    addw = fuell * (1 - 0.94 * gesicht)
    mulw = (1 - 0.85 * gesicht) * solid
    col = o[..., :3] / np.maximum(a[..., 3:4], 1)            # BGR 0..1, ohne Alpha
    rgb = lambda r_, g_, b_: np.array([b_, g_, r_], np.float32)[None, None]

    def mul(faktor, w_):                                     # faktor: Feld (h,w) oder Farbe (1,1,3)
        nonlocal col
        f = faktor[..., None] if faktor.ndim == 2 else faktor
        col = col * (1 + (f - 1) * w_[..., None])

    def zu_weiss(m, farbe=None):
        nonlocal col
        z = rgb(1, 1, 1) if farbe is None else farbe
        col = col + (z - col) * np.clip(m, 0, 1)[..., None]

    def add(m, farbe):
        nonlocal col
        col = col + farbe * m[..., None]
    seite_l = np.clip(nx * sg * 0.85 - ny * 0.45, 0, 1)      # zur Lichtseite / nach oben gewandt
    seite_s = np.clip(-nx * sg * 0.9 + ny * 0.25, 0, 1)      # Schattenseite
    glow = None
    # Lichtsaum: Band innen neben dem Umriss (auch an Kopf und Rumpf sichtbar), Richtung = nach aussen gewandte Seite
    un_ = np.sqrt(nx * nx + ny * ny) + 1e-4
    ux, uy = nx / un_, ny / un_

    def saum(breit, sgn, hoch=0.45):
        band = np.maximum(_stufe(schraeg, 0.30, 0.72), (1 - _stufe(d, breit * 0.45 * sk, breit * sk)) * _stufe(un_, 0.02, 0.10))
        return band * np.clip(ux * sgn + 0.12 - hoch * uy * (sgn * sg > 0), 0, 1) ** 1.1 * (1 - 0.5 * arm) * (1 - 0.35 * (d < Rmax * 0.2) * (Rmax * 0.2 > 6 * sk) * ~arm * (ndimage.maximum_filter(d, size=int(40 * sk) | 1) < 20 * sk))
    if V in ("GLAS", "GOLDLICHT"):
        mul(1 - 0.20 * np.clip((lam0 - lam) / lam0, 0, 1), mulw)                    # leichter Gegenschatten (auch weisse Schuhe)
        k_ = 1 - 0.55 * kopf                                                         # Kopf hat schon das Glas aus Stufe 1
        zu_weiss(_stufe(sp, 0.955, 0.995) * 0.62 * D * addw * k_)
        zu_weiss(_stufe(schraeg, 0.30, 0.62) * (1 - _stufe(schraeg, 0.80, 0.97)) * seite_l ** 1.3 * 0.50 * D * addw * k_)
        zu_weiss(_stufe(schraeg, 0.45, 0.7) * (1 - _stufe(schraeg, 0.82, 0.95)) * seite_s ** 2 * 0.16 * D * addw)
    if V == "GOLDLICHT":                                     # warmer Abendsaum + lange weiche Glanzbahn
        mul(rgb(1.0, 0.95, 0.88), solid * (1 - 0.6 * haut))
        mul(rgb(0.80, 0.78, 0.86), _stufe(seite_s * schraeg, 0.05, 0.45) * mulw)
        bahn = np.exp(-((nx * sg - 0.38) / 0.24) ** 2) * _stufe(schraeg, 0.04, 0.2) * (1 - 0.5 * kopf)
        add(bahn * 0.26 * D * addw, rgb(1.0, 0.90, 0.70))
        add(saum(34, sg) * 0.95 * fuell, rgb(1.0, 0.66, 0.20))
    if V == "LACK":
        mul(1 - 0.16 * (1 - _stufe(lam, lam0 * 0.42, lam0 * 0.46)), mulw)
        zu_weiss(_stufe(sp, 0.938, 0.944) * 0.90 * D * addw)                         # grosse harte Glanzform
        b2 = _stufe(schraeg, 0.50, 0.53) * (1 - _stufe(schraeg, 0.74, 0.77)) * _stufe(seite_s, 0.50, 0.54)
        zu_weiss(b2 * 0.36 * D * addw)                                               # harter Reflex gegenueber
    if V == "RANDLICHT":
        mul(rgb(0.60, 0.60, 0.68), solid * (1 - haut))                               # Koerper dunkler; Haut bleibt hautfarben
        mul(rgb(0.86, 0.80, 0.80), solid * haut)
        add(saum(40, sg) * 1.05 * fuell, rgb(1.0, 0.58, 0.18))
        add(saum(34, -sg) * 0.95 * fuell, rgb(0.40, 0.66, 1.0))
    if V == "NEON":
        mul(rgb(0.56, 0.56, 0.66), solid * (1 - haut))
        mul(rgb(0.84, 0.78, 0.80), solid * haut)
        add(saum(26, sg, 0.3) * 1.15 * fuell, rgb(0.05, 0.95, 0.90))
        add(saum(26, -sg, 0.0) * 1.15 * fuell, rgb(1.0, 0.10, 0.78))
        zu_weiss(_stufe(sp, 0.975, 0.995) * 0.35 * D * addw)
        gb = ndimage.gaussian_filter(solid.astype(np.float32), 20 * sk + 2)
        gy_, gx_ = np.gradient(gb)
        wr = np.clip(0.5 + 0.9 * (-gx_ * sg) / (np.sqrt(gx_ ** 2 + gy_ ** 2) + 1e-6), 0, 1)[..., None]
        fg = rgb(0.05, 0.95, 0.90) * wr + rgb(1.0, 0.10, 0.78) * (1 - wr)
        da = edt(~solid).astype(np.float32)
        ga = np.minimum(0.74, 0.62 * np.exp(-da / (16 * sk + 2)) + 0.5 * np.exp(-da / (3 * sk + 1))) * (1 - al)
        glow = (fg, np.clip(ga, 0, 1))
    if V == "PLASTISCH":
        fk = np.clip(0.42 + 0.58 * lam / lam0, 0.50, 1.10)
        gg = 1 - _stufe(((xx - kx) / (1.00 * kr)) ** 2 + ((yy - ky) / (0.98 * kr)) ** 2, 0.80, 1.0)      # meer01: ganzes Gesicht hell und klar,
        fk = np.where(kopf > 0.5, 1 + (fk - 1) * 0.40, fk)                                             # Kopf (auch Haar) nur leicht schattiert
        import os as _os
        _aus = _os.environ.get("GK_AUS", "")
        if "m" not in _aus:
            if _os.environ.get('MEER_V1_GESICHT'):
                mul(fk, mulw * (1 - 0.90 * gg * haut))
            else:   # meer01 v2: volle Kugel-Schattierung wie test_05_plastisch
                mul(np.clip(0.42 + 0.58 * lam / lam0, 0.50, 1.10) ** float(_os.environ.get('MEER_KUGEL', '1.6')), mulw)
        if "r" not in _aus:
            add(np.clip(ny, 0, 1) * _stufe(schraeg, 0.3, 0.8) * 0.10 * fuell, rgb(1.0, 0.86, 0.74))        # Rueckstrahlung von unten
        if "1" not in _aus:
            zu_weiss(sp ** 46 * 0.60 * D * addw)
        if "2" not in _aus:
            zu_weiss(_stufe(sp, 0.985, 0.997) * 0.5 * D * addw)
    if V == "COMIC":
        sh = 1 - _stufe(lam, lam0 * 0.80, lam0 * 0.84)
        mul(rgb(0.66, 0.64, 0.72), sh * (1 - 0.45 * gesicht) * solid)
        zu_weiss(_stufe(sp, 0.968, 0.972) * 0.95 * D * addw)
    if V == "CHROM":                                         # starke helle und dunkle Baender (Spiegelung Himmel/Horizont/Boden)
        wv = _stufe(schraeg, 0.04, 0.30)
        vy = ny - 0.25 * nx * sg
        hell = 1 - _stufe(vy, -0.62, -0.50)                                          # Himmel oben
        dunkel = _stufe(vy, -0.34, -0.26) * (1 - _stufe(vy, 0.10, 0.18))             # Horizontband
        boden = _stufe(vy, 0.30, 0.38) * (1 - _stufe(vy, 0.62, 0.72))                # heller Bodenreflex
        tief = _stufe(vy, 0.74, 0.84)
        mul(1 - 0.50 * dunkel * wv - 0.40 * tief * wv, mulw)
        zu_weiss((hell * 0.72 + boden * 0.34) * wv * D * addw)
        zu_weiss(_stufe(sp, 0.975, 0.985) * 0.9 * D * addw)
    if V == "SEIDE":                                         # breiter weicher Glanz in der Eigenfarbe, kaum Weiss
        mul(np.clip(0.70 + 0.30 * lam / lam0, 0.66, 1.0), mulw)
        bahn = np.exp(-((nx * sg - 0.30) / 0.34) ** 2) * np.exp(-((ny + 0.15) / 0.75) ** 2) * _stufe(schraeg, 0.02, 0.16)
        col = col * (1 + 0.55 * D * (bahn * addw)[..., None]) + 0.07 * D * (bahn * addw)[..., None]
        bahn2 = np.exp(-((nx * sg + 0.62) / 0.16) ** 2) * _stufe(schraeg, 0.2, 0.5)
        col = col * (1 + 0.22 * (bahn2 * addw)[..., None])
    if V == "NASS":                                          # dunkler/satter + viele kleine scharfe Glanzpunkte + scharfe Kantenlichter
        g_ = col.mean(axis=2, keepdims=True)
        nass = (g_ + (col - g_) * 1.18) * 0.86
        col = col + (nass - col) * (solid * (1 - 0.7 * haut * gesicht))[..., None]
        zr = np.random.default_rng(22)
        ns = ndimage.gaussian_filter(zr.random(col.shape[:2]).astype(np.float32), (2.6 * sk + 1.2, 1.3 * sk + 0.7))
        ns = (ns - ns.mean()) / (ns.std() + 1e-6)
        tropfen = _stufe(ns, 1.95, 2.15) * _stufe(lam, lam0 * 0.55, lam0 * 0.9)
        zu_weiss(tropfen * 0.95 * D * addw)
        kante = _stufe(schraeg, 0.50, 0.56) * (1 - _stufe(schraeg, 0.80, 0.86)) * _stufe(seite_l, 0.35, 0.42)
        zu_weiss(kante * 0.85 * D * addw)
        zu_weiss(_stufe(sp, 0.972, 0.980) * 0.9 * D * addw)
    col = np.clip(col, 0, 1)
    o[..., :3] = np.where(solid[..., None], col * a[..., 3:4], o[..., :3])      # meer01: halbtransparente Pixel (weiche Schatten) unveraendert
    if glow is not None:                                     # Schein aussen: Alpha waechst nur AUSSERHALB der Figur
        fg, ga = glow
        o[..., :3] += fg * (ga * 255)[..., None]
        o[..., 3] = np.maximum(o[..., 3], np.clip(a[..., 3] + ga * 255, 0, 255))
        o[..., :3] = np.minimum(o[..., :3], o[..., 3:4])


def zeichne(fig, cr, pose, L=None):
    """Zeichnet die Figur mit Sonnen-Schattierung L (Licht oder Name aus LAGEN). Gibt die Haltepunkte zurueck."""
    if L is None:
        L = LAGEN["mittag"]
    if isinstance(L, str):
        L = LAGEN[L]
    ziel = cr.get_target()
    try:
        W, H = ziel.get_width(), ziel.get_height()
    except AttributeError:
        W, H = 1080, 1920
    M = cr.get_matrix()
    # Ausschnitt (Geraeteraum), in dem die Figur liegen kann
    s = pose.get("s", 1.0)
    ecken = []
    q = dict(pose)
    pk = fig.punkte(q)
    rad = 1400 * s * math.hypot(M.xx, M.yx)
    mx, my = M.transform_point(*pk["huefte"])
    x0, y0 = int(max(0, mx - rad)), int(max(0, my - rad)); x1, y1 = int(min(W, mx + rad)), int(min(H, my + rad))
    if x1 <= x0 or y1 <= y0:
        return pk
    w, h = x1 - x0, y1 - y0
    P = GP.P()
    fl = [cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h) for _ in range(4 if P else 3)]
    cs = []
    for sf in fl:
        c = cairo.Context(sf); c.translate(-x0, -y0); c.transform(M); cs.append(c)
    # A: Figur ohne eingebackenes Kopf-Licht
    alt = F._kopfbild
    F._kopfbild = _flachkopf
    try:
        fig.zeichne(cs[0], dict(pose, alpha=1.0))
    finally:
        F._kopfbild = alt
    r = fig._teile(pose)
    cs[2].set_source_rgb(0, 0, 0); cs[2].paint()
    _lichtbild(fig, cs[1], cs[2], r, pose, L, cs[3] if P else None)
    A = np.ndarray((h, fl[0].get_stride() // 4, 4), np.uint8, fl[0].get_data())[:, :w].astype(np.float32)
    B = np.ndarray((h, fl[1].get_stride() // 4, 4), np.uint8, fl[1].get_data())[:, :w].astype(np.float32) / 255
    C = np.ndarray((h, fl[2].get_stride() // 4, 4), np.uint8, fl[2].get_data())[:, :w].astype(np.float32)
    al = A[..., 3:4] / 255
    out = np.empty((h, w, 4), np.float32)
    out[..., :3] = A[..., :3] * B[..., :3] + C[..., :3] * al * (1 - (A[..., :3] / np.maximum(A[..., 3:4], 1)) * 0.0)
    out[..., :3] = np.minimum(out[..., :3], A[..., 3:4])
    out[..., 3] = A[..., 3]
    if P:
        _glanz_plus_nach(out, A, fl[3], P, L, pose, M, (mx - x0, my - y0), w, h)
    if GP.V():
        if GP.NACH_FARBE:                                    # z. B. braune Haut (Profi #23) VOR dem Ganzkoerper-Glanz einfaerben
            GP.NACH_FARBE(out)
        _ganzkoerper(out, A, GP.V(), L, pose, M, pk, x0, y0)
    buf = np.clip(out, 0, 255).astype(np.uint8)
    erg = cairo.ImageSurface.create_for_data(memoryview(buf), cairo.FORMAT_ARGB32, w, h, w * 4)
    cr.save(); cr.identity_matrix(); cr.set_source_surface(erg, x0, y0); cr.paint_with_alpha(pose.get("alpha", 1.0)); cr.restore()
    return pk
