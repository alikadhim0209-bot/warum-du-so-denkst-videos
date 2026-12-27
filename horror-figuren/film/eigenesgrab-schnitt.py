"""Straffung nach Regel 56: aus den fertigen Bildern und Tonspuren des langen Films (126,5 s) wird die kurze Fassung.
KL=<klaenge> python3 film/eigenesgrab-schnitt.py <build mit plan, roh, schreck, herz> <bilder alt> <bilder neu fuer Anfang> <ziel>
Filmzeit = Zeit in film-eigenesgrab.js; jedes Stueck: erstes Bild, letztes Bild (einschliesslich)."""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import lade, filt, SR
import atem as AT
B, ALT, NEU, Z = sys.argv[1:5]; KL = os.environ['KL']; F = 30; U = SR//F
SZ = [q[0] for q in json.load(open(NEU + '/../szenen.json'))]; gasse = next(int(np.ceil(q*F - 1e-6)) for q in SZ if q > 33.2)
STUECK = [(65, 118),            # Aufmacher: dein Gesicht im Sarg
          (0, 62), (154, 926),  # Friedhof 2,1 s, Fahrt zum Sarg 2,9 s, dann unveraendert
          (937, 984), (gasse, 2641),   # Brief in die Tasche, 1 s kuerzer
          (2687, 3755)]         # Alle gehen weg, 1,5 s kuerzer; Schluss 1,3 s kuerzer
def neu(t):   # Filmzeit -> Zeit im fertigen Film (nur ab dem zweiten Stueck)
    n = STUECK[0][1] - STUECK[0][0] + 1
    for a, b in STUECK[1:]:
        if t*F < a: return n/F
        if t*F < b + 1: return (n + t*F - a)/F
        n += b - a + 1
    return n/F
if __name__ == '__main__':
    os.makedirs(Z + '/bilder', exist_ok=True); k = 0
    for f in os.listdir(Z + '/bilder'): os.unlink(f'{Z}/bilder/{f}')
    for a, b in STUECK:
        for i in range(a, b + 1): q = f'{NEU}/{i:05d}.jpg'; q = q if os.path.exists(q) else f'{ALT}/{i:05d}.jpg'; os.symlink(os.path.realpath(q), f'{Z}/bilder/{k:05d}.jpg'); k += 1
    N = k*U; x = {n: sf.read(f'{B}/{n}.wav')[0] for n in ('roh', 'schreck')}; o = {n: np.zeros((N, 2)) for n in x}; p = (STUECK[0][1] - STUECK[0][0] + 1)*U; H = int(.06*SR)
    for j, (a, b) in enumerate(STUECK[1:]):   # Stuecke mit kurzer Ueberblendung; vor der Naht blendet das naechste schon ein
        i0, i1 = a*U, (b + 1)*U; vor = min(H, i0) if j else 0
        for n in x:
            s = x[n][i0 - vor:i1].copy()
            if vor: s[:vor] *= np.sin(np.linspace(0, np.pi/2, vor))[:, None]; o[n][p - vor:p] *= np.cos(np.linspace(0, np.pi/2, vor))[:, None]
            m = min(len(s), N - p + vor); o[n][p - vor:p - vor + m] += s[:m]
        p += i1 - i0
    # Aufmacher: Herz, ein erschrockener Atemzug, Regen nur dumpf, wie beim Aufwachen
    n = (STUECK[0][1] - STUECK[0][0] + 1)*U; t = np.arange(n)/SR; rms = lambda y: y/np.sqrt((y**2).mean()); la = lambda q: lade(f'{KL}/{q}.ogg')
    y = rms(filt(la('herzschlag_handy'), 40, 9000))[int(.44*SR):][:n]*.075 + rms(filt(la('regen_fenster'), 90, 700))[2*SR:][:n]*.012 + rms(filt(la('drone_dunkel'), 34, 420))[:n]*.012*np.interp(t, [0, 1.8], [.6, 1.5])
    ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg'))
    for t0, (s, m), g in ((.06, ein[0], .10), (.62, aus[0], .075), (1.10, ein[1 % len(ein)], .085)): s = filt(s, 250, 5000)[:n - int(t0*SR)]; y[int(t0*SR):int(t0*SR) + len(s)] += s*g
    y *= np.interp(t, [0, .012, n/SR - .05, n/SR], [0, 1, 1, 0]); o['roh'][:n] += y[:, None]
    o['roh'][-int(.06*SR):] *= np.linspace(1, 0, int(.06*SR))[:, None]; o['schreck'][-int(.06*SR):] *= np.linspace(1, 0, int(.06*SR))[:, None]
    for q in o: sf.write(f'{Z}/{q}.wav', o[q], SR, subtype='FLOAT')
    P = json.load(open(B + '/plan.json'))
    for z in P['zeilen'].values():
        z['a'], z['b'] = neu(z['a']), neu(z['b'])
        for w in z.get('w') or []: w['a'], w['b'] = neu(w['a']), neu(w.get('b', w['a']))
    for u in P['unter']: u['a'], u['b'] = neu(u['a']), neu(u['b'])
    P['dauer'] = k/F; json.dump(P, open(Z + '/plan.json', 'w')); drin = lambda t: any(a <= t*F < b + 1 for a, b in STUECK[1:])
    json.dump(sorted([.14, 1.06] + [round(neu(t), 2) for t in json.load(open(B + '/herz.json')) if drin(t)]), open(Z + '/herz.json', 'w'))
    print(k, 'Bilder', k/F, 's; Naehte:', [round(neu(a/F), 2) for a, b in STUECK[1:]], 'Schreck:', [round(neu(t), 2) for t in (53.15, 92.37, 115.67)])
