"""Lippensynchronisation: Tonspur -> Mundformen (Keyframes auf rig["mund"]).

Weg 1 (empfohlen): Rhubarb Lip Sync (kostenlos, MIT-Lizenz, Windows/Mac/Linux).
    Erkennt die 9 Preston-Blair-Mundformen A–H, X. Für Deutsch den sprachunabhängigen
    'phonetic'-Erkenner benutzen. Erwarteter Pfad: animationsstudio/tools/rhubarb/rhubarb(.exe)
    oder Umgebungsvariable RHUBARB.
Weg 2 (Notlösung ohne Zusatzprogramm): Lautstärke-Hüllkurve -> offen/halb/zu.
"""
import json
import os
import shutil
import subprocess
import wave

import bpy

from . import config, face
from .util import key


def rhubarb_path():
    cands = [os.environ.get("RHUBARB", ""), str(config.TOOLS_DIR / "rhubarb" / "rhubarb"),
             str(config.TOOLS_DIR / "rhubarb" / "rhubarb.exe"), shutil.which("rhubarb") or ""]
    for c in cands:
        if c and os.path.isfile(c):
            return c
    return None


def rhubarb_cues(audio_wav, dialog_text=None, recognizer="phonetic"):
    """Gibt [(start_s, ende_s, 'A'..'X'), ...] zurück. Wirft RuntimeError, wenn Rhubarb fehlt."""
    exe = rhubarb_path()
    if not exe:
        raise RuntimeError("Rhubarb nicht gefunden (siehe docs/06_werkzeuge.md)")
    cmd = [exe, "-f", "json", "-r", recognizer, "--extendedShapes", "GHX", "-q", audio_wav]
    tmp = None
    if dialog_text:
        tmp = audio_wav + ".txt"
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(dialog_text)
        cmd[1:1] = ["-d", tmp]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    if tmp:
        os.remove(tmp)
    data = json.loads(out)
    return [(c["start"], c["end"], c["value"]) for c in data["mouthCues"]]


def amplitude_cues(audio_wav, fps=config.FPS):
    """Notlösung ohne Rhubarb: Lautstärke je Frame -> X (zu), B (halb), C (offen), D (weit)."""
    import numpy as np
    with wave.open(audio_wav) as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        a = np.frombuffer(w.readframes(n), dtype={2: np.int16, 4: np.int32}[sw]).astype(np.float32)
    a = a.reshape(-1, ch).mean(axis=1); a /= (np.abs(a).max() + 1e-9)
    spf = sr / fps
    env = np.array([np.sqrt(np.mean(a[int(i * spf):int((i + 1) * spf)] ** 2) + 1e-12) for i in range(int(len(a) / spf))])
    hi = np.percentile(env, 95) + 1e-9
    cues, prev = [], None
    for i, e in enumerate(env / hi):
        shape = "X" if e < 0.12 else "B" if e < 0.35 else "C" if e < 0.7 else "D"
        if i % 2 and prev and shape != "X":          # nicht jedes Frame wechseln (ruhiger)
            shape = prev
        if shape != prev:
            cues.append([i / fps, (i + 1) / fps, shape]); prev = shape
        else:
            cues[-1][1] = (i + 1) / fps
    return [tuple(c) for c in cues]


def apply(char, cues, frame_offset=None, fps=None):
    """Mundformen als Keyframes setzen (konstante Interpolation). frame_offset = Frame des Tonbeginns."""
    sc = bpy.context.scene
    fps = fps or sc.render.fps
    f0 = sc.frame_start if frame_offset is None else frame_offset
    last = None
    for start, end, shape in cues:
        f = f0 + int(round(start * fps))
        state = face.RHUBARB.get(shape, "ruhe")
        if state != last:
            key(char.rig, '["mund"]', f, face.index("mund", state)); last = state
    if cues:
        key(char.rig, '["mund"]', f0 + int(round(cues[-1][1] * fps)), face.index("mund", "ruhe"))
    from .motion import finalize_face
    finalize_face(char)
    return len(cues)


def from_audio(char, audio_wav, frame_offset=None, dialog_text=None):
    """Bequemer Einstieg: Rhubarb, sonst Lautstärke-Notlösung. Gibt die Methode zurück."""
    try:
        cues = rhubarb_cues(audio_wav, dialog_text); method = "rhubarb"
    except (RuntimeError, subprocess.CalledProcessError):
        cues = amplitude_cues(audio_wav); method = "lautstaerke"
    apply(char, cues, frame_offset)
    return method
