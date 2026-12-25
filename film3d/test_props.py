"""contact sheets of all inserts.  python3 test_props.py [tag|abend|beide] [kinds,comma] [w h spp] [out dir]   -> <out>/<kind>_<variant>.png and <out>/blatt_<variant>_<n>.jpg
python3 test_props.py make -> every make() kind once (sizes)"""
import sys, os, json, time; R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R+'/lib')
import common, props, props_insert as PI; from PIL import Image, ImageDraw
DEMO = dict(handy=dict(bild='anruf', name='Unbekannt', eingehend=True), chat=dict(name='Lena', messages=[('sie', 'Wo bist du?', '14:30'), ('ich', 'Bin gleich da!', '14:31'), ('sie', 'Zu spät. Ich weiß alles.', '14:32')]), geld=dict(scheine=[50]), kalender=dict(eintraege={12: 'Prüfung'}), vertrag=dict(), schulheft=dict(korrektur='Sehr schön!', note='1'), preisschild=dict(alt=89.9), klingel=dict(hand=[1]))
def sheet(files, out, cols=5, s=360):
    ims = [Image.open(f).convert('RGB') for f in files]; h = int(s*ims[0].height/ims[0].width); W = Image.new('RGB', (cols*s, -(-len(ims)//cols)*h))
    for i, (f, im) in enumerate(zip(files, ims)): W.paste(im.resize((s, h), Image.LANCZOS), (i % cols*s, i//cols*h)); ImageDraw.Draw(W).text((i % cols*s+8, i//cols*h+6), os.path.basename(f)[:-4], font=props.G.F('inter6', 18), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    W.save(out, quality=90); return out
if __name__ == '__main__':
    a = sys.argv[1:]; v = a[0] if a else 'tag'
    if v == 'make':
        common.reset(); [print(k, [round(x, 3) for x in props.make(k).dimensions]) for k in props.MAKE]; sys.exit()
    kinds = a[1].split(',') if len(a) > 1 and a[1] != 'alle' else list(PI.I); w, h, spp = [int(x) for x in a[2:5]] if len(a) > 4 else (540, 960, 24); out = a[5] if len(a) > 5 else R+'/out/props'; os.makedirs(out, exist_ok=True)
    for q in (('tag', 'abend') if v == 'beide' else (v,)):
        fs = [props.insert(k, q, f'{out}/{k}_{q}.png', w, h, spp, **DEMO.get(k, {})) for k in kinds]; [print(sheet(fs[i:i+10], f'{out}/blatt_{q}_{i//10+1}.jpg')) for i in range(0, len(fs), 10)]
