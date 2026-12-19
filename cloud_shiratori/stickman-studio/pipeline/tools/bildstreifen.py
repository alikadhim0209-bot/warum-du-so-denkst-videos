#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
bildstreifen.py - aufeinanderfolgende Einzelbilder als Streifen/Raster ausgeben.
Damit prueft man Bewegungen (Gehzyklus, Mundbewegung, Kamerafahrt) Bild fuer Bild.

Aufruf:
    python pipeline/tools/bildstreifen.py <video> <start_s> <ausgabe.jpg>
           [--anzahl 16] [--schritt 2] [--spalten 8] [--breite 240]
           [--ausschnitt x0,y0,x1,y1]   (Anteile 0..1, z. B. 0.2,0.1,0.8,0.7)
"""
import argparse
import sys

import cv2
from PIL import Image, ImageDraw, ImageFont


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("start", type=float)
    ap.add_argument("out")
    ap.add_argument("--anzahl", type=int, default=16)
    ap.add_argument("--schritt", type=int, default=2)
    ap.add_argument("--spalten", type=int, default=8)
    ap.add_argument("--breite", type=int, default=240)
    ap.add_argument("--ausschnitt", default=None)
    a = ap.parse_args()

    cap = cv2.VideoCapture(a.video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    first = int(round(a.start * fps))
    want = [first + i * a.schritt for i in range(a.anzahl)]
    crop = [float(v) for v in a.ausschnitt.split(",")] if a.ausschnitt else None
    tiles, n = [], 0
    while n <= want[-1]:
        ok, frame = cap.read()
        if not ok:
            break
        if n in want:
            h, w = frame.shape[:2]
            if crop:
                frame = frame[int(crop[1] * h):int(crop[3] * h), int(crop[0] * w):int(crop[2] * w)]
                h, w = frame.shape[:2]
            th = int(round(a.breite * h / w))
            tiles.append((n, cv2.cvtColor(cv2.resize(frame, (a.breite, th), interpolation=cv2.INTER_AREA),
                                          cv2.COLOR_BGR2RGB)))
        n += 1
    cap.release()
    if not tiles:
        raise SystemExit("keine Bilder gelesen")
    th = tiles[0][1].shape[0]
    rows = (len(tiles) + a.spalten - 1) // a.spalten
    img = Image.new("RGB", (a.spalten * a.breite, rows * (th + 22)), (20, 20, 20))
    d = ImageDraw.Draw(img)
    try:
        f = ImageFont.truetype("arialbd.ttf", 16)
    except OSError:
        f = ImageFont.load_default()
    for k, (fr, tile) in enumerate(tiles):
        x, y = (k % a.spalten) * a.breite, (k // a.spalten) * (th + 22)
        d.text((x + 4, y + 2), f"#{fr} {fr / fps:.2f}s", fill=(255, 220, 60), font=f)
        img.paste(Image.fromarray(tile), (x, y + 22))
    img.save(a.out, quality=90)
    print(f"OK {a.out}: {len(tiles)} Bilder ab {a.start}s, Schritt {a.schritt}")


if __name__ == "__main__":
    sys.exit(main())
