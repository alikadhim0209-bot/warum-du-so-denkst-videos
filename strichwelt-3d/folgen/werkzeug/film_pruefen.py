"""film_pruefen.py ORDNER ZEIT.json : leere Bilder, Standbilder und Einzelbild-Aussetzer (Bild n weicht stark ab, n-1 und n+1 gleichen sich)"""
import sys, glob, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
F = sorted(glob.glob(sys.argv[1] + '/f_*.jpg'))
def lade(p): i = Image.open(p); i.draft('RGB', (270, 480)); return np.asarray(i.convert('RGB').resize((90, 160), Image.BILINEAR), np.float32)
with ThreadPoolExecutor(4) as ex: A = np.stack(list(ex.map(lade, F)))
d = np.abs(A[1:] - A[:-1]).mean((1, 2, 3)); d2 = np.abs(A[2:] - A[:-2]).mean((1, 2, 3)); st = A.std((1, 2, 3))
print(len(F), 'Bilder; leer:', [i for i in range(len(F)) if st[i] < 12])
s = 0; steh = []
for i, x in enumerate(np.append(d, 99)):
    if x > .12:
        if i - s >= 6: steh.append((s, i))
        s = i + 1
print('Standbild-Strecken (>=6 Bilder):', [(a, b, round(a / 30, 2)) for a, b in steh])
print('Aussetzer:', [(i + 1, round((i + 1) / 30, 2), round(float(min(d[i], d[i + 1])), 1), round(float(d2[i]), 1)) for i in range(len(d2)) if min(d[i], d[i + 1]) > 6 and d2[i] < .5 * min(d[i], d[i + 1])])
sch = [i + 1 for i in range(len(d)) if d[i] > 25]; print('Schnitte/grosse Spruenge:', [(i, round(i / 30, 2), round(float(d[i - 1]), 0)) for i in sch])
print('mittlere Bewegung je Sekunde:', [round(float(d[i:i + 30].mean()), 1) for i in range(0, len(d), 30)])
print('Aussetzer und grosse Spruenge sind Hinweise: Bild davor und danach ansehen. Ein Knall, ein Kameraruettler oder eine schnelle Fahrt sind in Ordnung.')
