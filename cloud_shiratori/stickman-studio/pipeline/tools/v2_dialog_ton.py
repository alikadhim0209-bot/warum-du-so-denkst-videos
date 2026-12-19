#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v2_dialog_ton.py - Ton fuer den Dialogtest des Charakterdesigns v2: Stimmen, Wortzeiten, Mundbilder, Mischung.

Aufruf (System-Python):
    python pipeline/tools/v2_dialog_ton.py [--ohne-stimme]

Ablauf: Chatterbox (lokal) spricht jede Zeile -> Stille abschneiden -> Tonhoehe je Figur anpassen ->
Whisper liefert Wortzeiten -> visemes.py macht daraus Mundbilder -> alle Zeilen auf eine Zeitleiste ->
Lautheit -14 LUFS. Ergebnis in productions/_charaktertest_v2/ton/: dialog.wav, dialog.json, laute.json
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import visemes  # noqa: E402
from studio.config import ROOT  # noqa: E402

TON = ROOT / "productions" / "_charaktertest_v2" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "a_lea", "text": "Sag mal, hast du meinen Kuchen gegessen?"},
    {"nr": 2, "sprecher": "a_jonas", "text": "Ich? Niemals! Ich mag gar keinen Kuchen."},
    {"nr": 3, "sprecher": "a_lea", "text": "Und was ist das da auf deinem Teller?"},
    {"nr": 4, "sprecher": "a_jonas", "text": "Äh, das sind nur Krümel von gestern."},
]
ZIEL_HZ = {"a_lea": 215.0, "a_jonas": 125.0}
VORLAUF, LUECKE, NACHLAUF, FPS = 0.5, 0.40, 1.6, 30


def pcm(path, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def grundton(x, sr=16000):
    win, hop, f0 = int(0.04 * sr), int(0.02 * sr), []
    for s in range(0, len(x) - win, hop):
        w = x[s:s + win]
        if np.sqrt(np.mean(w ** 2)) < 0.02:
            continue
        w = w - w.mean()
        ac = np.correlate(w, w, "full")[win - 1:]
        lo, hi = int(sr / 380), int(sr / 70)
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.45 * ac[0]:
            f0.append(sr / lag)
    return float(np.median(f0)) if f0 else 0.0


def dauer(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                                capture_output=True, text=True).stdout.strip())


def main():
    TON.mkdir(parents=True, exist_ok=True)
    (TON / "zeilen.json").write_text(json.dumps(ZEILEN, ensure_ascii=False, indent=1), encoding="utf-8")
    if "--ohne-stimme" not in sys.argv:
        py = Path(os.environ["USERPROFILE"]) / "ai-tools" / "chatterbox" / "Scripts" / "python.exe"

        def sprich(auftrag):
            (TON / "_auftrag.json").write_text(json.dumps(auftrag, ensure_ascii=False), encoding="utf-8")
            r = subprocess.run([str(py), str(Path(__file__).with_name("v2_stimme_chatterbox.py")), str(TON / "_auftrag.json"), str(TON)],
                               capture_output=True, text=True, env={**os.environ, "HF_HUB_OFFLINE": "1"})
            if r.returncode != 0:
                raise SystemExit("Chatterbox-Fehler: " + r.stderr[-600:])

        # 1. Je Figur eine Referenzstimme waehlen: erste Zeile mit vier Startwerten sprechen, die Aufnahme
        #    nehmen, deren Grundton am naechsten am Ziel der Figur liegt.
        erste = {}
        for z in ZEILEN:
            erste.setdefault(z["sprecher"], z)
        sprich([{"datei": f"_kand_{sp}_{sd}.wav", "text": z["text"], "seed": sd} for sp, z in erste.items() for sd in (11, 22, 33, 44)])
        ref = {}
        for sp, z in erste.items():
            kand = {sd: grundton(pcm(TON / f"_kand_{sp}_{sd}.wav")) for sd in (11, 22, 33, 44)}
            best = min(kand, key=lambda k: abs(kand[k] - ZIEL_HZ[sp]) if kand[k] else 999)
            ref[sp] = TON / f"stimme_{sp}.wav"
            (TON / f"_kand_{sp}_{best}.wav").replace(ref[sp])
            print(f"Referenzstimme {sp}: Kandidaten {({k: round(v) for k, v in kand.items()})} Hz -> gewaehlt {round(kand[best])} Hz")
        # 2. Alle Zeilen mit der Referenzstimme ihrer Figur sprechen
        sprich([{"datei": f"roh_{z['nr']}.wav", "text": z["text"], "seed": 7 + z["nr"], "ref": str(ref[z["sprecher"]])} for z in ZEILEN])
        for f in TON.glob("_kand_*.wav"):
            f.unlink()
        (TON / "_auftrag.json").unlink()
    from faster_whisper import WhisperModel
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    t, zeilen, laute, teile = VORLAUF, [], {}, []
    for z in ZEILEN:
        roh, fertig = TON / f"roh_{z['nr']}.wav", TON / f"zeile_{z['nr']}.wav"
        hz = grundton(pcm(roh))
        faktor = min(1.45, max(0.68, ZIEL_HZ[z["sprecher"]] / hz)) if hz else 1.0
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af",
                        f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:"
                        f"start_threshold=-45dB,areverse,rubberband=pitch={faktor:.3f}", "-ar", "48000", str(fertig)], check=True)
        segs, _ = model.transcribe(pcm(fertig), language="de", word_timestamps=True, beam_size=5)
        roh_w = [(w.word.strip(), w.start, w.end) for sg in segs for w in (sg.words or [])]
        # Erfundene Anhaengsel abschneiden: Ende ist das letzte Wort, das dem letzten Wort des Textes entspricht
        norm = lambda x: re.sub(r"[^a-zäöüß]", "", x.lower())
        soll_ende = norm(z["text"].split()[-1])
        treffer = [i for i, w in enumerate(roh_w) if norm(w[0]) == soll_ende]
        if treffer and treffer[-1] < len(roh_w) - 1:
            roh_w = roh_w[:treffer[-1] + 1]
            kurz = TON / f"_kurz_{z['nr']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-t", f"{roh_w[-1][2] + 0.10:.3f}", "-af",
                            f"afade=t=out:st={roh_w[-1][2] + 0.02:.3f}:d=0.08", str(kurz)], check=True)
            kurz.replace(fertig)
        woerter = [{"w": w, "start": round(t + a, 3), "ende": round(t + e, 3)} for w, a, e in roh_w]
        d = dauer(fertig)
        zeilen.append({**z, "start": round(t, 3), "ende": round(t + d, 3), "woerter": woerter, "grundton_roh_hz": round(hz, 1),
                       "tonhoehe_faktor": round(faktor, 3), "erkannt": " ".join(w["w"] for w in woerter)})
        laute.setdefault(z["sprecher"], []).extend(visemes.aus_woertern(woerter, FPS))
        teile.append((fertig, t))
        t += d + LUECKE
    gesamt = t - LUECKE + NACHLAUF
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for p, _ in teile:
        cmd += ["-i", str(p)]
    flt = ";".join(f"[{i}:a]adelay={int(s * 1000)}:all=1[a{i}]" for i, (_, s) in enumerate(teile))
    flt += ";" + "".join(f"[a{i}]" for i in range(len(teile))) + f"amix=inputs={len(teile)}:normalize=0,apad=whole_dur={gesamt:.3f}[m]"
    subprocess.run(cmd + ["-filter_complex", flt, "-map", "[m]", "-ar", "48000", "-ac", "2", str(TON / "_mix.wav")], check=True)
    # Lautheit messen und genau auf -14 LUFS ziehen, Spitzen begrenzen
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
        print(f"Zeile {z['nr']} {z['sprecher']:8} {z['start']:5.2f}-{z['ende']:5.2f}s  Grundton {z['grundton_roh_hz']} Hz x{z['tonhoehe_faktor']}  erkannt: {z['erkannt']}")
    print(f"DIALOG {gesamt:.2f} s, {sum(len(v) for v in laute.values())} Mundbilder, Lautheit vorher {ist} LUFS")


if __name__ == "__main__":
    main()
