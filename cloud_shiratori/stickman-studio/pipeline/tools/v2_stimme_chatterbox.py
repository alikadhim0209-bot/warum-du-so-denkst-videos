# -*- coding: utf-8 -*-
"""v2_stimme_chatterbox.py - erzeugt Sprechzeilen lokal mit Chatterbox (laeuft in der Chatterbox-Umgebung).

    %USERPROFILE%\\ai-tools\\chatterbox\\Scripts\\python.exe pipeline/tools/v2_stimme_chatterbox.py <auftrag.json> <ordner>

auftrag.json: [{"datei": "name.wav", "text": "...", "seed": 1, "ref": "pfad.wav" oder null, "ausdruck": 0.6}]
Mit 'ref' wird die Stimme dieser Aufnahme nachgeahmt: so behaelt eine Figur ueber alle Zeilen dieselbe Stimme.
Nutzt nur das schon gespeicherte Modell, laedt nichts herunter.
"""
import json
import os
import sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")
import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

auftrag = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
dev = "cuda" if torch.cuda.is_available() else "cpu"
m = ChatterboxMultilingualTTS.from_pretrained(device=dev)
for z in auftrag:
    torch.manual_seed(int(z.get("seed", 1)))
    wav = m.generate(z["text"], language_id="de", audio_prompt_path=z.get("ref"), exaggeration=z.get("ausdruck", 0.6), cfg_weight=0.4)
    ta.save(os.path.join(out, z["datei"]), wav, m.sr)
    print("ok", z["datei"], flush=True)
