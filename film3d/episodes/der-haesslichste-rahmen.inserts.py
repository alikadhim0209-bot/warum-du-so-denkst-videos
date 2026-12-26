"""Own close-ups of this film. From film3d/:  python3 episodes/der-haesslichste-rahmen.inserts.py [s2 s9 ..] [w=720] [spp=28] [out=dir]"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_gfx as G, props_regie as Q, props_insert as I, props_dinge as D, props_rahmen as K, inserts
from props import MB, pbr, lay, graphic, rx, ry, rz
SL = 'der-haesslichste-rahmen'
def putz(S, farbe):
    o = bpy.data.objects['wand']; o.data.materials.clear(); o.data.materials.append(pbr('wandputz'+farbe, farbe, .85, bump=.35, bscale=260, var=.05, vscale=5))
def matte(S): b = MB(1); b.box((0, .0, .0011), (.62, .46, .0022), pbr('filz', '#40584f', .95, bump=.8, bscale=1500, var=.12), rot=rz(-2), bevel=.001); b.obj('matte', S.col)
def wand(S, wer, breite=.47):
    S.exp += .12; putz(S, '#e4d9c6' if wer == 'ruth' else '#3c5a68'); o = K.rahmen_krumm(wer, schief=3.2 if wer == 'ruth' else 4.5); o.location = (0, -.001, 0); bpy.context.view_layer.update(); Q.kam(S, (.0, -.02, -.035), breite, 3, -7, 70, .05)
def s1(S, d): wand(S, 'ruth')
def s22(S, d): wand(S, 'viktor')
def s2(S, d):
    """the open corner at the short slat"""
    S.exp += .12; putz(S, '#e4d9c6'); o = K.rahmen_krumm('ruth'); o.location = (0, -.001, 0); bpy.context.view_layer.update(); Q.kam(S, (.135, -.02, -.195), .155, 8, -24, 85, .10)
def schoen(S, geld):
    S.exp += .1; matte(S); o = p.make('bilderrahmen', img=G.foto_datei('platz'), w=.20, h=.27, holz='eiche', steht=False); lay(o, 0, .02, .0023, yaw=-7)
    if geld: b = MB(1); D.scheine(b, 50, (.035, -.075, .0238), rz(16) @ rx(-90), 2); b.obj('schein', S.col)
    Q.kam(S, (0, .012, .01), .30, 58, 0, 85, .10)
def s5(S, d): schoen(S, 0)
def s7(S, d): schoen(S, 1)
def s14(S, d):
    """face down on the table, the note on the back"""
    S.exp += .1; o = K.rahmen_krumm('ruth', schief=0); o.matrix_world = Matrix.Rotation(math.radians(183), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X'); bpy.context.view_layer.update(); o.location = (0, .04, .0003-p.bounds(o)[:, 2].min()); bpy.context.view_layer.update()
    Q.kam(S, (0, .035, .02), .43, 68, 0, 85, .06)
def zettel(S, t, x, y, yaw, w=.085):
    img = graphic('brief', text=t, handschrift=True, format='karte', font='hand7', size=330, seed=len(t), farbe=(30, 32, 40)); Q.blatt(S, img, w, {}, yaw=yaw, deko=False, kamera=False, x=x, y=y, curl=.001, wave=.0006)
def s17(S, d):
    S.exp += .1; o = K.kranich(.075); o.location = (.0, .105, .0002); o.rotation_euler = (0, 0, math.radians(d.get('yaw', 60))); zettel(S, 'Fremde', -.062, -.005, 4); zettel(S, 'Selbst\ngefaltet', .058, -.005, -4)
    for x, n in ((-.062, 1), (.058, 5)):
        b = MB(1); [D.muenze(b, 50, (x+(.0012*((i*7) % 3-1)), -.075, .0012+.0024*i), rz(i*50), i+1) for i in range(n)]; b.obj('muenzen', S.col)
    Q.kam(S, (0, .018, .015), .265, 33, 0, 85, .06)
EIGEN = dict(s1=s1, s2=s2, s5=s5, s7=s7, s14=s14, s17=s17, s22=s22)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for k, f in EIGEN.items(): Q.R[f'{SL}/{k}'] = f
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time()
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
