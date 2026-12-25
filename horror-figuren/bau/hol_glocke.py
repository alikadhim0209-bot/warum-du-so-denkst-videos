"""Holt freie Gegenstaende und Oberflaechen (CC0) von Poly Haven nach web/cc0/ fuer "Grab zwoelf". python3 bau/hol_glocke.py
Quelle: https://polyhaven.com/a/<name>, Lizenz: https://polyhaven.com/license (CC0, keine Nennung noetig)"""
import json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/cc0/')
DINGE = 'rusted_spade_01 vintage_flashlight small_plastic_torch root_cluster_01 Lantern_01 moss_01 grass_medium_01 gothic_statue vintage_telephone_wall_clock pull_chain_light_socket'.split()
FLAECHEN = 'brown_mud_leaves_01 forest_leaves_03 leafy_grass excavated_soil_wall gravel_ground_01 granite_wall rock_pitted_mossy dark_wood rough_linen rusty_metal_02 worn_plaster_wall old_wooden_floor_02 bark_brown_02'.split()
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'film-werkzeug'}), timeout=60))
def lade(u, p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p), exist_ok=True); f = None
    for k in range(4):
        try: d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'film-werkzeug'}), timeout=60).read(); open(p, 'wb').write(d); return
        except Exception as e: f = e
    print('FEHLER', u, f)
def ding(n):
    q = j('https://api.polyhaven.com/files/' + n)['gltf']['1k']['gltf']; lade(q['url'], f'{Z}{n}/{n}.gltf'); [lade(x['url'], f'{Z}{n}/{k}') for k, x in q['include'].items()]
def flaeche(n):
    q = j('https://api.polyhaven.com/files/' + n)
    for a, b in (('Diffuse', 'farbe'), ('nor_gl', 'normal')): lade(q[a]['1k']['jpg']['url'], f'{Z}flaechen/{n}_{b}.jpg')
if __name__ == '__main__':
    with ThreadPoolExecutor(12) as ex:
        for f, n in [(ex.submit(ding, n), n) for n in DINGE] + [(ex.submit(flaeche, n), n) for n in FLAECHEN]:
            try: f.result()
            except Exception as e: print('FEHLER', n, repr(e))
