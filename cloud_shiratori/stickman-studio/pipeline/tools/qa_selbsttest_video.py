#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
qa_selbsttest_video.py - beweist, dass die Videopruefung Fehler wirklich findet.

Nimmt die Einzelbilder des Technik-Probeclips, baut je Fall genau einen Fehler ein (Flackern, Blitzer,
Standbild, Schwarzbild, falsches Format, Bildsprung, schlechter Ton, fehlendes Geraeusch), kodiert ein
Testvideo und kontrolliert, ob qa_video.py den Fehler meldet. Dazu Gegenproben ohne Fehler.

Aufruf (System-Python, vorher einmal 'python studio.py probe --final'):
    python pipeline/tools/qa_selbsttest_video.py

Ergebnis: qa/berichte/selbsttest_video.md. Die Testvideos werden danach wieder geloescht.
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT, path  # noqa: E402

FRAMES_DIR = path("produktionen") / "_technikprobe" / "render" / "bilder"
QA = Path(__file__).with_name("qa_video.py")
FPS = 30


def load_frames():
    files = sorted(FRAMES_DIR.glob("bild_*.png"))
    if len(files) < 100:
        raise SystemExit("Einzelbilder des Probeclips fehlen. Erst 'python studio.py probe --final' ausfuehren.")
    return [cv2.imread(str(f)) for f in files]


def encode(frames, out, audio=None, size=None, fps=FPS):
    h, w = frames[0].shape[:2]
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-"]
    if audio:
        cmd += ["-i", str(audio)]
    cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(fps)]
    if size:
        cmd += ["-vf", f"scale={size}"]
    if audio:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"]
    cmd.append(str(out))
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.tobytes())
    p.stdin.close()
    err = p.stderr.read().decode(errors="replace")
    if p.wait() != 0:
        raise RuntimeError(err[-500:])
    return out


def tone(out, lufs=None, gap=None, level=0.25, dur=4.0):
    """Zweiklang als WAV; lufs = Ziel-Lautheit (wird gemessen und angepasst), gap = (von, bis) Stille in s."""
    sr = 48000
    t = np.arange(int(sr * dur)) / sr
    x = level * (0.6 * np.sin(2 * np.pi * 330 * t) + 0.4 * np.sin(2 * np.pi * 495 * t))
    if gap:
        x[int(gap[0] * sr):int(gap[1] * sr)] = 0.0

    def write(sig):
        with wave.open(str(out), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((np.repeat(np.clip(sig, -1, 1)[:, None], 2, axis=1) * 32767).astype("<i2").tobytes())
    write(x)
    if lufs is not None:
        r = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(out), "-af", "ebur128", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        ist = float(re.search(r"I:\s+(-?[\d.]+) LUFS", r[r.rfind("Summary"):]).group(1))
        write(x * 10 ** ((lufs - ist) / 20))
    return out


def clicks(out, times, dur=4.0):
    sr = 48000
    x = np.zeros(int(sr * dur))
    rng = np.random.default_rng(3)
    for t in times:
        n = int(0.06 * sr)
        x[int(t * sr):int(t * sr) + n] = 0.25 * rng.standard_normal(n) * np.linspace(1, 0, n)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return out


def run_qa(video, tmp, *extra):
    out = tmp / ("qa_" + video.stem)
    out.mkdir(exist_ok=True)
    subprocess.run([sys.executable, str(QA), str(video), "--aus", str(out), *extra], capture_output=True, text=True)
    rep = sorted(out.glob("*.json"))
    return json.loads(rep[-1].read_text(encoding="utf-8"))["befunde"] if rep else []


def has(items, pruefung, status):
    return any(i["pruefung"] == pruefung and i["status"] == status for i in items)


def clean(items, pruefung=None):
    return not any(i["status"] in ("FEHLER", "WARNUNG") and (pruefung is None or i["pruefung"] == pruefung) for i in items)


def main():
    base = load_frames()
    tmp = Path(tempfile.mkdtemp(prefix="studio_qa_"))
    rows = []

    def case(text, expect, ok, items):
        melde = "; ".join(f"{i['pruefung']}: {i['text']}" for i in items if i["status"] in ("FEHLER", "WARNUNG"))[:150]
        rows.append((text, expect, "ja" if ok else "NEIN", melde))
        print(f"{'ok  ' if ok else 'LUECKE'} {text:58} {melde[:90]}")

    try:
        # Gegenprobe
        it = run_qa(encode(base, tmp / "sauber.mp4"), tmp, "--ohne-ton", "--schnitte", "keine")
        case("Gegenprobe: unveraenderter Probeclip", "keine Meldung", clean(it), it)

        f = [b.copy() for b in base]
        for i in range(30, 60):
            f[i] = np.clip(f[i].astype(np.float32) * (1.07 if i % 2 else 0.93), 0, 255).astype(np.uint8)
        it = run_qa(encode(f, tmp / "flackern_ganz.mp4"), tmp, "--ohne-ton", "--schnitte", "keine")
        case("Flackern: ganzes Bild pulsiert 1 s lang", "Flackern FEHLER", has(it, "Flackern", "FEHLER"), it)

        f = [b.copy() for b in base]
        for i in range(30, 60):
            reg = f[i][900:1060, 420:580].astype(np.int16) + (22 if i % 2 else -22)
            f[i][900:1060, 420:580] = np.clip(reg, 0, 255).astype(np.uint8)
        it = run_qa(encode(f, tmp / "flackern_stelle.mp4"), tmp, "--ohne-ton", "--schnitte", "keine")
        case("Flackern: eine Stelle von 160 x 160 Pixeln flackert", "Flackern WARNUNG", has(it, "Flackern", "WARNUNG"), it)

        f = list(base)
        f[80] = base[5]
        it = run_qa(encode(f, tmp / "blitzer.mp4"), tmp, "--ohne-ton", "--schnitte", "keine")
        case("Blitzer: ein einzelnes falsches Bild", "Blitzer FEHLER", has(it, "Blitzer", "FEHLER"), it)

        f = list(base)
        for i in range(60, 101):
            f[i] = base[60]
        it = run_qa(encode(f, tmp / "standbild.mp4"), tmp, "--ohne-ton")
        case("Standbild: 1,4 s ohne Bewegung", "Standbild FEHLER", has(it, "Standbild", "FEHLER"), it)

        f = list(base)
        for i in range(20, 26):
            f[i] = np.zeros_like(base[0])
        it = run_qa(encode(f, tmp / "schwarz.mp4"), tmp, "--ohne-ton")
        case("Schwarzbild: 6 schwarze Bilder", "Schwarzbild FEHLER", has(it, "Schwarzbild", "FEHLER"), it)

        it = run_qa(encode(base, tmp / "format.mp4", size="720:1280", fps=25), tmp, "--ohne-ton")
        ok = sum(1 for i in it if i["pruefung"] == "Format" and i["status"] == "FEHLER") == 2
        case("Format: 720 x 1280 und 25 Bilder/s", "2 x Format FEHLER", ok, it)

        f = base[:60] + base[:60]
        v = encode(f, tmp / "sprung.mp4")
        it = run_qa(v, tmp, "--ohne-ton", "--schnitte", "keine")
        case("Bildsprung: ungeplanter harter Schnitt bei 2,0 s", "Schnitte FEHLER", has(it, "Schnitte", "FEHLER"), it)
        it = run_qa(v, tmp, "--ohne-ton", "--schnitte", "2.0")
        case("Gegenprobe: derselbe Schnitt, aber geplant", "keine Meldung bei Schnitte", clean(it, "Schnitte"), it)

        it = run_qa(encode(base, tmp / "ohne_ton.mp4"), tmp)
        case("Ton fehlt ganz (ohne Vermerk 'ohne Ton')", "Ton FEHLER", has(it, "Ton", "FEHLER"), it)

        it = run_qa(encode(base, tmp / "ton_schlecht.mp4", audio=tone(tmp / "leise.wav", gap=(1.0, 2.5), level=0.02)), tmp)
        ok = sum(1 for i in it if i["pruefung"] == "Ton" and i["status"] == "FEHLER") >= 2
        case("Ton zu leise und 1,5 s Stille", "Ton FEHLER (Lautheit und Stille)", ok, it)

        it = run_qa(encode(base, tmp / "ton_gut.mp4", audio=tone(tmp / "gut.wav", lufs=-14.0)), tmp)
        case("Gegenprobe: Ton bei -14 LUFS ohne Luecke", "keine Meldung bei Ton", clean(it, "Ton"), it)

        sfx = clicks(tmp / "sfx.wav", [1.0, 2.0])
        v = encode(base, tmp / "cues.mp4")
        cues = tmp / "cues3.json"
        cues.write_text(json.dumps([{"t": 1.0, "name": "schritt"}, {"t": 2.0, "name": "tuer"}, {"t": 3.0, "name": "glas"}]))
        it = run_qa(v, tmp, "--ohne-ton", "--cues", str(cues), "--geraeusche", str(sfx))
        ok = sum(1 for i in it if i["pruefung"] == "Geraeusche" and i["status"] == "FEHLER") == 1
        case("Geraeusch fehlt: 3 geplant, 2 vorhanden", "genau 1 x Geraeusche FEHLER", ok, it)
        cues2 = tmp / "cues2.json"
        cues2.write_text(json.dumps([{"t": 1.0, "name": "schritt"}, {"t": 2.0, "name": "tuer"}]))
        it = run_qa(v, tmp, "--ohne-ton", "--cues", str(cues2), "--geraeusche", str(sfx))
        case("Gegenprobe: alle geplanten Geraeusche vorhanden", "Geraeusche OK", has(it, "Geraeusche", "OK"), it)
        cues4 = tmp / "cues4.json"
        cues4.write_text(json.dumps([{"t": 1.3, "name": "schritt zu spaet geplant"}, {"t": 2.0, "name": "tuer"}]))
        it = run_qa(v, tmp, "--ohne-ton", "--cues", str(cues4), "--geraeusche", str(sfx))
        ok = sum(1 for i in it if i["pruefung"] == "Geraeusche" and i["status"] == "FEHLER") == 1
        case("Geraeusch versetzt: 0,3 s (9 Bilder) neben der Soll-Stelle", "genau 1 x Geraeusche FEHLER", ok, it)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    luecken = sum(1 for r in rows if r[2] != "ja")
    out = path("qa") / "berichte" / "selbsttest_video.md"
    lines = ["# Selbsttest der Videopruefung", "", f"- Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}",
             f"- **Ergebnis: {len(rows) - luecken} von {len(rows)} Faellen wie erwartet**" + ("" if not luecken else f", {luecken} LUECKE(N)"),
             "", "Grundlage sind die 120 Einzelbilder des Technik-Probeclips. Je Fall wird genau ein Fehler eingebaut.", "",
             "| Fall | erwartet | stimmt | Meldungen der Pruefung |", "|---|---|---|---|"]
    lines += [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in rows]
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"SELBSTTEST VIDEO: {len(rows) - luecken} von {len(rows)} wie erwartet -> {out.relative_to(ROOT)}")
    return 1 if luecken else 0


if __name__ == "__main__":
    sys.exit(main())
