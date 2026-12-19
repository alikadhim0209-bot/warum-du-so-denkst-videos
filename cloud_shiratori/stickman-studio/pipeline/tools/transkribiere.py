#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
transkribiere.py - Sprache eines Videos in Text mit Wortzeiten umwandeln (faster-whisper, lokal).

Aufruf:
    python pipeline/tools/transkribiere.py <video-oder-audio> <ausgabe.json> [--sprache de] [--modell large-v3]

Laedt nichts aus dem Internet: es werden nur Modelle benutzt, die schon im
Hugging-Face-Cache liegen (local_files_only). Ton wird per ffmpeg als Rohdaten
uebergeben, weil die eingebaute PyAV-Dekodierung auf diesem Rechner nicht funktioniert.

Ausgabe: Segmente, Woerter mit Start/Ende, Sprechtempo, Pausen.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np


def load_audio(path, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("quelle")
    ap.add_argument("ausgabe")
    ap.add_argument("--sprache", default=None, help="z. B. de oder en; leer = automatisch erkennen")
    ap.add_argument("--modell", default="large-v3")
    a = ap.parse_args()

    from faster_whisper import WhisperModel
    audio = load_audio(a.quelle)
    dauer = len(audio) / 16000
    model = WhisperModel(a.modell, device="cpu", compute_type="int8", cpu_threads=16, local_files_only=True)
    segments, info = model.transcribe(audio, language=a.sprache, word_timestamps=True, vad_filter=False,
                                      beam_size=5, condition_on_previous_text=True)
    segs, words = [], []
    for s in segments:
        segs.append({"start": round(s.start, 2), "ende": round(s.end, 2), "text": s.text.strip()})
        for w in (s.words or []):
            words.append({"w": w.word.strip(), "start": round(w.start, 3), "ende": round(w.end, 3),
                          "p": round(w.probability, 3)})
    res = {"datei": Path(a.quelle).name, "sprache": info.language,
           "sprache_sicherheit": round(info.language_probability, 3), "dauer_s": round(dauer, 2),
           "text": " ".join(s["text"] for s in segs), "segmente": segs, "woerter": words}
    if words:
        gaps = [words[i + 1]["start"] - words[i]["ende"] for i in range(len(words) - 1)]
        sprechzeit = words[-1]["ende"] - words[0]["start"]
        pausen = [g for g in gaps if g > 0.25]
        res["kennzahlen"] = {
            "woerter": len(words),
            "erstes_wort_s": words[0]["start"], "letztes_wort_ende_s": words[-1]["ende"],
            "woerter_pro_sekunde": round(len(words) / sprechzeit, 2) if sprechzeit > 0 else None,
            "woerter_pro_minute": round(60 * len(words) / sprechzeit) if sprechzeit > 0 else None,
            "pausen_ueber_250ms": len(pausen), "pausen_summe_s": round(sum(pausen), 2),
            "laengste_pause_s": round(max(gaps), 2) if gaps else 0,
            "saetze": len(segs),
            "woerter_pro_satz_median": float(np.median([len(s["text"].split()) for s in segs])),
            "wortsicherheit_median": round(float(np.median([w["p"] for w in words])), 3),
        }
    Path(a.ausgabe).parent.mkdir(parents=True, exist_ok=True)
    with open(a.ausgabe, "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=2, ensure_ascii=False)
    k = res.get("kennzahlen", {})
    print(f"OK {Path(a.quelle).name}: {info.language} ({info.language_probability:.2f}), "
          f"{k.get('woerter', 0)} Woerter, {k.get('woerter_pro_sekunde')} W/s")


if __name__ == "__main__":
    sys.exit(main())
