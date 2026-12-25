"""python3 check.py <slug> out.jpg [shot[:frame] ..]   quick contact sheet of finished layers over their plates (default: middle frame of every shot)"""
import sys, os, cv2, film; from PIL import Image, ImageDraw
def tile(e, s, f=None, w=540):
    h = w*16//9; bp = film.insert_path(e['slug'], s['id']) if s['type'] == 'insert' else f'{film.W}/plates/{film.key_of(s)}.png'
    im = Image.open(bp).convert('RGBA').resize((w, h), 3) if os.path.exists(bp) else Image.new('RGBA', (w, h), (90, 90, 90, 255)); d = f"{film.W}/{e['slug']}/{s['id']}"
    if s['type'] != 'insert' and s.get('actors') and os.path.isdir(d):
        L = sorted(x for x in os.listdir(d) if x.endswith('.png'))
        if L: k = min(L, key=lambda x: abs(int(x[:4])-(f if f is not None else int(L[len(L)//2][:4])))); q = film.clean_layer(film.np.asarray(Image.open(f'{d}/{k}').convert('RGBA'))); q = cv2.resize(q, (w, h), interpolation=cv2.INTER_CUBIC); b = film.np.asarray(im).astype('f4'); im = Image.fromarray(film.np.dstack([b[..., :3]*(1-q[..., 3:]/255)+q[..., :3], b[..., 3]]).clip(0, 255).astype('u1'))
    ImageDraw.Draw(im).text((8, 8), s['id'], fill=(255, 60, 60), font_size=26); return im.convert('RGB')
if __name__ == '__main__':
    e = film.load(sys.argv[1]); D = {s['id']: s for s in e['shots']}; Q = [(x.split(':')+[None])[:2] for x in sys.argv[3:]] or [(k, None) for k in D]; w = 540 if len(Q) < 4 else 300; T = [tile(e, D[a], int(b) if b else None, w) for a, b in Q]; n = min(len(T), 3 if w == 540 else 6); h = w*16//9
    S = Image.new('RGB', (n*w, h*((len(T)+n-1)//n))); [S.paste(t, (w*(i % n), h*(i//n))) for i, t in enumerate(T)]; S.save(sys.argv[2], quality=90)
