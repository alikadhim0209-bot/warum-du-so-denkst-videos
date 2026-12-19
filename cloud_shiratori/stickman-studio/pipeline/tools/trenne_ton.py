#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
trenne_ton.py - trennt eine Tonspur in Stimme und Rest (Musik + Geraeusche) mit HTDemucs.

WICHTIG: laeuft NICHT im System-Python, sondern in der Chatterbox-Umgebung (dort liegen torch + demucs):
    %USERPROFILE%\\ai-tools\\chatterbox\\Scripts\\python.exe pipeline/tools/trenne_ton.py <video> <ausgabe_ordner>

Laedt nichts herunter: HF_HUB_OFFLINE=1 erzwingt das bereits gespeicherte Modell (adefossez/HTDemucs).
Ergebnis: stimme.wav, schlagzeug.wav, bass.wav, rest.wav, ohne_stimme.wav (44,1 kHz Stereo)
und ton_trennung.json mit Pegeln, Pegelabstand, Tempo-Schaetzung und Liste der Geraeusch-Einsaetze.
"""
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")

import numpy as np
import torch
from demucs.apply import apply_model
from demucs.pretrained import get_model

SR = 44100


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()


def save(path, x):
    y = np.clip(x.T, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype("<i2").tobytes())


def db(x):
    return float(20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-9))


def envelope(x, hop):
    m = x.mean(axis=0)
    n = len(m) // hop
    return np.sqrt(np.mean(m[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)


def tempo(x):
    """Tempo aus der Einsatz-Huellkurve (Autokorrelation), 60-180 BPM."""
    hop = 512
    env = envelope(x, hop)
    flux = np.maximum(0, np.diff(np.log1p(200 * env)))
    flux -= flux.mean()
    if flux.std() < 1e-6:
        return None, 0.0
    ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
    hs = hop / SR
    lo, hi = int(60 / 180 / hs), int(60 / 60 / hs)
    if hi >= len(ac):
        return None, 0.0
    lag = lo + int(np.argmax(ac[lo:hi]))
    return round(60 / (lag * hs), 1), round(float(ac[lag] / (ac[0] + 1e-9)), 3)


def onsets(x, thresh_db=9.0, min_gap=0.12):
    """Deutliche Einsaetze (Geraeusche, Akzente): Pegelsprung > thresh_db innerhalb von 40 ms."""
    hop = 441  # 10 ms
    env = 20 * np.log10(envelope(x, hop) + 1e-9)
    out, last = [], -1.0
    for i in range(6, len(env) - 2):
        before = np.median(env[i - 6:i - 1])
        if env[i] - before > thresh_db and env[i] > -45 and env[i] >= env[i + 1] - 1:
            t = i * hop / SR
            if t - last >= min_gap:
                out.append({"t": round(t, 2), "pegel_db": round(float(env[i]), 1),
                            "sprung_db": round(float(env[i] - before), 1)})
                last = t
    return out


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    wav = load(src)
    model = get_model("hf://htdemucs")
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    ref = wav.mean(0)
    x = torch.from_numpy((wav - ref.mean()) / (ref.std() + 1e-8))[None]
    with torch.no_grad():
        est = apply_model(model, x, device=dev, shifts=1, split=True, overlap=0.25, progress=False)[0]
    est = est.cpu().numpy() * (ref.std() + 1e-8) + ref.mean()
    stems = dict(zip(model.sources, est))  # drums, bass, other, vocals
    rest = stems["drums"] + stems["bass"] + stems["other"]
    save(out / "stimme.wav", stems["vocals"])
    save(out / "schlagzeug.wav", stems["drums"])
    save(out / "bass.wav", stems["bass"])
    save(out / "rest.wav", stems["other"])
    save(out / "ohne_stimme.wav", rest)

    hop = int(0.05 * SR)
    ev, er = envelope(stems["vocals"], hop), envelope(rest, hop)
    ev_db, er_db = 20 * np.log10(ev + 1e-9), 20 * np.log10(er + 1e-9)
    speaking = ev_db > -35
    bpm_d, conf_d = tempo(stems["drums"])
    bpm_r, conf_r = tempo(rest)
    res = {
        "datei": src.name, "geraet": dev, "dauer_s": round(wav.shape[1] / SR, 2),
        "pegel_rms_db": {"gesamt": round(db(wav), 1), "stimme": round(db(stems["vocals"]), 1),
                         "ohne_stimme": round(db(rest), 1), "schlagzeug": round(db(stems["drums"]), 1),
                         "bass": round(db(stems["bass"]), 1), "rest": round(db(stems["other"]), 1)},
        "abstand_stimme_zu_bett_db": round(db(stems["vocals"]) - db(rest), 1),
        "bett_waehrend_sprache_median_db": round(float(np.median(er_db[speaking])), 1) if speaking.any() else None,
        "bett_in_sprechpausen_median_db": round(float(np.median(er_db[~speaking])), 1) if (~speaking).any() else None,
        "anteil_zeit_bett_hoerbar_ueber_-45db": round(float((er_db > -45).mean()), 3),
        "anteil_zeit_bett_ueber_-30db": round(float((er_db > -30).mean()), 3),
        "anteil_zeit_stimme_aktiv": round(float(speaking.mean()), 3),
        "tempo_schlagzeug_bpm": bpm_d, "tempo_schlagzeug_sicherheit": conf_d,
        "tempo_bett_bpm": bpm_r, "tempo_bett_sicherheit": conf_r,
        "einsaetze_bett": onsets(rest),
    }
    res["einsaetze_pro_10s"] = round(10 * len(res["einsaetze_bett"]) / res["dauer_s"], 1)
    with open(out / "ton_trennung.json", "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=2, ensure_ascii=False)
    for name in ("ohne_stimme", "schlagzeug", "rest"):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / f"{name}.wav"), "-lavfi",
                        "showspectrumpic=s=1800x520:legend=1:scale=log:fscale=log:start=30:stop=16000",
                        str(out / f"spektrogramm_{name}.png")])
    print(f"OK {src.name}: Stimme {res['pegel_rms_db']['stimme']} dB, Bett {res['pegel_rms_db']['ohne_stimme']} dB, "
          f"Abstand {res['abstand_stimme_zu_bett_db']} dB, {len(res['einsaetze_bett'])} Einsaetze")


if __name__ == "__main__":
    main()
