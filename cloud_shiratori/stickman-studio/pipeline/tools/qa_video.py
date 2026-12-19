#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
qa_video.py - prueft ein fertig gerendertes Video (Bild und Ton) und schreibt einen Qualitaetsbericht.

Aufruf (System-Python):
    python pipeline/tools/qa_video.py <video.mp4> [--name NAME] [--ohne-ton] [--schnitte 0.0,3.2,7.5]
                                      [--cues cues.json --geraeusche sfx.wav] [--aus ORDNER]

Prueft:
    Format        1080x1920, 30 (oder 60) Bilder/s, H.264, yuv420p
    Ton           vorhanden, Lautheit -14 LUFS +/- 1, Spitzen <= -1 dBTP, keine Stille >= 1 s, Laenge passt zum Bild
    Standbild     nie >= 1 s ohne Bewegung
    Schwarzbild   keine schwarzen Bilder
    Flackern      Helligkeit springt Bild fuer Bild hin und her (ganzes Bild oder einzelne Bildbereiche)
    Blitzer       ein einzelnes Bild weicht ab, davor und danach ist alles gleich (Renderfehler, falsche Sichtbarkeit)
    Schnitte      Anzahl harter Schnitte; mit --schnitte werden unerwartete Schnitte gemeldet
    Geraeusche    mit --cues/--geraeusche: liegt an jeder Soll-Stelle ein Einsatz in der Geraeuschspur (+/- 2 Bilder)?

Die Grenzwerte stehen in studio.json. Lautheit, Spitzen, Stille, Standbild und Format entsprechen dem
vorhandenen Vor-Versand-Check; dieses Werkzeug prueft zusaetzlich Flackern, Blitzer, Schnitte und Geraeusche.
"""
import argparse
import json
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import CFG, path, rel  # noqa: E402

ORDER = {"FEHLER": 0, "WARNUNG": 1, "INFO": 2, "OK": 3}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe(video):
    d = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(video)]).stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    return d["format"], v, a


def frame_scan(video):
    """Ein Durchlauf: mittlere Helligkeit, Helligkeit je Bildbereich (6x10 Felder) und Bildunterschied."""
    cap = cv2.VideoCapture(str(video))
    lum, blocks, mad, mad2 = [], [], [0.0], [0.0, 0.0]
    p1 = p2 = None
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(frame, (90, 160), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
        lum.append(float(g.mean()))
        blocks.append(g.reshape(10, 16, 6, 15).mean(axis=(1, 3)).reshape(-1))
        if p1 is not None:
            mad.append(float(np.abs(g - p1).mean()))
        if p2 is not None:
            mad2.append(float(np.abs(g - p2).mean()))
        p2, p1 = p1, g
    cap.release()
    return np.array(lum), np.array(blocks), np.array(mad), np.array(mad2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--name", default=None)
    ap.add_argument("--ohne-ton", action="store_true", help="Clip hat absichtlich keinen Ton (z. B. Technikprobe)")
    ap.add_argument("--schnitte", default=None, help="erwartete harte Schnitte in Sekunden, kommagetrennt; 'keine' = es darf keinen geben")
    ap.add_argument("--cues", default=None, help="JSON-Liste [{'t': Sekunde, 'name': ...}] der Soll-Geraeusche")
    ap.add_argument("--geraeusche", default=None, help="Geraeuschspur allein (WAV), gegen die --cues geprueft wird")
    ap.add_argument("--aus", default=None)
    a = ap.parse_args()
    video = Path(a.video)
    name = a.name or video.stem
    R, T, Q = CFG["render"], CFG["ton"], CFG["qa"]
    items = []

    def add(pruefung, status, text, zeit=None):
        items.append({"pruefung": pruefung, "status": status, "text": text, "zeit_s": zeit})

    fmt, v, au = probe(video)
    dur = float(fmt["duration"])
    if v is None:
        add("Format", "FEHLER", "keine Bildspur")
        fps = R["fps"]
    else:
        num, den = v["avg_frame_rate"].split("/")
        fps = float(num) / float(den)
        res = f"{v['width']}x{v['height']}"
        add("Format", "OK" if res == f"{R['breite']}x{R['hoehe']}" else "FEHLER", f"Aufloesung {res} (Ziel {R['breite']}x{R['hoehe']})")
        add("Format", "OK" if round(fps, 2) in (R["fps"], R["fps_optional"]) else "FEHLER", f"{fps:.2f} Bilder/s (Ziel {R['fps']})")
        add("Format", "OK" if v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p" else "WARNUNG",
            f"Codec {v['codec_name']}, Pixelformat {v['pix_fmt']} (Ziel h264, yuv420p)")
    mb = float(fmt["size"]) / 1e6
    add("Format", "INFO", f"Laenge {dur:.1f} s, Datei {mb:.1f} MB" + ("" if mb < Q["dateigroesse_handy_mb"] else " (ueber 30 MB: fuer die Handy-Vorschau kleiner rechnen)"))

    # ---- Ton
    if au is None:
        add("Ton", "INFO" if a.ohne_ton else "FEHLER", "keine Tonspur" + (" (so gewollt)" if a.ohne_ton else ""))
    else:
        out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-map", "0:a:0", "-af",
                   f"ebur128=peak=true:framelog=quiet,silencedetect=n={T['stille_schwelle_db']}dB:d={T['stille_max_s']}",
                   "-f", "null", "-"]).stderr
        m = re.search(r"I:\s+(-?[\d.]+)\s+LUFS", out[out.rfind("Summary"):] if "Summary" in out else out)
        if m:
            lufs = float(m.group(1))
            ok = abs(lufs - T["lufs_ziel"]) <= T["lufs_toleranz"]
            add("Ton", "OK" if ok else "FEHLER", f"Lautheit {lufs} LUFS (Ziel {T['lufs_ziel']} +/- {T['lufs_toleranz']})")
        m = re.search(r"Peak:\s+(-?[\d.]+)\s+dBFS", out)
        if m:
            peak = float(m.group(1))
            add("Ton", "OK" if peak <= T["true_peak_max_dbtp"] else "FEHLER", f"Spitzen {peak} dBTP (hoechstens {T['true_peak_max_dbtp']})")
        gaps = [float(x) for x in re.findall(r"silence_start:\s+(-?[\d.]+)", out)]
        if gaps:
            add("Ton", "FEHLER", f"Stille ab {', '.join(f'{g:.1f} s' for g in gaps[:8])} (nie {T['stille_max_s']} s ohne Ton)", gaps[0])
        else:
            add("Ton", "OK", "keine Tonluecke")
        adur = float(au.get("duration", dur))
        vdur = float(v.get("duration", dur)) if v else dur
        add("Ton", "OK" if abs(adur - vdur) <= 0.10 else "WARNUNG", f"Bild {vdur:.2f} s, Ton {adur:.2f} s")

    # ---- Bild: Standbild, Schwarz
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-map", "0:v:0", "-vf",
               f"scale=270:-2,freezedetect=n=0.003:d={Q['standbild_max_s']},blackdetect=d=0.05:pix_th=0.06", "-f", "null", "-"]).stderr
    fr = [float(x) for x in re.findall(r"freeze_start:\s+(-?[\d.]+)", out)]
    add("Standbild", "FEHLER" if fr else "OK", (f"Standbild ab {', '.join(f'{x:.1f} s' for x in fr[:8])}" if fr else "immer Bewegung"), fr[0] if fr else None)
    bl = [float(x) for x in re.findall(r"black_start:(-?[\d.]+)", out)]
    add("Schwarzbild", "FEHLER" if bl else "OK", (f"schwarze Bilder ab {', '.join(f'{x:.2f} s' for x in bl[:8])}" if bl else "keine schwarzen Bilder"), bl[0] if bl else None)

    # ---- Bild: Flackern, Blitzer, Schnitte
    lum, blocks, mad, mad2 = frame_scan(video)
    n = len(lum)
    if n > 6:
        # Harter Schnitt: ein einzelnes Bild mit grosser Aenderung, davor und danach ruhig
        cuts = [i for i in range(2, n - 1) if mad[i] > 8 and mad[i] > 4 * max(mad[i - 1], mad[i + 1], 0.5)]
        # Blitzer: Bild i passt weder zu i-1 noch zu i+1, aber i-1 und i+1 passen zueinander
        glitch = [i for i in range(1, n - 1) if mad[i] > 6 and mad[i + 1] > 6 and mad2[i + 1] < 0.35 * min(mad[i], mad[i + 1])]
        for i in glitch[:10]:
            add("Blitzer", "FEHLER", f"Einzelbild {i} weicht ab (davor und danach gleich)", round(i / fps, 2))
        if not glitch:
            add("Blitzer", "OK", "keine abweichenden Einzelbilder")
        # Flackern: Vorzeichenwechsel der Helligkeitsaenderung ueber mind. 4 Bilder in Folge
        def alternating(series, amp):
            d = np.diff(series)
            runs, cur = [], 0
            for k in range(1, len(d)):
                if abs(d[k]) > amp and abs(d[k - 1]) > amp and d[k] * d[k - 1] < 0:
                    cur += 1
                else:
                    if cur >= 3:
                        runs.append(k - cur)
                    cur = 0
            if cur >= 3:
                runs.append(len(d) - cur)
            return runs
        cutset = set(cuts)
        whole = [k for k in alternating(lum, 0.8) if not any(abs(k - c) < 4 for c in cutset)]
        area = {}
        for b in range(blocks.shape[1]):
            for k in alternating(blocks[:, b], 3.0):
                if not any(abs(k - c) < 4 for c in cutset):
                    area.setdefault(k // 5, set()).add(b)
        if whole:
            add("Flackern", "FEHLER", f"Gesamthelligkeit flackert an {len(whole)} Stelle(n)", round(whole[0] / fps, 2))
        local = sorted(k for k, bs in area.items() if len(bs) >= 1)
        if local:
            add("Flackern", "WARNUNG", f"Bildbereiche flackern an {len(local)} Stelle(n) (moegliche Ursache: deckungsgleiche Flaechen, "
                                       f"zu wenige Samples, Schattenrauschen)", round(local[0] * 5 / fps, 2))
        if not whole and not local:
            add("Flackern", "OK", "kein Flackern gemessen")
        soll = None if a.schnitte is None else [float(x) for x in a.schnitte.split(",") if x.strip() not in ("", "keine")]
        if soll is None:
            add("Schnitte", "INFO", f"{len(cuts)} harte(r) Schnitt(e)" + (": " + ", ".join(f"{c / fps:.2f} s" for c in cuts[:12]) if cuts else ""))
        else:
            extra = [c for c in cuts if min((abs(c / fps - s) for s in soll), default=9) > 2 / fps]
            miss = [s for s in soll if min((abs(c / fps - s) for c in cuts), default=9) > 2 / fps]
            for c in extra:
                add("Schnitte", "FEHLER", "unerwarteter harter Schnitt / Bildsprung", round(c / fps, 2))
            for s in miss:
                add("Schnitte", "WARNUNG", "geplanter Schnitt im Bild nicht gefunden", s)
            if not extra and not miss:
                add("Schnitte", "OK", f"alle {len(soll)} geplanten Schnitte vorhanden, keine weiteren" if soll else "kein harter Schnitt, wie geplant")

    # ---- Geraeusche gegen Soll-Liste
    if a.cues and a.geraeusche:
        cues = json.loads(Path(a.cues).read_text(encoding="utf-8"))
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.geraeusche, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"],
                             capture_output=True).stdout
        x = np.frombuffer(raw, np.float32)
        hop = 480
        env = 20 * np.log10(np.sqrt(np.mean(x[:len(x) // hop * hop].reshape(-1, hop) ** 2, axis=1) + 1e-12) + 1e-9)
        tol = Q["ton_cue_toleranz_bilder"] / fps
        fehlt = 0
        for c in cues:
            lo, hi = int(max(0, (c["t"] - tol) * 100)), int((c["t"] + tol + 0.08) * 100)
            seg = env[lo:hi]
            before = env[max(0, lo - 12):lo]
            if len(seg) == 0 or seg.max() < -50 or (len(before) and seg.max() - np.median(before) < 6):
                add("Geraeusche", "FEHLER", f"'{c.get('name', '?')}' fehlt oder ist versetzt (Soll {c['t']:.2f} s)", c["t"])
                fehlt += 1
        if not fehlt:
            add("Geraeusche", "OK", f"alle {len(cues)} Geraeusche liegen bildgenau (+/- {Q['ton_cue_toleranz_bilder']} Bilder)")
    else:
        add("Geraeusche", "INFO", "nicht geprueft (dafuer --cues und --geraeusche angeben)")

    counts = {s: sum(1 for i in items if i["status"] == s) for s in ORDER}
    verdict = "NICHT BESTANDEN" if counts["FEHLER"] else ("BESTANDEN MIT HINWEISEN" if counts["WARNUNG"] else "BESTANDEN")
    out_dir = Path(a.aus) if a.aus else path("qa") / "berichte"
    out_dir.mkdir(parents=True, exist_ok=True)
    base = out_dir / f"S6_video_{name}_{datetime.now().strftime('%Y-%m-%d_%H%M')}"
    lines = [f"# Qualitaetsbericht S6 Video: {name}", "", f"- Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}",
             f"- Datei: {rel(video)}",
             f"- **Ergebnis: {verdict}** ({counts['FEHLER']} Fehler, {counts['WARNUNG']} Warnungen, {counts['INFO']} Hinweise, {counts['OK']} bestanden)",
             "", "| Status | Pruefung | Zeit | Befund |", "|---|---|---|---|"]
    for it in sorted(items, key=lambda i: (ORDER[i["status"]], i["pruefung"])):
        lines.append(f"| {it['status']} | {it['pruefung']} | {'' if it['zeit_s'] is None else str(it['zeit_s']) + ' s'} | {it['text']} |")
    lines += ["", "Nicht messbar und deshalb nicht geprueft: ob es gut aussieht, ob die Geschichte traegt, ob die Stimme passt."]
    base.with_suffix(".md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    base.with_suffix(".json").write_text(json.dumps({"name": name, "ergebnis": verdict, "zaehler": counts, "befunde": items},
                                                    indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"QA Video {name}: {verdict} - {counts['FEHLER']} Fehler, {counts['WARNUNG']} Warnungen -> {base.with_suffix('.md')}")
    for it in items:
        if it["status"] in ("FEHLER", "WARNUNG"):
            print(f"  {it['status']:8} {it['pruefung']:11} {it['text']}")
    return 1 if counts["FEHLER"] else 0


if __name__ == "__main__":
    sys.exit(main())
