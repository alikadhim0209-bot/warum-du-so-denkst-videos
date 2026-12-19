#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v3_dialog_ton.py - Stimmen fuer den Animationstest des Charakterdesigns v3 (Strassenszene).

Aufruf (System-Python):
    python pipeline/tools/v3_dialog_ton.py [--ohne-stimme]

Wie v2_dialog_ton.py, aber mit eigener Pause vor jeder Zeile (die Szene braucht Zeit zum Gehen und Umdrehen)
und mit denselben Referenzstimmen wie im v2-Test (Lea und Jonas klingen gleich). Ergebnis in
productions/_charaktertest_v3/ton/: dialog.wav (nur Stimmen, -14 LUFS), dialog.json, laute.json.
Die fertige Mischung mit Grundrauschen und Schritten macht danach v3_mischung.py.
"""
import json
import os

import numpy as np
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import visemes  # noqa: E402
from studio.config import ROOT  # noqa: E402
from v2_dialog_ton import dauer, grundton, pcm  # noqa: E402

TON = ROOT / "productions" / "_charaktertest_v3" / "ton"
V2 = ROOT / "productions" / "_charaktertest_v2" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "v1_jonas", "text": "Entschuldigung! Wo ist hier die Bäckerei?", "pause_vor": 2.30},
    {"nr": 2, "sprecher": "v1_lea", "text": "Direkt hinter dir.", "pause_vor": 0.55},
    {"nr": 3, "sprecher": "v1_jonas", "text": "Oh... danke.", "pause_vor": 2.25},
    {"nr": 4, "sprecher": "v1_lea", "text": "Gern geschehen.", "pause_vor": 0.40},
]
ZIEL_HZ = {"v1_lea": 215.0, "v1_jonas": 125.0}
STIMME_V2 = {"v1_lea": "stimme_a_lea.wav", "v1_jonas": "stimme_a_jonas.wav"}
NACHLAUF, FPS = 2.40, 30


def main():
    TON.mkdir(parents=True, exist_ok=True)
    (TON / "zeilen.json").write_text(json.dumps(ZEILEN, ensure_ascii=False, indent=1), encoding="utf-8")
    if "--ohne-stimme" not in sys.argv:
        ref = {}
        for sp, datei in STIMME_V2.items():
            ref[sp] = TON / f"stimme_{sp}.wav"
            if not ref[sp].is_file():
                shutil.copyfile(V2 / datei, ref[sp])
        py = Path(os.environ["USERPROFILE"]) / "ai-tools" / "chatterbox" / "Scripts" / "python.exe"
        auftrag = [{"datei": f"roh_{z['nr']}.wav", "text": z["text"], "seed": 7 + z["nr"], "ref": str(ref[z["sprecher"]])} for z in ZEILEN]
        (TON / "_auftrag.json").write_text(json.dumps(auftrag, ensure_ascii=False), encoding="utf-8")
        r = subprocess.run([str(py), str(Path(__file__).with_name("v2_stimme_chatterbox.py")), str(TON / "_auftrag.json"), str(TON)],
                           capture_output=True, text=True, env={**os.environ, "HF_HUB_OFFLINE": "1"})
        if r.returncode != 0:
            raise SystemExit("Chatterbox-Fehler: " + r.stderr[-800:])
        (TON / "_auftrag.json").unlink()
    from faster_whisper import WhisperModel
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    t, zeilen, laute, teile = 0.0, [], {}, []
    for z in ZEILEN:
        t += z["pause_vor"]
        roh, fertig = TON / f"roh_{z['nr']}.wav", TON / f"zeile_{z['nr']}.wav"
        hz = grundton(pcm(roh))
        faktor = min(1.45, max(0.68, ZIEL_HZ[z["sprecher"]] / hz)) if hz else 1.0
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af",
                        f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:"
                        f"start_threshold=-45dB,areverse,rubberband=pitch={faktor:.3f}", "-ar", "48000", str(fertig)], check=True)
        segs, _ = model.transcribe(pcm(fertig), language="de", word_timestamps=True, beam_size=5)
        roh_w = [(w.word.strip(), w.start, w.end) for sg in segs for w in (sg.words or [])]
        norm = lambda x: re.sub(r"[^a-zäöüß]", "", x.lower())
        soll_ende = norm(z["text"].split()[-1])
        treffer = [i for i, w in enumerate(roh_w) if norm(w[0]) == soll_ende]
        if treffer and treffer[-1] < len(roh_w) - 1:       # erfundene Anhaengsel abschneiden
            roh_w = roh_w[:treffer[-1] + 1]
            kurz = TON / f"_kurz_{z['nr']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-t", f"{roh_w[-1][2] + 0.10:.3f}", "-af",
                            f"afade=t=out:st={roh_w[-1][2] + 0.02:.3f}:d=0.08", str(kurz)], check=True)
            kurz.replace(fertig)
        # Nachlaufende Geraeusche abschneiden: nach dem letzten Wort an der ersten Pause von 0,15 s schneiden.
        # (Chatterbox haengt manchmal ein leises 'Oh'/'Ja' oder ein Klicken an; Whisper erkennt das nicht immer als Wort.)
        x = pcm(fertig)
        ende_wort = roh_w[-1][2] if roh_w else 0.0
        db = [20 * np.log10(np.sqrt(np.mean(x[i:i + 160] ** 2)) + 1e-9) for i in range(0, len(x) - 160, 160)]
        schnitt = None
        for k in range(int(ende_wort * 100), len(db) - 15):
            if all(v < -45 for v in db[k:k + 15]):
                schnitt = k / 100 + 0.06
                break
        if schnitt and schnitt < dauer(fertig) - 0.08:
            kurz = TON / f"_kurz_{z['nr']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-t", f"{schnitt:.3f}", "-af",
                            f"afade=t=out:st={max(0.0, schnitt - 0.05):.3f}:d=0.05", str(kurz)], check=True)
            kurz.replace(fertig)
            print(f"Zeile {z['nr']}: nach {schnitt:.2f} s geschnitten (danach nur Pause und Nachgeraeusch)")
        woerter = [{"w": w, "start": round(t + a, 3), "ende": round(t + e, 3)} for w, a, e in roh_w]
        d = dauer(fertig)
        zeilen.append({**z, "start": round(t, 3), "ende": round(t + d, 3), "woerter": woerter, "grundton_roh_hz": round(hz, 1),
                       "tonhoehe_faktor": round(faktor, 3), "erkannt": " ".join(w["w"] for w in woerter)})
        laute.setdefault(z["sprecher"], []).extend(visemes.aus_woertern(woerter, FPS))
        teile.append((fertig, t))
        t += d
    gesamt = t + NACHLAUF
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for p, _ in teile:
        cmd += ["-i", str(p)]
    flt = ";".join(f"[{i}:a]adelay={int(s * 1000)}:all=1[a{i}]" for i, (_, s) in enumerate(teile))
    flt += ";" + "".join(f"[a{i}]" for i in range(len(teile))) + f"amix=inputs={len(teile)}:normalize=0,apad=whole_dur={gesamt:.3f}[m]"
    subprocess.run(cmd + ["-filter_complex", flt, "-map", "[m]", "-ar", "48000", "-ac", "2", str(TON / "_mix.wav")], check=True)
    out = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(TON / "_mix.wav"), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ist = float(re.search(r"I:\s+(-?[\d.]+) LUFS", out[out.rfind("Summary"):]).group(1))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TON / "_mix.wav"), "-af",
                    f"volume={-14.0 - ist:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", str(TON / "dialog.wav")], check=True)
    (TON / "_mix.wav").unlink()
    (TON / "dialog.json").write_text(json.dumps({"fps": FPS, "dauer_s": round(gesamt, 3), "zeilen": zeilen}, ensure_ascii=False, indent=1),
                                     encoding="utf-8")
    (TON / "laute.json").write_text(json.dumps({"versatz_bilder": 0, "sprecher": laute}, ensure_ascii=False), encoding="utf-8")
    for z in zeilen:
        print(f"Zeile {z['nr']} {z['sprecher']:9} {z['start']:5.2f}-{z['ende']:5.2f}s  Grundton {z['grundton_roh_hz']} Hz x{z['tonhoehe_faktor']}  erkannt: {z['erkannt']}")
    print(f"DIALOG {gesamt:.2f} s, {sum(len(v) for v in laute.values())} Mundbilder, Lautheit vorher {ist} LUFS")


if __name__ == "__main__":
    main()
