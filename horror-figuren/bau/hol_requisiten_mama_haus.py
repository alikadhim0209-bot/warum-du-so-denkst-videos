"""Holt freie Gegenstaende und Oberflaechen (CC0) von Poly Haven nach web/cc0/. Aufruf: python3 bau/hol_requisiten_mama_haus.py
Quelle: https://polyhaven.com/a/<name>, Lizenz: https://polyhaven.com/license (CC0, keine Nennung noetig)"""
import json, os, urllib.request, sys
from concurrent.futures import ThreadPoolExecutor
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/cc0/')
DINGE = 'ClassicNightstand_01 SchoolChair_01 alarm_clock_01 dirty_football rubber_duck_toy gamepad wall_clock hanging_picture_frame_01 hanging_picture_frame_02 jug_01 wooden_cutting_board food_apple_01 potted_plant_04 vintage_electric_kettle modern_ceiling_lamp_01 dining_chair_02 wooden_bowl_01 desk_lamp_arm_01 shrub_02 metal_trash_can planter_box_01 street_lamp_01 garden_gnome garden_hose_wall_mounted_01 covered_car cardboard_box_01'.split()
FLAECHEN = 'laminate_floor_02 wooden_floor_02 white_plaster_02 asphalt_02 leafy_grass grey_roof_tiles concrete_pavement denim_fabric cotton_jersey brick_wall_04 wood_planks'.split()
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
