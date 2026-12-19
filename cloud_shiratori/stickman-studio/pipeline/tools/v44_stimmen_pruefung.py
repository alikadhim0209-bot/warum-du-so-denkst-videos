#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v44_stimmen_pruefung.py - prueft die Stimmen im FERTIG GEMISCHTEN Ton des Produktionstests 4.4 (Stimmen + Strassen-
rauschen + Schritte), nicht nur die einzelnen Sprachaufnahmen.

Aufruf (System-Python), nach v44_mischung.py:
    python pipeline/tools/v44_stimmen_pruefung.py

Spracherkennung (faster-whisper large-v3, lokal, deutsch, mit Wortzeiten) ueber die ganze Mischung. Je Satz werden die
erkannten Woerter im Zeitfenster des Satzes (+-0,3 s) mit dem Soll-Text verglichen: Wortfehlerquote und Aehnlichkeit.
Ergebnis: charakterdesign_v4_4/06_pruefung/stimmen_pruefung.md und .json
Hinweis: Claude kann Ton nicht hoeren. Diese Pruefung zeigt nur, ob eine Spracherkennung die Saetze in der Mischung
wortgenau versteht - nicht, wie die Stimmen klingen.
"""
import difflib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio.config import ROOT  # noqa: E402
from v2_dialog_ton import pcm  # noqa: E402

BASE = ROOT / "charakterdesign_v4_4" / "05_animationstest"
ZIEL = ROOT / "charakterdesign_v4_4" / "06_pruefung"


def norm(t):
    t = t.lower().replace("ß", "ss")
    return re.sub(r"[^a-zäöü ]", " ", t).split()


def wer(soll, ist):
    sm = difflib.SequenceMatcher(a=soll, b=ist)
    fehler = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal")
    return fehler / max(1, len(soll))


def main():
    from faster_whisper import WhisperModel
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    segs, _ = model.transcribe(pcm(BASE / "ton" / "gesamt.wav"), language="de", word_timestamps=True, beam_size=5)
    woerter = [(w.start, w.end, w.word) for s in segs for w in (s.words or [])]
    (ZIEL / "stimmen_woerter.json").write_text(json.dumps([(round(a, 2), round(b, 2), w) for a, b, w in woerter], ensure_ascii=False),
                                               encoding="utf-8")
    erg, md = [], ["# Stimmenprüfung Produktionstest 4.4 (fertige Mischung)", "",
                   "Spracherkennung über den fertig gemischten Ton (Stimmen, Straßenrauschen, Schritte). Je Satz: erkannte Wörter im "
                   "Zeitfenster des Satzes gegen den Soll-Text.", "",
                   "| Nr. | Sprecher | Soll | erkannt | Wortfehler | Ergebnis |", "|---|---|---|---|---|---|"]
    for z in dialog["zeilen"]:
        # Ein Wort gehoert zum Satz, wenn es sich mit der Sprechzeit des Satzes ueberschneidet (Whisper legt den Anfang
        # des ersten Worts eines Abschnitts oft weit in die Pause davor - 'Wo' lief so von 1,78 bis 2,42 s, der Satz ab 2,40 s)
        a, b = z["start"] - 0.05, z["ende"] + 0.05
        ist = "".join(w for s_, e_, w in woerter if e_ > a and s_ < b).strip()
        q = wer(norm(z["text"]), norm(ist))
        ok = q == 0
        erg.append({"nr": z["nr"], "sprecher": z["sprecher"], "soll": z["text"], "erkannt": ist, "wortfehler": round(q, 3), "ok": ok})
        md.append(f"| {z['nr']} | {z['sprecher']} | {z['text']} | {ist} | {q * 100:.0f} % | {'wortgenau' if ok else 'prüfen'} |")
    gut = sum(e["ok"] for e in erg)
    md += ["", f"**{gut} von {len(erg)} Sätzen wortgenau erkannt.**", "",
           "Nicht prüfbar: Klang, Betonung und Natürlichkeit der Stimmen (Claude kann Ton nicht hören)."]
    ZIEL.mkdir(parents=True, exist_ok=True)
    (ZIEL / "stimmen_pruefung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    (ZIEL / "stimmen_pruefung.json").write_text(json.dumps(erg, indent=1, ensure_ascii=False), encoding="utf-8")
    print("STIMMEN", f"{gut}/{len(erg)} wortgenau", [(e["nr"], e["erkannt"], e["wortfehler"]) for e in erg if not e["ok"]])


if __name__ == "__main__":
    main()
