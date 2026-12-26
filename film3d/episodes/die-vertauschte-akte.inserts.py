"""Close-ups of this film, own directions: python3 episodes/die-vertauschte-akte.inserts.py [s1 s2 ..] [spp=24] [w=720] [out=dir]"""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.dirname(H); sys.path[:0] = [F, F+'/lib']
import inserts as N, props_regie as P
from props_regie import *
SL = 'die-vertauschte-akte'; I_ = lambda *a: P.rez(*[SL+'/'+q for q in a])
def schild(t, w, h):
    from PIL import ImageDraw; f = f"{G.R}/cache/gfx/akte_schild_{t.replace(' ', '_')}_{w}.png"; im = G.paper(w, h, (251, 250, 245), 3, .6); d = ImageDraw.Draw(im); q = 40
    while d.textlength(t, font=G.F('kalam', q+8)) < w*.82 and q < h*.86: q += 8
    d.text((w/2, h*.52), t, font=G.F('kalam', q), fill=(24, 40, 104), anchor='mm'); im.save(f); return f
def mappe(S, name, yaw=-3, y=0., offen=True, x=0.):
    """manila folder, lying: back leaf with name tab, front leaf turned to the left when open"""
    b = MB(1); T = rz(yaw); m = p.pbr('mappe', '#d9b779', .75, bump=.25, bscale=700, var=.10); w, h = .235, .315; O = np.array((x, y, 0)); box = lambda c, s: b.box(O+T @ np.array(c), s, m, rot=T, bevel=.0004)
    box((0, 0, .0010), (w, h, .0016)); box((.062, h/2+.009, .0010), (.085, .022, .0016))
    if offen: box((-w-.004, 0, .0010), (w, h, .0016))
    else: box((0, -.004, .0060), (w, h-.008, .0016)); box((0, 0, .0034), (w-.02, h-.02, .0030))
    if name: p.plane_img(b, .074, .0185, .002, p.imgmat(schild(name, 1200, 300), 'karte'), O+T @ np.array((.062, h/2+.009, .0024)), T @ rx(-90))
    if name and not offen: p.plane_img(b, .125, .052, .002, p.imgmat(schild(name, 1250, 520), 'karte'), O+T @ np.array((0, .070, .0074)), T @ rx(-90))
    b.obj('mappe', S.col); return T
def bogen(text, wort=None, w=1240, h=1754):
    """typed form sheet: small head line, grey dummy lines, one big word"""
    from PIL import Image, ImageDraw; f = f"{G.R}/cache/gfx/akte_{__import__('hashlib').md5((text+str(wort)).encode()).hexdigest()[:10]}.png"; os.makedirs(os.path.dirname(f), exist_ok=True)
    im = G.paper(w, h, (250, 249, 244), 4, .8); d = ImageDraw.Draw(im); d.text((110, 120), text, font=G.F('inter7', 74), fill=(60, 66, 80)); d.line([(110, 232), (w-110, 232)], fill=(60, 66, 80), width=5); y = 330
    for t, s in wort: d.text((110, y), t, font=G.F('inter9', s), fill=(22, 26, 36)); y += int(s*1.34)
    y += 70
    for i in range(12):
        if y > h-160: break
        d.line([(110, y), (110+(w-220)*(.97, .91, .99, .62)[i % 4], y)], fill=(196, 199, 206), width=15); y += 62
    im.save(f); return f
HOCH = lambda: bogen('Gutachten', (('hoch-', 300), ('begabt', 300))); SCHW = lambda: bogen('Gutachten  Emil', (('schwach', 222), ('Bitte nicht', 170), ('überfordern', 170)))
def heft(note):
    from PIL import ImageDraw; f = f"{G.R}/cache/gfx/akte_heft{note}.png"; im = G.schulheft(text='Mathe\nEmil', size=235, lineatur='kariert', seed=2).copy()
    G.handwrite(im, (640, 800), note, 'hand7', 560, (205, 30, 34), None, seed=9); G.pen_circle(im, (790, 1160), 290, 275, (205, 30, 34), 17, 9); im.save(f); return f
@I_('s1', 's9', 's10')
def _(S, d):
    o = make('schulheft', img=heft(G.meta(d['img'])['data']['note'])); lay(o, 0, 0, yaw=-3); import props_insert as I; I._deko(S, .145, .15); stift(.03, -.128, yaw=6, farbe='#b02a2a'); kam(S, (.074, .002, .004), .165, 62, 0, 85, .12)
@I_('s2')
def _(S, d): T = mappe(S, 'Emil'); o = blatt(S, HOCH(), .200, d, yaw=-3, z=.0022, deko=False, breite=.245, fokus=(.5, .27), y=-.006, blur=.08)
@I_('s13')
def _(S, d): T = mappe(S, 'Emil'); o = blatt(S, SCHW(), .200, d, yaw=-4, z=.0022, deko=False, breite=.236, fokus=(.5, .32), y=-.006, blur=.08)
@I_('s15')
def _(S, d):
    from PIL import ImageDraw; import props_texte as X; f = f"{G.R}/cache/gfx/akte_aufgabe.png"; im = G.paper(1240, 1754, (250, 249, 244), 4, .8); [X.hand_lines(im, [q], 120, y, 'kalam', 215, (36, 56, 140), 1.35, 3, bold=1) for q, y in (('9 × (8 + 5)', 190), ('= ?', 640))]; im.save(f)
    mappe(S, 'Emil'); o = blatt(S, f, .19, d, yaw=-3, z=.0022, deko=False, breite=.232, fokus=(.52, .36), blur=.08); t = ecke(o, .43, .50); schreiben(S, (t.x, t.y, .0045), wer(S, d, 'ruth'))
@I_('s18')
def _(S, d):
    a = blatt(S, HOCH(), .125, d, yaw=2, x=-.069, kamera=False); b = blatt(S, SCHW(), .125, d, yaw=-3, x=.069, kamera=False); kam(S, (0, .022, .002), .280, 66, 0, 85, .08)
@I_('s19')
def _(S, d): mappe(S, 'Mia', offen=False); flach(S, (.030, -.045), wer(S, d, 'ruth'), z=.0068); kam(S, (.01, .035, .008), .285, 55, 0, 85, .10); import props_insert as I; I._deko(S, .20, .24)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'{H}/{SL}.json'))
    for s in e['shots']:
        if s['type'] == 'insert' and (not A or s['id'] in A):
            try: N.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out', F+'/inserts')}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 24))); print('OK', s['id'], flush=True)
            except Exception: import traceback; traceback.print_exc(); print('FEHLER', s['id'], flush=True)
