#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v3_mischung.py - Ton fuer den Animationstest v3 fertig mischen und das Video bauen.

Aufruf (System-Python), nachdem 63_v3_dialog.py die Bilder gerendert hat:
    python pipeline/tools/v3_mischung.py

Spuren:
- Stimmen: ton/dialog.wav (aus v3_dialog_ton.py)
- Strassen-Grundrauschen: synthetisch erzeugt (gefiltertes Rauschen, keine echte Aufnahme), damit es nirgends ganz
  still ist. Liegt etwa 24 LU unter der Stimme.
- Schritte: kurze, gefilterte Geraeusche genau dann, wenn ein Fuss aufsetzt (Zeitpunkte aus ton/schritte.json,
  geschrieben von der Szene). Ebenfalls synthetisch.
Ergebnis: ton/gesamt.wav (-14 LUFS, Spitzen begrenzt) und ausgabe/charaktertest_v3.mp4 (1080x1920, 30 fps, H.264 + AAC).
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Lautheit, Spitzen und Stille, nicht der Klangeindruck.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import CFG, ROOT  # noqa: E402

BASE = ROOT / "productions" / "_charaktertest_v3"
TON = BASE / "ton"
SR = 48000


def lade(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def speichere(path, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(path)],
                   input=x.astype(np.float32).tobytes(), check=True)


def lufs(path):
    out = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    s = out[out.rfind("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", s).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", s).group(1))


def atmo(n, rnd):
    """Leises Strassenrauschen: rosa Rauschen, tiefe und hohe Anteile gedaempft, langsam an- und abschwellend."""
    from scipy.signal import lfilter
    w = rnd.standard_normal((n, 2))
    # rosa Rauschen (1/f) ueber ein Standard-Filter
    out = lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], w, axis=0)
    t = np.arange(n) / SR
    huelle = 0.75 + 0.25 * np.sin(2 * np.pi * 0.09 * t + 0.7) * np.sin(2 * np.pi * 0.031 * t)
    return out * huelle[:, None]


def schritt(rnd, laenge=0.09):
    n = int(laenge * SR)
    t = np.arange(n) / SR
    klick = rnd.standard_normal(n) * np.exp(-t / 0.012)
    # grob bandbegrenzt: Differenz zweier geglaetteter Versionen
    k1 = np.convolve(klick, np.ones(6) / 6, "same")
    k2 = np.convolve(klick, np.ones(40) / 40, "same")
    band = k1 - k2
    dumpf = np.sin(2 * np.pi * rnd.uniform(85, 110) * t) * np.exp(-t / 0.018)
    s = 0.7 * band / (np.abs(band).max() + 1e-9) + 0.5 * dumpf
    return np.stack([s, s], 1).astype(np.float32)


def main():
    rnd = np.random.default_rng(7)
    stimme = lade(TON / "dialog.wav")
    n = len(stimme)
    # Grundrauschen
    a = atmo(n, rnd)
    a *= 10 ** (-40 / 20) / (np.sqrt(np.mean(a ** 2)) + 1e-9)          # etwa -40 dBFS RMS
    # Schritte
    s = np.zeros_like(stimme)
    plan = json.loads((TON / "schritte.json").read_text(encoding="utf-8")) if (TON / "schritte.json").is_file() else []
    for p in plan:
        i = int(p["t"] * SR)
        k = schritt(rnd) * 10 ** (rnd.uniform(-27, -23) / 20)
        if i + len(k) <= n:
            s[i:i + len(k)] += k
    mix = stimme + a + s
    speichere(TON / "_mix.wav", mix)
    ist, _ = lufs(TON / "_mix.wav")
    ziel = CFG["ton"]["lufs_ziel"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TON / "_mix.wav"), "-af",
                    f"volume={ziel - ist:.2f}dB,alimiter=limit=0.82:level=false", "-ar", str(SR), str(TON / "gesamt.wav")], check=True)
    (TON / "_mix.wav").unlink()
    nachher, spitze = lufs(TON / "gesamt.wav")
    print(f"MISCHUNG {len(plan)} Schritte, Lautheit {nachher} LUFS, Spitze {spitze} dBFS (true peak)")
    # Video
    bilder = BASE / "render" / "bilder"
    out = BASE / "ausgabe" / "charaktertest_v3.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    R = CFG["render"]
    cmd = ["ffmpeg", "-v", "error", "-y", "-framerate", str(R["fps"]), "-start_number", "1", "-i", str(bilder / "bild_%04d.png"),
           "-i", str(TON / "gesamt.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", str(R["video_crf"]), "-pix_fmt", "yuv420p",
           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart",
           "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-shortest", str(out)]
    subprocess.run(cmd, check=True)
    print("VIDEO", out, round(out.stat().st_size / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
