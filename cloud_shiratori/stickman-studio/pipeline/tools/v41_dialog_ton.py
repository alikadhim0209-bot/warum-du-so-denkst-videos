#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v41_dialog_ton.py - Stimmen und Mundbilder fuer den Animationstest Version 4.1 (Max, Lea, Herr Brandt, Oma Gerda).

Aufruf (System-Python):
    python pipeline/tools/v41_dialog_ton.py [--ohne-stimme]

Wie v4_dialog_ton.py (lokal mit Chatterbox, Whisper-Wortzeiten, Mund nach Lautstaerke, Mund 1 Bild vor dem Ton),
dazu in 4.1:
- Vier Stimmen. Herr Brandt bekommt eine eigene, tiefere Stimme: aus der Maennerstimme abgeleitet (Tonhoehe und
  Klangfarbe um 16 % tiefer = groesserer, aelterer Sprecher) und als Vorlage fuer Chatterbox benutzt.
- Genauere Mundbilder: Die Vokale eines Wortes liegen auf den LAUTESTEN Stellen des Wortes im Ton (Silbenkerne),
  nicht mehr gleichmaessig ueber das Wort verteilt. Konsonanten liegen dazwischen.
Ergebnis in charakterdesign_v4_1/05_animationstest/ton/: dialog.wav, dialog.json, mund.json.
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Tonhoehe, Lautheit und Erkennung, nicht der Klangeindruck.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import visemes  # noqa: E402
import v4_dialog_ton as v4  # noqa: E402
from studio.config import ROOT  # noqa: E402
from v2_dialog_ton import dauer, grundton, pcm  # noqa: E402

TON = ROOT / "charakterdesign_v4_1" / "05_animationstest" / "ton"
V2 = ROOT / "productions" / "_charaktertest_v2" / "ton"
V4TON = ROOT / "charakterdesign_v4" / "05_animationstest" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "max", "text": "Herr Brandt! Entschuldigung, ich bin da!", "pause_vor": 3.10, "ausdruck": 0.75},
    {"nr": 2, "sprecher": "brandt", "text": "Sie sind zwölf Minuten zu spät.", "pause_vor": 0.55, "ausdruck": 0.40},
    {"nr": 3, "sprecher": "lea", "text": "Neuer Rekord.", "pause_vor": 0.40, "ausdruck": 0.35},
    {"nr": 4, "sprecher": "max", "text": "Aber ich habe Ihnen eine Brezel mitgebracht!", "pause_vor": 0.70, "ausdruck": 0.65},
    {"nr": 5, "sprecher": "gerda", "text": "Das ist meine Brezel, junger Mann!", "pause_vor": 0.75, "ausdruck": 0.60},
    {"nr": 6, "sprecher": "brandt", "text": "Wer teilt, darf bleiben. Sie sind eingestellt!", "pause_vor": 1.10, "ausdruck": 0.45},
    {"nr": 7, "sprecher": "max", "text": "Wirklich?!", "pause_vor": 0.40, "ausdruck": 0.80},
    {"nr": 8, "sprecher": "lea", "text": "Willkommen im Team.", "pause_vor": 0.65, "ausdruck": 0.40},
]
ZIEL_HZ = {"max": 135.0, "brandt": 108.0, "lea": 200.0, "gerda": 180.0}
RUHE = {"max": "kurz", "brandt": "linie", "lea": "kurz", "gerda": "laecheln"}
NACHLAUF, FPS = 2.70, 30


def form_fuer(laut, lvl, ruhe):
    """Wie in v4 (Mund nach Laut und Lautstaerke)."""
    return v4.form_fuer(laut, lvl, ruhe)


def laute_nach_energie(woerter, e, fps=FPS, pause=0.14):
    """Laute je Wort; die Vokale liegen auf den lautesten Stellen des Wortes (Silbenkerne), Konsonanten dazwischen."""
    res = []
    for k, w in enumerate(woerter):
        laute = visemes.wort_zu_lauten(w["w"])
        if not laute:
            continue
        a, b = w["start"], max(w["ende"], w["start"] + 0.05)
        fa, fb = int(a * fps) + 1, min(len(e) - 1, int(b * fps) + 1)
        seg = [(f, e[f]) for f in range(fa, fb + 1)]
        vok = [i for i, l in enumerate(laute) if l in visemes.VOKALE]
        gipfel = [f for j, (f, v) in enumerate(seg) if 0 < j < len(seg) - 1 and v >= seg[j - 1][1] and v >= seg[j + 1][1]]
        gipfel = sorted(sorted(gipfel, key=lambda f: -e[f])[:len(vok)])
        anker = {}
        if vok and len(gipfel) == len(vok):
            anker = {vi: max(a, (g - 1) / fps - 0.03) for vi, g in zip(vok, gipfel)}
        ids = sorted(anker)

        def zeit(i):
            if i in anker:
                return anker[i]
            vor = [j for j in ids if j < i]
            nach = [j for j in ids if j > i]
            t0, i0 = (anker[vor[-1]], vor[-1]) if vor else (a, -1)
            t1, i1 = (anker[nach[0]], nach[0]) if nach else (b, len(laute))
            return t0 + (t1 - t0) * (i - i0) / (i1 - i0)

        zeiten = [zeit(i) for i in range(len(laute))] if anker else [a + (b - a) * i / len(laute) for i in range(len(laute))]
        for i, l in enumerate(laute):
            res.append({"t": round(zeiten[i], 3), "laut": l})
        nxt = woerter[k + 1]["start"] if k + 1 < len(woerter) else None
        if nxt is None or nxt - w["ende"] > pause:
            res.append({"t": round(w["ende"], 3), "laut": "X"})
    return sorted(res, key=lambda v: v["t"])


def main():
    TON.mkdir(parents=True, exist_ok=True)
    (TON / "zeilen.json").write_text(json.dumps(ZEILEN, ensure_ascii=False, indent=1), encoding="utf-8")
    ref = {sp: TON / f"stimme_{sp}.wav" for sp in ZIEL_HZ}
    if not ref["max"].is_file():
        shutil.copyfile(V2 / "stimme_a_jonas.wav", ref["max"])
    if not ref["lea"].is_file():
        shutil.copyfile(V2 / "stimme_a_lea.wav", ref["lea"])
    if not ref["gerda"].is_file():
        shutil.copyfile(V4TON / "stimme_gerda.wav", ref["gerda"])
    if not ref["brandt"].is_file():           # tiefer und "groesser": Tonhoehe und Klangfarbe gemeinsam 16 % tiefer
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(V2 / "stimme_a_jonas.wav"), "-af", "rubberband=pitch=0.84:pitchq=quality",
                        "-ar", "24000", str(ref["brandt"])], check=True)
    print("Vorlagen:", {sp: f"{round(grundton(pcm(p)))} Hz" for sp, p in ref.items()})
    from faster_whisper import WhisperModel
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    norm = lambda x: re.sub(r"[^a-zäöüß]", "", x.lower())
    if "--ohne-stimme" not in sys.argv:
        # Je Satz drei Fassungen erzeugen und die beste waehlen: erkannter Text muss genau stimmen (keine Wiederholung,
        # kein falsches Wort), dann die Tonhoehe, die am naechsten an der Figur liegt.
        nur = [int(x) for x in sys.argv[sys.argv.index("--nur") + 1].split(",")] if "--nur" in sys.argv else [z["nr"] for z in ZEILEN]
        v4.TON = TON
        seeds = tuple(int(x) for x in sys.argv[sys.argv.index("--seeds") + 1].split(",")) if "--seeds" in sys.argv else (11, 111, 211)
        v4.chatterbox([{"datei": f"_kand_{z['nr']}_{k}.wav", "text": z["text"], "seed": sd + z["nr"], "ref": str(ref[z["sprecher"]]),
                        "ausdruck": z["ausdruck"]} for z in ZEILEN if z["nr"] in nur for k, sd in enumerate(seeds)])
        wahl = {}
        for z in ZEILEN:
            if z["nr"] not in nur:
                continue
            soll = [norm(w) for w in z["text"].split()]
            beste = None
            for k in range(len(seeds)):
                kand = TON / f"_kand_{z['nr']}_{k}.wav"
                segs, _ = model.transcribe(pcm(kand), language="de", beam_size=5)
                ist = [norm(w) for w in " ".join(sg.text for sg in segs).split() if norm(w)]
                hz = grundton(pcm(kand))
                genau = ist == soll
                punkte = (0 if genau else 1, abs(len(ist) - len(soll)), abs(hz - ZIEL_HZ[z["sprecher"]]) if hz else 999)
                print(f"  Satz {z['nr']} Fassung {k}: {'genau' if genau else 'abweichend'} {' '.join(ist)!r} {round(hz)} Hz")
                if beste is None or punkte < beste[0]:
                    beste = (punkte, kand, k)
            shutil.copyfile(beste[1], TON / f"roh_{z['nr']}.wav")
            wahl[z["nr"]] = {"fassung": beste[2], "text_genau": beste[0][0] == 0}
        (TON / "auswahl.json").write_text(json.dumps(wahl, indent=1), encoding="utf-8")
        print("AUSWAHL", wahl)
    t, zeilen, teile = 0.0, [], []
    for z in ZEILEN:
        t += z["pause_vor"]
        roh, fertig = TON / f"roh_{z['nr']}.wav", TON / f"zeile_{z['nr']}.wav"
        hz = grundton(pcm(roh))
        faktor = min(1.18, max(0.85, ZIEL_HZ[z["sprecher"]] / hz)) if hz else 1.0
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af",
                        f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:"
                        f"start_threshold=-45dB,areverse,rubberband=pitch={faktor:.3f}:formant=preserved:pitchq=quality",
                        "-ar", "48000", str(fertig)], check=True)
        segs, _ = model.transcribe(pcm(fertig), language="de", word_timestamps=True, beam_size=5)
        roh_w = [(w.word.strip(), w.start, w.end) for sg in segs for w in (sg.words or [])]
        soll_ende = norm(z["text"].split()[-1])
        treffer = [i for i, w in enumerate(roh_w) if norm(w[0]) == soll_ende]
        if treffer and treffer[-1] < len(roh_w) - 1:
            roh_w = roh_w[:treffer[-1] + 1]
        x = pcm(fertig)
        ende_wort = roh_w[-1][2] if roh_w else 0.0
        db = [20 * np.log10(np.sqrt(np.mean(x[i:i + 160] ** 2)) + 1e-9) for i in range(0, len(x) - 160, 160)]
        schnitt = next((k / 100 + 0.06 for k in range(int(ende_wort * 100), len(db) - 15) if all(v < -45 for v in db[k:k + 15])), None)
        if schnitt and schnitt < dauer(fertig) - 0.08:
            kurz = TON / f"_kurz_{z['nr']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-t", f"{schnitt:.3f}", "-af",
                            f"afade=t=out:st={max(0.0, schnitt - 0.05):.3f}:d=0.05", str(kurz)], check=True)
            kurz.replace(fertig)
        woerter = [{"w": w, "start": round(t + a, 3), "ende": round(t + e, 3)} for w, a, e in roh_w]
        d = dauer(fertig)
        zeilen.append({**z, "start": round(t, 3), "ende": round(t + d, 3), "woerter": woerter, "grundton_roh_hz": round(hz, 1),
                       "grundton_fertig_hz": round(grundton(pcm(fertig))), "tonhoehe_faktor": round(faktor, 3),
                       "erkannt": " ".join(w["w"] for w in woerter)})
        teile.append((fertig, t))
        t += d
    gesamt = t + NACHLAUF
    n_bilder = int(round(gesamt * FPS)) + 2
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
        laute = sorted((v for z in lz for v in laute_nach_energie(z["woerter"], energie[sp])), key=lambda v: v["t"])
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
        for f in range(2, n_bilder):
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
    (TON / "mund.json").write_text(json.dumps({"fps": FPS, "hinweis": "Bild 1 = 0 s; Mund 1 Bild vor dem Ton; Vokale auf Silbenkernen",
                                               "mund": mund, "energie_db": energie}, ensure_ascii=False), encoding="utf-8")
    for z in zeilen:
        print(f"Zeile {z['nr']} {z['sprecher']:6} {z['start']:5.2f}-{z['ende']:5.2f}s  Grundton {z['grundton_roh_hz']} -> "
              f"{z['grundton_fertig_hz']} Hz (x{z['tonhoehe_faktor']})  erkannt: {z['erkannt']}")
    print(f"DIALOG {gesamt:.2f} s, Mundwechsel: " + ", ".join(f"{sp} {len(v)}" for sp, v in mund.items()) + f", Lautheit vorher {ist} LUFS")


if __name__ == "__main__":
    main()
