#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v4_dialog_ton.py - Stimmen und Mundbilder fuer den Produktionstest Version 4 (Max und Oma Gerda).

Aufruf (System-Python):
    python pipeline/tools/v4_dialog_ton.py [--ohne-stimme]

Neu gegenueber v3: Die Mundbilder werden Bild fuer Bild aus der LAUTSTAERKE der Stimme und den Wortzeiten
bestimmt. Leise Stellen = Mund zu (auch mitten im Satz), laute Vokale = Mund weit auf. Die Form (m/b/p, f/v, l, o, u,
a, e, i ...) kommt weiter aus den Buchstaben der erkannten Woerter. Der Mund ist dem Ton 1 Bild voraus (wie ueblich).
Ergebnis in charakterdesign_v4/05_animationstest/ton/: dialog.wav, dialog.json, mund.json (Mundbilder und
Lautstaerke je Bild und Sprecher).
"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import visemes  # noqa: E402
from studio.config import ROOT  # noqa: E402
from v2_dialog_ton import dauer, grundton, pcm  # noqa: E402

TON = ROOT / "charakterdesign_v4" / "05_animationstest" / "ton"
V2 = ROOT / "productions" / "_charaktertest_v2" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "max", "text": "Oh! Entschuldigung!", "pause_vor": 2.70},
    {"nr": 2, "sprecher": "gerda", "text": "Junger Mann! Wohin denn so eilig?", "pause_vor": 0.45},
    {"nr": 3, "sprecher": "max", "text": "Ich bin zu spät zu meinem Vorstellungsgespräch!", "pause_vor": 0.35},
    {"nr": 4, "sprecher": "gerda", "text": "Dann nimm wenigstens eine Brezel mit.", "pause_vor": 0.90},
    {"nr": 5, "sprecher": "max", "text": "Danke! Sie sind die Beste!", "pause_vor": 0.80},
]
ZIEL_HZ = {"max": 130.0, "gerda": 185.0}
RUHE = {"max": "kurz", "gerda": "laecheln"}
NACHLAUF, FPS = 2.40, 30


def chatterbox(auftrag):
    py = Path(os.environ["USERPROFILE"]) / "ai-tools" / "chatterbox" / "Scripts" / "python.exe"
    (TON / "_auftrag.json").write_text(json.dumps(auftrag, ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([str(py), str(Path(__file__).with_name("v2_stimme_chatterbox.py")), str(TON / "_auftrag.json"), str(TON)],
                       capture_output=True, text=True, env={**os.environ, "HF_HUB_OFFLINE": "1"})
    (TON / "_auftrag.json").unlink()
    if r.returncode != 0:
        raise SystemExit("Chatterbox-Fehler: " + r.stderr[-800:])


def form_fuer(laut, lvl, ruhe):
    if lvl < 0.12:
        return "mbp" if laut == "A" else ruhe
    if laut not in "ABCDEFGH":
        # Laut Woertern ist hier Pause, die Stimme ist aber hoerbar (die Wortgrenzen der Erkennung liegen oft 0,1-0,2 s
        # daneben): Mund nach Lautstaerke offen lassen, statt ihn mitten im Wort zu schliessen.
        return ruhe if lvl < 0.35 else ("oval" if lvl < 0.7 else "offen")
    if laut in "AG" and lvl > 0.7:
        # Lippen zu (m, b, p) oder Unterlippe an den Zaehnen (f, v) klingen leise. Ist es hier laut, liegt der Laut
        # zeitlich etwas daneben und es klingt schon der Vokal: Mund nach Lautstaerke oeffnen.
        return "oval" if lvl < 0.85 else "offen"
    return {"A": "mbp", "G": "fv", "H": "l",
            "B": "zaehne_leicht" if lvl < 0.55 else "oval",
            "C": "oval" if lvl < 0.6 else "offen",
            "D": "offen" if lvl < 0.72 else "offen_gross",
            "E": "rund" if lvl > 0.35 else "o_klein",
            "F": "o_klein"}.get(laut, ruhe)


def main():
    TON.mkdir(parents=True, exist_ok=True)
    (TON / "zeilen.json").write_text(json.dumps(ZEILEN, ensure_ascii=False, indent=1), encoding="utf-8")
    if "--ohne-stimme" not in sys.argv:
        ref = {"max": TON / "stimme_max.wav", "gerda": TON / "stimme_gerda.wav"}
        if not ref["max"].is_file():
            shutil.copyfile(V2 / "stimme_a_jonas.wav", ref["max"])
        if not ref["gerda"].is_file():
            erste = next(z for z in ZEILEN if z["sprecher"] == "gerda")
            chatterbox([{"datei": f"_kand_gerda_{sd}.wav", "text": erste["text"], "seed": sd, "ausdruck": 0.55} for sd in (31, 42, 53, 64, 75, 86)])
            kand = {sd: grundton(pcm(TON / f"_kand_gerda_{sd}.wav")) for sd in (31, 42, 53, 64, 75, 86)}
            best = min(kand, key=lambda k: abs(kand[k] - ZIEL_HZ["gerda"]) if kand[k] else 999)
            (TON / f"_kand_gerda_{best}.wav").replace(ref["gerda"])
            for f in TON.glob("_kand_*.wav"):
                f.unlink()
            print(f"Referenzstimme Gerda: Kandidaten {({k: round(v) for k, v in kand.items()})} Hz -> gewaehlt {round(kand[best])} Hz")
        chatterbox([{"datei": f"roh_{z['nr']}.wav", "text": z["text"], "seed": 7 + z["nr"], "ref": str(ref[z["sprecher"]]),
                     "ausdruck": 0.7 if z["sprecher"] == "max" else 0.55} for z in ZEILEN])
    from faster_whisper import WhisperModel
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    t, zeilen, teile = 0.0, [], []
    for z in ZEILEN:
        t += z["pause_vor"]
        roh, fertig = TON / f"roh_{z['nr']}.wav", TON / f"zeile_{z['nr']}.wav"
        hz = grundton(pcm(roh))
        # Tonhoehe nur behutsam angleichen (hoechstens etwa 4 Halbtoene) und die Klangfarbe (Formanten) erhalten,
        # sonst klingt die Stimme nach verlangsamtem Band oder nach Micky Maus. Aufgeregte Zeilen duerfen hoeher bleiben.
        faktor = min(1.25, max(0.80, ZIEL_HZ[z["sprecher"]] / hz)) if hz else 1.0
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af",
                        f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:"
                        f"start_threshold=-45dB,areverse,rubberband=pitch={faktor:.3f}:formant=preserved:pitchq=quality", "-ar", "48000", str(fertig)], check=True)
        segs, _ = model.transcribe(pcm(fertig), language="de", word_timestamps=True, beam_size=5)
        roh_w = [(w.word.strip(), w.start, w.end) for sg in segs for w in (sg.words or [])]
        norm = lambda x: re.sub(r"[^a-zäöüß]", "", x.lower())
        soll_ende = norm(z["text"].split()[-1])
        treffer = [i for i, w in enumerate(roh_w) if norm(w[0]) == soll_ende]
        if treffer and treffer[-1] < len(roh_w) - 1:
            roh_w = roh_w[:treffer[-1] + 1]
        # Nachlaufende Geraeusche abschneiden: nach dem letzten Wort an der ersten Pause von 0,15 s
        x = pcm(fertig)
        ende_wort = roh_w[-1][2] if roh_w else 0.0
        db = [20 * np.log10(np.sqrt(np.mean(x[i:i + 160] ** 2)) + 1e-9) for i in range(0, len(x) - 160, 160)]
        schnitt = next((k / 100 + 0.06 for k in range(int(ende_wort * 100), len(db) - 15) if all(v < -45 for v in db[k:k + 15])), None)
        if schnitt and schnitt < dauer(fertig) - 0.08:
            kurz = TON / f"_kurz_{z['nr']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-t", f"{schnitt:.3f}", "-af",
                            f"afade=t=out:st={max(0.0, schnitt - 0.05):.3f}:d=0.05", str(kurz)], check=True)
            kurz.replace(fertig)
            print(f"Zeile {z['nr']}: nach {schnitt:.2f} s geschnitten")
        woerter = [{"w": w, "start": round(t + a, 3), "ende": round(t + e, 3)} for w, a, e in roh_w]
        d = dauer(fertig)
        zeilen.append({**z, "start": round(t, 3), "ende": round(t + d, 3), "woerter": woerter, "grundton_roh_hz": round(hz, 1),
                       "tonhoehe_faktor": round(faktor, 3), "erkannt": " ".join(w["w"] for w in woerter)})
        teile.append((fertig, t))
        t += d
    gesamt = t + NACHLAUF
    n_bilder = int(round(gesamt * FPS)) + 2
    # ---- Lautstaerke je Bild und Sprecher, Mundbilder
    energie = {sp: [-90.0] * (n_bilder + 1) for sp in RUHE}
    for (pfad, start), z in zip(teile, zeilen):
        x = pcm(pfad, 16000)
        for f in range(1, n_bilder + 1):
            tt = (f - 1) / FPS - start
            if tt < 0 or tt > len(x) / 16000:
                continue
            a = max(0, int((tt - 1 / 60) * 16000))
            seg = x[a:a + int(16000 / 30)]
            if len(seg):
                energie[z["sprecher"]][f] = float(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9))
    mund = {}
    for sp in RUHE:
        lz = [z for z in zeilen if z["sprecher"] == sp]
        laute = sorted((v for z in lz for v in visemes.aus_woertern(z["woerter"], FPS)), key=lambda v: v["t"])
        formen = [RUHE[sp]] * (n_bilder + 2)
        for z in lz:
            e_zeile = [energie[sp][f] for f in range(1, n_bilder + 1) if z["start"] <= (f - 1) / FPS <= z["ende"]]
            p95 = float(np.percentile(e_zeile, 95)) if e_zeile else -20.0
            for f in range(1, n_bilder + 1):
                tt = f / FPS                                  # Mund 1 Bild voraus
                if not (z["start"] - 0.02 <= tt <= z["ende"] + 0.02):
                    continue
                aktiv = [v for v in laute if v["t"] <= tt]
                laut = aktiv[-1]["laut"] if aktiv else "X"
                e = energie[sp][min(n_bilder, f + 1)]
                lvl = max(0.0, min(1.0, (e - (p95 - 26.0)) / 20.0))
                formen[f] = form_fuer(laut, lvl, RUHE[sp]) if laut != "X" or lvl > 0.35 else RUHE[sp]
        for f in range(2, n_bilder):                          # Einzelbild-Zucker entfernen (Mund haelt mind. 2 Bilder)
            if formen[f] != formen[f - 1] and formen[f] != formen[f + 1]:
                formen[f] = formen[f - 1]
        mund[sp] = [{"bild": f, "mund": formen[f]} for f in range(1, n_bilder + 1) if f == 1 or formen[f] != formen[f - 1]]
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
    (TON / "mund.json").write_text(json.dumps({"fps": FPS, "hinweis": "Bild 1 = 0 s; Mund 1 Bild vor dem Ton",
                                               "mund": mund, "energie_db": energie}, ensure_ascii=False), encoding="utf-8")
    for z in zeilen:
        print(f"Zeile {z['nr']} {z['sprecher']:6} {z['start']:5.2f}-{z['ende']:5.2f}s  Grundton {z['grundton_roh_hz']} Hz x{z['tonhoehe_faktor']}  erkannt: {z['erkannt']}")
    print(f"DIALOG {gesamt:.2f} s, Mundwechsel: " + ", ".join(f"{sp} {len(v)}" for sp, v in mund.items()) + f", Lautheit vorher {ist} LUFS")


if __name__ == "__main__":
    main()
