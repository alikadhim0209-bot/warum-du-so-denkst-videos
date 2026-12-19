#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v43_dialog_ton.py - Stimmen und Mundbilder fuer den Produktionstest Version 4.3 ("Der Kuchen").

Aufruf (System-Python):
    python pipeline/tools/v43_dialog_ton.py [--ohne-stimme] [--nur 3,5] [--seeds 11,111,211] [--nur-mund] [--nur-nachpruefen]

Verfahren unveraendert aus 4.2 (die Dateien v41_dialog_ton.py und v42_dialog_ton.py werden nur importiert):
je Satz mehrere Fassungen mit Chatterbox, wortgenaue Auswahl per Whisper, Tonhoehe zur Figur (Brandt-Ziel 120 Hz),
Mund nach Lautstaerke und Silbenkernen, korrigierte Glaettung "jede Mundform mindestens 2 Bilder" aus 4.2.
Ergebnis in charakterdesign_v4_3/05_animationstest/ton/.
Neu in 4.3 - Nachpruefung nach dem Zuschnitt: Der Zuschnitt aus 4.1 kuerzt jede Zeile 150 ms nach dem letzten von
Whisper erkannten Wort. Bei "Geschafft!" lag danach eine kurze Stille und erst dann der Knall des "t" - der wurde
abgeschnitten, die fertige Zeile klang nach "Geschaff" (Whisper: "ist Schach"). Deshalb wird jede fertige Zeile noch
einmal erkannt; stimmt sie nicht, wird die ungeschnittene Fassung genommen (gleiche Tonhoehe) und dialog.wav neu gemischt.
Die Zeiten in dialog.json (und damit die Animation) bleiben gleich; der Ton darf ueber das alte Zeilenende hinausgehen.
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Tonhoehe, Lautheit und Erkennung, nicht der Klangeindruck.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import v41_dialog_ton as v41  # noqa: E402
import v42_dialog_ton as v42  # noqa: E402   (setzt beim Import die 4.2-Werte; hier gleich ueberschrieben)
from studio.config import ROOT  # noqa: E402

TON = ROOT / "charakterdesign_v4_3" / "05_animationstest" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "brandt", "text": "Wo bleibt der Kuchen? Er ist überfällig.", "pause_vor": 2.40, "ausdruck": 0.50},
    {"nr": 2, "sprecher": "lea", "text": "Geduld ist auch eine Tugend, Herr Brandt.", "pause_vor": 0.60, "ausdruck": 0.35},
    {"nr": 3, "sprecher": "gerda", "text": "Platz da! Hier kommt der Kuchen!", "pause_vor": 1.20, "ausdruck": 0.70},
    {"nr": 4, "sprecher": "max", "text": "Warten Sie, ich helfe!", "pause_vor": 0.60, "ausdruck": 0.60},
    {"nr": 5, "sprecher": "gerda", "text": "Nicht rennen!", "pause_vor": 2.10, "ausdruck": 0.80},
    {"nr": 6, "sprecher": "max", "text": "Ganz vorsichtig, ganz vorsichtig.", "pause_vor": 1.10, "ausdruck": 0.45},
    {"nr": 7, "sprecher": "max", "text": "Geschafft!", "pause_vor": 1.70, "ausdruck": 0.60},
    {"nr": 8, "sprecher": "brandt", "text": "Dann wird jetzt geteilt. Und zwar gerecht.", "pause_vor": 1.50, "ausdruck": 0.50},
    {"nr": 9, "sprecher": "gerda", "text": "Für mich das größte Stück!", "pause_vor": 1.50, "ausdruck": 0.70},
    {"nr": 10, "sprecher": "lea", "text": "Zu spät. Die Taube war schneller.", "pause_vor": 1.50, "ausdruck": 0.40},
    {"nr": 11, "sprecher": "max", "text": "Hey! Das ist unser Kuchen!", "pause_vor": 0.50, "ausdruck": 0.65},
]
NACHLAUF = 3.30

v41.TON = TON
v41.ZEILEN = ZEILEN
v41.NACHLAUF = NACHLAUF
v41.ZIEL_HZ = {**v41.ZIEL_HZ, "brandt": 120.0}
v42.TON = TON



def nachpruefen():
    from faster_whisper import WhisperModel
    from v2_dialog_ton import pcm
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    norm = lambda t: [re.sub(r"[^a-zäöüß]", "", w.lower()) for w in t.split() if re.sub(r"[^a-zäöüß]", "", w.lower())]
    dialog = json.loads((TON / "dialog.json").read_text(encoding="utf-8"))
    geaendert = []
    for z in dialog["zeilen"]:
        fertig = TON / f"zeile_{z['nr']}.wav"
        ist = " ".join(sg.text for sg in model.transcribe(pcm(fertig), language="de", beam_size=5)[0])
        if norm(ist) == norm(z["text"]):
            continue
        voll = TON / f"_voll_{z['nr']}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TON / f"roh_{z['nr']}.wav"), "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:"
                        f"start_threshold=-45dB,areverse,rubberband=pitch={z['tonhoehe_faktor']:.3f}:formant=preserved:pitchq=quality",
                        "-ar", "48000", str(voll)], check=True)
        ist_voll = " ".join(sg.text for sg in model.transcribe(pcm(voll), language="de", beam_size=5)[0])
        print(f"NACHPRUEFUNG Zeile {z['nr']}: geschnitten {ist!r} -> ungeschnitten {ist_voll!r}")
        if norm(ist_voll) == norm(z["text"]):
            shutil.copyfile(fertig, TON / f"_zeile_{z['nr']}_gekuerzt.wav")
            voll.replace(fertig)
            geaendert.append(z["nr"])
        else:
            voll.unlink()
    if not geaendert:
        print("NACHPRUEFUNG: alle Zeilen wortgenau")
        return
    teile = [(TON / f"zeile_{z['nr']}.wav", z["start"]) for z in dialog["zeilen"]]
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for pf, _ in teile:
        cmd += ["-i", str(pf)]
    flt = ";".join(f"[{i}:a]adelay={int(st * 1000)}:all=1[a{i}]" for i, (_, st) in enumerate(teile))
    flt += ";" + "".join(f"[a{i}]" for i in range(len(teile))) + f"amix=inputs={len(teile)}:normalize=0,apad=whole_dur={dialog['dauer_s']:.3f}[m]"
    subprocess.run(cmd + ["-filter_complex", flt, "-map", "[m]", "-ar", "48000", "-ac", "2", str(TON / "_mix.wav")], check=True)
    out = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(TON / "_mix.wav"), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    lufs = float(re.search(r"I:\s+(-?[\d.]+) LUFS", out[out.rfind("Summary"):]).group(1))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TON / "_mix.wav"), "-af",
                    f"volume={-14.0 - lufs:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", str(TON / "dialog.wav")], check=True)
    (TON / "_mix.wav").unlink()
    for z in dialog["zeilen"]:
        if z["nr"] in geaendert:
            z["ton_ungeschnitten"] = True
    (TON / "dialog.json").write_text(json.dumps(dialog, ensure_ascii=False, indent=1), encoding="utf-8")
    print("NACHPRUEFUNG: ersetzt", geaendert, "- dialog.wav neu gemischt (Zeiten unveraendert)")


if __name__ == "__main__":
    if "--nur-nachpruefen" in sys.argv:
        nachpruefen()
    elif "--nur-mund" in sys.argv:
        v42.mund_neu()
    else:
        v41.main()
        v42.mund_neu()
        nachpruefen()
