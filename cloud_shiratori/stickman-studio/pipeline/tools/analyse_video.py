#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
analyse_video.py - vermisst ein Video (Referenz ODER eigener Render).

Aufruf (System-Python, nicht Blender):
    python pipeline/tools/analyse_video.py <video.mp4> <ausgabe_ordner> [--kein-ton]

Erzeugt im Ausgabeordner:
    messwerte.json    alle Kennzahlen (Technik, Schnitte, Kamera, Farbe, Ton)
    frames.csv        Messwerte je Einzelbild
    stills/           1 Bild pro Sekunde in voller Aufloesung
    sheets/           Kontaktboegen (15 Bilder je Bogen, 1 Bild/s)
    events/           Bildstreifen um jeden erkannten Schnitt / schnellen Uebergang
    timeline.png      Bewegungs-, Kamera- und Lautstaerkeverlauf
    palette.png       8 Hauptfarben
    spektrogramm.png  Tonspur als Bild

Braucht: numpy, opencv-python, Pillow, scipy sowie ffmpeg/ffprobe im PATH.
Alle Zahlen sind Messungen am komprimierten Video. Die Kamerawerte sind eine
Naeherung (globale 2D-Bewegung aus verfolgten Bildpunkten), keine 3D-Rekonstruktion.
"""
import argparse
import csv
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Band, in dem eingebrannte Untertitel sitzen (Anteil der Bildhoehe). Wird fuer
# Kamera- und Farbmessung ausgeblendet, damit Schrift die Werte nicht verfaelscht.
CAPTION_BAND = (0.63, 0.77)
SMALL_W = 360


def run(cmd, binary=False):
    if binary:
        return subprocess.run(cmd, capture_output=True)
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def font(size):
    for name in ("arialbd.ttf", "arial.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


# --------------------------------------------------------------------------- Technik
def probe(video):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(video)])
    data = json.loads(r.stdout)
    out = {"datei": Path(video).name, "groesse_mb": round(float(data["format"]["size"]) / 1e6, 2),
           "dauer_s": round(float(data["format"]["duration"]), 3),
           "bitrate_gesamt_kbps": round(float(data["format"]["bit_rate"]) / 1000)}
    for s in data["streams"]:
        if s["codec_type"] == "video" and "video" not in out:
            num, den = s["avg_frame_rate"].split("/")
            out["video"] = {
                "codec": s.get("codec_name"), "profil": s.get("profile"),
                "breite": s.get("width"), "hoehe": s.get("height"),
                "fps": round(float(num) / float(den), 3) if float(den) else None,
                "pixelformat": s.get("pix_fmt"),
                "bitrate_kbps": round(float(s["bit_rate"]) / 1000) if s.get("bit_rate") else None,
                "farbraum": s.get("color_space", "nicht angegeben"),
            }
        if s["codec_type"] == "audio" and "audio" not in out:
            out["audio"] = {
                "codec": s.get("codec_name"), "abtastrate": int(s.get("sample_rate", 0)),
                "kanaele": s.get("channels"),
                "bitrate_kbps": round(float(s["bit_rate"]) / 1000) if s.get("bit_rate") else None,
            }
    return out


# --------------------------------------------------------------------------- Bildpass
def frame_pass(video, out):
    cap = cv2.VideoCapture(str(video))
    if not cap.isOpened():
        raise SystemExit(f"Kann Video nicht oeffnen: {video}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    stills = out / "stills"
    stills.mkdir(parents=True, exist_ok=True)

    rows, tiles, colour_rows, samples = [], [], [], []
    prev_gray = prev_tiny = prev_hist = None
    feat_mask = None
    n = 0
    step_still = max(1, round(fps))
    src_w = src_h = None
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if src_w is None:
            src_h, src_w = frame.shape[:2]
            sw = SMALL_W
            sh = int(round(SMALL_W * src_h / src_w))
            feat_mask = np.full((sh, sw), 255, np.uint8)
            feat_mask[int(sh * CAPTION_BAND[0]):int(sh * CAPTION_BAND[1]), :] = 0
        small = cv2.resize(frame, (sw, sh), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        tiny = cv2.resize(gray, (sw // 4, sh // 4), interpolation=cv2.INTER_AREA).astype(np.float32)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1, 2], None, [12, 6, 6], [0, 180, 0, 256, 0, 256])
        cv2.normalize(hist, hist)

        row = {"frame": n, "t": n / fps, "mad": 0.0, "hist_corr": 1.0, "n_track": 0, "inlier": 0.0,
               "dx": 0.0, "dy": 0.0, "zoom": 0.0, "rot": 0.0, "flow_med": 0.0}
        if prev_gray is not None:
            row["mad"] = float(np.mean(np.abs(tiny - prev_tiny)))
            row["hist_corr"] = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_CORREL))
            p0 = cv2.goodFeaturesToTrack(prev_gray, maxCorners=400, qualityLevel=0.01, minDistance=7, mask=feat_mask)
            if p0 is not None and len(p0) >= 12:
                p1, st, _ = cv2.calcOpticalFlowPyrLK(prev_gray, gray, p0, None, winSize=(21, 21), maxLevel=3)
                good = st.reshape(-1) == 1
                a = p0[good].reshape(-1, 2)
                b = p1[good].reshape(-1, 2)
                row["n_track"] = int(len(a))
                if len(a) >= 12:
                    row["flow_med"] = float(np.median(np.linalg.norm(b - a, axis=1)))
                    M, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.5)
                    if M is not None:
                        s = math.hypot(M[0, 0], M[1, 0])
                        cx, cy = sw / 2, sh / 2
                        ncx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2]
                        ncy = M[1, 0] * cx + M[1, 1] * cy + M[1, 2]
                        row.update(inlier=float(inl.mean()), dx=float(ncx - cx), dy=float(ncy - cy),
                                   zoom=float((s - 1) * 100), rot=float(math.degrees(math.atan2(M[1, 0], M[0, 0]))))
        rows.append(row)

        if n % step_still == 0:
            sec = n // step_still
            cv2.imwrite(str(stills / f"s_{sec:04d}.jpg"), frame, [cv2.IMWRITE_JPEG_QUALITY, 90])
            tiles.append((sec, cv2.cvtColor(cv2.resize(frame, (300, int(round(300 * src_h / src_w))),
                                                       interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)))
            # Farbmessung ohne Untertitelband
            keep = np.ones(sh, bool)
            keep[int(sh * CAPTION_BAND[0]):int(sh * CAPTION_BAND[1])] = False
            rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)[keep].astype(np.float32) / 255.0
            luma = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
            sat = hsv[keep][..., 1].astype(np.float32) / 255.0
            colour_rows.append({"t": sec, "luma_mittel": float(luma.mean()), "luma_streuung": float(luma.std()),
                                "luma_p2": float(np.percentile(luma, 2)), "luma_p98": float(np.percentile(luma, 98)),
                                "saettigung": float(sat.mean()), "anteil_dunkel": float((luma < 0.12).mean())})
            samples.append(cv2.cvtColor(small, cv2.COLOR_BGR2RGB)[keep][::4, ::4].reshape(-1, 3))

        prev_gray, prev_tiny, prev_hist = gray, tiny, hist
        n += 1
    cap.release()
    scale = src_w / SMALL_W
    return {"fps": fps, "n": n, "rows": rows, "tiles": tiles, "colour_rows": colour_rows,
            "samples": np.concatenate(samples) if samples else np.zeros((0, 3), np.uint8),
            "scale": scale, "size": (src_w, src_h)}


def find_events(rows):
    """Schnitte und schnelle Uebergaenge als Kandidaten. Sichtkontrolle bleibt Pflicht."""
    mad = np.array([r["mad"] for r in rows])
    corr = np.array([r["hist_corr"] for r in rows])
    n = len(rows)
    flag = np.zeros(n, bool)
    for i in range(1, n):
        lo, hi = max(1, i - 15), min(n, i + 16)
        local = np.median(mad[lo:hi])
        if (mad[i] > max(9.0, 5.0 * local)) or corr[i] < 0.55:
            flag[i] = True
    events, i = [], 1
    while i < n:
        if flag[i]:
            j = i
            while j + 1 < n and (flag[j + 1] or (j + 2 < n and flag[j + 2])):
                j += 1
            length = j - i + 1
            kind = "harter Schnitt (Kandidat)" if length == 1 else "schneller Uebergang/Effekt (Kandidat)"
            events.append({"frame": i, "bis_frame": j, "t": round(rows[i]["t"], 3), "bilder": length, "art": kind,
                           "mad_max": round(float(mad[i:j + 1].max()), 1),
                           "hist_corr_min": round(float(corr[i:j + 1].min()), 2)})
            i = j + 1
        else:
            i += 1
    return events


def camera_stats(rows, scale, events):
    ev = np.zeros(len(rows), bool)
    for e in events:
        ev[max(0, e["frame"] - 1):e["bis_frame"] + 2] = True
    valid = np.array([(r["inlier"] >= 0.5 and r["n_track"] >= 30) for r in rows]) & ~ev
    dx = np.array([r["dx"] for r in rows]) * scale
    dy = np.array([r["dy"] for r in rows]) * scale
    zoom = np.array([r["zoom"] for r in rows])
    rot = np.array([r["rot"] for r in rows])
    mad = np.array([r["mad"] for r in rows])
    speed = np.hypot(dx, dy)
    moving = valid & ((speed > 0.5) | (np.abs(zoom) > 0.05))
    v = max(1, int(valid.sum()))

    def pct(a, q):
        return round(float(np.percentile(a, q)), 2) if len(a) else 0.0

    sp = speed[moving]
    # Periodizitaet der Bildaenderung: Hinweis auf Animation "auf Zweiern/Dreiern"
    m = mad[1:] - mad[1:].mean()
    ac = {}
    for lag in (1, 2, 3, 4):
        ac[f"lag{lag}"] = round(float(np.corrcoef(m[:-lag], m[lag:])[0, 1]), 3) if len(m) > lag + 2 else 0.0
    return {
        "anteil_auswertbar": round(float(valid.mean()), 3),
        "anteil_kamera_bewegt": round(float(moving.sum() / v), 3),
        "tempo_px_pro_bild_median": pct(sp, 50), "tempo_px_pro_bild_p90": pct(sp, 90),
        "tempo_px_pro_bild_max": pct(sp, 100),
        "anteil_zoom_rein": round(float((valid & (zoom > 0.05)).sum() / v), 3),
        "anteil_zoom_raus": round(float((valid & (zoom < -0.05)).sum() / v), 3),
        "zoom_prozent_pro_bild_p90": pct(np.abs(zoom[valid]), 90),
        "anteil_horizontal": round(float((valid & (np.abs(dx) > 0.5) & (np.abs(dx) > 2 * np.abs(dy))).sum() / v), 3),
        "anteil_vertikal": round(float((valid & (np.abs(dy) > 0.5) & (np.abs(dy) > 2 * np.abs(dx))).sum() / v), 3),
        "anteil_rollen": round(float((valid & (np.abs(rot) > 0.05)).sum() / v), 3),
        "anteil_standbild": round(float((mad[1:] < 0.15).mean()), 3),
        "bildaenderung_median": pct(mad[1:], 50), "bildaenderung_p90": pct(mad[1:], 90),
        "autokorrelation_bildaenderung": ac,
    }


def event_strips(video, events, out, fps):
    if not events:
        return []
    want = {}
    for k, e in enumerate(events):
        for off in (-2, -1, 0, 1, 2, 3):
            want.setdefault(e["frame"] + off, []).append((k, off))
        if e["bilder"] > 4:  # langer Uebergang: Mitte und Ende zusaetzlich
            for off, tag in ((e["bilder"] // 2, 90), (e["bilder"] + 1, 91)):
                want.setdefault(e["frame"] + off, []).append((k, tag))
    cap = cv2.VideoCapture(str(video))
    got, n = {}, 0
    last = max(want)
    while n <= last:
        ok, frame = cap.read()
        if not ok:
            break
        if n in want:
            h, w = frame.shape[:2]
            tile = cv2.cvtColor(cv2.resize(frame, (240, int(round(240 * h / w))), interpolation=cv2.INTER_AREA),
                                cv2.COLOR_BGR2RGB)
            for k, off in want[n]:
                got[(k, off)] = (n, tile)
        n += 1
    cap.release()
    ev_dir = out / "events"
    ev_dir.mkdir(exist_ok=True)
    f = font(18)
    files, strips = [], []
    for k, e in enumerate(events):
        keys = sorted(o for (kk, o) in got if kk == k)
        if not keys:
            continue
        th = got[(k, keys[0])][1].shape[0]
        strip = Image.new("RGB", (240 * len(keys), th + 26), (20, 20, 20))
        d = ImageDraw.Draw(strip)
        for x, o in enumerate(keys):
            fr, tile = got[(k, o)]
            strip.paste(Image.fromarray(tile), (240 * x, 26))
            d.text((240 * x + 4, 3), f"#{fr}  {fr / fps:5.2f}s", fill=(255, 220, 60), font=f)
        strips.append(strip)
    # je 4 Streifen pro Datei stapeln
    for s in range(0, len(strips), 4):
        chunk = strips[s:s + 4]
        W = max(c.width for c in chunk)
        H = sum(c.height for c in chunk) + 6 * (len(chunk) - 1)
        img = Image.new("RGB", (W, H), (60, 60, 60))
        y = 0
        for c in chunk:
            img.paste(c, (0, y))
            y += c.height + 6
        p = ev_dir / f"events_{s // 4 + 1:02d}.jpg"
        img.save(p, quality=88)
        files.append(p.name)
    return files


def make_sheets(tiles, out, cols=5, rows=3):
    sh_dir = out / "sheets"
    sh_dir.mkdir(exist_ok=True)
    if not tiles:
        return []
    tw, th = tiles[0][1].shape[1], tiles[0][1].shape[0]
    per = cols * rows
    f = font(22)
    files = []
    for s in range(0, len(tiles), per):
        chunk = tiles[s:s + per]
        img = Image.new("RGB", (cols * tw, rows * th), (15, 15, 15))
        d = ImageDraw.Draw(img)
        for k, (sec, tile) in enumerate(chunk):
            x, y = (k % cols) * tw, (k // cols) * th
            img.paste(Image.fromarray(tile), (x, y))
            d.rectangle([x, y, x + 66, y + 28], fill=(0, 0, 0))
            d.text((x + 5, y + 2), f"{sec // 60}:{sec % 60:02d}", fill=(255, 220, 60), font=f)
        p = sh_dir / f"sheet_{s // per + 1:02d}.jpg"
        img.save(p, quality=86)
        files.append(p.name)
    return files


# --------------------------------------------------------------------------- Farbe
def colour_stats(colour_rows, samples, out, k=8):
    if not colour_rows:
        return {}
    keys = [k_ for k_ in colour_rows[0] if k_ != "t"]
    summary = {key: {"median": round(float(np.median([r[key] for r in colour_rows])), 3),
                     "min": round(float(np.min([r[key] for r in colour_rows])), 3),
                     "max": round(float(np.max([r[key] for r in colour_rows])), 3)} for key in keys}
    palette = []
    if len(samples) > k:
        rng = np.random.default_rng(7)
        pick = samples[rng.choice(len(samples), size=min(len(samples), 120000), replace=False)]
        lab = cv2.cvtColor(pick.reshape(-1, 1, 3), cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
        crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5)
        cv2.setRNGSeed(7)
        _, labels, centers = cv2.kmeans(lab, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
        counts = np.bincount(labels.reshape(-1), minlength=k).astype(float)
        order = np.argsort(-counts)
        rgb = cv2.cvtColor(centers.astype(np.uint8).reshape(-1, 1, 3), cv2.COLOR_LAB2RGB).reshape(-1, 3)
        img = Image.new("RGB", (k * 150, 170), (255, 255, 255))
        d = ImageDraw.Draw(img)
        f = font(18)
        for x, idx in enumerate(order):
            c = tuple(int(v) for v in rgb[idx])
            hexc = "#%02X%02X%02X" % c
            share = counts[idx] / counts.sum()
            palette.append({"hex": hexc, "anteil": round(float(share), 3)})
            d.rectangle([x * 150, 0, x * 150 + 149, 119], fill=c)
            d.text((x * 150 + 8, 124), hexc, fill=(0, 0, 0), font=f)
            d.text((x * 150 + 8, 146), f"{share * 100:.0f} %", fill=(80, 80, 80), font=f)
        img.save(out / "palette.png")
        # Farbton-Verteilung (nur gesaettigte Pixel)
        hsv = cv2.cvtColor(pick.reshape(-1, 1, 3), cv2.COLOR_RGB2HSV).reshape(-1, 3)
        satd = hsv[:, 1] > 70
        hue_hist = np.bincount((hsv[satd, 0].astype(int) * 2 // 30) % 12, minlength=12).astype(float)
        names = ["Rot", "Orange", "Gelb", "Gelbgruen", "Gruen", "Tuerkisgruen", "Cyan", "Azur", "Blau", "Violett",
                 "Magenta", "Pink"]
        tot = hue_hist.sum() or 1
        summary["farbtoene_gesaettigt"] = {names[i]: round(float(hue_hist[i] / tot), 3) for i in range(12)}
        summary["anteil_gesaettigte_pixel"] = round(float(satd.mean()), 3)
    summary["palette"] = palette
    return summary


# --------------------------------------------------------------------------- Ton
def audio_pass(video, out):
    raw = run(["ffmpeg", "-v", "error", "-i", str(video), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], binary=True)
    x = np.frombuffer(raw.stdout, np.float32)
    if len(x) < 4800:
        return None, {"fehler": "keine Tonspur lesbar"}
    sr = 48000
    hop = 2400  # 50 ms
    nfr = len(x) // hop
    env = np.sqrt(np.mean(x[:nfr * hop].reshape(nfr, hop) ** 2, axis=1) + 1e-12)
    env_db = 20 * np.log10(env + 1e-9)
    res = {"spitze_dbfs": round(float(20 * np.log10(np.abs(x).max() + 1e-9)), 2),
           "rms_dbfs": round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 2),
           "anteil_stille_unter_-50dbfs": round(float((env_db < -50).mean()), 3),
           "erste_sekunde_rms_dbfs": round(float(20 * np.log10(np.sqrt(np.mean(x[:sr] ** 2)) + 1e-9)), 2),
           "letzte_sekunde_rms_dbfs": round(float(20 * np.log10(np.sqrt(np.mean(x[-sr:] ** 2)) + 1e-9)), 2)}
    # Einsatz des Tons
    loud = np.where(env_db > -40)[0]
    res["ton_beginnt_s"] = round(float(loud[0] * hop / sr), 2) if len(loud) else None
    res["ton_endet_s"] = round(float((loud[-1] + 1) * hop / sr), 2) if len(loud) else None

    # Lautheit nach EBU R128
    r = run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(video), "-filter_complex", "ebur128=peak=true",
             "-f", "null", "-"])
    tail = r.stderr[r.stderr.rfind("Summary:"):] if "Summary:" in r.stderr else ""
    for key, pat in (("lufs_integriert", r"I:\s*(-?[\d.]+) LUFS"), ("lra_lu", r"LRA:\s*(-?[\d.]+) LU"),
                     ("true_peak_dbtp", r"Peak:\s*(-?[\d.]+) dBFS")):
        m = re.search(pat, tail)
        res[key] = float(m.group(1)) if m else None

    # Frequenzbaender
    from scipy.signal import stft
    f, t, Z = stft(x, sr, nperseg=4096, noverlap=2048)
    P = np.abs(Z) ** 2
    bands = {"subbass_20_80": (20, 80), "bass_80_250": (80, 250), "mitten_250_2k": (250, 2000),
             "praesenz_2k_6k": (2000, 6000), "hoehen_6k_16k": (6000, 16000)}
    total = P.sum() + 1e-20
    res["energieanteil_baender"] = {name: round(float(P[(f >= lo) & (f < hi)].sum() / total), 4)
                                    for name, (lo, hi) in bands.items()}
    # Grobe Tempo-Schaetzung aus der Einsatz-Huellkurve (unsicher, Stimme stoert)
    flux = np.maximum(0, np.diff(np.log1p(1000 * np.abs(Z)), axis=1)).sum(axis=0)
    flux = flux - flux.mean()
    ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
    hop_s = 2048 / sr
    lo, hi = int(60 / 180 / hop_s), int(60 / 60 / hop_s)
    if hi < len(ac):
        lag = lo + int(np.argmax(ac[lo:hi]))
        res["tempo_bpm_schaetzung"] = round(60 / (lag * hop_s), 1)
        res["tempo_sicherheit"] = round(float(ac[lag] / (ac[0] + 1e-9)), 3)

    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-lavfi",
         "showspectrumpic=s=1800x640:legend=1:scale=log:fscale=log:start=30:stop=16000", str(out / "spektrogramm.png")])
    return env_db, res


# --------------------------------------------------------------------------- Zeitleiste
def timeline_image(rows, scale, events, env_db, fps, out):
    n = len(rows)
    W = min(1800, max(600, n))
    panels = [("Bildaenderung (MAD 0-30)", [min(r["mad"], 30) / 30 for r in rows], (255, 190, 60)),
              ("Kamera-Tempo (px/Bild, 0-30)", [min(math.hypot(r["dx"], r["dy"]) * scale, 30) / 30
                                                if r["inlier"] >= 0.5 else 0 for r in rows], (90, 200, 255)),
              ("Zoom (%/Bild, -1.5..+1.5)", [0.5 + max(-1.5, min(1.5, r["zoom"] if r["inlier"] >= 0.5 else 0)) / 3
                                             for r in rows], (150, 255, 150))]
    if env_db is not None:
        per = len(env_db) / n
        panels.append(("Lautstaerke (dBFS -60..0)",
                       [max(0.0, min(1.0, (env_db[min(len(env_db) - 1, int(i * per))] + 60) / 60)) for i in range(n)],
                       (255, 130, 200)))
    ph, pad = 120, 34
    H = len(panels) * (ph + pad) + 30
    img = Image.new("RGB", (W + 20, H), (18, 18, 22))
    d = ImageDraw.Draw(img)
    f = font(15)
    for p, (title, vals, col) in enumerate(panels):
        y0 = 10 + p * (ph + pad) + 20
        d.text((12, y0 - 20), title, fill=(230, 230, 230), font=f)
        d.rectangle([10, y0, 10 + W, y0 + ph], outline=(70, 70, 80))
        for s in range(0, int(n / fps) + 1):
            x = 10 + int(s * fps * W / n)
            d.line([x, y0, x, y0 + ph], fill=(60, 60, 70) if s % 5 else (110, 110, 125))
            if p == len(panels) - 1 and s % 5 == 0:
                d.text((x + 2, y0 + ph + 2), f"{s}s", fill=(200, 200, 200), font=f)
        pts = [(10 + i * W / n, y0 + ph - v * ph) for i, v in enumerate(vals)]
        d.line(pts, fill=col, width=1)
        for e in events:
            x = 10 + int(e["frame"] * W / n)
            d.line([x, y0, x, y0 + ph], fill=(255, 60, 60), width=1)
    img.save(out / "timeline.png")


# --------------------------------------------------------------------------- Hauptprogramm
def main():
    ap = argparse.ArgumentParser(description="Video vermessen (Technik, Schnitt, Kamera, Farbe, Ton)")
    ap.add_argument("video")
    ap.add_argument("out")
    ap.add_argument("--kein-ton", action="store_true")
    a = ap.parse_args()
    video, out = Path(a.video), Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    result = {"technik": probe(video)}
    fp = frame_pass(video, out)
    events = find_events(fp["rows"])
    result["bilder_gelesen"] = fp["n"]
    result["schnitt"] = {
        "ereignisse": events,
        "harte_schnitte_kandidaten": sum(1 for e in events if e["bilder"] == 1),
        "schnelle_uebergaenge_kandidaten": sum(1 for e in events if e["bilder"] > 1),
    }
    times = [0.0] + [e["t"] for e in events] + [fp["n"] / fp["fps"]]
    gaps = np.diff(times)
    result["schnitt"]["abstand_zwischen_ereignissen_s"] = {
        "median": round(float(np.median(gaps)), 2), "min": round(float(gaps.min()), 2),
        "max": round(float(gaps.max()), 2)}
    result["kamera"] = camera_stats(fp["rows"], fp["scale"], events)
    result["farbe"] = colour_stats(fp["colour_rows"], fp["samples"], out)
    result["dateien"] = {"sheets": make_sheets(fp["tiles"], out),
                         "events": event_strips(video, events, out, fp["fps"])}
    env_db = None
    if not a.kein_ton:
        env_db, result["ton"] = audio_pass(video, out)
    timeline_image(fp["rows"], fp["scale"], events, env_db, fp["fps"], out)

    with open(out / "frames.csv", "w", newline="", encoding="utf-8") as fh:
        wr = csv.DictWriter(fh, fieldnames=list(fp["rows"][0].keys()))
        wr.writeheader()
        for r in fp["rows"]:
            wr.writerow({k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()})
    with open(out / "farbe_je_sekunde.json", "w", encoding="utf-8") as fh:
        json.dump(fp["colour_rows"], fh, indent=1)
    with open(out / "messwerte.json", "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=2, ensure_ascii=False)
    print(f"OK {video.name}: {fp['n']} Bilder, {len(events)} Ereignisse, "
          f"Kamera bewegt {result['kamera']['anteil_kamera_bewegt'] * 100:.0f} %")


if __name__ == "__main__":
    sys.exit(main())
