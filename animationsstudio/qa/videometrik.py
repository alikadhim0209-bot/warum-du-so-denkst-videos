#!/usr/bin/env python3
"""videometrik.py – misst die Bild-, Schnitt- und Kamerasprache eines fertigen Videos.

Zweck
-----
1. Referenzanalyse: liefert die Kennzahlen, auf denen die Style-Bible beruht.
2. Qualitaetssicherung: dieselbe Messung laeuft ueber jedes eigene Video; `qa/stilvergleich.py`
   vergleicht die Werte mit den Referenzbereichen.

Aufruf
------
    python videometrik.py VIDEO --out ORDNER [--tag NAME] [--band 0.755 0.865]

Braucht: ffmpeg/ffprobe, numpy, opencv-python-headless.
Ausgabe: ORDNER/NAME_metrik.json (alle Einzelwerte) – keine Schaetzungen, nur Messungen.
"""
import argparse, json, subprocess, sys
import numpy as np
import cv2

FPS_FALLBACK = 30.0


def probe(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", video],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    num, den = (int(x) for x in v["avg_frame_rate"].split("/"))
    meta = {"dauer_s": round(float(j["format"]["duration"]), 3), "breite": v["width"], "hoehe": v["height"],
            "fps": round(num / den, 3) if den else FPS_FALLBACK, "video_codec": v["codec_name"], "video_profil": v.get("profile"),
            "pix_fmt": v.get("pix_fmt"), "video_kbps": round(int(v.get("bit_rate", 0)) / 1000, 1),
            "gesamt_kbps": round(int(j["format"].get("bit_rate", 0)) / 1000, 1)}
    if a:
        meta.update({"audio_codec": a["codec_name"], "audio_profil": a.get("profile"), "audio_hz": int(a["sample_rate"]),
                     "audio_kanaele": a["channels"], "audio_kbps": round(int(a.get("bit_rate", 0)) / 1000, 1)})
    return meta


def decode(video, w, h, pix="gray"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", pix, "-"],
                         capture_output=True, check=True).stdout
    c = 1 if pix == "gray" else 3
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, c).squeeze()


class Reader:
    """Holt Einzelbilder in voller Aufloesung (Graustufen oder Farbe) per ffmpeg-Sprung."""

    def __init__(self, video, w, h, fps):
        self.video, self.w, self.h, self.fps = video, w, h, fps

    def get(self, i, pix="gray"):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{i / self.fps:.4f}", "-i", self.video, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", pix, "-"],
                             capture_output=True).stdout
        c = 1 if pix == "gray" else 3
        if len(raw) != self.w * self.h * c:
            return None
        return np.frombuffer(raw, np.uint8).reshape(self.h, self.w, c).squeeze()


def find_transitions(lum, diff, corr):
    """Abblenden durch Schwarz (dip) und harte Schnitte (cut)."""
    n = len(lum)
    events = []
    i = 8
    while i < n - 8:
        if lum[i] == lum[max(0, i - 4): i + 5].min():
            a0, a1 = max(0, i - 15), min(n - 1, i + 15)
            before = lum[a0: max(a0 + 1, i - 6)].max(); after = lum[min(a1, i + 7): a1 + 1].max()
            ref = min(before, after)
            if ref > 6 and lum[i] < 0.55 * ref:
                s = i
                while s > 0 and lum[s - 1] < 0.9 * before: s -= 1
                e = i
                while e < n - 1 and lum[e + 1] < 0.9 * after: e += 1
                events.append({"f": int(i), "typ": "dip", "f0": int(s), "f1": int(e), "tiefe": round(float(lum[i] / ref), 3)})
                i = e + 3
                continue
        i += 1
    busy = set()
    for ev in events:
        busy.update(range(ev["f0"] - 1, ev["f1"] + 2))
    for i in range(2, n - 2):
        if i in busy:
            continue
        loc = np.concatenate([diff[max(1, i - 12): i - 1], diff[i + 2: i + 13]])
        spike = diff[i] > 9.0 and diff[i] > 6.0 * (np.median(loc) + 0.25) and diff[i] > 2.5 * loc.max()
        drop = corr[i] < 0.55 and corr[i - 1] > 0.93 and corr[i + 1] > 0.93          # ein einzelnes Bild bricht die Aehnlichkeit
        if spike or drop:
            events.append({"f": int(i), "typ": "cut", "f0": int(i), "f1": int(i), "tiefe": 1.0})
    events.sort(key=lambda e: e["f"])
    out = []
    for ev in events:
        if out and ev["f"] - out[-1]["f"] < 6:
            continue
        out.append(ev)
    return out


def similarity(reader, i, j, sift, bf, mask):
    a, b = reader.get(i), reader.get(j)
    if a is None or b is None:
        return None
    ka, da = sift.detectAndCompute(a, mask); kb, db = sift.detectAndCompute(b, mask)
    if da is None or db is None or len(ka) < 12 or len(kb) < 12:
        return None
    pairs = [p for p in bf.knnMatch(da, db, k=2) if len(p) == 2]
    good = [x for x, y in pairs if x.distance < 0.75 * y.distance]
    if len(good) < 10:
        return None
    pa = np.float32([ka[g.queryIdx].pt for g in good]); pb = np.float32([kb[g.trainIdx].pt for g in good])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=4.0, maxIters=4000, confidence=0.995)
    if M is None or inl is None or inl.sum() < 8:
        return None
    H, W = a.shape
    s = float(np.hypot(M[0, 0], M[1, 0]))
    if not (0.05 < s < 20):
        return None
    c = np.array([W / 2, H / 2]); cm = M[:, :2] @ c + M[:, 2]
    d = pb - pa
    bands = {}
    for name, y0, y1 in (("oben", 0.0, 0.30), ("mitte", 0.30, 0.55), ("unten", 0.55, 0.755)):
        mm = (pa[:, 1] >= y0 * H) & (pa[:, 1] < y1 * H)
        if mm.sum() >= 6:
            bands[name] = round(float(np.median(d[mm, 0])) / W * 100, 2)
    return {"zoom": round(s, 4), "dx_pct": round(float(cm[0] - c[0]) / W * 100, 2), "dy_pct": round(float(cm[1] - c[1]) / H * 100, 2),
            "rot_grad": round(float(np.degrees(np.arctan2(M[1, 0], M[0, 0]))), 3), "treffer": int(inl.sum()), "band_dx_pct": bands}


def palette(rgb, k=5):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, lbl, cen = cv2.kmeans(lab, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    cnt = np.bincount(lbl.ravel(), minlength=k) / len(lab)
    cols = cv2.cvtColor(cen.reshape(1, k, 3).astype(np.uint8), cv2.COLOR_LAB2RGB).reshape(k, 3)
    order = np.argsort(-cnt)
    return [{"hex": "#%02x%02x%02x" % tuple(int(v) for v in cols[o]), "anteil": round(float(cnt[o]), 3)} for o in order]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("--out", default="."); ap.add_argument("--tag", default=None)
    ap.add_argument("--band", nargs=2, type=float, default=[0.755, 0.865], help="Untertitelband (Anteil der Bildhoehe), wird ausgeblendet")
    args = ap.parse_args()
    tag = args.tag or args.video.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    meta = probe(args.video)
    fps, W, H = meta["fps"], meta["breite"], meta["hoehe"]
    sw, sh = 180, 320
    g = decode(args.video, sw, sh)                       # uint8 behalten (Speicher), Bild fuer Bild rechnen
    n = len(g)
    m = np.ones((sh, sw), bool); m[int(sh * args.band[0]): int(sh * args.band[1])] = False
    lum = np.zeros(n, np.float32); diff = np.zeros(n, np.float32); corr = np.ones(n, np.float32)
    shift = np.zeros((n, 2), np.float32)                  # Verschiebung von Bild zu Bild, Grundlage der Wackler-Erkennung
    win = cv2.createHanningWindow((sw, sh), cv2.CV_32F)
    prev = prev_c = prev_cn = prev_full = None
    for i in range(n):
        f = g[i].astype(np.float32)
        v = f[m]; lum[i] = v.mean()
        c = v - v.mean(); cn = np.linalg.norm(c) + 1e-6
        full = f.copy(); full[~m] = lum[i]
        if prev is not None:
            diff[i] = np.abs(v - prev).mean()
            corr[i] = float((c * prev_c).sum() / (cn * prev_cn))
            (dx, dy), resp = cv2.phaseCorrelate(prev_full, full, win)
            if resp > 0.05:
                shift[i] = (dx, dy)
        prev, prev_c, prev_cn, prev_full = v, c, cn, full
    del g

    events = find_transitions(lum, diff, corr)
    bounds = [0] + [e["f"] for e in events] + [n]
    reader = Reader(args.video, W, H, fps)
    sift = cv2.SIFT_create(nfeatures=4000, contrastThreshold=0.02)
    bf = cv2.BFMatcher(cv2.NORM_L2)
    mask = np.full((H, W), 255, np.uint8); mask[int(H * args.band[0]): int(H * args.band[1])] = 0

    scenes = []
    for k in range(len(bounds) - 1):
        a, b = bounds[k], bounds[k + 1]
        tin = events[k - 1] if k > 0 else None
        tout = events[k] if k < len(events) else None
        c0 = a + ((tin["f1"] - tin["f"]) + 2 if tin else 0)
        c1 = b - ((tout["f"] - tout["f0"]) + 2 if tout else 0)
        sc = {"nr": k + 1, "t0": round(a / fps, 3), "t1": round(b / fps, 3), "dauer": round((b - a) / fps, 3),
              "rein": tin["typ"] if tin else "start", "raus": tout["typ"] if tout else "ende", "snaps": [], "halte": [], "wackler": []}
        if c1 - c0 >= 8:
            seg = corr[c0:c1]
            base = float(np.median(seg)); thr = min(0.94, base - 0.035)
            low = seg < thr
            runs, i = [], 0
            while i < len(low):
                if low[i]:
                    j = i
                    while j + 1 < len(low) and (low[j + 1] or (j + 2 < len(low) and low[j + 2])): j += 1
                    runs.append((c0 + i, c0 + j)); i = j + 1
                else:
                    i += 1
            for s, e in runs:
                cnt = e - s + 1
                if cnt < 3 or cnt > 45 or s - 3 <= c0 or e + 3 >= c1:
                    continue
                tr = similarity(reader, s - 2, e + 2, sift, bf, mask)
                if tr is None or not (abs(np.log(tr["zoom"])) > 0.10 or abs(tr["dx_pct"]) > 6 or abs(tr["dy_pct"]) > 6):
                    continue
                sc["snaps"].append({"t": round(s / fps, 2), "bilder": int(cnt), "f0": int(s), "f1": int(e), **tr})
            cuts = [c0] + [v for sn in sc["snaps"] for v in (sn["f0"], sn["f1"])] + [c1]
            for q in range(0, len(cuts), 2):
                h0 = cuts[q] + (2 if q else 0); h1 = cuts[q + 1] - (2 if q + 1 < len(cuts) - 1 else 0)
                if h1 - h0 < 12:
                    continue
                secs = (h1 - h0) / fps
                hold = {"t0": round(h0 / fps, 2), "dauer": round(secs, 2), "f0": int(h0), "f1": int(h1)}
                tr = similarity(reader, h0, h1, sift, bf, mask)
                if tr:
                    hold.update({"zoom": tr["zoom"], "zoom_pct_s": round((tr["zoom"] - 1) * 100 / secs, 2), "pan_x_pct_s": round(tr["dx_pct"] / secs, 2),
                                 "pan_y_pct_s": round(tr["dy_pct"] / secs, 2), "dx_pct": tr["dx_pct"], "dy_pct": tr["dy_pct"], "band_dx_pct": tr["band_dx_pct"]})
                mid = (h0 + h1) // 2
                rgb = reader.get(mid, "rgb24")
                if rgb is not None:
                    small = cv2.resize(rgb, (sw, sh), interpolation=cv2.INTER_AREA)
                    small = np.concatenate([small[: int(sh * args.band[0])], small[int(sh * args.band[1]):]])
                    hsv = cv2.cvtColor(small, cv2.COLOR_RGB2HSV)
                    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
                    gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0); gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1); gmag = np.hypot(gx, gy)
                    gmag[int(H * args.band[0]): int(H * args.band[1])] = 0
                    hp = gray - cv2.GaussianBlur(gray, (0, 0), 1.5)
                    flat = cv2.GaussianBlur(gmag, (0, 0), 3) < 12
                    flat[int(H * args.band[0]): int(H * args.band[1])] = False
                    hold.update({"hell_mittel": round(float(hsv[..., 2].mean()), 1), "saettigung_mittel": round(float(hsv[..., 1].mean()), 1),
                                 "kantendichte": round(float((gmag > 60).mean()), 4), "korn_std": round(float(hp[flat].std()), 3) if flat.sum() > 5000 else None,
                                 "palette": palette(small)})
                # Wackler: schnelle Vorzeichenwechsel der Bildverschiebung
                sx = shift[h0:h1, 0]; sy = shift[h0:h1, 1]; mag = np.hypot(sx, sy)
                j = 0
                while j < len(mag) - 4:
                    if mag[j] > 0.45:
                        e2 = j
                        while e2 + 1 < len(mag) and (mag[e2 + 1] > 0.3 or (e2 + 2 < len(mag) and mag[e2 + 2] > 0.3)): e2 += 1
                        segx, segy = sx[j:e2 + 1], sy[j:e2 + 1]
                        flips = int((np.diff(np.sign(segx[np.abs(segx) > 0.2])) != 0).sum() + (np.diff(np.sign(segy[np.abs(segy) > 0.2])) != 0).sum())
                        if e2 - j >= 3 and flips >= 3:
                            sc["wackler"].append({"t": round((h0 + j) / fps, 2), "bilder": int(e2 - j + 1), "ampl_pct_breite": round(float(mag[j:e2 + 1].max()) / sw * 100, 2), "wechsel": flips})
                        j = e2 + 2
                    else:
                        j += 1
                sc["halte"].append(hold)
        scenes.append(sc)

    holds = [h for s in scenes for h in s["halte"]]
    snaps = [x for s in scenes for x in s["snaps"]]
    dur = np.array([s["dauer"] for s in scenes])
    hz = np.array([h["zoom_pct_s"] for h in holds if "zoom_pct_s" in h])
    summary = {
        "szenen": len(scenes), "abblenden": sum(e["typ"] == "dip" for e in events), "harte_schnitte": sum(e["typ"] == "cut" for e in events),
        "szenendauer_median_s": round(float(np.median(dur)), 2), "szenendauer_mittel_s": round(float(dur.mean()), 2),
        "szenendauer_min_s": round(float(dur.min()), 2), "szenendauer_max_s": round(float(dur.max()), 2),
        "abblende_dauer_bilder_median": float(np.median([e["f1"] - e["f0"] + 1 for e in events if e["typ"] == "dip"])) if any(e["typ"] == "dip" for e in events) else None,
        "snaps": len(snaps), "snap_bilder_median": float(np.median([s["bilder"] for s in snaps])) if snaps else None,
        "einstellungen_gesamt": len(holds), "einstellung_dauer_median_s": round(float(np.median([h["dauer"] for h in holds])), 2) if holds else None,
        "drift_zoom_pct_s_median_abs": round(float(np.median(np.abs(hz))), 2) if len(hz) else None,
        "anteil_einstellungen_mit_zoom": round(float((np.abs(hz) > 0.3).mean()), 2) if len(hz) else None,
        "anteil_push_in": round(float((hz > 0.3).mean()), 2) if len(hz) else None, "anteil_pull_out": round(float((hz < -0.3).mean()), 2) if len(hz) else None,
        "wackler": sum(len(s["wackler"]) for s in scenes),
        "helligkeit_mittel": round(float(lum.mean()), 1), "anteil_dunkler_bilder": round(float((lum < 60).mean()), 3),
        "kantendichte_median": round(float(np.median([h["kantendichte"] for h in holds if "kantendichte" in h])), 4) if holds else None,
        "korn_std_median": round(float(np.median([h["korn_std"] for h in holds if h.get("korn_std")])), 3) if any(h.get("korn_std") for h in holds) else None,
        "identische_folgebilder": round(float((diff[1:] < 0.02).mean()), 4)}
    # Helligkeitsflimmern: zweite Ableitung der mittleren Helligkeit innerhalb ruhiger Einstellungen (flackernde Materialien/Lichter)
    flim = []
    for h in holds:
        seg = lum[h["f0"] + 2: h["f1"] - 2]
        if len(seg) > 6:
            flim.append(float(np.abs(seg[2:] - 2 * seg[1:-1] + seg[:-2]).mean()))
    summary["flimmern_helligkeit"] = round(float(np.median(flim)), 4) if flim else None
    json.dump({"datei": args.video, "meta": meta, "zusammenfassung": summary, "uebergaenge": events, "szenen": scenes}, open(f"{args.out}/{tag}_metrik.json", "w"), indent=1, ensure_ascii=False)
    print(json.dumps({"tag": tag, **summary}, ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())
