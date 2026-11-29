"""Misst die Farben der Untertitel eines Videos: Grundfarbe der Schrift und Akzentfarbe des gerade gesprochenen Worts.

    python qa/untertitel_akzentfarbe.py VIDEO [--band 0.775 0.84] [--fps 2] [--json AUSGABE.json] [--beispiel BILD.png]

Verfahren (g = gemessen):
  1. Alle 1/fps Sekunden ein Bild (ffmpeg, verkleinert auf 360x640), davon nur die Schriftzeile der Untertitel (Anteil der
     Bildhoehe; Standard 0,775-0,84 = die Zeile in allen drei Referenzen, an Ausschnitten gesehen).
  2. Schrift = Flecken heller Bildpunkte, unter denen ein dunkler Schlagschatten liegt (so sehen die Untertitel-Glyphen in allen
     drei Referenzen aus): sehr hell und kaum gesaettigt (Grundfarbe) bzw. kraeftig gesaettigt und hell (Akzent). Ein Bild zaehlt
     nur, wenn darin mindestens 60 solche Schriftpunkte liegen.
  3. Akzentfarbe = Median der gesaettigten Schriftpunkte im haeufigsten Farbton-Fenster (30 Grad breit, auch ueber 0 Grad
     hinweg). Dazu: in wie vielen Untertitel-Bildern ein Akzent vorkommt.
Grenze der Methode: Ein gleichfarbiger Bildinhalt direkt hinter dem Untertitel kann mitgezaehlt werden; die Bildtafel
(--beispiel) zeigt die erkannten Punkte zur Sichtkontrolle.
"""
import argparse
import json
import subprocess
import sys

import cv2
import numpy as np

W, H = 360, 640


def bilder(video, fps):
    cmd = ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    roh = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(roh, np.uint8).reshape(-1, H, W, 3)


def hexfarbe(bgr):
    b, g, r = [int(round(x)) for x in bgr]
    return f"#{r:02x}{g:02x}{b:02x}"


def _mit_schatten(maske, v_bild, zeile0, mindest=12):
    """Behaelt nur zusammenhaengende Flecken, unter denen ein dunkler Schatten liegt (Untertitel-Glyphen haben einen; Bildinhalte
    wie Pinselstriche oder Laternen meist nicht): mittlere Helligkeit 2-5 Zeilen unter dem Fleck < 60 % der Fleckhelligkeit."""
    n, lab, st, _ = cv2.connectedComponentsWithStats(maske.astype(np.uint8), connectivity=8)
    out = np.zeros_like(maske)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < mindest or h > 40:
            continue
        unten = v_bild[zeile0 + y + h + 1: zeile0 + y + h + 5, x: x + w]
        if unten.size and unten.mean() < 0.6 * v_bild[zeile0 + y: zeile0 + y + h, x: x + w][lab[y: y + h, x: x + w] == i].mean():
            out |= lab == i
    return out


def messe(video, band=(0.775, 0.84), fps=2.0, beispiel=None):
    folge = bilder(video, fps)
    r0, r1 = int(H * band[0]), int(H * band[1])
    akzent_pkt, grund_pkt, akzent_bilder, ut_bilder = [], [], 0, 0
    beste = (0, None, None)
    for f in folge:
        crop = f[r0:r1]
        hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
        v_bild = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)[..., 2].astype(float)
        hsv_s, hsv_v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
        grund = _mit_schatten((hsv_s < 45) & (hsv_v > 205), v_bild, r0)
        akzent = _mit_schatten((hsv_s > 120) & (hsv_v > 180), v_bild, r0)
        if grund.sum() < 60 and akzent.sum() < 60:
            continue
        ut_bilder += 1
        if grund.sum():
            grund_pkt.append(crop[grund])
        if akzent.sum() >= 30:
            akzent_bilder += 1
            akzent_pkt.append(np.concatenate([crop[akzent], hsv[akzent][:, :1]], axis=1))
            if akzent_bilder in (5, 25, 45, 65):                      # Beispiele aus der Folge, nicht das "beste" Bild
                beste = (beste[0] + 1, (beste[1] or []) + [crop.copy()], (beste[2] or []) + [akzent.copy()])
    out = {"video": video.rsplit("/", 1)[-1], "band": list(band), "bilder_geprueft": int(len(folge)), "bilder_mit_untertitel": ut_bilder,
           "bilder_mit_akzent": akzent_bilder}
    if grund_pkt:
        out["grundfarbe"] = hexfarbe(np.median(np.concatenate(grund_pkt), axis=0))
    if akzent_pkt:
        alle = np.concatenate(akzent_pkt)
        farbton = alle[:, 3].astype(int) * 2                          # OpenCV-Farbton 0..179 -> Grad
        hist, kanten = np.histogram(farbton, bins=36, range=(0, 360))
        fenster = [hist[(i - 1) % 36] + hist[i] + hist[(i + 1) % 36] for i in range(36)]    # Farbton-Fenster ueber 30 Grad, auch ueber 0 Grad hinweg
        k = int(np.argmax(fenster))
        mitte = k * 10 + 5
        nah = lambda h: np.minimum(np.abs(h - mitte), 360 - np.abs(h - mitte)) <= 15
        auswahl = alle[nah(farbton)]
        out["akzentfarbe"] = hexfarbe(np.median(auswahl[:, :3], axis=0))
        out["akzent_farbton_grad"] = mitte
        out["akzent_anteil_im_hauptfarbton"] = round(float(len(auswahl) / len(alle)), 3)
        out["farbton_histogramm"] = {f"{int(kanten[i])}-{int(kanten[i + 1])}": int(hist[i]) for i in range(36) if hist[i] > 0.02 * hist.max()}
    if beispiel and beste[1]:
        reihen = []
        for crop, maske in zip(beste[1], beste[2]):
            markiert = crop.copy()
            markiert[maske] = (0, 255, 0)
            reihen += [crop, markiert]
        cv2.imwrite(beispiel, cv2.resize(np.vstack(reihen), None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--band", nargs=2, type=float, default=[0.775, 0.84])
    ap.add_argument("--fps", type=float, default=2.0)
    ap.add_argument("--json")
    ap.add_argument("--beispiel")
    a = ap.parse_args()
    out = messe(a.video, tuple(a.band), a.fps, a.beispiel)
    print(json.dumps(out, ensure_ascii=False))
    if a.json:
        json.dump(out, open(a.json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())
