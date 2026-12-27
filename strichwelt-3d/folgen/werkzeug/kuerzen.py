"""Fertige Filme straffen, ohne neu zu sprechen: ganze Saetze fallen weg, die Mischung wird aus Stimme und Einzelklaengen neu gebaut (kein Sprung in der Musik).
Aufruf: python3 werkzeug/kuerzen.py FILM [ton|bild]      FILM = Schluessel in FILME unten
Alle Zahlen sind Bildnummern (30/s) der ungekuerzten Fassung.
  ton   [von, bis)   faellt weg, in den Sprechpausen geschnitten
  bild  Reihenfolge der Bilder: (ordner, von, bis); ordner '' = fertige Bilder der Folge, sonst arbeit/uebergang/<ordner> (neu gerechnete Uebergaenge, siehe werkzeug/uebergang.sh)
  weich an diesen Stellen der Bildliste 7 Bilder ueberblenden"""
import json, os, re, subprocess, sys, tempfile, numpy as np, soundfile as sf
from PIL import Image
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FR_TON = [(1414, 1802), (3256, 3454), (3956, 4134), (4415, 4813), (5162, 5227)]
fr = lambda a, b: [('', 0, 1404), (a, 1404, 1428), ('', 1816, 3245), (b, 3245, 3269), ('', 3467, 3963), ('', 4141, 4421), ('', 4819, 5162), ('', 5227, 5958)]
FILME = {
    # ohne "Und du kennst das. Dein Handy war auch gut ..." (Handlung blieb stehen)
    'neid': dict(folge='neid', ton=[(647, 782)], ende=1997, bild=[('', 0, 640), ('neid', 640, 659), ('', 794, 1997)]),
    # ohne "Und schon glaubst du, du stehst falsch."
    'spur': dict(folge='spur', ton=[(828, 901)], ende=1991, bild=[('', 0, 832), ('', 905, 1991)]),
    # ohne die duennen Stuecke im Wind (derselbe Witz wie der eine Kruemel danach)
    'kuchen': dict(folge='kuchen', ton=[(792, 883)], ende=2102, bild=[('', 0, 784), ('kuchen', 784, 802), ('', 893, 2102)]),
    # zusaetzlich zur Fassung vom 27.12.: ohne die Erklaerung der ersten Studie und ohne "Ein Forscher aus Kansas fragte Leute ..."
    'freund_kurz': dict(folge='freund', ton=FR_TON, ende=5958, bild=fr('fq1', 'fq2'), weich=[7], endbilder='eq', rate='4400k'),
    'freund_kurz_hoch': dict(folge='freund', ton=FR_TON, ende=5958, bild=fr('fh1', 'fh2'), weich=[7], endbilder='eh', quelle='freund_hoch', rate='4400k'),
}
name = sys.argv[1]; F = FILME[name]; f = F['folge']; was = sys.argv[2:] or ['ton', 'bild']; W = f'{Z}/arbeit/kurz_{f}'; os.makedirs(f'{W}/src', exist_ok=True); os.makedirs(f'{W}/ton', exist_ok=True)
ST = [(a / 30, b / 30) for a, b in F['ton']]; ENDE = F['ende'] / 30; N = F['ende'] - sum(b - a for a, b in F['ton'])
neu = lambda t: t - sum(min(max(t - a, 0), b - a) for a, b in ST)  # alte -> neue Zeit, im Schnitt festgehalten
im = lambda t: next(((a, b) for a, b in ST if a <= t < b), None)
if 'ton' in was:
    sys.path.insert(0, f'{Z}/ton'); from mischen import wann, BETTEN
    q = f'{Z}/stand/{f}'; zeit = json.load(open(f'{q}/src/{f}.zeit.json')); L = json.load(open(f'{q}/src/{f}.ton.json')); L = L if isinstance(L, list) else L['klaenge']
    v, r = sf.read(f'{q}/ton/{f}.de.stimme.flac'); v = v if v.ndim == 1 else v.mean(1); fl = int(.01 * r); T = [0, *[x for s in ST for x in s], ENDE]; aus = np.zeros(int(round(N / 30 * r))); pos = 0
    for i in range(0, len(T), 2):
        a, b = round(T[i] * r), min(len(v), round(T[i + 1] * r)); x = v[a:b].copy(); x[:fl] *= np.linspace(0, 1, fl) if i else 1; x[-fl:] *= np.linspace(1, 0, fl); x = x[:len(aus) - pos]; aus[pos:pos + len(x)] += x; pos += round(T[i + 1] * r) - round(T[i] * r)
    sf.write(f'{W}/ton/{f}.de.stimme.wav', aus, r, subtype='PCM_24'); K = []; weg = 0
    for i, E in enumerate([E for E in L if 'name' in E]):  # seed: dieselbe Aufnahme wie im ganzen Film
        E = dict({'seed': i}, **E); t = wann(E, zeit['woerter']); bett = 'bis' in E or ('von' in E and 't' not in E) or (E['name'] in BETTEN and 'dauer' not in E); [E.pop(k, None) for k in ('wort', 'nr', 'ende', 'versatz', 't', 'von')]
        if bett:
            b = E.get('bis'); b = ENDE if b in (None, 'ende') else min(ENDE, float(b)); a, b = neu(t), neu(b)
            if b - a < .25: weg += 1; continue
            E.update(von=round(a, 3), bis='ende' if b >= N / 30 - .02 else round(b, 3))
        else:
            c = im(t)
            if c and c[1] - t > .3 or t >= ENDE - .1: weg += 1; continue
            t2 = neu(c[1]) - (c[1] - t) if c else neu(t)
            if c and any(k['name'] == E['name'] and abs(k.get('t', -9) - t2) < .35 for k in K): weg += 1; continue
            s = next((a for a, b in ST if t < a < t + E.get('dauer', 0)), None)
            if s is not None and s - t > .15: E['dauer'] = round(s - t + .1, 3); E.setdefault('aus', .12)  # laeuft nicht in die naechste Szene
            E['t'] = round(max(0, t2), 3)
        K.append(E)
    D = N / 30; json.dump(K, open(f'{W}/src/{f}.ton.json', 'w'), ensure_ascii=False); json.dump({'dauer': D, 'anker': [[0, 0], [D, D]]}, open(f'{W}/src/{f}.de.json', 'w'))
    um = lambda S: [dict(s, t=round(neu(s['t']), 3), e=round(neu(s['e']), 3)) for s in S if not im((s['t'] + s['e']) / 2)]
    json.dump({'dauer': D, 'woerter': um(zeit['woerter']), 'saetze': um(zeit['saetze'])}, open(f'{W}/src/{f}.zeit.json', 'w'), ensure_ascii=False); print(f'{len(K)} Klaenge, {weg} weg, {D:.2f} s')
    for n in ('mischen.py', 'geraeusche.py', 'sammlung.py', 'sounds'):
        z = f'{W}/ton/{n}'
        if not os.path.lexists(z): os.symlink(f'{Z}/ton/{n}', z)
    c = f"import sys;sys.path.insert(0,'{Z}/ton');import mischen;mischen.HIER='{W}/ton';sys.argv=['m','{f}','--sprache','de','--ziel','{W}/mix.wav','--bild'];exec(open('{Z}/ton/mischen.py').read().replace(\"HIER = os.path.dirname(os.path.abspath(__file__))\",\"HIER = '{W}/ton'\"),{{'__name__':'__main__','__file__':'{Z}/ton/mischen.py'}})"
    subprocess.run([sys.executable, '-c', c], check=True, cwd=f'{W}/ton')
if 'bild' in was:
    B = f"{Z}/arbeit/{F.get('quelle', f + '.de_fertig')}/bilder"; U = f'{Z}/arbeit/uebergang'
    def datei(o, n):
        if o: return f'{U}/{o}/f_{n:05d}.jpg'
        e = f"{U}/{F.get('endbilder')}/f_{n:05d}.jpg"; return e if F.get('endbilder') and n >= 5920 else f'{B}/f_{n:05d}.jpg'
    P = [[(o, n)] for o, a, b in F['bild'] for n in range(a, b)]; assert len(P) == N, (len(P), N); k = 0
    for i, (o, a, b) in enumerate(F['bild']):
        if i in F.get('weich', []):  # 4 Bilder davor bis 2 danach
            va = F['bild'][i - 1][2]
            for d in range(7): P[k - 4 + d] = [('', va - 4 + d), ('', a - 4 + d), (d + 1) / 8]
        k += b - a
    with tempfile.TemporaryDirectory(dir=f'{Z}/arbeit') as o:
        for k, p in enumerate(P):
            z = f'{o}/k_{k:05d}.jpg'
            if len(p) == 1: q = datei(*p[0]); assert os.path.getsize(q); os.symlink(q, z)
            else: Image.blend(*[Image.open(datei(*x)).convert('RGB') for x in p[:2]], p[2]).save(z, quality=95)
        ein = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{o}/k_%05d.jpg']; c = ['-c:v', 'libx264', '-preset', 'medium', '-pix_fmt', 'yuv420p']; R = F.get('rate')
        c += ['-b:v', R, '-maxrate', '7M', '-bufsize', '14M', '-passlogfile', f'{o}/log'] if R else ['-crf', '17', '-maxrate', '10M', '-bufsize', '20M']
        if R: subprocess.run(ein + c + ['-pass', '1', '-an', '-f', 'null', '-'], check=True)
        subprocess.run(ein + ['-i', f'{W}/mix.wav', '-map', '0:v', '-map', '1:a'] + c + (['-pass', '2'] if R else []) + ['-af', f'afade=t=out:st={N / 30 - .3}:d=0.3,aresample=192000,alimiter=limit=0.74:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', f'{Z}/filme/{name}.de.mp4'], check=True)
    print(name, N, 'Bilder', N / 30, 's')
