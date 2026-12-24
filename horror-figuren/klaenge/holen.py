"""python3 holen.py <zielordner> <antwort1.json> [<antwort2.json>]
Laedt die Klangsammlung (KATALOG.json) als WAV (48 kHz, stereo, Stille vorn/hinten weg, Spitze -3 dB).
antwort*.json = gespeicherte Antworten von creative_get_flow_run_status (flow_id + session_ids aus KATALOG.json, hoechstens 20 je Aufruf; kostet nichts)."""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
ziel = sys.argv[1]; os.makedirs(ziel, exist_ok=True); K = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'KATALOG.json')))['klaenge']
L = [g['download_url'] for f in sys.argv[2:] for g in json.load(open(f))['generation_links']]
def lade(k):
    name, sid = k; u = next((x for x in L if f'/{sid}/' in x), None)
    if not u: return f'{name}: FEHLT'
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['curl', '-sSf', '-m', '40', '-o', t + '/a.mp3', u], check=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t + '/a.mp3', '-ar', '48000', '-ac', '2', t + '/a.wav'], check=True); x, sr = sf.read(t + '/a.wav')
    h = np.abs(x).max(1); m = h.max(); i = np.nonzero(h > m*.01)[0]; a, b = max(0, i[0] - 480), min(len(x), i[-1] + 4800); x = x[a:b]*(.708/m); n = min(240, len(x)//4); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-n:] *= np.linspace(1, 0, n)[:, None]
    sf.write(f'{ziel}/{name}.wav', x, sr, subtype='PCM_16'); return f'{name}: {len(x)/sr:.1f} s, Pegel {20*np.log10(np.sqrt((x**2).mean())+1e-9):.0f} dB, Rohspitze {20*np.log10(m+1e-9):.0f} dB'
with ThreadPoolExecutor(8) as p: print('\n'.join(p.map(lade, K)))
