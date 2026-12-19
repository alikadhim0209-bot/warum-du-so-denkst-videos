"""figur_rc.ausschnitt - schneidet Figuren/Koepfe/Rumpf aus den Original-Videos (cv2/numpy, ohne bpy).
Kopf: Hautfarbe-Blob ab Startpunkt -> Loecher fuellen -> RANSAC-Kreis (robust gegen Hutkante) -> Scheibe mit Umriss, Alpha weich.
"""
import cv2, numpy as np, math, random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "productions" / "_sprites"
SKIN_V, SKIN_S = 200, 55


def lies_frame(video, idx):
    cap = cv2.VideoCapture(str(video)); cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx)); ok, im = cap.read(); cap.release()
    return im if ok else None


def video_frames(video, step=5, start=0, stop=None):
    cap = cv2.VideoCapture(str(video)); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); stop = stop or n
    i = 0
    while True:
        ok, im = cap.read()
        if not ok or i >= stop: break
        if i >= start and (i - start) % step == 0: yield i, im
        i += 1
    cap.release()


def _ransac_kreis(pts, R0=None, it=400, rng=random.Random(1)):
    best = None
    n = len(pts)
    if n < 30: return None
    for _ in range(it):
        a, b, c = pts[rng.randrange(n)], pts[rng.randrange(n)], pts[rng.randrange(n)]
        d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
        if abs(d) < 1e-6: continue
        ux = ((a @ a) * (b[1] - c[1]) + (b @ b) * (c[1] - a[1]) + (c @ c) * (a[1] - b[1])) / d
        uy = ((a @ a) * (c[0] - b[0]) + (b @ b) * (a[0] - c[0]) + (c @ c) * (b[0] - a[0])) / d
        r = math.hypot(a[0] - ux, a[1] - uy)
        if R0 and not (0.6 * R0 < r < 1.5 * R0): continue
        err = np.abs(np.hypot(pts[:, 0] - ux, pts[:, 1] - uy) - r)
        inl = err < max(2.0, 0.04 * r)
        s = inl.sum()
        if best is None or s > best[0]: best = (s, ux, uy, r, inl)
    if best is None: return None
    inl = best[4]; p = pts[inl]
    A = np.c_[2 * p[:, 0], 2 * p[:, 1], np.ones(len(p))]; bb = (p ** 2).sum(1)
    sol = np.linalg.lstsq(A, bb, rcond=None)[0]
    cx, cy = sol[0], sol[1]; r = math.sqrt(max(sol[2] + cx * cx + cy * cy, 1))
    return cx, cy, r, best[0] / n


def haut_maske(im, seed, tol=24):
    """Hautfarbe: Lab-Abstand zur Farbe am Startpunkt, zusammenhaengende Flaeche, Loecher gefuellt."""
    H, W = im.shape[:2]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    hsv_all = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    sx, sy = int(seed[0]), int(seed[1])
    r = 40
    x0, x1, y0, y1 = max(0, sx - r), min(W, sx + r), max(0, sy - r), min(H, sy + r)
    hsv = cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    ok = (hsv[..., 2] > SKIN_V) & (hsv[..., 1] < SKIN_S)
    if ok.sum() < 20: return None
    ys, xs = np.nonzero(ok)
    d = (xs + x0 - sx) ** 2 + (ys + y0 - sy) ** 2; k = d.argmin()
    sx, sy = xs[k] + x0, ys[k] + y0
    ref = np.median(lab[max(0, sy - 3):sy + 4, max(0, sx - 3):sx + 4].reshape(-1, 3), axis=0)
    dist = np.linalg.norm(lab - ref, axis=2)
    m = ((hsv_all[..., 2] > SKIN_V) & (hsv_all[..., 1] < SKIN_S)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lb = cv2.connectedComponents(m, connectivity=4)
    if lb[sy, sx] == 0: return None
    m = (lb == lb[sy, sx]).astype(np.uint8)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cnts, key=cv2.contourArea)
    f = np.zeros_like(m); cv2.drawContours(f, [c], -1, 1, -1)
    return f, c.reshape(-1, 2).astype(np.float64), ref


def kopf_finden(im, seed, R0=None):
    """-> dict(cx,cy,r(innen),t(Umriss),ring,fit) oder None."""
    res = haut_maske(im, seed)
    if res is None: return None
    f, pts, ref = res
    area = f.sum()
    if area < 1500: return None
    k = _ransac_kreis(pts, R0)
    if k is None: return None
    cx, cy, r, frac = k
    H, W = im.shape[:2]
    # Ring: Anteil dunkler Pixel knapp ausserhalb des Kreises (Umriss)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    ang = np.linspace(0, 2 * math.pi, 180, endpoint=False)
    t = max(3, int(round(0.055 * r)))
    dk = []
    for a in ang:
        x = int(cx + (r + t * 0.5) * math.cos(a)); y = int(cy + (r + t * 0.5) * math.sin(a))
        if 0 <= x < W and 0 <= y < H: dk.append(hsv[y, x, 2] < 90)
    ring = float(np.mean(dk)) if dk else 0
    return dict(cx=cx, cy=cy, r=r, t=t, ring=ring, fit=frac, haut=ref, maske=f)


def scheibe(im, k, extra=0):
    """Kopfscheibe (Innenkreis + Umriss) als BGRA. Rueckgabe (bgra, (x0,y0))."""
    H, W = im.shape[:2]
    ro = k["r"] + k["t"] + 0.5 + extra
    x0, y0 = int(math.floor(k["cx"] - ro - 2)), int(math.floor(k["cy"] - ro - 2))
    s = int(math.ceil(2 * ro + 4))
    out = np.zeros((s, s, 4), np.uint8)
    sx0, sy0 = max(0, x0), max(0, y0); sx1, sy1 = min(W, x0 + s), min(H, y0 + s)
    out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0, :3] = im[sy0:sy1, sx0:sx1]
    yy, xx = np.mgrid[0:s, 0:s]
    d = np.hypot(xx + x0 - k["cx"], yy + y0 - k["cy"])
    a = np.clip(ro - d, 0, 1)            # 1px weicher Rand
    out[..., 3] = (a * 255).astype(np.uint8)
    return out, (x0, y0)


def unter_hut_reparieren(bgra, k, x0, y0, im):
    """Alles in der Kopfscheibe, was nicht zum Kopf gehoert (Hutteile): wird mit Hautfarbe gefuellt.
    Erkennt Kopfflaeche = Hautmaske (Loecher gefuellt) + Umriss; Rest innerhalb r -> Haut."""
    s = bgra.shape[0]
    m = k["maske"]
    cx, cy, r = k["cx"], k["cy"], k["r"]
    yy, xx = np.mgrid[0:s, 0:s]
    d = np.hypot(xx + x0 - cx, yy + y0 - cy)
    inner = d < r - 1
    H, W = m.shape
    sub = np.zeros((s, s), np.uint8)
    sx0, sy0 = max(0, x0), max(0, y0); sx1, sy1 = min(W, x0 + s), min(H, y0 + s)
    sub[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = m[sy0:sy1, sx0:sx1]
    sub = cv2.dilate(sub, np.ones((3, 3), np.uint8))
    fehl = inner & (sub == 0)
    if fehl.sum() > 0:
        haut = k["haut"]  # Lab
        bgr = cv2.cvtColor(np.uint8([[haut]]), cv2.COLOR_LAB2BGR)[0, 0]
        bgra[fehl, :3] = bgr
    return int(fehl.sum()), bgra


def alle_koepfe(im, rmin=45, ring_min=0.55, fit_min=0.3):
    """Findet alle Koepfe (grosser heller Kreis mit dunklem Umriss). Liefert Liste von kopf_finden-Dicts."""
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    sk = ((hsv[..., 2] > SKIN_V) & (hsv[..., 1] < SKIN_S)).astype(np.uint8)
    sk = cv2.morphologyEx(sk, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cnts, _ = cv2.findContours(sk, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    f = np.zeros_like(sk)
    for c in cnts:
        if cv2.contourArea(c) > 2500: cv2.drawContours(f, [c], -1, 1, -1)
    dt = cv2.distanceTransform(f, cv2.DIST_L2, 5)
    res = []
    used = np.zeros_like(f)
    for _ in range(12):
        dt2 = dt * (1 - used)
        v = dt2.max()
        if v < rmin * 0.55: break
        y, x = np.unravel_index(dt2.argmax(), dt2.shape)
        cv2.circle(used, (int(x), int(y)), int(v * 1.6), 1, -1)
        k = kopf_finden(im, (x, y), R0=v * 1.15)
        if k is None or k["r"] < rmin or k["ring"] < ring_min or k["fit"] < fit_min: continue
        if any(math.hypot(k["cx"] - o["cx"], k["cy"] - o["cy"]) < 0.5 * o["r"] for o in res): continue
        res.append(k)
    return res


def kopf_sprite(im, k):
    """Kopf-Sprite (BGRA) + Versatz. Alpha = gefuellte Haut-Flaeche (Gesicht inklusive) + Umriss.
    Unter dem Hut verdeckte Kappe wird mit Hautfarbe aus dem Kreis ergaenzt (k['hut']=True)."""
    H, W = im.shape[:2]
    m = k["maske"]; cx, cy, r, t = k["cx"], k["cy"], k["r"], k["t"]
    ys, xs = np.nonzero(m)
    top = ys.min()
    hut = top > cy - 0.82 * r                       # Oberkante fehlt -> Hut (oder Bildrand)
    full = m.copy()
    if hut:
        yy, xx = np.mgrid[0:H, 0:W]
        cap = (np.hypot(xx - cx, yy - cy) < r * 0.985) & (yy < cy)
        full = full | cap.astype(np.uint8)
    reg = cv2.dilate(full, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * t + 1, 2 * t + 1)))
    ys, xs = np.nonzero(reg)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    a = cv2.GaussianBlur(reg.astype(np.float32), (0, 0), 0.8)
    out = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    out[..., :3] = im[y0:y1, x0:x1]
    if hut:
        bgr = cv2.cvtColor(np.uint8([[k["haut"]]]), cv2.COLOR_LAB2BGR)[0, 0]
        fehl = (full[y0:y1, x0:x1] > 0) & (m[y0:y1, x0:x1] == 0) & (cv2.dilate(m, np.ones((2*t+1, 2*t+1), np.uint8))[y0:y1, x0:x1] == 0)
        out[fehl, :3] = bgr
    out[..., 3] = (a[y0:y1, x0:x1] * 255).astype(np.uint8)
    k["hut"] = bool(hut)
    return out, (x0, y0)


# ---------------------------------------------------------------- Kopf-Erkennung ueber Umrissring (robuster)
def _ring_score(dark, skin, cx, cy, r, t, ang_lo=-30, ang_hi=210):
    """Anteil dunkler Umrisspixel auf dem unteren Bogen + Hautanteil innen. (Winkel in Grad, y nach unten)"""
    H, W = dark.shape
    a = np.radians(np.arange(ang_lo, ang_hi, 4))
    hit = 0; n = 0
    for rr in (r + t * 0.5, r + t * 1.2):
        xs = (cx + rr * np.cos(a)).astype(int); ys = (cy + rr * np.sin(a)).astype(int)
        ok = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
        hit += dark[ys[ok], xs[ok]].sum(); n += ok.sum()
    return hit / max(n, 1)


def kopf_ring(im, rmin=45, rmax=330, thr=0.62):
    """Koepfe ueber Hough-Kandidaten + Ringverfeinerung. Liefert Liste dict(cx,cy,r,t,score,skin)."""
    H, W = im.shape[:2]
    s = 0.5
    sm = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY), (5, 5), 1.5)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    dark = (hsv[..., 2] < 95).astype(np.uint8)
    skin = ((hsv[..., 2] > SKIN_V - 25) & (hsv[..., 1] < SKIN_S + 25)).astype(np.uint8)
    cs = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=rmin * s * 0.6, param1=80, param2=26,
                          minRadius=int(rmin * s), maxRadius=int(rmax * s))
    out = []
    if cs is None: return out
    for x, y, r in cs[0][:40]:
        cx, cy, r = x / s, y / s, r / s
        best = None
        for dr in range(-9, 10, 3):
            for dx in range(-9, 10, 3):
                for dy in range(-9, 10, 3):
                    rr = r + dr; t = max(3, 0.055 * rr)
                    sc = _ring_score(dark, skin, cx + dx, cy + dy, rr, t)
                    if best is None or sc > best[0]: best = (sc, cx + dx, cy + dy, rr)
        sc, cx, cy, r = best
        # fein
        for _ in range(2):
            b2 = best
            for dr in (-2, -1, 0, 1, 2):
                for dx in (-2, -1, 0, 1, 2):
                    for dy in (-2, -1, 0, 1, 2):
                        rr = r + dr; t = max(3, 0.055 * rr)
                        s2 = _ring_score(dark, skin, cx + dx, cy + dy, rr, t)
                        if s2 > b2[0]: b2 = (s2, cx + dx, cy + dy, rr)
            best = b2; sc, cx, cy, r = best
        yy, xx = np.ogrid[:H, :W]
        x0, x1, y0, y1 = int(max(0, cx - r)), int(min(W, cx + r)), int(max(0, cy - r)), int(min(H, cy + r))
        sub = skin[y0:y1, x0:x1]; yy, xx = np.mgrid[y0:y1, x0:x1]
        inn = np.hypot(xx - cx, yy - cy) < r * 0.9
        sf = float(sub[inn].mean()) if inn.any() else 0
        ring2 = (np.hypot(xx - cx, yy - cy) > r + 2.2 * max(3, 0.055 * r)) & (np.hypot(xx - cx, yy - cy) < r + 3.8 * max(3, 0.055 * r))
        # Aussenband darf nicht Haut sein (sonst Auge/Gesichtsteil)
        xa0, xa1, ya0, ya1 = int(max(0, cx - 2 * r)), int(min(W, cx + 2 * r)), int(max(0, cy - 2 * r)), int(min(H, cy + 2 * r))
        yy2, xx2 = np.mgrid[ya0:ya1, xa0:xa1]
        dd = np.hypot(xx2 - cx, yy2 - cy); tt = max(3, 0.055 * r)
        band = (dd > r + 2.2 * tt) & (dd < r + 3.8 * tt)
        aus = float(skin[ya0:ya1, xa0:xa1][band].mean()) if band.any() else 0
        if sc >= thr and sf > 0.45 and aus < 0.5 and (cx - r > -0.1 * r and cx + r < W + 0.1 * r):
            out.append(dict(cx=cx, cy=cy, r=r, t=max(3, int(round(0.055 * r))), score=sc, skin=sf))
    out.sort(key=lambda d: -d["score"])
    keep = []
    for d in out:
        if all(math.hypot(d["cx"] - o["cx"], d["cy"] - o["cy"]) > 0.6 * min(d["r"], o["r"]) for o in keep): keep.append(d)
    return keep


def kopf_aus_kreis(im, c):
    """Ergaenzt einen kopf_ring-Treffer um Hautmaske (maske, haut) fuer kopf_sprite."""
    res = haut_maske(im, (c["cx"], c["cy"] + 0.35 * c["r"]))
    if res is None: return None
    f, pts, ref = res
    yy, xx = np.mgrid[:f.shape[0], :f.shape[1]]
    f = (f & (np.hypot(xx - c["cx"], yy - c["cy"]) < c["r"] * 1.03)).astype(np.uint8)
    if f.sum() < 0.4 * math.pi * c["r"] ** 2: return None
    k = dict(c); k["maske"] = f; k["haut"] = ref
    return k


# ---------------------------------------------------------------- Rumpf und Hut
def _umschlossen(im, win, dark_thr=85):
    """Alles im Fenster (x0,y0,x1,y1), was NICHT ueber nicht-dunkle Pixel mit dem Fensterrand verbunden ist
    (= von dunklem Umriss eingeschlossen oder dunkel selbst). Liefert Maske im Fenster."""
    x0, y0, x1, y1 = win
    sub = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)
    dark = (hsv[..., 2] < dark_thr).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    free = (1 - dark).astype(np.uint8)
    h, w = free.shape
    # Flutfuellung vom Rand: Rand-Pixel die frei sind -> Aussen
    ff = free.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    outside = np.zeros_like(free)
    seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    n, lb = cv2.connectedComponents(free, connectivity=4)
    border = set(lb[0, :]) | set(lb[-1, :]) | set(lb[:, 0]) | set(lb[:, -1])
    border.discard(0)
    out = np.isin(lb, list(border))
    return (~out).astype(np.uint8)


def _alpha(m, weich=0.9):
    return np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), weich) * 1.0, 0, 1)


def _bgra(im, m, win, schliesse=True):
    x0, y0, x1, y1 = win
    ys, xs = np.nonzero(m)
    if len(xs) == 0: return None
    a0, a1, b0, b1 = max(xs.min() - 2, 0), min(xs.max() + 3, m.shape[1]), max(ys.min() - 2, 0), min(ys.max() + 3, m.shape[0])
    out = np.zeros((b1 - b0, a1 - a0, 4), np.uint8)
    out[..., :3] = im[y0 + b0:y0 + b1, x0 + a0:x0 + a1]
    out[..., 3] = (_alpha(m)[b0:b1, a0:a1] * 255).astype(np.uint8)
    return out, (x0 + a0, y0 + b0)


def rumpf_sprite(im, k, breite=0.72, hoehe=1.05, mitte=1.95):
    """Rumpf (Kleidung + Umriss) per GrabCut mit Ellipsen-Vorgabe; ohne Kopfscheibe, Beine/Arme per Oeffnung abgeschnitten.
    -> (bgra,(x,y),info) oder None (abgeschnitten / unplausibel)."""
    H, W = im.shape[:2]
    cx, cy, r = k["cx"], k["cy"], k["r"]
    x0, x1 = int(cx - 1.25 * r), int(cx + 1.25 * r)
    y0, y1 = int(cy + 0.6 * r), int(cy + 3.5 * r)
    if x0 < 0 or x1 > W or y1 > H - 4 or y0 < 0: return None
    sub = np.ascontiguousarray(im[y0:y1, x0:x1])
    h, w = sub.shape[:2]
    yy, xx = np.mgrid[y0:y1, x0:x1]
    ex = (xx - cx) / (breite * r); ey = (yy - (cy + mitte * r)) / (hoehe * r)
    d = np.hypot(ex, ey)
    mask = np.full((h, w), cv2.GC_BGD, np.uint8)
    mask[d < 1.35] = cv2.GC_PR_BGD
    mask[d < 1.0] = cv2.GC_PR_FGD
    mask[d < 0.5] = cv2.GC_FGD
    mask[np.hypot(xx - cx, yy - cy) < r + k["t"]] = cv2.GC_BGD
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(sub, mask, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    except cv2.error:
        return None
    m = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * max(4, int(0.10 * r)) + 1,) * 2)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, kern)
    n, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n < 2: return None
    sx, sy = int(cx - x0), int(cy + mitte * r - y0)
    lab = lb[min(sy, h - 1), min(max(sx, 0), w - 1)]
    if lab == 0: lab = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
    m = (lb == lab).astype(np.uint8)
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for c, hh in zip(cs, hier[0]):
        if hh[3] >= 0 and cv2.contourArea(c) < 0.01 * m.size: cv2.drawContours(m, [c], -1, 1, -1)
    # Umriss zurueckholen: dunkle Pixel im Ring ausserhalb der Maske
    tt = int(k["t"] * 1.6) + 1
    dk = (cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)[..., 2] < 110).astype(np.uint8)
    ring = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * tt + 1, 2 * tt + 1))) & (1 - m)
    ring &= dk
    ring[np.hypot(xx - cx, yy - cy) < r + k["t"]] = 0
    m = cv2.morphologyEx(m | ring, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    # Rumpf ist ein rundlicher Block (konvex): Loecher/Buchten (Halfter, Griffe) mit konvexer Huelle schliessen
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = np.zeros_like(m); cv2.fillPoly(hull, [cv2.convexHull(max(cs, key=cv2.contourArea))], 1)
    lim = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(0.14 * r) + 1,) * 2))
    m = (hull & lim) | m
    m[np.hypot(xx - cx, yy - cy) < r + k["t"] * 0.6] = 0
    ys, xs = np.nonzero(m)
    bw = xs.max() - xs.min(); bh = ys.max() - ys.min()
    if xs.min() <= 1 or xs.max() >= w - 2 or ys.max() >= h - 3: return None
    if not (0.9 * r < bw < 2.0 * r and 1.2 * r < bh < 3.0 * r): return None
    res = _bgra(im, m, (x0, y0, x1, y1))
    return None if res is None else (res[0], res[1], dict(breite=int(bw), hoehe=int(bh)))


def hut_sprite(im, k):
    """Hut ueber dem Kopf. Zwei Wege (vereinigt): (A) vom Umriss umschlossene Flaeche, (B) Farbflut ab einem Punkt in der Krone
    + dunkler Umriss. Kopfhaut (k['maske']) wird abgezogen. -> (bgra,(x,y),info) oder None."""
    H, W = im.shape[:2]
    cx, cy, r = k["cx"], k["cy"], k["r"]
    x0, x1 = int(max(0, cx - 2.4 * r)), int(min(W, cx + 2.4 * r))
    y0, y1 = int(max(0, cy - 2.4 * r)), int(cy + 0.05 * r)
    if y1 - y0 < r: return None
    sub = im[y0:y1, x0:x1]
    h, w = sub.shape[:2]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)
    dark = (hsv[..., 2] < 110).astype(np.uint8)
    mA = _umschlossen(im, (x0, y0, x1, y1))
    # (B) Farbflut ab Kronenpunkt
    mB = np.zeros((h, w), np.uint8)
    top_y = None
    hm = k.get("maske")
    if hm is not None:
        ys, xs = np.nonzero(hm[y0:y1, x0:x1]); top_y = ys.min() if len(ys) else None
    px = int(cx - x0)
    lab = cv2.cvtColor(sub, cv2.COLOR_BGR2LAB).astype(np.float32)
    best_b = None
    for fy in (0.75, 0.85, 0.95, 1.05, 1.15, 1.3):
        py = int(cy - y0 - fy * r)
        if not (3 <= py < h - 3 and 3 <= px < w - 3): continue
        ref = np.median(lab[py - 3:py + 4, px - 3:px + 4].reshape(-1, 3), axis=0)
        near = (np.linalg.norm(lab - ref, axis=2) < 16).astype(np.uint8)
        near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lb = cv2.connectedComponents(near, connectivity=4)
        if lb[py, px] == 0: continue
        reg = (lb == lb[py, px]).astype(np.uint8)
        ys, xs = np.nonzero(reg)
        if xs.max() - xs.min() > 4.2 * r or ys.min() <= 1 or xs.min() <= 1 or xs.max() >= w - 2: continue
        if reg.sum() < 0.3 * r * r: continue
        if best_b is None or reg.sum() > best_b.sum(): best_b = reg
    if best_b is not None:
        mB = best_b
        tt = max(3, int(k["t"] * 1.3))
        ring = cv2.dilate(mB, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * tt + 1, 2 * tt + 1))) & dark
        mB = cv2.morphologyEx(mB | ring, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    def _versuch(m):
        if hm is not None:
            hsub = hm[y0:y1, x0:x1]
            hsub = cv2.dilate(hsub, np.ones((k["t"] + 1, k["t"] + 1), np.uint8))
            yy0, _x = np.mgrid[y0:y1, x0:x1]
            hsub = hsub * (yy0 > cy - 0.62 * r)      # Krone kann in der Hautmaske haengen: nur unterhalb der Hutkrempe abziehen
            m[hsub > 0] = 0
        yy, xx = np.mgrid[y0:y1, x0:x1]
        m[(yy > cy - 0.2 * r)] = 0
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        n, lb = cv2.connectedComponents(m, connectivity=8)
        best = None
        for i in range(1, n):
            comp = lb == i
            a = comp.sum()
            if a < 0.25 * r * r: continue
            ys, xs = np.nonzero(comp)
            if ys.max() < (cy - y0) - 1.3 * r: continue
            if best is None or a > best[0]: best = (a, i)
        if best is None: return None
        m = (lb == best[1]).astype(np.uint8)
        cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
        for c, hh in zip(cs, hier[0]):
            if hh[3] >= 0 and cv2.contourArea(c) < 0.05 * m.size: cv2.drawContours(m, [c], -1, 1, -1)
        ys, xs = np.nonzero(m)
        bw = xs.max() - xs.min()
        if not (1.1 * r < bw < 4.6 * r): return None
        if ys.min() <= 1 or xs.min() <= 1 or xs.max() >= w - 2: return None
        return m, bw
    for kand in ((mA | mB).astype(np.uint8), mA.astype(np.uint8)):
        r_ = _versuch(kand.copy())
        if r_ is not None: break
    else:
        return None
    m, bw = r_
    res = _bgra(im, m, (x0, y0, x1, y1))
    return None if res is None else (res[0], res[1], dict(breite=int(bw)))



def untertitel_weg(im, band=(0.66, 0.80)):
    """Weisse Wort-Untertitel (weisse Schrift + schwarzer Rand, unten Mitte) per Inpainting entfernen. Gibt (bild, anteil_maske)."""
    H, W = im.shape[:2]
    y0, y1 = int(band[0] * H), int(band[1] * H)
    sub = im[y0:y1]
    wh = (sub.min(axis=2) >= 242).astype(np.uint8)
    wh = cv2.morphologyEx(wh, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(wh, connectivity=8)
    m = np.zeros_like(wh)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 12 or h > 0.05 * H: continue
        m[lb == i] = 1
    if m.sum() < 30: return im, 0.0
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
    full = np.zeros((H, W), np.uint8); full[y0:y1] = m
    out = cv2.inpaint(im, full, 5, cv2.INPAINT_TELEA)
    return out, full



def untertitel_weg_zeit(video, idx, offsets=(-27, -18, -9, 9, 18, 27), diff_max=7.0):
    """Wie untertitel_weg, aber Textstellen kommen aus Nachbarbildern (anderes Wort, gleiche Einstellung) -> kein Verschmieren.
    Rueckgabe (bild, maske, anzahl_genutzter_nachbarn)."""
    im = lies_frame(video, idx)
    if im is None: return None, None, 0
    base, m = untertitel_weg(im)
    if isinstance(m, float) or m is None or m.sum() == 0: return im, None, 0
    H, W = im.shape[:2]
    stack = []
    for o in offsets:
        nb = lies_frame(video, idx + o)
        if nb is None: continue
        nb2, nm = untertitel_weg(nb)
        nm = nm if not isinstance(nm, float) else np.zeros((H, W), np.uint8)
        ok = (m == 0) & (nm == 0)
        if ok.sum() < 1000: continue
        d = np.abs(nb.astype(np.int16) - im.astype(np.int16)).mean(2)
        if d[ok].mean() > diff_max: continue
        stack.append((nb, nm))
    if len(stack) < 2: return base, m, len(stack)
    out = im.copy()
    arr = np.stack([nb for nb, _ in stack]).astype(np.float32)
    valid = np.stack([(nm == 0) for _, nm in stack])
    arr_m = np.where(valid[..., None], arr, np.nan)
    med = np.nanmedian(arr_m, axis=0)
    ok = (m > 0) & valid.any(0)
    out[ok] = np.clip(med[ok], 0, 255).astype(np.uint8)
    rest = ((m > 0) & ~ok).astype(np.uint8)
    if rest.any(): out = cv2.inpaint(out, rest, 5, cv2.INPAINT_TELEA)
    return out, m, len(stack)


# ---------------------------------------------------------------- Einzel-Elemente (Revolver, Kugel, Handy, Pferd ...)
def grabcut(im, bbox, iters=7, vorn=None, hinten=None, min_anteil=0.002, behalte="gross"):
    """Freistellen per GrabCut (klassisch, ohne Modell) im Rechteck bbox=(x,y,w,h). vorn/hinten: Listen von Rechtecken (x,y,w,h),
    die sicher Objekt bzw. Hintergrund sind. behalte: 'gross' = nur groesste Flaeche, 'alle' = alle ab min_anteil.
    Rueckgabe (bgra, (x,y)) oder None."""
    H, W = im.shape[:2]
    x, y, w, h = bbox
    pad = 12
    x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(W, x + w + pad), min(H, y + h + pad)
    sub = np.ascontiguousarray(im[y0:y1, x0:x1])
    mask = np.full(sub.shape[:2], cv2.GC_BGD, np.uint8)
    mask[y - y0:y - y0 + h, x - x0:x - x0 + w] = cv2.GC_PR_FGD
    inner = (int(w * 0.18), int(h * 0.18))
    mask[y - y0 + inner[1]:y - y0 + h - inner[1], x - x0 + inner[0]:x - x0 + w - inner[0]] = cv2.GC_PR_FGD
    for r in (vorn or []):
        mask[r[1] - y0:r[1] - y0 + r[3], r[0] - x0:r[0] - x0 + r[2]] = cv2.GC_FGD
    for r in (hinten or []):
        mask[r[1] - y0:r[1] - y0 + r[3], r[0] - x0:r[0] - x0 + r[2]] = cv2.GC_BGD
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(sub, mask, None, bg, fg, iters, cv2.GC_INIT_WITH_MASK)
    except cv2.error:
        return None
    m = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n < 2: return None
    keep = np.zeros_like(m)
    if behalte == "gross":
        i = 1 + st[1:, cv2.CC_STAT_AREA].argmax(); keep[lb == i] = 1
    else:
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] >= min_anteil * sub.shape[0] * sub.shape[1]: keep[lb == i] = 1
    # kleine Loecher fuellen
    cs, _ = cv2.findContours(keep, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    cs2, hier = cv2.findContours(keep, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for c, hh in zip(cs2, hier[0]):
        if hh[3] >= 0 and cv2.contourArea(c) < 0.004 * keep.size: cv2.drawContours(keep, [c], -1, 1, -1)
    ys, xs = np.nonzero(keep)
    if len(xs) == 0: return None
    a0, a1, b0, b1 = max(xs.min() - 2, 0), min(xs.max() + 3, keep.shape[1]), max(ys.min() - 2, 0), min(ys.max() + 3, keep.shape[0])
    a = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 0.9)
    out = np.zeros((b1 - b0, a1 - a0, 4), np.uint8)
    out[..., :3] = sub[b0:b1, a0:a1]
    out[..., 3] = (np.clip(a, 0, 1)[b0:b1, a0:a1] * 255).astype(np.uint8)
    return out, (x0 + a0, y0 + b0)


def raster_ansicht(im, pfad, schritt=100, skala=0.7, ausschnitt=None):
    """Bild mit beschrifteter Gitterlinie speichern (zum Ablesen von Rechtecken)."""
    o = im.copy()
    H, W = o.shape[:2]
    for x in range(0, W, schritt):
        cv2.line(o, (x, 0), (x, H), (0, 0, 255), 1); cv2.putText(o, str(x), (x + 2, 18), 0, 0.55, (0, 0, 255), 2)
    for y in range(0, H, schritt):
        cv2.line(o, (0, y), (W, y), (0, 255, 0), 1); cv2.putText(o, str(y), (2, y - 3), 0, 0.55, (0, 255, 0), 2)
    cv2.imwrite(str(pfad), cv2.resize(o, None, fx=skala, fy=skala))


def speichere_sprite(pfad, bgra):
    Path(pfad).parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(pfad), bgra)
