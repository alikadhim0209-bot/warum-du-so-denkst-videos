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
    from PIL import ImageDraw; import props_texte as X; f = f"{G.R}/cache/gfx/akte_aufgabe.png"; im = G.paper(1240, 1754, (250, 249, 244), 4, .8); [X.hand_lines(im, [q], 120, y, 'kalam', 185, (36, 56, 140), 1.35, 3, bold=1) for q, y in (('9 × (8 + 5)', 190), ('= ?', 830))]; im.save(f)
    mappe(S, 'Emil'); o = blatt(S, f, .19, d, yaw=-3, z=.0022, deko=False, breite=.232, fokus=(.52, .36), blur=.08); t = ecke(o, .40, .60); import props_bewegt as V; S.papier = o; S.schreibhand = V.neue(lambda: schreiben(S, (t.x, t.y, .0045), wer(S, d, 'ruth')))[0]
def b15(S, d, rec):
    """Ruth's pen comes down and writes the question mark on the word 'schreibt'; ink appears at the tip only"""
    import numpy as np, cv2, props_bewegt as V, props_texte as X
    from mathutils import Matrix, Vector
    T = json.load(open(f'{H}/{SL}.timing.json')); a, b = T['shots']['s15']; w0 = T['lines']['l16']['words'][-1]['start']; f1 = round((w0-a)*24)-4; n = round((b-a)*24)+2
    voll = os.path.abspath(f"{G.R}/cache/gfx/akte_aufgabe.png"); im = cv2.imread(voll).astype(int); h, w = im.shape[:2]; z = (im[..., 0]-im[..., 2] > 45) & (np.arange(h)[:, None] > 800); nz, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(z.astype('u1'), np.ones((13, 13), 'u1'))); L = sorted((st[i, 0], i) for i in range(1, nz) if st[i, 4] > 300); xq = [x for x, _ in L][-1]; m = np.isin(lab, [i for x, i in L if x > xq-90])   # hook and dot of the question mark
    ys, xs = np.nonzero(m & z); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); K = np.array([(0, .20), (.22, .05), (.55, 0), (.92, .16), (.86, .36), (.52, .52), (.40, .74), (.36, .96)])*(x1-x0, y1-y0)+(x0, y0); q = np.linspace(0, len(K)-1, 60); K = np.stack([np.interp(q, range(len(K)), K[:, i]) for i in (0, 1)], 1); ys, xs = np.nonzero(m); wo = ((xs[:, None]-K[:, 0])**2+(ys[:, None]-K[:, 1])**2).argmin(1)
    papier = np.median(im[850:1000, 700:1000].reshape(-1, 3), 0); B_ = {}
    def stufe(k):
        if k not in B_: r = im.copy(); s = wo > k; r[ys[s], xs[s]] = papier+np.random.default_rng(1).normal(0, 1.5, (s.sum(), 1)); B_[k] = f"{G.R}/cache/gfx/akte_aufgabe_{k}.png"; cv2.imwrite(B_[k], r.clip(0, 255).astype('u1'))
        return B_[k]
    o = S.papier; F = V.fest(S.schreibhand); t0 = ecke(o, .40, .60)
    def set_(f):
        k = int(round(59*V.lin(f, f1, f1+12))) if f >= f1 else -1; V.bild(voll, stufe(k)); q = K[max(k, 0)]; g = 1-V.weich(f, 4, f1-1); c = V.weich(f, f1+13, max(n, f1+16))
        V.setze(F, Matrix.Translation(ecke(o, q[0]/w, q[1]/h)-t0+Vector((.030*g+.010*c, -.034*g-.012*c, .012*min(1, g*2.5)+.006*c))))
    return V.schritte((0, f1-1, 2), (f1, n, 1)), set_, None
@I_('s18')
def _(S, d):
    a = blatt(S, HOCH(), .125, d, yaw=2, x=-.069, kamera=False); b = blatt(S, SCHW(), .125, d, yaw=-3, x=.069, kamera=False); kam(S, (0, .022, .002), .280, 66, 0, 85, .08)
@I_('s19')
def _(S, d): mappe(S, 'Mia', offen=False); flach(S, (.030, -.045), wer(S, d, 'ruth'), z=.0068); kam(S, (.01, .035, .008), .285, 55, 0, 85, .10); import props_insert as I; I._deko(S, .20, .24)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'{H}/{SL}.json'))
    if O.get('film'):       # moving close-up: s15 film=1 [nur=0,40]
        import props_bewegt as V; V.B[SL+'/s15'] = b15; s = next(q for q in e['shots'] if q['id'] == 's15'); V.film(dict(slug=SL, shot='s15', insert=s['insert']), f"{O.get('out', F+'/inserts')}/{SL}/s15", int(O.get('w', 720)), int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None); sys.exit()
    for s in e['shots']:
        if s['type'] == 'insert' and (not A or s['id'] in A):
            try: N.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out', F+'/inserts')}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 24))); print('OK', s['id'], flush=True)
            except Exception: import traceback; traceback.print_exc(); print('FEHLER', s['id'], flush=True)
