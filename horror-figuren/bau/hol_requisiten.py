"""Holt freie Gegenstaende und Oberflaechen (CC0) von Poly Haven nach web/cc0/. Aufruf: python3 bau/hol_requisiten.py
Quelle: https://polyhaven.com/a/<name>, Lizenz: https://polyhaven.com/license (CC0, keine Nennung noetig)"""
import json, os, urllib.request, sys
from concurrent.futures import ThreadPoolExecutor
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/cc0/')
DINGE = 'wooden_table_02 painted_wooden_chair_02 vintage_radio_transceiver Lantern_01 power_box_01 painted_wooden_cabinet_02 hanging_industrial_lamp pot_enamel_01 wooden_crate_01 wooden_bucket_02 binoculars hanging_picture_frame_01 old_bed_frame rubber_boots life_jacket industrial_caged_sconce modular_wooden_pier seadogs_compass painted_wooden_shelves lifebuoy'.split()
FLAECHEN = 'worn_plaster_wall whitewashed_brick old_wooden_floor_02 weathered_planks rough_pine_door green_metal_rust rusty_metal_02 brown_leather rough_linen wood_table_worn plastered_stone_wall blue_painted_planks metal_plate knitted_fleece'.split()
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'film-werkzeug'}), timeout=60))
def lade(u, p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p), exist_ok=True)
    for k in range(5):
        try: d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'film-werkzeug'}), timeout=90).read(); open(p, 'wb').write(d); return
        except Exception as e: f = e
    print('FEHLER', u, f)
def ding(n):
    q = j('https://api.polyhaven.com/files/' + n)['gltf']['1k']['gltf']; lade(q['url'], f'{Z}{n}/{n}.gltf'); [lade(x['url'], f'{Z}{n}/{k}') for k, x in q['include'].items()]
def flaeche(n):
    q = j('https://api.polyhaven.com/files/' + n)
    for a, b in (('Diffuse', 'farbe'), ('nor_gl', 'normal'), ('arm', 'arm')): lade(q[a]['1k']['jpg']['url'], f'{Z}flaechen/{n}_{b}.jpg')
with ThreadPoolExecutor(10) as ex:
    for f, n in [(ex.submit(ding, n), n) for n in DINGE] + [(ex.submit(flaeche, n), n) for n in FLAECHEN]:
        try: f.result()
        except Exception as e: print('FEHLER', n, repr(e))
