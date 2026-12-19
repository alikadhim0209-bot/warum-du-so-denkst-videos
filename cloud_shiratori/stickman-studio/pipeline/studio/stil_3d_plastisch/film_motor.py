# -*- coding: utf-8 -*-
"""Baustein 3D-PLASTISCH – Film-Motor (Bildplan -> daten/film.json + Sprites), allgemein aus meer01 v2 (14.12.2026).
Eine Produktion braucht nur code/film_bauen.py (Vorlage: vorlage/film_bauen.py), die so beginnt:
    import film_motor as M
    M.start(Path(__file__).resolve().parent.parent, dauer=12.0)
    from film_motor import *          # Helfer: K, KK, kam, steh, geh, sitzz, lippen, W, rampe, puls ...
    ... Einstellungen sh_x(t) -> dict(k=K(ks, t), hi=TAG, ort="<ort>", w={}, figs=[...]) ...
    M.zeitleiste([(0.0, sh_a), (3.0, sh_b)])          # Uebergaenge automatisch: Kreis / Lichtblende / Match im Wechsel
    if __name__ == "__main__": M.main()
Aufrufe:  python -X utf8 code/film_bauen.py [--sprites] | --probe 10,50
Standard: GLANZ_PLUS=7, Kugel 1,6 (MEER_KUGEL), Sprites 2x (STIL_SKAL), WEISS=0 (Probe „weisser“, nur wenn gesetzt).
Blender-Achsen (x Ost, y Nord, z oben, m)."""
import hashlib
import json
import math
import os
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
os.environ.setdefault("GLANZ_PLUS", "7")
os.environ.setdefault("MEER_KUGEL", "1.6")
sys.path.insert(0, str(HIER / "figuren"))

P = None
FPS = 30
DAUER = 0.0
N = 0
ENDE = 0.0
Z = {"saetze": []}
SATZ = {}
SZ = []
UE = {}
TEIL = []                     # geteiltes Bild (Split-Screen): (a, b, f_oben, f_unten, bleibt, d_ein, d_aus)
SPR = os.environ.get("STIL_SPR", os.environ.get("MEER_SPR", "sprites"))


def start(produktion, dauer, fps=30, zeiten="ton/eleven/zeiten.json"):
    """Produktion setzen: Ordner, Laenge (s), Wortzeiten (fehlen sie, gibt es keine Lippen/W())."""
    global P, FPS, DAUER, N, ENDE, Z, SATZ
    P = Path(produktion)
    FPS, DAUER = fps, float(dauer)
    N = int(round(DAUER * FPS)); ENDE = N / FPS
    zp = P / zeiten
    Z = json.load(open(zp, encoding="utf-8")) if zp.exists() else {"saetze": []}
    SATZ = {s["id"]: s for s in Z["saetze"]}
    bp = P / "figuren" / "besetzung_prod.py"
    if bp.exists():
        os.environ["STIL_BESETZUNG"] = str(bp)
        import sprite as _SP
        if not _SP.BESETZUNG:
            _SP.BESETZUNG = _SP.besetzung_laden(str(bp))
    sys.path.insert(0, str(P / "code"))


def zeitleiste(sz, ue=None, arten=("iris", "licht", "match"), dauer=0.5):
    """sz = [(start_s, sh_fn), ...]. ue = {index: (art, dauer, extra)} oder None = Kreis/Lichtblende/Match im Wechsel."""
    global SZ, UE
    SZ = list(sz)
    if ue is None:
        ue = {j: (arten[j % len(arten)], dauer, {}) for j in range(1, len(SZ))}
    UE = dict(ue)


# ------------------------------------------------------------------ Helfer (aus meer01 v2)
def W(sid, i):
    return SATZ[sid]["woerter"][i]["s"]


def kl(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def weich(x):
    x = kl(x); return x * x * (3 - 2 * x)


def lin(t, t0, t1):
    return kl((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t1)


def rampe(t, t0, t1, a=0.0, b=1.0):
    return a + (b - a) * weich(lin(t, t0, t1))


def puls(t, t0, t1, t2, t3):
    return weich(lin(t, t0, t1)) * (1 - weich(lin(t, t2, t3)))


def mischv(a, b, q):
    return [x + (y - x) * q for x, y in zip(a, b)]


def ueber(u, s=2.0):
    u = kl(u) - 1; return 1 + u * u * ((s + 1) * u + s)


# ------------------------------------------------------------------ Kamera-Schluessel (Hermite, stetig) - wie arm01
def herm(ks, t):
    if t <= ks[0][0]:
        return list(ks[0][1]), list(ks[0][2]), ks[0][3]
    if t >= ks[-1][0]:
        return list(ks[-1][1]), list(ks[-1][2]), ks[-1][3]
    for i in range(len(ks) - 1):
        if ks[i][0] <= t <= ks[i + 1][0]:
            break
    t0, t1 = ks[i][0], ks[i + 1][0]
    u = (t - t0) / (t1 - t0); h = t1 - t0

    def g(j, k, d):
        return ks[j][k][d] if d is not None else ks[j][k]

    def tang(j, k, d):
        if j <= 0 or j >= len(ks) - 1:
            return 0.0
        d0 = (g(j, k, d) - g(j - 1, k, d)) / (ks[j][0] - ks[j - 1][0])
        d1 = (g(j + 1, k, d) - g(j, k, d)) / (ks[j + 1][0] - ks[j][0])
        if d0 * d1 <= 0:
            return 0.0
        m = (g(j + 1, k, d) - g(j - 1, k, d)) / (ks[j + 1][0] - ks[j - 1][0]) * 0.85
        lim = 3 * min(abs(d0), abs(d1))
        return max(-lim, min(lim, m))

    def wert(k, d):
        a, b_ = g(i, k, d), g(i + 1, k, d)
        return ((2 * u ** 3 - 3 * u ** 2 + 1) * a + (u ** 3 - 2 * u ** 2 + u) * h * tang(i, k, d) + (-2 * u ** 3 + 3 * u ** 2) * b_
                + (u ** 3 - u ** 2) * h * tang(i + 1, k, d))
    return [wert(1, d) for d in range(3)], [wert(2, d) for d in range(3)], wert(3, None)


def K(ks, t, wackel=0.010):
    o, z, f = herm(ks, t)
    o[0] += wackel * math.sin(t * 0.83); o[2] += wackel * 0.7 * math.sin(t * 1.17); z[0] += wackel * 0.5 * math.sin(t * 0.61)
    return dict(o=o, z=z, f=f)


def kam(pts, az, el, f, pad=1.3, dx=0.0, dy=0.0, dmin=0.0):
    """Kamera aus Motiv: Punkte pts (Blender), Kamera aus Richtung az (Grad, von +x, vom Motiv zur Kamera), Hoehe el (Grad),
    Bildwinkel f (vertikal). Abstand so, dass alle Punkte mit Rand pad ins Hochformat passen; dx/dy = Motiv aus der Mitte
    (Anteil der halben Bildbreite/-hoehe, + = rechts/oben). Liefert (o, z, f)."""
    c = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
    a, e = math.radians(az), math.radians(el)
    d = [math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)]
    fw = [-v for v in d]
    r = [fw[1], -fw[0], 0.0]; Lr = math.hypot(r[0], r[1]) or 1; r = [r[0] / Lr, r[1] / Lr, 0.0]
    u = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
    tv = math.tan(math.radians(f) / 2); th = tv * 1080 / 1920
    pad *= 1.08
    px, py = pad / max(0.2, 1 - abs(dx)), pad / max(0.2, 1 - abs(dy))
    D = dmin
    for p in pts:
        q = [p[i] - c[i] for i in range(3)]
        ax, ay, az_ = sum(q[i] * r[i] for i in range(3)), sum(q[i] * u[i] for i in range(3)), sum(q[i] * fw[i] for i in range(3))
        D = max(D, abs(ax) * px / th - az_, abs(ay) * py / tv - az_)
    o = [c[i] + d[i] * D for i in range(3)]
    z = [c[i] - r[i] * dx * D * th - u[i] * dy * D * tv for i in range(3)]
    return o, z, f


def KK(t, *a, **k):
    return (t, *kam(*a, **k))


def herm_p(ks, t):
    """Punkt-Schluessel [(t, (x,y,z))] -> weicher Punkt."""
    o, _, _ = herm([(a, p, p, 0.0) for a, p in ks], t)
    return o





# ------------------------------------------------------------------ Figuren
def tier(f, zu, x, y, zz=0.0, hd=None, gr=1, bl=0.0, sk=1.0, vor=0.1, ro=0, um=0.0, kipp=0.0, kopf=None, h=1.0, kn=None, an=None, ky=None):
    d = dict(f=f, zu=dict(zu), x=x, y=y, zz=zz, hd=hd, gr=gr, bl=bl, sk=sk, vor=vor, ro=ro, um=um, kipp=kipp, kopf=kopf, h=h)
    if kn:
        d["kn"] = kn
    if an:
        d["an"] = an
    if ky is not None:
        d["ky"] = ky
    return d


def r3(v):
    return round(v, 3)


TAG, DAEM, NACHT = [1, 0, 0], [0, 1, 0], [0, 0.06, 0.94]


# Sprite-Meta (fuer Anker: Ohr, Handy-Display) – Zeichnen ohne Speichern, je Schluessel einmal
_META = {}


def meta_von(f, zu):
    k = sprite_key(f, zu)
    if k not in _META:
        from sprite import zeichne_sprite
        _META[k] = zeichne_sprite(f, dict(zu), None)
        if len(_META) % 150 == 0:            # akku01: Cairo-Speicher freigeben (MemoryError bei vielen Metas)
            import gc; gc.collect()
    return _META[k]


PXM, FX, FY = 575.57, 810.0, 1370.0


def px_m(p):
    return ((p[0] - FX) / PXM, (FY - p[1]) / PXM)


from sprite import mund_form_voll  # noqa: E402

VOLL = [0, 0, 1, 1]
OBEN, UNTEN = [0, 0, 1, 0.5], [0, 0.5, 1, 1]
UNTEN_ZU, OBEN_ZU = [0, 1, 1, 1], [0, 0, 1, 0]


def lippen(zu, t, *sids):
    """Lippen synchron zu den Woertern der Saetze sids (nur die sprechende Figur)."""
    for sid in sids:
        s = SATZ[sid]
        if s["woerter"][0]["s"] - 0.1 <= t <= s["woerter"][-1]["e"] + 0.1:
            m = mund_form_voll(s["woerter"], t)
            if m["mund"] > 0.02:
                zu.update(mund=r3(m["mund"]), mund_rund=r3(m["mund_rund"]), mund_breit=r3(m["mund_breit"]))
            if m.get("mund_press"):
                zu["mund_press"] = 1
    return zu


def knick(f, zu, x, fy, ty, kz):
    m = meta_von(f, zu)["sitz"]
    return dict(d=r3(ty - fy), kz=kz, hz=kz, hi=m["hi_m"], ki=m["ki_m"])


def sitz(f, zu, x, fy, ty, kz, basis, sitz_m, an=None, ro=1, h=1.0, po=0):
    """Sitzende Figur mit geknickter Sitztafel (kn): Fuesse bei fy, Rumpf bei ty, Sitzflaeche kz."""
    zu = dict(zu); zu.setdefault("basis", basis); zu.setdefault("sitz_m", sitz_m)
    if zu.get("aktion") == "telefon":
        zu["rs"] = 1             # v4: Handy am Ohr zeigt die Rueckseite -> neue Sprite-Schluessel (alte Sprites zeigten das Display)
    kn = knick(f, zu, x, fy, ty, kz)
    if po:
        kn["po"] = 1          # v2: Tiefen-Versatz gegen Flimmern auf der Matratze (Sitztafel lag in der Matratzenflaeche)
    kk = meta_von(f, zu)["kopf_kasten"]
    kopf = kz + ((FY - (kk[1] + kk[3]) / 2) / PXM - kn["hi"])
    return tier(f, zu, x, fy, 0.0, gr=0, vor=0.02, ro=ro, kn=kn, kopf=kopf, ky=ty, an=an, h=h)


def steh(f, zu, x, y, kopf=1.6, bl=0.5, ro=1):
    return tier(f, zu, x, y, kopf=kopf, bl=bl, vor=0.03, ro=ro)


def puls_n(t, liste, an=0.12, ab=0.25):
    """Summe von Pulsen (t0, t1) mit weichen Kanten."""
    return max([puls(t, a - an, a, b, b + ab) for a, b in liste] + [0.0])



# ------------------------------------------------------------------ Auto (auto.glb wie meer01/arm01: w.auto = auto(...)), Figuren
from sprite import HOEHE  # noqa: E402

SITZ_F = (-0.06, 0.361)                     # Fahrersitz (links in Fahrtrichtung)
SITZ_B = (-0.06, -0.361)                    # Beifahrersitz
BODEN_AUTO = 0.18
KOPF_AUTO = 1.36
RAD_R = 0.31


def z_(d):
    return {k: (r3(v) if isinstance(v, float) else v) for k, v in d.items() if v is not None}


def auto(x, y, v, t, gier=0.0, nick=0.0, z0=0.0):
    rad = t * min(abs(v) / RAD_R, 13.0) * (1 if v >= 0 else -1)
    fe = min(1.0, abs(v) / 10.0)
    feder = 0.006 * fe * math.sin(t * 7.3) + 0.004 * fe * math.sin(t * 12.1 + 1)
    return [round(x, 4), round(y, 4), round(gier, 3), round(rad, 4), 0.0, round(feder + z0, 4), 0.0, 0.0, round(nick, 3)]


def lokal(a, lx, ly, lz):
    g = math.radians(a[2])
    return [a[0] + lx * math.cos(g) - ly * math.sin(g), a[1] + lx * math.sin(g) + ly * math.cos(g), lz + a[5]]


def insasse(f, t, a, akt, sitzp, mim=None, sid=None, **kw):
    zu = dict(aktion=akt, t=r3(t))
    if mim:
        zu["mimik"] = mim
    zu.update(z_(kw))
    if sid:
        lippen(zu, t, *([sid] if isinstance(sid, str) else sid))
    x, y, z = lokal(a, *sitzp, BODEN_AUTO)
    g = math.radians(a[2])
    return tier(f, zu, x, y, zz=z, hd=(math.cos(g), math.sin(g)), gr=0, bl=0.0, vor=0.03, kopf=a[5] + KOPF_AUTO)



def steh(f, zu, x, y, hd=None, bl=0.5, ro=1, zz=0.0):
    return tier(f, z_(zu), x, y, zz=zz, hd=hd, kopf=HOEHE.get(f, 1.6) * 0.9 + zz, bl=bl, vor=0.03, ro=ro)


def geh(f, t, p0, p1, t0, t1, mim=None, akt="gehen", **kw):
    q = lin(t, t0, t1)
    x, y = p0[0] + (p1[0] - p0[0]) * q, p0[1] + (p1[1] - p0[1]) * q
    laeuft = t0 <= t <= t1
    zu = dict(aktion=akt if laeuft else "stehen", t=r3(t), mimik=mim)
    if laeuft:
        zu["u"] = r3(t * (1.6 if akt == "rennen" else 1.2))
    zu.update(kw)
    hd = (p1[0] - p0[0], p1[1] - p0[1])
    return steh(f, zu, x, y, hd=hd)


def sitzz(f, zu, x, fy, ty, kz, zz=0.0, basis="stuhl", sitz_m=0.46, ro=1):
    d = sitz(f, z_(zu), x, fy, ty, kz, basis, sitz_m, ro=ro)
    if zz:
        d["zz"] = zz; d["kopf"] += zz
    return d


def KL(ks, t, w=0.006):
    return K(ks, t, w)





def felder(t):
    """Liste der Felder je Bild: (rect, fa, fb, ue, rahmen)."""
    for a, b, fo, fu, bleibt, d_ein, d_aus in TEIL:
        if a <= t < b + d_aus:
            if t < a + d_ein:
                q = weich((t - a) / d_ein)
                grenzen = [s_[0] for s_ in SZ]; iv = max(j for j, g in enumerate(grenzen) if g < a - 1e-9)
                mitte = [0, 0.5 * q, 1, 1 - 0.5 * q]
                return [(lerp_rect(OBEN_ZU, OBEN, q), fo, None, None, 1), (mitte, SZ[iv][1], None, None, 1),
                        (lerp_rect(UNTEN_ZU, UNTEN, q), fu, None, None, 1)]
            if t < b:
                return [(OBEN, fo, None, None, 1), (UNTEN, fu, None, None, 1)]
            q = weich((t - b) / d_aus)
            if bleibt == "o":
                return [(lerp_rect(OBEN, VOLL, q), fo, None, None, 1), (lerp_rect(UNTEN, UNTEN_ZU, q), fu, None, None, 1)]
            return [(lerp_rect(OBEN, OBEN_ZU, q), fo, None, None, 1), (lerp_rect(UNTEN, VOLL, q), fu, None, None, 1)]
    grenzen = [s[0] for s in SZ]
    i = max(j for j, g in enumerate(grenzen) if g <= t + 1e-9)
    for j in (i, i + 1):
        if 1 <= j < len(SZ) and UE.get(j):
            art, dauer, ex = UE[j]
            g0 = grenzen[j] - dauer / 2
            if g0 <= t < g0 + dauer:
                return [(VOLL, SZ[j - 1][1], SZ[j][1], (art, (t - g0) / dauer, ex), 0)]
    return [(VOLL, SZ[i][1], None, None, 0)]

# ------------------------------------------------------------------ Projektion (Blender-Kamera -> Bild 0..1, y oben)
def projiziere(k, p, asp=1080 / 1920):
    o, z = k["o"], k["z"]
    f = [z[i] - o[i] for i in range(3)]; L = math.sqrt(sum(v * v for v in f)); f = [v / L for v in f]
    r = [f[1], -f[0], 0.0]
    Lr = math.hypot(r[0], r[1]) or 1; r = [r[0] / Lr, r[1] / Lr, 0.0]
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    d = [p[i] - o[i] for i in range(3)]
    zc = sum(d[i] * f[i] for i in range(3))
    if zc <= 0.01:
        return None
    th = math.tan(math.radians(k["f"]) / 2)
    x = sum(d[i] * r[i] for i in range(3)) / zc / (th * asp)
    y = sum(d[i] * u[i] for i in range(3)) / zc / th
    return [0.5 + x / 2, 0.5 + y / 2]


def kam_rechts(k):
    o, z = k["o"], k["z"]
    fx, fy = z[0] - o[0], z[1] - o[1]; L = math.hypot(fx, fy) or 1
    return fy / L, -fx / L


def pan(k, grad, dir_):
    o, z = k["o"], list(k["z"])
    dx, dy, dz = z[0] - o[0], z[1] - o[1], z[2] - o[2]
    a = math.radians(grad)
    if dir_[0]:
        a *= -dir_[0]
        ca, sa = math.cos(a), math.sin(a)
        dx, dy = dx * ca - dy * sa, dx * sa + dy * ca
    if dir_[1]:
        h = math.hypot(dx, dy); el = math.atan2(dz, h) + math.radians(grad) * dir_[1]
        el = max(-1.45, min(1.45, el)); L = math.sqrt(dx * dx + dy * dy + dz * dz)
        dz = L * math.sin(el); s = L * math.cos(el) / (h or 1); dx *= s; dy *= s
    return dict(k, z=[o[0] + dx, o[1] + dy, o[2] + dz])


def ist_gespiegelt(f, k):
    if f.get("hd") is None:
        return False
    rx, ry = kam_rechts(k)
    return (f["hd"][0] * rx + f["hd"][1] * ry) < 0


def anker_welt(f, m, k):
    """Sprite-Punkt m (Meter, Fusspunkt-relativ, ungespiegelt) -> Welt; Ebene zur Kamera gedreht (wie szene.js), Sitztafel beachtet."""
    dx, dy = k["o"][0] - f["x"], k["o"][1] - f["y"]; L = math.hypot(dx, dy) or 1
    rx, ry = -dy / L, dx / L
    sk = f.get("sk", 1.0)
    mx = m[0] * sk * (-1 if ist_gespiegelt(f, k) else 1); my = m[1] * sk
    x = f["x"] + rx * mx + (f.get("in_blase") or 0) * kam_rechts(k)[0]
    y = f["y"] + ry * mx + (f.get("in_blase") or 0) * kam_rechts(k)[1]
    kn = f.get("kn")
    if kn:
        if my >= kn["hi"]:
            dep, z = kn["d"], kn["hz"] + (my - kn["hi"])
        elif my >= kn["ki"]:
            q = (my - kn["ki"]) / max(1e-6, kn["hi"] - kn["ki"]); dep, z = kn["d"] * q, kn["kz"] + (kn["hz"] - kn["kz"]) * q
        else:
            dep, z = 0.0, my * kn["kz"] / max(1e-6, kn["ki"])
        return (x, y + dep, z)
    return (x, y, f["zz"] + my)


ABSTAND_LOG = []


def abstand(k, figs, te):
    """Kamera >= 0,3 m vom Kopf (A4): Kopfmitte, Mindestabstand 0,45 m (Elefant 0,9 m). POV-Einstellungen ohne Figuren."""
    o = list(k["o"])
    for f in figs:
        if f.get("kopf") is None or f.get("in_blase") is not None:
            continue
        c = [f["x"], f.get("ky", f["y"]), f["kopf"]]
        d = [o[i] - c[i] for i in range(3)]; r_ = math.sqrt(sum(v * v for v in d))
        soll = 0.9 if f["f"].startswith("elefant") else 0.45
        if r_ < soll:
            if r_ < 1e-6:
                d, r_ = [0, -1, 0], 1.0
            ABSTAND_LOG.append((round(te, 3), f["f"], round(r_, 3)))
            o = [c[i] + d[i] / r_ * soll for i in range(3)]
    return dict(k, o=o)


def sprite_key(f, zu):
    s = json.dumps([f, zu], sort_keys=True, ensure_ascii=False)
    return hashlib.md5(s.encode("utf-8")).hexdigest()[:16]


def r4(v):
    return [round(x, 4) for x in v]


def einstellung(fn, t, mod=None):
    sh = fn(t)
    k = abstand(sh["k"], sh["figs"], t)
    if mod:
        k = mod(k)
    sh["k"] = k
    return sh


def ue_mods(art, p, ex):
    modA = modB = None
    if art == "wisch":
        pa = ex.get("pan", 25)
        modA = lambda k: pan(k, pa * weich(p) ** 1.5, ex["dir"])          # noqa: E731
        modB = lambda k: pan(k, -pa * (1 - weich(p)) ** 1.5, ex["dir"])   # noqa: E731
    elif art in ("match", "iris", "licht"):
        modA = lambda k: dict(k, f=k["f"] * (1 - 0.15 * weich(p)))         # noqa: E731
        modB = lambda k: dict(k, f=k["f"] * (0.88 + 0.12 * weich(p)))      # noqa: E731
    return modA, modB


def feld(fa, fb, t, ue):
    if fb is None:
        return [einstellung(fa, t)], None
    art, p, ex = ue
    modA, modB = ue_mods(art, p, ex)
    sha = einstellung(fa, t, modA); shb = einstellung(fb, t, modB)
    u = dict(art=art, p=round(p, 4))
    if art == "wisch":
        u["dir"] = list(ex["dir"])
    return [sha, shb], u


def lerp_rect(a, b, q):
    return [round(x + (y - x) * q, 4) for x, y in zip(a, b)]



def bauen(nur=None):
    return bauen_von(range(N) if nur is None else nur)


def bauen_von(nrs, tzeit=None):
    bilder, auftrag = [], {}
    for n in nrs:
        t = n / FPS if tzeit is None else tzeit(n)
        b = dict(t=round(t, 4), n=n, p=[], a={})
        for rect, fa, fb, ue, rahmen in felder(t):
            liste, u = feld(fa, fb, t, ue)
            pf = dict(r=rect, sh=[])
            if u:
                pf["ue"] = u
            if rahmen:
                pf["ra"] = 1
            for si, sh in enumerate(liste):
                fl = []
                rx, ry = kam_rechts(sh["k"])
                for f in sh["figs"]:
                    if f is None:
                        continue
                    sp = ist_gespiegelt(f, sh["k"])
                    zu = {k_: v for k_, v in f["zu"].items() if v is not None}
                    key = sprite_key(f["f"], zu)
                    auftrag[key] = (f["f"], zu)
                    x, y = f["x"], f["y"]
                    if f.get("in_blase") is not None:
                        x += rx * f["in_blase"]; y += ry * f["in_blase"]
                    e = dict(s=key, x=round(x, 4), y=round(y, 4), zz=round(f["zz"], 4), vor=f["vor"], f=f["f"], h=f.get("h", 1.0))
                    if f["bl"]:
                        e["bl"] = round(f["bl"], 3)
                    if sp:
                        e["sp"] = 1
                    if f["gr"]:
                        e["gr"] = 1
                    if f["sk"] != 1:
                        e["sk"] = round(f["sk"], 4)
                    if f["ro"]:
                        e["ro"] = f["ro"]
                    if f["um"]:
                        e["um"] = f["um"]
                    if f["kipp"]:
                        e["rz"] = round(math.radians(f["kipp"]) * (1 if not sp else -1), 4)
                    if f.get("kopf") is not None:
                        e["kz"] = round(f["kopf"], 3)
                    if f.get("ky") is not None:
                        e["ky"] = round(f["ky"], 3)
                    if f.get("kn"):
                        e["kn"] = f["kn"]
                    fl.append(e)
                    # Anker fuer overlay.py (nur die sichtbare Einstellung: ohne Uebergang bzw. die neue)
                    if f.get("an") and (u is None or si == len(liste) - 1):
                        asp = (rect[2] - rect[0]) * 1080 / ((rect[3] - rect[1]) * 1920)
                        for nm, mpt in f["an"].items():
                            q = projiziere(sh["k"], anker_welt(f, mpt, sh["k"]), asp)
                            if q:
                                b["a"][nm] = [round(rect[0] + q[0] * (rect[2] - rect[0]), 4), round(rect[1] + (1 - q[1]) * (rect[3] - rect[1]), 4)]
                k = sh["k"]
                pf["sh"].append(dict(k=dict(o=r4(k["o"]), z=r4(k["z"]), f=round(k["f"], 3)), hi=r4(sh["hi"]), ort=sh["ort"], w=sh["w"], f=fl))
            b["p"].append(pf)
        bilder.append(b)
    return auftrag, bilder


def speichern(bilder, name="film.json"):
    info = dict(bilder=len(bilder), fps=FPS, dauer=DAUER)
    (P / "daten").mkdir(exist_ok=True)
    (P / "daten" / name).write_text(json.dumps(dict(info=info, bilder=bilder), separators=(",", ":"), ensure_ascii=False), encoding="utf-8")


# ==================================================================== Sprites zeichnen (zugeschnitten, wie arm01)
def _job(teil):
    import cairo
    import numpy as np
    from PIL import Image
    from sprite import zeichne_sprite
    out = []
    for key, f, zu in teil:
        import sprite as _SP
        K = int(os.environ.get("STIL_SKAL", os.environ.get("MEER_SKAL", "2"))); _SP.SKAL = K; w, h = 1620 * K, 1500 * K
        try:
            sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
            m = zeichne_sprite(f, zu, None, surface=sf)
        except Exception as e:
            out.append((key, dict(fehler=repr(e)[:300]))); continue
        sf.flush()
        a = np.ndarray((h, sf.get_stride() // 4, 4), np.uint8, sf.get_data())[:, :w]
        ys, xs = np.where(a[:, :, 3] > 3)
        if len(xs):
            x0, x1, y0, y1 = max(0, xs.min() - 2 * K), min(w, xs.max() + 3 * K), max(0, ys.min() - 2 * K), min(h, ys.max() + 3 * K)
            x0, y0 = x0 - x0 % K, y0 - y0 % K; x1, y1 = x1 + (-x1) % K, y1 + (-y1) % K
        else:
            x0, x1, y0, y1 = 0, 2, 0, 2
        im = Image.frombuffer("RGBA", (w, h), bytes(sf.get_data()), "raw", "BGRa", sf.get_stride(), 1)
        im = im.crop((int(x0), int(y0), int(x1), int(y1)))
        if float(os.environ.get("WEISS", "0") or 0) > 0:      # hellere Figuren (Probe 14.12.), Standard 0 = aus
            im = _weisser(im, float(os.environ["WEISS"]))
        im.save(P / f"{SPR}/{key}.png", compress_level=1)
        mm = dict(box=[int(x0) // K, int(y0) // K, int(x1) // K, int(y1) // K], fuss=list(m.get("fuss", [810, 1370])), pxm=m.get("px_je_m", 575.57))
        for k in ("kopf_kasten", "nase", "kopf", "auge", "ohr_stich"):
            if m.get(k) is not None:
                mm[k] = [round(v, 1) for v in m[k]]
        out.append((key, mm))
    return out




def _weisser(im, w):
    """Helle Flaechen (Haut, Weiss, Glanz) heller/neutraler; dunkle Linien, Augen, Mund bleiben (Gewicht nach Helligkeit)."""
    import numpy as np
    from PIL import Image
    a = np.asarray(im).astype(np.float32) / 255
    c = a[..., :3]
    lu = c @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    t = np.clip((lu - 0.42) / 0.30, 0, 1); g = (t * t * (3 - 2 * t))[..., None]
    grau = lu[..., None]
    c2 = c + (grau - c) * (0.5 * w) * g                  # Farbstich (Creme/Rosa) etwas zurueck
    c2 = 1 - (1 - c2) * (1 - w * g)                       # Richtung Weiss, Verhaeltnis der Schattierung bleibt
    hi = np.clip((lu - 0.90) / 0.08, 0, 1)[..., None]     # Glanzpunkt kraeftiger
    c2 = c2 + (1 - c2) * hi * min(1.0, 2.5 * w)
    a[..., :3] = c2
    return Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8), "RGBA")


def sprites(auftrag, prozesse=3):
    import time
    from multiprocessing import Pool
    (P / SPR).mkdir(parents=True, exist_ok=True)
    mp = P / SPR / "meta.json"
    meta = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
    fehlt = [(k, f, zu) for k, (f, zu) in auftrag.items() if k not in meta or not (P / f"{SPR}/{k}.png").exists()]
    print("zu zeichnen:", len(fehlt), flush=True)
    t0 = time.time()
    teile = [fehlt[i:i + 12] for i in range(0, len(fehlt), 12)]
    fehler = []
    with Pool(prozesse, maxtasksperchild=30) as pool:
        for j, res in enumerate(pool.imap_unordered(_job, teile)):
            for k, mm in res:
                if "fehler" in mm:
                    fehler.append((k, auftrag[k][0], mm["fehler"]))
                else:
                    meta[k] = mm
            if j % 50 == 0:
                print(f"  {j * 12}/{len(fehlt)}  {time.time() - t0:.0f} s  Fehler {len(fehler)}", flush=True)
                mp.write_text(json.dumps(meta, separators=(",", ":")), encoding="utf-8")
    if fehler:
        print("Fehler beim Zeichnen:", len(fehler), fehler[:6])
    mp.write_text(json.dumps(meta, separators=(",", ":")), encoding="utf-8")
    print(f"Sprites fertig in {time.time() - t0:.0f} s", flush=True)


def main():
    if "--probe" in sys.argv:
        nrs = [int(x) for x in sys.argv[sys.argv.index("--probe") + 1].split(",")]
        auftrag, bilder = bauen(nrs)
        speichern(bilder, "film_probe.json")
        print("Probe:", len(bilder), "Bilder, Sprites", len(auftrag))
        sprites(auftrag, prozesse=int(os.environ.get("PROZ", "4")))
        return
    auftrag, bilder = bauen()
    speichern(bilder)
    (P / "ausgabe").mkdir(exist_ok=True)
    with open(P / "ausgabe/abstand_log.txt", "w", encoding="utf-8") as fh:
        fh.write(f"Kamera-Abstandshalter: {len(ABSTAND_LOG)} Korrekturen\n" + "".join(f"{e}\n" for e in ABSTAND_LOG))
    print("Bilder", N, "Sprites (eindeutig)", len(auftrag), "Abstand-Korrekturen", len(ABSTAND_LOG))
    if "--sprites" in sys.argv:
        sprites(auftrag, prozesse=int(os.environ.get("PROZ", "4")))
