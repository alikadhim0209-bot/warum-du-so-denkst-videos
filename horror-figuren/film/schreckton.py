"""Schreckmomente: extrem laut und gruselig, davor Stille (feste Regel des Nutzers, 26.12.).
Im Tonskript:   from schreckton import schlag, stille, misch
  sch = np.zeros((N, 2)); schlag(sch, t, [k('schreck_schlag_1'), k('schrei_verzerrt_1'), k('geigen_reissen_1'), k('knochen_brechen_1')])   # mindestens drei Klaenge, jeder Anschlag genau auf t
  stille(mus, t, 1.2); stille(at, t, 1.2)      # Musik und Raum vor dem Schlag weg (Atem oder Knarren leise darueberlegen)
  sf.write(B + '/roh.wav', stimmen_musik_geraeusche, SR); sf.write(B + '/schreck.wav', sch, SR)
Mischen:        python3 film/schreckton.py misch <roh.wav> <schreck.wav> <mix.wav>
  Erst wird alles ohne Schreck auf -17 LUFS gebracht, dann kommt der Schreck dazu. So kann das Angleichen ihn nicht leise druecken.
Pruefen:        python3 film/schreckton.py pruefe <fertiges video> <t1> <t2> ...     (Zeiten aller Schreckmomente, der letzte ist der Schluss; fruehere Schrecks zaehlen nicht als 'davor')"""
import os, re, subprocess, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import anschlag, filt, SR
def schlag(ziel, t, klaenge, laut=None, breit=.25):
    """Alle Klaenge uebereinander, der erste ist der tiefe (laut=[..] je Klang aendert die Kraft), Anschlag genau auf t"""
    assert len(klaenge) >= 3, 'mindestens drei Klaenge uebereinander'
    for q, x in enumerate(klaenge):
        x = np.asarray(x, float); x = x.mean(1) if x.ndim > 1 else x; x = x[max(0, int((anschlag(x) - .012)*SR)):].copy(); x[:480] *= np.linspace(0, 1, 480); h = np.sqrt(np.convolve(x**2, np.ones(9600)/9600, 'same')); x = x/h.max()*.2*(laut[q] if laut else .8 if q == 0 else 1)
        i = int(round((t - anschlag(x))*SR)); v = max(0, -i); i = max(0, i); x = x[v:v + max(0, len(ziel) - i)]; p = 0 if q == 0 else breit*(-1)**q
        for c, g in ((0, np.sqrt((1 - p)/2)*1.414), (1, np.sqrt((1 + p)/2)*1.414)): ziel[i:i + len(x), c] += x*g
def stille(z, t, dauer=1.2, blende=.25, rest=0., danach=.0):
    """Spur in den letzten <dauer> Sekunden vor t auf <rest> herunterblenden"""
    n = len(z); T = np.arange(n)/SR; g = np.interp(T, [t - dauer - blende, t - dauer, t + danach, t + danach + .02], [1, rest, rest, 1]); z *= g[:, None]
def lies(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def lufs(f, af=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', af + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
    return float(re.search(r'I:\s+(-?[\d.]+|-inf)', r)[1]), float(re.search(r'Peak:\s+(-?[\d.]+|-inf)', r)[1])
def moment(x):
    """Lautheit je 10 ms, Fenster 200 ms (K-Bewertung angenaehert)"""
    from scipy.signal import bilinear, lfilter
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; b2, a2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
    y = lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0); p = (y**2).sum(1); m = len(p)//480; p = p[:m*480].reshape(m, 480).mean(1); return -.691 + 10*np.log10(np.convolve(p, np.ones(20)/20, 'same') + 1e-9)
def misch(roh, schreck, aus):
    import soundfile as sf
    K = 'acompressor=threshold=-18dB:ratio=2:attack=12:release=200,'; I, _ = lufs(roh, K); tmp = aus + '.tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', roh, '-af', f'{K}volume={-17 - I:.2f}dB', '-ar', str(SR), '-c:a', 'pcm_f32le', tmp], check=True)
    a = lies(tmp); s = lies(schreck); n = max(len(a), len(s)); a = np.pad(a, ((0, n - len(a)), (0, 0))); s = np.pad(s, ((0, n - len(s)), (0, 0)))
    s *= 10**((-2.5 - moment(s).max())/20)   # staerkster Schlag, der Begrenzer nimmt nur die Spitzen
    sf.write(tmp, a + s, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'lowpass=f=16500,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false', '-ar', str(SR), aus], check=True); os.remove(tmp); print('fertig: %.1f LUFS, Spitze %.1f dB' % lufs(aus))
def pruefe(f, zeiten):
    x = lies(f); L0 = moment(x); H0 = moment(np.stack([filt(x[:, c], 500) for c in (0, 1)], 1)); schlecht = 0; staerke = []
    for t in zeiten:
        L, H = L0.copy(), H0.copy()
        for q in zeiten:   # ein frueherer Schreck kurz davor zaehlt nicht als 'davor'
            if q < t - .3: L[max(0, int(q*100) - 10):int(min(q + 2, t - .3)*100)] = H[max(0, int(q*100) - 10):int(min(q + 2, t - .3)*100)] = -70
        i = int(t*100); nah = slice(max(0, i - 10), i + 100); vor = slice(max(0, i - 1000), max(1, i - 15))
        a, v = L[nah].max(), L[vor].max(); ah, vh = H[nah].max(), H[vor].max(); norm = np.percentile(L[vor], 80); r = L0[max(0, i - 260):max(1, i - 12)] < norm - 12; best = lauf = 0
        for q in r: lauf = lauf + 1 if q else 0; best = max(best, lauf)
        F = []
        if a - v < 5: F.append('Schlag zu leise gegen vorher (mindestens 5 dB)')
        if ah - vh < 5: F.append('auf dem Handy zu leise, mittlere und hohe Toene fehlen')
        if best < 40: F.append('davor nicht still genug')
        staerke.append(a); schlecht += bool(F); print(f'{t:7.2f} s  Schlag {a:6.1f}  lautestes davor {v:6.1f}  ({a - v:+.1f}, Handy {ah - vh:+.1f})  Stille davor {best/100 + .2:.1f} s   ' + ('; '.join(F) or 'gut'))
    if len(staerke) > 1 and staerke[-1] < max(staerke) - .3: print('Der letzte Schreck ist nicht der staerkste'); schlecht += 1
    I, P = lufs(f); print(f'gesamt {I:.1f} LUFS, Spitze {P:.1f} dB');
    if P > -1: print('uebersteuert'); schlecht += 1
    print('bestanden' if not schlecht else f'{schlecht} FEHLER'); return schlecht
if __name__ == '__main__':
    if sys.argv[1] == 'misch': misch(*sys.argv[2:5])
    else: sys.exit(1 if pruefe(sys.argv[2], [float(q) for q in sys.argv[3:]]) else 0)
