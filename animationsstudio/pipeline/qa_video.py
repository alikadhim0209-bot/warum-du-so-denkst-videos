"""QA für das fertige Video (ohne Blender; braucht nur Python 3 + ffmpeg/ffprobe + numpy).

Aufruf:  python3 qa_video.py video.mp4 [--out berichte/] [--untertitel untertitel.ass]
Prüft: Format (9:16, 1080x1920, 30/60 fps, H.264, yuv420p, AAC 48 kHz), Länge, Schwarzbilder,
eingefrorene Bilder, Flackern (Helligkeitssprünge ohne Schnitt), Lautheit (-14 LUFS), Spitzen (≤ -1 dBTP),
Übersteuerung, lange Stille, Ton/Bild-Länge.
Ergebnis: qa_video.json + qa_video.md, Rückgabecode 1 bei FEHLER.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ZIEL = {"breite": 1080, "hoehe": 1920, "fps": (30, 60), "laenge_s": (15, 180), "lufs": -14.0, "lufs_tol": 1.5,
        "true_peak": -1.0, "stille_s": 1.2, "flacker_sprung": 0.06}


def ffprobe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def ffmpeg_stderr(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats"] + args + ["-f", "null", "-"], capture_output=True, text=True).stderr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--out", default=".")
    ap.add_argument("--vorschau", action="store_true", help="Vorschau-Video (halbe Auflösung, kurz) – Format nur als Warnung")
    a = ap.parse_args()
    items = []

    def add(check, status, detail):
        items.append({"pruefung": check, "status": status, "detail": detail})

    p = ffprobe(a.video)
    v = next((s for s in p["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in p["streams"] if s["codec_type"] == "audio"), None)
    dur = float(p["format"]["duration"])
    if not v:
        add("format.video", "FEHLER", "keine Videospur")
    else:
        fps = eval(v["avg_frame_rate"]) if v["avg_frame_rate"] != "0/0" else 0  # noqa: S307 (nur Bruch aus ffprobe)
        ok_res = (v["width"], v["height"]) == (ZIEL["breite"], ZIEL["hoehe"])
        vorschau_res = a.vorschau and v["width"] * 16 == v["height"] * 9
        add("format.aufloesung", "OK" if ok_res else ("WARNUNG" if vorschau_res else "FEHLER"),
            f"{v['width']}x{v['height']}" + (" (Vorschau, 9:16 korrekt)" if vorschau_res and not ok_res else ""))
        add("format.fps", "OK" if round(fps) in ZIEL["fps"] and abs(fps - round(fps)) < 0.01 else "FEHLER", f"{fps:.3f} fps")
        add("format.codec", "OK" if v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p" else "WARNUNG", f"{v['codec_name']} {v.get('pix_fmt')}")
    if not au:
        add("ton.spur", "FEHLER", "keine Tonspur")
    else:
        add("ton.format", "OK" if au["codec_name"] == "aac" and au["sample_rate"] == "48000" else "WARNUNG", f"{au['codec_name']} {au['sample_rate']} Hz {au.get('channels')} Kanäle")
        ad = float(au.get("duration", dur)); vd = float(v.get("duration", dur)) if v else dur
        add("ton.laenge", "OK" if abs(ad - vd) < 0.1 else "WARNUNG", f"Ton {ad:.2f} s / Bild {vd:.2f} s")
    add("format.laenge", "OK" if ZIEL["laenge_s"][0] <= dur <= ZIEL["laenge_s"][1] else "WARNUNG", f"{dur:.2f} s")

    # Schwarzbilder / eingefrorene Bilder
    err = ffmpeg_stderr(["-i", a.video, "-vf", "blackdetect=d=0.15:pix_th=0.06,freezedetect=n=0.002:d=1.5", "-an"])
    blacks = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", err)
    freezes = re.findall(r"freeze_start: ([\d.]+)", err)
    add("bild.schwarz", "OK" if not blacks else "WARNUNG", "keine" if not blacks else f"{len(blacks)}× Schwarzbild: " + ", ".join(f"{float(s):.1f}–{float(e):.1f}s" for s, e in blacks[:5]))
    add("bild.eingefroren", "OK" if not freezes else "WARNUNG", "keine" if not freezes else f"{len(freezes)}× Standbild > 1,5 s ab " + ", ".join(f"{float(s):.1f}s" for s in freezes[:5]))

    # Flackern: Helligkeit pro Frame, Sprünge die sofort zurückgehen (kein Schnitt)
    err = ffmpeg_stderr(["-i", a.video, "-vf", "scale=180:320,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-an"])
    y = np.array([float(x) for x in re.findall(r"lavfi\.signalstats\.YAVG=([\d.]+)", err)]) / 255.0
    flick = 0
    if len(y) > 3:
        d1, d2 = y[1:-1] - y[:-2], y[2:] - y[1:-1]
        flick = int(np.sum((np.abs(d1) > ZIEL["flacker_sprung"]) & (np.abs(d2) > ZIEL["flacker_sprung"]) & (np.sign(d1) != np.sign(d2))))
    add("bild.flackern", "OK" if flick == 0 else ("WARNUNG" if flick < 4 else "FEHLER"), f"{flick} Helligkeits-Ausreißer (Ein-Frame-Sprünge)")

    if au:
        err = ffmpeg_stderr(["-i", a.video, "-vn", "-af", "ebur128=peak=true"])
        summ = err[err.rfind("Summary:"):]
        lufs = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1))
        tp = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1))
        add("ton.lautheit", "OK" if abs(lufs - ZIEL["lufs"]) <= ZIEL["lufs_tol"] else "FEHLER", f"{lufs:.1f} LUFS (Ziel {ZIEL['lufs']})")
        add("ton.spitze", "OK" if tp <= ZIEL["true_peak"] else "FEHLER", f"{tp:.1f} dBTP (max {ZIEL['true_peak']})")
        err = ffmpeg_stderr(["-i", a.video, "-vn", "-af", f"silencedetect=n=-45dB:d={ZIEL['stille_s']}"])
        sil = re.findall(r"silence_start: ([\d.]+)", err)
        add("ton.stille", "OK" if not sil else "WARNUNG", "keine langen Pausen" if not sil else f"{len(sil)}× Stille > {ZIEL['stille_s']} s ab " + ", ".join(f"{float(s):.1f}s" for s in sil[:5]))

    summary = {k: sum(1 for i in items if i["status"] == k) for k in ("OK", "WARNUNG", "FEHLER")}
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    (out / "qa_video.json").write_text(json.dumps({"datei": a.video, "zusammenfassung": summary, "befunde": items}, ensure_ascii=False, indent=1), encoding="utf-8")
    md = ["# QA-Bericht – Video", "", f"Datei: `{a.video}`", "", "| Prüfung | Status | Detail |", "|---|---|---|"]
    md += [f"| {i['pruefung']} | {i['status']} | {i['detail']} |" for i in items]
    (out / "qa_video.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))
    for i in items:
        print(f"  [{i['status']:7s}] {i['pruefung']}: {i['detail']}")
    sys.exit(1 if summary["FEHLER"] else 0)


if __name__ == "__main__":
    main()
