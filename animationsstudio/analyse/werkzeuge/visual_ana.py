"""Kamerabewegung (globale Bildbewegung je Einstellung), Farbe und Untertitel-Lage messen.
Aufruf: python3 -I visual_ana.py <ordner>   (braucht video.mp4 + shots.json)"""
import json, os, sys, math
import cv2, numpy as np
d = sys.argv[1]; v = os.path.join(d, "video.mp4")
shots = json.load(open(os.path.join(d, "shots.json")))["content27"]
cap = cv2.VideoCapture(v); fps = cap.get(cv2.CAP_PROP_FPS); N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
frames = []  # (t, small gray, small bgr)
i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    if i % 2 == 0:
        s = cv2.resize(f, (360, 640), interpolation=cv2.INTER_AREA)
        frames.append((i / fps, cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), s))
    i += 1
def shot_of(t):
    for k, (a, b) in enumerate(shots):
        if a <= t < b: return k
    return len(shots) - 1
# globale Bewegung zwischen aufeinanderfolgenden Proben derselben Einstellung
mot = []  # per pair: shot, dx, dy (Anteil Breite/Hoehe), scale, rot(deg), resid
for (t0, g0, _), (t1, g1, _) in zip(frames, frames[1:]):
    if shot_of(t0) != shot_of(t1): continue
    p0 = cv2.goodFeaturesToTrack(g0, 300, 0.01, 8)
    if p0 is None or len(p0) < 12: mot.append((shot_of(t0), None)); continue
    p1, st, err = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None, winSize=(21, 21), maxLevel=3)
    good0, good1 = p0[st == 1], p1[st == 1]
    if len(good0) < 12: mot.append((shot_of(t0), None)); continue
    M, inl = cv2.estimateAffinePartial2D(good0, good1, method=cv2.RANSAC, ransacReprojThreshold=2.0)
    if M is None: mot.append((shot_of(t0), None)); continue
    sc = math.hypot(M[0, 0], M[1, 0]); rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
    # Translation relativ zum Bildzentrum (Zoom um Mitte herausrechnen)
    cx, cy = 180, 320
    tx = M[0, 2] + (M[0, 0] - 1) * cx + M[0, 1] * cy; ty = M[1, 2] + M[1, 0] * cx + (M[1, 1] - 1) * cy
    pred = (np.hstack([good0, np.ones((len(good0), 1))]) @ M.T)
    resid = float(np.median(np.linalg.norm(good1 - pred, axis=1)))
    mot.append((shot_of(t0), (tx / 360, ty / 640, sc, rot, resid, float(inl.mean()))))
res = []
for k, (a, b) in enumerate(shots):
    m = [x for s, x in mot if s == k and x is not None]
    dur = b - a
    if not m:
        res.append({"shot": k, "t0": a, "t1": b, "dur": round(dur, 2), "cls": "unbekannt"}); continue
    dx = np.array([x[0] for x in m]); dy = np.array([x[1] for x in m]); sc = np.array([x[2] for x in m]); rot = np.array([x[3] for x in m]); rs = np.array([x[4] for x in m])
    pan, tilt, zoom, roll = dx.sum(), dy.sum(), float(np.prod(sc)), rot.sum()
    jit = float(np.std(dx - np.convolve(dx, np.ones(5) / 5, mode="same"))) if len(dx) > 6 else 0.0
    peak = float(np.max(np.hypot(dx, dy)))
    cls = []
    if zoom > 1.04: cls.append("Push-in/Zoom-in")
    if zoom < 0.96: cls.append("Pull-out/Zoom-out")
    if abs(pan) > 0.08: cls.append("Schwenk/Fahrt " + ("links" if pan > 0 else "rechts"))
    if abs(tilt) > 0.08: cls.append("Neigung/Kran " + ("hoch" if tilt > 0 else "runter"))
    if abs(roll) > 3: cls.append("Rollen %.0f°" % roll)
    if peak > 0.12: cls.append("Reißschwenk/sehr schnell")
    if jit > 0.004: cls.append("Wackeln")
    if not cls: cls.append("ruhig/statisch")
    res.append({"shot": k, "t0": a, "t1": b, "dur": round(dur, 2), "pan": round(float(pan), 3), "tilt": round(float(tilt), 3), "zoom": round(zoom, 3),
                "roll_deg": round(float(roll), 1), "jitter": round(jit, 4), "peak_step": round(peak, 3), "subject_motion_px": round(float(np.median(rs)), 2), "cls": ", ".join(cls)})
# Farbe: 2 Proben/s
samp = frames[::7]
lum, sat, warm, pix = [], [], [], []
for t, g, s in samp:
    s2 = s.astype(np.float32) / 255
    b, gg, r = s2[..., 0], s2[..., 1], s2[..., 2]
    Y = 0.2126 * r + 0.7152 * gg + 0.0722 * b
    hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV)
    lum.append((float(Y.mean()), float(np.percentile(Y, 2)), float(np.percentile(Y, 98)), float(Y.std())))
    sat.append(float(hsv[..., 1].mean() / 255)); warm.append(float((r - b).mean()))
    pix.append(cv2.resize(s, (45, 80), interpolation=cv2.INTER_AREA).reshape(-1, 3))
P = np.vstack(pix).astype(np.float32)
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.5)
_, lab, cen = cv2.kmeans(P, 10, None, crit, 3, cv2.KMEANS_PP_CENTERS)
share = np.bincount(lab.ravel(), minlength=10) / len(lab)
pal = sorted([("#%02x%02x%02x" % (int(c[2]), int(c[1]), int(c[0])), round(float(sh), 3)) for c, sh in zip(cen, share)], key=lambda x: -x[1])
L = np.array(lum)
color = {"luma_mean": round(float(L[:, 0].mean()), 3), "luma_p2_mean": round(float(L[:, 1].mean()), 3), "luma_p98_mean": round(float(L[:, 2].mean()), 3),
         "contrast_std_mean": round(float(L[:, 3].mean()), 3), "saturation_mean": round(float(np.mean(sat)), 3), "warm_minus_cool_mean": round(float(np.mean(warm)), 3), "palette": pal}
# Farbskript: mittlere Farbe je Einstellung als Streifen
strip = np.zeros((60, 10 * len(shots) if shots else 10, 3), np.uint8)
W = 1000; strip = np.zeros((80, W, 3), np.uint8); total = shots[-1][1] if shots else 1
for t, g, s in frames[::3]:
    x0 = int(t / total * W); strip[:, x0:x0 + 4] = cv2.resize(s, (1, 1), interpolation=cv2.INTER_AREA)[0, 0]
cv2.imwrite(os.path.join(d, "colorscript.png"), strip)
# Untertitel: weisse Pixel (hell, ungesaettigt) mit schwarzer Kontur in Zeilenprofil
ys, hs = [], []
for t, g, s in frames[::5]:
    hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV)
    white = (hsv[..., 2] > 235) & (hsv[..., 1] < 25)
    dark = cv2.dilate((hsv[..., 2] < 40).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    edge = white & cv2.dilate(dark.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    rows = edge.sum(axis=1)
    if rows.max() < 8: continue
    band = np.where(rows > max(4, rows.max() * 0.25))[0]
    if len(band) == 0: continue
    ys.append(band.mean() / 640); hs.append((band.max() - band.min() + 1) / 640)
capinfo = {"caption_center_y_frac_median": round(float(np.median(ys)), 3) if ys else None, "caption_band_height_frac_median": round(float(np.median(hs)), 3) if hs else None, "samples": len(ys)}
durs = np.array([b - a for a, b in shots])
summary = {"fps": fps, "frames": N, "shots": len(shots), "shot_mean_s": round(float(durs.mean()), 2), "shot_median_s": round(float(np.median(durs)), 2),
           "cuts_per_minute": round(len(shots) / (total / 60), 1), "camera": res, "color": color, "captions": capinfo}
json.dump(summary, open(os.path.join(d, "visual_metrics.json"), "w"), ensure_ascii=False, indent=1)
from collections import Counter
cc = Counter()
for r_ in res:
    for c in r_["cls"].split(", "): cc[c] += 1
print(os.path.basename(d.rstrip("/")), "shots", len(shots), "median", summary["shot_median_s"], "cuts/min", summary["cuts_per_minute"], dict(cc), "| luma", color["luma_mean"], "sat", color["saturation_mean"], "warm", color["warm_minus_cool_mean"], "| cap", capinfo)
