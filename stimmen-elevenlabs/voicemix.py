"""Legt ElevenLabs-Saetze zeitgenau auf eine Spur.
Stimmen (eleven_v4):  narr = Nils Parler (Erzaehler, episch)
                      demon = Spooky Spencer (wird hier tiefer + Hall -> Daemon)
                      kevin = Kevin (muede / Motivation)
                      obs = Alexandro (Besessenheit)
Dateien: <stimme>_<nr>.flac in diesem Ordner (Reihenfolge = Reihenfolge im Prompt)."""
import os, subprocess, tempfile
import numpy as np
import soundfile as sf

DIR = os.path.dirname(os.path.abspath(__file__))

def load(name, sr, demonic=False, reverb=0.0):
    path = os.path.join(DIR, name + ".flac")
    af = []
    if demonic:
        af.append(f"asetrate={sr}*0.84,aresample={sr},aecho=0.8:0.6:55|120:0.32|0.2,bass=g=5")
    elif reverb > 0:
        af.append(f"aecho=0.8:0.5:80|160:{reverb:.2f}|{reverb * 0.6:.2f}")
    with tempfile.NamedTemporaryFile(suffix=".wav") as tf:
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", path]
        if af: cmd += ["-af", ",".join(af)]
        cmd += ["-ac", "1", "-ar", str(sr), tf.name]
        subprocess.run(cmd, check=True)
        a, _ = sf.read(tf.name, dtype="float32")
    return a / (np.max(np.abs(a)) + 1e-9)

def build(placements, n, sr):
    """placements: Liste (zeit_s, name, gain, opts) -> Stimmspur (n Samples)"""
    out = np.zeros(n)
    for t, name, gain, opts in placements:
        a = load(name, sr, **opts) * gain
        i = int(t * sr)
        if i >= n: continue
        s = a[: n - i]
        out[i:i + len(s)] += s
    return out

def duck_env(vox, sr, depth=0.6):
    env = np.convolve(np.abs(vox), np.ones(int(0.25 * sr)) / int(0.25 * sr), "same")
    env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1) if np.any(env > 1e-4) else env
    return 1 - depth * env
