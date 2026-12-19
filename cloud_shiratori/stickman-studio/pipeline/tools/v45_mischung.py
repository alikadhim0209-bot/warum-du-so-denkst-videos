#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v45_mischung.py - Ton fuer den Produktionstest Version 4.5 mischen und das Video bauen (Kopie von v44_mischung.py
mit eigenen Pfaden; die 4.3-Datei bleibt unveraendert).

Aufruf (System-Python), nachdem 85_v45_film.py die Bilder gerendert hat:
    python pipeline/tools/v45_mischung.py

Wie v3_mischung.py (gleiche Bausteine): Stimmen, leises synthetisches Strassen-Grundrauschen, synthetische Schritte an
den Zeitpunkten, an denen ein Fuss aufsetzt (beim Laufen etwas lauter; waehrend gesprochener Saetze 10 dB leiser). Ergebnis:
    charakterdesign_v4_5/05_animationstest/ton/gesamt.wav und charakterdesign_v4_5/05_animationstest/produktionstest_v45.mp4
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Lautheit, Spitzen und Stille, nicht der Klangeindruck.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import CFG, ROOT  # noqa: E402
from v3_mischung import SR, atmo, lade, lufs, schritt, speichere  # noqa: E402

BASE = ROOT / "charakterdesign_v4_5" / "05_animationstest"
TON = BASE / "ton"


def main():
    rnd = np.random.default_rng(11)
    stimme = lade(TON / "dialog.wav")
    n = len(stimme)
    a = atmo(n, rnd)
    a *= 10 ** (-40 / 20) / (np.sqrt(np.mean(a ** 2)) + 1e-9)
    # 4.4: Strassenton waehrend gesprochener Saetze 8 dB leiser (weich ein- und ausgeblendet, 0,15 s) - gemessen: das
    # Rauschen vor dem 'f' von 'fuer' machte fuer die Spracherkennung aus 'etwa' ein 'etwas'
    huelle = np.ones(n)
    for z in json.loads((TON / "dialog.json").read_text(encoding="utf-8"))["zeilen"]:
        i0, i1 = int((z["start"] - 0.15) * SR), int((z["ende"] + 0.15) * SR)
        huelle[max(0, i0):min(n, i1)] = 10 ** (-8 / 20)
    k = int(0.15 * SR)
    huelle = np.convolve(huelle, np.ones(k) / k, mode="same")
    a *= huelle[:, None] if a.ndim == 2 else huelle
    s = np.zeros_like(stimme)
    plan = json.loads((TON / "schritte.json").read_text(encoding="utf-8")) if (TON / "schritte.json").is_file() else []
    # 4.3: Schritte waehrend gesprochener Saetze 10 dB leiser (sonst ueberdeckten zwei Schritte von Max das '-ft' in
    # 'Geschafft!' - die Spracherkennung hoerte 'Geschah')
    saetze = [(z["start"] - 0.1, z["ende"] + 0.1) for z in json.loads((TON / "dialog.json").read_text(encoding="utf-8"))["zeilen"]]
    for p in plan:
        i = int(p["t"] * SR)
        pegel = rnd.uniform(-24, -20) if p.get("laufen") else rnd.uniform(-28, -24)
        if any(a <= p["t"] <= b for a, b in saetze):
            pegel -= 10.0
        k = schritt(rnd, 0.07 if p.get("laufen") else 0.09) * 10 ** (pegel / 20)
        if i + len(k) <= n:
            s[i:i + len(k)] += k
    speichere(TON / "_mix.wav", stimme + a + s)
    ist, _ = lufs(TON / "_mix.wav")
    ziel = CFG["ton"]["lufs_ziel"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TON / "_mix.wav"), "-af",
                    f"volume={ziel - ist:.2f}dB,alimiter=limit=0.82:level=false", "-ar", str(SR), str(TON / "gesamt.wav")], check=True)
    (TON / "_mix.wav").unlink()
    nachher, spitze = lufs(TON / "gesamt.wav")
    print(f"MISCHUNG {len(plan)} Schritte, Lautheit {nachher} LUFS, Spitze {spitze} dBFS (true peak)")
    R = CFG["render"]
    out = BASE / "produktionstest_v45.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-framerate", str(R["fps"]), "-start_number", "1", "-i", str(BASE / "bilder" / "bild_%04d.png"),
           "-i", str(TON / "gesamt.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", str(R["video_crf"]), "-pix_fmt", "yuv420p",
           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart",
           "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-shortest", str(out)]
    subprocess.run(cmd, check=True)
    print("VIDEO", out, round(out.stat().st_size / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
