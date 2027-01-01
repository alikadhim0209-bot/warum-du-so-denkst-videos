"""Notbehelf, wenn der kostenlose Platzhalter-Sprecher (edge-tts) im Netz gesperrt ist: espeak-ng (apt-get install espeak-ng) spricht den Text,
Wortzeiten werden je Satz nach Lautlaenge verteilt. NUR zum Bauen und Takten, nie fuer einen fertigen Film. Aufruf wie stimme.py; [--ziel 66] = Gesamtlaenge in Sekunden."""
import asyncio, io, json, re, subprocess, sys
import soundfile as sf, stimme as S
from scipy.signal import resample_poly
F = [1.0]
def roh(text, stimme='de+m3', s=185):
    b = subprocess.run(['espeak-ng', '-v', stimme, '-s', str(int(s)), '-p', '45', '--stdout', text.replace('„', '').replace('“', '')], capture_output=True).stdout
    b = b[:4] + (len(b) - 8).to_bytes(4, 'little') + b[8:40] + (len(b) - 44).to_bytes(4, 'little') + b[44:]
    x, sr = sf.read(io.BytesIO(b)); return resample_poly(x, 320, 147) if sr == 22050 else x
async def _sprich(text, J):
    x = roh(text, s=185 * F[0]); T = [w for w in text.split() if re.sub(r'\W', '', w)]; D = len(x) / S.SR - .12
    g = [len(re.sub(r'\W', '', w)) + 1.6 for w in T]; p = [(3.2 if w[-1] in '.!?:“' else 1.8 if w[-1] in ',' else 0) for w in T]; p[-1] = 0; k = D / (sum(g) + sum(p)); t = .03; W = []
    for w, a, b in zip(T, g, p): W.append([t, t + a * k, re.sub(r'[^\wäöüÄÖÜß-]', '', w)]); t += (a + b) * k
    return x, W
if __name__ == '__main__':
    J = json.load(open(sys.argv[1])); ziel = float(sys.argv[sys.argv.index('--ziel') + 1]) if '--ziel' in sys.argv else 66
    n = len(J['saetze']); netto = ziel - .2 * n - J.get('nachlauf', .45)
    for _ in range(4): F[0] *= sum(len(roh(s['text'], s=185 * F[0])) / S.SR for s in J['saetze']) / netto
    import glob, os; [os.remove(f) for f in glob.glob('tmp_*.npz')]
    S._sprich = _sprich; asyncio.run(S.los(sys.argv[1]))
