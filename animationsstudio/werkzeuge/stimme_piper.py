#!/usr/bin/env python3
"""Kostenlose Erzaehlstimme mit Piper (laeuft ohne Internet und ohne Konto) + Wortzeiten fuer Bild-Timing und Untertitel.

    python werkzeuge/stimme_piper.py projekte/<projekt>/sprechtext.json [--zeitplan projekte/<projekt>/sprechzeiten.json]

--zeitplan: Stimme tauschen, OHNE neu zu rendern. Jeder Satz wird auf die Laenge und den Startpunkt des angegebenen Zeitplans
gebracht (Tempo je Satz um hoechstens rund 20 % angepasst). Das Bild bleibt gueltig; neu gemischt und zusammengebaut wird trotzdem,
weil die Woerter innerhalb der Saetze etwas anders liegen.

Eingabe  sprechtext.json:
    {"stimme": "de_DE-thorsten-high", "tempo": 1.25, "tonhoehe_halbtoene": -2.0, "vorlauf_s": 0.5,
     "saetze": [{"text": "Meine Grossmutter ...", "pause_s": 0.7}, ...]}
Ausgabe  im selben Ordner:
    stimme.wav          48 kHz mono, bearbeitet (tiefer, Hochpass, leichte Verdichtung) – noch nicht auf Endlautheit
    sprechzeiten.json   Satz- und Wortzeiten in Sekunden (Wortzeiten per Spracherkennung nachgemessen)

Jeder Satz wird einzeln gesprochen; die Pausen kommen aus der Datei, nicht aus der Stimme – so ist das Timing genau steuerbar.
Braucht: piper-tts, faster-whisper, numpy, scipy, ffmpeg. Stimmen-Dateien (.onnx + .onnx.json) liegen in PIPER_STIMMEN
(Standard ~/.piper-voices), Quelle: https://huggingface.co/rhasspy/piper-voices (Thorsten: CC0, frei auch fuer gewerbliche Nutzung).
"""
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 48000
STIMMEN = os.environ.get("PIPER_STIMMEN", os.path.expanduser("~/.piper-voices"))


def lies_wav(pfad):
    with wave.open(pfad) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return sr, x


def schreibe_wav(pfad, x, sr=SR):
    with wave.open(pfad, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(x, -1.0, 1.0) * 32767.0).astype(np.int16).tobytes())


def sprich(text, modell, tempo, sprecher, ziel):
    cmd = [sys.executable, "-m", "piper", "-m", os.path.join(STIMMEN, modell + ".onnx"), "-f", ziel, "--length-scale", str(tempo), "--sentence-silence", "0"]
    if sprecher is not None:
        cmd += ["-s", str(sprecher)]
    subprocess.run(cmd + ["--", text], check=True, capture_output=True)


def bearbeite(quelle, ziel, halbtoene, tempo=1.0):
    """Tiefer stellen (Tempo bleibt), Rumpeln weg, etwas Waerme und Praesenz, sanft verdichten, auf 48 kHz. tempo > 1 = schneller (Tonhoehe bleibt)."""
    f = []
    if abs(halbtoene) > 0.01 or abs(tempo - 1.0) > 0.005:
        f.append(f"rubberband=pitch={2 ** (halbtoene / 12):.5f}:tempo={tempo:.5f}:pitchq=quality")
    f += ["highpass=f=70", "bass=g=2.5:f=140:w=0.7", "equalizer=f=3200:t=q:w=1.2:g=2", "acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2",
          f"aresample={SR}:resampler=soxr"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", quelle, "-af", ",".join(f), "-ac", "1", "-c:a", "pcm_s16le", ziel], check=True)


def rand_stille(x, sr, schwelle=0.004):
    """Schneidet Stille am Anfang und Ende weg (laesst 15 ms stehen), damit die Pausen genau stimmen."""
    laut = np.where(np.abs(x) > schwelle)[0]
    if not len(laut):
        return x
    a, e = max(0, laut[0] - int(0.015 * sr)), min(len(x), laut[-1] + int(0.03 * sr))
    return x[a:e]


def woerter(text):
    return re.findall(r"[0-9A-Za-zÄÖÜäöüß]+(?:[-'][0-9A-Za-zÄÖÜäöüß]+)*", text)


def wortzeiten(modell, x, sr, text, sprache):
    """Misst mit Spracherkennung, wann jedes Wort des Satzes gesprochen wird. Was nicht erkannt wird, wird gleichmaessig verteilt."""
    from scipy.signal import resample_poly
    soll = woerter(text)
    x16 = resample_poly(x, 16000, sr).astype(np.float32)
    seg, _ = modell.transcribe(x16, language=sprache, beam_size=5, word_timestamps=True, initial_prompt=text, condition_on_previous_text=False)
    ist = [(w.word.strip(), float(w.start), float(w.end)) for s in seg for w in (s.words or [])]
    norm = lambda t: re.sub(r"[^0-9a-zäöüß]", "", t.lower())
    dauer = len(x) / sr
    zeit = [None] * len(soll)
    sm = difflib.SequenceMatcher(a=[norm(w) for w in soll], b=[norm(w[0]) for w in ist], autojunk=False)
    for tag, i0, i1, j0, j1 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i1 - i0):
                zeit[i0 + k] = (ist[j0 + k][1], ist[j0 + k][2])
        elif tag == "replace" and (i1 - i0) == (j1 - j0):          # anders geschrieben, aber gleiche Wortzahl -> Zeiten uebernehmen
            for k in range(i1 - i0):
                zeit[i0 + k] = (ist[j0 + k][1], ist[j0 + k][2])
    # Luecken fuellen: zwischen den bekannten Nachbarn nach Buchstabenzahl verteilen
    i = 0
    while i < len(soll):
        if zeit[i] is None:
            j = i
            while j < len(soll) and zeit[j] is None:
                j += 1
            t0 = zeit[i - 1][1] if i > 0 else 0.0
            t1 = zeit[j][0] if j < len(soll) else dauer
            gew = [len(w) + 1 for w in soll[i:j]]
            pos = t0
            for k in range(i, j):
                d = (t1 - t0) * gew[k - i] / sum(gew)
                zeit[k] = (pos, pos + d)
                pos += d
            i = j
        else:
            i += 1
    erkannt = sum(1 for tag, i0, i1, j0, j1 in sm.get_opcodes() if tag == "equal" for _ in range(i1 - i0))
    return [{"wort": w, "start": round(max(0.0, a), 3), "ende": round(min(dauer, max(e, a + 0.06)), 3)} for w, (a, e) in zip(soll, zeit)], erkannt, " ".join(w[0] for w in ist)


def main():
    pfad = os.path.abspath(sys.argv[1])
    ordner = os.path.dirname(pfad)
    cfg = json.load(open(pfad, encoding="utf-8"))
    plan = None
    if "--zeitplan" in sys.argv:
        planpfad = sys.argv[sys.argv.index("--zeitplan") + 1]
        plan = json.load(open(planpfad, encoding="utf-8"))["saetze"]
        bildplan = os.path.join(ordner, "sprechzeiten_bild.json")
        if not os.path.exists(bildplan):                               # Auftrag 09: der Zeitplan, nach dem das Bild gebaut ist, bleibt erhalten
            import shutil
            shutil.copyfile(planpfad, bildplan)
            print("Bild-Zeitplan gesichert:", bildplan)
        if len(plan) != len(cfg["saetze"]):
            sys.exit(f"Der Zeitplan hat {len(plan)} Saetze, der Sprechtext {len(cfg['saetze'])} – so laesst sich die Stimme nicht einpassen.")
    from faster_whisper import WhisperModel
    asr = WhisperModel(cfg.get("erkennung", "small"), device="cpu", compute_type="int8")
    sprache = cfg.get("sprache", "de")
    spur = [np.zeros(int(cfg.get("vorlauf_s", 0.5) * SR), dtype=np.float32)]
    t = cfg.get("vorlauf_s", 0.5)
    saetze, alle_woerter, erkannt_summe = [], [], 0
    with tempfile.TemporaryDirectory() as tmp:
        for i, s in enumerate(cfg["saetze"]):
            roh, fertig = os.path.join(tmp, f"r{i}.wav"), os.path.join(tmp, f"f{i}.wav")
            if s.get("teile") and not plan:                            # Auftrag 14: Rollenstimmen – ein Satz aus mehreren Teilen (Erzaehler, woertliche Rede)
                stuecke = []
                for j, teil in enumerate(s["teile"]):
                    r_j, f_j = os.path.join(tmp, f"r{i}_{j}.wav"), os.path.join(tmp, f"f{i}_{j}.wav")
                    sprich(teil["text"], teil.get("stimme", cfg["stimme"]), teil.get("tempo", s.get("tempo", cfg.get("tempo", 1.0))), teil.get("sprecher", cfg.get("sprecher")), r_j)
                    bearbeite(r_j, f_j, teil.get("tonhoehe_halbtoene", cfg.get("tonhoehe_halbtoene", 0.0)))
                    if teil.get("hall"):                               # Gedanke / ferne Stimme: leiser Nachhall
                        h_j = os.path.join(tmp, f"h{i}_{j}.wav")
                        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f_j, "-af", "aecho=0.8:0.7:55|110:0.28|0.16", "-ac", "1", "-c:a", "pcm_s16le", h_j], check=True)
                        f_j = h_j
                    sr, x_j = lies_wav(f_j)
                    stuecke += [rand_stille(x_j, sr) * float(teil.get("pegel", 1.0)), np.zeros(int(float(teil.get("pause_s", 0.14)) * sr), dtype=np.float32)]
                x = np.concatenate(stuecke[:-1])
            else:
                sprich(s["text"], cfg["stimme"], s.get("tempo", cfg.get("tempo", 1.0)), cfg.get("sprecher"), roh)
                bearbeite(roh, fertig, cfg.get("tonhoehe_halbtoene", 0.0))
                sr, x = lies_wav(fertig)
                x = rand_stille(x, sr)
            if plan:                                                   # auf Start und Laenge des alten Satzes bringen
                soll = plan[i]["ende"] - plan[i]["start"]
                faktor = (len(x) / sr) / soll
                if not 0.8 <= faktor <= 1.25:
                    print(f"  Hinweis: Satz {i + 1} muesste um den Faktor {faktor:.2f} gedehnt werden – klingt dann unnatuerlich; besser Tempo im Sprechtext anpassen.")
                bearbeite(roh, fertig, cfg.get("tonhoehe_halbtoene", 0.0), tempo=max(0.7, min(1.4, faktor)))
                sr, x = lies_wav(fertig)
                x = rand_stille(x, sr)
                luecke = int(round((plan[i]["start"] - t) * SR))
                if luecke > 0:
                    spur.append(np.zeros(luecke, dtype=np.float32))
                t = max(t, plan[i]["start"])
            wz, erkannt, gehoert = wortzeiten(asr, x, sr, s["text"], sprache)
            erkannt_summe += erkannt
            for w in wz:
                w["start"], w["ende"] = round(w["start"] + t, 3), round(w["ende"] + t, 3)
            # Woerter duerfen sich nicht ueberlappen
            for a, b in zip(wz, wz[1:]):
                a["ende"] = min(a["ende"], b["start"])
            d = len(x) / sr
            saetze.append({"nr": i + 1, "text": s["text"], "start": round(t, 3), "ende": round(t + d, 3), "pause_s": s.get("pause_s", 0.0), "marke": s.get("marke"), "gehoert": gehoert, "woerter": wz})
            if s.get("teile"):
                saetze[-1]["rollen"] = [teil.get("rolle", "erzaehler") for teil in s["teile"]]
                saetze[-1]["erkannt"] = erkannt
            alle_woerter += wz
            pause = 0.0 if plan else s.get("pause_s", 0.0)             # mit Zeitplan ergeben sich die Pausen aus den Startpunkten
            spur += [x, np.zeros(int(pause * SR), dtype=np.float32)]
            t += d + pause
    spur.append(np.zeros(int(cfg.get("nachlauf_s", 0.0) * SR), dtype=np.float32))
    x = np.concatenate(spur)
    schreibe_wav(os.path.join(ordner, "stimme.wav"), x * (0.9 / max(1e-6, np.abs(x).max())))
    n = len(alle_woerter)
    aus = {"stimme": cfg["stimme"], "tempo": cfg.get("tempo", 1.0), "tonhoehe_halbtoene": cfg.get("tonhoehe_halbtoene", 0.0), "dauer_s": round(len(x) / SR, 3),
           "sprechende_s": round(saetze[-1]["ende"], 3), "woerter_gesamt": n, "woerter_pro_min": round(n / (saetze[-1]["ende"] - saetze[0]["start"]) * 60, 1),
           "woerter_von_der_erkennung_bestaetigt": erkannt_summe, "saetze": saetze}
    json.dump(aus, open(os.path.join(ordner, "sprechzeiten.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"STIMME {cfg['stimme']}: {n} Woerter, Sprechende {aus['sprechende_s']} s, Datei {aus['dauer_s']} s, {aus['woerter_pro_min']} Woerter/min, von der Erkennung bestaetigt {erkannt_summe}/{n}")
    for s in saetze:
        print(f"  {s['start']:6.2f}–{s['ende']:6.2f}  {s['text']}   | gehoert: {s['gehoert']}")


if __name__ == "__main__":
    main()
