"""Holt freie Oberflaechen (CC0) von Poly Haven nach web/cc0/flaechen/ (Auto, Waldstrasse, Bruecke). Aufruf: python3 bau/hol_mama_strasse.py
Quelle: https://polyhaven.com/a/<name>, Lizenz: https://polyhaven.com/license (CC0, keine Nennung noetig)"""
import json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/cc0/flaechen/')
FLAECHEN = 'asphalt_02 forest_floor pine_bark rusty_painted_metal rusty_metal_02 concrete_wall_005 brown_leather'.split()
def hol(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'film-werkzeug'}), timeout=90).read()
def flaeche(n):
    os.makedirs(Z, exist_ok=True); q = json.loads(hol('https://api.polyhaven.com/files/' + n))
    for a, b in (('Diffuse', 'farbe'), ('nor_gl', 'normal'), ('arm', 'arm')):
        p = f'{Z}{n}_{b}.jpg'
        if not os.path.exists(p): open(p, 'wb').write(hol(q[a]['1k']['jpg']['url']))
with ThreadPoolExecutor(7) as ex:
    for f, n in [(ex.submit(flaeche, n), n) for n in FLAECHEN]:
        try: f.result()
        except Exception as e: print('FEHLER', n, repr(e))
