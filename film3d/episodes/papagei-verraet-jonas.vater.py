"""The father's photo for papagei-verraet-jonas s5: a small film shot of its own (viktor on the bench in the old town), one frame, put into a frame with a black ribbon.
python3 episodes/papagei-verraet-jonas.vater.py foto | rahmen [w=720 spp=40 out=..]"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, edit, cv2, bpy, numpy as np; from mathutils import Vector
SL = 'papagei-verraet-jonas'; BILD = f'{R}/episodes/{SL}.vater.jpg'
s = dict(id='v1', type='actor', lines=[], pause=1., set='altstadt', variant='tag', focus='viktor', size='nah', angle='front', height='augen', move='ruhig', rand=1.03, hell=1.5, grade=[1.45, .06], actors=[dict(key='viktor', outfit='drinnen', mark='bank', pose='sitzt', emotion='freundlich', staerke=1., look='kamera')])
E = dict(slug='papagei-vater', lines=[], L={}, shots=[s], T=dict(lines={}, shots=dict(v1=[0., 1.]), dur=1.))
def foto():
    film.plates(E, None); film.actors(E, None, res=720, spp=16, fr=[12]); im = next(edit.shot_frames(E, s)); im = (255*(im/255.)**(1/1.55)).astype('u1'); cv2.imwrite(BILD, cv2.resize(im, (900, 1600), interpolation=cv2.INTER_AREA)[120:1300], [1, 93]); print('OK foto')
def rahmen(w=720, spp=40, out=None):
    import common, props as p, props_insert as I; S = I.Stage.__new__(I.Stage); common.reset(); p._mc.clear(); S.wandfarbe = '#c9bda6'; S.z = 1.; S.hand = None; S.o = dict(winkel=None, dreh=0., unsch=None); I.Stage.__init__(S, 'abend', 'nuss', None)
    o = p.make('bilderrahmen', img=BILD); p.lay(o, 0, .03, flat=False, yaw=-9, lift=-9)
    # black ribbon across the lower left corner of the frame
    b = p.MB(2); m = p.pbr('trauerband', '#0c0c0e', .42, sheen=.4) if 'sheen' in p.pbr.__code__.co_varnames else p.pbr('trauerband', '#0c0c0e', .42); W, H = .188, .238; a, c = np.array((W/2+.0015, -.0115, -H/2+.075)), np.array((W/2-.075, -.0115, -H/2-.0015)); d = (c-a)/np.linalg.norm(c-a); n = np.cross(d, (0, 1, 0)); u = np.linspace(-.007, .007, 5); t = np.linspace(0, 1, 40)
    P = np.stack([a+(c-a)*q+n*k+np.array((0, -.0006*math.sin(q*9), 0)) for q in t for k in u]).reshape(40, 5, 3); b.grid(P, m, None, True)
    for e, q in ((a, -d), (c, d)): b.grid(np.stack([e+n*k+np.array((0, y, 0))+q*.0008 for y in (0, .006, .0125, .0215) for k in u]).reshape(4, 5, 3), m, None, True)
    r = b.obj('band', p._col()); r.matrix_world = o.matrix_world @ __import__('mathutils').Matrix.Translation(Vector(o['mitte']))
    p.lay(p.make('pflanze'), -.19, .20, flat=False); S.exp += 2.45; S.cam((0, .02, .118), .235, 9, 0., 85, .16); out = out or f'{R}/inserts/{SL}/s5.jpg'; os.makedirs(os.path.dirname(out), exist_ok=True); t = out+'.png'; I._render(t, w, w*16//9, spp, S.exp); cv2.imwrite(out, cv2.imread(t), [1, 93]); os.remove(t); print('OK rahmen')
if __name__ == '__main__': O = dict(a.split('=') for a in sys.argv[2:]); foto() if sys.argv[1] == 'foto' else rahmen(int(O.get('w', 720)), int(O.get('spp', 40)), O.get('out'))
