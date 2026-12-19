"""figur_rc.ausschnitt_teleport - Ausschneiden fuer den Film TELEPORT (weisse Kopfscheibe OHNE dunklen Ring, Haare/Kappe als eigene Farbflaeche).
Eigene Datei, damit ausschnitt.py (Eddie-Bibliothek, dunkler Umrissring) unveraendert bleibt. cv2/numpy, ohne bpy, ohne Modell.

Ablauf je Frame:  untertitel_weg  ->  finde()  (Haar-/Kappenfarbe  ->  weisser Kopf darunter)  ->  kopf_sprite / haar_sprite / rumpf_sprite.
Alle Sprites: BGRA, Alpha = gefuellte Flaeche + duenner dunkler Umriss (Original-Pixel), weicher Rand.
"""
import cv2, numpy as np
from . import ausschnitt as A   # nur LESEN (untertitel_weg, lies_frame); nichts dort veraendert

# HSV-Bereiche (OpenCV: H 0-179) je Figurentyp: Haar/Kappe und Rumpf-Kleidung
KIND = {
    "prot":   dict(haar=((3, 45, 35), (26, 255, 135)),   rumpf=((118, 50, 150), (150, 255, 255))),    # eckiges braunes Haar, lila Pullover
    "kappe":  dict(haar=((100, 90, 80), (122, 255, 235)), rumpf=((50, 60, 80), (80, 255, 255))),     # blaue Kappe, gruener Hoodie
    "gelb":   dict(haar=((15, 120, 150), (35, 255, 255)), rumpf=((70, 40, 60), (100, 255, 255))),    # gelbe Kappe, tuerkis/gruen
    "beanie": dict(haar=((100, 90, 60), (125, 255, 235)), rumpf=((15, 100, 120), (35, 255, 255))),   # blaue Muetze, gelbe Jacke
    "oma":    dict(haar=((0, 0, 150), (179, 45, 235)),    rumpf=((150, 30, 150), (179, 200, 255))),  # helles Haar, rosa Kleid
}


def _fill(m):
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    o = np.zeros_like(m); cv2.drawContours(o, cs, -1, 1, -1); return o


def weiss_maske(hsv, v=185, s=75):
    w = ((hsv[..., 2] > v) & (hsv[..., 1] < s)).astype(np.uint8)
    return cv2.morphologyEx(w, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))


def finde(cl, kind, hint=None, radius=170, amin=250, seed=None, tol=26, win=230):
    """Haar/Kappe-Komponente (Farbe) + weisse Kopfscheibe darunter. hint=(x,y) ~Kopfmitte begrenzt die Suche (Pixel, Vollbild).
    Liefert Liste dict(kind, haar, kopf, hb=(x,y,w,h) Kopf, hh=(x,y,w,h) Haar); Masken voll gross (uint8 0/1, gefuellt)."""
    K = KIND[kind]; hsv = cv2.cvtColor(cl, cv2.COLOR_BGR2HSV)
    hm = cv2.inRange(hsv, np.array(K["haar"][0]), np.array(K["haar"][1]))
    # Oeffnen trennt Haar/Kappe von angrenzenden gleichfarbigen Flaechen (Pod-Glas, Pflaster, Baenke)
    hm = cv2.morphologyEx(hm, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8) if kind == "kappe" else np.ones((7, 7), np.uint8))
    hm = cv2.morphologyEx(hm, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) // 255
    if seed is not None:        # Kappe/Haar per Farbflut ab Startpunkt (in einem Fenster), wenn gleichfarbige Flaechen (Pod-Glas) anhaengen
        H_, W_ = cl.shape[:2]; x0_, y0_ = max(0, seed[0] - win), max(0, seed[1] - win); x1_, y1_ = min(W_, seed[0] + win), min(H_, seed[1] + win)
        sub = cl[y0_:y1_, x0_:x1_].copy(); fm = np.zeros((sub.shape[0] + 2, sub.shape[1] + 2), np.uint8)
        cv2.floodFill(sub, fm, (seed[0] - x0_, seed[1] - y0_), (0, 0, 0), (tol,) * 3, (tol,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8) | cv2.FLOODFILL_FIXED_RANGE)
        hm = np.zeros(cl.shape[:2], np.uint8); hm[y0_:y1_, x0_:x1_] = fm[1:-1, 1:-1]
        hm = cv2.morphologyEx(hm, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); hint = None
    wm = weiss_maske(hsv)
    nw, wlab = cv2.connectedComponents(wm, connectivity=4)
    n, lab, st, cen = cv2.connectedComponentsWithStats(hm, connectivity=8)
    res = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < amin or w > 420 or h > 260 or w < 20: continue
        if hint and not (abs(cen[i][0] - hint[0]) < radius and abs(cen[i][1] - hint[1]) < radius * 1.2): continue
        best = None
        for yy0, yy1 in ((y + h - int(0.25 * h), y + h + int(0.9 * w)), (y + int(0.5 * h), y + h + int(1.2 * w))):
            strip = wlab[max(0, yy0):yy1, x + int(0.1 * w):x + int(0.9 * w) + 1]
            v = strip[strip > 0]
            if v.size > 30: best = int(np.bincount(v).argmax()); break
        if not best: continue
        head = (wlab == best).astype(np.uint8); ys, xs = np.where(head)
        if len(xs) < 150: continue
        hw = int(xs.max() - xs.min() + 1); hh = int(ys.max() - ys.min() + 1)
        if not (0.55 < hw / w < 2.2) or not (0.4 < hh / hw < 1.6) or hw > 700: continue
        haar = _fill((lab == i).astype(np.uint8))
        kopf = cv2.fillConvexPoly(np.zeros_like(head), cv2.convexHull(np.column_stack([xs, ys]).astype(np.int32)), 1)   # konvex: Augen am Haaransatz bleiben drin
        # Plausibilitaet: Scheibe rund (nicht Karte/Rechteck), Augen/Mund (dunkle Pixel) darin, Haar liegt direkt darueber
        fr = kopf.sum() / (np.pi * (hw / 2.0) ** 2)
        if not (0.5 < fr < 1.02): continue
        if int(((hsv[..., 2] < 120) & (kopf > 0)).sum()) < 0.004 * kopf.sum(): continue
        if abs((y + h) - int(ys.min())) > 0.4 * hw: continue
        ov = min(x + w, int(xs.max())) - max(x, int(xs.min()))
        if ov < 0.6 * min(w, hw): continue
        res.append(dict(kind=kind, haar=haar, kopf=kopf, hb=(int(xs.min()), int(ys.min()), hw, hh), hh=(int(x), int(y), int(w), int(h))))
    return res


def _kontur_alpha(m, t, weich=0.9):
    """Maske -> weicher Alpha-Kanal inkl. t Pixel Umriss ausserhalb."""
    d = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * t + 1, 2 * t + 1)))
    a = cv2.GaussianBlur(d.astype(np.float32), (0, 0), weich)
    return np.clip(a * 1.15 - 0.05, 0, 1)


def _bgra(cl, alpha, margin=3):
    ys, xs = np.where(alpha > 0.02)
    if len(xs) == 0: return None
    x0, x1, y0, y1 = max(0, xs.min() - margin), xs.max() + 1 + margin, max(0, ys.min() - margin), ys.max() + 1 + margin
    out = np.dstack([cl[y0:y1, x0:x1], (alpha[y0:y1, x0:x1] * 255).astype(np.uint8)])
    return out, (int(x0), int(y0))


def kreis(d):
    """Kopfkreis (cx,cy,r,t): r=halbe Breite der weissen Scheibe, cy so, dass der untere Rand passt."""
    x, y, w, h = d["hb"]; r = w / 2.0
    t = max(3, int(round(0.05 * r)))
    return dict(cx=x + r, cy=y + h - r, r=r, t=t)


def kopf_sprite(cl, d):
    """Weisse Scheibe mit Gesicht + Umriss. Die vom Haar verdeckte Stirn wird mit Kopffarbe ergaenzt (flach)."""
    k = kreis(d); t = k["t"]
    m = d["kopf"].copy()
    # Stirn unter dem Haar: je Spalte vom oberen Kreisrand bis zum ersten Kopfpixel mit Kopffarbe auffuellen (glatte Rundung)
    H_, W_ = m.shape
    yy, xx = np.mgrid[:H_, :W_]
    disc = np.hypot(xx - k["cx"], yy - k["cy"]) < k["r"] * 0.99
    first = np.where(m.any(axis=0), m.argmax(axis=0), H_)            # erste Kopfzeile je Spalte
    above = (yy < first[None, :]) & disc
    farbe = np.median(cl[(d["kopf"] > 0)], axis=0) if (d["kopf"] > 0).any() else np.array([245, 245, 245])
    img = cl.copy(); img[above] = farbe
    m2 = np.maximum(m, above.astype(np.uint8))
    a = _kontur_alpha(m2, t)
    spr = _bgra(img, a)
    return spr, k


def haar_sprite(cl, d):
    k = kreis(d); t = k["t"]
    a = _kontur_alpha(d["haar"], t)
    # Alpha nur ausserhalb des Kopfes voll, ueber dem Kopf bleibt der Rand (Umriss unten)
    return _bgra(cl, a), k


def rumpf_sprite(cl, d, kind, hoehe=3.2, breite=1.1):
    """Rumpf (Kleidung + Umriss) unter dem Kopf: Farbmaske, groesste Komponente, Loecher (Ausweis) gefuellt."""
    K = KIND[kind]; hsv = cv2.cvtColor(cl, cv2.COLOR_BGR2HSV); k = kreis(d)
    m = cv2.inRange(hsv, np.array(K["rumpf"][0]), np.array(K["rumpf"][1])) // 255
    H, W = m.shape; x0 = int(max(0, k["cx"] - breite * 2 * k["r"])); x1 = int(min(W, k["cx"] + breite * 2 * k["r"]))
    y0 = int(max(0, k["cy"] + 0.5 * k["r"])); y1 = int(min(H, k["cy"] + k["r"] + hoehe * k["r"]))
    w = np.zeros_like(m); w[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    w = cv2.morphologyEx(w, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(w, connectivity=8)
    if n < 2: return None
    # Komponente, die dem Kopf am naechsten liegt und gross ist
    cand = sorted(range(1, n), key=lambda i: -st[i][4])[:3]
    cand = [i for i in cand if st[i][4] > 0.6 * k["r"] ** 2]
    if not cand: return None
    i = min(cand, key=lambda i: abs(cen[i][0] - k["cx"]) + 0.3 * abs(cen[i][1] - (k["cy"] + 1.6 * k["r"])))
    body = _fill((lab == i).astype(np.uint8))
    body[(d["kopf"] > 0) | (d["haar"] > 0)] = 0
    a = _kontur_alpha(body, max(3, k["t"]))
    return _bgra(cl, a), k


def speichere(pfad, bgra):
    cv2.imwrite(str(pfad), bgra, [cv2.IMWRITE_PNG_COMPRESSION, 6])
