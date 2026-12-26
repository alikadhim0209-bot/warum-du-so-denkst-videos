"""Background music, only from ElevenLabs (Ali's rule of 26 Dec 2026: no computed tones, no other source).
Files: audio/musik/<mood>_<n>.mp3, seamless 30 s loops. bed(mood, seconds, sr) -> stereo float array.
No file for a mood = no music, only room sound and effects. Ask the main session for a missing mood, never synthesise one."""
import glob, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
def bed(mood, secs, sr=48000, seed=1):
    n = int(secs*sr); F = sorted(glob.glob(f'{HERE}/audio/musik/{mood}_*.mp3'))
    if not F: print('Musik fehlt, nur Raumklang:', mood); return np.zeros((n, 2))
    f = F[seed//2 % len(F)]; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).astype(float)
    a = a[:int(round(len(a)/sr))*sr]; x = np.tile(a, (n//len(a)+1, 1))[:n]; k = min(n, int(.4*sr)); x[:k] *= np.linspace(0, 1, k)[:, None]
    print('Musik:', os.path.basename(f)); return x*min(.137/(np.sqrt((x**2).mean())+1e-9), .95/(np.abs(x).max()+1e-9))
